import type {
  FormField,
  LegalFormTemplate,
  PropertyTemplateVariant,
  RevenueDeptDocCategoryId,
  RevenueDeptGroupCode,
} from '../types';
import { PAKISTAN_REVENUE_PROVINCES } from '../data/revenueDeptCategories';

export type RevenueDeptFieldProfile =
  | 'patwari_copy'
  | 'patwari_mutation'
  | 'patwari_correction'
  | 'girdawar_verify'
  | 'tehsildar_action'
  | 'ac_admin_complaint'
  | 'ac_quasi_judicial'
  | 'partition_demarcation'
  | 'maps_survey'
  | 'revenue_court_appeal'
  | 'other_revenue_assessment'
  | 'affidavit_undertaking';

export type RevenueDeptDocFormat =
  | 'rev_application'
  | 'rev_complaint'
  | 'rev_reply'
  | 'rev_ac_filing'
  | 'rev_partition_filing'
  | 'rev_survey_report'
  | 'rev_court_pleading'
  | 'rev_affidavit';

export interface RevenueDeptTemplateSeed {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: RevenueDeptGroupCode;
  categoryIds: RevenueDeptDocCategoryId[];
  profile: RevenueDeptFieldProfile;
  docFormat: RevenueDeptDocFormat;
  authorityLevel: string;
  authorityScopeUr: string;
  authorityScopeEn: string;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  subjectUr: string;
  subjectEn: string;
  openingUr: string;
  openingEn: string;
  clausesUr: string[];
  clausesEn: string[];
  closingUr: string;
  closingEn: string;
  defaultOfficer?: string;
}

const OFFICER_OPTIONS_BY_PROFILE: Record<RevenueDeptFieldProfile, string[]> = {
  patwari_copy: [
    'Halqa Patwari (حلقہ پٹواری — پنجاب / کے پی / بلوچستان / اسلام آباد)',
    'Arazi Record Center (ARC / PLRA — پنجاب اراضی ریکارڈ سینٹر)',
    'Tapo Tapedar (تپہ تپیدار — سندھ)',
    'Service Delivery Center / Revenue Record Room (ریونیو ریکارڈ روم)',
  ],
  patwari_mutation: [
    'Halqa Patwari (حلقہ پٹواری — اندراجِ انتقال پرت پٹوار)',
    'Arazi Record Center / Land Record Officer (ARC / LRO — پنجاب)',
    'Tapo Tapedar / Mukhtiarkar Office (تپیدار / دفتر مختیارکار — سندھ)',
    'Tehsil Revenue Office / Patwar Khana (تحصیل ریونیو آفس)',
  ],
  patwari_correction: [
    'Halqa Patwari (حلقہ پٹواری — رپورٹ و فرد بدر تجویز)',
    'Arazi Record Center / Assistant Director Land Records (ARC / ADLR)',
    'Tapo Tapedar (تپیدار — سندھ)',
    'Tehsildar / Revenue Officer (برائے منظوری فرد بدر)',
  ],
  girdawar_verify: [
    'Circle Girdawar / Kanungo (گرداور حلقہ / قانونگو)',
    'Office Kanungo / Sadar Kanungo (آفس قانونگو / صدر قانونگو)',
    'Supervising Tapedar (سپروائزنگ تپیدار — سندھ)',
    'Field Kanungo (فیلڈ قانونگو)',
  ],
  tehsildar_action: [
    'Tehsildar / Assistant Collector Grade-II (تحصیلدار)',
    'Naib Tehsildar / Revenue Officer (نائب تحصیلدار)',
    'Mukhtiarkar (مختیارکار — سندھ)',
    'Assistant Collector Grade-I (جہاں اختیارات مفوض ہوں)',
  ],
  ac_admin_complaint: [
    'Assistant Commissioner (AC) — Sub-Divisional Revenue & Administrative Authority (اسسٹنٹ کمشنر)',
    'Assistant Commissioner / Sub-Divisional Magistrate (اسسٹنٹ کمشنر سب ڈویژن)',
    'Assistant Commissioner (ICT / Islamabad / Tehsil Sub-Division)',
  ],
  ac_quasi_judicial: [
    'Assistant Commissioner / Assistant Collector Grade-I (اسسٹنٹ کمشنر / اسسٹنٹ کلکٹر درجہ اول)',
    'Assistant Commissioner (Review of Own Order / Delegated Revenue Jurisdiction)',
    'Deputy Commissioner / District Collector (جہاں قانوناً اپیل کلکٹر کو دائر ہو)',
  ],
  partition_demarcation: [
    'Assistant Collector Grade-I / Assistant Commissioner (اسسٹنٹ کلکٹر درجہ اول / اسسٹنٹ کمشنر)',
    'Tehsildar / Assistant Collector Grade-II (تحصیلدار / مجاز افسرِ مال)',
    'Mukhtiarkar / Assistant Commissioner (سندھ — مختیارکار / اسسٹنٹ کمشنر)',
    'Girdawar / Kanungo Field Demarcation Team (گرداور / قانونگو حدبراری)',
  ],
  maps_survey: [
    'Halqa Patwari / Patwar Khana (حلقہ پٹواری — عکس شجرہ و مساوی)',
    'Office Kanungo / Sadar Kanungo (آفس قانونگو / صدر قانونگو — ریکارڈ روم)',
    'Circle Girdawar / Revenue Survey Staff (گرداور / سروے عملہ)',
    'Tehsildar / Mukhtiarkar / Settlement Officer (تحصیلدار / مختیارکار / بندوبست افسر)',
  ],
  revenue_court_appeal: [
    'District Collector / Deputy Commissioner / ADCR (کلکٹر ضلع / ایڈیشنل ڈپٹی کمشنر ریونیو — اپیل فورم)',
    'Divisional Commissioner (کمشنر ڈویژن — ثانی اپیل / نگرانی فورم)',
    'Board of Revenue (BOR — بورڈ آف ریونیو — نگرانی / حتمی ریونیو فورم)',
    'Assistant Commissioner / Assistant Collector Grade-I (صرف جہاں صوبائی قانوناً قابلِ سماعت ہو)',
    'Tehsildar / Revenue Court (تحصیلدار / مجاز ریونیو عدالت)',
  ],
  other_revenue_assessment: [
    'Tehsildar / Mukhtiarkar (تحصیلدار / مختیارکار — وصولی مالیہ و سرکاری اراضی)',
    'Assistant Commissioner (AC) (اسسٹنٹ کمشنر)',
    'Deputy Commissioner / District Collector (ڈپٹی کمشنر / کلکٹر ضلع)',
    'Board of Revenue / Provincial Land Record Authority (BOR / PLRA)',
  ],
  affidavit_undertaking: [
    'Before Concerned Revenue Officer / Revenue Court (روبرو مجاز افسرِ مال / ریونیو عدالت)',
    'Assistant Commissioner / Assistant Collector Grade-I (روبرو اسسٹنٹ کمشنر)',
    'Tehsildar / Naib Tehsildar / Mukhtiarkar (روبرو تحصیلدار / مختیارکار)',
    'District Collector / ADCR / Commissioner / BOR (روبرو کلکٹر / کمشنر / بورڈ آف ریونیو)',
  ],
};

