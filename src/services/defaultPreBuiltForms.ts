import { FormField, PreBuiltFormDefinition, TemplateFormInstance } from '../types';

export const DEFAULT_PRE_BUILT_FORMS: PreBuiltFormDefinition[] = [
  {
    id: 'pbf-seller',
    code: 'seller',
    title: 'Seller Information',
    title_ur: 'فروخت کنندہ کی معلومات',
    description: 'Reusable party module for Vendor / Seller personal, CNIC, contact and address details.',
    description_ur: 'فروخت کنندہ کا نام، ولدیت، شناختی کارڈ، موبائل اور رہائشی پتہ (متعدد افراد کے لیے دہرایا جا سکتا ہے)۔',
    icon: 'UserCheck',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-sel-name',
        label: 'Full Name',
        label_ur: 'مکمل نام',
        field_type: 'name',
        placeholder_key: 'name',
        placeholder: 'e.g. Haji Muhammad Ramzan',
        placeholder_ur: 'مثلاً: حاجی محمد رمضان',
        required: true,
      },
      {
        id: 'pbf-sel-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت / زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father',
        placeholder: 'Father or Husband Name',
        placeholder_ur: 'والد یا شوہر کا نام',
        required: true,
      },
      {
        id: 'pbf-sel-cnic',
        label: 'CNIC Number',
        label_ur: 'قومی شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        placeholder: '35202-1234567-1',
        placeholder_ur: '35202-1234567-1',
        required: true,
      },
      {
        id: 'pbf-sel-mobile',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        placeholder: '0300-1234567',
        placeholder_ur: '0300-1234567',
        required: false,
      },
      {
        id: 'pbf-sel-address',
        label: 'Residential Address',
        label_ur: 'مستقل رہائشی پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        placeholder: 'House, Street, Mohallah, City',
        placeholder_ur: 'مکان، گلی، محلہ، شہر',
        required: true,
      },
    ],
  },
  {
    id: 'pbf-buyer',
    code: 'buyer',
    title: 'Buyer Information',
    title_ur: 'خریدار کی معلومات',
    description: 'Reusable party module for Buyer / Purchaser personal, CNIC, contact and address details.',
    description_ur: 'خریدار کا مکمل نام، ولدیت، شناختی کارڈ، موبائل اور پتہ (متعدد خریداروں کے لیے قابلِ تکرار)۔',
    icon: 'Users',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-buy-name',
        label: 'Full Name',
        label_ur: 'مکمل نام',
        field_type: 'name',
        placeholder_key: 'name',
        placeholder: 'e.g. Muhammad Usman',
        placeholder_ur: 'مثلاً: محمد عثمان',
        required: true,
      },
      {
        id: 'pbf-buy-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت / زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father',
        placeholder: 'Father or Husband Name',
        placeholder_ur: 'والد یا شوہر کا نام',
        required: true,
      },
      {
        id: 'pbf-buy-cnic',
        label: 'CNIC Number',
        label_ur: 'قومی شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        placeholder: '35201-7654321-1',
        placeholder_ur: '35201-7654321-1',
        required: true,
      },
      {
        id: 'pbf-buy-mobile',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        placeholder: '0321-1234567',
        placeholder_ur: '0321-1234567',
        required: false,
      },
      {
        id: 'pbf-buy-address',
        label: 'Residential Address',
        label_ur: 'مستقل رہائشی پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        placeholder: 'House, Street, Mohallah, City',
        placeholder_ur: 'مکان، گلی، محلہ، شہر',
        required: true,
      },
    ],
  },
  {
    id: 'pbf-witness',
    code: 'witness',
    title: 'Witness Information',
    title_ur: 'گواہان کی معلومات',
    description: 'Standard witness block under Qanun-e-Shahadat (Name, Father Name, CNIC, Address).',
    description_ur: 'قانونِ شہادت کے مطابق گواہ کا مکمل نام، ولدیت، شناختی کارڈ اور پتہ۔',
    icon: 'ShieldCheck',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-wit-name',
        label: 'Witness Full Name',
        label_ur: 'گواہ کا نام',
        field_type: 'name',
        placeholder_key: 'name',
        placeholder: 'Witness Name',
        placeholder_ur: 'گواہ کا مکمل نام',
        required: true,
      },
      {
        id: 'pbf-wit-father',
        label: 'Father Name',
        label_ur: 'ولدیت گواہ',
        field_type: 'father_name',
        placeholder_key: 'father',
        placeholder: 'Father Name',
        placeholder_ur: 'والد کا نام',
        required: true,
      },
      {
        id: 'pbf-wit-cnic',
        label: 'Witness CNIC',
        label_ur: 'شناختی کارڈ گواہ',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        placeholder: '35202-0000000-0',
        placeholder_ur: '35202-0000000-0',
        required: true,
      },
      {
        id: 'pbf-wit-address',
        label: 'Witness Address',
        label_ur: 'پتہ گواہ',
        field_type: 'address',
        placeholder_key: 'address',
        placeholder: 'Address',
        placeholder_ur: 'رہائشی پتہ',
        required: false,
      },
    ],
  },
  {
    id: 'pbf-property',
    code: 'property',
    title: 'Property Details (Complete Schedule)',
    title_ur: 'جائیداد کی مکمل تفصیلات و حدودِ اربعہ',
    description: 'Property type, Plot/House No., Area, Dimensions, Khewat/Khatooni/Khasra, PT-1/Fard ref, Construction/Utilities & 4-side boundaries.',
    description_ur: 'قسمِ جائیداد، مکان/پلاٹ/دکان نمبر، کل رقبہ، پیمائش فرنٹ×لمبائی، کھیوٹ/کھتونی/خسرہ، PT-1/فرد حوالہ، تعمیرات و میٹرز اور علیحدہ حدودِ اربعہ۔',
    icon: 'Building',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-prop-type',
        label: 'Property Category / Type',
        label_ur: 'قسمِ جائیداد',
        field_type: 'dropdown',
        placeholder_key: 'type',
        required: true,
        options: ['Residential House', 'Residential Plot', 'Commercial Shop / Plaza', 'Agricultural Land', 'Flat / Apartment', 'Factory / Warehouse'],
        options_ur: ['رہائشی مکان', 'رہائشی پلاٹ', 'کمرشل دکان / پلازہ', 'زرعی اراضی', 'فلیٹ / اپارٹمنٹ', 'فیکٹری / گودام'],
        default_value: 'رہائشی مکان',
      },
      {
        id: 'pbf-prop-plotno',
        label: 'House / Plot / Shop / Flat No.',
        label_ur: 'مکان / پلاٹ / دکان / فلیٹ نمبر',
        field_type: 'short_text',
        placeholder_key: 'plot_no',
        placeholder: 'e.g. House No. 14-B / Plot 22',
        placeholder_ur: 'مثلاً: مکان نمبر 14-B یا پلاٹ 22',
        required: true,
      },
      {
        id: 'pbf-prop-area',
        label: 'Total Measurement / Area',
        label_ur: 'کل رقبہ (مرلہ / کنال / مربع فٹ)',
        field_type: 'short_text',
        placeholder_key: 'area',
        placeholder: 'e.g. 5 Marla (1125 Sq.Ft)',
        placeholder_ur: 'مثلاً: 5 مرلہ (1125 مربع فٹ)',
        required: true,
      },
      {
        id: 'pbf-prop-dim',
        label: 'Dimensions (Front x Depth)',
        label_ur: 'پیمائش (فرنٹ × لمبائی فٹ)',
        field_type: 'short_text',
        placeholder_key: 'dimensions',
        placeholder: 'e.g. 25 ft x 45 ft',
        placeholder_ur: 'مثلاً: 25 فٹ × 45 فٹ',
        required: false,
      },
      {
        id: 'pbf-prop-khasra',
        label: 'Khewat / Khatooni / Khasra No.',
        label_ur: 'کھیوٹ / کھتونی / خسرہ / مربع نمبر',
        field_type: 'short_text',
        placeholder_key: 'khasra',
        placeholder: 'e.g. Khewat 112, Khatooni 245, Khasra 418/2',
        placeholder_ur: 'مثلاً: کھیوٹ 112، کھتونی 245، خسرہ 418/2',
        required: true,
      },
      {
        id: 'pbf-prop-pt1',
        label: 'PT-1 / Fard / Previous Registry Ref',
        label_ur: 'PT-1 / فرد نمبر / سابقہ رجسٹری و انتقال حوالہ',
        field_type: 'short_text',
        placeholder_key: 'pt1_fard_ref',
        placeholder: 'e.g. PT-1 No. 4521 / Registry No. 892 dated 12-03-2019',
        placeholder_ur: 'مثلاً: PT-1 نمبر 4521 یا رجسٹری نمبر 892 مورخہ 12-03-2019',
        required: false,
      },
      {
        id: 'pbf-prop-const',
        label: 'Construction Details & Utility Meters',
        label_ur: 'تعمیراتی تفصیل (منزلیں/کمرے) و بجلی/گیس/پانی میٹرز',
        field_type: 'short_text',
        placeholder_key: 'construction',
        placeholder: 'e.g. Double Storey, 4 Rooms, Electricity & Sui Gas Meter installed',
        placeholder_ur: 'مثلاً: ڈبل سٹوری، 4 کمرے، بجلی و سوئی گیس میٹر نصب، گلی 20 فٹ',
        required: false,
      },
      {
        id: 'pbf-prop-location',
        label: 'Street, Mohalla / Society, Mauza, Tehsil & District',
        label_ur: 'مکمل محلِ وقوع (گلی، محلہ/سوسائٹی، موضع، تحصیل و ضلع)',
        field_type: 'address',
        placeholder_key: 'location',
        placeholder: 'Street No, Mohalla/Housing Scheme, Mauza, Tehsil, District',
        placeholder_ur: 'گلی نمبر، محلہ/سوسائٹی، موضع، تحصیل و ضلع',
        required: true,
      },
      {
        id: 'pbf-prop-bn',
        label: 'North Boundary (Shumalan)',
        label_ur: 'حدِ شمال (North)',
        field_type: 'short_text',
        placeholder_key: 'boundary_north',
        placeholder: 'e.g. Street 20 ft wide',
        placeholder_ur: 'مثلاً: گلی عام 20 فٹ چوڑی',
        required: false,
      },
      {
        id: 'pbf-prop-bs',
        label: 'South Boundary (Junooban)',
        label_ur: 'حدِ جنوب (South)',
        field_type: 'short_text',
        placeholder_key: 'boundary_south',
        placeholder: 'e.g. House of Muhammad Ali',
        placeholder_ur: 'مثلاً: مکان محمد علی',
        required: false,
      },
      {
        id: 'pbf-prop-be',
        label: 'East Boundary (Sharqan)',
        label_ur: 'حدِ مشرق (East)',
        field_type: 'short_text',
        placeholder_key: 'boundary_east',
        placeholder: 'e.g. Plot No. 15-B',
        placeholder_ur: 'مثلاً: پلاٹ نمبر 15-B',
        required: false,
      },
      {
        id: 'pbf-prop-bw',
        label: 'West Boundary (Gharban)',
        label_ur: 'حدِ مغرب (West)',
        field_type: 'short_text',
        placeholder_key: 'boundary_west',
        placeholder: 'e.g. Main Road / Park',
        placeholder_ur: 'مثلاً: مین روڈ / پارک',
        required: false,
      },
    ],
  },
  {
    id: 'pbf-payment',
    code: 'payment',
    title: 'Payment Details',
    title_ur: 'ادائیگی و زرِ ثمن کی تفصیلات',
    description: 'Total consideration, earnest money (Bayana), remaining balance, mode & final payment date.',
    description_ur: 'کل قیمت، وصول شدہ بیعانہ، بقیہ رقم، طریقہ ادائیگی اور حتمی تاریخ۔',
    icon: 'CreditCard',
    repeatable: false,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-pay-total',
        label: 'Total Agreed Amount (PKR)',
        label_ur: 'کل طے شدہ رقم (روپے)',
        field_type: 'amount',
        placeholder_key: 'total_amount',
        placeholder: 'e.g. 5,000,000',
        placeholder_ur: 'مثلاً: 50,00,000',
        required: true,
      },
      {
        id: 'pbf-pay-earnest',
        label: 'Earnest / Advance Paid (PKR)',
        label_ur: 'پیشگی / بیعانہ ادائیگی (روپے)',
        field_type: 'amount',
        placeholder_key: 'earnest_amount',
        placeholder: 'e.g. 1,000,000',
        placeholder_ur: 'مثلاً: 10,00,000',
        required: true,
      },
      {
        id: 'pbf-pay-balance',
        label: 'Remaining Balance (PKR)',
        label_ur: 'بقیہ واجب الادا رقم (روپے)',
        field_type: 'amount',
        placeholder_key: 'remaining_amount',
        placeholder: 'e.g. 4,000,000',
        placeholder_ur: 'مثلاً: 40,00,000',
        required: true,
      },
      {
        id: 'pbf-pay-mode',
        label: 'Payment Mode',
        label_ur: 'طریقہ ادائیگی',
        field_type: 'radio',
        placeholder_key: 'mode',
        required: true,
        options: ['Cash', 'Pay Order / Cheque', 'Bank Transfer'],
        options_ur: ['نقدی', 'پے آرڈر / چیک', 'بینک ٹرانسفر'],
        default_value: 'پے آرڈر / چیک',
      },
      {
        id: 'pbf-pay-date',
        label: 'Final Settlement Date',
        label_ur: 'آخری تاریخِ ادائیگی',
        field_type: 'date',
        placeholder_key: 'final_date',
        required: true,
      },
    ],
  },
  {
    id: 'pbf-landlord',
    code: 'landlord',
    title: 'Landlord Information',
    title_ur: 'مالکِ مکان کی معلومات',
    description: 'Landlord / Owner identity, CNIC, mobile and residential address for tenancy deeds.',
    description_ur: 'کرایہ نامہ و لیز معاہدات کے لیے مالک مکان کا نام، ولدیت، شناختی کارڈ اور پتہ۔',
    icon: 'Home',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-ll-name',
        label: 'Landlord Full Name',
        label_ur: 'مالک مکان کا نام',
        field_type: 'name',
        placeholder_key: 'name',
        required: true,
      },
      {
        id: 'pbf-ll-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت / زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father',
        required: true,
      },
      {
        id: 'pbf-ll-cnic',
        label: 'Landlord CNIC',
        label_ur: 'شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        required: true,
      },
      {
        id: 'pbf-ll-mobile',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        required: true,
      },
      {
        id: 'pbf-ll-address',
        label: 'Address',
        label_ur: 'رہائشی پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        required: true,
      },
    ],
  },
  {
    id: 'pbf-tenant',
    code: 'tenant',
    title: 'Tenant Information',
    title_ur: 'کرایہ دار کی معلومات',
    description: 'Tenant / Lessee details including monthly rent and security deposit options.',
    description_ur: 'کرایہ دار کا نام، ولدیت، شناختی کارڈ، موبائل اور مستقل پتہ۔',
    icon: 'Key',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-ten-name',
        label: 'Tenant Full Name',
        label_ur: 'کرایہ دار کا نام',
        field_type: 'name',
        placeholder_key: 'name',
        required: true,
      },
      {
        id: 'pbf-ten-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت / زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father',
        required: true,
      },
      {
        id: 'pbf-ten-cnic',
        label: 'Tenant CNIC',
        label_ur: 'شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        required: true,
      },
      {
        id: 'pbf-ten-mobile',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        required: true,
      },
      {
        id: 'pbf-ten-address',
        label: 'Permanent Address',
        label_ur: 'مستقل پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        required: true,
      },
    ],
  },
  {
    id: 'pbf-vehicle',
    code: 'vehicle',
    title: 'Vehicle Information',
    title_ur: 'گاڑی / وہیکل کی تفصیلات',
    description: 'Registration number, Make/Model, Chassis, Engine number & Color for vehicle sale deeds.',
    description_ur: 'گاڑی کا رجسٹریشن نمبر، میک ماڈل، چیسز نمبر، انجن نمبر اور رنگ۔',
    icon: 'Car',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-veh-make',
        label: 'Make & Model',
        label_ur: 'کمپنی و ماڈل (Make/Model)',
        field_type: 'short_text',
        placeholder_key: 'make_model',
        placeholder: 'e.g. Toyota Corolla GLi 2022',
        placeholder_ur: 'مثلاً: ٹویوٹا کرولا جی ایل آئی 2022',
        required: true,
      },
      {
        id: 'pbf-veh-reg',
        label: 'Registration No.',
        label_ur: 'رجسٹریشن نمبر',
        field_type: 'short_text',
        placeholder_key: 'reg_no',
        placeholder: 'e.g. LEA-22-4589',
        placeholder_ur: 'مثلاً: LEA-22-4589',
        required: true,
      },
      {
        id: 'pbf-veh-chassis',
        label: 'Chassis Number',
        label_ur: 'چیسز نمبر (Chassis No.)',
        field_type: 'short_text',
        placeholder_key: 'chassis_no',
        required: true,
      },
      {
        id: 'pbf-veh-engine',
        label: 'Engine Number',
        label_ur: 'انجن نمبر (Engine No.)',
        field_type: 'short_text',
        placeholder_key: 'engine_no',
        required: true,
      },
      {
        id: 'pbf-veh-color',
        label: 'Color & Registration City',
        label_ur: 'رنگ اور رجسٹریشن شہر',
        field_type: 'short_text',
        placeholder_key: 'color_city',
        required: false,
      },
    ],
  },
  {
    id: 'pbf-general-person',
    code: 'person',
    title: 'General Person / Deponent',
    title_ur: 'عام شخص / محلف کی معلومات',
    description: 'Deponent, Executant, Principal, or Agent personal particulars.',
    description_ur: 'بیان حلفی، مختار نامہ یا عمومی معاہدہ کے لیے شخص کا نام، ولدیت، شناختی کارڈ اور پتہ۔',
    icon: 'User',
    repeatable: true,
    allow_multiple: true,
    is_active: true,
    fields: [
      {
        id: 'pbf-per-name',
        label: 'Full Name',
        label_ur: 'مکمل نام',
        field_type: 'name',
        placeholder_key: 'name',
        required: true,
      },
      {
        id: 'pbf-per-father',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت / زوجیت',
        field_type: 'father_name',
        placeholder_key: 'father',
        required: true,
      },
      {
        id: 'pbf-per-cnic',
        label: 'CNIC Number',
        label_ur: 'قومی شناختی کارڈ نمبر',
        field_type: 'cnic',
        placeholder_key: 'cnic',
        required: true,
      },
      {
        id: 'pbf-per-mobile',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        field_type: 'mobile',
        placeholder_key: 'mobile',
        required: false,
      },
      {
        id: 'pbf-per-address',
        label: 'Residential Address',
        label_ur: 'مستقل پتہ',
        field_type: 'address',
        placeholder_key: 'address',
        required: true,
      },
    ],
  },
];

