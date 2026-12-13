import React, { useState, useEffect } from 'react';
import { User, VendorGeneratedDocument, VendorSerialTracker, Category } from '../../types';
import { StorageService } from '../../services/storage';
import { DocumentPreviewModal } from '../vendor/DocumentPreviewModal';
import { exportVendorDocumentToPdf } from '../../utils/legalPdfExport';
import {
  FileText,
  Search,
  Filter,
  Calendar,
  Printer,
  Eye,
  XCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Building,
  RotateCcw,
  Hash,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Download,
  X,
  ChevronDown,
  Info,
  Loader2,
} from 'lucide-react';

interface AdminDocumentHistoryProps {
  currentUser: User;
  lang: 'ur' | 'en';
  onRefreshAll?: () => void;
}

export const AdminDocumentHistory: React.FC<AdminDocumentHistoryProps> = ({
  currentUser,
  lang,
  onRefreshAll,
}) => {
  const isUrdu = lang === 'ur';

  // State
  const [documents, setDocuments] = useState<VendorGeneratedDocument[]>([]);
  const [trackers, setTrackers] = useState<VendorSerialTracker[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [vendors, setVendors] = useState<User[]>([]);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVendorCode, setSelectedVendorCode] = useState('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Modals & Actions
  const [documentToPreview, setDocumentToPreview] = useState<VendorGeneratedDocument | null>(null);
  const [documentToCancel, setDocumentToCancel] = useState<VendorGeneratedDocument | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [showTrackersDrawer, setShowTrackersDrawer] = useState(false);
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null);

  const handleExportHistoryPdf = async (doc: VendorGeneratedDocument) => {
    setExportingPdfId(doc.id);
    try {
      await exportVendorDocumentToPdf(doc, currentUser, lang);
    } catch (err) {
      console.error('Admin history PDF export failed:', err);
    } finally {
      setExportingPdfId(null);
    }
  };

  // Load data
  const loadData = () => {
    const allDocs = StorageService.getAllDocumentsForAdmin({
      searchQuery: searchQuery || undefined,
      vendorCode: selectedVendorCode !== 'all' ? selectedVendorCode : undefined,
      categoryId: selectedCategoryId !== 'all' ? selectedCategoryId : undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    setDocuments(allDocs);
    setTrackers(StorageService.getSerialTrackers());
    setCategories(StorageService.getCategories());
    setVendors(StorageService.getUsers().filter((u) => u.role === 'vendor'));
  };

  useEffect(() => {
    loadData();
  }, [searchQuery, selectedVendorCode, selectedCategoryId, selectedStatus, dateFrom, dateTo]);

  // Handle Document Cancellation
  const handleConfirmCancel = () => {
    if (!documentToCancel) return;
    if (!cancellationReason.trim()) {
      setCancelError(isUrdu ? 'منسوخی کی وجہ درج کرنا لازمی ہے۔' : 'Cancellation reason is required.');
      return;
    }

    const res = StorageService.cancelDocument(documentToCancel.id, cancellationReason.trim(), currentUser);
    if (!res.success) {
      setCancelError(res.error || 'Failed to cancel document.');
      return;
    }

    setDocumentToCancel(null);
    setCancellationReason('');
    setCancelError(null);
    loadData();
    if (onRefreshAll) onRefreshAll();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedVendorCode('all');
    setSelectedCategoryId('all');
    setSelectedStatus('all');
    setDateFrom('');
    setDateTo('');
  };

  // Metrics
  const totalCount = documents.length;
  const finalizedCount = documents.filter((d) => d.status === 'finalized').length;
  const printedCount = documents.filter((d) => d.status === 'printed').length;
  const cancelledCount = documents.filter((d) => d.status === 'cancelled').length;

  return (
    <div className={`space-y-6 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Top Banner & Audit Overview */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-50 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-emerald-200 dark:border-slate-700/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-400 text-slate-950 font-bold tracking-wider">
              STAGE 6 · SERIAL & ARCHIVE GOVERNANCE
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Strict Monotonic Counter Protection
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-serif mt-2 flex items-center gap-2.5">
            <Hash className="w-6 h-6 text-amber-400" />
            <span>
              {isUrdu
                ? 'وینڈر وائز سیریل نمبر و دستاویزات کی مکمل تاریخ'
                : 'Vendor Serial Sequences & Global Document History'}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            {isUrdu
              ? 'ہر وینڈر کے لیے خودکار اور الگ سیریل نمبر سلسلہ (مثلاً V001-000001)۔ دستاویز منسوخ ہونے کی صورت میں بھی سیریل نمبر محفوظ رہتا ہے اور دوبارہ استعمال نہیں ہوتا۔'
              : 'Enterprise-grade separate serial tracking per vendor (e.g. V001-000001, V002-000001). Guaranteed monotonic counters with permanent non-recycling retention.'}
          </p>
        </div>

        {/* Top Action / Trackers Summary Button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setShowTrackersDrawer(!showTrackersDrawer)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/30 text-xs font-bold flex items-center gap-2 transition-all shadow-md"
          >
            <Hash className="w-4 h-4 text-amber-400" />
            <span>
              {isUrdu ? 'وینڈر کاؤنٹرز آڈٹ (Trackers)' : 'Vendor Trackers Audit'} ({trackers.length})
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showTrackersDrawer ? 'rotate-180' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>{isUrdu ? 'کل جاری کردہ دستاویزات' : 'Total Issued Documents'}</span>
            <FileText className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono mt-2">{totalCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Across all registered vendors</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-emerald-400 text-xs">
            <span>{isUrdu ? 'حتمی محفوظ شدہ' : 'Finalized'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 font-mono mt-2">{finalizedCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Ready for legal execution</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-sky-400 text-xs">
            <span>{isUrdu ? 'پرنٹ شدہ' : 'Printed'}</span>
            <Printer className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-sky-400 font-mono mt-2">{printedCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Physical copies produced</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 shadow-lg">
          <div className="flex items-center justify-between text-rose-400 text-xs">
            <span>{isUrdu ? 'منسوخ شدہ' : 'Cancelled'}</span>
            <XCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-rose-400 font-mono mt-2">{cancelledCount}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Voided with audit trail</div>
        </div>
      </div>

      {/* Vendor Serial Trackers Drawer */}
      {showTrackersDrawer && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-amber-500/30 space-y-4 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                {isUrdu
                  ? 'وینڈر وائز سیریل کاؤنٹر ریکارڈ (vendor_serial_trackers)'
                  : 'Active Vendor Serial Trackers (Atomic Counter State)'}
              </h3>
            </div>
            <span className="text-[11px] text-amber-400 font-mono">
              Never Recycled · Monotonic Counter
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {vendors.map((v) => {
              const tracker = trackers.find((t) => t.vendor_id === v.id || t.vendor_code === v.vendor_code);
              const lastSeq = tracker ? tracker.last_sequence : 0;
              const nextSerial = `${v.vendor_code || 'V001'}-${String(lastSeq + 1).padStart(6, '0')}`;
              const lastSerial =
                lastSeq > 0
                  ? `${v.vendor_code || 'V001'}-${String(lastSeq).padStart(6, '0')}`
                  : (isUrdu ? 'ابھی تک کوئی نہیں' : 'None yet');

              return (
                <div
                  key={v.id}
                  className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      {v.vendor_code || 'V001'}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                        v.status === 'active'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {v.status.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white truncate">{v.full_name}</h4>
                    <p className="text-[11px] text-slate-400 truncate">{v.business_name}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-700 text-[11px] font-mono space-y-1">
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Total Generated:</span>
                      <span className="font-bold text-white">{lastSeq}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Last Serial:</span>
                      <span className="text-amber-300 font-bold">{lastSerial}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400">
                      <span>Next Serial:</span>
                      <span className="text-emerald-400">{nextSerial}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Advanced Global Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/80 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Query */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'سیریل نمبر، وینڈر نام، کوڈ یا ٹائٹل...'
                  : 'Search serial, vendor name, code, title...'
              }
              className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Vendor Filter */}
          <div>
            <select
              value={selectedVendorCode}
              onChange={(e) => setSelectedVendorCode(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="all">{isUrdu ? 'تمام وینڈرز (All Vendors)' : 'All Vendors'}</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.vendor_code}>
                  {v.vendor_code} - {v.full_name} ({v.business_name})
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="all">{isUrdu ? 'تمام زمرہ جات (All Categories)' : 'All Categories'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isUrdu ? c.name_ur : c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="all">{isUrdu ? 'تمام اسٹیٹس (All Statuses)' : 'All Statuses'}</option>
              <option value="finalized">{isUrdu ? 'حتمی (Finalized)' : 'Finalized'}</option>
              <option value="printed">{isUrdu ? 'پرنٹ شدہ (Printed)' : 'Printed'}</option>
              <option value="cancelled">{isUrdu ? 'منسوخ شدہ (Cancelled)' : 'Cancelled'}</option>
            </select>
          </div>
        </div>

        {/* Date Range & Reset Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-700/60 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{isUrdu ? 'تاریخ کا دائرہ:' : 'Date Range:'}</span>
            </span>

            <div className="flex items-center gap-2">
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
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-400 font-mono text-[11px]">
              Showing <span className="text-amber-400 font-bold">{documents.length}</span> matching documents
            </span>
            {(searchQuery ||
              selectedVendorCode !== 'all' ||
              selectedCategoryId !== 'all' ||
              selectedStatus !== 'all' ||
              dateFrom ||
              dateTo) && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-[11px] flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUrdu ? 'فلٹرز صاف کریں' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Global Document Table */}
      <div className="bg-slate-800/40 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-mono border-b border-slate-800 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">{isUrdu ? 'سیریل نمبر' : 'Serial Number'}</th>
                <th className="py-3.5 px-4 font-semibold">{isUrdu ? 'وینڈر کی تفصیل' : 'Vendor'}</th>
                <th className="py-3.5 px-4 font-semibold">{isUrdu ? 'دستاویز کا عنوان' : 'Document Title'}</th>
                <th className="py-3.5 px-4 font-semibold">{isUrdu ? 'زمرہ و سروس' : 'Category / Service'}</th>
                <th className="py-3.5 px-4 font-semibold">{isUrdu ? 'تاریخ و زبان' : 'Date & Lang'}</th>
                <th className="py-3.5 px-4 font-semibold">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                <th className="py-3.5 px-4 font-semibold text-right">{isUrdu ? 'اقدامات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <FileText className="w-10 h-10 mx-auto text-slate-600 mb-2" />
                    <p className="font-bold text-white text-sm">
                      {isUrdu ? 'کوئی دستاویز دستیاب نہیں' : 'No documents match the current criteria'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {isUrdu
                        ? 'فلٹرز تبدیل کر کے دوبارہ کوشش کریں یا نئے مسودات کا انتظار کریں۔'
                        : 'Try adjusting the search query or date range filters.'}
                    </p>
                  </td>
                </tr>
              ) : (
                documents.map((doc) => {
                  const isCancelled = doc.status === 'cancelled';
                  const isPrinted = doc.status === 'printed';

                  return (
                    <tr
                      key={doc.id}
                      className={`hover:bg-slate-800/60 transition-colors ${
                        isCancelled ? 'bg-rose-950/10' : ''
                      }`}
                    >
                      {/* Serial Number Badge */}
                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex flex-col">
                          <span className="font-bold text-amber-300 text-xs tracking-wide">
                            {doc.serial_number || 'N/A'}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            Seq #{doc.sequence_number || 0}
                          </span>
                        </div>
                      </td>

                      {/* Vendor details */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-slate-900 text-amber-400 border border-slate-700">
                              {doc.vendor_code || 'V001'}
                            </span>
                            <span className="font-semibold text-white truncate max-w-[150px]">
                              {doc.vendor_name}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                            ID: {doc.vendor_id}
                          </span>
                        </div>
                      </td>

                      {/* Document title */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col max-w-[220px]">
                          <span className="font-bold text-white truncate">
                            {doc.language === 'ur' ? doc.form_title_ur : doc.form_title}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate">
                            {doc.language === 'ur' ? doc.form_title : doc.form_title_ur}
                          </span>
                        </div>
                      </td>

                      {/* Category & Subcategory */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col">
                          <span className="text-slate-300 truncate max-w-[160px]">
                            {doc.category_name}
                          </span>
                          <span className="text-[10px] text-slate-500 truncate max-w-[160px]">
                            {doc.subcategory_name}
                          </span>
                        </div>
                      </td>

                      {/* Date & Lang */}
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        <div className="flex flex-col">
                          <span className="text-slate-300">{doc.created_at.split('T')[0]}</span>
                          <span className="text-[10px] text-slate-500">
                            {doc.language.toUpperCase()} · {new Date(doc.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        {isCancelled ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-950 text-rose-300 border border-rose-800">
                              <XCircle className="w-3 h-3 text-rose-400" />
                              <span>CANCELLED</span>
                            </span>
                            {doc.cancellation_reason && (
                              <span
                                className="text-[10px] text-rose-400/90 italic truncate max-w-[150px]"
                                title={doc.cancellation_reason}
                              >
                                "{doc.cancellation_reason}"
                              </span>
                            )}
                          </div>
                        ) : isPrinted ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-sky-950 text-sky-300 border border-sky-800">
                            <Printer className="w-3 h-3 text-sky-400" />
                            <span>PRINTED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>FINALIZED</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={exportingPdfId === doc.id}
                            onClick={() => handleExportHistoryPdf(doc)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 transition-colors disabled:opacity-60"
                            title={isUrdu ? 'پرنٹ ایبل پی ڈی ایف ڈاؤن لوڈ کریں' : 'Export Printable PDF'}
                          >
                            {exportingPdfId === doc.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            onClick={() => setDocumentToPreview(doc)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-white transition-colors"
                            title={isUrdu ? 'دستاویز دیکھیں اور پرنٹ کریں' : 'View & Print'}
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {!isCancelled && (
                            <button
                              onClick={() => {
                                setDocumentToCancel(doc);
                                setCancellationReason('');
                                setCancelError(null);
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-300 transition-colors"
                              title={isUrdu ? 'دستاویز منسوخ کریں (Cancel)' : 'Cancel Document'}
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          )}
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

      {/* ========================================================================= */}
      {/* MODAL 1: CANCEL DOCUMENT WITH REASON */}
      {/* ========================================================================= */}
      {documentToCancel && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-serif">
                    {isUrdu ? 'قانونی دستاویز کی منسوخی' : 'Cancel Legal Document'}
                  </h3>
                  <p className="text-xs text-rose-400/90 font-mono">
                    Serial: {documentToCancel.serial_number}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setDocumentToCancel(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Vendor:</span>
                <span className="font-semibold text-white">
                  {documentToCancel.vendor_name} ({documentToCancel.vendor_code})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Title:</span>
                <span className="font-semibold text-white truncate max-w-[200px]">
                  {documentToCancel.form_title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Date:</span>
                <span className="font-mono text-slate-300">
                  {documentToCancel.created_at.split('T')[0]}
                </span>
              </div>
            </div>

            {/* Permanent Retention Notice */}
            <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5 leading-relaxed">
                <p className="font-bold">
                  {isUrdu ? 'سیریل نمبر مستقل رہے گا:' : 'Permanent Sequence Retention:'}
                </p>
                <p className="text-[11px] text-amber-300/90">
                  {isUrdu
                    ? 'منسوخی کے بعد یہ سیریل نمبر پورٹل پر ہمیشہ محفوظ رہے گا اور کسی دوسرے صارف یا دستاویز کو دوبارہ الاٹ نہیں کیا جائے گا۔'
                    : 'The serial number will NOT be recycled or reused. It will remain permanently archived with status "cancelled".'}
                </p>
              </div>
            </div>

            {/* Reason Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 block">
                {isUrdu ? 'منسوخی کی تفصیلی وجہ (Reason):' : 'Official Reason for Cancellation:'}
              </label>
              <textarea
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'مثلاً فریقین کا معاہدہ ختم ہو گیا، یا معلومات میں عدم تصدیق...'
                    : 'e.g. Parties revoked mutual agreement, unverified data...'
                }
                rows={3}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-400 resize-none"
              />
              {cancelError && (
                <p className="text-xs text-rose-400 flex items-center gap-1 mt-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{cancelError}</span>
                </p>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDocumentToCancel(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
              >
                {isUrdu ? 'واپس' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
              >
                <XCircle className="w-4 h-4" />
                <span>{isUrdu ? 'منسوخی کی توثیق کریں' : 'Confirm Cancellation'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: DOCUMENT PREVIEW MODAL FOR ADMIN */}
      {/* ========================================================================= */}
      {documentToPreview && (
        <DocumentPreviewModal
          template={{
            id: documentToPreview.template_id,
            category_id: documentToPreview.category_id,
            subcategory_id: documentToPreview.subcategory_id,
            title: documentToPreview.form_title,
            title_ur: documentToPreview.form_title_ur,
            description: '',
            description_ur: '',
            language: documentToPreview.language,
            version: documentToPreview.template_version,
            is_active: true,
            fixed_legal_text: documentToPreview.final_rendered_text,
            fields: [],
          }}
          category={{
            id: documentToPreview.category_id,
            name: documentToPreview.category_name,
            name_ur: documentToPreview.category_name_ur,
            icon: 'FileText',
            description: '',
            description_ur: '',
            sort_order: 1,
            is_active: true,
          }}
          subcategory={{
            id: documentToPreview.subcategory_id,
            category_id: documentToPreview.category_id,
            name: documentToPreview.subcategory_name,
            name_ur: documentToPreview.subcategory_name_ur,
            description: '',
            description_ur: '',
            icon: 'FileText',
            sort_order: 1,
            is_active: true,
          }}
          renderedText={documentToPreview.final_rendered_text}
          formValues={documentToPreview.form_values}
          currentUser={{
            ...currentUser,
            id: documentToPreview.vendor_id,
            full_name: documentToPreview.vendor_name,
            vendor_code: documentToPreview.vendor_code,
          }}
          lang={lang}
          existingDocument={documentToPreview}
          onClose={() => setDocumentToPreview(null)}
          onEditValues={() => {}}
        />
      )}
    </div>
  );
};
