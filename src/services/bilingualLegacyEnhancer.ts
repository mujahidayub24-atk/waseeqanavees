import { FormField, LegalFormTemplate } from '../types';

const URDU_SCRIPT_RE = /[\u0600-\u06FF]/;

function detectTextLanguage(text: string | undefined, fallback: 'ur' | 'en' = 'ur'): 'ur' | 'en' {
  const sample = (text || '').trim();
  if (!sample) return fallback;
  const urduChars = (sample.match(/[\u0600-\u06FF]/g) || []).length;
  const latinChars = (sample.match(/[A-Za-z]/g) || []).length;
  if (urduChars > 20 && urduChars >= latinChars * 0.4) return 'ur';
  if (latinChars > 20 && urduChars < 10) return 'en';
  return URDU_SCRIPT_RE.test(sample) ? 'ur' : fallback;
}

type DocArchetype =
  | 'affidavit'
  | 'application'
  | 'notice'
  | 'poa'
  | 'receipt'
  | 'translation'
  | 'deed';

function inferArchetype(tpl: LegalFormTemplate): DocArchetype {
  const hay = `${tpl.id} ${tpl.title} ${tpl.title_ur} ${tpl.description || ''}`.toLowerCase();
  if (/(affidavit|halaf|oath|undertaking|declaration|بیانِ حلفی|بیان حلفی|حلف نامہ)/.test(hay)) {
    return 'affidavit';
  }
  if (/(legal notice|notice|نوٹس|489-f)/.test(hay)) {
    return 'notice';
  }
  if (/(power of attorney|mukhtar|\bpoa\b|مختار نامہ|مختیار نامہ)/.test(hay)) {
    return 'poa';
  }
  if (/(receipt|bayana|token|full.*final|رسید|بیعانہ|وصولی)/.test(hay)) {
    return 'receipt';
  }
  if (/(translation|certificate|nikah|birth|death|ترجمہ|سرٹیفکیٹ)/.test(hay)) {
    return 'translation';
  }
  if (/(application|petition|suit|plaint|appeal|complaint|درخواست|دعویٰ|اپیل|شکایت|ضمانت|سپردداری)/.test(hay)) {
    return 'application';
  }
  return 'deed';
}

function collectPlaceholderFields(tpl: LegalFormTemplate): FormField[] {
  const fields = Array.isArray(tpl.fields) ? [...tpl.fields] : [];
  const seen = new Set(fields.map((f) => f.placeholder_key));
  const rawMatches = (tpl.fixed_legal_text || '').match(/\{\{([a-zA-Z0-9_]+)\}\}/g) || [];
  for (const token of rawMatches) {
    const key = token.slice(2, -2).trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const niceLabel = key
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
    fields.push({
      id: `auto-${key}`,
      label: niceLabel,
      label_ur: niceLabel,
      field_type: 'short_text',
      placeholder_key: key,
      required: false,
    });
  }
  return fields;
}

function isPartyField(f: FormField): boolean {
  return (
    f.field_type === 'name' ||
    f.field_type === 'father_name' ||
    f.field_type === 'cnic' ||
    f.field_type === 'mobile' ||
    f.field_type === 'address' ||
    /(name|father|cnic|mobile|phone|address|seller|buyer|party|applicant|deponent|landlord|tenant|executant|attorney)/i.test(
      f.placeholder_key
    )
  );
}

function isDateOrPlaceField(f: FormField): boolean {
  return (
    f.field_type === 'date' ||
    /(date|city|district|tehsil|place|location|mouza|tariq)/i.test(f.placeholder_key)
  );
}

function isWitnessField(f: FormField): boolean {
  return /(witness|gawah)/i.test(f.placeholder_key);
}

