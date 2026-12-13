import {
  compileEmploymentHrTemplate,
  LABOUR_FORUM_OPTIONS,
  type EmploymentHrTemplateSeed,
} from './employmentHrModuleFields';
import type { LegalFormTemplate } from '../types';

const PART2_SEEDS: EmploymentHrTemplateSeed[] = [
  // =========================================================================
  // SECTION 4 (GROUP D): SALARY & FINANCIAL DOCUMENTS (10 Documents)
  // =========================================================================
  {
    id: 'tpl-emp-salary-slip',
    serialCode: 'EMP-D01',
    displayOrder: 36,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Salary Slip (Monthly Pay Statement)',
    title_ur: 'سیلری سلپ / ماہانہ تنخواہ پرچی (Salary Slip)',
    description:
      'Printable official monthly Salary Slip detailing basic pay, allowances, overtime, lawful deductions (tax/EOBI/advance), and net salary payable.',
    description_ur:
      'مکمل ماہانہ سیلری سلپ جس میں بنیادی تنخواہ، الاؤنسز، اوور ٹائم، قانونی کٹوتیاں اور خالص قابلِ ادائیگی تنخواہ درج ہو۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages Rules',
    subjectEn: 'Monthly Salary Slip / Pay Statement',
    subjectUr: 'ماہانہ سیلری سلپ (تنخواہ کا گوشوارہ)',
    openingEn:
      'This statement records the verified monthly salary earnings, allowances, lawful deductions, and net disbursement for {{employee_name}} for the pay period ending {{end_date}}.',
    openingUr:
      'یہ ماہانہ سیلری سلپ مورخہ {{end_date}} کو ختم ہونے والے ماہ کے لیے {{employee_name}} کی مجموعی تنخواہ، الاؤنسز، کٹوتیوں اور خالص ادائیگی کی تصدیق کرتی ہے۔',
    clausesEn: [
      'Gross Monthly Salary: Total gross salary package stands at {{salary_amount}}.',
      'Net Payable Disbursed: Net amount disbursed after verified deductions/additions is {{dues_amount}}.',
      'Statutory Compliance: Any deductions shown conform to applicable payment of wages rules and employee authorization.',
    ],
    clausesUr: [
      'مجموعی ماہانہ تنخواہ: مقررہ مجموعی تنخواہ {{salary_amount}} ہے۔',
      'خالص ادا شدہ رقم: تمام مصدقہ الاؤنسز اور قانونی کٹوتیوں کے بعد خالص قابلِ ادائیگی رقم {{dues_amount}} ہے۔',
      'قانونی مطابقت: تمام کٹوتیاں مروجہ اجرت ادائیگی قواعد اور ریکارڈ کے مطابق کی گئی ہیں۔',
    ],
    closingEn: 'Verify figures upon receipt and notify Accounts within 7 days in case of any discrepancy.',
    closingUr: 'وصولی پر تمام اندراجات کی جانچ کر لیں؛ کسی فرق کی صورت میں 7 یوم کے اندر اکاؤنٹس آفس کو مطلع کریں۔',
    detailsPlaceholderEn: 'Enter Month/Year, Basic Pay, House Rent, Medical/Conveyance, Overtime, Tax/EOBI/Advance deductions, and Bank/Cash mode.',
    detailsPlaceholderUr: 'مہینہ/سال، بنیادی تنخواہ، ہاؤس رینٹ، میڈیکل/کنوینس، اوور ٹائم، ٹیکس/ایڈوانس کٹوتی اور بینک/نقد تفصیل درج کریں۔',
  },
  {
    id: 'tpl-emp-salary-payment-receipt',
    serialCode: 'EMP-D02',
    displayOrder: 37,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Salary Payment Receipt',
    title_ur: 'رسید ادائیگی تنخواہ (Salary Payment Receipt)',
    description:
      'Signed wage disbursement acknowledgment receipt proving timely payment of monthly or weekly salary in cash, cheque, or bank transfer.',
    description_ur:
      'ماہانہ یا ہفتہ وار تنخواہ کی نقد، چیک یا بینک کے ذریعے وصولی کی باضابطہ دستخط شدہ رسید۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages Act',
    subjectEn: 'Salary Payment Acknowledgment Receipt',
    subjectUr: 'رسید وصولی تنخواہ',
    openingEn:
      'I, {{employee_name}} (CNIC: {{cnic}}), hereby acknowledge receipt of my salary payment of {{dues_amount}} from {{organization_name}} for the pay period ending {{end_date}}.',
    openingUr:
      'منکہ {{employee_name}} (شناختی کارڈ: {{cnic}}) اقرار و تصدیق کرتا/کرتی ہوں کہ مجھے {{organization_name}} سے مدتِ اختتام {{end_date}} کی تنخواہ مبلغ {{dues_amount}} مکمل وصول ہو گئی ہے۔',
    clausesEn: [
      'Acknowledgment of Receipt: The stated net wage amount has been received in full without coercion.',
      'Pay Rate Confirmation: Payment aligns with my agreed monthly salary of {{salary_amount}} and verified attendance.',
      'Record Copy: Executed in duplicate for employer payroll register and employee personal record.',
    ],
    clausesUr: [
      'وصولی کا اقرار: درج شدہ خالص تنخواہ مجھے مکمل طور پر اور بغیر کسی دباؤ کے وصول ہو چکی ہے۔',
      'مطابقتِ حساب: یہ ادائیگی میری مقررہ تنخواہ {{salary_amount}} اور مصدقہ حاضری کے مطابق ہے۔',
      'ریکارڈ کاپی: یہ رسید دو پرتوں میں آجر کے پے رول ریکارڈ اور ملازم کی سند کے لیے تحریر کی گئی۔',
    ],
    closingEn: 'Signed in confirmation of full salary receipt for the stated pay cycle.',
    closingUr: 'مذکورہ ماہ کی تنخواہ کی مکمل وصولی کی تصدیق میں دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify salary month, payment mode (Cash / Cheque No. / IBFT Ref), and date received.',
    detailsPlaceholderUr: 'تنخواہ کا مہینہ، ادائیگی کا ذریعہ (نقد / چیک نمبر / بینک ٹرانسفر حوالہ) اور تاریخِ وصولی لکھیں۔',
  },
  {
    id: 'tpl-emp-advance-salary-agreement',
    serialCode: 'EMP-D03',
    displayOrder: 38,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'contract',
    title: 'Advance Salary Agreement',
    title_ur: 'معاہدہ ایڈوانس تنخواہ (Advance Salary Agreement)',
    description:
      'Written agreement documenting advance salary disbursement to an employee along with agreed installment recovery schedule and separation adjustment clause.',
    description_ur:
      'ملازم کو ایڈوانس تنخواہ کی فراہمی اور آئندہ ماہانہ تنخواہ سے باہمی طے شدہ اقساط میں کٹوتی کا تحریری معاہدہ۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages Act & Contract Act, 1872',
    subjectEn: 'Advance Salary Disbursement & Adjustment Agreement',
    subjectUr: 'معاہدہ فراہمی و کٹوتی ایڈوانس تنخواہ',
    openingEn:
      'Whereas the Employee has requested a salary advance of {{dues_amount}} for personal necessity and the Employer agrees to disburse the same subject to agreed payroll adjustment.',
    openingUr:
      'چونکہ ملازم نے ذاتی ضرورت کے تحت مبلغ {{dues_amount}} بطور ایڈوانس تنخواہ طلب کی ہے اور ادارہ طے شدہ اقساط میں واپسی کی شرط پر یہ رقم فراہم کر رہا ہے۔',
    clausesEn: [
      'Advance Amount: The Employer advances {{dues_amount}} to the Employee (interest-free salary advance) acknowledged upon receipt.',
      'Payroll Deduction Schedule: The Employee expressly authorizes deduction from monthly salary ({{salary_amount}}) over the agreed schedule ({{notice_period}}), within lawful deduction limits.',
      'Separation Adjustment: In the event of resignation or termination prior to full adjustment, any unpaid advance balance may be adjusted against final dues.',
    ],
    clausesUr: [
      'ایڈوانس رقم: ادارہ ملازم کو بلاسود مبلغ {{dues_amount}} بطور ایڈوانس تنخواہ ادا کر رہا ہے جس کی وصولی کی تصدیق کی جاتی ہے۔',
      'کٹوتی کا شیڈول: ملازم باضابطہ اجازت دیتا ہے کہ یہ رقم ماہانہ تنخواہ ({{salary_amount}}) میں سے طے شدہ مدت ({{notice_period}}) اور قانونی حدود کے اندر منہا کی جائے۔',
      'ملازمت ختم ہونے پر تصفیہ: مکمل واپسی سے قبل ملازمت ختم ہونے کی صورت میں بقایا ایڈوانس حتمی واجبات سے ایڈجسٹ کیا جا سکے گا۔',
    ],
    closingEn: 'Signed willingly by both parties as a binding salary advance record.',
    closingUr: 'فریقین نے ایڈوانس تنخواہ اور واپسی کی شرائط پر اتفاق کر کے دستخط کر دیے۔',
    detailsPlaceholderEn: 'Specify exact monthly installment amount, start deduction month, and disbursement cheque/cash details.',
    detailsPlaceholderUr: 'ماہانہ قسط کی رقم، کٹوتی شروع ہونے کا مہینہ اور نقد/بینک ادائیگی کی تفصیل درج کریں۔',
  },
  {
    id: 'tpl-emp-salary-deduction-consent',
    serialCode: 'EMP-D04',
    displayOrder: 39,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Salary Deduction Consent (Written Authorization)',
    title_ur: 'تحریری رضامندی برائے تنخواہ کٹوتی (Salary Deduction Consent)',
    description:
      'Voluntary written employee consent authorizing a specific lawful deduction from wages (advance, loan installment, accommodation, transport, or verified benefit contribution).',
    description_ur:
      'ملازم کی جانب سے تنخواہ میں سے مخصوص قانونی کٹوتی (ایڈوانس، قرض قسط، رہائش، ٹرانسپورٹ یا فلاحی فنڈ) کی باضابطہ تحریری اجازت۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages Act',
    subjectEn: 'Employee Written Authorization for Salary Deduction',
    subjectUr: 'تنخواہ سے کٹوتی کی تحریری رضامندی',
    openingEn:
      'I, {{employee_name}} (CNIC: {{cnic}}), voluntarily authorize {{organization_name}} to make the specified lawful payroll deduction totaling {{dues_amount}} from my monthly salary ({{salary_amount}}).',
    openingUr:
      'منکہ {{employee_name}} (شناختی کارڈ: {{cnic}}) آزاد مرضی سے {{organization_name}} کو اجازت دیتا/دیتی ہوں کہ میری ماہانہ تنخواہ ({{salary_amount}}) میں سے درج ذیل قانونی مد میں مبلغ {{dues_amount}} کٹوتی کی جائے۔',
    clausesEn: [
      'Purpose & Cap: This authorization applies exclusively to the specific purpose and capped total amount ({{dues_amount}}) described below.',
      'Lawful Limits: Monthly deductions shall remain within statutory limits prescribed under applicable Payment of Wages laws.',
      'Cessation: Deductions shall automatically cease once the authorized amount is fully recovered.',
    ],
    clausesUr: [
      'مقصد و حدِ کٹوتی: یہ اجازت صرف ذیل میں درج مخصوص مقصد اور کل رقم ({{dues_amount}}) تک محدود ہے۔',
      'قانونی حدود: ماہانہ کٹوتی قابلِ اطلاق ادائیگی اجرت قانون کی مقرر کردہ حدود سے تجاوز نہیں کرے گی۔',
      'کٹوتی کا اختتام: مجاز رقم مکمل ہونے پر یہ کٹوتی خودکار طور پر بند ہو جائے گی۔',
    ],
    closingEn: 'Signed voluntarily without undue influence for payroll compliance.',
    closingUr: 'یہ تحریری رضامندی آزاد مرضی سے پے رول ریکارڈ کے لیے دستخط کر دی گئی۔',
    detailsPlaceholderEn: 'Specify exact reason (advance/transport/accommodation/benefit), monthly deduction amount, and number of months.',
    detailsPlaceholderUr: 'کٹوتی کی وجہ (ایڈوانس/ٹرانسپورٹ/رہائش/فنڈ)، ماہانہ کٹوتی رقم اور مہینوں کی تعداد درج کریں۔',
  },
  {
    id: 'tpl-emp-overtime-payment-record',
    serialCode: 'EMP-D05',
    displayOrder: 40,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Overtime Payment Record',
    title_ur: 'اوور ٹائم ادائیگی ریکارڈ (Overtime Payment Record)',
    description:
      'Verified overtime register sheet and payment receipt logging extra hours worked beyond normal shift hours and statutory overtime wages paid.',
    description_ur:
      'مقررہ ڈیوٹی سے زائد کام (اوور ٹائم) کے گھنٹوں، شرحِ اجرت اور ادائیگی کی تصدیق کا باضابطہ ریکارڈ۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Factories / Shops & Establishments Laws',
    subjectEn: 'Verified Overtime Hours & Payment Record',
    subjectUr: 'مصدقہ اوور ٹائم گھنٹے و ادائیگی ریکارڈ',
    openingEn:
      'This official Overtime Record documents authorized extra hours worked by {{employee_name}} ({{designation}}) during the period ending {{end_date}} and the overtime wages paid.',
    openingUr:
      'یہ باضابطہ ریکارڈ مورخہ {{end_date}} تک {{employee_name}} ({{designation}}) کے منظور شدہ زائد اوقاتِ کار (اوور ٹائم) اور ادا کردہ اوور ٹائم اجرت کی تصدیق کرتا ہے۔',
    clausesEn: [
      'Verified Overtime Wages: Total overtime payment calculated at applicable statutory/agreed overtime rate equals {{dues_amount}}.',
      'Supervisor Verification: Overtime hours listed below were duly authorized and verified from attendance logs.',
      'Payment Acknowledgment: Employee acknowledges receipt of verified overtime remuneration.',
    ],
    clausesUr: [
      'مصدقہ اوور ٹائم رقم: قابلِ اطلاق قانونی/طے شدہ شرح کے مطابق کل اوور ٹائم اجرت مبلغ {{dues_amount}} بنتی ہے۔',
      'سپروائزر تصدیق: ذیل میں درج اوور ٹائم گھنٹے مجاز افسر اور حاضری ریکارڈ سے تصدیق شدہ ہیں۔',
      'وصولی کی تصدیق: ملازم نے مذکورہ اوور ٹائم ادائیگی کی وصولی کی تصدیق کر دی ہے۔',
    ],
    closingEn: 'Countersigned by Supervisor/HR and Employee for statutory payroll record.',
    closingUr: 'سپروائزر/HR اور ملازم کے دستخط سے بطور مستند پے رول ریکارڈ محفوظ کیا گیا۔',
    detailsPlaceholderEn: 'List overtime dates, total extra hours, hourly overtime rate, and payment mode.',
    detailsPlaceholderUr: 'اوور ٹائم کی تاریخیں، کل زائد گھنٹے، فی گھنٹہ شرح اور ادائیگی کا طریقہ کار لکھیں۔',
  },
  {
    id: 'tpl-emp-bonus-payment-receipt',
    serialCode: 'EMP-D06',
    displayOrder: 41,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Bonus Payment Receipt (Annual / Festival / Performance Bonus)',
    title_ur: 'بونس ادائیگی رسید (Bonus Payment Receipt)',
    description:
      'Official receipt acknowledging disbursement of statutory/profit bonus, Eid/festival bonus, or performance bonus to an employee.',
    description_ur:
      'سالانہ، عید/تہوار یا کارکردگی بونس کی ادائیگی اور ملازم کی جانب سے وصولی کی باضابطہ رسید۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Standing Orders & Payroll Standards',
    subjectEn: 'Bonus Disbursement & Receipt',
    subjectUr: 'رسید ادائیگی و وصولی بونس',
    openingEn:
      'I, {{employee_name}} (CNIC: {{cnic}}), acknowledge receipt of Bonus payment amounting to {{dues_amount}} from {{organization_name}} for the period/occasion specified below.',
    openingUr:
      'منکہ {{employee_name}} (شناختی کارڈ: {{cnic}}) تصدیق کرتا/کرتی ہوں کہ مجھے {{organization_name}} کی جانب سے ذیل میں درج مد میں بونس مبلغ {{dues_amount}} وصول ہو گیا ہے۔',
    clausesEn: [
      'Bonus Category: Payment represents the declared Annual / Statutory Profit / Festival / Performance Bonus as detailed below.',
      'Separate from Base Pay: This bonus disbursement is recorded independently from regular monthly salary ({{salary_amount}}).',
      'Full Acknowledgment: Received cleanly via cash/cheque/bank transfer as specified.',
    ],
    clausesUr: [
      'بونس کی نوعیت: یہ ادائیگی سالانہ / قانونی منافع / عید یا کارکردگی بونس کی مد میں کی گئی ہے۔',
      'بنیادی تنخواہ سے الگ ریکارڈ: یہ بونس معمول کی ماہانہ تنخواہ ({{salary_amount}}) سے علیحدہ درج کیا گیا ہے۔',
      'مکمل وصولی: رقم نقد/چیک/بینک ٹرانسفر کے ذریعے مکمل وصول پا لی گئی۔',
    ],
    closingEn: 'Signed in confirmation of bonus disbursement.',
    closingUr: 'بونس کی وصولی کی تصدیق میں دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify bonus type (Eid/Annual/Profit/Performance), fiscal year, and payment mode/reference.',
    detailsPlaceholderUr: 'بونس کی قسم (عید/سالانہ/منافع/کارکردگی)، مالی سال اور ادائیگی حوالہ نمبر درج کریں۔',
  },
  {
    id: 'tpl-emp-loan-agreement',
    serialCode: 'EMP-D07',
    displayOrder: 42,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'contract',
    title: 'Employee Loan Agreement (Staff Welfare Loan)',
    title_ur: 'ملازم قرضہ معاہدہ (Employee Loan Agreement)',
    description:
      'Bilateral staff welfare loan contract specifying sanctioned principal amount, repayment installments, payroll recovery consent, and separation settlement terms.',
    description_ur:
      'ادارے کی جانب سے ملازم کو دیے جانے والے اسٹاف قرضے کا دوطرفہ معاہدہ مع اقساط کی تفصیل، تنخواہ سے کٹوتی اور ملازمت ختم ہونے پر تصفیہ۔',
    jurisdictionScope: 'Contract Act, 1872 & Applicable Payment of Wages Laws',
    subjectEn: 'Staff Welfare Loan Agreement',
    subjectUr: 'معاہدہ اسٹاف قرضہ ملازم',
    openingEn:
      'Whereas the Employee has applied for a staff loan of {{dues_amount}} and the Employer has sanctioned the loan strictly on the repayment terms set forth herein.',
    openingUr:
      'چونکہ ملازم نے مبلغ {{dues_amount}} اسٹاف قرضے کی درخواست دی ہے اور ادارے نے درج ذیل شرائطِ واپسی پر یہ قرض منظور کیا ہے۔',
    clausesEn: [
      'Sanctioned Loan: The Employer disburses principal loan of {{dues_amount}} (interest-free unless lawfully structured under company policy) to the Employee.',
      'Installment Repayment: The Employee authorizes regular monthly recovery from salary ({{salary_amount}}) over the agreed repayment tenure ({{notice_period}}).',
      'Balance Upon Separation: If employment ceases prior to full repayment, any remaining principal may be adjusted from final dues/gratuity/PF or repaid directly by the Employee.',
      'No Unauthorized Assignment: The Employee remains personally liable until full liquidation of the loan.',
    ],
    clausesUr: [
      'منظور شدہ قرض رقم: ادارہ ملازم کو مبلغ {{dues_amount}} بطور اسٹاف قرض فراہم کر رہا ہے۔',
      'ماہانہ اقساط میں واپسی: ملازم اجازت دیتا ہے کہ ماہانہ تنخواہ ({{salary_amount}}) سے طے شدہ مدت ({{notice_period}}) میں باقاعدہ اقساط منہا کی جائیں۔',
      'ملازمت ختم ہونے پر بقایا رقم: مکمل ادائیگی سے قبل ملازمت ختم ہونے پر بقایا قرض حتمی واجبات سے منہا ہوگا یا ملازم براہِ راست ادا کرے گا۔',
      'ذاتی ذمہ داری: قرض کی مکمل واپسی تک ملازم ذاتی طور پر ذمہ دار رہے گا۔',
    ],
    closingEn: 'Signed and witnessed by both parties.',
    closingUr: 'فریقین اور گواہان نے تمام شرائط پر اتفاق کر کے اس معاہدہ قرض پر دستخط کر دیے۔',
    detailsPlaceholderEn: 'Specify number of installments, monthly installment amount, guarantor (if any), and bank/cheque disbursement details.',
    detailsPlaceholderUr: 'اقساط کی کل تعداد، ماہانہ قسط رقم، ضامن (اگر ہو) اور چیک/بینک ادائیگی کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-loan-recovery-undertaking',
    serialCode: 'EMP-D08',
    displayOrder: 43,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Loan Recovery Undertaking',
    title_ur: 'اقرار نامہ / انڈرٹیکنگ واپسی قرض (Loan Recovery Undertaking)',
    description:
      'Formal employee undertaking guaranteeing timely repayment of an outstanding staff loan or salary advance, including post-separation repayment commitment.',
    description_ur:
      'ملازم کی جانب سے اسٹاف قرض یا ایڈوانس کی بروقت واپسی اور ملازمت چھوڑنے کی صورت میں بقایا رقم ادا کرنے کا تحریری اقرار نامہ۔',
    jurisdictionScope: 'Contract Act, 1872 & Corporate Payroll Policy',
    subjectEn: 'Undertaking for Repayment & Recovery of Employee Loan',
    subjectUr: 'اقرار نامہ برائے واپسی اسٹاف قرض',
    openingEn:
      'I, {{employee_name}}, S/o / D/o / W/o {{father_name}} (CNIC: {{cnic}}), solemnly undertake and confirm my liability to repay the staff loan/advance balance of {{dues_amount}} owed to {{organization_name}}.',
    openingUr:
      'منکہ {{employee_name}} ولد/زوجہ {{father_name}} (شناختی کارڈ: {{cnic}}) حلفیہ/تحریری اقرار کرتا/کرتی ہوں کہ میرے ذمہ {{organization_name}} کا قرض/ایڈوانس مبلغ {{dues_amount}} واجب الادا ہے۔',
    clausesEn: [
      'Payroll Deduction Authority: I authorize Accounts to deduct agreed monthly installments from my salary ({{salary_amount}}) during employment.',
      'Post-Exit Repayment Guarantee: Should I resign or leave service before full recovery, I unconditionally undertake to clear the unpaid balance within {{notice_period}} or allow adjustment against my final settlement.',
      'Legal Binding Effect: This undertaking shall serve as valid documentary proof of liability.',
    ],
    clausesUr: [
      'تنخواہ سے کٹوتی کا اختیار: میں اکاؤنٹس کو اجازت دیتا ہوں کہ دورانِ ملازمت میری تنخواہ ({{salary_amount}}) سے طے شدہ ماہانہ اقساط منہا کی جائیں۔',
      'بعد از ملازمت واپسی کی ضمانت: قبل از وقت ملازمت چھوڑنے کی صورت میں بقایا رقم میرے حتمی واجبات سے منہا ہوگی یا میں {{notice_period}} کے اندر براہِ راست ادا کروں گا۔',
      'قانونی سند: یہ اقرار نامہ مالی ذمہ داری کے مستند ثبوت کے طور پر قابلِ عمل ہوگا۔',
    ],
    closingEn: 'Executed freely with full awareness of repayment obligations.',
    closingUr: 'یہ اقرار نامہ مکمل ہوش و حواس اور آزاد مرضی سے تحریر و دستخط کر دیا گیا۔',
    detailsPlaceholderEn: 'Specify loan sanction date, original amount, balance remaining, and installment schedule.',
    detailsPlaceholderUr: 'قرض منظوری کی تاریخ، اصل رقم، باقی ماندہ رقم اور واپسی کی تاریخیں درج کریں۔',
  },
  {
    id: 'tpl-emp-final-dues-receipt',
    serialCode: 'EMP-D09',
    displayOrder: 44,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'financial_receipt',
    title: 'Final Dues Receipt (Full & Final Payment Voucher)',
    title_ur: 'حتمی واجبات ادائیگی رسید (Final Dues Receipt)',
    description:
      'Signed discharge receipt confirming actual payment and receipt of full and final settlement dues upon resignation, retirement, or termination.',
    description_ur:
      'استعفیٰ، ریٹائرمنٹ یا اختتامِ ملازمت پر تمام حتمی واجبات کی مکمل وصولی کی دستخط شدہ رسید۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages & Labour Laws',
    subjectEn: 'Full & Final Employment Dues Receipt',
    subjectUr: 'رسید مکمل وصولی حتمی واجباتِ ملازمت',
    openingEn:
      'I, {{employee_name}} (CNIC: {{cnic}}), formerly employed as {{designation}} from {{appointment_date}} to {{end_date}}, hereby acknowledge receipt of {{dues_amount}} from {{organization_name}} towards full and final settlement of all my employment dues.',
    openingUr:
      'منکہ {{employee_name}} (شناختی کارڈ: {{cnic}})، سابقہ عہدہ {{designation}} (مورخہ {{appointment_date}} تا {{end_date}})، اقرار کرتا/کرتی ہوں کہ مجھے {{organization_name}} سے تمام حتمی واجبات مبلغ {{dues_amount}} مکمل وصول ہو گئے ہیں۔',
    clausesEn: [
      'Complete Reconciliation: Payment covers unpaid salary, leave encashment, overtime, bonus, and admissible statutory benefits less verified recoveries.',
      'Verification of Realization: Receipt is subject to realization where paid by cheque/instrument.',
      'Closure of Financial Account: Upon realization, no further monetary dues remain outstanding against the Employer.',
    ],
    clausesUr: [
      'مکمل حساب کتاب: اس رقم میں بقایا تنخواہ، رخصت کی رقم، اوور ٹائم، بونس اور دیگر قانونی واجبات (بعد از مصدقہ کٹوتیاں) شامل ہیں۔',
      'چیک کی کلیئرنس: چیک یا بینک آلے کی صورت میں یہ رسید رقم کی اصل وصولی/کلیئرنس سے مشروط ہے۔',
      'حساب کی بندش: رقم کی وصولی کے بعد ادارے کے ذمہ مزید کوئی مالی بقایا باقی نہیں رہتا۔',
    ],
    closingEn: 'Signed in full acknowledgment of final dues payment.',
    closingUr: 'تمام حتمی واجبات کی مکمل وصولی کے اعتراف میں دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify cheque/IBFT number, bank name, itemized final breakup, and witness names if required.',
    detailsPlaceholderUr: 'چیک/بینک ٹرانسفر نمبر، بینک کا نام، واجبات کی تفصیل اور گواہان (اگر ہوں) درج کریں۔',
  },
  {
    id: 'tpl-emp-salary-arrears-application',
    serialCode: 'EMP-D10',
    displayOrder: 45,
    group: 'D',
    categoryIds: ['emp-salary'],
    profile: 'emp_salary',
    docFormat: 'employee_letter',
    title: 'Salary Arrears Application (Request for Unpaid / Pending Dues)',
    title_ur: 'درخواست برائے بقایا جاتِ تنخواہ (Salary Arrears Application)',
    description:
      'Formal employee application addressed to Management/HR/Accounts requesting prompt release of delayed salary, increment arrears, overtime, or pending allowances.',
    description_ur:
      'ملازم کی جانب سے رکی ہوئی تنخواہ، انکریمنٹ بقایا جات، اوور ٹائم یا واجب الادا الاؤنسز کی فوری ادائیگی کے لیے انتظامیہ/اکاؤنٹس کے نام درخواست۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages Act',
    subjectEn: 'Application for Release of Pending Salary / Arrears',
    subjectUr: 'درخواست برائے ادائیگی بقایا جاتِ تنخواہ و واجبات',
    openingEn:
      'With due respect, I bring to your kind notice that my earned salary / increment arrears / pending allowances amounting to {{dues_amount}} remain unpaid despite due service rendered.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ میری محنت سے کمائی گئی تنخواہ / انکریمنٹ بقایا جات / واجب الادا الاؤنسز مبلغ {{dues_amount}} تاحال ادا نہیں کیے گئے جس سے مجھے شدید مالی مشکلات درپیش ہیں۔',
    clausesEn: [
      'Details of Pending Period: My agreed monthly salary is {{salary_amount}}, and the unpaid months/items are detailed below.',
      'Hardship & Timely Wages: Prompt payment of earned wages is essential for household sustenance and required under applicable labour laws.',
      'Amicable Request: I respectfully request release of the verified arrears within {{notice_period}} to resolve the matter amicably.',
    ],
    clausesUr: [
      'بقایا مدت کی تفصیل: میری مقررہ ماہانہ تنخواہ {{salary_amount}} ہے جبکہ عدمِ ادائیگی والے مہینوں اور مدات کی تفصیل ذیل میں درج ہے۔',
      'مالی دشواری: تنخواہ کی بروقت ادائیگی گھر کے اخراجات اور قابلِ اطلاق لیبر قوانین کے تحت میرا بنیادی حق ہے۔',
      'ادائیگی کی استدعا: مؤدبانہ التماس ہے کہ مصدقہ بقایا جات {{notice_period}} کے اندر ادا فرمائے جائیں۔',
    ],
    closingEn: 'Kindly direct Accounts Department to disburse my pending arrears at the earliest.',
    closingUr: 'استدعا ہے کہ شعبہ اکاؤنٹس کو میرے بقایا جات کی فوری ادائیگی کے احکامات جاری فرمائے جائیں۔',
    detailsPlaceholderEn: 'Specify unpaid months, increment effective date, unpaid allowances/overtime, and bank account details.',
    detailsPlaceholderUr: 'بقایا مہینے، انکریمنٹ کی تاریخ، بقایا الاؤنسز/اوور ٹائم اور بینک اکاؤنٹ تفصیل لکھیں۔',
  },

  // =========================================================================
  // SECTION 5 (GROUP E): LABOUR RIGHTS & COMPLAINTS (10 Documents)
  // =========================================================================
  {
    id: 'tpl-emp-unpaid-salary-complaint',
    serialCode: 'EMP-E01',
    displayOrder: 46,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Unpaid Salary Complaint (Authority under Payment of Wages Act)',
    title_ur: 'شکایت برائے عدمِ ادائیگی تنخواہ (اتھارٹی زیر ادائیگی اجرت ایکٹ)',
    description:
      'Formal complaint/claim before the Competent Authority under Payment of Wages Act / Labour Department for recovery of delayed, withheld, or unlawfully deducted wages.',
    description_ur:
      'تنخواہ روکنے، تاخیر یا غیر قانونی کٹوتی کے خلاف مجاز اتھارٹی (Payment of Wages) / محکمہ لیبر کے روبرو باضابطہ شکایت و دعویٰ۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Payment of Wages Act',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[1],
    subjectEn: 'Complaint / Claim for Recovery of Unpaid / Delayed Wages',
    subjectUr: 'شکایت و دعویٰ برائے وصولی رکی ہوئی / غیر ادا شدہ تنخواہ و اجرت',
    openingEn:
      'Most respectfully, the Complainant submits this formal claim for recovery of lawfully earned wages/salary withheld by the Respondent Employer in violation of applicable Payment of Wages laws.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ فریقِ مخالف (آجر) نے سائل کی محنت سے کمائی گئی تنخواہ/اجرت بغیر کسی قانونی جواز کے روک رکھی ہے جو قابلِ اطلاق ادائیگی اجرت قوانین کی صریح خلاف ورزی ہے۔',
    clausesEn: [
      'Employment Relationship: The Complainant served the Respondent as {{designation}} since {{appointment_date}} at agreed monthly wages of {{salary_amount}}.',
      'Withheld Wages: Despite regular attendance and written reminders, the Respondent has failed to pay earned wages totaling {{dues_amount}}.',
      'Jurisdiction: The establishment operates within {{jurisdiction_province}}, conferring lawful jurisdiction upon this Authority.',
      'Documentary Proof: Copies of Appointment Letter / Employee ID / Attendance / Bank Statements / Demand Letter are enclosed.',
    ],
    clausesUr: [
      'ملازمت کا تعلق: سائل مورخہ {{appointment_date}} سے فریقِ مخالف کے ہاں بطور {{designation}} ماہانہ تنخواہ {{salary_amount}} پر فرائض انجام دیتا رہا ہے۔',
      'غیر ادا شدہ اجرت: باقاعدہ حاضری اور تحریری تقاضوں کے باوجود فریقِ مخالف نے کل مبلغ {{dues_amount}} ادا نہیں کیے۔',
      'دائرہ اختیار: ادارہ {{jurisdiction_province}} کی حدود میں واقع ہے، لہٰذا اس فورم کو سماعت کا مکمل اختیار حاصل ہے۔',
      'دستاویزی ثبوت: تقرری نامہ / ملازم کارڈ / حاضری / بینک اسٹیٹمنٹ اور تحریری مطالبے کی نقول لف ہیں۔',
    ],
    closingEn:
      'It is respectfully prayed that the Respondent be summoned and directed to pay the withheld wages of {{dues_amount}} along with such lawful relief/compensation as this Authority deems just under applicable law.',
    closingUr:
      'استدعا ہے کہ فریقِ مخالف کو طلب کر کے مبلغ {{dues_amount}} بقایا اجرت مع قانونی دادرسی (جو مجاز اتھارٹی قانون کے مطابق مناسب سمجھے) دلوائی جائے۔',
    detailsPlaceholderEn: 'Specify exact unpaid months, dates of reminders sent, and supporting documents attached.',
    detailsPlaceholderUr: 'عدمِ ادائیگی والے مہینے، تحریری مطالبات کی تاریخیں اور منسلک ثبوتوں کی فہرست درج کریں۔',
  },
  {
    id: 'tpl-emp-illegal-termination-complaint',
    serialCode: 'EMP-E02',
    displayOrder: 47,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Illegal Termination Complaint / Grievance Petition (Labour Court / NIRC)',
    title_ur: 'شکایت و پٹیشن برائے غیر قانونی برطرفی (لیبر کورٹ / NIRC)',
    description:
      'Formal grievance/complaint challenging verbal or unlawful termination without notice, show cause, or due inquiry before competent Provincial Labour Court or NIRC (for ICT/trans-provincial establishments).',
    description_ur:
      'بغیر نوٹس، شوکاز یا قانونی انکوائری کے زبانی یا غیر قانونی برطرفی کے خلاف مجاز صوبائی لیبر کورٹ یا NIRC (وفاقی/بین الصوبائی) میں شکایت/پٹیشن۔',
    jurisdictionScope: 'Provincial Industrial Relations Acts / Federal IRA 2012 (NIRC for ICT & Trans-Provincial)',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[2],
    subjectEn: 'Grievance / Complaint Against Unlawful Termination of Service',
    subjectUr: 'شکایت و گریونس پٹیشن برخلاف غیر قانونی برطرفی',
    openingEn:
      'The Applicant respectfully challenges the arbitrary, verbal/unlawful termination of employment effected by the Respondent on {{end_date}} in disregard of mandatory statutory due process.',
    openingUr:
      'سائل فریقِ مخالف کی جانب سے مورخہ {{end_date}} کو بغیر کسی قانونی کارروائی، نوٹس یا انکوائری کے کی جانے والی غیر قانونی برطرفی کو چیلنج کرتا ہے۔',
    clausesEn: [
      'Service Background: The Applicant served continuously from {{appointment_date}} as {{designation}} drawing {{salary_amount}} per month.',
      'Violation of Due Process: No lawful Show Cause Notice, charge-sheet, or impartial domestic inquiry was conducted, nor were statutory termination formalities observed.',
      'Grievance Notice: A written grievance notice was served upon the Employer (or is enclosed as required under applicable Industrial Relations law).',
      'Jurisdiction Clarification: Filed before the competent Provincial Labour Court (or NIRC where the establishment is trans-provincial or in ICT).',
    ],
    clausesUr: [
      'سروس کا پس منظر: سائل مورخہ {{appointment_date}} سے بطور {{designation}} ماہانہ تنخواہ {{salary_amount}} پر مسلسل خدمات انجام دیتا رہا۔',
      'قانونی تقاضوں کی خلاف ورزی: برطرفی سے قبل کوئی شوکاز نوٹس، چارج شیٹ یا غیر جانبدار انکوائری نہیں کی گئی۔',
      'گریونس نوٹس: آجر کو قانون کے مطابق تحریری گریونس نوٹس بھجوایا جا چکا ہے (یا اس کی نقل لف ہے)۔',
      'دائرہ اختیار کی وضاحت: یہ درخواست صوبائی لیبر کورٹ (یا بین الصوبائی/اسلام آباد ادارے کی صورت میں NIRC) کے مجاز فورم پر دائر کی جا رہی ہے۔',
    ],
    closingEn:
      'It is respectfully prayed that the impugned termination be declared illegal and set aside, with reinstatement in service and back benefits / lawful dues ({{dues_amount}}) as admissible under law.',
    closingUr:
      'استدعا ہے کہ غیر قانونی برطرفی کو کالعدم قرار دے کر سائل کو ملازمت پر بحال کیا جائے اور بقایا مراعات/واجبات ({{dues_amount}}) قانون کے مطابق دلوائے جائیں۔',
    detailsPlaceholderEn: 'Detail circumstances of termination, date of grievance notice sent to employer, and witnesses/documents.',
    detailsPlaceholderUr: 'برطرفی کے حالات، آجر کو بھیجے گئے گریونس نوٹس کی تاریخ اور شواہد کی تفصیل درج کریں۔',
  },
  {
    id: 'tpl-emp-labour-dept-application',
    serialCode: 'EMP-E03',
    displayOrder: 48,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Labour Department Application (General Workers Welfare / Statutory Matter)',
    title_ur: 'درخواست بنام محکمہ لیبر (Labour Department Application)',
    description:
      'General formal application to Provincial Director Labour Welfare / Labour Officer regarding minimum wage enforcement, EOBI/Social Security registration, working hours, or service card issuance.',
    description_ur:
      'کم از کم اجرت، ای او بی آئی/سوشل سیکیورٹی اندراج، اوقاتِ کار، سروس کارڈ یا لیبر حقوق کے نفاذ کے لیے محکمہ لیبر کے نام درخواست۔',
    jurisdictionScope: 'Provincial Labour & Human Resource Departments / ICT Labour Office',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[0],
    subjectEn: 'Application to Labour Department for Enforcement of Statutory Labour Rights',
    subjectUr: 'درخواست بنام محکمہ لیبر برائے نفاذ قانونی حقوقِ محنت کش',
    openingEn:
      'I respectfully approach your good office to seek intervention and lawful compliance by the Respondent Employer under the applicable labour laws of {{jurisdiction_province}}.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ {{jurisdiction_province}} کے نافذالعمل لیبر قوانین کے تحت فریقِ مخالف ادارے سے قانونی حقوق کی پابندی کروانے کے لیے جناب کے دفتر سے رجوع کیا جا رہا ہے۔',
    clausesEn: [
      'Applicant Status: Working / worked at {{organization_name}} as {{designation}} since {{appointment_date}}.',
      'Statutory Non-Compliance: Specific violations (such as below-minimum wage, non-issuance of appointment letter/service card, excessive hours, or non-registration) are detailed below.',
      'Public & Worker Interest: Timely departmental action will ensure lawful protection of workers rights.',
    ],
    clausesUr: [
      'سائل کی حیثیت: سائل مورخہ {{appointment_date}} سے {{organization_name}} میں بطور {{designation}} منسلک ہے۔',
      'قانونی خلاف ورزیاں: ادارے کی جانب سے کم از کم اجرت، تقرری نامہ، اوقاتِ کار یا فلاحی اندراج کی خلاف ورزی کی تفصیل ذیل میں درج ہے۔',
      'محکمہ جاتی کارروائی کی ضرورت: محکمہ لیبر کی بروقت مداخلت سے محنت کشوں کے قانونی حقوق کا تحفظ یقینی ہوگا۔',
    ],
    closingEn: 'Kindly take cognizance of this application, summon the Employer, and ensure compliance with applicable labour laws.',
    closingUr: 'استدعا ہے کہ درخواست پر کارروائی کرتے ہوئے آجر کو طلب کیا جائے اور لیبر قوانین پر عملدرآمد یقینی بنایا جائے۔',
    detailsPlaceholderEn: 'Specify exact labour law issue (minimum wage, appointment letter, weekly off, EOBI/PESSI/SESSI, or dues).',
    detailsPlaceholderUr: 'مخصوص لیبر مسئلہ (کم از کم اجرت، تقرری نامہ، ہفتہ وار چھٹی، سوشل سیکیورٹی یا واجبات) واضح درج کریں۔',
  },
  {
    id: 'tpl-emp-workplace-harassment-complaint',
    serialCode: 'EMP-E04',
    displayOrder: 49,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Workplace Harassment Complaint (Inquiry Committee / Ombudsperson)',
    title_ur: 'شکایت برائے کام کی جگہ ہراسانی (انکوائری کمیٹی / محتسب)',
    description:
      'Confidential formal complaint under the Protection Against Harassment of Women at the Workplace Act, 2010 (and provincial adaptations) addressed to the Internal Inquiry Committee or Federal/Provincial Ombudsperson.',
    description_ur:
      'کام کی جگہ ہراسانی کے تحفظ کے قانون (2010 اور صوبائی قوانین) کے تحت اندرونی انکوائری کمیٹی یا وفاقی/صوبائی محتسب کے نام خفیہ شکایت۔',
    jurisdictionScope: 'Protection Against Harassment of Women at the Workplace Act, 2010 & Provincial Acts',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[4],
    subjectEn: 'Confidential Complaint Regarding Workplace Harassment',
    subjectUr: 'خفیہ شکایت بابت کام کی جگہ ہراسانی (Workplace Harassment)',
    openingEn:
      'I respectfully submit this confidential complaint under the Protection Against Harassment of Women at the Workplace law applicable in {{jurisdiction_province}} against the accused official/colleague detailed below.',
    openingUr:
      'نہایت ادب سے {{jurisdiction_province}} میں نافذ العمل تحفظِ ہراسانی بمقامِ کار قانون کے تحت ذیل میں درج فرد/عہدیدار کے خلاف خفیہ شکایت پیش کی جا رہی ہے۔',
    clausesEn: [
      'Chronology of Incidents: Specific dates, locations, words/acts of harassment, and intimidating/hostile work environment created are narrated below.',
      'Evidence & Witnesses: Copies of relevant messages, emails, CCTV/call references, and names of witnesses are enclosed/cited.',
      'Protection Against Retaliation: I request strict confidentiality and interim protection against victimization, hostile transfer, or retaliatory termination during inquiry.',
    ],
    clausesUr: [
      'واقعات کی تفصیل: ہراسانی کے مخصوص واقعات، تاریخیں، مقامات اور کام کے ماحول کو غیر محفوظ بنانے کی مکمل تفصیل ذیل میں درج ہے۔',
      'شواہد و گواہان: متعلقہ پیغامات، ای میلز، ریکارڈ اور گواہان کی تفصیلات لف/درج ہیں۔',
      'انتقامی کارروائی سے تحفظ: استدعا ہے کہ شکایت کو مکمل خفیہ رکھا جائے اور دورانِ انکوائری کسی انتقامی تبادلے یا برطرفی سے تحفظ دیا جائے۔',
    ],
    closingEn:
      'It is respectfully prayed that immediate inquiry proceedings be initiated under the law, interim workplace protection be granted, and appropriate lawful action be taken against the respondent.',
    closingUr:
      'استدعا ہے کہ قانون کے مطابق فوری انکوائری عمل میں لائی جائے، شکایت کنندہ کو مکمل تحفظ دیا جائے اور ذمہ دار کے خلاف قانونی کارروائی کی جائے۔',
    detailsPlaceholderEn: 'Specify accused name & designation, exact incident dates/times/locations, witnesses, and documentary proof.',
    detailsPlaceholderUr: 'ملزم کا نام و عہدہ، واقعات کی تاریخیں/مقامات، گواہان اور پیغامات/دستاویزی ثبوت درج کریں۔',
  },
  {
    id: 'tpl-emp-workplace-accident-report',
    serialCode: 'EMP-E05',
    displayOrder: 50,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Workplace Accident Report (Occupational Injury / Safety Incident)',
    title_ur: 'رپورٹ حادثہ بمقامِ کار (Workplace Accident Report)',
    description:
      'Official workplace accident & occupational injury report for HR, Labour Inspector, Social Security Institution, and Workmen Compensation documentation.',
    description_ur:
      'دورانِ ڈیوٹی پیش آنے والے حادثے یا چوٹ کی باضابطہ رپورٹ برائے HR، لیبر انسپکٹر، سوشل سیکیورٹی اور ورکمین کمپنسیشن ریکارڈ۔',
    jurisdictionScope: 'Provincial Factories / Occupational Safety & Health / Workmen Compensation Laws',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[5],
    subjectEn: 'Official Report of Workplace Accident / Occupational Injury',
    subjectUr: 'باضابطہ رپورٹ بابت حادثہ بمقامِ کار / دورانِ ڈیوٹی چوٹ',
    openingEn:
      'This official report records a workplace accident/injury occurring during the course of employment at {{organization_name}} on {{end_date}} involving {{employee_name}} ({{designation}}).',
    openingUr:
      'یہ باضابطہ رپورٹ مورخہ {{end_date}} کو {{organization_name}} میں دورانِ ڈیوٹی {{employee_name}} ({{designation}}) کو پیش آنے والے حادثے اور چوٹ کا مکمل ریکارڈ بیان کرتی ہے۔',
    clausesEn: [
      'Incident Particulars: Exact time, workstation/machinery involved, sequence of events, and nature of injury are recorded below.',
      'Immediate Medical Aid: First-aid rendered, hospital/clinic name, and medico-legal / doctor report details are noted.',
      'Witness & Safety Review: Statements of eyewitnesses and corrective occupational safety measures are attached/requested.',
    ],
    clausesUr: [
      'حادثے کی تفصیل: حادثے کا وقت، مقام/مشینری، اسباب اور لگنے والی چوٹ کی نوعیت ذیل میں واضح درج ہے۔',
      'فوری طبی امداد: ابتدائی طبی امداد، اسپتال کا نام اور میڈیکل رپورٹ کی تفصیلات منسلک ہیں۔',
      'گواہان و حفاظتی اقدامات: عینی شاہدین کے کوائف اور آئندہ حفاظتی اقدامات کی سفارشات شامل ہیں۔',
    ],
    closingEn: 'Submitted promptly for statutory record, medical coverage, and lawful occupational safety compliance.',
    closingUr: 'یہ رپورٹ قانونی اندراج، طبی سہولیات اور آئندہ حفاظتی اقدامات کے لیے فوری طور پر پیش کی جا رہی ہے۔',
    detailsPlaceholderEn: 'Specify date/time of accident, site/machine, injury extent, hospital name, and eyewitnesses.',
    detailsPlaceholderUr: 'حادثے کی تاریخ و وقت، مقام/مشینری، چوٹ کی تفصیل، اسپتال کا نام اور عینی شاہدین لکھیں۔',
  },
  {
    id: 'tpl-emp-compensation-claim',
    serialCode: 'EMP-E06',
    displayOrder: 51,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Workmen Compensation Claim Application (Occupational Injury / Disability)',
    title_ur: 'دعویٰ و درخواست معاوضہ حادثہ (Workmen Compensation Claim)',
    description:
      'Formal claim application before the Commissioner for Workmen Compensation / Employer for statutory medical reimbursement and injury/disability compensation arising out of employment.',
    description_ur:
      'دورانِ ملازمت حادثے، زخم یا معذوری پر قانونی معاوضے اور علاج کے اخراجات کے لیے کمشنر ورکمین کمپنسیشن کے نام درخواست۔',
    jurisdictionScope: 'Provincial / Federal Workmen Compensation Acts & Social Security Rules',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[5],
    subjectEn: 'Claim Application for Occupational Injury / Workmen Compensation',
    subjectUr: 'درخواست و دعویٰ معاوضہ بابت دورانِ ڈیوٹی حادثہ و چوٹ',
    openingEn:
      'The Claimant respectfully submits this claim for lawful compensation and medical expenses arising out of an accident occurring during and in the course of employment at {{organization_name}} on {{end_date}}.',
    openingUr:
      'سائل مورخہ {{end_date}} کو {{organization_name}} میں دورانِ ڈیوٹی پیش آنے والے حادثے اور چوٹ کے قانونی معاوضے اور طبی اخراجات کے لیے یہ درخواست پیش کرتا ہے۔',
    clausesEn: [
      'Course of Employment: The Claimant was performing official duties as {{designation}} earning {{salary_amount}} per month when the accident occurred.',
      'Medical Assessment: Hospital discharge summary, medical bills, and disability assessment certificate (where applicable) are enclosed.',
      'Claimed Compensation: Lawful compensation and medical expenses claimed amount to {{dues_amount}} subject to statutory verification.',
    ],
    clausesUr: [
      'دورانِ ڈیوٹی وقوعہ: حادثے کے وقت سائل بطور {{designation}} (تنخواہ {{salary_amount}}) اپنے دفتری/فیکٹری فرائض انجام دے رہا تھا۔',
      'طبی ریکارڈ: اسپتال کا ریکارڈ، علاج کے بل اور میڈیکل/معذوری سرٹیفکیٹ (اگر لاگو ہو) لف ہیں۔',
      'مطالبہ معاوضہ: سائل قانون کے تحت معاوضہ اور علاج اخراجات مبلغ {{dues_amount}} کا دعویدار ہے۔',
    ],
    closingEn: 'It is respectfully prayed that statutory compensation and admissible medical relief be awarded in favor of the Claimant.',
    closingUr: 'استدعا ہے کہ قابلِ اطلاق ورکمین کمپنسیشن قانون کے مطابق سائل کو قانونی معاوضہ اور علاج کے اخراجات دلوائے جائیں۔',
    detailsPlaceholderEn: 'Detail accident circumstances, medical board/doctor findings, disability percentage (if assessed), and treatment expenses.',
    detailsPlaceholderUr: 'حادثے کی تفصیل، میڈیکل رپورٹ/معذوری کی نوعیت، علاج کے اخراجات اور متعلقہ دستاویزات لکھیں۔',
  },
  {
    id: 'tpl-emp-rights-complaint',
    serialCode: 'EMP-E07',
    displayOrder: 52,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Employment Rights Complaint (Working Conditions / Leave / Benefits)',
    title_ur: 'شکایت برائے حقوقِ ملازمت (Employment Rights Complaint)',
    description:
      'Formal complaint regarding violation of statutory employment rights including denial of weekly rest, annual/maternity leave, safe workplace, or contract terms.',
    description_ur:
      'ہفتہ وار تعطیل، سالانہ یا زچگی رخصت، محفوظ ماحول یا معاہدہ ملازمت کی شرائط کی خلاف ورزی کے خلاف محکمہ لیبر/مجاز فورم میں شکایت۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[0],
    subjectEn: 'Complaint Regarding Violation of Statutory Employment Rights',
    subjectUr: 'شکایت بابت پامالی قانونی حقوقِ ملازمت',
    openingEn:
      'I respectfully submit this complaint highlighting persistent violations of statutory employment rights at {{organization_name}} affecting my service terms and workplace dignity.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ {{organization_name}} میں سائل کے قانونی حقوقِ ملازمت کی مسلسل خلاف ورزی کی جا رہی ہے جس کے تدارک کے لیے یہ شکایت پیش کی جا رہی ہے۔',
    clausesEn: [
      'Service Particulars: Employed since {{appointment_date}} as {{designation}} on {{employment_type}} basis.',
      'Violated Rights: Specific denial of statutory leave, rest intervals, overtime pay, written contract, or safe working environment is detailed below.',
      'Prior Internal Representation: Despite bringing these issues to management notice, no corrective action was taken.',
    ],
    clausesUr: [
      'ملازمتی کوائف: سائل مورخہ {{appointment_date}} سے بطور {{designation}} ({{employment_type}}) خدمات انجام دے رہا ہے۔',
      'حقوق کی خلاف ورزی: رخصت، آرام کے وقفے، اوور ٹائم، تحریری معاہدے یا محفوظ ماحول سے محرومی کی تفصیل ذیل میں درج ہے۔',
      'اندرونی نمائندگی: انتظامیہ کو آگاہ کرنے کے باوجود کوئی اصلاحی اقدام نہیں کیا گیا۔',
    ],
    closingEn: 'Kindly inquire into this complaint and issue binding directions to safeguard statutory employment rights.',
    closingUr: 'استدعا ہے کہ شکایت کی جانچ فرما کر سائل کے قانونی حقوقِ ملازمت کے تحفظ کے احکامات جاری کیے جائیں۔',
    detailsPlaceholderEn: 'Specify exact rights denied (annual/maternity leave, rest day, minimum wage, overtime, or safety) and dates.',
    detailsPlaceholderUr: 'پامال شدہ حقوق (رخصت، ہفتہ وار چھٹی، کم از کم اجرت، اوور ٹائم یا حفاظتی سہولیات) کی مکمل تفصیل درج کریں۔',
  },
  {
    id: 'tpl-emp-appeal-labour-decision',
    serialCode: 'EMP-E08',
    displayOrder: 53,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Appeal Against Labour Decision (Labour Appellate Tribunal / Appellate Forum)',
    title_ur: 'اپیل برخلاف فیصلہ لیبر کورٹ / اتھارٹی (Appeal Against Labour Decision)',
    description:
      'Structured draft memorandum of appeal challenging an order of a Labour Court or Payment of Wages Authority before the competent Appellate Tribunal/Court within statutory limitation.',
    description_ur:
      'لیبر کورٹ یا اتھارٹی کے فیصلے کے خلاف مجاز لیبر اپیلٹ ٹربیونل / اپیل فورم میں دائر کی جانے والی اپیل کا قانونی مسودہ۔',
    jurisdictionScope: 'Provincial Labour Appellate Tribunal / NIRC Full Bench (Federal/ICT)',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[6],
    subjectEn: 'Memorandum of Appeal Against Impugned Labour Order / Decision',
    subjectUr: 'میورینڈم آف اپیل برخلاف فیصلہ لیبر کورٹ / مجاز اتھارٹی',
    openingEn:
      'Being aggrieved by and dissatisfied with the impugned order/decision dated {{end_date}} in Case No. {{reference_number}}, the Appellant respectfully prefers this Appeal on facts and law.',
    openingUr:
      'مقدمہ نمبر {{reference_number}} میں صادر شدہ فیصلہ مورخہ {{end_date}} سے متاثر ہو کر اپیل کنندہ حقائق و قانون کی بنیاد پر یہ اپیل دائر کر رہا ہے۔',
    clausesEn: [
      'Jurisdiction & Limitation: This Appeal is filed before the competent appellate forum within the statutory limitation period prescribed under applicable labour law.',
      'Misreading of Evidence: The learned lower forum failed to properly appreciate material documentary and oral evidence placed on record.',
      'Legal Error: The impugned decision suffers from legal infirmities detailed in the grounds below and warrants interference in appeal.',
    ],
    clausesUr: [
      'دائرہ اختیار و معیاد: یہ اپیل قابلِ اطلاق لیبر قانون میں مقرر کردہ معیاد کے اندر مجاز اپیلٹ فورم کے روبرو دائر کی جا رہی ہے۔',
      'شہادت کا عدمِ جائزہ: ماتحت فورم نے ریکارڈ پر موجود اہم دستاویزی اور زبانی شہادتوں کا درست جائزہ نہیں لیا۔',
      'قانونی سقم: زیرِ اپیل فیصلہ ذیل میں درج قانونی وجوہات کی بنا پر کالعدم قرار دیے جانے کے قابل ہے۔',
    ],
    closingEn:
      'It is respectfully prayed that this Appeal be accepted, the impugned order dated {{end_date}} be set aside/modified, and lawful relief be granted to the Appellant.',
    closingUr:
      'استدعا ہے کہ اپیل ہٰذا منظور فرماتے ہوئے فیصلہ مورخہ {{end_date}} کالعدم / ترمیم کیا جائے اور اپیل کنندہ کو قانونی دادرسی عطا فرمائی جائے۔',
    detailsPlaceholderEn: 'Specify lower forum name, impugned order date, certified copy dates, and detailed legal grounds of appeal.',
    detailsPlaceholderUr: 'ماتحت عدالت/اتھارٹی کا نام، فیصلے کی تاریخ، مصدقہ نقل کی تاریخ اور اپیل کے تفصیلی قانونی نکات درج کریں۔',
  },
  {
    id: 'tpl-emp-labour-inspection-app',
    serialCode: 'EMP-E09',
    displayOrder: 54,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Application for Labour Inspection (Workplace Safety & Compliance)',
    title_ur: 'درخواست برائے لیبر انسپیکشن / معائنہ (Application for Labour Inspection)',
    description:
      'Formal request to the Labour Inspector / Provincial Labour Department for inspection of factory/establishment registers, safety equipment, wage sheets, or child/bonded labour compliance.',
    description_ur:
      'کارخانے یا تجارتی ادارے کے حاضری و اجرت رجسٹرز، حفاظتی انتظامات اور لیبر قوانین کی جانچ کے لیے لیبر انسپکٹر کے نام معائنہ درخواست۔',
    jurisdictionScope: 'Provincial Labour Inspection Regimes & ICT Labour Department',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[0],
    subjectEn: 'Application for Official Labour Inspection of Establishment',
    subjectUr: 'درخواست برائے سرکاری لیبر انسپیکشن (معائنہ ادارہ)',
    openingEn:
      'I respectfully request an official inspection of the workplace/establishment {{organization_name}} situated at {{organization_address}} to verify compliance with applicable labour and workplace safety laws.',
    openingUr:
      'مؤدبانہ استدعا ہے کہ {{organization_address}} پر واقع ادارے {{organization_name}} کا باضابطہ لیبر معائنہ کر کے لیبر و حفاظتی قوانین پر عملدرآمد کی جانچ کی جائے۔',
    clausesEn: [
      'Inspection Areas: Verification of wage registers, minimum wage compliance, working hours, fire/machine safety, and statutory worker records is urgently needed.',
      'Factual Observations: Specific workplace concerns and compliance gaps observed are detailed below.',
      'Lawful Action: Inspection report and necessary compliance notices may be issued in accordance with provincial/federal inspection rules.',
    ],
    clausesUr: [
      'معائنہ کے شعبے: اجرت رجسٹر، کم از کم تنخواہ، اوقاتِ کار، مشینری/آگ سے بچاؤ کے انتظامات اور قانونی ریکارڈ کی جانچ اشد ضروری ہے۔',
      'مشاہدہ کردہ نقائص: مقامِ کار پر موجود مخصوص خلاف ورزیوں کی تفصیل ذیل میں درج ہے۔',
      'قانونی اقدام: معائنہ رپورٹ مرتب کر کے مروجہ قواعد کے مطابق اصلاحی احکامات جاری کیے جائیں۔',
    ],
    closingEn: 'Kindly depute the concerned Labour Inspector for timely inspection and lawful compliance action.',
    closingUr: 'استدعا ہے کہ متعلقہ لیبر انسپکٹر کو فوری معائنہ اور قانونی کارروائی کی ہدایت جاری فرمائی جائے۔',
    detailsPlaceholderEn: 'Specify factory/shop location, approximate worker count, safety/wage issues observed, and preferred inspection details.',
    detailsPlaceholderUr: 'فیکٹری/ادارے کا پتہ، ملازمین کی اندازاً تعداد اور حفاظتی/اجرتی نقائص کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-reply-labour-notice',
    serialCode: 'EMP-E10',
    displayOrder: 55,
    group: 'E',
    categoryIds: ['emp-labour-rights'],
    profile: 'emp_labour',
    docFormat: 'labour_filing',
    title: 'Reply to Labour Department Notice (Employer / Management Response)',
    title_ur: 'جوابِ نوٹس محکمہ لیبر (Reply to Labour Department Notice)',
    description:
      'Formal employer/HR response to an inspection, compliance, or show-cause notice issued by the Provincial/Federal Labour Department with supporting payroll & compliance records.',
    description_ur:
      'صوبائی یا وفاقی محکمہ لیبر کی جانب سے جاری کردہ معائنہ یا شوکاز نوٹس کا ادارے/HR کی جانب سے دستاویزی ثبوتوں کے ساتھ باضابطہ جواب۔',
    jurisdictionScope: 'Provincial Labour Departments & Federal ICT Labour Authorities',
    defaultLabourForum: LABOUR_FORUM_OPTIONS[0],
    subjectEn: 'Formal Reply to Labour Department Notice No. {{reference_number}}',
    subjectUr: 'باضابطہ جواب بابت نوٹس محکمہ لیبر نمبر {{reference_number}}',
    openingEn:
      'With reference to your office Notice No. {{reference_number}} dated {{end_date}}, {{organization_name}} respectfully submits its compliance reply along with verified documentary records.',
    openingUr:
      'جناب کے دفتر سے جاری شدہ نوٹس نمبر {{reference_number}} مورخہ {{end_date}} کے حوالے سے {{organization_name}} اپنا مفصل و دستاویزی جواب پیش کرتا ہے۔',
    clausesEn: [
      'Commitment to Legal Compliance: The Organization strictly respects and complies with all applicable labour laws of {{jurisdiction_province}}.',
      'Point-Wise Clarification & Proof: Each observation/query raised in the Notice is answered below with attached copies of payroll sheets, attendance registers, and statutory receipts.',
      'Request for Personal Hearing: An authorized representative ({{concerned_officer}}) is available to appear and clarify any record if required.',
    ],
    clausesUr: [
      'قانون کی پاسداری: ادارہ {{jurisdiction_province}} کے تمام نافذ العمل لیبر قوانین کا مکمل احترام اور پابندی کرتا ہے۔',
      'نکتہ وار جواب و ثبوت: نوٹس میں اٹھائے گئے ہر نکتے کا مفصل جواب بمعہ پے رول، حاضری رجسٹر اور قانونی رسیدوں کی نقول ذیل میں پیش کیا جا رہا ہے۔',
      'ذاتی پیشی کی دستیابی: ضرورت پڑنے پر ادارے کے مجاز نمائندے ({{concerned_officer}}) اصل ریکارڈ کے ساتھ پیش ہونے کے لیے تیار ہیں۔',
    ],
    closingEn: 'It is respectfully requested that our compliance record be accepted and the Notice proceedings be kindly dropped/filed.',
    closingUr: 'استدعا ہے کہ پیش کردہ ریکارڈ و جواب قبول فرماتے ہوئے نوٹس کی کارروائی داخلِ دفتر فرمائی جائے۔',
    detailsPlaceholderEn: 'Specify notice points, attached compliance records (registers/EOBI/Social Security/wage receipts), and corrective steps taken.',
    detailsPlaceholderUr: 'نوٹس کے نکات، منسلک ریکارڈ (رجسٹرز/رسیدیں/پے رول) اور کیے گئے اصلاحی اقدامات کی تفصیل لکھیں۔',
  },

  // =========================================================================
  // SECTION 6 (GROUP F): HR & EMPLOYEE MANAGEMENT (12 Documents)
  // =========================================================================
  {
    id: 'tpl-emp-info-form',
    serialCode: 'EMP-F01',
    displayOrder: 56,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'Employee Information Form (Personnel Profile Sheet)',
    title_ur: 'ملازم معلومات فارم (Employee Information Form)',
    description:
      'Standard HR Employee Information Form capturing personal identity, emergency contacts, bank details, academic background, and prior experience.',
    description_ur:
      'HR ریکارڈ کے لیے ملازم کا مکمل معلوماتی فارم جس میں ذاتی کوائف، ہنگامی رابطہ، بینک اکاؤنٹ، تعلیم اور سابقہ تجربہ درج ہو۔',
    jurisdictionScope: 'Corporate HR Personnel File Standards of Pakistan',
    subjectEn: 'Employee Personal & Service Information Form',
    subjectUr: 'ملازم ذاتی و سروس معلومات فارم',
    openingEn:
      'This personnel profile form records verified personal, contact, academic, and payroll information of {{employee_name}} for the official HR file of {{organization_name}}.',
    openingUr:
      'یہ فارم {{organization_name}} کے سرکاری HR ریکارڈ کے لیے {{employee_name}} کے مصدقہ ذاتی، رابطہ، تعلیمی اور پے رول کوائف محفوظ کرنے کے لیے مرتب کیا گیا ہے۔',
    clausesEn: [
      'Accuracy Declaration: The Employee confirms that all personal, CNIC, address, and qualification particulars entered herein are accurate.',
      'Emergency & Nominee Details: Emergency contact person and next-of-kin particulars are recorded in the details section below.',
      'Update Obligation: The Employee shall promptly inform HR of any change in address, phone number, or marital status.',
    ],
    clausesUr: [
      'کوائف کی درستگی: ملازم تصدیق کرتا ہے کہ اس فارم میں درج تمام ذاتی، شناختی کارڈ اور تعلیمی کوائف بالکل درست ہیں۔',
      'ہنگامی رابطہ و نامزدگی: ہنگامی رابطہ نمبر، بلڈ گروپ اور قریبی عزیز کی تفصیل ذیل میں درج کی گئی ہے۔',
      'اپ ڈیٹ کی ذمہ داری: پتہ، موبائل نمبر یا ازدواجی حیثیت میں تبدیلی کی صورت میں ملازم فوری HR کو مطلع کرے گا۔',
    ],
    closingEn: 'Verified by HR and filed in the Employee Master Record.',
    closingUr: 'HR کی تصدیق کے بعد ملازم کی ماسٹر فائل میں محفوظ کر دیا گیا۔',
    detailsPlaceholderEn: 'Enter Date of Birth, Blood Group, Emergency Contact Name & Phone, Bank IBAN, Highest Qualification, and Previous Employer.',
    detailsPlaceholderUr: 'تاریخِ پیدائش، بلڈ گروپ، ہنگامی رابطہ نام و فون، بینک IBAN، تعلیمی قابلیت اور سابقہ ادارہ درج کریں۔',
  },
  {
    id: 'tpl-emp-registration-form',
    serialCode: 'EMP-F02',
    displayOrder: 57,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'Employee Registration Form (Onboarding & Statutory Enrollment)',
    title_ur: 'ملازم رجسٹریشن فارم (Employee Registration Form)',
    description:
      'Formal onboarding registration form enrolling a new employee into payroll, attendance biometrics, EOBI/Social Security (where applicable), and HR master register.',
    description_ur:
      'نئے ملازم کے پے رول، بائیومیٹرک حاضری، سوشل سیکیورٹی/EOBI (اگر لاگو ہو) اور HR ماسٹر رجسٹر میں باضابطہ اندراج کا فارم۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR & Statutory Register Compliance',
    subjectEn: 'New Employee Onboarding & Master Registration Form',
    subjectUr: 'نئے ملازم کا آن بورڈنگ و رجسٹریشن فارم',
    openingEn:
      'This registration form formally enrolls {{employee_name}} (CNIC: {{cnic}}) into the official Employee Register and HR records of {{organization_name}} effective {{appointment_date}}.',
    openingUr:
      'اس فارم کے ذریعے {{employee_name}} (شناختی کارڈ: {{cnic}}) کا مورخہ {{appointment_date}} سے {{organization_name}} کے سرکاری ملازمین رجسٹر اور HR ریکارڈ میں اندراج کیا جا رہا ہے۔',
    clausesEn: [
      'HR Master Enrollment: Assigned Employee Code, Department, and Designation ({{designation}}) are registered.',
      'Statutory & Payroll Enrollment: Bank account, NTN (if applicable), and EOBI/Provincial Social Security details (where applicable) are logged below.',
      'Document Checklist: Copies of CNIC, photos, degrees, and signed Appointment Letter have been collected.',
    ],
    clausesUr: [
      'HR ماسٹر اندراج: ملازم کوڈ، شعبہ اور عہدہ ({{designation}}) کا باضابطہ اندراج مکمل کر دیا گیا ہے۔',
      'پے رول و قانونی اندراج: بینک اکاؤنٹ، NTN (اگر ہو) اور EOBI/صوبائی سوشل سیکیورٹی (جہاں لاگو ہو) کی تفصیلات ذیل میں درج ہیں۔',
      'دستاویزات کی وصولی: شناختی کارڈ، تصاویر، تعلیمی اسناد اور دستخط شدہ تقرری نامہ وصول کر لیا گیا ہے۔',
    ],
    closingEn: 'Approved for payroll activation and issuance of Employee ID Card.',
    closingUr: 'پے رول ایکٹیویشن اور ایمپلائی آئی ڈی کارڈ کے اجراء کی منظوری دی جاتی ہے۔',
    detailsPlaceholderEn: 'Specify Employee ID, Biometric ID, EOBI/Social Security No. (if any), Bank Title/IBAN, and checklist of collected docs.',
    detailsPlaceholderUr: 'ایمپلائی آئی ڈی، بائیومیٹرک کوڈ، EOBI/سوشل سیکیورٹی نمبر (اگر ہو)، بینک IBAN اور وصول شدہ کاغذات درج کریں۔',
  },
  {
    id: 'tpl-emp-attendance-record',
    serialCode: 'EMP-F03',
    displayOrder: 58,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'Attendance Record (Monthly Time & Presence Summary)',
    title_ur: 'حاضری ریکارڈ شیٹ (Attendance Record)',
    description:
      'Verified monthly Employee Attendance & Punctuality Record summarizing working days, present days, approved leaves, late arrivals, absences, and overtime.',
    description_ur:
      'ملازم کا مصدقہ ماہانہ حاضری ریکارڈ جس میں کل ایامِ کار، حاضریاں، منظور شدہ رخصتیں، تاخیر، غیر حاضریاں اور اوور ٹائم درج ہو۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Shops & Factories Attendance Register Rules',
    subjectEn: 'Monthly Employee Attendance & Time Record',
    subjectUr: 'ماہانہ حاضری اور اوقاتِ کار کا ریکارڈ',
    openingEn:
      'This verified Attendance Record certifies the monthly attendance, punctuality, and leave summary of {{employee_name}} ({{designation}}) for the period ending {{end_date}}.',
    openingUr:
      'یہ مصدقہ حاضری ریکارڈ مورخہ {{end_date}} کو مکمل ہونے والے ماہ کے لیے {{employee_name}} ({{designation}}) کی حاضری، پابندیِ وقت اور رخصتوں کا خلاصہ بیان کرتا ہے۔',
    clausesEn: [
      'Payroll Verification Basis: Attendance figures documented below form the verified basis for monthly salary disbursement ({{salary_amount}}).',
      'Leave & Absence Reconciliation: Approved annual/casual/sick leaves and any unauthorized absences are segregated transparently.',
      'Audit Preservation: Retained in HR statutory register in compliance with applicable labour laws.',
    ],
    clausesUr: [
      'پے رول کی بنیاد: ذیل میں درج مصدقہ حاضری ریکارڈ ماہانہ تنخواہ ({{salary_amount}}) کی ادائیگی کی مستند بنیاد ہے۔',
      'رخصت و غیر حاضری کا فرق: منظور شدہ رخصتوں اور غیر حاضریوں کا اندراج الگ الگ واضح کیا گیا ہے۔',
      'قانونی تحفظِ ریکارڈ: یہ ریکارڈ لیبر قوانین کے تحت HR رجسٹر میں محفوظ رکھا جائے گا۔',
    ],
    closingEn: 'Verified by Departmental Supervisor and HR Department.',
    closingUr: 'شعبہ جاتی سپروائزر اور HR ڈیپارٹمنٹ کی تصدیق سے محفوظ کیا گیا۔',
    detailsPlaceholderEn: 'Enter Month/Year, Total Working Days, Present Days, Weekly Offs, Paid Leaves, Unpaid Absences, Late Count, and Overtime Hours.',
    detailsPlaceholderUr: 'مہینہ/سال، کل ایامِ کار، حاضری ایام، ہفتہ وار چھٹیاں، منظور شدہ رخصتیں، غیر حاضریاں اور اوور ٹائم گھنٹے لکھیں۔',
  },
  {
    id: 'tpl-emp-leave-application',
    serialCode: 'EMP-F04',
    displayOrder: 59,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'employee_letter',
    title: 'Leave Application (Annual / Casual / Sick / Maternity / Unpaid)',
    title_ur: 'درخواست برائے رخصت (Leave Application)',
    description:
      'Formal employee Leave Application for annual, casual, medical/sick, maternity, Hajj/Umrah, or emergency leave with backup duty arrangement.',
    description_ur:
      'سالانہ، اتفاقیہ، طبی/بیماری، زچگی، حج/عمرہ یا ہنگامی رخصت کے لیے ملازم کی باضابطہ درخواست مع متبادل ڈیوٹی انتظام۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Statutory Leave Rules & HR Policy',
    subjectEn: 'Application for Grant of Leave',
    subjectUr: 'درخواست برائے منظوری رخصت',
    openingEn:
      'With due respect, I request grant of leave from {{appointment_date}} to {{end_date}} due to the personal/medical reason explained below.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ ذیل میں درج ذاتی/طبی وجہ کی بنا پر مجھے مورخہ {{appointment_date}} تا {{end_date}} رخصت عنایت فرمائی جائے۔',
    clausesEn: [
      'Leave Type & Duration: Exact category of leave (Annual / Casual / Sick / Maternity / Unpaid) and total days are specified below.',
      'Work Continuity: During my absence, urgent tasks have been coordinated with my colleague/supervisor as noted below.',
      'Timely Resumption: I undertake to resume duty promptly upon expiry of sanctioned leave (and attach medical certificate if sick leave).',
    ],
    clausesUr: [
      'رخصت کی نوعیت و ایام: رخصت کی قسم (سالانہ / اتفاقیہ / طبی / زچگی / بلا تنخواہ) اور کل ایام ذیل میں واضح درج ہیں۔',
      'متبادل انتظامِ کار: میری غیر موجودگی میں ضروری دفتری امور متعلقہ ساتھی/سپروائزر کے سپرد کر دیے گئے ہیں۔',
      'بروقت حاضری: رخصت کے اختتام پر میں بروقت ڈیوٹی پر حاضر ہو جاؤں گا (اور طبی رخصت کی صورت میں میڈیکل سرٹیفکیٹ منسلک کروں گا)۔',
    ],
    closingEn: 'Kindly sanction the requested leave and oblige.',
    closingUr: 'استدعا ہے کہ میری مطلوبہ رخصت منظور فرمائی جائے۔ عین نوازش ہوگی۔',
    detailsPlaceholderEn: 'Specify leave type, total days, reason, backup colleague name, and emergency phone number during leave.',
    detailsPlaceholderUr: 'رخصت کی قسم، کل ایام، وجہ، متبادل ساتھی کا نام اور دورانِ رخصت رابطہ نمبر درج کریں۔',
  },
  {
    id: 'tpl-emp-leave-approval-letter',
    serialCode: 'EMP-F05',
    displayOrder: 60,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'employer_letter',
    title: 'Leave Approval Letter (Sanction Order)',
    title_ur: 'رخصت منظوری کا خط (Leave Approval Letter)',
    description:
      'Official HR Leave Sanction Letter approving paid/unpaid leave dates, updated leave balance, resumption date, and handover confirmation.',
    description_ur:
      'HR / انتظامیہ کی جانب سے ملازم کی رخصت کی باضابطہ منظوری، تنخواہ/بلا تنخواہ حیثیت، بقایا رخصت بیلنس اور واپسی کی تاریخ کا خط۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR & Leave Policy',
    subjectEn: 'Official Approval / Sanction of Leave',
    subjectUr: 'رخصت کی باضابطہ منظوری',
    openingEn:
      'With reference to your Leave Application, Management is pleased to approve your leave as specified below, subject to timely resumption of duty on {{end_date}}.',
    openingUr:
      'آپ کی درخواستِ رخصت کے حوالے سے مطلع کیا جاتا ہے کہ انتظامیہ نے درج ذیل تفصیل کے مطابق آپ کی رخصت منظور کر لی ہے؛ آپ مورخہ {{end_date}} کو دوبارہ ڈیوٹی پر حاضر ہوں گے۔',
    clausesEn: [
      'Sanctioned Leave Status: Approved as Paid / Unpaid leave per your verified leave ledger balance.',
      'Handover & Extension Rule: Ensure smooth handover prior to departure; any extension requires prior written approval.',
      'Resumption Reporting: Please report to HR/Line Manager immediately upon return to duty.',
    ],
    clausesUr: [
      'منظور شدہ حیثیت: یہ رخصت آپ کے مصدقہ لیو بیلنس کے مطابق بمعہ تنخواہ / بلا تنخواہ منظور کی جاتی ہے۔',
      'توسیع کا ضابطہ: روانگی سے قبل چارج حوالے کریں اور رخصت میں کسی بھی توسیع کے لیے پیشگی تحریری اجازت لازم ہوگی۔',
      'واپسی پر رپورٹ: رخصت مکمل ہونے پر فوری طور پر HR اور متعلقہ افسر کو جوائننگ رپورٹ دیں۔',
    ],
    closingEn: 'Approved and recorded in HR attendance & leave register.',
    closingUr: 'منظور کر کے HR حاضری و رخصت رجسٹر میں درج کر دیا گیا۔',
    detailsPlaceholderEn: 'Specify approved leave dates, leave category (Annual/Casual/Sick/Maternity), paid/unpaid status, and remaining balance.',
    detailsPlaceholderUr: 'منظور شدہ تاریخیں، رخصت کی قسم، بمعہ/بلا تنخواہ حیثیت اور بقایا رخصتوں کی تعداد درج کریں۔',
  },
  {
    id: 'tpl-emp-undertaking',
    serialCode: 'EMP-F06',
    displayOrder: 61,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'Employee Undertaking (Compliance, Conduct & Asset Custody)',
    title_ur: 'ملازم اقرار نامہ / انڈرٹیکنگ (Employee Undertaking)',
    description:
      'Formal Employee Undertaking affirming compliance with company policies, authentic credentials, workplace ethics, anti-harassment code, and custody of company property.',
    description_ur:
      'ملازم کا تحریری اقرار نامہ جس میں تعلیمی اسناد کی صداقت، دفتری ضابطہ اخلاق، انسدادِ ہراسانی اور کمپنی کے آلات/سامان کی ذمہ داری کا عہد شامل ہو۔',
    jurisdictionScope: 'Corporate HR Governance & Applicable Laws of Pakistan',
    subjectEn: 'Solemn Employee Compliance & Custody Undertaking',
    subjectUr: 'ملازم کا تحریری اقرار نامہ (انڈرٹیکنگ)',
    openingEn:
      'I, {{employee_name}}, S/o / D/o / W/o {{father_name}} (CNIC: {{cnic}}), appointed as {{designation}} in {{organization_name}}, solemnly execute this Undertaking.',
    openingUr:
      'منکہ {{employee_name}} ولد/زوجہ {{father_name}} (شناختی کارڈ: {{cnic}})، تعینات بطور {{designation}} در {{organization_name}}، یہ تحریری اقرار نامہ (انڈرٹیکنگ) دیتا/دیتی ہوں۔',
    clausesEn: [
      'Authenticity of Credentials: All CNIC, academic degrees, and experience certificates submitted by me are genuine and verifiable.',
      'Code of Conduct: I undertake to abide by company HR policies, punctuality, anti-harassment rules, and conflict-of-interest standards.',
      'Custody of Assets: I accept full responsibility for safe custody and timely return of any laptop, cash, vehicle, or equipment entrusted to me.',
    ],
    clausesUr: [
      'اسناد کی صداقت: میرے فراہم کردہ تمام شناختی، تعلیمی اور تجربہ سرٹیفکیٹس اصل اور مصدقہ ہیں۔',
      'ضابطہ اخلاق کی پابندی: میں ادارے کی HR پالیسی، پابندیِ وقت، انسدادِ ہراسانی قواعد اور دیانتداری کی مکمل پابندی کروں گا۔',
      'دفتری سامان کی حفاظت: میرے سپرد کیے گئے لیپ ٹاپ، نقدی، گاڑی یا دیگر آلات کی حفاظت اور بحفاظت واپسی میری مکمل ذمہ داری ہوگی۔',
    ],
    closingEn: 'Signed freely and submitted for inclusion in my HR personnel file.',
    closingUr: 'آزاد مرضی سے دستخط کر کے HR فائل کے لیے جمع کروا دیا گیا۔',
    detailsPlaceholderEn: 'Specify any specific asset custody, training bond terms (if applicable), or compliance clauses.',
    detailsPlaceholderUr: 'سپرد کردہ آلات کی تفصیل یا کوئی مخصوص پیشہ ورانہ/پالیسی شرائط درج کریں۔',
  },
  {
    id: 'tpl-emp-employee-confidentiality',
    serialCode: 'EMP-F07',
    displayOrder: 62,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'contract',
    title: 'Employee Confidentiality Agreement (HR & IT Data Access)',
    title_ur: 'ملازم معاہدہ رازداری و ڈیٹا تحفظ (Employee Confidentiality Agreement)',
    description:
      'HR onboarding confidentiality agreement specifically governing employee access to payroll, customer databases, passwords, financial records, and internal digital systems.',
    description_ur:
      'HR آن بورڈنگ معاہدہ رازداری جس میں پے رول، کسٹمر ڈیٹا بیس، پاس ورڈز اور ڈیجیٹل سسٹمز کے محفوظ استعمال کی شرائط شامل ہوں۔',
    jurisdictionScope: 'Contract Act, 1872 & Corporate IT/HR Security Policy',
    subjectEn: 'Employee Confidentiality & Information Security Agreement',
    subjectUr: 'ملازم معاہدہ رازداری و انفارمیشن سیکیورٹی',
    openingEn:
      'As an employee granted access to official IT accounts, HR/financial records, and client databases of {{organization_name}}, the Employee enters into this Confidentiality Agreement.',
    openingUr:
      '{{organization_name}} کے دفتری آئی ٹی سسٹمز، مالی/HR ریکارڈ اور کلائنٹ ڈیٹا بیس تک رسائی کے پیشِ نظر ملازم یہ معاہدہ رازداری طے کرتا ہے۔',
    clausesEn: [
      'Credential & System Security: Passwords, official emails, and software logins are personal and shall never be shared.',
      'Prohibition on Data Extraction: Copying customer lists, HR salaries, or trade secrets onto personal devices is strictly prohibited.',
      'Post-Exit Return & Survival: All digital access ceases on separation, while non-disclosure duties remain in force indefinitely.',
    ],
    clausesUr: [
      'لاگ اِن و سسٹم سیکیورٹی: دفتری ای میل، پاس ورڈز اور سافٹ ویئر اکاؤنٹس ذاتی ذمہ داری ہیں اور کسی سے شیئر نہیں کیے جائیں گے۔',
      'ڈیٹا نقل کرنے پر پابندی: کسٹمر فہرستیں، تنخواہ ریکارڈ یا تجارتی ڈیٹا ذاتی آلات پر محفوظ کرنا سخت ممنوع ہے۔',
      'بعد از ملازمت پابندی: ملازمت ختم ہونے پر تمام ڈیجیٹل رسائی ختم ہو جائے گی جبکہ رازداری کی پابندی بدستور برقرار رہے گی۔',
    ],
    closingEn: 'Signed and acknowledged at onboarding for HR and IT compliance.',
    closingUr: 'HR اور آئی ٹی سیکیورٹی کی تعمیل میں فریقین نے دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'List specific IT systems, ERP/CRM platforms, or departmental records accessed by the employee.',
    detailsPlaceholderUr: 'مخصوص آئی ٹی سسٹمز، ERP/CRM یا شعبہ جاتی ریکارڈز جن تک رسائی حاصل ہے درج کریں۔',
  },
  {
    id: 'tpl-emp-hr-policy-document',
    serialCode: 'EMP-F08',
    displayOrder: 63,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'HR Policy Document (Company Workplace & Service Rules)',
    title_ur: 'HR پالیسی دستاویز / دفتری ضوابط (HR Policy Document)',
    description:
      'Foundational company HR Policy Manual outline covering working hours, attendance, leave entitlements, payroll cycle, code of conduct, anti-harassment policy, and grievance procedure.',
    description_ur:
      'ادارے کی جامع HR پالیسی دستاویز جس میں اوقاتِ کار، حاضری، رخصتیں، تنخواہ شیڈول، ضابطہ اخلاق، انسدادِ ہراسانی اور شکایات کے ازالے کا طریقہ کار شامل ہو۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws & Corporate Governance',
    subjectEn: 'Official Human Resources (HR) Policy & Service Rules',
    subjectUr: 'ادارے کی باضابطہ HR پالیسی و سروس قواعد',
    openingEn:
      'This HR Policy Document establishes transparent, lawful, and fair workplace rules for all employees of {{organization_name}}, aligned with applicable labour laws of {{jurisdiction_province}}.',
    openingUr:
      'یہ HR پالیسی دستاویز {{organization_name}} کے تمام ملازمین کے لیے شفاف، منصفانہ اور {{jurisdiction_province}} کے قابلِ اطلاق لیبر قوانین سے ہم آہنگ دفتری ضوابط طے کرتی ہے۔',
    clausesEn: [
      'Working Hours, Attendance & Punctuality: Standard office timings, grace period, weekly rest day, and biometric/register logging rules apply uniformly.',
      'Leave Policy: Annual, casual, sick, and maternity leave entitlements are administered transparently per provincial/federal labour enactments.',
      'Compensation & Payroll: Salaries are disbursed on the designated monthly payday via bank transfer/payroll receipt with transparent pay slips.',
      'Workplace Ethics & Anti-Harassment: Zero tolerance applies to harassment, discrimination, bribery, or data theft, with a constituted Inquiry Committee.',
      'Grievance Redressal & Discipline: Employees have a right to fair hearing and structured grievance redressal prior to any adverse disciplinary order.',
    ],
    clausesUr: [
      'اوقاتِ کار و حاضری: مقررہ دفتری اوقات، ہفتہ وار تعطیل اور حاضری کے قواعد تمام عملے پر یکساں لاگو ہوں گے۔',
      'رخصت پالیسی: سالانہ، اتفاقیہ، طبی اور زچگی رخصتیں قابلِ اطلاق صوبائی/وفاقی لیبر قوانین کے مطابق شفاف طریقے سے دی جائیں گی۔',
      'تنخواہ و پے رول: تنخواہیں مقررہ ماہانہ تاریخ پر بینک ٹرانسفر/رسید اور سیلری سلپ کے ساتھ ادا کی جائیں گی۔',
      'دفتری اخلاقیات و انسدادِ ہراسانی: ہراسانی، امتیاز، بدعنوانی یا ڈیٹا چوری پر زیرو ٹالرنس پالیسی اور انکوائری کمیٹی قائم رہے گی۔',
      'شکایات و تادیبی عمل: ہر ملازم کو شفاف شنوائی اور شکایت کے ازالے کا مکمل قانونی حق حاصل ہوگا۔',
    ],
    closingEn: 'Approved by Executive Management and circulated for staff acknowledgment.',
    closingUr: 'اعلیٰ انتظامیہ سے منظور شدہ اور تمام عملے کی آگاہی و عملدرآمد کے لیے جاری کردہ۔',
    detailsPlaceholderEn: 'Specify office hours, payday date, annual/casual/sick leave counts, dress code, and Inquiry Committee contacts.',
    detailsPlaceholderUr: 'دفتری اوقات، تنخواہ کی تاریخ، سالانہ/اتفاقیہ/طبی رخصتوں کی تعداد اور انکوائری کمیٹی کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-disciplinary-action-notice',
    serialCode: 'EMP-F09',
    displayOrder: 64,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'employer_letter',
    title: 'Disciplinary Action Notice (Outcome of Inquiry / Penalty Order)',
    title_ur: 'تادیبی کارروائی نوٹس (Disciplinary Action Notice)',
    description:
      'Official HR Disciplinary Action Notice communicating the reasoned decision following a Show Cause Notice and fair inquiry (reprimand, withholding increment, or lawful penalty).',
    description_ur:
      'شوکاز نوٹس اور شفاف انکوائری کے بعد تادیبی فیصلے (سرزنش، انکریمنٹ روکنا یا قواعد کے مطابق کارروائی) کی اطلاع کا باضابطہ نوٹس۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Standing Orders & HR Discipline Rules',
    subjectEn: 'Notice of Disciplinary Action',
    subjectUr: 'نوٹس بابت فیصلہ تادیبی کارروائی',
    openingEn:
      'Following Show Cause Notice No. {{reference_number}}, review of your written reply, and findings of the inquiry proceedings, Management hereby communicates the following disciplinary order.',
    openingUr:
      'شوکاز نوٹس نمبر {{reference_number}}، آپ کے تحریری جواب اور انکوائری کارروائی کے نتائج کے جائزے کے بعد انتظامیہ درج ذیل تادیبی حکم جاری کرتی ہے۔',
    clausesEn: [
      'Summary of Findings: The established violation of company discipline/service rules is documented below.',
      'Disciplinary Measure Ordered: Proportionate action (written reprimand / probation extension / withholding increment / other lawful measure) is imposed effective {{end_date}}.',
      'Right of Representation: You may submit a written review representation to higher management within {{notice_period}} if aggrieved.',
    ],
    clausesUr: [
      'انکوائری کا خلاصہ: ثابت شدہ ضابطے کی خلاف ورزی کی تفصیل ذیل میں درج کی گئی ہے۔',
      'تادیبی حکم: متناسب قانونی اقدام (تحریری سرزنش / پروبیشن توسیع / انکریمنٹ روکنا وغیرہ) مورخہ {{end_date}} سے نافذ کیا جاتا ہے۔',
      'نظرثانی کا حق: اگر آپ اس فیصلے سے مطمئن نہ ہوں تو {{notice_period}} کے اندر اعلیٰ انتظامیہ کو تحریری نمائندگی پیش کر سکتے ہیں۔',
    ],
    closingEn: 'A copy of this order is placed on your service record. Strict future compliance is expected.',
    closingUr: 'اس حکم کی نقل آپ کے سروس ریکارڈ میں محفوظ کی جا رہی ہے؛ آئندہ مکمل پابندی کی توقع کی جاتی ہے۔',
    detailsPlaceholderEn: 'Specify inquiry date, proven charge, exact proportionate penalty imposed, and review authority.',
    detailsPlaceholderUr: 'انکوائری کی تاریخ، ثابت شدہ کوتاہی، عائد کردہ متناسب تادیبی اقدام اور نظرثانی افسر کا نام درج کریں۔',
  },
  {
    id: 'tpl-emp-performance-evaluation',
    serialCode: 'EMP-F10',
    displayOrder: 65,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'Employee Performance Evaluation (Appraisal & Review Form)',
    title_ur: 'ملازم کارکردگی جائزہ فارم (Employee Performance Evaluation)',
    description:
      'Structured annual or probation Employee Performance Appraisal Form rating job knowledge, quality, punctuality, teamwork, KPIs, training needs, and recommendations.',
    description_ur:
      'سالانہ یا پروبیشن کارکردگی جانچ کا جامع فارم جس میں پیشہ ورانہ مہارت، معیارِ کار، پابندیِ وقت، ٹیم ورک، اہداف اور سفارشات شامل ہوں۔',
    jurisdictionScope: 'Corporate HR Appraisal Standards of Pakistan',
    subjectEn: 'Employee Performance Appraisal & Review Record',
    subjectUr: 'ملازم کارکردگی جائزہ و اپریزل ریکارڈ',
    openingEn:
      'This Performance Evaluation formally assesses the professional performance, competencies, and goal achievement of {{employee_name}} ({{designation}}) for the review cycle ending {{end_date}}.',
    openingUr:
      'یہ کارکردگی جائزہ فارم مورخہ {{end_date}} کو مکمل ہونے والی مدت کے لیے {{employee_name}} ({{designation}}) کی پیشہ ورانہ صلاحیتوں، اہداف اور کارکردگی کا باضابطہ تجزیہ پیش کرتا ہے۔',
    clausesEn: [
      'Core Evaluation Criteria: Assessment covers Work Quality, Productivity/KPIs, Attendance & Punctuality, Teamwork, Communication, and Policy Compliance.',
      'Strengths & Development Plan: Key achievements, areas requiring coaching, and upcoming period objectives are recorded below.',
      'HR Recommendation: Supervisor recommendation regarding confirmation, increment, promotion, or Performance Improvement Plan (PIP) is noted.',
    ],
    clausesUr: [
      'جائزے کے بنیادی معیارات: کام کا معیار، اہداف کا حصول، حاضری و پابندیِ وقت، ٹیم ورک، ابلاغ اور ضابطہ اخلاق کا جائزہ شامل ہے۔',
      'خوبیاں اور بہتری کے شعبے: نمایاں کامیابیاں، تربیتی ضروریات اور آئندہ مدت کے اہداف ذیل میں درج کیے گئے ہیں۔',
      'سفارشات: سپروائزر کی جانب سے کنفرمیشن، سالانہ انکریمنٹ، ترقی یا بہتری پلان (PIP) کی سفارش درج ہے۔',
    ],
    closingEn: 'Discussed openly with the Employee and countersigned by Appraiser and HR.',
    closingUr: 'ملازم کے ساتھ مشاورت کے بعد جائزہ افسر اور HR کے دستخط سے محفوظ کیا گیا۔',
    detailsPlaceholderEn: 'Enter review period, KPI scores (1-5), key achievements, improvement goals, employee comments, and HR recommendation.',
    detailsPlaceholderUr: 'جائزہ مدت، کارکردگی اسکور (1 تا 5)، نمایاں کارنامے، بہتری کے نکات، ملازم کے تاثرات اور سفارش درج کریں۔',
  },
  {
    id: 'tpl-emp-clearance-form',
    serialCode: 'EMP-F11',
    displayOrder: 66,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'hr_record',
    title: 'Employee Clearance Form (Multi-Department Exit Checklist)',
    title_ur: 'ملازم کلیئرنس فارم (Employee Clearance Form)',
    description:
      'Structured multi-department exit checklist form capturing sign-offs from Reporting Manager, IT, Admin, Store/Inventory, Accounts/Finance, and HR prior to final settlement.',
    description_ur:
      'ملازمت چھوڑنے پر متعلقہ مینیجر، آئی ٹی، ایڈمن، اسٹور، اکاؤنٹس اور HR کے الگ الگ تصدیقی خانوں پر مشتمل جامع کلیئرنس فارم۔',
    jurisdictionScope: 'Corporate HR Exit & Internal Audit Standards',
    subjectEn: 'Multi-Department Employee Exit Clearance Form',
    subjectUr: 'شعبہ جاتی ملازم کلیئرنس فارم',
    openingEn:
      'This Clearance Form must be routed through all concerned departments of {{organization_name}} to verify handover of work, assets, and accounts before final settlement of {{employee_name}}.',
    openingUr:
      'یہ کلیئرنس فارم حتمی واجبات کے اجراء سے قبل {{employee_name}} کے چارج، دفتری سامان اور مالی حساب کتاب کی تصدیق کے لیے تمام متعلقہ شعبوں سے مکمل کروایا جائے گا۔',
    clausesEn: [
      'Line Department Handover: Pending files, client briefs, passwords, and active tasks handed over to designated successor.',
      'IT & Admin Clearance: Official laptop, email deactivation, access cards, office keys, SIM, and vehicle (if any) returned.',
      'Accounts & HR Clearance: Advance/loan ledger reconciled ({{dues_amount}}), exit interview completed, and final settlement authorized.',
    ],
    clausesUr: [
      'شعبہ جاتی چارج حوالگی: تمام زیرِ التواء فائلیں، کلائنٹ ریکارڈ اور ذمہ داریاں متعلقہ افسر کے حوالے کر دی گئیں۔',
      'آئی ٹی و ایڈمن کلیئرنس: لیپ ٹاپ، ای میل بندش، آفس کارڈ، چابیاں، سم اور گاڑی (اگر ہو) واپس وصول ہو چکی ہیں۔',
      'اکاؤنٹس و HR تصدیق: ایڈوانس/قرض کا حساب ({{dues_amount}}) مکمل اور ایگزٹ انٹرویو و حتمی تصفیہ منظور کیا گیا۔',
    ],
    closingEn: 'Submit completed form with all departmental signatures to HR for release of final dues.',
    closingUr: 'تمام شعبوں کے دستخط مکمل کروا کر حتمی واجبات کے اجراء کے لیے HR دفتر میں جمع کروائیں۔',
    detailsPlaceholderEn: 'List departmental sign-off status (Line Manager, IT, Admin, Accounts, HR) and asset serial numbers returned.',
    detailsPlaceholderUr: 'ہر شعبے (مینیجر، آئی ٹی، ایڈمن، اکاؤنٹس، HR) کی کلیئرنس کیفیت اور واپس کردہ آلات کی تفصیل درج کریں۔',
  },
  {
    id: 'tpl-emp-staff-duty-assignment',
    serialCode: 'EMP-F12',
    displayOrder: 67,
    group: 'F',
    categoryIds: ['emp-hr-management'],
    profile: 'emp_hr',
    docFormat: 'employer_letter',
    title: 'Staff Duty Assignment Letter (Role / Shift / Special Charge Order)',
    title_ur: 'خطِ تفویضِ فرائض / ڈیوٹی آرڈر (Staff Duty Assignment Letter)',
    description:
      'Official HR/Management office order assigning specific duties, shift timings, project charge, or additional responsibilities to a staff member.',
    description_ur:
      'انتظامیہ کی جانب سے ملازم کو مخصوص فرائضِ منصبی، شفٹ اوقات، پراجیکٹ چارج یا اضافی ذمہ داریاں تفویض کرنے کا باضابطہ دفتر حکم نامہ۔',
    jurisdictionScope: 'Corporate HR Operations & Applicable Labour Rules',
    subjectEn: 'Official Duty Assignment / Office Order',
    subjectUr: 'باضابطہ دفتر حکم نامہ برائے تفویضِ فرائض (ڈیوٹی آرڈر)',
    openingEn:
      'In view of operational requirements, you are hereby assigned the duties, schedule, and responsibilities detailed below with effect from {{appointment_date}}.',
    openingUr:
      'ادارے کی انتظامی و عملی ضروریات کے پیشِ نظر مورخہ {{appointment_date}} سے آپ کو ذیل میں درج مخصوص فرائض، شفٹ اوقات اور ذمہ داریاں تفویض کی جاتی ہیں۔',
    clausesEn: [
      'Assigned Scope & Authority: You shall execute the specified responsibilities under the supervision of {{concerned_officer}}.',
      'Duty Timings & Duration: Shift/work timings conform to statutory limits and remain effective through {{end_date}} (or until further orders).',
      'Accountability & Reporting: Regular progress reports shall be submitted as instructed without compromising workplace safety or quality.',
    ],
    clausesUr: [
      'تفویض کردہ ذمہ داریاں: آپ {{concerned_officer}} کی نگرانی میں ذیل میں درج تمام فرائض ذمہ داری سے انجام دیں گے۔',
      'اوقاتِ کار و مدت: ڈیوٹی اوقات قانونی حدود کے مطابق ہوں گے اور یہ حکم {{end_date}} یا تاحکمِ ثانی نافذ رہے گا۔',
      'جوابدہی و رپورٹنگ: کام کی باقاعدہ رپورٹنگ، معیار اور حفاظتی ضوابط کی پابندی لازم ہوگی۔',
    ],
    closingEn: 'Please acknowledge receipt and assume the assigned duties promptly.',
    closingUr: 'اس حکم نامے کی وصولی کی تصدیق کریں اور فوری طور پر تفویض کردہ فرائض سنبھالیں۔',
    detailsPlaceholderEn: 'Specify detailed duties/checklist, shift start/end times, location/branch, and reporting deliverables.',
    detailsPlaceholderUr: 'تفصیلی فرائض کی فہرست، شفٹ کے اوقات، مقام/برانچ اور رپورٹنگ شیڈول درج کریں۔',
  },
];

export const EMPLOYMENT_HR_CATALOG_PART2: LegalFormTemplate[] = PART2_SEEDS.map(
  compileEmploymentHrTemplate
);
