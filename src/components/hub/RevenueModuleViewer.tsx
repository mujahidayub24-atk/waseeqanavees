import React, { useEffect, useRef, useState } from 'react';
import { User } from '../../types';
import { StorageService } from '../../services/storage';
import {
  DEED_HUKAM_DIRECT_FILES,
  REVENUE_HUB_CATEGORIES,
  REVENUE_HUB_FILES,
} from '../../data/revenueHubCatalog';
import { CalculatorTabId } from '../calculator/RevenueCalculatorWorkspace';
import { triggerGlobalPrintStudio } from '../../utils/universalPrint';
import { useTheme } from '../../context/ThemeContext';
import {
  buildEmbeddedTypographyCss,
  ensureJameelFontLoaded,
  GlobalTypographyConfig,
} from '../../services/typographyConfig';
import { installGlobalEnglishDigitsEnforcer } from '../../utils/englishDigits';
import {
  ArrowLeft,
  ArrowRight,
  Home,
  Printer,
  Edit3,
  Check,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Languages,
  Stamp,
  Calculator,
  Compass,
  Lock,
  LogIn,
  ChevronDown,
  Search,
  X,
} from 'lucide-react';

interface RevenueModuleViewerProps {
  initialPage: string;
  lang: 'ur' | 'en';
  currentUser?: User | null;
  onBack: () => void;
  registerBackHandler?: (handler: (() => boolean) | null, canStepBack?: boolean) => void;
  onGoHome?: () => void;
  onOpenLogin?: () => void;
  onOpenCalculator: (initialTab?: CalculatorTabId) => void;
  onOpenSurveyCalculator: () => void;
}

