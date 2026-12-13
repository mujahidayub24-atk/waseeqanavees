import type {
  LegalFormTemplate,
  LocalGovtDocCategoryDefinition,
  LocalGovtDocCategoryId,
  LocalGovtGroupCode,
} from '../types';

/**
 * 8 Direct Document Sections inside Category 11: Local Government & Municipal Services
 * (لوکل گورنمنٹ و میونسپل سروسز — میونسپل کمیٹیز، کارپوریشنز، یونین کونسلز، کنٹونمنٹ بورڈز و ڈویلپمنٹ اتھارٹیز)
 */
export const LOCAL_GOVT_DOC_CATEGORIES: LocalGovtDocCategoryDefinition[] = [
  {
    id: 'lg-admin',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Local Govt & Municipal Administration',
    name_ur: 'لوکل گورنمنٹ و میونسپل ایڈمنسٹریشن',
    shortName: 'Municipal Admin',
    shortName_ur: 'میونسپل ایڈمنسٹریشن',
    description:
      'Applications to Municipal Officer, Chief Officer & Local Government Department, municipal record copies, corrections, certificates, NOCs, inspections & public records.',
    description_ur:
      'میونسپل آفیسر، چیف آفیسر اور محکمہ لوکل گورنمنٹ کے نام درخواستیں، ریکارڈ نقل و درستگی، سرٹیفکیٹ، میونسپل NOC، معائنہ اور عوامی ریکارڈ۔',
    icon: 'Building2',
    accent: 'emerald',
  },
  {
    id: 'lg-building',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Building Plan & Construction',
    name_ur: 'بلڈنگ پلان اور تعمیراتی اجازت نامے',
    shortName: 'Building & Plans',
    shortName_ur: 'بلڈنگ پلان و تعمیرات',
    description:
      'Residential/commercial building plan approvals, revised plans, completion certificates, regularization, violation replies, demolition/alteration, Cantonment & Development Authority plans.',
    description_ur:
      'رہائشی و کمرشل نقشہ منظوری، ترمیمی نقشہ، تکمیل سرٹیفکیٹ، ریگولرائزیشن، غیر قانونی تعمیرات نوٹس جواب، انہدام/تبدیلی، کنٹونمنٹ بورڈ و ڈویلپمنٹ اتھارٹی بلڈنگ پلان۔',
    icon: 'Compass',
    accent: 'amber',
  },
  {
    id: 'lg-sanitation',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Sanitation, Sewerage & Facilities',
    name_ur: 'صفائی، سیوریج اور عوامی سہولیات',
    shortName: 'Sanitation & Civic',
    shortName_ur: 'صفائی و سیوریج',
    description:
      'Street cleaning, sewerage blockage, drainage & street repairs, street construction, street lights, garbage collection, water supply, public health & waste removal.',
    description_ur:
      'گلی صفائی، سیوریج بندش، نالیوں اور گلی کی مرمت/تعمیر، اسٹریٹ لائٹ، کچرا اٹھوانے، واٹر سپلائی، صحت عامہ اور ملبہ/کچرا ہٹانے کی شکایات و درخواستیں۔',
    icon: 'Wrench',
    accent: 'sky',
  },
  {
    id: 'lg-encroachment',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Encroachment & Enforcement',
    name_ur: 'تجاوزات اور میونسپل انفورسمنٹ',
    shortName: 'Encroachment',
    shortName_ur: 'تجاوزات و انفورسمنٹ',
    description:
      'Illegal encroachment complaints & removal, encroachment/violation notice replies, appeals against municipal fines, reinspection, public passage & illegal commercial use.',
    description_ur:
      'ناجائز تجاوزات کی شکایت و خاتمہ، تجاوزات و خلاف ورزی نوٹس جواب، میونسپل جرمانہ اپیل، دوبارہ معائنہ، عوامی گزرگاہ اور غیر قانونی کمرشل استعمال کی شکایت۔',
    icon: 'ShieldAlert',
    accent: 'rose',
  },
  {
    id: 'lg-trade',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Trade Licenses & Municipal Markets',
    name_ur: 'ٹریڈ لائسنس اور میونسپل مارکیٹس',
    shortName: 'Trade & Markets',
    shortName_ur: 'ٹریڈ لائسنس و مارکیٹ',
    description:
      'Shop trade license & renewal, temporary stalls, rehri/cart permits, municipal market shop allotment & transfer, advertisement/signboards, fee objections & license cancellation.',
    description_ur:
      'دکان ٹریڈ لائسنس و تجدید، عارضی اسٹال، ریڑھی اجازت، میونسپل مارکیٹ دکان الاٹمنٹ و ٹرانسفر، اشتہاری و سائن بورڈ اجازت، مارکیٹ فیس اعتراض اور لائسنس منسوخی۔',
    icon: 'Store',
    accent: 'violet',
  },
  {
    id: 'lg-civil',
    groupCode: 'F',
    orderNumber: 6,
    name: 'Birth, Death & Civil Registration',
    name_ur: 'پیدائش، وفات و شہری رجسٹریشن (یونین کونسل)',
    shortName: 'UC Civil Registry',
    shortName_ur: 'یونین کونسل رجسٹریشن',
    description:
      'Union Council & Cantonment Board birth/death/delayed registration, vital record correction, Nikah/Talaq UC registration, duplicate & certified copies (distinct from NADRA).',
    description_ur:
      'یونین کونسل و کنٹونمنٹ بورڈ پیدائش و وفات (بروقت/تاخیری) رجسٹریشن، ریکارڈ درستگی، نکاح و طلاق رجسٹریشن، ڈپلیکیٹ اور مصدقہ نقل (نادرا سے الگ مقامی ریکارڈ)۔',
    icon: 'FileBadge',
    accent: 'emerald',
  },
  {
    id: 'lg-taxes',
    groupCode: 'G',
    orderNumber: 7,
    name: 'Municipal Taxes, Fees & Challans',
    name_ur: 'میونسپل ٹیکس، فیس اور چالان',
    shortName: 'Municipal Fees',
    shortName_ur: 'میونسپل ٹیکس و چالان',
    description:
      'Municipal tax payment receipts, fee assessment objections, fee & challan corrections, tax clearance, dues statements, penalty appeals & excess payment refunds.',
    description_ur:
      'میونسپل ٹیکس ادائیگی رسید، فیس تشخیص اعتراض، فیس و چالان درستگی، ٹیکس کلیئرنس، واجبات اسٹیٹمنٹ، جرمانہ اپیل اور زائد ادائیگی واپسی کی درخواستیں۔',
    icon: 'Receipt',
    accent: 'amber',
  },
  {
    id: 'lg-appeals',
    groupCode: 'H',
    orderNumber: 8,
    name: 'Complaints, Appeals & Legal Replies',
    name_ur: 'شکایات، اپیلیں اور قانونی جوابات',
    shortName: 'Appeals & Legal',
    shortName_ur: 'شکایات و قانونی جواب',
    description:
      'Complaints to MO/CO, applications to AC/DC, appeals against municipal orders, show cause & demand notice replies, personal hearing, reconsideration, affidavits & undertakings.',
    description_ur:
      'میونسپل/چیف آفیسر شکایت، اسسٹنٹ و ڈپٹی کمشنر درخواست، میونسپل حکم کے خلاف اپیل، شوکاز و ڈیمانڈ نوٹس جواب، ذاتی شنوائی، نظرثانی، حلف نامہ اور انڈرٹیکنگ۔',
    icon: 'Scale',
    accent: 'slate',
  },
];

