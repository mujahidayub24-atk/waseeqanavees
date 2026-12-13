import React, { useCallback, useEffect, useState } from 'react';
import {
  Banknote,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Power,
  Printer,
  QrCode,
  RefreshCw,
  ScanLine,
  XCircle,
} from 'lucide-react';
import { PortalSettings, User } from '../../types';
import { authorizedFetch } from '../../services/apiAuth';
import { QrPrintPortal } from './QrPrintPortal';
import { DocumentScannerModal } from './DocumentScannerModal';

interface QrDashboardMetrics {
  totalJobs: number;
  pendingJobs?: number;
  queuedCount?: number;
  completedJobs?: number;
  printedCount?: number;
  failedJobs?: number;
  failedCount?: number;
  todayRevenuePkr: number;
  totalRevenuePkr: number;
  agentOnline?: boolean;
}

interface QrHistoryRow {
  id: string;
  shopCode: string;
  token: string;
  customerName: string;
  fileName: string;
  paperSize: string;
  colorMode: string;
  duplex: string;
  copies: number;
  pageCountEstimate: number;
  estimatedCostPkr: number;
  paymentMethod: string;
  paymentStatus: string;
  paymentReference?: string;
  status: string;
  createdAtMs: number;
  completedAtMs?: number;
  filePurged?: boolean;
}

interface AdminShopSummary {
  shopCode: string;
  shopName: string;
  isActive: boolean;
  qrVersion: string;
  ownerEmail: string | null;
  ownerVendorCode: string | null;
  printerName: string;
  agentOnline: boolean;
  activeQueueCount: number;
  metrics: {
    totalJobs: number;
    pendingJobs: number;
    completedJobs: number;
    failedJobs: number;
    todayRevenuePkr: number;
    totalRevenuePkr: number;
  };
}

interface QrPrintDashboardPanelProps {
  mode: 'admin' | 'vendor';
  currentUser: User;
  settings: PortalSettings;
  lang: 'ur' | 'en';
}

