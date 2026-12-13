import React, { useState, useMemo, useEffect } from 'react';
import { Category, Subcategory, LegalFormTemplate, FormField } from '../types';
import { runAiSemanticSearch, SemanticSearchMatch } from '../services/aiAssistant';
import { renderCategoryIcon, getCategoryImageUrl } from '../utils/categoryIcons';
import {
  Search,
  FileText,
  Car,
  Home,
  FileCheck,
  Scale,
  Handshake,
  Receipt,
  Briefcase,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Braces,
  Eye,
  Lock,
  X,
  CheckCircle2,
  Sparkles,
  Loader2,
  AlertTriangle,
  Globe,
  Sun,
  Users,
  Landmark,
  Banknote,
  Calculator,
  IdCard,
} from 'lucide-react';

interface TemplateLibraryCatalogProps {
  templates: LegalFormTemplate[];
  categories: Category[];
  subcategories: Subcategory[];
  lang: 'ur' | 'en';
  canSelectDraft?: boolean;
  selectedTemplateId?: string | null;
  lockedMessage?: string;
  onSelectTemplate: (
    template: LegalFormTemplate,
    category: Category,
    subcategory: Subcategory
  ) => void;
  compact?: boolean;
  initialCategoryId?: string | null;
  initialSubcategoryId?: string | null;
}

