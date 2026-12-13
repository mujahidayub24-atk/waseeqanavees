import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  PortalSettings,
  Banner,
  Package,
  Category,
  ImportantLink,
  User,
  PrintSettings,
  VerifiedDeedRecord,
  PublicVendorListing,
} from '../types';
import { StorageService, isAdminAccount } from '../services/storage';
import { canAccessPortalView } from '../services/portalRouting';
import { FirebaseSync } from '../services/firebaseSync';
import { auth } from '../firebase';
import { PortalHeroBanner } from './PortalHeroBanner';
import { PrintSettingsModal } from './vendor/PrintSettingsModal';
import { PublicTemplateStudioModal } from './PublicTemplateStudioModal';
import { VerificationStatusModal } from './VerificationStatusModal';
import { RevenuePortalHubSection } from './hub/RevenuePortalHubSection';
import { CalculatorTabId } from './calculator/RevenueCalculatorWorkspace';
import { renderCategoryIcon, getCategoryImageUrl } from '../utils/categoryIcons';
import { parseQrVerificationInput } from '../utils/deedQr';
import hubCatDeedImg from '../assets/images/hub_cat_deed_1795940823464.jpg';
import resumeDeskBanner from '../assets/images/resume_desk_banner_1794549119797.jpg';
import qrPrintBanner from '../assets/images/qr_print_card_banner_1795532947854.jpg';
import officeManagementBanner from '../assets/images/office_management_banner_1796657542908.jpg';
import { DEED_HUKAM_DIRECT_FILES, RevenueHubCategoryKey } from '../data/revenueHubCatalog';
import { VendorGlobalFileSearchBar } from './VendorGlobalFileSearchBar';
import {
  FileText,
  FileSignature,
  ScrollText,
  Scale,
  Home,
  Handshake,
  Building,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  ExternalLink,
  Phone,
  MapPin,
  Send,
  Search,
  Languages,
  Printer,
  Receipt,
  MessageCircle,
  CreditCard,
  QrCode,
  X,
  Lock,
  Car,
  Landmark,
} from 'lucide-react';

interface PublicHomeProps {
  settings: PortalSettings;
  banners: Banner[];
  packages: Package[];
  categories: Category[];
  importantLinks: ImportantLink[];
  currentUser: User | null;
  onOpenLogin: (customNotice?: string) => void;
  onOpenRegister: () => void;
  onOpenResumeBuilder: () => void;
  onOpenQrPrint?: () => void;
  onOpenOfficeManagement?: () => void;
  onOpenCalculator?: (initialTab?: CalculatorTabId) => void;
  onOpenHubFile?: (page: string) => void;
  onOpenSurveyCalculator?: () => void;
  onNavigateToAdmin?: () => void;
  onNavigateToVendor?: (
    categoryId?: string,
    subcategoryId?: string,
    templateId?: string,
    tab?: 'drafting' | 'saved_docs' | 'waseeqa_register'
  ) => void;
  onOpenNormalTransactions?: () => void;
  onNormalTransactionChanged?: () => void;
  onOpenQuickContact?: (initialSubject?: string) => void;
  onSelectPackage?: (pkg: Package) => void;
  selectedHubCategory?: RevenueHubCategoryKey | null;
  onSelectHubCategory?: (cat: RevenueHubCategoryKey | null) => void;
  deedHubModalOpen?: boolean;
  onOpenDeedHubModal?: () => void;
  onCloseDeedHubModal?: () => void;
  onBack?: () => void;
  lang: 'ur' | 'en';
}

