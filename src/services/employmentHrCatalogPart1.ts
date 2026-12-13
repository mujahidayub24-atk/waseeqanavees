import {
  compileEmploymentHrTemplate,
  type EmploymentHrTemplateSeed,
} from './employmentHrModuleFields';
import type { LegalFormTemplate } from '../types';

const PART1_SEEDS: EmploymentHrTemplateSeed[] = [
  // =========================================================================
  // SECTION 1 (GROUP A): EMPLOYMENT AGREEMENTS (12 Documents)
  // =========================================================================
  {
    id: 'tpl-emp-permanent-agreement',
    serialCode: 'EMP-A01',
    displayOrder: 1,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Permanent Employment Agreement',
    title_ur: 'معاہدہ مستقل ملازمت (Permanent Employment Agreement)',
    description:
      'Comprehensive bilateral permanent employment contract defining duties, salary, working hours, statutory leave, confidentiality, and termination notice under applicable Pakistani labour laws.',
    description_ur:
      'مستقل ملازمت کا جامع دوطرفہ معاہدہ جس میں فرائض، تنخواہ، اوقاتِ کار، رخصت، رازداری اور نوٹس کی مدت کی مکمل شرائط شامل ہیں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultEmploymentType: 'Permanent / Regular (مستقل ملازمت)',
    subjectEn: 'Permanent Employment Agreement',
    subjectUr: 'معاہدہ مستقل ملازمت',
    openingEn:
      'Whereas the Employer desires to engage the Employee on a permanent/regular basis and the Employee agrees to serve the Organization faithfully subject to the terms set forth herein.',
    openingUr:
      'چونکہ فریقِ اول (آجر) فریقِ دوم کو مستقل بنیادوں پر ملازمت دینے کا خواہاں ہے اور فریقِ دوم درج ذیل شرائط پر دیانتداری سے فرائض سرانجام دینے پر رضامند ہے۔',
    clausesEn: [
      'Appointment & Duties: The Employee is appointed on permanent status effective from {{appointment_date}} and shall faithfully perform all duties assigned to the position of {{designation}}.',
      'Remuneration & Payment: The Employer shall pay monthly remuneration of {{salary_amount}} in accordance with applicable provincial/federal payment of wages rules, subject to lawful tax/statutory deductions where applicable.',
      'Working Hours & Leave: Working hours, weekly rest, annual, casual, sick, and festival holidays shall conform to applicable provincial/federal labour enactments and approved HR policy.',
      'Confidentiality & Conduct: The Employee shall maintain strict confidentiality of company data, trade secrets, and client records during and after employment.',
      'Termination & Notice: Either party may terminate this contract by serving written notice of {{notice_period}} or salary in lieu thereof in accordance with applicable labour law and due process.',
    ],
    clausesUr: [
      'تقرری و فرائض: ملازم کی مستقل تقرری مورخہ {{appointment_date}} سے مؤثر ہوگی اور وہ عہدہ {{designation}} کے تمام تفویض کردہ فرائض دیانتداری سے انجام دے گا۔',
      'تنخواہ و ادائیگی: ادارہ قابلِ اطلاق لیبر قوانین کے تحت ماہانہ تنخواہ {{salary_amount}} بروقت ادا کرے گا جس میں سے صرف قانونی کٹوتیاں مجاز ہوں گی۔',
      'اوقاتِ کار و رخصت: ڈیوٹی کے اوقات، ہفتہ وار تعطیل، سالانہ، اتفاقیہ اور طبی رخصتیں متعلقہ صوبائی/وفاقی لیبر قوانین اور HR پالیسی کے مطابق ہوں گی۔',
      'رازداری و نظم و ضبط: ملازم دورانِ ملازمت اور بعد از ملازمت ادارے کے خفیہ ریکارڈ اور کاروباری معلومات کی مکمل رازداری برقرار رکھے گا۔',
      'نوٹس و اختتامِ ملازمت: فریقین میں سے کوئی بھی {{notice_period}} کا تحریری نوٹس یا اس کے عوض تنخواہ دے کر مروجہ لیبر قانون کے مطابق ملازمت ختم کر سکے گا۔',
    ],
    closingEn:
      'IN WITNESS WHEREOF, both parties have signed this Permanent Employment Agreement voluntarily in the presence of witnesses.',
    closingUr:
      'لہٰذا فریقین نے یہ معاہدہ مستقل ملازمت آزاد مرضی سے گواہان کی موجودگی میں تحریر و دستخط کر دیا تاکہ سند رہے۔',
    detailsPlaceholderEn: 'Specify work location, probation waiver/completion, allowances (medical/conveyance), and reporting manager.',
    detailsPlaceholderUr: 'مقامِ تعیناتی، الاؤنسز (میڈیکل/کنوینس)، اوقاتِ کار اور رپورٹنگ افسر کی تفصیل درج کریں۔',
  },
  {
    id: 'tpl-emp-temporary-agreement',
    serialCode: 'EMP-A02',
    displayOrder: 2,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Temporary Employment Agreement',
    title_ur: 'معاہدہ عارضی ملازمت (Temporary Employment Agreement)',
    description:
      'Agreement for short-term, seasonal, or project-linked temporary employment clearly specifying tenure, wages, and completion terms.',
    description_ur:
      'مختصر مدت، سیزنل یا عارضی کام کے لیے ملازمت کا معاہدہ جس میں مدت، اجرت اور تکمیلِ کار کی شرائط واضح درج ہوں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultEmploymentType: 'Temporary / Casual (عارضی ملازمت)',
    subjectEn: 'Temporary Employment Agreement',
    subjectUr: 'معاہدہ عارضی ملازمت',
    openingEn:
      'Whereas the Employer requires temporary manpower for work of an essentially temporary or seasonal nature and engages the Employee for the specified period.',
    openingUr:
      'چونکہ ادارے کو عارضی نوعیت کے کام کی تکمیل کے لیے مقررہ مدت تک عملے کی ضرورت ہے اور فریقِ دوم عارضی بنیادوں پر کام کرنے پر رضامند ہے۔',
    clausesEn: [
      'Temporary Nature & Tenure: This temporary engagement commences on {{appointment_date}} and shall automatically conclude on {{end_date}} or upon completion of the assigned temporary task.',
      'Wages & Allowances: The Employee shall be paid {{salary_amount}} for actual work rendered, disbursed on the agreed pay cycle.',
      'No Automatic Permanency Without Order: Conversion to permanent status shall only occur by express written confirmation or where mandated by applicable provincial/federal labour law.',
      'Early Termination: Either party may end this temporary engagement upon written notice of {{notice_period}} subject to settlement of earned wages.',
    ],
    clausesUr: [
      'عارضی نوعیت و مدت: یہ عارضی ملازمت مورخہ {{appointment_date}} سے شروع ہو کر {{end_date}} کو یا متعلقہ عارضی کام کی تکمیل پر اختتام پذیر ہوگی۔',
      'اجرت کی ادائیگی: ملازم کو سرانجام دی گئی خدمات کے عوض {{salary_amount}} مقررہ شیڈول کے مطابق ادا کیے جائیں گے۔',
      'مستقل تقرری کی شرط: مستقل ملازمت کا حق صرف تحریری کنفرمیشن یا قابلِ اطلاق صوبائی/وفاقی لیبر قانون کے تحت ہی پیدا ہوگا۔',
      'قبل از وقت اختتام: کوئی بھی فریق {{notice_period}} کے تحریری نوٹس پر تمام واجب الادا اجرت کی ادائیگی کے ساتھ معاہدہ ختم کر سکے گا۔',
    ],
    closingEn: 'Both parties acknowledge and execute this Temporary Employment Agreement.',
    closingUr: 'فریقین نے تمام شرائط پڑھ اور سمجھ کر یہ معاہدہ عارضی ملازمت دستخط کر دیا۔',
    detailsPlaceholderEn: 'Specify temporary project/season name, shift timings, and daily/monthly wage calculation.',
    detailsPlaceholderUr: 'عارضی پراجیکٹ/سیزن، شفٹ کے اوقات اور یومیہ یا ماہانہ اجرت کا طریقہ کار لکھیں۔',
  },
  {
    id: 'tpl-emp-probation-agreement',
    serialCode: 'EMP-A03',
    displayOrder: 3,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Probation Period Agreement',
    title_ur: 'معاہدہ آزمائشی مدت / پروبیشن (Probation Period Agreement)',
    description:
      'Formal probation period agreement specifying evaluation benchmarks, statutory probation duration, review procedure, and confirmation criteria.',
    description_ur:
      'آزمائشی مدت (پروبیشن) کا باضابطہ معاہدہ جس میں کارکردگی کے معیار، مدت، جائزہ اور مستقل کنفرمیشن کی شرائط شامل ہوں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultEmploymentType: 'Probationary (پروبیشن / آزمائشی مدت)',
    subjectEn: 'Probation Period Employment Agreement',
    subjectUr: 'معاہدہ آزمائشی مدت (پروبیشن)',
    openingEn:
      'Whereas the Employee is appointed on probation to assess suitability, discipline, and professional competence prior to regular confirmation.',
    openingUr:
      'چونکہ فریقِ دوم کی تقرری ابتدائی آزمائشی مدت (پروبیشن) کے لیے کی جا رہی ہے تاکہ کارکردگی اور اہلیت کی جانچ کے بعد مستقل تصدیق کی جا سکے۔',
    clausesEn: [
      'Probation Tenure: The Employee shall serve a probation period commencing on {{appointment_date}} and concluding on {{end_date}}, subject to statutory limits under applicable labour law.',
      'Performance Evaluation: Management shall evaluate punctuality, work quality, and compliance with HR rules prior to expiration of probation.',
      'Confirmation: Upon satisfactory performance, the Employer shall issue a written Employment Confirmation Letter.',
      'Discontinuation During Probation: During probation, either party may end the engagement by giving written notice of {{notice_period}} with full settlement of earned salary.',
    ],
    clausesUr: [
      'آزمائشی مدت: ملازم مورخہ {{appointment_date}} سے {{end_date}} تک پروبیشن پر فرائض انجام دے گا جو قابلِ اطلاق لیبر قانون کی مقررہ حد کے تابع ہوگی۔',
      'کارکردگی کا جائزہ: انتظامیہ آزمائشی مدت کے دوران پابندیِ وقت، معیارِ کار اور نظم و ضبط کا تحریری جائزہ لے گی۔',
      'مستقل تصدیق (کنفرمیشن): تسلی بخش کارکردگی پر ادارہ تحریری کنفرمیشن لیٹر جاری کرے گا۔',
      'دورانِ پروبیشن اختتام: آزمائشی مدت میں کوئی بھی فریق {{notice_period}} کے نوٹس اور واجب الادا تنخواہ کی ادائیگی پر معاہدہ ختم کر سکے گا۔',
    ],
    closingEn: 'Signed by both parties in acceptance of the probation terms.',
    closingUr: 'فریقین نے پروبیشن کی تمام شرائط قبول کرتے ہوئے دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify probation length (e.g. 3 months), KPIs/targets, and supervisor review dates.',
    detailsPlaceholderUr: 'پروبیشن کی مدت (مثلاً 3 ماہ)، کارکردگی کے اہداف اور سپروائزر جائزہ کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-part-time-agreement',
    serialCode: 'EMP-A04',
    displayOrder: 4,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Part-Time Employment Agreement',
    title_ur: 'معاہدہ پارٹ ٹائم ملازمت (Part-Time Employment Agreement)',
    description:
      'Employment contract for part-time staff defining reduced weekly hours, pro-rata pay, schedule flexibility, and conflict-of-interest boundaries.',
    description_ur:
      'پارٹ ٹائم ملازمت کا معاہدہ جس میں ہفتہ وار اوقاتِ کار، متناسب تنخواہ، شیڈول اور پیشہ ورانہ حدود درج ہوں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultEmploymentType: 'Part-Time (پارٹ ٹائم ملازمت)',
    subjectEn: 'Part-Time Employment Agreement',
    subjectUr: 'معاہدہ پارٹ ٹائم ملازمت',
    openingEn:
      'Whereas the Employer engages the Employee on a part-time schedule with mutually agreed working hours and remuneration.',
    openingUr:
      'چونکہ ادارہ فریقِ دوم کو باہمی طے شدہ جزوی اوقاتِ کار اور متناسب معاوضے پر پارٹ ٹائم ملازمت فراہم کر رہا ہے۔',
    clausesEn: [
      'Part-Time Schedule: The Employee shall work on the agreed part-time days and hours effective {{appointment_date}} without exceeding statutory weekly limits.',
      'Compensation: Monthly/hourly remuneration of {{salary_amount}} shall be paid based on verified attendance/timesheets.',
      'Outside Engagements: Secondary employment is permitted provided it does not conflict with the Employer business interests or scheduled hours.',
      'Notice & Separation: Either party may terminate this agreement with written notice of {{notice_period}}.',
    ],
    clausesUr: [
      'جزوی اوقاتِ کار: ملازم مورخہ {{appointment_date}} سے باہمی طے شدہ پارٹ ٹائم دنوں اور گھنٹوں کے مطابق فرائض سرانجام دے گا۔',
      'معاوضہ: مصدقہ حاضری / ٹائم شیٹ کے مطابق {{salary_amount}} بروقت ادا کیے جائیں گے۔',
      'دیگر مصروفیات: ملازم مقررہ اوقات کے علاوہ کوئی دوسرا کام کر سکتا ہے بشرطیکہ ادارے کے مفادات سے تصادم نہ ہو۔',
      'اختتامِ معاہدہ: کوئی بھی فریق {{notice_period}} کا تحریری نوٹس دے کر یہ معاہدہ ختم کر سکے گا۔',
    ],
    closingEn: 'Executed by both parties with mutual consent.',
    closingUr: 'فریقین نے باہمی رضا و رغبت سے یہ پارٹ ٹائم معاہدہ دستخط کر دیا۔',
    detailsPlaceholderEn: 'Specify exact days of week, hours per day/week, and hourly or fixed monthly pay rate.',
    detailsPlaceholderUr: 'ہفتے کے مقررہ دن، روزانہ/ہفتہ وار گھنٹے اور فی گھنٹہ یا ماہانہ معاوضہ درج کریں۔',
  },
  {
    id: 'tpl-emp-full-time-agreement',
    serialCode: 'EMP-A05',
    displayOrder: 5,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Full-Time Employment Agreement',
    title_ur: 'معاہدہ فل ٹائم ملازمت (Full-Time Employment Agreement)',
    description:
      'Standard full-time employment contract covering full working hours, exclusive devotion of working time, benefits, code of conduct, and termination.',
    description_ur:
      'مکمل اوقاتِ کار پر مبنی فل ٹائم ملازمت کا معاہدہ جس میں تنخواہ، مراعات، مکمل توجہ، ضابطہ اخلاق اور نوٹس کی شرائط شامل ہوں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultEmploymentType: 'Full-Time (فل ٹائم ملازمت)',
    subjectEn: 'Full-Time Employment Agreement',
    subjectUr: 'معاہدہ فل ٹائم ملازمت',
    openingEn:
      'Whereas the Employer engages the Employee on a dedicated full-time basis to perform the responsibilities of {{designation}}.',
    openingUr:
      'چونکہ ادارہ فریقِ دوم کو مکمل اوقاتِ کار (فل ٹائم) پر عہدہ {{designation}} کے فرائض کی انجام دہی کے لیے مقرر کر رہا ہے۔',
    clausesEn: [
      'Full-Time Commitment: The Employee shall devote full working hours and professional attention to the Organization starting {{appointment_date}}.',
      'Salary & Benefits: Monthly salary of {{salary_amount}} plus applicable statutory benefits/allowances shall be paid on regular paydays.',
      'Hours & Overtime: Regular working hours and any authorized overtime compensation shall comply with applicable provincial/federal labour laws.',
      'Termination: This contract may be terminated by either party upon {{notice_period}} written notice subject to final settlement of dues.',
    ],
    clausesUr: [
      'فل ٹائم ذمہ داری: ملازم مورخہ {{appointment_date}} سے اپنے مکمل مقررہ اوقاتِ کار اور پیشہ ورانہ صلاحیتیں ادارے کے لیے وقف کرے گا۔',
      'تنخواہ و مراعات: ماہانہ تنخواہ {{salary_amount}} اور منظور شدہ مراعات/الاؤنسز باقاعدگی سے ادا کیے جائیں گے۔',
      'اوقاتِ کار و اوور ٹائم: ڈیوٹی کے اوقات اور مجاز اوور ٹائم کی ادائیگی قابلِ اطلاق صوبائی/وفاقی لیبر قوانین کے مطابق ہوگی۔',
      'نوٹس و تصفیہ: کوئی بھی فریق {{notice_period}} کا تحریری نوٹس دے کر تمام واجبات کے حتمی تصفیے کے ساتھ ملازمت ختم کر سکے گا۔',
    ],
    closingEn: 'Both parties execute this Full-Time Employment Agreement willingly.',
    closingUr: 'فریقین نے مکمل اتفاق کے ساتھ یہ معاہدہ فل ٹائم ملازمت تحریر و دستخط کر دیا۔',
    detailsPlaceholderEn: 'Specify office hours, weekly off days, medical/EOBI/Social Security applicability, and job scope.',
    detailsPlaceholderUr: 'دفتر کے اوقات، ہفتہ وار چھٹی، میڈیکل/مراعات اور تفصیلی فرائضِ منصبی درج کریں۔',
  },
  {
    id: 'tpl-emp-fixed-term-contract',
    serialCode: 'EMP-A06',
    displayOrder: 6,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Fixed-Term Employment Contract',
    title_ur: 'مقررہ مدت کا معاہدہ ملازمت (Fixed-Term Employment Contract)',
    description:
      'Time-bound employment contract with fixed start and expiry dates, renewal option, project milestones, and end-of-term settlement.',
    description_ur:
      'مخصوص آغاز اور اختتامی تاریخ پر مبنی مقررہ مدت ملازمت کا معاہدہ مع تجدید کا اختیار اور اختتام پر واجبات کی ادائیگی۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws of Pakistan',
    defaultEmploymentType: 'Fixed-Term Contract (مقررہ مدت معاہدہ)',
    subjectEn: 'Fixed-Term Employment Contract',
    subjectUr: 'مقررہ مدت کا معاہدہ ملازمت',
    openingEn:
      'Whereas the Employer desires to employ the Employee for a specific fixed duration linked to operational or project timelines.',
    openingUr:
      'چونکہ ادارہ مخصوص مدت یا پراجیکٹ کی تکمیل تک فریقِ دوم کی خدمات حاصل کرنا چاہتا ہے۔',
    clausesEn: [
      'Fixed Duration: This contract begins on {{appointment_date}} and expires automatically on {{end_date}} unless extended in writing by mutual consent.',
      'Remuneration: The Employee shall receive {{salary_amount}} per month during the active contract term.',
      'Deliverables & Compliance: The Employee shall achieve assigned project deliverables and abide by company policies.',
      'Early Termination & Settlement: Early termination requires {{notice_period}} written notice, and full earned dues shall be cleared upon contract completion.',
    ],
    clausesUr: [
      'مقررہ مدت: یہ معاہدہ مورخہ {{appointment_date}} سے شروع ہو کر {{end_date}} کو خودکار طور پر ختم ہو جائے گا تاوقتیکہ باہمی تحریری رضامندی سے توسیع نہ کی جائے۔',
      'تنخواہ: دورانِ معاہدہ ملازم کو {{salary_amount}} ماہانہ معاوضہ ادا کیا جائے گا۔',
      'اہداف و ضابطہ: ملازم مقررہ پراجیکٹ اہداف مکمل کرے گا اور ادارے کی پالیسیوں کا پابند ہوگا۔',
      'قبل از وقت اختتام و تصفیہ: قبل از وقت اختتام کے لیے {{notice_period}} کا نوٹس لازم ہوگا اور تکمیل پر تمام واجبات ادا کیے جائیں گے۔',
    ],
    closingEn: 'Signed and accepted by both parties for the fixed contract period.',
    closingUr: 'فریقین نے مقررہ مدت کی تمام شرائط تسلیم کرتے ہوئے دستخط کر دیے۔',
    detailsPlaceholderEn: 'State exact contract length (e.g. 6/12/24 months), project deliverables, and renewal clause.',
    detailsPlaceholderUr: 'معاہدے کی کل مدت (مثلاً 6/12/24 ماہ)، پراجیکٹ اہداف اور تجدید کی شرط درج کریں۔',
  },
  {
    id: 'tpl-emp-wfh-agreement',
    serialCode: 'EMP-A07',
    displayOrder: 7,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Work From Home Agreement (Remote / Hybrid Work)',
    title_ur: 'معاہدہ ورک فرام ہوم / ریموٹ ملازمت (Work From Home Agreement)',
    description:
      'Remote and hybrid work agreement establishing online availability, data security, company equipment custody, performance tracking, and communication standards.',
    description_ur:
      'گھر سے دفتری کام (ورک فرام ہوم / ہائبرڈ) کا معاہدہ جس میں آن لائن دستیابی، ڈیٹا سیکیورٹی، لیپ ٹاپ/آلات کی حفاظت اور کارکردگی کے ضوابط شامل ہوں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws & Corporate HR Policy',
    defaultEmploymentType: 'Work From Home / Hybrid (ورک فرام ہوم / ہائبرڈ)',
    subjectEn: 'Work From Home / Remote Employment Agreement',
    subjectUr: 'معاہدہ ورک فرام ہوم / ریموٹ ملازمت',
    openingEn:
      'Whereas the Employer authorizes the Employee to discharge official duties remotely / in hybrid mode under defined accountability and IT security standards.',
    openingUr:
      'چونکہ ادارہ فریقِ دوم کو مقررہ کارکردگی اور آئی ٹی سیکیورٹی قواعد کے تحت گھر سے / ہائبرڈ طریقے سے دفتری فرائض انجام دینے کی اجازت دیتا ہے۔',
    clausesEn: [
      'Remote Work Arrangement: Effective {{appointment_date}}, the Employee shall work remotely/hybrid as agreed while maintaining active availability during core office hours.',
      'Data & Device Security: Company laptops, credentials, client files, and software must remain strictly secure and shall not be shared with unauthorized third parties.',
      'Compensation & Expenses: Monthly salary of {{salary_amount}} applies, and any approved internet/utility stipend shall be governed by HR policy.',
      'Return to Office / Review: Management reserves the right to review or modify remote work privileges upon reasonable notice ({{notice_period}}).',
    ],
    clausesUr: [
      'ریموٹ ورک انتظام: مورخہ {{appointment_date}} سے ملازم باہمی طے شدہ ریموٹ یا ہائبرڈ شیڈول کے مطابق دفتری اوقات میں آن لائن دستیاب رہے گا۔',
      'ڈیٹا و آلات کی حفاظت: ادارے کا لیپ ٹاپ، لاگ اِن کوائف اور کلائنٹ ڈیٹا مکمل محفوظ رکھا جائے گا اور کسی غیر متعلقہ شخص کو رسائی نہیں دی جائے گی۔',
      'تنخواہ و اخراجات: ماہانہ تنخواہ {{salary_amount}} مقرر ہے اور منظور شدہ انٹرنیٹ یا آفس الاؤنس HR پالیسی کے تابع ہوگا۔',
      'نظرثانی کا اختیار: انتظامیہ مناسب نوٹس ({{notice_period}}) کے ساتھ ریموٹ ورک پالیسی پر نظرثانی یا دفتر حاضری کی ہدایت کر سکے گی۔',
    ],
    closingEn: 'Both parties sign this Work From Home Agreement with clear understanding of remote duties.',
    closingUr: 'فریقین نے ریموٹ ملازمت کی تمام شرائط و سیکیورٹی ضوابط قبول کر کے دستخط کر دیے۔',
    detailsPlaceholderEn: 'Specify core online hours, reporting tools, issued equipment serial numbers, and hybrid office days.',
    detailsPlaceholderUr: 'آن لائن اوقاتِ کار، رپورٹنگ سسٹم، حوالہ کردہ لیپ ٹاپ/آلات کی تفصیل اور ہفتہ وار دفتری دن درج کریں۔',
  },
  {
    id: 'tpl-emp-independent-contractor',
    serialCode: 'EMP-A08',
    displayOrder: 8,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Independent Contractor Agreement',
    title_ur: 'معاہدہ آزاد کنٹریکٹر (Independent Contractor Agreement)',
    description:
      'Service-for-fee independent contractor agreement clearly distinguishing independent contractor status from statutory employee status, covering deliverables, invoicing, IP ownership, and taxes.',
    description_ur:
      'آزاد کنٹریکٹر کے ساتھ خدمات کا معاہدہ جس میں مستقل ملازمت سے قانونی فرق، مقررہ اہداف، بلنگ، ملکیتِ کار اور ٹیکس ذمہ داری واضح ہو۔',
    jurisdictionScope: 'Contract Act, 1872 & Applicable Provincial/Federal Laws of Pakistan',
    defaultEmploymentType: 'Independent Contractor / Freelance (آزاد کنٹریکٹر)',
    subjectEn: 'Independent Contractor Services Agreement',
    subjectUr: 'معاہدہ خدمات برائے آزاد کنٹریکٹر',
    openingEn:
      'Whereas the Client/Organization engages the Contractor as an independent service provider for specified deliverables and not as a regular payroll employee.',
    openingUr:
      'چونکہ ادارہ فریقِ دوم کی خدمات بطور آزاد کنٹریکٹر (نہ کہ مستقل ملازم) مخصوص کام کی تکمیل کے لیے حاصل کر رہا ہے۔',
    clausesEn: [
      'Independent Status: The Contractor operates independently and nothing herein creates an employer-employee relationship, partnership, or agency.',
      'Scope & Fee: Upon delivery of agreed milestones from {{appointment_date}} to {{end_date}}, the Organization shall pay the agreed fee of {{salary_amount}} against valid invoices.',
      'Taxes & Compliance: Each party shall remain responsible for applicable withholding/income taxes under Pakistani tax law.',
      'Intellectual Property & Confidentiality: Paid work product created under this contract vests in the Organization unless otherwise agreed in writing.',
    ],
    clausesUr: [
      'آزاد حیثیت: فریقِ دوم ایک آزاد کنٹریکٹر کی حیثیت سے خدمات انجام دے گا اور اس معاہدے سے آجر و ملازم یا شراکت داری کا رشتہ قائم نہیں ہوگا۔',
      'دائرہ کار و معاوضہ: مورخہ {{appointment_date}} تا {{end_date}} طے شدہ کام کی تکمیل اور انوائس کی تصدیق پر {{salary_amount}} ادا کیے جائیں گے۔',
      'ٹیکس ذمہ داری: پاکستان کے ٹیکس قوانین کے تحت قابلِ اطلاق ودہولڈنگ/انکم ٹیکس کی ذمہ داری متعلقہ فریق پر ہوگی۔',
      'رازداری و حقوقِ ملکیت: معاوضے کی ادائیگی کے بعد تیار کردہ کام کے حقوق ادارے کی ملکیت ہوں گے اور مکمل رازداری برقرار رکھی جائے گی۔',
    ],
    closingEn: 'Executed as an independent commercial contract for services.',
    closingUr: 'فریقین نے بطور آزاد خدماتی معاہدہ اس دستاویز پر دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify exact deliverables, payment milestones, invoice schedule, and IP/non-solicitation terms.',
    detailsPlaceholderUr: 'مطلوبہ کام کی تفصیل، ادائیگی کے مراحل، انوائس کا طریقہ کار اور دیگر شرائط درج کریں۔',
  },
  {
    id: 'tpl-emp-consultant-agreement',
    serialCode: 'EMP-A09',
    displayOrder: 9,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Consultant Agreement (Advisory & Professional Services)',
    title_ur: 'معاہدہ کنسلٹنٹ / مشیر (Consultant Agreement)',
    description:
      'Professional consultancy contract defining advisory scope, retainer/fee structure, conflict of interest, confidentiality, and termination notice.',
    description_ur:
      'پیشہ ورانہ مشاورت (کنسلٹنسی) کا معاہدہ جس میں مشاورتی دائرہ کار، فیس/ریٹینر، مفادات کے تصادم سے اجتناب اور رازداری شامل ہو۔',
    jurisdictionScope: 'Contract Act, 1872 & Applicable Provincial/Federal Laws of Pakistan',
    defaultEmploymentType: 'Consultant / Advisory (کنسلٹنٹ / مشیر)',
    subjectEn: 'Professional Consultancy Agreement',
    subjectUr: 'معاہدہ پیشہ ورانہ مشاورت (کنسلٹنسی)',
    openingEn:
      'Whereas the Organization seeks specialized professional advisory services and the Consultant agrees to render expert consultancy subject to this Agreement.',
    openingUr:
      'چونکہ ادارہ مخصوص پیشہ ورانہ مشاورتی خدمات حاصل کرنا چاہتا ہے اور فریقِ دوم بطور کنسلٹنٹ خدمات فراہم کرنے پر رضامند ہے۔',
    clausesEn: [
      'Consultancy Scope & Term: The Consultant shall provide advisory services from {{appointment_date}} to {{end_date}} in the capacity of {{designation}}.',
      'Retainer / Fee: Consultancy fee of {{salary_amount}} shall be paid on agreed milestones/monthly retainer subject to applicable statutory withholding tax.',
      'Standard of Care & Non-Conflict: The Consultant shall exercise due professional skill and disclose any conflict of interest.',
      'Confidentiality & Termination: All institutional records remain strictly confidential; either party may terminate with {{notice_period}} written notice.',
    ],
    clausesUr: [
      'مشاورتی دائرہ کار و مدت: کنسلٹنٹ مورخہ {{appointment_date}} تا {{end_date}} بطور {{designation}} ماہرانہ مشاورتی خدمات فراہم کرے گا۔',
      'فیس / ریٹینر: مشاورتی معاوضہ {{salary_amount}} طے شدہ شیڈول اور قابلِ اطلاق ٹیکس قواعد کے تحت ادا کیا جائے گا۔',
      'پیشہ ورانہ معیار: کنسلٹنٹ اعلیٰ پیشہ ورانہ دیانتداری سے کام کرے گا اور کسی بھی مفاداتی تصادم سے گریز کرے گا۔',
      'رازداری و اختتام: ادارے کے تمام ریکارڈ خفیہ رہیں گے اور کوئی بھی فریق {{notice_period}} کے تحریری نوٹس پر معاہدہ ختم کر سکے گا۔',
    ],
    closingEn: 'Signed by the Organization and Consultant with full consent.',
    closingUr: 'ادارے اور کنسلٹنٹ نے تمام شرائط پر اتفاق کرتے ہوئے دستخط کر دیے۔',
    detailsPlaceholderEn: 'Specify advisory domain (legal/IT/finance/engineering), reporting cadence, and deliverable reports.',
    detailsPlaceholderUr: 'مشاورت کا شعبہ (قانونی/آئی ٹی/فنانس/انجینئرنگ)، رپورٹس اور شیڈول درج کریں۔',
  },
  {
    id: 'tpl-emp-internship-agreement',
    serialCode: 'EMP-A10',
    displayOrder: 10,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Internship Agreement (Training & Stipend)',
    title_ur: 'معاہدہ انٹرن شپ / عملی تربیت (Internship Agreement)',
    description:
      'Structured internship agreement for students and fresh graduates detailing training period, supervisor mentorship, stipend (paid/unpaid), confidentiality, and completion certificate.',
    description_ur:
      'طلبہ و نئے گریجویٹس کے لیے عملی تربیت (انٹرن شپ) کا معاہدہ مع تربیتی مدت، وظیفہ، رازداری اور تکمیل سرٹیفکیٹ کی شرائط۔',
    jurisdictionScope: 'Applicable Corporate HR Policy & Labour Training Norms of Pakistan',
    defaultEmploymentType: 'Internship / Trainee (انٹرن شپ / ٹرینی)',
    subjectEn: 'Internship & Practical Training Agreement',
    subjectUr: 'معاہدہ انٹرن شپ و عملی تربیت',
    openingEn:
      'Whereas the Organization offers structured practical training to enhance the Intern professional skills without creating an automatic guarantee of permanent employment.',
    openingUr:
      'چونکہ ادارہ انٹرن کی پیشہ ورانہ تربیت اور عملی تجربے کے لیے مقررہ مدت کی انٹرن شپ فراہم کر رہا ہے۔',
    clausesEn: [
      'Training Duration: The internship runs from {{appointment_date}} to {{end_date}} under departmental supervision.',
      'Stipend / Allowance: The Intern shall receive an agreed monthly stipend of {{salary_amount}} (or specify Unpaid Academic Internship if applicable).',
      'Conduct & Confidentiality: The Intern shall observe workplace discipline, attendance, and strict confidentiality of company data.',
      'Completion Certificate: Upon successful completion of training, the Organization shall issue an official Internship Completion Certificate.',
    ],
    clausesUr: [
      'تربیتی مدت: یہ انٹرن شپ مورخہ {{appointment_date}} سے {{end_date}} تک متعلقہ شعبے کی نگرانی میں مکمل ہوگی۔',
      'وظیفہ / اسٹائپنڈ: انٹرن کو ماہانہ وظیفہ {{salary_amount}} ادا کیا جائے گا (یا تعلیمی بلا معاوضہ انٹرن شپ کی صورت میں واضح درج ہو)۔',
      'نظم و ضبط و رازداری: انٹرن حاضری، دفتری ضابطہ اخلاق اور ادارے کی معلومات کی مکمل رازداری کا پابند ہوگا۔',
      'تکمیل سرٹیفکیٹ: کامیاب تکمیل پر ادارہ باضابطہ انٹرن شپ سرٹیفکیٹ جاری کرے گا۔',
    ],
    closingEn: 'Signed by both parties to commence the internship program.',
    closingUr: 'فریقین نے انٹرن شپ کی شرائط قبول کرتے ہوئے دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify university/degree program, mentor name, learning objectives, and office schedule.',
    detailsPlaceholderUr: 'یونیورسٹی/ڈگری، نگران افسر کا نام، تربیتی اہداف اور حاضری کے اوقات لکھیں۔',
  },
  {
    id: 'tpl-emp-confidentiality-agreement',
    serialCode: 'EMP-A11',
    displayOrder: 11,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Confidentiality Agreement (Workplace Data & Trade Secrets)',
    title_ur: 'معاہدہ رازداری ملازمت (Confidentiality Agreement)',
    description:
      'Dedicated workplace confidentiality agreement safeguarding proprietary business records, client lists, financial figures, source code, and operational manuals.',
    description_ur:
      'ادارے کے خفیہ کاروباری ریکارڈ، کلائنٹ فہرستوں، مالی تفصیلات اور حساس ڈیٹا کے تحفظ کے لیے باضابطہ معاہدہ رازداری۔',
    jurisdictionScope: 'Contract Act, 1872 & Applicable Laws of Pakistan',
    defaultEmploymentType: 'Permanent / Regular (مستقل ملازمت)',
    subjectEn: 'Workplace Confidentiality Agreement',
    subjectUr: 'معاہدہ رازداری ملازمت',
    openingEn:
      'Whereas in the course of employment/engagement the Employee will have access to sensitive commercial, technical, and client information belonging to the Organization.',
    openingUr:
      'چونکہ دورانِ ملازمت فریقِ دوم کو ادارے کی حساس تجارتی، تکنیکی، مالی اور کلائنٹ معلومات تک رسائی حاصل ہوگی جن کا تحفظ ناگزیر ہے۔',
    clausesEn: [
      'Confidential Information: Includes all client data, pricing, accounts, software, strategies, HR records, and internal communications not publicly available.',
      'Non-Use & Protection: The Employee shall use confidential information solely for official duties and shall take reasonable precautions against unauthorized access.',
      'Return of Materials: Upon separation or request, all physical/digital files, credentials, and devices must be promptly returned without retaining copies.',
      'Survival: Confidentiality obligations shall continue even after termination or completion of employment.',
    ],
    clausesUr: [
      'خفیہ معلومات کی تعریف: اس میں کلائنٹ ڈیٹا، نرخ، اکاؤنٹس، سافٹ ویئر، کاروباری حکمتِ عملی اور تمام غیر عوامی دفتری ریکارڈ شامل ہیں۔',
      'استعمال و حفاظت: ملازم خفیہ معلومات صرف دفتری فرائض کے لیے استعمال کرے گا اور غیر مجاز رسائی یا افشا سے مکمل تحفظ یقینی بنائے گا۔',
      'ریکارڈ کی واپسی: ملازمت کے اختتام یا طلبی پر تمام فائلیں، ڈیجیٹل ڈیٹا اور آلات بغیر کوئی نقل رکھے واپس کرنا لازم ہوگا۔',
      'دوامِ ذمہ داری: رازداری کی یہ قانونی ذمہ داری ملازمت ختم ہونے کے بعد بھی بدستور برقرار رہے گی۔',
    ],
    closingEn: 'Executed voluntarily to protect institutional confidentiality.',
    closingUr: 'فریقین نے ادارے کی رازداری کے تحفظ کے لیے اس معاہدے پر دستخط کر دیے۔',
    detailsPlaceholderEn: 'List specific sensitive systems, client databases, or post-employment confidentiality duration.',
    detailsPlaceholderUr: 'مخصوص خفیہ سسٹمز، کلائنٹ ڈیٹا یا بعد از ملازمت رازداری کی مدت درج کریں۔',
  },
  {
    id: 'tpl-emp-nda-agreement',
    serialCode: 'EMP-A12',
    displayOrder: 12,
    group: 'A',
    categoryIds: ['emp-agreements'],
    profile: 'emp_agreement',
    docFormat: 'contract',
    title: 'Non-Disclosure Agreement (NDA — Employment & HR)',
    title_ur: 'عدمِ افشاء معاہدہ (Non-Disclosure Agreement — NDA)',
    description:
      'Formal Non-Disclosure Agreement (NDA) tailored for employees, executives, contractors, and HR personnel preventing unauthorized disclosure of proprietary information.',
    description_ur:
      'ملازمین، افسران اور کنٹریکٹرز کے لیے باضابطہ عدمِ افشاء معاہدہ (NDA) تاکہ ادارے کے تجارتی راز اور ڈیٹا غیر مجاز افراد تک نہ پہنچیں۔',
    jurisdictionScope: 'Contract Act, 1872 & Applicable Laws of Pakistan',
    defaultEmploymentType: 'Full-Time (فل ٹائم ملازمت)',
    subjectEn: 'Non-Disclosure Agreement (NDA)',
    subjectUr: 'عدمِ افشاء معاہدہ (NDA)',
    openingEn:
      'Whereas the Disclosing Party (Organization) shares proprietary business and operational information with the Receiving Party (Employee/Contractor) strictly under non-disclosure obligations.',
    openingUr:
      'چونکہ ادارہ فریقِ دوم کو فرائض کی انجام دہی کے لیے مخصوص تجارتی و تکنیکی معلومات فراہم کر رہا ہے جن کے عدمِ افشاء کی قانونی پابندی لازم ہے۔',
    clausesEn: [
      'Strict Non-Disclosure: The Receiving Party shall not disclose, copy, publish, or transmit proprietary information to any third party without prior written authorization.',
      'Permitted Exclusions: Obligations do not apply to information already in the public domain without breach, or disclosures required by a competent court/law.',
      'No Unauthorized Transfer: Downloading, emailing to personal accounts, or retaining proprietary records upon exit is strictly prohibited.',
      'Remedies: Breach of this NDA may attract disciplinary action and lawful civil remedies before competent courts in Pakistan.',
    ],
    clausesUr: [
      'مکمل عدمِ افشاء: فریقِ دوم ادارے کی پیشگی تحریری اجازت کے بغیر کوئی خفیہ معلومات کسی تیسرے شخص کو منتقل، شائع یا نقل نہیں کرے گا۔',
      'قانونی استثنیٰ: یہ پابندی ایسی معلومات پر لاگو نہیں ہوگی جو پہلے سے قانونی طور پر عوامی ہوں یا جن کا اظہار کسی مجاز عدالت کے حکم سے لازم ہو۔',
      'ڈیٹا منتقلی پر پابندی: ادارے کا ڈیٹا ذاتی ای میل، یو ایس بی یا غیر مجاز ذرائع پر منتقل کرنا سختی سے ممنوع ہوگا۔',
      'قانونی چارہ جوئی: خلاف ورزی کی صورت میں ادارہ تادیبی کارروائی اور پاکستان کی مجاز عدالتوں سے قانونی چارہ جوئی کا حق محفوظ رکھتا ہے۔',
    ],
    closingEn: 'Signed and sealed by both parties as a binding Non-Disclosure Agreement.',
    closingUr: 'فریقین نے بطور پابند عدمِ افشاء معاہدہ (NDA) اس دستاویز پر دستخط ثبت کر دیے۔',
    detailsPlaceholderEn: 'Specify NDA term (e.g. during employment + 2 years), protected IP/software/data, and jurisdiction city.',
    detailsPlaceholderUr: 'NDA کی مدت (مثلاً دورانِ ملازمت اور بعد ازاں 2 سال)، محفوظ ڈیٹا اور عدالتی دائرہ اختیار کا شہر لکھیں۔',
  },

  // =========================================================================
  // SECTION 2 (GROUP B): APPOINTMENT & SERVICE DOCUMENTS (12 Documents)
  // =========================================================================
  {
    id: 'tpl-emp-job-offer-letter',
    serialCode: 'EMP-B01',
    displayOrder: 13,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employer_letter',
    title: 'Job Offer Letter',
    title_ur: 'جاب آفر لیٹر / پیشکشِ ملازمت (Job Offer Letter)',
    description:
      'Formal pre-joining job offer letter communicating position, compensation package, joining deadline, probation terms, and document verification conditions.',
    description_ur:
      'ملازمت کی باضابطہ پیشکش (جاب آفر لیٹر) جس میں عہدہ، تنخواہ پیکج، جوائننگ کی آخری تاریخ اور دستاویزات کی تصدیق کی شرائط شامل ہوں۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR & Employment Standards',
    subjectEn: 'Formal Offer of Employment',
    subjectUr: 'باضابطہ پیشکشِ ملازمت (جاب آفر لیٹر)',
    openingEn:
      'We are pleased to offer you employment with {{organization_name}} for the position of {{designation}}, subject to your acceptance and completion of onboarding formalities.',
    openingUr:
      'ہمیں یہ اطلاع دیتے ہوئے خوشی ہو رہی ہے کہ {{organization_name}} آپ کو عہدہ {{designation}} پر ملازمت کی باضابطہ پیشکش کرتا ہے۔',
    clausesEn: [
      'Offered Package: Your initial monthly gross compensation will be {{salary_amount}}, payable in accordance with company payroll policy.',
      'Expected Joining Date: You are requested to confirm acceptance and join on or before {{appointment_date}}.',
      'Pre-Joining Verification: This offer is subject to verification of CNIC, academic credentials, and prior experience certificates.',
      'Formal Contract: Detailed terms of service shall be executed via the formal Appointment Letter / Employment Agreement upon joining.',
    ],
    clausesUr: [
      'پیشکش کردہ تنخواہ: آپ کا ابتدائی ماہانہ تنخواہ پیکج {{salary_amount}} مقرر کیا گیا ہے جو ادارے کی پے رول پالیسی کے تحت ادا ہوگا۔',
      'جوائننگ کی تاریخ: برائے مہربانی اس پیشکش کی تحریری منظوری دیں اور مورخہ {{appointment_date}} تک جوائننگ یقینی بنائیں۔',
      'دستاویزات کی تصدیق: یہ آفر آپ کے شناختی کارڈ، تعلیمی اسناد اور سابقہ تجربہ سرٹیفکیٹس کی تصدیق سے مشروط ہے۔',
      'باضابطہ تقرری نامہ: جوائننگ کے وقت مکمل شرائط پر مشتمل تقرری نامہ / معاہدہ ملازمت دستخط کیا جائے گا۔',
    ],
    closingEn: 'Please sign and return a copy of this offer letter as token of your acceptance.',
    closingUr: 'قبولیت کی صورت میں اس خط کی ایک کاپی پر دستخط کر کے مقررہ تاریخ تک HR دفتر میں جمع کروائیں۔',
    detailsPlaceholderEn: 'Specify offer validity deadline, allowances, reporting location, and documents to bring on Day 1.',
    detailsPlaceholderUr: 'آفر کی آخری تاریخ، الاؤنسز، دفتر کا مقام اور پہلے دن ساتھ لانے والی دستاویزات درج کریں۔',
  },
  {
    id: 'tpl-emp-appointment-letter',
    serialCode: 'EMP-B02',
    displayOrder: 14,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employer_letter',
    title: 'Appointment Letter',
    title_ur: 'تقرری نامہ (Appointment Letter)',
    description:
      'Official statutory-compliant appointment letter detailing designation, joining date, salary breakdown, probation, service rules, and notice period.',
    description_ur:
      'ملازمت کا باضابطہ تقرری نامہ جس میں عہدہ، تاریخِ تقرری، تنخواہ، آزمائشی مدت، سروس قواعد اور نوٹس کی مدت درج ہو۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Standing Orders & Labour Laws',
    subjectEn: 'Official Letter of Appointment',
    subjectUr: 'باضابطہ تقرری نامہ (Appointment Letter)',
    openingEn:
      'Pursuant to your application and interview, Management is pleased to appoint you to the post of {{designation}} in {{organization_name}} with effect from {{appointment_date}}.',
    openingUr:
      'آپ کی درخواست اور انٹرویو کی روشنی میں انتظامیہ آپ کو مورخہ {{appointment_date}} سے {{organization_name}} میں عہدہ {{designation}} پر مقرر کرتی ہے۔',
    clausesEn: [
      'Status & Reporting: Your appointment is on {{employment_type}} basis and you shall report to {{concerned_officer}}.',
      'Salary & Deductions: You will draw a monthly salary of {{salary_amount}} subject to lawful deductions and company payroll rules.',
      'Discipline & Service Rules: You shall adhere to company HR regulations, confidentiality, and applicable provincial/federal labour laws.',
      'Notice Period: Separation from service shall require {{notice_period}} written notice from either side.',
    ],
    clausesUr: [
      'حیثیت و رپورٹنگ: آپ کی تقرری {{employment_type}} بنیاد پر ہے اور آپ {{concerned_officer}} کو رپورٹ کریں گے۔',
      'تنخواہ و کٹوتیاں: آپ کی ماہانہ تنخواہ {{salary_amount}} مقرر ہے جس میں صرف قانونی کٹوتیاں لاگو ہوں گی۔',
      'ضابطہ اخلاق: آپ ادارے کے HR قواعد، رازداری اور قابلِ اطلاق صوبائی/وفاقی لیبر قوانین کی پابندی کریں گے۔',
      'نوٹس کی مدت: ملازمت کے اختتام کے لیے دونوں جانب سے {{notice_period}} کا تحریری نوٹس لازم ہوگا۔',
    ],
    closingEn: 'We welcome you to our organization and wish you a successful tenure. Please sign the duplicate copy in acceptance.',
    closingUr: 'ہم آپ کو ادارے میں خوش آمدید کہتے ہیں۔ قبولیت کے طور پر دوسری کاپی پر دستخط کر کے دفتر میں جمع کروائیں۔',
    detailsPlaceholderEn: 'Specify salary breakup (basic/house rent/medical), probation period, and place of posting.',
    detailsPlaceholderUr: 'تنخواہ کی تفصیل (بنیادی/ہاؤس رینٹ/میڈیکل)، پروبیشن مدت اور مقامِ تعیناتی لکھیں۔',
  },
  {
    id: 'tpl-emp-joining-report',
    serialCode: 'EMP-B03',
    displayOrder: 15,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employee_letter',
    title: 'Joining Report',
    title_ur: 'جوائننگ رپورٹ / حاضری رپورٹ (Joining Report)',
    description:
      'Formal employee joining report submitted to HR/Head of Department confirming assumption of duties pursuant to an appointment or transfer letter.',
    description_ur:
      'تقرری نامہ یا تبادلہ حکم کی تعمیل میں ملازم کی جانب سے عہدے کا چارج سنبھالنے کی باضابطہ جوائننگ رپورٹ۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR & Service Record Standards',
    subjectEn: 'Submission of Formal Joining Report',
    subjectUr: 'پیشی باضابطہ جوائننگ رپورٹ (چارج سنبھالنے کی اطلاع)',
    openingEn:
      'With reference to Appointment / Transfer Order No. {{reference_number}}, I hereby report for duty and formally assume charge of the position of {{designation}} in {{organization_name}} today on {{appointment_date}}.',
    openingUr:
      'تقرری / تبادلہ حکم نمبر {{reference_number}} کے حوالے سے گزارش ہے کہ میں نے آج مورخہ {{appointment_date}} کو {{organization_name}} میں عہدہ {{designation}} پر باضابطہ حاضری دے کر فرائض سنبھال لیے ہیں۔',
    clausesEn: [
      'Assumption of Charge: I confirm reporting in the forenoon/afternoon as instructed and accepting the terms of appointment.',
      'Documents Submitted: Copies of CNIC, educational certificates, photographs, and bank account details are enclosed for HR personnel record.',
      'Undertaking: I assure dedicated discharge of duties in compliance with organizational rules.',
    ],
    clausesUr: [
      'چارج سنبھالنا: میں نے مقررہ وقت پر دفتر میں حاضر ہو کر تقرری نامہ کی شرائط کے تحت فرائضِ منصبی سنبھال لیے ہیں۔',
      'منسلک دستاویزات: شناختی کارڈ، تعلیمی اسناد، تصاویر اور بینک اکاؤنٹ تفصیلات HR ریکارڈ کے لیے لف ہیں۔',
      'عہدِ کار: میں یقین دہانی کرواتا ہوں کہ تمام دفتری فرائض محنت اور دیانتداری سے انجام دوں گا۔',
    ],
    closingEn: 'Kindly accept this Joining Report and update payroll and service records accordingly.',
    closingUr: 'استدعا ہے کہ میری جوائننگ رپورٹ منظور فرماتے ہوئے سروس اور پے رول ریکارڈ میں اندراج کیا جائے۔',
    detailsPlaceholderEn: 'Specify forenoon/afternoon time, appointment letter date, department, and submitted onboarding documents.',
    detailsPlaceholderUr: 'حاضری کا وقت (قبل/بعد دوپہر)، تقرری نامہ کی تاریخ اور جمع کروائے گئے کاغذات کی فہرست لکھیں۔',
  },
  {
    id: 'tpl-emp-confirmation-letter',
    serialCode: 'EMP-B04',
    displayOrder: 16,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employer_letter',
    title: 'Employment Confirmation Letter',
    title_ur: 'مستقل تقرری کا تصدیقی خط (Employment Confirmation Letter)',
    description:
      'Official HR letter confirming an employee into regular/permanent service upon successful completion of the probation period.',
    description_ur:
      'آزمائشی مدت (پروبیشن) کی کامیاب تکمیل پر ملازم کی مستقل تقرری کی باضابطہ تصدیق (کنفرمیشن لیٹر)۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour & HR Standards',
    subjectEn: 'Confirmation of Regular / Permanent Employment',
    subjectUr: 'مستقل ملازمت کی تصدیق (کنفرمیشن لیٹر)',
    openingEn:
      'Consequent upon satisfactory completion of your probation period, Management is pleased to confirm your appointment as {{designation}} with effect from {{end_date}}.',
    openingUr:
      'آپ کی آزمائشی مدت (پروبیشن) کی تسلی بخش تکمیل کے پیشِ نظر انتظامیہ خوشی سے آپ کو مورخہ {{end_date}} سے عہدہ {{designation}} پر مستقل (کنفرم) کرتی ہے۔',
    clausesEn: [
      'Confirmed Status: You are now entitled to all regular employee privileges, annual leave, and benefits as per company HR policy.',
      'Remuneration: Your monthly salary stands at {{salary_amount}} (including any post-probation adjustment noted below).',
      'Continuity of Terms: All other terms and conditions of your original Appointment Letter remain unchanged.',
    ],
    clausesUr: [
      'مستقل حیثیت: آپ اب ادارے کی HR پالیسی کے مطابق تمام مستقل ملازمین کی مراعات اور رخصتوں کے حقدار ہیں۔',
      'تنخواہ: آپ کی ماہانہ تنخواہ {{salary_amount}} مقرر ہے (بشمول اگر کوئی کنفرمیشن انکریمنٹ درج ہو)۔',
      'دیگر شرائط: آپ کے اصل تقرری نامہ کی باقی تمام شرائط بدستور برقرار رہیں گی۔',
    ],
    closingEn: 'We congratulate you on your confirmation and look forward to your continued contribution.',
    closingUr: 'ہم آپ کو مستقل تقرری پر مبارکباد پیش کرتے ہیں اور آئندہ بہترین کارکردگی کی توقع رکھتے ہیں۔',
    detailsPlaceholderEn: 'Specify probation evaluation summary, salary revision (if any), and newly unlocked benefits.',
    detailsPlaceholderUr: 'پروبیشن کارکردگی کا خلاصہ، تنخواہ میں اضافہ (اگر ہو) اور نئی مراعات درج کریں۔',
  },
  {
    id: 'tpl-emp-promotion-letter',
    serialCode: 'EMP-B05',
    displayOrder: 17,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employer_letter',
    title: 'Promotion Letter',
    title_ur: 'ترقی نامہ (Promotion Letter)',
    description:
      'Official letter promoting an employee to a higher designation/grade with revised salary, expanded responsibilities, and effective date.',
    description_ur:
      'بہترین کارکردگی پر ملازم کو اعلیٰ عہدے/گریڈ پر ترقی دینے کا باضابطہ خط مع نظرثانی شدہ تنخواہ اور نئی ذمہ داریاں۔',
    jurisdictionScope: 'Corporate HR & Employment Standards of Pakistan',
    subjectEn: 'Promotion & Revision of Compensation',
    subjectUr: 'ترقی برائے اعلیٰ عہدہ و نظرثانی تنخواہ',
    openingEn:
      'In recognition of your dedication, integrity, and outstanding performance, Management is pleased to promote you to the position of {{designation}} effective {{end_date}}.',
    openingUr:
      'آپ کی محنت، دیانتداری اور نمایاں کارکردگی کے اعتراف میں انتظامیہ آپ کو مورخہ {{end_date}} سے عہدہ {{designation}} پر ترقی دیتی ہے۔',
    clausesEn: [
      'New Designation & Grade: Your elevated role as {{designation}} takes effect from {{end_date}}.',
      'Revised Remuneration: Consequent upon promotion, your revised monthly salary shall be {{salary_amount}}.',
      'Expanded Responsibilities: You shall assume the updated job description and reporting authority communicated by HR.',
    ],
    clausesUr: [
      'نیا عہدہ و گریڈ: عہدہ {{designation}} پر آپ کی ترقی مورخہ {{end_date}} سے نافذالعمل ہوگی۔',
      'نظرثانی شدہ تنخواہ: ترقی کے بعد آپ کی نئی ماہانہ تنخواہ {{salary_amount}} مقرر کی جاتی ہے۔',
      'نئی ذمہ داریاں: آپ نئے عہدے کے مطابق تفویض کردہ فرائض اور اختیارات سنبھالیں گے۔',
    ],
    closingEn: 'Congratulations on this well-deserved milestone. All other service terms remain intact.',
    closingUr: 'اس کامیابی پر دلی مبارکباد۔ آپ کی ملازمت کی دیگر تمام شرائط بدستور قائم رہیں گی۔',
    detailsPlaceholderEn: 'Specify previous designation, new grade/title, salary increment amount, and revised key duties.',
    detailsPlaceholderUr: 'سابقہ عہدہ، نیا عہدہ/گریڈ، تنخواہ میں اضافے کی رقم اور نئی ذمہ داریاں درج کریں۔',
  },
  {
    id: 'tpl-emp-transfer-letter',
    serialCode: 'EMP-B06',
    displayOrder: 18,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employer_letter',
    title: 'Transfer Letter (Branch / Department / City Posting)',
    title_ur: 'تبادلہ نامہ (Transfer Letter)',
    description:
      'Official transfer order relocating an employee to another branch, department, or city while safeguarding service continuity and seniority.',
    description_ur:
      'ملازم کا ایک شعبے، برانچ یا شہر سے دوسری جگہ تبادلہ کرنے کا باضابطہ حکم نامہ مع سروس تسلسل و رپورٹنگ ہدایات۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Service & HR Rules',
    subjectEn: 'Official Transfer & Posting Order',
    subjectUr: 'باضابطہ حکم نامہ تبادلہ و تعیناتی',
    openingEn:
      'In the interest of organizational operations, you are hereby transferred and posted to the new station/department specified below with effect from {{end_date}}.',
    openingUr:
      'ادارے کی انتظامی و کاروباری ضروریات کے پیشِ نظر آپ کا تبادلہ مورخہ {{end_date}} سے درج ذیل نئے شعبے/برانچ میں کیا جاتا ہے۔',
    clausesEn: [
      'Continuity of Service: Your seniority, designation ({{designation}}), and monthly salary ({{salary_amount}}) shall remain fully protected without break in service.',
      'Handover & Reporting: You are directed to complete charge handover at your current desk and report to the new station by {{end_date}}.',
      'Relocation / TA Allowance: Any admissible relocation or travel allowance shall be settled per HR policy.',
    ],
    clausesUr: [
      'سروس کا تسلسل: اس تبادلے سے آپ کی سینیارٹی، عہدہ ({{designation}}) اور تنخواہ ({{salary_amount}}) مکمل محفوظ رہیں گی۔',
      'چارج حوالگی و رپورٹنگ: آپ موجودہ دفتر کا چارج مکمل حوالے کر کے {{end_date}} تک نئے مقام پر جوائننگ رپورٹ جمع کروائیں۔',
      'سفری / منتقلی الاؤنس: اگر HR پالیسی کے تحت کوئی سفری یا منتقلی الاؤنس لاگو ہو تو وہ الگ سے ادا کیا جائے گا۔',
    ],
    closingEn: 'Kindly acknowledge receipt of this transfer order and ensure timely reporting.',
    closingUr: 'اس حکم نامے کی وصولی کی تصدیق کریں اور مقررہ تاریخ پر نئے دفتر میں حاضری یقینی بنائیں۔',
    detailsPlaceholderEn: 'Specify current branch/department, new branch/city address, new reporting officer, and relocation allowance.',
    detailsPlaceholderUr: 'موجودہ برانچ/شعبہ، نئے دفتر کا پتہ/شہر، نئے افسر کا نام اور منتقلی الاؤنس درج کریں۔',
  },
  {
    id: 'tpl-emp-experience-certificate',
    serialCode: 'EMP-B07',
    displayOrder: 19,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'certificate',
    title: 'Experience Certificate',
    title_ur: 'تجربہ سرٹیفکیٹ (Experience Certificate)',
    description:
      'Official employer-issued Experience Certificate verifying an employee tenure, designation, professional roles, and conduct for future employment or visa use.',
    description_ur:
      'ادارے کی جانب سے جاری کردہ باضابطہ تجربہ سرٹیفکیٹ جس میں ملازم کی مدتِ ملازمت، عہدہ، ذمہ داریاں اور کارکردگی کی تصدیق درج ہو۔',
    jurisdictionScope: 'Pakistani Employer Verification & HR Standards',
    subjectEn: 'To Whom It May Concern — Experience Certificate',
    subjectUr: 'تجربہ سرٹیفکیٹ (برائے متعلقہ ادارہ)',
    openingEn:
      'This is to certify that Mr./Ms. {{employee_name}}, S/o / D/o / W/o {{father_name}} (CNIC: {{cnic}}), served in {{organization_name}} as {{designation}} from {{appointment_date}} to {{end_date}}.',
    openingUr:
      'تصدیق کی جاتی ہے کہ جناب/محترمہ {{employee_name}} ولد/زوجہ {{father_name}} (شناختی کارڈ: {{cnic}}) نے {{organization_name}} میں بطور {{designation}} مورخہ {{appointment_date}} تا {{end_date}} خدمات سرانجام دیں۔',
    clausesEn: [
      'Job Performance: During the tenure of employment, the employee discharged all assigned professional duties competently and diligently.',
      'Conduct & Character: The employee maintained good professional conduct, punctuality, and cordial workplace relations.',
      'Purpose of Issuance: This certificate is issued at the employee request for career, verification, or official reference purposes.',
    ],
    clausesUr: [
      'پیشہ ورانہ کارکردگی: دورانِ ملازمت موصوف/موصوفہ نے تمام تفویض کردہ ذمہ داریاں نہایت محنت اور مہارت سے انجام دیں۔',
      'چال چلن و رویہ: ان کا دفتری رویہ، پابندیِ وقت اور اخلاقی کردار قابلِ ستائش رہا۔',
      'اجراء کا مقصد: یہ سرٹیفکیٹ ملازم کی درخواست پر آئندہ ملازمت یا سرکاری تصدیق کے لیے جاری کیا جا رہا ہے۔',
    ],
    closingEn: 'We wish {{employee_name}} every success in future professional endeavors.',
    closingUr: 'ہم {{employee_name}} کے روشن پیشہ ورانہ مستقبل کے لیے نیک تمناؤں کا اظہار کرتے ہیں۔',
    detailsPlaceholderEn: 'List key job responsibilities, projects handled, and HR verification phone/email.',
    detailsPlaceholderUr: 'اہم پیشہ ورانہ فرائض، مکمل کیے گئے پراجیکٹس اور تصدیقی رابطہ نمبر/ای میل درج کریں۔',
  },
  {
    id: 'tpl-emp-service-certificate',
    serialCode: 'EMP-B08',
    displayOrder: 20,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'certificate',
    title: 'Service Certificate (Statutory Record of Service)',
    title_ur: 'سروس سرٹیفکیٹ (Service Certificate)',
    description:
      'Formal Service Certificate recording exact service duration, employment status, last drawn designation, and reason/status of service under Pakistani labour practice.',
    description_ur:
      'پاکستانی لیبر قواعد کے مطابق باضابطہ سروس سرٹیفکیٹ جس میں کل مدتِ ملازمت، نوعیتِ سروس اور حتمی عہدے کا مستند اندراج ہو۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Standing Orders & Labour Laws',
    subjectEn: 'Official Service Certificate',
    subjectUr: 'باضابطہ سروس سرٹیفکیٹ',
    openingEn:
      'This is to certify that {{employee_name}} (CNIC: {{cnic}}) has been in the regular/contractual service of {{organization_name}} from {{appointment_date}} to {{end_date}}.',
    openingUr:
      'تصدیق کی جاتی ہے کہ {{employee_name}} (شناختی کارڈ: {{cnic}}) مورخہ {{appointment_date}} تا {{end_date}} {{organization_name}} کی ملازمت میں رہے/رہیں۔',
    clausesEn: [
      'Service Particulars: Employment category was {{employment_type}} with last held designation as {{designation}}.',
      'Last Drawn Salary: Last drawn gross monthly salary stood at {{salary_amount}}.',
      'Service Status: All service records have been verified from the HR register maintained by the Organization.',
    ],
    clausesUr: [
      'سروس کی تفصیل: ملازمت کی نوعیت {{employment_type}} اور آخری عہدہ {{designation}} تھا۔',
      'آخری تنخواہ: آخری موصولہ ماہانہ تنخواہ {{salary_amount}} تھی۔',
      'ریکارڈ کی تصدیق: تمام کوائف ادارے کے مستند HR سروس رجسٹر سے تصدیق شدہ ہیں۔',
    ],
    closingEn: 'Issued under the seal and signature of the authorized HR representative.',
    closingUr: 'یہ سروس سرٹیفکیٹ مجاز HR افسر کے دستخط اور ادارے کی مہر سے جاری کیا جاتا ہے۔',
    detailsPlaceholderEn: 'Specify service status (currently employed / resigned / retired), employee ID, and EOBI/PF note if any.',
    detailsPlaceholderUr: 'سروس کی حیثیت (برسرِ روزگار / مستعفی / ریٹائرڈ)، ایمپلائی آئی ڈی اور دیگر سروس ریکارڈ لکھیں۔',
  },
  {
    id: 'tpl-emp-salary-certificate',
    serialCode: 'EMP-B09',
    displayOrder: 21,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'certificate',
    title: 'Salary Certificate (For Bank / Loan / Embassy / Verification)',
    title_ur: 'تنخواہ سرٹیفکیٹ (Salary Certificate)',
    description:
      'Official Salary Certificate confirming current employment, designation, gross/net monthly pay, and allowances for banking, lease, tax, or visa requirements.',
    description_ur:
      'بینک اکاؤنٹ، قرض، ویزا یا سرکاری تصدیق کے لیے ادارے کی جانب سے جاری کردہ باضابطہ تنخواہ سرٹیفکیٹ۔',
    jurisdictionScope: 'Pakistani Corporate HR & Financial Verification Standards',
    subjectEn: 'Official Employment & Salary Certificate',
    subjectUr: 'باضابطہ تصدیقِ ملازمت و تنخواہ سرٹیفکیٹ',
    openingEn:
      'This is to certify that {{employee_name}} (CNIC: {{cnic}}) is a bona fide employee of {{organization_name}}, serving as {{designation}} since {{appointment_date}}.',
    openingUr:
      'تصدیق کی جاتی ہے کہ {{employee_name}} (شناختی کارڈ: {{cnic}}) مورخہ {{appointment_date}} سے {{organization_name}} میں بطور {{designation}} مستقل/باقاعدہ ملازم ہیں۔',
    clausesEn: [
      'Monthly Salary Package: The employee current monthly gross salary is {{salary_amount}}, disbursed via company payroll.',
      'Statutory Deductions: Income tax or other statutory deductions, where applicable, are deducted per prevailing law.',
      'Disclaimer of Financial Liability: This certificate is issued strictly at the employee request for verification and imposes no financial guarantee upon the Organization.',
    ],
    clausesUr: [
      'ماہانہ تنخواہ پیکج: ملازم کی موجودہ ماہانہ مجموعی تنخواہ {{salary_amount}} ہے جو ادارے کے پے رول سے ادا کی جاتی ہے۔',
      'قانونی کٹوتیاں: انکم ٹیکس یا دیگر قانونی کٹوتیاں مروجہ قوانین کے مطابق عمل میں لائی جاتی ہیں۔',
      'مالی ضمانت سے بریت: یہ سرٹیفکیٹ صرف تصدیقِ تنخواہ کے لیے جاری کیا جا رہا ہے اور اس سے ادارے پر کوئی مالی ضمانت عائد نہیں ہوتی۔',
    ],
    closingEn: 'For verification, the receiving institution may contact our HR Department.',
    closingUr: 'کسی بھی تصدیق کے لیے متعلقہ بینک یا ادارہ ہمارے HR شعبے سے رابطہ کر سکتا ہے۔',
    detailsPlaceholderEn: 'Specify Basic Pay, House Rent, Medical/Conveyance Allowances, Net Pay, and bank/embassy recipient.',
    detailsPlaceholderUr: 'بنیادی تنخواہ، الاؤنسز، خالص تنخواہ اور جس بینک/ادارے کے لیے درکار ہے اس کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-character-certificate',
    serialCode: 'EMP-B10',
    displayOrder: 22,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'certificate',
    title: 'Character Certificate (Employer-Issued)',
    title_ur: 'کریکٹر سرٹیفکیٹ / سندِ کردار (Character Certificate)',
    description:
      'Employer-issued Character Certificate attesting to an employee honesty, moral integrity, discipline, and clean disciplinary record during service.',
    description_ur:
      'ادارے کی جانب سے ملازم کی دیانتداری، حسنِ اخلاق، نظم و ضبط اور بے داغ سروس ریکارڈ کی تصدیق کا کریکٹر سرٹیفکیٹ۔',
    jurisdictionScope: 'Employer Record Attestation Standards of Pakistan',
    subjectEn: 'Employee Character & Good Conduct Certificate',
    subjectUr: 'سندِ کردار و حسنِ اخلاق (کریکٹر سرٹیفکیٹ)',
    openingEn:
      'This is to certify that {{employee_name}}, S/o / D/o / W/o {{father_name}} (CNIC: {{cnic}}), has been known to {{organization_name}} in the capacity of {{designation}} from {{appointment_date}} to {{end_date}}.',
    openingUr:
      'تصدیق کی جاتی ہے کہ {{employee_name}} ولد/زوجہ {{father_name}} (شناختی کارڈ: {{cnic}}) مورخہ {{appointment_date}} تا {{end_date}} {{organization_name}} میں بطور {{designation}} منسلک رہے/رہیں۔',
    clausesEn: [
      'Good Moral Character: Throughout the period of association, the employee bore an exemplary moral character and demonstrated honesty and reliability.',
      'Clean Disciplinary Record: No disciplinary complaint, financial irregularity, or misconduct was recorded against the employee during service.',
      'Issuance Note: This certificate reflects official workplace records and does not replace a Police Character Clearance Certificate where statutorily required.',
    ],
    clausesUr: [
      'عمدہ اخلاقی کردار: دورانِ ملازمت موصوف/موصوفہ نے اعلیٰ اخلاقی کردار، دیانتداری اور ذمہ داری کا مظاہرہ کیا۔',
      'بے داغ ریکارڈ: سروس کے دوران ان کے خلاف کوئی تادیبی شکایت یا مالی بے ضابطگی ریکارڈ پر نہیں آئی۔',
      'وضاحت: یہ سند ادارے کے ریکارڈ پر مبنی ہے اور جہاں قانوناً پولیس کریکٹر سرٹیفکیٹ درکار ہو اس کا متبادل نہیں۔',
    ],
    closingEn: 'We recommend {{employee_name}} with confidence and wish them well.',
    closingUr: 'ہم ان کے حسنِ کردار کی تائید کرتے ہیں اور ان کی کامیابی کے لیے دعاگو ہیں۔',
    detailsPlaceholderEn: 'Mention purpose (job/admission/licensing) and any special commendations.',
    detailsPlaceholderUr: 'اجراء کا مقصد (ملازمت/داخلہ/لائسنس) اور کوئی خصوصی تعریفی کلمات درج کریں۔',
  },
  {
    id: 'tpl-emp-verification-letter',
    serialCode: 'EMP-B11',
    displayOrder: 23,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'certificate',
    title: 'Employee Verification Letter (Employment Confirmation for Third Parties)',
    title_ur: 'ملازم تصدیقی خط (Employee Verification Letter)',
    description:
      'Official employment verification letter confirming active or past employment status, employee ID, department, and tenure for banks, embassies, landlords, or background checks.',
    description_ur:
      'بینکوں، سفارت خانوں، تعلیمی اداروں یا بیک گراؤنڈ چیک کے لیے ملازم کی ملازمت اور عہدے کی باضابطہ تصدیق کا خط۔',
    jurisdictionScope: 'Corporate HR Verification Standards of Pakistan',
    subjectEn: 'Official Employment Verification Letter',
    subjectUr: 'ملازمت کا باضابطہ تصدیقی خط',
    openingEn:
      'This letter serves as official confirmation from {{organization_name}} verifying the employment record of {{employee_name}} (CNIC: {{cnic}}).',
    openingUr:
      'یہ خط {{organization_name}} کی جانب سے {{employee_name}} (شناختی کارڈ: {{cnic}}) کے ملازمتی ریکارڈ کی باضابطہ تصدیق کے لیے جاری کیا جاتا ہے۔',
    clausesEn: [
      'Verified Position & Status: Employed as {{designation}} under {{employment_type}} status since {{appointment_date}}.',
      'Compensation Verification: Current/last verified monthly salary is {{salary_amount}}.',
      'Direct Verification Contact: Any authorized institution may verify authenticity directly through our HR office.',
    ],
    clausesUr: [
      'مصدقہ عہدہ و حیثیت: موصوف/موصوفہ مورخہ {{appointment_date}} سے بطور {{designation}} ({{employment_type}}) خدمات انجام دے رہے/رہے ہیں۔',
      'تنخواہ کی تصدیق: مصدقہ ماہانہ تنخواہ {{salary_amount}} ہے۔',
      'براہِ راست تصدیق: متعلقہ ادارہ اس خط کی صداقت کی تصدیق ہمارے HR دفتر سے کر سکتا ہے۔',
    ],
    closingEn: 'Issued in good faith upon request of the employee.',
    closingUr: 'یہ تصدیقی خط ملازم کی درخواست پر نیک نیتی سے جاری کیا گیا ہے۔',
    detailsPlaceholderEn: 'Specify recipient (Embassy/Bank/New Employer), current active/ex-employee status, and HR verification email/phone.',
    detailsPlaceholderUr: 'مخاطب ادارہ (سفارت خانہ/بینک/نیا آجر)، موجودہ حیثیت اور HR تصدیقی فون/ای میل درج کریں۔',
  },
  {
    id: 'tpl-emp-relieving-letter',
    serialCode: 'EMP-B12',
    displayOrder: 24,
    group: 'B',
    categoryIds: ['emp-appointment'],
    profile: 'emp_appointment',
    docFormat: 'employer_letter',
    title: 'Relieving Letter (Formal Release from Duties)',
    title_ur: 'ریلیونگ لیٹر / فرائض سے سبکدوشی کا خط (Relieving Letter)',
    description:
      'Official Relieving Letter confirming formal release of an outgoing employee from all duties after resignation acceptance, handover, and clearance.',
    description_ur:
      'استعفیٰ منظوری، چارج حوالگی اور کلیئرنس کے بعد ملازم کو دفتری فرائض سے باضابطہ سبکدوش کرنے کا ریلیونگ لیٹر۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR & Employment Standards',
    subjectEn: 'Official Relieving Letter',
    subjectUr: 'فرائض سے سبکدوشی کا خط (ریلیونگ لیٹر)',
    openingEn:
      'Pursuant to acceptance of your resignation and completion of handover formalities, you are hereby formally relieved from your duties as {{designation}} in {{organization_name}} at the close of business on {{end_date}}.',
    openingUr:
      'آپ کے استعفیٰ کی منظوری اور چارج کی مکمل حوالگی کے بعد آپ کو مورخہ {{end_date}} کے اختتامِ کار پر {{organization_name}} میں عہدہ {{designation}} کے فرائض سے باضابطہ سبکدوش کیا جاتا ہے۔',
    clausesEn: [
      'Service Period: Your verified service tenure ran from {{appointment_date}} through {{end_date}}.',
      'Handover & Clearance: All company assets, files, and departmental clearances have been completed as recorded.',
      'Post-Employment Obligations: Confidentiality and non-disclosure duties regarding company records continue post-relieving.',
    ],
    clausesUr: [
      'مدتِ ملازمت: آپ کی مصدقہ سروس مورخہ {{appointment_date}} سے {{end_date}} تک رہی۔',
      'چارج حوالگی و کلیئرنس: ادارے کے تمام آلات، ریکارڈ اور متعلقہ شعبوں کی کلیئرنس مکمل ہو چکی ہے۔',
      'بعد از ملازمت ذمہ داری: ادارے کے خفیہ ڈیٹا کی رازداری کی پابندی سبکدوشی کے بعد بھی برقرار رہے گی۔',
    ],
    closingEn: 'We appreciate your services during your stay with us and wish you success ahead.',
    closingUr: 'ہم آپ کی خدمات کو سراہتے ہیں اور آپ کے مستقبل کے لیے نیک خواہشات کا اظہار کرتے ہیں۔',
    detailsPlaceholderEn: 'Specify resignation date, last working day, clearance reference, and final dues settlement note.',
    detailsPlaceholderUr: 'استعفیٰ کی تاریخ، آخری یومِ کار، کلیئرنس حوالہ اور حتمی واجبات کا نوٹ درج کریں۔',
  },

  // =========================================================================
  // SECTION 3 (GROUP C): RESIGNATION & TERMINATION (11 Documents)
  // =========================================================================
  {
    id: 'tpl-emp-resignation-letter',
    serialCode: 'EMP-C01',
    displayOrder: 25,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employee_letter',
    title: 'Resignation Letter',
    title_ur: 'استعفیٰ نامہ (Resignation Letter)',
    description:
      'Formal employee resignation letter specifying notice period, last working day, charge handover commitment, and request for final settlement & experience/relieving letters.',
    description_ur:
      'ملازم کی جانب سے باضابطہ استعفیٰ نامہ مع نوٹس کی مدت، آخری یومِ کار، چارج حوالگی اور حتمی واجبات و تجربہ سرٹیفکیٹ کی درخواست۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws & Employment Contract',
    subjectEn: 'Formal Resignation from the Position of {{designation}}',
    subjectUr: 'عہدہ {{designation}} سے باضابطہ استعفیٰ',
    openingEn:
      'Please accept this letter as formal notice of my resignation from the post of {{designation}} at {{organization_name}}, effective from {{end_date}}.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ میں ذاتی/پیشہ ورانہ وجوہات کی بنا پر {{organization_name}} میں اپنے عہدہ {{designation}} سے مستعفی ہو رہا/رہی ہوں جو مورخہ {{end_date}} سے مؤثر ہوگا۔',
    clausesEn: [
      'Notice Period: In accordance with my employment contract, I am serving the prescribed notice period of {{notice_period}}.',
      'Smooth Handover: I assure full cooperation in handing over all pending tasks, files, and company assets prior to my last working day.',
      'Settlement & Certificates: Kindly process my final dues ({{dues_amount}}) and issue my Relieving & Experience Certificates upon clearance.',
    ],
    clausesUr: [
      'نوٹس کی مدت: معاہدہ ملازمت کے مطابق میں {{notice_period}} کا مقررہ نوٹس پورا کرنے کے لیے تیار ہوں۔',
      'چارج کی حوالگی: میں اپنے آخری یومِ کار سے قبل تمام زیرِ التواء کام، فائلیں اور ادارے کا سامان بحسن و خوبی حوالے کروں گا۔',
      'واجبات و سرٹیفکیٹس: استدعا ہے کہ کلیئرنس پر میرے حتمی واجبات ({{dues_amount}})، ریلیونگ لیٹر اور تجربہ سرٹیفکیٹ جاری فرمائے جائیں۔',
    ],
    closingEn: 'I thank Management for the opportunities provided during my tenure and request acceptance of my resignation.',
    closingUr: 'دورانِ ملازمت تعاون پر انتظامیہ کا شکر گزار ہوں۔ برائے مہربانی میرا استعفیٰ منظور فرمایا جائے۔',
    detailsPlaceholderEn: 'Specify reason for resignation, handover plan, and requested last working day.',
    detailsPlaceholderUr: 'استعفیٰ کی وجہ، چارج حوالگی کی تفصیل اور مطلوبہ آخری یومِ کار درج کریں۔',
  },
  {
    id: 'tpl-emp-resignation-acceptance',
    serialCode: 'EMP-C02',
    displayOrder: 26,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employer_letter',
    title: 'Resignation Acceptance Letter',
    title_ur: 'استعفیٰ منظوری کا خط (Resignation Acceptance Letter)',
    description:
      'Official employer response formally accepting an employee resignation, confirming last working day, notice period/waiver, clearance checklist, and settlement schedule.',
    description_ur:
      'ادارے کی جانب سے ملازم کے استعفیٰ کی باضابطہ منظوری کا خط مع آخری یومِ کار، کلیئرنس ہدایات اور حتمی واجبات کا شیڈول۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR & Employment Standards',
    subjectEn: 'Acceptance of Resignation',
    subjectUr: 'استعفیٰ کی باضابطہ منظوری',
    openingEn:
      'With reference to your resignation letter, Management hereby formally accepts your resignation from the position of {{designation}} with your last working day fixed as {{end_date}}.',
    openingUr:
      'آپ کے استعفیٰ نامہ کے حوالے سے مطلع کیا جاتا ہے کہ انتظامیہ نے عہدہ {{designation}} سے آپ کا استعفیٰ منظور کر لیا ہے اور آپ کا آخری یومِ کار {{end_date}} مقرر کیا جاتا ہے۔',
    clausesEn: [
      'Notice Period Status: Your notice period of {{notice_period}} stands acknowledged/adjusted as specified below.',
      'Clearance Formalities: Please complete departmental handover, return all IT/office assets, and submit the signed Clearance Form before departure.',
      'Final Settlement: Your full and final dues ({{dues_amount}}) along with Relieving/Experience Letters shall be processed upon completion of clearance.',
    ],
    clausesUr: [
      'نوٹس کی حیثیت: آپ کے {{notice_period}} نوٹس کی مدت کا اندراج/ایڈجسٹمنٹ ذیل کے مطابق منظور کی جاتی ہے۔',
      'کلیئرنس کی تکمیل: روانگی سے قبل تمام دفتری آلات، فائلیں اور کلیئرنس فارم مکمل کر کے HR میں جمع کروائیں۔',
      'حتمی تصفیہ: کلیئرنس کی تکمیل پر آپ کے تمام واجبات ({{dues_amount}})، ریلیونگ اور تجربہ سرٹیفکیٹ جاری کر دیے جائیں گے۔',
    ],
    closingEn: 'We thank you for your contribution to {{organization_name}} and wish you well.',
    closingUr: '{{organization_name}} میں آپ کی خدمات پر شکریہ ادا کرتے ہوئے آپ کے لیے نیک تمناؤں کا اظہار کرتے ہیں۔',
    detailsPlaceholderEn: 'Specify resignation letter date, handover recipient name, notice waiver (if any), and settlement timeline.',
    detailsPlaceholderUr: 'استعفیٰ کی تاریخ، چارج وصول کنندہ افسر کا نام، نوٹس معافی (اگر ہو) اور ادائیگی کا شیڈول لکھیں۔',
  },
  {
    id: 'tpl-emp-termination-letter',
    serialCode: 'EMP-C03',
    displayOrder: 27,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employer_letter',
    title: 'Termination Letter',
    title_ur: 'برطرفی نامہ / خطِ اختتامِ ملازمت (Termination Letter)',
    description:
      'Formal termination order recording lawful grounds, compliance with contractual notice or pay in lieu, due process/inquiry reference, and settlement of statutory dues.',
    description_ur:
      'ملازمت کے اختتام / برطرفی کا باضابطہ خط جس میں قانونی وجوہات، نوٹس یا عوضِ نوٹس تنخواہ اور واجب الادا بقایا جات کی تفصیل درج ہو۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Industrial & Commercial Employment Laws',
    subjectEn: 'Order of Termination of Employment',
    subjectUr: 'حکم نامہ اختتامِ ملازمت / برطرفی',
    openingEn:
      'Management regrets to inform you that your employment as {{designation}} with {{organization_name}} is hereby terminated with effect from {{end_date}} for the explicit reasons recorded below.',
    openingUr:
      'افسوس کے ساتھ مطلع کیا جاتا ہے کہ درج ذیل واضح وجوہات اور ریکارڈ کی بنیاد پر {{organization_name}} میں عہدہ {{designation}} پر آپ کی ملازمت مورخہ {{end_date}} سے ختم کی جاتی ہے۔',
    clausesEn: [
      'Explicit Grounds & Due Process: Termination is effected pursuant to contractual terms / inquiry findings recorded in detail below, in compliance with applicable provincial/federal labour law.',
      'Notice / Pay in Lieu: Notice of {{notice_period}} (or wages in lieu thereof, where applicable) shall be adjusted in accordance with law.',
      'Full & Final Settlement: Earned wages and admissible statutory dues ({{dues_amount}}) shall be settled upon return of company property and clearance.',
      'Confidentiality: Post-termination confidentiality and non-disparagement obligations remain binding.',
    ],
    clausesUr: [
      'واضح وجوہات و قانونی تقاضے: یہ فیصلہ معاہدہ ملازمت / تادیبی کارروائی اور قابلِ اطلاق صوبائی/وفاقی لیبر قانون کے تحت ذیل میں درج وجوہات پر کیا گیا ہے۔',
      'نوٹس / عوضِ نوٹس تنخواہ: {{notice_period}} کا نوٹس یا قانون کے مطابق اس کے عوض تنخواہ حتمی حساب میں شامل کی جائے گی۔',
      'حتمی واجبات: تمام کمائی گئی تنخواہ اور قانونی واجبات ({{dues_amount}}) دفتری سامان کی واپسی اور کلیئرنس پر ادا کیے جائیں گے۔',
      'رازداری: ملازمت ختم ہونے کے بعد بھی ادارے کی رازداری کی ذمہ داری بدستور برقرار رہے گی۔',
    ],
    closingEn: 'Please hand over all company property and contact HR for final settlement and Service Certificate.',
    closingUr: 'برائے مہربانی ادارے کا تمام سامان حوالے کریں اور حتمی واجبات و سروس سرٹیفکیٹ کے لیے HR سے رابطہ کریں۔',
    detailsPlaceholderEn: 'State explicit lawful grounds (retrenchment/poor performance/inquiry finding), prior warning/show cause references, and asset handover list.',
    detailsPlaceholderUr: 'واضح قانونی وجوہات، سابقہ وارننگ یا شوکاز/انکوائری حوالہ جات اور واپسی سامان کی فہرست درج کریں۔',
  },
  {
    id: 'tpl-emp-termination-notice',
    serialCode: 'EMP-C04',
    displayOrder: 28,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employer_letter',
    title: 'Notice of Termination (Advance Written Notice)',
    title_ur: 'پیشگی نوٹس اختتامِ ملازمت (Notice of Termination)',
    description:
      'Advance contractual/statutory termination notice notifying an employee of impending separation after the prescribed notice period with full handover instructions.',
    description_ur:
      'معاہدے اور لیبر قانون کے مطابق مقررہ نوٹس کی مدت کے ساتھ ملازمت ختم کرنے کا پیشگی تحریری نوٹس۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws',
    subjectEn: 'Advance Notice of Termination of Employment',
    subjectUr: 'پیشگی تحریری نوٹس برائے اختتامِ ملازمت',
    openingEn:
      'Please take notice that in accordance with the terms of your employment and applicable labour law, {{organization_name}} hereby serves you {{notice_period}} advance notice of termination of your service as {{designation}}.',
    openingUr:
      'آپ کو مطلع کیا جاتا ہے کہ معاہدہ ملازمت اور قابلِ اطلاق لیبر قوانین کے تحت {{organization_name}} آپ کو عہدہ {{designation}} سے ملازمت کے اختتام کا {{notice_period}} کا پیشگی تحریری نوٹس جاری کرتا ہے۔',
    clausesEn: [
      'Effective Termination Date: Upon expiry of the notice period, your employment shall stand terminated at the close of business on {{end_date}}.',
      'Duties & Pay During Notice: You shall continue to receive regular salary ({{salary_amount}}) during the notice period while completing handover duties.',
      'Final Settlement: All earned wages and statutory dues ({{dues_amount}}) will be paid upon completion of clearance.',
    ],
    clausesUr: [
      'مؤثر تاریخِ اختتام: نوٹس کی مدت مکمل ہونے پر آپ کی ملازمت مورخہ {{end_date}} کو اختتام پذیر ہوگی۔',
      'دورانِ نوٹس تنخواہ و فرائض: نوٹس کی مدت کے دوران آپ کو معمول کی تنخواہ ({{salary_amount}}) ادا کی جائے گی اور چارج حوالگی مکمل کی جائے گی۔',
      'حتمی تصفیہ: کلیئرنس کی تکمیل پر تمام واجب الادا تنخواہ و قانونی بقایا جات ({{dues_amount}}) ادا کر دیے جائیں گے۔',
    ],
    closingEn: 'Kindly sign and return the acknowledgment copy of this notice.',
    closingUr: 'اس نوٹس کی وصولی کی تصدیق کے لیے دوسری کاپی پر دستخط کر کے واپس جمع کروائیں۔',
    detailsPlaceholderEn: 'Specify explicit business/contractual reason (restructuring/project closure/retrenchment) and handover officer.',
    detailsPlaceholderUr: 'انتظامی/معاہداتی وجہ (پراجیکٹ اختتام/تنظیمِ نو وغیرہ) اور چارج وصول کنندہ افسر کا نام درج کریں۔',
  },
  {
    id: 'tpl-emp-show-cause-notice',
    serialCode: 'EMP-C05',
    displayOrder: 29,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employer_letter',
    title: 'Show Cause Notice (Workplace Misconduct / Absence / Negligence)',
    title_ur: 'شوکاز نوٹس / اظہارِ وجوہ کا نوٹس (Show Cause Notice)',
    description:
      'Formal disciplinary Show Cause Notice stating specific allegations, dates, and policy violations, granting the employee fair opportunity to submit a written explanation.',
    description_ur:
      'تادیبی کارروائی کے اصولوں کے تحت باضابطہ شوکاز نوٹس جس میں واضح الزامات، تاریخیں اور ملازم کو تحریری صفائی کا مناسب موقع دیا جائے۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Standing Orders & Principles of Natural Justice',
    subjectEn: 'Show Cause Notice — Explanation Called',
    subjectUr: 'شوکاز نوٹس (اظہارِ وجوہ کی طلبی)',
    openingEn:
      'It has been reported to Management that you have committed alleged act(s) of misconduct / negligence / unauthorized absence detailed below, constituting a violation of company service rules.',
    openingUr:
      'انتظامیہ کے علم میں آیا ہے کہ آپ کی جانب سے ذیل میں درج مبینہ غفلت / غیر حاضری / خلاف ورزیِ ضابطہ سرزد ہوئی ہے جو ادارے کے سروس قواعد کے منافی ہے۔',
    clausesEn: [
      'Statement of Allegations: Specific incidents, dates, and records relied upon are set out in detail below.',
      'Opportunity to Explain: You are hereby called upon to submit your written explanation within {{notice_period}} (e.g. 3 to 7 days) showing cause as to why disciplinary action should not be initiated against you.',
      'Right of Fair Inquiry: Where allegations are contested, an impartial inquiry shall be conducted in accordance with applicable labour law and natural justice.',
      'Consequence of Non-Reply: Failure to respond within the stipulated time shall be construed as having no defense to offer.',
    ],
    clausesUr: [
      'الزامات کی تفصیل: متعلقہ واقعات، تاریخیں اور ریکارڈ کی تفصیل ذیل میں واضح درج کی گئی ہے۔',
      'صفائی کا موقع: آپ کو ہدایت کی جاتی ہے کہ {{notice_period}} (مثلاً 3 تا 7 یوم) کے اندر تحریری جواب جمع کروائیں کہ آپ کے خلاف تادیبی کارروائی کیوں نہ کی جائے۔',
      'شفاف انکوائری کا حق: جواب تسلی بخش نہ ہونے یا اختلاف کی صورت میں قانون کے مطابق غیر جانبدار انکوائری عمل میں لائی جائے گی۔',
      'عدمِ جواب کا اثر: مقررہ مدت میں جواب نہ دینے کی صورت میں یہ سمجھا جائے گا کہ آپ کے پاس کوئی صفائی نہیں ہے۔',
    ],
    closingEn: 'Submit your written reply directly to the undersigned within the stated timeframe.',
    closingUr: 'اپنا تحریری جواب مقررہ مدت کے اندر براہِ راست زیرِ دستخطی افسر کو جمع کروائیں۔',
    detailsPlaceholderEn: 'List exact dates, specific misconduct/absence facts, policy clauses, and exact reply deadline.',
    detailsPlaceholderUr: 'الزام کی درست تاریخیں، واقعات کی تفصیل، متعلقہ پالیسی اور جواب جمع کرانے کی آخری تاریخ درج کریں۔',
  },
  {
    id: 'tpl-emp-show-cause-reply',
    serialCode: 'EMP-C06',
    displayOrder: 30,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employee_letter',
    title: 'Reply to Show Cause Notice',
    title_ur: 'جوابِ شوکاز نوٹس (Reply to Show Cause Notice)',
    description:
      'Structured employee written defense replying point-by-point to a workplace Show Cause Notice with documentary evidence and request for personal hearing/withdrawal.',
    description_ur:
      'ملازم کی جانب سے شوکاز نوٹس کا مدلل تحریری جواب مع حقائق، ثبوت اور ذاتی شنوائی یا نوٹس واپس لینے کی استدعا۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws & Natural Justice',
    subjectEn: 'Written Reply to Show Cause Notice No. {{reference_number}}',
    subjectUr: 'تحریری جواب بابت شوکاز نوٹس نمبر {{reference_number}}',
    openingEn:
      'With due respect, I hereby submit my written reply within the prescribed period in response to Show Cause Notice No. {{reference_number}} dated {{end_date}}.',
    openingUr:
      'مؤدبانہ گزارش ہے کہ میں شوکاز نوٹس نمبر {{reference_number}} مورخہ {{end_date}} کا تحریری جواب مقررہ مدت کے اندر جناب کے روبرو پیش کر رہا/رہی ہوں۔',
    clausesEn: [
      'Respectful Clarification: I have served {{organization_name}} faithfully since {{appointment_date}} with dedication and respect for company discipline.',
      'Point-by-Point Explanation: The true facts and circumstances refuting/clarifying the allegations are detailed below along with supporting proof.',
      'Request for Personal Hearing: Should Management require further clarification, I respectfully request an opportunity of personal hearing and fair inquiry.',
    ],
    clausesUr: [
      'سروس ریکارڈ: میں مورخہ {{appointment_date}} سے {{organization_name}} میں دیانتداری اور نظم و ضبط کے ساتھ فرائض انجام دے رہا/رہی ہوں۔',
      'نکتہ وار وضاحت: نوٹس میں درج الزامات کے اصل حقائق اور تائیدی شواہد ذیل میں مفصل بیان کیے گئے ہیں۔',
      'ذاتی شنوائی کی استدعا: مزید وضاحت درکار ہونے کی صورت میں مجھے ذاتی شنوائی اور شفاف انکوائری کا موقع فراہم کیا جائے۔',
    ],
    closingEn: 'It is respectfully requested that the Show Cause Notice be kindly withdrawn/filed and no adverse action be taken.',
    closingUr: 'استدعا ہے کہ میرے جواب پر ہمدردانہ غور فرماتے ہوئے شوکاز نوٹس واپس لیا جائے اور کوئی تادیبی کارروائی نہ کی جائے۔',
    detailsPlaceholderEn: 'Address each allegation point-by-point, attach medical/email/attendance proofs, and state apology or defense clearly.',
    detailsPlaceholderUr: 'ہر الزام کا نکتہ وار جواب، میڈیکل/ای میل/حاضری ثبوت اور اپنا مؤقف واضح طور پر درج کریں۔',
  },
  {
    id: 'tpl-emp-warning-letter',
    serialCode: 'EMP-C07',
    displayOrder: 31,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employer_letter',
    title: 'Warning Letter (First / Second / Final Warning)',
    title_ur: 'وارننگ لیٹر / تنبیہی خط (Warning Letter)',
    description:
      'Official HR warning letter documenting attendance, performance, or conduct lapses, improvement expectations, and record placement in the personnel file.',
    description_ur:
      'غیر حاضری، تاخیر، کارکردگی یا ضابطہ کی خلاف ورزی پر ملازم کو جاری کیا جانے والا باضابطہ تنبیہی خط (وارننگ لیٹر)۔',
    jurisdictionScope: 'Provincial / Federal (ICT) HR Discipline & Labour Standards',
    subjectEn: 'Official Warning Letter — Improvement Required',
    subjectUr: 'باضابطہ تنبیہی خط (وارننگ لیٹر)',
    openingEn:
      'This official Warning Letter is issued to bring to your serious notice the breach of discipline / performance deficiency documented below.',
    openingUr:
      'آپ کو اس باضابطہ تنبیہی خط کے ذریعے ذیل میں درج غفلت / خلاف ورزیِ ضابطہ پر سنجیدگی سے متنبہ کیا جاتا ہے۔',
    clausesEn: [
      'Observed Lapse: Despite verbal counseling/instructions, the conduct/performance deficiency detailed below has been noted.',
      'Corrective Action Expected: You are advised to show immediate and sustained improvement within {{notice_period}}.',
      'Personnel Record: A copy of this warning is placed in your HR file; repetition may lead to stricter disciplinary proceedings under service rules.',
    ],
    clausesUr: [
      'مشاہدہ کردہ کوتاہی: زبانی تنبیہ کے باوجود ذیل میں درج کوتاہی/خلاف ورزی کا اعادہ ریکارڈ کیا گیا ہے۔',
      'اصلاح کی ہدایت: آپ کو ہدایت کی جاتی ہے کہ {{notice_period}} کے اندر اپنی کارکردگی اور رویے میں واضح اور مستقل بہتری لائیں۔',
      'سروس فائل میں اندراج: اس خط کی کاپی آپ کی HR فائل میں محفوظ کی جا رہی ہے؛ آئندہ خلاف ورزی پر سخت تادیبی کارروائی ہو سکے گی۔',
    ],
    closingEn: 'We trust you will treat this warning constructively and maintain professional standards.',
    closingUr: 'امید ہے کہ آپ اس تنبیہ کو مثبت انداز میں لیتے ہوئے آئندہ پیشہ ورانہ معیار برقرار رکھیں گے۔',
    detailsPlaceholderEn: 'Specify warning level (First/Second/Final), exact incident dates, and measurable improvement goals.',
    detailsPlaceholderUr: 'وارننگ کی سطح (پہلی/دوسری/آخری)، واقعے کی تاریخیں اور مطلوبہ اصلاحی اہداف درج کریں۔',
  },
  {
    id: 'tpl-emp-suspension-letter',
    serialCode: 'EMP-C08',
    displayOrder: 32,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'employer_letter',
    title: 'Suspension Letter (Pending Disciplinary Inquiry)',
    title_ur: 'معطلی کا خط (Suspension Letter — زیرِ انکوائری)',
    description:
      'Formal temporary suspension letter pending domestic inquiry, clearly respecting statutory suspension limits and subsistence allowance rules under Pakistani labour law.',
    description_ur:
      'تادیبی انکوائری کے دوران ملازم کی عارضی معطلی کا خط مع قانونی مدت اور گزارہ الاؤنس (Subsistence Allowance) کے قواعد کی پابندی۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Standing Orders & Labour Laws',
    subjectEn: 'Order of Temporary Suspension Pending Inquiry',
    subjectUr: 'حکم نامہ عارضی معطلی (تا تکمیلِ انکوائری)',
    openingEn:
      'Pending completion of formal disciplinary inquiry into the allegations communicated via Show Cause Notice, you are hereby placed under temporary suspension effective {{end_date}}.',
    openingUr:
      'شوکاز نوٹس میں عائد کردہ الزامات کی باضابطہ انکوائری کی تکمیل تک آپ کو مورخہ {{end_date}} سے عارضی طور پر معطل کیا جاتا ہے۔',
    clausesEn: [
      'Duration & Statutory Limits: Temporary suspension shall strictly adhere to the period permitted under applicable provincial/federal Standing Orders / labour law.',
      'Subsistence Allowance: During lawful suspension pending inquiry, subsistence allowance shall be paid strictly as prescribed by applicable labour law.',
      'Inquiry Attendance: You shall remain available to attend inquiry proceedings whenever summoned, and shall not enter office premises without permission.',
    ],
    clausesUr: [
      'معطلی کی قانونی حد: یہ عارضی معطلی قابلِ اطلاق صوبائی/وفاقی لیبر قوانین میں مقرر کردہ مدت کی حدود کے تابع ہوگی۔',
      'گزارہ الاؤنس: زیرِ انکوائری معطلی کے دوران قابلِ اطلاق لیبر قانون کے مطابق مقررہ گزارہ الاؤنس (Subsistence Allowance) ادا کیا جائے گا۔',
      'انکوائری میں حاضری: آپ انکوائری کمیٹی کے طلب کرنے پر حاضر ہونے کے پابند ہوں گے اور بغیر اجازت دفتری امور میں مداخلت نہیں کریں گے۔',
    ],
    closingEn: 'This suspension is an interim administrative measure pending inquiry outcome and does not pre-judge final findings.',
    closingUr: 'یہ معطلی انکوائری کے حتمی فیصلے تک ایک عبوری اقدام ہے اور اس سے انکوائری کی شفافیت متاثر نہیں ہوگی۔',
    detailsPlaceholderEn: 'Specify inquiry officer/committee name, inquiry hearing date, suspension duration, and subsistence allowance note.',
    detailsPlaceholderUr: 'انکوائری آفیسر/کمیٹی کا نام، سماعت کی تاریخ، معطلی کا دورانیہ اور گزارہ الاؤنس کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-final-settlement-agreement',
    serialCode: 'EMP-C09',
    displayOrder: 33,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'contract',
    title: 'Final Settlement Agreement (Full & Final Dues)',
    title_ur: 'حتمی تصفیہ معاہدہ واجبات (Final Settlement Agreement)',
    description:
      'Bilateral Full & Final Settlement Agreement itemizing earned salary, leave encashment, gratuity/provident fund (if applicable), deductions, and mutual discharge.',
    description_ur:
      'ملازمت کے اختتام پر تنخواہ، رخصت کی رقم، گریجویٹی/پراویڈنٹ فنڈ (اگر لاگو ہو) اور کٹوتیوں کے مکمل حساب کتاب کا دوطرفہ حتمی تصفیہ معاہدہ۔',
    jurisdictionScope: 'Provincial / Federal (ICT) Labour Laws & Contract Act, 1872',
    subjectEn: 'Full and Final Settlement Agreement',
    subjectUr: 'حتمی تصفیہ معاہدہ ملازمت و واجبات',
    openingEn:
      'Whereas the employment of {{employee_name}} with {{organization_name}} concluded on {{end_date}}, and both parties desire to record complete and amicable settlement of all dues.',
    openingUr:
      'چونکہ {{employee_name}} کی {{organization_name}} میں ملازمت مورخہ {{end_date}} کو اختتام پذیر ہوئی ہے اور فریقین تمام مالی واجبات کا مکمل و باہمی تصفیہ تحریر کرنا چاہتے ہیں۔',
    clausesEn: [
      'Net Settlement Amount: After accounting for earned salary, leave encashment, admissible gratuity/benefits, and verified recoveries/advances, the net payable sum is {{dues_amount}}.',
      'Mode of Disbursement: The net settlement sum shall be paid via crossed cheque / bank transfer / cash receipt as recorded below.',
      'Full & Final Discharge: Upon actual realization of {{dues_amount}}, the Employee acknowledges receipt of all lawful dues and both parties release each other from further financial claims.',
      'Service Documents: The Organization shall hand over the Experience/Service Certificate and Relieving Letter simultaneously.',
    ],
    clausesUr: [
      'خالص تصفیہ رقم: کمائی گئی تنخواہ، بقایا رخصت، واجب الادا گریجویٹی/مراعات اور مصدقہ کٹوتیوں/ایڈوانس کے بعد خالص قابلِ ادائیگی رقم {{dues_amount}} طے پائی ہے۔',
      'ادائیگی کا طریقہ: مذکورہ رقم بذریعہ کراس چیک / بینک ٹرانسفر / رسید درج ذیل تفصیل کے مطابق ادا کی جا رہی ہے۔',
      'مکمل برات و تصفیہ: رقم {{dues_amount}} کی اصل وصولی کے بعد ملازم اپنے تمام قانونی واجبات کی مکمل وصولی کا اقرار کرتا ہے۔',
      'سروس اسناد کی حوالگی: ادارہ بیک وقت سروس/تجربہ سرٹیفکیٹ اور ریلیونگ لیٹر ملازم کے حوالے کرے گا۔',
    ],
    closingEn: 'Signed freely by both parties in full and final settlement of employment accounts.',
    closingUr: 'فریقین نے مکمل حساب کتاب سمجھ کر آزاد مرضی سے اس حتمی تصفیہ معاہدے پر دستخط کر دیے۔',
    detailsPlaceholderEn: 'Itemize earned salary days, leave encashment, gratuity/PF, loan/advance deduction, and cheque/IBFT number.',
    detailsPlaceholderUr: 'بقایا تنخواہ، رخصت کی رقم، گریجویٹی/فنڈ، کٹوتیاں اور چیک یا بینک ٹرانسفر نمبر درج کریں۔',
  },
  {
    id: 'tpl-emp-clearance-certificate',
    serialCode: 'EMP-C10',
    displayOrder: 34,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'certificate',
    title: 'Clearance Certificate (Exit Clearance)',
    title_ur: 'کلیئرنس سرٹیفکیٹ (Clearance Certificate)',
    description:
      'Official Exit Clearance Certificate confirming handover of office assets, IT equipment, ID cards, keys, records, and departmental sign-offs.',
    description_ur:
      'ملازمت چھوڑنے پر دفتری آلات، لیپ ٹاپ، شناختی کارڈ، چابیوں، ریکارڈ اور تمام شعبوں کی کلیئرنس کی تصدیق کا سرٹیفکیٹ۔',
    jurisdictionScope: 'Corporate HR Exit & Audit Standards of Pakistan',
    subjectEn: 'Employee Exit Clearance Certificate',
    subjectUr: 'ملازم ایگزٹ کلیئرنس سرٹیفکیٹ',
    openingEn:
      'This is to certify that {{employee_name}} (CNIC: {{cnic}}), formerly serving as {{designation}} until {{end_date}}, has completed all exit clearance requirements of {{organization_name}}.',
    openingUr:
      'تصدیق کی جاتی ہے کہ {{employee_name}} (شناختی کارڈ: {{cnic}})، سابقہ عہدہ {{designation}} تا {{end_date}}، نے {{organization_name}} کے تمام شعبہ جات سے کلیئرنس مکمل کر لی ہے۔',
    clausesEn: [
      'Asset & Record Handover: All company equipment, ID badge, laptop/SIM, office keys, and official files have been returned in satisfactory order.',
      'Departmental Sign-Off: Admin, IT, Finance/Accounts, and Line Manager have verified zero pending operational liabilities.',
      'Authorization for Settlement: HR and Accounts are cleared to release final settlement dues ({{dues_amount}}) and service letters.',
    ],
    clausesUr: [
      'سامان و ریکارڈ کی واپسی: ادارے کا تمام سامان، آفس کارڈ، لیپ ٹاپ/سم، چابیاں اور دفتری فائلیں درست حالت میں واپس موصول ہو چکی ہیں۔',
      'شعبہ جاتی تصدیق: ایڈمن، آئی ٹی، اکاؤنٹس اور متعلقہ مینیجر نے کسی ذمہ داری کے باقی نہ ہونے کی تصدیق کر دی ہے۔',
      'واجبات اجراء کی اجازت: HR اور اکاؤنٹس کو حتمی واجبات ({{dues_amount}}) اور سروس سرٹیفکیٹ جاری کرنے کی اجازت دی جاتی ہے۔',
    ],
    closingEn: 'Issued as official proof of complete departmental clearance.',
    closingUr: 'یہ سرٹیفکیٹ مکمل شعبہ جاتی کلیئرنس کے مستند ثبوت کے طور پر جاری کیا جاتا ہے۔',
    detailsPlaceholderEn: 'List returned items (laptop/ID card/keys/vehicle) and names of clearing department heads.',
    detailsPlaceholderUr: 'واپس کردہ اشیاء (لیپ ٹاپ/کارڈ/چابیاں/گاڑی) اور تصدیق کرنے والے شعبوں کی تفصیل لکھیں۔',
  },
  {
    id: 'tpl-emp-no-dues-certificate',
    serialCode: 'EMP-C11',
    displayOrder: 35,
    group: 'C',
    categoryIds: ['emp-resignation'],
    profile: 'emp_resignation',
    docFormat: 'certificate',
    title: 'No Dues Certificate (NDC — Financial Clearance)',
    title_ur: 'نو ڈیوز سرٹیفکیٹ / عدمِ واجبات سند (No Dues Certificate)',
    description:
      'Formal No Dues Certificate verifying that no salary advance, employee loan, imprest cash, or financial balance remains outstanding against the employee.',
    description_ur:
      'مالی کلیئرنس کا نو ڈیوز سرٹیفکیٹ جس میں تصدیق ہو کہ ملازم کے ذمہ کوئی ایڈوانس، قرض یا مالی بقایا واجب الادا نہیں۔',
    jurisdictionScope: 'Corporate Accounts & HR Audit Standards of Pakistan',
    subjectEn: 'No Dues Certificate (Financial Clearance)',
    subjectUr: 'نو ڈیوز سرٹیفکیٹ (عدمِ واجبات کی تصدیق)',
    openingEn:
      'This is to certify that as per financial and payroll records of {{organization_name}}, no financial dues, loans, advances, or recoveries remain outstanding against {{employee_name}} (CNIC: {{cnic}}) as of {{end_date}}.',
    openingUr:
      'تصدیق کی جاتی ہے کہ {{organization_name}} کے مالی اور پے رول ریکارڈ کے مطابق مورخہ {{end_date}} تک {{employee_name}} (شناختی کارڈ: {{cnic}}) کے ذمہ ادارے کا کوئی قرض، ایڈوانس یا مالی بقایا واجب الادا نہیں ہے۔',
    clausesEn: [
      'Zero Financial Liability: Accounts & Finance confirms nil balance under salary advances, staff loans, petty cash, and travel imprests.',
      'Settlement Status: Any final payable balance ({{dues_amount}}) has been reconciled and closed.',
      'Issuance Purpose: Issued for employee exit record, transfer, or submission to a subsequent employer.',
    ],
    clausesUr: [
      'مالی ذمہ داری سے بریت: شعبہ اکاؤنٹس تصدیق کرتا ہے کہ ایڈوانس تنخواہ، اسٹاف لون یا دفتری رقم کی مد میں کوئی بقایا نہیں ہے۔',
      'حساب کی تکمیل: حتمی حساب کتاب ({{dues_amount}}) مکمل طور پر تسویہ ہو چکا ہے۔',
      'مقصدِ اجراء: یہ سند ملازم کے ریکارڈ یا آئندہ ادارے میں پیش کرنے کے لیے جاری کی جا رہی ہے۔',
    ],
    closingEn: 'Verified and issued by Accounts & HR Department.',
    closingUr: 'شعبہ اکاؤنٹس اور HR کی تصدیق کے بعد جاری کیا گیا۔',
    detailsPlaceholderEn: 'Specify accounts voucher reference, loan closure confirmation, and clearance date.',
    detailsPlaceholderUr: 'اکاؤنٹس واؤچر نمبر، قرض/ایڈوانس بندش کی تصدیق اور کلیئرنس تاریخ درج کریں۔',
  },
];

export const EMPLOYMENT_HR_CATALOG_PART1: LegalFormTemplate[] = PART1_SEEDS.map(
  compileEmploymentHrTemplate
);
