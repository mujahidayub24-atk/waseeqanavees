import React, { useMemo, useState } from 'react';
import { Edit3, Info, Plus, Save, Search, Trash2, Wallet } from 'lucide-react';
import { PaymentMethod } from '../../types';
import { OfficeDirectIncome, OfficeWorkspaceDataset } from '../../types/officeManagement';
import {
  buildUnifiedIncomeLedger,
  formatPkr,
  generateRecordId,
  getTodayIsoDate,
} from '../../services/officeManagementService';

interface OfficeIncomeTabProps {
  vendorId: string;
  dataset: OfficeWorkspaceDataset;
  lang: 'ur' | 'en';
  onSaveDirectIncome: (income: OfficeDirectIncome, isNew: boolean) => void;
  onDeleteDirectIncome: (id: string, title: string) => void;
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

export const OfficeIncomeTab: React.FC<OfficeIncomeTabProps> = ({
  vendorId,
  dataset,
  lang,
  onSaveDirectIncome,
  onDeleteDirectIncome,
}) => {
  const isUrdu = lang === 'ur';

  const buildBlank = (): OfficeDirectIncome => {
    const now = new Date().toISOString();
    return {
      id: generateRecordId('inc'),
      vendor_id: vendorId,
      date: getTodayIsoDate(),
      customer_name: '',
      service_description: '',
      amount_received: 0,
      payment_method: 'Cash',
      note: '',
      created_at: now,
      updated_at: now,
    };
  };

  const [draft, setDraft] = useState<OfficeDirectIncome>(buildBlank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'direct' | 'invoice_advance' | 'receipt'>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const unifiedLedger = useMemo(() => buildUnifiedIncomeLedger(dataset), [dataset]);

  const filteredLedger = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return unifiedLedger.filter((row) => {
      if (sourceFilter !== 'all' && row.source !== sourceFilter) return false;
      if (fromDate && row.date < fromDate) return false;
      if (toDate && row.date > toDate) return false;
      if (!q) return true;
      return (
        row.customer_name.toLowerCase().includes(q) ||
        row.description.toLowerCase().includes(q) ||
        row.reference_no.toLowerCase().includes(q)
      );
    });
  }, [unifiedLedger, searchTerm, sourceFilter, fromDate, toDate]);

  const filteredTotal = useMemo(
    () => filteredLedger.reduce((sum, r) => sum + r.amount, 0),
    [filteredLedger]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record: OfficeDirectIncome = {
      ...draft,
      vendor_id: vendorId,
      customer_name: draft.customer_name.trim(),
      service_description: draft.service_description.trim(),
      amount_received: Math.max(0, Math.round((Number(draft.amount_received) || 0) * 100) / 100),
      note: draft.note.trim(),
      updated_at: new Date().toISOString(),
    };
    const isNew = !editingId;
    onSaveDirectIncome(record, isNew);
    setEditingId(null);
    setDraft(buildBlank());
    setNotice(isUrdu ? 'براہِ راست آمدنی محفوظ ہو گئی۔' : 'Direct service income saved.');
    window.setTimeout(() => setNotice(null), 3000);
  };

