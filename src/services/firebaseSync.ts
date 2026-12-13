import {
  collection,
  doc,
  getDoc,
  getDocFromCache,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
  Unsubscribe,
  type DocumentData,
  type DocumentReference,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  db,
  auth,
  handleFirestoreError,
  isFirestoreOfflineError,
  getLastFirestoreConnectionStatus,
  markFirestoreOnline,
  OperationType,
  testFirestoreConnection,
} from '../firebase';
import firebaseConfig from '../../firebase-applet-config.json';
import { parseQrVerificationInput } from '../utils/deedQr';
import type {
  User,
  VendorGeneratedDocument,
  ClientRecord,
  RenewalRequest,
  PortalNotification,
  VerifiedDeedRecord,
  PortalSettings,
  Banner,
  Package,
  Category,
  Subcategory,
  LegalFormTemplate,
  PreBuiltFormDefinition,
  ImportantLink,
  LegalClause,
  ClauseCloudPayload,
  NormalUserTransaction,
  QuickContactMessage,
} from '../types';

export const MASTER_ADMIN_EMAIL = 'mujahidayub24@gmail.com';

function sanitizeId(raw: string): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '_');
  return (cleaned || `id_${Date.now()}`).slice(0, 120);
}

function clampStr(val: unknown, maxLen: number): string {
  return String(val ?? '').slice(0, maxLen);
}

function sanitizeForFirestore(value: unknown, depth = 0): unknown {
  if (depth > 12) return null;
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol') {
    return null;
  }
  if (value === null || typeof value === 'boolean' || typeof value === 'number') {
    return typeof value === 'number' && !Number.isFinite(value) ? 0 : value;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item, depth + 1));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue;
      out[k] = sanitizeForFirestore(v, depth + 1);
    }
    return out;
  }
  return String(value);
}

function estimateFirestoreJsonBytes(value: unknown): number {
  try {
    const json = JSON.stringify(value);
    if (!json) return 0;
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(json).length;
    }
    return json.length * 2;
  } catch {
    return 0;
  }
}

function fitArrayToByteBudget<T>(items: T[], maxItems: number, maxBytes: number): T[] {
  const sliced = items.slice(0, maxItems);
  if (estimateFirestoreJsonBytes(sliced) <= maxBytes) return sliced;
  const out: T[] = [];
  let accBytes = 2;
  for (const item of sliced) {
    const itemBytes = estimateFirestoreJsonBytes(item) + 1;
    if (out.length > 0 && accBytes + itemBytes > maxBytes) break;
    if (itemBytes <= maxBytes) {
      out.push(item);
      accBytes += itemBytes;
    }
  }
  return out;
}

export interface WorkspaceVaultShardInput {
  shardKey: string;
  scope: 'admin_vault' | 'vendor_vault';
  recordCount: number;
  payload: Record<string, unknown>;
}

export interface WorkspaceVaultCloudShard {
  id: string;
  ownerUid: string;
  scope: string;
  shardKey: string;
  schemaVersion: number;
  recordCount: number;
  payload: Record<string, any>;
}

export interface PortalActivityCloudMetrics {
  totalVendors: number;
  activeVendors: number;
  registeredUsers: number;
  activeUsers: number;
  dailyVisitors: number;
  dailyVisits: number;
  totalVisits: number;
  uniqueVisitors: number;
  totalServices: number;
  completedDrafts?: number;
  completedResumes?: number;
  dateKey: string;
  cloudUserDocs?: number;
  updatedAt: string;
}

export interface CloudSyncCallbacks {
  onDocumentsSynced?: (docs: VendorGeneratedDocument[]) => void;
  onClientsSynced?: (clients: ClientRecord[]) => void;
  onRenewalsSynced?: (reqs: RenewalRequest[]) => void;
  onConfigSynced?: (configKey: string, payload: unknown) => void;
  onVaultsSynced?: (shards: WorkspaceVaultCloudShard[]) => void;
}

export type FirestoreCollectionKey =
  | 'portal_config'
  | 'workspace_vaults'
  | 'users'
  | 'documents'
  | 'clients'
  | 'verified_deeds'
  | 'renewal_requests'
  | 'contact_inquiries'
  | 'qr_print_shops'
  | 'admins';

export interface FirestoreInspectedDoc {
  id: string;
  title: string;
  subtitle: string;
  updatedAt?: string;
}

export interface FirestoreCollectionSummary {
  key: FirestoreCollectionKey;
  labelEn: string;
  labelUr: string;
  descriptionEn: string;
  descriptionUr: string;
  status: 'loaded' | 'auth_required' | 'error';
  docCount: number;
  errorText?: string;
  items: FirestoreInspectedDoc[];
}

export interface FirestoreOverviewReport {
  projectId: string;
  databaseId: string;
  consoleDataUrl: string;
  consoleRulesUrl: string;
  isOnlineReachable: boolean;
  authConnected: boolean;
  authVerified: boolean;
  authEmail: string | null;
  checkedAt: string;
  totalDocsLoaded: number;
  collections: FirestoreCollectionSummary[];
}

function formatFirestoreTimestamp(val: unknown): string | undefined {
  if (!val) return undefined;
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    try {
      return (val as { toDate: () => Date }).toDate().toISOString();
    } catch {
      return undefined;
    }
  }
  return undefined;
}

class FirebaseSyncManager {
  private unsubscribers: Unsubscribe[] = [];
  private activeUid: string | null = null;
  private autoSyncTimer: ReturnType<typeof setTimeout> | null = null;

  stopListeners() {
    this.unsubscribers.forEach((unsub) => {
      try {
        unsub();
      } catch {
        // ignore
      }
    });
    this.unsubscribers = [];
    this.activeUid = null;
    if (this.autoSyncTimer) {
      clearTimeout(this.autoSyncTimer);
      this.autoSyncTimer = null;
    }
  }

  private isTimestampSentinel(val: unknown): boolean {
    if (!val || typeof val !== 'object') return false;
    const ctor = (val as { constructor?: { name?: string } }).constructor?.name || '';
    if (ctor.includes('FieldValue') || '_methodName' in (val as Record<string, unknown>)) {
      return true;
    }
    return false;
  }

