import type {
  FormField,
  LegalFormTemplate,
  PropertyTemplateVariant,
  VehicleAgreementGroupCode,
  VehicleDocCategoryId,
} from '../types';

export type VehicleDocRolePair = {
  p1En: string;
  p1Ur: string;
  p2En?: string;
  p2Ur?: string;
  isAffidavit?: boolean;
};

export type VehicleFieldProfile =
  | 'sale_full'
  | 'sale_bayana'
  | 'sale_installment'
  | 'sale_receipt'
  | 'sale_cancellation'
  | 'transfer'
  | 'rent'
  | 'hire_commercial'
  | 'partnership_finance'
  | 'maintenance_repair'
  | 'affidavit';

export interface VehicleAgreementSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: VehicleAgreementGroupCode;
  vehicleCategories: VehicleDocCategoryId[];
  defaultVehicleTypeEn?: string;
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  profile: VehicleFieldProfile;
  roles: VehicleDocRolePair;
  extraFields?: FormField[];
  preambleUr: string;
  preambleEn: string;
  clausesUr: string[];
  clausesEn: string[];
  closingUr?: string;
  closingEn?: string;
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

const VEHICLE_TYPE_OPTIONS_EN = [
  'Car / Motor Car',
  'Motorcycle / Bike',
  'Jeep / SUV',
  'Van / Mini Van',
  'Pickup',
  'Truck / Heavy Vehicle',
  'Bus / Coaster',
  'Tractor',
  'Loader / Construction Vehicle',
  'Rickshaw',
  'Trailer / Commercial Vehicle',
  'Other Vehicles',
];

const VEHICLE_TYPE_OPTIONS_UR = [
  'کار / موٹر کار',
  'موٹر سائیکل / بائیک',
  'جیپ / ایس یو وی',
  'وین / منی وین',
  'پک اپ / ڈالہ',
  'ٹرک / ہیوی وہیکل',
  'بس / کوسٹر',
  'ٹریکٹر',
  'لوڈر / تعمیراتی گاڑی',
  'رکشہ',
  'ٹریلر / کمرشل گاڑی',
  'دیگر گاڑیاں',
];

