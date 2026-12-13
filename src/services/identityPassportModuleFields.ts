import type {
  CivicIdentitySectionId,
  FormField,
  FormFieldType,
  IdentityPassportGroupCode,
  LegalFormTemplate,
} from '../types';
import { IDENTITY_PASSPORT_AUTHORITIES } from '../data/civicIdentityCategories';

export type IdentityPassportFieldProfile =
  | 'nadra_cnic'
  | 'citizenship_identity'
  | 'passport_dgi';

export interface IdentityPassportTemplateSeed {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: IdentityPassportGroupCode;
  sectionIds: CivicIdentitySectionId[];
  profile: IdentityPassportFieldProfile;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  authorityScope: string;
  authorityOptions?: readonly string[];
  defaultAuthority: string;
  subjectEn: string;
  subjectUr: string;
  purposeEn: string;
  purposeUr: string;
  factsPromptEn: string;
  factsPromptUr: string;
  reliefEn: string;
  reliefUr: string;
  attachmentsEn: string;
  attachmentsUr: string;
  isAffidavitOrDeclaration?: boolean;
}

function makeField(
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

export function buildIdentityPassportFields(seed: IdentityPassportTemplateSeed): FormField[] {
  const authList =
    seed.authorityOptions ||
    (seed.profile === 'nadra_cnic'
      ? IDENTITY_PASSPORT_AUTHORITIES.nadra
      : seed.profile === 'citizenship_identity'
        ? IDENTITY_PASSPORT_AUTHORITIES.citizenship
        : IDENTITY_PASSPORT_AUTHORITIES.passport);

  const baseFields: FormField[] = [
    makeField(
      `${seed.id}-auth`,
      'target_authority',
      'Competent Government Authority / Office',
      'مجاز سرکاری ادارہ / دفتر',
      'dropdown',
      true,
      {
        options: [...authList],
        options_ur: [...authList],
        default_value: seed.defaultAuthority,
      }
    ),
    makeField(
      `${seed.id}-city`,
      'office_city',
      'City / District / Office Location',
      'شہر / ضلع / دفتر کا مقام',
      'short_text',
      true,
      {
        placeholder: 'e.g. Islamabad / Rawalpindi / Lahore / Karachi',
        placeholder_ur: 'مثلاً: اسلام آباد / راولپنڈی / لاہور / کراچی',
      }
    ),
    makeField(
      `${seed.id}-name`,
      'applicant_name',
      'Applicant Full Name',
      'سائل / درخواست گزار کا مکمل نام',
      'name',
      true
    ),
    makeField(
      `${seed.id}-father`,
      'father_husband_name',
      'Father / Husband Name',
      'ولدیت / زوجیت',
      'father_name',
      true
    ),
    makeField(
      `${seed.id}-cnic`,
      'cnic_number',
      'CNIC / B-Form (CRC) Number',
      'شناختی کارڈ / ب فارم نمبر',
      'cnic',
      seed.profile !== 'nadra_cnic' ? false : false,
      {
        placeholder: '12345-1234567-1 (or N/A if first-time applicant)',
        placeholder_ur: '12345-1234567-1 (اگر پہلی مرتبہ ہو تو زیرِ اجراء لکھیں)',
      }
    ),
    makeField(
      `${seed.id}-dob`,
      'date_of_birth',
      'Date of Birth',
      'تاریخِ پیدائش',
      'date',
      false
    ),
    makeField(
      `${seed.id}-mobile`,
      'mobile_number',
      'Mobile Contact Number',
      'موبائل نمبر',
      'mobile',
      true
    ),
    makeField(
      `${seed.id}-addr`,
      'residential_address',
      'Current & Permanent Address',
      'موجودہ و مستقل رہائشی پتہ',
      'address',
      true
    ),
  ];

  if (seed.profile === 'nadra_cnic') {
    baseFields.push(
      makeField(
        `${seed.id}-token`,
        'reference_or_token_no',
        'NADRA Tracking / Token / Family No. (Optional)',
        'نادرا ٹریکنگ / ٹوکن / فیملی نمبر (اختیاری)',
        'short_text',
        false,
        {
          placeholder: 'e.g. Tracking ID / Family Head CNIC',
          placeholder_ur: 'مثلاً: ٹریکنگ آئی ڈی / سربراہِ خاندان شناختی کارڈ نمبر',
        }
      ),
      makeField(
        `${seed.id}-entry-old`,
        'existing_record_details',
        'Current Record / Previous Details (If Applicable)',
        'موجودہ ریکارڈ / سابقہ کوائف (اگر لاگو ہوں)',
        'short_text',
        false,
        {
          placeholder: 'e.g. Previous spelling, expiry date, or old address',
          placeholder_ur: 'مثلاً: سابقہ ہجے، تاریخِ تنسیخ، یا پرانا پتہ',
        }
      ),
      makeField(
        `${seed.id}-entry-new`,
        'requested_record_details',
        'Requested Entry / Corrected Details',
        'مطلوبہ اندراج / درست کوائف',
        'short_text',
        true,
        {
          placeholder: seed.factsPromptEn,
          placeholder_ur: seed.factsPromptUr,
        }
      )
    );
  } else if (seed.profile === 'citizenship_identity') {
    baseFields.push(
      makeField(
        `${seed.id}-cit-doc`,
        'supporting_doc_ref',
        'Supporting Identity / Birth / Educational / Domicile Reference',
        'تائیدی شناختی / پیدائش / تعلیمی / ڈومیسائل حوالہ نمبر',
        'short_text',
        false,
        {
          placeholder: 'e.g. Matric Certificate / Domicile / UC Birth Entry No.',
          placeholder_ur: 'مثلاً: میٹرک سند / ڈومیسائل / یونین کونسل پیدائش اندراج نمبر',
        }
      ),
      makeField(
        `${seed.id}-cit-old`,
        'existing_record_details',
        'Incorrect / Existing Details (If Applicable)',
        'غلط / موجودہ اندراج (اگر لاگو ہو)',
        'short_text',
        false
      ),
      makeField(
        `${seed.id}-cit-new`,
        'requested_record_details',
        'Correct / Declared Particulars',
        'درست کوائف / مصدقہ بیانِ شناخت',
        'short_text',
        true,
        {
          placeholder: seed.factsPromptEn,
          placeholder_ur: seed.factsPromptUr,
        }
      )
    );
  } else {
    baseFields.push(
      makeField(
        `${seed.id}-pp-no`,
        'passport_number',
        'Existing / Previous Passport Number (If Any)',
        'موجودہ / سابقہ پاسپورٹ نمبر (اگر ہو)',
        'short_text',
        false,
        {
          placeholder: 'e.g. AB1234567 (leave blank for first-time passport)',
          placeholder_ur: 'مثلاً: AB1234567 (نئے پاسپورٹ کی صورت میں خالی چھوڑیں)',
        }
      ),
      makeField(
        `${seed.id}-pp-cat`,
        'passport_category',
        'Passport Category / Booklet / Priority',
        'پاسپورٹ کی نوعیت / صفحات / ترجیح',
        'dropdown',
        true,
        {
          options: [
            'Ordinary Machine Readable Passport (MRP) — 36 Pages (5 / 10 Years)',
            'Ordinary Machine Readable Passport (MRP) — 72 Pages (5 / 10 Years)',
            'Ordinary Machine Readable Passport (MRP) — 100 Pages (5 / 10 Years)',
            'e-Passport (Biometric Electronic Passport) — Normal / Urgent / Fast Track',
            'Official / Government Service Passport (With Department NOC)',
          ],
          options_ur: [
            'عام مشین ریڈ ایبل پاسپورٹ (36 صفحات — 5 / 10 سال)',
            'عام مشین ریڈ ایبل پاسپورٹ (72 صفحات — 5 / 10 سال)',
            'عام مشین ریڈ ایبل پاسپورٹ (100 صفحات — 5 / 10 سال)',
            'ای-پاسپورٹ (بائیومیٹرک الیکٹرانک پاسپورٹ — نارمل / ارجنٹ / فاسٹ ٹریک)',
            'سرکاری / آفیشل پاسپورٹ (محکمہ جاتی NOC کے ساتھ)',
          ],
          default_value: 'Ordinary Machine Readable Passport (MRP) — 36 Pages (5 / 10 Years)',
        }
      ),
      makeField(
        `${seed.id}-pp-ref`,
        'requested_record_details',
        'Specific Request / Correction / Police Report / Authorized Collector Details',
        'مخصوص تفصیل / درستگی / رپٹ نمبر / مجاز وصول کنندہ کے کوائف',
        'short_text',
        true,
        {
          placeholder: seed.factsPromptEn,
          placeholder_ur: seed.factsPromptUr,
        }
      )
    );
  }

  baseFields.push(
    makeField(
      `${seed.id}-facts`,
      'detailed_facts',
      'Detailed Statement of Facts & Grounds',
      'مکمل تفصیل، وجوہات اور قانونی بنیاد',
      'long_text',
      true,
      {
        placeholder: seed.factsPromptEn,
        placeholder_ur: seed.factsPromptUr,
      }
    ),
    makeField(
      `${seed.id}-date`,
      'application_date',
      'Date',
      'تاریخ',
      'date',
      true
    )
  );

  return baseFields;
}

function buildUrduBody(seed: IdentityPassportTemplateSeed): string {
  const extraRefLine =
    seed.profile === 'nadra_cnic'
      ? `نادرا ٹریکنگ / فیملی حوالہ: {{reference_or_token_no}}\nموجودہ / سابقہ اندراج: {{existing_record_details}}\nمطلوبہ / درست کوائف: {{requested_record_details}}`
      : seed.profile === 'citizenship_identity'
        ? `تائیدی دستاویز حوالہ: {{supporting_doc_ref}}\nموجودہ / غلط اندراج (اگر لاگو ہو): {{existing_record_details}}\nدرست / مصدقہ کوائف: {{requested_record_details}}`
        : `پاسپورٹ نمبر (اگر موجود ہو): {{passport_number}}\nپاسپورٹ کی نوعیت / صفحات: {{passport_category}}\nمخصوص تفصیل / درستگی / حوالہ: {{requested_record_details}}`;

  if (seed.isAffidavitOrDeclaration) {
    return `بسم اللہ الرحمٰن الرحیم

${seed.title_ur}
(مجاز ادارہ / فورم: {{target_authority}}، {{office_city}})

منکہ {{applicant_name}} ولد/زوجہ {{father_husband_name}}، شناختی کارڈ / ب فارم نمبر {{cnic_number}}، تاریخِ پیدائش {{date_of_birth}}، موبائل نمبر {{mobile_number}}، مستقل و موجودہ ساکن {{residential_address}} کا/کی پاکستانی شہری ہوں۔

اپنے مکمل ہوش و حواس اور آزاد مرضی سے حلفیہ اقرار و بیان تحریر کرتا/کرتی ہوں کہ:

1۔ یہ کہ من مقر مندرجہ بالا پتہ کا/کی مستقل رہائشی اور قانوناً مجاز درخواست گزار ہے اور یہ تحریری بیان ${seed.purposeUr} کے لیے مرتب کیا جا رہا ہے۔

2۔ متعلقہ شناختی و ریکارڈ تفصیلات درج ذیل ہیں:
${extraRefLine}

3۔ تفصیلات و وجوہات:
{{detailed_facts}}

4۔ یہ کہ اس بیان میں درج تمام کوائف میرے ذاتی علم و یقین کے مطابق بالکل درست اور سچ ہیں، کوئی حقیقت مخفی نہیں رکھی گئی، اور کسی غلط بیانی کی صورت میں من مقر پاکستان کے مروجہ قوانین کے تحت مکمل ذمہ دار ہوگا/ہوگی۔

لف دستاویزات: ${seed.attachmentsUr}

المقر / بیان کنندہ: {{applicant_name}}
ولدیت / زوجیت: {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{application_date}}

تصدیق: حلفاً تصدیق کیا جاتا ہے کہ بالا مندرجات میرے علم و یقین کے مطابق درست ہیں۔
اوتھ کمشنر / نوٹری پبلک / مجاز افسر کی مہر و دستخط: ________________________

نوٹ (قانونی وضاحت): یہ ایک نجی طور پر تیار کردہ معاون قانونی مسودہ / بیان ہے؛ حتمی شناختی کارڈ، شہریت یا پاسپورٹ کا اجراء اور بائیومیٹرک تصدیق صرف مجاز سرکاری ادارے (NADRA / DGI&P / وزارتِ داخلہ) کے سرکاری فارمز اور طریقہ کار کے تابع ہے۔`;
  }

  return `بسم اللہ الرحمٰن الرحیم

بخدمت جناب {{target_authority}}، {{office_city}}

عنوان: ${seed.subjectUr}

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_husband_name}}، شناختی کارڈ / ب فارم نمبر {{cnic_number}}، تاریخِ پیدائش {{date_of_birth}}، موبائل نمبر {{mobile_number}}، ساکن {{residential_address}} کا/کی مستقل شہری ہے۔

1۔ گزارش ہے کہ سائل کو ${seed.purposeUr} کی اشد ضرورت ہے جس کے لیے یہ درخواست بمعہ متعلقہ تائیدی کاغذات جناب کے روبرو پیش کی جا رہی ہے۔

2۔ بنیادی ریکارڈ اور درخواست کی تفصیل درج ذیل ہے:
${extraRefLine}

3۔ مکمل واقعات و وجوہات:
{{detailed_facts}}

4۔ یہ کہ سائل کی جانب سے فراہم کردہ تمام کوائف اور منسلک کاغذات درست اور مصدقہ ہیں، اور سائل مجاز ادارے کے مقررہ سرکاری فارم، بائیومیٹرک تصدیق اور سرکاری فیس چالان کی تمام شرائط پوری کرنے کے لیے تیار ہے۔

5۔ منسلک دستاویزات: ${seed.attachmentsUr}

استدعا:
لہٰذا جناب عالی سے مؤدبانہ استدعا ہے کہ سائل کی درخواست ہٰذا پر ہمدردانہ غور فرماتے ہوئے ${seed.reliefUr} کے احکامات صادر فرمائے جاویں۔ عین نوازش ہوگی۔

العارض / درخواست گزار:
نام: {{applicant_name}}
ولدیت / زوجیت: {{father_husband_name}}
شناختی کارڈ / ب فارم نمبر: {{cnic_number}}
موبائل نمبر: {{mobile_number}}
پتہ: {{residential_address}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{application_date}}

قانونی وضاحت: یہ ایک معاون تحریری درخواست کا مسودہ ہے؛ قومی شناختی کارڈ (CNIC/SNIC/CRC/FRC)، شہریت اور پاسپورٹ کا حتمی اجراء، تصدیق یا ترمیم صرف مجاز سرکاری ادارے (${seed.authorityScope}) کے سرکاری پورٹل، بائیومیٹرک اور قانونی قواعد کے مطابق ہوگی۔`;
}

function buildEnglishBody(seed: IdentityPassportTemplateSeed): string {
  const extraRefLine =
    seed.profile === 'nadra_cnic'
      ? `NADRA Tracking / Token / Family Ref: {{reference_or_token_no}}\nExisting / Previous Record: {{existing_record_details}}\nRequested / Corrected Particulars: {{requested_record_details}}`
      : seed.profile === 'citizenship_identity'
        ? `Supporting Document Reference: {{supporting_doc_ref}}\nExisting / Incorrect Entry (if applicable): {{existing_record_details}}\nCorrect / Declared Particulars: {{requested_record_details}}`
        : `Passport Number (if applicable): {{passport_number}}\nPassport Category / Booklet: {{passport_category}}\nSpecific Request / Reference Details: {{requested_record_details}}`;

  if (seed.isAffidavitOrDeclaration) {
    return `${seed.title.toUpperCase()}
(For Submission Before: {{target_authority}}, {{office_city}})

I, {{applicant_name}}, S/o / D/o / W/o {{father_husband_name}}, holder of CNIC / B-Form No. {{cnic_number}}, Date of Birth {{date_of_birth}}, Mobile No. {{mobile_number}}, residing at {{residential_address}}, do hereby solemnly affirm and declare on oath as under:

1. That I am a bona fide resident at the address stated above and execute this solemn declaration for ${seed.purposeEn}.

2. That the relevant identification and record details are stated below:
${extraRefLine}

3. Detailed Facts & Grounds:
{{detailed_facts}}

4. That the contents of this declaration/affidavit are true and correct to the best of my personal knowledge and belief, nothing material has been concealed, and I undertake full legal responsibility under the applicable laws of Pakistan in the event of any misstatement.

Supporting Enclosures: ${seed.attachmentsEn}

DEPONENT / DECLARANT:
Name: {{applicant_name}}
Father / Husband Name: {{father_husband_name}}
CNIC / B-Form No.: {{cnic_number}}
Signature / Thumb Impression: ________________________
Date: {{application_date}}

VERIFICATION: Verified on oath that the contents stated above are true and correct to the best of my knowledge and belief.
Attestation by Oath Commissioner / Notary Public / Competent Officer: ________________________

Legal Notice: This is a privately prepared supporting legal draft/declaration. Official issuance, modification, biometric verification, or registration of CNIC, Citizenship, or Passport remains exclusively within the statutory authority of ${seed.authorityScope} upon official forms and prescribed procedures.`;
  }

  return `To,
{{target_authority}},
{{office_city}}.

Subject: ${seed.subjectEn}

Respected Sir / Madam,

With due respect, I, {{applicant_name}}, S/o / D/o / W/o {{father_husband_name}}, CNIC / B-Form No. {{cnic_number}}, Date of Birth {{date_of_birth}}, Contact No. {{mobile_number}}, residing at {{residential_address}}, most respectfully submit as under:

1. That I am submitting this formal application for ${seed.purposeEn}, along with all requisite supporting documentation for your kind verification and necessary action.

2. Relevant Record & Application Particulars:
${extraRefLine}

3. Detailed Grounds & Facts:
{{detailed_facts}}

4. That all particulars furnished herein are accurate and supported by verifiable documents, and I am ready to complete official biometric verification, statutory forms, and prescribed government fee challan requirements before your office.

5. Enclosures Attached: ${seed.attachmentsEn}

PRAYER:
It is, therefore, respectfully requested that necessary orders may kindly be passed for ${seed.reliefEn} in accordance with the applicable rules and policy.

Yours faithfully,

Applicant Name: {{applicant_name}}
Father / Husband Name: {{father_husband_name}}
CNIC / B-Form No.: {{cnic_number}}
Mobile No.: {{mobile_number}}
Address: {{residential_address}}
Signature / Thumb Impression: ________________________
Date: {{application_date}}

Statutory Disclaimer: This is a privately prepared supporting application draft. Official processing, biometric capture, and final issuance/correction of CNIC, Citizenship, or Passport remain exclusively subject to the statutory rules, official forms, and verification procedures of ${seed.authorityScope}.`;
}

export function compileIdentityPassportTemplate(
  seed: IdentityPassportTemplateSeed
): LegalFormTemplate {
  const bodyUr = buildUrduBody(seed);
  const bodyEn = buildEnglishBody(seed);

  return {
    id: seed.id,
    category_id: 'cat-civic',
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
        label_ur: 'اردو قانونی مسودہ',
        language: 'ur',
        body_text: bodyUr,
        is_default: true,
      },
      {
        id: `${seed.id}-var-en`,
        label: 'English Formal Draft',
        label_ur: 'انگریزی سرکاری مسودہ',
        language: 'en',
        body_text: bodyEn,
        is_default: false,
      },
    ],
    fields: buildIdentityPassportFields(seed),
    is_identity_passport_module: true,
    civic_identity_section_ids: seed.sectionIds,
    identity_passport_group: seed.group,
    identity_authority_scope: seed.authorityScope,
    serial_code: seed.serialCode,
    display_order: seed.displayOrder,
    protected_system_template: true,
    created_by_admin: true,
  };
}
