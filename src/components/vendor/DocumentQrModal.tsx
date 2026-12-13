import React, { useEffect, useState } from 'react';
import { VendorGeneratedDocument } from '../../types';
import {
  buildDeedVerificationUrl,
  computeDeedChecksum,
  createDeedStickerPngDataUrl,
  generateDeedQrDataUrl,
} from '../../utils/deedQr';
import {
  X,
  QrCode,
  Download,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  XCircle,
  Hash,
  Calendar,
} from 'lucide-react';

interface DocumentQrModalProps {
  isOpen: boolean;
  document: VendorGeneratedDocument | null;
  lang: 'ur' | 'en';
  onClose: () => void;
  onOpenVerificationPage?: (serialNumber: string) => void;
}

export const DocumentQrModal: React.FC<DocumentQrModalProps> = ({
  isOpen,
  document: doc,
  lang,
  onClose,
  onOpenVerificationPage,
}) => {
  const isUrdu = lang === 'ur';
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const serialNumber = doc?.serial_number || '';
  const checksum = serialNumber
    ? computeDeedChecksum(serialNumber, doc?.final_rendered_text)
    : '';
  const verifyUrl = serialNumber
    ? buildDeedVerificationUrl(serialNumber, { checksum })
    : '';

  useEffect(() => {
    if (!isOpen || !serialNumber) {
      setQrDataUrl('');
      return;
    }
    let active = true;
    generateDeedQrDataUrl(serialNumber, {
      size: 512,
      margin: 2,
      checksum,
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [isOpen, serialNumber, checksum]);

  if (!isOpen || !doc) return null;

  const isCancelled = doc.status === 'cancelled';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQrPng = async () => {
    if (!qrDataUrl) return;
    try {
      const exportUrl = await createDeedStickerPngDataUrl({
        serialNumber,
        title: doc.form_title || '',
        statusLabel: isCancelled
          ? 'STATUS: REVOKED / CANCELLED'
          : `STATUS: AUTHENTIC (${doc.status.toUpperCase()})`,
        isRevoked: isCancelled,
        checksum,
      });
      const a = window.document.createElement('a');
      a.href = exportUrl || qrDataUrl;
      a.download = `Verification_QR_${serialNumber}.png`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
    } catch {
      const fallbackA = window.document.createElement('a');
      fallbackA.href = qrDataUrl;
      fallbackA.download = `Verification_QR_${serialNumber}.png`;
      window.document.body.appendChild(fallbackA);
      fallbackA.click();
      window.document.body.removeChild(fallbackA);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-150"
      dir={isUrdu ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {isUrdu ? 'دستاویز کی QR تصدیق و ڈاؤن لوڈ' : 'Document Verification QR Code'}
              </h3>
              <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                {serialNumber} · {doc.vendor_code || 'VENDOR'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Status Banner */}
          <div
            className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
              isCancelled
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-700/60 text-rose-900 dark:text-rose-200'
                : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/60 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isCancelled ? (
                <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              )}
              <span className="font-bold truncate">
                {isCancelled
                  ? isUrdu
                    ? 'منسوخ شدہ دستاویز (Revoked Record)'
                    : 'Revoked / Cancelled Deed'
                  : isUrdu
                  ? 'مستند فعال دستاویز (Verified Authentic)'
                  : 'Authentic Registered Portal Deed'}
              </span>
            </div>
            <span className="font-mono text-[11px] font-bold uppercase shrink-0">
              {doc.status}
            </span>
          </div>

          {/* QR Code Showcase */}
          <div className="flex flex-col items-center justify-center p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
            {qrDataUrl ? (
              <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <img
                  src={qrDataUrl}
                  alt={`Verification QR for ${serialNumber}`}
                  className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
                />
              </div>
            ) : (
              <div className="w-48 h-48 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            )}

            <div className="text-center space-y-1">
              <div className="font-serif font-bold text-sm text-slate-900 dark:text-white">
                {doc.language === 'ur' ? doc.form_title_ur : doc.form_title}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                  <Hash className="w-3 h-3" />
                  {serialNumber}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {doc.created_at.split('T')[0]}
                </span>
                {checksum && (
                  <>
                    <span>·</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-bold">
                      {checksum}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Secure Verification Link Preview + Copy */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 block">
              {isUrdu ? 'محفوظ تصدیقی لنک (QR Redirect URL)' : 'Secure Verification Status URL'}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                dir="ltr"
                value={verifyUrl}
                className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-[11px] font-mono text-slate-700 dark:text-slate-300 select-all"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کاپی' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadQrPng}
              disabled={!qrDataUrl}
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 disabled:opacity-50 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'QR کارڈ ڈاؤن لوڈ (PNG)' : 'Download QR Code (PNG)'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenVerificationPage) {
                  onOpenVerificationPage(serialNumber);
                } else if (typeof window !== 'undefined') {
                  window.location.assign(verifyUrl);
                }
              }}
              className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'تصدیقی صفحہ دیکھیں' : 'Open Status Page'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
