import type {
  LegalFormTemplate,
  TaxationDocCategoryDefinition,
  TaxationDocCategoryId,
  TaxationGroupCode,
} from '../types';

/**
 * 5 Direct Document Sections inside Category 10: Taxation, Excise & Income Tax Affairs
 * (ٹیکس، ایکسائز و ٹیکسیشن امور — وفاقی FBR اور صوبائی ایکسائز و ٹیکسیشن)
 */
export const TAXATION_DOC_CATEGORIES: TaxationDocCategoryDefinition[] = [
  {
    id: 'tax-income-fbr',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Income Tax & FBR Documents',
    name_ur: 'انکم ٹیکس اور FBR دستاویزات',
    shortName: 'Income Tax & FBR',
    shortName_ur: 'انکم ٹیکس / FBR',
    description:
      'NTN & taxpayer registration drafts, return & wealth statement working sheets, ATL/filer updates, tax certificates, refunds, notice replies, extensions & rectification.',
    description_ur:
      'NTN اور ٹیکس پیئر رجسٹریشن، ریٹرن و ویلتھ اسٹیٹمنٹ ورکنگ فارمز، ATL/فائلر اسٹیٹس، ٹیکس سرٹیفکیٹس، ریفنڈ، نوٹس جوابات، توسیع اور درستگی درخواستیں۔',
    icon: 'FileCheck',
    accent: 'emerald',
  },
  {
    id: 'tax-sales-business',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Sales Tax & Business Tax',
    name_ur: 'سیلز ٹیکس اور کاروباری ٹیکس',
    shortName: 'Sales & Business Tax',
    shortName_ur: 'سیلز و کاروباری ٹیکس',
    description:
      'Federal FBR & Provincial (PRA, SRB, KPRA, BRA) sales tax registration, return working forms, Section 23 invoice templates, withholding certificates, refunds & deregistration.',
    description_ur:
      'وفاقی FBR اور صوبائی (PRA, SRB, KPRA, BRA) سیلز ٹیکس رجسٹریشن، ریٹرن ورکنگ، سیلز ٹیکس انوائس، ودہولڈنگ سرٹیفکیٹ، نوٹس جواب، ریفنڈ اور ڈی رجسٹریشن۔',
    icon: 'Receipt',
    accent: 'amber',
  },
  {
    id: 'tax-excise-vehicle',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Excise & Motor Vehicle Documents',
    name_ur: 'ایکسائز اور موٹر وہیکل دستاویزات',
    shortName: 'Excise & Vehicles',
    shortName_ur: 'ایکسائز و موٹر وہیکل',
    description:
      'Provincial Excise & Taxation (Punjab, Sindh, KP, Balochistan, ICT) vehicle registration, ownership transfer, token tax, duplicate card, NOC, number plates, engine/chassis correction & notices.',
    description_ur:
      'صوبائی ایکسائز و ٹیکسیشن (پنجاب، سندھ، کے پی، بلوچستان، اسلام آباد) گاڑی رجسٹریشن، ملکیت منتقلی، ٹوکن ٹیکس، ڈپلیکیٹ کارڈ، NOC، نمبر پلیٹ، انجن/چیسز درستگی و نوٹس جواب۔',
    icon: 'Car',
    accent: 'sky',
  },
  {
    id: 'tax-property-other',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Property & Other Tax Documents',
    name_ur: 'پراپرٹی اور دیگر صوبائی ٹیکس',
    shortName: 'Property & Other Tax',
    shortName_ur: 'پراپرٹی و دیگر ٹیکس',
    description:
      'Provincial Urban Immovable Property Tax (UIPT) assessment, PT-1 objections & corrections, clearance certificates, widow/retired/5-marla exemptions, tax demand disputes & recovery replies.',
    description_ur:
      'صوبائی اربن اموویبل پراپرٹی ٹیکس (UIPT) تشخیص، PT-1 اعتراض و درستگی، ٹیکس کلیئرنس، بیوہ/ریٹائرڈ/5 مرلہ استثنیٰ، ٹیکس ڈیمانڈ تنازعہ، پروفیشنل ٹیکس اور ریکوری نوٹس جواب۔',
    icon: 'Landmark',
    accent: 'violet',
  },
  {
    id: 'tax-appeals-legal',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Tax Appeals & Legal Documents',
    name_ur: 'ٹیکس اپیلیں اور قانونی دستاویزات',
    shortName: 'Tax Appeals & Legal',
    shortName_ur: 'ٹیکس اپیلیں و قانونی',
    description:
      'Appeals before CIR(A) & Appellate Authorities, FBR show cause & penalty replies, rectification/review petitions, refund appeals, personal hearing, ADRC settlement, tax affidavits & declarations.',
    description_ur:
      'کمشنر اپیلز (CIR-A) و صوبائی اپیلٹ اتھارٹی میں اپیلیں، FBR شوکاز و جرمانہ جوابات، تصحیح و نظرثانی، ذاتی شنوائی، ADRC تصفیہ، ٹیکس حلف نامے اور آمدن اعلانات۔',
    icon: 'Scale',
    accent: 'rose',
  },
];