interface QuickPreset {
  id: string;
  labelEn: string;
  labelUr: string;
  templateIds: string[];
  keywords: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_PRESETS: QuickPreset[] = [
  {
    id: 'all',
    labelEn: 'All Templates',
    labelUr: 'تمام ٹیمپلیٹس',
    templateIds: [],
    keywords: [],
    icon: FileText,
  },
  {
    id: 'overseas',
    labelEn: 'Overseas / Visas',
    labelUr: 'بیرونِ ملک / ورک ویزا',
    templateIds: [
      'tpl-con-overseas-visa',
      'tpl-aff-overseas-employment',
      'tpl-aff-overseas-undertaking',
      'tpl-ovs-refund-settlement',
      'tpl-ovs-passport-receipt',
      'tpl-ovs-sponsorship',
    ],
    keywords: ['overseas', 'visa', 'passport', 'oep', 'embassy', 'ویزا', 'پاسپورٹ', 'بیرون'],
    icon: Globe,
  },
  {
    id: 'property',
    labelEn: 'Property / Bai Nama',
    labelUr: 'جائیداد / بیع نامہ / بیعانہ',
    templateIds: [
      'tpl-con-house-sale-deed',
      'tpl-prop-plot-sale-deed',
      'tpl-con-sale',
      'tpl-aff-bayana',
      'tpl-priv-bayana-receipt',
      'tpl-prop-bayana-cancellation',
      'tpl-prop-possession-memo',
    ],
    keywords: ['property', 'bai nama', 'bayana', 'plot', 'house', 'possession', 'بیع نامہ', 'بیعانہ', 'قبضہ'],
    icon: Home,
  },
  {
    id: 'vehicle',
    labelEn: 'Solar / Vehicles / EMI',
    labelUr: 'سولر / گاڑی / اقساط',
    templateIds: [
      'tpl-priv-solar-installment',
      'tpl-priv-vehicle-sale',
      'tpl-priv-delivery',
      'tpl-veh-biometric-undertaking',
      'tpl-priv-installment',
      'tpl-machinery-supply',
    ],
    keywords: ['solar', 'vehicle', 'bike', 'car', 'installment', 'biometric', 'سولر', 'گاڑی', 'اقساط'],
    icon: Car,
  },
  {
    id: 'tenancy',
    labelEn: 'Tenancy / Pagri',
    labelUr: 'کرایہ نامہ / پگڑی',
    templateIds: ['tpl-ten-res', 'tpl-ten-com', 'tpl-ten-goodwill', 'tpl-ten-evict', 'tpl-ten-police-form'],
    keywords: ['tenancy', 'rent', 'lease', 'pagri', 'goodwill', 'police', 'کرایہ', 'پگڑی'],
    icon: Home,
  },
  {
    id: 'poa',
    labelEn: 'Power of Attorney',
    labelUr: 'مختار نامہ',
    templateIds: ['tpl-poa-gen', 'tpl-poa-sp', 'tpl-poa-special-overseas-land', 'tpl-poa-official-utility', 'tpl-poa-revocation'],
    keywords: ['attorney', 'mukhtar', 'poa', 'revocation', 'مختار', 'ابطال'],
    icon: Scale,
  },
  {
    id: 'affidavit',
    labelEn: 'Affidavits',
    labelUr: 'بیانِ حلفی / اقرار نامہ',
    templateIds: ['tpl-aff-general', 'tpl-aff-one-same-person', 'tpl-aff-utility-meter', 'tpl-aff-lost', 'tpl-aff-undertaking'],
    keywords: ['affidavit', 'declaration', 'undertaking', 'lost', 'حلفی', 'اقرار', 'گمشدگی'],
    icon: ShieldCheck,
  },
  {
    id: 'loan',
    labelEn: 'Bank / Cheques / Loans',
    labelUr: 'بینک / چیک / قرض / پرونوٹ',
    templateIds: [
      'tpl-bnk-account-reactivate-close',
      'tpl-bnk-stop-cheque-lost',
      'tpl-bnk-loan-noc-clearance',
      'tpl-bnk-bank-guarantee-indemnity',
      'tpl-bnk-khata-credit-recovery',
      'tpl-bnk-murabaha-trade',
      'tpl-priv-loan-iqrar',
      'tpl-priv-pronote',
      'tpl-priv-cheque-surety',
      'tpl-priv-committee-surety',
      'tpl-not-489f',
      'tpl-wn-suit-order37',
      'tpl-priv-full-final',
    ],
    keywords: ['bank', 'loan', 'udhaar', 'pronote', 'cheque', '489-f', 'noc', 'بینک', 'قرض', 'پرونوٹ', 'چیک'],
    icon: Landmark,
  },
  {
    id: 'business',
    labelEn: 'Business / Partnership',
    labelUr: 'کاروبار / شراکت / فرنچائز',
    templateIds: [
      'tpl-con-part',
      'tpl-priv-mudarabah',
      'tpl-con-partnership-dissolution',
      'tpl-bnk-running-business-sale',
      'tpl-bnk-supply-distribution',
      'tpl-bnk-franchise-license',
      'tpl-bnk-joint-venture',
      'tpl-bnk-authorized-signatory',
      'tpl-con-serv',
      'tpl-con-agency-dealership',
      'tpl-con-nda',
      'tpl-con-employment',
    ],
    keywords: ['partnership', 'mudarabah', 'franchise', 'supply', 'agency', 'dealership', 'nda', 'شراکت', 'کاروبار', 'فرنچائز'],
    icon: Briefcase,
  },
  {
    id: 'family',
    labelEn: 'Family / Inheritance',
    labelUr: 'خاندانی / وراثت / طلاق',
    templateIds: ['tpl-fam-hibah', 'tpl-fam-relinquish', 'tpl-fam-inheritance-affidavit', 'tpl-fam-partition', 'tpl-fam-will', 'tpl-fam-khula', 'tpl-fam-talaq-notice'],
    keywords: ['hiba', 'inheritance', 'will', 'wasiyat', 'talaq', 'khula', 'وراثت', 'ہبہ', 'طلاق'],
    icon: Users,
  },
];

function getFieldTypeBadgeLabel(fieldType: FormField['field_type'], isUrdu: boolean): string {
  switch (fieldType) {
    case 'cnic':
      return isUrdu ? 'شناختی کارڈ' : 'CNIC';
    case 'mobile':
      return isUrdu ? 'موبائل' : 'Mobile';
    case 'date':
      return isUrdu ? 'تاریخ' : 'Date';
    case 'amount':
      return isUrdu ? 'رقم PKR' : 'Amount';
    case 'address':
      return isUrdu ? 'پتہ' : 'Address';
    case 'long_text':
      return isUrdu ? 'تفصیلی متن' : 'Long Text';
    case 'dropdown':
      return isUrdu ? 'فہرست' : 'Select';
    case 'radio':
      return isUrdu ? 'انتخاب' : 'Choice';
    case 'checkbox':
      return isUrdu ? 'چیک باکس' : 'Check';
    default:
      return isUrdu ? 'متن' : 'Text';
  }
}

function getTemplateIcon(tpl: LegalFormTemplate) {
  if (tpl.id.includes('solar')) return Sun;
  if (tpl.id.includes('vehicle') || tpl.id.includes('veh')) return Car;
  if (tpl.category_id === 'cat-property') return Home;
  if (tpl.category_id === 'cat-patwar') return Landmark;
  if (tpl.category_id === 'cat-wirasat') return Users;
  if (tpl.category_id === 'cat-stamps') return ShieldCheck;
  if (tpl.category_id === 'cat-civic') return IdCard;
  if (tpl.category_id === 'cat-calculators') return Calculator;
  if (tpl.category_id === 'cat-bank-business') {
    if (tpl.id.includes('bnk') || tpl.id.includes('bank') || tpl.id.includes('489f') || tpl.id.includes('order37')) {
      return Landmark;
    }
    if (tpl.id.includes('loan') || tpl.id.includes('pronote') || tpl.id.includes('murabaha')) {
      return Banknote;
    }
    return Handshake;
  }
  if (tpl.id.includes('settlement') || tpl.id.includes('mudarabah') || tpl.id.includes('part')) return Handshake;
  if (tpl.id.includes('loan') || tpl.id.includes('pronote') || tpl.id.includes('bayana') || tpl.id.includes('full-final')) return Receipt;
  if (tpl.category_id === 'cat-overseas') return Globe;
  if (tpl.category_id === 'cat-taxation') return Receipt;
  if (tpl.category_id === 'cat-local-govt') return Landmark;
  if (tpl.category_id === 'cat-employment-hr') return Briefcase;
  if (tpl.category_id === 'cat-utilities') return Receipt;
  if (tpl.category_id === 'cat-police-fia') return ShieldCheck;
  if (tpl.category_id === 'cat-family-uc') return Handshake;
  if (tpl.category_id === 'cat-education') return Landmark;
  if (tpl.category_id === 'cat-agriculture') return Landmark;
  if (tpl.category_id === 'cat-govt-complaints') return Landmark;
  if (tpl.category_id === 'cat-courts' || tpl.category_id === 'cat-deed') return Scale;
  return FileCheck;
}

export const TemplateLibraryCatalog: React.FC<TemplateLibraryCatalogProps> = ({
  templates,
  categories,
  subcategories,
  lang,
  canSelectDraft = true,
  selectedTemplateId = null,
  lockedMessage,
  onSelectTemplate,
  compact = false,
  initialCategoryId = null,
  initialSubcategoryId = null,
}) => {
  const isUrdu = lang === 'ur';

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryId, setActiveCategoryId] = useState<string>(initialCategoryId || 'all');
  const [activeSubcategoryId, setActiveSubcategoryId] = useState<string>(initialSubcategoryId || 'all');
  const [activePresetId, setActivePresetId] = useState<string>('all');
  const [langFilter, setLangFilter] = useState<'all' | 'ur' | 'en'>('all');
  const [inspectedId, setInspectedId] = useState<string | null>(
    selectedTemplateId || templates[0]?.id || null
  );

