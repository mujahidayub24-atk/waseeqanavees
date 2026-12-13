import { FormField, LegalFormTemplate } from '../types';

export const CATEGORY_18_ID = 'cat-govt-complaints' as const;

interface GovtComplaintDraftSpec {
  id: string;
  display_order: number;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  fields: FormField[];
  body_ur: string;
  body_en: string;
}

const F = {
  applicantName: (
    label = 'Applicant / Complainant Full Name',
    label_ur = 'درخواست گزار / سائل کا مکمل نام'
  ): FormField => ({
    id: 'f-applicant-name',
    label,
    label_ur,
    field_type: 'name',
    placeholder_key: 'applicant_name',
    placeholder: 'e.g. Muhammad Usman',
    placeholder_ur: 'مثلاً: محمد عثمان',
    required: true,
  }),
  fatherName: (
    label = 'Father / Husband Name',
    label_ur = 'ولدیت / زوجیت'
  ): FormField => ({
    id: 'f-father-name',
    label,
    label_ur,
    field_type: 'father_name',
    placeholder_key: 'father_name',
    placeholder: 'e.g. Abdul Majeed',
    placeholder_ur: 'مثلاً: عبدالمجید',
    required: true,
  }),
  cnic: (
    label = 'CNIC Number',
    label_ur = 'قومی شناختی کارڈ نمبر'
  ): FormField => ({
    id: 'f-cnic',
    label,
    label_ur,
    field_type: 'cnic',
    placeholder_key: 'cnic',
    placeholder: '35202-1234567-1',
    placeholder_ur: '35202-1234567-1',
    required: true,
  }),
  mobile: (
    label = 'Mobile / WhatsApp Number',
    label_ur = 'موبائل / رابطہ نمبر'
  ): FormField => ({
    id: 'f-mobile',
    label,
    label_ur,
    field_type: 'mobile',
    placeholder_key: 'mobile',
    placeholder: '0300-1234567',
    placeholder_ur: '0300-1234567',
    required: true,
  }),
  address: (
    label = 'Complete Postal / Residential Address',
    label_ur = 'مکمل رہائشی / ڈاک پتہ'
  ): FormField => ({
    id: 'f-address',
    label,
    label_ur,
    field_type: 'address',
    placeholder_key: 'address',
    placeholder: 'House, Street, Mohallah, Tehsil & District',
    placeholder_ur: 'مکان، گلی، محلہ، تحصیل و ضلع',
    required: true,
  }),
  district: (
    label = 'District / City',
    label_ur = 'ضلع / شہر'
  ): FormField => ({
    id: 'f-district',
    label,
    label_ur,
    field_type: 'short_text',
    placeholder_key: 'district',
    placeholder: 'e.g. Lahore / Rawalpindi / Attock',
    placeholder_ur: 'مثلاً: لاہور / راولپنڈی / اٹک',
    required: true,
  }),
  date: (label = 'Application Date', label_ur = 'تاریخ درخواست'): FormField => ({
    id: 'f-date',
    label,
    label_ur,
    field_type: 'date',
    placeholder_key: 'date',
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
  amount: (
    key: string,
    label: string,
    label_ur: string,
    placeholder = 'e.g. 500',
    placeholder_ur = 'مثلاً: 500',
    required = true
  ): FormField => ({
    id: `f-${key}`,
    label,
    label_ur,
    field_type: 'amount',
    placeholder_key: key,
    placeholder,
    placeholder_ur,
    required,
  }),
  dropdown: (
    key: string,
    label: string,
    label_ur: string,
    options: string[],
    required = true
  ): FormField => ({
    id: `f-${key}`,
    label,
    label_ur,
    field_type: 'dropdown',
    placeholder_key: key,
    options,
    required,
  }),
};

const SPECS: GovtComplaintDraftSpec[] = [
  // =========================================================================
  // GROUP A (1-10): GENERAL APPLICATIONS TO GOVERNMENT DEPARTMENTS
  // =========================================================================
  {
    id: 'tpl-cat18-01-general-govt-officer',
    display_order: 1,
    title: 'General Application to a Government Officer',
    title_ur: 'سرکاری افسر کو عمومی درخواست',
    description:
      'Formal bilingual application addressed to any federal, provincial, or district government officer for official requests, redressal, or administrative action.',
    description_ur:
      'کسی بھی وفاقی، صوبائی یا ضلعی سرکاری افسر کو سرکاری کام، گزارش یا انتظامی کارروائی کے لیے باقاعدہ درخواست۔',
    fields: [
      F.text('officer_designation', 'Officer Designation', 'سرکاری افسر کا عہدہ', 'e.g. Director / Tehsildar / Executive Officer', 'مثلاً: ڈائریکٹر / تحصیلدار / ایگزیکٹو آفیسر'),
      F.text('department_name', 'Government Department & Office', 'محکمہ اور دفتر کا نام', 'e.g. Health / Education / Revenue Department', 'مثلاً: محکمہ صحت / تعلیم / مال'),
      F.district(),
      F.text('subject_line', 'Application Subject', 'عنوانِ درخواست', 'e.g. Issuance of Official Certificate / Administrative Relief', 'مثلاً: سرکاری سرٹیفکیٹ کے اجراء / انتظامی کارروائی بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('reference_no', 'Previous Diary / File No. (Optional)', 'سابقہ ڈائری / فائل نمبر (اختیاری)', 'e.g. Diary No. 1420', 'مثلاً: ڈائری نمبر 1420', false),
      F.textarea('facts_details', 'Detailed Statement of Request', 'درخواست کی مکمل تفصیل', 'Explain your matter clearly with dates and facts...', 'اپنے معاملے کی مکمل تفصیل تاریخوں اور حقائق کے ساتھ تحریر کریں...'),
      F.textarea('relief_sought', 'Specific Relief / Action Requested', 'مطلوبہ کارروائی / استدعا', 'Specify the exact order or action you request...', 'جو کارروائی یا حکم مطلوب ہو وہ واضح طور پر لکھیں...'),
      F.text('enclosures', 'Attached Documents (Optional)', 'منسلک دستاویزات (اختیاری)', 'Copy of CNIC, relevant receipts/letters', 'شناختی کارڈ کی کاپی، متعلقہ رسیدیں یا کاغذات', false),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{officer_designation}} صاحب،
{{department_name}}، {{district}}۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کا مستقل رہائشی اور قانون پسند شہری ہے۔

1. معاملہ کی تفصیل اور حقائق:
{{facts_details}}

2. سابقہ حوالہ / ڈائری نمبر (اگر کوئی ہو): {{reference_no}}

3. سائل کا مطالبہ مکمل طور پر قانون، ضابطے اور انصاف کے تقاضوں کے عین مطابق ہے اور ضروری تصدیقی کاغذات درخواست ہذا کے ہمراہ منسلک کیے جا رہے ہیں۔

استدعا:
لہٰذا جنابِ عالیٰ سے مودبانہ استدعا ہے کہ سائل کی درخواست پر ہمدردانہ و فوری غور فرماتے ہوئے حسبِ ذیل قانونی کارروائی کا حکم صادر فرمایا جائے:
{{relief_sought}}

منسلکات: {{enclosures}}

عین نوازش ہوگی۔

مورخہ: {{date}}

العارض / درخواست گزار:
نام: {{applicant_name}}
ولدیت / زوجیت: {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}
دستخط / انگوٹھا: ______________________`,
    body_en: `To,
The {{officer_designation}},
{{department_name}}, {{district}}.

Subject: {{subject_line}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, bearing CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, am a law-abiding citizen and submit this formal application for your kind consideration:

1. Facts and Particulars of the Matter:
{{facts_details}}

2. Previous Reference / Diary No. (if any): {{reference_no}}

3. That the request is strictly lawful, genuine, and supported by the attached documentary record.

Prayer:
It is therefore respectfully prayed that immediate and lawful action may kindly be ordered as follows:
{{relief_sought}}

Enclosures: {{enclosures}}

Thanking you in anticipation.

Date: {{date}}

Yours obediently,
Applicant Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Contact No.: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-02-deputy-commissioner',
    display_order: 2,
    title: 'Application to the Deputy Commissioner (DC)',
    title_ur: 'ڈپٹی کمشنر کو درخواست',
    description:
      'Formal petition to the Deputy Commissioner (DC) regarding district administrative affairs, revenue/civic issues, NOCs, public safety, or departmental directions.',
    description_ur:
      'ڈپٹی کمشنر (DC) صاحب کو ضلعی انتظامی امور، عوامی مسائل، این او سی، نرخنامہ یا متعلقہ محکمے کو احکامات جاری کروانے کی درخواست۔',
    fields: [
      F.district('District Name', 'ضلع کا نام'),
      F.text('tehsil', 'Tehsil / Sub-Division', 'تحصیل / سب ڈویژن', 'e.g. Tehsil Model Town / Hazro', 'مثلاً: تحصیل ماڈل ٹاؤن / حضرو'),
      F.dropdown('matter_type', 'Nature of Matter', 'معاملے کی نوعیت', [
        'Administrative Relief / انتظامی معاملہ',
        'Public Welfare & Civic Issue / عوامی فلاح و سہولت',
        'Revenue / Land Record Matter / محکمہ مال و اراضی',
        'Price Control / Encroachment / گراں فروشی یا تجاوزات',
        'NOC / Permission / این او سی یا اجازت نامہ',
        'Other Official Matter / دیگر سرکاری معاملہ',
      ]),
      F.text('subject_line', 'Subject of Application', 'عنوانِ درخواست', 'e.g. Intervention for Resolution of Public / Administrative Issue', 'مثلاً: ضلعی انتظامی مسئلے کے حل اور ضروری کارروائی بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('concerned_dept', 'Concerned Local Department / Officer (if any)', 'متعلقہ مقامی محکمہ / افسر (اگر کوئی ہو)', 'e.g. Municipal Committee / Revenue Office', 'مثلاً: میونسپل کمیٹی / دفتر تحصیلدار', false),
      F.textarea('facts_details', 'Complete Facts of the Case', 'معاملے کے مکمل حقائق', 'State full details of the problem and prior steps taken...', 'مسئلے کی مکمل تفصیل اور سابقہ کوششیں تحریر کریں...'),
      F.textarea('relief_sought', 'Relief / Direction Requested from DC', 'ڈپٹی کمشنر صاحب سے مطلوبہ حکم', 'e.g. Direct concerned AC/department to inspect and resolve...', 'مثلاً: متعلقہ اسسٹنٹ کمشنر / محکمے کو فوری کارروائی کا حکم دیا جائے...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب ڈپٹی کمشنر (Deputy Commissioner) صاحب،
ضلع {{district}}۔

عنوان: {{subject_line}} ({{matter_type}})

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، تحصیل {{tehsil}}، ضلع {{district}} کا مستقل رہائشی ہے۔

1. متعلقہ محکمہ / دفتر: {{concerned_dept}}

2. معاملے کی تفصیل:
{{facts_details}}

3. سائل کی گزارش عوامی مفاد اور قانونی حق کے تحت ہے اور ضلعی انتظامیہ کی فوری مداخلت کے بغیر مسئلے کا حل ممکن نہیں ہے۔

استدعا:
لہٰذا جناب ڈپٹی کمشنر صاحب سے مودبانہ استدعا ہے کہ معاملے کا فوری نوٹس لیتے ہوئے درج ذیل احکامات جاری فرمائے جائیں:
{{relief_sought}}

سائل کے شناختی کارڈ کی نقل اور متعلقہ شواہد لفِ درخواست ہیں۔

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}، تحصیل {{tehsil}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Deputy Commissioner,
District {{district}}.

Subject: {{subject_line}} ({{matter_type}})

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, Tehsil {{tehsil}}, District {{district}}, bring the following urgent matter to your kind notice:

1. Concerned Local Department / Office: {{concerned_dept}}

2. Detailed Facts of the Matter:
{{facts_details}}

3. That the issue requires prompt administrative intervention from the Office of the Deputy Commissioner in the interest of justice and public welfare.

Prayer:
It is therefore respectfully prayed that kind orders/directions may be issued as under:
{{relief_sought}}

Copy of CNIC and supporting documents are attached herewith.

Date: {{date}}

Respectfully submitted,
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}, Tehsil {{tehsil}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-03-assistant-commissioner',
    display_order: 3,
    title: 'Application to the Assistant Commissioner (AC)',
    title_ur: 'اسسٹنٹ کمشنر کو درخواست',
    description:
      'Official application to the Assistant Commissioner (AC) at Tehsil/Sub-Division level for administrative relief, verification, anti-encroachment, or civic redressal.',
    description_ur:
      'تحصیل/سب ڈویژن کی سطح پر اسسٹنٹ کمشنر (AC) صاحب کو انتظامی ریلیف، تصدیق، تجاوزات کے خاتمے یا مقامی محکموں کی کارروائی بابت درخواست۔',
    fields: [
      F.text('tehsil', 'Tehsil / Sub-Division', 'تحصیل / سب ڈویژن', 'e.g. Tehsil Cantt / Hazro / Gujar Khan', 'مثلاً: تحصیل کینٹ / حضرو / گوجر خان'),
      F.district(),
      F.text('subject_line', 'Application Subject', 'عنوانِ درخواست', 'e.g. Removal of Encroachment / Administrative Verification', 'مثلاً: ناجائز تجاوزات کے خاتمے / انتظامی تصدیق بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('location_area', 'Relevant Mouza / Area / Market', 'متعلقہ موضع / علاقہ / بازار', 'e.g. Main Bazar / Mouza...', 'مثلاً: مین بازار / موضع...'),
      F.textarea('facts_details', 'Statement of Facts', 'تفصیلِ حقائق', 'Explain the local issue, dates, and persons/office involved...', 'مقامی معاملے، تاریخ اور متعلقہ افراد یا دفتر کی تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Action Requested from AC', 'اسسٹنٹ کمشنر صاحب سے مطلوبہ کارروائی', 'Specify the inspection, report, or order sought...', 'موقع معائنہ، رپورٹ یا مطلوبہ حکم کی تفصیل لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب اسسٹنٹ کمشنر (Assistant Commissioner) صاحب،
تحصیل {{tehsil}}، ضلع {{district}}۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، تحصیل {{tehsil}}، ضلع {{district}} کا مستقل شہری ہے۔

1. متعلقہ علاقہ / مقام: {{location_area}}

2. مکمل تفصیل:
{{facts_details}}

3. مذکورہ معاملہ تحصیل انتظامیہ کے دائرہ اختیار میں آتا ہے اور فوری توجہ کا متقاضی ہے۔

استدعا:
لہٰذا جناب اسسٹنٹ کمشنر صاحب سے استدعا ہے کہ موقع کی تصدیق یا متعلقہ عملے سے رپورٹ طلب فرماتے ہوئے درج ذیل کارروائی عمل میں لائی جائے:
{{relief_sought}}

عین نوازش ہوگی۔

مورخہ: {{date}}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The Assistant Commissioner,
Tehsil {{tehsil}}, District {{district}}.

Subject: {{subject_line}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, residing at {{address}}, Tehsil {{tehsil}}, District {{district}}, submit as follows:

1. Relevant Area / Location: {{location_area}}

2. Statement of Facts:
{{facts_details}}

3. That the matter falls directly within the administrative jurisdiction of Tehsil {{tehsil}} and requires timely intervention.

Prayer:
It is respectfully prayed that spot inspection / report from the concerned staff may be called and the following lawful action be taken:
{{relief_sought}}

Thanking you.

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-04-district-administration',
    display_order: 4,
    title: 'Application to the District Administration',
    title_ur: 'ڈسٹرکٹ ایڈمنسٹریشن کو درخواست',
    description:
      'Application to the District Administration (DC / ADC General / ADC Revenue) for coordinated inter-departmental civic, regulatory, or public interest matters.',
    description_ur:
      'ڈسٹرکٹ ایڈمنسٹریشن (ضلعی انتظامیہ / اے ڈی سی جنرل) کو بین المحکماتی عوامی مسائل، صفائی، ٹریفک، قیمتوں یا ضلعی سہولیات بابت درخواست۔',
    fields: [
      F.district(),
      F.text('wing_officer', 'Target Wing / Officer', 'متعلقہ شعبہ / افسر', 'e.g. Additional Deputy Commissioner (General) / District Administration', 'مثلاً: ایڈیشنل ڈپٹی کمشنر (جنرل) / ضلعی انتظامیہ'),
      F.text('subject_line', 'Subject', 'عنوانِ درخواست', 'e.g. Coordinated Civic Redressal in Mohallah/Ward', 'مثلاً: محلہ/وارڈ کے مشترکہ عوامی مسئلے کے حل بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('affected_area', 'Affected Area / Union Council / Ward', 'متاثرہ علاقہ / یونین کونسل / وارڈ', 'e.g. UC 14, Ward 5', 'مثلاً: یونین کونسل 14، وارڈ 5'),
      F.textarea('facts_details', 'Issue & Public Impact Details', 'مسئلے اور عوامی مشکلات کی تفصیل', 'Describe the administrative issue and affected citizens...', 'انتظامی مسئلے اور متاثرہ شہریوں کی مشکلات کی تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Requested Administrative Action', 'مطلوبہ انتظامی اقدامات', 'State the coordination or action requested...', 'متعلقہ محکموں سے مطلوبہ کارروائی تحریر کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{wing_officer}}،
ڈسٹرکٹ ایڈمنسٹریشن (ضلعی انتظامیہ)، ضلع {{district}}۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، علاقہ {{affected_area}}، ضلع {{district}} کا رہائشی ہے۔

1. متاثرہ علاقہ / یونین کونسل: {{affected_area}}

2. مسئلے کی مکمل تفصیل:
{{facts_details}}

3. مذکورہ معاملے سے مقامی شہریوں کو شدید دشواری کا سامنا ہے اور ضلعی انتظامیہ کے زیرِ نگرانی متعلقہ محکموں کی مشترکہ کارروائی ضروری ہے۔

استدعا:
لہٰذا ضلعی انتظامیہ {{district}} سے استدعا ہے کہ اس عوامی مسئلے کا نوٹس لیتے ہوئے درج ذیل اقدامات کا حکم جاری فرمایا جائے:
{{relief_sought}}

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{wing_officer}},
District Administration, District {{district}}.

Subject: {{subject_line}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, Area {{affected_area}}, District {{district}}, respectfully submit this application on behalf of myself and affected residents:

1. Affected Area / Union Council: {{affected_area}}

2. Particulars of the Issue:
{{facts_details}}

3. That citizens of the area are facing serious hardship, requiring coordinated intervention by the District Administration.

Prayer:
It is respectfully prayed that District Administration {{district}} may kindly issue directions for the following measures:
{{relief_sought}}

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-05-commissioner-office',
    display_order: 5,
    title: 'Application to the Commissioner Office',
    title_ur: 'کمشنر آفس کو درخواست',
    description:
      'Petition or representation to the Divisional Commissioner regarding unresolved district issues, supervisory intervention, or administrative review.',
    description_ur:
      'ڈویژنل کمشنر آفس کو ضلعی سطح پر حل نہ ہونے والے معاملات، نگرانی، انکوائری یا انتظامی ریلیف کے لیے باقاعدہ درخواست۔',
    fields: [
      F.text('division_name', 'Division Name', 'ڈویژن کا نام', 'e.g. Rawalpindi / Lahore / Multan Division', 'مثلاً: راولپنڈی / لاہور / ملتان ڈویژن'),
      F.district(),
      F.text('subject_line', 'Subject of Application', 'عنوانِ درخواست', 'e.g. Supervisory Intervention Regarding Unresolved District Matter', 'مثلاً: ضلعی سطح پر التواء کا شکار معاملے میں فوری مداخلت بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('prior_office_ref', 'Previous Application / District Office Reference', 'سابقہ درخواست / ضلعی دفتر کا حوالہ', 'e.g. DC Office Diary No. 890 dated 12-04-2026', 'مثلاً: ڈی سی آفس ڈائری نمبر 890 مورخہ 12-04-2026', false),
      F.textarea('facts_details', 'Facts & Grounds for Approaching Commissioner', 'حقائق اور کمشنر آفس سے رجوع کی وجوہات', 'Detail the facts and why divisional intervention is required...', 'معاملے کے حقائق اور ڈویژنل سطح پر مداخلت کی وجوہات بیان کریں...'),
      F.textarea('relief_sought', 'Relief Requested', 'مطلوبہ ریلیف / استدعا', 'Specify the supervisory order or inquiry sought...', 'مطلوبہ حکم یا انکوائری کی تفصیل تحریر کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب کمشنر (Commissioner) صاحب،
{{division_name}}۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کا مستقل رہائشی ہے۔

1. سابقہ درخواست / ضلعی دفتر کا حوالہ: {{prior_office_ref}}

2. حقائق اور وجوہات:
{{facts_details}}

3. ضلعی سطح پر سائل کی شنوائی نہ ہونے یا غیر ضروری تاخیر کے باعث سائل مجبوراً جناب کمشنر صاحب کے روبرو حاضر ہوا ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے مودبانہ استدعا ہے کہ بطور ڈویژنل سربراہ معاملے کی رپورٹ طلب فرما کر درج ذیل قانونی و انتظامی احکامات صادر فرمائے جائیں:
{{relief_sought}}

مورخہ: {{date}}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Commissioner,
{{division_name}}.

Subject: {{subject_line}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, invoke your supervisory jurisdiction on the following grounds:

1. Prior Application / District Reference: {{prior_office_ref}}

2. Facts and Grounds:
{{facts_details}}

3. That despite earlier submissions at the district level, the grievance remains unresolved, compelling me to approach the Office of the Divisional Commissioner.

Prayer:
It is therefore respectfully prayed that a report may kindly be called from the concerned district authority and the following lawful relief be granted:
{{relief_sought}}

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-06-secretary-department',
    display_order: 6,
    title: 'Application to the Secretary of Concerned Department',
    title_ur: 'سیکرٹری متعلقہ محکمہ کو درخواست',
    description:
      'Formal departmental representation to a Provincial or Federal Secretary regarding policy compliance, departmental appeal, service/citizen grievances, or administrative orders.',
    description_ur:
      'صوبائی یا وفاقی سیکرٹری متعلقہ محکمہ کو محکمانہ ریلیف، پالیسی پر عملدرآمد یا ماتحت دفتر کی شکایت بابت باقاعدہ درخواست۔',
    fields: [
      F.text('department_name', 'Ministry / Provincial Department Name', 'وزارت / صوبائی محکمہ کا نام', 'e.g. School Education / Local Government / Irrigation Department', 'مثلاً: محکمہ تعلیم / لوکل گورنمنٹ / انہار'),
      F.text('government_seat', 'Government / Secretariat City', 'حکومت / سیکرٹریٹ شہر', 'e.g. Government of Punjab, Lahore / Government of Pakistan, Islamabad', 'مثلاً: حکومت پنجاب، لاہور / حکومت پاکستان، اسلام آباد'),
      F.text('subject_line', 'Subject', 'عنوانِ درخواست', 'e.g. Departmental Representation for Redressal of Grievance', 'مثلاً: محکمانہ شکایت کے ازالے اور ضروری احکامات بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.district(),
      F.text('subordinate_office', 'Subordinate / Field Office Involved', 'متعلقہ ماتحت دفتر', 'e.g. District Office / Directorate', 'مثلاً: ضلعی دفتر / ڈائریکٹوریٹ'),
      F.textarea('facts_details', 'Detailed Background & Legal/Policy Grounds', 'تفصیلی پس منظر اور قانونی/پالیسی وجوہات', 'Explain all facts, rules/policies, and prior correspondence...', 'تمام حقائق، پالیسی نکات اور سابقہ خط و کتابت کی تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Relief Requested from the Secretary', 'سیکرٹری صاحب سے مطلوبہ حکم', 'Specify exact administrative direction sought...', 'مطلوبہ محکمانہ حکم واضح طور پر لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب سیکرٹری صاحب،
{{department_name}}، {{government_seat}}۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کا شہری ہے۔

1. متعلقہ ماتحت دفتر: {{subordinate_office}}

2. پس منظر اور حقائق:
{{facts_details}}

3. سائل نے ماتحت دفتر سے رجوع کیا تاہم محکمانہ پالیسی اور قانون کے مطابق اب تک مناسب کارروائی عمل میں نہیں لائی گئی۔

استدعا:
لہٰذا جناب سیکرٹری صاحب سے مودبانہ استدعا ہے کہ محکمانہ قواعد و ضوابط کے تحت فوری نوٹس لیتے ہوئے درج ذیل احکامات جاری فرمائے جائیں:
{{relief_sought}}

متعلقہ نقول و ثبوت درخواست کے ہمراہ منسلک ہیں۔

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Secretary,
{{department_name}}, {{government_seat}}.

Subject: {{subject_line}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, submit this departmental representation for your kind consideration:

1. Concerned Subordinate / Field Office: {{subordinate_office}}

2. Facts and Policy / Legal Grounds:
{{facts_details}}

3. That despite approaching the subordinate office, lawful action in accordance with departmental rules and policy has not been completed.

Prayer:
It is therefore respectfully prayed that kind directions may be issued under relevant departmental rules as follows:
{{relief_sought}}

Relevant copies and supporting documents are attached herewith.

Date: {{date}}

Respectfully submitted,
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-07-chief-secretary',
    display_order: 7,
    title: 'Application to the Chief Secretary',
    title_ur: 'چیف سیکرٹری کو درخواست',
    description:
      'High-level administrative petition to the Provincial Chief Secretary for urgent governance intervention, inter-departmental deadlock, or serious public grievance.',
    description_ur:
      'صوبائی چیف سیکرٹری صاحب کو سنگین انتظامی معاملات، بین المحکماتی رکاوٹ یا عوامی شکایت پر فوری صوبائی مداخلت کی درخواست۔',
    fields: [
      F.dropdown('province_name', 'Province', 'صوبہ', [
        'Punjab / پنجاب',
        'Sindh / سندھ',
        'Khyber Pakhtunkhwa / خیبر پختونخوا',
        'Balochistan / بلوچستان',
        'Gilgit-Baltistan / گلگت بلتستان',
        'Azad Jammu & Kashmir / آزاد جموں و کشمیر',
      ]),
      F.text('subject_line', 'Subject of Petition', 'عنوانِ درخواست', 'e.g. Urgent Administrative Intervention Regarding Departmental Inaction', 'مثلاً: محکمانہ عدم کارروائی اور سنگین عوامی شکایت پر فوری مداخلت بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.district(),
      F.text('departments_involved', 'Department(s) / Authority Involved', 'متعلقہ محکمہ / ادارے', 'e.g. Revenue & Local Government', 'مثلاً: محکمہ مال و لوکل گورنمنٹ'),
      F.textarea('facts_details', 'Detailed Facts & Escalation History', 'مکمل حقائق اور سابقہ کارروائی کا خلاصہ', 'State facts, earlier applications to DC/Secretary, and urgency...', 'مکمل حقائق، سابقہ درخواستوں اور معاملے کی سنگینی کا بیان لکھیں...'),
      F.textarea('relief_sought', 'Specific Directions Requested', 'مطلوبہ احکامات / استدعا', 'Specify the inquiry or directive sought from the Chief Secretary...', 'چیف سیکرٹری صاحب سے مطلوبہ انکوائری یا حکم تحریر کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب چیف سیکرٹری (Chief Secretary) صاحب،
حکومتِ {{province_name}}، سول سیکرٹریٹ۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
نہایت ادب سے گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کا مستقل شہری ہے۔

1. متعلقہ محکمہ / ادارے: {{departments_involved}}

2. حقائق اور سابقہ کوششیں:
{{facts_details}}

3. متعلقہ ضلعی و محکمانہ فورمز سے رجوع کے باوجود قانونی حق تلفی اور انتظامی تاخیر کا ازالہ نہیں ہو سکا، جس کے باعث صوبے کے اعلیٰ ترین انتظامی سربراہ سے رجوع کرنا ناگزیر ہو گیا ہے۔

استدعا:
لہٰذا جناب چیف سیکرٹری صاحب سے مودبانہ استدعا ہے کہ معاملے کی فوری انکوائری / نگرانی فرماتے ہوئے درج ذیل احکامات جاری فرمائے جائیں:
{{relief_sought}}

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Chief Secretary,
Government of {{province_name}}, Civil Secretariat.

Subject: {{subject_line}}

Respected Sir / Madam,

It is most respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, bring the following serious administrative matter to your urgent attention:

1. Concerned Department(s) / Authorities: {{departments_involved}}

2. Facts and Prior Escalation History:
{{facts_details}}

3. That despite pursuing remedies at district and departmental levels, the grievance remains unaddressed, necessitating urgent intervention at the level of the Chief Secretary.

Prayer:
It is therefore respectfully prayed that a high-level inquiry/monitoring direction may kindly be issued for the following relief:
{{relief_sought}}

Date: {{date}}

Yours faithfully,
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-08-cm-complaint-cell',
    display_order: 8,
    title: 'Application to the Chief Minister Complaint Cell',
    title_ur: 'وزیراعلیٰ شکایات سیل کو درخواست',
    description:
      'Citizen grievance petition addressed to the Chief Minister Complaint Cell for swift provincial redressal, relief, or departmental accountability.',
    description_ur:
      'وزیراعلیٰ شکایات سیل (CM Complaint Cell) کو فوری عوامی ریلیف، انصاف اور صوبائی محکمے کے خلاف شکایت کے ازالے کی درخواست۔',
    fields: [
      F.dropdown('province_name', 'Province', 'صوبہ', [
        'Punjab / پنجاب',
        'Sindh / سندھ',
        'Khyber Pakhtunkhwa / خیبر پختونخوا',
        'Balochistan / بلوچستان',
      ]),
      F.text('subject_line', 'Complaint / Request Subject', 'عنوانِ شکایت / درخواست', 'e.g. Public Grievance Against Delay & Injustice in Local Office', 'مثلاً: مقامی سرکاری دفتر میں تاخیر اور ناانصافی کے ازالے بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.district(),
      F.text('against_department', 'Concerned Provincial Department / Officer', 'متعلقہ صوبائی محکمہ / افسر', 'e.g. Local Police / Revenue / Municipal / Health Dept', 'مثلاً: پولیس / ریونیو / میونسپل / محکمہ صحت'),
      F.textarea('facts_details', 'Detailed Complaint / Facts', 'شکایت اور حقائق کی مکمل تفصیل', 'Narrate the complete issue clearly with dates and evidence...', 'پورا واقعہ، تاریخیں اور شواہد واضح طور پر تحریر کریں...'),
      F.textarea('relief_sought', 'Relief Requested from CM Complaint Cell', 'وزیراعلیٰ شکایات سیل سے مطلوبہ کارروائی', 'Specify the relief or action requested...', 'جو ریلیف یا کارروائی مطلوب ہو وہ لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب انچارج، وزیراعلیٰ شکایات سیل (Chief Minister Complaint Cell)،
حکومتِ {{province_name}}، وزیراعلیٰ سیکرٹریٹ۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کا غریب/قانون پسند شہری ہے۔

1. متعلقہ محکمہ / دفتر: {{against_department}}

2. شکایت اور حقائق کی تفصیل:
{{facts_details}}

3. سائل کو اپنے جائز اور قانونی حق کے حصول میں شدید مشکلات اور تاخیر کا سامنا ہے اور وزیراعلیٰ صاحب کے عوامی شکایات سیل سے فوری داد رسی کی امید ہے۔

استدعا:
لہٰذا وزیراعلیٰ شکایات سیل سے مودبانہ استدعا ہے کہ شکایت ہذا کو درج کر کے متعلقہ حکام کو درج ذیل فوری کارروائی کا پابند بنایا جائے:
{{relief_sought}}

مورخہ: {{date}}

العارض / شکایت کنندہ:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل / واٹس ایپ نمبر: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The In-Charge, Chief Minister's Complaint Cell,
Chief Minister's Secretariat, Government of {{province_name}}.

Subject: {{subject_line}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, submit this public grievance for urgent redressal:

1. Concerned Department / Office: {{against_department}}

2. Detailed Facts of the Complaint:
{{facts_details}}

3. That I am facing grave hardship in securing my lawful right and respectfully seek timely intervention through the Chief Minister's Complaint Cell.

Prayer:
It is therefore prayed that this complaint may be registered and strict directions issued to the concerned authorities for the following relief:
{{relief_sought}}

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile / WhatsApp No.: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-09-pm-complaint-cell',
    display_order: 9,
    title: "Application to the Prime Minister's Complaint Cell (PMDU)",
    title_ur: 'وزیراعظم پاکستان شکایات سیل کو درخواست',
    description:
      'Formal citizen complaint addressed to the Prime Minister Performance Delivery Unit (PMDU / Pakistan Citizen Portal) for federal or national-level grievance redressal.',
    description_ur:
      'وزیراعظم پاکستان شکایات سیل (PMDU / پاکستان سٹیزن پورٹل) کو وفاقی محکموں یا اہم عوامی شکایات کے فوری حل کے لیے درخواست۔',
    fields: [
      F.text('subject_line', 'Complaint Subject', 'عنوانِ شکایت', 'e.g. Grievance Against Federal Agency / Public Service Failure', 'مثلاً: وفاقی ادارے / عوامی شکایت کے فوری ازالے بابت'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.text('email_address', 'Email Address (Optional)', 'ای میل ایڈریس (اختیاری)', 'e.g. citizen@example.com', 'مثلاً: citizen@example.com', false),
      F.address(),
      F.district(),
      F.text('target_agency', 'Federal / Provincial Department Involved', 'متعلقہ وفاقی یا صوبائی محکمہ', 'e.g. NADRA / WAPDA / SNGPL / FBR / Passport Office', 'مثلاً: نادرا / واپڈا / سوئی گیس / ایف بی آر / پاسپورٹ آفس'),
      F.text('portal_tracking_id', 'Pakistan Citizen Portal Tracking ID (if any)', 'پاکستان سٹیزن پورٹل ٹریکنگ آئی ڈی (اگر کوئی ہو)', 'e.g. PCP-2026-10245', 'مثلاً: PCP-2026-10245', false),
      F.textarea('facts_details', 'Complete Complaint Details', 'شکایت کی مکمل تفصیل', 'Provide chronological facts, dates, and reference numbers...', 'واقعات کی ترتیب وار تفصیل، تاریخیں اور حوالہ نمبر لکھیں...'),
      F.textarea('relief_sought', 'Expected Redressal / Relief', 'مطلوبہ ازالہ / استدعا', 'Specify the exact solution or accountability action requested...', 'مطلوبہ حل یا قانونی کارروائی واضح طور پر بیان کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب انچارج، وزیراعظم پاکستان شکایات سیل (PMDU / Prime Minister's Public Affairs & Grievances Wing)،
وزیراعظم ہاؤس، اسلام آباد۔

عنوان: {{subject_line}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، پاکستان کا ایک ذمہ دار شہری ہے۔

1. متعلقہ وفاقی / صوبائی ادارہ: {{target_agency}}
2. پاکستان سٹیزن پورٹل ٹریکنگ آئی ڈی (اگر کوئی ہو): {{portal_tracking_id}}

3. شکایت کی مکمل تفصیل:
{{facts_details}}

4. سائل نے متعلقہ دفتر میں بارہا گزارش کی مگر تسلی بخش قانونی کارروائی نہ ہو سکی، جس پر وزیراعظم پاکستان کے شکایات سیل سے رجوع کیا جا رہا ہے۔

استدعا:
لہٰذا وزیراعظم پاکستان شکایات سیل سے مودبانہ استدعا ہے کہ شکایت ہذا پر فوری نوٹس لیتے ہوئے متعلقہ حکام کو درج ذیل کارروائی کا پابند کیا جائے:
{{relief_sought}}

مورخہ: {{date}}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}} | ای میل: {{email_address}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The In-Charge, Prime Minister's Complaint Cell (PMDU / Public Affairs & Grievances Wing),
Prime Minister's Office, Islamabad.

Subject: {{subject_line}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, submit this citizen grievance for urgent intervention:

1. Concerned Federal / Provincial Agency: {{target_agency}}
2. Pakistan Citizen Portal Tracking ID (if any): {{portal_tracking_id}}

3. Complete Statement of Grievance:
{{facts_details}}

4. That despite repeated requests at the relevant department, my lawful grievance remains unresolved, prompting this formal submission to the Prime Minister's Complaint Cell.

Prayer:
It is therefore respectfully prayed that urgent directions may be issued to the concerned authority for the following redressal:
{{relief_sought}}

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}} | Email: {{email_address}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-10-pending-official-work',
    display_order: 10,
    title: 'Application for Completion of Pending Official Work',
    title_ur: 'سرکاری دفتر میں زیر التوا کام مکمل کروانے کی درخواست',
    description:
      'Reminder and formal follow-up application requesting expedited completion of a pending file, application, verification, or issuance stuck in a government office.',
    description_ur:
      'کسی سرکاری دفتر میں طویل عرصے سے زیر التوا فائل، درخواست، تصدیق یا سرٹیفکیٹ کے فوری اجراء اور تکمیل کے لیے یاددہانی درخواست۔',
    fields: [
      F.text('officer_designation', 'Head of Office / Officer Designation', 'دفتر کے سربراہ / افسر کا عہدہ', 'e.g. Assistant Director / Tehsildar / Executive Engineer', 'مثلاً: اسسٹنٹ ڈائریکٹر / تحصیلدار / ایکسین'),
      F.text('department_name', 'Department & Office Name', 'محکمہ اور دفتر کا نام', 'e.g. Municipal Committee / Excise Office / Revenue Office', 'مثلاً: میونسپل کمیٹی / ایکسائز آفس / دفتر مال'),
      F.district(),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('diary_file_no', 'Original Diary / Application / File Number', 'اصل ڈائری / درخواست / فائل نمبر', 'e.g. Diary No. 2458', 'مثلاً: ڈائری نمبر 2458'),
      F.text('submission_date', 'Original Submission Date', 'اصل درخواست جمع کرانے کی تاریخ', 'e.g. 15-01-2026', 'مثلاً: 15-01-2026'),
      F.text('pending_work_title', 'Nature of Pending Work', 'زیر التوا کام کی نوعیت', 'e.g. Issuance of NOC / Mutation / Pension Case / Verification', 'مثلاً: این او سی کا اجراء / انتقال / پنشن کیس / تصدیق'),
      F.textarea('delay_details', 'Details of Pendency & Follow-ups', 'التواء اور سابقہ پیروی کی تفصیل', 'Mention all visits, completed requirements, and current status...', 'مکمل کیے گئے لوازمات، دفتر کے چکروں اور موجودہ صورتحال کی تفصیل لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{officer_designation}} صاحب،
{{department_name}}، {{district}}۔

عنوان: زیر التوا سرکاری کام ({{pending_work_title}}) کی فوری تکمیل بابت — ڈائری/فائل نمبر {{diary_file_no}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} نے آپ کے دفتر میں مورخہ {{submission_date}} کو بابت "{{pending_work_title}}" باقاعدہ درخواست زیر ڈائری/فائل نمبر {{diary_file_no}} جمع کروائی تھی۔

1. سائل نے محکمہ کے تمام مطلوبہ کاغذات، فیس اور قانونی لوازمات بروقت مکمل کر دیے تھے۔
2. التواء کی صورتحال:
{{delay_details}}
3. مقررہ وقت گزر جانے کے باوجود مذکورہ فائل/کام تاحال نامکمل اور زیر التوا ہے جس سے سائل کو ذہنی اذیت اور مالی نقصان کا سامنا ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے مودبانہ استدعا ہے کہ متعلقہ برانچ/کلرک کو فوری ہدایت فرمائی جائے کہ سائل کا زیر التوا کام (ڈائری/فائل نمبر {{diary_file_no}}) ترجیحی بنیادوں پر مکمل کر کے تحریری اطلاع فراہم کی جائے۔

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{officer_designation}},
{{department_name}}, {{district}}.

Subject: Urgent Completion of Pending Official Work ({{pending_work_title}}) — Diary / File No. {{diary_file_no}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, submitted an application on {{submission_date}} regarding "{{pending_work_title}}" vide Diary / File No. {{diary_file_no}}.

1. All required documents, fees, and codal formalities were duly fulfilled on time.
2. Status of Pendency:
{{delay_details}}
3. Despite the lapse of considerable time, the matter remains pending without lawful justification, causing undue hardship.

Prayer:
It is respectfully prayed that the concerned branch/dealing official may kindly be directed to finalize the pending case (Diary / File No. {{diary_file_no}}) on a priority basis and intimate the outcome in writing.

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },

  // =========================================================================
  // GROUP B (11-18): PUBLIC COMPLAINTS & COMPLAINTS AGAINST OFFICIALS
  // =========================================================================
  {
    id: 'tpl-cat18-11-complaint-against-department',
    display_order: 11,
    title: 'Complaint Against a Government Department',
    title_ur: 'سرکاری محکمے کے خلاف شکایت',
    description:
      'Formal public complaint against systemic failure, maladministration, or non-performance of a government department submitted to higher supervisory authority.',
    description_ur:
      'کسی سرکاری محکمے کی نااہلی، بدانتظامی یا عوامی فرائض کی عدم ادائیگی کے خلاف اعلیٰ حکام کو باقاعدہ شکایت۔',
    fields: [
      F.text('authority_to', 'Supervisory Authority Addressed', 'اعلیٰ افسر / اتھارٹی کا نام', 'e.g. Deputy Commissioner / Secretary / Commissioner', 'مثلاً: ڈپٹی کمشنر / سیکرٹری / کمشنر'),
      F.district(),
      F.text('respondent_dept', 'Department Complained Against', 'جس محکمے کے خلاف شکایت ہے', 'e.g. Municipal Services / Water Supply / Health Dept', 'مثلاً: میونسپل سروسز / واٹر سپلائی / محکمہ صحت'),
      F.text('office_branch', 'Specific Office / Branch Location', 'متعلقہ دفتر / برانچ کا مقام', 'e.g. Tehsil Office / Sub-Division No. 2', 'مثلاً: تحصیل آفس / سب ڈویژن نمبر 2'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('complaint_facts', 'Detailed Grounds of Complaint', 'شکایت کی مکمل وجوہات و شواہد', 'State specific dates, failures, and documentary proof...', 'مخصوص تاریخوں، کوتاہیوں اور شواہد کی تفصیل تحریر کریں...'),
      F.textarea('relief_sought', 'Corrective Action Requested', 'مطلوبہ اصلاحی و تادیبی کارروائی', 'Specify inquiry, departmental action, and public relief...', 'انکوائری، محکمانہ کارروائی اور عوامی ریلیف کی تفصیل لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
{{district}}۔

عنوان: {{respondent_dept}} ({{office_branch}}) کی بدانتظامی اور غفلت کے خلاف باقاعدہ شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، {{respondent_dept}} ({{office_branch}}) کے خلاف درج ذیل شکایت پیش کرتا ہے:

1. شکایت کے حقائق اور تفصیل:
{{complaint_facts}}

2. مذکورہ محکمہ اپنے قانونی فرائض کی انجام دہی میں مسلسل ناکام رہا ہے، جس سے سائل اور عام شہریوں کے بنیادی حقوق متاثر ہو رہے ہیں۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ {{respondent_dept}} ({{office_branch}}) کے خلاف شفاف انکوائری کروا کر درج ذیل اصلاحی و قانونی کارروائی عمل میں لائی جائے:
{{relief_sought}}

مورخہ: {{date}}

شکایت کنندہ:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
{{district}}.

Subject: Formal Complaint Against Maladministration & Failure of {{respondent_dept}} ({{office_branch}})

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, hereby lodge a formal complaint against {{respondent_dept}} ({{office_branch}}) on the following grounds:

1. Detailed Facts & Evidence:
{{complaint_facts}}

2. That the respondent department has persistently failed to perform its statutory obligations, adversely affecting citizens' rights and public service delivery.

Prayer:
It is respectfully prayed that an impartial inquiry may be initiated against {{respondent_dept}} ({{office_branch}}) and the following corrective action be ordered:
{{relief_sought}}

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-12-officer-negligence',
    display_order: 12,
    title: 'Complaint Against Negligence of a Government Officer',
    title_ur: 'سرکاری افسر کی غفلت کے خلاف شکایت',
    description:
      'Formal complaint seeking inquiry and disciplinary proceedings against a public officer for gross negligence, carelessness, or breach of official duty.',
    description_ur:
      'کسی سرکاری افسر کی سنگین غفلت، لاپرواہی یا فرائض منصبی میں کوتاہی کے خلاف محکمانہ انکوائری اور کارروائی کی شکایت۔',
    fields: [
      F.text('authority_to', 'Senior Controlling Officer / Authority', 'اعلیٰ افسر / کنٹرولنگ اتھارٹی', 'e.g. Secretary / Commissioner / Deputy Commissioner', 'مثلاً: سیکرٹری / کمشنر / ڈپٹی کمشنر'),
      F.district(),
      F.text('accused_officer_name', 'Name of Concerned Officer', 'متعلقہ افسر کا نام', 'e.g. Mr. ...', 'مثلاً: جناب ...'),
      F.text('accused_designation', 'Officer Designation & Posting', 'افسر کا عہدہ اور تعیناتی', 'e.g. Tehsildar / SDO / Deputy Director', 'مثلاً: تحصیلدار / ایس ڈی او / ڈپٹی ڈائریکٹر'),
      F.text('incident_date', 'Date(s) of Negligent Act', 'غفلت کی تاریخ / مدت', 'e.g. 10-03-2026 to 25-04-2026', 'مثلاً: 10-03-2026 تا 25-04-2026'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('negligence_details', 'Specific Details of Negligence & Loss Caused', 'غفلت اور نقصان کی مکمل تفصیل', 'Describe exact negligent omission/act and resulting harm...', 'افسر کی مخصوص غفلت، لاپرواہی اور اس سے ہونے والے نقصان کی تفصیل لکھیں...'),
      F.text('evidence_list', 'Supporting Evidence / File Reference', 'ثبوت اور حوالہ دستاویزات', 'e.g. Copy of receipts, diary no., site photos', 'مثلاً: رسیدیں، ڈائری نمبر، شواہد کی نقول', false),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
{{district}}۔

عنوان: {{accused_officer_name}} ({{accused_designation}}) کی سنگین غفلت اور فرائض میں کوتاہی کے خلاف شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، درج ذیل سنگین غفلت کی شکایت آپ کے نوٹس میں لانا چاہتا ہے:

1. ملوث افسر کا نام و عہدہ: {{accused_officer_name}}، {{accused_designation}}
2. واقعہ / غفلت کی تاریخ: {{incident_date}}

3. غفلت اور نقصان کی تفصیل:
{{negligence_details}}

4. شواہد / حوالہ: {{evidence_list}}

5. مذکورہ افسر کی غفلت سرکاری ملازمین کے قواعدِ انضباط (Efficiency & Discipline Rules) کی کھلی خلاف ورزی ہے جس سے سائل کو ناقابلِ تلافی نقصان پہنچا۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ مذکورہ افسر کے خلاف باقاعدہ محکمانہ انکوائری کروا کر قانونی کارروائی عمل میں لائی جائے اور سائل کے نقصان/معاملے کا فوری ازالہ فرمایا جائے۔

مورخہ: {{date}}

شکایت کنندہ:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
{{district}}.

Subject: Complaint Against Gross Negligence & Breach of Duty by {{accused_officer_name}} ({{accused_designation}})

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, respectfully lodge this complaint against official negligence:

1. Officer Complained Against: {{accused_officer_name}}, {{accused_designation}}
2. Date(s) of Negligence: {{incident_date}}

3. Particulars of Negligence and Resulting Harm:
{{negligence_details}}

4. Documentary Evidence / Reference: {{evidence_list}}

5. That such gross negligence violates applicable Civil Servants Efficiency and Discipline Rules and has caused serious prejudice to the complainant.

Prayer:
It is respectfully prayed that a formal departmental inquiry be ordered against the said officer, disciplinary action initiated under law, and the complainant's grievance redressed expeditiously.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-13-bribe-demand-complaint',
    display_order: 13,
    title: 'Complaint Against Demand for Bribe (Anti-Corruption)',
    title_ur: 'رشوت طلب کرنے کے خلاف شکایت',
    description:
      'Formal complaint to Anti-Corruption Establishment (ACE), FIA, or Department Head against an official demanding illegal gratification / bribe for official work.',
    description_ur:
      'محکمہ اینٹی کرپشن (ACE)، ایف آئی اے یا محکمانہ سربراہ کو سرکاری کام کے عوض رشوت / غیر قانونی رقم طلب کرنے کے خلاف شکایت۔',
    fields: [
      F.dropdown('forum_to', 'Authority / Anti-Corruption Forum', 'متعلقہ فورم / افسر', [
        'Director / Circle Officer, Anti-Corruption Establishment (ACE) / اینٹی کرپشن اسٹیبلشمنٹ',
        'Deputy Commissioner / Head of Department / ڈپٹی کمشنر یا محکمانہ سربراہ',
        'Director, FIA Anti-Corruption Circle / ایف آئی اے اینٹی کرپشن سرکل',
      ]),
      F.district(),
      F.text('accused_name', 'Accused Official Name', 'ملزم سرکاری اہلکار کا نام', 'e.g. Mr. ...', 'مثلاً: مسٹر ...'),
      F.text('accused_designation', 'Designation & Department', 'عہدہ اور محکمہ', 'e.g. Clerk / Patwari / Inspector, Revenue Dept', 'مثلاً: کلرک / پٹواری / انسپکٹر، محکمہ مال'),
      F.amount('bribe_amount', 'Amount Demanded (PKR)', 'طلب کردہ رشوت کی رقم (روپے)', 'e.g. 25000', 'مثلاً: 25000'),
      F.text('incident_datetime', 'Date, Time & Place of Demand', 'مطالبے کی تاریخ، وقت اور مقام', 'e.g. 05-05-2026 at 11:30 AM, Room No. 4', 'مثلاً: 05-05-2026 بوقت 11:30 بجے، کمرہ نمبر 4'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('incident_details', 'Complete Account of Bribe Demand', 'رشوت طلبی کے واقعے کی مکمل تفصیل', 'State your lawful pending work, exact words/demand, and any witnesses or recordings...', 'اپنے جائز سرکاری کام، رشوت کے مطالبے، گواہان یا شواہد کی مکمل تفصیل لکھیں...'),
      F.text('witnesses', 'Witnesses / Proof (Optional)', 'گواہان / شواہد (اختیاری)', 'Names of witnesses or call/message record', 'گواہان کے نام یا کال/پیغام ریکارڈ', false),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{forum_to}}،
ضلع {{district}}۔

عنوان: سرکاری کام کے عوض مبلغ {{bribe_amount}} روپے رشوت طلب کرنے کے خلاف قانونی کارروائی کی درخواست

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، درج ذیل سنگین بدعنوانی کی شکایت پیش کرتا ہے:

1. ملزم اہلکار: {{accused_name}}، عہدہ: {{accused_designation}}
2. طلب کردہ غیر قانونی رقم (رشوت): مبلغ {{bribe_amount}} روپے
3. تاریخ، وقت و مقامِ مطالبہ: {{incident_datetime}}

4. واقعے کی تفصیل:
{{incident_details}}

5. گواہان / شواہد: {{witnesses}}

6. سائل ایک قانون پسند شہری ہے اور کسی صورت رشوت دینے پر آمادہ نہیں۔ ملزم کا فعل تعزیراتِ پاکستان (دفعہ 161) اور انسدادِ بدعنوانی ایکٹ 1947 کے تحت قابلِ دست اندازی جرم ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ ملزم {{accused_name}} ({{accused_designation}}) کے خلاف فوری قانونی کارروائی / چھاپہ (Raid) یا مقدمہ درج فرما کر قرار واقعی سزا دلوائی جائے اور سائل کا جائز سرکاری کام بلا رکاوٹ مکمل کروایا جائے۔

مورخہ: {{date}}

درخواست گزار:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{forum_to}},
District {{district}}.

Subject: Formal Complaint Against Demand for Illegal Gratification (Bribe) of PKR {{bribe_amount}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, respectfully lodge this complaint regarding demand for bribe:

1. Accused Public Servant: {{accused_name}}, {{accused_designation}}
2. Bribe Amount Demanded: PKR {{bribe_amount}}
3. Date, Time & Place of Demand: {{incident_datetime}}

4. Detailed Narrative of the Incident:
{{incident_details}}

5. Witnesses / Available Evidence: {{witnesses}}

6. That I am a law-abiding citizen unwilling to pay illegal gratification. The demand constitutes a cognizable offence under Section 161 PPC read with Section 5(2) of the Prevention of Corruption Act, 1947.

Prayer:
It is respectfully prayed that immediate legal action / trap raid and registration of FIR/inquiry be initiated against {{accused_name}} ({{accused_designation}}), and my lawful official work be completed without harassment.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-14-official-rude-behavior',
    display_order: 14,
    title: 'Complaint Against Misconduct & Rude Behavior of Official',
    title_ur: 'سرکاری اہلکار کے ناروا رویے کے خلاف شکایت',
    description:
      'Formal complaint to the controlling officer against rude behavior, humiliation, verbal abuse, or misconduct by a government employee toward a visiting citizen.',
    description_ur:
      'سرکاری دفتر میں سائل کے ساتھ بدتمیزی، ناروا رویے، توہین آمیز سلوک یا نامناسب برتاؤ کرنے والے اہلکار کے خلاف محکمانہ شکایت۔',
    fields: [
      F.text('authority_to', 'Head of Department / Controlling Officer', 'دفتر کے سربراہ / اعلیٰ افسر', 'e.g. Medical Superintendent / Director / Deputy Commissioner', 'مثلاً: ایم ایس / ڈائریکٹر / ڈپٹی کمشنر'),
      F.text('department_name', 'Department & Office Name', 'محکمہ اور دفتر کا نام', 'e.g. NADRA / Hospital / Revenue / Utility Office', 'مثلاً: نادرا / ہسپتال / دفتر مال / یوٹیلٹی آفس'),
      F.district(),
      F.text('official_name', 'Employee Name / Counter Number', 'اہلکار کا نام یا کاؤنٹر نمبر', 'e.g. Mr. ... / Counter No. 3', 'مثلاً: جناب ... / کاؤنٹر نمبر 3'),
      F.text('official_designation', 'Designation (if known)', 'عہدہ (اگر معلوم ہو)', 'e.g. Junior Clerk / Dealing Official', 'مثلاً: جونیئر کلرک / ڈیلنگ کلرک', false),
      F.text('incident_datetime', 'Date & Time of Incident', 'واقعے کی تاریخ اور وقت', 'e.g. 08-05-2026 at 10:45 AM', 'مثلاً: 08-05-2026 بوقت 10:45 بجے'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('incident_details', 'Details of Misbehavior / Misconduct', 'ناروا رویے اور بدسلوکی کی تفصیل', 'Explain your visit purpose and exact misconduct faced...', 'دفتر آمد کا مقصد اور اہلکار کے ناروا رویے کی تفصیل لکھیں...'),
      F.text('witnesses', 'Witnesses / CCTV Availability (Optional)', 'گواہان یا سی سی ٹی وی کیمرہ (اختیاری)', 'e.g. Public present at Counter No. 3 / Office CCTV', 'مثلاً: کاؤنٹر نمبر 3 پر موجود شہری / دفتر کا سی سی ٹی وی', false),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
{{department_name}}، {{district}}۔

عنوان: سرکاری اہلکار {{official_name}} ({{official_designation}}) کے ناروا رویے اور بدسلوکی کے خلاف شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، مورخہ/بوقت {{incident_datetime}} اپنے جائز سرکاری کام کے سلسلے میں آپ کے زیرِ نگرانی دفتر حاضر ہوا۔

1. متعلقہ اہلکار: {{official_name}} ({{official_designation}})
2. واقعے کی تفصیل:
{{incident_details}}

3. گواہان / سی سی ٹی وی ریکارڈ: {{witnesses}}

4. سرکاری ملازم عوام کا خادم ہوتا ہے اور شہریوں کے ساتھ توہین آمیز یا ناروا رویہ سرکاری ضابطہ اخلاق (Code of Conduct) کی صریح خلاف ورزی ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ واقعے کی تحقیقات (بشمول دفتر کی CCTV فوٹیج) فرما کر مذکورہ اہلکار کے خلاف مناسب محکمانہ تادیبی کارروائی کی جائے اور آئندہ شہریوں کے ساتھ باعزت رویہ یقینی بنایا جائے۔

مورخہ: {{date}}

شکایت کنندہ:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
{{department_name}}, {{district}}.

Subject: Complaint Against Rude Behavior & Misconduct by {{official_name}} ({{official_designation}})

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, visited your office on {{incident_datetime}} in connection with a lawful official matter.

1. Official Complained Against: {{official_name}} ({{official_designation}})
2. Account of Misconduct:
{{incident_details}}

3. Witnesses / CCTV Availability: {{witnesses}}

4. That public servants are bound by the Civil Service Code of Conduct to treat citizens with courtesy and respect, and such humiliating behavior is wholly unacceptable.

Prayer:
It is respectfully prayed that an inquiry (including review of office CCTV footage, where available) may be conducted, appropriate disciplinary action taken against the official, and dignified public dealing ensured.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-15-official-delay-complaint',
    display_order: 15,
    title: 'Complaint Against Unnecessary Delay in Official Work',
    title_ur: 'سرکاری دفتر میں کام میں تاخیر کی شکایت',
    description:
      'Formal complaint to a superior officer regarding deliberate, unjustified delay or red-tapism in processing a citizen file beyond prescribed timelines.',
    description_ur:
      'کسی سرکاری دفتر میں مقررہ وقت سے زائد غیر ضروری تاخیر، ٹال مٹول اور فائل روکنے کے خلاف اعلیٰ افسر کو باقاعدہ شکایت۔',
    fields: [
      F.text('authority_to', 'Higher Authority / Controlling Officer', 'اعلیٰ افسر / کنٹرولنگ اتھارٹی', 'e.g. Deputy Commissioner / Regional Director / Secretary', 'مثلاً: ڈپٹی کمشنر / ریجنل ڈائریکٹر / سیکرٹری'),
      F.district(),
      F.text('delaying_office', 'Office / Branch Responsible for Delay', 'تاخیر کرنے والا دفتر / برانچ', 'e.g. Accounts Branch / Mutation Desk / Licensing Office', 'مثلاً: اکاؤنٹس برانچ / انتقال ڈیسک / لائسنسنگ آفس'),
      F.text('file_diary_no', 'File / Diary / Tracking Number', 'فائل / ڈائری / ٹریکنگ نمبر', 'e.g. App No. 4512', 'مثلاً: درخواست نمبر 4512'),
      F.text('submitted_on', 'Date Originally Submitted', 'درخواست جمع کرانے کی تاریخ', 'e.g. 02-02-2026', 'مثلاً: 02-02-2026'),
      F.text('prescribed_days', 'Standard / Expected Processing Time', 'مقررہ / متوقع وقت', 'e.g. 14 Working Days', 'مثلاً: 14 ایام کار'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('delay_facts', 'Details of Unjustified Delay & Harassment', 'بلا جواز تاخیر اور ٹال مٹول کی تفصیل', 'Explain repeated visits, excuses given, and impact on you...', 'بارہا چکر لگوانے، حیلے بہانوں اور ہونے والی پریشانی کی تفصیل لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
{{district}}۔

عنوان: {{delaying_office}} میں سرکاری کام (فائل/ڈائری نمبر {{file_diary_no}}) میں غیر ضروری تاخیر اور ٹال مٹول کی شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} نے مورخہ {{submitted_on}} کو {{delaying_office}} میں باقاعدہ درخواست زیر نمبر {{file_diary_no}} جمع کروائی تھی۔

1. مقررہ / معمول کی مدت: {{prescribed_days}}
2. تاخیر اور ٹال مٹول کی تفصیل:
{{delay_facts}}

3. بلا وجہ تاخیر (Red-Tapism) انتظامی بدانتظامی کے زمرے میں آتی ہے اور شہریوں کے بنیادی حقِ بروقت سروس کے منافی ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ {{delaying_office}} سے تاخیر کی تحریری وضاحت طلب فرماتے ہوئے فائل نمبر {{file_diary_no}} کو فوری نمٹانے کا حکم صادر فرمایا جائے۔

مورخہ: {{date}}

شکایت کنندہ:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
{{district}}.

Subject: Complaint Against Unjustified Delay in Processing File / Diary No. {{file_diary_no}} at {{delaying_office}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, submitted my application vide Diary / File No. {{file_diary_no}} at {{delaying_office}} on {{submitted_on}}.

1. Prescribed / Standard Processing Period: {{prescribed_days}}
2. Details of Unwarranted Delay:
{{delay_facts}}

3. That deliberate delay and red-tapism constitute maladministration and violate a citizen's right to timely public service.

Prayer:
It is respectfully prayed that an explanation for the delay may be sought from {{delaying_office}} and strict orders issued for immediate disposal of File / Diary No. {{file_diary_no}}.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-16-official-record-correction',
    display_order: 16,
    title: 'Application for Correction of Error in Official Record',
    title_ur: 'سرکاری ریکارڈ میں غلطی کی اصلاح کی درخواست',
    description:
      'Application requesting clerical or factual rectification in any official register, certificate, database, or departmental record based on authentic proof.',
    description_ur:
      'کسی سرکاری رجسٹر، سرٹیفکیٹ، کمپیوٹرائزڈ ریکارڈ یا محکمانہ فائل میں نام، ولدیت، تاریخ یا اندراج کی غلطی کی درستگی کی درخواست۔',
    fields: [
      F.text('officer_designation', 'Record Custodian / Officer Designation', 'ریکارڈ افسر کا عہدہ', 'e.g. Secretary Union Council / Director Record / Tehsildar', 'مثلاً: سیکرٹری یونین کونسل / ڈائریکٹر ریکارڈ / تحصیلدار'),
      F.text('department_name', 'Department & Office Name', 'محکمہ اور دفتر کا نام', 'e.g. Municipal Record / Service Record / Registration Office', 'مثلاً: میونسپل ریکارڈ / سروس ریکارڈ / رجسٹریشن آفس'),
      F.district(),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('record_type_no', 'Official Record / Register / Certificate No.', 'سرکاری ریکارڈ / رجسٹر / سرٹیفکیٹ نمبر', 'e.g. Register Entry No. 412 / Certificate No. 8891', 'مثلاً: رجسٹر اندراج نمبر 412 / سرٹیفکیٹ نمبر 8891'),
      F.text('incorrect_entry', 'Incorrect Entry Currently Recorded', 'موجودہ غلط اندراج', 'e.g. Spelling of Name / Wrong Date / Wrong CNIC Digit', 'مثلاً: نام کے ہجے کی غلطی / غلط تاریخ / غلط نمبر'),
      F.text('correct_entry', 'Correct Entry to be Updated', 'درست اندراج جو کیا جانا مطلوب ہے', 'Write exact verified correct entry...', 'درست تصدیق شدہ اندراج تحریر کریں...'),
      F.textarea('proof_details', 'Supporting Authentic Documents', 'درستگی کے تصدیقی ثبوت', 'e.g. CNIC, Matric Certificate, B-Form, Original Register Copy', 'مثلاً: شناختی کارڈ، میٹرک سند، ب فارم، اصل رجسٹر کی نقل'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{officer_designation}} صاحب،
{{department_name}}، {{district}}۔

عنوان: سرکاری ریکارڈ ({{record_type_no}}) میں کتابتی/ریکارڈ غلطی کی اصلاح بابت درخواست

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کا مستقل شہری ہے۔

1. متعلقہ سرکاری ریکارڈ / سرٹیفکیٹ نمبر: {{record_type_no}}
2. ریکارڈ میں موجود غلط اندراج: {{incorrect_entry}}
3. درست اندراج (مطلوبہ اصلاح): {{correct_entry}}

4. تصدیقی ثبوت و منسلک دستاویزات:
{{proof_details}}

5. مذکورہ غلطی محض سہوِ کتابت / ڈیٹا انٹری کی خطا ہے جس کی بروقت اصلاح نہ ہونے سے سائل کو قانونی و دفتری معاملات میں شدید دشواری پیش آ رہی ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ منسلک مستند ثبوتوں کی روشنی میں سرکاری ریکارڈ ({{record_type_no}}) میں "{{incorrect_entry}}" کی جگہ "{{correct_entry}}" درست فرما کر مصدقہ درست نقل جاری فرمائی جائے۔

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{officer_designation}},
{{department_name}}, {{district}}.

Subject: Application for Rectification of Error in Official Record ({{record_type_no}})

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, seek rectification of an official record entry as detailed below:

1. Official Record / Register / Certificate No.: {{record_type_no}}
2. Incorrect Entry Currently Recorded: {{incorrect_entry}}
3. Correct Entry Required to be Substituted: {{correct_entry}}

4. Supporting Documentary Proof Attached:
{{proof_details}}

5. That the error occurred due to inadvertent clerical/data-entry mistake and is causing serious legal and administrative inconvenience.

Prayer:
It is respectfully prayed that after due verification of the attached authentic documents, the official record ({{record_type_no}}) may kindly be corrected by replacing "{{incorrect_entry}}" with "{{correct_entry}}", and a corrected certified copy be issued.

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-17-employee-absenteeism',
    display_order: 17,
    title: 'Complaint Against Absenteeism or Dereliction of Duty',
    title_ur: 'سرکاری ملازم کی غیر حاضری یا ڈیوٹی میں غفلت کی شکایت',
    description:
      'Public complaint against habitual absence, ghost employment, or dereliction of duty by a government employee at a school, hospital, office, or field facility.',
    description_ur:
      'اسکول، ہسپتال، دفتر یا فیلڈ اسٹاف کے کسی سرکاری ملازم کی مسلسل غیر حاضری یا ڈیوٹی میں غفلت کے خلاف اعلیٰ افسر کو شکایت۔',
    fields: [
      F.text('authority_to', 'Controlling Authority / Monitoring Officer', 'اعلیٰ افسر / مانیٹرنگ اتھارٹی', 'e.g. CEO Education / CEO Health / Deputy Commissioner', 'مثلاً: سی ای او ایجوکیشن / سی ای او ہیلتھ / ڈپٹی کمشنر'),
      F.text('department_name', 'Department Name', 'محکمہ کا نام', 'e.g. Health / School Education / Revenue / Municipal', 'مثلاً: محکمہ صحت / اسکول ایجوکیشن / مال / میونسپل'),
      F.district(),
      F.text('employee_name', 'Employee Name & Designation', 'ملازم کا نام اور عہدہ', 'e.g. Mr. ... (Teacher / Dispenser / Patwari / Clerk)', 'مثلاً: جناب ... (استاد / ڈسپنسر / پٹواری / کلرک)'),
      F.text('duty_station', 'Place of Posting / Duty Station', 'تعیناتی کا مقام / دفتر / ادارہ', 'e.g. Govt Primary School / BHU / Office Ward 4', 'مثلاً: گورنمنٹ پرائمری اسکول / بی ایچ یو / دفتر وارڈ 4'),
      F.text('absence_period', 'Dates / Duration of Absence', 'غیر حاضری کی تاریخیں / مدت', 'e.g. Since 15-03-2026 / Habitually absent during office hours', 'مثلاً: 15-03-2026 سے مسلسل / دفتری اوقات میں مستقل غیر حاضر'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('impact_details', 'Details of Absence & Impact on Public', 'غیر حاضری اور عوامی نقصان کی تفصیل', 'Explain how citizens/patients/students are suffering due to absence...', 'ملازم کی غیر حاضری سے شہریوں، مریضوں یا طلبہ کو ہونے والے نقصان کی تفصیل لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
{{department_name}}، ضلع {{district}}۔

عنوان: سرکاری ملازم {{employee_name}} (تعیناتی: {{duty_station}}) کی مسلسل غیر حاضری / ڈیوٹی میں غفلت کی شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، مفادِ عامہ کے تحت درج ذیل شکایت پیش کرتا ہے:

1. ملازم کا نام و عہدہ: {{employee_name}}
2. جائے تعیناتی (Duty Station): {{duty_station}}
3. غیر حاضری کی مدت / تفصیل: {{absence_period}}

4. عوامی مشکلات اور حقائق:
{{impact_details}}

5. سرکاری خزانے سے تنخواہ وصول کرنے کے باوجود ڈیوٹی سے غیر حاضری اور فرائض میں غفلت قانوناً سنگین بدانتظامی ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ {{duty_station}} کا اچانک معائنہ (Surprise Visit) کروایا جائے، حاضری رجسٹر/بائیومیٹرک ریکارڈ چیک کیا جائے اور ذمہ دار ملازم کے خلاف قواعد کے مطابق کارروائی کر کے عوامی سروس بحال کی جائے۔

مورخہ: {{date}}

شکایت کنندہ:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
{{department_name}}, District {{district}}.

Subject: Complaint Against Habitual Absenteeism / Dereliction of Duty by {{employee_name}} at {{duty_station}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, bring this public interest complaint to your kind notice:

1. Employee Name & Designation: {{employee_name}}
2. Duty Station / Facility: {{duty_station}}
3. Period / Pattern of Absence: {{absence_period}}

4. Details & Public Hardship:
{{impact_details}}

5. That willful absence from duty while drawing public salary amounts to serious misconduct and dereliction of duty.

Prayer:
It is respectfully prayed that a surprise inspection of {{duty_station}} may be conducted, attendance/biometric records verified, disciplinary action initiated under rules, and uninterrupted public service restored.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-18-public-facility-failure',
    display_order: 18,
    title: 'Complaint Against Failure to Provide Public Facility',
    title_ur: 'عوامی سہولت فراہم نہ کرنے کے خلاف شکایت',
    description:
      'Citizen complaint regarding denial, breakdown, or non-provision of essential civic and public utilities such as clean water, drainage, roads, street lights, healthcare, or sanitation.',
    description_ur:
      'صاف پانی، نکاسی آب، سڑک، اسٹریٹ لائٹ، صفائی، ہسپتال یا دیگر بنیادی عوامی سہولت فراہم نہ کرنے کے خلاف متعلقہ حکام کو شکایت۔',
    fields: [
      F.text('authority_to', 'Concerned Officer / Authority', 'متعلقہ افسر / اتھارٹی', 'e.g. Deputy Commissioner / Chief Officer Municipal Committee / CEO WASA', 'مثلاً: ڈپٹی کمشنر / چیف آفیسر میونسپل کمیٹی / سی ای او واسا'),
      F.district(),
      F.dropdown('facility_type', 'Type of Public Facility', 'عوامی سہولت کی نوعیت', [
        'Clean Drinking Water / صاف پینے کا پانی',
        'Sewerage & Drainage / سیوریج و نکاسی آب',
        'Street Lights & Road Repair / اسٹریٹ لائٹس و سڑک مرمت',
        'Sanitation & Waste Collection / صفائی و کوڑا کرکٹ',
        'Public Healthcare / BHU / بنیادی مرکز صحت',
        'Public School / Transport / سرکاری اسکول یا ٹرانسپورٹ',
        'Other Essential Civic Service / دیگر بنیادی شہری سہولت',
      ]),
      F.text('locality_name', 'Affected Mohallah / Village / Sector', 'متاثرہ محلہ / گاؤں / سیکٹر', 'e.g. Mohallah Gulshan, Ward 6', 'مثلاً: محلہ گلشن، وارڈ 6'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('problem_details', 'Detailed Description of Breakdown / Non-Provision', 'سہولت کی عدم فراہمی اور نقصان کی تفصیل', 'Mention duration, affected households, and prior complaints...', 'مدت، متاثرہ گھرانوں اور سابقہ شکایات کی مکمل تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Immediate Public Relief Requested', 'مطلوبہ فوری اقدامات', 'Specify repair, restoration, or new provision needed...', 'مرمت، بحالی یا نئی فراہمی کے مطلوبہ اقدامات تحریر کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
ضلع {{district}}۔

عنوان: علاقہ {{locality_name}} میں بنیادی عوامی سہولت ({{facility_type}}) کی عدم فراہمی کے خلاف شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، علاقہ {{locality_name}}، ضلع {{district}}، اپنی اور اہلِ علاقہ کی جانب سے درج ذیل شکایت پیش کرتا ہے:

1. متاثرہ سہولت کی نوعیت: {{facility_type}}
2. متاثرہ علاقہ: {{locality_name}}

3. صورتحال اور عوامی مشکلات کی تفصیل:
{{problem_details}}

4. شہریوں کو بنیادی سہولیات کی فراہمی متعلقہ ادارے کی آئینی و قانونی ذمہ داری ہے، اور مسلسل غفلت سے شہریوں کی صحت اور معمولاتِ زندگی متاثر ہو رہے ہیں۔

استدعا:
لہٰذا جنابِ عالیٰ سے مودبانہ استدعا ہے کہ فوری طور پر متعلقہ فیلڈ عملے کو متحرک کرتے ہوئے درج ذیل اقدامات یقینی بنائے جائیں:
{{relief_sought}}

مورخہ: {{date}}

شکایت کنندہ (منجانب اہلِ علاقہ):
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
District {{district}}.

Subject: Complaint Against Non-Provision / Breakdown of Public Facility ({{facility_type}}) in {{locality_name}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, {{locality_name}}, District {{district}}, submit this complaint on behalf of myself and affected residents:

1. Public Facility Concerned: {{facility_type}}
2. Affected Locality: {{locality_name}}

3. Details of Issue & Public Hardship:
{{problem_details}}

4. That provision and maintenance of essential civic facilities is a statutory duty, and continued neglect is causing severe hardship to residents.

Prayer:
It is respectfully prayed that concerned field teams may be directed immediately to take the following corrective measures:
{{relief_sought}}

Date: {{date}}

Complainant (On behalf of Residents):
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },

  // =========================================================================
  // GROUP C (19-24): RIGHT TO INFORMATION (RTI) APPLICATIONS & APPEALS
  // =========================================================================
  {
    id: 'tpl-cat18-19-rti-application',
    display_order: 19,
    title: 'Right to Information (RTI) Application',
    title_ur: 'معلومات تک رسائی کی درخواست (Right to Information)',
    description:
      'Statutory Right to Information (RTI) request under Article 19-A of the Constitution of Pakistan and applicable Federal/Provincial RTI Acts to obtain public records.',
    description_ur:
      'آئینِ پاکستان کے آرٹیکل 19-A اور وفاقی/صوبائی رائٹ ٹو انفارمیشن (RTI) قوانین کے تحت سرکاری معلومات اور ریکارڈ کے حصول کی قانونی درخواست۔',
    fields: [
      F.text('public_body', 'Name of Public Body / Department', 'سرکاری ادارے / محکمے کا نام', 'e.g. Municipal Committee / Education Department / Ministry of ...', 'مثلاً: میونسپل کمیٹی / محکمہ تعلیم / وزارتِ ...'),
      F.district(),
      F.dropdown('applicable_rti_law', 'Applicable RTI Law', 'متعلقہ RTI قانون', [
        'Right of Access to Information Act, 2017 (Federal) / وفاقی ایکٹ 2017',
        'Punjab Transparency & Right to Information Act, 2013 / پنجاب ایکٹ 2013',
        'Sindh Transparency & Right to Information Act, 2016 / سندھ ایکٹ 2016',
        'Khyber Pakhtunkhwa Right to Information Act, 2013 / خیبر پختونخوا ایکٹ 2013',
        'Balochistan Right to Information Act, 2021 / بلوچستان ایکٹ 2021',
      ]),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.text('email_address', 'Email Address (Optional)', 'ای میل ایڈریس (اختیاری)', 'e.g. citizen@example.com', 'مثلاً: citizen@example.com', false),
      F.address(),
      F.text('record_period', 'Time Period of Requested Record', 'مطلوبہ ریکارڈ کا دورانیہ / سال', 'e.g. Financial Year 2024-2025 to 2025-2026', 'مثلاً: مالی سال 2024-2025 تا 2025-2026'),
      F.textarea('requested_info', 'Specific Information / Documents Requested (Point-wise)', 'مطلوبہ معلومات کی نکتہ وار فہرست', '1. Certified copy of...\n2. Budget & expenditure details of...', '1. مصدقہ نقل بابت...\n2. بجٹ اور اخراجات کی تفصیل بابت...'),
      F.dropdown('delivery_mode', 'Preferred Form of Delivery', 'معلومات کی فراہمی کا طریقہ', [
        'Certified Hard Copies by Post / مصدقہ ہارڈ کاپی بذریعہ ڈاک',
        'In-Person Collection / خود دفتر سے وصولی',
        'Electronic Copy via Email / ای میل کے ذریعے الیکٹرانک کاپی',
      ]),
      F.date(),
    ],
    body_ur: `بخدمت جناب پبلک انفارمیشن آفیسر (PIO) / سربراہِ ادارہ،
{{public_body}}، {{district}}۔

عنوان: آئینِ پاکستان کے آرٹیکل 19-A اور {{applicable_rti_law}} کے تحت معلومات تک رسائی (RTI) کی درخواست

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، پاکستان کا شہری ہے اور آئینِ پاکستان کے آرٹیکل 19-A اور {{applicable_rti_law}} کے تحت حاصل قانونی حق کو استعمال کرتے ہوئے درج ذیل عوامی معلومات/ریکارڈ کا حصول چاہتا ہے:

1. مطلوبہ ریکارڈ کا دورانیہ: {{record_period}}

2. مطلوبہ معلومات کی تفصیل:
{{requested_info}}

3. فراہمی کا مطلوبہ طریقہ: {{delivery_mode}}

4. سائل قانون کے مطابق نقل/فوٹو کاپی کی مقررہ سرکاری فیس (اگر کوئی عائد ہو) جمع کروانے کا پابند ہے۔ گزارش ہے کہ مطلوبہ مصدقہ معلومات قانون میں مقررہ معیاد (10 تا 14 ایام کار) کے اندر فراہم کی جائیں۔ اگر یہ ریکارڈ کسی اور دفتر کے پاس ہو تو قانون کے مطابق درخواست متعلقہ پبلک انفارمیشن آفیسر کو منتقل کر کے سائل کو تحریری اطلاع دی جائے۔

مورخہ: {{date}}

درخواست گزار:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}} | ای میل: {{email_address}}
ڈاک کا پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Public Information Officer (PIO) / Head of Public Body,
{{public_body}}, {{district}}.

Subject: Request for Information under Article 19-A of the Constitution & {{applicable_rti_law}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, am a citizen of Pakistan and hereby invoke my constitutional and statutory right under Article 19-A of the Constitution of Pakistan read with {{applicable_rti_law}} to request the following public information/records:

1. Relevant Time Period of Record: {{record_period}}

2. Specific Information / Copies Requested:
{{requested_info}}

3. Preferred Mode of Delivery: {{delivery_mode}}

4. I undertake to deposit any prescribed actual reproduction/photocopying fee admissible under the rules. It is requested that certified copies of the requested information be provided within the statutory time limit (10 to 14 working days). If any part of the record pertains to another public body, kindly transfer the request under the law with written intimation to me.

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}} | Email: {{email_address}}
Postal Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-20-certified-copy-official-record',
    display_order: 20,
    title: 'Application for Certified Copy of Official Record',
    title_ur: 'سرکاری ریکارڈ کی مصدقہ نقل حاصل کرنے کی درخواست',
    description:
      'Formal request to a government copying branch or record room for issuance of an attested/certified copy of an order, file, inquiry report, or official register.',
    description_ur:
      'کسی سرکاری دفتر، نقل برانچ یا ریکارڈ روم سے سرکاری حکم، انکوائری رپورٹ، فائل یا رجسٹر کی مصدقہ (Attested/Certified) نقل کے حصول کی درخواست۔',
    fields: [
      F.text('officer_designation', 'Copying Officer / Record In-Charge', 'نقل افسر / ریکارڈ انچارج کا عہدہ', 'e.g. Copying Agent / Superintendent Record / Tehsildar', 'مثلاً: نقل افسر / سپرنٹنڈنٹ ریکارڈ / تحصیلدار'),
      F.text('department_name', 'Department / Office Name', 'محکمہ / دفتر کا نام', 'e.g. DC Office Copying Branch / Municipal Office', 'مثلاً: ڈی سی آفس نقل برانچ / میونسپل آفس'),
      F.district(),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('document_title', 'Exact Title of Document / Order', 'مطلوبہ دستاویز / حکم کا عنوان', 'e.g. Order dated 10-03-2026 / Inquiry Report / Register Extract', 'مثلاً: حکم مورخہ 10-03-2026 / انکوائری رپورٹ / رجسٹر نقل'),
      F.text('file_case_no', 'File / Case / Register Number & Year', 'فائل / کیس / رجسٹر نمبر اور سال', 'e.g. File No. 114/2025', 'مثلاً: فائل نمبر 114/2025'),
      F.dropdown('urgency_mode', 'Copy Type', 'نقل کی نوعیت', [
        'Ordinary Copy / عام نقل',
        'Urgent Copy / ارجنٹ نقل',
      ]),
      F.text('purpose_of_copy', 'Purpose of Obtaining Copy', 'نقل حاصل کرنے کا مقصد', 'e.g. Legal / Appeal / Personal Record', 'مثلاً: قانونی / اپیل / ذاتی ریکارڈ'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{officer_designation}} صاحب،
{{department_name}}، {{district}}۔

عنوان: سرکاری ریکارڈ ({{document_title}} — فائل نمبر {{file_case_no}}) کی مصدقہ نقل ({{urgency_mode}}) کے حصول کی درخواست

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} کو درج ذیل سرکاری ریکارڈ کی مصدقہ نقل بابت "{{purpose_of_copy}}" درکار ہے:

1. مطلوبہ دستاویز / حکم: {{document_title}}
2. فائل / کیس / رجسٹر نمبر و سال: {{file_case_no}}
3. نوعیت نقل: {{urgency_mode}}

4. سائل نقل کی مقررہ سرکاری فیس / کورٹ فیس چالان جمع کروانے کے لیے تیار ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے استدعا ہے کہ متعلقہ ریکارڈ سے مذکورہ دستاویز کی مصدقہ نقل بمعہ مہر و دستخط جلد از جلد جاری فرمائی جائے۔

مورخہ: {{date}}

العارض:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{officer_designation}},
{{department_name}}, {{district}}.

Subject: Application for Certified Copy ({{urgency_mode}}) of Official Record — {{document_title}} (File No. {{file_case_no}})

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, require an attested/certified copy of the following official record for {{purpose_of_copy}}:

1. Document / Order Description: {{document_title}}
2. File / Case / Register No. & Year: {{file_case_no}}
3. Processing Mode: {{urgency_mode}}

4. I undertake to pay the prescribed official copying fee / challan as applicable.

Prayer:
It is respectfully prayed that a duly stamped and certified copy of the above-mentioned record may kindly be issued at the earliest.

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-21-rti-appeal-non-provision',
    display_order: 21,
    title: 'Appeal Against Non-Provision of Information (RTI)',
    title_ur: 'معلومات فراہم نہ کرنے کے خلاف اپیل',
    description:
      'Statutory appeal / complaint to the Information Commission or Appellate Authority when a Public Information Officer fails to respond or unlawfully refuses an RTI request.',
    description_ur:
      'مقررہ مدت میں معلومات فراہم نہ کرنے یا بلا جواز انکار پر انفارمیشن کمیشن / اپیلٹ اتھارٹی کو RTI قانون کے تحت باقاعدہ اپیل۔',
    fields: [
      F.dropdown('commission_forum', 'Information Commission / Appellate Forum', 'انفارمیشن کمیشن / اپیلٹ اتھارٹی', [
        'Pakistan Information Commission (PIC), Islamabad / پاکستان انفارمیشن کمیشن',
        'Punjab Information Commission, Lahore / پنجاب انفارمیشن کمیشن',
        'Sindh Information Commission, Karachi / سندھ انفارمیشن کمیشن',
        'KP Information Commission, Peshawar / خیبر پختونخوا انفارمیشن کمیشن',
        'Balochistan Information Commission, Quetta / بلوچستان انفارمیشن کمیشن',
        'Head of Department / Internal Review Officer / محکمانہ سربراہ',
      ]),
      F.text('respondent_public_body', 'Respondent Public Body / PIO', 'جوابدہ سرکاری ادارہ / پبلک انفارمیشن آفیسر', 'e.g. PIO, Municipal Committee / Education Dept', 'مثلاً: پی آئی او، میونسپل کمیٹی / محکمہ تعلیم'),
      F.district(),
      F.text('original_rti_date', 'Date of Original RTI Request', 'اصل RTI درخواست کی تاریخ', 'e.g. 10-03-2026', 'مثلاً: 10-03-2026'),
      F.text('diary_dispatch_no', 'Original Diary / Postal Receipt No.', 'اصل ڈائری / رجسٹری ڈاک رسید نمبر', 'e.g. RGL-445210 / Diary No. 712', 'مثلاً: ڈاک رسید نمبر RGL-445210 / ڈائری نمبر 712'),
      F.applicantName('Appellant Full Name', 'اپیل کنندہ کا مکمل نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('requested_info_summary', 'Summary of Information Requested', 'طلب کردہ معلومات کا خلاصہ', 'Summarize the documents/info requested in your original RTI...', 'اصل RTI درخواست میں طلب کی گئی معلومات کا خلاصہ لکھیں...'),
      F.textarea('grounds_of_appeal', 'Grounds of Appeal (Deemed Refusal / Unlawful Rejection)', 'اپیل کی وجوہات (عدم جواب یا غیر قانونی انکار)', 'State lapse of statutory days or unlawful refusal grounds...', 'مقررہ مدت گزر جانے، عدم جواب یا غیر قانونی انکار کی وجوہات بیان کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب چیف انفارمیشن کمشنر / اپیلٹ اتھارٹی،
{{commission_forum}}۔

اپیل کنندہ: {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}۔
بنام
جوابدہ: پبلک انفارمیشن آفیسر (PIO)، {{respondent_public_body}}، {{district}}۔

عنوان: معلومات تک رسائی (RTI) قانون کے تحت مطلوبہ معلومات فراہم نہ کرنے کے خلاف اپیل / شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ:
1. اپیل کنندہ نے مورخہ {{original_rti_date}} کو بذریعہ ڈائری/ڈاک رسید نمبر {{diary_dispatch_no}} جوابدہ ادارے ({{respondent_public_body}}) کو RTI قانون کے تحت درج ذیل عوامی معلومات کے حصول کی درخواست ارسال کی تھی:
{{requested_info_summary}}

2. اپیل کی وجوہات:
{{grounds_of_appeal}}

3. قانون میں مقررہ معیاد گزر جانے کے باوجود جوابدہ پی آئی او نے مطلوبہ معلومات فراہم نہیں کیں، جو کہ قانوناً انکار (Deemed Refusal) اور آئینِ پاکستان کے آرٹیکل 19-A کی خلاف ورزی ہے۔

استدعا:
لہٰذا معزز کمیشن / اتھارٹی سے استدعا ہے کہ جوابدہ پی آئی او ({{respondent_public_body}}) کو مطلوبہ مصدقہ معلومات بلا معاوضہ اور فوری فراہم کرنے کا حکم دیا جائے اور قانون کے مطابق بلا جواز تاخیر پر کارروائی عمل میں لائی جائے۔

منسلکات: اصل RTI درخواست کی نقل، ڈاک/ڈائری رسید کی نقل اور شناختی کارڈ کی کاپی۔

مورخہ: {{date}}

اپیل کنندہ:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `Before the {{commission_forum}}

Appellant: {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, Resident of {{address}}, District {{district}}.
Versus
Respondent: Public Information Officer (PIO), {{respondent_public_body}}, {{district}}.

Subject: Statutory Appeal / Complaint Against Non-Provision of Information under Right to Information Law

Respected Sir / Madam,

It is respectfully submitted as under:
1. That the Appellant submitted a lawful RTI request on {{original_rti_date}} vide Diary / Postal Receipt No. {{diary_dispatch_no}} to the Respondent ({{respondent_public_body}}) seeking the following public information:
{{requested_info_summary}}

2. Grounds of Appeal:
{{grounds_of_appeal}}

3. That despite the expiry of the statutory period, the Respondent PIO has failed/refused to provide the requested information, amounting to unlawful/deemed refusal in violation of Article 19-A of the Constitution and applicable RTI legislation.

Prayer:
It is therefore respectfully prayed that the Respondent ({{respondent_public_body}}) be directed to supply complete certified copies of the requested information free of cost forthwith, and appropriate action be taken under the RTI Act for non-compliance.

Enclosures: Copy of original RTI request, proof of dispatch/diary receipt, and copy of CNIC.

Date: {{date}}

Appellant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-22-rti-incomplete-info-complaint',
    display_order: 22,
    title: 'Complaint Against Incomplete or Misleading Information (RTI)',
    title_ur: 'نامکمل معلومات کے خلاف شکایت',
    description:
      'Formal complaint to the Information Commission or Head of Public Body when a PIO provides partial, evasive, uncertified, or misleading data in response to an RTI request.',
    description_ur:
      'پبلک انفارمیشن آفیسر کی جانب سے RTI درخواست کے جواب میں ادھوری، غیر مصدقہ یا گمراہ کن معلومات فراہم کرنے کے خلاف شکایت۔',
    fields: [
      F.text('commission_forum', 'Information Commission / Senior Authority', 'انفارمیشن کمیشن / اعلیٰ افسر', 'e.g. Punjab Information Commission / Pakistan Information Commission', 'مثلاً: پنجاب انفارمیشن کمیشن / پاکستان انفارمیشن کمیشن'),
      F.text('respondent_body', 'Public Body & PIO Office', 'جوابدہ محکمہ اور پی آئی او آفس', 'e.g. PIO, Health / Municipal Department', 'مثلاً: پی آئی او، محکمہ صحت / میونسپل کمیٹی'),
      F.district(),
      F.text('original_rti_date', 'Original RTI Application Date', 'اصل RTI درخواست کی تاریخ', 'e.g. 05-03-2026', 'مثلاً: 05-03-2026'),
      F.text('reply_letter_no', 'Incomplete Reply Letter No. & Date', 'نامکمل جوابی خط نمبر اور تاریخ', 'e.g. Letter No. 904 dated 22-03-2026', 'مثلاً: لیٹر نمبر 904 مورخہ 22-03-2026'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('missing_details', 'Details of Missing / Concealed / Uncertified Information', 'غائب، نامکمل یا چھپائی گئی معلومات کی تفصیل', 'List exact points that were ignored, redacted without legal reason, or left uncertified...', 'ان تمام نکات کی تفصیل لکھیں جو جواب میں شامل نہیں کیے گئے یا غیر مصدقہ دیے گئے...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب چیف انفارمیشن کمشنر / اعلیٰ افسر،
{{commission_forum}}۔

عنوان: {{respondent_body}}، {{district}} کی جانب سے نامکمل / غیر مصدقہ معلومات کی فراہمی کے خلاف شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}} نے مورخہ {{original_rti_date}} کو {{respondent_body}} کو معلومات تک رسائی (RTI) کی درخواست جمع کروائی تھی۔

1. موصولہ نامکمل جواب کا حوالہ: {{reply_letter_no}}

2. نامکمل یا چھپائی گئی معلومات کی نشاندہی:
{{missing_details}}

3. قانون کے تحت پبلک انفارمیشن آفیسر مکمل، درست اور مصدقہ معلومات فراہم کرنے کا پابند ہے، اور کسی قانونی استثناء کے بغیر نامکمل یا گمراہ کن جواب دینا قانون کی خلاف ورزی ہے۔

استدعا:
لہٰذا معزز کمیشن / اتھارٹی سے استدعا ہے کہ جوابدہ {{respondent_body}} کو حکم دیا جائے کہ وہ تمام بقیہ اور مکمل مصدقہ معلومات فوری فراہم کرے اور نامکمل/گمراہ کن جواب دینے پر قانونی کارروائی کی جائے۔

مورخہ: {{date}}

شکایت کنندہ:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The Chief Information Commissioner / Competent Authority,
{{commission_forum}}.

Subject: Complaint Against Provision of Incomplete / Uncertified / Misleading Information by {{respondent_body}}, {{district}}

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, filed an RTI application on {{original_rti_date}} with {{respondent_body}}.

1. Reference of Incomplete Reply Received: {{reply_letter_no}}

2. Specific Deficiencies / Withheld Information:
{{missing_details}}

3. That supplying partial, evasive, or uncertified information without invoking any valid statutory exemption violates the letter and spirit of the Right to Information Act.

Prayer:
It is respectfully prayed that {{respondent_body}} be directed to furnish the remaining complete and duly certified records immediately and be held accountable under the law for providing incomplete information.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-23-application-to-pio',
    display_order: 23,
    title: 'Application to the Public Information Officer (PIO)',
    title_ur: 'پبلک انفارمیشن آفیسر کو درخواست',
    description:
      'Direct application addressed to the designated Public Information Officer (PIO) of a department for record inspection, clarification, or disclosure of public data.',
    description_ur:
      'متعلقہ محکمے کے نامزد پبلک انفارمیشن آفیسر (PIO) کو سرکاری ریکارڈ کے معائنے، تفصیلات یا عوامی ڈیٹا کی فراہمی کے لیے براہِ راست درخواست۔',
    fields: [
      F.text('department_name', 'Department / Authority Name', 'محکمہ / ادارے کا نام', 'e.g. Tehsil Municipal Administration / District Health Authority', 'مثلاً: تحصیل میونسپل ایڈمنسٹریشن / ڈسٹرکٹ ہیلتھ اتھارٹی'),
      F.district(),
      F.dropdown('request_type', 'Nature of Request to PIO', 'درخواست کی نوعیت', [
        'Certified Copies of Public Record / سرکاری ریکارڈ کی مصدقہ نقول',
        'Inspection of Official Record / سرکاری ریکارڈ کا موقع معائنہ',
        'Proactive Disclosure / Budget & Projects Data / بجٹ و ترقیاتی اسکیموں کا ڈیٹا',
        'Status & Action Report on Citizen File / شہری فائل کی اسٹیٹس رپورٹ',
      ]),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('specific_queries', 'Specific Questions / Record Particulars', 'مخصوص سوالات / ریکارڈ کی تفصیل', 'List exact record names, scheme titles, or questions clearly...', 'مطلوبہ ریکارڈ، اسکیموں یا سوالات کی واضح تفصیل تحریر کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب پبلک انفارمیشن آفیسر (Public Information Officer)،
{{department_name}}، {{district}}۔

عنوان: درخواست برائے {{request_type}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، معلومات تک رسائی کے قانون کے تحت بطور شہری آپ سے درج ذیل ریکارڈ/معلومات کی فراہمی کی درخواست کرتا ہے:

1. درخواست کی نوعیت: {{request_type}}

2. مطلوبہ تفصیلات اور نکات:
{{specific_queries}}

3. گزارش ہے کہ مذکورہ درخواست کو رجسٹرڈ کر کے ڈائری نمبر جاری کیا جائے اور قانوناً مقررہ مدت کے اندر مکمل اور مصدقہ جواب سائل کے درج ذیل پتے پر ارسال فرمایا جائے۔

مورخہ: {{date}}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Public Information Officer (PIO),
{{department_name}}, {{district}}.

Subject: Application for {{request_type}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, respectfully approach your office under the Right to Information legal framework for the following request:

1. Nature of Request: {{request_type}}

2. Specific Particulars / Queries:
{{specific_queries}}

3. Kindly acknowledge receipt with a diary number and provide the complete certified response/access within the statutory timeframe at my postal address below.

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}}
Mobile No.: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-24-rti-fee-submission-letter',
    display_order: 24,
    title: 'Covering Letter for Submission of RTI Record Fee',
    title_ur: 'معلومات کے حصول کے لیے فیس جمع کروانے کا خط',
    description:
      'Formal covering letter submitted to a Public Information Officer along with treasury challan, postal order, or photocopying fee receipt for release of RTI documents.',
    description_ur:
      'پبلک انفارمیشن آفیسر کے طلب نامے کے مطابق فوٹو کاپی / ریکارڈ فیس (چالان / پوسٹل آرڈر / رسید) جمع کروا کر معلومات حاصل کرنے کا باقاعدہ خط۔',
    fields: [
      F.text('department_name', 'Department / Public Body Name', 'محکمہ / ادارے کا نام', 'e.g. Irrigation Department / Municipal Committee', 'مثلاً: محکمہ انہار / میونسپل کمیٹی'),
      F.district(),
      F.text('pio_letter_ref', 'PIO Fee Demand Letter No. & Date', 'پی آئی او کے فیس طلب نامے کا نمبر و تاریخ', 'e.g. Letter No. PIO-312 dated 18-04-2026', 'مثلاً: لیٹر نمبر PIO-312 مورخہ 18-04-2026'),
      F.text('original_rti_ref', 'Original RTI Application Diary No.', 'اصل RTI درخواست کا ڈائری نمبر', 'e.g. Diary No. 1185', 'مثلاً: ڈائری نمبر 1185'),
      F.amount('fee_amount', 'Deposited Fee Amount (PKR)', 'جمع کرائی گئی فیس کی رقم (روپے)', 'e.g. 250', 'مثلاً: 250'),
      F.dropdown('payment_method', 'Mode of Payment', 'ادائیگی کا طریقہ', [
        'Treasury Challan Form 32-A / سرکاری خزانہ چالان 32-A',
        'Pakistan Postal Order / پاکستان پوسٹل آرڈر',
        'Bank Draft / Pay Order / بینک ڈرافٹ یا پے آرڈر',
        'Office Cash Receipt / دفتری کیش رسید',
      ]),
      F.text('receipt_challan_no', 'Challan / Postal Order / Receipt Number & Date', 'چالان / پوسٹل آرڈر / رسید نمبر اور تاریخ', 'e.g. Challan No. 98765 dated 20-04-2026', 'مثلاً: چالان نمبر 98765 مورخہ 20-04-2026'),
      F.text('total_pages', 'Number of Pages Covered (Optional)', 'صفحات کی تعداد (اختیاری)', 'e.g. 50 Pages', 'مثلاً: 50 صفحات', false),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.date(),
    ],
    body_ur: `بخدمت جناب پبلک انفارمیشن آفیسر (PIO)،
{{department_name}}، {{district}}۔

عنوان: معلومات کے حصول (RTI درخواست نمبر {{original_rti_ref}}) کے لیے مقررہ فیس مبلغ {{fee_amount}} روپے جمع کروانے کا خط

حوالہ: آپ کا مکتوب نمبر {{pio_letter_ref}}

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ آپ کے مذکورہ بالا مکتوب نمبر {{pio_letter_ref}} کی تعمیل میں سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}} نے مطلوبہ معلومات/نقول (تعداد صفحات: {{total_pages}}) کی مقررہ فیس مبلغ {{fee_amount}} روپے جمع کروا دی ہے، جس کی تفصیل حسبِ ذیل ہے:

1. ادائیگی کا طریقہ: {{payment_method}}
2. چالان / پوسٹل آرڈر / رسید نمبر و تاریخ: {{receipt_challan_no}}
3. اصل رسید / چالان خط ہذا کے ہمراہ منسلک ہے۔

استدعا:
لہٰذا گزارش ہے کہ فیس کی وصولی کے بعد مطلوبہ تمام مصدقہ معلومات و دستاویزات بغیر کسی مزید تاخیر کے سائل کو فراہم / ارسال فرمائی جائیں۔

مورخہ: {{date}}

العارض:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The Public Information Officer (PIO),
{{department_name}}, {{district}}.

Subject: Submission of Prescribed RTI Record Fee of PKR {{fee_amount}} (RTI Diary No. {{original_rti_ref}})

Reference: Your Letter No. {{pio_letter_ref}}

Respected Sir / Madam,

With reference to your letter cited above, I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, hereby submit the prescribed reproduction/record fee of PKR {{fee_amount}} (Pages: {{total_pages}}) as per the following payment particulars:

1. Mode of Payment: {{payment_method}}
2. Challan / Postal Order / Receipt No. & Date: {{receipt_challan_no}}
3. Original paid receipt/challan is enclosed herewith.

Prayer:
It is kindly requested that the complete certified copies of the requested information may now be released/dispatched to my address below without further delay.

Date: {{date}}

Yours faithfully,
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },

  // =========================================================================
  // GROUP D (25-29): OMBUDSMAN & LEGAL GRIEVANCE FORUMS
  // =========================================================================
  {
    id: 'tpl-cat18-25-wafaqi-mohtasib',
    display_order: 25,
    title: 'Complaint to Wafaqi Mohtasib (Federal Ombudsman)',
    title_ur: 'وفاقی محتسب کو شکایت (Wafaqi Mohtasib)',
    description:
      'Formal statutory complaint to the Wafaqi Mohtasib (Federal Ombudsman) of Pakistan against maladministration by any federal agency (WAPDA/DISCOs, SNGPL, NADRA, Passport, Railways, Post, etc.) with mandatory solemn affirmation.',
    description_ur:
      'وفاقی محتسب پاکستان (Wafaqi Mohtasib) کو کسی بھی وفاقی ادارے (واپڈا، سوئی گیس، نادرا، پاسپورٹ، پوسٹ آفس وغیرہ) کی بدانتظامی کے خلاف حلفیہ تصدیق سمیت قانونی شکایت۔',
    fields: [
      F.dropdown('regional_office', 'Wafaqi Mohtasib Office', 'وفاقی محتسب کا دفتر', [
        'Wafaqi Mohtasib Secretariat, Islamabad / وفاقی محتسب سیکرٹریٹ اسلام آباد',
        'Regional Office, Lahore / علاقائی دفتر لاہور',
        'Regional Office, Karachi / علاقائی دفتر کراچی',
        'Regional Office, Peshawar / علاقائی دفتر پشاور',
        'Regional Office, Quetta / علاقائی دفتر کوئٹہ',
        'Regional Office, Multan / علاقائی دفتر ملتان',
        'Regional Office, Faisalabad / علاقائی دفتر فیصل آباد',
        'Regional Office, Gujranwala / علاقائی دفتر گوجرانوالہ',
        'Regional Office, Bahawalpur / علاقائی دفتر بہاولپور',
        'Regional Office, Abbottabad / علاقائی دفتر ایبٹ آباد',
      ]),
      F.text('federal_agency', 'Federal Agency / Department Complained Against', 'جوابدہ وفاقی ادارہ', 'e.g. LESCO / IESCO / SNGPL / NADRA / Passport Office / EOBI', 'مثلاً: لیسکو / آئیسکو / سوئی گیس / نادرا / پاسپورٹ آفس / ای او بی آئی'),
      F.text('agency_office_address', 'Agency Office / Branch Address', 'ادارے کے متعلقہ دفتر کا پتہ', 'e.g. Sub-Division Office, City...', 'مثلاً: سب ڈویژن دفتر، شہر...'),
      F.text('ref_consumer_no', 'Consumer / Case / Tracking / CNIC Reference No.', 'صارف نمبر / کیس / حوالہ نمبر', 'e.g. Reference No. 14-11234-0098700', 'مثلاً: ریفرنس نمبر 14-11234-0098700'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.district(),
      F.textarea('maladministration_facts', 'Detailed Statement of Maladministration', 'بدانتظامی اور ناانصافی کی مکمل تفصیل', 'Narrate the exact maladministration, dates, excess billing/delay/inaction...', 'وفاقی ادارے کی بدانتظامی، تاریخوں اور ہونے والی زیادتی کی مکمل تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Specific Relief Prayed For', 'مطلوبہ ریلیف / استدعا', 'Specify the exact order or correction sought from Wafaqi Mohtasib...', 'وفاقی محتسب سے مطلوبہ حکم یا اصلاح کی تفصیل لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب وفاقی محتسب پاکستان (Wafaqi Mohtasib)،
{{regional_office}}۔

شکایت کنندہ: {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}۔
بنام
جوابدہ وفاقی ادارہ: {{federal_agency}} ({{agency_office_address}})۔

عنوان: وفاقی محتسب آرڈر 1983 کے تحت {{federal_agency}} کی بدانتظامی کے خلاف شکایت (حوالہ نمبر: {{ref_consumer_no}})

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ:
1. سائل پاکستان کا شہری ہے اور جوابدہ وفاقی ادارے {{federal_agency}} کی سنگین بدانتظامی سے متاثر ہوا ہے۔
2. متعلقہ صارف / کیس / حوالہ نمبر: {{ref_consumer_no}}

3. بدانتظامی کی مکمل تفصیل:
{{maladministration_facts}}

4. سائل نے متعلقہ وفاقی ادارے کو شکایت کی تاہم تاحال کوئی قانونی داد رسی نہیں کی گئی۔

استدعا:
لہٰذا جناب وفاقی محتسب صاحب سے مودبانہ استدعا ہے کہ شکایت ہذا پر کارروائی فرماتے ہوئے جوابدہ ادارے {{federal_agency}} کو درج ذیل ریلیف فراہم کرنے کا حکم صادر فرمایا جائے:
{{relief_sought}}

حلفیہ اقرار نامہ (Solemn Affirmation):
میں، {{applicant_name}} ولد/زوجہ {{father_name}}، بقائمی ہوش و حواس حلفاً اقرار کرتا/کرتی ہوں کہ شکایت ہذا میں بیان کردہ تمام حقائق میرے علم و یقین کے مطابق بالکل درست ہیں اور یہی معاملہ کسی عدالت، ٹربیونل یا دیگر محتسب کے روبرو زیرِ سماعت نہیں ہے۔

منسلکات: شناختی کارڈ کی نقل، متعلقہ بل/دستاویزات اور سابقہ درخواست کی کاپی۔

مورخہ: {{date}}

شکایت کنندہ:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `Before the Hon'ble Wafaqi Mohtasib (Federal Ombudsman) of Pakistan,
{{regional_office}}.

Complainant: {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, Resident of {{address}}, District {{district}}.
Versus
Respondent Federal Agency: {{federal_agency}} ({{agency_office_address}}).

Subject: Complaint Against Maladministration of {{federal_agency}} under Establishment of the Office of Wafaqi Mohtasib (Ombudsman) Order, 1983 (Ref No. {{ref_consumer_no}})

Respected Sir / Madam,

It is respectfully submitted as follows:
1. That the Complainant is aggrieved by the maladministration of the Respondent Federal Agency, {{federal_agency}}.
2. Relevant Consumer / File / Reference No.: {{ref_consumer_no}}

3. Statement of Maladministration:
{{maladministration_facts}}

4. That despite approaching the Respondent agency, no lawful redressal has been provided.

Prayer:
It is therefore respectfully prayed that the Respondent ({{federal_agency}}) may kindly be directed to provide the following relief:
{{relief_sought}}

Solemn Affirmation:
I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, hereby solemnly affirm and declare that the facts stated in this complaint are true and correct to the best of my knowledge and belief, and that no identical proceedings are pending before any Court, Tribunal, or other Ombudsman.

Enclosures: Copy of CNIC, relevant bills/records, and prior correspondence.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-26-provincial-ombudsman',
    display_order: 26,
    title: 'Complaint to Provincial Ombudsman (Mohtasib-e-Aala)',
    title_ur: 'صوبائی محتسب اعلیٰ کو شکایت (Provincial Ombudsman)',
    description:
      'Formal complaint to the Provincial Ombudsman (Punjab, Sindh, KP, or Balochistan) against maladministration, delay, or injustice by any provincial government department.',
    description_ur:
      'صوبائی محتسب اعلیٰ (پنجاب، سندھ، خیبر پختونخوا یا بلوچستان) کو کسی صوبائی محکمے (مال، تعلیم، صحت، لوکل گورنمنٹ، ایکسائز وغیرہ) کی بدانتظامی کے خلاف حلفیہ شکایت۔',
    fields: [
      F.dropdown('ombudsman_province', 'Provincial Ombudsman Office', 'صوبائی محتسب اعلیٰ کا دفتر', [
        'Office of the Ombudsman Punjab (Mohtasib Punjab), Lahore / محتسبِ پنجاب لاہور',
        'Provincial Ombudsman (Mohtasib) Sindh, Karachi / صوبائی محتسب سندھ کراچی',
        'Provincial Ombudsman Khyber Pakhtunkhwa, Peshawar / صوبائی محتسب خیبر پختونخوا',
        'Provincial Ombudsman Balochistan, Quetta / صوبائی محتسب بلوچستان',
      ]),
      F.text('provincial_dept', 'Provincial Department / Agency Complained Against', 'جوابدہ صوبائی محکمہ / ادارہ', 'e.g. Revenue / Local Government / Excise / Education / Health', 'مثلاً: محکمہ مال / لوکل گورنمنٹ / ایکسائز / تعلیم / صحت'),
      F.text('dept_office_location', 'Concerned District / Tehsil Office', 'متعلقہ ضلعی / تحصیل دفتر', 'e.g. Tehsil Office / Municipal Committee', 'مثلاً: تحصیل آفس / میونسپل کمیٹی'),
      F.district(),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.text('case_ref_no', 'Application / Service / File Ref No. (Optional)', 'درخواست / فائل / حوالہ نمبر (اختیاری)', 'e.g. File No. 512', 'مثلاً: فائل نمبر 512', false),
      F.textarea('maladministration_facts', 'Detailed Grounds of Maladministration', 'بدانتظامی اور حق تلفی کی تفصیل', 'Detail all facts, dates, and injustice committed by provincial agency...', 'صوبائی محکمے کی بدانتظامی، تاخیر اور حق تلفی کی مکمل تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Relief Sought from Provincial Ombudsman', 'صوبائی محتسب اعلیٰ سے مطلوبہ ریلیف', 'Specify the exact order/direction sought...', 'مطلوبہ حکم یا داد رسی واضح طور پر بیان کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب صوبائی محتسب اعلیٰ،
{{ombudsman_province}}۔

شکایت کنندہ: {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}۔
بنام
جوابدہ صوبائی محکمہ: {{provincial_dept}} ({{dept_office_location}}، ضلع {{district}})۔

عنوان: صوبائی محکمہ {{provincial_dept}} کی بدانتظامی کے خلاف شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ:
1. سائل صوبے کا رہائشی ہے اور جوابدہ صوبائی محکمہ {{provincial_dept}} ({{dept_office_location}}) کی بدانتظامی سے متاثر ہوا ہے۔
2. فائل / حوالہ نمبر (اگر کوئی ہو): {{case_ref_no}}

3. بدانتظامی کی مکمل تفصیل:
{{maladministration_facts}}

4. متعلقہ صوبائی دفتر سے بارہا رجوع کے باوجود سائل کو انصاف فراہم نہیں کیا گیا۔

استدعا:
لہٰذا جناب صوبائی محتسب اعلیٰ سے مودبانہ استدعا ہے کہ شکایت ہذا پر انکوائری فرماتے ہوئے جوابدہ محکمے کو درج ذیل قانونی ریلیف فراہم کرنے کا حکم دیا جائے:
{{relief_sought}}

حلفیہ تصدیق:
میں، {{applicant_name}} ولد/زوجہ {{father_name}}، حلفاً تصدیق کرتا/کرتی ہوں کہ شکایت میں بیان کردہ جملہ واقعات درست ہیں اور یہ معاملہ کسی عدالتِ مجاز یا ٹربیونل میں زیرِ سماعت نہیں ہے۔

مورخہ: {{date}}

شکایت کنندہ:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `Before the Hon'ble Provincial Ombudsman (Mohtasib-e-Aala),
{{ombudsman_province}}.

Complainant: {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, Resident of {{address}}, District {{district}}.
Versus
Respondent Provincial Department: {{provincial_dept}} ({{dept_office_location}}, District {{district}}).

Subject: Complaint Against Maladministration of {{provincial_dept}}

Respected Sir / Madam,

It is respectfully submitted as under:
1. That the Complainant is aggrieved by the maladministration of the Respondent Provincial Department, {{provincial_dept}} ({{dept_office_location}}).
2. File / Application Reference No. (if any): {{case_ref_no}}

3. Detailed Facts of Maladministration:
{{maladministration_facts}}

4. That despite repeated requests at the departmental level, no lawful redressal has been granted.

Prayer:
It is therefore respectfully prayed that after due investigation, the Respondent department may kindly be directed to grant the following relief:
{{relief_sought}}

Solemn Affirmation:
I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, solemnly affirm that the contents of this complaint are true and correct to the best of my knowledge and belief, and that the subject matter is not sub-judice before any Court or Tribunal.

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-27-ombudsman-review-petition',
    display_order: 27,
    title: 'Review Petition Against Ombudsman Decision (Where Permitted by Law)',
    title_ur: 'محتسب کے فیصلے پر نظرثانی کی درخواست، جہاں قانون اجازت دے',
    description:
      'Statutory review petition under Section 13 of the Federal Ombudsmen Institutional Reforms Act 2013 or applicable Provincial Ombudsman law (within 30 days, where permitted by law).',
    description_ur:
      'فیڈرل اومبڈسمین انسٹی ٹیوشنل ریفارمز ایکٹ 2013 کی دفعہ 13 یا متعلقہ صوبائی قانون کے تحت (جہاں قانون اجازت دے اور مقررہ 30 یوم کی معیاد میں) محتسب کے فیصلے پر نظرثانی کی درخواست۔',
    fields: [
      F.dropdown('ombudsman_forum', 'Ombudsman Forum', 'متعلقہ محتسب فورم', [
        'Wafaqi Mohtasib (Federal Ombudsman) of Pakistan / وفاقی محتسب پاکستان',
        'Provincial Ombudsman Punjab / صوبائی محتسب پنجاب',
        'Provincial Ombudsman Sindh / صوبائی محتسب سندھ',
        'Provincial Ombudsman Khyber Pakhtunkhwa / صوبائی محتسب خیبر پختونخوا',
        'Provincial Ombudsman Balochistan / صوبائی محتسب بلوچستان',
      ]),
      F.text('original_complaint_no', 'Original Complaint / Case Number', 'اصل شکایت / کیس نمبر', 'e.g. WMS-2026-04125', 'مثلاً: WMS-2026-04125'),
      F.text('impugned_order_date', 'Date of Impugned Decision / Order', 'متنازعہ فیصلے / حکم کی تاریخ', 'e.g. 15-04-2026', 'مثلاً: 15-04-2026'),
      F.text('order_receipt_date', 'Date Order Copy Received', 'فیصلے کی نقل موصول ہونے کی تاریخ', 'e.g. 20-04-2026', 'مثلاً: 20-04-2026'),
      F.text('respondent_agency', 'Respondent Department / Agency', 'جوابدہ ادارہ / محکمہ', 'e.g. LESCO / SNGPL / Revenue Department', 'مثلاً: لیسکو / سوئی گیس / محکمہ مال'),
      F.applicantName('Petitioner Full Name', 'درخواست گزار (نظرثانی) کا نام'),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.district(),
      F.textarea('review_grounds', 'Legal & Factual Grounds for Review', 'نظرثانی کی قانونی اور واقعاتی وجوہات', 'Point out apparent error on face of record, overlooked document, or new material evidence...', 'ریکارڈ پر موجود بادی النظر غلطی، نظرانداز شدہ دستاویز یا نئے اہم ثبوت کی تفصیل لکھیں...'),
      F.textarea('relief_sought', 'Modification / Relief Sought on Review', 'نظرثانی میں مطلوبہ ترمیم / حکم', 'Specify exact modification or order sought...', 'فیصلے میں مطلوبہ ترمیم یا نیا حکم واضح طور پر لکھیں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب معزز محتسب صاحب،
{{ombudsman_forum}}۔

درخواست گزار (برائے نظرثانی): {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}۔
بنام
جوابدہ ادارہ: {{respondent_agency}}۔

اصل شکایت / کیس نمبر: {{original_complaint_no}}
تاریخِ فیصلہ: {{impugned_order_date}} | نقل موصولی کی تاریخ: {{order_receipt_date}}

عنوان: جہاں قانون اجازت دے، متعلقہ محتسب قانون (بشمول دفعہ 13 فیڈرل اومبڈسمین انسٹی ٹیوشنل ریفارمز ایکٹ 2013 / متعلقہ صوبائی ایکٹ) کے تحت فیصلے مورخہ {{impugned_order_date}} پر نظرثانی (Review) کی درخواست

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ:
1. شکایت نمبر {{original_complaint_no}} میں معزز فورم کی جانب سے مورخہ {{impugned_order_date}} کو فیصلہ صادر فرمایا گیا، جس کی نقل درخواست گزار کو مورخہ {{order_receipt_date}} کو موصول ہوئی۔ یہ درخواستِ نظرثانی قانوناً مقررہ معیاد (30 یوم) کے اندر دائر کی جا رہی ہے۔

2. نظرثانی کی قانونی و واقعاتی وجوہات:
{{review_grounds}}

3. ریکارڈ پر موجود مذکورہ اہم نکات/شواہد پر نظرثانی نہ ہونے کی صورت میں درخواست گزار کو شدید قانونی نقصان اور حق تلفی کا سامنا ہوگا۔

استدعا:
لہٰذا معزز محتسب صاحب سے مودبانہ استدعا ہے کہ قانون کے تحت حاصل اختیارِ نظرثانی استعمال فرماتے ہوئے فیصلہ مورخہ {{impugned_order_date}} پر نظرثانی فرمائی جائے اور درج ذیل انصاف پر مبنی حکم صادر فرمایا جائے:
{{relief_sought}}

منسلکات: فیصلے مورخہ {{impugned_order_date}} کی نقل، متعلقہ شواہد اور شناختی کارڈ کی کاپی۔

مورخہ: {{date}}

درخواست گزار:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `Before the Hon'ble Ombudsman,
{{ombudsman_forum}}.

Review Petitioner: {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, Resident of {{address}}, District {{district}}.
Versus
Respondent Agency: {{respondent_agency}}.

Original Complaint / Case No.: {{original_complaint_no}}
Date of Impugned Order: {{impugned_order_date}} | Date Copy Received: {{order_receipt_date}}

Subject: Petition for Review of Findings/Order dated {{impugned_order_date}} (Where Permitted by Law, under Section 13 of the Federal Ombudsmen Institutional Reforms Act, 2013 / Applicable Provincial Ombudsman Law)

Respected Sir / Madam,

It is respectfully submitted as follows:
1. That in Complaint No. {{original_complaint_no}}, findings/orders were passed on {{impugned_order_date}}, a copy whereof was received by the Petitioner on {{order_receipt_date}}. This Review Petition is filed within the prescribed statutory period of 30 days where review is permitted under law.

2. Grounds for Review:
{{review_grounds}}

3. That reconsideration of the above material facts/apparent error on the face of the record is essential to prevent grave miscarriage of justice.

Prayer:
It is therefore respectfully prayed that in exercise of statutory review jurisdiction, the findings/order dated {{impugned_order_date}} may kindly be reviewed/modified and the following relief granted:
{{relief_sought}}

Enclosures: Copy of impugned order dated {{impugned_order_date}}, supporting documents, and copy of CNIC.

Date: {{date}}

Review Petitioner:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-28-administrative-injustice',
    display_order: 28,
    title: 'Complaint Against Maladministration & Administrative Injustice',
    title_ur: 'انتظامی ناانصافی کے خلاف شکایت',
    description:
      'Formal complaint challenging arbitrary, biased, discriminatory, or unreasonable administrative decisions by an authority under Article 4 & 10-A of the Constitution.',
    description_ur:
      'آئینِ پاکستان کے آرٹیکل 4 اور 10-A کے تحت کسی سرکاری ادارے کے امتیازی، غیر منصفانہ یا من مانے انتظامی فیصلے اور ناانصافی کے خلاف شکایت۔',
    fields: [
      F.text('forum_to', 'Competent Authority / Ombudsman / Forum', 'متعلقہ فورم / محتسب / اعلیٰ اتھارٹی', 'e.g. Wafaqi / Provincial Ombudsman / Chief Secretary', 'مثلاً: وفاقی یا صوبائی محتسب / چیف سیکرٹری'),
      F.district(),
      F.text('respondent_authority', 'Department / Authority Responsible', 'ذمہ دار محکمہ / اتھارٹی', 'e.g. Housing Authority / Education Board / Revenue Dept', 'مثلاً: ہاؤسنگ اتھارٹی / تعلیمی بورڈ / محکمہ مال'),
      F.text('impugned_action_ref', 'Impugned Decision / Action Reference (Optional)', 'متنازعہ حکم یا اقدام کا حوالہ (اختیاری)', 'e.g. Office Order No. 784 dated 10-04-2026', 'مثلاً: آفس آرڈر نمبر 784 مورخہ 10-04-2026', false),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('injustice_facts', 'Details of Administrative Injustice / Discrimination', 'انتظامی ناانصافی اور امتیازی سلوک کی تفصیل', 'Explain how the decision is arbitrary, biased, or passed without hearing...', 'واضح کریں کہ فیصلہ کیسے غیر منصفانہ، امتیازی یا سنے بغیر کیا گیا...'),
      F.textarea('relief_sought', 'Redressal Requested', 'مطلوبہ داد رسی / استدعا', 'Specify the fair administrative remedy sought...', 'انصاف کے تقاضوں کے مطابق مطلوبہ کارروائی تحریر کریں...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{forum_to}}،
{{district}}۔

عنوان: {{respondent_authority}} کی انتظامی ناانصافی، امتیازی سلوک اور من مانے اقدام کے خلاف شکایت

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، درج ذیل سنگین انتظامی ناانصافی کے ازالے کے لیے حاضر ہوا ہے:

1. ذمہ دار محکمہ / اتھارٹی: {{respondent_authority}}
2. متنازعہ حکم / کارروائی کا حوالہ: {{impugned_action_ref}}

3. انتظامی ناانصافی کی تفصیل:
{{injustice_facts}}

4. آئینِ پاکستان کے آرٹیکل 4 (قانون کے مطابق سلوک کا حق) اور آرٹیکل 10-A (منصفانہ سماعت کا حق) کے تحت کوئی بھی سرکاری ادارہ سائل کو سنے بغیر یا من مانی بنیادوں پر اس کے حقوق متاثر نہیں کر سکتا۔

استدعا:
لہٰذا جنابِ عالیٰ سے مودبانہ استدعا ہے کہ اس انتظامی ناانصافی کا فوری نوٹس لیتے ہوئے درج ذیل منصفانہ ریلیف عطا فرمایا جائے:
{{relief_sought}}

مورخہ: {{date}}

شکایت کنندہ:
{{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}
دستخط: ______________________`,
    body_en: `To,
The {{forum_to}},
{{district}}.

Subject: Complaint Against Maladministration, Bias & Administrative Injustice by {{respondent_authority}}

Respected Sir / Madam,

I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, respectfully lodge this complaint against grave administrative injustice:

1. Respondent Authority / Department: {{respondent_authority}}
2. Reference of Impugned Decision / Action: {{impugned_action_ref}}

3. Particulars of Administrative Injustice:
{{injustice_facts}}

4. That under Articles 4 and 10-A of the Constitution of Pakistan, every citizen has the inalienable right to be dealt with strictly in accordance with law and afforded a fair hearing; arbitrary, biased, or discriminatory administrative conduct is unlawful.

Prayer:
It is therefore respectfully prayed that this administrative injustice may be inquired into and the following fair and lawful redressal granted:
{{relief_sought}}

Date: {{date}}

Complainant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}
Signature: ______________________`,
  },
  {
    id: 'tpl-cat18-29-unlawful-govt-action',
    display_order: 29,
    title: 'Application Against Unlawful Action of a Government Department',
    title_ur: 'سرکاری محکمے کی غیر قانونی کارروائی کے خلاف درخواست',
    description:
      'Formal representation and legal objection against an ultra vires, illegal, or without-jurisdiction action, notice, sealing, or order issued by a government department.',
    description_ur:
      'کسی سرکاری محکمے کی غیر قانونی کارروائی، بلا اختیار نوٹس، سیلنگ یا قانون کے خلاف اقدام کو فوری رکوانے اور منسوخ کروانے کی باقاعدہ درخواست۔',
    fields: [
      F.text('authority_to', 'Senior Authority / Legal Forum Addressed', 'اعلیٰ افسر / مجاز فورم کا نام', 'e.g. Commissioner / Secretary / Deputy Commissioner / Ombudsman', 'مثلاً: کمشنر / سیکرٹری / ڈپٹی کمشنر / محتسب'),
      F.district(),
      F.text('respondent_dept', 'Department Taking Unlawful Action', 'غیر قانونی کارروائی کرنے والا محکمہ', 'e.g. Municipal Enforcement / Excise / Building Control / Utility Dept', 'مثلاً: میونسپل انفورسمنٹ / ایکسائز / بلڈنگ کنٹرول / یوٹیلٹی محکمہ'),
      F.text('action_date_ref', 'Date & Reference of Unlawful Notice / Action', 'غیر قانونی نوٹس / کارروائی کی تاریخ اور حوالہ', 'e.g. Notice No. 621 dated 01-05-2026 / Sealing on 02-05-2026', 'مثلاً: نوٹس نمبر 621 مورخہ 01-05-2026 / سیلنگ مورخہ 02-05-2026'),
      F.applicantName(),
      F.fatherName(),
      F.cnic(),
      F.mobile(),
      F.address(),
      F.textarea('unlawful_action_facts', 'Details of Unlawful Action & Legal Violations', 'غیر قانونی کارروائی اور قانونی خلاف ورزیوں کی تفصیل', 'Explain why the action is without jurisdiction, notice, or lawful authority...', 'واضح کریں کہ کارروائی کیسے بلا اختیار، بغیر نوٹس یا قانون کے خلاف کی گئی...'),
      F.textarea('relief_sought', 'Immediate Stay / Cancellation Relief Requested', 'کارروائی رکوانے اور منسوخی کی استدعا', 'e.g. Immediately suspend/cancel impugned notice and restore status quo...', 'مثلاً: غیر قانونی نوٹس/کارروائی فوری معطل و منسوخ کر کے سابقہ صورتحال بحال کی جائے...'),
      F.date(),
    ],
    body_ur: `بخدمت جناب {{authority_to}} صاحب،
{{district}}۔

عنوان: {{respondent_dept}} کی غیر قانونی، بلا اختیار کارروائی ({{action_date_ref}}) کو فوری رکوانے اور منسوخ کرنے کی درخواست

جنابِ عالیٰ!
مودبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}، ضلع {{district}}، {{respondent_dept}} کے غیر قانونی اقدام کے خلاف درج ذیل درخواست پیش کرتا ہے:

1. غیر قانونی کارروائی / نوٹس کا حوالہ و تاریخ: {{action_date_ref}}

2. حقائق اور قانونی اعتراضات:
{{unlawful_action_facts}}

3. مذکورہ کارروائی متعلقہ قانون، قواعد اور قدرتی انصاف کے اصولوں کی صریح خلاف ورزی ہے اور بلا قانونی جواز و اختیار عمل میں لائی گئی ہے۔

استدعا:
لہٰذا جنابِ عالیٰ سے مودبانہ استدعا ہے کہ {{respondent_dept}} کی غیر قانونی کارروائی ({{action_date_ref}}) کو فوری طور پر روکا و منسوخ کیا جائے اور درج ذیل قانونی ریلیف فراہم کیا جائے:
{{relief_sought}}

مورخہ: {{date}}

العارض / درخواست گزار:
نام: {{applicant_name}} ولد/زوجہ {{father_name}}
شناختی کارڈ نمبر: {{cnic}} | موبائل: {{mobile}}
پتہ: {{address}}، ضلع {{district}}
دستخط: ______________________`,
    body_en: `To,
The {{authority_to}},
{{district}}.

Subject: Urgent Application Against Unlawful & Without-Jurisdiction Action by {{respondent_dept}} ({{action_date_ref}})

Respected Sir / Madam,

It is respectfully submitted that I, {{applicant_name}}, S/o / D/o / W/o {{father_name}}, CNIC No. {{cnic}}, resident of {{address}}, District {{district}}, strongly object to and seek immediate suspension/cancellation of the unlawful action taken by {{respondent_dept}}:

1. Reference & Date of Unlawful Action / Notice: {{action_date_ref}}

2. Facts and Legal Objections:
{{unlawful_action_facts}}

3. That the impugned action is patently illegal, ultra vires, without lawful authority, and violative of the principles of natural justice.

Prayer:
It is therefore respectfully prayed that the unlawful action ({{action_date_ref}}) by {{respondent_dept}} may be restrained and set aside immediately, and the following lawful relief granted:
{{relief_sought}}

Date: {{date}}

Applicant:
Name: {{applicant_name}}
Father / Husband Name: {{father_name}}
CNIC No.: {{cnic}} | Mobile: {{mobile}}
Address: {{address}}, District {{district}}
Signature: ______________________`,
  },
];

const NOW_ISO = '2026-12-12T00:00:00.000Z';

export const CATEGORY_18_GOVT_COMPLAINTS_TEMPLATES: LegalFormTemplate[] = SPECS.map((spec) => ({
  id: spec.id,
  serial_code: `GOV-${String(spec.display_order).padStart(2, '0')}`,
  category_id: CATEGORY_18_ID,
  subcategory_id: '',
  title: spec.title,
  title_ur: spec.title_ur,
  description: spec.description,
  description_ur: spec.description_ur,
  language: 'ur',
  default_template_lang: 'ur',
  display_order: spec.display_order,
  fields: spec.fields,
  fixed_legal_text: spec.body_ur,
  template_variants: [
    {
      id: `${spec.id}-ur`,
      language: 'ur',
      label: 'Urdu Version',
      label_ur: 'اردو ورژن (نستعلیق)',
      body_text: spec.body_ur,
      is_default: true,
    },
    {
      id: `${spec.id}-en`,
      language: 'en',
      label: 'English Version',
      label_ur: 'انگریزی ورژن',
      body_text: spec.body_en,
      is_default: false,
    },
  ],
  is_active: true,
  workflow_status: 'published',
  version: 1,
  created_by_admin: true,
  shared_with_guests: true,
  shared_with_normal_users: true,
  shared_with_vendors: true,
  allow_pdf_download: true,
  allow_print: true,
  allow_saved_documents: true,
  published_by: 'System Admin Pack',
  published_at: NOW_ISO,
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
}));

export const CATEGORY_18_TEMPLATE_ID_SET = new Set<string>(
  CATEGORY_18_GOVT_COMPLAINTS_TEMPLATES.map((t) => t.id)
);

