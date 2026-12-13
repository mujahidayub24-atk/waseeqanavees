import React, { useState } from 'react';
import { User, PortalSettings } from '../types';
import { isAdminAccount, getEffectiveAdminRole, StorageService, OWNER_ACCOUNT_IDS, OwnerAccountSlot } from '../services/storage';
import { PortalView, getDashboardViewForUser } from '../services/portalRouting';
import { useTheme, ThemePalette, PALETTES } from '../context/ThemeContext';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Globe,
  LogIn,
  LogOut,
  Shield,
  UserCheck,
  ChevronDown,
  Sun,
  Moon,
  Palette,
  Check,
  Bell,
  ExternalLink,
  LayoutDashboard,
  Receipt,
  ArrowLeft,
  ArrowRight,
  Printer,
  QrCode,
  Type,
} from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  settings: PortalSettings;
  currentView: PortalView;
  onNavigate: (view: PortalView) => void;
  canGoBack?: boolean;
  onBack?: () => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onLogout: () => void;
  lang: 'ur' | 'en';
  onToggleLang: () => void;
  unreadNotificationCount?: number;
  onOpenNotifications?: () => void;
  onOpenNormalTransactions?: () => void;
  onOpenMyProfilePrint?: () => void;
  onOpenQuickContact?: () => void;
  ownerWorkspaceUnlocked?: boolean;
  onSwitchOwnerRole?: (slot: OwnerAccountSlot) => void;
  onOpenTypographySettings?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  settings,
  currentView,
  onNavigate,
  canGoBack = false,
  onBack,
  onOpenLogin,
  onOpenRegister,
  onLogout,
  lang,
  onToggleLang,
  unreadNotificationCount = 0,
  onOpenNotifications,
  onOpenNormalTransactions,
  onOpenMyProfilePrint,
  onOpenQuickContact,
  ownerWorkspaceUnlocked = false,
  onSwitchOwnerRole,
  onOpenTypographySettings,
}) => {
  const isUrdu = lang === 'ur';
  const dashboardTargetView = getDashboardViewForUser(currentUser);
  const isDashboardActive =
    currentView === 'admin' || currentView === 'vendor' || currentView === 'workspace';

  const { theme, toggleTheme, palette, setPalette, currentPaletteConfig } = useTheme();
  const [paletteMenuOpen, setPaletteMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const isAdmin = isAdminAccount(currentUser);
  const isActiveVendor = Boolean(currentUser && currentUser.role === 'vendor' && currentUser.status === 'active');

  const handleScrollToSection = (id: string) => {
    if (currentView !== 'home') {
      onNavigate('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 shadow-2xs no-print">
      <div className="max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2 lg:gap-3 w-full">
        {/* ZONE 1: Unified Brand Logo Lockup + Persistent Step-Back Control */}
        <div className="flex items-center gap-2 shrink-0 h-10 min-w-0">
          {canGoBack && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-2 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 transition-colors shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
              title={isUrdu ? 'پچھلے صفحے یا کیٹیگری پر واپس جائیں' : 'Go Back to Previous Page or Category'}
            >
              {isUrdu ? (
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{isUrdu ? 'واپس' : 'Back'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center p-0 m-0 h-10 text-start group leading-none shrink-0"
          >
            <BrandLogo variant="compact" isUrdu={isUrdu} />
          </button>
        </div>

        {/* ZONE 2: Unified Portal Navigation (Identical across all users and views) */}
        <nav className="hidden xl:flex items-center gap-3.5 2xl:gap-5 text-xs font-semibold text-slate-700 dark:text-slate-200 h-16 min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`h-16 inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              currentView === 'home'
                ? 'border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-400 font-bold'
                : 'border-transparent hover:text-emerald-700 dark:hover:text-emerald-400'
            }`}
          >
            {isUrdu ? 'مرکزی صفحہ' : 'Home'}
          </button>

          <button
            type="button"
            onClick={() => handleScrollToSection('revenue-portal-hub')}
            className="h-16 inline-flex items-center border-b-2 border-transparent hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            {isUrdu ? 'خدمات و کیٹیگریز' : 'Services'}
          </button>

          <button
            type="button"
            onClick={() => handleScrollToSection('packages')}
            className="h-16 inline-flex items-center border-b-2 border-transparent hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            {isUrdu ? 'پیکجز' : 'Packages'}
          </button>

          <button
            type="button"
            onClick={() => handleScrollToSection('about')}
            className="h-16 inline-flex items-center border-b-2 border-transparent hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            {isUrdu ? 'رابطہ' : 'Contact'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('qr-print')}
            className={`h-16 inline-flex items-center gap-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'qr-print'
                ? 'border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-400 font-bold'
                : 'border-transparent hover:text-emerald-700 dark:hover:text-emerald-400'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <span>{isUrdu ? 'کیو آر پرنٹنگ' : 'QR Printing'}</span>
          </button>
        </nav>

        {/* ZONE 3: Unified Utilities & Session Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 min-w-0">
          {/* Mobile & Tablet QR Printing Quick Link */}
          <button
            type="button"
            onClick={() => onNavigate('qr-print')}
            className={`xl:hidden px-2 h-8 text-xs font-bold rounded-lg border inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              currentView === 'qr-print'
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
            }`}
            title={isUrdu ? 'کیو آر پرنٹنگ اور اسمارٹ اسکینر' : 'QR Printing & Smart Scanner'}
          >
            <QrCode className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden md:inline">{isUrdu ? 'QR پرنٹنگ' : 'QR Print'}</span>
          </button>

          {/* PWA Install Prompt Button */}
          <PWAInstallButton lang={lang} />

          {/* Language Switcher */}
          <button
            type="button"
            onClick={onToggleLang}
            className="px-2 h-8 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
            title="Toggle Urdu / English Language"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span>{isUrdu ? 'English' : 'اردو'}</span>
          </button>

          {/* Global Typography / Font Settings */}
          {onOpenTypographySettings && (
            <button
              type="button"
              onClick={() => {
                setPaletteMenuOpen(false);
                setUserMenuOpen(false);
                onOpenTypographySettings();
              }}
              className="w-8 2xl:w-auto 2xl:px-2 h-8 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={isUrdu ? 'فونٹ اور سائز کی سیٹنگز (Global Typography)' : 'Font & Typography Settings'}
              aria-label={isUrdu ? 'فونٹ سیٹنگز' : 'Typography Settings'}
            >
              <Type className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="hidden 2xl:inline">{isUrdu ? 'فونٹ' : 'Font'}</span>
            </button>
          )}

          {/* Theme Palette Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setPaletteMenuOpen(!paletteMenuOpen);
                setUserMenuOpen(false);
              }}
              className="px-2 h-8 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center gap-1 transition-colors shrink-0"
              title={isUrdu ? 'رنگ اور تھیم منتخب کریں' : 'Choose Color Theme'}
              aria-label="Theme Palette"
            >
              <Palette className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <div className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${currentPaletteConfig.colorSwatch} shrink-0`} />
            </button>

            {paletteMenuOpen && (
              <div
                className="absolute end-0 top-full mt-2 w-60 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 text-xs"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-2.5 py-1 text-[11px] font-bold text-slate-500 uppercase tracking-wider font-mono border-b border-slate-100 dark:border-slate-800 mb-1">
                  {isUrdu ? 'رنگ اور تھیمز' : 'Theme Palettes'}
                </div>
                {(Object.keys(PALETTES) as ThemePalette[]).map((key) => {
                  const p = PALETTES[key];
                  const isSelected = palette === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setPalette(key);
                        setPaletteMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-start transition-colors ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 font-bold'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-full bg-gradient-to-r ${p.colorSwatch} shadow-xs ring-1 ring-black/10`} />
                        <div className="flex flex-col">
                          <span className="font-semibold text-xs leading-tight">{p.nameUr}</span>
                          <span className="text-[10px] text-slate-500 leading-tight">{p.nameEn}</span>
                        </div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Theme Mode Toggle (Light / Dark) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-8 h-8 text-xs font-semibold rounded-lg bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 inline-flex items-center justify-center transition-colors shrink-0"
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-slate-700" />
            )}
          </button>

          {/* Notification / Announcement Bell */}
          <button
            type="button"
            onClick={() => {
              if (currentUser && onOpenNotifications) {
                onOpenNotifications();
              } else {
                handleScrollToSection('announcements-bar');
              }
            }}
            aria-label={isUrdu ? 'اطلاعات و اعلانات' : 'Notifications & Announcements'}
            className="relative w-8 h-8 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 inline-flex items-center justify-center transition-colors shrink-0"
          >
            <Bell className="w-3.5 h-3.5" />
            {currentUser ? (
              unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                </span>
              )
            ) : (
              settings.announcement_active && (
                <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  1
                </span>
              )
            )}
          </button>

          {/* Auth / Workspace Profile Controls (Strictly scoped by role) */}
          {!currentUser ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-2.5 sm:px-3 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{isUrdu ? 'لاگ اِن' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenRegister}
                className="px-3 sm:px-3.5 h-8 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center transition-colors shadow-xs whitespace-nowrap shrink-0"
              >
                <span>{isUrdu ? 'رجسٹریشن' : 'Register'}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Unified Dashboard Button (Identical placement, colors & typography across all 3 user types) */}
              <button
                type="button"
                onClick={() => onNavigate(isDashboardActive ? 'home' : dashboardTargetView)}
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 h-8 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  isDashboardActive
                    ? 'bg-emerald-900 text-white ring-1 ring-emerald-400/50'
                    : 'bg-emerald-700 hover:bg-emerald-600 text-white'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isDashboardActive
                    ? isUrdu
                      ? 'مرکزی صفحہ'
                      : 'Main Portal'
                    : isUrdu
                    ? 'ڈیش بورڈ'
                    : 'Dashboard'}
                </span>
              </button>

              {/* Signed-In Account Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserMenuOpen(!userMenuOpen);
                    setPaletteMenuOpen(false);
                  }}
                  className="px-2.5 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  title={currentUser.full_name.replace(/\s*\(vendor chamber\)\s*/gi, '').trim()}
                >
                  {isAdmin ? (
                    <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  )}
                  <span className="whitespace-nowrap max-w-[130px] truncate sm:max-w-none">
                    {currentUser.full_name.replace(/\s*\(vendor chamber\)\s*/gi, '').trim()}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" />
                </button>

                {userMenuOpen && (
                  <div
                    className="absolute end-0 top-full mt-2 w-60 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-2.5 py-2 border-b border-slate-100 dark:border-slate-800 mb-1.5">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {currentUser.full_name.replace(/\s*\(vendor chamber\)\s*/gi, '').trim()}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                        {isAdmin
                          ? getEffectiveAdminRole(currentUser).replace('_', ' ').toUpperCase()
                          : currentUser.role === 'vendor'
                          ? `${currentUser.vendor_code || 'VENDOR'} · ${currentUser.status.toUpperCase()}`
                          : isUrdu
                          ? 'نارمل یوزر · پورٹل اکاؤنٹ'
                          : 'NORMAL USER · ACCOUNT'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate(dashboardTargetView);
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-start hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{isUrdu ? 'میرا ڈیش بورڈ کھولیں' : 'Open Dashboard'}</span>
                    </button>

                    {currentUser.role === 'normal' &&
                      onOpenNormalTransactions &&
                      StorageService.getRoleAccessSettings().users.allow_saved_transactions && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenNormalTransactions();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-start hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{isUrdu ? 'میری ٹرانزیکشنز و پرنٹس' : 'My Transactions & Prints'}</span>
                      </button>
                    )}

                    {onOpenMyProfilePrint && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenMyProfilePrint();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-start hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold transition-colors"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{isUrdu ? 'میری رجسٹریشن پروفائل (پرنٹ)' : 'My Profile (Print / Save)'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onNavigate('home');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-start hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{isUrdu ? 'پبلک مین پورٹل' : 'Public Main Portal'}</span>
                    </button>

                    {onOpenNotifications && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenNotifications();
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-start hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <Bell className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span>{isUrdu ? 'اطلاعات' : 'Notifications'}</span>
                        </span>
                        {unreadNotificationCount > 0 && (
                          <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 tabular-nums">
                            {unreadNotificationCount}
                          </span>
                        )}
                      </button>
                    )}

                    {(ownerWorkspaceUnlocked || currentUser.id === OWNER_ACCOUNT_IDS.admin) && onSwitchOwnerRole && (
                      <div className="mt-1.5 pt-1.5 border-t border-slate-100 dark:border-slate-800 space-y-1">
                        <div className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold">
                          {isUrdu ? 'مالک کے 3 پورٹل آئی ڈیز سوئچ کریں' : 'Owner 3-ID Switcher'}
                        </div>
                        {(
                          [
                            {
                              slot: 'admin' as OwnerAccountSlot,
                              id: OWNER_ACCOUNT_IDS.admin,
                              en: 'Super Admin ID',
                              ur: 'سپر ایڈمن آئی ڈی',
                            },
                            {
                              slot: 'vendor' as OwnerAccountSlot,
                              id: OWNER_ACCOUNT_IDS.vendor,
                              en: 'Vendor ID (V001)',
                              ur: 'وینڈر آئی ڈی (V001)',
                            },
                            {
                              slot: 'user' as OwnerAccountSlot,
                              id: OWNER_ACCOUNT_IDS.user,
                              en: 'Normal User ID',
                              ur: 'نارمل یوزر آئی ڈی',
                            },
                          ] as const
                        ).map((item) => {
                          const isActiveSlot = currentUser.id === item.id;
                          return (
                            <button
                              key={item.slot}
                              type="button"
                              onClick={() => {
                                onSwitchOwnerRole(item.slot);
                                setUserMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-start text-[11px] font-semibold transition-colors ${
                                isActiveSlot
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                                  : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span>{isUrdu ? item.ur : item.en}</span>
                              {isActiveSlot && <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1.5 pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onLogout();
                          setUserMenuOpen(false);
                        }}
                        className="w-full px-2.5 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-700 dark:text-rose-300 font-semibold flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>{isUrdu ? 'لاگ آؤٹ' : 'Sign Out'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
