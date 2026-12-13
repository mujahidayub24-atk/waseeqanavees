import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { sanitizeUnsupportedCssColors } from './cvPagination';
import { ensureJameelFontLoaded } from '../services/typographyConfig';
import { toEnglishDigits } from './englishDigits';

export interface GlobalPrintTriggerOptions {
  targetElement?: HTMLElement | null;
  targetIframe?: HTMLIFrameElement | null;
  singleTargetIds?: string[];
  pdfUrl?: string | null;
  fileName?: string;
  title?: string;
}

export interface UniversalPrintArtifact {
  blobUrl: string;
  printSheetUrl?: string | null;
  revokePrintSheetOnClose?: boolean;
  revokeOnClose: boolean;
  fileName: string;
  title: string;
  pageDataUrls: string[];
  isDirectPdf: boolean;
  paperLabel: string;
}

type TriggerHandler = (options?: GlobalPrintTriggerOptions) => void;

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

let nativeWindowPrint: (() => void) | null = null;
let interceptorInstalled = false;
let activeTriggerHandler: TriggerHandler | null = null;
let suppressNextInterceptorCount = 0;

function ensureNativePrintRef(): (() => void) | null {
  if (typeof window === 'undefined') return null;
  if (!nativeWindowPrint && typeof window.print === 'function') {
    nativeWindowPrint = window.print.bind(window);
  }
  return nativeWindowPrint;
}

/**
 * Prevents the global window.print() fallback interceptor from firing on the
 * immediately following window.print() call (used by components that already
 * manage their own dedicated Print Studio modal).
 */
export function suppressGlobalPrintFallbackOnce(): void {
  suppressNextInterceptorCount += 1;
}

/**
 * Invokes the browser's native window.print() directly without re-triggering
 * the global fallback modal (used inside Print Studio "Print Ctrl+P" buttons).
 */
export function callNativePrintOnly(): void {
  const fn = ensureNativePrintRef();
  if (!fn) return;
  try {
    fn();
  } catch {
    // Ignored when sandboxed iframe restricts native print dialogs
  }
}

/**
 * Programmatically opens the Global Print Studio modal (for iframe print calls
 * like Revenue Hub modules or QR Print PDF iframes when native print is blocked).
 */
export function triggerGlobalPrintStudio(options?: GlobalPrintTriggerOptions): void {
  if (activeTriggerHandler) {
    activeTriggerHandler(options);
  }
}

/**
 * Installs a transparent global interceptor on window.print():
 * - In normal/published browser tabs, `beforeprint` fires immediately and native
 *   OS printing proceeds untouched.
 * - In sandboxed preview iframes where `window.print()` is silently blocked
 *   (`beforeprint` never fires within 220ms), automatically opens the Universal
 *   Print Studio modal with an auto-print PDF & crisp page previews.
 */
export function installGlobalPrintInterceptor(handler: TriggerHandler): () => void {
  activeTriggerHandler = handler;
  if (typeof window === 'undefined') {
    return () => {
      if (activeTriggerHandler === handler) activeTriggerHandler = null;
    };
  }

  const nativeFn = ensureNativePrintRef();
  if (!interceptorInstalled && nativeFn) {
    interceptorInstalled = true;
    try {
      window.print = function patchedUniversalPrint() {
        if (suppressNextInterceptorCount > 0) {
          suppressNextInterceptorCount -= 1;
          nativeFn();
          return;
        }

        let printStarted = false;
        const onBeforePrint = () => {
          printStarted = true;
        };
        window.addEventListener('beforeprint', onBeforePrint, { once: true });

        try {
          nativeFn();
        } catch {
          printStarted = false;
        }

        window.setTimeout(() => {
          window.removeEventListener('beforeprint', onBeforePrint);
          if (!printStarted && activeTriggerHandler) {
            activeTriggerHandler();
          }
        }, 320);
      };
    } catch {
      // Some strict environments disallow redefining window.print
    }
  }

  return () => {
    if (activeTriggerHandler === handler) {
      activeTriggerHandler = null;
    }
  };
}

function escapePrintHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Creates a same-origin auto-print HTML sheet URL (`/print-sheet/<token>`) via
 * our server relay (falling back to a self-contained HTML Blob URL if offline).
 * Opening this URL in a new top-level browser tab escapes any preview iframe
 * sandbox and immediately invokes the real browser/OS Print Dialog on load.
 */
export async function createAutoPrintSheetUrl(params: {
  title: string;
  paperSize?: 'a4' | 'letter' | 'legal';
  orientation?: 'portrait' | 'landscape';
  pageDataUrls: string[];
}): Promise<{ url: string; revokeOnClose: boolean } | null> {
  if (!params.pageDataUrls || params.pageDataUrls.length === 0) return null;
  const paperSize = params.paperSize || 'a4';
  const orientation = params.orientation === 'landscape' ? 'landscape' : 'portrait';

  try {
    const res = await fetch('/api/print-sheet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: params.title || 'DEED WRITER Print Document',
        paperSize,
        orientation,
        pageDataUrls: params.pageDataUrls,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { printUrl?: string };
      if (typeof data.printUrl === 'string' && data.printUrl.startsWith('/print-sheet/')) {
        return { url: data.printUrl, revokeOnClose: false };
      }
    }
  } catch {
    // Fallback to offline HTML blob below
  }

  // Offline / fallback auto-print HTML Blob
  const cssPaper = paperSize === 'legal' ? 'legal' : paperSize === 'letter' ? 'letter' : 'A4';
  const cssSize = `${cssPaper} ${orientation}`;
  const safeTitle = escapePrintHtml(params.title || 'Print Document');
  const imgsHtml = params.pageDataUrls
    .map((src, i) => `<div class="p"><img src="${src}" alt="Page ${i + 1}"/></div>`)
    .join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"/><title>${safeTitle}</title><style>@page{size:${cssSize};margin:0;}html,body{margin:0;padding:0;background:#fff;}.p{page-break-after:always;break-after:page;}.p:last-child{page-break-after:auto;break-after:auto;}img{width:100%;height:auto;display:block;}</style></head><body>${imgsHtml}<script>window.addEventListener('load',function(){setTimeout(function(){window.focus();window.print();},200);});</script></body></html>`;
  const blobUrl = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  return { url: blobUrl, revokeOnClose: true };
}

