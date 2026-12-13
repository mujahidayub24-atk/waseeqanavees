import type {
  LegalFormTemplate,
  RevenueDeptDocCategoryDefinition,
  RevenueDeptDocCategoryId,
  RevenueDeptGroupCode,
} from '../types';
import type { RevenueHubFileItem } from './revenueHubCatalog';

/**
 * 8 Direct Document Sections inside Category 3: Revenue Department & Land Administration
 * (3. محکمہ مال و ریونیو امور — Zero Subcategories)
 */
export const REVENUE_DEPT_DOC_CATEGORIES: RevenueDeptDocCategoryDefinition[] = [
  {
    id: 'rev-patwari',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Patwari & Land Record',
    name_ur: 'پٹواری و اراضی ریکارڈ',
    shortName: 'Patwari & Record',
    shortName_ur: 'پٹواری و ریکارڈ',
    description:
      'Fard-e-Malkiat, Jamabandi, Khasra Girdawari, mutation copies, land record corrections, Patwari reports & complaints.',
    description_ur:
      'فردِ ملکیت، جمعبندی، خسرہ گرداوری، انتقال نقول، ریکارڈ اراضی کی درستگی، پٹواری رپورٹ اور شکایات۔',
    icon: 'FileText',
    accent: 'emerald',
  },
  {
    id: 'rev-girdawar',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Girdawar / Kanungo',
    name_ur: 'گرداور و قانونگو امور',
    shortName: 'Girdawar / Kanungo',
    shortName_ur: 'گرداور / قانونگو',
    description:
      'Supervisory verification of Patwari record, Khasra Girdawari inspection, mutation verification, field measurement & site inspection.',
    description_ur:
      'پٹواری ریکارڈ کی تصدیق، خسرہ گرداوری معائنہ، انتقالات کی پڑتال، پیمائش تصدیق اور فیلڈ انسپیکشن۔',
    icon: 'ClipboardCheck',
    accent: 'teal',
  },
  {
    id: 'rev-tehsildar',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Tehsildar & Naib Tehsildar',
    name_ur: 'تحصیلدار و نائب تحصیلدار',
    shortName: 'Tehsildar / NT',
    shortName_ur: 'تحصیلدار / نائب تحصیلدار',
    description:
      'Mutation sanction, inheritance & correction of mutation, partition, demarcation, notice replies & illegal possession proceedings.',
    description_ur:
      'منظوری انتقال، وراثتی انتقال، درستگی انتقال، تقسیم و حدبراری، سماعت، نوٹس جواب اور ناجائز قبضہ کارروائی۔',
    icon: 'Landmark',
    accent: 'sky',
  },
  {
    id: 'rev-ac',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Assistant Commissioner (AC)',
    name_ur: 'اسسٹنٹ کمشنر (AC) امور',
    shortName: 'Assistant Commissioner',
    shortName_ur: 'اسسٹنٹ کمشنر (AC)',
    description:
      'All AC office applications, complaints against Patwari/Girdawar/Tehsildar, inquiries, state land encroachment, review, appeals where maintainable & notice replies.',
    description_ur:
      'اسسٹنٹ کمشنر کے دفتر کی تمام درخواستیں، پٹواری/گرداور/تحصیلدار کی شکایات، انکوائری، سرکاری اراضی تجاوزات، ریویو، قابلِ سماعت اپیلیں اور نوٹس جوابات۔',
    icon: 'ShieldCheck',
    accent: 'indigo',
  },
  {
    id: 'rev-partition',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Land Partition & Demarcation',
    name_ur: 'تقسیمِ اراضی و حدبراری',
    shortName: 'Partition & Demarcation',
    shortName_ur: 'تقسیم و حدبراری',
    description:
      'Partition of joint & agricultural land, separate Khewat/Khata, demarcation, boundary identification, re-demarcation & partition objections.',
    description_ur:
      'مشترکہ و زرعی اراضی کی تقسیم، علیحدہ کھیوٹ و کھاتہ، حدبراری، پیمائش، دوبارہ نشان دہی اور اعتراضاتِ تقسیم۔',
    icon: 'Compass',
    accent: 'amber',
  },
  {
    id: 'rev-maps',
    groupCode: 'F',
    orderNumber: 6,
    name: 'Revenue Maps & Survey',
    name_ur: 'ریونیو نقشہ جات و سروے',
    shortName: 'Maps & Survey',
    shortName_ur: 'نقشہ جات و سروے',
    description:
      'Shajra Nasab, Aks Shajra, Tatima Shajra, Musavi, Field Book, Khasra map, measurement & area sheets, survey & map correction.',
    description_ur:
      'شجرہ نسب، عکس شجرہ، تتمہ شجرہ، مساوی، فیلڈ بک، خسرہ نقشہ، پیمائش و رقبہ شیٹ، سروے رپورٹ اور درستگی نقشہ۔',
    icon: 'Map',
    accent: 'violet',
  },
  {
    id: 'rev-courts',
    groupCode: 'G',
    orderNumber: 7,
    name: 'Revenue Courts & Appeals',
    name_ur: 'ریونیو عدالتیں و اپیلیں',
    shortName: 'Revenue Appeals',
    shortName_ur: 'ریونیو عدالتیں و اپیلیں',
    description:
      'Revenue appeal, review, revision, stay (where maintainable), restoration, transfer, implementation of orders, affidavits & undertakings.',
    description_ur:
      'ریونیو اپیل، نظرِ ثانی (ریویو)، نگرانی (ریویژن)، حکمِ امتناعی، بحالی و منتقلی مقدمہ، عملدرآمد حکم اور بیاناتِ حلفی۔',
    icon: 'Scale',
    accent: 'rose',
  },
  {
    id: 'rev-other',
    groupCode: 'H',
    orderNumber: 8,
    name: 'Other & Provincial Revenue',
    name_ur: 'دیگر و صوبائی محکمہ مال امور',
    shortName: 'Other & Provincial',
    shortName_ur: 'دیگر و صوبائی ریونیو',
    description:
      'State land records, land revenue payment/clearance, assessment correction, demand notice reply & province-specific (Punjab/Sindh/KP/Balochistan/ICT) revenue filings.',
    description_ur:
      'سرکاری اراضی ریکارڈ، مالیہ ادائیگی و کلیئرنس، درستگی تخمینہ، ڈیمانڈ نوٹس جواب اور صوبہ وار (پنجاب، سندھ، کے پی، بلوچستان، اسلام آباد) ریونیو درخواستیں۔',
    icon: 'FolderOpen',
    accent: 'slate',
  },
];

