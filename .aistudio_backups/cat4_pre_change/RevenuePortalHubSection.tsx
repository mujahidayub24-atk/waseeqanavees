import React, { useEffect, useMemo, useState } from 'react';
import {
  HUB_KEY_TO_MAIN_CATEGORY_ID,
  REVENUE_HUB_CATEGORIES,
  REVENUE_HUB_FILES,
  RevenueHubCategoryKey,
  RevenueHubFileItem,
  mapDocumentCategoryToHubKey,
} from '../../data/revenueHubCatalog';
import { Category, LegalFormTemplate, PropertyDocCategoryId, Subcategory, User } from '../../types';
import {
  PROPERTY_DOC_CATEGORIES,
  getTemplatePropertyCategoryIds,
  getTemplateVariants,
} from '../../data/propertyCategories';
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
  Briefcase,
  Building2,
  Calculator,
  Check,
  Compass,
  Download,
  EyeOff,
  Factory,
  FileBadge,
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
  Pencil,
  PieChart,
  Scale,
  ScrollText,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  Stamp,
  Table2,
  TableProperties,
  Trash2,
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
    case 'Stamp':
      return <Stamp className={className} />;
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
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [catalogTick, setCatalogTick] = useState(0);
  const [isRenamingTempCat, setIsRenamingTempCat] = useState(false);
  const [renameUrInput, setRenameUrInput] = useState('');
  const [renameEnInput, setRenameEnInput] = useState('');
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
      temp_holding: [],
    };
    const catLookup = new Map(liveCategories.map((c) => [c.id, c]));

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
      if (onOpenFeaturedDeedHub && hubKey === 'deed') {
        return;
      }
      if (!isCategoryPublished(hubKey)) return;
      grouped[hubKey].push(tpl);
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
      temp_holding: 0,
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
    const customTemp = docCategoryByHubKey.temp_holding;
    const resolveTempMeta = (tempCat: (typeof REVENUE_HUB_CATEGORIES)[number]) => {
      const customUr = customTemp?.name_ur?.trim();
      const customEn = customTemp?.name?.trim();
      return {
        ...tempCat,
        titleUr: customUr || tempCat.titleUr,
        titleEn: customEn || tempCat.titleEn,
        shortTitleUr: customUr ? stripLeadingNumberPrefix(customUr).slice(0, 26) : tempCat.shortTitleUr,
        shortTitleEn: customEn ? stripLeadingNumberPrefix(customEn).slice(0, 22) : tempCat.shortTitleEn,
      };
    };

    const rawOrdered = !onOpenFeaturedDeedHub
      ? REVENUE_HUB_CATEGORIES.filter((c) => isCategoryPublished(c.key)).map((c) =>
          c.key === 'temp_holding' ? resolveTempMeta(c) : c
        )
      : (() => {
          const withoutDeed = REVENUE_HUB_CATEGORIES.filter(
            (c) => c.key !== 'deed' && isCategoryPublished(c.key)
          );
          const propertyCat = withoutDeed.find((c) => c.key === 'property');
          const middleCats = withoutDeed.filter(
            (c) => c.key !== 'property' && c.key !== 'bank_business' && c.key !== 'temp_holding'
          );
          const bankCat = withoutDeed.find((c) => c.key === 'bank_business');
          const tempCat = withoutDeed.find((c) => c.key === 'temp_holding');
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
            ...(tempCat ? [resolveTempMeta(tempCat)] : []),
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

  const handleSaveTempCategoryName = () => {
    if (!isAdmin) return;
    const cleanUr = renameUrInput.trim();
    const cleanEn = renameEnInput.trim() || cleanUr;
    if (!cleanUr) return;
    const ok = StorageService.renameCategoryTitle('cat-temp-holding', cleanUr, cleanEn);
    if (ok) {
      setIsRenamingTempCat(false);
      setCatalogTick((t) => t + 1);
      onCatalogChanged?.();
      setActionNotice(
        isUrdu
          ? `کیٹیگری 9 کا مستقل نام محفوظ ہو گیا: ${cleanUr}`
          : `Category 9 renamed permanently to: ${cleanEn}`
      );
    }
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
    const base = REVENUE_HUB_FILES.filter(
      (file) =>
        !(onOpenFeaturedDeedHub && file.category === 'deed') &&
        isPortalFilePublished(file.page) &&
        (hubFileOverrides[file.page] || file.category) === selectedCategory
    );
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
  }, [selectedCategory, selectedPropertyCatId, normalizedQuery, onOpenFeaturedDeedHub, hubFileOverrides, hubFileStatusMap]);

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

  const activeLegalTemplates = useMemo(() => {
    if (!selectedCategory) return [];
    let base = templatesByHubKey[selectedCategory] || [];
    if (selectedCategory === 'property' && selectedPropertyCatId !== 'all') {
      base = base.filter((tpl) =>
        getTemplatePropertyCategoryIds(tpl).includes(selectedPropertyCatId)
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
        : base;
    if (!normalizedQuery) return ordered;
    return ordered.filter((tpl) =>
      [tpl.title, tpl.title_ur, tpl.description, tpl.description_ur, tpl.serial_code, tpl.language, tpl.id]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [selectedCategory, selectedPropertyCatId, templatesByHubKey, normalizedQuery]);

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
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#042F25] border-b border-emerald-900/15 dark:border-emerald-800/40 shrink-0">
                    {!failedThumbKeys[`cat:${cat.key}`] ? (
                      <img
                        src={HUB_CATEGORY_IMAGES[cat.key]}
                        alt={isUrdu ? cat.titleUr : cat.titleEn}
                        referrerPolicy="no-referrer"
                        onError={() => markThumbFailed(`cat:${cat.key}`)}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#042F25] via-[#064E3B] to-[#065F46] flex items-center justify-center text-amber-300/85">
                        {renderHubIcon(cat.iconName, 'w-10 h-10')}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#02241C]/88 via-[#043D2F]/26 to-transparent" />
                    <div className="absolute top-2.5 start-3">
                      <span className="inline-flex items-center justify-center min-w-[2rem] h-7 px-2 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/50 text-xs font-mono tabular-nums font-extrabold shadow-xs">
                        {String(cat.orderNumber).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between gap-2">
                      <span
                        className={`w-9 h-9 rounded-xl border ${cat.accentClass} flex items-center justify-center shadow-sm shrink-0`}
                      >
                        {renderHubIcon(cat.iconName, 'w-4 h-4')}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-[#02241C]/90 text-amber-300 border border-amber-400/45 text-[11px] font-mono tabular-nums font-bold shadow-xs">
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
                    {isUrdu
                      ? `${totalCategoryFilesCount} براہِ راست فائلیں — کلک کر کے فوری کھولیں`
                      : `${totalCategoryFilesCount} Direct Files — Click to Open`}
                  </div>
                </div>
              </div>

              <div className="flex items-center flex-wrap gap-2 shrink-0">
                {isAdmin && selectedCategory === 'temp_holding' && (
                  <button
                    type="button"
                    onClick={() => {
                      setRenameUrInput(activeCategoryMeta.cleanTitleUr);
                      setRenameEnInput(activeCategoryMeta.cleanTitleEn);
                      setIsRenamingTempCat((prev) => !prev);
                    }}
                    className="px-3 h-9 rounded-lg bg-emerald-900 hover:bg-emerald-800 border border-emerald-700 text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUrdu ? 'نام تبدیل کریں' : 'Rename'}</span>
                  </button>
                )}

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
                    setIsRenamingTempCat(false);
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

            {/* Inline Permanent Rename Bar for Category 9 (Admin Only) */}
            {isAdmin && selectedCategory === 'temp_holding' && isRenamingTempCat && (
              <div className="px-5 py-3.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
                <div className="flex-1 space-y-1">
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-200">
                    {isUrdu ? 'مستقل اردو نام' : 'Permanent Urdu Name'}
                  </label>
                  <input
                    type="text"
                    value={renameUrInput}
                    onChange={(e) => setRenameUrInput(e.target.value)}
                    placeholder="نیا مستقل نام لکھیں..."
                    className="w-full h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-200">
                    {isUrdu ? 'انگریزی نام (اختیاری)' : 'English Name (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={renameEnInput}
                    onChange={(e) => setRenameEnInput(e.target.value)}
                    placeholder="New Permanent Category Name"
                    className="w-full h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleSaveTempCategoryName}
                    className="h-9 px-3.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'محفوظ کریں' : 'Save Name'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRenamingTempCat(false)}
                    className="h-9 px-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
                  >
                    {isUrdu ? 'منسوخ' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}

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

            {/* Clean Search Bar Strip (Deed Hukam Files Style — Zero Sub-Category Navigation) */}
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
                                value={selectedCategory || 'temp_holding'}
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
          </div>
        )
      )}
    </section>
  );
};
