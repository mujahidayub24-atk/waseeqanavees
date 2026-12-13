import type {
  FormField,
  FormFieldType,
  LegalFormTemplate,
  LocalGovtDocCategoryId,
  LocalGovtGroupCode,
} from '../types';

export type LocalGovtFormProfile =
  | 'lg_admin'
  | 'lg_building'
  | 'lg_sanitation'
  | 'lg_encroachment'
  | 'lg_trade'
  | 'lg_civil'
  | 'lg_tax_challan'
  | 'lg_appeal_legal';

export type LocalGovtAuthorityScope =
  | 'municipal_general'
  | 'building_control'
  | 'cantonment_only'
  | 'development_authority_only'
  | 'sanitation_civic'
  | 'enforcement_encroachment'
  | 'trade_market'
  | 'civil_registration_uc'
  | 'municipal_tax_fee'
  | 'district_admin_ac_dc';

export interface LocalGovtTemplateSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: LocalGovtGroupCode;
  categoryIds: LocalGovtDocCategoryId[];
  profile: LocalGovtFormProfile;
  authorityScope: LocalGovtAuthorityScope;
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  defaultOfficerEn: string;
  defaultOfficerUr: string;
  defaultSubjectEn: string;
  defaultSubjectUr: string;
  bodyEn: string;
  bodyUr: string;
  prayerEn: string[];
  prayerUr: string[];
  includeNoticeFields?: boolean;
  includeChallanFields?: boolean;
  includePropertyFields?: boolean;
  includeBuildingPlanFields?: boolean;
  isAffidavitOrUndertaking?: boolean;
  isCivilRegistration?: boolean;
  provinceNoteEn?: string;
  provinceNoteUr?: string;
  defaultSupportingDocs?: string;
  normalFeePkr?: number;
}

const PROVINCE_OPTIONS: string[] = [
  'Punjab (پنجاب)',
  'Sindh (سندھ)',
  'Khyber Pakhtunkhwa (خیبر پختونخوا)',
  'Balochistan (بلوچستان)',
  'Islamabad Capital Territory — ICT (اسلام آباد)',
];

