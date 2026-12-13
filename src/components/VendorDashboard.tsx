import React, { useState, useEffect } from 'react';
import {
  User,
  PortalSettings,
  Category,
  Subcategory,
  LegalFormTemplate,
  VendorGeneratedDocument,
  PrintSettings,
  ClientRecord,
  ChamberStaffMember,
  PropertyDocCategoryId,
  VehicleDocCategoryId,
  BankBusinessDocCategoryId,
  CivicIdentitySectionId,
  CourtLegalDocCategoryId,
  EmploymentHrDocCategoryId,
  LocalGovtDocCategoryId,
  OverseasDocCategoryId,
  RevenueDeptDocCategoryId,
  TaxationDocCategoryId,
} from '../types';
import {
  PROPERTY_DOC_CATEGORIES,
  getTemplatePropertyCategoryIds,
  getTemplateVariants,
} from '../data/propertyCategories';
import {
  VEHICLE_DOC_CATEGORIES,
  getTemplateVehicleCategoryIds,
} from '../data/vehicleCategories';
import {
  BANK_BUSINESS_DOC_CATEGORIES,
  getTemplateBankBusinessCategoryIds,
} from '../data/bankBusinessCategories';
import {
  COURT_LEGAL_DOC_CATEGORIES,
  getTemplateCourtLegalCategoryIds,
} from '../data/courtLegalCategories';
import {
  OVERSEAS_DOC_CATEGORIES,
  getTemplateOverseasCategoryIds,
} from '../data/overseasCategories';
import {
  TAXATION_DOC_CATEGORIES,
  getTemplateTaxationCategoryIds,
} from '../data/taxationCategories';
import {
  LOCAL_GOVT_DOC_CATEGORIES,
  getTemplateLocalGovtCategoryIds,
} from '../data/localGovtCategories';
import {
  CIVIC_IDENTITY_SECTIONS,
  getCivicSectionsForTemplate,
} from '../data/civicIdentityCategories';
import {
  EMPLOYMENT_HR_DOC_CATEGORIES,
  getTemplateEmploymentHrCategoryIds,
} from '../data/employmentHrCategories';
import {
  REVENUE_DEPT_DOC_CATEGORIES,
  getTemplateRevenueDeptCategoryIds,
} from '../data/revenueDeptCategories';
import { StorageService, formatPricePkr, isAdminAccount } from '../services/storage';
import { exportVendorDocumentToPdf } from '../utils/legalPdfExport';
import { DynamicFormFiller } from './vendor/DynamicFormFiller';
import { DocumentPreviewModal } from './vendor/DocumentPreviewModal';
import { SavedDocumentsList } from './vendor/SavedDocumentsList';
import { ClauseLibrary } from './vendor/ClauseLibrary';
import { ClauseLibraryModal } from './vendor/ClauseLibraryModal';
import { PrintSettingsModal } from './vendor/PrintSettingsModal';
import { VendorProfileEditModal } from './vendor/VendorProfileEditModal';
import { VendorRenewalModal } from './vendor/VendorRenewalModal';
import { VendorRiskAuditWorkspace } from './vendor/VendorRiskAuditWorkspace';
import { StampDutyCalculator } from './vendor/StampDutyCalculator';
import { VendorWaseeqaRegister } from './vendor/VendorWaseeqaRegister';
import { VendorSnippetsManager } from './vendor/VendorSnippetsManager';
import { TemplateRequestModal } from './vendor/TemplateRequestModal';
import { VendorBackupModal } from './vendor/VendorBackupModal';
import { UserProfilePrintModal } from './UserProfilePrintModal';
import {
  VendorRegistrationWizard,
  VendorWizardSubmissionPayload,
} from './VendorRegistrationWizard';
import {
  calculateVendorProfileCompletion,
  getEffectiveVerificationStatus,
  VENDOR_VERIFICATION_STATUS_META,
} from '../constants/vendorCompliance';
import { QrPrintDashboardPanel } from './qrprint/QrPrintDashboardPanel';
import { ClientManagementPanel } from './ClientManagementPanel';
import { VendorGlobalFileSearchBar } from './VendorGlobalFileSearchBar';
import { CalculatorTabId } from './calculator/RevenueCalculatorWorkspace';
import { TemplateLibraryCatalog } from './TemplateLibraryCatalog';
import { TemplateLibraryModal } from './TemplateLibraryModal';
import { renderCategoryIcon, getCategoryImageUrl } from '../utils/categoryIcons';
import { HUB_CATEGORY_THUMBNAILS } from '../utils/portalVisuals';
import { UnifiedDashboardShell, type UnifiedNavGroup } from './UnifiedDashboardShell';
import {
  BiometricAuthService,
  BiometricCredentialRecord,
} from '../services/biometricAuth';
import {
  Building,
  FileText,
  Calendar,
  Clock,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Scale,
  AlertTriangle,
  Lock,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  Briefcase,
  Shield,
  ShieldAlert,
  Users,
  Gavel,
  Globe2,
  Plane,
  FileSignature,
  Search,
  FolderOpen,
  FolderCheck,
  Check,
  X,
  ChevronRight,
  Info,
  Archive,
  BookOpen,
  SlidersHorizontal,
  RefreshCw,
  UserCheck,
  CreditCard,
  History,
  Bell,
  LayoutDashboard,
  Award,
  Edit3,
  BookUser,
  Library,
  LayoutGrid,
  Fingerprint,
  KeyRound,
  Trash2,
  Loader2,
  Calculator,
  BookOpenCheck,
  FilePlus2,
  Plus,
  BellRing,
  MessageCircle,
  BookMarked,
  Download,
  Wallet,
  Cloud,
  Printer,
  Receipt,
  Languages,
  Home,
  Building2,
  Sprout,
  Factory,
  Layers,
  Sparkles,
  Car,
  CarFront,
  Bike,
  Bus,
  BusFront,
  Truck,
  Tractor,
  Wrench,
  Navigation,
  Container,
  Landmark,
  Store,
  Banknote,
  IdCard,
  FileBadge,
  QrCode,
  UserMinus,
  Zap,
  ClipboardCheck,
  Compass,
  Map as MapIcon,
} from 'lucide-react';

export type VendorSectionKey =
  | 'overview'
  | 'drafting'
  | 'waseeqa_register'
  | 'calculator'
  | 'qr_printing'
  | 'risk_audit'
  | 'clients'
  | 'saved_docs'
  | 'clauses'
  | 'package'
  | 'profile';

interface VendorDashboardProps {
  currentUser: User;
  settings: PortalSettings;
  lang: 'ur' | 'en';
  onBack?: () => void;
  registerBackHandler?: (handler: (() => boolean) | null, canStepBack?: boolean) => void;
  onExitToHome: () => void;
  onOpenResumeBuilder: () => void;
  onOpenHubFile?: (page: string) => void;
  onOpenCalculator?: (initialTab?: CalculatorTabId) => void;
  onOpenSurveyCalculator?: () => void;
  onUserUpdated?: () => void;
  externalFocusRequest?: {
    tab?: 'drafting' | 'saved_docs' | 'subscription_history' | VendorSectionKey;
    openRenewal?: boolean;
    packageId?: string;
    categoryId?: string;
    subcategoryId?: string;
    templateId?: string;
    nonce: number;
  } | null;
}

const buildVirtualSubcategoryForCategory = (cat: Category): Subcategory => ({
  id: '',
  category_id: cat.id,
  name: cat.name,
  name_ur: cat.name_ur,
  description: cat.description,
  description_ur: cat.description_ur,
  icon: cat.icon,
  sort_order: 1,
  is_active: true,
});

const getVendorCategoryAccentStyles = (accent?: string) => {
  switch (accent) {
    case 'emerald':
      return {
        iconBox:
          'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
        hoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-400/60',
      };
    case 'sky':
      return {
        iconBox:
          'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-400',
        hoverBorder: 'hover:border-sky-400 dark:hover:border-sky-400/60',
      };
    case 'violet':
      return {
        iconBox:
          'bg-violet-50 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30 text-violet-700 dark:text-violet-400',
        hoverBorder: 'hover:border-violet-400 dark:hover:border-violet-400/60',
      };
    case 'rose':
      return {
        iconBox:
          'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400',
        hoverBorder: 'hover:border-rose-400 dark:hover:border-rose-400/60',
      };
    case 'slate':
      return {
        iconBox:
          'bg-slate-100 dark:bg-slate-700/40 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300',
        hoverBorder: 'hover:border-slate-400 dark:hover:border-slate-500',
      };
    case 'amber':
    default:
      return {
        iconBox:
          'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400',
        hoverBorder: 'hover:border-amber-400 dark:hover:border-amber-400/60',
      };
  }
};

