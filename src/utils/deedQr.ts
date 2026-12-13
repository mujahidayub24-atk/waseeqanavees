import QRCode from 'qrcode';
import jsQR from 'jsqr';

export interface ParsedQrVerificationPayload {
  serial: string;
  checksum?: string;
}

/**
 * Deterministic short integrity seal for printed deeds so any tampered
 * printed text or altered serial can be detected alongside QR verification.
 */
export function computeDeedChecksum(serialOrCode: string, renderedText?: string): string {
  const cleanSerial = String(serialOrCode || '').trim().toUpperCase();
  const normalizedBody = String(renderedText || '')
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ');
  const input = `${cleanSerial}::${normalizedBody}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `CHK-${hex}`;
}

/**
 * Canonical verification URL embedded into generated legal document QR codes.
 */
export function buildDeedVerificationUrl(
  serialOrCode: string,
  options?: { origin?: string; checksum?: string }
): string {
  const cleanSerial = String(serialOrCode || '').trim();
  const origin =
    options?.origin ||
    (typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://deedwriter.portal');

  const params = new URLSearchParams();
  params.set('verify', cleanSerial);
  if (options?.checksum) {
    params.set('chk', options.checksum);
  }
  return `${origin}/?${params.toString()}`;
}

/**
 * Extracts serial/transaction code and optional checksum from any QR payload,
 * URL, tagged string, JSON object, or raw serial input.
 */
export function parseQrVerificationInput(rawInput: string): ParsedQrVerificationPayload {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) return { serial: '' };

  // 1. JSON QR payload support
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as Record<string, unknown>;
      const serialVal = String(
        parsed.serial || parsed.serialNumber || parsed.verify || parsed.transaction_number || ''
      ).trim();
      const chkVal = parsed.chk || parsed.checksum;
      if (serialVal) {
        return {
          serial: serialVal,
          checksum: chkVal ? String(chkVal).trim() : undefined,
        };
      }
    } catch {
      // Fall through to URL/text parsing
    }
  }

  // 2. Full URL or query string (?verify=...)
  if (trimmed.includes('verify=') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const normalizedUrl = trimmed.startsWith('http')
        ? trimmed
        : `https://deedwriter.portal/${trimmed.startsWith('?') ? trimmed : `?${trimmed}`}`;
      const url = new URL(normalizedUrl);
      const v = url.searchParams.get('verify');
      const c = url.searchParams.get('chk');
      if (v && v.trim()) {
        return {
          serial: v.trim(),
          checksum: c ? c.trim() : undefined,
        };
      }
    } catch {
      // Fallback regex if malformed URL
      const match = trimmed.match(/[?&]verify=([^&\s]+)/i);
      if (match?.[1]) {
        const chkMatch = trimmed.match(/[?&]chk=([^&\s]+)/i);
        return {
          serial: decodeURIComponent(match[1]).trim(),
          checksum: chkMatch?.[1] ? decodeURIComponent(chkMatch[1]).trim() : undefined,
        };
      }
    }
  }

  // 3. Tagged prefix e.g. DEEDWRITER:V001-000001 or SERIAL:V001-000001
  const tagged = trimmed.match(/^(?:DEEDWRITER|DEED|SERIAL)\s*[:\-]\s*(.+)$/i);
  if (tagged?.[1]) {
    return { serial: tagged[1].trim() };
  }

  // 4. Direct serial or transaction code
  return { serial: trimmed };
}

/**
 * Generates a high-error-correction PNG Data URL QR code for a deed serial or transaction code.
 */
export async function generateDeedQrDataUrl(
  serialOrCode: string,
  options?: {
    size?: number;
    margin?: number;
    checksum?: string;
    darkColor?: string;
    lightColor?: string;
    origin?: string;
  }
): Promise<string> {
  const clean = String(serialOrCode || '').trim();
  if (!clean) return '';
  const payload = buildDeedVerificationUrl(clean, {
    origin: options?.origin,
    checksum: options?.checksum,
  });
  return QRCode.toDataURL(payload, {
    width: options?.size ?? 220,
    margin: options?.margin ?? 1,
    errorCorrectionLevel: 'H',
    color: {
      dark: options?.darkColor || '#0f172a',
      light: options?.lightColor || '#ffffff',
    },
  });
}

