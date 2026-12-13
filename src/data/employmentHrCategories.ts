import type {
  EmploymentHrDocCategoryDefinition,
  EmploymentHrDocCategoryId,
  EmploymentHrGroupCode,
  LegalFormTemplate,
} from '../types';

/**
 * 6 Direct Document Sections inside Category 12: Employment, Labour & HR Documentation
 * (12. ملازمت، لیبر و HR دستاویزات — Zero Subcategories)
 */
export const EMPLOYMENT_HR_DOC_CATEGORIES: EmploymentHrDocCategoryDefinition[] = [
  {
    id: 'emp-agreements',
    groupCode: 'A',
    orderNumber: 1,
    name: 'Employment Agreements',
    name_ur: 'ملازمت کے معاہدے',
    shortName: 'Employment Contracts',
    shortName_ur: 'ملازمت کے معاہدے',
    description:
      'Permanent, temporary, probation, part-time, full-time, fixed-term, work-from-home, contractor, consultant, internship, confidentiality & NDA agreements.',
    description_ur:
      'مستقل، عارضی، پروبیشن، پارٹ ٹائم، فل ٹائم، مقررہ مدت، ورک فرام ہوم، کنٹریکٹر، کنسلٹنٹ، انٹرن شپ، رازداری اور NDA معاہدے۔',
    icon: 'FileSignature',
    accent: 'emerald',
  },
  {
    id: 'emp-appointment',
    groupCode: 'B',
    orderNumber: 2,
    name: 'Appointment & Service Documents',
    name_ur: 'تقرری اور سروس دستاویزات',
    shortName: 'Appointment & Service',
    shortName_ur: 'تقرری و سروس اسناد',
    description:
      'Job offer, appointment letter, joining report, confirmation, promotion, transfer, experience, service, salary & character certificates, verification & relieving letter.',
    description_ur:
      'جاب آفر، تقرری نامہ، جوائننگ رپورٹ، کنفرمیشن، ترقی، تبادلہ، تجربہ، سروس، تنخواہ و کریکٹر سرٹیفکیٹ، تصدیقی خط اور ریلیونگ لیٹر۔',
    icon: 'Briefcase',
    accent: 'sky',
  },
  {
    id: 'emp-resignation',
    groupCode: 'C',
    orderNumber: 3,
    name: 'Resignation & Termination',
    name_ur: 'استعفیٰ اور برطرفی دستاویزات',
    shortName: 'Resignation & Exit',
    shortName_ur: 'استعفیٰ و برطرفی',
    description:
      'Resignation letter & acceptance, termination letter & notice, show cause notice & reply, warning, suspension, final settlement, clearance & no-dues certificates.',
    description_ur:
      'استعفیٰ اور منظوری، برطرفی خط و نوٹس، شوکاز نوٹس اور جواب، وارننگ، معطلی، حتمی تصفیہ معاہدہ، کلیئرنس اور نو ڈیوز سرٹیفکیٹ۔',
    icon: 'UserMinus',
    accent: 'rose',
  },
  {
    id: 'emp-salary',
    groupCode: 'D',
    orderNumber: 4,
    name: 'Salary & Financial Documents',
    name_ur: 'تنخواہ اور مالی دستاویزات',
    shortName: 'Salary & Financial',
    shortName_ur: 'تنخواہ و مالی امور',
    description:
      'Salary slip, payment receipt, advance salary agreement, deduction consent, overtime record, bonus receipt, employee loan, recovery undertaking, final dues & arrears.',
    description_ur:
      'سیلری سلپ، تنخواہ رسید، ایڈوانس تنخواہ معاہدہ، کٹوتی رضامندی، اوور ٹائم ریکارڈ، بونس رسید، ملازم قرضہ، واپسی انڈرٹیکنگ، حتمی واجبات اور بقایا جات درخواست۔',
    icon: 'Banknote',
    accent: 'amber',
  },
  {
    id: 'emp-labour-rights',
    groupCode: 'E',
    orderNumber: 5,
    name: 'Labour Rights & Complaints',
    name_ur: 'لیبر حقوق اور شکایات',
    shortName: 'Labour Rights',
    shortName_ur: 'لیبر حقوق و شکایات',
    description:
      'Unpaid salary & illegal termination complaints, Labour Department applications, workplace harassment, accident report, compensation claim, appeals & notice replies.',
    description_ur:
      'تنخواہ کی عدم ادائیگی اور غیر قانونی برطرفی کی شکایت، محکمہ لیبر درخواست، ہراسانی شکایت، حادثہ رپورٹ، معاوضہ دعویٰ، لیبر اپیل، معائنہ درخواست اور نوٹس جواب۔',
    icon: 'Scale',
    accent: 'violet',
  },
  {
    id: 'emp-hr-management',
    groupCode: 'F',
    orderNumber: 6,
    name: 'HR & Employee Management',
    name_ur: 'HR اور ملازمین کا انتظام',
    shortName: 'HR Management',
    shortName_ur: 'HR اور عملہ انتظام',
    description:
      'Employee info & registration forms, attendance record, leave application & approval, undertaking, confidentiality, HR policy, disciplinary notice, evaluation, clearance & duty assignment.',
    description_ur:
      'ملازم معلومات و رجسٹریشن فارم، حاضری ریکارڈ، رخصت درخواست و منظوری، انڈرٹیکنگ، رازداری معاہدہ، HR پالیسی، تادیبی نوٹس، کارکردگی جائزہ، کلیئرنس فارم اور ڈیوٹی تفویض۔',
    icon: 'Users',
    accent: 'slate',
  },
];

