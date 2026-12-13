import QRCode from 'qrcode';

export type QrLogoPlacement = 'inside' | 'below' | 'none';
export type QrDisclaimerPlacement = 'inside' | 'below';
export type QrDisclaimerFontStyle = 'sans' | 'serif' | 'bold' | 'mono';

export interface QrBrandingConfig {
  logoDataUrl: string;
  logoPlacement: QrLogoPlacement;
  logoSizePct: number;
  disclaimerText: string;
  disclaimerPlacement: QrDisclaimerPlacement;
  disclaimerFontStyle: QrDisclaimerFontStyle;
  qrColor: string;
  borderColor: string;
  includeBrandingInPng: boolean;
}

export interface QrStylePreset {
  id: string;
  name: string;
  isBuiltIn?: boolean;
  logoPlacement: QrLogoPlacement;
  logoSizePct: number;
  disclaimerPlacement: QrDisclaimerPlacement;
  disclaimerFontStyle: QrDisclaimerFontStyle;
  qrColor: string;
  borderColor: string;
  includeBrandingInPng: boolean;
  disclaimerText?: string;
  createdAtMs: number;
}

export const DEFAULT_QR_BRANDING: QrBrandingConfig = {
  logoDataUrl: '',
  logoPlacement: 'inside',
  logoSizePct: 22,
  disclaimerText: '',
  disclaimerPlacement: 'inside',
  disclaimerFontStyle: 'sans',
  qrColor: '#064e3b',
  borderColor: '#064e3b',
  includeBrandingInPng: true,
};

export const QR_ACCENT_SWATCHES: Array<{ label: string; hex: string }> = [
  { label: 'Emerald', hex: '#064e3b' },
  { label: 'Charcoal', hex: '#0f172a' },
  { label: 'Navy', hex: '#1e3a8a' },
  { label: 'Burgundy', hex: '#7f1d1d' },
  { label: 'Teal', hex: '#115e59' },
];

export const BORDER_COLOR_THEMES: Array<{ id: string; labelEn: string; labelUr: string; hex: string }> = [
  { id: 'emerald', labelEn: 'Emerald Reserve', labelUr: 'زمرد سبز', hex: '#064e3b' },
  { id: 'navy', labelEn: 'Royal Navy', labelUr: 'شاہی نیلا', hex: '#1e3a8a' },
  { id: 'gold', labelEn: 'Judicial Gold', labelUr: 'سنہری بارڈر', hex: '#b45309' },
  { id: 'charcoal', labelEn: 'Slate Charcoal', labelUr: 'سلیٹ چارکول', hex: '#0f172a' },
  { id: 'crimson', labelEn: 'Crimson Seal', labelUr: 'مہر سرخ', hex: '#7f1d1d' },
  { id: 'teal', labelEn: 'Deep Teal', labelUr: 'گہرا ٹیل', hex: '#115e59' },
];

export const DISCLAIMER_FONT_STYLES: Array<{
  id: QrDisclaimerFontStyle;
  labelEn: string;
  labelUr: string;
}> = [
  { id: 'sans', labelEn: 'Clean Sans', labelUr: 'سادہ سینز' },
  { id: 'serif', labelEn: 'Legal Serif', labelUr: 'قانونی سیرف' },
  { id: 'bold', labelEn: 'Bold Notice', labelUr: 'نمایاں بولڈ' },
  { id: 'mono', labelEn: 'Receipt Mono', labelUr: 'رسید مونو' },
];

export function getDisclaimerFontClass(style: QrDisclaimerFontStyle): string {
  switch (style) {
    case 'serif':
      return 'font-legal font-normal tracking-[0.01em]';
    case 'bold':
      return 'font-sans font-bold tracking-tight';
    case 'mono':
      return 'font-mono font-medium tracking-tight text-[10px]';
    case 'sans':
    default:
      return 'font-sans font-medium';
  }
}