function makeField(
  id: string,
  key: string,
  label: string,
  label_ur: string,
  field_type: FormField['field_type'],
  required: boolean,
  placeholder?: string,
  placeholder_ur?: string,
  options?: string[],
  default_value?: string
): FormField {
  return {
    id,
    placeholder_key: key,
    label,
    label_ur,
    field_type,
    required,
    placeholder,
    placeholder_ur,
    options,
    default_value,
  };
}

export function buildRevenueDeptFields(
  profile: RevenueDeptFieldProfile,
  defaultOfficer?: string
): FormField[] {
  const fields: FormField[] = [];
  const officerOpts = OFFICER_OPTIONS_BY_PROFILE[profile];
  const officerDefault = defaultOfficer || officerOpts[0];

  const add = (
    key: string,
    label: string,
    label_ur: string,
    field_type: FormField['field_type'],
    required: boolean,
    placeholder?: string,
    placeholder_ur?: string,
    options?: string[],
    default_value?: string
  ) => {
    fields.push(
      makeField(
        `rev_f_${key}`,
        key,
        label,
        label_ur,
        field_type,
        required,
        placeholder,
        placeholder_ur,
        options,
        default_value
      )
    );
  };

  // Core Jurisdiction & Concerned Revenue Officer (always shown first)
  add(
    'province',
    'Province / Revenue Jurisdiction',
    'صوبہ / ریونیو دائرہ اختیار',
    'dropdown',
    true,
    undefined,
    undefined,
    PAKISTAN_REVENUE_PROVINCES,
    PAKISTAN_REVENUE_PROVINCES[0]
  );
  add(
    'relevant_revenue_officer',
    'Concerned Revenue Officer / Forum',
    'متعلقہ مجاز افسرِ مال / فورم',
    'dropdown',
    true,
    undefined,
    undefined,
    officerOpts,
    officerDefault
  );

  // Applicant Identity (always required)
  add('applicant_name', 'Applicant Full Name', 'درخواست گزار کا مکمل نام', 'name', true, 'e.g. Muhammad Afzal', 'مثلاً محمد افضل');
  add('father_husband_name', 'Father / Husband Name', 'والد / شوہر کا نام', 'father_name', true, 'e.g. Allah Ditta', 'مثلاً اللہ دتہ');
  add('cnic_number', 'CNIC Number', 'شناختی کارڈ نمبر', 'cnic', true, '35202-1234567-1', '35202-1234567-1');
  add('mobile_number', 'Mobile Number', 'موبائل نمبر', 'mobile', true, '0300-1234567', '0300-1234567');

  // Revenue Estate / Mauza / Deh Location (always required)
  add('district', 'District', 'ضلع', 'short_text', true, 'e.g. Lahore / Hyderabad / Peshawar', 'مثلاً لاہور / ملتان / پشاور');
  add('tehsil', 'Tehsil / Taluka / Sub-Division', 'تحصیل / تعلقہ / سب ڈویژن', 'short_text', true, 'e.g. Tehsil Cantt / Taluka Qasimabad', 'مثلاً تحصیل کینٹ / تعلقہ قاسم آباد');
  add('mauza', 'Mauza / Deh / Village Estate', 'موضع / دیہہ / چک', 'short_text', true, 'e.g. Mauza Shahdara / Deh Seri', 'مثلاً موضع شاہدرہ / چک نمبر 45');

  // Hadbast Number (relevant for estate records, demarcation, maps, assessment)
  if (
    profile === 'patwari_copy' ||
    profile === 'patwari_mutation' ||
    profile === 'patwari_correction' ||
    profile === 'girdawar_verify' ||
    profile === 'tehsildar_action' ||
    profile === 'ac_admin_complaint' ||
    profile === 'partition_demarcation' ||
    profile === 'maps_survey' ||
    profile === 'other_revenue_assessment'
  ) {
    add('hadbast_number', 'Hadbast Number', 'حدبست نمبر', 'short_text', false, 'e.g. 114', 'مثلاً 114');
  }

  // Land Revenue Record Identifiers (tailored)
  add('khewat_number', 'Khewat Number', 'کھیوٹ نمبر', 'short_text', false, 'e.g. 42', 'مثلاً 42');
  add('khata_number', 'Khata Number', 'کھاتہ نمبر', 'short_text', false, 'e.g. 78', 'مثلاً 78');

  if (
    profile === 'patwari_copy' ||
    profile === 'patwari_correction' ||
    profile === 'partition_demarcation'
  ) {
    add('khatooni_number', 'Khatooni Number', 'کھتونی نمبر', 'short_text', false, 'e.g. 125', 'مثلاً 125');
  }

  add('khasra_number', 'Khasra / Survey / Block Number', 'خسرہ / سروے نمبر', 'short_text', true, 'e.g. 312/1, 313, 314', 'مثلاً 312/1، 313، 314');

  // Land Area & Share (tailored to mutation, partition, maps, tehsildar, assessment, affidavit)
  if (
    profile === 'patwari_mutation' ||
    profile === 'girdawar_verify' ||
    profile === 'tehsildar_action' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'partition_demarcation' ||
    profile === 'maps_survey' ||
    profile === 'other_revenue_assessment' ||
    profile === 'affidavit_undertaking'
  ) {
    add('total_land_area', 'Total Land Area (Kanal / Marla / Acre / Ghunta)', 'کل رقبہ اراضی (کنال / مرلہ / ایکڑ)', 'short_text', false, 'e.g. 8 Kanal 12 Marla', 'مثلاً 8 کنال 12 مرلہ');
  }

  if (
    profile === 'patwari_mutation' ||
    profile === 'tehsildar_action' ||
    profile === 'partition_demarcation' ||
    profile === 'affidavit_undertaking'
  ) {
    add('applicant_share', "Applicant's Share / Hissa", 'درخواست گزار کا حصہ (بقدر حصہ)', 'short_text', false, 'e.g. 1/4 share (2 Kanal 3 Marla)', 'مثلاً 1/4 حصہ (2 کنال 3 مرلہ)');
  }

  if (
    profile === 'ac_admin_complaint' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'partition_demarcation' ||
    profile === 'maps_survey' ||
    profile === 'revenue_court_appeal'
  ) {
    add('disputed_area', 'Disputed / Subject Area (if applicable)', 'متنازعہ / زیرِ بحث رقبہ (اگر لاگو ہو)', 'short_text', false, 'e.g. 1 Kanal 5 Marla on northern boundary', 'مثلاً شمالی جانب 1 کنال 5 مرلہ');
  }

  // Ownership & Jamabandi Year
  if (
    profile === 'patwari_mutation' ||
    profile === 'patwari_correction' ||
    profile === 'tehsildar_action' ||
    profile === 'partition_demarcation' ||
    profile === 'other_revenue_assessment'
  ) {
    add('ownership_details', 'Ownership / Title Summary (as per Revenue Record)', 'تفصیلِ ملکیت / کھاتہ حیثیت', 'short_text', false, 'e.g. Recorded co-sharer / legal heir / vendee', 'مثلاً شریک کھاتہ مالک / قانونی وارث / مشتری');
  }

  if (
    profile === 'patwari_copy' ||
    profile === 'patwari_mutation' ||
    profile === 'patwari_correction' ||
    profile === 'girdawar_verify' ||
    profile === 'partition_demarcation' ||
    profile === 'maps_survey' ||
    profile === 'other_revenue_assessment'
  ) {
    add('jamabandi_year', 'Jamabandi / Register Haqdaran Year', 'سالِ جمعبندی / رجسٹر حقداران', 'short_text', false, 'e.g. 2021-2022', 'مثلاً 2021-2022');
  }

  // Mutation Number & Date (only for mutation/verification/quasi-judicial/appeals)
  if (
    profile === 'patwari_mutation' ||
    profile === 'girdawar_verify' ||
    profile === 'tehsildar_action' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'revenue_court_appeal' ||
    profile === 'affidavit_undertaking'
  ) {
    add('mutation_number', 'Mutation (Intiqal) Number', 'انتقال نمبر (اگر لاگو ہو)', 'short_text', false, 'e.g. Intiqal No. 4521', 'مثلاً انتقال نمبر 4521');
  }

  if (profile === 'patwari_mutation' || profile === 'tehsildar_action') {
    add('mutation_date', 'Mutation / Deed Date', 'تاریخِ انتقال / دستاویز', 'date', false);
  }

  // Procedural / Notice / Order / Previous Application Numbers (tailored)
  if (
    profile === 'patwari_correction' ||
    profile === 'girdawar_verify' ||
    profile === 'ac_admin_complaint' ||
    profile === 'revenue_court_appeal'
  ) {
    add('previous_application_number', 'Previous Application / Diary / Case No.', 'سابقہ درخواست / ڈائری / کیس نمبر', 'short_text', false, 'e.g. Diary No. 892/R', 'مثلاً ڈائری نمبر 892/R');
  }

  if (
    profile === 'tehsildar_action' ||
    profile === 'ac_admin_complaint' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'partition_demarcation' ||
    profile === 'revenue_court_appeal' ||
    profile === 'other_revenue_assessment'
  ) {
    add('notice_number', 'Notice / Demand / Summons No. (if any)', 'نوٹس / طلبی / ڈیمانڈ نمبر (اگر ہو)', 'short_text', false, 'e.g. Notice No. AC/Rev/215', 'مثلاً نوٹس نمبر AC/Rev/215');
  }

  if (
    profile === 'ac_admin_complaint' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'partition_demarcation' ||
    profile === 'revenue_court_appeal'
  ) {
    add('order_number', 'Impugned / Subject Order No. & Date (if any)', 'زیرِ بحث حکم نمبر و تاریخ (اگر ہو)', 'short_text', false, 'e.g. Order dated 14-05-2025', 'مثلاً حکم مورخہ 14-05-2025');
  }

  // Opposite Party / Respondent (only for disputes, complaints, partition, appeals)
  if (
    profile === 'patwari_mutation' ||
    profile === 'tehsildar_action' ||
    profile === 'ac_admin_complaint' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'partition_demarcation' ||
    profile === 'revenue_court_appeal'
  ) {
    add(
      'opposite_party_details',
      'Opposite Party / Co-Sharers / Respondent Details',
      'فریقِ مخالف / شریک کھاتہ داران / متعلقہ اہلکار کوائف',
      'short_text',
      false,
      'Name, parentage, designation/address of respondent',
      'فریقِ مخالف یا متعلقہ اہلکار کا نام، ولدیت/عہدہ و پتہ'
    );
  }

  // Custom Subject Override (for AC & Appeals)
  if (
    profile === 'ac_admin_complaint' ||
    profile === 'ac_quasi_judicial' ||
    profile === 'revenue_court_appeal'
  ) {
    add(
      'application_subject',
      'Specific Subject / Brief Matter Heading',
      'مخصوص عنوانِ درخواست (اگر اضافہ مطلوب ہو)',
      'short_text',
      false,
      'Optional specific heading or case title',
      'مخصوص عنوان یا کیس کا مختصر حوالہ (اختیاری)'
    );
  }

  // Main Facts / Grounds / Details (always present)
  add(
    'specific_details',
    'Factual Grounds, Particulars & Prayer Details',
    'تفصیلی واقعات، وجوہات اور مطلوبہ دادرسی',
    'long_text',
    true,
    'Describe exact factual background, discrepancy, boundary issue, or relief sought...',
    'مکمل واقعات، ریکارڈ کی غلطی، حدبراری/تقسیم کی تفصیل یا مطلوبہ قانونی کارروائی تحریر کریں...'
  );

  // Supporting Documents (except affidavit where sworn statement is primary)
  if (profile !== 'affidavit_undertaking') {
    add(
      'supporting_documents',
      'Attached Supporting Documents',
      'منسلک ثبوت اور دستاویزات',
      'short_text',
      false,
      'e.g. Copy of CNIC, Fard, Jamabandi, Mutation, Registered Deed, Site Sketch',
      'مثلاً نقل شناختی کارڈ، فرد، جمعبندی، انتقال، رجسٹری، نقشہ وغیرہ'
    );
  }

  // Date of Filing / Execution
  add('application_date', 'Date', 'تاریخ', 'date', true);

  return fields;
}

