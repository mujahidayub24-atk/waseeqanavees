import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import QRCode from 'qrcode';
import { CVDocumentMetadata, CVPageSettings, ResumeData } from '../types';

export const DEFAULT_CV_PAGE_SETTINGS: CVPageSettings = {
  paper_size: 'a4',
  margin_preset: 'normal',
  font_scale: 'standard',
  show_continuation_header: true,
  show_page_numbers: true,
};

export const DEFAULT_CV_DOCUMENT_METADATA: CVDocumentMetadata = {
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
};

export const CV_PAPER_CONFIG: Record<
  CVPageSettings['paper_size'],
  { widthMm: number; heightMm: number; cssSize: string; label: string }
> = {
  a4: { widthMm: 210, heightMm: 297, cssSize: 'A4 portrait', label: 'A4 Vertical (210 × 297 mm)' },
  letter: { widthMm: 215.9, heightMm: 279.4, cssSize: 'letter portrait', label: 'US Letter Vertical (8.5 × 11 in)' },
};

export const CV_MARGIN_MM: Record<CVPageSettings['margin_preset'], number> = {
  compact: 12.7, // 0.5 inch
  normal: 25.4,  // 1 inch (Standard)
  wide: 31.8,    // 1.25 inch
};

export const CV_SCALE_META: Record<
  CVPageSettings['font_scale'],
  { label: string; labelUr: string; percent: string }
> = {
  compact: { label: 'Compact (92%)', labelUr: 'مختصر (92%)', percent: '92%' },
  standard: { label: 'Standard (100%)', labelUr: 'معیاری (100%)', percent: '100%' },
  comfortable: { label: 'Relaxed (106%)', labelUr: 'کشادہ (106%)', percent: '106%' },
};

export function normalizeCVPageSettings(partial?: Partial<CVPageSettings> | null): CVPageSettings {
  return {
    paper_size: partial?.paper_size === 'letter' ? 'letter' : 'a4',
    margin_preset:
      partial?.margin_preset === 'compact' || partial?.margin_preset === 'wide'
        ? partial.margin_preset
        : 'normal',
    font_scale:
      partial?.font_scale === 'compact' || partial?.font_scale === 'comfortable'
        ? partial.font_scale
        : 'standard',
    show_continuation_header:
      typeof partial?.show_continuation_header === 'boolean'
        ? partial.show_continuation_header
        : DEFAULT_CV_PAGE_SETTINGS.show_continuation_header,
    show_page_numbers:
      typeof partial?.show_page_numbers === 'boolean'
        ? partial.show_page_numbers
        : DEFAULT_CV_PAGE_SETTINGS.show_page_numbers,
  };
}

export function normalizeCVDocumentMetadata(
  partial?: Partial<CVDocumentMetadata> | null
): CVDocumentMetadata {
  return {
    enabled: typeof partial?.enabled === 'boolean' ? partial.enabled : DEFAULT_CV_DOCUMENT_METADATA.enabled,
    prepared_by: typeof partial?.prepared_by === 'string' ? partial.prepared_by : '',
    date_of_issue: typeof partial?.date_of_issue === 'string' ? partial.date_of_issue : '',
    company_registration_id:
      typeof partial?.company_registration_id === 'string' ? partial.company_registration_id : '',
    organization_name: typeof partial?.organization_name === 'string' ? partial.organization_name : '',
    document_reference: typeof partial?.document_reference === 'string' ? partial.document_reference : '',
    footer_note: typeof partial?.footer_note === 'string' ? partial.footer_note : '',
    show_in_header:
      typeof partial?.show_in_header === 'boolean'
        ? partial.show_in_header
        : DEFAULT_CV_DOCUMENT_METADATA.show_in_header,
    show_in_footer:
      typeof partial?.show_in_footer === 'boolean'
        ? partial.show_in_footer
        : DEFAULT_CV_DOCUMENT_METADATA.show_in_footer,
    include_qr_stamp:
      typeof partial?.include_qr_stamp === 'boolean'
        ? partial.include_qr_stamp
        : DEFAULT_CV_DOCUMENT_METADATA.include_qr_stamp,
    qr_placement: partial?.qr_placement === 'footer' ? 'footer' : 'header',
  };
}

export interface FormattedCVMetadataDisplay {
  hasAnyValue: boolean;
  showHeader: boolean;
  showFooter: boolean;
  showQrInHeader: boolean;
  showQrInFooter: boolean;
  headerLeft: string;
  headerRight: string;
  footerLeft: string;
}

export function formatCVDocumentMetadataDisplay(
  rawMeta?: Partial<CVDocumentMetadata> | null,
  isUrdu = false
): FormattedCVMetadataDisplay {
  const meta = normalizeCVDocumentMetadata(rawMeta);
  const preparedBy = meta.prepared_by.trim();
  const dateOfIssue = meta.date_of_issue.trim();
  const regId = meta.company_registration_id.trim();
  const orgName = (meta.organization_name || '').trim();
  const docRef = (meta.document_reference || '').trim();
  const footerNote = (meta.footer_note || '').trim();

  const hasAnyValue = Boolean(preparedBy || dateOfIssue || regId || orgName || docRef || footerNote);
  const showQrInHeader = Boolean(meta.enabled && meta.include_qr_stamp && meta.qr_placement !== 'footer');
  const showQrInFooter = Boolean(meta.enabled && meta.include_qr_stamp && meta.qr_placement === 'footer');
  const showHeader = meta.enabled && ((meta.show_in_header && hasAnyValue) || showQrInHeader);
  const showFooter = meta.enabled && ((meta.show_in_footer && hasAnyValue) || showQrInFooter);

  const lblPrepared = isUrdu ? 'تیار کردہ:' : 'Prepared By:';
  const lblIssued = isUrdu ? 'تاریخِ اجراء:' : 'Issued:';
  const lblReg = isUrdu ? 'رجسٹریشن آئی ڈی:' : 'Reg ID:';
  const lblRef = isUrdu ? 'حوالہ نمبر:' : 'Ref:';

  const headerLeftParts: string[] = [];
  if (orgName) headerLeftParts.push(orgName);
  if (preparedBy) headerLeftParts.push(`${lblPrepared} ${preparedBy}`);
  if (regId) headerLeftParts.push(`${lblReg} ${regId}`);

  const headerRightParts: string[] = [];
  if (docRef) headerRightParts.push(`${lblRef} ${docRef}`);
  if (dateOfIssue) headerRightParts.push(`${lblIssued} ${dateOfIssue}`);

  const footerParts: string[] = [];
  if (preparedBy) footerParts.push(`${lblPrepared} ${preparedBy}`);
  if (dateOfIssue) footerParts.push(`${lblIssued} ${dateOfIssue}`);
  if (regId) footerParts.push(`${lblReg} ${regId}`);
  if (docRef && !footerParts.length) footerParts.push(`${lblRef} ${docRef}`);
  if (footerNote) footerParts.push(footerNote);

  return {
    hasAnyValue,
    showHeader,
    showFooter,
    showQrInHeader,
    showQrInFooter,
    headerLeft: headerLeftParts.join(' · '),
    headerRight: headerRightParts.join(' · '),
    footerLeft: footerParts.join(' · ') || orgName,
  };
}

