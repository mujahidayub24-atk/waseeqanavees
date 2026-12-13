import React, { useState, useMemo, useEffect } from 'react';
import { User, NormalUserTransaction } from '../types';
import { StorageService, formatPricePkr } from '../services/storage';
import {
  computeDeedChecksum,
  createDeedStickerPngDataUrl,
  generateDeedQrDataUrl,
} from '../utils/deedQr';
import {
  buildLegalDocumentPdf,
  DEFAULT_PDF_PRINT_SETTINGS,
  detectIsUrduText,
  exportNormalTransactionToPdf,
} from '../utils/legalPdfExport';
import {
  LegalPrintStudioModal,
  INITIAL_LEGAL_PRINT_STUDIO_STATE,
  type LegalPrintStudioState,
} from './LegalPrintStudioModal';
import { UserProfilePrintModal } from './UserProfilePrintModal';
import { JudicialSeal } from './JudicialSeal';
import { PrintableLegalBody } from './PrintableLegalBody';
import {
  X,
  Receipt,
  Printer,
  CheckCircle2,
  Clock,
  XCircle,
  Lock,
  ArrowLeft,
  ArrowRight,
  FileText,
  QrCode,
  Download,
  Loader2,
} from 'lucide-react';

interface NormalUserTransactionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  lang: 'ur' | 'en';
  onChanged?: () => void;
}

