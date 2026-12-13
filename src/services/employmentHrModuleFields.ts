import type {
  EmploymentHrDocCategoryId,
  EmploymentHrGroupCode,
  FormField,
  FormFieldType,
  LegalFormTemplate,
} from '../types';
import {
  PAKISTAN_EMPLOYMENT_TYPES,
  PAKISTAN_LABOUR_JURISDICTIONS,
} from '../data/employmentHrCategories';

export type EmploymentHrProfile =
  | 'emp_agreement'
  | 'emp_appointment'
  | 'emp_resignation'
  | 'emp_salary'
  | 'emp_labour'
  | 'emp_hr';

export type EmploymentHrDocFormat =
  | 'contract'
  | 'employer_letter'
  | 'certificate'
  | 'employee_letter'
  | 'financial_receipt'
  | 'labour_filing'
  | 'hr_record';

export const LABOUR_FORUM_OPTIONS = [
  'Provincial Labour Department / Director Labour Welfare — صوبائی محکمہ لیبر / ڈائریکٹر لیبر ویلفیئر',
  'Authority under Payment of Wages Act (Provincial / ICT) — اتھارٹی زیر ادائیگی اجرت ایکٹ',
  'Labour Court (Provincial Jurisdiction) — لیبر کورٹ (صوبائی دائرہ اختیار)',
  'National Industrial Relations Commission (NIRC — ICT / Trans-Provincial) — نیشنل انڈسٹریل ریلیشنز کمیشن (وفاقی / بین الصوبائی)',
  'Ombudsperson for Protection Against Harassment at the Workplace (Federal / Provincial) — محتسب برائے تحفظِ خواتین بمقامِ کار (وفاقی / صوبائی)',
  'Commissioner Workmen Compensation / Labour Officer — کمشنر ورکمین کمپنسیشن / لیبر آفیسر',
  'Labour Appellate Tribunal (Provincial) — لیبر اپیلٹ ٹربیونل (صوبائی)',
  'Internal Inquiry Committee / Employer Management / HR Head — اندرونی انکوائری کمیٹی / انتظامیہ / HR ہیڈ',
] as const;

export interface EmploymentHrTemplateSeed {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: EmploymentHrGroupCode;
  categoryIds: EmploymentHrDocCategoryId[];
  profile: EmploymentHrProfile;
  docFormat: EmploymentHrDocFormat;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  jurisdictionScope: string;
  defaultEmploymentType?: string;
  defaultLabourForum?: string;
  subjectEn: string;
  subjectUr: string;
  openingEn: string;
  openingUr: string;
  clausesEn: string[];
  clausesUr: string[];
  closingEn: string;
  closingUr: string;
  detailsPlaceholderEn: string;
  detailsPlaceholderUr: string;
}

function f(
  id: string,
  placeholder_key: string,
  label: string,
  label_ur: string,
  field_type: FormFieldType = 'short_text',
  required = true,
  extra?: Partial<FormField>
): FormField {
  return {
    id,
    placeholder_key,
    label,
    label_ur,
    field_type,
    required,
    ...extra,
  };
}

