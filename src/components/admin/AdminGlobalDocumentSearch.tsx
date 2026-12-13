import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, VendorGeneratedDocument, Category } from '../../types';
import { StorageService, addDaysIsoDate, todayIsoDate } from '../../services/storage';
import { DocumentPreviewModal } from '../vendor/DocumentPreviewModal';
import { exportVendorDocumentToPdf } from '../../utils/legalPdfExport';
import {
  Search,
  Hash,
  UserCheck,
  Calendar,
  Layers,
  Eye,
  X,
  RotateCcw,
  FileText,
  CheckCircle2,
  Printer,
  XCircle,
  ExternalLink,
  Download,
  Loader2,
} from 'lucide-react';

interface AdminGlobalDocumentSearchProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  lang: 'ur' | 'en';
  canOpenVendorProfile?: boolean;
  onOpenVendorProfile?: (vendorId: string) => void;
  onNavigateToDeedHistory?: () => void;
}

export const AdminGlobalDocumentSearch: React.FC<AdminGlobalDocumentSearchProps> = ({
  isOpen,
  onClose,
  currentUser,
  lang,
  canOpenVendorProfile = true,
  onOpenVendorProfile,
  onNavigateToDeedHistory,
}) => {
  const isUrdu = lang === 'ur';
  const quickInputRef = useRef<HTMLInputElement | null>(null);

  // Search & Filter criteria
  const [quickQuery, setQuickQuery] = useState('');
  const [referenceQuery, setReferenceQuery] = useState('');
  const [vendorQuery, setVendorQuery] = useState('');
  const [selectedVendorCode, setSelectedVendorCode] = useState('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'finalized' | 'printed' | 'cancelled'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Reference datasets
  const [categories, setCategories] = useState<Category[]>([]);
  const [vendors, setVendors] = useState<User[]>([]);
  const [allDocuments, setAllDocuments] = useState<VendorGeneratedDocument[]>([]);
  const [previewDoc, setPreviewDoc] = useState<VendorGeneratedDocument | null>(null);
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null);

  const handleExportPdf = async (doc: VendorGeneratedDocument) => {
    setExportingPdfId(doc.id);
    try {
      await exportVendorDocumentToPdf(doc, currentUser, lang);
    } catch (err) {
      console.error('Admin global search PDF export failed:', err);
    } finally {
      setExportingPdfId(null);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setCategories(StorageService.getCategories());
    setVendors(StorageService.getUsers().filter((u) => u.role === 'vendor'));
    setAllDocuments(StorageService.getAllDocumentsForAdmin());
    const timer = setTimeout(() => {
      quickInputRef.current?.focus();
    }, 50);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Escape closes modal unless preview modal is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !previewDoc) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, previewDoc, onClose]);

  const filteredDocuments = useMemo(() => {
    if (!isOpen) return [];
    const results = StorageService.getAllDocumentsForAdmin({
      searchQuery: quickQuery.trim() || undefined,
      referenceNumber: referenceQuery.trim() || undefined,
      vendorName: vendorQuery.trim() || undefined,
      vendorCode: selectedVendorCode !== 'all' ? selectedVendorCode : undefined,
      categoryId: selectedCategoryId !== 'all' ? selectedCategoryId : undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    return [...results].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [
    isOpen,
    allDocuments,
    quickQuery,
    referenceQuery,
    vendorQuery,
    selectedVendorCode,
    selectedCategoryId,
    selectedStatus,
    dateFrom,
    dateTo,
  ]);

  const handleApplyDatePreset = (preset: 'today' | '7d' | '30d' | 'clear') => {
    const today = todayIsoDate();
    if (preset === 'today') {
      setDateFrom(today);
      setDateTo(today);
    } else if (preset === '7d') {
      setDateFrom(addDaysIsoDate(today, -6));
      setDateTo(today);
    } else if (preset === '30d') {
      setDateFrom(addDaysIsoDate(today, -29));
      setDateTo(today);
    } else {
      setDateFrom('');
      setDateTo('');
    }
  };

  const handleResetAll = () => {
    setQuickQuery('');
    setReferenceQuery('');
    setVendorQuery('');
    setSelectedVendorCode('all');
    setSelectedCategoryId('all');
    setSelectedStatus('all');
    setDateFrom('');
    setDateTo('');
    quickInputRef.current?.focus();
  };

  const hasActiveFilters = Boolean(
    quickQuery.trim() ||
      referenceQuery.trim() ||
      vendorQuery.trim() ||
      selectedVendorCode !== 'all' ||
      selectedCategoryId !== 'all' ||
      selectedStatus !== 'all' ||
      dateFrom ||
      dateTo
  );

  if (!isOpen) return null;

  const stats = {
    total: filteredDocuments.length,
    finalized: filteredDocuments.filter((d) => d.status === 'finalized').length,
    printed: filteredDocuments.filter((d) => d.status === 'printed').length,
    cancelled: filteredDocuments.filter((d) => d.status === 'cancelled').length,
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
      onClick={() => !previewDoc && onClose()}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-slate-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-5 py-4 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Search className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono uppercase text-amber-400 font-bold truncate">
                {isUrdu ? 'وثیقہ نویس · عالمی تلاش' : 'DEED WRITER · GLOBAL DOCUMENT SEARCH'}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white font-serif truncate">
                {isUrdu
                  ? 'تمام کیٹیگریز میں دستاویزات کی فوری تلاش'
                  : 'Search Generated Documents Across All Categories'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onNavigateToDeedHistory && (
              <button
                type="button"
                onClick={() => {
                  onNavigateToDeedHistory();
                  onClose();
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                <span>{isUrdu ? 'مکمل تاریخ دیکھیں' : 'Full Archive View'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              aria-label={isUrdu ? 'بند کریں' : 'Close Global Search'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Multi-Facet Filter Bar */}
        <div className="p-4 sm:p-5 bg-slate-900 border-b border-slate-800 space-y-3 shrink-0">
          {/* Primary Search Strip */}
          <div className="relative">
            <Search className="w-4 h-4 text-amber-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              ref={quickInputRef}
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'حوالہ / سیریل نمبر (مثلاً V001-000001)، وینڈر کا نام، دستاویز کا عنوان یا فارم تفصیل تلاش کریں...'
                  : 'Search by reference / serial number (e.g. V001-000001), vendor name, deed title, or field content...'
              }
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl ps-10 pe-24 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetAll}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-amber-300 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUrdu ? 'صاف کریں' : 'Reset'}</span>
              </button>
            )}
          </div>

          {/* Dedicated Reference Number, Vendor Name, Category & Status Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {/* Reference / Serial Number */}
            <div className="relative">
              <Hash className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={referenceQuery}
                onChange={(e) => setReferenceQuery(e.target.value)}
                placeholder={isUrdu ? 'حوالہ / سیریل نمبر...' : 'Reference / Serial #...'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg ps-8 pe-3 py-2 text-xs text-white font-mono placeholder-slate-500 focus:outline-none"
              />
            </div>

            {/* Vendor Name / Business */}
            <div className="relative">
              <UserCheck className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                type="text"
                value={vendorQuery}
                onChange={(e) => setVendorQuery(e.target.value)}
                placeholder={isUrdu ? 'وینڈر کا نام یا بزنس...' : 'Vendor name or business...'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg ps-8 pe-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            {/* Deed Category Dropdown */}
            <div className="relative">
              <Layers className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                aria-label={isUrdu ? 'دستاویز کیٹیگری' : 'Deed Category'}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg ps-8 pe-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="all">{isUrdu ? 'تمام کیٹیگریز (All Categories)' : 'All Deed Categories'}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {isUrdu ? `${cat.name_ur} (${cat.name})` : `${cat.name} (${cat.name_ur})`}
                  </option>
                ))}
              </select>
            </div>

            {/* Registered Vendor Dropdown */}
            <select
              value={selectedVendorCode}
              onChange={(e) => setSelectedVendorCode(e.target.value)}
              aria-label={isUrdu ? 'وینڈر منتخب کریں' : 'Select Vendor'}
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="all">{isUrdu ? 'تمام وینڈرز (All Vendors)' : 'All Registered Vendors'}</option>
              {vendors.map((v) => (
                <option key={v.id} value={v.vendor_code || ''}>
                  {v.vendor_code || 'N/A'} — {v.full_name} ({v.business_name})
                </option>
              ))}
            </select>
          </div>

          {/* Date Range + Quick Presets + Status Filter */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs pt-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-slate-400 text-[11px] font-semibold">
                <Calendar className="w-3.5 h-3.5 text-amber-400" />
                <span>{isUrdu ? 'تاریخ کی حد:' : 'Date Range:'}</span>
              </span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label={isUrdu ? 'تاریخ از' : 'Date From'}
                className="bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none"
              />
              <span className="text-slate-500">—</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label={isUrdu ? 'تاریخ تا' : 'Date To'}
                className="bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none"
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleApplyDatePreset('today')}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300"
                >
                  {isUrdu ? 'آج' : 'Today'}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyDatePreset('7d')}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300"
                >
                  {isUrdu ? '7 دن' : '7 Days'}
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyDatePreset('30d')}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300"
                >
                  {isUrdu ? '30 دن' : '30 Days'}
                </button>
                {(dateFrom || dateTo) && (
                  <button
                    type="button"
                    onClick={() => handleApplyDatePreset('clear')}
                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-amber-300"
                  >
                    {isUrdu ? 'ختم' : 'Clear'}
                  </button>
                )}
              </div>
            </div>

            {/* Status & Live Count Summary */}
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                aria-label={isUrdu ? 'اسٹیٹس' : 'Document Status'}
                className="bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
              >
                <option value="all">{isUrdu ? 'تمام اسٹیٹس' : 'All Statuses'}</option>
                <option value="finalized">{isUrdu ? 'حتمی محفوظ شدہ (Finalized)' : 'Finalized'}</option>
                <option value="printed">{isUrdu ? 'پرنٹ شدہ (Printed)' : 'Printed'}</option>
                <option value="cancelled">{isUrdu ? 'منسوخ شدہ (Cancelled)' : 'Cancelled'}</option>
              </select>

              <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 tabular-nums">
                <span>
                  <strong className="text-white">{stats.total}</strong> {isUrdu ? 'نتائج' : 'found'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-400">{stats.finalized} finalized</span>
                <span className="text-sky-400">{stats.printed} printed</span>
                {stats.cancelled > 0 && <span className="text-rose-400">{stats.cancelled} cancelled</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Search Results Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-slate-950/60">
          {filteredDocuments.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-600 mx-auto" />
              <h3 className="text-sm font-bold text-slate-300">
                {isUrdu
                  ? 'موجودہ فلٹرز کے مطابق کوئی دستاویز نہیں ملی'
                  : 'No generated documents match your search filters'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {isUrdu
                  ? 'حوالہ نمبر، وینڈر کا نام، کیٹیگری یا تاریخ کی حد تبدیل کر کے دوبارہ کوشش کریں۔'
                  : 'Try broadening the reference number, vendor filter, deed category, or date range.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetAll}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'تمام فلٹرز ری سیٹ کریں' : 'Reset All Filters'}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-[11px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 px-3 text-start">{isUrdu ? 'حوالہ / سیریل نمبر' : 'Reference / Serial #'}</th>
                    <th className="py-2.5 px-3 text-start">{isUrdu ? 'دستاویز و کیٹیگری' : 'Deed & Category'}</th>
                    <th className="py-2.5 px-3 text-start">{isUrdu ? 'وینڈر' : 'Vendor'}</th>
                    <th className="py-2.5 px-3 text-start">{isUrdu ? 'تاریخ' : 'Date'}</th>
                    <th className="py-2.5 px-3 text-start">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                    <th className="py-2.5 px-3 text-end">{isUrdu ? 'کارروائی' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredDocuments.map((doc) => {
                    const createdDate = doc.created_at.split('T')[0];
                    return (
                      <tr key={doc.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-3 align-top whitespace-nowrap">
                          <div className="font-mono font-bold text-amber-300">{doc.serial_number}</div>
                          <div className="text-[10px] font-mono text-slate-500 mt-0.5 truncate max-w-[140px]">
                            {doc.id}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top">
                          <div className="font-semibold text-white">
                            {isUrdu ? doc.form_title_ur : doc.form_title}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-emerald-400 font-medium">
                              {isUrdu ? doc.category_name_ur : doc.category_name}
                            </span>
                            <span aria-hidden="true">/</span>
                            <span>{isUrdu ? doc.subcategory_name_ur : doc.subcategory_name}</span>
                            <span className="text-[10px] font-mono uppercase text-slate-500">
                              [{doc.language}]
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top whitespace-nowrap">
                          <div className="font-semibold text-slate-200">{doc.vendor_name}</div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                            {doc.vendor_code || 'N/A'}
                          </div>
                        </td>

                        <td className="py-3 px-3 align-top whitespace-nowrap font-mono text-slate-300">
                          {createdDate}
                        </td>

                        <td className="py-3 px-3 align-top whitespace-nowrap">
                          {doc.status === 'printed' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-400">
                              <Printer className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'پرنٹ شدہ' : 'Printed'}</span>
                            </span>
                          ) : doc.status === 'cancelled' ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-400">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'منسوخ' : 'Cancelled'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'حتمی محفوظ' : 'Finalized'}</span>
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-3 align-top text-end whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={exportingPdfId === doc.id}
                              onClick={() => handleExportPdf(doc)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold text-[11px] inline-flex items-center gap-1 transition-colors disabled:opacity-60"
                              title={isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ کریں' : 'Export Printable PDF'}
                            >
                              {exportingPdfId === doc.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Download className="w-3.5 h-3.5" />
                              )}
                              <span>PDF</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setPreviewDoc(doc)}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'دیکھیں' : 'Inspect'}</span>
                            </button>
                            {canOpenVendorProfile && onOpenVendorProfile && (
                              <button
                                type="button"
                                onClick={() => {
                                  onOpenVendorProfile(doc.vendor_id);
                                  onClose();
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-[11px] inline-flex items-center gap-1 transition-colors"
                                title={isUrdu ? 'وینڈر پروفائل کھولیں' : 'Open Vendor Profile'}
                              >
                                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Document Preview Overlay */}
      {previewDoc && (
        <DocumentPreviewModal
          template={{
            id: previewDoc.template_id,
            category_id: previewDoc.category_id,
            subcategory_id: previewDoc.subcategory_id,
            title: previewDoc.form_title,
            title_ur: previewDoc.form_title_ur,
            description: '',
            description_ur: '',
            language: previewDoc.language,
            version: previewDoc.template_version,
            is_active: true,
            fixed_legal_text: previewDoc.final_rendered_text,
            fields: [],
          }}
          category={{
            id: previewDoc.category_id,
            name: previewDoc.category_name,
            name_ur: previewDoc.category_name_ur,
            icon: 'FileText',
            description: '',
            description_ur: '',
            sort_order: 1,
            is_active: true,
          }}
          subcategory={{
            id: previewDoc.subcategory_id,
            category_id: previewDoc.category_id,
            name: previewDoc.subcategory_name,
            name_ur: previewDoc.subcategory_name_ur,
            description: '',
            description_ur: '',
            icon: 'FileText',
            sort_order: 1,
            is_active: true,
          }}
          renderedText={previewDoc.final_rendered_text}
          formValues={previewDoc.form_values}
          currentUser={{
            ...currentUser,
            id: previewDoc.vendor_id,
            full_name: previewDoc.vendor_name,
            vendor_code: previewDoc.vendor_code,
          }}
          lang={lang}
          existingDocument={previewDoc}
          onClose={() => setPreviewDoc(null)}
          onEditValues={() => {}}
        />
      )}
    </div>
  );
};
