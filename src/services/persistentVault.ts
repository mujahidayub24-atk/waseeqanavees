export const APP_DATA_SCHEMA_VERSION = '2026.11.v6';

const IDB_NAME = 'deed_writer_persistent_vault';
const IDB_VERSION = 1;
const STORE_KV = 'kv_mirror';
const STORE_CHECKPOINTS = 'checkpoints';
const LAST_VERSION_KEY = 'mae_last_app_schema_version';
const LAST_MIRROR_TS_KEY = 'mae_last_idb_mirror_at';

export const PROTECTED_STORAGE_KEYS = [
  'mae_users',
  'mae_portal_settings',
  'mae_banners',
  'mae_packages',
  'mae_categories',
  'mae_subcategories',
  'mae_legal_templates',
  'mae_template_versions',
  'mae_pre_built_forms',
  'mae_vendor_documents',
  'mae_vendor_serial_trackers',
  'mae_important_links',
  'mae_admin_logs',
  'mae_website_content',
  'mae_public_cv_draft',
  'mae_public_cv_versions',
  'mae_legal_clauses',
  'mae_deleted_default_clauses',
  'mae_clause_cloud_sync_state',
  'mae_print_settings',
  'mae_category_print_settings',
  'mae_vendor_subscriptions',
  'mae_vendor_payments',
  'mae_renewal_requests',
  'mae_portal_notifications',
  'mae_vendor_status_history',
  'mae_email_config',
  'mae_daily_scheduler_state',
  'mae_dynamic_variables',
  'mae_draft_versions',
  'mae_client_records',
  'mae_waseeqa_register',
  'mae_template_requests',
  'mae_chamber_staff',
  'mae_vendor_snippets',
  'mae_normal_user_transactions',
  'mae_purged_auto_catalog_v1',
  'mae_data_protection_prefs',
] as const;

const MERGEABLE_ARRAY_KEYS = new Set<string>([
  'mae_users',
  'mae_packages',
  'mae_categories',
  'mae_subcategories',
  'mae_legal_templates',
  'mae_template_versions',
  'mae_pre_built_forms',
  'mae_vendor_documents',
  'mae_important_links',
  'mae_legal_clauses',
  'mae_vendor_subscriptions',
  'mae_vendor_payments',
  'mae_renewal_requests',
  'mae_portal_notifications',
  'mae_vendor_status_history',
  'mae_dynamic_variables',
  'mae_client_records',
  'mae_waseeqa_register',
  'mae_template_requests',
  'mae_chamber_staff',
  'mae_vendor_snippets',
  'mae_normal_user_transactions',
]);

export type CheckpointReason = 'pre_update' | 'daily' | 'manual' | 'pre_restore';

export interface VaultCheckpointSummary {
  documents: number;
  templates: number;
  categories: number;
  clients: number;
  waseeqaEntries: number;
  users: number;
}

export interface VaultCheckpoint {
  id: string;
  label: string;
  reason: CheckpointReason;
  appVersion: string;
  createdAt: string;
  summary: VaultCheckpointSummary;
  data: Record<string, string>;
}

