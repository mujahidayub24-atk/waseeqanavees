import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  GlobalTypographyConfig,
  loadTypographyConfig,
  saveTypographyConfig,
  resetTypographyConfig,
  applyTypographyToDocument,
  ensureJameelFontLoaded,
  hasSavedUserTypographyOverride,
  clampMinFontSize,
} from '../services/typographyConfig';

export type ThemeMode = 'light' | 'dark';
export type ThemePalette = 'emerald' | 'navy' | 'parchment' | 'ruby';

export interface PaletteConfig {
  id: ThemePalette;
  nameEn: string;
  nameUr: string;
  icon: string;
  colorSwatch: string;
  lightBg: string;
  darkBg: string;
  lightCard: string;
  darkCard: string;
  lightBorder: string;
  darkBorder: string;
  primaryBtn: string;
  badgeClass: string;
}

export const PALETTES: Record<ThemePalette, PaletteConfig> = {
  emerald: {
    id: 'emerald',
    nameEn: 'Royal Emerald & Gold',
    nameUr: 'شاہی زمرد و سنہری',
    icon: '🌿',
    colorSwatch: 'from-emerald-600 to-amber-500',
    lightBg: 'bg-[#F9FAFB] text-gray-900',
    darkBg: 'bg-[#0B1120] text-gray-100',
    lightCard: 'bg-white border-[#E5E7EB] shadow-xs hover:border-emerald-500/60',
    darkCard: 'bg-[#1E293B] border-slate-700/80 shadow-xs hover:border-emerald-500/40',
    lightBorder: 'border-[#E5E7EB]',
    darkBorder: 'border-slate-700',
    primaryBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs',
    badgeClass: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
  },
  navy: {
    id: 'navy',
    nameEn: 'Imperial High Court Navy',
    nameUr: 'ہائی کورٹ شاہی نیوی',
    icon: '⚖️',
    colorSwatch: 'from-sky-700 to-indigo-900',
    lightBg: 'bg-[#F9FAFB] text-gray-900',
    darkBg: 'bg-[#0B1120] text-gray-100',
    lightCard: 'bg-white border-[#E5E7EB] shadow-xs hover:border-sky-500/60',
    darkCard: 'bg-[#1E293B] border-slate-700/80 shadow-xs hover:border-sky-500/40',
    lightBorder: 'border-[#E5E7EB]',
    darkBorder: 'border-slate-700',
    primaryBtn: 'bg-sky-800 hover:bg-sky-900 text-white shadow-xs',
    badgeClass: 'bg-sky-50 text-sky-900 dark:bg-sky-950/80 dark:text-sky-300 border-sky-300 dark:border-sky-700',
  },
  parchment: {
    id: 'parchment',
    nameEn: 'Authentic Stamp Paper (Ivory)',
    nameUr: 'روایتی اسٹامپ کاغذ (ہاتھی دانت)',
    icon: '📜',
    colorSwatch: 'from-amber-600 to-yellow-700',
    lightBg: 'bg-[#F9FAFB] text-gray-900',
    darkBg: 'bg-[#0B1120] text-amber-50',
    lightCard: 'bg-white border-[#E5E7EB] shadow-xs hover:border-amber-500/60',
    darkCard: 'bg-[#1E293B] border-slate-700/80 shadow-xs hover:border-amber-500/40',
    lightBorder: 'border-[#E5E7EB]',
    darkBorder: 'border-slate-700',
    primaryBtn: 'bg-amber-700 hover:bg-amber-800 text-white shadow-xs',
    badgeClass: 'bg-amber-50 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300 dark:border-amber-700',
  },
  ruby: {
    id: 'ruby',
    nameEn: 'Presidential Ruby & Gold',
    nameUr: 'صدارتی مہر و یاقوت',
    icon: '🏛️',
    colorSwatch: 'from-rose-700 to-amber-600',
    lightBg: 'bg-[#F9FAFB] text-gray-900',
    darkBg: 'bg-[#0B1120] text-gray-100',
    lightCard: 'bg-white border-[#E5E7EB] shadow-xs hover:border-rose-500/60',
    darkCard: 'bg-[#1E293B] border-slate-700/80 shadow-xs hover:border-rose-500/40',
    lightBorder: 'border-[#E5E7EB]',
    darkBorder: 'border-slate-700',
    primaryBtn: 'bg-rose-800 hover:bg-rose-900 text-white shadow-xs',
    badgeClass: 'bg-rose-50 text-rose-900 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300 dark:border-rose-700',
  },
};