export function getDisclaimerCanvasFont(style: QrDisclaimerFontStyle): string {
  switch (style) {
    case 'serif':
      return '500 15px "EB Garamond", Georgia, Cambria, serif';
    case 'bold':
      return '700 15px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
    case 'mono':
      return '500 13px "JetBrains Mono", ui-monospace, monospace';
    case 'sans':
    default:
      return '600 15px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  }
}

export const BUILT_IN_QR_STYLE_PRESETS: QrStylePreset[] = [
  {
    id: 'builtin-classic-deed',
    name: 'Classic Deed Counter',
    isBuiltIn: true,
    logoPlacement: 'inside',
    logoSizePct: 22,
    disclaimerPlacement: 'inside',
    disclaimerFontStyle: 'serif',
    qrColor: '#064e3b',
    borderColor: '#064e3b',
    includeBrandingInPng: true,
    createdAtMs: 0,
  },
  {
    id: 'builtin-express-navy',
    name: 'Express Studio Banner',
    isBuiltIn: true,
    logoPlacement: 'below',
    logoSizePct: 22,
    disclaimerPlacement: 'below',
    disclaimerFontStyle: 'bold',
    qrColor: '#1e3a8a',
    borderColor: '#b45309',
    includeBrandingInPng: true,
    createdAtMs: 0,
  },
  {
    id: 'builtin-privacy-mono',
    name: 'Privacy First Slip',
    isBuiltIn: true,
    logoPlacement: 'none',
    logoSizePct: 20,
    disclaimerPlacement: 'inside',
    disclaimerFontStyle: 'mono',
    qrColor: '#0f172a',
    borderColor: '#0f172a',
    includeBrandingInPng: true,
    createdAtMs: 0,
  },
];

export const DISCLAIMER_PRESETS: Array<{ id: string; labelEn: string; labelUr: string; textEn: string; textUr: string }> = [
  {
    id: 'privacy-purge',
    labelEn: 'Auto-Delete Privacy Notice',
    labelUr: 'فائل آٹو ڈیلیٹ پرائیویسی نوٹس',
    textEn:
      'Files uploaded via this QR are used strictly for counter printing and are automatically purged after the retention timer.',
    textUr:
      'اس QR سے اپ لوڈ کی گئی فائلیں صرف پرنٹنگ کے لیے استعمال ہوتی ہیں اور مقررہ وقت کے بعد خودکار طور پر حذف کر دی جاتی ہیں۔',
  },
  {
    id: 'customer-liability',
    labelEn: 'Legal & Copyright Responsibility',
    labelUr: 'قانونی و کاپی رائٹ ذمہ داری نوٹس',
    textEn:
      'By scanning & submitting files, the customer confirms ownership or lawful authority to print these documents.',
    textUr:
      'دستاویزات بھیج کر گاہک تصدیق کرتا ہے کہ وہ ان کا جائز مالک ہے اور پرنٹ کرانے کا قانونی اختیار رکھتا ہے۔',
  },
  {
    id: 'verification-terms',
    labelEn: 'Verify Print Before Leaving',
    labelUr: 'پرنٹ چیک کرنے کی ہدایت',
    textEn:
      'Please verify pages, spelling, and print quality at the counter before leaving. Print charges apply per page.',
    textUr:
      'براہ کرم کاؤنٹر چھوڑنے سے پہلے اپنے تمام صفحات، املا اور پرنٹ کا معیار تسلی سے چیک کر لیں۔',
  },
];

export function sanitizeQrBrandingConfig(raw?: Partial<QrBrandingConfig> | null): QrBrandingConfig {
  const logoDataUrl =
    typeof raw?.logoDataUrl === 'string' &&
    raw.logoDataUrl.startsWith('data:image/') &&
    raw.logoDataUrl.length <= 450_000
      ? raw.logoDataUrl
      : '';
  const logoPlacement: QrLogoPlacement =
    raw?.logoPlacement === 'below' || raw?.logoPlacement === 'none' ? raw.logoPlacement : 'inside';
  const logoSizePct =
    typeof raw?.logoSizePct === 'number' && Number.isFinite(raw.logoSizePct)
      ? Math.max(16, Math.min(26, Math.round(raw.logoSizePct)))
      : 22;
  const disclaimerText =
    typeof raw?.disclaimerText === 'string' ? raw.disclaimerText.slice(0, 360) : '';
  const disclaimerPlacement: QrDisclaimerPlacement =
    raw?.disclaimerPlacement === 'below' ? 'below' : 'inside';
  const disclaimerFontStyle: QrDisclaimerFontStyle =
    raw?.disclaimerFontStyle === 'serif' ||
    raw?.disclaimerFontStyle === 'bold' ||
    raw?.disclaimerFontStyle === 'mono'
      ? raw.disclaimerFontStyle
      : 'sans';
  const qrColor =
    typeof raw?.qrColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.qrColor)
      ? raw.qrColor
      : '#064e3b';
  const borderColor =
    typeof raw?.borderColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.borderColor)
      ? raw.borderColor
      : qrColor;
  const includeBrandingInPng =
    typeof raw?.includeBrandingInPng === 'boolean' ? raw.includeBrandingInPng : true;

  return {
    logoDataUrl,
    logoPlacement,
    logoSizePct,
    disclaimerText,
    disclaimerPlacement,
    disclaimerFontStyle,
    qrColor,
    borderColor,
    includeBrandingInPng,
  };
}

