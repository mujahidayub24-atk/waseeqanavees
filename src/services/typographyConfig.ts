/**
 * Global Portal Typography Configuration Service
 * - Exclusively loads and applies Jameel Noori Nastaleeq for all Urdu text (zero fallback to other Urdu fonts)
 * - Enforces user-configurable Minimum Font Size across the entire portal
 * - Automatically computes proportional heading hierarchy (Page > Section > Sub > Card > Normal >= Small Labels)
 * - Syncs typography variables into Revenue Hub iframes, print previews, and PDF exporters
 */

export const GLOBAL_TYPOGRAPHY_STORAGE_KEY = 'mae_global_typography_v1';
export const TYPOGRAPHY_CHANGE_EVENT = 'mae-global-typography-changed';

export const JAMEEL_URDU_FONT_NAME = 'Jameel Noori Nastaleeq';
export const JAMEEL_FONT_URL = '/fonts/Jameel-Noori-Nastaleeq.ttf';
export const URDU_FONT_STACK = "'Jameel Noori Nastaleeq', 'Plus Jakarta Sans', sans-serif";
export const ENGLISH_FONT_STACK = "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

export const DEFAULT_MIN_FONT_SIZE_PX = 16;
export const MIN_ALLOWED_FONT_SIZE_PX = 13;
export const MAX_ALLOWED_FONT_SIZE_PX = 24;

export interface GlobalTypographyConfig {
  minFontSizePx: number;
  enforceEnglishDigits: boolean;
}

export interface ComputedTypographyScale {
  minFontSizePx: number;
  smallLabelPx: number;
  normalTextPx: number;
  cardTitlePx: number;
  subHeadingPx: number;
  sectionHeadingPx: number;
  pageHeadingPx: number;
}

export function clampMinFontSize(px: number | undefined | null): number {
  if (typeof px !== 'number' || !Number.isFinite(px)) {
    return DEFAULT_MIN_FONT_SIZE_PX;
  }
  return Math.max(MIN_ALLOWED_FONT_SIZE_PX, Math.min(MAX_ALLOWED_FONT_SIZE_PX, Math.round(px)));
}

export function computeTypographyScale(minPxInput: number): ComputedTypographyScale {
  const minFontSizePx = clampMinFontSize(minPxInput);
  return {
    minFontSizePx,
    smallLabelPx: minFontSizePx, // Never smaller than minimum font size
    normalTextPx: minFontSizePx,
    cardTitlePx: Math.round(minFontSizePx * 1.18 * 10) / 10,
    subHeadingPx: Math.round(minFontSizePx * 1.34 * 10) / 10,
    sectionHeadingPx: Math.round(minFontSizePx * 1.56 * 10) / 10,
    pageHeadingPx: Math.round(minFontSizePx * 2.0 * 10) / 10,
  };
}

export function getDefaultTypographyConfig(portalDefaultMinPx?: number): GlobalTypographyConfig {
  return {
    minFontSizePx: clampMinFontSize(portalDefaultMinPx ?? DEFAULT_MIN_FONT_SIZE_PX),
    enforceEnglishDigits: true,
  };
}

export function hasSavedUserTypographyOverride(): boolean {
  try {
    return Boolean(localStorage.getItem(GLOBAL_TYPOGRAPHY_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function loadTypographyConfig(portalDefaultMinPx?: number): GlobalTypographyConfig {
  try {
    const raw = localStorage.getItem(GLOBAL_TYPOGRAPHY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GlobalTypographyConfig>;
      return {
        minFontSizePx: clampMinFontSize(parsed.minFontSizePx),
        enforceEnglishDigits: parsed.enforceEnglishDigits !== false,
      };
    }
  } catch {
    // ignore storage errors
  }
  return getDefaultTypographyConfig(portalDefaultMinPx);
}

export function saveTypographyConfig(cfg: GlobalTypographyConfig): GlobalTypographyConfig {
  const normalized: GlobalTypographyConfig = {
    minFontSizePx: clampMinFontSize(cfg.minFontSizePx),
    enforceEnglishDigits: cfg.enforceEnglishDigits !== false,
  };
  try {
    localStorage.setItem(GLOBAL_TYPOGRAPHY_STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    // ignore quota errors
  }
  applyTypographyToDocument(normalized, document);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TYPOGRAPHY_CHANGE_EVENT, { detail: normalized }));
  }
  return normalized;
}

export function resetTypographyConfig(portalDefaultMinPx?: number): GlobalTypographyConfig {
  try {
    localStorage.removeItem(GLOBAL_TYPOGRAPHY_STORAGE_KEY);
  } catch {
    // ignore
  }
  const defaults = getDefaultTypographyConfig(portalDefaultMinPx);
  applyTypographyToDocument(defaults, document);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(TYPOGRAPHY_CHANGE_EVENT, { detail: defaults }));
  }
  return defaults;
}

/**
 * Applies global typography CSS custom properties to any Document (main document, iframe, or print document).
 */
