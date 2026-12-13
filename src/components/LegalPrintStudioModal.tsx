import React from 'react';
import { Printer, ExternalLink, Download, X, Loader2, AlertTriangle } from 'lucide-react';
import { callNativePrintOnly } from '../utils/universalPrint';

export interface LegalPrintStudioState {
  open: boolean;
  loading: boolean;
  blobUrl: string | null;
  printSheetUrl?: string | null;
  fileName: string;
  pageDataUrls: string[];
  paperLabel?: string;
  error: string | null;
}

export const INITIAL_LEGAL_PRINT_STUDIO_STATE: LegalPrintStudioState = {
  open: false,
  loading: false,
  blobUrl: null,
  printSheetUrl: null,
  fileName: 'Legal_Document.pdf',
  pageDataUrls: [],
  error: null,
};

interface LegalPrintStudioModalProps {
  state: LegalPrintStudioState;
  isUrdu: boolean;
  onClose: () => void;
}

export const LegalPrintStudioModal: React.FC<LegalPrintStudioModalProps> = ({
  state,
  isUrdu,
  onClose,
}) => {
  if (!state.open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-[70] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={isUrdu ? 'دستاویز پرنٹ پری ویو اسٹوڈیو' : 'Document Print Preview Studio'}
      onClick={onClose}
    >
      <div
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3.5 bg-[#064E3B] text-white flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <Printer className="w-5 h-5 text-amber-300 shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold leading-tight truncate">
                {isUrdu
                  ? 'دستاویز پرنٹ پری ویو اور پرنٹ اسٹوڈیو'
                  : 'Document Print Preview & Print Studio'}
              </h3>
              <p className="text-[11px] text-emerald-100/90 leading-snug">
                {isUrdu
                  ? 'ایمبیڈڈ پری ویو فریم میں براؤزر براہِ راست پرنٹ کی اجازت نہیں دیتا (چاہے پاپ اپ بلاکر بند ہو) — نیچے بٹن سے نئی ٹیب میں فوری پرنٹ ڈائیلاگ خود کھل جائے گا۔'
                  : 'Embedded preview frames restrict native print even with popups allowed — click below to open a tab that launches the Print dialog automatically.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {state.blobUrl && (
              <>
                <a
                  href={state.printSheetUrl || state.blobUrl}
                  target="_blank"
                  rel="noopener"
                  className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  <span>{isUrdu ? 'نئی ٹیب میں فوری پرنٹ کریں' : 'Open & Auto-Print Now'}</span>
                </a>

                <a
                  href={state.blobUrl}
                  download={state.fileName}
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
              onClick={onClose}
              className="p-1.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-950 text-white transition-colors"
              aria-label={isUrdu ? 'بند کریں' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-200 dark:bg-slate-950 p-4 sm:p-6">
          {state.loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-700 dark:text-slate-200">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-700 dark:text-emerald-400" />
              <p className="text-sm font-semibold">
                {isUrdu ? 'پرنٹ کے لیے صفحات تیار کیے جا رہے ہیں...' : 'Preparing print-ready pages...'}
              </p>
            </div>
          ) : state.error ? (
            <div className="max-w-lg mx-auto my-10 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span>{state.error}</span>
            </div>
          ) : (
            <div className="space-y-6 flex flex-col items-center">
              {state.pageDataUrls.map((src, idx) => (
                <div
                  key={`legal-print-page-${idx}`}
                  className="w-full max-w-[794px] bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden"
                >
                  <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-600 tabular-nums">
                    <span>
                      {isUrdu
                        ? `پرنٹ صفحہ ${idx + 1} از ${state.pageDataUrls.length}`
                        : `Print Page ${idx + 1} of ${state.pageDataUrls.length}`}
                    </span>
                    <span>{state.paperLabel || 'A4 / Legal'}</span>
                  </div>
                  <img
                    src={src}
                    alt={`Document Page ${idx + 1}`}
                    className="w-full h-auto block bg-white"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