export function buildVehicleModuleFields(
  prefix: string,
  profile: VehicleFieldProfile,
  roles: VehicleDocRolePair,
  defaultVehicleTypeEn?: string,
  extraFields: FormField[] = []
): FormField[] {
  const fields: FormField[] = [];

  // 1. Execution & Jurisdiction
  fields.push(
    f(`${prefix}_exec_date`, 'execution_date', 'Execution Date', 'تاریخِ تحریر / تکمیل', 'date', true, 'sec_meta', 'Document & Jurisdiction', 'دستاویز و دائرہ اختیار'),
    f(`${prefix}_exec_city`, 'execution_city', 'City / Place of Execution', 'شہر / مقامِ تحریر', 'short_text', true, 'sec_meta', 'Document & Jurisdiction', 'دستاویز و دائرہ اختیار', { default_value: 'Lahore' }),
    f(`${prefix}_province`, 'province_name', 'Province / Territory', 'صوبہ / علاقہ', 'dropdown', true, 'sec_meta', 'Document & Jurisdiction', 'دستاویز و دائرہ اختیار', {
      options: ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad Capital Territory (ICT)', 'Azad Jammu & Kashmir (AJK)', 'Gilgit-Baltistan (GB)'],
      options_ur: ['پنجاب', 'سندھ', 'خیبر پختونخوا', 'بلوچستان', 'اسلام آباد (ICT)', 'آزاد جموں و کشمیر (AJK)', 'گلگت بلتستان (GB)'],
      default_value: 'Punjab',
    }),
    f(`${prefix}_stamp_no`, 'stamp_paper_no', 'E-Stamp / Serial No. (Optional)', 'ای اسٹامپ / سیریل نمبر (اختیاری)', 'short_text', false, 'sec_meta', 'Document & Jurisdiction', 'دستاویز و دائرہ اختیار')
  );

  // 2. Party 1
  fields.push(
    f(`${prefix}_p1_name`, 'party1_name', `${roles.p1En} Full Name`, `${roles.p1Ur} کا پورا نام`, 'name', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_father`, 'party1_father', `${roles.p1En} Father / Husband Name`, `${roles.p1Ur} ولد / زوجہ`, 'father_name', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_cnic`, 'party1_cnic', `${roles.p1En} CNIC Number`, `${roles.p1Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_mobile`, 'party1_mobile', `${roles.p1En} Mobile Number`, `${roles.p1Ur} موبائل نمبر`, 'mobile', false, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_address`, 'party1_address', `${roles.p1En} Complete Address`, `${roles.p1Ur} مکمل پتہ / رہائش`, 'address', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`)
  );

  // 3. Party 2 (if bilateral)
  if (!roles.isAffidavit && roles.p2En && roles.p2Ur) {
    fields.push(
      f(`${prefix}_p2_name`, 'party2_name', `${roles.p2En} Full Name`, `${roles.p2Ur} کا پورا نام`, 'name', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_father`, 'party2_father', `${roles.p2En} Father / Husband Name`, `${roles.p2Ur} ولد / زوجہ`, 'father_name', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_cnic`, 'party2_cnic', `${roles.p2En} CNIC Number`, `${roles.p2Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_mobile`, 'party2_mobile', `${roles.p2En} Mobile Number`, `${roles.p2Ur} موبائل نمبر`, 'mobile', false, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_address`, 'party2_address', `${roles.p2En} Complete Address`, `${roles.p2Ur} مکمل پتہ / رہائش`, 'address', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`)
    );
  }

  // 4. Complete Vehicle Particulars Block
  fields.push(
    f(`${prefix}_v_type`, 'vehicle_type', 'Vehicle Type', 'گاڑی کی قسم', 'dropdown', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات', {
      options: VEHICLE_TYPE_OPTIONS_EN,
      options_ur: VEHICLE_TYPE_OPTIONS_UR,
      default_value: defaultVehicleTypeEn || 'Car / Motor Car',
    }),
    f(`${prefix}_v_make_model`, 'vehicle_make_model', 'Vehicle Make & Model', 'گاڑی کا میک اور ماڈل (مثلاً Toyota Corolla GLi / Honda CD-70)', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات'),
    f(`${prefix}_v_reg`, 'vehicle_reg_no', 'Registration Number', 'رجسٹریشن نمبر (ایکسائز نمبر)', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات', { placeholder: 'LEA-2023-1234 / Applied For' }),
    f(`${prefix}_v_chassis`, 'vehicle_chassis_no', 'Chassis Number', 'چیسز نمبر', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات'),
    f(`${prefix}_v_engine`, 'vehicle_engine_no', 'Engine Number', 'انجن نمبر', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات'),
    f(`${prefix}_v_year`, 'vehicle_model_year', 'Model Year', 'ماڈل سال', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات', { placeholder: '2024' }),
    f(`${prefix}_v_color`, 'vehicle_color', 'Vehicle Colour', 'گاڑی کا رنگ', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات'),
    f(`${prefix}_v_cc`, 'vehicle_engine_cc', 'Engine Capacity (CC / HP)', 'انجن پاور (CC / HP)', 'short_text', false, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات', { placeholder: '1300 CC' }),
    f(`${prefix}_v_condition`, 'vehicle_condition', 'Vehicle Condition & Mileage', 'گاڑی کی حالت اور میٹر ریڈنگ', 'dropdown', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات', {
      options: ['Brand New / Zero Meter', 'Used — Good Running Condition (As Is Where Is)', 'Used — Needs Minor Repair', 'Commercial / Heavy Duty Running Condition', 'Accidental / Under Repair'],
      options_ur: ['بالکل نئی (زیرو میٹر)', 'استعمال شدہ — درست چالو حالت (جوں کی توں)', 'استعمال شدہ — معمولی مرمت درکار', 'کمرشل / ہیوی ڈیوٹی چالو حالت', 'حادثہ شدہ / زیر مرمت'],
      default_value: 'Used — Good Running Condition (As Is Where Is)',
    }),
    f(`${prefix}_v_docs`, 'vehicle_docs_status', 'Registration Book / Smart Card & Excise File', 'رجسٹریشن بک / اسمارٹ کارڈ اور ایکسائز فائل کی کیفیت', 'short_text', true, 'sec_vehicle', 'Complete Vehicle Particulars', 'گاڑی کی مکمل تفصیلات', {
      default_value: 'Original Smart Card, Complete Return File & Paid Token Tax',
    })
  );

  // 5. Profile-Specific Transaction / Rental / Installment / Transfer / Repair / Affidavit Fields
  if (profile === 'sale_full') {
    fields.push(
      f(`${prefix}_price`, 'sale_price', 'Total Sale Price (PKR)', 'کل قیمتِ فروخت (روپے)', 'amount', true, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط'),
      f(`${prefix}_token`, 'token_amount', 'Token / Bayana Amount (PKR)', 'ٹوکن / بیعانہ رقم (روپے)', 'amount', false, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط', { default_value: '0' }),
      f(`${prefix}_adv`, 'advance_payment', 'Amount Paid Now / Full Payment (PKR)', 'موجودہ ادا شدہ / کل رقم (روپے)', 'amount', true, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط'),
      f(`${prefix}_bal`, 'remaining_balance', 'Remaining Balance (PKR — Auto Calculated)', 'بقایا رقم (روپے — خودکار حساب)', 'amount', false, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط', { default_value: '0' }),
      f(`${prefix}_pay_mode`, 'payment_method', 'Payment Method & Bank / Cheque Ref', 'طریقہ ادائیگی (نقد / بینک ٹرانسفر / پے آرڈر / چیک نمبر)', 'short_text', true, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط', { default_value: 'Cash / Bank Transfer' }),
      f(`${prefix}_deliv_date`, 'delivery_date', 'Vehicle Delivery & Possession Date / Time', 'گاڑی کی حوالگی و قبضہ کی تاریخ اور وقت', 'date', true, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط'),
      f(`${prefix}_trans_date`, 'transfer_date', 'Ownership / Biometric Transfer Deadline', 'بایومیٹرک اور ملکیت منتقلی کی آخری تاریخ', 'date', true, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط'),
      f(`${prefix}_tax_clear`, 'tax_clearance_status', 'Token Tax, E-Challan & Liabilities Clearance', 'ٹوکن ٹیکس، ای چالان اور سابقہ ذمہ داریوں کی تفصیل', 'short_text', true, 'sec_terms', 'Price, Payment & Handover Terms', 'قیمت، ادائیگی اور حوالگی کی شرائط', {
        default_value: 'All token taxes, fines & e-challans prior to delivery date cleared by Seller',
      })
    );
  } else if (profile === 'sale_bayana') {
    fields.push(
      f(`${prefix}_price`, 'sale_price', 'Total Agreed Price (PKR)', 'کل طے شدہ قیمت (روپے)', 'amount', true, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط'),
      f(`${prefix}_token`, 'token_amount', 'Token / Bayana Amount Paid (PKR)', 'ادا شدہ ٹوکن / بیعانہ رقم (روپے)', 'amount', true, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط'),
      f(`${prefix}_adv`, 'advance_payment', 'Additional Advance / Partial Payment (PKR)', 'اضافی پیشگی / جزوی رقم (روپے)', 'amount', false, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط', { default_value: '0' }),
      f(`${prefix}_bal`, 'remaining_balance', 'Remaining Balance Payable (PKR — Auto Calculated)', 'بقایا واجب الادا رقم (روپے — خودکار حساب)', 'amount', true, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط'),
      f(`${prefix}_pay_mode`, 'payment_method', 'Payment Method & Reference', 'طریقہ ادائیگی اور حوالہ نمبر', 'short_text', true, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط', { default_value: 'Cash / Online Transfer' }),
      f(`${prefix}_deliv_date`, 'delivery_date', 'Final Balance & Delivery Due Date', 'بقایا ادائیگی اور گاڑی حوالگی کی حتمی تاریخ', 'date', true, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط'),
      f(`${prefix}_trans_date`, 'transfer_date', 'Ownership / Biometric Transfer Date', 'ایکسائز و بایومیٹرک ٹرانسفر کی تاریخ', 'date', true, 'sec_terms', 'Token / Bayana & Balance Terms', 'ٹوکن / بیعانہ اور بقایا ادائیگی کی شرائط')
    );
  } else if (profile === 'sale_installment') {
    fields.push(
      f(`${prefix}_price`, 'sale_price', 'Total Vehicle Price on Installments (PKR)', 'اقساط پر گاڑی کی کل قیمت (روپے)', 'amount', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_token`, 'token_amount', 'Token Money (PKR)', 'ٹوکن رقم (روپے)', 'amount', false, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول', { default_value: '0' }),
      f(`${prefix}_adv`, 'advance_payment', 'Advance / Down Payment (PKR)', 'پیشگی / ڈاؤن پیمنٹ (روپے)', 'amount', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_bal`, 'remaining_balance', 'Remaining Balance (PKR — Auto Calculated)', 'بقایا رقم (روپے — خودکار حساب)', 'amount', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_inst_count`, 'installment_count', 'Total Number of Monthly Installments', 'ماہانہ اقساط کی کل تعداد', 'short_text', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول', { placeholder: '12' }),
      f(`${prefix}_inst_amt`, 'monthly_installment', 'Monthly Installment Amount (PKR — Auto Calculated)', 'ماہانہ قسط کی رقم (روپے — خودکار حساب)', 'amount', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_inst_start`, 'installment_start_date', 'First Installment Due Date', 'پہلی قسط کی تاریخ', 'date', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_pay_mode`, 'payment_method', 'Payment Method', 'طریقہ ادائیگی', 'short_text', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول', { default_value: 'Cash Receipt / Bank Account Transfer' }),
      f(`${prefix}_inst_sched`, 'installment_schedule', 'Installment Payment Schedule (Auto-Generated & Editable)', 'اقساط کی ادائیگی کا مکمل شیڈول (خودکار تیار شدہ و قابلِ ترمیم)', 'long_text', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_deliv_date`, 'delivery_date', 'Vehicle Handover / Delivery Date', 'گاڑی کی حوالگی کی تاریخ', 'date', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول'),
      f(`${prefix}_trans_date`, 'transfer_date', 'Ownership Transfer Condition / Final Clearance Date', 'ملکیت و اصل فائل منتقلی کی تاریخ / شرط', 'short_text', true, 'sec_terms', 'Installment Plan & Auto Payment Schedule', 'اقساطی پلان اور خودکار ادائیگی شیڈول', {
        default_value: 'Original file & biometric transfer upon 100% clearance of all installments',
      })
    );
  } else if (profile === 'sale_receipt') {
    fields.push(
      f(`${prefix}_price`, 'sale_price', 'Total Vehicle Price (PKR)', 'گاڑی کی کل قیمت (روپے)', 'amount', true, 'sec_terms', 'Payment Receipt & Handover Details', 'وصولی رقم اور حوالگی کی تفصیلات'),
      f(`${prefix}_adv`, 'advance_payment', 'Amount Received Under This Receipt (PKR)', 'اس رسید کے تحت وصول شدہ رقم (روپے)', 'amount', true, 'sec_terms', 'Payment Receipt & Handover Details', 'وصولی رقم اور حوالگی کی تفصیلات'),
      f(`${prefix}_bal`, 'remaining_balance', 'Remaining Balance (PKR)', 'بقایا رقم (اگر کوئی ہو)', 'amount', false, 'sec_terms', 'Payment Receipt & Handover Details', 'وصولی رقم اور حوالگی کی تفصیلات', { default_value: '0' }),
      f(`${prefix}_pay_mode`, 'payment_method', 'Payment Mode & Cheque / Online Ref', 'طریقہ وصولی اور حوالہ نمبر', 'short_text', true, 'sec_terms', 'Payment Receipt & Handover Details', 'وصولی رقم اور حوالگی کی تفصیلات', { default_value: 'Cash / Bank Transfer' }),
      f(`${prefix}_deliv_date`, 'delivery_date', 'Date & Time of Handover / Receipt', 'حوالگی اور وصولی کی تاریخ', 'date', true, 'sec_terms', 'Payment Receipt & Handover Details', 'وصولی رقم اور حوالگی کی تفصیلات'),
      f(`${prefix}_trans_date`, 'transfer_date', 'Biometric / Transfer Completion Date', 'بایومیٹرک اور ٹرانسفر کی تاریخ', 'date', false, 'sec_terms', 'Payment Receipt & Handover Details', 'وصولی رقم اور حوالگی کی تفصیلات')
    );
  } else if (profile === 'sale_cancellation') {
    fields.push(
      f(`${prefix}_orig_date`, 'original_agreement_date', 'Original Sale / Bayana Agreement Date', 'سابقہ معاہدہ فروخت / بیعانہ کی تاریخ', 'date', true, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات'),
      f(`${prefix}_price`, 'sale_price', 'Original Agreed Price (PKR)', 'سابقہ کل طے شدہ قیمت (روپے)', 'amount', true, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات'),
      f(`${prefix}_paid_total`, 'advance_payment', 'Total Amount Previously Paid (PKR)', 'سابقہ ادا شدہ کل رقم (روپے)', 'amount', true, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات'),
      f(`${prefix}_refund_amt`, 'refund_amount', 'Agreed Refund Amount Payable (PKR)', 'طے شدہ قابلِ واپسی رقم (روپے)', 'amount', true, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات'),
      f(`${prefix}_deduction`, 'deduction_amount', 'Mutual Deduction / Adjustment (PKR)', 'باہمی کٹوتی / ایڈجسٹمنٹ (روپے)', 'amount', false, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات', { default_value: '0' }),
      f(`${prefix}_pay_mode`, 'payment_method', 'Refund Method & Reference', 'واپسی رقم کا طریقہ اور حوالہ', 'short_text', true, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات', { default_value: 'Cash / Bank Transfer' }),
      f(`${prefix}_reason`, 'cancellation_reason', 'Reason for Cancellation / Refund', 'منسوخی یا رقم واپسی کی وجہ', 'long_text', true, 'sec_terms', 'Cancellation & Refund Settlement', 'منسوخی اور واپسی رقم کی تفصیلات')
    );
  } else if (profile === 'transfer') {
    fields.push(
      f(`${prefix}_price`, 'sale_price', 'Declared Vehicle Value / Consideration (PKR)', 'گاڑی کی قیمت / مالیت (روپے)', 'amount', false, 'sec_terms', 'Transfer, Biometric & Excise Details', 'انتقال، بایومیٹرک اور ایکسائز تفصیلات'),
      f(`${prefix}_excise`, 'excise_office', 'Excise & Taxation Registration District / Office', 'متعلقہ ایکسائز اینڈ ٹیکسیشن آفس / ضلع', 'short_text', true, 'sec_terms', 'Transfer, Biometric & Excise Details', 'انتقال، بایومیٹرک اور ایکسائز تفصیلات', { default_value: 'Excise & Taxation Department' }),
      f(`${prefix}_deliv_date`, 'delivery_date', 'Handover / Possession Date', 'قبضہ اور دستاویزات حوالگی کی تاریخ', 'date', true, 'sec_terms', 'Transfer, Biometric & Excise Details', 'انتقال، بایومیٹرک اور ایکسائز تفصیلات'),
      f(`${prefix}_trans_date`, 'transfer_date', 'Target Biometric & Transfer Completion Date', 'بایومیٹرک اور رجسٹریشن منتقلی کی حتمی تاریخ', 'date', true, 'sec_terms', 'Transfer, Biometric & Excise Details', 'انتقال، بایومیٹرک اور ایکسائز تفصیلات'),
      f(`${prefix}_docs_list`, 'handed_over_documents', 'List of Handed-Over / Covered Documents', 'حوالہ کردہ / متعلقہ اصل دستاویزات کی فہرست', 'long_text', true, 'sec_terms', 'Transfer, Biometric & Excise Details', 'انتقال، بایومیٹرک اور ایکسائز تفصیلات', {
        default_value: '1. Original Smart Card / Registration Book  2. Complete Return File  3. Transfer Order / Biometric Slip  4. Original Number Plates (2)  5. Token Tax Receipts',
      })
    );
  } else if (profile === 'rent') {
    fields.push(
      f(`${prefix}_rent_rate`, 'rental_rate', 'Daily / Monthly Rent Amount (PKR)', 'روزانہ / ماہانہ کرایہ رقم (روپے)', 'amount', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط'),
      f(`${prefix}_rent_freq`, 'rent_frequency', 'Rental Billing Cycle', 'کرایہ ادائیگی کی نوعیت', 'dropdown', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        options: ['Monthly Rent (Payable in Advance)', 'Daily Rent', 'Weekly Rent', 'Fixed Contract Lease Period'],
        options_ur: ['ماہانہ کرایہ (پیشگی قابلِ ادائیگی)', 'روزانہ کرایہ', 'ہفتہ وار کرایہ', 'مقررہ مدت لیز'],
        default_value: 'Monthly Rent (Payable in Advance)',
      }),
      f(`${prefix}_sec_dep`, 'security_deposit', 'Refundable Security Deposit (PKR)', 'قابلِ واپسی سیکیورٹی ڈپازٹ (روپے)', 'amount', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط'),
      f(`${prefix}_rent_start`, 'rental_start_date', 'Rental Start Date', 'کرایہ شروع ہونے کی تاریخ', 'date', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط'),
      f(`${prefix}_rent_end`, 'rental_end_date', 'Rental End / Return Date', 'کرایہ ختم / گاڑی واپسی کی تاریخ', 'date', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط'),
      f(`${prefix}_driver`, 'driver_included', 'Driver Included or Self-Drive?', 'ڈرائیور شامل ہے یا بغیر ڈرائیور؟', 'dropdown', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        options: ['Without Driver (Self-Drive / Renter Licensed Driver)', 'With Owner-Provided Driver'],
        options_ur: ['بغیر ڈرائیور (کرایہ دار خود / مجاز ڈرائیور)', 'ڈرائیور سمیت (مالک کی جانب سے ڈرائیور)'],
        default_value: 'Without Driver (Self-Drive / Renter Licensed Driver)',
      }),
      f(`${prefix}_fuel`, 'fuel_responsibility', 'Fuel & Toll Tax Responsibility', 'پیٹرول / ڈیزل / سی این جی اور ٹول ٹیکس کی ذمہ داری', 'dropdown', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        options: ['100% Borne by Renter / Lessee', 'Included in Contract Rate (By Owner)', 'Shared as Mutually Agreed'],
        options_ur: ['مکمل طور پر کرایہ دار کے ذمہ', 'کرایہ میں شامل (مالک کے ذمہ)', 'باہمی رضامندی کے مطابق مشترکہ'],
        default_value: '100% Borne by Renter / Lessee',
      }),
      f(`${prefix}_maint`, 'maintenance_responsibility', 'Maintenance & Wear-and-Tear Responsibility', 'مرمت، آئل چینج اور دیکھ بھال کی ذمہ داری', 'short_text', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        default_value: 'Routine oil/service & tyre puncture by Renter; major engine/wear maintenance by Owner unless caused by negligence',
      }),
      f(`${prefix}_accident`, 'accident_liability', 'Accident, Insurance & Damage Liability', 'حادثہ، انشورنس اور نقصان کی ذمہ داری', 'short_text', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        default_value: 'Renter fully liable for accident repair, downtime loss, third-party claims, and insurance deductible during rental tenure',
      }),
      f(`${prefix}_fines`, 'traffic_fines_responsibility', 'Traffic Fines, E-Challans & Legal Liability', 'ٹریفک چالان، جرمانے اور قانونی ذمہ داری', 'short_text', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        default_value: 'All traffic fines, e-challans, motorway penalties & unlawful use liability during rental period rest solely on Renter',
      }),
      f(`${prefix}_return_cond`, 'return_conditions', 'Vehicle Return Conditions & Odometer / Mileage Limit', 'گاڑی واپسی کی شرائط اور مائلیج / میٹر ریڈنگ کی تفصیل', 'long_text', true, 'sec_terms', 'Rental Terms, Security & Liability', 'کرایہ، سیکیورٹی اور ذمہ داری کی شرائط', {
        default_value: 'Vehicle shall be returned clean, undamaged, with same fuel level, complete tools, spare wheel & original documents on expiry date.',
      })
    );
  } else if (profile === 'hire_commercial') {
    fields.push(
      f(`${prefix}_hire_rate`, 'contract_rate', 'Agreed Contract / Monthly / Per-Trip Rate (PKR)', 'طے شدہ کنٹریکٹ / ماہانہ / فی چکر کرایہ (روپے)', 'amount', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط'),
      f(`${prefix}_sec_dep`, 'security_deposit', 'Advance / Security Deposit (PKR)', 'پیشگی / سیکیورٹی رقم (روپے)', 'amount', false, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط', { default_value: '0' }),
      f(`${prefix}_start`, 'rental_start_date', 'Contract Commencement Date', 'معاہدہ شروع ہونے کی تاریخ', 'date', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط'),
      f(`${prefix}_end`, 'rental_end_date', 'Contract Expiry Date', 'معاہدہ ختم ہونے کی تاریخ', 'date', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط'),
      f(`${prefix}_route`, 'route_area', 'Authorized Route / City / Operational Area', 'مقررہ روٹ / شہر / کام کا دائرہ کار', 'short_text', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط'),
      f(`${prefix}_duty`, 'duty_schedule', 'Duty Hours / Trips / Load Capacity', 'ڈیوٹی اوقات / روزانہ چکر / لوڈ گنجائش', 'short_text', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط'),
      f(`${prefix}_driver`, 'driver_included', 'Driver & Helper Arrangement', 'ڈرائیور اور ہیلپر کا انتظام', 'dropdown', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط', {
        options: ['With Licensed Driver & Crew (Provided by Transporter/Owner)', 'Without Driver (Client Provides Licensed Driver)'],
        options_ur: ['لائسنس یافتہ ڈرائیور سمیت (مالک / ٹرانسپورٹر کی جانب سے)', 'بغیر ڈرائیور (کلائنٹ / کمپنی کا اپنا ڈرائیور)'],
        default_value: 'With Licensed Driver & Crew (Provided by Transporter/Owner)',
      }),
      f(`${prefix}_fuel`, 'fuel_responsibility', 'Fuel, Toll & Road Permit Responsibility', 'ایندھن، ٹول ٹیکس اور روٹ پرمٹ کی ذمہ داری', 'short_text', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط', {
        default_value: 'Fuel & toll borne as per agreed tariff; valid commercial route permit & fitness certificate by Owner',
      }),
      f(`${prefix}_fines`, 'traffic_fines_responsibility', 'Fines, Overloading & Insurance Liability', 'جرمانے، اوور لوڈنگ، حادثہ اور انشورنس کی ذمہ داری', 'short_text', true, 'sec_terms', 'Commercial Hire & Transport Terms', 'کمرشل کنٹریکٹ اور ٹرانسپورٹ شرائط', {
        default_value: 'No illegal/contraband cargo; traffic fines and overloading penalties borne by the defaulting party',
      })
    );
  } else if (profile === 'partnership_finance') {
    fields.push(
      f(`${prefix}_prin`, 'sale_price', 'Total Vehicle Capital / Loan / Financed Amount (PKR)', 'کل سرمایہ / قرض / فنانس رقم (روپے)', 'amount', true, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط'),
      f(`${prefix}_adv`, 'advance_payment', 'First Party Contribution / Paid Upfront (PKR)', 'فریقِ اول کا حصہ / پیشگی ادائیگی (روپے)', 'amount', false, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط', { default_value: '0' }),
      f(`${prefix}_bal`, 'remaining_balance', 'Financed / Balance Amount Payable (PKR — Auto Calculated)', 'بقایا / قابلِ ادائیگی رقم (روپے — خودکار حساب)', 'amount', false, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط'),
      f(`${prefix}_share`, 'share_ratio', 'Ownership / Profit & Loss Share Ratio', 'ملکیت یا نفع و نقصان کا تناسب (مثلاً 50% / 50%)', 'short_text', true, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط', { default_value: '50% First Party / 50% Second Party' }),
      f(`${prefix}_inst_count`, 'installment_count', 'Number of Repayment Installments (If Applicable)', 'ادائیگی کی اقساط کی تعداد (اگر لاگو ہو)', 'short_text', false, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط'),
      f(`${prefix}_inst_amt`, 'monthly_installment', 'Monthly Installment Amount (PKR — Auto Calculated)', 'ماہانہ قسط (روپے — خودکار حساب)', 'amount', false, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط'),
      f(`${prefix}_inst_start`, 'installment_start_date', 'First Payment / Start Date', 'پہلی ادائیگی / معاہدہ شروع ہونے کی تاریخ', 'date', true, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط'),
      f(`${prefix}_inst_sched`, 'installment_schedule', 'Repayment Schedule / Settlement Details', 'ادائیگی شیڈول یا تصفیہ کی تفصیل', 'long_text', false, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط'),
      f(`${prefix}_custody`, 'security_custody', 'Custody of Vehicle, Original File & Lien / Guarantee', 'گاڑی، اصل فائل اور ضمانت / رہن کی تحویل', 'short_text', true, 'sec_terms', 'Partnership, Finance & Repayment Terms', 'شراکت، فنانس اور ادائیگی کی شرائط', {
        default_value: 'Original Excise File & Smart Card pledged as security until full settlement',
      })
    );
  } else if (profile === 'maintenance_repair') {
    fields.push(
      f(`${prefix}_ws`, 'workshop_name', 'Workshop / Service Center / Supplier Name', 'ورکشاپ / سروس سینٹر / سپلائر کا نام و پتہ', 'short_text', true, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات'),
      f(`${prefix}_scope`, 'repair_scope', 'Detailed Scope of Repair / Maintenance / Parts Supply', 'مرمت، باڈی ورک، انجن یا اسپیئر پارٹس کی مکمل تفصیل', 'long_text', true, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات'),
      f(`${prefix}_price`, 'sale_price', 'Total Agreed Charges / Estimate (PKR)', 'کل طے شدہ مرمت / پارٹس اخراجات (روپے)', 'amount', true, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات'),
      f(`${prefix}_adv`, 'advance_payment', 'Advance Paid (PKR)', 'پیشگی ادا شدہ رقم (روپے)', 'amount', false, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات', { default_value: '0' }),
      f(`${prefix}_bal`, 'remaining_balance', 'Remaining Balance Payable on Delivery (PKR — Auto Calculated)', 'حوالگی پر بقایا قابلِ ادائیگی رقم (روپے — خودکار حساب)', 'amount', false, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات'),
      f(`${prefix}_deliv_date`, 'delivery_date', 'Agreed Completion & Delivery Date', 'کام مکمل ہونے اور گاڑی واپسی کی تاریخ', 'date', true, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات'),
      f(`${prefix}_warranty`, 'warranty_period', 'Workmanship / Parts Warranty Period', 'مرمت اور پارٹس کی وارنٹی مدت', 'short_text', true, 'sec_terms', 'Repair Scope, Cost & Warranty Terms', 'مرمت، اخراجات اور وارنٹی کی تفصیلات', { default_value: '3 Months / 5,000 KM Workmanship Warranty' })
    );
  } else {
    // affidavit / declaration
    fields.push(
      f(`${prefix}_aff_auth`, 'affidavit_purpose', 'Concerned Authority (Excise / Police / Court / Bank)', 'متعلقہ محکمہ / اتھارٹی (ایکسائز / پولیس / عدالت / بینک)', 'short_text', true, 'sec_terms', 'Declaration & Statement of Facts', 'بیانِ حلفی و حقائق کی تفصیل'),
      f(`${prefix}_aff_ref`, 'report_ref', 'FIR / DDR / Excise File / Previous Sale Ref (If Any)', 'رپٹ / ایف آئی آر / ایکسائز فائل یا سابقہ حوالہ (اگر ہو)', 'short_text', false, 'sec_terms', 'Declaration & Statement of Facts', 'بیانِ حلفی و حقائق کی تفصیل'),
      f(`${prefix}_aff_facts`, 'declaration_facts', 'Specific Facts, Incident Details & Undertaking Statement', 'واقعہ، ملکیت، گمشدگی یا ذمہ داری کی مکمل تفصیل', 'long_text', true, 'sec_terms', 'Declaration & Statement of Facts', 'بیانِ حلفی و حقائق کی تفصیل')
    );
  }

  if (extraFields.length > 0) {
    fields.push(...extraFields);
  }

  // 6. Witnesses Block
  fields.push(
    f(`${prefix}_w1_name`, 'witness1_name', 'Witness 1 Full Name', 'گواہ نمبر 1 کا نام', 'name', true, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w1_father`, 'witness1_father', 'Witness 1 Father Name', 'گواہ نمبر 1 ولدیت', 'father_name', false, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w1_cnic`, 'witness1_cnic', 'Witness 1 CNIC Number', 'گواہ نمبر 1 شناختی کارڈ نمبر', 'cnic', true, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w1_addr`, 'witness1_address', 'Witness 1 Address', 'گواہ نمبر 1 پتہ', 'short_text', false, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w2_name`, 'witness2_name', 'Witness 2 Full Name', 'گواہ نمبر 2 کا نام', 'name', true, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w2_father`, 'witness2_father', 'Witness 2 Father Name', 'گواہ نمبر 2 ولدیت', 'father_name', false, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w2_cnic`, 'witness2_cnic', 'Witness 2 CNIC Number', 'گواہ نمبر 2 شناختی کارڈ نمبر', 'cnic', true, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل'),
    f(`${prefix}_w2_addr`, 'witness2_address', 'Witness 2 Address', 'گواہ نمبر 2 پتہ', 'short_text', false, 'sec_witnesses', 'Attesting Witnesses', 'گواہان کی تفصیل')
  );

  return fields;
}

function buildVehicleUrduBody(spec: VehicleAgreementSpec): string {
  const { roles, profile } = spec;
  const headerLines = [
    `بسم اللہ الرحمن الرحیم`,
    `${spec.titleUr}`,
    `(${spec.title})`,
    `تاریخِ تحریر: {{execution_date}} | بمقام: {{execution_city}}، {{province_name}} | ای اسٹامپ / حوالہ نمبر: {{stamp_paper_no}}`,
    `================================================================`,
  ];

  const partyLines = roles.isAffidavit
    ? [
        `حلف کنندہ (${roles.p1Ur}):`,
        `منکہ {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، موبائل نمبر {{party1_mobile}}، ساکن {{party1_address}}، بقائمی ہوش و حواس خمسہ، بلا جبر و اکراہ، بحلفِ شرعی و قانونی اقرار و بیان کرتا/کرتی ہوں:`,
        `متعلقہ محکمہ / مقصد: {{affidavit_purpose}} | رپٹ / حوالہ نمبر: {{report_ref}}`,
      ]
    : [
        `فریقِ اول (${roles.p1Ur}):`,
        `{{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، موبائل نمبر {{party1_mobile}}، مکمل پتہ: {{party1_address}}۔`,
        ``,
        `فریقِ دوم (${roles.p2Ur}):`,
        `{{party2_name}} ولد/زوجہ {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، موبائل نمبر {{party2_mobile}}، مکمل پتہ: {{party2_address}}۔`,
      ];

  const vehicleScheduleUr = [
    `----------------------------------------------------------------`,
    `گاڑی کی مکمل تفصیلات (VEHICLE SCHEDULE):`,
    `- گاڑی کی قسم: {{vehicle_type}} | میک اور ماڈل: {{vehicle_make_model}}`,
    `- رجسٹریشن نمبر: {{vehicle_reg_no}} | ماڈل سال: {{vehicle_model_year}} | رنگ: {{vehicle_color}}`,
    `- چیسز نمبر: {{vehicle_chassis_no}} | انجن نمبر: {{vehicle_engine_no}} | پاور (CC/HP): {{vehicle_engine_cc}}`,
    `- گاڑی کی حالت: {{vehicle_condition}}`,
    `- کاغذات / اسمارٹ کارڈ / ایکسائز فائل: {{vehicle_docs_status}}`,
  ];

  if (profile === 'sale_full') {
    vehicleScheduleUr.push(
      `- کل قیمتِ فروخت: {{sale_price}} روپے | ٹوکن / بیعانہ: {{token_amount}} روپے | موجودہ ادا شدہ رقم: {{advance_payment}} روپے | بقایا رقم: {{remaining_balance}} روپے`,
      `- طریقہ ادائیگی: {{payment_method}}`,
      `- گاڑی کی حوالگی و قبضہ کی تاریخ: {{delivery_date}} | بایومیٹرک و ملکیت منتقلی کی آخری تاریخ: {{transfer_date}}`,
      `- ٹوکن ٹیکس و ای چالان کلیئرنس: {{tax_clearance_status}}`
    );
  } else if (profile === 'sale_bayana') {
    vehicleScheduleUr.push(
      `- کل طے شدہ قیمت: {{sale_price}} روپے | ادا شدہ ٹوکن / بیعانہ: {{token_amount}} روپے | اضافی پیشگی: {{advance_payment}} روپے | بقایا رقم: {{remaining_balance}} روپے`,
      `- طریقہ ادائیگی: {{payment_method}}`,
      `- بقایا ادائیگی و حوالگی کی آخری تاریخ: {{delivery_date}} | بایومیٹرک ٹرانسفر کی تاریخ: {{transfer_date}}`
    );
  } else if (profile === 'sale_installment') {
    vehicleScheduleUr.push(
      `- کل اقساطی قیمت: {{sale_price}} روپے | ٹوکن: {{token_amount}} روپے | پیشگی / ڈاؤن پیمنٹ: {{advance_payment}} روپے | بقایا رقم: {{remaining_balance}} روپے`,
      `- اقساط کی کل تعداد: {{installment_count}} | ماہانہ قسط: {{monthly_installment}} روپے | پہلی قسط کی تاریخ: {{installment_start_date}}`,
      `- طریقہ ادائیگی: {{payment_method}} | گاڑی حوالگی کی تاریخ: {{delivery_date}}`,
      `- ملکیت و اصل فائل منتقلی کی شرط: {{transfer_date}}`,
      `- اقساط کا شیڈول:\n{{installment_schedule}}`
    );
  } else if (profile === 'sale_receipt') {
    vehicleScheduleUr.push(
      `- کل قیمتِ گاڑی: {{sale_price}} روپے | وصول شدہ رقم: {{advance_payment}} روپے | بقایا رقم: {{remaining_balance}} روپے`,
      `- طریقہ وصولی: {{payment_method}} | تاریخِ حوالگی / وصولی: {{delivery_date}} | بایومیٹرک تاریخ: {{transfer_date}}`
    );
  } else if (profile === 'sale_cancellation') {
    vehicleScheduleUr.push(
      `- سابقہ معاہدہ کی تاریخ: {{original_agreement_date}} | سابقہ طے شدہ قیمت: {{sale_price}} روپے | سابقہ ادا شدہ رقم: {{advance_payment}} روپے`,
      `- طے شدہ قابلِ واپسی رقم: {{refund_amount}} روپے | باہمی کٹوتی: {{deduction_amount}} روپے | طریقہ واپسی: {{payment_method}}`,
      `- منسوخی / واپسی کی وجہ: {{cancellation_reason}}`
    );
  } else if (profile === 'transfer') {
    vehicleScheduleUr.push(
      `- گاڑی کی مالیت: {{sale_price}} روپے | متعلقہ ایکسائز آفس: {{excise_office}}`,
      `- تاریخِ قبضہ / حوالگی: {{delivery_date}} | بایومیٹرک و منتقلی کی حتمی تاریخ: {{transfer_date}}`,
      `- حوالہ کردہ / متعلقہ دستاویزات: {{handed_over_documents}}`
    );
  } else if (profile === 'rent') {
    vehicleScheduleUr.push(
      `- طے شدہ کرایہ: {{rental_rate}} روپے ({{rent_frequency}}) | قابلِ واپسی سیکیورٹی: {{security_deposit}} روپے`,
      `- مدتِ کرایہ: از {{rental_start_date}} تا {{rental_end_date}} | ڈرائیور: {{driver_included}}`,
      `- ایندھن و ٹول ذمہ داری: {{fuel_responsibility}} | مرمت و دیکھ بھال: {{maintenance_responsibility}}`,
      `- حادثہ و نقصان کی ذمہ داری: {{accident_liability}} | ٹریفک چالان و جرمانے: {{traffic_fines_responsibility}}`,
      `- گاڑی واپسی کی شرائط: {{return_conditions}}`
    );
  } else if (profile === 'hire_commercial') {
    vehicleScheduleUr.push(
      `- طے شدہ کنٹریکٹ / ٹرانسپورٹ کرایہ: {{contract_rate}} روپے | پیشگی / سیکیورٹی: {{security_deposit}} روپے`,
      `- مدتِ معاہدہ: از {{rental_start_date}} تا {{rental_end_date}} | مقررہ روٹ / علاقہ: {{route_area}}`,
      `- ڈیوٹی اوقات / لوڈ تفصیل: {{duty_schedule}} | ڈرائیور انتظام: {{driver_included}}`,
      `- ایندھن و ٹول ذمہ داری: {{fuel_responsibility}} | جرمانے و انشورنس: {{traffic_fines_responsibility}}`
    );
  } else if (profile === 'partnership_finance') {
    vehicleScheduleUr.push(
      `- کل سرمایہ / فنانس رقم: {{sale_price}} روپے | پیشگی / فریقِ اول کا حصہ: {{advance_payment}} روپے | بقایا رقم: {{remaining_balance}} روپے`,
      `- ملکیت / نفع و نقصان کا تناسب: {{share_ratio}} | اقساط کی تعداد: {{installment_count}} | ماہانہ قسط: {{monthly_installment}} روپے`,
      `- تاریخِ آغاز / پہلی ادائیگی: {{installment_start_date}} | اصل فائل و ضمانت تحویل: {{security_custody}}`,
      `- ادائیگی شیڈول / تفصیل: {{installment_schedule}}`
    );
  } else if (profile === 'maintenance_repair') {
    vehicleScheduleUr.push(
      `- ورکشاپ / سپلائر کا نام: {{workshop_name}}`,
      `- مرمت / پارٹس کی تفصیل: {{repair_scope}}`,
      `- کل طے شدہ اخراجات: {{sale_price}} روپے | پیشگی ادا شدہ: {{advance_payment}} روپے | بقایا رقم: {{remaining_balance}} روپے`,
      `- تکمیل و حوالگی کی تاریخ: {{delivery_date}} | وارنٹی مدت: {{warranty_period}}`
    );
  } else {
    vehicleScheduleUr.push(`- بیانِ حقائق و تفصیل: {{declaration_facts}}`);
  }

  const numberedClauses = spec.clausesUr.map((c, idx) => `${idx + 1}. ${c}`);
  const closingLine =
    spec.closingUr ||
    (roles.isAffidavit
      ? `تصدیق: میں بقائمی ہوش و حواس تصدیق کرتا/کرتی ہوں کہ اس بیانِ حلفی کے تمام مندرجات میرے علم اور یقین کے مطابق بالکل درست ہیں اور کوئی امر مخفی نہیں رکھا گیا۔`
      : `لہٰذا یہ ${spec.titleUr} بقائمی ہوش و حواس، روبرو گواہان تحریر کر کے دستخط و نشانِ انگوٹھا ثبت کر دیے گئے ہیں تاکہ سند رہے اور بوقتِ ضرورت کام آئے۔`);

  const signatureLines = roles.isAffidavit
    ? [
        `----------------------------------------------------------------`,
        `دستخط و نشانِ انگوٹھا حلف کنندہ (${roles.p1Ur}): _______________________`,
        `نام: {{party1_name}} | شناختی کارڈ: {{party1_cnic}} | تاریخ: {{execution_date}}`,
      ]
    : [
        `----------------------------------------------------------------`,
        `دستخط و نشانِ انگوٹھا فریقِ اول (${roles.p1Ur}): _______________________`,
        `نام: {{party1_name}} | شناختی کارڈ: {{party1_cnic}}`,
        ``,
        `دستخط و نشانِ انگوٹھا فریقِ دوم (${roles.p2Ur}): _______________________`,
        `نام: {{party2_name}} | شناختی کارڈ: {{party2_cnic}}`,
      ];

  const witnessLines = [
    ``,
    `گواہان:`,
    `1. گواہ اول: {{witness1_name}} ولد {{witness1_father}} | شناختی کارڈ: {{witness1_cnic}} | پتہ: {{witness1_address}} | دستخط: ____________`,
    `2. گواہ دوم: {{witness2_name}} ولد {{witness2_father}} | شناختی کارڈ: {{witness2_cnic}} | پتہ: {{witness2_address}} | دستخط: ____________`,
    `================================================================`,
    `قانونی نوٹ: یہ معیاری مسودہ پاکستان کے متعلقہ صوبائی موٹر وہیکلز آرڈیننس، ایکسائز اینڈ ٹیکسیشن قوانین اور کنٹریکٹ ایکٹ کے مطابق قابلِ ترمیم ہے۔ فریقین پر لازم ہے کہ اصل ایکسائز ریکارڈ، چیسز/انجن نمبر اور بایومیٹرک تصدیق خود مکمل کرائیں۔`,
  ];

  return [
    ...headerLines,
    ``,
    ...partyLines,
    ``,
    `ابتدائی عبارت:`,
    spec.preambleUr,
    ``,
    ...vehicleScheduleUr,
    `----------------------------------------------------------------`,
    `شرائط و ضوابط:`,
    ...numberedClauses,
    ``,
    closingLine,
    ``,
    ...signatureLines,
    ...witnessLines,
  ].join('\n');
}

function buildVehicleEnglishBody(spec: VehicleAgreementSpec): string {
  const { roles, profile } = spec;
  const headerLines = [
    `${spec.title.toUpperCase()}`,
    `(${spec.titleUr})`,
    `Executed on: {{execution_date}} | Place: {{execution_city}}, {{province_name}} | E-Stamp / Ref No.: {{stamp_paper_no}}`,
    `================================================================`,
  ];

  const partyLines = roles.isAffidavit
    ? [
        `DEPONENT (${roles.p1En.toUpperCase()}):`,
        `I, {{party1_name}}, S/o, D/o, W/o {{party1_father}}, holding CNIC No. {{party1_cnic}}, Mobile: {{party1_mobile}}, residing at {{party1_address}}, being of sound mind and free will, do hereby solemnly affirm and declare on oath as under:`,
        `Concerned Authority / Purpose: {{affidavit_purpose}} | Report / Ref No.: {{report_ref}}`,
      ]
    : [
        `THIS ${spec.title.toUpperCase()} is executed at {{execution_city}}, {{province_name}} on this {{execution_date}}, BY AND BETWEEN:`,
        ``,
        `FIRST PARTY (${roles.p1En.toUpperCase()}):`,
        `{{party1_name}}, S/o, D/o, W/o {{party1_father}}, CNIC No. {{party1_cnic}}, Mobile: {{party1_mobile}}, residing at {{party1_address}} (hereinafter referred to as the "First Party / ${roles.p1En}", which expression shall include legal heirs, successors, and assigns).`,
        ``,
        `AND`,
        ``,
        `SECOND PARTY (${roles.p2En?.toUpperCase()}):`,
        `{{party2_name}}, S/o, D/o, W/o {{party2_father}}, CNIC No. {{party2_cnic}}, Mobile: {{party2_mobile}}, residing at {{party2_address}} (hereinafter referred to as the "Second Party / ${roles.p2En}", which expression shall include legal heirs, successors, and assigns).`,
      ];

  const vehicleScheduleEn = [
    `----------------------------------------------------------------`,
    `SCHEDULE OF VEHICLE (COMPLETE PARTICULARS):`,
    `- Vehicle Type: {{vehicle_type}} | Make & Model: {{vehicle_make_model}}`,
    `- Registration Number: {{vehicle_reg_no}} | Model Year: {{vehicle_model_year}} | Colour: {{vehicle_color}}`,
    `- Chassis Number: {{vehicle_chassis_no}} | Engine Number: {{vehicle_engine_no}} | Engine Capacity: {{vehicle_engine_cc}}`,
    `- Vehicle Condition: {{vehicle_condition}}`,
    `- Registration Book / Smart Card & Excise File: {{vehicle_docs_status}}`,
  ];

  if (profile === 'sale_full') {
    vehicleScheduleEn.push(
      `- Total Sale Price: PKR {{sale_price}} | Token / Bayana: PKR {{token_amount}} | Paid Amount: PKR {{advance_payment}} | Remaining Balance: PKR {{remaining_balance}}`,
      `- Payment Method & Ref: {{payment_method}}`,
      `- Delivery & Possession Date: {{delivery_date}} | Biometric & Ownership Transfer Date: {{transfer_date}}`,
      `- Token Tax, Fines & E-Challan Clearance: {{tax_clearance_status}}`
    );
  } else if (profile === 'sale_bayana') {
    vehicleScheduleEn.push(
      `- Total Agreed Price: PKR {{sale_price}} | Token / Bayana Paid: PKR {{token_amount}} | Additional Advance: PKR {{advance_payment}} | Remaining Balance: PKR {{remaining_balance}}`,
      `- Payment Method & Ref: {{payment_method}}`,
      `- Final Balance & Delivery Date: {{delivery_date}} | Ownership Transfer Deadline: {{transfer_date}}`
    );
  } else if (profile === 'sale_installment') {
    vehicleScheduleEn.push(
      `- Total Installment Price: PKR {{sale_price}} | Token: PKR {{token_amount}} | Down Payment: PKR {{advance_payment}} | Remaining Balance: PKR {{remaining_balance}}`,
      `- Total Installments: {{installment_count}} | Monthly Installment: PKR {{monthly_installment}} | First Installment Date: {{installment_start_date}}`,
      `- Payment Method: {{payment_method}} | Delivery Date: {{delivery_date}}`,
      `- Ownership Transfer Condition: {{transfer_date}}`,
      `- Installment Payment Schedule:\n{{installment_schedule}}`
    );
  } else if (profile === 'sale_receipt') {
    vehicleScheduleEn.push(
      `- Total Vehicle Price: PKR {{sale_price}} | Amount Received: PKR {{advance_payment}} | Balance Remaining: PKR {{remaining_balance}}`,
      `- Payment Mode & Ref: {{payment_method}} | Handover / Receipt Date: {{delivery_date}} | Biometric Date: {{transfer_date}}`
    );
  } else if (profile === 'sale_cancellation') {
    vehicleScheduleEn.push(
      `- Original Agreement Date: {{original_agreement_date}} | Original Price: PKR {{sale_price}} | Previously Paid: PKR {{advance_payment}}`,
      `- Agreed Refund Amount: PKR {{refund_amount}} | Deduction / Adjustment: PKR {{deduction_amount}} | Refund Method: {{payment_method}}`,
      `- Cancellation / Refund Reason: {{cancellation_reason}}`
    );
  } else if (profile === 'transfer') {
    vehicleScheduleEn.push(
      `- Declared Vehicle Value: PKR {{sale_price}} | Excise & Taxation Office: {{excise_office}}`,
      `- Possession / Handover Date: {{delivery_date}} | Transfer / Biometric Deadline: {{transfer_date}}`,
      `- Documents Covered / Handed Over: {{handed_over_documents}}`
    );
  } else if (profile === 'rent') {
    vehicleScheduleEn.push(
      `- Rental Rate: PKR {{rental_rate}} ({{rent_frequency}}) | Refundable Security Deposit: PKR {{security_deposit}}`,
      `- Rental Period: From {{rental_start_date}} to {{rental_end_date}} | Driver: {{driver_included}}`,
      `- Fuel Responsibility: {{fuel_responsibility}} | Maintenance: {{maintenance_responsibility}}`,
      `- Accident & Damage Liability: {{accident_liability}} | Traffic Fines & E-Challans: {{traffic_fines_responsibility}}`,
      `- Return Conditions & Mileage: {{return_conditions}}`
    );
  } else if (profile === 'hire_commercial') {
    vehicleScheduleEn.push(
      `- Contract / Transport Rate: PKR {{contract_rate}} | Advance / Security: PKR {{security_deposit}}`,
      `- Contract Period: From {{rental_start_date}} to {{rental_end_date}} | Route / Area: {{route_area}}`,
      `- Duty Schedule / Capacity: {{duty_schedule}} | Driver Arrangement: {{driver_included}}`,
      `- Fuel & Toll: {{fuel_responsibility}} | Fines & Insurance: {{traffic_fines_responsibility}}`
    );
  } else if (profile === 'partnership_finance') {
    vehicleScheduleEn.push(
      `- Total Capital / Financed Amount: PKR {{sale_price}} | Upfront Contribution: PKR {{advance_payment}} | Remaining Balance: PKR {{remaining_balance}}`,
      `- Ownership / Profit-Loss Ratio: {{share_ratio}} | Installments: {{installment_count}} | Monthly Installment: PKR {{monthly_installment}}`,
      `- Start Date: {{installment_start_date}} | Security & File Custody: {{security_custody}}`,
      `- Repayment Schedule / Notes: {{installment_schedule}}`
    );
  } else if (profile === 'maintenance_repair') {
    vehicleScheduleEn.push(
      `- Workshop / Service Center: {{workshop_name}}`,
      `- Detailed Repair / Parts Scope: {{repair_scope}}`,
      `- Total Agreed Charges: PKR {{sale_price}} | Advance Paid: PKR {{advance_payment}} | Balance on Delivery: PKR {{remaining_balance}}`,
      `- Target Delivery Date: {{delivery_date}} | Warranty Period: {{warranty_period}}`
    );
  } else {
    vehicleScheduleEn.push(`- Statement of Facts & Particulars: {{declaration_facts}}`);
  }

  const numberedClauses = spec.clausesEn.map((c, idx) => `${idx + 1}. ${c}`);
  const closingLine =
    spec.closingEn ||
    (roles.isAffidavit
      ? `VERIFICATION: Verified on oath at {{execution_city}} on {{execution_date}} that the contents of this Affidavit are true and correct to the best of my knowledge and belief and nothing material has been concealed.`
      : `IN WITNESS WHEREOF, both parties have read, understood, and signed/thumb-impressed this ${spec.title} at {{execution_city}}, {{province_name}} on {{execution_date}} in the presence of attesting witnesses.`);

  const signatureLines = roles.isAffidavit
    ? [
        `----------------------------------------------------------------`,
        `DEPONENT SIGNATURE & THUMB IMPRESSION: ___________________________`,
        `Name: {{party1_name}} | CNIC: {{party1_cnic}} | Date: {{execution_date}}`,
      ]
    : [
        `----------------------------------------------------------------`,
        `FIRST PARTY (${roles.p1En.toUpperCase()}): _______________________   SECOND PARTY (${roles.p2En?.toUpperCase()}): _______________________`,
        `Name: {{party1_name}} | CNIC: {{party1_cnic}}     Name: {{party2_name}} | CNIC: {{party2_cnic}}`,
      ];

  const witnessLines = [
    ``,
    `ATTESTING WITNESSES:`,
    `1. Witness 1: {{witness1_name}} S/o {{witness1_father}} | CNIC: {{witness1_cnic}} | Address: {{witness1_address}} | Signature: ______________`,
    `2. Witness 2: {{witness2_name}} S/o {{witness2_father}} | CNIC: {{witness2_cnic}} | Address: {{witness2_address}} | Signature: ______________`,
    `================================================================`,
    `LEGAL NOTE & DISCLAIMER: This standard editable legal draft conforms to general Pakistani Motor Vehicles Ordinance, Provincial Excise & Taxation rules, and Contract Act 1872. Parties must independently verify original chassis/engine numbers, Excise records, biometric verification, and e-challan clearance before final execution.`,
  ];

  return [
    ...headerLines,
    ``,
    ...partyLines,
    ``,
    `PREAMBLE / RECITALS:`,
    spec.preambleEn,
    ``,
    ...vehicleScheduleEn,
    `----------------------------------------------------------------`,
    `TERMS, CONDITIONS & LEGAL COVENANTS:`,
    ...numberedClauses,
    ``,
    closingLine,
    ``,
    ...signatureLines,
    ...witnessLines,
  ].join('\n');
}

export function compileVehicleAgreementTemplate(spec: VehicleAgreementSpec): LegalFormTemplate {
  const bodyUr = buildVehicleUrduBody(spec);
  const bodyEn = buildVehicleEnglishBody(spec);
  const fields = buildVehicleModuleFields(
    spec.id,
    spec.profile,
    spec.roles,
    spec.defaultVehicleTypeEn,
    spec.extraFields
  );

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${spec.id}::ur`,
      label: `${spec.title} — Urdu Legal Draft`,
      label_ur: `${spec.titleUr} — مکمل اردو قانونی مسودہ`,
      language: 'ur',
      body_text: bodyUr,
      is_default: true,
    },
    {
      id: `${spec.id}::en`,
      label: `${spec.title} — English Legal Draft`,
      label_ur: `${spec.titleUr} — مکمل انگریزی قانونی مسودہ`,
      language: 'en',
      body_text: bodyEn,
      is_default: false,
    },
  ];

  return {
    id: spec.id,
    category_id: 'cat-stamps',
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
    is_vehicle_module: true,
    vehicle_category_ids: spec.vehicleCategories,
    vehicle_group: spec.group,
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
  };
}
