import React, { useMemo, useState } from 'react';
import { BarChart3, Calendar, Printer } from 'lucide-react';
import {
  OfficeLetterhead,
  OfficePrintJob,
  OfficeWorkspaceDataset,
} from '../../types/officeManagement';
import {
  buildUnifiedIncomeLedger,
  formatPkr,
  getTodayIsoDate,
} from '../../services/officeManagementService';
import { getExpenseCategoryLabel } from './OfficeExpensesTab';
import { getStationeryCategoryLabel } from './OfficeStationeryTab';

interface OfficeReportsTabProps {
  dataset: OfficeWorkspaceDataset;
  letterheads: OfficeLetterhead[];
  defaultLetterhead: OfficeLetterhead;
  lang: 'ur' | 'en';
  onPrintJob: (job: OfficePrintJob) => void;
}

type ReportKey =
  | 'daily_income'
  | 'monthly_income'
  | 'yearly_income'
  | 'daily_expenses'
  | 'monthly_expenses'
  | 'income_vs_expense'
  | 'stationery_current'
  | 'stationery_movements'
  | 'customer_bills'
  | 'pending_dues';

const REPORT_DEFS: Array<{ key: ReportKey; ur: string; en: string }> = [
  { key: 'daily_income', ur: '1۔ روزانہ آمدنی کی رپورٹ', en: '1. Daily Income Report' },
  { key: 'monthly_income', ur: '2۔ ماہانہ آمدنی کی رپورٹ', en: '2. Monthly Income Report' },
  { key: 'yearly_income', ur: '3۔ سالانہ آمدنی کی رپورٹ', en: '3. Yearly Income Report' },
  { key: 'daily_expenses', ur: '4۔ روزانہ اخراجات کی رپورٹ', en: '4. Daily Expenses Report' },
  { key: 'monthly_expenses', ur: '5۔ ماہانہ اخراجات کی رپورٹ', en: '5. Monthly Expenses Report' },
  { key: 'income_vs_expense', ur: '6۔ آمدنی اور اخراجات کا موازنہ', en: '6. Income vs Expenses Comparison' },
  { key: 'stationery_current', ur: '7۔ اسٹیشنری کی موجودہ تفصیل', en: '7. Current Stationery Inventory' },
  { key: 'stationery_movements', ur: '8۔ اسٹاک کی خریداری اور استعمال', en: '8. Stock Purchase & Usage Log' },
  { key: 'customer_bills', ur: '9۔ کسٹمر کے حساب سے بل (اسٹیٹمنٹ)', en: '9. Customer-Wise Billing Statement' },
  { key: 'pending_dues', ur: '10۔ بقایا جات کی رپورٹ', en: '10. Pending Dues Report' },
];

