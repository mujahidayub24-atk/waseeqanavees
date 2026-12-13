import React, { useState, useMemo } from 'react';
import { User } from '../../types';
import { StorageService } from '../../services/storage';
import {
  TrendingUp,
  Download,
  Calendar,
  Users,
  FileText,
  PackageCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  BarChart3,
  Layers,
  Sparkles,
  PieChart,
  Filter,
} from 'lucide-react';

interface AdminReportsDashboardProps {
  currentUser: User;
  lang: 'ur' | 'en';
}

export const AdminReportsDashboard: React.FC<AdminReportsDashboardProps> = ({
  currentUser,
  lang,
}) => {
  const isUrdu = lang === 'ur';

  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Compute reports summary
  const summary = useMemo(() => {
    return StorageService.getReportsSummary({
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
  }, [dateFrom, dateTo]);

  // Handle CSV Download helper
  const triggerCSVDownload = (csvContent: string, fileName: string) => {
    setExportError(null);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportNotice(
      isUrdu
        ? `رپورٹ "${fileName}" کامیابی سے UTF-8 میں ڈاؤن لوڈ ہو گئی۔`
        : `Exported "${fileName}" successfully with UTF-8 BOM encoding.`
    );
    setTimeout(() => setExportNotice(null), 4000);
  };

  const handleExportVendors = () => {
    try {
      const csv = StorageService.exportVendorsCSV(currentUser);
      triggerCSVDownload(csv, `MAE_Vendors_Directory_${Date.now()}.csv`);
    } catch (err: any) {
      setExportError(err?.message || 'Export failed');
    }
  };

  const handleExportDocuments = () => {
    try {
      const csv = StorageService.exportDocumentsCSV(currentUser);
      triggerCSVDownload(csv, `MAE_Documents_Archive_${Date.now()}.csv`);
    } catch (err: any) {
      setExportError(err?.message || 'Export failed');
    }
  };

  const handleExportPackageUsage = () => {
    try {
      const csv = StorageService.exportPackageUsageCSV(currentUser);
      triggerCSVDownload(csv, `MAE_Package_Usage_${Date.now()}.csv`);
    } catch (err: any) {
      setExportError(err?.message || 'Export failed');
    }
  };

  const handleExportCategories = () => {
    try {
      const csv = StorageService.exportCategoryReportCSV(currentUser);
      triggerCSVDownload(csv, `MAE_Categories_Report_${Date.now()}.csv`);
    } catch (err: any) {
      setExportError(err?.message || 'Export failed');
    }
  };

  return (
    <div className={`space-y-6 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-emerald-200 dark:border-slate-700/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-400 text-slate-950 font-bold tracking-wider">
              ANALYTICS & EXPORT ENGINE
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              UTF-8 BOM Excel Compatible
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif mt-1 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            <span>
              {isUrdu
                ? 'ایڈمن تجزیاتی رپورٹس و یک مشت CSV ایکسپورٹ'
                : 'Administrative Reports Dashboard & CSV Exports'}
            </span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            {isUrdu
              ? 'وینڈرز کی رجسٹریشن، پیکجز کی کھپت، زمرہ جات کی طلب اور دستاویزات کی تیاری کے ماہانہ اعداد و شمار کا جامع جائزہ۔'
              : 'Detailed breakdown of vendor activity, document velocity, package quotas, category distributions, and instant UTF-8 CSV downloads.'}
          </p>
        </div>

        {/* Quick CSV Export Bar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleExportVendors}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Export full vendor database"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>Vendors CSV</span>
          </button>

          <button
            onClick={handleExportDocuments}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Export all generated documents history"
          >
            <Download className="w-3.5 h-3.5 text-sky-400" />
            <span>Docs CSV</span>
          </button>

          <button
            onClick={handleExportPackageUsage}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Export quota consumption statistics"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Quota CSV</span>
          </button>

          <button
            onClick={handleExportCategories}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Export category popularity"
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
            <span>Categories CSV</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {exportError && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between gap-2 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{exportError}</span>
          </div>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="text-rose-600 dark:text-rose-300 hover:underline font-semibold shrink-0"
          >
            {isUrdu ? 'بند کریں' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* Date Filtering Bar */}
      <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 flex items-center gap-1 font-semibold">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>{isUrdu ? 'تاریخی دائرہ:' : 'Report Date Range:'}</span>
          </span>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
          />
          <span className="text-slate-500">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-amber-400"
          />

          {(dateFrom || dateTo) && (
            <button
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="px-2 py-1 rounded-lg bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              const d = new Date();
              d.setDate(d.getDate() - 30);
              setDateFrom(d.toISOString().split('T')[0]);
              setDateTo(new Date().toISOString().split('T')[0]);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
          >
            Last 30 Days
          </button>
          <button
            onClick={() => {
              const d = new Date();
              setDateFrom(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
              setDateTo(new Date().toISOString().split('T')[0]);
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
          >
            This Month
          </button>
          <button
            onClick={() => {
              setDateFrom('');
              setDateTo('');
            }}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px]"
          >
            All Time
          </button>
        </div>
      </div>

      {/* Primary Metrics Row 1: Vendors Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-slate-400">Total Vendors</div>
          <div className="text-2xl font-bold text-white font-mono mt-1">{summary.totalVendors}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Registered accounts</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-emerald-400">Active Vendors</div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-1">{summary.activeVendors}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Licensed to draft</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-amber-400">Pending Approval</div>
          <div className="text-2xl font-bold text-amber-400 font-mono mt-1">{summary.pendingVendors}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Awaiting verification</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-rose-400">Suspended / Rejected</div>
          <div className="text-2xl font-bold text-rose-400 font-mono mt-1">
            {summary.suspendedVendors + summary.rejectedVendors}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">Access restricted</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-sky-400">Total Documents</div>
          <div className="text-2xl font-bold text-sky-400 font-mono mt-1">{summary.totalDocs}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">In selected period</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800">
          <div className="text-[11px] text-indigo-400">Expired Packages</div>
          <div className="text-2xl font-bold text-indigo-400 font-mono mt-1">{summary.expiredVendors}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Renewal pending</div>
        </div>
      </div>

      {/* Two Column Grid: Package Distribution & Category Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Package Distribution Card */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-amber-400" />
              <span>{isUrdu ? 'پیکجز کی تقسیم و سبسکرپشن' : 'Package Subscriptions Distribution'}</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              {summary.packageDistribution.length} Packages
            </span>
          </div>

          <div className="space-y-3">
            {summary.packageDistribution.map((pkg) => {
              const pct = summary.totalVendors > 0 ? Math.round((pkg.count / summary.totalVendors) * 100) : 0;
              return (
                <div key={pkg.packageId} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-white">
                      {isUrdu ? pkg.packageNameUr : pkg.packageName}
                    </span>
                    <span className="font-mono text-amber-300">
                      {pkg.count} Vendors ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Popularity Card */}
        <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-400" />
              <span>{isUrdu ? 'زمرہ جات کی طلب و مسودات' : 'Category Demand & Volume'}</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">
              {summary.categoryCounts.length} Active Categories
            </span>
          </div>

          <div className="space-y-3">
            {summary.categoryCounts.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center">
                No documents generated in the selected period.
              </p>
            ) : (
              summary.categoryCounts.map((cat) => {
                const pct = summary.totalDocs > 0 ? Math.round((cat.count / summary.totalDocs) * 100) : 0;
                return (
                  <div key={cat.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-white">
                        {isUrdu ? cat.name_ur : cat.name}
                      </span>
                      <span className="font-mono text-sky-400">
                        {cat.count} Docs ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-sky-400 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Vendor Quota Utilization Ranking Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-400" />
            <span>{isUrdu ? 'وینڈرز کوٹہ استعمال اور دستاویزات کا آڈٹ' : 'Vendor Quota Consumption Audit'}</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {summary.vendorDocCounts.length} Vendors
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-mono uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Vendor & Business</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Active Package</th>
                <th className="py-3 px-4">Quota (Used / Limit)</th>
                <th className="py-3 px-4">Remaining</th>
                <th className="py-3 px-4">Expiry Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {summary.vendorDocCounts.map((v) => (
                <tr key={v.vendorId} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-amber-300">
                    {v.vendorCode}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-white">{v.vendorName}</div>
                    <div className="text-[10px] text-slate-400">{v.businessName}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                        v.status === 'active'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : v.status === 'pending'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-rose-950 text-rose-300 border border-rose-800'
                      }`}
                    >
                      {v.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{v.packageName}</td>
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-white">{v.usedDocs}</span> / {v.maxDocs}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                    {v.remainingDocs}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                    {v.expiryDate} {v.isExpired && <span className="text-rose-400">(Expired)</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