const AUTHORITY_POOLS: Record<LocalGovtAuthorityScope, string[]> = {
  municipal_general: [
    'Metropolitan Corporation (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation (میونسپل کارپوریشن)',
    'Municipal Committee (میونسپل کمیٹی)',
    'Town Committee (ٹاؤن کمیٹی)',
    'Tehsil Council (تحصیل کونسل)',
    'District Council (ضلع کونسل)',
    'Union Council (یونین کونسل)',
    'Cantonment Board (کنٹونمنٹ بورڈ)',
    'Local Government & Community Development Department (محکمہ لوکل گورنمنٹ)',
    'Other Authorized Local Authority (دیگر مجاز مقامی ادارہ)',
  ],
  building_control: [
    'Metropolitan Corporation — Building Control / MO Planning (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation — Building Control Wing (میونسپل کارپوریشن)',
    'Municipal Committee — MO Planning (میونسپل کمیٹی)',
    'Town Committee — Planning Branch (ٹاؤن کمیٹی)',
    'Tehsil Council — Town Planning Wing (تحصیل کونسل)',
    'District Council — Planning Wing (ضلع کونسل)',
    'Development Authority — LDA / SBCA / CDA / PDA / QDA / RDA / FDA (ڈویلپمنٹ اتھارٹی)',
    'Cantonment Board — Building Control Branch (کنٹونمنٹ بورڈ)',
  ],
  cantonment_only: [
    'Cantonment Board — Cantonment Executive Officer / Building Control (کنٹونمنٹ بورڈ)',
  ],
  development_authority_only: [
    'Lahore Development Authority — LDA (لاہور ڈویلپمنٹ اتھارٹی)',
    'Sindh Building Control Authority — SBCA (سندھ بلڈنگ کنٹرول اتھارٹی)',
    'Capital Development Authority — CDA Islamabad (کیپیٹل ڈویلپمنٹ اتھارٹی)',
    'Peshawar Development Authority — PDA (پشاور ڈویلپمنٹ اتھارٹی)',
    'Quetta Development Authority — QDA (کوئٹہ ڈویلپمنٹ اتھارٹی)',
    'Rawalpindi / Faisalabad / Multan / Gujranwala / Bahawalpur Development Authority (RDA/FDA/MDA/GDA/BDA)',
    'Other Statutory Development Authority (دیگر قانونی ڈویلپمنٹ اتھارٹی)',
  ],
  sanitation_civic: [
    'Metropolitan Corporation — Sanitation / Infrastructure Wing (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation — Municipal Officer Infrastructure (میونسپل کارپوریشن)',
    'Municipal Committee — Sanitation & Public Works (میونسپل کمیٹی)',
    'Town Committee (ٹاؤن کمیٹی)',
    'Tehsil Council (تحصیل کونسل)',
    'District Council (ضلع کونسل)',
    'Union Council (یونین کونسل)',
    'Cantonment Board — Sanitation & Engineering Branch (کنٹونمنٹ بورڈ)',
    'Water & Sanitation Agency / Solid Waste Management Company — WASA / SWMC (واسا / ویسٹ مینجمنٹ)',
  ],
  enforcement_encroachment: [
    'Metropolitan Corporation — Anti-Encroachment / Regulation Wing (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation — MO Regulation / Enforcement (میونسپل کارپوریشن)',
    'Municipal Committee — Anti-Encroachment Cell (میونسپل کمیٹی)',
    'Town Committee (ٹاؤن کمیٹی)',
    'Tehsil Council (تحصیل کونسل)',
    'District Council (ضلع کونسل)',
    'Cantonment Board — Enforcement Branch (کنٹونمنٹ بورڈ)',
    'Development Authority — Estate & Enforcement Wing (ڈویلپمنٹ اتھارٹی)',
  ],
  trade_market: [
    'Metropolitan Corporation — Regulation / Licensing Wing (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation — MO Regulation (میونسپل کارپوریشن)',
    'Municipal Committee — Licensing & Market Branch (میونسپل کمیٹی)',
    'Town Committee (ٹاؤن کمیٹی)',
    'Tehsil Council (تحصیل کونسل)',
    'District Council (ضلع کونسل)',
    'Cantonment Board — Trade & Licensing Branch (کنٹونمنٹ بورڈ)',
  ],
  civil_registration_uc: [
    'Union Council — Secretary / Chairman CRMS (یونین کونسل — سول رجسٹریشن)',
    'Cantonment Board — Civil Registration Branch (کنٹونمنٹ بورڈ — سول رجسٹریشن)',
    'Metropolitan Corporation Islamabad / ICT Union Council CRMS (اسلام آباد یونین کونسل / MCI)',
    'Town / Tehsil Council — Authorized CRMS Registration Desk (تحصیل / ٹاؤن کونسل سول رجسٹریشن)',
  ],
  municipal_tax_fee: [
    'Metropolitan Corporation — Taxation & Finance Wing (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation — MO Finance (میونسپل کارپوریشن)',
    'Municipal Committee — Taxation & Revenue Branch (میونسپل کمیٹی)',
    'Town Committee (ٹاؤن کمیٹی)',
    'Tehsil Council — Finance Wing (تحصیل کونسل)',
    'District Council — Finance Wing (ضلع کونسل)',
    'Cantonment Board — Taxation Branch (کنٹونمنٹ بورڈ)',
  ],
  district_admin_ac_dc: [
    'Assistant Commissioner / Administrator Local Government (اسسٹنٹ کمشنر / ایڈمنسٹریٹر)',
    'Deputy Commissioner (ڈپٹی کمشنر)',
    'Director / Deputy Director Local Government & Community Development (ڈائریکٹر لوکل گورنمنٹ)',
    'Metropolitan Corporation — Chief Officer / Appellate Desk (میٹروپولیٹن کارپوریشن)',
    'Municipal Corporation — Chief Officer (میونسپل کارپوریشن)',
    'Municipal Committee — Chief Officer / Municipal Officer (میونسپل کمیٹی)',
    'Cantonment Board — Cantonment Executive Officer / Appellate Authority (کنٹونمنٹ بورڈ)',
  ],
};

const PROPERTY_TYPES: string[] = [
  'Residential House / Plot (رہائشی مکان / پلاٹ)',
  'Commercial Shop / Plaza (کمرشل دکان / پلازہ)',
  'Mixed-Use Residential + Commercial (مخلوط رہائشی و کمرشل)',
  'Industrial / Warehouse / Godown (صنعتی / گودام)',
  'Municipal Market Shop / Stall (میونسپل مارکیٹ دکان / اسٹال)',
  'Public Street / Common Passage / Amenity (عوامی گلی / راستہ)',
];

const CONSTRUCTION_STATUS_OPTIONS: string[] = [
  'Proposed New Construction (تجویز کردہ نئی تعمیر)',
  'Under Construction — Structure Stage (زیرِ تعمیر)',
  'Completed Building (مکمل شدہ عمارت)',
  'Existing Building — Alteration / Renovation (موجودہ عمارت میں ترمیم / مرمت)',
  'Existing Building — Regularization Request (موجودہ عمارت کی ریگولرائزیشن)',
  'Dilapidated / Proposed Demolition (خستہ حال / انہدام)',
];

