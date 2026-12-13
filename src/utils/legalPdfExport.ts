import jsPDF from 'jspdf';
import type {
  Category,
  LegalFormTemplate,
  NormalUserTransaction,
  PrintSettings,
  Subcategory,
  User,
  VendorGeneratedDocument,
} from '../types';
import { StorageService } from '../services/storage';
import { computeDeedChecksum, generateDeedQrDataUrl } from './deedQr';
import { ensureJameelFontLoaded } from '../services/typographyConfig';
import { toEnglishDigits } from './englishDigits';

export type ExecutionSlotKey = 'party1' | 'party2' | 'witness1' | 'witness2';

export interface ExecutionSlotMedia {
  signature?: string;
  thumb?: string;
  photo?: string;
  name?: string;
  fatherName?: string;
  cnic?: string;
  roleLabel?: string;
}

export type ExecutionMediaMap = Partial<Record<ExecutionSlotKey, ExecutionSlotMedia>>;

export interface ExportLegalPdfInput {
  title: string;
  titleUr?: string;
  categoryName?: string;
  categoryNameUr?: string;
  subcategoryName?: string;
  subcategoryNameUr?: string;
  language: 'ur' | 'en';
  uiLanguage?: 'ur' | 'en';
  bodyText: string;
  isBilingualMode?: boolean;
  bilingualSecondaryText?: string;
  serialNumber?: string;
  sequenceNumber?: number;
  receiptNumber?: string;
  issuedDate?: string;
  status?: 'finalized' | 'printed' | 'cancelled' | 'paid' | 'draft';
  cancellationReason?: string;
  vendorName?: string;
  vendorCode?: string;
  businessName?: string;
  vendorMobile?: string;
  printSettings?: PrintSettings;
  showExecutionBoxes?: boolean;
  executionMedia?: ExecutionMediaMap;
  extraWitnesses?: ExecutionSlotMedia[];
  qrDataUrl?: string;
  checksum?: string;
  fileNameBase?: string;
  autoPrint?: boolean;
}

const PX_PER_MM = 8; // ~203 DPI high-resolution canvas compositor for crisp Nastaleeq & Serif output

export const DEFAULT_PDF_PRINT_SETTINGS: PrintSettings = {
  paperSize: 'a4',
  templateStyle: 'official',
  showWatermark: true,
  marginPreset: 'standard',
  marginTop: 18,
  marginBottom: 18,
  marginLeft: 18,
  marginRight: 18,
  showQrCode: true,
  qrPosition: 'bottom-end',
  includeExecutionBoxes: false,
  showStampCalibrationGuide: false,
};

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function detectIsUrduText(text: string, fallbackLang: 'ur' | 'en'): boolean {
  if (fallbackLang === 'ur') return true;
  const matches = text.match(/[\u0600-\u06FF]/g);
  return Boolean(matches && matches.length > 12);
}

