import type {
  FormField,
  LegalFormTemplate,
  PropertyTemplateVariant,
  TaxationDocCategoryId,
  TaxationGroupCode,
} from '../types';

export type TaxationFieldProfile =
  | 'income_tax_fbr'
  | 'fbr_notice_rectification'
  | 'sales_tax_business'
  | 'excise_vehicle'
  | 'property_tax'
  | 'tax_appeal_legal';

export type TaxationJurisdictionScope = 'federal' | 'provincial' | 'both';

export interface TaxationDocSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: TaxationGroupCode;
  categories: TaxationDocCategoryId[];
  jurisdiction: TaxationJurisdictionScope;
  defaultProvince?: string;
  defaultTaxOffice?: string;
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  profile: TaxationFieldProfile;
  includeBusinessFields?: boolean;
  includeFinancialFields?: boolean;
  includeNoticeFields?: boolean;
  includeWitnesses?: boolean;
  onlinePortalNoteEn?: string;
  onlinePortalNoteUr?: string;
  extraFields?: FormField[];
  headingUr: string;
  headingEn: string;
  subjectUr: string;
  subjectEn: string;
  preambleUr: string;
  preambleEn: string;
  clausesUr: string[];
  clausesEn: string[];
  closingUr: string;
  closingEn: string;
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

const FEDERAL_PROVINCE_OPTIONS = [
  'Federal — FBR (Inland Revenue)',
  'Punjab (Federal RTO / LTO / CTO)',
  'Sindh (Federal RTO / LTO / CTO)',
  'Khyber Pakhtunkhwa (Federal RTO)',
  'Balochistan (Federal RTO)',
  'Islamabad (ICT — Federal RTO / LTO)',
];

const PROVINCIAL_EXCISE_OPTIONS = [
  'Punjab — Punjab Excise & Taxation Department',
  'Sindh — Sindh Excise, Taxation & Narcotics Control',
  'Khyber Pakhtunkhwa — KP Excise, Taxation & Narcotics Control',
  'Balochistan — Balochistan Excise & Taxation Department',
  'Islamabad (ICT) — ICT Excise & Taxation Department',
];

const BOTH_JURISDICTION_OPTIONS = [
  'Federal — Federal Board of Revenue (FBR)',
  'Punjab — Punjab Excise & Taxation / PRA',
  'Sindh — Sindh Excise & Taxation / SRB',
  'Khyber Pakhtunkhwa — KP Excise & Taxation / KPRA',
  'Balochistan — Balochistan Excise & Taxation / BRA',
  'Islamabad (ICT) — ICT Excise & Taxation / FBR',
];

