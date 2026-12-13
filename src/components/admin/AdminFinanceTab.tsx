import React, { useState, useMemo } from 'react';
import { User, PaymentRecord, PaymentStatus, PaymentMethod, NormalUserTransaction, NormalTransactionStatus } from '../../types';
import { StorageService, formatPricePkr, todayIsoDate } from '../../services/storage';
import {
  CreditCard,
  Download,
  Printer,
  CheckCircle2,
  XCircle,
  Search,
  Calendar,
  Package,
  TrendingUp,
  Users,
  Receipt,
  Lock,
  Unlock,
  MessageCircle,
} from 'lucide-react';

interface AdminFinanceTabProps {
  currentUser: User;
  lang: 'ur' | 'en';
  canWrite: boolean;
  initialSubTab?: 'ledger' | 'normal_transactions' | 'packages' | 'monthly' | 'vendor_ledger';
  initialStatusFilter?: 'all' | PaymentStatus;
  onRefreshAll: () => void;
  onOpenVendorProfile: (vendorId: string) => void;
}

export const AdminFinanceTab: React.FC<AdminFinanceTabProps> = ({
  currentUser,
  lang,
  canWrite,
  initialSubTab = 'ledger',
  initialStatusFilter = 'all',
  onRefreshAll,
  onOpenVendorProfile,
}) => {
  const isUrdu = lang === 'ur';
  const [subTab, setSubTab] = useState<'ledger' | 'normal_transactions' | 'packages' | 'monthly' | 'vendor_ledger'>(initialSubTab);
  const [statusFilter, setStatusFilter] = useState<'all' | PaymentStatus>(initialStatusFilter);
  const [normalTxFilter, setNormalTxFilter] = useState<'all' | NormalTransactionStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const [normalBillingDraft, setNormalBillingDraft] = useState(() => StorageService.getNormalUserBillingSettings());
  const [billingSavedBanner, setBillingSavedBanner] = useState(false);

  // Confirm Payment Modal state
  const [paymentToConfirm, setPaymentToConfirm] = useState<PaymentRecord | null>(null);
  const [confirmStatus, setConfirmStatus] = useState<PaymentStatus>('Paid');
  const [confirmPaid, setConfirmPaid] = useState<number>(0);
  const [confirmMethod, setConfirmMethod] = useState<PaymentMethod>('Bank Transfer');
  const [confirmRef, setConfirmRef] = useState('');
  const [confirmDate, setConfirmDate] = useState(todayIsoDate());
  const [confirmNotes, setConfirmNotes] = useState('');

  // Printable Receipt Modal
  const [receiptPaymentId, setReceiptPaymentId] = useState<string | null>(null);

  const financeReport = useMemo(
    () => StorageService.getDateWiseFinanceReport(dateFrom || undefined, dateTo || undefined),
    [dateFrom, dateTo, currentUser, subTab]
  );

  const packageWiseRevenue = useMemo(
    () => StorageService.getPackageWiseRevenue({ dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }),
    [dateFrom, dateTo, currentUser, subTab]
  );

  const monthlyRevenue = useMemo(
    () => StorageService.getMonthlyRevenueReport({ dateFrom: dateFrom || undefined, dateTo: dateTo || undefined }),
    [dateFrom, dateTo, currentUser, subTab]
  );

  const vendorLedger = useMemo(() => StorageService.getVendorPaymentReport(currentUser), [currentUser, subTab]);

  const normalTxAll = useMemo(() => StorageService.getNormalUserTransactions(), [currentUser, subTab, normalTxFilter, searchQuery, billingSavedBanner]);
  const normalStats = useMemo(() => StorageService.getNormalUserBillingStats(), [currentUser, subTab, normalTxFilter, searchQuery, billingSavedBanner]);

  const filteredNormalTx: NormalUserTransaction[] = normalTxAll
    .filter((tx) => (normalTxFilter === 'all' ? true : tx.payment_status === normalTxFilter))
    .filter((tx) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return (
        tx.user_name.toLowerCase().includes(q) ||
        tx.user_email.toLowerCase().includes(q) ||
        tx.template_title.toLowerCase().includes(q) ||
        (tx.receipt_number || tx.transaction_number || '').toLowerCase().includes(q) ||
        (tx.transaction_reference || '').toLowerCase().includes(q)
      );
    });

  const handleSaveNormalBillingQuick = () => {
    if (!canWrite) return;
    const settings = StorageService.getSettings();
    StorageService.saveSettings(
      {
        ...settings,
        normal_user_billing: {
          ...normalBillingDraft,
          per_transaction_fee_pkr: Math.max(0, Number(normalBillingDraft.per_transaction_fee_pkr) || 0),
        },
        updated_at: new Date().toISOString(),
      },
      currentUser
    );
    setBillingSavedBanner(true);
    onRefreshAll();
    setTimeout(() => setBillingSavedBanner(false), 3000);
  };

  const handleNormalTxAction = (tx: NormalUserTransaction, status: NormalTransactionStatus) => {
    if (!canWrite) return;
    StorageService.updateNormalTransactionStatus(
      tx.id,
      status,
      currentUser.full_name,
      status === 'Paid' ? 'Approved & Print Unlocked by Admin' : 'Rejected by Admin'
    );
    onRefreshAll();
  };

  const filteredLedger = financeReport.payments
    .filter((p) => (statusFilter === 'all' ? true : p.payment_status === statusFilter))
    .filter((p) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.trim().toLowerCase();
      return (
        p.vendor_name.toLowerCase().includes(q) ||
        (p.vendor_code || '').toLowerCase().includes(q) ||
        p.package_name.toLowerCase().includes(q) ||
        (p.transaction_reference || '').toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });

  const receiptData = receiptPaymentId ? StorageService.getPaymentReceiptData(receiptPaymentId) : null;

  const triggerDownload = (csv: string, filename: string) => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const openConfirmModal = (p: PaymentRecord) => {
    setPaymentToConfirm(p);
    setConfirmStatus(p.payment_status === 'Paid' ? 'Paid' : 'Paid');
    setConfirmPaid(p.payment_status === 'Paid' ? p.paid_amount : p.final_amount);
    setConfirmMethod(p.payment_method || 'Bank Transfer');
    setConfirmRef(p.transaction_reference || '');
    setConfirmDate(p.payment_date || todayIsoDate());
    setConfirmNotes(p.admin_notes || '');
  };

  const handleConfirmPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentToConfirm || !canWrite) return;
    StorageService.updatePaymentRecord(
      paymentToConfirm.id,
      {
        paid_amount: confirmPaid,
        payment_method: confirmMethod,
        transaction_reference: confirmRef.trim() || undefined,
        payment_date: confirmDate,
        payment_status: confirmStatus,
        admin_notes: confirmNotes.trim() || undefined,
      },
      currentUser.full_name
    );
    setPaymentToConfirm(null);
    onRefreshAll();
  };

  return (
    <div className="space-y-5">
      {/* Summary Strip + Export Controls */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400">{isUrdu ? 'کل بلنگ' : 'Total Billed'}</div>
          <div className="text-lg font-bold text-white font-mono tabular-nums mt-0.5">
            {formatPricePkr(financeReport.billed)}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400">{isUrdu ? 'موصول شدہ رقم' : 'Collected Revenue'}</div>
          <div className="text-lg font-bold text-emerald-400 font-mono tabular-nums mt-0.5">
            {formatPricePkr(financeReport.paid)}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400">{isUrdu ? 'واجب الادا بقایا' : 'Outstanding Balance'}</div>
          <div className="text-lg font-bold text-rose-400 font-mono tabular-nums mt-0.5">
            {formatPricePkr(financeReport.remaining)}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400">{isUrdu ? 'مجموعی رعایت' : 'Total Discounts'}</div>
          <div className="text-lg font-bold text-amber-300 font-mono tabular-nums mt-0.5">
            {formatPricePkr(financeReport.discount)}
          </div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400">{isUrdu ? 'ریفنڈ شدہ' : 'Refunded'}</div>
          <div className="text-lg font-bold text-slate-300 font-mono tabular-nums mt-0.5">
            {formatPricePkr(financeReport.refunded)}
          </div>
        </div>
      </div>

      {/* Subtabs + Date Filters + CSV Exports */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
            {(
              [
                { id: 'ledger', label: isUrdu ? 'وینڈر ادائیگی کھاتہ' : 'Vendor Payments', icon: CreditCard },
                { id: 'normal_transactions', label: isUrdu ? `نارمل یوزر پرنٹس (${normalTxAll.length})` : `Normal User Print Txns (${normalTxAll.length})`, icon: Printer },
                { id: 'packages', label: isUrdu ? 'پیکج وار آمدنی' : 'Package-Wise Revenue', icon: Package },
                { id: 'monthly', label: isUrdu ? 'ماہانہ آمدنی رپورٹ' : 'Monthly Revenue', icon: TrendingUp },
                { id: 'vendor_ledger', label: isUrdu ? 'وینڈر کھاتہ' : 'Vendor Ledger', icon: Users },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id)}
                  className={`px-3 py-1.5 rounded-lg font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    subTab === t.id
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'text-slate-400 hover:text-white bg-slate-950/60 border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {subTab === 'normal_transactions' ? (
              <button
                type="button"
                onClick={() =>
                  triggerDownload(
                    StorageService.exportNormalTransactionsCSV(currentUser),
                    `MAE_Normal_User_Transactions_${todayIsoDate()}.csv`
                  )
                }
                className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'نارمل ٹرانزیکشن CSV' : 'Normal Txns CSV'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(StorageService.exportPaymentsCSV(currentUser), `MAE_Payments_${todayIsoDate()}.csv`)
                  }
                  className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'ادائیگی CSV' : 'Payments CSV'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(
                      StorageService.exportFinanceSummaryCSV(currentUser),
                      `MAE_Finance_Summary_${todayIsoDate()}.csv`
                    )
                  }
                  className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'مالیاتی خلاصہ CSV' : 'Finance Summary CSV'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Date Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? 'وینڈر، کوڈ، پیکج یا ریفرنس تلاش...' : 'Search vendor, code, package, ref...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1.5 pl-8 pr-3 text-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | PaymentStatus)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
          >
            <option value="all">{isUrdu ? 'تمام ادائیگی اسٹیٹس' : 'All Statuses'}</option>
            <option value="Pending">Pending</option>
            <option value="Partial">Partial</option>
            <option value="Paid">Paid</option>
            <option value="Refunded">Refunded</option>
          </select>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
              aria-label="Date From"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
              aria-label="Date To"
            />
            {(dateFrom || dateTo || statusFilter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white shrink-0"
              >
                {isUrdu ? 'صاف' : 'Reset'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* SUBTAB 1: PAYMENTS LEDGER */}
      {subTab === 'ledger' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">{isUrdu ? 'وینڈر و پیکج' : 'Vendor & Package'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'رقم / رعایت' : 'Billing (PKR)'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'ادائیگی و بقایا' : 'Paid / Balance'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'طریقہ و حوالہ' : 'Method & Ref'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'حیثیت' : 'Status'}</th>
                  <th className="py-3 px-4 text-end">{isUrdu ? 'اختیارات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filteredLedger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      {isUrdu ? 'فلٹر کے مطابق کوئی ادائیگی نہیں ملی۔' : 'No payments match the active filters.'}
                    </td>
                  </tr>
                ) : (
                  filteredLedger.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenVendorProfile(p.vendor_id)}
                          className="font-semibold text-white hover:text-amber-300 text-start"
                        >
                          {p.vendor_name}
                        </button>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {p.vendor_code || 'V-N/A'} · {p.package_name}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[11px]">
                        <div className="text-slate-200">{formatPricePkr(p.final_amount)}</div>
                        {p.discount_amount > 0 && (
                          <div className="text-amber-300">Disc: {formatPricePkr(p.discount_amount)}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[11px]">
                        <div className="text-emerald-400 font-bold">{formatPricePkr(p.paid_amount)}</div>
                        <div className={p.remaining_amount > 0 ? 'text-rose-400' : 'text-slate-500'}>
                          Rem: {formatPricePkr(p.remaining_amount)}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[11px] font-mono">
                        <div className="text-slate-300">{p.payment_method}</div>
                        <div className="text-slate-500">
                          {p.transaction_reference || 'No Ref'} · {p.payment_date || p.created_at.slice(0, 10)}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono uppercase text-[11px] font-bold">
                        <span
                          className={
                            p.payment_status === 'Paid'
                              ? 'text-emerald-400'
                              : p.payment_status === 'Partial'
                              ? 'text-amber-300'
                              : p.payment_status === 'Refunded'
                              ? 'text-slate-400'
                              : 'text-rose-400'
                          }
                        >
                          {p.payment_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReceiptPaymentId(p.id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 inline-flex items-center gap-1"
                          >
                            <Receipt className="w-3 h-3" />
                            <span>{isUrdu ? 'رسید' : 'Receipt'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={!canWrite}
                            onClick={() => openConfirmModal(p)}
                            className="px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 disabled:opacity-40 text-amber-300 border border-amber-500/30 font-semibold"
                          >
                            {isUrdu ? 'تصدیق / ترمیم' : 'Confirm'}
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
      )}

      {/* SUBTAB 1B: NORMAL USER PAY-PER-TRANSACTION PRINT PAYMENTS */}
      {subTab === 'normal_transactions' && (
        <div className="space-y-4">
          {/* Normal User KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu ? 'کل ٹرانزیکشنز' : 'Total Transactions'}
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                {normalStats.totalTransactions}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu ? 'ادائیگی مکمل (پرنٹ اَن لاک)' : 'Paid / Print Unlocked'}
              </div>
              <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
                {normalStats.paidCount}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu ? 'زیرِ تصدیق' : 'Pending Approval'}
              </div>
              <div className="text-lg font-bold text-amber-700 dark:text-amber-300 font-mono tabular-nums mt-0.5">
                {normalStats.pendingCount}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu ? 'نارمل یوزر آمدنی' : 'Collected Revenue'}
              </div>
              <div className="text-lg font-bold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums mt-0.5">
                {formatPricePkr(normalStats.totalCollectedPkr)}
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu ? 'کل پرنٹس' : 'Total Prints Used'}
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-0.5">
                {normalStats.totalPrintsCount}
              </div>
            </div>
          </div>

          {/* Inline Fee & Approval Mode Bar */}
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUrdu ? 'فی ٹرانزیکشن فیس (PKR)' : 'Per-Transaction Print Fee (PKR)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={normalBillingDraft.per_transaction_fee_pkr}
                  onChange={(e) =>
                    setNormalBillingDraft({
                      ...normalBillingDraft,
                      per_transaction_fee_pkr: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-36 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 font-mono text-slate-900 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer mt-4 lg:mt-0">
                <input
                  type="checkbox"
                  checked={Boolean(normalBillingDraft.require_admin_confirmation)}
                  onChange={(e) =>
                    setNormalBillingDraft({
                      ...normalBillingDraft,
                      require_admin_confirmation: e.target.checked,
                    })
                  }
                />
                <span className="text-slate-800 dark:text-slate-200 font-medium">
                  {isUrdu
                    ? 'پرنٹ اَن لاک سے پہلے ایڈمن کی تصدیق لازمی ہو'
                    : 'Require Admin Confirmation before unlocking Print'}
                </span>
              </label>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {(['all', 'Pending', 'Paid', 'Rejected'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setNormalTxFilter(st)}
                  className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                    normalTxFilter === st
                      ? 'bg-emerald-700 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {st === 'all' ? (isUrdu ? 'تمام' : 'All') : st}
                </button>
              ))}
              <button
                type="button"
                disabled={!canWrite}
                onClick={handleSaveNormalBillingQuick}
                className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold"
              >
                {billingSavedBanner
                  ? isUrdu
                    ? 'محفوظ ہو گیا ✓'
                    : 'Saved ✓'
                  : isUrdu
                  ? 'فیس محفوظ کریں'
                  : 'Save Fee'}
              </button>
            </div>
          </div>

          {/* Normal Transactions Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 font-mono text-[11px] border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-3 px-4">{isUrdu ? 'رسید و تاریخ' : 'Receipt & Date'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'نارمل یوزر' : 'Normal User'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'دستاویز / ٹیمپلیٹ' : 'Document / Template'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'فیس و حوالہ' : 'Fee & Ref'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'پرنٹ اسٹیٹس' : 'Print Unlock'}</th>
                    <th className="py-3 px-4 text-end">{isUrdu ? 'کارروائی' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
                  {filteredNormalTx.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">
                        {isUrdu
                          ? 'ابھی تک کسی نارمل یوزر نے پرنٹ ٹرانزیکشن جمع نہیں کروائی۔'
                          : 'No Normal User per-transaction print payments recorded yet.'}
                      </td>
                    </tr>
                  ) : (
                    filteredNormalTx.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4 font-mono">
                          <div className="font-bold text-slate-900 dark:text-white">{tx.receipt_number || tx.transaction_number}</div>
                          <div className="text-[10px] text-slate-500">{tx.created_at.slice(0, 10)}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900 dark:text-white">{tx.user_name}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {tx.user_email} {tx.user_mobile ? `· ${tx.user_mobile}` : ''}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900 dark:text-white">
                            {isUrdu ? tx.template_title_ur : tx.template_title}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500">
                            {tx.category_name || tx.category_id} · Prints: {tx.print_count}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400">
                            {formatPricePkr(tx.amount_pkr)}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {tx.payment_method} · {tx.transaction_reference || 'No Ref'}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {tx.payment_status === 'Paid' && tx.print_unlocked ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                              <Unlock className="w-3 h-3" />
                              PAID · UNLOCKED
                            </span>
                          ) : tx.payment_status === 'Rejected' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[10px] font-bold">
                              <Lock className="w-3 h-3" />
                              REJECTED
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[10px] font-bold">
                              <Lock className="w-3 h-3" />
                              PENDING · LOCKED
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="inline-flex items-center gap-1.5">
                            {tx.payment_status !== 'Paid' && (
                              <button
                                type="button"
                                disabled={!canWrite}
                                onClick={() => handleNormalTxAction(tx, 'Paid')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-semibold"
                              >
                                {isUrdu ? 'تصدیق و پرنٹ کھولیں' : 'Approve & Unlock'}
                              </button>
                            )}
                            {tx.payment_status !== 'Rejected' && (
                              <button
                                type="button"
                                disabled={!canWrite}
                                onClick={() => handleNormalTxAction(tx, 'Rejected')}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-semibold"
                              >
                                {isUrdu ? 'مسترد / لاک' : 'Reject'}
                              </button>
                            )}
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
      )}

      {/* SUBTAB 2: PACKAGE-WISE REVENUE */}
      {subTab === 'packages' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">{isUrdu ? 'پیکج' : 'Package'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'سبسکرپشنز' : 'Subscriptions'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'بل شدہ رقم' : 'Billed'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'رعایت' : 'Discount'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'وصول شدہ' : 'Collected'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'بقایا' : 'Outstanding'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                {packageWiseRevenue.map((r) => (
                  <tr key={r.packageId} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-sans">
                      <div className="font-semibold text-white">{r.packageName}</div>
                      <div className="text-[11px] text-amber-300">{r.packageNameUr}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-200">
                      {r.subscriptionsCount} ({r.paidCount} paid / {r.pendingCount} due)
                    </td>
                    <td className="py-3 px-4 text-slate-200">{formatPricePkr(r.billedAmount)}</td>
                    <td className="py-3 px-4 text-amber-300">{formatPricePkr(r.discountAmount)}</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">{formatPricePkr(r.collectedAmount)}</td>
                    <td className="py-3 px-4 text-rose-400">{formatPricePkr(r.remainingAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 3: MONTHLY REVENUE */}
      {subTab === 'monthly' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">{isUrdu ? 'مہینہ' : 'Month'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'ٹرانزیکشنز' : 'Transactions'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'بل شدہ' : 'Billed'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'رعایت' : 'Discount'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'موصول شدہ' : 'Collected'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'بقایا' : 'Remaining'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                {monthlyRevenue.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 font-sans">
                      {isUrdu ? 'کوئی ماہانہ ریکارڈ دستیاب نہیں۔' : 'No monthly revenue data for this range.'}
                    </td>
                  </tr>
                ) : (
                  monthlyRevenue.map((m) => (
                    <tr key={m.month} className="hover:bg-slate-800/40">
                      <td className="py-3 px-4 font-bold text-white">{m.month}</td>
                      <td className="py-3 px-4 text-slate-300">{m.transactions}</td>
                      <td className="py-3 px-4 text-slate-200">{formatPricePkr(m.billedAmount)}</td>
                      <td className="py-3 px-4 text-amber-300">{formatPricePkr(m.discountAmount)}</td>
                      <td className="py-3 px-4 text-emerald-400 font-bold">{formatPricePkr(m.collectedAmount)}</td>
                      <td className="py-3 px-4 text-rose-400">{formatPricePkr(m.remainingAmount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBTAB 4: VENDOR FINANCIAL LEDGER */}
      {subTab === 'vendor_ledger' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">{isUrdu ? 'وینڈر' : 'Vendor'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'موجودہ پیکج' : 'Current Package'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'سبسکرپشنز' : 'History'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'کل بلنگ' : 'Total Billed'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'کل ادا شدہ' : 'Total Paid'}</th>
                  <th className="py-3 px-4">{isUrdu ? 'بقایا' : 'Remaining'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-mono tabular-nums">
                {vendorLedger.map((v) => (
                  <tr key={v.vendorId} className="hover:bg-slate-800/40">
                    <td className="py-3 px-4 font-sans">
                      <button
                        type="button"
                        onClick={() => onOpenVendorProfile(v.vendorId)}
                        className="font-semibold text-white hover:text-amber-300 text-start"
                      >
                        {v.vendorName}
                      </button>
                      <div className="text-[11px] font-mono text-slate-400">
                        {v.vendorCode} · {v.businessName}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-300">
                      <div>{v.packageName}</div>
                      <div className="text-[10px] font-mono text-slate-500">Exp: {v.expiryDate}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{v.subscriptionsCount}</td>
                    <td className="py-3 px-4 text-slate-200">{formatPricePkr(v.totalFinal)}</td>
                    <td className="py-3 px-4 text-emerald-400 font-bold">{formatPricePkr(v.totalPaid)}</td>
                    <td className="py-3 px-4 text-rose-400">{formatPricePkr(v.totalRemaining)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CONFIRM / UPDATE PAYMENT MODAL */}
      {paymentToConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'ادائیگی کی تصدیق و اندراج' : 'Confirm / Update Payment'}
              </h3>
              <button type="button" onClick={() => setPaymentToConfirm(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmPaymentSubmit} className="p-5 space-y-3 text-xs">
              <div className="text-slate-300 font-mono text-[11px]">
                {paymentToConfirm.vendor_name} · {paymentToConfirm.package_name} · Bill:{' '}
                <strong className="text-white">{formatPricePkr(paymentToConfirm.final_amount)}</strong>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Payment Status</label>
                  <select
                    value={confirmStatus}
                    onChange={(e) => {
                      const s = e.target.value as PaymentStatus;
                      setConfirmStatus(s);
                      if (s === 'Paid') setConfirmPaid(paymentToConfirm.final_amount);
                      if (s === 'Pending') setConfirmPaid(0);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                  >
                    <option value="Paid">Paid (Full)</option>
                    <option value="Partial">Partial</option>
                    <option value="Pending">Pending</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Paid Amount (PKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={confirmPaid}
                    onChange={(e) => setConfirmPaid(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Method</label>
                  <select
                    value={confirmMethod}
                    onChange={(e) => setConfirmMethod(e.target.value as PaymentMethod)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="JazzCash">JazzCash</option>
                    <option value="Easypaisa">Easypaisa</option>
                    <option value="Online">Online</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Payment Date</label>
                  <input
                    type="date"
                    value={confirmDate}
                    onChange={(e) => setConfirmDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Transaction Reference</label>
                <input
                  type="text"
                  value={confirmRef}
                  onChange={(e) => setConfirmRef(e.target.value)}
                  placeholder="Slip / IBFT / Receipt Ref"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Admin Notes</label>
                <input
                  type="text"
                  value={confirmNotes}
                  onChange={(e) => setConfirmNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setPaymentToConfirm(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm Payment</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print-modal-root">
          <div className="bg-white text-slate-900 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl print-modal-shell">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between gap-2 no-print">
              <span className="text-xs font-mono font-bold truncate">PAYMENT RECEIPT · {receiptData.receiptNumber}</span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={(() => {
                    const digits = (receiptData.vendor?.mobile || '').replace(/[^\d]/g, '');
                    const phone = digits
                      ? digits.startsWith('0')
                        ? `92${digits.slice(1)}`
                        : digits.startsWith('92')
                        ? digits
                        : `92${digits}`
                      : '';
                    const msg = [
                      `*DEED WRITER · Payment Receipt*`,
                      `Receipt #: ${receiptData.receiptNumber}`,
                      `Vendor: ${receiptData.payment.vendor_name} (${receiptData.payment.vendor_code || ''})`,
                      `Package: ${receiptData.payment.package_name}`,
                      `Total Payable: ${formatPricePkr(receiptData.payment.final_amount)}`,
                      `Paid (${receiptData.payment.payment_method}): ${formatPricePkr(receiptData.payment.paid_amount)}`,
                      `Balance Remaining: ${formatPricePkr(receiptData.payment.remaining_amount)}`,
                      `Status: ${receiptData.payment.payment_status.toUpperCase()}`,
                      `Date: ${receiptData.payment.payment_date || receiptData.payment.created_at.slice(0, 10)}`,
                      `— ${receiptData.settings.general?.company_name_en || 'Mujahid Ayub Enterprises'}`,
                    ].join('\n');
                    return phone
                      ? `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`
                      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
                  })()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'واٹس ایپ رسید' : 'WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پرنٹ رسید' : 'Print Receipt'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptPaymentId(null)}
                  className="text-slate-300 hover:text-white"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs printable-document" dir="ltr">
              <div className="border-b border-slate-300 pb-3 flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold font-serif">
                    {receiptData.settings.portal_name} | {receiptData.settings.portal_name_ur}
                  </h3>
                  <div className="text-[11px] text-slate-600">
                    {receiptData.settings.general?.company_name_en || 'Mujahid Ayub Enterprises'}
                    {receiptData.settings.contact_phone ? ` · ${receiptData.settings.contact_phone}` : ''}
                  </div>
                </div>
                <div className="text-end font-mono tabular-nums">
                  <div className="font-bold">{receiptData.receiptNumber}</div>
                  <div className="text-[11px] text-slate-600">
                    {receiptData.payment.payment_date || receiptData.payment.created_at.slice(0, 10)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <div className="text-slate-500 uppercase font-mono">Received From</div>
                  <div className="font-bold text-slate-900">{receiptData.payment.vendor_name}</div>
                  <div>{receiptData.vendor?.business_name || ''}</div>
                  <div className="font-mono">{receiptData.payment.vendor_code}</div>
                </div>
                <div>
                  <div className="text-slate-500 uppercase font-mono">Subscription</div>
                  <div className="font-bold text-slate-900">{receiptData.payment.package_name}</div>
                  {receiptData.subscription && (
                    <div className="font-mono">
                      {receiptData.subscription.start_date} to {receiptData.subscription.end_date}
                    </div>
                  )}
                </div>
              </div>

              <table className="w-full border border-slate-300 font-mono text-[11px] tabular-nums">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 text-slate-600">Original Package Fee</td>
                    <td className="p-2 text-end">{formatPricePkr(receiptData.payment.original_price)}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 text-slate-600">Discount</td>
                    <td className="p-2 text-end">- {formatPricePkr(receiptData.payment.discount_amount)}</td>
                  </tr>
                  <tr className="border-b border-slate-200 font-bold bg-slate-50">
                    <td className="p-2">Final Payable</td>
                    <td className="p-2 text-end">{formatPricePkr(receiptData.payment.final_amount)}</td>
                  </tr>
                  <tr className="border-b border-slate-200 font-bold text-emerald-700">
                    <td className="p-2">Paid Amount ({receiptData.payment.payment_method})</td>
                    <td className="p-2 text-end">{formatPricePkr(receiptData.payment.paid_amount)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-slate-600">Balance Remaining</td>
                    <td className="p-2 text-end font-bold">{formatPricePkr(receiptData.payment.remaining_amount)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-600">
                <span>Status: {receiptData.payment.payment_status.toUpperCase()}</span>
                <span>Confirmed By: {receiptData.payment.confirmed_by || 'Pending Confirmation'}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
