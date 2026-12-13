import React from 'react';
import { CVDocumentMetadata } from '../../types';
import { formatCVDocumentMetadataDisplay, normalizeCVDocumentMetadata } from '../../utils/cvPagination';
import {
  FileCheck2,
  Calendar,
  Building2,
  UserCheck,
  Hash,
  FileText,
  QrCode,
  X,
  RotateCcw,
  Eye,
} from 'lucide-react';

interface DocumentMetadataSidebarProps {
  metadata?: CVDocumentMetadata | null;
  onChange: (updated: CVDocumentMetadata) => void;
  onClose?: () => void;
  isUrdu: boolean;
  applicantName?: string;
  qrDataUrl?: string;
}

export const DocumentMetadataSidebar: React.FC<DocumentMetadataSidebarProps> = ({
  metadata,
  onChange,
  onClose,
  isUrdu,
  applicantName,
  qrDataUrl,
}) => {
  const meta = normalizeCVDocumentMetadata(metadata);
  const display = formatCVDocumentMetadataDisplay(meta, isUrdu);

  const updateField = <K extends keyof CVDocumentMetadata>(
    key: K,
    value: CVDocumentMetadata[K]
  ) => {
    const next: CVDocumentMetadata = {
      ...meta,
      [key]: value,
    };
    // Auto-enable when user populates a metadata text field while currently disabled
    if (
      typeof value === 'string' &&
      value.trim().length > 0 &&
      !meta.enabled &&
      key !== 'footer_note'
    ) {
      next.enabled = true;
    } else if (typeof value === 'string' && value.trim().length > 0 && !meta.enabled) {
      next.enabled = true;
    }
    onChange(next);
  };

  const handleSetToday = () => {
    const today = new Date().toISOString().slice(0, 10);
    onChange({
      ...meta,
      enabled: true,
      date_of_issue: today,
    });
  };

  const handleApplyOfficeTemplate = () => {
    const today = new Date().toISOString().slice(0, 10);
    const yearMonth = today.slice(0, 7);
    onChange({
      ...meta,
      enabled: true,
      prepared_by: meta.prepared_by.trim() || 'Mujahid Ayub Enterprises',
      date_of_issue: meta.date_of_issue.trim() || today,
      company_registration_id: meta.company_registration_id.trim() || 'REG-PK-2026-001',
      document_reference: meta.document_reference?.trim() || `CV-${yearMonth}`,
      show_in_header: true,
      show_in_footer: true,
    });
  };

  const handleClear = () => {
    onChange({
      enabled: false,
      prepared_by: '',
      date_of_issue: '',
      company_registration_id: '',
      organization_name: '',
      document_reference: '',
      footer_note: '',
      show_in_header: true,
      show_in_footer: true,
      include_qr_stamp: false,
      qr_placement: 'header',
    });
  };

  return (
    <aside
      aria-label={isUrdu ? 'دستاویز میٹا ڈیٹا سائیڈبار' : 'Document Metadata Sidebar'}
      className="no-print w-full lg:w-[295px] xl:w-[315px] shrink-0 bg-[#F9FAFB] dark:bg-slate-950 border-t lg:border-t-0 lg:border-s border-[#E5E7EB] dark:border-slate-800 flex flex-col text-gray-900 dark:text-gray-100"
    >
      {/* Sidebar Header */}
      <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-[#E5E7EB] dark:border-slate-800 flex items-start justify-between gap-2">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
            <FileCheck2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{isUrdu ? 'دستاویز میٹا ڈیٹا' : 'Document Metadata'}</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            {isUrdu
              ? 'ہر پرنٹ اور پی ڈی ایف صفحے کے ہیڈر و فُٹر میں شامل ہوگا'
              : 'Repeats in header & footer on every printed and PDF page'}
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
            title={isUrdu ? 'سائیڈبار بند کریں' : 'Hide metadata sidebar'}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Scrollable Fields Body */}
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        {/* Master Enable & Placement Controls */}
        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 space-y-2.5 shadow-2xs">
          <label className="flex items-center justify-between gap-2 cursor-pointer select-none">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {isUrdu ? 'ہر صفحے پر میٹا ڈیٹا دکھائیں' : 'Print on Every Page'}
            </span>
            <input
              type="checkbox"
              checked={meta.enabled}
              onChange={(e) => onChange({ ...meta, enabled: e.target.checked })}
              className="rounded border-slate-300 dark:border-slate-600 text-emerald-700 focus:ring-emerald-600 h-4 w-4"
            />
          </label>

          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
            <label className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={meta.show_in_header}
                onChange={(e) => onChange({ ...meta, show_in_header: e.target.checked })}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{isUrdu ? 'صفحہ ہیڈر' : 'Page Header'}</span>
            </label>

            <label className="flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={meta.show_in_footer}
                onChange={(e) => onChange({ ...meta, show_in_footer: e.target.checked })}
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{isUrdu ? 'صفحہ فُٹر' : 'Page Footer'}</span>
            </label>
          </div>

          {/* Optional Verification QR Stamp */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <label className="flex items-center justify-between gap-2 cursor-pointer select-none">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                <QrCode className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{isUrdu ? 'تصدیقی QR کوڈ' : 'Verification QR Stamp'}</span>
              </span>
              <input
                type="checkbox"
                checked={Boolean(meta.include_qr_stamp)}
                onChange={(e) =>
                  onChange({
                    ...meta,
                    enabled: e.target.checked ? true : meta.enabled,
                    include_qr_stamp: e.target.checked,
                  })
                }
                className="rounded border-slate-300 dark:border-slate-600 text-emerald-700 focus:ring-emerald-600"
              />
            </label>

            {meta.include_qr_stamp && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'QR جگہ:' : 'Placement:'}
                </span>
                <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
                  {(['header', 'footer'] as const).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => onChange({ ...meta, enabled: true, qr_placement: pos })}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                        (meta.qr_placement || 'header') === pos
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {pos === 'header' ? (isUrdu ? 'ہیڈر' : 'Header') : isUrdu ? 'فُٹر' : 'Footer'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Core Metadata Fields */}
        <div className="space-y-3">
          {/* Prepared By */}
          <div>
            <label
              htmlFor="cv-meta-prepared-by"
              className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{isUrdu ? 'تیار کردہ (Prepared By)' : 'Prepared By'}</span>
            </label>
            <input
              id="cv-meta-prepared-by"
              type="text"
              value={meta.prepared_by}
              onChange={(e) => updateField('prepared_by', e.target.value)}
              placeholder={isUrdu ? 'مثال: مجاہد ایوب انٹرپرائزز' : 'e.g. Mujahid Ayub / HR Desk'}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Date of Issue */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="cv-meta-date-of-issue"
                className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{isUrdu ? 'تاریخِ اجراء (Date of Issue)' : 'Date of Issue'}</span>
              </label>
              <button
                type="button"
                onClick={handleSetToday}
                className="text-[10px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
              >
                {isUrdu ? 'آج کی تاریخ' : 'Set Today'}
              </button>
            </div>
            <input
              id="cv-meta-date-of-issue"
              type="date"
              value={meta.date_of_issue}
              onChange={(e) => updateField('date_of_issue', e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono tabular-nums focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Company Registration ID */}
          <div>
            <label
              htmlFor="cv-meta-company-reg-id"
              className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-1"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>
                {isUrdu ? 'کمپنی رجسٹریشن آئی ڈی (Reg ID)' : 'Company Registration ID'}
              </span>
            </label>
            <input
              id="cv-meta-company-reg-id"
              type="text"
              value={meta.company_registration_id}
              onChange={(e) => updateField('company_registration_id', e.target.value)}
              placeholder="e.g. SECP-0124890 / NTN-44120"
              className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
          </div>

          {/* Optional Organization & Document Ref */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div>
              <label
                htmlFor="cv-meta-org-name"
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1"
              >
                <FileText className="w-3 h-3 shrink-0" />
                <span>{isUrdu ? 'ادارہ / آفس (اختیاری)' : 'Organization / Office (Optional)'}</span>
              </label>
              <input
                id="cv-meta-org-name"
                type="text"
                value={meta.organization_name || ''}
                onChange={(e) => updateField('organization_name', e.target.value)}
                placeholder="e.g. Mujahid Ayub Legal & Docs"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="cv-meta-doc-ref"
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mb-1"
              >
                <Hash className="w-3 h-3 shrink-0" />
                <span>{isUrdu ? 'دستاویز حوالہ نمبر (اختیاری)' : 'Document Ref No. (Optional)'}</span>
              </label>
              <input
                id="cv-meta-doc-ref"
                type="text"
                value={meta.document_reference || ''}
                onChange={(e) => updateField('document_reference', e.target.value)}
                placeholder="e.g. DOC-CV-2026-04"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label
                htmlFor="cv-meta-footer-note"
                className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block mb-1"
              >
                {isUrdu ? 'اضافی فُٹر نوٹ (اختیاری)' : 'Footer Note (Optional)'}
              </label>
              <input
                id="cv-meta-footer-note"
                type="text"
                value={meta.footer_note || ''}
                onChange={(e) => updateField('footer_note', e.target.value)}
                placeholder={isUrdu ? 'مثال: مصدقہ پیشہ ورانہ کوائف' : 'e.g. Official Verified Resume'}
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
        </div>

        {/* Live Stamp Preview Box */}
        <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <Eye className="w-3 h-3" />
              <span>{isUrdu ? 'لائیو پرنٹ نمونہ' : 'Every-Page Print Preview'}</span>
            </span>
            <span className={meta.enabled && display.hasAnyValue ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'}>
              {meta.enabled && display.hasAnyValue
                ? isUrdu
                  ? 'فعال'
                  : 'ACTIVE'
                : isUrdu
                ? 'غیر فعال'
                : 'INACTIVE'}
            </span>
          </div>

          <div className="space-y-1.5 text-[10px]">
            <div className="p-2 rounded bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-mono uppercase text-slate-400 mb-0.5">
                  Header Strip (Pages 1..N)
                </div>
                {display.showHeader ? (
                  <div className="text-slate-800 dark:text-slate-200 font-medium break-words">
                    {[display.headerLeft, display.headerRight].filter(Boolean).join(' · ') ||
                      (display.showQrInHeader ? applicantName || 'Verified CV' : '')}
                  </div>
                ) : (
                  <div className="italic text-slate-400">
                    {isUrdu ? 'کوئی ہیڈر میٹا ڈیٹا فعال نہیں' : 'Header stamp disabled or empty'}
                  </div>
                )}
              </div>
              {display.showQrInHeader && qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Header Verification QR"
                  className="w-8 h-8 rounded border border-slate-300 bg-white shrink-0"
                />
              )}
            </div>

            <div className="p-2 rounded bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-[9px] font-mono uppercase text-slate-400 mb-0.5">
                  Footer Strip (Pages 1..N)
                </div>
                {display.showFooter ? (
                  <div className="text-slate-700 dark:text-slate-300 break-words">
                    {display.footerLeft || applicantName || 'Document Footer'}
                  </div>
                ) : (
                  <div className="italic text-slate-400">
                    {isUrdu ? 'کوئی فُٹر میٹا ڈیٹا فعال نہیں' : 'Footer stamp disabled or empty'}
                  </div>
                )}
              </div>
              {display.showQrInFooter && qrDataUrl && (
                <img
                  src={qrDataUrl}
                  alt="Footer Verification QR"
                  className="w-8 h-8 rounded border border-slate-300 bg-white shrink-0"
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Quick Actions */}
      <div className="px-4 py-3 bg-white dark:bg-slate-900 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleApplyOfficeTemplate}
          className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold transition-colors whitespace-nowrap shrink-0"
        >
          {isUrdu ? 'سیمپل بھریں' : 'Fill Sample Stamp'}
        </button>

        <button
          type="button"
          onClick={handleClear}
          className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          title={isUrdu ? 'میٹا ڈیٹا صاف کریں' : 'Clear all metadata fields'}
        >
          <RotateCcw className="w-3 h-3 shrink-0" />
          <span>{isUrdu ? 'صاف کریں' : 'Clear'}</span>
        </button>
      </div>
    </aside>
  );
};