function f(
  id: string,
  placeholder_key: string,
  label: string,
  label_ur: string,
  field_type: FormFieldType,
  required: boolean,
  section_id: string,
  section_title: string,
  section_title_ur: string,
  extra?: Partial<FormField>
): FormField {
  return {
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
  };
}

export function buildLocalGovtFieldsForSpec(spec: LocalGovtTemplateSpec): FormField[] {
  const prefix = spec.id.replace(/[^a-z0-9]/gi, '_');
  const fields: FormField[] = [];
  const authorityOptions = AUTHORITY_POOLS[spec.authorityScope];

  // 1. Jurisdiction, Relevant Local Government Authority & Officer
  fields.push(
    f(`${prefix}_prov`, 'province', 'Province / Territory', 'صوبہ / علاقہ', 'dropdown', true, 'sec_authority', 'Jurisdiction & Competent Authority', 'صوبہ اور مجاز مقامی ادارہ', {
      options: PROVINCE_OPTIONS,
      default_value: PROVINCE_OPTIONS[0],
    }),
    f(`${prefix}_auth`, 'relevant_municipal_authority', 'Relevant Municipal / Local Government Authority', 'متعلقہ مجاز بلدیاتی / مقامی ادارہ', 'dropdown', true, 'sec_authority', 'Jurisdiction & Competent Authority', 'صوبہ اور مجاز مقامی ادارہ', {
      options: authorityOptions,
      default_value: authorityOptions[0],
    }),
    f(`${prefix}_officer`, 'officer_designation', 'Addressed Officer / Authority Office Name', 'متعلقہ افسر / دفتر کا نام', 'short_text', true, 'sec_authority', 'Jurisdiction & Competent Authority', 'صوبہ اور مجاز مقامی ادارہ', {
      default_value: spec.defaultOfficerEn,
    }),
    f(`${prefix}_app_date`, 'application_date', 'Application Date', 'تاریخِ درخواست', 'date', true, 'sec_authority', 'Jurisdiction & Competent Authority', 'صوبہ اور مجاز مقامی ادارہ')
  );

  // 2. Applicant Core Identity (always relevant)
  fields.push(
    f(`${prefix}_name`, 'applicant_name', 'Applicant Full Name', 'درخواست گزار کا پورا نام', 'name', true, 'sec_applicant', 'Applicant Particulars', 'درخواست گزار کے کوائف'),
    f(`${prefix}_father`, 'father_husband_name', 'Father / Husband Name', 'والد / شوہر کا نام', 'father_name', true, 'sec_applicant', 'Applicant Particulars', 'درخواست گزار کے کوائف'),
    f(`${prefix}_cnic`, 'cnic_number', 'CNIC Number', 'قومی شناختی کارڈ نمبر (CNIC)', 'cnic', true, 'sec_applicant', 'Applicant Particulars', 'درخواست گزار کے کوائف'),
    f(`${prefix}_mobile`, 'mobile_number', 'Mobile Number', 'موبائل نمبر', 'mobile', true, 'sec_applicant', 'Applicant Particulars', 'درخواست گزار کے کوائف'),
    f(`${prefix}_email`, 'email', 'Email Address (Optional)', 'ای میل ایڈریس (اختیاری)', 'short_text', false, 'sec_applicant', 'Applicant Particulars', 'درخواست گزار کے کوائف', {
      placeholder: 'name@example.com',
    }),
    f(`${prefix}_res_addr`, 'residential_address', 'Residential Address', 'رہائشی پتہ', 'address', true, 'sec_applicant', 'Applicant Particulars', 'درخواست گزار کے کوائف')
  );

  // 3. Locality & Territorial Division (Ward, Mohalla, UC, Tehsil, District)
  fields.push(
    f(`${prefix}_ward`, 'ward_number', 'Ward / Circle Number', 'وارڈ / سرکل نمبر', 'short_text', false, 'sec_locality', 'Locality & Municipal Jurisdiction', 'محلہ، یونین کونسل، تحصیل اور ضلع'),
    f(`${prefix}_mohalla`, 'mohalla_village', 'Mohalla / Street / Village', 'محلہ / گلی / موضع', 'short_text', true, 'sec_locality', 'Locality & Municipal Jurisdiction', 'محلہ، یونین کونسل، تحصیل اور ضلع'),
    f(`${prefix}_uc`, 'union_council', 'Union Council (UC Name & No.)', 'یونین کونسل (نام و نمبر)', 'short_text', spec.profile === 'lg_civil' || spec.profile === 'lg_sanitation', 'sec_locality', 'Locality & Municipal Jurisdiction', 'محلہ، یونین کونسل، تحصیل اور ضلع'),
    f(`${prefix}_tehsil`, 'tehsil', 'Tehsil / Town', 'تحصیل / ٹاؤن', 'short_text', true, 'sec_locality', 'Locality & Municipal Jurisdiction', 'محلہ، یونین کونسل، تحصیل اور ضلع'),
    f(`${prefix}_district`, 'district', 'District', 'ضلع', 'short_text', true, 'sec_locality', 'Locality & Municipal Jurisdiction', 'محلہ، یونین کونسل، تحصیل اور ضلع')
  );

  // 4. Property / Site / Shop Details (ONLY for property, building, trade, encroachment, tax, or explicitly enabled templates)
  const needsProperty =
    spec.includePropertyFields === true ||
    spec.profile === 'lg_building' ||
    spec.profile === 'lg_trade' ||
    spec.profile === 'lg_tax_challan' ||
    spec.profile === 'lg_encroachment';

  if (needsProperty) {
    fields.push(
      f(`${prefix}_prop_addr`, 'property_address', 'Property / Site / Shop Address', 'جائیداد / دکان / موقع کا پتہ', 'address', true, 'sec_property', 'Property / Site Particulars', 'جائیداد / دکان / موقع کی تفصیلات'),
      f(`${prefix}_plot_no`, 'plot_house_shop_number', 'Plot / House / Shop / Stall Number', 'پلاٹ / مکان / دکان / اسٹال نمبر', 'short_text', spec.profile !== 'lg_encroachment', 'sec_property', 'Property / Site Particulars', 'جائیداد / دکان / موقع کی تفصیلات'),
      f(`${prefix}_prop_type`, 'property_type', 'Property / Premises Type', 'جائیداد / احاطے کی نوعیت', 'dropdown', false, 'sec_property', 'Property / Site Particulars', 'جائیداد / دکان / موقع کی تفصیلات', {
        options: PROPERTY_TYPES,
        default_value: spec.profile === 'lg_trade' ? PROPERTY_TYPES[1] : PROPERTY_TYPES[0],
      })
    );
    if (spec.profile === 'lg_building' || spec.profile === 'lg_trade' || spec.includePropertyFields) {
      fields.push(
        f(`${prefix}_ownership`, 'property_ownership_details', 'Property Ownership / Allotment / Tenancy Details', 'ملکیت / الاٹمنٹ / کرایہ داری کی تفصیل (رجسٹری، فرد، الاٹمنٹ نمبر)', 'short_text', spec.profile === 'lg_building', 'sec_property', 'Property / Site Particulars', 'جائیداد / دکان / موقع کی تفصیلات', {
          placeholder: 'e.g. Sale Deed No., Fard Malkiyat, Allotment Letter or Rent Agreement',
        })
      );
    }
  }

  // 5. Building Plan & Construction Fields (STRICTLY for Group B building templates)
  if (spec.profile === 'lg_building' || spec.includeBuildingPlanFields) {
    fields.push(
      f(`${prefix}_plan_details`, 'building_plan_details', 'Building Plan / Covered Area / Storeys Details', 'بلڈنگ پلان / نقشہ، رقبہ اور منزلوں کی تفصیل', 'long_text', true, 'sec_building', 'Building Plan & Construction Details', 'بلڈنگ پلان اور تعمیراتی کوائف', {
        placeholder: 'e.g. Plot Size 5 Marla, Ground + First Floor, Approved/Submitted Architect Plan Ref No.',
      }),
      f(`${prefix}_const_status`, 'construction_status', 'Current Construction Status', 'موجودہ تعمیراتی حیثیت', 'dropdown', true, 'sec_building', 'Building Plan & Construction Details', 'بلڈنگ پلان اور تعمیراتی کوائف', {
        options: CONSTRUCTION_STATUS_OPTIONS,
        default_value: CONSTRUCTION_STATUS_OPTIONS[0],
      })
    );
  }

  // 6. Notice / Order Fields (ONLY for replies, appeals, cancellations, violations)
  if (spec.includeNoticeFields || spec.profile === 'lg_appeal_legal') {
    fields.push(
      f(`${prefix}_notice_no`, 'notice_number', 'Notice / Order / Reference Number', 'نوٹس / حکم / حوالہ نمبر', 'short_text', !!spec.includeNoticeFields, 'sec_notice', 'Notice / Order Reference', 'نوٹس / حکم کا حوالہ'),
      f(`${prefix}_notice_date`, 'notice_date', 'Notice / Order Date', 'نوٹس / حکم کی تاریخ', 'date', !!spec.includeNoticeFields, 'sec_notice', 'Notice / Order Reference', 'نوٹس / حکم کا حوالہ')
    );
  }

  // 7. Challan & Fee Fields (ONLY for taxes, fees, fines, refunds, paid permits)
  if (spec.includeChallanFields || spec.profile === 'lg_tax_challan') {
    fields.push(
      f(`${prefix}_challan_no`, 'challan_number', 'Challan / Receipt / Demand Bill Number', 'چالان / رسید / ڈیمانڈ بل نمبر', 'short_text', spec.profile === 'lg_tax_challan', 'sec_challan', 'Challan & Municipal Fee Details', 'چالان اور میونسپل فیس کی تفصیلات'),
      f(`${prefix}_amount_fee`, 'amount_fee', 'Amount / Fee / Fine (PKR)', 'رقم / فیس / جرمانہ (روپے)', 'amount', spec.profile === 'lg_tax_challan', 'sec_challan', 'Challan & Municipal Fee Details', 'چالان اور میونسپل فیس کی تفصیلات')
    );
  }

  // 8. Subject, Core Facts & Supporting Documents (always relevant)
  fields.push(
    f(`${prefix}_subject`, 'application_subject', 'Application Subject', 'موضوع (Subject)', 'short_text', true, 'sec_details', 'Application Details & Attachments', 'درخواست کی تفصیلات اور منسلک دستاویزات', {
      default_value: spec.defaultSubjectEn,
    }),
    f(`${prefix}_facts`, 'case_specific_details', spec.isCivilRegistration ? 'Person / Event Particulars (Name, Date of Birth/Death/Marriage, Record No. & Details)' : 'Specific Facts, Grounds & Site/Record Details', spec.isCivilRegistration ? 'متعلقہ فرد / واقعہ کے کوائف (نام، تاریخِ پیدائش/وفات/نکاح، اندراج نمبر اور تفصیل)' : 'مخصوص حقائق، وجوہات اور موقع / ریکارڈ کی تفصیلات', 'long_text', true, 'sec_details', 'Application Details & Attachments', 'درخواست کی تفصیلات اور منسلک دستاویزات', {
      placeholder: spec.isCivilRegistration
        ? 'Enter full name of child/deceased/spouses, date & place of event, hospital/Nikah registrar slip details, or exact clerical correction needed...'
        : 'Enter specific dates, site details, previous correspondence, or grounds supporting your request...',
    }),
    f(`${prefix}_docs`, 'supporting_documents', 'Supporting Documents Attached', 'منسلک ثبوتی دستاویزات', 'long_text', false, 'sec_details', 'Application Details & Attachments', 'درخواست کی تفصیلات اور منسلک دستاویزات', {
      default_value:
        spec.defaultSupportingDocs ||
        'Copy of CNIC, Proof of Residence / Property Record, Relevant Notice / Challan / Supporting Photos (if applicable).',
    })
  );

  return fields;
}