function buildUrduBody(seed: RevenueDeptTemplateSeed): string {
  const numberedClauses = seed.clausesUr
    .map((c, idx) => `${idx + 1}. ${c}`)
    .join('\n\n');

  const legalNoticeUr = `قانونی و دائرہ اختیار کی وضاحت:
• شناخت: یہ پورٹل کا تیار کردہ درخواست/عرضی مسودہ ہے، جو سرکاری محکمانہ فارم، تصدیق شدہ فرد یا سرکاری سرٹیفکیٹ کا متبادل نہیں۔
• افسرِ مال کا دائرہ اختیار (${seed.authorityScopeUr}): پٹواری، گرداور/قانونگو، نائب تحصیلدار، تحصیلدار/مختیارکار، اسسٹنٹ کمشنر، کلکٹر ضلع، کمشنر اور بورڈ آف ریونیو کے اختیارات متعلقہ صوبائی لینڈ ریونیو ایکٹ کے تحت الگ الگ متعین ہیں۔
• ریونیو عدالت بمقابلہ سول عدالت: ریونیو حکام صرف اراضی ریکارڈ، انتقالات، زرعی اراضی کی تقسیم، حدبراری اور مالیہ امور کی حد تک مجاز ہیں؛ ملکیت کے مستقل تعین (Declaration of Title)، رجسٹرڈ دستاویز کی منسوخی یا حکمِ امتناعی دوامی کا اختیار صرف مجاز سول عدالت کو حاصل ہے۔
• اپیل/نگرانی اور فیس: متعلقہ صوبائی قانون ({{province}}) کے تحت مقررہ میعاد، سرکاری فیس اور مجاز اپیلیٹ فورم کی تصدیق داخل کرنے سے قبل لازم ہے۔`;

  if (seed.docFormat === 'rev_affidavit') {
    return `بسم اللہ الرحمٰن الرحیم

${seed.title_ur}
روبرو: {{relevant_revenue_officer}}
صوبہ / دائرہ اختیار: {{province}}
ضلع: {{district}} | تحصیل/تعلقہ: {{tehsil}} | موضع/دیہہ: {{mauza}}

منکہ {{applicant_name}} ولد/زوجہ {{father_husband_name}}، شناختی کارڈ نمبر {{cnic_number}}، موبائل نمبر {{mobile_number}}، ساکن موضع {{mauza}}، تحصیل {{tehsil}}، ضلع {{district}} بقائمی ہوش و حواسِ خمسہ و بلا جبر و اکراہ حلفاً بیان کرتا/کرتی ہوں:

1. ${seed.openingUr}

اراضی و مقدمہ کے کوائف:
• کھیوٹ نمبر: {{khewat_number}} | کھاتہ نمبر: {{khata_number}} | خسرہ نمبر: {{khasra_number}}
• کل رقبہ: {{total_land_area}} | حصہ: {{applicant_share}} | انتقال/کیس نمبر: {{mutation_number}}

حلفیہ بیانات و اقرار:
${numberedClauses}

مخصوص تفصیل و بیان:
{{specific_details}}

${seed.closingUr}

تصدیق:
میں حلفاً تصدیق کرتا/کرتی ہوں کہ مندرجاتِ بالا از ابتدا تا انتہا میرے علم و یقین کے مطابق بالکل درست اور سچ ہیں اور اس میں کوئی امر مخفی نہیں رکھا گیا۔

المشتہر / بیان حلفی دہندہ: ________________________
نام: {{applicant_name}} ولد/زوجہ {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}} | موبائل: {{mobile_number}}
مورخہ: {{application_date}}

${legalNoticeUr}`;
  }

  if (seed.docFormat === 'rev_survey_report') {
    return `بسم اللہ الرحمٰن الرحیم

محکمہ مال ({{province}})
ضلع: {{district}} | تحصیل/تعلقہ: {{tehsil}} | موضع/دیہہ: {{mauza}} | حدبست نمبر: {{hadbast_number}}
بخدمت / بواسطہ: {{relevant_revenue_officer}}
مورخہ: {{application_date}}

عنوان: ${seed.subjectUr}

درخواست گزار / متعلقہ مالک کے کوائف:
• نام: {{applicant_name}} ولد/زوجہ {{father_husband_name}} | شناختی کارڈ: {{cnic_number}} | موبائل: {{mobile_number}}

اراضی، خسرہ و سروے کوائف:
• کھیوٹ نمبر: {{khewat_number}} | کھاتہ نمبر: {{khata_number}} | خسرہ / سروے نمبر: {{khasra_number}}
• کل رقبہ اراضی: {{total_land_area}} | زیرِ بحث / متنازعہ رقبہ: {{disputed_area}} | سالِ جمعبندی: {{jamabandi_year}}

تمہید و مقاصد:
${seed.openingUr}

تکنیکی و محکمانہ نکات:
${numberedClauses}

پیمائش، حدود اربعہ و ریکارڈ کی تفصیل:
{{specific_details}}

منسلک دستاویزات: {{supporting_documents}}

${seed.closingUr}

دستخط درخواست گزار / مرتب کنندہ: ________________________
نام: {{applicant_name}} ({{cnic_number}}) | مورخہ: {{application_date}}

تصدیق و مہر متعلقہ ریونیو افسر (اگر لاگو ہو): ________________________ ({{relevant_revenue_officer}})

${legalNoticeUr}`;
  }

  if (seed.docFormat === 'rev_court_pleading') {
    return `بسم اللہ الرحمٰن الرحیم

بعدالت / بخدمت جناب: {{relevant_revenue_officer}}
صوبہ / دائرہ اختیار: {{province}}
ضلع: {{district}} | تحصیل/تعلقہ: {{tehsil}}

عنوان: ${seed.subjectUr} {{application_subject}}

درخواست گزار / اپیل کنندہ: {{applicant_name}} ولد/زوجہ {{father_husband_name}}، شناختی کارڈ نمبر {{cnic_number}}، موبائل {{mobile_number}}، ساکن موضع {{mauza}}، تحصیل {{tehsil}}، ضلع {{district}}۔
بنام (فریقِ مخالف / ریسپانڈنٹ): {{opposite_party_details}}

حوالہ جاتِ مقدمہ و اراضی:
• موضع/دیہہ: {{mauza}} | کھیوٹ: {{khewat_number}} | کھاتہ: {{khata_number}} | خسرہ: {{khasra_number}}
• زیرِ بحث رقبہ: {{disputed_area}} | انتقال نمبر: {{mutation_number}}
• سابقہ کیس/ڈائری نمبر: {{previous_application_number}} | نوٹس نمبر: {{notice_number}} | زیرِ بحث حکم: {{order_number}}

جناب عالی!
${seed.openingUr}

قانونی و واقعاتی وجوہات (Grounds):
${numberedClauses}

مفصل حالاتِ مقدمہ اور استدعا کی بنیاد:
{{specific_details}}

منسلک نقول و شواہد: {{supporting_documents}}

استدعا (Prayer):
${seed.closingUr}

العارض / درخواست گزار / اپیل کنندہ:
نام: {{applicant_name}} ولد/زوجہ {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}} | موبائل: {{mobile_number}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{application_date}}

${legalNoticeUr}`;
  }

  if (seed.docFormat === 'rev_ac_filing') {
    return `بسم اللہ الرحمٰن الرحیم

بخدمت جناب {{relevant_revenue_officer}}
تحصیل / سب ڈویژن: {{tehsil}}، ضلع: {{district}}
صوبہ / دائرہ اختیار: {{province}}

عنوان: ${seed.subjectUr} {{application_subject}}

جناب عالی!
${seed.openingUr}

درخواست گزار اور اراضی کے کوائف:
• درخواست گزار: {{applicant_name}} ولد/زوجہ {{father_husband_name}} | شناختی کارڈ: {{cnic_number}} | موبائل: {{mobile_number}}
• موضع / دیہہ: {{mauza}} | کھیوٹ نمبر: {{khewat_number}} | کھاتہ نمبر: {{khata_number}} | خسرہ نمبر: {{khasra_number}}
• زیرِ بحث / متنازعہ رقبہ: {{disputed_area}} | فریقِ مخالف / متعلقہ اہلکار: {{opposite_party_details}}
• سابقہ درخواست / نوٹس / حکم حوالہ: {{previous_application_number}} / {{notice_number}} / {{order_number}}

گزارشات و نکات:
${numberedClauses}

مکمل واقعات اور مطلوبہ کارروائی کی تفصیل:
{{specific_details}}

منسلک دستاویزات و ثبوت: {{supporting_documents}}

استدعا:
${seed.closingUr}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}} | موبائل: {{mobile_number}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{application_date}}

${legalNoticeUr}`;
  }

  if (seed.docFormat === 'rev_partition_filing') {
    return `بسم اللہ الرحمٰن الرحیم

بخدمت جناب {{relevant_revenue_officer}}
تحصیل / تعلقہ: {{tehsil}}، ضلع: {{district}}
صوبہ / دائرہ اختیار: {{province}}

عنوان: ${seed.subjectUr}

درخواست گزار / شریک کھاتہ دار: {{applicant_name}} ولد/زوجہ {{father_husband_name}}، شناختی کارڈ نمبر {{cnic_number}}، موبائل {{mobile_number}}۔
فریقِ مخالف / دیگر شرکائے کھاتہ / متصل مالکان: {{opposite_party_details}}

مشترکہ اراضی و رقبہ کے کوائف:
• موضع/دیہہ: {{mauza}} | حدبست نمبر: {{hadbast_number}} | سالِ جمعبندی: {{jamabandi_year}}
• کھیوٹ نمبر: {{khewat_number}} | کھاتہ نمبر: {{khata_number}} | کھتونی نمبر: {{khatooni_number}} | خسرہ نمبر: {{khasra_number}}
• کل مشترکہ رقبہ: {{total_land_area}} | درخواست گزار کا حصہ: {{applicant_share}} | زیرِ بحث/متنازعہ رقبہ: {{disputed_area}}
• تفصیلِ ملکیت: {{ownership_details}} | نوٹس / حکم حوالہ (اگر ہو): {{notice_number}} / {{order_number}}

جناب عالی!
${seed.openingUr}

قانونی و واقعاتی نکات:
${numberedClauses}

تقسیم / حدبراری / اعتراض کی مفصل تفصیل:
{{specific_details}}

منسلک دستاویزات (جمعبندی، فرد، شجرہ وغیرہ): {{supporting_documents}}

استدعا:
${seed.closingUr}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}} | موبائل: {{mobile_number}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{application_date}}

${legalNoticeUr}`;
  }

  // Standard rev_application, rev_complaint, rev_reply
  return `بسم اللہ الرحمٰن الرحیم

بخدمت جناب {{relevant_revenue_officer}}
موضع/حلقہ: {{mauza}}، تحصیل/تعلقہ: {{tehsil}}، ضلع: {{district}}
صوبہ / دائرہ اختیار: {{province}}

عنوان: ${seed.subjectUr}

جناب عالی!
${seed.openingUr}

درخواست گزار اور اراضی کے کوائف:
• نام درخواست گزار: {{applicant_name}} ولد/زوجہ {{father_husband_name}}
• شناختی کارڈ نمبر: {{cnic_number}} | موبائل نمبر: {{mobile_number}}
• موضع/دیہہ: {{mauza}} | حدبست نمبر: {{hadbast_number}} | سالِ جمعبندی: {{jamabandi_year}}
• کھیوٹ نمبر: {{khewat_number}} | کھاتہ نمبر: {{khata_number}} | خسرہ نمبر: {{khasra_number}}
• کل رقبہ / حصہ / انتقال نمبر (جہاں لاگو ہو): {{total_land_area}} | {{applicant_share}} | {{mutation_number}}
• سابقہ درخواست / نوٹس حوالہ (اگر ہو): {{previous_application_number}} {{notice_number}}

اہم گزارشات:
${numberedClauses}

مفصل کوائف اور استدعا:
{{specific_details}}

منسلک دستاویزات: {{supporting_documents}}

${seed.closingUr}

العارض / درخواست گزار:
نام: {{applicant_name}} ولد/زوجہ {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}} | موبائل: {{mobile_number}}
دستخط / نشانِ انگوٹھا: ________________________
مورخہ: {{application_date}}

${legalNoticeUr}`;
}