export const VendorDashboard: React.FC<VendorDashboardProps> = ({
  currentUser,
  settings,
  lang,
  onBack,
  registerBackHandler,
  onExitToHome,
  onOpenResumeBuilder,
  onOpenHubFile,
  onOpenCalculator,
  onOpenSurveyCalculator,
  onUserUpdated,
  externalFocusRequest,
}) => {
  const isUrdu = lang === 'ur';

  // Live subscription, quota, and permission validation (strictly for this Vendor only)
  const check = StorageService.canVendorDraft(currentUser);
  const pkgState = StorageService.getVendorPackageStatus(currentUser);
  const activePkg = StorageService.getVendorActivePackage(currentUser);
  const perms = StorageService.getVendorEffectivePermissions(currentUser);
  const clauseCheck = StorageService.canVendorAccessDocumentAction(currentUser, 'clause_library');
  const savedDocsCheck = StorageService.canVendorAccessDocumentAction(currentUser, 'saved_docs');
  const clientsAccess = StorageService.canVendorAccessWorkspaceFeature(currentUser, 'client_management');
  const waseeqaAccess = StorageService.canVendorAccessWorkspaceFeature(currentUser, 'waseeqa_register');
  const riskAuditAccess = StorageService.canVendorAccessWorkspaceFeature(currentUser, 'risk_audit');
  const snippetsAccess = StorageService.canVendorAccessWorkspaceFeature(currentUser, 'custom_snippets');
  const templateReqAccess = StorageService.canVendorAccessWorkspaceFeature(currentUser, 'template_requests');
  const calcAccess = StorageService.canUserAccessFeature(currentUser, 'calculators');
  const resumeAccess = StorageService.canUserAccessFeature(currentUser, 'resume_builder');

  const vendorSubs = StorageService.getVendorSubscriptions(currentUser.id);
  const vendorPayments = StorageService.getVendorPayments(currentUser.id);
  const vendorRenewals = StorageService.getRenewalRequests(currentUser.id);
  const [waseeqaSyncNonce, setWaseeqaSyncNonce] = useState(0);
  const vendorNotifications = StorageService.getNotificationsForUser(currentUser);
  const upcomingDeadlines = StorageService.getUpcomingWaseeqaDeadlines(currentUser.id, 15);
  const latestPayment = vendorPayments[0];
  const pendingRenewalCount = vendorRenewals.filter((r) => r.status === 'pending').length;

  const used = currentUser.used_documents || 0;
  const max = currentUser.max_documents || 0;
  const percentUsed = max > 0 ? Math.min(100, Math.round((used / max) * 100)) : 0;

  // Standalone Vendor Sidebar Navigation & Modals
  const [activeSection, setActiveSectionInternal] = useState<VendorSectionKey>('overview');
  const [sectionHistory, setSectionHistory] = useState<VendorSectionKey[]>([]);
  const setActiveSection = React.useCallback((next: VendorSectionKey) => {
    setActiveSectionInternal((prev) => {
      if (prev !== next) {
        setSectionHistory((stack) => [...stack.slice(-20), prev]);
      }
      return next;
    });
  }, []);
  const pendingBalances = React.useMemo(
    () => StorageService.getPendingWaseeqaBalances(currentUser.id),
    [currentUser.id, waseeqaSyncNonce, activeSection]
  );
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isProfilePrintModalOpen, setIsProfilePrintModalOpen] = useState(false);
  const [isProfileCompleteWizardOpen, setIsProfileCompleteWizardOpen] = useState(false);
  const [profileCompleteNotice, setProfileCompleteNotice] = useState<string | null>(null);
  const [isRenewalModalOpen, setIsRenewalModalOpen] = useState(false);
  const [preselectedRenewalPkgId, setPreselectedRenewalPkgId] = useState<string | null>(null);
  const [userPasskeys, setUserPasskeys] = useState<BiometricCredentialRecord[]>(() =>
    BiometricAuthService.getEnrolledCredentials(currentUser.id)
  );
  const [bioBusy, setBioBusy] = useState(false);
  const [bioMessage, setBioMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [exportingOverviewPdfId, setExportingOverviewPdfId] = useState<string | null>(null);
  const [vendorReceiptPaymentId, setVendorReceiptPaymentId] = useState<string | null>(null);
  const vendorReceiptData = vendorReceiptPaymentId
    ? StorageService.getPaymentReceiptData(vendorReceiptPaymentId)
    : null;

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

  const handleQuickExportOverviewPdf = async (
    e: React.MouseEvent,
    doc: VendorGeneratedDocument
  ) => {
    e.stopPropagation();
    const pdfPerm = StorageService.canVendorAccessDocumentAction(currentUser, 'pdf', doc.template_id);
    if (!pdfPerm.allowed) return;
    setExportingOverviewPdfId(doc.id);
    try {
      await exportVendorDocumentToPdf(doc, currentUser, lang);
    } catch (err) {
      console.error('Dashboard PDF export failed:', err);
    } finally {
      setExportingOverviewPdfId(null);
    }
  };

  useEffect(() => {
    if (!externalFocusRequest) return;
    if (externalFocusRequest.tab) {
      if (externalFocusRequest.tab === 'subscription_history') {
        setActiveSection('package');
      } else {
        setActiveSection(externalFocusRequest.tab as VendorSectionKey);
      }
    }
    if (externalFocusRequest.openRenewal) {
      setPreselectedRenewalPkgId(externalFocusRequest.packageId || null);
      setIsRenewalModalOpen(true);
    }
    if (externalFocusRequest.categoryId || externalFocusRequest.subcategoryId || externalFocusRequest.templateId) {
      setActiveSection('drafting');
      setDraftingBrowseMode('categories');
      const cats = StorageService.getVendorPermittedCategories(currentUser);
      const allCats = StorageService.getCategories();
      const resolveFallbackCategory = (catId?: string | null): Category => {
        const match =
          (catId ? cats.find((c) => c.id === catId) : null) ||
          (catId ? allCats.find((c) => c.id === catId) : null);
        if (match) return match;
        return {
          id: catId || 'cat-property',
          name: 'Property & Real Estate Hub',
          name_ur: 'املاک و جائیداد پورٹل',
          icon: 'Home',
          description: 'Property documentation and bilingual agreements.',
          description_ur: 'املاک و جائیداد کے اردو اور انگریزی معاہدے و دستاویزات۔',
          sort_order: 1,
          is_active: true,
        };
      };

      const targetCat = externalFocusRequest.categoryId
        ? cats.find((c) => c.id === externalFocusRequest.categoryId) ||
          allCats.find((c) => c.id === externalFocusRequest.categoryId) ||
          null
        : null;
      setSelectedCategory(targetCat);

      const resolveDirectTemplate = (tplId: string, catId?: string, subId?: string): LegalFormTemplate | null => {
        const scoped = StorageService.getVendorPermittedTemplates(currentUser, catId, subId);
        const permittedMatch =
          scoped.find((t) => t.id === tplId) ||
          StorageService.getVendorPermittedTemplates(currentUser).find((t) => t.id === tplId) ||
          null;
        if (permittedMatch) return permittedMatch;

        const direct = StorageService.getLegalTemplateById(tplId);
        if (
          direct &&
          direct.is_active &&
          (!direct.workflow_status || direct.workflow_status === 'published') &&
          (isAdminAccount(currentUser) || direct.shared_with_vendors !== false)
        ) {
          return direct;
        }
        return null;
      };

      if (targetCat && externalFocusRequest.subcategoryId) {
        const subs = StorageService.getVendorPermittedSubcategories(currentUser, targetCat.id);
        const targetSub = subs.find((s) => s.id === externalFocusRequest.subcategoryId) || null;
        setSelectedSubcategory(targetSub);
        if (externalFocusRequest.templateId) {
          const targetTpl = resolveDirectTemplate(
            externalFocusRequest.templateId,
            targetCat.id,
            targetSub ? targetSub.id : undefined
          );
          const resolvedCat = targetTpl
            ? resolveFallbackCategory(targetTpl.category_id || targetCat.id)
            : targetCat;
          setSelectedCategory(resolvedCat);
          if (targetTpl && !targetSub) {
            setSelectedSubcategory(buildVirtualSubcategoryForCategory(resolvedCat));
          }
          setSelectedTemplate(targetTpl);
        } else {
          setSelectedTemplate(null);
        }
      } else if (externalFocusRequest.templateId) {
        const targetTpl = resolveDirectTemplate(externalFocusRequest.templateId, targetCat?.id);
        const resolvedCat = targetTpl
          ? resolveFallbackCategory(targetTpl.category_id || targetCat?.id)
          : targetCat;
        if (resolvedCat) {
          setSelectedCategory(resolvedCat);
          setSelectedSubcategory(targetTpl ? buildVirtualSubcategoryForCategory(resolvedCat) : null);
        } else {
          setSelectedSubcategory(null);
        }
        setSelectedTemplate(targetTpl);
      } else {
        setSelectedSubcategory(null);
        setSelectedTemplate(null);
      }
    }
  }, [externalFocusRequest?.nonce]);

  // Multi-level drafting state (strictly permitted categories/subcategories/templates)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<Subcategory | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<LegalFormTemplate | null>(null);

  const stepBackInternal = React.useCallback((): boolean => {
    if (selectedTemplate) {
      setSelectedTemplate(null);
      return true;
    }
    if (selectedCategory) {
      setSelectedCategory(null);
      return true;
    }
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
  }, [selectedTemplate, selectedCategory, sectionHistory, activeSection]);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(
      stepBackInternal,
      Boolean(selectedTemplate || selectedCategory || sectionHistory.length > 0 || activeSection !== 'overview')
    );
    return () => registerBackHandler(null, false);
  }, [registerBackHandler, stepBackInternal, selectedTemplate, selectedCategory, sectionHistory.length, activeSection]);
  const [preselectedClientForDraft, setPreselectedClientForDraft] = useState<ClientRecord | null>(null);
  const [clonedDraftData, setClonedDraftData] = useState<{
    templateId: string;
    values: Record<string, any>;
    nonce: number;
  } | null>(null);
  const [waseeqaPrefillRequest, setWaseeqaPrefillRequest] = useState<{
    doc: VendorGeneratedDocument;
    nonce: number;
  } | null>(null);
  const [draftingBrowseMode, setDraftingBrowseMode] = useState<'library' | 'categories'>('library');
  const [isTemplateLibraryModalOpen, setIsTemplateLibraryModalOpen] = useState(false);
  const [isTemplateRequestModalOpen, setIsTemplateRequestModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPropertyCatId, setSelectedPropertyCatId] = useState<PropertyDocCategoryId | 'all'>('all');
  const [selectedVehicleCatId, setSelectedVehicleCatId] = useState<VehicleDocCategoryId | null>(null);
  const [selectedBankBusinessCatId, setSelectedBankBusinessCatId] = useState<BankBusinessDocCategoryId | 'all'>('all');
  const [selectedCourtLegalCatId, setSelectedCourtLegalCatId] = useState<CourtLegalDocCategoryId | 'all'>('all');
  const [selectedOverseasCatId, setSelectedOverseasCatId] = useState<OverseasDocCategoryId | 'all'>('all');
  const [selectedTaxationCatId, setSelectedTaxationCatId] = useState<TaxationDocCategoryId | 'all'>('all');
  const [selectedLocalGovtCatId, setSelectedLocalGovtCatId] = useState<LocalGovtDocCategoryId | 'all'>('all');
  const [selectedCivicSectionId, setSelectedCivicSectionId] = useState<CivicIdentitySectionId | 'all'>('all');
  const [selectedEmploymentHrCatId, setSelectedEmploymentHrCatId] = useState<EmploymentHrDocCategoryId | 'all'>('all');
  const [selectedRevenueDeptCatId, setSelectedRevenueDeptCatId] = useState<RevenueDeptDocCategoryId | 'all'>('all');

  // Chamber Staff / Assistant Munshi management state
  const [chamberStaff, setChamberStaff] = useState<ChamberStaffMember[]>(() =>
    StorageService.getChamberStaff(currentUser.id)
  );
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);
  const [staffFullName, setStaffFullName] = useState('');
  const [staffRole, setStaffRole] = useState<ChamberStaffMember['role_title']>('Drafting Clerk (Munshi)');
  const [staffPhone, setStaffPhone] = useState('');

  // Document Preview Modal State
  const [previewState, setPreviewState] = useState<{
    isOpen: boolean;
    template: LegalFormTemplate | null;
    renderedText: string;
    formValues: Record<string, any>;
    existingDocument: VendorGeneratedDocument | null;
    overrideLanguage?: 'ur' | 'en';
  }>({
    isOpen: false,
    template: null,
    renderedText: '',
    formValues: {},
    existingDocument: null,
    overrideLanguage: undefined,
  });

  const [isClauseLibOpen, setIsClauseLibOpen] = useState(false);
  const [clauseTab, setClauseTab] = useState<'standard' | 'snippets'>('standard');
  const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [pageSetupCategory, setPageSetupCategory] = useState<Category | null>(null);
  const [printSettings, setPrintSettings] = useState<PrintSettings>(() => StorageService.getPrintSettings());

  const openPageSetup = (cat: Category | null = null) => {
    setPageSetupCategory(cat);
    setPrintSettings(StorageService.getPrintSettings(cat?.id));
    setIsPrintSettingsOpen(true);
  };

  const handleSavePrintSettings = (newSettings: PrintSettings) => {
    StorageService.savePrintSettings(newSettings, pageSetupCategory?.id);
    setPrintSettings(StorageService.getPrintSettings(pageSetupCategory?.id));
  };

  const handleApplyPrintSettingsToAllCategories = (newSettings: PrintSettings) => {
    const clean = StorageService.savePrintSettingsToAllCategories(newSettings);
    setPrintSettings(clean);
  };

  // Vendor's own saved documents (strict RLS isolation by currentUser.id)
  const [vendorDocuments, setVendorDocuments] = useState<VendorGeneratedDocument[]>(() =>
    StorageService.getVendorDocuments(currentUser.id)
  );
  const [clientCount, setClientCount] = useState<number>(
    () => StorageService.getClientsForUser(currentUser).length
  );

  // Sync documents and client directory count when vendor switches
  const [categorySyncTick, setCategorySyncTick] = useState(0);
  const [overviewCategorySearch, setOverviewCategorySearch] = useState('');
  const [overviewTemplateSearch, setOverviewTemplateSearch] = useState('');

  useEffect(() => {
    const handleCategoryRefresh = () => setCategorySyncTick((t) => t + 1);
    window.addEventListener('mae:categories-updated', handleCategoryRefresh);
    window.addEventListener('storage', handleCategoryRefresh);
    return () => {
      window.removeEventListener('mae:categories-updated', handleCategoryRefresh);
      window.removeEventListener('storage', handleCategoryRefresh);
    };
  }, []);

  const prevVendorUserIdRef = React.useRef<string>(currentUser.id);
  useEffect(() => {
    setVendorDocuments(StorageService.getVendorDocuments(currentUser.id));
    setClientCount(StorageService.getClientsForUser(currentUser).length);
    if (prevVendorUserIdRef.current !== currentUser.id) {
      prevVendorUserIdRef.current = currentUser.id;
      setSelectedCategory(null);
      setSelectedSubcategory(null);
      setSelectedTemplate(null);
      setPreselectedClientForDraft(null);
      setClonedDraftData(null);
      setWaseeqaPrefillRequest(null);
    }
  }, [currentUser.id]);

  // Permitted categories, subcategories & templates strictly evaluated via vendor package permissions
  void categorySyncTick;
  const permittedCategories = StorageService.getVendorPermittedCategories(currentUser);
  const allPermittedSubcategories = permittedCategories.flatMap((c) =>
    StorageService.getVendorPermittedSubcategories(currentUser, c.id)
  );
  const allPermittedTemplates = StorageService.getVendorPermittedTemplates(currentUser);

  const matchesCategoryQuery = (cat: Category, rawQuery: string) => {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return true;
    if (
      cat.name.toLowerCase().includes(q) ||
      cat.name_ur.toLowerCase().includes(q) ||
      (cat.description && cat.description.toLowerCase().includes(q)) ||
      (cat.description_ur && cat.description_ur.toLowerCase().includes(q))
    ) {
      return true;
    }
    return allPermittedSubcategories.some(
      (sub) =>
        sub.category_id === cat.id &&
        (sub.name.toLowerCase().includes(q) || sub.name_ur.toLowerCase().includes(q))
    );
  };

  const overviewFilteredCategories = permittedCategories.filter((cat) =>
    matchesCategoryQuery(cat, overviewCategorySearch)
  );

  const overviewTemplateMatches = (() => {
    const q = overviewTemplateSearch.trim().toLowerCase();
    if (!q) return [];
    return allPermittedTemplates.filter((tpl) => {
      const cat = permittedCategories.find((c) => c.id === tpl.category_id);
      const sub = allPermittedSubcategories.find((s) => s.id === tpl.subcategory_id);
      const haystack = [
        tpl.title,
        tpl.title_ur,
        tpl.description || '',
        tpl.language || '',
        cat?.name || '',
        cat?.name_ur || '',
        sub?.name || '',
        sub?.name_ur || '',
        ...(tpl.fields || []).map((f) => `${f.label || ''} ${f.label_ur || ''}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  })();

  const handleSelectTemplateFromLibrary = (
    tpl: LegalFormTemplate,
    cat: Category,
    sub: Subcategory
  ) => {
    setClonedDraftData(null);
    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setSelectedTemplate(tpl);
    setSearchQuery('');
    setOverviewTemplateSearch('');
    setIsTemplateLibraryModalOpen(false);
    setActiveSection('drafting');
  };

  const filteredCategories = permittedCategories.filter((cat) =>
    matchesCategoryQuery(cat, searchQuery)
  );

  useEffect(() => {
    setSelectedPropertyCatId('all');
    setSelectedVehicleCatId(null);
    setSelectedBankBusinessCatId('all');
    setSelectedCourtLegalCatId('all');
    setSelectedOverseasCatId('all');
    setSelectedTaxationCatId('all');
    setSelectedLocalGovtCatId('all');
    setSelectedCivicSectionId('all');
    setSelectedEmploymentHrCatId('all');
    setSelectedRevenueDeptCatId('all');
  }, [selectedCategory?.id]);

  const availableTemplates = selectedSubcategory
    ? StorageService.getVendorPermittedTemplates(
        currentUser,
        selectedSubcategory.category_id,
        selectedSubcategory.id || undefined
      )
    : selectedCategory
    ? StorageService.getVendorPermittedTemplates(currentUser, selectedCategory.id)
    : [];

  const propertyCategoryCounts = React.useMemo(() => {
    const counts: Record<PropertyDocCategoryId, number> = {
      'prop-residential': 0,
      'prop-commercial': 0,
      'prop-agricultural': 0,
      'prop-industrial': 0,
      'prop-mixed-use': 0,
      'prop-other-special': 0,
    };
    if (selectedCategory?.id !== 'cat-property') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplatePropertyCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const vehicleCategoryCounts = React.useMemo(() => {
    const counts: Record<VehicleDocCategoryId, number> = {
      'veh-car': 0,
      'veh-motorcycle': 0,
      'veh-jeep-suv': 0,
      'veh-van': 0,
      'veh-pickup': 0,
      'veh-truck': 0,
      'veh-bus-coaster': 0,
      'veh-tractor': 0,
      'veh-loader': 0,
      'veh-rickshaw': 0,
      'veh-trailer': 0,
      'veh-other': 0,
    };
    if (selectedCategory?.id !== 'cat-stamps') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateVehicleCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const bankBusinessCategoryCounts = React.useMemo(() => {
    const counts: Record<BankBusinessDocCategoryId, number> = {
      'bb-banking': 0,
      'bb-business': 0,
      'bb-commercial-premises': 0,
      'bb-money-payments': 0,
      'bb-affidavits': 0,
    };
    if (selectedCategory?.id !== 'cat-bank-business') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateBankBusinessCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const courtLegalCategoryCounts = React.useMemo(() => {
    const counts: Record<CourtLegalDocCategoryId, number> = {
      'ct-applications': 0,
      'ct-affidavits': 0,
      'ct-notices': 0,
      'ct-family-civil': 0,
      'ct-criminal-general': 0,
    };
    if (selectedCategory?.id !== 'cat-courts') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateCourtLegalCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const overseasCategoryCounts = React.useMemo(() => {
    const counts: Record<OverseasDocCategoryId, number> = {
      'ov-visa-immigration': 0,
      'ov-employment': 0,
      'ov-sponsorship': 0,
      'ov-travel-declarations': 0,
      'ov-property-poa': 0,
      'ov-personal-family': 0,
    };
    if (selectedCategory?.id !== 'cat-overseas') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateOverseasCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const taxationCategoryCounts = React.useMemo(() => {
    const counts: Record<TaxationDocCategoryId, number> = {
      'tax-income-fbr': 0,
      'tax-sales-business': 0,
      'tax-excise-vehicle': 0,
      'tax-property-other': 0,
      'tax-appeals-legal': 0,
    };
    if (selectedCategory?.id !== 'cat-taxation') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateTaxationCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const localGovtCategoryCounts = React.useMemo(() => {
    const counts: Record<LocalGovtDocCategoryId, number> = {
      'lg-admin': 0,
      'lg-building': 0,
      'lg-sanitation': 0,
      'lg-encroachment': 0,
      'lg-trade': 0,
      'lg-civil': 0,
      'lg-taxes': 0,
      'lg-appeals': 0,
    };
    if (selectedCategory?.id !== 'cat-local-govt') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateLocalGovtCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const civicSectionCounts = React.useMemo(() => {
    const counts: Record<CivicIdentitySectionId, number> = {
      'civ-nadra-cnic': 0,
      'civ-citizenship-identity': 0,
      'civ-passport-travel': 0,
      'civ-other-preserved': 0,
    };
    if (selectedCategory?.id !== 'cat-civic') return counts;
    for (const tpl of availableTemplates) {
      for (const sid of getCivicSectionsForTemplate(tpl)) {
        if (counts[sid] !== undefined) counts[sid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const employmentHrCategoryCounts = React.useMemo(() => {
    const counts: Record<EmploymentHrDocCategoryId, number> = {
      'emp-agreements': 0,
      'emp-appointment': 0,
      'emp-resignation': 0,
      'emp-salary': 0,
      'emp-labour-rights': 0,
      'emp-hr-management': 0,
    };
    if (selectedCategory?.id !== 'cat-employment-hr') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateEmploymentHrCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const revenueDeptCategoryCounts = React.useMemo(() => {
    const counts: Record<RevenueDeptDocCategoryId, number> = {
      'rev-patwari': 0,
      'rev-girdawar': 0,
      'rev-tehsildar': 0,
      'rev-ac': 0,
      'rev-partition': 0,
      'rev-maps': 0,
      'rev-courts': 0,
      'rev-other': 0,
    };
    if (selectedCategory?.id !== 'cat-patwar') return counts;
    for (const tpl of availableTemplates) {
      const catIds = getTemplateRevenueDeptCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [availableTemplates, selectedCategory?.id]);

  const filteredTemplates = availableTemplates
    .filter((t) => {
      if (
        selectedCategory?.id === 'cat-property' &&
        selectedPropertyCatId !== 'all' &&
        !getTemplatePropertyCategoryIds(t).includes(selectedPropertyCatId)
      ) {
        return false;
      }
      if (selectedCategory?.id === 'cat-stamps') {
        if (!selectedVehicleCatId) return false;
        if (!getTemplateVehicleCategoryIds(t).includes(selectedVehicleCatId)) {
          return false;
        }
      }
      if (
        selectedCategory?.id === 'cat-bank-business' &&
        selectedBankBusinessCatId !== 'all' &&
        !getTemplateBankBusinessCategoryIds(t).includes(selectedBankBusinessCatId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-courts' &&
        selectedCourtLegalCatId !== 'all' &&
        !getTemplateCourtLegalCategoryIds(t).includes(selectedCourtLegalCatId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-overseas' &&
        selectedOverseasCatId !== 'all' &&
        !getTemplateOverseasCategoryIds(t).includes(selectedOverseasCatId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-taxation' &&
        selectedTaxationCatId !== 'all' &&
        !getTemplateTaxationCategoryIds(t).includes(selectedTaxationCatId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-local-govt' &&
        selectedLocalGovtCatId !== 'all' &&
        !getTemplateLocalGovtCategoryIds(t).includes(selectedLocalGovtCatId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-civic' &&
        selectedCivicSectionId !== 'all' &&
        !getCivicSectionsForTemplate(t).includes(selectedCivicSectionId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-employment-hr' &&
        selectedEmploymentHrCatId !== 'all' &&
        !getTemplateEmploymentHrCategoryIds(t).includes(selectedEmploymentHrCatId)
      ) {
        return false;
      }
      if (
        selectedCategory?.id === 'cat-patwar' &&
        selectedRevenueDeptCatId !== 'all' &&
        !getTemplateRevenueDeptCategoryIds(t).includes(selectedRevenueDeptCatId)
      ) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        t.title_ur.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.description_ur.toLowerCase().includes(q) ||
        (t.serial_code || '').toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (selectedCategory?.id === 'cat-property') {
        const ordA = a.display_order ?? 9999;
        const ordB = b.display_order ?? 9999;
        return ordA - ordB;
      }
      if (selectedCategory?.id === 'cat-stamps') {
        const ordA = a.is_vehicle_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_vehicle_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-bank-business') {
        const ordA = a.is_bank_business_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_bank_business_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-courts') {
        const ordA = a.is_court_legal_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_court_legal_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-overseas') {
        const ordA = a.is_overseas_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_overseas_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-taxation') {
        const ordA = a.is_taxation_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_taxation_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-local-govt') {
        const ordA = a.is_local_govt_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_local_govt_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-employment-hr') {
        const ordA = a.is_employment_hr_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_employment_hr_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (selectedCategory?.id === 'cat-patwar') {
        const ordA = a.is_revenue_dept_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
        const ordB = b.is_revenue_dept_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      if (
        selectedCategory?.id === 'cat-govt-complaints' ||
        selectedCategory?.id === 'cat-utilities' ||
        selectedCategory?.id === 'cat-police-fia' ||
        selectedCategory?.id === 'cat-family-uc' ||
        selectedCategory?.id === 'cat-education' ||
        selectedCategory?.id === 'cat-agriculture'
      ) {
        const ordA = a.display_order ?? 9000;
        const ordB = b.display_order ?? 9000;
        if (ordA !== ordB) return ordA - ordB;
        return (a.title || '').localeCompare(b.title || '');
      }
      return 0;
    });

  const handleDocumentSaved = (_newDoc: VendorGeneratedDocument) => {
    const updated = StorageService.getVendorDocuments(currentUser.id);
    setVendorDocuments(updated);
    onUserUpdated?.();
  };

  const handleViewSavedDocument = (doc: VendorGeneratedDocument) => {
    const tpl = StorageService.getLegalTemplateById(doc.template_id);
    const mockTpl: LegalFormTemplate = tpl || {
      id: doc.template_id,
      category_id: doc.category_id,
      subcategory_id: doc.subcategory_id,
      title: doc.form_title,
      title_ur: doc.form_title_ur,
      description: '',
      description_ur: '',
      language: doc.language,
      version: doc.template_version,
      is_active: true,
      fixed_legal_text: doc.final_rendered_text,
      fields: [],
    };

    const cat = StorageService.getCategories().find((c) => c.id === doc.category_id) || {
      id: doc.category_id,
      name: doc.category_name,
      name_ur: doc.category_name_ur,
      icon: 'FileText',
      description: '',
      description_ur: '',
      sort_order: 1,
      is_active: true,
    };

    const sub = StorageService.getSubcategories().find((s) => s.id === doc.subcategory_id) || {
      id: doc.subcategory_id,
      category_id: doc.category_id,
      name: doc.subcategory_name,
      name_ur: doc.subcategory_name_ur,
      icon: 'FileText',
      description: '',
      description_ur: '',
      sort_order: 1,
      is_active: true,
    };

    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setPreviewState({
      isOpen: true,
      template: mockTpl,
      renderedText: doc.final_rendered_text,
      formValues: doc.form_values,
      existingDocument: doc,
    });
  };

  const handleCloneSavedDocument = (doc: VendorGeneratedDocument) => {
    const tpl = StorageService.getLegalTemplateById(doc.template_id);
    const resolvedTpl: LegalFormTemplate = tpl || {
      id: doc.template_id,
      category_id: doc.category_id,
      subcategory_id: doc.subcategory_id,
      title: doc.form_title,
      title_ur: doc.form_title_ur,
      description: '',
      description_ur: '',
      language: doc.language,
      version: doc.template_version,
      is_active: true,
      fixed_legal_text: doc.final_rendered_text,
      fields: [],
    };
    const cat = StorageService.getCategories().find((c) => c.id === doc.category_id) || {
      id: doc.category_id,
      name: doc.category_name,
      name_ur: doc.category_name_ur,
      icon: 'FileText',
      description: '',
      description_ur: '',
      sort_order: 1,
      is_active: true,
    };
    const sub = StorageService.getSubcategories().find((s) => s.id === doc.subcategory_id) || {
      id: doc.subcategory_id,
      category_id: doc.category_id,
      name: doc.subcategory_name,
      name_ur: doc.subcategory_name_ur,
      icon: 'FileText',
      description: '',
      description_ur: '',
      sort_order: 1,
      is_active: true,
    };

    const rawValues = doc.form_values && typeof doc.form_values === 'object' ? { ...doc.form_values } : {};
    delete rawValues.__execution_media;

    setPreselectedClientForDraft(null);
    setClonedDraftData({
      templateId: resolvedTpl.id,
      values: rawValues,
      nonce: Date.now(),
    });
    setSelectedCategory(cat);
    setSelectedSubcategory(sub);
    setSelectedTemplate(resolvedTpl);
    setSearchQuery('');
    setActiveSection('drafting');
  };

  const sidebarItems: Array<{
    key: VendorSectionKey;
    labelEn: string;
    labelUr: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    locked?: boolean;
  }> = [
    { key: 'overview', labelEn: 'Dashboard', labelUr: 'وینڈر ڈیش بورڈ', icon: LayoutDashboard },
    {
      key: 'drafting',
      labelEn: 'Legal Deeds & Forms',
      labelUr: 'وثائق و فارمز',
      icon: FileText,
      badge: permittedCategories.length || undefined,
    },
    {
      key: 'clients',
      labelEn: 'Client Management',
      labelUr: 'کلائنٹ مینجمنٹ',
      icon: BookUser,
      badge: clientCount || undefined,
      locked: !clientsAccess.allowed,
    },
    {
      key: 'waseeqa_register',
      labelEn: 'Waseeqa Register',
      labelUr: 'وثیقہ و ای اسٹامپ رجسٹر',
      icon: BookOpenCheck,
      locked: !waseeqaAccess.allowed,
    },
    {
      key: 'calculator',
      labelEn: 'Stamp Duty & Fees',
      labelUr: 'اسٹامپ ڈیوٹی کیلکولیٹر',
      icon: Calculator,
      locked: !calcAccess.allowed,
    },
    {
      key: 'saved_docs',
      labelEn: 'Saved Documents',
      labelUr: 'محفوظ مسودات',
      icon: Archive,
      badge: vendorDocuments.length || undefined,
      locked: !savedDocsCheck.allowed,
    },
    {
      key: 'clauses',
      labelEn: 'Clause Library',
      labelUr: 'شقوں کی لائبریری',
      icon: BookOpen,
      locked: !clauseCheck.allowed,
    },
    {
      key: 'risk_audit',
      labelEn: 'AI Risk Audit',
      labelUr: 'اے آئی رسک آڈٹ',
      icon: ShieldAlert,
      locked: !riskAuditAccess.allowed,
    },
    {
      key: 'qr_printing',
      labelEn: 'QR Printing – کیو آر پرنٹنگ',
      labelUr: 'کیو آر پرنٹنگ و اسکینر',
      icon: QrCode,
    },
    {
      key: 'package',
      labelEn: 'Package & Renewals',
      labelUr: 'پیکج و تجدید',
      icon: CreditCard,
      badge: pendingRenewalCount || undefined,
    },
    { key: 'profile', labelEn: 'My Profile', labelUr: 'میری پروفائل', icon: UserCheck },
  ];

  const currentMeta = sidebarItems.find((s) => s.key === activeSection) || sidebarItems[0];

  const vendorNavGroups: UnifiedNavGroup[] = [
    {
      id: 'chamber',
      labelEn: 'Chamber Workspace',
      labelUr: 'چیمبر ورک اسپیس',
      items: sidebarItems.map((i) => ({
        key: i.key,
        labelEn: i.labelEn,
        labelUr: i.labelUr,
        icon: i.icon,
        badge: i.badge,
        locked: i.locked,
      })),
    },
  ];

  const vendorSidebarFooterExtra = (
    <button
      type="button"
      onClick={onOpenResumeBuilder}
      className="w-full px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-amber-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
    >
      <Award className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
      <span>{isUrdu ? 'سی وی میکر' : 'Resume Builder'}</span>
      {!resumeAccess.allowed && <Lock className="w-3 h-3 text-rose-500 shrink-0" />}
    </button>
  );

  const vendorTopNotices = (
    <div className="space-y-4 mb-6 empty:hidden empty:mb-0">
      {check.allowed && pkgState.status === 'expiring_soon' && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                {pkgState.expiresToday
                  ? isUrdu
                    ? 'فوری اطلاع: آپ کے پیکج کی میعاد آج ختم ہو رہی ہے!'
                    : 'Urgent Reminder: Your Package Expires Today!'
                  : isUrdu
                  ? `یاددہانی: آپ کا پیکج ${pkgState.remainingDays} دن میں ختم ہونے والا ہے`
                  : `Expiry Reminder: Your Package Expires in ${pkgState.remainingDays} Day(s)`}
              </h4>
              <p className="leading-relaxed text-amber-800 dark:text-amber-200/90">
                {isUrdu
                  ? `پیکج "${currentUser.package_name}" کی آخری تاریخ ${currentUser.package_expiry_date} ہے۔ بلا تعطل سروس کے لیے پیشگی تجدید کی درخواست ارسال کریں۔`
                  : `Package "${currentUser.package_name}" expires on ${currentUser.package_expiry_date}. Submit a renewal request ahead of time for uninterrupted drafting.`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
            <a
              href={buildSupportWhatsAppHref(
                `Assalam-o-Alaikum Admin, main ${currentUser.full_name} (${currentUser.vendor_code || ''}) hoon. Mera package "${currentUser.package_name || ''}" (${pkgState.remainingDays} din baqi, expiry ${currentUser.package_expiry_date || ''}) renew karwana hai.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'واٹس ایپ ایڈمن' : 'WhatsApp Admin'}</span>
            </a>
            <button
              type="button"
              onClick={() => setIsRenewalModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'ابھی تجدید کی درخواست بھیجیں' : 'Request Renewal Now'}</span>
            </button>
          </div>
        </div>
      )}

      {!check.allowed && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-900 dark:text-rose-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                {isUrdu ? 'دستاویز سازی محدود ہے' : 'Drafting Access Paused / Restricted'}
              </h4>
              <p className="leading-relaxed">{isUrdu ? check.messageUr : check.messageEn}</p>
              <div className="text-[11px] font-mono text-rose-700 dark:text-rose-300 pt-1">
                {check.reason}
                {settings.contact_phone ? ` · ${isUrdu ? 'ہیلپ لائن:' : 'Helpline:'} ${settings.contact_phone}` : ''}
              </div>
            </div>
          </div>
          {(check.reason === 'PACKAGE_EXPIRED' || check.reason === 'NO_PACKAGE' || check.reason === 'LIMIT_REACHED') && (
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
              <a
                href={buildSupportWhatsAppHref(
                  `Assalam-o-Alaikum Admin, main ${currentUser.full_name} (${currentUser.vendor_code || ''}) hoon. Mera account/package (${check.reason}) renew aur active kar dein.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'واٹس ایپ رابطہ' : 'WhatsApp Support'}</span>
              </a>
              <button
                type="button"
                onClick={() => setIsRenewalModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'پیکج تجدید کی درخواست' : 'Submit Renewal Request'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  const isDirectDeedWorkspaceOpen = activeSection === 'drafting' && Boolean(selectedTemplate);
  const activeDirectCategory: Category | null = selectedTemplate
    ? selectedCategory ||
      StorageService.getCategories().find((c) => c.id === selectedTemplate.category_id) || {
        id: selectedTemplate.category_id || 'cat-property',
        name: 'Property & Real Estate Hub',
        name_ur: 'املاک و جائیداد پورٹل',
        icon: 'Home',
        description: '',
        description_ur: '',
        sort_order: 1,
        is_active: true,
      }
    : null;

  return (
    <>
      {isDirectDeedWorkspaceOpen && selectedTemplate && activeDirectCategory ? (
        <div className="w-full min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] bg-[#F4F2EC] dark:bg-slate-950 p-3 sm:p-4 flex flex-col overflow-hidden">
          <DynamicFormFiller
            key={
              clonedDraftData && clonedDraftData.templateId === selectedTemplate.id
                ? `${selectedTemplate.id}-${clonedDraftData.nonce}`
                : selectedTemplate.id
            }
            template={selectedTemplate}
            category={activeDirectCategory}
            subcategory={
              selectedSubcategory || buildVirtualSubcategoryForCategory(activeDirectCategory)
            }
            vendorId={currentUser.id}
            currentUser={currentUser}
            preselectedClient={preselectedClientForDraft}
            initialValues={
              clonedDraftData && clonedDraftData.templateId === selectedTemplate.id
                ? clonedDraftData.values
                : undefined
            }
            lang={lang}
            onBack={() => {
              setClonedDraftData(null);
              setSelectedTemplate(null);
              setSelectedSubcategory(null);
            }}
            onOpenTemplateLibrary={() => setIsTemplateLibraryModalOpen(true)}
            onPreviewDraft={(renderedText, formValues, overrideLanguage) => {
              if (!selectedCategory) setSelectedCategory(activeDirectCategory);
              if (!selectedSubcategory) {
                setSelectedSubcategory(buildVirtualSubcategoryForCategory(activeDirectCategory));
              }
              setPreviewState({
                isOpen: true,
                template: selectedTemplate,
                renderedText,
                formValues,
                existingDocument: null,
                overrideLanguage,
              });
            }}
          />
        </div>
      ) : (
      <UnifiedDashboardShell
        currentUser={currentUser}
        lang={lang}
        bannerId="vendor-banner-root"
        roleType="VENDOR"
        headline={
          isUrdu
            ? `ڈیش بورڈ ورک اسپیس — ${currentMeta.labelUr}`
            : `Dashboard Workspace — ${currentMeta.labelEn}`
        }
        badgeText={currentUser.package_name || (isUrdu ? 'کوئی پیکج نہیں' : 'No Package')}
        description={
          isUrdu
            ? `${currentUser.business_name || currentUser.full_name} · پیکج: ${currentUser.package_name || 'کوئی پیکج نہیں'} — نجی معاہدات، وثیقہ رجسٹر اور کلائنٹ ریکارڈ کا مکمل پورٹل ورک اسپیس۔`
            : `${currentUser.business_name || currentUser.full_name} · Package: ${currentUser.package_name || 'No Package'} — Complete workspace for private deeds, Waseeqa register, and client drafting.`
        }
        sealTag={`${currentUser.vendor_code || 'VENDOR'} · ${pkgState.status.replace('_', ' ').toUpperCase()}`}
        bannerActions={
          <>
            <button
              type="button"
              onClick={() => setIsTemplateLibraryModalOpen(true)}
              className="px-3.5 h-9 rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Search className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'ٹیمپلیٹ تلاش' : 'Search Templates'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsRenewalModalOpen(true)}
              className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'پیکج تجدید درخواست' : 'Request Renewal'}</span>
              {pendingRenewalCount > 0 && (
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded bg-white/95 text-amber-900 tabular-nums">
                  {pendingRenewalCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => openPageSetup(null)}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/45 hover:bg-emerald-950/65 border border-amber-300/50 text-amber-200 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{isUrdu ? 'پیج سیٹ اپ' : 'Page Setup'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsBackupModalOpen(true)}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/45 hover:bg-emerald-950/65 border border-emerald-200/45 text-emerald-100 text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Cloud className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>{isUrdu ? 'بیک اپ و کلاؤڈ' : 'Cloud & Backup'}</span>
            </button>
            {(onBack || sectionHistory.length > 0 || activeSection !== 'overview' || Boolean(selectedTemplate) || Boolean(selectedCategory)) && (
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
        bannerBottomBar={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-2 items-center">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                <FileText className="w-3.5 h-3.5" />
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <span className="font-mono tabular-nums text-amber-300">{allPermittedTemplates.length}+</span>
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
                  {isUrdu ? 'جمیل نوری نستعلیق اور انگریزی سپورٹ' : 'Jameel Noori Nastaleeq & English layout'}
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

            <VendorGlobalFileSearchBar
              currentUser={currentUser}
              lang={lang}
              onOpenHubFile={(page) => onOpenHubFile && onOpenHubFile(page)}
              onOpenCalculator={(tab) => onOpenCalculator && onOpenCalculator(tab)}
              onOpenSurveyCalculator={() => onOpenSurveyCalculator && onOpenSurveyCalculator()}
              onOpenLegalDraft={(tplId, catId) => {
                const tpl =
                  allPermittedTemplates.find((t) => t.id === tplId) ||
                  StorageService.getLegalTemplateById(tplId);
                if (!tpl) return;
                const cat =
                  permittedCategories.find((c) => c.id === (catId || tpl.category_id)) ||
                  StorageService.getCategories().find((c) => c.id === (catId || tpl.category_id));
                if (!cat) return;
                const sub =
                  allPermittedSubcategories.find((s) => s.id === tpl.subcategory_id) ||
                  buildVirtualSubcategoryForCategory(cat);
                handleSelectTemplateFromLibrary(tpl, cat, sub);
              }}
            />
          </div>
        }
        navGroups={vendorNavGroups}
        activeKey={activeSection}
        onSelectKey={(k) => {
          const sec = k as VendorSectionKey;
          setActiveSection(sec);
          if (sec !== 'drafting') {
            setSelectedTemplate(null);
          }
        }}
        sidebarFooterExtra={vendorSidebarFooterExtra}
        onExitToHome={onExitToHome}
        exitLabelEn="Public Portal"
        exitLabelUr="مرکزی صفحہ"
        topNotices={vendorTopNotices}
      >

          {/* ================================================================= */}
          {/* SECTION 1: OVERVIEW DASHBOARD */}
          {/* ================================================================= */}
          {activeSection === 'overview' && (
            <div className="space-y-6">
              {/* Direct Template Quick Search Bar (1-Click Launch into Drafting) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Search className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif truncate">
                        {isUrdu ? 'ڈائریکٹ ڈرافٹ / ٹیمپلیٹ تلاش' : 'Direct Draft / Template Search'}
                      </h3>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        ({allPermittedTemplates.length})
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
                        value={overviewTemplateSearch}
                        onChange={(e) => setOverviewTemplateSearch(e.target.value)}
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
                      {overviewTemplateSearch && (
                        <button
                          type="button"
                          onClick={() => setOverviewTemplateSearch('')}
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
                      onClick={() => setIsTemplateLibraryModalOpen(true)}
                      className="h-10 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>{isUrdu ? 'مکمل لائبریری' : 'Browse All'}</span>
                    </button>
                  </div>
                </div>

                {overviewTemplateSearch.trim() && (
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
                          onClick={() => setIsTemplateLibraryModalOpen(true)}
                          className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                        >
                          {isUrdu ? 'تمام نتائج لائبریری میں دیکھیں' : 'View all in library'}
                        </button>
                      )}
                    </div>

                    {overviewTemplateMatches.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                        {isUrdu
                          ? 'اس تلاش کے مطابق آپ کے پیکج میں کوئی ٹیمپلیٹ نہیں ملا۔'
                          : 'No templates in your active package match this search.'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {overviewTemplateMatches.slice(0, 8).map((tpl) => {
                          const cat = permittedCategories.find((c) => c.id === tpl.category_id);
                          const sub = allPermittedSubcategories.find((s) => s.id === tpl.subcategory_id);
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              disabled={!cat}
                              onClick={() => {
                                if (!cat) return;
                                handleSelectTemplateFromLibrary(
                                  tpl,
                                  cat,
                                  sub || buildVirtualSubcategoryForCategory(cat)
                                );
                              }}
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
                                {!check.allowed && <Lock className="w-3 h-3 shrink-0" />}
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

              {/* Upcoming Deal Deadlines & 11-Month Rent Renewals (15-Day Window) */}
              {upcomingDeadlines.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/70 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
                      <BellRing className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>
                        {isUrdu
                          ? `قریب آنے والی تاریخیں / بیعانہ و 11 ماہ کرایہ تجدید (${upcomingDeadlines.length})`
                          : `Upcoming Deal Deadlines, Bayana & 11-Month Rent Renewals (${upcomingDeadlines.length})`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('waseeqa_register')}
                      className="text-[11px] font-bold text-amber-900 dark:text-amber-300 underline hover:opacity-80"
                    >
                      {isUrdu ? 'وثیقہ رجسٹر کھولیں' : 'Open Waseeqa Register'}
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {upcomingDeadlines.slice(0, 4).map((d) => {
                      const rawPhone = (d.party_one_phone || '').replace(/\D/g, '');
                      const waDigits = rawPhone.startsWith('0')
                        ? `92${rawPhone.slice(1)}`
                        : rawPhone.startsWith('92')
                        ? rawPhone
                        : '';
                      const waMsg = [
                        `Assalam-o-Alaikum ${d.party_one_name},`,
                        `Reminder from ${currentUser.business_name || currentUser.full_name}`,
                        `Deed: ${d.deed_title} (${d.register_no})`,
                        d.due_label ? `Purpose: ${d.due_label}` : '',
                        `Due Date: ${d.due_date}`,
                      ]
                        .filter(Boolean)
                        .join('\n');
                      const waHref = waDigits
                        ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg)}`
                        : `https://wa.me/?text=${encodeURIComponent(waMsg)}`;
                      return (
                        <div
                          key={d.id}
                          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/80 dark:border-amber-800/50 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {d.party_one_name} · <span className="font-normal text-slate-600 dark:text-slate-300">{d.deed_title}</span>
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {d.due_date}
                              {d.due_label ? ` · ${d.due_label}` : ''}{' '}
                              <span
                                className={`font-bold ${
                                  d.days_remaining < 0
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : d.days_remaining <= 3
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-emerald-700 dark:text-emerald-400'
                                }`}
                              >
                                ({d.days_remaining < 0 ? `${Math.abs(d.days_remaining)}d overdue` : d.days_remaining === 0 ? 'Today' : `${d.days_remaining}d left`})
                              </span>
                            </div>
                          </div>
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>{isUrdu ? 'یاددہانی' : 'Remind'}</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Pending Udhaar / Balance Recovery Queue */}
              {pendingBalances.entries.length > 0 && (
                <div className="p-4 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800/60 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-rose-900 dark:text-rose-200">
                      <Wallet className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      <span>
                        {isUrdu
                          ? `بقایا وصولی / ادھار کھاتہ (${pendingBalances.entries.length})`
                          : `Pending Chamber Balances / Udhaar (${pendingBalances.entries.length})`}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-rose-700 dark:text-rose-300">
                        {formatPricePkr(pendingBalances.totalDuePkr)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('waseeqa_register')}
                      className="text-[11px] font-bold text-rose-900 dark:text-rose-300 underline hover:opacity-80"
                    >
                      {isUrdu ? 'مکمل کھاتہ کھولیں' : 'Open Full Register'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {pendingBalances.entries.slice(0, 4).map((entry) => {
                      const rawPhone = (entry.party_one_phone || '').replace(/\D/g, '');
                      const waDigits = rawPhone.startsWith('0')
                        ? `92${rawPhone.slice(1)}`
                        : rawPhone.startsWith('92')
                        ? rawPhone
                        : '';
                      const waMsg = [
                        `Assalam-o-Alaikum ${entry.party_one_name},`,
                        `Polite fee balance reminder from ${currentUser.business_name || currentUser.full_name}`,
                        `Deed: ${entry.deed_title} (${entry.register_no})`,
                        `Total Bill: ${formatPricePkr(entry.total_bill_pkr)}`,
                        `Paid: ${formatPricePkr(entry.amount_paid_pkr)}`,
                        `Pending Balance Due: ${formatPricePkr(entry.balance_due_pkr)}`,
                      ].join('\n');
                      const waHref = waDigits
                        ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waMsg)}`
                        : `https://wa.me/?text=${encodeURIComponent(waMsg)}`;

                      return (
                        <div
                          key={entry.id}
                          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200/80 dark:border-rose-800/50 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-slate-900 dark:text-white truncate">
                              {entry.party_one_name} ·{' '}
                              <span className="font-normal text-slate-600 dark:text-slate-300">
                                {entry.deed_title}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {entry.register_no} · {entry.entry_date} ·{' '}
                              <span className="font-bold text-rose-600 dark:text-rose-400">
                                Due {formatPricePkr(entry.balance_due_pkr)}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap"
                              title={isUrdu ? 'واٹس ایپ پر ادھار یاددہانی بھیجیں' : 'Send WhatsApp balance reminder'}
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>{isUrdu ? 'یاددہانی' : 'Remind'}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                StorageService.recordWaseeqaPayment(
                                  currentUser.id,
                                  entry.id,
                                  entry.balance_due_pkr
                                );
                                setWaseeqaSyncNonce((n) => n + 1);
                              }}
                              className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-[11px] whitespace-nowrap"
                              title={isUrdu ? 'مکمل بقایا وصول درج کریں' : 'Mark full balance received'}
                            >
                              {isUrdu ? '✓ وصول' : '✓ Mark Paid'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Asymmetric 12-Col Hero Chamber Spotlight + Subscription Capabilities */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left 7 cols: Chamber Identity, Quota Meter & Primary Draft CTA */}
                <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-white via-emerald-50/45 to-amber-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center flex-wrap gap-2 text-[11px] font-mono">
                      <span className="text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wide">
                        {isUrdu ? 'وثیقہ نویس چیمبر' : 'Deed Writer Chamber'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-300 font-semibold">
                        {currentUser.vendor_code || 'VENDOR'}
                      </span>
                      <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          pkgState.isExpired
                            ? 'text-rose-600 dark:text-rose-400'
                            : pkgState.status === 'expiring_soon'
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {pkgState.isExpired
                          ? isUrdu
                            ? 'میعاد ختم'
                            : 'Expired'
                          : pkgState.status === 'expiring_soon'
                          ? isUrdu
                            ? 'تجدید قریب'
                            : 'Expiring Soon'
                          : isUrdu
                          ? 'فعال اکاؤنٹ'
                          : 'Active Standing'}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-[26px] font-bold text-slate-900 dark:text-white font-serif leading-tight">
                      {currentUser.business_name || currentUser.full_name}
                    </h2>

                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
                      {isUrdu
                        ? 'فوری قانونی مسودہ سازی، متغیرات کے ذریعے خودکار پُرکاری، اے آئی قانونی رسک آڈٹ اور اسٹامپ پیپر پرنٹنگ کا مربوط ورک اسپیس۔'
                        : 'Prepare bilingual deeds, auto-fill client variables, run AI legal risk reviews, and print stamp-ready documents.'}
                    </p>
                  </div>

                  {/* Quota Consumption Meter */}
                  <div className="p-4 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200/90 dark:border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {isUrdu ? 'دستاویزات کوٹہ کا استعمال' : 'Monthly Document Quota Usage'}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                        {used} / {max}{' '}
                        <span className="text-emerald-700 dark:text-emerald-400">({percentUsed}%)</span>
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${
                          percentUsed >= 100
                            ? 'bg-rose-600'
                            : percentUsed >= 80
                            ? 'bg-amber-500'
                            : 'bg-emerald-600'
                        }`}
                        style={{ width: `${percentUsed}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      <span>
                        {check.remainingDocs} {isUrdu ? 'مسودات باقی دستیاب' : 'drafts remaining'}
                      </span>
                      <span>
                        {permittedCategories.length} {isUrdu ? 'اجازت یافتہ زمرہ جات' : 'permitted categories'}
                      </span>
                    </div>
                  </div>

                  {/* Primary Action Row */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setActiveSection('drafting')}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      <FileText className="w-4 h-4 shrink-0" />
                      <span>{isUrdu ? 'نیا قانونی مسودہ شروع کریں' : 'Start New Legal Draft'}</span>
                      {isUrdu ? <ArrowLeft className="w-3.5 h-3.5 shrink-0" /> : <ArrowRight className="w-3.5 h-3.5 shrink-0" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('saved_docs')}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Archive className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>{isUrdu ? 'محفوظ شدہ دستاویزات' : 'Saved Documents'}</span>
                    </button>

                    {clauseCheck.allowed && (
                      <button
                        type="button"
                        onClick={() => setActiveSection('clauses')}
                        className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-100 border border-slate-300 dark:border-slate-700 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                        <span>{isUrdu ? 'شقوں کی لائبریری' : 'Clause Library'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setActiveSection('risk_audit')}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-amber-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 border border-slate-300 dark:border-amber-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>{isUrdu ? 'اے آئی رسک آڈٹ' : 'AI Risk Audit'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('waseeqa_register')}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-emerald-300 border border-slate-300 dark:border-emerald-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <BookOpenCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>{isUrdu ? 'وثیقہ رجسٹر' : 'Waseeqa Register'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveSection('calculator')}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-sky-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-sky-300 border border-slate-300 dark:border-sky-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Calculator className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span>{isUrdu ? 'اسٹامپ ڈیوٹی کیلکولیٹر' : 'Stamp Duty Calc'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsTemplateRequestModalOpen(true)}
                      className="px-4 py-2.5 rounded-xl bg-white hover:bg-violet-50/70 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-violet-300 border border-slate-300 dark:border-violet-500/40 font-semibold text-xs inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FilePlus2 className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                      <span>{isUrdu ? 'نیا ٹیمپلیٹ درخواست' : 'Request Template'}</span>
                    </button>
                  </div>
                </div>

                {/* Right 5 cols: Package Tier & Feature Capabilities Matrix */}
                <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono uppercase text-slate-400 dark:text-slate-500 font-semibold">
                        {isUrdu ? 'فعال سبسکرپشن پلان' : 'Active Subscription Plan'}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif truncate mt-0.5">
                        {isUrdu && activePkg?.name_ur ? activePkg.name_ur : currentUser.package_name || 'No Package'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection('package')}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      {isUrdu ? 'تفصیلات' : 'Billing'}
                    </button>
                  </div>

                  {/* Capability 2x2 Grid (No Pill Clutter) */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {[
                      { label: isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ' : 'PDF Export', ok: perms.allow_pdf_download },
                      { label: isUrdu ? 'پرنٹ رسائی' : 'Direct Print', ok: perms.allow_print },
                      { label: isUrdu ? 'محفوظ آرکائیو' : 'Saved Archive', ok: perms.allow_saved_documents },
                      { label: isUrdu ? 'شقوں کی لائبریری' : 'Clause Library', ok: perms.allow_clause_library },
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

                  {/* Plan Metadata Strip */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        {isUrdu ? 'میعاد کی تاریخ' : 'Valid Until'}
                      </div>
                      <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                        {currentUser.package_expiry_date || 'N/A'}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-[11px] text-slate-400 dark:text-slate-500">
                        {isUrdu ? 'بقیہ ایام' : 'Remaining'}
                      </div>
                      <div
                        className={`font-mono font-bold tabular-nums mt-0.5 ${
                          pkgState.remainingDays <= 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : pkgState.remainingDays <= 7
                            ? 'text-amber-700 dark:text-amber-300'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {pkgState.remainingDays} {isUrdu ? 'دن' : 'Days'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Icon-Type Category Directory Paired Directly With Subscription Overview */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <LayoutGrid className="w-4 h-4 text-emerald-700 dark:text-amber-400 shrink-0" />
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white font-serif">
                        {isUrdu ? 'دستیاب قانونی کیٹیگریز (فوری کام شروع کریں)' : 'Work by Legal Category'}
                      </h3>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                        ·{' '}
                        {overviewCategorySearch.trim()
                          ? `${overviewFilteredCategories.length} / ${permittedCategories.length}`
                          : permittedCategories.length}{' '}
                        {isUrdu ? 'کیٹیگریز' : 'Categories'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isUrdu
                        ? 'اپنے پلان کے ساتھ دستیاب کسی بھی کیٹیگری کے آئیکن پر کلک کر کے اس میں مسودہ سازی شروع کریں۔'
                        : 'Select any category icon below alongside your subscription plan to work inside that category.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                    {permittedCategories.length > 0 && (
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input
                          type="search"
                          value={overviewCategorySearch}
                          onChange={(e) => setOverviewCategorySearch(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Escape' && overviewCategorySearch) {
                              setOverviewCategorySearch('');
                            }
                          }}
                          aria-label={isUrdu ? 'قانونی کیٹیگری تلاش کریں' : 'Search legal categories'}
                          placeholder={
                            isUrdu
                              ? 'کیٹیگری یا سروس تلاش کریں...'
                              : 'Search category or service...'
                          }
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl ps-9 pe-8 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 dark:focus:border-amber-400 transition-colors"
                        />
                        {overviewCategorySearch && (
                          <button
                            type="button"
                            onClick={() => setOverviewCategorySearch('')}
                            className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                            aria-label={isUrdu ? 'تلاش صاف کریں' : 'Clear category search'}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                        setSelectedTemplate(null);
                        setDraftingBrowseMode('categories');
                        setActiveSection('drafting');
                      }}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
                    >
                      {isUrdu ? 'تفصیلی منظر' : 'Full Directory'}
                    </button>
                  </div>
                </div>

                {permittedCategories.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                    {isUrdu
                      ? 'آپ کے موجودہ پیکج میں ابھی کوئی کیٹیگری تفویض نہیں کی گئی ہے۔'
                      : 'No deed categories are assigned to your current subscription package.'}
                  </div>
                ) : overviewFilteredCategories.length === 0 ? (
                  <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-center space-y-2.5">
                    <Search className="w-6 h-6 mx-auto text-slate-400" />
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isUrdu
                        ? `"${overviewCategorySearch}" سے مطابقت رکھنے والی کوئی کیٹیگری نہیں ملی۔`
                        : `No legal categories matched "${overviewCategorySearch}".`}
                    </p>
                    <button
                      type="button"
                      onClick={() => setOverviewCategorySearch('')}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-emerald-700 dark:text-amber-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      {isUrdu ? 'تلاش صاف کریں' : 'Clear Search'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                    {overviewFilteredCategories.map((cat) => {
                      const tplCount = StorageService.getVendorPermittedTemplates(currentUser, cat.id).length;
                      const accent = getVendorCategoryAccentStyles(cat.accent_color);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            if (cat.id === 'cat-calculators' && tplCount === 0) {
                              setActiveSection('calculator');
                              return;
                            }
                            setSelectedCategory(cat);
                            setSelectedSubcategory(null);
                            setSelectedTemplate(null);
                            setSearchQuery('');
                            setDraftingBrowseMode('categories');
                            setActiveSection('drafting');
                          }}
                          className={`group p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border border-slate-200/90 dark:border-slate-800 ${accent.hoverBorder} text-start transition-all flex flex-col justify-between gap-2.5 shadow-2xs`}
                        >
                          <div className="flex items-start justify-between gap-2 w-full">
                            {(() => {
                              const visualUrl =
                                getCategoryImageUrl(cat) ||
                                (cat.id === 'cat-stamps'
                                  ? HUB_CATEGORY_THUMBNAILS.stamps
                                  : cat.id === 'cat-bank-business'
                                  ? HUB_CATEGORY_THUMBNAILS.bank_business
                                  : cat.id === 'cat-courts'
                                  ? HUB_CATEGORY_THUMBNAILS.courts
                                  : cat.id === 'cat-overseas'
                                  ? HUB_CATEGORY_THUMBNAILS.overseas
                                  : cat.id === 'cat-taxation'
                                  ? HUB_CATEGORY_THUMBNAILS.taxation
                                  : cat.id === 'cat-local-govt'
                                  ? HUB_CATEGORY_THUMBNAILS.local_govt
                                  : cat.id === 'cat-employment-hr'
                                  ? HUB_CATEGORY_THUMBNAILS.employment_hr
                                  : cat.id === 'cat-utilities'
                                  ? HUB_CATEGORY_THUMBNAILS.utilities
                                  : cat.id === 'cat-police-fia'
                                  ? HUB_CATEGORY_THUMBNAILS.police_fia
                                  : cat.id === 'cat-family-uc'
                                  ? HUB_CATEGORY_THUMBNAILS.family_uc
                                  : cat.id === 'cat-education'
                                  ? HUB_CATEGORY_THUMBNAILS.education
                                  : cat.id === 'cat-agriculture'
                                  ? HUB_CATEGORY_THUMBNAILS.agriculture
                                  : cat.id === 'cat-govt-complaints'
                                  ? HUB_CATEGORY_THUMBNAILS.govt_complaints
                                  : undefined);
                              return (
                                <div
                                  className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden transition-transform group-hover:scale-105 ${
                                    visualUrl
                                      ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950'
                                      : accent.iconBox
                                  }`}
                                >
                                  {visualUrl
                                    ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', visualUrl)
                                    : renderCategoryIcon(cat.icon, 'w-5 h-5')}
                                </div>
                              );
                            })()}
                            <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-600 dark:group-hover:text-amber-400 transition-colors shrink-0 mt-1" />
                          </div>

                          <div className="min-w-0 w-full">
                            <div className="text-xs font-bold text-slate-900 dark:text-white font-serif leading-snug line-clamp-2 group-hover:text-emerald-800 dark:group-hover:text-amber-300">
                              {isUrdu ? cat.name_ur : cat.name}
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {isUrdu ? cat.name : cat.name_ur}
                            </div>
                            <div className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-1.5 pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80">
                              {cat.id === 'cat-calculators'
                                ? isUrdu
                                  ? `${tplCount > 0 ? `${tplCount} فارمز · ` : ''}ٹیکس و رقبہ کیلکولیٹرز`
                                  : `${tplCount > 0 ? `${tplCount} forms · ` : ''}Calculators`
                                : `${tplCount} ${isUrdu ? 'قانونی فائلیں' : 'files'}`}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* 4 Refined Executive KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {isUrdu ? 'موجودہ فیس و حیثیت' : 'Package Fee & Status'}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
                      <Building className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-2.5 truncate">
                    {latestPayment ? formatPricePkr(latestPayment.final_amount) : activePkg?.price_pkr || 'N/A'}
                  </div>
                  <div
                    className={`text-[11px] font-mono font-bold mt-1 ${
                      (currentUser.payment_status || latestPayment?.payment_status) === 'Paid'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : (currentUser.payment_status || latestPayment?.payment_status) === 'Partial'
                        ? 'text-sky-700 dark:text-sky-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {currentUser.payment_status || latestPayment?.payment_status || 'Pending'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {isUrdu ? 'محفوظ شدہ مسودات' : 'Saved Legal Drafts'}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                      <Archive className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-2">
                    {vendorDocuments.length}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {isUrdu ? 'سیریل نمبر ریکارڈز' : 'Sequential serial archive'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {isUrdu ? 'دستیاب زمرہ جات' : 'Authorized Categories'}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-500/10 border border-sky-200/70 dark:border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400 shrink-0">
                      <FolderCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white font-mono tabular-nums mt-2">
                    {permittedCategories.length}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    {isUrdu ? 'فوری مسودہ سازی دستیاب' : 'Ready for instant drafting'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      {isUrdu ? 'بقیہ دستاویزات کوٹہ' : 'Available Quota'}
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200/70 dark:border-violet-500/30 flex items-center justify-center text-violet-700 dark:text-violet-400 shrink-0">
                      <FileCheck className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-bold font-mono tabular-nums mt-2">
                    <span className={check.remainingDocs <= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-400'}>
                      {check.remainingDocs}
                    </span>
                    <span className="text-xs font-sans text-slate-400"> / {max}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                    {isUrdu ? `آغاز: ${currentUser.package_start_date || 'N/A'}` : `Since ${currentUser.package_start_date || 'N/A'}`}
                  </div>
                </div>
              </div>

              {/* Instant Predefined Templates Quick-Launch (Vehicle Sale, Tenancy, Affidavit, Settlement) */}
              {allPermittedTemplates.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                        {isUrdu ? 'پری ڈیفائنڈ دستاویز ٹیمپلیٹس (فوری انتخاب)' : 'Predefined Document Templates Library'}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isUrdu
                          ? 'کسی بھی ریڈی میڈ معاہدے یا اقرار نامے پر کلک کر کے ڈائنامک فیلڈز خودکار پُر کریں'
                          : 'Pick a predefined deed to auto-populate the drafting form with its dynamic variable fields.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(null);
                        setSelectedSubcategory(null);
                        setSelectedTemplate(null);
                        setDraftingBrowseMode('library');
                        setActiveSection('drafting');
                      }}
                      className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Library className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'مکمل ٹیمپلیٹ لائبریری' : 'Open Template Library'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {(() => {
                      const featuredIds = [
                        'tpl-priv-vehicle-sale',
                        'tpl-ten-res',
                        'tpl-aff-general',
                        'tpl-priv-settlement',
                      ];
                      const quickPicks = featuredIds
                        .map((fid) => allPermittedTemplates.find((t) => t.id === fid))
                        .filter((t): t is LegalFormTemplate => Boolean(t));
                      const list = quickPicks.length > 0 ? quickPicks : allPermittedTemplates.slice(0, 4);

                      return list.map((tpl) => {
                        const cat = permittedCategories.find((c) => c.id === tpl.category_id);
                        const sub = allPermittedSubcategories.find((s) => s.id === tpl.subcategory_id);
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            disabled={!check.allowed}
                            onClick={() => {
                              if (cat) {
                                handleSelectTemplateFromLibrary(
                                  tpl,
                                  cat,
                                  sub || buildVirtualSubcategoryForCategory(cat)
                                );
                              }
                            }}
                            className="group p-4 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50/40 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-amber-400/60 text-start transition-all shadow-2xs flex flex-col justify-between gap-2.5 disabled:opacity-60"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400 w-full">
                              <span className="truncate">{tpl.language.toUpperCase()} · {tpl.fields.length} vars</span>
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 dark:group-hover:text-amber-400 shrink-0" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white font-serif line-clamp-1 group-hover:text-emerald-800 dark:group-hover:text-amber-300">
                                {isUrdu ? tpl.title_ur : tpl.title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                                {isUrdu ? tpl.title : tpl.title_ur}
                              </div>
                            </div>
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              {/* Recent Drafts + Recent Vendor Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                      <span>{isUrdu ? 'حالیہ تیار شدہ دستاویزات' : 'My Recent Documents'}</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveSection('saved_docs')}
                      className="text-xs text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                    >
                      {isUrdu ? 'سب دیکھیں' : 'View All'}
                    </button>
                  </div>
                  {vendorDocuments.length === 0 ? (
                    <div className="p-8 text-center space-y-3 my-auto">
                      <FolderOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isUrdu ? 'ابھی کوئی دستاویز تیار نہیں کی گئی۔' : 'No saved documents generated yet.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveSection('drafting')}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold transition-colors"
                      >
                        {isUrdu ? 'پہلی دستاویز تیار کریں' : 'Create First Draft'}
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {vendorDocuments.slice(0, 5).map((doc) => {
                        const pdfPerm = StorageService.canVendorAccessDocumentAction(
                          currentUser,
                          'pdf',
                          doc.template_id
                        );
                        const isExporting = exportingOverviewPdfId === doc.id;
                        return (
                          <div
                            key={doc.id}
                            onClick={() => handleViewSavedDocument(doc)}
                            className="p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer flex items-center justify-between gap-3 text-xs transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 dark:text-white truncate">
                                {isUrdu ? doc.form_title_ur : doc.form_title}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                                {doc.serial_number} · {doc.created_at.split('T')[0]}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={isExporting || !pdfPerm.allowed}
                                onClick={(e) => handleQuickExportOverviewPdf(e, doc)}
                                title={
                                  !pdfPerm.allowed
                                    ? isUrdu
                                      ? pdfPerm.messageUr
                                      : pdfPerm.messageEn
                                    : isUrdu
                                    ? 'پرنٹ ایبل پی ڈی ایف ڈاؤن لوڈ کریں'
                                    : 'Export Printable PDF'
                                }
                                className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                                  pdfPerm.allowed
                                    ? 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 disabled:opacity-60'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                                }`}
                              >
                                {isExporting ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : pdfPerm.allowed ? (
                                  <Download className="w-3 h-3" />
                                ) : (
                                  <Lock className="w-3 h-3 text-rose-500" />
                                )}
                                <span>{isUrdu ? 'پی ڈی ایف' : 'PDF'}</span>
                              </button>
                              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                                {isUrdu ? 'کھولیں' : 'Open'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden flex flex-col">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      <span>{isUrdu ? 'میری اطلاعات و یاددہانی' : 'My Alerts & Expiry Notices'}</span>
                    </h3>
                    {vendorNotifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          StorageService.markAllNotificationsRead(currentUser);
                          onUserUpdated?.();
                        }}
                        className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-semibold"
                      >
                        {isUrdu ? 'سب پڑھی ہوئی' : 'Mark all read'}
                      </button>
                    )}
                  </div>
                  {vendorNotifications.length === 0 ? (
                    <div className="p-8 text-center space-y-2 my-auto">
                      <CheckCircle2 className="w-8 h-8 text-emerald-300 dark:text-emerald-700 mx-auto" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isUrdu ? 'کوئی نئی اطلاع موجود نہیں۔' : 'You are all caught up — no pending alerts.'}
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                      {vendorNotifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs ${
                            n.is_read
                              ? 'opacity-75'
                              : 'bg-amber-50/70 dark:bg-amber-500/5'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {isUrdu ? n.title_ur : n.title_en}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {n.created_at.split('T')[0]}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 mt-1">
                            {isUrdu ? n.message_ur : n.message_en}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION 2: PERMITTED LEGAL FORMS DRAFTING FLOW */}
          {/* ================================================================= */}
          {activeSection === 'drafting' && (
            <>
              {preselectedClientForDraft && !selectedTemplate && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5">
                    <BookUser className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {isUrdu ? 'منتخب کلائنٹ برائے آٹو فل:' : 'Active Client Selected for Drafting:'}{' '}
                        {preselectedClientForDraft.full_name} ({preselectedClientForDraft.client_code})
                      </span>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {isUrdu
                          ? 'ذیل میں کوئی بھی قانونی فارم منتخب کریں، کلائنٹ کا ڈیٹا خودکار پُر ہو جائے گا۔'
                          : 'Pick any deed or Legal Brief template below — client contact, address & tax IDs will auto-fill.'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreselectedClientForDraft(null)}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-[11px] font-semibold whitespace-nowrap shrink-0"
                  >
                    {isUrdu ? 'کلائنٹ ہٹائیں' : 'Clear Selection'}
                  </button>
                </div>
              )}

              {selectedTemplate ? (() => {
                const resolvedActiveCategory: Category =
                  selectedCategory ||
                  StorageService.getCategories().find((c) => c.id === selectedTemplate.category_id) || {
                    id: selectedTemplate.category_id || 'cat-property',
                    name: 'Property & Real Estate Hub',
                    name_ur: 'املاک و جائیداد پورٹل',
                    icon: 'Home',
                    description: '',
                    description_ur: '',
                    sort_order: 1,
                    is_active: true,
                  };
                return (
                <DynamicFormFiller
                  key={
                    clonedDraftData && clonedDraftData.templateId === selectedTemplate.id
                      ? `${selectedTemplate.id}-${clonedDraftData.nonce}`
                      : selectedTemplate.id
                  }
                  template={selectedTemplate}
                  category={resolvedActiveCategory}
                  subcategory={
                    selectedSubcategory || buildVirtualSubcategoryForCategory(resolvedActiveCategory)
                  }
                  vendorId={currentUser.id}
                  currentUser={currentUser}
                  preselectedClient={preselectedClientForDraft}
                  initialValues={
                    clonedDraftData && clonedDraftData.templateId === selectedTemplate.id
                      ? clonedDraftData.values
                      : undefined
                  }
                  lang={lang}
                  onBack={() => {
                    setClonedDraftData(null);
                    setSelectedTemplate(null);
                    setSelectedSubcategory(null);
                  }}
                  onOpenTemplateLibrary={() => setIsTemplateLibraryModalOpen(true)}
                  onPreviewDraft={(renderedText, formValues, overrideLanguage) => {
                    setPreviewState({
                      isOpen: true,
                      template: selectedTemplate,
                      renderedText,
                      formValues,
                      existingDocument: null,
                      overrideLanguage,
                    });
                  }}
                />
                );
              })() : selectedCategory ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
                  {/* Master Header (Deed Hukam Files Style — Direct Category Files, Zero Sub-Categories) */}
                  <div className="px-5 py-4 border-b border-emerald-900/40 bg-emerald-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <span className="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
                        {renderCategoryIcon(selectedCategory.icon, 'w-5 h-5')}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-base sm:text-xl font-extrabold leading-snug">
                          {isUrdu ? selectedCategory.name_ur : selectedCategory.name}
                        </h3>
                        <p className="text-xs text-emerald-100/90 leading-relaxed line-clamp-2 max-w-2xl">
                          {isUrdu ? selectedCategory.description_ur : selectedCategory.description}
                        </p>
                        <div className="text-xs text-amber-300 font-mono tabular-nums pt-0.5">
                          {(() => {
                            let urduVerCount = 0;
                            let enVerCount = 0;
                            for (const tpl of filteredTemplates) {
                              const variants = getTemplateVariants(tpl);
                              if (variants.some((v) => v.language === 'ur')) urduVerCount += 1;
                              if (variants.some((v) => v.language === 'en')) enVerCount += 1;
                            }
                            if (filteredTemplates.length > 0 && (urduVerCount > 0 || enVerCount > 0)) {
                              return isUrdu
                                ? `${filteredTemplates.length} فائلیں · ${urduVerCount} اردو + ${enVerCount} انگریزی ورژنز`
                                : `${filteredTemplates.length} Files · ${urduVerCount} Urdu + ${enVerCount} English Versions`;
                            }
                            return isUrdu
                              ? `${filteredTemplates.length} براہِ راست فائلیں — کلک کر کے فوری کھولیں`
                              : `${filteredTemplates.length} Direct Files — Click to Open`;
                          })()}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => openPageSetup(selectedCategory)}
                        className="px-3 h-9 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300" />
                        <span>{isUrdu ? 'پیج سیٹ اپ' : 'Page Setup'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory(null);
                          setSelectedSubcategory(null);
                          setSearchQuery('');
                        }}
                        className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                        <span>{isUrdu ? 'واپس' : 'Back'}</span>
                      </button>
                    </div>
                  </div>

                  {/* 6 Main Property Categories Bar (Category 1 Only — Zero Subcategories) */}
                  {selectedCategory.id === 'cat-property' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'پراپرٹی کیٹیگریز (1 تا 6) — متعلقہ پراپرٹی قسم منتخب کریں'
                              : 'Property Categories (1–6) — Select Property Type'}
                          </h4>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            {isUrdu
                              ? 'بغیر کسی ذیلی کیٹیگری کے ہر پراپرٹی قسم کے اردو و انگریزی معاہدے براہِ راست کھولیں۔'
                              : 'Open Urdu & English property agreements directly under each category — zero subcategories.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedPropertyCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedPropertyCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام معاہدے (${availableTemplates.length})`
                            : `All Agreements (${availableTemplates.length})`}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                        {PROPERTY_DOC_CATEGORIES.map((pCat) => {
                          const isActive = selectedPropertyCatId === pCat.id;
                          const count = propertyCategoryCounts[pCat.id] || 0;
                          const renderPropCatIcon = () => {
                            switch (pCat.icon) {
                              case 'Home':
                                return <Home className="w-4 h-4" />;
                              case 'Building2':
                                return <Building2 className="w-4 h-4" />;
                              case 'Trees':
                                return <Sprout className="w-4 h-4" />;
                              case 'Factory':
                                return <Factory className="w-4 h-4" />;
                              case 'Layers':
                                return <Layers className="w-4 h-4" />;
                              default:
                                return <Sparkles className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={pCat.id}
                              type="button"
                              onClick={() =>
                                setSelectedPropertyCatId(isActive ? 'all' : pCat.id)
                              }
                              className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                                  }`}
                                >
                                  {renderPropCatIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-emerald-900 text-amber-300'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {pCat.orderNumber}. {isUrdu ? pCat.name_ur : pCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate ${
                                    isActive
                                      ? 'text-emerald-100'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? pCat.name : pCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Category 4: Vehicles — 12 Vehicle Types (Click 1–12 to open its files) */}
                  {selectedCategory.id === 'cat-stamps' && (
                    selectedVehicleCatId === null ? (
                      <div className="p-5 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-4">
                        <div>
                          <h4 className="text-sm sm:text-base font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'گاڑیوں کی اقسام (1 تا 12) — متعلقہ گاڑی پر کلک کر کے اس کی فائلیں کھولیں'
                              : 'Vehicle Types (1–12) — Click Any Vehicle Type to Open Its Files'}
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            {isUrdu
                              ? 'کسی بھی گاڑی (1 تا 12) پر کلک کریں تو صرف اسی گاڑی کے اردو اور انگریزی معاہدے کھلیں گے۔'
                              : 'Select any vehicle type (1–12) below to open its Urdu & English agreements.'}
                          </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                          {VEHICLE_DOC_CATEGORIES.map((vCat) => {
                            const count = vehicleCategoryCounts[vCat.id] || 0;
                            const renderVehCatIcon = () => {
                              switch (vCat.icon) {
                                case 'Bike':
                                  return <Bike className="w-5 h-5" />;
                                case 'CarFront':
                                  return <CarFront className="w-5 h-5" />;
                                case 'BusFront':
                                  return <BusFront className="w-5 h-5" />;
                                case 'Truck':
                                  return <Truck className="w-5 h-5" />;
                                case 'Bus':
                                  return <Bus className="w-5 h-5" />;
                                case 'Tractor':
                                  return <Tractor className="w-5 h-5" />;
                                case 'Wrench':
                                  return <Wrench className="w-5 h-5" />;
                                case 'Navigation':
                                  return <Navigation className="w-5 h-5" />;
                                case 'Container':
                                  return <Container className="w-5 h-5" />;
                                default:
                                  return <Car className="w-5 h-5" />;
                              }
                            };
                            return (
                              <button
                                key={vCat.id}
                                type="button"
                                onClick={() => {
                                  setSearchQuery('');
                                  setSelectedVehicleCatId(vCat.id);
                                }}
                                className="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800/90 text-start transition-all cursor-pointer flex flex-col justify-between gap-3 shadow-2xs hover:shadow-sm"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 group-hover:bg-emerald-800 group-hover:text-amber-300 flex items-center justify-center shrink-0 transition-colors">
                                    {renderVehCatIcon()}
                                  </span>
                                  <span className="text-[11px] font-mono font-bold tabular-nums px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800">
                                    {count} {isUrdu ? 'فائلیں' : 'Files'}
                                  </span>
                                </div>
                                <div className="min-w-0 space-y-1">
                                  <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                                    {vCat.orderNumber}. {isUrdu ? vCat.name_ur : vCat.name}
                                  </div>
                                  <div className="text-[11px] font-semibold text-emerald-800 dark:text-amber-300">
                                    {isUrdu ? vCat.name : vCat.name_ur}
                                  </div>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                    {isUrdu ? vCat.description_ur : vCat.description}
                                  </p>
                                </div>
                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-bold text-emerald-800 dark:text-amber-300">
                                  <span>{isUrdu ? 'فائلیں کھولیں' : 'Open Files'}</span>
                                  {isUrdu ? (
                                    <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                                  ) : (
                                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (() => {
                      const activeVeh = VEHICLE_DOC_CATEGORIES.find((v) => v.id === selectedVehicleCatId);
                      return (
                        <div className="px-5 py-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 border-b border-emerald-200 dark:border-emerald-900/60 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0">
                              <Car className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <h4 className="text-sm font-extrabold text-emerald-950 dark:text-emerald-100 truncate">
                                {activeVeh ? `${activeVeh.orderNumber}. ${isUrdu ? activeVeh.name_ur : activeVeh.name}` : ''}
                              </h4>
                              <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                                {activeVeh ? (isUrdu ? activeVeh.name : activeVeh.name_ur) : ''} ·{' '}
                                <span className="font-mono font-bold tabular-nums">
                                  {filteredTemplates.length} {isUrdu ? 'فائلیں' : 'Files'}
                                </span>
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery('');
                              setSelectedVehicleCatId(null);
                            }}
                            className="px-3.5 h-9 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-amber-300 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                          >
                            {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
                            <span>{isUrdu ? 'واپس 12 اقسامِ گاڑیاں' : 'Back to 12 Vehicle Types'}</span>
                          </button>
                        </div>
                      );
                    })()
                  )}

                  {/* Category 8: Banking & Business Documentation — 5 Direct Sections (Zero Subcategories) */}
                  {selectedCategory.id === 'cat-bank-business' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'بینکنگ اور کاروباری دستاویزات (1 تا 5) — متعلقہ سیکشن منتخب کریں'
                              : 'Banking & Business Documentation (1–5) — Select Document Section'}
                          </h4>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            {isUrdu
                              ? 'بغیر کسی ذیلی کیٹیگری کے تمام بینکنگ، کاروباری معاہدے، دکان/دفتر، ادائیگیاں اور بیاناتِ حلفی براہِ راست کھولیں۔'
                              : 'Open Urdu & English banking applications, business agreements, shop/office deeds, payment receipts & affidavits directly — zero subcategories.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedBankBusinessCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedBankBusinessCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                        {BANK_BUSINESS_DOC_CATEGORIES.map((bbCat) => {
                          const isActive = selectedBankBusinessCatId === bbCat.id;
                          const count = bankBusinessCategoryCounts[bbCat.id] || 0;
                          const renderBBIcon = () => {
                            switch (bbCat.icon) {
                              case 'Landmark':
                                return <Landmark className="w-4 h-4" />;
                              case 'Briefcase':
                                return <Briefcase className="w-4 h-4" />;
                              case 'Store':
                                return <Store className="w-4 h-4" />;
                              case 'Banknote':
                                return <Banknote className="w-4 h-4" />;
                              default:
                                return <ShieldCheck className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={bbCat.id}
                              type="button"
                              onClick={() =>
                                setSelectedBankBusinessCatId(isActive ? 'all' : bbCat.id)
                              }
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderBBIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {bbCat.orderNumber}. {isUrdu ? bbCat.name_ur : bbCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive
                                      ? 'text-emerald-100'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? bbCat.name : bbCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Category 6: Court & Legal Documentation — 5 Direct Sections */}
                  {selectedCategory.id === 'cat-courts' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'عدالتی و قانونی دستاویزات (1 تا 5) — متعلقہ سیکشن منتخب کریں'
                              : 'Court & Legal Documentation (1–5) — Select Document Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCourtLegalCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedCourtLegalCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                        {COURT_LEGAL_DOC_CATEGORIES.map((clCat) => {
                          const isActive = selectedCourtLegalCatId === clCat.id;
                          const count = courtLegalCategoryCounts[clCat.id] || 0;
                          const renderClIcon = () => {
                            switch (clCat.icon) {
                              case 'Gavel':
                                return <Gavel className="w-4 h-4" />;
                              case 'ShieldCheck':
                                return <ShieldCheck className="w-4 h-4" />;
                              case 'FileText':
                                return <FileText className="w-4 h-4" />;
                              case 'Scale':
                                return <Scale className="w-4 h-4" />;
                              default:
                                return <ShieldAlert className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={clCat.id}
                              type="button"
                              onClick={() => setSelectedCourtLegalCatId(isActive ? 'all' : clCat.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderClIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {clCat.orderNumber}. {isUrdu ? clCat.name_ur : clCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? clCat.name : clCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Category 9: Overseas & Immigration Documentation — 6 Direct Sections */}
                  {selectedCategory.id === 'cat-overseas' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'بیرونِ ملک و امیگریشن دستاویزات (1 تا 6) — متعلقہ سیکشن منتخب کریں'
                              : 'Overseas & Immigration Documentation (1–6) — Select Document Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedOverseasCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedOverseasCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                        {OVERSEAS_DOC_CATEGORIES.map((ovsCat) => {
                          const isActive = selectedOverseasCatId === ovsCat.id;
                          const count = overseasCategoryCounts[ovsCat.id] || 0;
                          const renderOvsIcon = () => {
                            switch (ovsCat.icon) {
                              case 'Globe2':
                                return <Globe2 className="w-4 h-4" />;
                              case 'Briefcase':
                                return <Briefcase className="w-4 h-4" />;
                              case 'ShieldCheck':
                                return <ShieldCheck className="w-4 h-4" />;
                              case 'Plane':
                                return <Plane className="w-4 h-4" />;
                              case 'FileSignature':
                                return <FileSignature className="w-4 h-4" />;
                              default:
                                return <Users className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={ovsCat.id}
                              type="button"
                              onClick={() => setSelectedOverseasCatId(isActive ? 'all' : ovsCat.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderOvsIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {ovsCat.orderNumber}. {isUrdu ? ovsCat.name_ur : ovsCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? ovsCat.name : ovsCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Category 10: Taxation, Excise & Income Tax Affairs — 5 Direct Sections */}
                  {selectedCategory.id === 'cat-taxation' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'ٹیکس، ایکسائز و ٹیکسیشن امور (A تا E) — متعلقہ سیکشن منتخب کریں'
                              : 'Taxation, Excise & Income Tax Affairs (A–E) — Select Document Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedTaxationCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedTaxationCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                        {TAXATION_DOC_CATEGORIES.map((taxCat) => {
                          const isActive = selectedTaxationCatId === taxCat.id;
                          const count = taxationCategoryCounts[taxCat.id] || 0;
                          const renderTaxIcon = () => {
                            switch (taxCat.icon) {
                              case 'FileCheck':
                                return <FileCheck className="w-4 h-4" />;
                              case 'Receipt':
                                return <Receipt className="w-4 h-4" />;
                              case 'Car':
                                return <Car className="w-4 h-4" />;
                              case 'Landmark':
                                return <Landmark className="w-4 h-4" />;
                              default:
                                return <Scale className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={taxCat.id}
                              type="button"
                              onClick={() => setSelectedTaxationCatId(isActive ? 'all' : taxCat.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderTaxIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {taxCat.groupCode}. {isUrdu ? taxCat.name_ur : taxCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? taxCat.name : taxCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          {isUrdu
                            ? 'اہم وضاحت: یہ نجی قانونی درخواستیں اور ورکنگ ڈرافٹس ہیں، سرکاری FBR/ایکسائز فارم نہیں۔ لازمی آن لائن فائلنگ FBR IRIS یا متعلقہ صوبائی پورٹل سے ہی مکمل ہوتی ہے۔'
                            : 'Notice: Privately prepared legal applications & working drafts—not official FBR/Excise forms. Mandatory electronic filing must be completed via FBR IRIS or the relevant provincial portal.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Category 11: Local Government & Municipal Services — 8 Direct Sections (A–H) */}
                  {selectedCategory.id === 'cat-local-govt' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'لوکل گورنمنٹ و میونسپل سروسز (A تا H) — متعلقہ سیکشن منتخب کریں'
                              : 'Local Government & Municipal Services (A–H) — Select Document Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedLocalGovtCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedLocalGovtCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {LOCAL_GOVT_DOC_CATEGORIES.map((lgCat) => {
                          const isActive = selectedLocalGovtCatId === lgCat.id;
                          const count = localGovtCategoryCounts[lgCat.id] || 0;
                          const renderLgIcon = () => {
                            switch (lgCat.icon) {
                              case 'Building2':
                                return <Building2 className="w-4 h-4" />;
                              case 'Compass':
                                return <FileSignature className="w-4 h-4" />;
                              case 'Wrench':
                                return <Wrench className="w-4 h-4" />;
                              case 'ShieldAlert':
                                return <ShieldAlert className="w-4 h-4" />;
                              case 'Store':
                                return <Store className="w-4 h-4" />;
                              case 'FileBadge':
                                return <FileBadge className="w-4 h-4" />;
                              case 'Receipt':
                                return <Receipt className="w-4 h-4" />;
                              default:
                                return <Scale className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={lgCat.id}
                              type="button"
                              onClick={() => setSelectedLocalGovtCatId(isActive ? 'all' : lgCat.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderLgIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {lgCat.groupCode}. {isUrdu ? lgCat.name_ur : lgCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? lgCat.name : lgCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          {isUrdu
                            ? 'قانونی وضاحت: میونسپل کمیٹی، کنٹونمنٹ بورڈ، ڈویلپمنٹ اتھارٹی اور یونین کونسل کے اختیارات الگ ہیں۔ یونین کونسل صرف مقامی سول رجسٹریشن (CRMS) کرتی ہے، جبکہ CNIC/ب-فارم/FRC نادرا کے دائرہ اختیار میں ہیں۔'
                            : 'Notice: Municipal bodies, Cantonment Boards, Development Authorities & Union Councils have distinct statutory mandates. Union Councils handle local CRMS vital records only; CNIC/CRC/FRC are exclusively under NADRA.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Category 12: Employment, Labour & HR Documentation — 6 Direct Sections (A–F) */}
                  {selectedCategory.id === 'cat-employment-hr' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'ملازمت، لیبر و HR دستاویزات (A تا F) — متعلقہ سیکشن منتخب کریں'
                              : 'Employment, Labour & HR Documentation (A–F) — Select Document Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedEmploymentHrCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedEmploymentHrCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {EMPLOYMENT_HR_DOC_CATEGORIES.map((empCat) => {
                          const isActive = selectedEmploymentHrCatId === empCat.id;
                          const count = employmentHrCategoryCounts[empCat.id] || 0;
                          const renderEmpIcon = () => {
                            switch (empCat.icon) {
                              case 'FileSignature':
                                return <FileSignature className="w-4 h-4" />;
                              case 'Briefcase':
                                return <Briefcase className="w-4 h-4" />;
                              case 'UserMinus':
                                return <UserMinus className="w-4 h-4" />;
                              case 'Banknote':
                                return <Banknote className="w-4 h-4" />;
                              case 'Scale':
                                return <Scale className="w-4 h-4" />;
                              default:
                                return <Users className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={empCat.id}
                              type="button"
                              onClick={() => setSelectedEmploymentHrCatId(isActive ? 'all' : empCat.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderEmpIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {empCat.groupCode}. {isUrdu ? empCat.name_ur : empCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? empCat.name : empCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          {isUrdu
                            ? 'قانونی وضاحت: اٹھارویں آئینی ترمیم کے بعد لیبر قوانین صوبائی دائرہ اختیار (پنجاب، سندھ، کے پی، بلوچستان) میں ہیں جبکہ اسلام آباد (ICT) اور بین الصوبائی ادارے وفاقی قوانین/NIRC کے تحت آتے ہیں۔'
                            : 'Notice: Post-18th Amendment labour laws are provincial (Punjab, Sindh, KP, Balochistan), while ICT and trans-provincial establishments fall under federal laws/NIRC.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Category 3: Revenue Department & Land Administration — 8 Direct Sections (A–H) */}
                  {selectedCategory.id === 'cat-patwar' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'محکمہ مال و ریونیو امور (A تا H) — متعلقہ افسر / سیکشن منتخب کریں'
                              : 'Revenue Department & Land Administration (A–H) — Select Office / Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedRevenueDeptCatId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedRevenueDeptCatId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {REVENUE_DEPT_DOC_CATEGORIES.map((revCat) => {
                          const isActive = selectedRevenueDeptCatId === revCat.id;
                          const count = revenueDeptCategoryCounts[revCat.id] || 0;
                          const renderRevIcon = () => {
                            switch (revCat.icon) {
                              case 'FileText':
                                return <FileText className="w-4 h-4" />;
                              case 'ClipboardCheck':
                                return <ClipboardCheck className="w-4 h-4" />;
                              case 'Landmark':
                                return <Landmark className="w-4 h-4" />;
                              case 'ShieldCheck':
                                return <ShieldCheck className="w-4 h-4" />;
                              case 'Compass':
                                return <Compass className="w-4 h-4" />;
                              case 'Map':
                                return <MapIcon className="w-4 h-4" />;
                              case 'Scale':
                                return <Scale className="w-4 h-4" />;
                              default:
                                return <FolderOpen className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={revCat.id}
                              type="button"
                              onClick={() => setSelectedRevenueDeptCatId(isActive ? 'all' : revCat.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderRevIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {revCat.groupCode}. {isUrdu ? revCat.name_ur : revCat.name}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? revCat.name : revCat.name_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                        <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          {isUrdu
                            ? 'قانونی وضاحت: پٹواری، گرداور، تحصیلدار/مختیارکار، اسسٹنٹ کمشنر (AC)، کلیکٹر، کمشنر اور بورڈ آف ریونیو کے اختیارات الگ الگ ہیں۔ ملکیت (Title)، حکمِ امتناعی (Injunction) اور شہری تقسیم دیوانی عدالت (Civil Court) کا دائرہ اختیار ہیں۔ یہ پورٹل سے تیار کردہ مسودات ہیں؛ سرکاری فرد/انتقال مجاز ریونیو/PLRA/SDC دفتر سے جاری ہوتے ہیں۔'
                            : 'Notice: Statutory powers differ across Patwari, Girdawar, Tehsildar/Mukhtiarkar, AC, Collector, Commissioner & BOR. Title disputes, injunctions & urban partition lie before Civil Courts. Portal outputs are prepared drafts; official Fard/Mutations are issued by the competent Revenue/PLRA/SDC office.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Category 5: Identity Card & Passport Documentation — Direct Sections */}
                  {selectedCategory.id === 'cat-civic' && (
                    <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                            {isUrdu
                              ? 'شناختی کارڈ و پاسپورٹ دستاویزات (A تا D) — متعلقہ سیکشن منتخب کریں'
                              : 'Identity Card & Passport Documentation (A–D) — Select Section'}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedCivicSectionId('all')}
                          className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                            selectedCivicSectionId === 'all'
                              ? 'bg-emerald-800 text-white shadow-xs'
                              : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                          }`}
                        >
                          {isUrdu
                            ? `تمام دستاویزات (${availableTemplates.length})`
                            : `All Documents (${availableTemplates.length})`}
                        </button>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {CIVIC_IDENTITY_SECTIONS.map((sec) => {
                          const isActive = selectedCivicSectionId === sec.id;
                          const count = civicSectionCounts[sec.id] || 0;
                          const renderSecIcon = () => {
                            switch (sec.icon) {
                              case 'IdCard':
                                return <IdCard className="w-4 h-4" />;
                              case 'ShieldCheck':
                                return <ShieldCheck className="w-4 h-4" />;
                              case 'Globe2':
                                return <Globe2 className="w-4 h-4" />;
                              default:
                                return <FolderOpen className="w-4 h-4" />;
                            }
                          };
                          return (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => setSelectedCivicSectionId(isActive ? 'all' : sec.id)}
                              className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                                isActive
                                  ? 'bg-emerald-800 border-emerald-700 text-white shadow-sm ring-1 ring-amber-400/60'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-emerald-600 hover:bg-emerald-50/40 dark:hover:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-amber-300 border border-emerald-200/70 dark:border-emerald-800'
                                  }`}
                                >
                                  {renderSecIcon()}
                                </span>
                                <span
                                  className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded ${
                                    isActive
                                      ? 'bg-amber-400 text-slate-950'
                                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {count}
                                </span>
                              </div>
                              <div className="min-w-0">
                                <div className="text-[11px] font-extrabold leading-snug truncate">
                                  {sec.groupCode}. {isUrdu ? sec.shortName_ur : sec.shortName}
                                </div>
                                <div
                                  className={`text-[10px] truncate mt-0.5 ${
                                    isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {isUrdu ? sec.shortName : sec.shortName_ur}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Direct In-Category File Search & Files Grid (Hidden in Category 4 until one of 1–12 Vehicle Types is clicked) */}
                  {!(selectedCategory.id === 'cat-stamps' && selectedVehicleCatId === null) && (
                  <>
                  <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
                    <div className="relative">
                      <Search className="w-4 h-4 absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape' && searchQuery) setSearchQuery('');
                        }}
                        placeholder={
                          isUrdu
                            ? 'اس کیٹیگری کے اندر مطلوبہ فائل یا معاہدہ تلاش کریں...'
                            : 'Search agreements, files or templates inside this category...'
                        }
                        className="w-full h-10 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl ps-10 pe-9 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-600"
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          aria-label={isUrdu ? 'تلاش صاف کریں' : 'Clear search'}
                          className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 dark:hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-5 space-y-4">
                    {selectedCategory.id === 'cat-calculators' && (
                      <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
                            <Calculator className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                              {isUrdu ? 'اسٹامپ ڈیوٹی، رقبہ و وراثت کیلکولیٹرز' : 'Stamp Duty, Area & Inheritance Calculators'}
                            </h4>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {isUrdu
                                ? 'رجسٹری فیس، ڈی سی ریٹ، مرلہ/کنال تبدیلی اور کھاتہ تقسیم کا فوری حساب لگائیں۔'
                                : 'Calculate registry taxes, DC valuation rates, Marla/Kanal conversions, and Khata splits instantly.'}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSection('calculator')}
                          className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{isUrdu ? 'کیلکولیٹر کھولیں' : 'Open Calculator'}</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {filteredTemplates.length === 0 ? (
                      selectedCategory.id !== 'cat-calculators' ? (
                        <div className="py-10 text-center space-y-3">
                          <FolderOpen className="w-9 h-9 mx-auto text-slate-400 dark:text-slate-500" />
                          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                            {searchQuery.trim()
                              ? isUrdu
                                ? `"${searchQuery}" سے مطابقت رکھنے والی کوئی فائل اس کیٹیگری میں نہیں ملی۔`
                                : `No files matched "${searchQuery}" inside this category.`
                              : isUrdu
                              ? 'اس کیٹیگری کے تحت ابھی کوئی فارم دستیاب نہیں ہے۔'
                              : 'No predefined templates available under this category yet.'}
                          </p>
                          {searchQuery.trim() && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                            >
                              {isUrdu ? 'تلاش صاف کریں' : 'Clear Filter'}
                            </button>
                          )}
                        </div>
                      ) : null
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {filteredTemplates.map((tpl, idx) => {
                          const seqNum = String(idx + 1).padStart(2, '0');
                          return (
                            <button
                              key={tpl.id}
                              type="button"
                              disabled={!check.allowed}
                              onClick={() => {
                                if (!check.allowed) return;
                                setClonedDraftData(null);
                                setSelectedSubcategory(buildVirtualSubcategoryForCategory(selectedCategory));
                                setSelectedTemplate(tpl);
                              }}
                              className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 dark:bg-slate-950/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed text-start flex items-start gap-3.5 transition-all group cursor-pointer"
                            >
                              <span className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                                {renderCategoryIcon(selectedCategory.icon, 'w-5 h-5')}
                              </span>
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 leading-snug">
                                    {isUrdu ? tpl.title_ur : tpl.title}
                                  </span>
                                  <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                                    {seqNum}
                                  </span>
                                </div>
                                <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
                                  {getTemplateVariants(tpl).length >= 2
                                    ? 'UR + EN'
                                    : tpl.language.toUpperCase()}
                                  {tpl.serial_code ? ` · ${tpl.serial_code}` : ''} · {tpl.fields.length}{' '}
                                  {isUrdu ? 'فیلڈز' : 'Fields'}
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                                  {isUrdu ? tpl.description_ur : tpl.description}
                                </p>
                                <div className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                  {!check.allowed && <Lock className="w-3 h-3 text-rose-500 shrink-0" />}
                                  <span>
                                    {check.allowed
                                      ? isUrdu
                                        ? 'فائل کھولیں'
                                        : 'Open File'
                                      : isUrdu
                                      ? 'کوٹہ یا میعاد ختم'
                                      : 'Locked'}
                                  </span>
                                  {isUrdu ? (
                                    <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                                  ) : (
                                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  </>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <div className="text-xs text-emerald-700 dark:text-emerald-400 font-mono font-semibold tabular-nums">
                        {currentUser.package_name || 'Standard'} · {check.remainingDocs}{' '}
                        {isUrdu ? 'دستاویزات باقی' : 'Docs Remaining'} · {allPermittedTemplates.length}{' '}
                        {isUrdu ? 'پری ڈیفائنڈ فارمز' : 'Predefined Templates'}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif mt-0.5">
                        {draftingBrowseMode === 'library'
                          ? isUrdu
                            ? 'پری ڈیفائنڈ دستاویزات ٹیمپلیٹ لائبریری'
                            : 'Predefined Document Template Library'
                          : isUrdu
                          ? 'اجازت یافتہ قانونی زمرہ جات'
                          : 'Permitted Legal Categories'}
                      </h2>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        {draftingBrowseMode === 'library'
                          ? isUrdu
                            ? 'گاڑی فروخت، کرایہ نامہ، بیانِ حلفی یا کوئی بھی معاہدہ منتخب کر کے ڈائنامک فیلڈز خودکار پُر کریں۔'
                            : 'Select any predefined template (e.g. Vehicle Sale, Tenancy Agreement, Affidavit) to auto-populate the drafting form with its dynamic variable fields.'
                          : isUrdu
                          ? 'زمرہ منتخب کریں، مطلوبہ فارم بھریں اور باضابطہ قانونی مسودہ فوری پرنٹ و محفوظ کریں۔'
                          : 'Only deed categories and templates authorized by your active package are shown below.'}
                      </p>
                    </div>

                    <div className="flex items-center flex-wrap gap-2.5 shrink-0">
                      {/* View Mode Switcher: Template Library vs Categories */}
                      <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
                        <button
                          type="button"
                          onClick={() => setDraftingBrowseMode('library')}
                          className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                            draftingBrowseMode === 'library'
                              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-amber-300 shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Library className="w-3.5 h-3.5" />
                          <span>{isUrdu ? 'ٹیمپلیٹ لائبریری' : 'Template Library'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDraftingBrowseMode('categories')}
                          className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                            draftingBrowseMode === 'categories'
                              ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-amber-300 shadow-2xs'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                          <span>{isUrdu ? 'زمرہ جات' : 'By Category'}</span>
                        </button>
                      </div>

                      {templateReqAccess.allowed && (
                        <button
                          type="button"
                          onClick={() => setIsTemplateRequestModalOpen(true)}
                          className="px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/50 dark:hover:bg-violet-900/60 text-violet-800 dark:text-violet-300 border border-violet-200 dark:border-violet-500/40 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <FilePlus2 className="w-3.5 h-3.5" />
                          <span>{isUrdu ? 'کسٹم ٹیمپلیٹ درخواست' : 'Request Custom Template'}</span>
                        </button>
                      )}

                      {draftingBrowseMode === 'categories' && (
                        <div className="relative w-full sm:w-64">
                          <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                          <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape' && searchQuery) {
                                setSearchQuery('');
                              }
                            }}
                            aria-label={isUrdu ? 'کیٹیگری تلاش کریں' : 'Search categories'}
                            placeholder={
                              isUrdu
                                ? 'کیٹیگری یا سروس تلاش کریں...'
                                : 'Search category or service...'
                            }
                            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl ps-9 pe-8 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 dark:focus:border-amber-500"
                          />
                          {searchQuery && (
                            <button
                              type="button"
                              onClick={() => setSearchQuery('')}
                              aria-label={isUrdu ? 'تلاش صاف کریں' : 'Clear search'}
                              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-900 dark:hover:text-white"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {draftingBrowseMode === 'library' ? (
                    <TemplateLibraryCatalog
                      templates={allPermittedTemplates}
                      categories={permittedCategories}
                      subcategories={allPermittedSubcategories}
                      lang={lang}
                      canSelectDraft={check.allowed}
                      lockedMessage={isUrdu ? check.messageUr : check.messageEn}
                      onSelectTemplate={handleSelectTemplateFromLibrary}
                    />
                  ) : (
                    <>

                  {(() => {
                    const legalBriefCat = permittedCategories.find((c) => c.id === 'cat-stamps');
                    const legalBriefTpl = legalBriefCat
                      ? StorageService.getVendorPermittedTemplates(
                          currentUser,
                          legalBriefCat.id
                        ).find((t) => t.id === 'tpl-legal-brief')
                      : undefined;
                    if (!legalBriefCat || !legalBriefTpl) return null;

                    return (
                      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                            <Scale className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              <span>{isUrdu ? 'مخصوص عدالتی فارمیٹ' : 'Structured Court Filing'}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                {isUrdu ? 'حقائق · تنقیحات · دلائل · نتیجہ' : 'Facts · Issues · Arguments · Conclusion'}
                              </span>
                            </div>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif mt-0.5">
                              {isUrdu ? legalBriefTpl.title_ur : legalBriefTpl.title}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                              {isUrdu ? legalBriefTpl.description_ur : legalBriefTpl.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setClonedDraftData(null);
                            setSelectedCategory(legalBriefCat);
                            setSelectedSubcategory(buildVirtualSubcategoryForCategory(legalBriefCat));
                            setSelectedTemplate(legalBriefTpl);
                            setSearchQuery('');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{isUrdu ? 'قانونی بریف تیار کریں' : 'Draft Legal Brief'}</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })()}

                  {filteredCategories.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2.5">
                      <Search className="w-8 h-8 mx-auto text-slate-400" />
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {searchQuery.trim()
                          ? isUrdu
                            ? `"${searchQuery}" سے مطابقت رکھنے والی کوئی کیٹیگری نہیں ملی۔`
                            : `No permitted categories matched "${searchQuery}".`
                          : isUrdu
                          ? 'کوئی اجازت یافتہ کیٹیگری دستیاب نہیں ہے۔'
                          : 'No permitted categories are available.'}
                      </p>
                      {searchQuery.trim() && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-emerald-700 dark:text-amber-300 transition-colors"
                        >
                          {isUrdu ? 'تلاش صاف کریں' : 'Clear Search'}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {filteredCategories.map((cat) => {
                        const tplCount = StorageService.getVendorPermittedTemplates(currentUser, cat.id).length;
                        const catPageSetup = StorageService.getPrintSettings(cat.id);
                        const accent = getVendorCategoryAccentStyles(cat.accent_color);

                        return (
                          <div
                            key={cat.id}
                            onClick={() => {
                              setSelectedCategory(cat);
                              setSelectedSubcategory(null);
                              setSearchQuery('');
                            }}
                            className={`group p-5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 ${accent.hoverBorder} cursor-pointer transition-all duration-200 flex flex-col justify-between gap-4 shadow-2xs`}
                          >
                            <div className="space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                {(() => {
                                  const visualUrl =
                                    getCategoryImageUrl(cat) ||
                                    (cat.id === 'cat-stamps'
                                      ? HUB_CATEGORY_THUMBNAILS.stamps
                                      : cat.id === 'cat-bank-business'
                                      ? HUB_CATEGORY_THUMBNAILS.bank_business
                                      : cat.id === 'cat-courts'
                                      ? HUB_CATEGORY_THUMBNAILS.courts
                                      : cat.id === 'cat-overseas'
                                      ? HUB_CATEGORY_THUMBNAILS.overseas
                                      : cat.id === 'cat-taxation'
                                      ? HUB_CATEGORY_THUMBNAILS.taxation
                                      : cat.id === 'cat-local-govt'
                                      ? HUB_CATEGORY_THUMBNAILS.local_govt
                                      : cat.id === 'cat-employment-hr'
                                      ? HUB_CATEGORY_THUMBNAILS.employment_hr
                                      : cat.id === 'cat-utilities'
                                      ? HUB_CATEGORY_THUMBNAILS.utilities
                                      : cat.id === 'cat-police-fia'
                                      ? HUB_CATEGORY_THUMBNAILS.police_fia
                                      : cat.id === 'cat-family-uc'
                                      ? HUB_CATEGORY_THUMBNAILS.family_uc
                                      : cat.id === 'cat-education'
                                      ? HUB_CATEGORY_THUMBNAILS.education
                                      : cat.id === 'cat-agriculture'
                                      ? HUB_CATEGORY_THUMBNAILS.agriculture
                                      : cat.id === 'cat-govt-complaints'
                                      ? HUB_CATEGORY_THUMBNAILS.govt_complaints
                                      : undefined);
                                  return (
                                    <div
                                      className={`w-13 h-13 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${
                                        visualUrl
                                          ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950'
                                          : accent.iconBox
                                      }`}
                                    >
                                      {visualUrl
                                        ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', visualUrl)
                                        : renderCategoryIcon(cat.icon, 'w-6 h-6')}
                                    </div>
                                  );
                                })()}
                                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                                  {catPageSetup.paperSize.toUpperCase()} · T:{catPageSetup.marginTop}mm
                                </span>
                              </div>

                              <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white font-serif group-hover:text-emerald-800 dark:group-hover:text-amber-300 transition-colors">
                                  {isUrdu ? cat.name_ur : cat.name}
                                </h3>
                                <div className="text-xs font-serif text-slate-500 dark:text-slate-400 mt-0.5">
                                  {isUrdu ? cat.name : cat.name_ur}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                                  {isUrdu ? cat.description_ur : cat.description}
                                </p>
                              </div>
                            </div>

                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                              <span className="font-mono text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 text-[11px] tabular-nums">
                                <FolderCheck className="w-3.5 h-3.5" />
                                <span>
                                  {cat.id === 'cat-calculators'
                                    ? isUrdu
                                      ? `${tplCount > 0 ? `${tplCount} فارمز · ` : ''}کیلکولیٹرز`
                                      : `${tplCount > 0 ? `${tplCount} Files · ` : ''}Calculators`
                                    : `${tplCount} ${isUrdu ? 'قانونی فائلیں' : 'Files / Forms'}`}
                                </span>
                              </span>

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openPageSetup(cat);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-semibold flex items-center gap-1 transition-colors whitespace-nowrap"
                                  title={isUrdu ? 'اس کیٹیگری کا پیج سیٹ اپ' : 'Category Page Setup'}
                                >
                                  <SlidersHorizontal className="w-3 h-3" />
                                  <span>{isUrdu ? 'پیج سیٹ اپ' : 'Page Setup'}</span>
                                </button>

                                <span className="text-emerald-700 dark:text-amber-400 text-xs font-semibold flex items-center gap-0.5">
                                  <span>{isUrdu ? 'کھولیں' : 'Open'}</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  </>
                  )}
                </div>
              )}
            </>
          )}

          {/* ================================================================= */}
          {/* SECTION 2B: CLIENT MANAGEMENT VAULT */}
          {/* ================================================================= */}
          {activeSection === 'clients' &&
            (clientsAccess.allowed ? (
              <ClientManagementPanel
                currentUser={currentUser}
                lang={lang}
                canWrite={currentUser.status === 'active'}
                themeMode="auto"
                onRefreshAll={() => {
                  setClientCount(StorageService.getClientsForUser(currentUser).length);
                  onUserUpdated?.();
                }}
                onUseClientForDraft={(client) => {
                  setClonedDraftData(null);
                  setPreselectedClientForDraft(client);
                  setSelectedTemplate(null);
                  setActiveSection('drafting');
                }}
                onViewDocument={handleViewSavedDocument}
                onOpenWaseeqaRegister={() => setActiveSection('waseeqa_register')}
              />
            ) : (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'کلائنٹ مینجمنٹ تک رسائی محدود ہے' : 'Client Management Restricted'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isUrdu ? clientsAccess.messageUr : clientsAccess.messageEn}
                </p>
              </div>
            ))}

          {/* ================================================================= */}
          {/* SECTION 3: SAVED DOCUMENTS ARCHIVE */}
          {/* ================================================================= */}
          {activeSection === 'saved_docs' &&
            (savedDocsCheck.allowed ? (
              <SavedDocumentsList
                currentUser={currentUser}
                lang={lang}
                onViewDocument={handleViewSavedDocument}
                onCloneDocument={handleCloneSavedDocument}
                onLogToWaseeqaRegister={(doc) => {
                  setWaseeqaPrefillRequest({ doc, nonce: Date.now() });
                  setActiveSection('waseeqa_register');
                }}
                onStartDrafting={() => {
                  setClonedDraftData(null);
                  setActiveSection('drafting');
                  setSelectedCategory(null);
                  setSelectedSubcategory(null);
                  setSelectedTemplate(null);
                }}
              />
            ) : (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'محفوظ مسودات تک رسائی محدود ہے' : 'Saved Documents Access Restricted'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isUrdu ? savedDocsCheck.messageUr : savedDocsCheck.messageEn}
                </p>
              </div>
            ))}

          {/* ================================================================= */}
          {/* SECTION 4: CLAUSE LIBRARY & PERSONAL SNIPPETS BOOK */}
          {/* ================================================================= */}
          {activeSection === 'clauses' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-fit">
                <button
                  type="button"
                  onClick={() => setClauseTab('standard')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    clauseTab === 'standard'
                      ? 'bg-white dark:bg-emerald-600 text-emerald-800 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'معیاری قانونی شقیں' : 'Standard Clause Library'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setClauseTab('snippets')}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                    clauseTab === 'snippets'
                      ? 'bg-white dark:bg-emerald-600 text-emerald-800 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'میری ذاتی شقیں و جملے' : 'My Personal Snippets Book'}</span>
                </button>
              </div>

              {clauseTab === 'snippets' ? (
                snippetsAccess.allowed ? (
                  <VendorSnippetsManager currentUser={currentUser} lang={lang} />
                ) : (
                  <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                    <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {isUrdu ? 'ذاتی شقوں تک رسائی محدود ہے' : 'Personal Snippets Access Restricted'}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                      {isUrdu ? snippetsAccess.messageUr : snippetsAccess.messageEn}
                    </p>
                  </div>
                )
              ) : clauseCheck.allowed ? (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
                  <ClauseLibrary lang={lang} defaultPreviewLang={lang} showHeader={true} />
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                  <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {isUrdu ? 'قانونی شقوں کی لائبریری محدود ہے' : 'Clause Library Access Restricted'}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                    {isUrdu ? clauseCheck.messageUr : clauseCheck.messageEn}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ================================================================= */}
          {/* SECTION 4B: AI LEGAL RISK AUDIT MODULE */}
          {/* ================================================================= */}
          {activeSection === 'risk_audit' &&
            (riskAuditAccess.allowed ? (
              <VendorRiskAuditWorkspace
                lang={lang}
                vendorDocuments={vendorDocuments}
                allowClauseLibrary={clauseCheck.allowed}
              />
            ) : (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'اے آئی رسک آڈٹ تک رسائی محدود ہے' : 'AI Risk Audit Restricted'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isUrdu ? riskAuditAccess.messageUr : riskAuditAccess.messageEn}
                </p>
              </div>
            ))}

          {/* ================================================================= */}
          {/* SECTION 4C: WASEEQA & E-STAMP REGISTER */}
          {/* ================================================================= */}
          {activeSection === 'waseeqa_register' &&
            (waseeqaAccess.allowed ? (
              <VendorWaseeqaRegister
                currentUser={currentUser}
                lang={lang}
                prefillRequest={waseeqaPrefillRequest}
              />
            ) : (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'وثیقہ رجسٹر تک رسائی محدود ہے' : 'Waseeqa Register Restricted'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isUrdu ? waseeqaAccess.messageUr : waseeqaAccess.messageEn}
                </p>
              </div>
            ))}

          {/* ================================================================= */}
          {/* SECTION 4D: STAMP DUTY & TRANSFER FEE CALCULATOR */}
          {/* ================================================================= */}
          {activeSection === 'calculator' &&
            (calcAccess.allowed ? (
              <StampDutyCalculator
                lang={lang}
                chamberName={currentUser.business_name || currentUser.full_name}
                chamberPhone={currentUser.mobile}
                chamberAddress={currentUser.address || currentUser.city}
              />
            ) : (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/30 text-center space-y-3">
                <Lock className="w-9 h-9 mx-auto text-rose-500 dark:text-rose-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'کیلکولیٹر تک رسائی محدود ہے' : 'Calculator Access Restricted'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                  {isUrdu ? calcAccess.messageUr : calcAccess.messageEn}
                </p>
              </div>
            ))}

          {/* ================================================================= */}
          {/* SECTION 5: MY PACKAGE, RENEWAL REQUESTS & BILLING LEDGER */}
          {/* ================================================================= */}
          {activeSection === 'package' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <span>{isUrdu ? 'میرا پیکج، تجدید اور ادائیگیوں کا ریکارڈ' : 'My Package, Renewal & Payment History'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {isUrdu
                      ? 'آپ کے موجودہ و سابقہ پیکجز، تجدید کی درخواستیں اور ادائیگیوں کی تفصیلات'
                      : 'Complete history of your active & past subscriptions, renewal requests, and payments.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsRenewalModalOpen(true)}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{isUrdu ? 'نئی تجدید کی درخواست بھیجیں' : 'Request Renewal'}</span>
                </button>
              </div>

              {/* Renewal Requests */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isUrdu ? 'میری تجدید کی درخواستیں' : 'My Renewal Requests'}
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">{vendorRenewals.length}</span>
                </div>
                {vendorRenewals.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    {isUrdu ? 'تاحال کوئی تجدید کی درخواست ارسال نہیں کی گئی۔' : 'No renewal requests submitted yet.'}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {vendorRenewals.map((r) => (
                      <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-slate-900 dark:text-white">{r.requested_package_name}</span>
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              ({r.requested_duration_days} days · {formatPricePkr(r.quoted_price)})
                            </span>
                            <span
                              className={`font-mono text-[10px] font-bold uppercase ${
                                r.status === 'approved'
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : r.status === 'rejected'
                                  ? 'text-rose-600 dark:text-rose-400'
                                  : 'text-amber-700 dark:text-amber-400'
                              }`}
                            >
                              {r.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            {isUrdu ? 'تاریخ:' : 'Submitted:'} {r.created_at.split('T')[0]} · {r.payment_method || 'N/A'}
                            {r.transaction_reference ? ` · Ref: ${r.transaction_reference}` : ''}
                          </div>
                        </div>
                        {r.reviewed_at && (
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                            {isUrdu ? 'جائزہ:' : 'Reviewed:'} {r.reviewed_at.split('T')[0]}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Subscription History */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isUrdu ? 'پیکج ہسٹری' : 'Subscription History'}
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">{vendorSubs.length}</span>
                </div>
                {vendorSubs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    {isUrdu ? 'کوئی پیکج ریکارڈ موجود نہیں۔' : 'No subscription history found.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400 font-mono uppercase border-b border-slate-100 dark:border-slate-800">
                        <tr>
                          <th className="p-3 text-start">{isUrdu ? 'پیکج' : 'Package'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'قسم' : 'Type'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'مدت' : 'Period'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'حد' : 'Quota'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'رقم' : 'Fee'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {vendorSubs.map((s) => (
                          <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-semibold text-slate-900 dark:text-white">
                              {isUrdu && s.package_name_ur ? s.package_name_ur : s.package_name}
                            </td>
                            <td className="p-3 font-mono uppercase text-[11px] text-slate-600 dark:text-slate-300">{s.action_type}</td>
                            <td className="p-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                              {s.start_date} → {s.end_date} ({s.duration_days}d)
                            </td>
                            <td className="p-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">{s.max_documents}</td>
                            <td className="p-3 font-mono tabular-nums text-amber-700 dark:text-amber-300 font-bold">
                              {formatPricePkr(s.final_amount)}
                            </td>
                            <td className="p-3 font-mono text-[11px] font-bold uppercase">
                              <span
                                className={
                                  s.status === 'active'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : s.status === 'expired'
                                    ? 'text-rose-600 dark:text-rose-400'
                                    : 'text-slate-500 dark:text-slate-400'
                                }
                              >
                                {s.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payment Ledger */}
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {isUrdu ? 'میری ادائیگیوں کا ریکارڈ' : 'My Payment Ledger'}
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">{vendorPayments.length}</span>
                </div>
                {vendorPayments.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                    {isUrdu ? 'کوئی ادائیگی ریکارڈ نہیں۔' : 'No payment records found.'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-start text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950/60 text-[11px] text-slate-500 dark:text-slate-400 font-mono uppercase border-b border-slate-100 dark:border-slate-800">
                        <tr>
                          <th className="p-3 text-start">{isUrdu ? 'پیکج' : 'Package'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'کل رقم' : 'Final Amount'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'ادا شدہ / بقایا' : 'Paid / Balance'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'طریقہ' : 'Method'}</th>
                          <th className="p-3 text-start">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                          <th className="p-3 text-end">{isUrdu ? 'رسید' : 'Receipt'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {vendorPayments.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="p-3 font-semibold text-slate-900 dark:text-white">{p.package_name}</td>
                            <td className="p-3 font-mono tabular-nums text-slate-900 dark:text-white font-bold">
                              {formatPricePkr(p.final_amount)}
                            </td>
                            <td className="p-3 font-mono tabular-nums">
                              <span className="text-emerald-700 dark:text-emerald-400">{formatPricePkr(p.paid_amount)}</span>
                              <span className="text-slate-400 dark:text-slate-500"> / </span>
                              <span className={p.remaining_amount > 0 ? 'text-rose-600 dark:text-rose-400 font-bold' : 'text-slate-500 dark:text-slate-400'}>
                                {formatPricePkr(p.remaining_amount)}
                              </span>
                            </td>
                            <td className="p-3 font-mono text-slate-600 dark:text-slate-300">
                              {p.payment_method}
                              {p.transaction_reference ? ` · ${p.transaction_reference}` : ''}
                            </td>
                            <td className="p-3 font-mono text-[11px] font-bold">
                              <span
                                className={
                                  p.payment_status === 'Paid'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : p.payment_status === 'Partial'
                                    ? 'text-sky-700 dark:text-sky-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }
                              >
                                {p.payment_status}
                              </span>
                            </td>
                            <td className="p-3 text-end">
                              <button
                                type="button"
                                onClick={() => setVendorReceiptPaymentId(p.id)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-slate-200 dark:border-slate-700 font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span>{isUrdu ? 'رسید / پرنٹ' : 'Receipt'}</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================================================================= */}
          {/* QR PRINTING COUNTER MANAGEMENT (VENDOR ISOLATED) */}
          {/* ================================================================= */}
          {activeSection === 'qr_printing' && (
            <QrPrintDashboardPanel
              mode="vendor"
              currentUser={currentUser}
              settings={settings}
              lang={lang}
            />
          )}

          {/* ================================================================= */}
          {/* SECTION 6: MY VENDOR PROFILE PAGE */}
          {/* ================================================================= */}
          {activeSection === 'profile' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                    <UserCheck className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="text-xs font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                      {currentUser.vendor_code || 'VENDOR'} · {currentUser.status.toUpperCase()}
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white font-serif mt-0.5">{currentUser.full_name}</h2>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{currentUser.business_name}</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsProfileCompleteWizardOpen(true)}
                    className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shadow-xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'تصدیقی پروفائل مکمل کریں (KYC/GPS)' : 'Complete Verification Profile'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsProfilePrintModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'مکمل پروفائل پرنٹ / محفوظ کریں' : 'Print / Save Full Profile'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsBackupModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Cloud className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{isUrdu ? 'کلاؤڈ و بیک اپ والٹ' : 'Cloud & Backup Vault'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsProfileModalOpen(true)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'پروفائل و پاس ورڈ اپ ڈیٹ کریں' : 'Edit Profile & Password'}</span>
                  </button>
                </div>
              </div>

              {/* Existing Vendor Verification Status & Profile Completion Card */}
              {(() => {
                const completion = calculateVendorProfileCompletion(currentUser);
                const effVer = getEffectiveVerificationStatus(currentUser);
                const verMeta = VENDOR_VERIFICATION_STATUS_META[effVer];
                const vp = currentUser.verification_profile;
                return (
                  <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {isUrdu ? 'وینڈر تصدیقی اسٹیٹس اور پروفائل تکمیل' : 'Vendor Verification Status & Profile Completion'}
                        </span>
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${verMeta.badgeClass}`}>
                          {isUrdu ? verMeta.ur : verMeta.en}
                        </span>
                        {(currentUser.verified_badge || vp?.verified_badge) && (
                          <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                            ✓ VERIFIED VENDOR
                          </span>
                        )}
                      </div>
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                        {completion.percent}%
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all"
                        style={{ width: `${completion.percent}%` }}
                      />
                    </div>

                    {profileCompleteNotice && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200">
                        {profileCompleteNotice}
                      </div>
                    )}

                    {vp?.additional_proof_request && !vp.additional_proof_request.resolved && (
                      <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-400/70 text-amber-900 dark:text-amber-200 flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold">
                            {isUrdu ? 'ایڈمن کی جانب سے اضافی ثبوت درکار:' : 'Admin Requested Additional Proof:'}
                          </div>
                          <p className="mt-0.5">{vp.additional_proof_request.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setIsProfileCompleteWizardOpen(true)}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-bold shrink-0"
                        >
                          {isUrdu ? 'ابھی اپ لوڈ کریں' : 'Upload Now'}
                        </button>
                      </div>
                    )}

                    {((vp?.reverification_request && !vp.reverification_request.resolved) ||
                      vp?.gps_location?.reverification_required) && (
                      <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-400/70 text-rose-900 dark:text-rose-200 flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold">
                            {isUrdu ? 'دوبارہ تصدیق (Re-Verification) درکار:' : 'Re-Verification Required:'}
                          </div>
                          <p className="mt-0.5">
                            {vp?.reverification_request?.reason ||
                              (isUrdu
                                ? 'دفتر کا GPS مقام تبدیل ہونے پر دوبارہ تصدیق زیرِ التواء ہے۔'
                                : 'Your office GPS location changed and is pending Admin re-verification.')}
                          </p>
                        </div>
                      </div>
                    )}

                    {completion.missingItems.length > 0 && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600 dark:text-slate-400">
                        <span>
                          {isUrdu
                            ? `نامکمل اجزاء (${completion.missingItems.length}): ${completion.missingItems
                                .slice(0, 3)
                                .map((m) => m.ur)
                                .join('، ')}${completion.missingItems.length > 3 ? '...' : ''}`
                            : `Remaining items (${completion.missingItems.length}): ${completion.missingItems
                                .slice(0, 3)
                                .map((m) => m.en)
                                .join(', ')}${completion.missingItems.length > 3 ? '...' : ''}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsProfileCompleteWizardOpen(true)}
                          className="text-sky-600 dark:text-sky-400 font-bold hover:underline"
                        >
                          {isUrdu ? 'مکمل کریں →' : 'Complete Now →'}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                    {isUrdu ? 'رابطہ و چیمبر تفصیلات (رجسٹریشن ریکارڈ)' : 'Contact & Registration Details'}
                  </h3>
                  <div className="space-y-2 text-slate-700 dark:text-slate-300">
                    {currentUser.father_or_husband_name && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{isUrdu ? 'ولدیت / زوجیت:' : 'Father / Husband:'}</span>
                        <span>{currentUser.father_or_husband_name}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'ای میل:' : 'Email:'}</span>
                      <span className="font-mono">{currentUser.email}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'موبائل / واٹس ایپ:' : 'Mobile / WhatsApp:'}</span>
                      <span className="font-mono">
                        {currentUser.mobile}
                        {currentUser.whatsapp_number ? ` / WA: ${currentUser.whatsapp_number}` : ''}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'علاقہ / ضلع / شہر:' : 'Jurisdiction:'}</span>
                      <span className="text-end">
                        {[currentUser.tehsil, currentUser.city, currentUser.district, currentUser.province]
                          .filter(Boolean)
                          .join(', ') || '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'پتہ:' : 'Address:'}</span>
                      <span className="text-end">{currentUser.address || '—'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'شناختی کارڈ:' : 'CNIC:'}</span>
                      <span className="font-mono">{currentUser.cnic || '—'}</span>
                    </div>
                    {currentUser.professional_designation && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{isUrdu ? 'عہدہ / پیشہ:' : 'Designation:'}</span>
                        <span className="text-end">{currentUser.professional_designation}</span>
                      </div>
                    )}
                    {currentUser.license_number && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{isUrdu ? 'لائسنس / بار نمبر:' : 'License No.:'}</span>
                        <span className="font-mono">{currentUser.license_number}</span>
                      </div>
                    )}
                    {currentUser.court_or_tehsil_office && (
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">{isUrdu ? 'متعلقہ کچہری:' : 'Court / Office:'}</span>
                        <span className="text-end">{currentUser.court_or_tehsil_office}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                    {isUrdu ? 'اکاؤنٹ و پیکج کی حیثیت' : 'Account & Package Standing'}
                  </h3>
                  <div className="space-y-2 text-slate-700 dark:text-slate-300">
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'وینڈر کوڈ:' : 'Vendor Code:'}</span>
                      <span className="font-mono font-bold text-amber-700 dark:text-amber-400">{currentUser.vendor_code || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'موجودہ پیکج:' : 'Current Package:'}</span>
                      <span>{isUrdu && activePkg?.name_ur ? activePkg.name_ur : currentUser.package_name || 'None'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'میعاد ختم:' : 'Expiry Date:'}</span>
                      <span className="font-mono tabular-nums">{currentUser.package_expiry_date || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'رجسٹریشن تاریخ:' : 'Registered On:'}</span>
                      <span className="font-mono tabular-nums">{currentUser.created_at.split('T')[0]}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-500">{isUrdu ? 'منظوری تاریخ:' : 'Approved On:'}</span>
                      <span className="font-mono tabular-nums">
                        {currentUser.approved_at ? currentUser.approved_at.split('T')[0] : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hardware Biometric Passkey (WebAuthn / TouchID / FaceID) Panel */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                      <Fingerprint className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {isUrdu
                          ? 'ہارڈویئر بائیو میٹرک لاگ اِن (TouchID / FaceID)'
                          : 'Hardware Biometric Passkeys (TouchID / FaceID)'}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {isUrdu
                          ? 'بغیر پاس ورڈ ٹائپ کیے محفوظ ہارڈویئر بائیو میٹرک سیکیورٹی سے فوری لاگ اِن فعال کریں۔'
                          : 'Enroll TouchID, FaceID, or Windows Hello for hardware-backed 1-tap sign in.'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={bioBusy}
                    onClick={async () => {
                      setBioBusy(true);
                      setBioMessage(null);
                      const res = await BiometricAuthService.enrollPasskey(currentUser, { isUrdu });
                      setUserPasskeys(BiometricAuthService.getEnrolledCredentials(currentUser.id));
                      setBioMessage(
                        res.success
                          ? {
                              type: 'ok',
                              text: isUrdu
                                ? 'بائیو میٹرک پاس کی کامیابی سے رجسٹر ہو گئی۔'
                                : 'Biometric passkey enrolled cleanly on this device.',
                            }
                          : {
                              type: 'err',
                              text: res.error || 'Could not enroll passkey.',
                            }
                      );
                      setBioBusy(false);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    {bioBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Fingerprint className="w-4 h-4" />}
                    <span>{isUrdu ? 'اس ڈیوائس کو لنک کریں' : 'Enroll This Device'}</span>
                  </button>
                </div>

                {bioMessage && (
                  <div
                    className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                      bioMessage.type === 'ok'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-200'
                        : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-700/60 text-rose-800 dark:text-rose-200'
                    }`}
                  >
                    {bioMessage.type === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{bioMessage.text}</span>
                  </div>
                )}

                {userPasskeys.length > 0 && (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl">
                    {userPasskeys.map((pk) => (
                      <div key={pk.credentialId} className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <KeyRound className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 dark:text-white truncate">{pk.deviceLabel}</div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              Added {pk.createdAt.split('T')[0]}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            BiometricAuthService.removeCredential(pk.credentialId);
                            setUserPasskeys(BiometricAuthService.getEnrolledCredentials(currentUser.id));
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0"
                          title={isUrdu ? 'حذف کریں' : 'Remove passkey'}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chamber Staff / Assistant Munshi Directory */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
                      <Users className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
                      <span>{isUrdu ? 'چیمبر اسٹاف و اسسٹنٹ منشی ڈائریکٹری' : 'Chamber Staff / Assistant Munshi Directory'}</span>
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isUrdu
                        ? 'مسودہ فارم میں "تیار کردہ منشی" کے طور پر منتخب کرنے کے لیے چیمبر اسٹاف کا ریکارڈ محفوظ کریں۔'
                        : 'Maintain your chamber drafting clerks (Munshis) and typists so you can attribute drafts under Prepared By.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingStaffId(null);
                      setStaffFullName('');
                      setStaffRole('Drafting Clerk (Munshi)');
                      setStaffPhone('');
                      setShowStaffForm((prev) => !prev);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'اسٹاف شامل کریں' : 'Add Staff Member'}</span>
                  </button>
                </div>

                {showStaffForm && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!staffFullName.trim()) return;
                      StorageService.saveChamberStaffMember(currentUser.id, {
                        id: editingStaffId || undefined,
                        full_name: staffFullName.trim(),
                        role_title: staffRole,
                        phone: staffPhone.trim() || undefined,
                        can_draft: true,
                        can_print: true,
                        can_manage_register: staffRole === 'Drafting Clerk (Munshi)',
                        is_active: true,
                      });
                      setChamberStaff(StorageService.getChamberStaff(currentUser.id));
                      setShowStaffForm(false);
                      setEditingStaffId(null);
                      setStaffFullName('');
                      setStaffPhone('');
                    }}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
                  >
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        {isUrdu ? 'مکمل نام *' : 'Full Name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={staffFullName}
                        onChange={(e) => setStaffFullName(e.target.value)}
                        placeholder={isUrdu ? 'مثلاً محمد اکرم' : 'e.g. Muhammad Akram'}
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        {isUrdu ? 'عہدہ / کردار' : 'Role Title'}
                      </label>
                      <select
                        value={staffRole}
                        onChange={(e) => setStaffRole(e.target.value as ChamberStaffMember['role_title'])}
                        className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                      >
                        <option value="Drafting Clerk (Munshi)">Drafting Clerk (Munshi)</option>
                        <option value="Typist">Typist</option>
                        <option value="Verification Assistant">Verification Assistant</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        {isUrdu ? 'فون نمبر' : 'Phone'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={staffPhone}
                          onChange={(e) => setStaffPhone(e.target.value)}
                          placeholder="03XX-XXXXXXX"
                          className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shrink-0"
                        >
                          {editingStaffId ? (isUrdu ? 'اپ ڈیٹ' : 'Update') : (isUrdu ? 'محفوظ' : 'Save')}
                        </button>
                      </div>
                    </div>
                  </form>
                )}

                {chamberStaff.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
                    {isUrdu
                      ? 'ابھی کوئی اسٹاف یا اسسٹنٹ منشی شامل نہیں کیا گیا۔'
                      : 'No chamber staff members or Munshis added yet.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {chamberStaff.map((staff) => (
                      <div
                        key={staff.id}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold">
                              {staff.staff_code}
                            </span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {staff.full_name}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            {staff.role_title} {staff.phone ? `· ${staff.phone}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStaffId(staff.id);
                              setStaffFullName(staff.full_name);
                              setStaffRole(staff.role_title);
                              setStaffPhone(staff.phone || '');
                              setShowStaffForm(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 dark:hover:text-amber-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                            title={isUrdu ? 'ترمیم' : 'Edit'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              StorageService.deleteChamberStaffMember(currentUser.id, staff.id);
                              setChamberStaff(StorageService.getChamberStaff(currentUser.id));
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title={isUrdu ? 'حذف کریں' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Compliance Notice Footer */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-400">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold text-slate-900 dark:text-slate-200">
                {isUrdu ? 'محفوظ ڈیجیٹل ڈرافٹنگ و بار کونسل فارمیٹ: ' : 'Certified Legal Drafting Compliance: '}
              </span>
              {isUrdu
                ? 'تمام قانونی بیانات اور اقرار نامے مروجہ قوانین کے عین مطابق تیار ہوتے ہیں۔ آپ کا ڈیٹا اور محفوظ مسودات صرف آپ کے وینڈر اکاؤنٹ تک محدود ہیں۔'
                : 'All drafts and saved documents are isolated exclusively to your Vendor account and formatted for clean A4 / Stamp Paper printing.'}
            </div>
          </div>
      </UnifiedDashboardShell>
      )}

      {/* Document Preview Modal */}
      {previewState.isOpen && previewState.template && (() => {
        const previewCat =
          selectedCategory ||
          activeDirectCategory ||
          StorageService.getCategories().find((c) => c.id === previewState.template?.category_id) || {
            id: previewState.template?.category_id || 'cat-property',
            name: 'Property & Real Estate Hub',
            name_ur: 'املاک و جائیداد پورٹل',
            icon: 'Home',
            description: '',
            description_ur: '',
            sort_order: 1,
            is_active: true,
          };
        const previewSub = selectedSubcategory || buildVirtualSubcategoryForCategory(previewCat);
        return (
        <DocumentPreviewModal
          template={previewState.template}
          category={previewCat}
          subcategory={previewSub}
          renderedText={previewState.renderedText}
          formValues={previewState.formValues}
          currentUser={currentUser}
          lang={lang}
          existingDocument={previewState.existingDocument}
          initialDraftLanguage={previewState.overrideLanguage}
          onClose={() => setPreviewState({ ...previewState, isOpen: false })}
          onEditValues={() => setPreviewState({ ...previewState, isOpen: false })}
          onDocumentSaved={handleDocumentSaved}
          onOpenWaseeqaRegister={(doc) => {
            setPreviewState((prev) => ({ ...prev, isOpen: false }));
            setWaseeqaPrefillRequest({ doc, nonce: Date.now() });
            setActiveSection('waseeqa_register');
          }}
          onClientAdded={() => {
            setClientCount(StorageService.getClientsForUser(currentUser).length);
            onUserUpdated?.();
          }}
        />
        );
      })()}

      {/* Clause Library Modal (if opened from quick actions) */}
      <ClauseLibraryModal isOpen={isClauseLibOpen} onClose={() => setIsClauseLibOpen(false)} lang={lang} />

      {/* Print Settings / Category Page Setup Modal */}
      <PrintSettingsModal
        isOpen={isPrintSettingsOpen}
        onClose={() => {
          setIsPrintSettingsOpen(false);
          setPageSetupCategory(null);
        }}
        settings={printSettings}
        onSaveSettings={handleSavePrintSettings}
        onApplyToAllCategories={handleApplyPrintSettingsToAllCategories}
        lang={lang}
        categoryLabel={pageSetupCategory ? (isUrdu ? pageSetupCategory.name_ur : pageSetupCategory.name) : undefined}
      />

      {/* Vendor Profile View & Permitted Edit Modal */}
      <VendorProfileEditModal
        isOpen={isProfileModalOpen}
        currentUser={currentUser}
        lang={lang}
        onClose={() => setIsProfileModalOpen(false)}
        onUpdated={() => {
          onUserUpdated?.();
        }}
      />

      <UserProfilePrintModal
        isOpen={isProfilePrintModalOpen}
        onClose={() => setIsProfilePrintModalOpen(false)}
        user={currentUser}
        lang={lang}
        portalSettings={settings}
      />

      {/* Vendor Package Renewal Request Modal */}
      <VendorRenewalModal
        isOpen={isRenewalModalOpen}
        currentUser={currentUser}
        lang={lang}
        initialPackageId={preselectedRenewalPkgId}
        onClose={() => {
          setIsRenewalModalOpen(false);
          setPreselectedRenewalPkgId(null);
        }}
        onSubmitted={() => {
          onUserUpdated?.();
        }}
      />

      {/* Quick Predefined Template Switcher Modal inside Drafting Workspace */}
      <TemplateLibraryModal
        isOpen={isTemplateLibraryModalOpen}
        onClose={() => setIsTemplateLibraryModalOpen(false)}
        templates={allPermittedTemplates}
        categories={permittedCategories}
        subcategories={allPermittedSubcategories}
        lang={lang}
        selectedTemplateId={selectedTemplate?.id || null}
        canSelectDraft={check.allowed}
        lockedMessage={isUrdu ? check.messageUr : check.messageEn}
        onSelectTemplate={handleSelectTemplateFromLibrary}
      />

      {/* Custom Template Request Modal (Vendor -> Admin) */}
      <TemplateRequestModal
        isOpen={isTemplateRequestModalOpen}
        onClose={() => setIsTemplateRequestModalOpen(false)}
        currentUser={currentUser}
        lang={lang}
      />

      {/* Vendor Chamber Cloud Sync, IndexedDB Checkpoints & JSON Backup Modal */}
      <VendorBackupModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
        currentUser={currentUser}
        lang={lang}
        onRefreshData={() => {
          setVendorDocuments(StorageService.getVendorDocuments(currentUser.id));
          setClientCount(StorageService.getClientsForUser(currentUser).length);
          setChamberStaff(StorageService.getChamberStaff(currentUser.id));
          setPrintSettings(StorageService.getPrintSettings(pageSetupCategory?.id));
          setCategorySyncTick((t) => t + 1);
          onUserUpdated?.();
        }}
      />

      {/* Vendor Branded Payment Receipt Print & WhatsApp Share Modal */}
      {vendorReceiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm print-modal-root">
          <div className="bg-white text-slate-900 rounded-xl w-full max-w-lg overflow-hidden shadow-2xl print-modal-shell">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between gap-2 no-print">
              <span className="text-xs font-mono font-bold truncate">
                {isUrdu ? 'ادائیگی رسید' : 'PAYMENT RECEIPT'} · {vendorReceiptData.receiptNumber}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={buildSupportWhatsAppHref(
                    [
                      `*DEED WRITER · Payment Receipt*`,
                      `Receipt #: ${vendorReceiptData.receiptNumber}`,
                      `Vendor: ${vendorReceiptData.payment.vendor_name} (${vendorReceiptData.payment.vendor_code || ''})`,
                      `Package: ${vendorReceiptData.payment.package_name}`,
                      `Final Payable: ${formatPricePkr(vendorReceiptData.payment.final_amount)}`,
                      `Paid (${vendorReceiptData.payment.payment_method}): ${formatPricePkr(vendorReceiptData.payment.paid_amount)}`,
                      `Balance: ${formatPricePkr(vendorReceiptData.payment.remaining_amount)}`,
                      `Status: ${vendorReceiptData.payment.payment_status.toUpperCase()}`,
                      `Date: ${vendorReceiptData.payment.payment_date || vendorReceiptData.payment.created_at.slice(0, 10)}`,
                    ].join('\n')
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
                  onClick={() => setVendorReceiptPaymentId(null)}
                  className="text-slate-300 hover:text-white p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4 text-xs printable-document" dir="ltr">
              <div className="border-b border-slate-300 pb-3 flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold font-serif">
                    {vendorReceiptData.settings.portal_name} | {vendorReceiptData.settings.portal_name_ur}
                  </h3>
                  <div className="text-[11px] text-slate-600">
                    {vendorReceiptData.settings.general?.company_name_en || 'Mujahid Ayub Enterprises'}
                    {vendorReceiptData.settings.contact_phone ? ` · ${vendorReceiptData.settings.contact_phone}` : ''}
                  </div>
                </div>
                <div className="text-end font-mono tabular-nums">
                  <div className="font-bold">{vendorReceiptData.receiptNumber}</div>
                  <div className="text-[11px] text-slate-600">
                    {vendorReceiptData.payment.payment_date || vendorReceiptData.payment.created_at.slice(0, 10)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div>
                  <div className="text-slate-500 uppercase font-mono">Billed To</div>
                  <div className="font-bold text-slate-900">{vendorReceiptData.payment.vendor_name}</div>
                  <div>{vendorReceiptData.vendor?.business_name || currentUser.business_name}</div>
                  <div className="font-mono">{vendorReceiptData.payment.vendor_code || currentUser.vendor_code}</div>
                </div>
                <div>
                  <div className="text-slate-500 uppercase font-mono">Package & Ref</div>
                  <div className="font-bold text-slate-900">{vendorReceiptData.payment.package_name}</div>
                  {vendorReceiptData.subscription && (
                    <div className="font-mono">
                      {vendorReceiptData.subscription.start_date} to {vendorReceiptData.subscription.end_date}
                    </div>
                  )}
                  {vendorReceiptData.payment.transaction_reference && (
                    <div className="font-mono text-slate-600">
                      Ref: {vendorReceiptData.payment.transaction_reference}
                    </div>
                  )}
                </div>
              </div>

              <table className="w-full border border-slate-300 font-mono text-[11px] tabular-nums">
                <tbody>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 text-slate-600">Original Package Fee</td>
                    <td className="p-2 text-end">{formatPricePkr(vendorReceiptData.payment.original_price)}</td>
                  </tr>
                  <tr className="border-b border-slate-200">
                    <td className="p-2 text-slate-600">Discount</td>
                    <td className="p-2 text-end">- {formatPricePkr(vendorReceiptData.payment.discount_amount)}</td>
                  </tr>
                  <tr className="border-b border-slate-200 font-bold bg-slate-50">
                    <td className="p-2">Final Payable</td>
                    <td className="p-2 text-end">{formatPricePkr(vendorReceiptData.payment.final_amount)}</td>
                  </tr>
                  <tr className="border-b border-slate-200 font-bold text-emerald-700">
                    <td className="p-2">Paid Amount ({vendorReceiptData.payment.payment_method})</td>
                    <td className="p-2 text-end">{formatPricePkr(vendorReceiptData.payment.paid_amount)}</td>
                  </tr>
                  <tr>
                    <td className="p-2 text-slate-600">Balance Remaining</td>
                    <td className="p-2 text-end font-bold">{formatPricePkr(vendorReceiptData.payment.remaining_amount)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-600">
                <span>Status: {vendorReceiptData.payment.payment_status.toUpperCase()}</span>
                <span>Confirmed By: {vendorReceiptData.payment.confirmed_by || 'Pending Confirmation'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {isProfileCompleteWizardOpen && (
        <div
          className="fixed inset-0 z-[85] bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setIsProfileCompleteWizardOpen(false)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between gap-3 bg-slate-950/70">
              <div>
                <h3 className={`text-base font-bold text-amber-300 ${isUrdu ? 'font-urdu text-lg' : ''}`}>
                  {isUrdu
                    ? 'موجودہ وینڈر پروفائل تکمیل و تصدیقی دستاویزات'
                    : 'Existing Vendor Profile Completion & Verification Dossier'}
                </h3>
                <p className="text-xs text-slate-400">
                  {isUrdu
                    ? 'اپنا اکاؤنٹ، پیکج اور محفوظ ریکارڈ برقرار رکھتے ہوئے ذاتی، کاروباری، تصاویر اور GPS تفصیلات مکمل کریں۔'
                    : 'Complete your KYC, office photos, GPS pin, and consents while preserving your existing account & packages.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsProfileCompleteWizardOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-5 overflow-y-auto">
              <VendorRegistrationWizard
                mode="complete_profile"
                existingUser={currentUser}
                lang={lang}
                onCancel={() => setIsProfileCompleteWizardOpen(false)}
                onSubmit={(payload: VendorWizardSubmissionPayload) => {
                  const res = StorageService.updateVendorVerificationProfile(currentUser.id, {
                    full_name: payload.full_name,
                    full_name_ur: payload.full_name_ur,
                    father_or_husband_name: payload.father_or_husband_name,
                    cnic: payload.cnic,
                    mobile: payload.mobile,
                    alternate_mobile: payload.alternate_mobile,
                    whatsapp_number: payload.whatsapp_number,
                    permanent_address: payload.permanent_address,
                    current_address: payload.current_address,
                    address: payload.address,
                    province: payload.province,
                    district: payload.district,
                    tehsil: payload.tehsil,
                    city: payload.city,
                    business_name: payload.business_name,
                    professional_designation: payload.professional_designation,
                    license_number: payload.license_number,
                    court_or_tehsil_office: payload.court_or_tehsil_office,
                    experience_years: payload.experience_years,
                    specialization_areas: payload.specialization_areas,
                    affidavit: payload.affidavit,
                    verification_profile: payload.verification_profile,
                  });
                  if (res.success) {
                    setIsProfileCompleteWizardOpen(false);
                    setProfileCompleteNotice(
                      res.gpsChanged
                        ? isUrdu
                          ? 'پروفائل محفوظ ہو گئی! GPS مقام تبدیل ہونے کی وجہ سے دوبارہ تصدیق ایڈمن کو ارسال کر دی گئی ہے۔'
                          : 'Profile saved! Because your office GPS changed, Admin re-verification has been triggered.'
                        : isUrdu
                        ? 'آپ کی تصدیقی پروفائل کامیابی سے اپ ڈیٹ ہو گئی!'
                        : 'Your verification profile has been updated successfully!'
                    );
                    onUserUpdated?.();
                  }
                }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
};