export function buildEmploymentHrFields(seed: EmploymentHrTemplateSeed): FormField[] {
  const fields: FormField[] = [
    f(
      `${seed.id}-jur`,
      'jurisdiction_province',
      'Applicable Jurisdiction (Province / Federal ICT)',
      'متعلقہ دائرہ اختیار (صوبہ / وفاقی اسلام آباد)',
      'dropdown',
      true,
      {
        options: [...PAKISTAN_LABOUR_JURISDICTIONS],
        options_ur: [...PAKISTAN_LABOUR_JURISDICTIONS],
        default_value: PAKISTAN_LABOUR_JURISDICTIONS[0],
      }
    ),
    f(
      `${seed.id}-org`,
      'organization_name',
      'Company / Organization / Employer Name',
      'ادارے / کمپنی / آجر کا نام',
      'short_text',
      true,
      {
        placeholder: 'e.g. Al-Noor Enterprises (Pvt.) Ltd.',
        placeholder_ur: 'مثلاً: النور انٹرپرائزز (پرائیویٹ) لمیٹڈ',
      }
    ),
    f(
      `${seed.id}-org-addr`,
      'organization_address',
      'Organization Address & City',
      'ادارے کا پتہ اور شہر',
      'address',
      true
    ),
    f(
      `${seed.id}-emp-name`,
      'employee_name',
      'Employee Full Name',
      'ملازم کا مکمل نام',
      'name',
      true
    ),
    f(
      `${seed.id}-father`,
      'father_name',
      'Father / Husband Name',
      'والد / شوہر کا نام',
      'father_name',
      true
    ),
    f(
      `${seed.id}-cnic`,
      'cnic',
      'Employee CNIC Number',
      'شناختی کارڈ نمبر (CNIC)',
      'cnic',
      true
    ),
    f(
      `${seed.id}-desig`,
      'designation',
      'Designation / Department & Employee ID',
      'عہدہ / شعبہ اور ملازم نمبر',
      'short_text',
      true,
      {
        placeholder: 'e.g. Accounts Officer — Finance Dept (EMP-104)',
        placeholder_ur: 'مثلاً: اکاؤنٹس آفیسر — فنانس ڈیپارٹمنٹ (EMP-104)',
      }
    ),
    f(
      `${seed.id}-etype`,
      'employment_type',
      'Employment Type / Nature of Engagement',
      'ملازمت کی نوعیت',
      'dropdown',
      true,
      {
        options: [...PAKISTAN_EMPLOYMENT_TYPES],
        options_ur: [...PAKISTAN_EMPLOYMENT_TYPES],
        default_value: seed.defaultEmploymentType || PAKISTAN_EMPLOYMENT_TYPES[0],
      }
    ),
    f(
      `${seed.id}-salary`,
      'salary_amount',
      'Monthly Salary / Compensation / Fee (PKR)',
      'ماہانہ تنخواہ / معاوضہ (روپے)',
      'amount',
      seed.profile !== 'emp_hr',
      {
        placeholder: 'e.g. PKR 65,000/- per month',
        placeholder_ur: 'مثلاً: 65,000/- روپے ماہانہ',
      }
    ),
    f(
      `${seed.id}-join-date`,
      'appointment_date',
      'Date of Appointment / Joining / Commencement',
      'تاریخِ تقرری / جوائننگ / آغاز',
      'date',
      true
    ),
    f(
      `${seed.id}-end-date`,
      'end_date',
      'End / Effective / Completion Date (If Applicable)',
      'تاریخِ اختتام / مؤثر تاریخ (اگر لاگو ہو)',
      'date',
      false
    ),
    f(
      `${seed.id}-notice`,
      'notice_period',
      'Notice Period / Duration',
      'نوٹس کی مدت / دورانیہ',
      'short_text',
      false,
      {
        placeholder: 'e.g. 30 Days (1 Month) written notice',
        placeholder_ur: 'مثلاً: 30 یوم (ایک ماہ) تحریری نوٹس',
        default_value: '30 Days (1 Month)',
      }
    ),
    f(
      `${seed.id}-dues`,
      'dues_amount',
      'Outstanding Dues / Arrears / Settlement / Loan Amount (PKR)',
      'بقایا جات / واجبات / حتمی تصفیہ / قرض رقم (اگر لاگو ہو)',
      'amount',
      seed.profile === 'emp_salary',
      {
        placeholder: 'e.g. PKR 0/- or PKR 45,000/-',
        placeholder_ur: 'مثلاً: 0/- روپے یا 45,000/- روپے',
      }
    ),
  ];

  if (seed.profile === 'emp_labour') {
    fields.push(
      f(
        `${seed.id}-forum`,
        'labour_forum',
        'Competent Labour Authority / Court / Ombudsperson',
        'مجاز لیبر ادارہ / لیبر کورٹ / محتسب',
        'dropdown',
        true,
        {
          options: [...LABOUR_FORUM_OPTIONS],
          options_ur: [...LABOUR_FORUM_OPTIONS],
          default_value: seed.defaultLabourForum || LABOUR_FORUM_OPTIONS[0],
        }
      ),
      f(
        `${seed.id}-ref`,
        'reference_number',
        'Case / Notice / Inspection / Complaint Ref No. (If Any)',
        'کیس / نوٹس / شکایت حوالہ نمبر (اگر ہو)',
        'short_text',
        false
      )
    );
  } else {
    fields.push(
      f(
        `${seed.id}-ref`,
        'reference_number',
        'Document / HR Reference Number',
        'دستاویز / HR حوالہ نمبر',
        'short_text',
        false,
        {
          placeholder: `e.g. HR/${seed.serialCode}/2026`,
          placeholder_ur: `مثلاً: HR/${seed.serialCode}/2026`,
        }
      )
    );
  }

  fields.push(
    f(
      `${seed.id}-officer`,
      'concerned_officer',
      'Concerned Officer / HR Manager / Employer Signatory',
      'متعلقہ افسر / HR مینیجر / مجاز دستخط کنندہ',
      'short_text',
      true,
      {
        placeholder: 'e.g. Director HR / Chief Executive Officer',
        placeholder_ur: 'مثلاً: ڈائریکٹر HR / چیف ایگزیکٹو آفیسر',
      }
    ),
    f(
      `${seed.id}-details`,
      'specific_terms_details',
      'Specific Terms / Duties / Facts / Relief Details',
      'مخصوص شرائط، فرائض، واقعات یا تفصیلات',
      'long_text',
      true,
      {
        placeholder: seed.detailsPlaceholderEn,
        placeholder_ur: seed.detailsPlaceholderUr,
      }
    ),
    f(
      `${seed.id}-doc-date`,
      'document_date',
      'Document Execution / Issue Date',
      'تاریخِ تحریر / اجراء',
      'date',
      true
    )
  );

  return fields;
}