export function sanitizeQrStylePresetsList(raw: unknown): QrStylePreset[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: QrStylePreset[] = [];
  for (const item of raw.slice(0, 25)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<QrStylePreset>;
    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 48) : '';
    const id = typeof obj.id === 'string' ? obj.id.trim().slice(0, 64) : '';
    if (!name || !id) continue;

    const normalizedBranding = sanitizeQrBrandingConfig({
      logoPlacement: obj.logoPlacement,
      logoSizePct: obj.logoSizePct,
      disclaimerPlacement: obj.disclaimerPlacement,
      disclaimerFontStyle: obj.disclaimerFontStyle,
      qrColor: obj.qrColor,
      borderColor: obj.borderColor,
      includeBrandingInPng: obj.includeBrandingInPng,
      disclaimerText: obj.disclaimerText,
    });

    cleaned.push({
      id,
      name,
      isBuiltIn: false,
      logoPlacement: normalizedBranding.logoPlacement,
      logoSizePct: normalizedBranding.logoSizePct,
      disclaimerPlacement: normalizedBranding.disclaimerPlacement,
      disclaimerFontStyle: normalizedBranding.disclaimerFontStyle,
      qrColor: normalizedBranding.qrColor,
      borderColor: normalizedBranding.borderColor,
      includeBrandingInPng: normalizedBranding.includeBrandingInPng,
      disclaimerText: normalizedBranding.disclaimerText || undefined,
      createdAtMs: typeof obj.createdAtMs === 'number' && Number.isFinite(obj.createdAtMs) ? obj.createdAtMs : Date.now(),
    });
  }
  return cleaned;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Invalid image asset'));
    img.src = src;
  });
}