export const ALL_EMPLOYMENT_HR_CATEGORY_IDS: EmploymentHrDocCategoryId[] =
  EMPLOYMENT_HR_DOC_CATEGORIES.map((c) => c.id);

export const EMPLOYMENT_HR_GROUPS: Record<
  EmploymentHrGroupCode,
  { code: EmploymentHrGroupCode; name: string; name_ur: string; categoryId: EmploymentHrDocCategoryId }
> = {
  A: {
    code: 'A',
    name: 'Employment Agreements',
    name_ur: 'ملازمت کے معاہدے',
    categoryId: 'emp-agreements',
  },
  B: {
    code: 'B',
    name: 'Appointment & Service Documents',
    name_ur: 'تقرری اور سروس دستاویزات',
    categoryId: 'emp-appointment',
  },
  C: {
    code: 'C',
    name: 'Resignation & Termination',
    name_ur: 'استعفیٰ اور برطرفی دستاویزات',
    categoryId: 'emp-resignation',
  },
  D: {
    code: 'D',
    name: 'Salary & Financial Documents',
    name_ur: 'تنخواہ اور مالی دستاویزات',
    categoryId: 'emp-salary',
  },
  E: {
    code: 'E',
    name: 'Labour Rights & Complaints',
    name_ur: 'لیبر حقوق اور شکایات',
    categoryId: 'emp-labour-rights',
  },
  F: {
    code: 'F',
    name: 'HR & Employee Management',
    name_ur: 'HR اور ملازمین کا انتظام',
    categoryId: 'emp-hr-management',
  },
};

export const PAKISTAN_LABOUR_JURISDICTIONS = [
  'Punjab (پنجاب — Provincial Labour Laws / Punjab Shops & Establishments / Industrial & Commercial Employment)',
  'Sindh (سندھ — Sindh Terms of Employment / Sindh Payment of Wages / Sindh Labour Laws)',
  'Khyber Pakhtunkhwa (خیبر پختونخوا — KP Industrial & Commercial Employment / KP Payment of Wages / KP Labour Laws)',
  'Balochistan (بلوچستان — Balochistan Industrial Relations / Payment of Wages / Provincial Labour Laws)',
  'Islamabad Capital Territory / Federal / Trans-Provincial (اسلام آباد / وفاقی / بین الصوبائی ادارہ — IRA 2012 / NIRC / Federal Labour Rules)',
] as const;

export const PAKISTAN_EMPLOYMENT_TYPES = [
  'Permanent / Regular (مستقل ملازمت)',
  'Full-Time (فل ٹائم ملازمت)',
  'Part-Time (پارٹ ٹائم ملازمت)',
  'Temporary / Casual (عارضی ملازمت)',
  'Probationary (پروبیشن / آزمائشی مدت)',
  'Fixed-Term Contract (مقررہ مدت معاہدہ)',
  'Work From Home / Hybrid (ورک فرام ہوم / ہائبرڈ)',
  'Independent Contractor / Freelance (آزاد کنٹریکٹر)',
  'Consultant / Advisory (کنسلٹنٹ / مشیر)',
  'Internship / Trainee (انٹرن شپ / ٹرینی)',
] as const;

export function getTemplateEmploymentHrCategoryIds(
  template: LegalFormTemplate
): EmploymentHrDocCategoryId[] {
  if (
    Array.isArray(template.employment_hr_category_ids) &&
    template.employment_hr_category_ids.length > 0
  ) {
    return template.employment_hr_category_ids;
  }

  const isEmpHr =
    template.category_id === 'cat-employment-hr' ||
    template.is_employment_hr_module === true ||
    (Array.isArray(template.additional_category_ids) &&
      template.additional_category_ids.includes('cat-employment-hr'));

  if (!isEmpHr) return [];

  const text = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();

  if (/(offer letter|appointment letter|joining report|confirmation letter|promotion letter|transfer letter|experience certificate|service certificate|salary certificate|character certificate|verification letter|relieving letter|تقرری|جوائننگ|کنفرمیشن|ترقی|تبادلہ|تجربہ سرٹیفکیٹ|ریلیونگ)/.test(text)) {
    return ['emp-appointment'];
  }
  if (/(resignation|termination|show cause|warning letter|suspension|final settlement|clearance certificate|no dues|استعفیٰ|برطرفی|شوکاز|وارننگ|معطلی|حتمی تصفیہ|نو ڈیوز)/.test(text)) {
    return ['emp-resignation'];
  }
  if (/(salary slip|salary payment|advance salary|deduction consent|overtime|bonus|employee loan|loan recovery|final dues|arrears|سیلری سلپ|ایڈوانس تنخواہ|کٹوتی|اوور ٹائم|بونس|قرضہ|بقایا جات)/.test(text)) {
    return ['emp-salary'];
  }
  if (/(unpaid salary|illegal termination|labour department|harassment|accident report|compensation claim|employment rights|labour decision|labour inspection|labour department notice|لیبر|ہراسانی|حادثہ|معاوضہ|ناجائز برطرفی)/.test(text)) {
    return ['emp-labour-rights'];
  }
  if (/(information form|registration form|attendance|leave application|leave approval|employee undertaking|hr policy|disciplinary action|performance evaluation|clearance form|duty assignment|حاضری|رخصت|HR پالیسی|تادیبی|کارکردگی|ڈیوٹی)/.test(text)) {
    return ['emp-hr-management'];
  }
  return ['emp-agreements'];
}
