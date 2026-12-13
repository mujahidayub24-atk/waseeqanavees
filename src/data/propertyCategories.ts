import type {
  LegalFormTemplate,
  PropertyAgreementGroupCode,
  PropertyDocCategoryDefinition,
  PropertyDocCategoryId,
  PropertyTemplateVariant,
} from '../types';

/**
 * 6 Main Property Categories (NO subcategories).
 * Shown directly inside Category 1 (Property & Real Estate Hub / املاک و جائیداد پورٹل).
 * One agreement/document can belong to multiple property categories.
 */
export const PROPERTY_DOC_CATEGORIES: PropertyDocCategoryDefinition[] = [
  {
    id: 'prop-residential',
    orderNumber: 1,
    name: 'Residential Property',
    name_ur: 'رہائشی جائیداد',
    shortName: 'Residential',
    shortName_ur: 'رہائشی',
    description: 'Houses, flats, residential plots, portions, apartments, and housing society properties.',
    description_ur: 'مکانات، فلیٹس، رہائشی پلاٹس، پورشنز اور ہاؤسنگ سوسائٹی کی جائیدادوں کے معاہدے و دستاویزات۔',
    icon: 'Home',
    accent: 'emerald',
  },
  {
    id: 'prop-commercial',
    orderNumber: 2,
    name: 'Commercial Property',
    name_ur: 'تجارتی / کمرشل جائیداد',
    shortName: 'Commercial',
    shortName_ur: 'کمرشل',
    description: 'Shops, offices, plazas, commercial plots, showrooms, and business premises.',
    description_ur: 'دکانیں، دفاتر، پلازے، کمرشل پلاٹس، شورومز اور تجارتی عمارات کے معاہدے و دستاویزات۔',
    icon: 'Building2',
    accent: 'amber',
  },
  {
    id: 'prop-agricultural',
    orderNumber: 3,
    name: 'Agricultural Property',
    name_ur: 'زرعی اراضی',
    shortName: 'Agricultural',
    shortName_ur: 'زرعی اراضی',
    description: 'Farmland, agricultural acres/kanals, orchards, bataai, theka, cultivation, and tube wells.',
    description_ur: 'زرعی رقبہ، اراضی، باغات، ٹھیکہ، بٹائی، کاشتکاری اور ٹیوب ویل شراکت کی دستاویزات۔',
    icon: 'Trees',
    accent: 'sky',
  },
  {
    id: 'prop-industrial',
    orderNumber: 4,
    name: 'Industrial Property',
    name_ur: 'صنعتی جائیداد',
    shortName: 'Industrial',
    shortName_ur: 'صنعتی',
    description: 'Factories, warehouses, godowns, workshops, industrial plots, and manufacturing units.',
    description_ur: 'فیکٹریاں، گودام، ویئر ہاؤس، ورکشاپس، صنعتی پلاٹس اور کارخانوں کے معاہدے و دستاویزات۔',
    icon: 'Factory',
    accent: 'violet',
  },
  {
    id: 'prop-mixed-use',
    orderNumber: 5,
    name: 'Mixed-Use Property',
    name_ur: 'مخلوط استعمال جائیداد',
    shortName: 'Mixed-Use',
    shortName_ur: 'مخلوط استعمال',
    description: 'Residential-cum-commercial buildings, ground-floor shops with upper flats, and joint developments.',
    description_ur: 'رہائشی و کمرشل مشترکہ عمارات، نیچے دکانیں اور اوپر رہائش، اور مشترکہ ترقیاتی منصوبے۔',
    icon: 'Layers',
    accent: 'rose',
  },
  {
    id: 'prop-other-special',
    orderNumber: 6,
    name: 'Other / Special Property',
    name_ur: 'دیگر / خصوصی جائیداد',
    shortName: 'Other / Special',
    shortName_ur: 'دیگر / خصوصی',
    description: 'Special purpose plots, amenity/trust properties, mortgages, brokerage, disputes, and affidavits.',
    description_ur: 'خصوصی پلاٹس، ٹرسٹ/مخصوص املاک، رہن، دلالی، تصفیہ تنازعہ اور خصوصی حلف نامے۔',
    icon: 'Landmark',
    accent: 'slate',
  },
];

export const ALL_PROPERTY_CATEGORY_IDS: PropertyDocCategoryId[] = PROPERTY_DOC_CATEGORIES.map((c) => c.id);

export const PROPERTY_AGREEMENT_GROUPS: Record<
  PropertyAgreementGroupCode,
  { code: PropertyAgreementGroupCode; name: string; name_ur: string }
> = {
  A: { code: 'A', name: 'Sale & Purchase', name_ur: 'خرید و فروخت' },
  B: { code: 'B', name: 'Rent & Lease', name_ur: 'کرایہ و لیز' },
  C: { code: 'C', name: 'Ownership & Transfer', name_ur: 'ملکیت و انتقال' },
  D: { code: 'D', name: 'Construction & Development', name_ur: 'تعمیرات و ڈویلپمنٹ' },
  E: { code: 'E', name: 'Agricultural Documents', name_ur: 'زرعی دستاویزات' },
  F: { code: 'F', name: 'Affidavits & Declarations', name_ur: 'حلف نامے و اعلانات' },
  G: { code: 'G', name: 'Special Agreements', name_ur: 'خصوصی معاہدے' },
};

/**
 * Existing system Sale Deed templates that must NEVER be deleted, replaced, or overwritten.
 * Includes ID "2" (per strict protection requirement) as well as all legacy sale deed templates.
 */
