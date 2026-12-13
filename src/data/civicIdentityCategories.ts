import type { CivicIdentitySectionId, LegalFormTemplate } from '../types';
import type { RevenueHubFileItem } from './revenueHubCatalog';

export interface CivicIdentitySectionDefinition {
  id: CivicIdentitySectionId;
  groupCode: 'A' | 'B' | 'C' | 'D';
  orderNumber: number;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: 'IdCard' | 'ShieldCheck' | 'Globe2' | 'FolderOpen';
}

/**
 * Category 5 — Identity Card & Passport Documentation (شناختی کارڈ و پاسپورٹ دستاویزات)
 * 3 Core Sections (A. CNIC & NADRA, B. Citizenship & Identity Record, C. Passport & Travel Identity)
 * + 1 Preserved Legacy Section (D) holding non-UC/non-Municipal legacy files safely without deletion
 * or unauthorized modification of other categories.
 */
export const CIVIC_IDENTITY_SECTIONS: CivicIdentitySectionDefinition[] = [
  {
    id: 'civ-nadra-cnic',
    groupCode: 'A',
    orderNumber: 1,
    name: 'CNIC & NADRA',
    name_ur: 'شناختی کارڈ اور NADRA',
    shortName: 'CNIC & NADRA',
    shortName_ur: 'شناختی کارڈ اور NADRA',
    description:
      'CNIC new/renewal/duplicate/modification/correction, Smart CNIC, B-Form/CRC, FRC, CNIC verification, NADRA record correction, cancellation & biometric verification.',
    description_ur:
      'نیا/تجدید/ڈپلیکیٹ/ترمیم/درستگی شناختی کارڈ، اسمارٹ کارڈ، ب فارم/CRC، FRC، تصدیق، نادرا ریکارڈ درستگی، منسوخی اور بائیومیٹرک تصدیق۔',
    icon: 'IdCard',
  },
  {
    id: 'civ-citizenship-identity',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Citizenship & Identity Record',
    name_ur: 'شہریت اور شناختی ریکارڈ',
    shortName: 'Citizenship & Identity',
    shortName_ur: 'شہریت و شناختی ریکارڈ',
    description:
      'Citizenship application & verification, nationality declaration, identity verification affidavit, personal info correction, date of birth & parentage/name correction.',
    description_ur:
      'شہریت درخواست و تصدیق، اقرارِ شہریت، تصدیقِ شناخت حلف نامہ، ذاتی کوائف، تاریخِ پیدائش اور نام/ولدیت درستگی و ڈومیسائل۔',
    icon: 'ShieldCheck',
  },
  {
    id: 'civ-passport-travel',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Passport & Travel Identity',
    name_ur: 'پاسپورٹ اور سفری شناخت',
    shortName: 'Passport & Travel ID',
    shortName_ur: 'پاسپورٹ و سفری شناخت',
    description:
      'New/renewal/urgent/duplicate passport, modification & correction, lost passport report, verification, NOC, collection authorization & passport record details correction.',
    description_ur:
      'نیا، تجدید، ارجنٹ اور ڈپلیکیٹ پاسپورٹ، ترمیم و درستگی، گمشدگی رپٹ، تصدیق، NOC، وصولی اختیار نامہ اور پاسپورٹ ریکارڈ درستگی۔',
    icon: 'Globe2',
  },
  {
    id: 'civ-other-preserved',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Other Preserved Legacy Files',
    name_ur: 'دیگر محفوظ سابقہ فائلیں',
    shortName: 'Preserved Legacy',
    shortName_ur: 'محفوظ سابقہ فائلیں',
    description:
      'Non-UC/non-Municipal legacy files preserved safely without deletion (utilities, police/FIA/departmental applications, translations & general stamps).',
    description_ur:
      'بجلی/گیس، پولیس/ایف آئی اے، ملازمت اور دیگر محفوظ سابقہ فائلیں (بغیر کسی حذف یا دیگر کیٹیگریز میں تبدیلی کے محفوظ)۔',
    icon: 'FolderOpen',
  },
];

export const ALL_CIVIC_IDENTITY_SECTION_IDS: CivicIdentitySectionId[] =
  CIVIC_IDENTITY_SECTIONS.map((s) => s.id);

