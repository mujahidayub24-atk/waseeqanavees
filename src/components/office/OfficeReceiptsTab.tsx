import React, { useEffect, useMemo, useState } from 'react';
import { Edit3, Link2, Plus, Printer, Save, Search, Trash2 } from 'lucide-react';
import { PaymentMethod } from '../../types';
import {
  OfficeInvoice,
  OfficeLetterhead,
  OfficePrintJob,
  OfficeReceipt,
} from '../../types/officeManagement';
import {
  formatPkr,
  generateNextSequenceNumber,
  generateRecordId,
  getTodayIsoDate,
} from '../../services/officeManagementService';

interface OfficeReceiptsTabProps {
  vendorId: string;
  receipts: OfficeReceipt[];
  invoices: OfficeInvoice[];
  letterheads: OfficeLetterhead[];
  defaultLetterhead: OfficeLetterhead;
  prefillInvoice?: OfficeInvoice | null;
  onClearPrefillInvoice?: () => void;
  lang: 'ur' | 'en';
  onSaveReceipt: (receipt: OfficeReceipt, isNew: boolean) => void;
  onDeleteReceipt: (id: string, receiptNo: string) => void;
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

export const OfficeReceiptsTab: React.FC<OfficeReceiptsTabProps> = ({
  vendorId,
  receipts,
  invoices,
  letterheads,
  defaultLetterhead,
  prefillInvoice,
  onClearPrefillInvoice,
  lang,
  onSaveReceipt,
  onDeleteReceipt,
  onPrintJob,
}) => {
  const isUrdu = lang === 'ur';

  const buildBlankReceipt = (): OfficeReceipt => {
    const now = new Date().toISOString();
    return {
      id: generateRecordId('rcp'),
      vendor_id: vendorId,
      receipt_number: generateNextSequenceNumber(
        'RCP',
        receipts.map((r) => r.receipt_number)
      ),
      letterhead_id: defaultLetterhead.id,
      linked_invoice_id: '',
      linked_invoice_number: '',
      language: lang,
      date: getTodayIsoDate(),
      customer_name: '',
      customer_mobile: '',
      amount_received: 0,
      purpose: '',
      payment_method: 'Cash',
      remaining_balance: 0,
      notes: '',
      created_at: now,
      updated_at: now,
    };
  };

  const [draft, setDraft] = useState<OfficeReceipt>(buildBlankReceipt);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  // Pre-link when redirected from Billing "Create Receipt" action
  useEffect(() => {
    if (!prefillInvoice) return;
    const base = buildBlankReceipt();
    setEditingId(null);
    setDraft({
      ...base,
      linked_invoice_id: prefillInvoice.id,
      linked_invoice_number: prefillInvoice.invoice_number,
      letterhead_id: prefillInvoice.letterhead_id || defaultLetterhead.id,
      language: prefillInvoice.language || lang,
      customer_name: prefillInvoice.customer_name,
      customer_mobile: prefillInvoice.customer_mobile,
      amount_received: prefillInvoice.balance_due,
      purpose: isUrdu
        ? `بل نمبر ${prefillInvoice.invoice_number} کی ادائیگی`
        : `Payment against Invoice ${prefillInvoice.invoice_number}`,
      remaining_balance: 0,
    });
    onClearPrefillInvoice?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillInvoice]);

  const linkableInvoices = useMemo(
    () =>
      invoices.filter(
        (inv) => inv.balance_due > 0 || inv.id === draft.linked_invoice_id
      ),
    [invoices, draft.linked_invoice_id]
  );

  const selectedInvoice = useMemo(
    () => invoices.find((inv) => inv.id === draft.linked_invoice_id) || null,
    [invoices, draft.linked_invoice_id]
  );

  // If editing an existing receipt that was already counted in the invoice's balance_due,
  // add back its original amount when previewing the updated remaining balance.
  const originalReceiptAmount = useMemo(() => {
    if (!editingId) return 0;
    const existing = receipts.find((r) => r.id === editingId);
    if (!existing || existing.linked_invoice_id !== draft.linked_invoice_id) return 0;
    return Number(existing.amount_received) || 0;
  }, [editingId, receipts, draft.linked_invoice_id]);

  const handleLinkInvoiceChange = (invoiceId: string) => {
    if (!invoiceId) {
      setDraft((prev) => ({
        ...prev,
        linked_invoice_id: '',
        linked_invoice_number: '',
      }));
      return;
    }
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) return;
    const availableDue = Math.max(0, inv.balance_due + originalReceiptAmount);
    setDraft((prev) => ({
      ...prev,
      linked_invoice_id: inv.id,
      linked_invoice_number: inv.invoice_number,
      customer_name: inv.customer_name,
      customer_mobile: inv.customer_mobile,
      amount_received: availableDue,
      purpose:
        prev.purpose ||
        (isUrdu
          ? `بل نمبر ${inv.invoice_number} کی ادائیگی`
          : `Payment against Invoice ${inv.invoice_number}`),
      remaining_balance: 0,
    }));
  };