export const ALL_REVENUE_DEPT_CATEGORY_IDS: RevenueDeptDocCategoryId[] =
  REVENUE_DEPT_DOC_CATEGORIES.map((c) => c.id);

export const REVENUE_DEPT_GROUPS: Record<
  RevenueDeptGroupCode,
  { code: RevenueDeptGroupCode; name: string; name_ur: string; categoryId: RevenueDeptDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Patwari & Land Record Documents',
    name_ur: 'پٹواری و اراضی ریکارڈ دستاویزات',
    categoryId: 'rev-patwari',
  },
  B: {
    code: 'B',
    name: 'Girdawar / Kanungo Documents',
    name_ur: 'گرداور و قانونگو دستاویزات',
    categoryId: 'rev-girdawar',
  },
  C: {
    code: 'C',
    name: 'Tehsildar & Naib Tehsildar Documents',
    name_ur: 'تحصیلدار و نائب تحصیلدار دستاویزات',
    categoryId: 'rev-tehsildar',
  },
  D: {
    code: 'D',
    name: 'Assistant Commissioner (AC) Documents',
    name_ur: 'اسسٹنٹ کمشنر (AC) دستاویزات',
    categoryId: 'rev-ac',
  },
  E: {
    code: 'E',
    name: 'Land Partition & Demarcation',
    name_ur: 'تقسیمِ اراضی و حدبراری',
    categoryId: 'rev-partition',
  },
  F: {
    code: 'F',
    name: 'Revenue Maps & Survey Documents',
    name_ur: 'ریونیو نقشہ جات و سروے دستاویزات',
    categoryId: 'rev-maps',
  },
  G: {
    code: 'G',
    name: 'Revenue Courts, Appeals & Proceedings',
    name_ur: 'ریونیو عدالتیں، اپیلیں و کارروائی',
    categoryId: 'rev-courts',
  },
  H: {
    code: 'H',
    name: 'Other & Province-Specific Revenue Documents',
    name_ur: 'دیگر و صوبہ وار محکمہ مال دستاویزات',
    categoryId: 'rev-other',
  },
};

