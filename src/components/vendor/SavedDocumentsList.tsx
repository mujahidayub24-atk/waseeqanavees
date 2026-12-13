import React, { useState, useEffect } from 'react';
import { VendorGeneratedDocument, User, Category } from '../../types';
import { StorageService } from '../../services/storage';
import { exportVendorDocumentToPdf } from '../../utils/legalPdfExport';
import { exportVendorDocumentToDocx } from '../../services/docxExport';
import { DocumentQrModal } from './DocumentQrModal';
import {
  FileText,
  Printer,
  Eye,
  Calendar,
  Layers,
  Search,
  CheckCircle2,
  Clock,
  Sparkles,
  Download,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
  Hash,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Filter,
  QrCode,
  MessageCircle,
  X,
  Lock,
  Loader2,
  Copy,
  BookOpenCheck,
  FileDown,
} from 'lucide-react';

interface SavedDocumentsListProps {
  currentUser: User;
  lang: 'ur' | 'en';
  onViewDocument: (doc: VendorGeneratedDocument) => void;
  onStartDrafting: () => void;
  onCloneDocument?: (doc: VendorGeneratedDocument) => void;
  onLogToWaseeqaRegister?: (doc: VendorGeneratedDocument) => void;
}

export const SavedDocumentsList: React.FC<SavedDocumentsListProps> = ({
  currentUser,
  lang,
  onViewDocument,
  onStartDrafting,
  onCloneDocument,
  onLogToWaseeqaRegister,
}) => {
  const isUrdu = lang === 'ur';

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [langFilter, setLangFilter] = useState<'all' | 'ur' | 'en'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Data
  const [categories, setCategories] = useState<Category[]>([]);
  const [documents, setDocuments] = useState<VendorGeneratedDocument[]>([]);

  // Strict vendor data isolation: only documents belonging to this vendor
  const loadDocuments = () => {
    const docs = StorageService.getVendorDocuments(currentUser.id, {
      searchQuery: searchQuery || undefined,
      categoryId: selectedCategoryId !== 'all' ? selectedCategoryId : undefined,
      status: selectedStatus !== 'all' ? selectedStatus : undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    setDocuments(docs);
    setCategories(StorageService.getCategories());
  };

  useEffect(() => {
    loadDocuments();
  }, [searchQuery, selectedCategoryId, selectedStatus, dateFrom, dateTo]);

  // Apply language filter client-side
  const filteredDocs = documents.filter((doc) => {
    if (langFilter !== 'all' && doc.language !== langFilter) return false;
    return true;
  });

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategoryId('all');
    setSelectedStatus('all');
    setLangFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  // Metrics
  const totalCount = documents.length;
  const finalizedCount = documents.filter((d) => d.status === 'finalized').length;
  const printedCount = documents.filter((d) => d.status === 'printed').length;
  const cancelledCount = documents.filter((d) => d.status === 'cancelled').length;
  const effectivePerms = StorageService.getVendorEffectivePermissions(currentUser);
  const pkgState = StorageService.getVendorPackageStatus(currentUser);
  const canDraft = StorageService.canVendorDraft(currentUser).allowed;
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null);
  const [exportingDocxId, setExportingDocxId] = useState<string | null>(null);
  const [selectedQrDoc, setSelectedQrDoc] = useState<VendorGeneratedDocument | null>(null);
  const [waShareDoc, setWaShareDoc] = useState<VendorGeneratedDocument | null>(null);
  const [waPhone, setWaPhone] = useState('');

  const handleDirectExportPdf = async (doc: VendorGeneratedDocument) => {
    const check = StorageService.canVendorAccessDocumentAction(currentUser, 'pdf', doc.template_id);
    if (!check.allowed) {
      setExportError(
        (isUrdu ? check.messageUr : check.messageEn) ||
          'PDF export is disabled for your current subscription package.'
      );
      return;
    }
    setExportError(null);
    setExportingPdfId(doc.id);
    try {
      await exportVendorDocumentToPdf(doc, currentUser, lang);
    } catch (err: any) {
      setExportError(err?.message || (isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ ناکام رہا۔' : 'Failed to generate PDF document.'));
    } finally {
      setExportingPdfId(null);
    }
  };

  const handleDirectExportDocx = async (doc: VendorGeneratedDocument) => {
    const check = StorageService.canVendorAccessDocumentAction(currentUser, 'pdf', doc.template_id);
    if (!check.allowed) {
      setExportError(
        (isUrdu ? check.messageUr : check.messageEn) ||
          'Word export is disabled for your current subscription package.'
      );
      return;
    }
    setExportError(null);
    setExportingDocxId(doc.id);
    try {
      await exportVendorDocumentToDocx(doc, currentUser);
    } catch (err: any) {
      setExportError(err?.message || (isUrdu ? 'ورڈ فائل ڈاؤن لوڈ ناکام رہا۔' : 'Failed to generate Word (.docx) file.'));
    } finally {
      setExportingDocxId(null);
    }
  };

  const buildDocWhatsAppHref = (doc: VendorGeneratedDocument, phone: string) => {
    const cleanDigits = phone.replace(/\D/g, '');
    const normalized = cleanDigits.startsWith('0') ? `92${cleanDigits.slice(1)}` : cleanDigits;
    const verifyUrl = `${window.location.origin}/?verify=${encodeURIComponent(doc.serial_number)}`;
    const title = doc.language === 'ur' ? doc.form_title_ur : doc.form_title;
    const msg = [
      `*${currentUser.business_name || currentUser.full_name}*`,
      `Document: ${title}`,
      `Serial No: ${doc.serial_number}`,
      `Date: ${doc.created_at.split('T')[0]}`,
      `Verify Online: ${verifyUrl}`,
    ].join('\n');
    return normalized
      ? `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className={`space-y-6 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Header & Metric Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-white via-emerald-50/40 to-amber-50/35 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono uppercase text-emerald-700 dark:text-emerald-300 font-bold">
              {isUrdu ? 'محفوظ آرکائیو' : 'VENDOR ARCHIVE'}
            </span>
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
            <span className="text-xs text-amber-700 dark:text-amber-300 font-mono font-bold">
              Vendor Code: {currentUser.vendor_code || 'V001'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif mt-1 flex items-center gap-2">
            <Hash className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <span>{isUrdu ? 'میرے محفوظ شدہ مسودات و سیریل نمبرز' : 'My Legal Documents & Serial Registry'}</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            {isUrdu
              ? 'آپ کے وینڈر کوڈ کے تحت جاری کردہ ہر دستاویز کا مستقل اور منفرد سیریل نمبر ریکارڈ۔'
              : 'Permanent archive of your issued legal documents with unique sequential serial numbers.'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          <div className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-amber-700 dark:text-amber-300 tabular-nums">
            Total: <span className="font-bold text-slate-900 dark:text-white">{totalCount}</span> Docs
          </div>

          {effectivePerms.export_allowed && (
            <button
              onClick={() => {
                setExportError(null);
                try {
                  const csv = StorageService.exportDocumentsCSV(currentUser);
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `My_Documents_${currentUser.vendor_code || 'V001'}_${Date.now()}.csv`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                } catch (err: any) {
                  setExportError(err.message || 'Export error');
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap"
              title={isUrdu ? 'میرے مسودات کی CSV فائل ڈاؤن لوڈ کریں' : 'Export my documents to Excel CSV'}
            >
              <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>{isUrdu ? 'ایکسپورٹ CSV' : 'Export CSV'}</span>
            </button>
          )}

          <button
            onClick={onStartDrafting}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'نیا مسودہ تیار کریں' : 'Draft New Document'}</span>
          </button>
        </div>
      </div>

      {pkgState.isExpired && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>
            {isUrdu
              ? 'آپ کا پیکج ختم ہو چکا ہے۔ آپ کے سابقہ محفوظ شدہ تمام مسودات محفوظ ہیں اور صرف مطالعے (Read-Only) کے لیے دستیاب ہیں۔ پرنٹ و پی ڈی ایف تجدید کے بعد بحال ہوں گے۔'
              : 'Your package has expired. All previously saved documents remain safely preserved in read-only mode; printing, PDF, and new drafting restore upon renewal.'}
          </span>
        </div>
      )}

      {exportError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{exportError}</span>
        </div>
      )}

      {/* Mini Status Breakdown Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 font-mono flex items-center justify-between shadow-2xs">
          <span className="text-slate-500 dark:text-slate-400">Total</span>
          <span className="font-bold text-slate-900 dark:text-white text-base tabular-nums">{totalCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 font-mono flex items-center justify-between shadow-2xs">
          <span className="text-emerald-700 dark:text-emerald-400">Finalized</span>
          <span className="font-bold text-emerald-700 dark:text-emerald-400 text-base tabular-nums">{finalizedCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 font-mono flex items-center justify-between shadow-2xs">
          <span className="text-sky-700 dark:text-sky-400">Printed</span>
          <span className="font-bold text-sky-700 dark:text-sky-400 text-base tabular-nums">{printedCount}</span>
        </div>
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 font-mono flex items-center justify-between shadow-2xs">
          <span className="text-rose-600 dark:text-rose-400">Cancelled</span>
          <span className="font-bold text-rose-600 dark:text-rose-400 text-base tabular-nums">{cancelledCount}</span>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {/* Search Query */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'نام، CNIC، فون، سیریل نمبر یا عنوان تلاش کریں...'
                  : 'Search party name, CNIC, phone, serial no, or title...'
              }
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
            />
          </div>

          {/* Category Dropdown */}
          <div>
            <select
              value={selectedCategoryId}
              onChange={(e) => setSelectedCategoryId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
            >
              <option value="all">{isUrdu ? 'تمام زمرہ جات (All Categories)' : 'All Categories'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isUrdu ? c.name_ur : c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Dropdown */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
            >
              <option value="all">{isUrdu ? 'تمام اسٹیٹس (All Statuses)' : 'All Statuses'}</option>
              <option value="finalized">{isUrdu ? 'حتمی (Finalized)' : 'Finalized'}</option>
              <option value="printed">{isUrdu ? 'پرنٹ شدہ (Printed)' : 'Printed'}</option>
              <option value="cancelled">{isUrdu ? 'منسوخ شدہ (Cancelled)' : 'Cancelled'}</option>
            </select>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-0.5 text-xs">
            <button
              onClick={() => setLangFilter('all')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition-colors text-center ${
                langFilter === 'all'
                  ? 'bg-white dark:bg-amber-400 text-emerald-800 dark:text-slate-950 font-bold shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isUrdu ? 'سب' : 'All'}
            </button>
            <button
              onClick={() => setLangFilter('ur')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition-colors text-center ${
                langFilter === 'ur'
                  ? 'bg-white dark:bg-amber-400 text-emerald-800 dark:text-slate-950 font-bold shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              اردو
            </button>
            <button
              onClick={() => setLangFilter('en')}
              className={`flex-1 py-1.5 rounded-lg font-medium transition-colors text-center ${
                langFilter === 'en'
                  ? 'bg-white dark:bg-amber-400 text-emerald-800 dark:text-slate-950 font-bold shadow-2xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Date Filter & Clear */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{isUrdu ? 'تاریخ:' : 'Date:'}</span>
            </span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-2">
            {(searchQuery ||
              selectedCategoryId !== 'all' ||
              selectedStatus !== 'all' ||
              langFilter !== 'all' ||
              dateFrom ||
              dateTo) && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 text-[11px] flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUrdu ? 'فلٹرز صاف کریں' : 'Reset'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Documents Grid */}
      {filteredDocs.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-center space-y-3 shadow-2xs">
          <FolderOpen className="w-10 h-10 mx-auto text-slate-400 dark:text-slate-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            {isUrdu ? 'کوئی محفوظ شدہ دستاویز نہیں ملی' : 'No Saved Documents Found'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            {isUrdu
              ? 'آپ کی تلاش کے مطابق کوئی مسودہ نہیں ملا۔ فلٹرز تبدیل کریں یا نیا فارم منتخب کریں۔'
              : 'No documents match your search criteria. Try clearing filters or create a new document.'}
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold"
            >
              {isUrdu ? 'تمام دکھائیں' : 'Clear Filters'}
            </button>
            <button
              onClick={onStartDrafting}
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs"
            >
              {isUrdu ? 'پہلا مسودہ بنائیں' : 'Create New Document'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredDocs.map((doc) => {
            const isDocUrdu = doc.language === 'ur';
            const isCancelled = doc.status === 'cancelled';
            const isPrinted = doc.status === 'printed';

            return (
              <div
                key={doc.id}
                className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-4 shadow-2xs group ${
                  isCancelled
                    ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60 hover:border-rose-400 dark:hover:border-rose-500/80'
                    : 'bg-white dark:bg-slate-800/50 hover:bg-slate-50/70 dark:hover:bg-slate-800/80 border-slate-200 dark:border-slate-700/70 hover:border-emerald-300 dark:hover:border-amber-400/50'
                }`}
              >
                <div className="space-y-3">
                  {/* Serial Number & Status Meta */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-400/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-400/30 font-bold tracking-wide flex items-center gap-1">
                        <Hash className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>{doc.serial_number || 'PENDING'}</span>
                      </span>

                      <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400">
                        {doc.language.toUpperCase()}
                      </span>

                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>

                      {isCancelled ? (
                        <span className="text-[11px] font-mono font-bold text-rose-600 dark:text-rose-300 flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          <span>CANCELLED</span>
                        </span>
                      ) : isPrinted ? (
                        <span className="text-[11px] font-mono font-semibold text-sky-700 dark:text-sky-300">
                          PRINTED
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                          FINALIZED
                        </span>
                      )}
                    </div>

                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1 shrink-0 tabular-nums">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{doc.created_at.split('T')[0]}</span>
                    </span>
                  </div>

                  {/* Document Title */}
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base font-serif group-hover:text-emerald-800 dark:group-hover:text-amber-300 transition-colors">
                      {isDocUrdu ? doc.form_title_ur : doc.form_title}
                    </h3>
                    <div className="text-xs text-amber-700 dark:text-amber-400/80 font-mono mt-0.5">
                      {isDocUrdu ? doc.form_title : doc.form_title_ur}
                    </div>
                  </div>

                  {/* Category & Subcategory + Extracted Parties */}
                  <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-700/50">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                      <span className="truncate">{doc.category_name}</span>
                      <span>·</span>
                      <span className="truncate text-slate-700 dark:text-slate-300">{doc.subcategory_name}</span>
                    </div>
                    {(() => {
                      const parties = StorageService.extractPartiesFromDeedValues(doc.form_values);
                      if (!parties.party1 && !parties.party2) return null;
                      return (
                        <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate flex items-center gap-1.5">
                          <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                            {parties.party1?.full_name}
                          </span>
                          {parties.party2 && (
                            <>
                              <span className="text-slate-400" aria-hidden="true">↔</span>
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {parties.party2.full_name}
                              </span>
                            </>
                          )}
                          {parties.party1?.cnic && (
                            <>
                              <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {parties.party1.cnic}
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Cancellation Reason Notice (If cancelled) */}
                  {isCancelled && doc.cancellation_reason && (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">
                          {isUrdu ? 'منسوخی کی وجہ:' : 'Cancellation Reason:'}
                        </span>{' '}
                        <span>{doc.cancellation_reason}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action Footer */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 flex items-center gap-1 font-mono">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Permanent Record</span>
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        const guess = doc.form_values?.mobile || doc.form_values?.phone || '';
                        setWaPhone(typeof guess === 'string' ? guess : '');
                        setWaShareDoc(doc);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700/60 font-semibold text-xs flex items-center gap-1 transition-colors whitespace-nowrap"
                      title={isUrdu ? 'واٹس ایپ پر شیئر کریں' : 'Share Verification Link on WhatsApp'}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedQrDoc(doc)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-600 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      title={
                        isUrdu
                          ? 'دستاویز کا QR کوڈ بنائیں، ڈاؤن لوڈ کریں یا تصدیقی لنک کھولیں'
                          : 'Generate & Download QR Verification Code'
                      }
                    >
                      <QrCode className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>{isUrdu ? 'QR کوڈ' : 'QR Verify'}</span>
                    </button>

                    {(() => {
                      const pdfPerm = StorageService.canVendorAccessDocumentAction(currentUser, 'pdf', doc.template_id);
                      const isExportingPdf = exportingPdfId === doc.id;
                      const isExportingDocx = exportingDocxId === doc.id;
                      const registerEntry = StorageService.findWaseeqaEntryForDocument(currentUser.id, doc);
                      return (
                        <>
                          {onLogToWaseeqaRegister && (
                            <button
                              type="button"
                              onClick={() => onLogToWaseeqaRegister(doc)}
                              title={
                                registerEntry
                                  ? isUrdu
                                    ? `وثیقہ رجسٹر میں درج ہے (${registerEntry.register_no}) — دیکھنے/ترمیم کے لیے کلک کریں`
                                    : `Already logged in Waseeqa Register (${registerEntry.register_no})`
                                  : isUrdu
                                  ? 'وثیقہ رجسٹر میں 1-کلک اندراج کریں'
                                  : 'Log Deed in Waseeqa Register'
                              }
                              className={`px-2.5 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-1 border transition-colors whitespace-nowrap ${
                                registerEntry
                                  ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700/60'
                                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-600'
                              }`}
                            >
                              <BookOpenCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                              <span>
                                {registerEntry
                                  ? `✓ ${registerEntry.register_no}`
                                  : isUrdu
                                  ? 'رجسٹر'
                                  : 'Register'}
                              </span>
                            </button>
                          )}

                          {onCloneDocument && (
                            <button
                              type="button"
                              disabled={!canDraft}
                              onClick={() => onCloneDocument(doc)}
                              title={
                                !canDraft
                                  ? isUrdu
                                    ? 'نیا مسودہ بنانے کے لیے فعال پیکج درکار ہے'
                                    : 'Active drafting quota required to clone/reuse'
                                  : isUrdu
                                  ? 'اسی ڈیٹا سے نیا مسودہ / تجدید بنائیں (نیا سیریل نمبر)'
                                  : 'Clone / Reuse this deed with pre-filled values as a fresh draft'
                              }
                              className={`px-2.5 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-1 border transition-colors whitespace-nowrap ${
                                canDraft
                                  ? 'bg-violet-50 hover:bg-violet-100 dark:bg-violet-500/15 dark:hover:bg-violet-500/25 text-violet-800 dark:text-violet-200 border-violet-200 dark:border-violet-500/40'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                              }`}
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'تجدید / کاپی' : 'Reuse'}</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={isExportingDocx || !pdfPerm.allowed}
                            onClick={() => handleDirectExportDocx(doc)}
                            title={
                              !pdfPerm.allowed
                                ? (isUrdu ? pdfPerm.messageUr : pdfPerm.messageEn)
                                : isUrdu
                                ? 'ایڈیٹ ایبل ورڈ (.docx) فائل ڈاؤن لوڈ کریں'
                                : 'Download Editable MS Word (.docx)'
                            }
                            className={`px-2.5 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 border transition-colors whitespace-nowrap ${
                              pdfPerm.allowed
                                ? 'bg-sky-50 hover:bg-sky-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-sky-800 dark:text-sky-200 border-sky-200 dark:border-sky-500/40 disabled:opacity-60'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                            }`}
                          >
                            {isExportingDocx ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : pdfPerm.allowed ? (
                              <FileDown className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-rose-500" />
                            )}
                            <span>Word</span>
                          </button>

                          <button
                            type="button"
                            disabled={isExportingPdf || !pdfPerm.allowed}
                            onClick={() => handleDirectExportPdf(doc)}
                            title={
                              !pdfPerm.allowed
                                ? (isUrdu ? pdfPerm.messageUr : pdfPerm.messageEn)
                                : isUrdu
                                ? 'پرنٹ ایبل پی ڈی ایف ڈاؤن لوڈ کریں'
                                : 'Export Printable PDF Directly'
                            }
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                              pdfPerm.allowed
                                ? 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 disabled:opacity-60'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                            }`}
                          >
                            {isExportingPdf ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : pdfPerm.allowed ? (
                              <Download className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5 text-rose-500" />
                            )}
                            <span>{isUrdu ? 'پی ڈی ایف' : 'PDF'}</span>
                          </button>
                        </>
                      );
                    })()}

                    <button
                      onClick={() => onViewDocument(doc)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'دیکھیں و پرنٹ کریں' : 'View & Print'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QR Code Generator, PNG Download & Secure Verification Status Redirect Modal */}
      <DocumentQrModal
        isOpen={Boolean(selectedQrDoc)}
        document={selectedQrDoc}
        lang={lang}
        onClose={() => setSelectedQrDoc(null)}
      />

      {/* Quick WhatsApp Share Modal */}
      {waShareDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white">
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>{isUrdu ? 'واٹس ایپ تصدیق شیئر' : 'WhatsApp Document Share'}</span>
              </div>
              <button
                type="button"
                onClick={() => setWaShareDoc(null)}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="font-bold text-slate-900 dark:text-white">
                {isUrdu ? waShareDoc.form_title_ur : waShareDoc.form_title}
              </div>
              <div className="font-mono text-amber-700 dark:text-amber-300">
                Serial: {waShareDoc.serial_number}
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {isUrdu ? 'کلائنٹ واٹس ایپ نمبر (اختیاری)' : 'Client WhatsApp Number (Optional)'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                placeholder="03001234567"
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 font-mono text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setWaShareDoc(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
              >
                {isUrdu ? 'بند کریں' : 'Close'}
              </button>
              <a
                href={buildDocWhatsAppHref(waShareDoc, waPhone)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setWaShareDoc(null)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'واٹس ایپ پر بھیجیں' : 'Send on WhatsApp'}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