export const PublicHome: React.FC<PublicHomeProps> = ({
  settings,
  banners,
  packages,
  categories,
  importantLinks,
  currentUser,
  onOpenLogin,
  onOpenRegister,
  onOpenResumeBuilder,
  onOpenQrPrint,
  onOpenOfficeManagement,
  onOpenCalculator,
  onOpenHubFile,
  onOpenSurveyCalculator,
  onNavigateToAdmin,
  onNavigateToVendor,
  onOpenNormalTransactions,
  onNormalTransactionChanged,
  onOpenQuickContact,
  onSelectPackage,
  selectedHubCategory,
  onSelectHubCategory,
  deedHubModalOpen: controlledDeedHubModalOpen,
  onOpenDeedHubModal,
  onCloseDeedHubModal,
  onBack,
  lang,
}) => {
  const isUrdu = lang === 'ur';
  const { cardBgClass, borderClass } = useTheme();

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);

  // Per-category Page Setup Modal State
  const [pageSetupCategory, setPageSetupCategory] = useState<Category | null>(null);
  const [, setSettingsRefreshTick] = useState(0);

  // Public Deed Serial Verification State (?verify=SERIAL)
  const [verifySerialInput, setVerifySerialInput] = useState('');
  const [isVerifyingSerial, setIsVerifyingSerial] = useState(false);
  const [verifiedDeed, setVerifiedDeed] = useState<VerifiedDeedRecord | null>(null);
  const [verifyStatusModalOpen, setVerifyStatusModalOpen] = useState(false);

  // Public Predefined Template Library & Instant Drafting Studio Modal
  const [templateStudioOpen, setTemplateStudioOpen] = useState(false);
  const [studioTemplateId, setStudioTemplateId] = useState<string | null>(null);
  const [studioCategoryId, setStudioCategoryId] = useState<string | null>(null);
  const [studioSubcategoryId, setStudioSubcategoryId] = useState<string | null>(null);
  const [studioLaunchNonce, setStudioLaunchNonce] = useState(0);
  const [shareAccessDeniedNotice, setShareAccessDeniedNotice] = useState<string | null>(null);

  const [failedCardImages, setFailedCardImages] = useState<Record<string, boolean>>({});
  const markCardImageFailed = (key: string) =>
    setFailedCardImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  const [internalDeedHubModalOpen, setInternalDeedHubModalOpen] = useState(false);
  const deedHubModalOpen =
    controlledDeedHubModalOpen !== undefined ? controlledDeedHubModalOpen : internalDeedHubModalOpen;
  const openDeedHubModal = () => {
    if (onOpenDeedHubModal) {
      onOpenDeedHubModal();
    } else {
      setInternalDeedHubModalOpen(true);
    }
  };
  const closeDeedHubModal = () => {
    if (onCloseDeedHubModal) {
      onCloseDeedHubModal();
    } else {
      setInternalDeedHubModalOpen(false);
    }
  };
  const [deedModalSearch, setDeedModalSearch] = useState('');

  const [pendingDraftLaunch, setPendingDraftLaunch] = useState<{
    id: string;
    categoryId?: string;
    subcategoryId?: string;
  } | null>(null);

  const roleAccess = StorageService.getRoleAccessSettings();
  const canHub = StorageService.canUserAccessFeature(currentUser, 'hub_modules');
  const canCalc = StorageService.canUserAccessFeature(currentUser, 'calculators');
  const canSurvey = StorageService.canUserAccessFeature(currentUser, 'survey_calculator');
  const canResume = StorageService.canUserAccessFeature(currentUser, 'resume_builder');
  const canQrPrint = canAccessPortalView(currentUser, 'qr-print');
  const canDrafts = StorageService.canUserAccessFeature(currentUser, 'draft_templates');
  const canDirectory = StorageService.canUserAccessFeature(currentUser, 'public_directory');
  const canPackages = StorageService.canUserAccessFeature(currentUser, 'packages_pricing');
  const canNormalSavedTx = roleAccess.users.allow_saved_transactions;

  const openTemplateStudio = (
    templateId: string | null = null,
    categoryId: string | null = null,
    subcategoryId: string | null = null
  ) => {
    if (!canDrafts.allowed) {
      const msg = isUrdu ? canDrafts.messageUr : canDrafts.messageEn;
      if (!currentUser) {
        onOpenLogin(msg);
      } else {
        setShareAccessDeniedNotice(msg || (isUrdu ? 'رسائی محدود ہے۔' : 'Access restricted.'));
      }
      return;
    }
    setStudioTemplateId(templateId);
    setStudioCategoryId(categoryId);
    setStudioSubcategoryId(subcategoryId);
    setStudioLaunchNonce((n) => n + 1);
    setTemplateStudioOpen(true);
  };

  const allPublishedDrafts = StorageService.getLegalTemplates().filter(
    (t) => t.is_active && (!t.workflow_status || t.workflow_status === 'published')
  );
  const totalTemplateCount = allPublishedDrafts.length;
  const allSubcategoriesList = StorageService.getSubcategories();

  const normalizedDeedQuery = deedModalSearch.trim().toLowerCase();
  const filteredDeedDirectFiles = normalizedDeedQuery
    ? DEED_HUKAM_DIRECT_FILES.filter((f) =>
        [f.titleUr, f.titleEn, f.badgeUr, f.badgeEn, f.descriptionUr, f.descriptionEn, ...f.keywords]
          .join(' ')
          .toLowerCase()
          .includes(normalizedDeedQuery)
      )
    : DEED_HUKAM_DIRECT_FILES;

  const normalFeePkr = StorageService.getNormalTransactionFeeForTemplate(undefined);
  const normalTxList =
    currentUser?.role === 'normal' ? StorageService.getNormalUserTransactions(currentUser.id) : [];
  const normalPaidCount = normalTxList.filter((t) => t.payment_status === 'Paid').length;
  const normalPendingCount = normalTxList.filter((t) => t.payment_status === 'Pending').length;
  const publicVendors: PublicVendorListing[] = StorageService.getPublicVerifiedVendors();
  const [dirSearch, setDirSearch] = useState('');
  const [dirCityFilter, setDirCityFilter] = useState('all');
  const [directoryModalOpen, setDirectoryModalOpen] = useState(false);
  const [dirPage, setDirPage] = useState(1);
  const DIR_PAGE_SIZE = 12;

  const uniqueVendorCities = Array.from(
    new Set(publicVendors.map((v) => v.city).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const normalizedDirQuery = dirSearch.trim().toLowerCase();
  const filteredDirectoryVendors = publicVendors.filter((v) => {
    const matchCity = dirCityFilter === 'all' || v.city === dirCityFilter;
    const matchText =
      !normalizedDirQuery ||
      v.business_name.toLowerCase().includes(normalizedDirQuery) ||
      v.full_name.toLowerCase().includes(normalizedDirQuery) ||
      v.city.toLowerCase().includes(normalizedDirQuery) ||
      v.vendor_code.toLowerCase().includes(normalizedDirQuery);
    return matchCity && matchText;
  });
  const dirTotalPages = Math.max(1, Math.ceil(filteredDirectoryVendors.length / DIR_PAGE_SIZE));
  const safeDirPage = Math.min(dirPage, dirTotalPages);
  const paginatedDirectoryVendors = filteredDirectoryVendors.slice(
    (safeDirPage - 1) * DIR_PAGE_SIZE,
    safeDirPage * DIR_PAGE_SIZE
  );

  const runDeedVerification = async (rawSerialOrQr: string, openModal = false) => {
    const parsed = parseQrVerificationInput(rawSerialOrQr);
    const cleanSerial = parsed.serial || rawSerialOrQr.trim();
    if (!cleanSerial) return;
    setVerifySerialInput(cleanSerial);
    setIsVerifyingSerial(true);
    if (openModal) {
      setVerifyStatusModalOpen(true);
    }
    try {
      const localMatch = StorageService.verifyDeedSerialLocal(rawSerialOrQr);
      const cloudMatch = await FirebaseSync.verifyDeedSerialPublic(rawSerialOrQr);
      if (cloudMatch) {
        setVerifiedDeed({
          ...cloudMatch,
          checksum: localMatch?.checksum || parsed.checksum || cloudMatch.checksum,
          checksumMatched:
            localMatch?.checksumMatched !== undefined
              ? localMatch.checksumMatched
              : cloudMatch.checksumMatched,
          recordSource: localMatch?.recordSource || cloudMatch.recordSource,
        });
      } else {
        setVerifiedDeed(localMatch);
      }
    } catch {
      setVerifiedDeed(StorageService.verifyDeedSerialLocal(rawSerialOrQr));
    } finally {
      setIsVerifyingSerial(false);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const serialParam = params.get('verify');
    const chkParam = params.get('chk');
    if (serialParam && serialParam.trim()) {
      const queryInput = chkParam?.trim()
        ? `?verify=${encodeURIComponent(serialParam.trim())}&chk=${encodeURIComponent(chkParam.trim())}`
        : serialParam.trim();
      setVerifySerialInput(serialParam.trim());
      runDeedVerification(queryInput, true);
    }

    const shareTplParam = params.get('share_template');
    const shareCatParam = params.get('share_category');
    if (shareTplParam && shareTplParam.trim()) {
      const allowed = StorageService.getVisibleTemplatesForViewer(currentUser).some(
        (t) => t.id === shareTplParam.trim()
      );
      if (allowed) {
        setShareAccessDeniedNotice(null);
        openTemplateStudio(shareTplParam.trim(), null);
      } else {
        setShareAccessDeniedNotice(
          isUrdu
            ? 'یہ شیئر کردہ دستاویز فی الحال آپ کے اکاؤنٹ درجے کے لیے دستیاب نہیں ہے۔ مجاز اکاؤنٹ سے لاگ اِن کریں۔'
            : 'This shared template is restricted or hidden for your current access level. Sign in with an authorized account.'
        );
      }
    } else if (shareCatParam && shareCatParam.trim()) {
      const allowed = StorageService.getVisibleCategoriesForViewer(currentUser).some(
        (c) => c.id === shareCatParam.trim()
      );
      if (allowed) {
        setShareAccessDeniedNotice(null);
        openTemplateStudio(null, shareCatParam.trim());
      } else {
        setShareAccessDeniedNotice(
          isUrdu
            ? 'یہ شیئر کردہ زمرہ فی الحال آپ کے اکاؤنٹ درجے کے لیے دستیاب نہیں ہے۔ مجاز اکاؤنٹ سے لاگ اِن کریں۔'
            : 'This shared category is restricted or hidden for your current access level. Sign in with an authorized account.'
        );
      }
    }
  }, [currentUser, isUrdu]);

  const handleSaveCategoryPageSetup = (newSettings: PrintSettings) => {
    if (!pageSetupCategory) return;
    StorageService.savePrintSettings(newSettings, pageSetupCategory.id);
    setSettingsRefreshTick((t) => t + 1);
  };

  const handleApplyPageSetupToAllCategories = (newSettings: PrintSettings) => {
    StorageService.savePrintSettingsToAllCategories(newSettings);
    setSettingsRefreshTick((t) => t + 1);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = contactName.trim();
    const cleanEmail = contactEmail.trim();
    const cleanPhone = contactPhone.trim();
    const cleanMessage = contactMessage.trim();
    const subjectLine = isUrdu ? 'پبلک پورٹل رابطہ فارم' : 'Website Contact Inquiry';
    const recipient = (settings.contact_email || 'mujahidayub24@gmail.com').trim();

    try {
      const res = await fetch('/api/contact/quick-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          subject: subjectLine,
          message: cleanMessage,
          email: cleanEmail || undefined,
          phone: cleanPhone || undefined,
          adminEmail: recipient,
          source: 'contact_section',
        }),
      });
      const data = await res.json();
      if (res.ok && data?.record) {
        StorageService.saveQuickContactMessage(data.record);
        if (auth.currentUser?.emailVerified) {
          FirebaseSync.syncContactInquiry(data.record).catch(() => {});
        }
      } else {
        throw new Error('fallback');
      }
    } catch {
      const localRecord = {
        id: `qc-home-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: cleanName,
        subject: subjectLine,
        message: cleanMessage,
        email: cleanEmail || undefined,
        phone: cleanPhone || undefined,
        recipient_email: recipient,
        email_sent: false,
        smtp_configured: false,
        source: 'contact_section' as const,
        created_at: new Date().toISOString(),
        status: 'new' as const,
      };
      StorageService.saveQuickContactMessage(localRecord);
      if (auth.currentUser?.emailVerified) {
        FirebaseSync.syncContactInquiry(localRecord).catch(() => {});
      }
    }

    setContactSuccess(true);
    setTimeout(() => {
      setContactSuccess(false);
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    }, 4000);
  };

  const handleLaunchTemplateForViewer = (
    tplId: string,
    catId?: string,
    subId?: string
  ) => {
    if (!canDrafts.allowed) {
      const msg = isUrdu ? canDrafts.messageUr : canDrafts.messageEn;
      if (!currentUser) {
        setPendingDraftLaunch({ id: tplId, categoryId: catId, subcategoryId: subId });
        onOpenLogin(msg);
      } else {
        setShareAccessDeniedNotice(msg || (isUrdu ? 'رسائی محدود ہے۔' : 'Access restricted.'));
      }
      return;
    }
    openTemplateStudio(tplId, catId || null, subId || null);
  };

  useEffect(() => {
    if (!currentUser || !pendingDraftLaunch) return;
    const target = pendingDraftLaunch;
    setPendingDraftLaunch(null);
    openTemplateStudio(target.id, target.categoryId || null, target.subcategoryId || null);
  }, [currentUser, pendingDraftLaunch]);

  return (
    <div className={`w-full bg-transparent text-inherit ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* ========================================================================= */}
      {/* 1. FULL-WIDTH UNIFIED PORTAL HERO BANNER (Identical for All Users)        */}
      {/* ========================================================================= */}
      <PortalHeroBanner
        id="banner-root"
        roleType={
          isAdminAccount(currentUser)
            ? 'ADMIN'
            : currentUser?.role === 'vendor'
            ? 'VENDOR'
            : 'USER'
        }
        variant="hero"
        unifiedSealLabel={!currentUser}
        isUrdu={isUrdu}
        eyebrowText={undefined}
        headline={
          isUrdu
            ? 'پاکستان کا جدید ڈیجیٹل قانونی و ریونیو مینجمنٹ سسٹم'
            : "Pakistan's Modern Digital Legal & Revenue Management System"
        }
        badgeText={undefined}
        description={
          isUrdu
            ? 'وثیقہ نویسی، قانونی دستاویزات، ریونیو امور اور دفتری سہولیات — ایک ہی پلیٹ فارم پر'
            : 'Deed writing, legal documentation, revenue affairs, and office services — all on one platform'
        }
        highlightsLine={
          isUrdu
            ? ['تیاری', 'تکمیل', 'حساب کتاب', 'ریکارڈ', 'پرنٹنگ']
            : ['Drafting', 'Completion', 'Accounting', 'Records', 'Printing']
        }
        sealSubtitle=""
        sealTag={
          currentUser
            ? `${currentUser.full_name.replace(/\s*\(vendor chamber\)\s*/gi, '').trim()} ${
                currentUser.role === 'vendor'
                  ? currentUser.vendor_code || currentUser.id
                  : currentUser.id
              }`
            : 'Mujahid Ayub Enterprises'
        }
        sealMetaLine={undefined}
        actions={
          (currentUser?.role === 'normal' && onOpenNormalTransactions && canNormalSavedTx) ||
          (isAdminAccount(currentUser) && onNavigateToAdmin) ? (
            <>
              {currentUser?.role === 'normal' && onOpenNormalTransactions && canNormalSavedTx && (
                <button
                  type="button"
                  onClick={onOpenNormalTransactions}
                  className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors leading-none whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Receipt className="w-4 h-4 shrink-0" />
                  <span>
                    {isUrdu
                      ? `میری ٹرانزیکشنز (${normalPaidCount}/${normalTxList.length})`
                      : `My Prints (${normalPaidCount}/${normalTxList.length})`}
                  </span>
                </button>
              )}

              {isAdminAccount(currentUser) && onNavigateToAdmin && (
                <button
                  type="button"
                  onClick={onNavigateToAdmin}
                  className="px-3.5 h-9 rounded-lg bg-amber-400/95 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors leading-none whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{isUrdu ? 'ایڈمن پینل' : 'Admin Panel'}</span>
                </button>
              )}
            </>
          ) : undefined
        }
        bottomBar={
          (() => {
            const isActiveVendor = Boolean(
              currentUser && currentUser.role === 'vendor' && currentUser.status === 'active'
            );
            return (
              <div
                className={`max-w-7xl mx-auto px-4 sm:px-6 py-2 grid grid-cols-1 ${
                  isActiveVendor ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-3'
                } gap-x-5 gap-y-2 items-center`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                    <FileText className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                      <span className="font-mono tabular-nums text-amber-300">{totalTemplateCount}+</span>
                      <span>{isUrdu ? 'قانونی ڈرافٹس' : 'Legal Drafts'}</span>
                    </div>
                    <div className="text-[10.5px] text-emerald-100/80 truncate">
                      {isUrdu ? 'تیار شدہ معاہدات، اقرار نامے اور فارمز' : 'Ready-to-use agreements & legal forms'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                    <Languages className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-extrabold text-white truncate">
                      {isUrdu ? 'اردو نستعلیق فونٹ (RTL)' : 'Urdu Nastaleeq Font (RTL)'}
                    </div>
                    <div className="text-[10.5px] text-emerald-100/80 truncate">
                      {isUrdu ? 'جمیل نوری نستعلیق اور معیاری انگریزی سپورٹ' : 'Jameel Noori Nastaleeq & English layout'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                    <Printer className="w-3.5 h-3.5" />
                  </span>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-extrabold text-white truncate">
                      {isUrdu ? 'فوری A4 پرنٹ، PDF و QR تصدیق' : 'Instant A4 Print, PDF & QR Serial'}
                    </div>
                    <div className="text-[10.5px] text-emerald-100/80 truncate">
                      {isUrdu ? 'اسٹامپ پیپر سیٹنگ اور خودکار سیریل نمبر' : 'Stamp paper margins & verified serials'}
                    </div>
                  </div>
                </div>

                {isActiveVendor && currentUser && (
                  <VendorGlobalFileSearchBar
                    currentUser={currentUser}
                    lang={lang}
                    onOpenHubFile={(page) => onOpenHubFile && onOpenHubFile(page)}
                    onOpenCalculator={(tab) => onOpenCalculator && onOpenCalculator(tab)}
                    onOpenSurveyCalculator={() => onOpenSurveyCalculator && onOpenSurveyCalculator()}
                    onOpenLegalDraft={(tplId, catId, subId) =>
                      handleLaunchTemplateForViewer(tplId, catId, subId)
                    }
                  />
                )}
              </div>
            );
          })()
        }
      />

      {/* ========================================================================= */}
      {/* 2. LIVE PORTAL ANNOUNCEMENT BAR                                           */}
      {/* ========================================================================= */}
      {(() => {
        const activeAnnouncementText = isUrdu
          ? (settings.announcement_text_ur || settings.announcement_text || '').trim()
          : (settings.announcement_text || settings.announcement_text_ur || '').trim();
        if (!settings.announcement_active || !activeAnnouncementText) return null;

        const tone = settings.announcement_tone || 'amber';
        const toneStyles =
          tone === 'emerald'
            ? {
                bar: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300/80 dark:border-emerald-800/80',
                badge: 'bg-emerald-600 text-white',
                text: 'text-emerald-950 dark:text-emerald-100',
                link: 'text-emerald-800 dark:text-emerald-300',
              }
            : tone === 'sky'
            ? {
                bar: 'bg-sky-50 dark:bg-sky-950/40 border-sky-300/80 dark:border-sky-800/80',
                badge: 'bg-sky-600 text-white',
                text: 'text-sky-950 dark:text-sky-100',
                link: 'text-sky-800 dark:text-sky-300',
              }
            : tone === 'rose'
            ? {
                bar: 'bg-rose-50 dark:bg-rose-950/40 border-rose-300/80 dark:border-rose-800/80',
                badge: 'bg-rose-600 text-white',
                text: 'text-rose-950 dark:text-rose-100',
                link: 'text-rose-800 dark:text-rose-300',
              }
            : {
                bar: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-800/80',
                badge: 'bg-amber-400 text-slate-950',
                text: 'text-amber-950 dark:text-amber-100',
                link: 'text-amber-800 dark:text-amber-300',
              };

        const badgeLabel = isUrdu
          ? settings.announcement_badge_ur?.trim() || 'اعلان'
          : settings.announcement_badge_en?.trim() || 'NOTICE';

        return (
          <div id="announcements-bar" className="max-w-7xl mx-auto px-4 sm:px-6 pt-5">
            <div
              dir={isUrdu ? 'rtl' : 'ltr'}
              className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${toneStyles.bar}`}
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <span
                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold shrink-0 ${
                    isUrdu ? 'font-urdu' : ''
                  } ${toneStyles.badge}`}
                >
                  {badgeLabel}
                </span>
                <p
                  className={`text-xs sm:text-sm font-medium ${
                    isUrdu ? 'font-urdu leading-relaxed' : 'leading-snug'
                  } ${toneStyles.text}`}
                >
                  {activeAnnouncementText}
                </p>
              </div>
              {onOpenQuickContact && (
                <button
                  type="button"
                  onClick={() => onOpenQuickContact(isUrdu ? 'اعلان کی تفصیل' : 'Announcement Inquiry')}
                  className={`text-xs font-bold hover:underline shrink-0 cursor-pointer ${
                    isUrdu ? 'font-urdu' : ''
                  } ${toneStyles.link}`}
                >
                  {isUrdu ? 'تفصیلات' : 'Details'}
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Share Access Notice */}
      {shareAccessDeniedNotice && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-3 text-rose-900 dark:text-rose-200 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="font-semibold">{shareAccessDeniedNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setShareAccessDeniedNotice(null)}
              className="text-xs font-bold underline shrink-0"
            >
              {isUrdu ? 'بند کریں' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. FEATURED SERVICES & QUICK TOOLS (3 PHOTO CARDS)                        */}
      {/* ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              {isUrdu ? 'اہم خدمات و فوری ٹولز' : 'FEATURED SERVICES & QUICK TOOLS'}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'فوری استعمال کی بنیادی سہولیات' : 'Instant Drafting & Studio Tools'}
            </h2>
          </div>
          {currentUser?.role === 'normal' && (
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {isUrdu
                ? `فی دستاویز فیس: PKR ${normalFeePkr} · بقایا: ${normalPendingCount}`
                : `Per Draft Fee: PKR ${normalFeePkr} · Pending: ${normalPendingCount}`}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Deed Hukam 6 Direct Files */}
          <div
            onClick={() => {
              setDeedModalSearch('');
              openDeedHubModal();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setDeedModalSearch('');
                openDeedHubModal();
              }
            }}
            className={`group ${cardBgClass} border ${borderClass} hover:border-emerald-600 dark:hover:border-emerald-500 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col cursor-pointer`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              {!failedCardImages['feat-deed'] ? (
                <img
                  src={hubCatDeedImg}
                  alt={isUrdu ? 'ڈیڈ حکم فائلیں' : 'Deed Hukam Files'}
                  referrerPolicy="no-referrer"
                  onError={() => markCardImageFailed('feat-deed')}
                  className="w-full h-full object-cover object-center brightness-[1.07] contrast-[1.06] saturate-[1.12] group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] flex items-center justify-center">
                  <FileSignature className="w-11 h-11 text-amber-300/85" />
                </div>
              )}
              <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between gap-2">
                <span className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 ring-2 ring-white/95 dark:ring-slate-900/80 flex items-center justify-center shadow-md">
                  <FileSignature className="w-5 h-5" />
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/45 text-[11px] font-mono font-bold shadow-md">
                  {DEED_HUKAM_DIRECT_FILES.length} {isUrdu ? 'براہِ راست فائلیں' : 'Direct Files'}
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {isUrdu ? 'اہم سروس' : 'FEATURED SERVICE'}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {isUrdu ? 'ڈیڈ حکم فائلیں (رجسٹری احکام)' : 'Deed Hukam (6 Direct Forms)'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {isUrdu
                    ? 'بیع نامہ، ہبہ نامہ، تبادلہ، مختار نامہ عام، رھن نامہ اور پٹہ نامہ براہِ راست کھولیں اور فوری پرنٹ کریں۔'
                    : 'Open Bai Nama, Hiba Nama, Tabadala, Mukhtar Nama Aam, Rahn Nama, and Lease forms directly.'}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span>{isUrdu ? 'تمام 6 فائلیں کھولیں' : 'Open All 6 Direct Files'}</span>
                {isUrdu ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </div>
            </div>
          </div>

          {/* Card 2: Resume & CV Builder */}
          <div
            onClick={() => {
              if (!canResume.allowed && !currentUser) {
                onOpenLogin(isUrdu ? canResume.messageUr : canResume.messageEn);
                return;
              }
              onOpenResumeBuilder();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!canResume.allowed && !currentUser) {
                  onOpenLogin(isUrdu ? canResume.messageUr : canResume.messageEn);
                  return;
                }
                onOpenResumeBuilder();
              }
            }}
            className={`group ${cardBgClass} border ${borderClass} hover:border-emerald-600 dark:hover:border-emerald-500 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col cursor-pointer`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              {!failedCardImages['feat-resume'] ? (
                <img
                  src={resumeDeskBanner}
                  alt={isUrdu ? 'ریزیومے بلڈر' : 'Resume Builder'}
                  referrerPolicy="no-referrer"
                  onError={() => markCardImageFailed('feat-resume')}
                  className="w-full h-full object-cover object-center brightness-[1.07] contrast-[1.06] saturate-[1.12] group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] flex items-center justify-center">
                  <FileText className="w-11 h-11 text-amber-300/85" />
                </div>
              )}
              <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between gap-2">
                <span className="w-10 h-10 rounded-xl bg-emerald-600 text-white ring-2 ring-white/95 dark:ring-slate-900/80 flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5" />
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/45 text-[11px] font-mono font-bold inline-flex items-center gap-1 shadow-md">
                  {!canResume.allowed && <Lock className="w-3 h-3 text-amber-300" />}
                  <span>A4 CV Studio</span>
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {isUrdu ? 'پروفیشنل ٹول' : 'CAREER STUDIO'}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {isUrdu ? 'پروفیشنل ریزیومے و سی وی بلڈر' : 'Professional Resume & CV Builder'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {isUrdu
                    ? 'چند منٹوں میں جدید اور معیاری سی وی تیار کریں، لائیو پری ویو دیکھیں اور صاف A4 پرنٹ نکالیں۔'
                    : 'Create clean, modern resumes with instant live preview and crisp A4 PDF/print export.'}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span>
                  {!canResume.allowed
                    ? isUrdu
                      ? 'لاگ اِن کر کے کھولیں'
                      : 'Sign In to Open'
                    : isUrdu
                    ? 'ریزیومے بلڈر کھولیں'
                    : 'Open Resume Builder'}
                </span>
                {isUrdu ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </div>
            </div>
          </div>

          {/* Card 3: QR Print Studio & Smart Document Scanner */}
          <div
            onClick={() => {
              onOpenQrPrint && onOpenQrPrint();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenQrPrint && onOpenQrPrint();
              }
            }}
            className={`group ${cardBgClass} border ${borderClass} hover:border-emerald-600 dark:hover:border-emerald-500 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col cursor-pointer`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              {!failedCardImages['feat-qr'] ? (
                <img
                  src={qrPrintBanner}
                  alt={isUrdu ? 'کیو آر پرنٹ اسٹوڈیو و اسمارٹ اسکینر' : 'QR Print Studio & Smart Scanner'}
                  referrerPolicy="no-referrer"
                  onError={() => markCardImageFailed('feat-qr')}
                  className="w-full h-full object-cover object-center brightness-[1.07] contrast-[1.06] saturate-[1.12] group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] flex items-center justify-center">
                  <QrCode className="w-11 h-11 text-amber-300/85" />
                </div>
              )}
              <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between gap-2">
                <span className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 ring-2 ring-white/95 dark:ring-slate-900/80 flex items-center justify-center shadow-md">
                  <QrCode className="w-5 h-5" />
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/45 text-[11px] font-mono font-bold inline-flex items-center gap-1 shadow-md">
                  <span>QR Print + Scan</span>
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {isUrdu ? 'سیلف سروس کیو آر پرنٹنگ و اسکینر' : 'SELF-SERVICE QR PRINTING'}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {isUrdu ? 'کیو آر پرنٹ اسٹوڈیو و اسمارٹ اسکینر' : 'QR Print Studio & Page Scanner'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {isUrdu
                    ? 'ٹیڑھا صفحہ سیدھا کریں، سائے صاف کریں، اور QR کوڈ کے ذریعے PDF/Word/تصویر فوری A4، A3 یا Legal پرنٹ کریں۔'
                    : 'Straighten crooked pages, clean shadows, and upload PDF, Word & images via shop QR for instant printing.'}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span>{isUrdu ? 'کیو آر پرنٹ اسٹوڈیو کھولیں' : 'Open QR Print Studio'}</span>
                {isUrdu ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </div>
            </div>
          </div>

          {/* Card 4: Office Management System (دفتر مینجمنٹ سسٹم) */}
          <div
            onClick={() => {
              if (!currentUser) {
                onOpenLogin(
                  isUrdu
                    ? 'دفتر مینجمنٹ سسٹم استعمال کرنے کے لیے اپنے رجسٹرڈ وینڈر / دفتری اکاؤنٹ سے لاگ اِن کریں۔'
                    : 'Please sign in with your registered vendor or office account to open the Office Management System.'
                );
                return;
              }
              onOpenOfficeManagement && onOpenOfficeManagement();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (!currentUser) {
                  onOpenLogin(
                    isUrdu
                      ? 'دفتر مینجمنٹ سسٹم استعمال کرنے کے لیے اپنے رجسٹرڈ وینڈر / دفتری اکاؤنٹ سے لاگ اِن کریں۔'
                      : 'Please sign in with your registered vendor or office account to open the Office Management System.'
                  );
                  return;
                }
                onOpenOfficeManagement && onOpenOfficeManagement();
              }
            }}
            className={`group ${cardBgClass} border ${borderClass} hover:border-emerald-600 dark:hover:border-emerald-500 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col cursor-pointer`}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
              {!failedCardImages['feat-office'] ? (
                <img
                  src={officeManagementBanner}
                  alt={isUrdu ? 'دفتر مینجمنٹ سسٹم' : 'Office Management System'}
                  referrerPolicy="no-referrer"
                  onError={() => markCardImageFailed('feat-office')}
                  className="w-full h-full object-cover object-center brightness-[1.07] contrast-[1.06] saturate-[1.12] group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] flex items-center justify-center">
                  <Briefcase className="w-11 h-11 text-amber-300/85" />
                </div>
              )}
              <div className="absolute bottom-3 inset-x-3.5 flex items-center justify-between gap-2">
                <span className="w-10 h-10 rounded-xl bg-emerald-700 text-amber-300 ring-2 ring-white/95 dark:ring-slate-900/80 flex items-center justify-center shadow-md">
                  <Briefcase className="w-5 h-5" />
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/45 text-[11px] font-mono font-bold inline-flex items-center gap-1 shadow-md">
                  {!currentUser && <Lock className="w-3 h-3 text-amber-300" />}
                  <span>Office ERP · A4</span>
                </span>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {isUrdu ? 'دفتری نظام (وینڈرز)' : 'OFFICE MANAGEMENT'}
                </div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  {isUrdu ? 'دفتر مینجمنٹ سسٹم' : 'Office Management System'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {isUrdu
                    ? 'خودکار لیٹر ہیڈ، خطوط و درخواستیں، بل و انوائس، رسیدیں، اسٹیشنری اسٹاک، اخراجات، آمدنی اور A4 رپورٹس۔'
                    : 'Auto letterhead, letters, invoices, receipts, stationery stock, daily expenses, income & A4 reports.'}
                </p>
              </div>
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <span>
                  {!currentUser
                    ? isUrdu
                      ? 'لاگ اِن کر کے کھولیں'
                      : 'Sign In to Open'
                    : isUrdu
                    ? 'دفتری نظام کھولیں'
                    : 'Open Office System'}
                </span>
                {isUrdu ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. MAIN 8 LEGAL & REVENUE CATEGORIES HUB                                  */}
      {/* ========================================================================= */}
      <RevenuePortalHubSection
        lang={lang}
        onOpenHubFile={(page) => {
          onOpenHubFile && onOpenHubFile(page);
        }}
        onOpenCalculator={(initialTab) => {
          onOpenCalculator && onOpenCalculator(initialTab);
        }}
        onOpenSurveyCalculator={() => {
          onOpenSurveyCalculator && onOpenSurveyCalculator();
        }}
        onOpenTemplateLibrary={() => openTemplateStudio(null, null)}
        documentCategories={categories}
        documentSubcategories={allSubcategoriesList}
        documentTemplates={allPublishedDrafts}
        currentUser={currentUser}
        onOpenLogin={onOpenLogin}
        onOpenRegister={onOpenRegister}
        onLaunchLegalDraft={(tplId, catId, subId) =>
          handleLaunchTemplateForViewer(tplId, catId, subId)
        }
        onConfigureCategoryPageSetup={(cat) => setPageSetupCategory(cat)}
        onNavigateToVendor={onNavigateToVendor}
        onOpenFeaturedDeedHub={() => {
          setDeedModalSearch('');
          openDeedHubModal();
        }}
        onCatalogChanged={() => {
          setSettingsRefreshTick((t) => t + 1);
          onNormalTransactionChanged?.();
        }}
        selectedCategory={selectedHubCategory}
        onSelectCategory={onSelectHubCategory}
        onBack={onBack}
      />

      {/* ========================================================================= */}
      {/* 6. OFFICIAL GOVERNMENT VERIFICATION LINKS (4 PROVINCIAL GROUPS)           */}
      {/* ========================================================================= */}
      {importantLinks.length > 0 && (() => {
        const categorizeLink = (link: ImportantLink): 'e_stamp' | 'vehicle' | 'excise' | 'land_record' => {
          const cat = (link.category || '').toLowerCase();
          const txt = `${link.title} ${link.title_ur} ${link.url}`.toLowerCase();
          if (cat === 'e_stamp' || cat.includes('stamp') || cat.includes('اسٹامپ')) return 'e_stamp';
          if (cat === 'vehicle' || cat.includes('vehicle') || cat.includes('گاڑی')) return 'vehicle';
          if (cat === 'excise' || cat.includes('excise') || cat.includes('ایکسائز') || cat.includes('tax')) return 'excise';
          if (cat === 'land_record' || cat.includes('land') || cat.includes('property') || cat.includes('لینڈ')) {
            return 'land_record';
          }
          if (txt.includes('estamp') || txt.includes('es.punjab')) return 'e_stamp';
          if (txt.includes('mtmis') || txt.includes('vehicle_search') || txt.includes('mvrecords') || txt.includes('verification.php')) {
            return 'vehicle';
          }
          if (txt.includes('zameen') || txt.includes('kplr') || txt.includes('bor.') || txt.includes('revenue')) {
            return 'land_record';
          }
          return 'excise';
        };

        // Ordered right-to-left in Urdu RTL so e-Stamp is #1 on the right side
        const groups = [
          {
            key: 'e_stamp' as const,
            numberUr: '۱۔',
            numberEn: '01.',
            titleUr: 'ای اسٹامپ لنکس (تمام صوبے)',
            titleEn: 'e-Stamping Links (All Provinces)',
            subtitleUr: 'پنجاب، سندھ، کے پی، بلوچستان، اسلام آباد، آزاد کشمیر و گلگت بلتستان',
            subtitleEn: 'Punjab, Sindh, KP, Balochistan, Islamabad, AJK & GB',
            icon: FileSignature,
            headerBg: 'from-[#065F46] to-[#047857]',
            items: importantLinks.filter((l) => categorizeLink(l) === 'e_stamp'),
          },
          {
            key: 'vehicle' as const,
            numberUr: '۲۔',
            numberEn: '02.',
            titleUr: 'گاڑی کی تصدیق و رجسٹریشن',
            titleEn: 'Vehicle Verification & Registration',
            subtitleUr: 'پنجاب، سندھ، کے پی، اسلام آباد، بلوچستان، آزاد کشمیر و گلگت بلتستان',
            subtitleEn: 'Punjab, Sindh, KP, Islamabad, Balochistan, AJK & GB',
            icon: Car,
            headerBg: 'from-[#064E3B] to-[#047857]',
            items: importantLinks.filter((l) => categorizeLink(l) === 'vehicle'),
          },
          {
            key: 'excise' as const,
            numberUr: '۳۔',
            numberEn: '03.',
            titleUr: 'ایکسائز و ٹیکسیشن لنکس',
            titleEn: 'Excise & Taxation Links',
            subtitleUr: 'تمام صوبوں کے محکمہ ایکسائز، ٹیکسیشن اور آن لائن چالان پورٹلز',
            subtitleEn: 'All Provincial Excise, Taxation & e-Payment Portals',
            icon: Landmark,
            headerBg: 'from-[#0F3F33] to-[#065F46]',
            items: importantLinks.filter((l) => categorizeLink(l) === 'excise'),
          },
          {
            key: 'land_record' as const,
            numberUr: '۴۔',
            numberEn: '04.',
            titleUr: 'لینڈ ریکارڈ ویب سائٹ لنکس',
            titleEn: 'Land Record Website Links',
            subtitleUr: 'تمام صوبوں کے لینڈ ریکارڈ، بورڈ آف ریونیو اور ای فرد پورٹلز',
            subtitleEn: 'All Provincial Land Records, Board of Revenue & e-Fard',
            icon: MapPin,
            headerBg: 'from-[#022C22] to-[#064E3B]',
            items: importantLinks.filter((l) => categorizeLink(l) === 'land_record'),
          },
        ];

        return (
          <section id="links" className="max-w-7xl mx-auto px-4 sm:px-6 py-7 space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                  {isUrdu ? 'تمام صوبوں کے سرکاری تصدیقی پورٹلز' : 'ALL-PAKISTAN OFFICIAL VERIFICATION PORTALS'}
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {isUrdu
                    ? 'اہم سرکاری لنکس (ای اسٹامپ · گاڑی تصدیق · ایکسائز · لینڈ ریکارڈ)'
                    : 'Official Government Links (e-Stamp · Vehicle · Excise · Land Records)'}
                </h2>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {importantLinks.length} {isUrdu ? 'سرکاری پورٹلز' : 'Official Portals'}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
              {groups.map((group) => {
                const GroupIcon = group.icon;
                return (
                  <div
                    key={group.key}
                    className={`${cardBgClass} border ${borderClass} rounded-2xl overflow-hidden shadow-2xs flex flex-col`}
                  >
                    {/* Group Header */}
                    <div className={`bg-gradient-to-br ${group.headerBg} text-white px-4 py-3.5 border-b border-amber-400/40`}>
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-300/45 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                            <GroupIcon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-extrabold text-white leading-snug">
                              <span className="text-amber-300 me-1">
                                {isUrdu ? group.numberUr : group.numberEn}
                              </span>
                              {isUrdu ? group.titleUr : group.titleEn}
                            </h3>
                            <p className="text-[11px] text-emerald-100/85 leading-snug mt-0.5 line-clamp-2">
                              {isUrdu ? group.subtitleUr : group.subtitleEn}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-bold text-amber-300 tabular-nums shrink-0 mt-0.5">
                          {group.items.length}
                        </span>
                      </div>
                    </div>

                    {/* Links List */}
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
                      {group.items.map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3.5 py-2.5 flex items-center justify-between gap-2.5 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/40 transition-colors group"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 truncate">
                              {isUrdu ? link.title_ur : link.title}
                            </div>
                            <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate font-mono" dir="ltr">
                              {link.url.replace(/^https?:\/\//, '')}
                            </div>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 opacity-75 group-hover:opacity-100 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* ========================================================================= */}
      {/* 7. VENDOR SUBSCRIPTION PACKAGES                                           */}
      {/* ========================================================================= */}
      {canPackages.allowed && packages.length > 0 && (
        <section id="packages" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider inline-flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'وینڈر سبسکرپشن پیکجز' : 'VENDOR SUBSCRIPTION PACKAGES'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'آسان اور شفاف ممبرشپ پلانز' : 'Simple & Transparent Chamber Plans'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              {isUrdu
                ? 'اپنے چیمبر یا ذاتی استعمال کے لیے موزوں پیکج منتخب کریں اور تمام قانونی ڈرافٹس، وینڈر ڈیش بورڈ اور پرنٹنگ سہولیات حاصل کریں۔'
                : 'Choose the ideal plan for your chamber or personal drafting needs with full template access and A4/Legal print tools.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-2xl p-6 flex flex-col justify-between gap-5 border transition-all ${
                  pkg.popular
                    ? 'bg-gradient-to-b from-emerald-950 to-slate-950 text-white border-amber-400/70 shadow-lg ring-1 ring-amber-400/30'
                    : `${cardBgClass} ${borderClass} shadow-2xs hover:shadow-md`
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3
                        className={`text-lg font-extrabold ${
                          pkg.popular ? 'text-white' : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {isUrdu ? pkg.name_ur : pkg.name}
                      </h3>
                      <p
                        className={`text-xs mt-0.5 ${
                          pkg.popular ? 'text-emerald-200' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isUrdu ? `${pkg.duration_days} دن کی مدت` : `${pkg.duration_days} Days Validity`}
                      </p>
                    </div>
                    {pkg.popular && (
                      <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold shrink-0">
                        {isUrdu ? 'مقبول ترین' : 'POPULAR'}
                      </span>
                    )}
                  </div>

                  <div className="pb-4 border-b border-slate-200/20">
                    <span
                      className={`text-3xl font-extrabold font-mono tabular-nums ${
                        pkg.popular ? 'text-amber-300' : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      PKR {pkg.price_pkr.toLocaleString()}
                    </span>
                  </div>

                  <ul className="space-y-2.5 text-xs sm:text-sm">
                    {(isUrdu ? pkg.features_ur : pkg.features).map((feat, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-2 ${
                          pkg.popular ? 'text-emerald-100' : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            pkg.popular ? 'text-amber-300' : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => (onSelectPackage ? onSelectPackage(pkg) : onOpenRegister())}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-colors cursor-pointer ${
                    pkg.popular
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-sm'
                      : 'bg-emerald-700 hover:bg-emerald-600 text-white'
                  }`}
                >
                  {isUrdu ? 'پیکج منتخب کریں' : 'Select Package'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 8. VERIFIED DEED WRITERS DIRECTORY                                        */}
      {/* ========================================================================= */}
      {canDirectory.allowed && (
        <section id="directory" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className={`${cardBgClass} border ${borderClass} rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  <Building className="w-4 h-4 shrink-0" />
                  <span>{isUrdu ? 'تصدیق شدہ وثیقہ نویس ڈائریکٹری' : 'VERIFIED DEED WRITERS DIRECTORY'}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums">
                    {publicVendors.length} {isUrdu ? 'چیمبرز' : 'Chambers'}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {isUrdu ? 'اپنے شہر کے تصدیق شدہ وثیقہ نویس تلاش کریں' : 'Find Verified Deed Writers by City'}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={dirSearch}
                    onChange={(e) => {
                      setDirSearch(e.target.value);
                      setDirPage(1);
                    }}
                    placeholder={isUrdu ? 'چیمبر یا نام تلاش کریں...' : 'Search chamber or name...'}
                    className="h-9 ps-8 pe-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <select
                  value={dirCityFilter}
                  onChange={(e) => {
                    setDirCityFilter(e.target.value);
                    setDirPage(1);
                  }}
                  className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                >
                  <option value="all">{isUrdu ? 'تمام شہر' : 'All Cities'}</option>
                  {uniqueVendorCities.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setDirPage(1);
                    setDirectoryModalOpen(true);
                  }}
                  className="h-9 px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>{isUrdu ? 'مکمل ڈائریکٹری دیکھیں' : 'Browse Directory'}</span>
                  {isUrdu ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {filteredDirectoryVendors.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                {filteredDirectoryVendors.slice(0, 3).map((vendor) => (
                  <div
                    key={vendor.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {vendor.business_name}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                        {vendor.vendor_code}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {vendor.full_name}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{vendor.city}</span>
                      </span>
                      {vendor.phone && (
                        <span className="inline-flex items-center gap-1 font-mono truncate">
                          <Phone className="w-3 h-3 shrink-0" />
                          <span>{vendor.phone}</span>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ========================================================================= */}
      {/* 9. ABOUT US & CONTACT INQUIRY SECTION                                     */}
      {/* ========================================================================= */}
      <section id="about" className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Full-Width Compact Editorial About Card */}
        <div className={`${cardBgClass} border ${borderClass} rounded-2xl p-6 sm:p-8 space-y-6`}>
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                {isUrdu ? 'ہمارا تعارف' : 'Our Introduction'}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug text-balance">
                {isUrdu
                  ? 'ہمارا تعارف — وثیقہ نویس (DEED WRITER)'
                  : 'Our Introduction — Deed Writer (وثیقہ نویس)'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm italic font-semibold text-emerald-800 dark:text-amber-300 shrink-0">
              {isUrdu
                ? 'پاکستان کا جدید ڈیجیٹل قانونی و ریونیو مینجمنٹ سسٹم'
                : "Pakistan's Modern Digital Legal & Revenue Management System"}
            </p>
          </div>

          {/* Middle Split: Intro Narrative (8 cols) + Mission & Official Details (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {isUrdu ? (
                <>
                  <p>
                    <strong className="text-slate-900 dark:text-white font-extrabold">وثیقہ نویس (DEED WRITER)</strong> ایک جامع ڈیجیٹل پلیٹ فارم ہے، جسے پاکستان میں وثیقہ نویس صاحبان، قانونی دفاتر، اراضی معاونین، ریونیو سے وابستہ افراد اور عام شہریوں کی ضروریات کو مدنظر رکھتے ہوئے تیار کیا گیا ہے۔
                  </p>
                  <p>
                    یہ پلیٹ فارم قانونی معاہدات و دستاویزات، جائیداد کی خرید و فروخت، رجسٹری و انتقال، ریونیو ریکارڈ، اراضی تقسیم و پیمائش، شرعی وراثت، اسٹامپ ڈیوٹی و ٹیکس کیلکولیشن، سرکاری و عدالتی درخواستوں، کاروباری معاہدات اور دیگر دفتری امور کو ایک منظم ڈیجیٹل نظام میں یکجا کرتا ہے۔
                  </p>
                  <p>
                    اردو نستعلیق اور انگریزی میں دستاویزات کی تیاری، خودکار معلوماتی فارمز اور فوری پرنٹنگ کی سہولت کے ذریعے روایتی دفتری کام کو جدید، آسان اور منظم بنانے کی کوشش کرتا ہے۔
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong className="text-slate-900 dark:text-white font-extrabold">Deed Writer (وثیقہ نویس)</strong> is a comprehensive digital platform built keeping in view the needs of deed writers, legal offices, land record assistants, revenue professionals, and general citizens across Pakistan.
                  </p>
                  <p>
                    This platform unifies legal agreements and documentation, property sale and purchase, registry and mutation, revenue records, land partition and measurement, Sharia inheritance, stamp duty and tax calculation, government and court applications, business contracts, and other office affairs into one organized digital system.
                  </p>
                  <p>
                    Through Urdu Nastaleeq and English document drafting, automated data-entry forms, and instant printing tools, it strives to make traditional office work modern, effortless, and well-organized.
                  </p>
                </>
              )}
            </div>

            <div className="lg:col-span-4 flex flex-col justify-between gap-4 p-5 rounded-xl bg-emerald-50/75 dark:bg-emerald-950/35 border border-emerald-200/80 dark:border-emerald-800/70">
              <div className="space-y-1.5">
                <div className="text-xs sm:text-sm font-extrabold text-emerald-900 dark:text-emerald-300">
                  {isUrdu ? 'ہمارا مقصد:' : 'Our Mission:'}
                </div>
                <p className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed">
                  {isUrdu
                    ? 'وثیقہ نویسی اور قانونی و ریونیو خدمات کو ڈیجیٹل، آسان، منظم اور قابلِ رسائی بنانا۔'
                    : 'Making deed writing and legal & revenue services digital, simple, organized, and accessible.'}
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-emerald-200/80 dark:border-emerald-800/70 text-xs text-slate-700 dark:text-slate-200">
                <div className="flex flex-wrap items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <strong className="text-slate-900 dark:text-white">
                    {isUrdu ? 'رابطہ:' : 'Contact:'}
                  </strong>
                  <span className="font-mono" dir="ltr">info@mujahidayub.com</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="leading-relaxed">
                    <strong className="text-slate-900 dark:text-white me-1">
                      {isUrdu ? 'پتہ:' : 'Address:'}
                    </strong>
                    <span>
                      {isUrdu
                        ? 'کمرشل چیمبرز پلازہ، سویٹ 402، مین بلیوارڈ، پاکستان'
                        : 'Commercial Chambers Plaza, Suite 402, Main Boulevard, Pakistan'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Key Features in Compact 3x2 Architectural Grid */}
          <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {isUrdu ? 'ہماری نمایاں سہولیات' : 'Our Key Features'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {(isUrdu
                ? [
                    {
                      num: '۰۱',
                      title: 'معیاری قانونی ڈرافٹس',
                      desc: 'اردو اور انگریزی میں مختلف قانونی دستاویزات کی تیاری۔',
                    },
                    {
                      num: '۰۲',
                      title: 'وثیقہ نویس و اراضی معاونین',
                      desc: 'دستاویزی اور اراضی امور سے وابستہ افراد کے لیے معاون ڈیجیٹل نظام۔',
                    },
                    {
                      num: '۰۳',
                      title: 'ڈیڈ و معاہدات کی تیاری',
                      desc: 'بیع نامہ، ہبہ نامہ، اقرار نامہ، مختار نامہ اور دیگر دستاویزات۔',
                    },
                    {
                      num: '۰۴',
                      title: 'اراضی و ریونیو کیلکولیشن',
                      desc: 'ضروری اراضی حسابات اور متعلقہ مالیاتی معلومات کی تیاری میں معاونت۔',
                    },
                    {
                      num: '۰۵',
                      title: 'QR کوڈ اور تصدیقی حوالہ',
                      desc: 'خودکار سیریل نمبر اور QR کوڈ کے ذریعے دستاویز کی شناخت و تصدیقی سہولت، جہاں فعال ہو۔',
                    },
                    {
                      num: '۰۶',
                      title: 'ڈیجیٹل ریکارڈ مینجمنٹ',
                      desc: 'تیار شدہ دستاویزات اور متعلقہ معلومات کو منظم انداز میں محفوظ رکھنے کی سہولت۔',
                    },
                  ]
                : [
                    {
                      num: '01',
                      title: 'Standard Legal Drafts',
                      desc: 'Preparation of diverse legal documents in both Urdu and English.',
                    },
                    {
                      num: '02',
                      title: 'Deed Writers & Land Assistants',
                      desc: 'A supportive digital system for documentation and land-affairs professionals.',
                    },
                    {
                      num: '03',
                      title: 'Deeds & Agreements Drafting',
                      desc: 'Sale deeds, gift deeds, iqrar-namas, powers of attorney, and other documents.',
                    },
                    {
                      num: '04',
                      title: 'Land & Revenue Calculation',
                      desc: 'Assistance in preparing land measurements and related financial calculations.',
                    },
                    {
                      num: '05',
                      title: 'QR Code & Verification Reference',
                      desc: 'Document identification and verification via auto-serial numbers and QR codes where enabled.',
                    },
                    {
                      num: '06',
                      title: 'Digital Record Management',
                      desc: 'Organized storage and management of prepared documents and related details.',
                    },
                  ]
              ).map((item) => (
                <div
                  key={item.num}
                  className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80 space-y-1"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-mono tabular-nums font-bold text-amber-600 dark:text-amber-400">
                      {item.num}
                    </span>
                    <div className="text-xs sm:text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
                      {item.title}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Full-Width Balanced 50/50 Contact Inquiry Card */}
        <div
          id="contact"
          className={`${cardBgClass} border ${borderClass} rounded-2xl p-6 sm:p-8`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            {/* Right Half (in RTL): Direct Contact Statement */}
            <div className="space-y-3">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-extrabold text-emerald-800 dark:text-emerald-400 leading-snug">
                  {isUrdu ? 'براہِ راست رابطہ' : 'Direct Contact'}
                </h2>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
                  {isUrdu ? 'ہم سے رابطہ کریں، اپنی رائے اور تجاویز بھیجیں' : 'Contact Us, Send Your Feedback & Suggestions'}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'وثیقہ نویسی، قانونی دستاویزات، اراضی و ریونیو امور، چیمبر رجسٹریشن یا DEED WRITER پورٹل کی خدمات سے متعلق کسی بھی سوال، رہنمائی یا معاونت کے لیے ہم سے رابطہ کریں۔'
                  : 'Contact us for any questions, guidance, or assistance regarding deed writing, legal documents, land and revenue matters, chamber registration, or DEED WRITER portal services.'}
              </p>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'آپ کی رائے، تجاویز اور شکایات ہمارے لیے اہم ہیں۔ اپنی بات ہمیں پیغام کے ذریعے بھیجیں۔ ہماری ٹیم آپ کے پیغام کا جائزہ لے کر جلد از جلد آپ سے رابطہ کرے گی اور ممکنہ رہنمائی و معاونت فراہم کرے گی۔'
                  : 'Your feedback, suggestions, and complaints are important to us. Send us your thoughts via message — our team will review your message, reach out as soon as possible, and provide the best possible guidance and support.'}
              </p>
              <p className="pt-1 text-xs sm:text-sm font-extrabold text-emerald-800 dark:text-amber-300">
                {isUrdu
                  ? 'آپ کی رائے ہمارے لیے بہت قیمتی ہے، اور آپ کا اعتماد ہماری اولین ترجیح ہے۔'
                  : 'Your feedback is very valuable to us, and your trust is our top priority.'}
              </p>
            </div>

            {/* Left Half (in RTL): Message Form */}
            <div>
              {contactSuccess ? (
                <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    {isUrdu
                      ? 'آپ کا پیغام موصول ہو گیا ہے! جلد آپ سے رابطہ کیا جائے گا۔'
                      : 'Your message has been received! We will get back to you shortly.'}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={isUrdu ? 'آپ کا نام *' : 'Your Name *'}
                      className="w-full h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder={isUrdu ? 'فون / واٹس ایپ نمبر' : 'Phone / WhatsApp'}
                      className="w-full h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder={isUrdu ? 'ای میل ایڈریس (اختیاری)' : 'Email Address (optional)'}
                    className="w-full h-10 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                  />
                  <textarea
                    required
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder={isUrdu ? 'اپنا استفسار یا پیغام درج کریں...' : 'Your inquiry or chamber requirements...'}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUrdu ? 'پیغام ارسال کریں' : 'Submit Inquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full Verified Deed Writers Directory Modal */}
      {directoryModalOpen && canDirectory.allowed && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setDirectoryModalOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl max-h-[86vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-emerald-950 text-white">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold truncate">
                  {isUrdu ? 'تصدیق شدہ وثیقہ نویس ڈائریکٹری' : 'Verified Chambers Directory'}
                </h3>
                <div className="text-xs text-emerald-200 font-mono tabular-nums">
                  {filteredDirectoryVendors.length} {isUrdu ? 'چیمبرز' : 'chambers'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDirectoryModalOpen(false)}
                aria-label={isUrdu ? 'بند کریں' : 'Close'}
                className="p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={dirSearch}
                  onChange={(e) => {
                    setDirSearch(e.target.value);
                    setDirPage(1);
                  }}
                  placeholder={isUrdu ? 'نام، چیمبر یا شہر تلاش کریں...' : 'Search chamber, name or city...'}
                  className="w-full h-9 ps-9 pe-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                />
              </div>
              <select
                value={dirCityFilter}
                onChange={(e) => {
                  setDirCityFilter(e.target.value);
                  setDirPage(1);
                }}
                className="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
              >
                <option value="all">{isUrdu ? 'تمام شہر' : 'All Cities'}</option>
                {uniqueVendorCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {paginatedDirectoryVendors.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  {isUrdu ? 'کوئی چیمبر نہیں ملا۔' : 'No verified chambers matched.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {paginatedDirectoryVendors.map((vendor) => (
                    <div
                      key={vendor.id}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {vendor.business_name}
                        </span>
                        <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                          {vendor.vendor_code}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 truncate">
                        {vendor.full_name}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span>{vendor.city}</span>
                        </span>
                        {vendor.phone && (
                          <span className="inline-flex items-center gap-1 font-mono truncate">
                            <Phone className="w-3 h-3 shrink-0" />
                            <span>{vendor.phone}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {dirTotalPages > 1 && (
              <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={safeDirPage <= 1}
                  onClick={() => setDirPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  {isUrdu ? 'پچھلا' : 'Previous'}
                </button>
                <span className="font-mono text-slate-500">
                  {safeDirPage} / {dirTotalPages}
                </span>
                <button
                  type="button"
                  disabled={safeDirPage >= dirTotalPages}
                  onClick={() => setDirPage((p) => Math.min(dirTotalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
                >
                  {isUrdu ? 'اگلا' : 'Next'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Per-Category Page Setup Modal */}
      {pageSetupCategory && (
        <PrintSettingsModal
          isOpen={Boolean(pageSetupCategory)}
          onClose={() => setPageSetupCategory(null)}
          settings={StorageService.getPrintSettings(pageSetupCategory.id)}
          onSaveSettings={handleSaveCategoryPageSetup}
          onApplyToAllCategories={handleApplyPageSetupToAllCategories}
          lang={lang}
          categoryLabel={isUrdu ? pageSetupCategory.name_ur : pageSetupCategory.name}
        />
      )}

      {/* Predefined Template Library & Instant Dynamic Drafting Studio Modal */}
      <PublicTemplateStudioModal
        isOpen={templateStudioOpen}
        onClose={() => setTemplateStudioOpen(false)}
        lang={lang}
        initialTemplateId={studioTemplateId}
        initialCategoryId={studioCategoryId}
        initialSubcategoryId={studioSubcategoryId}
        launchNonce={studioLaunchNonce}
        currentUser={currentUser}
        onOpenLogin={() => onOpenLogin()}
        onNavigateToVendor={onNavigateToVendor}
        onOpenNormalTransactions={onOpenNormalTransactions}
        onNormalTransactionChanged={onNormalTransactionChanged}
      />

      {/* Featured Deed Hukam Direct Files Modal (All 6 Forms Shown Directly) */}
      {deedHubModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={closeDeedHubModal}
        >
          <div
            className={`w-full max-w-5xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] ${
              isUrdu ? 'font-urdu' : 'font-sans'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-emerald-950 text-white">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                  <FileSignature className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-extrabold truncate">
                    {isUrdu
                      ? 'ڈیڈ حکم فائلیں (رجسٹری احکام)'
                      : 'Deed Hukam Files (Registry Orders)'}
                  </h3>
                  <div className="text-xs text-emerald-200 font-mono tabular-nums">
                    {isUrdu
                      ? `${DEED_HUKAM_DIRECT_FILES.length} براہِ راست فائلیں — کلک کر کے فوری کھولیں`
                      : `${DEED_HUKAM_DIRECT_FILES.length} Direct Files — Click to Open`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => (onBack ? onBack() : closeDeedHubModal())}
                  className="px-3 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                  <span>{isUrdu ? 'واپس' : 'Back'}</span>
                </button>
                <button
                  type="button"
                  onClick={closeDeedHubModal}
                  aria-label={isUrdu ? 'بند کریں' : 'Close'}
                  className="p-2 rounded-lg text-emerald-100 hover:text-white hover:bg-emerald-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={deedModalSearch}
                  onChange={(e) => setDeedModalSearch(e.target.value)}
                  placeholder={
                    isUrdu
                      ? 'بیع نامہ، ہبہ نامہ، تبادلہ یا مختار نامہ عام تلاش کریں...'
                      : 'Search Bai Nama, Hiba Nama, Tabadala or Mukhtar Nama...'
                  }
                  className="w-full h-10 ps-10 pe-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                />
                {deedModalSearch && (
                  <button
                    type="button"
                    onClick={() => setDeedModalSearch('')}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {filteredDeedDirectFiles.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? `"${deedModalSearch}" سے مطابقت رکھنے والی کوئی فائل نہیں ملی۔`
                    : `No files matched "${deedModalSearch}".`}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {filteredDeedDirectFiles.map((item) => {
                    const locked = !canHub.allowed;
                    return (
                      <button
                        key={item.formId}
                        type="button"
                        onClick={() => {
                          closeDeedHubModal();
                          onOpenHubFile && onOpenHubFile(item.page);
                        }}
                        className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 dark:bg-slate-950/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-emerald-600 text-start flex items-start gap-3.5 transition-all group cursor-pointer"
                      >
                        <span className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                          {item.iconName === 'ScrollText' ? (
                            <ScrollText className="w-5 h-5" />
                          ) : item.iconName === 'Scale' ? (
                            <Scale className="w-5 h-5" />
                          ) : item.iconName === 'Home' ? (
                            <Home className="w-5 h-5" />
                          ) : item.iconName === 'Handshake' ? (
                            <Handshake className="w-5 h-5" />
                          ) : (
                            <FileSignature className="w-5 h-5" />
                          )}
                        </span>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                              {isUrdu ? item.titleUr : item.titleEn}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              {String(item.number).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {isUrdu ? item.badgeUr : item.badgeEn}
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                            {isUrdu ? item.descriptionUr : item.descriptionEn}
                          </p>
                          <div className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {locked && <Lock className="w-3 h-3 text-amber-600" />}
                            <span>
                              {locked
                                ? isUrdu
                                  ? 'لاگ اِن کر کے کھولیں'
                                  : 'Sign In to Open'
                                : isUrdu
                                ? 'فائل کھولیں'
                                : 'Open File'}
                            </span>
                            {isUrdu ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Secure QR / Serial Verification Status Modal */}
      <VerificationStatusModal
        isOpen={verifyStatusModalOpen}
        serialQuery={verifySerialInput}
        isLoading={isVerifyingSerial}
        verifiedDeed={verifiedDeed}
        lang={lang}
        onClose={() => {
          setVerifyStatusModalOpen(false);
          if (typeof window !== 'undefined' && window.location.search.includes('verify=')) {
            const url = new URL(window.location.href);
            url.searchParams.delete('verify');
            url.searchParams.delete('chk');
            window.history.replaceState({}, '', url.pathname + url.search + url.hash);
          }
        }}
      />
    </div>
  );
};
