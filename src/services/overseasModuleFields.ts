import type {
  FormField,
  LegalFormTemplate,
  OverseasDocCategoryId,
  OverseasGroupCode,
  PropertyTemplateVariant,
} from '../types';

export type OverseasRolePair = {
  p1En: string;
  p1Ur: string;
  p2En?: string;
  p2Ur?: string;
  isSingleParty?: boolean;
};

export type OverseasFieldProfile =
  | 'visa_letter'
  | 'overseas_employment'
  | 'sponsorship_affidavit'
  | 'travel_declaration'
  | 'overseas_poa'
  | 'personal_family';

export interface OverseasDocSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: OverseasGroupCode;
  categories: OverseasDocCategoryId[];
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  profile: OverseasFieldProfile;
  roles: OverseasRolePair;
  extraFields?: FormField[];
  headingUr: string;
  headingEn: string;
  preambleUr: string;
  preambleEn: string;
  clausesUr: string[];
  clausesEn: string[];
  closingUr: string;
  closingEn: string;
  includeWitnesses?: boolean;
}

const f = (
  id: string,
  placeholder_key: string,
  label: string,
  label_ur: string,
  field_type: FormField['field_type'],
  required: boolean,
  section_id: string,
  section_title: string,
  section_title_ur: string,
  extra?: Partial<FormField>
): FormField => ({
  id,
  placeholder_key,
  label,
  label_ur,
  field_type,
  required,
  section_id,
  section_title,
  section_title_ur,
  ...extra,
});

