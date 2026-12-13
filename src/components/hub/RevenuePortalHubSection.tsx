import React, { useEffect, useMemo, useState } from 'react';
import {
  HUB_KEY_TO_MAIN_CATEGORY_ID,
  REVENUE_HUB_CATEGORIES,
  REVENUE_HUB_FILES,
  RevenueHubCategoryKey,
  RevenueHubFileItem,
  mapDocumentCategoryToHubKey,
} from '../../data/revenueHubCatalog';
import {
  BankBusinessDocCategoryId,
  Category,
  CivicIdentitySectionId,
  CourtLegalDocCategoryId,
  EmploymentHrDocCategoryId,
  LegalFormTemplate,
  LocalGovtDocCategoryId,
  OverseasDocCategoryId,
  PropertyDocCategoryId,
  RevenueDeptDocCategoryId,
  Subcategory,
  TaxationDocCategoryId,
  User,
  VehicleDocCategoryId,
} from '../../types';
import {
  PROPERTY_DOC_CATEGORIES,
  getTemplatePropertyCategoryIds,
  getTemplateVariants,
} from '../../data/propertyCategories';
import {
  VEHICLE_DOC_CATEGORIES,
  getTemplateVehicleCategoryIds,
} from '../../data/vehicleCategories';
import {
  BANK_BUSINESS_DOC_CATEGORIES,
  getTemplateBankBusinessCategoryIds,
} from '../../data/bankBusinessCategories';
import {
  COURT_LEGAL_DOC_CATEGORIES,
  getTemplateCourtLegalCategoryIds,
} from '../../data/courtLegalCategories';
import {
  OVERSEAS_DOC_CATEGORIES,
  getTemplateOverseasCategoryIds,
} from '../../data/overseasCategories';
import {
  TAXATION_DOC_CATEGORIES,
  getTemplateTaxationCategoryIds,
} from '../../data/taxationCategories';
import {
  LOCAL_GOVT_DOC_CATEGORIES,
  getHubFileLocalGovtCategoryIds,
  getTemplateLocalGovtCategoryIds,
} from '../../data/localGovtCategories';
import {
  CIVIC_IDENTITY_SECTIONS,
  getCivicSectionsForHubFile,
  getCivicSectionsForTemplate,
} from '../../data/civicIdentityCategories';
import {
  EMPLOYMENT_HR_DOC_CATEGORIES,
  getTemplateEmploymentHrCategoryIds,
} from '../../data/employmentHrCategories';
import {
  REVENUE_DEPT_DOC_CATEGORIES,
  getHubFileRevenueDeptCategoryIds,
  getTemplateRevenueDeptCategoryIds,
} from '../../data/revenueDeptCategories';
import {
  CALCULATOR_GROUPS,
  CalculatorGroupId,
  getCalculatorGroupForHubFile,
} from '../../data/calculatorCatalog';
import { CatalogItemLifecycleStatus, StorageService, isAdminAccount } from '../../services/storage';
import { getCategoryImageUrl, renderCategoryIcon } from '../../utils/categoryIcons';
import { CalculatorTabId } from '../calculator/RevenueCalculatorWorkspace';
import {
  downloadCategoriesCatalogPdf,
  CatalogPdfCategoryGroup,
} from '../../utils/exportCategoriesCatalogPdf';
import { HUB_CATEGORY_THUMBNAILS } from '../../utils/portalVisuals';
import {
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  Baby,
  Ban,
  Banknote,
  Bike,
  Briefcase,
  Building2,
  Bus,
  BusFront,
  Calculator,
  Car,
  CarFront,
  Check,
  ClipboardCheck,
  Compass,
  Container,
  Download,
  EyeOff,
  Factory,
  FileBadge,
  FileCheck,
  FileSignature,
  FileText,
  FolderOpen,
  Gavel,
  GitFork,
  Globe2,
  Handshake,
  Home,
  IdCard,
  Landmark,
  Languages,
  Layers,
  Loader2,
  Lock,
  Map as MapIcon,
  MapPin,
  Navigation,
  Pencil,
  PieChart,
  Plane,
  Receipt,
  Scale,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Stamp,
  Store,
  Table2,
  TableProperties,
  Tractor,
  Trash2,
  Truck,
  UserMinus,
  Users,
  Wrench,
  X,
  Zap,
} from 'lucide-react';

interface RevenuePortalHubSectionProps {
  lang: 'ur' | 'en';
  onOpenHubFile: (page: string) => void;
  onOpenCalculator: (initialTab?: CalculatorTabId) => void;
  onOpenSurveyCalculator: () => void;
  onOpenTemplateLibrary: () => void;
  documentCategories?: Category[];
  documentSubcategories?: Subcategory[];
  documentTemplates?: LegalFormTemplate[];
  currentUser?: User | null;
  onOpenLogin?: (customNotice?: string) => void;
  onOpenRegister?: () => void;
  onLaunchLegalDraft?: (tplId: string, catId?: string, subId?: string) => void;
  onConfigureCategoryPageSetup?: (cat: Category) => void;
  onNavigateToVendor?: (categoryId?: string, subcategoryId?: string, templateId?: string) => void;
  onOpenFeaturedDeedHub?: () => void;
  onCatalogChanged?: () => void;
  selectedCategory?: RevenueHubCategoryKey | null;
  onSelectCategory?: (cat: RevenueHubCategoryKey | null) => void;
  onBack?: () => void;
}

function renderHubIcon(iconName: string, className: string) {
  switch (iconName) {
    case 'FileSignature':
      return <FileSignature className={className} />;
    case 'ScrollText':
      return <ScrollText className={className} />;
    case 'Scale':
      return <Scale className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'PieChart':
      return <PieChart className={className} />;
    case 'GitFork':
      return <GitFork className={className} />;
    case 'Table2':
      return <Table2 className={className} />;
    case 'TableProperties':
      return <TableProperties className={className} />;
    case 'Map':
      return <MapIcon className={className} />;
    case 'FolderOpen':
      return <FolderOpen className={className} />;
    case 'Building2':
      return <Building2 className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Stamp':
      return <Stamp className={className} />;
    case 'Car':
      return <Car className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Handshake':
      return <Handshake className={className} />;
    case 'Home':
      return <Home className={className} />;
    case 'Calculator':
      return <Calculator className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'IdCard':
      return <IdCard className={className} />;
    case 'Languages':
      return <Languages className={className} />;
    case 'FileBadge':
      return <FileBadge className={className} />;
    case 'Baby':
      return <Baby className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Gavel':
      return <Gavel className={className} />;
    case 'Globe2':
      return <Globe2 className={className} />;
    case 'ShieldAlert':
      return <ShieldAlert className={className} />;
    case 'MapPin':
      return <MapPin className={className} />;
    case 'Receipt':
      return <Receipt className={className} />;
    default:
      return <FileSignature className={className} />;
  }
}

const HUB_CATEGORY_IMAGES = HUB_CATEGORY_THUMBNAILS;

function stripLeadingNumberPrefix(title: string): string {
  return (title || '').replace(/^\s*[\d۰-۹]+\s*[۔.\-:]\s*/, '').trim();
}