export const OfficeReportsTab: React.FC<OfficeReportsTabProps> = ({
  dataset,
  letterheads,
  defaultLetterhead,
  lang,
  onPrintJob,
}) => {
  const isUrdu = lang === 'ur';
  const today = getTodayIsoDate();
  const monthStart = `${today.slice(0, 7)}-01`;
  const yearStart = `${today.slice(0, 4)}-01-01`;

  const [reportKey, setReportKey] = useState<ReportKey>('income_vs_expense');
  const [fromDate, setFromDate] = useState<string>(monthStart);
  const [toDate, setToDate] = useState<string>(today);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedLetterheadId, setSelectedLetterheadId] = useState<string>(defaultLetterhead.id);
  const [reportLang, setReportLang] = useState<'ur' | 'en'>(lang);

  const uniqueCustomers = useMemo(() => {
    const s = new Set<string>();
    dataset.invoices.forEach((inv) => {
      if (inv.customer_name.trim()) s.add(inv.customer_name.trim());
    });
    return Array.from(s).sort();
  }, [dataset.invoices]);

  const activeLetterhead = useMemo(
    () => letterheads.find((lh) => lh.id === selectedLetterheadId) || defaultLetterhead,
    [letterheads, selectedLetterheadId, defaultLetterhead]
  );

  const applyRangePreset = (preset: 'today' | 'month' | 'year' | 'all') => {
    if (preset === 'today') {
      setFromDate(today);
      setToDate(today);
    } else if (preset === 'month') {
      setFromDate(monthStart);
      setToDate(today);
    } else if (preset === 'year') {
      setFromDate(yearStart);
      setToDate(today);
    } else {
      setFromDate('');
      setToDate('');
    }
  };

  const inRange = (d: string) => {
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  };

  const dateRangeLabel = useMemo(() => {
    if (!fromDate && !toDate) return reportLang === 'ur' ? 'مکمل مدت (تمام ریکارڈ)' : 'All Time Records';
    return reportLang === 'ur'
      ? `مدت: ${fromDate || 'شروع'} تا ${toDate || 'آج'}`
      : `Period: ${fromDate || 'Start'} to ${toDate || 'Today'}`;
  }, [fromDate, toDate, reportLang]);

  const reportPayload = useMemo((): Extract<OfficePrintJob, { kind: 'report' }> => {
    const incomeLedger = buildUnifiedIncomeLedger(dataset).filter((r) => inRange(r.date));
    const filteredExpenses = dataset.expenses.filter((e) => inRange(e.date));
    const filteredInvoices = dataset.invoices.filter((i) => inRange(i.date));
    const filteredTx = dataset.stationeryTransactions.filter((t) => inRange(t.date));

    const def = REPORT_DEFS.find((d) => d.key === reportKey) || REPORT_DEFS[0];

    // 1. Daily Income
    if (reportKey === 'daily_income') {
      const total = incomeLedger.reduce((s, r) => s + r.amount, 0);
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'کل اندراجات', labelEn: 'Entries', value: String(incomeLedger.length) },
          { labelUr: 'کل آمدنی', labelEn: 'Total Income', value: formatPkr(total) },
        ],
        columns: [
          { key: 'date', labelUr: 'تاریخ', labelEn: 'Date' },
          { key: 'ref', labelUr: 'حوالہ', labelEn: 'Ref #' },
          { key: 'customer', labelUr: 'کسٹمر', labelEn: 'Customer' },
          { key: 'desc', labelUr: 'تفصیل', labelEn: 'Description' },
          { key: 'method', labelUr: 'طریقہ', labelEn: 'Method', align: 'center' },
          { key: 'amount', labelUr: 'رقم', labelEn: 'Amount', align: 'right' },
        ],
        rows: incomeLedger.map((r) => ({
          date: r.date,
          ref: r.reference_no,
          customer: r.customer_name,
          desc: r.description,
          method: r.payment_method,
          amount: formatPkr(r.amount),
        })),
        footerTotalLabelUr: 'کل روزانہ آمدنی',
        footerTotalLabelEn: 'Total Daily Income',
        footerTotalValue: formatPkr(total),
      };
    }

    // 2. Monthly Income (grouped by YYYY-MM)
    if (reportKey === 'monthly_income') {
      const map = new Map<string, { count: number; total: number }>();
      incomeLedger.forEach((r) => {
        const key = r.date.slice(0, 7);
        const cur = map.get(key) || { count: 0, total: 0 };
        cur.count += 1;
        cur.total += r.amount;
        map.set(key, cur);
      });
      const rows = Array.from(map.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([month, stat]) => ({
          month,
          count: String(stat.count),
          total: formatPkr(stat.total),
        }));
      const grand = incomeLedger.reduce((s, r) => s + r.amount, 0);
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'کل مہینے', labelEn: 'Months', value: String(rows.length) },
          { labelUr: 'کل ماہانہ آمدنی', labelEn: 'Total Income', value: formatPkr(grand) },
        ],
        columns: [
          { key: 'month', labelUr: 'مہینہ (YYYY-MM)', labelEn: 'Month (YYYY-MM)' },
          { key: 'count', labelUr: 'تعداد اندراجات', labelEn: 'Transactions', align: 'center' },
          { key: 'total', labelUr: 'ماہانہ آمدنی', labelEn: 'Monthly Income', align: 'right' },
        ],
        rows,
        footerTotalLabelUr: 'مجموعی آمدنی',
        footerTotalLabelEn: 'Grand Total Income',
        footerTotalValue: formatPkr(grand),
      };
    }

    // 3. Yearly Income (grouped by YYYY)
    if (reportKey === 'yearly_income') {
      const map = new Map<string, { count: number; total: number }>();
      incomeLedger.forEach((r) => {
        const key = r.date.slice(0, 4);
        const cur = map.get(key) || { count: 0, total: 0 };
        cur.count += 1;
        cur.total += r.amount;
        map.set(key, cur);
      });
      const rows = Array.from(map.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([year, stat]) => ({
          year,
          count: String(stat.count),
          total: formatPkr(stat.total),
        }));
      const grand = incomeLedger.reduce((s, r) => s + r.amount, 0);
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'سال', labelEn: 'Years', value: String(rows.length) },
          { labelUr: 'مجموعی سالانہ آمدنی', labelEn: 'Total Yearly Income', value: formatPkr(grand) },
        ],
        columns: [
          { key: 'year', labelUr: 'سال', labelEn: 'Year' },
          { key: 'count', labelUr: 'اندراجات', labelEn: 'Entries', align: 'center' },
          { key: 'total', labelUr: 'کل آمدنی', labelEn: 'Total Income', align: 'right' },
        ],
        rows,
        footerTotalLabelUr: 'کل سالانہ آمدنی',
        footerTotalLabelEn: 'Total Yearly Income',
        footerTotalValue: formatPkr(grand),
      };
    }

    // 4. Daily Expenses
    if (reportKey === 'daily_expenses') {
      const total = filteredExpenses.reduce((s, e) => s + e.amount, 0);
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'تعداد اخراجات', labelEn: 'Entries', value: String(filteredExpenses.length) },
          { labelUr: 'کل اخراجات', labelEn: 'Total Expenses', value: formatPkr(total) },
        ],
        columns: [
          { key: 'date', labelUr: 'تاریخ', labelEn: 'Date' },
          { key: 'cat', labelUr: 'کیٹیگری', labelEn: 'Category' },
          { key: 'desc', labelUr: 'تفصیل', labelEn: 'Description' },
          { key: 'method', labelUr: 'طریقہ', labelEn: 'Method', align: 'center' },
          { key: 'amount', labelUr: 'رقم', labelEn: 'Amount', align: 'right' },
        ],
        rows: [...filteredExpenses]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((e) => ({
            date: e.date,
            cat: getExpenseCategoryLabel(e.category, reportLang),
            desc: e.description,
            method: e.payment_method,
            amount: formatPkr(e.amount),
          })),
        footerTotalLabelUr: 'کل اخراجات',
        footerTotalLabelEn: 'Total Expenses',
        footerTotalValue: formatPkr(total),
      };
    }

    // 5. Monthly Expenses
    if (reportKey === 'monthly_expenses') {
      const map = new Map<string, { count: number; total: number }>();
      filteredExpenses.forEach((e) => {
        const key = e.date.slice(0, 7);
        const cur = map.get(key) || { count: 0, total: 0 };
        cur.count += 1;
        cur.total += e.amount;
        map.set(key, cur);
      });
      const rows = Array.from(map.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([month, stat]) => ({
          month,
          count: String(stat.count),
          total: formatPkr(stat.total),
        }));
      const grand = filteredExpenses.reduce((s, e) => s + e.amount, 0);
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'مہینے', labelEn: 'Months', value: String(rows.length) },
          { labelUr: 'کل ماہانہ اخراجات', labelEn: 'Total Expenses', value: formatPkr(grand) },
        ],
        columns: [
          { key: 'month', labelUr: 'مہینہ (YYYY-MM)', labelEn: 'Month (YYYY-MM)' },
          { key: 'count', labelUr: 'اندراجات', labelEn: 'Entries', align: 'center' },
          { key: 'total', labelUr: 'ماہانہ اخراجات', labelEn: 'Monthly Expenses', align: 'right' },
        ],
        rows,
        footerTotalLabelUr: 'مجموعی اخراجات',
        footerTotalLabelEn: 'Grand Total Expenses',
        footerTotalValue: formatPkr(grand),
      };
    }

    // 6. Income vs Expenses Comparison
    if (reportKey === 'income_vs_expense') {
      const map = new Map<string, { inc: number; exp: number }>();
      incomeLedger.forEach((r) => {
        const key = r.date.slice(0, 7);
        const cur = map.get(key) || { inc: 0, exp: 0 };
        cur.inc += r.amount;
        map.set(key, cur);
      });
      filteredExpenses.forEach((e) => {
        const key = e.date.slice(0, 7);
        const cur = map.get(key) || { inc: 0, exp: 0 };
        cur.exp += e.amount;
        map.set(key, cur);
      });
      const totalInc = incomeLedger.reduce((s, r) => s + r.amount, 0);
      const totalExp = filteredExpenses.reduce((s, e) => s + e.amount, 0);
      const net = totalInc - totalExp;
      const rows = Array.from(map.entries())
        .sort((a, b) => b[0].localeCompare(a[0]))
        .map(([month, v]) => ({
          month,
          inc: formatPkr(v.inc),
          exp: formatPkr(v.exp),
          net: formatPkr(v.inc - v.exp),
        }));
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'کل آمدنی', labelEn: 'Total Income', value: formatPkr(totalInc) },
          { labelUr: 'کل اخراجات', labelEn: 'Total Expenses', value: formatPkr(totalExp) },
          { labelUr: 'خالص بچت / نفع', labelEn: 'Net Profit / Balance', value: formatPkr(net) },
        ],
        columns: [
          { key: 'month', labelUr: 'مہینہ', labelEn: 'Month' },
          { key: 'inc', labelUr: 'آمدنی', labelEn: 'Income', align: 'right' },
          { key: 'exp', labelUr: 'اخراجات', labelEn: 'Expenses', align: 'right' },
          { key: 'net', labelUr: 'خالص بچت', labelEn: 'Net Balance', align: 'right' },
        ],
        rows,
        footerTotalLabelUr: 'مجموعی خالص بیلنس',
        footerTotalLabelEn: 'Overall Net Balance',
        footerTotalValue: formatPkr(net),
      };
    }

    // 7. Current Stationery Inventory
    if (reportKey === 'stationery_current') {
      const totalVal = dataset.stationeryItems.reduce(
        (s, i) => s + i.current_qty * i.purchase_price,
        0
      );
      const lowCount = dataset.stationeryItems.filter(
        (i) => i.current_qty <= i.min_stock_limit
      ).length;
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel: reportLang === 'ur' ? `موجودہ اسٹاک بتاریخ ${today}` : `Stock Snapshot as of ${today}`,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'کل اشیاء', labelEn: 'Total Items', value: String(dataset.stationeryItems.length) },
          { labelUr: 'کم اسٹاک اشیاء', labelEn: 'Low Stock Items', value: String(lowCount) },
          { labelUr: 'اندازاً مالیت', labelEn: 'Est. Stock Value', value: formatPkr(totalVal) },
        ],
        columns: [
          { key: 'name', labelUr: 'آئٹم', labelEn: 'Item' },
          { key: 'cat', labelUr: 'کیٹیگری', labelEn: 'Category' },
          { key: 'supplier', labelUr: 'سپلائر', labelEn: 'Supplier' },
          { key: 'used', labelUr: 'استعمال شدہ', labelEn: 'Used', align: 'center' },
          { key: 'rem', labelUr: 'باقی مقدار', labelEn: 'Remaining', align: 'center' },
          { key: 'val', labelUr: 'مالیت', labelEn: 'Value', align: 'right' },
        ],
        rows: dataset.stationeryItems.map((i) => ({
          name: i.name,
          cat: getStationeryCategoryLabel(i.category, reportLang),
          supplier: i.supplier_name || '—',
          used: String(i.used_qty),
          rem: `${i.current_qty} ${i.unit}`,
          val: formatPkr(i.current_qty * i.purchase_price),
        })),
        footerTotalLabelUr: 'کل موجودہ اسٹاک مالیت',
        footerTotalLabelEn: 'Total Inventory Value',
        footerTotalValue: formatPkr(totalVal),
      };
    }

    // 8. Stock Purchase & Usage Log
    if (reportKey === 'stationery_movements') {
      const totalPurchase = filteredTx
        .filter((t) => t.type === 'purchase')
        .reduce((s, t) => s + t.total_cost, 0);
      return {
        kind: 'report',
        reportTitleUr: def.ur,
        reportTitleEn: def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'کل حرکات', labelEn: 'Total Movements', value: String(filteredTx.length) },
          { labelUr: 'کل خریداری لاگت', labelEn: 'Total Purchase Cost', value: formatPkr(totalPurchase) },
        ],
        columns: [
          { key: 'date', labelUr: 'تاریخ', labelEn: 'Date' },
          { key: 'item', labelUr: 'آئٹم', labelEn: 'Item' },
          { key: 'type', labelUr: 'قسم', labelEn: 'Type', align: 'center' },
          { key: 'qty', labelUr: 'مقدار', labelEn: 'Qty', align: 'center' },
          { key: 'note', labelUr: 'سپلائر / نوٹ', labelEn: 'Supplier / Note' },
          { key: 'cost', labelUr: 'لاگت', labelEn: 'Cost', align: 'right' },
        ],
        rows: [...filteredTx]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((t) => ({
            date: t.date,
            item: t.item_name,
            type:
              t.type === 'purchase'
                ? reportLang === 'ur'
                  ? 'خریداری'
                  : 'Purchase'
                : reportLang === 'ur'
                ? 'استعمال'
                : 'Usage',
            qty: String(t.qty),
            note: t.supplier_or_note || '—',
            cost: t.type === 'purchase' ? formatPkr(t.total_cost) : '—',
          })),
        footerTotalLabelUr: 'کل خریداری رقم',
        footerTotalLabelEn: 'Total Purchases',
        footerTotalValue: formatPkr(totalPurchase),
      };
    }

    // 9. Customer-Wise Billing Statement
    if (reportKey === 'customer_bills') {
      const scoped = selectedCustomer
        ? filteredInvoices.filter((i) => i.customer_name.trim() === selectedCustomer)
        : filteredInvoices;
      const totalBilled = scoped.reduce((s, i) => s + i.net_total, 0);
      const totalDue = scoped.reduce((s, i) => s + i.balance_due, 0);
      return {
        kind: 'report',
        reportTitleUr: selectedCustomer ? `کسٹمر اسٹیٹمنٹ: ${selectedCustomer}` : def.ur,
        reportTitleEn: selectedCustomer ? `Customer Statement: ${selectedCustomer}` : def.en,
        dateRangeLabel,
        letterhead: activeLetterhead,
        language: reportLang,
        summaryCards: [
          { labelUr: 'کل بل', labelEn: 'Invoices', value: String(scoped.length) },
          { labelUr: 'کل بلنگ', labelEn: 'Total Billed', value: formatPkr(totalBilled) },
          { labelUr: 'وصول شدہ', labelEn: 'Collected', value: formatPkr(totalBilled - totalDue) },
          { labelUr: 'بقایا', labelEn: 'Balance Due', value: formatPkr(totalDue) },
        ],
        columns: [
          { key: 'date', labelUr: 'تاریخ', labelEn: 'Date' },
          { key: 'inv', labelUr: 'بل نمبر', labelEn: 'Invoice #' },
          { key: 'customer', labelUr: 'کسٹمر', labelEn: 'Customer' },
          { key: 'total', labelUr: 'کل رقم', labelEn: 'Net Total', align: 'right' },
          { key: 'paid', labelUr: 'وصول شدہ', labelEn: 'Paid', align: 'right' },
          { key: 'due', labelUr: 'بقایا', labelEn: 'Balance Due', align: 'right' },
        ],
        rows: [...scoped]
          .sort((a, b) => b.date.localeCompare(a.date))
          .map((i) => ({
            date: i.date,
            inv: i.invoice_number,
            customer: i.customer_name,
            total: formatPkr(i.net_total),
            paid: formatPkr(Math.max(0, i.net_total - i.balance_due)),
            due: formatPkr(i.balance_due),
          })),
        footerTotalLabelUr: 'کل بقایا رقم',
        footerTotalLabelEn: 'Total Balance Due',
        footerTotalValue: formatPkr(totalDue),
      };
    }

    // 10. Pending Dues Report
    const pending = filteredInvoices.filter((i) => i.balance_due > 0);
    const totalPending = pending.reduce((s, i) => s + i.balance_due, 0);
    return {
      kind: 'report',
      reportTitleUr: def.ur,
      reportTitleEn: def.en,
      dateRangeLabel,
      letterhead: activeLetterhead,
      language: reportLang,
      summaryCards: [
        { labelUr: 'زیرِ التواء بل', labelEn: 'Pending Bills', value: String(pending.length) },
        { labelUr: 'کل بقایا جات', labelEn: 'Total Pending Dues', value: formatPkr(totalPending) },
      ],
      columns: [
        { key: 'date', labelUr: 'تاریخ', labelEn: 'Date' },
        { key: 'inv', labelUr: 'بل نمبر', labelEn: 'Invoice #' },
        { key: 'customer', labelUr: 'کسٹمر', labelEn: 'Customer' },
        { key: 'mobile', labelUr: 'موبائل', labelEn: 'Mobile' },
        { key: 'total', labelUr: 'کل بل', labelEn: 'Total Bill', align: 'right' },
        { key: 'due', labelUr: 'بقایا رقم', labelEn: 'Balance Due', align: 'right' },
      ],
      rows: [...pending]
        .sort((a, b) => b.balance_due - a.balance_due)
        .map((i) => ({
          date: i.date,
          inv: i.invoice_number,
          customer: i.customer_name,
          mobile: i.customer_mobile || '—',
          total: formatPkr(i.net_total),
          due: formatPkr(i.balance_due),
        })),
      footerTotalLabelUr: 'کل قابلِ وصول بقایا جات',
      footerTotalLabelEn: 'Total Recoverable Dues',
      footerTotalValue: formatPkr(totalPending),
    };
  }, [
    dataset,
    reportKey,
    fromDate,
    toDate,
    selectedCustomer,
    activeLetterhead,
    reportLang,
    dateRangeLabel,
    today,
  ]);

  return (
    <div className="space-y-5">
      {/* Report Selector & Date Filter Controls */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-700" />
            <span>{isUrdu ? 'دفتری رپورٹس اور A4 پرنٹ سینٹر' : 'Office Reports & A4 Print Center'}</span>
          </h3>
          <button
            type="button"
            onClick={() => onPrintJob(reportPayload)}
            className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{isUrdu ? 'لیٹر ہیڈ کے ساتھ A4 پرنٹ / PDF' : 'Print A4 / PDF with Letterhead'}</span>
          </button>
        </div>

        {/* 10 Report Selector Chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {REPORT_DEFS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setReportKey(r.key)}
              className={`px-3 py-2 rounded-xl border text-start text-[11.5px] font-bold transition-colors cursor-pointer ${
                reportKey === r.key
                  ? 'bg-emerald-900 text-white border-emerald-900'
                  : 'bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-slate-800'
              }`}
            >
              {isUrdu ? r.ur : r.en}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-end gap-3 pt-1">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'از تاریخ' : 'From Date'}
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
              {isUrdu ? 'تا تاریخ' : 'To Date'}
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { k: 'today', ur: 'آج', en: 'Today' },
                { k: 'month', ur: 'یہ مہینہ', en: 'This Month' },
                { k: 'year', ur: 'یہ سال', en: 'This Year' },
                { k: 'all', ur: 'تمام', en: 'All Time' },
              ] as const
            ).map((p) => (
              <button
                key={p.k}
                type="button"
                onClick={() => applyRangePreset(p.k)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-bold hover:bg-emerald-50 dark:hover:bg-slate-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Calendar className="w-3 h-3 text-emerald-700" />
                <span>{isUrdu ? p.ur : p.en}</span>
              </button>
            ))}
          </div>

          {reportKey === 'customer_bills' && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'کسٹمر منتخب کریں' : 'Filter Customer'}
              </label>
              <select
                value={selectedCustomer}
                onChange={(e) => setSelectedCustomer(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                <option value="">{isUrdu ? 'تمام کسٹمرز' : 'All Customers'}</option>
                {uniqueCustomers.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          )}

          {letterheads.length > 1 && (
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'پرنٹ لیٹر ہیڈ' : 'Print Letterhead'}
              </label>
              <select
                value={selectedLetterheadId}
                onChange={(e) => setSelectedLetterheadId(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                {letterheads.map((lh) => (
                  <option key={lh.id} value={lh.id}>
                    {lh.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="ms-auto inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setReportLang('ur')}
              className={`px-2.5 py-1.5 cursor-pointer ${
                reportLang === 'ur' ? 'bg-emerald-800 text-white' : 'bg-white dark:bg-slate-950'
              }`}
            >
              اردو
            </button>
            <button
              type="button"
              onClick={() => setReportLang('en')}
              className={`px-2.5 py-1.5 cursor-pointer ${
                reportLang === 'en' ? 'bg-emerald-800 text-white' : 'bg-white dark:bg-slate-950'
              }`}
            >
              EN
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Report Output */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
          <div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? reportPayload.reportTitleUr : reportPayload.reportTitleEn}
            </h4>
            <p className="text-xs text-slate-500">{reportPayload.dateRangeLabel}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {reportPayload.summaryCards.map((c, idx) => (
            <div
              key={`rep-kpi-${idx}`}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
            >
              <div className="text-[11px] text-slate-500">
                {isUrdu ? c.labelUr : c.labelEn}
              </div>
              <div className="text-base font-extrabold font-mono text-slate-900 dark:text-white mt-0.5" dir="ltr">
                {c.value}
              </div>
            </div>
          ))}
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
          <table className="w-full text-xs">
            <thead className="bg-emerald-950 text-white">
              <tr>
                {reportPayload.columns.map((col) => (
                  <th
                    key={col.key}
                    className={`p-2.5 ${
                      col.align === 'right'
                        ? 'text-end'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-start'
                    }`}
                  >
                    {isUrdu ? col.labelUr : col.labelEn}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {reportPayload.rows.length === 0 ? (
                <tr>
                  <td colSpan={reportPayload.columns.length} className="p-8 text-center text-slate-500">
                    {isUrdu ? 'منتخب مدت میں کوئی ریکارڈ موجود نہیں۔' : 'No records found in selected period.'}
                  </td>
                </tr>
              ) : (
                reportPayload.rows.map((row, idx) => (
                  <tr key={`row-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    {reportPayload.columns.map((col) => (
                      <td
                        key={col.key}
                        className={`p-2.5 ${
                          col.align === 'right'
                            ? 'text-end font-mono font-semibold'
                            : col.align === 'center'
                            ? 'text-center'
                            : 'text-start'
                        }`}
                      >
                        {row[col.key] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
            {reportPayload.footerTotalValue && (
              <tfoot>
                <tr className="bg-emerald-50 dark:bg-emerald-950/50 font-extrabold text-emerald-950 dark:text-emerald-200">
                  <td colSpan={Math.max(1, reportPayload.columns.length - 1)} className="p-3 text-end">
                    {isUrdu ? reportPayload.footerTotalLabelUr : reportPayload.footerTotalLabelEn}
                  </td>
                  <td className="p-3 text-end font-mono" dir="ltr">
                    {reportPayload.footerTotalValue}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
};
