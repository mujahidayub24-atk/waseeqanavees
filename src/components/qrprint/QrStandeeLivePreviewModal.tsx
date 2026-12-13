import React, { useEffect, useState } from 'react';
import { Download, Eye, Palette, Printer, ShieldCheck, X } from 'lucide-react';
import { QrBrandingConfig, getDisclaimerFontClass } from '../../utils/qrCustomizer';

interface QrStandeeLivePreviewModalProps {
  open: boolean;
  isUrdu: boolean;
  shopCode: string;
  shopName: string;
  bwRatePkr: number;
  colorRatePkr: number;
  duplexDiscountPct: number;
  retentionMinutes: number;
  counterUploadUrl: string;
  qrBranding: QrBrandingConfig;
  standeeQrDataUrl: string;
  fullPngDataUrl: string;
  onClose: () => void;
  onEditCustomization: () => void;
  onSystemPrint: () => void;
}

export const QrStandeeLivePreviewModal: React.FC<QrStandeeLivePreviewModalProps> = ({
  open,
  isUrdu,
  shopCode,
  shopName,
  bwRatePkr,
  colorRatePkr,
  duplexDiscountPct,
  retentionMinutes,
  counterUploadUrl,
  qrBranding,
  standeeQrDataUrl,
  fullPngDataUrl,
  onClose,
  onEditCustomization,
  onSystemPrint,
}) => {
  const [paperFormat, setPaperFormat] = useState<'a4' | 'compact'>('a4');
  const [showTrimGuides, setShowTrimGuides] = useState(true);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const trimmedDisclaimer = qrBranding.disclaimerText.trim();
  const hasUrduDisclaimer = /[\u0600-\u06FF]/.test(trimmedDisclaimer);
  const hasCenterLogo = Boolean(qrBranding.logoDataUrl && qrBranding.logoPlacement === 'inside');
  const hasBelowLogo = Boolean(qrBranding.logoDataUrl && qrBranding.logoPlacement === 'below');
  const activeBorderColor = qrBranding.borderColor || qrBranding.qrColor || '#064e3b';
  const disclaimerFontClass = getDisclaimerFontClass(qrBranding.disclaimerFontStyle);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'لائیو پرنٹ پری ویو' : 'Live Print Preview'}
      className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print-modal-root"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[94vh] print-modal-shell"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Toolbar (Hidden when system print dialog runs) */}
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 no-print shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Eye className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {isUrdu ? 'حتمی پرنٹ لائیو پری ویو' : 'Live Print Preview'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {paperFormat === 'a4'
                  ? isUrdu
                    ? 'A4 پورٹریٹ پوسٹر لے آؤٹ · پرنٹ ڈائیلاگ سے پہلے حتمی جانچ'
                    : 'A4 Portrait Counter Poster · Inspect final logo & disclaimer before printing'
                  : isUrdu
                  ? 'کمپیکٹ کاؤنٹر کارڈ لے آؤٹ · ڈیسک اسٹینڈی کے لیے موزوں'
                  : 'Compact Counter Standee Card · Sized for desk frames & acrylic holders'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setPaperFormat('a4')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  paperFormat === 'a4'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isUrdu ? 'A4 پوسٹر' : 'A4 Poster'}
              </button>
              <button
                type="button"
                onClick={() => setPaperFormat('compact')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  paperFormat === 'compact'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isUrdu ? 'کاؤنٹر کارڈ' : 'Compact Card'}
              </button>
            </div>

            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={showTrimGuides}
                onChange={(e) => setShowTrimGuides(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-emerald-700 focus:ring-emerald-600"
              />
              <span>{isUrdu ? 'بارڈر گائیڈ' : 'Trim Guides'}</span>
            </label>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              aria-label="Close live preview modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Paper Sheet Preview Stage */}
        <div className="flex-1 overflow-y-auto bg-slate-200/80 dark:bg-slate-950/90 p-4 sm:p-8 flex justify-center items-start print:p-0 print:bg-white print:overflow-visible">
          <div
            className={`bg-white text-slate-900 shadow-xl print:shadow-none w-full printable-document transition-all ${
              paperFormat === 'a4'
                ? 'max-w-[660px] p-8 sm:p-12 space-y-6'
                : 'max-w-[430px] p-6 sm:p-8 space-y-4'
            } ${
              showTrimGuides
                ? 'border border-dashed border-slate-300 print:border-none'
                : 'border border-slate-200 print:border-none'
            }`}
          >
            {/* Top Brand Accent Bar */}
            <div
              className="w-full h-1.5 rounded-sm"
              style={{ backgroundColor: activeBorderColor }}
            />

            {/* Shop Identity & Title */}
            <div className="text-center space-y-1.5 pt-1">
              <div
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: activeBorderColor }}
              >
                <span>{shopName}</span>
                <span aria-hidden="true"> · </span>
                <span dir="ltr" className="font-mono">
                  {shopCode}
                </span>
              </div>

              <h3
                className={`font-extrabold text-slate-900 tracking-tight ${
                  paperFormat === 'a4' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                }`}
              >
                {isUrdu ? 'اسکین کریں اور فوری پرنٹ بھیجیں' : 'Scan to Upload & Print'}
              </h3>

              <p className="text-xs text-slate-600 max-w-md mx-auto">
                {isUrdu
                  ? 'واٹس ایپ یا کسی ایپ کی ضرورت نہیں · اپنے فون کیمرہ سے QR اسکین کر کے فائل بھیجیں'
                  : 'No app installation or WhatsApp sharing required — scan with your phone camera'}
              </p>
            </div>

            {/* Central Bordered QR Standee Frame */}
            <div className="flex justify-center">
              <div
                className={`inline-flex flex-col items-center rounded-2xl border-2 bg-white w-full ${
                  paperFormat === 'a4' ? 'p-5 max-w-[340px]' : 'p-4 max-w-[290px]'
                }`}
                style={{ borderColor: activeBorderColor }}
              >
                {(standeeQrDataUrl || fullPngDataUrl) && (
                  <img
                    src={standeeQrDataUrl || fullPngDataUrl}
                    alt={`Counter QR ${shopCode}`}
                    className={`mx-auto object-contain ${
                      paperFormat === 'a4' ? 'w-60 h-60' : 'w-48 h-48'
                    }`}
                  />
                )}

                {hasBelowLogo && (
                  <div className="mt-3 pt-3 border-t border-slate-200 w-full flex items-center justify-center">
                    <img
                      src={qrBranding.logoDataUrl}
                      alt="Business Logo"
                      className="max-h-12 max-w-[180px] object-contain"
                    />
                  </div>
                )}

                {trimmedDisclaimer && qrBranding.disclaimerPlacement === 'inside' && (
                  <div
                    dir={hasUrduDisclaimer ? 'rtl' : 'ltr'}
                    className={`mt-3 w-full px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-200 text-[11px] leading-snug text-slate-700 text-center break-words ${disclaimerFontClass}`}
                  >
                    {trimmedDisclaimer}
                  </div>
                )}
              </div>
            </div>

            {/* Counter Endpoint & Rates Strip */}
            <div className="text-center space-y-1.5">
              <div dir="ltr" className="font-mono text-[11px] text-slate-500 break-all">
                {counterUploadUrl}
              </div>
              <div className="text-xs font-semibold text-slate-700 tabular-nums">
                <span>B&amp;W: PKR {bwRatePkr}/pg</span>
                <span aria-hidden="true"> · </span>
                <span>Color: PKR {colorRatePkr}/pg</span>
                {duplexDiscountPct > 0 && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span>
                      {isUrdu
                        ? `ڈبل سائیڈ ${duplexDiscountPct}% رعایت`
                        : `Duplex ${duplexDiscountPct}% Off`}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Legal Disclaimer Placed Below QR Frame */}
            {trimmedDisclaimer && qrBranding.disclaimerPlacement === 'below' && (
              <div
                dir={hasUrduDisclaimer ? 'rtl' : 'ltr'}
                className="w-full max-w-lg mx-auto px-4 py-3 rounded-lg border bg-slate-50 text-xs leading-relaxed text-slate-700 text-center break-words"
                style={{ borderColor: `${activeBorderColor}45` }}
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-800 mb-1">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" style={{ color: activeBorderColor }} />
                  <span>{isUrdu ? 'قانونی و پرائیویسی نوٹس' : 'Legal & Privacy Notice'}</span>
                </div>
                <div className={disclaimerFontClass}>{trimmedDisclaimer}</div>
              </div>
            )}

            {/* 3-Step Scan Footer */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-800">
                <div>1. {isUrdu ? 'QR اسکین کریں' : 'Scan QR'}</div>
                <div>2. {isUrdu ? 'فائل / ٹیکسٹ بھیجیں' : 'Upload File'}</div>
                <div>3. {isUrdu ? 'ٹوکن پر پرنٹ لیں' : 'Collect Print'}</div>
              </div>
              <div className="text-center text-[10px] text-slate-500">
                {isUrdu
                  ? `اپ لوڈ کی گئی فائلیں ${retentionMinutes} منٹ بعد خودکار حذف ہو جاتی ہیں`
                  : `Uploaded documents auto-purge from shop memory after ${retentionMinutes} minutes`}
                {hasCenterLogo ? (isUrdu ? ' · مرکز لوگو ECC-H' : ' · High-ECC Logo Scannable') : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Confirmation Bar (Hidden when printing) */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 no-print shrink-0">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {isUrdu
              ? 'پرنٹ ڈائیلاگ کھولنے سے پہلے لوگو، رنگ اور قانونی عبارت کی تصدیق کر لیں۔'
              : 'Review final layout, logo placement, and disclaimer above before opening system print.'}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditCustomization}
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Palette className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{isUrdu ? 'ترمیم کریں' : 'Edit Customization'}</span>
            </button>

            {fullPngDataUrl && (
              <a
                href={fullPngDataUrl}
                download={`qr-${shopCode || 'counter'}.png`}
                className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{isUrdu ? 'PNG ڈاؤن لوڈ' : 'Download PNG'}</span>
              </a>
            )}

            <button
              type="button"
              onClick={onSystemPrint}
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'پرنٹ شروع کریں' : 'Print Now'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
