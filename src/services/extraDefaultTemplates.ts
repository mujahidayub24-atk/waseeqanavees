import { LegalFormTemplate } from '../types';
import { MISSING_WORK_DRAFT_TEMPLATES } from './missingWorkDraftsTemplates';

const BASE_EXTRA_DEFAULT_LEGAL_TEMPLATES: LegalFormTemplate[] = [
  // ==========================================================================
  // FAMILY & INHERITANCE DEEDS (خاندانی و وراثتی دستاویزات)
  // ==========================================================================
  {
    id: 'tpl-fam-hibah',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-hibah',
    title: 'Gift Deed / Hiba Nama (Bilateral Declaration)',
    title_ur: 'ہبہ نامہ / تحفہ جائیداد (بلاعوض منتقلی)',
    description: 'Formal Hiba Nama (Gift Deed) by blood relative or donor transferring property/asset out of love and affection with possession handover.',
    description_ur: 'والدین سے اولاد یا خونی رشتہ دار کو بغیر کسی مالی عوض کے محبت و شفقت کی بنیاد پر جائیداد ہبہ (تحفہ) کرنے کا مکمل ہبہ نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

ہبہ نامہ / تحفہ جائیداد (اقرار نامہ ہبہ)

آج مورخہ {{date}} کو بمقام {{city}} یہ تحریر بطور ہبہ نامہ روبرو گواہان تحریر و تکمیل پاتی ہے:

واہب (تحفہ دینے والا): {{donor_name}} ولد/زوجہ {{donor_father}}، شناختی کارڈ نمبر {{donor_cnic}}، موبائل {{donor_mobile}}، ساکن {{donor_address}}۔
موہوب الیہ (تحفہ قبول کرنے والا): {{donee_name}} ولد/زوجہ {{donee_father}}، شناختی کارڈ نمبر {{donee_cnic}}، رشتہ {{relationship}}، ساکن {{donee_address}}۔

تفصیلِ جائیداد / شے موہوبہ:
{{property_details}}، رقبہ {{property_area}}، واقع {{property_location}}، حدود اربعہ: {{property_boundaries}}۔

اقرار و شرائطِ ہبہ:
1۔ یہ کہ واہب مندرجہ بالا جائیداد کا تنہا اور قانونی مالک و قابض ہے جو ہر قسم کے بار، رہن، قرض اور نزاع سے پاک ہے۔
2۔ یہ کہ واہب نے اپنی آزاد مرضی، ہوش و حواس اور خونی رشتہ / قلبی محبت ({{relationship}}) کے باعث مذکورہ جائیداد بلاعوض موہوب الیہ کے حق میں ہبہ (تحفہ) کر دی ہے، جسے موہوب الیہ نے بخوشی قبول کر لیا ہے (ایجاب و قبول مکمل)۔
3۔ یہ کہ واہب نے آج ہی موقع پر مذکورہ جائیداد کا مکمل و عملی قبضہ (Delivery of Possession) معہ جملہ حقوق و کاغذات موہوب الیہ کے حوالے کر دیا ہے۔
4۔ یہ کہ آئندہ واہب یا اس کے دیگر ورثاء کا اس ہبہ شدہ جائیداد سے کوئی حق یا دعویٰ باقی نہ رہے گا، اور موہوب الیہ متعلقہ ریونیو/سب رجسٹرار ریکارڈ میں انتقال و اندراج کرانے کا مکمل حقدار ہوگا۔

دستخط واہب: ______________________        دستخط قبول کنندہ (موہوب الیہ): ______________________
نام: {{donor_name}} ({{donor_cnic}})        نام: {{donee_name}} ({{donee_cnic}})

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-fh-city', label: 'City / Tehsil', label_ur: 'شہر / تحصیل', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-fh-dn', label: 'Donor Name (Wahib)', label_ur: 'واہب (تحفہ دینے والے) کا نام', field_type: 'name', placeholder_key: 'donor_name', required: true },
      { id: 'f-fh-df', label: 'Donor Father / Husband Name', label_ur: 'ولدیت / زوجیت واہب', field_type: 'father_name', placeholder_key: 'donor_father', required: true },
      { id: 'f-fh-dc', label: 'Donor CNIC', label_ur: 'شناختی کارڈ واہب', field_type: 'cnic', placeholder_key: 'donor_cnic', required: true },
      { id: 'f-fh-dm', label: 'Donor Mobile', label_ur: 'موبائل نمبر واہب', field_type: 'mobile', placeholder_key: 'donor_mobile', required: true },
      { id: 'f-fh-da', label: 'Donor Address', label_ur: 'پتہ واہب', field_type: 'address', placeholder_key: 'donor_address', required: true },
      { id: 'f-fh-en', label: 'Donee Name (Recipient)', label_ur: 'موہوب الیہ (وصول کنندہ) کا نام', field_type: 'name', placeholder_key: 'donee_name', required: true },
      { id: 'f-fh-ef', label: 'Donee Father / Husband Name', label_ur: 'ولدیت / زوجیت موہوب الیہ', field_type: 'father_name', placeholder_key: 'donee_father', required: true },
      { id: 'f-fh-ec', label: 'Donee CNIC', label_ur: 'شناختی کارڈ موہوب الیہ', field_type: 'cnic', placeholder_key: 'donee_cnic', required: true },
      { id: 'f-fh-rel', label: 'Blood / Family Relationship', label_ur: 'خونی یا خاندانی رشتہ', field_type: 'short_text', placeholder_key: 'relationship', placeholder_ur: 'مثلاً: حقیقی بیٹا / بیٹی / اہلیہ', required: true },
      { id: 'f-fh-ea', label: 'Donee Address', label_ur: 'پتہ موہوب الیہ', field_type: 'address', placeholder_key: 'donee_address', required: true },
      { id: 'f-fh-pd', label: 'Gifted Property Details (Khewat / Plot No)', label_ur: 'جائیداد کی تفصیل (پلاٹ / کھاتہ نمبر)', field_type: 'long_text', placeholder_key: 'property_details', required: true },
      { id: 'f-fh-pa', label: 'Area (Marla / Kanal / Sq.Ft)', label_ur: 'رقبہ (مرلہ / کنال)', field_type: 'short_text', placeholder_key: 'property_area', required: true },
      { id: 'f-fh-pl', label: 'Property Location / Mauza', label_ur: 'محل وقوع / موضع', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-fh-pb', label: 'Boundaries (Hudood Arbaa)', label_ur: 'حدود اربعہ (مشرق، مغرب، شمال، جنوب)', field_type: 'short_text', placeholder_key: 'property_boundaries', required: true },
      { id: 'f-fh-date', label: 'Execution Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-fam-relinquish',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-relinquish',
    title: 'Relinquishment of Inheritance / Dastbardari Nama',
    title_ur: 'دستبرداری حقِ ملکیت / ترکِ وراثت اقرار نامہ',
    description: 'Formal relinquishment deed by a legal heir surrendering share in inherited property in favour of co-heirs.',
    description_ur: 'موروثی جائیداد میں سے کسی وارث کا اپنا شرعی حصہ دیگر ورثاء کے حق میں خوشی و رضامندی سے چھوڑنے (دستبرداری) کا اقرار نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ دستبرداری حقِ ملکیت و ترکِ وراثت (دستبرداری نامہ)

آج مورخہ {{date}} کو بمقام {{city}} یہ تحریر دستبرداری تحریر کی جاتی ہے:

دستبردار کنندہ (وارث): {{releasor_name}} ولد/زوجہ {{releasor_father}}، شناختی کارڈ نمبر {{releasor_cnic}}، موبائل {{releasor_mobile}}، ساکن {{releasor_address}}۔
بحق (دیگر ورثاء / قابضین): {{beneficiaries_names}}۔

پس منظر و تفصیلِ جائیداد:
مرحوم {{deceased_name}} (مورث) کی وفات مورخہ {{deceased_death_date}} کے بعد مندرجہ ذیل موروثی جائیداد واقع {{property_location}}، رقبہ {{property_area}}، تفصیل {{property_details}}، شرعی ورثاء میں منتقل ہوئی۔

اقرارِ دستبرداری:
1۔ یہ کہ من مقر مرحوم {{deceased_name}} کا/کی قانونی و شرعی وارث ہے اور مذکورہ جائیداد میں اپنا {{share_description}} حقِ حصہ رکھتا ہے۔
2۔ یہ کہ من مقر نے بغیر کسی جبر، اکراہ یا دباؤ کے محض خاندانی یکجہتی و رضامندی (یا بمطابق تصفیہ {{consideration_note}}) کی بناء پر اپنا تمام تر شرعی و قانونی حصہ مندرجہ بالا جائیداد سے بحق {{beneficiaries_names}} ہمیشہ کے لیے ترک و دستبردار کر دیا ہے۔
3۔ یہ کہ آئندہ من مقر یا اس کی اولاد و ورثاء کا مذکورہ جائیداد یا اس کے منافع میں کوئی دعویٰ، حقِ شفعہ یا اعتراض قابلِ سماعت نہ ہوگا، اور متعلقہ محکمہ مال / نادرا وراثتی سرٹیفکیٹ و انتقالات میں یہ دستبرداری سند سمجھی جائے۔

دستخط / نشان انگوٹھا دستبردار کنندہ: ______________________
نام: {{releasor_name}} ({{releasor_cnic}})

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-fr-city', label: 'City', label_ur: 'شہر / تحصیل', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-fr-rn', label: 'Releasor (Heir) Name', label_ur: 'دستبردار ہونے والے وارث کا نام', field_type: 'name', placeholder_key: 'releasor_name', required: true },
      { id: 'f-fr-rf', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'releasor_father', required: true },
      { id: 'f-fr-rc', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'releasor_cnic', required: true },
      { id: 'f-fr-rm', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'releasor_mobile', required: true },
      { id: 'f-fr-ra', label: 'Residential Address', label_ur: 'رہائشی پتہ', field_type: 'address', placeholder_key: 'releasor_address', required: true },
      { id: 'f-fr-ben', label: 'Beneficiary Co-Heirs Names & CNICs', label_ur: 'جن ورثاء کے حق میں دستبرداری دی جا رہی ہے (نام و ولدیت)', field_type: 'long_text', placeholder_key: 'beneficiaries_names', required: true },
      { id: 'f-fr-dec', label: 'Deceased Ancestor Name (Mooris)', label_ur: 'مورثِ اعلیٰ (مرحوم) کا نام', field_type: 'name', placeholder_key: 'deceased_name', required: true },
      { id: 'f-fr-dd', label: 'Date of Death of Deceased', label_ur: 'مورث کی تاریخِ وفات', field_type: 'date', placeholder_key: 'deceased_death_date', required: true },
      { id: 'f-fr-pl', label: 'Property Location / Mauza / Sector', label_ur: 'جائیداد کا محل وقوع / موضع', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-fr-pa', label: 'Total Property Area', label_ur: 'کل رقبہ', field_type: 'short_text', placeholder_key: 'property_area', required: true },
      { id: 'f-fr-pd', label: 'Khewat / Khasra / Plot Details', label_ur: 'کھاتہ / خسرہ / پلاٹ نمبر کی تفصیل', field_type: 'long_text', placeholder_key: 'property_details', required: true },
      { id: 'f-fr-sh', label: 'Legal Share Description', label_ur: 'شرعی حصے کی تفصیل', field_type: 'short_text', placeholder_key: 'share_description', placeholder_ur: 'مثلاً: 1/6 شرعی حصہ', required: true },
      { id: 'f-fr-con', label: 'Settlement / Consideration Note', label_ur: 'بلاعوض یا تصفیہ رقم کی تفصیل', field_type: 'short_text', placeholder_key: 'consideration_note', default_value: 'خوشدلی و بلاعوض محبت', required: true },
      { id: 'f-fr-date', label: 'Execution Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-fam-partition',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-partition',
    title: 'Family Property Partition Deed (Taqseem Nama)',
    title_ur: 'خاندانی تقسیمِ جائیداد معاہدہ (تقسیم نامہ)',
    description: 'Bilateral/family partition settlement allocating specific rooms, floors, or plot shares among co-owners or brothers.',
    description_ur: 'مشترکہ خاندانی مکان یا اراضی کو بھائیوں، بہنوں یا مشترکہ مالکان کے مابین الگ الگ حصوں میں تقسیم کرنے کا مکمل معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

خاندانی معاہدہ تقسیمِ جائیداد (تقسیم نامہ باہمی)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ معاہدہ تقسیم جائیداد طے پایا:

فریق اول: {{party1_name}} ولد {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، ساکن {{party1_address}}۔
فریق دوم: {{party2_name}} ولد {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، ساکن {{party2_address}}۔
دیگر شریک فریقین (اگر ہوں): {{other_parties}}۔

مشترکہ جائیداد کی تفصیل:
{{joint_property_details}}، کل رقبہ {{total_area}}، واقع {{property_location}}۔

طے شدہ شرائطِ تقسیم:
1۔ حصہ فریق اول: {{party1_allotted_portion}}۔ فریق اول اس حصے کا تنہا مالک و قابض ہوگا۔
2۔ حصہ فریق دوم: {{party2_allotted_portion}}۔ فریق دوم اس حصے کا تنہا مالک و قابض ہوگا۔
3۔ مشترکہ راستہ، سیڑھیاں و یوٹیلیٹیز: {{common_passages_utilities}}۔
4۔ اضافی مالی تصفیہ (اگر کسی حصے کی قیمت میں فرق ہو): {{equalization_amount_note}}۔
5۔ یہ کہ فریقین نے اپنے اپنے حصوں پر موقع پر قبضہ سنبھال لیا ہے اور آئندہ کوئی فریق دوسرے کے مختص کردہ حصے میں مداخلت نہ کرے گا۔

دستخط فریق اول: ______________________        دستخط فریق دوم: ______________________
نام: {{party1_name}}                          نام: {{party2_name}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-fp-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-fp-p1n', label: 'First Co-Owner Name', label_ur: 'فریق اول کا نام', field_type: 'name', placeholder_key: 'party1_name', required: true },
      { id: 'f-fp-p1f', label: 'First Co-Owner Father Name', label_ur: 'ولدیت فریق اول', field_type: 'father_name', placeholder_key: 'party1_father', required: true },
      { id: 'f-fp-p1c', label: 'First Co-Owner CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'party1_cnic', required: true },
      { id: 'f-fp-p1a', label: 'First Co-Owner Address', label_ur: 'پتہ فریق اول', field_type: 'address', placeholder_key: 'party1_address', required: true },
      { id: 'f-fp-p2n', label: 'Second Co-Owner Name', label_ur: 'فریق دوم کا نام', field_type: 'name', placeholder_key: 'party2_name', required: true },
      { id: 'f-fp-p2f', label: 'Second Co-Owner Father Name', label_ur: 'ولدیت فریق دوم', field_type: 'father_name', placeholder_key: 'party2_father', required: true },
      { id: 'f-fp-p2c', label: 'Second Co-Owner CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'party2_cnic', required: true },
      { id: 'f-fp-p2a', label: 'Second Co-Owner Address', label_ur: 'پتہ فریق دوم', field_type: 'address', placeholder_key: 'party2_address', required: true },
      { id: 'f-fp-oth', label: 'Other Co-Heirs (Optional)', label_ur: 'دیگر شریک ورثاء (اگر ہوں)', field_type: 'short_text', placeholder_key: 'other_parties', default_value: 'کوئی نہیں / صرف مذکورہ بالا فریقین', required: false },
      { id: 'f-fp-jpd', label: 'Joint Property Full Description', label_ur: 'مشترکہ جائیداد کی مکمل تفصیل', field_type: 'long_text', placeholder_key: 'joint_property_details', required: true },
      { id: 'f-fp-area', label: 'Total Area', label_ur: 'کل رقبہ', field_type: 'short_text', placeholder_key: 'total_area', required: true },
      { id: 'f-fp-loc', label: 'Location / Address', label_ur: 'محل وقوع', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-fp-al1', label: 'Allotted Portion to Party 1', label_ur: 'فریق اول کے حصے میں آنے والی جائیداد / منزل', field_type: 'long_text', placeholder_key: 'party1_allotted_portion', required: true },
      { id: 'f-fp-al2', label: 'Allotted Portion to Party 2', label_ur: 'فریق دوم کے حصے میں آنے والی جائیداد / منزل', field_type: 'long_text', placeholder_key: 'party2_allotted_portion', required: true },
      { id: 'f-fp-com', label: 'Common Passages, Stairs & Utility Meters', label_ur: 'مشترکہ راستہ، سیڑھیاں اور بجلی/گیس میٹرز کی تقسیم', field_type: 'short_text', placeholder_key: 'common_passages_utilities', required: true },
      { id: 'f-fp-eq', label: 'Value Equalization Payment (If any)', label_ur: 'اضافی مالی فرق / ادائیگی (اگر طے ہوئی ہو)', field_type: 'short_text', placeholder_key: 'equalization_amount_note', default_value: 'دونوں حصے برابر قیمت کے تسلیم کیے گئے ہیں', required: true },
      { id: 'f-fp-date', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-fam-will',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-will',
    title: 'Last Will & Testament (Wasiyat Nama)',
    title_ur: 'وصیت نامہ (آخری خواہش و انتظامِ ترکہ)',
    description: 'Lawful Pakistani/Islamic Wasiyat Nama (respecting 1/3rd bequeathable limit for non-heirs & trustee instructions).',
    description_ur: 'شرعی اصولوں (ایک تہائی تک غیر وارث یا رفاہی وصیت، یا اولاد کو انتظام و کفالت کی ہدایات) کے مطابق باضابطہ وصیت نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

وصیت نامہ (بصورتِ بقائمی ہوش و حواس)

منکہ {{testator_name}} ولد/زوجہ {{testator_father}}، عمر تقریباً {{testator_age}} سال، شناختی کارڈ نمبر {{testator_cnic}}، مذہب {{religion}}، ساکن {{testator_address}} کا/کی ہوں۔

بغرضِ تحریرِ وصیت نامہ ہٰذا اپنے پورے ہوش و حواس، تندرستی و آزاد مرضی سے تحریر کرتا/کرتی ہوں کہ:
1۔ یہ کہ زندگی اور موت اللہ تعالیٰ کے اختیار میں ہے، لہٰذا میں اپنی حیات ہی میں اپنے بعد قرضوں کی ادائیگی، تجہیز و تکفین اور اثاثہ جات کے انتظام کے لیے یہ وصیت نامہ تحریر کر رہا ہوں۔
2۔ واجب الادا قرض و امانت: میری وفات کے بعد سب سے پہلے میرے ذمے کوئی قرض یا امانت ہو (تفصیل: {{debts_and_trusts}}) تو میرے ترکہ سے ادا کی جائے۔
3۔ وصیت (تا حدِ 1/3 ثلث مال): میں اپنے کل منقولہ و غیر منقولہ ترکہ کے {{bequest_fraction}} حصے (جو شرعی حد ایک تہائی سے متجاوز نہیں) کے متعلق وصیت کرتا ہوں کہ وہ {{beneficiary_details}} کو دیا جائے یا {{charity_purpose}} میں صرف کیا جائے۔
4۔ بقیہ جائیداد و اثاثہ جات ({{estate_details}}) میری وفات کے بعد میرے تمام قانونی و شرعی ورثاء میں اسلامی قانونِ وراثت کے مطابق تقسیم ہوں گے۔
5۔ وصی / نگرانِ وصیت (Executor): میں {{executor_name}} ({{executor_cnic}}) کو اس وصیت نامے پر عملدرآمد کا نگران مقرر کرتا ہوں۔

دستخط و نشان انگوٹھا موصی (وصیت کنندہ): ______________________
نام: {{testator_name}} ({{testator_cnic}}) · تاریخ: {{date}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-fw-tn', label: 'Testator Name', label_ur: 'وصیت کنندہ کا نام', field_type: 'name', placeholder_key: 'testator_name', required: true },
      { id: 'f-fw-tf', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'testator_father', required: true },
      { id: 'f-fw-age', label: 'Age (Years)', label_ur: 'عمر (سال)', field_type: 'short_text', placeholder_key: 'testator_age', required: true },
      { id: 'f-fw-tc', label: 'CNIC', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'testator_cnic', required: true },
      { id: 'f-fw-rel', label: 'Religion', label_ur: 'مذہب', field_type: 'short_text', placeholder_key: 'religion', default_value: 'اسلام', required: true },
      { id: 'f-fw-ta', label: 'Address', label_ur: 'مکمل پتہ', field_type: 'address', placeholder_key: 'testator_address', required: true },
      { id: 'f-fw-deb', label: 'Debts / Trusts to Settle First', label_ur: 'قرضہ یا امانت کی ادائیگی کی تفصیل', field_type: 'short_text', placeholder_key: 'debts_and_trusts', default_value: 'اگر کوئی قرض ثابت ہو تو ترکہ سے ادا کیا جائے', required: true },
      { id: 'f-fw-frac', label: 'Bequeathed Portion (Max 1/3rd)', label_ur: 'وصیت کا حصہ (زیادہ سے زیادہ 1/3)', field_type: 'short_text', placeholder_key: 'bequest_fraction', default_value: 'ایک تہائی (1/3)', required: true },
      { id: 'f-fw-ben', label: 'Bequest Recipient / Welfare Institution', label_ur: 'وصیت وصول کنندہ (غیر وارث یا فلاحی ادارہ)', field_type: 'short_text', placeholder_key: 'beneficiary_details', required: true },
      { id: 'f-fw-char', label: 'Specific Purpose / Condition', label_ur: 'مخصوص مقصد یا ہدایت', field_type: 'short_text', placeholder_key: 'charity_purpose', required: true },
      { id: 'f-fw-est', label: 'Main Properties / Accounts Summary', label_ur: 'موجودہ جائیداد و اثاثوں کا خلاصہ', field_type: 'long_text', placeholder_key: 'estate_details', required: true },
      { id: 'f-fw-exn', label: 'Executor Name', label_ur: 'نگرانِ وصیت (Executor) کا نام', field_type: 'name', placeholder_key: 'executor_name', required: true },
      { id: 'f-fw-exc', label: 'Executor CNIC', label_ur: 'نگرانِ وصیت کا شناختی کارڈ', field_type: 'cnic', placeholder_key: 'executor_cnic', required: true },
      { id: 'f-fw-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-fam-khula',
    category_id: 'cat-family',
    subcategory_id: 'sub-fam-khula',
    title: 'Divorce / Khula, Haq Mehr & Custody Settlement',
    title_ur: 'طلاق، خلع، حقِ مہر، سامانِ جہیز و کفالت تصفیہ نامہ',
    description: 'Mutual family separation settlement covering Haq Mehr, dowry items return, iddat maintenance, and child visitation.',
    description_ur: 'طلاق یا خلع کے موقع پر حقِ مہر، سامانِ جہیز کی واپسی، عدت خرچہ اور بچوں کی کفالت و ملاقات کا باہمی تحریری تصفیہ نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

تحریری معاہدہ تصفیہ حقِ مہر، سامانِ جہیز، عدت و حضانتِ اطفال

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین معزز پنچایت / خاندانی عمائدین کی موجودگی میں یہ تصفیہ نامہ طے پایا:

فریق اول (سابقہ شوہر): {{husband_name}} ولد {{husband_father}}، شناختی کارڈ نمبر {{husband_cnic}}، ساکن {{husband_address}}۔
فریق دوم (سابقہ اہلیہ): {{wife_name}} بنت {{wife_father}}، شناختی کارڈ نمبر {{wife_cnic}}، ساکن {{wife_address}}۔

تصفیہ کی تفصیل و شرائط:
1۔ نکاح و علیحدگی: فریقین کا نکاح مورخہ {{nikah_date}} کو ہوا تھا، جو اب باہمی مشورے / قانونی طریقے ({{separation_mode}}) سے ختم ہو چکا ہے۔
2۔ حقِ مہر و عدت خرچہ: فریق اول نے حقِ مہر و عدت کے مد میں مبلغ {{haq_mehr_amount_pkr}} روپے ({{haq_mehr_amount_pkr_words_ur}}) بذریعہ {{payment_mode}} فریق دوم کو ادا کر دیے ہیں (یا فریق دوم نے رضامندی سے معاف/وصول کر لیے ہیں)۔
3۔ سامانِ جہیز و طلائی زیور: فریق دوم کا جملہ سامانِ جہیز و زیور بمطابق فہرست {{dowry_settlement_note}} حوالے کر دیا گیا ہے اور اس ضمن میں کوئی دعویٰ باقی نہیں۔
4۔ بچوں کی کفالت و ملاقات (Custody & Visitation): {{children_custody_terms}}۔ ماہانہ خرچہ برائے اطفال مبلغ {{child_maintenance_pkr}} روپے طے پایا ہے۔
5۔ آئندہ تمام سول، فیملی عدالت یا یونین کونسل کارروائی اس معاہدے کے مطابق یکسو و ختم تصور ہوگی۔

دستخط فریق اول: ______________________        دستخط فریق دوم: ______________________
نام: {{husband_name}}                         نام: {{wife_name}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-fk-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-fk-hn', label: 'Husband Full Name', label_ur: 'شوہر کا نام', field_type: 'name', placeholder_key: 'husband_name', required: true },
      { id: 'f-fk-hf', label: 'Husband Father Name', label_ur: 'ولدیت شوہر', field_type: 'father_name', placeholder_key: 'husband_father', required: true },
      { id: 'f-fk-hc', label: 'Husband CNIC', label_ur: 'شناختی کارڈ شوہر', field_type: 'cnic', placeholder_key: 'husband_cnic', required: true },
      { id: 'f-fk-ha', label: 'Husband Address', label_ur: 'پتہ شوہر', field_type: 'address', placeholder_key: 'husband_address', required: true },
      { id: 'f-fk-wn', label: 'Wife Full Name', label_ur: 'اہلیہ کا نام', field_type: 'name', placeholder_key: 'wife_name', required: true },
      { id: 'f-fk-wf', label: 'Wife Father Name', label_ur: 'ولدیت اہلیہ', field_type: 'father_name', placeholder_key: 'wife_father', required: true },
      { id: 'f-fk-wc', label: 'Wife CNIC', label_ur: 'شناختی کارڈ اہلیہ', field_type: 'cnic', placeholder_key: 'wife_cnic', required: true },
      { id: 'f-fk-wa', label: 'Wife Address', label_ur: 'پتہ اہلیہ', field_type: 'address', placeholder_key: 'wife_address', required: true },
      { id: 'f-fk-nd', label: 'Nikah Date', label_ur: 'تاریخ نکاح', field_type: 'date', placeholder_key: 'nikah_date', required: true },
      { id: 'f-fk-sm', label: 'Mode of Separation', label_ur: 'نوعیت علیحدگی (طلاق / خلع / مبارات)', field_type: 'short_text', placeholder_key: 'separation_mode', required: true },
      { id: 'f-fk-hm', label: 'Haq Mehr / Settlement Amount (PKR)', label_ur: 'تصفیہ حقِ مہر / عدت رقم (روپے)', field_type: 'amount', placeholder_key: 'haq_mehr_amount_pkr', required: true },
      { id: 'f-fk-pm', label: 'Payment Method', label_ur: 'طریقہ ادائیگی (نقد / چیک / معافی)', field_type: 'short_text', placeholder_key: 'payment_mode', required: true },
      { id: 'f-fk-dw', label: 'Dowry & Gold Jewellery Settlement', label_ur: 'سامانِ جہیز و زیورات کا تصفیہ', field_type: 'long_text', placeholder_key: 'dowry_settlement_note', required: true },
      { id: 'f-fk-cc', label: 'Children Custody & Visitation Schedule', label_ur: 'بچوں کی حضانت و ملاقات کا شیڈول', field_type: 'long_text', placeholder_key: 'children_custody_terms', required: true },
      { id: 'f-fk-cm', label: 'Monthly Child Maintenance (PKR)', label_ur: 'ماہانہ خرچہ اطفال (روپے)', field_type: 'amount', placeholder_key: 'child_maintenance_pkr', default_value: '0', required: true },
      { id: 'f-fk-date', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },

  // ==========================================================================
  // CONSTRUCTION, LAND & MORTGAGE (تعمیراتی، زرعی اور رہن معاہدات)
  // ==========================================================================
  {
    id: 'tpl-land-construction',
    category_id: 'cat-land-construction',
    subcategory_id: 'sub-land-construction',
    title: 'Building / House Construction Contractor Agreement',
    title_ur: 'ٹھیکہ داری و مکان تعمیر معاہدہ (معہ میٹریل / لیبر ریٹ)',
    description: 'Comprehensive construction contract with rate per sq.ft, material specifications, stage-wise payment milestones, and completion deadline.',
    description_ur: 'مکان یا کمرشل عمارت کی تعمیر کا مکمل معاہدہ، فی مربع فٹ ریٹ، میٹریل کی قسم، مرحلہ وار ادائیگی اور تکمیل کی مدت سمیت۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ ٹھیکہ داری برائے تعمیرِ عمارت / مکان

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ تعمیراتی معاہدہ طے پایا:

مالکِ جائیداد (فریق اول): {{owner_name}} ولد {{owner_father}}، شناختی کارڈ نمبر {{owner_cnic}}، موبائل {{owner_mobile}}، ساکن {{owner_address}}۔
ٹھیکیدار (فریق دوم): {{contractor_name}} ولد {{contractor_father}}، شناختی کارڈ نمبر {{contractor_cnic}}، موبائل {{contractor_mobile}}، ساکن {{contractor_address}}۔

مقامِ تعمیر و ریٹ:
پلاٹ / سائٹ کا پتہ: {{site_address}}، کل زیرِ تعمیر رقبہ تقریباً {{covered_area_sqft}} مربع فٹ۔
معاہدہ کی نوعیت: {{contract_scope}}، طے شدہ ریٹ: مبلغ {{rate_per_sqft}} روپے فی مربع فٹ (تخمینی کل مالیت {{total_contract_pkr}} روپے / {{total_contract_pkr_words_ur}})۔

تعمیراتی شرائط:
1۔ مدتِ تکمیل: ٹھیکیدار کام مورخہ {{start_date}} سے شروع کر کے {{completion_months}} ماہ کے اندر بمطابق نقشہ مکمل کر کے چابیاں مالک کے حوالے کرے گا۔
2۔ معیارِ میٹریل و مستری کام: {{material_specs}}۔ ناقص میٹریل یا غلط چنائی کی صورت میں ٹھیکیدار اپنے خرچ پر مرمت کا پابند ہوگا۔
3۔ مرحلہ وار ادائیگی (Payment Schedule): {{payment_milestones}}۔
4۔ مزدوروں کی حفاظت: سائٹ پر لیبر و مستریوں کے تحفظ اور اجرت کی ادائیگی کی مکمل ذمہ داری ٹھیکیدار پر ہوگی۔
5۔ کام ادھورا چھوڑنے یا غیر ضروری تاخیر کی صورت میں مالک کو حق ہوگا کہ بقایا کام دوسرے ٹھیکیدار سے کروائے۔

دستخط مالک (فریق اول): ______________________    دستخط ٹھیکیدار (فریق دوم): ______________________
نام: {{owner_name}}                              نام: {{contractor_name}}

گواہ شد (1): ________________________            گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-lc-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-lc-on', label: 'Owner Name', label_ur: 'مالک کا نام', field_type: 'name', placeholder_key: 'owner_name', required: true },
      { id: 'f-lc-of', label: 'Owner Father Name', label_ur: 'ولدیت مالک', field_type: 'father_name', placeholder_key: 'owner_father', required: true },
      { id: 'f-lc-oc', label: 'Owner CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'owner_cnic', required: true },
      { id: 'f-lc-om', label: 'Owner Mobile', label_ur: 'موبائل مالک', field_type: 'mobile', placeholder_key: 'owner_mobile', required: true },
      { id: 'f-lc-oa', label: 'Owner Address', label_ur: 'پتہ مالک', field_type: 'address', placeholder_key: 'owner_address', required: true },
      { id: 'f-lc-cn', label: 'Contractor Name', label_ur: 'ٹھیکیدار کا نام', field_type: 'name', placeholder_key: 'contractor_name', required: true },
      { id: 'f-lc-cf', label: 'Contractor Father Name', label_ur: 'ولدیت ٹھیکیدار', field_type: 'father_name', placeholder_key: 'contractor_father', required: true },
      { id: 'f-lc-cc', label: 'Contractor CNIC', label_ur: 'شناختی کارڈ ٹھیکیدار', field_type: 'cnic', placeholder_key: 'contractor_cnic', required: true },
      { id: 'f-lc-cm', label: 'Contractor Mobile', label_ur: 'موبائل ٹھیکیدار', field_type: 'mobile', placeholder_key: 'contractor_mobile', required: true },
      { id: 'f-lc-ca', label: 'Contractor Address', label_ur: 'پتہ ٹھیکیدار', field_type: 'address', placeholder_key: 'contractor_address', required: true },
      { id: 'f-lc-sa', label: 'Construction Site / Plot Address', label_ur: 'زیر تعمیر پلاٹ کا پتہ', field_type: 'address', placeholder_key: 'site_address', required: true },
      { id: 'f-lc-sqft', label: 'Covered Area (Sq.Ft)', label_ur: 'زیر تعمیر رقبہ (مربع فٹ)', field_type: 'short_text', placeholder_key: 'covered_area_sqft', required: true },
      { id: 'f-lc-sc', label: 'Contract Type (Grey Structure / Turnkey / Labour)', label_ur: 'معاہدے کی قسم (گرے اسٹرکچر معہ میٹریل / صرف لیبر)', field_type: 'dropdown', placeholder_key: 'contract_scope', options: ['Grey Structure (With Material)', 'Turnkey Complete (With Material)', 'Labour Rate Only'], options_ur: ['گرے اسٹرکچر معہ میٹریل', 'مکمل چابی حوالگی معہ میٹریل', 'صرف لیبر ریٹ (بغیر میٹریل)'], default_value: 'گرے اسٹرکچر معہ میٹریل', required: true },
      { id: 'f-lc-rate', label: 'Rate per Sq.Ft (PKR)', label_ur: 'فی مربع فٹ ریٹ (روپے)', field_type: 'amount', placeholder_key: 'rate_per_sqft', required: true },
      { id: 'f-lc-tot', label: 'Estimated Total Contract Value (PKR)', label_ur: 'تخمینی کل معاہدہ رقم (روپے)', field_type: 'amount', placeholder_key: 'total_contract_pkr', required: true },
      { id: 'f-lc-sd', label: 'Work Start Date', label_ur: 'کام شروع کرنے کی تاریخ', field_type: 'date', placeholder_key: 'start_date', required: true },
      { id: 'f-lc-mon', label: 'Completion Period (Months)', label_ur: 'تکمیل کی مدت (ماہ)', field_type: 'short_text', placeholder_key: 'completion_months', default_value: '6', required: true },
      { id: 'f-lc-mat', label: 'Material Brands & Quality Specs', label_ur: 'اینٹ، سیمنٹ، سریا اور میٹریل کی تفصیل', field_type: 'long_text', placeholder_key: 'material_specs', required: true },
      { id: 'f-lc-pay', label: 'Stage-Wise Payment Milestones', label_ur: 'مرحلہ وار ادائیگی شیڈول (بنیاد، لنٹر، پلستر وغیرہ)', field_type: 'long_text', placeholder_key: 'payment_milestones', required: true },
      { id: 'f-lc-date', label: 'Agreement Date', label_ur: 'تاریخ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-land-agri',
    category_id: 'cat-land-construction',
    subcategory_id: 'sub-land-agri',
    title: 'Agricultural Land Lease / Patta Nama (Theka)',
    title_ur: 'زرعی اراضی پٹہ / سالانہ ٹھیکہ معاہدہ',
    description: 'Agricultural land tenancy/patta contract covering Acre/Killa details, annual theka, canal irrigation turns (warabandi), and soil condition.',
    description_ur: 'زرعی رقبہ سالانہ یا ششماہی ٹھیکہ (پٹہ) پر دینے کا معاہدہ بمعہ کھیوٹ، خسرہ، نہری پانی (وارہ بندی) اور فصل کی شرائط۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ پٹہ / سالانہ ٹھیکہ زرعی اراضی

آج مورخہ {{date}} کو بمقام {{tehsil_district}} فریقینِ ذیل کے مابین یہ پٹہ نامہ زرعی اراضی طے پایا:

مالک اراضی (پٹہ دہندہ): {{landlord_name}} ولد {{landlord_father}}، شناختی کارڈ نمبر {{landlord_cnic}}، موبائل {{landlord_mobile}}، ساکن {{landlord_address}}۔
کاشتکار / پٹہ دار (ٹھیکیدار): {{tenant_name}} ولد {{tenant_father}}، شناختی کارڈ نمبر {{tenant_cnic}}، موبائل {{tenant_mobile}}، ساکن {{tenant_address}}۔

زرعی رقبہ کی تفصیل:
موضع {{mauza_name}}، تحصیل و ضلع {{tehsil_district}}، کھیوٹ / کھتونی {{khewat_khatooni}}، کل رقبہ {{land_area_acres}} ایکڑ/مرلہ۔

شرائطِ پٹہ و ٹھیکہ:
1۔ مدتِ پٹہ: یہ ٹھیکہ مورخہ {{start_date}} تا {{end_date}} برائے مدت {{lease_years}} سال (فصل خریف و ربیع) کے لیے طے پایا ہے۔
2۔ سالانہ ٹھیکہ رقم: کل سالانہ ٹھیکہ مبلغ {{annual_theka_pkr}} روپے ({{annual_theka_pkr_words_ur}}) فی ایکڑ/کل طے پایا ہے، جس میں سے پیشگی مبلغ {{advance_paid_pkr}} روپے وصول ہو چکے ہیں اور بقیہ ادائیگی {{balance_schedule}} کو ہوگی۔
3۔ نہری پانی و ٹیوب ویل: رقبہ کے ہمراہ نہری پانی کی وارہ بندی اور ٹیوب ویل کا استعمال {{irrigation_terms}} کے مطابق پٹہ دار کا حق ہوگا، بجلی/ڈیزل بل پٹہ دار ادا کرے گا۔
4۔ پٹہ دار زمین کی حدود و بنے برقرار رکھے گا اور بغیر اجازت مٹی یا درخت فروخت نہیں کرے گا۔ مدت ختم ہونے پر زمین ہموار کر کے مالک کے حوالے کرے گا۔

دستخط مالک اراضی: ______________________        دستخط پٹہ دار / کاشتکار: ______________________
نام: {{landlord_name}}                           نام: {{tenant_name}}

گواہ شد (1): ________________________            گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-la-td', label: 'Tehsil & District', label_ur: 'تحصیل و ضلع', field_type: 'short_text', placeholder_key: 'tehsil_district', required: true },
      { id: 'f-la-ln', label: 'Landlord Name', label_ur: 'مالک اراضی کا نام', field_type: 'name', placeholder_key: 'landlord_name', required: true },
      { id: 'f-la-lf', label: 'Landlord Father Name', label_ur: 'ولدیت مالک', field_type: 'father_name', placeholder_key: 'landlord_father', required: true },
      { id: 'f-la-lc', label: 'Landlord CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'landlord_cnic', required: true },
      { id: 'f-la-lm', label: 'Landlord Mobile', label_ur: 'موبائل مالک', field_type: 'mobile', placeholder_key: 'landlord_mobile', required: true },
      { id: 'f-la-la', label: 'Landlord Address', label_ur: 'پتہ مالک', field_type: 'address', placeholder_key: 'landlord_address', required: true },
      { id: 'f-la-tn', label: 'Cultivator / Lessee Name', label_ur: 'پٹہ دار / کاشتکار کا نام', field_type: 'name', placeholder_key: 'tenant_name', required: true },
      { id: 'f-la-tf', label: 'Cultivator Father Name', label_ur: 'ولدیت پٹہ دار', field_type: 'father_name', placeholder_key: 'tenant_father', required: true },
      { id: 'f-la-tc', label: 'Cultivator CNIC', label_ur: 'شناختی کارڈ پٹہ دار', field_type: 'cnic', placeholder_key: 'tenant_cnic', required: true },
      { id: 'f-la-tm', label: 'Cultivator Mobile', label_ur: 'موبائل پٹہ دار', field_type: 'mobile', placeholder_key: 'tenant_mobile', required: true },
      { id: 'f-la-ta', label: 'Cultivator Address', label_ur: 'پتہ پٹہ دار', field_type: 'address', placeholder_key: 'tenant_address', required: true },
      { id: 'f-la-mz', label: 'Mauza / Chak Name', label_ur: 'موضع / چک نمبر', field_type: 'short_text', placeholder_key: 'mauza_name', required: true },
      { id: 'f-la-kh', label: 'Khewat / Khatooni / Khasra Nos.', label_ur: 'کھیوٹ / کھتونی / مربع و خسرہ نمبر', field_type: 'short_text', placeholder_key: 'khewat_khatooni', required: true },
      { id: 'f-la-ar', label: 'Total Cultivable Area (Acres / Kanals)', label_ur: 'رقبہ (ایکڑ / کنال)', field_type: 'short_text', placeholder_key: 'land_area_acres', required: true },
      { id: 'f-la-sd', label: 'Lease Start Date', label_ur: 'تاریخِ آغاز', field_type: 'date', placeholder_key: 'start_date', required: true },
      { id: 'f-la-ed', label: 'Lease End Date', label_ur: 'تاریخِ اختتام', field_type: 'date', placeholder_key: 'end_date', required: true },
      { id: 'f-la-yr', label: 'Duration (Years)', label_ur: 'مدت (سال)', field_type: 'short_text', placeholder_key: 'lease_years', default_value: '1', required: true },
      { id: 'f-la-amt', label: 'Annual Theka Amount (PKR)', label_ur: 'کل سالانہ ٹھیکہ رقم (روپے)', field_type: 'amount', placeholder_key: 'annual_theka_pkr', required: true },
      { id: 'f-la-adv', label: 'Advance Paid (PKR)', label_ur: 'پیشگی وصول شدہ رقم (روپے)', field_type: 'amount', placeholder_key: 'advance_paid_pkr', required: true },
      { id: 'f-la-bal', label: 'Balance Payment Schedule', label_ur: 'بقایا ادائیگی کا وقت / فصل', field_type: 'short_text', placeholder_key: 'balance_schedule', required: true },
      { id: 'f-la-irr', label: 'Canal Warabandi & Tubewell Terms', label_ur: 'نہری پانی و ٹیوب ویل کی شرائط', field_type: 'short_text', placeholder_key: 'irrigation_terms', required: true },
      { id: 'f-la-date', label: 'Execution Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-land-exchange',
    category_id: 'cat-land-construction',
    subcategory_id: 'sub-land-exchange',
    title: 'Property / Land Exchange Deed (Tabadla Nama)',
    title_ur: 'معاہدہ تبادلہ اراضی و جائیداد (تبادلہ نامہ)',
    description: 'Mutual property swap/exchange deed (Tabadla) between two owners detailing both properties and any top-up cash equalization.',
    description_ur: 'دو مالکان کے مابین آپس میں پلاٹ یا زرعی اراضی کے تبادلہ (ادلا بدلی) کا معاہدہ بمعہ اضافی رقمِ فرق (اگر ہو)۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ تبادلہ جائیداد / اراضی (تبادلہ نامہ)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ تبادلہ نامہ طے پایا:

فریق اول: {{party1_name}} ولد {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، ساکن {{party1_address}}۔
فریق دوم: {{party2_name}} ولد {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، ساکن {{party2_address}}۔

جائیداد نمبر (1) ملکیتی فریق اول: {{property1_details}} (رقبہ: {{property1_area}})، واقع {{property1_location}}۔
جائیداد نمبر (2) ملکیتی فریق دوم: {{property2_details}} (رقبہ: {{property2_area}})، واقع {{property2_location}}۔

شرائطِ تبادلہ:
1۔ فریقین نے اپنی آزاد مرضی سے جائیداد نمبر (1) کا تبادلہ جائیداد نمبر (2) سے کر لیا ہے۔
2۔ مالیت کا فرق / اضافی رقم: {{cash_difference_terms}}۔
3۔ دونوں فریقین نے آج موقع پر ایک دوسرے کو اپنی اپنی متبادل جائیداد کا قانونی و عملی قبضہ معہ کاغذاتِ ملکیت سونپ دیا ہے۔
4۔ ہر فریق اپنی سابقہ ملکیتی جائیداد کے ماضی کے تمام واجبات، ٹیکسز اور قانونی نقائص کا خود ذمہ دار ہوگا۔

دستخط فریق اول: ______________________        دستخط فریق دوم: ______________________
نام: {{party1_name}}                          نام: {{party2_name}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-le-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-le-p1n', label: 'Party 1 Name', label_ur: 'فریق اول کا نام', field_type: 'name', placeholder_key: 'party1_name', required: true },
      { id: 'f-le-p1f', label: 'Party 1 Father Name', label_ur: 'ولدیت فریق اول', field_type: 'father_name', placeholder_key: 'party1_father', required: true },
      { id: 'f-le-p1c', label: 'Party 1 CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'party1_cnic', required: true },
      { id: 'f-le-p1a', label: 'Party 1 Address', label_ur: 'پتہ فریق اول', field_type: 'address', placeholder_key: 'party1_address', required: true },
      { id: 'f-le-p2n', label: 'Party 2 Name', label_ur: 'فریق دوم کا نام', field_type: 'name', placeholder_key: 'party2_name', required: true },
      { id: 'f-le-p2f', label: 'Party 2 Father Name', label_ur: 'ولدیت فریق دوم', field_type: 'father_name', placeholder_key: 'party2_father', required: true },
      { id: 'f-le-p2c', label: 'Party 2 CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'party2_cnic', required: true },
      { id: 'f-le-p2a', label: 'Party 2 Address', label_ur: 'پتہ فریق دوم', field_type: 'address', placeholder_key: 'party2_address', required: true },
      { id: 'f-le-pr1', label: 'Property 1 Details (Party 1)', label_ur: 'پہلی جائیداد کی تفصیل (فریق اول کی)', field_type: 'long_text', placeholder_key: 'property1_details', required: true },
      { id: 'f-le-pa1', label: 'Property 1 Area', label_ur: 'پہلی جائیداد کا رقبہ', field_type: 'short_text', placeholder_key: 'property1_area', required: true },
      { id: 'f-le-pl1', label: 'Property 1 Location', label_ur: 'پہلی جائیداد کا محل وقوع', field_type: 'address', placeholder_key: 'property1_location', required: true },
      { id: 'f-le-pr2', label: 'Property 2 Details (Party 2)', label_ur: 'دوسری جائیداد کی تفصیل (فریق دوم کی)', field_type: 'long_text', placeholder_key: 'property2_details', required: true },
      { id: 'f-le-pa2', label: 'Property 2 Area', label_ur: 'دوسری جائیداد کا رقبہ', field_type: 'short_text', placeholder_key: 'property2_area', required: true },
      { id: 'f-le-pl2', label: 'Property 2 Location', label_ur: 'دوسری جائیداد کا محل وقوع', field_type: 'address', placeholder_key: 'property2_location', required: true },
      { id: 'f-le-diff', label: 'Cash Difference / Equalization Payment', label_ur: 'رقم کا فرق (اگر کوئی فریق اضافی رقم ادا کرے)', field_type: 'short_text', placeholder_key: 'cash_difference_terms', default_value: 'برابر تبادلہ، کسی اضافی رقم کا لین دین باقی نہیں', required: true },
      { id: 'f-le-date', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-land-mortgage',
    category_id: 'cat-land-construction',
    subcategory_id: 'sub-land-mortgage',
    title: 'Mortgage / Collateral Security Deed (Rahn Nama)',
    title_ur: 'رہن نامہ / گروی معاہدہ (معہ قبضہ یا کاغذات ضمانت)',
    description: 'Bilateral Rahn Nama pledging property or original title documents as collateral security against a private loan.',
    description_ur: 'قرض کی واپسی کی ضمانت کے طور پر جائیداد یا اصل رجسٹری/فائل رہن (گروی) رکھنے کا باضابطہ معاہدہ رہن نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ رہن نامہ / گروی ضمانت نامہ

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ رہن نامہ تحریر پایا:

راہن (مقروض / جائیداد گروی رکھنے والا): {{mortgagor_name}} ولد {{mortgagor_father}}، شناختی کارڈ نمبر {{mortgagor_cnic}}، موبائل {{mortgagor_mobile}}، ساکن {{mortgagor_address}}۔
مرتہن (قرض خواہ / گروی لینے والا): {{mortgagee_name}} ولد {{mortgagee_father}}، شناختی کارڈ نمبر {{mortgagee_cnic}}، موبائل {{mortgagee_mobile}}، ساکن {{mortgagee_address}}۔

مبلغِ رہن: {{loan_amount_pkr}} روپے ({{loan_amount_pkr_words_ur}})۔
مرہونہ جائیداد کی تفصیل: {{property_details}}، واقع {{property_location}}۔

شرائطِ رہن:
1۔ یہ کہ راہن نے مرتہن سے مبلغ {{loan_amount_pkr}} روپے بطور قرض حسنہ/سرمایہ وصول پائے ہیں جس کی واپسی کی حتمی تاریخ {{repayment_due_date}} مقرر ہے۔
2۔ بطور ضمانت راہن نے مندرجہ بالا جائیداد معہ اصل کاغذات ({{deposited_documents}}) بطور رہن (نوعیت: {{mortgage_type}}) مرتہن کے پاس گروی رکھ دی ہے۔
3۔ فکِ رہن (Redemption): مقررہ تاریخ پر اصل رقم کی مکمل واپسی پر مرتہن فوری طور پر رہن ختم کر کے کاغذات و قبضہ (اگر ہو) راہن کو واپس کرنے کا پابند ہوگا۔
4۔ اگر راہن مقررہ مدت تک رقم واپس کرنے میں ناکام رہے تو مرتہن کو {{notice_days}} یوم کے تحریری نوٹس کے بعد قانونی چارہ جوئی کے ذریعے مرہونہ جائیداد سے رقم وصول کرنے کا حق ہوگا۔

دستخط راہن: ______________________        دستخط مرتہن: ______________________
نام: {{mortgagor_name}}                   نام: {{mortgagee_name}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-lm-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-lm-rn', label: 'Mortgagor (Borrower) Name', label_ur: 'راہن (گروی رکھنے والے) کا نام', field_type: 'name', placeholder_key: 'mortgagor_name', required: true },
      { id: 'f-lm-rf', label: 'Mortgagor Father Name', label_ur: 'ولدیت راہن', field_type: 'father_name', placeholder_key: 'mortgagor_father', required: true },
      { id: 'f-lm-rc', label: 'Mortgagor CNIC', label_ur: 'شناختی کارڈ راہن', field_type: 'cnic', placeholder_key: 'mortgagor_cnic', required: true },
      { id: 'f-lm-rm', label: 'Mortgagor Mobile', label_ur: 'موبائل راہن', field_type: 'mobile', placeholder_key: 'mortgagor_mobile', required: true },
      { id: 'f-lm-ra', label: 'Mortgagor Address', label_ur: 'پتہ راہن', field_type: 'address', placeholder_key: 'mortgagor_address', required: true },
      { id: 'f-lm-en', label: 'Mortgagee (Lender) Name', label_ur: 'مرتہن (قرض دینے والے) کا نام', field_type: 'name', placeholder_key: 'mortgagee_name', required: true },
      { id: 'f-lm-ef', label: 'Mortgagee Father Name', label_ur: 'ولدیت مرتہن', field_type: 'father_name', placeholder_key: 'mortgagee_father', required: true },
      { id: 'f-lm-ec', label: 'Mortgagee CNIC', label_ur: 'شناختی کارڈ مرتہن', field_type: 'cnic', placeholder_key: 'mortgagee_cnic', required: true },
      { id: 'f-lm-em', label: 'Mortgagee Mobile', label_ur: 'موبائل مرتہن', field_type: 'mobile', placeholder_key: 'mortgagee_mobile', required: true },
      { id: 'f-lm-ea', label: 'Mortgagee Address', label_ur: 'پتہ مرتہن', field_type: 'address', placeholder_key: 'mortgagee_address', required: true },
      { id: 'f-lm-amt', label: 'Mortgage Loan Amount (PKR)', label_ur: 'رقمِ رہن (روپے)', field_type: 'amount', placeholder_key: 'loan_amount_pkr', required: true },
      { id: 'f-lm-pd', label: 'Mortgaged Property Details', label_ur: 'گروی رکھی گئی جائیداد کی تفصیل', field_type: 'long_text', placeholder_key: 'property_details', required: true },
      { id: 'f-lm-pl', label: 'Property Location', label_ur: 'محل وقوع', field_type: 'address', placeholder_key: 'property_location', required: true },
      { id: 'f-lm-due', label: 'Repayment Due Date', label_ur: 'واپسی کی آخری تاریخ', field_type: 'date', placeholder_key: 'repayment_due_date', required: true },
      { id: 'f-lm-doc', label: 'Deposited Original Title Documents', label_ur: 'گروی رکھے گئے اصل کاغذات کی تفصیل', field_type: 'short_text', placeholder_key: 'deposited_documents', required: true },
      { id: 'f-lm-mt', label: 'Mortgage Possession Type', label_ur: 'رہن کی نوعیت (بغیر قبضہ / معہ قبضہ)', field_type: 'dropdown', placeholder_key: 'mortgage_type', options: ['Without Possession (Documents Custody Only)', 'With Possession (Rahn bil-Qabza)'], options_ur: ['رہن بغیر قبضہ (صرف کاغذات ضمانت)', 'رہن بمعہ قبضہ'], default_value: 'رہن بغیر قبضہ (صرف کاغذات ضمانت)', required: true },
      { id: 'f-lm-nd', label: 'Default Notice Period (Days)', label_ur: 'نوٹس کے ایام', field_type: 'short_text', placeholder_key: 'notice_days', default_value: '15', required: true },
      { id: 'f-lm-date', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },

  // ==========================================================================
  // INSTALLMENTS, VEHICLE DELIVERY & SURETY (قسط وار خرید و فروخت و ضمانت)
  // ==========================================================================
  {
    id: 'tpl-priv-installment',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-installments',
    title: 'Installment Sale Agreement (Plot / Vehicle / Goods)',
    title_ur: 'قسط وار پلاٹ / گاڑی / اشیاء فروخت معاہدہ',
    description: 'Bilateral installment purchase agreement specifying total price, down payment, monthly EMI schedule, and default cancellation clause.',
    description_ur: 'پلاٹ، دکان، گاڑی یا کاروباری مشینری کی ماہانہ یا سہ ماہی اقساط پر خرید و فروخت کا معاہدہ بمعہ ڈاؤن پیمنٹ و قسط جدول۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ قسط وار خرید و فروخت (Installment Sale Agreement)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ قسط وار فروخت معاہدہ طے پایا:

فروخت کنندہ (فریق اول): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، موبائل {{seller_mobile}}، ساکن {{seller_address}}۔
خریدار (فریق دوم): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، موبائل {{buyer_mobile}}، ساکن {{buyer_address}}۔

فروخت شدہ پلاٹ / گاڑی / شے کی تفصیل:
{{asset_details}}۔

مالی تفصیل و اقساط کا شیڈول:
1۔ کل طے شدہ قیمتِ فروخت: مبلغ {{total_price_pkr}} روپے ({{total_price_pkr_words_ur}})۔
2۔ پیشگی بیعانہ / ڈاؤن پیمنٹ: مبلغ {{down_payment_pkr}} روپے ({{down_payment_pkr_words_ur}}) آج روبرو گواہان ادا ہو گئی ہے۔
3۔ بقیہ واجب الادا رقم: مبلغ {{remaining_balance_pkr}} روپے جو کل {{total_installments}} مساوی اقساط میں ماہانہ/مقررہ مبلغ {{installment_amount_pkr}} روپے فی قسط ہر ماہ کی {{installment_day}} تاریخ تک ادا کی جائے گی (پہلی قسط مورخہ {{first_installment_date}})۔
4۔ ملکیت و حوالگی: مکمل اقساط کی ادائیگی تک اصل رجسٹری / فائل / سمارٹ کارڈ فروخت کنندہ کے نام یا تحویل میں رہے گا۔ آخری قسط کی ادائیگی پر فروخت کنندہ فوری منتقلی (Transfer) کا پابند ہوگا۔
5۔ عدم ادائیگی / ڈیفالٹ: اگر خریدار مسلسل {{default_months_limit}} اقساط ادا کرنے میں ناکام رہے تو فروخت کنندہ 15 یوم کا تحریری نوٹس دے کر سودا منسوخ یا قسط وار شرائط کے مطابق بقایا کی وصولی کا مجاز ہوگا۔

دستخط فروخت کنندہ: ______________________    دستخط خریدار: ______________________
نام: {{seller_name}}                         نام: {{buyer_name}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pi-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-pi-sn', label: 'Seller Name', label_ur: 'فروخت کنندہ کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-pi-sf', label: 'Seller Father Name', label_ur: 'ولدیت فروخت کنندہ', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-pi-sc', label: 'Seller CNIC', label_ur: 'شناختی کارڈ فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-pi-sm', label: 'Seller Mobile', label_ur: 'موبائل فروخت کنندہ', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-pi-sa', label: 'Seller Address', label_ur: 'پتہ فروخت کنندہ', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-pi-bn', label: 'Buyer Name', label_ur: 'خریدار کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-pi-bf', label: 'Buyer Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-pi-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-pi-bm', label: 'Buyer Mobile', label_ur: 'موبائل خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-pi-ba', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-pi-ad', label: 'Plot / Vehicle / Goods Details', label_ur: 'پلاٹ / گاڑی / شے کی مکمل تفصیل', field_type: 'long_text', placeholder_key: 'asset_details', required: true },
      { id: 'f-pi-tot', label: 'Total Sale Price (PKR)', label_ur: 'کل قیمتِ فروخت (روپے)', field_type: 'amount', placeholder_key: 'total_price_pkr', required: true },
      { id: 'f-pi-dp', label: 'Down Payment Received (PKR)', label_ur: 'پیشگی بیعانہ / ڈاؤن پیمنٹ (روپے)', field_type: 'amount', placeholder_key: 'down_payment_pkr', required: true },
      { id: 'f-pi-rem', label: 'Remaining Balance (PKR)', label_ur: 'بقیہ رقم برائے اقساط (روپے)', field_type: 'amount', placeholder_key: 'remaining_balance_pkr', required: true },
      { id: 'f-pi-cnt', label: 'Number of Installments', label_ur: 'اقساط کی کل تعداد', field_type: 'short_text', placeholder_key: 'total_installments', required: true },
      { id: 'f-pi-emi', label: 'Each Installment Amount (PKR)', label_ur: 'فی قسط رقم (روپے)', field_type: 'amount', placeholder_key: 'installment_amount_pkr', required: true },
      { id: 'f-pi-day', label: 'Monthly Due Day (e.g. 5th)', label_ur: 'ہر ماہ ادائیگی کی تاریخ', field_type: 'short_text', placeholder_key: 'installment_day', default_value: '5', required: true },
      { id: 'f-pi-fid', label: 'First Installment Date', label_ur: 'پہلی قسط کی تاریخ', field_type: 'date', placeholder_key: 'first_installment_date', required: true },
      { id: 'f-pi-def', label: 'Max Missed Installments Before Default', label_ur: 'کتنی اقساط ٹوٹنے پر معاہدہ منسوخ ہوگا', field_type: 'short_text', placeholder_key: 'default_months_limit', default_value: '2', required: true },
      { id: 'f-pi-date', label: 'Agreement Date', label_ur: 'تاریخ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-priv-delivery',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-vehicles',
    title: 'Vehicle Delivery & Challan Liability Undertaking',
    title_ur: 'گاڑی حوالگی، اوپن لیٹر و ٹریفک چالان ذمہ داری اقرار نامہ',
    description: 'Crucial auto-dealer delivery letter transferring all traffic challan, e-challan, token tax, and criminal/civil vehicle liability from exact handover date & time.',
    description_ur: 'گاڑی حوالے کرنے کے وقت اور تاریخ سے تمام ٹریفک ای-چالان، ٹوکن ٹیکس، حادثات اور قانونی ذمہ داری خریدار پر منتقل ہونے کی باقاعدہ سند۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

رسید حوالگی گاڑی و ذمہ داریِ ٹوکن، ای-چالان و بائیو میٹرک منتقلی

بتاریخ {{handover_date}} بوقت {{handover_time}} بمقام {{city}} یہ تحریری سند مرتب ہوئی:

حوالہ کنندہ (فروخت کنندہ): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ نمبر {{seller_cnic}}، موبائل {{seller_mobile}}۔
وصول کنندہ (خریدار): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، موبائل {{buyer_mobile}}، پتہ {{buyer_address}}۔

گاڑی کی تفصیل:
رجسٹریشن نمبر: {{reg_number}} · میک و ماڈل: {{make_model}} · رنگ: {{color}} · چیسز نمبر: {{chassis_number}} · انجن نمبر: {{engine_number}}۔
حوالگی کاغذات: {{handed_documents}}۔

اقرارِ ذمہ داری:
1۔ مندرجہ بالا گاڑی معہ اصل کاغذات، اسمارٹ کارڈ و چابی آج مورخہ {{handover_date}} بوقت {{handover_time}} خریدار {{buyer_name}} نے بحالتِ درست موقع پر وصول کر لی ہے۔
2۔ مذکورہ وقتِ حوالگی سے قبل کے تمام ٹریفک چالان یا واجبات فروخت کنندہ کے ذمہ ہیں، جبکہ اس وقت کے بعد تمام سیف سٹی ای-چالان، ایکسائز ٹوکن ٹیکس، پولیس کلیئرنس، حادثے یا کسی بھی غیر قانونی استعمال کی 100 فیصد ذمہ داری خریدار پر ہوگی۔
3۔ خریدار {{transfer_days}} یوم کے اندر گاڑی اپنے نام بائیو میٹرک ٹرانسفر کروانے کا پابند ہوگا۔

دستخط حوالہ کنندہ (فروخت کنندہ): ________________    دستخط وصول کنندہ (خریدار): ________________

گواہ شد (1): ________________________            گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-vd-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-vd-hd', label: 'Exact Handover Date', label_ur: 'حوالگی کی تاریخ', field_type: 'date', placeholder_key: 'handover_date', required: true },
      { id: 'f-vd-ht', label: 'Exact Handover Time', label_ur: 'حوالگی کا وقت (مثلاً شام 4:30 بجے)', field_type: 'short_text', placeholder_key: 'handover_time', required: true },
      { id: 'f-vd-sn', label: 'Seller Name', label_ur: 'فروخت کنندہ کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-vd-sf', label: 'Seller Father Name', label_ur: 'ولدیت فروخت کنندہ', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-vd-sc', label: 'Seller CNIC', label_ur: 'شناختی کارڈ فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-vd-sm', label: 'Seller Mobile', label_ur: 'موبائل فروخت کنندہ', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-vd-bn', label: 'Buyer Name', label_ur: 'خریدار کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-vd-bf', label: 'Buyer Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-vd-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-vd-bm', label: 'Buyer Mobile', label_ur: 'موبائل خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-vd-ba', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-vd-reg', label: 'Registration No.', label_ur: 'گاڑی نمبر', field_type: 'short_text', placeholder_key: 'reg_number', required: true },
      { id: 'f-vd-mm', label: 'Make & Model Year', label_ur: 'ماڈل و کمپنی', field_type: 'short_text', placeholder_key: 'make_model', required: true },
      { id: 'f-vd-col', label: 'Color', label_ur: 'رنگ', field_type: 'short_text', placeholder_key: 'color', required: true },
      { id: 'f-vd-ch', label: 'Chassis Number', label_ur: 'چیسز نمبر', field_type: 'short_text', placeholder_key: 'chassis_number', required: true },
      { id: 'f-vd-en', label: 'Engine Number', label_ur: 'انجن نمبر', field_type: 'short_text', placeholder_key: 'engine_number', required: true },
      { id: 'f-vd-docs', label: 'Documents Handed Over', label_ur: 'حوالے کیے گئے کاغذات (سمارٹ کارڈ / فائل / ٹرانسفر لیٹر)', field_type: 'short_text', placeholder_key: 'handed_documents', default_value: 'اصل سمارٹ کارڈ، مکمل فائل، دو چابیاں اور بائیو میٹرک رسید', required: true },
      { id: 'f-vd-td', label: 'Biometric Transfer Deadline (Days)', label_ur: 'نام منتقلی کے دن', field_type: 'short_text', placeholder_key: 'transfer_days', default_value: '15', required: true },
    ],
  },
  {
    id: 'tpl-priv-cheque-surety',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Post-Dated Cheque Surety & Guarantee Agreement',
    title_ur: 'ضمانتی چیک و کفالت نامہ (تجارتی ادھار / امانت)',
    description: 'Bilateral acknowledgment logging exact bank cheque number, branch, amount, and lawful recovery/return terms for business credit or surety.',
    description_ur: 'کاروباری لین دین یا قرض کی واپسی کی ضمانت کے طور پر دیے جانے والے پوسٹ ڈیٹڈ چیک نمبر، بینک برانچ اور شرائط کا مکمل اقرار نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ کفالت و ضمانتی چیک (Security Cheque Agreement)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ ضمانت نامہ تحریر ہوا:

چیک جاری کنندہ (ضامن / مقروض): {{drawer_name}} ولد {{drawer_father}}، شناختی کارڈ نمبر {{drawer_cnic}}، موبائل {{drawer_mobile}}، ساکن {{drawer_address}}۔
بحق وصول کنندہ: {{payee_name}} ولد {{payee_father}}، شناختی کارڈ نمبر {{payee_cnic}}، ساکن {{payee_address}}۔

بینک چیک کی تفصیل:
بینک و برانچ کا نام: {{bank_branch_name}}
اکاؤنٹ ٹائٹل: {{account_title}} · چیک نمبر: {{cheque_number}} · تاریخِ چیک: {{cheque_date}}
مبلغِ چیک: {{cheque_amount_pkr}} روپے ({{cheque_amount_pkr_words_ur}})۔

اقرار و شرائط:
1۔ مذکورہ چیک نمبر {{cheque_number}}، چیک جاری کنندہ نے بطور {{security_purpose}} بذریعہ آزاد مرضی دستخط کر کے حوالے کیا ہے۔
2۔ اگر فریق اول طے شدہ تاریخ {{settlement_due_date}} تک واجب الادا رقم نقد/بینک کے ذریعے ادا کر دے تو فریق دوم اصل چیک واپس کرنے کا پابند ہوگا۔
3۔ عدم ادائیگی کی صورت میں فریق دوم کو مذکورہ چیک بینک میں کیش کروانے اور ڈس آنر ہونے کی صورت میں تعزیراتِ پاکستان کی دفعہ 489-F اور آرڈر 37 CPC کے تحت قانونی کارروائی کا پورا حق حاصل ہوگا۔

دستخط چیک جاری کنندہ: ______________________    دستخط وصول کنندہ: ______________________
نام: {{drawer_name}}                             نام: {{payee_name}}

گواہ شد (1): ________________________            گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-cs-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-cs-dn', label: 'Cheque Drawer / Guarantor Name', label_ur: 'چیک دینے والے کا نام', field_type: 'name', placeholder_key: 'drawer_name', required: true },
      { id: 'f-cs-df', label: 'Drawer Father Name', label_ur: 'ولدیت چیک دینے والا', field_type: 'father_name', placeholder_key: 'drawer_father', required: true },
      { id: 'f-cs-dc', label: 'Drawer CNIC', label_ur: 'شناختی کارڈ چیک دینے والا', field_type: 'cnic', placeholder_key: 'drawer_cnic', required: true },
      { id: 'f-cs-dm', label: 'Drawer Mobile', label_ur: 'موبائل چیک دینے والا', field_type: 'mobile', placeholder_key: 'drawer_mobile', required: true },
      { id: 'f-cs-da', label: 'Drawer Address', label_ur: 'پتہ چیک دینے والا', field_type: 'address', placeholder_key: 'drawer_address', required: true },
      { id: 'f-cs-pn', label: 'Payee / Beneficiary Name', label_ur: 'وصول کنندہ کا نام', field_type: 'name', placeholder_key: 'payee_name', required: true },
      { id: 'f-cs-pf', label: 'Payee Father Name', label_ur: 'ولدیت وصول کنندہ', field_type: 'father_name', placeholder_key: 'payee_father', required: true },
      { id: 'f-cs-pc', label: 'Payee CNIC', label_ur: 'شناختی کارڈ وصول کنندہ', field_type: 'cnic', placeholder_key: 'payee_cnic', required: true },
      { id: 'f-cs-pa', label: 'Payee Address', label_ur: 'پتہ وصول کنندہ', field_type: 'address', placeholder_key: 'payee_address', required: true },
      { id: 'f-cs-bb', label: 'Bank & Branch Name', label_ur: 'بینک اور برانچ کا نام', field_type: 'short_text', placeholder_key: 'bank_branch_name', required: true },
      { id: 'f-cs-at', label: 'Bank Account Title', label_ur: 'اکاؤنٹ ٹائٹل', field_type: 'short_text', placeholder_key: 'account_title', required: true },
      { id: 'f-cs-num', label: 'Cheque Number(s)', label_ur: 'چیک نمبر', field_type: 'short_text', placeholder_key: 'cheque_number', required: true },
      { id: 'f-cs-cdt', label: 'Cheque Date', label_ur: 'چیک کی تاریخ', field_type: 'date', placeholder_key: 'cheque_date', required: true },
      { id: 'f-cs-amt', label: 'Cheque Amount (PKR)', label_ur: 'چیک کی رقم (روپے)', field_type: 'amount', placeholder_key: 'cheque_amount_pkr', required: true },
      { id: 'f-cs-pur', label: 'Purpose of Guarantee / Deal', label_ur: 'معاہدہ یا لین دین کی تفصیل', field_type: 'short_text', placeholder_key: 'security_purpose', required: true },
      { id: 'f-cs-due', label: 'Settlement Due Date', label_ur: 'ادائیگی کی حتمی تاریخ', field_type: 'date', placeholder_key: 'settlement_due_date', required: true },
      { id: 'f-cs-date', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },

  // ==========================================================================
  // LEGAL NOTICE 489-F, EMPLOYMENT & REVOCATION OF POA
  // ==========================================================================
  {
    id: 'tpl-not-489f',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Section 489-F PPC Cheque Dishonour Legal Notice',
    title_ur: 'چیک ڈس آنر قانونی نوٹس (دفعہ 489-F تعزیراتِ پاکستان و آرڈر 37)',
    description: 'Statutory pre-FIR / Order XXXVII CPC demand notice upon cheque bounce with bank memo reference.',
    description_ur: 'چیک باؤنس ہونے پر بینک میمو کے حوالے سے مقروض کو رقم کی ادائیگی کے لیے دفعہ 489-F اور آرڈر 37 کے تحت باضابطہ قانونی نوٹس۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `نوٹس قانونی بابت چیک ڈس آنر (زیر دفعہ 489-F تعزیراتِ پاکستان و آرڈر 37 CPC)

تاریخ اجراء: {{date}}
بذریعہ: رجسٹرڈ ڈاک / TCS / واٹس ایپ

بنام: {{drawer_name}} ولد {{drawer_father}}، شناختی کارڈ نمبر {{drawer_cnic}}، ساکن {{drawer_address}}۔
از طرف: {{sender_name}} ولد {{sender_father}}، شناختی کارڈ نمبر {{sender_cnic}}، موبائل {{sender_mobile}}، پتہ {{sender_address}}۔

مضمون: قانونی نوٹس برائے ادائیگی مبلغ {{cheque_amount_pkr}} روپے ({{cheque_amount_pkr_words_ur}}) بابت ڈس آنر شدہ چیک نمبر {{cheque_number}}

مخاطب!
آپ کو اس تحریری نوٹس کے ذریعے مطلع و متنبہ کیا جاتا ہے کہ:
1۔ آپ نے میرے موکل / مرسل کے ذمے واجب الادا رقم / کاروباری لین دین ({{transaction_reason}}) کی ادائیگی کے لیے چیک نمبر {{cheque_number}} مورخہ {{cheque_date}}، بینک {{bank_branch_name}} مبلغ {{cheque_amount_pkr}} روپے جاری کیا تھا۔
2۔ مذکورہ چیک بینک میں پیش کرنے پر مورخہ {{dishonour_date}} کو بینک میمو وجہ "{{dishonour_reason}}" کے باعث ڈس آنر (واپس) ہو گیا۔
3۔ آپ نے بدنیتی سے ناکافی بیلنس یا اکاؤنٹ بند ہونے کے باوجود چیک دیا جو قانوناً قابلِ تعزیر جرم ہے۔

تنبیہہ:
اس نوٹس کی وصولی کے {{notice_days}} یوم کے اندر اندر مبلغ {{cheque_amount_pkr}} روپے نقد یا پے آرڈر کے ذریعے ادا کریں، بصورتِ دیگر متعلقہ تھانے میں دفعہ 489-F ت پ کے تحت مقدمہ (FIR) کے اندراج اور سول کورٹ میں آرڈر 37 کے تحت دعویٰ دائر کیا جائے گا جس کے تمام تر اخراجات کے ذمہ دار آپ خود ہوں گے۔

دستخط مرسل / نوٹس کنندہ: ______________________
نام: {{sender_name}} · رابطہ: {{sender_mobile}}`,
    fields: [
      { id: 'f-n4-sn', label: 'Sender / Payee Name', label_ur: 'نوٹس بھیجنے والے کا نام', field_type: 'name', placeholder_key: 'sender_name', required: true },
      { id: 'f-n4-sf', label: 'Sender Father Name', label_ur: 'ولدیت مرسل', field_type: 'father_name', placeholder_key: 'sender_father', required: true },
      { id: 'f-n4-sc', label: 'Sender CNIC', label_ur: 'شناختی کارڈ مرسل', field_type: 'cnic', placeholder_key: 'sender_cnic', required: true },
      { id: 'f-n4-sm', label: 'Sender Mobile', label_ur: 'موبائل مرسل', field_type: 'mobile', placeholder_key: 'sender_mobile', required: true },
      { id: 'f-n4-sa', label: 'Sender Address', label_ur: 'پتہ مرسل', field_type: 'address', placeholder_key: 'sender_address', required: true },
      { id: 'f-n4-dn', label: 'Accused / Cheque Drawer Name', label_ur: 'مقروض / چیک دینے والے کا نام', field_type: 'name', placeholder_key: 'drawer_name', required: true },
      { id: 'f-n4-df', label: 'Drawer Father Name', label_ur: 'ولدیت مقروض', field_type: 'father_name', placeholder_key: 'drawer_father', required: true },
      { id: 'f-n4-dc', label: 'Drawer CNIC', label_ur: 'شناختی کارڈ مقروض', field_type: 'cnic', placeholder_key: 'drawer_cnic', required: false },
      { id: 'f-n4-da', label: 'Drawer Address', label_ur: 'پتہ مقروض', field_type: 'address', placeholder_key: 'drawer_address', required: true },
      { id: 'f-n4-tr', label: 'Background Transaction / Liability', label_ur: 'لین دین یا قرض کی وجہ', field_type: 'short_text', placeholder_key: 'transaction_reason', required: true },
      { id: 'f-n4-cn', label: 'Cheque Number', label_ur: 'چیک نمبر', field_type: 'short_text', placeholder_key: 'cheque_number', required: true },
      { id: 'f-n4-cd', label: 'Cheque Date', label_ur: 'چیک کی تاریخ', field_type: 'date', placeholder_key: 'cheque_date', required: true },
      { id: 'f-n4-bb', label: 'Bank & Branch', label_ur: 'بینک و برانچ کا نام', field_type: 'short_text', placeholder_key: 'bank_branch_name', required: true },
      { id: 'f-n4-amt', label: 'Cheque Amount (PKR)', label_ur: 'چیک کی رقم (روپے)', field_type: 'amount', placeholder_key: 'cheque_amount_pkr', required: true },
      { id: 'f-n4-dd', label: 'Bank Return / Dishonour Date', label_ur: 'چیک واپس (Dishonour) ہونے کی تاریخ', field_type: 'date', placeholder_key: 'dishonour_date', required: true },
      { id: 'f-n4-dr', label: 'Bank Memo Reason', label_ur: 'بینک میمو کی وجہ (مثلاً Funds Insufficient)', field_type: 'short_text', placeholder_key: 'dishonour_reason', default_value: 'Funds Insufficient', required: true },
      { id: 'f-n4-nd', label: 'Payment Cure Period (Days)', label_ur: 'ادائیگی کی مہلت (دن)', field_type: 'short_text', placeholder_key: 'notice_days', default_value: '7', required: true },
      { id: 'f-n4-date', label: 'Notice Date', label_ur: 'تاریخ اجراء', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-con-employment',
    category_id: 'cat-contracts',
    subcategory_id: 'sub-con-employment',
    title: 'Employment, Salary & Non-Compete Contract',
    title_ur: 'ملازمت، تنخواہ اور رازداری کا تقرری معاہدہ',
    description: 'Bilateral employment contract defining job role, monthly salary, probation, confidentiality, notice period, and company property return.',
    description_ur: 'ادارے، دکان، شو روم یا کمپنی میں ملازم کی تقرری، ماہانہ تنخواہ، اوقاتِ کار، رازداری اور ملازمت چھوڑنے کے نوٹس کا مکمل معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ ملازمت و تقرری (Employment Contract)

آج مورخہ {{date}} کو بمقام {{city}} درج ذیل فریقین کے مابین یہ معاہدہ ملازمت طے پایا:

ادارہ / آجر (فریق اول): {{employer_name}} (بذریعہ {{employer_rep}})، پتہ {{employer_address}}۔
ملازم (فریق دوم): {{employee_name}} ولد {{employee_father}}، شناختی کارڈ نمبر {{employee_cnic}}، موبائل {{employee_mobile}}، پتہ {{employee_address}}۔

شرائطِ ملازمت:
1۔ عہدہ و ذمہ داریاں: فریق دوم کو بطور "{{job_title}}" مورخہ {{joining_date}} سے مقرر کیا جاتا ہے۔ کام کی ذمہ داریاں: {{job_duties}}۔
2۔ ماہانہ مشاہرہ (Salary): مبلغ {{monthly_salary_pkr}} روپے ({{monthly_salary_pkr_words_ur}}) ماہانہ طے پایا ہے جو ہر ماہ کی {{salary_pay_day}} تاریخ تک ادا کیا جائے گا۔
3۔ اوقاتِ کار و پروبیشن: دفتری اوقات {{working_hours}} ہوں گے اور ابتدائی {{probation_months}} ماہ آزمائشی مدت (Probation) ہوگی۔
4۔ رازداری و دیانت: فریق دوم ادارے کے کاروباری راز، کسٹمر ڈیٹا اور مالی معاملات کسی تیسرے شخص کو ظاہر نہیں کرے گا اور نہ ہی دورانِ ملازمت کوئی متوازی کاروبار کرے گا۔
5۔ استعفیٰ یا برطرفی: دونوں میں سے کوئی بھی فریق {{notice_days}} یوم کا پیشگی تحریری نوٹس دے کر ملازمت ختم کر سکتا ہے، تاہم بددیانتی یا غبن کی صورت میں فوری برطرفی کی جا سکے گی۔ ملازمت کے اختتام پر فریق دوم کمپنی کے تمام کاغذات و سامان واپس کرنے کا پابند ہوگا۔

دستخط آجر (فریق اول): ______________________    دستخط ملازم (فریق دوم): ______________________
نام: {{employer_rep}}                            نام: {{employee_name}}

گواہ شد (1): ________________________            گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-ce-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ce-ern', label: 'Company / Shop Name', label_ur: 'ادارہ / کمپنی / دکان کا نام', field_type: 'short_text', placeholder_key: 'employer_name', required: true },
      { id: 'f-ce-rep', label: 'Authorized Employer Representative', label_ur: 'مالک / نمائندے کا نام', field_type: 'name', placeholder_key: 'employer_rep', required: true },
      { id: 'f-ce-era', label: 'Workplace Address', label_ur: 'ادارے کا پتہ', field_type: 'address', placeholder_key: 'employer_address', required: true },
      { id: 'f-ce-een', label: 'Employee Full Name', label_ur: 'ملازم کا نام', field_type: 'name', placeholder_key: 'employee_name', required: true },
      { id: 'f-ce-eef', label: 'Employee Father Name', label_ur: 'ولدیت ملازم', field_type: 'father_name', placeholder_key: 'employee_father', required: true },
      { id: 'f-ce-eec', label: 'Employee CNIC', label_ur: 'شناختی کارڈ ملازم', field_type: 'cnic', placeholder_key: 'employee_cnic', required: true },
      { id: 'f-ce-eem', label: 'Employee Mobile', label_ur: 'موبائل ملازم', field_type: 'mobile', placeholder_key: 'employee_mobile', required: true },
      { id: 'f-ce-eea', label: 'Employee Address', label_ur: 'پتہ ملازم', field_type: 'address', placeholder_key: 'employee_address', required: true },
      { id: 'f-ce-jt', label: 'Designation / Job Title', label_ur: 'عہدہ / پوسٹ', field_type: 'short_text', placeholder_key: 'job_title', required: true },
      { id: 'f-ce-jd', label: 'Joining Date', label_ur: 'شمولیت کی تاریخ', field_type: 'date', placeholder_key: 'joining_date', required: true },
      { id: 'f-ce-dut', label: 'Key Duties', label_ur: 'بنیادی ذمہ داریاں', field_type: 'long_text', placeholder_key: 'job_duties', required: true },
      { id: 'f-ce-sal', label: 'Monthly Salary (PKR)', label_ur: 'ماہانہ تنخواہ (روپے)', field_type: 'amount', placeholder_key: 'monthly_salary_pkr', required: true },
      { id: 'f-ce-pay', label: 'Salary Pay Day', label_ur: 'تنخواہ ادائیگی کی تاریخ', field_type: 'short_text', placeholder_key: 'salary_pay_day', default_value: '5', required: true },
      { id: 'f-ce-hrs', label: 'Working Hours', label_ur: 'اوقاتِ کار', field_type: 'short_text', placeholder_key: 'working_hours', default_value: 'صبح 9 تا شام 6 بجے', required: true },
      { id: 'f-ce-prb', label: 'Probation (Months)', label_ur: 'آزمائشی مدت (ماہ)', field_type: 'short_text', placeholder_key: 'probation_months', default_value: '3', required: true },
      { id: 'f-ce-nd', label: 'Termination Notice (Days)', label_ur: 'نوٹس پیریڈ (ایام)', field_type: 'short_text', placeholder_key: 'notice_days', default_value: '30', required: true },
      { id: 'f-ce-date', label: 'Contract Date', label_ur: 'تاریخ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-poa-revocation',
    category_id: 'cat-property',
    subcategory_id: '',
    title: 'Revocation / Cancellation of Power of Attorney (Ibtal Nama)',
    title_ur: 'ابطالِ مختار نامہ / منسوخی مختار نامہ عام و خاص',
    description: 'Formal revocation deed cancelling a previously granted General or Special Power of Attorney with notice to the attorney and registrar.',
    description_ur: 'پہلے سے دیے گئے مختار نامہ عام یا خاص کو منسوخ کرنے اور مختار کے تمام اختیارات واپس لینے کا باضابطہ ابطال نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

ابطال نامہ / منسوخی مختار نامہ (Revocation of Power of Attorney)

منکہ {{principal_name}} ولد/زوجہ {{principal_father}}، شناختی کارڈ نمبر {{principal_cnic}}، موبائل {{principal_mobile}}، ساکن {{principal_address}} کا/کی ہوں۔

بذریعہ تحریرِ ہٰذا اعلان و اقرار کرتا/کرتی ہوں کہ:
1۔ یہ کہ میں نے پہلے مورخہ {{original_poa_date}} کو بابت {{poa_subject}} ایک مختار نامہ ({{poa_reference_details}}) بحق جناب {{attorney_name}} ولد {{attorney_father}}، شناختی کارڈ نمبر {{attorney_cnic}}، ساکن {{attorney_address}} تحریر/رجسٹر کروایا تھا۔
2۔ یہ کہ اب {{revocation_reason}} کی بناء پر میں مذکورہ مختار نامہ آج مورخہ {{date}} سے فی الفور منسوخ و کالعدم (Revoked & Cancelled) قرار دیتا/دیتی ہوں۔
3۔ آئندہ تاریخِ ہٰذا کے بعد جناب {{attorney_name}} کو میری جانب سے کسی بھی قسم کا لین دین، معاہدہ، دستخط، فروخت یا عدالتی پیروی کرنے کا کوئی اختیار حاصل نہ ہوگا، اور اگر وہ ایسا کوئی اقدام کریں گے تو وہ غیر قانونی و کالعدم تصور ہوگا۔
4۔ اس منسوخی کی اطلاع بذریعہ نوٹس/ڈاک مختار اور متعلقہ دفاتر کو دی جا رہی ہے۔

دستخط و نشان انگوٹھا موکل (مقر): ______________________
نام: {{principal_name}} ({{principal_cnic}}) · تاریخ: {{date}}

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-pr-pn', section_id: 'principal', section_title_ur: 'موکل / منسوخ کرنے والا (Principal)', label: 'Principal (Executant) Name', label_ur: 'موکل (منسوخ کرنے والے) کا نام', field_type: 'name', placeholder_key: 'principal_name', required: true },
      { id: 'f-pr-pf', section_id: 'principal', section_title_ur: 'موکل / منسوخ کرنے والا (Principal)', label: 'Principal Father Name', label_ur: 'ولدیت موکل', field_type: 'father_name', placeholder_key: 'principal_father', required: true },
      { id: 'f-pr-pc', section_id: 'principal', section_title_ur: 'موکل / منسوخ کرنے والا (Principal)', label: 'Principal CNIC', label_ur: 'شناختی کارڈ موکل', field_type: 'cnic', placeholder_key: 'principal_cnic', required: true },
      { id: 'f-pr-pm', section_id: 'principal', section_title_ur: 'موکل / منسوخ کرنے والا (Principal)', label: 'Principal Mobile', label_ur: 'موبائل موکل', field_type: 'mobile', placeholder_key: 'principal_mobile', required: true },
      { id: 'f-pr-pa', section_id: 'principal', section_title_ur: 'موکل / منسوخ کرنے والا (Principal)', label: 'Principal Address', label_ur: 'پتہ موکل', field_type: 'address', placeholder_key: 'principal_address', required: true },

      { id: 'f-pr-an', section_id: 'attorney', section_title_ur: 'سابقہ مختار کی تفصیلات', label: 'Previous Attorney Name', label_ur: 'مختار کا نام (جس کا مختار نامہ منسوخ ہو رہا ہے)', field_type: 'name', placeholder_key: 'attorney_name', required: true },
      { id: 'f-pr-af', section_id: 'attorney', section_title_ur: 'سابقہ مختار کی تفصیلات', label: 'Attorney Father Name', label_ur: 'ولدیت مختار', field_type: 'father_name', placeholder_key: 'attorney_father', required: true },
      { id: 'f-pr-ac', section_id: 'attorney', section_title_ur: 'سابقہ مختار کی تفصیلات', label: 'Attorney CNIC', label_ur: 'شناختی کارڈ مختار', field_type: 'cnic', placeholder_key: 'attorney_cnic', required: false },
      { id: 'f-pr-aa', section_id: 'attorney', section_title_ur: 'سابقہ مختار کی تفصیلات', label: 'Attorney Address', label_ur: 'پتہ مختار', field_type: 'address', placeholder_key: 'attorney_address', required: true },

      { id: 'f-pr-od', section_id: 'poa_ref', section_title_ur: 'سابقہ مختار نامہ و منسوخی کی تفصیلات', label: 'Original POA Date', label_ur: 'سابقہ مختار نامہ کی تاریخ', field_type: 'date', placeholder_key: 'original_poa_date', required: true },
      { id: 'f-pr-sub', section_id: 'poa_ref', section_title_ur: 'سابقہ مختار نامہ و منسوخی کی تفصیلات', label: 'Subject Property / Matter', label_ur: 'متعلقہ جائیداد یا معاملہ', field_type: 'short_text', placeholder_key: 'poa_subject', required: true },
      { id: 'f-pr-ref', section_id: 'poa_ref', section_title_ur: 'سابقہ مختار نامہ و منسوخی کی تفصیلات', label: 'Original POA Registration / Document No.', label_ur: 'سابقہ مختار نامہ کا وثیقہ / رجسٹری نمبر', field_type: 'short_text', placeholder_key: 'poa_reference_details', required: true },
      { id: 'f-pr-rs', section_id: 'poa_ref', section_title_ur: 'سابقہ مختار نامہ و منسوخی کی تفصیلات', label: 'Reason for Revocation', label_ur: 'منسوخی کی وجہ', field_type: 'short_text', placeholder_key: 'revocation_reason', default_value: 'ذاتی و انتظامی وجوہات و عدم اعتماد', required: true },
      { id: 'f-pr-date', section_id: 'poa_ref', section_title_ur: 'سابقہ مختار نامہ و منسوخی کی تفصیلات', label: 'Revocation Date', label_ur: 'تاریخِ منسوخی', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-con-part',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Registered-Style Partnership Deed (Partnership Act 1932)',
    title_ur: 'باضابطہ معاہدہ شراکت داری (Partnership Deed)',
    description: 'Comprehensive commercial Partnership Deed specifying firm name, capital contributions, profit/loss percentages, bank signatories, and dissolution terms.',
    description_ur: 'پارٹنرشپ ایکٹ 1932 کے مطابق کاروباری فرم کا نام، سرمایہ، نفع و نقصان کا تناسب، بینک دستخطی اختیار اور علیحدگی کی شرائط پر مشتمل معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ شراکت داری کاروبار (PARTNERSHIP DEED)
(زیرِ دفعات پارٹنرشپ ایکٹ 1932)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ معاہدہ شراکت داری طے پایا:

شریک اول (Partner 1): {{partner1_name}} ولد {{partner1_father}}، شناختی کارڈ نمبر {{partner1_cnic}}، موبائل {{partner1_mobile}}، ساکن {{partner1_address}}۔
شریک دوم (Partner 2): {{partner2_name}} ولد {{partner2_father}}، شناختی کارڈ نمبر {{partner2_cnic}}، موبائل {{partner2_mobile}}، ساکن {{partner2_address}}۔

شرائط و ضوابطِ شراکت:
1۔ فرم کا نام و پتہ: شراکتی کاروبار کا نام "{{firm_name}}" ہوگا اور اس کا مرکزی دفتر/کاروباری مقام {{firm_address}} پر واقع ہوگا، جبکہ کاروبار کی نوعیت {{business_scope}} ہوگی۔
2۔ آغازِ شراکت و مدت: یہ شراکت مورخہ {{commencement_date}} سے مؤثر و نافذ العمل ہے اور تاحکمِ ثانی باہمی رضامندی سے جاری رہے گی (Partnership at Will)۔
3۔ سرمایہ کاروبار: شریک اول نے مبلغ {{partner1_capital}} روپے اور شریک دوم نے مبلغ {{partner2_capital}} روپے بطور ابتدائی سرمایہ کاروبار میں شامل کیے ہیں۔
4۔ نفع و نقصان کا تناسب: خالص سالانہ / ماہانہ منافع و نقصان شریک اول کو {{partner1_ratio}}% اور شریک دوم کو {{partner2_ratio}}% کے تناسب سے تقسیم ہوگا۔
5۔ بینک اکاؤنٹ اور حسابات: فرم کا بینک اکاؤنٹ "{{bank_operation_mode}}" کے مطابق چلایا جائے گا اور تمام کھاتہ جات و بل ہر فریق کے معائنے کے لیے کھلے ہوں گے۔
6۔ علیحدگی و تصفیہ تنازعہ: کوئی بھی شریک {{notice_days}} یوم کے پیشگی تحریری نوٹس پر شراکت سے الگ ہو سکے گا، اور کسی اختلاف کی صورت میں معاملہ باہمی ثالثی (Arbitration) کے ذریعے حل کیا جائے گا۔

دستخط شریک اول: ______________________        دستخط شریک دوم: ______________________
نام: {{partner1_name}} ({{partner1_cnic}})        نام: {{partner2_name}} ({{partner2_cnic}})

گواہ شد (1): ________________________          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-cp-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-cp-firm', label: 'Partnership Firm Name', label_ur: 'فرم / کاروبار کا نام', field_type: 'short_text', placeholder_key: 'firm_name', required: true },
      { id: 'f-cp-faddr', label: 'Business Office / Shop Address', label_ur: 'کاروبار / دفتر کا پتہ', field_type: 'address', placeholder_key: 'firm_address', required: true },
      { id: 'f-cp-scope', label: 'Nature / Scope of Business', label_ur: 'کاروبار کی نوعیت', field_type: 'short_text', placeholder_key: 'business_scope', required: true },
      { id: 'f-cp-cdate', label: 'Commencement Date', label_ur: 'شراکت شروع ہونے کی تاریخ', field_type: 'date', placeholder_key: 'commencement_date', required: true },
      { id: 'f-cp-p1n', label: 'Partner 1 Full Name', label_ur: 'شریک اول کا نام', field_type: 'name', placeholder_key: 'partner1_name', required: true },
      { id: 'f-cp-p1f', label: 'Partner 1 Father Name', label_ur: 'ولدیت شریک اول', field_type: 'father_name', placeholder_key: 'partner1_father', required: true },
      { id: 'f-cp-p1c', label: 'Partner 1 CNIC', label_ur: 'شناختی کارڈ شریک اول', field_type: 'cnic', placeholder_key: 'partner1_cnic', required: true },
      { id: 'f-cp-p1m', label: 'Partner 1 Mobile', label_ur: 'موبائل شریک اول', field_type: 'mobile', placeholder_key: 'partner1_mobile', required: true },
      { id: 'f-cp-p1a', label: 'Partner 1 Address', label_ur: 'پتہ شریک اول', field_type: 'address', placeholder_key: 'partner1_address', required: true },
      { id: 'f-cp-p1cap', label: 'Partner 1 Capital (PKR)', label_ur: 'شریک اول کا سرمایہ (روپے)', field_type: 'amount', placeholder_key: 'partner1_capital', required: true },
      { id: 'f-cp-p1r', label: 'Partner 1 Profit/Loss Ratio (%)', label_ur: 'شریک اول کا حصہ منافع (%)', field_type: 'short_text', placeholder_key: 'partner1_ratio', default_value: '50', required: true },
      { id: 'f-cp-p2n', label: 'Partner 2 Full Name', label_ur: 'شریک دوم کا نام', field_type: 'name', placeholder_key: 'partner2_name', required: true },
      { id: 'f-cp-p2f', label: 'Partner 2 Father Name', label_ur: 'ولدیت شریک دوم', field_type: 'father_name', placeholder_key: 'partner2_father', required: true },
      { id: 'f-cp-p2c', label: 'Partner 2 CNIC', label_ur: 'شناختی کارڈ شریک دوم', field_type: 'cnic', placeholder_key: 'partner2_cnic', required: true },
      { id: 'f-cp-p2m', label: 'Partner 2 Mobile', label_ur: 'موبائل شریک دوم', field_type: 'mobile', placeholder_key: 'partner2_mobile', required: true },
      { id: 'f-cp-p2a', label: 'Partner 2 Address', label_ur: 'پتہ شریک دوم', field_type: 'address', placeholder_key: 'partner2_address', required: true },
      { id: 'f-cp-p2cap', label: 'Partner 2 Capital (PKR)', label_ur: 'شریک دوم کا سرمایہ (روپے)', field_type: 'amount', placeholder_key: 'partner2_capital', required: true },
      { id: 'f-cp-p2r', label: 'Partner 2 Profit/Loss Ratio (%)', label_ur: 'شریک دوم کا حصہ منافع (%)', field_type: 'short_text', placeholder_key: 'partner2_ratio', default_value: '50', required: true },
      { id: 'f-cp-bank', label: 'Bank Account Operating Instruction', label_ur: 'بینک اکاؤنٹ چلانے کا طریقہ', field_type: 'short_text', placeholder_key: 'bank_operation_mode', default_value: 'دونوں شرکاء کے مشترکہ دستخطوں سے (Jointly)', required: true },
      { id: 'f-cp-nd', label: 'Dissolution Notice Period (Days)', label_ur: 'علیحدگی نوٹس کی مدت (ایام)', field_type: 'short_text', placeholder_key: 'notice_days', default_value: '60', required: true },
      { id: 'f-cp-date', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-con-nda',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Non-Disclosure & Confidentiality Agreement (NDA)',
    title_ur: 'معاہدہ رازداری کاروباری معلومات (NDA)',
    description: 'Bilateral or unilateral Non-Disclosure Agreement protecting client lists, pricing formulas, software code, and commercial trade secrets.',
    description_ur: 'کاروباری راز، کلائنٹ فہرست، سافٹ ویئر کوڈ اور تجارتی فارمولوں کے تحفظ کے لیے باقاعدہ این ڈی اے (رازداری) معاہدہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `NON-DISCLOSURE & CONFIDENTIALITY AGREEMENT (NDA)

This Non-Disclosure Agreement ("Agreement") is entered into on {{date}} at {{city}}, Pakistan, by and between:

DISCLOSING PARTY: {{disclosing_party_name}}, CNIC/Reg No. {{disclosing_cnic}}, having address at {{disclosing_address}};
AND
RECEIVING PARTY: {{receiving_party_name}}, S/O / Rep. {{receiving_father}}, CNIC No. {{receiving_cnic}}, Mobile {{receiving_mobile}}, residing at {{receiving_address}}.

1. PURPOSE OF DISCLOSURE:
The Disclosing Party intends to share proprietary information solely for evaluating or performing: {{purpose_of_disclosure}}.

2. CONFIDENTIAL INFORMATION:
"Confidential Information" includes all non-public business plans, client databases, vendor pricing, source code, financial statements, legal strategies, and trade secrets disclosed verbally, electronically, or in writing.

3. NON-DISCLOSURE & NON-USE OBLIGATIONS:
The Receiving Party agrees to hold all Confidential Information in strict confidence, not disclose it to any third party without prior written consent, and not use it to compete against or solicit clients/employees of the Disclosing Party.

4. DURATION & SURVIVAL:
Confidentiality obligations under this Agreement shall remain binding for a period of {{confidentiality_years}} years from the date of execution, regardless of termination of business engagement.

5. RETURN & DAMAGES REMEDY:
Upon written request, the Receiving Party shall promptly return or destroy all confidential materials. Any breach entitles the Disclosing Party to seek immediate injunctive relief and liquidated compensation for actual losses suffered.

IN WITNESS WHEREOF, the parties have signed this Agreement before the witnesses below:

DISCLOSING PARTY: ________________________        RECEIVING PARTY: ________________________
Name: {{disclosing_party_name}}                   Name: {{receiving_party_name}} ({{receiving_cnic}})

WITNESS 1: _______________________________        WITNESS 2: _______________________________`,
    fields: [
      { id: 'f-nda-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-nda-dn', label: 'Disclosing Party / Business Name', label_ur: 'معلومات دینے والے فریق / کمپنی کا نام', field_type: 'name', placeholder_key: 'disclosing_party_name', required: true },
      { id: 'f-nda-dc', label: 'Disclosing Party CNIC / NTN', label_ur: 'شناختی کارڈ / این ٹی این', field_type: 'short_text', placeholder_key: 'disclosing_cnic', required: true },
      { id: 'f-nda-da', label: 'Disclosing Party Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'disclosing_address', required: true },
      { id: 'f-nda-rn', label: 'Receiving Party Full Name', label_ur: 'معلومات حاصل کرنے والے کا نام', field_type: 'name', placeholder_key: 'receiving_party_name', required: true },
      { id: 'f-nda-rf', label: 'Receiving Party Father / Rep.', label_ur: 'ولدیت / نمائندہ', field_type: 'father_name', placeholder_key: 'receiving_father', required: true },
      { id: 'f-nda-rc', label: 'Receiving Party CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'receiving_cnic', required: true },
      { id: 'f-nda-rm', label: 'Receiving Party Mobile', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'receiving_mobile', required: true },
      { id: 'f-nda-ra', label: 'Receiving Party Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'receiving_address', required: true },
      { id: 'f-nda-purp', label: 'Authorized Purpose / Project', label_ur: 'مقصد / پروجیکٹ کی تفصیل', field_type: 'long_text', placeholder_key: 'purpose_of_disclosure', required: true },
      { id: 'f-nda-yrs', label: 'Confidentiality Duration (Years)', label_ur: 'رازداری کی مدت (سال)', field_type: 'short_text', placeholder_key: 'confidentiality_years', default_value: '3', required: true },
      { id: 'f-nda-date', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-not-def',
    category_id: 'cat-notices',
    subcategory_id: 'sub-not-def',
    title: 'Legal Notice for Defamation & Retraction (Defamation Ordinance)',
    title_ur: 'قانونی نوٹس برائے ہتکِ عزت و تردیدِ الزام',
    description: 'Statutory legal notice under the Defamation Ordinance 2002 demanding immediate retraction, unconditional apology, and damages.',
    description_ur: 'بے بنیاد الزامات، جھوٹی تشہیر یا سوشل میڈیا پر شہرت کو نقصان پہنچانے پر غیر مشروط معافی اور ہرجانے کا قانونی نوٹس۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `قانونی نوٹس برائے ہتکِ عزت (زیرِ دفعات ہتکِ عزت آرڈیننس 2002)

مورخہ: {{date}}
بذریعہ رجسٹرڈ ڈاک / کوریئر

بخدمت: {{recipient_name}} ولد {{recipient_father}}، ساکن {{recipient_address}} (موبائل: {{recipient_mobile}})۔
منجانب: {{sender_name}} ولد {{sender_father}}، شناختی کارڈ نمبر {{sender_cnic}}، ساکن {{sender_address}}۔

موضوع: قانونی نوٹس برائے ازالہ ہتکِ عزت و تردیدِ جھوٹے الزامات

محترم/محترمہ،
بذریعہ قانونی نوٹسِ ہٰذا آپ کو مطلع و متنبہ کیا جاتا ہے کہ:
1۔ یہ کہ میرا مؤکل/منجانب {{sender_name}} معاشرے، کاروباری حلقوں اور خاندان میں ایک معزز، دیانتدار اور باوقار شہری کی حیثیت رکھتا ہے۔
2۔ یہ کہ آپ نے مورخہ {{incident_date}} کو بذریعہ {{medium_of_defamation}} مندرجہ ذیل بے بنیاد، من گھڑت اور توہین آمیز الزامات عائد کیے/شائع کیے: "{{defamatory_statement}}"۔
3۔ یہ کہ آپ کے مذکورہ جھوٹے بیانات سے منجانب کی سماجی ساکھ، کاروباری وقار اور ذاتی عزت کو شدید نقصان پہنچا ہے جو کہ ہتکِ عزت آرڈیننس 2002 کے تحت قابلِ گرفت جرم و دیوانی فعل ہے۔

مطالبہ:
آپ کو اس قانونی نوٹس کی وصولی کے {{cure_days}} ایام کے اندر متنبہ کیا جاتا ہے کہ مذکورہ جھوٹے الزامات کی تحریری تردید کر کے غیر مشروط معافی مانگیں اور نقصان کے ازالے کے لیے مبلغ {{damages_amount}} روپے بطور ہرجانہ ادا کریں؛ بصورتِ دیگر مجاز عدالت میں ہتکِ عزت کا دعویٰ دائر کیا جائے گا جس کے تمام اخراجات و نتائج کے ذمہ دار آپ خود ہوں گے۔

دستخط نوٹس دہندہ / کونسل: ________________________
نام: {{sender_name}} ({{sender_cnic}})`,
    fields: [
      { id: 'f-ndf-sn', label: 'Sender / Aggrieved Name', label_ur: 'نوٹس بھیجنے والے (متاثرہ شخص) کا نام', field_type: 'name', placeholder_key: 'sender_name', required: true },
      { id: 'f-ndf-sf', label: 'Sender Father Name', label_ur: 'ولدیت', field_type: 'father_name', placeholder_key: 'sender_father', required: true },
      { id: 'f-ndf-sc', label: 'Sender CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', placeholder_key: 'sender_cnic', required: true },
      { id: 'f-ndf-sa', label: 'Sender Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'sender_address', required: true },
      { id: 'f-ndf-rn', label: 'Recipient Name', label_ur: 'الزام لگانے والے (مخاطب) کا نام', field_type: 'name', placeholder_key: 'recipient_name', required: true },
      { id: 'f-ndf-rf', label: 'Recipient Father Name', label_ur: 'ولدیت مخاطب', field_type: 'father_name', placeholder_key: 'recipient_father', required: true },
      { id: 'f-ndf-rm', label: 'Recipient Mobile', label_ur: 'موبائل نمبر مخاطب', field_type: 'mobile', placeholder_key: 'recipient_mobile', required: false },
      { id: 'f-ndf-ra', label: 'Recipient Address', label_ur: 'پتہ مخاطب', field_type: 'address', placeholder_key: 'recipient_address', required: true },
      { id: 'f-ndf-id', label: 'Date of Defamatory Incident', label_ur: 'الزام / واقعہ کی تاریخ', field_type: 'date', placeholder_key: 'incident_date', required: true },
      { id: 'f-ndf-med', label: 'Medium (Social Media / Gathering / Letter)', label_ur: 'ذریعہ (سوشل میڈیا / پنچایت / تحریر)', field_type: 'short_text', placeholder_key: 'medium_of_defamation', required: true },
      { id: 'f-ndf-stmt', label: 'False Allegations Summary', label_ur: 'جھوٹے الزامات کی تفصیل', field_type: 'long_text', placeholder_key: 'defamatory_statement', required: true },
      { id: 'f-ndf-days', label: 'Response Days (Typically 14)', label_ur: 'جواب کی مہلت (ایام)', field_type: 'short_text', placeholder_key: 'cure_days', default_value: '14', required: true },
      { id: 'f-ndf-dmg', label: 'Damages Claimed (PKR)', label_ur: 'ہرجانہ کی رقم (روپے)', field_type: 'amount', placeholder_key: 'damages_amount', required: true },
      { id: 'f-ndf-date', label: 'Notice Date', label_ur: 'تاریخِ نوٹس', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-aff-undertaking',
    category_id: 'cat-affidavits',
    subcategory_id: 'sub-aff-undertaking',
    title: 'Solemn Undertaking & Personal Surety Bond',
    title_ur: 'حلفیہ اقرار نامہ و ضمانت نامہ (Undertaking & Guarantee)',
    description: 'Formal personal undertaking and guarantee bond for employment, institutional admission, or third-party performance surety.',
    description_ur: 'ملازمت، تعلیمی یا کاروباری ضمانت اور پابندیِ شرائط کے لیے باقاعدہ انڈر ٹیکنگ و ضمانت نامہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

حلفیہ اقرار نامہ و ضمانت نامہ (SOLEMN UNDERTAKING & SURETY BOND)

منکہ {{executant_name}} ولد/زوجہ {{executant_father}}، شناختی کارڈ نمبر {{executant_cnic}}، موبائل {{executant_mobile}}، ساکن {{executant_address}} کا/کی ہوں۔

بنام / بخدمت: {{beneficiary_entity}} ({{beneficiary_address}})۔

اقرار و ضمانت:
1۔ یہ کہ من مقر اپنی آزاد مرضی و کامل ہوش و حواس سے اس بات کی تحریری ضمانت و انڈر ٹیکنگ دیتا/دیتی ہوں کہ {{undertaking_subject}}۔
2۔ یہ کہ من مقر مذکورہ ذمہ داری، قواعد و ضوابط یا مالی امانت ({{guarantee_amount_or_terms}}) کی مکمل پاسداری کرے گا/گی۔
3۔ یہ کہ اگر من مقر (یا زیرِ ضمانت شخص {{guaranteed_person_name}}) کی جانب سے کسی شرط کی خلاف ورزی یا نقصان ثابت ہوا تو من مقر ذاتی حیثیت میں اس کے ازالے اور واجب الادا رقم کا مکمل ذمہ دار ہوگا۔
4۔ یہ کہ تحریرِ ہٰذا بطور سند و تحریری اقرار نامہ مورخہ {{date}} کو بصدِ ہوش و حواس تحریر کر دی گئی ہے۔

دستخط و نشان انگوٹھا مقر/ضامن: ________________________
نام: {{executant_name}} ({{executant_cnic}})

گواہ شد (1): ________________________        گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-au-en', label: 'Executant / Guarantor Name', label_ur: 'اقرار کنندہ / ضامن کا نام', field_type: 'name', placeholder_key: 'executant_name', required: true },
      { id: 'f-au-ef', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'executant_father', required: true },
      { id: 'f-au-ec', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'executant_cnic', required: true },
      { id: 'f-au-em', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'executant_mobile', required: true },
      { id: 'f-au-ea', label: 'Residential Address', label_ur: 'رہائشی پتہ', field_type: 'address', placeholder_key: 'executant_address', required: true },
      { id: 'f-au-be', label: 'Organization / Recipient Name', label_ur: 'ادارہ / وصول کنندہ کا نام', field_type: 'short_text', placeholder_key: 'beneficiary_entity', required: true },
      { id: 'f-au-ba', label: 'Recipient Address', label_ur: 'ادارہ / وصول کنندہ کا پتہ', field_type: 'address', placeholder_key: 'beneficiary_address', required: true },
      { id: 'f-au-gp', label: 'Person / Staff Guaranteed (if applicable)', label_ur: 'جس شخص کی ضمانت دی جا رہی ہے (نام)', field_type: 'short_text', placeholder_key: 'guaranteed_person_name', default_value: 'خود من مقر', required: true },
      { id: 'f-au-sub', label: 'Exact Undertaking / Assurance Clause', label_ur: 'انڈر ٹیکنگ و ذمہ داری کی مکمل تفصیل', field_type: 'long_text', placeholder_key: 'undertaking_subject', required: true },
      { id: 'f-au-amt', label: 'Guarantee Limit / Penalty Terms', label_ur: 'ضمانت کی حد / رقم یا شرائط', field_type: 'short_text', placeholder_key: 'guarantee_amount_or_terms', required: true },
      { id: 'f-au-date', label: 'Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-ten-evict',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-evict',
    title: 'Tenancy Termination, Utility Clearance & Vacating Deed',
    title_ur: 'تخلیہ مکان / دکان و خاتمہ کرایہ داری اقرار نامہ',
    description: 'Mutual settlement upon lease end recording physical key handover, electricity/gas bill clearance, and security deposit refund.',
    description_ur: 'کرایہ داری ختم ہونے پر مکان یا دکان کا قبضہ و چابیاں واپس کرنے، بجلی/گیس بلوں کی کلیئرنس اور سیکیورٹی واپسی کی تحریر۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

اقرار نامہ خاتمہ کرایہ داری و تخلیہ جائیداد (VACATING & CLEARANCE DEED)

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ تحریر تکمیل پاتی ہے:

مالک مکان/دکان: {{landlord_name}} ولد {{landlord_father}}، شناختی کارڈ نمبر {{landlord_cnic}}۔
کرایہ دار: {{tenant_name}} ولد {{tenant_father}}، شناختی کارڈ نمبر {{tenant_cnic}}، موبائل {{tenant_mobile}}۔

متعلقہ جائیداد: {{property_address}} (سابقہ کرایہ نامہ مورخہ {{original_lease_date}})۔

اقرار و تصفیہ:
1۔ یہ کہ فریقین نے باہمی رضامندی سے مذکورہ مکان/دکان کا کرایہ نامہ مورخہ {{date}} سے ختم کر دیا ہے۔
2۔ یہ کہ کرایہ دار نے آج مذکورہ جائیداد مکمل طور پر خالی کر کے چابیاں اور قبضہ صحیح و سالم حالت میں مالک مکان کے حوالے کر دیا ہے۔
3۔ یہ کہ کرایہ دار نے تاریخِ تخلیہ تک کے تمام ماہانہ کرایہ جات اور بجلی، گیس و پانی کے بل ({{utility_meter_readings}}) ادا کر دیے ہیں / یا کٹوتی مبلغ {{deductions_pkr}} روپے طے پائی ہے۔
4۔ یہ کہ مالک مکان نے کرایہ دار کی جمع شدہ سیکیورٹی رقم مبلغ {{security_refund_pkr}} روپے کٹوتی کے بعد واپس کر دی ہے اور اب فریقین کا ایک دوسرے کے ذمے کوئی بقایا یا دعویٰ باقی نہیں رہا۔

دستخط مالک مکان: ______________________        دستخط کرایہ دار: ______________________
نام: {{landlord_name}}                          نام: {{tenant_name}}

گواہ شد (1): ________________________          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-te-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-te-ln', label: 'Landlord Name', label_ur: 'مالک کا نام', field_type: 'name', placeholder_key: 'landlord_name', required: true },
      { id: 'f-te-lf', label: 'Landlord Father Name', label_ur: 'ولدیت مالک', field_type: 'father_name', placeholder_key: 'landlord_father', required: true },
      { id: 'f-te-lc', label: 'Landlord CNIC', label_ur: 'شناختی کارڈ مالک', field_type: 'cnic', placeholder_key: 'landlord_cnic', required: true },
      { id: 'f-te-tn', label: 'Tenant Name', label_ur: 'کرایہ دار کا نام', field_type: 'name', placeholder_key: 'tenant_name', required: true },
      { id: 'f-te-tf', label: 'Tenant Father Name', label_ur: 'ولدیت کرایہ دار', field_type: 'father_name', placeholder_key: 'tenant_father', required: true },
      { id: 'f-te-tc', label: 'Tenant CNIC', label_ur: 'شناختی کارڈ کرایہ دار', field_type: 'cnic', placeholder_key: 'tenant_cnic', required: true },
      { id: 'f-te-tm', label: 'Tenant Mobile', label_ur: 'موبائل کرایہ دار', field_type: 'mobile', placeholder_key: 'tenant_mobile', required: true },
      { id: 'f-te-pa', label: 'Rented Property Address', label_ur: 'مکان / دکان کا پتہ', field_type: 'address', placeholder_key: 'property_address', required: true },
      { id: 'f-te-old', label: 'Original Lease Agreement Date', label_ur: 'سابقہ کرایہ نامے کی تاریخ', field_type: 'date', placeholder_key: 'original_lease_date', required: true },
      { id: 'f-te-ut', label: 'Final Utility Meter Readings / Bills Status', label_ur: 'بجلی و گیس میٹر ریڈنگ / بل اسٹیٹس', field_type: 'short_text', placeholder_key: 'utility_meter_readings', required: true },
      { id: 'f-te-ded', label: 'Deductions Adjusted (PKR)', label_ur: 'بل یا مرمت کٹوتی (روپے)', field_type: 'amount', placeholder_key: 'deductions_pkr', default_value: '0', required: true },
      { id: 'f-te-ref', label: 'Net Security Deposit Refunded (PKR)', label_ur: 'واپس کی گئی سیکیورٹی رقم (روپے)', field_type: 'amount', placeholder_key: 'security_refund_pkr', required: true },
      { id: 'f-te-date', label: 'Vacating Date', label_ur: 'تاریخِ تخلیہ و حوالگی', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-ten-goodwill',
    category_id: 'cat-tenancy',
    subcategory_id: 'sub-ten-goodwill',
    title: 'Shop Goodwill / Pagri Transfer & Key Handover Agreement',
    title_ur: 'معاہدہ پگڑی / گڈ وِل و چابی حوالگی دکان',
    description: 'Commercial shop goodwill (Pagri) & fixtures transfer deed specifying owner consent, rent terms, and receipt of goodwill consideration.',
    description_ur: 'تجارتی دکان کی پگڑی (گڈ وِل)، فرنیچر/سامان اور چابی کی منتقلی کا معاہدہ بمعہ مالکِ جائیداد کی رضامندی و شرائط کرایہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ منتقلی پگڑی (Goodwill) و چابی حوالگی دکان

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین یہ معاہدہ تحریر پاتا ہے:

فریق اول (سابقہ قابض / پگڑی دہندہ): {{outgoing_tenant}} ولد {{outgoing_father}}، شناختی کارڈ نمبر {{outgoing_cnic}}، موبائل {{outgoing_mobile}}۔
فریق دوم (نیا قابض / خریدار گڈ وِل): {{incoming_tenant}} ولد {{incoming_father}}، شناختی کارڈ نمبر {{incoming_cnic}}، موبائل {{incoming_mobile}}۔
تصدیق کنندہ مالک دکان: {{landlord_name}} ({{landlord_cnic}})۔

تفصیلِ دکان: دکان نمبر {{shop_no}} واقع {{market_address}}، ماہانہ کرایہ {{monthly_rent_pkr}} روپے۔

شرائطِ معاہدہ:
1۔ یہ کہ فریق اول نے مذکورہ دکان کی پگڑی/گڈ وِل معہ موجودہ فکسچر و سجاوٹ ({{fixtures_details}}) عوض مبلغ {{goodwill_amount_pkr}} روپے فریق دوم کے حق میں منتقل کر دی ہے، جس میں سے کل رقم فریق اول نے روبرو گواہان وصول پا لی ہے۔
2۔ یہ کہ مالک دکان {{landlord_name}} نے اس منتقلی پر اپنی باضابطہ رضامندی ظاہر کر دی ہے اور فریق دوم آئندہ مقررہ ماہانہ کرایہ {{monthly_rent_pkr}} روپے مالک دکان کو ادا کرنے کا پابند ہوگا۔
3۔ یہ کہ فریق اول نے دکان کی چابیاں اور قبضہ آج فریق دوم کے حوالے کر دیا ہے اور تاریخِ ہٰذا تک کے تمام سابقہ بل و ٹیکس فریق اول ادا کر چکا ہے۔

دستخط فریق اول: ______________________        دستخط فریق دوم: ______________________
تائید و دستخط مالک دکان: ______________________

گواہ شد (1): ________________________          گواہ شد (2): ________________________`,
    fields: [
      { id: 'f-gw-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-gw-on', label: 'Outgoing Shopkeeper Name', label_ur: 'دکان دینے والے (فریق اول) کا نام', field_type: 'name', placeholder_key: 'outgoing_tenant', required: true },
      { id: 'f-gw-of', label: 'Outgoing Father Name', label_ur: 'ولدیت فریق اول', field_type: 'father_name', placeholder_key: 'outgoing_father', required: true },
      { id: 'f-gw-oc', label: 'Outgoing CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'outgoing_cnic', required: true },
      { id: 'f-gw-om', label: 'Outgoing Mobile', label_ur: 'موبائل فریق اول', field_type: 'mobile', placeholder_key: 'outgoing_mobile', required: true },
      { id: 'f-gw-in', label: 'Incoming Buyer Name', label_ur: 'نئے دکاندار (فریق دوم) کا نام', field_type: 'name', placeholder_key: 'incoming_tenant', required: true },
      { id: 'f-gw-if', label: 'Incoming Father Name', label_ur: 'ولدیت فریق دوم', field_type: 'father_name', placeholder_key: 'incoming_father', required: true },
      { id: 'f-gw-ic', label: 'Incoming CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'incoming_cnic', required: true },
      { id: 'f-gw-im', label: 'Incoming Mobile', label_ur: 'موبائل فریق دوم', field_type: 'mobile', placeholder_key: 'incoming_mobile', required: true },
      { id: 'f-gw-ln', label: 'Shop Landlord / Plaza Owner Name', label_ur: 'مالکِ دکان / پلازہ کا نام', field_type: 'name', placeholder_key: 'landlord_name', required: true },
      { id: 'f-gw-lc', label: 'Landlord CNIC', label_ur: 'شناختی کارڈ مالکِ دکان', field_type: 'cnic', placeholder_key: 'landlord_cnic', required: true },
      { id: 'f-gw-sno', label: 'Shop Number & Size', label_ur: 'دکان نمبر و سائز', field_type: 'short_text', placeholder_key: 'shop_no', required: true },
      { id: 'f-gw-addr', label: 'Market / Commercial Address', label_ur: 'مارکیٹ / دکان کا مکمل پتہ', field_type: 'address', placeholder_key: 'market_address', required: true },
      { id: 'f-gw-fix', label: 'Fixtures / Goods Included', label_ur: 'شامل فرنیچر، کاؤنٹر یا سامان', field_type: 'short_text', placeholder_key: 'fixtures_details', required: true },
      { id: 'f-gw-amt', label: 'Total Goodwill / Pagri Amount (PKR)', label_ur: 'پگڑی / گڈ وِل کی کل رقم (روپے)', field_type: 'amount', placeholder_key: 'goodwill_amount_pkr', required: true },
      { id: 'f-gw-rent', label: 'Agreed Monthly Rent (PKR)', label_ur: 'طے شدہ ماہانہ کرایہ (روپے)', field_type: 'amount', placeholder_key: 'monthly_rent_pkr', required: true },
      { id: 'f-gw-date', label: 'Handover Date', label_ur: 'تاریخِ حوالگی', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-con-experience',
    category_id: 'cat-contracts',
    subcategory_id: 'sub-con-experience',
    title: 'Employment Experience, Relieving & NOC Certificate',
    title_ur: 'ملازمت تجربہ، کلیئرنس و NOC سرٹیفکیٹ',
    description: 'Formal HR experience letter & relieving certificate verifying tenure, designation, conduct, and full dues clearance.',
    description_ur: 'ملازم کی ملازمت کا دورانیہ، عہدہ، کارکردگی، واجبات کی مکمل ادائیگی اور کلیئرنس کی باقاعدہ سند۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `EXPERIENCE, RELIEVING & CLEARANCE CERTIFICATE

Reference No: {{ref_number}}
Issue Date: {{date}}

TO WHOM IT MAY CONCERN

This is to certify that Mr./Ms. {{employee_name}}, S/O / D/O {{employee_father}}, bearing CNIC No. {{employee_cnic}}, served with {{company_name}} ({{company_address}}) from {{joining_date}} to {{last_working_date}} in the capacity of "{{designation}}".

During their tenure of employment, their duties primarily included {{duties_summary}}. Their professional conduct, integrity, and performance remained {{conduct_remark}}.

All company assets, keys, records, and financial accounts entrusted to them have been duly handed over and settled in full. They are officially relieved of their responsibilities effective {{last_working_date}} with No Objection Certificate (NOC) for future employment.

We wish them continued success in their future professional endeavours.

Authorized Signatory: ________________________
Name & Designation: {{signatory_name}} ({{signatory_title}})
Organization: {{company_name}}`,
    fields: [
      { id: 'f-exp-ref', label: 'Certificate Reference No.', label_ur: 'ریفرنس نمبر', field_type: 'short_text', placeholder_key: 'ref_number', default_value: 'HR/EXP/2026', required: true },
      { id: 'f-exp-co', label: 'Company / Firm Name', label_ur: 'ادارے / کمپنی کا نام', field_type: 'short_text', placeholder_key: 'company_name', required: true },
      { id: 'f-exp-ca', label: 'Company Office Address', label_ur: 'ادارے کا پتہ', field_type: 'address', placeholder_key: 'company_address', required: true },
      { id: 'f-exp-en', label: 'Employee Full Name', label_ur: 'ملازم کا مکمل نام', field_type: 'name', placeholder_key: 'employee_name', required: true },
      { id: 'f-exp-ef', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'employee_father', required: true },
      { id: 'f-exp-ec', label: 'Employee CNIC', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'employee_cnic', required: true },
      { id: 'f-exp-des', label: 'Designation / Job Title', label_ur: 'عہدہ / پوسٹ', field_type: 'short_text', placeholder_key: 'designation', required: true },
      { id: 'f-exp-jd', label: 'Date of Joining', label_ur: 'شمولیت کی تاریخ', field_type: 'date', placeholder_key: 'joining_date', required: true },
      { id: 'f-exp-lwd', label: 'Last Working Date', label_ur: 'آخری کام کی تاریخ', field_type: 'date', placeholder_key: 'last_working_date', required: true },
      { id: 'f-exp-dut', label: 'Key Responsibilities', label_ur: 'ذمہ داریوں کا خلاصہ', field_type: 'long_text', placeholder_key: 'duties_summary', required: true },
      { id: 'f-exp-rem', label: 'Conduct & Performance Remark', label_ur: 'کردار و کارکردگی', field_type: 'short_text', placeholder_key: 'conduct_remark', default_value: 'exemplary and satisfactory', required: true },
      { id: 'f-exp-sn', label: 'Authorized Signatory Name', label_ur: 'دستخط کرنے والے افسر کا نام', field_type: 'name', placeholder_key: 'signatory_name', required: true },
      { id: 'f-exp-st', label: 'Signatory Title', label_ur: 'افسر کا عہدہ', field_type: 'short_text', placeholder_key: 'signatory_title', default_value: 'Managing Director / HR', required: true },
      { id: 'f-exp-date', label: 'Issue Date', label_ur: 'تاریخِ اجرا', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
];

export const VENDOR_AGREEMENTS_PACK_TEMPLATES: LegalFormTemplate[] = [
  // ==========================================================================
  // 1. OVERSEAS WORK VISA PROCUREMENT & SALARY GUARANTEE AGREEMENT (Urdu)
  // ==========================================================================
  {
    id: 'tpl-con-overseas-visa',
    category_id: 'cat-overseas',
    subcategory_id: 'sub-ovs-visa-agreement',
    title: 'Overseas Work Visa Procurement & Salary Guarantee Agreement',
    title_ur: 'معاہدہ مابین فریقین برائے حصولِ بیرونِ ملک ورک ویزا و ضمانتِ تنخواہ',
    description: 'Bilateral overseas work visa procurement contract with staged payments, passport receipt, guaranteed foreign salary, and full refund clauses.',
    description_ur: 'بیرونِ ملک ورک ویزا کے حصول، مرحلہ وار ادائیگی، پاسپورٹ کی حوالگی، تنخواہ کی ضمانت اور ویزا مسترد یا شرائط پوری نہ ہونے پر رقم واپسی کا باقاعدہ معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ مابین فریقین برائے حصولِ بیرونِ ملک ورک ویزا و ضمانتِ تنخواہ

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین بقائمی ہوش و حواس و برضا و رغبت یہ باہمی معاہدہ تحریر و تکمیل پاتا ہے:

فریقِ اوّل (ایجنٹ / اسپانسر / ذمہ دار): {{agent_name}} ولد {{agent_father}}، حامل شناختی کارڈ نمبر {{agent_cnic}}، موبائل نمبر {{agent_mobile}}، ساکن {{agent_address}}۔

فریقِ دوم (امیدوار / سائل): {{applicant_name}} ولد {{applicant_father}}، حامل شناختی کارڈ نمبر {{applicant_cnic}}، پاسپورٹ نمبر {{applicant_passport}}، موبائل نمبر {{applicant_mobile}}، ساکن {{applicant_address}}۔
دیگر شریک امیدواران (اگر ہوں): {{additional_applicants}}۔

فریقین کے مابین حسبِ ذیل شرائط طے پائی ہیں:

1۔ حصولِ ورک ویزا و مقررہ مدت:
یہ کہ فریقِ اوّل، فریقِ دوم کو ملک {{destination_country}} کا جائز ورک ویزا برائے ملازمت بطور "{{job_trade}}" (معہ رہائش و میڈیکل حسبِ قانون) اندر میعاد {{visa_duration_days}} ایام (از تاریخ {{start_date}}) حاصل کر کے دینے کا مکمل پابند ہوگا۔

2۔ کل طے شدہ رقم اور پیشگی ایڈوانس معہ پاسپورٹ:
یہ کہ مذکورہ بالا ورک ویزا و سفری امور کے کل اخراجات مبلغ {{total_fee_pkr}} روپے باہمی رضامندی سے طے پائے ہیں۔ جس میں سے فریقِ دوم نے آج بطور پیشگی ایڈوانس مبلغ {{advance_paid_pkr}} روپے ({{advance_payment_mode}}) معہ اصل پاسپورٹ و مطلوبہ دستاویزات روبرو گواہان فریقِ اوّل کے حوالے کر دیے ہیں اور فریقِ اوّل نے وصولی کی تصدیق کر دی ہے۔

3۔ اسٹیمپنگ و مراحلِ ادائیگی:
یہ کہ ورک ویزا جاری/پاسپورٹ پر اسٹیمپ ہونے اور باقاعدہ آن لائن تصدیق کے بعد فریقِ دوم مزید مبلغ {{second_installment_pkr}} روپے فریقِ اوّل کو ادا کرے گا، جبکہ بقیہ کل رقم مبلغ {{balance_on_ticket_pkr}} روپے کنفرم فضائی ٹکٹ کی فراہمی اور روانگی (فلائٹ) سے قبل ادا کی جائے گی۔

4۔ تنخواہ و ملازمت کی ضمانت:
یہ کہ فریقِ اوّل باضابطہ ضمانت دیتا ہے کہ ملک {{destination_country}} پہنچنے پر فریقِ دوم کو طے شدہ ملازمت ({{job_trade}}) فراہم کی جائے گی اور ماہانہ تنخواہ کم از کم {{guaranteed_salary}} (معہ اوور ٹائم و مراعات حسبِ لیبر قانون) بلا تاخیر ادا کی جائے گی۔

5۔ ویزا ناکامی، کم تنخواہ یا واپسی پر مکمل ریفنڈ کی شق:
یہ کہ اگر مقررہ مدت {{visa_duration_days}} ایام میں ورک ویزا جاری نہ ہو سکے، یا ویزا مسترد ہو جائے، یا بیرونِ ملک ایئرپورٹ سے واپسی (Deport/Return) ہو جائے، یا وہاں پہنچ کر کام نہ ملے یا مقررہ تنخواہ ({{guaranteed_salary}}) سے کم تنخواہ دی جائے، تو فریقِ اوّل اس کا مکمل ذمہ دار ہوگا اور ایسی کسی بھی صورت میں فریقِ اوّل اندر میعاد {{refund_days}} ایام فریقِ دوم کی وصول شدہ کل رقم معہ اصل پاسپورٹ بلا عذر و حیل و حجت واپس کرنے کا قانونی و اخلاقی پابند ہوگا۔

6۔ خلاف ورزی و قانونی چارہ جوئی:
یہ کہ رقم یا پاسپورٹ واپس کرنے میں تاخیر یا انکار کی صورت میں فریقِ دوم مجاز ہوگا کہ بذریعہ عدالتِ مجاز، وفاقی تحقیقاتی ادارے (FIA / بیورو آف امیگریشن) یا دیگر قانونی ذرائع سے اپنی رقم بمعہ ہرجانہ و عدالتی اخراجات وصول کرے۔

7۔ اقرار و تکمیل:
یہ کہ معاہدہ ہٰذا کی تمام شرائط فریقین نے پڑھ سن کر اور سمجھ کر تسلیم کر لیں اور روبرو گواہان اپنے دستخط و نشانِ انگوٹھا ثبت کر دیے ہیں تاکہ سند رہے اور بوقتِ ضرورت کام آوے۔

دستخط و نشان انگوٹھا فریقِ اوّل: ________________________
نام: {{agent_name}} ({{agent_cnic}})

دستخط و نشان انگوٹھا فریقِ دوم: ________________________
نام: {{applicant_name}} ({{applicant_cnic}})

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})    دستخط: ___________________
گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})    دستخط: ___________________`,
    fields: [
      { id: 'f-ov-city', label: 'City / Execution Place', label_ur: 'شہر / مقامِ تحریر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-ov-date', label: 'Agreement Date', label_ur: 'تاریخِ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-ov-an', label: '1st Party (Agent / Sponsor) Name', label_ur: 'فریقِ اوّل (ایجنٹ / ذمہ دار) کا نام', field_type: 'name', placeholder_key: 'agent_name', required: true },
      { id: 'f-ov-af', label: '1st Party Father Name', label_ur: 'ولدیت فریقِ اوّل', field_type: 'father_name', placeholder_key: 'agent_father', required: true },
      { id: 'f-ov-ac', label: '1st Party CNIC', label_ur: 'شناختی کارڈ فریقِ اوّل', field_type: 'cnic', placeholder_key: 'agent_cnic', required: true },
      { id: 'f-ov-am', label: '1st Party Mobile', label_ur: 'موبائل نمبر فریقِ اوّل', field_type: 'mobile', placeholder_key: 'agent_mobile', required: true },
      { id: 'f-ov-aa', label: '1st Party Address', label_ur: 'پتہ فریقِ اوّل', field_type: 'address', placeholder_key: 'agent_address', required: true },
      { id: 'f-ov-pn', label: '2nd Party (Applicant) Name', label_ur: 'فریقِ دوم (امیدوار) کا نام', field_type: 'name', placeholder_key: 'applicant_name', required: true },
      { id: 'f-ov-pf', label: '2nd Party Father Name', label_ur: 'ولدیت فریقِ دوم', field_type: 'father_name', placeholder_key: 'applicant_father', required: true },
      { id: 'f-ov-pc', label: '2nd Party CNIC', label_ur: 'شناختی کارڈ فریقِ دوم', field_type: 'cnic', placeholder_key: 'applicant_cnic', required: true },
      { id: 'f-ov-pp', label: '2nd Party Passport Number', label_ur: 'پاسپورٹ نمبر فریقِ دوم', field_type: 'short_text', placeholder_key: 'applicant_passport', required: true },
      { id: 'f-ov-pm', label: '2nd Party Mobile', label_ur: 'موبائل نمبر فریقِ دوم', field_type: 'mobile', placeholder_key: 'applicant_mobile', required: true },
      { id: 'f-ov-pa', label: '2nd Party Address', label_ur: 'پتہ فریقِ دوم', field_type: 'address', placeholder_key: 'applicant_address', required: true },
      { id: 'f-ov-add', label: 'Additional Co-Applicants (Optional)', label_ur: 'دیگر شریک امیدواران (اگر ہوں، نام و پاسپورٹ)', field_type: 'long_text', placeholder_key: 'additional_applicants', default_value: 'کوئی نہیں / صرف مذکورہ بالا امیدوار', required: false },
      { id: 'f-ov-cnt', label: 'Destination Country', label_ur: 'مطلوبہ ملک (جہاں ویزا لگنا ہے)', field_type: 'short_text', placeholder_key: 'destination_country', placeholder_ur: 'مثلاً: سعودی عرب / متحدہ عرب امارات / لیبیا', required: true },
      { id: 'f-ov-trd', label: 'Job Trade / Category', label_ur: 'ملازمت کا شعبہ / ٹریڈ', field_type: 'short_text', placeholder_key: 'job_trade', placeholder_ur: 'مثلاً: ڈرائیور / الیکٹریشن / ہیلپر', required: true },
      { id: 'f-ov-dur', label: 'Visa Processing Duration (Days)', label_ur: 'ویزا حصول کی مقررہ مدت (ایام)', field_type: 'short_text', placeholder_key: 'visa_duration_days', default_value: '90', required: true },
      { id: 'f-ov-sdt', label: 'Passport Submission / Start Date', label_ur: 'معاہدہ و پاسپورٹ حوالگی کی تاریخ', field_type: 'date', placeholder_key: 'start_date', required: true },
      { id: 'f-ov-tot', label: 'Total Agreed Fee (PKR)', label_ur: 'کل طے شدہ رقم / فیس (روپے)', field_type: 'amount', placeholder_key: 'total_fee_pkr', required: true },
      { id: 'f-ov-adv', label: 'Advance Paid (PKR)', label_ur: 'وصول شدہ ایڈوانس رقم (روپے)', field_type: 'amount', placeholder_key: 'advance_paid_pkr', required: true },
      { id: 'f-ov-mod', label: 'Advance Payment Mode', label_ur: 'ایڈوانس ادائیگی کا طریقہ', field_type: 'short_text', placeholder_key: 'advance_payment_mode', default_value: 'نقد روبرو گواہان', required: true },
      { id: 'f-ov-sec', label: 'Installment on Visa Stamping (PKR)', label_ur: 'ویزا لگنے / اسٹیمپنگ پر ادائیگی (روپے)', field_type: 'amount', placeholder_key: 'second_installment_pkr', required: true },
      { id: 'f-ov-bal', label: 'Balance on Flight Ticket (PKR)', label_ur: 'بقیہ رقم بوقتِ ٹکٹ و روانگی (روپے)', field_type: 'amount', placeholder_key: 'balance_on_ticket_pkr', required: true },
      { id: 'f-ov-sal', label: 'Guaranteed Monthly Salary (with Currency)', label_ur: 'ضمانت شدہ ماہانہ تنخواہ (معہ کرنسی)', field_type: 'short_text', placeholder_key: 'guaranteed_salary', placeholder_ur: 'مثلاً: 2,000 سعودی ریال / 600 USD', required: true },
      { id: 'f-ov-ref', label: 'Refund Window on Failure (Days)', label_ur: 'ناکام ہونے پر رقم واپسی کی مہلت (ایام)', field_type: 'short_text', placeholder_key: 'refund_days', default_value: '30', required: true },
      { id: 'f-ov-w1n', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-ov-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-ov-w2n', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-ov-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },

  // ==========================================================================
  // 2. OVERSEAS EMPLOYMENT SERVICES AFFIDAVIT (English)
  // ==========================================================================
  {
    id: 'tpl-aff-overseas-employment',
    category_id: 'cat-overseas',
    subcategory_id: 'sub-ovs-affidavits',
    title: 'Overseas Employment Services Affidavit (OEP Declaration)',
    title_ur: 'بیانِ حلفی برائے بیرونِ ملک ملازمت و اوورسیز ایمپلائمنٹ سروسز',
    description: 'Formal sworn affidavit for overseas employment candidates covering CV submission, official bank/cheque payment rules, sub-agent prohibition, and visa refund policy.',
    description_ur: 'اوورسیز ایمپلائمنٹ اداروں میں جمع کرانے کے لیے باضابطہ بیانِ حلفی بمعہ بینک/چیک ادائیگی، ایجنٹ ممانعت اور ریفنڈ پالیسی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `AFFIDAVIT / SOLEMN DECLARATION FOR OVERSEAS EMPLOYMENT SERVICES

Submitted to: {{organization_name}} ({{oep_license_no}})

I, {{applicant_name}}, S/O / D/O {{applicant_father}}, holding CNIC No. {{applicant_cnic}} and Passport No. {{passport_no}}, Mobile No. {{applicant_mobile}}, resident of {{applicant_address}}, do hereby solemnly affirm and declare on oath as under:

1. Voluntary Submission & Trade Selection:
That I have voluntarily submitted my CV, passport, and supporting credentials to {{organization_name}} for overseas employment consideration in the trade/category of "{{applied_trade}}" for {{destination_country}}.

2. Official Payment Channel Only:
That I undertake to make all prescribed fees, service charges, and deposits exclusively through crossed cheque, bank draft, pay order, or official designated bank deposit strictly in the name of {{organization_name}}, and I shall never hand over cash to any individual without an official numbered receipt.

3. Prohibition of Sub-Agents & Third-Party Intermediaries:
That I have not engaged any sub-agent, tout, or unauthorized intermediary, nor have I paid any amount to any third party. Should I make any unauthorized payment to any private person or sub-agent, I shall be solely responsible for the consequences and {{organization_name}} shall bear zero financial or legal liability therefor.

4. Free Will & Absence of Coercion:
That I am executing this Affidavit of my own free will, in full possession of my senses, without any coercion, pressure, or undue influence from any quarter.

5. Refund Policy Prior to Deployment:
That if I submit a written application requesting return of my documents or refund prior to visa issuance/deployment, {{organization_name}} shall process the refund strictly as per official policy after deducting actual non-refundable embassy visa fees, medical/GAMCA, biometric, or statutory processing charges already incurred on my file.

6. Voluntary Withdrawal After Visa Issuance:
That in the event I voluntarily refuse or withdraw from travelling after my overseas work visa has been stamped/endorsed or air ticket issued, any non-refundable visa, ticketing, and government processing expenses incurred shall be forfeited and shall not be refundable.

7. Truthfulness of Particulars:
That all personal, academic, experience, and identity particulars furnished by me are genuine and accurate, and I accept full legal responsibility if any document or statement is found incorrect.

VERIFICATION:
Verified on oath at {{execution_place}} on this {{date}} that the contents of paragraphs 1 to 7 of this Affidavit are true and correct to the best of my knowledge and belief, and nothing material has been concealed therefrom.

DEPONENT SIGNATURE: ________________________
Thumb Impression: ________________________
Name: {{applicant_name}}
CNIC No.: {{applicant_cnic}} | Passport No.: {{passport_no}}

WITNESS NO. 1:                                  WITNESS NO. 2:
Name: {{witness_1_name}}                        Name: {{witness_2_name}}
CNIC: {{witness_1_cnic}}                        CNIC: {{witness_2_cnic}}
Signature: ________________________             Signature: ________________________`,
    fields: [
      { id: 'f-oep-org', label: 'Overseas Employment Organization / OEP Name', label_ur: 'اوورسیز ایمپلائمنٹ ادارے کا نام', field_type: 'short_text', placeholder_key: 'organization_name', default_value: 'Fauji Foundation Overseas Employment Services', required: true },
      { id: 'f-oep-lic', label: 'OEP License / Reference No. (Optional)', label_ur: 'لائسنس / ریفرنس نمبر (اختیاری)', field_type: 'short_text', placeholder_key: 'oep_license_no', default_value: 'Overseas Employment Promoter', required: false },
      { id: 'f-oep-an', label: 'Applicant / Deponent Name', label_ur: 'سائل / محلف کا مکمل نام', field_type: 'name', placeholder_key: 'applicant_name', required: true },
      { id: 'f-oep-af', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'applicant_father', required: true },
      { id: 'f-oep-ac', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'applicant_cnic', required: true },
      { id: 'f-oep-pp', label: 'Passport Number', label_ur: 'پاسپورٹ نمبر', field_type: 'short_text', placeholder_key: 'passport_no', required: true },
      { id: 'f-oep-am', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'applicant_mobile', required: true },
      { id: 'f-oep-aa', label: 'Permanent Residential Address', label_ur: 'مستقل رہائشی پتہ', field_type: 'address', placeholder_key: 'applicant_address', required: true },
      { id: 'f-oep-trd', label: 'Applied Job Trade / Category', label_ur: 'ملازمت کا شعبہ / ٹریڈ', field_type: 'short_text', placeholder_key: 'applied_trade', placeholder: 'e.g. Heavy Driver / Technician / Security Guard', required: true },
      { id: 'f-oep-cnt', label: 'Destination Country', label_ur: 'متعلقہ ملک', field_type: 'short_text', placeholder_key: 'destination_country', placeholder: 'e.g. Saudi Arabia / UAE / Qatar', required: true },
      { id: 'f-oep-plc', label: 'Place of Execution / Verification', label_ur: 'مقامِ تصدیق و تحریر', field_type: 'short_text', placeholder_key: 'execution_place', default_value: 'Rawalpindi / Islamabad', required: true },
      { id: 'f-oep-date', label: 'Verification Date', label_ur: 'تاریخِ تحریر و تصدیق', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-oep-w1n', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-oep-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-oep-w2n', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-oep-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },

  // ==========================================================================
  // 3. SOLAR SYSTEM INSTALLMENT SALE, WARRANTY & MAINTENANCE AGREEMENT (Urdu)
  // ==========================================================================
  {
    id: 'tpl-priv-solar-installment',
    category_id: 'cat-vehicles-installments',
    subcategory_id: 'sub-vi-solar',
    title: 'Solar System Installment Sale, Warranty & Maintenance Agreement',
    title_ur: 'معاہدہ خرید و فروخت سولر سسٹم بر اقساط، وارنٹی و مینٹیننس سروسز',
    description: 'Comprehensive installment sale contract for residential/commercial solar systems with plate/inverter specs, warranties, security cheques, and periodic maintenance.',
    description_ur: 'سولر پینلز و انورٹر کی اقساط پر خرید و فروخت، وارنٹی و گارنٹی، پوسٹ ڈیٹڈ سیکیورٹی چیک اور سالانہ مینٹیننس سروس کا مکمل معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ خرید و فروخت سولر سسٹم بر اقساط، وارنٹی و مینٹیننس سروسز

آج مورخہ {{date}} کو بمقام {{city}} فریقینِ ذیل کے مابین بقائمی ہوش و حواس یہ معاہدہ خرید و فروخت و انسٹالیشن طے پاتا ہے:

فریقِ اوّل (خریدار / صارف): {{buyer_name}} ولد {{buyer_father}}، حامل شناختی کارڈ نمبر {{buyer_cnic}}، موبائل نمبر {{buyer_mobile}}، ساکن {{buyer_address}}۔

فریقِ دوم (فروخت کنندہ / سولر کمپنی): {{seller_company}} معرفت مجاز نمائندہ {{seller_rep_name}}، شناختی کارڈ نمبر {{seller_cnic}}، موبائل نمبر {{seller_mobile}}، دفتر پتہ {{seller_address}}۔

تفصیلِ سولر سسٹم و مقامِ تنصیب:
کل صلاحیت: {{system_capacity_kw}} کلوواٹ (kW) | مقامِ تنصیب: {{installation_address}}
تفصیلِ سولر پینلز: {{solar_plates_spec}}
تفصیلِ انورٹر: {{inverter_spec}}
اسٹرکچر / بیٹری و دیگر آلات: {{battery_or_structure_spec}}

فریقین کے مابین طے شدہ شرائط:

1۔ فراہمی و تنصیب:
یہ کہ فریقِ دوم نے مندرجہ بالا مکمل سولر سسٹم معہ مطلوبہ وائرنگ و اسٹرکچر، فریقِ اوّل کے مذکورہ مقام پر نصب کر کے چالو حالت میں فراہم کرنے کا ذمہ لیا ہے۔

2۔ سولر پلیٹس اور انورٹر کی وارنٹی و گارنٹی:
یہ کہ سولر پلیٹس کی پرفارمنس وارنٹی {{panel_warranty_years}} سال اور سولر انورٹر کی کمپنی گارنٹی/وارنٹی {{inverter_warranty_years}} سال ہوگی۔ مدتِ وارنٹی کے دوران کسی تکنیکی نقص یا خرابی کی صورت میں فریقِ دوم کمپنی شرائط کے مطابق مرمت یا تبدیلی کا پابند ہوگا۔

3۔ کل قیمت، پیشگی ایڈوانس اور بقیہ رقم:
یہ کہ مذکورہ مکمل سولر سسٹم کی کل قیمت مبلغ {{total_amount_pkr}} روپے طے پائی ہے، جس میں سے فریقِ اوّل نے بطور پیشگی ایڈوانس مبلغ {{advance_amount_pkr}} روپے ادا کر دیے ہیں اور بقیہ واجب الادا رقم مبلغ {{remaining_amount_pkr}} روپے ہے۔

4۔ ماہانہ اقساط کا جدول:
یہ کہ بقیہ رقم مبلغ {{remaining_amount_pkr}} روپے کو کل {{installment_count}} یکساں ماہانہ اقساط میں تقسیم کیا گیا ہے، اور فریقِ اوّل ہر ماہ کی تاریخ {{installment_due_day}} تک فی قسط مبلغ {{monthly_installment_pkr}} روپے (پہلی قسط از تاریخ {{first_installment_date}}) فریقِ دوم کو باقاعدہ رسید کے عوض ادا کرنے کا پابند ہوگا۔

5۔ ضمانتی پوسٹ ڈیٹڈ چیک (Security Cheques):
یہ کہ اقساط کی بروقت ادائیگی کی ضمانت کے طور پر فریقِ اوّل نے کل {{security_cheques_count}} عدد پوسٹ ڈیٹڈ چیک بینک {{bank_name}} (چیک نمبرز: {{security_cheques_numbers}}) فریقِ دوم کے حوالے کیے ہیں۔ ہر قسط کی نقد یا آن لائن بینک ادائیگی مکمل ہونے پر متعلقہ ماہ کا چیک فریقِ اوّل کو فوراً واپس کیا جائے گا۔

6۔ عدمِ ادائیگی و چیک ڈس آنر:
یہ کہ اگر فریقِ اوّل مسلسل {{default_grace_installments}} ماہ کی اقساط ادا کرنے میں ناکام رہے یا کوئی چیک ڈس آنر ہو جائے تو فریقِ دوم کو حق حاصل ہوگا کہ باقی رقم یکمشت وصول کرے، یا سسٹم واپس قبضے میں لے، یا تعزیراتِ پاکستان دفعہ 489-F و دیگر مروجہ قوانین کے تحت چارہ جوئی عمل میں لائے۔

7۔ باقاعدہ مینٹیننس اور معائنہ:
یہ کہ فریقِ دوم سسٹم کی تنصیب کے بعد مدت {{maintenance_years}} سال تک ہر {{maintenance_interval_months}} ماہ بعد موقع پر آ کر سولر پینلز، کنکشنز اور انورٹر کی کارکردگی کا تکنیکی معائنہ و ضروری مینٹیننس فراہم کرے گا۔

8۔ تکمیل و منتقلیِ ملکیت:
یہ کہ تمام اقساط کی مکمل ادائیگی اور کلیئرنس کے بعد فریقِ اوّل مذکورہ سولر سسٹم کا بلا شرکتِ غیرے مکمل مالک تصور ہوگا۔

دستخط و نشان انگوٹھا فریقِ اوّل (خریدار): ________________________
نام: {{buyer_name}} ({{buyer_cnic}})

دستخط و مہر فریقِ دوم (فروخت کنندہ): ________________________
نام: {{seller_rep_name}} ({{seller_cnic}})

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})    دستخط: ___________________
گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})    دستخط: ___________________`,
    fields: [
      { id: 'f-sol-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-sol-date', label: 'Agreement Date', label_ur: 'تاریخِ معاہدہ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-sol-bn', label: '1st Party (Buyer) Name', label_ur: 'خریدار (فریقِ اوّل) کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-sol-bf', label: 'Buyer Father Name', label_ur: 'ولدیت خریدار', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-sol-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-sol-bm', label: 'Buyer Mobile', label_ur: 'موبائل نمبر خریدار', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-sol-ba', label: 'Buyer Residential Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-sol-sc', label: '2nd Party (Solar Company / Firm Name)', label_ur: 'سولر کمپنی / فرم کا نام', field_type: 'short_text', placeholder_key: 'seller_company', required: true },
      { id: 'f-sol-sn', label: 'Authorized Representative Name', label_ur: 'فروخت کنندہ نمائندے کا نام', field_type: 'name', placeholder_key: 'seller_rep_name', required: true },
      { id: 'f-sol-scn', label: 'Representative CNIC', label_ur: 'شناختی کارڈ فروخت کنندہ', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-sol-sm', label: 'Company Mobile', label_ur: 'موبائل نمبر کمپنی', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-sol-sa', label: 'Company Office Address', label_ur: 'کمپنی / دکان کا پتہ', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-sol-kw', label: 'System Capacity (kW)', label_ur: 'سسٹم کی صلاحیت (kW)', field_type: 'short_text', placeholder_key: 'system_capacity_kw', placeholder_ur: 'مثلاً: 5 kW / 10 kW', required: true },
      { id: 'f-sol-ins', label: 'Installation Site Address', label_ur: 'مقامِ تنصیب (جہاں سسٹم لگے گا)', field_type: 'address', placeholder_key: 'installation_address', required: true },
      { id: 'f-sol-plt', label: 'Solar Panels Brand, Wattage & Quantity', label_ur: 'سولر پلیٹس کی تفصیل (برانڈ، واٹ اور تعداد)', field_type: 'short_text', placeholder_key: 'solar_plates_spec', placeholder_ur: 'مثلاً: 10 عدد 585W N-Type پلیٹس', required: true },
      { id: 'f-sol-inv', label: 'Inverter Brand, Model & Capacity', label_ur: 'انورٹر کی تفصیل (برانڈ و ماڈل)', field_type: 'short_text', placeholder_key: 'inverter_spec', placeholder_ur: 'مثلاً: 6kW ہائبرڈ انورٹر', required: true },
      { id: 'f-sol-bat', label: 'Structure / Batteries / Accessories', label_ur: 'فریم، بیٹری اور دیگر سامان (اختیاری)', field_type: 'short_text', placeholder_key: 'battery_or_structure_spec', default_value: 'اسٹینڈرڈ GI اسٹرکچر، DC و AC بریکرز و کیبلز', required: false },
      { id: 'f-sol-pwy', label: 'Solar Panel Warranty (Years)', label_ur: 'سولر پلیٹس وارنٹی (سال)', field_type: 'short_text', placeholder_key: 'panel_warranty_years', default_value: '30', required: true },
      { id: 'f-sol-iwy', label: 'Inverter Warranty (Years)', label_ur: 'انورٹر گارنٹی / وارنٹی (سال)', field_type: 'short_text', placeholder_key: 'inverter_warranty_years', default_value: '10', required: true },
      { id: 'f-sol-tot', label: 'Total Contract Price (PKR)', label_ur: 'کل قیمت معاہدہ (روپے)', field_type: 'amount', placeholder_key: 'total_amount_pkr', required: true },
      { id: 'f-sol-adv', label: 'Advance / Down Payment (PKR)', label_ur: 'پیشگی ایڈوانس رقم (روپے)', field_type: 'amount', placeholder_key: 'advance_amount_pkr', required: true },
      { id: 'f-sol-rem', label: 'Remaining Balance (PKR)', label_ur: 'بقیہ واجب الادا رقم (روپے)', field_type: 'amount', placeholder_key: 'remaining_amount_pkr', required: true },
      { id: 'f-sol-cnt', label: 'Number of Monthly Installments', label_ur: 'اقساط کی کل تعداد (ماہ)', field_type: 'short_text', placeholder_key: 'installment_count', default_value: '6', required: true },
      { id: 'f-sol-emi', label: 'Monthly Installment Amount (PKR)', label_ur: 'ماہانہ قسط کی رقم (روپے)', field_type: 'amount', placeholder_key: 'monthly_installment_pkr', required: true },
      { id: 'f-sol-day', label: 'Monthly Due Day (e.g. 10)', label_ur: 'ہر ماہ ادائیگی کی آخری تاریخ (دن)', field_type: 'short_text', placeholder_key: 'installment_due_day', default_value: '10', required: true },
      { id: 'f-sol-fdt', label: 'First Installment Date', label_ur: 'پہلی قسط کی تاریخ', field_type: 'date', placeholder_key: 'first_installment_date', required: true },
      { id: 'f-sol-chc', label: 'Number of Post-Dated Security Cheques', label_ur: 'ضمانتی پوسٹ ڈیٹڈ چیک کی تعداد', field_type: 'short_text', placeholder_key: 'security_cheques_count', default_value: '6', required: true },
      { id: 'f-sol-bnk', label: 'Cheque Issuing Bank & Branch', label_ur: 'بینک اور برانچ کا نام', field_type: 'short_text', placeholder_key: 'bank_name', required: true },
      { id: 'f-sol-chn', label: 'Security Cheque Numbers', label_ur: 'ضمانتی چیک نمبرز', field_type: 'long_text', placeholder_key: 'security_cheques_numbers', required: true },
      { id: 'f-sol-grc', label: 'Default Trigger Installments', label_ur: 'کتنی اقساط نادہندگی پر کارروائی ہوگی', field_type: 'short_text', placeholder_key: 'default_grace_installments', default_value: '2', required: true },
      { id: 'f-sol-myr', label: 'Free Maintenance Period (Years)', label_ur: 'مینٹیننس سروس کی مدت (سال)', field_type: 'short_text', placeholder_key: 'maintenance_years', default_value: '3', required: true },
      { id: 'f-sol-mit', label: 'Inspection Interval (Months)', label_ur: 'ہر کتنے ماہ بعد معائنہ ہوگا', field_type: 'short_text', placeholder_key: 'maintenance_interval_months', default_value: '4', required: true },
      { id: 'f-sol-w1n', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-sol-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-sol-w2n', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-sol-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },

  // ==========================================================================
  // 4. OVERSEAS EMPLOYMENT & NON-GOVERNMENT SERVICE UNDERTAKING (English)
  // ==========================================================================
  {
    id: 'tpl-aff-overseas-undertaking',
    category_id: 'cat-overseas',
    subcategory_id: 'sub-ovs-affidavits',
    title: 'Overseas Employment & Non-Government Service Undertaking',
    title_ur: 'انڈر ٹیکنگ و حلفیہ اقرار نامہ برائے غیر سرکاری ملازمت (بیرونِ ملک روزگار)',
    description: 'Formal overseas employment undertaking declaring non-government/non-armed-forces active service, full indemnity to the OEP, and waiver of baseless claims.',
    description_ur: 'بیرونِ ملک روزگار پر روانگی کے لیے سرکاری یا نیم سرکاری ملازمت نہ ہونے، ادارے کو مکمل بری الذمہ رکھنے اور قانونی تصدیق کا انڈر ٹیکنگ بانڈ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `SOLEMN UNDERTAKING & NON-GOVERNMENT SERVICE DECLARATION
(FOR OVERSEAS EMPLOYMENT)

Submitted to: {{oep_name}} ({{oep_license_no}})
Destination Country: {{destination_country}} | Trade / Position: {{job_designation}}

I, {{deponent_name}}, S/O / D/O {{deponent_father}}, holding CNIC No. {{deponent_cnic}} and Passport No. {{passport_no}}, Mobile No. {{deponent_mobile}}, resident of {{deponent_address}}, do hereby solemnly affirm, undertake, and declare as under:

1. Accuracy of Credentials & Passport Particulars:
That I am proceeding to {{destination_country}} for overseas employment in the trade/designation of "{{job_designation}}" through {{oep_name}}, and that all personal, identity, passport, and professional details provided by me are completely true, genuine, and accurate.

2. Declaration of Non-Government / Non-Semi-Government Active Service:
That I am NOT currently serving in any Federal or Provincial Government department, Semi-Government organization, Autonomous Body, Armed Forces, or Law Enforcement Agency of Pakistan (nor am I bound by any active departmental service bond, pending inquiry, or Exit Control restriction). Should I be retired or previously employed in any public body, all lawful clearances/NOCs have already been duly obtained.

3. Acceptance of Foreign Employment & Local Laws:
That I have fully understood the nature of my employment, working conditions, and compensation terms in {{destination_country}}, and I undertake to abide strictly by the laws of the host country and employer regulations.

4. Unconditional Indemnity & Hold-Harmless Covenant:
That if at any stage my declaration regarding non-government service, travel clearance, or personal credentials is found to be false, forged, or inaccurate, or if my departure is stopped by Immigration/FIA/Employer on account of any hidden departmental or personal bar, I shall be solely responsible for all financial and legal consequences, and I hereby unconditionally indemnify {{oep_name}} against any resulting claims, penalties, or damages.

5. Waiver of Baseless Claims & Litigation:
That having voluntarily executed this Undertaking with complete awareness, I shall have no legal claim, cause of action, or right to initiate any frivolous litigation against {{oep_name}} in respect of matters arising out of my own misrepresentation, voluntary withdrawal, or non-compliance with host country rules.

VERIFICATION:
Verified at {{execution_place}} on this {{date}} that the contents of this Undertaking from paragraphs 1 to 5 are true and correct to the best of my knowledge and belief and nothing material has been concealed therefrom.

DEPONENT SIGNATURE: ________________________
Thumb Impression: ________________________
Name: {{deponent_name}}
CNIC: {{deponent_cnic}} | Passport: {{passport_no}}

WITNESS NO. 1:                                  WITNESS NO. 2:
Name: {{witness_1_name}}                        Name: {{witness_2_name}}
CNIC: {{witness_1_cnic}}                        CNIC: {{witness_2_cnic}}
Signature: ________________________             Signature: ________________________`,
    fields: [
      { id: 'f-oet-oep', label: 'Overseas Employment Promoter (OEP) Name', label_ur: 'اوورسیز ایمپلائمنٹ پروموٹر (کمپنی) کا نام', field_type: 'short_text', placeholder_key: 'oep_name', default_value: 'M/s Ishraq International (Overseas Employment Promoter)', required: true },
      { id: 'f-oet-lic', label: 'OEP License / Office Reference (Optional)', label_ur: 'لائسنس / آفس ریفرنس (اختیاری)', field_type: 'short_text', placeholder_key: 'oep_license_no', default_value: 'OEP License Holder', required: false },
      { id: 'f-oet-cnt', label: 'Destination Country', label_ur: 'مطلوبہ ملک', field_type: 'short_text', placeholder_key: 'destination_country', default_value: 'Libya', required: true },
      { id: 'f-oet-job', label: 'Job Trade / Designation', label_ur: 'ملازمت کا عہدہ / ٹریڈ', field_type: 'short_text', placeholder_key: 'job_designation', placeholder: 'e.g. Skilled Technician / Operator / Helper', required: true },
      { id: 'f-oet-dn', label: 'Deponent Full Name', label_ur: 'اقرار کنندہ کا مکمل نام', field_type: 'name', placeholder_key: 'deponent_name', required: true },
      { id: 'f-oet-df', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'deponent_father', required: true },
      { id: 'f-oet-dc', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'deponent_cnic', required: true },
      { id: 'f-oet-pp', label: 'Passport Number', label_ur: 'پاسپورٹ نمبر', field_type: 'short_text', placeholder_key: 'passport_no', required: true },
      { id: 'f-oet-dm', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'deponent_mobile', required: true },
      { id: 'f-oet-da', label: 'Residential Address', label_ur: 'مستقل پتہ', field_type: 'address', placeholder_key: 'deponent_address', required: true },
      { id: 'f-oet-plc', label: 'Place of Execution', label_ur: 'مقامِ تحریر', field_type: 'short_text', placeholder_key: 'execution_place', default_value: 'Islamabad / Rawalpindi', required: true },
      { id: 'f-oet-date', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-oet-w1n', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-oet-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-oet-w2n', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-oet-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },

  // ==========================================================================
  // 5. ABSOLUTE SALE DEED OF RESIDENTIAL HOUSE / PROPERTY (Urdu)
  // ==========================================================================
  {
    id: 'tpl-con-house-sale-deed',
    category_id: 'cat-property-sale',
    subcategory_id: 'sub-prop-sale-deeds',
    title: 'Absolute Sale Deed of Residential House / Property (Bai Nama)',
    title_ur: 'بیع نامہ قطعی و دائمی مکان رہائشی / جائیداد',
    description: 'Complete Urdu sale deed (Bai Nama Qatai) with title chain, four boundaries (Hudood Arbaa), full payment receipt, possession handover, seller indemnity, and revenue mutation authority.',
    description_ur: 'مکان یا رہائشی جائیداد کی مکمل فروخت (بیع نامہ قطعی) بمعہ سابقہ حقِ ملکیت، حدود اربعہ، کل زرِ ثمن کی وصولی، حوالگی قبضہ، ضمانتِ بائع اور انتقال/اندراجِ محکمہ مال کے اختیارات۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بیع نامہ قطعی و دائمی مکان رہائشی / جائیداد غیر منقولہ

مالیت اسٹامپ پیپر: {{stamp_value_pkr}} (تعداد قطعات: {{stamp_sheets}})
محلِ وقوع: {{mauza_or_sector}}، تحصیل {{tehsil}}، ضلع {{district}}

آج مورخہ {{date}} کو بحقِ فریقینِ ذیل یہ بیع نامہ قطعی و دائمی بقائمی ہوش و حواس و برضا و رغبت تحریر و تکمیل پاتا ہے:

فریقِ اوّل (بائع / فروخت کنندہ):
جناب / محترمہ {{seller_name}} ولد / زوجہ {{seller_father}}، حامل شناختی کارڈ نمبر {{seller_cnic}}، موبائل نمبر {{seller_mobile}}، ساکن {{seller_address}}۔

فریقِ دوم (مشتری / خریدار):
جناب / محترمہ {{buyer_name}} ولد / زوجہ {{buyer_father}}، حامل شناختی کارڈ نمبر {{buyer_cnic}}، موبائل نمبر {{buyer_mobile}}، ساکن {{buyer_address}}۔

جدولِ تفصیلِ جائیدادِ مبیعہ و حدودِ اربعہ:
• قسمِ جائیداد: {{property_type}} | مکان / پلاٹ / دکان نمبر: {{house_plot_no}}
• گلی / محلہ / موضع / سیکٹر: {{mauza_or_sector}} | تحصیل: {{tehsil}} | ضلع: {{district}}
• کھیوٹ / کھتونی / خسرہ نمبر: {{property_dimensions_or_khasra}} | سابقہ رجسٹری / PT-1 / فرد حوالہ: {{prior_title_reference}}
• کل رقبہ: {{property_area}} | پیمائش (فرنٹ × لمبائی): {{dimensions}}
• تعمیراتی تفصیل و میٹرز (بجلی/گیس/پانی): {{construction_utilities}}
• حدودِ اربعہ — شمالاً: {{boundary_north}} | جنوباً: {{boundary_south}} | شرقاً: {{boundary_east}} | غرباً: {{boundary_west}}

اقرار و شرائطِ بیع نامہ:

1۔ حقِ ملکیت و عدمِ بار کی ضمانت:
یہ کہ من بائع (فریقِ اوّل) مندرجہ بالا جدول کی جائیداد معہ جملہ تعمیرات، بجلی/گیس/پانی کے کنکشنز، میٹرز اور حقِ گزر کا تنہا اور قانونی مالک و قابض ہے، اور جائیدادِ ہٰذا ہر قسم کے رہن، کفالت، قرض، ٹیکس، سرکاری واجبات، عدالتی حکمِ امتناعی اور قانونی تنازعے سے بالکل پاک و صاف ہے۔

2۔ کل زرِ ثمن اور مکمل ادائیگی:
یہ کہ من بائع نے اپنی آزاد مرضی، ہوش و حواس اور معقول ضرورت کے پیشِ نظر مذکورہ بالا مکمل جائیداد معہ جملہ حقوقِ ملحقہ بعوض کل زرِ ثمن مبلغ {{sale_amount_pkr}} روپے (بالفاظ: {{sale_amount_words}} روپے فقط) فریقِ دوم (مشتری) کے ہاتھ بیع قطعی و دائمی کر دی ہے، اور کل زرِ ثمن مبلغ {{sale_amount_pkr}} روپے بذریعہ {{payment_mode}} روبرو گواہان کامل وصول پا لیے ہیں، اب فریقِ دوم کے ذمے کوئی پیسہ یا رقم باقی واجب الادا نہیں ہے۔

3۔ حوالگی قبضہ و دخل:
یہ کہ من بائع نے آج ہی جائیدادِ مبیعہ کا عملی، خالی و مالکانہ قبضہ و دخل بمعہ اصل کاغذاتِ ملکیت ({{possession_status}}) فریقِ دوم کے حوالے کر دیا ہے۔ آج سے فریقِ دوم مذکورہ جائیداد میں ہر طرح کے تصرفات، رہائش، تعمیر یا مزید فروخت کا بلا شرکتِ غیرے مکمل مالک و مختار ہے۔

4۔ مکمل ضمانتِ بائع و ذمہ داری:
یہ کہ اگر آئندہ کسی وقت مذکورہ جائیداد یا اس کی سابقہ ملکیت میں کوئی نقص، عیب، بارِ قرض، یا کسی فریق یا وارث کی جانب سے کوئی دعویٰ و جھگڑا پیدا ہو تو من بائع ذاتی طور پر اور اپنی دیگر جملہ منقولہ و غیر منقولہ جائیداد سے اس کے ازالے اور فریقِ دوم کو پہنچنے والے جملہ نقصان معہ اخراجاتِ مقدمہ کی ادائیگی کا مکمل ذمہ دار و ضامن ہوگا۔

5۔ محکمہ مال، رجسٹری، PT-1 و سرکاری دفاتر میں انتقال کا حق:
یہ کہ فریقِ دوم مجاز ہوگا کہ بیع نامہ ہٰذا کی بنیاد پر متعلقہ سب رجسٹرار آفس، محکمہ مال (انتقال/فرد)، ایکسائز اینڈ ٹیکسیشن (PT-1)، میونسپل کمیٹی، سوسائٹی یا واپڈا/سوئی گیس سمیت جملہ سرکاری و نیم سرکاری دفاتر میں اپنا نام بطور مالک درج و منتقل کرا لے، اور من بائع بوقتِ ضرورت پیش ہو کر تصدیق و دستخط کرنے کا پابند رہے گا۔

6۔ ورثاء و خاندانی عدمِ دعویٰ:
یہ کہ آج کے بعد من بائع یا اس کی اولاد، اہلِ خانہ یا شرعی و قانونی ورثاء کا مذکورہ جائیدادِ مبیعہ سے کسی قسم کا کوئی تعلق، واسطہ یا حقِ دعویٰ باقی نہیں رہا، یہ جائیداد خالصتاً مشتری ({{buyer_name}}) کے حق میں بیع قطعی ہو چکی ہے۔

7۔ اقرار و تکمیل:
یہ چند الفاظ بطور بیع نامہ قطعی و دائمی بقائمی ہوش و حواس تحریر کر دیے گئے ہیں تاکہ سند رہے اور بوقتِ ضرورت کام آوے۔

دستخط و نشانِ انگوٹھا بائع (فریقِ اوّل): ________________________       دستخط و نشانِ انگوٹھا مشتری (فریقِ دوم): ________________________
نام: {{seller_name}} ({{seller_cnic}})                                  نام: {{buyer_name}} ({{buyer_cnic}})

گواہ شد (1): {{witness_1_name}} (شناختی کارڈ: {{witness_1_cnic}})        دستخط: ___________________
گواہ شد (2): {{witness_2_name}} (شناختی کارڈ: {{witness_2_cnic}})        دستخط: ___________________`,
    fields: [
      { id: 'f-hsd-sn', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller (Baai) Full Name', label_ur: 'بائع (فروخت کنندہ) کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-hsd-sf', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Father / Husband Name', label_ur: 'ولدیت / زوجیت بائع', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-hsd-sc', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller CNIC', label_ur: 'شناختی کارڈ بائع', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-hsd-sm', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Mobile', label_ur: 'موبائل نمبر بائع', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-hsd-sa', section_id: 'seller', section_title_ur: 'فریقِ اوّل (بائع / فروخت کنندہ)', label: 'Seller Residential Address', label_ur: 'پتہ بائع', field_type: 'address', placeholder_key: 'seller_address', required: true },

      { id: 'f-hsd-bn', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer (Mushtari) Full Name', label_ur: 'مشتری (خریدار) کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-hsd-bf', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Father / Husband Name', label_ur: 'ولدیت / زوجیت مشتری', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-hsd-bc', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ مشتری', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-hsd-bm', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Mobile', label_ur: 'موبائل نمبر مشتری', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-hsd-ba', section_id: 'buyer', section_title_ur: 'فریقِ دوم (مشتری / خریدار)', label: 'Buyer Residential Address', label_ur: 'پتہ مشتری', field_type: 'address', placeholder_key: 'buyer_address', required: true },

      { id: 'f-hsd-pt', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Property Type', label_ur: 'قسمِ جائیداد', field_type: 'dropdown', placeholder_key: 'property_type', required: true, options: ['Residential House', 'Commercial Shop / Plaza', 'Residential Plot', 'Flat / Apartment'], options_ur: ['رہائشی مکان', 'کمرشل دکان / پلازہ', 'رہائشی پلاٹ', 'فلیٹ / اپارٹمنٹ'], default_value: 'رہائشی مکان' },
      { id: 'f-hsd-hno', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'House / Plot / Shop No.', label_ur: 'مکان / پلاٹ / دکان نمبر', field_type: 'short_text', placeholder_key: 'house_plot_no', placeholder_ur: 'مثلاً: مکان نمبر 14-B', required: true },
      { id: 'f-hsd-mz', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Street / Mohalla / Mauza / Sector', label_ur: 'گلی / محلہ / موضع / کالونی', field_type: 'short_text', placeholder_key: 'mauza_or_sector', required: true },
      { id: 'f-hsd-th', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Tehsil', label_ur: 'تحصیل', field_type: 'short_text', placeholder_key: 'tehsil', required: true },
      { id: 'f-hsd-dt', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'District', label_ur: 'ضلع', field_type: 'short_text', placeholder_key: 'district', required: true },
      { id: 'f-hsd-ar', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Total Property Area', label_ur: 'مکان کا کل رقبہ (مرلہ / مربع فٹ)', field_type: 'short_text', placeholder_key: 'property_area', placeholder_ur: 'مثلاً: 5 مرلہ (1125 مربع فٹ)', required: true },
      { id: 'f-hsd-dim', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Dimensions (Front x Depth)', label_ur: 'پیمائش (فرنٹ × لمبائی فٹ)', field_type: 'short_text', placeholder_key: 'dimensions', placeholder_ur: 'مثلاً: 25 فٹ × 45 فٹ', default_value: 'حسبِ موقع پیمائش', required: false },
      { id: 'f-hsd-kh', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Khewat / Khatooni / Khasra No.', label_ur: 'کھیوٹ / کھتونی / خسرہ نمبر', field_type: 'short_text', placeholder_key: 'property_dimensions_or_khasra', required: true },
      { id: 'f-hsd-pr', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Prior Title / PT-1 / Fard Ref', label_ur: 'سابقہ حقِ ملکیت کا حوالہ (رجسٹری / PT-1 / فرد)', field_type: 'short_text', placeholder_key: 'prior_title_reference', required: true },
      { id: 'f-hsd-con', section_id: 'property', section_title_ur: 'جائیداد کی مکمل تفصیل (قسم، نمبر، خسرہ، PT-1، رقبہ و تعمیرات)', label: 'Construction & Utility Meters', label_ur: 'تعمیراتی تفصیل و میٹرز (بجلی/گیس/پانی)', field_type: 'short_text', placeholder_key: 'construction_utilities', default_value: 'پختہ تعمیرات بمعہ بجلی، سوئی گیس اور پانی کے میٹرز', required: false },

      { id: 'f-hsd-n', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'North Boundary (Shumalan)', label_ur: 'حدِ شمال (North)', field_type: 'short_text', placeholder_key: 'boundary_north', required: true },
      { id: 'f-hsd-s', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'South Boundary (Junooban)', label_ur: 'حدِ جنوب (South)', field_type: 'short_text', placeholder_key: 'boundary_south', required: true },
      { id: 'f-hsd-e', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'East Boundary (Sharqan)', label_ur: 'حدِ مشرق (East)', field_type: 'short_text', placeholder_key: 'boundary_east', required: true },
      { id: 'f-hsd-w', section_id: 'boundaries', section_title_ur: 'حدودِ اربعہ (چاروں اطراف)', label: 'West Boundary (Gharban)', label_ur: 'حدِ مغرب (West)', field_type: 'short_text', placeholder_key: 'boundary_west', required: true },

      { id: 'f-hsd-amt', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Total Sale Consideration (PKR)', label_ur: 'کل زرِ ثمن (ہندسوں میں، روپے)', field_type: 'amount', placeholder_key: 'sale_amount_pkr', required: true },
      { id: 'f-hsd-wrd', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Sale Consideration in Words', label_ur: 'کل زرِ ثمن (الفاظ میں)', field_type: 'short_text', placeholder_key: 'sale_amount_words', placeholder_ur: 'مثلاً: پینتیس لاکھ', required: true },
      { id: 'f-hsd-pm', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Payment Mode', label_ur: 'ادائیگی کا طریقہ', field_type: 'short_text', placeholder_key: 'payment_mode', default_value: 'نقد روبرو گواہان', required: true },
      { id: 'f-hsd-pos', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Possession & Keys Handover Note', label_ur: 'حوالگی قبضہ و کاغذات کی تفصیل', field_type: 'short_text', placeholder_key: 'possession_status', default_value: 'موقع پر مکمل قبضہ و دخل بمعہ چابیاں حوالہ کر دیا گیا ہے', required: true },
      { id: 'f-hsd-stv', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Stamp Paper Value (Optional)', label_ur: 'اسٹامپ پیپر مالیت (اختیاری)', field_type: 'short_text', placeholder_key: 'stamp_value_pkr', default_value: 'حسبِ ضابطہ اسٹامپ پیپر', required: false },
      { id: 'f-hsd-sts', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Stamp Sheets Count', label_ur: 'اسٹامپ قطعات تعداد', field_type: 'short_text', placeholder_key: 'stamp_sheets', default_value: '2', required: false },
      { id: 'f-hsd-date', section_id: 'payment', section_title_ur: 'زرِ ثمن، قبضہ و اسٹامپ تفصیلات', label: 'Execution Date', label_ur: 'تاریخِ تحریر و تکمیل', field_type: 'date', placeholder_key: 'date', required: true },

      { id: 'f-hsd-w1n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-hsd-w1c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-hsd-w2n', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-hsd-w2c', section_id: 'witnesses', section_title_ur: 'گواہان کی تفصیلات', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },

  // ==========================================================================
  // 6. SPECIAL POWER OF ATTORNEY (LAND / PROPERTY - OVERSEAS PRINCIPAL) (English)
  // ==========================================================================
  {
    id: 'tpl-poa-special-overseas-land',
    category_id: 'cat-courts',
    subcategory_id: '',
    title: 'Special Power of Attorney (Land / Property — Overseas Principal)',
    title_ur: 'مختار نامہ خاص برائے جائیداد و اراضی (اوورسیز پرنسپل)',
    description: 'Comprehensive Special Power of Attorney for overseas or out-of-station property owners authorizing sale, transfer, registration, possession, approvals, and litigation for specific Khasras/plots.',
    description_ur: 'بیرونِ ملک مقیم مالکان کے لیے مخصوص اراضی/خسرہ جات کی فروخت، انتقال، رجسٹری، قبضہ حوالگی، سرکاری منظوری اور عدالتی پیروی کا باضابطہ مختار نامہ خاص۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `SPECIAL POWER OF ATTORNEY

THIS SPECIAL POWER OF ATTORNEY is made and executed on this {{date}} at {{execution_place}} by:

{{principal_name}}, S/O / D/O {{principal_father}}, holding CNIC No. {{principal_cnic}} and Passport No. {{principal_passport}}, permanent resident of {{principal_permanent_address}}, and presently residing at {{principal_overseas_address}} (hereinafter referred to as the "Principal").

WHEREAS, the Principal is the lawful and absolute owner in possession of immovable property / land measuring {{property_area}}, bearing Khasra / Khata / Plot Nos. {{khasra_numbers}}, situated in Revenue Estate / Mauza {{mauza_name}}, Tehsil {{tehsil}}, District {{district}}, Pakistan (hereinafter referred to as the "Said Property").

AND WHEREAS, owing to residing abroad / personal preoccupation, the Principal is unable to personally attend to legal, revenue, and transfer formalities relating to the Said Property in Pakistan;

NOW, THEREFORE, THIS DEED WITNESSES AS FOLLOWS:
I, the Principal, do hereby nominate, constitute, and appoint my {{attorney_relationship}}, {{attorney_name}}, S/O / D/O {{attorney_father}}, holding CNIC No. {{attorney_cnic}}, Mobile No. {{attorney_mobile}}, residing at {{attorney_address}} (hereinafter referred to as the "Attorney"), as my true and lawful Special Attorney to act in my name and on my behalf exclusively in respect of the Said Property, with full power and authority to:

1. Sale, Transfer, Lease, or Mortgage:
Negotiate, agree to sell, transfer, rent, lease, exchange, surrender, mortgage, or gift the Said Property in whole or in part to any person or entity, and receive sale consideration or earnest money on the Principal's behalf.

2. Execute & Register Legal Documents:
Sign, execute, present for registration, and attest before the Sub-Registrar / Revenue Officer any Agreement to Sell, Sale Deed (Bai Nama), Transfer Deed, Mutation (Intiqal), Gift Deed, Lease Deed, Exchange Deed, or Rent Deed, and deliver lawful physical possession of the Said Property.

3. Legal Proceedings:
Institute, prosecute, defend, verify pleadings, file appeals/revisions, or withdraw any civil, revenue, or legal proceedings relating to the Said Property before any competent court or authority.

4. Settlement & Arbitration:
Compromise, settle, compound, or refer to arbitration any claims, boundary matters, or disputes concerning the Said Property.

5. Engage Legal Representation:
Appoint advocates, legal practitioners, revenue consultants, or surveyors and sign Vakalatnama or authorizations on the Principal's behalf for property transfer or dispute resolution.

6. Obtain Government & Municipal Approvals:
Apply for, pursue, and obtain Fard Jamabandi, NOCs, site plans, utility connections, development approvals, or municipal permits from competent government or local authorities.

7. Appear Before Authorities & Revenue Offices:
Appear before the Tehsildar, Patwari, Sub-Registrar, NADRA, Assistant Commissioner, Revenue Courts, Municipal Authorities, or Embassy/Consulate officials in all matters touching the Said Property.

8. General & Incidental Authority:
Perform all lawful acts, deeds, and things necessary or incidental to the exercise of the foregoing powers as fully and effectually as the Principal could personally and lawfully do if present.

The Principal HEREBY AGREES AND UNDERTAKES to ratify, confirm, and honour all acts, deeds, and documents lawfully performed or executed by the said Attorney under this Special Power of Attorney.

IN WITNESS WHEREOF, the Principal has signed and executed this Special Power of Attorney on the date and place first written above.

DEPONENT / PRINCIPAL SIGNATURE: ________________________
Thumb Impression: ________________________
Name: {{principal_name}}
CNIC No.: {{principal_cnic}} | Passport No.: {{principal_passport}}

ATTORNEY SPECIMEN SIGNATURE: ________________________
Name: {{attorney_name}} (CNIC: {{attorney_cnic}})

WITNESS NO. 1:                                  WITNESS NO. 2:
Name: {{witness_1_name}}                        Name: {{witness_2_name}}
CNIC: {{witness_1_cnic}}                        CNIC: {{witness_2_cnic}}
Signature: ________________________             Signature: ________________________`,
    fields: [
      { id: 'f-spoa-plc', label: 'Place of Execution (City / Country)', label_ur: 'مقامِ تحریر و تصدیق', field_type: 'short_text', placeholder_key: 'execution_place', default_value: 'Hazro, District Attock / Hong Kong', required: true },
      { id: 'f-spoa-date', label: 'Execution Date', label_ur: 'تاریخِ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-spoa-pn', label: 'Principal (Owner) Full Name', label_ur: 'مالک (المقر / پرنسپل) کا نام', field_type: 'name', placeholder_key: 'principal_name', required: true },
      { id: 'f-spoa-pf', label: 'Principal Father / Husband Name', label_ur: 'ولدیت / زوجیت مالک', field_type: 'father_name', placeholder_key: 'principal_father', required: true },
      { id: 'f-spoa-pc', label: 'Principal CNIC / NICOP', label_ur: 'شناختی کارڈ / نائیکوپ مالک', field_type: 'cnic', placeholder_key: 'principal_cnic', required: true },
      { id: 'f-spoa-pp', label: 'Principal Passport Number (Optional)', label_ur: 'پاسپورٹ نمبر مالک (اختیاری)', field_type: 'short_text', placeholder_key: 'principal_passport', default_value: 'N/A', required: false },
      { id: 'f-spoa-ppa', label: 'Principal Permanent Address (Pakistan)', label_ur: 'پاکستان کا مستقل پتہ', field_type: 'address', placeholder_key: 'principal_permanent_address', required: true },
      { id: 'f-spoa-poa', label: 'Principal Current / Overseas Residence', label_ur: 'موجودہ / بیرونِ ملک رہائشی پتہ', field_type: 'address', placeholder_key: 'principal_overseas_address', required: true },
      { id: 'f-spoa-ar', label: 'Property Area (Kanal / Marla / Sq.Ft)', label_ur: 'اراضی / جائیداد کا رقبہ', field_type: 'short_text', placeholder_key: 'property_area', placeholder: 'e.g. 7 Marlas and 19 Sq. Ft.', required: true },
      { id: 'f-spoa-kh', label: 'Khasra / Khata / Plot Numbers', label_ur: 'خسرہ / کھاتہ / پلاٹ نمبرز', field_type: 'long_text', placeholder_key: 'khasra_numbers', placeholder: 'e.g. Khasra Nos. 1621, 1622, 1623, 1625, 1626, 1627', required: true },
      { id: 'f-spoa-mz', label: 'Revenue Estate / Mauza Name', label_ur: 'موضع / ریونیو اسٹیٹ کا نام', field_type: 'short_text', placeholder_key: 'mauza_name', required: true },
      { id: 'f-spoa-th', label: 'Tehsil', label_ur: 'تحصیل', field_type: 'short_text', placeholder_key: 'tehsil', required: true },
      { id: 'f-spoa-dt', label: 'District', label_ur: 'ضلع', field_type: 'short_text', placeholder_key: 'district', required: true },
      { id: 'f-spoa-rel', label: 'Relationship with Attorney', label_ur: 'مختار خاص سے رشتہ', field_type: 'short_text', placeholder_key: 'attorney_relationship', default_value: 'Real Brother', required: true },
      { id: 'f-spoa-an', label: 'Special Attorney Full Name', label_ur: 'مختار خاص کا نام', field_type: 'name', placeholder_key: 'attorney_name', required: true },
      { id: 'f-spoa-af', label: 'Attorney Father / Husband Name', label_ur: 'ولدیت / زوجیت مختار خاص', field_type: 'father_name', placeholder_key: 'attorney_father', required: true },
      { id: 'f-spoa-ac', label: 'Attorney CNIC', label_ur: 'شناختی کارڈ مختار خاص', field_type: 'cnic', placeholder_key: 'attorney_cnic', required: true },
      { id: 'f-spoa-am', label: 'Attorney Mobile Number', label_ur: 'موبائل نمبر مختار خاص', field_type: 'mobile', placeholder_key: 'attorney_mobile', required: true },
      { id: 'f-spoa-aa', label: 'Attorney Residential Address', label_ur: 'رہائشی پتہ مختار خاص', field_type: 'address', placeholder_key: 'attorney_address', required: true },
      { id: 'f-spoa-w1n', label: 'Witness 1 Name', label_ur: 'گواہ نمبر 1 کا نام', field_type: 'short_text', placeholder_key: 'witness_1_name', default_value: '____________________', required: false },
      { id: 'f-spoa-w1c', label: 'Witness 1 CNIC', label_ur: 'گواہ نمبر 1 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_1_cnic', default_value: '____________________', required: false },
      { id: 'f-spoa-w2n', label: 'Witness 2 Name', label_ur: 'گواہ نمبر 2 کا نام', field_type: 'short_text', placeholder_key: 'witness_2_name', default_value: '____________________', required: false },
      { id: 'f-spoa-w2c', label: 'Witness 2 CNIC', label_ur: 'گواہ نمبر 2 کا شناختی کارڈ', field_type: 'short_text', placeholder_key: 'witness_2_cnic', default_value: '____________________', required: false },
    ],
  },
];

export const EXTRA_DEFAULT_LEGAL_TEMPLATES: LegalFormTemplate[] = [
  ...BASE_EXTRA_DEFAULT_LEGAL_TEMPLATES,
  ...VENDOR_AGREEMENTS_PACK_TEMPLATES,
  ...MISSING_WORK_DRAFT_TEMPLATES,
];