  const handleAmountChange = (val: number) => {
    const safeAmt = Math.max(0, Number(val) || 0);
    setDraft((prev) => {
      if (selectedInvoice) {
        const dueBeforeThis = Math.max(0, selectedInvoice.balance_due + originalReceiptAmount);
        const rem = Math.max(0, Math.round((dueBeforeThis - safeAmt) * 100) / 100);
        return { ...prev, amount_received: safeAmt, remaining_balance: rem };
      }
      return { ...prev, amount_received: safeAmt };
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record: OfficeReceipt = {
      ...draft,
      vendor_id: vendorId,
      customer_name: draft.customer_name.trim(),
      customer_mobile: draft.customer_mobile.trim(),
      purpose: draft.purpose.trim(),
      amount_received: Math.max(0, Math.round((Number(draft.amount_received) || 0) * 100) / 100),
      remaining_balance: Math.max(
        0,
        Math.round((Number(draft.remaining_balance) || 0) * 100) / 100
      ),
      updated_at: new Date().toISOString(),
    };
    const isNew = !editingId;
    onSaveReceipt(record, isNew);
    setEditingId(record.id);
    setDraft(record);
    setNotice(
      isUrdu
        ? `رسید ${record.receipt_number} محفوظ ہو گئی اور آمدنی ریکارڈ میں بغیر ڈپلیکیٹ کے منسلک کر دی گئی۔`
        : `Receipt ${record.receipt_number} saved and linked to financial ledger without duplication.`
    );
    window.setTimeout(() => setNotice(null), 3500);
  };

  const filteredReceipts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...receipts]
      .filter((r) => {
        if (!q) return true;
        return (
          r.receipt_number.toLowerCase().includes(q) ||
          r.customer_name.toLowerCase().includes(q) ||
          r.purpose.toLowerCase().includes(q) ||
          (r.linked_invoice_number || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [receipts, searchTerm]);

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {editingId
              ? isUrdu
                ? `رسید میں ترمیم: ${draft.receipt_number}`
                : `Editing Receipt: ${draft.receipt_number}`
              : isUrdu
              ? 'نئی رقم وصولی کی رسید بنائیں'
              : 'Create New Payment Receipt'}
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
              onClick={() => {
                setEditingId(null);
                setDraft(buildBlankReceipt());
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نئی رسید' : 'New Receipt'}</span>
            </button>
          </div>
        </div>

        {notice && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {notice}
          </div>
        )}

        {/* Optional Invoice Link */}
        <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            <Link2 className="w-4 h-4" />
            <span>{isUrdu ? 'زیرِ التواء بل سے منسلک کریں (اختیاری):' : 'Link to Pending Bill (Optional):'}</span>
          </div>
          <select
            value={draft.linked_invoice_id || ''}
            onChange={(e) => handleLinkInvoiceChange(e.target.value)}
            className="flex-1 min-w-[220px] px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-950 text-xs"
          >
            <option value="">
              {isUrdu ? '— آزاد رسید (کسی بل سے منسلک نہیں) —' : '— Standalone Receipt (Not Linked) —'}
            </option>
            {linkableInvoices.map((inv) => (
              <option key={inv.id} value={inv.id}>
                {inv.invoice_number} · {inv.customer_name} ({isUrdu ? 'بقایا:' : 'Due:'}{' '}
                {formatPkr(inv.balance_due)})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'رسید نمبر (خودکار)' : 'Receipt Number (Auto)'}
            </label>
            <input
              type="text"
              dir="ltr"
              required
              value={draft.receipt_number}
              onChange={(e) => setDraft({ ...draft, receipt_number: e.target.value })}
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
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'موبائل نمبر' : 'Mobile Number'}
            </label>
            <input
              type="text"
              dir="ltr"
              value={draft.customer_mobile}
              onChange={(e) => setDraft({ ...draft, customer_mobile: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'وصول شدہ رقم (Rs.)' : 'Amount Received (Rs.)'}
            </label>
            <input
              type="number"
              min={1}
              step="any"
              required
              value={draft.amount_received || ''}
              onChange={(e) => handleAmountChange(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-emerald-400 dark:border-emerald-700 bg-white dark:bg-slate-950 text-sm font-mono font-extrabold text-emerald-800 dark:text-emerald-300"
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

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'بقایا رقم (Rs.)' : 'Remaining Balance (Rs.)'}
            </label>
            <input
              type="number"
              min={0}
              step="any"
              value={draft.remaining_balance}
              onChange={(e) =>
                setDraft({ ...draft, remaining_balance: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono font-bold"
            />
          </div>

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

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'رقم وصول کرنے کی وجہ' : 'Purpose of Payment'}
            </label>
            <input
              type="text"
              required
              value={draft.purpose}
              onChange={(e) => setDraft({ ...draft, purpose: e.target.value })}
              placeholder={isUrdu ? 'مثلاً: دستاویز تیاری / فیس / بقایا ادائیگی' : 'e.g. Documentation fee / Balance clearance'}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'نوٹ (اختیاری)' : 'Notes (Optional)'}
            </label>
            <input
              type="text"
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{editingId ? (isUrdu ? 'رسید اپ ڈیٹ کریں' : 'Update Receipt') : isUrdu ? 'رسید محفوظ کریں' : 'Save Receipt'}</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onPrintJob({
                kind: 'receipt',
                receipt: draft,
                letterhead:
                  letterheads.find((lh) => lh.id === draft.letterhead_id) || defaultLetterhead,
              })
            }
            className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isUrdu ? 'رسید A4 پرنٹ / PDF' : 'Print Receipt A4 / PDF'}</span>
          </button>
        </div>
      </form>

      {/* Saved Receipts Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {isUrdu ? 'محفوظ رسیدوں کا ریکارڈ' : 'Saved Receipts Register'}
          </h4>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isUrdu ? 'رسید، کسٹمر یا وجہ تلاش کریں...' : 'Search receipt, customer...'}
              className="ps-8 pe-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-3 text-start">{isUrdu ? 'رسید نمبر' : 'Receipt #'}</th>
                <th className="p-3 text-start">{isUrdu ? 'تاریخ' : 'Date'}</th>
                <th className="p-3 text-start">{isUrdu ? 'کسٹمر' : 'Customer'}</th>
                <th className="p-3 text-start">{isUrdu ? 'وجہ / بل' : 'Purpose / Bill'}</th>
                <th className="p-3 text-end">{isUrdu ? 'وصول شدہ رقم' : 'Received'}</th>
                <th className="p-3 text-end">{isUrdu ? 'بقایا' : 'Remaining'}</th>
                <th className="p-3 text-end">{isUrdu ? 'عمل' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReceipts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    {isUrdu ? 'کوئی رسید موجود نہیں۔' : 'No receipts recorded yet.'}
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((rcp) => (
                  <tr key={rcp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">
                      {rcp.receipt_number}
                    </td>
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-300">{rcp.date}</td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {rcp.customer_name}
                      </div>
                      <div className="text-[11px] text-slate-500">{rcp.payment_method}</div>
                    </td>
                    <td className="p-3">
                      <div className="text-slate-800 dark:text-slate-200">{rcp.purpose}</div>
                      {rcp.linked_invoice_number && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-mono font-bold">
                          {rcp.linked_invoice_number}
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-end font-mono font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                      {formatPkr(rcp.amount_received)}
                    </td>
                    <td className="p-3 text-end font-mono text-amber-800 dark:text-amber-300" dir="ltr">
                      {formatPkr(rcp.remaining_balance)}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(rcp.id);
                            setDraft(rcp);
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
                              kind: 'receipt',
                              receipt: rcp,
                              letterhead:
                                letterheads.find((lh) => lh.id === rcp.letterhead_id) ||
                                defaultLetterhead,
                            })
                          }
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-amber-50 cursor-pointer"
                          title={isUrdu ? 'پرنٹ / PDF' : 'Print / PDF'}
                        >
                          <Printer className="w-3.5 h-3.5 text-amber-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteReceipt(rcp.id, rcp.receipt_number)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                          title={isUrdu ? 'حذف کریں' : 'Delete'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
