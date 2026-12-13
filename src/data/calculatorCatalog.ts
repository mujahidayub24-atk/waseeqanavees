import type { RevenueHubFileItem } from './revenueHubCatalog';

export type CalculatorGroupId =
  | 'calc-tax-fees'
  | 'calc-area-survey'
  | 'calc-inheritance-shares';

export interface CalculatorGroupDefinition {
  id: CalculatorGroupId;
  orderNumber: number;
  name: string;
  name_ur: string;
  description: string;
  description_ur: string;
}

/**
 * Extensible plugin descriptor for future calculators in Category 7
 * ("Tax, Fee, Area & Legal Calculators") without altering existing 6 tools.
 */
export interface FutureCalculatorSlotDefinition {
  key: string;
  groupId: CalculatorGroupId;
  titleEn: string;
  titleUr: string;
  enabled: false;
}

export const CALCULATOR_GROUPS: CalculatorGroupDefinition[] = [
  {
    id: 'calc-tax-fees',
    orderNumber: 1,
    name: 'Tax, Stamp Duty & Legal Fees',
    name_ur: 'ٹیکس، اسٹامپ ڈیوٹی و قانونی فیس',
    description: 'Registry tax, Stamp Duty, TMA, FBR 236K/236C & PLRA fee calculators',
    description_ur: 'رجسٹری ٹیکس، اسٹامپ ڈیوٹی، ٹی ایم اے، ایف بی آر 236K/236C اور PLRA فیس کیلکولیٹرز',
  },
  {
    id: 'calc-area-survey',
    orderNumber: 2,
    name: 'Land Area & CAD Survey',
    name_ur: 'رقبہ تبدیلی و سروے پیمائش',
    description: 'Kanal/Marla/Sq.Ft converter, plot measurement, GPS & AutoCAD DXF survey calculators',
    description_ur: 'کنال، مرلہ، مربع فٹ کنورٹر، پلاٹ پیمائش، جی پی ایس اور آٹوکیڈ سروے کیلکولیٹرز',
  },
  {
    id: 'calc-inheritance-shares',
    orderNumber: 3,
    name: 'Inheritance & Khata Shares',
    name_ur: 'شرعی وراثت و کھاتہ حصص',
    description: 'Khata/Jamabandi co-sharer division and Hanafi Sharia inheritance share calculators',
    description_ur: 'کھاتہ و جمع بندی حصص تقسیم اور شرعی وراثت کیلکولیٹرز',
  },
];

/**
 * Reserved extension slots for adding future legal/financial calculators to Category 7
 * (kept disabled until explicitly requested by Admin/User).
 */
export const FUTURE_CALCULATOR_EXTENSION_SLOTS: FutureCalculatorSlotDefinition[] = [
  {
    key: 'court-fee-calculator',
    groupId: 'calc-tax-fees',
    titleEn: 'Court Fee & Suit Valuation Calculator',
    titleUr: 'کورٹ فیس و مالیتِ دعویٰ کیلکولیٹر',
    enabled: false,
  },
  {
    key: 'loan-installment-calculator',
    groupId: 'calc-tax-fees',
    titleEn: 'Loan & Installment Schedule Calculator',
    titleUr: 'قرض و اقساط شیڈول کیلکولیٹر',
    enabled: false,
  },
  {
    key: 'property-capital-gain-calculator',
    groupId: 'calc-tax-fees',
    titleEn: 'Property Valuation & Capital Gain Tax Calculator',
    titleUr: 'پراپرٹی ویلیوایشن و کیپیٹل گین ٹیکس کیلکولیٹر',
    enabled: false,
  },
  {
    key: 'partnership-profit-share-calculator',
    groupId: 'calc-inheritance-shares',
    titleEn: 'Business Profit & Loss Share Calculator',
    titleUr: 'کاروباری نفع و نقصان حصہ کیلکولیٹر',
    enabled: false,
  },
];

export function getCalculatorGroupForHubFile(file: RevenueHubFileItem): CalculatorGroupId {
  const hay = `${file.page} ${file.titleEn} ${file.titleUr}`.toLowerCase();
  if (/(area|survey|marla|kanal|رقبہ|سروے)/.test(hay)) {
    return 'calc-area-survey';
  }
  if (/(share|sharia|wirasat|کھاتہ|وراثت|شرعی)/.test(hay)) {
    return 'calc-inheritance-shares';
  }
  return 'calc-tax-fees';
}