export function buildOverseasModuleFields(
  prefix: string,
  profile: OverseasFieldProfile,
  roles: OverseasRolePair,
  extraFields: FormField[] = [],
  includeWitnesses = false
): FormField[] {
  const fields: FormField[] = [];

  // 1. Execution Date, City, Destination Country & Embassy/Recipient Authority
  fields.push(
    f(`${prefix}_date`, 'execution_date', 'Date of Execution / Letter', 'تاریخِ تحریر', 'date', true, 'sec_meta', 'Embassy, Country & Reference', 'سفارتخانہ، ملک اور تاریخِ تحریر'),
    f(`${prefix}_city`, 'execution_city', 'City & Country of Execution', 'شہر اور ملکِ تحریر', 'short_text', true, 'sec_meta', 'Embassy, Country & Reference', 'سفارتخانہ، ملک اور تاریخِ تحریر', { default_value: 'Islamabad, Pakistan' }),
    f(`${prefix}_dest_country`, 'destination_country', 'Destination / Foreign Country', 'متعلقہ / بیرونِ ملک (ملک کا نام)', 'short_text', true, 'sec_meta', 'Embassy, Country & Reference', 'سفارتخانہ، ملک اور تاریخِ تحریر', { default_value: 'United Kingdom / UAE / Saudi Arabia' }),
    f(`${prefix}_authority`, 'embassy_or_authority', 'Embassy / High Commission / Immigration Authority / Recipient Office', 'سفارتخانہ / ہائی کمیشن / امیگریشن / متعلقہ اتھارٹی', 'short_text', true, 'sec_meta', 'Embassy, Country & Reference', 'سفارتخانہ، ملک اور تاریخِ تحریر', { default_value: 'The Visa Officer / Consular Section' })
  );

  // 2. Party 1 (Applicant / Sponsor / Employee / Overseas Principal / Deponent)
  fields.push(
    f(`${prefix}_p1_name`, 'party1_name', `${roles.p1En} Full Name (As per Passport)`, `${roles.p1Ur} کا پورا نام (بمطابق پاسپورٹ)`, 'name', true, 'sec_party1', `${roles.p1En} Particulars`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_father`, 'party1_father', `${roles.p1En} Father / Husband Name`, `${roles.p1Ur} ولد / زوجہ`, 'father_name', true, 'sec_party1', `${roles.p1En} Particulars`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_cnic`, 'party1_cnic', `${roles.p1En} CNIC / NICOP Number`, `${roles.p1Ur} شناختی کارڈ / نائیکوپ نمبر`, 'cnic', true, 'sec_party1', `${roles.p1En} Particulars`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_passport`, 'party1_passport', `${roles.p1En} Passport Number`, `${roles.p1Ur} پاسپورٹ نمبر`, 'short_text', true, 'sec_party1', `${roles.p1En} Particulars`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_mobile`, 'party1_mobile', `${roles.p1En} Contact Phone / Email`, `${roles.p1Ur} فون نمبر / ای میل`, 'short_text', false, 'sec_party1', `${roles.p1En} Particulars`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_address`, 'party1_address', `${roles.p1En} Residential Address`, `${roles.p1Ur} رہائشی پتہ`, 'address', true, 'sec_party1', `${roles.p1En} Particulars`, `${roles.p1Ur} کے کوائف`)
  );

  // 3. Party 2 (Sponsor / Invitee / Employer / Attorney / Minor / Family Member)
  if (!roles.isSingleParty && roles.p2En && roles.p2Ur) {
    fields.push(
      f(`${prefix}_p2_name`, 'party2_name', `${roles.p2En} Full Name / Company Name`, `${roles.p2Ur} کا پورا نام / کمپنی کا نام`, 'name', true, 'sec_party2', `${roles.p2En} Particulars`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_father`, 'party2_father', `${roles.p2En} Father Name / Relationship / Designation`, `${roles.p2Ur} ولدیت / رشتہ / عہدہ`, 'short_text', false, 'sec_party2', `${roles.p2En} Particulars`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_id`, 'party2_id', `${roles.p2En} CNIC / Passport / Residence Permit / License No.`, `${roles.p2Ur} شناختی کارڈ / پاسپورٹ / اقامہ / لائسنس نمبر`, 'short_text', false, 'sec_party2', `${roles.p2En} Particulars`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_contact`, 'party2_contact', `${roles.p2En} Phone / Email`, `${roles.p2Ur} فون نمبر / ای میل`, 'short_text', false, 'sec_party2', `${roles.p2En} Particulars`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_address`, 'party2_address', `${roles.p2En} Full Address (Pakistan / Abroad)`, `${roles.p2Ur} مکمل پتہ (پاکستان / بیرونِ ملک)`, 'address', true, 'sec_party2', `${roles.p2En} Particulars`, `${roles.p2Ur} کے کوائف`)
    );
  }

  // 4. Profile-Specific Dynamic Fields
  if (profile === 'visa_letter' || profile === 'sponsorship_affidavit' || profile === 'travel_declaration') {
    fields.push(
      f(`${prefix}_travel_dates`, 'travel_schedule', 'Proposed Travel Dates / Duration of Stay', 'مجوزہ تاریخِ سفر اور قیام کی مدت', 'short_text', true, 'sec_details', 'Travel, Financial & Purpose Details', 'سفر، مالی تفصیل اور مقصد'),
      f(`${prefix}_purpose`, 'travel_or_subject', 'Purpose of Travel / Visa Category / Relationship', 'سفر کا مقصد / ویزا کی قسم / رشتہ', 'short_text', true, 'sec_details', 'Travel, Financial & Purpose Details', 'سفر، مالی تفصیل اور مقصد'),
      f(`${prefix}_financial`, 'financial_details', 'Financial Means / Bank Balance / Monthly Income / Expenses Covered', 'مالی حیثیت / بینک بیلنس / ماہانہ آمدن / اخراجات کی تفصیل', 'short_text', false, 'sec_details', 'Travel, Financial & Purpose Details', 'سفر، مالی تفصیل اور مقصد'),
      f(`${prefix}_accomm`, 'accommodation_or_ref', 'Accommodation Address Abroad / Previous Ref No. (If Any)', 'بیرونِ ملک رہائش کا پتہ / ریفرنس نمبر (اگر لاگو ہو)', 'short_text', false, 'sec_details', 'Travel, Financial & Purpose Details', 'سفر، مالی تفصیل اور مقصد')
    );
  } else if (profile === 'overseas_employment') {
    fields.push(
      f(`${prefix}_designation`, 'job_designation', 'Job Title / Position / Trade', 'عہدہ / ملازمت کی نوعیت', 'short_text', true, 'sec_details', 'Employment & Contract Particulars', 'ملازمت، تنخواہ اور شرائط'),
      f(`${prefix}_salary`, 'salary_package', 'Monthly Salary, Currency & Allowances (Accommodation/Medical/Ticket)', 'ماہانہ تنخواہ، کرنسی اور مراعات (رہائش / میڈیکل / ٹکٹ)', 'short_text', true, 'sec_details', 'Employment & Contract Particulars', 'ملازمت، تنخواہ اور شرائط'),
      f(`${prefix}_duration`, 'contract_duration', 'Employment Period / Joining Date / Notice Period', 'مدتِ ملازمت / تاریخِ شمولیت / نوٹس پیریڈ', 'short_text', true, 'sec_details', 'Employment & Contract Particulars', 'ملازمت، تنخواہ اور شرائط'),
      f(`${prefix}_work_loc`, 'workplace_location', 'Employer Company & Work Location Abroad', 'کمپنی کا نام اور بیرونِ ملک جائے ملازمت', 'short_text', false, 'sec_details', 'Employment & Contract Particulars', 'ملازمت، تنخواہ اور شرائط')
    );
  } else if (profile === 'overseas_poa') {
    fields.push(
      f(`${prefix}_prop_desc`, 'property_or_matter', 'Complete Property / Plot / Bank / Matter Particulars', 'جائیداد / پلاٹ / بینک یا معاملے کی مکمل تفصیل', 'long_text', true, 'sec_details', 'Property & Authorization Scope', 'جائیداد اور اختیارات کی تفصیل'),
      f(`${prefix}_prop_loc`, 'property_location', 'Property Location, Khasra / Plot No., Mouza / Sector & City', 'جائیداد کا مقام، خسرہ / پلاٹ نمبر، موضع / سیکٹر اور شہر', 'short_text', true, 'sec_details', 'Property & Authorization Scope', 'جائیداد اور اختیارات کی تفصیل'),
      f(`${prefix}_poa_scope`, 'authorized_powers', 'Specific Powers Granted / Limitations (Sale, Purchase, Mutation, Court, Management)', 'تفویض کردہ مخصوص اختیارات اور حدود (فروخت، خریداری، انتقال، نگرانی)', 'long_text', true, 'sec_details', 'Property & Authorization Scope', 'جائیداد اور اختیارات کی تفصیل'),
      f(`${prefix}_overseas_res`, 'overseas_residence_id', 'Overseas Residence Permit / Iqama / Visa No.', 'بیرونِ ملک اقامہ / ریزیڈنس پرمٹ / ویزا نمبر', 'short_text', false, 'sec_details', 'Property & Authorization Scope', 'جائیداد اور اختیارات کی تفصیل')
    );
  } else {
    fields.push(
      f(`${prefix}_doc_type`, 'document_particulars', 'Certificate / Record / Correction Particulars (Nikah, Birth, FRC, Name, DOB)', 'متعلقہ سرٹیفکیٹ / ریکارڈ / درستگی کی تفصیل', 'short_text', true, 'sec_details', 'Personal & Family Record Particulars', 'ذاتی و خاندانی ریکارڈ کی تفصیل'),
      f(`${prefix}_correct_val`, 'correct_or_declared_info', 'Exact Correct Details / Family Members / Status / Overseas Stay Period', 'درست کوائف / خاندانی افراد / حیثیت / بیرونِ ملک قیام کی مدت', 'long_text', true, 'sec_details', 'Personal & Family Record Particulars', 'ذاتی و خاندانی ریکارڈ کی تفصیل'),
      f(`${prefix}_reg_no`, 'registration_ref_no', 'NADRA / UC Registration / Certificate Number (If Any)', 'نادرا / یونین کونسل رجسٹریشن یا سرٹیفکیٹ نمبر (اگر ہو)', 'short_text', false, 'sec_details', 'Personal & Family Record Particulars', 'ذاتی و خاندانی ریکارڈ کی تفصیل')
    );
  }

  // 5. Detailed Narrative & Additional Conditions
  fields.push(
    f(`${prefix}_narrative`, 'additional_details', 'Detailed Explanation / Additional Terms / Supporting Documents List', 'تفصیلی وضاحت، اضافی شرائط یا منسلک دستاویزات کی فہرست', 'long_text', false, 'sec_notes', 'Detailed Statement & Enclosures', 'تفصیلی بیان اور منسلکات')
  );

  for (const ef of extraFields) {
    fields.push(ef);
  }

  // 6. Witnesses (where required: POAs, Affidavits, Employment Agreements, Sponsorship Bonds)
  if (includeWitnesses || profile === 'overseas_poa' || profile === 'sponsorship_affidavit' || profile === 'overseas_employment') {
    fields.push(
      f(`${prefix}_w1_name`, 'witness1_name', 'Witness 1 Full Name', 'گواہ نمبر 1 کا نام', 'name', false, 'sec_witness', 'Witnesses & Attestation', 'گواہان و تصدیق'),
      f(`${prefix}_w1_id`, 'witness1_id', 'Witness 1 CNIC / Passport No.', 'گواہ نمبر 1 شناختی کارڈ / پاسپورٹ نمبر', 'short_text', false, 'sec_witness', 'Witnesses & Attestation', 'گواہان و تصدیق'),
      f(`${prefix}_w2_name`, 'witness2_name', 'Witness 2 Full Name', 'گواہ نمبر 2 کا نام', 'name', false, 'sec_witness', 'Witnesses & Attestation', 'گواہان و تصدیق'),
      f(`${prefix}_w2_id`, 'witness2_id', 'Witness 2 CNIC / Passport No.', 'گواہ نمبر 2 شناختی کارڈ / پاسپورٹ نمبر', 'short_text', false, 'sec_witness', 'Witnesses & Attestation', 'گواہان و تصدیق')
    );
  }

  return fields;
}

export function compileOverseasTemplate(spec: OverseasDocSpec): LegalFormTemplate {
  const prefix = spec.id.replace(/[^a-z0-9]/gi, '_');
  const fields = buildOverseasModuleFields(
    prefix,
    spec.profile,
    spec.roles,
    spec.extraFields || [],
    Boolean(spec.includeWitnesses)
  );

  const hasP2 = !spec.roles.isSingleParty && Boolean(spec.roles.p2En && spec.roles.p2Ur);
  const hasWitnesses =
    Boolean(spec.includeWitnesses) ||
    spec.profile === 'overseas_poa' ||
    spec.profile === 'sponsorship_affidavit' ||
    spec.profile === 'overseas_employment';

  const detailsUr =
    spec.profile === 'visa_letter' || spec.profile === 'sponsorship_affidavit' || spec.profile === 'travel_declaration'
      ? `متعلقہ ملک: {{destination_country}} | مقصد / قسمِ ویزا: {{travel_or_subject}}\nمجوزہ تاریخِ سفر و مدتِ قیام: {{travel_schedule}}\nمالی وسائل / اخراجات کی تفصیل: {{financial_details}}\nبیرونِ ملک رہائش / حوالہ: {{accommodation_or_ref}}`
      : spec.profile === 'overseas_employment'
      ? `ملکِ ملازمت: {{destination_country}} | جائے ملازمت: {{workplace_location}}\nعہدہ / پیشہ: {{job_designation}}\nتنخواہ و مراعات: {{salary_package}}\nمدتِ معاہدہ / تاریخِ شمولیت: {{contract_duration}}`
      : spec.profile === 'overseas_poa'
      ? `ملکِ قیام: {{destination_country}} | اقامہ / ویزا نمبر: {{overseas_residence_id}}\nمقامِ جائیداد: {{property_location}}\nجائیداد / معاملے کی تفصیل: {{property_or_matter}}\nتفویض کردہ اختیارات: {{authorized_powers}}`
      : `متعلقہ ملک: {{destination_country}} | سرٹیفکیٹ / ریکارڈ: {{document_particulars}}\nرجسٹریشن / حوالہ نمبر: {{registration_ref_no}}\nدرست کوائف / تفصیل: {{correct_or_declared_info}}`;

  const detailsEn =
    spec.profile === 'visa_letter' || spec.profile === 'sponsorship_affidavit' || spec.profile === 'travel_declaration'
      ? `Destination Country: {{destination_country}} | Purpose / Visa Category: {{travel_or_subject}}\nTravel Schedule & Duration: {{travel_schedule}}\nFinancial Means / Expenses Coverage: {{financial_details}}\nAccommodation Abroad / Ref No.: {{accommodation_or_ref}}`
      : spec.profile === 'overseas_employment'
      ? `Destination Country: {{destination_country}} | Workplace: {{workplace_location}}\nJob Title / Position: {{job_designation}}\nSalary & Benefits Package: {{salary_package}}\nContract Duration / Dates: {{contract_duration}}`
      : spec.profile === 'overseas_poa'
      ? `Country of Residence: {{destination_country}} | Residence Permit / Iqama No.: {{overseas_residence_id}}\nProperty Location: {{property_location}}\nProperty / Matter Particulars: {{property_or_matter}}\nPowers Authorized: {{authorized_powers}}`
      : `Relevant Country: {{destination_country}} | Document / Record: {{document_particulars}}\nRegistration / Certificate No.: {{registration_ref_no}}\nDeclared / Corrected Particulars: {{correct_or_declared_info}}`;

  const partiesUr = hasP2
    ? `${spec.roles.p1Ur}: {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ/نائیکوپ: {{party1_cnic}}، پاسپورٹ نمبر: {{party1_passport}}، رابطہ: {{party1_mobile}}، پتہ: {{party1_address}}۔\n${spec.roles.p2Ur}: {{party2_name}} ({{party2_father}})، شناختی کارڈ/پاسپورٹ/اقامہ: {{party2_id}}، رابطہ: {{party2_contact}}، پتہ: {{party2_address}}۔`
    : `${spec.roles.p1Ur}: {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ/نائیکوپ: {{party1_cnic}}، پاسپورٹ نمبر: {{party1_passport}}، رابطہ: {{party1_mobile}}، پتہ: {{party1_address}}۔`;

  const partiesEn = hasP2
    ? `${spec.roles.p1En}: {{party1_name}}, S/o, D/o, W/o {{party1_father}}, CNIC/NICOP: {{party1_cnic}}, Passport No.: {{party1_passport}}, Contact: {{party1_mobile}}, Address: {{party1_address}}.\n${spec.roles.p2En}: {{party2_name}} ({{party2_father}}), ID / Passport / Permit No.: {{party2_id}}, Contact: {{party2_contact}}, Address: {{party2_address}}.`
    : `${spec.roles.p1En}: {{party1_name}}, S/o, D/o, W/o {{party1_father}}, CNIC/NICOP: {{party1_cnic}}, Passport No.: {{party1_passport}}, Contact: {{party1_mobile}}, Address: {{party1_address}}.`;

  const clausesUr = spec.clausesUr.map((c, idx) => `${idx + 1}۔ ${c}`).join('\n\n');
  const clausesEn = spec.clausesEn.map((c, idx) => `${idx + 1}. ${c}`).join('\n\n');

  const witnessUr = hasWitnesses
    ? `\n\nگواہ نمبر 1: {{witness1_name}} (شناختی کارڈ/پاسپورٹ: {{witness1_id}}) — دستخط: ________________\nگواہ نمبر 2: {{witness2_name}} (شناختی کارڈ/پاسپورٹ: {{witness2_id}}) — دستخط: ________________`
    : '';
  const witnessEn = hasWitnesses
    ? `\n\nWITNESS 1: {{witness1_name}} (CNIC/Passport: {{witness1_id}}) — Signature: ________________\nWITNESS 2: {{witness2_name}} (CNIC/Passport: {{witness2_id}}) — Signature: ________________`
    : '';

  const sigUr =
    hasP2 && spec.profile === 'overseas_employment'
      ? `\n\nدستخط ${spec.roles.p1Ur}: ________________________\nنام: {{party1_name}} | پاسپورٹ: {{party1_passport}}\n\nدستخط ${spec.roles.p2Ur}: ________________________\nنام: {{party2_name}} | شناختی کارڈ/لائسنس: {{party2_id}}${witnessUr}\n\nمورخہ: {{execution_date}} | مقام: {{execution_city}}`
      : `\n\nدستخط ${spec.roles.p1Ur}: ________________________\nنام: {{party1_name}} | پاسپورٹ نمبر: {{party1_passport}} | CNIC/NICOP: {{party1_cnic}}${witnessUr}\n\nمورخہ: {{execution_date}} | مقام: {{execution_city}}`;

  const sigEn =
    hasP2 && spec.profile === 'overseas_employment'
      ? `\n\nSignature of ${spec.roles.p1En}: ________________________\nName: {{party1_name}} | Passport: {{party1_passport}}\n\nSignature of ${spec.roles.p2En}: ________________________\nName: {{party2_name}} | ID / License: {{party2_id}}${witnessEn}\n\nDate: {{execution_date}} | Place: {{execution_city}}`
      : `\n\nSignature of ${spec.roles.p1En}: ________________________\nName: {{party1_name}} | Passport No.: {{party1_passport}} | CNIC/NICOP: {{party1_cnic}}${witnessEn}\n\nDate: {{execution_date}} | Place: {{execution_city}}`;

  const bodyEn = `${spec.headingEn}
════════════════════════════════════════════════════════
Date: {{execution_date}} | Place: {{execution_city}}
To: {{embassy_or_authority}} ({{destination_country}})

${partiesEn}

KEY PARTICULARS:
${detailsEn}

INTRODUCTION / DECLARATION:
${spec.preambleEn}

TERMS, DECLARATIONS & ASSURANCES:
${clausesEn}

ADDITIONAL DETAILS / ENCLOSURES:
{{additional_details}}

${spec.closingEn}${sigEn}`;

  const bodyUr = `${spec.headingUr}
════════════════════════════════════════════════════════
مورخہ: {{execution_date}} | مقام: {{execution_city}}
بخدمت: {{embassy_or_authority}} ({{destination_country}})

${partiesUr}

بنیادی کوائف و تفصیلات:
${detailsUr}

تمہید / بیان:
${spec.preambleUr}

شرائط، اعلانات اور یقین دہانیاں:
${clausesUr}

اضافی تفصیلات اور منسلک دستاویزات:
{{additional_details}}

${spec.closingUr}${sigUr}`;

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${spec.id}-en`,
      label: 'English Standard Embassy / International Draft',
      label_ur: 'انگریزی معیاری سفارتی / انٹرنیشنل مسودہ',
      language: 'en',
      body_text: bodyEn,
      is_default: true,
    },
    {
      id: `${spec.id}-ur`,
      label: 'Urdu Standard Legal Draft',
      label_ur: 'اردو معیاری قانونی مسودہ',
      language: 'ur',
      body_text: bodyUr,
      is_default: false,
    },
  ];

  return {
    id: spec.id,
    category_id: 'cat-overseas',
    subcategory_id: '',
    title: spec.title,
    title_ur: spec.titleUr,
    description: spec.description,
    description_ur: spec.descriptionUr,
    language: 'en',
    version: 1,
    is_active: true,
    workflow_status: 'published',
    created_by_admin: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    fixed_legal_text: bodyEn,
    body_template_ur: bodyUr,
    body_template_en: bodyEn,
    default_template_lang: 'en',
    template_variants: variants,
    fields,
    is_overseas_module: true,
    overseas_category_ids: spec.categories,
    overseas_group: spec.group,
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
  };
}