export const ALL_TAXATION_CATEGORY_IDS: TaxationDocCategoryId[] =
  TAXATION_DOC_CATEGORIES.map((c) => c.id);

export const TAXATION_AGREEMENT_GROUPS: Record<
  TaxationGroupCode,
  { code: TaxationGroupCode; name: string; name_ur: string; categoryId: TaxationDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Income Tax & FBR Documents',
    name_ur: 'انکم ٹیکس اور FBR دستاویزات',
    categoryId: 'tax-income-fbr',
  },
  B: {
    code: 'B',
    name: 'Sales Tax & Business Tax',
    name_ur: 'سیلز ٹیکس اور کاروباری ٹیکس',
    categoryId: 'tax-sales-business',
  },
  C: {
    code: 'C',
    name: 'Excise & Motor Vehicle Documents',
    name_ur: 'ایکسائز اور موٹر وہیکل دستاویزات',
    categoryId: 'tax-excise-vehicle',
  },
  D: {
    code: 'D',
    name: 'Property & Other Tax Documents',
    name_ur: 'پراپرٹی اور دیگر صوبائی ٹیکس',
    categoryId: 'tax-property-other',
  },
  E: {
    code: 'E',
    name: 'Tax Appeals & Legal Documents',
    name_ur: 'ٹیکس اپیلیں اور قانونی دستاویزات',
    categoryId: 'tax-appeals-legal',
  },
};

export interface PakistanTaxJurisdictionOption {
  code: 'federal' | 'punjab' | 'sindh' | 'kp' | 'balochistan' | 'ict';
  labelEn: string;
  labelUr: string;
  departmentEn: string;
  departmentUr: string;
}