function buildEnglishBody(seed: RevenueDeptTemplateSeed): string {
  const numberedClauses = seed.clausesEn
    .map((c, idx) => `${idx + 1}. ${c}`)
    .join('\n\n');

  const legalNoticeEn = `LEGAL, JURISDICTIONAL & DRAFT IDENTIFICATION NOTICE:
- Draft Identity: This is a portal-prepared application/representation draft and is distinct from official government statutory forms, certified Fard copies, or official revenue certificates.
- Separate Official Powers (${seed.authorityScopeEn}): Under the applicable Provincial Land Revenue Act ({{province}}), the statutory functions of Patwari/Tapedar, Girdawar/Kanungo, Naib Tehsildar, Tehsildar/Mukhtiarkar, Assistant Commissioner (AC), District Collector/ADCR, Commissioner, and Board of Revenue are strictly distinct and non-interchangeable.
- Revenue Court vs. Civil Court: Revenue authorities adjudicate land record entries, mutations, agricultural land partition, demarcation, and land revenue matters only. Questions of complex title declaration, cancellation of registered deeds, and permanent injunctions fall exclusively within the jurisdiction of competent Civil Courts.
- Forum, Limitation & Fees: Verify the exact statutory appellate/revisional forum, prescribed limitation period, and applicable government fee schedule under the relevant Provincial Land Revenue Act prior to filing.`;

  if (seed.docFormat === 'rev_affidavit') {
    return `${seed.title.toUpperCase()}
BEFORE: {{relevant_revenue_officer}}
Province / Jurisdiction: {{province}}
District: {{district}} | Tehsil / Taluka: {{tehsil}} | Mauza / Deh: {{mauza}}

I, {{applicant_name}}, S/o / D/o / W/o {{father_husband_name}}, bearing CNIC No. {{cnic_number}}, Mobile No. {{mobile_number}}, resident of Mauza/Deh {{mauza}}, Tehsil {{tehsil}}, District {{district}}, do hereby solemnly affirm and declare on oath as under:

1. ${seed.openingEn}

LAND & PROCEEDING PARTICULARS:
- Khewat No.: {{khewat_number}} | Khata No.: {{khata_number}} | Khasra / Survey No.: {{khasra_number}}
- Total Area: {{total_land_area}} | Share: {{applicant_share}} | Mutation / Case No.: {{mutation_number}}

SWORN STATEMENTS & UNDERTAKINGS:
${numberedClauses}

SPECIFIC PARTICULARS:
{{specific_details}}

${seed.closingEn}

VERIFICATION:
Verified on oath at {{tehsil}}, District {{district}}, on {{application_date}}, that the contents of this document are true and correct to the best of my knowledge and belief and nothing material has been concealed therefrom.

Deponent Signature / Thumb Impression: ________________________
Name: {{applicant_name}} (S/o / D/o / W/o {{father_husband_name}})
CNIC No.: {{cnic_number}} | Mobile: {{mobile_number}} | Date: {{application_date}}

${legalNoticeEn}`;
  }

  if (seed.docFormat === 'rev_survey_report') {
    return `REVENUE DEPARTMENT ({{province}})
District: {{district}} | Tehsil / Taluka: {{tehsil}} | Mauza / Deh: {{mauza}} | Hadbast No.: {{hadbast_number}}
To / Through: {{relevant_revenue_officer}} | Date: {{application_date}}

SUBJECT: ${seed.subjectEn}

APPLICANT / LANDOWNER PARTICULARS:
- Name: {{applicant_name}} (S/o / D/o / W/o {{father_husband_name}}) | CNIC: {{cnic_number}} | Mobile: {{mobile_number}}

LAND, KHASRA & SURVEY PARTICULARS:
- Khewat No.: {{khewat_number}} | Khata No.: {{khata_number}} | Khasra / Survey No.: {{khasra_number}}
- Total Land Area: {{total_land_area}} | Disputed / Subject Area: {{disputed_area}} | Jamabandi Year: {{jamabandi_year}}

PURPOSE & BACKGROUND:
${seed.openingEn}

TECHNICAL & RECORD POINTS:
${numberedClauses}

MEASUREMENT, BOUNDARIES & SURVEY REMARKS:
{{specific_details}}

Supporting Documents: {{supporting_documents}}

${seed.closingEn}

Applicant / Preparer Signature: ________________________
Name: {{applicant_name}} (CNIC: {{cnic_number}}) | Date: {{application_date}}

Verification & Stamp of Concerned Revenue Official (if applicable): ________________________ ({{relevant_revenue_officer}})

${legalNoticeEn}`;
  }

  if (seed.docFormat === 'rev_court_pleading') {
    return `BEFORE THE COURT / OFFICE OF:
{{relevant_revenue_officer}}
Province / Jurisdiction: {{province}}
District: {{district}} | Tehsil / Taluka: {{tehsil}}

SUBJECT: ${seed.subjectEn} {{application_subject}}

APPLICANT / APPELLANT / PETITIONER:
{{applicant_name}}, S/o / D/o / W/o {{father_husband_name}}, CNIC No. {{cnic_number}}, Mobile No. {{mobile_number}}, resident of Mauza/Deh {{mauza}}, Tehsil {{tehsil}}, District {{district}}.

VERSUS (RESPONDENT / OPPOSITE PARTY):
{{opposite_party_details}}

CASE & LAND REFERENCE:
- Mauza/Deh: {{mauza}} | Khewat: {{khewat_number}} | Khata: {{khata_number}} | Khasra: {{khasra_number}}
- Disputed Area: {{disputed_area}} | Mutation No.: {{mutation_number}}
- Previous Case/Application No.: {{previous_application_number}} | Notice No.: {{notice_number}} | Impugned / Subject Order: {{order_number}}

Respected Sir / Madam,
${seed.openingEn}

LEGAL & FACTUAL GROUNDS:
${numberedClauses}

DETAILED SUBMISSIONS:
{{specific_details}}

Annexed Documents: {{supporting_documents}}

PRAYER:
${seed.closingEn}

Respectfully submitted,
Applicant / Appellant Signature: ________________________
Name: {{applicant_name}} | CNIC: {{cnic_number}} | Mobile: {{mobile_number}}
Date: {{application_date}}

${legalNoticeEn}`;
  }

  if (seed.docFormat === 'rev_ac_filing') {
    return `To,
{{relevant_revenue_officer}},
Sub-Division / Tehsil {{tehsil}}, District {{district}},
{{province}}.

SUBJECT: ${seed.subjectEn} {{application_subject}}

Respected Sir / Madam,
${seed.openingEn}

APPLICANT & LAND PARTICULARS:
- Applicant: {{applicant_name}} (S/o / D/o / W/o {{father_husband_name}}) | CNIC: {{cnic_number}} | Mobile: {{mobile_number}}
- Mauza / Deh: {{mauza}} | Khewat No.: {{khewat_number}} | Khata No.: {{khata_number}} | Khasra No.: {{khasra_number}}
- Disputed / Subject Area: {{disputed_area}} | Opposite Party / Staff Concerned: {{opposite_party_details}}
- Reference (Prev. App / Notice / Order No.): {{previous_application_number}} / {{notice_number}} / {{order_number}}

SUBMISSIONS & GROUNDS:
${numberedClauses}

DETAILED STATEMENT OF FACTS:
{{specific_details}}

Attached Supporting Documents: {{supporting_documents}}

PRAYER:
${seed.closingEn}

Yours obediently,
Applicant Signature / Thumb Impression: ________________________
Name: {{applicant_name}} | CNIC: {{cnic_number}} | Mobile: {{mobile_number}}
Date: {{application_date}}

${legalNoticeEn}`;
  }

  if (seed.docFormat === 'rev_partition_filing') {
    return `To,
{{relevant_revenue_officer}},
Tehsil / Taluka {{tehsil}}, District {{district}},
{{province}}.

SUBJECT: ${seed.subjectEn}

APPLICANT / CO-SHARER: {{applicant_name}}, S/o / D/o / W/o {{father_husband_name}}, CNIC No. {{cnic_number}}, Mobile No. {{mobile_number}}.
OPPOSITE PARTY / CO-SHARERS / ADJOINING OWNERS: {{opposite_party_details}}

JOINT LAND & PARTITION / DEMARCATION PARTICULARS:
- Mauza / Deh: {{mauza}} | Hadbast No.: {{hadbast_number}} | Jamabandi Year: {{jamabandi_year}}
- Khewat No.: {{khewat_number}} | Khata No.: {{khata_number}} | Khatooni No.: {{khatooni_number}} | Khasra No.: {{khasra_number}}
- Total Joint Area: {{total_land_area}} | Applicant's Share: {{applicant_share}} | Disputed / Subject Area: {{disputed_area}}
- Ownership Summary: {{ownership_details}} | Notice / Order Ref.: {{notice_number}} / {{order_number}}

Respected Sir / Madam,
${seed.openingEn}

GROUNDS & PARTICULARS:
${numberedClauses}

DETAILED STATEMENT & SPECIFICATIONS:
{{specific_details}}

Attached Documents: {{supporting_documents}}

PRAYER:
${seed.closingEn}

Respectfully submitted,
Applicant Signature / Thumb Impression: ________________________
Name: {{applicant_name}} | CNIC: {{cnic_number}} | Mobile: {{mobile_number}}
Date: {{application_date}}

${legalNoticeEn}`;
  }

  return `To,
{{relevant_revenue_officer}},
Mauza / Circle {{mauza}}, Tehsil / Taluka {{tehsil}}, District {{district}},
{{province}}.

SUBJECT: ${seed.subjectEn}

Respected Sir / Madam,
${seed.openingEn}

APPLICANT & LAND RECORD PARTICULARS:
- Applicant Name: {{applicant_name}} (S/o / D/o / W/o {{father_husband_name}})
- CNIC No.: {{cnic_number}} | Mobile No.: {{mobile_number}}
- Mauza / Deh: {{mauza}} | Hadbast No.: {{hadbast_number}} | Jamabandi Year: {{jamabandi_year}}
- Khewat No.: {{khewat_number}} | Khata No.: {{khata_number}} | Khasra No.: {{khasra_number}}
- Total Area / Share / Mutation No. (where applicable): {{total_land_area}} | {{applicant_share}} | {{mutation_number}}
- Previous App / Notice Ref. (if any): {{previous_application_number}} {{notice_number}}

KEY SUBMISSIONS:
${numberedClauses}

SPECIFIC DETAILS & REQUEST:
{{specific_details}}

Attached Supporting Documents: {{supporting_documents}}

${seed.closingEn}

Yours obediently,
Applicant Signature / Thumb Impression: ________________________
Name: {{applicant_name}} | CNIC: {{cnic_number}} | Mobile: {{mobile_number}}
Date: {{application_date}}

${legalNoticeEn}`;
}