export const QrPrintDashboardPanel: React.FC<QrPrintDashboardPanelProps> = ({
  mode,
  currentUser,
  settings,
  lang,
}) => {
  const isUrdu = lang === 'ur';
  const defaultVendorShop = (currentUser.vendor_code || 'V001').toUpperCase();
  const [selectedShopCode, setSelectedShopCode] = useState<string>(
    mode === 'vendor' ? defaultVendorShop : 'MAE-COUNTER-01'
  );
  const [subView, setSubView] = useState<'overview' | 'studio'>('overview');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [metrics, setMetrics] = useState<QrDashboardMetrics>({
    totalJobs: 0,
    pendingJobs: 0,
    completedJobs: 0,
    failedJobs: 0,
    todayRevenuePkr: 0,
    totalRevenuePkr: 0,
  });
  const [historyRows, setHistoryRows] = useState<QrHistoryRow[]>([]);
  const [adminShops, setAdminShops] = useState<AdminShopSummary[]>([]);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      if (mode === 'admin') {
        const res = await authorizedFetch('/api/qr-print/admin/overview');
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error || 'Could not load QR Printing admin overview.');
        }
        const data = (await res.json()) as {
          summary: QrDashboardMetrics;
          shops: AdminShopSummary[];
          recentHistory: QrHistoryRow[];
        };
        setMetrics(data.summary);
        setAdminShops(data.shops || []);
        setHistoryRows(data.recentHistory || []);
      } else {
        const res = await authorizedFetch(
          `/api/qr-print/jobs?shopCode=${encodeURIComponent(defaultVendorShop)}`
        );
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error || 'Could not load your counter QR Printing stats.');
        }
        const data = (await res.json()) as {
          history?: QrHistoryRow[];
          stats?: QrDashboardMetrics;
        };
        if (data.stats) {
          setMetrics({
            totalJobs: data.stats.totalJobs || 0,
            pendingJobs: data.stats.queuedCount || 0,
            completedJobs: data.stats.printedCount || 0,
            failedJobs: data.stats.failedCount || 0,
            todayRevenuePkr: data.stats.todayRevenuePkr || 0,
            totalRevenuePkr: data.stats.totalRevenuePkr || 0,
            agentOnline: data.stats.agentOnline,
          });
        }
        setHistoryRows(data.history || []);
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Failed to load QR Printing data.');
    } finally {
      setLoading(false);
    }
  }, [mode, defaultVendorShop]);

  useEffect(() => {
    void loadDashboardData();
  }, [loadDashboardData]);

  const handleToggleCounterActive = async (code: string, nextActive: boolean) => {
    try {
      const res = await authorizedFetch(
        `/api/qr-print/shops/${encodeURIComponent(code)}/toggle-active`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isActive: nextActive }),
        }
      );
      if (res.ok) {
        await loadDashboardData();
      }
    } catch {
      // ignore
    }
  };

  const handleRegenerateCounterQr = async (code: string) => {
    try {
      const res = await authorizedFetch(
        `/api/qr-print/shops/${encodeURIComponent(code)}/regenerate-qr`,
        { method: 'POST' }
      );
      if (res.ok) {
        await loadDashboardData();
      }
    } catch {
      // ignore
    }
  };

  const handleExportCsvReport = () => {
    const headers = [
      'Date',
      'ShopCode',
      'Token',
      'Customer',
      'FileName',
      'PaperSize',
      'ColorMode',
      'Sides',
      'Copies',
      'Pages',
      'Amount_PKR',
      'PaymentMethod',
      'PaymentStatus',
      'JobStatus',
    ];
    const escapeCell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = historyRows.map((r) => [
      new Date(r.createdAtMs).toISOString().slice(0, 19).replace('T', ' '),
      r.shopCode,
      r.token,
      r.customerName,
      r.fileName,
      r.paperSize,
      r.colorMode,
      r.duplex,
      r.copies,
      r.pageCountEstimate,
      r.estimatedCostPkr,
      r.paymentMethod,
      r.paymentStatus,
      r.status,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QR-Printing-Report-${mode === 'vendor' ? defaultVendorShop : 'ALL'}-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <span>
              {mode === 'admin'
                ? isUrdu
                  ? 'کیو آر پرنٹنگ کنٹرول سینٹر (تمام کاؤنٹرز)'
                  : 'QR Printing Control Center (All Counters)'
                : isUrdu
                ? `میرا کیو آر پرنٹنگ کاؤنٹر (${defaultVendorShop})`
                : `My QR Printing Counter (${defaultVendorShop})`}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {mode === 'admin'
              ? isUrdu
                ? 'تمام وینڈرز کے QR کوڈز فعال/بند کریں، پرنٹ ریونیو دیکھیں اور رپورٹس ڈاؤن لوڈ کریں۔'
                : 'Manage all vendor QR counters, revenue KPIs, payment records, and CSV reports.'
              : isUrdu
              ? 'صرف آپ کے کاؤنٹر کی پرنٹ جابز، ریٹ کارڈ، QR کوڈ اور آمدن کا مکمل ریکارڈ۔'
              : 'Isolated counter queue, rate card, unique QR code, printer agent, and revenue history.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setSubView('overview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                subView === 'overview'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isUrdu ? 'رپورٹس و خلاصہ' : 'Overview & Reports'}
            </button>
            <button
              type="button"
              onClick={() => setSubView('studio')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                subView === 'studio'
                  ? 'bg-emerald-700 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {isUrdu ? 'لائیو کاؤنٹر، QR و ریٹ کارڈ' : 'Live Queue, QR & Rate Card'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <ScanLine className="w-4 h-4" />
            <span>{isUrdu ? 'اسمارٹ اسکینر' : 'Smart Scanner'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsvReport}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{isUrdu ? 'CSV رپورٹ' : 'Export CSV'}</span>
          </button>

          <button
            type="button"
            onClick={() => void loadDashboardData()}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isUrdu ? 'تازہ کریں' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-semibold">
          {errorMsg}
        </div>
      )}

      {subView === 'overview' ? (
        <div className="space-y-5">
          {/* 5 Core KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              {
                label: isUrdu ? 'کل پرنٹ جابز' : 'Total Print Jobs',
                val: String(metrics.totalJobs || 0),
                icon: Printer,
                tone: 'text-slate-900 dark:text-white',
              },
              {
                label: isUrdu ? 'زیرِ التواء جابز' : 'Pending Jobs',
                val: String(metrics.pendingJobs || 0),
                icon: Clock,
                tone: 'text-amber-700 dark:text-amber-400',
              },
              {
                label: isUrdu ? 'مکمل جابز' : 'Completed Jobs',
                val: String(metrics.completedJobs || 0),
                icon: CheckCircle2,
                tone: 'text-emerald-700 dark:text-emerald-400',
              },
              {
                label: isUrdu ? 'ناکام جابز' : 'Failed Jobs',
                val: String(metrics.failedJobs || 0),
                icon: XCircle,
                tone: 'text-rose-700 dark:text-rose-400',
              },
              {
                label: isUrdu ? 'آج کی پرنٹ آمدن' : "Today's Revenue",
                val: `PKR ${(metrics.todayRevenuePkr || 0).toLocaleString()}`,
                icon: Banknote,
                tone: 'text-emerald-700 dark:text-emerald-400',
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{kpi.label}</span>
                    <Icon className="w-4 h-4 opacity-75" />
                  </div>
                  <div dir="ltr" className={`text-xl font-extrabold font-mono tabular-nums ${kpi.tone}`}>
                    {kpi.val}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Admin Multi-Counter Table */}
          {mode === 'admin' && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'رجسٹرڈ پرنٹنگ کاؤنٹرز و QR کنٹرول' : 'Registered Printing Counters & QR Controls'}
                </div>
                <span className="text-xs font-mono text-slate-500 tabular-nums">
                  {adminShops.length} {isUrdu ? 'کاؤنٹرز' : 'Counters'}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'کاؤنٹر' : 'Counter'}</th>
                      <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'پرنٹر / ایجنٹ' : 'Printer / Agent'}</th>
                      <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'جابز' : 'Jobs'}</th>
                      <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'آج / کل آمدن' : 'Today / Total'}</th>
                      <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'QR اسٹیٹس' : 'QR Status'}</th>
                      <th className="px-3.5 py-2.5 text-end font-bold">{isUrdu ? 'ایکشن' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {adminShops.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                          {isUrdu
                            ? 'ابھی تک کوئی پرنٹنگ کاؤنٹر استعمال نہیں ہوا۔'
                            : 'No active QR printing counters recorded yet.'}
                        </td>
                      </tr>
                    ) : (
                      adminShops.map((shop) => (
                        <tr key={shop.shopCode} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          <td className="px-3.5 py-2.5">
                            <div className="font-bold text-slate-900 dark:text-white">{shop.shopName}</div>
                            <div dir="ltr" className="font-mono text-[11px] text-slate-500">
                              {shop.shopCode} {shop.ownerEmail ? `· ${shop.ownerEmail}` : ''}
                            </div>
                          </td>
                          <td className="px-3.5 py-2.5">
                            <div className="font-medium text-slate-800 dark:text-slate-200">{shop.printerName}</div>
                            <div className={`text-[11px] font-semibold ${shop.agentOnline ? 'text-emerald-600' : 'text-slate-400'}`}>
                              {shop.agentOnline ? 'Agent Online' : 'Manual / Offline'}
                            </div>
                          </td>
                          <td dir="ltr" className="px-3.5 py-2.5 font-mono tabular-nums">
                            {shop.metrics.totalJobs} ({shop.metrics.pendingJobs} pending)
                          </td>
                          <td dir="ltr" className="px-3.5 py-2.5 font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                            PKR {shop.metrics.todayRevenuePkr.toLocaleString()} / {shop.metrics.totalRevenuePkr.toLocaleString()}
                          </td>
                          <td className="px-3.5 py-2.5">
                            <span
                              className={`text-xs font-bold ${
                                shop.isActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {shop.isActive ? (isUrdu ? 'فعال' : 'Active') : isUrdu ? 'بند' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-3.5 py-2.5 text-end">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedShopCode(shop.shopCode);
                                  setSubView('studio');
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                              >
                                {isUrdu ? 'کھولیں' : 'Manage'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleToggleCounterActive(shop.shopCode, !shop.isActive)}
                                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                title={shop.isActive ? 'Deactivate QR' : 'Activate QR'}
                              >
                                <Power className="w-3 h-3" />
                                <span>{shop.isActive ? (isUrdu ? 'بند' : 'Pause') : isUrdu ? 'چلائیں' : 'Enable'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleRegenerateCounterQr(shop.shopCode)}
                                className="px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 text-[11px] font-semibold cursor-pointer"
                                title="Regenerate QR version"
                              >
                                {isUrdu ? 'نیا QR' : 'Regen'}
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

          {/* Job History & Payment Records Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'پرنٹ جاب ہسٹری اور ادائیگی ریکارڈز' : 'Print Job History & Payment Records'}
              </div>
              <button
                type="button"
                onClick={handleExportCsvReport}
                className="text-xs font-bold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'مکمل رپورٹ ڈاؤن لوڈ' : 'Download CSV'}</span>
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-start">
                <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-3.5 py-2.5 text-start font-bold">Token / Shop</th>
                    <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'گاہک و فائل' : 'Customer & File'}</th>
                    <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'سیٹنگز' : 'Specs'}</th>
                    <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'ادائیگی' : 'Payment'}</th>
                    <th className="px-3.5 py-2.5 text-start font-bold">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                    <th className="px-3.5 py-2.5 text-end font-bold">{isUrdu ? 'رقم (PKR)' : 'Amount'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {historyRows.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        {isUrdu
                          ? 'ابھی تک کوئی پرنٹ جاب ریکارڈ نہیں ہوئی۔'
                          : 'No QR printing jobs recorded yet.'}
                      </td>
                    </tr>
                  ) : (
                    historyRows.slice(0, 40).map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td dir="ltr" className="px-3.5 py-2.5 font-mono">
                          <div className="font-bold text-emerald-700 dark:text-emerald-400">{row.token}</div>
                          <div className="text-[10px] text-slate-500">{row.shopCode}</div>
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="font-semibold text-slate-900 dark:text-white truncate max-w-[200px]">
                            {row.fileName}
                          </div>
                          <div className="text-[11px] text-slate-500">{row.customerName}</div>
                        </td>
                        <td dir="ltr" className="px-3.5 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 tabular-nums">
                          {row.paperSize} · {row.colorMode.toUpperCase()} · {row.copies}x · {row.pageCountEstimate}p
                        </td>
                        <td className="px-3.5 py-2.5 text-[11px]">
                          <div className="font-semibold uppercase">{row.paymentMethod}</div>
                          <div className="text-slate-500">{row.paymentStatus}</div>
                        </td>
                        <td className="px-3.5 py-2.5 text-[11px] font-bold uppercase text-slate-700 dark:text-slate-200">
                          {row.status}
                        </td>
                        <td dir="ltr" className="px-3.5 py-2.5 text-end font-mono font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          PKR {Number(row.estimatedCostPkr || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
          <QrPrintPortal
            onClose={() => setSubView('overview')}
            lang={lang}
            settings={settings}
            currentUser={currentUser}
            initialShopCode={mode === 'vendor' ? defaultVendorShop : selectedShopCode}
            embedded
          />
        </div>
      )}

      <DocumentScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        lang={lang}
        onAttachFiles={(files) => {
          if (files.length === 0) return;
          const file = files[0];
          const url = URL.createObjectURL(file);
          const a = document.createElement('a');
          a.href = url;
          a.download = file.name;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}
      />
    </div>
  );
};
