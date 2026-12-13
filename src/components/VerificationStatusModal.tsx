import React from 'react';
import { VerifiedDeedRecord } from '../types';
import { JudicialSeal } from './JudicialSeal';
import {
  ShieldCheck,
  XCircle,
  AlertCircle,
  CheckCircle2,
  X,
  Hash,
  Building,
  Calendar,
  FileText,
  Lock,
  Loader2,
  Printer,
  Copy,
  Check,
} from 'lucide-react';

interface VerificationStatusModalProps {
  isOpen: boolean;
  serialQuery: string;
  isLoading: boolean;
  verifiedDeed: VerifiedDeedRecord | null;
  lang: 'ur' | 'en';
  onClose: () => void;
}

export const VerificationStatusModal: React.FC<VerificationStatusModalProps> = ({
  isOpen,
  serialQuery,
  isLoading,
  verifiedDeed,
  lang,
  onClose,
}) => {
  const [linkCopied, setLinkCopied] = React.useState(false);

  if (!isOpen) return null;
  const isUrdu = lang === 'ur';
  const isValid = verifiedDeed?.status === 'valid';

  const handleCopyVerifyLink = async () => {
    if (!verifiedDeed) return;
    try {
      const url = `${window.location.origin}/?verify=${encodeURIComponent(verifiedDeed.serialNumber)}`;
      await navigator.clipboard.writeText(url);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 print-modal-root"
      dir={isUrdu ? 'rtl' : 'ltr'}
    >
      <div
        className={`w-full max-w-xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 print-modal-shell printable-document print:text-slate-900 print:bg-white ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Top Portal Identity Strip */}
        <div className="print-doc-header print-force-light p-5 bg-gradient-to-l from-emerald-50 via-white to-amber-50/70 dark:from-[#0B172A] dark:via-[#0E1E36] dark:to-[#043624] text-slate-900 dark:text-white border-b border-emerald-200/80 dark:border-emerald-900/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <JudicialSeal className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold">
                {isUrdu ? 'ڈیجیٹل دستاویز تصدیقی اسٹیٹس' : 'DEED WRITER · SECURE VERIFICATION STATUS'}
              </div>
              <h2 className="text-base sm:text-lg font-bold font-serif truncate">
                {isUrdu ? 'جاری شدہ دستاویز کی آن لائن تصدیق' : 'Issued Deed Authenticity Record'}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close'}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 no-print"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="print-force-light p-5 sm:p-6 print:p-0 space-y-5">
          {isLoading ? (
            <div className="py-12 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-emerald-700 dark:text-emerald-400 animate-spin mx-auto" />
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {isUrdu
                  ? `سیریل نمبر ${serialQuery} کی رجسٹری سے تصدیق جاری ہے...`
                  : `Verifying serial ${serialQuery} against portal registry...`}
              </p>
            </div>
          ) : verifiedDeed ? (
            <>
              {/* Result Status Banner */}
              <div
                className={`p-4 rounded-xl border flex items-start gap-3 ${
                  isValid
                    ? 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-200 dark:border-emerald-700/60 text-emerald-950 dark:text-emerald-100'
                    : 'bg-rose-50 dark:bg-rose-950/45 border-rose-200 dark:border-rose-700/60 text-rose-950 dark:text-rose-100'
                }`}
              >
                {isValid ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 min-w-0">
                  <div className="font-bold text-sm sm:text-base">
                    {isValid
                      ? isUrdu
                        ? 'مستند اور فعال دستاویز (Verified Authentic Deed)'
                        : 'Verified Authentic & Active Deed'
                      : isUrdu
                      ? 'منسوخ شدہ دستاویز (Revoked / Cancelled)'
                      : 'Revoked / Cancelled Document'}
                  </div>
                  <p className="text-xs opacity-90 leading-relaxed">
                    {isValid
                      ? isUrdu
                        ? 'یہ دستاویز مجاہد ایوب انٹرپرائزز پورٹل کے مجاز وینڈر کے تحت باقاعدہ سیریل نمبر کے ساتھ محفوظ ہے۔'
                        : 'This document serial number matches an authentic record issued through an authorized portal vendor.'
                      : isUrdu
                      ? 'خبردار: یہ دستاویز جاری کنندہ کی جانب سے منسوخ کر دی گئی ہے۔'
                      : 'Notice: This deed serial has been marked as revoked or cancelled in the portal registry.'}
                  </p>
                </div>
              </div>

              {/* Metadata Registry Grid */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/80 dark:divide-slate-800 text-xs">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Hash className="w-3.5 h-3.5" />
                    <span>
                      {verifiedDeed.recordSource === 'normal_transaction'
                        ? isUrdu
                          ? 'ٹرانزیکشن / رسید نمبر'
                          : 'Transaction Code'
                        : isUrdu
                        ? 'سیریل نمبر'
                        : 'Serial Number'}
                    </span>
                  </span>
                  <span className="font-mono font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                    {verifiedDeed.serialNumber}
                  </span>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'دستاویز کا عنوان' : 'Document Title'}</span>
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white text-end">
                    {isUrdu && verifiedDeed.templateTitleUr
                      ? verifiedDeed.templateTitleUr
                      : verifiedDeed.templateTitle}
                  </span>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5 shrink-0">
                    <Building className="w-3.5 h-3.5" />
                    <span>
                      {verifiedDeed.recordSource === 'normal_transaction'
                        ? isUrdu
                          ? 'اجرا چینل'
                          : 'Issuing Channel'
                        : isUrdu
                        ? 'جاری کنندہ وینڈر'
                        : 'Issuing Vendor'}
                    </span>
                  </span>
                  <span className="font-medium text-slate-900 dark:text-white text-end">
                    {verifiedDeed.vendorBusinessName}{' '}
                    <span className="font-mono text-emerald-700 dark:text-emerald-400">
                      ({verifiedDeed.vendorCode})
                    </span>
                  </span>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'تاریخِ اجرا' : 'Issued Date'}</span>
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                    {verifiedDeed.issuedDate ? verifiedDeed.issuedDate.split('T')[0] : 'N/A'}
                  </span>
                </div>

                {verifiedDeed.checksum && (
                  <div className="p-3.5 flex items-center justify-between gap-3">
                    <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'ڈیجیٹل انٹیگریٹی سیل' : 'Integrity Seal'}</span>
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {verifiedDeed.checksum}
                      </span>
                      {verifiedDeed.checksumMatched === true && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                          {isUrdu ? 'مصدقہ' : 'MATCHED'}
                        </span>
                      )}
                      {verifiedDeed.checksumMatched === false && (
                        <span className="px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[10px] font-bold">
                          {isUrdu ? 'متغیر سیل' : 'MISMATCH'}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Confidentiality Assurance */}
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/70 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>
                  {isUrdu
                    ? 'کلائنٹ کا شناختی کارڈ نمبر، موبائل اور نجی شرائط پرائیویسی پالیسی کے تحت مخفی رکھی گئی ہیں۔'
                    : 'Private party CNIC, mobile, and contract particulars remain protected under portal confidentiality rules.'}
                </span>
              </div>
            </>
          ) : (
            <div className="p-6 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 text-center space-y-2.5">
              <AlertCircle className="w-9 h-9 text-amber-600 dark:text-amber-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'ریکارڈ دستیاب نہیں ہے' : 'No Matching Record Found'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? `سیریل نمبر "${serialQuery}" پورٹل رجسٹری میں موجود نہیں ہے۔ براہ کرم دستاویز پر درج صحیح سیریل نمبر چیک کریں۔`
                  : `Serial "${serialQuery}" could not be found in the verified portal registry. Confirm the exact serial code printed on the deed.`}
              </p>
            </div>
          )}

          {/* Print-Only Verification Slip Footer */}
          <div className="print-only print-doc-footer border-t border-slate-300 pt-3 mt-4 text-[10px] font-mono text-slate-600">
            <div className="flex items-center justify-between gap-2">
              <span>DEED WRITER · Mujahid Ayub Enterprises</span>
              <span dir="ltr">Verified: {new Date().toISOString().split('T')[0]}</span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 no-print">
            {verifiedDeed ? (
              <div className="flex flex-wrap items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'تصدیقی رسید پرنٹ' : 'Print Status'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyVerifyLink}
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  {linkCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>
                    {linkCopied
                      ? isUrdu
                        ? 'لنک کاپی ہو گیا'
                        : 'Link Copied'
                      : isUrdu
                      ? 'تصدیقی لنک کاپی'
                      : 'Copy Verify Link'}
                  </span>
                </button>
              </div>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors no-print"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isUrdu ? 'پورٹل پر واپس جائیں' : 'Return to Portal'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