  private toRestTimestampString(val: unknown): string | null {
    if (!val) return null;
    if (val instanceof Timestamp) {
      return val.toDate().toISOString();
    }
    if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
      try {
        return (val as { toDate: () => Date }).toDate().toISOString();
      } catch {
        return null;
      }
    }
    if (typeof val === 'string' && !Number.isNaN(Date.parse(val))) {
      return new Date(val).toISOString();
    }
    return null;
  }

  private encodeFirestoreRestValue(val: unknown): Record<string, unknown> {
    if (val === null || val === undefined) return { nullValue: null };
    if (typeof val === 'boolean') return { booleanValue: val };
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) return { integerValue: '0' };
      return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
    }
    if (typeof val === 'string') return { stringValue: val };
    if (val instanceof Timestamp) {
      return { timestampValue: val.toDate().toISOString() };
    }
    if (val instanceof Date) {
      return { timestampValue: val.toISOString() };
    }
    if (Array.isArray(val)) {
      return {
        arrayValue: {
          values: val.map((item) => this.encodeFirestoreRestValue(item)),
        },
      };
    }
    if (typeof val === 'object') {
      const fields: Record<string, Record<string, unknown>> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue;
        if (this.isTimestampSentinel(v)) continue;
        fields[k] = this.encodeFirestoreRestValue(v);
      }
      return { mapValue: { fields } };
    }
    return { stringValue: String(val) };
  }

  private decodeRestFieldsPreservingTimestamps(
    fields: Record<string, any> | undefined
  ): Record<string, any> {
    const decodeVal = (v: any): unknown => {
      if (!v || typeof v !== 'object') return null;
      if ('timestampValue' in v) {
        const ms = Date.parse(String(v.timestampValue));
        return Number.isFinite(ms) ? Timestamp.fromMillis(ms) : String(v.timestampValue);
      }
      if ('arrayValue' in v) {
        const vals = Array.isArray(v.arrayValue?.values) ? v.arrayValue.values : [];
        return vals.map((item: any) => decodeVal(item));
      }
      if ('mapValue' in v) {
        return this.decodeRestFieldsPreservingTimestamps(v.mapValue?.fields);
      }
      return this.decodeFirestoreRestValue(v);
    };
    const out: Record<string, any> = {};
    if (!fields || typeof fields !== 'object') return out;
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeVal(v);
    }
    return out;
  }

  private async readDocResilient(
    ref: DocumentReference<DocumentData>,
    restDocPath: string
  ): Promise<{ exists: boolean; data: Record<string, any> | null; offline: boolean; viaRest?: boolean }> {
    const connStatus = getLastFirestoreConnectionStatus();
    if (connStatus !== 'rest_only') {
      try {
        const snap = await getDoc(ref);
        markFirestoreOnline();
        return {
          exists: snap.exists(),
          data: snap.exists() ? (snap.data() as Record<string, any>) : null,
          offline: false,
        };
      } catch (err) {
        if (!isFirestoreOfflineError(err)) {
          throw err;
        }
      }
    }

    try {
      const cacheSnap = await getDocFromCache(ref);
      if (cacheSnap.exists()) {
        return {
          exists: true,
          data: cacheSnap.data() as Record<string, any>,
          offline: false,
          viaRest: connStatus === 'rest_only',
        };
      }
    } catch {
      // Cache miss when offline
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return { exists: false, data: null, offline: true };
    }

    const fbUser = auth.currentUser;
    if (!fbUser || typeof fetch !== 'function') {
      return { exists: false, data: null, offline: true };
    }

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 7000) : null;
    try {
      const idToken = await fbUser.getIdToken();
      const url = `${this.getFirestoreRestBaseUrl()}/${restDocPath}?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
      const res = await fetch(url, {
        method: 'GET',
        headers: { Authorization: `Bearer ${idToken}` },
        signal: controller?.signal,
      });
      if (res.status === 404) {
        return { exists: false, data: null, offline: false, viaRest: true };
      }
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          const body = await res.json().catch(() => null);
          const err = new Error(String(body?.error?.message || 'Missing or insufficient permissions.'));
          (err as any).code = 'permission-denied';
          throw err;
        }
        return { exists: false, data: null, offline: true };
      }
      const json = await res.json();
      return {
        exists: Boolean(json?.fields),
        data: json?.fields ? this.decodeRestFieldsPreservingTimestamps(json.fields) : null,
        offline: false,
        viaRest: true,
      };
    } catch (err) {
      if (err && typeof err === 'object' && (err as any).code === 'permission-denied') {
        throw err;
      }
      return { exists: false, data: null, offline: true };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private async writeDocViaRest(
    restDocPath: string,
    payload: Record<string, unknown>,
    serverTimestampFields: string[]
  ): Promise<boolean> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    const fbUser = auth.currentUser;
    if (!fbUser || typeof fetch !== 'function') return false;

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 9000) : null;
    try {
      const idToken = await fbUser.getIdToken();
      const fields: Record<string, Record<string, unknown>> = {};
      for (const [k, v] of Object.entries(payload)) {
        if (v === undefined || typeof v === 'function' || typeof v === 'symbol') continue;
        if (serverTimestampFields.includes(k) || this.isTimestampSentinel(v)) continue;
        fields[k] = this.encodeFirestoreRestValue(v);
      }
      const docName = `projects/${firebaseConfig.projectId}/databases/${firebaseConfig.firestoreDatabaseId}/documents/${restDocPath}`;
      const writeOp: Record<string, unknown> = {
        update: {
          name: docName,
          fields,
        },
      };
      if (serverTimestampFields.length > 0) {
        writeOp.updateTransforms = serverTimestampFields.map((fieldPath) => ({
          fieldPath,
          setToServerValue: 'REQUEST_TIME',
        }));
      }
      const commitUrl = `${this.getFirestoreRestBaseUrl()}:commit?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
      const res = await fetch(commitUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ writes: [writeOp] }),
        signal: controller?.signal,
      });
      if (res.status === 401 || res.status === 403) {
        const body = await res.json().catch(() => null);
        const err = new Error(String(body?.error?.message || 'Missing or insufficient permissions.'));
        (err as any).code = 'permission-denied';
        throw err;
      }
      return res.ok;
    } catch (err) {
      if (err && typeof err === 'object' && (err as any).code === 'permission-denied') {
        throw err;
      }
      return false;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private async setDocResilient(
    ref: DocumentReference<DocumentData>,
    restDocPath: string,
    payload: Record<string, unknown>,
    serverTimestampFields: string[],
    preferRest?: boolean
  ): Promise<'ok' | 'offline'> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return 'offline';
    }
    const connStatus = getLastFirestoreConnectionStatus();
    if (preferRest || connStatus === 'rest_only' || connStatus === 'offline') {
      const restOk = await this.writeDocViaRest(restDocPath, payload, serverTimestampFields);
      return restOk ? 'ok' : 'offline';
    }
    try {
      await setDoc(ref, payload);
      markFirestoreOnline();
      return 'ok';
    } catch (err) {
      if (!isFirestoreOfflineError(err)) {
        throw err;
      }
      const restOk = await this.writeDocViaRest(restDocPath, payload, serverTimestampFields);
      return restOk ? 'ok' : 'offline';
    }
  }

  async ensureUserProfile(fbUser: FirebaseUser, localUser?: User | null): Promise<void> {
    if (!fbUser || !fbUser.uid) return;
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || localUser?.email || '').trim().toLowerCase();
    const isMaster = email === MASTER_ADMIN_EMAIL && Boolean(fbUser.emailVerified);
    if (!fbUser.emailVerified && !isMaster) return;

    const userRef = doc(db, 'users', uid);
    try {
      const readRes = await this.readDocResilient(userRef, `users/${uid}`);
      if (readRes.offline) {
        return;
      }
      if (!readRes.exists) {
        const safeFullName =
          (fbUser.displayName || localUser?.full_name || 'Portal User').trim() || 'Portal User';
        const profilePayload = {
          uid,
          legacyId: clampStr(localUser?.id || uid, 128),
          email: clampStr(email || `${uid}@users.local`, 200),
          fullName: clampStr(safeFullName, 160),
          mobile: clampStr(localUser?.mobile || '', 40),
          businessName: clampStr(localUser?.business_name || 'Mujahid Ayub Legal Chamber', 200),
          city: clampStr(localUser?.city || 'Lahore', 100),
          address: clampStr(localUser?.address || '', 400),
          role: isMaster ? 'super_admin' : localUser?.role === 'normal' ? 'normal' : 'vendor',
          status: isMaster ? 'active' : localUser?.status || 'pending',
          vendorCode: clampStr(localUser?.vendor_code || '', 40),
          packageId: clampStr(localUser?.package_id || '', 80),
          packageName: clampStr(localUser?.package_name || '', 120),
          packageExpiryDate: clampStr(localUser?.package_expiry_date || '', 40),
          maxDocuments: Number(localUser?.max_documents || 0),
          usedDocuments: Number(localUser?.used_documents || 0),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await this.setDocResilient(
          userRef,
          `users/${uid}`,
          profilePayload,
          ['createdAt', 'updatedAt'],
          readRes.viaRest
        );
      }
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }

    if (isMaster) {
      const adminRef = doc(db, 'admins', uid);
      try {
        const adminRes = await this.readDocResilient(adminRef, `admins/${uid}`);
        if (adminRes.offline) {
          return;
        }
        if (!adminRes.exists) {
          await this.setDocResilient(
            adminRef,
            `admins/${uid}`,
            {
              uid,
              email: clampStr(email, 200),
              adminRole: 'master_admin',
              createdAt: serverTimestamp(),
            },
            ['createdAt'],
            adminRes.viaRest
          );
        }
      } catch (err) {
        if (isFirestoreOfflineError(err)) return;
        handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
      }
    }
  }

  startRealtimeSync(
    fbUser: FirebaseUser,
    isAdmin: boolean,
    callbacks: CloudSyncCallbacks
  ) {
    if (!fbUser || !fbUser.uid) return;
    if (this.activeUid === fbUser.uid) return;
    const connState = getLastFirestoreConnectionStatus();
    if (connState === 'offline' || connState === 'rest_only') {
      return;
    }

    this.stopListeners();
    this.activeUid = fbUser.uid;
    const uid = sanitizeId(fbUser.uid);

    const handleListenerError = (error: unknown, path: string) => {
      if (isFirestoreOfflineError(error)) {
        console.warn(`Firestore listener paused while offline (${path}).`);
        return;
      }
      handleFirestoreError(error, OperationType.LIST, path);
    };

    // 1. Public Portal Config listener
    const configUnsub = onSnapshot(
      collection(db, 'portal_config'),
      (snap) => {
        markFirestoreOnline();
        snap.forEach((d) => {
          const data = d.data();
          if (callbacks.onConfigSynced && data?.configKey) {
            callbacks.onConfigSynced(String(data.configKey), data.payload ?? data.items);
          }
        });
      },
      (error) => handleListenerError(error, 'portal_config')
    );
    this.unsubscribers.push(configUnsub);

    // 2. Documents listener (strictly scoped to ownerUid unless Admin)
    const docsQuery = isAdmin
      ? collection(db, 'documents')
      : query(collection(db, 'documents'), where('ownerUid', '==', uid));

    const docsUnsub = onSnapshot(
      docsQuery,
      (snap) => {
        markFirestoreOnline();
        const docs: VendorGeneratedDocument[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data && data.id && data.serialNumber) {
            docs.push({
              id: String(data.id),
              vendor_id: String(data.vendorId || data.ownerUid || ''),
              vendor_name: String(data.formValues?.__vendor_name || 'Vendor'),
              vendor_code: String(data.vendorCode || ''),
              serial_number: String(data.serialNumber),
              sequence_number: Number(data.formValues?.__sequence_number || 1),
              template_id: String(data.templateId || ''),
              template_version: Number(data.formValues?.__template_version || 1),
              form_id: String(data.formValues?.__form_id || data.templateId || ''),
              form_title: String(data.templateTitle || 'Legal Deed'),
              form_title_ur: String(data.formValues?.__form_title_ur || data.templateTitle || ''),
              category_id: String(data.categoryId || ''),
              category_name: String(data.formValues?.__category_name || ''),
              category_name_ur: String(data.formValues?.__category_name_ur || ''),
              subcategory_id: String(data.formValues?.__subcategory_id || ''),
              subcategory_name: String(data.formValues?.__subcategory_name || ''),
              subcategory_name_ur: String(data.formValues?.__subcategory_name_ur || ''),
              final_rendered_text: String(data.renderedText || ''),
              form_values: (data.formValues as Record<string, any>) || {},
              language: (data.formValues?.__language as 'ur' | 'en') || 'ur',
              status:
                data.status === 'archived' || data.status === 'cancelled'
                  ? 'cancelled'
                  : data.status === 'draft'
                  ? 'draft'
                  : 'finalized',
              created_at:
                data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
              updated_at:
                data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            });
          }
        });
        callbacks.onDocumentsSynced?.(docs);
      },
      (error) => handleListenerError(error, 'documents')
    );
    this.unsubscribers.push(docsUnsub);

    // 3. Clients listener
    const clientsQuery = isAdmin
      ? collection(db, 'clients')
      : query(collection(db, 'clients'), where('ownerUid', '==', uid));

    const clientsUnsub = onSnapshot(
      clientsQuery,
      (snap) => {
        markFirestoreOnline();
        const clients: ClientRecord[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data?.payload && typeof data.payload === 'object') {
            clients.push(data.payload as ClientRecord);
          }
        });
        if (clients.length > 0) {
          callbacks.onClientsSynced?.(clients);
        }
      },
      (error) => handleListenerError(error, 'clients')
    );
    this.unsubscribers.push(clientsUnsub);

    // 4. Renewal Requests listener
    const renewalsQuery = isAdmin
      ? collection(db, 'renewal_requests')
      : query(collection(db, 'renewal_requests'), where('ownerUid', '==', uid));

    const renewalsUnsub = onSnapshot(
      renewalsQuery,
      (snap) => {
        markFirestoreOnline();
        const reqs: RenewalRequest[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data?.id) {
            reqs.push({
              id: String(data.id),
              vendor_id: String(data.vendorId || data.ownerUid || ''),
              vendor_name: String(data.vendorName || ''),
              requested_package_id: String(data.packageId || ''),
              requested_package_name: String(data.packageName || ''),
              requested_duration_type: 'monthly',
              requested_duration_days: Number(data.durationDays || 30),
              quoted_price: Number(data.quotedAmountPkr || 0),
              payment_method: data.paymentMethod,
              transaction_reference: data.transactionReference,
              receipt_image_data: data.receiptImageData,
              receipt_filename: data.receiptFilename,
              status: data.status || 'pending',
              admin_notes: data.adminNotes,
              created_at:
                data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
            });
          }
        });
        if (reqs.length > 0) {
          callbacks.onRenewalsSynced?.(reqs);
        }
      },
      (error) => handleListenerError(error, 'renewal_requests')
    );
    this.unsubscribers.push(renewalsUnsub);

    // 5. Workspace Vaults listener (Admin shards & Vendor chamber vault)
    const vaultsQuery = isAdmin
      ? collection(db, 'workspace_vaults')
      : query(collection(db, 'workspace_vaults'), where('ownerUid', '==', uid));

    const vaultsUnsub = onSnapshot(
      vaultsQuery,
      (snap) => {
        markFirestoreOnline();
        const shards: WorkspaceVaultCloudShard[] = [];
        snap.forEach((d) => {
          const data = d.data();
          if (data?.id && data?.payload && typeof data.payload === 'object') {
            shards.push({
              id: String(data.id),
              ownerUid: String(data.ownerUid || ''),
              scope: String(data.scope || 'vendor_vault'),
              shardKey: String(data.shardKey || ''),
              schemaVersion: Number(data.schemaVersion || 1),
              recordCount: Number(data.recordCount || 0),
              payload: data.payload as Record<string, any>,
            });
          }
        });
        if (shards.length > 0) {
          callbacks.onVaultsSynced?.(shards);
        }
      },
      (error) => handleListenerError(error, 'workspace_vaults')
    );
    this.unsubscribers.push(vaultsUnsub);
  }

  async syncSavedDocument(
    docItem: VendorGeneratedDocument,
    vendorBusinessName: string
  ): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;

    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').trim().toLowerCase();
    const docId = sanitizeId(docItem.id);
    const serialId = sanitizeId(docItem.serial_number || docItem.id);
    const firestoreStatus =
      docItem.status === 'cancelled'
        ? 'archived'
        : docItem.status === 'draft'
        ? 'draft'
        : 'final';

    try {
      const docRef = doc(db, 'documents', docId);
      const docRead = await this.readDocResilient(docRef, `documents/${docId}`);
      if (docRead.offline) return;
      const existingDoc = docRead.exists ? docRead.data : null;

      if (existingDoc) {
        const isMaster = email === MASTER_ADMIN_EMAIL;
        const isOwnerDoc = existingDoc.ownerUid === uid;
        if (!isMaster && !isOwnerDoc) {
          const adminRead = await this.readDocResilient(doc(db, 'admins', uid), `admins/${uid}`).catch(() => null);
          if (!adminRead?.exists) return;
        }
        if (!isMaster && existingDoc.status === 'archived') {
          const adminRead = await this.readDocResilient(doc(db, 'admins', uid), `admins/${uid}`).catch(() => null);
          if (!adminRead?.exists) return;
        }
      }

      const hasCreatedAt = Boolean(existingDoc?.createdAt);
      const writeStatus = await this.setDocResilient(
        docRef,
        `documents/${docId}`,
        {
          id: existingDoc?.id || docId,
          ownerUid: existingDoc?.ownerUid || uid,
          vendorId: existingDoc?.vendorId !== undefined ? existingDoc.vendorId : clampStr(docItem.vendor_id, 128),
          vendorCode: existingDoc?.vendorCode !== undefined ? existingDoc.vendorCode : clampStr(docItem.vendor_code || '', 40),
          serialNumber: existingDoc?.serialNumber || clampStr(docItem.serial_number || docId, 80),
          templateId: existingDoc?.templateId || clampStr(docItem.template_id || 'tpl-default', 128),
          templateTitle: existingDoc?.templateTitle !== undefined ? existingDoc.templateTitle : clampStr(docItem.form_title || '', 240),
          categoryId: existingDoc?.categoryId !== undefined ? existingDoc.categoryId : clampStr(docItem.category_id || '', 128),
          renderedText: clampStr(docItem.final_rendered_text || '', 200000),
          formValues: sanitizeForFirestore({
            ...(docItem.form_values || {}),
            __vendor_name: docItem.vendor_name,
            __sequence_number: docItem.sequence_number,
            __template_version: docItem.template_version,
            __form_id: docItem.form_id,
            __form_title_ur: docItem.form_title_ur,
            __category_name: docItem.category_name,
            __category_name_ur: docItem.category_name_ur,
            __subcategory_id: docItem.subcategory_id,
            __subcategory_name: docItem.subcategory_name,
            __subcategory_name_ur: docItem.subcategory_name_ur,
            __language: docItem.language,
          }),
          status: firestoreStatus,
          createdAt: hasCreatedAt ? existingDoc!.createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        hasCreatedAt ? ['updatedAt'] : ['createdAt', 'updatedAt'],
        docRead.viaRest
      );
      if (writeStatus === 'offline') return;

      // Publish PII-free public QR verification entry (create if missing; only admins can update existing verified_deeds)
      const verifiedRef = doc(db, 'verified_deeds', serialId);
      const verifiedRead = await this.readDocResilient(verifiedRef, `verified_deeds/${serialId}`);
      if (verifiedRead.offline) return;
      const existingVerified = verifiedRead.exists ? verifiedRead.data : null;
      const nextVerifiedStatus = docItem.status === 'cancelled' ? 'revoked' : 'valid';

      if (!existingVerified) {
        await this.setDocResilient(
          verifiedRef,
          `verified_deeds/${serialId}`,
          {
            serialNumber: serialId,
            ownerUid: uid,
            vendorCode: clampStr(docItem.vendor_code || 'VENDOR', 40),
            vendorBusinessName: clampStr(vendorBusinessName || docItem.vendor_name || 'Registered Vendor', 200),
            templateTitle: clampStr(docItem.form_title || 'Legal Deed', 240),
            templateTitleUr: clampStr(docItem.form_title_ur || docItem.form_title || '', 240),
            categoryName: clampStr(docItem.category_name || '', 120),
            issuedDate: clampStr(docItem.created_at || new Date().toISOString(), 64),
            status: nextVerifiedStatus,
            createdAt: serverTimestamp(),
          },
          ['createdAt'],
          verifiedRead.viaRest
        );
      } else if (email === MASTER_ADMIN_EMAIL) {
        const hasVerCreatedAt = Boolean(existingVerified.createdAt);
        await this.setDocResilient(
          verifiedRef,
          `verified_deeds/${serialId}`,
          {
            serialNumber: existingVerified.serialNumber || serialId,
            ownerUid: existingVerified.ownerUid || uid,
            vendorCode: clampStr(docItem.vendor_code || existingVerified.vendorCode || 'VENDOR', 40),
            vendorBusinessName: clampStr(vendorBusinessName || docItem.vendor_name || existingVerified.vendorBusinessName || 'Registered Vendor', 200),
            templateTitle: clampStr(docItem.form_title || existingVerified.templateTitle || 'Legal Deed', 240),
            templateTitleUr: clampStr(docItem.form_title_ur || docItem.form_title || existingVerified.templateTitleUr || '', 240),
            categoryName: clampStr(docItem.category_name || existingVerified.categoryName || '', 120),
            issuedDate: clampStr(existingVerified.issuedDate || docItem.created_at || new Date().toISOString(), 64),
            status: nextVerifiedStatus,
            createdAt: hasVerCreatedAt ? existingVerified.createdAt : serverTimestamp(),
          },
          hasVerCreatedAt ? [] : ['createdAt'],
          verifiedRead.viaRest
        );
      }
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.WRITE, `documents/${docId}`);
    }
  }

  async syncVerifiedNormalTransaction(tx: NormalUserTransaction): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    if (tx.payment_status !== 'Paid' && tx.payment_status !== 'Rejected') return;

    const uid = sanitizeId(fbUser.uid);
    const serialId = sanitizeId(tx.transaction_number);
    try {
      const verifiedRef = doc(db, 'verified_deeds', serialId);
      const existingSnap = await getDoc(verifiedRef);
      const existing = existingSnap.exists() ? existingSnap.data() : null;
      const nextStatus = tx.payment_status === 'Rejected' ? 'revoked' : 'valid';
      if (existing && (fbUser.email || '').trim().toLowerCase() !== MASTER_ADMIN_EMAIL) {
        return;
      }
      await setDoc(verifiedRef, {
        serialNumber: existing?.serialNumber || serialId,
        ownerUid: existing?.ownerUid || uid,
        vendorCode: clampStr(tx.receipt_number || existing?.vendorCode || 'NORMAL-TX', 40),
        vendorBusinessName: 'Self-Service Pay-Per-Transaction',
        templateTitle: clampStr(tx.template_title || 'Legal Deed', 240),
        templateTitleUr: clampStr(tx.template_title_ur || tx.template_title || '', 240),
        categoryName: clampStr(tx.category_name || '', 120),
        issuedDate: clampStr(existing?.issuedDate || tx.confirmed_at || tx.created_at || new Date().toISOString(), 64),
        status: nextStatus,
        createdAt: existing?.createdAt || serverTimestamp(),
      });
    } catch {
      // Non-fatal fallback: local verification still works cleanly
    }
  }

  async syncClientRecord(client: ClientRecord): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').trim().toLowerCase();
    const clientId = sanitizeId(client.id);
    const safeFullName = clampStr((client.full_name || 'Client').trim() || 'Client', 160);

    try {
      const clientRef = doc(db, 'clients', clientId);
      const clientRead = await this.readDocResilient(clientRef, `clients/${clientId}`);
      if (clientRead.offline) return;
      const existing = clientRead.exists ? clientRead.data : null;

      if (existing) {
        const isMaster = email === MASTER_ADMIN_EMAIL;
        if (!isMaster && existing.ownerUid !== uid) {
          const adminRead = await this.readDocResilient(doc(db, 'admins', uid), `admins/${uid}`).catch(() => null);
          if (!adminRead?.exists) return;
        }
      }

      const safeVendorId =
        typeof existing?.vendorId === 'string'
          ? clampStr(existing.vendorId, 128)
          : clampStr(client.owner_user_id || uid, 128);
      const hasCreatedAt = Boolean(existing?.createdAt);

      await this.setDocResilient(
        clientRef,
        `clients/${clientId}`,
        {
          id: typeof existing?.id === 'string' && existing.id ? existing.id : clientId,
          ownerUid: typeof existing?.ownerUid === 'string' && existing.ownerUid ? existing.ownerUid : uid,
          vendorId: safeVendorId,
          fullName: safeFullName,
          clientType: client.client_type === 'business' ? 'business' : 'individual',
          mobile: clampStr(client.mobile || '', 40),
          city: clampStr(client.city || '', 100),
          payload: sanitizeForFirestore(client),
          createdAt: hasCreatedAt ? existing!.createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        hasCreatedAt ? ['updatedAt'] : ['createdAt', 'updatedAt'],
        clientRead.viaRest
      );
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.WRITE, `clients/${clientId}`);
    }
  }

  async deleteClientRecord(clientIdRaw: string): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    const clientId = sanitizeId(clientIdRaw);
    try {
      await deleteDoc(doc(db, 'clients', clientId));
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.DELETE, `clients/${clientId}`);
    }
  }

  async syncRenewalRequest(req: RenewalRequest): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').trim().toLowerCase();
    const reqId = sanitizeId(req.id);

    try {
      const reqRef = doc(db, 'renewal_requests', reqId);
      const reqRead = await this.readDocResilient(reqRef, `renewal_requests/${reqId}`);
      if (reqRead.offline) return;
      const existing = reqRead.exists ? reqRead.data : null;
      const isMaster = email === MASTER_ADMIN_EMAIL;
      let isAdminUser = isMaster;

      if (existing && !isMaster) {
        const adminRead = await this.readDocResilient(doc(db, 'admins', uid), `admins/${uid}`).catch(() => null);
        isAdminUser = Boolean(adminRead?.exists);
        if (!isAdminUser && (existing.ownerUid !== uid || existing.status !== 'pending')) {
          return;
        }
      }

      const rawPrice = Number(req.quoted_price || 0);
      const safeQuotedPrice = Number.isFinite(rawPrice) ? rawPrice : 0;
      const hasCreatedAt = Boolean(existing?.createdAt);

      await this.setDocResilient(
        reqRef,
        `renewal_requests/${reqId}`,
        {
          id: typeof existing?.id === 'string' && existing.id ? existing.id : reqId,
          ownerUid: typeof existing?.ownerUid === 'string' && existing.ownerUid ? existing.ownerUid : uid,
          vendorId: typeof existing?.vendorId === 'string' ? clampStr(existing.vendorId, 128) : clampStr(req.vendor_id, 128),
          vendorName: typeof existing?.vendorName === 'string' ? clampStr(existing.vendorName, 160) : clampStr(req.vendor_name, 160),
          packageId: typeof existing?.packageId === 'string' && existing.packageId ? existing.packageId : clampStr(req.requested_package_id || 'pkg-standard', 80),
          packageName: typeof existing?.packageName === 'string' ? clampStr(existing.packageName, 120) : clampStr(req.requested_package_name, 120),
          durationDays: existing?.durationDays ?? Math.max(1, Math.min(3650, Math.round(Number(req.requested_duration_days || 30) || 30))),
          quotedAmountPkr:
            typeof existing?.quotedAmountPkr === 'number' && Number.isFinite(existing.quotedAmountPkr)
              ? existing.quotedAmountPkr
              : safeQuotedPrice,
          paymentMethod: typeof existing?.paymentMethod === 'string' ? clampStr(existing.paymentMethod, 40) : clampStr(req.payment_method || 'Bank Transfer', 40),
          transactionReference: clampStr(req.transaction_reference || '', 120),
          receiptImageData: clampStr(req.receipt_image_data || '', 280000),
          receiptFilename: clampStr(req.receipt_filename || '', 160),
          status: existing && !isAdminUser ? existing.status || 'pending' : req.status || 'pending',
          adminNotes: existing && !isAdminUser ? existing.adminNotes ?? '' : clampStr(req.admin_notes || '', 500),
          createdAt: hasCreatedAt ? existing!.createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        hasCreatedAt ? ['updatedAt'] : ['createdAt', 'updatedAt'],
        reqRead.viaRest
      );
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.WRITE, `renewal_requests/${reqId}`);
    }
  }

  getFirebaseAuthStatus(): { connected: boolean; email: string | null; emailVerified: boolean } {
    const fbUser = auth.currentUser;
    return {
      connected: Boolean(fbUser),
      email: fbUser?.email || null,
      emailVerified: Boolean(fbUser?.emailVerified),
    };
  }

  async syncPortalConfig(
    configKey:
      | 'settings'
      | 'packages'
      | 'categories'
      | 'subcategories'
      | 'templates'
      | 'prebuilt_forms'
      | 'banners'
      | 'links'
      | 'clauses'
      | 'activity_metrics',
    data:
      | PortalSettings
      | Package[]
      | Category[]
      | Subcategory[]
      | LegalFormTemplate[]
      | PreBuiltFormDefinition[]
      | Banner[]
      | ImportantLink[]
      | LegalClause[]
      | ClauseCloudPayload
      | PortalActivityCloudMetrics,
    updatedBy: string
  ): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;

    try {
      let payloadObj: Record<string, unknown>;
      if (
        configKey === 'clauses' &&
        data &&
        typeof data === 'object' &&
        !Array.isArray(data) &&
        Array.isArray((data as ClauseCloudPayload).clauses)
      ) {
        const clausePayload = data as ClauseCloudPayload;
        const capped = fitArrayToByteBudget(clausePayload.clauses, 250, 720_000);
        payloadObj = {
          configKey,
          payload: sanitizeForFirestore({
            ...clausePayload,
            clauses: capped,
          }),
          updatedBy: clampStr(updatedBy, 128),
          updatedAt: serverTimestamp(),
        };
      } else if (Array.isArray(data)) {
        const sanitizedList = sanitizeForFirestore(data.slice(0, 250)) as unknown[];
        const fittedList = fitArrayToByteBudget(
          Array.isArray(sanitizedList) ? sanitizedList : [],
          250,
          720_000
        );
        payloadObj = {
          configKey,
          items: fittedList,
          updatedBy: clampStr(updatedBy, 128),
          updatedAt: serverTimestamp(),
        };
      } else {
        payloadObj = {
          configKey,
          payload: sanitizeForFirestore(data),
          updatedBy: clampStr(updatedBy, 128),
          updatedAt: serverTimestamp(),
        };
      }
      await this.setDocResilient(
        doc(db, 'portal_config', configKey),
        `portal_config/${configKey}`,
        payloadObj,
        ['updatedAt']
      );
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.WRITE, `portal_config/${configKey}`);
    }
  }

  async syncTemplateCatalogToCloud(params: {
    categories: Category[];
    subcategories: Subcategory[];
    templates: LegalFormTemplate[];
    updatedBy: string;
  }): Promise<{
    ok: boolean;
    syncedCategories: number;
    syncedSubcategories: number;
    syncedTemplates: number;
    requiresFirebaseAuth?: boolean;
    error?: string;
  }> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) {
      return {
        ok: false,
        syncedCategories: 0,
        syncedSubcategories: 0,
        syncedTemplates: 0,
        requiresFirebaseAuth: true,
        error: 'GOOGLE_AUTH_REQUIRED',
      };
    }

    try {
      await this.syncPortalConfig('categories', params.categories, params.updatedBy);
      await this.syncPortalConfig('subcategories', params.subcategories, params.updatedBy);
      await this.syncPortalConfig('templates', params.templates, params.updatedBy);
      return {
        ok: true,
        syncedCategories: params.categories.length,
        syncedSubcategories: params.subcategories.length,
        syncedTemplates: params.templates.length,
      };
    } catch (err: unknown) {
      return {
        ok: false,
        syncedCategories: 0,
        syncedSubcategories: 0,
        syncedTemplates: 0,
        error: err instanceof Error ? err.message : 'Failed to sync templates to cloud.',
      };
    }
  }

  async forcePushClauseLibrary(
    clausePayload: ClauseCloudPayload,
    updatedBy: string
  ): Promise<{
    ok: boolean;
    syncedCount: number;
    revision: number;
    pushedAt: string;
    requiresFirebaseAuth?: boolean;
    error?: string;
  }> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) {
      return {
        ok: false,
        syncedCount: 0,
        revision: clausePayload.revision,
        pushedAt: clausePayload.pushedAt,
        requiresFirebaseAuth: true,
        error:
          'Verified Firebase Admin Google session is required to force-push clauses to cloud vendor devices.',
      };
    }

    const capped = fitArrayToByteBudget(clausePayload.clauses, 250, 720_000);
    const sanitizedPayload: ClauseCloudPayload = {
      ...clausePayload,
      clauses: capped,
      mode: 'force_push',
    };

    try {
      await setDoc(doc(db, 'portal_config', 'clauses'), {
        configKey: 'clauses',
        payload: sanitizeForFirestore(sanitizedPayload),
        updatedBy: clampStr(updatedBy, 128),
        updatedAt: serverTimestamp(),
      });
      return {
        ok: true,
        syncedCount: capped.length,
        revision: sanitizedPayload.revision,
        pushedAt: sanitizedPayload.pushedAt,
      };
    } catch (err) {
      let errMsg = err instanceof Error ? err.message : 'Firestore write failed during force-push.';
      try {
        handleFirestoreError(err, OperationType.WRITE, 'portal_config/clauses');
      } catch (wrapped) {
        if (wrapped instanceof Error) {
          errMsg = wrapped.message;
        }
      }
      return {
        ok: false,
        syncedCount: 0,
        revision: sanitizedPayload.revision,
        pushedAt: sanitizedPayload.pushedAt,
        error: errMsg,
      };
    }
  }

  async syncNotification(notif: PortalNotification, targetUidRaw: string): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').trim().toLowerCase();
    const notifId = sanitizeId(notif.id);
    const targetUid = sanitizeId(targetUidRaw || fbUser.uid);
    try {
      const notifRef = doc(db, 'notifications', notifId);
      const notifRead = await this.readDocResilient(notifRef, `notifications/${notifId}`);
      if (notifRead.offline) return;
      const existing = notifRead.exists ? notifRead.data : null;
      const isMaster = email === MASTER_ADMIN_EMAIL;
      if (existing && !isMaster && existing.targetUid !== uid) {
        const adminRead = await this.readDocResilient(doc(db, 'admins', uid), `admins/${uid}`).catch(() => null);
        if (!adminRead?.exists) return;
      }
      const hasCreatedAt = Boolean(existing?.createdAt);
      await this.setDocResilient(
        notifRef,
        `notifications/${notifId}`,
        {
          id: typeof existing?.id === 'string' && existing.id ? existing.id : notifId,
          targetUid: typeof existing?.targetUid === 'string' && existing.targetUid ? existing.targetUid : targetUid,
          title: typeof existing?.title === 'string' ? clampStr(existing.title, 200) : clampStr((notif.title_en || notif.title_ur || 'Portal Alert').trim() || 'Portal Alert', 200),
          message: typeof existing?.message === 'string' ? clampStr(existing.message, 1000) : clampStr((notif.message_en || notif.message_ur || 'Notification').trim() || 'Notification', 1000),
          isRead: Boolean(notif.is_read),
          createdAt: hasCreatedAt ? existing!.createdAt : serverTimestamp(),
        },
        hasCreatedAt ? [] : ['createdAt'],
        notifRead.viaRest
      );
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.WRITE, `notifications/${notifId}`);
    }
  }

  async updateNotificationRead(
    notifIdRaw: string,
    isRead: boolean,
    fallbackNotif?: PortalNotification
  ): Promise<void> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    const notifId = sanitizeId(notifIdRaw);
    const uid = sanitizeId(fbUser.uid);
    const notifRef = doc(db, 'notifications', notifId);
    try {
      const notifRead = await this.readDocResilient(notifRef, `notifications/${notifId}`);
      if (notifRead.offline) return;
      if (!notifRead.exists) {
        if (!fallbackNotif) return;
        const email = (fbUser.email || '').trim().toLowerCase();
        const isMaster = email === MASTER_ADMIN_EMAIL;
        const targetUid = sanitizeId(
          fallbackNotif.recipient_role === 'admin'
            ? 'admin_broadcast'
            : fallbackNotif.recipient_user_id || fallbackNotif.related_vendor_id || uid
        );
        if (!isMaster && targetUid !== uid) {
          const adminRead = await this.readDocResilient(doc(db, 'admins', uid), `admins/${uid}`).catch(() => null);
          if (!adminRead?.exists) return;
        }
        await this.setDocResilient(
          notifRef,
          `notifications/${notifId}`,
          {
            id: notifId,
            targetUid,
            title: clampStr((fallbackNotif.title_en || fallbackNotif.title_ur || 'Portal Alert').trim() || 'Portal Alert', 200),
            message: clampStr((fallbackNotif.message_en || fallbackNotif.message_ur || 'Notification').trim() || 'Notification', 1000),
            isRead: Boolean(isRead),
            createdAt: serverTimestamp(),
          },
          ['createdAt'],
          notifRead.viaRest
        );
        return;
      }
      if (notifRead.viaRest || getLastFirestoreConnectionStatus() === 'rest_only') {
        const existing = notifRead.data!;
        await this.writeDocViaRest(
          `notifications/${notifId}`,
          {
            id: String(existing.id || notifId),
            targetUid: String(existing.targetUid || uid),
            title: String(existing.title || 'Portal Alert'),
            message: String(existing.message || 'Notification'),
            isRead: Boolean(isRead),
            createdAt: existing.createdAt,
          },
          existing.createdAt ? [] : ['createdAt']
        );
      } else {
        await updateDoc(notifRef, { isRead: Boolean(isRead) });
      }
    } catch (err) {
      if (isFirestoreOfflineError(err)) return;
      handleFirestoreError(err, OperationType.UPDATE, `notifications/${notifId}`);
    }
  }

  private decodeFirestoreRestValue(val: any): unknown {
    if (!val || typeof val !== 'object') return null;
    if ('nullValue' in val) return null;
    if ('booleanValue' in val) return Boolean(val.booleanValue);
    if ('integerValue' in val) return Number(val.integerValue);
    if ('doubleValue' in val) return Number(val.doubleValue);
    if ('timestampValue' in val) return String(val.timestampValue);
    if ('stringValue' in val) return String(val.stringValue);
    if ('arrayValue' in val) {
      const vals = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
      return vals.map((item: any) => this.decodeFirestoreRestValue(item));
    }
    if ('mapValue' in val) {
      return this.decodeFirestoreRestFields(val.mapValue?.fields);
    }
    return null;
  }

  private decodeFirestoreRestFields(fields: Record<string, any> | undefined): Record<string, any> {
    const out: Record<string, any> = {};
    if (!fields || typeof fields !== 'object') return out;
    for (const [k, v] of Object.entries(fields)) {
      out[k] = this.decodeFirestoreRestValue(v);
    }
    return out;
  }

  private getFirestoreRestBaseUrl(): string {
    return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(firebaseConfig.firestoreDatabaseId)}/documents`;
  }

  async verifyDeedSerialPublic(serialNumberRaw: string): Promise<VerifiedDeedRecord | null> {
    const parsed = parseQrVerificationInput(serialNumberRaw);
    const serialId = sanitizeId(parsed.serial || serialNumberRaw);
    if (!serialId) return null;

    const mapDoc = (d: Record<string, any>): VerifiedDeedRecord => ({
      serialNumber: String(d.serialNumber || serialId),
      ownerUid: d.ownerUid ? String(d.ownerUid) : undefined,
      vendorCode: String(d.vendorCode || ''),
      vendorBusinessName: String(d.vendorBusinessName || ''),
      templateTitle: String(d.templateTitle || ''),
      templateTitleUr: d.templateTitleUr ? String(d.templateTitleUr) : undefined,
      categoryName: d.categoryName ? String(d.categoryName) : undefined,
      issuedDate: String(d.issuedDate || ''),
      status: d.status === 'revoked' ? 'revoked' : 'valid',
      recordSource:
        String(d.serialNumber || '').startsWith('NTX-') ? 'normal_transaction' : 'vendor_deed',
    });

    try {
      const snap = await getDoc(doc(db, 'verified_deeds', serialId));
      if (!snap.exists()) return null;
      return mapDoc(snap.data());
    } catch {
      try {
        const res = await fetch(
          `${this.getFirestoreRestBaseUrl()}/verified_deeds/${encodeURIComponent(serialId)}?key=${encodeURIComponent(firebaseConfig.apiKey)}`
        );
        if (!res.ok) return null;
        const json = await res.json();
        if (!json?.fields) return null;
        return mapDoc(this.decodeFirestoreRestFields(json.fields));
      } catch {
        return null;
      }
    }
  }

  async fetchPublicPortalConfig(): Promise<Array<{ configKey: string; payload: unknown }>> {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return [];
    }
    const fetchViaRest = async (): Promise<Array<{ configKey: string; payload: unknown }>> => {
      try {
        const res = await fetch(
          `${this.getFirestoreRestBaseUrl()}:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              structuredQuery: { from: [{ collectionId: 'portal_config' }], limit: 50 },
            }),
          }
        );
        if (!res.ok) return [];
        const rows = (await res.json()) as Array<{ document?: { fields?: Record<string, any> } }>;
        if (!Array.isArray(rows)) return [];
        const results: Array<{ configKey: string; payload: unknown }> = [];
        for (const row of rows) {
          if (!row?.document?.fields) continue;
          const data = this.decodeFirestoreRestFields(row.document.fields);
          if (data?.configKey) {
            results.push({
              configKey: String(data.configKey),
              payload: data.payload ?? data.items,
            });
          }
        }
        return results;
      } catch {
        return [];
      }
    };

    const isReachable = await testFirestoreConnection().catch(() => false);
    if (!isReachable) {
      if (getLastFirestoreConnectionStatus() === 'rest_only') {
        return fetchViaRest();
      }
      return [];
    }

    try {
      const snap = await getDocs(query(collection(db, 'portal_config'), limit(50)));
      const results: Array<{ configKey: string; payload: unknown }> = [];
      snap.forEach((d) => {
        const data = d.data();
        if (data?.configKey) {
          results.push({
            configKey: String(data.configKey),
            payload: data.payload ?? data.items,
          });
        }
      });
      return results;
    } catch {
      return fetchViaRest();
    }
  }

  async pullWorkspaceVaults(isAdmin: boolean): Promise<WorkspaceVaultCloudShard[]> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return [];
    const uid = sanitizeId(fbUser.uid);

    const mapRaw = (data: Record<string, any>): WorkspaceVaultCloudShard | null => {
      if (data?.id && data?.payload && typeof data.payload === 'object') {
        return {
          id: String(data.id),
          ownerUid: String(data.ownerUid || ''),
          scope: String(data.scope || 'vendor_vault'),
          shardKey: String(data.shardKey || ''),
          schemaVersion: Number(data.schemaVersion || 1),
          recordCount: Number(data.recordCount || 0),
          payload: data.payload as Record<string, any>,
        };
      }
      return null;
    };

    try {
      const q = isAdmin
        ? collection(db, 'workspace_vaults')
        : query(collection(db, 'workspace_vaults'), where('ownerUid', '==', uid));
      const snap = await getDocs(q);
      markFirestoreOnline();
      const shards: WorkspaceVaultCloudShard[] = [];
      snap.forEach((d) => {
        const mapped = mapRaw(d.data());
        if (mapped) shards.push(mapped);
      });
      return shards;
    } catch (err) {
      if (!isFirestoreOfflineError(err)) {
        handleFirestoreError(err, OperationType.LIST, 'workspace_vaults');
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return [];
      }
      try {
        const idToken = await fbUser.getIdToken();
        const structuredQuery: Record<string, unknown> = {
          from: [{ collectionId: 'workspace_vaults' }],
        };
        if (!isAdmin) {
          structuredQuery.where = {
            fieldFilter: {
              field: { fieldPath: 'ownerUid' },
              op: 'EQUAL',
              value: { stringValue: uid },
            },
          };
        }
        const res = await fetch(
          `${this.getFirestoreRestBaseUrl()}:runQuery?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ structuredQuery }),
          }
        );
        if (!res.ok) return [];
        const rows = (await res.json()) as Array<{ document?: { fields?: Record<string, any> } }>;
        if (!Array.isArray(rows)) return [];
        const shards: WorkspaceVaultCloudShard[] = [];
        for (const row of rows) {
          if (!row?.document?.fields) continue;
          const mapped = mapRaw(this.decodeFirestoreRestFields(row.document.fields));
          if (mapped) shards.push(mapped);
        }
        return shards;
      } catch {
        return [];
      }
    }
  }

  async syncWorkspaceVaults(
    shards: WorkspaceVaultShardInput[],
    updatedBy: string
  ): Promise<{ syncedShards: number }> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return { syncedShards: 0 };
    const uid = sanitizeId(fbUser.uid);
    let syncedShards = 0;
    const MAX_FIRESTORE_SHARD_JSON_BYTES = 500_000;

    const stripOversizedPayloadStrings = (val: unknown, maxLen = 48_000, depth = 0): unknown => {
      if (depth > 8 || val === null || val === undefined) return val;
      if (typeof val === 'string') {
        if (val.length > maxLen && val.startsWith('data:')) return '';
        return val.length > 260_000 ? val.slice(0, 260_000) : val;
      }
      if (Array.isArray(val)) return val.map((x) => stripOversizedPayloadStrings(x, maxLen, depth + 1));
      if (typeof val === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          out[k] = stripOversizedPayloadStrings(v, maxLen, depth + 1);
        }
        return out;
      }
      return val;
    };

    const expandedShards: WorkspaceVaultShardInput[] = [];
    for (const shard of shards) {
      const cleanPayload = sanitizeForFirestore(shard.payload) as Record<string, unknown>;
      if (estimateFirestoreJsonBytes(cleanPayload) <= MAX_FIRESTORE_SHARD_JSON_BYTES) {
        expandedShards.push({ ...shard, payload: cleanPayload });
        continue;
      }
      // Fallback defense-in-depth splitter if any caller passed an oversized unchunked shard
      const entries = Object.entries(cleanPayload);
      const basePart: Record<string, unknown> = {};
      for (const [k, v] of entries) {
        const candidate = { ...basePart, [k]: v };
        if (estimateFirestoreJsonBytes(candidate) <= MAX_FIRESTORE_SHARD_JSON_BYTES) {
          basePart[k] = v;
        } else if (Array.isArray(v)) {
          let chunk: unknown[] = [];
          let part = 1;
          for (const item of v) {
            const safeItem =
              estimateFirestoreJsonBytes({ [k]: [item] }) > MAX_FIRESTORE_SHARD_JSON_BYTES
                ? stripOversizedPayloadStrings(item, 32_000)
                : item;
            if (chunk.length > 0 && estimateFirestoreJsonBytes({ [k]: [...chunk, safeItem] }) > MAX_FIRESTORE_SHARD_JSON_BYTES) {
              expandedShards.push({
                shardKey: `${sanitizeId(shard.shardKey).slice(0, 16)}_${sanitizeId(k).slice(0, 20)}_p${part}`.slice(0, 48),
                scope: shard.scope,
                recordCount: chunk.length,
                payload: { [k]: chunk },
              });
              part += 1;
              chunk = [safeItem];
            } else {
              chunk.push(safeItem);
            }
          }
          if (chunk.length > 0) {
            expandedShards.push({
              shardKey: `${sanitizeId(shard.shardKey).slice(0, 16)}_${sanitizeId(k).slice(0, 20)}_p${part}`.slice(0, 48),
              scope: shard.scope,
              recordCount: chunk.length,
              payload: { [k]: chunk },
            });
          }
        } else {
          const safeVal =
            estimateFirestoreJsonBytes({ [k]: v }) > MAX_FIRESTORE_SHARD_JSON_BYTES
              ? stripOversizedPayloadStrings(v, 32_000)
              : v;
          expandedShards.push({
            shardKey: `${sanitizeId(shard.shardKey).slice(0, 16)}_${sanitizeId(k).slice(0, 20)}_p1`.slice(0, 48),
            scope: shard.scope,
            recordCount: 1,
            payload: { [k]: safeVal },
          });
        }
      }
      expandedShards.push({
        shardKey: shard.shardKey,
        scope: shard.scope,
        recordCount: Object.keys(basePart).length,
        payload: Object.keys(basePart).length > 0 ? basePart : { __chunked_root: true },
      });
    }

    for (const shard of expandedShards) {
      if (!auth.currentUser || !auth.currentUser.emailVerified || sanitizeId(auth.currentUser.uid) !== uid) {
        break;
      }
      const safeShardKey = sanitizeId(shard.shardKey).slice(0, 64);
      const vaultId = sanitizeId(`${shard.scope}_${safeShardKey}_${uid}`);
      const vaultRef = doc(db, 'workspace_vaults', vaultId);
      const cleanPayload = sanitizeForFirestore(shard.payload) as Record<string, unknown>;
      try {
        const readRes = await this.readDocResilient(vaultRef, `workspace_vaults/${vaultId}`);
        if (readRes.offline) {
          break;
        }
        if (!auth.currentUser || !auth.currentUser.emailVerified) {
          break;
        }
        const existingData = readRes.exists ? readRes.data : null;
        const hasExistingCreatedAt = Boolean(existingData?.createdAt);
        const createdAtVal = hasExistingCreatedAt
          ? existingData!.createdAt
          : serverTimestamp();
        const writePayload = {
          id: vaultId,
          ownerUid: existingData?.ownerUid ? existingData.ownerUid : uid,
          scope: shard.scope,
          shardKey: safeShardKey,
          schemaVersion: 1,
          recordCount: Math.max(0, Number(shard.recordCount) || 0),
          payload: cleanPayload,
          updatedBy: clampStr(updatedBy, 128),
          createdAt: createdAtVal,
          updatedAt: serverTimestamp(),
        };
        const tsFields = hasExistingCreatedAt ? ['updatedAt'] : ['createdAt', 'updatedAt'];
        const writeStatus = await this.setDocResilient(
          vaultRef,
          `workspace_vaults/${vaultId}`,
          writePayload,
          tsFields,
          readRes.viaRest
        );
        if (writeStatus === 'offline') {
          break;
        }
        syncedShards += 1;
      } catch (err) {
        if (isFirestoreOfflineError(err) || !auth.currentUser || !auth.currentUser.emailVerified) {
          break;
        }
        handleFirestoreError(err, OperationType.WRITE, `workspace_vaults/${vaultId}`);
      }
    }
    return { syncedShards };
  }

  async syncAllLocalToCloud(params: {
    localUser: User;
    isAdmin: boolean;
    documents: VendorGeneratedDocument[];
    clients: ClientRecord[];
    shards: WorkspaceVaultShardInput[];
    portalConfigs?: Array<{
      configKey:
        | 'settings'
        | 'packages'
        | 'categories'
        | 'subcategories'
        | 'templates'
        | 'prebuilt_forms'
        | 'banners'
        | 'links'
        | 'clauses';
      data: any;
    }>;
  }): Promise<{
    ok: boolean;
    syncedDocs: number;
    syncedClients: number;
    syncedShards: number;
    syncedAt: string;
    error?: string;
  }> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) {
      return {
        ok: false,
        syncedDocs: 0,
        syncedClients: 0,
        syncedShards: 0,
        syncedAt: new Date().toISOString(),
        error: 'GOOGLE_AUTH_REQUIRED',
      };
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        ok: false,
        syncedDocs: 0,
        syncedClients: 0,
        syncedShards: 0,
        syncedAt: new Date().toISOString(),
        error: 'OFFLINE_LOCAL_MODE',
      };
    }

    try {
      let syncedDocs = 0;
      const docsToSync = params.documents.slice(0, 80);
      for (const d of docsToSync) {
        await this.syncSavedDocument(d, params.localUser.business_name || params.localUser.full_name);
        syncedDocs += 1;
      }

      let syncedClients = 0;
      const clientsToSync = params.clients.slice(0, 120);
      for (const c of clientsToSync) {
        await this.syncClientRecord(c);
        syncedClients += 1;
      }

      if (params.isAdmin && Array.isArray(params.portalConfigs)) {
        for (const cfg of params.portalConfigs) {
          await this.syncPortalConfig(cfg.configKey, cfg.data, params.localUser.full_name);
        }
      }

      const { syncedShards } = await this.syncWorkspaceVaults(
        params.shards,
        params.localUser.full_name
      );

      return {
        ok: true,
        syncedDocs,
        syncedClients,
        syncedShards,
        syncedAt: new Date().toISOString(),
      };
    } catch (err: unknown) {
      return {
        ok: false,
        syncedDocs: 0,
        syncedClients: 0,
        syncedShards: 0,
        syncedAt: new Date().toISOString(),
        error: err instanceof Error ? err.message : 'Cloud backup sync failed.',
      };
    }
  }

  scheduleAutoVaultSync(runSync: () => Promise<void>, delayMs = 2500): void {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return;
    if (this.autoSyncTimer) {
      clearTimeout(this.autoSyncTimer);
    }
    this.autoSyncTimer = setTimeout(() => {
      this.autoSyncTimer = null;
      runSync().catch(() => {});
    }, delayMs);
  }

  getFirebaseConsoleUrls(): { projectId: string; databaseId: string; consoleDataUrl: string; consoleRulesUrl: string } {
    const projectId = firebaseConfig.projectId || 'gen-lang-client-0065961994';
    const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
    return {
      projectId,
      databaseId,
      consoleDataUrl: `https://console.firebase.google.com/project/${encodeURIComponent(projectId)}/firestore/databases/${encodeURIComponent(databaseId)}/data`,
      consoleRulesUrl: `https://console.firebase.google.com/project/${encodeURIComponent(projectId)}/firestore/databases/${encodeURIComponent(databaseId)}/rules`,
    };
  }

  async inspectFirestoreOverview(): Promise<FirestoreOverviewReport> {
    const { projectId, databaseId, consoleDataUrl, consoleRulesUrl } = this.getFirebaseConsoleUrls();
    const isOnlineReachable = await testFirestoreConnection().catch(() => false);
    const fbUser = auth.currentUser;
    const authConnected = Boolean(fbUser);
    const authVerified = Boolean(fbUser && fbUser.emailVerified);
    const authEmail = fbUser?.email || null;

    const specs: Array<{
      key: FirestoreCollectionKey;
      publicReadable?: boolean;
      labelEn: string;
      labelUr: string;
      descriptionEn: string;
      descriptionUr: string;
      formatDoc: (id: string, data: Record<string, any>) => FirestoreInspectedDoc;
    }> = [
      {
        key: 'portal_config',
        publicReadable: true,
        labelEn: 'Portal Config & Templates',
        labelUr: 'پورٹل سیٹنگز اور ٹیمپلیٹس',
        descriptionEn: 'Settings, packages, categories, templates, clauses & links synced across devices.',
        descriptionUr: 'پورٹل سیٹنگز، پیکجز، کیٹیگریز، ٹیمپلیٹس، قانونی شقیں اور لنکس جو تمام ڈیوائسز پر لوڈ ہوتے ہیں۔',
        formatDoc: (id, data) => {
          const keyName = String(data.configKey || id);
          let countLabel = 'Config object';
          if (Array.isArray(data.items)) {
            countLabel = `${data.items.length} items`;
          } else if (data.payload && Array.isArray(data.payload.clauses)) {
            countLabel = `${data.payload.clauses.length} clauses · Rev ${data.payload.revision || 1}`;
          } else if (data.payload && typeof data.payload === 'object') {
            countLabel = `${Object.keys(data.payload).length} settings fields`;
          }
          return {
            id,
            title: `${keyName} (${countLabel})`,
            subtitle: data.updatedBy ? `Updated by ${data.updatedBy}` : 'Portal configuration document',
            updatedAt: formatFirestoreTimestamp(data.updatedAt),
          };
        },
      },
      {
        key: 'workspace_vaults',
        labelEn: 'Cloud Auto-Vault Shards',
        labelUr: 'اپ ڈیٹ پروف کلاؤڈ والٹ شارڈز',
        descriptionEn: 'Update-proof backup shards protecting deeds, templates, staff, register & settings.',
        descriptionUr: 'اپ ڈیٹ پروف بیک اپ حصے جو دستاویزات، ٹیمپلیٹس، عملے، وثیقہ رجسٹر اور سیٹنگز کو محفوظ رکھتے ہیں۔',
        formatDoc: (id, data) => ({
          id,
          title: `${data.shardKey || id} (${data.scope || 'vault'})`,
          subtitle: `${Number(data.recordCount || 0)} records · By ${data.updatedBy || 'System'}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'users',
        labelEn: 'Users & Vendor Chambers',
        labelUr: 'رجسٹرڈ وینڈرز اور صارفین',
        descriptionEn: 'Registered vendor chambers, admin accounts, and user profiles stored in cloud.',
        descriptionUr: 'فائراسٹور میں محفوظ وینڈر چیمبرز، ایڈمن اکاؤنٹس اور رجسٹرڈ صارفین کی پروفائلز۔',
        formatDoc: (id, data) => ({
          id,
          title: String(data.fullName || data.businessName || data.email || id),
          subtitle: `${data.role || 'user'} · ${data.status || 'active'}${data.email ? ` · ${data.email}` : ''}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'documents',
        labelEn: 'Saved Legal Deeds',
        labelUr: 'محفوظ شدہ قانونی دستاویزات',
        descriptionEn: 'Finalized and draft deeds synced from vendor and admin workspaces.',
        descriptionUr: 'وینڈرز اور ایڈمن کے بنائے ہوئے فائنل اور ڈرافٹ قانونی معاہدے / دستاویزات۔',
        formatDoc: (id, data) => ({
          id,
          title: `${data.serialNumber || id} — ${data.templateTitle || 'Legal Deed'}`,
          subtitle: `${data.vendorBusinessName || data.vendorCode || 'Chamber'} · Status: ${data.status || 'final'}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'clients',
        labelEn: 'Client Directory',
        labelUr: 'کلائنٹس ڈائریکٹری',
        descriptionEn: 'Saved client profiles, city, and contact records backed up in cloud.',
        descriptionUr: 'محفوظ کلائنٹس کے نام، شہر اور رابطے کی تفصیلات۔',
        formatDoc: (id, data) => ({
          id,
          title: String(data.fullName || data.payload?.full_name || id),
          subtitle: `${data.city || data.payload?.city || 'Pakistan'}${data.mobile || data.payload?.mobile ? ` · ${data.mobile || data.payload?.mobile}` : ''}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'verified_deeds',
        labelEn: 'QR Verified Deed Registry',
        labelUr: 'کیو آر تصدیق شدہ دستاویزات',
        descriptionEn: 'Online verification records checked when anyone scans a deed QR code.',
        descriptionUr: 'دستاویز پر موجود کیو آر کوڈ اسکین کرنے پر تصدیق ہونے والا آن لائن ریکارڈ۔',
        formatDoc: (id, data) => ({
          id,
          title: `${data.serialNumber || id} — ${data.templateTitle || 'Verified Deed'}`,
          subtitle: `${data.vendorBusinessName || data.vendorCode || 'Chamber'} · ${data.status || 'valid'}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.issuedDate),
        }),
      },
      {
        key: 'renewal_requests',
        labelEn: 'Package Renewal Requests',
        labelUr: 'پیکج تجدید کی درخواستیں',
        descriptionEn: 'Vendor subscription renewal & payment receipt submissions.',
        descriptionUr: 'وینڈرز کی جانب سے پیکج اپ گریڈ اور ادائیگی کی رسیدوں کی درخواستیں۔',
        formatDoc: (id, data) => ({
          id,
          title: `${data.vendorName || 'Vendor'} — ${data.packageName || 'Package'}`,
          subtitle: `PKR ${Number(data.quotedAmountPkr || 0).toLocaleString()} · Status: ${data.status || 'pending'}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'contact_inquiries',
        labelEn: 'Visitor & Support Inquiries',
        labelUr: 'وزیٹر و سپورٹ پیغامات',
        descriptionEn: 'Contact form submissions persisted in Firestore for Admin inbox review.',
        descriptionUr: 'ویب سائٹ کے رابطہ فارم اور فوری رابطہ بٹن سے موصول ہونے والے پیغامات۔',
        formatDoc: (id, data) => ({
          id,
          title: `${data.name || 'Visitor'} — ${data.subject || 'Inquiry'}`,
          subtitle: `${data.source || 'contact'} · Status: ${data.status || 'new'}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'qr_print_shops',
        labelEn: 'QR Print Shop Counters',
        labelUr: 'کیو آر پرنٹ شاپس',
        descriptionEn: 'Persisted QR print counter pricing & branding configurations across restarts.',
        descriptionUr: 'پرنٹ شاپ کاؤنٹرز کے ریٹس، نام اور کیو آر برانڈنگ سیٹنگز۔',
        formatDoc: (id, data) => ({
          id,
          title: `${data.shopName || id} (${data.shopCode || id})`,
          subtitle: `B&W PKR ${Number(data.bwRatePkr || 0)} · Color PKR ${Number(data.colorRatePkr || 0)}`,
          updatedAt: formatFirestoreTimestamp(data.updatedAt || data.createdAt),
        }),
      },
      {
        key: 'admins',
        labelEn: 'Authorized Cloud Admins',
        labelUr: 'مجاز کلاؤڈ ایڈمنز',
        descriptionEn: 'Admin accounts granted full Firestore read/write access by security rules.',
        descriptionUr: 'وہ ایڈمن اکاؤنٹس جنہیں سیکیورٹی رولز کے تحت مکمل فائراسٹور کلاؤڈ رسائی حاصل ہے۔',
        formatDoc: (id, data) => ({
          id,
          title: String(data.email || id),
          subtitle: `Role: ${data.adminRole || 'admin'}`,
          updatedAt: formatFirestoreTimestamp(data.createdAt),
        }),
      },
    ];

    const collections: FirestoreCollectionSummary[] = [];
    let totalDocsLoaded = 0;

    for (const spec of specs) {
      if (!spec.publicReadable && !authVerified) {
        collections.push({
          key: spec.key,
          labelEn: spec.labelEn,
          labelUr: spec.labelUr,
          descriptionEn: spec.descriptionEn,
          descriptionUr: spec.descriptionUr,
          status: 'auth_required',
          docCount: 0,
          items: [],
        });
        continue;
      }

      try {
        const snap = await getDocs(collection(db, spec.key));
        const mapped: FirestoreInspectedDoc[] = [];
        snap.forEach((docSnap) => {
          mapped.push(spec.formatDoc(docSnap.id, (docSnap.data() || {}) as Record<string, any>));
        });
        mapped.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
        totalDocsLoaded += snap.size;
        collections.push({
          key: spec.key,
          labelEn: spec.labelEn,
          labelUr: spec.labelUr,
          descriptionEn: spec.descriptionEn,
          descriptionUr: spec.descriptionUr,
          status: 'loaded',
          docCount: snap.size,
          items: mapped.slice(0, 25),
        });
      } catch (err) {
        let friendlyErr = err instanceof Error ? err.message : 'Unable to read collection.';
        try {
          handleFirestoreError(err, OperationType.LIST, spec.key);
        } catch (wrapped) {
          if (wrapped instanceof Error) {
            try {
              const parsed = JSON.parse(wrapped.message);
              friendlyErr = String(parsed.error || friendlyErr);
            } catch {
              friendlyErr = wrapped.message;
            }
          }
        }
        collections.push({
          key: spec.key,
          labelEn: spec.labelEn,
          labelUr: spec.labelUr,
          descriptionEn: spec.descriptionEn,
          descriptionUr: spec.descriptionUr,
          status: 'error',
          docCount: 0,
          errorText: friendlyErr,
          items: [],
        });
      }
    }

    return {
      projectId,
      databaseId,
      consoleDataUrl,
      consoleRulesUrl,
      isOnlineReachable,
      authConnected,
      authVerified,
      authEmail,
      checkedAt: new Date().toISOString(),
      totalDocsLoaded,
      collections,
    };
  }

  subscribeActivityMetrics(
    onUpdate: (metrics: PortalActivityCloudMetrics) => void
  ): Unsubscribe {
    let active = true;
    let innerUnsub: Unsubscribe | null = null;

    testFirestoreConnection()
      .then((online) => {
        if (!active || !online) return;
        const metricsRef = doc(db, 'portal_config', 'activity_metrics');
        innerUnsub = onSnapshot(
          metricsRef,
          (snap) => {
            if (!snap.exists()) return;
            const data = snap.data();
            const payload = (data?.payload || {}) as Partial<PortalActivityCloudMetrics>;
            if (!payload || typeof payload !== 'object') return;
            onUpdate({
              totalVendors: Math.max(0, Number(payload.totalVendors || 0)),
              activeVendors: Math.max(0, Number(payload.activeVendors || 0)),
              registeredUsers: Math.max(0, Number(payload.registeredUsers || 0)),
              activeUsers: Math.max(0, Number(payload.activeUsers || 0)),
              dailyVisitors: Math.max(0, Number(payload.dailyVisitors || 0)),
              dailyVisits: Math.max(0, Number(payload.dailyVisits || 0)),
              totalVisits: Math.max(0, Number(payload.totalVisits || 0)),
              uniqueVisitors: Math.max(0, Number(payload.uniqueVisitors || 0)),
              totalServices: Math.max(0, Number(payload.totalServices || 0)),
              completedDrafts: Math.max(0, Number(payload.completedDrafts || 0)),
              completedResumes: Math.max(0, Number(payload.completedResumes || 0)),
              dateKey: String(payload.dateKey || new Date().toISOString().slice(0, 10)),
              cloudUserDocs:
                typeof payload.cloudUserDocs === 'number'
                  ? Math.max(0, payload.cloudUserDocs)
                  : undefined,
              updatedAt:
                formatFirestoreTimestamp(data?.updatedAt) ||
                String(payload.updatedAt || new Date().toISOString()),
            });
          },
          (error) => {
            if (isFirestoreOfflineError(error)) return;
            try {
              handleFirestoreError(error, OperationType.GET, 'portal_config/activity_metrics');
            } catch {
              // Allow fallback to StorageService + /api/portal-stats if Firestore is offline
            }
          }
        );
      })
      .catch(() => {});

    return () => {
      active = false;
      if (innerUnsub) {
        innerUnsub();
        innerUnsub = null;
      }
    };
  }

  async fetchLiveFirestoreRoleCounts(isAdminContext: boolean): Promise<{
    totalVendors: number;
    activeVendors: number;
    registeredUsers: number;
    activeUsers: number;
    cloudUserDocs: number;
  } | null> {
    if (!isAdminContext) return null;
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return null;
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').toLowerCase();

    try {
      if (email !== MASTER_ADMIN_EMAIL) {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        if (!adminSnap.exists()) return null;
      }
      const usersSnap = await getDocs(collection(db, 'users'));
      let totalVendors = 0;
      let activeVendors = 0;
      let registeredUsers = 0;
      let activeUsers = 0;
      usersSnap.forEach((d) => {
        const u = d.data() || {};
        const role = String(u.role || '');
        const status = String(u.status || '');
        if (role === 'vendor') {
          totalVendors += 1;
          if (status === 'active') activeVendors += 1;
        } else if (role === 'normal') {
          registeredUsers += 1;
          if (status === 'active') activeUsers += 1;
        }
      });
      return {
        totalVendors,
        activeVendors,
        registeredUsers,
        activeUsers,
        cloudUserDocs: usersSnap.size,
      };
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'users');
      } catch {
        return null;
      }
      return null;
    }
  }

  async publishActivityMetricsSnapshot(
    metrics: PortalActivityCloudMetrics,
    updatedBy: string
  ): Promise<boolean> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return false;
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').toLowerCase();

    try {
      if (email !== MASTER_ADMIN_EMAIL) {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        if (!adminSnap.exists()) return false;
      }
      await this.syncPortalConfig('activity_metrics', metrics, updatedBy);
      return true;
    } catch {
      return false;
    }
  }

  async syncContactInquiry(msg: QuickContactMessage): Promise<boolean> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified || !msg?.id) return false;
    const inquiryId = sanitizeId(msg.id);
    const uid = sanitizeId(fbUser.uid);

    const payload: Record<string, unknown> = {
      id: inquiryId,
      ownerUid: uid,
      name: clampStr(msg.name || 'Visitor', 120),
      subject: clampStr(msg.subject || 'Inquiry', 200),
      message: clampStr(msg.message || 'No message body', 4000),
      recipientEmail: clampStr(msg.recipient_email || 'info@mujahidayub.com', 160),
      emailSent: Boolean(msg.email_sent),
      source: msg.source === 'contact_section' ? 'contact_section' : 'quick_modal',
      status: msg.status === 'read' ? 'read' : 'new',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (msg.email && msg.email.trim()) {
      payload.email = clampStr(msg.email.trim(), 160);
    }
    if (msg.phone && msg.phone.trim()) {
      payload.phone = clampStr(msg.phone.trim(), 40);
    }

    try {
      const ref = doc(db, 'contact_inquiries', inquiryId);
      const existing = await getDoc(ref);
      if (existing.exists()) {
        return true;
      }
      await setDoc(ref, payload);
      return true;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `contact_inquiries/${inquiryId}`);
      } catch {
        return false;
      }
      return false;
    }
  }

  async fetchContactInquiriesFromFirestore(): Promise<QuickContactMessage[]> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified) return [];
    const uid = sanitizeId(fbUser.uid);
    const email = (fbUser.email || '').toLowerCase();
    try {
      let isAdminUser = email === MASTER_ADMIN_EMAIL;
      if (!isAdminUser) {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        isAdminUser = adminSnap.exists();
      }
      const q = isAdminUser
        ? collection(db, 'contact_inquiries')
        : query(collection(db, 'contact_inquiries'), where('ownerUid', '==', uid));
      const snap = await getDocs(q);
      const out: QuickContactMessage[] = [];
      snap.forEach((d) => {
        const data = d.data() || {};
        if (!data.id || !data.subject) return;
        out.push({
          id: String(data.id),
          name: String(data.name || 'Visitor'),
          subject: String(data.subject),
          message: String(data.message || ''),
          email: data.email ? String(data.email) : undefined,
          phone: data.phone ? String(data.phone) : undefined,
          recipient_email: String(data.recipientEmail || 'info@mujahidayub.com'),
          email_sent: Boolean(data.emailSent),
          smtp_configured: Boolean(data.emailSent),
          source: data.source === 'contact_section' ? 'contact_section' : 'quick_modal',
          created_at:
            formatFirestoreTimestamp(data.createdAt) || new Date().toISOString(),
          status: data.status === 'read' ? 'read' : 'new',
        });
      });
      return out;
    } catch {
      return [];
    }
  }

  async syncQrPrintShop(shop: {
    shopCode: string;
    shopName: string;
    bwRatePkr: number;
    colorRatePkr: number;
    duplexDiscountPct: number;
    defaultRetentionMinutes: 15 | 30 | 60;
    requirePickupPin: boolean;
    qrBranding?: unknown;
    qrStylePresets?: unknown[];
  }): Promise<boolean> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified || !shop?.shopCode) return false;
    const shopCode = sanitizeId(shop.shopCode).slice(0, 64);
    const uid = sanitizeId(fbUser.uid);

    const payload: Record<string, unknown> = {
      shopCode,
      ownerUid: uid,
      shopName: clampStr(shop.shopName || `Counter ${shopCode}`, 120),
      bwRatePkr: Math.max(1, Math.min(1000, Math.round(Number(shop.bwRatePkr || 10)))),
      colorRatePkr: Math.max(1, Math.min(2000, Math.round(Number(shop.colorRatePkr || 30)))),
      duplexDiscountPct: Math.max(0, Math.min(50, Math.round(Number(shop.duplexDiscountPct || 0)))),
      defaultRetentionMinutes:
        shop.defaultRetentionMinutes === 15 || shop.defaultRetentionMinutes === 60
          ? shop.defaultRetentionMinutes
          : 30,
      requirePickupPin: Boolean(shop.requirePickupPin),
      updatedAt: serverTimestamp(),
    };
    if (shop.qrBranding && typeof shop.qrBranding === 'object') {
      payload.qrBranding = sanitizeForFirestore(shop.qrBranding);
    }
    if (Array.isArray(shop.qrStylePresets)) {
      payload.qrStylePresets = sanitizeForFirestore(shop.qrStylePresets.slice(0, 25));
    }

    try {
      const ref = doc(db, 'qr_print_shops', shopCode);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const existingData = snap.data() || {};
        await updateDoc(ref, {
          ...payload,
          ownerUid: String(existingData.ownerUid || uid),
          createdAt: existingData.createdAt || serverTimestamp(),
        });
      } else {
        await setDoc(ref, {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      return true;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `qr_print_shops/${shopCode}`);
      } catch {
        return false;
      }
      return false;
    }
  }

  async fetchQrPrintShop(rawShopCode: string): Promise<{
    shopCode: string;
    shopName: string;
    bwRatePkr: number;
    colorRatePkr: number;
    duplexDiscountPct: number;
    defaultRetentionMinutes: 15 | 30 | 60;
    requirePickupPin: boolean;
    qrBranding?: Record<string, unknown>;
    qrStylePresets?: unknown[];
    updatedAtMs: number;
  } | null> {
    const shopCode = sanitizeId(rawShopCode).slice(0, 64);
    if (!shopCode) return null;
    try {
      const snap = await getDoc(doc(db, 'qr_print_shops', shopCode));
      if (!snap.exists()) return null;
      const data = snap.data() || {};
      const updatedIso = formatFirestoreTimestamp(data.updatedAt || data.createdAt);
      const updatedAtMs = updatedIso ? Date.parse(updatedIso) || Date.now() : Date.now();
      return {
        shopCode: String(data.shopCode || shopCode),
        shopName: String(data.shopName || `Counter ${shopCode}`),
        bwRatePkr: Number(data.bwRatePkr || 10),
        colorRatePkr: Number(data.colorRatePkr || 30),
        duplexDiscountPct: Number(data.duplexDiscountPct || 10),
        defaultRetentionMinutes:
          data.defaultRetentionMinutes === 15 || data.defaultRetentionMinutes === 60
            ? data.defaultRetentionMinutes
            : 30,
        requirePickupPin: Boolean(data.requirePickupPin),
        qrBranding:
          data.qrBranding && typeof data.qrBranding === 'object'
            ? (data.qrBranding as Record<string, unknown>)
            : undefined,
        qrStylePresets: Array.isArray(data.qrStylePresets) ? data.qrStylePresets : undefined,
        updatedAtMs,
      };
    } catch {
      return null;
    }
  }

  async deleteUserProfile(userId: string): Promise<boolean> {
    const fbUser = auth.currentUser;
    if (!fbUser || !fbUser.emailVerified || !userId) return false;
    const cleanId = sanitizeId(userId);
    try {
      await deleteDoc(doc(db, 'users', cleanId));
      return true;
    } catch {
      return false;
    }
  }
}

export const FirebaseSync = new FirebaseSyncManager();
