import { FormField, LegalFormTemplate } from '../types';

interface BilingualPortalDraftSpec {
  id: string;
  category_id:
    | 'cat-utilities'
    | 'cat-police-fia'
    | 'cat-family-uc'
    | 'cat-education'
    | 'cat-agriculture';
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  display_order: number;
  fields: FormField[];
  body_ur: string;
  body_en: string;
}

const F = {
  applicantName: (label = 'Applicant Full Name', label_ur = 'درخواست گزار کا مکمل نام'): FormField => ({
    id: 'f-applicant-name',
    label,
    label_ur,
    field_type: 'name',
    placeholder_key: 'applicant_name',
    placeholder: 'e.g. Muhammad Tariq',
    placeholder_ur: 'مثلاً: محمد طارق',
    required: true,
  }),
  fatherName: (label = 'Father / Husband Name', label_ur = 'ولدیت / زوجیت'): FormField => ({
    id: 'f-father-name',
    label,
    label_ur,
    field_type: 'father_name',
    placeholder_key: 'father_name',
    placeholder: 'e.g. Ghulam Rasool',
    placeholder_ur: 'مثلاً: غلام رسول',
    required: true,
  }),
  cnic: (label = 'CNIC Number', label_ur = 'قومی شناختی کارڈ نمبر'): FormField => ({
    id: 'f-cnic',
    label,
    label_ur,
    field_type: 'cnic',
    placeholder_key: 'cnic',
    placeholder: '35202-1234567-1',
    placeholder_ur: '35202-1234567-1',
    required: true,
  }),
  mobile: (label = 'Mobile / WhatsApp Number', label_ur = 'موبائل / واٹس ایپ نمبر'): FormField => ({
    id: 'f-mobile',
    label,
    label_ur,
    field_type: 'mobile',
    placeholder_key: 'mobile',
    placeholder: '0300-1234567',
    placeholder_ur: '0300-1234567',
    required: true,
  }),
  address: (label = 'Complete Residential / Property Address', label_ur = 'مکمل رہائشی / جائیداد پتہ'): FormField => ({
    id: 'f-address',
    label,
    label_ur,
    field_type: 'address',
    placeholder_key: 'address',
    placeholder: 'House / Street / Mohallah / Tehsil / District',
    placeholder_ur: 'مکان، گلی، محلہ، تحصیل، ضلع',
    required: true,
  }),
  city: (label = 'City / District', label_ur = 'شہر / ضلع'): FormField => ({
    id: 'f-city',
    label,
    label_ur,
    field_type: 'short_text',
    placeholder_key: 'city',
    placeholder: 'e.g. Lahore / Attock / Rawalpindi',
    placeholder_ur: 'مثلاً: لاہور / اٹک / راولپنڈی',
    required: true,
  }),
  date: (label = 'Date', label_ur = 'تاریخ'): FormField => ({
    id: 'f-date',
    label,
    label_ur,
    field_type: 'date',
    placeholder_key: 'date',
    required: true,
  }),
  party2Name: (label = 'Second Party Full Name', label_ur = 'فریق دوم کا مکمل نام'): FormField => ({
    id: 'f-party2-name',
    label,
    label_ur,
    field_type: 'name',
    placeholder_key: 'party2_name',
    placeholder: 'e.g. Haji Muhammad Akram',
    placeholder_ur: 'مثلاً: حاجی محمد اکرم',
    required: true,
  }),
  party2Father: (label = 'Second Party Father / Husband Name', label_ur = 'فریق دوم کی ولدیت / زوجیت'): FormField => ({
    id: 'f-party2-father',
    label,
    label_ur,
    field_type: 'father_name',
    placeholder_key: 'party2_father',
    placeholder: 'e.g. Allah Ditta',
    placeholder_ur: 'مثلاً: اللہ دتہ',
    required: true,
  }),
  party2Cnic: (label = 'Second Party CNIC', label_ur = 'فریق دوم کا شناختی کارڈ نمبر'): FormField => ({
    id: 'f-party2-cnic',
    label,
    label_ur,
    field_type: 'cnic',
    placeholder_key: 'party2_cnic',
    placeholder: '35202-7654321-3',
    placeholder_ur: '35202-7654321-3',
    required: true,
  }),
  party2Mobile: (label = 'Second Party Mobile', label_ur = 'فریق دوم کا موبائل نمبر'): FormField => ({
    id: 'f-party2-mobile',
    label,
    label_ur,
    field_type: 'mobile',
    placeholder_key: 'party2_mobile',
    placeholder: '0301-7654321',
    placeholder_ur: '0301-7654321',
    required: false,
  }),
  party2Address: (label = 'Second Party Address', label_ur = 'فریق دوم کا پتہ'): FormField => ({
    id: 'f-party2-address',
    label,
    label_ur,
    field_type: 'address',
    placeholder_key: 'party2_address',
    placeholder: 'Complete address of second party',
    placeholder_ur: 'فریق دوم کا مکمل رہائشی پتہ',
    required: true,
  }),
  text: (
    key: string,
    label: string,
    label_ur: string,
    placeholder = '',
    placeholder_ur = '',
    required = true
  ): FormField => ({
    id: `f-${key}`,
    label,
    label_ur,
    field_type: 'short_text',
    placeholder_key: key,
    placeholder,
    placeholder_ur,
    required,
  }),
  textarea: (
    key: string,
    label: string,
    label_ur: string,
    placeholder = '',
    placeholder_ur = '',
    required = true
  ): FormField => ({
    id: `f-${key}`,
    label,
    label_ur,
    field_type: 'long_text',
    placeholder_key: key,
    placeholder,
    placeholder_ur,
    required,
  }),
  amount: (key: string, label: string, label_ur: string, required = true): FormField => ({
    id: `f-${key}`,
    label,
    label_ur,
    field_type: 'amount',
    placeholder_key: key,
    placeholder: 'e.g. 50000',
    placeholder_ur: 'مثلاً: 50000',
    required,
  }),
  select: (
    key: string,
    label: string,
    label_ur: string,
    options: string[],
    defaultValue?: string
  ): FormField => ({
    id: `f-${key}`,
    label,
    label_ur,
    field_type: 'dropdown',
    placeholder_key: key,
    options,
    default_value: defaultValue || options[0],
    required: true,
  }),
  witness1: (): FormField => ({
    id: 'f-witness1',
    label: 'Witness 1 (Name & CNIC)',
    label_ur: 'گواہ نمبر 1 (نام و شناختی کارڈ)',
    field_type: 'short_text',
    placeholder_key: 'witness1_details',
    placeholder: 'Name s/o Father Name, CNIC',
    placeholder_ur: 'نام، ولدیت، شناختی کارڈ نمبر',
    required: false,
  }),
  witness2: (): FormField => ({
    id: 'f-witness2',
    label: 'Witness 2 (Name & CNIC)',
    label_ur: 'گواہ نمبر 2 (نام و شناختی کارڈ)',
    field_type: 'short_text',
    placeholder_key: 'witness2_details',
    placeholder: 'Name s/o Father Name, CNIC',
    placeholder_ur: 'نام، ولدیت، شناختی کارڈ نمبر',
    required: false,
  }),
};