function buildEnglishCounterpart(tpl: LegalFormTemplate): string {
  const archetype = inferArchetype(tpl);
  const fields = collectPlaceholderFields(tpl);
  const partyFields = fields.filter((f) => isPartyField(f) && !isWitnessField(f));
  const witnessFields = fields.filter((f) => isWitnessField(f));
  const datePlaceFields = fields.filter((f) => isDateOrPlaceField(f) && !isPartyField(f));
  const bodyFields = fields.filter(
    (f) => !isPartyField(f) && !isWitnessField(f) && !isDateOrPlaceField(f)
  );

  const lines: string[] = [
    'IN THE NAME OF ALLAH, THE MOST BENEFICENT, THE MOST MERCIFUL',
    '',
    (tpl.title || tpl.title_ur || 'LEGAL INSTRUMENT').toUpperCase(),
  ];

  if (tpl.description && tpl.description.trim()) {
    lines.push(`(${tpl.description.trim()})`);
  }
  lines.push('');

  if (archetype === 'application') {
    lines.push('To,');
    lines.push('The Competent Authority / Concerned Officer / Honourable Court,');
    lines.push('');
    lines.push(`Subject: ${tpl.title}`);
    lines.push('');
    lines.push('Respected Sir / Madam,');
    lines.push(
      'Respectfully submitted by the undersigned applicant / petitioner with the following verified particulars and legal grounds:'
    );
  } else if (archetype === 'affidavit') {
    lines.push(
      'I, the undersigned deponent, being in full possession of my senses and of my own free will without any coercion or undue influence, do hereby solemnly affirm and declare on oath as under:'
    );
  } else if (archetype === 'notice') {
    lines.push('REGISTERED A.D. / COURIER LEGAL NOTICE');
    lines.push(
      'Take formal notice that under instructions and on behalf of the sender / aggrieved party, this legal notice is hereby served upon the addressee with the following particulars:'
    );
  } else if (archetype === 'poa') {
    lines.push(
      'KNOW ALL MEN BY THESE PRESENTS that I, the undersigned Executant / Principal, of my own free will and sound mind, do hereby nominate, constitute, and appoint the Attorney named below to act on my behalf as stated herein:'
    );
  } else if (archetype === 'receipt') {
    lines.push(
      'This formal written Receipt / Settlement Record is hereby executed before witnesses confirming payment, delivery, and mutual acknowledgment of the following transaction:'
    );
  } else if (archetype === 'translation') {
    lines.push(
      'CERTIFIED ENGLISH TRANSLATION / OFFICIAL RECORD TRANSCRIPT'
    );
    lines.push(
      'The particulars of the original record / certificate are faithfully reproduced below for official, legal, and verification purposes:'
    );
  } else {
    lines.push(
      'This Legal Instrument / Agreement is executed voluntarily with free consent and full understanding of legal rights and obligations between the parties detailed below:'
    );
  }

  lines.push('');

  if (partyFields.length > 0) {
    lines.push('PARTICULARS OF PARTY / PARTIES:');
    partyFields.forEach((f) => {
      lines.push(`- ${f.label}: {{${f.placeholder_key}}}`);
    });
    lines.push('');
  }

  let clauseNo = 1;
  if (bodyFields.length > 0) {
    lines.push('OPERATIVE CLAUSES & ESSENTIAL PARTICULARS:');
    bodyFields.forEach((f) => {
      lines.push(`${clauseNo}. ${f.label}: {{${f.placeholder_key}}}.`);
      clauseNo += 1;
    });
    lines.push('');
  }

  if (archetype === 'application') {
    lines.push(
      `${clauseNo}. That all facts and particulars stated in this application are true and correct to the best of the applicant's knowledge, and supporting copies of CNIC and relevant documents are attached herewith.`
    );
    lines.push(
      `${clauseNo + 1}. PRAYER: It is therefore respectfully requested that the relief sought under "${tpl.title}" may kindly be granted strictly in accordance with law and justice.`
    );
  } else if (archetype === 'affidavit') {
    lines.push(
      `${clauseNo}. That all statements made in this solemn declaration are true and accurate and nothing material has been concealed.`
    );
    lines.push(
      `${clauseNo + 1}. VERIFICATION: Verified on oath that the contents of this affidavit are true and correct to the best of my knowledge and belief.`
    );
  } else if (archetype === 'notice') {
    lines.push(
      `${clauseNo}. You are hereby called upon to comply with the demand stated above within the stipulated legal notice period, failing which appropriate civil and/or criminal legal proceedings shall be initiated at your sole risk and cost.`
    );
  } else {
    lines.push(
      `${clauseNo}. That the terms of this document have been read over, explained, and understood by the executant(s), and shall remain binding upon the parties, their legal heirs, successors, and permitted assigns.`
    );
    lines.push(
      `${clauseNo + 1}. IN WITNESS WHEREOF, this instrument has been signed and executed in the presence of marginal witnesses to serve as permanent legal record.`
    );
  }

  lines.push('');
  if (datePlaceFields.length > 0) {
    datePlaceFields.forEach((f) => {
      lines.push(`${f.label}: {{${f.placeholder_key}}}`);
    });
  } else {
    lines.push('Date of Execution: ________________________');
  }

  lines.push('');
  lines.push('Executant / First Party Signature & Thumb: ________________________');
  if (archetype === 'deed' || archetype === 'receipt' || archetype === 'poa') {
    lines.push('Second Party / Attorney Signature & Thumb: ________________________');
  }

  if (witnessFields.length > 0) {
    lines.push('');
    witnessFields.forEach((f) => {
      lines.push(`${f.label}: {{${f.placeholder_key}}}   Signature: ___________________`);
    });
  } else {
    lines.push('');
    lines.push('Witness 1 (Name, CNIC & Signature): ________________________');
    lines.push('Witness 2 (Name, CNIC & Signature): ________________________');
  }

  return lines.join('\n');
}