export function buildCVVerificationQrPayload(
  resume: ResumeData,
  rawMeta?: Partial<CVDocumentMetadata> | null
): string {
  const meta = normalizeCVDocumentMetadata(rawMeta);
  const lines = [
    'VERIFIED CV DOSSIER',
    `Applicant: ${resume.personal.full_name?.trim() || 'Candidate'}`,
    `Format: ${resume.type.toUpperCase()}`,
  ];
  if (meta.prepared_by.trim()) lines.push(`Prepared By: ${meta.prepared_by.trim()}`);
  if (meta.company_registration_id.trim()) lines.push(`Reg ID: ${meta.company_registration_id.trim()}`);
  if (meta.document_reference?.trim()) lines.push(`Ref: ${meta.document_reference.trim()}`);
  if (meta.date_of_issue.trim()) lines.push(`Issued: ${meta.date_of_issue.trim()}`);
  if (meta.organization_name?.trim()) lines.push(`Org: ${meta.organization_name.trim()}`);
  return lines.join('\n');
}

export async function generateCVVerificationQrDataUrl(
  resume: ResumeData,
  rawMeta?: Partial<CVDocumentMetadata> | null
): Promise<string> {
  const payload = buildCVVerificationQrPayload(resume, rawMeta);
  return QRCode.toDataURL(payload, {
    width: 160,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#0f172a', light: '#ffffff' },
  });
}

export interface CVMeasurableBlock {
  top: number;
  bottom: number;
  kind: 'entry' | 'header' | 'row';
}

export interface CVPageSlice {
  pageIndex: number;
  startPx: number;
  endPx: number;
  sliceHeightPx: number;
}

export interface CVPageSlicePlan {
  pageCount: number;
  pages: CVPageSlice[];
  breakGuidesPx: number[];
  pxPerMm: number;
  marginMm: number;
  page1HeaderReserveMm: number;
  headerReserveMm: number;
  footerReserveMm: number;
  hasMetadataHeader: boolean;
  hasMetadataFooter: boolean;
}

const CONTINUATION_HEADER_RESERVE_MM = 8;
const METADATA_HEADER_RESERVE_MM = 9;
const METADATA_QR_HEADER_RESERVE_MM = 12;
const FOOTER_RESERVE_MM = 7.5;
const FOOTER_QR_RESERVE_MM = 11.5;

/**
 * Pure geometry calculator for multi-page CV pagination.
 * Keeps `.cv-entry-item` cards and `tr` table rows intact across page boundaries,
 * avoids leaving `.cv-section-header` headings orphaned at the bottom of a page,
 * and avoids false trailing blank pages from bottom container padding.
 */
