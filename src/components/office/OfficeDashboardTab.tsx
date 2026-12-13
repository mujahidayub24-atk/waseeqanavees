import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Receipt,
  Package,
  AlertTriangle,
  FileText,
  Printer,
  PlusCircle,
  BarChart3,
} from 'lucide-react';
import {
  OfficeLetterhead,
  OfficePrintJob,
  OfficeWorkspaceDataset,
} from '../../types/officeManagement';
import {
  buildUnifiedIncomeLedger,
  formatPkr,
  getLinkedReceiptsTotalForInvoice,
  getTodayIsoDate,
} from '../../services/officeManagementService';

export type OfficeTabKey =
  | 'dashboard'
  | 'letterhead'
  | 'letters'
  | 'billing'
  | 'receipts'
  | 'stationery'
  | 'expenses'
  | 'income'
  | 'reports';

interface OfficeDashboardTabProps {
  dataset: OfficeWorkspaceDataset;
  defaultLetterhead: OfficeLetterhead;
  lang: 'ur' | 'en';
  onSwitchTab: (tab: OfficeTabKey) => void;
  onPrintJob: (job: OfficePrintJob) => void;
}

export const OfficeDashboardTab: React.FC<OfficeDashboardTabProps> = ({
  dataset,
  defaultLetterhead,
  lang,
  onSwitchTab,
  onPrintJob,
}) => {
  const isUrdu = lang === 'ur';
  const today = getTodayIsoDate();
  const incomeLedger = buildUnifiedIncomeLedger(dataset);

  const todayIncome = incomeLedger
    .filter((r) => r.date === today)
    .reduce((sum, r) => sum + r.amount, 0);
  const totalIncome = incomeLedger.reduce((sum, r) => sum + r.amount, 0);

  const todayExpenses = dataset.expenses
    .filter((e) => e.date === today)
    .reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const totalExpenses = dataset.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

  const pendingInvoices = dataset.invoices.filter((inv) => inv.status !== 'paid' && inv.balance_due > 0);
  const totalPendingDues = pendingInvoices.reduce((sum, inv) => sum + inv.balance_due, 0);

  const totalStockUnits = dataset.stationeryItems.reduce((sum, s) => sum + (Number(s.current_qty) || 0), 0);
  const lowStockItems = dataset.stationeryItems.filter(
    (s) => (Number(s.current_qty) || 0) <= (Number(s.min_stock_limit) || 0)
  );

  // Recent combined documents (letters, invoices, receipts)
  const recentDocs: Array<{
    id: string;
    date: string;
    title: string;
    badgeUr: string;
    badgeEn: string;
    onPrint: () => void;
  }> = [
    ...dataset.letters.map((l) => ({
      id: `doc_l_${l.id}`,
      date: l.date,
      title: l.subject || l.ref_number || (isUrdu ? 'دفتری خط' : 'Office Letter'),
      badgeUr: 'خط / درخواست',
      badgeEn: 'Letter',
      onPrint: () =>
        onPrintJob({
          kind: 'letter',
          letter: l,
          letterhead:
            dataset.letterheads.find((lh) => lh.id === l.letterhead_id) || defaultLetterhead,
        }),
    })),
    ...dataset.invoices.map((inv) => ({
      id: `doc_i_${inv.id}`,
      date: inv.date,
      title: `${inv.invoice_number} — ${inv.customer_name}`,
      badgeUr: 'بل / انوائس',
      badgeEn: 'Invoice',
      onPrint: () =>
        onPrintJob({
          kind: 'invoice',
          invoice: inv,
          letterhead:
            dataset.letterheads.find((lh) => lh.id === inv.letterhead_id) || defaultLetterhead,
          linkedReceiptsTotal: getLinkedReceiptsTotalForInvoice(inv.id, dataset.receipts),
        }),
    })),
    ...dataset.receipts.map((rcp) => ({
      id: `doc_r_${rcp.id}`,
      date: rcp.date,
      title: `${rcp.receipt_number} — ${rcp.customer_name}`,
      badgeUr: 'رسید',
      badgeEn: 'Receipt',
      onPrint: () =>
        onPrintJob({
          kind: 'receipt',
          receipt: rcp,
          letterhead:
            dataset.letterheads.find((lh) => lh.id === rcp.letterhead_id) || defaultLetterhead,
        }),
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  const recentExpenses = [...dataset.expenses]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  return (
    <div className="space-y-5">
      {/* Low Stock Alert Strip */}
      {lowStockItems.length > 0 && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-amber-950 dark:text-amber-200 text-xs sm:text-sm font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {isUrdu
                ? `اسٹیشنری اسٹاک وارننگ: ${lowStockItems.length} اشیاء کم اسٹاک کی حد تک پہنچ گئی ہیں (${lowStockItems
                    .slice(0, 3)
                    .map((i) => i.name)
                    .join('، ')})`
                : `Low Stock Warning: ${lowStockItems.length} stationery item(s) reached minimum limit (${lowStockItems
                    .slice(0, 3)
                    .map((i) => i.name)
                    .join(', ')})`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSwitchTab('stationery')}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
          >
            {isUrdu ? 'اسٹیشنری دیکھیں' : 'View Stationery'}
          </button>
        </div>
      )}

      {/* 6 Core KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isUrdu ? 'آج کی آمدنی' : "Today's Income"}
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums" dir="ltr">
            {formatPkr(todayIncome)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {isUrdu ? `تاریخ: ${today}` : `Date: ${today}`}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isUrdu ? 'آج کے اخراجات' : "Today's Expenses"}
            </span>
            <TrendingDown className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold font-mono text-rose-700 dark:text-rose-400 tabular-nums" dir="ltr">
            {formatPkr(todayExpenses)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {isUrdu
              ? `آج کی خالص بچت: ${formatPkr(todayIncome - todayExpenses)}`
              : `Today Net: ${formatPkr(todayIncome - todayExpenses)}`}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isUrdu ? 'کل آمدنی' : 'Total Income'}
            </span>
            <Wallet className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums" dir="ltr">
            {formatPkr(totalIncome)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-400">
            {isUrdu
              ? `${incomeLedger.length} مالی اندراجات (بغیر ڈپلیکیٹ)`
              : `${incomeLedger.length} unified entries (no duplicates)`}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isUrdu ? 'کل اخراجات' : 'Total Expenses'}
            </span>
            <TrendingDown className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums" dir="ltr">
            {formatPkr(totalExpenses)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {isUrdu
              ? `خالص بیلنس: ${formatPkr(totalIncome - totalExpenses)}`
              : `Net Balance: ${formatPkr(totalIncome - totalExpenses)}`}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isUrdu ? 'موجودہ اسٹیشنری اسٹاک' : 'Current Stationery Stock'}
            </span>
            <Package className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums">
            {totalStockUnits.toLocaleString()}{' '}
            <span className="text-xs font-normal text-slate-500">
              ({dataset.stationeryItems.length} {isUrdu ? 'اشیاء' : 'items'})
            </span>
          </div>
          <div className="mt-1 text-[11px] text-amber-700 dark:text-amber-400">
            {lowStockItems.length > 0
              ? isUrdu
                ? `${lowStockItems.length} اشیاء کم اسٹاک پر ہیں`
                : `${lowStockItems.length} item(s) low on stock`
              : isUrdu
              ? 'اسٹاک کی صورتحال نارمل ہے'
              : 'All stock levels healthy'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {isUrdu ? 'زیرِ التواء بل' : 'Pending Bills'}
            </span>
            <Receipt className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold font-mono text-amber-700 dark:text-amber-400 tabular-nums" dir="ltr">
            {formatPkr(totalPendingDues)}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {isUrdu
              ? `${pendingInvoices.length} غیر ادا شدہ / جزوی بل`
              : `${pendingInvoices.length} unpaid / partial invoice(s)`}
          </div>
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => onSwitchTab('letters')}
          className="px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{isUrdu ? 'نیا خط / درخواست لکھیں' : 'Write Letter / Application'}</span>
        </button>
        <button
          type="button"
          onClick={() => onSwitchTab('billing')}
          className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>{isUrdu ? 'نیا بل / انوائس بنائیں' : 'Create Bill / Invoice'}</span>
        </button>
        <button
          type="button"
          onClick={() => onSwitchTab('receipts')}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
        >
          <Receipt className="w-3.5 h-3.5 text-emerald-700" />
          <span>{isUrdu ? 'رقم وصولی کی رسید' : 'New Receipt'}</span>
        </button>
        <button
          type="button"
          onClick={() => onSwitchTab('expenses')}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
        >
          <TrendingDown className="w-3.5 h-3.5 text-rose-600" />
          <span>{isUrdu ? 'خرچہ درج کریں' : 'Add Expense'}</span>
        </button>
        <button
          type="button"
          onClick={() => onSwitchTab('reports')}
          className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer"
        >
          <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
          <span>{isUrdu ? 'رپورٹس و پرنٹ' : 'Reports & Print'}</span>
        </button>
      </div>

      {/* Recent Documents & Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-700" />
              <span>{isUrdu ? 'حالیہ تیار کردہ دستاویزات' : 'Recent Documents'}</span>
            </h3>
            <span className="text-xs font-mono text-slate-500">{recentDocs.length}</span>
          </div>
          {recentDocs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              {isUrdu
                ? 'ابھی تک کوئی خط، بل یا رسید تیار نہیں کی گئی۔'
                : 'No letters, invoices, or receipts created yet.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {doc.title}
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold">
                        {isUrdu ? doc.badgeUr : doc.badgeEn}
                      </span>
                      <span className="font-mono">{doc.date}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={doc.onPrint}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 hover:bg-emerald-50 dark:hover:bg-slate-800 shrink-0 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-600" />
              <span>{isUrdu ? 'حالیہ اخراجات' : 'Recent Expenses'}</span>
            </h3>
            <button
              type="button"
              onClick={() => onSwitchTab('expenses')}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              {isUrdu ? 'تمام دیکھیں' : 'View All'}
            </button>
          </div>
          {recentExpenses.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              {isUrdu ? 'ابھی تک کوئی خرچہ درج نہیں کیا گیا۔' : 'No expenses recorded yet.'}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentExpenses.map((exp) => (
                <div
                  key={exp.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {exp.description}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono mt-0.5">{exp.date}</div>
                  </div>
                  <div className="text-xs font-extrabold font-mono text-rose-700 dark:text-rose-400 shrink-0" dir="ltr">
                    {formatPkr(exp.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