function buildContextLinesUr(spec: LocalGovtTemplateSpec): string {
  const lines: string[] = [];
  lines.push('• صوبہ و مجاز ادارہ: {{province}} — {{relevant_municipal_authority}}');
  lines.push('• علاقہ / دائرہ اختیار: وارڈ {{ward_number}}، محلہ/موضع {{mohalla_village}}، یونین کونسل {{union_council}}، تحصیل {{tehsil}}، ضلع {{district}}');

  if (
    spec.includePropertyFields ||
    spec.profile === 'lg_building' ||
    spec.profile === 'lg_trade' ||
    spec.profile === 'lg_tax_challan' ||
    spec.profile === 'lg_encroachment'
  ) {
    lines.push('• جائیداد / دکان / موقع: {{property_address}} | پلاٹ / مکان / دکان نمبر: {{plot_house_shop_number}} ({{property_type}})');
    if (spec.profile === 'lg_building' || spec.profile === 'lg_trade' || spec.includePropertyFields) {
      lines.push('• ملکیت / الاٹمنٹ تفصیل: {{property_ownership_details}}');
    }
  }
  if (spec.profile === 'lg_building' || spec.includeBuildingPlanFields) {
    lines.push('• بلڈنگ پلان / تعمیراتی کوائف: {{building_plan_details}} | تعمیراتی حیثیت: {{construction_status}}');
  }
  if (spec.includeNoticeFields || spec.profile === 'lg_appeal_legal') {
    lines.push('• حوالہ نوٹس / حکم نمبر: {{notice_number}} مؤرخہ {{notice_date}}');
  }
  if (spec.includeChallanFields || spec.profile === 'lg_tax_challan') {
    lines.push('• چالان / رسید نمبر: {{challan_number}} | رقم / فیس: PKR {{amount_fee}}');
  }
  return lines.join('\n');
}

