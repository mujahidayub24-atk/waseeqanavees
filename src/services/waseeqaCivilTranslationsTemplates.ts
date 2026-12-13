import { FormField, FormFieldType, LegalFormTemplate } from '../types';

const f = (
  id: string,
  placeholder_key: string,
  label: string,
  label_ur: string,
  field_type: FormFieldType = 'short_text',
  required = true,
  default_value?: string
): FormField => ({
  id,
  placeholder_key,
  label,
  label_ur,
  field_type,
  required,
  ...(default_value !== undefined ? { default_value } : {}),
});

export const WASEEQA_CIVIL_AND_TRANSLATION_TEMPLATES: LegalFormTemplate[] = [
  // ==========================================================================
  // 1. AFFIDAVITS — NADRA, EVIDENCE, COURT & OFFICIAL (بیاناتِ حلفی)
  // ==========================================================================
  {
    id: 'tpl-wn-aff-compromise-urdu',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Compromise Affidavit in Criminal Case (Razi Nama Bail / Acquittal)',
    title_ur: 'بیانِ حلفی راضی نامہ مقدمہ برائے ضمانت و بریت ملزم',
    description: 'Sworn compromise affidavit by complainant confirming out-of-court pardon and no-objection to bail or acquittal in FIR case.',
    description_ur: 'فوجداری مقدمہ میں مستغیث کی جانب سے ملزمان سے صلح و معافی اور ضمانت یا بریت پر عدم اعتراض کا بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی راضی نامہ مقدمہ (برائے ضمانت / بریت)

میں مسمی/مسماۃ {{complainant_name}} ولد/زوجہ {{complainant_father}}، شناختی کارڈ نمبر {{complainant_cnic}}، ساکن {{complainant_address}} حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من محلف مقدمہ نمبر {{fir_no}} مورخہ {{fir_date}} بجرم {{offence_sections}} تھانہ {{police_station}}، ضلع {{district}} کا/کی مدعی / مستغیث ہے، جو من محلف نے ملزمان {{accused_names}} کے خلاف درج کروایا تھا۔

2۔ یہ کہ معززینِ علاقہ و خاندان کی ثالثی سے من محلف کا ملزمان مذکوران سے باہمی راضی نامہ ہو گیا ہے اور من محلف نے اللہ کی رضا کی خاطر ملزمان مذکوران کو معاف کر دیا ہے۔

3۔ یہ کہ من محلف مقدمہ مذکورہ بالا کی مزید پیروی نہیں کرنا چاہتا/چاہتی۔ اگر ملزمان مذکوران کی درخواست ضمانت منظور کر لی جائے یا انہیں مقدمہ ہٰذا سے بری / خارج کر دیا جائے تو من محلف کو کوئی عذر و اعتراض نہ ہوگا۔

مندرجہ بالا بیان من محلف نے اپنی آزاد مرضی، بقائمی ہوش و حواس و بلا جبر و اکراہِ غیرے تحریر کیا ہے جو میرے علم و یقین کے مطابق بالکل درست ہے اور کوئی امر مخفی نہیں رکھا گیا۔

المرقوم: {{date}}
المحلف / مستغیث: {{complainant_name}}
شناختی کارڈ نمبر: {{complainant_cnic}}
دستخط / نشان انگوٹھا: ________________________`,
    fields: [
      f('f-wnc-cn', 'complainant_name', 'Complainant Name', 'نام مستغیث / محلف', 'name'),
      f('f-wnc-cf', 'complainant_father', 'Father / Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wnc-cc', 'complainant_cnic', 'Complainant CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnc-ca', 'complainant_address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnc-fir', 'fir_no', 'FIR Number', 'مقدمہ (ایف آئی آر) نمبر'),
      f('f-wnc-fdt', 'fir_date', 'FIR Date', 'تاریخِ مقدمہ', 'date'),
      f('f-wnc-sec', 'offence_sections', 'PPC / Offence Sections', 'دفعاتِ جرم (مثلاً 337/489-F/324)', 'short_text'),
      f('f-wnc-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnc-dst', 'district', 'District', 'ضلع'),
      f('f-wnc-acc', 'accused_names', 'Accused Person(s) Names', 'ملزمان کے نام', 'long_text'),
      f('f-wnc-dt', 'date', 'Affidavit Date', 'تاریخِ حلف', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-nadra-marital',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'NADRA Marital Status / Widow / Divorced Affidavit (Urdu & English)',
    title_ur: 'نادرا بیانِ حلفی برائے ازدواجی حیثیت (شادی شدہ / بیوہ / مطلقہ)',
    description: 'Bilateral/sworn NADRA declaration confirming marriage, widowhood, or divorce particulars for CNIC / CRC update.',
    description_ur: 'نادرا ریکارڈ میں شادی شدہ، بیوہ یا مطلقہ کی حیثیت درج کرانے یا اہلیہ کا شناختی کارڈ بنوانے کے لیے بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے اندراج و تصدیقِ ازدواجی حیثیت (NADRA)

میں مسمی/مسماۃ {{applicant_name}} ولد/دختر/زوجہ {{father_name}}، تاریخِ پیدائش {{dob}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من محلف کی موجودہ قانونی ازدواجی حیثیت "{{marital_status}}" ہے۔
2۔ یہ کہ من محلف کا عقدِ نکاح بمطابق شریعتِ اسلام ہمراہ {{spouse_name}} ولد/دختر {{spouse_father}} (شناختی کارڈ نمبر {{spouse_cnic}}) مورخہ {{marriage_date}} کو سرانجام پایا تھا۔
3۔ یہ کہ کوائفِ کیفیت / تصدیق: {{status_details}}۔
4۔ یہ کہ نادرا ریکارڈ میں مندرجہ بالا ازدواجی حیثیت کا اندراج / تصدیق و اجراء شناختی کارڈ مطلوب ہے۔

مندرجہ بالا بیان میرے علم و یقین کے مطابق بالکل سچ و درست ہے، غلط بیانی کی صورت میں من محلف قانونی کارروائی کا ذمہ دار ہوگا۔

المحلف: {{applicant_name}} ({{cnic}})          تاریخ: {{date}}
دستخط / نشان انگوٹھا: ________________________

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})
گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})`,
    fields: [
      f('f-wnm-nm', 'applicant_name', 'Applicant Name', 'نام محلف', 'name'),
      f('f-wnm-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnm-dob', 'dob', 'Date of Birth', 'تاریخِ پیدائش', 'date'),
      f('f-wnm-cn', 'cnic', 'Applicant CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnm-mb', 'mobile', 'Mobile Number', 'موبائل نمبر', 'mobile'),
      f('f-wnm-ad', 'address', 'Residential Address', 'رہائشی پتہ', 'address'),
      {
        id: 'f-wnm-st',
        placeholder_key: 'marital_status',
        label: 'Marital Status',
        label_ur: 'ازدواجی حیثیت',
        field_type: 'dropdown',
        required: true,
        options: ['Married (شادی شدہ)', 'Widow / Widower (بیوہ / رنڈوا)', 'Divorced (مطلقہ)'],
        options_ur: ['شادی شدہ', 'بیوہ / رنڈوا', 'مطلقہ'],
        default_value: 'شادی شدہ',
      },
      f('f-wnm-sn', 'spouse_name', 'Spouse Name', 'شوہر یا بیوی کا نام', 'name'),
      f('f-wnm-sf', 'spouse_father', 'Spouse Father Name', 'ولدیت شریکِ حیات', 'father_name'),
      f('f-wnm-sc', 'spouse_cnic', 'Spouse CNIC', 'شناختی کارڈ شریکِ حیات', 'cnic'),
      f('f-wnm-md', 'marriage_date', 'Date of Nikah / Marriage', 'تاریخِ نکاح', 'date'),
      f(
        'f-wnm-dtl',
        'status_details',
        'Additional Facts (Residence / Death Date / Divorce Date)',
        'مزید تفصیل (مشترکہ رہائش / تاریخِ وفات شوہر / تاریخِ طلاق)',
        'long_text',
        true,
        'زوجہ من محلف کے ہمراہ درج بالا پتہ پر رہائش پذیر ہے'
      ),
      f('f-wnm-w1n', 'witness_1_name', 'Witness 1 Name', 'گواہ 1 کا نام', 'short_text', false, '____________________'),
      f('f-wnm-w1c', 'witness_1_cnic', 'Witness 1 CNIC', 'گواہ 1 شناختی کارڈ', 'short_text', false, '____________________'),
      f('f-wnm-w2n', 'witness_2_name', 'Witness 2 Name', 'گواہ 2 کا نام', 'short_text', false, '____________________'),
      f('f-wnm-w2c', 'witness_2_cnic', 'Witness 2 CNIC', 'گواہ 2 شناختی کارڈ', 'short_text', false, '____________________'),
      f('f-wnm-dt', 'date', 'Date', 'تاریخ تحریر', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-nadra-family-c',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'NADRA Family Members Declaration Affidavit (Affidavit-C)',
    title_ur: 'نادرا بیانِ حلفی برائے اندراج و تصدیق خاندان (فارم-سی)',
    description: 'Sworn NADRA Affidavit-C listing spouse and all children/family members with dates of birth for FRC / B-Form / late registration.',
    description_ur: 'نادرا میں خاندان، بیوی اور بچوں کے اندراج یا فیملی رجسٹریشن سرٹیفکیٹ (FRC) کے لیے بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے اندراج و تصدیقِ افرادِ خانہ (NADRA Affidavit-C)

منکہ {{head_name}} ولد {{head_father}}، شناختی کارڈ نمبر {{head_cnic}}، موبائل {{mobile}}، ساکن {{address}} بقائمی ہوش و حواس حلفاً بیان کرتا ہوں کہ:

1۔ یہ کہ من محلف پاکستانی شہری ہے اور مندرجہ بالا پتہ پر اپنے اہلِ خانہ کے ہمراہ رہائش پذیر ہے۔
2۔ یہ کہ من محلف کے خاندان اور بچوں کی مکمل و درست تفصیل درج ذیل ہے:
   • شریکِ حیات کا نام: {{spouse_name}} (شناختی کارڈ: {{spouse_cnic}})
   • بچوں / افرادِ خانہ کی تفصیل (نام، جنس، تاریخِ پیدائش):
{{children_schedule}}

3۔ یہ کہ مذکورہ بالا افراد کے علاوہ من محلف کا کوئی دیگر بیٹا یا بیٹی یا فردِ خانہ نادرا ریکارڈ میں مخفی نہیں ہے۔
4۔ یہ کہ درج بالا تمام کوائف بالکل درست ہیں اور نادرا ریکارڈ (B-Form / FRC / CNIC) میں اندراج کے لیے پیش کیے جا رہے ہیں۔

المرقوم: {{date}}
المحلف: {{head_name}} ({{head_cnic}})
دستخط / نشان انگوٹھا: ________________________`,
    fields: [
      f('f-wnfc-nm', 'head_name', 'Head of Family Name', 'سربراہ خاندان کا نام', 'name'),
      f('f-wnfc-fn', 'head_father', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnfc-cn', 'head_cnic', 'CNIC Number', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnfc-mb', 'mobile', 'Mobile Number', 'موبائل نمبر', 'mobile'),
      f('f-wnfc-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnfc-sp', 'spouse_name', 'Spouse Name', 'زوجہ / شوہر کا نام', 'name'),
      f('f-wnfc-sc', 'spouse_cnic', 'Spouse CNIC', 'شناختی کارڈ شریکِ حیات', 'cnic'),
      f(
        'f-wnfc-ch',
        'children_schedule',
        'Children / Family Members List (Name, Gender, DOB)',
        'بچوں / افرادِ خانہ کی فہرست (نام، جنس، تاریخِ پیدائش)',
        'long_text'
      ),
      f('f-wnfc-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-nadra-name-change',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Name Change / Correction Affidavit (NADRA & FBISE / BISE)',
    title_ur: 'بیانِ حلفی تبدیلی و درستگی نام (نادرا و تعلیمی بورڈ)',
    description: 'Sworn undertaking for changing or correcting name in NADRA CNIC or Matric/Intermediate Board (FBISE/BISE) certificates.',
    description_ur: 'نادرا شناختی کارڈ یا تعلیمی بورڈ (FBISE / BISE) اسناد میں نام کی تبدیلی یا درستگی کے لیے باضابطہ بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT / UNDERTAKING FOR NAME CHANGE / CORRECTION
(For Submission before NADRA / BISE / FBISE Authorities)

I, {{old_name}} (now known as {{new_name}}), S/O / D/O {{father_name}}, Date of Birth: {{dob}}, CNIC / B-Form No. {{cnic}}, Mobile: {{mobile}}, Resident of {{address}}, do hereby solemnly affirm and declare on oath as under:

1. That previously my name was recorded as "{{old_name}}" in {{document_reference}}.
2. That I have now changed / corrected my name from "{{old_name}}" to "{{new_name}}" for all official, educational, and legal purposes.
3. That "{{old_name}}" and "{{new_name}}" refer to one and the same person, i.e., the deponent himself/herself.
4. That I hereby assure the {{authority_name}} authorities that I shall not revert to my previous name nor modify my name a second time, and I accept full legal responsibility for the accuracy of this statement.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the contents of this affidavit are true and correct to the best of my knowledge and belief.

DEPONENT: ________________________
Old Name: {{old_name}} | New Name: {{new_name}}
CNIC: {{cnic}}

WITNESS 1: ________________________        WITNESS 2: ________________________`,
    fields: [
      f('f-wnnc-on', 'old_name', 'Previous / Existing Name', 'سابقہ / پرانا نام', 'name'),
      f('f-wnnc-nn', 'new_name', 'New / Corrected Name', 'نیا / درست نام', 'name'),
      f('f-wnnc-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnnc-dob', 'dob', 'Date of Birth', 'تاریخِ پیدائش', 'date'),
      f('f-wnnc-cn', 'cnic', 'CNIC / B-Form No.', 'شناختی کارڈ / ب فارم نمبر', 'cnic'),
      f('f-wnnc-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnnc-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnnc-doc', 'document_reference', 'Affected Record (e.g. Matric Certificate / CNIC)', 'متعلقہ ریکارڈ / سند کا حوالہ'),
      f('f-wnnc-auth', 'authority_name', 'Target Authority (NADRA / FBISE / BISE)', 'متعلقہ ادارہ', 'short_text', true, 'NADRA / BISE'),
      f('f-wnnc-ct', 'city', 'City', 'شہر'),
      f('f-wnnc-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-domicile-father',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Domicile Residence Verification Affidavit (Self / Father for Child)',
    title_ur: 'بیانِ حلفی تصدیقِ رہائش برائے حصول ڈومیسائل سرٹیفکیٹ',
    description: 'Sworn residence proof affidavit (Urdu & English compatible) required by Deputy Commissioner / CFC for Domicile issuance.',
    description_ur: 'ڈپٹی کمشنر آفس / خدمت مرکز سے نیا ڈومیسائل سرٹیفکیٹ بنوانے کے لیے رہائش اور عدمِ دوہرا ڈومیسائل بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے حصولِ ڈومیسائل سرٹیفکیٹ (تصدیقِ رہائش)

منکہ {{deponent_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} بقائمی ہوش و حواس حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من محلف (یا من محلف کا بیٹا/بیٹی مسمی/مسماۃ {{applicant_for_domicile}}، تاریخِ پیدائش {{applicant_dob}}، شناختی کارڈ/ب فارم {{applicant_cnic}}) ضلع {{district}} کا/کی مستقل رہائشی ہے۔
2۔ یہ کہ ہم عرصہ {{stay_years}} سال سے مندرجہ بالا پتہ واقع ضلع {{district}} میں مستقل سکونت پذیر ہیں۔
3۔ یہ کہ سائل نے اس سے قبل پاکستان کے کسی دوسرے ضلع سے ڈومیسائل سرٹیفکیٹ حاصل نہیں کیا ہے اور نہ ہی کسی دوسرے ضلع میں ڈومیسائل کے لیے درخواست دی ہے۔
4۔ یہ کہ اگر مستقبل میں کسی دوسرے ضلع کا ڈومیسائل ثابت ہوا تو موجودہ ڈومیسائل منسوخ تصور ہوگا اور من محلف قانونی کارروائی کا ذمہ دار ہوگا۔

المرقوم: {{date}}
المحلف: {{deponent_name}} ({{cnic}})
دستخط / نشان انگوٹھا: ________________________`,
    fields: [
      f('f-wndm-dn', 'deponent_name', 'Deponent Name (Self or Father)', 'محلف کا نام (خود یا والد)', 'name'),
      f('f-wndm-fn', 'father_name', 'Deponent Father Name', 'ولدیت محلف', 'father_name'),
      f('f-wndm-cn', 'cnic', 'Deponent CNIC', 'شناختی کارڈ محلف', 'cnic'),
      f('f-wndm-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wndm-ad', 'address', 'Current District Address', 'موجودہ پتہ', 'address'),
      f('f-wndm-apn', 'applicant_for_domicile', 'Domicile Applicant Name', 'ڈومیسائل امیدوار کا نام', 'name'),
      f('f-wndm-dob', 'applicant_dob', 'Applicant Date of Birth', 'تاریخِ پیدائش امیدوار', 'date'),
      f('f-wndm-acn', 'applicant_cnic', 'Applicant CNIC / B-Form', 'شناختی کارڈ / ب فارم امیدوار', 'cnic'),
      f('f-wndm-dst', 'district', 'Domicile District', 'ضلع ڈومیسائل'),
      f('f-wndm-yrs', 'stay_years', 'Years of Residence', 'مدتِ رہائش (سال)', 'short_text', true, '10'),
      f('f-wndm-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-police-character',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Police Character Certificate / Authority Holder Affidavit',
    title_ur: 'بیانِ حلفی برائے حصول پولیس کریکٹر سرٹیفکیٹ',
    description: 'Sworn declaration of clean criminal record and residence period for obtaining Police Character Certificate (PKM / Khidmat Markaz).',
    description_ur: 'پولیس خدمت مرکز سے پولیس کریکٹر سرٹیفکیٹ حاصل کرنے (خود یا بذریعہ مجاز رشتہ دار) کے لیے بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے حصولِ پولیس کریکٹر سرٹیفکیٹ

منکہ {{deponent_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، پاسپورٹ نمبر {{passport_no}}، موبائل {{mobile}}، ساکن {{address}} حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من محلف (یا بیرونِ ملک مقیم شہری {{subject_name}} جن کا میں {{relation_with_subject}} و مجاز ہوں) عرصہ {{residence_period}} سے مندرجہ بالا پتہ پر رہائش پذیر رہا ہے۔
2۔ یہ کہ سائل کے خلاف تھانہ {{police_station}} سمیت پاکستان کے کسی بھی تھانے میں کوئی فوجداری مقدمہ، ایف آئی آر یا اشتہاری کارروائی درج نہیں ہے اور سائل اچھے کردار کا حامل ہے۔
3۔ یہ کہ پولیس کریکٹر سرٹیفکیٹ برائے {{purpose}} درکار ہے۔
4۔ یہ کہ اگر مذکورہ بیان غلط ثابت ہو تو پولیس و متعلقہ حکام قانونی کارروائی کرنے کے مجاز ہوں گے۔

المرقوم: {{date}}
المحلف: {{deponent_name}} ({{cnic}})
دستخط / نشان انگوٹھا: ________________________`,
    fields: [
      f('f-wnpc-dn', 'deponent_name', 'Deponent Name', 'محلف کا نام', 'name'),
      f('f-wnpc-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnpc-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnpc-pp', 'passport_no', 'Passport No.', 'پاسپورٹ نمبر', 'short_text', false, 'N/A'),
      f('f-wnpc-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnpc-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnpc-sn', 'subject_name', 'Applicant Name (if applying on behalf)', 'درخواست گزار کا نام (اگر خود ہیں تو اپنا نام لکھیں)', 'name'),
      f('f-wnpc-rl', 'relation_with_subject', 'Capacity (Self / Father / Brother)', 'حیثیت (خود / والد / بھائی)', 'short_text', true, 'خود'),
      f('f-wnpc-rp', 'residence_period', 'Residence Period (From - To)', 'مدتِ رہائش'),
      f('f-wnpc-ps', 'police_station', 'Concerned Police Station', 'متعلقہ تھانہ'),
      f('f-wnpc-pr', 'purpose', 'Purpose (Overseas Visa / Employment)', 'مقصد (ویزا / ملازمت)', 'short_text', true, 'بیرونِ ملک ویزا و ملازمت'),
      f('f-wnpc-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-evidence-guardian',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Affidavit in Evidence (Family / Guardian / Maintenance Suit)',
    title_ur: 'بیانِ حلفی بطور شہادت (دعویٰ خرچہ نان نفقہ / گارڈین شپ / دیوانی)',
    description: 'Sworn evidentiary affidavit filed in Civil, Family, or Guardian Court substituting examination-in-chief.',
    description_ur: 'فیملی عدالت، گارڈین جج یا سول عدالت میں دعویٰ نان نفقہ، حضانت یا دیگر مقدمات میں بطورِ شہادت پیش کرنے کا بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بعدالت جناب {{court_name}}

{{plaintiff_name}} (مدعی/سائل)    بنام    {{defendant_name}} (مدعاعلیہ/مسؤل علیہ)

عنوانِ دعویٰ / درخواست: {{case_title}}

بیانِ حلفی بطور شہادت از جانب {{deponent_name}}

میں مسمی/مسماۃ {{deponent_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}} بقائمی ہوش و حواس حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من محلف مقدمہ عنوان بالا کا/کی مدعی/سائل (یا گواہ) ہے اور مقدمہ کے تمام واقعات و حقائق سے ذاتی طور پر بخوبی واقف ہے۔
2۔ یہ کہ من محلف کے مقدمہ کی مکمل تفصیل و حلفیہ شہادت حسبِ ذیل ہے:
{{evidence_statement}}

3۔ یہ کہ دعویٰ / درخواست میں عائد کردہ تمام مدعات و اخراجات مبنی بر حق ہیں اور دستاویزی ثبوت بحق من محلف موجود ہیں۔
4۔ لہٰذا من محلف کے حق میں بمطابق استدعا دعویٰ ڈگری / حکم صادر فرمایا جاوے۔

تصدیق:
بمقام {{city}} مورخہ {{date}} کو حلفاً تصدیق کی جاتی ہے کہ مندرجاتِ بیانِ حلفی میرے علم و یقین کے مطابق درست ہیں۔

المحلف / گواہ: {{deponent_name}} ({{cnic}})
دستخط / نشان انگوٹھا: ________________________`,
    fields: [
      f('f-wnev-ct', 'court_name', 'Court Designation', 'عدالت کا نام (مثلاً فیملی جج / گارڈین جج)'),
      f('f-wnev-pl', 'plaintiff_name', 'Plaintiff / Petitioner', 'نام مدعی / سائل', 'name'),
      f('f-wnev-df', 'defendant_name', 'Defendant / Respondent', 'نام مدعاعلیہ / مسؤل علیہ', 'name'),
      f('f-wnev-tt', 'case_title', 'Suit / Petition Nature', 'نوعیت دعویٰ / مقدمہ', 'short_text', true, 'دعویٰ دلاپانے خرچہ نان نفقہ / درخواست گارڈین شپ'),
      f('f-wnev-dn', 'deponent_name', 'Deponent / Witness Name', 'محلف / گواہ کا نام', 'name'),
      f('f-wnev-fn', 'father_name', 'Father / Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wnev-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnev-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnev-st', 'evidence_statement', 'Detailed Sworn Evidence / Facts', 'مکمل حلفیہ شہادت و واقعاتِ مقدمہ', 'long_text'),
      f('f-wnev-cy', 'city', 'City', 'شہر'),
      f('f-wnev-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-property-no-pos',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Affidavit for Property Purchased Without Possession / Stamp Refund',
    title_ur: 'بیانِ حلفی خریداری جائیداد بغیر قبضہ / واپسی رقم خراب اسٹامپ',
    description: 'Sworn declaration either confirming property purchase without possession dispute or claiming refund of spoiled/unused e-Stamp paper.',
    description_ur: 'بغیر قبضہ خریدی گئی جائیداد کی ملکیت کی تصدیق یا خراب و غیر مستعمل اسٹامپ پیپر کی رقم واپسی کے لیے بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی بابت {{affidavit_subject}}

منکہ {{deponent_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} بقائمی ہوش و حواس حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من محلف نے جائیداد / ای-اسٹامپ پیپر تفصیل {{property_or_stamp_details}} حاصل کیا ہے۔
2۔ یہ کہ اصل حقائق و تصدیق حسبِ ذیل ہیں:
{{declaration_body}}

3۔ یہ کہ من محلف تصدیق کرتا ہے کہ مذکورہ معاملے میں کوئی سرکاری واجبات یا تنازعہ مخفی نہیں رکھا گیا ہے اور تمام قانونی ذمہ داری من محلف کی ہوگی۔

المرقوم: {{date}}
المحلف: {{deponent_name}} ({{cnic}})
دستخط / نشان انگوٹھا: ________________________`,
    fields: [
      f('f-wnps-sb', 'affidavit_subject', 'Subject (Property Without Possession / Stamp Refund)', 'موضوعِ بیانِ حلفی', 'short_text', true, 'خریداری جائیداد بغیر قبضہ / واپسی رقم اسٹامپ پیپر'),
      f('f-wnps-dn', 'deponent_name', 'Deponent Name', 'نام محلف', 'name'),
      f('f-wnps-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnps-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnps-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnps-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnps-dtl', 'property_or_stamp_details', 'Property / e-Stamp Challan Details', 'جائیداد یا ای-اسٹامپ چالان نمبر و مالیت', 'long_text'),
      f('f-wnps-bd', 'declaration_body', 'Statement of Truth / Refund Ground', 'تفصیلی حلفیہ بیان (عدم قبضہ تصدیق یا اسٹامپ خراب/منسوخ ہونے کی وجہ)', 'long_text'),
      f('f-wnps-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-zakat-cz50',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Zakat Exemption Declaration Affidavit (Form CZ-50)',
    title_ur: 'زکوٰۃ استثنیٰ بیانِ حلفی برائے بینک / سیونگ اکاؤنٹ (فارم CZ-50)',
    description: 'Statutory CZ-50 Zakat exemption declaration under the Zakat and Ushr Ordinance 1980 for banks and savings centres.',
    description_ur: 'بینک یا قومی بچت اکاؤنٹ سے زکوٰۃ کٹوتی سے استثنیٰ کے لیے فارم CZ-50 کے مطابق باضابطہ بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `DECLARATION FOR EXEMPTION FROM DEDUCTION OF ZAKAT (FORM CZ-50)
Under Section 1(3) of the Zakat & Ushr Ordinance, 1980

TO: The Branch Manager, {{bank_name}}, {{branch_name}}
Account Title: {{account_title}} | Account No.: {{account_no}}

I, {{deponent_name}}, S/O / D/O / W/O {{father_name}}, CNIC No. {{cnic}}, Mobile No. {{mobile}}, Resident of {{address}}, do hereby solemnly affirm and declare on oath as under:

1. That I am a Muslim and a follower of Fiqh {{fiqh_sect}}, and according to my faith and the above Fiqh, I am not obliged to pay Zakat in the manner laid down in the Zakat and Ushr Ordinance, 1980 (XVIII of 1980), on the assets/accounts maintained by me.
2. That I hereby request that Zakat may not be deducted at source from my above-mentioned bank/savings account or any profit/dividend thereon.
3. That I undertake to indemnify the Bank against any claim or liability arising out of this declaration.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the declaration made above is true and correct.

DEPONENT SIGNATURE: ________________________
Name: {{deponent_name}} | CNIC: {{cnic}}

WITNESS 1: {{witness_1}}        WITNESS 2: {{witness_2}}`,
    fields: [
      f('f-wncz-bn', 'bank_name', 'Bank / Savings Institution Name', 'بینک یا ادارے کا نام'),
      f('f-wncz-br', 'branch_name', 'Branch Name & City', 'برانچ کا نام و شہر'),
      f('f-wncz-at', 'account_title', 'Account Title', 'اکاؤنٹ ٹائٹل'),
      f('f-wncz-an', 'account_no', 'Account / IBAN Number', 'اکاؤنٹ نمبر'),
      f('f-wncz-dn', 'deponent_name', 'Deponent Name', 'نام محلف', 'name'),
      f('f-wncz-fn', 'father_name', 'Father / Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wncz-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wncz-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wncz-ad', 'address', 'Address', 'پتہ', 'address'),
      f('f-wncz-fq', 'fiqh_sect', 'Fiqh / Jurisprudence Reference', 'فقہ کا نام', 'short_text', true, 'Jafaria / Hanafi (as applicable)'),
      f('f-wncz-ct', 'city', 'City', 'شہر'),
      f('f-wncz-w1', 'witness_1', 'Witness 1 Name & CNIC', 'گواہ 1 کا نام و شناختی کارڈ', 'short_text', false, '____________________'),
      f('f-wncz-w2', 'witness_2', 'Witness 2 Name & CNIC', 'گواہ 2 کا نام و شناختی کارڈ', 'short_text', false, '____________________'),
      f('f-wncz-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-uk-financial',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'UK / Foreign Visit Visa Financial Support & Rental Income Affidavit',
    title_ur: 'برطانیہ / بیرونِ ملک وزٹ ویزا مالی کفالت و آمدنِ کرایہ بیانِ حلفی',
    description: 'Sworn visa financial support affidavit declaring property ownership, monthly rental income, bank transfers, and sponsorship of family.',
    description_ur: 'یو کے یا دیگر ممالک کے وزٹ ویزا کے لیے جائیداد سے ماہانہ کرایہ آمدنی اور والدہ/فیملی کے بینک اکاؤنٹ میں رقوم منتقلی کا بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT OF FINANCIAL SUPPORT, RENTAL INCOME & FUNDS TRANSFER
(For UK / Foreign Visit Visa Application)

I, {{sponsor_name}}, S/O {{sponsor_father}}, CNIC No. {{sponsor_cnic}}, Passport No. {{sponsor_passport}}, Resident of {{sponsor_address}}, do hereby solemnly affirm and declare on oath as under:

1. Property Ownership & Rental Income:
That I am the lawful owner of Property bearing {{property_details}} vide Registered Sale Deed / Allotment No. {{title_doc_no}}. I am deriving a regular monthly rental income of PKR {{monthly_rent}}/- from the tenant vide Rent Agreement (copy annexed).

2. Relationship & Regular Financial Support:
That {{beneficiary_name}}, S/O / D/O / W/O {{beneficiary_father}}, CNIC No. {{beneficiary_cnic}}, Passport No. {{beneficiary_passport}}, is my real {{relationship}} ({{beneficiary_status}}). That I regularly transfer PKR {{monthly_transfer}}/- per month into their Bank Account No. {{bank_account_no}} maintained at {{bank_name}}, {{branch_city}} for maintenance and visa travel support.

3. Undertaking of Expenses:
That I undertake to bear all travel, accommodation, and living expenses of {{beneficiary_name}} for their visit to {{destination_country}} and ensure their timely return to Pakistan.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the contents above are true and correct.

DEPONENT SIGNATURE: ________________________
Name: {{sponsor_name}} | CNIC: {{sponsor_cnic}}`,
    fields: [
      f('f-wnuk-sn', 'sponsor_name', 'Sponsor Name', 'کفیل کا نام', 'name'),
      f('f-wnuk-sf', 'sponsor_father', 'Sponsor Father Name', 'ولدیت کفیل', 'father_name'),
      f('f-wnuk-sc', 'sponsor_cnic', 'Sponsor CNIC', 'شناختی کارڈ کفیل', 'cnic'),
      f('f-wnuk-sp', 'sponsor_passport', 'Sponsor Passport No.', 'پاسپورٹ کفیل', 'short_text', false, 'N/A'),
      f('f-wnuk-sa', 'sponsor_address', 'Sponsor Address', 'پتہ کفیل', 'address'),
      f('f-wnuk-pr', 'property_details', 'Owned Property Details', 'ملکیتی جائیداد کی تفصیل', 'long_text'),
      f('f-wnuk-td', 'title_doc_no', 'Sale Deed / Fard Reference', 'رجسٹری / فرد حوالہ'),
      f('f-wnuk-mr', 'monthly_rent', 'Monthly Rental Income (PKR)', 'ماہانہ کرایہ آمدنی', 'amount'),
      f('f-wnuk-bn', 'beneficiary_name', 'Visa Applicant Name', 'ویزا درخواست گزار کا نام', 'name'),
      f('f-wnuk-bf', 'beneficiary_father', 'Applicant Father / Husband Name', 'ولدیت / زوجیت درخواست گزار', 'father_name'),
      f('f-wnuk-bc', 'beneficiary_cnic', 'Applicant CNIC', 'شناختی کارڈ درخواست گزار', 'cnic'),
      f('f-wnuk-bp', 'beneficiary_passport', 'Applicant Passport No.', 'پاسپورٹ درخواست گزار'),
      f('f-wnuk-rl', 'relationship', 'Relationship (Mother / Wife / Son)', 'رشتہ', 'short_text', true, 'Mother'),
      f('f-wnuk-bs', 'beneficiary_status', 'Applicant Status (Housewife / Student / Dependent)', 'حیثیت (گھریلو خاتون / طالب علم)', 'short_text', true, 'household lady / dependent'),
      f('f-wnuk-mt', 'monthly_transfer', 'Monthly Bank Transfer (PKR)', 'ماہانہ بینک ٹرانسفر رقم', 'amount'),
      f('f-wnuk-ba', 'bank_account_no', 'Beneficiary Bank Account No.', 'بینک اکاؤنٹ نمبر'),
      f('f-wnuk-bk', 'bank_name', 'Bank Name', 'بینک کا نام'),
      f('f-wnuk-bc2', 'branch_city', 'Branch & City', 'برانچ اور شہر'),
      f('f-wnuk-dc', 'destination_country', 'Destination Country', 'متعلقہ ملک', 'short_text', true, 'United Kingdom'),
      f('f-wnuk-ct', 'city', 'City', 'شہر'),
      f('f-wnuk-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-advocate-enroll',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Advocate Enrollment & Non-Employment Affidavit (Bar Council)',
    title_ur: 'بیانِ حلفی برائے وکالت اندراج و نیک چلنی (بار کونسل)',
    description: 'Sworn declaration for enrollment as an Advocate before Provincial Bar Council confirming LLB qualification, pupillage, and no other trade/service.',
    description_ur: 'پنجاب یا صوبائی بار کونسل میں بطور وکیل انرولمنٹ کے لیے عدمِ ملازمت و نیک چلنی کا بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `BEFORE THE {{bar_council_name}}
AFFIDAVIT FOR ENROLLMENT AS AN ADVOCATE

I, {{applicant_name}}, S/O / D/O {{father_name}}, CNIC No. {{cnic}}, Resident of {{address}}, do hereby solemnly affirm and declare on oath as under:

1. That I have passed LL.B Examination from {{university_name}} in the year {{passing_year}} and completed six months mandatory pupillage under {{senior_advocate_name}}, Advocate.
2. That I am not engaged in any government, semi-government, or private salaried employment, business, or trade incompatible with the legal profession.
3. That I have never been convicted of any offence involving moral turpitude nor dismissed from any public service, and I bear good moral character.
4. That I shall abide by the Legal Practitioners & Bar Councils Act, 1973 and the Canons of Professional Conduct and Etiquette.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the above contents are true and correct.

DEPONENT: ________________________
Name: {{applicant_name}} | CNIC: {{cnic}}`,
    fields: [
      f('f-wnae-bc', 'bar_council_name', 'Bar Council Name', 'بار کونسل کا نام', 'short_text', true, 'Punjab Bar Council, Lahore'),
      f('f-wnae-nm', 'applicant_name', 'Applicant Name', 'امیدوار کا نام', 'name'),
      f('f-wnae-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnae-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnae-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnae-uv', 'university_name', 'University Name', 'یونیورسٹی کا نام'),
      f('f-wnae-yr', 'passing_year', 'LL.B Passing Year', 'ایل ایل بی پاس کرنے کا سال'),
      f('f-wnae-sa', 'senior_advocate_name', 'Senior Advocate Name (Pupillage)', 'سینئر وکیل کا نام'),
      f('f-wnae-ct', 'city', 'City', 'شہر'),
      f('f-wnae-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-aff-ostensible-heirs',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-nadra-official',
    title: 'Affidavit by Ostensible Owner & Legal Heirs Declaration',
    title_ur: 'بیانِ حلفی ظاہری مالک (Ostensible Owner) و فہرست ورثاء',
    description: 'Sworn declaration clarifying ostensible/benami ownership or affirming complete surviving legal heirs of a deceased property owner.',
    description_ur: 'جائیداد کے ظاہری مالک کی طرف سے اصل مالک کے حق کی تصدیق یا متوفی کے تمام زندہ شرعی ورثاء کا بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT OF OSTENSIBLE OWNERSHIP / DECLARATION OF LEGAL HEIRS

I, {{deponent_name}}, S/O / D/O / W/O {{father_name}}, CNIC No. {{cnic}}, Resident of {{address}}, do hereby solemnly affirm and declare on oath as under:

1. That property / asset described as {{property_details}} stands in the record in the name of {{recorded_owner_name}}.
2. That the true factual position / surviving legal heirs declaration is as follows:
{{statement_details}}

3. That no legal heir or rightful claimant has been omitted or concealed, and if any statement proves false I shall be liable to civil and criminal consequences.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the above statements are true and correct.

DEPONENT: ________________________
Name: {{deponent_name}} | CNIC: {{cnic}}

WITNESS 1: ________________________        WITNESS 2: ________________________`,
    fields: [
      f('f-wnoh-dn', 'deponent_name', 'Deponent Name', 'نام محلف', 'name'),
      f('f-wnoh-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnoh-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnoh-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnoh-pr', 'property_details', 'Property / Asset Details', 'جائیداد یا اثاثے کی تفصیل', 'long_text'),
      f('f-wnoh-ro', 'recorded_owner_name', 'Recorded / Deceased Owner Name', 'ریکارڈ شدہ مالک / متوفی کا نام', 'name'),
      f('f-wnoh-sd', 'statement_details', 'Ostensible Ownership / Complete Heirs List', 'ظاہری ملکیت یا مکمل ورثاء کی تفصیل', 'long_text'),
      f('f-wnoh-ct', 'city', 'City', 'شہر'),
      f('f-wnoh-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 2. PROPERTY DEEDS — SURRENDER, TATIMA & HOUSING SOCIETY (دستاویزاتِ جائیداد)
  // ==========================================================================
  {
    id: 'tpl-wn-prop-surrender-deed',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-sale-deeds',
    title: 'Surrender Deed / Decree Holder Relinquishment Registry (Musawada)',
    title_ur: 'مسودہ رجسٹری سرینڈر ڈیڈ / دستبرداری حصہ بذریعہ نمائندہ عدالت یا باہمی',
    description: 'Formal Surrender Deed (Musawada Registry) with complete property schedule, Khewat/Khasra/PT-1, four boundaries, and relinquishment clauses.',
    description_ur: 'عدالتی ڈگری، ہاؤسنگ سوسائٹی یا باہمی تصفیے کے تحت اپنے ملکیتی یا وراثتی حصے سے دستبرداری کا مکمل مسودہ رجسٹری بمعہ تفصیلِ جائیداد و حدودِ اربعہ۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

مسودہ رجسٹری دستبرداری / سرینڈر ڈیڈ (Surrender Deed)

آج مورخہ {{date}} کو بمقام {{district}} فریقینِ ذیل کے مابین یہ دستبرداری نامہ / سرینڈر ڈیڈ بقائمی ہوش و حواس تحریر و تکمیل پاتا ہے:

فریقِ اوّل (دستبردار کنندہ / نمائندہ عدالت):
جناب / محترمہ {{surrenderor_name}} ولد / زوجہ {{surrenderor_father}}، حامل شناختی کارڈ نمبر {{surrenderor_cnic}}، ساکن {{surrenderor_address}}۔

فریقِ دوم (بحقِ وصول کنندہ حق / ڈگری دار):
جناب / محترمہ {{beneficiary_name}} ولد / زوجہ {{beneficiary_father}}، حامل شناختی کارڈ نمبر {{beneficiary_cnic}}، ساکن {{beneficiary_address}}۔

جدولِ تفصیلِ جائیداد و حدودِ اربعہ:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{plot_house_no}}
• موضع / کنٹونمنٹ / سوسائٹی: {{mauza_society}} | ضلع: {{district}}
• کھیوٹ / کھتونی / خسرہ / PT-1 نمبر: {{khewat_khasra}} | کل رقبہ: {{total_area}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

پس منظر و اقرارِ دستبرداری:
1۔ یہ کہ متوفی / اصل مالک {{original_owner}} مندرجہ بالا جدول کی جائیداد بمقدار کل رقبہ {{total_area}} کے قانونی مالک و قابض تھے۔
2۔ یہ کہ بموجب {{court_or_settlement_ref}} فریقِ اوّل کو مذکورہ جائیداد میں حصہ بمقدار {{surrendered_share}} حاصل تھا۔
3۔ یہ کہ اب فریقِ اوّل بقائمی ہوش و حواس و برضا و رغبت اپنے مندرجہ بالا تمام ملکیتی و وراثتی حصہ جات بمقدار {{surrendered_share}} سے بحقِ فریقِ دوم ہمیشہ کے لیے دستبردار (Surrender / Relinquish) ہوتا ہے، جس کے بعد فریقِ دوم جائیدادِ مذکورہ کا واحد و مکمل مالک و قابض متصور ہوگا۔
4۔ یہ کہ آئندہ فریقِ اوّل یا اس کے شرعی و قانونی ورثاء کا مذکورہ دستبردار شدہ حصے پر کسی قسم کا کوئی حق، تعلق یا دعویٰ باقی نہیں رہے گا، اور فریقِ دوم محکمہ مال، سب رجسٹرار آفس، ایکسائز (PT-1) یا سوسائٹی میں اپنا نام بطور مالک درج کرانے کا مکمل مجاز ہوگا۔

دستخط و نشانِ انگوٹھا دستبردار کنندہ: ________________________
نام: {{surrenderor_name}} ({{surrenderor_cnic}})

دستخط وصول کنندہ: ________________________ ({{beneficiary_name}})
گواہ شد (1): ________________________        گواہ شد (2): ________________________
تاریخ: {{date}}`,
    fields: [
      { ...f('f-wnsd-sn', 'surrenderor_name', 'Surrenderor / Court Rep Name', 'دستبردار کنندہ / نمائندہ عدالت کا نام', 'name'), section_id: 'surrenderor', section_title_ur: 'فریقِ اوّل (دستبردار کنندہ)' },
      { ...f('f-wnsd-sf', 'surrenderor_father', 'Father / Husband Name', 'ولدیت / زوجیت', 'father_name'), section_id: 'surrenderor', section_title_ur: 'فریقِ اوّل (دستبردار کنندہ)' },
      { ...f('f-wnsd-sc', 'surrenderor_cnic', 'Surrenderor CNIC', 'شناختی کارڈ نمبر', 'cnic'), section_id: 'surrenderor', section_title_ur: 'فریقِ اوّل (دستبردار کنندہ)' },
      { ...f('f-wnsd-sa', 'surrenderor_address', 'Surrenderor Address', 'رہائشی پتہ', 'address'), section_id: 'surrenderor', section_title_ur: 'فریقِ اوّل (دستبردار کنندہ)' },

      { ...f('f-wnsd-bn', 'beneficiary_name', 'Beneficiary / Decree Holder Name', 'بحقِ (وصول کنندہ کا نام)', 'name'), section_id: 'beneficiary', section_title_ur: 'فریقِ دوم (بحقِ وصول کنندہ)' },
      { ...f('f-wnsd-bf', 'beneficiary_father', 'Beneficiary Father / Husband', 'ولدیت / زوجیت', 'father_name'), section_id: 'beneficiary', section_title_ur: 'فریقِ دوم (بحقِ وصول کنندہ)' },
      { ...f('f-wnsd-bc', 'beneficiary_cnic', 'Beneficiary CNIC', 'شناختی کارڈ نمبر', 'cnic'), section_id: 'beneficiary', section_title_ur: 'فریقِ دوم (بحقِ وصول کنندہ)' },
      { ...f('f-wnsd-ba', 'beneficiary_address', 'Beneficiary Address', 'پتہ', 'address'), section_id: 'beneficiary', section_title_ur: 'فریقِ دوم (بحقِ وصول کنندہ)' },

      { id: 'f-wnsd-pt', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Agricultural Land'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان', 'زرعی اراضی'], default_value: 'رہائشی مکان' },
      { ...f('f-wnsd-pno', 'plot_house_no', 'House / Plot / Shop No.', 'مکان / پلاٹ / دکان نمبر'), section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل' },
      { ...f('f-wnsd-kh', 'khewat_khasra', 'Khewat / Khasra / PT-1 No.', 'کھیوٹ / کھتونی / خسرہ / PT-1 نمبر'), section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل' },
      { ...f('f-wnsd-ta', 'total_area', 'Total Property Area', 'جائیداد کا کل رقبہ'), section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل' },
      { ...f('f-wnsd-ms', 'mauza_society', 'Mauza / Cantonment / Society', 'موضع / کنٹونمنٹ / سوسائٹی'), section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل' },
      { ...f('f-wnsd-ds', 'district', 'District', 'ضلع'), section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل' },

      { ...f('f-wnsd-bn1', 'boundary_north', 'North Boundary', 'حدِ شمال'), section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)' },
      { ...f('f-wnsd-bs1', 'boundary_south', 'South Boundary', 'حدِ جنوب'), section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)' },
      { ...f('f-wnsd-be1', 'boundary_east', 'East Boundary', 'حدِ مشرق'), section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)' },
      { ...f('f-wnsd-bw1', 'boundary_west', 'West Boundary', 'حدِ مغرب'), section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)' },

      { ...f('f-wnsd-oo', 'original_owner', 'Original / Deceased Owner Name', 'اصل مالک یا متوفی کا نام', 'name'), section_id: 'share', section_title_ur: 'حصہ و عدالتی / خاندانی حوالہ' },
      { ...f('f-wnsd-sh', 'surrendered_share', 'Surrendered Share / Area', 'دستبردار کردہ حصہ / رقبہ'), section_id: 'share', section_title_ur: 'حصہ و عدالتی / خاندانی حوالہ' },
      { ...f('f-wnsd-cs', 'court_or_settlement_ref', 'Court Decree / Family Settlement Ref', 'عدالتی حکم، ڈگری یا باہمی تصفیہ کا حوالہ', 'long_text'), section_id: 'share', section_title_ur: 'حصہ و عدالتی / خاندانی حوالہ' },
      { ...f('f-wnsd-dt', 'date', 'Date', 'تاریخِ تحریر', 'date'), section_id: 'share', section_title_ur: 'حصہ و عدالتی / خاندانی حوالہ' },
    ],
  },
  {
    id: 'tpl-wn-prop-tatima-registry',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-sale-deeds',
    title: 'Tatima / Supplementary Rectification Registry Deed (Urdu)',
    title_ur: 'تتمہ رجسٹری (تصحیح نام، رقبہ، خسرہ یا حدودِ اربعہ از سابقہ بیع نامہ)',
    description: 'Supplementary rectification deed (Tatima Registry) correcting clerical error in buyer/seller name, Khasra number, area, or boundaries in a prior registered sale deed.',
    description_ur: 'سابقہ رجسٹرڈ بیع نامہ یا ہبہ نامہ میں نام، ولدیت، شناختی کارڈ، خسرہ نمبر یا حدودِ اربعہ کی کتابتی غلطی درست کرنے کی مستند تتمہ رجسٹری۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

تتمہ رجسٹری (تصحیح و ترمیم سابقہ رجسٹرڈ دستاویز)
روبرو سب رجسٹرار: {{sub_registrar_office}} | تاریخ: {{date}}

فریقِ اوّل (مقر / بائع):
جناب / محترمہ {{seller_name}} ولد / زوجہ {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، ساکن {{seller_address}}۔

فریقِ دوم (مشتری / بحق):
جناب / محترمہ {{buyer_name}} ولد / زوجہ {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، ساکن {{buyer_address}}۔

تفصیلِ جائیداد و سابقہ رجسٹرڈ دستاویز:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ نمبر: {{plot_house_no}} | کل رقبہ: {{land_area}}
• کھیوٹ / خسرہ / موضع: {{property_details}}
• سابقہ دستاویز: {{original_deed_type}} رجسٹرڈ نمبر {{original_reg_no}}، بہی نمبر {{bahi_no}}، جلد نمبر {{jild_no}}، مورخہ {{original_reg_date}}

مضمون و اقرارِ تصحیح:
1۔ یہ کہ فریقِ اوّل نے مندرجہ بالا جائیداد کا {{original_deed_type}} رجسٹرڈ نمبر {{original_reg_no}} بہی نمبر {{bahi_no}} جلد نمبر {{jild_no}} مورخہ {{original_reg_date}} بحقِ فریقِ دوم دفتر سب رجسٹرار {{sub_registrar_office}} میں رجسٹر کروایا تھا۔
2۔ یہ کہ مذکورہ سابقہ دستاویز میں سہواً / کتابتی غلطی سے "{{erroneous_entry}}" تحریر ہو گیا تھا، جبکہ اصل ریکارڈ اور موقع کے مطابق درست و صحیح اندراج "{{corrected_entry}}" ہے۔
3۔ یہ کہ تتمہ رجسٹری ہٰذا کے ذریعے سابقہ رجسٹرڈ دستاویز میں مذکورہ بالا غلطی کی باقاعدہ تصحیح کی جاتی ہے اور آئندہ تمام سرکاری و قانونی مقاصد کے لیے اسے "{{corrected_entry}}" ہی سمجھا، مانا اور پڑھا جائے۔
4۔ یہ کہ تتمہ رجسٹری ہٰذا کو سابقہ رجسٹرڈ دستاویز نمبر {{original_reg_no}} مورخہ {{original_reg_date}} کا لازمی جزو تصور کیا جائے، جبکہ سابقہ دستاویز کی بقیہ تمام شرائط، زرِ ثمن اور ملکیتی حقوق بدستور برقرار و نافذ رہیں گے۔

دستخط فریقِ اوّل: ________________________        دستخط فریقِ دوم: ________________________
نام: {{seller_name}} ({{seller_cnic}})            نام: {{buyer_name}} ({{buyer_cnic}})

گواہ شد (1): ________________________              گواہ شد (2): ________________________`,
    fields: [
      { ...f('f-wntr-sn', 'seller_name', 'First Party (Seller/Donor) Name', 'فریق اوّل کا نام', 'name'), section_id: 'first_party', section_title_ur: 'فریقِ اوّل (بائع / مقر)' },
      { ...f('f-wntr-sf', 'seller_father', 'First Party Father / Husband', 'ولدیت / زوجیت فریق اوّل', 'father_name'), section_id: 'first_party', section_title_ur: 'فریقِ اوّل (بائع / مقر)' },
      { ...f('f-wntr-sc', 'seller_cnic', 'First Party CNIC', 'شناختی کارڈ فریق اوّل', 'cnic'), section_id: 'first_party', section_title_ur: 'فریقِ اوّل (بائع / مقر)' },
      { ...f('f-wntr-sa', 'seller_address', 'First Party Address', 'پتہ فریق اوّل', 'address'), section_id: 'first_party', section_title_ur: 'فریقِ اوّل (بائع / مقر)' },

      { ...f('f-wntr-bn', 'buyer_name', 'Second Party (Buyer/Donee) Name', 'فریق دوم کا نام', 'name'), section_id: 'second_party', section_title_ur: 'فریقِ دوم (مشتری / بحق)' },
      { ...f('f-wntr-bf', 'buyer_father', 'Second Party Father / Husband', 'ولدیت / زوجیت فریق دوم', 'father_name'), section_id: 'second_party', section_title_ur: 'فریقِ دوم (مشتری / بحق)' },
      { ...f('f-wntr-bc', 'buyer_cnic', 'Second Party CNIC', 'شناختی کارڈ فریق دوم', 'cnic'), section_id: 'second_party', section_title_ur: 'فریقِ دوم (مشتری / بحق)' },
      { ...f('f-wntr-ba', 'buyer_address', 'Second Party Address', 'پتہ فریق دوم', 'address'), section_id: 'second_party', section_title_ur: 'فریقِ دوم (مشتری / بحق)' },

      { id: 'f-wntr-pt', section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Agricultural Land'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان', 'زرعی اراضی'], default_value: 'رہائشی مکان' },
      { ...f('f-wntr-pno', 'plot_house_no', 'House / Plot / Shop No.', 'مکان / پلاٹ نمبر'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-ar', 'land_area', 'Total Area', 'کل رقبہ'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-pr', 'property_details', 'Khewat / Khasra / Mauza Details', 'کھیوٹ، خسرہ نمبر اور موضع/محلہ'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-sr', 'sub_registrar_office', 'Sub-Registrar Office', 'سب رجسٹرار آفس'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-ot', 'original_deed_type', 'Original Deed Type', 'سابقہ دستاویز کی قسم', 'short_text', true, 'بیع نامہ'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-rn', 'original_reg_no', 'Original Registration No.', 'سابقہ رجسٹری نمبر'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-bh', 'bahi_no', 'Bahi No.', 'بہی نمبر', 'short_text', false, '1'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-jl', 'jild_no', 'Jild No.', 'جلد نمبر', 'short_text', false, '____'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },
      { ...f('f-wntr-od', 'original_reg_date', 'Original Registration Date', 'سابقہ رجسٹری کی تاریخ', 'date'), section_id: 'property', section_title_ur: 'جائیداد و سابقہ رجسٹری کا حوالہ' },

      { ...f('f-wntr-er', 'erroneous_entry', 'Incorrect Text in Prior Deed', 'سابقہ دستاویز میں غلط اندراج'), section_id: 'rectification', section_title_ur: 'تصحیح (غلط بمقابلہ درست اندراج)' },
      { ...f('f-wntr-cr', 'corrected_entry', 'Correct Text to Be Read', 'درست اندراج جو پڑھا جائے'), section_id: 'rectification', section_title_ur: 'تصحیح (غلط بمقابلہ درست اندراج)' },
      { ...f('f-wntr-dt', 'date', 'Execution Date', 'تاریخِ تحریر', 'date'), section_id: 'rectification', section_title_ur: 'تصحیح (غلط بمقابلہ درست اندراج)' },
    ],
  },
  {
    id: 'tpl-wn-prop-society-sale',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-agreements',
    title: 'Housing Society Plot / Apartment Agreement to Sell (Bahria / DHA / Askari)',
    title_ur: 'اقرار نامہ بیع پلاٹ / اپارٹمنٹ (بحریہ ٹاؤن / ڈی ایچ اے / عسکری)',
    description: 'Comprehensive English Agreement to Sell designed for housing society plots & apartments with NDC/transfer fee and token/balance schedule.',
    description_ur: 'بحریہ ٹاؤن، ڈی ایچ اے، عسکری یا دیگر ہاؤسنگ سوسائٹیز کے پلاٹ یا فلیٹ کی خرید و فروخت کا مکمل انگریزی معاہدہ۔',
    language: 'en',
    version: 2,
    is_active: true,
    fixed_legal_text: `AGREEMENT TO SELL (HOUSING SOCIETY PLOT / APARTMENT)

This Agreement to Sell is executed on this {{date}} at {{city}}, by and between:

FIRST PARTY (SELLER): {{seller_name}}, S/O / W/O {{seller_father}}, CNIC No. {{seller_cnic}}, Mobile: {{seller_mobile}}, Resident of {{seller_address}} (hereinafter called the "Seller").
AND
SECOND PARTY (PURCHASER): {{buyer_name}}, S/O / W/O {{buyer_father}}, CNIC No. {{buyer_cnic}}, Mobile: {{buyer_mobile}}, Resident of {{buyer_address}} (hereinafter called the "Purchaser").

WHEREAS the Seller is the absolute allottee / owner in possession of {{property_type}} No. {{plot_apt_no}}, Block/Sector {{sector_block}}, measuring {{area}}, situated in {{society_name}}, {{city}} (hereinafter called the "Said Property").

NOW THIS AGREEMENT WITNESSETH AS UNDER:
1. Total Sale Consideration: The Seller has agreed to sell the Said Property to the Purchaser for a total lump-sum sale consideration of PKR {{total_price}}/- (Rupees {{total_price_words}} only).
2. Advance / Earnest Money (Bayana): The Purchaser has paid PKR {{bayana_amount}}/- via {{payment_mode}} to the Seller as earnest money upon signing this Agreement, the receipt whereof the Seller hereby acknowledges.
3. Balance Payment & Transfer at Society Office: The remaining balance of PKR {{balance_amount}}/- shall be paid by the Purchaser on or before {{final_date}} at the {{society_name}} Transfer Office simultaneously upon completion of NDC, biometric verification, and issuance of Transfer Letter in favour of the Purchaser.
4. Dues & Transfer Taxes: All society maintenance, development charges, and utility arrears up to the date of transfer shall be cleared by the Seller. Society transfer fee and statutory CGT/Advance Taxes shall be borne as mutually agreed: {{tax_allocation}}.
5. Default Clause: In case the Seller backs out, they shall pay double the earnest money to the Purchaser who may also sue for Specific Performance. If the Purchaser fails to pay the balance by {{final_date}}, the earnest money shall stand forfeited.

SELLER: ________________________ ({{seller_name}})      PURCHASER: ________________________ ({{buyer_name}})
WITNESS 1: ________________________                     WITNESS 2: ________________________`,
    fields: [
      { ...f('f-wnss-sn', 'seller_name', 'Seller Name', 'فروخت کنندہ کا نام', 'name'), section_id: 'seller', section_title_ur: 'فریقِ اوّل (Seller)' },
      { ...f('f-wnss-sf', 'seller_father', 'Seller Father Name', 'ولدیت فروخت کنندہ', 'father_name'), section_id: 'seller', section_title_ur: 'فریقِ اوّل (Seller)' },
      { ...f('f-wnss-sc', 'seller_cnic', 'Seller CNIC', 'شناختی کارڈ فروخت کنندہ', 'cnic'), section_id: 'seller', section_title_ur: 'فریقِ اوّل (Seller)' },
      { ...f('f-wnss-sm', 'seller_mobile', 'Seller Mobile', 'موبائل فروخت کنندہ', 'mobile'), section_id: 'seller', section_title_ur: 'فریقِ اوّل (Seller)' },
      { ...f('f-wnss-sa', 'seller_address', 'Seller Address', 'پتہ فروخت کنندہ', 'address'), section_id: 'seller', section_title_ur: 'فریقِ اوّل (Seller)' },

      { ...f('f-wnss-bn', 'buyer_name', 'Purchaser Name', 'خریدار کا نام', 'name'), section_id: 'buyer', section_title_ur: 'فریقِ دوم (Purchaser)' },
      { ...f('f-wnss-bf', 'buyer_father', 'Purchaser Father Name', 'ولدیت خریدار', 'father_name'), section_id: 'buyer', section_title_ur: 'فریقِ دوم (Purchaser)' },
      { ...f('f-wnss-bc', 'buyer_cnic', 'Purchaser CNIC', 'شناختی کارڈ خریدار', 'cnic'), section_id: 'buyer', section_title_ur: 'فریقِ دوم (Purchaser)' },
      { ...f('f-wnss-bm', 'buyer_mobile', 'Purchaser Mobile', 'موبائل خریدار', 'mobile'), section_id: 'buyer', section_title_ur: 'فریقِ دوم (Purchaser)' },
      { ...f('f-wnss-ba', 'buyer_address', 'Purchaser Address', 'پتہ خریدار', 'address'), section_id: 'buyer', section_title_ur: 'فریقِ دوم (Purchaser)' },

      { ...f('f-wnss-pt', 'property_type', 'Property Type (Plot / Apartment / Villa)', 'جائیداد کی قسم', 'short_text', true, 'Residential Plot / Apartment'), section_id: 'property', section_title_ur: 'سوسائٹی پلاٹ / اپارٹمنٹ کی تفصیل' },
      { ...f('f-wnss-pn', 'plot_apt_no', 'Plot / Apartment No.', 'پلاٹ یا اپارٹمنٹ نمبر'), section_id: 'property', section_title_ur: 'سوسائٹی پلاٹ / اپارٹمنٹ کی تفصیل' },
      { ...f('f-wnss-sb', 'sector_block', 'Sector / Precinct / Phase', 'سیکٹر / فیز / بلاک'), section_id: 'property', section_title_ur: 'سوسائٹی پلاٹ / اپارٹمنٹ کی تفصیل' },
      { ...f('f-wnss-ar', 'area', 'Area / Size', 'رقبہ / سائز'), section_id: 'property', section_title_ur: 'سوسائٹی پلاٹ / اپارٹمنٹ کی تفصیل' },
      { ...f('f-wnss-sc2', 'society_name', 'Housing Society Name', 'سوسائٹی کا نام', 'short_text', true, 'Bahria Town / DHA'), section_id: 'property', section_title_ur: 'سوسائٹی پلاٹ / اپارٹمنٹ کی تفصیل' },
      { ...f('f-wnss-ct', 'city', 'City', 'شہر'), section_id: 'property', section_title_ur: 'سوسائٹی پلاٹ / اپارٹمنٹ کی تفصیل' },

      { ...f('f-wnss-tp', 'total_price', 'Total Price (PKR)', 'کل قیمت (روپے)', 'amount'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-tw', 'total_price_words', 'Total Price in Words', 'کل قیمت الفاظ میں'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-by', 'bayana_amount', 'Earnest Money Paid (PKR)', 'وصول شدہ بیعانہ', 'amount'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-pm', 'payment_mode', 'Payment Mode', 'طریقہ ادائیگی', 'short_text', true, 'Pay Order / Bank Transfer'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-bl', 'balance_amount', 'Balance Amount (PKR)', 'بقیہ رقم', 'amount'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-fd', 'final_date', 'Final Transfer Date', 'آخری تاریخ انتقال', 'date'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-tx', 'tax_allocation', 'Tax & Transfer Fee Allocation', 'ٹیکس و ٹرانسفر فیس ذمہ داری', 'short_text', true, 'Seller pays 236C & Seller dues; Purchaser pays 236K & Society Transfer Fee'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
      { ...f('f-wnss-dt', 'date', 'Execution Date', 'تاریخِ تحریر', 'date'), section_id: 'payment', section_title_ur: 'قیمت، بیعانہ و ٹرانسفر شرائط' },
    ],
  },

  // ==========================================================================
  // 3. POWERS OF ATTORNEY & VAKALATNAMAS (مختار نامہ و وکالت نامہ)
  // ==========================================================================
  {
    id: 'tpl-wn-poa-car-transfer',
    category_id: 'cat-stamps',
    subcategory_id: '',
    title: 'Car / Vehicle Transfer Special Power of Attorney (Urdu)',
    title_ur: 'مختار نامہ خاص برائے ٹرانسفر، بائیو میٹرک و مقدمہ گاڑی',
    description: 'Special Power of Attorney authorizing an attorney to transfer, complete Excise & Taxation formalities, or relinquish inheritance share in a vehicle.',
    description_ur: 'گاڑی کی ایکسائز آفس سے ٹرانسفر، ٹی او فارم، بائیو میٹرک اور عدالتی پیروی کے لیے مختار نامہ خاص۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

مختار نامہ خاص برائے ٹرانسفر و کارروائی گاڑی

منکہ {{principal_name}} ولد/زوجہ {{principal_father}}، شناختی کارڈ نمبر {{principal_cnic}}، ساکن {{principal_address}} کا/کی ہوں۔

یہ کہ من مقر گاڑی {{vehicle_make_model}} رجسٹریشن نمبر {{reg_no}}، انجن نمبر {{engine_no}}، چیسز نمبر {{chassis_no}} ماڈل {{model_year}} کی قانونی ملکیت / وراثتی حصہ کا حامل ہے۔ چونکہ من مقر ذاتی مصروفیات / پردہ نشین خاتون ہونے / بیرونِ ملک رہائش کے باعث محکمہ ایکسائز اینڈ ٹیکسیشن آفس {{excise_city}} و عدالت میں خود حاضر ہونے سے قاصر ہے:

لہٰذا من مقر نے بقائمی ہوش و حواس مسمی {{attorney_name}} ولد {{attorney_father}}، شناختی کارڈ نمبر {{attorney_cnic}}، ساکن {{attorney_address}} کو اپنا مختارِ خاص مقرر کیا ہے اور اختیار دیا ہے کہ وہ:

1۔ محکمہ ایکسائز اینڈ ٹیکسیشن آفس میں پیش ہو کر گاڑی مذکورہ بالا کی ٹرانسفر، ٹی او فارم (T.O Form)، بائیو میٹرک اور سمارٹ کارڈ کے حصول کے تمام معاملات طے کرے۔
2۔ گاڑی مذکورہ کی بابت کوئی درخواست، بیان، بیانِ حلفی یا رسید تحریر کرے و جمع کروائے۔
3۔ اگر گاڑی وراثتی یا عدالتی ڈگری سے متعلق ہو تو عدالت میں پیش ہو کر دعویٰ/جواب دہی دائر کرے، وکیل مقرر کرے اور میرے حصے کی منتقلی بحق {{transferee_name}} مکمل کروائے۔

مختارِ خاص کا ہر فعل و عمل من مقر کی ذات سے تصور ہوگا اور منظور و مقبول ہوگا۔

المرقوم: {{date}}
مختار دہندہ: {{principal_name}} ({{principal_cnic}})      دستخط / انگوٹھا: ________________________
مختار خاص: {{attorney_name}} ({{attorney_cnic}})          دستخط: ________________________
گواہ (1): ________________________                        گواہ (2): ________________________`,
    fields: [
      f('f-wnct-pn', 'principal_name', 'Principal / Owner Name', 'مختار دہندہ (مالک) کا نام', 'name'),
      f('f-wnct-pf', 'principal_father', 'Principal Father / Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wnct-pc', 'principal_cnic', 'Principal CNIC', 'شناختی کارڈ مختار دہندہ', 'cnic'),
      f('f-wnct-pa', 'principal_address', 'Principal Address', 'پتہ مختار دہندہ', 'address'),
      f('f-wnct-vm', 'vehicle_make_model', 'Vehicle Make & Colour', 'گاڑی کا نام و رنگ', 'short_text', true, 'ٹویوٹا کرولا / سوزوکی'),
      f('f-wnct-rn', 'reg_no', 'Registration Number', 'رجسٹریشن نمبر'),
      f('f-wnct-en', 'engine_no', 'Engine Number', 'انجن نمبر'),
      f('f-wnct-cn', 'chassis_no', 'Chassis Number', 'چیسز نمبر'),
      f('f-wnct-yr', 'model_year', 'Model Year', 'ماڈل سال'),
      f('f-wnct-ec', 'excise_city', 'Excise Office City', 'ایکسائز آفس شہر'),
      f('f-wnct-an', 'attorney_name', 'Attorney Name', 'مختارِ خاص کا نام', 'name'),
      f('f-wnct-af', 'attorney_father', 'Attorney Father Name', 'ولدیت مختارِ خاص', 'father_name'),
      f('f-wnct-ac', 'attorney_cnic', 'Attorney CNIC', 'شناختی کارڈ مختارِ خاص', 'cnic'),
      f('f-wnct-aa', 'attorney_address', 'Attorney Address', 'پتہ مختارِ خاص', 'address'),
      f('f-wnct-tn', 'transferee_name', 'Transferee / Buyer Name', 'نام خریدار / منتقل الیہ', 'short_text', false, 'خریدار / متعلقہ وارث'),
      f('f-wnct-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-poa-gpa-endorsement',
    category_id: 'cat-property',
    subcategory_id: '',
    title: 'Sub-Registrar Endorsement for Registration of General Power of Attorney',
    title_ur: 'مختار نامہ عام کی رجسٹریشن و تصدیق کی تحریر (پُشت تحریر سب رجسٹرار)',
    description: 'Standard Sub-Registrar office presentation & registration endorsement sheet attached with General Power of Attorney in Urdu.',
    description_ur: 'سب رجسٹرار آفس میں مختار نامہ عام پیش کرنے، شناخت و بیانِ تصدیق اور بہی/جلد سرٹیفکیٹ کی معیاری تحریر۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

تحریر پیشی و سرٹیفکیٹ رجسٹریشن مختار نامہ عام
(پُشتِ دستاویز برائے دفتر سب رجسٹرار)

مختار نامہ عام ہٰذا مسمی/مسماۃ {{principal_name}} ولد/زوجہ {{principal_father}}، شناختی کارڈ نمبر {{principal_cnic}}، ساکن {{principal_address}} نے بغرضِ رجسٹریشن ہمارے دفتر میں مورخہ {{date}}، بروز {{day_name}}، بوقت مابین {{time_slot}} پیش کیا۔

العبد / مختار دہندہ: {{principal_name}} (شناختی کارڈ: {{principal_cnic}})
دستخط / نشان انگوٹھا: ________________________          سب رجسٹرار {{tehsil_district}}

تصدیقِ مضمون و شناخت:
مضمونِ دستاویز مختار دہندہ کو پڑھ کر سنایا و سمجھایا گیا ہے جس کو اس نے پڑھ و سمجھ کر درست تسلیم کیا۔ مختار دہندہ مذکورہ کو گواہانِ ذیل نے شناخت کیا جن کی معتبری کا ہمیں اطمینان ہے:
گواہ نمبر 1: {{witness_1}}          دستخط گواہ 1: ________________________
گواہ نمبر 2: {{witness_2}}          دستخط گواہ 2: ________________________

                                                        سب رجسٹرار {{tehsil_district}}

(سرٹیفکیٹ اندراج)
دستاویز ہٰذا رجسٹرڈ نمبر __________________ بہی نمبر __________________ جلد نمبر __________________ صفحہ نمبر __________________ پر آج مورخہ __________________ بروز __________________ درج ہوئی اور اس کی نقل زائد بہی نمبر __________________ جلد نمبر __________________ صفحات نمبر __________________ پر چسپاں کیے گئے ہیں۔ دستخط / انگوٹھے متعلقین ہمارے روبرو ثبت ہوئے۔

                                                        مہر و دستخط سب رجسٹرار {{tehsil_district}}`,
    fields: [
      f('f-wnge-pn', 'principal_name', 'Principal Name', 'مختار دہندہ کا نام', 'name'),
      f('f-wnge-pf', 'principal_father', 'Principal Father Name', 'ولدیت مختار دہندہ', 'father_name'),
      f('f-wnge-pc', 'principal_cnic', 'Principal CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnge-pa', 'principal_address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnge-dt', 'date', 'Presentation Date', 'تاریخ پیشی', 'date'),
      f('f-wnge-dy', 'day_name', 'Day of Week', 'دن', 'short_text', true, 'پیر'),
      f('f-wnge-tm', 'time_slot', 'Time Slot', 'وقت پیشی', 'short_text', true, '10:00 تا 11:00 بجے صبح'),
      f('f-wnge-td', 'tehsil_district', 'Sub-Registrar Tehsil / District', 'تحصیل / ضلع سب رجسٹرار'),
      f('f-wnge-w1', 'witness_1', 'Witness 1 (Name, Father, CNIC)', 'گواہ نمبر 1 کی مکمل تفصیل'),
      f('f-wnge-w2', 'witness_2', 'Witness 2 (Name, Father, CNIC)', 'گواہ نمبر 2 کی مکمل تفصیل'),
    ],
  },
  {
    id: 'tpl-wn-poa-succession-urdu',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Special Power of Attorney for Succession Certificate (Bank / Court)',
    title_ur: 'مختار نامہ خاص برائے حصول جانشینی سرٹیفکیٹ و بینک رقوم',
    description: 'Special Power of Attorney executed by legal heirs authorizing one heir to apply for Succession Certificate and collect deceased bank funds.',
    description_ur: 'متوفی کے قانونی ورثاء کی جانب سے کسی ایک وارث کو عدالت یا نادرا سے جانشینی سرٹیفکیٹ اور بینک رقوم وصولی کا مختار نامہ خاص۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

مختار نامہ خاص برائے حصولِ جانشینی سرٹیفکیٹ و وصولی بینک رقوم

مایانکہ جملہ شرعی ورثاء تفصیل: {{principals_list}}، ساکنان {{principals_address}} کے رہائشی ہیں۔

یہ کہ ہم مظہران کے {{relation_to_deceased}} مسمی/مسماۃ {{deceased_name}} مورخہ {{death_date}} کو برضائے الٰہی وفات پا گئے۔ متوفی/متوفیہ کی وفات کے بعد ہم مظہران اور {{attorney_name}} متوفی کے قانونی و شرعی وارثان ہیں۔ متوفی کی درج ذیل رقوم / اثاثے مختلف بینک اکاؤنٹس میں موجود ہیں:
{{bank_accounts_schedule}}

چونکہ ہم مظہران بوجہ ذاتی مصروفیات و بیرونِ شہر/بیرونِ ملک رہائش خود عدالتِ عالیہ / سول عدالت / نادرا جانشینی یونٹ میں حاضر ہو کر کارروائی و رقم وصول کرنے سے قاصر ہیں، لہٰذا ہم بقائمی ہوش و حواس اپنے شریک وارث مسمی/مسماۃ {{attorney_name}} ولد/زوجہ {{attorney_father}}، شناختی کارڈ نمبر {{attorney_cnic}} کو اپنا مختارِ خاص مقرر کرتے ہیں اور جملہ اختیارات دیتے ہیں کہ وہ:

1۔ مجاز عدالت / نادرا SFU میں درخواست جانشینی سرٹیفکیٹ دائر کرے، پیروی کرے اور بیانات قلمبند کروائے۔
2۔ سرٹیفکیٹ حاصل کر کے متعلقہ بینکوں / اداروں سے متوفی کے تمام اکاؤنٹس سے کل رقم بشمول منافع و پنشن بقایاجات وصول کرے اور بعد ازاں تمام ورثاء میں شرعی حصص کے مطابق تقسیم کرے۔

مختارِ خاص کا ہر عمل ہم مظہران کو منظور و مقبول ہوگا۔

المرقوم: {{date}}
دستخط و شناختی کارڈ جملہ مختار دہندگان:
__________________________________________________________________

مختار خاص: {{attorney_name}} ({{attorney_cnic}})          گواہان: ________________________`,
    fields: [
      f('f-wnsp-pl', 'principals_list', 'Executing Legal Heirs (Names, Relations & CNICs)', 'مختار دہندگان ورثاء کے نام، ولدیت و شناختی کارڈ نمبرز', 'long_text'),
      f('f-wnsp-pa', 'principals_address', 'Address of Heirs', 'ورثاء کا پتہ', 'address'),
      f('f-wnsp-rl', 'relation_to_deceased', 'Deceased Relationship (Father / Mother / Husband)', 'متوفی سے رشتہ', 'short_text', true, 'والد / والدہ'),
      f('f-wnsp-dn', 'deceased_name', 'Deceased Name', 'متوفی کا نام', 'name'),
      f('f-wnsp-dd', 'death_date', 'Date of Death', 'تاریخِ وفات', 'date'),
      f('f-wnsp-ba', 'bank_accounts_schedule', 'Bank Accounts / Pension / Assets Schedule', 'بینک اکاؤنٹس، برانچ و رقوم کی تفصیل', 'long_text'),
      f('f-wnsp-an', 'attorney_name', 'Appointed Attorney Name', 'مختارِ خاص کا نام', 'name'),
      f('f-wnsp-af', 'attorney_father', 'Attorney Father Name', 'ولدیت مختارِ خاص', 'father_name'),
      f('f-wnsp-ac', 'attorney_cnic', 'Attorney CNIC', 'شناختی کارڈ مختارِ خاص', 'cnic'),
      f('f-wnsp-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-vakalatnama-urdu',
    category_id: 'cat-courts',
    subcategory_id: '',
    title: 'Court Vakalatnama / Power of Attorney to Advocate (Urdu)',
    title_ur: 'وکالت نامہ عدالتی مقدمہ برائے وکیل (سول، فیملی و فوجداری)',
    description: 'Standard Urdu Court Vakalatnama authorizing an Advocate to appear, plead, sign applications, compromise, or pursue appeal/execution.',
    description_ur: 'سول، فیملی، سیشن یا مجسٹریٹ عدالت میں مقدمے کی پیروی کے لیے وکیل مقرر کرنے کا مکمل اردو وکالت نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `وکالت نامہ

بعدالت جناب: {{court_name}}
عنوان مقدمہ: {{case_title}}
دعویٰ / جرم / نوعیت: {{case_nature}}
منجانب: {{client_name}} ولد/زوجہ {{client_father}}، شناختی کارڈ نمبر {{client_cnic}}، ساکن {{client_address}}

مقدمہ عنوانِ بالا میں بسلسلہ پیروی و جواب دہی اپنی طرف سے جناب {{advocate_name}} ایڈووکیٹ (لائسنس/چیمبر: {{advocate_chambers}}) کو بدیں شرائطِ ذیل وکیل مقرر کیا کہ:

1۔ میں ہر پیشی پر خود یا بذریعہ مختارِ خاص روبرو عدالت حاضر ہوتا رہوں گا اور بوقت پکارے جانے وکیل صاحب موصوف کو اطلاع دیا کروں گا۔ اگر کسی پیشی پر مظہر حاضر نہ ہوا اور غیر حاضری کی وجہ سے مقدمہ میرے خلاف فیصلہ ہو گیا تو وکیل صاحب اس کے ذمہ دار نہ ہوں گے۔
2۔ وکیل صاحب موصوف کچہری کے مقررہ اوقات سے پہلے یا بروز تعطیل پیروی کرنے کے مجاز نہ ہوں گے۔
3۔ مجھے کل ساختہ و پرداختہ وکیل صاحب مثلِ کردہ ذات خود منظور و قبول ہوگا اور وکیل صاحب موصوف کو عرضی دعویٰ، جواب دعویٰ، درخواست اجرائے ڈگری، نظر ثانی، اپیل، نگرانی دائر کرنے، ہر قسم کی درخواست پر دستخط و تصدیق کرنے، راضی نامہ، دستبرداری یا اقبالِ دعویٰ کرنے اور عدالت سے روپیہ یا دستاویزات وصول کرنے کے جملہ اختیارات حاصل ہوں گے۔

المرقوم: {{date}}
دستخط / نشان انگوٹھا موکل: ________________________ ({{client_name}})
دستخط قبول کنندہ وکیل: ________________________ ({{advocate_name}})`,
    fields: [
      f('f-wnvu-ct', 'court_name', 'Court Name', 'عدالت کا نام'),
      f('f-wnvu-tt', 'case_title', 'Case Title (Party A Vs Party B)', 'عنوان مقدمہ (فریق اوّل بنام فریق دوم)'),
      f('f-wnvu-nt', 'case_nature', 'Suit / FIR / Appeal Nature', 'دعویٰ یا جرم کی تفصیل'),
      f('f-wnvu-cn', 'client_name', 'Client / Executant Name', 'موکل کا نام', 'name'),
      f('f-wnvu-cf', 'client_father', 'Client Father Name', 'ولدیت موکل', 'father_name'),
      f('f-wnvu-cc', 'client_cnic', 'Client CNIC', 'شناختی کارڈ موکل', 'cnic'),
      f('f-wnvu-ca', 'client_address', 'Client Address', 'پتہ موکل', 'address'),
      f('f-wnvu-an', 'advocate_name', 'Advocate Name', 'وکیل صاحب کا نام', 'name'),
      f('f-wnvu-ac', 'advocate_chambers', 'Bar License / Chamber Address', 'چیمبر پتہ / بار نمبر', 'short_text', false, 'District Bar Association'),
      f('f-wnvu-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-vakalatnama-english',
    category_id: 'cat-courts',
    subcategory_id: '',
    title: 'Court Power of Attorney / Wakalatnama (English)',
    title_ur: 'انگریزی عدالتی وکالت نامہ (ہائی کورٹ، ٹربیونل و سول عدالت)',
    description: 'Formal English Wakalatnama for High Court Writ Petitions, Civil/Criminal Appeals, Tribunals, and District Courts.',
    description_ur: 'ہائی کورٹ رِٹ پٹیشن، اپیل، سروس ٹربیونل اور سول عدالتوں میں جمع کرانے کا معیاری انگریزی وکالت نامہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `WAKALATNAMA / POWER OF ATTORNEY

IN THE COURT OF {{court_name}}
Case No.: {{case_no}}
{{party_first}}    VERSUS    {{party_second}}

KNOW ALL MEN by these presents that I/We, {{client_name}}, S/O / D/O / W/O {{client_father}}, CNIC No. {{client_cnic}}, Resident of {{client_address}}, the undersigned do hereby appoint and retain:

{{advocate_name}}, Advocate High Court / Supreme Court ({{advocate_chambers}})

to be my/our true and lawful Advocate in the above-noted matter, to appear, act, plead, sign and verify pleadings, petitions, affidavits, applications, written statements, replies, appeals, revisions, and compromises on my/our behalf, to deposit and withdraw moneys or documents from the Court, and to do all other acts necessary for the proper prosecution or defence of the case, with power to appoint any other Advocate on their behalf.

IN WITNESS WHEREOF I/We have executed this Wakalatnama at {{city}} on this {{date}}.

EXECUTANT / CLIENT: ________________________
Name: {{client_name}} | CNIC: {{client_cnic}}

ACCEPTED: ________________________
Advocate Signature & Stamp ({{advocate_name}})`,
    fields: [
      f('f-wnve-ct', 'court_name', 'Court / Tribunal Name', 'عدالت کا نام'),
      f('f-wnve-cn', 'case_no', 'Case / Writ / Appeal No.', 'کیس نمبر', 'short_text', false, '____ / 2026'),
      f('f-wnve-p1', 'party_first', 'Petitioner / Plaintiff / Appellant', 'سائل / مدعی'),
      f('f-wnve-p2', 'party_second', 'Respondent / Defendant / State', 'مسؤل علیہ / سرکار'),
      f('f-wnve-cl', 'client_name', 'Client Name', 'موکل کا نام', 'name'),
      f('f-wnve-cf', 'client_father', 'Client Father Name', 'ولدیت موکل', 'father_name'),
      f('f-wnve-cc', 'client_cnic', 'Client CNIC', 'شناختی کارڈ موکل', 'cnic'),
      f('f-wnve-ca', 'client_address', 'Client Address', 'پتہ موکل', 'address'),
      f('f-wnve-an', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnve-ac', 'advocate_chambers', 'Advocate Bar / Mobile / Chamber', 'چیمبر پتہ و موبائل'),
      f('f-wnve-cy', 'city', 'City', 'شہر'),
      f('f-wnve-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 4. VEHICLES & INSTALLMENTS — EXCHANGE & BANK LEASE (گاڑی معاہدات)
  // ==========================================================================
  {
    id: 'tpl-wn-veh-exchange',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-vehicles',
    title: 'Vehicle-to-Vehicle Exchange Agreement (Urdu)',
    title_ur: 'معاہدہ تبادلہ گاڑی (بمعہ فرق رقم و چالان ذمہ داری)',
    description: 'Comprehensive bilingual vehicle swap agreement exchanging two cars/motorcycles with cash difference, original book handover, and prior liability.',
    description_ur: 'دو گاڑیوں یا موٹر سائیکلوں کے باہمی تبادلے کا مکمل معاہدہ بمعہ فرق رقم، اصل کاغذات و چالان/حادثہ ذمہ داری۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ تبادلہ گاڑی (Vehicle Exchange Agreement)
تاریخ تحریر: {{date}} | مقام: {{city}}

فریقِ اوّل: {{party1_name}} ولد {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، موبائل {{party1_mobile}}، ساکن {{party1_address}}۔
فریقِ دوم: {{party2_name}} ولد {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، موبائل {{party2_mobile}}، ساکن {{party2_address}}۔

شرائطِ تبادلہ:
1۔ یہ کہ فریقِ اوّل اپنی ملکیتی گاڑی {{vehicle1_details}} (رجسٹریشن نمبر: {{vehicle1_reg}}، انجن/چیسز: {{vehicle1_ids}}) فریقِ دوم کو معہ اصل کاغذات، سمارٹ کارڈ و ٹرانسفر لیٹر حوالے کر رہا ہے۔
2۔ یہ کہ اس کے بدلے فریقِ دوم اپنی ملکیتی گاڑی {{vehicle2_details}} (رجسٹریشن نمبر: {{vehicle2_reg}}، انجن/چیسز: {{vehicle2_ids}}) فریقِ اوّل کو معہ اصل کاغذات حوالے کر رہا ہے۔
3۔ تصفیہ فرقِ قیمت: دونوں گاڑیوں کی مالیت کے فرق کے مطابق فریق {{paying_party}} نے مبلغ {{difference_amount}} روپے نقد / بینک ٹرانسفر بحق دوسرے فریق روبرو گواہان ادا کر دیے ہیں۔
4۔ ذمہ داری ماقبل و مابعد: آج کی تاریخ و وقت {{handover_time}} سے قبل کی تمام ٹیکس، ای-چالان، حادثات یا قانونی ذمہ داریاں متعلقہ سابقہ مالک کی ہوں گی، اور حوالگی کے بعد ہر گاڑی کا نیا مالک خود ذمہ دار ہوگا۔
5۔ بائیو میٹرک تصدیق: دونوں فریقین مقررہ ایام {{biometric_days}} کے اندر ایک دوسرے کے حق میں بائیو میٹرک ٹرانسفر مکمل کروانے کے پابند ہوں گے۔

دستخط فریقِ اوّل: ________________________        دستخط فریقِ دوم: ________________________
گواہ شد (1): ________________________              گواہ شد (2): ________________________`,
    fields: [
      f('f-wnvx-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wnvx-ct', 'city', 'City', 'شہر'),
      f('f-wnvx-p1n', 'party1_name', 'First Party Name', 'فریق اوّل کا نام', 'name'),
      f('f-wnvx-p1f', 'party1_father', 'First Party Father', 'ولدیت فریق اوّل', 'father_name'),
      f('f-wnvx-p1c', 'party1_cnic', 'First Party CNIC', 'شناختی کارڈ فریق اوّل', 'cnic'),
      f('f-wnvx-p1m', 'party1_mobile', 'First Party Mobile', 'موبائل فریق اوّل', 'mobile'),
      f('f-wnvx-p1a', 'party1_address', 'First Party Address', 'پتہ فریق اوّل', 'address'),
      f('f-wnvx-p2n', 'party2_name', 'Second Party Name', 'فریق دوم کا نام', 'name'),
      f('f-wnvx-p2f', 'party2_father', 'Second Party Father', 'ولدیت فریق دوم', 'father_name'),
      f('f-wnvx-p2c', 'party2_cnic', 'Second Party CNIC', 'شناختی کارڈ فریق دوم', 'cnic'),
      f('f-wnvx-p2m', 'party2_mobile', 'Second Party Mobile', 'موبائل فریق دوم', 'mobile'),
      f('f-wnvx-p2a', 'party2_address', 'Second Party Address', 'پتہ فریق دوم', 'address'),
      f('f-wnvx-v1d', 'vehicle1_details', 'Vehicle 1 Make, Model & Colour', 'گاڑی نمبر 1 کی تفصیل'),
      f('f-wnvx-v1r', 'vehicle1_reg', 'Vehicle 1 Registration No.', 'گاڑی نمبر 1 کا رجسٹریشن نمبر'),
      f('f-wnvx-v1i', 'vehicle1_ids', 'Vehicle 1 Engine & Chassis No.', 'گاڑی 1 انجن و چیسز نمبر'),
      f('f-wnvx-v2d', 'vehicle2_details', 'Vehicle 2 Make, Model & Colour', 'گاڑی نمبر 2 کی تفصیل'),
      f('f-wnvx-v2r', 'vehicle2_reg', 'Vehicle 2 Registration No.', 'گاڑی نمبر 2 کا رجسٹریشن نمبر'),
      f('f-wnvx-v2i', 'vehicle2_ids', 'Vehicle 2 Engine & Chassis No.', 'گاڑی 2 انجن و چیسز نمبر'),
      f('f-wnvx-pp', 'paying_party', 'Party Paying Cash Difference (اوّل / دوم)', 'فرق رقم ادا کرنے والا فریق', 'short_text', true, 'دوم'),
      f('f-wnvx-da', 'difference_amount', 'Difference Amount (PKR)', 'فرق کی رقم (روپے)', 'amount'),
      f('f-wnvx-ht', 'handover_time', 'Handover Time', 'حوالگی کا وقت', 'short_text', true, 'دوپہر 02:00 بجے'),
      f('f-wnvx-bd', 'biometric_days', 'Biometric Days Limit', 'بائیو میٹرک مہلت (ایام)', 'short_text', true, '15 ایام'),
    ],
  },
  {
    id: 'tpl-wn-veh-bank-lease-sale',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-vehicles',
    title: 'Bank-Leased Vehicle Sale & Installment Liability Agreement (Urdu)',
    title_ur: 'بینک لیز گاڑی کی خرید و فروخت کا معاہدہ (بمعہ بقایہ اقساط و NOC ذمہ داری)',
    description: 'Agreement for selling a bank-financed/leased car recording down payment received, remaining bank installments, and post-payoff NOC transfer.',
    description_ur: 'بینک سے لیز لی گئی گاڑی کی خرید و فروخت، پیشگی رقم، بقیہ بینک اقساط کی ادائیگی اور بینک NOC و ٹرانسفر کی شرائط کا معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ خرید و فروخت بینک لیز گاڑی
تاریخ تحریر: {{date}} | مقام: {{city}}

فریقِ اوّل (فروخت کنندہ / لیز ہولڈر): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، موبائل {{seller_mobile}}، ساکن {{seller_address}}۔
فریقِ دوم (خریدار): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، موبائل {{buyer_mobile}}، ساکن {{buyer_address}}۔

تفصیل گاڑی و بینک لیز:
• گاڑی: {{vehicle_details}} | رجسٹریشن نمبر: {{reg_no}} | انجن نمبر: {{engine_no}} | چیسز نمبر: {{chassis_no}}
• متعلقہ بینک و اکاؤنٹ: {{bank_name}} (لیز معاہدہ نمبر: {{lease_account_no}})

شرائطِ معاہدہ:
1۔ یہ کہ مذکورہ بالا گاڑی فی الوقت {{bank_name}} کے نام لیز / ہائپوتھیکیٹڈ ہے جس کی کل {{remaining_installments_count}} ماہانہ اقساط مبلغ {{monthly_installment}} روپے فی قسط (کل بقایا رقم {{remaining_bank_balance}} روپے) واجب الادا ہیں۔
2۔ یہ کہ فریقِ اوّل نے فریقِ دوم سے بحیثیت پیشگی قیمت (Own / Equity) کل مبلغ {{upfront_paid}} روپے نقد / بینک ٹرانسفر روبرو گواہان وصول پا لیے ہیں اور گاڑی معہ چابی و دستاویزات فریقِ دوم کے حوالے کر دی ہے۔
3۔ یہ کہ فریقِ دوم آئندہ بقیہ تمام بینک اقساط بروقت بینک اکاؤنٹ میں جمع کروانے کا پابند ہوگا اور اصل جمع رسید فریقِ اوّل کو واٹس ایپ / ارسال کرے گا۔
4۔ یہ کہ اگر فریقِ دوم دو (2) مسلسل اقساط ادا نہ کرے تو فریقِ اوّل کو گاڑی واپس قبضے میں لینے اور بینک نقصان پورا کرنے کا حق حاصل ہوگا۔
5۔ یہ کہ تمام اقساط مکمل ہونے پر فریقِ اوّل بینک سے NOC و اصل فائل حاصل کر کے فریقِ دوم کے نام گاڑی کی بائیو میٹرک منتقلی کروانے کا پابند ہوگا۔
6۔ حوالگی گاڑی مورخہ {{date}} بوقت {{handover_time}} سے قبل کے تمام ای-چالان، حادثات یا تھانہ کارروائی کا ذمہ دار فریقِ اوّل اور بعد ازاں فریقِ دوم ہوگا۔

فریقِ اوّل: {{seller_name}} (دستخط): ________________________
فریقِ دوم: {{buyer_name}} (دستخط): ________________________
گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      f('f-wnbl-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wnbl-ct', 'city', 'City', 'شہر'),
      f('f-wnbl-sn', 'seller_name', 'Seller Name', 'فروخت کنندہ کا نام', 'name'),
      f('f-wnbl-sf', 'seller_father', 'Seller Father', 'ولدیت فروخت کنندہ', 'father_name'),
      f('f-wnbl-sc', 'seller_cnic', 'Seller CNIC', 'شناختی کارڈ فروخت کنندہ', 'cnic'),
      f('f-wnbl-sm', 'seller_mobile', 'Seller Mobile', 'موبائل فروخت کنندہ', 'mobile'),
      f('f-wnbl-sa', 'seller_address', 'Seller Address', 'پتہ فروخت کنندہ', 'address'),
      f('f-wnbl-bn', 'buyer_name', 'Buyer Name', 'خریدار کا نام', 'name'),
      f('f-wnbl-bf', 'buyer_father', 'Buyer Father', 'ولدیت خریدار', 'father_name'),
      f('f-wnbl-bc', 'buyer_cnic', 'Buyer CNIC', 'شناختی کارڈ خریدار', 'cnic'),
      f('f-wnbl-bm', 'buyer_mobile', 'Buyer Mobile', 'موبائل خریدار', 'mobile'),
      f('f-wnbl-ba', 'buyer_address', 'Buyer Address', 'پتہ خریدار', 'address'),
      f('f-wnbl-vd', 'vehicle_details', 'Vehicle Make, Model & Colour', 'گاڑی کا نام، ماڈل و رنگ'),
      f('f-wnbl-rn', 'reg_no', 'Registration No.', 'رجسٹریشن نمبر'),
      f('f-wnbl-en', 'engine_no', 'Engine No.', 'انجن نمبر'),
      f('f-wnbl-cn', 'chassis_no', 'Chassis No.', 'چیسز نمبر'),
      f('f-wnbl-bk', 'bank_name', 'Leasing Bank Name', 'بینک کا نام'),
      f('f-wnbl-la', 'lease_account_no', 'Bank Lease / Finance Ref No.', 'بینک لیز اکاؤنٹ نمبر'),
      f('f-wnbl-rc', 'remaining_installments_count', 'Remaining Installments Count', 'بقیہ اقساط کی تعداد'),
      f('f-wnbl-mi', 'monthly_installment', 'Monthly Installment (PKR)', 'ماہانہ قسط (روپے)', 'amount'),
      f('f-wnbl-rb', 'remaining_bank_balance', 'Total Remaining Bank Payoff (PKR)', 'کل بقیہ بینک واجب الادا رقم', 'amount'),
      f('f-wnbl-up', 'upfront_paid', 'Upfront Amount Paid to Seller (PKR)', 'فروخت کنندہ کو ادا شدہ پیشگی رقم', 'amount'),
      f('f-wnbl-ht', 'handover_time', 'Handover Time', 'حوالگی کا وقت', 'short_text', true, '04:00 بجے شام'),
    ],
  },

  // ==========================================================================
  // 5. TENANCY — VACATING AFFIDAVIT & LANDLORD-TENANT COMPROMISE
  // ==========================================================================
  {
    id: 'tpl-wn-ten-vacate-affidavit',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-evict',
    title: 'Tenant Undertaking Affidavit for Vacating Property (Urdu)',
    title_ur: 'بیانِ حلفی کرایہ دار برائے تخلیہ مکان / دکان مقررہ تاریخ تک',
    description: 'Sworn undertaking by tenant committing to vacate rented residential/commercial premises by an agreed deadline and clear all bills.',
    description_ur: 'کرایہ دار کی طرف سے مقررہ تاریخ تک مکان یا دکان خالی کرنے اور تمام یوٹیلیٹی بلز ادا کرنے کا باضابطہ بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی کرایہ دار برائے تخلیہ جائیداد (مکان / دکان)

منکہ {{tenant_name}} ولد {{tenant_father}}، شناختی کارڈ نمبر {{tenant_cnic}}، موبائل {{tenant_mobile}}، فی الوقت کرایہ دار مکان / دکان واقع {{rented_address}} حلفاً بیان کرتا ہوں کہ:

1۔ یہ کہ من محلف مسمی/مسماۃ {{landlord_name}} ولد {{landlord_father}} (شناختی کارڈ {{landlord_cnic}}) کے مکان / دکان واقع {{rented_address}} میں ماہانہ کرایہ مبلغ {{monthly_rent}} روپے پر بطور کرایہ دار قابض ہے۔
2۔ یہ کہ من محلف بقائمی ہوش و حواس اقرار کرتا ہے کہ وہ مذکورہ بالا جائیداد مورخہ {{vacate_date}} تک ہر حال میں خالی کر کے چابی و پرامن قبضہ مالک مکان مسمی {{landlord_name}} کے حوالے کر دے گا۔
3۔ یہ کہ خالی کرنے تک کا تمام کرایہ اور بجلی، سوئی گیس و پانی کے تمام بلز من محلف مکمل طور پر ادا کر کے رسیدات مالک کے حوالے کرے گا۔
4۔ یہ کہ اگر مقررہ تاریخ {{vacate_date}} تک مکان / دکان خالی نہ کی گئی تو مالک مکان کو قانونی کارروائی اور فوری بے دخلی کروانے کا مکمل اختیار حاصل ہوگا۔

المرقوم: {{date}}
المحلف (کرایہ دار): {{tenant_name}} ({{tenant_cnic}})          دستخط: ________________________
گواہ (1): ________________________                              گواہ (2): ________________________`,
    fields: [
      f('f-wntv-tn', 'tenant_name', 'Tenant Name', 'کرایہ دار کا نام', 'name'),
      f('f-wntv-tf', 'tenant_father', 'Tenant Father', 'ولدیت کرایہ دار', 'father_name'),
      f('f-wntv-tc', 'tenant_cnic', 'Tenant CNIC', 'شناختی کارڈ کرایہ دار', 'cnic'),
      f('f-wntv-tm', 'tenant_mobile', 'Tenant Mobile', 'موبائل کرایہ دار', 'mobile'),
      f('f-wntv-ra', 'rented_address', 'Rented Property Address', 'کرائے پر لیے گئے مکان/دکان کا پتہ', 'address'),
      f('f-wntv-ln', 'landlord_name', 'Landlord Name', 'مالک مکان کا نام', 'name'),
      f('f-wntv-lf', 'landlord_father', 'Landlord Father', 'ولدیت مالک', 'father_name'),
      f('f-wntv-lc', 'landlord_cnic', 'Landlord CNIC', 'شناختی کارڈ مالک', 'cnic'),
      f('f-wntv-mr', 'monthly_rent', 'Monthly Rent (PKR)', 'ماہانہ کرایہ (روپے)', 'amount'),
      f('f-wntv-vd', 'vacate_date', 'Agreed Vacation Deadline', 'خالی کرنے کی آخری تاریخ', 'date'),
      f('f-wntv-dt', 'date', 'Date', 'تاریخ تحریر', 'date'),
    ],
  },
  {
    id: 'tpl-wn-ten-compromise-deed',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-evict',
    title: 'Compromise Deed Between Landlord & Tenant (Urdu)',
    title_ur: 'معاہدہ صلح نامہ مابین مالک مکان و کرایہ دار (عدالتی / باہمی تصفیہ)',
    description: 'Bilateral rent dispute compromise deed settling arrears, rent escalation or agreed vacation schedule in or outside Rent Controller Court.',
    description_ur: 'مالک مکان اور کرایہ دار کے مابین بقایا کرایہ، کرایہ اضافہ یا مکان خالی کرنے کے تنازعے کا باہمی صلح نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

صلح نامہ و معاہدہ تصفیہ مابین مالک مکان و کرایہ دار
تاریخ: {{date}} | مقام: {{city}}

فریقِ اوّل (مالک مکان): {{landlord_name}} ولد {{landlord_father}}، شناختی کارڈ نمبر {{landlord_cnic}}، ساکن {{landlord_address}}۔
فریقِ دوم (کرایہ دار): {{tenant_name}} ولد {{tenant_father}}، شناختی کارڈ نمبر {{tenant_cnic}}، ساکن {{tenant_address}}۔

پس منظر و شرائطِ صلح:
1۔ یہ کہ فریقین کے مابین کرایہ داری جائیداد واقع {{rented_address}} کی بابت تنازعہ / مقدمہ ({{court_case_ref}}) چل رہا تھا۔
2۔ یہ کہ معززینِ علاقہ کی کاوشوں سے فریقین میں باہمی صلح ہو گئی ہے جس کی شرائط ذیل ہیں:
{{settlement_terms}}

3۔ یہ کہ فریقین مندرجہ بالا شرائط کے پابند رہیں گے اور اس کی رو سے زیرِ التواء مقدمات / شکایات واپس لیے جائیں گے۔
4۔ خلاف ورزی کی صورت میں متاثرہ فریق بذریعہ عدالت عمل درآمد کروانے کا مجاز ہوگا۔

فریقِ اوّل (مالک): ________________________        فریقِ دوم (کرایہ دار): ________________________
گواہ (1): ________________________                گواہ (2): ________________________`,
    fields: [
      f('f-wntc-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wntc-ct', 'city', 'City', 'شہر'),
      f('f-wntc-ln', 'landlord_name', 'Landlord Name', 'مالک مکان کا نام', 'name'),
      f('f-wntc-lf', 'landlord_father', 'Landlord Father', 'ولدیت مالک', 'father_name'),
      f('f-wntc-lc', 'landlord_cnic', 'Landlord CNIC', 'شناختی کارڈ مالک', 'cnic'),
      f('f-wntc-la', 'landlord_address', 'Landlord Address', 'پتہ مالک', 'address'),
      f('f-wntc-tn', 'tenant_name', 'Tenant Name', 'کرایہ دار کا نام', 'name'),
      f('f-wntc-tf', 'tenant_father', 'Tenant Father', 'ولدیت کرایہ دار', 'father_name'),
      f('f-wntc-tc', 'tenant_cnic', 'Tenant CNIC', 'شناختی کارڈ کرایہ دار', 'cnic'),
      f('f-wntc-ta', 'tenant_address', 'Tenant Address', 'پتہ کرایہ دار', 'address'),
      f('f-wntc-ra', 'rented_address', 'Rented Property Address', 'کرائے دار جائیداد کا پتہ', 'address'),
      f('f-wntc-cr', 'court_case_ref', 'Court Case / Dispute Reference', 'مقدمہ یا تنازعہ کا حوالہ', 'short_text', false, 'باہمی کرایہ داری تنازعہ'),
      f('f-wntc-st', 'settlement_terms', 'Detailed Settlement Terms (Arrears, New Rent / Vacation Date)', 'صلح کی تفصیلی شرائط (بقایاجات، نیا کرایہ یا تاریخ تخلیہ)', 'long_text'),
    ],
  },

  // ==========================================================================
  // 6. CONTRACTS — PARTNERSHIP CONSTITUTION, FIRM DISSOLUTION & JOB APPS
  // ==========================================================================
  {
    id: 'tpl-wn-con-firm-constitution',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Change in Constitution of Partnership Firm Deed',
    title_ur: 'شراکتی فرم کے آئین و شراکت داروں میں تبدیلی کا معاہدہ',
    description: 'Supplementary partnership deed recording admission of new partner or retirement of outgoing partner and revised profit/loss ratios.',
    description_ur: 'شراکتی فرم (Partnership Firm) میں نئے پارٹنر کی شمولیت، پرانے پارٹنر کی علیحدگی اور منافع کی نئی تقسیم کا معاہدہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `SUPPLEMENTARY DEED OF CHANGE IN CONSTITUTION OF PARTNERSHIP FIRM

This Deed of Change in Constitution of Partnership Firm is made at {{city}} on this {{date}}, by and among:
1. Continuing Partner: {{continuing_partner}}, CNIC: {{continuing_cnic}}
2. Outgoing / Retiring Partner (if any): {{outgoing_partner}}, CNIC: {{outgoing_cnic}}
3. Incoming / New Partner: {{incoming_partner}}, CNIC: {{incoming_cnic}}

WHEREAS the continuing/outgoing partners have been carrying on business under the firm name and style of "{{firm_name}}" situated at {{firm_address}} vide Original Partnership Deed dated {{original_deed_date}} (Registered with Registrar of Firms: {{firm_reg_no}}).

NOW THIS DEED WITNESSETH AS UNDER:
1. Effective from {{effective_date}}, {{outgoing_partner}} has retired from the firm (having received full settlement of their capital/share), and {{incoming_partner}} has been admitted as a partner in "{{firm_name}}".
2. Revised Profit & Loss Sharing Ratio:
{{revised_ratios}}
3. Bank Operation & Liability: The firm's bank accounts shall henceforth be operated as follows: {{bank_mandate}}. All prior terms of the Original Partnership Deed not inconsistent herewith shall remain in full force.

SIGNATURES OF ALL PARTNERS:
1. {{continuing_partner}}: ________________________
2. {{outgoing_partner}}: ________________________
3. {{incoming_partner}}: ________________________
WITNESS 1: ________________________        WITNESS 2: ________________________`,
    fields: [
      f('f-wnfc2-ct', 'city', 'City', 'شہر'),
      f('f-wnfc2-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wnfc2-cp', 'continuing_partner', 'Continuing Partner Name', 'موجودہ پارٹنر کا نام', 'name'),
      f('f-wnfc2-cc', 'continuing_cnic', 'Continuing Partner CNIC', 'شناختی کارڈ موجودہ پارٹنر', 'cnic'),
      f('f-wnfc2-op', 'outgoing_partner', 'Outgoing Partner Name (or N/A)', 'علیحدہ ہونے والا پارٹنر', 'short_text', true, 'N/A'),
      f('f-wnfc2-oc', 'outgoing_cnic', 'Outgoing Partner CNIC', 'شناختی کارڈ علیحدہ ہونے والا پارٹنر', 'short_text', false, 'N/A'),
      f('f-wnfc2-ip', 'incoming_partner', 'Incoming Partner Name', 'نئے شامل ہونے والے پارٹنر کا نام', 'name'),
      f('f-wnfc2-ic', 'incoming_cnic', 'Incoming Partner CNIC', 'شناختی کارڈ نیا پارٹنر', 'cnic'),
      f('f-wnfc2-fn', 'firm_name', 'Partnership Firm Name', 'فرم کا نام'),
      f('f-wnfc2-fa', 'firm_address', 'Firm Business Address', 'فرم کا پتہ', 'address'),
      f('f-wnfc2-od', 'original_deed_date', 'Original Partnership Deed Date', 'اصل پارٹنرشپ ڈیڈ کی تاریخ', 'date'),
      f('f-wnfc2-fr', 'firm_reg_no', 'Registrar of Firms Reg No.', 'رجسٹرار آف فرمز نمبر', 'short_text', false, 'Unregistered / Applied'),
      f('f-wnfc2-ed', 'effective_date', 'Effective Date of Change', 'تبدیلی کی تاریخِ نفاذ', 'date'),
      f('f-wnfc2-rr', 'revised_ratios', 'Revised Capital & Profit/Loss Ratios', 'منافع و نقصان کا نیا تناسب', 'long_text'),
      f('f-wnfc2-bm', 'bank_mandate', 'Bank Account Operation Mandate', 'بینک اکاؤنٹ آپریشن کی تفصیل'),
    ],
  },
  {
    id: 'tpl-wn-con-firm-dissolution-aff',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Affidavit for Dissolution of Partnership Firm (Registrar of Firms)',
    title_ur: 'بیانِ حلفی برائے خاتمہ پارٹنرشپ فرم (رجسٹرار آف فرمز)',
    description: 'Sworn declaration submitted to Registrar of Firms confirming voluntary dissolution of partnership business and clearance of accounts.',
    description_ur: 'شراکتی فرم کو باہمی رضامندی سے ختم کر کے رجسٹرار آف فرمز کے ریکارڈ سے خارج کرانے کا بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT FOR DISSOLUTION OF PARTNERSHIP FIRM
(For Submission to Registrar of Firms / FBR)

We, (1) {{partner_1_name}}, CNIC: {{partner_1_cnic}}, and (2) {{partner_2_name}}, CNIC: {{partner_2_cnic}}, Partners of M/s "{{firm_name}}" (Registration No. {{firm_reg_no}}), having office at {{firm_address}}, do hereby solemnly affirm and declare on oath as under:

1. That we were carrying on partnership business under the name and style of M/s "{{firm_name}}".
2. That with mutual consent of all partners, we have dissolved the said partnership firm with effect from {{dissolution_date}} vide Dissolution Deed dated {{dissolution_date}}.
3. That all assets, liabilities, taxes, and mutual accounts of the firm have been settled in full, and no claim remains outstanding between the partners.
4. That we request the Registrar of Firms / concerned authorities to record the dissolution of the firm accordingly.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the statements above are true and correct.

DEPONENT 1: ________________________ ({{partner_1_name}})
DEPONENT 2: ________________________ ({{partner_2_name}})`,
    fields: [
      f('f-wnfd-p1', 'partner_1_name', 'Partner 1 Name', 'پارٹنر 1 کا نام', 'name'),
      f('f-wnfd-c1', 'partner_1_cnic', 'Partner 1 CNIC', 'شناختی کارڈ پارٹنر 1', 'cnic'),
      f('f-wnfd-p2', 'partner_2_name', 'Partner 2 Name', 'پارٹنر 2 کا نام', 'name'),
      f('f-wnfd-c2', 'partner_2_cnic', 'Partner 2 CNIC', 'شناختی کارڈ پارٹنر 2', 'cnic'),
      f('f-wnfd-fn', 'firm_name', 'Firm Name', 'فرم کا نام'),
      f('f-wnfd-fr', 'firm_reg_no', 'Firm Registration No.', 'فرم رجسٹریشن نمبر'),
      f('f-wnfd-fa', 'firm_address', 'Firm Address', 'فرم کا پتہ', 'address'),
      f('f-wnfd-dd', 'dissolution_date', 'Dissolution Date', 'خاتمہ کی تاریخ', 'date'),
      f('f-wnfd-ct', 'city', 'City', 'شہر'),
      f('f-wnfd-dt', 'date', 'Verification Date', 'تاریخِ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-job-app-urdu',
    category_id: 'cat-contracts',
    subcategory_id: 'sub-con-cv-applications',
    title: 'Official Job Application in Urdu (Govt & Private Departments)',
    title_ur: 'سرکاری و نجی ملازمت کی درخواست (اردو فارمیٹ)',
    description: 'Clean formal Urdu job application template with educational qualifications, domicile, experience, and attached documents list.',
    description_ur: 'سرکاری یا پرائیویٹ محکمے میں اسامی پر بھرتی کے لیے مکمل تعلیمی قابلیت اور تجربے کے ساتھ اردو درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب {{recipient_officer}}
{{department_name}}

عنوان: درخواست برائے ملازمت اسامی "{{post_name}}"

جناب عالی!
مؤدبانہ گزارش ہے کہ معتبر ذرائع / اشتہار مورخہ {{ad_date}} کے ذریعے معلوم ہوا ہے کہ آپ کے زیرِ انتظام ادارے میں "{{post_name}}" کی اسامی خالی ہے۔ بندہ خود کو اس اسامی کے لیے اہل سمجھتا ہے اور اپنی خدمات پیش کرتا ہے۔

کوائفِ امیدوار:
• نام امیدوار: {{applicant_name}} ولد {{father_name}}
• شناختی کارڈ نمبر: {{cnic}} | تاریخِ پیدائش: {{dob}}
• ڈومیسائل ضلع: {{domicile_district}} | موبائل نمبر: {{mobile}}
• تعلیمی قابلیت: {{qualifications}}
• پیشہ ورانہ تجربہ: {{experience}}
• رہائشی پتہ: {{address}}

امیدوار کی درخواست کے ہمراہ تعلیمی اسناد، شناختی کارڈ، ڈومیسائل اور تجربہ سرٹیفکیٹس کی مصدقہ نقول منسلک ہیں۔ بندہ محنت، ایمانداری اور لگن سے فرائض سرانجام دینے کی یقین دہانی کرواتا ہے۔

لہٰذا جناب سے استدعا ہے کہ بندے کو اسامی "{{post_name}}" پر تعینات فرمایا جاوے۔ عین نوازش ہوگی۔

العارض: {{applicant_name}}
دستخط: ________________________          تاریخ: {{date}}`,
    fields: [
      f('f-wnju-ro', 'recipient_officer', 'Recipient Officer Title', 'افسرِ مجاز کا عہدہ', 'short_text', true, 'ڈائریکٹر / مینیجر ایچ آر'),
      f('f-wnju-dp', 'department_name', 'Department / Company Name', 'محکمہ یا ادارے کا نام'),
      f('f-wnju-ps', 'post_name', 'Applied Post Title', 'مطلوبہ اسامی کا نام'),
      f('f-wnju-ad', 'ad_date', 'Advertisement Date', 'اشتہار کی تاریخ', 'date'),
      f('f-wnju-an', 'applicant_name', 'Applicant Name', 'امیدوار کا نام', 'name'),
      f('f-wnju-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnju-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnju-db', 'dob', 'Date of Birth', 'تاریخِ پیدائش', 'date'),
      f('f-wnju-dm', 'domicile_district', 'Domicile District', 'ضلع ڈومیسائل'),
      f('f-wnju-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnju-ql', 'qualifications', 'Educational Qualifications', 'تعلیمی قابلیت (میٹرک تا ماسٹرز/ڈپلومہ)', 'long_text'),
      f('f-wnju-ex', 'experience', 'Work Experience', 'تجربہ'),
      f('f-wnju-addr', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnju-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-job-app-english',
    category_id: 'cat-contracts',
    subcategory_id: 'sub-con-cv-applications',
    title: 'Formal Job Application (LDC / Clerk / Officer / Legal — English)',
    title_ur: 'انگریزی درخواست برائے سرکاری و نجی ملازمت (کلرک / آفیسر)',
    description: 'Formal English job application for federal/provincial government posts (LDC, UDC, Stenotypist, Officer) and corporate positions.',
    description_ur: 'سرکاری محکموں (LDC، UDC، آفیسر) یا کمپنیوں میں ملازمت کے لیے انگریزی درخواست فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `TO:
{{recipient_designation}},
{{department_name}},
{{department_city}}

SUBJECT: APPLICATION FOR THE POST OF "{{post_title}}"

Respected Sir / Madam,

With reference to your advertisement dated {{ad_date}}, I beg to offer my candidature for the post of "{{post_title}}" under your kind control. My brief bio-data and qualifications are submitted below:

1. Name: {{applicant_name}} S/O / D/O {{father_name}}
2. CNIC No.: {{cnic}} | Date of Birth: {{dob}}
3. Domicile: {{domicile}} | Contact No.: {{mobile}}
4. Address: {{address}}
5. Academic Qualifications: {{qualifications}}
6. Experience & Skills: {{experience_skills}}

Copies of CNIC, Domicile, Educational Testimonials, and Experience Certificates are enclosed herewith. If given an opportunity, I shall perform my duties with utmost diligence, honesty, and integrity.

Dated: {{date}}

Yours obediently,
________________________
({{applicant_name}})`,
    fields: [
      f('f-wnje-rd', 'recipient_designation', 'Recipient Officer Title', 'افسر کا عہدہ', 'short_text', true, 'The Director (Admin / HR)'),
      f('f-wnje-dn', 'department_name', 'Department / Organization', 'محکمہ / ادارہ'),
      f('f-wnje-dc', 'department_city', 'City', 'شہر'),
      f('f-wnje-pt', 'post_title', 'Post Title (e.g. LDC BPS-09)', 'اسامی کا نام'),
      f('f-wnje-ad', 'ad_date', 'Advertisement Date', 'اشتہار کی تاریخ', 'date'),
      f('f-wnje-an', 'applicant_name', 'Applicant Name', 'امیدوار کا نام', 'name'),
      f('f-wnje-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnje-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnje-db', 'dob', 'Date of Birth', 'تاریخِ پیدائش', 'date'),
      f('f-wnje-dm', 'domicile', 'Domicile District', 'ڈومیسائل ضلع'),
      f('f-wnje-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnje-addr', 'address', 'Postal Address', 'پتہ', 'address'),
      f('f-wnje-ql', 'qualifications', 'Qualifications', 'تعلیمی اسناد', 'long_text'),
      f('f-wnje-ex', 'experience_skills', 'Experience & Typing/Computer Skills', 'تجربہ و کمپیوٹر مہارت', 'long_text'),
      f('f-wnje-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 7. FAMILY & MATRIMONIAL — PRENUP, GOLD, 2ND MARRIAGE, ADOPTION, AAQ, TALAQ 2/3
  // ==========================================================================
  {
    id: 'tpl-wn-fam-prenup-gold',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-khula',
    title: 'Husband & Wife Pre-Marriage Property & Gold Ornaments Agreement',
    title_ur: 'شوہر و بیوی کے مابین جائیداد، حق مہر و طلائی زیورات کا معاہدہ',
    description: 'Bilateral marital agreement recording pre-marriage/post-marriage property transfer or gold ornaments handover and custody rights.',
    description_ur: 'شادی سے قبل یا بعد شوہر و بیوی کے مابین جائیداد کی ملکیت یا طلائی زیورات کے وزن و ملکیت کا تحریری معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ و معاہدہ مابین زوجین (بابت جائیداد / طلائی زیورات)
تاریخ: {{date}} | مقام: {{city}}

فریقِ اوّل (شوہر): {{husband_name}} ولد {{husband_father}}، شناختی کارڈ نمبر {{husband_cnic}}، ساکن {{husband_address}}۔
فریقِ دوم (بیوی): {{wife_name}} دختر {{wife_father}}، شناختی کارڈ نمبر {{wife_cnic}}، ساکن {{wife_address}}۔

شرائطِ معاہدہ:
1۔ یہ کہ فریقین کا عقدِ نکاح بمطابق شریعتِ اسلام طے پایا ہے / مورخہ {{nikah_date}} کو انجام پائے گا۔
2۔ یہ کہ فریقِ اوّل نے بطورِ حق مہر / باہمی ضمانت و تحفظ فریقِ دوم کے لیے مندرجہ ذیل جائیداد و زیورات کا اقرار کیا ہے:
{{assets_and_gold_details}}

3۔ شرائطِ ملکیت و تحفظ:
{{agreement_clauses}}

4۔ یہ کہ فریقین نے یہ معاہدہ اپنی آزاد مرضی و رضا سے روبرو گواہان تحریر کر دیا ہے اور دونوں فریق و ان کے ورثاء اس کے پابند رہیں گے۔

دستخط فریقِ اوّل (شوہر): ________________________        دستخط فریقِ دوم (بیوی): ________________________
گواہ شد (1): ________________________                    گواہ شد (2): ________________________`,
    fields: [
      f('f-wnpg-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wnpg-ct', 'city', 'City', 'شہر'),
      f('f-wnpg-hn', 'husband_name', 'Husband Name', 'شوہر کا نام', 'name'),
      f('f-wnpg-hf', 'husband_father', 'Husband Father', 'ولدیت شوہر', 'father_name'),
      f('f-wnpg-hc', 'husband_cnic', 'Husband CNIC', 'شناختی کارڈ شوہر', 'cnic'),
      f('f-wnpg-ha', 'husband_address', 'Husband Address', 'پتہ شوہر', 'address'),
      f('f-wnpg-wn', 'wife_name', 'Wife Name', 'بیوی کا نام', 'name'),
      f('f-wnpg-wf', 'wife_father', 'Wife Father', 'ولدیت بیوی', 'father_name'),
      f('f-wnpg-wc', 'wife_cnic', 'Wife CNIC', 'شناختی کارڈ بیوی', 'cnic'),
      f('f-wnpg-wa', 'wife_address', 'Wife Address', 'پتہ بیوی', 'address'),
      f('f-wnpg-nd', 'nikah_date', 'Nikah Date', 'تاریخِ نکاح', 'date'),
      f('f-wnpg-ag', 'assets_and_gold_details', 'Property & Gold Ornaments Schedule (Tola / Location)', 'جائیداد و طلائی زیورات کی مکمل تفصیل (وزن تولہ/پتہ)', 'long_text'),
      f('f-wnpg-cl', 'agreement_clauses', 'Ownership, Transfer & Custody Conditions', 'شرائطِ ملکیت، قبضہ و واپسی', 'long_text'),
    ],
  },
  {
    id: 'tpl-wn-fam-second-marriage-noc',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-khula',
    title: 'Second Marriage Permission Affidavit / NOC by First Wife',
    title_ur: 'دوسری شادی کی اجازت کا بیانِ حلفی و این او سی از جانب پہلی بیوی',
    description: 'Statutory Section 6 MFLO consent affidavit executed by the existing wife granting permission to husband for contracting second marriage.',
    description_ur: 'مسلم فیملی لاز دفعہ 6 کے تحت پہلی بیوی کی طرف سے شوہر کو دوسری شادی کی تحریری اجازت و عدمِ اعتراض کا بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT / NO OBJECTION CERTIFICATE (NOC)
REGARDING PERMISSION FOR SECOND MARRIAGE
(Under Section 6 of the Muslim Family Laws Ordinance, 1961)

I, {{wife_name}}, W/O {{husband_name}}, D/O {{wife_father}}, CNIC No. {{wife_cnic}}, Resident of {{address}}, do hereby solemnly affirm and declare on oath as under:

1. That I was married to {{husband_name}}, S/O {{husband_father}}, CNIC No. {{husband_cnic}}, in the year {{marriage_year}}, and am currently residing peacefully with my husband at the address stated above.
2. That my husband intends to contract a second marriage with {{proposed_wife_details}}.
3. That I have no objection whatsoever to the second marriage of my husband and I hereby grant my full, free, and unconditional consent/permission for the same before the Arbitration Council / Union Council and all concerned authorities.
4. Furthermore, I shall not initiate any criminal or civil complaint against my husband under Section 6 of the Muslim Family Laws Ordinance, 1961 for contracting the said second marriage, provided he continues to fulfill my lawful rights and maintenance.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that this consent affidavit has been executed with my free will and without any coercion or pressure.

DEPONENT SIGNATURE & THUMB: ________________________
Name: {{wife_name}} | CNIC: {{wife_cnic}}

WITNESS 1: ________________________        WITNESS 2: ________________________`,
    fields: [
      f('f-wnsm-wn', 'wife_name', 'First Wife Name', 'پہلی بیوی کا نام', 'name'),
      f('f-wnsm-wf', 'wife_father', 'Wife Father Name', 'ولدیت بیوی', 'father_name'),
      f('f-wnsm-wc', 'wife_cnic', 'Wife CNIC', 'شناختی کارڈ بیوی', 'cnic'),
      f('f-wnsm-hn', 'husband_name', 'Husband Name', 'شوہر کا نام', 'name'),
      f('f-wnsm-hf', 'husband_father', 'Husband Father Name', 'ولدیت شوہر', 'father_name'),
      f('f-wnsm-hc', 'husband_cnic', 'Husband CNIC', 'شناختی کارڈ شوہر', 'cnic'),
      f('f-wnsm-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnsm-my', 'marriage_year', 'Year of First Marriage', 'پہلی شادی کا سال'),
      f('f-wnsm-pw', 'proposed_wife_details', 'Proposed Second Wife Details (or "a lady of his choice")', 'دوسری شادی کی تفصیل', 'short_text', true, 'a lady of his choice'),
      f('f-wnsm-ct', 'city', 'City', 'شہر'),
      f('f-wnsm-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-fam-adoption-deed',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-hibah',
    title: 'Child Adoption & Guardianship Deed (Pakistan)',
    title_ur: 'معاہدہ گود لینا و پرورشِ بچہ (تبنیت نامہ)',
    description: 'Bilateral deed executed between biological parents and adoptive parents recording voluntary custody, upbringing, education, and welfare obligations.',
    description_ur: 'حقیقی والدین اور گود لینے والے والدین کے مابین بچے کی پرورش، تعلیم و تربیت اور تحویل کا باضابطہ معاہدہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `DEED OF ADOPTION & CUSTODY OF MINOR CHILD

This Deed is executed at {{city}} on this {{date}}, by and between:

NATURAL PARENTS (FIRST PARTY):
{{natural_father}}, CNIC: {{natural_father_cnic}}, and his wife {{natural_mother}}, CNIC: {{natural_mother_cnic}}, Residents of {{natural_address}}.

AND

ADOPTIVE PARENTS (SECOND PARTY):
{{adoptive_father}}, CNIC: {{adoptive_father_cnic}}, and his wife {{adoptive_mother}}, CNIC: {{adoptive_mother_cnic}}, Residents of {{adoptive_address}}.

WHEREAS the First Party are the natural parents of Minor Child named {{child_name}}, Gender: {{child_gender}}, Date of Birth: {{child_dob}}, B-Form No.: {{child_bform}}.
AND WHEREAS the Second Party have no child (or wish to adopt and rear the child with full love and care) and the First Party, out of mutual love, kinship, and welfare of the child, have voluntarily handed over custody of the minor child to the Second Party.

TERMS AGREED:
1. From the date of execution hereof, the Second Party shall act as lawful adoptive parents/guardians of the minor child and bear 100% expenses of upbringing, healthcare, schooling, and welfare.
2. The First Party shall have no objection to the Second Party applying to NADRA / Guardian Court for recording guardianship/custody in accordance with Pakistani Law (while maintaining lineage/Nasab in accordance with Islamic injunctions).
3. The First Party hereby confirms voluntary handover of the minor child without any monetary consideration.

NATURAL PARENTS: ________________________        ADOPTIVE PARENTS: ________________________
WITNESS 1: ________________________              WITNESS 2: ________________________`,
    fields: [
      f('f-wnad-ct', 'city', 'City', 'شہر'),
      f('f-wnad-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wnad-nf', 'natural_father', 'Natural Father Name', 'حقیقی والد کا نام', 'name'),
      f('f-wnad-nfc', 'natural_father_cnic', 'Natural Father CNIC', 'شناختی کارڈ حقیقی والد', 'cnic'),
      f('f-wnad-nm', 'natural_mother', 'Natural Mother Name', 'حقیقی والدہ کا نام', 'name'),
      f('f-wnad-nmc', 'natural_mother_cnic', 'Natural Mother CNIC', 'شناختی کارڈ حقیقی والدہ', 'cnic'),
      f('f-wnad-na', 'natural_address', 'Natural Parents Address', 'پتہ حقیقی والدین', 'address'),
      f('f-wnad-af', 'adoptive_father', 'Adoptive Father Name', 'گود لینے والے والد کا نام', 'name'),
      f('f-wnad-afc', 'adoptive_father_cnic', 'Adoptive Father CNIC', 'شناختی کارڈ گود لینے والا والد', 'cnic'),
      f('f-wnad-am', 'adoptive_mother', 'Adoptive Mother Name', 'گود لینے والی والدہ کا نام', 'name'),
      f('f-wnad-amc', 'adoptive_mother_cnic', 'Adoptive Mother CNIC', 'شناختی کارڈ گود لینے والی والدہ', 'cnic'),
      f('f-wnad-aa', 'adoptive_address', 'Adoptive Parents Address', 'پتہ گود لینے والے والدین', 'address'),
      f('f-wnad-cn', 'child_name', 'Child Full Name', 'بچے کا نام', 'name'),
      f('f-wnad-cg', 'child_gender', 'Gender (Son / Daughter)', 'جنس', 'short_text', true, 'Son / Daughter'),
      f('f-wnad-cd', 'child_dob', 'Child Date of Birth', 'تاریخِ پیدائش بچہ', 'date'),
      f('f-wnad-cb', 'child_bform', 'B-Form / Birth Reg No.', 'ب فارم / پیدائش رجسٹریشن نمبر', 'short_text', false, 'Applied'),
    ],
  },
  {
    id: 'tpl-wn-fam-aaq-nama',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-relinquish',
    title: 'Disownment / Severance Notice Declaration (Aaq Nama Urdu)',
    title_ur: 'عاق نامہ و اعلانِ لاتعلقی (بابت نافرمان اولاد یا فرد)',
    description: 'Public declaration by parents/father severing responsibility for personal debts, financial dealings, or unlawful acts of a disowned family member.',
    description_ur: 'نافرمان بیٹے یا فرد کے ذاتی لین دین، قرضوں اور افعال سے والدین کی طرف سے لاتعلقی کا عاق نامہ و بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اعلانِ لاتعلقی / عاق نامہ

منکہ {{father_name}} ولد {{grandfather_name}}، شناختی کارڈ نمبر {{father_cnic}}، موبائل {{mobile}}، ساکن {{address}} بقائمی ہوش و حواس و برضا و رغبت تحریر و اعلان کرتا ہوں کہ:

1۔ یہ کہ میرا بیٹا / بیٹی مسمی/مسماۃ {{disowned_name}} (شناختی کارڈ نمبر {{disowned_cnic}}) میرے قابو سے باہر ہے اور میری نافرمانی و نازیبا رویہ کا مرتکب ہے۔
2۔ یہ کہ بوجہ {{reason_for_disownment}} میں نے آج مورخہ {{date}} سے مسمی/مسماۃ {{disowned_name}} کو اپنی منقولہ و غیر منقولہ جائیداد اور کاروباری معاملات سے علیحدہ و لاتعلق (عاق) کر دیا ہے۔
3۔ یہ کہ آئندہ اگر کوئی بھی شخص، بینک یا ادارہ {{disowned_name}} کے ساتھ کوئی مالی لین دین، قرض، ضمانت یا معاہدہ کرے گا تو اس کا ذمہ دار وہ خود ہوگا اور مجھ مقر یا میرے دیگر اہلِ خانہ کا اس سے کوئی واسطہ یا ذمہ داری نہ ہوگی۔

المرقوم: {{date}}
المقر (والد / والدہ): {{father_name}} ({{father_cnic}})          دستخط: ________________________
گواہ (1): ________________________                                گواہ (2): ________________________`,
    fields: [
      f('f-wnaq-fn', 'father_name', 'Parent / Declarant Name', 'والد / والدہ کا نام', 'name'),
      f('f-wnaq-gf', 'grandfather_name', 'Parent Father Name', 'ولدیت', 'father_name'),
      f('f-wnaq-fc', 'father_cnic', 'Parent CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnaq-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnaq-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnaq-dn', 'disowned_name', 'Disowned Person Name', 'عاق کیے جانے والے فرد کا نام', 'name'),
      f('f-wnaq-dc', 'disowned_cnic', 'Disowned Person CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnaq-rs', 'reason_for_disownment', 'Reason / Background', 'لاتعلقی کی وجہ', 'long_text', true, 'مسلسل نافرمانی و مشکوک مالی معاملات'),
      f('f-wnaq-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-fam-talaq-2-3',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-khula',
    title: 'Second & Third Divorce Notice (Talaq Doem / Soem — MFLO Sec 7)',
    title_ur: 'طلاقِ دوئم و طلاقِ سوئم نوٹس برائے چیئرمین یونین کونسل',
    description: 'Follow-up Second (after 30 days) or Third/Final (after 60 days) Talaq notices addressed to Chairman Arbitration Council and wife under MFLO 1961.',
    description_ur: 'پہلی طلاق کے بعد مقررہ وقفے سے یونین کونسل اور زوجہ کو بھجوائے جانے والے طلاقِ دوئم اور طلاقِ سوئم کے نوٹسز۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نوٹسِ {{talaq_stage}} (زیر دفعہ 7 مسلم فیملی لاز آرڈیننس 1961)

بخدمت:
1۔ جناب چیئرمین مصالحتی کونسل / یونین کونسل نمبر {{uc_no}}، {{city}}
2۔ مسماۃ {{wife_name}} دختر {{wife_father}}، شناختی کارڈ نمبر {{wife_cnic}}، ساکن {{wife_address}}

منجانب:
{{husband_name}} ولد {{husband_father}}، شناختی کارڈ نمبر {{husband_cnic}}، موبائل {{husband_mobile}}، ساکن {{husband_address}}۔

مضمون: نوٹس برائے {{talaq_stage}}

جناب عالی!
گزارش ہے کہ من مظہر کی شادی مسماۃ {{wife_name}} سے مورخہ {{nikah_date}} کو انجام پائی تھی۔ ناچاقی و مصالحت نہ ہو سکنے کی بناء پر من مظہر نے قبل ازیں نوٹسِ طلاق اوّل مورخہ {{first_talaq_date}} (اور بعد ازاں اگر لاگو ہو تو دوئم مورخہ {{second_talaq_date}}) روانہ کیا تھا۔

اب چونکہ فریقین کے مابین صلح کی کوئی صورت باقی نہیں رہی ہے، لہٰذا من مظہر بقائمی ہوش و حواس، آزاد مرضی و بلا جبر و اکراہ مسماۃ {{wife_name}} دختر {{wife_father}} کو آج مورخہ {{date}} کو "{{talaq_stage}}" دیتا ہوں:

"{{talaq_pronouncement}}"

لہٰذا دفعہ 7 مسلم فیملی لاز آرڈیننس 1961 کے تحت نوٹسِ {{talaq_stage}} ہٰذا آپ کی خدمت میں برائے ریکارڈ و مزید قانونی کارروائی ارسال ہے۔

المرقوم: {{date}}
دستخط و نشان انگوٹھا شوہر: ________________________ ({{husband_name}} - {{husband_cnic}})
گواہ (1): ________________________                  گواہ (2): ________________________`,
    fields: [
      {
        id: 'f-wnt2-st',
        placeholder_key: 'talaq_stage',
        label: 'Divorce Notice Stage',
        label_ur: 'طلاق کا مرحلہ',
        field_type: 'dropdown',
        required: true,
        options: ['Second Talaq (طلاقِ دوئم)', 'Third & Final Talaq (طلاقِ سوئم / حتمی)'],
        options_ur: ['طلاقِ دوئم', 'طلاقِ سوئم / حتمی'],
        default_value: 'طلاقِ دوئم',
      },
      f('f-wnt2-uc', 'uc_no', 'Union Council No.', 'یونین کونسل نمبر'),
      f('f-wnt2-ct', 'city', 'City / Tehsil', 'شہر / تحصیل'),
      f('f-wnt2-wn', 'wife_name', 'Wife Name', 'بیوی کا نام', 'name'),
      f('f-wnt2-wf', 'wife_father', 'Wife Father', 'ولدیت بیوی', 'father_name'),
      f('f-wnt2-wc', 'wife_cnic', 'Wife CNIC', 'شناختی کارڈ بیوی', 'cnic'),
      f('f-wnt2-wa', 'wife_address', 'Wife Address', 'پتہ بیوی', 'address'),
      f('f-wnt2-hn', 'husband_name', 'Husband Name', 'شوہر کا نام', 'name'),
      f('f-wnt2-hf', 'husband_father', 'Husband Father', 'ولدیت شوہر', 'father_name'),
      f('f-wnt2-hc', 'husband_cnic', 'Husband CNIC', 'شناختی کارڈ شوہر', 'cnic'),
      f('f-wnt2-hm', 'husband_mobile', 'Husband Mobile', 'موبائل شوہر', 'mobile'),
      f('f-wnt2-ha', 'husband_address', 'Husband Address', 'پتہ شوہر', 'address'),
      f('f-wnt2-nd', 'nikah_date', 'Nikah Date', 'تاریخِ نکاح', 'date'),
      f('f-wnt2-f1', 'first_talaq_date', 'Date of First Talaq Notice', 'پہلی طلاق نوٹس کی تاریخ', 'date'),
      f('f-wnt2-f2', 'second_talaq_date', 'Date of Second Talaq Notice (if Third)', 'دوسری طلاق کی تاریخ (اگر تیسری ہے)', 'short_text', false, 'لاگو نہیں / ____'),
      f('f-wnt2-pr', 'talaq_pronouncement', 'Pronouncement Statement', 'الفاظِ طلاق', 'short_text', true, 'میں اپنی زوجہ کو دوسری طلاق دیتا ہوں / طلاق دیتا ہوں'),
      f('f-wnt2-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 8. LEGAL NOTICES & REPLY (قانونی نوٹسز اور جواب)
  // ==========================================================================
  {
    id: 'tpl-wn-not-bank-service',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Legal Notice to Bank for Statement of Account / Deficiency in Service',
    title_ur: 'بینک کو اسٹیٹمنٹ آف اکاؤنٹ یا ناقص سروس (بینکنگ محتسب) کا قانونی نوٹس',
    description: 'Statutory Section 82-D Banking Companies Ordinance notice prior to Banking Mohtasib complaint for missing funds, statement, or service failure.',
    description_ur: 'بینکنگ محتسب کو شکایت سے قبل بینک مینیجر یا صدر کو دفعہ 82-D کے تحت اکاؤنٹ اسٹیٹمنٹ یا ناقص سروس پر قانونی نوٹس۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `LEGAL NOTICE UNDER SECTION 82-D(2) OF THE BANKING COMPANIES ORDINANCE, 1962

TO:
1. The President / Head of Operations, {{bank_name}}, Head Office {{head_office_city}}
2. The Branch Manager, {{bank_name}}, {{branch_name}}

SUBJECT: STATUTORY LEGAL NOTICE FOR {{notice_subject}}

Dear Sir / Madam,

Under instructions from and on behalf of my client {{client_name}}, S/O {{client_father}}, CNIC No. {{client_cnic}}, Account Holder of Account No. {{account_no}} (Resident of {{client_address}}), I serve upon you the following Legal Notice:

1. That my client maintains / is legally concerned with Bank Account No. {{account_no}} at your {{branch_name}} branch.
2. Facts & Grievance / Deficiency in Service:
{{grievance_facts}}

3. That despite repeated written and verbal requests, your bank has failed to redress my client's legitimate grievance, amounting to maladministration and deficiency in banking service.
4. Demand: You are hereby called upon within thirty (30) days of receipt of this Legal Notice to {{demanded_relief}}, failing which my client shall be constrained to file a formal complaint before the Honourable Banking Mohtasib Pakistan under Section 82-D of the Banking Companies Ordinance, 1962 as well as seek damages in competent Courts at your risk and cost.

Dated: {{date}}

________________________
{{advocate_name}}
Advocate High Court / Legal Counsel`,
    fields: [
      f('f-wnnb-bk', 'bank_name', 'Bank Name', 'بینک کا نام'),
      f('f-wnnb-ho', 'head_office_city', 'Head Office City', 'ہیڈ آفس شہر', 'short_text', true, 'Karachi'),
      f('f-wnnb-br', 'branch_name', 'Branch Name & City', 'برانچ کا نام و شہر'),
      f('f-wnnb-sb', 'notice_subject', 'Notice Subject', 'موضوعِ نوٹس', 'short_text', true, 'SUPPLY OF STATEMENT OF ACCOUNT / REFUND OF UNAUTHORIZED DEDUCTION'),
      f('f-wnnb-cn', 'client_name', 'Client / Account Holder Name', 'موکل کا نام', 'name'),
      f('f-wnnb-cf', 'client_father', 'Client Father Name', 'ولدیت موکل', 'father_name'),
      f('f-wnnb-cc', 'client_cnic', 'Client CNIC', 'شناختی کارڈ موکل', 'cnic'),
      f('f-wnnb-an', 'account_no', 'Bank Account / IBAN No.', 'بینک اکاؤنٹ نمبر'),
      f('f-wnnb-ca', 'client_address', 'Client Address', 'پتہ موکل', 'address'),
      f('f-wnnb-gf', 'grievance_facts', 'Facts & Banking Grievance Details', 'تفصیل واقعہ و بینک کی کوتاہی', 'long_text'),
      f('f-wnnb-dr', 'demanded_relief', 'Specific Relief Demanded within 30 Days', 'مطلوبہ ریلیف / مطالبہ'),
      f('f-wnnb-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnnb-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-not-vehicle-forged-harass',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-rec',
    title: 'Legal Notice for Vehicle Balance / Damage / Forged Stamp / Harassment',
    title_ur: 'قانونی نوٹس برائے بقایا رقم گاڑی، جعلی دستاویز یا ہراسانی و جھوٹی ایف آئی آر',
    description: 'Versatile English Legal Notice covering remaining vehicle price, accident/car damage recovery, forged stamp paper warning, or false-FIR harassment.',
    description_ur: 'گاڑی کی بقیہ قیمت یا نقصان کی وصولی، جعلی اسٹامپ پیپر جعلسازی یا جھوٹے مقدمے و ہراسانی کے خلاف انگریزی قانونی نوٹس۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `LEGAL NOTICE

TO:
{{recipient_name}}, S/O {{recipient_father}}, CNIC No. {{recipient_cnic}},
Resident of {{recipient_address}}

SUBJECT: LEGAL NOTICE FOR {{notice_subject}}

Respected Sir / Madam,

I have been instructed by my client {{client_name}}, S/O / D/O {{client_father}}, CNIC No. {{client_cnic}}, Resident of {{client_address}}, to serve you with the following Legal Notice:

1. Background & Facts:
{{facts_paragraphs}}

2. Breach / Unlawful Act:
That your above act / default / false allegation / preparation of forged document is illegal, mala fide, and has caused severe financial loss and mental agony to my client.

3. Demand & Statutory Warning:
You are hereby finally called upon within fourteen (14) days of receipt of this Legal Notice to {{legal_demand}}, failing which my client has clear instructions to initiate civil recovery proceedings, criminal prosecution (under PPC / Cr.PC), and claim full damages at your sole risk, cost, and consequences.

Copy retained in office for record.

Dated: {{date}}

________________________
{{advocate_name}}
Advocate High Court`,
    fields: [
      f('f-wnnv-rn', 'recipient_name', 'Noticee / Recipient Name', 'مخاطب (جسے نوٹس بھیجا جا رہا ہے) کا نام', 'name'),
      f('f-wnnv-rf', 'recipient_father', 'Recipient Father Name', 'ولدیت مخاطب', 'father_name'),
      f('f-wnnv-rc', 'recipient_cnic', 'Recipient CNIC (if known)', 'شناختی کارڈ مخاطب', 'short_text', false, 'Unknown'),
      f('f-wnnv-ra', 'recipient_address', 'Recipient Address', 'پتہ مخاطب', 'address'),
      f('f-wnnv-sb', 'notice_subject', 'Subject of Legal Notice', 'نوٹس کا عنوان', 'short_text', true, 'RECOVERY OF REMAINING VEHICLE AMOUNT / CESSATION OF HARASSMENT'),
      f('f-wnnv-cn', 'client_name', 'Client Name', 'موکل کا نام', 'name'),
      f('f-wnnv-cf', 'client_father', 'Client Father Name', 'ولدیت موکل', 'father_name'),
      f('f-wnnv-cc', 'client_cnic', 'Client CNIC', 'شناختی کارڈ موکل', 'cnic'),
      f('f-wnnv-ca', 'client_address', 'Client Address', 'پتہ موکل', 'address'),
      f('f-wnnv-fp', 'facts_paragraphs', 'Detailed Facts (Vehicle / Forged Document / Harassment)', 'واقعات و تفصیلات (گاڑی بقایا رقم، جعلسازی یا ہراسانی)', 'long_text'),
      f('f-wnnv-ld', 'legal_demand', 'Demand (Pay Amount / Withdraw Claim / Apologize)', 'مطالبہ (واپسی رقم / معافی / باز آنا)', 'long_text'),
      f('f-wnnv-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnnv-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-not-wife-husband',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-evict',
    title: 'Legal Notice from Wife to Husband (Maintenance, Dower & Rehabilitation)',
    title_ur: 'بیوی کی طرف سے شوہر کو نان نفقہ، حق مہر و آباد کاری کا قانونی نوٹس',
    description: 'Legal notice sent on behalf of wife demanding monthly maintenance, prompt/deferred dower (Haq Mehr), gold ornaments, and respectful rehabilitation.',
    description_ur: 'بیوی کی جانب سے شوہر کو مارپیٹ بند کرنے، بقایا حق مہر و زیورات کی ادائیگی اور باعزت آباد کاری کا قانونی نوٹس۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `LEGAL NOTICE
(On Behalf of Wife for Dower, Maintenance & Respectful Rehabilitation)

TO:
{{husband_name}}, S/O {{husband_father}}, CNIC No. {{husband_cnic}},
Resident of {{husband_address}}

SUBJECT: LEGAL NOTICE FOR PAYMENT OF HAQ MEHR, MAINTENANCE & ABADI

Sir,

I have been instructed by my client {{wife_name}}, D/O {{wife_father}}, W/O {{husband_name}}, presently residing at {{wife_address}}, to serve you with the following Legal Notice:

1. That Nikah of my client was solemnized with you on {{nikah_date}} against Haq Mehr (Dower) of {{haq_mehr_details}} and dowry articles / gold ornaments weighing {{gold_details}}.
2. That after marriage my client discharged her matrimonial obligations faithfully, however you subjected her to maltreatment / desertion and failed to pay maintenance since {{maintenance_due_from}}.
3. You are hereby called upon within fifteen (15) days of receipt hereof to pay overdue maintenance of PKR {{maintenance_amount}}/- per month, hand over the dower/gold ornaments as agreed in the Nikah Nama, and make honorable arrangements for her Abadi (rehabilitation), failing which my client shall be forced to institute suits for Recovery of Dower, Maintenance, Dowry Articles, and Dissolution of Marriage before the Family Court at your cost.

Dated: {{date}}

________________________
{{advocate_name}}
Advocate`,
    fields: [
      f('f-wnwh-hn', 'husband_name', 'Husband Name', 'شوہر کا نام', 'name'),
      f('f-wnwh-hf', 'husband_father', 'Husband Father Name', 'ولدیت شوہر', 'father_name'),
      f('f-wnwh-hc', 'husband_cnic', 'Husband CNIC', 'شناختی کارڈ شوہر', 'cnic'),
      f('f-wnwh-ha', 'husband_address', 'Husband Address', 'پتہ شوہر', 'address'),
      f('f-wnwh-wn', 'wife_name', 'Wife Name', 'بیوی کا نام', 'name'),
      f('f-wnwh-wf', 'wife_father', 'Wife Father Name', 'ولدیت بیوی', 'father_name'),
      f('f-wnwh-wa', 'wife_address', 'Wife Current Address', 'بیوی کا موجودہ پتہ', 'address'),
      f('f-wnwh-nd', 'nikah_date', 'Nikah Date', 'تاریخِ نکاح', 'date'),
      f('f-wnwh-hm', 'haq_mehr_details', 'Dower (Haq Mehr) Fixed in Nikah Nama', 'نکاح نامہ کے مطابق حق مہر'),
      f('f-wnwh-gd', 'gold_details', 'Gold Ornaments / Dowry Details', 'طلائی زیورات / جہیز کی تفصیل'),
      f('f-wnwh-mf', 'maintenance_due_from', 'Maintenance Unpaid Since', 'خرچہ نان نفقہ کب سے واجب الادا ہے'),
      f('f-wnwh-ma', 'maintenance_amount', 'Monthly Maintenance Demanded (PKR)', 'مطلوبہ ماہانہ خرچہ', 'amount'),
      f('f-wnwh-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnwh-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-not-installment-default',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-rec',
    title: 'Legal Notice for Property Installments Default & Cancellation Warning',
    title_ur: 'پلاٹ یا فلیٹ کی اقساط کی عدم ادائیگی و تنبیہ منسوخی کا قانونی نوٹس',
    description: 'Final legal notice by developer/seller to plot/apartment installment purchaser demanding overdue installments before allotment cancellation.',
    description_ur: 'ہاؤسنگ اسکیم یا مالک کی جانب سے اقساط پر فروخت شدہ پلاٹ کی واجب الادا اقساط جمع کرانے کا حتمی قانونی نوٹس۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `FINAL LEGAL NOTICE FOR PAYMENT OF OVERDUE PROPERTY INSTALLMENTS

TO:
{{purchaser_name}}, S/O / W/O {{purchaser_father}}, CNIC No. {{purchaser_cnic}},
Resident of {{purchaser_address}}

SUBJECT: FINAL LEGAL NOTICE — OVERDUE INSTALLMENTS FOR {{property_ref}}

Sir / Madam,

Under instructions from my client {{seller_project_name}}, I hereby serve upon you the following Legal Notice:

1. That you booked / purchased {{property_ref}} in {{project_name}} under Installment Agreement dated {{agreement_date}} for a total price of PKR {{total_price}}/-.
2. That in terms of the agreed payment schedule, you were bound to remit monthly/quarterly installments regularly, however you have defaulted in paying {{overdue_installments_count}} installments amounting to PKR {{overdue_amount}}/- due up to {{due_date}}.
3. You are hereby granted a final grace period of fifteen (15) days from receipt of this Notice to deposit the overdue amount of PKR {{overdue_amount}}/- along with applicable late surcharge, failing which the Allotment / Agreement to Sell shall stand cancelled as per contract terms at your risk and cost.

Dated: {{date}}

________________________
{{advocate_name}}
Legal Advisor`,
    fields: [
      f('f-wnid-pn', 'purchaser_name', 'Purchaser / Allottee Name', 'خریدار / الاٹی کا نام', 'name'),
      f('f-wnid-pf', 'purchaser_father', 'Purchaser Father Name', 'ولدیت خریدار', 'father_name'),
      f('f-wnid-pc', 'purchaser_cnic', 'Purchaser CNIC', 'شناختی کارڈ خریدار', 'cnic'),
      f('f-wnid-pa', 'purchaser_address', 'Purchaser Address', 'پتہ خریدار', 'address'),
      f('f-wnid-pr', 'property_ref', 'Plot / File / Apartment Ref', 'پلاٹ یا فائل نمبر'),
      f('f-wnid-sp', 'seller_project_name', 'Developer / Seller Name', 'کمپنی / فروخت کنندہ کا نام'),
      f('f-wnid-pj', 'project_name', 'Housing Project Name', 'ہاؤسنگ پراجیکٹ کا نام'),
      f('f-wnid-ad', 'agreement_date', 'Booking / Agreement Date', 'معاہدہ / بکنگ کی تاریخ', 'date'),
      f('f-wnid-tp', 'total_price', 'Total Price (PKR)', 'کل قیمت', 'amount'),
      f('f-wnid-oc', 'overdue_installments_count', 'Number of Overdue Installments', 'بقایا اقساط کی تعداد'),
      f('f-wnid-oa', 'overdue_amount', 'Overdue Amount (PKR)', 'واجب الادا رقم', 'amount'),
      f('f-wnid-dd', 'due_date', 'Due Cut-off Date', 'واجب الادا تاریخ', 'date'),
      f('f-wnid-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnid-dt', 'date', 'Notice Date', 'تاریخ نوٹس', 'date'),
    ],
  },
  {
    id: 'tpl-wn-not-reply-spec-perf',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-rec',
    title: 'Reply to Legal Notice for Specific Performance of Sale Agreement',
    title_ur: 'معاہدہ بیع کی تعمیل مختص کے قانونی نوٹس کا پیرا وار جواب',
    description: 'Formal para-wise legal reply from seller/purchaser responding to a Specific Performance notice, explaining readiness or buyer default.',
    description_ur: 'فریقِ مخالف کے بھجوائے گئے معاہدہ بیع تعمیل مختص کے قانونی نوٹس کا باضابطہ پیرا وار جواب۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `REPLY TO LEGAL NOTICE (REF NO. {{incoming_notice_ref}} DATED {{incoming_notice_date}})

TO:
{{sender_name}}, S/O {{sender_father}}, Resident of {{sender_address}}
(Through their Counsel: {{sender_counsel}})

SUBJECT: PARA-WISE REPLY TO LEGAL NOTICE DATED {{incoming_notice_date}}

Dear Sir,

Under instructions from my client {{client_name}}, S/O {{client_father}}, Resident of {{client_address}}, I hereby serve upon you the following para-wise Reply to your Legal Notice dated {{incoming_notice_date}}:

1. That Para No. 1 regarding execution of Agreement to Sell dated {{agreement_date}} for property {{property_details}} is a matter of record; however, anything contrary to the written terms is denied.
2. That regarding payment of balance consideration of PKR {{balance_amount}}/- on the stipulated cut-off date {{target_date}}, it was your client who failed to appear at the Sub-Registrar Office / arrange the balance pay order.
3. Para-Wise Rebuttal & Real Facts:
{{parawise_rebuttal}}

4. Conclusion: Your client has no lawful cause of action to serve the notice under reply. Any frivolous suit if instituted shall be defended vehemently at your client's sole costs and consequences.

Dated: {{date}}

________________________
{{advocate_name}}
Advocate High Court`,
    fields: [
      f('f-wnrn-ir', 'incoming_notice_ref', 'Incoming Notice Ref No.', 'آنے والے نوٹس کا حوالہ نمبر'),
      f('f-wnrn-id', 'incoming_notice_date', 'Incoming Notice Date', 'آنے والے نوٹس کی تاریخ', 'date'),
      f('f-wnrn-sn', 'sender_name', 'Notice Sender Name', 'نوٹس بھیجنے والے فریق کا نام', 'name'),
      f('f-wnrn-sf', 'sender_father', 'Sender Father Name', 'ولدیت فریق مخالف', 'father_name'),
      f('f-wnrn-sa', 'sender_address', 'Sender Address', 'پتہ فریق مخالف', 'address'),
      f('f-wnrn-sc', 'sender_counsel', 'Sender Counsel Name', 'مخالف وکیل کا نام', 'short_text', false, 'Counsel'),
      f('f-wnrn-cn', 'client_name', 'Our Client Name', 'ہمارے موکل کا نام', 'name'),
      f('f-wnrn-cf', 'client_father', 'Client Father Name', 'ولدیت موکل', 'father_name'),
      f('f-wnrn-ca', 'client_address', 'Client Address', 'پتہ موکل', 'address'),
      f('f-wnrn-ad', 'agreement_date', 'Sale Agreement Date', 'معاہدہ بیع کی تاریخ', 'date'),
      f('f-wnrn-pd', 'property_details', 'Property Details', 'جائیداد کی تفصیل'),
      f('f-wnrn-ba', 'balance_amount', 'Balance Sale Price (PKR)', 'بقیہ رقم ثمن', 'amount'),
      f('f-wnrn-td', 'target_date', 'Target Date', 'مقررہ تاریخ', 'date'),
      f('f-wnrn-pr', 'parawise_rebuttal', 'Para-wise Reply & Factual Position', 'پیرا وار جواب و اصل حقائق', 'long_text'),
      f('f-wnrn-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnrn-dt', 'date', 'Reply Date', 'تاریخِ جواب', 'date'),
    ],
  },

  // ==========================================================================
  // 9. OFFICIAL URDU → ENGLISH TRANSLATION FORMATS (انگریزی ترجمہ فارمیٹس)
  // ==========================================================================
  {
    id: 'tpl-wn-trn-cnic',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-identity',
    title: 'Official English Translation of Pakistani CNIC (Front & Back)',
    title_ur: 'قومی شناختی کارڈ (CNIC) کا سرکاری انگریزی ترجمہ فارمیٹ',
    description: 'Embassy-accepted Urdu-to-English CNIC translation format (Front & Back) with family number, identity mark, present/permanent address, and dates.',
    description_ur: 'ویزا، سفارت خانہ اور عدالت میں پیش کرنے کے لیے اردو شناختی کارڈ (آگے و پیچھے) کا مصدقہ انگریزی ترجمہ فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)
NATIONAL IDENTITY CARD — GOVERNMENT OF PAKISTAN

-------------------- FRONT SIDE --------------------
Identity Card No.: {{cnic_no}}
Name: {{holder_name}}
Gender: {{gender}}
Father's / Husband's Name: {{father_or_husband_name}}
Identity Mark: {{identity_mark}}
Date of Birth: {{dob}}
Signature of Holder: Sd/-
Signature of Registrar General (NADRA): Sd/-

-------------------- BACK SIDE ---------------------
Old Identity No.: {{old_nic_no}}
Identity Card No.: {{cnic_no}}
Family No.: {{family_no}}
Present Address: {{present_address}}
Permanent Address: {{permanent_address}}
Date of Issue: {{issue_date}}
Date of Expiry: {{expiry_date}}

Note: "The person who finds a lost card should place it in a nearby letter box."

CERTIFICATION OF ACCURACY:
I, {{translator_name}} ({{translation_agency}}), hereby certify that the above is a true, faithful, and accurate translation from the original Urdu National Identity Card into English.

Reference No.: {{ref_no}} | Date: {{date}}
Signature & Official Stamp: ________________________`,
    fields: [
      f('f-wntc1-cn', 'cnic_no', 'CNIC Number', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wntc1-nm', 'holder_name', 'Holder Name (in English)', 'کارڈ ہولڈر کا نام', 'name'),
      f('f-wntc1-gn', 'gender', 'Gender (Male / Female)', 'جنس', 'short_text', true, 'Male'),
      f('f-wntc1-fn', 'father_or_husband_name', 'Father / Husband Name', 'ولدیت یا زوجیت', 'father_name'),
      f('f-wntc1-im', 'identity_mark', 'Mark of Identification', 'شناختی علامت', 'short_text', true, 'Mole on right cheek / Nil'),
      f('f-wntc1-db', 'dob', 'Date of Birth', 'تاریخِ پیدائش', 'date'),
      f('f-wntc1-on', 'old_nic_no', 'Old NIC No. (if any)', 'پرانا شناختی نمبر', 'short_text', false, 'N/A'),
      f('f-wntc1-fm', 'family_no', 'NADRA Family No.', 'خاندان نمبر'),
      f('f-wntc1-pa', 'present_address', 'Present Address (Translated)', 'موجودہ پتہ انگریزی میں', 'address'),
      f('f-wntc1-pma', 'permanent_address', 'Permanent Address (Translated)', 'مستقل پتہ انگریزی میں', 'address'),
      f('f-wntc1-id', 'issue_date', 'Date of Issue', 'تاریخِ اجراء', 'date'),
      f('f-wntc1-ed', 'expiry_date', 'Date of Expiry', 'تاریخِ تنسیخ / تاحیات', 'short_text', true, 'Lifetime'),
      f('f-wntc1-tr', 'translator_name', 'Certified Translator Name', 'مترجم کا نام', 'name', false, 'Authorized Legal Translator'),
      f('f-wntc1-ag', 'translation_agency', 'Translation Office / Chamber', 'دفتر / ادارے کا نام', 'short_text', false, 'Waseeqa & Legal Translation Services'),
      f('f-wntc1-rf', 'ref_no', 'Translation Reference No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-2026-001'),
      f('f-wntc1-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-bform',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-identity',
    title: 'Official English Translation of NADRA Form-B / Child Registration (CRC)',
    title_ur: 'نادرا ب فارم (B-Form / CRC) کا سرکاری انگریزی ترجمہ فارمیٹ',
    description: 'Urdu-to-English Child Registration Certificate (CRC / Form-B) translation table for foreign embassies and visa applications.',
    description_ur: 'بچوں کے ویزا اور امیگریشن کے لیے اردو نادرا ب فارم کا مکمل انگریزی ترجمہ فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)

GOVERNMENT OF PAKISTAN
MINISTRY OF INTERIOR — NATIONAL DATABASE AND REGISTRATION AUTHORITY (NADRA)
CHILD REGISTRATION CERTIFICATE (FORM-B) — UNDER 18 YEARS

CRC Registration No.: {{crc_no}} | Date of Issue: {{issue_date}}
Name of Applicant (Parent): {{applicant_name}}
Applicant CNIC No.: {{applicant_cnic}}
Present Address: {{present_address}}
Permanent Address: {{permanent_address}}

PARTICULARS OF CHILDREN:
(Format: Sr. No. | Name of Child | Registration No. | Father's Name & CNIC | Mother's Name & CNIC | Gender | Date of Birth | Birth Place)
{{children_table}}

Registrar General / Authorized Officer, NADRA: Sd/-

CERTIFICATION OF ACCURACY:
I hereby certify that the above is a true and faithful translation of the original Urdu NADRA Form-B (CRC) presented before me.

Reference No.: {{ref_no}} | Date: {{date}}
Certified Translator Signature & Stamp: ________________________`,
    fields: [
      f('f-wntbf-cr', 'crc_no', 'CRC / Form-B Number', 'ب فارم / سی آر سی نمبر'),
      f('f-wntbf-id', 'issue_date', 'Date of Issue', 'تاریخِ اجراء', 'date'),
      f('f-wntbf-an', 'applicant_name', 'Applicant (Father/Mother) Name', 'درخواست گزار کا نام', 'name'),
      f('f-wntbf-ac', 'applicant_cnic', 'Applicant CNIC', 'شناختی کارڈ درخواست گزار', 'cnic'),
      f('f-wntbf-pa', 'present_address', 'Present Address', 'موجودہ پتہ', 'address'),
      f('f-wntbf-pm', 'permanent_address', 'Permanent Address', 'مستقل پتہ', 'address'),
      f('f-wntbf-tb', 'children_table', 'Children Details Rows (Name, Reg No, Father/Mother, Gender, DOB, Birthplace)', 'بچوں کی مکمل تفصیل (نام، رجسٹریشن نمبر، تاریخِ پیدائش، جائے پیدائش)', 'long_text'),
      f('f-wntbf-rf', 'ref_no', 'Reference No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-CRC-2026'),
      f('f-wntbf-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-birth-cert',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-identity',
    title: 'Official English Translation of Birth Certificate (UC / Metropolitan)',
    title_ur: 'پیدائش سرٹیفکیٹ (یونین کونسل / میٹروپولیٹن) کا انگریزی ترجمہ',
    description: 'Standard Urdu-to-English Birth Certificate translation format for Union Council, Cantonment Board, or Metropolitan Corporation.',
    description_ur: 'یونین کونسل، کنٹونمنٹ یا میونسپل کارپوریشن کے اردو برتھ سرٹیفکیٹ کا انگریزی ترجمہ فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)

BIRTH REGISTRATION CERTIFICATE
Issued by: {{issuing_authority}} | District: {{district}}

Certificate / Entry No.: {{cert_no}} | Date of Registration: {{reg_date}}
1. Child's Full Name: {{child_name}}
2. Gender: {{gender}}
3. Date of Birth: {{dob}}
4. Place of Birth: {{birth_place}}
5. Father's Name: {{father_name}} (CNIC: {{father_cnic}})
6. Mother's Name: {{mother_name}} (CNIC: {{mother_cnic}})
7. Grandfather's Name: {{grandfather_name}}
8. Permanent Residential Address: {{address}}
9. Religion & Nationality: {{religion_nationality}}
10. Date of Issue: {{issue_date}}

Secretary Union Council / Registrar of Births: Sd/- & Official Seal

CERTIFICATION:
Certified to be a true and accurate English translation of the original Urdu Birth Certificate.
Reference No.: {{ref_no}} | Date: {{date}}
Signature & Stamp of Translator: ________________________`,
    fields: [
      f('f-wntbc-ia', 'issuing_authority', 'Issuing UC / Municipal Authority', 'جاری کنندہ یونین کونسل / ادارہ'),
      f('f-wntbc-ds', 'district', 'District', 'ضلع'),
      f('f-wntbc-cn', 'cert_no', 'Certificate / Entry No.', 'سرٹیفکیٹ / اندراج نمبر'),
      f('f-wntbc-rd', 'reg_date', 'Date of Registration', 'تاریخِ اندراج', 'date'),
      f('f-wntbc-ch', 'child_name', 'Child Full Name', 'بچے کا نام', 'name'),
      f('f-wntbc-gn', 'gender', 'Gender', 'جنس', 'short_text', true, 'Male / Female'),
      f('f-wntbc-db', 'dob', 'Date of Birth', 'تاریخِ پیدائش', 'date'),
      f('f-wntbc-bp', 'birth_place', 'Place of Birth', 'جائے پیدائش'),
      f('f-wntbc-fn', 'father_name', 'Father Name', 'والد کا نام', 'father_name'),
      f('f-wntbc-fc', 'father_cnic', 'Father CNIC', 'شناختی کارڈ والد', 'cnic'),
      f('f-wntbc-mn', 'mother_name', 'Mother Name', 'والدہ کا نام', 'name'),
      f('f-wntbc-mc', 'mother_cnic', 'Mother CNIC', 'شناختی کارڈ والدہ', 'cnic'),
      f('f-wntbc-gf', 'grandfather_name', 'Grandfather Name', 'دادا کا نام'),
      f('f-wntbc-ad', 'address', 'Permanent Address', 'مستقل پتہ', 'address'),
      f('f-wntbc-rn', 'religion_nationality', 'Religion & Nationality', 'مذہب و قومیت', 'short_text', true, 'Islam / Pakistani'),
      f('f-wntbc-id', 'issue_date', 'Date of Issue', 'تاریخِ اجراء', 'date'),
      f('f-wntbc-rf', 'ref_no', 'Ref No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-BC-2026'),
      f('f-wntbc-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-nikah-nama',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-identity',
    title: 'Official English Translation of Complete Nikah Nama (Columns 1–25)',
    title_ur: 'مکمل نکاح نامہ (کالم 1 تا 25) کا مصدقہ انگریزی ترجمہ فارمیٹ',
    description: 'Complete embassy-standard Form-II Nikah Nama English translation containing every statutory column 1 through 25 and witness endorsements.',
    description_ur: 'یو کے، امریکہ، کینیڈا، یورپ اور آسٹریلیا ویزا کے لیے اردو نکاح نامے کے تمام 25 کالمز کا مکمل انگریزی ترجمہ فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)
FORM-II — NIKAH NAMA (MARRIAGE CERTIFICATE)
Under Muslim Family Laws Ordinance, 1961

1. Ward / Town / Union Council / Tehsil / District: {{col_1_location}}
2. Name of Bridegroom & Father's Name with Residence: {{col_2_groom}}
3. Age / Date of Birth of Bridegroom: {{col_3_groom_age}}
4. Name of Bride & Father's Name with Residence: {{col_4_bride}}
5. Whether Bride is Maiden, Widow, or Divorced: {{col_5_bride_status}}
6. Age / Date of Birth of Bride: {{col_6_bride_age}}
7. Name of Bride's Vakil (Attorney) with Father & Residence: {{col_7_bride_vakil}}
8. Witnesses to Appointment of Bride's Vakil: {{col_8_vakil_witnesses}}
9. Name of Groom's Vakil (if any): {{col_9_groom_vakil}}
10. Witnesses to Appointment of Groom's Vakil: {{col_10_groom_vakil_witnesses}}
11. Names of Witnesses to the Marriage (with Fathers & Residence): {{col_11_marriage_witnesses}}
12. Date on which Marriage was Contracted (Nikah Date): {{col_12_nikah_date}}
13. Amount of Dower (Haq Mehr): {{col_13_dower}}
14. How much Dower is Prompt (Muajjal) & Deferred (Ghair Muajjal): {{col_14_dower_split}}
15. Whether any Portion of Dower was Paid at Marriage: {{col_15_dower_paid}}
16. Property Given in Lieu of Dower & Valuation: {{col_16_property_dower}}
17. Special Conditions (if any): {{col_17_special_conditions}}
18. Whether Husband Delegated Power of Divorce (Haq-e-Tafweez-e-Talaq) to Wife: {{col_18_delegated_divorce}}
19. Whether Husband's Right of Divorce is Curtailed: {{col_19_curtailed}}
20. Whether any Document Regarding Dower/Maintenance was Drawn Up: {{col_20_dower_doc}}
21. Whether Bridegroom Already Has a Living Wife / Arbitration Permission: {{col_21_22_existing_wife}}
23. Name, Father & Address of Nikah Khawan (Solemnizer): {{col_23_nikah_khawan}}
24. Date of Registration of Marriage: {{col_24_reg_date}}
25. Registration Fee Paid: {{col_25_fee_paid}}

Signatures: Bridegroom: Sd/- | Bride: Sd/- | Witnesses (1) & (2): Sd/- | Nikah Registrar Seal & Signature: Sd/-

CERTIFICATION OF ACCURACY:
I certify that the above is a true and accurate English translation of the original Urdu Nikah Nama.
Ref No.: {{ref_no}} | Date: {{date}} | Signature & Stamp: ________________________`,
    fields: [
      f('f-wntn-1', 'col_1_location', '1. UC / Ward / Tehsil / District', 'کالم 1: یونین کونسل، تحصیل و ضلع'),
      f('f-wntn-2', 'col_2_groom', '2. Groom Name, Father, CNIC & Address', 'کالم 2: دولہا کا نام، ولدیت و پتہ', 'long_text'),
      f('f-wntn-3', 'col_3_groom_age', '3. Groom Age / DOB', 'کالم 3: عمر دولہا'),
      f('f-wntn-4', 'col_4_bride', '4. Bride Name, Father, CNIC & Address', 'کالم 4: دلہن کا نام، ولدیت و پتہ', 'long_text'),
      f('f-wntn-5', 'col_5_bride_status', '5. Bride Status (Maiden/Widow/Divorced)', 'کالم 5: کنواری / بیوہ / مطلقہ', 'short_text', true, 'Maiden (Unmarried)'),
      f('f-wntn-6', 'col_6_bride_age', '6. Bride Age / DOB', 'کالم 6: عمر دلہن'),
      f('f-wntn-7', 'col_7_bride_vakil', '7. Bride Vakil (if any)', 'کالم 7: وکیل دلہن', 'short_text', false, 'Nil / Self'),
      f('f-wntn-8', 'col_8_vakil_witnesses', '8. Bride Vakil Witnesses', 'کالم 8: گواہان وکیل دلہن', 'short_text', false, 'Nil'),
      f('f-wntn-9', 'col_9_groom_vakil', '9. Groom Vakil (if any)', 'کالم 9: وکیل دولہا', 'short_text', false, 'Nil / Self'),
      f('f-wntn-10', 'col_10_groom_vakil_witnesses', '10. Groom Vakil Witnesses', 'کالم 10: گواہان وکیل دولہا', 'short_text', false, 'Nil'),
      f('f-wntn-11', 'col_11_marriage_witnesses', '11. Marriage Witnesses (Names & Addresses)', 'کالم 11: گواہانِ نکاح کی تفصیل', 'long_text'),
      f('f-wntn-12', 'col_12_nikah_date', '12. Date of Marriage (Nikah)', 'کالم 12: تاریخِ نکاح', 'date'),
      f('f-wntn-13', 'col_13_dower', '13. Total Dower (Haq Mehr)', 'کالم 13: کل حق مہر'),
      f('f-wntn-14', 'col_14_dower_split', '14. Prompt / Deferred Dower Split', 'کالم 14: معجل / غیر معجل'),
      f('f-wntn-15', 'col_15_dower_paid', '15. Paid at Nikah', 'کالم 15: ادا شدہ حق مہر', 'short_text', true, 'Nil / Paid in full'),
      f('f-wntn-16', 'col_16_property_dower', '16. Property in Lieu of Dower', 'کالم 16: جائیداد بدلے حق مہر', 'short_text', false, 'Nil'),
      f('f-wntn-17', 'col_17_special_conditions', '17. Special Conditions', 'کالم 17: خصوصی شرائط', 'short_text', false, 'Nil'),
      f('f-wntn-18', 'col_18_delegated_divorce', '18. Delegated Divorce (Tafweez)', 'کالم 18: حق تفویض طلاق', 'short_text', true, 'No (Crossed)'),
      f('f-wntn-19', 'col_19_curtailed', '19. Husband Divorce Curtailed?', 'کالم 19: پابندی حق طلاق', 'short_text', true, 'No'),
      f('f-wntn-20', 'col_20_dower_doc', '20. Document Regarding Dower/Maintenance', 'کالم 20: دستاویز حق مہر و نفقہ', 'short_text', false, 'Nil'),
      f('f-wntn-21', 'col_21_22_existing_wife', '21–22. Prior Wife & AC Permission', 'کالم 21-22: پہلی بیوی و اجازت نامہ', 'short_text', true, 'No existing wife (Not Applicable)'),
      f('f-wntn-23', 'col_23_nikah_khawan', '23. Nikah Khawan Name & Address', 'کالم 23: نکاح خواں کا نام و پتہ'),
      f('f-wntn-24', 'col_24_reg_date', '24. Date of Marriage Registration', 'کالم 24: تاریخِ رجسٹریشن نکاح', 'date'),
      f('f-wntn-25', 'col_25_fee_paid', '25. Registration Fee Paid', 'کالم 25: رجسٹریشن فیس', 'short_text', true, 'Paid'),
      f('f-wntn-rf', 'ref_no', 'Ref No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-NIKAH-2026'),
      f('f-wntn-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-fard',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-property-legal',
    title: 'Official English Translation of Property Fard (Record of Rights / PLRA)',
    title_ur: 'جائیداد فرد ملکیت (فرد جمعبندی / پی ایل آر اے) کا انگریزی ترجمہ',
    description: 'Certified Urdu-to-English Property Fard (Jamabandi / Record of Rights) translation format showing Khewat, Khatooni, Khasra, area, and owner share.',
    description_ur: 'ویزا فنانشل پروف کے لیے اراضی ریکارڈ سینٹر یا پٹوار کی اردو فرد ملکیت کا مکمل انگریزی ترجمہ فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)
EXTRACT FROM PERIODICAL RECORD OF RIGHTS (NAQAL FARD JAMABANDI / INTEKHAB)

Issuing Office: {{issuing_office}} | Fard No. / Token No.: {{fard_no}} | Date of Issue: {{issue_date}}
Revenue Estate (Mauza): {{mauza}} | Hadbast No.: {{hadbast_no}} | Tehsil: {{tehsil}} | District: {{district}}
Record Year (Jamabandi): {{jamabandi_year}}

OWNERSHIP & LAND SCHEDULE:
1. Khewat No. (Owner's Account): {{khewat_no}}
2. Khatooni No. (Cultivator's Account): {{khatooni_no}}
3. Owner(s) Name, Father's Name, CNIC & Share: {{owner_particulars}}
4. Cultivator / Possession Status: {{cultivator_status}}
5. Khasra / Survey Numbers & Land Type: {{khasra_and_type}}
6. Total Khewat Area & Applicant's Net Share Area: {{area_details}}
7. Purpose of Fard & Remarks / Mutations / Encumbrances: {{remarks}}

Patwari / Land Record Officer Seal & Signature: Sd/-

CERTIFICATION OF ACCURACY:
I certify that the above is a true, complete, and accurate English translation of the original Urdu Property Fard.
Reference No.: {{ref_no}} | Date: {{date}} | Translator Signature & Stamp: ________________________`,
    fields: [
      f('f-wntf-io', 'issuing_office', 'Issuing Centre (PLRA / Patwar / NADRA e-Sahulat)', 'جاری کنندہ دفتر', 'short_text', true, 'Arazi Record Centre (PLRA)'),
      f('f-wntf-fn', 'fard_no', 'Fard / Receipt Token No.', 'فرد / ٹوکن نمبر'),
      f('f-wntf-id', 'issue_date', 'Date of Issue', 'تاریخِ اجراء', 'date'),
      f('f-wntf-mz', 'mauza', 'Revenue Estate (Mauza)', 'موضع'),
      f('f-wntf-hb', 'hadbast_no', 'Hadbast No.', 'حدبست نمبر', 'short_text', false, '____'),
      f('f-wntf-th', 'tehsil', 'Tehsil', 'تحصیل'),
      f('f-wntf-ds', 'district', 'District', 'ضلع'),
      f('f-wntf-jy', 'jamabandi_year', 'Jamabandi Year', 'سال جمعبندی', 'short_text', true, '2022-23'),
      f('f-wntf-kw', 'khewat_no', 'Khewat No.', 'کھیوٹ نمبر'),
      f('f-wntf-kt', 'khatooni_no', 'Khatooni No.', 'کھتونی نمبر'),
      f('f-wntf-op', 'owner_particulars', 'Owner Particulars & Share', 'مالک کا نام، ولدیت، شناختی کارڈ اور حصہ', 'long_text'),
      f('f-wntf-cs', 'cultivator_status', 'Cultivator / Possession Status', 'کاشتکار / قبضہ کی کیفیت', 'short_text', true, 'Self-Cultivation / Khud Kasht'),
      f('f-wntf-kh', 'khasra_and_type', 'Khasra Numbers & Kind of Soil', 'خسرہ نمبرز و قسم زمین', 'long_text'),
      f('f-wntf-ar', 'area_details', 'Total Area & Applicant Share Area', 'کل رقبہ و سائل کا حصہ رقبہ'),
      f('f-wntf-rm', 'remarks', 'Remarks / Encumbrances / Purpose', 'کیفیت و مقصدِ فرد', 'short_text', true, 'For Record / Free from Encumbrance'),
      f('f-wntf-rf', 'ref_no', 'Ref No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-FARD-2026'),
      f('f-wntf-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-inteqal-khasra',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-property-legal',
    title: 'Official English Translation of Inteqal Zameen & Khasra Girdawari',
    title_ur: 'انتقالِ اراضی (Inteqal) و رجسٹر خسرہ گرداوری کا انگریزی ترجمہ',
    description: 'Certified Urdu-to-English translation format for Land Mutation (Inteqal) and Crops Inspection Register (Khasra Girdawari) for visas.',
    description_ur: 'موروثی یا بیع انتقالِ اراضی اور رجسٹر خسرہ گرداوری (کاشت و فصلات) کا مکمل انگریزی ترجمہ فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)
{{doc_type_heading}}

Revenue Estate (Mauza): {{mauza}} | Tehsil: {{tehsil}} | District: {{district}}
Mutation / Register No.: {{mutation_or_reg_no}} | Date of Attestation / Period: {{attestation_date}}

1. Mutation / Transfer Nature (Sale / Inheritance / Gift / Crop Inspection): {{nature_of_entry}}
2. Old Owner / Deceased / Recorded Owner (with Khewat No.): {{old_owner_details}}
3. New Owner / Transferee / Cultivator (with Khatooni No. & Share): {{new_owner_details}}
4. Khasra / Survey Numbers, Area & Soil Type: {{khasra_area_details}}
5. Revenue Officer / Tehsildar Order & Patwari Report / Crop Remarks:
{{order_and_remarks}}

Patwari / Circle Revenue Officer Seal & Signature: Sd/-

CERTIFICATION OF ACCURACY:
I certify that the above is a true English translation of the original Urdu revenue record.
Ref No.: {{ref_no}} | Date: {{date}} | Signature & Stamp: ________________________`,
    fields: [
      {
        id: 'f-wnti-hd',
        placeholder_key: 'doc_type_heading',
        label: 'Document Type',
        label_ur: 'دستاویز کی قسم',
        field_type: 'dropdown',
        required: true,
        options: ['REGISTER OF MUTATION (NAQAL INTEQAL ZAMEEN)', 'COPY OF CROPS INSPECTION REGISTER (REGISTER KHASRA GIRDAWARI)'],
        options_ur: ['نقل انتقالِ اراضی', 'نقل رجسٹر خسرہ گرداوری'],
        default_value: 'REGISTER OF MUTATION (NAQAL INTEQAL ZAMEEN)',
      },
      f('f-wnti-mz', 'mauza', 'Mauza / Village', 'موضع'),
      f('f-wnti-th', 'tehsil', 'Tehsil', 'تحصیل'),
      f('f-wnti-ds', 'district', 'District', 'ضلع'),
      f('f-wnti-mn', 'mutation_or_reg_no', 'Mutation / Khasra Register No.', 'انتقال یا رجسٹر نمبر'),
      f('f-wnti-ad', 'attestation_date', 'Attestation Date / Inspection Years', 'تاریخِ منظوری / سال گرداوری'),
      f('f-wnti-nt', 'nature_of_entry', 'Nature (Sale / Inheritance / Gift / Crops)', 'نوعیت (بیع / وراثت / ہبہ / گرداوری)'),
      f('f-wnti-oo', 'old_owner_details', 'Previous Owner / Khewat Details', 'سابقہ مالک و کھیوٹ نمبر', 'long_text'),
      f('f-wnti-no', 'new_owner_details', 'Transferee / Cultivator & Khatooni Details', 'نیا مالک / کاشتکار و حصہ', 'long_text'),
      f('f-wnti-ka', 'khasra_area_details', 'Khasra Numbers, Area & Crop/Soil Type', 'خسرہ نمبرز، رقبہ اور نوعیت زمین/فصل', 'long_text'),
      f('f-wnti-or', 'order_and_remarks', 'Tehsildar Order / Crop Inspection Remarks', 'تحصیلدار آرڈر یا فصلات کیفیت', 'long_text'),
      f('f-wnti-rf', 'ref_no', 'Ref No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-REV-2026'),
      f('f-wnti-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-sale-deed-poa',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-property-legal',
    title: 'Official English Translation of Sale Deed (Registry) / Sale Agreement / Mukhtar Nama',
    title_ur: 'رجسٹری بیع نامہ، اقرار نامہ فروخت یا مختار نامہ خاص کا انگریزی ترجمہ',
    description: 'Certified Urdu-to-English translation template for Registered Sale Deeds (Bai Nama), Property Sale Agreements, or Special Power of Attorney.',
    description_ur: 'اردو رجسٹری بیع نامہ، اقرار نامہ یا مختار نامہ خاص کو سفارت خانے یا غیر ملکی ادارے کے لیے انگریزی میں ترجمہ کرنے کا فارمیٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)
{{deed_heading}}

Registration No. / Date / Sub-Registrar Office: {{reg_details}}
Stamp Duty Value / Sale Consideration: {{consideration_stamp}}

FIRST PARTY (SELLER / PRINCIPAL):
{{first_party}}

SECOND PARTY (PURCHASER / ATTORNEY):
{{second_party}}

DESCRIPTION OF PROPERTY / SUBJECT MATTER & BOUNDARIES:
{{property_schedule}}

TRANSLATED TEXT / COVENANTS OF DEED:
{{translated_clauses}}

Executed and signed by the parties in the presence of witnesses:
First Party: Sd/- | Second Party: Sd/- | Witness 1: Sd/- | Witness 2: Sd/-
Sub-Registrar / Notary Seal & Endorsement: Sd/-

CERTIFICATION OF ACCURACY:
I certify that the above is a true, correct, and faithful English translation of the original Urdu document.
Ref No.: {{ref_no}} | Date: {{date}} | Signature & Official Stamp: ________________________`,
    fields: [
      {
        id: 'f-wntsd-hd',
        placeholder_key: 'deed_heading',
        label: 'Document Heading',
        label_ur: 'دستاویز کا عنوان',
        field_type: 'dropdown',
        required: true,
        options: ['REGISTERED SALE DEED (BAI NAMA)', 'AGREEMENT TO SELL PROPERTY (IQRAR NAMA)', 'SPECIAL POWER OF ATTORNEY (MUKHTAR NAMA KHAS)'],
        options_ur: ['رجسٹرڈ بیع نامہ', 'اقرار نامہ فروخت جائیداد', 'مختار نامہ خاص'],
        default_value: 'REGISTERED SALE DEED (BAI NAMA)',
      },
      f('f-wntsd-rg', 'reg_details', 'Registration No., Bahi/Jild, Date & Office', 'رجسٹریشن نمبر، تاریخ و سب رجسٹرار آفس'),
      f('f-wntsd-cs', 'consideration_stamp', 'Sale Price & Stamp Duty', 'قیمتِ بیع و اسٹامپ ڈیوٹی'),
      f('f-wntsd-fp', 'first_party', 'First Party Details (Name, Father, CNIC, Address)', 'فریق اوّل کی مکمل تفصیل', 'long_text'),
      f('f-wntsd-sp', 'second_party', 'Second Party Details (Name, Father, CNIC, Address)', 'فریق دوم کی مکمل تفصیل', 'long_text'),
      f('f-wntsd-ps', 'property_schedule', 'Property Schedule & Boundaries', 'جائیداد، خسرہ، رقبہ اور حدود اربعہ', 'long_text'),
      f('f-wntsd-cl', 'translated_clauses', 'Translated Terms, Clauses & Receipts', 'شرائط و مضمون کا مکمل انگریزی ترجمہ', 'long_text'),
      f('f-wntsd-rf', 'ref_no', 'Ref No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-DEED-2026'),
      f('f-wntsd-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
  {
    id: 'tpl-wn-trn-fir-summons',
    category_id: 'cat-translations',
    subcategory_id: 'sub-trn-property-legal',
    title: 'Official English Translation of FIR (Police Form 24-5) & Court Summons',
    title_ur: 'ایف آئی آر (FIR)، پولیس شکایت رسید اور عدالتی سمن کا انگریزی ترجمہ',
    description: 'Certified Police Form No. 24-5(1) First Information Report (FIR) and Civil/Family Court Summons English translation format.',
    description_ur: 'امیگریشن، اسائلم یا عدالتی کارروائی کے لیے اردو ایف آئی آر (FIR)، روزنامچہ رسید اور عدالتی سمن کا انگریزی ترجمہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `(TRUE ENGLISH TRANSLATION FROM URDU TO ENGLISH)
{{doc_heading}}

Police Station / Court Name: {{authority_name}} | District: {{district}}
FIR / Case / E-Tag No.: {{ref_case_no}} | Date & Time of Occurrence / Hearing: {{occurrence_or_hearing_date}}

1. Complainant / Plaintiff Details: {{complainant_plaintiff}}
2. Accused / Defendant Details: {{accused_defendant}}
3. Offence Sections / Nature of Suit: {{sections_suit_nature}}
4. Place of Occurrence / Notice Address: {{place_address}}
5. Summary of Report / Court Direction & Investigation Proceedings:
{{narrative_text}}

Official Signature & Stamp of SHO / Presiding Officer / Reader: Sd/-

CERTIFICATION OF ACCURACY:
I certify that the above is a true and accurate English translation of the original Urdu document.
Ref No.: {{ref_no}} | Date: {{date}} | Certified Translator Signature & Stamp: ________________________`,
    fields: [
      {
        id: 'f-wntfs-hd',
        placeholder_key: 'doc_heading',
        label: 'Document Type',
        label_ur: 'دستاویز کی قسم',
        field_type: 'dropdown',
        required: true,
        options: ['FIRST INFORMATION REPORT (FIR) — POLICE FORM NO. 24-5(1)', 'POLICE COMPLAINT / E-TAG RECEIPT TRANSLATION', 'COURT SUMMONS / NOTICE TRANSLATION'],
        options_ur: ['ایف آئی آر (پولیس فارم 24-5)', 'پولیس شکایت رسید', 'عدالتی سمن / نوٹس'],
        default_value: 'FIRST INFORMATION REPORT (FIR) — POLICE FORM NO. 24-5(1)',
      },
      f('f-wntfs-au', 'authority_name', 'Police Station / Court Name', 'تھانہ یا عدالت کا نام'),
      f('f-wntfs-ds', 'district', 'District', 'ضلع'),
      f('f-wntfs-rn', 'ref_case_no', 'FIR No. / Case No. / E-Tag No.', 'ایف آئی آر یا مقدمہ نمبر'),
      f('f-wntfs-od', 'occurrence_or_hearing_date', 'Date & Time of Occurrence / Hearing', 'وقوعہ یا پیشی کی تاریخ و وقت'),
      f('f-wntfs-cp', 'complainant_plaintiff', 'Complainant / Plaintiff Particulars', 'مستغیث / مدعی کی تفصیل', 'long_text'),
      f('f-wntfs-ad', 'accused_defendant', 'Accused / Respondent Particulars', 'ملزم / مدعاعلیہ کی تفصیل', 'long_text'),
      f('f-wntfs-ss', 'sections_suit_nature', 'PPC Sections / Nature of Suit', 'دفعات جرم یا نوعیت دعویٰ'),
      f('f-wntfs-pa', 'place_address', 'Place of Occurrence / Address', 'جائے وقوعہ یا پتہ'),
      f('f-wntfs-nv', 'narrative_text', 'Translated FIR Contents / Court Order Text', 'ایف آئی آر یا سمن کا مکمل انگریزی ترجمہ', 'long_text'),
      f('f-wntfs-rf', 'ref_no', 'Ref No.', 'ریفرنس نمبر', 'short_text', false, 'TRN-LAW-2026'),
      f('f-wntfs-dt', 'date', 'Certification Date', 'تاریخ تصدیق', 'date'),
    ],
  },
];
