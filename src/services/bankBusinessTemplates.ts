import { LegalFormTemplate } from '../types';

export const BANK_BUSINESS_TEMPLATES: LegalFormTemplate[] = [
  // ==========================================================================
  // 1. BANKING, CHEQUES & BANK DISPUTES (بینکنگ، چیک و بینک درخواستیں)
  // ==========================================================================
  {
    id: 'tpl-bnk-account-reactivate-close',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Bank Account Reactivation, Closure or ATM/IBFT Fraud Dispute Request',
    title_ur: 'بینک اکاؤنٹ بحالی، بندش یا اے ٹی ایم / آن لائن ٹرانزیکشن تنازع درخواست',
    description: 'Formal application to Bank Branch Manager for dormant account reactivation, biometric update, permanent account closure, or disputed ATM/IBFT transaction reversal under SBP regulations.',
    description_ur: 'بینک برانچ مینیجر کے نام غیر فعال اکاؤنٹ بحال کرنے، بائیومیٹرک اپ ڈیٹ، اکاؤنٹ مستقل بند کرنے یا اے ٹی ایم/آن لائن مشکوک کٹوتی واپسی کی باضابطہ درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب برانچ مینیجر صاحب،
{{bank_name}}، برانچ {{branch_name}}۔

عنوان: درخواست برائے {{request_type}} (اکاؤنٹ نمبر: {{account_number}})

جناب عالی!
نہایت ادب سے گزارش ہے کہ سائل/سائلہ {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل نمبر {{mobile}}، ساکن {{address}}، آپ کے بینک برانچ کا باقاعدہ اکاؤنٹ ہولڈر ہے۔

تفصیلِ اکاؤنٹ و گزارشات:
1۔ اکاؤنٹ ٹائٹل: {{account_title}}
2۔ اکاؤنٹ نمبر / IBAN: {{account_number}}
3۔ نوعیتِ درخواست: {{request_type}}

تفصیلی بیان:
{{details_statement}}

لہٰذا اسٹیٹ بینک آف پاکستان کے قواعد و ضوابط کے تحت درخواست پر فوری کارروائی عمل میں لا کر {{requested_relief}} فرمایا جاوے۔ سائل اپنی شناختی دستاویزات و بائیومیٹرک تصدیق کے لیے حاضر ہے۔

عین نوازش ہوگی۔

العارض: {{applicant_name}}
شناختی کارڈ نمبر: {{cnic}}
موبائل نمبر: {{mobile}}
دستخط (بمطابق بینک ریکارڈ): ________________________
تاریخ: {{date}}`,
    fields: [
      { id: 'f-bnk1-bank', label: 'Bank Name', label_ur: 'بینک کا نام', field_type: 'short_text', placeholder_key: 'bank_name', placeholder: 'e.g. HBL / Meezan Bank / MCB', placeholder_ur: 'مثلاً: حبیب بینک / میزان بینک', required: true },
      { id: 'f-bnk1-br', label: 'Branch Name & City', label_ur: 'برانچ کا نام و شہر', field_type: 'short_text', placeholder_key: 'branch_name', required: true },
      { id: 'f-bnk1-type', label: 'Request Type', label_ur: 'درخواست کی نوعیت', field_type: 'dropdown', placeholder_key: 'request_type', required: true, options: ['Dormant Account Reactivation', 'Permanent Account Closure & Balance Transfer', 'ATM / IBFT Disputed Deduction Reversal', 'Biometric & Mobile Number Update'], options_ur: ['غیر فعال (Dormant) اکاؤنٹ کی بحالی', 'اکاؤنٹ مستقل بندش و بقایا رقم منتقلی', 'اے ٹی ایم / آن لائن مشکوک کٹوتی واپسی (Dispute)', 'بائیومیٹرک و موبائل نمبر اپ ڈیٹ'] },
      { id: 'f-bnk1-name', label: 'Account Holder Full Name', label_ur: 'اکاؤنٹ ہولڈر کا نام', field_type: 'name', placeholder_key: 'applicant_name', required: true },
      { id: 'f-bnk1-father', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'father_name', required: true },
      { id: 'f-bnk1-cnic', label: 'CNIC Number', label_ur: 'قومی شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'cnic', required: true },
      { id: 'f-bnk1-mob', label: 'Registered Mobile Number', label_ur: 'رجسٹرڈ موبائل نمبر', field_type: 'mobile', placeholder_key: 'mobile', required: true },
      { id: 'f-bnk1-addr', label: 'Current Address', label_ur: 'موجودہ پتہ', field_type: 'address', placeholder_key: 'address', required: true },
      { id: 'f-bnk1-at', label: 'Account Title', label_ur: 'اکاؤنٹ ٹائٹل', field_type: 'short_text', placeholder_key: 'account_title', required: true },
      { id: 'f-bnk1-ac', label: 'Account Number / IBAN', label_ur: 'اکاؤنٹ نمبر / IBAN', field_type: 'short_text', placeholder_key: 'account_number', required: true },
      { id: 'f-bnk1-det', label: 'Transaction / Account Details', label_ur: 'اکاؤنٹ یا متنازع ٹرانزیکشن کی تفصیل', field_type: 'long_text', placeholder_key: 'details_statement', required: true },
      { id: 'f-bnk1-rel', label: 'Specific Action Requested', label_ur: 'مطلوبہ بینک کارروائی', field_type: 'short_text', placeholder_key: 'requested_relief', placeholder_ur: 'مثلاً: اکاؤنٹ بحال کیا جائے / رقم واپس کی جائے', required: true },
      { id: 'f-bnk1-date', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-bnk-stop-cheque-lost',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Stop-Payment & Lost Cheque Book / Pay Order Indemnity Request',
    title_ur: 'گمشدہ چیک / چیک بک / پے آرڈر اسٹاپ پیمنٹ اور انڈیمنٹی درخواست',
    description: 'Urgent bank instruction to stop payment on lost or stolen cheques, cheque leaves, or demand drafts with customer indemnity undertaking.',
    description_ur: 'گمشدہ یا چوری شدہ چیک، چیک بک یا پے آرڈر کی ادائیگی فوری روکنے (Stop Payment) اور متبادل اجرا کی ضمانتی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب برانچ مینیجر صاحب،
{{bank_name}}، برانچ {{branch_name}}۔

عنوان: فوری درخواست برائے اسٹاپ پیمنٹ (Stop Payment) و انڈیمنٹی بابت گمشدگی {{instrument_type}}

جناب عالی!
گزارش ہے کہ من سائل {{holder_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، آپ کی برانچ میں درج ذیل اکاؤنٹ کا مالک/مجاز دستخط کنندہ ہوں:
اکاؤنٹ ٹائٹل: {{account_title}}
اکاؤنٹ نمبر: {{account_number}}

تفصیلِ گمشدہ چیک / پے آرڈر / چیک بک:
- قسمِ دستاویز: {{instrument_type}}
- سیریل / چیک نمبر: {{cheque_numbers}}
- رقم (اگر درج تھی): {{amount_pkr}}
- واقعہ و تاریخِ گمشدگی: {{loss_details}}

1۔ یہ کہ مذکورہ بالا {{instrument_type}} بوجہ گمشدگی/نقصان اب سائل کے قبضے میں نہیں رہا۔ لہٰذا ازراہِ کرم سسٹم میں فوری طور پر "STOP PAYMENT" لگا دی جائے اور اگر کوئی شخص اسے کیش کرانے یا کلیئرنگ میں پیش کرے تو ادائیگی ہرگز نہ کی جائے۔
2۔ یہ کہ سائل اس اسٹاپ پیمنٹ ہدایت کے تحت بینک کو ہر قسم کے کلیم، نقصان یا ذمہ داری سے بری الذمہ (Indemnify) قرار دیتا ہے۔

دستخط اکاؤنٹ ہولڈر: ________________________
نام: {{holder_name}}
شناختی کارڈ نمبر: {{cnic}}
تاریخ و وقت: {{date}}`,
    fields: [
      { id: 'f-bnk2-bank', label: 'Bank Name', label_ur: 'بینک کا نام', field_type: 'short_text', placeholder_key: 'bank_name', required: true },
      { id: 'f-bnk2-br', label: 'Branch Name & City', label_ur: 'برانچ کا نام', field_type: 'short_text', placeholder_key: 'branch_name', required: true },
      { id: 'f-bnk2-inst', label: 'Instrument Type', label_ur: 'دستاویز کی قسم', field_type: 'dropdown', placeholder_key: 'instrument_type', required: true, options: ['Single Cheque / Leaves', 'Complete Cheque Book', 'Pay Order / Demand Draft (CDR)'], options_ur: ['مخصوص چیک / چیک کے صفحات', 'مکمل چیک بک', 'پے آرڈر / ڈیمانڈ ڈرافٹ (CDR)'] },
      { id: 'f-bnk2-hn', label: 'Account Holder Name', label_ur: 'اکاؤنٹ ہولڈر کا نام', field_type: 'name', placeholder_key: 'holder_name', required: true },
      { id: 'f-bnk2-hf', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'father_name', required: true },
      { id: 'f-bnk2-hc', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'cnic', required: true },
      { id: 'f-bnk2-hm', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'mobile', required: true },
      { id: 'f-bnk2-at', label: 'Account Title', label_ur: 'اکاؤنٹ ٹائٹل', field_type: 'short_text', placeholder_key: 'account_title', required: true },
      { id: 'f-bnk2-ac', label: 'Account Number', label_ur: 'اکاؤنٹ نمبر', field_type: 'short_text', placeholder_key: 'account_number', required: true },
      { id: 'f-bnk2-chq', label: 'Cheque / Pay Order Serial Numbers', label_ur: 'چیک یا پے آرڈر کے نمبرز', field_type: 'short_text', placeholder_key: 'cheque_numbers', required: true },
      { id: 'f-bnk2-amt', label: 'Amount (if filled, else Blank)', label_ur: 'درج رقم (یا Blank تحریر کریں)', field_type: 'short_text', placeholder_key: 'amount_pkr', required: true },
      { id: 'f-bnk2-loss', label: 'Circumstances & Date of Loss', label_ur: 'گمشدگی کی تفصیل و تاریخ', field_type: 'long_text', placeholder_key: 'loss_details', required: true },
      { id: 'f-bnk2-date', label: 'Submission Date', label_ur: 'تاریخ درخواست', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-bnk-loan-noc-clearance',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Bank Loan / Auto Lease Full Settlement NOC & Collateral Release Request',
    title_ur: 'بینک قرض / آٹو لیزنگ مکمل ادائیگی پر این او سی (NOC) و کاغذات واپسی درخواست',
    description: 'Formal application to Bank Credit/Auto Finance Department after full loan settlement requesting Clearance Certificate (NOC), Excise HPA removal letter, and original collateral return.',
    description_ur: 'بینک قرض، آٹو لیز یا بزنس فنانس کی مکمل اقساط ادا ہونے پر بینک سے بے باقی سرٹیفکیٹ (NOC)، ایکسائز HPA ختم کرنے کا خط اور گروی کاغذات واپسی کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب برانچ مینیجر / کریڈٹ ہیڈ صاحب،
{{bank_name}} ({{branch_name}})۔

عنوان: درخواست برائے اجرائے کلئیرنس سرٹیفکیٹ (NOC)، خاتمہ HPA و واپسی اصل کاغذات ضمانت
فنانس / لون اکاؤنٹ نمبر: {{loan_account_no}}

جناب عالی!
گزارش ہے کہ سائل {{borrower_name}} ولد {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} نے آپ کے بینک سے {{facility_type}} حاصل کی تھی جس کی تمام اقساط اور واجبات بمعہ آخری سیٹلمنٹ رقم مبلغ {{settled_amount}} روپے مورخہ {{settlement_date}} کو مکمل طور پر ادا کر دیے گئے ہیں۔

تفصیلِ ضمانت / رہن / گاڑی:
{{collateral_details}}

لہٰذا گزارش ہے کہ:
1۔ سائل کے نام باقاعدہ "No Objection / Loan Clearance Certificate (NOC)" جاری فرمایا جائے۔
2۔ ایکسائز اینڈ ٹیکسیشن / متعلقہ اتھارٹی کے نام بینک لیز (HPA / Lien / Charge) ختم کرنے کا لیٹر جاری کیا جائے۔
3۔ بینک کے پاس بطور ضمانت جمع شدہ تمام اصل کاغذات (فائل، رجسٹری، یا سیکیورٹی چیک) سائل کے حوالے کیے جائیں اور ای-سی آئی بی (eCIB) ریکارڈ اپ ڈیٹ کروایا جائے۔

العارض: {{borrower_name}}
شناختی کارڈ: {{cnic}}
دستخط: ________________________
تاریخ: {{date}}`,
    fields: [
      { id: 'f-bnk3-bank', label: 'Bank / Financial Institution Name', label_ur: 'بینک یا مالیاتی ادارے کا نام', field_type: 'short_text', placeholder_key: 'bank_name', required: true },
      { id: 'f-bnk3-br', label: 'Branch / Regional Office', label_ur: 'برانچ / ریجنل آفس', field_type: 'short_text', placeholder_key: 'branch_name', required: true },
      { id: 'f-bnk3-lno', label: 'Loan / Lease Account Number', label_ur: 'قرض / لیز اکاؤنٹ نمبر', field_type: 'short_text', placeholder_key: 'loan_account_no', required: true },
      { id: 'f-bnk3-bn', label: 'Borrower Full Name', label_ur: 'قرض دار / درخواست گزار کا نام', field_type: 'name', placeholder_key: 'borrower_name', required: true },
      { id: 'f-bnk3-bf', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', placeholder_key: 'father_name', required: true },
      { id: 'f-bnk3-bc', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', placeholder_key: 'cnic', required: true },
      { id: 'f-bnk3-bm', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'mobile', required: true },
      { id: 'f-bnk3-ba', label: 'Address', label_ur: 'پتہ', field_type: 'address', placeholder_key: 'address', required: true },
      { id: 'f-bnk3-ft', label: 'Facility Type', label_ur: 'فنانسنگ کی قسم', field_type: 'dropdown', placeholder_key: 'facility_type', required: true, options: ['Auto Loan / Car Ijarah', 'Business Running Finance', 'Home / Housing Finance', 'Personal / Consumer Loan'], options_ur: ['کار لیزنگ / آٹو فنانس', 'بزنس رننگ فنانس', 'ہاؤسنگ / ہوم لون', 'پرسنل / کنزیومر لون'] },
      { id: 'f-bnk3-amt', label: 'Final Settled Amount (PKR)', label_ur: 'آخری ادا شدہ رقم', field_type: 'amount', placeholder_key: 'settled_amount', required: true },
      { id: 'f-bnk3-sdt', label: 'Final Settlement Date', label_ur: 'مکمل ادائیگی کی تاریخ', field_type: 'date', placeholder_key: 'settlement_date', required: true },
      { id: 'f-bnk3-col', label: 'Vehicle / Property Collateral Details', label_ur: 'گاڑی یا گروی شدہ جائیداد و کاغذات کی تفصیل', field_type: 'long_text', placeholder_key: 'collateral_details', required: true },
      { id: 'f-bnk3-dt', label: 'Application Date', label_ur: 'تاریخ درخواست', field_type: 'date', placeholder_key: 'date', required: true },
    ],
  },
  {
    id: 'tpl-bnk-bank-guarantee-indemnity',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Bank Guarantee / Tender Performance Bond Counter-Indemnity Undertaking',
    title_ur: 'بینک گارنٹی و پرفارمنس بانڈ کاؤنٹر انڈیمنٹی اقرار نامہ',
    description: 'Commercial counter-indemnity undertaking for business tenders, contractor mobilization guarantees, or counter-guarantors.',
    description_ur: 'تجارتی ٹینڈرز، ٹھیکہ داری یا بینک گارنٹی کے اجرا پر کاؤنٹر گارنٹی اور نقصان تلافی کا تحریری اقرار نامہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `COUNTER-INDEMNITY & GUARANTEE UNDERTAKING

Executed at {{city}}, Pakistan on {{date}}.

BY: {{principal_name}} (CNIC/NTN: {{principal_id}}), Proprietor/Partner of {{business_name}}, located at {{business_address}} (hereinafter the "Principal").

IN FAVOUR OF: {{guarantor_name}} (CNIC/Title: {{guarantor_id}}), of {{guarantor_address}} (hereinafter the "Indemnified Party / Counter-Guarantor").

WHEREAS at the specific request of the Principal, the Indemnified Party has facilitated / furnished a Bank Guarantee / Security Margin bearing Ref No. {{guarantee_ref}} dated {{guarantee_date}} in the sum of PKR {{guarantee_amount}} in favour of {{beneficiary_dept}} for project/tender titled "{{project_title}}".

NOW THIS DEED WITNESSES AS FOLLOWS:
1. Unconditional Indemnity: The Principal hereby irrevocably undertakes to keep the Indemnified Party harmless against any encashment, claim, deduction, bank markup, commission, or legal costs arising out of Guarantee Ref No. {{guarantee_ref}}.
2. Immediate Reimbursement: Should the Beneficiary call or encash the said guarantee in whole or part, the Principal shall reimburse the entire amount to the Indemnified Party within {{reimburse_days}} days of written demand.
3. Collateral / Lien Authority: Security reference / cheque / cash margin: {{security_details}} shall remain pledged until formal written discharge of the Bank Guarantee and return of original guarantee instrument.

SIGNED BY PRINCIPAL: ________________________
Name: {{principal_name}} ({{principal_id}})

WITNESS 1: ________________________      WITNESS 2: ________________________`,
    fields: [
      { id: 'f-bnk4-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk4-dt', label: 'Execution Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk4-pn', label: 'Principal / Applicant Name', label_ur: 'اصل کاروباری فرد کا نام', field_type: 'name', placeholder_key: 'principal_name', required: true },
      { id: 'f-bnk4-pid', label: 'Principal CNIC / NTN', label_ur: 'شناختی کارڈ / NTN', field_type: 'short_text', placeholder_key: 'principal_id', required: true },
      { id: 'f-bnk4-biz', label: 'Business / Firm Name', label_ur: 'فرم / کمپنی کا نام', field_type: 'short_text', placeholder_key: 'business_name', required: true },
      { id: 'f-bnk4-ba', label: 'Business Address', label_ur: 'کاروباری پتہ', field_type: 'address', placeholder_key: 'business_address', required: true },
      { id: 'f-bnk4-gn', label: 'Bank / Counter-Guarantor Name', label_ur: 'ضامن یا بینک کا نام', field_type: 'name', placeholder_key: 'guarantor_name', required: true },
      { id: 'f-bnk4-gid', label: 'Guarantor CNIC / Branch Code', label_ur: 'ضامن کا شناختی کارڈ / برانچ کوڈ', field_type: 'short_text', placeholder_key: 'guarantor_id', required: true },
      { id: 'f-bnk4-ga', label: 'Guarantor Address', label_ur: 'ضامن کا پتہ', field_type: 'address', placeholder_key: 'guarantor_address', required: true },
      { id: 'f-bnk4-ref', label: 'Bank Guarantee / BG Reference No', label_ur: 'بینک گارنٹی نمبر', field_type: 'short_text', placeholder_key: 'guarantee_ref', required: true },
      { id: 'f-bnk4-gdt', label: 'Guarantee Issue Date', label_ur: 'گارنٹی اجرا تاریخ', field_type: 'date', placeholder_key: 'guarantee_date', required: true },
      { id: 'f-bnk4-amt', label: 'Guarantee Amount (PKR)', label_ur: 'گارنٹی رقم', field_type: 'amount', placeholder_key: 'guarantee_amount', required: true },
      { id: 'f-bnk4-ben', label: 'Beneficiary Department / Client', label_ur: 'مستفید محکمہ / ادارہ', field_type: 'short_text', placeholder_key: 'beneficiary_dept', required: true },
      { id: 'f-bnk4-prj', label: 'Tender / Contract Title', label_ur: 'ٹینڈر یا منصوبے کا نام', field_type: 'short_text', placeholder_key: 'project_title', required: true },
      { id: 'f-bnk4-days', label: 'Reimbursement Window (Days)', label_ur: 'رقم واپسی کی مہلت (دن)', field_type: 'short_text', placeholder_key: 'reimburse_days', required: true },
      { id: 'f-bnk4-sec', label: 'Security Cheque / Margin Details', label_ur: 'ضمانتی چیک یا مارجن کی تفصیل', field_type: 'long_text', placeholder_key: 'security_details', required: true },
    ],
  },

  // ==========================================================================
  // 2. BUSINESS LOANS, PRONOTES & FINANCIAL SETTLEMENTS
  // ==========================================================================
  {
    id: 'tpl-bnk-khata-credit-recovery',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-loans-finance',
    title: 'Commercial Trade Credit (Khata) & Payment Recovery Undertaking',
    title_ur: 'کاروباری کھاتہ، ادھار مال و واجبات وصولی معاہدہ',
    description: 'Credit limit, running ledger (Khata) reconciliation, and scheduled repayment agreement between wholesale suppliers/merchants and trade buyers.',
    description_ur: 'ہول سیل تاجر، فیکٹری یا سپلائر اور دکاندار کے درمیان ادھار مال کے کھاتے، کریڈٹ لِمٹ اور قسط وار ادائیگی کا تحریری معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

کاروباری کھاتہ، ادھار مال و وصولی اقرار نامہ

آج مورخہ {{date}} کو بمقام {{city}} یہ معاہدہ مابین فریقین ذیل طے پایا:

فریق اول (سپلائر / تاجر): {{supplier_name}} ولد {{supplier_father}}، شناختی کارڈ نمبر {{supplier_cnic}}، مالک/پروپرائیٹر {{supplier_business}}، پتہ {{supplier_address}}۔
فریق دوم (خریدار / کھاتہ دار): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ نمبر {{buyer_cnic}}، مالک {{buyer_business}}، موبائل {{buyer_mobile}}، پتہ {{buyer_address}}۔

1۔ تصدیقِ بقایا کھاتہ و کریڈٹ لِمٹ: فریق دوم اقرار و اعتراف کرتا ہے کہ فریق اول سے خریدے گئے تجارتی مال {{goods_description}} کی مد میں مورخہ {{date}} تک مبلغ {{outstanding_pkr}} روپے (بلفظ: {{outstanding_words}}) واجب الادا و ذمہ واجب ہیں، اور آئندہ جاری کھاتہ کی زیادہ سے زیادہ کریڈٹ حد {{credit_limit}} روپے مقرر کی جاتی ہے۔
2۔ طریقہ کارِ ادائیگی: فریق دوم مذکورہ رقم بقایا و بل حسبِ شیڈول: {{repayment_schedule}} کے مطابق بذریعہ بینک ٹرانسفر/کیش/چیک ادا کرنے کا پابند ہوگا۔
3۔ ضمانتی چیک و کفالت: واجبات کی ادائیگی کی ضمانت میں فریق دوم نے چیک نمبر {{cheque_no}} بینک {{bank_name}} برانچ {{branch_name}} تاریخ {{cheque_date}} مبلغ {{cheque_amount}} روپے فریق اول کے حوالے کیا ہے (جو صرف واجبات کی عدم ادائیگی پر کیش کرانے کا مجاز ہوگا)۔
4۔ بصورتِ خلاف ورزی فریق اول قانونی نوٹس و دفعہ 489-F / دیوانی دعویٰ وصولی رقم دائر کرنے کا مجاز ہوگا۔

فریق اول: ________________________        فریق دوم: ________________________
گواہ (1): ________________________        گواہ (2): ________________________`,
    fields: [
      { id: 'f-bnk5-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk5-dt', label: 'Agreement Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk5-sn', label: 'Supplier / Merchant Name', label_ur: 'فریق اول (سپلائر) کا نام', field_type: 'name', placeholder_key: 'supplier_name', required: true },
      { id: 'f-bnk5-sf', label: 'Supplier Father Name', label_ur: 'ولدیت فریق اول', field_type: 'father_name', placeholder_key: 'supplier_father', required: true },
      { id: 'f-bnk5-sc', label: 'Supplier CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'supplier_cnic', required: true },
      { id: 'f-bnk5-sb', label: 'Supplier Business Name', label_ur: 'سپلائر کاروبار / فرم کا نام', field_type: 'short_text', placeholder_key: 'supplier_business', required: true },
      { id: 'f-bnk5-sa', label: 'Supplier Address', label_ur: 'پتہ فریق اول', field_type: 'address', placeholder_key: 'supplier_address', required: true },
      { id: 'f-bnk5-bn', label: 'Buyer / Debtor Name', label_ur: 'فریق دوم (خریدار) کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-bnk5-bf', label: 'Buyer Father Name', label_ur: 'ولدیت فریق دوم', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-bnk5-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-bnk5-bb', label: 'Buyer Shop / Business Name', label_ur: 'خریدار دکان / کاروبار کا نام', field_type: 'short_text', placeholder_key: 'buyer_business', required: true },
      { id: 'f-bnk5-bm', label: 'Buyer Mobile', label_ur: 'موبائل فریق دوم', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-bnk5-ba', label: 'Buyer Address', label_ur: 'پتہ فریق دوم', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-bnk5-gd', label: 'Goods / Trade Category', label_ur: 'تجارتی مال کی تفصیل', field_type: 'short_text', placeholder_key: 'goods_description', required: true },
      { id: 'f-bnk5-op', label: 'Verified Outstanding Balance (PKR)', label_ur: 'تصدیق شدہ بقایا رقم', field_type: 'amount', placeholder_key: 'outstanding_pkr', required: true },
      { id: 'f-bnk5-ow', label: 'Outstanding Amount in Words', label_ur: 'بقایا رقم الفاظ میں', field_type: 'short_text', placeholder_key: 'outstanding_words', required: true },
      { id: 'f-bnk5-cl', label: 'Running Credit Limit (PKR)', label_ur: 'مقررہ کریڈٹ لِمٹ', field_type: 'amount', placeholder_key: 'credit_limit', required: true },
      { id: 'f-bnk5-rs', label: 'Repayment Schedule', label_ur: 'ادائیگی کا شیڈول', field_type: 'long_text', placeholder_key: 'repayment_schedule', required: true },
      { id: 'f-bnk5-cn', label: 'Security Cheque Number', label_ur: 'ضمانتی چیک نمبر', field_type: 'short_text', placeholder_key: 'cheque_no', required: true },
      { id: 'f-bnk5-bk', label: 'Cheque Bank Name', label_ur: 'بینک کا نام', field_type: 'short_text', placeholder_key: 'bank_name', required: true },
      { id: 'f-bnk5-br', label: 'Branch Name', label_ur: 'برانچ کا نام', field_type: 'short_text', placeholder_key: 'branch_name', required: true },
      { id: 'f-bnk5-cd', label: 'Cheque Date', label_ur: 'چیک کی تاریخ', field_type: 'date', placeholder_key: 'cheque_date', required: true },
      { id: 'f-bnk5-ca', label: 'Cheque Amount (PKR)', label_ur: 'چیک کی رقم', field_type: 'amount', placeholder_key: 'cheque_amount', required: true },
    ],
  },
  {
    id: 'tpl-bnk-murabaha-trade',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-loans-finance',
    title: 'Islamic Murabaha Trade Financing & Deferred Sale Agreement',
    title_ur: 'اسلامی مرابحہ (Murabaha) تجارتی خرید و فروخت معاہدہ',
    description: 'Sharia-compliant Murabaha cost-plus-profit deferred sale contract disclosing asset purchase cost, agreed profit margin, and installment payment dates.',
    description_ur: 'شرعی اصولوں کے مطابق مرابحہ معاہدہ جس میں مال کی اصل قیمت خرید، متفقہ منافع اور ادھار اقساط کا واضح اندراج شامل ہو۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ بیعِ مرابحہ (ISLAMIC MURABAHA AGREEMENT)

آج مورخہ {{date}} بمقام {{city}} یہ شرعی معاہدہ بیعِ مرابحہ فریقین ذیل کے مابین طے پایا:

بائع / سرمایہ کار (Seller): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ {{seller_cnic}}، ساکن {{seller_address}}۔
مشتری / خریدار (Buyer): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ {{buyer_cnic}}، کاروبار {{buyer_business}}، ساکن {{buyer_address}}۔

1۔ تفصیلِ مبیعہ (Asset / Goods): بائع نے مشتری کی درخواست پر درج ذیل سامان/مشینری/مال {{asset_details}} باقاعدہ خرید کر اپنے قبضہ و ملکیت (Ownership & Risk) میں لیا ہے۔
2۔ قیمتِ خرید و منافعِ مرابحہ (Cost + Disclosed Profit):
- مال کی اصل لاگت / قیمتِ خرید (Cost Price): مبلغ {{cost_price}} روپے
- متفقہ منافعِ مرابحہ (Agreed Profit): مبلغ {{profit_amount}} روپے
- کل قیمتِ مرابحہ (Total Murabaha Price): مبلغ {{total_murabaha_price}} روپے
3۔ شرائطِ ادائیگی (Deferred Payment): مشتری کل قیمتِ مرابحہ مبلغ {{total_murabaha_price}} روپے میں سے پیشگی رقم {{advance_paid}} روپے آج ادا کر رہا ہے اور بقایا مبلغ {{balance_amount}} روپے {{installment_terms}} کے مطابق ادا کرنے کا پابند ہوگا۔
4۔ شرعی شرطِ تاخیر: متفقہ قیمتِ مرابحہ مقرر ہونے کے بعد تاخیرِ ادائیگی پر اس میں سود کی طرح کوئی خودکار اضافہ نہیں ہوگا؛ تاہم جان بوجھ کر تاخیر کی صورت میں مشتری {{charity_clause}} کی مد میں صدقہ/خیرات دینے کا پابند ہوگا۔

بائع: ________________________        مشتری: ________________________
گواہ (1): ________________________        گواہ (2): ________________________`,
    fields: [
      { id: 'f-bnk6-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk6-dt', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk6-sn', label: 'Seller / Financier Name', label_ur: 'بائع / سرمایہ کار کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-bnk6-sf', label: 'Seller Father Name', label_ur: 'ولدیت بائع', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-bnk6-sc', label: 'Seller CNIC', label_ur: 'شناختی کارڈ بائع', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-bnk6-sa', label: 'Seller Address', label_ur: 'پتہ بائع', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-bnk6-bn', label: 'Buyer Name', label_ur: 'مشتری / خریدار کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-bnk6-bf', label: 'Buyer Father Name', label_ur: 'ولدیت مشتری', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-bnk6-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ مشتری', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-bnk6-bb', label: 'Buyer Business', label_ur: 'کاروبار کا نام', field_type: 'short_text', placeholder_key: 'buyer_business', required: true },
      { id: 'f-bnk6-ba', label: 'Buyer Address', label_ur: 'پتہ مشتری', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-bnk6-as', label: 'Purchased Goods / Asset Description', label_ur: 'سامان یا مشینری کی تفصیل', field_type: 'long_text', placeholder_key: 'asset_details', required: true },
      { id: 'f-bnk6-cp', label: 'Actual Cost Price (PKR)', label_ur: 'اصل قیمت خرید', field_type: 'amount', placeholder_key: 'cost_price', required: true },
      { id: 'f-bnk6-pa', label: 'Agreed Murabaha Profit (PKR)', label_ur: 'متفقہ منافع', field_type: 'amount', placeholder_key: 'profit_amount', required: true },
      { id: 'f-bnk6-tp', label: 'Total Murabaha Price (PKR)', label_ur: 'کل قیمت مرابحہ', field_type: 'amount', placeholder_key: 'total_murabaha_price', required: true },
      { id: 'f-bnk6-ad', label: 'Advance Paid (PKR)', label_ur: 'پیشگی ادا شدہ رقم', field_type: 'amount', placeholder_key: 'advance_paid', required: true },
      { id: 'f-bnk6-bal', label: 'Balance Payable (PKR)', label_ur: 'بقایا رقم', field_type: 'amount', placeholder_key: 'balance_amount', required: true },
      { id: 'f-bnk6-ins', label: 'Installment Schedule', label_ur: 'اقساط کا شیڈول', field_type: 'short_text', placeholder_key: 'installment_terms', required: true },
      { id: 'f-bnk6-ch', label: 'Charity Late-Payment Clause / Rate', label_ur: 'تاخیر پر صدقہ / خیرات کی شرط', field_type: 'short_text', placeholder_key: 'charity_clause', placeholder_ur: 'مثلاً: مستحقین یا رجسٹرڈ فلاحی ادارے کو صدقہ', required: true },
    ],
  },

  // ==========================================================================
  // 3. BUSINESS PARTNERSHIPS, FRANCHISE & TRADE CONTRACTS
  // ==========================================================================
  {
    id: 'tpl-bnk-running-business-sale',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Running Business, Shop Stock, Fixtures & Goodwill Sale Agreement',
    title_ur: 'چلتے ہوئے کاروبار، دکان کے سامان، فرنیچر و گڈ وِل کی خرید و فروخت کا معاہدہ',
    description: 'Comprehensive agreement for selling an existing running business, retail shop, medical store, or showroom including inventory stock, fixtures, utility cutoff, and liabilities.',
    description_ur: 'کسی چلتے ہوئے کاروبار، دکان، میڈیکل اسٹور یا شوروم کو بمعہ موجودہ اسٹاک، فرنیچر، مشینری اور گڈ وِل فروخت کرنے کا مکمل معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ فروخت چلتا ہوا کاروبار، سامانِ تجارت و گڈ وِل

آج مورخہ {{date}} بمقام {{city}} یہ معاہدہ فریقین ذیل کے درمیان طے پایا:

بائع (فروخت کنندہ کاروبار): {{seller_name}} ولد {{seller_father}}، شناختی کارڈ {{seller_cnic}}، موبائل {{seller_mobile}}، ساکن {{seller_address}}۔
مشتری (خریدار کاروبار): {{buyer_name}} ولد {{buyer_father}}، شناختی کارڈ {{buyer_cnic}}، موبائل {{buyer_mobile}}، ساکن {{buyer_address}}۔

تفصیلِ کاروبار و مقام:
کاروبار کا نام: "{{business_name}}" واقع {{shop_address}}۔

شرائط و ضوابطِ فروخت:
1۔ کل قیمتِ فروخت: بائع نے اپنا مذکورہ چلتا ہوا کاروبار بمعہ {{assets_included}} کل بعوض مبلغ {{total_price}} روپے (بلفظ: {{total_price_words}}) مشتری کے ہاتھ فروخت کر دیا ہے۔
2۔ وصولیِ رقم: مشتری نے پیشگی/کل رقم مبلغ {{paid_amount}} روپے بذریعہ {{payment_mode}} ادا کر دی ہے؛ بقایا رقم {{balance_amount}} روپے مورخہ {{balance_date}} تک ادا کی جائے گی۔
3۔ سابقہ ذمہ داریاں و بقایاجات (Liability Cutoff): مورخہ {{handover_date}} تک کے تمام بجلی، گیس، دکان کرایہ، ملازمین تنخواہ، سپلائر بلز اور ٹیکسز کی ادائیگی بائع کے ذمہ ہوگی، اس تاریخ کے بعد تمام نفع و نقصان اور بلز مشتری کے ذمہ ہوں گے۔
4۔ عدمِ مقابلہ (Non-Compete): بائع {{non_compete_months}} ماہ تک {{non_compete_radius}} کے اندر اسی نوعیت کا مقابل کاروبار نہیں کھولے گا۔
5۔ مالک مکان سے نیا کرایہ نامہ کرانے یا لائسنس منتقلی میں بائع پورا تعاون کرے گا۔

فریق اول (بائع): ________________________        فریق دوم (مشتری): ________________________
گواہ (1): ________________________        گواہ (2): ________________________`,
    fields: [
      { id: 'f-bnk7-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk7-dt', label: 'Date', label_ur: 'تاریخ تحریر', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk7-sn', label: 'Seller Name', label_ur: 'بائع کا نام', field_type: 'name', placeholder_key: 'seller_name', required: true },
      { id: 'f-bnk7-sf', label: 'Seller Father Name', label_ur: 'ولدیت بائع', field_type: 'father_name', placeholder_key: 'seller_father', required: true },
      { id: 'f-bnk7-sc', label: 'Seller CNIC', label_ur: 'شناختی کارڈ بائع', field_type: 'cnic', placeholder_key: 'seller_cnic', required: true },
      { id: 'f-bnk7-sm', label: 'Seller Mobile', label_ur: 'موبائل بائع', field_type: 'mobile', placeholder_key: 'seller_mobile', required: true },
      { id: 'f-bnk7-sa', label: 'Seller Address', label_ur: 'پتہ بائع', field_type: 'address', placeholder_key: 'seller_address', required: true },
      { id: 'f-bnk7-bn', label: 'Buyer Name', label_ur: 'مشتری کا نام', field_type: 'name', placeholder_key: 'buyer_name', required: true },
      { id: 'f-bnk7-bf', label: 'Buyer Father Name', label_ur: 'ولدیت مشتری', field_type: 'father_name', placeholder_key: 'buyer_father', required: true },
      { id: 'f-bnk7-bc', label: 'Buyer CNIC', label_ur: 'شناختی کارڈ مشتری', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-bnk7-bm', label: 'Buyer Mobile', label_ur: 'موبائل مشتری', field_type: 'mobile', placeholder_key: 'buyer_mobile', required: true },
      { id: 'f-bnk7-ba', label: 'Buyer Address', label_ur: 'پتہ مشتری', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-bnk7-biz', label: 'Business / Shop Trade Name', label_ur: 'کاروبار / دکان کا نام', field_type: 'short_text', placeholder_key: 'business_name', required: true },
      { id: 'f-bnk7-loc', label: 'Shop / Premises Location', label_ur: 'دکان / کاروبار کا پتہ', field_type: 'address', placeholder_key: 'shop_address', required: true },
      { id: 'f-bnk7-inc', label: 'Included Stock, Fixtures & Goodwill', label_ur: 'شامل سامان، فرنیچر، مشینری و گڈ وِل', field_type: 'long_text', placeholder_key: 'assets_included', required: true },
      { id: 'f-bnk7-tp', label: 'Total Sale Price (PKR)', label_ur: 'کل قیمت فروخت', field_type: 'amount', placeholder_key: 'total_price', required: true },
      { id: 'f-bnk7-tpw', label: 'Price in Words', label_ur: 'کل قیمت الفاظ میں', field_type: 'short_text', placeholder_key: 'total_price_words', required: true },
      { id: 'f-bnk7-pd', label: 'Amount Paid Now (PKR)', label_ur: 'ادا شدہ رقم', field_type: 'amount', placeholder_key: 'paid_amount', required: true },
      { id: 'f-bnk7-pm', label: 'Payment Method', label_ur: 'طریقہ ادائیگی', field_type: 'short_text', placeholder_key: 'payment_mode', required: true },
      { id: 'f-bnk7-bal', label: 'Balance Amount (PKR)', label_ur: 'بقایا رقم', field_type: 'amount', placeholder_key: 'balance_amount', required: true },
      { id: 'f-bnk7-bdt', label: 'Balance Payment Date', label_ur: 'بقایا ادائیگی کی تاریخ', field_type: 'date', placeholder_key: 'balance_date', required: true },
      { id: 'f-bnk7-hdt', label: 'Handover / Cutoff Date', label_ur: 'قبضہ و ذمہ داری تبدیلی تاریخ', field_type: 'date', placeholder_key: 'handover_date', required: true },
      { id: 'f-bnk7-ncm', label: 'Non-Compete Period (Months)', label_ur: 'عدم مقابلہ مدت (ماہ)', field_type: 'short_text', placeholder_key: 'non_compete_months', required: true },
      { id: 'f-bnk7-ncr', label: 'Non-Compete Area / Market', label_ur: 'عدم مقابلہ علاقہ / مارکیٹ', field_type: 'short_text', placeholder_key: 'non_compete_radius', required: true },
    ],
  },
  {
    id: 'tpl-bnk-supply-distribution',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Wholesale Goods Supply & Commercial Distribution Contract',
    title_ur: 'ہول سیل سپلائی، مال ترسیل و تجارتی تقسیم معاہدہ',
    description: 'B2B wholesale supply contract specifying product standards, dispatch timeline, pricing, defective return window, invoicing, and payment terms.',
    description_ur: 'تاجروں، فیکٹریوں اور ڈسٹری بیوٹرز کے مابین مال کی فراہمی، ریٹ، ترسیل، خراب مال واپسی اور ادائیگی کا تجارتی معاہدہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `COMMERCIAL GOODS SUPPLY & DISTRIBUTION AGREEMENT

Executed on {{date}} at {{city}}, Pakistan.

BETWEEN: {{supplier_company}}, represented by {{supplier_rep}} (CNIC: {{supplier_cnic}}), located at {{supplier_address}} ("Supplier").

AND: {{buyer_company}}, represented by {{buyer_rep}} (CNIC: {{buyer_cnic}}), located at {{buyer_address}} ("Buyer / Distributor").

1. Scope of Supply: Supplier agrees to manufacture/supply {{product_description}} according to agreed specifications and minimum order quantity (MOQ) of {{moq_terms}}.
2. Pricing & Invoicing: Unit pricing and tax treatment shall follow agreed rate sheet: {{pricing_terms}}. Payments shall be settled within {{credit_days}} days of invoice/delivery via Bank Transfer / Crossed Cheque.
3. Delivery & Inspection: Goods shall be dispatched to {{delivery_location}} within {{lead_time_days}} days of purchase order. Any damaged or short-count consignment must be notified in writing within {{claim_hours}} hours of receipt.
4. Security / Advance Deposit: Buyer has deposited security/advance of PKR {{security_deposit}} (if any), adjustable upon reconciliation.
5. Term & Termination: Valid for {{contract_duration}}, terminable with {{notice_days}} days prior written notice after clearing all pending ledger dues.
6. Governing Law & Jurisdiction: Contract Act 1872 and Sale of Goods Act 1930; courts at {{city}} shall have exclusive jurisdiction.

FOR SUPPLIER: ________________________      FOR BUYER: ________________________
WITNESS 1: ________________________         WITNESS 2: ________________________`,
    fields: [
      { id: 'f-bnk8-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk8-dt', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk8-sc', label: 'Supplier Company / Firm', label_ur: 'سپلائر کمپنی کا نام', field_type: 'short_text', placeholder_key: 'supplier_company', required: true },
      { id: 'f-bnk8-sr', label: 'Supplier Representative', label_ur: 'سپلائر نمائندہ', field_type: 'name', placeholder_key: 'supplier_rep', required: true },
      { id: 'f-bnk8-sid', label: 'Supplier Rep CNIC', label_ur: 'شناختی کارڈ نمائندہ', field_type: 'cnic', placeholder_key: 'supplier_cnic', required: true },
      { id: 'f-bnk8-sa', label: 'Supplier Address', label_ur: 'پتہ سپلائر', field_type: 'address', placeholder_key: 'supplier_address', required: true },
      { id: 'f-bnk8-bc', label: 'Buyer / Distributor Company', label_ur: 'خریدار کمپنی / ڈسٹری بیوٹر', field_type: 'short_text', placeholder_key: 'buyer_company', required: true },
      { id: 'f-bnk8-br', label: 'Buyer Representative', label_ur: 'خریدار نمائندہ', field_type: 'name', placeholder_key: 'buyer_rep', required: true },
      { id: 'f-bnk8-bid', label: 'Buyer Rep CNIC', label_ur: 'شناختی کارڈ خریدار', field_type: 'cnic', placeholder_key: 'buyer_cnic', required: true },
      { id: 'f-bnk8-ba', label: 'Buyer Address', label_ur: 'پتہ خریدار', field_type: 'address', placeholder_key: 'buyer_address', required: true },
      { id: 'f-bnk8-prd', label: 'Products / Goods Supplied', label_ur: 'سپلائی کی جانے والی اشیاء', field_type: 'long_text', placeholder_key: 'product_description', required: true },
      { id: 'f-bnk8-moq', label: 'Minimum Order Quantity (MOQ)', label_ur: 'کم از کم آرڈر مقدار', field_type: 'short_text', placeholder_key: 'moq_terms', required: true },
      { id: 'f-bnk8-prc', label: 'Pricing & Tax Terms', label_ur: 'قیمت اور ٹیکس شرائط', field_type: 'short_text', placeholder_key: 'pricing_terms', required: true },
      { id: 'f-bnk8-crd', label: 'Payment Credit Period (Days)', label_ur: 'ادائیگی مہلت (دن)', field_type: 'short_text', placeholder_key: 'credit_days', required: true },
      { id: 'f-bnk8-del', label: 'Delivery Warehouse / City', label_ur: 'ترسیل کا پتہ / گودام', field_type: 'address', placeholder_key: 'delivery_location', required: true },
      { id: 'f-bnk8-ltd', label: 'Dispatch Lead Time (Days)', label_ur: 'ترسیل کا وقت (دن)', field_type: 'short_text', placeholder_key: 'lead_time_days', required: true },
      { id: 'f-bnk8-clm', label: 'Damage Claim Window (Hours)', label_ur: 'نقصان کلیم وقت (گھنٹے)', field_type: 'short_text', placeholder_key: 'claim_hours', required: true },
      { id: 'f-bnk8-sec', label: 'Security Deposit (PKR)', label_ur: 'سیکیورٹی ڈپازٹ (روپے)', field_type: 'amount', placeholder_key: 'security_deposit', required: true },
      { id: 'f-bnk8-dur', label: 'Contract Duration', label_ur: 'معاہدہ مدت', field_type: 'short_text', placeholder_key: 'contract_duration', required: true },
      { id: 'f-bnk8-ntc', label: 'Termination Notice (Days)', label_ur: 'خاتمہ نوٹس (دن)', field_type: 'short_text', placeholder_key: 'notice_days', required: true },
    ],
  },
  {
    id: 'tpl-bnk-franchise-license',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Franchise, Brand Licensing & Monthly Royalty Agreement',
    title_ur: 'فرنچائز، برانڈ نام و ماہانہ رائلٹی معاہدہ',
    description: 'Commercial franchise agreement defining brand licensing, protected territory, upfront franchise fee, monthly royalty percentage, and quality SOPs.',
    description_ur: 'کسی برانڈ، ریسٹورنٹ، اسکول یا ادارے کی فرنچائز دینے کا معاہدہ بمعہ علاقائی تحفظ، فرنچائز فیس، ماہانہ رائلٹی اور معیار کی شرائط۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `COMMERCIAL FRANCHISE & BRAND LICENSE AGREEMENT

Made on {{date}} at {{city}}, Pakistan.

FRANCHISOR (Brand Owner): {{franchisor_name}}, Proprietor/Director of "{{brand_name}}", CNIC/Reg: {{franchisor_id}}, Address: {{franchisor_address}}.

FRANCHISEE: {{franchisee_name}} (CNIC: {{franchisee_cnic}}), Mobile: {{franchisee_mobile}}, Operating Outlet at: {{outlet_address}}.

1. Grant of Franchise & Territory: Franchisor grants Franchisee a non-transferable right to operate "{{brand_name}}" exclusively within {{territory_scope}} for a term of {{term_years}} years.
2. Franchise Fee & Monthly Royalty:
- Initial Non-Refundable Franchise Fee: PKR {{franchise_fee}} (Paid via {{payment_method}}).
- Ongoing Monthly Royalty / Brand Fee: {{royalty_terms}} payable on or before the {{due_day}} of each month.
3. Quality SOPs & Proprietary Recipes/Systems: Franchisee shall strictly follow brand SOPs, approved signage, packaging, and supply sourcing guidelines, and shall not misuse or register any confusingly similar trademark.
4. Termination & Post-Exit De-Branding: Failure to pay royalty for 2 consecutive months or breach of quality standards permits termination after {{cure_days}} days notice, upon which Franchisee shall immediately cease using "{{brand_name}}" signage and branding.

FRANCHISOR: ________________________      FRANCHISEE: ________________________
WITNESS 1: ________________________       WITNESS 2: ________________________`,
    fields: [
      { id: 'f-bnk9-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk9-dt', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk9-frn', label: 'Franchisor Name', label_ur: 'مالک برانڈ کا نام', field_type: 'name', placeholder_key: 'franchisor_name', required: true },
      { id: 'f-bnk9-brd', label: 'Brand / Trademark Name', label_ur: 'برانڈ / ٹریڈ مارک کا نام', field_type: 'short_text', placeholder_key: 'brand_name', required: true },
      { id: 'f-bnk9-fid', label: 'Franchisor CNIC / Reg No', label_ur: 'شناختی کارڈ / رجسٹریشن نمبر', field_type: 'short_text', placeholder_key: 'franchisor_id', required: true },
      { id: 'f-bnk9-fa', label: 'Franchisor Head Office Address', label_ur: 'برانڈ ہیڈ آفس کا پتہ', field_type: 'address', placeholder_key: 'franchisor_address', required: true },
      { id: 'f-bnk9-fen', label: 'Franchisee Full Name', label_ur: 'فرنچائز لینے والے کا نام', field_type: 'name', placeholder_key: 'franchisee_name', required: true },
      { id: 'f-bnk9-fec', label: 'Franchisee CNIC', label_ur: 'شناختی کارڈ فرنچائزی', field_type: 'cnic', placeholder_key: 'franchisee_cnic', required: true },
      { id: 'f-bnk9-fem', label: 'Franchisee Mobile', label_ur: 'موبائل نمبر', field_type: 'mobile', placeholder_key: 'franchisee_mobile', required: true },
      { id: 'f-bnk9-oa', label: 'Outlet Address', label_ur: 'آؤٹ لیٹ کا پتہ', field_type: 'address', placeholder_key: 'outlet_address', required: true },
      { id: 'f-bnk9-ter', label: 'Protected Territory / Zone', label_ur: 'مخصوص علاقہ / حدود', field_type: 'short_text', placeholder_key: 'territory_scope', required: true },
      { id: 'f-bnk9-trm', label: 'Term (Years)', label_ur: 'معاہدہ مدت (سال)', field_type: 'short_text', placeholder_key: 'term_years', required: true },
      { id: 'f-bnk9-fee', label: 'Initial Franchise Fee (PKR)', label_ur: 'ابتدائی فرنچائز فیس', field_type: 'amount', placeholder_key: 'franchise_fee', required: true },
      { id: 'f-bnk9-pm', label: 'Fee Payment Mode', label_ur: 'فیس ادائیگی کا طریقہ', field_type: 'short_text', placeholder_key: 'payment_method', required: true },
      { id: 'f-bnk9-roy', label: 'Monthly Royalty (% or Fixed PKR)', label_ur: 'ماہانہ رائلٹی کی شرح', field_type: 'short_text', placeholder_key: 'royalty_terms', required: true },
      { id: 'f-bnk9-due', label: 'Monthly Royalty Due Day', label_ur: 'ماہانہ ادائیگی کی تاریخ', field_type: 'short_text', placeholder_key: 'due_day', required: true },
      { id: 'f-bnk9-cur', label: 'Notice Cure Period (Days)', label_ur: 'خلاف ورزی اصلاح مہلت (دن)', field_type: 'short_text', placeholder_key: 'cure_days', required: true },
    ],
  },
  {
    id: 'tpl-bnk-joint-venture',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Joint Venture (JV) Project Investment & Profit-Sharing Deed',
    title_ur: 'مشترکہ کاروباری منصوبہ (Joint Venture) و سرمایہ کاری معاہدہ',
    description: 'Project-specific Joint Venture deed between capital investor and executing partner detailing capital outlay, joint bank mandate, audit transparency, and profit-sharing settlement.',
    description_ur: 'کسی مخصوص کاروباری یا تعمیراتی پراجیکٹ کے لیے سرمایہ کار اور منتظم فریق کے درمیان مشترکہ منصوبہ بندی، بینک اکاؤنٹ اور نفع و نقصان کا معاہدہ۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

معاہدہ مشترکہ کاروباری منصوبہ (JOINT VENTURE AGREEMENT)

آج مورخہ {{date}} بمقام {{city}} یہ معاہدہ فریقین ذیل کے درمیان طے پایا:

فریق اول (سرمایہ کار / فنانس پارٹنر): {{party1_name}} ولد {{party1_father}}، شناختی کارڈ {{party1_cnic}}، ساکن {{party1_address}}۔
فریق دوم (منتظم / آپریشنل پارٹنر): {{party2_name}} ولد {{party2_father}}، شناختی کارڈ {{party2_cnic}}، ساکن {{party2_address}}۔

1۔ منصوبے کا نام و مقصد: "{{project_name}}" واقع/متعلق {{project_scope}}۔
2۔ سرمایہ کاری کی تفصیل: فریق اول مبلغ {{party1_capital}} روپے سرمایہ فراہم کرے گا اور فریق دوم مبلغ {{party2_capital}} روپے / انتظامی و فنی خدمات مہیا کرے گا۔ کل منصوبہ جاتی سرمایہ {{total_capital}} روپے ہوگا۔
3۔ بینک اکاؤنٹ اور مالی شفافیت: منصوبے کا لین دین بینک {{bank_name}} اکاؤنٹ {{account_mode}} کے ذریعے ہوگا اور دونوں فریقین کو حسابات، بلز اور رسیدیں چیک کرنے کا مکمل حق ہوگا۔
4۔ تقسیمِ منافع و نقصان: تمام جائز اخراجات منہا کرنے کے بعد خالص منافع میں فریق اول کا حصہ {{party1_profit_pct}}% اور فریق دوم کا حصہ {{party2_profit_pct}}% ہوگا۔ نقصان کی صورت میں (بغیر کسی فریق کی بددیانتی کے) ذمہ داری شرعی/معاہدہ جاتی سرمایہ تناسب کے مطابق ہوگی۔
5۔ اختتامِ منصوبہ: منصوبے کی تکمیل یا مدت {{project_duration}} کے بعد مکمل حسابِ کتاب طے کر کے اصل سرمایہ اور منافع تقسیم کیا جائے گا۔

فریق اول: ________________________        فریق دوم: ________________________
گواہ (1): ________________________        گواہ (2): ________________________`,
    fields: [
      { id: 'f-bnk10-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk10-dt', label: 'Date', label_ur: 'تاریخ', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk10-p1n', label: 'Party 1 (Investor) Name', label_ur: 'فریق اول کا نام', field_type: 'name', placeholder_key: 'party1_name', required: true },
      { id: 'f-bnk10-p1f', label: 'Party 1 Father Name', label_ur: 'ولدیت فریق اول', field_type: 'father_name', placeholder_key: 'party1_father', required: true },
      { id: 'f-bnk10-p1c', label: 'Party 1 CNIC', label_ur: 'شناختی کارڈ فریق اول', field_type: 'cnic', placeholder_key: 'party1_cnic', required: true },
      { id: 'f-bnk10-p1a', label: 'Party 1 Address', label_ur: 'پتہ فریق اول', field_type: 'address', placeholder_key: 'party1_address', required: true },
      { id: 'f-bnk10-p2n', label: 'Party 2 (Managing Partner) Name', label_ur: 'فریق دوم کا نام', field_type: 'name', placeholder_key: 'party2_name', required: true },
      { id: 'f-bnk10-p2f', label: 'Party 2 Father Name', label_ur: 'ولدیت فریق دوم', field_type: 'father_name', placeholder_key: 'party2_father', required: true },
      { id: 'f-bnk10-p2c', label: 'Party 2 CNIC', label_ur: 'شناختی کارڈ فریق دوم', field_type: 'cnic', placeholder_key: 'party2_cnic', required: true },
      { id: 'f-bnk10-p2a', label: 'Party 2 Address', label_ur: 'پتہ فریق دوم', field_type: 'address', placeholder_key: 'party2_address', required: true },
      { id: 'f-bnk10-prn', label: 'Project Title', label_ur: 'منصوبے کا نام', field_type: 'short_text', placeholder_key: 'project_name', required: true },
      { id: 'f-bnk10-prs', label: 'Project Scope & Site', label_ur: 'منصوبے کی تفصیل و مقام', field_type: 'long_text', placeholder_key: 'project_scope', required: true },
      { id: 'f-bnk10-c1', label: 'Party 1 Capital (PKR)', label_ur: 'فریق اول کا سرمایہ', field_type: 'amount', placeholder_key: 'party1_capital', required: true },
      { id: 'f-bnk10-c2', label: 'Party 2 Capital / Effort', label_ur: 'فریق دوم کا سرمایہ / خدمات', field_type: 'short_text', placeholder_key: 'party2_capital', required: true },
      { id: 'f-bnk10-ct', label: 'Total Project Capital (PKR)', label_ur: 'کل سرمایہ', field_type: 'amount', placeholder_key: 'total_capital', required: true },
      { id: 'f-bnk10-bk', label: 'Project Bank Name', label_ur: 'بینک کا نام', field_type: 'short_text', placeholder_key: 'bank_name', required: true },
      { id: 'f-bnk10-am', label: 'Account Operation Mandate', label_ur: 'بینک اکاؤنٹ آپریشن کی شرائط', field_type: 'dropdown', placeholder_key: 'account_mode', required: true, options: ['Jointly by Both Partners', 'Either or Survivor', 'Party 1 Approval Required Above Limit'], options_ur: ['دونوں فریقین کے مشترکہ دستخط سے', 'کوئی ایک فریق (Either or Survivor)', 'مخصوص حد سے زائد رقم پر دونوں دستخط'] },
      { id: 'f-bnk10-pct1', label: 'Party 1 Profit Share (%)', label_ur: 'فریق اول کا منافع فیصد', field_type: 'short_text', placeholder_key: 'party1_profit_pct', required: true },
      { id: 'f-bnk10-pct2', label: 'Party 2 Profit Share (%)', label_ur: 'فریق دوم کا منافع فیصد', field_type: 'short_text', placeholder_key: 'party2_profit_pct', required: true },
      { id: 'f-bnk10-dur', label: 'Project Duration', label_ur: 'منصوبے کی مدت', field_type: 'short_text', placeholder_key: 'project_duration', required: true },
    ],
  },
  {
    id: 'tpl-bnk-authorized-signatory',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-business-partners',
    title: 'Business Partners / Board Resolution & Bank Authorized Signatory Letter',
    title_ur: 'کاروباری بینک اکاؤنٹ کھولنے و مجاز دستخط کنندہ اتھارٹی لیٹر',
    description: 'Formal partners/directors resolution authorizing account opening, cheque signing, digital banking, and trade finance operations with a commercial bank.',
    description_ur: 'کمپنی یا شراکتی فرم کی جانب سے بینک میں کاروباری اکاؤنٹ کھولنے، چیک پر دستخط کرنے اور انٹرنیٹ بینکنگ چلانے کا باضابطہ اتھارٹی لیٹر۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `PARTNERSHIP FIRM / BUSINESS BOARD RESOLUTION & BANK AUTHORITY LETTER

Date: {{date}}
Place: {{city}}, Pakistan

TO: The Branch Manager,
{{bank_name}}, {{branch_name}}.

SUBJECT: AUTHORIZATION TO OPEN / OPERATE BUSINESS BANK ACCOUNT OF "{{business_name}}" (NTN: {{ntn_number}})

Dear Sir/Madam,
At a duly convened meeting of all Partners / Directors of "{{business_name}}" carrying on business at {{business_address}}, the following resolutions were unanimously passed:

1. Bank Account Mandate: That a business current/TDR account be opened/maintained in the name of "{{business_name}}" with {{bank_name}}, {{branch_name}}.
2. Authorized Signatory(ies): That Mr./Ms. {{signatory_name}} (Designation: {{signatory_designation}}, CNIC: {{signatory_cnic}}) {{co_signatory_clause}} is/are hereby authorized to sign cheques, RTGS/IBFT instructions, pay orders, and banking forms on behalf of the business.
3. Digital Banking & Limits: Mode of operation shall be "{{operation_mode}}" and online/corporate portal access is approved for the above authorized signatory.

This resolution shall remain in full force until superseded by a subsequent written resolution delivered to the Bank.

1. Partner/Director Signature: ____________________  Name & CNIC: {{partner1_name}} ({{partner1_cnic}})
2. Partner/Director Signature: ____________________  Name & CNIC: {{partner2_name}} ({{partner2_cnic}})`,
    fields: [
      { id: 'f-bnk11-dt', label: 'Resolution Date', label_ur: 'تاریخ قرار داد', field_type: 'date', placeholder_key: 'date', required: true },
      { id: 'f-bnk11-city', label: 'City', label_ur: 'شہر', field_type: 'short_text', placeholder_key: 'city', required: true },
      { id: 'f-bnk11-bank', label: 'Bank Name', label_ur: 'بینک کا نام', field_type: 'short_text', placeholder_key: 'bank_name', required: true },
      { id: 'f-bnk11-br', label: 'Branch Name & City', label_ur: 'برانچ کا نام', field_type: 'short_text', placeholder_key: 'branch_name', required: true },
      { id: 'f-bnk11-biz', label: 'Firm / Company Registered Name', label_ur: 'فرم / کمپنی کا نام', field_type: 'short_text', placeholder_key: 'business_name', required: true },
      { id: 'f-bnk11-ntn', label: 'NTN / Firm Reg Number', label_ur: 'NTN یا فرم رجسٹریشن نمبر', field_type: 'short_text', placeholder_key: 'ntn_number', required: true },
      { id: 'f-bnk11-addr', label: 'Business Address', label_ur: 'کاروباری پتہ', field_type: 'address', placeholder_key: 'business_address', required: true },
      { id: 'f-bnk11-sn', label: 'Primary Authorized Signatory Name', label_ur: 'مجاز دستخط کنندہ کا نام', field_type: 'name', placeholder_key: 'signatory_name', required: true },
      { id: 'f-bnk11-sd', label: 'Designation', label_ur: 'عہدہ', field_type: 'short_text', placeholder_key: 'signatory_designation', required: true },
      { id: 'f-bnk11-sc', label: 'Signatory CNIC', label_ur: 'شناختی کارڈ مجاز فرد', field_type: 'cnic', placeholder_key: 'signatory_cnic', required: true },
      { id: 'f-bnk11-cos', label: 'Co-Signatory Clause (Optional)', label_ur: 'دوسرا شریک دستخط کنندہ (اختیاری)', field_type: 'short_text', placeholder_key: 'co_signatory_clause', placeholder: 'e.g. jointly with Partner B / singly', required: true },
      { id: 'f-bnk11-op', label: 'Account Operation Mode', label_ur: 'اکاؤنٹ آپریشن کی نوعیت', field_type: 'dropdown', placeholder_key: 'operation_mode', required: true, options: ['Singly by Primary Signatory', 'Jointly by Two Authorized Signatories', 'Either or Survivor'], options_ur: ['واحد مجاز دستخط کنندہ', 'دو مجاز افراد کے مشترکہ دستخط سے', 'کوئی ایک مجاز دستخط کنندہ'] },
      { id: 'f-bnk11-p1n', label: 'Approving Partner/Director 1 Name', label_ur: 'منظوری دینے والا پارٹنر 1', field_type: 'name', placeholder_key: 'partner1_name', required: true },
      { id: 'f-bnk11-p1c', label: 'Partner/Director 1 CNIC', label_ur: 'شناختی کارڈ پارٹنر 1', field_type: 'cnic', placeholder_key: 'partner1_cnic', required: true },
      { id: 'f-bnk11-p2n', label: 'Approving Partner/Director 2 Name', label_ur: 'منظوری دینے والا پارٹنر 2', field_type: 'name', placeholder_key: 'partner2_name', required: true },
      { id: 'f-bnk11-p2c', label: 'Partner/Director 2 CNIC', label_ur: 'شناختی کارڈ پارٹنر 2', field_type: 'cnic', placeholder_key: 'partner2_cnic', required: true },
    ],
  },
];