export const ALL_LOCAL_GOVT_CATEGORY_IDS: LocalGovtDocCategoryId[] =
  LOCAL_GOVT_DOC_CATEGORIES.map((c) => c.id);

export const LOCAL_GOVT_GROUPS: Record<
  LocalGovtGroupCode,
  { code: LocalGovtGroupCode; name: string; name_ur: string; categoryId: LocalGovtDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Local Government & Municipal Administration',
    name_ur: 'لوکل گورنمنٹ و میونسپل ایڈمنسٹریشن',
    categoryId: 'lg-admin',
  },
  B: {
    code: 'B',
    name: 'Building Plan & Construction Permissions',
    name_ur: 'بلڈنگ پلان اور تعمیراتی اجازت نامے',
    categoryId: 'lg-building',
  },
  C: {
    code: 'C',
    name: 'Sanitation, Sewerage & Public Facilities',
    name_ur: 'صفائی، سیوریج اور عوامی سہولیات',
    categoryId: 'lg-sanitation',
  },
  D: {
    code: 'D',
    name: 'Encroachment & Municipal Enforcement',
    name_ur: 'تجاوزات اور میونسپل انفورسمنٹ',
    categoryId: 'lg-encroachment',
  },
  E: {
    code: 'E',
    name: 'Trade Licenses & Municipal Markets',
    name_ur: 'ٹریڈ لائسنس اور میونسپل مارکیٹس',
    categoryId: 'lg-trade',
  },
  F: {
    code: 'F',
    name: 'Birth, Death & Civil Registration',
    name_ur: 'پیدائش، وفات و شہری رجسٹریشن',
    categoryId: 'lg-civil',
  },
  G: {
    code: 'G',
    name: 'Municipal Taxes, Fees & Challans',
    name_ur: 'میونسپل ٹیکس، فیس اور چالان',
    categoryId: 'lg-taxes',
  },
  H: {
    code: 'H',
    name: 'Complaints, Appeals & Legal Replies',
    name_ur: 'شکایات، اپیلیں اور قانونی جوابات',
    categoryId: 'lg-appeals',
  },
};

export const PAKISTAN_LOCAL_GOVT_PROVINCES = [
  'Punjab (پنجاب — Local Government & Community Development / MC / MCL / Tehsil Council)',
  'Sindh (سندھ — Sindh Local Government / KMC / Town Municipal Corporation / UC)',
  'Khyber Pakhtunkhwa (خیبر پختونخوا — KP Local Government / Tehsil / Village / Neighbourhood Council)',
  'Balochistan (بلوچستان — Balochistan Local Government / Municipal Corporation / Committee / UC)',
  'Islamabad Capital Territory (اسلام آباد — Metropolitan Corporation Islamabad MCI / ICT Union Council)',
] as const;