function buildContextLinesEn(spec: LocalGovtTemplateSpec): string {
  const lines: string[] = [];
  lines.push('- Province & Competent Authority: {{province}} — {{relevant_municipal_authority}}');
  lines.push('- Territorial Locality: Ward {{ward_number}}, Mohalla/Village {{mohalla_village}}, Union Council {{union_council}}, Tehsil {{tehsil}}, District {{district}}');

  if (
    spec.includePropertyFields ||
    spec.profile === 'lg_building' ||
    spec.profile === 'lg_trade' ||
    spec.profile === 'lg_tax_challan' ||
    spec.profile === 'lg_encroachment'
  ) {
    lines.push('- Property / Premises / Site: {{property_address}} | Plot/House/Shop No.: {{plot_house_shop_number}} ({{property_type}})');
    if (spec.profile === 'lg_building' || spec.profile === 'lg_trade' || spec.includePropertyFields) {
      lines.push('- Ownership / Allotment Basis: {{property_ownership_details}}');
    }
  }
  if (spec.profile === 'lg_building' || spec.includeBuildingPlanFields) {
    lines.push('- Building Plan & Construction Details: {{building_plan_details}} | Status: {{construction_status}}');
  }
  if (spec.includeNoticeFields || spec.profile === 'lg_appeal_legal') {
    lines.push('- Notice / Order Reference: No. {{notice_number}} dated {{notice_date}}');
  }
  if (spec.includeChallanFields || spec.profile === 'lg_tax_challan') {
    lines.push('- Challan / Receipt Reference: No. {{challan_number}} | Amount / Fee: PKR {{amount_fee}}');
  }
  return lines.join('\n');
}