export function buildTaxationModuleFields(spec: TaxationDocSpec): FormField[] {
  const prefix = spec.id.replace(/[^a-z0-9]/gi, '_');
  const fields: FormField[] = [];

  const provinceOptions =
    spec.jurisdiction === 'federal'
      ? FEDERAL_PROVINCE_OPTIONS
      : spec.jurisdiction === 'provincial'
      ? PROVINCIAL_EXCISE_OPTIONS
      : BOTH_JURISDICTION_OPTIONS;

  const defaultProv = spec.defaultProvince || provinceOptions[0];
  const defaultOffice =
    spec.defaultTaxOffice ||
    (spec.jurisdiction === 'federal'
      ? 'Commissioner Inland Revenue / Regional Tax Office (RTO), FBR'
      : spec.profile === 'excise_vehicle'
      ? 'Motor Registering Authority (MRA) / Director Excise & Taxation'
      : spec.profile === 'property_tax'
      ? 'Excise & Taxation Officer (ETO) — Property Tax Wing'
      : 'Competent Tax / Appellate Authority (FBR / Provincial Excise)');

  // 1. Jurisdiction, Relevant Tax Office & Application Date
  fields.push(
    f(`${prefix}_province`, 'province', 'Province / Federal Jurisdiction', 'صوبہ / وفاقی دائرہ اختیار', 'dropdown', true, 'sec_office', 'Jurisdiction & Tax Office', 'دائرہ اختیار اور متعلقہ ٹیکس آفس', {
      options: provinceOptions,
      default_value: defaultProv,
    }),
    f(`${prefix}_tax_office`, 'relevant_tax_office', 'Relevant Tax Office / Officer Designation', 'متعلقہ ٹیکس آفس / افسر کا عہدہ', 'short_text', true, 'sec_office', 'Jurisdiction & Tax Office', 'دائرہ اختیار اور متعلقہ ٹیکس آفس', {
      default_value: defaultOffice,
    }),
    f(`${prefix}_app_date`, 'application_date', 'Application Date', 'تاریخِ درخواست', 'date', true, 'sec_office', 'Jurisdiction & Tax Office', 'دائرہ اختیار اور متعلقہ ٹیکس آفس')
  );

  // 2. Applicant / Taxpayer Core Identity (always relevant)
  fields.push(
    f(`${prefix}_name`, 'applicant_full_name', 'Applicant Full Name', 'درخواست گزار کا پورا نام', 'name', true, 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف'),
    f(`${prefix}_father`, 'father_husband_name', 'Father / Husband Name', 'والد / شوہر کا نام', 'father_name', true, 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف'),
    f(`${prefix}_cnic`, 'cnic_number', 'CNIC Number', 'قومی شناختی کارڈ نمبر (CNIC)', 'cnic', true, 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف')
  );

  // NTN only for FBR, Sales Tax, Appeals, or when business fields are enabled (NOT mandatory for simple private vehicle excise)
  if (spec.profile !== 'excise_vehicle' || spec.includeBusinessFields) {
    fields.push(
      f(`${prefix}_ntn`, 'ntn_number', 'NTN / STRN Number', 'NTN / STRN نمبر', 'short_text', spec.profile !== 'property_tax' && spec.profile !== 'excise_vehicle', 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف', {
        placeholder: 'e.g. 1234567-8 (or CNIC-based NTN)',
      })
    );
  }

  fields.push(
    f(`${prefix}_mobile`, 'mobile_number', 'Mobile Number', 'موبائل نمبر', 'mobile', true, 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف'),
    f(`${prefix}_email`, 'email_address', 'Email Address', 'ای میل ایڈریس', 'short_text', false, 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف', {
      placeholder: 'name@example.com',
    }),
    f(`${prefix}_res_addr`, 'residential_address', 'Residential Address', 'رہائشی پتہ', 'address', true, 'sec_applicant', 'Applicant / Taxpayer Particulars', 'درخواست گزار / ٹیکس گزار کے کوائف')
  );

  // 3. Business Details (ONLY for business / sales tax / commercial templates)
  if (spec.includeBusinessFields || spec.profile === 'sales_tax_business') {
    fields.push(
      f(`${prefix}_biz_name`, 'business_name', 'Business / Firm / Company Name', 'کاروبار / فرم / کمپنی کا نام', 'short_text', spec.profile === 'sales_tax_business', 'sec_business', 'Business Particulars', 'کاروباری کوائف'),
      f(`${prefix}_biz_type`, 'business_type', 'Business Type (Sole Proprietor / AOP / Pvt Ltd / Services)', 'کاروبار کی نوعیت (انفرادی / شراکت / کمپنی / سروسز)', 'dropdown', false, 'sec_business', 'Business Particulars', 'کاروباری کوائف', {
        options: [
          'Sole Proprietorship (انفرادی کاروبار)',
          'Association of Persons / Partnership (AOP / شراکت داری)',
          'Private Limited Company (پرائیویٹ لمیٹڈ کمپنی)',
          'Service Provider (سروس پرووائیڈر)',
          'Importer / Exporter / Wholesaler / Retailer',
          'Commercial Transport / Contractor',
        ],
      }),
      f(`${prefix}_biz_addr`, 'business_address', 'Business Address', 'کاروباری پتہ', 'address', spec.profile === 'sales_tax_business', 'sec_business', 'Business Particulars', 'کاروباری کوائف')
    );
  }

  // 4. Profile-Specific Domain Fields (STRICT relevance — no unrelated fields)
  if (spec.profile === 'excise_vehicle') {
    fields.push(
      f(`${prefix}_veh_reg`, 'vehicle_registration_number', 'Vehicle Registration Number', 'گاڑی کا رجسٹریشن نمبر', 'short_text', true, 'sec_vehicle', 'Vehicle & Excise Particulars', 'گاڑی اور ایکسائز کے کوائف', {
        placeholder: 'e.g. LEA-23-4567 / ICT-123',
      }),
      f(`${prefix}_veh_make`, 'vehicle_make_model', 'Vehicle Make, Model & Year', 'گاڑی کی کمپنی، ماڈل اور سال', 'short_text', true, 'sec_vehicle', 'Vehicle & Excise Particulars', 'گاڑی اور ایکسائز کے کوائف', {
        placeholder: 'e.g. Toyota Corolla GLi 2022 / Honda CD-70 2024',
      }),
      f(`${prefix}_veh_engine`, 'engine_number', 'Engine Number', 'انجن نمبر', 'short_text', true, 'sec_vehicle', 'Vehicle & Excise Particulars', 'گاڑی اور ایکسائز کے کوائف'),
      f(`${prefix}_veh_chassis`, 'chassis_number', 'Chassis Number', 'چیسز نمبر', 'short_text', true, 'sec_vehicle', 'Vehicle & Excise Particulars', 'گاڑی اور ایکسائز کے کوائف')
    );
    if (spec.includeFinancialFields) {
      fields.push(
        f(`${prefix}_tax_period`, 'tax_period', 'Token Tax Period / Assessment Year', 'ٹوکن ٹیکس کی مدت / سال', 'short_text', true, 'sec_tax_fin', 'Token / Motor Vehicle Tax Details', 'ٹوکن / موٹر وہیکل ٹیکس تفصیل', {
          placeholder: 'e.g. July 2025 – June 2026',
        }),
        f(`${prefix}_tax_amt`, 'tax_amount', 'Assessed Tax / Fee Amount (PKR)', 'مقررہ ٹیکس / فیس رقم (روپے)', 'amount', false, 'sec_tax_fin', 'Token / Motor Vehicle Tax Details', 'ٹوکن / موٹر وہیکل ٹیکس تفصیل'),
        f(`${prefix}_paid_tax`, 'paid_tax', 'Paid Tax Amount & PSID / Challan No.', 'ادا شدہ ٹیکس رقم اور PSID / چالان نمبر', 'short_text', false, 'sec_tax_fin', 'Token / Motor Vehicle Tax Details', 'ٹوکن / موٹر وہیکل ٹیکس تفصیل'),
        f(`${prefix}_out_tax`, 'outstanding_tax', 'Outstanding / Disputed / Refundable Amount (PKR)', 'واجب الادا / متنازعہ / قابلِ واپسی رقم', 'short_text', false, 'sec_tax_fin', 'Token / Motor Vehicle Tax Details', 'ٹوکن / موٹر وہیکل ٹیکس تفصیل')
      );
    }
  } else if (spec.profile === 'property_tax') {
    fields.push(
      f(`${prefix}_prop_ref`, 'reference_number', 'Property Unit No. / PT-1 / Survey / Account Reference No.', 'پراپرٹی یونٹ نمبر / PT-1 / سروے / ریفرنس نمبر', 'short_text', true, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف'),
      f(`${prefix}_prop_addr`, 'business_address', 'Property Complete Address, Mouza / Sector & Covered Area', 'متعلقہ جائیداد کا مکمل پتہ، موضع / سیکٹر اور رقبہ', 'address', true, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف'),
      f(`${prefix}_ass_year`, 'assessment_year', 'Tax / Financial Year', 'ٹیکس / مالی سال', 'short_text', true, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف', {
        default_value: '2025-2026',
      }),
      f(`${prefix}_tax_period`, 'tax_period', 'Tax Period', 'ٹیکس کی مدت', 'short_text', false, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف', {
        placeholder: 'e.g. FY 2025-26 (Annual / Bi-Annual)',
      }),
      f(`${prefix}_tax_amt`, 'tax_amount', 'Assessed Property Tax Amount (PKR)', 'تشخیص شدہ پراپرٹی ٹیکس (روپے)', 'amount', false, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف'),
      f(`${prefix}_paid_tax`, 'paid_tax', 'Paid Tax Amount & Challan / PT-8 Ref', 'ادا شدہ ٹیکس اور چالان / PT-8 حوالہ', 'short_text', false, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف'),
      f(`${prefix}_out_tax`, 'outstanding_tax', 'Outstanding / Disputed Tax Amount (PKR)', 'بقایا / متنازعہ ٹیکس رقم (روپے)', 'short_text', false, 'sec_prop_tax', 'Property & Assessment Particulars', 'جائیداد اور ٹیکس تشخیص کے کوائف')
    );
  } else {
    // Income Tax, FBR Notice, Sales Tax, or Tax Appeals
    fields.push(
      f(`${prefix}_ass_year`, 'assessment_year', 'Tax Year / Assessment Year', 'ٹیکس سال / اسیسمنٹ ایئر', 'short_text', true, 'sec_tax_fin', 'Tax Period & Financial Details', 'ٹیکس کی مدت اور مالی تفصیلات', {
        default_value: 'Tax Year 2025',
      }),
      f(`${prefix}_tax_period`, 'tax_period', 'Tax Period (Month / Quarter / Annual)', 'ٹیکس کی مدت (ماہانہ / سہ ماہی / سالانہ)', 'short_text', spec.profile === 'sales_tax_business', 'sec_tax_fin', 'Tax Period & Financial Details', 'ٹیکس کی مدت اور مالی تفصیلات', {
        placeholder: 'e.g. July 2024 – June 2025',
      })
    );

    if (spec.profile === 'income_tax_fbr' || spec.profile === 'tax_appeal_legal') {
      fields.push(
        f(`${prefix}_income_det`, 'income_details', 'Income / Revenue / Assets Summary', 'آمدن / کاروباری ٹرن اوور / اثاثہ جات کی تفصیل', 'long_text', spec.profile === 'income_tax_fbr', 'sec_tax_fin', 'Tax Period & Financial Details', 'ٹیکس کی مدت اور مالی تفصیلات')
      );
    }

    if (spec.includeFinancialFields !== false) {
      fields.push(
        f(`${prefix}_tax_amt`, 'tax_amount', 'Total Tax / Demand / Refund Amount (PKR)', 'کل ٹیکس / ڈیمانڈ / ریفنڈ رقم (روپے)', 'amount', false, 'sec_tax_fin', 'Tax Period & Financial Details', 'ٹیکس کی مدت اور مالی تفصیلات'),
        f(`${prefix}_paid_tax`, 'paid_tax', 'Paid / Deducted Tax (PKR & CPR No.)', 'ادا شدہ / کٹوتی شدہ ٹیکس (روپے اور CPR نمبر)', 'short_text', false, 'sec_tax_fin', 'Tax Period & Financial Details', 'ٹیکس کی مدت اور مالی تفصیلات'),
        f(`${prefix}_out_tax`, 'outstanding_tax', 'Outstanding / Disputed / Balance Tax (PKR)', 'واجب الادا / متنازعہ / بقایا ٹیکس (روپے)', 'short_text', false, 'sec_tax_fin', 'Tax Period & Financial Details', 'ٹیکس کی مدت اور مالی تفصیلات')
      );
    }
  }

  // 5. Notice / Order / Reference Fields (ONLY when relevant)
  if (
    spec.includeNoticeFields ||
    spec.profile === 'fbr_notice_rectification' ||
    spec.profile === 'tax_appeal_legal'
  ) {
    fields.push(
      f(`${prefix}_notice_no`, 'notice_number', 'Notice / Assessment Order / Bar Code Number', 'نوٹس / اسیسمنٹ آرڈر / بار کوڈ نمبر', 'short_text', spec.profile === 'fbr_notice_rectification' || spec.profile === 'tax_appeal_legal', 'sec_notice', 'Notice / Order Reference', 'نوٹس / آرڈر کا حوالہ'),
      f(`${prefix}_notice_date`, 'notice_date', 'Notice / Order Date', 'نوٹس / آرڈر کی تاریخ', 'date', false, 'sec_notice', 'Notice / Order Reference', 'نوٹس / آرڈر کا حوالہ'),
      f(`${prefix}_ref_no`, 'reference_number', 'IRIS / Department / Case Reference Number', 'آئرس (IRIS) / محکمہ جاتی / کیس ریفرنس نمبر', 'short_text', false, 'sec_notice', 'Notice / Order Reference', 'نوٹس / آرڈر کا حوالہ')
    );
  } else if (spec.profile !== 'property_tax') {
    fields.push(
      f(`${prefix}_ref_no`, 'reference_number', 'File / Portal / Receipt Reference Number (If Any)', 'فائل / پورٹل / رسید ریفرنس نمبر (اگر ہو)', 'short_text', false, 'sec_notice', 'Reference & Supporting Documents', 'حوالہ اور منسلک دستاویزات')
    );
  }

  // 6. Supporting Documents & Specific Grounds/Facts
  fields.push(
    f(`${prefix}_facts`, 'supporting_documents', 'Supporting Documents & Additional Facts / Grounds', 'منسلک دستاویزات کی فہرست اور اضافی حقائق / وجوہات', 'long_text', false, 'sec_docs', 'Supporting Documents & Facts', 'منسلک دستاویزات اور اضافی بیان', {
      placeholder: 'e.g. Copy of CNIC, NTN/ATL profile, CPR/Challan receipts, Bank Statement, Registration Card...',
    })
  );

  // 7. Extra template-specific fields
  if (spec.extraFields && spec.extraFields.length > 0) {
    for (const ef of spec.extraFields) {
      fields.push(ef);
    }
  }

  // 8. Witnesses (only for sworn affidavits / formal declarations)
  if (spec.includeWitnesses) {
    fields.push(
      f(`${prefix}_w1_name`, 'witness1_name', 'Witness 1 Full Name', 'گواہ نمبر 1 کا نام', 'name', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق'),
      f(`${prefix}_w1_cnic`, 'witness1_cnic', 'Witness 1 CNIC Number', 'گواہ نمبر 1 شناختی کارڈ نمبر', 'cnic', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق'),
      f(`${prefix}_w2_name`, 'witness2_name', 'Witness 2 Full Name', 'گواہ نمبر 2 کا نام', 'name', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق'),
      f(`${prefix}_w2_cnic`, 'witness2_cnic', 'Witness 2 CNIC Number', 'گواہ نمبر 2 شناختی کارڈ نمبر', 'cnic', false, 'sec_witness', 'Witnesses & Verification', 'گواہان و تصدیق')
    );
  }

  return fields;
}

export function compileTaxationTemplate(spec: TaxationDocSpec): LegalFormTemplate {
  const fields = buildTaxationModuleFields(spec);

  const hasBusiness = Boolean(spec.includeBusinessFields || spec.profile === 'sales_tax_business');
  const hasNotice = Boolean(
    spec.includeNoticeFields ||
      spec.profile === 'fbr_notice_rectification' ||
      spec.profile === 'tax_appeal_legal'
  );
  const hasFinancial =
    spec.profile === 'excise_vehicle'
      ? Boolean(spec.includeFinancialFields)
      : spec.includeFinancialFields !== false;

  const taxpayerUrLines = [
    `نام درخواست گزار: {{applicant_full_name}} ولد / زوجہ: {{father_husband_name}}`,
    `قومی شناختی کارڈ نمبر (CNIC): {{cnic_number}}${spec.profile !== 'excise_vehicle' || hasBusiness ? ' | NTN / STRN: {{ntn_number}}' : ''}`,
    `موبائل نمبر: {{mobile_number}} | ای میل: {{email_address}}`,
    `رہائشی پتہ: {{residential_address}}`,
  ];
  if (hasBusiness) {
    taxpayerUrLines.push(
      `کاروبار / فرم کا نام: {{business_name}} | نوعیتِ کاروبار: {{business_type}}`,
      `کاروباری پتہ: {{business_address}}`
    );
  }

  const taxpayerEnLines = [
    `Applicant Name: {{applicant_full_name}} | S/o, D/o, W/o: {{father_husband_name}}`,
    `CNIC Number: {{cnic_number}}${spec.profile !== 'excise_vehicle' || hasBusiness ? ' | NTN / STRN: {{ntn_number}}' : ''}`,
    `Mobile: {{mobile_number}} | Email: {{email_address}}`,
    `Residential Address: {{residential_address}}`,
  ];
  if (hasBusiness) {
    taxpayerEnLines.push(
      `Business / Firm Name: {{business_name}} | Business Type: {{business_type}}`,
      `Business Address: {{business_address}}`
    );
  }

  const domainUrLines: string[] = [];
  const domainEnLines: string[] = [];

  if (spec.profile === 'excise_vehicle') {
    domainUrLines.push(
      `گاڑی کا رجسٹریشن نمبر: {{vehicle_registration_number}} | کمپنی و ماڈل: {{vehicle_make_model}}`,
      `انجن نمبر: {{engine_number}} | چیسز نمبر: {{chassis_number}}`
    );
    domainEnLines.push(
      `Vehicle Registration No.: {{vehicle_registration_number}} | Make & Model: {{vehicle_make_model}}`,
      `Engine Number: {{engine_number}} | Chassis Number: {{chassis_number}}`
    );
    if (hasFinancial) {
      domainUrLines.push(
        `ٹوکن ٹیکس کی مدت: {{tax_period}} | مقررہ ٹیکس/فیس: PKR {{tax_amount}}`,
        `ادا شدہ ٹیکس / PSID: {{paid_tax}} | بقایا / قابلِ واپسی رقم: {{outstanding_tax}}`
      );
      domainEnLines.push(
        `Token Tax Period: {{tax_period}} | Assessed Tax/Fee: PKR {{tax_amount}}`,
        `Paid Tax / PSID: {{paid_tax}} | Outstanding / Refundable Amount: {{outstanding_tax}}`
      );
    }
  } else if (spec.profile === 'property_tax') {
    domainUrLines.push(
      `پراپرٹی یونٹ / PT-1 ریفرنس نمبر: {{reference_number}}`,
      `جائیداد کا پتہ و تفصیل: {{business_address}}`,
      `مالی / ٹیکس سال: {{assessment_year}} | مدت: {{tax_period}}`,
      `تشخیص شدہ ٹیکس: PKR {{tax_amount}} | ادا شدہ ٹیکس: {{paid_tax}} | بقایا / متنازعہ ٹیکس: {{outstanding_tax}}`
    );
    domainEnLines.push(
      `Property Unit / PT-1 Reference No.: {{reference_number}}`,
      `Property Location & Area: {{business_address}}`,
      `Tax / Financial Year: {{assessment_year}} | Period: {{tax_period}}`,
      `Assessed Tax: PKR {{tax_amount}} | Paid Tax: {{paid_tax}} | Outstanding / Disputed Tax: {{outstanding_tax}}`
    );
  } else {
    domainUrLines.push(`ٹیکس سال / اسیسمنٹ ایئر: {{assessment_year}} | ٹیکس کی مدت: {{tax_period}}`);
    domainEnLines.push(`Tax / Assessment Year: {{assessment_year}} | Tax Period: {{tax_period}}`);
    if (spec.profile === 'income_tax_fbr' || spec.profile === 'tax_appeal_legal') {
      domainUrLines.push(`آمدن / مالی تفصیلات: {{income_details}}`);
      domainEnLines.push(`Income / Financial Summary: {{income_details}}`);
    }
    if (hasFinancial) {
      domainUrLines.push(
        `کل ٹیکس / ڈیمانڈ / ریفنڈ رقم: PKR {{tax_amount}} | ادا شدہ / کٹوتی شدہ ٹیکس: {{paid_tax}} | واجب الادا / متنازعہ رقم: {{outstanding_tax}}`
      );
      domainEnLines.push(
        `Total Tax / Demand / Refund: PKR {{tax_amount}} | Paid / Deducted Tax: {{paid_tax}} | Outstanding / Disputed Balance: {{outstanding_tax}}`
      );
    }
  }

  if (hasNotice) {
    domainUrLines.push(
      `نوٹس / آرڈر نمبر: {{notice_number}} | مورخہ: {{notice_date}} | کیس / IRIS ریفرنس نمبر: {{reference_number}}`
    );
    domainEnLines.push(
      `Notice / Order No.: {{notice_number}} | Date: {{notice_date}} | Case / IRIS Ref No.: {{reference_number}}`
    );
  } else if (spec.profile !== 'property_tax') {
    domainUrLines.push(`حوالہ / پورٹل / رسید نمبر (اگر ہو): {{reference_number}}`);
    domainEnLines.push(`File / Portal / Receipt Reference No. (If Any): {{reference_number}}`);
  }

  const clausesUr = spec.clausesUr.map((c, i) => `${i + 1}۔ ${c}`).join('\n\n');
  const clausesEn = spec.clausesEn.map((c, i) => `${i + 1}. ${c}`).join('\n\n');

  const witnessUr = spec.includeWitnesses
    ? `\n\nگواہ نمبر 1: {{witness1_name}} (شناختی کارڈ: {{witness1_cnic}}) — دستخط: ________________\nگواہ نمبر 2: {{witness2_name}} (شناختی کارڈ: {{witness2_cnic}}) — دستخط: ________________`
    : '';
  const witnessEn = spec.includeWitnesses
    ? `\n\nWITNESS 1: {{witness1_name}} (CNIC: {{witness1_cnic}}) — Signature: ________________\nWITNESS 2: {{witness2_name}} (CNIC: {{witness2_cnic}}) — Signature: ________________`
    : '';

  const portalNoteUr =
    spec.onlinePortalNoteUr ||
    'اہم قانونی نوٹ: یہ ایک نجی تیار کردہ قانونی درخواست / ورکنگ مسودہ ہے، نہ کہ FBR یا محکمہ ایکسائز کا سرکاری فارم۔ جہاں قانون کے تحت FBR IRIS، صوبائی ریونیو اتھارٹی (PRA/SRB/KPRA/BRA) یا ایکسائز ای-پے (e-Pay / MRV) پورٹل پر آن لائن جمع کرانا لازم ہو، وہاں یہ مسودہ اصل آن لائن فائلنگ کا متبادل نہیں۔ جمع کرانے سے قبل متعلقہ سال، صوبے اور محکمے کی تازہ ترین ٹیکس شرح، فیس اور طریقہ کار کی تصدیق لازم ہے۔';

  const portalNoteEn =
    spec.onlinePortalNoteEn ||
    'LEGAL & COMPLIANCE NOTICE: This is a privately prepared legal application / working draft and NOT an official government form of FBR or any Provincial Excise & Taxation Department. Where mandatory electronic filing via FBR IRIS, PRA/SRB/KPRA/BRA, or Provincial Excise e-Pay/MRV portals applies, generating this draft does not constitute official filing. Applicable tax rates, statutory fees, exemptions, and procedures vary by Tax Year, Province, and Department and must be verified against current official notifications prior to submission.';

  const bodyUr = `${spec.headingUr}
════════════════════════════════════════════════════════
دائرہ اختیار / صوبہ: {{province}}
بخدمت: {{relevant_tax_office}}
مورخہ: {{application_date}}

موضوع: ${spec.subjectUr}

درخواست گزار / ٹیکس گزار کے کوائف:
${taxpayerUrLines.join('\n')}

متعلقہ کیس / ٹیکس / ایکسائز تفصیلات:
${domainUrLines.join('\n')}

جنابِ عالی / محترم افسر صاحب،
${spec.preambleUr}

${clausesUr}

منسلک دستاویزات اور اضافی حقائق:
{{supporting_documents}}

استدعا:
${spec.closingUr}

العارض / درخواست گزار:
دستخط / انگوٹھا: ________________________
نام: {{applicant_full_name}}
شناختی کارڈ نمبر (CNIC): {{cnic_number}}${spec.profile !== 'excise_vehicle' || hasBusiness ? ' | NTN: {{ntn_number}}' : ''}
موبائل نمبر: {{mobile_number}}
تاریخ: {{application_date}}${witnessUr}

────────────────────────────────────────────────────────
${portalNoteUr}`;

  const bodyEn = `${spec.headingEn}
════════════════════════════════════════════════════════
Jurisdiction / Province: {{province}}
To: {{relevant_tax_office}}
Date: {{application_date}}

Subject: ${spec.subjectEn}

APPLICANT / TAXPAYER PARTICULARS:
${taxpayerEnLines.join('\n')}

RELEVANT TAX / EXCISE / CASE DETAILS:
${domainEnLines.join('\n')}

Respected Sir / Madam,
${spec.preambleEn}

${clausesEn}

SUPPORTING DOCUMENTS & ADDITIONAL FACTS:
{{supporting_documents}}

PRAYER / REQUEST:
${spec.closingEn}

Yours faithfully,
Signature: ________________________
Name: {{applicant_full_name}}
CNIC: {{cnic_number}}${spec.profile !== 'excise_vehicle' || hasBusiness ? ' | NTN: {{ntn_number}}' : ''}
Mobile: {{mobile_number}}
Date: {{application_date}}${witnessEn}

────────────────────────────────────────────────────────
${portalNoteEn}`;

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${spec.id}-ur`,
      label: 'Urdu Legal Application / Draft',
      label_ur: 'اردو قانونی درخواست / مسودہ',
      language: 'ur',
      body_text: bodyUr,
      is_default: true,
    },
    {
      id: `${spec.id}-en`,
      label: 'English Formal Legal Draft',
      label_ur: 'انگریزی معیاری قانونی مسودہ',
      language: 'en',
      body_text: bodyEn,
      is_default: false,
    },
  ];

  return {
    id: spec.id,
    category_id: 'cat-taxation',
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
    is_taxation_module: true,
    taxation_category_ids: spec.categories,
    taxation_group: spec.group,
    taxation_jurisdiction: spec.jurisdiction,
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
  };
}