interface KvMirrorRow {
  key: string;
  value: string;
  updatedAt: string;
}

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (!hasIndexedDb()) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(STORE_CHECKPOINTS)) {
          db.createObjectStore(STORE_CHECKPOINTS, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readAllKvRows(db: IDBDatabase): Promise<KvMirrorRow[]> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const store = tx.objectStore(STORE_KV);
      const req = store.getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function writeKvRows(db: IDBDatabase, rows: KvMirrorRow[]): Promise<void> {
  if (rows.length === 0) return Promise.resolve();
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      const store = tx.objectStore(STORE_KV);
      rows.forEach((row) => store.put(row));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readAllCheckpointsFromDb(db: IDBDatabase): Promise<VaultCheckpoint[]> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CHECKPOINTS, 'readonly');
      const store = tx.objectStore(STORE_CHECKPOINTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? (req.result as VaultCheckpoint[]) : [];
        resolve(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

function putCheckpointToDb(db: IDBDatabase, cp: VaultCheckpoint): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CHECKPOINTS, 'readwrite');
      tx.objectStore(STORE_CHECKPOINTS).put(cp);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function deleteCheckpointFromDb(db: IDBDatabase, id: string): Promise<void> {
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CHECKPOINTS, 'readwrite');
      tx.objectStore(STORE_CHECKPOINTS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function safeParseArray(raw: string | null): any[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function mergeArrayJsonById(localRaw: string | null, mirrorRaw: string): { mergedRaw: string; added: number } {
  const localArr = safeParseArray(localRaw);
  const mirrorArr = safeParseArray(mirrorRaw);
  if (mirrorArr.length === 0) {
    return { mergedRaw: localRaw || '[]', added: 0 };
  }
  const map = new Map<string, any>();
  let added = 0;

  localArr.forEach((item, idx) => {
    const id = item && typeof item === 'object' && item.id ? String(item.id) : `__local_${idx}`;
    map.set(id, item);
  });

  mirrorArr.forEach((item, idx) => {
    const id = item && typeof item === 'object' && item.id ? String(item.id) : `__mirror_${idx}`;
    if (!map.has(id)) {
      map.set(id, item);
      added += 1;
    } else {
      const cur = map.get(id);
      const curTs = String(cur?.updated_at || cur?.created_at || '');
      const mirTs = String(item?.updated_at || item?.created_at || '');
      if (mirTs && (!curTs || mirTs > curTs)) {
        map.set(id, item);
      }
    }
  });

  return { mergedRaw: JSON.stringify(Array.from(map.values())), added };
}

function collectCurrentSnapshot(): { data: Record<string, string>; summary: VaultCheckpointSummary } {
  const data: Record<string, string> = {};
  if (typeof localStorage === 'undefined') {
    return {
      data,
      summary: { documents: 0, templates: 0, categories: 0, clients: 0, waseeqaEntries: 0, users: 0 },
    };
  }
  for (const key of PROTECTED_STORAGE_KEYS) {
    const val = localStorage.getItem(key);
    if (val !== null) {
      data[key] = val;
    }
  }
  const summary: VaultCheckpointSummary = {
    documents: safeParseArray(data.mae_vendor_documents ?? null).length,
    templates: safeParseArray(data.mae_legal_templates ?? null).length,
    categories: safeParseArray(data.mae_categories ?? null).length,
    clients: safeParseArray(data.mae_client_records ?? null).length,
    waseeqaEntries: safeParseArray(data.mae_waseeqa_register ?? null).length,
    users: safeParseArray(data.mae_users ?? null).length,
  };
  return { data, summary };
}

function hasMeaningfulUserData(summary: VaultCheckpointSummary): boolean {
  return (
    summary.documents > 0 ||
    summary.templates > 0 ||
    summary.categories > 0 ||
    summary.clients > 0 ||
    summary.waseeqaEntries > 0
  );
}

const pendingMirrorQueue = new Map<string, string>();
let mirrorFlushTimer: ReturnType<typeof setTimeout> | null = null;
let isHydratingOrMerging = false;
let mirrorHookInstalled = false;
let protectedWriteListener: ((key: string) => void) | null = null;
const PROTECTED_KEY_SET = new Set<string>(PROTECTED_STORAGE_KEYS as readonly string[]);

async function flushMirrorQueue() {
  mirrorFlushTimer = null;
  if (pendingMirrorQueue.size === 0 || !hasIndexedDb()) return;
  const entries = Array.from(pendingMirrorQueue.entries());
  pendingMirrorQueue.clear();
  const db = await openVaultDb();
  if (!db) return;
  const now = new Date().toISOString();
  await writeKvRows(
    db,
    entries.map(([key, value]) => ({ key, value, updatedAt: now }))
  );
  try {
    localStorage.setItem(LAST_MIRROR_TS_KEY, now);
  } catch {
    // ignore quota error on timestamp
  }
  db.close();
}

export const PersistentVault = {
  setHydratingFlag(flag: boolean): void {
    isHydratingOrMerging = flag;
  },

  installLocalStorageMirrorHook(onProtectedWrite?: (key: string) => void): void {
    if (onProtectedWrite) {
      protectedWriteListener = onProtectedWrite;
    }
    try {
      if (mirrorHookInstalled || typeof window === 'undefined' || !window.localStorage) return;
      mirrorHookInstalled = true;

      const origSetItem = window.localStorage.setItem.bind(window.localStorage);
      window.localStorage.setItem = (key: string, value: string) => {
        origSetItem(key, value);
        if (PROTECTED_KEY_SET.has(key)) {
          this.mirrorKey(key, String(value));
          if (!isHydratingOrMerging && key !== 'mae_data_protection_prefs') {
            protectedWriteListener?.(key);
          }
        }
      };
    } catch {
      // Ignore restricted storage environments (e.g. strict sandboxed iframes)
    }
  },

  mirrorKey(key: string, value: string): void {
    if (!hasIndexedDb()) return;
    pendingMirrorQueue.set(key, value);
    if (!mirrorFlushTimer) {
      mirrorFlushTimer = setTimeout(() => {
        flushMirrorQueue().catch(() => {});
      }, 250);
    }
  },

  async mirrorAllFromLocalStorage(): Promise<number> {
    if (!hasIndexedDb() || typeof localStorage === 'undefined') return 0;
    const db = await openVaultDb();
    if (!db) return 0;
    const now = new Date().toISOString();
    const rows: KvMirrorRow[] = [];
    for (const key of PROTECTED_STORAGE_KEYS) {
      const val = localStorage.getItem(key);
      if (val !== null) {
        rows.push({ key, value: val, updatedAt: now });
      }
    }
    await writeKvRows(db, rows);
    db.close();
    try {
      localStorage.setItem(LAST_MIRROR_TS_KEY, now);
    } catch {
      // ignore
    }
    return rows.length;
  },

  async bootRecoverAndCheckpoint(): Promise<{
    restoredKeys: number;
    mergedRecords: number;
    createdPreUpdateCheckpoint: boolean;
  }> {
    if (!hasIndexedDb() || typeof localStorage === 'undefined') {
      return { restoredKeys: 0, mergedRecords: 0, createdPreUpdateCheckpoint: false };
    }

    const db = await openVaultDb();
    if (!db) {
      return { restoredKeys: 0, mergedRecords: 0, createdPreUpdateCheckpoint: false };
    }

    let restoredKeys = 0;
    let mergedRecords = 0;
    isHydratingOrMerging = true;

    try {
      const kvRows = await readAllKvRows(db);
      for (const row of kvRows) {
        if (!row?.key || typeof row.value !== 'string') continue;
        const localVal = localStorage.getItem(row.key);
        const isEmptyLocal =
          localVal === null ||
          localVal === '' ||
          localVal === '[]' ||
          localVal === '{}';

        if (isEmptyLocal && row.value && row.value !== '[]' && row.value !== '{}') {
          try {
            localStorage.setItem(row.key, row.value);
            restoredKeys += 1;
          } catch {
            // ignore localStorage quota overflow
          }
        } else if (MERGEABLE_ARRAY_KEYS.has(row.key) && localVal !== null) {
          const { mergedRaw, added } = mergeArrayJsonById(localVal, row.value);
          if (added > 0) {
            try {
              localStorage.setItem(row.key, mergedRaw);
              mergedRecords += added;
            } catch {
              // ignore quota overflow
            }
          }
        }
      }

      const { data, summary } = collectCurrentSnapshot();
      const prevVersion = localStorage.getItem(LAST_VERSION_KEY);
      let createdPreUpdateCheckpoint = false;

      if (prevVersion && prevVersion !== APP_DATA_SCHEMA_VERSION && hasMeaningfulUserData(summary)) {
        const cp: VaultCheckpoint = {
          id: `cp-update-${Date.now()}`,
          label: `Pre-Update Auto Backup (${prevVersion} -> ${APP_DATA_SCHEMA_VERSION})`,
          reason: 'pre_update',
          appVersion: prevVersion,
          createdAt: new Date().toISOString(),
          summary,
          data,
        };
        await putCheckpointToDb(db, cp);
        createdPreUpdateCheckpoint = true;
      }

      // Daily automatic checkpoint if meaningful user data exists
      const todayPrefix = new Date().toISOString().split('T')[0];
      const existingCheckpoints = await readAllCheckpointsFromDb(db);
      const hasDailyToday = existingCheckpoints.some(
        (c) => c.reason === 'daily' && c.createdAt.startsWith(todayPrefix)
      );
      if (!hasDailyToday && hasMeaningfulUserData(summary)) {
        const dailyCp: VaultCheckpoint = {
          id: `cp-daily-${todayPrefix}`,
          label: `Daily Auto Checkpoint (${todayPrefix})`,
          reason: 'daily',
          appVersion: APP_DATA_SCHEMA_VERSION,
          createdAt: new Date().toISOString(),
          summary,
          data,
        };
        await putCheckpointToDb(db, dailyCp);
      }

      // Prune auto checkpoints beyond 8 while keeping manual checkpoints up to 5
      const allCps = await readAllCheckpointsFromDb(db);
      const autoCps = allCps.filter((c) => c.reason !== 'manual');
      const manualCps = allCps.filter((c) => c.reason === 'manual');
      for (const oldAuto of autoCps.slice(8)) {
        await deleteCheckpointFromDb(db, oldAuto.id);
      }
      for (const oldManual of manualCps.slice(5)) {
        await deleteCheckpointFromDb(db, oldManual.id);
      }

      try {
        localStorage.setItem(LAST_VERSION_KEY, APP_DATA_SCHEMA_VERSION);
      } catch {
        // ignore
      }

      // Mirror current localStorage state back to IndexedDB
      const now = new Date().toISOString();
      const mirrorRows: KvMirrorRow[] = Object.entries(data).map(([key, value]) => ({
        key,
        value,
        updatedAt: now,
      }));
      await writeKvRows(db, mirrorRows);

      return { restoredKeys, mergedRecords, createdPreUpdateCheckpoint };
    } finally {
      isHydratingOrMerging = false;
      db.close();
    }
  },

  async createCheckpoint(
    label?: string,
    reason: CheckpointReason = 'manual'
  ): Promise<VaultCheckpoint | null> {
    if (!hasIndexedDb() || typeof localStorage === 'undefined') return null;
    const db = await openVaultDb();
    if (!db) return null;
    try {
      const { data, summary } = collectCurrentSnapshot();
      const cp: VaultCheckpoint = {
        id: `cp-${reason}-${Date.now()}`,
        label: label?.trim() || `Manual Checkpoint (${new Date().toLocaleString()})`,
        reason,
        appVersion: APP_DATA_SCHEMA_VERSION,
        createdAt: new Date().toISOString(),
        summary,
        data,
      };
      await putCheckpointToDb(db, cp);
      await this.mirrorAllFromLocalStorage();
      return cp;
    } finally {
      db.close();
    }
  },

  async listCheckpoints(): Promise<VaultCheckpoint[]> {
    if (!hasIndexedDb()) return [];
    const db = await openVaultDb();
    if (!db) return [];
    try {
      return await readAllCheckpointsFromDb(db);
    } finally {
      db.close();
    }
  },

  async deleteCheckpoint(id: string): Promise<void> {
    if (!hasIndexedDb()) return;
    const db = await openVaultDb();
    if (!db) return;
    try {
      await deleteCheckpointFromDb(db, id);
    } finally {
      db.close();
    }
  },

  async restoreCheckpoint(
    checkpointId: string,
    mode: 'merge' | 'replace' = 'merge'
  ): Promise<{ success: boolean; restoredKeys: number; mergedRecords: number }> {
    if (!hasIndexedDb() || typeof localStorage === 'undefined') {
      return { success: false, restoredKeys: 0, mergedRecords: 0 };
    }
    const db = await openVaultDb();
    if (!db) return { success: false, restoredKeys: 0, mergedRecords: 0 };

    try {
      const list = await readAllCheckpointsFromDb(db);
      const target = list.find((c) => c.id === checkpointId);
      if (!target) return { success: false, restoredKeys: 0, mergedRecords: 0 };

      // Always capture a pre_restore safety checkpoint first
      const current = collectCurrentSnapshot();
      if (hasMeaningfulUserData(current.summary)) {
        await putCheckpointToDb(db, {
          id: `cp-prerestore-${Date.now()}`,
          label: `Safety Snapshot Before Restore`,
          reason: 'pre_restore',
          appVersion: APP_DATA_SCHEMA_VERSION,
          createdAt: new Date().toISOString(),
          summary: current.summary,
          data: current.data,
        });
      }

      let restoredKeys = 0;
      let mergedRecords = 0;
      isHydratingOrMerging = true;

      for (const [key, val] of Object.entries(target.data || {})) {
        if (typeof val !== 'string') continue;
        if (mode === 'merge' && MERGEABLE_ARRAY_KEYS.has(key)) {
          const cur = localStorage.getItem(key);
          const { mergedRaw, added } = mergeArrayJsonById(cur, val);
          localStorage.setItem(key, mergedRaw);
          mergedRecords += added;
          restoredKeys += 1;
        } else {
          localStorage.setItem(key, val);
          restoredKeys += 1;
        }
      }

      await this.mirrorAllFromLocalStorage();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
        window.dispatchEvent(new Event('mae:clauses-updated'));
      }
      return { success: true, restoredKeys, mergedRecords };
    } finally {
      isHydratingOrMerging = false;
      db.close();
    }
  },

  getLastLocalMirrorAt(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(LAST_MIRROR_TS_KEY);
  },

  async getVaultOverview(): Promise<{
    indexedDbAvailable: boolean;
    mirroredKeyCount: number;
    checkpointCount: number;
    lastMirroredAt: string | null;
    schemaVersion: string;
  }> {
    const lastMirroredAt = this.getLastLocalMirrorAt();
    if (!hasIndexedDb()) {
      return {
        indexedDbAvailable: false,
        mirroredKeyCount: 0,
        checkpointCount: 0,
        lastMirroredAt,
        schemaVersion: APP_DATA_SCHEMA_VERSION,
      };
    }
    const db = await openVaultDb();
    if (!db) {
      return {
        indexedDbAvailable: false,
        mirroredKeyCount: 0,
        checkpointCount: 0,
        lastMirroredAt,
        schemaVersion: APP_DATA_SCHEMA_VERSION,
      };
    }
    try {
      const [kvRows, cps] = await Promise.all([
        readAllKvRows(db),
        readAllCheckpointsFromDb(db),
      ]);
      return {
        indexedDbAvailable: true,
        mirroredKeyCount: kvRows.length,
        checkpointCount: cps.length,
        lastMirroredAt,
        schemaVersion: APP_DATA_SCHEMA_VERSION,
      };
    } finally {
      db.close();
    }
  },
};
