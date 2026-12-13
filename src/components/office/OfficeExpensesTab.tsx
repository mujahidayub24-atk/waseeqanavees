import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Save, Search, Trash2, TrendingDown } from 'lucide-react';
import { PaymentMethod } from '../../types';
import { OfficeExpense, OfficeExpenseCategory } from '../../types/officeManagement';
import {
  formatPkr,
  generateRecordId,
  getTodayIsoDate,
} from '../../services/officeManagementService';

interface OfficeExpensesTabProps {
  vendorId: string;
  expenses: OfficeExpense[];
  lang: 'ur' | 'en';
  onSaveExpense: (expense: OfficeExpense, isNew: boolean) => void;
  onDeleteExpense: (id: string, title: string) => void;
}

export const EXPENSE_CATEGORIES: Array<{
  value: OfficeExpenseCategory;
  ur: string;
  en: string;
}> = [
  { value: 'electricity', ur: 'بجلی کا بل', en: 'Electricity Bill' },
  { value: 'internet', ur: 'انٹرنیٹ بل', en: 'Internet Bill' },
  { value: 'rent', ur: 'دفتر کرایہ', en: 'Office Rent' },
  { value: 'stationery', ur: 'اسٹیشنری خریداری', en: 'Stationery' },
  { value: 'salary', ur: 'ملازمین کی تنخواہ', en: 'Staff Salary' },
  { value: 'travel', ur: 'سفر کے اخراجات', en: 'Travel Expenses' },
  { value: 'other', ur: 'دیگر اخراجات', en: 'Other Expenses' },
];

export function getExpenseCategoryLabel(cat: OfficeExpenseCategory, lang: 'ur' | 'en'): string {
  const found = EXPENSE_CATEGORIES.find((c) => c.value === cat);
  return found ? (lang === 'ur' ? found.ur : found.en) : cat;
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

export const OfficeExpensesTab: React.FC<OfficeExpensesTabProps> = ({
  vendorId,
  expenses,
  lang,
  onSaveExpense,
  onDeleteExpense,
}) => {
  const isUrdu = lang === 'ur';

  const buildBlank = (): OfficeExpense => {
    const now = new Date().toISOString();
    return {
      id: generateRecordId('exp'),
      vendor_id: vendorId,
      date: getTodayIsoDate(),
      category: 'other',
      description: '',
      amount: 0,
      payment_method: 'Cash',
      note: '',
      created_at: now,
      updated_at: now,
    };
  };

  const [draft, setDraft] = useState<OfficeExpense>(buildBlank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | OfficeExpenseCategory>('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...expenses]
      .filter((e) => {
        if (catFilter !== 'all' && e.category !== catFilter) return false;
        if (fromDate && e.date < fromDate) return false;
        if (toDate && e.date > toDate) return false;
        if (!q) return true;
        return (
          e.description.toLowerCase().includes(q) ||
          e.note.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [expenses, searchTerm, catFilter, fromDate, toDate]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, e) => sum + (Number(e.amount) || 0), 0),
    [filtered]
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const record: OfficeExpense = {
      ...draft,
      vendor_id: vendorId,
      description: draft.description.trim(),
      amount: Math.max(0, Math.round((Number(draft.amount) || 0) * 100) / 100),
      note: draft.note.trim(),
      updated_at: new Date().toISOString(),
    };
    const isNew = !editingId;
    onSaveExpense(record, isNew);
    setEditingId(null);
    setDraft(buildBlank());
    setNotice(isUrdu ? 'خرچہ کامیابی سے درج ہو گیا۔' : 'Expense recorded successfully.');
    window.setTimeout(() => setNotice(null), 3000);
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-rose-600" />
            <span>
              {editingId
                ? isUrdu
                  ? 'خرچے میں ترمیم'
                  : 'Edit Expense Entry'
                : isUrdu
                ? 'نیا دفتری خرچہ درج کریں'
                : 'Record Daily Office Expense'}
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
              {isUrdu ? 'کیٹیگری' : 'Category'}
            </label>
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft({ ...draft, category: e.target.value as OfficeExpenseCategory })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {isUrdu ? c.ur : c.en}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'رقم (Rs.)' : 'Amount (Rs.)'}
            </label>
            <input
              type="number"
              min={1}
              step="any"
              required
              value={draft.amount || ''}
              onChange={(e) => setDraft({ ...draft, amount: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-950 text-sm font-mono font-extrabold text-rose-700 dark:text-rose-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'خرچے کی تفصیل' : 'Expense Description'}
            </label>
            <input
              type="text"
              required
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              placeholder={isUrdu ? 'مثلاً: مئی بجلی بل / دفتری چائے و مہمان نوازی' : 'e.g. Monthly electricity bill / office supplies'}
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

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'اضافی نوٹ (اختیاری)' : 'Note (Optional)'}
            </label>
            <input
              type="text"
              value={draft.note}
              onChange={(e) => setDraft({ ...draft, note: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{editingId ? (isUrdu ? 'تبدیلیاں محفوظ کریں' : 'Update Expense') : isUrdu ? 'خرچہ محفوظ کریں' : 'Save Expense'}</span>
        </button>
      </form>

      {/* Expenses List */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'روزمرہ اخراجات کا ریکارڈ' : 'Daily Expenses Register'}
            </h4>
            <p className="text-xs text-rose-700 dark:text-rose-400 font-mono font-bold mt-0.5">
              {isUrdu ? 'فلٹر شدہ کل:' : 'Filtered Total:'} {formatPkr(filteredTotal)} ({filtered.length})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isUrdu ? 'تفصیل تلاش کریں...' : 'Search description...'}
                className="ps-8 pe-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value as 'all' | OfficeExpenseCategory)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="all">{isUrdu ? 'تمام کیٹیگریز' : 'All Categories'}</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {isUrdu ? c.ur : c.en}
                </option>
              ))}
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
                <th className="p-3 text-start">{isUrdu ? 'کیٹیگری' : 'Category'}</th>
                <th className="p-3 text-start">{isUrdu ? 'تفصیل و نوٹ' : 'Description & Note'}</th>
                <th className="p-3 text-center">{isUrdu ? 'طریقہ' : 'Method'}</th>
                <th className="p-3 text-end">{isUrdu ? 'رقم' : 'Amount'}</th>
                <th className="p-3 text-end">{isUrdu ? 'عمل' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500">
                    {isUrdu ? 'کوئی خرچہ موجود نہیں۔' : 'No expense entries found.'}
                  </td>
                </tr>
              ) : (
                filtered.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono text-slate-600 dark:text-slate-300">{exp.date}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 font-semibold">
                        {getExpenseCategoryLabel(exp.category, lang)}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-slate-900 dark:text-white">{exp.description}</div>
                      {exp.note && <div className="text-[11px] text-slate-500">{exp.note}</div>}
                    </td>
                    <td className="p-3 text-center text-slate-600 dark:text-slate-300">
                      {exp.payment_method}
                    </td>
                    <td className="p-3 text-end font-mono font-extrabold text-rose-700 dark:text-rose-400" dir="ltr">
                      {formatPkr(exp.amount)}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(exp.id);
                            setDraft(exp);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(exp.id, exp.description)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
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