export const LOCAL_GOVT_AUTHORITY_TYPES = [
  'Metropolitan Corporation (میٹروپولیٹن کارپوریشن)',
  'Municipal Corporation (میونسپل کارپوریشن)',
  'Municipal Committee (میونسپل کمیٹی)',
  'Town Committee (ٹاؤن کمیٹی)',
  'Tehsil Council (تحصیل کونسل)',
  'District Council (ضلع کونسل)',
  'Union Council (یونین کونسل)',
  'Cantonment Board (کنٹونمنٹ بورڈ)',
  'Development Authority (ڈویلپمنٹ اتھارٹی — LDA / SBCA / CDA / PDA / QDA)',
  'Other Authorized Local Authority (دیگر مجاز مقامی ادارہ)',
] as const;

export function getTemplateLocalGovtCategoryIds(
  template: LegalFormTemplate
): LocalGovtDocCategoryId[] {
  if (
    Array.isArray(template.local_govt_category_ids) &&
    template.local_govt_category_ids.length > 0
  ) {
    return template.local_govt_category_ids;
  }

  const isLocalGovt =
    template.category_id === 'cat-local-govt' ||
    template.is_local_govt_module === true ||
    (Array.isArray(template.additional_category_ids) &&
      template.additional_category_ids.includes('cat-local-govt'));

  if (!isLocalGovt) return [];

  if (template.id === 'tpl-wn-trn-birth-cert' || template.id === 'tpl-wn-trn-nikah-nama') {
    return ['lg-civil'];
  }
  if (template.id === 'tpl-wn-dept-ac-civic-uc') {
    return ['lg-civil', 'lg-encroachment', 'lg-appeals'];
  }

  const text = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();

  if (/(building|construction|plan approval|regularization|demolition|alteration|site inspection|change of building use|cantonment.*building|development authority|نقشہ|تعمیرات|بلڈنگ|انہدام)/.test(text)) {
    return ['lg-building'];
  }
  if (/(sanitation|sewerage|drainage|street clean|street light|garbage|water supply|street repair|street construction|public health|waste|صفائی|سیوریج|نالی|اسٹریٹ لائٹ|کچرا|واٹر سپلائی)/.test(text)) {
    return ['lg-sanitation'];
  }
  if (/(encroachment|obstruction|public passage|illegal commercial|municipal fine|reinspection|تجاوزات|رکاوٹ|گزرگاہ|ناجائز کمرشل)/.test(text)) {
    return ['lg-encroachment'];
  }
  if (/(trade license|stall|rehri|cart|market shop|shop transfer|advertisement board|signboard|market fee|ٹریڈ لائسنس|اسٹال|ریڑھی|مارکیٹ دکان|سائن بورڈ|اشتہاری بورڈ)/.test(text)) {
    return ['lg-trade'];
  }
  if (/(birth|death|marriage registration|divorce registration|nikah|duplicate certificate|certified copy of record|crms|پیدائش|وفات|نکاح|طلاق رجسٹریشن|ڈپلیکیٹ سرٹیفکیٹ)/.test(text)) {
    return ['lg-civil'];
  }
  if (/(municipal tax|municipal fee|fee assessment|fee correction|tax clearance|dues statement|municipal penalty|excess payment|challan|میونسپل ٹیکس|فیس تشخیص|چالان|واجبات)/.test(text)) {
    return ['lg-taxes'];
  }
  if (/(complaint to|assistant commissioner|deputy commissioner|appeal against municipal|show cause|demand notice|personal hearing|reconsideration|affidavit for municipal|undertaking for municipal|cancellation of municipal notice|اسسٹنٹ کمشنر|ڈپٹی کمشنر|شوکاز|ذاتی شنوائی|نظرثانی|حلف نامہ|انڈرٹیکنگ)/.test(text)) {
    return ['lg-appeals'];
  }
  return ['lg-admin'];
}

export function getHubFileLocalGovtCategoryIds(file: {
  page: string;
  titleEn?: string;
  titleUr?: string;
  descriptionEn?: string;
  descriptionUr?: string;
  keywords?: string[];
}): LocalGovtDocCategoryId[] {
  if (file.page.includes('late_entry')) {
    return ['lg-civil'];
  }
  if (file.page.includes('stamps.html?cat=gov')) {
    return ['lg-building', 'lg-admin'];
  }
  const text = [file.page, file.titleEn, file.titleUr, file.descriptionEn, file.descriptionUr, ...(file.keywords || [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  if (/(birth|death|marriage|divorce|crms|پیدائش|وفات|نکاح|طلاق)/.test(text)) return ['lg-civil'];
  if (/(tma|map|building|نقشہ|بلڈنگ)/.test(text)) return ['lg-building'];
  return ['lg-admin'];
}

