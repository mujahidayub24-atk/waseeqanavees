import type {
  CourtLegalDocCategoryId,
  CourtLegalGroupCode,
  FormField,
  LegalFormTemplate,
  PropertyTemplateVariant,
} from '../types';

export type CourtLegalRolePair = {
  p1En: string;
  p1Ur: string;
  p2En?: string;
  p2Ur?: string;
  isSingleParty?: boolean;
};

export type CourtLegalFieldProfile =
  | 'court_suit'
  | 'court_application'
  | 'affidavit_bond'
  | 'legal_notice'
  | 'family_civil'
  | 'police_criminal';

export interface CourtLegalDocSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: CourtLegalGroupCode;
  categories: CourtLegalDocCategoryId[];
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  profile: CourtLegalFieldProfile;
  roles: CourtLegalRolePair;
  extraFields?: FormField[];
  headingUr: string;
  headingEn: string;
  preambleUr: string;
  preambleEn: string;
  clausesUr: string[];
  clausesEn: string[];
  prayerOrClosingUr: string;
  prayerOrClosingEn: string;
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

export function buildCourtLegalModuleFields(
  prefix: string,
  profile: CourtLegalFieldProfile,
  roles: CourtLegalRolePair,
  extraFields: FormField[] = [],
  includeWitnesses = false
): FormField[] {
  const fields: FormField[] = [];

  // 1. Execution Date, City & Forum / Reference
  fields.push(
    f(`${prefix}_date`, 'execution_date', 'Date of Filing / Execution', 'تاریخِ تحریر / دائرگی', 'date', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر'),
    f(`${prefix}_city`, 'execution_city', 'City / District', 'شہر / ضلع', 'short_text', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر', { default_value: 'Lahore' })
  );

  if (profile === 'court_suit' || profile === 'court_application') {
    fields.push(
      f(`${prefix}_court`, 'court_name', 'Name of Honorable Court', 'نامِ معزز عدالت', 'short_text', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر', { default_value: 'Senior Civil Judge / Civil Judge' }),
      f(`${prefix}_case_no`, 'case_number', 'Suit / Case / Execution No. (If Pending)', 'مقدمہ / دعویٰ / اجراء نمبر (اگر دائر ہو)', 'short_text', false, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر'),
      f(`${prefix}_case_title`, 'case_title', 'Case Title / Subject Matter', 'عنوانِ مقدمہ / موضوع', 'short_text', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر')
    );
  } else if (profile === 'police_criminal') {
    fields.push(
      f(`${prefix}_auth_title`, 'authority_designation', 'Addressee Officer / Authority Designation', 'افسر / عہدہ بنام (ایس ایچ او / ڈی پی او / اعلیٰ افسر)', 'short_text', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر', { default_value: 'Station House Officer (SHO)' }),
      f(`${prefix}_ps_name`, 'police_station', 'Police Station / Office & District', 'تھانہ / دفتر اور ضلع', 'short_text', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر'),
      f(`${prefix}_ref_no`, 'reference_no', 'FIR / Diary / CNIC / Reference No. (Optional)', 'ایف آئی آر / رپٹ / حوالہ نمبر (اختیاری)', 'short_text', false, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر')
    );
  } else if (profile === 'legal_notice') {
    fields.push(
      f(`${prefix}_adv_name`, 'advocate_name', 'Sender / Advocate Name & Chamber (Optional)', 'وکیل / ارسال کنندہ کا نام و چیمبر (اختیاری)', 'short_text', false, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر'),
      f(`${prefix}_notice_ref`, 'notice_ref_no', 'Notice Reference No. & Dispatch Mode', 'نوٹس حوالہ نمبر اور بذریعہ ڈاک/کوریئر', 'short_text', false, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر', { default_value: 'Registered Post A/D & TCS Courier' }),
      f(`${prefix}_notice_days`, 'compliance_days', 'Compliance Period (Days)', 'تعمیل کی مہلت (دن)', 'short_text', true, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر', { default_value: '14' })
    );
  } else {
    fields.push(
      f(`${prefix}_court_auth`, 'court_or_authority', 'Court / Department / Forum Name (Optional)', 'عدالت / محکمہ / فورم کا نام (اختیاری)', 'short_text', false, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر'),
      f(`${prefix}_stamp_no`, 'stamp_paper_no', 'e-Stamp / Reference Number (Optional)', 'ای اسٹامپ / حوالہ نمبر (اختیاری)', 'short_text', false, 'sec_meta', 'Forum & Filing Particulars', 'عدالت / دفتر و تاریخِ تحریر')
    );
  }

  // 2. Party 1 (Plaintiff / Applicant / Deponent / Sender / First Party)
  fields.push(
    f(`${prefix}_p1_name`, 'party1_name', `${roles.p1En} Full Name`, `${roles.p1Ur} کا پورا نام`, 'name', true, 'sec_party1', `${roles.p1En} Details`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_father`, 'party1_father', `${roles.p1En} Father / Husband Name`, `${roles.p1Ur} ولد / زوجہ`, 'father_name', true, 'sec_party1', `${roles.p1En} Details`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_cnic`, 'party1_cnic', `${roles.p1En} CNIC Number`, `${roles.p1Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party1', `${roles.p1En} Details`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_mobile`, 'party1_mobile', `${roles.p1En} Mobile Number`, `${roles.p1Ur} موبائل نمبر`, 'mobile', false, 'sec_party1', `${roles.p1En} Details`, `${roles.p1Ur} کے کوائف`),
    f(`${prefix}_p1_address`, 'party1_address', `${roles.p1En} Complete Address`, `${roles.p1Ur} مکمل پتہ`, 'address', true, 'sec_party1', `${roles.p1En} Details`, `${roles.p1Ur} کے کوائف`)
  );

  // 3. Party 2 (Defendant / Respondent / Recipient / Accused / Second Party)
  if (!roles.isSingleParty && roles.p2En && roles.p2Ur) {
    fields.push(
      f(`${prefix}_p2_name`, 'party2_name', `${roles.p2En} Full Name`, `${roles.p2Ur} کا پورا نام`, 'name', true, 'sec_party2', `${roles.p2En} Details`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_father`, 'party2_father', `${roles.p2En} Father / Husband Name`, `${roles.p2Ur} ولد / زوجہ`, 'father_name', false, 'sec_party2', `${roles.p2En} Details`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_cnic`, 'party2_cnic', `${roles.p2En} CNIC Number (If Known)`, `${roles.p2Ur} شناختی کارڈ نمبر (اگر معلوم ہو)`, 'cnic', false, 'sec_party2', `${roles.p2En} Details`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_mobile`, 'party2_mobile', `${roles.p2En} Mobile Number (Optional)`, `${roles.p2Ur} موبائل نمبر (اختیاری)`, 'mobile', false, 'sec_party2', `${roles.p2En} Details`, `${roles.p2Ur} کے کوائف`),
      f(`${prefix}_p2_address`, 'party2_address', `${roles.p2En} Complete Address`, `${roles.p2Ur} مکمل پتہ`, 'address', true, 'sec_party2', `${roles.p2En} Details`, `${roles.p2Ur} کے کوائف`)
    );
  }

  // 4. Core Subject, Facts, Monetary/Property Particulars & Relief
  fields.push(
    f(`${prefix}_subject`, 'subject_matter', 'Subject / Property / Document / Matter Particulars', 'موضوع / جائیداد / رقم یا معاملے کی مختصر تفصیل', 'short_text', true, 'sec_facts', 'Facts, Grounds & Relief', 'حقائق، وجوہات اور استدعا / شرائط'),
    f(`${prefix}_amount`, 'claim_amount', 'Amount / Valuation / Security Sum in PKR (If Applicable)', 'رقم / مالیت / ضمانتی رقم (روپے، اگر لاگو ہو)', 'amount', false, 'sec_facts', 'Facts, Grounds & Relief', 'حقائق، وجوہات اور استدعا / شرائط'),
    f(`${prefix}_incident_date`, 'relevant_date', 'Date of Agreement / Cause of Action / Incident', 'معاہدہ / بنائے دعویٰ / وقوعہ کی تاریخ', 'date', false, 'sec_facts', 'Facts, Grounds & Relief', 'حقائق، وجوہات اور استدعا / شرائط'),
    f(`${prefix}_facts`, 'detailed_facts', 'Detailed Statement of Facts, Grounds & Particulars', 'مکمل حقائق، وجوہات اور تفصیلی بیان', 'long_text', true, 'sec_facts', 'Facts, Grounds & Relief', 'حقائق، وجوہات اور استدعا / شرائط'),
    f(`${prefix}_relief`, 'specific_relief_or_terms', 'Specific Prayer / Demand / Conditions / Undertakings', 'مخصوص استدعا / مطالبہ / شرائط و ضوابط', 'long_text', false, 'sec_facts', 'Facts, Grounds & Relief', 'حقائق، وجوہات اور استدعا / شرائط')
  );

  // Extra template-specific fields
  for (const ef of extraFields) {
    fields.push(ef);
  }

  // 5. Witnesses (for agreements, bonds, family settlements, undertakings, affidavits where needed)
  if (includeWitnesses || profile === 'family_civil' || profile === 'affidavit_bond') {
    fields.push(
      f(`${prefix}_w1_name`, 'witness1_name', 'Witness 1 Full Name', 'گواہ نمبر 1 کا نام', 'name', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق'),
      f(`${prefix}_w1_cnic`, 'witness1_cnic', 'Witness 1 CNIC Number', 'گواہ نمبر 1 شناختی کارڈ نمبر', 'cnic', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق'),
      f(`${prefix}_w2_name`, 'witness2_name', 'Witness 2 Full Name', 'گواہ نمبر 2 کا نام', 'name', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق'),
      f(`${prefix}_w2_cnic`, 'witness2_cnic', 'Witness 2 CNIC Number', 'گواہ نمبر 2 شناختی کارڈ نمبر', 'cnic', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق')
    );
  }

  return fields;
}

export function compileCourtLegalTemplate(spec: CourtLegalDocSpec): LegalFormTemplate {
  const prefix = spec.id.replace(/[^a-z0-9]/gi, '_');
  const fields = buildCourtLegalModuleFields(
    prefix,
    spec.profile,
    spec.roles,
    spec.extraFields || [],
    Boolean(spec.includeWitnesses)
  );

  const hasP2 = !spec.roles.isSingleParty && Boolean(spec.roles.p2En && spec.roles.p2Ur);
  const hasWitnesses = Boolean(spec.includeWitnesses) || spec.profile === 'family_civil' || spec.profile === 'affidavit_bond';

  // --- URDU LEGAL DRAFT ---
  const headerBlockUr =
    spec.profile === 'court_suit' || spec.profile === 'court_application'
      ? `بعدالت جناب {{court_name}}، {{execution_city}}\nمقدمہ / حوالہ نمبر: {{case_number}}\nعنوان: {{case_title}}\n`
      : spec.profile === 'police_criminal'
      ? `بخدمت جناب {{authority_designation}}\nتھانہ / دفتر: {{police_station}}، {{execution_city}}\nحوالہ / رپٹ نمبر: {{reference_no}}\n`
      : spec.profile === 'legal_notice'
      ? `قانونی نوٹس (LEGAL NOTICE)\nحوالہ نمبر: {{notice_ref_no}} | مورخہ: {{execution_date}} | مقام: {{execution_city}}\nاز طرف / معرفت: {{advocate_name}}\n`
      : `مقامِ تحریر: {{execution_city}} | مورخہ: {{execution_date}} | عدالت / فورم: {{court_or_authority}} | حوالہ / اسٹامپ نمبر: {{stamp_paper_no}}\n`;

  const partiesBlockUr = hasP2
    ? `${spec.roles.p1Ur}: {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، موبائل {{party1_mobile}}، ساکن {{party1_address}}۔\nبنام / فریقِ دوم (${spec.roles.p2Ur}): {{party2_name}} ولد/زوجہ {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، موبائل {{party2_mobile}}، ساکن {{party2_address}}۔`
    : `${spec.roles.p1Ur}: {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، موبائل {{party1_mobile}}، ساکن {{party1_address}}۔`;

  const clausesBlockUr = spec.clausesUr.map((c, idx) => `${idx + 1}۔ ${c}`).join('\n\n');

  const witnessBlockUr = hasWitnesses
    ? `\n\nگواہ نمبر 1: {{witness1_name}} (شناختی کارڈ: {{witness1_cnic}}) — دستخط: ________________\nگواہ نمبر 2: {{witness2_name}} (شناختی کارڈ: {{witness2_cnic}}) — دستخط: ________________`
    : '';

  const sigBlockUr = hasP2 && spec.profile === 'family_civil'
    ? `\n\nدستخط ${spec.roles.p1Ur}: ________________________\nنام: {{party1_name}} | شناختی کارڈ: {{party1_cnic}}\n\nدستخط ${spec.roles.p2Ur}: ________________________\nنام: {{party2_name}} | شناختی کارڈ: {{party2_cnic}}${witnessBlockUr}\n\nمورخہ: {{execution_date}} | مقام: {{execution_city}}`
    : `\n\nالعرض / دستخط ${spec.roles.p1Ur}: ________________________\nنام: {{party1_name}} ولد/زوجہ {{party1_father}}\nشناختی کارڈ نمبر: {{party1_cnic}} | موبائل: {{party1_mobile}}${witnessBlockUr}\n\nمورخہ: {{execution_date}} | مقام: {{execution_city}}`;

  const bodyUr = `${spec.headingUr}
════════════════════════════════════════════════════════
${headerBlockUr}
موضوع / تفصیل: {{subject_matter}}
متعلقہ تاریخ: {{relevant_date}} | مالیت / رقم (اگر لاگو ہو): {{claim_amount}} روپے

${partiesBlockUr}

جنابِ عالی / تمہید:
${spec.preambleUr}

تفصیلی حقائق و بیان:
{{detailed_facts}}

شرائط، وجوہات اور قانونی نکات:
${clausesBlockUr}

مخصوص استدعا / اضافی شرائط:
{{specific_relief_or_terms}}

${spec.prayerOrClosingUr}${sigBlockUr}`;

  // --- ENGLISH LEGAL DRAFT ---
  const headerBlockEn =
    spec.profile === 'court_suit' || spec.profile === 'court_application'
      ? `IN THE COURT OF THE HONORABLE {{court_name}}, {{execution_city}}\nSuit / Case / Ref No.: {{case_number}}\nCase Title: {{case_title}}\n`
      : spec.profile === 'police_criminal'
      ? `TO:\nTHE {{authority_designation}},\n{{police_station}}, {{execution_city}}\nReference / FIR / Diary No.: {{reference_no}}\n`
      : spec.profile === 'legal_notice'
      ? `LEGAL NOTICE\nRef No.: {{notice_ref_no}} | Date: {{execution_date}} | City: {{execution_city}}\nFrom / Through Counsel: {{advocate_name}}\n`
      : `Place: {{execution_city}} | Date: {{execution_date}} | Court / Forum: {{court_or_authority}} | e-Stamp / Ref No.: {{stamp_paper_no}}\n`;

  const partiesBlockEn = hasP2
    ? `${spec.roles.p1En}: {{party1_name}}, S/o, D/o, W/o {{party1_father}}, CNIC No. {{party1_cnic}}, Mobile: {{party1_mobile}}, Resident of {{party1_address}}.\nVERSUS / TO (${spec.roles.p2En}): {{party2_name}}, S/o, D/o, W/o {{party2_father}}, CNIC No. {{party2_cnic}}, Mobile: {{party2_mobile}}, Resident of {{party2_address}}.`
    : `${spec.roles.p1En}: {{party1_name}}, S/o, D/o, W/o {{party1_father}}, CNIC No. {{party1_cnic}}, Mobile: {{party1_mobile}}, Resident of {{party1_address}}.`;

  const clausesBlockEn = spec.clausesEn.map((c, idx) => `${idx + 1}. ${c}`).join('\n\n');

  const witnessBlockEn = hasWitnesses
    ? `\n\nWITNESS 1: {{witness1_name}} (CNIC: {{witness1_cnic}}) — Signature: ________________\nWITNESS 2: {{witness2_name}} (CNIC: {{witness2_cnic}}) — Signature: ________________`
    : '';

  const sigBlockEn = hasP2 && spec.profile === 'family_civil'
    ? `\n\nSignature of ${spec.roles.p1En}: ________________________\nName: {{party1_name}} | CNIC: {{party1_cnic}}\n\nSignature of ${spec.roles.p2En}: ________________________\nName: {{party2_name}} | CNIC: {{party2_cnic}}${witnessBlockEn}\n\nDate: {{execution_date}} | Place: {{execution_city}}`
    : `\n\nSignature of ${spec.roles.p1En}: ________________________\nName: {{party1_name}} S/o, D/o, W/o {{party1_father}}\nCNIC: {{party1_cnic}} | Mobile: {{party1_mobile}}${witnessBlockEn}\n\nDate: {{execution_date}} | Place: {{execution_city}}`;

  const bodyEn = `${spec.headingEn}
════════════════════════════════════════════════════════
${headerBlockEn}
Subject / Matter: {{subject_matter}}
Relevant Date: {{relevant_date}} | Claim / Security Amount (if applicable): PKR {{claim_amount}}

${partiesBlockEn}

PREAMBLE / INTRODUCTION:
${spec.preambleEn}

STATEMENT OF FACTS & PARTICULARS:
{{detailed_facts}}

LEGAL GROUNDS, TERMS & DECLARATIONS:
${clausesBlockEn}

SPECIFIC PRAYER / TERMS / RELIEF:
{{specific_relief_or_terms}}

${spec.prayerOrClosingEn}${sigBlockEn}`;

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${spec.id}-ur`,
      label: 'Urdu Standard Legal Draft',
      label_ur: 'اردو معیاری قانونی مسودہ',
      language: 'ur',
      body_text: bodyUr,
      is_default: true,
    },
    {
      id: `${spec.id}-en`,
      label: 'English Standard Legal Draft',
      label_ur: 'انگریزی معیاری قانونی مسودہ',
      language: 'en',
      body_text: bodyEn,
      is_default: false,
    },
  ];

  return {
    id: spec.id,
    category_id: 'cat-courts',
    subcategory_id: '',
    title: spec.title,
    title_ur: spec.titleUr,
    description: spec.description,
    description_ur: spec.descriptionUr,
    language: 'ur',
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
    fixed_legal_text: bodyUr,
    body_template_ur: bodyUr,
    body_template_en: bodyEn,
    default_template_lang: 'ur',
    template_variants: variants,
    fields,
    is_court_legal_module: true,
    court_legal_category_ids: spec.categories,
    court_legal_group: spec.group,
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
  };
}
