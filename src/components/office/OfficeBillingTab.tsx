import React, { useMemo, useState } from 'react';
import {
  Edit3,
  Plus,
  Printer,
  Receipt,
  Save,
  Search,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { PaymentMethod } from '../../types';
import {
  OfficeInvoice,
  OfficeInvoiceLineItem,
  OfficeInvoiceStatus,
  OfficeLetterhead,
  OfficePrintJob,
  OfficeReceipt,
} from '../../types/officeManagement';
import {
  computeInvoiceFinancials,
  formatPkr,
  generateNextSequenceNumber,
  generateRecordId,
  getLinkedReceiptsTotalForInvoice,
  getTodayIsoDate,
} from '../../services/officeManagementService';

interface OfficeBillingTabProps {
  vendorId: string;
  invoices: OfficeInvoice[];
  receipts: OfficeReceipt[];
  letterheads: OfficeLetterhead[];
  defaultLetterhead: OfficeLetterhead;
  lang: 'ur' | 'en';
  onSaveInvoice: (invoice: OfficeInvoice, isNew: boolean) => void;
  onDeleteInvoice: (id: string, invoiceNo: string) => void;
  onCreateReceiptForInvoice: (invoice: OfficeInvoice) => void;
  onPrintJob: (job: OfficePrintJob) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'Bank Transfer',
  'JazzCash',
  'Easypaisa',
  'Online',
  'Cheque',
  'Other',
];

const createBlankItem = (): OfficeInvoiceLineItem => ({
  id: generateRecordId('itm'),
  description: '',
  quantity: 1,
  unit_price: 0,
  line_total: 0,
});

export const OfficeBillingTab: React.FC<OfficeBillingTabProps> = ({
  vendorId,
  invoices,
  receipts,
  letterheads,
  defaultLetterhead,
  lang,
  onSaveInvoice,
  onDeleteInvoice,
  onCreateReceiptForInvoice,
  onPrintJob,
}) => {
  const isUrdu = lang === 'ur';

  const buildBlankInvoice = (): OfficeInvoice => {
    const now = new Date().toISOString();
    return {
      id: generateRecordId('inv'),
      vendor_id: vendorId,
      invoice_number: generateNextSequenceNumber(
        'INV',
        invoices.map((i) => i.invoice_number)
      ),
      letterhead_id: defaultLetterhead.id,
      language: lang,
      date: getTodayIsoDate(),
      customer_name: '',
      customer_mobile: '',
      items: [createBlankItem()],
      subtotal: 0,
      discount: 0,
      net_total: 0,
      advance_paid: 0,
      balance_due: 0,
      status: 'unpaid',
      payment_method: 'Cash',
      notes: '',
      created_at: now,
      updated_at: now,
    };
  };

  const [draft, setDraft] = useState<OfficeInvoice>(buildBlankInvoice);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OfficeInvoiceStatus>('all');
  const [customerFilter, setCustomerFilter] = useState<string>('');
  const [notice, setNotice] = useState<string | null>(null);

  const linkedReceiptsForDraft = useMemo(
    () => (editingId ? getLinkedReceiptsTotalForInvoice(editingId, receipts) : 0),
    [editingId, receipts]
  );

  const liveCalc = useMemo(
    () =>
      computeInvoiceFinancials(
        draft.items,
        draft.discount,
        draft.advance_paid,
        linkedReceiptsForDraft
      ),
    [draft.items, draft.discount, draft.advance_paid, linkedReceiptsForDraft]
  );

  const uniqueCustomers = useMemo(() => {
    const names = new Set<string>();
    invoices.forEach((inv) => {
      if (inv.customer_name.trim()) names.add(inv.customer_name.trim());
    });
    return Array.from(names).sort();
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...invoices]
      .filter((inv) => {
        if (statusFilter !== 'all' && inv.status !== statusFilter) return false;
        if (customerFilter && inv.customer_name.trim() !== customerFilter) return false;
        if (!q) return true;
        return (
          inv.invoice_number.toLowerCase().includes(q) ||
          inv.customer_name.toLowerCase().includes(q) ||
          inv.customer_mobile.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [invoices, searchTerm, statusFilter, customerFilter]);

  const handleUpdateItem = (
    idx: number,
    field: 'description' | 'quantity' | 'unit_price',
    rawVal: string
  ) => {
    setDraft((prev) => {
      const next = [...prev.items];
      const current = { ...next[idx] };
      if (field === 'description') {
        current.description = rawVal;
      } else if (field === 'quantity') {
        current.quantity = Math.max(0, Number(rawVal) || 0);
      } else {
        current.unit_price = Math.max(0, Number(rawVal) || 0);
      }
      current.line_total = Math.round(current.quantity * current.unit_price * 100) / 100;
      next[idx] = current;
      return { ...prev, items: next };
    });
  };

  const handleAddRow = () => {
    setDraft((prev) => ({ ...prev, items: [...prev.items, createBlankItem()] }));
  };

  const handleRemoveRow = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((_, i) => i !== idx) : prev.items,
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = liveCalc.normalizedItems.filter(
      (it) => it.description.trim() || it.line_total > 0
    );
    if (validItems.length === 0) return;

    const finalInvoice: OfficeInvoice = {
      ...draft,
      vendor_id: vendorId,
      customer_name: draft.customer_name.trim(),
      customer_mobile: draft.customer_mobile.trim(),
      items: validItems,
      subtotal: liveCalc.subtotal,
      discount: liveCalc.discount,
      net_total: liveCalc.net_total,
      advance_paid: liveCalc.advance_paid,
      balance_due: liveCalc.balance_due,
      status: liveCalc.status,
      updated_at: new Date().toISOString(),
    };
    const isNew = !editingId;
    onSaveInvoice(finalInvoice, isNew);
    setEditingId(finalInvoice.id);
    setDraft(finalInvoice);
    setNotice(
      isUrdu
        ? `بل ${finalInvoice.invoice_number} محفوظ ہو گیا۔`
        : `Invoice ${finalInvoice.invoice_number} saved.`
    );
    window.setTimeout(() => setNotice(null), 3200);
  };

  const handleNewBlank = () => {
    setEditingId(null);
    setDraft(buildBlankInvoice());
  };

  const statusBadge = (status: OfficeInvoiceStatus) => {
    if (status === 'paid') {
      return (
        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[10.5px] font-bold">
          {isUrdu ? 'ادا شدہ' : 'Paid'}
        </span>
      );
    }
    if (status === 'partial') {
      return (
        <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10.5px] font-bold">
          {isUrdu ? 'جزوی' : 'Partial'}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 text-[10.5px] font-bold">
        {isUrdu ? 'غیر ادا شدہ' : 'Unpaid'}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Invoice Builder Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {editingId
              ? isUrdu
                ? `بل میں ترمیم: ${draft.invoice_number}`
                : `Editing Bill: ${draft.invoice_number}`
              : isUrdu
              ? 'نیا بل / انوائس تیار کریں'
              : 'Create New Bill / Invoice'}
          </h3>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, language: 'ur' })}
                className={`px-2.5 py-1 cursor-pointer ${
                  draft.language === 'ur' ? 'bg-emerald-800 text-white' : 'bg-white dark:bg-slate-950'
                }`}
              >
                اردو
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, language: 'en' })}
                className={`px-2.5 py-1 cursor-pointer ${
                  draft.language === 'en' ? 'bg-emerald-800 text-white' : 'bg-white dark:bg-slate-950'
                }`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={handleNewBlank}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نیا بل' : 'New Bill'}</span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'بل نمبر (خودکار)' : 'Invoice Number (Auto)'}
            </label>
            <input
              type="text"
              dir="ltr"
              required
              value={draft.invoice_number}
              onChange={(e) => setDraft({ ...draft, invoice_number: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono font-bold"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'تاریخ' : 'Date'}
            </label>
            <input
              type="date"
              required
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'کسٹمر کا نام' : 'Customer Name'}
            </label>
            <input
              type="text"
              required
              value={draft.customer_name}
              onChange={(e) => setDraft({ ...draft, customer_name: e.target.value })}
              placeholder={isUrdu ? 'کسٹمر کا مکمل نام' : 'Full customer name'}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'کسٹمر موبائل نمبر' : 'Customer Mobile'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={draft.customer_mobile}
              onChange={(e) => setDraft({ ...draft, customer_mobile: e.target.value })}
              placeholder="03XX-XXXXXXX"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>
        </div>

        {/* Multi-service Line Items Table */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {isUrdu ? 'سروسز / کام کی تفصیل' : 'Services / Line Items'}
            </span>
            <button
              type="button"
              onClick={handleAddRow}
              className="px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1 hover:bg-emerald-100 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'سروس شامل کریں' : 'Add Service Row'}</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-2 text-center w-9">#</th>
                  <th className="p-2 text-start">{isUrdu ? 'سروس کی تفصیل' : 'Service Description'}</th>
                  <th className="p-2 text-center w-24">{isUrdu ? 'مقدار' : 'Qty'}</th>
                  <th className="p-2 text-end w-32">{isUrdu ? 'فی سروس قیمت' : 'Unit Price'}</th>
                  <th className="p-2 text-end w-32">{isUrdu ? 'کل رقم' : 'Line Total'}</th>
                  <th className="p-2 text-center w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {draft.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="p-2 text-center font-mono text-slate-500">{idx + 1}</td>
                    <td className="p-1.5">
                      <input
                        type="text"
                        required
                        value={item.description}
                        onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                        placeholder={isUrdu ? 'مثلاً: بیع نامہ ڈرافٹنگ و کمپوزنگ' : 'e.g. Sale Deed Drafting & Composing'}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.quantity}
                        onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-center font-mono"
                      />
                    </td>
                    <td className="p-1.5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.unit_price}
                        onChange={(e) => handleUpdateItem(idx, 'unit_price', e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-end font-mono"
                      />
                    </td>
                    <td className="p-2 text-end font-mono font-bold text-slate-900 dark:text-white" dir="ltr">
                      {formatPkr(liveCalc.normalizedItems[idx]?.line_total || 0)}
                    </td>
                    <td className="p-1.5 text-center">
                      {draft.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(idx)}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals & Payment Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-1">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'رعایت (Discount Rs.)' : 'Discount (Rs.)'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={draft.discount}
                onChange={(e) => setDraft({ ...draft, discount: Math.max(0, Number(e.target.value) || 0) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'ایڈوانس وصول شدہ رقم (Rs.)' : 'Advance Paid (Rs.)'}
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={draft.advance_paid}
                onChange={(e) =>
                  setDraft({ ...draft, advance_paid: Math.max(0, Number(e.target.value) || 0) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'ادائیگی کا طریقہ' : 'Payment Method'}
              </label>
              <select
                value={draft.payment_method}
                onChange={(e) => setDraft({ ...draft, payment_method: e.target.value as PaymentMethod })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                {PAYMENT_METHODS.map((pm) => (
                  <option key={pm} value={pm}>
                    {pm}
                  </option>
                ))}
              </select>
            </div>

            {letterheads.length > 1 && (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isUrdu ? 'لیٹر ہیڈ' : 'Letterhead'}
                </label>
                <select
                  value={draft.letterhead_id}
                  onChange={(e) => setDraft({ ...draft, letterhead_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  {letterheads.map((lh) => (
                    <option key={lh.id} value={lh.id}>
                      {lh.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'اضافی نوٹ' : 'Additional Notes'}
              </label>
              <input
                type="text"
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                placeholder={isUrdu ? 'ادائیگی کی شرائط یا نوٹ...' : 'Terms or remarks...'}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          </div>

          {/* Live Summary Card */}
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">{isUrdu ? 'مجموعی رقم' : 'Subtotal'}</span>
              <span className="font-mono font-bold" dir="ltr">
                {formatPkr(liveCalc.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-rose-700 dark:text-rose-400">
              <span>{isUrdu ? 'رعایت' : 'Discount'}</span>
              <span className="font-mono font-bold" dir="ltr">
                - {formatPkr(liveCalc.discount)}
              </span>
            </div>
            <div className="flex justify-between font-extrabold text-sm border-t border-slate-200 dark:border-slate-700 pt-2">
              <span>{isUrdu ? 'کل قابلِ ادائیگی' : 'Net Total'}</span>
              <span className="font-mono" dir="ltr">
                {formatPkr(liveCalc.net_total)}
              </span>
            </div>
            <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
              <span>{isUrdu ? 'ایڈوانس وصول' : 'Advance Paid'}</span>
              <span className="font-mono font-bold" dir="ltr">
                {formatPkr(liveCalc.advance_paid)}
              </span>
            </div>
            {linkedReceiptsForDraft > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                <span>{isUrdu ? 'منسلک رسیدیں' : 'Paid via Receipts'}</span>
                <span className="font-mono font-bold" dir="ltr">
                  {formatPkr(linkedReceiptsForDraft)}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center font-extrabold text-sm border-t border-slate-200 dark:border-slate-700 pt-2 text-amber-800 dark:text-amber-300">
              <span>{isUrdu ? 'بقایا رقم' : 'Balance Due'}</span>
              <div className="flex items-center gap-2">
                {statusBadge(liveCalc.status)}
                <span className="font-mono" dir="ltr">
                  {formatPkr(liveCalc.balance_due)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{editingId ? (isUrdu ? 'بل اپ ڈیٹ کریں' : 'Update Invoice') : isUrdu ? 'بل محفوظ کریں' : 'Save Invoice'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onPrintJob({
                kind: 'invoice',
                invoice: {
                  ...draft,
                  items: liveCalc.normalizedItems,
                  subtotal: liveCalc.subtotal,
                  discount: liveCalc.discount,
                  net_total: liveCalc.net_total,
                  advance_paid: liveCalc.advance_paid,
                  balance_due: liveCalc.balance_due,
                  status: liveCalc.status,
                },
                letterhead:
                  letterheads.find((lh) => lh.id === draft.letterhead_id) || defaultLetterhead,
                linkedReceiptsTotal: linkedReceiptsForDraft,
              })
            }
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isUrdu ? 'بل A4 پرنٹ / PDF' : 'Print Invoice A4 / PDF'}</span>
          </button>
        </div>
      </form>

      {/* Saved Invoices & Customer History */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {isUrdu ? 'محفوظ بلوں کی فہرست اور کسٹمر ہسٹری' : 'Saved Invoices & Customer History'}
          </h4>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isUrdu ? 'بل نمبر یا کسٹمر...' : 'Search bill or customer...'}
                className="ps-8 pe-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <select
              value={customerFilter}
              onChange={(e) => setCustomerFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="">{isUrdu ? 'تمام کسٹمرز' : 'All Customers'}</option>
              {uniqueCustomers.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | OfficeInvoiceStatus)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="all">{isUrdu ? 'تمام حیثیت' : 'All Statuses'}</option>
              <option value="paid">{isUrdu ? 'ادا شدہ (Paid)' : 'Paid'}</option>
              <option value="partial">{isUrdu ? 'جزوی (Partial)' : 'Partial'}</option>
              <option value="unpaid">{isUrdu ? 'غیر ادا شدہ (Unpaid)' : 'Unpaid'}</option>
            </select>
          </div>
        </div>

        {customerFilter && (
          <div className="px-4 py-2.5 bg-emerald-50 dark:bg-emerald-950/30 border-b border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200">
              <UserCheck className="w-4 h-4" />
              <span>
                {isUrdu ? `کسٹمر ہسٹری: ${customerFilter}` : `Customer History: ${customerFilter}`}
              </span>
            </div>
            <div className="flex items-center gap-4 font-mono font-bold">
              <span>
                {isUrdu ? 'کل بل:' : 'Billed:'}{' '}
                {formatPkr(filteredInvoices.reduce((s, i) => s + i.net_total, 0))}
              </span>
              <span className="text-amber-800 dark:text-amber-300">
                {isUrdu ? 'کل بقایا:' : 'Balance Due:'}{' '}
                {formatPkr(filteredInvoices.reduce((s, i) => s + i.balance_due, 0))}
              </span>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-3 text-start">{isUrdu ? 'بل نمبر' : 'Invoice #'}</th>
                <th className="p-3 text-start">{isUrdu ? 'تاریخ' : 'Date'}</th>
                <th className="p-3 text-start">{isUrdu ? 'کسٹمر' : 'Customer'}</th>
                <th className="p-3 text-end">{isUrdu ? 'کل رقم' : 'Net Total'}</th>
                <th className="p-3 text-end">{isUrdu ? 'بقایا رقم' : 'Balance'}</th>
                <th className="p-3 text-center">{isUrdu ? 'حیثیت' : 'Status'}</th>
                <th className="p-3 text-end">{isUrdu ? 'عمل' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    {isUrdu ? 'کوئی بل موجود نہیں۔' : 'No invoices found.'}
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => {
                  const linkedSum = getLinkedReceiptsTotalForInvoice(inv.id, receipts);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">
                        {inv.invoice_number}
                      </td>
                      <td className="p-3 font-mono text-slate-600 dark:text-slate-300">{inv.date}</td>
                      <td className="p-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {inv.customer_name}
                        </div>
                        {inv.customer_mobile && (
                          <div className="text-[11px] font-mono text-slate-500" dir="ltr">
                            {inv.customer_mobile}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-end font-mono font-bold" dir="ltr">
                        {formatPkr(inv.net_total)}
                      </td>
                      <td className="p-3 text-end font-mono font-bold text-amber-800 dark:text-amber-300" dir="ltr">
                        {formatPkr(inv.balance_due)}
                      </td>
                      <td className="p-3 text-center">{statusBadge(inv.status)}</td>
                      <td className="p-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {inv.balance_due > 0 && (
                            <button
                              type="button"
                              onClick={() => onCreateReceiptForInvoice(inv)}
                              className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1 hover:bg-emerald-100 cursor-pointer"
                            >
                              <Receipt className="w-3 h-3" />
                              <span>{isUrdu ? 'رسید' : 'Receipt'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(inv.id);
                              setDraft(inv);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 cursor-pointer"
                            title={isUrdu ? 'ترمیم' : 'Edit'}
                          >
                            <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onPrintJob({
                                kind: 'invoice',
                                invoice: inv,
                                letterhead:
                                  letterheads.find((lh) => lh.id === inv.letterhead_id) ||
                                  defaultLetterhead,
                                linkedReceiptsTotal: linkedSum,
                              })
                            }
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-amber-50 cursor-pointer"
                            title={isUrdu ? 'پرنٹ / PDF' : 'Print / PDF'}
                          >
                            <Printer className="w-3.5 h-3.5 text-amber-700" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteInvoice(inv.id, inv.invoice_number)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title={isUrdu ? 'حذف کریں' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