const SPECS: BilingualPortalDraftSpec[] = [
  // =========================================================================
  // CATEGORY 13: ELECTRICITY, GAS & UTILITY SERVICES (cat-utilities)
  // =========================================================================
  {
    id: 'tpl-util-01-new-electricity-meter',
    category_id: 'cat-utilities',
    title: 'New Electricity Meter Connection Application (WAPDA / DISCO)',
    title_ur: 'بجلی کے نئے میٹر کنکشن کی درخواست (واپڈا / لیسکو / آئیسکو)',
    description: 'Formal application to SDO / XEN Electricity (LESCO, IESCO, MEPCO, FESCO, GEPCO, PESCO, HESCO, QESCO, K-Electric) for installation of a new domestic or commercial meter.',
    description_ur: 'ایس ڈی او / ایکسین بجلی (واپڈا / لیسکو / آئیسکو / میپکو / کے-الیکٹرک) کے نام نئے گھریلو یا کمرشل بجلی میٹر کی تنصیب کے لیے مکمل درخواست۔',
    display_order: 1,
    fields: [
      F.select('disco_name', 'Electricity Company (DISCO)', 'بجلی کمپنی کا نام', ['LESCO', 'IESCO', 'MEPCO', 'FESCO', 'GEPCO', 'PESCO', 'HESCO', 'SEPCO', 'QESCO', 'TESCO', 'K-Electric']),
      F.text('subdivision_name', 'Sub-Division / Office Name', 'سب ڈویژن / دفتر کا نام', 'e.g. Model Town Sub-Division', 'مثلاً: ماڈل ٹاؤن سب ڈویژن'),
      F.select('connection_type', 'Connection Category', 'کنکشن کی نوعیت', ['Domestic (Single Phase)', 'Domestic (Three Phase)', 'Commercial', 'Agricultural Tubewell', 'Industrial']),
      F.text('sanctioned_load', 'Required Load (kW)', 'مطلوبہ لوڈ (کلو واٹ)', 'e.g. 2 kW / 5 kW', 'مثلاً: 2 کلو واٹ / 5 کلو واٹ'),
      F.text('neighbor_ref_no', 'Nearest Neighbor Reference No.', 'قریبی ہمسایہ ریفرنس نمبر', '14-digit reference number', '14 ہندسوں کا ریفرنس نمبر'),
      F.text('ownership_proof', 'Ownership / Tenancy Document', 'ثبوتِ ملکیت / کرایہ نامہ', 'Registry / Fard / Rent Agreement', 'رجسٹری / فرد / کرایہ نامہ'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ڈی او / ایکسین صاحب،
{{disco_name}} سب ڈویژن {{subdivision_name}}، ضلع {{city}}۔

عنوان: درخواست برائے تنصیب نیا بجلی میٹر ({{connection_type}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}} کا قانونی مالک/قابض ہے (ثبوتِ ملکیت: {{ownership_proof}})۔

1۔ یہ کہ مذکورہ مکان/دکان/اراضی پر تاحال نیا بجلی کنکشن نصب نہیں ہے جس کی وجہ سے سائل اور اہلِ خانہ/کاروبار کو شدید دشواری کا سامنا ہے۔
2۔ یہ کہ سائل کو بطور {{connection_type}} کل لوڈ {{sanctioned_load}} کے نئے بجلی میٹر کی اشد ضرورت ہے۔
3۔ یہ کہ قریبی ہمسایہ کا بجلی بل ریفرنس نمبر {{neighbor_ref_no}} ہے اور مذکورہ احاطہ پر {{disco_name}} کے کوئی سابقہ واجبات یا ڈیفالٹ بقایا نہیں ہیں۔
4۔ یہ کہ سائل محکمہ کی جانب سے مقررہ ڈیمانڈ نوٹس فیس، سیکیورٹی اور تمام قانونی شرائط پوری کرنے کا پابند ہے۔

لہٰذا استدعا ہے کہ موقع کی جانچ پڑتال (سروے) فرما کر سائل کے نام نیا بجلی میٹر لگانے کے احکامات اور ڈیمانڈ نوٹس جاری فرمائے جائیں۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض / درخواست گزار:
نام: {{applicant_name}}
ولدیت/زوجیت: {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Sub-Divisional Officer (SDO) / Executive Engineer (XEN),
{{disco_name}}, {{subdivision_name}} Sub-Division, {{city}}.

Subject: APPLICATION FOR INSTALLATION OF NEW ELECTRICITY METER ({{connection_type}})

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, holding CNIC No. {{cnic}}, resident/owner of {{address}}, {{city}}, respectfully submit as under:

1. That the applicant is the lawful owner/occupant of the above-mentioned premises (Proof attached: {{ownership_proof}}).
2. That the premises currently requires a new {{connection_type}} electricity connection with a sanctioned load of {{sanctioned_load}}.
3. That the nearest neighbor's electricity bill Reference Number is {{neighbor_ref_no}}, and there are no unpaid arrears or default dues pending against the said premises.
4. That the applicant undertakes to deposit the official Demand Notice fee and comply with all rules and technical requirements of {{disco_name}}.

It is therefore respectfully requested that a site survey may kindly be conducted and a Demand Notice for installation of the new electricity meter be issued at the earliest.

Dated: {{date}}

Yours faithfully,
Applicant Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-util-02-new-gas-meter',
    category_id: 'cat-utilities',
    title: 'New Sui Gas Connection Application (SNGPL / SSGC)',
    title_ur: 'سوئی گیس کے نئے میٹر کنکشن کی درخواست (SNGPL / SSGC)',
    description: 'Formal application to Regional Manager SNGPL or SSGC for domestic or commercial natural gas meter connection.',
    description_ur: 'ریجنل منیجر سوئی ناردرن (SNGPL) یا سوئی سدرن (SSGC) کے نام گھریلو یا کمرشل گیس میٹر کی تنصیب کی درخواست۔',
    display_order: 2,
    fields: [
      F.select('gas_company', 'Gas Utility Company', 'گیس کمپنی', ['SNGPL (Sui Northern Gas Pipelines Ltd)', 'SSGC (Sui Southern Gas Company Ltd)']),
      F.text('region_office', 'Regional Office', 'ریجنل آفس کا نام', 'e.g. Lahore / Rawalpindi / Karachi Region', 'مثلاً: لاہور / راولپنڈی / کراچی ریجن'),
      F.select('gas_category', 'Connection Category', 'کنکشن کی قسم', ['Domestic (Normal)', 'Domestic (Urgent / Fast Track)', 'Commercial', 'Industrial']),
      F.text('neighbor_consumer_no', 'Neighbor Gas Consumer / Account No.', 'ہمسایہ گیس کنزیومر نمبر', 'e.g. 1234567890', 'مثلاً: 1234567890'),
      F.text('house_size', 'Premises Size / Rooms', 'مکان / احاطہ کا رقبہ', 'e.g. 5 Marla House', 'مثلاً: 5 مرلہ مکان'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ریجنل منیجر صاحب،
{{gas_company}}، ریجنل آفس {{region_office}}، {{city}}۔

عنوان: درخواست برائے فراہمی نیا سوئی گیس میٹر کنکشن ({{gas_category}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، مکان/احاطہ {{address}} (رقبہ: {{house_size}}) کا مستقل رہائشی و مالک ہے۔

1۔ یہ کہ سائل کی گلی اور ملحقہ مکانات میں {{gas_company}} کی گیس پائپ لائن پہلے سے موجود ہے (قریبی ہمسایہ کنزیومر نمبر: {{neighbor_consumer_no}})۔
2۔ یہ کہ سائل کو گھریلو/کاروباری ضروریات کے لیے {{gas_category}} کیٹیگری کے تحت نئے گیس میٹر کی اشد ضرورت ہے۔
3۔ یہ کہ مذکورہ مکان میں اس سے قبل کوئی گیس کنکشن یا نادہندگی موجود نہیں ہے اور سائل محکمہ کا مقررہ ڈیمانڈ نوٹس و سیکیورٹی فیس جمع کرانے کے لیے تیار ہے۔
4۔ درخواست کے ہمراہ شناختی کارڈ کی کاپی، ثبوتِ ملکیت، قریبی ہمسایہ کے گیس بل کی کاپی اور نقشہ منسلک ہیں۔

لہٰذا استدعا ہے کہ سروے فرما کر سائل کے نام نئے گیس میٹر کا ڈیمانڈ نوٹس جاری اور میٹر نصب فرمایا جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Regional Manager,
{{gas_company}}, Regional Office {{region_office}}, {{city}}.

Subject: APPLICATION FOR NEW SUI GAS METER CONNECTION ({{gas_category}})

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, owner/resident of {{address}} (Area: {{house_size}}), respectfully submit as follows:

1. That the main gas pipeline of {{gas_company}} is already laid in our street and neighboring houses have active connections (Neighbor Consumer No.: {{neighbor_consumer_no}}).
2. That the applicant urgently requires a new gas meter under the {{gas_category}} category.
3. That no previous gas meter or arrears exist against the said premises, and the applicant is ready to deposit the official Demand Notice and security fee.
4. Copies of CNIC, ownership document, neighbor's gas bill, and site sketch are enclosed herewith.

It is kindly requested that a site inspection be conducted and a Demand Notice for the new gas connection be issued at the earliest.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-util-03-utility-name-transfer',
    category_id: 'cat-utilities',
    title: 'Electricity / Gas Meter Name Transfer Application & Undertaking',
    title_ur: 'بجلی یا گیس میٹر نام تبدیلی کی درخواست و بیانِ حلفی',
    description: 'Application to change the consumer name on an electricity or gas bill after property purchase, gift, or inheritance.',
    description_ur: 'جائیداد خریداری، ہبہ یا وراثت کے بعد بجلی یا گیس بل پر صارف کا نام تبدیل کروانے کی درخواست اور ذمہ داری کا بیان۔',
    display_order: 3,
    fields: [
      F.select('utility_type', 'Utility Department', 'متعلقہ محکمہ', ['Electricity (WAPDA / LESCO / IESCO / MEPCO)', 'Sui Gas (SNGPL / SSGC)', 'WASA / Water Supply']),
      F.text('office_name', 'Sub-Division / Regional Office', 'دفتر / سب ڈویژن', 'e.g. SDO Sub-Division / SNGPL Regional Office', 'مثلاً: ایس ڈی او آفس / ریجنل آفس'),
      F.text('reference_no', 'Bill Reference / Consumer Number', 'بل ریفرنس / کنزیومر نمبر', 'e.g. 14-11223-4567890', 'مثلاً: 14-11223-4567890'),
      F.text('previous_owner_name', 'Existing Consumer Name on Bill', 'بل پر موجود سابقہ صارف کا نام', 'Previous owner name', 'سابقہ مالک کا نام'),
      F.select('transfer_basis', 'Basis of Ownership Transfer', 'ملکیت منتقلی کی بنیاد', ['Registered Sale Deed (Bai Nama)', 'Inheritance Mutation (Intiqal Wirasat)', 'Gift Deed (Hiba Nama)', 'Allotment / Society Transfer Letter']),
      F.applicantName('New Owner Full Name', 'نئے مالک کا مکمل نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب متعلقہ افسر / ایس ڈی او / ریجنل منیجر،
{{utility_type}}، {{office_name}}، {{city}}۔

عنوان: درخواست برائے تبدیلی نامِ صارف (Change of Name) — ریفرنس/کنزیومر نمبر: {{reference_no}}

جناب عالی!
نہایت ادب سے گزارش ہے کہ مکان/جائیداد واقع {{address}}، {{city}} پر نصب میٹر (ریفرنس/کنزیومر نمبر: {{reference_no}}) تاحال سابقہ مالک {{previous_owner_name}} کے نام درج ہے۔

1۔ یہ کہ اب مذکورہ جائیداد بذریعہ {{transfer_basis}} قانونی طور پر سائل {{applicant_name}} ولد/زوجہ {{father_name}} کے نام منتقل ہو چکی ہے۔
2۔ یہ کہ مذکورہ میٹر کے تمام موجودہ بلز ادا شدہ ہیں اور سائل اقرار کرتا ہے کہ اگر سابقہ یا موجودہ کسی بھی قسم کے قانونی بقایاجات سامنے آئیں تو سائل ادا کرنے کا ذمہ دار ہوگا۔
3۔ درخواست کے ہمراہ ملکیتی دستاویز ({{transfer_basis}}) کی کاپی، تازہ ادا شدہ بل کی کاپی اور سائل کے شناختی کارڈ کی کاپی لف ہے۔

لہٰذا استدعا ہے کہ محکمانہ ریکارڈ اور ماہانہ بل میں سابقہ نام {{previous_owner_name}} کی جگہ سائل کا نام {{applicant_name}} درج فرمایا جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض و اقرار کنندہ: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The SDO / Regional Manager / Billing Officer,
{{utility_type}}, {{office_name}}, {{city}}.

Subject: APPLICATION FOR CHANGE OF CONSUMER NAME — REF / CONSUMER NO.: {{reference_no}}

Respected Sir,
Respectfully submitted that the utility meter bearing Reference / Consumer No. {{reference_no}} installed at {{address}}, {{city}} currently stands in the name of the previous owner, {{previous_owner_name}}.

1. That the ownership of the said property has now been lawfully transferred to the applicant, {{applicant_name}} S/O, D/O, W/O {{father_name}}, through {{transfer_basis}}.
2. That all current utility bills have been duly paid, and the applicant undertakes full responsibility for any lawful arrears or charges pertaining to this connection.
3. Copies of the ownership proof ({{transfer_basis}}), latest paid bill, and applicant's CNIC are attached herewith.

It is therefore requested that the consumer name in official billing records be transferred from {{previous_owner_name}} to {{applicant_name}}.

Dated: {{date}}

Applicant / New Owner: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-util-04-load-extension-tariff',
    category_id: 'cat-utilities',
    title: 'Electricity Load Enhancement & Tariff Change Application (Three-Phase)',
    title_ur: 'بجلی لوڈ بڑھوانے اور ٹیرف تبدیلی (تھری فیز) کی درخواست',
    description: 'Application to SDO/XEN for sanctioned load extension, conversion from single-phase to three-phase meter, or domestic/commercial tariff update.',
    description_ur: 'سنگل فیز سے تھری فیز میٹر تبدیلی، منظور شدہ لوڈ بڑھوانے یا گھریلو/کمرشل ٹیرف تبدیلی کے لیے ایس ڈی او / ایکسین کے نام درخواست۔',
    display_order: 4,
    fields: [
      F.text('disco_name', 'Electricity Company & Sub-Division', 'بجلی کمپنی و سب ڈویژن', 'e.g. LESCO Cantt Sub-Division', 'مثلاً: لیسکو کینٹ سب ڈویژن'),
      F.text('reference_no', 'Bill Reference Number', 'بجلی بل ریفرنس نمبر', '14-digit reference number', '14 ہندسوں کا ریفرنس نمبر'),
      F.text('current_load', 'Current Sanctioned Load & Phase', 'موجودہ لوڈ اور فیز', 'e.g. 2 kW (Single Phase)', 'مثلاً: 2 کلو واٹ (سنگل فیز)'),
      F.text('requested_load', 'Requested New Load / Tariff', 'مطلوبہ نیا لوڈ / ٹیرف', 'e.g. 10 kW (Three Phase / Net-Metering Ready)', 'مثلاً: 10 کلو واٹ (تھری فیز)'),
      F.text('reason_text', 'Reason for Enhancement / Change', 'تبدیلی کی وجہ', 'e.g. Solar Net-Metering / Additional ACs / Commercial use', 'مثلاً: سولر نیٹ میٹرنگ / اضافی آلات / تجارتی استعمال'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ڈی او / ایکسین صاحب،
{{disco_name}}، {{city}}۔

عنوان: درخواست برائے اضافہ لوڈ / تبدیلی ٹیرف (ریفرنس نمبر: {{reference_no}})

جناب عالی!
گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}} کے نام احاطہ واقع {{address}} پر بجلی کنکشن ریفرنس نمبر {{reference_no}} نصب ہے جس کا موجودہ منظور شدہ لوڈ {{current_load}} ہے۔

1۔ یہ کہ {{reason_text}} کے پیشِ نظر سائل کو اپنے منظور شدہ لوڈ/ٹیرف میں تبدیلی کرتے ہوئے اسے {{requested_load}} کرانے کی ضرورت ہے۔
2۔ یہ کہ تمام سابقہ بجلی بلز باقاعدگی سے ادا کیے جا چکے ہیں اور کوئی بقایا واجب الادا نہیں۔
3۔ سائل محکمہ کی جانب سے جاری کردہ ڈیمانڈ نوٹس اور تکنیکی فیس جمع کرانے کا پابند ہے۔

لہٰذا استدعا ہے کہ ریفرنس نمبر {{reference_no}} کا لوڈ/ٹیرف {{current_load}} سے بڑھا کر {{requested_load}} کرنے کے احکامات اور ڈیمانڈ نوٹس جاری فرمائے جائیں۔

مورخہ: {{date}}

العارض: {{applicant_name}} | شناختی کارڈ: {{cnic}}
موبائل: {{mobile}} | پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The SDO / Executive Engineer (XEN),
{{disco_name}}, {{city}}.

Subject: APPLICATION FOR LOAD ENHANCEMENT / TARIFF CHANGE (REF NO.: {{reference_no}})

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, am the registered consumer of electricity connection Reference No. {{reference_no}} installed at {{address}}, {{city}}, currently having {{current_load}}.

1. That due to {{reason_text}}, I request an upgrade/change of my sanctioned load/tariff from {{current_load}} to {{requested_load}}.
2. That all electricity bills have been paid regularly and no arrears are pending.
3. I undertake to pay the official Demand Notice charges and complete all departmental formalities.

Kindly process this request and issue the necessary Demand Notice for upgrading the connection to {{requested_load}}.

Dated: {{date}}

Applicant: {{applicant_name}} | CNIC: {{cnic}}
Mobile: {{mobile}} | Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-util-05-faulty-meter-excess-bill',
    category_id: 'cat-utilities',
    title: 'Faulty Meter Replacement & Excess / Detection Bill Review Application',
    title_ur: 'خراب میٹر تبدیلی اور زائد / ڈیٹیکشن بل درستگی کی درخواست',
    description: 'Complaint & review application for fast/defective/burnt electricity or gas meter check (M&T lab) and correction of inflated or detection bill.',
    description_ur: 'خراب، جلے ہوئے یا تیز چلنے والے بجلی/گیس میٹر کی تبدیلی (M&T چیکنگ) اور غیر معمولی زائد یا ڈیٹیکشن بل کی درستگی کی درخواست۔',
    display_order: 5,
    fields: [
      F.text('utility_office', 'Utility Company & Office', 'کمپنی اور متعلقہ دفتر', 'e.g. LESCO / SNGPL Sub-Division', 'مثلاً: لیسکو / ایس این جی پی ایل سب ڈویژن'),
      F.text('reference_no', 'Reference / Consumer No.', 'ریفرنس / کنزیومر نمبر', '14-digit Ref / Account No.', 'ریفرنس یا اکاؤنٹ نمبر'),
      F.text('bill_month', 'Disputed Bill Month', 'متنازعہ بل کا مہینہ', 'e.g. August 2026', 'مثلاً: اگست 2026'),
      F.amount('billed_amount', 'Charged Bill Amount (PKR)', 'موجودہ بل کی رقم (روپے)'),
      F.text('average_units', 'Normal Monthly Average Bill / Units', 'معمول کا ماہانہ بل / یونٹس', 'e.g. 180 units / PKR 5,500', 'مثلاً: 180 یونٹس / 5,500 روپے'),
      F.textarea('defect_details', 'Meter Defect / Billing Error Details', 'میٹر خرابی یا زائد بل کی تفصیل', 'Explain burnt display, fast reading, wrong meter snap, or unjustified detection units', 'میٹر ڈسپلے خرابی، غلط ریڈنگ یا ناجائز ڈیٹیکشن یونٹس کی تفصیل لکھیں'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ڈی او / ریونیو آفیسر / انچارج شکایات،
{{utility_office}}، {{city}}۔

عنوان: درخواست برائے جانچ و تبدیلی خراب میٹر اور درستگی زائد بل ماہ {{bill_month}} (ریفرنس نمبر: {{reference_no}})

جناب عالی!
گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} ریفرنس/کنزیومر نمبر {{reference_no}} کا باقاعدہ بل ادا کرنے والا صارف ہے۔

1۔ یہ کہ سائل کا معمول کا ماہانہ خرچ/بل تقریباً {{average_units}} رہتا ہے، تاہم ماہ {{bill_month}} میں غیر معمولی طور پر مبلغ {{billed_amount}} روپے کا زائد بل موصول ہوا ہے۔
2۔ تفصیلِ شکایت: {{defect_details}}۔
3۔ یہ کہ سائل ایک شریف شہری ہے اور حقیقی استعمال شدہ یونٹس کا بل ادا کرنے کے لیے تیار ہے، مگر تکنیکی خرابی یا غلط ریڈنگ/ڈیٹیکشن کی بنیاد پر عائد کردہ زائد رقم ادا کرنے سے قاصر ہے۔

لہٰذا استدعا ہے کہ میٹر کی M&T / تکنیکی جانچ کروا کر خراب میٹر تبدیل کیا جائے، ماہ {{bill_month}} کے بل کا ریکارڈ کے مطابق ازسرِنو جائزہ لے کر درست بل جاری کیا جائے اور تصفیہ تک کنکشن منقطع نہ کیا جائے۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The SDO / Revenue Officer / Complaint Cell,
{{utility_office}}, {{city}}.

Subject: APPLICATION FOR DEFECTIVE METER CHECK/REPLACEMENT & REVISION OF EXCESS BILL FOR {{bill_month}} (REF NO.: {{reference_no}})

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, am a regular bill-paying consumer under Reference / Consumer No. {{reference_no}} at {{address}}, {{city}}.

1. That my normal monthly consumption/bill averages around {{average_units}}, whereas for the billing month of {{bill_month}}, an excessive bill of PKR {{billed_amount}} has been issued.
2. Details of issue: {{defect_details}}.
3. That I am fully willing to pay for actual consumed units, but the inflated/erroneous amount due to meter fault or wrong reading is unjust and beyond my actual usage.

It is respectfully requested that the meter be tested/replaced through M&T, the bill for {{bill_month}} be rectified in accordance with actual history, and disconnection be stayed pending review.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-util-06-bill-installment-reconnection',
    category_id: 'cat-utilities',
    title: 'Utility Bill Installments & Meter Reconnection Application',
    title_ur: 'بجلی / گیس بل اقساط اور منقطع میٹر بحالی کی درخواست',
    description: 'Application to SDO/RO for splitting a heavy utility bill into monthly installments and restoring a disconnected electricity or gas meter.',
    description_ur: 'بھاری بجلی یا گیس بل کی آسان ماہانہ اقساط کروانے اور منقطع شدہ میٹر کی فوری بحالی کے لیے درخواست۔',
    display_order: 6,
    fields: [
      F.text('utility_office', 'Electricity / Gas Office', 'بجلی / گیس دفتر کا نام', 'e.g. LESCO / SNGPL Revenue Office', 'مثلاً: لیسکو / سوئی گیس ریونیو آفس'),
      F.text('reference_no', 'Reference / Consumer No.', 'ریفرنس / کنزیومر نمبر', 'Bill reference number', 'بل ریفرنس نمبر'),
      F.amount('total_bill_amount', 'Total Pending Bill Amount (PKR)', 'کل واجب الادا بل رقم (روپے)'),
      F.text('installments_requested', 'Number of Installments Requested', 'مطلوبہ اقساط کی تعداد', 'e.g. 3 Monthly Installments', 'مثلاً: 3 ماہانہ اقساط'),
      F.select('meter_status', 'Current Connection Status', 'میٹر کی موجودہ صورتحال', ['Active (Due Date Approaching)', 'Temporarily Disconnected (RCO Needed)']),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ڈی او / ریونیو آفیسر صاحب،
{{utility_office}}، {{city}}۔

عنوان: درخواست برائے منظوری اقساط بل و بحالی میٹر (ریفرنس نمبر: {{reference_no}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، رہائشی {{address}}، ریفرنس/کنزیومر نمبر {{reference_no}} کا صارف ہے۔

1۔ یہ کہ موجودہ بل کی کل رقم مبلغ {{total_bill_amount}} روپے ہے جو گھریلو و مالی مشکلات کے باعث سائل یکمشت ادا کرنے سے قاصر ہے۔
2۔ میٹر کی موجودہ کیفیت: {{meter_status}}۔
3۔ سائل یقین دہانی کراتا ہے کہ پہلی قسط فوری طور پر جمع کرا دی جائے گی اور بقیہ {{installments_requested}} بمعہ آئندہ ماہانہ بلز مقررہ تاریخوں پر باقاعدگی سے ادا کیے جائیں گے۔

لہٰذا استدعا ہے کہ مبلغ {{total_bill_amount}} روپے کی {{installments_requested}} منظور فرمائی جائیں اور پہلی قسط کی ادائیگی پر ری کنکشن آرڈر (RCO) / میٹر بحالی کے احکامات صادر فرمائے جائیں۔

مورخہ: {{date}}

العارض: {{applicant_name}} | شناختی کارڈ: {{cnic}}
موبائل: {{mobile}} | پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The SDO / Revenue Officer,
{{utility_office}}, {{city}}.

Subject: APPLICATION FOR BILL INSTALLMENTS & METER RECONNECTION (REF NO.: {{reference_no}})

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, consumer under Reference / Consumer No. {{reference_no}} at {{address}}, {{city}}, respectfully submit:

1. That the total payable bill amount stands at PKR {{total_bill_amount}}, which I am unable to deposit in a single lump sum due to temporary financial constraints.
2. Current connection status: {{meter_status}}.
3. I assure your good office that I shall pay the first installment immediately and deposit the remaining {{installments_requested}} along with future monthly bills on time.

Kindly grant {{installments_requested}} for the pending amount of PKR {{total_bill_amount}} and issue reconnection orders (if disconnected) upon payment of the first installment.

Dated: {{date}}

Applicant: {{applicant_name}} | CNIC: {{cnic}}
Mobile: {{mobile}} | Address: {{address}}, {{city}}
Signature: ________________________`,
  },

  // =========================================================================
  // CATEGORY 14: POLICE, LOST REPORTS & FIA CYBERCRIME (cat-police-fia)
  // =========================================================================
  {
    id: 'tpl-pol-01-lost-cnic-passport-report',
    category_id: 'cat-police-fia',
    title: 'Lost CNIC / Passport / Official Document Police Report (Rapat)',
    title_ur: 'شناختی کارڈ، پاسپورٹ یا اہم دستاویز کی گمشدگی رپٹ درخواست',
    description: 'Formal application to SHO / Police Khidmat Markaz for recording a Lost Article Report (Rapat Roznamcha) for CNIC, Passport, License, or Registry papers.',
    description_ur: 'تھانہ یا پولیس خدمت مرکز میں شناختی کارڈ، پاسپورٹ، ڈرائیونگ لائسنس، گاڑی کی کاپی یا تعلیمی اسناد کی گمشدگی رپٹ درج کروانے کی درخواست۔',
    display_order: 1,
    fields: [
      F.text('police_station', 'Police Station / Khidmat Markaz', 'تھانہ / پولیس خدمت مرکز', 'e.g. PS Civil Lines / Police Khidmat Markaz', 'مثلاً: تھانہ سول لائنز / پولیس خدمت مرکز'),
      F.select('lost_item_type', 'Lost Document / Item Type', 'گمشدہ دستاویز کی قسم', ['CNIC / Smart Card', 'Pakistani Passport', 'Driving License', 'Vehicle Registration Book / Smart Card', 'Educational Certificates / Degrees', 'Property File / Registry Papers', 'ATM / Bank Cheque Book']),
      F.text('document_number', 'Document / Serial Number', 'دستاویز / سیریل نمبر', 'e.g. CNIC / Passport / Reg No.', 'مثلاً: شناختی کارڈ / پاسپورٹ / رجسٹریشن نمبر'),
      F.text('loss_date', 'Date & Approximate Time of Loss', 'گمشدگی کی تاریخ و وقت', 'e.g. 10-12-2026 around 2:00 PM', 'مثلاً: 10-12-2026 بوقت دوپہر 2 بجے'),
      F.text('loss_location', 'Place / Route Where Lost', 'جائے گمشدگی / راستہ', 'e.g. Main Bazar to Bus Stop', 'مثلاً: مین بازار سے بس اسٹاپ جاتے ہوئے'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ایچ او / انچارج پولیس خدمت مرکز،
{{police_station}}، ضلع {{city}}۔

عنوان: درخواست برائے اندراج رپٹ گمشدگی ({{lost_item_type}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}} کا رہائشی ہے۔

1۔ یہ کہ مورخہ {{loss_date}} کو بمقام {{loss_location}} سائل کا {{lost_item_type}} (نمبر: {{document_number}}) کہیں گر کر گم ہو گیا ہے۔
2۔ یہ کہ سائل نے متعلقہ جگہ اور گردونواح میں بھرپور تلاش کی ہے مگر مذکورہ دستاویز تاحال دستیاب نہیں ہو سکی۔
3۔ یہ کہ سائل کو کسی شخص پر شبہ نہیں ہے؛ تاہم اندیشہ ہے کہ مذکورہ گمشدہ دستاویز کا کوئی ناجائز استعمال نہ کرے، نیز نئی/ڈوپلیکیٹ دستاویز کے اجراء کے لیے پولیس رپٹ درکار ہے۔

لہٰذا استدعا ہے کہ روزنامچہ تھانہ / پولیس خدمت مرکز میں گمشدگی کی رپٹ درج فرما کر مصدقہ نقل (کاپی) عطا فرمائی جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Station House Officer (SHO) / In-Charge Police Khidmat Markaz,
{{police_station}}, District {{city}}.

Subject: APPLICATION FOR RECORDING LOST DOCUMENT REPORT ({{lost_item_type}})

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, respectfully submit as under:

1. That on {{loss_date}}, while traveling/present at {{loss_location}}, my {{lost_item_type}} bearing Number {{document_number}} accidentally fell and was lost.
2. That despite diligent search at and around the said location, the lost document could not be traced.
3. That I hold no suspicion against any individual; however, this report is required to prevent any possible misuse and to obtain a duplicate/re-issued document from the concerned department.

It is therefore requested that a Lost Report (Rapat Roznamcha) may kindly be entered and a certified copy be issued to me.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-pol-02-lost-mobile-imei-report',
    category_id: 'cat-police-fia',
    title: 'Lost / Snatched Mobile Phone & IMEI Blocking Police Report',
    title_ur: 'موبائل فون گمشدگی / چھیننے کی رپٹ اور IMEI بلاک درخواست',
    description: 'Police report application with Mobile Make/Model, IMEI 1 & 2, SIM numbers, and CPLC/PTA blocking particulars.',
    description_ur: 'گمشدہ یا چھینے گئے موبائل فون کے ماڈل، IMEI نمبرز اور سم کی تفصیلات کے ساتھ تھانہ میں رپٹ اور PTA/CPLC بلاکنگ درخواست۔',
    display_order: 2,
    fields: [
      F.text('police_station', 'Police Station', 'متعلقہ تھانہ', 'e.g. PS Saddar', 'مثلاً: تھانہ صدر'),
      F.select('incident_type', 'Incident Nature', 'واقعہ کی نوعیت', ['Lost / Misplaced', 'Snatched / Stolen']),
      F.text('mobile_model', 'Mobile Brand, Model & Color', 'موبائل برانڈ، ماڈل و رنگ', 'e.g. Samsung Galaxy A55 (Navy Blue)', 'مثلاً: سام سنگ A55 (نیلا رنگ)'),
      F.text('imei_1', 'IMEI Number 1 (15 digits)', 'IMEI نمبر 1 (15 ہندسے)', 'e.g. 354829104829104', '15 ہندسوں کا IMEI نمبر'),
      F.text('imei_2', 'IMEI Number 2 (if Dual SIM)', 'IMEI نمبر 2 (اگر ڈوئل سم ہو)', 'Optional', 'اختیاری', false),
      F.text('sim_numbers', 'Active SIM Number(s) Inside Phone', 'موبائل میں موجود سم نمبر', 'e.g. 0300-1234567 (Jazz)', 'مثلاً: 0300-1234567 (جاز)'),
      F.text('incident_datetime_place', 'Date, Time & Place of Incident', 'واقعہ کی تاریخ، وقت و مقام', 'e.g. 10-12-2026 at 6:30 PM near Main Market', 'مثلاً: 10-12-2026 شام 6:30 بجے مین مارکیٹ'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile('Alternate Contact Number', 'متبادل رابطہ نمبر'),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ایچ او صاحب،
تھانہ {{police_station}}، ضلع {{city}}۔

عنوان: درخواست برائے اندراج رپٹ {{incident_type}} موبائل فون و بلاکنگ IMEI

جناب عالی!
گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}} کا رہائشی ہے۔

1۔ یہ کہ مورخہ و مقام {{incident_datetime_place}} سائل کا ذاتی موبائل فون ({{mobile_model}}) واقعہ {{incident_type}} کے تحت سائل سے محروم/گم ہو گیا ہے۔
2۔ موبائل فون کی مکمل تفصیلات درج ذیل ہیں:
   - موبائل ماڈل و رنگ: {{mobile_model}}
   - IMEI نمبر 1: {{imei_1}}
   - IMEI نمبر 2: {{imei_2}}
   - موبائل میں موجود سم نمبر: {{sim_numbers}}
3۔ سائل کو شدید اندیشہ ہے کہ مذکورہ موبائل فون یا سم کا کوئی نامعلوم شخص غیر قانونی مقاصد کے لیے استعمال کر سکتا ہے۔ موبائل ڈبے اور شناختی کارڈ کی کاپی لف ہے۔

لہٰذا استدعا ہے کہ تھانہ کے روزنامچہ میں رپٹ درج کر کے مصدقہ کاپی فراہم کی جائے اور موبائل ٹریسنگ / IMEI بلاکنگ (PTA/DIRBS) کی کارروائی عمل میں لائی جائے۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ: {{cnic}} | متبادل موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Station House Officer (SHO),
Police Station {{police_station}}, District {{city}}.

Subject: APPLICATION FOR POLICE REPORT REGARDING {{incident_type}} MOBILE PHONE & IMEI BLOCKING

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, respectfully state:

1. That on/at {{incident_datetime_place}}, my personal mobile phone was {{incident_type}}.
2. Complete particulars of the mobile handset are as follows:
   - Brand, Model & Color: {{mobile_model}}
   - IMEI Number 1: {{imei_1}}
   - IMEI Number 2: {{imei_2}}
   - SIM Number(s) inside handset: {{sim_numbers}}
3. That I apprehend possible illegal misuse of the handset or SIM and require an official police report for SIM replacement, tracking, and PTA/DIRBS IMEI blocking. Copy of box/receipt and CNIC are attached.

It is kindly requested that a formal report be recorded in the station daily diary and a certified copy be provided to me.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Alternate Contact: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-pol-03-tenant-police-verification',
    category_id: 'cat-police-fia',
    title: 'Tenant / Domestic Employee Police Verification Form & Information',
    title_ur: 'کرایہ دار اور ملازم پولیس ویریفکیشن و اندراج فارم',
    description: 'Statutory tenant/employee registration form for Police Station submission under the Information of Temporary Residents Act.',
    description_ur: 'عارضی رہائشیوں کے اندراج کے قانون کے تحت کرایہ دار یا گھریلو ملازم کے کوائف تھانہ میں جمع کرانے کا مکمل ویریفکیشن فارم۔',
    display_order: 3,
    fields: [
      F.text('police_station', 'Concerned Police Station', 'متعلقہ تھانہ', 'e.g. PS Gulberg', 'مثلاً: تھانہ گلبرگ'),
      F.select('person_role', 'Registration Category', 'اندراج کی نوعیت', ['Residential Tenant', 'Commercial Shop/Office Tenant', 'Domestic / Office Employee']),
      F.applicantName('Landlord / Employer Full Name', 'مالک مکان / آجر کا مکمل نام'),
      F.fatherName('Landlord / Employer Father Name', 'مالک مکان کی ولدیت'),
      F.cnic('Landlord / Employer CNIC', 'مالک مکان کا شناختی کارڈ'),
      F.mobile('Landlord / Employer Mobile', 'مالک مکان کا موبائل نمبر'),
      F.address('Rented / Workplace Property Address', 'کرایہ شدہ مکان / دکان کا پتہ'),
      F.party2Name('Tenant / Employee Full Name', 'کرایہ دار / ملازم کا مکمل نام'),
      F.party2Father('Tenant / Employee Father Name', 'کرایہ دار / ملازم کی ولدیت'),
      F.party2Cnic('Tenant / Employee CNIC', 'کرایہ دار / ملازم کا شناختی کارڈ'),
      F.party2Mobile('Tenant / Employee Mobile', 'کرایہ دار / ملازم کا موبائل'),
      F.party2Address('Tenant / Employee Permanent Home Address', 'کرایہ دار / ملازم کا مستقل آبائی پتہ'),
      F.text('occupation_family', 'Occupation & Family Members Count', 'پیشہ اور اہلِ خانہ کی تعداد', 'e.g. Private Job, 4 family members', 'مثلاً: پرائیویٹ ملازمت، کل 4 افراد'),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ایچ او صاحب،
تھانہ {{police_station}}، ضلع {{city}}۔

عنوان: اطلاع و پولیس ویریفکیشن فارم برائے اندراج {{person_role}} (زیرِ قانون عارضی رہائشی اندراج)

جناب عالی!
قانونی تقاضوں کی تعمیل میں سائل/مالک مکان درج ذیل کرایہ دار/ملازم کے مکمل کوائف تھانہ کے ریکارڈ اور پولیس تصدیق کے لیے پیش کر رہا ہے:

1۔ مالک مکان / آجر کے کوائف:
   - نام: {{applicant_name}} ولد/زوجہ {{father_name}}
   - شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
   - کرایہ شدہ مکان/احاطہ کا پتہ: {{address}}، {{city}}

2۔ کرایہ دار / ملازم کے کوائف ({{person_role}}):
   - مکمل نام: {{party2_name}} ولد/زوجہ {{party2_father}}
   - شناختی کارڈ نمبر: {{party2_cnic}} | موبائل: {{party2_mobile}}
   - مستقل آبائی پتہ: {{party2_address}}
   - پیشہ و اہلِ خانہ تفصیل: {{occupation_family}}

3۔ ہمراہ منسلک دستاویزات: مالک و کرایہ دار/ملازم کے شناختی کارڈ کی کاپیاں، پاسپورٹ سائز تصویر اور کرایہ نامہ کی کاپی۔
4۔ دونوں فریقین تصدیق کرتے ہیں کہ درج بالا کوائف بالکل درست ہیں اور جائیداد کسی غیر قانونی سرگرمی کے لیے استعمال نہیں کی جائے گی۔

مورخہ: {{date}}

دستخط مالک مکان / آجر: ___________________   دستخط کرایہ دار / ملازم: ___________________`,
    body_en: `To,
The Station House Officer (SHO),
Police Station {{police_station}}, District {{city}}.

Subject: TENANT / EMPLOYEE INFORMATION & POLICE VERIFICATION FORM ({{person_role}})

Respected Sir,
In compliance with the Information of Temporary Residents Act, the undersigned landlord/employer submits complete particulars of the {{person_role}} for police record and security verification:

1. Landlord / Employer Particulars:
   - Full Name: {{applicant_name}} S/O, D/O, W/O {{father_name}}
   - CNIC No.: {{cnic}} | Mobile: {{mobile}}
   - Rented / Workplace Address: {{address}}, {{city}}

2. Tenant / Employee Particulars ({{person_role}}):
   - Full Name: {{party2_name}} S/O, D/O, W/O {{party2_father}}
   - CNIC No.: {{party2_cnic}} | Mobile: {{party2_mobile}}
   - Permanent Home Address: {{party2_address}}
   - Occupation & Dependents: {{occupation_family}}

3. Enclosures: Copies of CNICs of both parties, passport-size photograph, and copy of Tenancy Agreement (where applicable).
4. Both parties verify that the particulars given above are true and accurate and the premises shall not be used for any unlawful activity.

Dated: {{date}}

Landlord / Employer Signature: ___________________   Tenant / Employee Signature: ___________________`,
  },
  {
    id: 'tpl-pol-04-fir-registration-application',
    category_id: 'cat-police-fia',
    title: 'Application to SHO for Registration of FIR / Criminal Complaint',
    title_ur: 'اندراجِ مقدمہ (FIR) و قانونی کارروائی کی درخواست بخدمت ایس ایچ او',
    description: 'Structured criminal complaint under Section 154 CrPC addressed to the Station House Officer for registration of FIR and legal protection.',
    description_ur: 'ضابطہ فوجداری دفعہ 154 کے تحت تھانہ میں اندراجِ مقدمہ (FIR) اور قانونی کارروائی کے لیے ایس ایچ او کے نام جامع درخواست۔',
    display_order: 4,
    fields: [
      F.text('police_station', 'Police Station', 'متعلقہ تھانہ', 'e.g. PS Model Town', 'مثلاً: تھانہ ماڈل ٹاؤن'),
      F.text('offence_subject', 'Nature of Offence / Complaint', 'جرم / شکایت کی نوعیت', 'e.g. Theft / Cheating / Dishonored Cheque / Trespass / Threat', 'مثلاً: چوری / دھوکہ دہی / بوگس چیک / قبضہ / دھمکیاں'),
      F.text('accused_details', 'Accused Person(s) Name, Father Name & Address', 'ملزم / ملزمان کا نام، ولدیت و پتہ', 'Known accused details or Unknown persons', 'نامزد ملزمان کے کوائف یا نامعلوم افراد'),
      F.text('occurrence_datetime_place', 'Date, Time & Place of Occurrence', 'جائے وقوعہ، تاریخ اور وقت', 'e.g. 09-12-2026 at 4:00 PM at Shop #4', 'مثلاً: 09-12-2026 بوقت 4 بجے بمقام دکان نمبر 4'),
      F.textarea('incident_narrative', 'Complete Facts of Incident', 'واقعہ کی مکمل اور درست تفصیل', 'Chronological facts, witnesses, and financial or physical loss', 'واقعہ کی مکمل تفصیل، نقصان اور گواہان کا ذکر لکھیں'),
      F.text('witnesses_names', 'Eye Witnesses (if any)', 'عینی گواہان (اگر ہوں)', 'Names of witnesses', 'گواہان کے نام', false),
      F.applicantName('Complainant Full Name', 'سائل / مستغیث کا مکمل نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ایچ او صاحب،
تھانہ {{police_station}}، ضلع {{city}}۔

عنوان: درخواست برائے اندراج مقدمہ (FIR) و قانونی کارروائی بابت {{offence_subject}}

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}} کا پرامن شہری ہے۔

1۔ ملزم / ملزمان: {{accused_details}}۔
2۔ تاریخ، وقت و جائے وقوعہ: {{occurrence_datetime_place}}۔
3۔ تفصیلِ واقعہ:
{{incident_narrative}}

4۔ عینی گواہان / شواہد: {{witnesses_names}}۔
5۔ یہ کہ ملزم/ملزمان کا مذکورہ اقدام صریحاً قابلِ دست اندازی پولیس جرم ہے جس سے سائل کو شدید جانی/مالی نقصان اور ذہنی اذیت پہنچی ہے۔

لہٰذا استدعا ہے کہ ملزم/ملزمان کے خلاف حسبِ ضابطہ مقدمہ (FIR) درج فرما کر سخت قانونی کارروائی عمل میں لائی جائے اور سائل کو تحفظ و انصاف فراہم کیا جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض / مستغیث: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط / نشان انگوٹھا: ________________________`,
    body_en: `To,
The Station House Officer (SHO),
Police Station {{police_station}}, District {{city}}.

Subject: APPLICATION UNDER SECTION 154 Cr.P.C. FOR REGISTRATION OF FIR REGARDING {{offence_subject}}

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, respectfully submit as under:

1. Accused Person(s): {{accused_details}}.
2. Date, Time & Place of Occurrence: {{occurrence_datetime_place}}.
3. Statement of Facts:
{{incident_narrative}}

4. Witnesses / Evidence: {{witnesses_names}}.
5. That the above acts constitute a cognizable offence causing serious loss/injury to the complainant and require immediate legal action.

It is therefore respectfully prayed that an FIR may kindly be registered against the accused person(s) strictly in accordance with law and justice/protection be provided to the applicant.

Dated: {{date}}

Complainant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature / Thumb Impression: ________________________`,
  },
  {
    id: 'tpl-pol-05-investigation-transfer-dpo',
    category_id: 'cat-police-fia',
    title: 'Application to DPO / SP Investigation for Fair Inquiry or Change of Investigation',
    title_ur: 'شفاف تفتیش یا تبدیلی تفتیش کی درخواست بخدمت ڈی پی او / ایس پی انویسٹی گیشن',
    description: 'Formal application to District Police Officer (DPO) or SP Investigation seeking fair merit-based investigation or transfer of FIR inquiry.',
    description_ur: 'مقدمہ کی غیر جانبدارانہ، میرٹ پر تفتیش یا تفتیشی افسر کی تبدیلی کے لیے ڈی پی او / ایس پی انویسٹی گیشن کے نام درخواست۔',
    display_order: 5,
    fields: [
      F.select('officer_title', 'Addressed To', 'بخدمت افسر', ['District Police Officer (DPO)', 'SP Investigation', 'DIG Operations / Investigation', 'Regional Police Officer (RPO)']),
      F.text('fir_number_details', 'FIR No., Date, Offence & Police Station', 'مقدمہ نمبر، تاریخ، جرم و تھانہ', 'e.g. FIR No. 412/2026 dated 01-12-2026 u/s 489-F PPC, PS Saddar', 'مثلاً: مقدمہ نمبر 412/2026 بجرم 489-F تھانہ صدر'),
      F.text('current_io_name', 'Current Investigation Officer (IO)', 'موجودہ تفتیشی افسر کا نام', 'e.g. ASI / SI Name', 'مثلاً: اے ایس آئی / سب انسپکٹر کا نام'),
      F.textarea('grievance_grounds', 'Reasons for Seeking Fair Inquiry / Transfer', 'تبدیلی تفتیش یا غیر جانبدار انکوائری کی وجوہات', 'State evidence ignored, bias, delay, or need for senior officer supervision', 'شواہد نظرانداز ہونے، تاخیر یا غیر جانبداری کے خدشات تحریر کریں'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{officer_title}} صاحب،
ضلع / ریجن {{city}}۔

عنوان: درخواست برائے شفاف و غیر جانبدارانہ تفتیش / تبدیلی تفتیش ({{fir_number_details}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، مقدمہ {{fir_number_details}} میں فریق/متاثرہ ہے۔

1۔ یہ کہ مذکورہ مقدمہ کی تفتیش اس وقت {{current_io_name}} کے سپرد ہے، تاہم سائل کو تفتیش کے شفاف اور میرٹ پر ہونے کے حوالے سے شدید تحفظات لاحق ہیں۔
2۔ وجوہات و حقائق:
{{grievance_grounds}}
3۔ یہ کہ سائل کے پاس ٹھوس دستاویزی و زبانی شواہد موجود ہیں جنہیں ریکارڈ کا حصہ بنانا انصاف کے تقاضوں کے لیے ناگزیر ہے۔

لہٰذا استدعا ہے کہ مقدمہ ہذا کی تفتیش کسی ایماندار، سینئر اور غیر جانبدار افسر کے سپرد فرمائی جائے تاکہ میرٹ پر حقائق سامنے آ سکیں اور سائل کو انصاف مل سکے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The {{officer_title}},
District / Region {{city}}.

Subject: APPLICATION FOR FAIR MERIT-BASED INQUIRY / CHANGE OF INVESTIGATION ({{fir_number_details}})

Respected Sir,
Respectfully submitted that the applicant, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, is an aggrieved party in {{fir_number_details}}.

1. That the investigation is presently entrusted to {{current_io_name}}, and the applicant has serious apprehensions regarding fair, impartial, and timely disposal of the matter.
2. Grounds & Facts:
{{grievance_grounds}}
3. That the applicant possesses material documentary and oral evidence which needs to be examined fairly in the interest of justice.

It is therefore respectfully prayed that the investigation of the above-mentioned FIR may kindly be entrusted to an impartial senior officer so that true facts come on record strictly on merit.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-pol-06-fia-cybercrime-complaint',
    category_id: 'cat-police-fia',
    title: 'FIA Cybercrime Wing (NR3C) Complaint — Online Fraud / Harassment / Hacking',
    title_ur: 'ایف آئی اے (FIA) سائبر کرائم شکایت — آن لائن فراڈ، ہراسانی یا اکاؤنٹ ہیکنگ',
    description: 'Complaint under PECA 2016 addressed to Deputy Director FIA Cybercrime Circle for online financial fraud, fake social media profile, WhatsApp hacking, or cyber harassment.',
    description_ur: 'پیکا ایکٹ 2016 کے تحت آن لائن بینک/ایزی پیسہ فراڈ، جعلی سوشل میڈیا اکاؤنٹ، واٹس ایپ ہیکنگ یا سائبر ہراسانی کے خلاف ڈپٹی ڈائریکٹر FIA سائبر کرائم کے نام شکایت۔',
    display_order: 6,
    fields: [
      F.text('fia_circle', 'FIA Cybercrime Circle / Station', 'FIA سائبر کرائم سرکل / آفس', 'e.g. Lahore / Rawalpindi / Karachi / Multan Circle', 'مثلاً: لاہور / راولپنڈی / کراچی سرکل'),
      F.select('cyber_offence', 'Type of Cyber Offence (PECA 2016)', 'سائبر جرم کی نوعیت', ['Online Financial / Bank / JazzCash / Easypaisa Fraud', 'Fake Social Media Account / Defamation', 'WhatsApp / Facebook / Email Account Hacking', 'Online Blackmail / Cyber Harassment', 'Unauthorized Use of Personal Photos / Data']),
      F.text('suspect_identifiers', 'Suspect Phone, Account, URL or Profile ID', 'ملزم کا فون نمبر، اکاؤنٹ نمبر یا سوشل میڈیا لنک', 'Phone / Bank / Wallet / Profile URL', 'ملزم کا نمبر، بینک/والٹ اکاؤنٹ یا پروفائل لنک'),
      F.amount('financial_loss', 'Financial Loss Amount in PKR (0 if N/A)', 'مالی نقصان کی رقم (اگر نہ ہو تو 0 لکھیں)', false),
      F.textarea('cyber_incident_details', 'Detailed Description & Digital Evidence Attached', 'واقعہ کی مکمل تفصیل اور منسلک اسکرین شاٹس / ثبوت', 'Describe dates, transactions, messages, and attached screenshots', 'تاریخ، ٹرانزیکشن، پیغامات اور اسکرین شاٹس کی تفصیل لکھیں'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ڈپٹی ڈائریکٹر صاحب،
ایف آئی اے (FIA) سائبر کرائم رپورٹنگ سینٹر (NR3C)، سرکل {{fia_circle}}۔

عنوان: شکایت زیرِ قانون پیکا ایکٹ (PECA 2016) برائے {{cyber_offence}}

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}}، درج ذیل سائبر جرم کا متاثرہ ہے۔

1۔ جرم کی نوعیت: {{cyber_offence}}۔
2۔ ملوث فون نمبر / اکاؤنٹ / لنک / آئی ڈی: {{suspect_identifiers}}۔
3۔ مالی نقصان (اگر کوئی ہے): مبلغ {{financial_loss}} روپے۔
4۔ واقعہ کی مکمل تفصیل و ڈیجیٹل شواہد:
{{cyber_incident_details}}

5۔ شکایت کے ہمراہ شناختی کارڈ کی کاپی، متعلقہ اسکرین شاٹس، ٹرانزیکشن رسیدیں اور کال/چیٹ ریکارڈ بطور ثبوت لف ہیں۔ سائل تصدیق کرتا ہے کہ بیان کردہ حقائق درست ہیں۔

لہٰذا استدعا ہے کہ پیکا ایکٹ 2016 کے تحت فوری انکوائری، ملوث اکاؤنٹ/نمبر کی ٹریسنگ و بلاکنگ اور ملزم/ملزمان کے خلاف سخت قانونی کارروائی عمل میں لائی جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

شکایت کنندہ: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Deputy Director,
FIA Cybercrime Reporting Centre (NR3C), {{fia_circle}} Circle.

Subject: COMPLAINT UNDER PECA 2016 REGARDING {{cyber_offence}}

Respected Sir,
I, {{applicant_name}} S/O, D/O, W/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, respectfully lodge this complaint as a victim of cybercrime:

1. Category of Offence: {{cyber_offence}}.
2. Suspect Identifiers (Phone / Wallet / Bank Account / Profile URL): {{suspect_identifiers}}.
3. Financial Loss (if any): PKR {{financial_loss}}.
4. Detailed Facts & Digital Evidence:
{{cyber_incident_details}}

5. Copies of my CNIC, screenshots, transaction receipts, and relevant chat/call logs are enclosed as documentary proof. I verify that the facts stated herein are true to the best of my knowledge.

It is therefore requested that immediate inquiry be initiated under the Prevention of Electronic Crimes Act (PECA) 2016 to trace the culprit(s), block/freeze offending accounts, and initiate strict legal proceedings.

Dated: {{date}}

Complainant: {{applicant_name}} S/O, D/O, W/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },

  // =========================================================================
  // CATEGORY 15: NIKAH, TALAQ, KHULA & FAMILY AFFAIRS (cat-family-uc)
  // =========================================================================
  {
    id: 'tpl-fam-01-talaq-nama-uc-notice',
    category_id: 'cat-family-uc',
    title: 'Written Talaq Nama & Notice to Chairman Union Council (Section 7 MFLO)',
    title_ur: 'طلاق نامہ و قانونی نوٹس بخدمت چیئرمین یونین کونسل (دفعہ 7 مسلم فیملی لاز)',
    description: 'Formal written Talaq Deed with statutory Notice under Section 7 of the Muslim Family Laws Ordinance, 1961 to Chairman Union Council and Wife.',
    description_ur: 'مسلم فیملی لاز آرڈیننس 1961 کی دفعہ 7 کے تحت تحریری طلاق نامہ اور چیئرمین یونین کونسل و بیوی کے نام لازمی قانونی نوٹس۔',
    display_order: 1,
    fields: [
      F.applicantName('Husband (Executant) Full Name', 'شوہر (طلاق دہندہ) کا مکمل نام'),
      F.fatherName('Husband Father Name', 'شوہر کی ولدیت'),
      F.cnic('Husband CNIC', 'شوہر کا شناختی کارڈ نمبر'),
      F.mobile('Husband Mobile', 'شوہر کا موبائل نمبر'),
      F.address('Husband Complete Address', 'شوہر کا مکمل پتہ'),
      F.party2Name('Wife Full Name', 'بیوی کا مکمل نام'),
      F.party2Father('Wife Father Name', 'بیوی کی ولدیت'),
      F.party2Cnic('Wife CNIC', 'بیوی کا شناختی کارڈ نمبر'),
      F.party2Address('Wife Complete Address (for Notice Service)', 'بیوی کا مکمل پتہ (برائے تعمیل نوٹس)'),
      F.text('nikah_date_place', 'Nikah Date & Union Council / Place', 'تاریخِ نکاح اور مقام / یونین کونسل', 'e.g. 12-03-2020 at Lahore', 'مثلاً: 12-03-2020 بمقام لاہور'),
      F.text('union_council_name', 'Concerned Union Council / Arbitration Council', 'متعلقہ یونین کونسل / مصالحتی کونسل', 'e.g. UC-45, Tehsil City', 'مثلاً: یونین کونسل 45، تحصیل سٹی'),
      F.text('dower_children_note', 'Haq Mehr Status & Children Details', 'حق مہر کی ادائیگی و بچوں کی تفصیل', 'e.g. Haq Mehr paid / No issue or 1 child', 'مثلاً: حق مہر ادا شدہ / کوئی اولاد نہیں یا بچوں کی تفصیل'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

تحریری طلاق نامہ و نوٹس زیرِ دفعہ 7 مسلم فیملی لاز آرڈیننس 1961
بخدمت: چیئرمین یونین کونسل / مصالحتی کونسل {{union_council_name}}، {{city}}
و بنام: مسماۃ {{party2_name}} بنت {{party2_father}}، ساکن {{party2_address}}

منکہ {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}}، اپنے پورے ہوش و حواس، آزاد مرضی اور بغیر کسی جبر و اکراہ کے تحریر کرتا ہوں:

1۔ یہ کہ میری شادی/نکاح مسماۃ {{party2_name}} بنت {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} کے ساتھ بمطابق شرعِ محمدی ﷺ مورخہ/مقام {{nikah_date_place}} کو انجام پائی تھی۔
2۔ حق مہر و اولاد کی تفصیل: {{dower_children_note}}۔
3۔ یہ کہ فریقین کے مابین شدید ناچاقی و ذہنی ہم آہنگی نہ ہونے کے باعث حدود اللہ کے اندر رہتے ہوئے بطور میاں بیوی مزید آباد رہنا ناممکن ہو گیا ہے اور مصالحت کی تمام کوششیں ناکام ہو چکی ہیں۔
4۔ لہٰذا میں {{applicant_name}} آج مورخہ {{date}} کو دو گواہان کی موجودگی میں اپنی منکوحہ مسماۃ {{party2_name}} بنت {{party2_father}} کو بذریعہ تحریر طلاق دیتا ہوں (طلاق دیتا ہوں، طلاق دیتا ہوں)۔
5۔ یہ کہ مسلم فیملی لاز آرڈیننس 1961 کی دفعہ 7 کے تحت اس تحریری طلاق نامہ کا باقاعدہ نوٹس چیئرمین {{union_council_name}} اور مسماۃ {{party2_name}} کو بذریعہ رجسٹرڈ ڈاک ارسال کیا جا رہا ہے تاکہ قانونی عدت (90 یوم) مکمل ہونے پر طلاق مؤثر ہو سکے۔ (نوٹ: قانونی تصدیق و مصالحتی کارروائی متعلقہ یونین کونسل سے مکمل کرانا لازم ہے)۔

مورخہ: {{date}}

طلاق دہندہ (شوہر): {{applicant_name}} ولد {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
دستخط / نشان انگوٹھا: ________________________

گواہ نمبر 1: {{witness1_details}}   دستخط: ___________________
گواہ نمبر 2: {{witness2_details}}   دستخط: ___________________`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

DEED OF DIVORCE (TALAQ NAMA) & NOTICE UNDER SECTION 7, MUSLIM FAMILY LAWS ORDINANCE, 1961
To: The Chairman, Union Council / Arbitration Council {{union_council_name}}, {{city}}
Copy to (Wife): Mst. {{party2_name}} D/O {{party2_father}}, R/O {{party2_address}}

I, {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, in full possession of my senses and of my own free will without coercion, declare as under:

1. That my marriage (Nikah) was solemnized with Mst. {{party2_name}} D/O {{party2_father}}, CNIC No. {{party2_cnic}}, on/at {{nikah_date_place}} according to Islamic injunctions.
2. Haq Mehr & Children particulars: {{dower_children_note}}.
3. That owing to irreconcilable temperamental differences, it has become impossible for us to live together as husband and wife within the limits prescribed by Almighty Allah despite reconciliation efforts.
4. Therefore, I, {{applicant_name}}, do hereby pronounce divorce (Talaq) in writing upon my wife Mst. {{party2_name}} D/O {{party2_father}} on this {{date}} in the presence of two witnesses.
5. That in compliance with Section 7 of the Muslim Family Laws Ordinance, 1961, formal notice hereof is being served upon the Chairman {{union_council_name}} and Mst. {{party2_name}} so that statutory reconciliation/90-day iddat proceedings may be completed as per law. (Note: Final Divorce Effectiveness Certificate must be obtained from the concerned Union Council).

Dated: {{date}}

Executant (Husband): {{applicant_name}} S/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Signature / Thumb Impression: ________________________

Witness 1: {{witness1_details}}   Signature: ___________________
Witness 2: {{witness2_details}}   Signature: ___________________`,
  },
  {
    id: 'tpl-fam-02-mutual-khula-mubaraat',
    category_id: 'cat-family-uc',
    title: 'Mutual Khula / Mubaraat Settlement & Release Deed',
    title_ur: 'باہمی رضامندی سے خلع / مبارات و تصفیہ نامہ',
    description: 'Private bilateral dissolution of marriage by mutual consent (Mubaraat / Khula) recording settlement of Haq Mehr, dowry, maintenance, and Union Council filing.',
    description_ur: 'میاں بیوی کی باہمی رضامندی سے خلع / مبارات کا مکمل تصفیہ نامہ جس میں حق مہر، سامانِ جہیز اور دیگر واجبات کا حتمی فیصلہ درج ہو۔',
    display_order: 2,
    fields: [
      F.applicantName('Husband Full Name (First Party)', 'شوہر کا مکمل نام (فریق اول)'),
      F.fatherName('Husband Father Name', 'شوہر کی ولدیت'),
      F.cnic('Husband CNIC', 'شوہر کا شناختی کارڈ'),
      F.address('Husband Address', 'شوہر کا پتہ'),
      F.party2Name('Wife Full Name (Second Party)', 'بیوی کا مکمل نام (فریق دوم)'),
      F.party2Father('Wife Father Name', 'بیوی کی ولدیت'),
      F.party2Cnic('Wife CNIC', 'بیوی کا شناختی کارڈ'),
      F.party2Address('Wife Address', 'بیوی کا پتہ'),
      F.text('nikah_date', 'Date of Nikah', 'تاریخِ نکاح', 'e.g. 15-06-2019', 'مثلاً: 15-06-2019'),
      F.textarea('settlement_terms', 'Terms of Haq Mehr, Dowry & Maintenance Settlement', 'حق مہر، سامانِ جہیز اور واجبات تصفیہ کی شرائط', 'Specify waiver/payment of Haq Mehr, return of dowry articles, and iddat maintenance', 'حق مہر معافی/ادائیگی، جہیز واپسی اور عدت خرچہ کی تفصیل لکھیں'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

باہمی رضامندی سے خلع / مبارات و حتمی تصفیہ نامہ

یہ تحریری معاہدہ و تصفیہ نامہ آج مورخہ {{date}} بمقام {{city}} درج ذیل فریقین کے مابین طے پایا:
فریق اول (شوہر): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
فریق دوم (بیوی): مسماۃ {{party2_name}} بنت {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} ساکن {{party2_address}}۔

1۔ یہ کہ فریقین کا نکاح مورخہ {{nikah_date}} کو ہوا تھا، تاہم باہمی ناچاقی کے باعث دونوں فریقین اپنی آزاد مرضی و رضامندی سے رشتہ ازدواج ختم (مبارات / خلع باہمی) کرنے پر متفق ہو گئے ہیں۔
2۔ یہ کہ فریق دوم (بیوی) نے اپنی آزاد مرضی سے خلع/مبارات کا مطالبہ کیا جسے فریق اول (شوہر) نے منظور کرتے ہوئے رشتہ نکاح سے علیحدگی اختیار کر لی ہے۔
3۔ شرائطِ تصفیہ (حق مہر، جہیز و واجبات):
{{settlement_terms}}
4۔ یہ کہ درج بالا تصفیہ کے بعد دونوں فریقین کا ایک دوسرے کے ذمہ حق مہر، نان نفقہ یا سامانِ جہیز کا کوئی مزید مطالبہ باقی نہ رہے گا اور دونوں فریقین متعلقہ یونین کونسل میں دفعہ 8/7 مسلم فیملی لاز آرڈیننس کے تحت قانونی کارروائی مکمل کرانے کے پابند ہوں گے۔

لہٰذا یہ تصفیہ نامہ گواہان کی موجودگی میں تحریر کر دیا گیا تاکہ سند رہے۔

مورخہ: {{date}}

فریق اول (شوہر): {{applicant_name}}       فریق دوم (بیوی): {{party2_name}}
دستخط / انگوٹھا: ___________________      دستخط / انگوٹھا: ___________________

گواہ 1: {{witness1_details}}              گواہ 2: {{witness2_details}}
دستخط: ___________________                دستخط: ___________________`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

DEED OF MUTUAL DISSOLUTION OF MARRIAGE (KHULA / MUBARAAT) & FINAL SETTLEMENT

This Deed is executed on {{date}} at {{city}} between:
First Party (Husband): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Second Party (Wife): Mst. {{party2_name}} D/O {{party2_father}}, CNIC No. {{party2_cnic}}, R/O {{party2_address}}.

1. That the parties were married on {{nikah_date}}, and owing to irreconcilable differences have mutually agreed of their own free will to dissolve the marriage by way of Mubaraat / mutual Khula.
2. That the Second Party requested dissolution by mutual consent and the First Party has unconditionally accepted and released her from the bond of marriage.
3. Terms of Financial, Haq Mehr & Dowry Settlement:
{{settlement_terms}}
4. That upon completion of the above terms, neither party shall have any further financial claim against the other regarding Haq Mehr, past maintenance, or dowry articles, and both parties shall file notice before the concerned Union Council under Sections 7/8 of MFLO 1961 for issuance of the official Divorce Certificate.

In witness whereof, both parties have signed this deed before witnesses on {{date}}.

First Party (Husband): {{applicant_name}}      Second Party (Wife): {{party2_name}}
Signature / Thumb: ___________________         Signature / Thumb: ___________________

Witness 1: {{witness1_details}}                Witness 2: {{witness2_details}}
Signature: ___________________                 Signature: ___________________`,
  },
  {
    id: 'tpl-fam-03-child-custody-visitation',
    category_id: 'cat-family-uc',
    title: 'Child Custody, Monthly Maintenance & Visitation Agreement',
    title_ur: 'بچوں کی کفالت (نان نفقہ)، حضانت اور ملاقات کا باہمی معاہدہ',
    description: 'Bilateral parental agreement setting custody (Hizanat), monthly maintenance amount, schooling expenses, and scheduled visitation rights for minor children.',
    description_ur: 'میاں بیوی / والدین کے مابین نابالغ بچوں کی حضانت، ماہانہ خرچہ نان نفقہ، تعلیم اور ملاقات کے اوقات کار کا تحریری معاہدہ۔',
    display_order: 3,
    fields: [
      F.applicantName('Father Full Name', 'والد کا مکمل نام'),
      F.fatherName('Father\'s Father Name', 'والد کی ولدیت'),
      F.cnic('Father CNIC', 'والد کا شناختی کارڈ'),
      F.address('Father Address', 'والد کا پتہ'),
      F.party2Name('Mother Full Name', 'والدہ کا مکمل نام'),
      F.party2Father('Mother Father Name', 'والدہ کی ولدیت'),
      F.party2Cnic('Mother CNIC', 'والدہ کا شناختی کارڈ'),
      F.party2Address('Mother Address', 'والدہ کا پتہ'),
      F.text('children_details', 'Minor Child(ren) Name(s) & Age(s)', 'نابالغ بچوں کے نام اور عمریں', 'e.g. Ayesha (6 yrs), Ali (4 yrs)', 'مثلاً: عائشہ (6 سال)، علی (4 سال)'),
      F.amount('monthly_maintenance', 'Monthly Maintenance Allowance (PKR)', 'ماہانہ نان نفقہ رقم (روپے)'),
      F.textarea('visitation_schedule', 'Custody, Education & Visitation Schedule', 'حضانت، تعلیمی اخراجات اور ملاقات کا شیڈول', 'e.g. Mother retains custody; Father meets every Sunday 10am-5pm and half school vacations', 'مثلاً: بچے والدہ کے پاس رہیں گے، والد ہر اتوار 10 تا 5 بجے اور نصف چھٹیاں ملاقات کریں گے'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

معاہدہ حضانت، کفالت (نان نفقہ) و ملاقاتِ اطفال

یہ باہمی معاہدہ آج مورخہ {{date}} بمقام {{city}} درج ذیل والدین کے مابین نابالغ اولاد کی فلاح و بہبود (Welfare of Minor) کی خاطر طے پایا:
فریق اول (والد): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
فریق دوم (والدہ): مسماۃ {{party2_name}} بنت {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} ساکن {{party2_address}}۔

1۔ نابالغ بچوں کی تفصیل: {{children_details}}۔
2۔ کفالت و ماہانہ نان نفقہ: فریق اول (والد) ہر ماہ کی 5 تاریخ تک مبلغ {{monthly_maintenance}} روپے بطور ماہانہ نان نفقہ فریق دوم (والدہ) کے بینک/والٹ اکاؤنٹ یا بذریعہ رسید ادا کرنے کا پابند ہوگا، جس میں سالانہ 10% مناسب اضافہ کیا جائے گا۔
3۔ حضانت، تعلیم اور ملاقات کا شیڈول:
{{visitation_schedule}}
4۔ یہ کہ دونوں والدین بچوں کی بہتر تعلیم، صحت اور ذہنی سکون کو مقدم رکھیں گے اور ملاقات کے مقررہ اوقات میں کوئی رکاوٹ پیدا نہیں کریں گے۔
5۔ خلاف ورزی کی صورت میں متاثرہ فریق متعلقہ گارڈین / فیملی کورٹ سے رجوع کرنے کا مجاز ہوگا۔

مورخہ: {{date}}

دستخط والد ({{applicant_name}}): ___________________   دستخط والدہ ({{party2_name}}): ___________________
گواہ 1: {{witness1_details}}                           گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

PARENTAL AGREEMENT FOR CHILD CUSTODY, MAINTENANCE & VISITATION

This Agreement is made on {{date}} at {{city}} in the paramount interest and welfare of the minor child(ren) between:
First Party (Father): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Second Party (Mother): Mst. {{party2_name}} D/O {{party2_father}}, CNIC No. {{party2_cnic}}, R/O {{party2_address}}.

1. Minor Child(ren) Particulars: {{children_details}}.
2. Monthly Maintenance: The Father shall pay PKR {{monthly_maintenance}} per month on or before the 5th of every month against receipt/bank transfer towards maintenance of the minor(s), with a mutually agreed annual increment of 10%.
3. Custody, Education & Visitation Schedule:
{{visitation_schedule}}
4. Both parents undertake to prioritize the education, healthcare, and emotional well-being of the child(ren) and ensure smooth, peaceful compliance with the visitation schedule.
5. In case of default, either party may seek enforcement through the competent Family / Guardian Court.

Dated: {{date}}

Father ({{applicant_name}}): ___________________   Mother ({{party2_name}}): ___________________
Witness 1: {{witness1_details}}                    Witness 2: {{witness2_details}}`,
  },
  {
    id: 'tpl-fam-04-family-reconciliation-sulahnama',
    category_id: 'cat-family-uc',
    title: 'Husband & Wife Family Reconciliation & Compromise Deed (Sulahnama)',
    title_ur: 'میاں بیوی کا خاندانی صلح نامہ و حسنِ سلوک اقرار نامہ',
    description: 'Bilateral family reconciliation deed resolving matrimonial disputes through elders/panchayat with mutual assurances of good conduct and respect.',
    description_ur: 'بزرگوں و معززین کی موجودگی میں میاں بیوی کے درمیان گھریلو ناچاقی ختم کرنے، دوبارہ آباد ہونے اور حسنِ سلوک کا تحریری صلح نامہ۔',
    display_order: 4,
    fields: [
      F.applicantName('Husband Full Name', 'شوہر کا مکمل نام'),
      F.fatherName('Husband Father Name', 'شوہر کی ولدیت'),
      F.cnic('Husband CNIC', 'شوہر کا شناختی کارڈ'),
      F.address('Matrimonial Home Address', 'گھر کا مکمل پتہ'),
      F.party2Name('Wife Full Name', 'بیوی کا مکمل نام'),
      F.party2Father('Wife Father Name', 'بیوی کی ولدیت'),
      F.party2Cnic('Wife CNIC', 'بیوی کا شناختی کارڈ'),
      F.textarea('reconciliation_terms', 'Agreed Terms of Reconciliation & Assurances', 'صلح نامہ کی طے شدہ شرائط اور یقین دہانیاں', 'e.g. Mutual respect, separate accommodation/expense, withdrawal of pending complaints', 'مثلاً: حسنِ سلوک، نان نفقہ، علیحدہ رہائش یا زیرِ التواء درخواستوں کی واپسی'),
      F.text('guarantor_elder', 'Family Elder / Guarantor Name', 'ضامن / خاندانی بزرگ کا نام', 'Name of mediator / elder', 'ثالث یا بزرگ کا نام', false),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

خاندانی صلح نامہ و اقرار نامہ برائے حسنِ سلوک و آباد کاری

یہ تحریری صلح نامہ آج مورخہ {{date}} بمقام {{city}} خاندان کے معززین و بزرگوں کی کوششوں سے درج ذیل فریقین کے مابین طے پایا:
فریق اول (شوہر): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
فریق دوم (بیوی): مسماۃ {{party2_name}} بنت {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}}۔

1۔ یہ کہ فریقین کے درمیان گزشتہ کچھ عرصہ سے گھریلو غلط فہمیاں و ناچاقی چل رہی تھی جو اللہ کے فضل اور معززین ({{guarantor_elder}}) کی ثالثی سے خوش اسلوبی سے ختم ہو گئی ہے۔
2۔ طے شدہ شرائطِ صلح:
{{reconciliation_terms}}
3۔ یہ کہ فریق اول (شوہر) اقرار کرتا ہے کہ وہ فریق دوم (بیوی) کو مکمل عزت، احترام، تحفظ اور حسبِ حیثیت نان نفقہ فراہم کرے گا اور کسی قسم کی زیادتی یا بدسلوکی نہیں کرے گا۔
4۔ یہ کہ فریق دوم (بیوی) بھی بطور شریکِ حیات گھر کی آبادی اور باہمی احترام کی پابند رہے گی اور دونوں فریقین سابقہ گلے شکوے ختم کر کے نئی زندگی کا آغاز کر رہے ہیں۔

مورخہ: {{date}}

دستخط شوہر ({{applicant_name}}): ___________________   دستخط بیوی ({{party2_name}}): ___________________
ثالث / ضامن: {{guarantor_elder}}                       گواہ 1: {{witness1_details}} | گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

FAMILY RECONCILIATION & COMPROMISE DEED (SULAHNAMA)

This Deed of Reconciliation is executed on {{date}} at {{city}} through the mediation of family elders between:
First Party (Husband): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Second Party (Wife): Mst. {{party2_name}} D/O {{party2_father}}, CNIC No. {{party2_cnic}}.

1. That certain domestic misunderstandings had arisen between the spouses, which have now been amicably settled through the intervention of elders ({{guarantor_elder}}).
2. Agreed Terms of Reconciliation:
{{reconciliation_terms}}
3. That the Husband undertakes to treat the Wife with dignity, care, protection, and lawful maintenance without any mistreatment.
4. That the Wife equally undertakes to maintain mutual respect and household harmony, and both parties resolve to forget past grievances and resume a peaceful matrimonial life.

Dated: {{date}}

Husband ({{applicant_name}}): ___________________   Wife ({{party2_name}}): ___________________
Mediator / Elder: {{guarantor_elder}}               Witnesses: {{witness1_details}} | {{witness2_details}}`,
  },
  {
    id: 'tpl-fam-05-uc-divorce-effectiveness-cert',
    category_id: 'cat-family-uc',
    title: 'Application to Union Council for Divorce Effectiveness Certificate',
    title_ur: 'سرٹیفکیٹِ تکمیلِ طلاق (Divorce Certificate) کے اجراء کی درخواست بخدمت یونین کونسل',
    description: 'Formal application to Chairman Union Council / Secretary UC for issuance of NADRA computerized Divorce Effectiveness Certificate after 90 days or Khula decree.',
    description_ur: '90 یوم کی قانونی مدت یا عدالتی خلع ڈگری کی تکمیل کے بعد چیئرمین یونین کونسل سے نادرا کمپیوٹرائزڈ طلاق سرٹیفکیٹ حاصل کرنے کی درخواست۔',
    display_order: 5,
    fields: [
      F.text('union_council_name', 'Union Council / Cantonment Board Name', 'یونین کونسل / کنٹونمنٹ بورڈ کا نام', 'e.g. UC-12, Tehsil & District Rawalpindi', 'مثلاً: یونین کونسل 12، راولپنڈی'),
      F.select('dissolution_mode', 'Basis of Divorce Certificate', 'طلاق سرٹیفکیٹ کی بنیاد', ['Written Talaq Notice (90 Days Iddat Completed)', 'Family Court Khula Decree', 'Mutual Consent (Mubaraat)']),
      F.text('notice_or_decree_ref', 'Talaq Notice Date / Court Decree No.', 'طلاق نوٹس کی تاریخ یا عدالتی ڈگری نمبر', 'e.g. Notice dated 01-08-2026 / Suit No. 112/2026', 'مثلاً: نوٹس مورخہ 01-08-2026 یا دعویٰ نمبر 112/2026'),
      F.applicantName('Applicant Full Name', 'درخواست گزار کا نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.party2Name('Former Spouse Full Name', 'سابقہ شریکِ حیات کا نام'),
      F.party2Cnic('Former Spouse CNIC', 'سابقہ شریکِ حیات کا شناختی کارڈ'),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب چیئرمین / سیکرٹری صاحب،
یونین کونسل / مصالحتی کونسل {{union_council_name}}، ضلع {{city}}۔

عنوان: درخواست برائے اجراء کمپیوٹرائزڈ سرٹیفکیٹِ تکمیلِ طلاق (NADRA Divorce Effectiveness Certificate)

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل/سائلہ {{applicant_name}} ولد/بنت {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}} کا رہائشی ہے۔

1۔ یہ کہ سائل اور {{party2_name}} (شناختی کارڈ نمبر: {{party2_cnic}}) کے مابین رشتہ ازدواج بذریعہ {{dissolution_mode}} (حوالہ: {{notice_or_decree_ref}}) ختم ہو چکا ہے۔
2۔ یہ کہ مسلم فیملی لاز آرڈیننس 1961 کے تحت مقررہ 90 یوم کی قانونی مدت اور مصالحتی کونسل کی کارروائی مکمل ہو چکی ہے اور فریقین کے مابین کوئی رجوع یا مصالحت نہیں ہوئی۔
3۔ درخواست کے ہمراہ طلاق نامہ / مصدقہ عدالتی ڈگری کی کاپی، نکاح نامہ اور شناختی کارڈ کی کاپیاں منسلک ہیں۔

لہٰذا استدعا ہے کہ سائل کے حق میں باقاعدہ سرٹیفکیٹِ تکمیلِ طلاق (نادرا کمپیوٹرائزڈ Divorce Certificate) جاری فرمایا جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/بنت {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Chairman / Secretary,
Union Council / Arbitration Council {{union_council_name}}, {{city}}.

Subject: APPLICATION FOR ISSUANCE OF COMPUTERIZED DIVORCE EFFECTIVENESS CERTIFICATE (NADRA)

Respected Sir,
I, {{applicant_name}} S/O, D/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, respectfully submit as under:

1. That the marriage between the applicant and {{party2_name}} (CNIC No. {{party2_cnic}}) stands dissolved via {{dissolution_mode}} (Reference: {{notice_or_decree_ref}}).
2. That the mandatory statutory period of 90 days and Arbitration Council proceedings under the Muslim Family Laws Ordinance, 1961 have concluded without reconciliation or revocation.
3. Copies of the Talaq Deed / Certified Court Decree, Nikah Nama, and CNICs are enclosed herewith.

It is therefore kindly requested that the official computerized Divorce Effectiveness Certificate be issued to me at the earliest.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-fam-06-haq-mehr-dowry-settlement',
    category_id: 'cat-family-uc',
    title: 'Haq Mehr Payment & Dowry (Jahez) Return Receipt & Settlement',
    title_ur: 'حق مہر ادائیگی و سامانِ جہیز واپسی رسید و تصفیہ نامہ',
    description: 'Clear written receipt and full-and-final discharge deed acknowledging payment of Haq Mehr and handover of dowry articles / gold jewelry.',
    description_ur: 'حق مہر کی رقم/سونے کی ادائیگی اور سامانِ جہیز کی مکمل واپسی کی باقاعدہ رسید و حتمی تصفیہ نامہ۔',
    display_order: 6,
    fields: [
      F.applicantName('Receiver (Wife / Representative) Name', 'وصول کنندہ (بیوی / نمائندہ) کا نام'),
      F.fatherName('Receiver Father Name', 'وصول کنندہ کی ولدیت'),
      F.cnic('Receiver CNIC', 'وصول کنندہ کا شناختی کارڈ'),
      F.party2Name('Payer (Husband / Family) Name', 'ادا کنندہ (شوہر / فریق) کا نام'),
      F.party2Father('Payer Father Name', 'ادا کنندہ کی ولدیت'),
      F.party2Cnic('Payer CNIC', 'ادا کنندہ کا شناختی کارڈ'),
      F.amount('haq_mehr_amount', 'Haq Mehr Amount Paid (PKR)', 'ادا شدہ حق مہر رقم (روپے)'),
      F.textarea('dowry_items_summary', 'Details of Returned Dowry Articles / Gold / Cash', 'واپس کیے گئے سامانِ جہیز، زیورات یا رقم کی تفصیل', 'List furniture, electronics, gold ornaments, or cash paid in lieu thereof', 'فرنیچر، الیکٹرانکس، زیورات یا عوضانہ رقم کی تفصیل درج کریں'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

رسید ادائیگی حق مہر و وصولی سامانِ جہیز (حتمی تصفیہ)

آج مورخہ {{date}} بمقام {{city}} میں {{applicant_name}} بنت/ولد {{father_name}} شناختی کارڈ نمبر {{cnic}}، گواہان کی موجودگی میں تحریری تصدیق و اقرار کرتی/کرتا ہوں:

1۔ یہ کہ {{party2_name}} ولد {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} کی جانب سے حق مہر کی کل رقم مبلغ {{haq_mehr_amount}} روپے نقد/بذریعہ بینک مکمل وصول پا لی گئی ہے۔
2۔ سامانِ جہیز / زیورات کی واپسی تفصیل:
{{dowry_items_summary}}
3۔ یہ کہ مذکورہ رقم اور سامانِ جہیز مکمل اور درست حالت میں وصول پا لیا گیا ہے اور اب فریقِ ثانی ({{party2_name}}) یا ان کے اہلِ خانہ کے ذمہ حق مہر یا سامانِ جہیز کا کوئی بھی دعویٰ یا بقایا باقی نہ ہے۔

لہٰذا یہ رسید بطور حتمی سند تحریر کر دی گئی تاکہ سند رہے۔

مورخہ: {{date}}

وصول کنندہ: {{applicant_name}} (شناختی کارڈ: {{cnic}})   دستخط / انگوٹھا: ___________________
ادا کنندہ: {{party2_name}} (شناختی کارڈ: {{party2_cnic}})  دستخط: ___________________
گواہ 1: {{witness1_details}}                                گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

RECEIPT FOR PAYMENT OF HAQ MEHR & RETURN OF DOWRY (JAHEZ) ARTICLES

On this {{date}} at {{city}}, I, {{applicant_name}} D/O, S/O {{father_name}}, CNIC No. {{cnic}}, hereby acknowledge and confirm in the presence of witnesses:

1. That I have received the full Haq Mehr amount of PKR {{haq_mehr_amount}} from {{party2_name}} S/O {{party2_father}}, CNIC No. {{party2_cnic}}.
2. Details of Dowry Articles / Gold / Settlement Items Received:
{{dowry_items_summary}}
3. That all agreed dowry articles and financial dues have been received in full and final settlement, leaving no outstanding claim against {{party2_name}} or his family in respect of Haq Mehr or dowry.

Signed as a valid receipt and discharge on {{date}}.

Receiver: {{applicant_name}} (CNIC: {{cnic}})   Signature / Thumb: ___________________
Payer: {{party2_name}} (CNIC: {{party2_cnic}})  Signature: ___________________
Witness 1: {{witness1_details}}                 Witness 2: {{witness2_details}}`,
  },

  // =========================================================================
  // CATEGORY 16: EDUCATION, BOARD & UNIVERSITY DOCUMENTS (cat-education)
  // =========================================================================
  {
    id: 'tpl-edu-01-name-dob-correction-affidavit',
    category_id: 'cat-education',
    title: 'Affidavit for Name / Father Name / Date of Birth Correction (Board / University)',
    title_ur: 'بورڈ یا یونیورسٹی ریکارڈ میں نام، ولدیت یا تاریخِ پیدائش درستگی کا بیانِ حلفی',
    description: 'Solemn affidavit for BISE Education Board, University, or NADRA record correction of student name, father name, or date of birth.',
    description_ur: 'میٹرک/انٹر تعلیمی بورڈ (BISE) یا یونیورسٹی اسناد میں طالب علم کے نام، ولدیت یا تاریخِ پیدائش کی درستگی کے لیے بیانِ حلفی۔',
    display_order: 1,
    fields: [
      F.text('board_or_university', 'Education Board / University Name', 'تعلیمی بورڈ یا یونیورسٹی کا نام', 'e.g. BISE Lahore / University of the Punjab', 'مثلاً: تعلیمی بورڈ لاہور / پنجاب یونیورسٹی'),
      F.text('roll_reg_no', 'Roll Number / Registration Number & Year', 'رول نمبر / رجسٹریشن نمبر اور سال', 'e.g. Roll No. 415230, Annual 2022', 'مثلاً: رول نمبر 415230، سالانہ 2022'),
      F.select('correction_field', 'Particulars to be Corrected', 'درستگی کی نوعیت', ['Student Name Spelling', 'Father Name Correction', 'Date of Birth Correction', 'Name & Father Name Both']),
      F.text('incorrect_entry', 'Incorrect Entry Printed on Certificate', 'سند پر درج غلط اندراج', 'Exact wrong text/date currently printed', 'موجودہ غلط نام یا تاریخ'),
      F.text('correct_entry', 'Correct Entry as per NADRA CNIC / B-Form', 'نادرا شناختی کارڈ / ب-فارم کے مطابق درست اندراج', 'Exact correct text/date', 'درست نام یا تاریخ'),
      F.applicantName('Student / Deponent Full Name', 'طالب علم / محلف کا مکمل نام'),
      F.fatherName(),
      F.cnic('CNIC / B-Form Number', 'شناختی کارڈ / ب-فارم نمبر'),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے درستگی {{correction_field}} (تعلیمی ریکارڈ)

منکہ {{applicant_name}} ولد/بنت {{father_name}} شناختی کارڈ / ب-فارم نمبر {{cnic}}، ساکن {{address}}، {{city}}، بقائم ہوش و حواس حلفاً بیان کرتا/کرتی ہوں:

1۔ یہ کہ من محلف نے {{board_or_university}} کے زیرِ اہتمام امتحان ({{roll_reg_no}}) پاس کیا تھا۔
2۔ یہ کہ نادرا ریکارڈ (شناختی کارڈ / ب-فارم) کے مطابق میرا درست اندراج "{{correct_entry}}" ہے، جبکہ تعلیمی سند / رزلٹ کارڈ میں سہواً "{{incorrect_entry}}" درج ہو گیا ہے۔
3۔ یہ کہ "{{incorrect_entry}}" اور "{{correct_entry}}" دونوں ایک ہی شخص (من محلف) سے متعلق ہیں اور اس درستگی سے کسی دوسرے شخص کا کوئی حق متاثر نہیں ہوتا، نہ ہی پہلے کبھی یہ تبدیلی کرائی گئی ہے۔
4۔ یہ کہ اگر مذکورہ بیان میں کوئی بات غلط ثابت ہوئی تو من محلف خود قانونی کارروائی کا ذمہ دار ہوگا۔

تصدیق کی جاتی ہے کہ مندرجہ بالا بیانِ حلفی میرے ذاتی علم و یقین کے مطابق بالکل سچ اور درست ہے۔

مورخہ: {{date}}

محلف / اقرار کنندہ: {{applicant_name}} ولد/بنت {{father_name}}
شناختی کارڈ / ب-فارم: {{cnic}} | موبائل: {{mobile}}
دستخط: ________________________`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

AFFIDAVIT FOR CORRECTION OF {{correction_field}} IN ACADEMIC RECORD

I, {{applicant_name}} S/O, D/O {{father_name}}, holding CNIC / B-Form No. {{cnic}}, resident of {{address}}, {{city}}, do hereby solemnly affirm and declare on oath as under:

1. That I appeared in and passed the examination conducted by {{board_or_university}} under {{roll_reg_no}}.
2. That according to my NADRA CNIC / B-Form and official family record, the true and correct entry is "{{correct_entry}}", whereas it was inadvertently recorded as "{{incorrect_entry}}" in my academic certificate/result card.
3. That both entries refer to one and the same person (the deponent), no third-party rights are affected, and no such correction has been previously availed.
4. That I take full legal responsibility if any part of this declaration is found untrue.

Verified on oath at {{city}} on {{date}} that the contents of this affidavit are true and correct to the best of my knowledge and belief.

Deponent: {{applicant_name}} S/O, D/O {{father_name}}
CNIC / B-Form: {{cnic}} | Mobile: {{mobile}}
Signature: ________________________`,
  },
  {
    id: 'tpl-edu-02-duplicate-sanad-result-card',
    category_id: 'cat-education',
    title: 'Duplicate Certificate (Sanad) / Result Card Affidavit & Application',
    title_ur: 'ڈوپلیکیٹ میٹرک / انٹر سند یا رزلٹ کارڈ کی درخواست و بیانِ حلفی',
    description: 'Application & affidavit to Controller of Examinations (BISE / University) for issuance of duplicate Sanad, Degree, or DMC after loss or damage.',
    description_ur: 'گمشدہ یا خراب شدہ میٹرک/انٹر سند، ڈگری یا رزلٹ کارڈ کی ڈوپلیکیٹ کاپی حاصل کرنے کے لیے کنٹرولر امتحانات کے نام درخواست اور بیانِ حلفی۔',
    display_order: 2,
    fields: [
      F.text('board_or_university', 'Board / University Name', 'تعلیمی بورڈ یا یونیورسٹی', 'e.g. BISE Rawalpindi / AIOU', 'مثلاً: تعلیمی بورڈ راولپنڈی / علامہ اقبال اوپن یونیورسٹی'),
      F.select('doc_type', 'Document Requested', 'مطلوبہ دستاویز', ['Duplicate Matric Sanad (SSC)', 'Duplicate Inter Sanad (HSSC)', 'Duplicate Result Card / DMC', 'Duplicate University Degree / Transcript']),
      F.text('exam_details', 'Roll No., Registration No. & Passing Year', 'رول نمبر، رجسٹریشن نمبر اور سال', 'e.g. Roll No. 112233, Reg No. 2019-RWP-4455, Annual 2021', 'مثلاً: رول نمبر، رجسٹریشن نمبر، سالانہ 2021'),
      F.text('loss_details', 'Cause of Loss & Police Rapat / Ad Reference', 'گمشدگی کی تفصیل اور پولیس رپٹ / اشتہار حوالہ', 'e.g. Lost during travel, Police Rapat No. 45 dated 05-12-2026', 'مثلاً: دورانِ سفر گم ہوئی، پولیس رپٹ نمبر و تاریخ'),
      F.applicantName('Student Full Name', 'طالب علم کا نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب کنٹرولر امتحانات صاحب،
{{board_or_university}}، {{city}}۔

عنوان: درخواست و حلفیہ بیان برائے اجراء {{doc_type}}

جناب عالی!
نہایت ادب سے گزارش ہے اور من محلف {{applicant_name}} ولد/بنت {{father_name}} شناختی کارڈ نمبر {{cnic}} حلفاً بیان کرتا/کرتی ہوں:

1۔ یہ کہ من محلف نے {{board_or_university}} سے امتحان ({{exam_details}}) کامیابی سے پاس کیا تھا۔
2۔ یہ کہ میری اصل سند / دستاویز گم/تلف ہو چکی ہے (تفصیل و رپٹ حوالہ: {{loss_details}}) اور باوجود تلاش تاحال نہ مل سکی۔
3۔ یہ کہ اصل سند کسی ادارے یا عدالت میں ضبط یا منسوخ نہیں ہوئی، اور اگر مستقبل میں اصل سند مل گئی تو میں اسے فوری طور پر {{board_or_university}} کے دفتر میں جمع کرانے کا پابند ہوں گا۔
4۔ درخواست کے ہمراہ مقررہ فیس چالان، پولیس رپٹ کی کاپی، اخباری اشتہار (اگر لازم ہو) اور شناختی کارڈ کی کاپی لف ہے۔

لہٰذا استدعا ہے کہ میرے نام {{doc_type}} جاری فرمائی جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض و محلف: {{applicant_name}} ولد/بنت {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Controller of Examinations,
{{board_or_university}}, {{city}}.

Subject: APPLICATION & UNDERTAKING FOR ISSUANCE OF {{doc_type}}

Respected Sir,
I, {{applicant_name}} S/O, D/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, respectfully apply and solemnly declare:

1. That I passed my examination from {{board_or_university}} with particulars: {{exam_details}}.
2. That my original certificate/document has been lost/damaged ({{loss_details}}) and remains untraceable despite diligent search.
3. That the original document has neither been cancelled nor confiscated by any authority, and should it ever be recovered, I undertake to surrender it immediately to {{board_or_university}}.
4. Fee challan receipt, Police Report copy, newspaper cutting (where required), and CNIC copy are enclosed.

Kindly issue a {{doc_type}} in my favor at the earliest.

Dated: {{date}}

Applicant / Deponent: {{applicant_name}} S/O, D/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-edu-03-migration-noc-application',
    category_id: 'cat-education',
    title: 'Board / University Migration Certificate & NOC Application',
    title_ur: 'بورڈ یا یونیورسٹی مائگریشن سرٹیفکیٹ اور این او سی (NOC) کی درخواست',
    description: 'Formal request to Board Secretary or University Registrar for issuance of Migration Certificate / No Objection Certificate for admission elsewhere.',
    description_ur: 'دوسرے تعلیمی بورڈ، کالج یا یونیورسٹی میں داخلے کے لیے مائگریشن سرٹیفکیٹ اور این او سی (NOC) حاصل کرنے کی درخواست۔',
    display_order: 3,
    fields: [
      F.text('current_institution', 'Current Board / College / University', 'موجودہ بورڈ / کالج / یونیورسٹی', 'e.g. BISE Gujranwala / GCU', 'مثلاً: تعلیمی بورڈ گوجرانوالہ / کالج'),
      F.text('target_institution', 'Target Board / University for Admission', 'نیا بورڈ / یونیورسٹی جہاں داخلہ لینا ہے', 'e.g. FBISE Islamabad / NUST', 'مثلاً: فیڈرل بورڈ اسلام آباد / یونیورسٹی'),
      F.text('reg_roll_no', 'Registration / Roll Number & Class', 'رجسٹریشن / رول نمبر اور کلاس', 'e.g. Reg # 2024-GUJ-8821 (F.Sc Part-I)', 'مثلاً: رجسٹریشن نمبر اور کلاس'),
      F.text('migration_reason', 'Reason for Migration', 'مائگریشن کی وجہ', 'e.g. Family relocation / Higher studies admission', 'مثلاً: اہلِ خانہ کی منتقلی / اعلیٰ تعلیم میں داخلہ'),
      F.applicantName('Student Full Name', 'طالب علم کا نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب سیکرٹری / رجسٹرار صاحب،
{{current_institution}}، {{city}}۔

عنوان: درخواست برائے اجراء مائگریشن سرٹیفکیٹ / این او سی (Migration / NOC)

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/بنت {{father_name}} شناختی کارڈ نمبر {{cnic}}، {{current_institution}} کا رجسٹرڈ طالب علم ہے (کوائف: {{reg_roll_no}})۔

1۔ یہ کہ {{migration_reason}} کے باعث سائل اب {{target_institution}} میں مزید تعلیم جاری رکھنا چاہتا ہے۔
2۔ یہ کہ سائل کے ذمہ ادارے کے کوئی واجبات بقایا نہیں ہیں اور مقررہ مائگریشن فیس چالان، آخری رزلٹ کارڈ اور شناختی کارڈ کی کاپی لف ہے۔

لہٰذا استدعا ہے کہ برائے {{target_institution}} سائل کے حق میں مائگریشن سرٹیفکیٹ / این او سی (NOC) جاری فرمایا جائے تاکہ تعلیمی سال ضائع نہ ہو۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/بنت {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Secretary / Registrar,
{{current_institution}}, {{city}}.

Subject: APPLICATION FOR ISSUANCE OF MIGRATION CERTIFICATE / NOC

Respected Sir,
I, {{applicant_name}} S/O, D/O {{father_name}}, CNIC No. {{cnic}}, am a registered student of {{current_institution}} ({{reg_roll_no}}).

1. That owing to {{migration_reason}}, I intend to continue my studies at {{target_institution}}.
2. That all institutional dues are cleared, and the requisite migration fee challan, latest result card, and CNIC copy are enclosed herewith.

It is kindly requested that a Migration Certificate / NOC in favor of {{target_institution}} be issued to me at the earliest so that my academic session is not affected.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-edu-04-fee-concession-scholarship',
    category_id: 'cat-education',
    title: 'Fee Concession, Installment & Need-Based Scholarship Application',
    title_ur: 'فیس معافی، اقساط اور تعلیمی اسکالرشپ کی درخواست',
    description: 'Formal application to School Principal, College Head, or University Financial Aid Committee requesting full/partial fee concession or scholarship.',
    description_ur: 'اسکول، کالج پرنسپل یا یونیورسٹی فنانشل ایڈ کمیٹی کے نام مکمل یا جزوی فیس معافی، فیس اقساط یا ضرورت مند اسکالرشپ کی درخواست۔',
    display_order: 4,
    fields: [
      F.text('institution_name', 'School / College / University Name', 'تعلیمی ادارے کا نام', 'e.g. Govt. College / University Financial Aid Office', 'مثلاً: گورنمنٹ کالج / یونیورسٹی فنانشل ایڈ آفس'),
      F.text('class_roll_no', 'Class / Program & Roll No.', 'کلاس / ڈگری پروگرام اور رول نمبر', 'e.g. BS Computer Science (3rd Sem), Roll # 42', 'مثلاً: بی ایس کمپیوٹر سائنس، رول نمبر 42'),
      F.select('request_type', 'Relief Requested', 'مطلوبہ سہولت', ['Full Fee Concession', '50% Partial Fee Concession', 'Fee Installment Plan', 'Need-Based / Merit Scholarship']),
      F.textarea('financial_circumstances', 'Family Financial Circumstances & Academic Record', 'مالی حالات اور تعلیمی کارکردگی کی تفصیل', 'State parent income, dependents, and student grades/attendance', 'والد کی آمدن، زیرِ کفالت افراد اور طالب علم کی تعلیمی کارکردگی بیان کریں'),
      F.applicantName('Student Full Name', 'طالب علم کا نام'),
      F.fatherName(),
      F.cnic('Student / Father CNIC', 'طالب علم / والد کا شناختی کارڈ'),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب پرنسپل / چیئرمین فنانشل ایڈ کمیٹی،
{{institution_name}}، {{city}}۔

عنوان: درخواست برائے {{request_type}}

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل/سائلہ {{applicant_name}} ولد/بنت {{father_name}} آپ کے ادارے میں {{class_roll_no}} کا/کی باقاعدہ طالب علم ہے۔

1۔ مالی حالات و تعلیمی پس منظر:
{{financial_circumstances}}
2۔ یہ کہ سائل تعلیم جاری رکھنے کا بے حد خواہشمند ہے اور اپنی کلاس میں محنتی و باقاعدہ طالب علم ہے، تاہم موجودہ گھریلو معاشی حالات کے پیشِ نظر مکمل فیس ادا کرنے سے قاصر ہے۔

لہٰذا دست بستہ استدعا ہے کہ انسانی ہمدردی اور تعلیمی مستقبل کے پیشِ نظر سائل کو {{request_type}} عطا فرمائی جائے تاکہ میں اپنی تعلیم کامیابی سے مکمل کر سکوں۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/بنت {{father_name}}
کلاس / رول نمبر: {{class_roll_no}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
دستخط: ________________________`,
    body_en: `To,
The Principal / Chairman Financial Aid Committee,
{{institution_name}}, {{city}}.

Subject: APPLICATION FOR {{request_type}}

Respected Sir/Madam,
I, {{applicant_name}} S/O, D/O {{father_name}}, am a regular and diligent student of {{class_roll_no}} at {{institution_name}}.

1. Family Financial Background & Academic Standing:
{{financial_circumstances}}
2. That I am deeply committed to my studies and maintain good attendance and academic performance, but my family is currently unable to bear the full tuition expenses.

I humbly request your kind consideration to grant me {{request_type}} so that I may continue and complete my education without interruption.

Dated: {{date}}

Yours obediently,
Student Name: {{applicant_name}} S/O, D/O {{father_name}}
Class / Roll No.: {{class_roll_no}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Signature: ________________________`,
  },
  {
    id: 'tpl-edu-05-degree-verification-hec-ibcc',
    category_id: 'cat-education',
    title: 'Degree Verification, Official Transcript & IBCC / HEC Attestation Request',
    title_ur: 'ڈگری تصدیق، آفیشل ٹرانسکرپٹ اور IBCC / HEC اٹیسٹیشن درخواست',
    description: 'Formal application to University Controller/Registrar or Board for sealed verification, official transcript, or IBCC/HEC attestation clearance.',
    description_ur: 'بیرونِ ملک یا ملازمت کے لیے یونیورسٹی/بورڈ سے ڈگری ویریفکیشن، سیل بند لفافہ، آفیشل ٹرانسکرپٹ یا IBCC/HEC تصدیق کی درخواست۔',
    display_order: 5,
    fields: [
      F.text('institution_name', 'University / Board Name', 'یونیورسٹی / بورڈ کا نام', 'e.g. University of Sargodha / BISE Lahore', 'مثلاً: یونیورسٹی آف سرگودھا / تعلیمی بورڈ'),
      F.select('verification_purpose', 'Service Requested', 'مطلوبہ تصدیق کی نوعیت', ['Sealed Verification Envelope for IBCC / HEC', 'Official Academic Transcript / Detail Marks', 'Degree Verification for Foreign Embassy / WES / Employer', 'Urgent Degree Issuance']),
      F.text('degree_reg_details', 'Degree Title, Reg No., Roll No. & Session', 'ڈگری، رجسٹریشن، رول نمبر اور سیشن', 'e.g. BS Economics, Reg # 2018-UOS-9912, Session 2018-22', 'مثلاً: بی ایس، رجسٹریشن نمبر، سیشن'),
      F.text('challan_ref', 'Fee Challan No. & Date (if paid)', 'فیس چالان نمبر و تاریخ', 'Optional', 'اختیاری', false),
      F.applicantName('Applicant Full Name', 'درخواست گزار کا نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب کنٹرولر امتحانات / رجسٹرار،
{{institution_name}}، {{city}}۔

عنوان: درخواست برائے {{verification_purpose}}

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/بنت {{father_name}} شناختی کارڈ نمبر {{cnic}} آپ کے ادارے کا/کی فارغ التحصیل طالب علم ہے (تعلیمی کوائف: {{degree_reg_details}})۔

1۔ یہ کہ سائل کو ملازمت / اعلیٰ تعلیم / بیرونِ ملک تصدیق کے سلسلے میں {{verification_purpose}} کی اشد ضرورت ہے۔
2۔ فیس چالان تفصیل: {{challan_ref}}۔ متعلقہ اسناد اور شناختی کارڈ کی تصدیق شدہ کاپیاں درخواست کے ہمراہ لف ہیں۔

لہٰذا استدعا ہے کہ ریکارڈ کے مطابق جلد از جلد {{verification_purpose}} مکمل فرما کر جاری کیا جائے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد/بنت {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط: ________________________`,
    body_en: `To,
The Controller of Examinations / Registrar,
{{institution_name}}, {{city}}.

Subject: APPLICATION FOR {{verification_purpose}}

Respected Sir,
I, {{applicant_name}} S/O, D/O {{father_name}}, CNIC No. {{cnic}}, am a graduate of {{institution_name}} ({{degree_reg_details}}).

1. That for employment, higher education, or foreign credential evaluation purposes, I urgently require {{verification_purpose}}.
2. Fee Challan reference: {{challan_ref}}. Attested copies of relevant degrees, transcripts, and CNIC are enclosed herewith.

It is kindly requested that {{verification_purpose}} may be processed and issued from official records at the earliest.

Dated: {{date}}

Applicant: {{applicant_name}} S/O, D/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature: ________________________`,
  },
  {
    id: 'tpl-edu-06-study-gap-affidavit',
    category_id: 'cat-education',
    title: 'Educational Study Gap Affidavit (Admission / Visa / Scholarship)',
    title_ur: 'تعلیمی وقفہ (Study Gap) کا بیانِ حلفی برائے داخلہ و ویزا',
    description: 'Solemn affidavit explaining an academic gap period between qualifications and affirming good character & non-involvement in unlawful activities.',
    description_ur: 'میٹرک، انٹر یا بیچلرز کے درمیان تعلیمی وقفہ (Gap Year) کی وضاحت اور حسنِ کردار کے لیے یونیورسٹی داخلہ یا ویزا کا بیانِ حلفی۔',
    display_order: 6,
    fields: [
      F.text('target_university', 'Target University / Institution / Embassy', 'متعلقہ یونیورسٹی / ادارہ / سفارتخانہ', 'e.g. University of Engineering & Technology', 'مثلاً: انجینئرنگ یونیورسٹی / کالج'),
      F.text('last_qualification', 'Last Qualification & Passing Year', 'آخری ڈگری اور پاس کرنے کا سال', 'e.g. F.Sc Pre-Engineering (2023)', 'مثلاً: ایف ایس سی (2023)'),
      F.text('gap_period', 'Study Gap Period', 'تعلیمی وقفہ کا دورانیہ', 'e.g. September 2023 to August 2025', 'مثلاً: ستمبر 2023 تا اگست 2025'),
      F.textarea('gap_reason', 'Reason & Activity During Gap Period', 'وقفہ کی وجہ اور اس دوران مصروفیت', 'e.g. Entry test preparation, short IT course, family/medical reasons, or work experience', 'مثلاً: انٹری ٹیسٹ تیاری، مختصر کورس، گھریلو یا طبی وجوہات'),
      F.applicantName('Student / Deponent Full Name', 'طالب علم / محلف کا نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے تعلیمی وقفہ (Study Gap Affidavit)

منکہ {{applicant_name}} ولد/بنت {{father_name}} شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، {{city}}، بقائم ہوش و حواس حلفاً بیان کرتا/کرتی ہوں:

1۔ یہ کہ من محلف نے آخری تعلیمی سند {{last_qualification}} حاصل کی تھی اور اب {{target_university}} میں داخلے کا خواہشمند ہے۔
2۔ یہ کہ {{gap_period}} کے دوران میرے تعلیمی سلسلے میں وقفہ (Study Gap) آیا جس کی اصل وجہ یہ تھی: {{gap_reason}}۔
3۔ یہ کہ اس تمام تعلیمی وقفے کے دوران میں کسی بھی تعلیمی ادارے سے خارج یا نااہل قرار نہیں دیا گیا، نہ ہی کسی غیر قانونی، فوجداری یا تخریبی سرگرمی میں ملوث رہا ہوں۔
4۔ یہ کہ اگر میرا یہ بیان غلط ثابت ہو تو ادارہ میرا داخلہ منسوخ کرنے کا مکمل مجاز ہوگا۔

مورخہ: {{date}}

محلف / اقرار کنندہ: {{applicant_name}} ولد/بنت {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
دستخط: ________________________`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

STUDY GAP AFFIDAVIT

I, {{applicant_name}} S/O, D/O {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{city}}, do hereby solemnly affirm and declare on oath as under:

1. That I completed my last qualification, {{last_qualification}}, and am seeking admission at {{target_university}}.
2. That there was an academic gap during {{gap_period}} owing to the following genuine reason: {{gap_reason}}.
3. That during the entire gap period, I was never expelled or rusticated from any educational institution nor involved in any unlawful, criminal, or disciplinary misconduct.
4. That if any statement made herein is found false, the institution shall have full right to cancel my admission.

Verified on oath at {{city}} on {{date}}.

Deponent: {{applicant_name}} S/O, D/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Signature: ________________________`,
  },

  // =========================================================================
  // CATEGORY 17: AGRICULTURE & FARM LEASE DEEDS (cat-agriculture)
  // =========================================================================
  {
    id: 'tpl-agr-01-agricultural-land-lease-theka',
    category_id: 'cat-agriculture',
    title: 'Agricultural Land Lease Agreement (Theka Nama Zarai Zameen)',
    title_ur: 'زرعی زمین کا ٹھیکہ نامہ (معاہدہ کرایہ و کاشتکاری)',
    description: 'Comprehensive bilingual agricultural land lease contract (Theka Nama) with Khasra/Khewat details, annual lease rent, water/tubewell use, and return of possession.',
    description_ur: 'زرعی اراضی کے سالانہ یا کثیر سالہ ٹھیکہ نامہ کا مکمل معاہدہ مع کھاتہ/خسرہ نمبر، ٹھیکہ رقم، نہری/ٹیوب ویل پانی اور واپسی قبضہ کی شرائط۔',
    display_order: 1,
    fields: [
      F.applicantName('Landowner (Lessor / First Party) Name', 'مالک زمین (فریق اول) کا نام'),
      F.fatherName('Landowner Father Name', 'مالک زمین کی ولدیت'),
      F.cnic('Landowner CNIC', 'مالک زمین کا شناختی کارڈ'),
      F.mobile('Landowner Mobile', 'مالک زمین کا موبائل'),
      F.address('Landowner Address', 'مالک زمین کا پتہ'),
      F.party2Name('Lessee / Farmer (Second Party) Name', 'ٹھیکیدار / کاشتکار (فریق دوم) کا نام'),
      F.party2Father('Lessee Father Name', 'ٹھیکیدار کی ولدیت'),
      F.party2Cnic('Lessee CNIC', 'ٹھیکیدار کا شناختی کارڈ'),
      F.party2Mobile('Lessee Mobile', 'ٹھیکیدار کا موبائل'),
      F.party2Address('Lessee Address', 'ٹھیکیدار کا پتہ'),
      F.text('land_particulars', 'Mouza, Tehsil, Khewat/Khasra No. & Total Area', 'موضع، تحصیل، کھیوٹ/خسرہ نمبر اور کل رقبہ', 'e.g. Mouza Chak 42, Area 12 Acres (96 Kanals), Khewat #14', 'مثلاً: موضع چک 42، رقبہ 12 ایکڑ، کھیوٹ/خسرہ نمبر'),
      F.text('lease_duration', 'Lease Period (Start & End Date)', 'مدتِ ٹھیکہ (آغاز تا اختتام)', 'e.g. 1 Year (Kharif 2026 to Rabi 2027)', 'مثلاً: ایک سال (فصل خریف 2026 تا ربیع 2027)'),
      F.amount('annual_theka_amount', 'Total / Annual Lease Amount (PKR)', 'کل / سالانہ ٹھیکہ رقم (روپے)'),
      F.amount('advance_paid', 'Advance Received Today (PKR)', 'آج وصول شدہ پیشگی رقم (روپے)'),
      F.text('water_arrangement', 'Irrigation / Tubewell & Electricity Bill Terms', 'نہری پانی، ٹیوب ویل اور بجلی بل کی شرائط', 'e.g. Canal water + tubewell included; electricity bill paid by Lessee', 'مثلاً: نہری پانی و ٹیوب ویل شامل؛ بجلی بل ذمہ ٹھیکیدار'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ ٹھیکہ زرعی اراضی (Theka Nama)

یہ تحریری معاہدہ آج مورخہ {{date}} بمقام {{city}} درج ذیل فریقین کے مابین طے پایا:
فریق اول (مالک اراضی): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}}۔
فریق دوم (ٹھیکیدار / کاشتکار): {{party2_name}} ولد {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}}، موبائل {{party2_mobile}}، ساکن {{party2_address}}۔

1۔ تفصیلِ زرعی اراضی: {{land_particulars}}۔
2۔ مدتِ ٹھیکہ: فریق اول نے مذکورہ زرعی رقبہ برائے کاشتکاری مدت {{lease_duration}} کے لیے فریق دوم کو ٹھیکہ پر دیا ہے۔
3۔ رقمِ ٹھیکہ و ادائیگی: کل سالانہ ٹھیکہ مبلغ {{annual_theka_amount}} روپے طے پایا ہے جس میں سے مبلغ {{advance_paid}} روپے بطور پیشگی آج روبرو گواہان فریق اول نے وصول پا لیے ہیں اور بقیہ رقم طے شدہ قسط پر ادا کی جائے گی۔
4۔ آبپاشی و ٹیوب ویل: {{water_arrangement}}۔
5۔ شرائطِ کاشتکاری: فریق دوم زمین کو صرف جائز زرعی کاشت کے لیے استعمال کرے گا، درخت نہیں کاٹے گا، مٹی فروخت نہیں کرے گا اور نہ ہی زمین کسی تیسرے شخص کو آگے سب-لیز (Sub-lease) کرے گا۔
6۔ اختتامِ مدت پر قبضہ: مدت {{lease_duration}} مکمل ہونے پر فریق دوم بغیر کسی عذر کے زمین کا خالی اور ہموار قبضہ فریق اول کے حوالے کرنے کا پابند ہوگا۔

مورخہ: {{date}}

فریق اول (مالک اراضی): {{applicant_name}}        فریق دوم (ٹھیکیدار): {{party2_name}}
دستخط / انگوٹھا: ___________________             دستخط / انگوٹھا: ___________________

گواہ 1: {{witness1_details}}                     گواہ 2: {{witness2_details}}
دستخط: ___________________                       دستخط: ___________________`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

AGRICULTURAL LAND LEASE AGREEMENT (THEKA NAMA)

This Agreement is executed on {{date}} at {{city}} between:
First Party (Landowner / Lessor): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, Mobile {{mobile}}, R/O {{address}}.
Second Party (Lessee / Cultivator): {{party2_name}} S/O {{party2_father}}, CNIC No. {{party2_cnic}}, Mobile {{party2_mobile}}, R/O {{party2_address}}.

1. Land Particulars: {{land_particulars}}.
2. Lease Term: The Lessor hereby leases the said agricultural land strictly for cultivation for the period {{lease_duration}}.
3. Lease Consideration: The total/annual lease rent is fixed at PKR {{annual_theka_amount}}, out of which PKR {{advance_paid}} has been received today as advance before witnesses, and the balance shall be paid on the agreed installment schedule.
4. Irrigation & Tubewell Terms: {{water_arrangement}}.
5. Covenants: The Lessee shall use the land strictly for lawful agricultural crops, shall not cut standing trees, excavate/sell soil, or sub-lease the land to any third party.
6. Handover: Upon expiry of {{lease_duration}}, the Lessee shall peacefully hand back vacant and leveled possession of the land to the Lessor.

Dated: {{date}}

First Party (Landowner): {{applicant_name}}      Second Party (Lessee): {{party2_name}}
Signature / Thumb: ___________________           Signature / Thumb: ___________________

Witness 1: {{witness1_details}}                  Witness 2: {{witness2_details}}
Signature: ___________________                   Signature: ___________________`,
  },
  {
    id: 'tpl-agr-02-sharecropping-batai-nama',
    category_id: 'cat-agriculture',
    title: 'Agricultural Sharecropping Agreement (Batai Nama)',
    title_ur: 'زرعی بٹائی نامہ (فصل و اخراجات شراکت کا معاہدہ)',
    description: 'Bilateral sharecropping contract defining crop produce ratio (e.g., 50/50 or 1/3–2/3), seed/fertilizer/diesel cost sharing, and harvest division.',
    description_ur: 'مالک اراضی اور مزارع/کاشتکار کے مابین فصل کی تقسیم (نصف یا تہائی)، بیج، کھاد، سپرے، ڈیزل اخراجات اور محنت کا مکمل بٹائی نامہ۔',
    display_order: 2,
    fields: [
      F.applicantName('Landowner Name', 'مالک اراضی کا نام'),
      F.fatherName('Landowner Father Name', 'مالک اراضی کی ولدیت'),
      F.cnic('Landowner CNIC', 'مالک اراضی کا شناختی کارڈ'),
      F.address('Landowner Address', 'مالک اراضی کا پتہ'),
      F.party2Name('Sharecropper / Muzara Name', 'کاشتکار / مزارع کا نام'),
      F.party2Father('Sharecropper Father Name', 'کاشتکار کی ولدیت'),
      F.party2Cnic('Sharecropper CNIC', 'کاشتکار کا شناختی کارڈ'),
      F.party2Address('Sharecropper Address', 'کاشتکار کا پتہ'),
      F.text('land_particulars', 'Mouza, Khasra & Cultivable Area', 'موضع، خسرہ اور قابلِ کاشت رقبہ', 'e.g. Mouza Kotla, 8 Acres', 'مثلاً: موضع کوٹلہ، 8 ایکڑ'),
      F.text('crop_season', 'Crop Season / Duration', 'فصل / مدتِ بٹائی', 'e.g. Wheat & Rice Seasons 2026-27', 'مثلاً: فصل گندم و دھان 2026-27'),
      F.text('produce_ratio', 'Crop Division Ratio (Owner : Farmer)', 'فصل تقسیم کا تناسب (مالک : کاشتکار)', 'e.g. 50% Owner / 50% Farmer', 'مثلاً: 50 فیصد مالک / 50 فیصد کاشتکار'),
      F.textarea('input_cost_sharing', 'Seed, Fertilizer, Spray, Tractor & Water Cost Sharing', 'بیج، کھاد، سپرے، ٹریکٹر اور پانی اخراجات کی تقسیم', 'Specify which inputs are shared 50/50 and which labor is borne by Farmer', 'بیج، کھاد، سپرے اور ہل چلانے کے اخراجات کا تناسب لکھیں'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ بٹائی زرعی اراضی (Batai Nama)

یہ معاہدہ بٹائی آج مورخہ {{date}} بمقام {{city}} طے پایا:
فریق اول (مالک اراضی): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
فریق دوم (کاشتکار / مزارع): {{party2_name}} ولد {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} ساکن {{party2_address}}۔

1۔ تفصیلِ اراضی و مدت: اراضی {{land_particulars}} برائے سیزن/مدت {{crop_season}}۔
2۔ پیداوار کی تقسیم: کل زرعی پیداوار (اناج، بھوسہ/پٹھے وغیرہ) فریقین میں تناسب {{produce_ratio}} کے مطابق کھیت/کھلیان پر دونوں کی موجودگی میں تقسیم ہوگی۔
3۔ کاشتکاری اخراجات (بیج، کھاد، سپرے و آبپاشی):
{{input_cost_sharing}}
4۔ فریق دوم بروقت ہل چلانے، بوائی، آبپاشی، گوڈی اور فصل کی حفاظت کی مکمل ذمہ داری ادا کرے گا اور فریق اول کے علم کے بغیر فصل کی کٹائی یا فروخت نہیں کرے گا۔
5۔ یہ بٹائی معاہدہ محض مدت {{crop_season}} تک محدود ہے اور فریق دوم کو زمین پر کسی مستقل مزارعت یا ملکیت کا حق حاصل نہ ہوگا۔

مورخہ: {{date}}

فریق اول (مالک): {{applicant_name}}             فریق دوم (کاشتکار): {{party2_name}}
دستخط / انگوٹھا: ___________________            دستخط / انگوٹھا: ___________________
گواہ 1: {{witness1_details}}                    گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

AGRICULTURAL SHARECROPPING AGREEMENT (BATAI NAMA)

This Sharecropping Agreement is executed on {{date}} at {{city}} between:
First Party (Landowner): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Second Party (Sharecropper / Cultivator): {{party2_name}} S/O {{party2_father}}, CNIC No. {{party2_cnic}}, R/O {{party2_address}}.

1. Land & Season: Agricultural land {{land_particulars}} for the crop period {{crop_season}}.
2. Produce Division Ratio: Net agricultural produce shall be divided at harvest time in the presence of both parties in the ratio of {{produce_ratio}}.
3. Input & Expense Sharing:
{{input_cost_sharing}}
4. Cultivation Duties: The Sharecropper shall perform timely ploughing, sowing, irrigation, weeding, and crop protection, and shall not harvest or dispose of produce without notifying the Landowner.
5. This agreement is strictly limited to {{crop_season}} and confers no permanent tenancy or ownership rights upon the Sharecropper.

Dated: {{date}}

First Party (Landowner): {{applicant_name}}     Second Party (Sharecropper): {{party2_name}}
Signature / Thumb: ___________________          Signature / Thumb: ___________________
Witness 1: {{witness1_details}}                 Witness 2: {{witness2_details}}`,
  },
  {
    id: 'tpl-agr-03-tubewell-partnership-deed',
    category_id: 'cat-agriculture',
    title: 'Joint Tubewell Installation, Electricity Bill & Water Sharing Deed',
    title_ur: 'مشترکہ ٹیوب ویل تنصیب، بجلی بل اور پانی کی باری کا شراکت نامہ',
    description: 'Bilateral partnership deed for joint agricultural tubewell (electric/solar/diesel), capital share, repair costs, electricity bill payment, and irrigation turn schedule.',
    description_ur: 'مشترکہ زرعی ٹیوب ویل (بجلی، سولر یا ڈیزل) کی تنصیب، سرمایہ شراکت، مرمت، ماہانہ بجلی بل اور پانی کی باری (وارہ بندی) کا تحریری شراکت نامہ۔',
    display_order: 3,
    fields: [
      F.applicantName('Partner 1 Full Name', 'شریک اول کا نام'),
      F.fatherName('Partner 1 Father Name', 'شریک اول کی ولدیت'),
      F.cnic('Partner 1 CNIC', 'شریک اول کا شناختی کارڈ'),
      F.address('Partner 1 Address', 'شریک اول کا پتہ'),
      F.party2Name('Partner 2 Full Name', 'شریک دوم کا نام'),
      F.party2Father('Partner 2 Father Name', 'شریک دوم کی ولدیت'),
      F.party2Cnic('Partner 2 CNIC', 'شریک دوم کا شناختی کارڈ'),
      F.party2Address('Partner 2 Address', 'شریک دوم کا پتہ'),
      F.text('tubewell_location', 'Tubewell Location (Mouza / Khasra) & Type', 'ٹیوب ویل کا مقام (موضع/خسرہ) اور قسم', 'e.g. Mouza Chak 18, Khasra 104, 15 HP Solar/Electric Tubewell', 'مثلاً: موضع چک 18، خسرہ 104، 15 ہارس پاور سولر/بجلی ٹیوب ویل'),
      F.text('ownership_ratio', 'Ownership & Capital Share Ratio', 'ملکیت اور لاگت کا تناسب', 'e.g. 50% Partner 1 / 50% Partner 2', 'مثلاً: 50 فیصد شریک اول / 50 فیصد شریک دوم'),
      F.amount('total_cost', 'Total Installation Cost (PKR)', 'کل تنصیب لاگت (روپے)'),
      F.textarea('water_bill_rules', 'Water Turn Schedule, Electricity Bill & Maintenance Rules', 'پانی کی باری، بجلی بل اور مرمت کے قواعد', 'Specify weekly irrigation turns, bill splitting, and motor repair cost sharing', 'ہفتہ وار پانی کی باری، بجلی بل ادائیگی اور موٹر/پلیٹ مرمت کی شرائط لکھیں'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

شراکت نامہ مشترکہ زرعی ٹیوب ویل و تقسیمِ آب

یہ معاہدہ شراکت آج مورخہ {{date}} بمقام {{city}} طے پایا:
شریک اول: {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
شریک دوم: {{party2_name}} ولد {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} ساکن {{party2_address}}۔

1۔ مقام و نوعیت ٹیوب ویل: {{tubewell_location}}۔
2۔ کل لاگت و ملکیت کا تناسب: مذکورہ ٹیوب ویل (بورنگ، موٹر، پائپ، کمرہ/سولر پینلز) کی کل لاگت مبلغ {{total_cost}} روپے ہے جس میں فریقین کی ملکیت {{ownership_ratio}} کے تناسب سے مشترکہ ہے۔
3۔ پانی کی باری، بجلی بل اور مرمت کے اصول:
{{water_bill_rules}}
4۔ یہ کہ کوئی بھی شریک دوسرے شریک کی تحریری اجازت کے بغیر ٹیوب ویل کا کوئی پرزہ یا حصہ فروخت، منتقل یا بند نہیں کر سکے گا۔ اگر کوئی شریک اپنا حصہ فروخت کرنا چاہے تو پہلا حقِ خرید دوسرے شریک کو حاصل ہوگا۔
5۔ بجلی بل یا مرمت کے حصے کی ادائیگی میں مسلسل تاخیر پر متاثرہ شریک بقایا رقم وصول ہونے تک پانی کی باری معطل کرنے کا مجاز ہوگا۔

مورخہ: {{date}}

شریک اول: {{applicant_name}}                     شریک دوم: {{party2_name}}
دستخط / انگوٹھا: ___________________            دستخط / انگوٹھا: ___________________
گواہ 1: {{witness1_details}}                    گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

JOINT TUBEWELL PARTNERSHIP & WATER SHARING DEED

This Partnership Deed is executed on {{date}} at {{city}} between:
Partner 1: {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Partner 2: {{party2_name}} S/O {{party2_father}}, CNIC No. {{party2_cnic}}, R/O {{party2_address}}.

1. Tubewell Location & Specification: {{tubewell_location}}.
2. Total Cost & Ownership Share: Total capital cost is PKR {{total_cost}} (bore, motor, casing, room/solar system), jointly owned in the ratio of {{ownership_ratio}}.
3. Water Turns, Electricity Bills & Repair Rules:
{{water_bill_rules}}
4. Neither partner shall dismantle, obstruct, or transfer any equipment or share without prior written consent of the other; right of first refusal shall belong to the existing co-partner.
5. In case of default in electricity bill or repair contribution, the paying partner may suspend irrigation turns until dues are cleared.

Dated: {{date}}

Partner 1: {{applicant_name}}                   Partner 2: {{party2_name}}
Signature / Thumb: ___________________          Signature / Thumb: ___________________
Witness 1: {{witness1_details}}                 Witness 2: {{witness2_details}}`,
  },
  {
    id: 'tpl-agr-04-canal-water-warabandi-app',
    category_id: 'cat-agriculture',
    title: 'Application to SDO Irrigation for Canal Water / Warabandi & Watercourse Restoration',
    title_ur: 'نہری پانی کی وارہ بندی، کھالہ بحالی یا موگہ کی درخواست بخدمت ایس ڈی او انہار',
    description: 'Formal application to Sub-Divisional Canal Officer (SDO Irrigation / Deputy Collector) under the Canal & Drainage Act for Warabandi fixation or Khal restoration.',
    description_ur: 'محکمہ انہار (ایس ڈی او انہار / ڈپٹی کلکٹر) کے نام نہری پانی کی سرکاری وارہ بندی، کھالہ کی بحالی یا پانی چوری کے خلاف قانونی درخواست۔',
    display_order: 4,
    fields: [
      F.text('irrigation_office', 'Irrigation Sub-Division / Canal Office', 'محکمہ انہار سب ڈویژن / ڈویژن', 'e.g. SDO Irrigation Canal Sub-Division', 'مثلاً: ایس ڈی او انہار سب ڈویژن'),
      F.text('canal_mogha_details', 'Canal / Distributary Name & Outlet (Mogha) No.', 'نہر / راجباہ کا نام اور موگہ نمبر', 'e.g. Lower Bari Doab, Mogha No. 45-R', 'مثلاً: راجباہ / نہر کا نام، موگہ نمبر'),
      F.text('land_details', 'Mouza, Square/Killa No. & Command Area', 'موضع، مربع/قلعہ نمبر اور رقبہ', 'e.g. Mouza Chak 25, Square 12, Killa 1-8 (8 Acres)', 'مثلاً: موضع چک 25، مربع 12، قلعہ 1 تا 8'),
      F.select('request_nature', 'Relief Sought', 'درخواست کی نوعیت', ['Fixation / Amendment of Official Warabandi (Sec. 68)', 'Restoration of Demolished Watercourse (Khal)', 'Complaint Against Canal Water Theft / Obstruction']),
      F.textarea('facts_and_prayer', 'Facts & Opposite Party Details (if any)', 'تفصیلِ معاملہ اور مخالف فریق کے کوائف (اگر ہوں)', 'Describe irrigation difficulty, demolished khal, or obstruction details', 'نہری پانی کی رکاوٹ، کھالہ مسمار ہونے یا وارہ بندی تبدیلی کی تفصیل لکھیں'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.city(),
      F.date(),
    ],
    body_ur: `بخدمت جناب ایس ڈی او انہار / ڈپٹی کلکٹر (محکمہ آبپاشی)،
{{irrigation_office}}، ضلع {{city}}۔

عنوان: درخواست زیرِ کینال اینڈ ڈرینیج ایکٹ برائے {{request_nature}} ({{canal_mogha_details}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}}، موضع/رقبہ {{land_details}} کا مالک و کاشتکار اور موگہ {{canal_mogha_details}} کا حصہ دار ہے۔

1۔ یہ کہ سائل کی زرعی اراضی نہری پانی سے سیراب ہوتی ہے اور سائل باقاعدگی سے آبیانہ ادا کرتا ہے۔
2۔ تفصیلِ شکایت و استدعا:
{{facts_and_prayer}}
3۔ یہ کہ نہری پانی کی بندش/خرابی کی وجہ سے کھڑی فصلوں کو شدید نقصان پہنچنے کا اندیشہ ہے۔

لہٰذا استدعا ہے کہ نہری پٹواری/زیلدار سے موقع کی رپورٹ طلب فرما کر {{request_nature}} کے قانونی احکامات صادر فرمائے جائیں تاکہ سائل کی اراضی بروقت سیراب ہو سکے۔ عین نوازش ہوگی۔

مورخہ: {{date}}

العارض: {{applicant_name}} ولد {{father_name}}
شناختی کارڈ: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، {{city}}
دستخط / نشان انگوٹھا: ________________________`,
    body_en: `To,
The Sub-Divisional Canal Officer (SDO Irrigation) / Deputy Collector,
{{irrigation_office}}, District {{city}}.

Subject: APPLICATION UNDER THE CANAL & DRAINAGE ACT FOR {{request_nature}} ({{canal_mogha_details}})

Respected Sir,
I, {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, am a lawful landowner/cultivator of {{land_details}} and a shareholder on Outlet (Mogha) {{canal_mogha_details}}.

1. That my agricultural land falls within the command area of the said outlet and I regularly pay official Abiana charges.
2. Statement of Facts:
{{facts_and_prayer}}
3. That without prompt departmental intervention, my standing crops face severe irrigation damage.

It is therefore respectfully prayed that a spot report may kindly be called through the Canal Patwari/Zilladar and necessary orders for {{request_nature}} be passed strictly in accordance with law.

Dated: {{date}}

Applicant: {{applicant_name}} S/O {{father_name}}
CNIC: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, {{city}}
Signature / Thumb Impression: ________________________`,
  },
  {
    id: 'tpl-agr-05-orchard-standing-crop-sale',
    category_id: 'cat-agriculture',
    title: 'Fruit Orchard (Bagh) or Standing Crop Sale & Harvest Contract',
    title_ur: 'پھل دار باغ (آم / کینو / امرود) یا کھڑی فصل کی فروخت و ٹھیکہ معاہدہ',
    description: 'Contract for seasonal sale of fruit orchard (Mango, Kinnow, Guava) or standing crop with installment schedule, spraying/care duties, and harvest deadline.',
    description_ur: 'پھل دار باغ (آم، کینو، مالٹا، امرود) یا کھڑی فصل (گندم، کماد، مکئی) کے سیزنل ٹھیکہ و خریداری کا مکمل معاہدہ مع اقساط اور کٹائی میعاد۔',
    display_order: 5,
    fields: [
      F.applicantName('Orchard / Crop Owner Name', 'باغ / فصل مالک کا نام'),
      F.fatherName('Owner Father Name', 'مالک کی ولدیت'),
      F.cnic('Owner CNIC', 'مالک کا شناختی کارڈ'),
      F.address('Owner Address', 'مالک کا پتہ'),
      F.party2Name('Contractor / Buyer Name', 'ٹھیکیدار / خریدار کا نام'),
      F.party2Father('Buyer Father Name', 'خریدار کی ولدیت'),
      F.party2Cnic('Buyer CNIC', 'خریدار کا شناختی کارڈ'),
      F.party2Address('Buyer Address', 'خریدار کا پتہ'),
      F.text('orchard_details', 'Orchard / Crop Type, Location & Acreage', 'باغ / فصل کی قسم، مقام اور رقبہ', 'e.g. 5 Acre Kinnow Orchard (450 Trees) at Mouza Sargodha', 'مثلاً: 5 ایکڑ کینو باغ (450 پودے) بمقام موضع سرگودھا'),
      F.text('harvest_deadline', 'Season & Final Harvest / Vacating Date', 'سیزن اور پھل توڑنے / کٹائی کی آخری تاریخ', 'e.g. Season 2026-27 ending 31-03-2027', 'مثلاً: سیزن 2026-27 آخری تاریخ 31-03-2027'),
      F.amount('total_contract_price', 'Total Contract Price (PKR)', 'کل طے شدہ ٹھیکہ رقم (روپے)'),
      F.amount('bayana_paid', 'Bayana / Advance Paid Today (PKR)', 'آج وصول شدہ بیعانہ رقم (روپے)'),
      F.textarea('care_payment_terms', 'Installment Dates, Spray, Water & Watchman Terms', 'اقساط کی تاریخیں، سپرے، پانی اور چوکیداری کی شرائط', 'Detail remaining payment dates and responsibility for spraying, pruning, and irrigation', 'بقیہ اقساط کی تاریخیں، سپرے، پانی اور درختوں کی حفاظت کی شرائط لکھیں'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ فروخت / ٹھیکہ پھل دار باغ و کھڑی فصل

یہ تحریری معاہدہ آج مورخہ {{date}} بمقام {{city}} طے پایا:
فریق اول (مالک باغ/فصل): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
فریق دوم (خریدار/ٹھیکیدار): {{party2_name}} ولد {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} ساکن {{party2_address}}۔

1۔ تفصیلِ باغ / فصل: {{orchard_details}}۔
2۔ کل رقم و بیعانہ: مذکورہ سیزن ({{harvest_deadline}}) کا کل سودا مبلغ {{total_contract_price}} روپے میں طے پایا ہے جس میں سے مبلغ {{bayana_paid}} روپے بطور بیعانہ آج فریق اول نے وصول پا لیے ہیں۔
3۔ اقساط اور نگہداشت کی شرائط:
{{care_payment_terms}}
4۔ یہ کہ فریق دوم پھل توڑنے یا فصل کٹائی کے دوران درختوں کی شاخوں کو نقصان نہیں پہنچائے گا اور مقررہ آخری تاریخ ({{harvest_deadline}}) تک باغ/کھیت خالی کر دے گا۔
5۔ یہ کہ بقیہ رقم کی ادائیگی سے قبل پھل یا فصل کی آخری ترسیل روکنے کا حق فریق اول کو حاصل ہوگا۔

مورخہ: {{date}}

فریق اول (مالک): {{applicant_name}}             فریق دوم (خریدار): {{party2_name}}
دستخط / انگوٹھا: ___________________            دستخط / انگوٹھا: ___________________
گواہ 1: {{witness1_details}}                    گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

FRUIT ORCHARD / STANDING CROP SALE & HARVEST CONTRACT

This Contract is made on {{date}} at {{city}} between:
First Party (Owner): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Second Party (Buyer / Contractor): {{party2_name}} S/O {{party2_father}}, CNIC No. {{party2_cnic}}, R/O {{party2_address}}.

1. Orchard / Crop Particulars: {{orchard_details}}.
2. Consideration: The seasonal fruit/crop for {{harvest_deadline}} is sold for a total sum of PKR {{total_contract_price}}, out of which PKR {{bayana_paid}} has been paid today as Bayana/advance.
3. Payment Schedule, Spray & Maintenance Terms:
{{care_payment_terms}}
4. The Buyer shall take due care not to damage trees or branches during harvesting and shall complete harvesting and vacate the orchard/field on or before {{harvest_deadline}}.
5. The Owner reserves the right to withhold final dispatch of harvest until all agreed installments are cleared.

Dated: {{date}}

First Party (Owner): {{applicant_name}}         Second Party (Buyer): {{party2_name}}
Signature / Thumb: ___________________          Signature / Thumb: ___________________
Witness 1: {{witness1_details}}                 Witness 2: {{witness2_details}}`,
  },
  {
    id: 'tpl-agr-06-agricultural-machinery-hire',
    category_id: 'cat-agriculture',
    title: 'Tractor, Harvester & Agricultural Machinery Seasonal Hire Agreement',
    title_ur: 'ٹریکٹر، ہارویسٹر اور زرعی مشینری سیزنل کرایہ / ٹھیکہ معاہدہ',
    description: 'Agreement for seasonal hire or per-acre harvesting/ploughing contract of Tractor, Combine Harvester, Laser Leveler, or Thresher.',
    description_ur: 'ٹریکٹر، کمبائن ہارویسٹر، لیزر لیولر یا تھریشر کے سیزنل کرایہ یا فی ایکڑ کٹائی/ہل ٹھیکہ کا مکمل معاہدہ۔',
    display_order: 6,
    fields: [
      F.applicantName('Machinery Owner Name', 'مشینری مالک کا نام'),
      F.fatherName('Owner Father Name', 'مالک کی ولدیت'),
      F.cnic('Owner CNIC', 'مالک کا شناختی کارڈ'),
      F.address('Owner Address', 'مالک کا پتہ'),
      F.party2Name('Hirer / Farm Manager Name', 'کرایہ دار / فارم مالک کا نام'),
      F.party2Father('Hirer Father Name', 'کرایہ دار کی ولدیت'),
      F.party2Cnic('Hirer CNIC', 'کرایہ دار کا شناختی کارڈ'),
      F.party2Address('Hirer Address', 'کرایہ دار کا پتہ'),
      F.text('machinery_specs', 'Machine Type, Model & Registration / Chassis No.', 'مشینری کی قسم، ماڈل اور رجسٹریشن/چیسز نمبر', 'e.g. Massey Ferguson 385 (2024) + Trolley / New Holland Harvester', 'مثلاً: میسی فرگوسن 385 یا کمبائن ہارویسٹر'),
      F.text('hire_rate_duration', 'Rate (Per Acre / Per Month) & Season Duration', 'کرایہ ریٹ (فی ایکڑ / ماہانہ) اور مدت', 'e.g. PKR 4,500 per acre for 40 acres / 2 months', 'مثلاً: 4,500 روپے فی ایکڑ یا 2 ماہ سیزن'),
      F.amount('advance_amount', 'Advance Paid (PKR)', 'پیشگی ادائیگی (روپے)'),
      F.textarea('fuel_operator_terms', 'Diesel, Operator Salary & Repair Responsibility', 'ڈیزل، ڈرائیور تنخواہ اور مرمت کی ذمہ داری', 'Specify who supplies diesel, driver wages, and liability for damage', 'ڈیزل، آپریٹر کی اجرت اور ٹوٹ پھوٹ کی ذمہ داری واضح کریں'),
      F.witness1(),
      F.witness2(),
      F.city(),
      F.date(),
    ],
    body_ur: `بسم اللہ الرحمٰن الرحیم

معاہدہ کرایہ / ٹھیکہ ٹریکٹر، ہارویسٹر و زرعی مشینری

یہ تحریری معاہدہ آج مورخہ {{date}} بمقام {{city}} طے پایا:
فریق اول (مالک مشینری): {{applicant_name}} ولد {{father_name}} شناختی کارڈ نمبر {{cnic}} ساکن {{address}}۔
فریق دوم (کرایہ دار / کاشتکار): {{party2_name}} ولد {{party2_father}} شناختی کارڈ نمبر {{party2_cnic}} ساکن {{party2_address}}۔

1۔ تفصیلِ مشینری: {{machinery_specs}}۔
2۔ ریٹ و مدت: {{hire_rate_duration}}۔ آج مبلغ {{advance_amount}} روپے بطور پیشگی ادا کر دیے گئے ہیں اور بقیہ حساب کام کی تکمیل پر فوری چکایا جائے گا۔
3۔ ڈیزل، ڈرائیور اور مرمت کی شرائط:
{{fuel_operator_terms}}
4۔ یہ کہ فریق دوم مشینری کی حفاظت کا ذمہ دار ہوگا، کسی غیر قانونی سرگرمی میں استعمال نہیں کرے گا اور مدت ختم ہونے پر مشینری درست حالت میں فریق اول کے حوالے کرے گا۔

مورخہ: {{date}}

فریق اول (مالک مشینری): {{applicant_name}}       فریق دوم (کرایہ دار): {{party2_name}}
دستخط / انگوٹھا: ___________________             دستخط / انگوٹھا: ___________________
گواہ 1: {{witness1_details}}                     گواہ 2: {{witness2_details}}`,
    body_en: `IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL

TRACTOR, HARVESTER & AGRICULTURAL MACHINERY HIRE AGREEMENT

This Agreement is made on {{date}} at {{city}} between:
First Party (Machinery Owner): {{applicant_name}} S/O {{father_name}}, CNIC No. {{cnic}}, R/O {{address}}.
Second Party (Hirer / Farm Owner): {{party2_name}} S/O {{party2_father}}, CNIC No. {{party2_cnic}}, R/O {{party2_address}}.

1. Machinery Details: {{machinery_specs}}.
2. Hire Rate & Term: {{hire_rate_duration}}. An advance of PKR {{advance_amount}} has been paid today and the balance shall be settled upon completion of work.
3. Fuel, Operator & Maintenance Terms:
{{fuel_operator_terms}}
4. The Hirer shall ensure safe custody of the machinery, shall not use it for any unlawful purpose, and shall return it in sound working order upon completion of the agreed period.

Dated: {{date}}

First Party (Owner): {{applicant_name}}          Second Party (Hirer): {{party2_name}}
Signature / Thumb: ___________________           Signature / Thumb: ___________________
Witness 1: {{witness1_details}}                  Witness 2: {{witness2_details}}`,
  },
];

export const NEW_PORTAL_CATEGORIES_13_TO_17_TEMPLATES: LegalFormTemplate[] = SPECS.map((spec) => ({
  id: spec.id,
  category_id: spec.category_id,
  subcategory_id: '',
  title: spec.title,
  title_ur: spec.title_ur,
  description: spec.description,
  description_ur: spec.description_ur,
  language: 'ur',
  default_template_lang: 'ur',
  version: 1,
  is_active: true,
  workflow_status: 'published',
  display_order: spec.display_order,
  fixed_legal_text: spec.body_ur,
  body_template_ur: spec.body_ur,
  body_template_en: spec.body_en,
  template_variants: [
    {
      id: `${spec.id}::ur`,
      label: 'Standard Urdu Legal Draft',
      label_ur: 'مکمل اردو قانونی مسودہ',
      language: 'ur',
      body_text: spec.body_ur,
      is_default: true,
    },
    {
      id: `${spec.id}::en`,
      label: 'Standard English Legal Draft',
      label_ur: 'مکمل انگریزی قانونی مسودہ',
      language: 'en',
      body_text: spec.body_en,
      is_default: false,
    },
  ],
  fields: spec.fields,
  shared_with_vendors: true,
  shared_with_normal_users: true,
  created_at: '2026-12-11T00:00:00.000Z',
  updated_at: '2026-12-11T00:00:00.000Z',
}));

export const NEW_PORTAL_CATEGORIES_13_TO_17_IDS = [
  'cat-utilities',
  'cat-police-fia',
  'cat-family-uc',
  'cat-education',
  'cat-agriculture',
] as const;
