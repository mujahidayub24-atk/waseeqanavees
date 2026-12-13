import type {
  LegalFormTemplate,
  OverseasDocCategoryDefinition,
  OverseasDocCategoryId,
  OverseasGroupCode,
} from '../types';

/**
 * 6 Direct Document Sections inside Category 9: Overseas & Immigration Documentation
 * (NO nested subcategories — follows the existing portal category structure).
 */
export const OVERSEAS_DOC_CATEGORIES: OverseasDocCategoryDefinition[] = [
  {
    id: 'ov-visa-immigration',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Visa & Immigration Applications',
    name_ur: 'ویزا اور امیگریشن درخواستیں',
    shortName: 'Visa & Immigration',
    shortName_ur: 'ویزا و امیگریشن',
    description:
      'Visa cover letters, sponsorship & invitation letters, employment/visit/family/student visa letters, extensions, appeals & immigration explanations.',
    description_ur:
      'ویزا کور لیٹر، اسپانسرشپ و دعوت نامہ، ورک/وزٹ/فیملی/اسٹوڈنٹ ویزا درخواستیں، ویزا توسیع، اپیل اور امیگریشن وضاحتی خطوط۔',
    icon: 'Globe2',
    accent: 'emerald',
  },
  {
    id: 'ov-employment',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Overseas Employment Documents',
    name_ur: 'بیرونِ ملک ملازمت کی دستاویزات',
    shortName: 'Overseas Jobs',
    shortName_ur: 'بیرونِ ملک ملازمت',
    description:
      'Overseas employment & recruitment agreements, job offer acceptance, contracts, verification/salary/experience certificates, employer NOC & resignation.',
    description_ur:
      'بیرونِ ملک ملازمت و بھرتی معاہدے، جاب آفر قبولیت، کنٹریکٹ، ملازمت و تنخواہ/تجربہ سرٹیفکیٹس، ایمپلائر NOC اور استعفیٰ نامہ۔',
    icon: 'Briefcase',
    accent: 'amber',
  },
  {
    id: 'ov-sponsorship',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Sponsorship & Guarantee Documents',
    name_ur: 'اسپانسرشپ اور مالی ضمانت دستاویزات',
    shortName: 'Sponsorship',
    shortName_ur: 'اسپانسرشپ و گارنٹی',
    description:
      'Financial sponsorship affidavits, sponsor undertakings, accommodation sponsorship, financial support, travel expense, student & family sponsorship.',
    description_ur:
      'مالی اسپانسرشپ حلف نامہ، اسپانسر انڈرٹیکنگ، رہائشی و سفری اخراجات کی ضمانت، تعلیمی و خاندانی مالی معاونت کے خطوط۔',
    icon: 'Landmark',
    accent: 'sky',
  },
  {
    id: 'ov-travel-declarations',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Travel & Overseas Declarations',
    name_ur: 'سفر، پاسپورٹ اور بیرونِ ملک اعلانات',
    shortName: 'Travel & Passport',
    shortName_ur: 'سفر و پاسپورٹ',
    description:
      'Travel & minor parental consent letters, travel/medical authorizations, lost passport affidavits, passport renewal, overseas address & return undertakings.',
    description_ur:
      'سفر و نابالغ بچوں کا اجازت نامہ، میڈیکل اتھارٹی، گمشدگی پاسپورٹ حلف نامہ، تجدیدِ پاسپورٹ، بیرونِ ملک پتہ اور واپسی کا عہد نامہ۔',
    icon: 'Plane',
    accent: 'violet',
  },
  {
    id: 'ov-property-poa',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Overseas Property & Power of Attorney',
    name_ur: 'اوورسیز پراپرٹی و مختار نامے (سفارتخانہ / MOFA)',
    shortName: 'Overseas POA',
    shortName_ur: 'اوورسیز مختار نامہ',
    description:
      'Overseas Pakistani general & special POAs, property management, sale/purchase authorizations, family authorization & embassy/MOFA attestation requests.',
    description_ur:
      'اوورسیز پاکستانی مختار نامہ عام و خاص، جائیداد کی نگرانی، خرید و فروخت اختیار نامے، خاندانی اختیار اور سفارتخانہ/MOFA تصدیق درخواستیں۔',
    icon: 'FileSignature',
    accent: 'emerald',
  },
  {
    id: 'ov-personal-family',
    groupCode: 'F',
    orderNumber: 6,
    name: 'Overseas Personal & Family Documents',
    name_ur: 'ذاتی، خاندانی و ترجمہ دستاویزات (برائے امیگریشن)',
    shortName: 'Personal & Family',
    shortName_ur: 'ذاتی و خاندانی',
    description:
      'Marriage/birth translation & FRC requests, name/DOB correction affidavits, relationship/unmarried/single status affidavits & overseas residence declarations.',
    description_ur:
      'نکاح و پیدائش سرٹیفکیٹ ترجمہ و FRC درخواستیں، نام و تاریخِ پیدائش درستگی، رشتہ، غیر شادی شدہ/سنگل اسٹیٹس اور بیرونِ ملک رہائش اعلانات۔',
    icon: 'Users',
    accent: 'rose',
  },
];