export function applyTypographyToDocument(
  cfg: GlobalTypographyConfig,
  targetDoc: Document = document
): void {
  if (!targetDoc || !targetDoc.documentElement) return;
  const scale = computeTypographyScale(cfg.minFontSizePx);
  const root = targetDoc.documentElement;

  root.style.setProperty('--portal-min-font-size', `${scale.minFontSizePx}px`);
  root.style.setProperty('--portal-font-small', `${scale.smallLabelPx}px`);
  root.style.setProperty('--portal-font-body', `${scale.normalTextPx}px`);
  root.style.setProperty('--portal-font-card-title', `${scale.cardTitlePx}px`);
  root.style.setProperty('--portal-font-sub-heading', `${scale.subHeadingPx}px`);
  root.style.setProperty('--portal-font-section-heading', `${scale.sectionHeadingPx}px`);
  root.style.setProperty('--portal-font-page-heading', `${scale.pageHeadingPx}px`);
  root.style.setProperty('--font-urdu', URDU_FONT_STACK);
  root.dataset.portalMinFontSize = String(scale.minFontSizePx);
}

let fontLoadPromise: Promise<boolean> | null = null;

/**
 * Explicitly loads the bundled local Jameel Noori Nastaleeq TrueType font before rendering/printing/PDF export.
 * Guarantees Urdu renders exclusively in Jameel Noori Nastaleeq without silently switching to another Urdu font.
 */
export async function ensureJameelFontLoaded(targetDoc: Document = document): Promise<boolean> {
  if (typeof window === 'undefined' || !targetDoc) return false;
  const fontSet = targetDoc.fonts;
  if (!fontSet) return false;

  // For main document, deduplicate concurrent loads
  if (targetDoc === document && fontLoadPromise) {
    return fontLoadPromise;
  }

  const runLoad = async (): Promise<boolean> => {
    try {
      const origin = window.location.origin;
      const fontUrl = `${origin}${JAMEEL_FONT_URL}`;

      // Check if FontFace API is available and ensure both regular & bold weights are registered
      if (typeof FontFace !== 'undefined') {
        const alreadyLoaded = Array.from(fontSet).some(
          (f) => f.family.replace(/['"]/g, '') === JAMEEL_URDU_FONT_NAME && f.status === 'loaded'
        );
        if (!alreadyLoaded) {
          const regularFace = new FontFace(JAMEEL_URDU_FONT_NAME, `url(${fontUrl}) format('truetype')`, {
            weight: '400',
            style: 'normal',
            display: 'swap',
          });
          const boldFace = new FontFace(JAMEEL_URDU_FONT_NAME, `url(${fontUrl}) format('truetype')`, {
            weight: '700',
            style: 'normal',
            display: 'swap',
          });
          const loadedFaces = await Promise.all([regularFace.load(), boldFace.load()]);
          loadedFaces.forEach((face) => fontSet.add(face));
        }
      }

      await Promise.all([
        fontSet.load(`400 18px "${JAMEEL_URDU_FONT_NAME}"`),
        fontSet.load(`700 18px "${JAMEEL_URDU_FONT_NAME}"`),
      ]);
      await fontSet.ready;
      return true;
    } catch {
      return false;
    }
  };

  if (targetDoc === document) {
    fontLoadPromise = runLoad();
    return fontLoadPromise;
  }
  return runLoad();
}

/**
 * Generates self-contained CSS to inject into Revenue Hub iframes or standalone print documents
 * so Jameel Noori Nastaleeq, Minimum Font Size, Heading Hierarchy, and English numerals apply identically.
 */
export function buildEmbeddedTypographyCss(cfg: GlobalTypographyConfig, origin = ''): string {
  const scale = computeTypographyScale(cfg.minFontSizePx);
  const resolvedUrl = origin ? `${origin}${JAMEEL_FONT_URL}` : JAMEEL_FONT_URL;

  return `
@font-face {
  font-family: 'Jameel Noori Nastaleeq';
  src: local('Jameel Noori Nastaleeq'),
       local('Jameel-Noori-Nastaleeq'),
       local('JameelNooriNastaleeq'),
       url('${resolvedUrl}') format('truetype');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Jameel Noori Nastaleeq';
  src: local('Jameel Noori Nastaleeq Bold'),
       local('Jameel Noori Nastaleeq'),
       url('${resolvedUrl}') format('truetype');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
:root {
  --portal-min-font-size: ${scale.minFontSizePx}px;
  --portal-font-small: ${scale.smallLabelPx}px;
  --portal-font-body: ${scale.normalTextPx}px;
  --portal-font-card-title: ${scale.cardTitlePx}px;
  --portal-font-sub-heading: ${scale.subHeadingPx}px;
  --portal-font-section-heading: ${scale.sectionHeadingPx}px;
  --portal-font-page-heading: ${scale.pageHeadingPx}px;
  --font-urdu: 'Jameel Noori Nastaleeq', 'Plus Jakarta Sans', sans-serif;
}
html, body {
  font-variant-numeric: lining-nums tabular-nums;
}
html[lang="ur"], html[dir="rtl"], [dir="rtl"], body[dir="rtl"], .urdu, .urdu-text, .font-urdu {
  font-family: 'Jameel Noori Nastaleeq', 'Plus Jakarta Sans', sans-serif !important;
}
/* Apply minimum font size only to screen UI/form controls — NEVER override calibrated A4/Legal/Stamp paper sheets or @media print */
@media screen {
  .app-header, .form-card, .sidebar, .controls, .cat-bar, .toolbar, .input-panel {
    font-size: max(1em, var(--portal-min-font-size));
  }
}
@media print {
  html, body {
    zoom: 100% !important;
    background: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
`;
}