export const IDENTITY_PASSPORT_AUTHORITIES = {
  nadra: [
    'NADRA Registration Centre (NRC) — نادرا رجسٹریشن سینٹر',
    'Regional Head Office NADRA — ریجنل ہیڈ آفس نادرا',
    'Director General (Operations), NADRA Headquarters Islamabad — ڈائریکٹر جنرل نادرا ہیڈکوارٹرز',
    'NADRA Mega Centre / Executive Centre — نادرا میگا سینٹر / ایگزیکٹو سینٹر',
  ],
  citizenship: [
    'Directorate General of Immigration & Passports (Citizenship Wing), Ministry of Interior — ڈائریکٹوریٹ جنرل امیگریشن اینڈ پاسپورٹس (شہریت ونگ) وزارتِ داخلہ',
    'NADRA Registration Centre (NRC) / Verification Board — نادرا رجسٹریشن سینٹر / ویریفکیشن بورڈ',
    'Deputy Commissioner / Assistant Commissioner (Domicile & Citizenship Verification) — ڈپٹی کمشنر / اسسٹنٹ کمشنر',
    'Oath Commissioner / Notary Public / First Class Magistrate — اوتھ کمشنر / نوٹری پبلک / مجسٹریٹ درجہ اول',
  ],
  passport: [
    'Regional Passport Office (RPO), Directorate General of Immigration & Passports (DGI&P) — ریجنل پاسپورٹ آفس (DGI&P)',
    'Executive Passport Office (EPO), DGI&P Pakistan — ایگزیکٹو پاسپورٹ آفس پاکستان',
    'Directorate General of Immigration & Passports (Headquarters Islamabad) — ڈائریکٹوریٹ جنرل امیگریشن اینڈ پاسپورٹس اسلام آباد',
    'Concerned Government Department / Head of Office (For Passport NOC) — متعلقہ سرکاری محکمہ / سربراہِ دفتر (پاسپورٹ NOC)',
    'SHO Concerned Police Station & Regional Passport Office (For Lost Passport Report) — ایس ایچ او متعلقہ تھانہ و ریجنل پاسپورٹ آفس',
  ],
} as const;

export function classifyCivicTextToSections(text: string): CivicIdentitySectionId[] {
  const hay = text.toLowerCase();
  const matched = new Set<CivicIdentitySectionId>();

  if (
    /(passport|پاسپورٹ|dgi&p|rpo.*passport|travel identity|سفری شناخت|collection authorization)/.test(
      hay
    ) &&
    !/(fia.*cyber|work visa fraud)/.test(hay)
  ) {
    matched.add('civ-passport-travel');
  }

  if (
    /(nadra|cnic|snic|smart cnic|form-b|b-form|\bcrc\b|\bfrc\b|family registration|biometric|marital status|affidavit-c|نادرا|شناختی کارڈ|اسمارٹ کارڈ|ب فارم|ب-فارم|فیملی رجسٹریشن|بائیومیٹرک|ازدواجی حیثیت)/.test(
      hay
    )
  ) {
    matched.add('civ-nadra-cnic');
  }

  if (
    /(citizenship|nationality|identity verification|one and same|same person|name change|name correction|parentage|date of birth|dob correction|personal info|domicile|shahadat|to whom|شہریت|قومیت|تصدیقِ شناخت|یکسانیتِ نام|درستگی نام|ولدیت|تاریخِ پیدائش|تاریخ پیدائش|ڈومیسائل|شہادت نامہ)/.test(
      hay
    )
  ) {
    matched.add('civ-citizenship-identity');
  }

  if (matched.size === 0) {
    matched.add('civ-other-preserved');
  }
  return Array.from(matched);
}

export function getCivicSectionsForTemplate(tpl: LegalFormTemplate): CivicIdentitySectionId[] {
  if (
    Array.isArray(tpl.civic_identity_section_ids) &&
    tpl.civic_identity_section_ids.length > 0
  ) {
    return tpl.civic_identity_section_ids;
  }
  const text = [tpl.id, tpl.title, tpl.title_ur, tpl.description, tpl.description_ur]
    .filter(Boolean)
    .join(' ');
  return classifyCivicTextToSections(text);
}

export function getCivicSectionsForHubFile(file: RevenueHubFileItem): CivicIdentitySectionId[] {
  const text = [
    file.page,
    file.titleEn,
    file.titleUr,
    file.badgeEn,
    file.badgeUr,
    file.descriptionEn,
    file.descriptionUr,
    ...(file.keywords || []),
  ]
    .filter(Boolean)
    .join(' ');
  return classifyCivicTextToSections(text);
}