function buildUrduDraft(spec: LocalGovtTemplateSpec): string {
  const ctxUr = buildContextLinesUr(spec);
  const prayers = spec.prayerUr.map((p, idx) => `${idx + 1}. ${p}`).join('\n');
  const civilDisclaimerUr = spec.isCivilRegistration
    ? '\nقانونی وضاحت (یونین کونسل بمقابلہ نادرا): یونین کونسل / کنٹونمنٹ بورڈ سول رجسٹریشن (CRMS) کے تحت پیدائش، وفات، نکاح و طلاق کا مقامی اندراج اور سرٹیفکیٹ جاری کرنے کا مجاز ہے، جبکہ قومی شناختی کارڈ (CNIC)، ب فارم (CRC)، FRC اور NICOP کا اجراء خالصتاً نادرا (NADRA) کے دائرہ اختیار میں آتا ہے۔'
    : '';
  const provNoteUr = spec.provinceNoteUr ? `\nصوبائی / ادارہ جاتی نوٹ: ${spec.provinceNoteUr}` : '';

  if (spec.isAffidavitOrUndertaking) {
    return `بسم اللہ الرحمن الرحیم
${spec.titleUr}
(برائے پیشی: {{relevant_municipal_authority}} — {{province}})

منکہ {{applicant_name}} ولد / زوجہ {{father_husband_name}}، شناختی کارڈ نمبر {{cnic_number}}، ساکن {{residential_address}}، موبائل نمبر {{mobile_number}}، بقائمی ہوش و حواس خمسہ، بلا کسی جبر و اکراہ، بذریعہ ہذا حلفاً / تحریری طور پر اقرار و بیان کرتا / کرتی ہوں کہ:

موضوع: ${spec.defaultSubjectUr} ({{application_subject}})

بنیادی کوائف و دائرہ اختیار:
${ctxUr}

تفصیلی بیان و اقرار:
${spec.bodyUr}

مخصوص کوائف / حقائق:
{{case_specific_details}}

اقرار و ذمہ داری:
${prayers}

منسلک دستاویزات:
{{supporting_documents}}

تصدیق: مندرجاتِ بالا میرے علم و یقین کے مطابق درست و صحیح ہیں اور کوئی امر مخفی نہیں رکھا گیا۔

العارض / محلف / اقرار کنندہ:
دستخط / انگوٹھا: ______________________
نام: {{applicant_name}} ولد / زوجہ {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}}
موبائل نمبر: {{mobile_number}} | ای میل: {{email}}
تاریخ: {{application_date}}

گواہ نمبر 1: ________________________ (نام، شناختی کارڈ و دستخط)
گواہ نمبر 2: ________________________ (نام، شناختی کارڈ و دستخط)

────────────────────────────────────────────────────────────────────
اہم قانونی نوٹ: یہ ایک نجی طور پر تیار کردہ قانونی ڈرافٹ ہے، کوئی سرکاری مطبوعہ فارم نہیں۔ متعلقہ صوبائی لوکل گورنمنٹ قوانین اور مقامی بائی لاز کے مطابق مجاز اوتھ کمشنر / نوٹری پبلک سے تصدیق اور متعلقہ دفتر میں جمع کرانا لازم ہے۔${provNoteUr}`;
  }

  return `بسم اللہ الرحمن الرحیم

بخدمت:
${spec.defaultOfficerUr} ({{officer_designation}})
{{relevant_municipal_authority}}
تحصیل {{tehsil}}، ضلع {{district}}، {{province}}

تاریخ: {{application_date}}
موضوع: ${spec.defaultSubjectUr} — {{application_subject}}

جنابِ عالی!
مؤدبانہ گزارش ہے کہ سائل / درخواست گزار {{applicant_name}} ولد / زوجہ {{father_husband_name}}، شناختی کارڈ نمبر {{cnic_number}}، ساکن {{residential_address}}، متعلقہ بلدیاتی حدود کا پرامن شہری اور قانون کا پابند سائل ہے۔

متعلقہ کوائف و حوالہ جات:
${ctxUr}

تفصیلِ معاملہ:
${spec.bodyUr}

درخواست گزار کی جانب سے مخصوص حقائق / تفصیلات:
{{case_specific_details}}

استدعا:
مندرجہ بالا حقائق اور متعلقہ صوبائی لوکل گورنمنٹ قانون و قواعد کی روشنی میں استدعا ہے کہ:
${prayers}

منسلک دستاویزات:
{{supporting_documents}}

عین نوازش ہوگی۔

العارض / درخواست گزار:
دستخط: ______________________
نام: {{applicant_name}}
ولد / زوجہ: {{father_husband_name}}
شناختی کارڈ نمبر: {{cnic_number}}
پتہ: {{residential_address}}
موبائل نمبر: {{mobile_number}} | ای میل: {{email}}
تاریخ: {{application_date}}

────────────────────────────────────────────────────────────────────
قانونی وضاحت: یہ دستاویز نجی طور پر تیار کردہ درخواست / ورکنگ ڈرافٹ ہے اور کسی بلدیاتی ادارے یا حکومت کا سرکاری مطبوعہ فارم یا سرٹیفکیٹ نہیں ہے۔ سرکاری فیس، چالان اور باضابطہ طریقہ کار کی تصدیق متعلقہ مجاز دفتر (میونسپل کمیٹی / کارپوریشن / یونین کونسل / کنٹونمنٹ بورڈ / ڈویلپمنٹ اتھارٹی) سے کی جائے۔${civilDisclaimerUr}${provNoteUr}`;
}