export const RevenuePortalHubSection: React.FC<RevenuePortalHubSectionProps> = ({
  lang,
  onOpenHubFile,
  onOpenCalculator,
  onOpenSurveyCalculator,
  onOpenTemplateLibrary,
  documentCategories = [],
  documentSubcategories: _documentSubcategories = [],
  documentTemplates = [],
  currentUser = null,
  onOpenLogin,
  onOpenRegister,
  onLaunchLegalDraft,
  onConfigureCategoryPageSetup,
  onNavigateToVendor,
  onOpenFeaturedDeedHub,
  onCatalogChanged,
  selectedCategory: controlledSelectedCategory,
  onSelectCategory,
  onBack,
}) => {
  const isUrdu = lang === 'ur';
  const isAdmin = isAdminAccount(currentUser);
  const [internalSelectedCategory, setInternalSelectedCategory] =
    useState<RevenueHubCategoryKey | null>(null);
  const selectedCategory =
    controlledSelectedCategory !== undefined ? controlledSelectedCategory : internalSelectedCategory;
  const setSelectedCategory = (next: RevenueHubCategoryKey | null) => {
    if (onSelectCategory) {
      onSelectCategory(next);
    } else {
      setInternalSelectedCategory(next);
    }
  };
  const [fileSearch, setFileSearch] = useState('');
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
  const [selectedCalcGroupId, setSelectedCalcGroupId] = useState<CalculatorGroupId | 'all'>('all');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [catalogTick, setCatalogTick] = useState(0);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [confirmDeleteItemKey, setConfirmDeleteItemKey] = useState<string | null>(null);
  const [confirmDeleteActiveCat, setConfirmDeleteActiveCat] = useState(false);
  const [failedThumbKeys, setFailedThumbKeys] = useState<Record<string, boolean>>({});
  const markThumbFailed = (key: string) =>
    setFailedThumbKeys((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  const [pendingDraftTarget, setPendingDraftTarget] = useState<{
    tplId: string;
    catId?: string;
  } | null>(null);

  useEffect(() => {
    if (!actionNotice) return;
    const timer = window.setTimeout(() => setActionNotice(null), 3200);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  useEffect(() => {
    if (!currentUser || !pendingDraftTarget) return;
    const target = pendingDraftTarget;
    setPendingDraftTarget(null);
    if (onLaunchLegalDraft) {
      onLaunchLegalDraft(target.tplId, target.catId, '');
    }
  }, [currentUser, pendingDraftTarget, onLaunchLegalDraft]);

  const liveCategories = useMemo(
    () => (catalogTick > 0 ? StorageService.getCategories() : documentCategories),
    [catalogTick, documentCategories]
  );

  const hubFileStatusMap = useMemo(
    () => StorageService.getHubFileStatusMap(),
    [catalogTick, documentTemplates, documentCategories]
  );

  const hubCategoryStatusMap = useMemo(
    () => StorageService.getHubCategoryStatusMap(),
    [catalogTick, documentCategories]
  );

  const isCategoryPublished = (key: RevenueHubCategoryKey): boolean => {
    const status = hubCategoryStatusMap[key];
    if (status && status !== 'active') return false;
    const catId = HUB_KEY_TO_MAIN_CATEGORY_ID[key];
    const match = liveCategories.find((c) => c.id === catId);
    if (match && match.is_active === false) return false;
    return true;
  };

  const isPortalFilePublished = (page: string): boolean => {
    const status = hubFileStatusMap[page];
    return !status || status === 'active';
  };

  const liveTemplates = useMemo(() => {
    const base =
      catalogTick > 0
        ? StorageService.getLegalTemplates().filter(
            (t) => t.is_active && (t.workflow_status || 'published') === 'published'
          )
        : documentTemplates;
    return base.filter((t) => StorageService.getLegalTemplateLifecycleStatus(t) === 'active');
  }, [catalogTick, documentTemplates, hubFileStatusMap]);

  const hubFileOverrides = useMemo(
    () => StorageService.getHubFileCategoryOverrides(),
    [catalogTick]
  );

  const resolveHubFileCategory = (file: RevenueHubFileItem): RevenueHubCategoryKey =>
    hubFileOverrides[file.page] || file.category;

  const docCategoryByHubKey = useMemo(() => {
    const map: Partial<Record<RevenueHubCategoryKey, Category>> = {};
    REVENUE_HUB_CATEGORIES.forEach((hubCat) => {
      const targetId = HUB_KEY_TO_MAIN_CATEGORY_ID[hubCat.key];
      const match =
        liveCategories.find((c) => c.id === targetId) ||
        liveCategories.find((c) => mapDocumentCategoryToHubKey(c) === hubCat.key);
      if (match) {
        map[hubCat.key] = match;
      }
    });
    return map;
  }, [liveCategories]);

  const templatesByHubKey = useMemo(() => {
    const grouped: Record<RevenueHubCategoryKey, LegalFormTemplate[]> = {
      deed: [],
      wirasat: [],
      patwar: [],
      stamps: [],
      civic: [],
      courts: [],
      calculators: [],
      property: [],
      bank_business: [],
      overseas: [],
      taxation: [],
      local_govt: [],
      employment_hr: [],
      utilities: [],
      police_fia: [],
      family_uc: [],
      education: [],
      agriculture: [],
      govt_complaints: [],
    };
    const seenByKey: Record<RevenueHubCategoryKey, Set<string>> = {
      deed: new Set(),
      wirasat: new Set(),
      patwar: new Set(),
      stamps: new Set(),
      civic: new Set(),
      courts: new Set(),
      calculators: new Set(),
      property: new Set(),
      bank_business: new Set(),
      overseas: new Set(),
      taxation: new Set(),
      local_govt: new Set(),
      employment_hr: new Set(),
      utilities: new Set(),
      police_fia: new Set(),
      family_uc: new Set(),
      education: new Set(),
      agriculture: new Set(),
      govt_complaints: new Set(),
    };
    const catLookup = new Map(liveCategories.map((c) => [c.id, c]));

    const pushToHub = (hubKey: RevenueHubCategoryKey, tpl: LegalFormTemplate) => {
      if (onOpenFeaturedDeedHub && hubKey === 'deed') return;
      if (!isCategoryPublished(hubKey)) return;
      if (seenByKey[hubKey].has(tpl.id)) return;
      seenByKey[hubKey].add(tpl.id);
      grouped[hubKey].push(tpl);
    };

    liveTemplates.forEach((tpl) => {
      const catMeta = catLookup.get(tpl.category_id);
      const hubKey = mapDocumentCategoryToHubKey(
        catMeta || {
          id: tpl.category_id,
          name: tpl.title,
          name_ur: tpl.title_ur,
          description: tpl.description,
        }
      );
      pushToHub(hubKey, tpl);

      if (Array.isArray(tpl.additional_category_ids) && tpl.additional_category_ids.length > 0) {
        for (const extraCatId of tpl.additional_category_ids) {
          const extraMeta = catLookup.get(extraCatId);
          const extraHubKey = mapDocumentCategoryToHubKey(
            extraMeta || { id: extraCatId }
          );
          pushToHub(extraHubKey, tpl);
        }
      }
    });

    return grouped;
  }, [liveTemplates, liveCategories, onOpenFeaturedDeedHub, hubCategoryStatusMap]);

  const moduleCountsByHubKey = useMemo(() => {
    const map: Record<RevenueHubCategoryKey, number> = {
      deed: 0,
      wirasat: 0,
      patwar: 0,
      stamps: 0,
      civic: 0,
      courts: 0,
      calculators: 0,
      property: 0,
      bank_business: 0,
      overseas: 0,
      taxation: 0,
      local_govt: 0,
      employment_hr: 0,
      utilities: 0,
      police_fia: 0,
      family_uc: 0,
      education: 0,
      agriculture: 0,
      govt_complaints: 0,
    };
    REVENUE_HUB_FILES.forEach((f) => {
      if (onOpenFeaturedDeedHub && f.category === 'deed') return;
      if (!isPortalFilePublished(f.page)) return;
      const effectiveCat = hubFileOverrides[f.page] || f.category;
      if (!isCategoryPublished(effectiveCat)) return;
      map[effectiveCat] += 1;
    });
    return map;
  }, [onOpenFeaturedDeedHub, hubFileOverrides, hubFileStatusMap, hubCategoryStatusMap, liveCategories]);

  const totalHubModules = useMemo(
    () => Object.values(moduleCountsByHubKey).reduce((sum, n) => sum + n, 0),
    [moduleCountsByHubKey]
  );
  const totalHubTemplates = useMemo(
    () => Object.values(templatesByHubKey).reduce((sum, list) => sum + list.length, 0),
    [templatesByHubKey]
  );

  const canHubAccess = StorageService.canUserAccessFeature(currentUser, 'hub_modules');
  const canCalcAccess = StorageService.canUserAccessFeature(currentUser, 'calculators');
  const canSurveyAccess = StorageService.canUserAccessFeature(currentUser, 'survey_calculator');
  const canDraftAccess = StorageService.canUserAccessFeature(currentUser, 'draft_templates');

  const getFilePermission = (file: RevenueHubFileItem) => {
    if (file.mode === 'calculator') return canCalcAccess;
    if (file.mode === 'survey_calc') return canSurveyAccess;
    return canHubAccess;
  };

  const handleLaunchFile = (file: RevenueHubFileItem) => {
    const perm = getFilePermission(file);
    if (!perm.allowed && currentUser) {
      setActionNotice(
        (isUrdu ? perm.messageUr : perm.messageEn) ||
          (isUrdu ? 'اس فائل تک رسائی محدود ہے۔' : 'Access to this file is restricted.')
      );
      return;
    }
    if (file.mode === 'calculator') {
      onOpenCalculator(file.calculatorTab || 'tab-tax');
    } else if (file.mode === 'survey_calc') {
      onOpenSurveyCalculator();
    } else {
      onOpenHubFile(file.page);
    }
  };

  const handleOpenLegalDraft = (tplId: string, catId?: string) => {
    if (!canDraftAccess.allowed) {
      if (!currentUser && onOpenLogin) {
        setPendingDraftTarget({ tplId, catId });
        try {
          sessionStorage.setItem(
            'mae_pending_draft_launch',
            JSON.stringify({ id: tplId, categoryId: catId || 'cat-property', subcategoryId: '' })
          );
        } catch {
          // ignore
        }
        onOpenLogin(isUrdu ? canDraftAccess.messageUr : canDraftAccess.messageEn);
        return;
      }
      setActionNotice(
        (isUrdu ? canDraftAccess.messageUr : canDraftAccess.messageEn) ||
          (isUrdu ? 'اس مسودے تک رسائی محدود ہے۔' : 'Access to this draft is restricted.')
      );
      return;
    }
    if (onLaunchLegalDraft) {
      onLaunchLegalDraft(tplId, catId, '');
      return;
    }
    onOpenTemplateLibrary();
  };

  const visibleHubCategories = useMemo(() => {
    const rawOrdered = !onOpenFeaturedDeedHub
      ? REVENUE_HUB_CATEGORIES.filter((c) => isCategoryPublished(c.key))
      : (() => {
          const withoutDeed = REVENUE_HUB_CATEGORIES.filter(
            (c) => c.key !== 'deed' && isCategoryPublished(c.key)
          );
          const propertyCat = withoutDeed.find((c) => c.key === 'property');
          const middleCats = withoutDeed.filter(
            (c) =>
              c.key !== 'property' &&
              c.key !== 'bank_business' &&
              c.key !== 'overseas' &&
              c.key !== 'taxation' &&
              c.key !== 'local_govt' &&
              c.key !== 'employment_hr' &&
              c.key !== 'utilities' &&
              c.key !== 'police_fia' &&
              c.key !== 'family_uc' &&
              c.key !== 'education' &&
              c.key !== 'agriculture' &&
              c.key !== 'govt_complaints'
          );
          const bankCat = withoutDeed.find((c) => c.key === 'bank_business');
          const overseasCat = withoutDeed.find((c) => c.key === 'overseas');
          const taxationCat = withoutDeed.find((c) => c.key === 'taxation');
          const localGovtCat = withoutDeed.find((c) => c.key === 'local_govt');
          const employmentHrCat = withoutDeed.find((c) => c.key === 'employment_hr');
          const utilitiesCat = withoutDeed.find((c) => c.key === 'utilities');
          const policeFiaCat = withoutDeed.find((c) => c.key === 'police_fia');
          const familyUcCat = withoutDeed.find((c) => c.key === 'family_uc');
          const educationCat = withoutDeed.find((c) => c.key === 'education');
          const agricultureCat = withoutDeed.find((c) => c.key === 'agriculture');
          const govtComplaintsCat = withoutDeed.find((c) => c.key === 'govt_complaints');
          return [
            ...(propertyCat
              ? [
                  {
                    ...propertyCat,
                    titleUr: 'املاک و جائیداد پورٹل',
                    titleEn: 'Property & Real Estate Hub',
                    shortTitleUr: 'املاک و جائیداد',
                    shortTitleEn: 'Property & Real Estate',
                    subtitleUr:
                      'جائیداد کی خرید و فروخت، بیع نامہ، کرایہ نامہ (Rent Agreement)، ٹوکن و بیعانہ معاہدہ اور قبضہ نامہ فائلیں',
                    subtitleEn:
                      'Property sale & purchase deeds, rent agreements, token & bayana contracts, possession & real estate files',
                  },
                ]
              : []),
            ...middleCats,
            ...(bankCat
              ? [
                  {
                    ...bankCat,
                    titleUr: 'بینک و کاروباری دستاویزات',
                    titleEn: 'Bank & Business Deeds',
                  },
                ]
              : []),
            ...(overseasCat
              ? [
                  {
                    ...overseasCat,
                    titleUr: 'بیرونِ ملک و امیگریشن دستاویزات',
                    titleEn: 'Overseas & Immigration Documentation',
                  },
                ]
              : []),
            ...(taxationCat
              ? [
                  {
                    ...taxationCat,
                    titleUr: 'ٹیکس، ایکسائز و ٹیکسیشن امور',
                    titleEn: 'Taxation, Excise & Income Tax Affairs',
                  },
                ]
              : []),
            ...(localGovtCat
              ? [
                  {
                    ...localGovtCat,
                    titleUr: 'لوکل گورنمنٹ و میونسپل سروسز',
                    titleEn: 'Local Government & Municipal Services',
                  },
                ]
              : []),
            ...(employmentHrCat
              ? [
                  {
                    ...employmentHrCat,
                    titleUr: 'ملازمت، لیبر و HR دستاویزات',
                    titleEn: 'Employment, Labour & HR Documentation',
                  },
                ]
              : []),
            ...(utilitiesCat ? [utilitiesCat] : []),
            ...(policeFiaCat ? [policeFiaCat] : []),
            ...(familyUcCat ? [familyUcCat] : []),
            ...(educationCat ? [educationCat] : []),
            ...(agricultureCat ? [agricultureCat] : []),
            ...(govtComplaintsCat ? [govtComplaintsCat] : []),
          ];
        })();

    return rawOrdered.map((cat, idx) => {
      const orderNumber = idx + 1;
      const cleanUr = stripLeadingNumberPrefix(cat.titleUr);
      const cleanEn = stripLeadingNumberPrefix(cat.titleEn);
      return {
        ...cat,
        orderNumber,
        cleanTitleUr: cleanUr,
        cleanTitleEn: cleanEn,
        titleUr: `${orderNumber}. ${cleanUr}`,
        titleEn: `${String(orderNumber).padStart(2, '0')}. ${cleanEn}`,
      };
    });
  }, [onOpenFeaturedDeedHub, docCategoryByHubKey, hubCategoryStatusMap, liveCategories]);

  const handleSetActiveCategoryLifecycle = (
    catKey: RevenueHubCategoryKey,
    nextStatus: CatalogItemLifecycleStatus
  ) => {
    if (!isAdmin) return;
    StorageService.setHubCategoryStatus(catKey, nextStatus);
    setConfirmDeleteActiveCat(false);
    setSelectedCategory(null);
    setCatalogTick((t) => t + 1);
    onCatalogChanged?.();
    const labelMap: Record<CatalogItemLifecycleStatus, string> = isUrdu
      ? {
          active: 'کیٹیگری شائع کر دی گئی۔',
          unpublished: 'کیٹیگری ان پبلش کر دی گئی (ایڈمن پینل سے دوبارہ شائع کی جا سکتی ہے)۔',
          suspended: 'کیٹیگری معطل (Suspend) کر دی گئی (ایڈمن پینل سے بحال کی جا سکتی ہے)۔',
          deleted: 'کیٹیگری حذف کر دی گئی (ایڈمن پینل سے بحال کی جا سکتی ہے)۔',
        }
      : {
          active: 'Category published.',
          unpublished: 'Category unpublished (can be re-published from Admin Panel).',
          suspended: 'Category suspended (can be restored from Admin Panel).',
          deleted: 'Category deleted (can be restored from Admin Panel).',
        };
    setActionNotice(labelMap[nextStatus]);
  };

  const handleSetPortalFileLifecycle = (
    file: RevenueHubFileItem,
    nextStatus: CatalogItemLifecycleStatus
  ) => {
    if (!isAdmin) return;
    StorageService.setHubFileStatus(file.page, nextStatus);
    setConfirmDeleteItemKey(null);
    setCatalogTick((t) => t + 1);
    onCatalogChanged?.();
    const title = isUrdu ? file.titleUr : file.titleEn;
    setActionNotice(
      nextStatus === 'unpublished'
        ? isUrdu
          ? `"${title}" ان پبلش کر دی گئی۔`
          : `Unpublished "${title}".`
        : nextStatus === 'suspended'
        ? isUrdu
          ? `"${title}" معطل (Suspend) کر دی گئی۔`
          : `Suspended "${title}".`
        : isUrdu
        ? `"${title}" حذف کر دی گئی۔`
        : `Deleted "${title}".`
    );
  };

  const handleSetDraftLifecycle = (
    tpl: LegalFormTemplate,
    nextStatus: CatalogItemLifecycleStatus
  ) => {
    if (!isAdmin) return;
    if (nextStatus === 'deleted') {
      StorageService.deleteLegalTemplatePermanently(tpl.id);
    } else {
      StorageService.setLegalTemplateLifecycleStatus(tpl.id, nextStatus);
    }
    setConfirmDeleteItemKey(null);
    setCatalogTick((t) => t + 1);
    onCatalogChanged?.();
    const title = isUrdu ? tpl.title_ur : tpl.title;
    setActionNotice(
      nextStatus === 'unpublished'
        ? isUrdu
          ? `"${title}" ان پبلش کر دیا گیا۔`
          : `Unpublished "${title}".`
        : nextStatus === 'suspended'
        ? isUrdu
          ? `"${title}" معطل (Suspend) کر دیا گیا۔`
          : `Suspended "${title}".`
        : isUrdu
        ? `"${title}" حذف کر دیا گیا۔`
        : `Deleted "${title}".`
    );
  };

  const handleMoveHubFile = (file: RevenueHubFileItem, targetKey: RevenueHubCategoryKey) => {
    if (!isAdmin) return;
    StorageService.setHubFileCategoryOverride(file.page, targetKey);
    setCatalogTick((t) => t + 1);
    onCatalogChanged?.();
    const targetMeta = visibleHubCategories.find((c) => c.key === targetKey);
    setActionNotice(
      isUrdu
        ? `"${file.titleUr}" منتقل کر دی گئی → ${targetMeta?.titleUr || ''}`
        : `Moved "${file.titleEn}" → ${targetMeta?.titleEn || ''}`
    );
  };

  const handleMoveLegalTemplate = (tpl: LegalFormTemplate, targetKey: RevenueHubCategoryKey) => {
    if (!isAdmin) return;
    const targetCatId = HUB_KEY_TO_MAIN_CATEGORY_ID[targetKey];
    if (!targetCatId) return;
    StorageService.moveLegalTemplateToCategory(tpl.id, targetCatId);
    setCatalogTick((t) => t + 1);
    onCatalogChanged?.();
    const targetMeta = visibleHubCategories.find((c) => c.key === targetKey);
    setActionNotice(
      isUrdu
        ? `"${tpl.title_ur}" منتقل کر دیا گیا → ${targetMeta?.titleUr || ''}`
        : `Moved "${tpl.title}" → ${targetMeta?.titleEn || ''}`
    );
  };

  const isViewingFiles = selectedCategory !== null;
  const activeCategoryMeta = selectedCategory
    ? visibleHubCategories.find((c) => c.key === selectedCategory) || null
    : null;
  const activeDocCategory = selectedCategory ? docCategoryByHubKey[selectedCategory] || null : null;

  const normalizedQuery = fileSearch.trim().toLowerCase();

  const getPropertyHubFileRank = (page: string): number => {
    const exactOrder: Record<string, number> = {
      'waseeqa.html?cat=sale': 1,
      'house_sale_pt1.html': 2,
      'stamps.html?cat=bayana': 3,
      'stamps.html?cat=rent': 4,
      'family_property_files.html?mode=possession': 5,
      'waseeqa.html?cat=gift': 6,
      'waseeqa.html?cat=exchange': 7,
      'waseeqa.html?cat=relinquish': 8,
      'waseeqa.html?cat=poa': 9,
      'waseeqa.html?cat=mortgage': 10,
      'waseeqa.html?cat=revoke': 11,
      'family_property_files.html?mode=easement': 12,
      'pakistan_affidavits.html?cat=property': 13,
      'deed.html': 14,
      'challan.html': 15,
      'survey.html': 16,
      'fard.html': 17,
    };
    if (exactOrder[page] !== undefined) return exactOrder[page];
    const basePage = page.split('?')[0];
    const baseOrder: Record<string, number> = {
      'waseeqa.html': 18,
      'stamps.html': 19,
      'family_property_files.html': 20,
      'pakistan_affidavits.html': 21,
    };
    return baseOrder[basePage] ?? 50;
  };

  const getPropertyTemplateRank = (tpl: LegalFormTemplate): number => {
    const exactOrder: Record<string, number> = {
      'tpl-con-house-sale-deed': 1,
      'tpl-prop-plot-sale-deed': 2,
      'tpl-prop-house-sale-pt1': 3,
      'tpl-con-sale': 4,
      'tpl-aff-bayana': 5,
      'tpl-priv-bayana-receipt': 6,
      'tpl-wn-prop-society-sale': 7,
      'tpl-ten-res': 8,
      'tpl-ten-com': 9,
      'tpl-prop-possession-memo': 10,
      'tpl-wn-prop-surrender-deed': 11,
      'tpl-prop-bayana-cancellation': 12,
      'tpl-wn-prop-tatima-registry': 13,
      'tpl-poa-gen': 14,
      'tpl-wn-poa-gpa-endorsement': 15,
      'tpl-poa-revocation': 16,
    };
    if (exactOrder[tpl.id] !== undefined) return exactOrder[tpl.id];
    const hay = `${tpl.title_ur || ''} ${tpl.title || ''}`.toLowerCase();
    if (hay.includes('بیع نامہ') || hay.includes('sale deed')) return 20;
    if (hay.includes('بیعانہ') || hay.includes('ٹوکن') || hay.includes('bayana')) return 25;
    if (hay.includes('کرایہ') || hay.includes('tenancy') || hay.includes('lease') || hay.includes('rent')) return 30;
    if (hay.includes('قبضہ') || hay.includes('possession')) return 35;
    if (hay.includes('ہبہ') || hay.includes('تبادلہ') || hay.includes('gift') || hay.includes('exchange')) return 40;
    if (hay.includes('دستبرداری') || hay.includes('منسوخی') || hay.includes('تتمہ') || hay.includes('surrender')) return 45;
    if (hay.includes('مختار') || hay.includes('power of attorney') || hay.includes('poa')) return 50;
    return 90;
  };

  const activeHubFiles = useMemo(() => {
    if (!selectedCategory) return [];
    if (onOpenFeaturedDeedHub && selectedCategory === 'deed') return [];
    if (selectedCategory === 'property' && selectedPropertyCatId !== 'all' && !normalizedQuery) {
      return [];
    }
    if (selectedCategory === 'bank_business' && selectedBankBusinessCatId !== 'all' && !normalizedQuery) {
      return [];
    }
    if (selectedCategory === 'courts' && selectedCourtLegalCatId !== 'all' && !normalizedQuery) {
      return [];
    }
    if (selectedCategory === 'overseas' && selectedOverseasCatId !== 'all' && !normalizedQuery) {
      return [];
    }
    if (selectedCategory === 'taxation' && selectedTaxationCatId !== 'all' && !normalizedQuery) {
      return [];
    }
    if (selectedCategory === 'stamps' && !selectedVehicleCatId) {
      return [];
    }
    let base = REVENUE_HUB_FILES.filter(
      (file) =>
        !(onOpenFeaturedDeedHub && file.category === 'deed') &&
        isPortalFilePublished(file.page) &&
        (hubFileOverrides[file.page] || file.category) === selectedCategory
    );
    if (selectedCategory === 'local_govt' && selectedLocalGovtCatId !== 'all') {
      base = base.filter((file) =>
        getHubFileLocalGovtCategoryIds(file).includes(selectedLocalGovtCatId)
      );
    }
    if (selectedCategory === 'civic' && selectedCivicSectionId !== 'all') {
      base = base.filter((file) =>
        getCivicSectionsForHubFile(file).includes(selectedCivicSectionId)
      );
    }
    if (selectedCategory === 'patwar' && selectedRevenueDeptCatId !== 'all') {
      base = base.filter((file) =>
        getHubFileRevenueDeptCategoryIds(file).includes(selectedRevenueDeptCatId)
      );
    }
    if (selectedCategory === 'calculators' && selectedCalcGroupId !== 'all') {
      base = base.filter((file) => getCalculatorGroupForHubFile(file) === selectedCalcGroupId);
    }
    const ordered =
      selectedCategory === 'property'
        ? [...base].sort((a, b) => getPropertyHubFileRank(a.page) - getPropertyHubFileRank(b.page))
        : base;
    if (!normalizedQuery) return ordered;
    return ordered.filter((item) =>
      [item.titleEn, item.titleUr, item.badgeEn, item.badgeUr, item.descriptionEn, item.descriptionUr, ...item.keywords]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [selectedCategory, selectedPropertyCatId, selectedVehicleCatId, selectedBankBusinessCatId, selectedCourtLegalCatId, selectedOverseasCatId, selectedTaxationCatId, selectedLocalGovtCatId, selectedCivicSectionId, selectedRevenueDeptCatId, selectedCalcGroupId, normalizedQuery, onOpenFeaturedDeedHub, hubFileOverrides, hubFileStatusMap]);

  const propertyCategoryCounts = useMemo(() => {
    const counts: Record<PropertyDocCategoryId, number> = {
      'prop-residential': 0,
      'prop-commercial': 0,
      'prop-agricultural': 0,
      'prop-industrial': 0,
      'prop-mixed-use': 0,
      'prop-other-special': 0,
    };
    const propTemplates = templatesByHubKey.property || [];
    for (const tpl of propTemplates) {
      const catIds = getTemplatePropertyCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const vehicleCategoryCounts = useMemo(() => {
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
    const vehTemplates = templatesByHubKey.stamps || [];
    for (const tpl of vehTemplates) {
      const catIds = getTemplateVehicleCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const bankBusinessCategoryCounts = useMemo(() => {
    const counts: Record<BankBusinessDocCategoryId, number> = {
      'bb-banking': 0,
      'bb-business': 0,
      'bb-commercial-premises': 0,
      'bb-money-payments': 0,
      'bb-affidavits': 0,
    };
    const bbTemplates = templatesByHubKey.bank_business || [];
    for (const tpl of bbTemplates) {
      const catIds = getTemplateBankBusinessCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const courtLegalCategoryCounts = useMemo(() => {
    const counts: Record<CourtLegalDocCategoryId, number> = {
      'ct-applications': 0,
      'ct-affidavits': 0,
      'ct-notices': 0,
      'ct-family-civil': 0,
      'ct-criminal-general': 0,
    };
    const list = templatesByHubKey.courts || [];
    for (const tpl of list) {
      const catIds = getTemplateCourtLegalCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const overseasCategoryCounts = useMemo(() => {
    const counts: Record<OverseasDocCategoryId, number> = {
      'ov-visa-immigration': 0,
      'ov-employment': 0,
      'ov-sponsorship': 0,
      'ov-travel-declarations': 0,
      'ov-property-poa': 0,
      'ov-personal-family': 0,
    };
    const list = templatesByHubKey.overseas || [];
    for (const tpl of list) {
      const catIds = getTemplateOverseasCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const taxationCategoryCounts = useMemo(() => {
    const counts: Record<TaxationDocCategoryId, number> = {
      'tax-income-fbr': 0,
      'tax-sales-business': 0,
      'tax-excise-vehicle': 0,
      'tax-property-other': 0,
      'tax-appeals-legal': 0,
    };
    const list = templatesByHubKey.taxation || [];
    for (const tpl of list) {
      const catIds = getTemplateTaxationCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const localGovtCategoryCounts = useMemo(() => {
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
    const lgHubFiles = REVENUE_HUB_FILES.filter(
      (file) =>
        isPortalFilePublished(file.page) &&
        (hubFileOverrides[file.page] || file.category) === 'local_govt'
    );
    for (const file of lgHubFiles) {
      for (const cid of getHubFileLocalGovtCategoryIds(file)) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    const list = templatesByHubKey.local_govt || [];
    for (const tpl of list) {
      const catIds = getTemplateLocalGovtCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey, hubFileOverrides, hubFileStatusMap]);

  const civicSectionCounts = useMemo(() => {
    const counts: Record<CivicIdentitySectionId, number> = {
      'civ-nadra-cnic': 0,
      'civ-citizenship-identity': 0,
      'civ-passport-travel': 0,
      'civ-other-preserved': 0,
    };
    const civicHubFiles = REVENUE_HUB_FILES.filter(
      (file) =>
        isPortalFilePublished(file.page) &&
        (hubFileOverrides[file.page] || file.category) === 'civic'
    );
    for (const file of civicHubFiles) {
      for (const sid of getCivicSectionsForHubFile(file)) {
        if (counts[sid] !== undefined) counts[sid] += 1;
      }
    }
    const civicTemplates = templatesByHubKey.civic || [];
    for (const tpl of civicTemplates) {
      for (const sid of getCivicSectionsForTemplate(tpl)) {
        if (counts[sid] !== undefined) counts[sid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey, hubFileOverrides, hubFileStatusMap]);

  const employmentHrCategoryCounts = useMemo(() => {
    const counts: Record<EmploymentHrDocCategoryId, number> = {
      'emp-agreements': 0,
      'emp-appointment': 0,
      'emp-resignation': 0,
      'emp-salary': 0,
      'emp-labour-rights': 0,
      'emp-hr-management': 0,
    };
    const list = templatesByHubKey.employment_hr || [];
    for (const tpl of list) {
      const catIds = getTemplateEmploymentHrCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey]);

  const revenueDeptCategoryCounts = useMemo(() => {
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
    const revHubFiles = REVENUE_HUB_FILES.filter(
      (file) =>
        isPortalFilePublished(file.page) &&
        (hubFileOverrides[file.page] || file.category) === 'patwar'
    );
    for (const file of revHubFiles) {
      for (const cid of getHubFileRevenueDeptCategoryIds(file)) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    const list = templatesByHubKey.patwar || [];
    for (const tpl of list) {
      const catIds = getTemplateRevenueDeptCategoryIds(tpl);
      for (const cid of catIds) {
        if (counts[cid] !== undefined) counts[cid] += 1;
      }
    }
    return counts;
  }, [templatesByHubKey, hubFileOverrides, hubFileStatusMap]);

  const calcGroupCounts = useMemo(() => {
    const counts: Record<CalculatorGroupId, number> = {
      'calc-tax-fees': 0,
      'calc-area-survey': 0,
      'calc-inheritance-shares': 0,
    };
    const calcFiles = REVENUE_HUB_FILES.filter(
      (file) =>
        isPortalFilePublished(file.page) &&
        (hubFileOverrides[file.page] || file.category) === 'calculators'
    );
    for (const file of calcFiles) {
      const gid = getCalculatorGroupForHubFile(file);
      if (counts[gid] !== undefined) counts[gid] += 1;
    }
    return counts;
  }, [hubFileOverrides, hubFileStatusMap]);

  const activeLegalTemplates = useMemo(() => {
    if (!selectedCategory) return [];
    let base = templatesByHubKey[selectedCategory] || [];
    if (selectedCategory === 'property' && selectedPropertyCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplatePropertyCategoryIds(tpl).includes(selectedPropertyCatId)
      );
    }
    if (selectedCategory === 'stamps') {
      if (!selectedVehicleCatId) return [];
      base = base.filter((tpl) =>
        getTemplateVehicleCategoryIds(tpl).includes(selectedVehicleCatId)
      );
    }
    if (selectedCategory === 'bank_business' && selectedBankBusinessCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateBankBusinessCategoryIds(tpl).includes(selectedBankBusinessCatId)
      );
    }
    if (selectedCategory === 'courts' && selectedCourtLegalCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateCourtLegalCategoryIds(tpl).includes(selectedCourtLegalCatId)
      );
    }
    if (selectedCategory === 'overseas' && selectedOverseasCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateOverseasCategoryIds(tpl).includes(selectedOverseasCatId)
      );
    }
    if (selectedCategory === 'taxation' && selectedTaxationCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateTaxationCategoryIds(tpl).includes(selectedTaxationCatId)
      );
    }
    if (selectedCategory === 'local_govt' && selectedLocalGovtCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateLocalGovtCategoryIds(tpl).includes(selectedLocalGovtCatId)
      );
    }
    if (selectedCategory === 'civic' && selectedCivicSectionId !== 'all') {
      base = base.filter((tpl) =>
        getCivicSectionsForTemplate(tpl).includes(selectedCivicSectionId)
      );
    }
    if (selectedCategory === 'employment_hr' && selectedEmploymentHrCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateEmploymentHrCategoryIds(tpl).includes(selectedEmploymentHrCatId)
      );
    }
    if (selectedCategory === 'patwar' && selectedRevenueDeptCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplateRevenueDeptCategoryIds(tpl).includes(selectedRevenueDeptCatId)
      );
    }
    const ordered =
      selectedCategory === 'property'
        ? [...base].sort((a, b) => {
            if (selectedPropertyCatId !== 'all') {
              const ordA = a.display_order ?? 9000 + getPropertyTemplateRank(a);
              const ordB = b.display_order ?? 9000 + getPropertyTemplateRank(b);
              if (ordA !== ordB) return ordA - ordB;
            }
            const rankA = a.is_property_module ? 100 + (a.display_order ?? 999) : getPropertyTemplateRank(a);
            const rankB = b.is_property_module ? 100 + (b.display_order ?? 999) : getPropertyTemplateRank(b);
            return rankA - rankB;
          })
        : selectedCategory === 'stamps'
        ? [...base].sort((a, b) => {
            const ordA = a.is_vehicle_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_vehicle_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'bank_business'
        ? [...base].sort((a, b) => {
            const ordA = a.is_bank_business_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_bank_business_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'courts'
        ? [...base].sort((a, b) => {
            const ordA = a.is_court_legal_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_court_legal_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'overseas'
        ? [...base].sort((a, b) => {
            const ordA = a.is_overseas_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_overseas_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'taxation'
        ? [...base].sort((a, b) => {
            const ordA = a.is_taxation_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_taxation_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'local_govt'
        ? [...base].sort((a, b) => {
            const ordA = a.is_local_govt_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_local_govt_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'employment_hr'
        ? [...base].sort((a, b) => {
            const ordA = a.is_employment_hr_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_employment_hr_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'patwar'
        ? [...base].sort((a, b) => {
            const ordA = a.is_revenue_dept_module ? (a.display_order ?? 500) : 9000 + (a.display_order ?? 999);
            const ordB = b.is_revenue_dept_module ? (b.display_order ?? 500) : 9000 + (b.display_order ?? 999);
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : selectedCategory === 'govt_complaints' ||
          selectedCategory === 'utilities' ||
          selectedCategory === 'police_fia' ||
          selectedCategory === 'family_uc' ||
          selectedCategory === 'education' ||
          selectedCategory === 'agriculture'
        ? [...base].sort((a, b) => {
            const ordA = a.display_order ?? 9000;
            const ordB = b.display_order ?? 9000;
            if (ordA !== ordB) return ordA - ordB;
            return (a.title || '').localeCompare(b.title || '');
          })
        : base;
    if (!normalizedQuery) return ordered;
    return ordered.filter((tpl) =>
      [tpl.title, tpl.title_ur, tpl.description, tpl.description_ur, tpl.serial_code, tpl.language, tpl.id]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [selectedCategory, selectedPropertyCatId, selectedVehicleCatId, selectedBankBusinessCatId, selectedCourtLegalCatId, selectedOverseasCatId, selectedTaxationCatId, selectedLocalGovtCatId, selectedCivicSectionId, selectedEmploymentHrCatId, selectedRevenueDeptCatId, templatesByHubKey, normalizedQuery]);

  const unifiedDirectFiles = useMemo(() => {
    type DirectEntry =
      | { kind: 'hub'; key: string; item: RevenueHubFileItem }
      | { kind: 'draft'; key: string; tpl: LegalFormTemplate };

    const seenKeys = new Set<string>();
    const list: DirectEntry[] = [];

    for (const item of activeHubFiles) {
      const k = `hub::${item.page}`;
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      list.push({ kind: 'hub', key: k, item });
    }

    for (const tpl of activeLegalTemplates) {
      const k = `draft::${tpl.id}`;
      if (seenKeys.has(k)) continue;
      seenKeys.add(k);
      list.push({ kind: 'draft', key: k, tpl });
    }

    return list;
  }, [activeHubFiles, activeLegalTemplates]);

  const totalCategoryFilesCount = selectedCategory
    ? (moduleCountsByHubKey[selectedCategory] || 0) + (templatesByHubKey[selectedCategory]?.length || 0)
    : 0;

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
    setSelectedCalcGroupId('all');
    if (!selectedCategory) return;
    const sectionEl = document.getElementById('revenue-portal-hub');
    if (sectionEl) {
      sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [selectedCategory]);

  return (
    <section
      id="revenue-portal-hub"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6"
    >
      <span id="services" className="block -mt-16 pt-16 pointer-events-none" aria-hidden="true" />

      {!isViewingFiles ? (
        /* MAIN DIRECTORY VIEW: Strictly Numbered 1–9 Main Categories Grid (Zero Sub-Categories) */
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center flex-wrap gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>{isUrdu ? 'ریونیو و ڈیڈ پورٹل ہوم' : 'REVENUE & DEED PORTAL DIRECTORY'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {isUrdu
                    ? `${visibleHubCategories.length} مرکزی کیٹیگریز · ${totalHubModules + totalHubTemplates} براہِ راست فائلیں`
                    : `${visibleHubCategories.length} Main Categories · ${totalHubModules + totalHubTemplates} Direct Files`}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {isUrdu
                  ? `مرکزی قانونی و ریونیو کیٹیگریز (1 تا ${visibleHubCategories.length})`
                  : `${visibleHubCategories.length} Main Legal & Revenue Categories (1–${visibleHubCategories.length})`}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {isUrdu
                  ? `کسی بھی 1 تا ${visibleHubCategories.length} کیٹیگری پر کلک کریں اور اس کے اندر موجود تمام متعلقہ فائلیں براہِ راست ایک کلک میں کھولیں۔`
                  : `Select any of the ${visibleHubCategories.length} main categories below to open its files directly in one click.`}
              </p>
            </div>

            <button
              type="button"
              disabled={isExportingPdf}
              onClick={async () => {
                if (isExportingPdf) return;
                setIsExportingPdf(true);
                try {
                  const groups: CatalogPdfCategoryGroup[] = visibleHubCategories.map((cat) => {
                    const pFiles = REVENUE_HUB_FILES.filter(
                      (f) =>
                        !(onOpenFeaturedDeedHub && f.category === 'deed') &&
                        isPortalFilePublished(f.page) &&
                        resolveHubFileCategory(f) === cat.key
                    );
                    const dFiles = templatesByHubKey[cat.key] || [];
                    return {
                      orderNumber: cat.orderNumber,
                      titleUr: cat.titleUr,
                      titleEn: cat.titleEn,
                      portalCount: pFiles.length,
                      draftCount: dFiles.length,
                      files: [
                        ...pFiles.map((f) => ({
                          titleUr: f.titleUr,
                          titleEn: f.titleEn,
                          typeUr: 'پورٹل ٹول',
                          typeEn: 'Portal Tool',
                        })),
                        ...dFiles.map((t) => ({
                          titleUr: t.title_ur,
                          titleEn: t.title,
                          typeUr: 'قانونی ڈرافٹ',
                          typeEn: 'Legal Draft',
                        })),
                      ],
                    };
                  });
                  await downloadCategoriesCatalogPdf(groups);
                } finally {
                  setIsExportingPdf(false);
                }
              }}
              className="px-4 h-10 rounded-xl bg-emerald-800 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExportingPdf ? (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              ) : (
                <Download className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span>
                {isExportingPdf
                  ? isUrdu
                    ? 'پی ڈی ایف تیار ہو رہی ہے...'
                    : 'Generating PDF...'
                  : isUrdu
                  ? 'مکمل فہرست PDF ڈاؤن لوڈ کریں'
                  : `Download ${visibleHubCategories.length}-Category List (PDF)`}
              </span>
            </button>
          </div>

          {actionNotice && (
            <div className="px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>{actionNotice}</span>
              </span>
              <button
                type="button"
                onClick={() => setActionNotice(null)}
                className="text-emerald-700 dark:text-emerald-300 hover:opacity-75"
                aria-label="Close notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleHubCategories.map((cat) => {
              const moduleCount = moduleCountsByHubKey[cat.key] || 0;
              const draftCount = (templatesByHubKey[cat.key] || []).length;
              const totalCount = moduleCount + draftCount;

              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.key);
                    setFileSearch('');
                  }}
                  className="group bg-slate-50/70 dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-600 dark:hover:border-emerald-500 rounded-2xl overflow-hidden text-start flex flex-col justify-between transition-all shadow-2xs hover:shadow-md cursor-pointer"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
                    {!failedThumbKeys[`cat:${cat.key}`] ? (
                      <img
                        src={HUB_CATEGORY_IMAGES[cat.key]}
                        alt={isUrdu ? cat.titleUr : cat.titleEn}
                        referrerPolicy="no-referrer"
                        onError={() => markThumbFailed(`cat:${cat.key}`)}
                        className="w-full h-full object-cover object-center brightness-[1.07] contrast-[1.06] saturate-[1.12] group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] flex items-center justify-center text-amber-300/85">
                        {renderHubIcon(cat.iconName, 'w-10 h-10')}
                      </div>
                    )}
                    <div className="absolute top-2.5 start-3">
                      <span className="inline-flex items-center justify-center min-w-[2rem] h-7 px-2 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/50 text-xs font-mono tabular-nums font-extrabold shadow-md">
                        {String(cat.orderNumber).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-xl border ${cat.accentClass} ring-2 ring-white/95 dark:ring-slate-900/90 backdrop-blur-xs flex items-center justify-center shadow-md shrink-0`}
                      >
                        {renderHubIcon(cat.iconName, 'w-4 h-4')}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/45 text-[11px] font-mono tabular-nums font-bold shadow-md">
                        {totalCount} {isUrdu ? 'فائلیں' : 'Files'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
                    <div className="space-y-1.5">
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 leading-snug">
                        {isUrdu ? cat.titleUr : cat.titleEn}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {isUrdu ? cat.subtitleUr : cat.subtitleEn}
                      </p>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-0.5">
                        {totalCount === 0
                          ? isUrdu
                            ? 'خالی / ترتیب کے لیے تیار'
                            : 'Empty — Ready for files'
                          : isUrdu
                          ? `${totalCount} براہِ راست فائلیں دستیاب`
                          : `${totalCount} Direct Files Available`}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <span>{isUrdu ? 'فائلیں کھولیں اور کام کریں' : 'Open Files & Start Working'}</span>
                      {isUrdu ? (
                        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 shrink-0" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 shrink-0" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* OPENED CATEGORY VIEW: 100% Deed Hukam Files Master Design & Structure
           - Only Category Title + Short Intro at top (NO other category lists, NO sub-categories)
           - Clean search bar directly below header
           - Unified flat grid of direct file cards with 1-click access */
        activeCategoryMeta && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
            {/* Master Header (Deed Hukam Files Style) */}
            <div className="px-5 py-4 border-b border-emerald-900/40 bg-emerald-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 shadow-xs">
                  {renderHubIcon(activeCategoryMeta.iconName, 'w-5 h-5')}
                </span>
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-base sm:text-xl font-extrabold leading-snug">
                    {isUrdu ? activeCategoryMeta.titleUr : activeCategoryMeta.titleEn}
                  </h2>
                  <p className="text-xs text-emerald-100/90 leading-relaxed line-clamp-2">
                    {isUrdu ? activeCategoryMeta.subtitleUr : activeCategoryMeta.subtitleEn}
                  </p>
                  <div className="text-xs text-amber-300 font-mono tabular-nums pt-0.5">
                    {(() => {
                      const catTemplates = selectedCategory ? templatesByHubKey[selectedCategory] || [] : [];
                      let urduVerCount = 0;
                      let enVerCount = 0;
                      for (const tpl of catTemplates) {
                        const variants = getTemplateVariants(tpl);
                        if (variants.some((v) => v.language === 'ur')) urduVerCount += 1;
                        if (variants.some((v) => v.language === 'en')) enVerCount += 1;
                      }
                      if (catTemplates.length > 0 && (urduVerCount > 0 || enVerCount > 0)) {
                        return isUrdu
                          ? `${totalCategoryFilesCount} فائلیں · ${urduVerCount} اردو + ${enVerCount} انگریزی ورژنز`
                          : `${totalCategoryFilesCount} Files · ${urduVerCount} Urdu + ${enVerCount} English Versions`;
                      }
                      return isUrdu
                        ? `${totalCategoryFilesCount} براہِ راست فائلیں — کلک کر کے فوری کھولیں`
                        : `${totalCategoryFilesCount} Direct Files — Click to Open`;
                    })()}
                  </div>
                </div>
              </div>

              <div className="flex items-center flex-wrap gap-2 shrink-0">
                {isAdmin && selectedCategory && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        handleSetActiveCategoryLifecycle(selectedCategory, 'unpublished')
                      }
                      className="px-2.5 h-9 rounded-lg bg-emerald-900/90 hover:bg-emerald-800 border border-emerald-800 text-emerald-100 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      title={isUrdu ? 'کیٹیگری ان پبلش کریں' : 'Unpublish Category'}
                    >
                      <EyeOff className="w-3.5 h-3.5 shrink-0" />
                      <span>{isUrdu ? 'ان پبلش' : 'Unpublish'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleSetActiveCategoryLifecycle(selectedCategory, 'suspended')
                      }
                      className="px-2.5 h-9 rounded-lg bg-emerald-900/90 hover:bg-emerald-800 border border-amber-500/40 text-amber-200 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                      title={isUrdu ? 'کیٹیگری معطل کریں' : 'Suspend Category'}
                    >
                      <Ban className="w-3.5 h-3.5 shrink-0" />
                      <span>{isUrdu ? 'معطل' : 'Suspend'}</span>
                    </button>
                    {confirmDeleteActiveCat ? (
                      <div className="inline-flex items-center gap-1 px-2 h-9 rounded-lg bg-rose-950 border border-rose-500 text-xs font-bold">
                        <button
                          type="button"
                          onClick={() =>
                            handleSetActiveCategoryLifecycle(selectedCategory, 'deleted')
                          }
                          className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                        >
                          {isUrdu ? 'یقینی حذف' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteActiveCat(false)}
                          className="p-1 rounded bg-slate-800 text-slate-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteActiveCat(true)}
                        className="px-2.5 h-9 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-700/60 text-rose-200 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        title={isUrdu ? 'کیٹیگری حذف کریں' : 'Delete Category'}
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{isUrdu ? 'حذف' : 'Delete'}</span>
                      </button>
                    )}
                  </>
                )}

                {currentUser && activeDocCategory && onConfigureCategoryPageSetup && (
                  <button
                    type="button"
                    onClick={() => onConfigureCategoryPageSetup(activeDocCategory)}
                    className="px-3 h-9 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>{isUrdu ? 'پیج سیٹ اپ' : 'Page Setup'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setFileSearch('');
                    if (onBack) {
                      onBack();
                    } else {
                      setSelectedCategory(null);
                    }
                  }}
                  className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isUrdu ? (
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{isUrdu ? 'واپس' : 'Back'}</span>
                </button>
              </div>
            </div>

            {/* Action Notice Banner (if any) */}
            {actionNotice && (
              <div className="px-5 py-2.5 bg-emerald-50 dark:bg-emerald-950/60 border-b border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{actionNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setActionNotice(null)}
                  className="text-emerald-700 dark:text-emerald-300 hover:opacity-75"
                  aria-label="Close notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* 6 Main Property Categories Bar (Category 1 Only — Zero Subcategories) */}
            {selectedCategory === 'property' && (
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
                        ? 'بغیر کسی ذیلی کیٹیگری کے ہر پراپرٹی قسم کے تمام اردو اور انگریزی معاہدے براہِ راست دستیاب ہیں۔'
                        : 'Direct access to complete Urdu & English agreements under each property type — no subcategories.'}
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
                      ? `تمام دستاویزات (${(templatesByHubKey.property || []).length})`
                      : `All Agreements (${(templatesByHubKey.property || []).length})`}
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
            {selectedCategory === 'stamps' && (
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
                        ? 'کسی بھی گاڑی (1 تا 12) کو منتخب کریں تو صرف اسی گاڑی کے اردو اور انگریزی معاہدے کھلیں گے۔'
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
                            setFileSearch('');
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
                            {activeLegalTemplates.length} {isUrdu ? 'فائلیں' : 'Files'}
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFileSearch('');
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
            {selectedCategory === 'bank_business' && (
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
                        ? 'بغیر کسی ذیلی کیٹیگری کے تمام 90 بینکنگ، کاروبار، دکان/دفتر، ادائیگی و بیاناتِ حلفی کے مکمل اردو اور انگریزی مسودات براہِ راست دستیاب ہیں۔'
                        : 'Direct access to complete Urdu & English banking applications, business agreements, shop/office deeds, payment receipts & affidavits — no subcategories.'}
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
                      ? `تمام دستاویزات (${(templatesByHubKey.bank_business || []).length})`
                      : `All Documents (${(templatesByHubKey.bank_business || []).length})`}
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
            {selectedCategory === 'courts' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'عدالتی و قانونی دستاویزات (1 تا 5) — متعلقہ سیکشن منتخب کریں'
                        : 'Court & Legal Documentation (1–5) — Select Document Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'عدالتی درخواستیں و دعویٰ جات، بیاناتِ حلفی و ضمانت نامے، قانونی نوٹسز، خاندانی و فوجداری درخواستیں اردو و انگریزی میں براہِ راست دستیاب ہیں۔'
                        : 'Direct access to bilingual Urdu & English court petitions, suits, affidavits, legal notices, family settlements & police applications.'}
                    </p>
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
                      ? `تمام دستاویزات (${(templatesByHubKey.courts || []).length})`
                      : `All Documents (${(templatesByHubKey.courts || []).length})`}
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
            {selectedCategory === 'overseas' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'بیرونِ ملک و امیگریشن دستاویزات (1 تا 6) — متعلقہ سیکشن منتخب کریں'
                        : 'Overseas & Immigration Documentation (1–6) — Select Document Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'ویزا و امیگریشن درخواستیں، بیرونِ ملک ملازمت، مالی اسپانسرشپ، سفر و پاسپورٹ، اوورسیز مختار نامے اور خاندانی اسناد انگریزی و اردو میں براہِ راست دستیاب ہیں۔'
                        : 'Direct access to bilingual English & Urdu visa letters, overseas employment contracts, sponsorships, travel declarations, overseas POA & personal affidavits.'}
                    </p>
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
                      ? `تمام دستاویزات (${(templatesByHubKey.overseas || []).length})`
                      : `All Documents (${(templatesByHubKey.overseas || []).length})`}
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
            {selectedCategory === 'taxation' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'ٹیکس، ایکسائز و ٹیکسیشن امور (A تا E) — متعلقہ سیکشن منتخب کریں'
                        : 'Taxation, Excise & Income Tax Affairs (A–E) — Select Document Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'وفاقی FBR انکم و سیلز ٹیکس، صوبائی ریونیو اتھارٹیز (PRA / SRB / KPRA / BRA)، ایکسائز و موٹر وہیکل، پراپرٹی ٹیکس اور ٹیکس اپیلوں کے مکمل اردو و انگریزی قانونی ڈرافٹس۔'
                        : 'Complete bilingual Urdu & English drafts for Federal FBR Income/Sales Tax, Provincial Revenue Authorities (PRA/SRB/KPRA/BRA), Excise & Motor Vehicles, Property Tax & Tax Appeals.'}
                    </p>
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
                      ? `تمام دستاویزات (${(templatesByHubKey.taxation || []).length})`
                      : `All Documents (${(templatesByHubKey.taxation || []).length})`}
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

                {/* Official-vs-Private Tax Portal Disclaimer */}
                <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isUrdu
                      ? 'اہم قانونی وضاحت: یہ تمام مسودے نجی طور پر تیار کردہ درخواستیں اور ورکنگ ڈرافٹس ہیں، سرکاری FBR یا صوبائی ایکسائز فارم نہیں۔ جہاں آن لائن فائلنگ لازمی ہو وہاں FBR IRIS، PRA/SRB/KPRA/BRA یا متعلقہ صوبائی ایکسائز پورٹل کے ذریعے جمع کرانا لازم ہے۔'
                      : 'Important Legal Notice: These templates are privately prepared legal applications and working drafts—not official FBR or Excise government forms. Where electronic filing is mandatory, submission through FBR IRIS, PRA/SRB/KPRA/BRA, or Provincial Excise portals is legally required.'}
                  </p>
                </div>
              </div>
            )}

            {/* Category 11: Local Government & Municipal Services — 8 Direct Sections (A–H) */}
            {selectedCategory === 'local_govt' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'لوکل گورنمنٹ و میونسپل سروسز (A تا H) — متعلقہ سیکشن منتخب کریں'
                        : 'Local Government & Municipal Services (A–H) — Select Document Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'میونسپل کمیٹیز، کارپوریشنز، تحصیل/ضلع/یونین کونسلز، کنٹونمنٹ بورڈز اور ڈویلپمنٹ اتھارٹیز کے لیے صوبہ وار اردو و انگریزی قانونی ڈرافٹس۔'
                        : 'Province-wise bilingual Urdu & English drafts for Municipal Committees, Corporations, Tehsil/District/Union Councils, Cantonment Boards & Development Authorities.'}
                    </p>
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
                      ? `تمام دستاویزات (${(templatesByHubKey.local_govt || []).length})`
                      : `All Documents (${(templatesByHubKey.local_govt || []).length})`}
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
                          return <Compass className="w-4 h-4" />;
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

                {/* Legal Authority & UC vs NADRA Disclaimer */}
                <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isUrdu
                      ? 'قانونی دائرہ اختیار کی وضاحت: میونسپل کمیٹی/کارپوریشن، کنٹونمنٹ بورڈ، ڈویلپمنٹ اتھارٹی (LDA/SBCA/CDA/PDA/QDA) اور یونین کونسل کے اختیارات الگ الگ ہیں۔ یونین کونسل صرف مقامی پیدائش، وفات، نکاح و طلاق (CRMS) کے اندراج کی مجاز ہے جبکہ شناختی کارڈ (CNIC)، ب فارم اور FRC خالصتاً نادرا کے دائرہ اختیار میں آتے ہیں۔'
                      : 'Jurisdictional Notice: Municipal Committees/Corporations, Cantonment Boards, Development Authorities (LDA/SBCA/CDA/PDA/QDA), and Union Councils exercise separate statutory powers. Union Councils register local vital records (CRMS Birth/Death/Marriage/Divorce) only, while CNIC, B-Form (CRC), and FRC remain exclusively under NADRA.'}
                  </p>
                </div>
              </div>
            )}

            {/* Category 12: Employment, Labour & HR Documentation — 6 Direct Sections (A–F) */}
            {selectedCategory === 'employment_hr' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'ملازمت، لیبر و HR دستاویزات (A تا F) — متعلقہ سیکشن منتخب کریں'
                        : 'Employment, Labour & HR Documentation (A–F) — Select Document Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'ملازمت کے معاہدے، تقرری و سروس اسناد، استعفیٰ و برطرفی، تنخواہ و مالی امور، لیبر شکایات اور HR فارمز کے مکمل دو لسانی (اردو و انگریزی) ڈرافٹس۔'
                        : 'Complete bilingual Urdu & English drafts for employment agreements, appointment & service letters, resignation/termination, salary & loans, labour rights complaints, and HR records.'}
                    </p>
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
                      ? `تمام دستاویزات (${(templatesByHubKey.employment_hr || []).length})`
                      : `All Documents (${(templatesByHubKey.employment_hr || []).length})`}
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

                {/* Pakistan Provincial vs Federal Labour Law Jurisdiction Notice */}
                <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isUrdu
                      ? 'قانونی دائرہ اختیار کی وضاحت (پاکستان): اٹھارویں آئینی ترمیم کے بعد محنت و ملازمت (Labour & Employment) کے قوانین صوبائی دائرہ اختیار (پنجاب، سندھ، خیبر پختونخوا، بلوچستان) میں آتے ہیں جبکہ اسلام آباد (ICT) اور بین الصوبائی اداروں کے لیے وفاقی لیبر قوانین اور NIRC نافذ العمل ہیں۔ متعلقہ فارم میں درست صوبہ/وفاقی فورم منتخب کریں۔'
                      : 'Pakistan Labour Law Jurisdiction Notice: Following the 18th Constitutional Amendment, labour and employment laws are primarily provincial (Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan), while Islamabad Capital Territory (ICT) and trans-provincial establishments fall under federal labour laws and NIRC. Select the applicable jurisdiction and forum in each form.'}
                  </p>
                </div>
              </div>
            )}

            {/* Category 3: Revenue Department & Land Administration — 8 Direct Sections (A–H) */}
            {selectedCategory === 'patwar' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'محکمہ مال و ریونیو امور (A تا H) — متعلقہ افسر / سیکشن منتخب کریں'
                        : 'Revenue Department & Land Administration (A–H) — Select Office / Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'پٹواری/تپیدار، گرداور/قانونگو، نائب تحصیلدار و تحصیلدار/مختیارکار، اسسٹنٹ کمشنر (AC)، تقسیم و حدبراری، نقشہ جات و سروے، ریونیو عدالتیں و اپیلیں اور صوبائی دستاویزات۔'
                        : 'Patwari/Tapedar, Girdawar/Kanungo, Naib Tehsildar & Tehsildar/Mukhtiarkar, Assistant Commissioner (AC), Partition & Demarcation, Revenue Maps & Survey, Revenue Courts/Appeals, and Province-Specific files.'}
                    </p>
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
                      ? `تمام دستاویزات (${(moduleCountsByHubKey.patwar || 0) + (templatesByHubKey.patwar || []).length})`
                      : `All Documents (${(moduleCountsByHubKey.patwar || 0) + (templatesByHubKey.patwar || []).length})`}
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

                {/* Revenue Officer Hierarchy, Revenue Court vs Civil Court & Official Form Notice */}
                <div className="rounded-lg border border-amber-300/80 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-amber-950 dark:text-amber-200">
                  <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isUrdu
                      ? 'قانونی اختیارات و فورم کی وضاحت: پٹواری/تپیدار (ریکارڈ و رپورٹ)، گرداور/قانونگو (تفتیش و تصدیق)، نائب تحصیلدار و تحصیلدار/مختیارکار (اسسٹنٹ کلیکٹر درجہ دوم/اول)، اسسٹنٹ کمشنر (سب ڈویژنل افسر / مجاز کلیکٹر) اور ڈسٹرکٹ کلیکٹر/ADCR، کمشنر و بورڈ آف ریونیو کے اختیارات الگ الگ ہیں۔ ملکیت (Title) کے تنازعات، حکمِ امتناعی (Injunction) اور شہری تقسیم دیوانی عدالت (Civil Court) کا اختیار ہیں۔ یہ پورٹل سے تیار کردہ مسودات (Drafts) ہیں؛ سرکاری فرد/انتقال/سند مجاز دفتر (PLRA/ARC، مختیارکار، SDC یا ریونیو آفس) سے جاری ہوتی ہے۔'
                      : 'Authority & Forum Notice: Statutory powers differ across Patwari/Tapedar (record/report), Girdawar/Kanungo (field verification), Naib Tehsildar & Tehsildar/Mukhtiarkar (AC-II/AC-I), Assistant Commissioner (Sub-Divisional Officer / empowered Collector), District Collector/ADCR, Commissioner & Board of Revenue. Title disputes, injunctions & urban property partition lie before Civil Courts. Portal documents are prepared drafts; official Fard/Mutation/certified records are issued by the competent Revenue/PLRA/ARC/SDC office.'}
                  </p>
                </div>
              </div>
            )}

            {/* Category 5: Identity Card & Passport Documentation — Direct Sections */}
            {selectedCategory === 'civic' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'شناختی کارڈ و پاسپورٹ دستاویزات (A تا D) — متعلقہ سیکشن منتخب کریں'
                        : 'Identity Card & Passport Documentation (A–D) — Select Section'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'شناختی کارڈ، ب فارم، نادرا، شہریت، پاسپورٹ، شناختی ریکارڈ کی درستگی اور متعلقہ دستاویزات و درخواستیں۔'
                        : 'CNIC, B-Form/CRC, NADRA, citizenship, passport, identity record corrections & related applications.'}
                    </p>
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
                      ? `تمام دستاویزات (${totalCategoryFilesCount})`
                      : `All Documents (${totalCategoryFilesCount})`}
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

                {/* Statutory Authority Clarification Notice */}
                <div className="rounded-lg border border-sky-300/80 dark:border-sky-800/70 bg-sky-50/80 dark:bg-sky-950/30 px-3 py-2 flex items-start gap-2 text-[11px] text-sky-950 dark:text-sky-200">
                  <ShieldAlert className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isUrdu
                      ? 'مجاز اداروں کی وضاحت: قومی شناختی کارڈ (CNIC/SNIC)، ب فارم (CRC) اور FRC خالصتاً نادرا (NADRA) کے دائرہ اختیار میں ہیں، پاسپورٹ ڈائریکٹوریٹ جنرل امیگریشن اینڈ پاسپورٹس (DGI&P) جاری کرتا ہے اور شہریت وزارتِ داخلہ کے تحت ہے۔ یونین کونسل و میونسپل کمیٹی کی تمام فائلیں کیٹیگری 11 (لوکل گورنمنٹ و میونسپل سروسز) میں منتقل کر دی گئی ہیں۔'
                      : 'Authority Notice: CNIC/SNIC, B-Form (CRC), and FRC fall exclusively under NADRA; Passports are issued by DGI&P; and Citizenship is administered by the Ministry of Interior. All Union Council & Municipal Committee files have been moved to Category 11 (Local Government & Municipal Services).'}
                  </p>
                </div>
              </div>
            )}

            {/* Category 7: Tax, Fee, Area & Legal Calculators — Extensible Group Filter */}
            {selectedCategory === 'calculators' && (
              <div className="px-5 py-4 bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-200/70 dark:border-emerald-900/50 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs sm:text-sm font-extrabold text-emerald-950 dark:text-emerald-200">
                      {isUrdu
                        ? 'ٹیکس، فیس، رقبہ و قانونی کیلکولیٹرز — متعلقہ گروپ منتخب کریں'
                        : 'Tax, Fee, Area & Legal Calculators — Select Calculator Group'}
                    </h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      {isUrdu
                        ? 'رجسٹری ٹیکس، اسٹامپ فیس، رقبہ تبدیلی، آٹوکیڈ سروے، کھاتہ تقسیم اور شرعی وراثت کیلکولیٹرز۔'
                        : 'Registry tax, stamp duty & fees, land area converter, CAD survey, Khata share split & Sharia inheritance calculators.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCalcGroupId('all')}
                    className={`px-3 h-8 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      selectedCalcGroupId === 'all'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                    }`}
                  >
                    {isUrdu
                      ? `تمام کیلکولیٹرز (${totalCategoryFilesCount})`
                      : `All Calculators (${totalCategoryFilesCount})`}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {CALCULATOR_GROUPS.map((grp) => {
                    const isActive = selectedCalcGroupId === grp.id;
                    const count = calcGroupCounts[grp.id] || 0;
                    return (
                      <button
                        key={grp.id}
                        type="button"
                        onClick={() => setSelectedCalcGroupId(isActive ? 'all' : grp.id)}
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
                            {grp.id === 'calc-tax-fees' ? (
                              <Calculator className="w-4 h-4" />
                            ) : grp.id === 'calc-area-survey' ? (
                              <Compass className="w-4 h-4" />
                            ) : (
                              <PieChart className="w-4 h-4" />
                            )}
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
                            {grp.orderNumber}. {isUrdu ? grp.name_ur : grp.name}
                          </div>
                          <div
                            className={`text-[10px] truncate mt-0.5 ${
                              isActive ? 'text-emerald-100' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isUrdu ? grp.name : grp.name_ur}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Clean Search Bar Strip (Hidden in Category 4 until one of 1–12 Vehicle Types is clicked) */}
            {!(selectedCategory === 'stamps' && selectedVehicleCatId === null) && (
            <>
            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={fileSearch}
                  onChange={(e) => setFileSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape' && fileSearch) setFileSearch('');
                  }}
                  placeholder={
                    isUrdu
                      ? 'اس کیٹیگری کے اندر مطلوبہ فائل یا معاہدہ تلاش کریں...'
                      : 'Search agreements or files inside this category...'
                  }
                  className="w-full h-10 ps-10 pe-9 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                />
                {fileSearch && (
                  <button
                    type="button"
                    onClick={() => setFileSearch('')}
                    aria-label="Clear search"
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Unified Direct Files Grid (Deed Hukam Files Master Card Layout) */}
            <div className="p-5">
              {unifiedDirectFiles.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <FolderOpen className="w-10 h-10 mx-auto text-slate-400" />
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {fileSearch.trim()
                      ? isUrdu
                        ? `"${fileSearch}" سے مطابقت رکھنے والی کوئی فائل نہیں ملی۔`
                        : `No files matched "${fileSearch}".`
                      : isUrdu
                      ? 'اس کیٹیگری میں ابھی کوئی فائل موجود نہیں ہے۔'
                      : 'No files are currently placed in this category.'}
                  </p>
                  {fileSearch.trim() && (
                    <button
                      type="button"
                      onClick={() => setFileSearch('')}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      {isUrdu ? 'تلاش صاف کریں' : 'Clear Filter'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {unifiedDirectFiles.map((entry, idx) => {
                    const seqNum = String(idx + 1).padStart(2, '0');

                    if (entry.kind === 'hub') {
                      const item = entry.item;
                      const filePerm = getFilePermission(item);
                      const isLocked = !filePerm.allowed;

                      return (
                        <div
                          key={entry.key}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleLaunchFile(item)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleLaunchFile(item);
                            }
                          }}
                          className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 dark:bg-slate-950/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-emerald-600 text-start flex flex-col justify-between gap-3 transition-all group cursor-pointer"
                        >
                          <div className="flex items-start gap-3.5">
                            <span className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                              {renderHubIcon(item.iconName, 'w-5 h-5')}
                            </span>
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 leading-snug">
                                  {isUrdu ? item.titleUr : item.titleEn}
                                </span>
                                <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                                  {seqNum}
                                </span>
                              </div>
                              <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                {isUrdu ? item.badgeUr : item.badgeEn}
                              </div>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                                {isUrdu ? item.descriptionUr : item.descriptionEn}
                              </p>
                              <div className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                                {isLocked && <Lock className="w-3 h-3 text-amber-600 shrink-0" />}
                                <span>
                                  {isLocked
                                    ? isUrdu
                                      ? 'لاگ اِن کر کے کھولیں'
                                      : 'Sign In to Open'
                                    : isUrdu
                                    ? 'فائل کھولیں'
                                    : 'Open File'}
                                </span>
                                {isUrdu ? (
                                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                )}
                              </div>
                            </div>
                          </div>

                          {isAdmin && (
                            <div
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => e.stopPropagation()}
                              className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5"
                            >
                              <div className="flex items-center gap-1.5">
                                <ArrowRightLeft className="w-3 h-3 text-amber-600 shrink-0" />
                                <select
                                  aria-label={isUrdu ? 'کیٹیگری منتقل کریں' : 'Move to category'}
                                  value={resolveHubFileCategory(item)}
                                  onChange={(e) =>
                                    handleMoveHubFile(item, e.target.value as RevenueHubCategoryKey)
                                  }
                                  className="w-full h-7 px-2 rounded-lg bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-600 cursor-pointer"
                                >
                                  {visibleHubCategories.map((optCat) => (
                                    <option key={optCat.key} value={optCat.key}>
                                      {isUrdu ? optCat.titleUr : optCat.titleEn}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold">
                                <button
                                  type="button"
                                  onClick={() => handleSetPortalFileLifecycle(item, 'unpublished')}
                                  className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <EyeOff className="w-2.5 h-2.5" />
                                  <span>{isUrdu ? 'ان پبلش' : 'Unpub'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSetPortalFileLifecycle(item, 'suspended')}
                                  className="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Ban className="w-2.5 h-2.5" />
                                  <span>{isUrdu ? 'معطل' : 'Susp'}</span>
                                </button>
                                {confirmDeleteItemKey === `p::${item.page}` ? (
                                  <button
                                    type="button"
                                    onClick={() => handleSetPortalFileLifecycle(item, 'deleted')}
                                    className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                                  >
                                    {isUrdu ? 'یقینی؟' : 'Sure?'}
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteItemKey(`p::${item.page}`)}
                                    className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 inline-flex items-center justify-center cursor-pointer"
                                    title={isUrdu ? 'حذف' : 'Delete'}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }

                    const tpl = entry.tpl;
                    const tplFee = StorageService.getNormalTransactionFeeForTemplate(
                      tpl.category_id,
                      tpl.id
                    );
                    const draftLocked = !canDraftAccess.allowed;

                    return (
                      <div
                        key={entry.key}
                        role="button"
                        tabIndex={0}
                        onClick={() => handleOpenLegalDraft(tpl.id, tpl.category_id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleOpenLegalDraft(tpl.id, tpl.category_id);
                          }
                        }}
                        className="p-4 rounded-xl bg-slate-50/80 hover:bg-emerald-50/50 dark:bg-slate-950/70 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-emerald-600 text-start flex flex-col justify-between gap-3 transition-all group cursor-pointer"
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shrink-0">
                            {activeDocCategory
                              ? renderCategoryIcon(
                                  activeDocCategory.icon,
                                  'w-5 h-5',
                                  getCategoryImageUrl(activeDocCategory)
                                )
                              : renderHubIcon(activeCategoryMeta.iconName, 'w-5 h-5')}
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
                              {currentUser?.role === 'normal' ? ` · PKR ${tplFee}` : ''}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                              {isUrdu ? tpl.description_ur : tpl.description}
                            </p>
                            <div className="pt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                              {draftLocked && <Lock className="w-3 h-3 text-amber-600 shrink-0" />}
                              <span>
                                {draftLocked
                                  ? isUrdu
                                    ? 'لاگ اِن کر کے کھولیں'
                                    : 'Sign In to Open'
                                  : isUrdu
                                  ? 'فائل کھولیں'
                                  : 'Open File'}
                              </span>
                              {isUrdu ? (
                                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                              )}
                            </div>
                          </div>
                        </div>

                        {isAdmin && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                            className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 space-y-1.5"
                          >
                            <div className="flex items-center gap-1.5">
                              <ArrowRightLeft className="w-3 h-3 text-amber-600 shrink-0" />
                              <select
                                aria-label={isUrdu ? 'کیٹیگری منتقل کریں' : 'Move draft to category'}
                                value={selectedCategory || 'property'}
                                onChange={(e) =>
                                  handleMoveLegalTemplate(
                                    tpl,
                                    e.target.value as RevenueHubCategoryKey
                                  )
                                }
                                className="w-full h-7 px-2 rounded-lg bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-emerald-600 cursor-pointer"
                              >
                                {visibleHubCategories.map((optCat) => (
                                  <option key={optCat.key} value={optCat.key}>
                                    {isUrdu ? optCat.titleUr : optCat.titleEn}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold">
                              <button
                                type="button"
                                onClick={() => handleSetDraftLifecycle(tpl, 'unpublished')}
                                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <EyeOff className="w-2.5 h-2.5" />
                                <span>{isUrdu ? 'ان پبلش' : 'Unpub'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetDraftLifecycle(tpl, 'suspended')}
                                className="px-2 py-1 rounded bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Ban className="w-2.5 h-2.5" />
                                <span>{isUrdu ? 'معطل' : 'Susp'}</span>
                              </button>
                              {confirmDeleteItemKey === `d::${tpl.id}` ? (
                                <button
                                  type="button"
                                  onClick={() => handleSetDraftLifecycle(tpl, 'deleted')}
                                  className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                                >
                                  {isUrdu ? 'یقینی؟' : 'Sure?'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteItemKey(`d::${tpl.id}`)}
                                  className="px-2 py-1 rounded bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 inline-flex items-center justify-center cursor-pointer"
                                  title={isUrdu ? 'حذف' : 'Delete'}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            </>
            )}
          </div>
        )
      )}
    </section>
  );
};
