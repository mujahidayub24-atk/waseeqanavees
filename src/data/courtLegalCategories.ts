import type {
  CourtLegalDocCategoryDefinition,
  CourtLegalDocCategoryId,
  CourtLegalGroupCode,
  LegalFormTemplate,
} from '../types';

/**
 * 5 Direct Document Sections inside Category 6: Court & Legal Documentation
 * (NO nested subcategories — follows the existing portal category structure).
 */
export const COURT_LEGAL_DOC_CATEGORIES: CourtLegalDocCategoryDefinition[] = [
  {
    id: 'ct-applications',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Court Applications & Petitions',
    name_ur: 'عدالتی درخواستیں و دعویٰ جات',
    shortName: 'Court Petitions',
    shortName_ur: 'عدالتی درخواستیں',
    description:
      'Civil suits (declaration, injunction, recovery, specific performance), stay orders, restoration, transfer, certified copy, summons & decree execution.',
    description_ur:
      'دیوانی دعویٰ جات (استقرارِ حق، حکمِ امتناعی، وصولی رقم، تعمیلِ معاہدہ)، اسٹے آرڈر، بحالی و منتقلی مقدمہ، نقلِ مصدقہ، سمن اور اجراء ڈگری۔',
    icon: 'Gavel',
    accent: 'emerald',
  },
  {
    id: 'ct-affidavits',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Affidavits & Undertakings',
    name_ur: 'بیاناتِ حلفی، مچلکے و ضمانت نامے',
    shortName: 'Affidavits & Bonds',
    shortName_ur: 'بیاناتِ حلفی',
    description:
      'General, supporting, evidence, ownership, possession, no-dispute & NOC affidavits, court/personal undertakings, surety, indemnity & guarantee bonds.',
    description_ur:
      'عمومی و تائیدی بیاناتِ حلفی، شہادت، ملکیت، قبضہ، عدمِ تنازعہ و NOC حلف نامے، عدالتی و ذاتی انڈرٹیکنگ، ضمانت نامہ اور مچلکے۔',
    icon: 'FileCheck2',
    accent: 'amber',
  },
  {
    id: 'ct-notices',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Legal Notices & Replies',
    name_ur: 'قانونی نوٹسز اور جوابات',
    shortName: 'Legal Notices',
    shortName_ur: 'قانونی نوٹسز',
    description:
      'Legal notices, replies, demand & recovery notices, property dispute, rent eviction, cancellation, breach of contract, dues & possession notices.',
    description_ur:
      'قانونی نوٹس، جوابِ نوٹس، ڈیمانڈ و وصولی نوٹس، تنازعہ جائیداد، تخلیہ کرایہ داری، تنسیخ و خلاف ورزی معاہدہ، بقایاجات اور قبضہ نوٹس۔',
    icon: 'MailWarning',
    accent: 'sky',
  },
  {
    id: 'ct-family-civil',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Family & Civil Legal Documents',
    name_ur: 'خاندانی و دیوانی قانونی دستاویزات',
    shortName: 'Family & Civil',
    shortName_ur: 'خاندانی و دیوانی',
    description:
      'Divorce/Talaq notices, reconciliation & family settlements, child custody, maintenance, guardianship, succession heirs affidavits & consent deeds.',
    description_ur:
      'طلاق نامہ نوٹس، صلح نامہ و خاندانی تصفیہ، حضانتِ بچگان، نان نفقہ، سرپرستی (گارڈین شپ)، جانشینی حلف نامہ، تقسیمِ وراثت اور رضامندی معاہدہ۔',
    icon: 'Users',
    accent: 'violet',
  },
  {
    id: 'ct-criminal-general',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Criminal & General Legal Applications',
    name_ur: 'فوجداری، پولیس و عمومی قانونی درخواستیں',
    shortName: 'Criminal & Police',
    shortName_ur: 'فوجداری و پولیس',
    description:
      'Police complaints, applications to SHO, DPO & higher authorities, fraud & threat complaints, lost documents, general legal complaints & authority.',
    description_ur:
      'تھانہ پولیس درخواستیں، درخواست بنام ایس ایچ او، ڈی پی او و اعلیٰ افسران، فراڈ و دھمکی شکایات، گمشدگی دستاویزات، قانونی شکایت و وکالت اختیار نامہ۔',
    icon: 'ShieldAlert',
    accent: 'rose',
  },
];