interface ThemeContextType {
  theme: ThemeMode;
  palette: ThemePalette;
  setTheme: (theme: ThemeMode) => void;
  setPalette: (palette: ThemePalette) => void;
  toggleTheme: () => void;
  bgClass: string;
  cardBgClass: string;
  textClass: string;
  borderClass: string;
  primaryBtnClass: string;
  badgeClass: string;
  currentPaletteConfig: PaletteConfig;
  typography: GlobalTypographyConfig;
  jameelFontReady: boolean;
  updateTypography: (next: Partial<GlobalTypographyConfig>) => GlobalTypographyConfig;
  resetTypography: (portalDefaultMinPx?: number) => GlobalTypographyConfig;
  syncPortalDefaultMinFontSize: (portalDefaultMinPx?: number) => void;
}

const THEME_STORAGE_KEY = 'mae_theme_mode';
const THEME_LIGHT_MIGRATION_KEY = 'mae_theme_light_default_v3';
const PALETTE_STORAGE_KEY = 'mae_theme_palette';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const migrated = localStorage.getItem(THEME_LIGHT_MIGRATION_KEY);
      if (migrated !== '1') {
        localStorage.setItem(THEME_LIGHT_MIGRATION_KEY, '1');
        localStorage.setItem(THEME_STORAGE_KEY, 'light');
        return 'light';
      }
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch (e) {
      // storage fallback
    }
    return 'light';
  });

  const [palette, setPaletteState] = useState<ThemePalette>(() => {
    try {
      const saved = localStorage.getItem(PALETTE_STORAGE_KEY);
      if (saved && saved in PALETTES) {
        return saved as ThemePalette;
      }
    } catch (e) {
      // storage fallback
    }
    return 'emerald'; // Default to rich Royal Emerald & Gold
  });

  const [typography, setTypographyState] = useState<GlobalTypographyConfig>(() =>
    loadTypographyConfig()
  );
  const [jameelFontReady, setJameelFontReady] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      // ignore
    }

    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(PALETTE_STORAGE_KEY, palette);
    } catch (e) {
      // ignore
    }
  }, [palette]);

  useEffect(() => {
    applyTypographyToDocument(typography, document);
  }, [typography]);

  useEffect(() => {
    let mounted = true;
    ensureJameelFontLoaded(document).then((loaded) => {
      if (mounted) {
        setJameelFontReady(loaded);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const updateTypography = useCallback((next: Partial<GlobalTypographyConfig>) => {
    const merged: GlobalTypographyConfig = {
      minFontSizePx: clampMinFontSize(next.minFontSizePx ?? typography.minFontSizePx),
      enforceEnglishDigits:
        next.enforceEnglishDigits !== undefined
          ? next.enforceEnglishDigits
          : typography.enforceEnglishDigits,
    };
    const saved = saveTypographyConfig(merged);
    setTypographyState(saved);
    return saved;
  }, [typography]);

  const resetTypography = useCallback((portalDefaultMinPx?: number) => {
    const defaults = resetTypographyConfig(portalDefaultMinPx);
    setTypographyState(defaults);
    return defaults;
  }, []);

  const syncPortalDefaultMinFontSize = useCallback((portalDefaultMinPx?: number) => {
    if (typeof portalDefaultMinPx !== 'number' || !Number.isFinite(portalDefaultMinPx)) return;
    if (hasSavedUserTypographyOverride()) return;
    const clamped = clampMinFontSize(portalDefaultMinPx);
    setTypographyState((prev) => {
      if (prev.minFontSizePx === clamped) return prev;
      const next = { ...prev, minFontSizePx: clamped };
      applyTypographyToDocument(next, document);
      return next;
    });
  }, []);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  const setPalette = (newPalette: ThemePalette) => {
    setPaletteState(newPalette);
  };

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const config = PALETTES[palette] || PALETTES.emerald;

  const bgClass = theme === 'dark' ? config.darkBg : config.lightBg;
  const cardBgClass = theme === 'dark' ? config.darkCard : config.lightCard;
  const borderClass = theme === 'dark' ? config.darkBorder : config.lightBorder;
  const textClass = theme === 'dark' ? 'text-slate-100' : 'text-slate-900';
  const primaryBtnClass = config.primaryBtn;
  const badgeClass = config.badgeClass;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        palette,
        setTheme,
        setPalette,
        toggleTheme,
        bgClass,
        cardBgClass,
        textClass,
        borderClass,
        primaryBtnClass,
        badgeClass,
        currentPaletteConfig: config,
        typography,
        jameelFontReady,
        updateTypography,
        resetTypography,
        syncPortalDefaultMinFontSize,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