export const PAKISTAN_TAX_JURISDICTIONS: readonly PakistanTaxJurisdictionOption[] = [
  {
    code: 'federal',
    labelEn: 'Federal — Federal Board of Revenue (FBR / Inland Revenue)',
    labelUr: 'وفاقی — فیڈرل بورڈ آف ریونیو (FBR / ان لینڈ ریونیو)',
    departmentEn: 'Federal Board of Revenue (FBR) — Regional Tax Office (RTO) / LTO / CTO',
    departmentUr: 'فیڈرل بورڈ آف ریونیو (FBR) — ریجنل ٹیکس آفس (RTO) / کمشنر ان لینڈ ریونیو',
  },
  {
    code: 'punjab',
    labelEn: 'Punjab — Punjab Excise, Taxation & Narcotics Control / PRA',
    labelUr: 'پنجاب — محکمہ ایکسائز، ٹیکسیشن اینڈ نارکوٹکس کنٹرول پنجاب / PRA',
    departmentEn: 'Excise, Taxation & Narcotics Control Department, Government of Punjab (or PRA)',
    departmentUr: 'محکمہ ایکسائز، ٹیکسیشن اینڈ نارکوٹکس کنٹرول، حکومتِ پنجاب (یا پنجاب ریونیو اتھارٹی PRA)',
  },
  {
    code: 'sindh',
    labelEn: 'Sindh — Sindh Excise, Taxation & Narcotics Control / SRB',
    labelUr: 'سندھ — محکمہ ایکسائز و ٹیکسیشن سندھ / سندھ ریونیو بورڈ (SRB)',
    departmentEn: 'Excise, Taxation & Narcotics Control Department, Government of Sindh (or SRB)',
    departmentUr: 'محکمہ ایکسائز، ٹیکسیشن اینڈ نارکوٹکس کنٹرول، حکومتِ سندھ (یا سندھ ریونیو بورڈ SRB)',
  },
  {
    code: 'kp',
    labelEn: 'Khyber Pakhtunkhwa — KP Excise, Taxation & Narcotics Control / KPRA',
    labelUr: 'خیبر پختونخوا — محکمہ ایکسائز و ٹیکسیشن خیبر پختونخوا / KPRA',
    departmentEn: 'Excise, Taxation & Narcotics Control Department, Government of Khyber Pakhtunkhwa (or KPRA)',
    departmentUr: 'محکمہ ایکسائز و ٹیکسیشن، حکومتِ خیبر پختونخوا (یا خیبر پختونخوا ریونیو اتھارٹی KPRA)',
  },
  {
    code: 'balochistan',
    labelEn: 'Balochistan — Balochistan Excise & Taxation / BRA',
    labelUr: 'بلوچستان — محکمہ ایکسائز و ٹیکسیشن بلوچستان / BRA',
    departmentEn: 'Excise, Taxation & Anti-Narcotics Department, Government of Balochistan (or BRA)',
    departmentUr: 'محکمہ ایکسائز و ٹیکسیشن، حکومتِ بلوچستان (یا بلوچستان ریونیو اتھارٹی BRA)',
  },
  {
    code: 'ict',
    labelEn: 'Islamabad (ICT) — ICT Excise & Taxation Department',
    labelUr: 'اسلام آباد (ICT) — محکمہ ایکسائز و ٹیکسیشن اسلام آباد',
    departmentEn: 'Directorate of Excise & Taxation, Islamabad Capital Territory (ICT)',
    departmentUr: 'ڈائریکٹوریٹ آف ایکسائز اینڈ ٹیکسیشن، اسلام آباد کیپٹل ٹیریٹری (ICT)',
  },
] as const;

export function getTemplateTaxationCategoryIds(
  template: LegalFormTemplate
): TaxationDocCategoryId[] {
  if (
    Array.isArray(template.taxation_category_ids) &&
    template.taxation_category_ids.length > 0
  ) {
    return template.taxation_category_ids;
  }
  const belongsToTaxation =
    template.category_id === 'cat-taxation' ||
    (Array.isArray(template.additional_category_ids) &&
      template.additional_category_ids.includes('cat-taxation'));
  if (!belongsToTaxation) return [];

  const hay = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();
  const inferred = new Set<TaxationDocCategoryId>();

  if (/(appeal|show cause|penalty|rectification|review|hearing|adrc|dispute settlement|affidavit|declaration of income|اپیل|شوکاز|جرمانہ|نظرثانی|شنوائی|تصفیہ|حلف نامہ)/.test(hay)) {
    inferred.add('tax-appeals-legal');
  }
  if (/(vehicle|token tax|registration book|smart card|number plate|engine|chassis|motor vehicle|commercial vehicle|excise|گاڑی|ٹوکن ٹیکس|نمبر پلیٹ|انجن|چیسز|موٹر وہیکل)/.test(hay)) {
    inferred.add('tax-excise-vehicle');
  }
  if (/(property tax|uipt|pt-1|pt-8|tax demand|tax recovery|professional tax|پراپرٹی ٹیکس|ریکوری نوٹس|ٹیکس ڈیمانڈ)/.test(hay)) {
    inferred.add('tax-property-other');
  }
  if (/(sales tax|strn|invoice|deregistration|pra|srb|kpra|bra|سیلز ٹیکس|انوائس|ڈی رجسٹریشن|کاروباری ٹیکس)/.test(hay)) {
    inferred.add('tax-sales-business');
  }
  if (/(ntn|income tax|fbr|wealth statement|atl|filer|withholding|tax clearance|extension of time|انکم ٹیکس|ویلتھ اسٹیٹمنٹ|فائلر|ودہولڈنگ)/.test(hay)) {
    inferred.add('tax-income-fbr');
  }

  if (inferred.size === 0) {
    inferred.add('tax-income-fbr');
  }
  return Array.from(inferred);
}