/**
 * Generates an SVG string QR code for vector printing.
 */
export async function generateDeedQrSvg(
  serialOrCode: string,
  options?: { size?: number; margin?: number; checksum?: string; origin?: string }
): Promise<string> {
  const clean = String(serialOrCode || '').trim();
  if (!clean) return '';
  const payload = buildDeedVerificationUrl(clean, {
    origin: options?.origin,
    checksum: options?.checksum,
  });
  return QRCode.toString(payload, {
    type: 'svg',
    width: options?.size ?? 180,
    margin: options?.margin ?? 1,
    errorCorrectionLevel: 'H',
    color: { dark: '#0f172a', light: '#ffffff' },
  });
}

/**
 * Creates a crisp 640x780 printable verification sticker PNG card for a deed.
 */
export async function createDeedStickerPngDataUrl(params: {
  serialNumber: string;
  title: string;
  statusLabel: string;
  isRevoked?: boolean;
  checksum?: string;
}): Promise<string> {
  const qrDataUrl = await generateDeedQrDataUrl(params.serialNumber, {
    size: 512,
    margin: 2,
    checksum: params.checksum,
  });
  if (!qrDataUrl || typeof window === 'undefined') return qrDataUrl;

  const qrImg = new Image();
  qrImg.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    qrImg.onload = () => resolve();
    qrImg.onerror = () => reject(new Error('QR image load failed'));
    qrImg.src = qrDataUrl;
  });

  const canvas = window.document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 780;
  const ctx = canvas.getContext('2d');
  if (!ctx) return qrDataUrl;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#043624';
  ctx.fillRect(0, 0, canvas.width, 96);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DEED WRITER · VERIFICATION QR', canvas.width / 2, 46);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '16px monospace';
  ctx.fillText('Mujahid Ayub Enterprises · Verified Legal Portal', canvas.width / 2, 76);

  ctx.drawImage(qrImg, 95, 124, 450, 450);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 594, 552, 152);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(`SERIAL: ${params.serialNumber}`, canvas.width / 2, 636);

  ctx.fillStyle = params.isRevoked ? '#be123c' : '#047857';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText(params.statusLabel, canvas.width / 2, 674);

  ctx.fillStyle = '#475569';
  ctx.font = '15px sans-serif';
  ctx.fillText((params.title || '').slice(0, 50), canvas.width / 2, 706);

  if (params.checksum) {
    ctx.fillStyle = '#64748b';
    ctx.font = '13px monospace';
    ctx.fillText(`INTEGRITY SEAL: ${params.checksum}`, canvas.width / 2, 732);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Decodes a QR code from raw RGBA ImageData using jsQR.
 */
export function decodeQrFromImageData(imageData: ImageData): string | null {
  try {
    const result = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'attemptBoth',
    });
    return result?.data ? result.data.trim() : null;
  } catch {
    return null;
  }
}

/**
 * Decodes a QR code from an HTMLCanvasElement (tries native BarcodeDetector first, then jsQR).
 */
export async function decodeQrFromCanvas(canvas: HTMLCanvasElement): Promise<string | null> {
  if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
    try {
      const DetectorCtor = (window as unknown as {
        BarcodeDetector: new (opts?: { formats?: string[] }) => {
          detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
        };
      }).BarcodeDetector;
      const detector = new DetectorCtor({ formats: ['qr_code'] });
      const codes = await detector.detect(canvas);
      const first = codes.find((c) => c.rawValue && c.rawValue.trim());
      if (first?.rawValue) return first.rawValue.trim();
    } catch {
      // Fallback to jsQR cleanly
    }
  }

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return decodeQrFromImageData(imgData);
}

/**
 * Decodes a QR code from an uploaded image File (PNG, JPG, WebP, or screenshot of a printed deed).
 */
export async function decodeQrFromFile(file: File): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Invalid image file'));
    img.src = dataUrl;
  });

  // Scale oversized phone photos reasonably so jsQR scans fast and accurately
  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round((img.width || 1) * scale));
  const height = Math.max(1, Math.round((img.height || 1) * scale));

  const canvas = window.document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.drawImage(img, 0, 0, width, height);
  return decodeQrFromCanvas(canvas);
}