export function computeCVPageSlices(params: {
  totalHeightPx: number;
  contentBottomPx?: number;
  pageWidthPx: number;
  settings: CVPageSettings;
  metadata?: Partial<CVDocumentMetadata> | null;
  blocks: CVMeasurableBlock[];
}): CVPageSlicePlan {
  const settings = normalizeCVPageSettings(params.settings);
  const metaDisplay = formatCVDocumentMetadataDisplay(params.metadata);
  const paper = CV_PAPER_CONFIG[settings.paper_size];
  const marginMm = CV_MARGIN_MM[settings.margin_preset];

  const page1HeaderReserveMm = metaDisplay.showHeader
    ? metaDisplay.showQrInHeader
      ? METADATA_QR_HEADER_RESERVE_MM
      : METADATA_HEADER_RESERVE_MM
    : 0;
  const headerReserveMm = metaDisplay.showHeader
    ? page1HeaderReserveMm
    : settings.show_continuation_header
    ? CONTINUATION_HEADER_RESERVE_MM
    : 0;
  const footerReserveMm =
    metaDisplay.showFooter || settings.show_page_numbers
      ? metaDisplay.showQrInFooter
        ? FOOTER_QR_RESERVE_MM
        : FOOTER_RESERVE_MM
      : 0;

  const safeWidthPx = Math.max(100, params.pageWidthPx);
  const pxPerMm = safeWidthPx / paper.widthMm;
  const marginPx = marginMm * pxPerMm;
  const pageHeightPx = paper.heightMm * pxPerMm;
  const headerReservePx = headerReserveMm * pxPerMm;
  const footerReservePx = footerReserveMm * pxPerMm;

  // Exclude trailing padding-bottom of container when deciding where real content ends.
  const rawBottom =
    typeof params.contentBottomPx === 'number' && params.contentBottomPx > 0
      ? params.contentBottomPx
      : Math.max(0, params.totalHeightPx - marginPx);

  const effectiveTotalPx = Math.max(1, Math.min(params.totalHeightPx, rawBottom + 2));

  // Page 1 already includes `#printable-cv-document`'s top padding (marginPx),
  // so its printable body runs from y = 0 down to (pageHeightPx - marginPx - footerReservePx).
  const page1MaxEndPx = Math.max(pxPerMm * 80, pageHeightPx - marginPx - footerReservePx);

  // Page 2+ slices start cleanly at the top of the content area (below Page 2+ top margin + optional header),
  // so their usable slice height is (paperHeight - 2*margin - headerReserve - footerReserve).
  const subsequentCapacityPx = Math.max(
    pxPerMm * 80,
    pageHeightPx - marginPx * 2 - headerReservePx - footerReservePx
  );

  // Sort valid measurable blocks top-to-bottom
  const sortedBlocks = [...params.blocks]
    .filter((b) => Number.isFinite(b.top) && Number.isFinite(b.bottom) && b.bottom > b.top)
    .sort((a, b) => a.top - b.top || a.bottom - b.bottom);

  const pages: CVPageSlice[] = [];
  const breakGuidesPx: number[] = [];

  // Fast path: fits cleanly on Page 1
  if (effectiveTotalPx <= page1MaxEndPx + pxPerMm * 1.5) {
    const endPx = Math.min(params.totalHeightPx, Math.max(effectiveTotalPx, Math.min(pageHeightPx, params.totalHeightPx)));
    pages.push({
      pageIndex: 0,
      startPx: 0,
      endPx,
      sliceHeightPx: endPx,
    });
    return {
      pageCount: 1,
      pages,
      breakGuidesPx: [],
      pxPerMm,
      marginMm,
      page1HeaderReserveMm,
      headerReserveMm,
      footerReserveMm,
      hasMetadataHeader: metaDisplay.showHeader,
      hasMetadataFooter: metaDisplay.showFooter,
    };
  }

  let cursorY = 0;
  let pageIndex = 0;
  const maxPages = 20;

  while (cursorY < effectiveTotalPx - pxPerMm * 1.5 && pageIndex < maxPages) {
    const capacity = pageIndex === 0 ? page1MaxEndPx : subsequentCapacityPx;
    const idealEnd = cursorY + capacity;

    if (idealEnd >= effectiveTotalPx - pxPerMm * 1.5) {
      const finalEnd = Math.min(params.totalHeightPx, effectiveTotalPx + pxPerMm * 2);
      pages.push({
        pageIndex,
        startPx: cursorY,
        endPx: finalEnd,
        sliceHeightPx: Math.max(1, finalEnd - cursorY),
      });
      break;
    }

    const minAdvancePx = capacity * 0.28;
    const minBreakY = cursorY + minAdvancePx;

    // 1. Find blocks that cross `idealEnd` (avoid splitting `.cv-entry-item` or `tr`)
    const atomicCrossing = sortedBlocks.filter(
      (b) => b.kind !== 'header' && b.top < idealEnd && b.bottom > idealEnd && b.top >= minBreakY
    );

    let chosenBreakY = idealEnd;

    if (atomicCrossing.length > 0) {
      // Push break just above the earliest split atomic block (using midpoint gap if possible)
      const earliestSplitTop = Math.min(...atomicCrossing.map((b) => b.top));
      const precedingEnds = sortedBlocks
        .filter((b) => b.bottom <= earliestSplitTop + 1 && b.bottom >= minBreakY)
        .map((b) => b.bottom);
      const prevBottom = precedingEnds.length > 0 ? Math.max(...precedingEnds) : earliestSplitTop;
      chosenBreakY = Math.floor((prevBottom + earliestSplitTop) / 2);
    }

    // 2. Prevent orphan section headers left alone at the very bottom of a page
    const orphanHeaders = sortedBlocks.filter(
      (b) =>
        b.kind === 'header' &&
        b.top >= minBreakY &&
        b.top < chosenBreakY &&
        chosenBreakY - b.bottom < pxPerMm * 14
    );

    if (orphanHeaders.length > 0) {
      const firstOrphanHeader = orphanHeaders[0];
      // Check whether any atomic block actually follows this header BEFORE `chosenBreakY`
      const hasBodyOnSamePage = sortedBlocks.some(
        (b) =>
          b.kind !== 'header' &&
          b.top >= firstOrphanHeader.bottom - 2 &&
          b.bottom <= chosenBreakY + 2
      );
      if (!hasBodyOnSamePage) {
        const precedingEnds = sortedBlocks
          .filter((b) => b.bottom <= firstOrphanHeader.top + 1 && b.bottom >= minBreakY)
          .map((b) => b.bottom);
        const prevBottom =
          precedingEnds.length > 0 ? Math.max(...precedingEnds) : firstOrphanHeader.top - 2;
        chosenBreakY = Math.floor((prevBottom + firstOrphanHeader.top) / 2);
      }
    }

    // Safety guard: guarantee forward progress
    if (chosenBreakY <= cursorY + pxPerMm * 20) {
      chosenBreakY = idealEnd;
    }

    chosenBreakY = Math.min(chosenBreakY, effectiveTotalPx);

    pages.push({
      pageIndex,
      startPx: cursorY,
      endPx: chosenBreakY,
      sliceHeightPx: Math.max(1, chosenBreakY - cursorY),
    });

    if (chosenBreakY < effectiveTotalPx - pxPerMm * 1.5) {
      breakGuidesPx.push(chosenBreakY);
    }

    cursorY = chosenBreakY;
    pageIndex += 1;
  }

  return {
    pageCount: Math.max(1, pages.length),
    pages,
    breakGuidesPx,
    pxPerMm,
    marginMm,
    page1HeaderReserveMm,
    headerReserveMm,
    footerReserveMm,
    hasMetadataHeader: metaDisplay.showHeader,
    hasMetadataFooter: metaDisplay.showFooter,
  };
}

/**
 * Inspect live DOM `#printable-cv-document` to compute exact break coordinates.
 */