function buildUrduDraft(seed: EmploymentHrTemplateSeed): string {
  const numberedClauses = seed.clausesUr
    .map((c, idx) => `${idx + 1}۔ ${c}`)
    .join('\n\n');

  const disclaimerUr =
    'قانونی وضاحت: یہ دستاویز پاکستان کے قابلِ اطلاق صوبائی یا وفاقی لیبر قوانین ({{jurisdiction_province}}) کے عمومی اصولوں کے تحت تیار کردہ نجی HR / قانونی مسودہ ہے؛ قانونی تنازع، لیبر کورٹ یا سرکاری کارروائی کی صورت میں متعلقہ صوبائی/وفاقی ایکٹ و قواعد اور مجاز لیبر وکیل کی تصدیق لازم ہوگی۔';

  if (seed.docFormat === 'contract') {
    return `بسم اللہ الرحمٰن الرحیم

${seed.title_ur}
حوالہ نمبر: {{reference_number}} | مورخہ: {{document_date}}
دائرہ اختیار: {{jurisdiction_province}}

یہ تحریری معاہدہ آج مورخہ {{document_date}} کو درج ذیل فریقین کے مابین باہمی رضامندی اور مکمل ہوش و حواس سے طے پایا:

فریقِ اول (آجر / ادارہ): {{organization_name}}، دفتر واقع {{organization_address}}، بذریعہ مجاز افسر {{concerned_officer}}۔

فریقِ دوم (ملازم / خدمت گزار): {{employee_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، عہدہ/شعبہ: {{designation}}۔

تمہید:
${seed.openingUr}

بنیادی کوائفِ معاہدہ:
• ملازمت کی نوعیت: {{employment_type}}
• ماہانہ تنخواہ / معاوضہ: {{salary_amount}}
• تاریخِ آغاز / تقرری: {{appointment_date}}
• تاریخِ اختتام (اگر مقرر ہو): {{end_date}}
• نوٹس کی مدت: {{notice_period}}
• بقایا جات / مالی شرائط (اگر لاگو ہوں): {{dues_amount}}

شرائط و ضوابط:
${numberedClauses}

مخصوص شرائط و فرائض:
{{specific_terms_details}}

${seed.closingUr}

فریقِ اول (آجر / ادارہ): ________________________          فریقِ دوم (ملازم): ________________________
نام و عہدہ: {{concerned_officer}}                              نام: {{employee_name}}
ادارہ: {{organization_name}}                                   شناختی کارڈ نمبر: {{cnic}}

گواہ (1): ________________________                              گواہ (2): ________________________
نام و شناختی کارڈ: ___________________                         نام و شناختی کارڈ: ___________________

${disclaimerUr}`;
  }

  if (seed.docFormat === 'labour_filing') {
    return `بسم اللہ الرحمٰن الرحیم

بخدمت جناب {{labour_forum}}
دائرہ اختیار: {{jurisdiction_province}}
حوالہ / کیس نمبر (اگر ہو): {{reference_number}}

عنوان: ${seed.subjectUr}

درخواست گزار / ملازم: {{employee_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، عہدہ: {{designation}}، نوعیتِ ملازمت: {{employment_type}}۔
بنام (فریقِ مخالف / آجر): {{organization_name}}، پتہ: {{organization_address}}، بذریعہ {{concerned_officer}}۔

جناب عالی!
${seed.openingUr}

ملازمت و واجبات کے کوائف:
• تاریخِ تقرری / جوائننگ: {{appointment_date}}
• تاریخِ اختتام / برطرفی (اگر لاگو ہو): {{end_date}}
• ماہانہ تنخواہ / اجرت: {{salary_amount}}
• نوٹس کی مدت: {{notice_period}}
• قابلِ وصول واجبات / بقایا جات / دعویٰ رقم: {{dues_amount}}

قانونی و واقعاتی نکات:
${numberedClauses}

مکمل واقعات اور شواہد کی تفصیل:
{{specific_terms_details}}

استدعا:
${seed.closingUr}

العارض / درخواست گزار:
نام: {{employee_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{document_date}}

${disclaimerUr}`;
  }

  if (seed.docFormat === 'employee_letter') {
    return `بسم اللہ الرحمٰن الرحیم

بخدمت جناب {{concerned_officer}}
{{organization_name}}، {{organization_address}}
حوالہ نمبر: {{reference_number}} | مورخہ: {{document_date}}

عنوان: ${seed.subjectUr}

جناب عالی!
${seed.openingUr}

ملازم کے کوائف:
• نام ملازم: {{employee_name}} ولد/زوجہ {{father_name}}
• شناختی کارڈ نمبر: {{cnic}}
• عہدہ و شعبہ: {{designation}} | نوعیتِ ملازمت: {{employment_type}}
• تاریخِ تقرری: {{appointment_date}} | مؤثر / اختتامی تاریخ: {{end_date}}
• ماہانہ تنخواہ: {{salary_amount}} | نوٹس کی مدت: {{notice_period}}
• بقایا جات / واجبات (اگر لاگو ہوں): {{dues_amount}}

گزارشات و نکات:
${numberedClauses}

مکمل تفصیل و وضاحت:
{{specific_terms_details}}

${seed.closingUr}

دستخط ملازم: ________________________
نام: {{employee_name}} ({{cnic}})
مورخہ: {{document_date}}

دفتر / HR وصولی و تصدیق: ________________________ ({{concerned_officer}})

${disclaimerUr}`;
  }

  if (seed.docFormat === 'financial_receipt') {
    return `بسم اللہ الرحمٰن الرحیم

{{organization_name}}
پتہ: {{organization_address}}
حوالہ نمبر: {{reference_number}} | مورخہ: {{document_date}}
دائرہ اختیار: {{jurisdiction_province}}

${seed.title_ur}

ملازم و مالی کوائف:
• نام ملازم: {{employee_name}} ولد/زوجہ {{father_name}}
• شناختی کارڈ نمبر: {{cnic}}
• عہدہ و شعبہ: {{designation}} | ملازمت کی نوعیت: {{employment_type}}
• تاریخِ تقرری: {{appointment_date}} | متعلقہ مدت / اختتامی تاریخ: {{end_date}}
• مقررہ تنخواہ / بنیادی شرح: {{salary_amount}}
• زیرِ بحث ادائیگی / بقایا جات / قرض / کٹوتی رقم: {{dues_amount}}
• نوٹس / واپسی کی مدت (اگر لاگو ہو): {{notice_period}}

مالی تفصیلات و اقرار:
${seed.openingUr}

${numberedClauses}

اضافی حسابی تفصیل (الاؤنسز، کٹوتیاں، چیک/بینک حوالہ یا اقساط شیڈول):
{{specific_terms_details}}

${seed.closingUr}

دستخط ملازم (وصول کنندہ / اقرار کنندہ): ________________________
نام: {{employee_name}} ({{cnic}})

مجاز افسر / اکاؤنٹس و HR: ________________________
نام و عہدہ: {{concerned_officer}} | مہرِ ادارہ

${disclaimerUr}`;
  }

  if (seed.docFormat === 'certificate' || seed.docFormat === 'employer_letter') {
    return `بسم اللہ الرحمٰن الرحیم

{{organization_name}}
پتہ: {{organization_address}}
حوالہ نمبر: {{reference_number}} | مورخہ: {{document_date}}
دائرہ اختیار: {{jurisdiction_province}}

${seed.title_ur}
عنوان: ${seed.subjectUr}

بنام: {{employee_name}} ولد/زوجہ {{father_name}} (شناختی کارڈ نمبر: {{cnic}})
عہدہ و شعبہ: {{designation}} | ملازمت کی نوعیت: {{employment_type}}

${seed.openingUr}

سروس اور ملازمت کا ریکارڈ:
• تاریخِ تقرری / جوائننگ: {{appointment_date}}
• تاریخِ اختتام / مؤثر تاریخ (اگر لاگو ہو): {{end_date}}
• ماہانہ تنخواہ / پیکج: {{salary_amount}}
• نوٹس کی مدت: {{notice_period}}
• بقایا جات / کلیئرنس حیثیت: {{dues_amount}}

مندرجات و احکامات:
${numberedClauses}

مخصوص تفصیلات و ہدایات:
{{specific_terms_details}}

${seed.closingUr}

جاری کنندہ (مجاز افسر / HR): ________________________          وصولی و دستخط ملازم (اگر لاگو ہو): ________________________
نام و عہدہ: {{concerned_officer}}                                 نام: {{employee_name}}
ادارہ و مہر: {{organization_name}}                                 شناختی کارڈ نمبر: {{cnic}}

${disclaimerUr}`;
  }

  // hr_record
  return `بسم اللہ الرحمٰن الرحیم

{{organization_name}} — محکمہ انسانی وسائل (HR Department)
پتہ: {{organization_address}}
حوالہ نمبر: {{reference_number}} | مورخہ: {{document_date}}
دائرہ اختیار: {{jurisdiction_province}}

${seed.title_ur}

بنیادی ریکارڈ کوائف:
• نام ملازم: {{employee_name}} ولد/زوجہ {{father_name}}
• شناختی کارڈ نمبر: {{cnic}}
• عہدہ و شعبہ: {{designation}} | نوعیتِ ملازمت: {{employment_type}}
• تاریخِ تقرری: {{appointment_date}} | مؤثر / اختتامی تاریخ: {{end_date}}
• تنخواہ / پے اسکیل: {{salary_amount}} | نوٹس / مدت: {{notice_period}}
• واجبات / کلیئرنس تفصیل (اگر لاگو ہو): {{dues_amount}}

${seed.openingUr}

شرائط، اندراجات و ضابطہ:
${numberedClauses}

مفصل HR اندراج / ریمارکس / پالیسی تفصیلات:
{{specific_terms_details}}

${seed.closingUr}

دستخط ملازم: ________________________          دستخط متعلقہ افسر / HR: ________________________
نام: {{employee_name}} ({{cnic}})              نام و عہدہ: {{concerned_officer}} | مہرِ ادارہ

${disclaimerUr}`;
}

