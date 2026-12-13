import React, { useEffect, useRef, useState } from 'react';
import { Printer, ExternalLink, Download, X, Loader2, AlertTriangle, FileText } from 'lucide-react';
import {
  buildUniversalPrintArtifact,
  callNativePrintOnly,
  GlobalPrintTriggerOptions,
  UniversalPrintArtifact,
} from '../utils/universalPrint';

interface GlobalPrintStudioModalProps {
  request: { nonce: number; options?: GlobalPrintTriggerOptions } | null;
  lang: 'ur' | 'en';
  onClose: () => void;
}

export const GlobalPrintStudioModal: React.FC<GlobalPrintStudioModalProps> = ({
  request,
  lang,
  onClose,
}) => {
  const isUrdu = lang === 'ur';
  const [loading, setLoading] = useState(false);
  const [artifact, setArtifact] = useState<UniversalPrintArtifact | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ownedBlobUrlRef = useRef<string | null>(null);
  const ownedSheetBlobUrlRef = useRef<string | null>(null);

  const revokeOwnedBlob = () => {
    if (ownedBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(ownedBlobUrlRef.current);
      } catch {
        // ignore
      }
      ownedBlobUrlRef.current = null;
    }
    if (ownedSheetBlobUrlRef.current) {
      try {
        URL.revokeObjectURL(ownedSheetBlobUrlRef.current);
      } catch {
        // ignore
      }
      ownedSheetBlobUrlRef.current = null;
    }
  };

  useEffect(() => {
    if (!request) {
      revokeOwnedBlob();
      setArtifact(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    revokeOwnedBlob();
    setArtifact(null);
    setError(null);
    setLoading(true);

    buildUniversalPrintArtifact(request.options)
      .then((built) => {
        if (cancelled) {
          if (built.revokeOnClose) {
            URL.revokeObjectURL(built.blobUrl);
          }
          if (built.revokePrintSheetOnClose && built.printSheetUrl) {
            URL.revokeObjectURL(built.printSheetUrl);
          }
          return;
        }
        if (built.revokeOnClose) {
          ownedBlobUrlRef.current = built.blobUrl;
        }
        if (built.revokePrintSheetOnClose && built.printSheetUrl) {
          ownedSheetBlobUrlRef.current = built.printSheetUrl;
        }
        setArtifact(built);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Universal print studio build error:', err);
        setError(
          isUrdu
            ? 'پرنٹ پری ویو تیار کرنے میں رکاوٹ پیش آئی۔ براہِ کرم Ctrl+P دبائیں یا براؤزر میں براہِ راست لنک کھولیں۔'
            : 'Could not render the print preview pages. Please press Ctrl+P / Cmd+P or open the portal directly in a browser tab.'
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [request, isUrdu]);

  useEffect(() => {
    return () => {
      revokeOwnedBlob();
    };
  }, []);

  if (!request) return null;

  const handleClose = () => {
    revokeOwnedBlob();
    onClose();
  };

  return (
    <div
      data-global-print-studio="true"
      className="no-print fixed inset-0 z-[95] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'پرنٹ پری ویو اسٹوڈیو' : 'Print Preview Studio'}
      onClick={handleClose}
    >
      <div
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        dir={isUrdu ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#064E3B] text-white flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <Printer className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold leading-tight truncate">
                {isUrdu
                  ? 'پرنٹ پری ویو اور فوری پرنٹ اسٹوڈیو'
                  : 'Print Preview & Instant Print Studio'}
              </h3>
              <p className="text-[11px] text-emerald-100/90 leading-snug">
                {isUrdu
                  ? 'ایمبیڈڈ پری ویو فریم میں براؤزر براہِ راست پرنٹ کی اجازت نہیں دیتا (چاہے پاپ اپ بلاکر بند ہو) — نیچے بٹن سے نئی ٹیب میں فوری پرنٹ ڈائیلاگ خود کھل جائے گا۔'
                  : 'Embedded preview frames restrict native print even with popups allowed — click below to open a tab that launches the Print dialog automatically.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {artifact?.blobUrl && (
              <>
                <a
                  href={artifact.printSheetUrl || artifact.blobUrl}
                  target="_blank"
                  rel="noopener"
                  className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isUrdu ? 'نئی ٹیب میں فوری پرنٹ کریں' : 'Open & Auto-Print Now'}
                  </span>
                </a>

                <a
                  href={artifact.blobUrl}
                  download={artifact.fileName}
                  className="px-3 h-9 rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5 shrink-0" />
                  <span>{isUrdu ? 'پرنٹ PDF ڈاؤن لوڈ' : 'Download Print PDF'}</span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={callNativePrintOnly}
              className="px-3 h-9 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-300/40 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              title="Ctrl+P / Cmd+P"
            >
              <Printer className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'دوبارہ پرنٹ (Ctrl+P)' : 'Print (Ctrl+P)'}</span>
            </button>

            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-950 text-white transition-colors"
              aria-label={isUrdu ? 'بند کریں' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-slate-200 dark:bg-slate-950 p-4 sm:p-6">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-700 dark:text-slate-200">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-700 dark:text-emerald-400" />
              <p className="text-sm font-semibold">
                {isUrdu
                  ? 'پرنٹ کے لیے صفحات تیار کیے جا رہے ہیں...'
                  : 'Preparing crisp print-ready pages...'}
              </p>
            </div>
          ) : error ? (
            <div className="max-w-lg mx-auto my-10 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : artifact?.isDirectPdf ? (
            <div className="w-full max-w-[840px] mx-auto bg-white rounded-xl shadow-xl border border-slate-300 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between gap-2 text-xs text-slate-700">
                <div className="flex items-center gap-2 font-semibold truncate">
                  <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span className="truncate">{artifact.fileName}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  {artifact.paperLabel}
                </span>
              </div>
              <iframe
                src={artifact.blobUrl}
                title={artifact.fileName}
                className="w-full h-[68vh] bg-white border-0"
              />
            </div>
          ) : artifact ? (
            <div className="space-y-6 flex flex-col items-center">
              {artifact.pageDataUrls.map((src, idx) => (
                <div
                  key={`global-print-page-${idx}`}
                  className="w-full max-w-[794px] bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden"
                >
                  <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-600 tabular-nums">
                    <span>
                      {isUrdu
                        ? `پرنٹ صفحہ ${idx + 1} از ${artifact.pageDataUrls.length}`
                        : `Print Page ${idx + 1} of ${artifact.pageDataUrls.length}`}
                    </span>
                    <span>{artifact.paperLabel}</span>
                  </div>
                  <img
                    src={src}
                    alt={`Print Page ${idx + 1}`}
                    className="w-full h-auto block bg-white"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