export async function resizeLogoImageToDataUrl(file: File): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read logo file'));
    reader.readAsDataURL(file);
  });

  const img = await loadImage(rawDataUrl);
  const maxDim = 280;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const targetW = Math.max(1, Math.round((img.width || maxDim) * scale));
  const targetH = Math.max(1, Math.round((img.height || maxDim) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawDataUrl;

  ctx.clearRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);
  return canvas.toDataURL('image/png');
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

export interface RenderCustomQrOptions {
  /** Set false when rendering only the inner QR matrix + center logo (e.g. standee poster handles below-QR layout in HTML). */
  includeFooterInImage?: boolean;
  width?: number;
}

export async function renderCustomQrDataUrl(
  targetUrl: string,
  rawConfig: QrBrandingConfig,
  options: RenderCustomQrOptions = {}
): Promise<string> {
  const cfg = sanitizeQrBrandingConfig(rawConfig);
  const qrSize = options.width ?? 480;
  const includeFooter = (options.includeFooterInImage ?? true) && cfg.includeBrandingInPng;
  const activeBorder = cfg.borderColor || cfg.qrColor || '#064e3b';

  const hasCenterLogo = Boolean(cfg.logoDataUrl && cfg.logoPlacement === 'inside');
  const hasBelowLogo = Boolean(includeFooter && cfg.logoDataUrl && cfg.logoPlacement === 'below');
  const trimmedDisclaimer = includeFooter ? cfg.disclaimerText.trim() : '';

  const qrCanvas = document.createElement('canvas');
  try {
    await QRCode.toCanvas(qrCanvas, targetUrl, {
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: hasCenterLogo ? 'H' : 'M',
      color: {
        dark: cfg.qrColor || '#064e3b',
        light: '#ffffff',
      },
    });
  } catch {
    return QRCode.toDataURL(targetUrl, {
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: cfg.qrColor || '#064e3b',
        light: '#ffffff',
      },
    });
  }

  // 1. Center logo overlay inside QR (using ECC Level H protective white backing)
  let loadedLogo: HTMLImageElement | null = null;
  if (cfg.logoDataUrl && cfg.logoPlacement !== 'none') {
    try {
      loadedLogo = await loadImage(cfg.logoDataUrl);
    } catch {
      loadedLogo = null;
    }
  }

  const qrCtx = qrCanvas.getContext('2d');
  if (qrCtx && hasCenterLogo && loadedLogo) {
    const badgeSize = Math.round(qrSize * (cfg.logoSizePct / 100));
    const pad = Math.max(6, Math.round(badgeSize * 0.12));
    const totalBox = badgeSize + pad * 2;
    const boxX = Math.round((qrSize - totalBox) / 2);
    const boxY = Math.round((qrSize - totalBox) / 2);

    qrCtx.save();
    drawRoundedRect(qrCtx, boxX, boxY, totalBox, totalBox, 14);
    qrCtx.fillStyle = '#ffffff';
    qrCtx.fill();
    qrCtx.lineWidth = 2;
    qrCtx.strokeStyle = `${activeBorder}40`;
    qrCtx.stroke();

    const ratio = Math.min(badgeSize / (loadedLogo.width || 1), badgeSize / (loadedLogo.height || 1));
    const drawW = Math.max(1, Math.round(loadedLogo.width * ratio));
    const drawH = Math.max(1, Math.round(loadedLogo.height * ratio));
    const drawX = Math.round((qrSize - drawW) / 2);
    const drawY = Math.round((qrSize - drawH) / 2);
    qrCtx.drawImage(loadedLogo, drawX, drawY, drawW, drawH);
    qrCtx.restore();
  }

  // If no footer elements are needed inside the PNG, return the QR directly
  if (!hasBelowLogo && !trimmedDisclaimer) {
    return qrCanvas.toDataURL('image/png');
  }

  // 2. Composite footer area for 'below' logo and/or 'inside' / 'below' legal disclaimer
  const outerPad = 20;
  const innerCardWidth = qrSize;
  const canvasWidth = qrSize + outerPad * 2;
  const canvasFont = getDisclaimerCanvasFont(cfg.disclaimerFontStyle);

  const probeCanvas = document.createElement('canvas');
  const probeCtx = probeCanvas.getContext('2d');
  let disclaimerLines: string[] = [];
  if (probeCtx && trimmedDisclaimer) {
    probeCtx.font = canvasFont;
    const wrapWidth = hasBelowLogo ? innerCardWidth - 88 : innerCardWidth - 28;
    disclaimerLines = wrapCanvasText(probeCtx, trimmedDisclaimer, wrapWidth, 4);
  }

  const lineHeight = 20;
  const textBlockH = disclaimerLines.length > 0 ? disclaimerLines.length * lineHeight + 18 : 0;
  const belowLogoH = hasBelowLogo ? 52 : 0;
  const footerHeight = Math.max(textBlockH, belowLogoH) + (cfg.disclaimerPlacement === 'inside' ? 16 : 22);

  const composite = document.createElement('canvas');
  composite.width = canvasWidth;
  composite.height = outerPad + qrSize + footerHeight + outerPad;
  const ctx = composite.getContext('2d');
  if (!ctx) return qrCanvas.toDataURL('image/png');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, composite.width, composite.height);

  // Outer card frame when disclaimer is placed "inside"
  if (cfg.disclaimerPlacement === 'inside') {
    drawRoundedRect(ctx, 8, 8, composite.width - 16, composite.height - 16, 18);
    ctx.strokeStyle = activeBorder;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.drawImage(qrCanvas, outerPad, outerPad);

  const footerTop = outerPad + qrSize + 8;

  if (cfg.disclaimerPlacement === 'inside') {
    drawRoundedRect(ctx, outerPad, footerTop, innerCardWidth, footerHeight - 6, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = `${activeBorder}45`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(outerPad, footerTop);
    ctx.lineTo(outerPad + innerCardWidth, footerTop);
    ctx.strokeStyle = `${activeBorder}40`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  let contentX = outerPad + 12;
  const contentWidth = innerCardWidth - 24;

  if (hasBelowLogo && loadedLogo) {
    const thumbBox = 44;
    const ratio = Math.min(thumbBox / (loadedLogo.width || 1), thumbBox / (loadedLogo.height || 1));
    const dw = Math.max(1, Math.round(loadedLogo.width * ratio));
    const dh = Math.max(1, Math.round(loadedLogo.height * ratio));
    const logoX = disclaimerLines.length > 0 ? contentX : Math.round((composite.width - dw) / 2);
    const logoY = footerTop + Math.round((footerHeight - 6 - dh) / 2);
    ctx.drawImage(loadedLogo, logoX, logoY, dw, dh);
    contentX += thumbBox + 12;
  }

  if (disclaimerLines.length > 0) {
    const hasUrdu = /[\u0600-\u06FF]/.test(trimmedDisclaimer);
    ctx.save();
    ctx.font = canvasFont;
    ctx.fillStyle = '#334155';
    ctx.textBaseline = 'middle';
    ctx.direction = hasUrdu ? 'rtl' : 'ltr';
    ctx.textAlign = hasBelowLogo ? (hasUrdu ? 'right' : 'left') : 'center';

    const textStartY =
      footerTop + Math.round((footerHeight - 6 - disclaimerLines.length * lineHeight) / 2) + lineHeight / 2;
    const drawTextX = hasBelowLogo
      ? hasUrdu
        ? outerPad + innerCardWidth - 14
        : contentX
      : Math.round(composite.width / 2);
    const availableW = hasBelowLogo ? innerCardWidth - (contentX - outerPad) - 12 : contentWidth;

    disclaimerLines.forEach((line, idx) => {
      ctx.fillText(line, drawTextX, textStartY + idx * lineHeight, availableW);
    });
    ctx.restore();
  }

  return composite.toDataURL('image/png');
}