export function measureCVPagePlan(
  containerEl: HTMLElement,
  settings: CVPageSettings,
  metadata?: Partial<CVDocumentMetadata> | null
): CVPageSlicePlan {
  const containerRect = containerEl.getBoundingClientRect();
  const pageWidthPx = Math.max(containerEl.clientWidth, 320);
  // Normalize transformed rects (from screen preview zoom) back to unscaled DOM layout pixels
  const rectScale =
    containerEl.clientWidth > 0 && containerRect.width > 0
      ? containerRect.width / containerEl.clientWidth
      : 1;
  const totalHeightPx = Math.max(
    containerEl.scrollHeight,
    containerRect.height / Math.max(0.25, rectScale)
  );

  const blocks: CVMeasurableBlock[] = [];
  let maxChildBottom = 0;

  const contentRoot = containerEl.querySelector('[data-cv-content-root="true"]') || containerEl;
  const contentRect = contentRoot.getBoundingClientRect();
  if (contentRect.height > 0) {
    maxChildBottom = (contentRect.bottom - containerRect.top) / rectScale;
  }

  const entryNodes = containerEl.querySelectorAll('.cv-entry-item');
  entryNodes.forEach((node) => {
    const r = (node as HTMLElement).getBoundingClientRect();
    if (r.height <= 0) return;
    const top = (r.top - containerRect.top) / rectScale;
    const bottom = (r.bottom - containerRect.top) / rectScale;
    blocks.push({ top, bottom, kind: 'entry' });
    if (bottom > maxChildBottom) maxChildBottom = bottom;
  });

  const rowNodes = containerEl.querySelectorAll('tbody tr');
  rowNodes.forEach((node) => {
    const r = (node as HTMLElement).getBoundingClientRect();
    if (r.height <= 0) return;
    const top = (r.top - containerRect.top) / rectScale;
    const bottom = (r.bottom - containerRect.top) / rectScale;
    blocks.push({ top, bottom, kind: 'row' });
    if (bottom > maxChildBottom) maxChildBottom = bottom;
  });

  const headerNodes = containerEl.querySelectorAll('.cv-section-header');
  headerNodes.forEach((node) => {
    const r = (node as HTMLElement).getBoundingClientRect();
    if (r.height <= 0) return;
    const top = (r.top - containerRect.top) / rectScale;
    const bottom = (r.bottom - containerRect.top) / rectScale;
    blocks.push({ top, bottom, kind: 'header' });
    if (bottom > maxChildBottom) maxChildBottom = bottom;
  });

  return computeCVPageSlices({
    totalHeightPx,
    contentBottomPx: maxChildBottom > 0 ? maxChildBottom : undefined,
    pageWidthPx,
    settings,
    metadata,
    blocks,
  });
}

function renderBannerCanvasEl(params: {
  widthMm: number;
  heightMm: number;
  leftText: string;
  rightText: string;
  isRtl: boolean;
  borderPosition: 'bottom' | 'top';
  leftBold?: boolean;
}): HTMLCanvasElement | null {
  const pxPerMm = 6; // ~152 DPI crisp text banner
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(params.widthMm * pxPerMm);
  canvas.height = Math.round(params.heightMm * pxPerMm);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Hairline border rule
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (params.borderPosition === 'bottom') {
    const y = canvas.height - 2;
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
  } else {
    const y = 2;
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
  }
  ctx.stroke();

  const textY = Math.round(canvas.height * 0.54);
  ctx.textBaseline = 'middle';
  ctx.direction = params.isRtl ? 'rtl' : 'ltr';

  if (params.isRtl) {
    // Urdu / RTL: Name on the right edge, page counter on the left edge
    ctx.fillStyle = params.leftBold ? '#0f172a' : '#64748b';
    ctx.font = `${params.leftBold ? '700' : '500'} ${Math.round(
      (params.leftBold ? 3.1 : 2.7) * pxPerMm
    )}px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(params.leftText, canvas.width, textY, canvas.width * 0.62);

    ctx.fillStyle = '#64748b';
    ctx.font = `600 ${Math.round(2.7 * pxPerMm)}px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(params.rightText, 0, textY, canvas.width * 0.34);
  } else {
    // LTR: Name on the left edge, page counter on the right edge
    ctx.fillStyle = params.leftBold ? '#0f172a' : '#64748b';
    ctx.font = `${params.leftBold ? '700' : '500'} ${Math.round(
      (params.leftBold ? 3.1 : 2.7) * pxPerMm
    )}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(params.leftText, 0, textY, canvas.width * 0.65);

    ctx.fillStyle = '#64748b';
    ctx.font = `600 ${Math.round(2.7 * pxPerMm)}px system-ui, -apple-system, sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(params.rightText, canvas.width, textY, canvas.width * 0.32);
  }

  return canvas;
}

