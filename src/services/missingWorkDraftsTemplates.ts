import { LegalFormTemplate } from '../types';

export const MISSING_WORK_DRAFT_TEMPLATES: LegalFormTemplate[] = [
  // ==========================================================================
  // 1. OVERSEAS EMPLOYMENT, VISAS & TRAVEL (بیرونِ ملک روزگار و ویزا)
  // ==========================================================================
  {
    id: 'tpl-ovs-refund-settlement',
    category_id: 'cat-overseas',
    subcategory_id: 'sub-ovs-visa-agreement',
    title: 'Work Visa Cancellation & Full Refund Settlement Receipt',
    title_ur: 'معاہدہ منسوخی ورک ویزا و واپسی رقم حسابِ بے باق',
    description: 'Bilateral settlement receipt recording work visa file cancellation, return of original passport/documents, and refund payment schedule.',
    description_ur: 'بیرونِ ملک ورک ویزا کی فائل منسوخ ہونے پر اصل پاسپورٹ و دستاویزات کی واپسی اور وصول شدہ رقم کے مکمل تصفیہ و ریفنڈ کی رسید۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ منسوخی ورک ویزا، حوالگی پاسپورٹ و واپسی رقم (حسابِ بے باق)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین بقائمی ہوش و حواس یہ تحریری تصفیہ نامہ تکمیل پاتا ہے:

فریقِ اوّل (ایجنٹ / او ای پی نمائندہ): {{agent_name}} ولد {{agent_father}}، شناختی کارڈ نمبر {{agent_cnic}}، موبائل {{agent_mobile}}، ساکن {{agent_address}}۔
فریقِ دوم (امیدوار / سائل): {{applicant_name}} ولد {{applicant_father}}، شناختی کارڈ نمبر {{applicant_cnic}}، پاسپورٹ نمبر {{passport_no}}، موبائل {{applicant_mobile}}، ساکن {{applicant_address}}۔

پس منظر و شرائطِ تصفیہ:
1۔ یہ کہ فریقین کے مابین مورخہ {{original_agreement_date}} کو ملک {{destination_country}} کے ورک ویزا کے حصول کا معاہدہ طے پایا تھا، جس کے تحت فریقِ اوّل نے مبلغ {{total_paid_pkr}} روپے پیشگی اور اصل پاسپورٹ وصول کیے تھے۔
2۔ یہ کہ بوجہ {{cancellation_reason}} فریقین نے باہمی رضامندی سے مذکورہ ویزا پراسس و سابقہ معاہدہ منسوخ کر دیا ہے۔
3۔ یہ کہ طے شدہ حساب کتاب کے مطابق فریقِ اوّل نے آج مبلغ {{refunded_amount_pkr}} روپے ({{refund_mode}}) اور اصل پاسپورٹ نمبر {{passport_no}} معہ جملہ اسناد فریقِ دوم کے حوالے کر دیے ہیں (یا بقیہ رقم مبلغ {{remaining_refund_pkr}} روپے مورخہ {{balance_due_date}} تک ادا کرنے کا پابند ہوگا)۔
4۔ یہ کہ مقررہ ریفنڈ رقم کی مکمل ادائیگی کے بعد فریقین کے مابین مذکورہ ویزا معاملے کا کوئی حساب، دعویٰ یا شکایت باقی نہیں رہے گی۔ عدم ادائیگی کی صورت میں فریقِ دوم قانونی چارہ جوئی کا مجاز ہوگا۔

دستخط فریقِ اوّل (ایجنٹ): ________________________        دستخط فریقِ دوم (امیدوار): ________________________
نام: {{agent_name}} ({{agent_cnic}})                      نام: {{applicant_name}} ({{applicant_cnic}})

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})    گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})`,
    fields: [
      { id: 'f-ovr-city', label: 'City / Execution Place', label_ur: 'شہر / مقام', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ovr-date', label: 'Settlement Date', label_ur: 'تاریخِ تصفیہ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-ovr-an', label: 'Agent / OEP Name', label_ur: 'ایجنٹ / ذمہ دار کا نام', field_type: 'name', placeholder_key: 'agent_name', required: true },
      { id: 'f-ovr-af', label: 'Agent Father Name', label_ur: 'ولدیت ایجنٹ', field_type: 'father_name', placeholder_key: 'agent_father', required: true },
      { id: 'f-ovr-ac', label: 'Agent CNIC', label_ur: 'شناختی کارڈ ایجنٹ', field_type: 'cnic', placeholder_key: 'agent_cnic', required: true },
      { id: 'f-ovr-am', label: 'Agent Mobile', label_ur: 'موبائل ایجنٹ', field_type: 'mobile', placeholder_key: 'agent_mobile', required: true },
      { id: 'f-ovr-aa', label: 'Agent Address', label_ur: 'پتہ ایجنٹ', field_type: 'address', placeholder_key: 'agent_address', required: true },
      { id: 'f-ovr-pn', label: 'Applicant Name', label_ur: 'امیدوار کا نام', field_type: 'name', placeholder_key: 'applicant_name', required: true },
      { id: 'f-ovr-pf', label: 'Applicant Father Name', label_ur: 'ولدیت امیدوار', field_type: 'father_name', placeholder_key: 'applicant_father', required: true },
      { id: 'f-ovr-pc', label: 'Applicant CNIC', label_ur: 'شناختی کارڈ امیدوار', field_type: 'cnic', placeholder_key: 'applicant_cnic', required: true },
      { id: 'f-ovr-pp', label: 'Passport Number', label_ur: 'پاسپورٹ نمبر', field_type: 'short_text', placeholder_key: 'passport_no', required: true },
      { id: 'f-ovr-pm', label: 'Applicant Mobile', label_ur: 'موبائل امیدوار', field_type: 'mobile', placeholder_key: 'applicant_mobile', required: true },
      { id: 'f-ovr-pa', label: 'Applicant Address', label_ur: 'پتہ امیدوار', field_type: 'address', placeholder_key: 'applicant_address', required: true },
      { id: 'f-ovr-od', label: 'Original Agreement Date', label_ur: 'سابقہ معاہدہ کی تاریخ', field_type: 'date', placeholder_key: 'original_agreement_date', required: true },
      { id: 'f-ovr-cnt', label: 'Country', label_ur: 'متعلقہ ملک', field_type: 'short_text', placeholder_key: 'destination_country', required: true },
      { id: 'f-ovr-tot', label: 'Total Previously Paid (PKR)', label_ur: 'سابقہ وصول شدہ کل رقم (روپے)', field_type: 'amount', placeholder_key: 'total_paid_pkr', required: true },
      { id: 'f-ovr-rsn', label: 'Reason for Cancellation', label_ur: 'منسوخی کی وجہ', field_type: 'short_text', placeholder_key: 'cancellation_reason', default_value: 'ویزا میں تاخیر / باہمی رضامندی', required: true },
      { id: 'f-ovr-ref', label: 'Amount Refunded Today (PKR)', label_ur: 'آج واپس کی گئی رقم (روپے)', field_type: 'amount', placeholder_key: 'refunded_amount_pkr', required: true },
      { id: 'f-ovr-mod', label: 'Refund Payment Mode', label_ur: 'واپسی کا طریقہ', field_type: 'short_text', placeholder_key: 'refund_mode', default_value: 'نقد / بینک ٹرانسفر', required: true },
      { id: 'f-ovr-rem', label: 'Remaining Refund Balance (PKR)', label_ur: 'بقیہ واجب الادا واپسی رقم (روپے)', field_type: 'amount', placeholder_key: 'remaining_refund_pkr', default_value: '0', required: true },
      { id: 'f-ovr-due', label: 'Balance Return Due Date', label_ur: 'بقیہ واپسی کی آخری تاریخ', field_type: 'date', placeholder_key: 'balance_due_date', required: false },
      { id: 'f-ovr-w1n', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-ovr-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-ovr-w2n', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-ovr-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },
  {
    id: 'tpl-ovs-passport-receipt',
    category_id: 'cat-overseas',
    subcategory_id: 'sub-ovs-passport-sponsor',
    title: 'Original Passport & Document Custody / Return Receipt',
    title_ur: 'رسید حوالگی و امانت اصل پاسپورٹ و اسناد',
    description: 'Official bilingual custody receipt logging exact passport number, expiry, supporting documents, purpose, and return deadline.',
    description_ur: 'ویزا پراسسنگ کے لیے اصل پاسپورٹ، شناختی کارڈ، ڈگری یا میڈیکل کاغذات امانتاً جمع کرانے اور واپسی کی تاریخ کی باضابطہ رسید۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

رسید حوالگی و امانت اصل پاسپورٹ و دستاویزات
تاریخ: {{date}} | مقام: {{city}}

حوالہ کنندہ (مالکِ پاسپورٹ): {{holder_name}} ولد {{holder_father}}، شناختی کارڈ نمبر {{holder_cnic}}، موبائل {{holder_mobile}}، ساکن {{holder_address}}۔
وصول کنندہ (امانت دار / ایجنٹ / دفتر): {{custodian_name}} ({{office_name}})، شناختی کارڈ نمبر {{custodian_cnic}}، موبائل {{custodian_mobile}}، پتہ {{custodian_address}}۔

وصول شدہ اصل دستاویزات کی تفصیل:
• اصل پاسپورٹ نمبر: {{passport_no}} (تاریخِ تنسیخ/ایکسپائری: {{passport_expiry}})
• دیگر شامل اصل کاغذات: {{attached_documents}}
• مقصدِ حوالگی: {{submission_purpose}}

اقرارِ امانت و واپسی:
1۔ یہ کہ وصول کنندہ نے مندرجہ بالا اصل پاسپورٹ بحالتِ درست صرف مذکورہ بالا جائز ویزا/دفتری مقصد کے لیے بطور امانت وصول کیا ہے۔
2۔ یہ کہ وصول کنندہ پاسپورٹ کو کسی غیر متعلقہ شخص یا غیر قانونی مقصد کے لیے استعمال نہیں کرے گا اور اس کی مکمل حفاظت کا ذمہ دار ہوگا۔
3۔ یہ کہ ویزا پراسس مکمل ہونے یا مالک کے تحریری مطالبے پر اندریں میعاد {{return_days}} یوم اصل پاسپورٹ معہ جملہ اسناد مالک کو واپس کرنے کا پابند ہوگا۔

دستخط وصول کنندہ (امانت دار): ___________________      دستخط مالکِ پاسپورٹ: ___________________
نام: {{custodian_name}} ({{custodian_cnic}})            نام: {{holder_name}} ({{holder_cnic}})

گواہ شد (1): ________________________                  گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-opr-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-opr-date', label: 'Handover Date', label_ur: 'تاریخِ حوالگی', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-opr-hn', label: 'Passport Holder Name', label_ur: 'پاسپورٹ مالک کا نام', field_type: 'name', placeholder_key: 'holder_name', required: true },
      { id: 'f-opr-hf', label: 'Holder Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'holder_father', required: true },
      { id: 'f-opr-hc', label: 'Holder CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'holder_cnic', required: true },
      { id: 'f-opr-hm', label: 'Holder Mobile', label_ur: 'موبائل مالک', field_type: 'mobile', placeholder_key: 'holder_mobile', required: true },
      { id: 'f-opr-ha', label: 'Holder Address', label_ur: 'پتہ مالک', field_type: 'address', placeholder_key: 'holder_address', required: true },
      { id: 'f-opr-cn', label: 'Custodian / Agent Name', label_ur: 'وصول کنندہ / ایجنٹ کا نام', field_type: 'name', placeholder_key: 'custodian_name', required: true },
      { id: 'f-opr-ofc', label: 'Agency / Office Name', label_ur: 'دفتر / ایجنسی کا نام', field_type: 'short_text', placeholder_key: 'office_name', required: true },
      { id: 'f-opr-cc', label: 'Custodian CNIC', label_ur: 'شناختی کارڈ وصول کنندہ', field_type: 'cnic', placeholder_key: 'custodian_cnic', required: true },
      { id: 'f-opr-cm', label: 'Custodian Mobile', label_ur: 'موبائل وصول کنندہ', field_type: 'mobile', placeholder_key: 'custodian_mobile', required: true },
      { id: 'f-opr-ca', label: 'Office Address', label_ur: 'دفتر کا پتہ', field_type: 'address', placeholder_key: 'custodian_address', required: true },
      { id: 'f-opr-pp', label: 'Passport Number', label_ur: 'پاسپورٹ نمبر', field_type: 'short_text', placeholder_key: 'passport_no', required: true },
      { id: 'f-opr-exp', label: 'Passport Expiry Date', label_ur: 'پاسپورٹ کی میعاد (Expiry)', field_type: 'date', placeholder_key: 'passport_expiry', required: true },
      { id: 'f-opr-doc', label: 'Supporting Documents Attached', label_ur: 'دیگر شامل اصل کاغذات', field_type: 'short_text', placeholder_key: 'attached_documents', default_value: 'شناختی کارڈ کاپی، 4 تصاویر، تعلیمی اسناد / ڈرائیونگ لائسنس', required: true },
      { id: 'f-opr-prp', label: 'Purpose of Submission', label_ur: 'مقصدِ حوالگی', field_type: 'short_text', placeholder_key: 'submission_purpose', default_value: 'ورک ویزا اسٹیمپنگ و سفارت خانہ کارروائی', required: true },
      { id: 'f-opr-rd', label: 'Return Notice Window (Days)', label_ur: 'واپسی کی مہلت (ایام)', field_type: 'short_text', placeholder_key: 'return_days', default_value: '7', required: true },
    ],
  },
  {
    id: 'tpl-ovs-sponsorship',
    category_id: 'cat-overseas',
    subcategory_id: 'sub-ovs-passport-sponsor',
    title: 'Overseas Travel Sponsorship & Family NOC Affidavit',
    title_ur: 'کفالت نامہ و سفری رضامندی بیانِ حلفی برائے ویزا / سفارت خانہ',
    description: 'Sworn sponsorship & financial support affidavit by parent/spouse/guardian for embassy visa, study abroad, or minor/family travel.',
    description_ur: 'بیرونِ ملک سفر، تعلیمی ویزا یا فیملی وزٹ کے لیے والد، شوہر یا کفیل کی طرف سے مالی اخراجات کی ذمہ داری و رضامندی کا انگریزی بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT OF FINANCIAL SPONSORSHIP & TRAVEL NO OBJECTION (NOC)

TO: The Visa Officer / Embassy / Consulate of {{destination_country}} & Immigration Authorities

I, {{sponsor_name}}, S/O / D/O {{sponsor_father}}, holding CNIC No. {{sponsor_cnic}} and Passport No. {{sponsor_passport}}, Mobile No. {{sponsor_mobile}}, resident of {{sponsor_address}}, engaged in {{sponsor_occupation}} (Approximate Annual Income: {{annual_income}}), do hereby solemnly affirm and declare on oath as under:

1. Relationship & Applicant Particulars:
That {{applicant_name}}, S/O / D/O {{applicant_father}}, holding CNIC No. {{applicant_cnic}} and Passport No. {{applicant_passport}}, is my real {{relationship}} and is permanently residing with me at the address stated above.

2. Purpose & Duration of Travel:
That the said applicant intends to travel to {{destination_country}} for the purpose of {{travel_purpose}} for an intended period of {{stay_duration}}.

3. Unconditional Financial Sponsorship Guarantee:
That I hereby undertake and guarantee to bear 100% of all travel, airfare, accommodation, tuition/living, medical insurance, and incidental expenses of {{applicant_name}} during their entire stay in {{destination_country}} and safe return to Pakistan.

4. No Objection & Guarantee of Lawful Conduct:
That I have no objection whatsoever to their travel abroad, and I guarantee that the applicant shall abide strictly by all visa terms and immigration laws of {{destination_country}}.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the statements made above are true and correct to the best of my knowledge and belief.

DEPONENT / SPONSOR SIGNATURE: ________________________
Name: {{sponsor_name}}
CNIC No.: {{sponsor_cnic}} | Mobile: {{sponsor_mobile}}

WITNESS 1: ________________________        WITNESS 2: ________________________`,
    fields: [
      { id: 'f-osp-cnt', label: 'Destination Country', label_ur: 'متعلقہ ملک / سفارت خانہ', field_type: 'short_text', placeholder_key: 'destination_country', required: true },
      { id: 'f-osp-city', label: 'Execution City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-osp-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-osp-sn', label: 'Sponsor Full Name', label_ur: 'کفیل (اسپانسر) کا نام', field_type: 'name', placeholder_key: 'sponsor_name', required: true },
      { id: 'f-osp-sf', label: 'Sponsor Father Name', label_ur: 'ولدیت کفیل', field_type: 'father_name', placeholder_key: 'sponsor_father', required: true },
      { id: 'f-osp-sc', label: 'Sponsor CNIC', label_ur: 'شناختی کارڈ کفیل', field_type: 'cnic', placeholder_key: 'sponsor_cnic', required: true },
      { id: 'f-osp-sp', label: 'Sponsor Passport (Optional)', label_ur: 'پاسپورٹ کفیل (اختیاری)', field_type: 'short_text', placeholder_key: 'sponsor_passport', default_value: 'N/A', required: false },
      { id: 'f-osp-sm', label: 'Sponsor Mobile', label_ur: 'موبائل کفیل', field_type: 'mobile', placeholder_key: 'sponsor_mobile', required: true },
      { id: 'f-osp-sa', label: 'Sponsor Residential Address', label_ur: 'پتہ کفیل', field_type: 'address', placeholder_key: 'sponsor_address', required: true },
      { id: 'f-osp-occ', label: 'Sponsor Business / Occupation', label_ur: 'کفیل کا پیشہ / کاروبار', field_type: 'short_text', placeholder_key: 'sponsor_occupation', required: true },
      { id: 'f-osp-inc', label: 'Approx. Annual Income', label_ur: 'سالانہ آمدنی', field_type: 'short_text', placeholder_key: 'annual_income', required: true },
      { id: 'f-osp-an', label: 'Applicant / Traveler Name', label_ur: 'مسافر / امیدوار کا نام', field_type: 'name', placeholder_key: 'applicant_name', required: true },
      { id: 'f-osp-af', label: 'Applicant Father Name', label_ur: 'ولدیت مسافر', field_type: 'father_name', placeholder_key: 'applicant_father', required: true },
      { id: 'f-osp-ac', label: 'Applicant CNIC / B-Form', label_ur: 'شناختی کارڈ / ب فارم مسافر', field_type: 'cnic', placeholder_key: 'applicant_cnic', required: true },
      { id: 'f-osp-ap', label: 'Applicant Passport No.', label_ur: 'پاسپورٹ نمبر مسافر', field_type: 'short_text', placeholder_key: 'applicant_passport', required: true },
      { id: 'f-osp-rel', label: 'Relationship with Sponsor', label_ur: 'کفیل سے رشتہ', field_type: 'short_text', placeholder_key: 'relationship', placeholder: 'e.g. Son / Daughter / Wife', required: true },
      { id: 'f-osp-purp', label: 'Purpose of Travel', label_ur: 'سفر کا مقصد', field_type: 'short_text', placeholder_key: 'travel_purpose', placeholder: 'e.g. Higher Education / Family Visit / Tourism', required: true },
      { id: 'f-osp-dur', label: 'Intended Stay Duration', label_ur: 'قیام کی مدت', field_type: 'short_text', placeholder_key: 'stay_duration', default_value: 'As per Visa Validity', required: true },
    ],
  },

  // ==========================================================================
  // 2. PROPERTY SALE, CONVEYANCING & BAYANA (جائیداد، بیع نامہ و بیعانہ)
  // ==========================================================================
  {
    id: 'tpl-prop-plot-sale-deed',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-sale-deeds',
    title: 'Absolute Sale Deed of Plot / Open Land (Bai Nama Plot / Arazi)',
    title_ur: 'بیع نامہ قطعی پلاٹ / کھلی اراضی (بمعہ مکمل تفصیلِ جائیداد و حدودِ اربعہ)',
    description: 'Complete sale deed tailored for residential/commercial plots and open agricultural/non-agricultural land with Property Type, Plot/Khewat/Khasra, PT-1/Fard, dimensions, utilities, and four boundaries.',
    description_ur: 'رہائشی و کمرشل پلاٹ یا کھلی زرعی اراضی کی قطعی فروخت کا مکمل بیع نامہ بمعہ قسمِ جائیداد، کھیوٹ/کھتونی/خسرہ، پیمائش فرنٹ×لمبائی، سابقہ فرد/رجسٹری اور حدودِ اربعہ۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیع نامہ قطعی و دائمی پلاٹ / اراضی (غیر منقولہ)

موضع / سوسائٹی: {{mauza_or_society}} | تحصیل: {{tehsil}} | ضلع: {{district}}
آج مورخہ {{date}} کو فریقینِ ذیل کے مابین یہ بیع نامہ قطعی بقائمی ہوش و حواس و برضا و رغبت تحریر و تکمیل پاتا ہے:

فریقِ اوّل (بائع / فروخت کنندہ):
جناب / محترمہ {{seller_name}} ولد / زوجہ {{seller_father}}، حامل شناختی کارڈ نمبر {{seller_cnic}}، موبائل {{seller_mobile}}، ساکن {{seller_address}}۔

فریقِ دوم (مشتری / خریدار):
جناب / محترمہ {{buyer_name}} ولد / زوجہ {{buyer_father}}، حامل شناختی کارڈ نمبر {{buyer_cnic}}، موبائل {{buyer_mobile}}، ساکن {{buyer_address}}۔

جدولِ تفصیلِ پلاٹ / اراضیِ مبیعہ و حدودِ اربعہ:
• قسمِ اراضی / پلاٹ: {{property_type}} | پلاٹ / کھاتہ / کھیوٹ و کھتونی نمبر: {{khewat_plot_no}}
• خسرہ / مربع / بلاک نمبر: {{khasra_no}} | گلی / محلہ / سوسائٹی: {{street_mohalla}}
• کل رقبہ: {{land_area}} | پیمائش (فرنٹ × لمبائی): {{dimensions}}
• سابقہ فرد / رجسٹری / انتقال حوالہ: {{prior_title_ref}}
• تعمیرات / چاردیواری و سہولیات: {{construction_utilities}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

اقرار و شرائطِ بیع نامہ:
1۔ حقِ ملکیت و عدمِ بار: یہ کہ من بائع مندرجہ بالا جدول کے پلاٹ / اراضی کا تنہا قانونی مالک و قابض ہے اور اراضیِ ہٰذا ہر قسم کے رہن، سرکاری واجبات، عدالتی حکمِ امتناعی، انتقالِ التواء یا قانونی نقص سے مکمل طور پر پاک ہے۔
2۔ کل زرِ ثمن اور ادائیگی: یہ کہ من بائع نے مذکورہ پلاٹ / اراضی معہ حقِ راستہ، چاردیواری و جملہ ملحقہ حقوق بعوض کل زرِ ثمن مبلغ {{sale_amount_pkr}} روپے (بالفاظ: {{sale_amount_words}} روپے فقط) فریقِ دوم کے ہاتھ بیع قطعی کر دی ہے اور کل رقم بذریعہ {{payment_mode}} روبرو گواہان نقد و کامل وصول پا لی ہے۔
3۔ حوالگی قبضہ و دستاویزات: یہ کہ من بائع نے آج موقع پر پلاٹ / اراضی کی مکمل پیمائش کروا کر خالی، پرامن اور مالکانہ قبضہ معہ اصل کاغذاتِ ملکیت فریقِ دوم کے حوالے کر دیا ہے۔
4۔ ضمانتِ بائع و ازالہ نقصان: یہ کہ اگر مستقبل میں ملکیت، رقبہ یا قبضہ میں کوئی سابقہ قانونی نقص یا دعویٰ ظاہر ہو تو من بائع ذاتی طور پر اور اپنی دیگر منقولہ و غیر منقولہ جائیداد سے اس کے ازالے اور ہر نقصان کی تلافی کا مکمل ذمہ دار و ضامن ہوگا۔
5۔ رجسٹری و انتقال کا حق: یہ کہ مشتری کو مکمل حق حاصل ہوگا کہ سب رجسٹرار آفس، پٹوار / اراضی ریکارڈ سینٹر یا سوسائٹی دفتر میں اپنا نام بطور مالک درج و منتقل کرا لے اور من بائع بوقتِ ضرورت پیش ہو کر تصدیق و دستخط کا پابند رہے گا۔

دستخط و نشانِ انگوٹھا بائع: ________________________        دستخط و نشانِ انگوٹھا مشتری: ________________________
نام: {{seller_name}} ({{seller_cnic}})                      نام: {{buyer_name}} ({{buyer_cnic}})

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})    گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})`,
    fields: [
      { id: 'f-pps-sn', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Name', label_ur: 'بائع (فروخت کنندہ) کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-pps-sf', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Father / Husband', label_ur: 'ولدیت / زوجیت بائع', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-pps-sc', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller CNIC', label_ur: 'شناختی کارڈ بائع', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-pps-sm', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Mobile', label_ur: 'موبائل بائع', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-pps-sa', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Address', label_ur: 'پتہ بائع', field_type: 'address', placeholder_key: 'seller_address', required: true },

      { id: 'f-pps-bn', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Name', label_ur: 'مشتری (خریدار) کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-pps-bf', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Father / Husband', label_ur: 'ولدیت / زوجیت مشتری', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-pps-bc', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ مشتری', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-pps-bm', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Mobile', label_ur: 'موبائل مشتری', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-pps-ba', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Address', label_ur: 'پتہ مشتری', field_type: 'address', placeholder_key: 'buyer_address', required: true },

      { id: 'f-pps-pt', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Property Type', label_ur: 'قسمِ پلاٹ / اراضی', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential Plot', 'Commercial Plot', 'Agricultural Land', 'Industrial Plot'], options_ur: ['رہائشی پلاٹ', 'کمرشل پلاٹ', 'زرعی اراضی', 'صنعتی پلاٹ'], default_value: 'رہائشی پلاٹ' },
      { id: 'f-pps-kp', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Khewat / Khatooni / Plot No.', label_ur: 'کھیوٹ / کھتونی / پلاٹ نمبر', field_type: 'short_text', placeholder_key: 'khewat_plot_no', required: true },
      { id: 'f-pps-kh', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Khasra / Block No.', label_ur: 'خسرہ / مربع / بلاک نمبر', field_type: 'short_text', placeholder_key: 'khasra_no', required: true },
      { id: 'f-pps-st', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Street / Mohalla / Phase', label_ur: 'گلی / محلہ / بلاک / فیز', field_type: 'short_text', placeholder_key: 'street_mohalla', required: true },
      { id: 'f-pps-mz', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Mauza / Housing Society', label_ur: 'موضع / ہاؤسنگ سوسائٹی', field_type: 'short_text', placeholder_key: 'mauza_or_society', required: true },
      { id: 'f-pps-th', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Tehsil', label_ur: 'تحصیل', field_type: 'short_text', placeholder_key: 'tehsil', required: true },
      { id: 'f-pps-dt', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'District', label_ur: 'ضلع', field_type: 'short_text', placeholder_key: 'district', required: true },
      { id: 'f-pps-ar', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Total Area (Kanal / Marla / Sq.Ft)', label_ur: 'کل رقبہ (کنال / مرلہ / مربع فٹ)', field_type: 'short_text', placeholder_key: 'land_area', required: true },
      { id: 'f-pps-dim', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Dimensions (Front x Length)', label_ur: 'پیمائش (فرنٹ × لمبائی فٹ)', field_type: 'short_text', placeholder_key: 'dimensions', required: true },
      { id: 'f-pps-pr', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Prior Fard / Registry Reference', label_ur: 'سابقہ فرد / رجسٹری / انتقال حوالہ', field_type: 'short_text', placeholder_key: 'prior_title_ref', required: true },
      { id: 'f-pps-con', section_id: 'property', section_title_ur: 'پلاٹ / اراضی کی مکمل تفصیل (قسم، خسرہ، رقبہ و پیمائش)', label: 'Boundary Wall / Utilities / Street Width', label_ur: 'چاردیواری، راستہ (گلی چوڑائی) و سہولیات', field_type: 'short_text', placeholder_key: 'construction_utilities', default_value: 'کھلا پلاٹ بمعہ حقِ راستہ و ملحقہ سہولیات', required: false },

      { id: 'f-pps-n', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'North Boundary', label_ur: 'حدِ شمال', field_type: 'short_text', placeholder_key: 'boundary_north', required: true },
      { id: 'f-pps-s', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'South Boundary', label_ur: 'حدِ جنوب', field_type: 'short_text', placeholder_key: 'boundary_south', required: true },
      { id: 'f-pps-e', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'East Boundary', label_ur: 'حدِ مشرق', field_type: 'short_text', placeholder_key: 'boundary_east', required: true },
      { id: 'f-pps-w', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'West Boundary', label_ur: 'حدِ مغرب', field_type: 'short_text', placeholder_key: 'boundary_west', required: true },

      { id: 'f-pps-amt', section_id: 'payment', section_title_ur: 'زرِ ثمن، ادائیگی اور تاریخ', label: 'Sale Amount (PKR)', label_ur: 'کل زرِ ثمن (روپے)', field_type: 'amount', placeholder_key: 'sale_amount_pkr', required: true },
      { id: 'f-pps-wrd', section_id: 'payment', section_title_ur: 'زرِ ثمن، ادائیگی اور تاریخ', label: 'Sale Amount in Words', label_ur: 'رقم الفاظ میں', field_type: 'short_text', placeholder_key: 'sale_amount_words', required: true },
      { id: 'f-pps-pm', section_id: 'payment', section_title_ur: 'زرِ ثمن، ادائیگی اور تاریخ', label: 'Payment Mode', label_ur: 'ادائیگی کا طریقہ', field_type: 'short_text', placeholder_key: 'payment_mode', default_value: 'نقد / پے آرڈر روبرو گواہان', required: true },
      { id: 'f-pps-date', section_id: 'payment', section_title_ur: 'زرِ ثمن، ادائیگی اور تاریخ', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },

      { id: 'f-pps-w1n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-pps-w1c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-pps-w2n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-pps-w2c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },
  {
    id: 'tpl-prop-house-sale-pt1',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-sale-deeds',
    title: 'House Sale Agreement – PT-1 Property (معاہدہ بیع مکان)',
    title_ur: 'معاہدہ بیع مکان — PT-1 پراپرٹی (مکمل معاہدہ)',
    description: 'Comprehensive bilingual House Sale Agreement for PT-1 residential properties covering property & boundaries, ownership proof, sale price/bayana, possession, warranty of title, registration/mutation & PT-1 transfer, taxes, witnesses & attachments.',
    description_ur: 'PT-1 رہائشی مکان کی فروخت کا مکمل معاہدہ بیع بمعہ تفصیل مکان و حدود اربعہ، ثبوتِ ملکیت، قیمت و ادائیگی، قبضہ، ملکیت کی ضمانت، رجسٹری/انتقال و PT-1 منتقلی، ٹیکس و واجبات، گواہان اور منسلک دستاویزات۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ بیع مکان
HOUSE SALE AGREEMENT – PT-1 PROPERTY

یہ معاہدہ بیع آج مورخہ {{date}} بمقام {{execution_place}} درج ذیل فریقین کے درمیان طے پایا:

فریق اول: فروخت کنندہ (SELLER)
جناب {{seller_name}} ولد {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، قوم {{seller_caste}}، ساکن {{seller_address}}، تحصیل {{seller_tehsil}}، ضلع {{seller_district}}۔

فریق دوم: خریدار (PURCHASER)
جناب {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، قوم {{buyer_caste}}، ساکن {{buyer_address}}، تحصیل {{buyer_tehsil}}، ضلع {{buyer_district}}۔

فریقین نے اپنی آزاد مرضی، مکمل ہوش و حواس اور باہمی رضامندی سے درج ذیل شرائط پر یہ معاہدہ تحریر کیا:

1۔ تفصیل مکان (PROPERTY DESCRIPTION)
فریق اول اپنی ملکیتی رہائشی جائیداد بمعہ تمام تعمیرات، ملحقات، راستہ، سہولیات اور متعلقہ حقوق فریق دوم کو فروخت کرنے پر رضامند ہوا ہے، جس کی تفصیل درج ذیل ہے:
- مکان نمبر: {{house_no}} | گلی / محلہ: {{street_mohalla}}
- موضع / آبادی: {{mauza_abadi}} | وارڈ نمبر: {{ward_no}}
- PT-1 نمبر: {{pt1_no}} | پراپرٹی ٹیکس نمبر: {{property_tax_no}}
- کل رقبہ: {{land_area}} | پیمائش (فرنٹ × لمبائی): {{dimensions}}
- تعمیراتی تفصیل و منزلیں: {{construction_details}} | نصب شدہ میٹرز: {{utility_meters}}
- تحصیل: {{property_tehsil}} | ضلع: {{property_district}}

حدود اربعہ:
- شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}}
- شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

2۔ ثبوت ملکیت (OWNERSHIP DETAILS)
فریق اول اقرار کرتا ہے کہ مذکورہ مکان اس کی قانونی ملکیت ہے، جو اسے بذریعہ {{acquired_via}} حاصل ہوا۔
- سابقہ رجسٹری / دستاویز نمبر: {{prior_registry_no}} | تاریخ: {{prior_registry_date}}
- انتقال نمبر، اگر موجود ہو: {{intiqal_no}} | الاٹمنٹ / دیگر ملکیتی حوالہ: {{allotment_ref}}

فریق اول اس مکان کو فروخت کرنے کا قانونی اختیار رکھتا ہے اور اس معاہدے میں درج تمام ملکیتی معلومات درست ہونے کی ضمانت دیتا ہے۔

3۔ قیمت فروخت اور ادائیگی (SALE PRICE AND PAYMENT)
مذکورہ مکان کی کل قیمت مبلغ روپے {{sale_amount_pkr}} (الفاظ میں: روپے {{sale_amount_words}} فقط) باہمی رضامندی سے طے پائی ہے۔

ادائیگی کی تفصیل:
- بیعانہ / پیشگی رقم: روپے {{bayana_amount_pkr}} | بذریعہ: {{payment_mode}}
- باقی رقم: روپے {{balance_amount_pkr}} | مکمل ادائیگی کی آخری تاریخ: {{final_payment_date}}

فریق اول وصول شدہ رقم کا اقرار کرتا ہے اور باقی رقم کی وصولی کے بعد خریدار کو مکمل رسید فراہم کرے گا۔

4۔ قبضہ مکان (POSSESSION)
فریق اول مکان کا حقیقی اور خالی قبضہ فریق دوم کے حوالے مورخہ {{possession_date}} کو {{possession_status}}۔
قبضہ حوالگی کے بعد مکان کے استعمال، حفاظت اور انتظام کی ذمہ داری فریق دوم پر ہوگی۔

5۔ ملکیت کی ضمانت (WARRANTY OF TITLE)
فریق اول ضمانت دیتا ہے کہ:
1. مذکورہ مکان اس کی قانونی ملکیت ہے اور اسے فروخت کرنے کا مکمل اختیار حاصل ہے۔
2. مکان کسی دوسرے شخص کو فروخت، ہبہ یا منتقل نہیں کیا گیا۔
3. مکان کسی رہن، قرض، قرقی، عدالتی حکم امتناعی یا تیسرے شخص کے دعوے کے تحت نہیں، سوائے ان امور کے جن کی تفصیل تحریری طور پر ظاہر کی گئی ہو۔
4. مکان کے متعلق کوئی زیر التواء مقدمہ یا ملکیتی تنازع موجود نہیں، سوائے ظاہر کردہ امور کے۔
5. فریق اول نے مکان سے متعلق کوئی اہم حقیقت یا قانونی رکاوٹ خریدار سے مخفی نہیں رکھی۔
اگر بعد میں فریق اول کی سابقہ ملکیت یا کسی پوشیدہ دعوے سے متعلق اس کی غلط بیانی ثابت ہو تو وہ قانون کے مطابق خریدار کے نقصان کی تلافی کا ذمہ دار ہوگا۔

6۔ رجسٹری، انتقال اور PT-1 ریکارڈ کی منتقلی (REGISTRATION, MUTATION AND PT-1 TRANSFER)
فریقین اس بات پر متفق اور پابند ہوں گے کہ مذکورہ مکان کی فروخت مکمل ہونے کے بعد اگر رجسٹری، انتقال، PT-1 ریکارڈ میں نام کی تبدیلی، پراپرٹی ٹیکس ریکارڈ کی منتقلی یا کسی دوسری قانونی کارروائی کی ضرورت پیش آئے تو دونوں فریقین متعلقہ مجاز ادارے میں حاضر ہو کر ضروری کارروائی مکمل کروائیں گے۔
1. فریق اول متعلقہ دفتر میں حاضر ہو کر اپنے دستخط، انگوٹھا نشان، بیان، تصدیق اور دیگر ضروری قانونی کارروائی مکمل کرے گا۔
2. فریق اول خریدار کے نام PT-1 اور متعلقہ پراپرٹی ریکارڈ میں تبدیلی کے لیے ضروری تعاون کرے گا۔
3. فریق اول ضرورت کے مطابق اصل ملکیتی دستاویزات اور دیگر ضروری کاغذات فراہم کرے گا۔
4. فریق دوم ضروری درخواستیں، دستاویزات اور طے شدہ سرکاری فیس ادا کرنے کا ذمہ دار ہوگا۔
5. اگر متعلقہ ادارہ رجسٹرڈ بیع نامہ، انتقال، NOC، حلف نامہ یا دیگر قانونی دستاویز طلب کرے تو فریقین اسے قانون کے مطابق مکمل کروائیں گے۔
6. فریق اول بلاجواز انکار، غیر حاضری یا تاخیر کرکے منتقلی میں رکاوٹ پیدا نہیں کرے گا۔
7. فریق اول اس معاہدے کے بعد مذکورہ مکان کسی دوسرے شخص کو فروخت، ہبہ، رہن یا منتقل نہیں کرے گا۔
8. فریق اول مکمل طے شدہ قیمت وصول ہونے کے بعد مکان پر اپنی سابقہ ملکیت کی بنیاد پر کوئی دعویٰ نہیں کرے گا، سوائے اس معاہدے کی کسی خلاف ورزی یا قانوناً جائز حق کے۔
9. اگر کوئی فریق اپنے وعدے سے منحرف ہو تو دوسرا فریق قانون کے مطابق مجاز عدالت سے معاہدے پر عمل درآمد اور دیگر قانونی چارہ جوئی کا حق رکھے گا۔
PT-1 ریکارڈ میں تبدیلی متعلقہ ادارے کے قواعد اور قانونی تقاضوں کی تکمیل سے مشروط ہوگی۔ یہ معاہدہ بذاتِ خود رجسٹرڈ بیع نامے یا قانونی منتقلی کا متبادل نہیں ہوگا۔

7۔ ٹیکس اور واجبات (TAXES AND LIABILITIES)
مکان کی قبضہ حوالگی کی تاریخ تک کے تمام سابقہ واجب الادا پراپرٹی ٹیکس، بجلی، گیس، پانی اور دیگر واجبات فریق اول ادا کرے گا۔ قبضہ حوالگی کے بعد کے واجبات فریق دوم ادا کرے گا۔

8۔ خلاف ورزی اور قانونی چارہ جوئی (BREACH AND LEGAL REMEDY)
اگر کوئی فریق اس معاہدے کی کسی بنیادی شرط کی خلاف ورزی کرے یا بلاجواز طے شدہ کارروائی سے انکار کرے تو متاثرہ فریق کو قانون کے مطابق معاہدے پر عمل درآمد، حکم امتناعی، ہرجانہ یا دیگر دستیاب قانونی چارہ جوئی کا حق حاصل ہوگا۔

9۔ اقرار اور تصدیق (DECLARATION)
فریقین اقرار کرتے ہیں کہ انہوں نے یہ معاہدہ اپنی آزاد مرضی سے پڑھ و سمجھ کر کیا ہے اور یہ معاہدہ فریقین اور ان کے قانونی ورثاء پر لازم ہوگا۔ یہ معاہدہ مورخہ {{execution_copies_date}} کو دو اصل نقول میں تیار کیا گیا۔

فریق اول / فروخت کنندہ: {{seller_name}} ({{seller_cnic}})       دستخط: __________________ | انگوٹھا: __________________
فریق دوم / خریدار: {{buyer_name}} ({{buyer_cnic}})              دستخط: __________________ | انگوٹھا: __________________

گواہ نمبر 1: {{witness_1_name}} ولد {{witness_1_father}} ({{witness_1_cnic}}) | پتہ: {{witness_1_address}} | دستخط: __________________
گواہ نمبر 2: {{witness_2_name}} ولد {{witness_2_father}} ({{witness_2_cnic}}) | پتہ: {{witness_2_address}} | دستخط: __________________`,
    fields: [
      { id: 'f-hpt1-date', section_id: 'meta', section_title_ur: 'بنیادی معلومات (تاریخ و مقام)', label: 'Agreement Date', label_ur: 'تاریخِ معاہدہ (مورخہ)', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-hpt1-plc', section_id: 'meta', section_title_ur: 'بنیادی معلومات (تاریخ و مقام)', label: 'Execution Place', label_ur: 'بمقام (شہر/تحصیل)', field_type: 'short_text', placeholder_key: 'execution_place', required: true },
      { id: 'f-hpt1-exd', section_id: 'meta', section_title_ur: 'بنیادی معلومات (تاریخ و مقام)', label: 'Execution Date (Two Originals)', label_ur: 'دو اصل نقول کی تاریخِ تکمیل', field_type: 'date', placeholder_key: 'execution_copies_date', required: false, default_value: '__________' },

      { id: 'f-hpt1-sn', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller Name', label_ur: 'نام فروخت کنندہ', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-hpt1-sf', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller Father Name', label_ur: 'ولدیت فروخت کنندہ', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-hpt1-sc', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller CNIC', label_ur: 'شناختی کارڈ نمبر فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-hpt1-scst', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller Qaum / Caste', label_ur: 'قوم فروخت کنندہ', field_type: 'short_text', placeholder_key: 'seller_caste', required: false, default_value: '__________' },
      { id: 'f-hpt1-sa', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller Residence Address', label_ur: 'ساکن (پتہ فروخت کنندہ)', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-hpt1-sth', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller Tehsil', label_ur: 'تحصیل فروخت کنندہ', field_type: 'short_text', placeholder_key: 'seller_tehsil', required: true },
      { id: 'f-hpt1-sdt', section_id: 'seller', section_title_ur: 'فریقِ اوّل (فروخت کنندہ / Seller)', label: 'Seller District', label_ur: 'ضلع فروخت کنندہ', field_type: 'short_text', placeholder_key: 'seller_district', required: true },

      { id: 'f-hpt1-bn', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser Name', label_ur: 'نام خریدار', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-hpt1-bf', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-hpt1-bc', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser CNIC', label_ur: 'شناختی کارڈ نمبر خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-hpt1-bcst', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser Qaum / Caste', label_ur: 'قوم خریدار', field_type: 'short_text', placeholder_key: 'buyer_caste', required: false, default_value: '__________' },
      { id: 'f-hpt1-ba', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser Residence Address', label_ur: 'ساکن (پتہ خریدار)', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-hpt1-bth', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser Tehsil', label_ur: 'تحصیل خریدار', field_type: 'short_text', placeholder_key: 'buyer_tehsil', required: true },
      { id: 'f-hpt1-bdt', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار / Purchaser)', label: 'Purchaser District', label_ur: 'ضلع خریدار', field_type: 'short_text', placeholder_key: 'buyer_district', required: true },

      { id: 'f-hpt1-hn', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'House No.', label_ur: 'مکان نمبر', field_type: 'short_text', placeholder_key: 'house_no', required: true },
      { id: 'f-hpt1-st', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Street / Mohalla', label_ur: 'گلی / محلہ', field_type: 'short_text', placeholder_key: 'street_mohalla', required: true },
      { id: 'f-hpt1-mz', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Mauza / Abadi', label_ur: 'موضع / آبادی', field_type: 'short_text', placeholder_key: 'mauza_abadi', required: true },
      { id: 'f-hpt1-wd', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Ward No.', label_ur: 'وارڈ نمبر', field_type: 'short_text', placeholder_key: 'ward_no', required: false, default_value: '__________' },
      { id: 'f-hpt1-pt1', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'PT-1 No.', label_ur: 'PT-1 نمبر', field_type: 'short_text', placeholder_key: 'pt1_no', required: true },
      { id: 'f-hpt1-tax', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Property Tax No.', label_ur: 'پراپرٹی ٹیکس نمبر', field_type: 'short_text', placeholder_key: 'property_tax_no', required: false, default_value: '__________' },
      { id: 'f-hpt1-ar', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Area', label_ur: 'کل رقبہ', field_type: 'short_text', placeholder_key: 'land_area', required: true },
      { id: 'f-hpt1-dim', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Dimensions (Front x Depth)', label_ur: 'پیمائش (فرنٹ × لمبائی فٹ)', field_type: 'short_text', placeholder_key: 'dimensions', default_value: 'حسبِ موقع پیمائش', required: false },
      { id: 'f-hpt1-con', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Construction Details', label_ur: 'تعمیراتی تفصیل (منزلیں / کمرے)', field_type: 'short_text', placeholder_key: 'construction_details', default_value: 'پختہ مکان بمعہ کمرے، کچن و باتھ روم', required: false },
      { id: 'f-hpt1-mtr', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Utility Meters', label_ur: 'نصب شدہ بجلی، گیس و پانی میٹرز', field_type: 'short_text', placeholder_key: 'utility_meters', default_value: 'بجلی، سوئی گیس و واٹر سپلائی میٹر نصب', required: false },
      { id: 'f-hpt1-pth', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Property Tehsil', label_ur: 'تحصیل (مکان)', field_type: 'short_text', placeholder_key: 'property_tehsil', required: true },
      { id: 'f-hpt1-pdt', section_id: 'property', section_title_ur: 'تفصیلِ مکان، PT-1، پیمائش اور تعمیرات', label: 'Property District', label_ur: 'ضلع (مکان)', field_type: 'short_text', placeholder_key: 'property_district', required: true },

      { id: 'f-hpt1-n', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'North Boundary', label_ur: 'حدِ شمال', field_type: 'short_text', placeholder_key: 'boundary_north', required: true },
      { id: 'f-hpt1-s', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'South Boundary', label_ur: 'حدِ جنوب', field_type: 'short_text', placeholder_key: 'boundary_south', required: true },
      { id: 'f-hpt1-e', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'East Boundary', label_ur: 'حدِ مشرق', field_type: 'short_text', placeholder_key: 'boundary_east', required: true },
      { id: 'f-hpt1-w', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'West Boundary', label_ur: 'حدِ مغرب', field_type: 'short_text', placeholder_key: 'boundary_west', required: true },

      { id: 'f-hpt1-acq', section_id: 'ownership', section_title_ur: 'ثبوتِ ملکیت و سابقہ ریکارڈ', label: 'Acquired Via (Ownership Mode)', label_ur: 'بذریعہ (ثبوت ملکیت)', field_type: 'short_text', placeholder_key: 'acquired_via', required: true },
      { id: 'f-hpt1-preg', section_id: 'ownership', section_title_ur: 'ثبوتِ ملکیت و سابقہ ریکارڈ', label: 'Prior Registry / Document No.', label_ur: 'سابقہ رجسٹری / دستاویز نمبر', field_type: 'short_text', placeholder_key: 'prior_registry_no', required: false, default_value: '__________________' },
      { id: 'f-hpt1-pdat', section_id: 'ownership', section_title_ur: 'ثبوتِ ملکیت و سابقہ ریکارڈ', label: 'Prior Document Date', label_ur: 'سابقہ دستاویز کی تاریخ', field_type: 'short_text', placeholder_key: 'prior_registry_date', required: false, default_value: '__________________' },
      { id: 'f-hpt1-int', section_id: 'ownership', section_title_ur: 'ثبوتِ ملکیت و سابقہ ریکارڈ', label: 'Intiqal No. (if any)', label_ur: 'انتقال نمبر (اگر موجود ہو)', field_type: 'short_text', placeholder_key: 'intiqal_no', required: false, default_value: '__________________' },
      { id: 'f-hpt1-alt', section_id: 'ownership', section_title_ur: 'ثبوتِ ملکیت و سابقہ ریکارڈ', label: 'Allotment / Other Ownership Ref', label_ur: 'الاٹمنٹ / دیگر ملکیتی حوالہ', field_type: 'short_text', placeholder_key: 'allotment_ref', required: false, default_value: '__________________' },

      { id: 'f-hpt1-amt', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Total Sale Price (PKR)', label_ur: 'کل قیمت فروخت (روپے)', field_type: 'amount', placeholder_key: 'sale_amount_pkr', required: true },
      { id: 'f-hpt1-wrd', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Sale Price in Words', label_ur: 'قیمت الفاظ میں', field_type: 'short_text', placeholder_key: 'sale_amount_words', required: true },
      { id: 'f-hpt1-bay', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Bayana / Advance Amount (PKR)', label_ur: 'بیعانہ / پیشگی رقم (روپے)', field_type: 'amount', placeholder_key: 'bayana_amount_pkr', required: true },
      { id: 'f-hpt1-pm', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Payment Method', label_ur: 'طریقہ ادائیگی', field_type: 'short_text', placeholder_key: 'payment_mode', default_value: 'نقد / بینک ٹرانسفر / پے آرڈر', required: true },
      { id: 'f-hpt1-bal', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Remaining Balance Amount (PKR)', label_ur: 'باقی رقم (روپے)', field_type: 'amount', placeholder_key: 'balance_amount_pkr', required: true },
      { id: 'f-hpt1-fdt', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Final Payment Due Date', label_ur: 'مکمل ادائیگی کی آخری تاریخ', field_type: 'date', placeholder_key: 'final_payment_date', required: false, default_value: '__________' },
      { id: 'f-hpt1-posd', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Possession Handover Date', label_ur: 'قبضہ حوالگی تاریخ', field_type: 'date', placeholder_key: 'possession_date', required: false, default_value: '__________' },
      { id: 'f-hpt1-poss', section_id: 'payment', section_title_ur: 'قیمتِ فروخت، بیعانہ و قبضہ حوالگی', label: 'Possession Status', label_ur: 'حالتِ قبضہ (کرے گا / کر چکا ہے)', field_type: 'short_text', placeholder_key: 'possession_status', default_value: 'کرے گا / کر چکا ہے', required: true },

      { id: 'f-hpt1-w1n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '__________________', required: false },
      { id: 'f-hpt1-w1f', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Father Name', label_ur: 'گواہ نمبر 1 ولدیت', field_type: 'short_text', placeholder_key: 'witness_1_father', default_value: '__________________', required: false },
      { id: 'f-hpt1-w1c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '__________________', required: false },
      { id: 'f-hpt1-w1a', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Full Address', label_ur: 'گواہ نمبر 1 مکمل پتہ', field_type: 'short_text', placeholder_key: 'witness_1_address', default_value: '__________________', required: false },
      { id: 'f-hpt1-w2n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '__________________', required: false },
      { id: 'f-hpt1-w2f', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Father Name', label_ur: 'گواہ نمبر 2 ولدیت', field_type: 'short_text', placeholder_key: 'witness_2_father', default_value: '__________________', required: false },
      { id: 'f-hpt1-w2c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '__________________', required: false },
      { id: 'f-hpt1-w2a', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Full Address', label_ur: 'گواہ نمبر 2 مکمل پتہ', field_type: 'short_text', placeholder_key: 'witness_2_address', default_value: '__________________', required: false },
    ],
  },
  {
    id: 'tpl-prop-bayana-cancellation',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-agreements',
    title: 'Bayana / Property Sale Agreement Cancellation & Refund Deed',
    title_ur: 'معاہدہ منسوخی بیعانہ و واپسی پیشگی رقم',
    description: 'Mutual deed cancelling a prior property Bayana / Agreement to Sell, acknowledging structured property identity, return of earnest money, and zero future claims.',
    description_ur: 'سابقہ معاہدہ بیع / بیعانہ جائیداد کو باہمی رضامندی سے منسوخ کرنے اور پیشگی رقم کی واپسی و حساب بے باق کا مستند معاہدہ۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ منسوخی سودا و بیعانہ جائیداد (ابطالِ معاہدہ بیع)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ تحریرِ منسوخی بقائمی ہوش و حواس و باہمی رضامندی تکمیل پاتی ہے:

فریقِ اوّل (مالک / فروخت کنندہ):
جناب / محترمہ {{seller_name}} ولد / زوجہ {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، ساکن {{seller_address}}۔

فریقِ دوم (خریدار):
جناب / محترمہ {{buyer_name}} ولد / زوجہ {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، ساکن {{buyer_address}}۔

تفصیلِ متعلقہ جائیداد و سابقہ معاہدہ:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{plot_house_no}}
• محلِ وقوع (موضع / محلہ / سوسائٹی): {{mauza_society}} | کھیوٹ / خسرہ / PT-1: {{khewat_khasra}} | کل رقبہ: {{land_area}}
• سابقہ اقرار نامہ بیعانہ مورخہ: {{original_bayana_date}} (وصول شدہ بیعانہ رقم: {{bayana_amount_pkr}} روپے)

شرائطِ منسوخی و حساب بے باق:
1۔ یہ کہ فریقین نے بوجہ {{cancellation_reason}} باہمی رضامندی سے مورخہ {{original_bayana_date}} والا اقرار نامہ بیعانہ / معاہدہ بیع آج سے مکمل طور پر منسوخ و کالعدم قرار دے دیا ہے۔
2۔ یہ کہ فریقِ اوّل نے وصول شدہ بیعانہ کی رقم مبلغ {{refunded_amount_pkr}} روپے بذریعہ {{refund_mode}} روبرو گواہان فریقِ دوم کو واپس لوٹا دی ہے، اور فریقِ دوم نے رقم کامل وصول پا کر اصل بیعانہ اسٹامپ پیپر منسوخ کر کے فریقِ اوّل کے حوالے کر دیا ہے۔
3۔ یہ کہ آج کے بعد مذکورہ سودا قطعی طور پر ختم تصور ہوگا، فریقِ اوّل اپنی جائیداد کسی بھی دوسرے شخص کو فروخت یا منتقل کرنے میں مکمل آزاد ہے، اور دونوں فریقین کا ایک دوسرے کے ذمے کسی قسم کا کوئی مالی، عدالتی یا قانونی دعویٰ باقی نہیں رہا۔

دستخط بائع (فریقِ اوّل): ________________________        دستخط خریدار (فریقِ دوم): ________________________
نام: {{seller_name}} ({{seller_cnic}})                   نام: {{buyer_name}} ({{buyer_cnic}})

گواہ شد (1): ________________________                  گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pbc-sn', section_id: 'seller', section_title_ur: 'فریقِ اوّل (مالک / فروخت کنندہ)', label: 'Seller Name', label_ur: 'مالک / بائع کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-pbc-sf', section_id: 'seller', section_title_ur: 'فریقِ اوّل (مالک / فروخت کنندہ)', label: 'Seller Father / Husband', label_ur: 'ولدیت / زوجیت مالک', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-pbc-sc', section_id: 'seller', section_title_ur: 'فریقِ اوّل (مالک / فروخت کنندہ)', label: 'Seller CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-pbc-sa', section_id: 'seller', section_title_ur: 'فریقِ اوّل (مالک / فروخت کنندہ)', label: 'Seller Address', label_ur: 'پتہ مالک', field_type: 'address', placeholder_key: 'seller_address', required: true },

      { id: 'f-pbc-bn', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار)', label: 'Buyer Name', label_ur: 'خریدار کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-pbc-bf', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار)', label: 'Buyer Father / Husband', label_ur: 'ولدیت / زوجیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-pbc-bc', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار)', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-pbc-ba', section_id: 'buyer', section_title_ur: 'فریقِ دوم (خریدار)', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },

      { id: 'f-pbc-pt', section_id: 'property', section_title_ur: 'متعلقہ جائیداد کی تفصیل', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Agricultural Land'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان', 'زرعی اراضی'], default_value: 'رہائشی مکان' },
      { id: 'f-pbc-pno', section_id: 'property', section_title_ur: 'متعلقہ جائیداد کی تفصیل', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'plot_house_no', required: true },
      { id: 'f-pbc-mz', section_id: 'property', section_title_ur: 'متعلقہ جائیداد کی تفصیل', label: 'Mauza / Mohalla / Society', label_ur: 'موضع / محلہ / سوسائٹی', field_type: 'short_text', placeholder_key: 'mauza_society', required: true },
      { id: 'f-pbc-kh', section_id: 'property', section_title_ur: 'متعلقہ جائیداد کی تفصیل', label: 'Khewat / Khasra / PT-1 No.', label_ur: 'کھیوٹ / خسرہ / PT-1 نمبر', field_type: 'short_text', placeholder_key: 'khewat_khasra', default_value: 'حسبِ سابقہ معاہدہ', required: false },
      { id: 'f-pbc-ar', section_id: 'property', section_title_ur: 'متعلقہ جائیداد کی تفصیل', label: 'Total Area', label_ur: 'کل رقبہ', field_type: 'short_text', placeholder_key: 'land_area', required: true },

      { id: 'f-pbc-obd', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'Original Bayana Date', label_ur: 'سابقہ بیعانہ کی تاریخ', field_type: 'date', placeholder_key: 'original_bayana_date', required: true },
      { id: 'f-pbc-bamt', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'Original Bayana Amount (PKR)', label_ur: 'سابقہ بیعانہ رقم (روپے)', field_type: 'amount', placeholder_key: 'bayana_amount_pkr', required: true },
      { id: 'f-pbc-ref', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'Amount Returned (PKR)', label_ur: 'واپس کی گئی رقم (روپے)', field_type: 'amount', placeholder_key: 'refunded_amount_pkr', required: true },
      { id: 'f-pbc-mod', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'Refund Method', label_ur: 'واپسی کا طریقہ', field_type: 'short_text', placeholder_key: 'refund_mode', default_value: 'نقد / چیک روبرو گواہان', required: true },
      { id: 'f-pbc-rsn', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'Reason for Cancellation', label_ur: 'منسوخی کی وجہ', field_type: 'short_text', placeholder_key: 'cancellation_reason', default_value: 'باہمی رضامندی و ذاتی وجوہات', required: true },
      { id: 'f-pbc-city', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pbc-date', section_id: 'refund', section_title_ur: 'سابقہ بیعانہ و واپسی رقم کی تفصیلات', label: 'Cancellation Date', label_ur: 'تاریخِ منسوخی', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-prop-possession-memo',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-possession',
    title: 'Property Possession Handover & Keys Receipt (Qabza Nama)',
    title_ur: 'قبضہ نامہ و حوالگی چابیاں و کاغذاتِ جائیداد',
    description: 'Formal possession delivery memo (Qabza Nama) with complete property schedule, four boundaries, physical handover of house/plot/shop, keys, utility meters, and original papers.',
    description_ur: 'مکان، پلاٹ یا دکان کا عملی قبضہ، چابیاں، اصل کاغذات، میٹر ریڈنگ اور مکمل تفصیلِ جائیداد و حدودِ اربعہ کی مستند سند (قبضہ نامہ)۔',
    language: 'ur',
    version: 2,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

قبضہ نامہ و رسید حوالگیِ جائیداد (POSSESSION HANDOVER MEMO)

آج مورخہ {{date}} کو بمقام {{city}} یہ تحریری قبضہ نامہ فریقینِ ذیل کے مابین بقائمی ہوش و حواس تکمیل پاتا ہے:

حوالہ کنندہ (سابقہ مالک / بائع):
جناب / محترمہ {{deliverer_name}} ولد / زوجہ {{deliverer_father}}، شناختی کارڈ نمبر {{deliverer_cnic}}، موبائل {{deliverer_mobile}}۔

وصول کنندہ (نیا مالک / مشتری):
جناب / محترمہ {{receiver_name}} ولد / زوجہ {{receiver_father}}، شناختی کارڈ نمبر {{receiver_cnic}}، موبائل {{receiver_mobile}}۔

جدولِ تفصیلِ جائیداد و حدودِ اربعہ (بمطابق معاہدہ / بیع نامہ مورخہ {{deed_date}}):
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{plot_house_no}}
• گلی / محلہ / سوسائٹی و پتہ: {{property_location}}
• کھیوٹ / خسرہ / PT-1 حوالہ: {{khewat_khasra_pt1}} | کل رقبہ: {{land_area}} | پیمائش: {{dimensions}}
• تعمیراتی حالت: {{construction_details}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

اقرارِ حوالگی و وصولیِ قبضہ:
1۔ یہ کہ حوالہ کنندہ نے آج مندرجہ بالا جدول کی جائیداد کا مکمل، خالی اور بلا شرکتِ غیرے عملی قبضہ و دخل معہ {{keys_count}} عدد چابیاں فریقِ دوم کے حوالے کر دیا ہے۔
2۔ حوالہ شدہ اصل ملکیتی دستاویزات: {{handed_documents}}۔
3۔ بجلی و سوئی گیس میٹر ریڈنگ بوقتِ قبضہ: {{meter_readings}}۔ تاریخِ قبضہ تک کے تمام سابقہ پراپرٹی ٹیکس، بجلی، گیس اور پانی کے بل حوالہ کنندہ کے ذمے اور آج کے بعد کے تمام بل و واجبات وصول کنندہ کے ذمے ہوں گے۔
4۔ یہ کہ وصول کنندہ نے موقع پر جائیداد، پیمائش، حدودِ اربعہ اور میٹرز کا مکمل معائنہ کر کے مطمئن ہو کر قبضہ وصول کر لیا ہے۔

دستخط حوالہ کنندہ (بائع): ________________________        دستخط وصول کنندہ (مشتری): ________________________
نام: {{deliverer_name}} ({{deliverer_cnic}})              نام: {{receiver_name}} ({{receiver_cnic}})

گواہ شد (1): ________________________                    گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pqm-dn', section_id: 'deliverer', section_title_ur: 'حوالہ کنندہ (قبضہ دینے والا / بائع)', label: 'Deliverer (Seller) Name', label_ur: 'قبضہ دینے والے کا نام', field_type: 'name', placeholder_key: 'deliverer_name', required: true },
      { id: 'f-pqm-df', section_id: 'deliverer', section_title_ur: 'حوالہ کنندہ (قبضہ دینے والا / بائع)', label: 'Deliverer Father / Husband', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'deliverer_father', required: true },
      { id: 'f-pqm-dc', section_id: 'deliverer', section_title_ur: 'حوالہ کنندہ (قبضہ دینے والا / بائع)', label: 'Deliverer CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'deliverer_cnic', required: true },
      { id: 'f-pqm-dm', section_id: 'deliverer', section_title_ur: 'حوالہ کنندہ (قبضہ دینے والا / بائع)', label: 'Deliverer Mobile', label_ur: 'موبائل', field_type: 'mobile', placeholder_key: 'deliverer_mobile', required: true },

      { id: 'f-pqm-rn', section_id: 'receiver', section_title_ur: 'وصول کنندہ (قبضہ لینے والا / مشتری)', label: 'Receiver (Buyer) Name', label_ur: 'قبضہ لینے والے کا نام', field_type: 'name', placeholder_key: 'receiver_name', required: true },
      { id: 'f-pqm-rf', section_id: 'receiver', section_title_ur: 'وصول کنندہ (قبضہ لینے والا / مشتری)', label: 'Receiver Father / Husband', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'receiver_father', required: true },
      { id: 'f-pqm-rc', section_id: 'receiver', section_title_ur: 'وصول کنندہ (قبضہ لینے والا / مشتری)', label: 'Receiver CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'receiver_cnic', required: true },
      { id: 'f-pqm-rm', section_id: 'receiver', section_title_ur: 'وصول کنندہ (قبضہ لینے والا / مشتری)', label: 'Receiver Mobile', label_ur: 'موبائل', field_type: 'mobile', placeholder_key: 'receiver_mobile', required: true },

      { id: 'f-pqm-pt', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Residential Plot', 'Commercial Shop', 'Flat / Apartment', 'Agricultural Land'], options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان', 'فلیٹ / اپارٹمنٹ', 'زرعی اراضی'], default_value: 'رہائشی مکان' },
      { id: 'f-pqm-hno', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'plot_house_no', required: true },
      { id: 'f-pqm-pl', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'Property Location / Address', label_ur: 'محلِ وقوع (گلی، محلہ، موضع، شہر)', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-pqm-kh', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'Khewat / Khasra / PT-1 Ref', label_ur: 'کھیوٹ / خسرہ / PT-1 حوالہ', field_type: 'short_text', placeholder_key: 'khewat_khasra_pt1', required: true },
      { id: 'f-pqm-ar', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'Total Area', label_ur: 'کل رقبہ', field_type: 'short_text', placeholder_key: 'land_area', required: true },
      { id: 'f-pqm-dim', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'Dimensions', label_ur: 'پیمائش (فرنٹ × لمبائی)', field_type: 'short_text', placeholder_key: 'dimensions', default_value: 'حسبِ موقع پیمائش', required: false },
      { id: 'f-pqm-con', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، رقبہ و تعمیرات)', label: 'Construction State', label_ur: 'تعمیراتی حالت (کمرے / منزلیں)', field_type: 'short_text', placeholder_key: 'construction_details', default_value: 'مکمل تیار و خالی حالت میں', required: false },

      { id: 'f-pqm-n', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'North Boundary', label_ur: 'حدِ شمال', field_type: 'short_text', placeholder_key: 'boundary_north', required: true },
      { id: 'f-pqm-s', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'South Boundary', label_ur: 'حدِ جنوب', field_type: 'short_text', placeholder_key: 'boundary_south', required: true },
      { id: 'f-pqm-e', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'East Boundary', label_ur: 'حدِ مشرق', field_type: 'short_text', placeholder_key: 'boundary_east', required: true },
      { id: 'f-pqm-w', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'West Boundary', label_ur: 'حدِ مغرب', field_type: 'short_text', placeholder_key: 'boundary_west', required: true },

      { id: 'f-pqm-dd', section_id: 'handover', section_title_ur: 'حوالگی چابیاں، کاغذات و میٹر ریڈنگ', label: 'Reference Sale Deed Date', label_ur: 'متعلقہ بیع نامہ / معاہدہ کی تاریخ', field_type: 'date', placeholder_key: 'deed_date', required: true },
      { id: 'f-pqm-kc', section_id: 'handover', section_title_ur: 'حوالگی چابیاں، کاغذات و میٹر ریڈنگ', label: 'Keys Count', label_ur: 'چابیوں کی تعداد', field_type: 'short_text', placeholder_key: 'keys_count', default_value: 'مکمل سیٹ (4)', required: true },
      { id: 'f-pqm-hd', section_id: 'handover', section_title_ur: 'حوالگی چابیاں، کاغذات و میٹر ریڈنگ', label: 'Original Documents Handed Over', label_ur: 'حوالے کیے گئے اصل کاغذات', field_type: 'short_text', placeholder_key: 'handed_documents', default_value: 'اصل رجسٹری / فرد / PT-1 / الاٹمنٹ لیٹر و نقشہ', required: true },
      { id: 'f-pqm-mr', section_id: 'handover', section_title_ur: 'حوالگی چابیاں، کاغذات و میٹر ریڈنگ', label: 'Utility Meter Readings', label_ur: 'بجلی و گیس میٹر ریڈنگ', field_type: 'short_text', placeholder_key: 'meter_readings', default_value: 'سابقہ تمام بل ادا شدہ ہیں', required: true },
      { id: 'f-pqm-city', section_id: 'handover', section_title_ur: 'حوالگی چابیاں، کاغذات و میٹر ریڈنگ', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pqm-date', section_id: 'handover', section_title_ur: 'حوالگی چابیاں، کاغذات و میٹر ریڈنگ', label: 'Possession Date', label_ur: 'تاریخِ حوالگی قبضہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },

  // ==========================================================================
  // 3. POWERS OF ATTORNEY (مختار نامہ جات)
  // ==========================================================================
  {
    id: 'tpl-poa-official-utility',
    category_id: 'cat-civic',
    subcategory_id: '',
    title: 'Special Power of Attorney (Bank / Excise Vehicle / NADRA / Utilities)',
    title_ur: 'مختار نامہ خاص برائے بینک، ایکسائز گاڑی ٹرانسفر، نادرا و سرکاری دفاتر',
    description: 'Focused Special Power of Attorney empowering a representative to handle bank cheques/accounts, Excise vehicle transfer/smart card, NADRA, or WAPDA/SNGPL offices.',
    description_ur: 'بینک لین دین، ایکسائز میں گاڑی کی منتقلی/سمارٹ کارڈ، نادرا یا بجلی و گیس دفاتر میں نمائندگی کے لیے مختار نامہ خاص۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

مختار نامہ خاص برائے دفتری، بینک، ایکسائز و سرکاری امور

منکہ {{principal_name}} ولد {{principal_father}}، شناختی کارڈ نمبر {{principal_cnic}}، موبائل {{principal_mobile}}، ساکن {{principal_address}}۔

چونکہ من مقر بوجہ {{reason_for_poa}} متعلقہ سرکاری / نیم سرکاری / بینک دفتر میں بذاتِ خود پیش ہونے یا پیروی کرنے سے قاصر ہے؛

لہٰذا من مقر اپنی آزاد مرضی و کامل ہوش و حواس سے مسمی/مسماۃ {{attorney_name}} ولد {{attorney_father}}، شناختی کارڈ نمبر {{attorney_cnic}}، موبائل {{attorney_mobile}}، ساکن {{attorney_address}} (رشتہ: {{relationship}}) کو اپنا مختارِ خاص مقرر کر کے حسبِ ذیل مخصوص اختیارات تفویض کرتا/کرتی ہوں:

متعلقہ محکمہ / موضوعِ اختیار: {{target_department}}
مخصوص اثاثہ / گاڑی / اکاؤنٹ / میٹر تفصیل: {{subject_reference}}

مختارِ خاص کے اختیارات:
1۔ مذکورہ بالا محکمہ / دفتر ({{target_department}}) میں من مقر کی جانب سے درخواستیں دینا، دستاویزات جمع کرانا، بائیو میٹرک/تصدیق کے قانونی مراحل مکمل کرنا اور بیانات قلمبند کرانا۔
2۔ اصل سمارٹ کارڈ، رجسٹریشن فائل، چیک بک، میٹر ڈیمانڈ نوٹس، NOC یا سرٹیفکیٹ دفتر سے وصول کرنا اور بوقتِ ضرورت رسید پر دستخط کرنا۔
3۔ متعلقہ فیسیں، ٹیکس یا واجبات جمع کرانا اور درستگیِ ریکارڈ کی کارروائی مکمل کروانا۔
4۔ یہ کہ مختارِ خاص کے مذکورہ دائرہ اختیار میں کیے گئے تمام قانونی اقدامات من مقر کے اپنے کیے ہوئے تصور ہوں گے، تاہم مختارِ خاص کسی غیر متعلقہ امر یا جائیدادِ دیگر میں مداخلت کا مجاز نہ ہوگا۔

المقر (موکل): {{principal_name}} ({{principal_cnic}})        دستخط / انگوٹھا: ________________________
قبولیتِ مختارِ خاص: {{attorney_name}} ({{attorney_cnic}})     دستخط: ________________________
تاریخ: {{date}} | مقام: {{city}}

گواہ شد (1): ________________________                      گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pou-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pou-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-pou-pn', label: 'Principal Name', label_ur: 'موکل (اختیار دینے والے) کا نام', field_type: 'name', placeholder_key: 'principal_name', required: true },
      { id: 'f-pou-pf', label: 'Principal Father Name', label_ur: 'ولدیت موکل', field_type: 'father_name', placeholder_key: 'principal_father', required: true },
      { id: 'f-pou-pc', label: 'Principal CNIC', label_ur: 'شناختی کارڈ موکل', field_type: 'cnic', placeholder_key: 'principal_cnic', required: true },
      { id: 'f-pou-pm', label: 'Principal Mobile', label_ur: 'موبائل موکل', field_type: 'mobile', placeholder_key: 'principal_mobile', required: true },
      { id: 'f-pou-pa', label: 'Principal Address', label_ur: 'پتہ موکل', field_type: 'address', placeholder_key: 'principal_address', required: true },
      { id: 'f-pou-rsn', label: 'Reason for Appointing Attorney', label_ur: 'مختار مقرر کرنے کی وجہ', field_type: 'short_text', placeholder_key: 'reason_for_poa', default_value: 'بیرونِ شہر / ملک مصروفیت یا علالت', required: true },
      { id: 'f-pou-an', label: 'Special Attorney Name', label_ur: 'مختارِ خاص کا نام', field_type: 'name', placeholder_key: 'attorney_name', required: true },
      { id: 'f-pou-af', label: 'Attorney Father Name', label_ur: 'ولدیت مختار خاص', field_type: 'father_name', placeholder_key: 'attorney_father', required: true },
      { id: 'f-pou-ac', label: 'Attorney CNIC', label_ur: 'شناختی کارڈ مختار خاص', field_type: 'cnic', placeholder_key: 'attorney_cnic', required: true },
      { id: 'f-pou-am', label: 'Attorney Mobile', label_ur: 'موبائل مختار خاص', field_type: 'mobile', placeholder_key: 'attorney_mobile', required: true },
      { id: 'f-pou-aa', label: 'Attorney Address', label_ur: 'پتہ مختار خاص', field_type: 'address', placeholder_key: 'attorney_address', required: true },
      { id: 'f-pou-rel', label: 'Relationship', label_ur: 'رشتہ', field_type: 'short_text', placeholder_key: 'relationship', default_value: 'بھائی / بیٹا / نمائندہ', required: true },
      { id: 'f-pou-dep', label: 'Target Office / Department', label_ur: 'متعلقہ محکمہ / دفتر (ایکسائز / بینک / واپڈا / نادرا)', field_type: 'short_text', placeholder_key: 'target_department', required: true },
      { id: 'f-pou-ref', label: 'Vehicle / Account / Meter Reference', label_ur: 'گاڑی نمبر / اکاؤنٹ / میٹر نمبر و تفصیل', field_type: 'long_text', placeholder_key: 'subject_reference', required: true },
    ],
  },

  // ==========================================================================
  // 4. VEHICLES, SOLAR & INSTALLMENTS (گاڑیاں، سولر و اقساط)
  // ==========================================================================
  {
    id: 'tpl-veh-biometric-undertaking',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-vehicles',
    title: 'Vehicle Biometric Transfer & Open-Letter Protection Undertaking',
    title_ur: 'گاڑی بائیو میٹرک منتقلی و اوپن لیٹر تحفظ اقرار نامہ',
    description: 'Seller/buyer undertaking guaranteeing biometric verification upon Excise transfer, smart card delivery, and zero unauthorized open-letter misuse.',
    description_ur: 'گاڑی یا موٹر سائیکل کے خریدار و فروخت کنندہ کے مابین بائیو میٹرک تصدیق کی فراہمی، اوپن لیٹر کی ممانعت اور مقررہ ایام میں نام منتقلی کی ضمانت۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ بائیو میٹرک منتقلی گاڑی و تحفظِ اوپن لیٹر

تاریخ: {{date}} | شہر: {{city}}

فریقِ اوّل (رجسٹرڈ مالک / فروخت کنندہ): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، موبائل {{seller_mobile}}۔
فریقِ دوم (خریدار / قابض): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، موبائل {{buyer_mobile}}، پتہ {{buyer_address}}۔

تفصیلِ گاڑی:
رجسٹریشن نمبر: {{reg_number}} · ماڈل: {{make_model}} · چیسز نمبر: {{chassis_number}} · انجن نمبر: {{engine_number}}۔

اقرار و ذمہ داریاں:
1۔ یہ کہ فریقِ دوم نے مذکورہ گاڑی بصورتِ مکمل ادائیگی فریقِ اوّل سے خریدی ہے اور آج مورخہ {{date}} کو گاڑی بمعہ اصل اسمارٹ کارڈ و فائل وصول کر لی ہے۔
2۔ یہ کہ فریقِ دوم اقرار کرتا ہے کہ وہ مذکورہ گاڑی کو ہرگز "اوپن لیٹر" پر آگے نہیں چلائے گا بلکہ اندریں میعاد {{transfer_days}} یوم ایکسائز اینڈ ٹیکسیشن آفس سے اپنے نام پر ٹرانسفر کروا لے گا۔
3۔ یہ کہ فریقِ اوّل پابند ہوگا کہ خریدار کے اطلاع دینے پر کسی بھی جائز کاروباری دن ای-سہولت / نادرا یا ایکسائز کاؤنٹر پر بائیو میٹرک تصدیق فراہم کرے گا۔
4۔ یہ کہ حوالگی کے وقت سے قبل کے چالان مالک کے ذمہ اور اس کے بعد تمام سیف سٹی چالان، ٹوکن ٹیکس اور قانونی ذمہ داری خریدار پر عائد ہوگی۔

دستخط فریقِ اوّل (مالک): ___________________      دستخط فریقِ دوم (خریدار): ___________________
گواہ شد (1): ________________________            گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-vbu-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-vbu-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-vbu-sn', label: 'Registered Owner Name', label_ur: 'رجسٹرڈ مالک کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-vbu-sf', label: 'Owner Father Name', label_ur: 'ولدیت مالک', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-vbu-sc', label: 'Owner CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-vbu-sm', label: 'Owner Mobile', label_ur: 'موبائل مالک', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-vbu-bn', label: 'Buyer Name', label_ur: 'خریدار کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-vbu-bf', label: 'Buyer Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-vbu-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-vbu-bm', label: 'Buyer Mobile', label_ur: 'موبائل خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-vbu-ba', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-vbu-reg', label: 'Registration No.', label_ur: 'رجسٹریشن نمبر', field_type: 'short_text', placeholder_key: 'reg_number', required: true },
      { id: 'f-vbu-mm', label: 'Make & Model Year', label_ur: 'ماڈل و کمپنی', field_type: 'short_text', placeholder_key: 'make_model', required: true },
      { id: 'f-vbu-ch', label: 'Chassis Number', label_ur: 'چیسز نمبر', field_type: 'short_text', placeholder_key: 'chassis_number', required: true },
      { id: 'f-vbu-en', label: 'Engine Number', label_ur: 'انجن نمبر', field_type: 'short_text', placeholder_key: 'engine_number', required: true },
      { id: 'f-vbu-td', label: 'Transfer Window (Days)', label_ur: 'نام منتقلی کی مدت (ایام)', field_type: 'short_text', placeholder_key: 'transfer_days', default_value: '15', required: true },
    ],
  },
  {
    id: 'tpl-machinery-supply',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-installments',
    title: 'Commercial Machinery / Tractor / Equipment Supply & Installment Agreement',
    title_ur: 'تجارتی مشینری، ٹریکٹر و آلات خرید و فروخت / اقساط معاہدہ',
    description: 'Equipment/tractor/machinery sale or installment agreement covering serial/chassis numbers, warranty, delivery, and seasonal/monthly payments.',
    description_ur: 'زرعی ٹریکٹر، جنریٹر، فیکٹری مشینری یا کمرشل آلات کی نقد یا اقساط پر خرید و فروخت، وارنٹی اور اقساط ادائیگی کا مکمل معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ خرید و فروخت تجارتی مشینری / ٹریکٹر / آلات

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ معاہدہ طے پایا:

فروخت کنندہ (سپلائر / ڈیلر): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ {{seller_cnic}}، موبائل {{seller_mobile}}، کاروباری پتہ {{seller_address}}۔
خریدار: {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ {{buyer_cnic}}، موبائل {{buyer_mobile}}، پتہ {{buyer_address}}۔

تفصیلِ مشینری / آلات:
قسم و نام: {{equipment_name}} · ماڈل / ہارس پاور: {{equipment_model}} · سیریل / انجن نمبر: {{serial_no}}۔

شرائطِ سودا و ادائیگی:
1۔ کل طے شدہ قیمت: مبلغ {{total_price_pkr}} روپے، جس میں سے آج پیشگی مبلغ {{advance_paid_pkr}} روپے وصول ہو گئے ہیں اور بقیہ رقم مبلغ {{balance_pkr}} روپے ہے۔
2۔ بقیہ ادائیگی کا شیڈول: {{installment_schedule}}۔
3۔ وارنٹی و معائنہ: خریدار نے مشینری کو موقع پر چلا کر اور چیک کر کے بحالتِ درست وصول کر لیا ہے؛ کمپنی/ڈیلر وارنٹی شرائط: {{warranty_terms}}۔
4۔ تمام اقساط کی مکمل ادائیگی تک مشینری/ٹریکٹر کے اصل کاغذات سپلائر کے پاس بطور امانت رہیں گے۔ نادہندگی کی صورت میں سپلائر قانونی وصولی یا قبضہ واپسی کا حق رکھتا ہے۔

دستخط فروخت کنندہ: ___________________      دستخط خریدار: ___________________
گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-ms-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ms-date', label: 'Agreement Date', label_ur: 'تاریخِ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-ms-sn', label: 'Supplier / Dealer Name', label_ur: 'فروخت کنندہ / ڈیلر کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-ms-sf', label: 'Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-ms-sc', label: 'Supplier CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-ms-sm', label: 'Supplier Mobile', label_ur: 'موبائل', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-ms-sa', label: 'Business Address', label_ur: 'کاروباری پتہ', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-ms-bn', label: 'Buyer Name', label_ur: 'خریدار کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-ms-bf', label: 'Buyer Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-ms-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-ms-bm', label: 'Buyer Mobile', label_ur: 'موبائل خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-ms-ba', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-ms-eqn', label: 'Machinery / Tractor Name', label_ur: 'مشینری / ٹریکٹر کا نام', field_type: 'short_text', placeholder_key: 'equipment_name', required: true },
      { id: 'f-ms-mod', label: 'Model / Capacity', label_ur: 'ماڈل و صلاحیت', field_type: 'short_text', placeholder_key: 'equipment_model', required: true },
      { id: 'f-ms-ser', label: 'Serial / Chassis / Engine No.', label_ur: 'سیریل / انجن نمبر', field_type: 'short_text', placeholder_key: 'serial_no', required: true },
      { id: 'f-ms-tot', label: 'Total Price (PKR)', label_ur: 'کل قیمت (روپے)', field_type: 'amount', placeholder_key: 'total_price_pkr', required: true },
      { id: 'f-ms-adv', label: 'Advance Paid (PKR)', label_ur: 'پیشگی ادائیگی (روپے)', field_type: 'amount', placeholder_key: 'advance_paid_pkr', required: true },
      { id: 'f-ms-bal', label: 'Balance Amount (PKR)', label_ur: 'بقیہ رقم (روپے)', field_type: 'amount', placeholder_key: 'balance_pkr', required: true },
      { id: 'f-ms-sch', label: 'Installment / Seasonal Schedule', label_ur: 'اقساط یا ششماہی ادائیگی شیڈول', field_type: 'long_text', placeholder_key: 'installment_schedule', required: true },
      { id: 'f-ms-war', label: 'Warranty / Service Terms', label_ur: 'وارنٹی کی شرائط', field_type: 'short_text', placeholder_key: 'warranty_terms', default_value: 'کمپنی کی معیاری 1 سالہ سروس وارنٹی', required: true },
    ],
  },

  // ==========================================================================
  // 5. TENANCY & COMMERCIAL LEASES (کرایہ داری و تھانہ اندراج)
  // ==========================================================================
  {
    id: 'tpl-ten-police-form',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-evict',
    title: 'Tenant Police Registration & Verification Form (Kiraayadar Form)',
    title_ur: 'کرایہ دار اندراجِ تھانہ فارم و تصدیق نامہ (معلومات برائے پولیس)',
    description: 'Mandatory tenant & landlord information sheet for local Police Station / Khidmat Markaz registration under Punjab/ICT/Provincial Tenancy Laws.',
    description_ur: 'پنجاب و دیگر صوبوں کے کرایہ داری قانون کے تحت متعلقہ تھانہ یا پولیس خدمت مرکز میں کرایہ دار کے اندراج کا مکمل فارم۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `معلومات برائے اندراجِ کرایہ دار (متعلقہ پولیس اسٹیشن / خدمت مرکز)
(زیرِ دفعات صوبائی کرایہ داری / معلوماتِ عارضی رہائشی ایکٹ)

بخدمت: جناب ایس ایچ او (SHO) صاحب، پولیس اسٹیشن {{police_station}}، ضلع {{district}}

1۔ کرایہ پر دی گئی جائیداد کی تفصیل:
مکمل پتہ: {{property_address}} | نوعیت: {{premises_type}} | ماہانہ کرایہ: {{monthly_rent_pkr}} روپے | آغازِ کرایہ داری: {{start_date}}

2۔ مالکِ مکان / دکان کے کوائف:
نام: {{landlord_name}} ولد {{landlord_father}}
شناختی کارڈ نمبر: {{landlord_cnic}} | موبائل: {{landlord_mobile}} | پتہ: {{landlord_address}}

3۔ کرایہ دار کے کوائف:
نام: {{tenant_name}} ولد {{tenant_father}}
شناختی کارڈ نمبر: {{tenant_cnic}} | موبائل: {{tenant_mobile}}
مستقل آبائی پتہ: {{tenant_permanent_address}} | پیشہ / ملازمت: {{tenant_occupation}}

4۔ ساتھ رہائش پذیر افراد / ملازمین کی تفصیل:
{{occupants_details}}

تصدیق:
ہم مالک و کرایہ دار تصدیق کرتے ہیں کہ مندرجہ بالا تمام کوائف بالکل درست ہیں اور شناختی کارڈ و کرایہ نامے کی نقول منسلک ہیں۔

دستخط مالک مکان: ________________________          دستخط کرایہ دار: ________________________
تاریخ: {{date}}`,
    fields: [
      { id: 'f-tpf-ps', label: 'Concerned Police Station', label_ur: 'متعلقہ تھانہ (Police Station)', field_type: 'short_text', placeholder_key: 'police_station', required: true },
      { id: 'f-tpf-dt', label: 'District', label_ur: 'ضلع', field_type: 'short_text', placeholder_key: 'district', required: true },
      { id: 'f-tpf-pa', label: 'Rented Property Address', label_ur: 'کرایہ پر دیے گئے مکان / دکان کا پتہ', field_type: 'address', placeholder_key: 'property_address', required: true },
      { id: 'f-tpf-pt', label: 'Premises Type', label_ur: 'نوعیت (مکان / فلیٹ / دکان / ہاسٹل)', field_type: 'short_text', placeholder_key: 'premises_type', default_value: 'رہائشی مکان', required: true },
      { id: 'f-tpf-rnt', label: 'Monthly Rent (PKR)', label_ur: 'ماہانہ کرایہ (روپے)', field_type: 'amount', placeholder_key: 'monthly_rent_pkr', required: true },
      { id: 'f-tpf-sdt', label: 'Tenancy Start Date', label_ur: 'کرایہ داری شروع ہونے کی تاریخ', field_type: 'date', placeholder_key: 'start_date', required: true },
      { id: 'f-tpf-ln', label: 'Landlord Name', label_ur: 'مالکِ مکان کا نام', field_type: 'name', placeholder_key: 'landlord_name', required: true },
      { id: 'f-tpf-lf', label: 'Landlord Father Name', label_ur: 'ولدیت مالک', field_type: 'father_name', placeholder_key: 'landlord_father', required: true },
      { id: 'f-tpf-lc', label: 'Landlord CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'landlord_cnic', required: true },
      { id: 'f-tpf-lm', label: 'Landlord Mobile', label_ur: 'موبائل مالک', field_type: 'mobile', placeholder_key: 'landlord_mobile', required: true },
      { id: 'f-tpf-la', label: 'Landlord Residential Address', label_ur: 'پتہ مالک', field_type: 'address', placeholder_key: 'landlord_address', required: true },
      { id: 'f-tpf-tn', label: 'Tenant Name', label_ur: 'کرایہ دار کا نام', field_type: 'name', placeholder_key: 'tenant_name', required: true },
      { id: 'f-tpf-tf', label: 'Tenant Father Name', label_ur: 'ولدیت کرایہ دار', field_type: 'father_name', placeholder_key: 'tenant_father', required: true },
      { id: 'f-tpf-tc', label: 'Tenant CNIC', label_ur: 'شناختی کارڈ کرایہ دار', field_type: 'cnic', placeholder_key: 'tenant_cnic', required: true },
      { id: 'f-tpf-tm', label: 'Tenant Mobile', label_ur: 'موبائل کرایہ دار', field_type: 'mobile', placeholder_key: 'tenant_mobile', required: true },
      { id: 'f-tpf-tpa', label: 'Tenant Permanent Home Address', label_ur: 'کرایہ دار کا مستقل آبائی پتہ', field_type: 'address', placeholder_key: 'tenant_permanent_address', required: true },
      { id: 'f-tpf-occ', label: 'Tenant Occupation / Workplace', label_ur: 'پیشہ / کام کی جگہ', field_type: 'short_text', placeholder_key: 'tenant_occupation', required: true },
      { id: 'f-tpf-fam', label: 'Co-Occupants / Family / Staff Details', label_ur: 'ساتھ رہائش پذیر افراد (نام و شناختی کارڈ)', field_type: 'long_text', placeholder_key: 'occupants_details', default_value: 'اہلِ خانہ / بیوی اور بچے', required: true },
      { id: 'f-tpf-date', label: 'Submission Date', label_ur: 'تاریخِ اندراج', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },

  // ==========================================================================
  // 6. CONSTRUCTION, AGRI LAND & MORTGAGE (تعمیرات، زرعی اراضی و رہن)
  // ==========================================================================
  {
    id: 'tpl-land-fakkul-rahn',
    category_id: 'cat-land-construction',
    subcategory_id: 'sub-land-mortgage',
    title: 'Redemption of Mortgage & Collateral Release Deed (Fakk-ul-Rahn)',
    title_ur: 'فک الرہن / واپسی گروی جائیداد و اصل کاغذات',
    description: 'Formal mortgage discharge & redemption receipt (Fakk-ul-Rahn) confirming full repayment of loan and release of property/title deeds.',
    description_ur: 'قرض کی مکمل ادائیگی کے بعد گروی رکھی گئی جائیداد یا اصل رجسٹری/پاس بک کو رہن سے آزاد کرنے کا باضابطہ معاہدہ فک الرہن۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ فک الرہن / واپسی گروی جائیداد و کاغذات (REDEMPTION OF MORTGAGE)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ فک الرہن تحریر پاتا ہے:

مرتہن (قرض دینے والا / گروی رکھنے والا): {{mortgagee_name}} ولد {{mortgagee_father}}، شناختی کارڈ نمبر {{mortgagee_cnic}}، ساکن {{mortgagee_address}}۔
راہن (مالکِ جائیداد / مقروض): {{mortgagor_name}} ولد {{mortgagor_father}}، شناختی کارڈ نمبر {{mortgagor_cnic}}، ساکن {{mortgagor_address}}۔

سابقہ رہن نامہ و جائیداد کی تفصیل:
مرہونہ جائیداد / اراضی: {{property_details}}، واقع {{property_location}} (سابقہ رہن نامہ مورخہ {{original_mortgage_date}}، مبلغِ رہن: {{loan_amount_pkr}} روپے)۔

اقرارِ فک الرہن:
1۔ یہ کہ راہن نے سابقہ رہن نامہ کی مکمل زرِ رہن مبلغ {{loan_amount_pkr}} روپے آج مورخہ {{date}} کو ({{payment_mode}}) مرتہن کو مکمل طور پر واپس ادا کر دی ہے۔
2۔ یہ کہ مرتہن نے رقم وصول پا کر مذکورہ بالا جائیداد کو رہن کے بار سے مکمل طور پر آزاد (فک الرہن) کر دیا ہے، اور تمام سابقہ اصل کاغذات ({{returned_documents}}) و قبضہ راہن کے حوالے کر دیا ہے۔
3۔ یہ کہ متعلقہ سب رجسٹرار / محکمہ مال / بینک ریکارڈ سے رہن کا اندراج ختم کروانے پر مرتہن کو کوئی عذر نہ ہوگا اور حساب مکمل طور پر بے باق ہو گیا ہے۔

دستخط مرتہن (قرض خواہ): ___________________        دستخط راہن (مالک): ___________________
نام: {{mortgagee_name}}                               نام: {{mortgagor_name}}

گواہ شد (1): ________________________                گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-lfr-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-lfr-date', label: 'Redemption Date', label_ur: 'تاریخِ فک الرہن', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-lfr-en', label: 'Mortgagee (Lender) Name', label_ur: 'مرتہن (قرض خواہ) کا نام', field_type: 'name', placeholder_key: 'mortgagee_name', required: true },
      { id: 'f-lfr-ef', label: 'Mortgagee Father Name', label_ur: 'ولدیت مرتہن', field_type: 'father_name', placeholder_key: 'mortgagee_father', required: true },
      { id: 'f-lfr-ec', label: 'Mortgagee CNIC', label_ur: 'شناختی کارڈ مرتہن', field_type: 'cnic', placeholder_key: 'mortgagee_cnic', required: true },
      { id: 'f-lfr-ea', label: 'Mortgagee Address', label_ur: 'پتہ مرتہن', field_type: 'address', placeholder_key: 'mortgagee_address', required: true },
      { id: 'f-lfr-rn', label: 'Mortgagor (Owner) Name', label_ur: 'راہن (مالکِ جائیداد) کا نام', field_type: 'name', placeholder_key: 'mortgagor_name', required: true },
      { id: 'f-lfr-rf', label: 'Mortgagor Father Name', label_ur: 'ولدیت راہن', field_type: 'father_name', placeholder_key: 'mortgagor_father', required: true },
      { id: 'f-lfr-rc', label: 'Mortgagor CNIC', label_ur: 'شناختی کارڈ راہن', field_type: 'cnic', placeholder_key: 'mortgagor_cnic', required: true },
      { id: 'f-lfr-ra', label: 'Mortgagor Address', label_ur: 'پتہ راہن', field_type: 'address', placeholder_key: 'mortgagor_address', required: true },
      { id: 'f-lfr-pd', label: 'Property Details', label_ur: 'جائیداد کی تفصیل', field_type: 'long_text', placeholder_key: 'property_details', required: true },
      { id: 'f-lfr-pl', label: 'Location', label_ur: 'محل وقوع', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-lfr-omd', label: 'Original Mortgage Date', label_ur: 'سابقہ رہن نامہ کی تاریخ', field_type: 'date', placeholder_key: 'original_mortgage_date', required: true },
      { id: 'f-lfr-amt', label: 'Loan Amount Repaid (PKR)', label_ur: 'واپس شدہ زرِ رہن (روپے)', field_type: 'amount', placeholder_key: 'loan_amount_pkr', required: true },
      { id: 'f-lfr-pm', label: 'Repayment Method', label_ur: 'ادائیگی کا طریقہ', field_type: 'short_text', placeholder_key: 'payment_mode', default_value: 'نقد / بینک ٹرانسفر', required: true },
      { id: 'f-lfr-docs', label: 'Returned Original Documents', label_ur: 'واپس کیے گئے اصل کاغذات', field_type: 'short_text', placeholder_key: 'returned_documents', default_value: 'اصل رجسٹری / فرد / اسٹامپ رہن نامہ', required: true },
    ],
  },
  {
    id: 'tpl-land-shared-easement',
    category_id: 'cat-land-construction',
    subcategory_id: 'sub-land-agri',
    title: 'Shared Passage, Boundary Wall & Tube-Well Irrigation Agreement',
    title_ur: 'مشترکہ راستہ، حدِ دیوار و ٹیوب ویل آبپاشی معاہدہ',
    description: 'Bilateral agreement between adjoining land or house owners establishing shared pathway width, common boundary wall rights, or shared tubewell water turns.',
    description_ur: 'متصل پلاٹوں یا زرعی اراضی کے مالکان کے مابین مشترکہ گزرگاہ (راستہ)، مشترکہ دیوار یا ٹیوب ویل و آبپاشی کے حصص کا معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ مشترکہ راستہ / حدِ دیوار / آبپاشی (EASEMENT AGREEMENT)

آج مورخہ {{date}} کو بمقام {{tehsil_district}} فریقینِ ذیل کے مابین یہ باہمی معاہدہ طے پایا:

فریقِ اوّل: {{party1_name}} ولد {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، ساکن {{party1_address}}۔
فریقِ دوم: {{party2_name}} ولد {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، ساکن {{party2_address}}۔

متعلقہ رقبہ / مکانات و موضع:
موضع / محلہ: {{mauza_location}} | متصل جائیدادیں / خسرہ جات: {{adjoining_properties}}۔

طے شدہ شرائط:
1۔ نوعیتِ مشترکہ حق: {{easement_type}} (پیمائش / تفصیل: {{easement_dimensions}})۔
2۔ استعمال و رکاوٹ کی ممانعت: دونوں فریقین و ان کے ورثاء کو مذکورہ مشترکہ راستے / دیوار / ٹیوب ویل کو بلا روک ٹوک استعمال کرنے کا مستقل حق حاصل ہوگا اور کوئی فریق دیوار کھڑی کر کے یا ملبہ ڈال کر راستہ بند نہیں کرے گا۔
3۔ اخراجات و مرمت: مشترکہ راستے، دیوار یا ٹیوب ویل کے بجلی/مرمت کے اخراجات فریقین باہم {{cost_sharing_ratio}} کے تناسب سے ادا کریں گے۔
4۔ پابندیِ ورثاء: یہ معاہدہ دونوں فریقین کے ساتھ ان کے قانونی ورثاء اور آئندہ خریداروں پر بھی لازم و نافذ رہے گا۔

دستخط فریقِ اوّل: ___________________        دستخط فریقِ دوم: ___________________
گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-lse-td', label: 'Tehsil & District', label_ur: 'تحصیل و ضلع', field_type: 'short_text', placeholder_key: 'tehsil_district', required: true },
      { id: 'f-lse-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-lse-p1n', label: 'Party 1 Name', label_ur: 'فریقِ اوّل کا نام', field_type: 'name', placeholder_key: 'party1_name', required: true },
      { id: 'f-lse-p1f', label: 'Party 1 Father Name', label_ur: 'ولدیت فریقِ اوّل', field_type: 'father_name', placeholder_key: 'party1_father', required: true },
      { id: 'f-lse-p1c', label: 'Party 1 CNIC', label_ur: 'شناختی کارڈ فریقِ اوّل', field_type: 'cnic', placeholder_key: 'party1_cnic', required: true },
      { id: 'f-lse-p1a', label: 'Party 1 Address', label_ur: 'پتہ فریقِ اوّل', field_type: 'address', placeholder_key: 'party1_address', required: true },
      { id: 'f-lse-p2n', label: 'Party 2 Name', label_ur: 'فریقِ دوم کا نام', field_type: 'name', placeholder_key: 'party2_name', required: true },
      { id: 'f-lse-p2f', label: 'Party 2 Father Name', label_ur: 'ولدیت فریقِ دوم', field_type: 'father_name', placeholder_key: 'party2_father', required: true },
      { id: 'f-lse-p2c', label: 'Party 2 CNIC', label_ur: 'شناختی کارڈ فریقِ دوم', field_type: 'cnic', placeholder_key: 'party2_cnic', required: true },
      { id: 'f-lse-p2a', label: 'Party 2 Address', label_ur: 'پتہ فریقِ دوم', field_type: 'address', placeholder_key: 'party2_address', required: true },
      { id: 'f-lse-mz', label: 'Mauza / Mohallah', label_ur: 'موضع / محلہ', field_type: 'short_text', placeholder_key: 'mauza_location', required: true },
      { id: 'f-lse-adj', label: 'Adjoining Properties / Khasras', label_ur: 'متصل جائیدادوں یا خسرہ جات کی تفصیل', field_type: 'short_text', placeholder_key: 'adjoining_properties', required: true },
      { id: 'f-lse-typ', label: 'Shared Right Type', label_ur: 'مشترکہ حق کی نوعیت (راستہ / دیوار / ٹیوب ویل)', field_type: 'short_text', placeholder_key: 'easement_type', required: true },
      { id: 'f-lse-dim', label: 'Width / Length / Schedule Details', label_ur: 'راستے کی چوڑائی / پانی کی باری یا دیوار کی تفصیل', field_type: 'long_text', placeholder_key: 'easement_dimensions', required: true },
      { id: 'f-lse-cst', label: 'Maintenance Cost Sharing Ratio', label_ur: 'مرمت و اخراجات کا تناسب', field_type: 'short_text', placeholder_key: 'cost_sharing_ratio', default_value: 'نصف نصف (50% - 50%)', required: true },
    ],
  },

  // ==========================================================================
  // 7. BUSINESS, PARTNERSHIP & EMPLOYMENT (کاروبار و شراکت)
  // ==========================================================================
  {
    id: 'tpl-con-partnership-dissolution',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Dissolution of Partnership & Final Accounts Settlement Deed',
    title_ur: 'فسخِ شراکت داری و حتمی تصفیہ حسابات معاہدہ',
    description: 'Formal partnership dissolution deed winding up business affairs, dividing stock/assets, settling liabilities, and releasing outgoing partner.',
    description_ur: 'کاروباری شراکت ختم کرنے، اسٹاک و سرمایہ تقسیم کرنے، قرضہ جات چکانے اور فریقین کے درمیان حساب بے باق کرنے کا معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ فسخِ شراکت داری و حتمی تصفیہ حسابات (DISSOLUTION DEED)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ معاہدہ فسخِ شراکت طے پایا:

شریکِ اوّل (جاری رکھنے والا / قابضِ کاروبار): {{continuing_partner}} ولد {{continuing_father}}، شناختی کارڈ نمبر {{continuing_cnic}}۔
شریکِ دوم (الگ ہونے والا شریک): {{outgoing_partner}} ولد {{outgoing_father}}، شناختی کارڈ نمبر {{outgoing_cnic}}۔

فرم / کاروبار کا نام: "{{firm_name}}" واقع {{firm_address}} (سابقہ شراکت نامہ مورخہ {{original_deed_date}})۔

شرائطِ فسخ و تصفیہ:
1۔ یہ کہ فریقین نے باہمی رضامندی سے مورخہ {{date}} سے مذکورہ کاروباری شراکت داری ختم (Dissolve) کر دی ہے۔
2۔ حتمی تصفیہ حسابات کے مطابق الگ ہونے والے شریک {{outgoing_partner}} کے کل سرمایہ و منافع کی مد میں مبلغ {{final_settlement_pkr}} روپے طے پائے ہیں، جو {{payment_terms}} ادا کیے جا چکے / ادا ہوں گے۔
3۔ کاروبار کے تمام موجودہ اثاثہ جات، اسٹاک، دکان کا قبضہ اور سابقہ یا آئندہ تجارتی ذمہ داریاں ({{liabilities_clause}}) شریکِ اوّل {{continuing_partner}} کے سپرد ہوں گی۔
4۔ اس معاہدہ کی تکمیل کے بعد فریقین کا ایک دوسرے کے ذمہ سابقہ شراکت کا کوئی دعویٰ یا مطالبہ باقی نہیں رہا۔

دستخط شریکِ اوّل: ___________________        دستخط شریکِ دوم: ___________________
گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-cpd-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-cpd-date', label: 'Dissolution Date', label_ur: 'تاریخِ فسخِ شراکت', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-cpd-p1n', label: 'Continuing Partner Name', label_ur: 'کاروبار جاری رکھنے والے شریک کا نام', field_type: 'name', placeholder_key: 'continuing_partner', required: true },
      { id: 'f-cpd-p1f', label: 'Continuing Partner Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'continuing_father', required: true },
      { id: 'f-cpd-p1c', label: 'Continuing Partner CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'continuing_cnic', required: true },
      { id: 'f-cpd-p2n', label: 'Outgoing Partner Name', label_ur: 'الگ ہونے والے شریک کا نام', field_type: 'name', placeholder_key: 'outgoing_partner', required: true },
      { id: 'f-cpd-p2f', label: 'Outgoing Partner Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'outgoing_father', required: true },
      { id: 'f-cpd-p2c', label: 'Outgoing Partner CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'outgoing_cnic', required: true },
      { id: 'f-cpd-frm', label: 'Firm / Business Name', label_ur: 'فرم / کاروبار کا نام', field_type: 'short_text', placeholder_key: 'firm_name', required: true },
      { id: 'f-cpd-adr', label: 'Business Address', label_ur: 'کاروبار کا پتہ', field_type: 'address', placeholder_key: 'firm_address', required: true },
      { id: 'f-cpd-od', label: 'Original Partnership Deed Date', label_ur: 'سابقہ شراکت نامہ کی تاریخ', field_type: 'date', placeholder_key: 'original_deed_date', required: true },
      { id: 'f-cpd-amt', label: 'Final Settlement Amount Paid (PKR)', label_ur: 'طے شدہ حتمی رقمِ تصفیہ (روپے)', field_type: 'amount', placeholder_key: 'final_settlement_pkr', required: true },
      { id: 'f-cpd-pay', label: 'Payment Terms', label_ur: 'ادائیگی کی تفصیل', field_type: 'short_text', placeholder_key: 'payment_terms', default_value: 'آج روبرو گواہان مکمل نقد/چیک کے ذریعے', required: true },
      { id: 'f-cpd-lib', label: 'Assets & Liabilities Allocation', label_ur: 'قرضہ جات اور اسٹاک کی ذمہ داری', field_type: 'short_text', placeholder_key: 'liabilities_clause', default_value: 'سابقہ تمام بل، ٹیکس اور واجبات جاری رکھنے والا فریق ادا کرے گا', required: true },
    ],
  },
  {
    id: 'tpl-con-agency-dealership',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Authorized Dealership, Distribution & Commission Agency Agreement',
    title_ur: 'معاہدہ ڈیلرشپ، ڈسٹری بیوشن و کمیشن ایجنسی',
    description: 'Commercial agency/dealership agreement defining sales territory, product supply, dealer commission/margin, credit limits, and security deposit.',
    description_ur: 'کمپنی یا کارخانے کی مصنوعات کی تقسیم (ڈسٹری بیوشن)، ڈیلرشپ کے علاقے، کمیشن/منافع، ادھار کی حد اور سیکیورٹی کا تجارتی معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

تجارتی معاہدہ ڈیلرشپ، ڈسٹری بیوشن و کمیشن ایجنسی

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ تجارتی معاہدہ طے پایا:

فریقِ اوّل (کمپنی / پرنسپل / سپلائر): {{principal_company}} معرفت مجاز نمائندہ {{principal_rep}}، شناختی کارڈ {{principal_cnic}}، دفتر {{principal_address}}۔
فریقِ دوم (ڈیلر / ڈسٹری بیوٹر / ایجنٹ): {{dealer_name}} ({{dealer_business}})، شناختی کارڈ {{dealer_cnic}}، موبائل {{dealer_mobile}}، پتہ {{dealer_address}}۔

شرائطِ ڈیلرشپ:
1۔ مصنوعات و علاقہ: فریقِ اوّل نے فریقِ دوم کو مصنوعات "{{product_line}}" کی فروخت و ترسیل کے لیے علاقہ {{territory}} کا مجاز ڈیلر / ایجنٹ مقرر کیا ہے، جس کی ابتدائی مدت {{duration_years}} سال ہوگی۔
2۔ سیکیورٹی و کریڈٹ حد: ڈیلر نے مبلغ {{security_deposit_pkr}} روپے بطور قابلِ واپسی سیکیورٹی جمع کروائے ہیں اور کاروباری ادھار/انوائس کی ادائیگی بل جاری ہونے کے {{credit_days}} ایام کے اندر ہوگی۔
3۔ کمیشن / منافع: ڈیلر کو کمپنی ریٹ لسٹ پر {{commission_margin}} کمیشن / ڈسکاؤنٹ دیا جائے گا۔
4۔ معاہدہ کی منسوخی: کوئی بھی فریق {{notice_days}} یوم کے پیشگی تحریری نوٹس پر حساب کتاب کلئیر کر کے ڈیلرشپ ختم کر سکے گا۔

دستخط فریقِ اوّل (کمپنی): ___________________        دستخط فریقِ دوم (ڈیلر): ___________________
گواہ شد (1): ________________________                گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-cad-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-cad-date', label: 'Agreement Date', label_ur: 'تاریخِ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-cad-pco', label: 'Principal Company / Manufacturer', label_ur: 'کمپنی / سپلائر کا نام', field_type: 'short_text', placeholder_key: 'principal_company', required: true },
      { id: 'f-cad-prp', label: 'Company Representative Name', label_ur: 'نمائندہ کمپنی کا نام', field_type: 'name', placeholder_key: 'principal_rep', required: true },
      { id: 'f-cad-pcn', label: 'Representative CNIC', label_ur: 'شناختی کارڈ نمائندہ', field_type: 'cnic', placeholder_key: 'principal_cnic', required: true },
      { id: 'f-cad-pad', label: 'Company Address', label_ur: 'کمپنی کا پتہ', field_type: 'address', placeholder_key: 'principal_address', required: true },
      { id: 'f-cad-dn', label: 'Dealer / Agent Name', label_ur: 'ڈیلر / ایجنٹ کا نام', field_type: 'name', placeholder_key: 'dealer_name', required: true },
      { id: 'f-cad-db', label: 'Dealer Firm / Shop Name', label_ur: 'ڈیلر کی دکان / فرم کا نام', field_type: 'short_text', placeholder_key: 'dealer_business', required: true },
      { id: 'f-cad-dc', label: 'Dealer CNIC', label_ur: 'شناختی کارڈ ڈیلر', field_type: 'cnic', placeholder_key: 'dealer_cnic', required: true },
      { id: 'f-cad-dm', label: 'Dealer Mobile', label_ur: 'موبائل ڈیلر', field_type: 'mobile', placeholder_key: 'dealer_mobile', required: true },
      { id: 'f-cad-da', label: 'Dealer Business Address', label_ur: 'ڈیلر کا پتہ', field_type: 'address', placeholder_key: 'dealer_address', required: true },
      { id: 'f-cad-prd', label: 'Products / Goods Covered', label_ur: 'اشیاء / مصنوعات کی تفصیل', field_type: 'short_text', placeholder_key: 'product_line', required: true },
      { id: 'f-cad-ter', label: 'Authorized Territory / Market', label_ur: 'مقررہ علاقہ / مارکیٹ', field_type: 'short_text', placeholder_key: 'territory', required: true },
      { id: 'f-cad-dur', label: 'Duration (Years)', label_ur: 'مدت (سال)', field_type: 'short_text', placeholder_key: 'duration_years', default_value: '2', required: true },
      { id: 'f-cad-sec', label: 'Security Deposit (PKR)', label_ur: 'سیکیورٹی ڈپازٹ (روپے)', field_type: 'amount', placeholder_key: 'security_deposit_pkr', default_value: '0', required: true },
      { id: 'f-cad-crd', label: 'Invoice Credit Period (Days)', label_ur: 'بل ادائیگی کی مدت (ایام)', field_type: 'short_text', placeholder_key: 'credit_days', default_value: '30', required: true },
      { id: 'f-cad-com', label: 'Dealer Commission / Margin', label_ur: 'کمیشن / منافع کی شرح', field_type: 'short_text', placeholder_key: 'commission_margin', required: true },
      { id: 'f-cad-nd', label: 'Termination Notice (Days)', label_ur: 'نوٹس کے ایام', field_type: 'short_text', placeholder_key: 'notice_days', default_value: '30', required: true },
    ],
  },

  // ==========================================================================
  // 8. LOANS, CHEQUES & PRIVATE RECEIPTS (قرض، پرو نوٹ و کمیٹی)
  // ==========================================================================
  {
    id: 'tpl-priv-pronote',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-loans-finance',
    title: 'Demand Promissory Note (Pronote) & Loan Receipt',
    title_ur: 'پرو نوٹ (Promissory Note) و رسید وصولی قرض',
    description: 'Two-part Demand Promissory Note & Loan Receipt under Negotiable Instruments Act 1881 for enforceable Order 37 CPC recovery.',
    description_ur: 'نیگوشی ایبل انسٹرومنٹس ایکٹ 1881 اور آرڈر 37 ضابطہ دیوانی کے تحت قرض کی فوری ادائیگی کا باقاعدہ پرو نوٹ معہ رسید۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

پرو نوٹ عندالطلب (DEMAND PROMISSORY NOTE)

مقامِ تحریر: {{city}} | تاریخ: {{date}} | مبلغ: {{amount_pkr}} روپے

عندالطلب میں {{borrower_name}} ولد {{borrower_father}}، شناختی کارڈ نمبر {{borrower_cnic}}، موبائل {{borrower_mobile}}، ساکن {{borrower_address}}، بلا کسی عذر و حیل و حجت مبلغ {{amount_pkr}} روپے (بالفاظ: {{amount_words}}) جو کہ میں نے بطورِ قرض/کاروباری واجب الادا وصول پائے ہیں، مسمی {{lender_name}} ولد {{lender_father}}، شناختی کارڈ نمبر {{lender_cnic}}، ساکن {{lender_address}} یا ان کے حکم/نامزد کردہ شخص کو عندالطلب ({{due_note}}) ادا کرنے کا پابند و اقرار کنندہ ہوں۔

------------------------------------------------------------
رسید وصولیِ رقم (RECEIPT)
مبلغ {{amount_pkr}} روپے (بالفاظ: {{amount_words}}) من مقروض {{borrower_name}} نے مذکورہ بالا پرو نوٹ کے تحت آج مورخہ {{date}} کو ({{payment_mode}}) روبرو گواہان پورے پورے وصول پا لیے ہیں۔

دستخط / انگوٹھا مقروض (معہ ریونیو ٹکٹ): ________________________
نام: {{borrower_name}} ({{borrower_cnic}})

گواہ شد (1): {{witness_1_name}} (CNIC: {{witness_1_cnic}})    گواہ شد (2): {{witness_2_name}} (CNIC: {{witness_2_cnic}})`,
    fields: [
      { id: 'f-ppr-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ppr-date', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-ppr-amt', label: 'Principal Amount (PKR)', label_ur: 'مبلغِ پرو نوٹ (روپے)', field_type: 'amount', placeholder_key: 'amount_pkr', required: true },
      { id: 'f-ppr-wrd', label: 'Amount in Words', label_ur: 'رقم الفاظ میں', field_type: 'short_text', placeholder_key: 'amount_words', required: true },
      { id: 'f-ppr-bn', label: 'Promisor / Borrower Name', label_ur: 'مقروض (پرو نوٹ لکھنے والے) کا نام', field_type: 'name', placeholder_key: 'borrower_name', required: true },
      { id: 'f-ppr-bf', label: 'Borrower Father Name', label_ur: 'ولدیت مقروض', field_type: 'father_name', placeholder_key: 'borrower_father', required: true },
      { id: 'f-ppr-bc', label: 'Borrower CNIC', label_ur: 'شناختی کارڈ مقروض', field_type: 'cnic', placeholder_key: 'borrower_cnic', required: true },
      { id: 'f-ppr-bm', label: 'Borrower Mobile', label_ur: 'موبائل مقروض', field_type: 'mobile', placeholder_key: 'borrower_mobile', required: true },
      { id: 'f-ppr-ba', label: 'Borrower Address', label_ur: 'پتہ مقروض', field_type: 'address', placeholder_key: 'borrower_address', required: true },
      { id: 'f-ppr-ln', label: 'Promisee / Lender Name', label_ur: 'قرض خواہ (لینے والے) کا نام', field_type: 'name', placeholder_key: 'lender_name', required: true },
      { id: 'f-ppr-lf', label: 'Lender Father Name', label_ur: 'ولدیت قرض خواہ', field_type: 'father_name', placeholder_key: 'lender_father', required: true },
      { id: 'f-ppr-lc', label: 'Lender CNIC', label_ur: 'شناختی کارڈ قرض خواہ', field_type: 'cnic', placeholder_key: 'lender_cnic', required: true },
      { id: 'f-ppr-la', label: 'Lender Address', label_ur: 'پتہ قرض خواہ', field_type: 'address', placeholder_key: 'lender_address', required: true },
      { id: 'f-ppr-due', label: 'Demand / Due Terms', label_ur: 'ادائیگی کا وقت (عندالطلب / مقررہ تاریخ)', field_type: 'short_text', placeholder_key: 'due_note', default_value: 'مطالبہ کیے جانے پر فی الفور', required: true },
      { id: 'f-ppr-pm', label: 'Payment Method Received', label_ur: 'وصولی کا طریقہ', field_type: 'short_text', placeholder_key: 'payment_mode', default_value: 'نقد روبرو گواہان', required: true },
      { id: 'f-ppr-w1n', label: 'Witness 1 Name', label_ur: 'گواہ 1 نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-ppr-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ 1 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-ppr-w2n', label: 'Witness 2 Name', label_ur: 'گواہ 2 نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-ppr-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ 2 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },
  {
    id: 'tpl-priv-committee-surety',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Committee / BC Contribution & Payout Surety Bond',
    title_ur: 'کمیٹی / بی سی رقم وصولی و ادائیگی ضمانت نامہ',
    description: 'Bilateral committee (BC) payout acknowledgment & future installment surety bond protecting the organizer and members.',
    description_ur: 'کمیٹی (BC) نکلنے کے بعد کل رقم وصول کرنے اور بقیہ ماہانہ اقساط وقت پر جمع کرانے کا ضامن سمیت باقاعدہ اقرار نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ وصولیِ کمیٹی (BC) و ضمانتِ ادائیگی اقساط

تاریخ: {{date}} | شہر: {{city}}

کمیٹی منتظم (فریقِ اوّل): {{organizer_name}} ولد {{organizer_father}}، شناختی کارڈ نمبر {{organizer_cnic}}، موبائل {{organizer_mobile}}۔
کمیٹی رکن / وصول کنندہ (فریقِ دوم): {{member_name}} ولد {{member_father}}، شناختی کارڈ نمبر {{member_cnic}}، موبائل {{member_mobile}}، پتہ {{member_address}}۔

کمیٹی کی تفصیل:
کل کمیٹی مالیت: {{total_committee_pkr}} روپے | کل ماہانہ اقساط: {{total_months}} ماہ | ماہانہ قسط: {{monthly_contribution_pkr}} روپے | ختم ہونے کا مہینہ: {{end_month}}۔

اقرار و ضمانت:
1۔ یہ کہ فریقِ دوم نے اپنی نکلی ہوئی کمیٹی کی کل رقم مبلغ {{payout_received_pkr}} روپے آج مورخہ {{date}} کو فریقِ اوّل سے روبرو گواہان مکمل وصول پا لی ہے۔
2۔ یہ کہ فریقِ دوم کے ذمے اب بقیہ {{remaining_months}} ماہ کی ماہانہ اقساط (کل بقایا رقم: {{remaining_total_pkr}} روپے) واجب الادا ہیں، جنہیں فریقِ دوم ہر ماہ کی {{due_day}} تاریخ تک باقاعدگی سے ادا کرنے کا پابند ہے۔
3۔ بطورِ ضمانت فریقِ دوم نے چیک / ضامن ({{surety_details}}) فراہم کیا ہے، اور نادہندگی کی صورت میں فریقِ دوم و ان کا ضامن یکمشت بقایا رقم ادا کرنے کے ذمہ دار ہوں گے۔

دستخط کمیٹی منتظم: ___________________        دستخط وصول کنندہ رکن: ___________________
دستخط و شناختی کارڈ ضامن: ________________________________________________
گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pcs-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pcs-date', label: 'Payout Date', label_ur: 'تاریخِ وصولی', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-pcs-on', label: 'Organizer Name', label_ur: 'کمیٹی منتظم کا نام', field_type: 'name', placeholder_key: 'organizer_name', required: true },
      { id: 'f-pcs-of', label: 'Organizer Father Name', label_ur: 'ولدیت منتظم', field_type: 'father_name', placeholder_key: 'organizer_father', required: true },
      { id: 'f-pcs-oc', label: 'Organizer CNIC', label_ur: 'شناختی کارڈ منتظم', field_type: 'cnic', placeholder_key: 'organizer_cnic', required: true },
      { id: 'f-pcs-om', label: 'Organizer Mobile', label_ur: 'موبائل منتظم', field_type: 'mobile', placeholder_key: 'organizer_mobile', required: true },
      { id: 'f-pcs-mn', label: 'Member Name', label_ur: 'کمیٹی رکن کا نام', field_type: 'name', placeholder_key: 'member_name', required: true },
      { id: 'f-pcs-mf', label: 'Member Father Name', label_ur: 'ولدیت رکن', field_type: 'father_name', placeholder_key: 'member_father', required: true },
      { id: 'f-pcs-mc', label: 'Member CNIC', label_ur: 'شناختی کارڈ رکن', field_type: 'cnic', placeholder_key: 'member_cnic', required: true },
      { id: 'f-pcs-mm', label: 'Member Mobile', label_ur: 'موبائل رکن', field_type: 'mobile', placeholder_key: 'member_mobile', required: true },
      { id: 'f-pcs-ma', label: 'Member Address', label_ur: 'پتہ رکن', field_type: 'address', placeholder_key: 'member_address', required: true },
      { id: 'f-pcs-tot', label: 'Total Committee Value (PKR)', label_ur: 'کل کمیٹی رقم (روپے)', field_type: 'amount', placeholder_key: 'total_committee_pkr', required: true },
      { id: 'f-pcs-mos', label: 'Total Months', label_ur: 'کل ماہ کی تعداد', field_type: 'short_text', placeholder_key: 'total_months', required: true },
      { id: 'f-pcs-mct', label: 'Monthly Contribution (PKR)', label_ur: 'ماہانہ قسط (روپے)', field_type: 'amount', placeholder_key: 'monthly_contribution_pkr', required: true },
      { id: 'f-pcs-end', label: 'Committee End Month', label_ur: 'اختتامی مہینہ', field_type: 'short_text', placeholder_key: 'end_month', required: true },
      { id: 'f-pcs-pay', label: 'Payout Amount Received (PKR)', label_ur: 'وصول شدہ کمیٹی رقم (روپے)', field_type: 'amount', placeholder_key: 'payout_received_pkr', required: true },
      { id: 'f-pcs-rmo', label: 'Remaining Installments Count', label_ur: 'بقیہ اقساط (ماہ)', field_type: 'short_text', placeholder_key: 'remaining_months', required: true },
      { id: 'f-pcs-rto', label: 'Total Remaining Balance (PKR)', label_ur: 'کل بقیہ واجب الادا رقم (روپے)', field_type: 'amount', placeholder_key: 'remaining_total_pkr', required: true },
      { id: 'f-pcs-day', label: 'Monthly Due Day', label_ur: 'ہر ماہ ادائیگی کی تاریخ', field_type: 'short_text', placeholder_key: 'due_day', default_value: '10', required: true },
      { id: 'f-pcs-sur', label: 'Guarantor / Security Cheque Details', label_ur: 'ضامن یا ضمانتی چیک کی تفصیل', field_type: 'short_text', placeholder_key: 'surety_details', required: true },
    ],
  },

  // ==========================================================================
  // 9. AFFIDAVITS, DECLARATIONS & COURT BRIEFS (بیاناتِ حلفی)
  // ==========================================================================
  {
    id: 'tpl-aff-one-same-person',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-general',
    title: 'One and Same Person / Name & DOB Correction Affidavit',
    title_ur: 'بیانِ حلفی یکسانیتِ نام و درستگی ہجے / نادرا',
    description: 'Dual-purpose English/Urdu affidavit confirming two variant spellings of a name, father name, or date of birth across CNIC, Passport, degrees, or land records belong to one person.',
    description_ur: 'شناختی کارڈ، پاسپورٹ، تعلیمی اسناد یا زمین کے ریکارڈ میں نام، ولدیت یا تاریخِ پیدائش کے ہجے کے فرق کو ایک ہی شخص ثابت کرنے کا بیانِ حلفی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT — ONE AND THE SAME PERSON / PARTICULARS CORRECTION

I, {{correct_name}}, S/O / D/O {{correct_father}}, holding CNIC No. {{cnic}}, Date of Birth {{correct_dob}}, Mobile No. {{mobile}}, permanent resident of {{address}}, do hereby solemnly affirm and declare on oath as under:

1. That my true, accurate, and official name as recorded in my NADRA CNIC / Passport is "{{correct_name}}" (Father's Name: "{{correct_father}}"; Date of Birth: {{correct_dob}}).
2. That in my {{variant_document_details}}, due to inadvertent clerical / typographical error, my name / father's name / particulars appear as "{{variant_spelling}}".
3. That both names/particulars — namely "{{correct_name}}" and "{{variant_spelling}}" — refer to one and the very same individual, i.e. myself (Deponent holding CNIC No. {{cnic}}), and no other person exists by that name in my family.
4. That this Affidavit is executed for submission before {{target_authority}} for official correction, attestation, and record linkage.

VERIFICATION:
Verified on oath at {{city}} on this {{date}} that the contents of paragraphs 1 to 4 above are true and correct to the best of my knowledge and belief and nothing has been concealed therefrom.

DEPONENT SIGNATURE: ________________________
Name: {{correct_name}} | CNIC: {{cnic}}

WITNESS 1: ________________________        WITNESS 2: ________________________`,
    fields: [
      { id: 'f-aos-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-aos-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-aos-cn', label: 'Correct / Official Name (as per CNIC)', label_ur: 'درست مکمل نام (بمطابق شناختی کارڈ)', field_type: 'name', placeholder_key: 'correct_name', required: true },
      { id: 'f-aos-cf', label: 'Correct Father Name', label_ur: 'درست ولدیت', field_type: 'father_name', placeholder_key: 'correct_father', required: true },
      { id: 'f-aos-cc', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'cnic', required: true },
      { id: 'f-aos-dob', label: 'Correct Date of Birth', label_ur: 'درست تاریخِ پیدائش', field_type: 'date', placeholder_key: 'correct_dob', required: true },
      { id: 'f-aos-mob', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'mobile', required: true },
      { id: 'f-aos-adr', label: 'Residential Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'address', required: true },
      { id: 'f-aos-doc', label: 'Document Containing Variant Entry', label_ur: 'وہ دستاویز جس میں نام/تاریخ مختلف ہے (اسناد / فرد / بینک)', field_type: 'short_text', placeholder_key: 'variant_document_details', required: true },
      { id: 'f-aos-var', label: 'Incorrect / Variant Spelling or Entry', label_ur: 'غلط یا مختلف درج شدہ نام / ہجے / تاریخ', field_type: 'short_text', placeholder_key: 'variant_spelling', required: true },
      { id: 'f-aos-aut', label: 'Department / Authority Submitted To', label_ur: 'جس محکمے میں جمع کرانا ہے (نادرا / تعلیمی بورڈ / بینک / ایمبیسی)', field_type: 'short_text', placeholder_key: 'target_authority', default_value: 'NADRA / Educational Board / Concerned Authorities', required: true },
    ],
  },
  {
    id: 'tpl-aff-utility-meter',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-general',
    title: 'Electricity / Sui Gas New Meter & Ownership Declaration Affidavit',
    title_ur: 'بیانِ حلفی برائے نیا بجلی / سوئی گیس میٹر و تبدیلیِ نام',
    description: 'Sworn declaration for IESCO/LESCO/WAPDA or SNGPL/SSGC new utility meter installation, name transfer, or landlord-tenant meter NOC.',
    description_ur: 'بجلی (واپڈا/آئیسکو/لیسکو) یا سوئی گیس (SNGPL/SSGC) کے نئے میٹر کی تنصیب، نام کی تبدیلی یا ملکیت کی تصدیق کا بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے حصولِ نیا میٹر / تبدیلیِ نام بجلی یا سوئی گیس

بخدمت: جناب ایس ڈی او / ریجنل منیجر صاحب، {{utility_company}}

منکہ {{applicant_name}} ولد/زوجہ {{applicant_father}}، شناختی کارڈ نمبر {{applicant_cnic}}، موبائل {{applicant_mobile}}، ساکن {{premises_address}} بقائمی ہوش و حواس حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ من حلف مکان / دکان / پورشن واقع {{premises_address}} کا/کی جائز مالک و قابض (یا مجاز کرایہ دار بمعہ تحریری اجازت نامہ مالک) ہوں، جس پر کسی قسم کا تنازعہ نہیں ہے۔
2۔ یہ کہ من حلف مذکورہ مقام پر {{meter_service_type}} کا کنکشن لگوانا / نام منتقل کروانا چاہتا/چاہتی ہوں (متعلقہ ریفرنس/پہلا میٹر نمبر اگر ہو: {{existing_ref_no}})۔
3۔ یہ کہ مذکورہ جائیداد پر اس سے قبل کوئی واجب الادا بل یا چوری کا کیس {{utility_company}} کا بقایا نہیں ہے۔ اگر کوئی سابقہ واجبات ثابت ہوئے تو من حلف ادا کرنے کا پابند ہوگا۔
4۔ یہ کہ اگر مستقبل میں ملکیت یا کرایہ داری کے حوالے سے کوئی تنازعہ سامنے آیا تو کمپنی کنکشن منقطع کرنے کی مجاز ہوگی اور من حلف تمام قانونی نتائج کا ذمہ دار ہوگا۔

تصدیق: آج مورخہ {{date}} کو حلفاً تصدیق کرتا ہوں کہ بیان ہٰذا کے تمام نکات درست ہیں۔

المُقر / حلف کنندہ: {{applicant_name}} ({{applicant_cnic}})        دستخط / انگوٹھا: ________________________
گواہ شد (1): ________________________                          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-aum-co', label: 'Utility Company (WAPDA/IESCO/LESCO/SNGPL)', label_ur: 'ادارے کا نام (واپڈا / آئیسکو / سوئی گیس)', field_type: 'short_text', placeholder_key: 'utility_company', required: true },
      { id: 'f-aum-an', label: 'Applicant Name', label_ur: 'درخواست گزار کا نام', field_type: 'name', placeholder_key: 'applicant_name', required: true },
      { id: 'f-aum-af', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'applicant_father', required: true },
      { id: 'f-aum-ac', label: 'Applicant CNIC', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'applicant_cnic', required: true },
      { id: 'f-aum-am', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'applicant_mobile', required: true },
      { id: 'f-aum-adr', label: 'Property Address Where Meter Needed', label_ur: 'جائیداد کا پتہ جہاں میٹر لگنا ہے', field_type: 'address', placeholder_key: 'premises_address', required: true },
      { id: 'f-aum-typ', label: 'Request Type', label_ur: 'درخواست کی نوعیت (نیا گھریلو میٹر / کمرشل میٹر / نام تبدیلی)', field_type: 'short_text', placeholder_key: 'meter_service_type', default_value: 'نیا گھریلو سنگل فیز میٹر', required: true },
      { id: 'f-aum-ref', label: 'Existing Reference / Consumer No. (Optional)', label_ur: 'سابقہ ریفرنس یا میٹر نمبر (اگر ہو)', field_type: 'short_text', placeholder_key: 'existing_ref_no', default_value: 'کوئی سابقہ کنکشن نہیں', required: false },
      { id: 'f-aum-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },

  // ==========================================================================
  // 10. FAMILY, INHERITANCE & MATRIMONIAL (خاندانی و وراثتی)
  // ==========================================================================
  {
    id: 'tpl-fam-inheritance-affidavit',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-relinquish',
    title: 'Inheritance Mutation Affidavit & Legal Heirs Schedule (Wirasat)',
    title_ur: 'بیانِ حلفی برائے انتقالِ وراثت و فہرستِ شرعی ورثاء',
    description: 'Sworn inheritance declaration listing deceased owner, date of death, Mauza/Khewat land or bank assets, and all living Sharia legal heirs.',
    description_ur: 'انتقالِ وراثت (محکمہ مال/ARC) یا جانشینی سرٹیفکیٹ کے لیے مرحوم کی تاریخِ وفات، متروکہ جائیداد اور تمام زندہ شرعی ورثاء کی فہرست کا بیانِ حلفی۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیانِ حلفی برائے اندراجِ انتقالِ وراثت و تصدیقِ شرعی ورثاء

بخدمت: جناب تحصیلدار / اراضی ریکارڈ آفیسر (ARC) صاحب، تحصیل {{tehsil}}، ضلع {{district}}

منکہ {{deponent_name}} ولد/زوجہ {{deponent_father}}، شناختی کارڈ نمبر {{deponent_cnic}}، موبائل {{deponent_mobile}}، ساکن {{deponent_address}} حلفاً بیان کرتا/کرتی ہوں کہ:

1۔ یہ کہ میرے/ہماری {{deceased_relation}} مسمی/مسماۃ {{deceased_name}} (شناختی کارڈ: {{deceased_cnic}}) مورخہ {{death_date}} کو وفات پا گئے/گئیں، جن کا یونین کونسل / نادرا کا ڈیتھ سرٹیفکیٹ نمبر {{death_cert_no}} جاری ہو چکا ہے۔
2۔ یہ کہ مرحوم/مرحومہ کے ذمہ موضع {{mauza_name}}، تحصیل {{tehsil}}، ضلع {{district}} میں کھیوٹ/کھتونی {{khewat_details}} (یا بینک/جائیداد {{estate_details}}) بطور ترکہ موجود ہے۔
3۔ یہ کہ مرحوم/مرحومہ کے بعد صرف درج ذیل زندہ شرعی و قانونی ورثاء باقی ہیں (اور ان کے علاوہ کوئی بیٹا، بیٹی، بیوہ، شوہر، والد یا والدہ زندہ نہیں ہے):
{{heirs_list}}
4۔ یہ کہ اگر مذکورہ ورثاء کی فہرست میں کوئی وارث جان بوجھ کر پوشیدہ یا غلط ظاہر ثابت ہوا تو من حلف مکمل قانونی و فوجداری نتائج کا ذمہ دار ہوگا۔

تصدیق: آج مورخہ {{date}} کو حلفاً تصدیق کرتا ہوں کہ مندرجات بالا بالکل درست ہیں۔

المُقر / حلف کنندہ: {{deponent_name}} ({{deponent_cnic}})        دستخط / انگوٹھا: ________________________
گواہ شد (1): ________________________                          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-fia-th', label: 'Tehsil', label_ur: 'تحصیل', field_type: 'short_text', placeholder_key: 'tehsil', required: true },
      { id: 'f-fia-dt', label: 'District', label_ur: 'ضلع', field_type: 'short_text', placeholder_key: 'district', required: true },
      { id: 'f-fia-dn', label: 'Deponent (Applicant Heir) Name', label_ur: 'حلف کنندہ (وارث) کا نام', field_type: 'name', placeholder_key: 'deponent_name', required: true },
      { id: 'f-fia-df', label: 'Deponent Father / Husband Name', label_ur: 'ولدیت / زوجیت حلف کنندہ', field_type: 'father_name', placeholder_key: 'deponent_father', required: true },
      { id: 'f-fia-dc', label: 'Deponent CNIC', label_ur: 'شناختی کارڈ حلف کنندہ', field_type: 'cnic', placeholder_key: 'deponent_cnic', required: true },
      { id: 'f-fia-dm', label: 'Deponent Mobile', label_ur: 'موبائل', field_type: 'mobile', placeholder_key: 'deponent_mobile', required: true },
      { id: 'f-fia-da', label: 'Deponent Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'deponent_address', required: true },
      { id: 'f-fia-rel', label: 'Deponent Relation to Deceased', label_ur: 'متوفی سے رشتہ (بیٹا / بیوہ / بیٹی)', field_type: 'short_text', placeholder_key: 'deceased_relation', required: true },
      { id: 'f-fia-dcn', label: 'Deceased Full Name', label_ur: 'مرحوم / مرحومہ کا نام', field_type: 'name', placeholder_key: 'deceased_name', required: true },
      { id: 'f-fia-dcc', label: 'Deceased CNIC', label_ur: 'مرحوم کا شناختی کارڈ', field_type: 'cnic', placeholder_key: 'deceased_cnic', required: true },
      { id: 'f-fia-ddt', label: 'Date of Death', label_ur: 'تاریخِ وفات', field_type: 'date', placeholder_key: 'death_date', required: true },
      { id: 'f-fia-dcr', label: 'Death Certificate No.', label_ur: 'نادرا / یوسی ڈیتھ سرٹیفکیٹ نمبر', field_type: 'short_text', placeholder_key: 'death_cert_no', required: true },
      { id: 'f-fia-mz', label: 'Mauza / Revenue Estate', label_ur: 'موضع / چک', field_type: 'short_text', placeholder_key: 'mauza_name', required: true },
      { id: 'f-fia-kh', label: 'Khewat / Khatooni Details', label_ur: 'کھیوٹ / کھتونی تفصیل', field_type: 'short_text', placeholder_key: 'khewat_details', required: true },
      { id: 'f-fia-est', label: 'Other Estate / Bank Details (Optional)', label_ur: 'دیگر جائیداد یا بینک اکاؤنٹ (اگر ہو)', field_type: 'short_text', placeholder_key: 'estate_details', default_value: 'مندرجہ بالا کھیوٹ اراضی', required: false },
      { id: 'f-fia-hrs', label: 'Complete List of Living Legal Heirs (Name, Relation, CNIC)', label_ur: 'تمام زندہ شرعی ورثاء کی فہرست (نام، رشتہ اور شناختی کارڈ)', field_type: 'long_text', placeholder_key: 'heirs_list', required: true },
      { id: 'f-fia-date', label: 'Verification Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-fam-talaq-notice',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-khula',
    title: 'Husband Talaq Deed & Union Council Chairman Notice (MFLO Sec 7)',
    title_ur: 'طلاق نامہ و نوٹس برائے چیئرمین یونین کونسل (دفعہ 7)',
    description: 'Lawful written Talaq Nama & mandatory notice to the Chairman Union Council / Arbitration Council under Section 7 of Muslim Family Laws Ordinance 1961.',
    description_ur: 'مسلم فیملی لاز آرڈیننس 1961 کی دفعہ 7 کے تحت باضابطہ تحریری طلاق نامہ اور چیئرمین یونین کونسل / مصالحتی کونسل کو رجسٹرڈ نوٹس۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

طلاق نامہ و نوٹسِ طلاق زیرِ دفعہ 7 مسلم فیملی لاز آرڈیننس 1961

تاریخِ تحریر: {{date}} | مقام: {{city}}

بخدمت:
1۔ مسماۃ {{wife_name}} دختر {{wife_father}}، شناختی کارڈ نمبر {{wife_cnic}}، موجودہ پتہ {{wife_address}} (مطلقہ)۔
2۔ جناب چیئرمین صاحب یونین کونسل / ثالثی کونسل نمبر {{union_council}}، تحصیل/ضلع {{city}}۔

منجانب: {{husband_name}} ولد {{husband_father}}، شناختی کارڈ نمبر {{husband_cnic}}، موبائل {{husband_mobile}}، ساکن {{husband_address}}۔

مضمون: تحریری طلاق نامہ و نوٹس برائے اجرائے سرٹیفکیٹِ طلاق (دفعہ 7 MFLO)

1۔ یہ کہ من مقر کی شادی مسماۃ {{wife_name}} سے مورخہ {{nikah_date}} کو بمطابق نکاح نامہ حقِ مہر {{haq_mehr_details}} کے عوض انجام پائی تھی۔
2۔ یہ کہ ناچاقیِ مزاج اور باہمی ہم آہنگی نہ ہونے کے باعث من مقر نے اپنی آزاد مرضی و کامل ہوش و حواس سے مسماۃ {{wife_name}} کو {{talaq_pronouncement}} طلاق دی ہے۔
3۔ یہ کہ حقِ مہر و دیگر واجبات کی تفصیل: {{dues_settlement}}۔
4۔ لہٰذا دفعہ 7 مسلم فیملی لاز آرڈیننس 1961 کے تحت چیئرمین یونین کونسل کو تحریری اطلاع/نوٹس ارسال کیا جا رہا ہے تاکہ 90 ایام کی قانونی عدت مکمل ہونے پر باضابطہ طلاقِ مؤثر کا سرٹیفکیٹ جاری کیا جا سکے۔

المُقر (شوہر / طلاق دہندہ): {{husband_name}} ({{husband_cnic}})    دستخط و انگوٹھا: ________________________
گواہ شد (1): {{witness_1_name}} (CNIC: {{witness_1_cnic}})          گواہ شد (2): {{witness_2_name}} (CNIC: {{witness_2_cnic}})`,
    fields: [
      { id: 'f-ftn-city', label: 'City / District', label_ur: 'شہر / ضلع', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ftn-date', label: 'Talaq Date', label_ur: 'تاریخِ طلاق', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-ftn-uc', label: 'Union Council / Ward No.', label_ur: 'یونین کونسل نمبر و نام', field_type: 'short_text', placeholder_key: 'union_council', required: true },
      { id: 'f-ftn-hn', label: 'Husband Full Name', label_ur: 'شوہر کا مکمل نام', field_type: 'name', placeholder_key: 'husband_name', required: true },
      { id: 'f-ftn-hf', label: 'Husband Father Name', label_ur: 'ولدیت شوہر', field_type: 'father_name', placeholder_key: 'husband_father', required: true },
      { id: 'f-ftn-hc', label: 'Husband CNIC', label_ur: 'شناختی کارڈ شوہر', field_type: 'cnic', placeholder_key: 'husband_cnic', required: true },
      { id: 'f-ftn-hm', label: 'Husband Mobile', label_ur: 'موبائل شوہر', field_type: 'mobile', placeholder_key: 'husband_mobile', required: true },
      { id: 'f-ftn-ha', label: 'Husband Address', label_ur: 'پتہ شوہر', field_type: 'address', placeholder_key: 'husband_address', required: true },
      { id: 'f-ftn-wn', label: 'Wife Full Name', label_ur: 'بیوی کا مکمل نام', field_type: 'name', placeholder_key: 'wife_name', required: true },
      { id: 'f-ftn-wf', label: 'Wife Father Name', label_ur: 'ولدیت بیوی', field_type: 'father_name', placeholder_key: 'wife_father', required: true },
      { id: 'f-ftn-wc', label: 'Wife CNIC', label_ur: 'شناختی کارڈ بیوی', field_type: 'cnic', placeholder_key: 'wife_cnic', required: true },
      { id: 'f-ftn-wa', label: 'Wife Current Address', label_ur: 'بیوی کا موجودہ پتہ (جہاں نوٹس جائے گا)', field_type: 'address', placeholder_key: 'wife_address', required: true },
      { id: 'f-ftn-nd', label: 'Nikah Date', label_ur: 'تاریخِ نکاح', field_type: 'date', placeholder_key: 'nikah_date', required: true },
      { id: 'f-ftn-hmr', label: 'Haq Mehr Amount', label_ur: 'حقِ مہر کی تفصیل', field_type: 'short_text', placeholder_key: 'haq_mehr_details', required: true },
      { id: 'f-ftn-prn', label: 'Talaq Declaration Mode', label_ur: 'طلاق کی نوعیت (مثلاً: طلاقِ بائن / ایک طلاق / تین طلاق)', field_type: 'short_text', placeholder_key: 'talaq_pronouncement', default_value: 'شرعی و قانونی طلاق (1/2/3 حسبِ ضابطہ)', required: true },
      { id: 'f-ftn-due', label: 'Haq Mehr / Maintenance Settlement', label_ur: 'حقِ مہر و اخراجات کی ادائیگی کی کیفیت', field_type: 'short_text', placeholder_key: 'dues_settlement', default_value: 'حقِ مہر ادا شدہ / بذریعہ ڈرافٹ منسلک ہے', required: true },
      { id: 'f-ftn-w1n', label: 'Witness 1 Name', label_ur: 'گواہ 1 نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-ftn-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ 1 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-ftn-w2n', label: 'Witness 2 Name', label_ur: 'گواہ 2 نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-ftn-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ 2 شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },

  // ==========================================================================
  // 11. LEGAL NOTICES & STATUTORY DEMANDS (قانونی نوٹسز)
  // ==========================================================================
  {
    id: 'tpl-not-sale-performance',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-rec',
    title: 'Legal Notice for Specific Performance of Sale Agreement & Registration',
    title_ur: 'قانونی نوٹس برائے تکمیلِ معاہدہ بیع و پیشی برائے رجسٹری',
    description: 'Formal statutory notice calling upon seller/buyer to appear at Sub-Registrar / Land Office on the stipulated date to execute sale deed or face a Specific Performance suit.',
    description_ur: 'معاہدہ بیع و بیعانہ کی میعاد ختم ہونے پر فریقِ مخالف کو سب رجسٹرار آفس میں پیش ہو کر رجسٹری/انتقال مکمل کرنے کا حتمی قانونی نوٹس۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `قانونی نوٹس برائے تکمیلِ معاہدہ بیع (تعمیلِ مختص / SPECIFIC PERFORMANCE)

مورخہ: {{date}} | بذریعہ رجسٹرڈ ڈاک / کوریئر AD

بخدمت: {{recipient_name}} ولد {{recipient_father}}، شناختی کارڈ {{recipient_cnic}}، ساکن {{recipient_address}}۔
منجانب: {{sender_name}} ولد {{sender_father}}، شناختی کارڈ {{sender_cnic}}، ساکن {{sender_address}}۔

موضوع: حتمی قانونی نوٹس برائے تکمیل معاہدہ بیع مورخہ {{agreement_date}} بابت {{property_details}}

1۔ یہ کہ آپ مخاطب و میرے موکل/منجانب کے مابین مورخہ {{agreement_date}} کو جائیداد {{property_details}} کی خرید و فروخت کا معاہدہ بیع کل زرِ ثمن مبلغ {{total_price_pkr}} روپے میں طے پایا تھا، جس پر بیعانہ مبلغ {{bayana_paid_pkr}} روپے ادا ہو چکا ہے اور بقیہ رقم مبلغ {{balance_amount_pkr}} روپے واجب الادا ہے۔
2۔ یہ کہ منجانب اپنی ذمہ داری اور بقیہ رقم کی ادائیگی / رجسٹری کروانے کے لیے آج بھی مکمل طور پر تیار و آمادہ (Ready & Willing) ہے، مگر آپ مخاطب ٹال مٹول سے کام لے رہے ہیں۔
3۔ لہٰذا آپ کو {{notice_days}} یوم کا حتمی نوٹس دیا جاتا ہے کہ مورخہ {{appearance_date}} بوقت صبح 10:00 بجے دفتر سب رجسٹرار / اراضی ریکارڈ سینٹر {{tehsil_office}} میں حاضر آ کر معاہدے کی تکمیل کریں؛ بصورتِ دیگر عدالتِ دیوانی میں دعویٰ تعمیلِ مختص (Specific Relief Act) معہ حکمِ امتناعی و ہرجانہ دائر کر دیا جائے گا۔

دستخط نوٹس دہندہ / ایڈووکیٹ: ________________________
نام: {{sender_name}} ({{sender_cnic}})`,
    fields: [
      { id: 'f-nsp-date', label: 'Notice Date', label_ur: 'تاریخِ نوٹس', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-nsp-rn', label: 'Recipient Name', label_ur: 'مخاطب (فریقِ مخالف) کا نام', field_type: 'name', placeholder_key: 'recipient_name', required: true },
      { id: 'f-nsp-rf', label: 'Recipient Father Name', label_ur: 'ولدیت مخاطب', field_type: 'father_name', placeholder_key: 'recipient_father', required: true },
      { id: 'f-nsp-rc', label: 'Recipient CNIC', label_ur: 'شناختی کارڈ مخاطب', field_type: 'cnic', placeholder_key: 'recipient_cnic', required: false },
      { id: 'f-nsp-ra', label: 'Recipient Address', label_ur: 'پتہ مخاطب', field_type: 'address', placeholder_key: 'recipient_address', required: true },
      { id: 'f-nsp-sn', label: 'Sender Name', label_ur: 'نوٹس بھیجنے والے کا نام', field_type: 'name', placeholder_key: 'sender_name', required: true },
      { id: 'f-nsp-sf', label: 'Sender Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'sender_father', required: true },
      { id: 'f-nsp-sc', label: 'Sender CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'sender_cnic', required: true },
      { id: 'f-nsp-sa', label: 'Sender Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'sender_address', required: true },
      { id: 'f-nsp-agd', label: 'Bayana / Sale Agreement Date', label_ur: 'معاہدہ بیع کی تاریخ', field_type: 'date', placeholder_key: 'agreement_date', required: true },
      { id: 'f-nsp-pd', label: 'Property Details', label_ur: 'متنازعہ جائیداد کی تفصیل', field_type: 'long_text', placeholder_key: 'property_details', required: true },
      { id: 'f-nsp-tot', label: 'Total Sale Price (PKR)', label_ur: 'کل قیمت بیع (روپے)', field_type: 'amount', placeholder_key: 'total_price_pkr', required: true },
      { id: 'f-nsp-bay', label: 'Bayana Paid (PKR)', label_ur: 'ادا شدہ بیعانہ (روپے)', field_type: 'amount', placeholder_key: 'bayana_paid_pkr', required: true },
      { id: 'f-nsp-bal', label: 'Balance Payable (PKR)', label_ur: 'بقیہ رقم (روپے)', field_type: 'amount', placeholder_key: 'balance_amount_pkr', required: true },
      { id: 'f-nsp-days', label: 'Notice Period (Days)', label_ur: 'نوٹس کے ایام', field_type: 'short_text', placeholder_key: 'notice_days', default_value: '7', required: true },
      { id: 'f-nsp-app', label: 'Appointed Registry Appearance Date', label_ur: 'پیشی کی حتمی تاریخ', field_type: 'date', placeholder_key: 'appearance_date', required: true },
      { id: 'f-nsp-ofc', label: 'Sub-Registrar / Tehsil Office', label_ur: 'متعلقہ سب رجسٹرار / تحصیل دفتر', field_type: 'short_text', placeholder_key: 'tehsil_office', required: true },
    ],
  },
  {
    id: 'tpl-not-shufa-notice',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-evict',
    title: 'Pre-Emption Legal Notice (Haq-e-Shufa / Talb-i-Ishhad)',
    title_ur: 'قانونی نوٹس حقِ شفعہ (طلبِ مواثبت و طلبِ اشہاد)',
    description: 'Statutory Talb-i-Ishhad notice attested by two witnesses under Punjab/Provincial Pre-Emption Act claiming right of Shufa as Shafi Sharik/Khalit/Jar.',
    description_ur: 'قانونِ شفعہ کے تحت دو گواہان کے ساتھ طلبِ اشہاد (Talb-i-Ishhad) کا قانونی نوٹس برائے دعویٰ حقِ شفعہ (شریک، خلیط یا پڑوسی)۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `قانونی نوٹس حقِ شفعہ (طلبِ اشہاد زیرِ دفعہ 13 قانونِ شفعہ)

مورخہ: {{date}} | بذریعہ رجسٹرڈ ڈاک AD معہ دو گواہان

بخدمت (مشتری / خریدار): {{buyer_name}} ولد {{buyer_father}}، ساکن {{buyer_address}}۔
منجانب (شفیع / حق دارِ شفعہ): {{preemptor_name}} ولد {{preemptor_father}}، شناختی کارڈ {{preemptor_cnic}}، ساکن {{preemptor_address}}۔

موضوع: نوٹس طلبِ اشہاد بابت حقِ شفعہ جائیداد واقع موضع {{mauza_name}}، خسرہ/رقبہ {{property_details}}

1۔ یہ کہ منجانب کو مورخہ {{knowledge_date}} بوقت {{knowledge_time}} بمقام {{knowledge_place}} بذریعہ {{informer_name}} پہلی مرتبہ علم ہوا کہ بائع {{seller_name}} نے مندرجہ بالا جائیداد آپ مشتری کے ہاتھ بذریعہ {{sale_instrument_details}} فروخت کر دی ہے۔
2۔ یہ کہ علم ہوتے ہی منجانب نے اسی مجلس میں فوراً "طلبِ مواثبت" کرتے ہوئے حقِ شفعہ کا اعلان کیا اور اب بذریعہ نوٹسِ ہٰذا "طلبِ اشہاد" معہ گواہانِ ذیل آپ کو مطلع کیا جاتا ہے کہ منجانب بحیثیت {{shufa_ground}} قانوناً حقِ شفعہ کا حقدار ہے۔
3۔ آپ کو متنبہ کیا جاتا ہے کہ اندر میعاد {{response_days}} یوم اصل زرِ ثمن وصول کر کے مذکورہ جائیداد کا انتقال منجانب کے نام منتقل کر دیں؛ بصورتِ دیگر عدالتِ مجاز میں دعویٰ حقِ شفعہ دائر کیا جائے گا۔

دستخط شفیع (نوٹس دہندہ): ________________________
نام: {{preemptor_name}} ({{preemptor_cnic}})

گواہِ طلبِ اشہاد (1): {{witness_1_name}} (ولد {{witness_1_father}}، CNIC: {{witness_1_cnic}})    دستخط: ___________
گواہِ طلبِ اشہاد (2): {{witness_2_name}} (ولد {{witness_2_father}}، CNIC: {{witness_2_cnic}})    دستخط: ___________`,
    fields: [
      { id: 'f-nsn-date', label: 'Notice Date', label_ur: 'تاریخِ نوٹس', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-nsn-bn', label: 'Buyer (Vendee) Name', label_ur: 'مشتری (خریدار) کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-nsn-bf', label: 'Buyer Father Name', label_ur: 'ولدیت مشتری', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-nsn-ba', label: 'Buyer Address', label_ur: 'پتہ مشتری', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-nsn-pn', label: 'Pre-Emptor (Shafi) Name', label_ur: 'شفیع (نوٹس بھیجنے والے) کا نام', field_type: 'name', placeholder_key: 'preemptor_name', required: true },
      { id: 'f-nsn-pf', label: 'Pre-Emptor Father Name', label_ur: 'ولدیت شفیع', field_type: 'father_name', placeholder_key: 'preemptor_father', required: true },
      { id: 'f-nsn-pc', label: 'Pre-Emptor CNIC', label_ur: 'شناختی کارڈ شفیع', field_type: 'cnic', placeholder_key: 'preemptor_cnic', required: true },
      { id: 'f-nsn-pa', label: 'Pre-Emptor Address', label_ur: 'پتہ شفیع', field_type: 'address', placeholder_key: 'preemptor_address', required: true },
      { id: 'f-nsn-mz', label: 'Mauza / Village Name', label_ur: 'موضع / محلہ کا نام', field_type: 'short_text', placeholder_key: 'mauza_name', required: true },
      { id: 'f-nsn-pd', label: 'Sold Property Khasra & Area', label_ur: 'فروخت شدہ رقبہ و خسرہ تفصیل', field_type: 'long_text', placeholder_key: 'property_details', required: true },
      { id: 'f-nsn-kdt', label: 'Date of First Knowledge', label_ur: 'فروخت کا علم ہونے کی تاریخ', field_type: 'date', placeholder_key: 'knowledge_date', required: true },
      { id: 'f-nsn-ktm', label: 'Time of Knowledge', label_ur: 'وقتِ علم (مثلاً: دوپہر 2 بجے)', field_type: 'short_text', placeholder_key: 'knowledge_time', required: true },
      { id: 'f-nsn-kpl', label: 'Place of Knowledge', label_ur: 'مقامِ علم', field_type: 'short_text', placeholder_key: 'knowledge_place', required: true },
      { id: 'f-nsn-inf', label: 'Informer Name', label_ur: 'اطلاع دینے والے شخص کا نام', field_type: 'short_text', placeholder_key: 'informer_name', required: true },
      { id: 'f-nsn-sel', label: 'Original Seller Name', label_ur: 'سابقہ بائع (فروخت کنندہ) کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-nsn-ins', label: 'Sale Mutation / Registry No. & Amount', label_ur: 'انتقال / رجسٹری نمبر و تاریخ', field_type: 'short_text', placeholder_key: 'sale_instrument_details', required: true },
      { id: 'f-nsn-grd', label: 'Ground of Shufa (Sharik / Khalit / Jar)', label_ur: 'حقِ شفعہ کی بنیاد (شفیع شریک / شفیع خلیط / شفیع جار)', field_type: 'short_text', placeholder_key: 'shufa_ground', default_value: 'شفیع شریک و شفیع خلیط / متصل پڑوسی (جار)', required: true },
      { id: 'f-nsn-days', label: 'Notice Response Days', label_ur: 'جواب کے ایام', field_type: 'short_text', placeholder_key: 'response_days', default_value: '14', required: true },
      { id: 'f-nsn-w1n', label: 'Attesting Witness 1 Name', label_ur: 'گواہ 1 نام', field_type: 'short_text', placeholder_key: 'witness_1_name', required: true },
      { id: 'f-nsn-w1f', label: 'Witness 1 Father Name', label_ur: 'ولدیت گواہ 1', field_type: 'short_text', placeholder_key: 'witness_1_father', required: true },
      { id: 'f-nsn-w1c', label: 'Witness 1 CNIC', label_ur: 'شناختی کارڈ گواہ 1', field_type: 'cnic', placeholder_key: 'witness_1_cnic', required: true },
      { id: 'f-nsn-w2n', label: 'Attesting Witness 2 Name', label_ur: 'گواہ 2 نام', field_type: 'short_text', placeholder_key: 'witness_2_name', required: true },
      { id: 'f-nsn-w2f', label: 'Witness 2 Father Name', label_ur: 'ولدیت گواہ 2', field_type: 'short_text', placeholder_key: 'witness_2_father', required: true },
      { id: 'f-nsn-w2c', label: 'Witness 2 CNIC', label_ur: 'شناختی کارڈ گواہ 2', field_type: 'cnic', placeholder_key: 'witness_2_cnic', required: true },
    ],
  },
];