function buildUrduCounterpart(tpl: LegalFormTemplate): string {
  const archetype = inferArchetype(tpl);
  const fields = collectPlaceholderFields(tpl);
  const partyFields = fields.filter((f) => isPartyField(f) && !isWitnessField(f));
  const witnessFields = fields.filter((f) => isWitnessField(f));
  const datePlaceFields = fields.filter((f) => isDateOrPlaceField(f) && !isPartyField(f));
  const bodyFields = fields.filter(
    (f) => !isPartyField(f) && !isWitnessField(f) && !isDateOrPlaceField(f)
  );

  const lines: string[] = [
    'بسم اللہ الرحمٰن الرحیم',
    '',
    tpl.title_ur || tpl.title || 'قانونی دستاویز',
  ];

  if (tpl.description_ur && tpl.description_ur.trim()) {
    lines.push(`(${tpl.description_ur.trim()})`);
  }
  lines.push('');

  if (archetype === 'application') {
    lines.push('بخدمت جناب متعلقہ افسر / معزز عدالت عالیہ،');
    lines.push('');
    lines.push(`عنوان: ${tpl.title_ur || tpl.title}`);
    lines.push('');
    lines.push('جناب عالی!');
    lines.push(
      'نہایت ادب سے گزارش ہے کہ سائل درج ذیل مصدقہ کوائف اور قانونی حقائق کے ساتھ یہ درخواست پیش کر رہا ہے:'
    );
  } else if (archetype === 'affidavit') {
    lines.push(
      'من محلف / اقرار کنندہ بقائم ہوش و حواس، آزاد مرضی اور بغیر کسی جبر و اکراہ کے حلفاً درج ذیل بیان تحریر کرتا/کرتی ہوں:'
    );
  } else if (archetype === 'notice') {
    lines.push('قانونی نوٹس (رجسٹرڈ اے ڈی / کوریئر)');
    lines.push(
      'آپ کو بذریعہ ہذا باضابطہ قانونی اطلاع و تنبیہ دی جاتی ہے کہ درج ذیل تفصیلات کے مطابق قانونی تقاضے پورے کیے جائیں:'
    );
  } else if (archetype === 'poa') {
    lines.push(
      'من مقر / مختار نامہ دہندہ اپنے مکمل ہوش و حواس اور آزاد رضامندی سے درج ذیل مختارِ عام / خاص مقرر کرتا/کرتی ہوں:'
    );
  } else if (archetype === 'receipt') {
    lines.push(
      'یہ تحریری رسید و اقرار نامہ گواہان کی موجودگی میں رقم/دستاویز کی وصولی اور حتمی تصفیہ کے ثبوت کے طور پر تحریر کیا جا رہا ہے:'
    );
  } else if (archetype === 'translation') {
    lines.push('مصدقہ اردو متن / ریکارڈ سرٹیفکیٹ');
    lines.push('اصل دستاویز / سرٹیفکیٹ کے تمام مندرجات قانونی و سرکاری مقاصد کے لیے ذیل میں درج ہیں:');
  } else {
    lines.push(
      'یہ تحریری قانونی دستاویز / معاہدہ فریقین کی آزاد رضامندی، باہمی اتفاق اور مکمل فہم و ادراک کے ساتھ درج ذیل شرائط پر طے پایا:'
    );
  }

  lines.push('');

  if (partyFields.length > 0) {
    lines.push('فریق / فریقین کے کوائف:');
    partyFields.forEach((f) => {
      lines.push(`- ${f.label_ur || f.label}: {{${f.placeholder_key}}}`);
    });
    lines.push('');
  }

  let clauseNo = 1;
  if (bodyFields.length > 0) {
    lines.push('اہم شقیں اور تفصیلات:');
    bodyFields.forEach((f) => {
      lines.push(`${clauseNo}۔ ${f.label_ur || f.label}: {{${f.placeholder_key}}}۔`);
      clauseNo += 1;
    });
    lines.push('');
  }

  if (archetype === 'application') {
    lines.push(
      `${clauseNo}۔ یہ کہ اس درخواست میں بیان کردہ تمام حقائق میرے ذاتی علم کے مطابق بالکل سچ اور درست ہیں اور متعلقہ دستاویزات کی کاپیاں لف ہیں۔`
    );
    lines.push(
      `${clauseNo + 1}۔ استدعا: لہٰذا استدعا ہے کہ عنوان بالا (${tpl.title_ur || tpl.title}) کے مطابق حسبِ قانون و انصاف مناسب احکامات صادر فرمائے جائیں۔ عین نوازش ہوگی۔`
    );
  } else if (archetype === 'affidavit') {
    lines.push(
      `${clauseNo}۔ یہ کہ اس بیانِ حلفی کے تمام مندرجات بالکل سچ اور درست ہیں اور کوئی امر مخفی نہیں رکھا گیا۔`
    );
    lines.push(
      `${clauseNo + 1}۔ تصدیق: حلفاً تصدیق کی جاتی ہے کہ مندرجہ بالا بیانِ حلفی میرے ذاتی علم و یقین کے مطابق درست ہے۔`
    );
  } else if (archetype === 'notice') {
    lines.push(
      `${clauseNo}۔ آپ کو مطلع کیا جاتا ہے کہ مقررہ قانونی مدت کے اندر مذکورہ مطالبہ پورا کریں بصورتِ دیگر آپ کے خلاف دیوانی و فوجداری قانونی کارروائی عمل میں لائی جائے گی جس کے تمام اخراجات کے آپ خود ذمہ دار ہوں گے۔`
    );
  } else {
    lines.push(
      `${clauseNo}۔ یہ کہ دستاویز ہذا کے تمام مندرجات فریقین کو پڑھ کر سنا اور سمجھا دیے گئے ہیں اور اس کی پابندی فریقین اور ان کے قانونی ورثاء و جانشینوں پر لازم ہوگی۔`
    );
    lines.push(
      `${clauseNo + 1}۔ لہٰذا یہ چند الفاظ بطور سند تحریر کر دیے گئے ہیں تاکہ سند رہیں اور بوقتِ ضرورت کام آئیں۔`
    );
  }

  lines.push('');
  if (datePlaceFields.length > 0) {
    datePlaceFields.forEach((f) => {
      lines.push(`${f.label_ur || f.label}: {{${f.placeholder_key}}}`);
    });
  } else {
    lines.push('تاریخ تحریر: ________________________');
  }

  lines.push('');
  lines.push('دستخط و نشان انگوٹھا (فریق اول / اقرار کنندہ): ________________________');
  if (archetype === 'deed' || archetype === 'receipt' || archetype === 'poa') {
    lines.push('دستخط و نشان انگوٹھا (فریق دوم / مختار): ________________________');
  }

  if (witnessFields.length > 0) {
    lines.push('');
    witnessFields.forEach((f) => {
      lines.push(`${f.label_ur || f.label}: {{${f.placeholder_key}}}   دستخط: ___________________`);
    });
  } else {
    lines.push('');
    lines.push('گواہ نمبر 1 (نام، شناختی کارڈ و دستخط): ________________________');
    lines.push('گواہ نمبر 2 (نام، شناختی کارڈ و دستخط): ________________________');
  }

  return lines.join('\n');
}