function loadQrImageEl(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

let _colorCanvasCtx: CanvasRenderingContext2D | null = null;
const _colorCache = new Map<string, string>();

function cssColorToRgba(rawColor: string): string {
  const trimmed = (rawColor || '').trim();
  if (!trimmed || trimmed === 'none' || trimmed === 'transparent') {
    return 'rgba(0, 0, 0, 0)';
  }
  if (/^(rgba?|#)/i.test(trimmed) && !/oklch|oklab|color-mix|\blch\(|\blab\(/i.test(trimmed)) {
    return trimmed;
  }
  const cached = _colorCache.get(trimmed);
  if (cached) return cached;

  if (!_colorCanvasCtx && typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    _colorCanvasCtx = c.getContext('2d', { willReadFrequently: true });
  }
  if (!_colorCanvasCtx) return 'rgb(15, 23, 42)';

  const ctx = _colorCanvasCtx;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = 'rgba(0, 0, 0, 0)';
  ctx.fillStyle = trimmed;
  ctx.fillRect(0, 0, 1, 1);
  const data = ctx.getImageData(0, 0, 1, 1).data;
  const alpha = Number((data[3] / 255).toFixed(3));
  const result =
    alpha >= 0.999
      ? `rgb(${data[0]}, ${data[1]}, ${data[2]})`
      : `rgba(${data[0]}, ${data[1]}, ${data[2]}, ${alpha})`;
  _colorCache.set(trimmed, result);
  return result;
}

/**
 * Replaces nested CSS color functions unsupported by html2canvas 1.4.1
 * (oklch, oklab, lch, lab, color-mix) while preserving balanced parentheses.
 */
export function sanitizeUnsupportedCssColors(cssText: string): string {
  if (!cssText || !/oklch|oklab|color-mix|\blch\(|\blab\(/i.test(cssText)) {
    return cssText;
  }
  const fnRegex = /(?:color-mix|oklch|oklab|lch|lab)\(/gi;
  let out = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fnRegex.exec(cssText)) !== null) {
    const start = match.index;
    if (start < lastIndex) continue;
    out += cssText.slice(lastIndex, start);

    let depth = 1;
    let i = start + match[0].length;
    while (i < cssText.length && depth > 0) {
      if (cssText[i] === '(') depth += 1;
      else if (cssText[i] === ')') depth -= 1;
      i += 1;
    }

    out += '#334155';
    lastIndex = i;
    fnRegex.lastIndex = i;
  }

  out += cssText.slice(lastIndex);
  return out;
}

const COLOR_STYLE_PROPS = [
  'color',
  'background-color',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'outline-color',
  'text-decoration-color',
  'fill',
  'stroke',
] as const;

interface CapturedNodeStyles {
  colors: Record<string, string>;
  stripBoxShadow: boolean;
  stripBgImage: boolean;
}

function captureNormalizedNodeStyles(rootEl: HTMLElement): {
  nodes: Element[];
  styleMap: Map<string, CapturedNodeStyles>;
} {
  const nodes = [rootEl, ...Array.from(rootEl.querySelectorAll('*'))];
  const styleMap = new Map<string, CapturedNodeStyles>();

  nodes.forEach((node, idx) => {
    const key = String(idx);
    node.setAttribute('data-cv-pdf-idx', key);
    const cs = window.getComputedStyle(node);
    const colors: Record<string, string> = {};

    for (const prop of COLOR_STYLE_PROPS) {
      const val = cs.getPropertyValue(prop);
      if (val && val !== 'none') {
        colors[prop] = cssColorToRgba(val);
      }
    }

    const boxShadow = cs.getPropertyValue('box-shadow');
    const bgImage = cs.getPropertyValue('background-image');
    styleMap.set(key, {
      colors,
      stripBoxShadow: Boolean(boxShadow && /oklch|oklab|color-mix|\blch\(|\blab\(/i.test(boxShadow)),
      stripBgImage: Boolean(bgImage && /oklch|oklab|color-mix|\blch\(|\blab\(/i.test(bgImage)),
    });
  });

  return { nodes, styleMap };
}

function renderFallbackStructuredCVPdf(params: {
  resume: ResumeData;
  settings: CVPageSettings;
  qrDataUrl: string;
}): { pdf: jsPDF; pageDataUrls: string[] } {
  const { resume, settings, qrDataUrl } = params;
  const paper = CV_PAPER_CONFIG[settings.paper_size];
  const marginMm = CV_MARGIN_MM[settings.margin_preset];
  const isUrdu = resume.language === 'ur';
  const pxPerMm = 7;
  const pageW = Math.round(paper.widthMm * pxPerMm);
  const pageH = Math.round(paper.heightMm * pxPerMm);
  const marginPx = Math.round(marginMm * pxPerMm);
  const contentW = pageW - marginPx * 2;
  const footerH = Math.round(10 * pxPerMm);

  const pages: HTMLCanvasElement[] = [];
  const createPage = () => {
    const c = document.createElement('canvas');
    c.width = pageW;
    c.height = pageH;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageW, pageH);
    pages.push(c);
    return ctx;
  };

  let ctx = createPage();
  let y = marginPx;

  const fontFam = isUrdu
    ? '"Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
    : '"Plus Jakarta Sans", Georgia, system-ui, sans-serif';

  const ensureSpace = (neededPx: number) => {
    if (y + neededPx > pageH - marginPx - footerH) {
      ctx = createPage();
      y = marginPx;
    }
  };

  const drawWrappedText = (
    text: string,
    opts: { sizePx: number; color: string; bold?: boolean; indentPx?: number; lineHeight?: number }
  ) => {
    const clean = (text || '').trim();
    if (!clean) return;
    ctx.font = `${opts.bold ? '700' : '400'} ${opts.sizePx}px ${fontFam}`;
    ctx.fillStyle = opts.color;
    ctx.direction = isUrdu ? 'rtl' : 'ltr';
    ctx.textAlign = isUrdu ? 'right' : 'left';
    const maxW = contentW - (opts.indentPx || 0);
    const x = isUrdu ? pageW - marginPx - (opts.indentPx || 0) : marginPx + (opts.indentPx || 0);
    const lh = Math.round(opts.sizePx * (opts.lineHeight || 1.45));

    for (const para of clean.split('\n')) {
      const words = para.trim().split(/\s+/).filter(Boolean);
      if (words.length === 0) {
        y += Math.round(lh * 0.5);
        continue;
      }
      let line = '';
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxW && line) {
          ensureSpace(lh);
          ctx.fillText(line, x, y + opts.sizePx);
          y += lh;
          line = word;
        } else {
          line = test;
        }
      }
      if (line) {
        ensureSpace(lh);
        ctx.fillText(line, x, y + opts.sizePx);
        y += lh;
      }
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(44);
    y += 10;
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(marginPx, y, contentW, 28);
    ctx.font = `700 18px ${fontFam}`;
    ctx.fillStyle = '#ffffff';
    ctx.direction = isUrdu ? 'rtl' : 'ltr';
    ctx.textAlign = isUrdu ? 'right' : 'left';
    ctx.fillText(title, isUrdu ? pageW - marginPx - 10 : marginPx + 10, y + 20);
    y += 38;
  };

  const p = resume.personal;
  drawWrappedText(p.full_name || 'Curriculum Vitae', { sizePx: 34, color: '#0f172a', bold: true, lineHeight: 1.25 });
  if (p.job_title) {
    drawWrappedText(p.job_title, { sizePx: 20, color: '#065f46', bold: true, lineHeight: 1.3 });
  }
  const contacts = [p.mobile, p.email, [p.city, p.country].filter(Boolean).join(', '), p.address]
    .filter(Boolean)
    .join('  ·  ');
  if (contacts) {
    drawWrappedText(contacts, { sizePx: 15, color: '#475569', lineHeight: 1.4 });
  }
  y += 8;
  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(marginPx, y);
  ctx.lineTo(pageW - marginPx, y);
  ctx.stroke();
  y += 12;

  if (p.summary_or_objective) {
    drawSectionHeading(isUrdu ? 'پیشہ ورانہ خلاصہ' : 'PROFESSIONAL SUMMARY');
    drawWrappedText(p.summary_or_objective, { sizePx: 16, color: '#1e293b' });
  }

  if (resume.experience?.length) {
    drawSectionHeading(isUrdu ? 'پیشہ ورانہ تجربہ' : 'WORK EXPERIENCE');
    for (const exp of resume.experience) {
      ensureSpace(50);
      const dates = `${exp.start_date} - ${exp.is_current ? (isUrdu ? 'تاحال' : 'Present') : exp.end_date}`;
      drawWrappedText(`${exp.job_title} — ${exp.company}${exp.city ? `, ${exp.city}` : ''} (${dates})`, {
        sizePx: 17,
        color: '#0f172a',
        bold: true,
      });
      if (exp.description) drawWrappedText(exp.description, { sizePx: 15, color: '#334155', indentPx: 10 });
      for (const resp of exp.responsibilities || []) {
        drawWrappedText(`• ${resp}`, { sizePx: 15, color: '#334155', indentPx: 18 });
      }
      y += 6;
    }
  }

  if (resume.education?.length) {
    drawSectionHeading(isUrdu ? 'تعلیمی قابلیت' : 'EDUCATION');
    for (const edu of resume.education) {
      drawWrappedText(
        `${edu.degree} — ${edu.institution}${edu.city ? `, ${edu.city}` : ''} (${edu.start_year} - ${edu.end_year})${
          edu.grade_or_gpa ? ` · ${edu.grade_or_gpa}` : ''
        }`,
        { sizePx: 16, color: '#0f172a' }
      );
    }
  }

  if (resume.skills?.length) {
    drawSectionHeading(isUrdu ? 'مہارتیں' : 'SKILLS');
    drawWrappedText(resume.skills.map((s) => s.name).join(' · '), { sizePx: 16, color: '#1e293b' });
  }

  if (p.show_languages && resume.languages?.length) {
    drawSectionHeading(isUrdu ? 'زبانیں' : 'LANGUAGES');
    drawWrappedText(resume.languages.map((l) => `${l.language} (${l.proficiency})`).join(' · '), {
      sizePx: 16,
      color: '#1e293b',
    });
  }

  if (p.show_certificates && resume.certificates?.length) {
    drawSectionHeading(isUrdu ? 'سرٹیفکیٹس' : 'CERTIFICATIONS');
    for (const c of resume.certificates) {
      drawWrappedText(`${c.title}${c.issuer ? ` — ${c.issuer}` : ''}${c.year ? ` (${c.year})` : ''}`, {
        sizePx: 15,
        color: '#1e293b',
      });
    }
  }

  if (p.show_references && resume.references?.length) {
    drawSectionHeading(isUrdu ? 'حوالہ جات' : 'REFERENCES');
    for (const r of resume.references) {
      drawWrappedText(
        r.is_upon_request
          ? isUrdu
            ? 'بوقتِ ضرورت پیش کیے جائیں گے۔'
            : 'Available upon request.'
          : `${r.name}${r.designation ? ` — ${r.designation}` : ''}${r.organization ? `, ${r.organization}` : ''}${
              r.phone ? ` (${r.phone})` : ''
            }`,
        { sizePx: 15, color: '#1e293b' }
      );
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: settings.paper_size === 'letter' ? 'letter' : 'a4',
  });

  const pageDataUrls: string[] = [];
  pages.forEach((canvas, idx) => {
    if (idx > 0) pdf.addPage(settings.paper_size === 'letter' ? 'letter' : 'a4', 'portrait');
    const cctx = canvas.getContext('2d')!;
    if (settings.show_page_numbers) {
      cctx.font = `600 14px system-ui, sans-serif`;
      cctx.fillStyle = '#64748b';
      cctx.direction = 'ltr';
      cctx.textAlign = 'right';
      cctx.fillText(`Page ${idx + 1} of ${pages.length}`, pageW - marginPx, pageH - Math.round(marginPx * 0.55));
    }
    if (qrDataUrl && idx === 0) {
      // Keep clean text-only fallback without async image race
    }
    const png = canvas.toDataURL('image/png');
    pageDataUrls.push(png);
    pdf.addImage(png, 'PNG', 0, 0, paper.widthMm, paper.heightMm);
  });

  return { pdf, pageDataUrls };
}

/**
 * Multi-page PDF builder synchronized with `measureCVPagePlan`.
 * Handles Tailwind v4 oklch()/oklab()/color-mix() colors cleanly before html2canvas cloning,
 * and falls back to a crisp structured Canvas/jsPDF renderer if html2canvas fails.
 */
export async function buildCVMultiPagePdf(params: {
  element: HTMLElement;
  resume: ResumeData;
  settings: CVPageSettings;
  autoPrint?: boolean;
}): Promise<{ pdf: jsPDF; filename: string; pageDataUrls: string[] }> {
  const settings = normalizeCVPageSettings(params.settings);
  const paper = CV_PAPER_CONFIG[settings.paper_size];
  const isUrdu = params.resume.language === 'ur';
  const metaDisplay = formatCVDocumentMetadataDisplay(params.resume.document_metadata, isUrdu);
  const cleanName = (params.resume.personal.full_name || 'Resume').replace(/[^a-zA-Z0-9_-]/g, '_');
  const filename = `${cleanName}_${params.resume.type.toUpperCase()}_CV.pdf`;

  let qrDataUrl = '';
  if (metaDisplay.showQrInHeader || metaDisplay.showQrInFooter) {
    try {
      qrDataUrl = await generateCVVerificationQrDataUrl(params.resume, params.resume.document_metadata);
    } catch {
      qrDataUrl = '';
    }
  }

  let capturedNodes: Element[] = [];
  try {
    const plan = measureCVPagePlan(params.element, settings, params.resume.document_metadata);
    const domWidthPx = Math.max(params.element.clientWidth, 320);

    // Collect sanitized CSS for same-origin <link rel="stylesheet"> (production builds)
    const sanitizedSheetByHref = new Map<string, string>();
    for (const sheet of Array.from(document.styleSheets)) {
      try {
        if (!sheet.href) continue;
        const rules = sheet.cssRules;
        if (!rules) continue;
        const rawCss = Array.from(rules)
          .map((r) => r.cssText)
          .join('\n');
        if (/oklch|oklab|color-mix|\blch\(|\blab\(/i.test(rawCss)) {
          sanitizedSheetByHref.set(sheet.href, sanitizeUnsupportedCssColors(rawCss));
        }
      } catch {
        // Cross-origin stylesheet (e.g., Google Fonts) — leave intact
      }
    }

    const captured = captureNormalizedNodeStyles(params.element);
    capturedNodes = captured.nodes;

    const fullCanvas = await html2canvas(params.element, {
      scale: 2,
      width: domWidthPx,
      windowWidth: Math.max(1280, domWidthPx),
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      ignoreElements: (el) => el.classList?.contains('no-print') ?? false,
      onclone: (clonedDoc) => {
        // 1. Replace same-origin <link rel="stylesheet"> containing oklch/oklab with sanitized inline <style>
        clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach((linkEl) => {
          const href = (linkEl as HTMLLinkElement).href;
          const sanitizedCss = sanitizedSheetByHref.get(href);
          if (sanitizedCss) {
            const replacement = clonedDoc.createElement('style');
            replacement.textContent = sanitizedCss;
            linkEl.replaceWith(replacement);
          }
        });

        // 2. Scrub oklch/oklab/color-mix tokens from all inline <style> elements
        clonedDoc.querySelectorAll('style').forEach((styleEl) => {
          if (styleEl.textContent && /oklch|oklab|color-mix|\blch\(|\blab\(/i.test(styleEl.textContent)) {
            styleEl.textContent = sanitizeUnsupportedCssColors(styleEl.textContent);
          }
        });

        const scaleBox = clonedDoc.getElementById('printable-cv-document-scale-box');
        if (scaleBox) {
          scaleBox.style.width = 'auto';
          scaleBox.style.height = 'auto';
          scaleBox.style.overflow = 'visible';
          scaleBox.style.boxShadow = 'none';
          scaleBox.style.borderRadius = '0';
        }

        const zoomShell = clonedDoc.getElementById('printable-cv-document-zoom-shell');
        if (zoomShell) {
          zoomShell.style.transform = 'none';
          zoomShell.style.width = `${paper.widthMm}mm`;
          zoomShell.style.height = 'auto';
        }

        const clonedRoot = clonedDoc.getElementById('printable-cv-document');
        if (clonedRoot) {
          clonedRoot.style.width = `${paper.widthMm}mm`;
          clonedRoot.style.minWidth = `${paper.widthMm}mm`;
          clonedRoot.style.maxWidth = `${paper.widthMm}mm`;
          clonedRoot.style.boxShadow = 'none';
          clonedRoot.style.borderRadius = '0';
          clonedRoot.style.border = 'none';
          clonedRoot.style.margin = '0';

          // 3. Apply live browser-resolved rgb/rgba colors directly onto cloned nodes
          const allCloned = [clonedRoot, ...Array.from(clonedRoot.querySelectorAll('*'))];
          allCloned.forEach((node) => {
            const idx = node.getAttribute('data-cv-pdf-idx');
            if (!idx) return;
            const snap = captured.styleMap.get(idx);
            if (!snap) return;
            const styleObj = (node as HTMLElement | SVGElement).style;
            if (!styleObj) return;
            for (const [prop, val] of Object.entries(snap.colors)) {
              styleObj.setProperty(prop, val, 'important');
            }
            if (snap.stripBoxShadow) {
              styleObj.setProperty('box-shadow', 'none', 'important');
            }
            if (snap.stripBgImage) {
              styleObj.setProperty('background-image', 'none', 'important');
            }
          });

          // Hide broken external images so html2canvas never aborts
          clonedRoot.querySelectorAll('img').forEach((img) => {
            if (!img.complete || img.naturalWidth === 0) {
              img.style.display = 'none';
            }
          });
        }
      },
    });

    const canvasScale = fullCanvas.width / domWidthPx;
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: settings.paper_size === 'letter' ? 'letter' : 'a4',
    });

    const marginMm = plan.marginMm;
    const contentWidthMm = paper.widthMm - marginMm * 2;
    const fullName = params.resume.personal.full_name?.trim() || 'Curriculum Vitae';
    const jobTitle = params.resume.personal.job_title?.trim();
    const headerLeftLabel = jobTitle ? `${fullName} · ${jobTitle}` : fullName;
    const qrSizeMm = 8.5;
    const qrImgEl = qrDataUrl ? await loadQrImageEl(qrDataUrl) : null;

    const sheetWidthPx = fullCanvas.width;
    const sheetHeightPx = Math.round(sheetWidthPx * (paper.heightMm / paper.widthMm));
    const sheetPxPerMm = sheetWidthPx / paper.widthMm;

    const pageDataUrls: string[] = [];

    for (let i = 0; i < plan.pages.length; i += 1) {
      const slice = plan.pages[i];
      if (i > 0) {
        pdf.addPage(settings.paper_size === 'letter' ? 'letter' : 'a4', 'portrait');
      }

      const srcY = Math.max(0, Math.round(slice.startPx * canvasScale));
      const maxAvailH = Math.max(1, fullCanvas.height - srcY);
      const srcH = Math.min(maxAvailH, Math.max(1, Math.round(slice.sliceHeightPx * canvasScale)));

      const sliceHeightMm = (srcH * paper.widthMm) / fullCanvas.width;
      const targetY = i === 0 ? 0 : marginMm + plan.headerReserveMm;

      // Composite full-size A4 Vertical (or Letter Vertical) sheet with exact 1" margins & headers/footers
      const sheetCanvas = document.createElement('canvas');
      sheetCanvas.width = sheetWidthPx;
      sheetCanvas.height = sheetHeightPx;
      const sctx = sheetCanvas.getContext('2d')!;
      sctx.fillStyle = '#ffffff';
      sctx.fillRect(0, 0, sheetWidthPx, sheetHeightPx);

      sctx.drawImage(
        fullCanvas,
        0,
        srcY,
        fullCanvas.width,
        srcH,
        0,
        Math.round(targetY * sheetPxPerMm),
        sheetWidthPx,
        Math.round(sliceHeightMm * sheetPxPerMm)
      );

      // Mask top & bottom margins cleanly on white so edge strokes never bleed into margin zones
      sctx.fillStyle = '#ffffff';
      if (i === 0 && plan.page1HeaderReserveMm > 0) {
        sctx.fillRect(0, 0, sheetWidthPx, Math.round((marginMm + plan.page1HeaderReserveMm - 0.5) * sheetPxPerMm));
      } else if (i > 0) {
        sctx.fillRect(0, 0, sheetWidthPx, Math.round((marginMm + plan.headerReserveMm) * sheetPxPerMm));
      }
      const bottomMaskStartPx = Math.round((paper.heightMm - marginMm - plan.footerReserveMm) * sheetPxPerMm);
      sctx.fillRect(0, bottomMaskStartPx, sheetWidthPx, sheetHeightPx - bottomMaskStartPx);

      // Every-page Document Metadata Header OR Page 2+ Continuation Header
      if (metaDisplay.showHeader) {
        const hasQrHere = Boolean(qrImgEl && metaDisplay.showQrInHeader);
        const bannerWidthMm = hasQrHere ? contentWidthMm - (qrSizeMm + 2) : contentWidthMm;
        const bannerX = hasQrHere && isUrdu ? marginMm + qrSizeMm + 2 : marginMm;
        const topLeft =
          metaDisplay.headerLeft || (i > 0 && settings.show_continuation_header ? headerLeftLabel : fullName);
        const topRightParts: string[] = [];
        if (metaDisplay.headerRight) topRightParts.push(metaDisplay.headerRight);
        if (i > 0 && settings.show_continuation_header) {
          topRightParts.push(isUrdu ? `صفحہ ${i + 1}` : `Page ${i + 1}`);
        }
        const headerCanvas = renderBannerCanvasEl({
          widthMm: bannerWidthMm,
          heightMm: 6.5,
          leftText: topLeft,
          rightText: topRightParts.join(' · '),
          isRtl: isUrdu,
          borderPosition: 'bottom',
          leftBold: true,
        });
        if (headerCanvas) {
          sctx.drawImage(
            headerCanvas,
            Math.round(bannerX * sheetPxPerMm),
            Math.round((marginMm - 0.3) * sheetPxPerMm),
            Math.round(bannerWidthMm * sheetPxPerMm),
            Math.round(6.5 * sheetPxPerMm)
          );
        }
        if (hasQrHere && qrImgEl) {
          const qrX = isUrdu ? marginMm : paper.widthMm - marginMm - qrSizeMm;
          sctx.drawImage(
            qrImgEl,
            Math.round(qrX * sheetPxPerMm),
            Math.round((marginMm - 0.8) * sheetPxPerMm),
            Math.round(qrSizeMm * sheetPxPerMm),
            Math.round(qrSizeMm * sheetPxPerMm)
          );
        }
      } else if (i > 0 && settings.show_continuation_header) {
        const headerCanvas = renderBannerCanvasEl({
          widthMm: contentWidthMm,
          heightMm: 6.2,
          leftText: headerLeftLabel,
          rightText: isUrdu
            ? `تسلسل · صفحہ ${i + 1} از ${plan.pageCount}`
            : `Continuation · Page ${i + 1}`,
          isRtl: isUrdu,
          borderPosition: 'bottom',
          leftBold: true,
        });
        if (headerCanvas) {
          sctx.drawImage(
            headerCanvas,
            Math.round(marginMm * sheetPxPerMm),
            Math.round((marginMm - 0.5) * sheetPxPerMm),
            Math.round(contentWidthMm * sheetPxPerMm),
            Math.round(6.2 * sheetPxPerMm)
          );
        }
      }

      // Every-page Document Metadata Footer + Optional Page X of Y + Optional Footer QR
      if (metaDisplay.showFooter || settings.show_page_numbers) {
        const hasQrHere = Boolean(qrImgEl && metaDisplay.showQrInFooter);
        const bannerWidthMm = hasQrHere ? contentWidthMm - (qrSizeMm + 2) : contentWidthMm;
        const bannerX = hasQrHere && isUrdu ? marginMm + qrSizeMm + 2 : marginMm;
        const footerLeft = metaDisplay.showFooter ? metaDisplay.footerLeft : fullName;
        const footerRight = settings.show_page_numbers
          ? isUrdu
            ? `صفحہ ${i + 1} از ${plan.pageCount}`
            : `Page ${i + 1} of ${plan.pageCount}`
          : '';
        const footerCanvas = renderBannerCanvasEl({
          widthMm: bannerWidthMm,
          heightMm: 5.8,
          leftText: footerLeft,
          rightText: footerRight,
          isRtl: isUrdu,
          borderPosition: 'top',
          leftBold: false,
        });
        if (footerCanvas) {
          const footerY = paper.heightMm - marginMm - (hasQrHere ? 7.2 : 4.8);
          sctx.drawImage(
            footerCanvas,
            Math.round(bannerX * sheetPxPerMm),
            Math.round(footerY * sheetPxPerMm),
            Math.round(bannerWidthMm * sheetPxPerMm),
            Math.round(5.8 * sheetPxPerMm)
          );
        }
        if (hasQrHere && qrImgEl) {
          const qrX = isUrdu ? marginMm : paper.widthMm - marginMm - qrSizeMm;
          const qrY = paper.heightMm - marginMm - qrSizeMm;
          sctx.drawImage(
            qrImgEl,
            Math.round(qrX * sheetPxPerMm),
            Math.round(qrY * sheetPxPerMm),
            Math.round(qrSizeMm * sheetPxPerMm),
            Math.round(qrSizeMm * sheetPxPerMm)
          );
        }
      }

      const fullSheetPng = sheetCanvas.toDataURL('image/png');
      pageDataUrls.push(fullSheetPng);
      pdf.addImage(fullSheetPng, 'PNG', 0, 0, paper.widthMm, paper.heightMm, undefined, 'FAST');
    }

    if (params.autoPrint) {
      pdf.autoPrint();
    }
    return { pdf, filename, pageDataUrls };
  } catch (err) {
    console.warn('html2canvas CV capture fallback triggered:', err);
    const fallback = renderFallbackStructuredCVPdf({
      resume: params.resume,
      settings,
      qrDataUrl,
    });
    if (params.autoPrint) {
      fallback.pdf.autoPrint();
    }
    return { pdf: fallback.pdf, filename, pageDataUrls: fallback.pageDataUrls };
  } finally {
    capturedNodes.forEach((n) => n.removeAttribute('data-cv-pdf-idx'));
  }
}

export async function exportCVToMultiPagePdf(params: {
  element: HTMLElement;
  resume: ResumeData;
  settings: CVPageSettings;
}): Promise<void> {
  const { pdf, filename } = await buildCVMultiPagePdf(params);
  pdf.save(filename);
}