  const sourceBadge = (src: 'invoice_advance' | 'receipt' | 'direct') => {
    if (src === 'invoice_advance') {
      return (
        <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10.5px] font-bold">
          {isUrdu ? 'بل ایڈوانس' : 'Bill Advance'}
        </span>
      );
    }
    if (src === 'receipt') {
      return (
        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10.5px] font-bold">
          {isUrdu ? 'رسید' : 'Receipt'}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10.5px] font-bold">
        {isUrdu ? 'براہِ راست سروس' : 'Direct Income'}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Anti-Duplication Explainer */}
      <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 px-4 py-3 flex items-start gap-2.5 text-xs text-emerald-950 dark:text-emerald-200">
        <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {isUrdu
            ? 'ڈپلیکیٹ ریکارڈ سے بچاؤ: بل (ایڈوانس) اور رسیدوں کے ذریعے وصول ہونے والی رقم خودکار طور پر نیچے آمدنی کے مشترکہ رجسٹر میں شامل ہو جاتی ہے۔ یہاں صرف وہ براہِ راست سروس آمدنی درج کریں جس کا الگ بل یا رسید نہیں بنائی گئی۔'
            : 'Zero-Duplication Accounting: Cash collected via Invoice advances and Receipts is automatically linked in the Unified Income Ledger below. Only record direct service income here when no invoice or receipt was issued.'}
        </p>
      </div>

      {/* Add Direct Service Income Form */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-700" />
            <span>
              {editingId
                ? isUrdu
                  ? 'براہِ راست آمدنی میں ترمیم'
                  : 'Edit Direct Income'
                : isUrdu
                ? 'نئی براہِ راست سروس آمدنی درج کریں'
                : 'Record Direct Service Income'}
            </span>
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setDraft(buildBlank());
              }}
              className="text-xs text-slate-500 cursor-pointer"
            >
              {isUrdu ? 'منسوخ' : 'Cancel'}
            </button>
          )}
        </div>

        {notice && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3.5 py-2 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
              {isUrdu ? 'وصول شدہ رقم (Rs.)' : 'Amount Received (Rs.)'}
            </label>
            <input
              type="number"
              min={1}
              step="any"
              required
              value={draft.amount_received || ''}
              onChange={(e) => setDraft({ ...draft, amount_received: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-emerald-400 dark:border-emerald-700 bg-white dark:bg-slate-950 text-sm font-mono font-extrabold text-emerald-800 dark:text-emerald-300"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'سروس کی تفصیل' : 'Service Description'}
            </label>
            <input
              type="text"
              required
              value={draft.service_description}
              onChange={(e) => setDraft({ ...draft, service_description: e.target.value })}
              placeholder={isUrdu ? 'مثلاً: حلف نامہ ٹائپنگ / فوٹو کاپی / مشاورت' : 'e.g. Affidavit typing / Consultation'}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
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
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? (isUrdu ? 'تبدیلیاں محفوظ کریں' : 'Update Income') : isUrdu ? 'آمدنی محفوظ کریں' : 'Save Income'}</span>
        </button>
      </form>

      {/* Unified Non-Duplicating Income Ledger */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'مشترکہ آمدنی لیجر (بغیر ڈپلیکیٹ)' : 'Unified Income Ledger (No Duplicates)'}
            </h4>
            <p className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
              {isUrdu ? 'کل فلٹر شدہ آمدنی:' : 'Filtered Total Income:'} {formatPkr(filteredTotal)} ({filteredLedger.length})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isUrdu ? 'کسٹمر یا تفصیل...' : 'Search customer or service...'}
                className="ps-8 pe-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <select
              value={sourceFilter}
              onChange={(e) =>
                setSourceFilter(e.target.value as 'all' | 'direct' | 'invoice_advance' | 'receipt')
              }
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="all">{isUrdu ? 'تمام ذرائع' : 'All Sources'}</option>
              <option value="direct">{isUrdu ? 'براہِ راست سروس' : 'Direct Only'}</option>
              <option value="invoice_advance">{isUrdu ? 'بل ایڈوانس' : 'Invoice Advances'}</option>
              <option value="receipt">{isUrdu ? 'رسیدیں' : 'Receipts'}</option>
            </select>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-2 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-2 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-3 text-start">{isUrdu ? 'تاریخ' : 'Date'}</th>
                <th className="p-3 text-start">{isUrdu ? 'ذریعہ / حوالہ' : 'Source / Ref'}</th>
                <th className="p-3 text-start">{isUrdu ? 'کسٹمر' : 'Customer'}</th>
                <th className="p-3 text-start">{isUrdu ? 'تفصیل' : 'Description'}</th>
                <th className="p-3 text-center">{isUrdu ? 'طریقہ' : 'Method'}</th>
                <th className="p-3 text-end">{isUrdu ? 'رقم' : 'Amount'}</th>
                <th className="p-3 text-end">{isUrdu ? 'عمل' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredLedger.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    {isUrdu ? 'کوئی آمدنی کا اندراج موجود نہیں۔' : 'No income records found.'}
                  </td>
                </tr>
              ) : (
                filteredLedger.map((row) => {
                  const directObj =
                    row.source === 'direct'
                      ? dataset.directIncomes.find((d) => `inc_dir_${d.id}` === row.id)
                      : undefined;
                  return (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="p-3 font-mono text-slate-600 dark:text-slate-300">{row.date}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          {sourceBadge(row.source)}
                          <span className="font-mono text-[11px] text-slate-500">
                            {row.reference_no}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        {row.customer_name}
                      </td>
                      <td className="p-3 text-slate-700 dark:text-slate-300">{row.description}</td>
                      <td className="p-3 text-center text-slate-600 dark:text-slate-300">
                        {row.payment_method}
                      </td>
                      <td className="p-3 text-end font-mono font-extrabold text-emerald-700 dark:text-emerald-400" dir="ltr">
                        {formatPkr(row.amount)}
                      </td>
                      <td className="p-3 text-end">
                        {directObj ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(directObj.id);
                                setDraft(directObj);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                              }}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onDeleteDirectIncome(directObj.id, directObj.service_description)
                              }
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10.5px] text-slate-400">
                            {isUrdu ? 'خودکار منسلک' : 'Auto-linked'}
                          </span>
                        )}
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