function isElementVisible(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  if (el.closest('[data-global-print-studio="true"]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 20 && rect.height > 20;
}

function getLastVisible(selector: string): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const matches = Array.from(document.querySelectorAll(selector));
  for (let i = matches.length - 1; i >= 0; i -= 1) {
    const el = matches[i];
    if (isElementVisible(el)) return el;
  }
  return null;
}

function findVisibleDirectPdfIframe(): { url: string; title: string } | null {
  if (typeof document === 'undefined') return null;
  const iframes = Array.from(document.querySelectorAll('iframe'));
  for (let i = iframes.length - 1; i >= 0; i -= 1) {
    const iframe = iframes[i];
    if (!isElementVisible(iframe)) continue;
    const src = iframe.getAttribute('src') || '';
    const title = iframe.getAttribute('title') || 'Document.pdf';
    if (
      src.startsWith('blob:') &&
      (/\.pdf/i.test(title) || iframe.closest('.printable-document') || title.toLowerCase().includes('pdf'))
    ) {
      return { url: src, title };
    }
  }
  return null;
}

export type ResolvedPrintTarget =
  | { kind: 'pdf-url'; url: string; fileName: string; title: string }
  | { kind: 'iframe-html'; iframe: HTMLIFrameElement; title: string }
  | { kind: 'dom'; element: HTMLElement; title: string };

function sanitizeFileName(raw: string): string {
  const cleaned = (raw || 'Document')
    .replace(/\.pdf$/i, '')
    .replace(/[^a-zA-Z0-9_\-\u0600-\u06FF]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64);
  return `${cleaned || 'Document'}.pdf`;
}

function inferTitleFromElement(el: HTMLElement): string {
  const heading = el.querySelector('h1, h2, h3');
  const text = heading?.textContent?.trim();
  if (text && text.length >= 2 && text.length <= 90) return text;
  return document.title || 'Waseeqa_Nawis_Print';
}

export function resolveActivePrintTarget(
  options?: GlobalPrintTriggerOptions
): ResolvedPrintTarget | null {
  if (typeof document === 'undefined') return null;

  if (options?.pdfUrl) {
    const title = options.title || options.fileName || 'Document.pdf';
    return {
      kind: 'pdf-url',
      url: options.pdfUrl,
      fileName: sanitizeFileName(options.fileName || title),
      title,
    };
  }

  if (options?.targetIframe) {
    return {
      kind: 'iframe-html',
      iframe: options.targetIframe,
      title: options.title || options.targetIframe.title || 'Revenue_Module',
    };
  }

  if (options?.targetElement && isElementVisible(options.targetElement)) {
    return {
      kind: 'dom',
      element: options.targetElement,
      title: options.title || inferTitleFromElement(options.targetElement),
    };
  }

  // 1. Visible direct PDF iframe (e.g., QR Print Studio PDF preview modal)
  const pdfIframe = findVisibleDirectPdfIframe();
  if (pdfIframe) {
    return {
      kind: 'pdf-url',
      url: pdfIframe.url,
      fileName: sanitizeFileName(pdfIframe.title),
      title: pdfIframe.title,
    };
  }

  // 2. Explicit printable sheets matching @media print rules in index.css
  const legalDoc = getLastVisible('#printable-legal-document');
  if (legalDoc) {
    return { kind: 'dom', element: legalDoc, title: inferTitleFromElement(legalDoc) };
  }

  const cvDoc = getLastVisible('#printable-cv-document');
  if (cvDoc) {
    return { kind: 'dom', element: cvDoc, title: inferTitleFromElement(cvDoc) };
  }

  const printableDoc = getLastVisible('.printable-document:not(.no-print)');
  if (printableDoc) {
    return { kind: 'dom', element: printableDoc, title: inferTitleFromElement(printableDoc) };
  }

  // 3. Open modal dialog (excluding our own print studio modal)
  const dialog = getLastVisible('[role="dialog"]');
  if (dialog) {
    return { kind: 'dom', element: dialog, title: inferTitleFromElement(dialog) };
  }

  // 4. Primary content container
  const mainEl = getLastVisible('main') || getLastVisible('#root');
  if (mainEl) {
    return { kind: 'dom', element: mainEl, title: inferTitleFromElement(mainEl) };
  }

  return null;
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

interface CapturedStyleSnap {
  colors: Record<string, string>;
  stripBoxShadow: boolean;
  stripBgImage: boolean;
}

function captureElementColors(
  rootEl: HTMLElement,
  win: Window
): { nodes: Element[]; styleMap: Map<string, CapturedStyleSnap> } {
  const nodes = [rootEl, ...Array.from(rootEl.querySelectorAll('*'))];
  const styleMap = new Map<string, CapturedStyleSnap>();

  nodes.forEach((node, idx) => {
    const key = String(idx);
    node.setAttribute('data-uprint-idx', key);
    const cs = win.getComputedStyle(node);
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

function collectSanitizedStylesheets(doc: Document): Map<string, string> {
  const sanitized = new Map<string, string>();
  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      if (!sheet.href) continue;
      const rules = sheet.cssRules;
      if (!rules) continue;
      const rawCss = Array.from(rules)
        .map((r) => r.cssText)
        .join('\n');
      if (/oklch|oklab|color-mix|\blch\(|\blab\(/i.test(rawCss)) {
        sanitized.set(sheet.href, sanitizeUnsupportedCssColors(rawCss));
      }
    } catch {
      // Cross-origin stylesheet (e.g. Google Fonts) — leave intact
    }
  }
  return sanitized;
}

const IFRAME_CHROME_HIDE_SELECTORS = [
  '.no-print',
  '.print-hide-ui',
  '.app-header',
  '.cat-bar',
  '.form-card',
  '.edit-banner',
  '.page-quick-actions',
  '.page-toolbar',
  '.stamp-guide-zone.no-print',
  '.stamp-sign-guide-zone',
  '.toast-notice',
  '.modal-backdrop',
  '.mrh-cal-trigger',
  '.mrh-margins-toggle-btn',
  '.mrh-estamp-remove-btn',
  '.mrh-tools-menu',
  '.mrh-inline-toast',
  '#mrhSmartUrduBar',
  '#confirmResetModal',
  'aside',
];

function detectPaperSpecFromDocument(
  ownerDoc: Document,
  rootEl?: HTMLElement | null
): { paperSize: 'a4' | 'letter' | 'legal'; orientation: 'portrait' | 'landscape' } {
  const docEl = ownerDoc.documentElement;
  const attrSize = (
    rootEl?.getAttribute('data-paper-size') ||
    docEl?.getAttribute('data-paper-size') ||
    ''
  ).toLowerCase();
  const attrOrient = (
    rootEl?.getAttribute('data-paper-orientation') ||
    docEl?.getAttribute('data-paper-orientation') ||
    ''
  ).toLowerCase();

  let cssText = ownerDoc.getElementById('dynamic-print-style')?.textContent || '';
  if (!cssText) {
    ownerDoc.querySelectorAll('style').forEach((st) => {
      if (st.textContent && st.textContent.includes('@page')) {
        cssText += '\n' + st.textContent;
      }
    });
  }
  const lower = cssText.toLowerCase();
  const orientation: 'portrait' | 'landscape' =
    attrOrient === 'landscape' ||
    /@page[^{]*\{[^}]*landscape/i.test(lower) ||
    Boolean(rootEl?.classList.contains('landscape'))
      ? 'landscape'
      : 'portrait';

  if (attrSize === 'legal') return { paperSize: 'legal', orientation };
  if (attrSize === 'letter') return { paperSize: 'letter', orientation };
  if (lower.includes('legal') || lower.includes('356mm') || lower.includes('330mm')) {
    return { paperSize: 'legal', orientation };
  }
  if (lower.includes('letter')) return { paperSize: 'letter', orientation };
  return { paperSize: 'a4', orientation };
}

function getPaperMetricsMm(
  paperSize: 'a4' | 'letter' | 'legal',
  orientation: 'portrait' | 'landscape' = 'portrait'
): {
  widthMm: number;
  heightMm: number;
  label: string;
} {
  let widthMm = 210;
  let heightMm = 297;
  let baseName = 'A4';
  if (paperSize === 'legal') {
    widthMm = 215.9;
    heightMm = 355.6;
    baseName = 'Legal';
  } else if (paperSize === 'letter') {
    widthMm = 215.9;
    heightMm = 279.4;
    baseName = 'Letter';
  }
  if (orientation === 'landscape') {
    return {
      widthMm: heightMm,
      heightMm: widthMm,
      label: `${baseName} Landscape (${Math.round(heightMm)} × ${Math.round(widthMm)} mm)`,
    };
  }
  return {
    widthMm,
    heightMm,
    label: `${baseName} (${Math.round(widthMm)} × ${Math.round(heightMm)} mm)`,
  };
}

function collectIframePrintableTargets(
  iframeDoc: Document,
  iframeWin: Window,
  singleTargetIds?: string[]
): HTMLElement[] {
  // 1. Honor synchronous single-page target snapshot first (prevents timer race conditions)
  if (singleTargetIds && singleTargetIds.length > 0) {
    const resolved = singleTargetIds
      .map((id) => iframeDoc.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (resolved.length > 0) return resolved;
  }

  const singleActive = Boolean(
    iframeDoc.body?.classList.contains('single-print-active') ||
      iframeDoc.body?.classList.contains('printing-single-page')
  );
  const multiPageSelectors = [
    '.patwar-page',
    '.taqseem-page',
    '.wirasat-page',
    '.domicile-page',
    '.late-page',
    '.succession-page',
    '.doc-page',
    '.paper-sheet',
    '.paper-preview',
    '.sheet-card',
  ];

  for (const sel of multiPageSelectors) {
    const candidates = Array.from(iframeDoc.querySelectorAll<HTMLElement>(sel)).filter((el) => {
      if (
        el.classList.contains('excluded') ||
        el.classList.contains('excluded-page') ||
        el.classList.contains('page-excluded') ||
        el.classList.contains('no-print')
      ) {
        return false;
      }
      if (singleActive && !el.classList.contains('single-print-target')) return false;
      const cs = iframeWin.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 40 && rect.height > 40;
    });
    if (candidates.length > 0) return candidates;
  }

  const previewEl = iframeDoc.getElementById('preview');
  if (previewEl) return [previewEl];

  return iframeDoc.body ? [iframeDoc.body] : [];
}

async function renderElementToCanvas(
  rootEl: HTMLElement,
  ownerDoc: Document,
  ownerWin: Window,
  sanitizedSheets: Map<string, string>,
  usePrintCaptureClass = false
): Promise<HTMLCanvasElement> {
  const prevZoom = (ownerDoc.body?.style as (CSSStyleDeclaration & { zoom?: string }) | undefined)?.zoom;
  if (ownerDoc.body && prevZoom && prevZoom !== '100%') {
    (ownerDoc.body.style as CSSStyleDeclaration & { zoom?: string }).zoom = '100%';
  }

  const hadCaptureClass = Boolean(ownerDoc.body?.classList.contains('mrh-print-capture'));
  if (usePrintCaptureClass && ownerDoc.body && !hadCaptureClass) {
    const mrhWin = ownerWin as Window & { mrhSyncScreenMargins?: () => void };
    if (typeof mrhWin.mrhSyncScreenMargins === 'function') {
      try {
        mrhWin.mrhSyncScreenMargins();
      } catch {
        // ignore sync error
      }
    }
    ownerDoc.body.classList.add('mrh-print-capture');
  }

  const { nodes, styleMap } = captureElementColors(rootEl, ownerWin);

  try {
    const captureWidth = Math.max(rootEl.scrollWidth, rootEl.clientWidth, 720);
    const captureHeight = Math.max(rootEl.scrollHeight, rootEl.clientHeight, 300);
    const scale = captureHeight > 5000 ? 1.5 : 2;

    return await html2canvas(rootEl, {
      scale,
      width: captureWidth,
      height: captureHeight,
      windowWidth: Math.max(1080, captureWidth),
      windowHeight: Math.max(800, captureHeight),
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      ignoreElements: (el) => {
        if (!(el instanceof Element)) return false;
        if (el.getAttribute('data-global-print-studio') === 'true') return true;
        for (const sel of IFRAME_CHROME_HIDE_SELECTORS) {
          if (el.matches(sel)) return true;
        }
        return false;
      },
      onclone: (clonedDoc) => {
        if (clonedDoc.body) {
          (clonedDoc.body.style as CSSStyleDeclaration & { zoom?: string }).zoom = '100%';
        }
        clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach((linkEl) => {
          const href = (linkEl as HTMLLinkElement).href;
          const cleanedCss = sanitizedSheets.get(href);
          if (cleanedCss) {
            const replacement = clonedDoc.createElement('style');
            replacement.textContent = cleanedCss;
            linkEl.replaceWith(replacement);
          }
        });

        clonedDoc.querySelectorAll('style').forEach((styleEl) => {
          if (styleEl.textContent && /oklch|oklab|color-mix|\blch\(|\blab\(/i.test(styleEl.textContent)) {
            styleEl.textContent = sanitizeUnsupportedCssColors(styleEl.textContent);
          }
        });

        const clonedRoot = clonedDoc.querySelector('[data-uprint-idx="0"]') as HTMLElement | null;
        if (clonedRoot) {
          clonedRoot.style.maxHeight = 'none';
          clonedRoot.style.height = 'auto';
          clonedRoot.style.overflow = 'visible';
          clonedRoot.style.boxShadow = 'none';
          clonedRoot.style.borderRadius = '0';

          clonedRoot.querySelectorAll('.print-only').forEach((el) => {
            (el as HTMLElement).style.display = 'block';
          });
          for (const sel of IFRAME_CHROME_HIDE_SELECTORS) {
            clonedRoot.querySelectorAll(sel).forEach((el) => {
              (el as HTMLElement).style.display = 'none';
            });
          }

          const allCloned = [clonedRoot, ...Array.from(clonedRoot.querySelectorAll('*'))];
          allCloned.forEach((node) => {
            const idx = node.getAttribute('data-uprint-idx');
            if (!idx) return;
            const snap = styleMap.get(idx);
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

          const walker = clonedDoc.createTreeWalker(clonedRoot, NodeFilter.SHOW_TEXT);
          let tNode = walker.nextNode();
          while (tNode) {
            if (tNode.nodeValue) {
              tNode.nodeValue = toEnglishDigits(tNode.nodeValue);
            }
            tNode = walker.nextNode();
          }

          clonedRoot.querySelectorAll('img').forEach((img) => {
            if (!img.complete || img.naturalWidth === 0) {
              img.style.display = 'none';
            }
          });
        }
      },
    });
  } finally {
    if (usePrintCaptureClass && ownerDoc.body && !hadCaptureClass) {
      ownerDoc.body.classList.remove('mrh-print-capture');
    }
    if (ownerDoc.body && prevZoom !== undefined) {
      (ownerDoc.body.style as CSSStyleDeclaration & { zoom?: string }).zoom = prevZoom;
    }
    nodes.forEach((n) => n.removeAttribute('data-uprint-idx'));
  }
}

async function captureElementsToAutoPrintPdf(
  targetElements: HTMLElement[],
  ownerDoc: Document,
  ownerWin: Window,
  title: string,
  fileName: string,
  paperSize: 'a4' | 'letter' | 'legal',
  alreadyPaddedSheets: boolean,
  orientation: 'portrait' | 'landscape' = 'portrait',
  usePrintCaptureClass = false
): Promise<UniversalPrintArtifact> {
  await ensureJameelFontLoaded(ownerDoc);
  if (ownerDoc.fonts?.ready) {
    try {
      await ownerDoc.fonts.ready;
    } catch {
      // proceed with active fonts
    }
  }

  const sanitizedSheets = collectSanitizedStylesheets(ownerDoc);
  const paper = getPaperMetricsMm(paperSize, orientation);
  const pageWidthMm = paper.widthMm;
  const pageHeightMm = paper.heightMm;
  // Already-padded physical sheets carry their exact calibrated margins & stamp offsets internally — ZERO double margining!
  const marginMm = alreadyPaddedSheets ? 0 : 8;
  const printableWidthMm = pageWidthMm - marginMm * 2;
  const printableHeightMm = pageHeightMm - marginMm * 2;

  const pdf = new jsPDF({
    orientation,
    unit: 'mm',
    format: paperSize,
    compress: true,
  });

  const pageDataUrls: string[] = [];
  let pageIndex = 0;

  for (const el of targetElements) {
    if (pageIndex >= 25) break;
    const fullCanvas = await renderElementToCanvas(
      el,
      ownerDoc,
      ownerWin,
      sanitizedSheets,
      usePrintCaptureClass
    );
    const srcWidthPx = fullCanvas.width;
    const srcHeightPx = fullCanvas.height;
    const pxPerMm = srcWidthPx / printableWidthMm;
    const maxSliceHeightPx = Math.max(100, Math.floor(printableHeightMm * pxPerMm));

    const sheetWidthPx = Math.round(pageWidthMm * pxPerMm);
    const sheetHeightPx = Math.round(pageHeightMm * pxPerMm);
    const marginPx = Math.round(marginMm * pxPerMm);

    // If the sheet fits cleanly within a single page (+4% tolerance), scale-fit on 1 crisp page without awkward trailing blank slice
    if (srcHeightPx <= maxSliceHeightPx * 1.04) {
      if (pageIndex > 0) {
        pdf.addPage(paperSize, orientation);
      }
      const fitScale = Math.min(1, maxSliceHeightPx / Math.max(1, srcHeightPx));
      const drawW = Math.round(srcWidthPx * fitScale);
      const drawH = Math.round(srcHeightPx * fitScale);
      const drawX = Math.round((sheetWidthPx - drawW) / 2);

      const sheetCanvas = document.createElement('canvas');
      sheetCanvas.width = sheetWidthPx;
      sheetCanvas.height = sheetHeightPx;
      const sctx = sheetCanvas.getContext('2d');
      if (sctx) {
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(0, 0, sheetWidthPx, sheetHeightPx);
        sctx.drawImage(fullCanvas, 0, 0, srcWidthPx, srcHeightPx, drawX, marginPx, drawW, drawH);
      }
      const sheetPng = sheetCanvas.toDataURL('image/png');
      pageDataUrls.push(sheetPng);
      pdf.addImage(sheetPng, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
      pageIndex += 1;
      continue;
    }

    let offsetY = 0;
    while (offsetY < srcHeightPx && pageIndex < 25) {
      const sliceH = Math.min(maxSliceHeightPx, srcHeightPx - offsetY);
      // Skip tiny blank trailing slivers (< 8mm)
      if (offsetY > 0 && sliceH < Math.round(8 * pxPerMm)) break;
      if (pageIndex > 0) {
        pdf.addPage(paperSize, orientation);
      }

      const sheetCanvas = document.createElement('canvas');
      sheetCanvas.width = sheetWidthPx;
      sheetCanvas.height = sheetHeightPx;
      const sctx = sheetCanvas.getContext('2d');
      if (sctx) {
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(0, 0, sheetWidthPx, sheetHeightPx);
        sctx.drawImage(
          fullCanvas,
          0,
          offsetY,
          srcWidthPx,
          sliceH,
          marginPx,
          marginPx,
          srcWidthPx,
          sliceH
        );
      }

      const sheetPng = sheetCanvas.toDataURL('image/png');
      pageDataUrls.push(sheetPng);
      pdf.addImage(sheetPng, 'PNG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');

      offsetY += sliceH;
      pageIndex += 1;
    }
  }

  pdf.setProperties({
    title: title || 'Waseeqa Nawis Print Document',
    creator: 'DEED WRITER (وثیقہ نویس)',
  });
  pdf.autoPrint();

  const blobUrl = URL.createObjectURL(pdf.output('blob'));
  const printSheet = await createAutoPrintSheetUrl({
    title: title || 'Waseeqa Nawis Print Document',
    paperSize,
    orientation,
    pageDataUrls,
  });
  return {
    blobUrl,
    printSheetUrl: printSheet?.url || blobUrl,
    revokePrintSheetOnClose: Boolean(printSheet?.revokeOnClose),
    revokeOnClose: true,
    fileName,
    title,
    pageDataUrls,
    isDirectPdf: false,
    paperLabel: paper.label,
  };
}

export async function buildUniversalPrintArtifact(
  options?: GlobalPrintTriggerOptions
): Promise<UniversalPrintArtifact> {
  const target = resolveActivePrintTarget(options);
  if (!target) {
    throw new Error('No printable content was found on the current screen.');
  }

  if (target.kind === 'pdf-url') {
    return {
      blobUrl: target.url,
      revokeOnClose: false,
      fileName: target.fileName,
      title: target.title,
      pageDataUrls: [],
      isDirectPdf: true,
      paperLabel: 'Original PDF',
    };
  }

  if (target.kind === 'iframe-html') {
    const iframeDoc = target.iframe.contentDocument;
    const iframeWin = target.iframe.contentWindow;
    if (!iframeDoc || !iframeWin || !iframeDoc.body) {
      throw new Error('Unable to access embedded module content for printing.');
    }
    const fileName = sanitizeFileName(options?.fileName || target.title);
    const printableSheets = collectIframePrintableTargets(
      iframeDoc,
      iframeWin,
      options?.singleTargetIds
    );
    const { paperSize, orientation } = detectPaperSpecFromDocument(
      iframeDoc,
      printableSheets[0] || iframeDoc.body
    );
    const firstSheet = printableSheets[0];
    const alreadyPadded = Boolean(
      firstSheet &&
        firstSheet !== iframeDoc.body &&
        !firstSheet.classList.contains('sheet-card')
    );
    return captureElementsToAutoPrintPdf(
      printableSheets,
      iframeDoc,
      iframeWin,
      target.title,
      fileName,
      paperSize,
      alreadyPadded,
      orientation,
      true
    );
  }

  const fileName = sanitizeFileName(options?.fileName || target.title);
  const { paperSize, orientation } = detectPaperSpecFromDocument(document, target.element);
  const alreadyPadded = target.element.id === 'printable-legal-document';
  return captureElementsToAutoPrintPdf(
    [target.element],
    document,
    window,
    target.title,
    fileName,
    paperSize,
    alreadyPadded,
    orientation,
    false
  );
}
