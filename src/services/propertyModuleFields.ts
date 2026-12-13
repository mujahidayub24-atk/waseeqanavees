import type {
  FormField,
  LegalFormTemplate,
  PropertyAgreementGroupCode,
  PropertyDocCategoryId,
  PropertyTemplateVariant,
} from '../types';

export type PropertyDocRolePair = {
  p1En: string;
  p1Ur: string;
  p2En?: string;
  p2Ur?: string;
  isAffidavit?: boolean;
};

export type PropertyFieldProfile =
  | 'sale'
  | 'rent'
  | 'transfer'
  | 'construction'
  | 'agricultural'
  | 'affidavit'
  | 'special_finance'
  | 'special_service';

export interface PropertyAgreementSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: PropertyAgreementGroupCode;
  propertyCategories: PropertyDocCategoryId[];
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  profile: PropertyFieldProfile;
  roles: PropertyDocRolePair;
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

export function buildPropertyModuleFields(
  prefix: string,
  profile: PropertyFieldProfile,
  roles: PropertyDocRolePair,
  extraFields: FormField[] = []
): FormField[] {
  const fields: FormField[] = [];

  // 1. Execution / Stamp / Jurisdiction Particulars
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

  // 2. Party 1 (First Party / Deponent / Seller / Landlord / Owner)
  fields.push(
    f(`${prefix}_p1_name`, 'party1_name', `${roles.p1En} Full Name`, `${roles.p1Ur} کا پورا نام`, 'name', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_father`, 'party1_father', `${roles.p1En} Father / Husband Name`, `${roles.p1Ur} ولد / زوجہ`, 'father_name', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_cnic`, 'party1_cnic', `${roles.p1En} CNIC Number`, `${roles.p1Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_mobile`, 'party1_mobile', `${roles.p1En} Mobile Number`, `${roles.p1Ur} موبائل نمبر`, 'mobile', false, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_address`, 'party1_address', `${roles.p1En} Complete Residential / Office Address`, `${roles.p1Ur} مکمل پتہ / رہائش`, 'address', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`)
  );

  // 3. Party 2 (if bilateral agreement)
  if (!roles.isAffidavit && roles.p2En && roles.p2Ur) {
    fields.push(
      f(`${prefix}_p2_name`, 'party2_name', `${roles.p2En} Full Name`, `${roles.p2Ur} کا پورا نام`, 'name', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_father`, 'party2_father', `${roles.p2En} Father / Husband Name`, `${roles.p2Ur} ولد / زوجہ`, 'father_name', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_cnic`, 'party2_cnic', `${roles.p2En} CNIC Number`, `${roles.p2Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_mobile`, 'party2_mobile', `${roles.p2En} Mobile Number`, `${roles.p2Ur} موبائل نمبر`, 'mobile', false, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_address`, 'party2_address', `${roles.p2En} Complete Residential / Office Address`, `${roles.p2Ur} مکمل پتہ / رہائش`, 'address', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`)
    );
  }

  // 4. Complete Property Information Block (All 17 Required Attributes)
  fields.push(
    f(`${prefix}_prop_type`, 'property_type', 'Property Category / Nature', 'قسمِ جائیداد', 'dropdown', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد', {
      options: ['Residential House / Plot / Flat', 'Commercial Shop / Office / Plaza', 'Agricultural Land / Farm / Orchard', 'Industrial Factory / Warehouse / Plot', 'Mixed-Use Building / Property', 'Other / Special Purpose Property'],
      options_ur: ['رہائشی مکان / پلاٹ / فلیٹ', 'تجارتی / کمرشل دکان / دفتر / پلازہ', 'زرعی اراضی / فارم / باغ', 'صنعتی فیکٹری / گودام / پلاٹ', 'مخلوط استعمال عمارت / جائیداد', 'دیگر / خصوصی جائیداد'],
      default_value: profile === 'agricultural' ? 'Agricultural Land / Farm / Orchard' : 'Residential House / Plot / Flat',
    }),
    f(`${prefix}_prop_addr`, 'property_address', 'Property Address / Plot / House / Shop No.', 'جائیداد کا مکمل پتہ / پلاٹ / مکان / دکان نمبر', 'address', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_district`, 'district', 'District', 'ضلع', 'short_text', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_tehsil`, 'tehsil', 'Tehsil / Taluka', 'تحصیل / تعلقہ', 'short_text', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_mauza`, 'mauza', 'Mauza / Deh / Revenue Estate / Society', 'موضع / دیہہ / چک / ہاؤسنگ سوسائٹی', 'short_text', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_khewat`, 'khewat_no', 'Khewat Number', 'کھیوٹ نمبر', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_khatooni`, 'khatooni_no', 'Khatooni Number', 'کھتونی نمبر', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_khasra`, 'khasra_no', 'Khasra / Survey / Plot Number', 'خسرہ / سروے / پلاٹ نمبر', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_registry`, 'registry_no', 'Registry / Document Number (Optional)', 'رجسٹری / وثیقہ نمبر (اختیاری)', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_inteqal`, 'inteqal_no', 'Inteqal / Mutation / Allotment No. (Optional)', 'انتقال / الاٹمنٹ نمبر (اختیاری)', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_area`, 'total_area', 'Total Area', 'کل رقبہ', 'short_text', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_area_unit`, 'area_unit', 'Area Unit', 'رقبہ کی اکائی', 'dropdown', true, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد', {
      options: ['Marla', 'Kanal', 'Square Feet (Sq. Ft.)', 'Square Yards (Sq. Yds.)', 'Acre', 'Murabba', 'Jareeb / Ghunta'],
      options_ur: ['مرلہ', 'کنال', 'مربع فٹ', 'مربع گز', 'ایکڑ', 'مربع', 'جریب / گھنٹہ'],
      default_value: profile === 'agricultural' ? 'Acre' : 'Marla',
    }),
    f(`${prefix}_b_east`, 'boundary_east', 'Boundary — East (Mashriq)', 'حدود اربعہ — مشرق', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_b_west`, 'boundary_west', 'Boundary — West (Maghrib)', 'حدود اربعہ — مغرب', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_b_north`, 'boundary_north', 'Boundary — North (Shumal)', 'حدود اربعہ — شمال', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_b_south`, 'boundary_south', 'Boundary — South (Janoob)', 'حدود اربعہ — جنوب', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد'),
    f(`${prefix}_ownership`, 'ownership_status', 'Ownership / Title Status', 'حیثیتِ ملکیت و ریکارڈ', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد', { default_value: 'Exclusive Legal Owner (Free from all encumbrances)' }),
    f(`${prefix}_possession`, 'possession_status', 'Possession Status', 'حیثیتِ قبضہ', 'short_text', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد', { default_value: 'Actual Physical & Vacant Possession' }),
    f(`${prefix}_prop_val`, 'property_value', 'Assessed Property Value (PKR)', 'تخمینہ / مالیتِ جائیداد (روپے)', 'amount', false, 'sec_property', 'Complete Property Information', 'مکمل تفصیلاتِ جائیداد')
  );

  // 5. Profile-Specific Commercial / Financial / Duration Fields
  if (profile === 'sale') {
    fields.push(
      f(`${prefix}_sale_price`, 'sale_price', 'Total Sale Consideration / Price (PKR)', 'کل زرِ ثمن / قیمتِ فروخت (روپے)', 'amount', true, 'sec_terms', 'Price, Payment & Timeline', 'قیمت، ادائیگی اور میعاد'),
      f(`${prefix}_bayana`, 'bayana_amount', 'Bayana / Token / Advance Paid (PKR)', 'بیعانہ / پیشگی ادا شدہ رقم (روپے)', 'amount', false, 'sec_terms', 'Price, Payment & Timeline', 'قیمت، ادائیگی اور میعاد'),
      f(`${prefix}_balance`, 'balance_amount', 'Remaining Balance Payable (PKR)', 'بقایا قابلِ ادائیگی رقم (روپے)', 'amount', false, 'sec_terms', 'Price, Payment & Timeline', 'قیمت، ادائیگی اور میعاد'),
      f(`${prefix}_pay_mode`, 'payment_mode', 'Payment Method & Reference (Cash / Cheque / Bank)', 'طریقہ ادائیگی و حوالہ (نقد / چیک / بینک)', 'short_text', false, 'sec_terms', 'Price, Payment & Timeline', 'قیمت، ادائیگی اور میعاد'),
      f(`${prefix}_final_date`, 'completion_date', 'Final Completion / Registry / Handover Date', 'آخری تاریخِ تکمیل / رجسٹری / حوالگی', 'date', false, 'sec_terms', 'Price, Payment & Timeline', 'قیمت، ادائیگی اور میعاد')
    );
  } else if (profile === 'rent') {
    fields.push(
      f(`${prefix}_rent_amt`, 'monthly_rent', 'Monthly / Periodic Rent Amount (PKR)', 'ماہانہ / مقررہ کرایہ (روپے)', 'amount', true, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت'),
      f(`${prefix}_sec_dep`, 'security_deposit', 'Refundable Security Deposit (PKR)', 'قابلِ واپسی سکیورٹی / زرِ ضمانت (روپے)', 'amount', false, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت'),
      f(`${prefix}_advance`, 'advance_rent', 'Advance Rent Paid (PKR)', 'پیشگی کرایہ (روپے)', 'amount', false, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت'),
      f(`${prefix}_start_dt`, 'lease_start_date', 'Lease / Tenancy Start Date', 'تاریخِ آغاز کرایہ داری', 'date', true, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت'),
      f(`${prefix}_end_dt`, 'lease_end_date', 'Lease / Tenancy End Date', 'تاریخِ اختتام کرایہ داری', 'date', true, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت'),
      f(`${prefix}_inc_pct`, 'annual_increase_pct', 'Annual Rent Increment (%)', 'سالانہ اضافہ کرایہ (فیصد)', 'short_text', false, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت', { default_value: '10%' }),
      f(`${prefix}_notice_d`, 'notice_period_days', 'Prior Termination Notice Period (Days)', 'پیشگی نوٹس کی مدت (ایام)', 'short_text', false, 'sec_terms', 'Rent, Security & Duration', 'کرایہ، سکیورٹی اور مدت', { default_value: '30 Days' })
    );
  } else if (profile === 'transfer') {
    fields.push(
      f(`${prefix}_sale_price`, 'sale_price', 'Declared Consideration / Assessed Value (PKR)', 'مقررہ مالیت / معاوضہ (روپے)', 'amount', false, 'sec_terms', 'Transfer & Share Particulars', 'تفصیلاتِ منتقلی و حصص'),
      f(`${prefix}_relation`, 'party_relationship', 'Relationship / Legal Capacity of Parties', 'فریقین کا باہمی رشتہ / قانونی حیثیت', 'short_text', false, 'sec_terms', 'Transfer & Share Particulars', 'تفصیلاتِ منتقلی و حصص'),
      f(`${prefix}_share_det`, 'share_details', 'Transferred Share / Portion / Exchange Particulars', 'منتقل شدہ حصہ / تفصیلِ تقسیم یا تبادلہ', 'long_text', false, 'sec_terms', 'Transfer & Share Particulars', 'تفصیلاتِ منتقلی و حصص')
    );
  } else if (profile === 'construction') {
    fields.push(
      f(`${prefix}_sale_price`, 'contract_value', 'Total Contract Value / Rate (PKR)', 'کل مالیتِ معاہدہ / مقررہ ریٹ (روپے)', 'amount', true, 'sec_terms', 'Construction Scope, Rate & Schedule', 'تعمیراتی دائرہ کار، ریٹ اور مدت'),
      f(`${prefix}_covered`, 'covered_area_scope', 'Covered Area / Scope of Work & Specifications', 'تعمیر شدہ رقبہ / کام کی تفصیل و معیار', 'long_text', true, 'sec_terms', 'Construction Scope, Rate & Schedule', 'تعمیراتی دائرہ کار، ریٹ اور مدت'),
      f(`${prefix}_start_dt`, 'project_start_date', 'Work Commencement Date', 'کام شروع کرنے کی تاریخ', 'date', true, 'sec_terms', 'Construction Scope, Rate & Schedule', 'تعمیراتی دائرہ کار، ریٹ اور مدت'),
      f(`${prefix}_end_dt`, 'completion_date', 'Target Completion Date', 'تکمیل کی مقررہ تاریخ', 'date', true, 'sec_terms', 'Construction Scope, Rate & Schedule', 'تعمیراتی دائرہ کار، ریٹ اور مدت'),
      f(`${prefix}_pay_sched`, 'payment_schedule', 'Stage-Wise Payment Schedule', 'مرحلہ وار ادائیگی کا شیڈول', 'long_text', false, 'sec_terms', 'Construction Scope, Rate & Schedule', 'تعمیراتی دائرہ کار، ریٹ اور مدت')
    );
  } else if (profile === 'agricultural') {
    fields.push(
      f(`${prefix}_sale_price`, 'sale_price', 'Total Price / Annual Theka / Lease Amount (PKR)', 'کل قیمت / سالانہ ٹھیکہ / مالی رقم (روپے)', 'amount', false, 'sec_terms', 'Agricultural Terms, Crop & Irrigation', 'زرعی شرائط، فصل اور آبپاشی'),
      f(`${prefix}_crop_share`, 'crop_share_ratio', 'Crop / Expense Sharing Ratio or Seasons', 'فصل و اخراجات کا تناسب / فصلیں (ربیع و خریف)', 'short_text', false, 'sec_terms', 'Agricultural Terms, Crop & Irrigation', 'زرعی شرائط، فصل اور آبپاشی', { default_value: '50% Owner / 50% Cultivator (Rabi & Kharif)' }),
      f(`${prefix}_water_src`, 'irrigation_source', 'Irrigation / Canal Warabandi / Tube Well Particulars', 'ذریعہ آبپاشی / نہری وارہ بندی / ٹیوب ویل تفصیل', 'short_text', false, 'sec_terms', 'Agricultural Terms, Crop & Irrigation', 'زرعی شرائط، فصل اور آبپاشی'),
      f(`${prefix}_start_dt`, 'lease_start_date', 'Term / Season Start Date', 'تاریخِ آغاز مدت / فصل', 'date', false, 'sec_terms', 'Agricultural Terms, Crop & Irrigation', 'زرعی شرائط، فصل اور آبپاشی'),
      f(`${prefix}_end_dt`, 'lease_end_date', 'Term / Season End Date', 'تاریخِ اختتام مدت / فصل', 'date', false, 'sec_terms', 'Agricultural Terms, Crop & Irrigation', 'زرعی شرائط، فصل اور آبپاشی')
    );
  } else if (profile === 'affidavit') {
    fields.push(
      f(`${prefix}_purpose`, 'affidavit_purpose', 'Department / Authority / Purpose of Affidavit', 'متعلقہ محکمہ / ادارہ / مقصدِ حلف نامہ', 'short_text', true, 'sec_terms', 'Declaration & Verification Details', 'تفصیلاتِ بیانِ حلفی'),
      f(`${prefix}_facts`, 'declaration_facts', 'Specific Facts / Document / Heirs Particulars (Optional)', 'خصوصی حقائق / گمشدہ دستاویز یا ورثاء کی تفصیل', 'long_text', false, 'sec_terms', 'Declaration & Verification Details', 'تفصیلاتِ بیانِ حلفی')
    );
  } else if (profile === 'special_finance') {
    fields.push(
      f(`${prefix}_sale_price`, 'principal_amount', 'Principal / Loan / Deposit / Mortgage Amount (PKR)', 'اصل رقم / قرضہ / رہن / زرِ ضمانت (روپے)', 'amount', true, 'sec_terms', 'Financial Security & Settlement Terms', 'مالی ضمانت اور ادائیگی کی شرائط'),
      f(`${prefix}_repay_dt`, 'completion_date', 'Repayment / Redemption / Settlement Due Date', 'واپسی / فکِ رہن / تصفیہ کی مقررہ تاریخ', 'date', false, 'sec_terms', 'Financial Security & Settlement Terms', 'مالی ضمانت اور ادائیگی کی شرائط'),
      f(`${prefix}_special_t`, 'special_terms', 'Special Conditions / Security / Profit / Settlement Details', 'خصوصی شرائط / ضمانت / منافع یا تصفیہ کی تفصیل', 'long_text', false, 'sec_terms', 'Financial Security & Settlement Terms', 'مالی ضمانت اور ادائیگی کی شرائط')
    );
  } else {
    fields.push(
      f(`${prefix}_sale_price`, 'agreed_fee_or_commission', 'Commission / Service Fee / Capital Share (PKR or %)', 'کمیشن / سروس فیس / سرمایہ کاری حصہ', 'short_text', true, 'sec_terms', 'Agency, Management & Partnership Terms', 'ایجنسی، انتظام اور شراکت کی شرائط'),
      f(`${prefix}_start_dt`, 'lease_start_date', 'Effective Start Date', 'تاریخِ نفاذ', 'date', false, 'sec_terms', 'Agency, Management & Partnership Terms', 'ایجنسی، انتظام اور شراکت کی شرائط'),
      f(`${prefix}_end_dt`, 'lease_end_date', 'Term / Validity Expiry Date', 'تاریخِ اختتام مدت', 'date', false, 'sec_terms', 'Agency, Management & Partnership Terms', 'ایجنسی، انتظام اور شراکت کی شرائط'),
      f(`${prefix}_special_t`, 'special_terms', 'Special Duties, Authority & Commercial Terms', 'خصوصی فرائض، اختیارات اور شرائط', 'long_text', false, 'sec_terms', 'Agency, Management & Partnership Terms', 'ایجنسی، انتظام اور شراکت کی شرائط')
    );
  }

  // Extra template-specific custom fields
  if (extraFields.length > 0) {
    fields.push(...extraFields);
  }

  // 6. Witnesses Block (2 Witnesses — Name, Father Name, CNIC, Address)
  fields.push(
    f(`${prefix}_w1_name`, 'witness1_name', 'Witness 1 Full Name', 'گواہ نمبر 1 کا نام', 'name', true, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w1_father`, 'witness1_father', 'Witness 1 Father Name', 'گواہ نمبر 1 ولدیت', 'father_name', false, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w1_cnic`, 'witness1_cnic', 'Witness 1 CNIC Number', 'گواہ نمبر 1 شناختی کارڈ نمبر', 'cnic', true, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w1_addr`, 'witness1_address', 'Witness 1 Address', 'گواہ نمبر 1 پتہ', 'short_text', false, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w2_name`, 'witness2_name', 'Witness 2 Full Name', 'گواہ نمبر 2 کا نام', 'name', true, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w2_father`, 'witness2_father', 'Witness 2 Father Name', 'گواہ نمبر 2 ولدیت', 'father_name', false, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w2_cnic`, 'witness2_cnic', 'Witness 2 CNIC Number', 'گواہ نمبر 2 شناختی کارڈ نمبر', 'cnic', true, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان'),
    f(`${prefix}_w2_addr`, 'witness2_address', 'Witness 2 Address', 'گواہ نمبر 2 پتہ', 'short_text', false, 'sec_witnesses', 'Witnesses Particulars', 'تفصیلاتِ گواہان')
  );

  return fields;
}

function buildUrduDraftBody(spec: PropertyAgreementSpec): string {
  const { roles, profile } = spec;
  const headerLines = [
    `بسم اللہ الرحمن الرحیم`,
    `${spec.titleUr}`,
    `(${spec.title})`,
    `مورخہ: {{execution_date}} | بمقام: {{execution_city}}، {{province_name}} | اسٹامپ/حوالہ نمبر: {{stamp_paper_no}}`,
    `================================================================`,
  ];

  const partyLines = roles.isAffidavit
    ? [
        `حلف دہندہ / بیان کنندہ (${roles.p1Ur}):`,
        `منکہ {{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، رابطہ نمبر {{party1_mobile}}، ساکن {{party1_address}}، بقائمی ہوش و حواس خمسہ، بلا کسی جبر و اکراہ، محض اپنی آزاد مرضی سے درج ذیل بیانِ حلفی تحریر و تصدیق کرتا/کرتی ہوں:`,
        `متعلقہ ادارہ / مقصد: {{affidavit_purpose}}`,
      ]
    : [
        `فریقِ اول (${roles.p1Ur}):`,
        `{{party1_name}} ولد/زوجہ {{party1_father}}، شناختی کارڈ نمبر {{party1_cnic}}، موبائل نمبر {{party1_mobile}}، ساکن {{party1_address}} (جس میں بعد ازاں ان کے قانونی ورثاء، جانشین، نمائندگان اور منتقلی یافتگان شامل تصور ہوں گے)۔`,
        ``,
        `فریقِ دوم (${roles.p2Ur}):`,
        `{{party2_name}} ولد/زوجہ {{party2_father}}، شناختی کارڈ نمبر {{party2_cnic}}، موبائل نمبر {{party2_mobile}}، ساکن {{party2_address}} (جس میں بعد ازاں ان کے قانونی ورثاء، جانشین، نمائندگان اور منتقلی یافتگان شامل تصور ہوں گے)۔`,
      ];

  const propertyScheduleUr = [
    `----------------------------------------------------------------`,
    `جدول و مکمل تفصیلاتِ جائیداد (Schedule of Property):`,
    `• قسمِ جائیداد: {{property_type}}`,
    `• مکمل پتہ / پلاٹ / مکان / دکان: {{property_address}}`,
    `• موضع / دیہہ / سوسائٹی: {{mauza}} | تحصیل: {{tehsil}} | ضلع: {{district}}`,
    `• کھیوٹ نمبر: {{khewat_no}} | کھتونی نمبر: {{khatooni_no}} | خسرہ / پلاٹ نمبر: {{khasra_no}}`,
    `• رجسٹری نمبر: {{registry_no}} | انتقال / الاٹمنٹ نمبر: {{inteqal_no}}`,
    `• کل رقبہ: {{total_area}} {{area_unit}}`,
    `• حدود اربعہ: مشرق: {{boundary_east}} | مغرب: {{boundary_west}} | شمال: {{boundary_north}} | جنوب: {{boundary_south}}`,
    `• حیثیتِ ملکیت: {{ownership_status}} | حیثیتِ قبضہ: {{possession_status}}`,
    `• تخمینہ / مالیتِ جائیداد: مبلغ {{property_value}} روپے`,
  ];

  if (profile === 'sale') {
    propertyScheduleUr.push(
      `• کل زرِ ثمن / قیمتِ فروخت: مبلغ {{sale_price}} روپے | بیعانہ / پیشگی: {{bayana_amount}} روپے | بقایا رقم: {{balance_amount}} روپے`,
      `• طریقہ ادائیگی: {{payment_mode}} | مقررہ آخری تاریخِ تکمیل: {{completion_date}}`
    );
  } else if (profile === 'rent') {
    propertyScheduleUr.push(
      `• مقررہ کرایہ: مبلغ {{monthly_rent}} روپے | زرِ ضمانت / سکیورٹی: {{security_deposit}} روپے | پیشگی کرایہ: {{advance_rent}} روپے`,
      `• مدتِ کرایہ داری: از {{lease_start_date}} تا {{lease_end_date}} | سالانہ اضافہ: {{annual_increase_pct}} | نوٹس مدت: {{notice_period_days}}`
    );
  } else if (profile === 'transfer') {
    propertyScheduleUr.push(
      `• مقررہ مالیت / معاوضہ: {{sale_price}} روپے | باہمی رشتہ / حیثیت: {{party_relationship}}`,
      `• تفصیلِ حصہ / منتقلی: {{share_details}}`
    );
  } else if (profile === 'construction') {
    propertyScheduleUr.push(
      `• کل مالیتِ معاہدہ / ریٹ: مبلغ {{contract_value}} روپے | دائرہ کار و معیار: {{covered_area_scope}}`,
      `• آغازِ کار: {{project_start_date}} | تکمیل کی تاریخ: {{completion_date}} | ادائیگی شیڈول: {{payment_schedule}}`
    );
  } else if (profile === 'agricultural') {
    propertyScheduleUr.push(
      `• مقررہ قیمت / ٹھیکہ / مالی رقم: {{sale_price}} روپے | تناسبِ فصل و اخراجات: {{crop_share_ratio}}`,
      `• ذریعہ آبپاشی / ٹیوب ویل / وارہ بندی: {{irrigation_source}} | مدت: از {{lease_start_date}} تا {{lease_end_date}}`
    );
  } else if (profile === 'affidavit') {
    propertyScheduleUr.push(`• خصوصی حقائق و تفصیل: {{declaration_facts}}`);
  } else if (profile === 'special_finance') {
    propertyScheduleUr.push(
      `• اصل رقم / قرضہ / رہن / ضمانت: مبلغ {{principal_amount}} روپے | تاریخِ واپسی / تصفیہ: {{completion_date}}`,
      `• خصوصی شرائط: {{special_terms}}`
    );
  } else {
    propertyScheduleUr.push(
      `• کمیشن / سروس فیس / شراکت: {{agreed_fee_or_commission}} | مدت: از {{lease_start_date}} تا {{lease_end_date}}`,
      `• خصوصی شرائط و اختیارات: {{special_terms}}`
    );
  }

  const numberedClauses = spec.clausesUr.map((c, idx) => `${idx + 1}. ${c}`);

  const closingLine =
    spec.closingUr ||
    (roles.isAffidavit
      ? `تصدیق (Verification): منکہ حلف دہندہ بالا تصدیق کرتا/کرتی ہوں کہ اس بیانِ حلفی کے تمام مندرجات میرے علم و یقین کے مطابق بالکل درست اور سچ ہیں اور اس میں کوئی امر مخفی نہیں رکھا گیا۔ مورخہ {{execution_date}} کو بمقام {{execution_city}} دستخط و نشانِ انگوٹھا ثبت کیے گئے۔`
      : `لہٰذا یہ دستاویز بقائمی ہوش و حواس، روبرو گواہانِ ذیل، پڑھ اور سمجھ کر بطورِ سندِ قانونی تحریر و تکمیل کر دی گئی تاکہ سند رہے اور بوقتِ ضرورت کام آئے۔ مورخہ: {{execution_date}}، بمقام: {{execution_city}}۔`);

  const signatureLines = roles.isAffidavit
    ? [
        `----------------------------------------------------------------`,
        `دستخط و نشانِ انگوٹھا حلف دہندہ (${roles.p1Ur}): ___________________________`,
        `نام: {{party1_name}} | شناختی کارڈ: {{party1_cnic}} | تاریخ: {{execution_date}}`,
      ]
    : [
        `----------------------------------------------------------------`,
        `فریقِ اول (${roles.p1Ur}): _______________________   فریقِ دوم (${roles.p2Ur}): _______________________`,
        `نام: {{party1_name}} | CNIC: {{party1_cnic}}     نام: {{party2_name}} | CNIC: {{party2_cnic}}`,
      ];

  const witnessLines = [
    ``,
    `گواہان (Witnesses):`,
    `گواہ نمبر 1: نام {{witness1_name}} ولد {{witness1_father}} | شناختی کارڈ: {{witness1_cnic}} | پتہ: {{witness1_address}} | دستخط: ______________`,
    `گواہ نمبر 2: نام {{witness2_name}} ولد {{witness2_father}} | شناختی کارڈ: {{witness2_cnic}} | پتہ: {{witness2_address}} | دستخط: ______________`,
    `================================================================`,
    `صوبائی ترمیم و قانونی ڈسکلیمر (Legal Disclaimer):`,
    `• یہ مسودہ پاکستان کے متعلقہ صوبائی و مقامی قوانین (پنجاب، سندھ، خیبر پختونخوا، بلوچستان، اسلام آباد، آزاد کشمیر اور گلگت بلتستان) کے مطابق قابلِ ترمیم ہے۔`,
    `• تنبیہ: یہ معیاری مسودہ صرف سہولتِ تحریر کے لیے ہے۔ یہ حتمی قانونی رائے (Final Legal Opinion) نہیں ہے اور نہ ہی کسی رجسٹری، انتقال یا سرکاری تصدیق کی ضمانت دیتا ہے۔ دستخط و رجسٹریشن سے قبل مستند وکیل یا متعلقہ محکمہ سے تصدیق کروا لیں۔`,
  ];

  return [
    ...headerLines,
    ``,
    ...partyLines,
    ``,
    `تمہید (Preamble):`,
    spec.preambleUr,
    ``,
    ...propertyScheduleUr,
    `----------------------------------------------------------------`,
    `شرائط و ضوابط (Terms, Conditions & Covenants):`,
    ...numberedClauses,
    ``,
    closingLine,
    ``,
    ...signatureLines,
    ...witnessLines,
  ].join('\n');
}

function buildEnglishDraftBody(spec: PropertyAgreementSpec): string {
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
        `I, {{party1_name}}, son/daughter/wife of {{party1_father}}, holding CNIC No. {{party1_cnic}}, Contact: {{party1_mobile}}, resident of {{party1_address}}, being of sound mind and free will, do hereby solemnly affirm and declare on oath as under:`,
        `Concerned Authority / Purpose: {{affidavit_purpose}}`,
      ]
    : [
        `THIS ${spec.title.toUpperCase()} is made and executed at {{execution_city}}, {{province_name}} on this {{execution_date}}, BY AND BETWEEN:`,
        ``,
        `FIRST PARTY (${roles.p1En.toUpperCase()}):`,
        `{{party1_name}}, S/o, D/o, W/o {{party1_father}}, CNIC No. {{party1_cnic}}, Mobile: {{party1_mobile}}, residing at {{party1_address}} (hereinafter referred to as the "First Party / ${roles.p1En}", which expression shall include his/her legal heirs, successors, executors, administrators, and assigns).`,
        ``,
        `AND`,
        ``,
        `SECOND PARTY (${roles.p2En?.toUpperCase()}):`,
        `{{party2_name}}, S/o, D/o, W/o {{party2_father}}, CNIC No. {{party2_cnic}}, Mobile: {{party2_mobile}}, residing at {{party2_address}} (hereinafter referred to as the "Second Party / ${roles.p2En}", which expression shall include his/her legal heirs, successors, executors, administrators, and assigns).`,
      ];

  const propertyScheduleEn = [
    `----------------------------------------------------------------`,
    `SCHEDULE OF PROPERTY (COMPLETE PARTICULARS):`,
    `- Property Type / Category: {{property_type}}`,
    `- Complete Property Address / Plot / House / Shop No.: {{property_address}}`,
    `- Mauza / Deh / Revenue Estate / Society: {{mauza}} | Tehsil: {{tehsil}} | District: {{district}}`,
    `- Khewat No.: {{khewat_no}} | Khatooni No.: {{khatooni_no}} | Khasra / Survey / Plot No.: {{khasra_no}}`,
    `- Registry No.: {{registry_no}} | Inteqal / Mutation / Allotment No.: {{inteqal_no}}`,
    `- Total Area: {{total_area}} {{area_unit}}`,
    `- Four Boundaries: East: {{boundary_east}} | West: {{boundary_west}} | North: {{boundary_north}} | South: {{boundary_south}}`,
    `- Ownership / Title Status: {{ownership_status}} | Possession Status: {{possession_status}}`,
    `- Assessed Property Value: PKR {{property_value}}`,
  ];

  if (profile === 'sale') {
    propertyScheduleEn.push(
      `- Total Sale Consideration: PKR {{sale_price}} | Bayana / Advance Paid: PKR {{bayana_amount}} | Balance Payable: PKR {{balance_amount}}`,
      `- Payment Mode & Ref: {{payment_mode}} | Completion / Registry Deadline: {{completion_date}}`
    );
  } else if (profile === 'rent') {
    propertyScheduleEn.push(
      `- Monthly / Periodic Rent: PKR {{monthly_rent}} | Refundable Security Deposit: PKR {{security_deposit}} | Advance Rent: PKR {{advance_rent}}`,
      `- Tenancy Period: From {{lease_start_date}} to {{lease_end_date}} | Annual Increment: {{annual_increase_pct}} | Notice Period: {{notice_period_days}}`
    );
  } else if (profile === 'transfer') {
    propertyScheduleEn.push(
      `- Declared Consideration / Value: PKR {{sale_price}} | Relationship / Capacity: {{party_relationship}}`,
      `- Transferred Share / Transfer Particulars: {{share_details}}`
    );
  } else if (profile === 'construction') {
    propertyScheduleEn.push(
      `- Contract Value / Agreed Rate: PKR {{contract_value}} | Scope & Covered Area: {{covered_area_scope}}`,
      `- Commencement Date: {{project_start_date}} | Target Completion: {{completion_date}} | Payment Schedule: {{payment_schedule}}`
    );
  } else if (profile === 'agricultural') {
    propertyScheduleEn.push(
      `- Agreed Sale Price / Theka / Lease Amount: PKR {{sale_price}} | Crop / Cost Sharing Ratio: {{crop_share_ratio}}`,
      `- Irrigation / Canal Warabandi / Tube Well: {{irrigation_source}} | Term: From {{lease_start_date}} to {{lease_end_date}}`
    );
  } else if (profile === 'affidavit') {
    propertyScheduleEn.push(`- Additional Specific Facts / Particulars: {{declaration_facts}}`);
  } else if (profile === 'special_finance') {
    propertyScheduleEn.push(
      `- Principal / Loan / Mortgage / Security Amount: PKR {{principal_amount}} | Due / Settlement Date: {{completion_date}}`,
      `- Special Terms & Covenants: {{special_terms}}`
    );
  } else {
    propertyScheduleEn.push(
      `- Agreed Fee / Commission / Share: {{agreed_fee_or_commission}} | Term: From {{lease_start_date}} to {{lease_end_date}}`,
      `- Special Authority & Covenants: {{special_terms}}`
    );
  }

  const numberedClauses = spec.clausesEn.map((c, idx) => `${idx + 1}. ${c}`);

  const closingLine =
    spec.closingEn ||
    (roles.isAffidavit
      ? `VERIFICATION: Verified on oath at {{execution_city}} on this {{execution_date}} that the contents of the above Affidavit are true and correct to the best of my knowledge and belief and that nothing material has been concealed therefrom.`
      : `IN WITNESS WHEREOF, both parties have read, understood, and voluntarily signed and thumb-impressed this instrument at {{execution_city}}, {{province_name}} on {{execution_date}} in the presence of the attesting witnesses named below.`);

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
    `1. Witness Name: {{witness1_name}} S/o {{witness1_father}} | CNIC: {{witness1_cnic}} | Address: {{witness1_address}} | Signature: ______________`,
    `2. Witness Name: {{witness2_name}} S/o {{witness2_father}} | CNIC: {{witness2_cnic}} | Address: {{witness2_address}} | Signature: ______________`,
    `================================================================`,
    `PROVINCIAL CUSTOMIZATION NOTE & LEGAL DISCLAIMER:`,
    `- This draft is fully editable to comply with applicable provincial and federal laws of Pakistan (Punjab, Sindh, KP, Balochistan, ICT, AJK, and GB), local Stamp Act, and Registration Act requirements.`,
    `- DISCLAIMER: This document is a standard legal drafting template prepared for convenience only. It does NOT constitute final legal opinion or counsel and does NOT guarantee registration, mutation (Inteqal), or departmental approval. Parties should verify title records and consult a licensed Advocate or Revenue Official before execution.`,
  ];

  return [
    ...headerLines,
    ``,
    ...partyLines,
    ``,
    `PREAMBLE / RECITALS:`,
    spec.preambleEn,
    ``,
    ...propertyScheduleEn,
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

export function compilePropertyAgreementTemplate(spec: PropertyAgreementSpec): LegalFormTemplate {
  const bodyUr = buildUrduDraftBody(spec);
  const bodyEn = buildEnglishDraftBody(spec);
  const fields = buildPropertyModuleFields(spec.id, spec.profile, spec.roles, spec.extraFields);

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
    category_id: 'cat-property',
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
    is_property_module: true,
    property_category_ids: spec.propertyCategories,
    property_group: spec.group,
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
  };
}