const enhancedCache = new WeakMap<LegalFormTemplate, LegalFormTemplate>();

/**
 * Ensures every LegalFormTemplate in the portal exposes both Urdu (RTL) and English (LTR)
 * fillable legal drafts while strictly preserving existing original texts and all placeholders.
 */
export function ensureBilingualTemplate(tpl: LegalFormTemplate): LegalFormTemplate {
  if (!tpl) return tpl;
  const cached = enhancedCache.get(tpl);
  if (cached) return cached;

  const existingVariants = Array.isArray(tpl.template_variants)
    ? tpl.template_variants.filter((v) => v && typeof v.body_text === 'string' && v.body_text.trim().length > 0)
    : [];

  const hasUrVariant =
    existingVariants.some((v) => v.language === 'ur') || Boolean(tpl.body_template_ur?.trim());
  const hasEnVariant =
    existingVariants.some((v) => v.language === 'en') || Boolean(tpl.body_template_en?.trim());

  if (hasUrVariant && hasEnVariant) {
    enhancedCache.set(tpl, tpl);
    return tpl;
  }

  const baseText = (tpl.fixed_legal_text || '').trim();
  const baseLang = detectTextLanguage(baseText, tpl.language === 'en' ? 'en' : 'ur');

  const urBody =
    tpl.body_template_ur?.trim() ||
    existingVariants.find((v) => v.language === 'ur')?.body_text ||
    (baseLang === 'ur' && baseText ? baseText : buildUrduCounterpart(tpl));

  const enBody =
    tpl.body_template_en?.trim() ||
    existingVariants.find((v) => v.language === 'en')?.body_text ||
    (baseLang === 'en' && baseText ? baseText : buildEnglishCounterpart(tpl));

  const nextVariants = [...existingVariants];
  if (!nextVariants.some((v) => v.language === 'ur')) {
    nextVariants.push({
      id: `${tpl.id}::ur`,
      label: 'Standard Urdu Legal Draft',
      label_ur: 'مکمل اردو قانونی مسودہ',
      language: 'ur',
      body_text: urBody,
      is_default: baseLang === 'ur',
    });
  }
  if (!nextVariants.some((v) => v.language === 'en')) {
    nextVariants.push({
      id: `${tpl.id}::en`,
      label: 'Standard English Legal Draft',
      label_ur: 'مکمل انگریزی قانونی مسودہ',
      language: 'en',
      body_text: enBody,
      is_default: baseLang === 'en',
    });
  }

  const enhanced: LegalFormTemplate = {
    ...tpl,
    body_template_ur: urBody,
    body_template_en: enBody,
    template_variants: nextVariants,
  };

  enhancedCache.set(tpl, enhanced);
  return enhanced;
}
