import React, { useEffect, useMemo, useState } from 'react';
import { NormalUserTransaction, Package, PortalSettings, User } from '../types';
import { StorageService, formatPricePkr } from '../services/storage';
import { authorizedFetch } from '../services/apiAuth';
import { UnifiedDashboardShell, type UnifiedNavGroup } from './UnifiedDashboardShell';
import { PackageBookingModal } from './PackageBookingModal';
import { UserProfilePrintModal } from './UserProfilePrintModal';
import { PublicTemplateStudioModal } from './PublicTemplateStudioModal';
import { renderCategoryIcon } from '../utils/categoryIcons';
import {
  LayoutDashboard,
  FileText,
  Receipt,
  Package as PackageIcon,
  Printer,
  Calculator,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Sparkles,
  Search,
  BookOpen,
  Check,
  Lock,
  Award,
  ShieldCheck,
  MessageCircle,
  X,
} from 'lucide-react';

export type NormalWorkspaceSection = 'overview' | 'transactions' | 'packages' | 'profile';

interface PackageBookingRecord {
  id: string;
  packageId: string;
  packageName: string;
  pricePkr: number;
  durationDays: number;
  maxDocuments: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

interface NormalUserWorkspaceProps {
  currentUser: User;
  settings: PortalSettings;
  packages: Package[];
  lang: 'ur' | 'en';
  onBack?: () => void;
  registerBackHandler?: (handler: (() => boolean) | null, canStepBack?: boolean) => void;
  onExitToHome: () => void;
  onOpenTransactionsModal: () => void;
  onOpenCalculator: () => void;
  onOpenSurveyCalculator: () => void;
  onOpenResumeBuilder: () => void;
  onChanged: () => void;
  initialSection?: NormalWorkspaceSection;
  initialPackageToBook?: Package | null;
}

export const NormalUserWorkspace: React.FC<NormalUserWorkspaceProps> = ({
  currentUser,
  settings,
  packages,
  lang,
  onBack,
  registerBackHandler,
  onExitToHome,
  onOpenTransactionsModal,
  onOpenCalculator,
  onOpenSurveyCalculator,
  onOpenResumeBuilder,
  onChanged,
  initialSection = 'overview',
  initialPackageToBook = null,
}) => {
  const isUrdu = lang === 'ur';
  const [activeSection, setActiveSectionInternal] = useState<NormalWorkspaceSection>(initialSection);
  const [sectionHistory, setSectionHistory] = useState<NormalWorkspaceSection[]>([]);
  const setActiveSection = React.useCallback((next: NormalWorkspaceSection) => {
    setActiveSectionInternal((prev) => {
      if (prev !== next) {
        setSectionHistory((stack) => [...stack.slice(-20), prev]);
      }
      return next;
    });
  }, []);

  const stepBackInternal = React.useCallback((): boolean => {
    if (sectionHistory.length > 0) {
      const prev = sectionHistory[sectionHistory.length - 1];
      setSectionHistory((stack) => stack.slice(0, -1));
      setActiveSectionInternal(prev);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    if (activeSection !== 'overview') {
      setActiveSectionInternal('overview');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    return false;
  }, [sectionHistory, activeSection]);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(stepBackInternal, sectionHistory.length > 0 || activeSection !== 'overview');
    return () => registerBackHandler(null, false);
  }, [registerBackHandler, stepBackInternal, sectionHistory.length, activeSection]);
  const [profilePrintOpen, setProfilePrintOpen] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(Boolean(initialPackageToBook));
  const [selectedPkg, setSelectedPkg] = useState<Package | null>(initialPackageToBook);
  const [bookings, setBookings] = useState<PackageBookingRecord[]>([]);
  const [overviewSearch, setOverviewSearch] = useState('');
  const [studioOpen, setStudioOpen] = useState(false);
  const [selectedReceiptTx, setSelectedReceiptTx] = useState<NormalUserTransaction | null>(null);
  const [studioTarget, setStudioTarget] = useState<{
    categoryId?: string | null;
    subcategoryId?: string | null;
    templateId?: string | null;
  }>({});

  const buildSupportWhatsAppHref = (message: string) => {
    const raw = (settings.contact_whatsapp || settings.contact_phone || '').replace(/[^\d]/g, '');
    const normalized = raw
      ? raw.startsWith('0')
        ? `92${raw.slice(1)}`
        : raw.startsWith('92')
        ? raw
        : `92${raw}`
      : '';
    return normalized
      ? `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
  };

  const userPerms = StorageService.getRoleAccessSettings().users;
  const billingCfg = StorageService.getNormalUserBillingSettings();
  const txList = StorageService.getNormalUserTransactions(currentUser.id);
  const paidCount = txList.filter((t) => t.payment_status === 'Paid').length;
  const pendingCount = txList.filter((t) => t.payment_status !== 'Paid').length;
  const totalSpent = txList
    .filter((t) => t.payment_status === 'Paid')
    .reduce((sum, t) => sum + (t.amount_pkr || 0), 0);

  const unlockPercent = txList.length > 0 ? Math.min(100, Math.round((paidCount / txList.length) * 100)) : 100;

  const [catalogTick, setCatalogTick] = useState(0);

  useEffect(() => {
    const onCatUpdate = () => setCatalogTick((t) => t + 1);
    window.addEventListener('mae:categories-updated', onCatUpdate);
    return () => window.removeEventListener('mae:categories-updated', onCatUpdate);
  }, []);

  const visibleCategories = useMemo(
    () => StorageService.getVisibleCategoriesForViewer(currentUser),
    [currentUser, catalogTick]
  );
  const visibleTemplates = useMemo(
    () => StorageService.getVisibleTemplatesForViewer(currentUser),
    [currentUser, catalogTick]
  );

  const overviewTemplateMatches = useMemo(() => {
    const q = overviewSearch.trim().toLowerCase();
    if (!q) return [];
    return visibleTemplates.filter((tpl) => {
      const cat = visibleCategories.find((c) => c.id === tpl.category_id);
      return (
        tpl.title.toLowerCase().includes(q) ||
        (tpl.title_ur || '').toLowerCase().includes(q) ||
        (tpl.description || '').toLowerCase().includes(q) ||
        (cat?.name || '').toLowerCase().includes(q) ||
        (cat?.name_ur || '').toLowerCase().includes(q)
      );
    });
  }, [overviewSearch, visibleTemplates, visibleCategories]);

  const loadBookings = () => {
    authorizedFetch('/api/packages/bookings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.bookings)) {
          setBookings(data.bookings);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadBookings();
  }, [currentUser.id]);

  useEffect(() => {
    if (initialPackageToBook) {
      setSelectedPkg(initialPackageToBook);
      setActiveSection('packages');
      setBookingModalOpen(true);
    }
  }, [initialPackageToBook]);

  const openDraftStudio = (target?: {
    categoryId?: string | null;
    subcategoryId?: string | null;
    templateId?: string | null;
  }) => {
    setStudioTarget(target || {});
    setStudioOpen(true);
  };

  const navItems: Array<{
    key: NormalWorkspaceSection;
    labelEn: string;
    labelUr: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    locked?: boolean;
  }> = [
    { key: 'overview', labelEn: 'Dashboard', labelUr: 'ڈیش بورڈ', icon: LayoutDashboard },
    {
      key: 'transactions',
      labelEn: 'Transactions & Prints',
      labelUr: 'ٹرانزیکشنز و پرنٹس',
      icon: Receipt,
      badge: txList.length || undefined,
      locked: !userPerms.allow_saved_transactions,
    },
    {
      key: 'packages',
      labelEn: 'Package Services',
      labelUr: 'پیکج سروسز',
      icon: PackageIcon,
      badge: bookings.length || undefined,
    },
    {
      key: 'profile',
      labelEn: 'Profile & Affidavit',
      labelUr: 'پروفائل و حلف نامہ',
      icon: Printer,
    },
  ];

  const currentMeta = navItems.find((s) => s.key === activeSection) || navItems[0];

  const userNavGroups: UnifiedNavGroup[] = [
    {
      id: 'account',
      labelEn: 'Account Workspace',
      labelUr: 'صارف ورک اسپیس',
      items: navItems,
    },
  ];

  const userSidebarFooterExtra = (
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={onOpenCalculator}
        className="w-full px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
      >
        <Calculator className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
        <span className="truncate">{isUrdu ? 'اسٹامپ ڈیوٹی کیلکولیٹر' : 'Stamp Duty Calculator'}</span>
        {!userPerms.allow_calculators && <Lock className="w-3 h-3 text-rose-500 shrink-0" />}
      </button>
      <button
        type="button"
        onClick={onOpenResumeBuilder}
        className="w-full px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-amber-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
      >
        <Award className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <span className="truncate">{isUrdu ? 'سی وی میکر' : 'Resume Builder'}</span>
        {!userPerms.allow_resume_builder && <Lock className="w-3 h-3 text-rose-500 shrink-0" />}
      </button>
    </div>
  );

  return (
    <>
      <UnifiedDashboardShell
        currentUser={currentUser}
        lang={lang}
        bannerId="user-banner-root"
        roleType="USER"
        headline={
          isUrdu
            ? `ڈیش بورڈ ورک اسپیس — ${currentMeta.labelUr}`
            : `Dashboard Workspace — ${currentMeta.labelEn}`
        }
        badgeText={isUrdu ? 'تصدیق شدہ صارف سیشن' : 'Authenticated Account Session'}
        description={
          isUrdu
            ? `${currentUser.full_name} · تصدیق شدہ اکاؤنٹ — قانونی دستاویزات، پرنٹ بلنگ، ٹیکس کیلکولیٹر اور پیکج سروسز کا مربوط پورٹل ورک اسپیس۔`
            : `${currentUser.full_name} · Verified Account — Complete workspace for legal document drafting, print billing, calculators, and package services.`
        }
        sealTag={currentUser.city || currentUser.district || 'VERIFIED ACCOUNT'}
        bannerActions={
          <>
            <button
              type="button"
              onClick={() => openDraftStudio()}
              className="px-3.5 h-9 rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'ٹیمپلیٹ تلاش' : 'Search Templates'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenTransactionsModal}
              className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Receipt className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'میری ٹرانزیکشنز و پرنٹس' : 'My Prints & Billing'}</span>
            </button>
            {(onBack || sectionHistory.length > 0 || activeSection !== 'overview') && (
              <button
                type="button"
                onClick={() => {
                  if (!stepBackInternal() && onBack) {
                    onBack();
                  }
                }}
                className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isUrdu ? <ArrowRight className="w-3.5 h-3.5 shrink-0" /> : <ArrowLeft className="w-3.5 h-3.5 shrink-0" />}
                <span>{isUrdu ? 'واپس' : 'Back'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitToHome}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-200/35 text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <span>{isUrdu ? 'مرکزی صفحہ' : 'Public Portal'}</span>
            </button>
          </>
        }
        navGroups={userNavGroups}
        activeKey={activeSection}
        onSelectKey={(k) => setActiveSection(k as NormalWorkspaceSection)}
        sidebarFooterExtra={userSidebarFooterExtra}
        onExitToHome={onExitToHome}
        exitLabelEn="Public Portal"
        exitLabelUr="مرکزی صفحہ"
      >
        {activeSection === 'overview' && (
          <div className="space-y-6">
            {/* Direct Template Quick Search Bar (Matches Admin & Vendor Identically) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs space-y-3">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif truncate">
                      {isUrdu ? 'ڈائریکٹ ڈرافٹ / ٹیمپلیٹ تلاش' : 'Direct Draft / Template Search'}
                    </h3>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      ({visibleTemplates.length})
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {isUrdu
                      ? 'کوئی بھی قانونی ڈرافٹ یا ٹیمپلیٹ نام، اردو عنوان یا کیٹیگری لکھ کر براہ راست مسودہ شروع کریں۔'
                      : 'Type any draft or template title, Urdu name, category, or keyword to jump straight into drafting.'}
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto md:min-w-[380px] lg:min-w-[440px]">
                  <div className="relative flex-1">
                    <Search
                      className={`w-4 h-4 text-emerald-700 dark:text-emerald-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                        isUrdu ? 'right-3' : 'left-3'
                      }`}
                    />
                    <input
                      type="text"
                      value={overviewSearch}
                      onChange={(e) => setOverviewSearch(e.target.value)}
                      placeholder={
                        isUrdu
                          ? 'ڈرافٹ یا ٹیمپلیٹ تلاش کریں (مثلاً: بیع نامہ، کرایہ، اقرار نامہ)...'
                          : 'Search drafts or templates directly (e.g. Sale Deed, Rent, Affidavit)...'
                      }
                      aria-label={isUrdu ? 'ڈائریکٹ ڈرافٹ و ٹیمپلیٹ تلاش' : 'Direct draft and template search'}
                      className={`w-full h-10 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-emerald-400 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none ${
                        isUrdu ? 'pr-9 pl-8' : 'pl-9 pr-8'
                      }`}
                    />
                    {overviewSearch && (
                      <button
                        type="button"
                        onClick={() => setOverviewSearch('')}
                        className={`absolute top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white ${
                          isUrdu ? 'left-2' : 'right-2'
                        }`}
                        title={isUrdu ? 'صاف کریں' : 'Clear search'}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openDraftStudio()}
                    className="h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{isUrdu ? 'مکمل لائبریری' : 'Browse All'}</span>
                  </button>
                </div>
              </div>

              {overviewSearch.trim() && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      {isUrdu
                        ? `${overviewTemplateMatches.length} ٹیمپلیٹس ملے`
                        : `${overviewTemplateMatches.length} template(s) found`}
                    </span>
                    {overviewTemplateMatches.length > 8 && (
                      <button
                        type="button"
                        onClick={() => openDraftStudio()}
                        className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                      >
                        {isUrdu ? 'تمام نتائج لائبریری میں دیکھیں' : 'View all in library'}
                      </button>
                    )}
                  </div>

                  {overviewTemplateMatches.length === 0 ? (
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                      {isUrdu
                        ? 'اس تلاش کے مطابق کوئی ٹیمپلیٹ نہیں ملا۔'
                        : 'No templates match this search.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {overviewTemplateMatches.slice(0, 8).map((tpl) => {
                        const cat = visibleCategories.find((c) => c.id === tpl.category_id);
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() =>
                              openDraftStudio({
                                categoryId: tpl.category_id,
                                subcategoryId: '',
                                templateId: tpl.id,
                              })
                            }
                            className="text-start p-3 rounded-xl bg-slate-50/90 hover:bg-emerald-50/70 dark:bg-slate-950/60 dark:hover:bg-emerald-950/30 border border-slate-200 hover:border-emerald-400 dark:border-slate-800 dark:hover:border-emerald-600 transition-colors flex items-center justify-between gap-3 group"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {isUrdu ? tpl.title_ur || tpl.title : tpl.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {cat ? (isUrdu ? cat.name_ur || cat.name : cat.name) : ''}
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-emerald-700 group-hover:bg-emerald-800 dark:bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                              <span>{isUrdu ? 'مسودہ کھولیں' : 'Draft'}</span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Asymmetric 12-Col Account Spotlight + Capabilities Matrix (Matches Admin & Vendor Identically) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left 7 cols: Account Identity, Print Meter & Primary CTAs */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-white via-emerald-50/45 to-amber-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs flex flex-col justify-between gap-5">
                <div className="space-y-2.5">
                  <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono">
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wide">
                      {isUrdu ? 'صارف اکاؤنٹ ورک اسپیس' : 'User Account Workspace'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                    <span className="text-amber-700 dark:text-amber-300 font-semibold">
                      {currentUser.city || currentUser.district || 'STANDARD ACCOUNT'}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      {isUrdu ? 'فعال اکاؤنٹ' : 'Active Standing'}
                    </span>
                  </div>

                  <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 dark:text-white font-serif leading-tight">
                    {currentUser.full_name}
                  </h2>

                  <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                    {isUrdu
                      ? 'قانونی دستاویزات، فی پرنٹ ٹرانزیکشنز، اسٹامپ ڈیوٹی و اراضی کیلکولیٹر اور پیکج سروسز کا مربوط صارف ڈیش بورڈ۔'
                      : 'Prepare bilingual deeds, manage per-transaction prints, calculate stamp duty & land area, or upgrade via package services.'}
                  </p>
                </div>

                {/* Print & Transaction Standing Meter */}
                <div className="p-4 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {isUrdu ? 'محفوظ دستاویزات و اَن لاک پرنٹس' : 'Saved Drafts & Unlocked Prints'}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {paidCount} / {txList.length}{' '}
                      <span className="text-emerald-700 dark:text-emerald-400">({unlockPercent}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full transition-all duration-500 rounded-full bg-emerald-600"
                      style={{ width: `${unlockPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    <span>
                      {isUrdu ? 'فی پرنٹ فیس:' : 'Per Print Fee:'} {formatPricePkr(billingCfg.per_transaction_fee_pkr)}
                    </span>
                    <span>
                      {pendingCount} {isUrdu ? 'زیرِ التواء ادائیگیاں' : 'pending payments'}
                    </span>
                  </div>
                </div>

                {/* Primary Action Row */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openDraftStudio()}
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-xs transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>{isUrdu ? 'نیا قانونی مسودہ شروع کریں' : 'Start New Legal Draft'}</span>
                    {isUrdu ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('transactions')}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Receipt className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isUrdu ? 'ٹرانزیکشنز و پرنٹس' : 'Prints & Billing'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenCalculator}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-sky-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-sky-300 border border-slate-300 dark:border-sky-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>{isUrdu ? 'اسٹامپ ڈیوٹی کیلکولیٹر' : 'Stamp Duty Calc'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenSurveyCalculator}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-emerald-300 border border-slate-300 dark:border-emerald-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{isUrdu ? 'اراضی کیلکولیٹر' : 'Land Survey Calc'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveSection('packages')}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 border border-slate-300 dark:border-amber-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <PackageIcon className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isUrdu ? 'پیکج سروسز' : 'Package Services'}</span>
                  </button>
                </div>
              </div>