function buildEnglishDraft(spec: LocalGovtTemplateSpec): string {
  const ctxEn = buildContextLinesEn(spec);
  const prayers = spec.prayerEn.map((p, idx) => `${idx + 1}. ${p}`).join('\n');
  const civilDisclaimerEn = spec.isCivilRegistration
    ? '\nLegal Distinction (Union Council vs NADRA): The Union Council / Cantonment Board Civil Registration Cell is legally competent only for local vital event entry (Birth, Death, Marriage, Divorce) and issuance of CRMS civil registration certificates. National identity documents (CNIC, B-Form/CRC, FRC, NICOP) fall exclusively within the statutory jurisdiction of NADRA.'
    : '';
  const provNoteEn = spec.provinceNoteEn ? `\nProvincial / Jurisdictional Note: ${spec.provinceNoteEn}` : '';

  if (spec.isAffidavitOrUndertaking) {
    return `${spec.title.toUpperCase()}
(For Submission Before: {{relevant_municipal_authority}} — {{province}})

I, {{applicant_name}}, S/o, D/o, W/o {{father_husband_name}}, holding CNIC No. {{cnic_number}}, resident of {{residential_address}}, Mobile No. {{mobile_number}}, being of sound mind and without any coercion or undue influence, do hereby solemnly affirm, declare, and undertake as under:

Subject: ${spec.defaultSubjectEn} ({{application_subject}})

Jurisdiction & Reference Particulars:
${ctxEn}

Statement & Legal Commitments:
${spec.bodyEn}

Specific Case / Compliance Particulars:
{{case_specific_details}}

Binding Covenants:
${prayers}

Supporting Documents Attached:
{{supporting_documents}}

VERIFICATION: Verified on solemn affirmation on {{application_date}} that the contents above are true and correct to the best of my knowledge and belief and nothing material has been concealed therefrom.

Deponent / Executant:
Signature / Thumb Impression: ______________________
Name: {{applicant_name}}
Father / Husband Name: {{father_husband_name}}
CNIC No.: {{cnic_number}}
Mobile: {{mobile_number}} | Email: {{email}}
Date: {{application_date}}

Witness 1: ________________________ (Name, CNIC & Signature)
Witness 2: ________________________ (Name, CNIC & Signature)

────────────────────────────────────────────────────────────────────
LEGAL DISCLAIMER: This document is a privately prepared draft for formal submission and is NOT an official government-printed form. Stamp paper execution, Oath Commissioner / Notary attestation, and compliance with applicable provincial Local Government or Cantonment bylaws remain the applicant's responsibility.${provNoteEn}`;
  }

  return `To,
${spec.defaultOfficerEn} ({{officer_designation}})
{{relevant_municipal_authority}}
Tehsil {{tehsil}}, District {{district}}, {{province}}

Date: {{application_date}}
Subject: ${spec.defaultSubjectEn} — {{application_subject}}

Respected Sir / Madam,

It is respectfully submitted that the applicant, {{applicant_name}}, S/o, D/o, W/o {{father_husband_name}}, bearing CNIC No. {{cnic_number}}, residing at {{residential_address}}, submits this formal application within your lawful municipal/local government jurisdiction.

Jurisdictional & Case Particulars:
${ctxEn}

Statement of Facts:
${spec.bodyEn}

Specific Details / Grounds Submitted by Applicant:
{{case_specific_details}}

PRAYER / RELIEF SOUGHT:
In view of the foregoing facts and applicable local government laws, rules, and bylaws in force, it is most respectfully prayed that:
${prayers}

Supporting Documents Attached:
{{supporting_documents}}

Thanking you in anticipation of prompt lawful action.

Yours faithfully,

Signature: ______________________
Name: {{applicant_name}}
Father / Husband Name: {{father_husband_name}}
CNIC No.: {{cnic_number}}
Address: {{residential_address}}
Mobile: {{mobile_number}} | Email: {{email}}
Date: {{application_date}}

────────────────────────────────────────────────────────────────────
LEGAL DISCLAIMER: This document is a privately prepared legal application / working draft and does NOT constitute an official government form, statutory receipt, or municipal certificate. Applicable official fees, challan schedules, and procedural requirements must be verified directly with the competent Local Government, Union Council, Cantonment Board, or Development Authority office.${civilDisclaimerEn}${provNoteEn}`;
}

