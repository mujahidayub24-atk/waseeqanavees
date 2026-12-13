import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { PortalSettings, User } from '../types';
import {
  OfficeDirectIncome,
  OfficeExpense,
  OfficeInvoice,
  OfficeInvoiceLineItem,
  OfficeInvoiceStatus,
  OfficeLetterDocument,
  OfficeLetterhead,
  OfficeRecordType,
  OfficeReceipt,
  OfficeStationeryItem,
  OfficeStationeryTransaction,
  OfficeWorkspaceDataset,
  UnifiedIncomeLedgerRow,
} from '../types/officeManagement';

const STORAGE_PREFIX = 'mae_oms_v1_';
const COLLECTION_NAME = 'office_records';

function sanitizeVendorKey(vendorId: string): string {
  return String(vendorId || 'unknown')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 96);
}

function makeStorageKey(vendorId: string): string {
  return `${STORAGE_PREFIX}${sanitizeVendorKey(vendorId)}`;
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0;
  return `Rs. ${safe.toLocaleString('en-PK', { maximumFractionDigits: 2 })}`;
}

export function generateRecordId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_\-]/g, '_');
}

export function buildAutoLetterheadFromUser(
  user: User,
  portalSettings?: PortalSettings
): OfficeLetterhead {
  const now = new Date().toISOString();
  const addressParts = [
    user.address?.trim(),
    user.court_or_tehsil_office?.trim(),
    user.tehsil?.trim(),
    user.district?.trim(),
    user.city?.trim(),
    user.province?.trim(),
  ].filter((p, idx, arr) => Boolean(p) && arr.indexOf(p) === idx);

  const officeName =
    user.business_name?.trim() ||
    user.occupation_or_organization?.trim() ||
    `${user.full_name} Office`;

  const regNo = [user.license_number?.trim(), user.vendor_code?.trim()]
    .filter(Boolean)
    .join(' · ');

  return {
    id: `lh_default_${sanitizeVendorKey(user.id)}`,
    vendor_id: user.id,
    name: 'بنیادی دفتری لیٹر ہیڈ / Default Office Letterhead',
    is_default: true,
    office_name: officeName,
    owner_name: user.full_name || '',
    address: addressParts.join('، ') || portalSettings?.address_ur || '',
    mobile: user.mobile || '',
    whatsapp: user.whatsapp_number || user.mobile || '',
    email: user.email || '',
    website: portalSettings?.general?.website_url || '',
    registration_number: regNo,
    logo_data_url: portalSettings?.general?.logo_url || '',
    logo_position: 'right',
    logo_size_px: 72,
    header_style: 'emerald',
    accent_color: '#064e3b',
    footer_note: 'کمپیوٹر سے تیار کردہ دفتری ریکارڈ · Computer Generated Official Document',
    created_at: now,
    updated_at: now,
  };
}

export function createEmptyWorkspace(
  user: User,
  portalSettings?: PortalSettings
): OfficeWorkspaceDataset {
  const now = new Date().toISOString();
  return {
    vendor_id: user.id,
    letterheads: [buildAutoLetterheadFromUser(user, portalSettings)],
    letters: [],
    invoices: [],
    receipts: [],
    stationeryItems: [],
    stationeryTransactions: [],
    expenses: [],
    directIncomes: [],
    updated_at: now,
  };
}

/**
 * Pure financial calculator for invoices (including any linked receipts).
 * Guarantees zero floating-point drift and exact status derivation.
 */
export function computeInvoiceFinancials(
  items: OfficeInvoiceLineItem[],
  discountRaw: number,
  advancePaidRaw: number,
  linkedReceiptsSum = 0
): {
  normalizedItems: OfficeInvoiceLineItem[];
  subtotal: number;
  discount: number;
  net_total: number;
  advance_paid: number;
  total_received: number;
  balance_due: number;
  status: OfficeInvoiceStatus;
} {
  const normalizedItems = items.map((item) => {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const unitPrice = Math.max(0, Number(item.unit_price) || 0);
    const lineTotal = Math.round(qty * unitPrice * 100) / 100;
    return {
      ...item,
      quantity: qty,
      unit_price: unitPrice,
      line_total: lineTotal,
    };
  });

  const subtotal =
    Math.round(normalizedItems.reduce((sum, it) => sum + it.line_total, 0) * 100) / 100;
  const discount = Math.min(subtotal, Math.max(0, Math.round((Number(discountRaw) || 0) * 100) / 100));
  const net_total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const advance_paid = Math.max(0, Math.round((Number(advancePaidRaw) || 0) * 100) / 100);
  const linked = Math.max(0, Math.round((Number(linkedReceiptsSum) || 0) * 100) / 100);
  const total_received = Math.round((advance_paid + linked) * 100) / 100;
  const balance_due = Math.max(0, Math.round((net_total - total_received) * 100) / 100);

  let status: OfficeInvoiceStatus = 'unpaid';
  if (net_total > 0 && balance_due <= 0.01) {
    status = 'paid';
  } else if (total_received > 0 && balance_due > 0.01) {
    status = 'partial';
  } else if (net_total === 0 && total_received === 0) {
    status = 'unpaid';
  }

  return {
    normalizedItems,
    subtotal,
    discount,
    net_total,
    advance_paid,
    total_received,
    balance_due,
    status,
  };
}