export const RevenueModuleViewer: React.FC<RevenueModuleViewerProps> = ({
  initialPage,
  lang,
  currentUser = null,
  onBack,
  registerBackHandler,
  onGoHome,
  onOpenLogin,
  onOpenCalculator,
  onOpenSurveyCalculator,
}) => {
  const isUrdu = lang === 'ur';
  const { typography } = useTheme();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const iframeDigitsCleanupRef = useRef<(() => void) | null>(null);
  const hubAccess = StorageService.canUserAccessFeature(currentUser, 'hub_modules');

  const getBasePage = (pageWithQuery: string) => pageWithQuery.split('?')[0];
  const iframeFiles = REVENUE_HUB_FILES.filter((f) => f.mode === 'iframe');
  const matchesIframeFile = (pageStr: string) =>
    iframeFiles.some((f) => f.page === pageStr || getBasePage(f.page) === getBasePage(pageStr));

  const [activePage, setActivePage] = useState<string>(() =>
    matchesIframeFile(initialPage) ? initialPage : 'deed.html'
  );
  const [pageHistory, setPageHistory] = useState<string[]>([]);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [zoomPct, setZoomPct] = useState(100);
  const [editMode, setEditMode] = useState(false);
  const [phoneticUrdu, setPhoneticUrdu] = useState(() => {
    try {
      return localStorage.getItem('hub_phonetic_urdu') === '1';
    } catch {
      return false;
    }
  });
  const [draftWatermark, setDraftWatermark] = useState(false);
  const [filePickerOpen, setFilePickerOpen] = useState(false);
  const [filePickerQuery, setFilePickerQuery] = useState('');
  const filePickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!filePickerOpen) return;
    const handleOutside = (ev: MouseEvent) => {
      if (filePickerRef.current && !filePickerRef.current.contains(ev.target as Node)) {
        setFilePickerOpen(false);
      }
    };
    const handleEsc = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setFilePickerOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [filePickerOpen]);

  useEffect(() => {
    if (matchesIframeFile(initialPage)) {
      setActivePage(initialPage);
      setPageHistory([]);
    }
  }, [initialPage]);

  const navigateInsideViewer = (nextPage: string) => {
    if (nextPage === activePage) return;
    setPageHistory((prev) => [...prev, activePage]);
    setActivePage(nextPage);
    setEditMode(false);
  };

  const stepBackInternal = React.useCallback((): boolean => {
    try {
      const win = iframeRef.current?.contentWindow as
        | (Window & { stepBackInternalForm?: () => boolean })
        | null;
      if (win && typeof win.stepBackInternalForm === 'function' && win.stepBackInternalForm()) {
        return true;
      }
    } catch {
      // ignore cross-frame access error
    }
    if (pageHistory.length > 0) {
      const previousPage = pageHistory[pageHistory.length - 1];
      setPageHistory((prev) => prev.slice(0, -1));
      setActivePage(previousPage);
      setEditMode(false);
      return true;
    }
    return false;
  }, [pageHistory]);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(stepBackInternal, pageHistory.length > 0);
    return () => registerBackHandler(null, false);
  }, [registerBackHandler, stepBackInternal, pageHistory.length]);

  const handleStepBack = () => {
    if (stepBackInternal()) return;
    onBack();
  };

  if (!hubAccess.allowed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {isUrdu ? 'اس ماڈیول تک رسائی محدود ہے' : 'Module Access Restricted'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {(isUrdu ? hubAccess.messageUr : hubAccess.messageEn) ||
              (isUrdu
                ? 'وزیٹرز کے لیے یہ سروس مفت دستیاب نہیں ہے۔ براہ کرم لاگ اِن کریں۔'
                : 'Free access is restricted for Visitors. Please sign in to continue.')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {!currentUser && onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'لاگ اِن کریں' : 'Sign In'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{isUrdu ? 'واپس جائیں' : 'Go Back'}</span>
            </button>
            <button
              type="button"
              onClick={onGoHome || onBack}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Home className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'مرکزی صفحہ' : 'Main Page'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeBasePage = getBasePage(activePage);
  const activeMeta =
    iframeFiles.find((f) => f.page === activePage) ||
    iframeFiles.find((f) => getBasePage(f.page) === activeBasePage) ||
    iframeFiles[0];

  const fileOverrides = StorageService.getHubFileCategoryOverrides();
  const fileStatusMap = StorageService.getHubFileStatusMap();

  const isDeedHukamActive = activeBasePage === 'deed.html';
  const activeDeedItem = isDeedHukamActive
    ? DEED_HUKAM_DIRECT_FILES.find((d) => d.page === activePage) || DEED_HUKAM_DIRECT_FILES[0]
    : null;
  const activeCategoryKey = fileOverrides[activeMeta.page] || activeMeta.category;
  const activeCategoryMeta = REVENUE_HUB_CATEGORIES.find((c) => c.key === activeCategoryKey);
  const activeCategoryLabel = isDeedHukamActive
    ? isUrdu
      ? 'ڈیڈ حکم فائلیں (رجسٹری احکام)'
      : 'Deed Hukam Files (Registry Orders)'
    : isUrdu
    ? activeCategoryMeta?.titleUr || ''
    : activeCategoryMeta?.titleEn || '';

  const scopedCategoryFiles = isDeedHukamActive
    ? DEED_HUKAM_DIRECT_FILES.map((d) => ({
        page: d.page,
        number: d.number,
        titleUr: d.titleUr,
        titleEn: d.titleEn,
        badgeUr: d.badgeUr,
        badgeEn: d.badgeEn,
        keywords: d.keywords,
        mode: 'iframe' as const,
        calculatorTab: undefined as CalculatorTabId | undefined,
      }))
    : REVENUE_HUB_FILES.filter((f) => {
        const fst = fileStatusMap[f.page];
        if (fst && fst !== 'active') return false;
        const effectiveCat = fileOverrides[f.page] || f.category;
        return effectiveCat === activeCategoryKey;
      }).map((f) => ({
        page: f.page,
        number: f.number,
        titleUr: `${String(f.number).padStart(2, '0')}. ${f.titleUr}`,
        titleEn: `${String(f.number).padStart(2, '0')}. ${f.titleEn}`,
        badgeUr: f.badgeUr,
        badgeEn: f.badgeEn,
        keywords: f.keywords,
        mode: f.mode,
        calculatorTab: f.calculatorTab,
      }));

  const normalizedPickerQuery = filePickerQuery.trim().toLowerCase();
  const filteredScopedFiles = normalizedPickerQuery
    ? scopedCategoryFiles.filter((item) =>
        `${item.titleUr} ${item.titleEn} ${item.badgeUr} ${item.badgeEn} ${(item.keywords || []).join(' ')}`
          .toLowerCase()
          .includes(normalizedPickerQuery)
      )
    : scopedCategoryFiles;

  const activeButtonTitle = isDeedHukamActive && activeDeedItem
    ? isUrdu
      ? activeDeedItem.titleUr
      : activeDeedItem.titleEn
    : `${String(activeMeta.number).padStart(2, '0')}. ${isUrdu ? activeMeta.titleUr : activeMeta.titleEn}`;

  const activeBadgeText = isDeedHukamActive && activeDeedItem
    ? isUrdu
      ? activeDeedItem.badgeUr
      : activeDeedItem.badgeEn
    : isUrdu
    ? activeMeta.badgeUr
    : activeMeta.badgeEn;

  const applyDraftWatermark = (enabled: boolean, doc?: Document | null) => {
    const targetDoc = doc || iframeRef.current?.contentDocument;
    if (!targetDoc?.body) return;
    let overlay = targetDoc.getElementById('hub-draft-watermark-overlay');
    if (enabled) {
      if (!overlay) {
        overlay = targetDoc.createElement('div');
        overlay.id = 'hub-draft-watermark-overlay';
        overlay.style.cssText =
          'position:fixed;inset:0;pointer-events:none;z-index:9999;display:flex;align-items:center;justify-content:center;overflow:hidden;';
        overlay.innerHTML =
          '<div style="font-size:64px;font-weight:900;color:rgba(185,28,28,0.12);border:6px solid rgba(185,28,28,0.12);padding:8px 34px;border-radius:16px;transform:rotate(-28deg);user-select:none;">مسودہ / DRAFT</div>';
        targetDoc.body.appendChild(overlay);
      }
    } else if (overlay) {
      overlay.remove();
    }
  };

  const applyZoom = (pct: number, doc?: Document | null) => {
    const targetDoc = doc || iframeRef.current?.contentDocument;
    if (targetDoc?.body) {
      (targetDoc.body.style as CSSStyleDeclaration & { zoom?: string }).zoom = `${pct}%`;
    }
  };

  const applyIframeTypography = (cfg: GlobalTypographyConfig, doc?: Document | null) => {
    const targetDoc = doc || iframeRef.current?.contentDocument;
    if (!targetDoc?.head) return;
    let styleEl = targetDoc.getElementById('mae-global-typography-iframe-style') as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = targetDoc.createElement('style');
      styleEl.id = 'mae-global-typography-iframe-style';
      targetDoc.head.appendChild(styleEl);
    }
    styleEl.textContent = buildEmbeddedTypographyCss(cfg, window.location.origin);
    void ensureJameelFontLoaded(targetDoc);
  };

  useEffect(() => {
    applyIframeTypography(typography);
  }, [typography]);

  useEffect(() => {
    return () => {
      if (iframeDigitsCleanupRef.current) {
        iframeDigitsCleanupRef.current();
        iframeDigitsCleanupRef.current = null;
      }
    };
  }, []);

  const handleIframeLoad = () => {
    try {
      const doc = iframeRef.current?.contentDocument;
      const win = iframeRef.current?.contentWindow as
        | (Window & {
            setMode?: (m: string) => void;
            switchCategory?: (c: string, btn?: HTMLElement) => void;
          })
        | null;
      if (doc) {
        // Auto-activate unpacked sub-file mode or category tab from query params (?mode=... / ?cat=...)
        const queryIndex = activePage.indexOf('?');
        if (queryIndex !== -1) {
          const params = new URLSearchParams(activePage.slice(queryIndex + 1));
          const modeVal = params.get('mode');
          const catVal = params.get('cat');
          if (modeVal) {
            try {
              const modeBtn = doc.querySelector<HTMLElement>(`[data-mode="${modeVal}"]`);
              if (modeBtn) {
                modeBtn.click();
              } else if (typeof win?.setMode === 'function') {
                win.setMode(modeVal);
              }
            } catch {
              // ignore iframe mode activation error
            }
          } else if (catVal) {
            try {
              const catBtn =
                doc.querySelector<HTMLElement>(`.cat-btn[data-cat="${catVal}"]`) ||
                Array.from(doc.querySelectorAll<HTMLElement>('.cat-btn')).find((b) =>
                  (b.getAttribute('onclick') || '').includes(`'${catVal}'`)
                );
              if (catBtn) {
                catBtn.click();
              } else if (typeof win?.switchCategory === 'function') {
                (win.switchCategory as (cat: string, btn?: HTMLElement) => void)(
                  catVal,
                  catBtn || undefined
                );
              }
            } catch {
              // ignore iframe category activation error
            }
          }
        }

        applyIframeTypography(typography, doc);
        if (iframeDigitsCleanupRef.current) {
          iframeDigitsCleanupRef.current();
          iframeDigitsCleanupRef.current = null;
        }
        if (typography.enforceEnglishDigits) {
          iframeDigitsCleanupRef.current = installGlobalEnglishDigitsEnforcer(doc);
        }
        applyZoom(zoomPct, doc);
        applyDraftWatermark(draftWatermark, doc);
        try {
          doc.designMode = editMode ? 'on' : 'off';
        } catch {
          // ignore if restricted
        }
      }
      if (win) {
        const patchedWin = win as Window & {
          __universalPrintPatched?: boolean;
          __nativePrintRef?: () => void;
        };
        if (!patchedWin.__universalPrintPatched && typeof win.print === 'function') {
          const origIframePrint = win.print.bind(win);
          patchedWin.__nativePrintRef = origIframePrint;
          patchedWin.__universalPrintPatched = true;
          try {
            win.print = () => {
              const targetDoc = iframeRef.current?.contentDocument;
              // Synchronously snapshot any active single-page print targets before timers can clear them
              const singleActive = Boolean(
                targetDoc?.body?.classList.contains('single-print-active') ||
                  targetDoc?.body?.classList.contains('printing-single-page')
              );
              const singleTargetIds = singleActive && targetDoc
                ? Array.from(targetDoc.querySelectorAll<HTMLElement>('.single-print-target'))
                    .map((el) => el.id)
                    .filter(Boolean)
                : undefined;

              // Ensure dynamic margins are synced & zoom is 100% for native print
              const mrhWin = win as Window & { mrhSyncScreenMargins?: () => void };
              if (typeof mrhWin.mrhSyncScreenMargins === 'function') {
                try {
                  mrhWin.mrhSyncScreenMargins();
                } catch {
                  // ignore
                }
              }
              const bodyStyle = targetDoc?.body?.style as
                | (CSSStyleDeclaration & { zoom?: string })
                | undefined;
              const prevZoom = bodyStyle?.zoom;
              if (bodyStyle && prevZoom && prevZoom !== '100%') {
                bodyStyle.zoom = '100%';
              }
              const restoreZoom = () => {
                if (bodyStyle && prevZoom !== undefined) {
                  bodyStyle.zoom = prevZoom;
                }
              };

              let printStarted = false;
              const onBeforePrint = () => {
                printStarted = true;
              };
              try {
                win.addEventListener('beforeprint', onBeforePrint, { once: true });
                win.addEventListener('afterprint', restoreZoom, { once: true });
              } catch {
                // ignore
              }
              window.addEventListener('beforeprint', onBeforePrint, { once: true });
              try {
                win.focus();
                origIframePrint();
              } catch {
                printStarted = false;
              }
              window.setTimeout(() => {
                try {
                  win.removeEventListener('beforeprint', onBeforePrint);
                } catch {
                  // ignore
                }
                window.removeEventListener('beforeprint', onBeforePrint);
                if (!printStarted) {
                  restoreZoom();
                  if (iframeRef.current) {
                    const matchedFile = REVENUE_HUB_FILES.find((f) => f.page === activePage);
                    triggerGlobalPrintStudio({
                      targetIframe: iframeRef.current,
                      singleTargetIds,
                      title:
                        matchedFile?.titleEn ||
                        matchedFile?.titleUr ||
                        activePage.replace(/\.html$/i, ''),
                    });
                  }
                }
              }, 220);
            };
          } catch {
            // ignore if iframe window.print is read-only
          }
        }
        win.postMessage({ action: 'TOGGLE_PHONETIC_URDU', enabled: phoneticUrdu }, '*');
      }
    } catch {
      // safe no-op
    }
  };

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.data?.action === 'NAVIGATE_PAGE' && typeof e.data?.page === 'string') {
        const nextPage = e.data.page.trim();
        const nextBasePage = getBasePage(nextPage);
        const matchedFile =
          REVENUE_HUB_FILES.find((f) => f.page === nextPage) ||
          REVENUE_HUB_FILES.find((f) => getBasePage(f.page) === nextBasePage);
        if (matchedFile?.mode === 'calculator' || nextBasePage === 'calculator.html') {
          onOpenCalculator(matchedFile?.calculatorTab || 'tab-tax');
        } else if (nextBasePage === 'land_survey_calculator.html') {
          onOpenSurveyCalculator();
        } else if (matchesIframeFile(nextPage)) {
          setPageHistory((prev) => [...prev, activePage]);
          setActivePage(nextPage);
          setEditMode(false);
        }
      } else if (e.data?.action === 'PHONETIC_URDU_CHANGED') {
        setPhoneticUrdu(Boolean(e.data.enabled));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [activePage, onOpenCalculator, onOpenSurveyCalculator]);

  const handlePrintActiveModule = () => {
    const iframe = iframeRef.current;
    const win = iframe?.contentWindow as
      | (Window & { __universalPrintPatched?: boolean })
      | null
      | undefined;
    if (win) {
      if (win.__universalPrintPatched) {
        win.print();
        return;
      }
      let printStarted = false;
      const onBeforePrint = () => {
        printStarted = true;
      };
      try {
        win.addEventListener('beforeprint', onBeforePrint, { once: true });
      } catch {
        // ignore
      }
      window.addEventListener('beforeprint', onBeforePrint, { once: true });

      try {
        win.focus();
        win.print();
      } catch {
        printStarted = false;
      }

      window.setTimeout(() => {
        try {
          win.removeEventListener('beforeprint', onBeforePrint);
        } catch {
          // ignore
        }
        window.removeEventListener('beforeprint', onBeforePrint);
        if (!printStarted) {
          const matchedFile = REVENUE_HUB_FILES.find((f) => f.page === activePage);
          triggerGlobalPrintStudio({
            targetIframe: iframe,
            title:
              matchedFile?.titleEn ||
              matchedFile?.titleUr ||
              activePage.replace(/\.html$/i, ''),
          });
        }
      }, 220);
      return;
    }
    window.print();
  };

  const handleToggleEditMode = () => {
    const next = !editMode;
    setEditMode(next);
    try {
      const doc = iframeRef.current?.contentDocument;
      if (doc) {
        doc.designMode = next ? 'on' : 'off';
      }
    } catch {
      // ignore
    }
  };

  const handleTogglePhoneticUrdu = () => {
    const next = !phoneticUrdu;
    setPhoneticUrdu(next);
    try {
      localStorage.setItem('hub_phonetic_urdu', next ? '1' : '0');
      iframeRef.current?.contentWindow?.postMessage(
        { action: 'TOGGLE_PHONETIC_URDU', enabled: next },
        '*'
      );
    } catch {
      // ignore
    }
  };

  const handleToggleWatermark = () => {
    const next = !draftWatermark;
    setDraftWatermark(next);
    applyDraftWatermark(next);
  };

  const handleChangeZoom = (delta: number) => {
    const next = Math.min(130, Math.max(80, zoomPct + delta));
    setZoomPct(next);
    applyZoom(next);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] w-full bg-slate-100 dark:bg-slate-950">
      {/* Sticky Module Workspace Toolbar */}
      <div className="bg-emerald-950 text-white border-b border-emerald-800 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0 no-print">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <button
            type="button"
            onClick={handleStepBack}
            className="h-9 px-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title={isUrdu ? 'پچھلے صفحے یا کیٹیگری پر واپس جائیں' : 'Go Back to Previous Page or Category'}
          >
            {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
            <span>{isUrdu ? 'واپس' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={onGoHome || onBack}
            className="h-9 px-3 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title={isUrdu ? 'مرکزی صفحہ کھولیں' : 'Go to Main Page'}
          >
            <Home className="w-3.5 h-3.5 text-amber-300" />
            <span>{isUrdu ? 'مرکزی صفحہ' : 'Main Page'}</span>
          </button>

          <div ref={filePickerRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setFilePickerOpen((prev) => !prev);
                setFilePickerQuery('');
              }}
              aria-expanded={filePickerOpen}
              aria-label={isUrdu ? 'اسی کیٹیگری کی فائلیں تلاش و تبدیل کریں' : 'Search & Switch Files in This Category'}
              className="h-9 max-w-[260px] sm:max-w-xs px-2.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">{activeButtonTitle}</span>
              <span className="text-[10px] font-mono text-emerald-300/90 shrink-0">
                ({scopedCategoryFiles.length})
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            </button>

            {filePickerOpen && (
              <div className="absolute start-0 top-full mt-1.5 w-72 sm:w-80 bg-slate-900 border border-emerald-700/80 rounded-xl shadow-2xl z-50 overflow-hidden">
                <div className="px-3 py-2 bg-emerald-950/90 border-b border-emerald-800/80 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-amber-300 truncate">
                    {activeCategoryLabel}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-300 shrink-0">
                    {filteredScopedFiles.length} / {scopedCategoryFiles.length}
                  </span>
                </div>

                <div className="p-2 border-b border-slate-800 bg-slate-950/80">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={filePickerQuery}
                      onChange={(e) => setFilePickerQuery(e.target.value)}
                      placeholder={
                        isUrdu
                          ? 'اسی کیٹیگری کی فائل تلاش کریں...'
                          : 'Search files in this category...'
                      }
                      autoFocus
                      className="w-full h-8 ps-8 pe-7 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
                    />
                    {filePickerQuery && (
                      <button
                        type="button"
                        onClick={() => setFilePickerQuery('')}
                        aria-label={isUrdu ? 'صاف کریں' : 'Clear'}
                        className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto py-1">
                  {filteredScopedFiles.length === 0 ? (
                    <div className="px-3 py-6 text-center text-xs text-slate-400">
                      {isUrdu
                        ? 'اس کیٹیگری میں کوئی فائل نہیں ملی۔'
                        : 'No matching file in this category.'}
                    </div>
                  ) : (
                    filteredScopedFiles.map((item) => {
                      const isCurrent = isDeedHukamActive
                        ? activeDeedItem?.page === item.page
                        : activeMeta.page === item.page;
                      return (
                        <button
                          key={item.page}
                          type="button"
                          onClick={() => {
                            setFilePickerOpen(false);
                            setFilePickerQuery('');
                            if (item.mode === 'calculator' || getBasePage(item.page) === 'calculator.html') {
                              onOpenCalculator(item.calculatorTab || 'tab-tax');
                            } else if (getBasePage(item.page) === 'land_survey_calculator.html') {
                              onOpenSurveyCalculator();
                            } else {
                              navigateInsideViewer(item.page);
                            }
                          }}
                          className={`w-full px-3 py-2 text-start text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-amber-400/20 text-amber-200 font-bold'
                              : 'text-slate-100 hover:bg-emerald-900/70'
                          }`}
                        >
                          <span className="truncate">{isUrdu ? item.titleUr : item.titleEn}</span>
                          {isCurrent && <Check className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <span className="hidden xl:inline text-xs text-emerald-200/80 truncate max-w-[260px]">
            {activeBadgeText}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <div className="hidden sm:inline-flex items-center rounded-lg border border-emerald-700 bg-emerald-900/70 overflow-hidden h-9">
            <button
              type="button"
              onClick={() => handleChangeZoom(-5)}
              className="px-2 h-full hover:bg-emerald-800 text-emerald-100"
              title={isUrdu ? 'متن چھوٹا کریں' : 'Zoom Out'}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-mono tabular-nums text-amber-300 font-bold">
              {zoomPct}%
            </span>
            <button
              type="button"
              onClick={() => handleChangeZoom(5)}
              className="px-2 h-full hover:bg-emerald-800 text-emerald-100"
              title={isUrdu ? 'متن بڑا کریں' : 'Zoom In'}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleTogglePhoneticUrdu}
            className={`h-9 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              phoneticUrdu
                ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                : 'bg-emerald-900 hover:bg-emerald-800 border-emerald-700 text-emerald-100'
            }`}
            title={isUrdu ? 'فونٹک اردو کی بورڈ آن/آف' : 'Toggle Phonetic Urdu Keyboard'}
          >
            <Languages className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{isUrdu ? 'اردو کی بورڈ' : 'Urdu Keys'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleEditMode}
            className={`h-9 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              editMode
                ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                : 'bg-emerald-900 hover:bg-emerald-800 border-emerald-700 text-emerald-100'
            }`}
            title={isUrdu ? 'اسکرین پر براہِ راست متن تبدیل کریں' : 'Direct Text Edit Mode'}
          >
            {editMode ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {editMode ? (isUrdu ? 'ترمیم مکمل' : 'Done Edit') : isUrdu ? 'متن تبدیل' : 'Edit Text'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleWatermark}
            className={`h-9 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              draftWatermark
                ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                : 'bg-emerald-900 hover:bg-emerald-800 border-emerald-700 text-emerald-100'
            }`}
            title={isUrdu ? 'مسودہ واٹر مارک' : 'Draft Watermark'}
          >
            <Stamp className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{isUrdu ? 'مسودہ' : 'Draft'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenCalculator('tab-tax')}
            className="hidden md:inline-flex h-9 px-2.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-xs font-semibold items-center gap-1.5 whitespace-nowrap"
          >
            <Calculator className="w-3.5 h-3.5 text-amber-300" />
            <span>{isUrdu ? 'کیلکولیٹر' : 'Calculator'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSurveyCalculator}
            className="hidden lg:inline-flex h-9 px-2.5 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-xs font-semibold items-center gap-1.5 whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 text-amber-300" />
            <span>{isUrdu ? 'پلاٹ سروے' : 'Survey'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="h-9 w-9 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 inline-flex items-center justify-center"
            title={isUrdu ? 'ریفریش کریں' : 'Refresh'}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handlePrintActiveModule}
            className="h-9 px-3.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
          </button>
        </div>
      </div>

      {editMode && (
        <div className="bg-amber-300 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-between gap-2 shrink-0 no-print">
          <span>
            {isUrdu
              ? '✏️ براہِ راست ترمیم فعال ہے: صفحے کے کسی بھی متن یا جدول پر کلک کر کے تبدیلی کریں۔'
              : 'Direct Edit Active: Click anywhere inside the form or preview to edit text directly.'}
          </span>
          <button
            type="button"
            onClick={handleToggleEditMode}
            className="px-2.5 py-0.5 rounded bg-slate-950 text-amber-300 text-[11px]"
          >
            {isUrdu ? 'ترمیم بند کریں' : 'Finish Editing'}
          </button>
        </div>
      )}

      {/* Embedded Local Module Frame */}
      <div className="flex-1 w-full min-h-[calc(100vh-8rem)] bg-white overflow-hidden">
        <iframe
          key={`${activePage}-${reloadNonce}`}
          ref={iframeRef}
          src={`/revenue-hub/${activePage}`}
          onLoad={handleIframeLoad}
          title={isUrdu ? activeMeta.titleUr : activeMeta.titleEn}
          className="w-full h-full min-h-[calc(100vh-8rem)] border-none bg-white block"
        />
      </div>
    </div>
  );
};