              {/* Right 5 cols: Account Tier & Capabilities Matrix */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono uppercase text-slate-400 dark:text-slate-500 font-semibold">
                      {isUrdu ? 'فعال اکاؤنٹ پلان' : 'Active Account Plan'}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif truncate mt-0.5">
                      {bookings.length > 0
                        ? bookings[0].packageName
                        : isUrdu
                        ? 'اسٹینڈرڈ صارف رسائی'
                        : 'Standard User Plan'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveSection('packages')}
                    className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    {isUrdu ? 'اپ گریڈ / پیکجز' : 'Packages'}
                  </button>
                </div>

                {/* 2x2 Capability Matrix */}
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: isUrdu ? 'قانونی ڈرافٹس' : 'Legal Drafts', ok: userPerms.allow_draft_templates },
                    { label: isUrdu ? 'محفوظ پرنٹس' : 'Saved Prints', ok: userPerms.allow_saved_transactions },
                    { label: isUrdu ? 'ٹیکس کیلکولیٹر' : 'Calculators', ok: userPerms.allow_calculators },
                    { label: isUrdu ? 'سی وی میکر' : 'Resume Builder', ok: userPerms.allow_resume_builder },
                  ].map((cap) => (
                    <div
                      key={cap.label}
                      className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
                        cap.ok
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200/80 dark:border-emerald-800/70 text-slate-800 dark:text-slate-200'
                          : 'bg-slate-50 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          cap.ok
                            ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200/70 dark:bg-slate-800 text-slate-400'
                        }`}
                      >
                        {cap.ok ? <Check className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
                      </div>
                      <span className="font-semibold truncate">{cap.label}</span>
                    </div>
                  ))}
                </div>

                {/* Metadata Footer Strip */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-400 dark:text-slate-500">
                      {isUrdu ? 'کل ادا شدہ رقم' : 'Total Spent'}
                    </div>
                    <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                      {formatPricePkr(totalSpent)}
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-[11px] text-slate-400 dark:text-slate-500">
                      {isUrdu ? 'پیکج درخواستیں' : 'Package Requests'}
                    </div>
                    <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5 flex items-center justify-end gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{bookings.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column KPI Metric Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'فی پرنٹ فیس' : 'Per Print Fee'}
                </div>
                <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1 font-mono tabular-nums">
                  {formatPricePkr(billingCfg.per_transaction_fee_pkr)}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'اَن لاک پرنٹس' : 'Unlocked Prints'}
                </div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1 font-mono tabular-nums">
                  {paidCount}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'زیرِ التواء پرنٹس' : 'Pending Prints'}
                </div>
                <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400 mt-1 font-mono tabular-nums">
                  {pendingCount}
                </div>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'دستیاب زمرہ جات' : 'Available Categories'}
                </div>
                <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1 font-mono tabular-nums">
                  {visibleCategories.length}
                </div>
              </div>
            </div>

            {/* Category Quick Directory (Matches Vendor Overview Directory Rhythm) */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif">
                    {isUrdu ? 'دستاویزات و قانونی زمرہ جات' : 'Legal Document Categories & Quick Tools'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isUrdu
                      ? 'کسی بھی زمرہ پر کلک کر کے فوری معاہدہ یا حلف نامہ تیار کریں۔'
                      : 'Click any document category below to open templates and start drafting.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openDraftStudio()}
                  className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                >
                  {isUrdu ? 'مکمل ڈرافٹ لائبریری' : 'Open Full Library'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {visibleCategories.map((cat) => {
                  const catTemplatesCount = visibleTemplates.filter((t) => t.category_id === cat.id).length;
                  const isCalculatorCat = cat.id === 'cat-calculators' && catTemplatesCount === 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        isCalculatorCat ? onOpenCalculator() : openDraftStudio({ categoryId: cat.id })
                      }
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500 bg-slate-50 dark:bg-slate-950/60 text-start transition-colors flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          {renderCategoryIcon(cat.icon, 'w-5 h-5')}
                        </div>
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-slate-900 dark:text-white truncate">
                            {isUrdu ? cat.name_ur || cat.name : cat.name}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                            {isCalculatorCat
                              ? isUrdu
                                ? 'ٹیکس و رقبہ کیلکولیٹرز'
                                : 'Tax & Area Calculators'
                              : `${catTemplatesCount} ${isUrdu ? 'فائلیں / ٹیمپلیٹس' : 'Files / Templates'}`}
                          </div>
                        </div>
                      </div>
                      {isUrdu ? (
                        <ArrowLeft className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 shrink-0" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'transactions' && (
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'محفوظ دستاویزات و فی پرنٹ ٹرانزیکشنز' : 'Saved Drafts & Per-Transaction Prints'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? `کل ادا شدہ رقم: ${formatPricePkr(totalSpent)}`
                    : `Total Paid: ${formatPricePkr(totalSpent)}`}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenTransactionsModal}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'ادائیگی و پرنٹ مینیجر کھولیں' : 'Open Print Billing Manager'}</span>
              </button>
            </div>

            {txList.length === 0 ? (
              <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? 'ابھی تک کوئی دستاویز ٹرانزیکشن محفوظ نہیں ہے۔ ڈیش بورڈ سے کوئی بھی دستاویز بنا کر پرنٹ کے لیے محفوظ کریں۔'
                  : 'No saved transactions yet. Draft any deed from the workspace to manage and print it here.'}
              </div>
            ) : (
              <div className="space-y-2.5">
                {txList.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">
                        {isUrdu ? tx.template_title_ur || tx.template_title : tx.template_title}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {tx.transaction_number} · {new Date(tx.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                        {formatPricePkr(tx.amount_pkr)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-bold text-[11px] ${
                          tx.payment_status === 'Paid'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {tx.payment_status === 'Paid' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {tx.payment_status === 'Paid'
                            ? isUrdu
                              ? 'ادا شدہ'
                              : 'Paid'
                            : isUrdu
                            ? 'زیرِ التواء'
                            : 'Pending'}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptTx(tx)}
                        className="px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-800 dark:text-slate-200 font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'رسید' : 'Receipt'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeSection === 'packages' && (
          <div className="space-y-5">
            <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'پیکج سروسز اور اپ گریڈ' : 'Available Portal Packages'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? 'اپنے اکاؤنٹ پر ماہانہ یا سالانہ کوٹہ حاصل کرنے کے لیے کسی بھی پیکج کی درخواست دیں۔'
                    : 'Request activation or upgrade on any subscription plan for your authenticated account.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {packages
                  .filter((p) => p.is_active)
                  .map((pkg) => (
                    <div
                      key={pkg.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900 dark:text-white">
                          {isUrdu ? pkg.name_ur : pkg.name}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                          {isUrdu ? pkg.description_ur : pkg.description}
                        </p>
                        <div className="mt-3 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 font-mono">
                          {pkg.price_pkr}
                        </div>
                        <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                          {pkg.max_documents} Docs · {pkg.duration_days} {isUrdu ? 'دن' : 'Days'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPkg(pkg);
                          setBookingModalOpen(true);
                        }}
                        className="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                      >
                        {isUrdu ? 'پیکج حاصل کریں' : 'Select Package'}
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {bookings.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'آپ کی جمع شدہ پیکج درخواستیں' : 'Your Submitted Package Requests'}
                </h4>
                <div className="space-y-2">
                  {bookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{b.packageName}</div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {b.id} · {b.paymentMethod} · {new Date(b.createdAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {formatPricePkr(b.pricePkr)}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold uppercase">
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeSection === 'profile' && (
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'رجسٹریشن پروفائل اور حلف نامہ' : 'Registration Profile & Sworn Affidavit'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? 'اپنے اکاؤنٹ کا مکمل پروفائل اور منسلک حلف نامہ پرنٹ یا پی ڈی ایف میں محفوظ کریں۔'
                    : 'View and print/save your complete registration profile and attached affidavit.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfilePrintOpen(true)}
                className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'پروفائل پرنٹ / محفوظ کریں' : 'Print / Save Profile'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500">{isUrdu ? 'نام' : 'Full Name'}</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5">{currentUser.full_name}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500">{isUrdu ? 'ای میل' : 'Email'}</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5 font-mono">{currentUser.email}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] text-slate-500">{isUrdu ? 'شناختی کارڈ / فون' : 'CNIC / Mobile'}</div>
                <div className="font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                  {currentUser.cnic || currentUser.mobile || 'Verified'}
                </div>
              </div>
            </div>
          </div>
        )}
      </UnifiedDashboardShell>

      <PublicTemplateStudioModal
        isOpen={studioOpen}
        onClose={() => setStudioOpen(false)}
        lang={lang}
        initialTemplateId={studioTarget.templateId || null}
        initialCategoryId={studioTarget.categoryId || null}
        initialSubcategoryId={studioTarget.subcategoryId || null}
        currentUser={currentUser}
        onOpenLogin={onExitToHome}
        onOpenNormalTransactions={onOpenTransactionsModal}
        onNormalTransactionChanged={onChanged}
      />

      <PackageBookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        selectedPackage={selectedPkg}
        packages={packages}
        currentUser={currentUser}
        lang={lang}
        onBooked={() => {
          loadBookings();
          onChanged();
        }}
      />

      <UserProfilePrintModal
        isOpen={profilePrintOpen}
        onClose={() => setProfilePrintOpen(false)}
        user={currentUser}
        lang={lang}
        portalSettings={settings}
      />

      {selectedReceiptTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print-modal-root">
          <div className="bg-white text-slate-900 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl print-modal-shell">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between gap-2 no-print">
              <span className="text-xs font-mono font-bold truncate">
                {isUrdu ? 'ادائیگی رسید' : 'OFFICIAL PAYMENT RECEIPT'} ·{' '}
                {selectedReceiptTx.receipt_number || selectedReceiptTx.transaction_number}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={buildSupportWhatsAppHref(
                    [
                      `*DEED WRITER · Official Payment Receipt*`,
                      `Receipt #: ${selectedReceiptTx.receipt_number || selectedReceiptTx.transaction_number}`,
                      `Customer: ${currentUser.full_name}`,
                      `Document: ${selectedReceiptTx.template_title}`,
                      `Amount: ${formatPricePkr(selectedReceiptTx.amount_pkr)}`,
                      `Method: ${selectedReceiptTx.payment_method}`,
                      selectedReceiptTx.transaction_reference
                        ? `Reference: ${selectedReceiptTx.transaction_reference}`
                        : null,
                      `Status: ${selectedReceiptTx.payment_status.toUpperCase()}`,
                      `Date: ${selectedReceiptTx.created_at.slice(0, 10)}`,
                    ]
                      .filter(Boolean)
                      .join('\n')
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'واٹس ایپ' : 'WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پرنٹ / PDF' : 'Print'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedReceiptTx(null)}
                  className="text-slate-300 hover:text-white p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs printable-document" dir="ltr">
              <div className="border-b border-slate-300 pb-3 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold font-serif">
                    {settings.portal_name} | {settings.portal_name_ur}
                  </h3>
                  <div className="text-[11px] text-slate-600">
                    {settings.general?.company_name_en || 'Mujahid Ayub Enterprises'}
                    {settings.contact_phone ? ` · ${settings.contact_phone}` : ''}
                  </div>
                </div>
                <div className="text-end font-mono tabular-nums">
                  <div className="font-bold">
                    {selectedReceiptTx.receipt_number || selectedReceiptTx.transaction_number}
                  </div>
                  <div className="text-[11px] text-slate-600">
                    {selectedReceiptTx.created_at.slice(0, 10)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <div className="text-slate-500 uppercase font-mono">Billed To</div>
                  <div className="font-bold text-slate-900">{currentUser.full_name}</div>
                  {currentUser.email && <div className="font-mono">{currentUser.email}</div>}
                  {currentUser.mobile && <div className="font-mono">{currentUser.mobile}</div>}
                </div>
                <div>
                  <div className="text-slate-500 uppercase font-mono">Document & Ref</div>
                  <div className="font-bold text-slate-900">{selectedReceiptTx.template_title}</div>
                  <div className="font-mono text-slate-600">TX: {selectedReceiptTx.transaction_number}</div>
                  {selectedReceiptTx.transaction_reference && (
                    <div className="font-mono text-slate-600">
                      Ref: {selectedReceiptTx.transaction_reference}
                    </div>
                  )}
                </div>
              </div>

              <table className="w-full border border-slate-300 font-mono text-[11px] tabular-nums">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 text-slate-600">Payment Method</td>
                    <td className="p-2 text-end font-semibold">{selectedReceiptTx.payment_method}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 text-slate-600">Prints Recorded</td>
                    <td className="p-2 text-end">{selectedReceiptTx.print_count || 0}</td>
                  </tr>
                  <tr className="border-b border-slate-200 bg-slate-50 font-bold">
                    <td className="p-2">Total Amount</td>
                    <td className="p-2 text-end text-emerald-700">
                      {formatPricePkr(selectedReceiptTx.amount_pkr)}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2 text-slate-600">Payment Status</td>
                    <td
                      className={`p-2 text-end font-bold uppercase ${
                        selectedReceiptTx.payment_status === 'Paid' ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {selectedReceiptTx.payment_status}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="text-[10px] text-slate-500 border-t border-slate-200 pt-2 flex items-center justify-between">
                <span>Computer-generated receipt · No signature required</span>
                <span className="font-mono">{selectedReceiptTx.id}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
