import { FormField, FormFieldType, LegalFormTemplate } from '../types';

const f = (
  id: string,
  placeholder_key: string,
  label: string,
  label_ur: string,
  field_type: FormFieldType = 'short_text',
  required = true,
  default_value?: string
): FormField => ({
  id,
  placeholder_key,
  label,
  label_ur,
  field_type,
  required,
  ...(default_value !== undefined ? { default_value } : {}),
});

export const WASEEQA_COURTS_AND_APPS_TEMPLATES: LegalFormTemplate[] = [
  // ==========================================================================
  // 1. COURT PLEADINGS — CIVIL SUITS & PLAINTS (عدالتی دعویٰ جات)
  // ==========================================================================
  {
    id: 'tpl-wn-suit-spec-perf',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-plaints',
    title: 'Suit for Specific Performance of Agreement to Sell & Injunction',
    title_ur: 'دعویٰ تعمیل مختص معاہدہ بیع و حکم امتناعی دوامی و تاکیدی',
    description: 'Complete Civil Plaint under Specific Relief Act 1877 seeking decree for execution/registration of sale deed and permanent injunction.',
    description_ur: 'معاہدہ بیع کی تکمیل و رجسٹری کروانے اور فروخت کنندہ کو جائیداد آگے فروخت کرنے سے روکنے کا مکمل دیوانی دعویٰ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF SENIOR CIVIL JUDGE, {{city}}

{{plaintiff_name}}, S/O {{plaintiff_father}}, CNIC No. {{plaintiff_cnic}},
Resident of {{plaintiff_address}}                                ... PLAINTIFF

VERSUS

1. {{defendant_name}}, S/O {{defendant_father}}, Resident of {{defendant_address}}
2. Sub-Registrar, {{city}}
3. Tehsildar / Assistant Director Land Records, {{city}}          ... DEFENDANTS

SUIT FOR SPECIFIC PERFORMANCE OF AGREEMENT TO SELL DATED {{agreement_date}}, PERMANENT AND MANDATORY INJUNCTION

Respectfully Sheweth:

1. That on {{agreement_date}}, Defendant No. 1 entered into a written Agreement to Sell with the Plaintiff regarding property described as {{property_details}} for a total sale consideration of PKR {{total_price}}/-.
2. That at the time of execution of the Agreement, the Plaintiff paid PKR {{bayana_paid}}/- as earnest money (Bayana), and the balance amount of PKR {{balance_amount}}/- was agreed to be paid on or before {{target_date}} at the time of registration of Sale Deed / Mutation.
3. That the Plaintiff has always been ready and willing (and still holds Pay Order / cash ready) to perform his part of the contract and deposit the remaining balance in Court if so directed, whereas Defendant No. 1 has dishonestly avoided registration and threatened to alienate the suit property to third parties.
4. That cause of action accrued on {{agreement_date}}, then on {{target_date}}, and finally a few days ago upon refusal by Defendant No. 1, within the territorial jurisdiction of this Honourable Court.
5. That value of the suit for purposes of court fee and jurisdiction is fixed at PKR {{total_price}}/-, upon which requisite court fee has been affixed.

PRAYER:
It is respectfully prayed that a decree for Specific Performance of Agreement to Sell dated {{agreement_date}} may kindly be passed in favour of the Plaintiff directing Defendant No. 1 to receive the balance amount of PKR {{balance_amount}}/- and execute/register the Sale Deed (or through Reader/Nazir of Court upon default), together with a decree for Permanent Injunction restraining Defendant No. 1 from transferring, mortgaging, or alienating the suit property, with costs of the suit.

PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that paragraphs 1 to 3 are true to my knowledge and paragraphs 4 to 5 to my belief.`,
    fields: [
      f('f-wnssp-ct', 'city', 'Court City / District', 'عدالت کا شہر / ضلع'),
      f('f-wnssp-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wnssp-pf', 'plaintiff_father', 'Plaintiff Father Name', 'ولدیت مدعی', 'father_name'),
      f('f-wnssp-pc', 'plaintiff_cnic', 'Plaintiff CNIC', 'شناختی کارڈ مدعی', 'cnic'),
      f('f-wnssp-pa', 'plaintiff_address', 'Plaintiff Address', 'پتہ مدعی', 'address'),
      f('f-wnssp-dn', 'defendant_name', 'Defendant No. 1 (Seller) Name', 'مدعاعلیہ کا نام', 'name'),
      f('f-wnssp-df', 'defendant_father', 'Defendant Father Name', 'ولدیت مدعاعلیہ', 'father_name'),
      f('f-wnssp-da', 'defendant_address', 'Defendant Address', 'پتہ مدعاعلیہ', 'address'),
      f('f-wnssp-ad', 'agreement_date', 'Sale Agreement Date', 'معاہدہ بیع کی تاریخ', 'date'),
      f('f-wnssp-pd', 'property_details', 'Suit Property Schedule & Area', 'متنازعہ جائیداد کی تفصیل و رقبہ', 'long_text'),
      f('f-wnssp-tp', 'total_price', 'Total Agreed Sale Price (PKR)', 'کل قیمت بیع (روپے)', 'amount'),
      f('f-wnssp-by', 'bayana_paid', 'Earnest Money Paid (PKR)', 'ادا شدہ بیعانہ', 'amount'),
      f('f-wnssp-bl', 'balance_amount', 'Balance Amount Ready for Deposit (PKR)', 'بقیہ واجب الادا رقم', 'amount'),
      f('f-wnssp-td', 'target_date', 'Target Completion Date', 'مقررہ آخری تاریخ', 'date'),
      f('f-wnssp-av', 'advocate_name', 'Counsel / Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnssp-dt', 'date', 'Filing Date', 'تاریخِ دائرگی', 'date'),
    ],
  },
  {
    id: 'tpl-wn-suit-perm-injunction',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-plaints',
    title: 'Civil Suit for Permanent & Mandatory Injunction (Dispossession / Illegal Construction)',
    title_ur: 'دعویٰ حکمِ امتناعی دوامی و تاکیدی (مداخلت بے جا / غیر قانونی تعمیر روکنے)',
    description: 'Civil plaint protecting peaceful possession against unlawful interference, encroachment, or unauthorized construction.',
    description_ur: 'جائیداد میں غیر قانونی مداخلت، قبضہ کی کوشش یا ناجائز تعمیر رکوانے و مسمار کروانے کا دیوانی دعویٰ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF SENIOR CIVIL JUDGE, {{city}}

{{plaintiff_name}}, S/O {{plaintiff_father}}, Resident of {{plaintiff_address}} ... PLAINTIFF
VERSUS
{{defendant_name}}, S/O {{defendant_father}}, Resident of {{defendant_address}} ... DEFENDANT

SUIT FOR DECLARATION, PERMANENT AND MANDATORY INJUNCTION

Respectfully Sheweth:
1. That the Plaintiff is the lawful owner in peaceful possession of property {{property_details}} vide {{title_reference}}.
2. That the Defendant has no right, title, or concern whatsoever with the suit property, yet on {{incident_date}} the Defendant unlawfully attempted to interfere in possession / raise illegal construction / encroach upon {{encroachment_details}}.
3. That repeated requests to desist have failed, leaving the Plaintiff with no efficacious remedy except approaching this Honourable Court.
4. Value of the suit for jurisdiction and court fee is fixed at PKR 200/- (or as prescribed).

PRAYER:
It is prayed that a decree for Declaration and Permanent Injunction restraining the Defendant from interfering in peaceful possession, dispossessing the Plaintiff, or raising any illegal construction over the suit property, along with Mandatory Injunction directing demolition/removal of illegal encroachment (if any), may kindly be passed with costs.

PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that the contents are true and correct.`,
    fields: [
      f('f-wnpi-ct', 'city', 'City', 'شہر'),
      f('f-wnpi-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wnpi-pf', 'plaintiff_father', 'Plaintiff Father Name', 'ولدیت مدعی', 'father_name'),
      f('f-wnpi-pa', 'plaintiff_address', 'Plaintiff Address', 'پتہ مدعی', 'address'),
      f('f-wnpi-dn', 'defendant_name', 'Defendant Name', 'مدعاعلیہ کا نام', 'name'),
      f('f-wnpi-df', 'defendant_father', 'Defendant Father Name', 'ولدیت مدعاعلیہ', 'father_name'),
      f('f-wnpi-da', 'defendant_address', 'Defendant Address', 'پتہ مدعاعلیہ', 'address'),
      f('f-wnpi-pd', 'property_details', 'Suit Property Particulars (Khasra / Plot / House)', 'جائیداد کی تفصیل', 'long_text'),
      f('f-wnpi-tr', 'title_reference', 'Registered Sale Deed / Fard Reference', 'رجسٹری / فرد ملکیت حوالہ'),
      f('f-wnpi-id', 'incident_date', 'Date of Interference / Encroachment', 'مداخلت یا ناجائز تعمیر کی تاریخ', 'date'),
      f('f-wnpi-ed', 'encroachment_details', 'Details of Interference / Illegal Construction', 'مداخلت یا غیر قانونی تعمیر کی تفصیل', 'long_text'),
      f('f-wnpi-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wnpi-dt', 'date', 'Filing Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-suit-order37',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Summary Suit for Recovery Under Order XXXVII CPC (Dishonoured Cheque / Pronote)',
    title_ur: 'دعویٰ دلاپانے رقم زیر آرڈر 37 ضابطہ دیوانی (چیک / پرونوٹ ریکوری)',
    description: 'Summary recovery plaint filed before District Judge under Order XXXVII CPC on the basis of dishonoured cheque or promissory note.',
    description_ur: 'ڈس آنر چیک یا پرونوٹ کی بنیاد پر ڈسٹرکٹ جج کی عدالت میں آرڈر 37 کے تحت فوری رقم وصولی کا دعویٰ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF LEARNED DISTRICT JUDGE, {{city}}

{{plaintiff_name}}, S/O {{plaintiff_father}}, CNIC No. {{plaintiff_cnic}},
Resident of {{plaintiff_address}}                                ... PLAINTIFF

VERSUS

{{defendant_name}}, S/O {{defendant_father}}, CNIC No. {{defendant_cnic}},
Resident of {{defendant_address}}                                ... DEFENDANT

SUIT FOR RECOVERY OF PKR {{claim_amount}}/- UNDER ORDER XXXVII CPC (SUMMARY PROCEDURE)

Respectfully Sheweth:
1. That the Plaintiff and Defendant had lawful business/friendly dealings, whereby the Defendant owed a sum of PKR {{claim_amount}}/- to the Plaintiff.
2. That in discharge of said liability, the Defendant issued Cheque / Promissory Note No. {{instrument_no}} dated {{instrument_date}} drawn on {{bank_name}} for PKR {{claim_amount}}/- in favour of the Plaintiff.
3. That upon presentation through the Plaintiff's bank on {{dishonour_date}}, the said cheque was returned unpaid/dishonoured vide Return Memo for the reason "{{dishonour_reason}}" (copy annexed).
4. That despite service of statutory demand / legal notice, the Defendant failed to pay the due amount. The suit strictly falls within the ambit of Order XXXVII CPC and is filed within limitation.
5. Value of the suit for jurisdiction and court fee is PKR {{claim_amount}}/- and requisite ad valorem court fee is affixed.

PRAYER:
It is prayed that a decree for recovery of PKR {{claim_amount}}/- together with costs of the suit and markup/compensation until realization may kindly be passed in favour of the Plaintiff and against the Defendant under Order XXXVII CPC.

PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that paragraphs 1 to 5 are true and correct.`,
    fields: [
      f('f-wno37-ct', 'city', 'District Court City', 'شہر'),
      f('f-wno37-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wno37-pf', 'plaintiff_father', 'Plaintiff Father Name', 'ولدیت مدعی', 'father_name'),
      f('f-wno37-pc', 'plaintiff_cnic', 'Plaintiff CNIC', 'شناختی کارڈ مدعی', 'cnic'),
      f('f-wno37-pa', 'plaintiff_address', 'Plaintiff Address', 'پتہ مدعی', 'address'),
      f('f-wno37-dn', 'defendant_name', 'Defendant Name', 'مدعاعلیہ کا نام', 'name'),
      f('f-wno37-df', 'defendant_father', 'Defendant Father Name', 'ولدیت مدعاعلیہ', 'father_name'),
      f('f-wno37-dc', 'defendant_cnic', 'Defendant CNIC (if known)', 'شناختی کارڈ مدعاعلیہ', 'short_text', false, 'N/A'),
      f('f-wno37-da', 'defendant_address', 'Defendant Address', 'پتہ مدعاعلیہ', 'address'),
      f('f-wno37-ca', 'claim_amount', 'Claim / Cheque Amount (PKR)', 'چیک / دعویٰ کی رقم', 'amount'),
      f('f-wno37-in', 'instrument_no', 'Cheque / Pronote No.', 'چیک یا پرونوٹ نمبر'),
      f('f-wno37-id', 'instrument_date', 'Cheque / Pronote Date', 'چیک / پرونوٹ کی تاریخ', 'date'),
      f('f-wno37-bk', 'bank_name', 'Bank & Branch Name', 'بینک و برانچ کا نام'),
      f('f-wno37-dd', 'dishonour_date', 'Date of Dishonour Memo', 'چیک باؤنس ہونے کی تاریخ', 'date'),
      f('f-wno37-dr', 'dishonour_reason', 'Dishonour Reason (e.g. Insufficient Funds)', 'ڈس آنر میمو وجہ', 'short_text', true, 'Insufficient Funds'),
      f('f-wno37-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wno37-dt', 'date', 'Filing Date', 'تاریخِ دائرگی', 'date'),
    ],
  },
  {
    id: 'tpl-wn-suit-partition',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-plaints',
    title: 'Suit for Partition & Separate Possession of Immovable Property',
    title_ur: 'دعویٰ تقسیم و علیحدہ قبضہ مشترکہ / موروثی جائیداد',
    description: 'Civil plaint filed by co-sharer or legal heir seeking judicial partition by metes and bounds and separate possession.',
    description_ur: 'مشترکہ یا موروثی مکان/پلاٹ میں اپنا شرعی یا ملکیتی حصہ بذریعہ عدالت تقسیم و علیحدہ قبضہ حاصل کرنے کا دعویٰ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF SENIOR CIVIL JUDGE, {{city}}

{{plaintiff_name}}, S/O / D/O {{father_name}}, Resident of {{plaintiff_address}} ... PLAINTIFF
VERSUS
{{co_sharers_defendants}}                                                      ... DEFENDANTS

SUIT FOR SEPARATE POSSESSION THROUGH PARTITION AND PERMANENT INJUNCTION

Respectfully Sheweth:
1. That the property fully described as {{property_details}} was originally owned by {{original_owner}}, upon whose demise / acquisition the Plaintiff and Defendants became joint co-owners/co-sharers.
2. That the Plaintiff holds an undivided legal/Sharia share to the extent of {{plaintiff_share}} in the suit property.
3. That the Defendants are enjoying possession/usufruct of the property and have refused to partition the property amicably or hand over the Plaintiff's separate share despite repeated demands on {{demand_date}}.
4. That cause of action accrued upon refusal to partition and continues day to day within jurisdiction of this Court.

PRAYER:
It is prayed that a Preliminary and Final Decree for Partition and Separate Possession of the Plaintiff's share ({{plaintiff_share}}) by metes and bounds (or auction/sale proceeds if impartible) along with Permanent Injunction restraining Defendants from alienating or changing the nature of suit property may kindly be passed with costs.

PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that the contents above are true and correct.`,
    fields: [
      f('f-wnpt-ct', 'city', 'City', 'شہر'),
      f('f-wnpt-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wnpt-fn', 'father_name', 'Father / Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wnpt-pa', 'plaintiff_address', 'Plaintiff Address', 'پتہ مدعی', 'address'),
      f('f-wnpt-df', 'co_sharers_defendants', 'Defendants (All Co-Sharers / Legal Heirs & Addresses)', 'مدعاعلیہم (دیگر شریک مالکان / ورثاء کے نام و پتے)', 'long_text'),
      f('f-wnpt-pd', 'property_details', 'Joint Property Description & Area', 'مشترکہ جائیداد کی تفصیل و رقبہ', 'long_text'),
      f('f-wnpt-oo', 'original_owner', 'Original / Deceased Owner Name', 'اصل مالک / متوفی کا نام', 'name'),
      f('f-wnpt-ps', 'plaintiff_share', 'Plaintiff Exact Share (e.g. 1/4th / 2 Marlas)', 'مدعی کا حصہ'),
      f('f-wnpt-dd', 'demand_date', 'Date of Partition Demand', 'تقسیم کے مطالبے کی تاریخ', 'date'),
      f('f-wnpt-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wnpt-dt', 'date', 'Filing Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-suit-defamation',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-plaints',
    title: 'Suit for Damages & Defamation (Defamation Ordinance 2002)',
    title_ur: 'دعویٰ ہرجانہ و ہتکِ عزت (ڈیفیمیشن آرڈیننس 2002)',
    description: 'Civil suit for general and special damages before District Judge against malicious false allegations, social media defamation, or false FIR.',
    description_ur: 'جھوٹے الزامات، سوشل میڈیا تشہیر یا بے بنیاد مقدمے سے شہرت کو نقصان پہنچانے پر ہرجانہ کا دعویٰ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF LEARNED DISTRICT JUDGE, {{city}}

{{plaintiff_name}}, S/O {{plaintiff_father}}, CNIC No. {{plaintiff_cnic}},
Resident of {{plaintiff_address}}                                ... PLAINTIFF

VERSUS

{{defendant_name}}, S/O {{defendant_father}}, Resident of {{defendant_address}} ... DEFENDANT

SUIT FOR RECOVERY OF DAMAGES WORTH PKR {{damages_amount}}/- UNDER DEFAMATION ORDINANCE, 2002

Respectfully Sheweth:
1. That the Plaintiff is a respectable, law-abiding citizen engaged in {{plaintiff_standing}} enjoying high esteem in society.
2. That on {{publication_date}}, the Defendant maliciously published/uttered false and defamatory statements against the Plaintiff: {{defamatory_details}}.
3. That the Plaintiff served statutory 14-day Notice under Section 8 of the Defamation Ordinance, 2002 on {{notice_date}}, which the Defendant failed to comply with or retract.
4. That the Plaintiff has suffered immense mental agony, social humiliation, and professional loss quantified at PKR {{damages_amount}}/-.

PRAYER:
It is prayed that a decree for recovery of PKR {{damages_amount}}/- as general and special damages along with direction for unconditional written apology and costs may kindly be passed in favour of the Plaintiff.

PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that the contents above are true and correct.`,
    fields: [
      f('f-wndf-ct', 'city', 'District Court City', 'شہر'),
      f('f-wndf-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wndf-pf', 'plaintiff_father', 'Plaintiff Father Name', 'ولدیت مدعی', 'father_name'),
      f('f-wndf-pc', 'plaintiff_cnic', 'Plaintiff CNIC', 'شناختی کارڈ مدعی', 'cnic'),
      f('f-wndf-pa', 'plaintiff_address', 'Plaintiff Address', 'پتہ مدعی', 'address'),
      f('f-wndf-dn', 'defendant_name', 'Defendant Name', 'مدعاعلیہ کا نام', 'name'),
      f('f-wndf-df', 'defendant_father', 'Defendant Father Name', 'ولدیت مدعاعلیہ', 'father_name'),
      f('f-wndf-da', 'defendant_address', 'Defendant Address', 'پتہ مدعاعلیہ', 'address'),
      f('f-wndf-ps', 'plaintiff_standing', 'Plaintiff Profession / Social Standing', 'مدعی کا پیشہ و سماجی حیثیت'),
      f('f-wndf-pd', 'publication_date', 'Date of Defamatory Publication / Statement', 'ہتکِ عزت واقعے کی تاریخ', 'date'),
      f('f-wndf-dd', 'defamatory_details', 'Details of False Allegations / Publication', 'جھوٹے الزامات کی تفصیل', 'long_text'),
      f('f-wndf-nd', 'notice_date', 'Date of Statutory Sec 8 Notice', 'سیکشن 8 نوٹس کی تاریخ', 'date'),
      f('f-wndf-dm', 'damages_amount', 'Claimed Damages (PKR)', 'ہرجانے کی رقم', 'amount'),
      f('f-wndf-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wndf-dt', 'date', 'Filing Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-suit-dob-revenue-heirs',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-plaints',
    title: 'Suit for Declaration & Mandatory Injunction (NADRA / BISE DOB, Revenue or Heirs)',
    title_ur: 'دعویٰ استقرارِ حق و حکمِ تاکیدی (درستگی تاریخ پیدائش نادرا/بورڈ، ریونیو ریکارڈ یا فہرست ورثاء)',
    description: 'Versatile Declaratory Suit u/s 42 Specific Relief Act against NADRA, BISE, Collector/Patwar, or Public-at-Large for record correction or heirship.',
    description_ur: 'دفعہ 42 اسپیسیفک ریلیف ایکٹ کے تحت نادرا تاریخ پیدائش درستگی، تعلیمی بورڈ، پٹوار ریکارڈ درستگی یا جانشینی استقرارِ حق کا دعویٰ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF SENIOR CIVIL JUDGE, {{city}}

{{plaintiff_name}}, S/O / D/O {{plaintiff_father}}, CNIC No. {{plaintiff_cnic}},
Resident of {{plaintiff_address}}                                ... PLAINTIFF

VERSUS

{{defendant_department}}                                        ... DEFENDANTS

SUIT FOR DECLARATION AND MANDATORY INJUNCTION (U/S 42 SPECIFIC RELIEF ACT)

Respectfully Sheweth:
1. That the true and factual particulars of the Plaintiff / subject record are: {{correct_particulars}}.
2. That in the official record of the Defendant(s) ({{record_reference}}), an inadvertent clerical error occurred whereby "{{erroneous_entry}}" was recorded instead of "{{correct_entry}}".
3. That the Plaintiff holds authentic documentary proof (annexed herewith) establishing the correct entry, and requested the Defendant(s) on {{request_date}} for rectification / issuance of certificate, which was declined without lawful justification.
4. That cause of action accrued upon refusal by the Defendants and continues within territorial jurisdiction of this Honourable Court.

PRAYER:
It is respectfully prayed that a decree for Declaration to the effect that "{{correct_entry}}" is the true and lawful status/entry, along with Mandatory Injunction directing the Defendants to rectify their record / issue corrected certificate / heirship declaration accordingly, may kindly be passed with no order as to costs.

PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that the contents above are true and correct.`,
    fields: [
      f('f-wndb-ct', 'city', 'City', 'شہر'),
      f('f-wndb-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wndb-pf', 'plaintiff_father', 'Plaintiff Father Name', 'ولدیت مدعی', 'father_name'),
      f('f-wndb-pc', 'plaintiff_cnic', 'Plaintiff CNIC', 'شناختی کارڈ مدعی', 'cnic'),
      f('f-wndb-pa', 'plaintiff_address', 'Plaintiff Address', 'پتہ مدعی', 'address'),
      f('f-wndb-dd', 'defendant_department', 'Defendant Authority (NADRA / BISE / Collector & Patwari / Public at Large)', 'مدعاعلیہ ادارہ (نادرا، بورڈ، کلیکٹر یا عوام الناس)', 'long_text'),
      f('f-wndb-cp', 'correct_particulars', 'Background & Documentary Evidence Summary', 'پس منظر و دستاویزی ثبوت کی تفصیل', 'long_text'),
      f('f-wndb-rr', 'record_reference', 'Affected Record (CNIC / Matric Certificate / Khewat / Death Record)', 'متعلقہ ریکارڈ کا حوالہ'),
      f('f-wndb-ee', 'erroneous_entry', 'Incorrect Entry / Declined Matter', 'غلط اندراج یا مسترد شدہ امر'),
      f('f-wndb-ce', 'correct_entry', 'Correct Entry / Legal Heirs List Requested', 'درست اندراج یا مطلوبہ استقرارِ حق'),
      f('f-wndb-rd', 'request_date', 'Date of Departmental Refusal', 'محکمانہ انکار کی تاریخ', 'date'),
      f('f-wndb-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wndb-dt', 'date', 'Filing Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 2. WRIT PETITIONS, APPEALS & REVISIONS (رِٹ پٹیشن، اپیل و نگرانی)
  // ==========================================================================
  {
    id: 'tpl-wn-writ-habeas-491',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-writs-appeals',
    title: 'Habeas Corpus Petition u/s 491 Cr.PC (Illegal Detention / Custody Recovery)',
    title_ur: 'رِٹ پٹیشن حبسِ بے جا زیر دفعہ 491 ضابطہ فوجداری (بازیابی مغوی / بچہ / قید)',
    description: 'Urgent Habeas Corpus petition under Section 491 Cr.PC before Sessions Judge / High Court for recovery of illegally detained person or minor.',
    description_ur: 'تھانہ یا نجی افراد کی غیر قانونی حراست (حبسِ بے جا) سے فرد یا نابالغ بچے کی بازیابی کے لیے دفعہ 491 ضابطہ فوجداری کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF LEARNED SESSIONS JUDGE / HONOURABLE HIGH COURT, {{city}}

Criminal Misc. / Habeas Corpus Petition No. ____ / 2026

{{petitioner_name}}, S/O / W/O {{petitioner_father}}, CNIC No. {{petitioner_cnic}},
Resident of {{petitioner_address}}                                ... PETITIONER

VERSUS

1. Station House Officer (SHO), P.S. {{police_station}}, {{city}}
2. {{private_respondent}}                                         ... RESPONDENTS

PETITION UNDER SECTION 491 CR.PC FOR RECOVERY OF DETENUE "{{detenue_name}}" FROM ILLEGAL AND UNLAWFUL DETENTION

Respectfully Sheweth:
1. That the Petitioner is a peaceful citizen and real {{relation_with_detenue}} of the Detenue {{detenue_name}} (Age: {{detenue_age}}).
2. That on {{detention_date}}, the Respondents illegally and without any lawful authority / FIR / warrant picked up and detained {{detenue_name}}, who is presently confined in the illegal custody of {{custody_location}}.
3. That there is serious apprehension of torture, illegal confinement, and violation of fundamental rights guaranteed under Articles 4, 9, and 10 of the Constitution of Pakistan, 1973.
4. That no equally efficacious remedy is available except filing the instant petition under Section 491 Cr.PC.

PRAYER:
It is most respectfully prayed that a Bailiff may kindly be deputed immediately to raid {{custody_location}}, recover the Detenue {{detenue_name}}, produce him/her before this Honourable Court, and set him/her at liberty forthwith in accordance with law.

PETITIONER: {{petitioner_name}} | Through Counsel: {{advocate_name}}
(Affidavit in Support Attached)`,
    fields: [
      f('f-wn491-ct', 'city', 'Court City', 'شہر'),
      f('f-wn491-pn', 'petitioner_name', 'Petitioner Name', 'سائل کا نام', 'name'),
      f('f-wn491-pf', 'petitioner_father', 'Petitioner Father Name', 'ولدیت سائل', 'father_name'),
      f('f-wn491-pc', 'petitioner_cnic', 'Petitioner CNIC', 'شناختی کارڈ سائل', 'cnic'),
      f('f-wn491-pa', 'petitioner_address', 'Petitioner Address', 'پتہ سائل', 'address'),
      f('f-wn491-ps', 'police_station', 'Concerned Police Station', 'متعلقہ تھانہ'),
      f('f-wn491-pr', 'private_respondent', 'Private Respondents / Police Officials', 'دیگر مسؤل علیہم کے نام و پتے', 'long_text'),
      f('f-wn491-dn', 'detenue_name', 'Detenue (Confined Person/Minor) Name', 'مغوی / محبوس فرد کا نام', 'name'),
      f('f-wn491-rl', 'relation_with_detenue', 'Relationship with Detenue', 'سائل کا مغوی سے رشتہ'),
      f('f-wn491-da', 'detenue_age', 'Detenue Age', 'مغوی کی عمر'),
      f('f-wn491-dt', 'detention_date', 'Date of Illegal Detention', 'غیر قانونی حراست کی تاریخ', 'date'),
      f('f-wn491-cl', 'custody_location', 'Suspected Detention Place / Police Station', 'مشتبہ قید کا مقام / پتہ', 'address'),
      f('f-wn491-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
    ],
  },
  {
    id: 'tpl-wn-writ-article-199',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-writs-appeals',
    title: 'High Court Writ Petition (Article 199 — Revenue / Service / Police / Property)',
    title_ur: 'آئینی رِٹ پٹیشن ہائی کورٹ (زیر آرٹیکل 199 — ریونیو، سروس، پولیس یا جائیداد)',
    description: 'Constitutional Writ Petition under Article 199 of the Constitution of Pakistan challenging unlawful executive/quasi-judicial orders or inaction.',
    description_ur: 'آئین پاکستان کے آرٹیکل 199 کے تحت ہائی کورٹ میں ریونیو، سروس، جائیداد، گیس کنکشن یا پولیس تفتیش کے خلاف رِٹ پٹیشن۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE HONOURABLE {{high_court_name}}

Writ Petition No. ____ / 2026

{{petitioner_name}}, S/O {{petitioner_father}}, CNIC No. {{petitioner_cnic}},
Resident of {{petitioner_address}}                                ... PETITIONER

VERSUS

{{respondents_list}}                                              ... RESPONDENTS

WRIT PETITION UNDER ARTICLE 199 OF THE CONSTITUTION OF THE ISLAMIC REPUBLIC OF PAKISTAN, 1973

Respectfully Sheweth:
1. Brief Facts:
{{facts_summary}}

2. Impugned Order / Unlawful Action (dated {{impugned_date}}):
{{impugned_details}}

3. GROUNDS:
a) That the impugned order/action is illegal, arbitrary, coram non judice, and passed in violation of settled principles of natural justice (audi alteram partem).
b) {{additional_grounds}}
c) That the Petitioner has no other adequate, alternate, and efficacious remedy available under the law except invoking the extraordinary constitutional jurisdiction of this Honourable Court.

PRAYER:
It is most respectfully prayed that the instant Writ Petition may kindly be accepted, the impugned order/action dated {{impugned_date}} may be declared illegal, void ab initio, and set aside, and Respondents may be directed to {{relief_sought}}.

PETITIONER: {{petitioner_name}} | Through Counsel: {{advocate_name}}, Advocate High Court
CERTIFICATE: Certified that this is the first Writ Petition on the subject matter and no similar petition is pending.`,
    fields: [
      f('f-wnwp-hc', 'high_court_name', 'High Court Name', 'ہائی کورٹ کا نام', 'short_text', true, 'LAHORE HIGH COURT, RAWALPINDI BENCH'),
      f('f-wnwp-pn', 'petitioner_name', 'Petitioner Name', 'سائل کا نام', 'name'),
      f('f-wnwp-pf', 'petitioner_father', 'Petitioner Father Name', 'ولدیت سائل', 'father_name'),
      f('f-wnwp-pc', 'petitioner_cnic', 'Petitioner CNIC', 'شناختی کارڈ سائل', 'cnic'),
      f('f-wnwp-pa', 'petitioner_address', 'Petitioner Address', 'پتہ سائل', 'address'),
      f('f-wnwp-rs', 'respondents_list', 'Respondents (Departments / Officials)', 'مسؤل علیہم (محکمے و افسران)', 'long_text'),
      f('f-wnwp-fs', 'facts_summary', 'Concise Facts Leading to Writ Petition', 'مختصر واقعاتِ مقدمہ', 'long_text'),
      f('f-wnwp-id', 'impugned_date', 'Date of Impugned Order / Inaction', 'مخالف حکم کی تاریخ', 'date'),
      f('f-wnwp-im', 'impugned_details', 'Impugned Order / Violation Details', 'مخالف حکم یا غیر قانونی اقدام کی تفصیل', 'long_text'),
      f('f-wnwp-gr', 'additional_grounds', 'Specific Legal & Constitutional Grounds', 'قانونی و آئینی نکات', 'long_text'),
      f('f-wnwp-rl', 'relief_sought', 'Specific Writ Direction / Relief Sought', 'مطلوبہ آئینی حکم / ریلیف', 'long_text'),
      f('f-wnwp-av', 'advocate_name', 'Advocate High Court Name', 'وکیل ہائی کورٹ کا نام', 'name'),
    ],
  },
  {
    id: 'tpl-wn-appeal-civil-service',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-writs-appeals',
    title: 'Civil Appeal / Service Tribunal / Labour Appeal Memorandum',
    title_ur: 'دیوانی اپیل، سروس ٹربیونل اپیل یا لیبر اپیل فارمیٹ',
    description: 'Memorandum of Appeal against Civil Court decree/stay dismissal, Departmental dismissal (FST/PST), or Labour Court order.',
    description_ur: 'ڈسٹرکٹ جج کے روبرو سول اپیل، وفاقی/صوبائی سروس ٹربیونل اپیل یا لیبر اپیل کا مکمل قانونی مسودہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{appellate_forum}}

{{appeal_type}} No. ____ / 2026

{{appellant_name}}, S/O {{appellant_father}}, Resident of {{appellant_address}} ... APPELLANT
VERSUS
{{respondent_name}}                                                              ... RESPONDENT

APPEAL AGAINST IMPUGNED JUDGMENT / ORDER DATED {{impugned_order_date}} PASSED BY {{trial_forum}}

Respectfully Sheweth:
1. That briefly the facts giving rise to the instant Appeal are: {{facts_brief}}.
2. That vide impugned judgment/order dated {{impugned_order_date}}, the learned {{trial_forum}} wrongly {{impugned_result}}.
3. GROUNDS OF APPEAL:
a) That the impugned judgment/order is contrary to law, facts, and documentary evidence on record.
b) That the learned trial forum failed to exercise vested jurisdiction and committed material irregularity resulting in grave miscarriage of justice.
c) {{specific_appeal_grounds}}

PRAYER:
It is prayed that this Appeal may kindly be accepted, the impugned judgment/order dated {{impugned_order_date}} may be set aside, and {{final_relief}}, with costs throughout.

APPELLANT: {{appellant_name}} | Through Counsel: {{advocate_name}}`,
    fields: [
      f('f-wnap-af', 'appellate_forum', 'Appellate Court / Tribunal Name', 'اپیلٹ عدالت یا ٹربیونل کا نام', 'short_text', true, 'DISTRICT JUDGE / FEDERAL SERVICE TRIBUNAL'),
      f('f-wnap-at', 'appeal_type', 'Appeal Type (Civil / Misc / Service / Labour Appeal)', 'اپیل کی قسم', 'short_text', true, 'CIVIL APPEAL'),
      f('f-wnap-an', 'appellant_name', 'Appellant Name', 'اپیل کنندہ کا نام', 'name'),
      f('f-wnap-afn', 'appellant_father', 'Appellant Father Name', 'ولدیت اپیل کنندہ', 'father_name'),
      f('f-wnap-aa', 'appellant_address', 'Appellant Address', 'پتہ اپیل کنندہ', 'address'),
      f('f-wnap-rn', 'respondent_name', 'Respondent(s) Details', 'مسؤل علیہم کی تفصیل', 'long_text'),
      f('f-wnap-id', 'impugned_order_date', 'Date of Impugned Order / Judgment', 'مخالف فیصلے کی تاریخ', 'date'),
      f('f-wnap-tf', 'trial_forum', 'Lower Court / Departmental Authority Name', 'ماتحت عدالت یا محکمہ'),
      f('f-wnap-fb', 'facts_brief', 'Brief Facts of Case', 'مختصر حقائق مقدمہ', 'long_text'),
      f('f-wnap-ir', 'impugned_result', 'Summary of Impugned Order / Dismissal', 'مخالف حکم یا سزا کا خلاصہ'),
      f('f-wnap-sg', 'specific_appeal_grounds', 'Detailed Legal Grounds of Appeal', 'اپیل کے تفصیلی قانونی وجوہات', 'long_text'),
      f('f-wnap-fr', 'final_relief', 'Final Relief Requested', 'مطلوبہ حتمی ریلیف'),
      f('f-wnap-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
    ],
  },
  {
    id: 'tpl-wn-revision-criminal',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-writs-appeals',
    title: 'Criminal Appeal u/s 417 Cr.PC / Criminal Revision u/s 435-439 Cr.PC',
    title_ur: 'فوجداری اپیل (417 ض ف) یا فوجداری نگرانی (435/439 ض ف)',
    description: 'Criminal Appeal against acquittal or Criminal Revision challenging Magistrate/Trial Court order in 249-A / Superdari / charge.',
    description_ur: 'بریت کے خلاف فوجداری اپیل (417) یا ماتحت فوجداری عدالت کے حکم (249-A، سپرداری وغیرہ) کے خلاف نگرانی۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF LEARNED SESSIONS JUDGE / HONOURABLE HIGH COURT, {{city}}

Criminal Appeal / Revision No. ____ / 2026

{{petitioner_name}}, S/O {{petitioner_father}}, Resident of {{petitioner_address}} ... PETITIONER / APPELLANT
VERSUS
1. The State
2. {{accused_respondent}}                                                       ... RESPONDENTS

{{petition_heading}} AGAINST IMPUGNED ORDER / JUDGMENT DATED {{impugned_date}} IN CASE FIR NO. {{fir_no}} P.S. {{police_station}}

Respectfully Sheweth:
1. That briefly the facts of FIR No. {{fir_no}} dated {{fir_date}} u/s {{offence_sections}} P.S. {{police_station}} are: {{case_facts}}.
2. That vide impugned order/judgment dated {{impugned_date}}, the learned Trial Court erred in law and fact by {{impugned_error}}.
3. GROUNDS:
{{grounds_text}}

PRAYER:
It is prayed that the instant Criminal Appeal / Revision may kindly be accepted, the impugned order/judgment dated {{impugned_date}} be set aside, and justice be meted out in accordance with law.

PETITIONER: {{petitioner_name}} | Through Counsel: {{advocate_name}}`,
    fields: [
      f('f-wncr-ct', 'city', 'City', 'شہر'),
      f('f-wncr-pn', 'petitioner_name', 'Petitioner / Appellant Name', 'سائل / اپیل کنندہ کا نام', 'name'),
      f('f-wncr-pf', 'petitioner_father', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wncr-pa', 'petitioner_address', 'Address', 'پتہ', 'address'),
      f('f-wncr-ar', 'accused_respondent', 'Private Respondent(s)', 'دیگر فریق / ملزمان'),
      f('f-wncr-hd', 'petition_heading', 'Heading (Criminal Revision u/s 435-439 / Appeal u/s 417 CrPC)', 'عنوان نگرانی یا اپیل', 'short_text', true, 'CRIMINAL REVISION UNDER SECTIONS 435/439 CR.PC'),
      f('f-wncr-id', 'impugned_date', 'Impugned Order Date', 'مخالف حکم کی تاریخ', 'date'),
      f('f-wncr-fn', 'fir_no', 'FIR No.', 'ایف آئی آر نمبر'),
      f('f-wncr-fd', 'fir_date', 'FIR Date', 'تاریخِ ایف آئی آر', 'date'),
      f('f-wncr-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wncr-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wncr-cf', 'case_facts', 'Brief Case Facts', 'مقدمہ کے مختصر حقائق', 'long_text'),
      f('f-wncr-ie', 'impugned_error', 'Summary of Trial Court Order', 'ٹرائل کورٹ کے غلط حکم کا خلاصہ'),
      f('f-wncr-gr', 'grounds_text', 'Legal Grounds', 'قانونی وجوہات', 'long_text'),
      f('f-wncr-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
    ],
  },

  // ==========================================================================
  // 3. BAIL PETITIONS & SURETY BONDS (ضمانت اور مچلکہ / ضمانت نامہ)
  // ==========================================================================
  {
    id: 'tpl-wn-bail-after-arrest',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-bail-surety',
    title: 'Petition for Post-Arrest Bail u/s 497 Cr.PC (Magistrate / Sessions)',
    title_ur: 'درخواست ضمانت بعد از گرفتاری زیر دفعہ 497 ضابطہ فوجداری',
    description: 'Post-arrest bail petition (497 Cr.PC) citing false implication, no recovery, further inquiry (Sec 497(2)), and readiness for surety bonds.',
    description_ur: 'گرفتار ملزم کی رہائی کے لیے علاقہ مجسٹریٹ یا سیشن عدالت میں دفعہ 497 ضابطہ فوجداری کی ضمانت کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

Post-Arrest Bail Petition No. ____ / 2026

{{accused_name}}, S/O {{accused_father}}, Resident of {{accused_address}}
(Presently confined in Judicial Lockup, District Jail {{city}})       ... PETITIONER

VERSUS

The State                                                             ... RESPONDENT

PETITION UNDER SECTION 497 CR.PC FOR GRANT OF BAIL AFTER ARREST IN CASE FIR NO. {{fir_no}}, DATED {{fir_date}}, U/S {{offence_sections}}, P.S. {{police_station}}, {{city}}

Respectfully Sheweth:
1. That the Petitioner has been falsely implicated in the above-noted FIR with mala fide intentions and ulterior motives.
2. That the allegations leveled in the FIR are false, frivolous, and concocted: {{case_facts_and_defence}}.
3. That nothing incriminating was recovered from the possession of the Petitioner, and the Petitioner is no more required for investigation.
4. That the alleged offence does not fall within the prohibitory clause of Section 497 Cr.PC and the case requires further inquiry u/s 497(2) Cr.PC.
5. That the Petitioner is a previous non-convict and is ready to furnish reliable surety bonds to the entire satisfaction of this Honourable Court.

PRAYER:
It is respectfully prayed that the Petitioner may kindly be admitted to Post-Arrest Bail till final decision of the case.

PETITIONER: {{accused_name}} (Through Counsel: {{advocate_name}})
Dated: {{date}}`,
    fields: [
      f('f-wnba-cn', 'court_name', 'Court Name', 'عدالت کا نام', 'short_text', true, 'LEARNED ILLAQA MAGISTRATE / ADDITIONAL SESSIONS JUDGE'),
      f('f-wnba-ct', 'city', 'City', 'شہر'),
      f('f-wnba-an', 'accused_name', 'Accused / Petitioner Name', 'ملزم کا نام', 'name'),
      f('f-wnba-af', 'accused_father', 'Father Name', 'ولدیت ملزم', 'father_name'),
      f('f-wnba-aa', 'accused_address', 'Residential Address', 'پتہ ملزم', 'address'),
      f('f-wnba-fn', 'fir_no', 'FIR No.', 'ایف آئی آر نمبر'),
      f('f-wnba-fd', 'fir_date', 'FIR Date', 'تاریخِ ایف آئی آر', 'date'),
      f('f-wnba-os', 'offence_sections', 'PPC / Offence Sections', 'دفعاتِ جرم'),
      f('f-wnba-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnba-cf', 'case_facts_and_defence', 'Defence Facts / Grounds for Bail', 'دفاعی نکات و وجوہاتِ ضمانت', 'long_text'),
      f('f-wnba-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wnba-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-bail-before-arrest',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-bail-surety',
    title: 'Petition for Pre-Arrest Bail u/s 498 Cr.PC (Sessions Court)',
    title_ur: 'درخواست ضمانت قبل از گرفتاری زیر دفعہ 498 ضابطہ فوجداری',
    description: 'Pre-arrest anticipatory bail petition (498 Cr.PC) highlighting mala fide police involvement, political/civil rivalry, and readiness to join investigation.',
    description_ur: 'مقدمے میں گرفتاری سے قبل سیشن عدالت میں دفعہ 498 ضابطہ فوجداری کے تحت عبوری ضمانت کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF LEARNED SESSIONS JUDGE, {{city}}

Pre-Arrest Bail Petition No. ____ / 2026

{{petitioner_name}}, S/O {{petitioner_father}}, CNIC No. {{petitioner_cnic}},
Resident of {{petitioner_address}}                                ... PETITIONER

VERSUS

The State                                                         ... RESPONDENT

PETITION UNDER SECTION 498 CR.PC FOR GRANT OF PRE-ARREST BAIL IN CASE FIR NO. {{fir_no}}, DATED {{fir_date}}, U/S {{offence_sections}}, P.S. {{police_station}}, {{city}}

Respectfully Sheweth:
1. That the Petitioner has been falsely nominated in FIR No. {{fir_no}} out of mala fide, enmity, and ulterior motives.
2. That the Petitioner is completely innocent and has not committed the alleged offence: {{defence_grounds}}.
3. That the local police are bent upon arresting the Petitioner solely to humiliate, disgrace, and cause irreparable loss to his reputation.
4. That the Petitioner undertakes to join investigation and furnish solvent surety bonds to the satisfaction of this Honourable Court.

PRAYER:
It is prayed that ad-interim Pre-Arrest Bail may kindly be granted to the Petitioner immediately and confirmed after notice to the State/Complainant.

PETITIONER: {{petitioner_name}} | Through Counsel: {{advocate_name}}
Dated: {{date}} | (Affidavit Attached)`,
    fields: [
      f('f-wnbb-ct', 'city', 'Sessions Division City', 'شہر'),
      f('f-wnbb-pn', 'petitioner_name', 'Petitioner Name', 'سائل کا نام', 'name'),
      f('f-wnbb-pf', 'petitioner_father', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnbb-pc', 'petitioner_cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnbb-pa', 'petitioner_address', 'Address', 'پتہ', 'address'),
      f('f-wnbb-fn', 'fir_no', 'FIR No.', 'ایف آئی آر نمبر'),
      f('f-wnbb-fd', 'fir_date', 'FIR Date', 'تاریخِ ایف آئی آر', 'date'),
      f('f-wnbb-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wnbb-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnbb-dg', 'defence_grounds', 'Mala Fide & Defence Grounds', 'بدنیتی اور بے گناہی کی وجوہات', 'long_text'),
      f('f-wnbb-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wnbb-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-bail-urdu',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-bail-surety',
    title: 'Criminal Bail Petition in Urdu (497 / 498 Cr.PC)',
    title_ur: 'درخواست ضمانت بعد از گرفتاری / قبل از گرفتاری (اردو فارمیٹ)',
    description: 'Complete Urdu criminal bail application before Illaqa Magistrate or Sessions Court with standard bail grounds.',
    description_ur: 'مجسٹریٹ یا سیشن عدالت میں جمع کرانے کے لیے فوجداری مقدمے کی مکمل اردو درخواستِ ضمانت۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بعدالت جناب {{court_name}}، {{city}}

{{accused_name}} ولد {{accused_father}}، ساکن {{accused_address}} (سائل / ملزم)
بنام
سرکار (مسؤل علیہ)

مقدمہ نمبر {{fir_no}} مورخہ {{fir_date}} بجرم {{offence_sections}} تھانہ {{police_station}}، {{city}}

درخواست ضمانت {{bail_type}} زیر دفعہ {{crpc_section}} ضابطہ فوجداری

جناب عالی! سائل حسبِ ذیل عرض گزار ہے:
1۔ یہ کہ سائل بے گناہ ہے اور اسے مقدمہ ہٰذا میں جھوٹا و بے بنیاد ملوث کیا گیا ہے۔
2۔ یہ کہ مقدمہ کی اصل حقیقت یہ ہے کہ: {{defence_facts}}۔
3۔ یہ کہ سائل سے کوئی برآمدگی نہ ہوئی ہے اور مزید تفتیش کی ضرورت باقی نہیں رہی، جبکہ مقدمہ مزید انکوائری (Further Inquiry) کا محتاج ہے۔
4۔ یہ کہ سائل پہلے سے سزا یافتہ نہ ہے اور عدالتِ حضور کے اطمینان بخش معتبر ضمانت نامہ پیش کرنے کو تیار ہے۔

اندریں حالات استدعا ہے کہ سائل کی درخواست ضمانت منظور کرتے ہوئے رہائی کا حکم صادر فرمایا جاوے۔

العارض: {{accused_name}} | بذریعہ کونسل: {{advocate_name}}
مورخہ: {{date}}`,
    fields: [
      f('f-wnbu-cn', 'court_name', 'Court Designation', 'عدالت کا نام', 'short_text', true, 'علاقہ مجسٹریٹ / ایڈیشنل سیشن جج'),
      f('f-wnbu-ct', 'city', 'City', 'شہر'),
      f('f-wnbu-an', 'accused_name', 'Accused / Petitioner Name', 'ملزم کا نام', 'name'),
      f('f-wnbu-af', 'accused_father', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnbu-aa', 'accused_address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnbu-fn', 'fir_no', 'FIR No.', 'مقدمہ نمبر'),
      f('f-wnbu-fd', 'fir_date', 'FIR Date', 'تاریخِ مقدمہ', 'date'),
      f('f-wnbu-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wnbu-ps', 'police_station', 'Police Station', 'تھانہ'),
      {
        id: 'f-wnbu-bt',
        placeholder_key: 'bail_type',
        label: 'Bail Type',
        label_ur: 'قسم ضمانت',
        field_type: 'dropdown',
        required: true,
        options: ['بعد از گرفتاری', 'قبل از گرفتاری'],
        options_ur: ['بعد از گرفتاری', 'قبل از گرفتاری'],
        default_value: 'بعد از گرفتاری',
      },
      f('f-wnbu-sc', 'crpc_section', 'Cr.PC Section (497 / 498)', 'دفعہ ضابطہ فوجداری', 'short_text', true, '497'),
      f('f-wnbu-df', 'defence_facts', 'Defence Grounds', 'بے گناہی و ضمانت کی وجوہات', 'long_text'),
      f('f-wnbu-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnbu-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-surety-bond-court',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-bail-surety',
    title: 'Court Surety Bond (Bail / Superdari of Car / Guardianship / Succession)',
    title_ur: 'عدالتی ضمانت نامہ / مچلکہ (ضمانت ملزم، سپرداری گاڑی، گارڈین شپ و جانشینی)',
    description: 'Official Surety Bond executed by guarantor before Trial Court / High Court for bail, vehicle superdari, guardianship, or succession certificate.',
    description_ur: 'عدالت میں ملزم کی ضمانت، گاڑی کی سپرداری، گارڈین شپ یا جانشینی سرٹیفکیٹ کے لیے ضامن کا باضابطہ ضمانت نامہ۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

Case Title: {{case_title}}
SURETY BOND FOR {{bond_purpose}}

THIS SURETY BOND is executed at {{city}} on this {{date}} by {{surety_name}}, S/O {{surety_father}}, CNIC No. {{surety_cnic}}, Resident of {{surety_address}} (hereinafter called the "Surety"):

WHEREAS this Honourable Court has been pleased to order {{court_order_summary}} on furnishing a solvent surety in the sum of PKR {{bond_amount}}/-.

NOW THEREFORE I, {{surety_name}}, hereby stand surety for {{principal_person}} and solemnly bind myself that {{surety_obligation}}, and in case of any default or breach of the order of this Honourable Court, I hereby bind myself, my heirs, and my property ({{surety_asset_details}}) to forfeit and pay to the State / Court the sum of PKR {{bond_amount}}/-.

EXECUTANT / SURETY: ________________________
Name: {{surety_name}} | CNIC: {{surety_cnic}}

WITNESS 1: {{witness_1}}        WITNESS 2: {{witness_2}}
(Affidavit & Property / Registry / Pay Order Copy Attached)`,
    fields: [
      f('f-wnsb-cn', 'court_name', 'Court Name', 'عدالت کا نام'),
      f('f-wnsb-ct', 'city', 'City', 'شہر'),
      f('f-wnsb-tt', 'case_title', 'Case Title & No. (e.g. State Vs Accused / FIR No.)', 'عنوان مقدمہ'),
      {
        id: 'f-wnsb-bp',
        placeholder_key: 'bond_purpose',
        label: 'Bond Purpose',
        label_ur: 'مقصد ضمانت نامہ',
        field_type: 'dropdown',
        required: true,
        options: ['GRANT OF BAIL', 'SUPERDARI OF VEHICLE / PROPERTY', 'GUARDIANSHIP CERTIFICATE', 'SUCCESSION CERTIFICATE'],
        options_ur: ['ضمانت ملزم', 'سپرداری گاڑی / جائیداد', 'گارڈین شپ سرٹیفکیٹ', 'جانشینی سرٹیفکیٹ'],
        default_value: 'GRANT OF BAIL',
      },
      f('f-wnsb-dt', 'date', 'Date', 'تاریخ', 'date'),
      f('f-wnsb-sn', 'surety_name', 'Surety (Guarantor) Name', 'ضامن کا نام', 'name'),
      f('f-wnsb-sf', 'surety_father', 'Surety Father Name', 'ولدیت ضامن', 'father_name'),
      f('f-wnsb-sc', 'surety_cnic', 'Surety CNIC', 'شناختی کارڈ ضامن', 'cnic'),
      f('f-wnsb-sa', 'surety_address', 'Surety Address', 'پتہ ضامن', 'address'),
      f('f-wnsb-os', 'court_order_summary', 'Court Order Reference & Date', 'عدالتی حکم کی تفصیل و تاریخ'),
      f('f-wnsb-ba', 'bond_amount', 'Surety Bond Amount (PKR)', 'ضمانتی مچلکہ کی رقم', 'amount'),
      f('f-wnsb-pp', 'principal_person', 'Accused / Petitioner / Minor Name', 'ملزم / سائل کا نام', 'name'),
      f('f-wnsb-ob', 'surety_obligation', 'Surety Obligation (Appear on every hearing / Produce vehicle)', 'ضامن کی ذمہ داری', 'long_text', true, 'the accused/petitioner shall appear before this Court on every hearing date / produce the vehicle whenever ordered'),
      f('f-wnsb-as', 'surety_asset_details', 'Solvency Asset (Fard / Registry / Bank Guarantee)', 'ضمانتی اثاثہ (فرد / رجسٹری / پے آرڈر)', 'short_text', true, 'Property / Registry / Bank Account'),
      f('f-wnsb-w1', 'witness_1', 'Witness 1 (Name & CNIC)', 'گواہ 1', 'short_text', false, '____________________'),
      f('f-wnsb-w2', 'witness_2', 'Witness 2 (Name & CNIC)', 'گواہ 2', 'short_text', false, '____________________'),
    ],
  },

  // ==========================================================================
  // 4. WRITTEN STATEMENTS, REPLIES & ARGUMENTS (جواب دعویٰ و تحریری بحث)
  // ==========================================================================
  {
    id: 'tpl-wn-written-statement-reply',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-replies',
    title: 'Written Statement / Written Reply (With Preliminary Objections & On Merits)',
    title_ur: 'جواب دعویٰ یا تحریری جواب درخواست (مع عذراتِ ابتدائی و امر واقعی)',
    description: 'Comprehensive Written Statement to Civil Suit or Written Reply to Order 7 Rule 11 / Contempt / Setting Aside Ex-Parte application.',
    description_ur: 'سول دعویٰ کا مکمل جواب دعویٰ یا آرڈر 7 رول 11، توہین عدالت و یکطرفہ ڈگری منسوخی درخواست کا تحریری جواب۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

Case No.: {{case_no}} | {{case_title}}
{{pleading_heading}}

Respectfully Sheweth:
PRELIMINARY OBJECTIONS:
1. That the instant suit / application is false, frivolous, vexatious, and not maintainable in its present form, hence liable to be dismissed with special costs u/s 35-A CPC.
2. That the Plaintiff / Applicant has no cause of action or locus standi to file the instant proceedings.
3. That the Plaintiff / Applicant has not come to this Honourable Court with clean hands and has suppressed material facts, hence not entitled to any discretionary relief.
4. That the suit / application is barred by law / limitation / estoppel / Order 2 Rule 2 CPC.

ON MERITS (PARA-WISE REPLY):
{{parawise_reply}}

PRAYER:
It is respectfully prayed that the instant suit / application may kindly be dismissed with special costs in the interest of justice.

{{party_role}}: {{party_name}} | Through Counsel: {{advocate_name}}
VERIFICATION: Verified on oath at {{city}} on {{date}} that preliminary objections and para-wise reply are true and correct.`,
    fields: [
      f('f-wnws-cn', 'court_name', 'Court Name', 'عدالت کا نام'),
      f('f-wnws-ct', 'city', 'City', 'شہر'),
      f('f-wnws-no', 'case_no', 'Case / Suit No.', 'مقدمہ نمبر'),
      f('f-wnws-tt', 'case_title', 'Case Title (Party A Vs Party B)', 'عنوان مقدمہ'),
      {
        id: 'f-wnws-hd',
        placeholder_key: 'pleading_heading',
        label: 'Pleading Type',
        label_ur: 'نوعیت جواب',
        field_type: 'dropdown',
        required: true,
        options: ['WRITTEN STATEMENT ON BEHALF OF DEFENDANT', 'WRITTEN REPLY TO APPLICATION U/O 7 RULE 11 CPC', 'WRITTEN REPLY TO CONTEMPT / EX-PARTE APPLICATION'],
        options_ur: ['جواب دعویٰ از جانب مدعاعلیہ', 'تحریری جواب درخواست آرڈر 7 رول 11', 'تحریری جواب درخواست توہینِ عدالت / یکطرفہ ڈگری'],
        default_value: 'WRITTEN STATEMENT ON BEHALF OF DEFENDANT',
      },
      f('f-wnws-pr', 'parawise_reply', 'Para-Wise Reply on Merits', 'پیرا وار جواب امرِ واقعی', 'long_text'),
      f('f-wnws-rl', 'party_role', 'Filing Party Role (DEFENDANT / RESPONDENT)', 'فریق کی حیثیت', 'short_text', true, 'DEFENDANT / RESPONDENT'),
      f('f-wnws-pn', 'party_name', 'Defendant / Respondent Name', 'فریق کا نام', 'name'),
      f('f-wnws-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnws-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-written-args-249a',
    category_id: 'cat-court-pleadings',
    subcategory_id: 'sub-cp-replies',
    title: 'Written Arguments in Urdu (249-A Cr.PC Acquittal & Sec 250 Compensation)',
    title_ur: 'تحریری بحث (اردو) برائے بریت زیر دفعہ 249-A ضابطہ فوجداری',
    description: 'Detailed Urdu Written Arguments for acquittal of accused under Section 249-A Cr.PC highlighting contradictions, delay, and lack of probability of conviction.',
    description_ur: 'فوجداری مقدمے میں زیر دفعہ 249-A ضابطہ فوجداری باعزت بریت اور معاوضہ کے لیے عدالت میں جمع کرانے کی تحریری بحث۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بعدالت جناب {{court_name}}، {{city}}

عنوان مقدمہ: {{case_title}}
مقدمہ نمبر {{fir_no}} مورخہ {{fir_date}} بجرم {{offence_sections}} تھانہ {{police_station}}
درخواست برائے باعزت بریت ملزم زیر دفعہ 249-A ضابطہ فوجداری (و معاوضہ زیر دفعہ 250 ضابطہ فوجداری)

(تحریری بحث از جانب ملزم / سائل)

جناب عالی!
1۔ یہ کہ مقدمہ عنوانِ بالا مورخہ {{fir_date}} کو بدنیتی اور جھوٹے واقعات کی بنیاد پر درج کروایا گیا ہے، اور استغاثہ کا پورا کیس تضادات کا مجموعہ ہے۔
2۔ یہ کہ ایف آئی آر کے اندراج میں غیر معمولی و بلا جواز تاخیر، میڈیکل و شہادت کے تضادات اور ریکارڈ کے مطابق جرم کا سرزد ہونا ثابت نہیں ہوتا۔
3۔ تفصیلی قانونی و واقعاتی دلائل حسبِ ذیل ہیں:
{{written_arguments_points}}

4۔ یہ کہ ریکارڈ پر موجود شہادت کے باوجود ملزم/سائل کے سزا یاب ہونے کا دور دور تک کوئی امکان (No Probability of Conviction) موجود نہیں ہے۔

اندریں حالات استدعا ہے کہ درخواست زیر دفعہ 249-A ضابطہ فوجداری منظور فرما کر سائل/ملزم کو مقدمہ ہٰذا سے باعزت بری فرمایا جاوے۔

سائل / ملزم: {{accused_name}} | بذریعہ کونسل: {{advocate_name}}
مورخہ: {{date}}`,
    fields: [
      f('f-wnwa-cn', 'court_name', 'Court Name', 'عدالت کا نام', 'short_text', true, 'علاقہ مجسٹریٹ صاحب'),
      f('f-wnwa-ct', 'city', 'City', 'شہر'),
      f('f-wnwa-tt', 'case_title', 'Case Title', 'عنوان مقدمہ', 'short_text', true, 'سرکار بنام ________'),
      f('f-wnwa-fn', 'fir_no', 'FIR No.', 'ایف آئی آر نمبر'),
      f('f-wnwa-fd', 'fir_date', 'FIR Date', 'تاریخِ ایف آئی آر', 'date'),
      f('f-wnwa-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wnwa-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnwa-pt', 'written_arguments_points', 'Key Contradictions & Legal Arguments', 'اہم تضادات اور قانونی دلائل', 'long_text'),
      f('f-wnwa-an', 'accused_name', 'Accused Name', 'ملزم کا نام', 'name'),
      f('f-wnwa-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wnwa-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 5. COURT APPLICATIONS (عدالتی متفرق درخواستیں)
  // ==========================================================================
  {
    id: 'tpl-wn-app-superdari-urdu',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-criminal',
    title: 'Application for Superdari of Car / Motorcycle / Pistol (Urdu)',
    title_ur: 'درخواست سپرداری گاڑی، موٹر سائیکل یا لائسنس یافتہ اسلحہ (اردو)',
    description: 'Application before Illaqa Magistrate for interim custody (Superdari) of seized car, bike, or licensed weapon lying at Police Station.',
    description_ur: 'تھانے میں بند گاڑی، موٹر سائیکل یا لائسنس یافتہ پستول/اسلحہ کی سپرداری پر حوالگی کے لیے مجسٹریٹ کی عدالت میں درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بعدالت جناب علاقہ مجسٹریٹ صاحب تھانہ {{police_station}}، {{city}}

{{applicant_name}} ولد {{father_name}}، شناختی کارڈ نمبر {{cnic}}، ساکن {{address}}   (سائل)
بنام
سرکار                                                                            (مسؤل علیہ)

مقدمہ نمبر {{fir_no}} بجرم {{offence_sections}} مورخہ {{fir_date}} تھانہ {{police_station}}، {{city}}

درخواست برائے سپرداری {{item_type}} ({{item_details}})

جناب عالی! سائل حسبِ ذیل عرض گزار ہے:
1۔ یہ کہ سائل کی ملکیتی {{item_type}} تفصیل: {{item_details}} مقدمہ عنوان بالا میں اس وقت زیرِ تحویل پولیس تھانہ {{police_station}} ہے۔
2۔ یہ کہ سائل مذکورہ {{item_type}} کا واحد قانونی مالک ہے اور کوئی دیگر دعویدار نہ ہے۔ اصل کاغذات / لائسنس منسلک ہیں۔
3۔ یہ کہ مزید تھانے میں کھڑے/پڑے رہنے سے مذکورہ گاڑی/مال کو ناقابلِ تلافی نقصان پہنچنے کا اندیشہ ہے۔
4۔ یہ کہ سائل عدالتِ حضور کے حکم کے مطابق گاڑی/مال ہر پیشی پر پیش کرنے کا پابند رہے گا اور معقول ضمانت نامہ جمع کروانے کو تیار ہے۔

اندریں حالات استدعا ہے کہ {{item_type}} مذکورہ بالا بر سپرداری، حوالے سائل کیے جانے کا حکم صادر فرمایا جاوے۔

العارض: {{applicant_name}} ({{cnic}}) | بذریعہ کونسل: {{advocate_name}}
مورخہ: {{date}}`,
    fields: [
      f('f-wnsp1-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnsp1-ct', 'city', 'City', 'شہر'),
      f('f-wnsp1-an', 'applicant_name', 'Applicant (Owner) Name', 'سائل / مالک کا نام', 'name'),
      f('f-wnsp1-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnsp1-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnsp1-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnsp1-fr', 'fir_no', 'FIR No.', 'مقدمہ نمبر'),
      f('f-wnsp1-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wnsp1-fd', 'fir_date', 'FIR Date', 'تاریخِ مقدمہ', 'date'),
      {
        id: 'f-wnsp1-tp',
        placeholder_key: 'item_type',
        label: 'Seized Item Type',
        label_ur: 'شے کی قسم',
        field_type: 'dropdown',
        required: true,
        options: ['گاڑی', 'موٹر سائیکل', 'لائسنس یافتہ پستول / اسلحہ'],
        options_ur: ['گاڑی', 'موٹر سائیکل', 'لائسنس یافتہ پستول / اسلحہ'],
        default_value: 'گاڑی',
      },
      f('f-wnsp1-dtl', 'item_details', 'Registration No, Engine/Chassis or Weapon License No.', 'رجسٹریشن نمبر، انجن و چیسز نمبر یا اسلحہ لائسنس نمبر', 'long_text'),
      f('f-wnsp1-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wnsp1-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-app-249a-265k',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-criminal',
    title: 'Application for Acquittal u/s 249-A / 265-K Cr.PC',
    title_ur: 'درخواست بریت ملزم زیر دفعہ 249-A / 265-K ضابطہ فوجداری',
    description: 'Statutory acquittal application in Magisterial (249-A) or Sessions/High Court (265-K) trial where charge is groundless with no chance of conviction.',
    description_ur: 'فوجداری مقدمے میں بے بنیاد الزامات اور سزا کا امکان نہ ہونے پر مجسٹریٹ (249-A) یا سیشن عدالت (265-K) میں بریت کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

State   VERSUS   {{accused_name}} etc.
Case FIR No. {{fir_no}} dated {{fir_date}} u/s {{offence_sections}} P.S. {{police_station}}

APPLICATION UNDER SECTION {{section_no}} CR.PC FOR ACQUITTAL OF ACCUSED/APPLICANT

Respectfully Sheweth:
1. That the Applicant/Accused is facing trial in the above-captioned case on false, baseless, and fabricated allegations.
2. That from the bare perusal of the FIR, challan, and statements recorded so far, no offence whatsoever is made out against the Applicant/Accused: {{acquittal_grounds}}.
3. That the prosecution case suffers from glaring legal infirmities and there is zero probability of the Applicant being convicted of any offence; continuing trial would be a futile exercise and abuse of process of Court.

PRAYER:
It is most respectfully prayed that this application may kindly be accepted and the Applicant/Accused may be acquitted forthwith under Section {{section_no}} Cr.PC.

APPLICANT: {{accused_name}} | Through Counsel: {{advocate_name}}
Dated: {{date}}`,
    fields: [
      f('f-wnaqc-cn', 'court_name', 'Court Name', 'عدالت کا نام'),
      f('f-wnaqc-ct', 'city', 'City', 'شہر'),
      f('f-wnaqc-an', 'accused_name', 'Accused / Applicant Name', 'ملزم کا نام', 'name'),
      f('f-wnaqc-fn', 'fir_no', 'FIR No.', 'ایف آئی آر نمبر'),
      f('f-wnaqc-fd', 'fir_date', 'FIR Date', 'تاریخِ ایف آئی آر', 'date'),
      f('f-wnaqc-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wnaqc-ps', 'police_station', 'Police Station', 'تھانہ'),
      {
        id: 'f-wnaqc-sn',
        placeholder_key: 'section_no',
        label: 'Cr.PC Section (249-A Magistrate / 265-K Sessions)',
        label_ur: 'دفعہ ضابطہ فوجداری',
        field_type: 'dropdown',
        required: true,
        options: ['249-A', '265-K'],
        options_ur: ['249-A (مجسٹریٹ)', '265-K (سیشن عدالت)'],
        default_value: '249-A',
      },
      f('f-wnaqc-gr', 'acquittal_grounds', 'Specific Grounds & Prosecution Defects', 'بریت کے قانونی وجوہات و نقائص', 'long_text'),
      f('f-wnaqc-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wnaqc-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-app-22a-fir',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-criminal',
    title: 'Petition u/s 22-A & 22-B Cr.PC (Ex-Officio Justice of Peace — FIR Registration)',
    title_ur: 'درخواست زیر دفعہ 22-A / 22-B ضابطہ فوجداری برائے اندراج مقدمہ و تحفظ',
    description: 'Petition before Additional Sessions Judge (Ex-Officio Justice of Peace) seeking direction to SHO for registration of FIR of cognizable offence.',
    description_ur: 'تھانہ کی جانب سے ایف آئی آر درج نہ کرنے پر سیشن عدالت (جسٹس آف پیس) میں اندراج مقدمہ کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF EX-OFFICIO JUSTICE OF PEACE / ADDITIONAL SESSIONS JUDGE, {{city}}

Criminal Misc. Petition No. ____ / 2026

{{petitioner_name}}, S/O {{petitioner_father}}, CNIC No. {{petitioner_cnic}},
Resident of {{petitioner_address}}                                ... PETITIONER

VERSUS

1. Station House Officer (SHO), P.S. {{police_station}}, {{city}}
2. Senior Superintendent of Police (Complaints), {{city}}
3. {{proposed_accused}}                                           ... RESPONDENTS

PETITION UNDER SECTION 22-A & 22-B CR.PC FOR REGISTRATION OF CRIMINAL CASE (FIR)

Respectfully Sheweth:
1. That on {{incident_date}}, the proposed accused (Respondent No. 3) committed a cognizable offence against the Petitioner, details whereof are: {{incident_details}}.
2. That the Petitioner immediately submitted a written application to Respondent No. 1 (SHO P.S. {{police_station}}) on {{police_app_date}} and also approached SSP Complaints, however the police have failed to discharge their statutory duty under Section 154 Cr.PC.
3. That the facts clearly disclose commission of a cognizable offence and the Petitioner has no alternative efficacious remedy.

PRAYER:
It is prayed that Respondent No. 1 (SHO P.S. {{police_station}}) may kindly be directed to record the Petitioner's statement under Section 154 Cr.PC and register a criminal case against the culprits strictly in accordance with law.

PETITIONER: {{petitioner_name}} | Through Counsel: {{advocate_name}}
Dated: {{date}} | (Copy of Police Application & Receipt Attached)`,
    fields: [
      f('f-wn22-ct', 'city', 'District / Sessions City', 'شہر / ضلع'),
      f('f-wn22-pn', 'petitioner_name', 'Petitioner Name', 'سائل کا نام', 'name'),
      f('f-wn22-pf', 'petitioner_father', 'Petitioner Father Name', 'ولدیت سائل', 'father_name'),
      f('f-wn22-pc', 'petitioner_cnic', 'Petitioner CNIC', 'شناختی کارڈ سائل', 'cnic'),
      f('f-wn22-pa', 'petitioner_address', 'Petitioner Address', 'پتہ سائل', 'address'),
      f('f-wn22-ps', 'police_station', 'Police Station', 'متعلقہ تھانہ'),
      f('f-wn22-pr', 'proposed_accused', 'Proposed Accused Name(s) & Address', 'مبینہ ملزمان کے نام و پتے', 'long_text'),
      f('f-wn22-id', 'incident_date', 'Date of Occurrence', 'تاریخِ وقوعہ', 'date'),
      f('f-wn22-in', 'incident_details', 'Details of Cognizable Offence', 'وقوعہ و قابلِ دست اندازی جرم کی تفصیل', 'long_text'),
      f('f-wn22-pd', 'police_app_date', 'Date Application Submitted to SHO', 'تھانے میں درخواست دینے کی تاریخ', 'date'),
      f('f-wn22-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wn22-dt', 'date', 'Filing Date', 'تاریخِ دائرگی', 'date'),
    ],
  },
  {
    id: 'tpl-wn-app-426-warrant-surety',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-criminal',
    title: 'Criminal Misc Apps (426 CrPC Suspension / Cancel Warrant / Exemption / Release Surety)',
    title_ur: 'متفرق فوجداری درخواستیں (معطلی سزا 426، منسوخی وارنٹ، حاضری معافی، واپسی ضمانت نامہ)',
    description: 'Flexible court application covering Suspension of Sentence u/s 426 Cr.PC, Cancellation of Arrest Warrant, Exemption from Appearance, or Release of Surety.',
    description_ur: 'معطلی سزا 426، منسوخی وارنٹ گرفتاری، ایک روزہ حاضری معافی یا ضمانت نامہ/مچلکہ واپسی کی عدالتی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

Case No. / FIR No.: {{case_ref}} | {{case_title}}
APPLICATION FOR {{application_purpose}}

Respectfully Sheweth:
1. That the above-titled matter is pending adjudication before this Honourable Court and fixed for {{hearing_date}}.
2. Grounds & Justification:
{{application_grounds}}

3. That the application is made bona fide and in the interest of justice without any intention to delay proceedings.

PRAYER:
It is most respectfully prayed that this application may kindly be allowed and {{specific_prayer}}.

APPLICANT: {{applicant_name}} | Through Counsel: {{advocate_name}}
Dated: {{date}}`,
    fields: [
      f('f-wn426-cn', 'court_name', 'Court Name', 'عدالت کا نام'),
      f('f-wn426-ct', 'city', 'City', 'شہر'),
      f('f-wn426-rf', 'case_ref', 'Case / FIR / Appeal No.', 'مقدمہ / ایف آئی آر / اپیل نمبر'),
      f('f-wn426-tt', 'case_title', 'Case Title', 'عنوان مقدمہ'),
      {
        id: 'f-wn426-pr',
        placeholder_key: 'application_purpose',
        label: 'Application Type',
        label_ur: 'درخواست کی قسم',
        field_type: 'dropdown',
        required: true,
        options: [
          'SUSPENSION OF SENTENCE U/S 426 CR.PC',
          'CANCELLATION OF WARRANT OF ARREST',
          'EXEMPTION FROM PERSONAL APPEARANCE',
          'RELEASE OF SURETY BOND / MACHALKA',
        ],
        options_ur: [
          'معطلی سزا زیر دفعہ 426 ض ف',
          'منسوخی وارنٹ گرفتاری',
          'حاضری معافی',
          'واپسی و اخراج ضمانت نامہ / مچلکہ',
        ],
        default_value: 'CANCELLATION OF WARRANT OF ARREST',
      },
      f('f-wn426-hd', 'hearing_date', 'Date of Hearing', 'تاریخ پیشی', 'date'),
      f('f-wn426-gr', 'application_grounds', 'Factual Grounds (Medical / Sentence / Acquittal / Appearance)', 'درخواست کی وجوہات', 'long_text'),
      f('f-wn426-sp', 'specific_prayer', 'Specific Prayer / Order Requested', 'مطلوبہ استدعا'),
      f('f-wn426-an', 'applicant_name', 'Applicant / Surety Name', 'سائل / ضامن کا نام', 'name'),
      f('f-wn426-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wn426-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-app-stay-o39',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-civil-family',
    title: 'Stay Application u/o XXXIX Rule 1 & 2 CPC (Temporary Injunction)',
    title_ur: 'درخواست حکمِ امتناعی عارضی زیر آرڈر 39 رول 1 و 2 ضابطہ دیوانی',
    description: 'Application for temporary stay/status quo under Order XXXIX Rules 1 & 2 read with Section 151 CPC filed alongside Civil Suit.',
    description_ur: 'دیوانی دعویٰ کے ساتھ جائیداد کی منتقلی یا تعمیر روکنے کے لیے عارضی اسٹے آرڈر (حکمِ امتناعی) کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

{{plaintiff_name}}    VERSUS    {{defendant_name}}
({{suit_title}})

APPLICATION UNDER ORDER XXXIX RULE 1 & 2 READ WITH SECTION 151 CPC FOR GRANT OF TEMPORARY INJUNCTION

Respectfully Sheweth:
1. That the Petitioner/Plaintiff has filed the accompanying main suit before this Honourable Court, the contents whereof may be read as an integral part of this application.
2. That the Petitioner has a strong prima facie case, balance of convenience lies wholly in favour of the Petitioner, and if the Respondents are not restrained from {{restrained_act}}, the Petitioner shall suffer irreparable loss and injury.

PRAYER:
It is respectfully prayed that pending final decision of the main suit, ad-interim and temporary injunction may kindly be granted restraining the Respondents from {{restrained_act}} over the suit property.

APPLICANT / PLAINTIFF: {{plaintiff_name}} | Through Counsel: {{advocate_name}}
Dated: {{date}} | (Affidavit Attached)`,
    fields: [
      f('f-wn39-cn', 'court_name', 'Civil Court Name', 'عدالت کا نام'),
      f('f-wn39-ct', 'city', 'City', 'شہر'),
      f('f-wn39-pn', 'plaintiff_name', 'Plaintiff Name', 'مدعی کا نام', 'name'),
      f('f-wn39-dn', 'defendant_name', 'Defendant Name', 'مدعاعلیہ کا نام', 'name'),
      f('f-wn39-st', 'suit_title', 'Main Suit Title', 'اصل دعویٰ کا عنوان'),
      f('f-wn39-ra', 'restrained_act', 'Act to be Restrained (Alienating / Constructing / Dispossessing)', 'جس عمل کو روکنا مقصود ہے', 'long_text', true, 'alienating, transferring, changing the nature of, or interfering in possession of the suit property'),
      f('f-wn39-av', 'advocate_name', 'Counsel Name', 'وکیل کا نام', 'name'),
      f('f-wn39-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-app-guardianship',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-civil-family',
    title: 'Guardianship Certificate & Minor Custody Petition (Urdu & English — G&W Act)',
    title_ur: 'درخواست گارڈین شپ سرٹیفکیٹ (ذات و جائیداد نابالغان) و حضانت بچہ (Sec 7/12/25)',
    description: 'Petition under Guardian & Wards Act 1890 for Guardianship Certificate (person & property of minors) or temporary/permanent child custody u/s 12 & 25.',
    description_ur: 'گارڈین جج کی عدالت میں نابالغ بچوں کی ذات و جائیداد کی سرپرستی (گارڈین شپ) یا بچوں کی حوالگی (دفعہ 12/25) کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بعدالت جناب گارڈین جج صاحب، {{city}}

{{petitioner_name}} ولد/زوجہ/بیوہ {{petitioner_father}}، شناختی کارڈ نمبر {{petitioner_cnic}}، ساکن {{petitioner_address}} (سائل / سائلہ)
بنام
{{respondents}}                                                                                              (مسؤل علیہم)

درخواست زیر {{gw_section}} گارڈین اینڈ وارڈز ایکٹ 1890 برائے {{petition_purpose}}

جناب عالی! سائل/سائلہ حسبِ ذیل عرض گزار ہے:
1۔ نابالغان کے کوائف (نام، عمر/تاریخ پیدائش و موجودہ تحویل):
{{minors_details}}

2۔ نابالغان کی منقولہ یا غیر منقولہ جائیداد / بینک رقم کی تفصیل (اگر کوئی ہے):
{{minor_property_details}}

3۔ نابالغان کے قریبی رشتہ داران کے نام و پتہ:
{{near_relatives}}

4۔ وجوہات و فلاحِ نابالغان (Welfare of Minors):
{{welfare_grounds}}

استدعا:
اندریں حالات استدعا ہے کہ نابالغان کی بہتر تعلیم، پرورش و فلاح کے پیشِ نظر سائل/سائلہ کو نابالغان کی ذات/جائیداد کا قانونی ولی/گارڈین مقرر فرمایا جاوے (یا حضانت و ملاقات شیڈول مقرر فرمایا جاوے)۔

سائل / سائلہ: {{petitioner_name}} ({{petitioner_cnic}}) | بذریعہ کونسل: {{advocate_name}}
مورخہ: {{date}} | (تصدیق بمقام {{city}} بروز {{date}})`,
    fields: [
      f('f-wngw-ct', 'city', 'City', 'شہر'),
      f('f-wngw-pn', 'petitioner_name', 'Petitioner Name', 'سائل / سائلہ کا نام', 'name'),
      f('f-wngw-pf', 'petitioner_father', 'Father / Late Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wngw-pc', 'petitioner_cnic', 'Petitioner CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wngw-pa', 'petitioner_address', 'Petitioner Address', 'پتہ', 'address'),
      f('f-wngw-rs', 'respondents', 'Respondent (Cousins/Spouse/Public at Large)', 'مسؤل علیہم (عوام الناس یا فریقِ مخالف)', 'short_text', true, 'عوام الناس / فریقِ مخالف'),
      {
        id: 'f-wngw-sc',
        placeholder_key: 'gw_section',
        label: 'Guardian & Wards Act Section',
        label_ur: 'دفعہ گارڈین اینڈ وارڈز ایکٹ',
        field_type: 'dropdown',
        required: true,
        options: ['دفعہ 7 تا 10 (تقرری گارڈین شپ سرٹیفکیٹ)', 'دفعہ 25 و دفعہ 12 (حضانت و حوالگی بچہ)', 'دفعہ 29 (اجازتِ فروخت حصہ جائیداد نابالغ)'],
        options_ur: ['دفعہ 7 تا 10 (گارڈین شپ سرٹیفکیٹ)', 'دفعہ 25 و 12 (حضانت نابالغ)', 'دفعہ 29 (اجازت فروخت جائیداد نابالغ)'],
        default_value: 'دفعہ 7 تا 10 (تقرری گارڈین شپ سرٹیفکیٹ)',
      },
      f('f-wngw-pp', 'petition_purpose', 'Purpose', 'مقصد درخواست', 'short_text', true, 'تقرری گارڈین برائے ذات و جائیداد نابالغان'),
      f('f-wngw-md', 'minors_details', 'Minors Names, DOBs & Current Custody', 'نابالغان کے نام، عمریں و موجودہ رہائش', 'long_text'),
      f('f-wngw-mp', 'minor_property_details', 'Minor Property / Bank / Pension Details', 'نابالغان کی جائیداد یا بینک/پنشن رقم کی تفصیل', 'long_text', false, 'لاگو نہیں / وراثتی حصہ تفصیل'),
      f('f-wngw-nr', 'near_relatives', 'Near Relatives Names & Addresses', 'نابالغان کے قریبی رشتہ داران کے نام و پتے', 'long_text'),
      f('f-wngw-wg', 'welfare_grounds', 'Grounds Showing Welfare of Minors', 'نابالغان کی فلاح و بہبود کی وجوہات', 'long_text'),
      f('f-wngw-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wngw-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-app-civil-misc',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-civil-family',
    title: 'Civil Misc Apps (Setting Aside Ex-Parte, Restoration, Amendment, Impleadment, Withdrawal)',
    title_ur: 'متفرق دیوانی درخواستیں (منسوخی یکطرفہ ڈگری، بحالی مقدمہ، ترمیم دعویٰ، شمولیت ورثاء، دستبرداری)',
    description: 'Multi-purpose Civil Court application template covering Order 9 Rule 13, Order 9 Rule 9 Restoration, Order 6 Rule 17 Amendment, Order 22 Impleadment, or Withdrawal/Return of Documents.',
    description_ur: 'یکطرفہ ڈگری منسوخی، عدم پیروی میں خارج مقدمے کی بحالی، ترمیم دعویٰ، فریق/ورثاء شامل کرنے، واپسی کاغذات یا دستبرداری دعویٰ کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}, {{city}}

Case No.: {{case_no}} | {{case_title}}
APPLICATION {{application_provision}}

Respectfully Sheweth:
1. That the above-titled suit/proceeding is/was pending before this Honourable Court.
2. Factual Grounds:
{{grounds_text}}

3. That this application is filed bona fide within limitation and will promote complete justice without prejudicing any party.

PRAYER:
It is respectfully prayed that this application may kindly be allowed and {{prayer_text}}.

APPLICANT: {{applicant_name}} | Through Counsel: {{advocate_name}}
Dated: {{date}} | (Affidavit Attached)`,
    fields: [
      f('f-wncm-cn', 'court_name', 'Court Name', 'عدالت کا نام'),
      f('f-wncm-ct', 'city', 'City', 'شہر'),
      f('f-wncm-no', 'case_no', 'Suit / Case No.', 'مقدمہ نمبر'),
      f('f-wncm-tt', 'case_title', 'Case Title', 'عنوان مقدمہ'),
      {
        id: 'f-wncm-pv',
        placeholder_key: 'application_provision',
        label: 'Civil Misc Application Type',
        label_ur: 'درخواست کی قسم',
        field_type: 'dropdown',
        required: true,
        options: [
          'U/O IX RULE 13 CPC FOR SETTING ASIDE EX-PARTE JUDGMENT & DECREE',
          'FOR RESTORATION OF SUIT DISMISSED FOR NON-PROSECUTION',
          'U/O VI RULE 17 CPC FOR AMENDMENT OF PLAINT / PLEADINGS',
          'U/O XXII CPC FOR IMPLEADMENT OF LEGAL HEIRS',
          'U/O XXIII RULE 1 CPC FOR WITHDRAWAL OF SUIT / RETURN OF ORIGINAL DOCUMENTS',
        ],
        options_ur: [
          'منسوخی یکطرفہ فیصلہ و ڈگری (آرڈر 9 رول 13)',
          'بحالی مقدمہ خارج شدہ بوجہ عدم پیروی',
          'ترمیم عرضی دعویٰ (آرڈر 6 رول 17)',
          'شمولیت قانونی ورثاء (آرڈر 22)',
          'دستبرداری دعویٰ / واپسی اصل دستاویزات',
        ],
        default_value: 'U/O IX RULE 13 CPC FOR SETTING ASIDE EX-PARTE JUDGMENT & DECREE',
      },
      f('f-wncm-gr', 'grounds_text', 'Detailed Grounds & Dates', 'مکمل وجوہات و تواریخ', 'long_text'),
      f('f-wncm-pr', 'prayer_text', 'Specific Relief / Prayer', 'مطلوبہ استدعا'),
      f('f-wncm-an', 'applicant_name', 'Applicant Name', 'سائل کا نام', 'name'),
      f('f-wncm-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wncm-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-court-naqal-urgent-memo',
    category_id: 'cat-court-applications',
    subcategory_id: 'sub-cap-civil-family',
    title: 'Court Forms Pack: Naqal Form (Certified Copy), Urgent Form & Memo of Appearance',
    title_ur: 'عدالتی فارمز: نقل فارم، ارجنٹ فارم اور میمو آف اپیئرنس',
    description: 'Combined High Court / District Court administrative forms: Certified Copy (Naqal) request, Urgent Hearing form, and Advocate Memo of Appearance.',
    description_ur: 'ہائی کورٹ و ڈسٹرکٹ کورٹ میں مصدقہ نقل کے حصول کا نقل فارم، فوری سماعت کا ارجنٹ فارم اور میمو آف اپیئرنس۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `IN THE COURT OF {{court_name}}

{{form_type}}
Case / Writ / Suit No.: {{case_no}} | Decided / Fixed on: {{case_date}}
Title: {{case_title}}

Details / Particulars:
• Applicant / Counsel Name: {{applicant_counsel}}
• Party Represented: {{party_represented}}
• Purpose / Required Copies / Urgency Reason: {{details_purpose}}

Dated: {{date}} | Signature: ________________________ ({{applicant_counsel}})`,
    fields: [
      f('f-wnfm-cn', 'court_name', 'Court / High Court Branch', 'عدالت / برانچ کا نام', 'short_text', true, 'LAHORE HIGH COURT / COPYING AGENCY'),
      {
        id: 'f-wnfm-ft',
        placeholder_key: 'form_type',
        label: 'Form Type',
        label_ur: 'فارم کی قسم',
        field_type: 'dropdown',
        required: true,
        options: ['NAQAL FORM (CERTIFIED COPY APPLICATION)', 'URGENT HEARING FORM', 'MEMO OF APPEARANCE'],
        options_ur: ['نقل فارم (مصدقہ کاپی)', 'ارجنٹ سماعت فارم', 'میمو آف اپیئرنس'],
        default_value: 'NAQAL FORM (CERTIFIED COPY APPLICATION)',
      },
      f('f-wnfm-no', 'case_no', 'Case / Writ / Suit No.', 'مقدمہ / رِٹ نمبر'),
      f('f-wnfm-cd', 'case_date', 'Date of Decision / Hearing', 'تاریخِ فیصلہ یا پیشی', 'date'),
      f('f-wnfm-tt', 'case_title', 'Case Title', 'عنوان مقدمہ'),
      f('f-wnfm-ac', 'applicant_counsel', 'Applicant / Counsel Name & Phone', 'سائل یا وکیل کا نام و نمبر'),
      f('f-wnfm-pr', 'party_represented', 'Party Status (Plaintiff/Petitioner/Defendant)', 'فریق کی حیثیت'),
      f('f-wnfm-dp', 'details_purpose', 'Required Order/Judgment Copies or Urgency Ground', 'مطلوبہ نقل کاپی یا ارجنٹ وجہ کی تفصیل', 'long_text'),
      f('f-wnfm-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },

  // ==========================================================================
  // 6. POLICE, FIA, ANTI-CORRUPTION, REVENUE & CIVIC APPS (سرکاری درخواستیں)
  // ==========================================================================
  {
    id: 'tpl-wn-dept-police-fir-apps',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-police-fia',
    title: 'Police Station Application (Theft / Robbery / 406 PPC / Cheque Bounce / Assault)',
    title_ur: 'تھانہ پولیس درخواست برائے چوری، ڈکیتی، امانت میں خیانت 406، چیک باؤنس و لڑائی جھگڑا',
    description: 'Comprehensive Urdu Police Station (SHO / CPO) application for registering FIR in mobile/house theft, robbery, 406 PPC fraud, 489-F cheque bounce, or assault.',
    description_ur: 'تھانہ میں چوری، موبائل یا گھر چوری، ڈکیتی، امانت میں خیانت 406، چیک ڈس آنر 489-F یا لڑائی جھگڑے کی رپورٹ درج کرانے کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب ایس ایچ او (SHO) / سی پی او صاحب
تھانہ {{police_station}}، {{city}}

عنوان: درخواست برائے کارروائی قانونی و اندراج مقدمہ بابت {{crime_subject}}

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} کا امن پسند شہری ہے۔

واقعہ و شکایت کی تفصیل:
مورخہ {{incident_date}} بوقت {{incident_time}} بمقام {{incident_place}} پر ملزمان {{suspect_details}} نے سائل کے ساتھ درج ذیل واردات / جرم کا ارتکاب کیا:
{{incident_narrative}}

لہٰذا جناب سے استدعا ہے کہ ملزمانِ بالا کے خلاف حسبِ ضابطہ قانونی کارروائی عمل میں لاتے ہوئے مقدمہ درج کر کے سائل کا مالِ مسروقہ / رقم برآمد کروائی جاوے اور ملزمان کو کیفرِ کردار تک پہنچایا جاوے۔ عین نوازش ہوگی۔

العارض: {{applicant_name}} ({{cnic}})
موبائل: {{mobile}} | دستخط: ________________________ | مورخہ: {{date}}`,
    fields: [
      f('f-wnpl-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnpl-ct', 'city', 'City / District', 'شہر / ضلع'),
      f('f-wnpl-sb', 'crime_subject', 'Subject (House Theft / Robbery / Cheque Bounce 489-F / 406 PPC / Assault)', 'موضوع شکایت (چوری / ڈکیتی / 406 / 489-F / لڑائی جھگڑا)', 'short_text', true, 'چوری / فراڈ / چیک ڈس آنر'),
      f('f-wnpl-an', 'applicant_name', 'Applicant Name', 'درخواست گزار کا نام', 'name'),
      f('f-wnpl-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnpl-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnpl-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnpl-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnpl-id', 'incident_date', 'Date of Occurrence', 'تاریخِ وقوعہ', 'date'),
      f('f-wnpl-it', 'incident_time', 'Time of Occurrence', 'وقتِ وقوعہ', 'short_text', true, 'رات 09:00 بجے'),
      f('f-wnpl-ip', 'incident_place', 'Place of Occurrence', 'جائے وقوعہ'),
      f('f-wnpl-sp', 'suspect_details', 'Suspect / Accused Details (or Unknown)', 'ملزم یا نامعلوم ملزمان کی تفصیل', 'short_text', true, 'نامعلوم ملزمان / مسمی ________'),
      f('f-wnpl-nr', 'incident_narrative', 'Detailed Narrative, Stolen Items / Cheque / Injury Info', 'واقعے کی مکمل تفصیل، چوری شدہ سامان یا چیک کی تفصیل', 'long_text'),
      f('f-wnpl-dt', 'date', 'Application Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-police-change-io',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-police-fia',
    title: 'Application to RPO / CPO for Change of Investigation or Against IO (Urdu)',
    title_ur: 'آر پی او / سی پی او کو تبدیلی تفتیش، گرفتاری ملزم یا تفتیشی افسر کے خلاف درخواست',
    description: 'Urdu application addressed to RPO/CPO/DPO requesting transfer of investigation due to bias, false FIR inquiry, or arrest of nominated accused.',
    description_ur: 'مقدمے میں تفتیشی افسر کی جانب داری پر تبدیلی تفتیش، جھوٹی ایف آئی آر کی انکوائری یا ملزمان کی گرفتاری کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب {{senior_police_officer}}، {{city}}

عنوان: درخواست برائے {{application_type}} در مقدمہ نمبر {{fir_no}} مورخہ {{fir_date}} بجرم {{offence_sections}} تھانہ {{police_station}}

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} مقدمہ عنوان بالا میں {{party_role}} ہے۔

گزارشات و وجوہات:
{{grounds_text}}

اندریں حالات جناب سے استدعا ہے کہ انصاف کے تقاضے پورے کرتے ہوئے {{demanded_action}} کا حکم صادر فرمایا جاوے۔ عین نوازش ہوگی۔

العارض: {{applicant_name}} ({{cnic}})
موبائل: {{mobile}} | دستخط: ________________________ | مورخہ: {{date}}`,
    fields: [
      f('f-wnio-po', 'senior_police_officer', 'Senior Officer (RPO / CPO / DPO)', 'افسر کا عہدہ', 'short_text', true, 'جناب سی پی او / ڈی پی او صاحب'),
      f('f-wnio-ct', 'city', 'City / District', 'شہر / ضلع'),
      {
        id: 'f-wnio-tp',
        placeholder_key: 'application_type',
        label: 'Request Type',
        label_ur: 'درخواست کا موضوع',
        field_type: 'dropdown',
        required: true,
        options: ['تبدیلی تفتیش', 'غیر جانبدار انکوائری جھوٹی ایف آئی آر', 'گرفتاری ملزمان و برآمدگی', 'اضافہ دفعات در ایف آئی آر'],
        options_ur: ['تبدیلی تفتیش', 'جھوٹی ایف آئی آر انکوائری', 'گرفتاری ملزمان', 'اضافہ دفعات'],
        default_value: 'تبدیلی تفتیش',
      },
      f('f-wnio-fn', 'fir_no', 'FIR No.', 'مقدمہ نمبر'),
      f('f-wnio-fd', 'fir_date', 'FIR Date', 'تاریخِ مقدمہ', 'date'),
      f('f-wnio-os', 'offence_sections', 'Offence Sections', 'دفعاتِ جرم'),
      f('f-wnio-ps', 'police_station', 'Police Station', 'تھانہ'),
      f('f-wnio-an', 'applicant_name', 'Applicant Name', 'سائل کا نام', 'name'),
      f('f-wnio-fnm', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnio-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnio-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnio-ad', 'address', 'Address', 'پتہ', 'address'),
      f('f-wnio-pr', 'party_role', 'Capacity (مدعی مقدمہ / ملزم)', 'حیثیت', 'short_text', true, 'مدعی مقدمہ'),
      f('f-wnio-gr', 'grounds_text', 'Detailed Grievance Against IO / Investigation Facts', 'تفتیشی افسر یا مقدمے کی تفصیلی شکایت', 'long_text'),
      f('f-wnio-da', 'demanded_action', 'Specific Action Requested', 'مطلوبہ کارروائی', 'short_text', true, 'تفتیش کسی دیانتدار سینئر افسر کو منتقل کی جاوے'),
      f('f-wnio-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-fia-cyber-visa',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-police-fia',
    title: 'FIA Application for Cyber Crime (Hacked ID/Fraud) or Overseas Work Visa Fraud',
    title_ur: 'ایف آئی اے (FIA) درخواست برائے سائبر کرائم / آن لائن فراڈ یا ورک ویزا دھوکہ دہی',
    description: 'Formal Urdu complaint to FIA Cyber Crime / Anti-Human Smuggling Circle for hacked Facebook/WhatsApp, online scam, or fake work visa fraud.',
    description_ur: 'ایف آئی اے سائبر کرائم ونگ میں ہیک شدہ اکاؤنٹ/بلیک میلنگ یا اینٹی ہیومن ٹریفکنگ سرکل میں ورک ویزا فراڈ کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب ڈائریکٹر / انچارج سرکل، وفاقی تحقیقاتی ادارہ (FIA)
{{fia_wing}}، {{city}}

عنوان: درخواست برائے قانونی کارروائی بابت {{complaint_subject}}

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} کا رہائشی ہے۔

تفصیلِ واقعہ و دھوکہ دہی:
{{complaint_details}}

• ملزم / ایجنٹ / ملوث اکاؤنٹ کی تفصیل: {{accused_or_account_info}}
• مالی نقصان / وصول شدہ رقم (اگر کوئی ہو): {{financial_loss}}

جناب سے استدعا ہے کہ معاملہ کی انکوائری کر کے ملزمان کے خلاف متعلقہ قوانین (PECA 2016 / Emigration Ordinance / PPC) کے تحت مقدمہ درج کیا جاوے، ہیک شدہ اکاؤنٹ بلاک یا رقم برآمد کروائی جاوے۔ عین نوازش ہوگی۔

العارض: {{applicant_name}} ({{cnic}})
موبائل: {{mobile}} | دستخط: ________________________ | مورخہ: {{date}}`,
    fields: [
      {
        id: 'f-wnfa-wg',
        placeholder_key: 'fia_wing',
        label: 'FIA Wing',
        label_ur: 'ایف آئی اے ونگ',
        field_type: 'dropdown',
        required: true,
        options: ['سائبر کرائم سرکل (NR3C / NCCIA)', 'اینٹی ہیومن ٹریفکنگ سرکل (AHTC — ویزا فراڈ)'],
        options_ur: ['سائبر کرائم سرکل (ہیکنگ / آن لائن فراڈ)', 'ویزا فراڈ / اینٹی ہیومن ٹریفکنگ سرکل'],
        default_value: 'سائبر کرائم سرکل (NR3C / NCCIA)',
      },
      f('f-wnfa-ct', 'city', 'FIA Regional City', 'شہر'),
      f('f-wnfa-sb', 'complaint_subject', 'Complaint Subject', 'شکایت کا عنوان', 'short_text', true, 'سوشل میڈیا اکاؤنٹ ہیکنگ / ورک ویزا فراڈ'),
      f('f-wnfa-an', 'applicant_name', 'Applicant Name', 'سائل کا نام', 'name'),
      f('f-wnfa-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnfa-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnfa-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnfa-ad', 'address', 'Address', 'پتہ', 'address'),
      f('f-wnfa-dtl', 'complaint_details', 'Complete Complaint Details & Dates', 'واقعے اور فراڈ کی مکمل تفصیل', 'long_text'),
      f('f-wnfa-ac', 'accused_or_account_info', 'Suspect Name / Mobile / URL / Account Link', 'ملزم کا نام، نمبر یا اکاؤنٹ لنک', 'long_text'),
      f('f-wnfa-fl', 'financial_loss', 'Financial Loss / Amount Paid (if any)', 'مالی نقصان یا ادا شدہ رقم', 'short_text', false, 'لاگو نہیں'),
      f('f-wnfa-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-anticorruption',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-police-fia',
    title: 'Anti-Corruption Application Against Patwari / Police / Govt Official (Urdu)',
    title_ur: 'اینٹی کرپشن درخواست برخلاف پٹواری، پولیس یا سرکاری اہلکار (رشوت / اختیارات کا ناجائز استعمال)',
    description: 'Formal Urdu complaint to Director Anti-Corruption Establishment (ACE) against Patwari, Revenue staff, or Police official for corruption or bribery.',
    description_ur: 'محکمہ اینٹی کرپشن اسٹیبلشمنٹ (ACE) میں پٹواری، ریونیو اہلکار یا پولیس افسر کے خلاف رشوت یا جعلسازی کی شکایت کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب ڈائریکٹر / سرکل آفیسر اینٹی کرپشن اسٹیبلشمنٹ، {{city}}

عنوان: درخواست برائے قانونی کارروائی برخلاف {{official_name_designation}} بابت رشوت ستانی و اختیارات کا ناجائز استعمال

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} کا شہری ہے۔

شکایت کی تفصیل:
1۔ یہ کہ سائل کا جائز قانونی کام تفصیل {{work_matter}} متعلقہ دفتر {{department_office}} میں درپیش تھا۔
2۔ یہ کہ مسؤل علیہ {{official_name_designation}} نے جائز کام کرنے سے ٹال مٹول کرتے ہوئے غیر قانونی رشوت / جعلی اندراج کا ارتکاب کیا:
{{corruption_facts}}

3۔ یہ کہ سائل کے پاس متعلقہ ثبوت / نقول موجود ہیں۔

لہٰذا جناب سے استدعا ہے کہ مسؤل علیہ کے خلاف باقاعدہ انکوائری و ٹریپ ریڈ / مقدمہ درج کر کے انصاف فراہم کیا جاوے۔

العارض: {{applicant_name}} ({{cnic}}) | دستخط: ________________________ | مورخہ: {{date}}`,
    fields: [
      f('f-wnac-ct', 'city', 'Region / District', 'ضلع / ریجن'),
      f('f-wnac-on', 'official_name_designation', 'Accused Official Name & Designation (e.g. Halqa Patwari)', 'ملزم سرکاری اہلکار کا نام و عہدہ'),
      f('f-wnac-an', 'applicant_name', 'Applicant Name', 'سائل کا نام', 'name'),
      f('f-wnac-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnac-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnac-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnac-ad', 'address', 'Address', 'پتہ', 'address'),
      f('f-wnac-wm', 'work_matter', 'Legitimate Work / Fard / Mutation / Case', 'متعلقہ جائز سرکاری کام'),
      f('f-wnac-do', 'department_office', 'Department / Office', 'متعلقہ دفتر یا موضع'),
      f('f-wnac-cf', 'corruption_facts', 'Details of Bribery Demand / Tampering / Abuse of Power', 'رشوت کے مطالبے یا ریکارڈ میں جعلسازی کی تفصیل', 'long_text'),
      f('f-wnac-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-revenue-fard-mutation',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-revenue-civic',
    title: 'Revenue Application (ADC(R) / Tehsildar — Mutation, Record Correction, Lost Fard, Demarcation)',
    title_ur: 'ریونیو درخواست (درستگی ریکارڈ، انتقال اراضی، گمشدہ فرد بیع، معائنہ جمعبندی و نشان دہی)',
    description: 'Urdu application to ADC(R) / Tehsildar / Assistant Director Land Records for mutation, Fard Badar name correction, lost Fard Bay re-issuance, or demarcation.',
    description_ur: 'اے ڈی سی آر، تحصیلدار یا اراضی ریکارڈ سینٹر میں انتقال اراضی، ریکارڈ کی درستگی، گمشدہ فرد بیع یا نشان دہی پلاٹ کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب {{revenue_officer}}، {{tehsil_district}}

عنوان: درخواست برائے {{request_purpose}} بابت رقبہ واقع موضع {{mauza}}

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} اراضی تفصیل: کھیوٹ نمبر {{khewat_no}}، خسرہ نمبر {{khasra_no}}، رقبہ {{area}} واقع موضع {{mauza}} کا حقدار/مالک ہے۔

تفصیلِ درخواست:
{{request_details}}

اس درخواست کے ہمراہ مصدقہ شناختی کارڈ، رجسٹری/فرد و متعلقہ کاغذات کی نقول منسلک ہیں۔

لہٰذا جناب سے استدعا ہے کہ متعلقہ پٹواری / اراضی ریکارڈ آفیسر کو ہدایت جاری فرما کر سائل کا کام حسبِ ضابطہ مکمل کروایا جاوے۔ عین نوازش ہوگی۔

العارض: {{applicant_name}} ({{cnic}}) | دستخط: ________________________ | مورخہ: {{date}}`,
    fields: [
      {
        id: 'f-wnrv-ro',
        placeholder_key: 'revenue_officer',
        label: 'Revenue Officer',
        label_ur: 'افسرِ مال',
        field_type: 'dropdown',
        required: true,
        options: ['ایڈیشنل ڈپٹی کمشنر (ریونیو) ADC(R)', 'تحصیلدار / اسسٹنٹ کمشنر', 'اسسٹنٹ ڈائریکٹر لینڈ ریکارڈ (ADLR)'],
        options_ur: ['ایڈیشنل ڈپٹی کمشنر ریونیو (ADC-R)', 'تحصیلدار / اسسٹنٹ کمشنر', 'اسسٹنٹ ڈائریکٹر لینڈ ریکارڈ'],
        default_value: 'تحصیلدار / اسسٹنٹ کمشنر',
      },
      f('f-wnrv-td', 'tehsil_district', 'Tehsil & District', 'تحصیل و ضلع'),
      {
        id: 'f-wnrv-rp',
        placeholder_key: 'request_purpose',
        label: 'Request Purpose',
        label_ur: 'مقصد درخواست',
        field_type: 'dropdown',
        required: true,
        options: ['منظوری انتقال اراضی / وراثت', 'درستگی نام و ملکیت در ریونیو ریکارڈ (فرد بدر)', 'اجراء فرد بیع ثانی بابت گمشدہ فرد', 'نشان دہی پلاٹ / اراضی', 'معائنہ ریکارڈ جمعبندی'],
        options_ur: ['منظوری انتقال اراضی', 'درستگی نام/ریکارڈ (فرد بدر)', 'گمشدہ فرد بیع کا دوبارہ اجراء', 'نشان دہی اراضی', 'معائنہ جمعبندی'],
        default_value: 'درستگی نام و ملکیت در ریونیو ریکارڈ (فرد بدر)',
      },
      f('f-wnrv-mz', 'mauza', 'Mauza / Revenue Estate', 'موضع'),
      f('f-wnrv-an', 'applicant_name', 'Applicant Name', 'سائل کا نام', 'name'),
      f('f-wnrv-fn', 'father_name', 'Father Name', 'ولدیت', 'father_name'),
      f('f-wnrv-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnrv-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnrv-ad', 'address', 'Address', 'پتہ', 'address'),
      f('f-wnrv-kw', 'khewat_no', 'Khewat / Khata No.', 'کھیوٹ / کھاتہ نمبر'),
      f('f-wnrv-kh', 'khasra_no', 'Khasra / Plot No.', 'خسرہ / پلاٹ نمبر'),
      f('f-wnrv-ar', 'area', 'Area', 'رقبہ'),
      f('f-wnrv-dtl', 'request_details', 'Detailed Description of Error / Mutation / Demarcation', 'تفصیلی مضمون درخواست', 'long_text'),
      f('f-wnrv-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-ac-civic-uc',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-revenue-civic',
    title: 'AC / Union Council / Utility Apps (De-Seal Shop, Encroachment, UC Birth/Divorce, NEC)',
    title_ur: 'اسسٹنٹ کمشنر و یونین کونسل درخواستیں (ڈی سیل دکان، تجاوزات، برتھ/طلاق سرٹیفکیٹ، بجلی میٹر/NEC)',
    description: 'Versatile Urdu/English application for Shop De-Sealing, Land Encroachment removal, UC Birth/Death/Divorce Certificate, defective meter replacement, or NEC.',
    description_ur: 'اسسٹنٹ کمشنر کو دکان ڈی سیل کرنے یا تجاوزات ہٹانے، یونین کونسل سے پیدائش/وفات/طلاق سرٹیفکیٹ یا خراب بجلی میٹر تبدیلی کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بخدمت جناب {{office_title}}، {{city}}

عنوان: درخواست برائے {{subject_title}}

جناب عالی!
مؤدبانہ گزارش ہے کہ سائل {{applicant_name}} ولد/زوجہ {{father_name}}، شناختی کارڈ نمبر {{cnic}}، موبائل {{mobile}}، ساکن {{address}} کا شہری ہے۔

مکمل تفصیل و گزارش:
{{application_body}}

متعلقہ دستاویزی ثبوت و شناختی کارڈ کی کاپی لف درخواست ہٰذا ہیں۔

لہٰذا جناب سے استدعا ہے کہ سائل کی گزارش پر ہمدردانہ غور فرماتے ہوئے {{requested_relief}} کے احکامات صادر فرمائے جاویں۔ عین نوازش ہوگی۔

العارض: {{applicant_name}} ({{cnic}}) | موبائل: {{mobile}}
دستخط: ________________________ | مورخہ: {{date}}`,
    fields: [
      f('f-wnac2-ot', 'office_title', 'Target Office (Assistant Commissioner / Union Council / WAPDA SDO / Sub-Registrar)', 'متعلقہ دفتر (اسسٹنٹ کمشنر / یونین کونسل / واپڈا / سب رجسٹرار)'),
      f('f-wnac2-ct', 'city', 'City / Tehsil', 'شہر / تحصیل'),
      {
        id: 'f-wnac2-sb',
        placeholder_key: 'subject_title',
        label: 'Application Subject',
        label_ur: 'موضوعِ درخواست',
        field_type: 'dropdown',
        required: true,
        options: [
          'ڈی سیل کیے جانے دکان / کاروبار',
          'ہٹائے جانے ناجائز تجاوزات سرکاری/ذاتی راستہ',
          'تصدیق و اجراء برتھ / ڈیتھ / طلاق سرٹیفکیٹ (یونین کونسل)',
          'تبدیلی خراب بجلی / گیس میٹر و پانی کنکشن',
          'اجراء سرٹیفکیٹ عدم بار (Non-Encumbrance Certificate — NEC)',
        ],
        options_ur: [
          'ڈی سیل دکان',
          'تجاوزات کا خاتمہ',
          'پیدائش / وفات / طلاق سرٹیفکیٹ',
          'خراب بجلی میٹر تبدیلی',
          'عدم بار سرٹیفکیٹ (NEC)',
        ],
        default_value: 'تصدیق و اجراء برتھ / ڈیتھ / طلاق سرٹیفکیٹ (یونین کونسل)',
      },
      f('f-wnac2-an', 'applicant_name', 'Applicant Name', 'سائل کا نام', 'name'),
      f('f-wnac2-fn', 'father_name', 'Father / Husband Name', 'ولدیت / زوجیت', 'father_name'),
      f('f-wnac2-cn', 'cnic', 'CNIC', 'شناختی کارڈ نمبر', 'cnic'),
      f('f-wnac2-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnac2-ad', 'address', 'Address', 'رہائشی پتہ', 'address'),
      f('f-wnac2-bd', 'application_body', 'Detailed Facts / Reference Numbers (Shop/Meter/UC No.)', 'مکمل تفصیل و حوالہ جات', 'long_text'),
      f('f-wnac2-rl', 'requested_relief', 'Specific Order / Certificate Requested', 'مطلوبہ حکم یا سرٹیفکیٹ'),
      f('f-wnac2-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-eviction-petition-urdu',
    category_id: 'cat-dept-applications',
    subcategory_id: 'sub-dep-revenue-civic',
    title: 'Eviction Petition Before Rent Controller in Urdu (بے دخلی کرایہ دار)',
    title_ur: 'درخواست بے دخلی کرایہ دار بعدالت جناب رینٹ کنٹرولر (اردو)',
    description: 'Formal Urdu Eviction Petition under Rented Premises Act filed before Rent Controller on grounds of rent default, expiry, or personal need.',
    description_ur: 'کرایہ کی عدم ادائیگی، مدت ختم ہونے یا ذاتی ضرورت کی بنیاد پر رینٹ کنٹرولر کی عدالت میں کرایہ دار کی بے دخلی کی درخواست۔',
    language: 'ur',
    version: 1,
    is_active: true,
    fixed_legal_text: `بسم اللہ الرحمٰن الرحیم

بعدالت جناب رینٹ کنٹرولر صاحب، {{city}}

{{landlord_name}} ولد {{landlord_father}}، شناختی کارڈ نمبر {{landlord_cnic}}، ساکن {{landlord_address}}   (سائل / مالک)
بنام
{{tenant_name}} ولد {{tenant_father}}، شناختی کارڈ نمبر {{tenant_cnic}}، حال مقیم {{rented_address}}   (مسؤل علیہ / کرایہ دار)

درخواست برائے بے دخلی کرایہ دار از مکان / دکان واقع {{rented_address}}

جناب عالی! سائل حسبِ ذیل عرض گزار ہے:
1۔ یہ کہ سائل مکان / دکان تفصیل {{rented_address}} کا قانونی مالک ہے اور اس نے بموجب کرایہ نامہ مورخہ {{agreement_date}} مذکورہ جائیداد مسؤل علیہ کو ماہانہ کرایہ مبلغ {{monthly_rent}} روپے پر کرایہ پر دی تھی۔
2۔ یہ کہ مسؤل علیہ کرایہ کی ادائیگی میں نادہندہ ہو چکا ہے اور ماہ {{default_since}} تا حال مبلغ {{arrears_amount}} روپے کرایہ واجب الادا ہے (نیز سائل کو جائیداد کی ذاتی ضرورت / مدت معاہدہ ختم ہو چکی ہے): {{eviction_grounds}}۔
3۔ یہ کہ سائل نے بارہا تقاضا و قانونی نوٹس دیا مگر مسؤل علیہ نہ تو کرایہ ادا کر رہا ہے اور نہ ہی جائیداد خالی کر رہا ہے۔

اندریں حالات استدعا ہے کہ درخواست ہٰذا منظور فرما کر مسؤل علیہ کو مکان / دکان مذکورہ سے بے دخل کر کے خالی قبضہ و بقایا کرایہ مبلغ {{arrears_amount}} روپے سائل کو دلوایا جاوے۔

سائل: {{landlord_name}} | بذریعہ کونسل: {{advocate_name}}
مورخہ: {{date}} | (تصدیق و بیان حلفی منسلک ہے)`,
    fields: [
      f('f-wner-ct', 'city', 'City', 'شہر'),
      f('f-wner-ln', 'landlord_name', 'Landlord Name', 'مالک مکان کا نام', 'name'),
      f('f-wner-lf', 'landlord_father', 'Landlord Father', 'ولدیت مالک', 'father_name'),
      f('f-wner-lc', 'landlord_cnic', 'Landlord CNIC', 'شناختی کارڈ مالک', 'cnic'),
      f('f-wner-la', 'landlord_address', 'Landlord Address', 'پتہ مالک', 'address'),
      f('f-wner-tn', 'tenant_name', 'Tenant Name', 'کرایہ دار کا نام', 'name'),
      f('f-wner-tf', 'tenant_father', 'Tenant Father', 'ولدیت کرایہ دار', 'father_name'),
      f('f-wner-tc', 'tenant_cnic', 'Tenant CNIC', 'شناختی کارڈ کرایہ دار', 'short_text', false, '____'),
      f('f-wner-ra', 'rented_address', 'Rented Premises Address', 'کرائے دار مکان / دکان کا پتہ', 'address'),
      f('f-wner-ad', 'agreement_date', 'Rent Agreement Date', 'کرایہ نامہ کی تاریخ', 'date'),
      f('f-wner-mr', 'monthly_rent', 'Monthly Rent (PKR)', 'ماہانہ کرایہ', 'amount'),
      f('f-wner-ds', 'default_since', 'Default Month / Year', 'کب سے کرایہ نادہندہ ہے'),
      f('f-wner-aa', 'arrears_amount', 'Total Rent Arrears (PKR)', 'کل بقایا کرایہ', 'amount'),
      f('f-wner-eg', 'eviction_grounds', 'Additional Grounds (Personal Need / Sub-letting / Damage)', 'بے دخلی کی مزید وجوہات', 'long_text'),
      f('f-wner-av', 'advocate_name', 'Advocate Name', 'وکیل کا نام', 'name'),
      f('f-wner-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
  {
    id: 'tpl-wn-dept-bank-succession',
    category_id: 'cat-bank-business',
    subcategory_id: 'sub-bnk-banking',
    title: 'Application to Bank Manager for Release of Deceased Funds (Succession Certificate)',
    title_ur: 'بینک مینیجر کو جانشینی سرٹیفکیٹ کے تحت متوفی کی رقم جاری کرنے کی درخواست',
    description: 'Formal English application submitted to Bank Manager enclosing Court/NADRA Succession Certificate for payout of deceased account balance.',
    description_ur: 'عدالت یا نادرا سے جانشینی سرٹیفکیٹ ملنے کے بعد بینک برانچ مینیجر سے متوفی کے اکاؤنٹ کی رقم وصول کرنے کی درخواست۔',
    language: 'en',
    version: 1,
    is_active: true,
    fixed_legal_text: `TO:
The Branch Manager,
{{bank_name}},
{{branch_name}}

SUBJECT: RELEASE OF DECEASED ACCOUNT BALANCE IN RESPECT OF LATE {{deceased_name}} (ACCOUNT NO. {{account_no}}) ON THE BASIS OF SUCCESSION CERTIFICATE

Respected Sir / Madam,

With due respect, it is submitted that late {{deceased_name}} (CNIC No. {{deceased_cnic}}), who expired on {{death_date}}, was maintaining Account No. {{account_no}} at your branch.

2. That the Honourable Court of {{court_or_nadra_authority}} has been pleased to grant Succession Certificate No. {{succession_cert_no}} dated {{cert_date}} in favour of the undersigned / legal heirs (certified copy enclosed herewith).
3. Copies of Death Certificate, Succession Certificate, CNICs of Legal Heirs, and Special Power of Attorney (if any) are attached herewith for your verification.

It is therefore requested that the entire outstanding balance along with accrued profit in Account No. {{account_no}} may kindly be released / transferred to {{recipient_account_details}} in accordance with the Succession Certificate at your earliest convenience.

Dated: {{date}}

Yours faithfully,
________________________
Name: {{applicant_name}} | CNIC: {{applicant_cnic}} | Mobile: {{mobile}}`,
    fields: [
      f('f-wnbs-bk', 'bank_name', 'Bank Name', 'بینک کا نام'),
      f('f-wnbs-br', 'branch_name', 'Branch Name & City', 'برانچ و شہر'),
      f('f-wnbs-dn', 'deceased_name', 'Deceased Account Holder Name', 'متوفی کا نام', 'name'),
      f('f-wnbs-dc', 'deceased_cnic', 'Deceased CNIC', 'متوفی کا شناختی کارڈ', 'cnic'),
      f('f-wnbs-dd', 'death_date', 'Date of Death', 'تاریخِ وفات', 'date'),
      f('f-wnbs-an', 'account_no', 'Deceased Bank Account No.', 'متوفی کا بینک اکاؤنٹ نمبر'),
      f('f-wnbs-au', 'court_or_nadra_authority', 'Issuing Authority (Civil Judge / NADRA SFU)', 'سرٹیفکیٹ جاری کرنے والا ادارہ', 'short_text', true, 'Civil Judge / NADRA Succession Facilitation Unit'),
      f('f-wnbs-sn', 'succession_cert_no', 'Succession Certificate No.', 'جانشینی سرٹیفکیٹ نمبر'),
      f('f-wnbs-cd', 'cert_date', 'Date of Succession Certificate', 'سرٹیفکیٹ کی تاریخ', 'date'),
      f('f-wnbs-ra', 'recipient_account_details', 'Payee / Pay Order / Bank Account Details', 'رقم منتقلی یا پے آرڈر کی تفصیل'),
      f('f-wnbs-ap', 'applicant_name', 'Applicant / Attorney Name', 'درخواست گزار کا نام', 'name'),
      f('f-wnbs-ac', 'applicant_cnic', 'Applicant CNIC', 'شناختی کارڈ درخواست گزار', 'cnic'),
      f('f-wnbs-mb', 'mobile', 'Mobile', 'موبائل نمبر', 'mobile'),
      f('f-wnbs-dt', 'date', 'Date', 'تاریخ', 'date'),
    ],
  },
];