function buildEnglishDraft(seed: EmploymentHrTemplateSeed): string {
  const numberedClauses = seed.clausesEn
    .map((c, idx) => `${idx + 1}. ${c}`)
    .join('\n\n');

  const disclaimerEn =
    'Legal Disclaimer: This is a privately prepared HR/employment draft aligned with general principles of applicable Provincial or Federal labour laws in Pakistan ({{jurisdiction_province}}). For formal statutory filings, Labour Court proceedings, or binding legal advice, verify exact provincial/federal enactments and consult a qualified labour advocate.';

  if (seed.docFormat === 'contract') {
    return `${seed.title.toUpperCase()}
Reference No.: {{reference_number}} | Date: {{document_date}}
Applicable Jurisdiction: {{jurisdiction_province}}

THIS AGREEMENT is made and executed on {{document_date}} by and between:

FIRST PARTY (Employer / Organization): {{organization_name}}, having its office at {{organization_address}}, acting through its authorized signatory {{concerned_officer}};

AND

SECOND PARTY (Employee / Engaged Person): {{employee_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, engaged as {{designation}}.

RECITAL:
${seed.openingEn}

KEY ENGAGEMENT PARTICULARS:
- Nature of Employment: {{employment_type}}
- Monthly Salary / Remuneration: {{salary_amount}}
- Commencement / Appointment Date: {{appointment_date}}
- End / Expiry Date (if applicable): {{end_date}}
- Notice Period: {{notice_period}}
- Dues / Financial Terms (if applicable): {{dues_amount}}

TERMS & CONDITIONS:
${numberedClauses}

SPECIFIC TERMS, SCOPE & DELIVERABLES:
{{specific_terms_details}}

${seed.closingEn}

FOR EMPLOYER (FIRST PARTY): ________________________          EMPLOYEE (SECOND PARTY): ________________________
Signatory: {{concerned_officer}}                               Name: {{employee_name}}
Organization: {{organization_name}}                            CNIC No.: {{cnic}}

Witness 1: ________________________                            Witness 2: ________________________
Name & CNIC: ______________________                            Name & CNIC: ______________________

${disclaimerEn}`;
  }

  if (seed.docFormat === 'labour_filing') {
    return `BEFORE / TO:
{{labour_forum}}
Jurisdiction: {{jurisdiction_province}}
Reference / Case No. (if any): {{reference_number}}

SUBJECT: ${seed.subjectEn}

COMPLAINANT / APPLICANT: {{employee_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, Designation: {{designation}}, Employment Type: {{employment_type}}.
VERSUS (RESPONDENT / EMPLOYER): {{organization_name}}, Address: {{organization_address}}, through {{concerned_officer}}.

Respected Sir / Madam,
${seed.openingEn}

EMPLOYMENT & CLAIM PARTICULARS:
- Appointment / Joining Date: {{appointment_date}}
- End / Termination / Incident Date: {{end_date}}
- Monthly Wages / Salary: {{salary_amount}}
- Notice Period: {{notice_period}}
- Claimed Dues / Arrears / Compensation: {{dues_amount}}

GROUNDS & SUBMISSIONS:
${numberedClauses}

DETAILED STATEMENT OF FACTS & EVIDENCE:
{{specific_terms_details}}

PRAYER:
${seed.closingEn}

Respectfully submitted,
Complainant / Applicant: {{employee_name}} (CNIC: {{cnic}})
Signature / Thumb Impression: ________________________
Date: {{document_date}}

${disclaimerEn}`;
  }

  if (seed.docFormat === 'employee_letter') {
    return `To,
{{concerned_officer}},
{{organization_name}},
{{organization_address}}.

Reference No.: {{reference_number}} | Date: {{document_date}}

SUBJECT: ${seed.subjectEn}

Respected Sir / Madam,
${seed.openingEn}

EMPLOYEE PARTICULARS:
- Employee Name: {{employee_name}} (S/o / D/o / W/o {{father_name}})
- CNIC No.: {{cnic}}
- Designation & Dept.: {{designation}} | Employment Type: {{employment_type}}
- Date of Joining: {{appointment_date}} | Effective / End Date: {{end_date}}
- Salary: {{salary_amount}} | Notice Period: {{notice_period}}
- Dues / Arrears (if applicable): {{dues_amount}}

SUBMISSIONS:
${numberedClauses}

DETAILED STATEMENT / PARTICULARS:
{{specific_terms_details}}

${seed.closingEn}

Yours faithfully,
Employee Signature: ________________________
Name: {{employee_name}} | CNIC: {{cnic}} | Date: {{document_date}}

Received & Acknowledged by HR / Management: ________________________ ({{concerned_officer}})

${disclaimerEn}`;
  }

  if (seed.docFormat === 'financial_receipt') {
    return `{{organization_name}}
Address: {{organization_address}}
Reference No.: {{reference_number}} | Date: {{document_date}}
Jurisdiction: {{jurisdiction_province}}

${seed.title.toUpperCase()}

EMPLOYEE & FINANCIAL PARTICULARS:
- Employee Name: {{employee_name}} (S/o / D/o / W/o {{father_name}})
- CNIC No.: {{cnic}}
- Designation & Dept.: {{designation}} | Employment Type: {{employment_type}}
- Joining Date: {{appointment_date}} | Pay Period / Effective Date: {{end_date}}
- Gross / Base Monthly Salary: {{salary_amount}}
- Payment / Dues / Advance / Loan / Deduction Amount: {{dues_amount}}
- Repayment / Notice Term (if applicable): {{notice_period}}

DECLARATION & RECORD:
${seed.openingEn}

${numberedClauses}

ITEMIZED BREAKDOWN / PAYMENT MODE / SCHEDULE:
{{specific_terms_details}}

${seed.closingEn}

Employee Signature: ________________________                   Authorized Officer / Accounts / HR: ________________________
Name: {{employee_name}} (CNIC: {{cnic}})                       Name & Title: {{concerned_officer}} | Official Stamp

${disclaimerEn}`;
  }

  if (seed.docFormat === 'certificate' || seed.docFormat === 'employer_letter') {
    return `{{organization_name}}
Address: {{organization_address}}
Reference No.: {{reference_number}} | Date: {{document_date}}
Jurisdiction: {{jurisdiction_province}}

${seed.title.toUpperCase()}
Subject: ${seed.subjectEn}

Employee Name: {{employee_name}} (S/o / D/o / W/o {{father_name}})
CNIC No.: {{cnic}} | Designation: {{designation}} | Type: {{employment_type}}

${seed.openingEn}

EMPLOYMENT & SERVICE SUMMARY:
- Date of Appointment / Joining: {{appointment_date}}
- Effective / Relieving / End Date (if applicable): {{end_date}}
- Monthly Salary / Package: {{salary_amount}}
- Notice Period: {{notice_period}}
- Dues / Clearance Status: {{dues_amount}}

PARTICULARS & TERMS:
${numberedClauses}

ADDITIONAL DETAILS & INSTRUCTIONS:
{{specific_terms_details}}

${seed.closingEn}

Authorized Signatory: ________________________                 Employee Acknowledgment (if applicable): ________________________
Name & Designation: {{concerned_officer}}                      Name: {{employee_name}} (CNIC: {{cnic}})
Organization & Stamp: {{organization_name}}

${disclaimerEn}`;
  }

  // hr_record
  return `{{organization_name}} — HUMAN RESOURCES DEPARTMENT
Address: {{organization_address}}
Reference No.: {{reference_number}} | Date: {{document_date}}
Jurisdiction: {{jurisdiction_province}}

${seed.title.toUpperCase()}

EMPLOYEE & RECORD PARTICULARS:
- Employee Name: {{employee_name}} (S/o / D/o / W/o {{father_name}})
- CNIC No.: {{cnic}}
- Designation & Dept.: {{designation}} | Employment Type: {{employment_type}}
- Date of Joining: {{appointment_date}} | Effective / Review Date: {{end_date}}
- Salary / Grade: {{salary_amount}} | Notice / Term: {{notice_period}}
- Clearance / Dues Note (if applicable): {{dues_amount}}

${seed.openingEn}

STANDARD PROVISIONS & RECORD ITEMS:
${numberedClauses}

DETAILED HR ENTRIES / REMARKS / POLICY TERMS:
{{specific_terms_details}}

${seed.closingEn}

Employee Signature: ________________________                   Concerned Officer / HR Manager: ________________________
Name: {{employee_name}} (CNIC: {{cnic}})                       Name & Title: {{concerned_officer}} | Official Stamp

${disclaimerEn}`;
}