/**
 * Computes how much cash was collected via Receipts linked to a given invoice.
 */
export function getLinkedReceiptsTotalForInvoice(
  invoiceId: string,
  receipts: OfficeReceipt[]
): number {
  const sum = receipts
    .filter((r) => r.linked_invoice_id === invoiceId)
    .reduce((acc, r) => acc + (Number(r.amount_received) || 0), 0);
  return Math.round(sum * 100) / 100;
}

/**
 * Reconciles every invoice's balance_due and status against linked receipts
 * without double counting.
 */
export function reconcileInvoicesWithReceipts(
  invoices: OfficeInvoice[],
  receipts: OfficeReceipt[]
): OfficeInvoice[] {
  return invoices.map((inv) => {
    const linkedSum = getLinkedReceiptsTotalForInvoice(inv.id, receipts);
    const calc = computeInvoiceFinancials(inv.items, inv.discount, inv.advance_paid, linkedSum);
    return {
      ...inv,
      items: calc.normalizedItems,
      subtotal: calc.subtotal,
      discount: calc.discount,
      net_total: calc.net_total,
      advance_paid: calc.advance_paid,
      balance_due: calc.balance_due,
      status: calc.status,
    };
  });
}

/**
 * Builds the unified non-duplicating Income Ledger:
 * 1. Invoice initial advances (`invoice.advance_paid > 0`) — counted once per invoice.
 * 2. Receipts (`receipt.amount_received > 0`) — every payment receipt (whether standalone
 *    or installment against an invoice) is recorded once; linked receipts reduce invoice
 *    `balance_due` without modifying `invoice.advance_paid`, preventing ANY duplicate counting!
 * 3. Direct standalone income entries (`OfficeDirectIncome`).
 */
export function buildUnifiedIncomeLedger(
  dataset: OfficeWorkspaceDataset
): UnifiedIncomeLedgerRow[] {
  const rows: UnifiedIncomeLedgerRow[] = [];

  for (const inv of dataset.invoices) {
    const adv = Math.max(0, Number(inv.advance_paid) || 0);
    if (adv > 0) {
      rows.push({
        id: `inc_inv_${inv.id}`,
        source: 'invoice_advance',
        reference_no: inv.invoice_number,
        date: inv.date,
        customer_name: inv.customer_name,
        description:
          inv.items.map((it) => it.description).filter(Boolean).join(', ') ||
          `Invoice ${inv.invoice_number}`,
        amount: adv,
        payment_method: inv.payment_method,
        linked_invoice_number: inv.invoice_number,
      });
    }
  }

  for (const rcp of dataset.receipts) {
    const amt = Math.max(0, Number(rcp.amount_received) || 0);
    if (amt > 0) {
      rows.push({
        id: `inc_rcp_${rcp.id}`,
        source: 'receipt',
        reference_no: rcp.receipt_number,
        date: rcp.date,
        customer_name: rcp.customer_name,
        description: rcp.purpose || `Receipt ${rcp.receipt_number}`,
        amount: amt,
        payment_method: rcp.payment_method,
        linked_invoice_number: rcp.linked_invoice_number,
      });
    }
  }

  for (const inc of dataset.directIncomes) {
    const amt = Math.max(0, Number(inc.amount_received) || 0);
    if (amt > 0) {
      rows.push({
        id: `inc_dir_${inc.id}`,
        source: 'direct',
        reference_no: 'DIRECT',
        date: inc.date,
        customer_name: inc.customer_name,
        description: inc.service_description,
        amount: amt,
        payment_method: inc.payment_method,
      });
    }
  }

  return rows.sort((a, b) => b.date.localeCompare(a.date));
}