export const ALL_OVERSEAS_CATEGORY_IDS: OverseasDocCategoryId[] =
  OVERSEAS_DOC_CATEGORIES.map((c) => c.id);

export const OVERSEAS_AGREEMENT_GROUPS: Record<
  OverseasGroupCode,
  { code: OverseasGroupCode; name: string; name_ur: string; categoryId: OverseasDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Visa & Immigration Applications',
    name_ur: 'ویزا اور امیگریشن درخواستیں',
    categoryId: 'ov-visa-immigration',
  },
  B: {
    code: 'B',
    name: 'Overseas Employment Documents',
    name_ur: 'بیرونِ ملک ملازمت کی دستاویزات',
    categoryId: 'ov-employment',
  },
  C: {
    code: 'C',
    name: 'Sponsorship & Guarantee Documents',
    name_ur: 'اسپانسرشپ اور ضمانت نامے',
    categoryId: 'ov-sponsorship',
  },
  D: {
    code: 'D',
    name: 'Travel & Overseas Declarations',
    name_ur: 'سفر اور بیرونِ ملک اعلانات',
    categoryId: 'ov-travel-declarations',
  },
  E: {
    code: 'E',
    name: 'Overseas Property & Power of Attorney',
    name_ur: 'اوورسیز پراپرٹی و مختار نامے',
    categoryId: 'ov-property-poa',
  },
  F: {
    code: 'F',
    name: 'Overseas Personal & Family Documents',
    name_ur: 'ذاتی و خاندانی دستاویزات',
    categoryId: 'ov-personal-family',
  },
};

export function getTemplateOverseasCategoryIds(
  template: LegalFormTemplate
): OverseasDocCategoryId[] {
  if (
    Array.isArray(template.overseas_category_ids) &&
    template.overseas_category_ids.length > 0
  ) {
    return template.overseas_category_ids;
  }
  const belongsToOverseas =
    template.category_id === 'cat-overseas' ||
    (Array.isArray(template.additional_category_ids) &&
      template.additional_category_ids.includes('cat-overseas'));
  if (!belongsToOverseas) return [];

  const hay = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();
  const inferred = new Set<OverseasDocCategoryId>();

  if (/(power of attorney|\bpoa\b|mukhtar|مختار نامہ|property sale|property purchase|property management|attestation|mofa|embassy attestation)/.test(hay)) {
    inferred.add('ov-property-poa');
  }
  if (/(sponsor|financial support|accommodation|travel expense|guarantee|اسپانسر|کفالت|مالی معاونت)/.test(hay)) {
    inferred.add('ov-sponsorship');
  }
  if (/(employment|job offer|recruitment|oep|salary certificate|experience certificate|employer noc|resignation|termination|ملازمت|تنخواہ|تجربہ|استعفیٰ)/.test(hay)) {
    inferred.add('ov-employment');
  }
  if (/(travel consent|parental consent|minor travel|travel authorization|medical authorization|passport|return travel|purpose of travel|overseas address|پاسپورٹ|سفر)/.test(hay)) {
    inferred.add('ov-travel-declarations');
  }
  if (/(marriage|birth|frc|family registration|one and same|name correction|dob|date of birth|relationship|unmarried|single status|residence declaration|police character|family-c|ترجمہ|نکاح|پیدائش|غیر شادی شدہ)/.test(hay)) {
    inferred.add('ov-personal-family');
  }
  if (/(visa|immigration|invitation letter|cover letter|appeal|extension|ویزا|امیگریشن|دعوت نامہ)/.test(hay)) {
    inferred.add('ov-visa-immigration');
  }

  if (inferred.size === 0) {
    inferred.add('ov-visa-immigration');
  }
  return Array.from(inferred);
}