export function compileEmploymentHrTemplate(
  seed: EmploymentHrTemplateSeed
): LegalFormTemplate {
  const bodyUr = buildUrduDraft(seed);
  const bodyEn = buildEnglishDraft(seed);

  return {
    id: seed.id,
    category_id: 'cat-employment-hr',
    subcategory_id: '',
    title: seed.title,
    title_ur: seed.title_ur,
    description: seed.description,
    description_ur: seed.description_ur,
    language: 'ur',
    version: 1,
    is_active: true,
    workflow_status: 'published',
    shared_with_guests: true,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    fixed_legal_text: bodyUr,
    body_template_ur: bodyUr,
    body_template_en: bodyEn,
    default_template_lang: 'ur',
    template_variants: [
      {
        id: `${seed.id}-var-ur`,
        label: 'Urdu Official Draft',
        label_ur: 'اردو مکمل قانونی مسودہ',
        language: 'ur',
        body_text: bodyUr,
        is_default: true,
      },
      {
        id: `${seed.id}-var-en`,
        label: 'English Official Draft',
        label_ur: 'انگریزی مکمل قانونی مسودہ',
        language: 'en',
        body_text: bodyEn,
        is_default: false,
      },
    ],
    fields: buildEmploymentHrFields(seed),
    is_employment_hr_module: true,
    employment_hr_category_ids: seed.categoryIds,
    employment_hr_group: seed.group,
    employment_hr_jurisdiction_scope: seed.jurisdictionScope,
    serial_code: seed.serialCode,
    display_order: seed.displayOrder,
    protected_system_template: true,
    created_by_admin: true,
  };
}