function drawJudicialWatermark(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number
) {
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.strokeStyle = '#064e3b';
  ctx.fillStyle = '#064e3b';

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.88, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  // Central scales / emblem geometry
  const s = radius * 0.42;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - s * 0.75);
  ctx.lineTo(centerX, centerY + s * 0.65);
  ctx.moveTo(centerX - s * 0.5, centerY + s * 0.65);
  ctx.lineTo(centerX + s * 0.5, centerY + s * 0.65);
  ctx.moveTo(centerX - s * 0.72, centerY - s * 0.45);
  ctx.lineTo(centerX + s * 0.72, centerY - s * 0.45);
  ctx.stroke();

  // Left & Right scale pans
  ctx.lineWidth = 2.5;
  for (const dir of [-1, 1]) {
    const px = centerX + dir * s * 0.72;
    const py = centerY - s * 0.45;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - s * 0.22, py + s * 0.48);
    ctx.moveTo(px, py);
    ctx.lineTo(px + s * 0.22, py + s * 0.48);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py + s * 0.48, s * 0.22, 0, Math.PI, false);
    ctx.stroke();
  }

  ctx.font = `700 ${Math.round(radius * 0.14)}px "JetBrains Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'ltr';
  ctx.fillText('DEED WRITER', centerX, centerY - radius * 0.74);
  ctx.font = `600 ${Math.round(radius * 0.1)}px "JetBrains Mono", monospace`;
  ctx.fillText('MUJAHID AYUB ENTERPRISES', centerX, centerY + radius * 0.74);
  ctx.restore();
}

function drawCompactSeal(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number
) {
  ctx.save();
  ctx.strokeStyle = '#064e3b';
  ctx.fillStyle = '#064e3b';

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();

  const s = radius * 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY - s * 0.75);
  ctx.lineTo(centerX, centerY + s * 0.65);
  ctx.moveTo(centerX - s * 0.45, centerY + s * 0.65);
  ctx.lineTo(centerX + s * 0.45, centerY + s * 0.65);
  ctx.moveTo(centerX - s * 0.68, centerY - s * 0.42);
  ctx.lineTo(centerX + s * 0.68, centerY - s * 0.42);
  ctx.stroke();
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string,
  direction: 'rtl' | 'ltr'
): string[] {
  ctx.save();
  ctx.font = font;
  ctx.direction = direction;

  const paragraphs = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const trimmedRight = para.replace(/\s+$/g, '');
    if (!trimmedRight.trim()) {
      lines.push('');
      continue;
    }

    const words = trimmedRight.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        currentLine = candidate;
      } else {
        if (currentLine) {
          lines.push(currentLine);
          currentLine = '';
        }
        if (ctx.measureText(word).width <= maxWidth) {
          currentLine = word;
        } else {
          // Break unusually long unspaced tokens cleanly
          let chunk = '';
          for (const ch of word) {
            const nextChunk = chunk + ch;
            if (ctx.measureText(nextChunk).width > maxWidth && chunk) {
              lines.push(chunk);
              chunk = ch;
            } else {
              chunk = nextChunk;
            }
          }
          currentLine = chunk;
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }
  }

  ctx.restore();
  return lines;
}

export async function buildLegalDocumentPdf(input: ExportLegalPdfInput): Promise<{
  pdf: jsPDF;
  fileName: string;
  pageCount: number;
  pageDataUrls: string[];
}> {
  if (typeof document !== 'undefined') {
    await ensureJameelFontLoaded(document);
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // proceed with loaded fonts
      }
    }
  }

  const settings: PrintSettings = {
    ...DEFAULT_PDF_PRINT_SETTINGS,
    ...(input.printSettings || {}),
  };

  const paperFormat = settings.paperSize === 'legal' ? 'legal' : 'a4';
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: paperFormat,
    compress: true,
  });

  const pageWidthMm = pdf.internal.pageSize.getWidth();
  const pageHeightMm = pdf.internal.pageSize.getHeight();
  const canvasW = Math.round(pageWidthMm * PX_PER_MM);
  const canvasH = Math.round(pageHeightMm * PX_PER_MM);

  const marginTopPx = Math.max(8, Math.min(140, Number(settings.marginTop ?? 18))) * PX_PER_MM;
  const continuationTopPx =
    settings.marginPreset === 'stamp_paper' || Number(settings.marginTop ?? 18) >= 50
      ? 18 * PX_PER_MM
      : marginTopPx;
  const marginBottomPx = Math.max(10, Math.min(50, Number(settings.marginBottom ?? 18))) * PX_PER_MM;
  const marginLeftPx = Math.max(8, Math.min(45, Number(settings.marginLeft ?? 18))) * PX_PER_MM;
  const marginRightPx = Math.max(8, Math.min(45, Number(settings.marginRight ?? 18))) * PX_PER_MM;

  const contentLeft = marginLeftPx;
  const contentRight = canvasW - marginRightPx;
  const contentWidth = Math.max(200, contentRight - contentLeft);
  const footerReservePx = 58;
  const maxBodyY = canvasH - marginBottomPx - footerReservePx;

  const isDocUrdu = detectIsUrduText(input.bodyText, input.language);
  const uiUrdu = (input.uiLanguage || input.language) === 'ur';
  const issuedDate = toEnglishDigits(input.issuedDate || new Date().toISOString().split('T')[0]);

  const checksum =
    input.checksum ||
    (input.serialNumber
      ? computeDeedChecksum(input.serialNumber, input.bodyText)
      : computeDeedChecksum('DRAFT', input.bodyText));

  let qrDataUrl = input.qrDataUrl || '';
  if (!qrDataUrl && settings.showQrCode !== false && input.serialNumber) {
    try {
      qrDataUrl = await generateDeedQrDataUrl(input.serialNumber, {
        size: 180,
        margin: 1,
        checksum,
      });
    } catch {
      qrDataUrl = '';
    }
  }
  const qrImage = qrDataUrl ? await loadImage(qrDataUrl) : null;

  const pages: HTMLCanvasElement[] = [];

  const createBlankPage = (pageNum: number): {
    canvas: HTMLCanvasElement;
    ctx: CanvasRenderingContext2D;
    cursorY: number;
  } => {
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasW, canvasH);

    if (settings.showWatermark) {
      drawJudicialWatermark(ctx, canvasW / 2, canvasH / 2, Math.min(canvasW, canvasH) * 0.27);
    }

    let y = pageNum === 1 ? marginTopPx : continuationTopPx;

    // Optional Top-End QR Badge on Page 1
    const hasTopQr =
      pageNum === 1 &&
      qrImage &&
      settings.showQrCode !== false &&
      settings.qrPosition === 'top-end';

    if (hasTopQr && qrImage) {
      const boxSize = 128;
      const boxX = isDocUrdu ? marginLeftPx : canvasW - marginRightPx - boxSize;
      const boxY = Math.max(24, y);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.fillRect(boxX, boxY, boxSize, boxSize + 34);
      ctx.strokeRect(boxX, boxY, boxSize, boxSize + 34);
      ctx.drawImage(qrImage, boxX + 8, boxY + 6, boxSize - 16, boxSize - 16);
      ctx.fillStyle = '#1e293b';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.direction = 'ltr';
      ctx.fillText(input.serialNumber || 'VERIFY QR', boxX + boxSize / 2, boxY + boxSize + 10, boxSize - 8);
      ctx.fillStyle = '#64748b';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(checksum, boxX + boxSize / 2, boxY + boxSize + 26, boxSize - 8);
      ctx.restore();
    }

    if (pageNum === 1) {
      if (settings.templateStyle === 'official') {
        // Reserve horizontal space if top-corner QR is rendered so header text never collides
        const headerLeft = hasTopQr && isDocUrdu ? contentLeft + 144 : contentLeft;
        const headerRight = hasTopQr && !isDocUrdu ? contentRight - 144 : contentRight;
        const headerCenter = (headerLeft + headerRight) / 2;
        const headerSpanW = Math.max(400, headerRight - headerLeft);

        ctx.save();
        ctx.direction = 'ltr';
        ctx.fillStyle = '#475569';
        ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('DEED WRITER', headerLeft, y + 18);
        ctx.textAlign = 'center';
        ctx.fillText('MUJAHID AYUB ENTERPRISES', headerCenter, y + 18);
        ctx.textAlign = 'right';
        ctx.fillText('PRIVATE DEEDS PORTAL', headerRight, y + 18);

        y += 30;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(headerLeft, y);
        ctx.lineTo(headerRight, y);
        ctx.stroke();

        y += 22;
        // Judicial Seal + Chamber Title
        const sealRadius = 30;
        drawCompactSeal(ctx, Math.max(headerLeft + sealRadius + 4, headerCenter - 320), y + 32, sealRadius);

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 40px "EB Garamond", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('DEED WRITER', headerCenter + 16, y + 30, headerSpanW - 90);

        ctx.fillStyle = '#475569';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          'PRIVATE UNREGISTERED DEEDS, NOTICES & BILATERAL AGREEMENTS',
          headerCenter + 16,
          y + 58,
          headerSpanW - 90
        );

        y += hasTopQr ? 116 : 86;

        // Cancelled Alert Banner
        if (input.status === 'cancelled') {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(contentLeft, y, contentWidth, 48);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 20px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.fillText(
            `⚠ OFFICIAL NOTICE: CANCELLED DOCUMENT${
              input.cancellationReason ? ` — ${input.cancellationReason.slice(0, 46)}` : ''
            }`,
            contentLeft + 16,
            y + 31,
            contentWidth - 32
          );
          y += 60;
        }

        // Metadata Strip
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(contentLeft, y);
        ctx.lineTo(contentRight, y);
        ctx.stroke();
        y += 28;

        ctx.fillStyle = '#334155';
        ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Category: ${(input.categoryName || 'Legal Deed').slice(0, 28)}`, contentLeft, y, contentWidth * 0.34);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 19px "JetBrains Mono", monospace';
        ctx.fillText(
          `SERIAL: ${input.serialNumber || 'PROVISIONAL DRAFT'}`,
          canvasW / 2,
          y,
          contentWidth * 0.36
        );

        ctx.textAlign = 'right';
        ctx.fillStyle = '#334155';
        ctx.font = '600 19px "JetBrains Mono", monospace';
        ctx.fillText(
          `${input.vendorCode ? `${input.vendorCode} · ` : ''}${issuedDate}`,
          contentRight,
          y,
          contentWidth * 0.28
        );

        y += 18;
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(contentLeft, y);
        ctx.lineTo(contentRight, y);
        ctx.stroke();

        y += 24;

        // Title Banner Box (generous height for Urdu Nastaleeq ascenders/descenders)
        const displayTitle = isDocUrdu && input.titleUr ? input.titleUr : input.title;
        const bannerH = isDocUrdu ? 112 : 96;
        ctx.fillStyle = '#f1f5f9';
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.fillRect(contentLeft, y, contentWidth, bannerH);
        ctx.strokeRect(contentLeft, y, contentWidth, bannerH);

        ctx.fillStyle = '#020617';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
        ctx.font = isDocUrdu
          ? '700 48px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
          : '700 38px "EB Garamond", Georgia, serif';
        ctx.fillText(displayTitle, canvasW / 2, y + (isDocUrdu ? 46 : 38), contentWidth - 40);

        ctx.direction = 'ltr';
        ctx.fillStyle = '#475569';
        ctx.font = '500 18px "JetBrains Mono", monospace';
        ctx.fillText(
          `${input.subcategoryName || input.title} (${input.language.toUpperCase()})`,
          canvasW / 2,
          y + bannerH - 22,
          contentWidth - 40
        );
        ctx.textBaseline = 'alphabetic';

        y += bannerH + 28;
        ctx.restore();
      } else {
        // Standard Clean Header (Optimized for Government Stamp Paper / Plain A4)
        ctx.save();
        if (input.status === 'cancelled') {
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(contentLeft, y, contentWidth, 46);
          ctx.fillStyle = '#ffffff';
          ctx.font = '700 20px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.direction = 'ltr';
          ctx.fillText('⚠ CANCELLED DOCUMENT', contentLeft + 16, y + 30);
          y += 58;
        }

        const headerMaxW = hasTopQr ? contentWidth - 280 : contentWidth - 24;
        const displayTitle = isDocUrdu && input.titleUr ? input.titleUr : input.title;
        ctx.fillStyle = '#020617';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
        ctx.font = isDocUrdu
          ? '700 50px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
          : '700 38px "EB Garamond", Georgia, serif';
        ctx.fillText(displayTitle, canvasW / 2, y + (isDocUrdu ? 36 : 26), headerMaxW);
        ctx.textBaseline = 'alphabetic';

        y += isDocUrdu ? 76 : 56;
        ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
        ctx.fillStyle = '#475569';
        ctx.font = isDocUrdu
          ? '500 26px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
          : '500 19px "JetBrains Mono", monospace';
        const subMetaLabel =
          isDocUrdu && input.subcategoryNameUr
            ? input.subcategoryNameUr
            : input.subcategoryName || (isDocUrdu ? 'قانونی دستاویز' : 'Legal Document');
        ctx.fillText(
          `${subMetaLabel} · ${input.serialNumber || (isDocUrdu ? 'مسودہ' : 'DRAFT')} · ${issuedDate}`,
          canvasW / 2,
          y,
          headerMaxW
        );

        y += hasTopQr ? Math.max(24, 168 - (isDocUrdu ? 76 : 56)) : 22;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(contentLeft, y);
        ctx.lineTo(contentRight, y);
        ctx.stroke();

        y += 32;
        ctx.restore();
      }
    } else {
      // Continuation page subtle running header
      ctx.save();
      ctx.direction = 'ltr';
      ctx.fillStyle = '#64748b';
      ctx.font = '600 19px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(
        `${input.title.slice(0, 44)}${input.title.length > 44 ? '...' : ''}`,
        contentLeft,
        y + 16
      );
      ctx.textAlign = 'right';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(
        `${input.serialNumber ? `Serial: ${input.serialNumber} · ` : ''}${issuedDate}`,
        contentRight,
        y + 16
      );
      y += 28;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(contentLeft, y);
      ctx.lineTo(contentRight, y);
      ctx.stroke();
      y += 32;
      ctx.restore();
    }

    return { canvas, ctx, cursorY: y };
  };

  let currentPage = createBlankPage(1);
  pages.push(currentPage.canvas);

  const ensureSpace = (neededHeight: number) => {
    if (currentPage.cursorY + neededHeight > maxBodyY) {
      currentPage = createBlankPage(pages.length + 1);
      pages.push(currentPage.canvas);
    }
  };

  // Render Body Text (Single-Column or Side-by-Side Bilingual)
  if (input.isBilingualMode && input.bilingualSecondaryText !== undefined) {
    const colGap = 36;
    const colW = (contentWidth - colGap) / 2;
    const enLeft = contentLeft;
    const urRight = contentRight;
    const dividerX = contentLeft + colW + colGap / 2;

    const enText = toEnglishDigits(!isDocUrdu ? input.bodyText : input.bilingualSecondaryText);
    const urText = toEnglishDigits(isDocUrdu ? input.bodyText : input.bilingualSecondaryText);

    const enFont = '400 28px "EB Garamond", Georgia, serif';
    const urFont = '400 35px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif';
    const enLines = wrapTextLines(currentPage.ctx, enText, colW - 10, enFont, 'ltr');
    const urLines = wrapTextLines(currentPage.ctx, urText, colW - 10, urFont, 'rtl');
    const rowStep = 58;

    // Column Header strip
    ensureSpace(56);
    currentPage.ctx.save();
    currentPage.ctx.fillStyle = '#334155';
    currentPage.ctx.font = '700 19px "JetBrains Mono", monospace';
    currentPage.ctx.direction = 'ltr';
    currentPage.ctx.textAlign = 'left';
    currentPage.ctx.fillText('ENGLISH VERSION', enLeft, currentPage.cursorY + 20);
    currentPage.ctx.textAlign = 'right';
    currentPage.ctx.direction = 'rtl';
    currentPage.ctx.font = '700 28px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif';
    currentPage.ctx.fillText('اردو متن', urRight, currentPage.cursorY + 22);
    currentPage.ctx.strokeStyle = '#cbd5e1';
    currentPage.ctx.lineWidth = 1.5;
    currentPage.ctx.beginPath();
    currentPage.ctx.moveTo(contentLeft, currentPage.cursorY + 36);
    currentPage.ctx.lineTo(contentRight, currentPage.cursorY + 36);
    currentPage.ctx.stroke();
    currentPage.ctx.restore();
    currentPage.cursorY += 54;

    const totalRows = Math.max(enLines.length, urLines.length);
    for (let i = 0; i < totalRows; i++) {
      ensureSpace(rowStep);
      const y = currentPage.cursorY;
      const ctx = currentPage.ctx;
      ctx.save();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dividerX, y - 30);
      ctx.lineTo(dividerX, y + 28);
      ctx.stroke();

      ctx.fillStyle = '#000000';
      if (enLines[i]) {
        ctx.font = enFont;
        ctx.direction = 'ltr';
        ctx.textAlign = 'left';
        ctx.fillText(enLines[i], enLeft, y);
      }
      if (urLines[i]) {
        ctx.font = urFont;
        ctx.direction = 'rtl';
        ctx.textAlign = 'right';
        ctx.fillText(urLines[i], urRight, y);
      }
      ctx.restore();
      currentPage.cursorY += rowStep;
    }
  } else {
    const bodyFont = isDocUrdu
      ? '400 44px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
      : '400 34px "EB Garamond", Georgia, serif';
    const lineHeight = isDocUrdu ? 82 : 52;
    const blankHeight = isDocUrdu ? 36 : 24;
    const bodyLines = wrapTextLines(
      currentPage.ctx,
      toEnglishDigits(input.bodyText),
      contentWidth,
      bodyFont,
      isDocUrdu ? 'rtl' : 'ltr'
    );

    for (const line of bodyLines) {
      if (!line) {
        currentPage.cursorY += blankHeight;
        if (currentPage.cursorY > maxBodyY) {
          currentPage = createBlankPage(pages.length + 1);
          pages.push(currentPage.canvas);
        }
        continue;
      }
      ensureSpace(lineHeight);
      const ctx = currentPage.ctx;
      ctx.save();
      ctx.fillStyle = '#000000';
      ctx.font = bodyFont;
      ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
      ctx.textAlign = isDocUrdu ? 'right' : 'left';
      ctx.fillText(line, isDocUrdu ? contentRight : contentLeft, currentPage.cursorY + (isDocUrdu ? 42 : 30));
      ctx.restore();
      currentPage.cursorY += lineHeight;
    }
  }

  // Optional Party & Witness Execution Boxes
  const hasAnyExecutionMedia = Boolean(
    (input.executionMedia &&
      Object.values(input.executionMedia).some(
        (m) => m && (m.signature || m.thumb || m.photo || m.name || m.fatherName || m.cnic)
      )) ||
      (input.extraWitnesses && input.extraWitnesses.length > 0)
  );
  const showBoxes = Boolean(
    input.showExecutionBoxes ?? (settings.includeExecutionBoxes || hasAnyExecutionMedia)
  );
  if (showBoxes) {
    type RenderSlot = {
      en: string;
      ur: string;
      includePhoto: boolean;
      media?: ExecutionSlotMedia;
    };

    const p1Media = input.executionMedia?.party1;
    const p2Media = input.executionMedia?.party2;

    const slots: RenderSlot[] = [
      {
        en: p1Media?.roleLabel ? `First Party (${p1Media.roleLabel})` : 'First Party / Executant',
        ur: p1Media?.roleLabel ? `فریقِ اول (${p1Media.roleLabel})` : 'فریقِ اول / مقر',
        includePhoto: true,
        media: p1Media,
      },
      {
        en: p2Media?.roleLabel ? `Second Party (${p2Media.roleLabel})` : 'Second Party / Beneficiary',
        ur: p2Media?.roleLabel ? `فریقِ دوم (${p2Media.roleLabel})` : 'فریقِ دوم / مقر لہ',
        includePhoto: true,
        media: p2Media,
      },
      {
        en: 'Witness No. 1',
        ur: 'گواہ نمبر 1',
        includePhoto: false,
        media: input.executionMedia?.witness1,
      },
      {
        en: 'Witness No. 2',
        ur: 'گواہ نمبر 2',
        includePhoto: false,
        media: input.executionMedia?.witness2,
      },
      ...(input.extraWitnesses || []).map((ew, i) => ({
        en: `Witness No. ${i + 3}`,
        ur: `گواہ نمبر ${i + 3}`,
        includePhoto: false,
        media: ew,
      })),
    ];

    const loadedSlotImages = await Promise.all(
      slots.map(async (s) => {
        const m = s.media;
        const [sigImg, thumbImg, photoImg] = await Promise.all([
          m?.signature ? loadImage(m.signature) : Promise.resolve(null),
          m?.thumb ? loadImage(m.thumb) : Promise.resolve(null),
          s.includePhoto && m?.photo ? loadImage(m.photo) : Promise.resolve(null),
        ]);
        return { media: m, sigImg, thumbImg, photoImg };
      })
    );

    const drawContainImage = (
      c: CanvasRenderingContext2D,
      img: HTMLImageElement,
      rx: number,
      ry: number,
      rw: number,
      rh: number
    ) => {
      if (!img.width || !img.height || rw <= 0 || rh <= 0) return;
      const scale = Math.min(rw / img.width, rh / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = rx + (rw - dw) / 2;
      const dy = ry + (rh - dh) / 2;
      c.drawImage(img, dx, dy, dw, dh);
    };

    const gridGap = 24;
    const cellW = (contentWidth - gridGap) / 2;
    const cellH = 224;
    const rowStep = cellH + 22;

    ensureSpace(100 + rowStep);
    currentPage.cursorY += 24;
    {
      const ctx = currentPage.ctx;
      ctx.save();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(contentLeft, currentPage.cursorY);
      ctx.lineTo(contentRight, currentPage.cursorY);
      ctx.stroke();
      currentPage.cursorY += 38;

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
      ctx.font = isDocUrdu
        ? '700 34px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
        : '700 21px "JetBrains Mono", monospace';
      ctx.fillText(
        isDocUrdu
          ? 'فریقین و گواہان کے دستخط، نشانِ انگوٹھا اور شناخت'
          : 'EXECUTION BLOCK — PARTY SIGNATURES, THUMB IMPRESSIONS & WITNESSES',
        canvasW / 2,
        currentPage.cursorY
      );
      ctx.restore();
      currentPage.cursorY += 28;
    }

    for (let idx = 0; idx < slots.length; idx += 2) {
      ensureSpace(rowStep);
      const rowSlots = slots.slice(idx, idx + 2);
      const rowY = currentPage.cursorY;
      const ctx = currentPage.ctx;
      ctx.save();

      rowSlots.forEach((slot, localCol) => {
        const globalIdx = idx + localCol;
        const bx = contentLeft + localCol * (cellW + gridGap);
        const by = rowY;
        const assets = loadedSlotImages[globalIdx];

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.8;
        ctx.fillRect(bx, by, cellW, cellH);
        ctx.strokeRect(bx, by, cellW, cellH);

        const thumbW = 94;
        const photoW = slot.includePhoto ? 94 : 0;
        const mediaReserve = thumbW + photoW + (slot.includePhoto ? 28 : 18);
        // Properly anchor text zone OPPOSITE the Thumb/Photo boxes in both Urdu RTL and English LTR
        const textZoneLeft = isDocUrdu ? bx + mediaReserve + 10 : bx + 14;
        const textZoneRight = isDocUrdu ? bx + cellW - 14 : bx + cellW - mediaReserve - 10;
        const textAreaW = Math.max(100, textZoneRight - textZoneLeft);
        const textX = isDocUrdu ? textZoneRight : textZoneLeft;

        ctx.fillStyle = '#0f172a';
        ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
        ctx.textAlign = isDocUrdu ? 'right' : 'left';
        ctx.font = isDocUrdu
          ? '700 30px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
          : '700 21px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(isDocUrdu ? slot.ur : slot.en, textX, by + 34, textAreaW);

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(textZoneLeft, by + 48);
        ctx.lineTo(textZoneRight, by + 48);
        ctx.stroke();

        // Signature row
        ctx.fillStyle = '#475569';
        ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
        ctx.textAlign = isDocUrdu ? 'right' : 'left';
        ctx.font = isDocUrdu
          ? '400 25px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
          : '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(isDocUrdu ? 'دستخط:' : 'Signature:', textX, by + 100, textAreaW);

        if (assets.sigImg) {
          drawContainImage(ctx, assets.sigImg, textZoneLeft + 4, by + 54, Math.max(60, textAreaW - 8), 48);
        }

        // Name & Father Name line
        const namePart = assets.media?.name?.trim() || '';
        const fatherPart = assets.media?.fatherName?.trim() || '';
        const nameFatherLine =
          namePart && fatherPart
            ? isDocUrdu
              ? `${namePart} ولد ${fatherPart}`
              : `${namePart} S/O ${fatherPart}`
            : namePart;

        if (nameFatherLine) {
          ctx.fillStyle = '#000000';
          ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
          ctx.textAlign = isDocUrdu ? 'right' : 'left';
          ctx.font = isDocUrdu
            ? '600 26px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
            : '600 19px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(nameFatherLine, textX, by + 150, textAreaW);
        } else {
          ctx.fillStyle = '#475569';
          ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
          ctx.textAlign = isDocUrdu ? 'right' : 'left';
          ctx.font = isDocUrdu
            ? '400 24px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
            : '500 18px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(
            isDocUrdu ? 'نام و ولدیت:' : 'Name / S/O:',
            textX,
            by + 150,
            textAreaW
          );
        }

        // CNIC line (explicitly LTR for digits)
        const cnicVal = assets.media?.cnic?.trim() || '';
        ctx.fillStyle = cnicVal ? '#0f172a' : '#475569';
        ctx.direction = 'ltr';
        ctx.textAlign = isDocUrdu ? 'right' : 'left';
        ctx.font = cnicVal
          ? '600 18px "JetBrains Mono", monospace'
          : isDocUrdu
          ? '400 23px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
          : '500 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          cnicVal ? `CNIC: ${cnicVal}` : isDocUrdu ? 'شناختی کارڈ نمبر:' : 'CNIC:',
          textX,
          by + 196,
          textAreaW
        );

        // Dashed lines cleanly bounded to textZoneLeft..textZoneRight (never overlapping Thumb/Photo boxes!)
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(textZoneLeft, by + 108);
        ctx.lineTo(textZoneRight, by + 108);
        ctx.moveTo(textZoneLeft, by + 158);
        ctx.lineTo(textZoneRight, by + 158);
        ctx.moveTo(textZoneLeft, by + 204);
        ctx.lineTo(textZoneRight, by + 204);
        ctx.stroke();

        // Thumb Box
        const thumbX = isDocUrdu
          ? bx + 12
          : bx + cellW - thumbW - 12 - (photoW ? photoW + 8 : 0);
        ctx.strokeStyle = '#64748b';
        ctx.strokeRect(thumbX, by + 14, thumbW, cellH - 28);
        if (assets.thumbImg) {
          drawContainImage(ctx, assets.thumbImg, thumbX + 4, by + 18, thumbW - 8, cellH - 36);
        } else {
          ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#475569';
          ctx.font = isDocUrdu
            ? '500 22px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
            : '600 16px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(
            isDocUrdu ? 'انگوٹھا' : 'Thumb',
            thumbX + thumbW / 2,
            by + cellH / 2 + 6
          );
        }

        if (slot.includePhoto) {
          const photoX = isDocUrdu ? bx + 20 + thumbW : bx + cellW - photoW - 12;
          ctx.strokeRect(photoX, by + 14, photoW, cellH - 28);
          if (assets.photoImg) {
            drawContainImage(ctx, assets.photoImg, photoX + 4, by + 18, photoW - 8, cellH - 36);
          } else {
            ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#475569';
            ctx.font = isDocUrdu
              ? '500 22px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
              : '600 16px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(
              isDocUrdu ? 'تصویر' : 'Photo',
              photoX + photoW / 2,
              by + cellH / 2 + 6
            );
          }
        }
        ctx.restore();
      });

      ctx.restore();
      currentPage.cursorY += rowStep;
    }

    currentPage.cursorY += 16;
  }

  // Document Signature & Verification Footer Block
  const hasBottomQr = Boolean(
    qrImage && settings.showQrCode !== false && (settings.qrPosition || 'bottom-end') !== 'top-end'
  );
  const sigBlockH = (settings.templateStyle === 'official' ? 185 : 125) + (hasBottomQr ? 150 : 0);
  ensureSpace(sigBlockH);
  currentPage.cursorY += 28;

  {
    const ctx = currentPage.ctx;
    ctx.save();

    if (settings.templateStyle === 'official') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(contentLeft, currentPage.cursorY);
      ctx.lineTo(contentRight, currentPage.cursorY);
      ctx.stroke();
      currentPage.cursorY += 34;

      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('ISSUED / DRAFTED BY:', contentLeft, currentPage.cursorY);

      ctx.fillStyle = '#1e293b';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${input.vendorName || 'Authorized Portal User'}${
          input.vendorCode ? ` (${input.vendorCode})` : ''
        }`,
        contentLeft,
        currentPage.cursorY + 32
      );
      if (input.businessName) {
        ctx.fillStyle = '#475569';
        ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(input.businessName, contentLeft, currentPage.cursorY + 60);
      }
      if (input.serialNumber) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 19px "JetBrains Mono", monospace';
        ctx.fillText(
          `Serial: ${input.serialNumber}${
            input.receiptNumber ? ` · Receipt: ${input.receiptNumber}` : ''
          }`,
          contentLeft,
          currentPage.cursorY + 88
        );
      }

      // Right Attestation / Chamber Seal Line
      ctx.textAlign = 'right';
      ctx.fillStyle = '#0f172a';
      ctx.direction = isDocUrdu ? 'rtl' : 'ltr';
      ctx.font = isDocUrdu
        ? '700 28px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
        : '700 20px "JetBrains Mono", monospace';
      ctx.fillText(
        showBoxes
          ? isDocUrdu
            ? 'دستخط و مہرِ وثیقہ نویس'
            : 'CHAMBER SEAL & AUTHORIZATION'
          : isDocUrdu
          ? 'گواہان / فریقین کی تصدیق'
          : 'PARTIES & WITNESS ATTESTATION',
        contentRight,
        currentPage.cursorY
      );
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(contentRight - 320, currentPage.cursorY + 62);
      ctx.lineTo(contentRight, currentPage.cursorY + 62);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#475569';
      ctx.font = isDocUrdu
        ? '400 24px "Jameel Noori Nastaleeq", "Plus Jakarta Sans", sans-serif'
        : '400 18px "JetBrains Mono", monospace';
      ctx.fillText(
        showBoxes
          ? isDocUrdu
            ? 'مہر و دستخط مجاز'
            : 'Authorized Stamp & Signature'
          : isDocUrdu
          ? 'دستخط و نشانِ انگوٹھا'
          : 'Signatures / Thumb Impressions',
        contentRight,
        currentPage.cursorY + 90
      );

      currentPage.cursorY += 126;
    } else {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(contentLeft, currentPage.cursorY);
      ctx.lineTo(contentRight, currentPage.cursorY);
      ctx.stroke();
      currentPage.cursorY += 34;

      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `${input.vendorName || 'Portal User'}${input.vendorCode ? ` (${input.vendorCode})` : ''}`,
        contentLeft,
        currentPage.cursorY
      );
      if (input.serialNumber) {
        ctx.fillStyle = '#475569';
        ctx.font = '400 19px "JetBrains Mono", monospace';
        ctx.fillText(`Ref: ${input.serialNumber}`, contentLeft, currentPage.cursorY + 30);
      }

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(contentRight - 280, currentPage.cursorY + 26);
      ctx.lineTo(contentRight, currentPage.cursorY + 26);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillStyle = '#475569';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText('Signature & Seal', contentRight, currentPage.cursorY + 52);

      currentPage.cursorY += 78;
    }

    if (hasBottomQr && qrImage) {
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(contentLeft, currentPage.cursorY);
      ctx.lineTo(contentRight, currentPage.cursorY);
      ctx.stroke();
      ctx.setLineDash([]);
      currentPage.cursorY += 18;

      const qrBoxSize = 114;
      const qrAtLeft = settings.qrPosition === 'bottom-start';
      const qrX = qrAtLeft ? contentLeft : contentRight - qrBoxSize;
      const textX = qrAtLeft ? contentLeft + qrBoxSize + 22 : contentLeft;
      const textAlign: CanvasTextAlign = 'left';

      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.5;
      ctx.fillRect(qrX, currentPage.cursorY, qrBoxSize, qrBoxSize);
      ctx.strokeRect(qrX, currentPage.cursorY, qrBoxSize, qrBoxSize);
      ctx.drawImage(qrImage, qrX + 6, currentPage.cursorY + 6, qrBoxSize - 12, qrBoxSize - 12);

      ctx.direction = 'ltr';
      ctx.textAlign = textAlign;
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText('VERIFIED DIGITAL DEED QR', textX, currentPage.cursorY + 30);
      ctx.fillStyle = '#334155';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(
        `Serial: ${input.serialNumber || 'PROVISIONAL'} · Integrity Seal: ${checksum}`,
        textX,
        currentPage.cursorY + 60
      );
      ctx.fillStyle = '#64748b';
      ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Scan QR code or visit the DEED WRITER portal to confirm document authenticity.',
        textX,
        currentPage.cursorY + 90
      );
    }

    ctx.restore();
  }

  // Stamp Running Page Footer on Every Page & Assemble Multi-Page jsPDF
  const totalPages = pages.length;
  const pageDataUrls: string[] = [];
  pages.forEach((canvas, idx) => {
    const pageNo = idx + 1;
    const ctx = canvas.getContext('2d')!;
    const footerY = canvasH - Math.max(30, marginBottomPx * 0.5);

    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(contentLeft, footerY - 26);
    ctx.lineTo(contentRight, footerY - 26);
    ctx.stroke();

    ctx.direction = 'ltr';
    ctx.fillStyle = '#475569';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('DEED WRITER · Mujahid Ayub Enterprises', contentLeft, footerY);

    ctx.textAlign = 'center';
    ctx.fillText(
      input.serialNumber
        ? `Serial: ${input.serialNumber}`
        : 'Private Unregistered Legal Draft',
      canvasW / 2,
      footerY
    );

    ctx.textAlign = 'right';
    ctx.fillText(`Page ${pageNo} of ${totalPages}`, contentRight, footerY);
    ctx.restore();

    if (idx > 0) {
      pdf.addPage(paperFormat, 'portrait');
    }
    const pageImg = canvas.toDataURL('image/png');
    pageDataUrls.push(pageImg);
    pdf.addImage(pageImg, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
  });

  pdf.setProperties({
    title: input.title || 'Legal Document',
    subject: input.serialNumber ? `Deed Serial ${input.serialNumber}` : 'Drafted Legal Notice / Deed',
    author: input.vendorName || 'DEED WRITER Portal',
    creator: 'DEED WRITER (وثیقہ نویس) – Mujahid Ayub Enterprises',
  });

  const baseName = (input.fileNameBase || input.serialNumber || input.title || 'Legal_Document')
    .replace(/[^a-zA-Z0-9_\-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  const fileName = `${baseName || 'Legal_Document'}.pdf`;

  if (input.autoPrint) {
    pdf.autoPrint();
  }

  return { pdf, fileName, pageCount: totalPages, pageDataUrls };
}

export async function exportLegalDocumentToPdf(input: ExportLegalPdfInput): Promise<{
  fileName: string;
  pageCount: number;
}> {
  const { pdf, fileName, pageCount } = await buildLegalDocumentPdf(input);
  pdf.save(fileName);
  return { fileName, pageCount };
}

export async function exportVendorDocumentToPdf(
  docRecord: VendorGeneratedDocument,
  currentUser: User,
  uiLanguage: 'ur' | 'en' = 'en'
): Promise<{ fileName: string; pageCount: number }> {
  const printSettings = StorageService.getPrintSettings(docRecord.category_id);
  const checksum = computeDeedChecksum(docRecord.serial_number, docRecord.final_rendered_text);

  return exportLegalDocumentToPdf({
    title: docRecord.form_title,
    titleUr: docRecord.form_title_ur,
    categoryName: docRecord.category_name,
    categoryNameUr: docRecord.category_name_ur,
    subcategoryName: docRecord.subcategory_name,
    subcategoryNameUr: docRecord.subcategory_name_ur,
    language: docRecord.language,
    uiLanguage,
    bodyText: docRecord.final_rendered_text,
    serialNumber: docRecord.serial_number,
    sequenceNumber: docRecord.sequence_number,
    issuedDate: docRecord.created_at.split('T')[0],
    status: docRecord.status,
    cancellationReason: docRecord.cancellation_reason,
    vendorName: docRecord.vendor_name || currentUser.full_name,
    vendorCode: docRecord.vendor_code || currentUser.vendor_code,
    businessName: currentUser.business_name,
    vendorMobile: currentUser.mobile,
    printSettings,
    showExecutionBoxes: Boolean(printSettings.includeExecutionBoxes),
    checksum,
    fileNameBase: `${docRecord.serial_number}_${docRecord.form_title}`,
  });
}

export async function exportNormalTransactionToPdf(
  tx: NormalUserTransaction,
  currentUser: User,
  uiLanguage: 'ur' | 'en' = 'en',
  templateMeta?: {
    template?: LegalFormTemplate;
    category?: Category;
    subcategory?: Subcategory;
    printSettings?: PrintSettings;
  }
): Promise<{ fileName: string; pageCount: number }> {
  const bodyLang = templateMeta?.template?.language || (detectIsUrduText(tx.rendered_text, 'en') ? 'ur' : 'en');
  const checksum = computeDeedChecksum(tx.transaction_number, tx.rendered_text);
  const resolvedPrintSettings: PrintSettings = templateMeta?.printSettings
    ? {
        ...templateMeta.printSettings,
        showQrCode:
          templateMeta.printSettings.showQrCode !== false &&
          Boolean(tx.payment_status === 'Paid' && tx.print_unlocked),
      }
    : {
        ...DEFAULT_PDF_PRINT_SETTINGS,
        showWatermark: false,
        showQrCode: Boolean(tx.payment_status === 'Paid' && tx.print_unlocked),
      };

  return exportLegalDocumentToPdf({
    title: tx.template_title,
    titleUr: tx.template_title_ur,
    categoryName: templateMeta?.category?.name || tx.category_name,
    categoryNameUr: templateMeta?.category?.name_ur || tx.category_name_ur,
    subcategoryName: templateMeta?.subcategory?.name || tx.template_title,
    subcategoryNameUr: templateMeta?.subcategory?.name_ur || tx.template_title_ur,
    language: bodyLang,
    uiLanguage,
    bodyText: tx.rendered_text,
    serialNumber: tx.transaction_number,
    receiptNumber: tx.receipt_number,
    issuedDate: tx.created_at.split('T')[0],
    status: tx.payment_status === 'Paid' ? 'paid' : 'draft',
    vendorName: currentUser.full_name,
    businessName: 'DEED WRITER · Self-Service Portal',
    printSettings: resolvedPrintSettings,
    showExecutionBoxes: Boolean(resolvedPrintSettings.includeExecutionBoxes),
    checksum,
    fileNameBase: `${tx.transaction_number}_${tx.template_title}`,
  });
}