export const NormalUserTransactionsModal: React.FC<NormalUserTransactionsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  lang,
  onChanged,
}) => {
  const isUrdu = lang === 'ur';
  const [statusFilter, setStatusFilter] = useState<'all' | 'Paid' | 'Pending' | 'Rejected'>('all');
  const [selectedTx, setSelectedTx] = useState<NormalUserTransaction | null>(null);
  const [selectedQrUrl, setSelectedQrUrl] = useState<string>('');
  const [exportingTxPdfId, setExportingTxPdfId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [printStudioState, setPrintStudioState] = useState<LegalPrintStudioState>(
    INITIAL_LEGAL_PRINT_STUDIO_STATE
  );
  const [profilePrintOpen, setProfilePrintOpen] = useState(false);

  useEffect(() => {
    const url = printStudioState.blobUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [printStudioState.blobUrl]);

  const settings = StorageService.getSettings();
  const billingCfg = settings.normal_user_billing;

  const transactions = useMemo(() => {
    if (!isOpen || !currentUser) return [];
    return StorageService.getNormalUserTransactions(currentUser.id);
  }, [isOpen, currentUser, tick]);

  const selectedChecksum = selectedTx
    ? computeDeedChecksum(selectedTx.transaction_number, selectedTx.rendered_text)
    : '';

  useEffect(() => {
    if (!isOpen || !selectedTx || selectedTx.payment_status !== 'Paid' || !selectedTx.print_unlocked) {
      setSelectedQrUrl('');
      return;
    }
    let active = true;
    generateDeedQrDataUrl(selectedTx.transaction_number, {
      size: 160,
      margin: 1,
      checksum: selectedChecksum,
    })
      .then((url) => {
        if (active) setSelectedQrUrl(url);
      })
      .catch(() => {
        if (active) setSelectedQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, selectedTx?.id, selectedTx?.transaction_number, selectedChecksum]);

  if (!isOpen || !currentUser) return null;

  const filtered = transactions.filter((t) =>
    statusFilter === 'all' ? true : t.payment_status === statusFilter
  );

  const paidCount = transactions.filter((t) => t.payment_status === 'Paid' && t.print_unlocked).length;
  const pendingCount = transactions.filter((t) => t.payment_status === 'Pending').length;
  const totalPaidAmount = transactions
    .filter((t) => t.payment_status === 'Paid')
    .reduce((sum, t) => sum + (t.amount_pkr || 0), 0);

  const openTxPrintFallback = async (tx: NormalUserTransaction) => {
    setPrintStudioState({
      open: true,
      loading: true,
      blobUrl: null,
      fileName: `${tx.transaction_number}.pdf`,
      pageDataUrls: [],
      paperLabel: 'A4 (210 × 297 mm)',
      error: null,
    });
    try {
      const tpl = StorageService.getLegalTemplates().find((t) => t.id === tx.template_id);
      const cat = StorageService.getCategories().find((c) => c.id === tx.category_id);
      const sub = StorageService.getSubcategories().find((s) => s.id === tx.subcategory_id);
      const bodyLang = tpl?.language || (detectIsUrduText(tx.rendered_text, 'en') ? 'ur' : 'en');
      const checksum = computeDeedChecksum(tx.transaction_number, tx.rendered_text);
      const txPrintSettings = StorageService.getPrintSettings(tx.category_id);
      const built = await buildLegalDocumentPdf({
        title: tx.template_title,
        titleUr: tx.template_title_ur,
        categoryName: cat?.name || tx.category_name,
        categoryNameUr: cat?.name_ur || tx.category_name_ur,
        subcategoryName: sub?.name || tx.template_title,
        subcategoryNameUr: sub?.name_ur || tx.template_title_ur,
        language: bodyLang,
        uiLanguage: lang,
        bodyText: tx.rendered_text,
        serialNumber: tx.transaction_number,
        receiptNumber: tx.receipt_number,
        issuedDate: tx.created_at.split('T')[0],
        status: tx.payment_status === 'Paid' ? 'paid' : 'draft',
        vendorName: currentUser?.full_name || 'Portal User',
        businessName: 'DEED WRITER · Self-Service Portal',
        printSettings: txPrintSettings,
        showExecutionBoxes: Boolean(txPrintSettings.includeExecutionBoxes),
        checksum,
        fileNameBase: `${tx.transaction_number}_${tx.template_title}`,
      });
      const blobUrl = URL.createObjectURL(built.pdf.output('blob'));
      setPrintStudioState({
        open: true,
        loading: false,
        blobUrl,
        fileName: built.fileName,
        pageDataUrls: built.pageDataUrls,
        paperLabel: 'A4 (210 × 297 mm)',
        error: null,
      });
    } catch (err) {
      console.error('Normal user Print fallback error:', err);
      setPrintStudioState((prev) => ({
        ...prev,
        open: true,
        loading: false,
        error: isUrdu
          ? 'پرنٹ پری ویو تیار کرنے میں مسئلہ پیش آیا۔ براہ کرم PDF ڈاؤن لوڈ یا Ctrl+P استعمال کریں۔'
          : 'Could not prepare print preview pages. Please press Ctrl+P / Cmd+P or use Download PDF.',
      }));
    }
  };

  const handleReprint = (tx: NormalUserTransaction) => {
    if (tx.payment_status !== 'Paid' || !tx.print_unlocked) return;
    const updated = StorageService.recordNormalUserPrint(tx.id);
    if (updated) setSelectedTx(updated);
    setTick((n) => n + 1);
    onChanged?.();

    let printStarted = false;
    const onBeforePrint = () => {
      printStarted = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });

    try {
      window.print();
    } catch {
      printStarted = false;
    }

    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!printStarted) {
        void openTxPrintFallback(updated || tx);
      }
    }, 180);
  };

  const handleDownloadTxSticker = async (tx: NormalUserTransaction) => {
    const checksum = computeDeedChecksum(tx.transaction_number, tx.rendered_text);
    const pngUrl = await createDeedStickerPngDataUrl({
      serialNumber: tx.transaction_number,
      title: tx.template_title,
      statusLabel: `STATUS: PAID & VERIFIED (${tx.receipt_number || 'UNLOCKED'})`,
      checksum,
    });
    if (!pngUrl) return;
    const a = window.document.createElement('a');
    a.href = pngUrl;
    a.download = `Verification_QR_${tx.transaction_number}.png`;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
  };

  const handleDownloadTxPdf = async (tx: NormalUserTransaction) => {
    if (tx.payment_status !== 'Paid' || !tx.print_unlocked) return;
    setExportingTxPdfId(tx.id);
    try {
      const tpl = StorageService.getLegalTemplates().find((t) => t.id === tx.template_id);
      const cat = StorageService.getCategories().find((c) => c.id === tx.category_id);
      const sub = StorageService.getSubcategories().find((s) => s.id === tx.subcategory_id);
      await exportNormalTransactionToPdf(tx, currentUser, lang, {
        template: tpl,
        category: cat,
        subcategory: sub,
        printSettings: StorageService.getPrintSettings(tx.category_id),
      });
    } catch (err) {
      console.error('Normal user PDF export failed:', err);
    } finally {
      setExportingTxPdfId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print-modal-root"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-4xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-slate-900 dark:text-white print-modal-shell ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-50 via-white to-amber-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                {isUrdu ? 'نارمل یوزر بلنگ · فی ٹرانزیکشن اکاؤنٹ' : 'NORMAL USER · PAY-PER-TRANSACTION LEDGER'}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {isUrdu ? 'میری ٹرانزیکشنز اور پرنٹ رسیدیں' : 'My Document Transactions & Print Receipts'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setProfilePrintOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'میری پروفائل پرنٹ' : 'Print My Profile'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              aria-label={isUrdu ? 'بند کریں' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-5">
          {selectedTx ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 no-print">
                <button
                  type="button"
                  onClick={() => setSelectedTx(null)}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 text-slate-800 dark:text-slate-200"
                >
                  {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                  <span>{isUrdu ? 'فہرست پر واپس' : 'Back to Transactions'}</span>
                </button>

                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="text-xs font-mono text-emerald-900 dark:text-emerald-300">
                    {selectedTx.transaction_number} · {selectedTx.receipt_number || 'PAID'} · {formatPricePkr(selectedTx.amount_pkr)}
                  </div>
                  {selectedQrUrl && (
                    <button
                      type="button"
                      onClick={() => handleDownloadTxSticker(selectedTx)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-bold text-xs inline-flex items-center gap-1.5 hover:bg-emerald-50 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'QR ڈاؤن لوڈ' : 'QR Sticker'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={exportingTxPdfId === selectedTx.id}
                    onClick={() => handleDownloadTxPdf(selectedTx)}
                    className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-600 text-amber-900 dark:text-amber-200 font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-60 transition-colors"
                  >
                    {exportingTxPdfId === selectedTx.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>{isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ' : 'Download PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReprint(selectedTx)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{isUrdu ? 'دستاویز پرنٹ کریں' : 'Print Unlocked Document'}</span>
                  </button>
                </div>
              </div>

              {/* Printable Sheet with Verification QR Footer */}
              {(() => {
                const txPs = StorageService.getPrintSettings(selectedTx.category_id);
                const txIsUrdu = detectIsUrduText(selectedTx.rendered_text, 'en');
                const safeTopMm = Math.max(10, Math.min(140, Number(txPs.marginTop ?? 18)));
                const safeBottomMm = Math.max(12, Math.min(50, Number(txPs.marginBottom ?? 18)));
                const safeLeftMm = Math.max(10, Math.min(45, Number(txPs.marginLeft ?? 18)));
                const safeRightMm = Math.max(10, Math.min(45, Number(txPs.marginRight ?? 18)));
                const continuationTopMm =
                  txPs.marginPreset === 'stamp_paper' || safeTopMm >= 50 ? 18 : safeTopMm;
                const hasTopQr =
                  Boolean(selectedQrUrl) &&
                  txPs.showQrCode !== false &&
                  txPs.qrPosition === 'top-end';
                const issuedDateStr = (selectedTx.created_at || new Date().toISOString()).split('T')[0];

                return (
                  <>
                    <style>{`
                      @page {
                        size: ${txPs.paperSize === 'legal' ? 'legal' : 'A4'} portrait;
                        margin: ${continuationTopMm}mm ${safeRightMm}mm ${safeBottomMm}mm ${safeLeftMm}mm;
                      }
                      @page :first {
                        margin-top: ${safeTopMm}mm;
                      }
                      @media print {
                        #printable-legal-document {
                          padding: 0 !important;
                          min-height: 0 !important;
                          max-width: none !important;
                          width: 100% !important;
                          border: none !important;
                          border-radius: 0 !important;
                          box-shadow: none !important;
                        }
                      }
                    `}</style>
                    <div
                      id="printable-legal-document"
                      data-paper-size={txPs.paperSize}
                      dir={txIsUrdu ? 'rtl' : 'ltr'}
                      style={{
                        minHeight: txPs.paperSize === 'legal' ? '356mm' : '297mm',
                        maxWidth: txPs.paperSize === 'legal' ? '216mm' : '210mm',
                        paddingTop: `${safeTopMm}mm`,
                        paddingBottom: `${safeBottomMm}mm`,
                        paddingLeft: `${safeLeftMm}mm`,
                        paddingRight: `${safeRightMm}mm`,
                      }}
                      className={`relative mx-auto rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-sm text-sm printable-document ${
                        txIsUrdu ? 'font-urdu' : 'font-serif'
                      }`}
                    >
                      {/* Optional Top Corner QR Verification Badge */}
                      {hasTopQr && selectedQrUrl && (
                        <div className="print-top-qr absolute top-4 end-4 z-20 flex flex-col items-center bg-white/95 p-1.5 rounded border border-slate-300 shadow-2xs">
                          <img
                            src={selectedQrUrl}
                            alt={`Verification QR ${selectedTx.transaction_number}`}
                            className="w-14 h-14"
                          />
                          <span className="text-[7px] font-mono text-slate-700 mt-0.5 uppercase">
                            {selectedTx.transaction_number}
                          </span>
                          <span className="text-[6px] font-mono text-slate-500 uppercase">
                            {selectedChecksum}
                          </span>
                        </div>
                      )}

                      {/* Optional Background Watermark Seal */}
                      {txPs.showWatermark && (
                        <div className="print-watermark absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none select-none overflow-hidden">
                          <JudicialSeal className="w-[460px] h-[460px]" />
                        </div>
                      )}

                      {/* Document Heading (Official vs Standard Clean Header) */}
                      {txPs.templateStyle === 'official' ? (
                        <>
                          <div
                            className={`print-doc-header border-b-2 border-slate-900 pb-3.5 mb-5 text-center space-y-1.5 relative z-10 ${
                              hasTopQr ? 'print-header-qr-safe' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2 text-[10px] font-mono text-slate-500 uppercase tracking-widest gap-2">
                              <span>{txIsUrdu ? 'وثیقہ نویس (DEED WRITER)' : 'DEED WRITER (وثیقہ نویس)'}</span>
                              <span>Mujahid Ayub Enterprises</span>
                              <span dir="ltr">{issuedDateStr}</span>
                            </div>
                            <div className="flex items-center justify-center gap-3">
                              <div className="w-11 h-11 shrink-0">
                                <JudicialSeal className="w-11 h-11" />
                              </div>
                              <div>
                                <h1 className="text-lg sm:text-xl font-bold tracking-tight font-serif text-slate-900">
                                  {txIsUrdu ? 'وثیقہ نویس (DEED WRITER)' : 'DEED WRITER (وثیقہ نویس)'}
                                </h1>
                                <p className="text-[11px] text-slate-600 font-sans tracking-wide">
                                  {txIsUrdu
                                    ? 'مجاہد ایوب انٹرپرائزز – نجی معاہدات و قانونی دستاویزات پورٹل'
                                    : 'Mujahid Ayub Enterprises – Private Deeds & Legal Documentation Portal'}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="print-doc-title-banner text-center mb-5 py-2.5 px-4 bg-slate-100/80 border-y border-slate-300 rounded relative z-10">
                            <h2
                              className={`text-lg sm:text-xl font-bold text-slate-950 ${
                                txIsUrdu ? 'font-urdu' : 'font-serif'
                              }`}
                            >
                              {txIsUrdu
                                ? selectedTx.template_title_ur || selectedTx.template_title
                                : selectedTx.template_title}
                            </h2>
                            <div className="text-[11px] text-slate-600 mt-0.5 flex flex-wrap items-center justify-center gap-2 font-mono">
                              <span dir="ltr">{selectedTx.transaction_number}</span>
                              {selectedTx.receipt_number && (
                                <>
                                  <span>·</span>
                                  <span dir="ltr">{selectedTx.receipt_number}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div
                          className={`print-doc-header mb-5 pb-3 border-b border-slate-300 text-center relative z-10 ${
                            hasTopQr ? 'print-header-qr-safe' : ''
                          }`}
                        >
                          <h2
                            className={`text-lg sm:text-xl font-bold text-slate-950 ${
                              txIsUrdu ? 'font-urdu' : 'font-serif'
                            }`}
                          >
                            {txIsUrdu
                              ? selectedTx.template_title_ur || selectedTx.template_title
                              : selectedTx.template_title}
                          </h2>
                          <div
                            className={`text-[11px] text-slate-600 mt-1 flex flex-wrap items-center justify-center gap-2.5 ${
                              txIsUrdu ? 'font-urdu' : 'font-mono'
                            }`}
                          >
                            <span dir="ltr" className="font-mono">
                              {selectedTx.transaction_number}
                            </span>
                            {selectedTx.receipt_number && (
                              <>
                                <span>·</span>
                                <span dir="ltr" className="font-mono">
                                  {selectedTx.receipt_number}
                                </span>
                              </>
                            )}
                            <span>·</span>
                            <span dir="ltr" className="font-mono">
                              {issuedDateStr}
                            </span>
                          </div>
                        </div>
                      )}

                      <PrintableLegalBody text={selectedTx.rendered_text} isUrdu={txIsUrdu} className="my-4" />

                      <div className="print-footer-group relative z-10 mt-7 break-inside-avoid">
                        <div className="print-doc-footer pt-3 border-t border-slate-300 text-[10px] text-slate-600 flex items-center justify-between gap-2 flex-wrap break-inside-avoid">
                          <span className={txIsUrdu ? 'font-urdu text-[11px]' : 'font-mono'}>
                            {txIsUrdu
                              ? 'وثیقہ نویس · مجاہد ایوب انٹرپرائزز'
                              : 'DEED WRITER · Mujahid Ayub Enterprises'}
                          </span>
                          <span dir="ltr" className="font-mono">
                            {selectedTx.transaction_number}
                          </span>
                          <span dir="ltr" className="font-mono">
                            {issuedDateStr}
                          </span>
                        </div>

                        {selectedQrUrl && txPs.showQrCode !== false && txPs.qrPosition !== 'top-end' && (
                          <div
                            dir="ltr"
                            className={`print-qr-footer mt-3.5 pt-3 border-t border-dashed border-slate-300 flex items-center justify-between gap-4 font-sans break-inside-avoid ${
                              txPs.qrPosition === 'bottom-start' ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            <div className="text-[11px] font-mono text-slate-700 space-y-0.5">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <QrCode className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                <span>VERIFIED DIGITAL DEED QR</span>
                              </div>
                              <div>Transaction ID: {selectedTx.transaction_number}</div>
                              {selectedTx.receipt_number && <div>Receipt: {selectedTx.receipt_number}</div>}
                              <div>Integrity Seal: {selectedChecksum}</div>
                              <div className="text-[10px] text-slate-500">
                                Scan QR or click Verify on portal homepage to confirm authenticity.
                              </div>
                            </div>
                            <div className="p-1.5 bg-white border border-slate-300 rounded-lg shrink-0">
                              <img
                                src={selectedQrUrl}
                                alt={`Verification QR ${selectedTx.transaction_number}`}
                                className="w-16 h-16"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          ) : (
            <>
              {/* Billing Rule Banner */}
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 flex flex-wrap items-center justify-between gap-3 no-print">
                <div className="text-xs text-amber-950 dark:text-amber-100 leading-relaxed max-w-2xl">
                  <div className="font-bold mb-0.5">
                    {isUrdu
                      ? `فی دستاویز ٹرانزیکشن فیس: ${formatPricePkr(billingCfg?.per_transaction_fee_pkr ?? 250)}`
                      : `Standard Per-Transaction Print Fee: ${formatPricePkr(billingCfg?.per_transaction_fee_pkr ?? 250)}`}
                  </div>
                  <p className="text-amber-900/90 dark:text-amber-200/90">
                    {isUrdu
                      ? 'عام صارفین کے لیے ہر دستاویز کے پرنٹ پر الگ ادائیگی لاگو ہوتی ہے۔ ادائیگی مکمل ہونے کے بعد اس ٹرانزیکشن کا پرنٹ اَن لاک ہو جاتا ہے۔'
                      : 'Normal Users pay per document transaction instead of monthly vendor packages. Once paid, that document draft can be printed anytime from here.'}
                  </p>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-[11px] font-bold text-amber-900 dark:text-amber-300">
                  {billingCfg?.require_admin_confirmation
                    ? isUrdu
                      ? 'ایڈمن تصدیق موڈ فعال'
                      : 'Admin Approval Mode'
                    : isUrdu
                    ? 'فوری ادائیگی و پرنٹ فعال'
                    : 'Instant Pay & Print'}
                </span>
              </div>

              {/* Summary KPIs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 no-print">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800">
                  <div className="text-[11px] text-slate-500">{isUrdu ? 'کل ٹرانزیکشنز' : 'Total Transactions'}</div>
                  <div className="text-xl font-extrabold font-mono mt-1 tabular-nums">{transactions.length}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400">
                    {isUrdu ? 'پرنٹ اَن لاک (ادا شدہ)' : 'Paid / Print Unlocked'}
                  </div>
                  <div className="text-xl font-extrabold font-mono mt-1 text-emerald-800 dark:text-emerald-300 tabular-nums">
                    {paidCount}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                  <div className="text-[11px] text-amber-800 dark:text-amber-400">
                    {isUrdu ? 'زیرِ تصدیق (Pending)' : 'Pending Verification'}
                  </div>
                  <div className="text-xl font-extrabold font-mono mt-1 text-amber-900 dark:text-amber-300 tabular-nums">
                    {pendingCount}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800">
                  <div className="text-[11px] text-sky-800 dark:text-sky-400">
                    {isUrdu ? 'کل ادا شدہ رقم' : 'Total Paid (PKR)'}
                  </div>
                  <div className="text-lg font-extrabold font-mono mt-1 text-sky-900 dark:text-sky-300 tabular-nums">
                    {formatPricePkr(totalPaidAmount)}
                  </div>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2 no-print">
                {(['all', 'Paid', 'Pending', 'Rejected'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                      statusFilter === tab
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tab === 'all'
                      ? isUrdu
                        ? `سب (${transactions.length})`
                        : `All (${transactions.length})`
                      : tab}
                  </button>
                ))}
              </div>

              {/* Transactions List */}
              {filtered.length === 0 ? (
                <div className="p-10 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2">
                  <FileText className="w-8 h-8 mx-auto text-slate-400" />
                  <div className="text-sm font-bold text-slate-800 dark:text-white">
                    {isUrdu ? 'ابھی تک کوئی ٹرانزیکشن موجود نہیں' : 'No Transactions Found'}
                  </div>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {isUrdu
                      ? 'جب آپ کوئی دستاویز تیار کر کے پرنٹ کے لیے فیس ادا کریں گے تو اس کی رسید اور ریکارڈ یہاں نظر آئے گا۔'
                      : 'Open any Admin-created template, fill out the fields, and pay the per-transaction fee to unlock printing.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filtered.map((tx) => {
                    const isPaid = tx.payment_status === 'Paid' && tx.print_unlocked;
                    const isPending = tx.payment_status === 'Pending';
                    return (
                      <div
                        key={tx.id}
                        className="p-4 rounded-xl bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                              {tx.transaction_number}
                            </span>
                            {tx.receipt_number && (
                              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                {tx.receipt_number}
                              </span>
                            )}
                            <span
                              className={`text-[11px] font-bold px-2 py-0.5 rounded inline-flex items-center gap-1 border ${
                                isPaid
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                                  : isPending
                                  ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                                  : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
                              }`}
                            >
                              {isPaid ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : isPending ? (
                                <Clock className="w-3 h-3" />
                              ) : (
                                <XCircle className="w-3 h-3" />
                              )}
                              <span>{tx.payment_status}</span>
                            </span>
                          </div>

                          <div className="text-sm font-bold text-slate-900 dark:text-white">
                            {isUrdu ? tx.template_title_ur : tx.template_title}
                          </div>
                          <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-2">
                            <span>{isUrdu ? tx.category_name_ur : tx.category_name}</span>
                            <span>·</span>
                            <span className="font-mono">{formatPricePkr(tx.amount_pkr)}</span>
                            <span>·</span>
                            <span>{tx.payment_method}</span>
                            {tx.transaction_reference && (
                              <>
                                <span>·</span>
                                <span className="font-mono">Ref: {tx.transaction_reference}</span>
                              </>
                            )}
                            <span>·</span>
                            <span>{tx.created_at.slice(0, 10)}</span>
                            {tx.print_count > 0 && (
                              <>
                                <span>·</span>
                                <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                  {isUrdu ? `پرنٹس: ${tx.print_count}` : `Prints: ${tx.print_count}`}
                                </span>
                              </>
                            )}
                          </div>
                          {tx.admin_notes && (
                            <div className="text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-800">
                              {tx.admin_notes}
                            </div>
                          )}
                        </div>

                        <div className="shrink-0 flex items-center gap-2 flex-wrap">
                          {isPaid ? (
                            <>
                              <button
                                type="button"
                                disabled={exportingTxPdfId === tx.id}
                                onClick={() => handleDownloadTxPdf(tx)}
                                className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-600 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 transition-colors"
                              >
                                {exportingTxPdfId === tx.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Download className="w-3.5 h-3.5" />
                                )}
                                <span>{isUrdu ? 'پی ڈی ایف' : 'PDF'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedTx(tx)}
                                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-2xs"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                <span>{isUrdu ? 'دیکھیں و پرنٹ کریں' : 'View & Print'}</span>
                              </button>
                            </>
                          ) : (
                            <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
                              <Lock className="w-3.5 h-3.5 text-amber-600" />
                              <span>
                                {isPending
                                  ? isUrdu
                                    ? 'تصدیق کے بعد پرنٹ کھلے گا'
                                    : 'Awaiting Confirmation'
                                  : isUrdu
                                  ? 'پرنٹ مقفل ہے'
                                  : 'Print Locked'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <LegalPrintStudioModal
        state={printStudioState}
        isUrdu={isUrdu}
        onClose={() => setPrintStudioState(INITIAL_LEGAL_PRINT_STUDIO_STATE)}
      />

      <UserProfilePrintModal
        isOpen={profilePrintOpen}
        onClose={() => setProfilePrintOpen(false)}
        user={currentUser}
        lang={lang}
      />
    </div>
  );
};
