import { LegalFormTemplate } from '../types';
import { EXTRA_DEFAULT_LEGAL_TEMPLATES } from './extraDefaultTemplates';
import { WASEEQA_NAVEESI_TEMPLATES } from './waseeqaNaveesiTemplates';
import { BANK_BUSINESS_TEMPLATES } from './bankBusinessTemplates';

export const DEFAULT_LEGAL_TEMPLATES: LegalFormTemplate[] = [
  ...EXTRA_DEFAULT_LEGAL_TEMPLATES,
  ...WASEEQA_NAVEESI_TEMPLATES,
  ...BANK_BUSINESS_TEMPLATES,
  // ==========================================================================
  // 1. AFFIDAVITS (بیاناتِ حلفی)
  // ==========================================================================
  {
    id: 'tpl-aff-general',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-general',
    title: 'Private Self-Declaration & Undertaking',
    title_ur: 'نجی حلفیہ اقرار نامہ و بیانِ تصدیق',
    description: 'Private bilateral/self declaration and solemn undertaking executed between individuals without court or official filing.',
    description_ur: 'بغیر کسی سرکاری یا عدالتی کارروائی کے ذاتی و کاروباری مقاصد کے لیے نجی اقرار نامہ و بیانِ تصدیق۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نجی حلفیہ اقرار نامہ و بیانِ تصدیق
(غیر رجسٹرڈ باہمی دستاویز)

منکہ {{person_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، مذہب {{religion}}، موبائل نمبر {{mobile}}، ساکن {{address}} کا/کی ہوں۔

اپنے مکمل ہوش و حواس اور آزاد مرضی سے درج ذیل اقرار و بیان تحریر کرتا/کرتی ہوں:

1۔ یہ کہ من مقر مندرجہ بالا پتہ کا مستقل رہائشی ہے اور اپنی ذاتی حیثیت میں یہ تحریری اقرار نامہ جاری کر رہا ہے۔

2۔ یہ کہ یہ نجی اقرار نامہ برائے {{purpose}} باہمی ریکارڈ اور تحریری ثبوت کے لیے مرتب کیا جا رہا ہے۔

3۔ یہ کہ من مقر اقرار و تصدیق کرتا ہے کہ {{declaration_statement}}۔

4۔ یہ کہ اس دستاویز میں درج تمام کوائف اور تفصیلات میرے ذاتی علم کے مطابق بالکل سچ اور درست ہیں اور اس میں کوئی امر مخفی نہیں رکھا گیا۔

لہٰذا یہ چند الفاظ بطور نجی اقرار نامہ و سند تحریر کر دیے گئے ہیں تاکہ سند رہے اور بوقتِ ضرورت کام آوے۔

المقر / اقرار کنندہ: {{person_name}}
ولدیت/زوجیت: {{father_name}}
شناختی کارڈ نمبر: {{cnic}}
دستخط / نشان انگوٹھا: ________________________
تاریخ تحریر: {{date}}

گواہ شد (1): ________________________      گواہ شد (2): ________________________
نام و شناختی کارڈ: ___________________      نام و شناختی کارڈ: ___________________`,
    fields: [
      {
        id: 'f-name',
        label: 'Deponent Full Name',
        label_ur: 'نام محلف (مکمل نام)',
        field_type: 'name',
        placeholder_key: 'person_name',
        placeholder: 'e.g. Muhammad Aslam',
        placeholder_ur: 'مثلاً: محمد اسلم',
        required: true,
      },
      {
        id: 'f-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت یا زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father_name',
        placeholder: 'e.g. Abdul Rasheed',
        placeholder_ur: 'مثلاً: عبد الرشید',
        required: true,
      },
      {
        id: 'f-cnic',
        label: 'CNIC Number',
        label_ur: 'قومی شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        placeholder: '35202-1234567-1',
        placeholder_ur: '35202-1234567-1',
        required: true,
        help_text: '13-digit CNIC with hyphens',
        help_text_ur: '13 ہندسوں کا شناختی کارڈ بمعہ ڈیشز',
      },
      {
        id: 'f-mobile',
        label: 'Contact Mobile Number',
        label_ur: 'رابطہ موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        placeholder: '0300-1234567',
        placeholder_ur: '0300-1234567',
        required: true,
      },
      {
        id: 'f-religion',
        label: 'Religion',
        label_ur: 'مذہب',
        field_type: 'dropdown',
        placeholder_key: 'religion',
        required: true,
        options: ['Islam', 'Christianity', 'Hinduism', 'Other'],
        options_ur: ['اسلام', 'عیسائیت', 'ہندو مت', 'دیگر'],
        default_value: 'اسلام',
      },
      {
        id: 'f-address',
        label: 'Permanent & Residential Address',
        label_ur: 'مستقل و رہائشی پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        placeholder: 'House No, Street, Mohallah/Sector, City, District',
        placeholder_ur: 'مکان نمبر، گلی نمبر، محلہ / سیکٹر، شہر، ضلع',
        required: true,
      },
      {
        id: 'f-purpose',
        label: 'Purpose of Affidavit',
        label_ur: 'مقصدِ بیان حلفی',
        field_type: 'short_text',
        placeholder_key: 'purpose',
        placeholder: 'e.g. Job Verification, Name Correction, Address Confirmation',
        placeholder_ur: 'مثلاً: تصدیقِ ملازمت، درستگی نام، پتہ کی تصدیق وغیرہ',
        required: true,
      },
      {
        id: 'f-declaration',
        label: 'Statement of Affirmation',
        label_ur: 'تفصیلی حلفیہ بیان',
        field_type: 'long_text',
        placeholder_key: 'declaration_statement',
        placeholder: 'Write the complete factual statement being affirmed on oath...',
        placeholder_ur: 'حلفیہ تصدیق کی مکمل تفصیل اور اہم نکات یہاں درج کریں...',
        required: true,
      },
      {
        id: 'f-date',
        label: 'Execution Date',
        label_ur: 'تاریخ تحریر و حلف',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },
  {
    id: 'tpl-aff-bayana',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-agreements',
    title: 'Bayana & Token Money Agreement (Property Sale)',
    title_ur: 'اقرار نامہ بیعانہ و ٹوکن منی برائے فروخت جائیداد',
    description: 'Structured Bayana & Token Money agreement with complete property schedule, title reference, four boundaries, payment terms, default clause, and witnesses.',
    description_ur: 'جائیداد، مکان، پلاٹ یا دکان کے سودے پر بیعانہ و ٹوکن منی کی وصولی، مکمل تفصیلِ جائیداد و حدودِ اربعہ اور قانونی شرائط کا مستند اقرار نامہ۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ بیعانہ و ٹوکن منی برائے فروختِ جائیداد
(زیرِ دفعات کنٹریکٹ ایکٹ 1872)

آج مورخہ {{date}} کو بمقام {{tehsil_district}} فریقینِ ذیل کے مابین یہ اقرار نامہ بیعانہ بقائمی ہوش و حواس و باہمی رضامندی تحریر و تکمیل پاتا ہے:

فریقِ اوّل (فروخت کنندہ / بائع):
جناب / محترمہ {{seller_name}} ولد / زوجہ {{seller_father}}، حامل شناختی کارڈ نمبر {{seller_cnic}}، موبائل نمبر {{seller_mobile}}، ساکن {{seller_address}}۔

فریقِ دوم (خریدار / مشتری):
جناب / محترمہ {{buyer_name}} ولد / زوجہ {{buyer_father}}، حامل شناختی کارڈ نمبر {{buyer_cnic}}، موبائل نمبر {{buyer_mobile}}، ساکن {{buyer_address}}۔

جدولِ تفصیلِ جائیدادِ مبیعہ و حدودِ اربعہ:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{plot_house_no}}
• گلی / محلہ / ہاؤسنگ سوسائٹی: {{street_mohalla}} | موضع / تحصیل / ضلع: {{tehsil_district}}
• کھیوٹ / کھتونی / خسرہ نمبر: {{khewat_khasra}} | سابقہ فرد / PT-1 / رجسٹری حوالہ: {{fard_pt1_ref}}
• کل رقبہ: {{land_area}} | پیمائش (فرنٹ × لمبائی): {{dimensions}}
• تعمیراتی تفصیل و میٹرز: {{construction_details}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

اقرار و شرائطِ بیعانہ:
1۔ حقِ ملکیت و عدمِ بار: یہ کہ فریقِ اوّل مندرجہ بالا جدول کی جائیداد کا تنہا و قانونی مالک و قابض ہے اور جائیدادِ ہٰذا ہر قسم کے رہن، قرض، عدالتی حکمِ امتناعی، سرکاری واجبات اور قانونی تنازعے سے مکمل طور پر پاک ہے۔
2۔ کل قیمتِ فروخت: یہ کہ فریقِ اوّل نے مذکورہ بالا جائیداد معہ جملہ تعمیرات، حقِ راستہ و ملحقہ حقوق بعوض کل مبلغ {{total_amount}} روپے (الفاظ میں: {{total_amount_words}} روپے فقط) فریقِ دوم کے ہاتھ فروخت کرنے کا قطعی سودا طے کر لیا ہے۔
3۔ وصولی بیعانہ / ٹوکن رقم: یہ کہ فریقِ اوّل نے آج بحیثیت بیعانہ / ٹوکن منی مبلغ {{bayana_amount}} روپے بذریعہ {{payment_mode}} فریقِ دوم سے روبرو گواہان نقد و کامل وصول پا لیے ہیں۔
4۔ بقیہ زرِ ثمن و تکمیلِ رجسٹری/انتقال: یہ کہ بقیہ رقم مبلغ {{remaining_amount}} روپے فریقِ دوم تاریخ {{final_date}} تک ادا کرنے کا پابند ہوگا، جس کی وصولی پر فریقِ اوّل اسی روز باقاعدہ رجسٹری بیع نامہ / انتقال حقیت فریقِ دوم کے نام کروا کر جائیداد کا خالی و پرامن قبضہ بمعہ اصل کاغذاتِ ملکیت موقع پر حوالے کرنے کا ذمہ دار ہوگا۔
5۔ بجلی، گیس و پراپرٹی ٹیکس کی صفائی: یہ کہ تاریخِ حوالگی قبضہ تک کے تمام سابقہ پراپرٹی ٹیکس، بجلی، سوئی گیس، پانی و سوسائٹی واجبات فریقِ اوّل ادا کر کے کلیئرنس رسیدات فراہم کرے گا۔
6۔ شرطِ انحراف و ہرجانہ: یہ کہ اگر فریقِ اوّل مقررہ تاریخ پر سودے سے منحرف ہو یا رجسٹری/انتقال سے انکار کرے تو وہ وصول شدہ بیعانہ کی دوگنا رقم فریقِ دوم کو واپس کرنے کا پابند ہوگا اور فریقِ دوم کو بذریعہ عدالت تعمیلِ مختص (Specific Performance) کا قانونی حق حاصل ہوگا؛ اور اگر فریقِ دوم مقررہ تاریخ تک بقیہ رقم ادا کرنے میں ناکام رہے تو اس کی ادا کردہ بیعانہ رقم ضبط تصور ہوگی۔

یہ اقرار نامہ بقائمی ہوش و حواس بلا جبر و اکراہ پڑھ و سمجھ کر تحریر کر دیا گیا ہے تاکہ سند رہے اور بوقتِ ضرورت کام آوے۔

فریقِ اوّل (فروخت کنندہ): {{seller_name}}          فریقِ دوم (خریدار): {{buyer_name}}
شناختی کارڈ: {{seller_cnic}}                        شناختی کارڈ: {{buyer_cnic}}
دستخط / انگوٹھا: ________________________            دستخط / انگوٹھا: ________________________

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})        دستخط: __________________
گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})        دستخط: __________________
تاریخ تحریر: {{date}}`,
    fields: [
      { id: 'f-seller-name', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / مالک)', label: 'Seller Full Name', label_ur: 'نام فروخت کنندہ', field_type: 'name', placeholder_key: 'seller_name', placeholder_ur: 'فروخت کنندہ کا مکمل نام', required: true },
      { id: 'f-seller-father', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / مالک)', label: 'Seller Father / Husband', label_ur: 'ولدیت / زوجیت فروخت کنندہ', field_type: 'father_name', placeholder_key: 'seller_father', placeholder_ur: 'والد یا شوہر کا نام', required: true },
      { id: 'f-seller-cnic', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / مالک)', label: 'Seller CNIC', label_ur: 'شناختی کارڈ فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', placeholder_ur: '35202-1234567-1', required: true },
      { id: 'f-seller-mobile', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / مالک)', label: 'Seller Mobile', label_ur: 'موبائل نمبر فروخت کنندہ', field_type: 'mobile', placeholder_key: 'seller_mobile', placeholder_ur: '0300-1234567', required: true },
      { id: 'f-seller-address', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / مالک)', label: 'Seller Address', label_ur: 'مکمل رہائشی پتہ فروخت کنندہ', field_type: 'address', placeholder_key: 'seller_address', placeholder_ur: 'مکمل رہائشی پتہ', required: true },

      { id: 'f-buyer-name', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / مشتری)', label: 'Buyer Full Name', label_ur: 'نام خریدار', field_type: 'name', placeholder_key: 'buyer_name', placeholder_ur: 'خریدار کا مکمل نام', required: true },
      { id: 'f-buyer-father', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / مشتری)', label: 'Buyer Father / Husband', label_ur: 'ولدیت / زوجیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', placeholder_ur: 'والد یا شوہر کا نام', required: true },
      { id: 'f-buyer-cnic', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / مشتری)', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', placeholder_ur: '35201-1234567-1', required: true },
      { id: 'f-buyer-mobile', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / مشتری)', label: 'Buyer Mobile', label_ur: 'موبائل نمبر خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', placeholder_ur: '0301-1234567', required: true },
      { id: 'f-buyer-address', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / مشتری)', label: 'Buyer Address', label_ur: 'مکمل رہائشی پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', placeholder_ur: 'مکمل رہائشی پتہ', required: true },

      { id: 'f-prop-type', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Agricultural Land', 'Flat / Apartment'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان / پلازہ', 'زرعی اراضی', 'فلیٹ / اپارٹمنٹ'], default_value: 'رہائشی مکان' },
      { id: 'f-prop-plotno', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'plot_house_no', placeholder_ur: 'مثلاً: مکان نمبر 14-B / پلاٹ 22', required: true },
      { id: 'f-prop-street', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Street / Mohalla / Society', label_ur: 'گلی / محلہ / ہاؤسنگ سوسائٹی', field_type: 'short_text', placeholder_key: 'street_mohalla', placeholder_ur: 'مثلاً: گلی نمبر 4، ماڈل ٹاؤن', required: true },
      { id: 'f-prop-tehsil', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Mauza / Tehsil / District', label_ur: 'موضع / تحصیل و ضلع', field_type: 'short_text', placeholder_key: 'tehsil_district', placeholder_ur: 'مثلاً: موضع کوٹ لکھپت، تحصیل و ضلع لاہور', required: true },
      { id: 'f-prop-khewat', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Khewat / Khatooni / Khasra No.', label_ur: 'کھیوٹ / کھتونی / خسرہ نمبر', field_type: 'short_text', placeholder_key: 'khewat_khasra', placeholder_ur: 'مثلاً: کھیوٹ 112، کھتونی 245، خسرہ 418/2', required: true },
      { id: 'f-prop-fard', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Fard / PT-1 / Prior Registry Ref', label_ur: 'سابقہ فرد / PT-1 / رجسٹری حوالہ', field_type: 'short_text', placeholder_key: 'fard_pt1_ref', placeholder_ur: 'مثلاً: رجسٹری نمبر 542 یا PT-1 نمبر 3321', required: false, default_value: 'حسبِ ریکارڈِ ملکیت' },
      { id: 'f-prop-area', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Total Area (Kanal / Marla / Sq.Ft)', label_ur: 'کل رقبہ (کنال / مرلہ / مربع فٹ)', field_type: 'short_text', placeholder_key: 'land_area', placeholder_ur: 'مثلاً: 5 مرلہ (1125 مربع فٹ)', required: true },
      { id: 'f-prop-dim', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Dimensions (Front x Depth)', label_ur: 'پیمائش (فرنٹ × لمبائی فٹ)', field_type: 'short_text', placeholder_key: 'dimensions', placeholder_ur: 'مثلاً: 25 فٹ × 45 فٹ', required: false, default_value: 'حسبِ موقع پیمائش' },
      { id: 'f-prop-const', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، رقبہ، خسرہ، PT-1 و تعمیرات)', label: 'Construction & Utility Meters', label_ur: 'تعمیراتی تفصیل و بجلی/گیس میٹرز', field_type: 'short_text', placeholder_key: 'construction_details', placeholder_ur: 'مثلاً: ڈبل سٹوری، 4 کمرے، بجلی و گیس میٹر نصب', required: false, default_value: 'بمعہ جملہ تعمیرات و میٹرز (بجلی/گیس/پانی)' },

      { id: 'f-bnd-n', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف کی تفصیل)', label: 'North Boundary (Shumalan)', label_ur: 'حدِ شمال (North)', field_type: 'short_text', placeholder_key: 'boundary_north', placeholder_ur: 'مثلاً: گلی عام 20 فٹ', required: true },
      { id: 'f-bnd-s', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف کی تفصیل)', label: 'South Boundary (Junooban)', label_ur: 'حدِ جنوب (South)', field_type: 'short_text', placeholder_key: 'boundary_south', placeholder_ur: 'مثلاً: مکان محمد اسلم', required: true },
      { id: 'f-bnd-e', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف کی تفصیل)', label: 'East Boundary (Sharqan)', label_ur: 'حدِ مشرق (East)', field_type: 'short_text', placeholder_key: 'boundary_east', placeholder_ur: 'مثلاً: پلاٹ نمبر 15-B', required: true },
      { id: 'f-bnd-w', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف کی تفصیل)', label: 'West Boundary (Gharban)', label_ur: 'حدِ مغرب (West)', field_type: 'short_text', placeholder_key: 'boundary_west', placeholder_ur: 'مثلاً: مکان حاجی اکرم', required: true },

      { id: 'f-total-amount', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Total Sale Amount (PKR)', label_ur: 'کل قیمتِ فروخت (روپے)', field_type: 'amount', placeholder_key: 'total_amount', placeholder_ur: 'مثلاً: 5,000,000', required: true },
      { id: 'f-total-words', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Total Sale Amount in Words', label_ur: 'کل قیمت الفاظ میں', field_type: 'short_text', placeholder_key: 'total_amount_words', placeholder_ur: 'مثلاً: پچاس لاکھ', required: true },
      { id: 'f-bayana-amount', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Received Bayana (PKR)', label_ur: 'وصول شدہ بیعانہ / ٹوکن رقم (روپے)', field_type: 'amount', placeholder_key: 'bayana_amount', placeholder_ur: 'مثلاً: 1,000,000', required: true },
      { id: 'f-remaining-amount', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Remaining Balance (PKR)', label_ur: 'بقیہ قابلِ ادائیگی رقم (روپے)', field_type: 'amount', placeholder_key: 'remaining_amount', placeholder_ur: 'مثلاً: 4,000,000', required: true },
      { id: 'f-payment-mode', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Payment Mode', label_ur: 'طریقہ ادائیگی بیعانہ', field_type: 'radio', placeholder_key: 'payment_mode', required: true, options: ['Cash in Hand', 'Bank Pay Order / Cheque', 'Online Bank Transfer'], options_ur: ['نقدی (Cash)', 'بینک پے آرڈر / چیک', 'آن لائن بینک ٹرانسفر'], default_value: 'نقدی (Cash)' },
      { id: 'f-final-date', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Target Completion Date', label_ur: 'آخری تاریخ ادائیگی بقیہ رقم و رجسٹری', field_type: 'date', placeholder_key: 'final_date', required: true },
      { id: 'f-exec-date', section_id: 'payment', section_title_ur: 'زرِ ثمن، بیعانہ و تاریخِ تکمیل', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },

      { id: 'f-w1-name', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-w1-cnic', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-w2-name', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-w2-cnic', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },
  {
    id: 'tpl-aff-lost',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-lost',
    title: 'Lost Document / Item Personal Declaration',
    title_ur: 'نجی اقرار نامہ گمشدگی دستاویزات / کاغذات',
    description: 'Personal written declaration confirming accidental loss of papers, keys, or personal items for private record.',
    description_ur: 'ذاتی کاغذات، رسیدوں یا دستاویزات کی گمشدگی کی تصدیق اور نجی ریکارڈ کے لیے تحریری بیان۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نجی اقرار نامہ برائے گمشدگی دستاویزات / اشیاء

منکہ {{person_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} کا ہوں۔

اپنی ذاتی ذمہ داری اور باہمی ریکارڈ کے لیے درج ذیل تحریری بیان دیتا ہوں:

1۔ یہ کہ من مقر کا {{lost_item_name}} مورخہ {{loss_date}} کو بمقام {{loss_location}} سے اتفاقیہ گم ہو گیا ہے۔

2۔ یہ کہ کافی تلاش اور چھان بین کے باوجود گمشدہ دستاویز تاحال دستیاب نہ ہو سکی ہے۔

3۔ یہ کہ اس بابت اضافی حوالہ / کیفیت: {{police_station}}۔

4۔ یہ کہ من مقر تصدیق کرتا ہے کہ مذکورہ دستاویز کسی کے پاس گروی یا مالی ضمانت کے طور پر نہیں رکھی گئی۔

5۔ یہ کہ اگر مذکورہ دستاویز مستقبل میں مل جائے تو اس کی اطلاع متعلقہ فریق کو کر دی جائے گی اور پرانی گمشدہ کاپی منسوخ تصور ہوگی۔

المقر: {{person_name}}
شناختی کارڈ: {{cnic}}
دستخط / انگوٹھا: ________________________
تاریخ: {{date}}

گواہ شد (1): ________________________      گواہ شد (2): ________________________`,
    fields: [
      {
        id: 'f-name',
        label: 'Applicant Full Name',
        label_ur: 'نام درخواست گزار',
        field_type: 'name',
        placeholder_key: 'person_name',
        required: true,
      },
      {
        id: 'f-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت یا زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father_name',
        required: true,
      },
      {
        id: 'f-cnic',
        label: 'CNIC Number',
        label_ur: 'شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        required: true,
      },
      {
        id: 'f-mobile',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        required: true,
      },
      {
        id: 'f-address',
        label: 'Residential Address',
        label_ur: 'رہائشی پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        required: true,
      },
      {
        id: 'f-lost-item',
        label: 'Lost Document / Item Name',
        label_ur: 'گمشدہ دستاویز کی تفصیل',
        field_type: 'short_text',
        placeholder_key: 'lost_item_name',
        placeholder: 'e.g. Matric Certificate / CNIC / Driving License',
        placeholder_ur: 'مثلاً: میٹرک سند، شناختی کارڈ، ڈرائیونگ لائسنس وغیرہ',
        required: true,
      },
      {
        id: 'f-loss-date',
        label: 'Date of Loss',
        label_ur: 'گمشدگی کی تاریخ',
        field_type: 'date',
        placeholder_key: 'loss_date',
        required: true,
      },
      {
        id: 'f-loss-location',
        label: 'Location / Place of Loss',
        label_ur: 'مقامِ گمشدگی',
        field_type: 'short_text',
        placeholder_key: 'loss_location',
        placeholder: 'e.g. Market, Transit route',
        placeholder_ur: 'مثلاً: مارکیٹ، دورانِ سفر',
        required: true,
      },
      {
        id: 'f-police-station',
        label: 'Additional Reference / Note',
        label_ur: 'اضافی حوالہ یا کیفیت',
        field_type: 'short_text',
        placeholder_key: 'police_station',
        placeholder: 'e.g. Lost during travel / family informed',
        placeholder_ur: 'مثلاً: سفر کے دوران گم ہوا، کوئی دعویٰ نہیں',
        required: false,
        default_value: 'گمشدگی اتفاقیہ ہوئی ہے اور کسی فریق کے پاس امانت یا ضمانت نہیں ہے',
      },
      {
        id: 'f-date',
        label: 'Date of Affidavit',
        label_ur: 'تاریخ تحریر',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },

  // ==========================================================================
  // 2. TENANCY AGREEMENTS (کرایہ داری معاہدات)
  // ==========================================================================
  {
    id: 'tpl-ten-res',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-res',
    title: 'Residential Tenancy Agreement (Punjab / Sindh Rented Premises Act)',
    title_ur: 'کرایہ نامہ رہائشی مکان / فلیٹ / پورشن (رینٹڈ پریمسز ایکٹ)',
    description: 'Comprehensive residential lease deed with complete rented property description (house/portion/rooms/meters), monthly rent, annual increase, security deposit, and legal covenants.',
    description_ur: 'رینٹڈ پریمسز ایکٹ کے تحت رہائشی مکان، فلیٹ یا پورشن کا مکمل قانونی معاہدہ کرایہ داری بمعہ تفصیلِ مکان و میٹرز، ماہانہ کرایہ، سالانہ اضافہ اور زرِ ضمانت۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ کرایہ داری برائے رہائشی مکان / فلیٹ / پورشن
(زیرِ دفعات پنجاب / سندھ رینٹڈ پریمسز ایکٹ)

آج مورخہ {{date}} کو فریقینِ ذیل کے مابین یہ معاہدہ کرایہ داری بقائمی ہوش و حواس و باہمی رضامندی تحریر و تکمیل پاتا ہے:

فریقِ اوّل (مالکِ مکان / موجر):
جناب / محترمہ {{landlord_name}} ولد / زوجہ {{landlord_father}}، حامل شناختی کارڈ نمبر {{landlord_cnic}}، موبائل نمبر {{landlord_phone}}، ساکن {{landlord_address}}۔

فریقِ دوم (کرایہ دار / مستاجر):
جناب / محترمہ {{tenant_name}} ولد / زوجہ {{tenant_father}}، حامل شناختی کارڈ نمبر {{tenant_cnic}}، موبائل نمبر {{tenant_phone}}، مستقل پتہ {{tenant_address}}۔

جدولِ تفصیلِ کرایہ شدہ جائیداد:
• قسم و حصہ جائیداد: {{property_portion_type}} | مکان / فلیٹ نمبر: {{house_flat_no}}
• رقبہ و کمرے / تعمیراتی حالت: {{area_rooms_details}}
• مکمل پتہ و محلِ وقوع: {{rented_property_address}}
• نصب شدہ میٹرز و فٹنگز: {{utility_meters_info}}

فریقین کے مابین درج ذیل شرائط طے پائی ہیں:
1۔ مدتِ کرایہ داری: یہ معاہدہ کل مدت {{tenancy_duration_months}} کے لیے نافذ العمل ہوگا، جس کا آغاز مورخہ {{start_date}} سے ہوگا۔ مدت کی تکمیل پر کرایہ دار مکان خالی کرنے کا پابند ہوگا یا فریقین کی باہمی تحریری رضامندی سے سالانہ {{annual_increment_pct}}% اضافے کے ساتھ نیا معاہدہ تحریر کیا جائے گا۔
2۔ ماہانہ کرایہ و ادائیگی: مکان مذکورہ کا ماہانہ کرایہ مبلغ {{monthly_rent}} روپے مقرر ہوا ہے، جو فریقِ دوم ہر انگریزی ماہ کی {{payment_day_of_month}} تاریخ تک پیشگی فریقِ اوّل کو ادا کر کے رسید حاصل کرنے کا پابند ہوگا۔
3۔ زرِ ضمانت (سیکیورٹی ڈیپازٹ): فریقِ دوم نے مبلغ {{security_deposit}} روپے بطور قابلِ واپسی زرِ ضمانت (سیکیورٹی) فریقِ اوّل کے پاس جمع کروا دیے ہیں، جو مکان کی خالی حالت میں واپسی پر بقایا کرایہ، یوٹیلیٹی بلز اور ممکنہ ٹوٹ پھوٹ کی کٹوتی کے بعد واپس کیے جائیں گے۔
4۔ یوٹیلیٹی بلز و میٹرز: بجلی، سوئی گیس، پانی، واسا، سوسائٹی مینٹیننس اور صفائی کے تمام ماہانہ بلز فریقِ دوم مقررہ تاریخ کے اندر خود ادا کرے گا اور ادا شدہ بلوں کی نقول مالکِ مکان کو فراہم کرے گا۔
5۔ رہائشی استعمال و ممانعتِ سب لیٹنگ: فریقِ دوم مذکورہ جائیداد کو صرف اپنی خاندانی رہائش کے لیے استعمال کرے گا، اسے کسی تیسرے شخص کو آگے کرائے (Sub-let) پر نہیں دے گا، نہ ہی کسی غیر قانونی یا تجارتی مقصد کے لیے استعمال کرے گا اور نہ ہی مالک کی تحریری اجازت کے بغیر کوئی تعمیراتی ردوبدل کرے گا۔
6۔ پولیس ویریفیکیشن و انخلا کا نوٹس: فریقِ دوم اپنے شناختی کارڈ اور خاندان کی تفصیلات بابت کرایہ داری ایکٹ پولیس رجسٹریشن کے لیے فراہم کرے گا۔ مدت سے قبل مکان خالی کرنے یا کروانے کی صورت میں فریقین کم از کم {{notice_period_days}} کا پیشگی تحریری نوٹس دینے کے پابند ہوں گے۔

یہ معاہدہ فریقین نے پڑھ و سمجھ کر روبرو گواہان دستخط و انگوٹھے ثبت کر دیے ہیں تاکہ سند رہے۔

فریقِ اوّل (مالکِ مکان): {{landlord_name}}            فریقِ دوم (کرایہ دار): {{tenant_name}}
شناختی کارڈ: {{landlord_cnic}}                        شناختی کارڈ: {{tenant_cnic}}
دستخط / انگوٹھا: ________________________              دستخط / انگوٹھا: ________________________

گواہ نمبر 1: ________________________  شناختی کارڈ: ____________________
گواہ نمبر 2: ________________________  شناختی کارڈ: ____________________
تاریخِ تحریر: {{date}}`,
    fields: [
      { id: 'f-ll-name', section_id: 'landlord', section_title_ur: 'فریقِ اوّل (مالکِ مکان / موجر)', label: 'Landlord Full Name', label_ur: 'نام مالکِ مکان', field_type: 'name', placeholder_key: 'landlord_name', required: true },
      { id: 'f-ll-father', section_id: 'landlord', section_title_ur: 'فریقِ اوّل (مالکِ مکان / موجر)', label: 'Landlord Father / Husband', label_ur: 'ولدیت / زوجیت مالکِ مکان', field_type: 'father_name', placeholder_key: 'landlord_father', required: true },
      { id: 'f-ll-cnic', section_id: 'landlord', section_title_ur: 'فریقِ اوّل (مالکِ مکان / موجر)', label: 'Landlord CNIC', label_ur: 'شناختی کارڈ مالکِ مکان', field_type: 'cnic', placeholder_key: 'landlord_cnic', required: true },
      { id: 'f-ll-phone', section_id: 'landlord', section_title_ur: 'فریقِ اوّل (مالکِ مکان / موجر)', label: 'Landlord Mobile', label_ur: 'موبائل نمبر مالکِ مکان', field_type: 'mobile', placeholder_key: 'landlord_phone', required: true },
      { id: 'f-ll-address', section_id: 'landlord', section_title_ur: 'فریقِ اوّل (مالکِ مکان / موجر)', label: 'Landlord Residential Address', label_ur: 'رہائشی پتہ مالکِ مکان', field_type: 'address', placeholder_key: 'landlord_address', required: true },

      { id: 'f-tn-name', section_id: 'tenant', section_title_ur: 'فریقِ دوم (کرایہ دار / مستاجر)', label: 'Tenant Full Name', label_ur: 'نام کرایہ دار', field_type: 'name', placeholder_key: 'tenant_name', required: true },
      { id: 'f-tn-father', section_id: 'tenant', section_title_ur: 'فریقِ دوم (کرایہ دار / مستاجر)', label: 'Tenant Father / Husband', label_ur: 'ولدیت / زوجیت کرایہ دار', field_type: 'father_name', placeholder_key: 'tenant_father', required: true },
      { id: 'f-tn-cnic', section_id: 'tenant', section_title_ur: 'فریقِ دوم (کرایہ دار / مستاجر)', label: 'Tenant CNIC', label_ur: 'شناختی کارڈ کرایہ دار', field_type: 'cnic', placeholder_key: 'tenant_cnic', required: true },
      { id: 'f-tn-phone', section_id: 'tenant', section_title_ur: 'فریقِ دوم (کرایہ دار / مستاجر)', label: 'Tenant Mobile', label_ur: 'موبائل نمبر کرایہ دار', field_type: 'mobile', placeholder_key: 'tenant_phone', required: true },
      { id: 'f-tn-address', section_id: 'tenant', section_title_ur: 'فریقِ دوم (کرایہ دار / مستاجر)', label: 'Tenant Permanent Address', label_ur: 'مستقل پتہ کرایہ دار', field_type: 'address', placeholder_key: 'tenant_address', required: true },

      { id: 'f-rent-ptype', section_id: 'property', section_title_ur: 'کرایہ شدہ مکان / فلیٹ کی مکمل تفصیل', label: 'Property / Portion Type', label_ur: 'قسمِ رہائش و پورشن', field_type: 'dropdown', placeholder_key: 'property_portion_type', required: true, options: ['Complete House', 'Ground Floor Portion', 'Upper Floor Portion', 'Flat / Apartment'], options_ur: ['مکمل رہائشی مکان', 'گراؤنڈ فلور پورشن', 'اپر پورشن (بالائی منزل)', 'فلیٹ / اپارٹمنٹ'], default_value: 'مکمل رہائشی مکان' },
      { id: 'f-rent-hno', section_id: 'property', section_title_ur: 'کرایہ شدہ مکان / فلیٹ کی مکمل تفصیل', label: 'House / Flat / Unit No.', label_ur: 'مکان / فلیٹ نمبر', field_type: 'short_text', placeholder_key: 'house_flat_no', placeholder_ur: 'مثلاً: مکان نمبر 18-C یا فلیٹ 4-A', required: true },
      { id: 'f-rent-rooms', section_id: 'property', section_title_ur: 'کرایہ شدہ مکان / فلیٹ کی مکمل تفصیل', label: 'Area & Rooms / Fittings', label_ur: 'رقبہ، کمرے، کچن و باتھ روم تفصیل', field_type: 'short_text', placeholder_key: 'area_rooms_details', placeholder_ur: 'مثلاً: 5 مرلہ، 3 بیڈ روم، 1 لاؤنج، کچن و کار پورچ', required: true },
      { id: 'f-rent-meters', section_id: 'property', section_title_ur: 'کرایہ شدہ مکان / فلیٹ کی مکمل تفصیل', label: 'Utility Meters Installed', label_ur: 'نصب شدہ بجلی، گیس و پانی میٹرز', field_type: 'short_text', placeholder_key: 'utility_meters_info', default_value: 'علیحدہ بجلی میٹر، سوئی گیس میٹر اور واٹر سپلائی کنکشن نصب ہے', required: true },
      { id: 'f-rented-address', section_id: 'property', section_title_ur: 'کرایہ شدہ مکان / فلیٹ کی مکمل تفصیل', label: 'Full Rented Property Address', label_ur: 'مکمل پتہ (گلی، محلہ / سوسائٹی، شہر)', field_type: 'address', placeholder_key: 'rented_property_address', placeholder_ur: 'گلی نمبر، بلاک، محلہ/سوسائٹی، شہر', required: true },

      { id: 'f-monthly-rent', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Monthly Rent (PKR)', label_ur: 'ماہانہ کرایہ (روپے)', field_type: 'amount', placeholder_key: 'monthly_rent', placeholder_ur: 'مثلاً: 35,000', required: true },
      { id: 'f-security-deposit', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Security Deposit (PKR)', label_ur: 'زرِ ضمانت / سیکیورٹی ڈیپازٹ (روپے)', field_type: 'amount', placeholder_key: 'security_deposit', placeholder_ur: 'مثلاً: 70,000', required: true },
      { id: 'f-annual-inc', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Annual Rent Increment (%)', label_ur: 'سالانہ کرایہ اضافہ (%)', field_type: 'short_text', placeholder_key: 'annual_increment_pct', default_value: '10', required: true },
      { id: 'f-duration', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Lease Duration', label_ur: 'مدتِ معاہدہ', field_type: 'dropdown', placeholder_key: 'tenancy_duration_months', required: true, options: ['11 Months', '12 Months (1 Year)', '24 Months (2 Years)', '36 Months (3 Years)'], options_ur: ['11 ماہ', '12 ماہ (ایک سال)', '24 ماہ (دو سال)', '36 ماہ (تین سال)'], default_value: '11 ماہ' },
      { id: 'f-payment-day', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Monthly Payment Due Day', label_ur: 'ماہانہ ادائیگی کی تاریخ', field_type: 'short_text', placeholder_key: 'payment_day_of_month', placeholder_ur: 'مثلاً: 5 تاریخ', default_value: '5', required: true },
      { id: 'f-notice-days', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Notice Period for Vacation', label_ur: 'پیشگی انخلا نوٹس کی مدت', field_type: 'dropdown', placeholder_key: 'notice_period_days', required: true, options: ['30 Days', '60 Days', '90 Days'], options_ur: ['30 دن (ایک ماہ)', '60 دن (دو ماہ)', '90 دن (تین ماہ)'], default_value: '30 دن (ایک ماہ)' },
      { id: 'f-start-date', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Commencement Date', label_ur: 'آغازِ کرایہ داری کی تاریخ', field_type: 'date', placeholder_key: 'start_date', required: true },
      { id: 'f-date', section_id: 'terms', section_title_ur: 'کرایہ، سیکیورٹی و مدتِ معاہدہ', label: 'Execution Date', label_ur: 'تاریخِ تحریر معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-ten-com',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-com',
    title: 'Commercial Shop / Office Lease Agreement',
    title_ur: 'معاہدہ کرایہ داری برائے کمرشل دکان / دفتر',
    description: 'Commercial tenancy deed covering business usage, commercial tax liabilities, fit-outs, and rent escalation.',
    description_ur: 'کاروباری دکان یا پلازہ آفس کا باضابطہ قانونی لیز ایگریمنٹ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `COMMERCIAL TENANCY LEASE AGREEMENT

This Commercial Lease Agreement is executed on this {{date}} at {{city_name}}, Pakistan, by and between:

LESSOR (LANDLORD):
Name: {{landlord_name}}, CNIC No: {{landlord_cnic}}, S/o {{landlord_father}}, Resident of {{landlord_address}}, Contact: {{landlord_phone}} (hereinafter referred to as the "Lessor").

AND

LESSEE (TENANT):
Name: {{tenant_name}}, CNIC No: {{tenant_cnic}}, S/o {{tenant_father}}, Representing Business Entity: {{business_entity_name}}, Resident of {{tenant_address}}, Contact: {{tenant_phone}} (hereinafter referred to as the "Lessee").

WHEREAS the Lessor is the absolute lawful owner of Commercial Property situated at:
{{demised_premises_address}} (hereinafter referred to as the "Demised Premises").

NOW THEREFORE, IT IS MUTUALLY AGREED BETWEEN THE PARTIES AS FOLLOWS:

1. TERM OF LEASE:
The Lessor hereby leases the Demised Premises to the Lessee for a term of {{lease_duration_years}} years, commencing from {{commencement_date}} and terminating on {{expiry_date}}.

2. MONTHLY RENT & ANNUAL INCREMENT:
The Lessee covenants to pay a net monthly rental amount of PKR {{monthly_rent_pkr}}/- (Rupees {{monthly_rent_words}}) in advance on or before the {{due_day_of_month}} day of each calendar month. The rent shall be subject to an annual escalation of {{annual_increment_percentage}}% upon completion of each 12-month period.

3. SECURITY DEPOSIT:
The Lessee has paid a refundable security deposit of PKR {{security_deposit_pkr}}/- (Rupees {{security_deposit_words}}) to the Lessor upon execution of this deed. The said security deposit shall be refunded upon peaceful hand-over of vacant possession, subject to clearance of commercial utility bills.

4. COMMERCIAL USE & LICENSES:
The premises shall be used exclusively for the lawful business of {{permitted_business_nature}} and for no other unlawful, offensive, or hazardous trade. The Lessee shall obtain all necessary municipal and corporate trade licenses at its own expense.

5. COMMERCIAL TAXES & UTILITIES:
The Lessee shall promptly pay all commercial electricity, telephone, internet, and municipal utility bills. Building property taxes shall be borne by the Lessor.

6. TERMINATION & NOTICE:
Either party may terminate this agreement prior to expiry by serving a {{notice_period_months}} months' prior written notice to the other party.

IN WITNESS WHEREOF, the parties hereto have signed this Lease Deed on the date first mentioned above.

LESSOR: ________________________ ({{landlord_name}})
LESSEE: ________________________ ({{tenant_name}})

WITNESS 1: ________________________ CNIC: ____________________
WITNESS 2: ________________________ CNIC: ____________________`,
    fields: [
      {
        id: 'f-city',
        label: 'City of Execution',
        label_ur: 'شہرِ معاہدہ',
        field_type: 'short_text',
        placeholder_key: 'city_name',
        placeholder: 'Lahore, Karachi, Islamabad',
        placeholder_ur: 'لاہور، کراچی، اسلام آباد',
        required: true,
      },
      {
        id: 'f-ll-name',
        label: 'Lessor / Owner Name',
        label_ur: 'مالک جائیداد کا نام',
        field_type: 'name',
        placeholder_key: 'landlord_name',
        required: true,
      },
      {
        id: 'f-ll-father',
        label: 'Lessor Father Name',
        label_ur: 'والد کا نام (مالک)',
        field_type: 'father_name',
        placeholder_key: 'landlord_father',
        required: true,
      },
      {
        id: 'f-ll-cnic',
        label: 'Lessor CNIC',
        label_ur: 'شناختی کارڈ (مالک)',
        field_type: 'cnic',
        placeholder_key: 'landlord_cnic',
        required: true,
      },
      {
        id: 'f-ll-address',
        label: 'Lessor Address',
        label_ur: 'پتہ مالک',
        field_type: 'address',
        placeholder_key: 'landlord_address',
        required: true,
      },
      {
        id: 'f-ll-phone',
        label: 'Lessor Phone',
        label_ur: 'فون نمبر مالک',
        field_type: 'mobile',
        placeholder_key: 'landlord_phone',
        required: true,
      },
      {
        id: 'f-tn-name',
        label: 'Lessee / Tenant Name',
        label_ur: 'کرایہ دار کا نام',
        field_type: 'name',
        placeholder_key: 'tenant_name',
        required: true,
      },
      {
        id: 'f-tn-father',
        label: 'Lessee Father Name',
        label_ur: 'والد کا نام (کرایہ دار)',
        field_type: 'father_name',
        placeholder_key: 'tenant_father',
        required: true,
      },
      {
        id: 'f-tn-cnic',
        label: 'Lessee CNIC',
        label_ur: 'شناختی کارڈ (کرایہ دار)',
        field_type: 'cnic',
        placeholder_key: 'tenant_cnic',
        required: true,
      },
      {
        id: 'f-tn-biz',
        label: 'Lessee Business Name / Entity',
        label_ur: 'کاروباری فرم یا کمپنی کا نام',
        field_type: 'short_text',
        placeholder_key: 'business_entity_name',
        placeholder: 'e.g. Apex Legal Solutions Pvt Ltd',
        placeholder_ur: 'مثلاً: ایپکس لیگل سلوشنز پرائیویٹ لمیٹڈ',
        required: true,
      },
      {
        id: 'f-tn-address',
        label: 'Lessee Address',
        label_ur: 'پتہ کرایہ دار',
        field_type: 'address',
        placeholder_key: 'tenant_address',
        required: true,
      },
      {
        id: 'f-tn-phone',
        label: 'Lessee Phone',
        label_ur: 'فون نمبر کرایہ دار',
        field_type: 'mobile',
        placeholder_key: 'tenant_phone',
        required: true,
      },
      {
        id: 'f-premises-addr',
        label: 'Commercial Premises Address',
        label_ur: 'کمرشل جائیداد / دکان کا مکمل پتہ',
        field_type: 'long_text',
        placeholder_key: 'demised_premises_address',
        required: true,
      },
      {
        id: 'f-lease-duration',
        label: 'Lease Duration (Years)',
        label_ur: 'لیز کی مدت (سال)',
        field_type: 'dropdown',
        placeholder_key: 'lease_duration_years',
        required: true,
        options: ['1 Year', '2 Years', '3 Years', '5 Years'],
        options_ur: ['1 سال', '2 سال', '3 سال', '5 سال'],
        default_value: '2 Years',
      },
      {
        id: 'f-rent-pkr',
        label: 'Monthly Rent (PKR figures)',
        label_ur: 'ماہانہ کرایہ (ہندسوں میں)',
        field_type: 'amount',
        placeholder_key: 'monthly_rent_pkr',
        placeholder: 'e.g. 75,000',
        placeholder_ur: 'مثلاً: 75,000',
        required: true,
      },
      {
        id: 'f-rent-words',
        label: 'Monthly Rent (in Words)',
        label_ur: 'ماہانہ کرایہ (الفاظ میں)',
        field_type: 'short_text',
        placeholder_key: 'monthly_rent_words',
        placeholder: 'e.g. Seventy Five Thousand',
        placeholder_ur: 'مثلاً: پچھتر ہزار روپے',
        required: true,
      },
      {
        id: 'f-increment',
        label: 'Annual Increment (%)',
        label_ur: 'سالانہ کرایہ میں اضافہ کا تناسب (%)',
        field_type: 'dropdown',
        placeholder_key: 'annual_increment_percentage',
        required: true,
        options: ['5%', '10%', '15%', '20%'],
        options_ur: ['5 فیصد', '10 فیصد', '15 فیصد', '20 فیصد'],
        default_value: '10%',
      },
      {
        id: 'f-sec-deposit',
        label: 'Security Deposit (PKR figures)',
        label_ur: 'سیکیورٹی ڈیپازٹ (ہندسوں میں)',
        field_type: 'amount',
        placeholder_key: 'security_deposit_pkr',
        required: true,
      },
      {
        id: 'f-sec-words',
        label: 'Security Deposit (in Words)',
        label_ur: 'سیکیورٹی ڈیپازٹ (الفاظ میں)',
        field_type: 'short_text',
        placeholder_key: 'security_deposit_words',
        required: true,
      },
      {
        id: 'f-biz-nature',
        label: 'Nature of Business',
        label_ur: 'کاروبار کی نوعیت',
        field_type: 'short_text',
        placeholder_key: 'permitted_business_nature',
        placeholder: 'e.g. Corporate Law Office, Retail Outlet, IT Services',
        placeholder_ur: 'مثلاً: کارپوریٹ لا آفس، ریٹیل دکان، آئی ٹی سروسز',
        required: true,
      },
      {
        id: 'f-comm-date',
        label: 'Commencement Date',
        label_ur: 'تاریخ آغاز',
        field_type: 'date',
        placeholder_key: 'commencement_date',
        required: true,
      },
      {
        id: 'f-exp-date',
        label: 'Expiry Date',
        label_ur: 'تاریخ اختتام',
        field_type: 'date',
        placeholder_key: 'expiry_date',
        required: true,
      },
      {
        id: 'f-due-day',
        label: 'Monthly Due Day',
        label_ur: 'ماہانہ آخری تاریخ ادائیگی',
        field_type: 'short_text',
        placeholder_key: 'due_day_of_month',
        default_value: '10th',
        required: true,
      },
      {
        id: 'f-notice-mo',
        label: 'Notice Period (Months)',
        label_ur: 'نوٹس کی مدت (مہینے)',
        field_type: 'dropdown',
        placeholder_key: 'notice_period_months',
        required: true,
        options: ['1 Month', '2 Months', '3 Months'],
        options_ur: ['1 ماہ', '2 ماہ', '3 ماہ'],
        default_value: '2 Months',
      },
      {
        id: 'f-date',
        label: 'Execution Date',
        label_ur: 'تاریخ تحریر',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },

  // ==========================================================================
  // 3. CONTRACTS & AGREEMENTS (کاروباری معاہدات)
  // ==========================================================================
  {
    id: 'tpl-con-sale',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-agreements',
    title: 'Agreement to Sell Immovable Property (معاہدہ بیع جائیداد)',
    title_ur: 'اقرار نامہ بیعانہ و معاہدہ فروخت جائیداد غیر منقولہ',
    description: 'Comprehensive property sale agreement under Contract Act 1872 with structured property schedule (type, plot/house no., Khewat/Khasra, PT-1/Fard, area, dimensions, construction, 4 boundaries) and default penalties.',
    description_ur: 'کنٹریکٹ ایکٹ 1872 کے تحت جائیداد غیر منقولہ کا مکمل معاہدہ بیع بمعہ قسمِ جائیداد، کھیوٹ/خسرہ/PT-1، رقبہ و پیمائش، تعمیرات، علیحدہ حدودِ اربعہ اور ہرجانہ و رجسٹری شرائط۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ بیعانہ و معاہدہ بیع جائیداد غیر منقولہ
(زیرِ دفعات کنٹریکٹ ایکٹ 1872)

آج مورخہ {{date}} کو بمقام {{mauza_tehsil_district}} فریقینِ ذیل کے مابین یہ معاہدہ بیع بقائمی ہوش و حواس و برضا و رغبت تحریر و تکمیل پاتا ہے:

فریقِ اوّل (بائع / فروخت کنندہ):
جناب / محترمہ {{seller_name}} ولد / زوجہ {{seller_father}}، حامل شناختی کارڈ نمبر {{seller_cnic}}، موبائل نمبر {{seller_mobile}}، ساکن {{seller_address}}۔

فریقِ دوم (مشتری / خریدار):
جناب / محترمہ {{buyer_name}} ولد / زوجہ {{buyer_father}}، حامل شناختی کارڈ نمبر {{buyer_cnic}}، موبائل نمبر {{buyer_mobile}}، ساکن {{buyer_address}}۔

جدولِ تفصیلِ جائیدادِ مبیعہ و حدودِ اربعہ:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{house_plot_no}}
• گلی / محلہ / سوسائٹی: {{street_mohalla}} | موضع، تحصیل و ضلع: {{mauza_tehsil_district}}
• کھیوٹ / کھتونی / خسرہ نمبر: {{khewat_khasra}} | PT-1 / فرد / سابقہ رجسٹری حوالہ: {{prior_title_ref}}
• کل رقبہ: {{land_area}} | پیمائش (فرنٹ × لمبائی): {{dimensions}}
• تعمیراتی حالت و میٹرز: {{construction_utilities}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

چونکہ فریقِ اوّل مندرجہ بالا جدول کی جائیداد کا تنہا قانونی مالک و قابض ہے اور جائیدادِ ہٰذا ہر قسم کے رہن، قرض، کفالت، سرکاری واجبات اور قانونی تنازعے سے مکمل طور پر پاک ہے۔ فریقِ اوّل نے اپنی آزاد مرضی سے یہ جائیداد فریقِ دوم کے ہاتھ فروخت کرنے کا قطعی معاہدہ کیا ہے، جس کی شرائط حسبِ ذیل ہیں:

1۔ کل زرِ ثمن: جائیدادِ مبیعہ کی کل قیمت مبلغ {{total_price_pkr}} روپے (بالفاظ: {{total_price_words}} روپے فقط) باہمی رضامندی سے طے پائی ہے۔
2۔ ادائیگی بیعانہ: فریقِ دوم نے مبلغ {{bayana_paid_pkr}} روپے بذریعہ {{payment_mode}} بطور بیعانہ روبرو گواہان فریقِ اوّل کو ادا کر دیے ہیں، جس کی وصولی فریقِ اوّل نے تسلیم کر لی ہے۔
3۔ بقیہ زرِ ثمن، رجسٹری و قبضہ: بقیہ رقم مبلغ {{balance_amount_pkr}} روپے فریقِ دوم مورخہ {{target_date}} تک ادا کرے گا اور فریقِ اوّل اسی روز سب رجسٹرار آفس / اراضی ریکارڈ سینٹر / سوسائٹی میں حاضر ہو کر باقاعدہ رجسٹری بیع نامہ یا انتقال حقیت فریقِ دوم کے نام کروا کر خالی و پرامن قبضہ بمعہ اصل کاغذاتِ ملکیت موقع پر حوالے کرے گا۔
4۔ سابقہ واجبات و ٹیکس کی ذمہ داری: تاریخِ رجسٹری / حوالگی قبضہ تک کے تمام سابقہ پراپرٹی ٹیکس، بجلی، گیس، پانی اور سوسائٹی واجبات فریقِ اوّل کے ذمہ ہوں گے، جبکہ رجسٹری و اسٹامپ ڈیوٹی اور سرکاری ٹیکسز حسبِ قانون و باہمی رضامندی ادا کیے جائیں گے۔
5۔ شرطِ خلاف ورزی و ہرجانہ: اگر فریقِ اوّل مقررہ تاریخ پر رجسٹری یا انتقال کروانے سے انکار یا ٹال مٹول کرے تو وہ دوگنا بیعانہ مبلغ {{penalty_amount_pkr}} روپے فریقِ دوم کو ادا کرنے کا پابند ہوگا اور فریقِ دوم کو بذریعہ عدالت ڈگری تعمیلِ مختص (Specific Performance) حاصل کرنے کا مکمل قانونی حق حاصل ہوگا؛ اور اگر فریقِ دوم مقررہ تاریخ تک بقیہ رقم ادا نہ کرے تو اس کا بیعانہ ضبط تصور ہوگا۔

یہ معاہدہ فریقین اور ان کے قانونی ورثاء پر لازم و نافذ ہوگا۔ روبرو گواہان دستخط و انگوٹھے ثبت کر دیے گئے ہیں۔

فریقِ اوّل (فروخت کنندہ): {{seller_name}} ({{seller_cnic}})       دستخط / انگوٹھا: ____________________
فریقِ دوم (خریدار): {{buyer_name}} ({{buyer_cnic}})              دستخط / انگوٹھا: ____________________

گواہ اوّل: {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})    دستخط: ____________________
گواہ دوم: {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})    دستخط: ____________________
تاریخِ تحریر: {{date}}`,
    fields: [
      { id: 'f-s-name', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Full Name', label_ur: 'نام فروخت کنندہ', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-s-father', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Father / Husband', label_ur: 'ولدیت / زوجیت فروخت کنندہ', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-s-cnic', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller CNIC', label_ur: 'شناختی کارڈ فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-s-mobile', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Mobile', label_ur: 'موبائل نمبر فروخت کنندہ', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-s-address', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Address', label_ur: 'پتہ فروخت کنندہ', field_type: 'address', placeholder_key: 'seller_address', required: true },

      { id: 'f-b-name', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Full Name', label_ur: 'نام خریدار', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-b-father', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Father / Husband', label_ur: 'ولدیت / زوجیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-b-cnic', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-b-mobile', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Mobile', label_ur: 'موبائل نمبر خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-b-address', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },

      { id: 'f-cs-ptype', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop / Plaza', 'Agricultural Land', 'Flat / Apartment'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان / پلازہ', 'زرعی اراضی', 'فلیٹ / اپارٹمنٹ'], default_value: 'رہائشی مکان' },
      { id: 'f-cs-hno', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'house_plot_no', placeholder_ur: 'مثلاً: پلاٹ نمبر 24-B یا مکان 12', required: true },
      { id: 'f-cs-st', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Street / Mohalla / Society', label_ur: 'گلی / محلہ / ہاؤسنگ سوسائٹی', field_type: 'short_text', placeholder_key: 'street_mohalla', required: true },
      { id: 'f-cs-mz', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Mauza, Tehsil & District', label_ur: 'موضع، تحصیل و ضلع', field_type: 'short_text', placeholder_key: 'mauza_tehsil_district', required: true },
      { id: 'f-cs-kh', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Khewat / Khatooni / Khasra No.', label_ur: 'کھیوٹ / کھتونی / خسرہ نمبر', field_type: 'short_text', placeholder_key: 'khewat_khasra', required: true },
      { id: 'f-cs-ref', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'PT-1 / Fard / Prior Registry Ref', label_ur: 'PT-1 / فرد / سابقہ رجسٹری حوالہ', field_type: 'short_text', placeholder_key: 'prior_title_ref', default_value: 'حسبِ سابقہ رجسٹری و فردِ ملکیت', required: false },
      { id: 'f-cs-ar', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Total Area', label_ur: 'کل رقبہ (کنال / مرلہ / مربع فٹ)', field_type: 'short_text', placeholder_key: 'land_area', placeholder_ur: 'مثلاً: 5 مرلہ (1125 مربع فٹ)', required: true },
      { id: 'f-cs-dim', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Dimensions (Front x Depth)', label_ur: 'پیمائش (فرنٹ × لمبائی فٹ)', field_type: 'short_text', placeholder_key: 'dimensions', placeholder_ur: 'مثلاً: 25 فٹ × 45 فٹ', default_value: 'حسبِ موقع پیمائش', required: false },
      { id: 'f-cs-con', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Construction & Utility Meters', label_ur: 'تعمیراتی حالت و میٹرز (بجلی/گیس/پانی)', field_type: 'short_text', placeholder_key: 'construction_utilities', default_value: 'بمعہ جملہ تعمیرات، راستہ و بجلی/گیس میٹرز', required: false },

      { id: 'f-cs-bn', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'North Boundary (Shumalan)', label_ur: 'حدِ شمال (North)', field_type: 'short_text', placeholder_key: 'boundary_north', required: true },
      { id: 'f-cs-bs', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'South Boundary (Junooban)', label_ur: 'حدِ جنوب (South)', field_type: 'short_text', placeholder_key: 'boundary_south', required: true },
      { id: 'f-cs-be', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'East Boundary (Sharqan)', label_ur: 'حدِ مشرق (East)', field_type: 'short_text', placeholder_key: 'boundary_east', required: true },
      { id: 'f-cs-bw', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'West Boundary (Gharban)', label_ur: 'حدِ مغرب (West)', field_type: 'short_text', placeholder_key: 'boundary_west', required: true },

      { id: 'f-tot-price', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Total Sale Price (PKR)', label_ur: 'کل قیمت بیع (روپے)', field_type: 'amount', placeholder_key: 'total_price_pkr', required: true },
      { id: 'f-tot-words', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Total Sale Price in Words', label_ur: 'کل قیمت الفاظ میں', field_type: 'short_text', placeholder_key: 'total_price_words', required: true },
      { id: 'f-bayana-pd', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Earnest Money Paid (PKR)', label_ur: 'ادا شدہ بیعانہ (روپے)', field_type: 'amount', placeholder_key: 'bayana_paid_pkr', required: true },
      { id: 'f-pay-mode', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Payment Mode', label_ur: 'طریقہ ادائیگی', field_type: 'radio', placeholder_key: 'payment_mode', options: ['Cash', 'Pay Order / Cheque', 'Online Transfer'], options_ur: ['نقدی', 'پے آرڈر / چیک', 'آن لائن بینک ٹرانسفر'], default_value: 'نقدی', required: true },
      { id: 'f-bal-amt', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Balance Amount (PKR)', label_ur: 'بقیہ رقم (روپے)', field_type: 'amount', placeholder_key: 'balance_amount_pkr', required: true },
      { id: 'f-pen-amt', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Penalty / Double Bayana (PKR)', label_ur: 'ہرجانہ / دوگنا بیعانہ (روپے)', field_type: 'amount', placeholder_key: 'penalty_amount_pkr', required: true },
      { id: 'f-target-date', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Final Target Date', label_ur: 'آخری تاریخ ادائیگی و رجسٹری', field_type: 'date', placeholder_key: 'target_date', required: true },
      { id: 'f-date', section_id: 'payment', section_title_ur: 'مالی تفصیلات، بیعانہ و آخری تاریخ', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },

      { id: 'f-cs-w1n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-cs-w1c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-cs-w2n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-cs-w2c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },
  {
    id: 'tpl-con-serv',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Master Service Agreement & Consultancy',
    title_ur: 'معاہدہ فراہمی خدمات و کنسلٹنسی',
    description: 'Corporate independent contractor consultancy contract covering deliverables, payment milestones, and intellectual property.',
    description_ur: 'پیشہ ورانہ کنسلٹنسی، آئی ٹی و بزنس سروسز کی فراہمی کا تجارتی معاہدہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `MASTER SERVICES & CONSULTANCY AGREEMENT

This Master Services Agreement is entered into on {{date}} at {{city}}, Pakistan, between:

CLIENT:
Name: {{client_name}}, CNIC/Registration: {{client_reg_no}}, Address: {{client_address}}, represented by {{client_representative}}.

AND

SERVICE PROVIDER / CONSULTANT:
Name: {{provider_name}}, Business Registration / CNIC: {{provider_reg_no}}, Address: {{provider_address}}, represented by {{provider_representative}}.

NOW, THEREFORE, the Parties agree as follows:

1. SCOPE OF SERVICES:
The Service Provider agrees to perform professional services described as: {{scope_of_work_summary}}.

2. FEES & PAYMENT SCHEDULE:
In consideration of the Services, Client shall pay a total contractual fee of PKR {{total_fee_pkr}}/- (Rupees {{total_fee_words}}). Payments shall be disbursed according to the following milestones: {{payment_milestones}}.

3. TERM & TERMINATION:
This Agreement shall commence on {{start_date}} and shall remain in effect until {{completion_date}}. Either party may terminate with {{termination_notice_days}} days prior written notice.

4. CONFIDENTIALITY & INTELLECTUAL PROPERTY:
All proprietary deliverables, source codes, documents, and business records created under this contract shall belong exclusively to the Client. The Service Provider shall not disclose confidential data to any third party.

IN WITNESS WHEREOF, the Parties execute this Agreement through their authorized signatories.

CLIENT: ________________________ ({{client_name}})
SERVICE PROVIDER: ________________________ ({{provider_name}})
DATE: {{date}}`,
    fields: [
      {
        id: 'f-city',
        label: 'City',
        label_ur: 'شہر',
        field_type: 'short_text',
        placeholder_key: 'city',
        required: true,
      },
      {
        id: 'f-c-name',
        label: 'Client Company / Name',
        label_ur: 'کلائنٹ / کمپنی کا نام',
        field_type: 'name',
        placeholder_key: 'client_name',
        required: true,
      },
      {
        id: 'f-c-reg',
        label: 'Client CNIC / NTN',
        label_ur: 'کلائنٹ این ٹی این / شناختی کارڈ',
        field_type: 'short_text',
        placeholder_key: 'client_reg_no',
        required: true,
      },
      {
        id: 'f-c-rep',
        label: 'Client Authorized Representative',
        label_ur: 'کلائنٹ نمائندہ کا نام',
        field_type: 'name',
        placeholder_key: 'client_representative',
        required: true,
      },
      {
        id: 'f-c-addr',
        label: 'Client Address',
        label_ur: 'کلائنٹ کا پتہ',
        field_type: 'address',
        placeholder_key: 'client_address',
        required: true,
      },
      {
        id: 'f-p-name',
        label: 'Service Provider Name',
        label_ur: 'سروس پرووائیڈر / کنسلٹنٹ کا نام',
        field_type: 'name',
        placeholder_key: 'provider_name',
        required: true,
      },
      {
        id: 'f-p-reg',
        label: 'Provider CNIC / NTN',
        label_ur: 'پرووائیڈر این ٹی این / شناختی کارڈ',
        field_type: 'short_text',
        placeholder_key: 'provider_reg_no',
        required: true,
      },
      {
        id: 'f-p-rep',
        label: 'Provider Authorized Representative',
        label_ur: 'پرووائیڈر مجاز نمائندہ',
        field_type: 'name',
        placeholder_key: 'provider_representative',
        required: true,
      },
      {
        id: 'f-p-addr',
        label: 'Provider Address',
        label_ur: 'پرووائیڈر کا پتہ',
        field_type: 'address',
        placeholder_key: 'provider_address',
        required: true,
      },
      {
        id: 'f-sow',
        label: 'Scope of Work Summary',
        label_ur: 'سروسز کا خلاصہ و تفصیل',
        field_type: 'long_text',
        placeholder_key: 'scope_of_work_summary',
        required: true,
      },
      {
        id: 'f-fee-pkr',
        label: 'Total Contract Fee (PKR)',
        label_ur: 'کل فیس / معاوضہ (روپے)',
        field_type: 'amount',
        placeholder_key: 'total_fee_pkr',
        required: true,
      },
      {
        id: 'f-fee-words',
        label: 'Fee in Words',
        label_ur: 'فیس (الفاظ میں)',
        field_type: 'short_text',
        placeholder_key: 'total_fee_words',
        required: true,
      },
      {
        id: 'f-milestones',
        label: 'Payment Milestones Breakdown',
        label_ur: 'ادائیگی کی شرائط / مراحل',
        field_type: 'long_text',
        placeholder_key: 'payment_milestones',
        default_value: '50% upon signing, 50% upon final acceptance',
        required: true,
      },
      {
        id: 'f-start-date',
        label: 'Start Date',
        label_ur: 'تاریخ آغاز',
        field_type: 'date',
        placeholder_key: 'start_date',
        required: true,
      },
      {
        id: 'f-comp-date',
        label: 'Completion Date',
        label_ur: 'تاریخ تکمیل',
        field_type: 'date',
        placeholder_key: 'completion_date',
        required: true,
      },
      {
        id: 'f-notice-days',
        label: 'Termination Notice (Days)',
        label_ur: 'نوٹس برائے خاتمہ (دن)',
        field_type: 'dropdown',
        placeholder_key: 'termination_notice_days',
        required: true,
        options: ['15 Days', '30 Days', '60 Days'],
        options_ur: ['15 دن', '30 دن', '60 دن'],
        default_value: '30 Days',
      },
      {
        id: 'f-date',
        label: 'Execution Date',
        label_ur: 'تاریخ معاہدہ',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },

  // ==========================================================================
  // 4. LEGAL NOTICES OF DEMAND (قانونی نوٹسز)
  // ==========================================================================
  {
    id: 'tpl-not-rec',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-rec',
    title: 'Legal Demand Notice for Payment Recovery',
    title_ur: 'قانونی نوٹس برائے وصولی واجبات و رقم',
    description: 'Formal pre-litigation legal notice demanding settlement of outstanding debt within 14 days under the Contract Act.',
    description_ur: 'واجب الادا رقم کی 14 روزہ باضابطہ وصولی کا قانونی نوٹس۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `LEGAL NOTICE OF DEMAND
(UNDER SECTION 73 OF THE CONTRACT ACT, 1872)

BY REGISTERED A.D. & TCS COURIER

DATE: {{date}}

TO:
{{defaulter_name}} S/o {{defaulter_father}}
Resident / Office at: {{defaulter_address}}
CNIC No: {{defaulter_cnic}}, Contact: {{defaulter_phone}}

FROM:
Advocate {{advocate_name}}, High Court / District Courts Bar
Chamber at: {{advocate_chamber_address}}
Acting under instructions from and on behalf of my client:
{{client_name}} S/o {{client_father}}, Resident of {{client_address}}.

SUBJECT: LEGAL NOTICE FOR RECOVERY OF OUTSTANDING SUM OF PKR {{outstanding_amount_pkr}}/- (RUPEES {{outstanding_amount_words}}) ALONG WITH DAMAGES.

Sir/Madam,

Under instructions from my aforesaid client, I do hereby serve upon you this Legal Notice of Demand as follows:

1. That my client and you entered into a lawful commercial engagement/transaction regarding {{transaction_nature}} on or about {{transaction_date}}.

2. That against the said services/obligation, a liquidated outstanding sum of PKR {{outstanding_amount_pkr}}/- became legitimately due and payable by you to my client.

3. That despite repeated verbal demands, emails, and reminders, you have failed, neglected, and refused to discharge your lawful liability, which constitutes a deliberate breach of contract.

4. That your willful refusal has caused severe financial hardship, mental agony, and business disruption to my client.

NOW THEREFORE, through this Legal Notice, you are hereby called upon to pay and liquidate the aforesaid outstanding amount of PKR {{outstanding_amount_pkr}}/- along with legal fees of PKR {{legal_costs_pkr}}/- to my client within {{remedy_period_days}} days of receipt of this notice, FAILING WHICH my client has instructed me to institute appropriate Civil Recovery Suit under Order XXXVII CPC and/or criminal prosecution under Pakistan Penal Code before the Court of competent jurisdiction entirely at your risk, cost, and legal consequences.

A copy of this notice is retained in our chamber records for future judicial reliance.

Yours faithfully,

ADVOCATE {{advocate_name}}
Advocate High Court / District Bar
{{advocate_chamber_address}}`,
    fields: [
      {
        id: 'f-adv-name',
        label: 'Advocate Name',
        label_ur: 'نام وکیل (نوٹس دہندہ)',
        field_type: 'name',
        placeholder_key: 'advocate_name',
        required: true,
      },
      {
        id: 'f-adv-chamb',
        label: 'Advocate Chamber Address',
        label_ur: 'ایڈریس چیمبر وکیل',
        field_type: 'address',
        placeholder_key: 'advocate_chamber_address',
        required: true,
      },
      {
        id: 'f-cl-name',
        label: 'Client Name',
        label_ur: 'نام سائل / موکل',
        field_type: 'name',
        placeholder_key: 'client_name',
        required: true,
      },
      {
        id: 'f-cl-father',
        label: 'Client Father Name',
        label_ur: 'ولدیت موکل',
        field_type: 'father_name',
        placeholder_key: 'client_father',
        required: true,
      },
      {
        id: 'f-cl-address',
        label: 'Client Address',
        label_ur: 'پتہ موکل',
        field_type: 'address',
        placeholder_key: 'client_address',
        required: true,
      },
      {
        id: 'f-def-name',
        label: 'Defaulter / Recipient Name',
        label_ur: 'نام ڈیفالٹر (جسے نوٹس بھیجا جائے)',
        field_type: 'name',
        placeholder_key: 'defaulter_name',
        required: true,
      },
      {
        id: 'f-def-father',
        label: 'Defaulter Father Name',
        label_ur: 'ولدیت نوٹس الیہ',
        field_type: 'father_name',
        placeholder_key: 'defaulter_father',
        required: true,
      },
      {
        id: 'f-def-cnic',
        label: 'Defaulter CNIC',
        label_ur: 'شناختی کارڈ نوٹس الیہ',
        field_type: 'cnic',
        placeholder_key: 'defaulter_cnic',
        required: true,
      },
      {
        id: 'f-def-phone',
        label: 'Defaulter Phone',
        label_ur: 'فون نمبر نوٹس الیہ',
        field_type: 'mobile',
        placeholder_key: 'defaulter_phone',
        required: true,
      },
      {
        id: 'f-def-addr',
        label: 'Defaulter Address',
        label_ur: 'پتہ نوٹس الیہ',
        field_type: 'address',
        placeholder_key: 'defaulter_address',
        required: true,
      },
      {
        id: 'f-trans-nat',
        label: 'Transaction / Contract Nature',
        label_ur: 'لین دین / معاہدے کی نوعیت',
        field_type: 'short_text',
        placeholder_key: 'transaction_nature',
        placeholder: 'e.g. Sale of Goods, Loan, Professional Services rendered',
        placeholder_ur: 'مثلاً: ادھار رقم، سامان کی فراہمی، خدمات کا بل',
        required: true,
      },
      {
        id: 'f-trans-date',
        label: 'Transaction Date',
        label_ur: 'تاریخ لین دین',
        field_type: 'date',
        placeholder_key: 'transaction_date',
        required: true,
      },
      {
        id: 'f-amt-pkr',
        label: 'Outstanding Amount (PKR)',
        label_ur: 'واجب الادا رقم (ہندسوں میں)',
        field_type: 'amount',
        placeholder_key: 'outstanding_amount_pkr',
        required: true,
      },
      {
        id: 'f-amt-words',
        label: 'Outstanding Amount in Words',
        label_ur: 'واجب الادا رقم (الفاظ میں)',
        field_type: 'short_text',
        placeholder_key: 'outstanding_amount_words',
        required: true,
      },
      {
        id: 'f-legal-costs',
        label: 'Notice Legal Cost (PKR)',
        label_ur: 'قانونی اخراجات نوٹس (روپے)',
        field_type: 'amount',
        placeholder_key: 'legal_costs_pkr',
        default_value: '25,000',
        required: true,
      },
      {
        id: 'f-remedy-days',
        label: 'Remedy / Payment Window (Days)',
        label_ur: 'مہلت برائے ادائیگی (دن)',
        field_type: 'dropdown',
        placeholder_key: 'remedy_period_days',
        required: true,
        options: ['7 Days', '14 Days', '30 Days'],
        options_ur: ['7 دن', '14 دن', '30 دن'],
        default_value: '14 Days',
      },
      {
        id: 'f-date',
        label: 'Date of Notice',
        label_ur: 'تاریخ نوٹس',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },
  {
    id: 'tpl-not-evict',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-evict',
    title: 'Statutory Eviction Notice under Rent Restriction Act',
    title_ur: 'قانونی نوٹس برائے بے دخلی کرایہ دار',
    description: 'Mandatory statutory eviction notice served upon tenant for lease expiry or default in rent payments.',
    description_ur: 'رینٹڈ پریمسز ایکٹ کے تحت کرایہ دار کو مکان خالی کرنے کا باضابطہ نوٹس۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بذریعہ رجسٹری اے ڈی و کورئیر سروس

قانونی نوٹس برائے بے دخلی کرایہ دار
(زیر پنجاب / سندھ رینٹڈ پریمسز ایکٹ)

بخدمت:
{{tenant_name}} ولد {{tenant_father}}
موجودہ رہائش: {{rented_property_address}}
شناختی کارڈ نمبر: {{tenant_cnic}}

منجانب وکیل ایڈووکیٹ:
{{advocate_name}}، ایڈووکیٹ ہائی کورٹ
چیمبر ایڈریس: {{advocate_chamber_address}}
بروئے ہدایت موکل: {{landlord_name}} ولد {{landlord_father}}، ساکن {{landlord_address}}۔

جناب،
میرے موکل نے مجھے حسبِ ذیل قانونی نوٹس آپ کو ارسال کرنے کی ہدایت کی ہے:

1۔ یہ کہ آپ میرے موکل کے مکان واقع {{rented_property_address}} میں بحیثیت کرایہ دار ماہانہ مبلغ {{monthly_rent_pkr}} روپے پر مقیم ہیں۔

2۔ یہ کہ آپ اور میرے موکل کے درمیان کرایہ داری کی مقررہ مدت بتاریخ {{lease_end_date}} کو مکمل ہو چکی ہے، اور میرے موکل کو مذکورہ مکان کی ذاتی ضرورت ہے۔

3۔ یہ کہ آپ نے گزشتہ {{unpaid_months_count}} ماہ کا کرایہ مبلغ {{total_unpaid_rent_pkr}} روپے بھی تاحال ادا نہیں کیا ہے اور کرایہ داری کے بنیادی شرائط کی مسلسل خلاف ورزی کے مرتکب ہوئے ہیں۔

لہٰذا اس قانونی نوٹس کے ذریعے آپ کو مطلع کیا جاتا ہے کہ نوٹس ہذا کی وصولی کے {{vacation_notice_days}} دن کے اندر اندر مکان مذکورہ کا خالی و پرامن قبضہ میرے موکل کے حوالے کریں اور بقایا کرایہ جات ادا کریں۔ بصورت دیگر آپ کے خلاف رینٹ ٹربیونل کی عدالت میں بے دخلی کا مقدمہ دائر کر دیا جائے گا جس کے تمام تر عدالتی و مالی نتائج کے ذمہ دار آپ خود ہوں گے۔

دستخط وکیل: ________________________
ایڈووکیٹ ہائی کورٹ
تاریخ: {{date}}`,
    fields: [
      {
        id: 'f-adv-name',
        label: 'Advocate Name',
        label_ur: 'نام وکیل',
        field_type: 'name',
        placeholder_key: 'advocate_name',
        required: true,
      },
      {
        id: 'f-adv-addr',
        label: 'Advocate Chamber Address',
        label_ur: 'چیمبر ایڈریس وکیل',
        field_type: 'address',
        placeholder_key: 'advocate_chamber_address',
        required: true,
      },
      {
        id: 'f-ll-name',
        label: 'Landlord Name',
        label_ur: 'نام مالک مکان',
        field_type: 'name',
        placeholder_key: 'landlord_name',
        required: true,
      },
      {
        id: 'f-ll-father',
        label: 'Landlord Father Name',
        label_ur: 'ولدیت مالک مکان',
        field_type: 'father_name',
        placeholder_key: 'landlord_father',
        required: true,
      },
      {
        id: 'f-ll-addr',
        label: 'Landlord Address',
        label_ur: 'پتہ مالک مکان',
        field_type: 'address',
        placeholder_key: 'landlord_address',
        required: true,
      },
      {
        id: 'f-tn-name',
        label: 'Tenant Name',
        label_ur: 'نام کرایہ دار',
        field_type: 'name',
        placeholder_key: 'tenant_name',
        required: true,
      },
      {
        id: 'f-tn-father',
        label: 'Tenant Father Name',
        label_ur: 'ولدیت کرایہ دار',
        field_type: 'father_name',
        placeholder_key: 'tenant_father',
        required: true,
      },
      {
        id: 'f-tn-cnic',
        label: 'Tenant CNIC',
        label_ur: 'شناختی کارڈ کرایہ دار',
        field_type: 'cnic',
        placeholder_key: 'tenant_cnic',
        required: true,
      },
      {
        id: 'f-prop-addr',
        label: 'Rented Premises Address',
        label_ur: 'مکان کا مکمل پتہ',
        field_type: 'long_text',
        placeholder_key: 'rented_property_address',
        required: true,
      },
      {
        id: 'f-rent-pkr',
        label: 'Monthly Rent (PKR)',
        label_ur: 'ماہانہ کرایہ (روپے)',
        field_type: 'amount',
        placeholder_key: 'monthly_rent_pkr',
        required: true,
      },
      {
        id: 'f-lease-end',
        label: 'Lease Expiry Date',
        label_ur: 'تاریخ اختتامِ مدت معاہدہ',
        field_type: 'date',
        placeholder_key: 'lease_end_date',
        required: true,
      },
      {
        id: 'f-unpaid-months',
        label: 'Unpaid Months Count',
        label_ur: 'نا ادا شدہ مہینوں کی تعداد',
        field_type: 'short_text',
        placeholder_key: 'unpaid_months_count',
        placeholder: 'e.g. 2 Months',
        placeholder_ur: 'مثلاً: 2 ماہ',
        required: true,
      },
      {
        id: 'f-tot-unpaid',
        label: 'Total Unpaid Rent (PKR)',
        label_ur: 'کل واجب الادا کرایہ (روپے)',
        field_type: 'amount',
        placeholder_key: 'total_unpaid_rent_pkr',
        required: true,
      },
      {
        id: 'f-vac-days',
        label: 'Vacation Window (Days)',
        label_ur: 'مکان خالی کرنے کی مہلت (دن)',
        field_type: 'dropdown',
        placeholder_key: 'vacation_notice_days',
        required: true,
        options: ['15 Days', '30 Days', '60 Days'],
        options_ur: ['15 دن', '30 دن', '60 دن'],
        default_value: '30 دن',
      },
      {
        id: 'f-date',
        label: 'Date of Notice',
        label_ur: 'تاریخ نوٹس',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },

  // ==========================================================================
  // 5. POWERS OF ATTORNEY (مختار نامہ عام و خاص)
  // ==========================================================================
  {
    id: 'tpl-poa-gen',
    category_id: 'cat-property',
    subcategory_id: '',
    title: 'General Power of Attorney (مختار نامہ عام برائے جائیداد)',
    title_ur: 'مختار نامہ عام برائے انتظام، انصرام و فروختِ جائیداد',
    description: 'Comprehensive General Power of Attorney under Powers of Attorney Act 1882 with structured property schedule, Khewat/Khasra/PT-1, four boundaries, and full authority clauses.',
    description_ur: 'پاورز آف اٹارنی ایکٹ 1882 کے تحت جائیداد کے انتظام، انصرام، رجسٹری، انتقال اور عدالتی پیروی کے جملہ اختیارات کا باضابطہ مختار نامہ عام بمعہ مکمل تفصیلِ جائیداد۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

مختار نامہ عام برائے انتظام، انصرام و فروختِ جائیداد
(زیرِ دفعات پاورز آف اٹارنی ایکٹ 1882)

منکہ {{principal_name}} ولد / زوجہ {{principal_father}}، حامل شناختی کارڈ نمبر {{principal_cnic}}، موبائل {{principal_mobile}}، ساکن {{principal_address}}۔

چونکہ من مقر مندرجہ ذیل جدول کی جائیداد کا تنہا و قانونی مالک و قابض ہے، اور بوجہ {{reason_for_poa}} بذاتِ خود مذکورہ جائیداد کی نگرانی، سرکاری دفاتر اور لین دین کے معاملات انجام دینے سے قاصر ہے۔

جدولِ تفصیلِ جائیداد و حدودِ اربعہ:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{house_plot_no}}
• محلِ وقوع (گلی، محلہ، موضع، تحصیل و ضلع): {{property_location}}
• کھیوٹ / کھتونی / خسرہ نمبر: {{khewat_khasra}} | سابقہ رجسٹری / PT-1 / فرد حوالہ: {{prior_title_ref}}
• کل رقبہ: {{land_area}} | پیمائش: {{dimensions}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

لہٰذا من مقر نے بقائمی ہوش و حواس بلا جبر و اکراہ جناب / محترمہ {{attorney_name}} ولد / زوجہ {{attorney_father}}، حامل شناختی کارڈ نمبر {{attorney_cnic}}، موبائل {{attorney_mobile}}، ساکن {{attorney_address}} کو اپنا مختارِ عام (General Attorney) مقرر کر کے جملہ اختیارات درج ذیل تفویض کیے ہیں:

1۔ انتظام و کرایہ داری: یہ کہ مختارِ عام موصوف جائیدادِ مذکورہ کا انتظام، انصرام، مرمت، تعمیر، نگرانی، حفاظت، کرایہ پر دینے، کرایہ وصول کرنے اور کرایہ دار سے خالی کروانے کا مکمل مجاز ہوگا۔
2۔ سرکاری و نیم سرکاری محکمہ جات: یہ کہ مختارِ عام موصوف سب رجسٹرار آفس، محکمہ مال (اراضی ریکارڈ سینٹر/پٹوار)، ایکسائز اینڈ ٹیکسیشن (PT-1)، میونسپل کمیٹی، ہاؤسنگ سوسائٹی، واپڈا، واسا اور سوئی گیس سمیت جملہ دفاتر میں من مقر کی جانب سے درخواست گزاری، بیانِ حلفی، نقشہ منظوری اور کلیئرنس حاصل کرنے کا مکمل مجاز ہوگا۔
3۔ فروخت، بیعانہ، رجسٹری و انتقال: یہ کہ مختارِ عام موصوف کو مکمل اختیار حاصل ہے کہ وہ من مقر کی جانب سے مذکورہ جائیداد کا سودا، بیعانہ، رجسٹری بیع نامہ، ہبہ یا انتقال حقیت کروائے، زرِ ثمن وصول کرے، رسیدات جاری کرے اور خریدار کو قبضہ حوالے کرے۔
4۔ عدالتی پیروی و وکیل کا تقرر: یہ کہ مختارِ عام موصوف کسی بھی دیوانی، مال یا فوجداری عدالت میں دعویٰ دائر کرنے، جواب دعویٰ دینے، وکیل مقرر کرنے، صلح نامہ یا اپیل دائر کرنے کا مکمل مجاز ہوگا۔

مختارِ عام موصوف کا ہر قانونی قول، فعل، دستخط اور تحریر من مقر کو اس طرح قبول و منظور ہوگی گویا من مقر نے بذاتِ خود انجام دی ہو۔

المقر (مالکِ جائیداد / Principal): {{principal_name}}        مختارِ عام (Attorney): {{attorney_name}}
شناختی کارڈ: {{principal_cnic}}                              شناختی کارڈ: {{attorney_cnic}}
دستخط / نشانِ انگوٹھا: ________________________                دستخط / نشانِ انگوٹھا: ________________________

گواہ اوّل: ________________________  شناختی کارڈ: ____________________
گواہ دوم: ________________________  شناختی کارڈ: ____________________
تاریخِ تحریر: {{date}}`,
    fields: [
      { id: 'f-pr-name', section_id: 'principal', section_title_ur: 'مالکِ جائیداد / المقر (Principal)', label: 'Principal Full Name', label_ur: 'نام مالک (المقر)', field_type: 'name', placeholder_key: 'principal_name', required: true },
      { id: 'f-pr-father', section_id: 'principal', section_title_ur: 'مالکِ جائیداد / المقر (Principal)', label: 'Principal Father / Husband', label_ur: 'ولدیت / زوجیت مالک', field_type: 'father_name', placeholder_key: 'principal_father', required: true },
      { id: 'f-pr-cnic', section_id: 'principal', section_title_ur: 'مالکِ جائیداد / المقر (Principal)', label: 'Principal CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'principal_cnic', required: true },
      { id: 'f-pr-mob', section_id: 'principal', section_title_ur: 'مالکِ جائیداد / المقر (Principal)', label: 'Principal Mobile', label_ur: 'موبائل نمبر مالک', field_type: 'mobile', placeholder_key: 'principal_mobile', required: true },
      { id: 'f-pr-address', section_id: 'principal', section_title_ur: 'مالکِ جائیداد / المقر (Principal)', label: 'Principal Address', label_ur: 'رہائشی پتہ مالک', field_type: 'address', placeholder_key: 'principal_address', required: true },

      { id: 'f-att-name', section_id: 'attorney', section_title_ur: 'مختارِ عام (General Attorney)', label: 'Attorney Full Name', label_ur: 'نام مختارِ عام', field_type: 'name', placeholder_key: 'attorney_name', required: true },
      { id: 'f-att-father', section_id: 'attorney', section_title_ur: 'مختارِ عام (General Attorney)', label: 'Attorney Father / Husband', label_ur: 'ولدیت / زوجیت مختار', field_type: 'father_name', placeholder_key: 'attorney_father', required: true },
      { id: 'f-att-cnic', section_id: 'attorney', section_title_ur: 'مختارِ عام (General Attorney)', label: 'Attorney CNIC', label_ur: 'شناختی کارڈ مختار', field_type: 'cnic', placeholder_key: 'attorney_cnic', required: true },
      { id: 'f-att-mob', section_id: 'attorney', section_title_ur: 'مختارِ عام (General Attorney)', label: 'Attorney Mobile', label_ur: 'موبائل نمبر مختار', field_type: 'mobile', placeholder_key: 'attorney_mobile', required: true },
      { id: 'f-att-address', section_id: 'attorney', section_title_ur: 'مختارِ عام (General Attorney)', label: 'Attorney Address', label_ur: 'پتہ مختار', field_type: 'address', placeholder_key: 'attorney_address', required: true },

      { id: 'f-poa-ptype', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Agricultural Land', 'Flat / Apartment'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان / پلازہ', 'زرعی اراضی', 'فلیٹ / اپارٹمنٹ'], default_value: 'رہائشی مکان' },
      { id: 'f-poa-hno', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'house_plot_no', required: true },
      { id: 'f-poa-loc', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'Full Property Location', label_ur: 'محلِ وقوع (گلی، محلہ، موضع، تحصیل، ضلع)', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-poa-kh', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'Khewat / Khatooni / Khasra No.', label_ur: 'کھیوٹ / کھتونی / خسرہ نمبر', field_type: 'short_text', placeholder_key: 'khewat_khasra', required: true },
      { id: 'f-poa-ref', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'Prior Registry / PT-1 / Fard Ref', label_ur: 'سابقہ رجسٹری / PT-1 / فرد حوالہ', field_type: 'short_text', placeholder_key: 'prior_title_ref', required: true },
      { id: 'f-poa-ar', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'Total Area', label_ur: 'کل رقبہ (کنال / مرلہ / مربع فٹ)', field_type: 'short_text', placeholder_key: 'land_area', required: true },
      { id: 'f-poa-dim', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1 و رقبہ)', label: 'Dimensions', label_ur: 'پیمائش (فرنٹ × لمبائی)', field_type: 'short_text', placeholder_key: 'dimensions', default_value: 'حسبِ موقع پیمائش', required: false },

      { id: 'f-poa-bn', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ', label: 'North Boundary', label_ur: 'حدِ شمال', field_type: 'short_text', placeholder_key: 'boundary_north', required: true },
      { id: 'f-poa-bs', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ', label: 'South Boundary', label_ur: 'حدِ جنوب', field_type: 'short_text', placeholder_key: 'boundary_south', required: true },
      { id: 'f-poa-be', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ', label: 'East Boundary', label_ur: 'حدِ مشرق', field_type: 'short_text', placeholder_key: 'boundary_east', required: true },
      { id: 'f-poa-bw', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ', label: 'West Boundary', label_ur: 'حدِ مغرب', field_type: 'short_text', placeholder_key: 'boundary_west', required: true },

      { id: 'f-reason', section_id: 'meta', section_title_ur: 'وجہ و تاریخِ تکمیل', label: 'Reason for Granting POA', label_ur: 'مختار نامہ دینے کی وجہ', field_type: 'dropdown', placeholder_key: 'reason_for_poa', required: true, options: ['Residing Abroad (Overseas Pakistani)', 'Old Age / Medical Condition', 'Business Busy Schedule'], options_ur: ['بیرونِ ملک قیام (اوورسیز پاکستانی)', 'بوجہ ضعیف العمری و علالت', 'کاروباری مصروفیات'], default_value: 'بیرونِ ملک قیام (اوورسیز پاکستانی)' },
      { id: 'f-date', section_id: 'meta', section_title_ur: 'وجہ و تاریخِ تکمیل', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-poa-sp',
    category_id: 'cat-courts',
    subcategory_id: '',
    title: 'Special Power of Attorney for Court Proceedings',
    title_ur: 'مختار نامہ خاص برائے پیروی مقدمہ عدالت',
    description: 'Specific special power of attorney authorizing representation, filing pleadings, and appearing before courts of law.',
    description_ur: 'کسی مخصوص عدالتی مقدمے کی پیروی اور وکیل مقرر کرنے کا باضابطہ مختار نامہ خاص۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `روبرو عدالت جناب {{court_name}}، پاکستان

مختار نامہ خاص
(برائے پیروی مقدمہ عدالت)

عنوان مقدمہ: {{case_title}}
مقدمہ نمبر / سال: {{case_number}}

منکہ {{litigant_name}} ولد {{litigant_father}}، شناختی کارڈ: {{litigant_cnic}}، ساکن {{litigant_address}} (مدعی / مدعا علیہ)۔

چونکہ من مقر کا مذکورہ بالا مقدمہ زیرِ سماعت عدالت عالیہ / عدالت مجاز ہے۔ من مقر بوجہ {{special_reason}} بذاتِ خود ہر تاریخ پیشی پر حاضر ہونے سے قاصر ہے۔

لہٰذا من مقر نے مسمی/مسماۃ {{special_attorney_name}} ولد {{special_attorney_father}}، شناختی کارڈ: {{special_attorney_cnic}}، ساکن {{special_attorney_address}} کو اپنا مختار نامہ خاص مقرر کیا ہے اور اسے اختیارات دیے جاتے ہیں کہ:

1۔ مختار موصوف عدالت میں حاضر ہو کر من مقر کی جانب سے پیروی مقدمہ کرے اور پیشیاں بھگتائے۔
2۔ من مقر کی جانب سے دعویٰ، جواب دعویٰ، متفرق درخواستیں اور اپیلیں دائر کرے اور ان پر دستخط ثبت کرے۔
3۔ من مقر کی جانب سے وکلاء صاحبان کی خدمات حاصل کرے اور وکالت نامہ پر دستخط کرے۔
4۔ عدالت سے مصدقہ نقول، آرڈرز اور ڈگری شیٹس وصول کرے۔

مختار خاص کی ہر قانونی کارروائی من مقر کو صدقِ دل سے قبول و منظور ہوگی۔

المقر: {{litigant_name}}
شناختی کارڈ: {{litigant_cnic}}
دستخط / انگوٹھا: ________________________

مختار خاص: {{special_attorney_name}}
دستخط: ________________________
تاریخ: {{date}}`,
    fields: [
      {
        id: 'f-court',
        label: 'Court Name & Designation',
        label_ur: 'عدالت کا نام و عہدہ',
        field_type: 'short_text',
        placeholder_key: 'court_name',
        placeholder: 'e.g. Senior Civil Judge, Lahore',
        placeholder_ur: 'مثلاً: سینئر سول جج صاحب، لاہور',
        required: true,
      },
      {
        id: 'f-case-title',
        label: 'Case Title (Party vs Party)',
        label_ur: 'عنوان مقدمہ (بنام)',
        field_type: 'short_text',
        placeholder_key: 'case_title',
        placeholder: 'e.g. Aslam vs Akram',
        placeholder_ur: 'مثلاً: محمد اسلم بنام محمد اکرم',
        required: true,
      },
      {
        id: 'f-case-num',
        label: 'Case Number & Year',
        label_ur: 'نمبر مقدمہ و سال',
        field_type: 'short_text',
        placeholder_key: 'case_number',
        placeholder: 'e.g. 142/Civil of 2026',
        placeholder_ur: 'مثلاً: 142/دیوانی سال 2026',
        required: true,
      },
      {
        id: 'f-lit-name',
        label: 'Litigant Full Name',
        label_ur: 'نام سائل / فریق مقدمہ',
        field_type: 'name',
        placeholder_key: 'litigant_name',
        required: true,
      },
      {
        id: 'f-lit-father',
        label: 'Litigant Father Name',
        label_ur: 'ولدیت سائل',
        field_type: 'father_name',
        placeholder_key: 'litigant_father',
        required: true,
      },
      {
        id: 'f-lit-cnic',
        label: 'Litigant CNIC',
        label_ur: 'شناختی کارڈ سائل',
        field_type: 'cnic',
        placeholder_key: 'litigant_cnic',
        required: true,
      },
      {
        id: 'f-lit-address',
        label: 'Litigant Address',
        label_ur: 'پتہ سائل',
        field_type: 'address',
        placeholder_key: 'litigant_address',
        required: true,
      },
      {
        id: 'f-att-name',
        label: 'Special Attorney Name',
        label_ur: 'نام مختار خاص',
        field_type: 'name',
        placeholder_key: 'special_attorney_name',
        required: true,
      },
      {
        id: 'f-att-father',
        label: 'Special Attorney Father Name',
        label_ur: 'ولدیت مختار خاص',
        field_type: 'father_name',
        placeholder_key: 'special_attorney_father',
        required: true,
      },
      {
        id: 'f-att-cnic',
        label: 'Special Attorney CNIC',
        label_ur: 'شناختی کارڈ مختار خاص',
        field_type: 'cnic',
        placeholder_key: 'special_attorney_cnic',
        required: true,
      },
      {
        id: 'f-att-addr',
        label: 'Special Attorney Address',
        label_ur: 'پتہ مختار خاص',
        field_type: 'address',
        placeholder_key: 'special_attorney_address',
        required: true,
      },
      {
        id: 'f-reason',
        label: 'Reason for Inability to Appear',
        label_ur: 'عدالت حاضر نہ ہو سکنے کی وجہ',
        field_type: 'short_text',
        placeholder_key: 'special_reason',
        placeholder: 'e.g. Living in other city / Ill health',
        placeholder_ur: 'مثلاً: دوسرے شہر میں رہائش / علالت',
        required: true,
      },
      {
        id: 'f-date',
        label: 'Date of Execution',
        label_ur: 'تاریخ تحریر',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
      },
    ],
  },

  // ==========================================================================
  // 6. LEGAL BRIEF (FACTS, ISSUES, ARGUMENTS & CONCLUSION)
  // ==========================================================================
  {
    id: 'tpl-legal-brief',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-legal-brief',
    title: 'Legal Brief (Facts, Issues, Arguments & Conclusion)',
    title_ur: 'قانونی بریف و تحریری دلائل (حقائق، تنقیحات، دلائل و نتیجہ)',
    description: 'Structured appellate and trial Legal Brief featuring dedicated sections for Facts, Issues, Arguments, and Conclusion pre-populated with authoritative legal terminology.',
    description_ur: 'حقائق، قانونی تنقیحات، دلائل و نظائر اور نتیجہ و استدعا کے مخصوص حصوں پر مشتمل باضابطہ قانونی بریف۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}
AT {{court_city}}

{{case_type}} NO. {{case_number}}

IN THE MATTER OF:
{{petitioner_name}}
... PETITIONER / APPELLANT

VERSUS

{{respondent_name}}
... RESPONDENT

========================================================================
LEGAL BRIEF & WRITTEN ARGUMENTS
ON BEHALF OF {{brief_filed_for}}
========================================================================

I. STATEMENT OF FACTS
{{brief_facts}}

II. ISSUES PRESENTED FOR DETERMINATION
{{brief_issues}}

III. LEGAL ARGUMENTS & AUTHORITIES
{{brief_arguments}}

IV. CONCLUSION & PRAYER
{{brief_conclusion}}

RESPECTFULLY SUBMITTED,

COUNSEL FOR {{brief_filed_for}}:
{{counsel_name}}
Advocate {{bar_enrollment}}
Date: {{date}}`,
    fields: [
      {
        id: 'f-lb-court-name',
        label: 'Court Name & Forum',
        label_ur: 'عدالت کا نام و فورم',
        field_type: 'short_text',
        placeholder_key: 'court_name',
        placeholder: 'e.g. Honourable Lahore High Court',
        placeholder_ur: 'مثلاً: معزز لاہور ہائی کورٹ',
        default_value: 'Honourable High Court',
        required: true,
        section_id: 'caption',
        section_title: 'Case Caption & Court Particulars',
        section_title_ur: 'مقدمہ کا عنوان و عدالتی کوائف',
        section_subtitle: 'Identify the judicial forum, parties, counsel, and proceeding number.',
        section_subtitle_ur: 'عدالت، فریقین، مقدمہ نمبر اور وکیل کے کوائف درج کریں۔',
      },
      {
        id: 'f-lb-court-city',
        label: 'Court Seat / City',
        label_ur: 'شہر / نشستِ عدالت',
        field_type: 'short_text',
        placeholder_key: 'court_city',
        default_value: 'Lahore',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-case-type',
        label: 'Nature of Proceeding',
        label_ur: 'نوعیتِ مقدمہ',
        field_type: 'dropdown',
        placeholder_key: 'case_type',
        options: [
          'Writ Petition',
          'Civil Appeal',
          'Regular First Appeal (RFA)',
          'Civil Revision Petition',
          'Civil Suit',
          'Criminal Misc. Application',
        ],
        options_ur: [
          'رٹ پٹیشن',
          'دیوانی اپیل',
          'ریگولر فرسٹ اپیل (RFA)',
          'نگرانی پٹیشن',
          'دعویٰ دیوانی',
          'فوجداری متفرق درخواست',
        ],
        default_value: 'Writ Petition',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-case-num',
        label: 'Case Number & Year',
        label_ur: 'مقدمہ نمبر و سال',
        field_type: 'short_text',
        placeholder_key: 'case_number',
        placeholder: 'e.g. 4821/2026',
        placeholder_ur: 'مثلاً: 4821/2026',
        default_value: '____/2026',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-petitioner',
        label: 'Petitioner / Appellant Name',
        label_ur: 'نام سائل / اپیل کنندہ',
        field_type: 'name',
        placeholder_key: 'petitioner_name',
        placeholder: 'Full legal name of Petitioner or Appellant',
        placeholder_ur: 'پٹیشنر یا اپیل کنندہ کا مکمل نام',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-respondent',
        label: 'Respondent / Defendant Name',
        label_ur: 'نام مدعا علیہ / ریسپانڈنٹ',
        field_type: 'name',
        placeholder_key: 'respondent_name',
        placeholder: 'Full legal name or official title of Respondent',
        placeholder_ur: 'مدعا علیہ یا متعلقہ اتھارٹی کا نام',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-filed-for',
        label: 'Brief Submitted On Behalf Of',
        label_ur: 'بریف کس فریق کی جانب سے ہے',
        field_type: 'dropdown',
        placeholder_key: 'brief_filed_for',
        options: ['PETITIONER / APPELLANT', 'RESPONDENT / DEFENDANT'],
        options_ur: ['پٹیشنر / اپیل کنندہ', 'ریسپانڈنٹ / مدعا علیہ'],
        default_value: 'PETITIONER / APPELLANT',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-counsel',
        label: 'Advocate / Counsel Full Name',
        label_ur: 'نام کونسل / وکیل',
        field_type: 'name',
        placeholder_key: 'counsel_name',
        placeholder: 'Advocate full name',
        placeholder_ur: 'وکیل کا مکمل نام',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-bar',
        label: 'Bar Enrollment / Standing',
        label_ur: 'بار کونسل اندراج / عہدہ',
        field_type: 'short_text',
        placeholder_key: 'bar_enrollment',
        default_value: 'High Court Bar Association',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-date',
        label: 'Filing / Submission Date',
        label_ur: 'تاریخ پیشی / جمع آوری',
        field_type: 'date',
        placeholder_key: 'date',
        required: true,
        section_id: 'caption',
      },
      {
        id: 'f-lb-facts',
        label: 'Facts (Statement of Material Facts)',
        label_ur: 'حقائقِ مقدمہ (Facts)',
        field_type: 'long_text',
        placeholder_key: 'brief_facts',
        section_id: 'facts',
        section_title: 'I. Facts',
        section_title_ur: '۱۔ حقائقِ مقدمہ (Facts)',
        section_subtitle: 'Chronological material facts, cause of action, and procedural posture using standard pleading phrasing.',
        section_subtitle_ur: 'تاریخ وار اہم حقائق، وجہِ تنازعہ اور مقدمے کا پس منظر درج کریں۔',
        default_value: `1. That the brief facts giving rise to the instant proceedings, inter alia, are that the submitting party is a bona fide citizen/entity enjoying vested statutory and constitutional rights.\n2. That on or about [Date], the adverse party passed/committed the impugned order/action without lawful authority, thereby giving rise to a valid and continuing cause of action.\n3. That the impugned action is arbitrary, void ab initio, and has disturbed the existing status quo without prior notice or adherence to due process of law.\n4. That having no other adequate, speedy, or efficacious remedy available under law, the Petitioner has invoked the jurisdiction of this Honourable Court.`,
        terminology_chips: [
          'inter alia',
          'bona fide',
          'void ab initio',
          'cause of action',
          'impugned order',
          'status quo',
          'material suppression of fact',
        ],
        help_text: 'Pre-populated with standard factual pleading terminology. Customize dates, events, and annexure references.',
        help_text_ur: 'معیاری قانونی اصطلاحات پہلے سے شامل ہیں۔ تاریخیں اور واقعات اپنے مقدمے کے مطابق تبدیل کریں۔',
        required: true,
      },
      {
        id: 'f-lb-issues',
        label: 'Issues (Questions of Law & Fact Framed)',
        label_ur: 'قانونی تنقیحات (Issues)',
        field_type: 'long_text',
        placeholder_key: 'brief_issues',
        section_id: 'issues',
        section_title: 'II. Issues',
        section_title_ur: '۲۔ تنقیحات و قانونی سوالات (Issues)',
        section_subtitle: 'Core questions of law, maintainability, jurisdiction, and disputed facts for adjudication.',
        section_subtitle_ur: 'عدالتی فیصلے کے لیے بنیادی قانونی سوالات اور متنازعہ امور بیان کریں۔',
        default_value: `Issue No. 1 (Jurisdiction & Ultra Vires): Whether the impugned order/action suffers from patent lack of statutory jurisdiction, rendering it ultra vires and coram non judice?\n\nIssue No. 2 (Natural Justice): Whether the mandatory principle of audi alteram partem was violated before passing an adverse determination affecting civil rights?\n\nIssue No. 3 (Locus Standi & Prima Facie Entitlement): Whether the submitting party possesses clear locus standi and has established a prima facie case not barred by res judicata or laches?`,
        terminology_chips: [
          'locus standi',
          'ultra vires',
          'audi alteram partem',
          'coram non judice',
          'prima facie',
          'res judicata',
          'maintainability',
        ],
        help_text: 'Pre-populated with standard legal issues. Add statute-specific or contract-specific questions.',
        help_text_ur: 'اہم قانونی سوالات پہلے سے درج ہیں۔ اپنے مقدمے کے مخصوص نکات شامل کریں۔',
        required: true,
      },
      {
        id: 'f-lb-arguments',
        label: 'Arguments (Legal Submissions & Authorities)',
        label_ur: 'قانونی دلائل و نظائر (Arguments)',
        field_type: 'long_text',
        placeholder_key: 'brief_arguments',
        section_id: 'arguments',
        section_title: 'III. Arguments',
        section_title_ur: '۳۔ قانونی دلائل و نظائر (Arguments)',
        section_subtitle: 'Persuasive submissions linking material facts to statutory mandates and binding judicial precedents.',
        section_subtitle_ur: 'قانونی دفعات، عدالتی نظائر اور حقائق کی روشنی میں تفصیلی دلائل تحریر کریں۔',
        default_value: `1. Contravention of Audi Alteram Partem: It is respectfully submitted that no person can be condemned unheard. Any adverse order passed in breach of natural justice is a nullity in the eyes of law and cannot be sustained.\n\n2. Legal Mala Fide & Per Incuriam Action: Where a statute requires an act to be done in a prescribed manner, it must be performed in that manner alone. Departure from express statutory safeguards renders the action per incuriam and tainted with legal mala fide.\n\n3. Precedent Authorities (Stare Decisis) & Equitable Balance: Under the binding ratio decidendi of Superior Courts, where a party demonstrates a prima facie arguable case, balance of convenience in its favour, and likelihood of irreparable loss, judicial protection is a sine qua non.`,
        terminology_chips: [
          'ratio decidendi',
          'stare decisis',
          'per incuriam',
          'mala fide',
          'sine qua non',
          'balance of convenience',
          'irreparable loss',
          'ejusdem generis',
        ],
        help_text: 'Pre-populated with structured legal arguments and Latin maxims. Cite specific case-law citations where applicable.',
        help_text_ur: 'مستند قانونی دلائل اور اصطلاحات پہلے سے شامل ہیں۔ متعلقہ عدالتی نظائر (Citations) شامل کریں۔',
        required: true,
      },
      {
        id: 'f-lb-conclusion',
        label: 'Conclusion (Final Submissions & Prayer)',
        label_ur: 'نتیجہ و حتمی استدعا (Conclusion)',
        field_type: 'long_text',
        placeholder_key: 'brief_conclusion',
        section_id: 'conclusion',
        section_title: 'IV. Conclusion',
        section_title_ur: '۴۔ نتیجہ و استدعا (Conclusion)',
        section_subtitle: 'Summary synthesis of submissions and specific relief prayed before the Honourable Court.',
        section_subtitle_ur: 'دلائل کا خلاصہ اور عدالتِ عالیہ سے مطلوبہ حتمی داد رسی درج کریں۔',
        default_value: `In view of the foregoing factual matrix, framed issues, and settled principles of law, it is most respectfully prayed that this Honourable Court may graciously be pleased to declare the impugned order/action unlawful and of no legal effect, set aside the same, uphold the vested rights of the submitting party ex debito justitiae, and grant any further consequential relief deemed just and proper in the interest of justice, equity, and fair play, with costs.`,
        terminology_chips: [
          'ex debito justitiae',
          'in the interest of justice',
          'set aside the impugned order',
          'equity and fair play',
          'consequential relief',
          'with costs',
        ],
        help_text: 'Pre-populated prayer and conclusion clause ready for final court filing.',
        help_text_ur: 'حتمی نتیجہ اور عدالتی استدعا پہلے سے تیار ہے، حسبِ ضرورت ترمیم کریں۔',
        required: true,
      },
    ],
  },

  // ==========================================================================
  // 6. PRIVATE UNREGISTERED DEEDS & BILATERAL AGREEMENTS (نجی غیر رجسٹرڈ معاہدات)
  // ==========================================================================
  {
    id: 'tpl-priv-vehicle-sale',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-vehicles',
    title: 'Private Vehicle / Bike Sale Agreement & Receipt',
    title_ur: 'نجی اقرار نامہ و رسید فروخت گاڑی / موٹر سائیکل',
    description: 'Unregistered private sale deed & delivery receipt for cars, motorcycles, or rickshaws with chassis/engine details and witness block.',
    description_ur: 'گاڑی، موٹر سائیکل یا رکشہ کی نجی خرید و فروخت، رقم کی وصولی اور موقع پر حوالگی کی مکمل رسید و اقرار نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نجی اقرار نامہ و رسید فروخت گاڑی / موٹر سائیکل
(باہمی غیر رجسٹرڈ دستاویز)

یہ نجی اقرار نامہ فروخت آج مورخہ {{date}} کو فریقینِ ذیل کے مابین تحریر پایا:

فریق اول (فروخت کنندہ): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، موبائل {{seller_mobile}}، ساکن {{seller_address}}۔
فریق دوم (خریدار): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، موبائل {{buyer_mobile}}، ساکن {{buyer_address}}۔

تفصیل گاڑی / موٹر سائیکل:
• قسم و ماڈل: {{vehicle_make_model}}
• رجسٹریشن نمبر: {{vehicle_reg_no}}
• چیسز نمبر (Chassis No): {{chassis_no}}
• انجن نمبر (Engine No): {{engine_no}}
• رنگ: {{vehicle_color}}

شرائطِ سودا و وصولی رقم:
1۔ یہ کہ فریق اول نے مندرجہ بالا گاڑی/موٹر سائیکل بمعہ اصل کاغذات و چابیاں فریق دوم کے ہاتھ کل مبلغ {{sale_amount}} روپے میں فروخت کر دی ہے۔
2۔ یہ کہ فریق اول نے آج مبلغ {{paid_amount}} روپے نقد/آن لائن روبرو گواہان وصول پا لیے ہیں، اور بقیہ رقم مبلغ {{balance_amount}} روپے کی تفصیل: {{payment_notes}}۔
3۔ یہ کہ تاریخ {{handover_datetime}} سے پہلے کے تمام ٹریفک چالان، قانونی یا حادثاتی ذمہ داریاں فریق اول کے ذمہ ہوں گی، اور اس وقت کے بعد گاڑی کی مکمل حفاظت، استعمال، اور تمام معاملات کی ذمہ داری فریق دوم پر عائد ہوگی۔
4۔ یہ کہ فریق دوم مقررہ وقت کے اندر گاڑی اپنے نام ٹرانسفر کروانے کا پابند ہوگا اور فریق اول بوقتِ ضرورت بائیو میٹرک تصدیق فراہم کرے گا۔

فریق اول (فروخت کنندہ): {{seller_name}}          فریق دوم (خریدار): {{buyer_name}}
شناختی کارڈ: {{seller_cnic}}                  شناختی کارڈ: {{buyer_cnic}}
دستخط / انگوٹھا: ____________________          دستخط / انگوٹھا: ____________________

گواہ شد (1): ________________________          گواہ شد (2): ________________________
نام و شناختی کارڈ: ___________________          نام و شناختی کارڈ: ___________________`,
    fields: [
      { id: 'f-pv-sn', label: 'Seller Name', label_ur: 'نام فروخت کنندہ', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-pv-sf', label: 'Seller Father Name', label_ur: 'ولدیت فروخت کنندہ', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-pv-sc', label: 'Seller CNIC', label_ur: 'شناختی کارڈ فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-pv-sm', label: 'Seller Mobile', label_ur: 'موبائل فروخت کنندہ', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-pv-sa', label: 'Seller Address', label_ur: 'پتہ فروخت کنندہ', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-pv-bn', label: 'Buyer Name', label_ur: 'نام خریدار', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-pv-bf', label: 'Buyer Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-pv-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-pv-bm', label: 'Buyer Mobile', label_ur: 'موبائل خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-pv-ba', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-pv-make', label: 'Vehicle Make & Model Year', label_ur: 'گاڑی / بائیک نام و ماڈل', field_type: 'short_text', placeholder_key: 'vehicle_make_model', placeholder_ur: 'مثلاً: Honda CD-70 2024 / Suzuki Alto', required: true },
      { id: 'f-pv-reg', label: 'Registration Number', label_ur: 'رجسٹریشن / نمبر پلیٹ', field_type: 'short_text', placeholder_key: 'vehicle_reg_no', placeholder_ur: 'مثلاً: LEA-24-4512 یا Applied For', required: true },
      { id: 'f-pv-chs', label: 'Chassis Number', label_ur: 'چیسز نمبر', field_type: 'short_text', placeholder_key: 'chassis_no', required: true },
      { id: 'f-pv-eng', label: 'Engine Number', label_ur: 'انجن نمبر', field_type: 'short_text', placeholder_key: 'engine_no', required: true },
      { id: 'f-pv-col', label: 'Color', label_ur: 'رنگ', field_type: 'short_text', placeholder_key: 'vehicle_color', default_value: 'سفید / کالا', required: true },
      { id: 'f-pv-tot', label: 'Total Sale Price (PKR)', label_ur: 'کل قیمت فروخت (روپے)', field_type: 'amount', placeholder_key: 'sale_amount', required: true },
      { id: 'f-pv-pd', label: 'Amount Paid Today (PKR)', label_ur: 'آج ادا شدہ رقم (روپے)', field_type: 'amount', placeholder_key: 'paid_amount', required: true },
      { id: 'f-pv-bal', label: 'Remaining Balance (PKR)', label_ur: 'بقیہ رقم (روپے)', field_type: 'amount', placeholder_key: 'balance_amount', default_value: '0 (مکمل ادائیگی)', required: true },
      { id: 'f-pv-pnote', label: 'Payment & Papers Note', label_ur: 'ادائیگی و کاغذات کی تفصیل', field_type: 'short_text', placeholder_key: 'payment_notes', default_value: 'مکمل رقم وصول ہو گئی ہے اور اصل فائل/اسمارٹ کارڈ حوالے کر دیا گیا ہے', required: true },
      { id: 'f-pv-dt', label: 'Handover Date & Time', label_ur: 'حوالگی کی تاریخ و وقت', field_type: 'short_text', placeholder_key: 'handover_datetime', placeholder_ur: 'مثلاً: 16-11-2026 شام 4:00 بجے', required: true },
      { id: 'f-pv-date', label: 'Execution Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-priv-loan-iqrar',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-loans-finance',
    title: 'Private Loan / Udhaar & Repayment Agreement',
    title_ur: 'نجی اقرار نامہ قرض / ادھار و واپسی رقم',
    description: 'Private unregistered loan / friendly debt acknowledgment with due date, installment schedule, guarantor, and witness signatures.',
    description_ur: 'باہمی قرض، امانت یا ادھار رقم کے لین دین اور مقررہ تاریخ پر واپسی کا محفوظ نجی اقرار نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نجی اقرار نامہ قرض / ادھار و واپسی رقم
(باہمی غیر رجسٹرڈ معاہدہ)

آج مورخہ {{date}} کو بمقام {{city}} یہ اقرار نامہ فریقین کے مابین طے پایا:

فریق اول (قرض خواہ / رقم دینے والا): {{lender_name}} ولد {{lender_father}}، شناختی کارڈ نمبر {{lender_cnic}}، موبائل {{lender_mobile}}، ساکن {{lender_address}}۔
فریق دوم (قرض دار / رقم لینے والا): {{borrower_name}} ولد {{borrower_father}}، شناختی کارڈ نمبر {{borrower_cnic}}، موبائل {{borrower_mobile}}، ساکن {{borrower_address}}۔

مندرجات و شرائط:
1۔ یہ کہ فریق دوم نے اپنی ذاتی/کاروباری ضرورت {{loan_purpose}} کے لیے فریق اول سے مبلغ {{loan_amount}} روپے (بلفظ: {{loan_amount_words}}) بطور قرضِ حسنہ / ادھار بذریعہ {{payment_mode}} روبرو گواہان وصول پا لیے ہیں۔
2۔ یہ کہ فریق دوم اقرار و وعدہ کرتا ہے کہ وہ مذکورہ کل رقم تاریخ {{due_date}} تک (طریقہ واپسی: {{repayment_plan}}) فریق اول کو بلا کسی عذر یا ٹال مٹول کے واپس ادا کرنے کا پابند ہوگا۔
3۔ یہ کہ قرض کی اس رقم پر کوئی اضافی سود یا نا جائز منافع لاگو نہیں ہوگا اور واپسی پر فریق اول تحریری رسید یا اس اقرار نامے کی واپسی کرے گا۔
4۔ یہ کہ اگر فریق دوم مقررہ تاریخ پر ادائیگی نہ کر سکا تو ضامن {{guarantor_details}} بھی باہمی ضمانت کے تحت رقم کی ادائیگی میں ذمہ دار و معاون ہوگا۔

فریق اول (قرض خواہ): {{lender_name}}            فریق دوم (قرض دار): {{borrower_name}}
شناختی کارڈ: {{lender_cnic}}                  شناختی کارڈ: {{borrower_cnic}}
دستخط / انگوٹھا: ____________________          دستخط / انگوٹھا: ____________________

ضامن (اگر ہو): __________________________________
گواہ شد (1): ________________________          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pl-city', label: 'City / Town', label_ur: 'شہر / مقام', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pl-ln', label: 'Lender Full Name', label_ur: 'نام قرض خواہ (رقم دینے والا)', field_type: 'name', placeholder_key: 'lender_name', required: true },
      { id: 'f-pl-lf', label: 'Lender Father Name', label_ur: 'ولدیت قرض خواہ', field_type: 'father_name', placeholder_key: 'lender_father', required: true },
      { id: 'f-pl-lc', label: 'Lender CNIC', label_ur: 'شناختی کارڈ قرض خواہ', field_type: 'cnic', placeholder_key: 'lender_cnic', required: true },
      { id: 'f-pl-lm', label: 'Lender Mobile', label_ur: 'موبائل قرض خواہ', field_type: 'mobile', placeholder_key: 'lender_mobile', required: true },
      { id: 'f-pl-la', label: 'Lender Address', label_ur: 'پتہ قرض خواہ', field_type: 'address', placeholder_key: 'lender_address', required: true },
      { id: 'f-pl-bn', label: 'Borrower Full Name', label_ur: 'نام قرض دار (رقم لینے والا)', field_type: 'name', placeholder_key: 'borrower_name', required: true },
      { id: 'f-pl-bf', label: 'Borrower Father Name', label_ur: 'ولدیت قرض دار', field_type: 'father_name', placeholder_key: 'borrower_father', required: true },
      { id: 'f-pl-bc', label: 'Borrower CNIC', label_ur: 'شناختی کارڈ قرض دار', field_type: 'cnic', placeholder_key: 'borrower_cnic', required: true },
      { id: 'f-pl-bm', label: 'Borrower Mobile', label_ur: 'موبائل قرض دار', field_type: 'mobile', placeholder_key: 'borrower_mobile', required: true },
      { id: 'f-pl-ba', label: 'Borrower Address', label_ur: 'پتہ قرض دار', field_type: 'address', placeholder_key: 'borrower_address', required: true },
      { id: 'f-pl-purp', label: 'Purpose of Loan', label_ur: 'مقصدِ قرض', field_type: 'short_text', placeholder_key: 'loan_purpose', placeholder_ur: 'مثلاً: کاروباری ضرورت / ذاتی حاجت', required: true },
      { id: 'f-pl-amt', label: 'Loan Amount (PKR)', label_ur: 'رقم قرض (روپے)', field_type: 'amount', placeholder_key: 'loan_amount', required: true },
      { id: 'f-pl-amtw', label: 'Amount in Words', label_ur: 'رقم الفاظ میں', field_type: 'short_text', placeholder_key: 'loan_amount_words', placeholder_ur: 'مثلاً: دو لاکھ روپے نصف جن کے ایک لاکھ', required: true },
      { id: 'f-pl-pm', label: 'Payment Method', label_ur: 'طریقہ ادائیگی', field_type: 'radio', placeholder_key: 'payment_mode', options: ['Cash', 'Bank Transfer', 'Cheque'], options_ur: ['نقدی', 'بینک ٹرانسفر', 'چیک'], default_value: 'نقدی', required: true },
      { id: 'f-pl-due', label: 'Repayment Due Date', label_ur: 'آخری تاریخ واپسی', field_type: 'date', placeholder_key: 'due_date', required: true },
      { id: 'f-pl-plan', label: 'Repayment Schedule', label_ur: 'طریقہ کار واپسی (یکمشت / اقساط)', field_type: 'short_text', placeholder_key: 'repayment_plan', default_value: 'یکمشت مقررہ تاریخ پر', required: true },
      { id: 'f-pl-guar', label: 'Guarantor Details (Optional)', label_ur: 'ضامن کی تفصیل (اگر کوئی ہو)', field_type: 'short_text', placeholder_key: 'guarantor_details', default_value: 'کوئی ضامن مقرر نہیں (ذاتی ذمہ داری)', required: false },
      { id: 'f-pl-date', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-priv-settlement',
    category_id: 'cat-private-deeds',
    subcategory_id: 'sub-priv-settlement',
    title: 'Mutual Compromise & Settlement Deed (Sulah Nama)',
    title_ur: 'باہمی صلح نامہ / آپسی تصفیہ نامہ',
    description: 'Private unregistered mutual compromise deed (Aapsi Samjhota / Faisla) settling financial, business, or family matters out of court.',
    description_ur: 'مالی، کاروباری یا خاندانی معاملات کا عدالت سے باہر باہمی رضامندی سے مستقل تصفیہ و صلح نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

باہمی صلح نامہ و تصفیہ نامہ (آپسی سمجھوتہ)
(غیر رجسٹرڈ نجی معاہدہ)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین معززین و گواہان کی موجودگی میں یہ صلح نامہ طے پایا:

فریق اول: {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، ساکن {{party1_address}}۔
فریق دوم: {{party2_name}} ولد/زوجہ {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، ساکن {{party2_address}}۔

پس منظر و تصفیہ شدہ شرائط:
1۔ یہ کہ فریقین کے مابین بابت {{dispute_subject}} کچھ غلط فہمی / مالی یا کاروباری تنازعہ چلا آ رہا تھا۔
2۔ یہ کہ آج خاندان کے معززین اور مشترکہ دوستوں {{mediators}} کی کاوش سے فریقین نے بغیر کسی دباؤ کے درج ذیل شرائط پر باہمی صلح کر لی ہے:
{{settlement_terms}}
3۔ یہ کہ اس تصفیہ کے مطابق طے شدہ رقم / حق {{consideration_summary}} کی ادائیگی یا حوالگی مکمل ہو چکی ہے / طے شدہ تاریخ پر مکمل ہوگی۔
4۔ یہ کہ اس صلح نامے کے بعد دونوں فریقین کے مابین مذکورہ معاملے کے حوالے سے کوئی سابقہ حساب، شکایت، یا دعویٰ باقی نہیں رہا، اور آئندہ دونوں فریقین پُرامن رہنے کے پابند ہوں گے۔

فریق اول: {{party1_name}}                     فریق دوم: {{party2_name}}
شناختی کارڈ: {{party1_cnic}}                  شناختی کارڈ: {{party2_cnic}}
دستخط / انگوٹھا: ____________________          دستخط / انگوٹھا: ____________________

معزز ثالث / پنچ: __________________________________
گواہ شد (1): ________________________          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-ps-city', label: 'City / Location', label_ur: 'شہر / مقام', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ps-p1n', label: 'First Party Name', label_ur: 'فریق اول کا نام', field_type: 'name', placeholder_key: 'party1_name', required: true },
      { id: 'f-ps-p1f', label: 'First Party Father/Husband', label_ur: 'ولدیت / زوجیت فریق اول', field_type: 'father_name', placeholder_key: 'party1_father', required: true },
      { id: 'f-ps-p1c', label: 'First Party CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'party1_cnic', required: true },
      { id: 'f-ps-p1a', label: 'First Party Address', label_ur: 'پتہ فریق اول', field_type: 'address', placeholder_key: 'party1_address', required: true },
      { id: 'f-ps-p2n', label: 'Second Party Name', label_ur: 'فریق دوم کا نام', field_type: 'name', placeholder_key: 'party2_name', required: true },
      { id: 'f-ps-p2f', label: 'Second Party Father/Husband', label_ur: 'ولدیت / زوجیت فریق دوم', field_type: 'father_name', placeholder_key: 'party2_father', required: true },
      { id: 'f-ps-p2c', label: 'Second Party CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'party2_cnic', required: true },
      { id: 'f-ps-p2a', label: 'Second Party Address', label_ur: 'پتہ فریق دوم', field_type: 'address', placeholder_key: 'party2_address', required: true },
      { id: 'f-ps-subj', label: 'Matter / Subject of Dispute', label_ur: 'معاملہ / تنازعہ کی نوعیت', field_type: 'short_text', placeholder_key: 'dispute_subject', placeholder_ur: 'مثلاً: کاروباری حساب کتاب / پارٹنرشپ کا تصفیہ', required: true },
      { id: 'f-ps-med', label: 'Mediators / Elders Present', label_ur: 'معززین / ثالثان کے نام', field_type: 'short_text', placeholder_key: 'mediators', default_value: 'گواہان و معززین علاقہ', required: true },
      { id: 'f-ps-terms', label: 'Agreed Settlement Terms', label_ur: 'طے شدہ شرائطِ صلح', field_type: 'long_text', placeholder_key: 'settlement_terms', placeholder_ur: 'تمام متفقہ نکات نمبر وار یہاں تحریر کریں...', required: true },
      { id: 'f-ps-cons', label: 'Payment / Handover Summary', label_ur: 'ادائیگی یا چیزوں کی حوالگی کی تفصیل', field_type: 'short_text', placeholder_key: 'consideration_summary', required: true },
      { id: 'f-ps-date', label: 'Settlement Date', label_ur: 'تاریخ صلح نامہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-priv-bayana-receipt',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-agreements',
    title: 'Token / Bayana Cash Advance Receipt (Property)',
    title_ur: 'رسید ٹوکن منی و بیعانہ برائے سودا جائیداد',
    description: 'Clean token/bayana cash advance receipt for plot, house, or shop deals with structured property details, payment schedule, and witnesses.',
    description_ur: 'مکان، پلاٹ یا دکان کے سودے پر ٹوکن منی / بیعانہ رقم کی وصولی کی مستند رسید بمعہ مکمل تفصیلِ جائیداد و شرائطِ ادائیگی۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

رسید ٹوکن منی و بیعانہ برائے سودا جائیداد
تاریخ: {{date}}

فریقِ اوّل (رقم وصول کنندہ / مالک):
جناب / محترمہ {{receiver_name}} ولد / زوجہ {{receiver_father}}، حامل شناختی کارڈ نمبر {{receiver_cnic}}، موبائل {{receiver_mobile}}، ساکن {{receiver_address}}۔

فریقِ دوم (رقم ادا کنندہ / خریدار):
جناب / محترمہ {{payer_name}} ولد / زوجہ {{payer_father}}، حامل شناختی کارڈ نمبر {{payer_cnic}}، موبائل {{payer_mobile}}۔

تفصیلِ جائیداد بابت سودا:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{plot_house_no}}
• کل رقبہ: {{land_area}} | محلِ وقوع / پتہ: {{property_location}}
• کھیوٹ / خسرہ / PT-1 حوالہ: {{khewat_pt1_ref}}

اقرارِ وصولی رقم:
منکہ فریقِ اوّل بقائمی ہوش و حواس اقرار کرتا ہوں کہ میں نے مندرجہ بالا جائیداد کا سودا فریقِ دوم کے ساتھ کل مبلغ {{total_price}} روپے میں طے کر لیا ہے، اور آج مبلغ {{advance_amount}} روپے بطور ٹوکن منی / بیعانہ بذریعہ {{payment_mode}} روبرو گواہان نقد و کامل وصول پا لیے ہیں۔ بقیہ رقم مبلغ {{balance_amount}} روپے مورخہ {{final_date}} تک ادا کی جائے گی۔

خصوصی شرائط:
{{special_conditions}}

رقم وصول کنندہ (مالک): {{receiver_name}}            رقم ادا کنندہ (خریدار): {{payer_name}}
دستخط / انگوٹھا: ________________________            دستخط / انگوٹھا: ________________________

گواہ شد (1): ________________________                گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pb-rn', section_id: 'receiver', section_title_ur: 'فریقِ اوّل (رقم وصول کنندہ / مالک)', label: 'Receiver (Seller) Name', label_ur: 'رقم وصول کنندہ کا نام', field_type: 'name', placeholder_key: 'receiver_name', required: true },
      { id: 'f-pb-rf', section_id: 'receiver', section_title_ur: 'فریقِ اوّل (رقم وصول کنندہ / مالک)', label: 'Receiver Father / Husband', label_ur: 'ولدیت / زوجیت وصول کنندہ', field_type: 'father_name', placeholder_key: 'receiver_father', required: true },
      { id: 'f-pb-rc', section_id: 'receiver', section_title_ur: 'فریقِ اوّل (رقم وصول کنندہ / مالک)', label: 'Receiver CNIC', label_ur: 'شناختی کارڈ وصول کنندہ', field_type: 'cnic', placeholder_key: 'receiver_cnic', required: true },
      { id: 'f-pb-rm', section_id: 'receiver', section_title_ur: 'فریقِ اوّل (رقم وصول کنندہ / مالک)', label: 'Receiver Mobile', label_ur: 'موبائل وصول کنندہ', field_type: 'mobile', placeholder_key: 'receiver_mobile', required: true },
      { id: 'f-pb-ra', section_id: 'receiver', section_title_ur: 'فریقِ اوّل (رقم وصول کنندہ / مالک)', label: 'Receiver Address', label_ur: 'پتہ وصول کنندہ', field_type: 'address', placeholder_key: 'receiver_address', required: true },

      { id: 'f-pb-pn', section_id: 'payer', section_title_ur: 'فریقِ دوم (رقم ادا کنندہ / خریدار)', label: 'Payer (Buyer) Name', label_ur: 'رقم ادا کنندہ کا نام', field_type: 'name', placeholder_key: 'payer_name', required: true },
      { id: 'f-pb-pf', section_id: 'payer', section_title_ur: 'فریقِ دوم (رقم ادا کنندہ / خریدار)', label: 'Payer Father / Husband', label_ur: 'ولدیت / زوجیت ادا کنندہ', field_type: 'father_name', placeholder_key: 'payer_father', required: true },
      { id: 'f-pb-pc', section_id: 'payer', section_title_ur: 'فریقِ دوم (رقم ادا کنندہ / خریدار)', label: 'Payer CNIC', label_ur: 'شناختی کارڈ ادا کنندہ', field_type: 'cnic', placeholder_key: 'payer_cnic', required: true },
      { id: 'f-pb-pmob', section_id: 'payer', section_title_ur: 'فریقِ دوم (رقم ادا کنندہ / خریدار)', label: 'Payer Mobile', label_ur: 'موبائل ادا کنندہ', field_type: 'mobile', placeholder_key: 'payer_mobile', required: true },

      { id: 'f-pb-ptype', section_id: 'property', section_title_ur: 'جائیداد کی تفصیل', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Agricultural Land', 'Flat'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان', 'زرعی اراضی', 'فلیٹ'], default_value: 'رہائشی پلاٹ' },
      { id: 'f-pb-pno', section_id: 'property', section_title_ur: 'جائیداد کی تفصیل', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'plot_house_no', required: true },
      { id: 'f-pb-ar', section_id: 'property', section_title_ur: 'جائیداد کی تفصیل', label: 'Total Area', label_ur: 'کل رقبہ (مرلہ / کنال)', field_type: 'short_text', placeholder_key: 'land_area', required: true },
      { id: 'f-pb-kh', section_id: 'property', section_title_ur: 'جائیداد کی تفصیل', label: 'Khewat / Khasra / PT-1 Ref', label_ur: 'کھیوٹ / خسرہ / PT-1 حوالہ', field_type: 'short_text', placeholder_key: 'khewat_pt1_ref', default_value: 'حسبِ ریکارڈ', required: false },
      { id: 'f-pb-loc', section_id: 'property', section_title_ur: 'جائیداد کی تفصیل', label: 'Property Location / Address', label_ur: 'محلِ وقوع (گلی، محلہ، شہر)', field_type: 'address', placeholder_key: 'property_location', required: true },

      { id: 'f-pb-tot', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Total Agreed Price (PKR)', label_ur: 'کل طے شدہ رقم (روپے)', field_type: 'amount', placeholder_key: 'total_price', required: true },
      { id: 'f-pb-adv', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Token / Bayana Paid (PKR)', label_ur: 'وصول شدہ ٹوکن / بیعانہ (روپے)', field_type: 'amount', placeholder_key: 'advance_amount', required: true },
      { id: 'f-pb-bal', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Balance Amount (PKR)', label_ur: 'بقیہ رقم (روپے)', field_type: 'amount', placeholder_key: 'balance_amount', required: true },
      { id: 'f-pb-mode', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Payment Mode', label_ur: 'طریقہ ادائیگی', field_type: 'radio', placeholder_key: 'payment_mode', options: ['Cash', 'Online Transfer', 'Cheque / Pay Order'], options_ur: ['نقدی', 'آن لائن بینک ٹرانسفر', 'چیک / پے آرڈر'], default_value: 'نقدی', required: true },
      { id: 'f-pb-fdate', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Final Payment Date', label_ur: 'بقیہ ادائیگی / بیعانہ کی آخری تاریخ', field_type: 'date', placeholder_key: 'final_date', required: true },
      { id: 'f-pb-date', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Receipt Date', label_ur: 'تاریخِ رسید', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-pb-cond', section_id: 'payment', section_title_ur: 'رقم، ادائیگی اور شرائط', label: 'Special Conditions', label_ur: 'خصوصی شرائط', field_type: 'long_text', placeholder_key: 'special_conditions', default_value: 'مقررہ تاریخ تک بقیہ رقم کی ادائیگی پر باقاعدہ معاہدہ بیع / رجسٹری مکمل کی جائے گی اور ملکیتی کاغذات صاف و کلیئر ہوں گے۔', required: true },
    ],
  },
  {
    id: 'tpl-priv-full-final',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-loans-finance',
    title: 'Full & Final Settlement Clearance Receipt',
    title_ur: 'رسید حسابِ بے باق و مکمل ادائیگی',
    description: 'Private clearance receipt confirming full and final payment with zero remaining claims between parties.',
    description_ur: 'لین دین، کاروبار یا مزدوری/معاہدے کی مکمل ادائیگی کے بعد حساب بے باق ہونے کی مستند نجی رسید۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

رسید حسابِ بے باق و مکمل ادائیگی
تاریخ: {{date}}

منکہ {{payee_name}} ولد/زوجہ {{payee_father}}، شناختی کارڈ نمبر {{payee_cnic}}، موبائل {{payee_mobile}}، ساکن {{payee_address}}۔

اپنے مکمل ہوش و حواس میں تحریری اقرار و اعتراف کرتا ہوں کہ میرا مسمی {{payer_name}} ولد/زوجہ {{payer_father}}، شناختی کارڈ نمبر {{payer_cnic}} کے ساتھ بابت {{transaction_reference}} جو بھی مالی حساب کتاب واجب الادا تھا، آج مورخہ {{date}} کو حتمی رقم مبلغ {{final_paid_amount}} روپے بذریعہ {{payment_mode}} وصول پا کر مکمل طور پر بے باق ہو گیا ہے۔

اب میرا فریقِ ثانی {{payer_name}} یا ان کے کاروبار/فیملی کے ذمہ کسی بھی مد میں ایک پیسہ بھی بقایا یا واجب الادا نہیں رہا، اور آئندہ اس معاملے پر کوئی دعویٰ یا مطالبہ قابلِ قبول نہ ہوگا۔

اقرار کنندہ / وصول کنندہ: {{payee_name}}
شناختی کارڈ: {{payee_cnic}}
دستخط / انگوٹھا: ________________________

گواہ شد (1): ________________________      گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pff-yn', label: 'Payee (Receiver) Name', label_ur: 'وصول کنندہ کا نام', field_type: 'name', placeholder_key: 'payee_name', required: true },
      { id: 'f-pff-yf', label: 'Payee Father Name', label_ur: 'ولدیت وصول کنندہ', field_type: 'father_name', placeholder_key: 'payee_father', required: true },
      { id: 'f-pff-yc', label: 'Payee CNIC', label_ur: 'شناختی کارڈ وصول کنندہ', field_type: 'cnic', placeholder_key: 'payee_cnic', required: true },
      { id: 'f-pff-ym', label: 'Payee Mobile', label_ur: 'موبائل وصول کنندہ', field_type: 'mobile', placeholder_key: 'payee_mobile', required: true },
      { id: 'f-pff-ya', label: 'Payee Address', label_ur: 'پتہ وصول کنندہ', field_type: 'address', placeholder_key: 'payee_address', required: true },
      { id: 'f-pff-rn', label: 'Payer Name', label_ur: 'ادائیگی کنندہ کا نام', field_type: 'name', placeholder_key: 'payer_name', required: true },
      { id: 'f-pff-rf', label: 'Payer Father Name', label_ur: 'ولدیت ادائیگی کنندہ', field_type: 'father_name', placeholder_key: 'payer_father', required: true },
      { id: 'f-pff-rc', label: 'Payer CNIC', label_ur: 'شناختی کارڈ ادائیگی کنندہ', field_type: 'cnic', placeholder_key: 'payer_cnic', required: true },
      { id: 'f-pff-ref', label: 'Transaction / Account Reference', label_ur: 'معاملے یا حساب کی تفصیل', field_type: 'short_text', placeholder_key: 'transaction_reference', placeholder_ur: 'مثلاً: دکان کا کرایہ / ٹھیکہ / قرض کا حساب', required: true },
      { id: 'f-pff-amt', label: 'Final Amount Paid (PKR)', label_ur: 'حتمی ادا شدہ رقم (روپے)', field_type: 'amount', placeholder_key: 'final_paid_amount', required: true },
      { id: 'f-pff-mode', label: 'Payment Method', label_ur: 'طریقہ ادائیگی', field_type: 'radio', placeholder_key: 'payment_mode', options: ['Cash', 'Bank Transfer', 'Cheque'], options_ur: ['نقدی', 'بینک ٹرانسفر', 'چیک'], default_value: 'نقدی', required: true },
      { id: 'f-pff-date', label: 'Clearance Date', label_ur: 'تاریخ بے باقی', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-priv-noc',
    category_id: 'cat-private-deeds',
    subcategory_id: 'sub-priv-noc',
    title: 'Private NOC & Owner / Family Consent Letter',
    title_ur: 'نجی اجازت نامہ / این او سی و رضامندی',
    description: 'Private No-Objection Certificate for utility meter installation, shop sub-use, parking, or mutual family consent.',
    description_ur: 'بجلی/گیس میٹر، دکان یا جائیداد کے استعمال، یا خاندانی باہمی رضامندی کے لیے نجی اجازت نامہ (NOC)۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نجی اجازت نامہ (عدمِ اعتراض / NOC)
تاریخ: {{date}}

منکہ {{grantor_name}} ولد/زوجہ {{grantor_father}}، شناختی کارڈ نمبر {{grantor_cnic}}، موبائل {{grantor_mobile}}، ساکن {{grantor_address}}۔

بقائمی ہوش و حواس تحریر کرتا ہوں کہ میں {{subject_property_or_matter}} کا مالک / ذمہ دار ہوں۔

مجھے اس امر پر کوئی اعتراض نہیں ہے کہ مسمی/مسماۃ {{beneficiary_name}} ولد/زوجہ {{beneficiary_father}}، شناختی کارڈ نمبر {{beneficiary_cnic}} درج ذیل مقصد کے لیے کارروائی یا استعمال کرے:
مقصدِ اجازت: {{noc_purpose}}

خصوصی شرط یا مدت: {{noc_conditions}}

یہ اجازت نامہ میری آزاد مرضی سے جاری کیا گیا ہے تاکہ بوقتِ ضرورت بطور ثبوت پیش کیا جا سکے۔

اجازت دہندہ: {{grantor_name}}
شناختی کارڈ: {{grantor_cnic}}
دستخط / انگوٹھا: ________________________

گواہ شد (1): ________________________      گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pn-gn', label: 'Grantor / Owner Name', label_ur: 'اجازت دینے والے کا نام', field_type: 'name', placeholder_key: 'grantor_name', required: true },
      { id: 'f-pn-gf', label: 'Grantor Father Name', label_ur: 'ولدیت اجازت دہندہ', field_type: 'father_name', placeholder_key: 'grantor_father', required: true },
      { id: 'f-pn-gc', label: 'Grantor CNIC', label_ur: 'شناختی کارڈ اجازت دہندہ', field_type: 'cnic', placeholder_key: 'grantor_cnic', required: true },
      { id: 'f-pn-gm', label: 'Grantor Mobile', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'grantor_mobile', required: true },
      { id: 'f-pn-ga', label: 'Grantor Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'grantor_address', required: true },
      { id: 'f-pn-bn', label: 'Beneficiary Name', label_ur: 'جس کے حق میں اجازت دی جا رہی ہے (نام)', field_type: 'name', placeholder_key: 'beneficiary_name', required: true },
      { id: 'f-pn-bf', label: 'Beneficiary Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'beneficiary_father', required: true },
      { id: 'f-pn-bc', label: 'Beneficiary CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'beneficiary_cnic', required: true },
      { id: 'f-pn-sub', label: 'Property / Subject Reference', label_ur: 'متعلقہ مکان / دکان / معاملہ کی تفصیل', field_type: 'short_text', placeholder_key: 'subject_property_or_matter', required: true },
      { id: 'f-pn-purp', label: 'Purpose of NOC', label_ur: 'مقصدِ اجازت نامہ (NOC)', field_type: 'long_text', placeholder_key: 'noc_purpose', placeholder_ur: 'مثلاً: نیا بجلی/گیس میٹر لگوانے یا دکان کے استعمال کی اجازت', required: true },
      { id: 'f-pn-cond', label: 'Duration / Conditions', label_ur: 'شرائط یا مدت', field_type: 'short_text', placeholder_key: 'noc_conditions', default_value: 'اجازت صرف مذکورہ مقصد تک محدود رہے گی', required: true },
      { id: 'f-pn-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-priv-mudarabah',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Private Business Partnership & Investment Agreement',
    title_ur: 'نجی کاروباری شراکت و سرمایہ کاری معاہدہ',
    description: 'Bilateral private business investment / Mudarabah / partnership agreement defining capital, profit split, and exit terms without firm registry.',
    description_ur: 'بغیر فرم رجسٹریشن کے دو افراد کے مابین کاروبار میں سرمایہ کاری، منافع و نقصان کے تناسب اور علیحدگی کی شرائط کا نجی معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

نجی کاروباری شراکت داری و سرمایہ کاری معاہدہ
(باہمی غیر رجسٹرڈ معاہدہ)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ کاروباری معاہدہ طے پایا:

فریق اول (سرمایہ کار / شریک): {{partner1_name}} ولد {{partner1_father}}، شناختی کارڈ نمبر {{partner1_cnic}}، موبائل {{partner1_mobile}}، ساکن {{partner1_address}}۔
فریق دوم (کاروباری شریک / منتظم): {{partner2_name}} ولد {{partner2_father}}، شناختی کارڈ نمبر {{partner2_cnic}}، موبائل {{partner2_mobile}}، ساکن {{partner2_address}}۔

کاروباری تفصیل و شرائط:
1۔ کاروبار کا نام و نوعیت: {{business_name_nature}} بمقام {{business_address}}۔
2۔ کل سرمایہ کاری: فریق اول کی جانب سے مبلغ {{partner1_capital}} روپے اور فریق دوم کی جانب سے مبلغ {{partner2_capital}} روپے (یا محنت/انتظام) شامل کیے گئے ہیں۔
3۔ تقسیم منافع و نقصان: خالص منافع ہر {{profit_cycle}} کے بعد فریق اول کو {{partner1_share}} فیصد اور فریق دوم کو {{partner2_share}} فیصد کے تناسب سے تقسیم ہوگا، جبکہ خالص کاروباری نقصان سرمایہ کے تناسب سے برداشت کیا جائے گا۔
4۔ حساب کتاب: فریق دوم تمام آمدن، اخراجات اور خرید و فروخت کا شفاف ریکارڈ رکھنے کا پابند ہوگا اور فریق اول کو کسی بھی وقت حساب چیک کرنے کا حق حاصل ہوگا۔
5۔ علیحدگی و تنسیخ: اگر کوئی فریق کاروبار سے علیحدہ ہونا چاہے تو {{exit_notice_days}} یوم کا پیشگی تحریری نوٹس دے کر حسابِ بے باق کے بعد اپنا سرمایہ واپس لینے کا حقدار ہوگا۔

فریق اول: {{partner1_name}}                     فریق دوم: {{partner2_name}}
شناختی کارڈ: {{partner1_cnic}}                  شناختی کارڈ: {{partner2_cnic}}
دستخط / انگوٹھا: ____________________          دستخط / انگوٹھا: ____________________

گواہ شد (1): ________________________          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pm-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pm-p1n', label: 'Partner 1 (Investor) Name', label_ur: 'فریق اول کا نام', field_type: 'name', placeholder_key: 'partner1_name', required: true },
      { id: 'f-pm-p1f', label: 'Partner 1 Father Name', label_ur: 'ولدیت فریق اول', field_type: 'father_name', placeholder_key: 'partner1_father', required: true },
      { id: 'f-pm-p1c', label: 'Partner 1 CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'partner1_cnic', required: true },
      { id: 'f-pm-p1m', label: 'Partner 1 Mobile', label_ur: 'موبائل فریق اول', field_type: 'mobile', placeholder_key: 'partner1_mobile', required: true },
      { id: 'f-pm-p1a', label: 'Partner 1 Address', label_ur: 'پتہ فریق اول', field_type: 'address', placeholder_key: 'partner1_address', required: true },
      { id: 'f-pm-p2n', label: 'Partner 2 Name', label_ur: 'فریق دوم کا نام', field_type: 'name', placeholder_key: 'partner2_name', required: true },
      { id: 'f-pm-p2f', label: 'Partner 2 Father Name', label_ur: 'ولدیت فریق دوم', field_type: 'father_name', placeholder_key: 'partner2_father', required: true },
      { id: 'f-pm-p2c', label: 'Partner 2 CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'partner2_cnic', required: true },
      { id: 'f-pm-p2m', label: 'Partner 2 Mobile', label_ur: 'موبائل فریق دوم', field_type: 'mobile', placeholder_key: 'partner2_mobile', required: true },
      { id: 'f-pm-p2a', label: 'Partner 2 Address', label_ur: 'پتہ فریق دوم', field_type: 'address', placeholder_key: 'partner2_address', required: true },
      { id: 'f-pm-biz', label: 'Business Name & Activity', label_ur: 'کاروبار کا نام و نوعیت', field_type: 'short_text', placeholder_key: 'business_name_nature', required: true },
      { id: 'f-pm-baddr', label: 'Business Location / Shop Address', label_ur: 'کاروبار / دکان کا پتہ', field_type: 'address', placeholder_key: 'business_address', required: true },
      { id: 'f-pm-c1', label: 'Partner 1 Capital (PKR)', label_ur: 'فریق اول کا سرمایہ (روپے)', field_type: 'amount', placeholder_key: 'partner1_capital', required: true },
      { id: 'f-pm-c2', label: 'Partner 2 Capital / Role', label_ur: 'فریق دوم کا سرمایہ یا محنت', field_type: 'short_text', placeholder_key: 'partner2_capital', default_value: 'محنت و مکمل کاروباری انتظام', required: true },
      { id: 'f-pm-cyc', label: 'Profit Distribution Cycle', label_ur: 'منافع کی تقسیم کی مدت', field_type: 'short_text', placeholder_key: 'profit_cycle', default_value: 'ماہانہ', required: true },
      { id: 'f-pm-s1', label: 'Partner 1 Profit Share (%)', label_ur: 'فریق اول کا حصہ منافع (%)', field_type: 'short_text', placeholder_key: 'partner1_share', default_value: '50', required: true },
      { id: 'f-pm-s2', label: 'Partner 2 Profit Share (%)', label_ur: 'فریق دوم کا حصہ منافع (%)', field_type: 'short_text', placeholder_key: 'partner2_share', default_value: '50', required: true },
      { id: 'f-pm-exit', label: 'Exit Notice Days', label_ur: 'علیحدگی کے نوٹس کے دن', field_type: 'short_text', placeholder_key: 'exit_notice_days', default_value: '30', required: true },
      { id: 'f-pm-date', label: 'Agreement Date', label_ur: 'تاریخ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
];
