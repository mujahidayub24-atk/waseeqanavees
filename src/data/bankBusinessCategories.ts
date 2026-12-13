import type {
  BankBusinessDocCategoryDefinition,
  BankBusinessDocCategoryId,
  BankBusinessGroupCode,
  LegalFormTemplate,
} from '../types';

/**
 * 5 Direct Document Sections inside Category 8: Banking & Business Documentation
 * (NO nested subcategories — follows the Property Documentation Category structure).
 * One document can belong to one or multiple sections.
 */
export const BANK_BUSINESS_DOC_CATEGORIES: BankBusinessDocCategoryDefinition[] = [
  {
    id: 'bb-banking',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Banking Documents',
    name_ur: 'بینکنگ دستاویزات و درخواستیں',
    shortName: 'Banking',
    shortName_ur: 'بینکنگ',
    description:
      'Bank account applications, operating/joint mandates, cheque undertakings, loans, guarantees, debt acknowledgments, and NOC requests.',
    description_ur:
      'بینک اکاؤنٹ درخواستیں، مشترکہ و آپریٹنگ معاہدے، چیک انڈرٹیکنگ، قرض معاہدے، گارنٹی اور بینک NOC درخواستیں۔',
    icon: 'Landmark',
    accent: 'emerald',
  },
  {
    id: 'bb-business',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Business Agreements',
    name_ur: 'کاروباری معاہدے و شراکت داری',
    shortName: 'Business',
    shortName_ur: 'کاروباری معاہدے',
    description:
      'Partnership, investment, joint venture, shareholding, profit/loss sharing, business sale, franchise, agency, supply, NDA, and settlements.',
    description_ur:
      'شراکت داری، سرمایہ کاری، جوائنٹ وینچر، نفع و نقصان، کاروبار خرید و فروخت، فرنچائز، ایجنسی، سپلائی، رازداری (NDA) اور تصفیہ معاہدے۔',
    icon: 'Briefcase',
    accent: 'amber',
  },
  {
    id: 'bb-commercial-premises',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Shop, Office & Commercial',
    name_ur: 'دکان، دفتر اور کمرشل کاروبار',
    shortName: 'Shop & Office',
    shortName_ur: 'دکان و دفتر',
    description:
      'Shop/office rent and lease, commercial sale, shop partnership/investment, goodwill/pagri sale, assets, furniture, and inventory sales.',
    description_ur:
      'دکان و دفتر کرایہ و لیز، کمرشل خرید و فروخت، دکان شراکت، پگڑی / گڈول، کاروباری اثاثہ جات، فرنیچر اور اسٹاک کی فروخت۔',
    icon: 'Building2',
    accent: 'sky',
  },
  {
    id: 'bb-money-payments',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Money, Payment & Transactions',
    name_ur: 'رقوم، ادائیگیاں اور مالی لین دین',
    shortName: 'Payments',
    shortName_ur: 'مالی لین دین',
    description:
      'Cash/advance/security/investment receipts, installment plans, lending/borrowing, debt settlements, refunds, profit & commission payouts.',
    description_ur:
      'نقد، پیشگی، سیکیورٹی و سرمایہ کاری رسیدیں، اقساطی ادائیگیاں، قرض لین دین، تصفیہ، واپسی رقم، منافع و کمیشن معاہدے۔',
    icon: 'Banknote',
    accent: 'violet',
  },
  {
    id: 'bb-affidavits',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Business Affidavits & Declarations',
    name_ur: 'کاروباری بیاناتِ حلفی و اعلانات',
    shortName: 'Affidavits',
    shortName_ur: 'بیاناتِ حلفی',
    description:
      'Business ownership, partnership, income, investment, address, no-dispute, financial responsibility, loan repayment, no-dues, and NOC affidavits.',
    description_ur:
      'ملکیتِ کاروبار، شراکت، آمدن، سرمایہ کاری، پتہ، عدمِ تنازعہ، مالی ذمہ داری، واپسی قرض، عدمِ واجبات اور NOC بیاناتِ حلفی۔',
    icon: 'ShieldCheck',
    accent: 'rose',
  },
];

export const ALL_BANK_BUSINESS_CATEGORY_IDS: BankBusinessDocCategoryId[] =
  BANK_BUSINESS_DOC_CATEGORIES.map((c) => c.id);

export const BANK_BUSINESS_AGREEMENT_GROUPS: Record<
  BankBusinessGroupCode,
  { code: BankBusinessGroupCode; name: string; name_ur: string; categoryId: BankBusinessDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Banking Documents',
    name_ur: 'بینکنگ دستاویزات',
    categoryId: 'bb-banking',
  },
  B: {
    code: 'B',
    name: 'Business Agreements',
    name_ur: 'کاروباری معاہدے',
    categoryId: 'bb-business',
  },
  C: {
    code: 'C',
    name: 'Shop, Office & Commercial Business',
    name_ur: 'دکان، دفتر اور کمرشل دستاویزات',
    categoryId: 'bb-commercial-premises',
  },
  D: {
    code: 'D',
    name: 'Money, Payment & Transactions',
    name_ur: 'مالی لین دین و ادائیگیاں',
    categoryId: 'bb-money-payments',
  },
  E: {
    code: 'E',
    name: 'Business Affidavits & Declarations',
    name_ur: 'کاروباری بیاناتِ حلفی و اعلانات',
    categoryId: 'bb-affidavits',
  },
};

/**
 * Resolves which of the 5 Banking & Business sections a Category 8 template belongs to.
 * Supports explicit multi-section assignment (`bank_business_category_ids`) and gracefully
 * classifies pre-existing Category 8 templates without modifying or deleting them.
 */
export function getTemplateBankBusinessCategoryIds(
  template: LegalFormTemplate
): BankBusinessDocCategoryId[] {
  if (
    Array.isArray(template.bank_business_category_ids) &&
    template.bank_business_category_ids.length > 0
  ) {
    return template.bank_business_category_ids;
  }
  if (template.category_id !== 'cat-bank-business') return [];

  const hay = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();
  const inferred = new Set<BankBusinessDocCategoryId>();

  if (/(affidavit|declaration|حلف|بیان حلفی|اعلان|undertaking|اقرار نامہ حلفی)/.test(hay)) {
    inferred.add('bb-affidavits');
  }
  if (/(bank|cheque|loan|noc|guarantee|signatory|statement|iban|sbp|489-f|order 37|بینک|چیک|قرض|ضمانت|اکاؤنٹ|این او سی)/.test(hay)) {
    inferred.add('bb-banking');
  }
  if (/(shop|office|premises|goodwill|pagri|inventory|furniture|دکان|دفتر|پگڑی|گڈول|کمرشل|فرنیچر|اسٹاک)/.test(hay)) {
    inferred.add('bb-commercial-premises');
  }
  if (/(receipt|payment|cash|advance|installment|refund|lending|borrowing|debt|commission|khata|pronote|رسید|ادائیگی|نقد|اقساط|واپسی|کھاتہ|پرونوٹ|کمیشن)/.test(hay)) {
    inferred.add('bb-money-payments');
  }
  if (/(partnership|investment|joint venture|franchise|agency|supply|vendor|service|nda|confidential|consultancy|dissolution|شراکت|سرمایہ|فرنچائز|ایجنسی|سپلائی|رازداری|کاروبار)/.test(hay)) {
    inferred.add('bb-business');
  }

  if (inferred.size === 0) {
    inferred.add('bb-business');
  }
  return Array.from(inferred);
}
