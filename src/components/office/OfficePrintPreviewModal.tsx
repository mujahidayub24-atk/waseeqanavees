import React, { useRef, useState } from 'react';
import { Printer, Download, X, Loader2 } from 'lucide-react';
import { OfficePrintJob } from '../../types/officeManagement';
import { formatPkr } from '../../services/officeManagementService';
import { OfficeLetterheadHeader, OfficeLetterheadFooter } from './OfficeLetterheadPreview';
import {
  buildUniversalPrintArtifact,
  suppressGlobalPrintFallbackOnce,
  triggerGlobalPrintStudio,
} from '../../utils/universalPrint';

interface OfficePrintPreviewModalProps {
  job: OfficePrintJob | null;
  uiLang: 'ur' | 'en';
  onClose: () => void;
}

export const OfficePrintPreviewModal: React.FC<OfficePrintPreviewModalProps> = ({
  job,
  uiLang,
  onClose,
}) => {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);

  if (!job) return null;

  const isUiUrdu = uiLang === 'ur';
  const docLang: 'ur' | 'en' =
    job.kind === 'letterhead'
      ? uiLang
      : job.kind === 'letter'
      ? job.letter.language
      : job.kind === 'invoice'
      ? job.invoice.language
      : job.kind === 'receipt'
      ? job.receipt.language
      : job.language;
  const isDocUrdu = docLang === 'ur';

  const jobTitle =
    job.kind === 'letterhead'
      ? job.letterhead.office_name
      : job.kind === 'letter'
      ? job.letter.subject || job.letter.ref_number || 'Office_Letter'
      : job.kind === 'invoice'
      ? `${job.invoice.invoice_number}_${job.invoice.customer_name}`
      : job.kind === 'receipt'
      ? `${job.receipt.receipt_number}_${job.receipt.customer_name}`
      : job.reportTitleEn || 'Office_Report';

  const handlePrintA4 = () => {
    const el = sheetRef.current;
    let printStarted = false;
    const onBeforePrint = () => {
      printStarted = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });

    try {
      suppressGlobalPrintFallbackOnce();
      window.print();
    } catch {
      printStarted = false;
    }

    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!printStarted) {
        triggerGlobalPrintStudio({
          targetElement: el,
          title: jobTitle,
          fileName: `${jobTitle}.pdf`,
        });
      }
    }, 320);
  };

  const handleDownloadPdf = async () => {
    if (!sheetRef.current) return;
    setExportingPdf(true);
    try {
      const artifact = await buildUniversalPrintArtifact({
        targetElement: sheetRef.current,
        title: jobTitle,
        fileName: `${jobTitle}.pdf`,
      });
      const a = document.createElement('a');
      a.href = artifact.blobUrl;
      a.download = artifact.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => {
        if (artifact.revokeOnClose) URL.revokeObjectURL(artifact.blobUrl);
        if (artifact.revokePrintSheetOnClose && artifact.printSheetUrl) {
          URL.revokeObjectURL(artifact.printSheetUrl);
        }
      }, 2000);
    } catch (err) {
      console.error('Office PDF export error:', err);
    } finally {
      setExportingPdf(false);
    }
  };

  const statusBadgeLabel = (status: 'paid' | 'unpaid' | 'partial') => {
    if (status === 'paid') return isDocUrdu ? 'ادا شدہ (Paid)' : 'PAID';
    if (status === 'partial') return isDocUrdu ? 'جزوی ادا (Partial)' : 'PARTIAL';
    return isDocUrdu ? 'غیر ادا شدہ (Unpaid)' : 'UNPAID';
  };

  return (
    <div
      className="print-modal-root fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isUiUrdu ? 'A4 پرنٹ پری ویو' : 'A4 Print Preview'}
      onClick={onClose}
    >
      <div
        className={`print-modal-shell bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[94vh] flex flex-col overflow-hidden ${
          isUiUrdu ? 'font-urdu' : 'font-sans'
        }`}
        dir={isUiUrdu ? 'rtl' : 'ltr'}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Toolbar (hidden in print) */}
        <div className="no-print px-4 sm:px-5 py-3 bg-[#064E3B] text-white flex flex-wrap items-center justify-between gap-2.5 border-b border-emerald-700">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold truncate">
              {isUiUrdu ? 'مشترکہ A4 پرنٹ و پی ڈی ایف پری ویو' : 'Unified A4 Print & PDF Preview'}
            </h3>
            <p className="text-[11px] text-emerald-100/85 truncate">{jobTitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrintA4}
              className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>{isUiUrdu ? 'A4 پرنٹ کریں' : 'Print A4'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={exportingPdf}
              className="px-3.5 h-9 rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {exportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 shrink-0" />
              )}
              <span>{isUiUrdu ? 'PDF ڈاؤن لوڈ' : 'Download PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-950 text-white transition-colors cursor-pointer"
              aria-label={isUiUrdu ? 'بند کریں' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Explicit A4 Print Page Rules for Office Documents */}
        <style>{`
          @page {
            size: A4 portrait;
            margin: 14mm 14mm 15mm 14mm;
          }
        `}</style>

        {/* A4 Sheet Preview Viewport */}
        <div className="flex-1 overflow-y-auto bg-slate-200 dark:bg-slate-950 p-3 sm:p-6 flex justify-center">
          <div
            ref={sheetRef}
            data-paper-size="a4"
            dir={isDocUrdu ? 'rtl' : 'ltr'}
            className={`printable-document bg-white text-slate-900 shadow-xl border border-slate-300 w-full max-w-[210mm] min-h-[275mm] flex flex-col print:block print:min-h-0 print:max-w-none print:w-full print:border-0 print:shadow-none ${
              isDocUrdu ? 'font-urdu' : 'font-sans'
            }`}
          >
            <OfficeLetterheadHeader letterhead={job.letterhead} language={docLang} />

            <div className="print-office-body flex-1 px-7 py-6 space-y-5">
              {/* 1. LETTERHEAD PREVIEW */}
              {job.kind === 'letterhead' && (
                <div className="space-y-6 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2">
                    <span>{isDocUrdu ? 'حوالہ نمبر: __________' : 'Ref No: __________'}</span>
                    <span>{isDocUrdu ? 'تاریخ: __________' : 'Date: __________'}</span>
                  </div>
                  <div className="py-24 text-center text-slate-400 text-sm border border-dashed border-slate-300 rounded-xl">
                    {isDocUrdu
                      ? 'یہاں آپ کا خط، درخواست، بل، رسید یا دفتری رپورٹ صاف A4 فارمیٹ میں پرنٹ ہوگی۔'
                      : 'Your letters, applications, invoices, receipts, and office reports print cleanly in this A4 body area.'}
                  </div>
                </div>
              )}

              {/* 2. LETTER / APPLICATION */}
              {job.kind === 'letter' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 border-b border-slate-200 pb-2.5">
                    <div>
                      <span className="font-bold">{isDocUrdu ? 'حوالہ نمبر:' : 'Ref No:'}</span>{' '}
                      <span className="font-mono">{job.letter.ref_number || '—'}</span>
                    </div>
                    <div>
                      <span className="font-bold">{isDocUrdu ? 'تاریخ:' : 'Date:'}</span>{' '}
                      <span className="font-mono">{job.letter.date}</span>
                    </div>
                  </div>

                  {(job.letter.recipient_name ||
                    job.letter.recipient_title ||
                    job.letter.recipient_address) && (
                    <div className="space-y-0.5 text-sm text-slate-900">
                      <div className="text-xs font-bold text-slate-500">
                        {isDocUrdu ? 'بخدمت:' : 'To:'}
                      </div>
                      {job.letter.recipient_name && (
                        <div className="font-bold">{job.letter.recipient_name}</div>
                      )}
                      {job.letter.recipient_title && <div>{job.letter.recipient_title}</div>}
                      {job.letter.recipient_address && (
                        <div className="text-slate-700 whitespace-pre-line">
                          {job.letter.recipient_address}
                        </div>
                      )}
                    </div>
                  )}

                  {job.letter.subject && (
                    <div className="px-3.5 py-2 bg-slate-50 border-s-4 border-emerald-800 text-sm font-bold text-slate-900">
                      <span>{isDocUrdu ? 'عنوان / موضوع: ' : 'Subject: '}</span>
                      <span>{job.letter.subject}</span>
                    </div>
                  )}

                  <div
                    style={{
                      fontSize: `${job.letter.font_size_px || (isDocUrdu ? 17 : 14)}px`,
                      fontWeight: job.letter.is_bold ? 700 : 400,
                      fontStyle: job.letter.is_italic ? 'italic' : 'normal',
                      textAlign: job.letter.text_align || (isDocUrdu ? 'right' : 'left'),
                      lineHeight: isDocUrdu ? 2.1 : 1.75,
                    }}
                    className="print-doc-body whitespace-pre-wrap text-slate-900 min-h-[120mm] print:min-h-0"
                  >
                    {job.letter.body_text}
                  </div>

                  <div className="pt-10 flex justify-end break-inside-avoid">
                    <div className="text-center min-w-[180px] border-t border-slate-400 pt-2">
                      <div className="text-xs font-bold text-slate-900">
                        {job.letterhead.owner_name || job.letterhead.office_name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {isDocUrdu ? 'دستخط و مہر' : 'Authorized Signature & Stamp'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. BILL / INVOICE */}
              {job.kind === 'invoice' && (
                <div className="space-y-5">
                  <div className="print-keep-together flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-200 pb-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-emerald-950">
                        {isDocUrdu ? 'سروس بل / انوائس' : 'SERVICE BILL / INVOICE'}
                      </h2>
                      <div className="text-xs text-slate-600 font-mono mt-0.5">
                        {isDocUrdu ? 'بل نمبر:' : 'Invoice #:'} {job.invoice.invoice_number}
                      </div>
                    </div>
                    <div className="text-xs space-y-1 text-end">
                      <div>
                        <span className="font-bold">{isDocUrdu ? 'تاریخ:' : 'Date:'}</span>{' '}
                        <span className="font-mono">{job.invoice.date}</span>
                      </div>
                      <div className="inline-block px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[11px]">
                        {statusBadgeLabel(job.invoice.status)}
                      </div>
                    </div>
                  </div>

                  <div className="print-keep-together grid grid-cols-2 gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div>
                      <div className="text-slate-500 font-semibold">
                        {isDocUrdu ? 'کسٹمر کا نام' : 'Customer Name'}
                      </div>
                      <div className="text-sm font-bold text-slate-900 mt-0.5">
                        {job.invoice.customer_name}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 font-semibold">
                        {isDocUrdu ? 'موبائل نمبر' : 'Mobile Number'}
                      </div>
                      <div className="text-sm font-mono font-semibold text-slate-900 mt-0.5" dir="ltr">
                        {job.invoice.customer_mobile || '—'}
                      </div>
                    </div>
                  </div>

                  <table className="w-full border-collapse text-xs">
                    <thead>
                      <tr className="bg-emerald-950 text-white">
                        <th className="p-2.5 border border-emerald-950 text-center w-10">#</th>
                        <th className="p-2.5 border border-emerald-950 text-start">
                          {isDocUrdu ? 'سروس / کام کی تفصیل' : 'Service / Work Description'}
                        </th>
                        <th className="p-2.5 border border-emerald-950 text-center w-20">
                          {isDocUrdu ? 'مقدار' : 'Qty'}
                        </th>
                        <th className="p-2.5 border border-emerald-950 text-end w-28">
                          {isDocUrdu ? 'فی قیمت' : 'Unit Price'}
                        </th>
                        <th className="p-2.5 border border-emerald-950 text-end w-32">
                          {isDocUrdu ? 'کل رقم' : 'Line Total'}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {job.invoice.items.map((item, idx) => (
                        <tr key={item.id} className="border-b border-slate-200">
                          <td className="p-2.5 border border-slate-200 text-center font-mono">
                            {idx + 1}
                          </td>
                          <td className="p-2.5 border border-slate-200 font-medium">
                            {item.description}
                          </td>
                          <td className="p-2.5 border border-slate-200 text-center font-mono">
                            {item.quantity}
                          </td>
                          <td className="p-2.5 border border-slate-200 text-end font-mono" dir="ltr">
                            {formatPkr(item.unit_price)}
                          </td>
                          <td className="p-2.5 border border-slate-200 text-end font-mono font-bold" dir="ltr">
                            {formatPkr(item.line_total)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="flex justify-end break-inside-avoid">
                    <div className="w-full max-w-xs border border-slate-300 rounded-xl overflow-hidden text-xs">
                      <div className="flex justify-between px-3.5 py-2 border-b border-slate-200">
                        <span>{isDocUrdu ? 'مجموعی رقم (Subtotal)' : 'Subtotal'}</span>
                        <span className="font-mono font-semibold" dir="ltr">
                          {formatPkr(job.invoice.subtotal)}
                        </span>
                      </div>
                      <div className="flex justify-between px-3.5 py-2 border-b border-slate-200 text-rose-700">
                        <span>{isDocUrdu ? 'رعایت (Discount)' : 'Discount'}</span>
                        <span className="font-mono font-semibold" dir="ltr">
                          - {formatPkr(job.invoice.discount)}
                        </span>
                      </div>
                      <div className="flex justify-between px-3.5 py-2.5 border-b border-slate-200 bg-slate-50 font-extrabold text-sm">
                        <span>{isDocUrdu ? 'کل قابلِ ادائیگی' : 'Net Total'}</span>
                        <span className="font-mono" dir="ltr">
                          {formatPkr(job.invoice.net_total)}
                        </span>
                      </div>
                      <div className="flex justify-between px-3.5 py-2 border-b border-slate-200 text-emerald-800">
                        <span>{isDocUrdu ? 'ایڈوانس وصول شدہ' : 'Advance Paid'}</span>
                        <span className="font-mono font-semibold" dir="ltr">
                          {formatPkr(job.invoice.advance_paid)}
                        </span>
                      </div>
                      {job.linkedReceiptsTotal > 0 && (
                        <div className="flex justify-between px-3.5 py-2 border-b border-slate-200 text-emerald-800">
                          <span>{isDocUrdu ? 'رسیدوں کے ذریعے وصول' : 'Paid via Receipts'}</span>
                          <span className="font-mono font-semibold" dir="ltr">
                            {formatPkr(job.linkedReceiptsTotal)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between px-3.5 py-2.5 bg-amber-50 font-extrabold text-sm text-amber-950">
                        <span>{isDocUrdu ? 'بقایا رقم (Balance Due)' : 'Balance Due'}</span>
                        <span className="font-mono" dir="ltr">
                          {formatPkr(job.invoice.balance_due)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {job.invoice.notes && (
                    <div className="print-keep-together p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-bold">{isDocUrdu ? 'اضافی نوٹ: ' : 'Notes: '}</span>
                      <span>{job.invoice.notes}</span>
                    </div>
                  )}

                  <div className="pt-8 flex justify-between items-end text-xs break-inside-avoid">
                    <div className="text-center min-w-[150px] border-t border-slate-400 pt-1.5">
                      {isDocUrdu ? 'دستخط کسٹمر' : 'Customer Signature'}
                    </div>
                    <div className="text-center min-w-[160px] border-t border-slate-400 pt-1.5 font-bold">
                      {isDocUrdu ? 'دستخط و مہر دفتر' : 'Authorized Stamp & Signature'}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. RECEIPT */}
              {job.kind === 'receipt' && (
                <div className="space-y-5">
                  <div className="print-keep-together flex flex-wrap items-center justify-between gap-3 border-b-2 border-emerald-900 pb-3">
                    <div>
                      <h2 className="text-xl font-extrabold text-emerald-950">
                        {isDocUrdu ? 'رقم وصولی کی رسید' : 'PAYMENT RECEIPT'}
                      </h2>
                      <div className="text-xs font-mono text-slate-600 mt-0.5">
                        {isDocUrdu ? 'رسید نمبر:' : 'Receipt #:'} {job.receipt.receipt_number}
                        {job.receipt.linked_invoice_number && (
                          <span className="mx-2 text-emerald-800 font-bold">
                            ({isDocUrdu ? 'بل:' : 'Bill:'} {job.receipt.linked_invoice_number})
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs font-mono">
                      <strong>{isDocUrdu ? 'تاریخ:' : 'Date:'}</strong> {job.receipt.date}
                    </div>
                  </div>

                  <div className="print-keep-together rounded-xl border border-slate-300 divide-y divide-slate-200 text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                      <div className="p-3.5">
                        <div className="text-[11px] text-slate-500">
                          {isDocUrdu ? 'وصول از (کسٹمر کا نام)' : 'Received From'}
                        </div>
                        <div className="font-bold text-slate-900 mt-0.5">
                          {job.receipt.customer_name}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[11px] text-slate-500">
                          {isDocUrdu ? 'موبائل نمبر' : 'Mobile Number'}
                        </div>
                        <div className="font-mono font-semibold text-slate-900 mt-0.5" dir="ltr">
                          {job.receipt.customer_mobile || '—'}
                        </div>
                      </div>
                    </div>
                    <div className="p-3.5">
                      <div className="text-[11px] text-slate-500">
                        {isDocUrdu ? 'رقم وصول کرنے کی وجہ / تفصیل' : 'Purpose / Description'}
                      </div>
                      <div className="font-semibold text-slate-900 mt-0.5">
                        {job.receipt.purpose}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 bg-emerald-50/60">
                      <div className="p-3.5">
                        <div className="text-[11px] text-slate-600">
                          {isDocUrdu ? 'وصول شدہ رقم' : 'Amount Received'}
                        </div>
                        <div className="text-lg font-extrabold font-mono text-emerald-900 mt-0.5" dir="ltr">
                          {formatPkr(job.receipt.amount_received)}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[11px] text-slate-600">
                          {isDocUrdu ? 'ادائیگی کا طریقہ' : 'Payment Method'}
                        </div>
                        <div className="font-bold text-slate-900 mt-1">
                          {job.receipt.payment_method}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <div className="text-[11px] text-slate-600">
                          {isDocUrdu ? 'بقایا رقم' : 'Remaining Balance'}
                        </div>
                        <div className="text-base font-extrabold font-mono text-amber-900 mt-0.5" dir="ltr">
                          {formatPkr(job.receipt.remaining_balance)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {job.receipt.notes && (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <span className="font-bold">{isDocUrdu ? 'نوٹ: ' : 'Notes: '}</span>
                      <span>{job.receipt.notes}</span>
                    </div>
                  )}

                  <div className="pt-12 flex justify-between items-end text-xs break-inside-avoid">
                    <div className="text-center min-w-[150px] border-t border-slate-400 pt-1.5">
                      {isDocUrdu ? 'دستخط جمع کنندہ' : 'Payer Signature'}
                    </div>
                    <div className="text-center min-w-[160px] border-t border-slate-400 pt-1.5 font-bold">
                      {isDocUrdu ? 'دستخط وصول کنندہ و مہر' : 'Receiver Signature & Stamp'}
                    </div>
                  </div>
                </div>
              )}

              {/* 5. REPORTS */}
              {job.kind === 'report' && (
                <div className="space-y-4">
                  <div className="print-keep-together flex flex-wrap items-center justify-between gap-2 border-b-2 border-emerald-900 pb-2.5">
                    <div>
                      <h2 className="text-lg font-extrabold text-emerald-950">
                        {isDocUrdu ? job.reportTitleUr : job.reportTitleEn}
                      </h2>
                      <p className="text-xs text-slate-600">{job.dateRangeLabel}</p>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500">
                      {new Date().toISOString().split('T')[0]}
                    </div>
                  </div>

                  {job.summaryCards.length > 0 && (
                    <div className="print-keep-together grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {job.summaryCards.map((card, i) => (
                        <div
                          key={`rep-sum-${i}`}
                          className="p-2.5 rounded-lg bg-slate-50 border border-slate-200"
                        >
                          <div className="text-[10.5px] text-slate-500">
                            {isDocUrdu ? card.labelUr : card.labelEn}
                          </div>
                          <div className="text-sm font-extrabold font-mono text-slate-900 mt-0.5" dir="ltr">
                            {card.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <table className="w-full border-collapse text-[11.5px]">
                    <thead>
                      <tr className="bg-emerald-950 text-white">
                        {job.columns.map((col) => (
                          <th
                            key={col.key}
                            className={`p-2 border border-emerald-950 ${
                              col.align === 'right'
                                ? 'text-end'
                                : col.align === 'center'
                                ? 'text-center'
                                : 'text-start'
                            }`}
                          >
                            {isDocUrdu ? col.labelUr : col.labelEn}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {job.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={job.columns.length}
                            className="p-6 text-center text-slate-500 border border-slate-200"
                          >
                            {isDocUrdu
                              ? 'منتخب مدت میں کوئی ریکارڈ موجود نہیں۔'
                              : 'No records found in selected range.'}
                          </td>
                        </tr>
                      ) : (
                        job.rows.map((row, rIdx) => (
                          <tr key={`rep-row-${rIdx}`} className="odd:bg-white even:bg-slate-50">
                            {job.columns.map((col) => (
                              <td
                                key={col.key}
                                className={`p-2 border border-slate-200 ${
                                  col.align === 'right'
                                    ? 'text-end font-mono'
                                    : col.align === 'center'
                                    ? 'text-center'
                                    : 'text-start'
                                }`}
                              >
                                {row[col.key] ?? '—'}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                    {job.footerTotalValue && (
                      <tfoot>
                        <tr className="bg-emerald-50 font-extrabold text-emerald-950">
                          <td
                            colSpan={Math.max(1, job.columns.length - 1)}
                            className="p-2.5 border border-slate-300 text-end"
                          >
                            {isDocUrdu ? job.footerTotalLabelUr : job.footerTotalLabelEn}
                          </td>
                          <td className="p-2.5 border border-slate-300 text-end font-mono" dir="ltr">
                            {job.footerTotalValue}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              )}
            </div>

            <OfficeLetterheadFooter letterhead={job.letterhead} language={docLang} />
          </div>
        </div>
      </div>
    </div>
  );
};