export const ALL_COURT_LEGAL_CATEGORY_IDS: CourtLegalDocCategoryId[] =
  COURT_LEGAL_DOC_CATEGORIES.map((c) => c.id);

export const COURT_LEGAL_AGREEMENT_GROUPS: Record<
  CourtLegalGroupCode,
  { code: CourtLegalGroupCode; name: string; name_ur: string; categoryId: CourtLegalDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Court Applications & Petitions',
    name_ur: 'عدالتی درخواستیں و دعویٰ جات',
    categoryId: 'ct-applications',
  },
  B: {
    code: 'B',
    name: 'Affidavits & Undertakings',
    name_ur: 'بیاناتِ حلفی و ضمانت نامے',
    categoryId: 'ct-affidavits',
  },
  C: {
    code: 'C',
    name: 'Legal Notices & Replies',
    name_ur: 'قانونی نوٹسز اور جوابات',
    categoryId: 'ct-notices',
  },
  D: {
    code: 'D',
    name: 'Family & Civil Legal Documents',
    name_ur: 'خاندانی و دیوانی قانونی دستاویزات',
    categoryId: 'ct-family-civil',
  },
  E: {
    code: 'E',
    name: 'Criminal & General Legal Applications',
    name_ur: 'فوجداری، پولیس و عمومی درخواستیں',
    categoryId: 'ct-criminal-general',
  },
};

export function getTemplateCourtLegalCategoryIds(
  template: LegalFormTemplate
): CourtLegalDocCategoryId[] {
  if (
    Array.isArray(template.court_legal_category_ids) &&
    template.court_legal_category_ids.length > 0
  ) {
    return template.court_legal_category_ids;
  }
  const belongsToCourts =
    template.category_id === 'cat-courts' ||
    (Array.isArray(template.additional_category_ids) &&
      template.additional_category_ids.includes('cat-courts'));
  if (!belongsToCourts) return [];

  const hay = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();
  const inferred = new Set<CourtLegalDocCategoryId>();

  if (/(legal notice|demand notice|eviction notice|shufa|reply to legal notice|قانونی نوٹس|نوٹس|جواب نوٹس)/.test(hay)) {
    inferred.add('ct-notices');
  }
  if (/(affidavit|undertaking|surety|indemnity|guarantee bond|بیان حلفی|بیانِ حلفی|حلف نامہ|ضمانت نامہ|مچلکہ|انڈرٹیکنگ)/.test(hay)) {
    inferred.add('ct-affidavits');
  }
  if (/(divorce|talaq|khula|reconciliation|family|custody|maintenance|guardian|succession|inheritance|heirs|consent|طلاق|خلع|خاندانی|حضانت|نان نفقہ|سرپرست|وارثان|وراثت|صلح)/.test(hay)) {
    inferred.add('ct-family-civil');
  }
  if (/(police|sho|dpo|fir|22-a|249-a|265-k|426|bail|497|498|491|superdari|criminal|fraud|threat|lost document|vakalatnama|wakalatnama|representation|پولیس|تھانہ|فوجداری|ضمانت|سپردداری|وکالت نامہ|فراڈ|دھمکی)/.test(hay)) {
    inferred.add('ct-criminal-general');
  }
  if (/(suit|plaint|injunction|stay|declaration|recovery|specific performance|restoration|transfer|certified copy|naqal|summons|execution|decree|writ|appeal|revision|written statement|civil|دعویٰ|درخواست|اسٹے|امتناعی|بحالی|نقل مصدقہ|اپیل|رٹ|اجراء)/.test(hay)) {
    inferred.add('ct-applications');
  }

  if (inferred.size === 0) {
    inferred.add('ct-applications');
  }
  return Array.from(inferred);
}