export function compileRevenueDeptTemplate(seed: RevenueDeptTemplateSeed): LegalFormTemplate {
  const fields = buildRevenueDeptFields(seed.profile, seed.defaultOfficer);
  const bodyUr = buildUrduBody(seed);
  const bodyEn = buildEnglishBody(seed);

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${seed.id}-ur`,
      label: 'Urdu Legal Draft (اردو قانونی مسودہ)',
      label_ur: 'مکمل اردو مسودہ (محکمہ مال)',
      language: 'ur',
      body_text: bodyUr,
      is_default: true,
    },
    {
      id: `${seed.id}-en`,
      label: 'English Official Draft (انگریزی سرکاری مسودہ)',
      label_ur: 'مکمل انگریزی مسودہ (Revenue Dept)',
      language: 'en',
      body_text: bodyEn,
    },
  ];

  return {
    id: seed.id,
    title: seed.title,
    title_ur: seed.title_ur,
    description: seed.description,
    description_ur: seed.description_ur,
    category_id: 'cat-patwar',
    subcategory_id: '',
    language: 'ur',
    fixed_legal_text: bodyUr,
    body_template_ur: bodyUr,
    body_template_en: bodyEn,
    default_template_lang: 'ur',
    template_variants: variants,
    fields,
    version: 1,
    is_active: true,
    workflow_status: 'published',
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    created_by_admin: true,
    serial_code: seed.serialCode,
    display_order: seed.displayOrder,
    is_revenue_dept_module: true,
    revenue_dept_category_ids: seed.categoryIds,
    revenue_dept_group: seed.group,
    revenue_dept_authority_level: seed.authorityLevel,
  };
}