export const PAKISTAN_REVENUE_PROVINCES: string[] = [
  'Punjab (پنجاب — Punjab Land Revenue Act & PLRA / Arazi Record Center)',
  'Sindh (سندھ — Sindh Land Revenue Act — Tapedar / Mukhtiarkar / AC / DC)',
  'Khyber Pakhtunkhwa (خیبر پختونخوا — KP Land Revenue Act — Patwari / Tehsildar / AC / DC)',
  'Balochistan (بلوچستان — Balochistan Land Revenue Act — Patwari / Tehsildar / AC / DC)',
  'Islamabad Capital Territory (وفاقی دارالحکومت اسلام آباد — ICT Revenue Administration)',
];

/**
 * Maps any Category 3 (`cat-patwar`) template — both new 126 built-in Revenue Department templates
 * and the 6 preserved existing templates — into its matching Category 3 section(s).
 */
export function getTemplateRevenueDeptCategoryIds(
  template: LegalFormTemplate
): RevenueDeptDocCategoryId[] {
  if (
    Array.isArray(template.revenue_dept_category_ids) &&
    template.revenue_dept_category_ids.length > 0
  ) {
    return template.revenue_dept_category_ids;
  }

  const haystack = `${template.id} ${template.title} ${template.title_ur} ${template.description}`.toLowerCase();

  if (/assistant commissioner|\bac\b|اسسٹنٹ کمشنر|encroachment|تجاوزات/.test(haystack)) {
    return ['rev-ac'];
  }
  if (/appeal|review|revision|stay|restoration|transfer of case|اپیل|نظرِ ثانی|نگرانی|ریونیو عدالت/.test(haystack)) {
    return ['rev-courts'];
  }
  if (/partition|taqseem|demarcation|nishandehi|boundary|khewat|تقسیم|حدبراری|نشان دہی|مشترکہ راستہ/.test(haystack)) {
    return ['rev-partition'];
  }
  if (/shajra|musavi|field book|khasra map|survey|measurement|شجرہ|مساوی|فیلڈ بک|نقشہ|سروے/.test(haystack)) {
    return ['rev-maps'];
  }
  if (/girdawar|kanungo|گرداور|قانونگو/.test(haystack)) {
    return ['rev-girdawar'];
  }
  if (/tehsildar|naib tehsildar|mukhtiarkar|تحصیلدار|نائب تحصیلدار|مختیارکار/.test(haystack)) {
    return ['rev-tehsildar'];
  }
  if (/patwari|tapedar|fard|jamabandi|khasra girdawari|mutation|intiqal|پٹواری|فرد|جمعبندی|گرداوری|انتقال/.test(haystack)) {
    return ['rev-patwari'];
  }
  // Preserved legacy land deeds (agri lease, tabadla, rahn, fakk-ul-rahn, construction) appear cleanly under Other Revenue Dept Docs
  return ['rev-other'];
}

/**
 * Maps the 13 preserved existing Category 3 Revenue Hub interactive files into matching sections (A–H)
 * so every single existing file remains visible when filtering by section or viewing All Documents.
 */
export function getHubFileRevenueDeptCategoryIds(
  file: RevenueHubFileItem
): RevenueDeptDocCategoryId[] {
  const page = (file.page || '').toLowerCase();
  if (page.includes('ilif.html') || page.includes('be.html')) {
    return ['rev-maps', 'rev-partition'];
  }
  if (page.includes('taqseem.html') || page.includes('nishandehi')) {
    return ['rev-partition'];
  }
  if (page.includes('fardbadar') || page.includes('girdawari') || page.includes('arccnic')) {
    return ['rev-patwari'];
  }
  if (page.includes('section175')) {
    return ['rev-ac', 'rev-tehsildar'];
  }
  if (page.includes('intiqal')) {
    return ['rev-tehsildar', 'rev-patwari'];
  }
  return ['rev-other'];
}