  useEffect(() => {
    setActiveCategoryId(initialCategoryId || 'all');
    setActiveSubcategoryId(initialSubcategoryId || 'all');
  }, [initialCategoryId, initialSubcategoryId]);

  // AI Semantic Search State
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiSearchError, setAiSearchError] = useState<string | null>(null);
  const [aiInterpretation, setAiInterpretation] = useState<string | null>(null);
  const [aiMatches, setAiMatches] = useState<SemanticSearchMatch[] | null>(null);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const subcategoryMap = useMemo(() => {
    const map = new Map<string, Subcategory>();
    subcategories.forEach((s) => map.set(s.id, s));
    return map;
  }, [subcategories]);

  const availableCategories = useMemo(() => {
    const catIds = new Set<string>();
    templates.forEach((t) => {
      catIds.add(t.category_id);
      if (Array.isArray(t.additional_category_ids)) {
        t.additional_category_ids.forEach((cid) => catIds.add(cid));
      }
    });
    return categories.filter((c) => catIds.has(c.id));
  }, [templates, categories]);

  const aiMatchMap = useMemo(() => {
    if (!aiMatches) return null;
    const map = new Map<string, SemanticSearchMatch>();
    aiMatches.forEach((m) => map.set(m.id, m));
    return map;
  }, [aiMatches]);

  const handleRunAiSemanticSearch = async (overrideQuery?: string) => {
    const targetQ = (overrideQuery ?? searchQuery).trim();
    if (overrideQuery !== undefined) {
      setSearchQuery(overrideQuery);
    }
    if (targetQ.length < 3) {
      setAiSearchError(
        isUrdu
          ? 'قدرتی زبان میں AI تلاش کے لیے کم از کم 3 حروف کا جملہ یا ضرورت درج کریں۔'
          : 'Enter a natural-language phrase (at least 3 characters) to run AI Semantic Search.'
      );
      return;
    }

    setIsAiSearching(true);
    setAiSearchError(null);
    setActiveCategoryId('all');
    setActivePresetId('all');

    try {
      const response = await runAiSemanticSearch({
        query: targetQ,
        mode: 'templates',
        uiLanguage: lang,
        templates: templates.map((t) => ({
          id: t.id,
          title: t.title,
          title_ur: t.title_ur,
          description: t.description,
          description_ur: t.description_ur,
          category: categoryMap.get(t.category_id)?.name || t.category_id,
          language: t.language,
          fieldLabels: t.fields.map((f) => f.label),
        })),
      });
      setAiInterpretation(response.queryInterpretation);
      setAiMatches(response.templateMatches);
    } catch (err: unknown) {
      setAiMatches(null);
      setAiInterpretation(null);
      setAiSearchError(
        err instanceof Error ? err.message : 'AI semantic search could not be completed.'
      );
    } finally {
      setIsAiSearching(false);
    }
  };

  const clearAiSemanticResults = () => {
    setAiMatches(null);
    setAiInterpretation(null);
    setAiSearchError(null);
  };

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const preset = QUICK_PRESETS.find((p) => p.id === activePresetId);

    const baseFiltered = templates.filter((tpl) => {
      if (
        activeCategoryId !== 'all' &&
        tpl.category_id !== activeCategoryId &&
        !(Array.isArray(tpl.additional_category_ids) && tpl.additional_category_ids.includes(activeCategoryId))
      ) {
        return false;
      }
      if (
        activeCategoryId !== 'all' &&
        activeSubcategoryId !== 'all' &&
        tpl.subcategory_id !== activeSubcategoryId
      ) {
        return false;
      }
      if (
        langFilter !== 'all' &&
        tpl.language !== langFilter &&
        !(Array.isArray(tpl.template_variants) && tpl.template_variants.some((v) => v.language === langFilter))
      ) {
        return false;
      }
      if (preset && preset.id !== 'all') {
        const matchesId = preset.templateIds.includes(tpl.id);
        const matchesKeyword = preset.keywords.some(
          (kw) =>
            tpl.title.toLowerCase().includes(kw) ||
            tpl.title_ur.toLowerCase().includes(kw) ||
            tpl.description.toLowerCase().includes(kw) ||
            tpl.description_ur.toLowerCase().includes(kw)
        );
        if (!matchesId && !matchesKeyword) return false;
      }

      if (aiMatchMap) {
        return aiMatchMap.has(tpl.id);
      }

      if (!q) return true;

      const cat = categoryMap.get(tpl.category_id);
      const sub = subcategoryMap.get(tpl.subcategory_id);
      const matchesMeta =
        tpl.title.toLowerCase().includes(q) ||
        tpl.title_ur.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.description_ur.toLowerCase().includes(q) ||
        (cat && (cat.name.toLowerCase().includes(q) || cat.name_ur.toLowerCase().includes(q))) ||
        (sub && (sub.name.toLowerCase().includes(q) || sub.name_ur.toLowerCase().includes(q)));

      if (matchesMeta) return true;

      // Also match by dynamic variable field labels or placeholder keys
      return tpl.fields.some(
        (f) =>
          f.placeholder_key.toLowerCase().includes(q) ||
          f.label.toLowerCase().includes(q) ||
          f.label_ur.toLowerCase().includes(q)
      );
    });

    if (aiMatchMap) {
      return [...baseFiltered].sort((a, b) => {
        const scoreA = aiMatchMap.get(a.id)?.relevanceScore ?? 0;
        const scoreB = aiMatchMap.get(b.id)?.relevanceScore ?? 0;
        return scoreB - scoreA;
      });
    }

    return baseFiltered;
  }, [
    templates,
    activeCategoryId,
    activeSubcategoryId,
    activePresetId,
    langFilter,
    searchQuery,
    categoryMap,
    subcategoryMap,
    aiMatchMap,
  ]);

  // Keep inspected template synced with filtered results
  useEffect(() => {
    if (filteredTemplates.length === 0) {
      setInspectedId(null);
      return;
    }
    if (!inspectedId || !filteredTemplates.some((t) => t.id === inspectedId)) {
      setInspectedId(filteredTemplates[0].id);
    }
  }, [filteredTemplates, inspectedId]);

  const inspectedTemplate = useMemo(
    () => filteredTemplates.find((t) => t.id === inspectedId) || filteredTemplates[0] || null,
    [filteredTemplates, inspectedId]
  );

  const resolveCategoryAndSub = (tpl: LegalFormTemplate): { category: Category; subcategory: Subcategory } => {
    const category: Category = categoryMap.get(tpl.category_id) || {
      id: tpl.category_id,
      name: 'Private Deeds',
      name_ur: 'نجی دستاویزات',
      icon: 'FileText',
      description: '',
      description_ur: '',
      sort_order: 1,
      is_active: true,
    };
    const subcategory: Subcategory = subcategoryMap.get(tpl.subcategory_id) || {
      id: tpl.subcategory_id,
      category_id: tpl.category_id,
      name: tpl.title,
      name_ur: tpl.title_ur,
      description: tpl.description,
      description_ur: tpl.description_ur,
      icon: 'FileText',
      sort_order: 1,
      is_active: true,
    };
    return { category, subcategory };
  };

  const handleLaunchTemplate = (tpl: LegalFormTemplate) => {
    if (!canSelectDraft) return;
    const { category, subcategory } = resolveCategoryAndSub(tpl);
    onSelectTemplate(tpl, category, subcategory);
  };

  // Render template body with highlighted {{placeholder_key}} tokens
  const renderHighlightedTemplateBody = (text: string) => {
    const parts = text.split(/(\{\{[a-zA-Z0-9_]+\}\})/g);
    return parts.map((part, index) => {
      if (/^\{\{[a-zA-Z0-9_]+\}\}$/.test(part)) {
        return (
          <span
            key={index}
            dir="ltr"
            className="inline-block font-mono text-[11px] font-semibold px-1 py-0.2 rounded bg-amber-100/90 dark:bg-amber-500/20 text-amber-900 dark:text-amber-300 border border-amber-300/70 dark:border-amber-500/40 mx-0.5"
          >
            {part}
          </span>
        );
      }
      return <React.Fragment key={index}>{part}</React.Fragment>;
    });
  };

  return (
    <div className={`space-y-4 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Search, Language & Quick Document Presets Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (aiMatches) clearAiSemanticResults();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchQuery.trim().split(/\s+/).length >= 3) {
                    e.preventDefault();
                    handleRunAiSemanticSearch();
                  }
                }}
                placeholder={
                  isUrdu
                    ? 'قدرتی زبان میں ضرورت لکھیں یا تلاش کریں (مثلاً: کسی کو نقد قرض دیا ہے بغیر چیک، گاڑی بیچنے کی رسید)...'
                    : 'Describe what you need in natural language (e.g. cash loan without cheque, selling motorcycle)...'
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400 rounded-xl ps-9 pe-9 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-colors"
              />
              {(searchQuery || aiMatches) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    clearAiSemanticResults();
                  }}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={isAiSearching}
              onClick={() => handleRunAiSemanticSearch()}
              className="px-3.5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 shadow-2xs"
              title={
                isUrdu
                  ? 'Gemini AI سے قدرتی زبان میں ملتے جلتے ٹیمپلیٹس تلاش کریں'
                  : 'Use Gemini AI Semantic Search to match templates by intent'
              }
            >
              {isAiSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>
                {isAiSearching
                  ? isUrdu
                    ? 'AI تلاش جاری...'
                    : 'Searching...'
                  : isUrdu
                  ? 'AI سیمیٹک تلاش'
                  : 'AI Semantic Search'}
              </span>
            </button>
          </div>

          {/* Language Segmented Filter + Count */}
          <div className="flex items-center justify-between lg:justify-end gap-3 shrink-0">
            <div className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              {(['all', 'ur', 'en'] as const).map((lf) => (
                <button
                  key={lf}
                  type="button"
                  onClick={() => setLangFilter(lf)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    langFilter === lf
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lf === 'all' ? (isUrdu ? 'تمام' : 'All') : lf === 'ur' ? 'اردو' : 'English'}
                </button>
              ))}
            </div>

            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {filteredTemplates.length} / {templates.length} {isUrdu ? 'فارمز' : 'templates'}
            </span>
          </div>
        </div>

        {/* Natural-Language Quick Prompts + AI Status Banners */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-violet-700 dark:text-violet-300">
            {isUrdu ? 'مثالیں:' : 'Try AI query:'}
          </span>
          {[
            isUrdu
              ? 'دوست کو دو لاکھ نقد قرض دیا ہے'
              : 'Someone borrowed cash from me without cheque',
            isUrdu
              ? 'گاڑی بیچ کر رقم وصولی کی رسید'
              : 'Sold car and handed over keys with balance due',
            isUrdu
              ? '11 ماہ کے لیے دکان کرائے پر دینی ہے'
              : 'Shop rent agreement for 11 months',
          ].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleRunAiSemanticSearch(sample)}
              className="px-2 py-0.5 rounded-md bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/50 dark:hover:bg-violet-900/60 text-violet-800 dark:text-violet-200 border border-violet-200/80 dark:border-violet-700/50 transition-colors"
            >
              “{sample}”
            </button>
          ))}
        </div>

        {aiSearchError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/60 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span className="truncate">{aiSearchError}</span>
            </span>
            <button
              type="button"
              onClick={() => setAiSearchError(null)}
              className="text-rose-600 hover:text-rose-900 dark:text-rose-300 text-[11px] font-semibold shrink-0"
            >
              {isUrdu ? 'بند' : 'Dismiss'}
            </button>
          </div>
        )}

        {aiMatches && (
          <div className="p-3 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-700/60 text-violet-900 dark:text-violet-100 text-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
              <span className="truncate">
                <strong className="font-bold">
                  {isUrdu ? 'AI تشریح:' : 'AI Intent Match:'}
                </strong>{' '}
                {aiInterpretation} ({filteredTemplates.length})
              </span>
            </div>
            <button
              type="button"
              onClick={clearAiSemanticResults}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-violet-200 dark:border-violet-700 text-[11px] font-semibold text-violet-800 dark:text-violet-200 whitespace-nowrap shrink-0"
            >
              {isUrdu ? 'AI فلٹر ہٹائیں' : 'Clear AI Filter'}
            </button>
          </div>
        )}

        {/* Interactive Quick-Pick Document Type Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {QUICK_PRESETS.map((preset) => {
            const Icon = preset.icon;
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setActivePresetId(preset.id);
                  if (preset.id !== 'all') {
                    setActiveCategoryId('all');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-950 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? preset.labelUr : preset.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Category Filter Tabs */}
        {availableCategories.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveCategoryId('all');
                  setActiveSubcategoryId('all');
                }}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeCategoryId === 'all'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {isUrdu ? 'تمام زمرہ جات' : 'All Categories'}
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategoryId(cat.id);
                    setActiveSubcategoryId('all');
                    setActivePresetId('all');
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                    activeCategoryId === cat.id
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {renderCategoryIcon(cat.icon, 'w-4 h-4 shrink-0', getCategoryImageUrl(cat))}
                  <span>{isUrdu ? cat.name_ur : cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <FileText className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600" />
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isUrdu ? 'کوئی مماثل دستاویز ٹیمپلیٹ نہیں ملا' : 'No Matching Predefined Templates Found'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {isUrdu
                ? 'تلاش کا لفظ یا زمرہ فلٹر تبدیل کر کے دوبارہ کوشش کریں۔'
                : 'Try adjusting your search keywords or resetting the category and language filters.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategoryId('all');
              setActiveSubcategoryId('all');
              setActivePresetId('all');
              setLangFilter('all');
            }}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
          >
            {isUrdu ? 'فلٹرز صاف کریں' : 'Reset All Filters'}
          </button>
        </div>
      ) : (
        /* Master-Detail Catalog Grid + Variable Fields & Preview Inspector */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Templates List Grid */}
          <div
            className={`xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4 ${
              compact ? 'max-h-[66vh] overflow-y-auto pe-1' : ''
            }`}
          >
            {filteredTemplates.map((tpl) => {
              const Icon = getTemplateIcon(tpl);
              const cat = categoryMap.get(tpl.category_id);
              const isInspected = inspectedTemplate?.id === tpl.id;
              const isSelected = selectedTemplateId === tpl.id;
              const requiredCount = tpl.fields.filter((f) => f.required).length;

              return (
                <div
                  key={tpl.id}
                  onClick={() => setInspectedId(tpl.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInspectedId(tpl.id);
                    }
                  }}
                  className={`p-4 rounded-2xl border text-start transition-all duration-150 flex flex-col justify-between gap-3.5 cursor-pointer bg-white dark:bg-slate-900 ${
                    isInspected
                      ? 'border-emerald-600 dark:border-amber-400 ring-1 ring-emerald-600/20 dark:ring-amber-400/25 shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-2xs'
                  }`}
                >
                  <div className="space-y-2">
                    {/* Clean unboxed typographic metadata row (Zero-Pill Discipline) */}
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-1.5 min-w-0 truncate">
                        <Icon className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-400 shrink-0" />
                        <span className="truncate font-medium">
                          {cat ? (isUrdu ? cat.name_ur : cat.name) : tpl.category_id}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono uppercase font-semibold text-slate-700 dark:text-slate-300">
                          {tpl.language}
                        </span>
                      </div>
                      <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        {tpl.fields.length} {isUrdu ? 'فیلڈز' : 'fields'}
                      </span>
                    </div>

                    {/* Primary Bilingual Heading */}
                    <div>
                      <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white font-serif leading-snug">
                        {isUrdu ? tpl.title_ur : tpl.title}
                      </h3>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {isUrdu ? tpl.title : tpl.title_ur}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {isUrdu ? tpl.description_ur : tpl.description}
                    </p>

                    {/* Compact Dynamic Variable Preview Strip */}
                    <div className="pt-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">
                        {isUrdu ? 'متغیرات:' : 'Vars:'}
                      </span>{' '}
                      {tpl.fields
                        .slice(0, 3)
                        .map((f) => `{{${f.placeholder_key}}}`)
                        .join(' · ')}
                      {tpl.fields.length > 3 && ` · +${tpl.fields.length - 3}`}
                    </div>

                    {aiMatchMap?.get(tpl.id) && (
                      <div className="pt-1 text-[11px] text-violet-700 dark:text-violet-300 flex items-start gap-1.5 leading-snug">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{aiMatchMap.get(tpl.id)?.reason}</span>
                      </div>
                    )}
                  </div>

                  {/* Card Action Footer */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {isSelected ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isUrdu ? 'فعال ٹیمپلیٹ' : 'Active'}</span>
                        </span>
                      ) : (
                        <span>
                          {requiredCount} {isUrdu ? 'لازمی' : 'required'}
                        </span>
                      )}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectedId(tpl.id);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3 h-3" />
                        <span>{isUrdu ? 'جائزہ' : 'Inspect'}</span>
                      </button>

                      {canSelectDraft ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLaunchTemplate(tpl);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{isUrdu ? 'منتخب کریں' : 'Use Template'}</span>
                          {isUrdu ? <ArrowLeft className="w-3 h-3" /> : <ArrowRight className="w-3 h-3" />}
                        </button>
                      ) : (
                        <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-400 text-[11px] font-semibold inline-flex items-center gap-1">
                          <Lock className="w-3 h-3 text-rose-500" />
                          <span>{isUrdu ? 'محدود' : 'Locked'}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Inspector Panel: Dynamic Variable Fields & Live Structure */}
          {inspectedTemplate && (
            <div className="xl:col-span-5 xl:sticky xl:top-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col">
              {/* Inspector Header */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span>
                    {categoryMap.get(inspectedTemplate.category_id)?.[isUrdu ? 'name_ur' : 'name'] ||
                      inspectedTemplate.category_id}
                    {' · '}
                    {inspectedTemplate.language.toUpperCase()}
                    {' · v'}
                    {inspectedTemplate.version}
                  </span>
                  <span className="tabular-nums font-bold text-emerald-700 dark:text-emerald-400">
                    {inspectedTemplate.fields.length} {isUrdu ? 'ڈائنامک فیلڈز' : 'Dynamic Fields'}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white font-serif leading-snug">
                  {isUrdu ? inspectedTemplate.title_ur : inspectedTemplate.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isUrdu ? inspectedTemplate.description_ur : inspectedTemplate.description}
                </p>

                <div className="pt-1">
                  {canSelectDraft ? (
                    <button
                      type="button"
                      onClick={() => handleLaunchTemplate(inspectedTemplate)}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-2 shadow-2xs transition-colors"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>
                        {isUrdu
                          ? 'یہ ٹیمپلیٹ منتخب کریں و ڈائنامک فیلڈز پُر کریں'
                          : 'Populate Drafting Interface with This Template'}
                      </span>
                      {isUrdu ? (
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      )}
                    </button>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>
                        {lockedMessage ||
                          (isUrdu
                            ? 'دستاویز سازی کا کوٹہ یا پیکج کی میعاد ختم ہو چکی ہے۔'
                            : 'Active drafting quota or package is required to populate drafts.')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic Variable Fields List */}
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <Braces className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>
                      {isUrdu ? 'خودکار شامل ہونے والی ڈائنامک فیلڈز' : 'Dynamic Variable Fields Included'}
                    </span>
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500">
                    {inspectedTemplate.fields.filter((f) => f.required).length}{' '}
                    {isUrdu ? 'لازمی' : 'required'}
                  </span>
                </div>

                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-950/40">
                  {inspectedTemplate.fields.map((field, idx) => (
                    <div
                      key={field.id}
                      className="px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          <span className="font-mono text-[10px] text-slate-400 me-1.5 tabular-nums">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {isUrdu ? field.label_ur : field.label}
                          {field.required && (
                            <span className="text-amber-600 dark:text-amber-400 ms-1">*</span>
                          )}
                        </div>
                        <div className="text-[10px] font-mono text-amber-700 dark:text-amber-400 truncate">
                          {`{{${field.placeholder_key}}}`}
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                        {getFieldTypeBadgeLabel(field.field_type, isUrdu)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Document Blueprint Preview with Highlighted {{Placeholders}} */}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{isUrdu ? 'دستاویز کا نمونہ و متغیرات' : 'Template Blueprint Preview'}</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    {inspectedTemplate.language === 'ur' ? 'RTL · اردو' : 'LTR · English'}
                  </span>
                </div>

                <div
                  dir={inspectedTemplate.language === 'ur' ? 'rtl' : 'ltr'}
                  className={`max-h-56 overflow-y-auto p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap leading-relaxed ${
                    inspectedTemplate.language === 'ur' ? 'font-urdu' : 'font-serif'
                  }`}
                >
                  {renderHighlightedTemplateBody(inspectedTemplate.fixed_legal_text)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
