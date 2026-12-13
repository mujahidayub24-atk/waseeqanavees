import type {
  BankBusinessDocCategoryId,
  BankBusinessDocNature,
  BankBusinessGroupCode,
  FormField,
  LegalFormTemplate,
  PropertyTemplateVariant,
} from '../types';

export type BankBusinessRolePair = {
  p1En: string;
  p1Ur: string;
  p2En?: string;
  p2Ur?: string;
  isSingleParty?: boolean;
};

export type BankBusinessFieldProfile =
  | 'bank_application'
  | 'bank_account_agreement'
  | 'cheque'
  | 'loan'
  | 'partnership'
  | 'investment'
  | 'commercial_agreement'
  | 'commercial_premises'
  | 'receipt'
  | 'affidavit';

export interface BankBusinessAgreementSpec {
  id: string;
  serialCode: string;
  displayOrder: number;
  group: BankBusinessGroupCode;
  categories: BankBusinessDocCategoryId[];
  docNature: BankBusinessDocNature;
  title: string;
  titleUr: string;
  description: string;
  descriptionUr: string;
  profile: BankBusinessFieldProfile;
  roles: BankBusinessRolePair;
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

export function buildBankBusinessModuleFields(
  prefix: string,
  profile: BankBusinessFieldProfile,
  roles: BankBusinessRolePair,
  extraFields: FormField[] = []
): FormField[] {
  const fields: FormField[] = [];

  // 1. Execution & Jurisdiction Particulars
  fields.push(
    f(
      `${prefix}_exec_date`,
      'execution_date',
      'Date of Execution',
      'تاریخِ تحریر / تکمیل',
      'date',
      true,
      'sec_meta',
      'Document & Jurisdiction',
      'دستاویز و دائرہ اختیار'
    ),
    f(
      `${prefix}_exec_city`,
      'execution_city',
      'City / Place of Execution',
      'شہر / مقامِ تحریر',
      'short_text',
      true,
      'sec_meta',
      'Document & Jurisdiction',
      'دستاویز و دائرہ اختیار',
      { default_value: 'Lahore' }
    ),
    f(
      `${prefix}_jurisdiction`,
      'jurisdiction_city',
      'Governing Law / Competent Courts Jurisdiction',
      'عدالتی دائرہ اختیار (شہر / صوبہ)',
      'short_text',
      false,
      'sec_meta',
      'Document & Jurisdiction',
      'دستاویز و دائرہ اختیار',
      { default_value: 'Competent Courts of Lahore, Punjab, Pakistan' }
    ),
    f(
      `${prefix}_stamp_no`,
      'stamp_paper_no',
      'E-Stamp / Document Reference No. (Optional)',
      'ای اسٹامپ / حوالہ نمبر (اختیاری)',
      'short_text',
      false,
      'sec_meta',
      'Document & Jurisdiction',
      'دستاویز و دائرہ اختیار'
    )
  );

  // 2. Party 1 Details
  fields.push(
    f(`${prefix}_p1_name`, 'party1_name', `${roles.p1En} Full Name`, `${roles.p1Ur} کا پورا نام`, 'name', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_father`, 'party1_father', `${roles.p1En} Father / Husband Name`, `${roles.p1Ur} ولد / زوجہ`, 'father_name', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_cnic`, 'party1_cnic', `${roles.p1En} CNIC Number`, `${roles.p1Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_mobile`, 'party1_mobile', `${roles.p1En} Mobile Number`, `${roles.p1Ur} موبائل نمبر`, 'mobile', false, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`),
    f(`${prefix}_p1_address`, 'party1_address', `${roles.p1En} Complete Address`, `${roles.p1Ur} مکمل پتہ`, 'address', true, 'sec_party1', `First Party (${roles.p1En})`, `فریقِ اول (${roles.p1Ur})`)
  );

  // 3. Party 2 Details (if bilateral / multi-party)
  if (!roles.isSingleParty && roles.p2En && roles.p2Ur) {
    fields.push(
      f(`${prefix}_p2_name`, 'party2_name', `${roles.p2En} Full Name`, `${roles.p2Ur} کا پورا نام`, 'name', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_father`, 'party2_father', `${roles.p2En} Father / Husband Name`, `${roles.p2Ur} ولد / زوجہ`, 'father_name', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_cnic`, 'party2_cnic', `${roles.p2En} CNIC Number`, `${roles.p2Ur} شناختی کارڈ نمبر`, 'cnic', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_mobile`, 'party2_mobile', `${roles.p2En} Mobile Number`, `${roles.p2Ur} موبائل نمبر`, 'mobile', false, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`),
      f(`${prefix}_p2_address`, 'party2_address', `${roles.p2En} Complete Address`, `${roles.p2Ur} مکمل پتہ`, 'address', true, 'sec_party2', `Second Party (${roles.p2En})`, `فریقِ دوم (${roles.p2Ur})`)
    );
  }

  // 4. Document-Specific Profile Fields
  if (profile === 'bank_application') {
    fields.push(
      f(`${prefix}_bank_name`, 'bank_name', 'Bank Name', 'بینک کا نام', 'short_text', true, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات'),
      f(`${prefix}_branch_name`, 'branch_name', 'Branch Name, Code & City', 'برانچ کا نام، کوڈ اور شہر', 'short_text', true, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات'),
      f(`${prefix}_acct_title`, 'account_title', 'Account Title / Business Name', 'اکاؤنٹ ٹائٹل / کاروباری نام', 'short_text', true, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات'),
      f(`${prefix}_acct_no`, 'account_number', 'Account Number / IBAN (If Existing)', 'اکاؤنٹ نمبر / IBAN (اگر موجود ہو)', 'short_text', false, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات'),
      f(`${prefix}_acct_type`, 'account_type', 'Account / Facility Type', 'اکاؤنٹ / سہولت کی قسم', 'dropdown', false, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات', {
        options: ['Current Account', 'Savings Account', 'Business / Corporate Account', 'Joint Account', 'Financing / Loan Facility'],
        options_ur: ['کرنٹ اکاؤنٹ', 'سیونگ اکاؤنٹ', 'بزنس / کاروباری اکاؤنٹ', 'مشترکہ (جوائنٹ) اکاؤنٹ', 'فنانسنگ / قرض سہولت'],
        default_value: 'Current Account',
      }),
      f(`${prefix}_req_details`, 'request_details', 'Specific Request / Purpose / Period / Amount Details', 'درخواست کی مکمل تفصیل، مقصد، مدت یا رقم', 'long_text', true, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات'),
      f(`${prefix}_auth_person`, 'authorized_person_details', 'Authorized Signatory / Nominee / Joint Holder Details (If Applicable)', 'مجاز دستخط کنندہ / نمائندہ کی تفصیل (اگر لاگو ہو)', 'long_text', false, 'sec_bank', 'Bank & Account Particulars', 'بینک اور اکاؤنٹ کی تفصیلات')
    );
  } else if (profile === 'bank_account_agreement') {
    fields.push(
      f(`${prefix}_bank_name`, 'bank_name', 'Bank Name', 'بینک کا نام', 'short_text', true, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات'),
      f(`${prefix}_branch_name`, 'branch_name', 'Branch Name & City', 'برانچ کا نام اور شہر', 'short_text', true, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات'),
      f(`${prefix}_acct_title`, 'account_title', 'Account Title / Business Name', 'اکاؤنٹ ٹائٹل / کاروباری نام', 'short_text', true, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات'),
      f(`${prefix}_acct_no`, 'account_number', 'Account Number / IBAN', 'اکاؤنٹ نمبر / IBAN', 'short_text', false, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات'),
      f(`${prefix}_op_mode`, 'operating_authority', 'Account Operating Authority (Jointly / Either or Survivor / Limit)', 'اکاؤنٹ چلانے کا اختیار (مشترکہ / انفرادی / حدِ رقم)', 'short_text', true, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات', { default_value: 'Joint signatures of both parties required for withdrawals' }),
      f(`${prefix}_contrib`, 'initial_contribution', 'Initial / Agreed Capital Deposit (PKR)', 'ابتدائی جمع شدہ رقم / حصہ (روپے)', 'amount', false, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات'),
      f(`${prefix}_purpose`, 'account_purpose', 'Agreed Purpose & Accounting / Audit Terms', 'اکاؤنٹ کا مقصد اور حساب کتاب کی شرائط', 'long_text', true, 'sec_bank', 'Bank Account & Operating Mandate', 'بینک اکاؤنٹ اور آپریٹنگ اختیارات')
    );
  } else if (profile === 'cheque') {
    fields.push(
      f(`${prefix}_bank_name`, 'bank_name', 'Drawee Bank Name', 'بینک کا نام (جس کا چیک ہے)', 'short_text', true, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_branch_name`, 'branch_name', 'Bank Branch & Account No.', 'برانچ اور اکاؤنٹ نمبر', 'short_text', true, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_chq_no`, 'cheque_number', 'Cheque Number(s)', 'چیک نمبر (یا نمبرز)', 'short_text', true, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_chq_date`, 'cheque_date', 'Cheque Date / Maturity Date', 'چیک کی تاریخ / تاریخِ ادائیگی', 'date', true, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_chq_amt`, 'cheque_amount', 'Cheque Amount (PKR)', 'چیک کی رقم (روپے)', 'amount', true, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_amt_words`, 'amount_in_words', 'Amount in Words', 'رقم الفاظ میں', 'short_text', false, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_purpose`, 'transaction_purpose', 'Underlying Business / Payment Purpose', 'لین دین / ادائیگی کا مقصد', 'long_text', true, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات'),
      f(`${prefix}_default_terms`, 'default_conditions', 'Presentation, Dishonor & Default Remedy Conditions', 'چیک پیش کرنے، عدم ادائیگی اور قانونی چارہ جوئی کی شرائط', 'long_text', false, 'sec_cheque', 'Cheque & Transaction Details', 'چیک اور لین دین کی تفصیلات', { default_value: 'In case of dishonor, the Issuer shall clear the full amount within 7 days, failing which the Payee may pursue civil and criminal remedies under applicable law.' })
    );
  } else if (profile === 'loan') {
    // Exact dynamic fields required for Loan Agreements + editable markup/fee clause
    fields.push(
      f(`${prefix}_loan_amt`, 'loan_amount', 'Loan / Debt Principal Amount (PKR)', 'قرض / واجب الادا اصل رقم (روپے)', 'amount', true, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل'),
      f(`${prefix}_pay_date`, 'payment_date', 'Loan Disbursement / Payment Date', 'قرض فراہمی / ادائیگی کی تاریخ', 'date', true, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل'),
      f(`${prefix}_pay_method`, 'payment_method', 'Payment Method & Reference (Cash / Bank / Cheque)', 'طریقہ ادائیگی و حوالہ (نقد / بینک / چیک)', 'short_text', true, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل'),
      f(`${prefix}_repay_period`, 'repayment_period', 'Total Repayment Period / Duration', 'واپسی کی کل مدت', 'short_text', true, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل'),
      f(`${prefix}_inst_amt`, 'installment_amount', 'Installment Amount (PKR)', 'ہر قسط کی رقم (روپے)', 'amount', false, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل'),
      f(`${prefix}_due_dates`, 'due_dates', 'Installment Due Dates / Final Maturity Date', 'اقساط کی مقررہ تاریخیں / آخری تاریخِ واپسی', 'short_text', true, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل'),
      f(`${prefix}_markup`, 'markup_or_fee_terms', 'Markup / Profit / Processing Fee Terms (Editable — Subject to Law)', 'منافع / مارک اپ / فیس کی شرائط (قابلِ ترمیم، قانون کے تابع)', 'short_text', false, 'sec_loan', 'Loan, Repayment & Schedule', 'قرض، واپسی اور اقساط کی تفصیل', { default_value: 'Interest-free (Qarz-e-Hasna) / 0% unless otherwise lawfully agreed in writing' }),
      f(`${prefix}_security`, 'security_guarantee_details', 'Security / Collateral / Guarantor Details', 'ضمانت / رہن / ضامن کی تفصیلات', 'long_text', true, 'sec_loan_sec', 'Security, Default & Settlement', 'ضمانت، خلاف ورزی اور تصفیہ'),
      f(`${prefix}_default`, 'default_conditions', 'Default & Late Payment Conditions', 'عدمِ ادائیگی / خلاف ورزی کی شرائط', 'long_text', true, 'sec_loan_sec', 'Security, Default & Settlement', 'ضمانت، خلاف ورزی اور تصفیہ', { default_value: 'Failure to pay two consecutive installments or the maturity balance within 15 days of written notice shall make the entire remaining balance immediately due and recoverable.' }),
      f(`${prefix}_settlement`, 'final_settlement_terms', 'Final Settlement & NOC / Release Conditions', 'حتمی تصفیہ، رسید اور ضمانت واپسی کی شرائط', 'long_text', false, 'sec_loan_sec', 'Security, Default & Settlement', 'ضمانت، خلاف ورزی اور تصفیہ', { default_value: 'Upon full repayment, the Lender shall issue a written No-Dues Clearance Receipt and return all security cheques or collateral documents.' })
    );
  } else if (profile === 'partnership') {
    // Exact dynamic fields required for Business Partnership Agreements
    fields.push(
      f(`${prefix}_biz_name`, 'business_name', 'Business / Firm Name', 'کاروبار / فرم کا نام', 'short_text', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات'),
      f(`${prefix}_biz_nature`, 'business_nature', 'Nature / Scope of Business', 'کاروبار کی نوعیت و دائرہ کار', 'short_text', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات'),
      f(`${prefix}_biz_addr`, 'business_address', 'Complete Business Address', 'کاروبار کا مکمل پتہ', 'address', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات'),
      f(`${prefix}_inv_p1`, 'partner1_investment', 'Investment / Capital by Partner 1 (PKR)', 'شریکِ اول کی سرمایہ کاری / حصہ (روپے)', 'amount', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات'),
      f(`${prefix}_inv_p2`, 'partner2_investment', 'Investment / Capital by Partner 2 (PKR)', 'شریکِ دوم کی سرمایہ کاری / حصہ (روپے)', 'amount', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات'),
      f(`${prefix}_profit_ratio`, 'profit_sharing_ratio', 'Profit Sharing Ratio (e.g. 50% / 50%)', 'منافع کی تقسیم کا تناسب (مثلاً 50% / 50%)', 'short_text', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات', { default_value: '50% First Party / 50% Second Party' }),
      f(`${prefix}_loss_ratio`, 'loss_sharing_ratio', 'Loss Sharing Ratio (e.g. 50% / 50%)', 'نقصان کی تقسیم کا تناسب (مثلاً 50% / 50%)', 'short_text', true, 'sec_biz', 'Business & Partnership Particulars', 'کاروبار اور شراکت کی تفصیلات', { default_value: '50% First Party / 50% Second Party (or pro-rata to capital)' }),
      f(`${prefix}_resp`, 'business_responsibilities', 'Business Responsibilities & Management Roles', 'کاروباری ذمہ داریاں اور انتظامی اختیارات', 'long_text', true, 'sec_biz_ops', 'Operations, Banking & Exit Terms', 'انتظام، بینک اکاؤنٹ اور علیحدگی کی شرائط'),
      f(`${prefix}_bank_auth`, 'bank_operating_authority', 'Bank Account Operating Authority', 'بینک اکاؤنٹ چلانے کا اختیار', 'short_text', true, 'sec_biz_ops', 'Operations, Banking & Exit Terms', 'انتظام، بینک اکاؤنٹ اور علیحدگی کی شرائط', { default_value: 'Joint signatures of both partners in the firm bank account' }),
      f(`${prefix}_duration`, 'partnership_duration', 'Partnership Duration / Start Date', 'شراکت کی مدت / تاریخِ آغاز', 'short_text', true, 'sec_biz_ops', 'Operations, Banking & Exit Terms', 'انتظام، بینک اکاؤنٹ اور علیحدگی کی شرائط', { default_value: 'At-Will / Ongoing until mutually dissolved' }),
      f(`${prefix}_exit`, 'exit_dissolution_conditions', 'Exit, Valuation & Dissolution Conditions', 'شراکت سے علیحدگی اور تحلیل کی شرائط', 'long_text', true, 'sec_biz_ops', 'Operations, Banking & Exit Terms', 'انتظام، بینک اکاؤنٹ اور علیحدگی کی شرائط', { default_value: 'Either partner may exit by serving 60 days prior written notice, subject to full audit of accounts, settlement of liabilities, and fair valuation of net assets.' })
    );
  } else if (profile === 'investment') {
    // Exact dynamic fields required for Business Investment Agreement
    fields.push(
      f(`${prefix}_biz_name`, 'business_name', 'Business / Project Name', 'کاروبار / منصوبہ کا نام', 'short_text', true, 'sec_inv', 'Investment & Business Details', 'سرمایہ کاری اور کاروبار کی تفصیل'),
      f(`${prefix}_biz_addr`, 'business_address', 'Business Address', 'کاروبار کا پتہ', 'address', true, 'sec_inv', 'Investment & Business Details', 'سرمایہ کاری اور کاروبار کی تفصیل'),
      f(`${prefix}_inv_amt`, 'investment_amount', 'Total Investment Amount (PKR)', 'کل سرمایہ کاری کی رقم (روپے)', 'amount', true, 'sec_inv', 'Investment & Business Details', 'سرمایہ کاری اور کاروبار کی تفصیل'),
      f(`${prefix}_inv_purpose`, 'investment_purpose', 'Investment Purpose & Capital Deployment', 'سرمایہ کاری کا مقصد اور استعمال', 'long_text', true, 'sec_inv', 'Investment & Business Details', 'سرمایہ کاری اور کاروبار کی تفصیل'),
      f(`${prefix}_share`, 'ownership_profit_share', 'Ownership / Equity or Profit Share (%)', 'ملکیتی حصہ / منافع کا تناسب (فیصد)', 'short_text', true, 'sec_inv', 'Investment & Business Details', 'سرمایہ کاری اور کاروبار کی تفصیل'),
      f(`${prefix}_pay_sched`, 'payment_schedule', 'Investment Payment & Profit Distribution Schedule', 'سرمایہ ادائیگی اور منافع تقسیم کا شیڈول', 'long_text', true, 'sec_inv_terms', 'Returns, Risk & Exit Conditions', 'منافع، نقصان اور واپسی کی شرائط'),
      f(`${prefix}_return_cond`, 'return_conditions', 'Capital Return & Accounting Audit Conditions', 'اصل سرمایہ کی واپسی اور حساب کتاب کی شرائط', 'long_text', true, 'sec_inv_terms', 'Returns, Risk & Exit Conditions', 'منافع، نقصان اور واپسی کی شرائط'),
      f(`${prefix}_risk_cond`, 'risk_loss_conditions', 'Risk & Loss Sharing Conditions', 'کاروباری خطرہ اور نقصان کی شرائط', 'long_text', true, 'sec_inv_terms', 'Returns, Risk & Exit Conditions', 'منافع، نقصان اور واپسی کی شرائط', { default_value: 'Genuine commercial losses audited from verified books shall be borne in accordance with agreed capital/profit terms; losses due to fraud, negligence, or unauthorized diversion shall be solely borne by the managing party.' }),
      f(`${prefix}_exit_cond`, 'exit_conditions', 'Exit, Buyout & Termination Conditions', 'سرمایہ کاری سے علیحدگی / اختتام کی شرائط', 'long_text', true, 'sec_inv_terms', 'Returns, Risk & Exit Conditions', 'منافع، نقصان اور واپسی کی شرائط', { default_value: 'Investor may exit after the agreed lock-in period with 60 days written notice and settlement of audited capital and accrued profit.' })
    );
  } else if (profile === 'commercial_premises') {
    fields.push(
      f(`${prefix}_biz_name`, 'business_name', 'Shop / Office / Commercial Business Name', 'دکان / دفتر / تجارتی کاروبار کا نام', 'short_text', true, 'sec_prem', 'Shop / Office & Commercial Details', 'دکان / دفتر اور تجارتی تفصیلات'),
      f(`${prefix}_prem_addr`, 'premises_address', 'Complete Shop / Office / Plaza Address & Unit No.', 'دکان / دفتر / پلازہ کا مکمل پتہ و یونٹ نمبر', 'address', true, 'sec_prem', 'Shop / Office & Commercial Details', 'دکان / دفتر اور تجارتی تفصیلات'),
      f(`${prefix}_prem_size`, 'premises_size', 'Area / Size & Fixtures / Inventory Included', 'رقبہ / سائز اور شامل سامان یا اثاثہ جات', 'short_text', false, 'sec_prem', 'Shop / Office & Commercial Details', 'دکان / دفتر اور تجارتی تفصیلات'),
      f(`${prefix}_total_amt`, 'total_amount', 'Monthly Rent / Sale Price / Goodwill / Contract Value (PKR)', 'ماہانہ کرایہ / کل قیمت / گڈول رقم (روپے)', 'amount', true, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت'),
      f(`${prefix}_sec_adv`, 'advance_or_security', 'Advance / Security Deposit / Token Paid (PKR)', 'پیشگی رقم / سکیورٹی ڈپازٹ / بیعانہ (روپے)', 'amount', false, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت'),
      f(`${prefix}_bal_amt`, 'remaining_balance', 'Remaining Balance Payable (PKR)', 'بقایا قابلِ ادائیگی رقم (روپے)', 'amount', false, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت'),
      f(`${prefix}_pay_mode`, 'payment_method', 'Payment Method & Due Day', 'طریقہ ادائیگی اور مقررہ تاریخ', 'short_text', true, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت', { default_value: 'Bank Transfer / Cash against written receipt by 5th of each month' }),
      f(`${prefix}_start_dt`, 'start_date', 'Commencement / Handover Date', 'تاریخِ آغاز / حوالگی قبضہ', 'date', true, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت'),
      f(`${prefix}_end_dt`, 'end_date', 'Expiry / Completion / Vacating Date', 'تاریخِ اختتام / تکمیل / تخلیہ', 'date', false, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت'),
      f(`${prefix}_inc_notice`, 'increment_and_notice', 'Annual Increment / Maintenance / Termination Notice', 'سالانہ اضافہ / مرمت / پیشگی نوٹس مدت', 'short_text', false, 'sec_prem_fin', 'Financial, Possession & Duration Terms', 'مالی تفصیل، قبضہ اور مدت', { default_value: '10% annual increment; 30 days prior written notice' })
    );
  } else if (profile === 'receipt') {
    // Exact dynamic fields required for Payment Receipts & Money Transactions
    fields.push(
      f(`${prefix}_total_amt`, 'total_amount', 'Total Agreed Amount (PKR)', 'کل طے شدہ رقم (روپے)', 'amount', true, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات'),
      f(`${prefix}_rec_amt`, 'amount_received', 'Amount Paid / Received (PKR)', 'وصول شدہ / ادا شدہ رقم (روپے)', 'amount', true, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات'),
      f(`${prefix}_bal_amt`, 'remaining_balance', 'Remaining Balance (PKR)', 'بقایا رقم (روپے)', 'amount', false, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات', { default_value: '0' }),
      f(`${prefix}_pay_method`, 'payment_method', 'Payment Method', 'طریقہ ادائیگی', 'dropdown', true, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات', {
        options: ['Cash', 'Bank Transfer / Online', 'Cross Cheque', 'Pay Order / Demand Draft', 'JazzCash / EasyPaisa'],
        options_ur: ['نقد (Cash)', 'بینک ٹرانسفر / آن لائن', 'کراس چیک', 'پے آرڈر / ڈیمانڈ ڈرافٹ', 'جاز کیش / ایزی پیسہ'],
        default_value: 'Bank Transfer / Online',
      }),
      f(`${prefix}_tx_ref`, 'transaction_reference', 'Transaction Reference / Cheque / Slip No.', 'ٹرانزیکشن ریفرنس / چیک / رسید نمبر', 'short_text', false, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات'),
      f(`${prefix}_pay_date`, 'payment_date', 'Payment Date', 'ادائیگی کی تاریخ', 'date', true, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات'),
      f(`${prefix}_purpose`, 'transaction_purpose', 'Purpose / Reference Business or Agreement Details', 'مقصد / متعلقہ کاروبار یا معاہدے کی تفصیل', 'long_text', true, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات'),
      f(`${prefix}_sched`, 'settlement_schedule', 'Balance Due Date / Refund or Commission Terms (If Any)', 'بقایا ادائیگی کی تاریخ / واپسی یا کمیشن شرائط (اگر ہوں)', 'short_text', false, 'sec_pay', 'Payment & Transaction Details', 'رقم اور ادائیگی کی تفصیلات')
    );
  } else if (profile === 'affidavit') {
    fields.push(
      f(`${prefix}_biz_name`, 'business_name', 'Business / Trade / Firm Name', 'کاروبار / فرم کا نام', 'short_text', true, 'sec_aff', 'Business & Declaration Particulars', 'کاروبار اور بیانِ حلفی کی تفصیل'),
      f(`${prefix}_biz_addr`, 'business_address', 'Complete Business / Shop / Office Address', 'کاروبار / دکان / دفتر کا مکمل پتہ', 'address', true, 'sec_aff', 'Business & Declaration Particulars', 'کاروبار اور بیانِ حلفی کی تفصیل'),
      f(`${prefix}_biz_reg`, 'business_registration_ntn', 'NTN / Registration / Bank Account Reference (Optional)', 'این ٹی این / رجسٹریشن / بینک اکاؤنٹ حوالہ (اختیاری)', 'short_text', false, 'sec_aff', 'Business & Declaration Particulars', 'کاروبار اور بیانِ حلفی کی تفصیل'),
      f(`${prefix}_amount_val`, 'declared_amount', 'Declared Amount / Income / Investment / Loan Figure (PKR, If Applicable)', 'مذکورہ رقم / آمدن / سرمایہ کاری / قرض (روپے، اگر لاگو ہو)', 'amount', false, 'sec_aff', 'Business & Declaration Particulars', 'کاروبار اور بیانِ حلفی کی تفصیل'),
      f(`${prefix}_authority`, 'submitted_to_authority', 'Submitted To (Bank / Department / Partner / General)', 'پیش کردہ بمقام (بینک / ادارہ / شریک / عموم)', 'short_text', false, 'sec_aff', 'Business & Declaration Particulars', 'کاروبار اور بیانِ حلفی کی تفصیل', { default_value: 'To Whom It May Concern / Relevant Authority' }),
      f(`${prefix}_decl_details`, 'declaration_facts', 'Specific Facts, Period, Partner/Bank Names & Undertakings', 'مخصوص حقائق، مدت، شریک/بینک تفصیل اور اقرار نامہ', 'long_text', true, 'sec_aff', 'Business & Declaration Particulars', 'کاروبار اور بیانِ حلفی کی تفصیل')
    );
  } else {
    // commercial_agreement: business sale, transfer, dissolution, management, agency, franchise, distribution, supply, service, vendor, consultancy, NDA, settlement, dispute resolution
    fields.push(
      f(`${prefix}_biz_name`, 'business_name', 'Business / Brand / Company Name', 'کاروبار / برانڈ / کمپنی کا نام', 'short_text', true, 'sec_comm', 'Business & Commercial Scope', 'کاروبار اور معاہدے کا دائرہ کار'),
      f(`${prefix}_biz_addr`, 'business_address', 'Business Address / Territory', 'کاروباری پتہ / دائرہ اختیار (علاقہ)', 'address', true, 'sec_comm', 'Business & Commercial Scope', 'کاروبار اور معاہدے کا دائرہ کار'),
      f(`${prefix}_scope`, 'commercial_scope', 'Scope of Work, Goods, Services, Rights or Confidential Information', 'کام، سامان، خدمات، حقوق یا خفیہ معلومات کی تفصیل', 'long_text', true, 'sec_comm', 'Business & Commercial Scope', 'کاروبار اور معاہدے کا دائرہ کار'),
      f(`${prefix}_value`, 'contract_value', 'Total Contract Value / Sale Price / Fee / Commission Rate', 'کل معاہدہ رقم / قیمتِ فروخت / فیس / شرحِ کمیشن', 'short_text', true, 'sec_comm_fin', 'Consideration, Payment & Duration', 'مالی تفصیل، ادائیگی اور مدت'),
      f(`${prefix}_pay_terms`, 'payment_schedule', 'Payment Method & Schedule', 'طریقہ ادائیگی اور شیڈول', 'long_text', true, 'sec_comm_fin', 'Consideration, Payment & Duration', 'مالی تفصیل، ادائیگی اور مدت'),
      f(`${prefix}_duration`, 'contract_duration', 'Contract Duration / Effective Date & Renewal', 'معاہدے کی مدت، تاریخِ آغاز اور تجدید', 'short_text', true, 'sec_comm_fin', 'Consideration, Payment & Duration', 'مالی تفصیل، ادائیگی اور مدت'),
      f(`${prefix}_termination`, 'termination_default_terms', 'Default, Cancellation, Refund & Termination Notice', 'خلاف ورزی، منسوخی، واپسی رقم اور نوٹس شرائط', 'long_text', false, 'sec_comm_fin', 'Consideration, Payment & Duration', 'مالی تفصیل، ادائیگی اور مدت', { default_value: 'Either party may terminate with 30 days prior written notice or immediately upon uncured material breach after 14 days written cure notice.' })
    );
  }

  // Optional Extra Fields per document
  if (extraFields.length > 0) {
    fields.push(...extraFields);
  }

  // 5. Additional Editable Terms & Witnesses
  fields.push(
    f(
      `${prefix}_special_terms`,
      'special_conditions',
      'Additional / Jurisdiction-Specific Clauses (Optional)',
      'اضافی / مقامی قانونی شرائط (اختیاری)',
      'long_text',
      false,
      'sec_extra',
      'Additional Clauses & Witnesses',
      'اضافی شرائط و گواہان'
    )
  );

  if (profile !== 'bank_application') {
    fields.push(
      f(`${prefix}_w1_name`, 'witness1_name', 'Witness 1 Full Name', 'گواہ نمبر 1 کا پورا نام', 'name', true, 'sec_extra', 'Additional Clauses & Witnesses', 'اضافی شرائط و گواہان'),
      f(`${prefix}_w1_cnic`, 'witness1_cnic', 'Witness 1 CNIC Number', 'گواہ نمبر 1 شناختی کارڈ نمبر', 'cnic', true, 'sec_extra', 'Additional Clauses & Witnesses', 'اضافی شرائط و گواہان'),
      f(`${prefix}_w2_name`, 'witness2_name', 'Witness 2 Full Name', 'گواہ نمبر 2 کا پورا نام', 'name', true, 'sec_extra', 'Additional Clauses & Witnesses', 'اضافی شرائط و گواہان'),
      f(`${prefix}_w2_cnic`, 'witness2_cnic', 'Witness 2 CNIC Number', 'گواہ نمبر 2 شناختی کارڈ نمبر', 'cnic', true, 'sec_extra', 'Additional Clauses & Witnesses', 'اضافی شرائط و گواہان')
    );
  }

  return fields;
}

function buildDetailsBlockUr(profile: BankBusinessFieldProfile): string {
  switch (profile) {
    case 'bank_application':
      return [
        'تفصیلاتِ بینک و اکاؤنٹ:',
        '• بینک کا نام: {{bank_name}} | برانچ: {{branch_name}}',
        '• اکاؤنٹ ٹائٹل / کاروبار: {{account_title}} | اکاؤنٹ نمبر / IBAN: {{account_number}}',
        '• اکاؤنٹ / سہولت کی قسم: {{account_type}}',
        '• درخواست کی مخصوص تفصیل: {{request_details}}',
        '• مجاز دستخط کنندہ / نامزد فرد (اگر لاگو ہو): {{authorized_person_details}}',
      ].join('\n');
    case 'bank_account_agreement':
      return [
        'تفصیلاتِ بینک اکاؤنٹ و آپریٹنگ اختیار:',
        '• بینک کا نام: {{bank_name}} | برانچ: {{branch_name}}',
        '• اکاؤنٹ ٹائٹل: {{account_title}} | اکاؤنٹ نمبر / IBAN: {{account_number}}',
        '• اکاؤنٹ چلانے کا اختیار: {{operating_authority}}',
        '• ابتدائی / متفقہ رقم: PKR {{initial_contribution}}',
        '• مقصد اور حساب کتاب کی تفصیل: {{account_purpose}}',
      ].join('\n');
    case 'cheque':
      return [
        'تفصیلاتِ چیک و ادائیگی:',
        '• بینک کا نام: {{bank_name}} | برانچ و اکاؤنٹ نمبر: {{branch_name}}',
        '• چیک نمبر: {{cheque_number}} | تاریخِ چیک: {{cheque_date}}',
        '• رقمِ چیک: PKR {{cheque_amount}} (الفاظ میں: {{amount_in_words}})',
        '• لین دین کا مقصد: {{transaction_purpose}}',
        '• عدمِ ادائیگی / خلاف ورزی شرائط: {{default_conditions}}',
      ].join('\n');
    case 'loan':
      return [
        'تفصیلاتِ قرض، ادائیگی اور ضمانت:',
        '• کل رقمِ قرض: PKR {{loan_amount}} | تاریخِ فراہمی قرض: {{payment_date}}',
        '• طریقہ ادائیگی و حوالہ: {{payment_method}}',
        '• کل مدتِ واپسی: {{repayment_period}} | قسط کی رقم: PKR {{installment_amount}}',
        '• مقررہ تاریخیں / آخری میعاد: {{due_dates}}',
        '• منافع / مارک اپ / فیس شرائط (قابلِ ترمیم، قانون کے تابع): {{markup_or_fee_terms}}',
        '• ضمانت / سکیورٹی / ضامن: {{security_guarantee_details}}',
        '• خلاف ورزی کی شرائط: {{default_conditions}}',
        '• حتمی تصفیہ و کلیئرنس: {{final_settlement_terms}}',
      ].join('\n');
    case 'partnership':
      return [
        'تفصیلاتِ کاروبار، سرمایہ کاری و شراکت:',
        '• کاروبار / فرم کا نام: {{business_name}} | نوعیتِ کاروبار: {{business_nature}}',
        '• کاروبار کا مکمل پتہ: {{business_address}}',
        '• شریکِ اول کی سرمایہ کاری: PKR {{partner1_investment}} | شریکِ دوم کی سرمایہ کاری: PKR {{partner2_investment}}',
        '• منافع کی تقسیم کا تناسب: {{profit_sharing_ratio}} | نقصان کا تناسب: {{loss_sharing_ratio}}',
        '• کاروباری ذمہ داریاں: {{business_responsibilities}}',
        '• بینک اکاؤنٹ چلانے کا اختیار: {{bank_operating_authority}}',
        '• شراکت کی مدت: {{partnership_duration}}',
        '• علیحدگی اور تحلیلِ شراکت کی شرائط: {{exit_dissolution_conditions}}',
      ].join('\n');
    case 'investment':
      return [
        'تفصیلاتِ سرمایہ کاری و کاروبار:',
        '• کاروبار / منصوبہ کا نام: {{business_name}} | پتہ: {{business_address}}',
        '• کل سرمایہ کاری: PKR {{investment_amount}} | ملکیتی / منافع حصہ: {{ownership_profit_share}}',
        '• سرمایہ کاری کا مقصد: {{investment_purpose}}',
        '• ادائیگی و منافع تقسیم شیڈول: {{payment_schedule}}',
        '• سرمایہ واپسی کی شرائط: {{return_conditions}}',
        '• کاروباری خطرہ و نقصان کی شرائط: {{risk_loss_conditions}}',
        '• علیحدگی / اختتام کی شرائط: {{exit_conditions}}',
      ].join('\n');
    case 'commercial_premises':
      return [
        'تفصیلاتِ دکان / دفتر و تجارتی لین دین:',
        '• کاروبار / دکان / دفتر کا نام: {{business_name}}',
        '• مکمل پتہ و یونٹ نمبر: {{premises_address}} | رقبہ / شامل سامان: {{premises_size}}',
        '• کل رقم / ماہانہ کرایہ / قیمت: PKR {{total_amount}}',
        '• پیشگی رقم / سکیورٹی ڈپازٹ: PKR {{advance_or_security}} | بقایا رقم: PKR {{remaining_balance}}',
        '• طریقہ ادائیگی: {{payment_method}}',
        '• تاریخِ آغاز / قبضہ: {{start_date}} | تاریخِ اختتام / تکمیل: {{end_date}}',
        '• سالانہ اضافہ / مرمت و نوٹس: {{increment_and_notice}}',
      ].join('\n');
    case 'receipt':
      return [
        'تفصیلاتِ رقم و ادائیگی:',
        '• کل طے شدہ رقم: PKR {{total_amount}}',
        '• وصول شدہ / ادا شدہ رقم: PKR {{amount_received}} | بقایا رقم: PKR {{remaining_balance}}',
        '• طریقہ ادائیگی: {{payment_method}} | ٹرانزیکشن / چیک حوالہ: {{transaction_reference}}',
        '• تاریخِ ادائیگی: {{payment_date}}',
        '• ادائیگی کا مقصد و حوالہ: {{transaction_purpose}}',
        '• بقایا شیڈول / واپسی / کمیشن شرائط: {{settlement_schedule}}',
      ].join('\n');
    case 'affidavit':
      return [
        'تفصیلاتِ کاروبار و بیانِ حلفی:',
        '• کاروبار / فرم کا نام: {{business_name}}',
        '• کاروباری پتہ: {{business_address}}',
        '• NTN / رجسٹریشن / بینک حوالہ: {{business_registration_ntn}}',
        '• مذکورہ رقم / آمدن / سرمایہ کاری: PKR {{declared_amount}}',
        '• پیش کردہ بمقام: {{submitted_to_authority}}',
        '• مخصوص حقائق و اقرار: {{declaration_facts}}',
      ].join('\n');
    default:
      return [
        'تفصیلاتِ کاروبار و تجارتی معاہدہ:',
        '• کاروبار / کمپنی کا نام: {{business_name}} | پتہ / دائرہ اختیار: {{business_address}}',
        '• کاروبار / خدمات / سامان / حقوق کا دائرہ کار: {{commercial_scope}}',
        '• کل رقم / فیس / کمیشن: {{contract_value}}',
        '• طریقہ ادائیگی و شیڈول: {{payment_schedule}}',
        '• مدتِ معاہدہ و تجدید: {{contract_duration}}',
        '• خلاف ورزی، منسوخی و نوٹس: {{termination_default_terms}}',
      ].join('\n');
  }
}

function buildDetailsBlockEn(profile: BankBusinessFieldProfile): string {
  switch (profile) {
    case 'bank_application':
      return [
        'BANK & ACCOUNT PARTICULARS:',
        '• Bank Name: {{bank_name}} | Branch: {{branch_name}}',
        '• Account Title / Business: {{account_title}} | Account No. / IBAN: {{account_number}}',
        '• Account / Facility Type: {{account_type}}',
        '• Specific Request / Purpose Details: {{request_details}}',
        '• Authorized Signatory / Nominee (if applicable): {{authorized_person_details}}',
      ].join('\n');
    case 'bank_account_agreement':
      return [
        'BANK ACCOUNT & OPERATING MANDATE DETAILS:',
        '• Bank Name: {{bank_name}} | Branch: {{branch_name}}',
        '• Account Title: {{account_title}} | Account No. / IBAN: {{account_number}}',
        '• Operating Authority: {{operating_authority}}',
        '• Initial / Agreed Contribution: PKR {{initial_contribution}}',
        '• Agreed Purpose & Accounting Terms: {{account_purpose}}',
      ].join('\n');
    case 'cheque':
      return [
        'CHEQUE & UNDERLYING TRANSACTION PARTICULARS:',
        '• Drawee Bank: {{bank_name}} | Branch & Account No.: {{branch_name}}',
        '• Cheque Number(s): {{cheque_number}} | Cheque Date: {{cheque_date}}',
        '• Cheque Amount: PKR {{cheque_amount}} (In Words: {{amount_in_words}})',
        '• Purpose of Transaction: {{transaction_purpose}}',
        '• Presentation & Dishonor Remedy Terms: {{default_conditions}}',
      ].join('\n');
    case 'loan':
      return [
        'LOAN, REPAYMENT SCHEDULE & SECURITY PARTICULARS:',
        '• Principal Loan Amount: PKR {{loan_amount}} | Disbursement Date: {{payment_date}}',
        '• Payment Method & Reference: {{payment_method}}',
        '• Total Repayment Period: {{repayment_period}} | Installment Amount: PKR {{installment_amount}}',
        '• Due Dates / Maturity Date: {{due_dates}}',
        '• Markup / Profit / Fee Terms (Editable, Subject to Applicable Law): {{markup_or_fee_terms}}',
        '• Security / Collateral / Guarantor Details: {{security_guarantee_details}}',
        '• Default Conditions: {{default_conditions}}',
        '• Final Settlement & Clearance: {{final_settlement_terms}}',
      ].join('\n');
    case 'partnership':
      return [
        'BUSINESS, CAPITAL & PARTNERSHIP SCHEDULE:',
        '• Business / Firm Name: {{business_name}} | Nature of Business: {{business_nature}}',
        '• Business Address: {{business_address}}',
        '• Investment by Partner 1: PKR {{partner1_investment}} | Investment by Partner 2: PKR {{partner2_investment}}',
        '• Profit Sharing Ratio: {{profit_sharing_ratio}} | Loss Sharing Ratio: {{loss_sharing_ratio}}',
        '• Business Responsibilities: {{business_responsibilities}}',
        '• Bank Account Operating Authority: {{bank_operating_authority}}',
        '• Partnership Duration: {{partnership_duration}}',
        '• Exit & Dissolution Conditions: {{exit_dissolution_conditions}}',
      ].join('\n');
    case 'investment':
      return [
        'BUSINESS INVESTMENT SCHEDULE:',
        '• Business / Project Name: {{business_name}} | Address: {{business_address}}',
        '• Investment Amount: PKR {{investment_amount}} | Ownership / Profit Share: {{ownership_profit_share}}',
        '• Investment Purpose: {{investment_purpose}}',
        '• Payment & Distribution Schedule: {{payment_schedule}}',
        '• Return & Audit Conditions: {{return_conditions}}',
        '• Risk & Loss Conditions: {{risk_loss_conditions}}',
        '• Exit & Buyout Conditions: {{exit_conditions}}',
      ].join('\n');
    case 'commercial_premises':
      return [
        'SHOP / OFFICE & COMMERCIAL TRANSACTION SCHEDULE:',
        '• Shop / Office / Business Name: {{business_name}}',
        '• Premises Address & Unit No.: {{premises_address}} | Area / Fixtures: {{premises_size}}',
        '• Total Rent / Sale / Goodwill Value: PKR {{total_amount}}',
        '• Advance / Security Deposit Paid: PKR {{advance_or_security}} | Remaining Balance: PKR {{remaining_balance}}',
        '• Payment Method & Due Date: {{payment_method}}',
        '• Commencement / Handover Date: {{start_date}} | Expiry / Completion Date: {{end_date}}',
        '• Annual Increment / Maintenance & Notice: {{increment_and_notice}}',
      ].join('\n');
    case 'receipt':
      return [
        'PAYMENT & FINANCIAL TRANSACTION SCHEDULE:',
        '• Total Agreed Amount: PKR {{total_amount}}',
        '• Amount Paid / Received: PKR {{amount_received}} | Remaining Balance: PKR {{remaining_balance}}',
        '• Payment Method: {{payment_method}} | Transaction / Cheque Reference: {{transaction_reference}}',
        '• Payment Date: {{payment_date}}',
        '• Purpose / Agreement Reference: {{transaction_purpose}}',
        '• Balance / Refund / Commission Terms: {{settlement_schedule}}',
      ].join('\n');
    case 'affidavit':
      return [
        'BUSINESS & DECLARATION PARTICULARS:',
        '• Business / Trade Name: {{business_name}}',
        '• Business Address: {{business_address}}',
        '• NTN / Registration / Bank Reference: {{business_registration_ntn}}',
        '• Declared Amount / Income / Investment / Loan: PKR {{declared_amount}}',
        '• Submitted To: {{submitted_to_authority}}',
        '• Specific Facts & Undertaking: {{declaration_facts}}',
      ].join('\n');
    default:
      return [
        'COMMERCIAL AGREEMENT SCHEDULE:',
        '• Business / Company Name: {{business_name}} | Address / Territory: {{business_address}}',
        '• Scope of Goods, Services, Rights or Confidentiality: {{commercial_scope}}',
        '• Contract Value / Price / Fee / Commission: {{contract_value}}',
        '• Payment Method & Schedule: {{payment_schedule}}',
        '• Duration & Renewal: {{contract_duration}}',
        '• Default, Cancellation & Termination Notice: {{termination_default_terms}}',
      ].join('\n');
  }
}

function getComplianceNoticeUr(docNature: BankBusinessDocNature): string {
  if (docNature === 'bank_application') {
    return 'قانونی و تعمیلی نوٹ: یہ محض صارف کی جانب سے متعلقہ بینک برانچ میں جمع کرانے کے لیے درخواست کا مسودہ ہے؛ یہ کسی بینک کی طرف سے جاری کردہ سرکاری فارم، منظوری، مہر یا لیٹر ہیڈ نہیں ہے۔ اکاؤنٹ، قرض، NOC یا تبدیلیِ دستخط کی حتمی منظوری مکمل طور پر متعلقہ بینک کی پالیسی، KYC/AML تصدیق اور اسٹیٹ بینک/قانونی ضوابط کے تابع ہوگی۔';
  }
  if (docNature === 'affidavit_declaration') {
    return 'قانونی نوٹ: یہ ایک نجی بیانِ حلفی / اعلان کا مسودہ ہے جو فریق کے ذاتی علم و اقرار پر مبنی ہے۔ اس کے قانونی نفاذ کے لیے مجاز ای اسٹامپ پیپر اور اوتھ کمشنر / نوٹری پبلک سے باقاعدہ تصدیق ضروری ہو سکتی ہے اور یہ کسی بینک یا سرکاری ادارے کی باضابطہ منظوری کا متبادل نہیں ہے۔';
  }
  return 'قانونی و تعمیلی نوٹ: یہ فریقین کے مابین ایک نجی قانونی معاہدہ ہے۔ یہ کسی بینک کی جاری کردہ دستاویز نہیں اور نہ ہی بینک منظوری، ٹیکس/رجسٹریشن یا قانونی ضوابط کا متبادل ہے۔ منافع، مارک اپ، فیس یا کمیشن کی تمام شرائط قابلِ ترمیم اور پاکستان کے رائج الوقت قوانین کے تابع ہیں۔';
}

function getComplianceNoticeEn(docNature: BankBusinessDocNature): string {
  if (docNature === 'bank_application') {
    return 'LEGAL & COMPLIANCE NOTICE: This draft is solely a customer-initiated application/request for submission to the concerned bank branch and is NOT an official bank-issued document, bank approval, stamp, or letterhead. All approvals, account changes, financing facilities, and NOCs remain strictly subject to the bank’s internal policies, KYC/AML verification, and applicable regulatory requirements.';
  }
  if (docNature === 'affidavit_declaration') {
    return 'LEGAL & COMPLIANCE NOTICE: This is a private affidavit/declaration draft prepared for execution by the Deponent. Where required by law or receiving authority, it must be printed on appropriate e-stamp paper and attested by an Oath Commissioner / Notary Public. It does not substitute for bank approval or statutory filings.';
  }
  return 'LEGAL & COMPLIANCE NOTICE: This is a private bilateral/commercial legal agreement between the executing parties. It is NOT a bank-issued instrument and does not replace bank approval, regulatory clearances, or statutory registration. All profit, markup, fee, and commission terms remain editable and strictly subject to applicable law and mutual written consent.';
}

export function compileBankBusinessAgreementTemplate(
  spec: BankBusinessAgreementSpec
): LegalFormTemplate {
  const fields = buildBankBusinessModuleFields(
    spec.serialCode.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    spec.profile,
    spec.roles,
    spec.extraFields || []
  );

  const natureBannerUr =
    spec.docNature === 'bank_application'
      ? 'درخواست برائے متعلقہ بینک برانچ (صارف کا مسودہ — غیر بینک جاری کردہ)'
      : spec.docNature === 'affidavit_declaration'
      ? 'نجی بیانِ حلفی / کاروباری اعلان نامہ'
      : 'نجی قانونی و کاروباری معاہدہ';

  const natureBannerEn =
    spec.docNature === 'bank_application'
      ? 'CUSTOMER APPLICATION TO BANK BRANCH (CLIENT DRAFT — NOT BANK-ISSUED)'
      : spec.docNature === 'affidavit_declaration'
      ? 'PRIVATE BUSINESS AFFIDAVIT / SOLEMN DECLARATION'
      : 'PRIVATE COMMERCIAL & FINANCIAL LEGAL AGREEMENT';

  const partyBlockUr = spec.roles.isSingleParty
    ? [
        `${spec.roles.p1Ur}:`,
        `نام: {{party1_name}} ولد / زوجہ {{party1_father}}، شناختی کارڈ نمبر: {{party1_cnic}}، موبائل: {{party1_mobile}}، پتہ: {{party1_address}}`,
      ].join('\n')
    : [
        `فریقِ اول (${spec.roles.p1Ur}):`,
        `نام: {{party1_name}} ولد / زوجہ {{party1_father}}، شناختی کارڈ نمبر: {{party1_cnic}}، موبائل: {{party1_mobile}}، پتہ: {{party1_address}}`,
        '',
        `فریقِ دوم (${spec.roles.p2Ur || 'فریقِ دوم'}):`,
        `نام: {{party2_name}} ولد / زوجہ {{party2_father}}، شناختی کارڈ نمبر: {{party2_cnic}}، موبائل: {{party2_mobile}}، پتہ: {{party2_address}}`,
      ].join('\n');

  const partyBlockEn = spec.roles.isSingleParty
    ? [
        `${spec.roles.p1En.toUpperCase()}:`,
        `Name: {{party1_name}}, S/o / D/o / W/o: {{party1_father}}, CNIC No.: {{party1_cnic}}, Mobile: {{party1_mobile}}, Address: {{party1_address}}`,
      ].join('\n')
    : [
        `FIRST PARTY (${spec.roles.p1En.toUpperCase()}):`,
        `Name: {{party1_name}}, S/o / D/o / W/o: {{party1_father}}, CNIC No.: {{party1_cnic}}, Mobile: {{party1_mobile}}, Address: {{party1_address}}`,
        '',
        `SECOND PARTY (${(spec.roles.p2En || 'Second Party').toUpperCase()}):`,
        `Name: {{party2_name}}, S/o / D/o / W/o: {{party2_father}}, CNIC No.: {{party2_cnic}}, Mobile: {{party2_mobile}}, Address: {{party2_address}}`,
      ].join('\n');

  const numberedClausesUr = spec.clausesUr.map((c, i) => `${i + 1}. ${c}`).join('\n');
  const numberedClausesEn = spec.clausesEn.map((c, i) => `${i + 1}. ${c}`).join('\n');

  const signaturesUr =
    spec.profile === 'bank_application'
      ? [
          'مورخہ: {{execution_date}} | مقام: {{execution_city}}',
          '',
          `دستخط ${spec.roles.p1Ur}: _______________________`,
          'نام: {{party1_name}} | شناختی کارڈ: {{party1_cnic}} | موبائل: {{party1_mobile}}',
        ].join('\n')
      : spec.roles.isSingleParty
      ? [
          'تصدیق / حلف نامہ:',
          'بمقام {{execution_city}} مورخہ {{execution_date}} تصدیق کی جاتی ہے کہ مندرجہ بالا تمام بیانات میرے علم و یقین کے مطابق درست ہیں اور کوئی امر مخفی نہیں رکھا گیا۔',
          '',
          `دستخط و نشانِ انگوٹھا ${spec.roles.p1Ur}: _______________________`,
          'نام: {{party1_name}} | شناختی کارڈ: {{party1_cnic}}',
          '',
          'گواہ نمبر 1: {{witness1_name}} | شناختی کارڈ: {{witness1_cnic}} | دستخط: _______________',
          'گواہ نمبر 2: {{witness2_name}} | شناختی کارڈ: {{witness2_cnic}} | دستخط: _______________',
        ].join('\n')
      : [
          'مورخہ: {{execution_date}} | مقامِ تحریر: {{execution_city}}',
          '',
          `فریقِ اول (${spec.roles.p1Ur}) دستخط و انگوٹھا: ___________________    فریقِ دوم (${spec.roles.p2Ur || 'فریقِ دوم'}) دستخط و انگوٹھا: ___________________`,
          'نام: {{party1_name}} ({{party1_cnic}})                      نام: {{party2_name}} ({{party2_cnic}})',
          '',
          'گواہ نمبر 1: {{witness1_name}} | شناختی کارڈ: {{witness1_cnic}} | دستخط: _______________',
          'گواہ نمبر 2: {{witness2_name}} | شناختی کارڈ: {{witness2_cnic}} | دستخط: _______________',
        ].join('\n');

  const signaturesEn =
    spec.profile === 'bank_application'
      ? [
          'Date: {{execution_date}} | Place: {{execution_city}}',
          '',
          `Signature of ${spec.roles.p1En}: _______________________`,
          'Name: {{party1_name}} | CNIC: {{party1_cnic}} | Contact: {{party1_mobile}}',
        ].join('\n')
      : spec.roles.isSingleParty
      ? [
          'VERIFICATION:',
          'Verified on oath at {{execution_city}} on {{execution_date}} that the contents of this affidavit/declaration are true and correct to the best of my knowledge and belief and nothing material has been concealed.',
          '',
          `Signature & Thumb Impression of ${spec.roles.p1En}: _______________________`,
          'Name: {{party1_name}} | CNIC: {{party1_cnic}}',
          '',
          'Witness 1: {{witness1_name}} | CNIC: {{witness1_cnic}} | Signature: _______________',
          'Witness 2: {{witness2_name}} | CNIC: {{witness2_cnic}} | Signature: _______________',
        ].join('\n')
      : [
          'IN WITNESS WHEREOF, the parties have signed and executed this instrument at {{execution_city}} on {{execution_date}} in the presence of the marginal witnesses below.',
          '',
          `First Party (${spec.roles.p1En}): _______________________    Second Party (${spec.roles.p2En || 'Second Party'}): _______________________`,
          'Name: {{party1_name}} | CNIC: {{party1_cnic}}               Name: {{party2_name}} | CNIC: {{party2_cnic}}',
          '',
          'Witness 1: {{witness1_name}} | CNIC: {{witness1_cnic}} | Signature: _______________',
          'Witness 2: {{witness2_name}} | CNIC: {{witness2_cnic}} | Signature: _______________',
        ].join('\n');

  const headerPrefixUr =
    spec.profile === 'bank_application'
      ? [
          'بخدمت جناب برانچ منیجر صاحب،',
          '{{bank_name}}، {{branch_name}}',
          `موضوع: ${spec.titleUr}`,
        ].join('\n')
      : `${spec.titleUr}\n(${natureBannerUr})`;

  const headerPrefixEn =
    spec.profile === 'bank_application'
      ? [
          'To,',
          'The Branch Manager,',
          '{{bank_name}}, {{branch_name}}',
          `SUBJECT: ${spec.title.toUpperCase()}`,
        ].join('\n')
      : `${spec.title.toUpperCase()}\n(${natureBannerEn})`;

  const bodyUr = [
    headerPrefixUr,
    'تاریخ: {{execution_date}} | مقام: {{execution_city}} | حوالہ / اسٹامپ: {{stamp_paper_no}}',
    '══════════════════════════════════════════════════════════════',
    partyBlockUr,
    '',
    spec.preambleUr,
    '',
    buildDetailsBlockUr(spec.profile),
    '',
    'شرائط و ضوابط / اہم نکات:',
    numberedClausesUr,
    `${spec.clausesUr.length + 1}. تصفیہ تنازعہ و عدالتی دائرہ اختیار: کسی بھی اختلاف کی صورت میں فریقین پہلے باہمی مذاکرات یا ثالثی کے ذریعے حل نکالیں گے، بصورتِ دیگر {{jurisdiction_city}} کی مجاز عدالت کو سماعت کا اختیار حاصل ہوگا۔`,
    'اضافی / مقامی شرائط (اگر درج ہوں): {{special_conditions}}',
    '',
    spec.closingUr ||
      'لہٰذا یہ دستاویز بقائمی ہوش و حواس بلا جبر و اکراہ تحریر و تکمیل کر دی گئی تاکہ سند رہے اور بوقتِ ضرورت کام آئے۔',
    '',
    signaturesUr,
    '',
    '──────────────────────────────────────────────────────────────',
    getComplianceNoticeUr(spec.docNature),
  ].join('\n');

  const bodyEn = [
    headerPrefixEn,
    'Date: {{execution_date}} | Place: {{execution_city}} | Stamp / Ref. No.: {{stamp_paper_no}}',
    '══════════════════════════════════════════════════════════════',
    partyBlockEn,
    '',
    spec.preambleEn,
    '',
    buildDetailsBlockEn(spec.profile),
    '',
    'TERMS, CONDITIONS & OPERATIVE CLAUSES:',
    numberedClausesEn,
    `${spec.clausesEn.length + 1}. Dispute Resolution & Jurisdiction: Any dispute arising out of or in connection with this instrument shall first be resolved amicably through mutual discussion or arbitration under applicable law, failing which the courts of {{jurisdiction_city}} shall have jurisdiction.`,
    'Additional / Jurisdiction-Specific Clauses (if any): {{special_conditions}}',
    '',
    spec.closingEn ||
      'Executed voluntarily, with free consent and full legal capacity, after reading and understanding all terms.',
    '',
    signaturesEn,
    '',
    '──────────────────────────────────────────────────────────────',
    getComplianceNoticeEn(spec.docNature),
  ].join('\n');

  const variants: PropertyTemplateVariant[] = [
    {
      id: `${spec.id}-ur`,
      label: 'Standard Urdu Legal Draft',
      label_ur: 'مکمل اردو قانونی مسودہ (پہلے سے منتخب)',
      language: 'ur',
      body_text: bodyUr,
      is_default: true,
    },
    {
      id: `${spec.id}-en`,
      label: 'Standard English Legal Draft',
      label_ur: 'مکمل انگریزی قانونی مسودہ',
      language: 'en',
      body_text: bodyEn,
      is_default: false,
    },
  ];

  return {
    id: spec.id,
    category_id: 'cat-bank-business',
    subcategory_id: '',
    title: spec.title,
    title_ur: spec.titleUr,
    description: spec.description,
    description_ur: spec.descriptionUr,
    language: 'ur',
    version: 1,
    is_active: true,
    workflow_status: 'published',
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    created_by_admin: true,
    fixed_legal_text: bodyUr,
    body_template_ur: bodyUr,
    body_template_en: bodyEn,
    default_template_lang: 'ur',
    template_variants: variants,
    fields,
    is_bank_business_module: true,
    bank_business_category_ids: spec.categories,
    bank_business_group: spec.group,
    bank_business_doc_nature: spec.docNature,
    serial_code: spec.serialCode,
    display_order: spec.displayOrder,
  };
}