export function compileLocalGovtTemplate(spec: LocalGovtTemplateSpec): LegalFormTemplate {
  const fields = buildLocalGovtFieldsForSpec(spec);
  const bodyUr = buildUrduDraft(spec);
  const bodyEn = buildEnglishDraft(spec);

  return {
    id: spec.id,
    category_id: 'cat-local-govt',
    subcategory_id: '',
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
    title: spec.title,
    title_ur: spec.titleUr,
    description: spec.description,
    description_ur: spec.descriptionUr,
    language: 'ur',
    default_template_lang: 'ur',
    version: 1,
    is_active: true,
    workflow_status: 'published',
    shared_with_guests: true,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    created_by_admin: true,
    normal_user_fee_pkr: spec.normalFeePkr ?? 150,
    fixed_legal_text: bodyUr,
    body_template_ur: bodyUr,
    body_template_en: bodyEn,
    template_variants: [
      {
        id: `${spec.id}-ur`,
        label: 'Urdu Legal Draft',
        label_ur: 'مکمل اردو قانونی ڈرافٹ',
        language: 'ur',
        body_text: bodyUr,
        is_default: true,
      },
      {
        id: `${spec.id}-en`,
        label: 'English Formal Draft',
        label_ur: 'مکمل انگریزی سرکاری ڈرافٹ',
        language: 'en',
        body_text: bodyEn,
        is_default: false,
      },
    ],
    fields,
    is_local_govt_module: true,
    local_govt_category_ids: spec.categoryIds,
    local_govt_group: spec.group,
    local_govt_authority_scope: spec.authorityScope,
    protected_system_template: true,
  };
}