export function generateNextSequenceNumber(
  prefix: 'INV' | 'RCP' | 'LTR',
  existingNumbers: string[]
): string {
  const year = new Date().getFullYear();
  const rx = new RegExp(`^${prefix}-${year}-(\\d+)$`, 'i');
  let maxSeq = 0;
  for (const num of existingNumbers) {
    const match = rx.exec((num || '').trim());
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) maxSeq = parsed;
    }
  }
  return `${prefix}-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

function sanitizeForFirestore(val: unknown, depth = 0): unknown {
  if (depth > 8) return null;
  if (val === undefined || typeof val === 'function') return null;
  if (val === null || typeof val === 'boolean' || typeof val === 'number' || typeof val === 'string') {
    return typeof val === 'number' && !Number.isFinite(val) ? 0 : val;
  }
  if (Array.isArray(val)) {
    return val.slice(0, 100).map((item) => sanitizeForFirestore(item, depth + 1));
  }
  if (typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v === undefined || typeof v === 'function') continue;
      out[k] = sanitizeForFirestore(v, depth + 1);
    }
    return out;
  }
  return String(val);
}

export const OfficeManagementService = {
  loadLocal(user: User, portalSettings?: PortalSettings): OfficeWorkspaceDataset {
    try {
      const raw = localStorage.getItem(makeStorageKey(user.id));
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<OfficeWorkspaceDataset>;
        const letterheads =
          Array.isArray(parsed.letterheads) && parsed.letterheads.length > 0
            ? parsed.letterheads.filter((lh) => lh.vendor_id === user.id)
            : [buildAutoLetterheadFromUser(user, portalSettings)];
        const receipts = Array.isArray(parsed.receipts)
          ? parsed.receipts.filter((r) => r.vendor_id === user.id)
          : [];
        const rawInvoices = Array.isArray(parsed.invoices)
          ? parsed.invoices.filter((inv) => inv.vendor_id === user.id)
          : [];
        const invoices = reconcileInvoicesWithReceipts(rawInvoices, receipts);

        return {
          vendor_id: user.id,
          letterheads:
            letterheads.length > 0 ? letterheads : [buildAutoLetterheadFromUser(user, portalSettings)],
          letters: Array.isArray(parsed.letters)
            ? parsed.letters.filter((l) => l.vendor_id === user.id)
            : [],
          invoices,
          receipts,
          stationeryItems: Array.isArray(parsed.stationeryItems)
            ? parsed.stationeryItems.filter((s) => s.vendor_id === user.id)
            : [],
          stationeryTransactions: Array.isArray(parsed.stationeryTransactions)
            ? parsed.stationeryTransactions.filter((t) => t.vendor_id === user.id)
            : [],
          expenses: Array.isArray(parsed.expenses)
            ? parsed.expenses.filter((e) => e.vendor_id === user.id)
            : [],
          directIncomes: Array.isArray(parsed.directIncomes)
            ? parsed.directIncomes.filter((i) => i.vendor_id === user.id)
            : [],
          updated_at: parsed.updated_at || new Date().toISOString(),
        };
      }
    } catch {
      // fall through to fresh dataset
    }
    const fresh = createEmptyWorkspace(user, portalSettings);
    this.saveLocal(fresh);
    return fresh;
  },

  saveLocal(dataset: OfficeWorkspaceDataset): void {
    try {
      const safeDataset: OfficeWorkspaceDataset = {
        ...dataset,
        updated_at: new Date().toISOString(),
      };
      localStorage.setItem(makeStorageKey(dataset.vendor_id), JSON.stringify(safeDataset));
    } catch {
      // ignore quota errors
    }
  },

  async syncRecordToCloud(
    vendorId: string,
    recordType: OfficeRecordType,
    recordId: string,
    recordDate: string,
    title: string,
    payload: object,
    isCreate = false
  ): Promise<void> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !firebaseUser.emailVerified) return;

    const safeDocId = `${sanitizeVendorKey(vendorId)}_${sanitizeVendorKey(recordId)}`.slice(0, 128);
    const ref = doc(db, COLLECTION_NAME, safeDocId);

    // Strip oversized logo data URLs (> 250KB) before cloud write to keep Firestore docs compact
    const cleanPayload = sanitizeForFirestore(payload) as Record<string, unknown>;
    if (
      typeof cleanPayload.logo_data_url === 'string' &&
      cleanPayload.logo_data_url.length > 250_000
    ) {
      cleanPayload.logo_data_url = '';
    }

    const baseDoc = {
      id: safeDocId,
      ownerUid: firebaseUser.uid,
      vendorId: sanitizeVendorKey(vendorId),
      recordType,
      recordDate: String(recordDate || getTodayIsoDate()).slice(0, 40),
      title: String(title || recordType).slice(0, 200),
      payload: cleanPayload,
      updatedAt: serverTimestamp(),
    };

    try {
      if (isCreate) {
        await setDoc(ref, { ...baseDoc, createdAt: serverTimestamp() });
      } else {
        try {
          await updateDoc(ref, {
            recordDate: baseDoc.recordDate,
            title: baseDoc.title,
            payload: baseDoc.payload,
            updatedAt: serverTimestamp(),
          });
        } catch (updateErr: unknown) {
          const code = (updateErr as { code?: string })?.code || '';
          if (code === 'not-found') {
            await setDoc(ref, { ...baseDoc, createdAt: serverTimestamp() });
          } else {
            throw updateErr;
          }
        }
      }
    } catch (err) {
      try {
        handleFirestoreError(
          err,
          isCreate ? OperationType.CREATE : OperationType.UPDATE,
          `${COLLECTION_NAME}/${safeDocId}`
        );
      } catch {
        // Never crash UI on offline/permission edge cases; local storage remains authoritative until online
      }
    }
  },

  async deleteRecordFromCloud(vendorId: string, recordId: string): Promise<void> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !firebaseUser.emailVerified) return;

    const safeDocId = `${sanitizeVendorKey(vendorId)}_${sanitizeVendorKey(recordId)}`.slice(0, 128);
    const ref = doc(db, COLLECTION_NAME, safeDocId);
    try {
      await deleteDoc(ref);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `${COLLECTION_NAME}/${safeDocId}`);
      } catch {
        // ignore offline delete errors
      }
    }
  },

  async hydrateFromCloud(
    user: User,
    localDataset: OfficeWorkspaceDataset,
    portalSettings?: PortalSettings
  ): Promise<OfficeWorkspaceDataset> {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser) return localDataset;

    try {
      const q = query(
        collection(db, COLLECTION_NAME),
        where('ownerUid', '==', firebaseUser.uid),
        limit(250)
      );
      const snap = await getDocs(q);
      if (snap.empty) return localDataset;

      const safeVendor = sanitizeVendorKey(user.id);
      const mergeById = <T extends { id: string; updated_at?: string; created_at?: string }>(
        localList: T[],
        cloudList: T[]
      ): T[] => {
        const map = new Map<string, T>();
        for (const item of localList) map.set(item.id, item);
        for (const item of cloudList) {
          const prev = map.get(item.id);
          if (!prev) {
            map.set(item.id, item);
          } else {
            const prevTime = prev.updated_at || prev.created_at || '';
            const nextTime = item.updated_at || item.created_at || '';
            if (nextTime >= prevTime) map.set(item.id, item);
          }
        }
        return Array.from(map.values());
      };

      const cloudLetterheads: OfficeLetterhead[] = [];
      const cloudLetters: OfficeLetterDocument[] = [];
      const cloudInvoices: OfficeInvoice[] = [];
      const cloudReceipts: OfficeReceipt[] = [];
      const cloudStationery: OfficeStationeryItem[] = [];
      const cloudStationeryTx: OfficeStationeryTransaction[] = [];
      const cloudExpenses: OfficeExpense[] = [];
      const cloudIncomes: OfficeDirectIncome[] = [];

      snap.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.vendorId !== safeVendor) return;
        const p = data.payload as Record<string, any> | undefined;
        if (!p || typeof p !== 'object' || !p.id) return;
        const enforced = { ...p, vendor_id: user.id };
        switch (data.recordType as OfficeRecordType) {
          case 'letterhead':
            cloudLetterheads.push(enforced as OfficeLetterhead);
            break;
          case 'letter':
            cloudLetters.push(enforced as OfficeLetterDocument);
            break;
          case 'invoice':
            cloudInvoices.push(enforced as OfficeInvoice);
            break;
          case 'receipt':
            cloudReceipts.push(enforced as OfficeReceipt);
            break;
          case 'stationery_item':
            cloudStationery.push(enforced as OfficeStationeryItem);
            break;
          case 'stationery_tx':
            cloudStationeryTx.push(enforced as OfficeStationeryTransaction);
            break;
          case 'expense':
            cloudExpenses.push(enforced as OfficeExpense);
            break;
          case 'direct_income':
            cloudIncomes.push(enforced as OfficeDirectIncome);
            break;
        }
      });

      const mergedReceipts = mergeById(localDataset.receipts, cloudReceipts);
      const mergedInvoices = reconcileInvoicesWithReceipts(
        mergeById(localDataset.invoices, cloudInvoices),
        mergedReceipts
      );
      const mergedLetterheads = mergeById(localDataset.letterheads, cloudLetterheads);

      const merged: OfficeWorkspaceDataset = {
        vendor_id: user.id,
        letterheads:
          mergedLetterheads.length > 0
            ? mergedLetterheads
            : [buildAutoLetterheadFromUser(user, portalSettings)],
        letters: mergeById(localDataset.letters, cloudLetters),
        invoices: mergedInvoices,
        receipts: mergedReceipts,
        stationeryItems: mergeById(localDataset.stationeryItems, cloudStationery),
        stationeryTransactions: mergeById(
          localDataset.stationeryTransactions,
          cloudStationeryTx
        ),
        expenses: mergeById(localDataset.expenses, cloudExpenses),
        directIncomes: mergeById(localDataset.directIncomes, cloudIncomes),
        updated_at: new Date().toISOString(),
      };
      this.saveLocal(merged);
      return merged;
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, COLLECTION_NAME);
      } catch {
        // stay on local dataset
      }
      return localDataset;
    }
  },
};