export const PROTECTED_SALE_DEED_TEMPLATE_IDS = new Set<string>([
  '2',
  'tpl-2',
  'tpl-con-sale',
  'tpl-con-house-sale-deed',
  'tpl-prop-plot-sale-deed',
  'tpl-prop-house-sale-pt1',
]);

export function isProtectedSystemTemplate(templateOrId: LegalFormTemplate | string | null | undefined): boolean {
  if (!templateOrId) return false;
  if (typeof templateOrId === 'string') {
    return PROTECTED_SALE_DEED_TEMPLATE_IDS.has(templateOrId);
  }
  return Boolean(
    templateOrId.protected_system_template || PROTECTED_SALE_DEED_TEMPLATE_IDS.has(templateOrId.id)
  );
}

/**
 * Returns all selectable template variants (Urdu, English, and any additional Admin-managed variants)
 * for a given LegalFormTemplate. Backward-compatible with existing single-language templates.
 */
export function getTemplateVariants(template: LegalFormTemplate): PropertyTemplateVariant[] {
  if (Array.isArray(template.template_variants) && template.template_variants.length > 0) {
    return template.template_variants.filter((v) => v && typeof v.body_text === 'string' && v.body_text.trim().length > 0);
  }
  const variants: PropertyTemplateVariant[] = [];
  if (template.body_template_ur && template.body_template_ur.trim()) {
    variants.push({
      id: `${template.id}::ur`,
      label: 'Standard Urdu Legal Draft',
      label_ur: 'مکمل اردو قانونی مسودہ',
      language: 'ur',
      body_text: template.body_template_ur,
      is_default: (template.default_template_lang || template.language) === 'ur',
    });
  }
  if (template.body_template_en && template.body_template_en.trim()) {
    variants.push({
      id: `${template.id}::en`,
      label: 'Standard English Legal Draft',
      label_ur: 'مکمل انگریزی قانونی مسودہ',
      language: 'en',
      body_text: template.body_template_en,
      is_default: (template.default_template_lang || template.language) === 'en',
    });
  }
  if (variants.length === 0) {
    variants.push({
      id: `${template.id}::${template.language || 'ur'}`,
      label: template.language === 'en' ? 'English Legal Draft' : 'Urdu Legal Draft',
      label_ur: template.language === 'en' ? 'انگریزی قانونی مسودہ' : 'اردو قانونی مسودہ',
      language: template.language || 'ur',
      body_text: template.fixed_legal_text || '',
      is_default: true,
    });
  }
  return variants;
}

export function resolveActiveTemplateVariant(
  template: LegalFormTemplate,
  preferredVariantIdOrLang?: string | 'ur' | 'en'
): PropertyTemplateVariant {
  const variants = getTemplateVariants(template);
  if (preferredVariantIdOrLang) {
    const exact = variants.find((v) => v.id === preferredVariantIdOrLang);
    if (exact) return exact;
    if (preferredVariantIdOrLang === 'ur' || preferredVariantIdOrLang === 'en') {
      const byLang =
        variants.find((v) => v.language === preferredVariantIdOrLang && v.is_default) ||
        variants.find((v) => v.language === preferredVariantIdOrLang);
      if (byLang) return byLang;
    }
  }
  const explicitDefault = variants.find((v) => v.is_default);
  if (explicitDefault) return explicitDefault;
  if (template.default_template_lang) {
    const byDefaultLang = variants.find((v) => v.language === template.default_template_lang);
    if (byDefaultLang) return byDefaultLang;
  }
  return variants[0];
}

/**
 * Resolves which of the 6 Property Categories a template belongs to.
 * Supports explicit multi-category assignment (`property_category_ids`) and gracefully
 * infers categories for existing pre-module property templates without modifying them.
 */
export function getTemplatePropertyCategoryIds(template: LegalFormTemplate): PropertyDocCategoryId[] {
  if (Array.isArray(template.property_category_ids) && template.property_category_ids.length > 0) {
    return template.property_category_ids;
  }
  if (template.category_id !== 'cat-property') return [];
  const hay = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();
  const inferred = new Set<PropertyDocCategoryId>();
  if (/(زرعی|اراضی|بٹائی|ٹھیکہ|کاشت|باغ|ٹیوب|agri|crop|orchard|farm|theka|bataai|tubewell)/.test(hay)) {
    inferred.add('prop-agricultural');
  }
  if (/(دکان|کمرشل|پلازہ|دفتر|تجارتی|commercial|shop|office|plaza)/.test(hay)) {
    inferred.add('prop-commercial');
  }
  if (/(فیکٹری|صنعتی|گودام|کارخانہ|industrial|factory|warehouse)/.test(hay)) {
    inferred.add('prop-industrial');
  }
  if (/(مکان|رہائشی|پلاٹ|فلیٹ|گھر|بیع نامہ|بیعانہ|کرایہ|قبضہ|ہبہ|مختار|house|residential|plot|sale deed|bayana|rent|tenancy|possession|gift|poa)/.test(hay)) {
    inferred.add('prop-residential');
  }
  if (/(مخلوط|جوائنٹ|ترقیاتی|mixed|joint venture|development|building)/.test(hay)) {
    inferred.add('prop-mixed-use');
  }
  if (inferred.size === 0) {
    inferred.add('prop-residential');
    inferred.add('prop-other-special');
  }
  return Array.from(inferred);
}