/**
 * Expands a list of TemplateFormInstance items into concrete FormField entries.
 * Supports repeatable blocks (e.g., 5 sellers -> seller_1_name .. seller_5_name;
 * single non-repeated instance -> seller_name, seller_cnic, etc.).
 */
export function expandTemplateFormInstances(
  instances: TemplateFormInstance[],
  preBuiltForms: PreBuiltFormDefinition[],
  extraCustomFields: FormField[] = []
): FormField[] {
  const sorted = [...instances].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  const codeUsageCounts: Record<string, number> = {};
  sorted.forEach((inst) => {
    const def = preBuiltForms.find((f) => f.id === inst.form_id);
    const code = (inst.prefix_override || def?.code || 'block').replace(/[^a-zA-Z0-9_]/g, '_');
    codeUsageCounts[code] = (codeUsageCounts[code] || 0) + Math.max(1, inst.repeat_count || 1);
  });

  const codeCurrentIdx: Record<string, number> = {};
  const expanded: FormField[] = [];
  const usedKeys = new Set<string>();

  for (const inst of sorted) {
    const def = preBuiltForms.find((f) => f.id === inst.form_id);
    if (!def) continue;

    const baseCode = (inst.prefix_override || def.code).replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
    const totalForCode = codeUsageCounts[baseCode] || 1;
    const count = Math.max(1, Math.min(20, inst.repeat_count || 1));

    for (let r = 0; r < count; r++) {
      codeCurrentIdx[baseCode] = (codeCurrentIdx[baseCode] || 0) + 1;
      const numSuffix = totalForCode > 1 ? `_${codeCurrentIdx[baseCode]}` : '';
      const labelPrefixEn =
        totalForCode > 1
          ? `${inst.custom_label || def.title} #${codeCurrentIdx[baseCode]}`
          : inst.custom_label || def.title;
      const labelPrefixUr =
        totalForCode > 1
          ? `${inst.custom_label_ur || def.title_ur} #${codeCurrentIdx[baseCode]}`
          : inst.custom_label_ur || def.title_ur;
      const sectionId = `${baseCode}_${codeCurrentIdx[baseCode]}`;

      for (const field of def.fields) {
        const cleanFieldKey = field.placeholder_key.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
        let placeholderKey = `${baseCode}${numSuffix}_${cleanFieldKey}`;
        if (usedKeys.has(placeholderKey)) {
          let extra = 2;
          while (usedKeys.has(`${placeholderKey}_${extra}`)) extra++;
          placeholderKey = `${placeholderKey}_${extra}`;
        }
        usedKeys.add(placeholderKey);

        expanded.push({
          ...field,
          id: `${inst.id}-r${r + 1}-${field.id}`,
          label: `${labelPrefixEn} — ${field.label}`,
          label_ur: `${labelPrefixUr} — ${field.label_ur}`,
          placeholder_key: placeholderKey,
          section_id: field.section_id || sectionId,
          section_title: field.section_title || labelPrefixEn,
          section_title_ur: field.section_title_ur || labelPrefixUr,
          section_subtitle: field.section_subtitle || def.description,
          section_subtitle_ur: field.section_subtitle_ur || def.description_ur,
        });
      }
    }
  }

  // Append any custom template-specific fields while avoiding duplicate placeholder keys
  for (const cf of extraCustomFields) {
    if (!usedKeys.has(cf.placeholder_key)) {
      usedKeys.add(cf.placeholder_key);
      expanded.push(cf);
    }
  }

  return expanded;
}
