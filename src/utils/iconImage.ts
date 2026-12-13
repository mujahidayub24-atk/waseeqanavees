export interface BuiltinIconPicture {
  id: string;
  labelEn: string;
  labelUr: string;
  matchingIcon: string;
  dataUrl: string;
}

const svgToDataUrl = (svg: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`;

/**
 * Crisp illustrated miniature icon-pictures ("choti si icon pic") for legal categories & sub-categories.
 * Lightweight (< 1.2 KB each), offline-safe, and sharp at any thumbnail size.
 */
export const BUILTIN_ICON_PICTURES: BuiltinIconPicture[] = [
  {
    id: 'pic-property',
    labelEn: 'Property / Home',
    labelUr: 'جائیداد / گھر',
    matchingIcon: 'Home',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#065f46"/>
            <stop offset="100%" stop-color="#022c22"/>
          </linearGradient>
          <linearGradient id="roof1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg1)"/>
        <circle cx="92" cy="28" r="14" fill="#fbbf24" opacity="0.2"/>
        <path d="M22 58 L60 26 L98 58 L90 58 L90 92 L30 92 L30 58 Z" fill="#ecfdf5"/>
        <path d="M16 58 L60 21 L104 58 L97 65 L60 33 L23 65 Z" fill="url(#roof1)"/>
        <rect x="51" y="65" width="18" height="27" rx="3" fill="#047857"/>
        <rect x="36" y="64" width="10" height="10" rx="2" fill="#34d399"/>
        <rect x="74" y="64" width="10" height="10" rx="2" fill="#34d399"/>
        <circle cx="90" cy="88" r="14" fill="#f59e0b"/>
        <path d="M84 88 l4 4 l8 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: 'pic-vehicle',
    labelEn: 'Vehicle / Car',
    labelUr: 'گاڑی / موٹر',
    matchingIcon: 'Car',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0369a1"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg2)"/>
        <rect x="18" y="84" width="84" height="6" rx="3" fill="#38bdf8" opacity="0.35"/>
        <path d="M26 68 L35 44 Q38 39 45 39 L75 39 Q82 39 85 44 L94 68 Z" fill="#e0f2fe"/>
        <path d="M39 45 L79 45 L86 60 L34 60 Z" fill="#0284c7"/>
        <rect x="21" y="59" width="78" height="20" rx="7" fill="#f8fafc"/>
        <circle cx="37" cy="79" r="9" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/>
        <circle cx="83" cy="79" r="9" fill="#0f172a" stroke="#fbbf24" stroke-width="3"/>
        <rect x="48" y="64" width="24" height="5" rx="2" fill="#38bdf8"/>
      </svg>
    `),
  },
  {
    id: 'pic-agreement',
    labelEn: 'Agreement / Pact',
    labelUr: 'معاہدہ / اقرار نامہ',
    matchingIcon: 'Handshake',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b45309"/>
            <stop offset="100%" stop-color="#451a03"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg3)"/>
        <rect x="26" y="20" width="68" height="80" rx="10" fill="#fffbeb"/>
        <rect x="26" y="20" width="68" height="18" rx="10" fill="#f59e0b"/>
        <line x1="38" y1="50" x2="82" y2="50" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>
        <line x1="38" y1="62" x2="76" y2="62" stroke="#b45309" stroke-width="4" stroke-linecap="round"/>
        <line x1="38" y1="74" x2="64" y2="74" stroke="#d97706" stroke-width="4" stroke-linecap="round"/>
        <circle cx="80" cy="84" r="15" fill="#059669" stroke="#fff" stroke-width="2.5"/>
        <path d="M74 84 l4 4 l8 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'pic-stamp-paper',
    labelEn: 'Stamp Paper / Deed',
    labelUr: 'اسٹامپ پیپر / تحریر',
    matchingIcon: 'Scroll',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#047857"/>
            <stop offset="100%" stop-color="#064e3b"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg4)"/>
        <rect x="25" y="16" width="70" height="88" rx="8" fill="#fefce8"/>
        <rect x="31" y="22" width="58" height="22" rx="4" fill="#10b981" stroke="#047857" stroke-width="2"/>
        <circle cx="60" cy="33" r="6" fill="#fef08a"/>
        <line x1="35" y1="56" x2="85" y2="56" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="35" y1="67" x2="85" y2="67" stroke="#475569" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="35" y1="78" x2="70" y2="78" stroke="#64748b" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="80" cy="87" r="10" fill="#dc2626"/>
        <circle cx="80" cy="87" r="5" fill="#fca5a5"/>
      </svg>
    `),
  },
  {
    id: 'pic-court-law',
    labelEn: 'Court / Legal',
    labelUr: 'عدالتی / قانون',
    matchingIcon: 'Scale',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg5)"/>
        <rect x="57" y="25" width="6" height="64" rx="3" fill="#fbbf24"/>
        <rect x="38" y="85" width="44" height="9" rx="4" fill="#f59e0b"/>
        <rect x="28" y="34" width="64" height="5" rx="2.5" fill="#fde68a"/>
        <path d="M32 39 L22 62 L42 62 Z" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
        <path d="M20 62 Q32 74 44 62 Z" fill="#fbbf24"/>
        <path d="M88 39 L78 62 L98 62 Z" fill="none" stroke="#fbbf24" stroke-width="2.5"/>
        <path d="M76 62 Q88 74 100 62 Z" fill="#fbbf24"/>
        <circle cx="60" cy="25" r="7" fill="#fef08a"/>
      </svg>
    `),
  },
  {
    id: 'pic-finance-loan',
    labelEn: 'Finance / Loan',
    labelUr: 'مالیات / قرضہ',
    matchingIcon: 'Banknote',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg6" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#15803d"/>
            <stop offset="100%" stop-color="#052e16"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg6)"/>
        <rect x="18" y="34" width="84" height="52" rx="10" fill="#dcfce7" stroke="#22c55e" stroke-width="3"/>
        <circle cx="60" cy="60" r="15" fill="#16a34a"/>
        <text x="60" y="66" font-size="18" font-weight="bold" text-anchor="middle" fill="#fff" font-family="Arial">Rs</text>
        <circle cx="30" cy="46" r="4" fill="#15803d"/>
        <circle cx="90" cy="74" r="4" fill="#15803d"/>
      </svg>
    `),
  },
  {
    id: 'pic-receipt',
    labelEn: 'Receipt / Bayana',
    labelUr: 'رسید / بیعانہ',
    matchingIcon: 'Receipt',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg7" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f766e"/>
            <stop offset="100%" stop-color="#134e4a"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg7)"/>
        <path d="M28 20 L92 20 L92 98 L82 91 L72 98 L60 91 L48 98 L38 91 L28 98 Z" fill="#f0fdfa"/>
        <line x1="38" y1="36" x2="82" y2="36" stroke="#0d9488" stroke-width="5" stroke-linecap="round"/>
        <line x1="38" y1="50" x2="72" y2="50" stroke="#5eead4" stroke-width="4" stroke-linecap="round"/>
        <line x1="38" y1="62" x2="64" y2="62" stroke="#5eead4" stroke-width="4" stroke-linecap="round"/>
        <rect x="58" y="68" width="26" height="13" rx="4" fill="#10b981"/>
      </svg>
    `),
  },
  {
    id: 'pic-business',
    labelEn: 'Business / Trade',
    labelUr: 'کاروبار / شراکت',
    matchingIcon: 'Briefcase',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg8" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0f172a"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg8)"/>
        <rect x="44" y="26" width="32" height="14" rx="5" fill="none" stroke="#fbbf24" stroke-width="5"/>
        <rect x="20" y="38" width="80" height="54" rx="12" fill="#f59e0b"/>
        <rect x="20" y="38" width="80" height="24" rx="10" fill="#fbbf24"/>
        <rect x="52" y="56" width="16" height="11" rx="3" fill="#1e293b"/>
      </svg>
    `),
  },
  {
    id: 'pic-noc-shield',
    labelEn: 'NOC / Clearance',
    labelUr: 'کلیئرنس / این او سی',
    matchingIcon: 'Shield',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg9" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6d28d9"/>
            <stop offset="100%" stop-color="#2e1065"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg9)"/>
        <path d="M60 20 L94 34 V62 C94 82 78 95 60 102 C42 95 26 82 26 62 V34 Z" fill="#ede9fe"/>
        <path d="M60 28 L86 39 V61 C86 76 74 87 60 93 C46 87 34 76 34 61 V39 Z" fill="#10b981"/>
        <path d="M47 61 L56 70 L74 51" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `),
  },
  {
    id: 'pic-certificate',
    labelEn: 'Certificate / Award',
    labelUr: 'سند / تصدیق نامہ',
    matchingIcon: 'Award',
    dataUrl: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="bg10" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#be123c"/>
            <stop offset="100%" stop-color="#4c0519"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="26" fill="url(#bg10)"/>
        <rect x="22" y="24" width="76" height="56" rx="9" fill="#fff1f2"/>
        <line x1="34" y1="40" x2="86" y2="40" stroke="#9f1239" stroke-width="4" stroke-linecap="round"/>
        <line x1="34" y1="52" x2="72" y2="52" stroke="#e11d48" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M52 72 L46 98 L60 90 L74 98 L68 72 Z" fill="#fbbf24"/>
        <circle cx="60" cy="68" r="14" fill="#f59e0b" stroke="#fff" stroke-width="3"/>
      </svg>
    `),
  },
];

/**
 * Resizes and compresses a user-selected image file into a crisp, small square icon thumbnail data URL.
 * Target size (144x144) keeps each saved category/subcategory thumbnail <= ~15 KB so localStorage and Firestore stay fast.
 */
export async function compressIconPictureFile(file: File, targetSize = 144): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or SVG).');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image file is too large (max 5 MB).');
  }

  // If user uploads an already tiny SVG (< 15 KB), keep it crisp directly
  if (file.type === 'image/svg+xml' && file.size <= 15 * 1024) {
    const svgText = await file.text();
    return svgToDataUrl(svgText);
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const srcUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!srcUrl) {
        reject(new Error('Empty image data.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Selected file could not be decoded as an image.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = targetSize;
          canvas.height = targetSize;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable.'));
            return;
          }

          ctx.clearRect(0, 0, targetSize, targetSize);

          const srcW = img.naturalWidth || img.width || targetSize;
          const srcH = img.naturalHeight || img.height || targetSize;
          // Center square cover crop for photos/icons
          const minSide = Math.min(srcW, srcH);
          const sx = (srcW - minSide) / 2;
          const sy = (srcH - minSide) / 2;

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

          let dataUrl = canvas.toDataURL('image/webp', 0.85);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/png');
          }
          resolve(dataUrl);
        } catch (err: any) {
          reject(new Error(err?.message || 'Image resize failed.'));
        }
      };
      img.src = srcUrl;
    };
    reader.readAsDataURL(file);
  });
}
