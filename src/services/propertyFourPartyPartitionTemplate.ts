import type { FormField, LegalFormTemplate, PropertyTemplateVariant } from '../types';

export const PARTITION_TEMPLATE_ID = 'tpl-pm-four-party-partition-settlement';

export interface PartitionPartyEntry {
  id: string;
  name: string;
  father_name: string;
  cnic: string;
  address: string;
}

export interface PartitionPropertyEntry {
  id: string;
  label: string;
  allottee: string;
  area_desc: string;
  north: string;
  south: string;
  east: string;
  west: string;
  status_note: string;
}

export const MIN_PARTITION_PARTIES = 2;
export const MAX_PARTITION_PARTIES = 12;
export const MIN_PARTITION_PROPERTIES = 1;
export const MAX_PARTITION_PROPERTIES = 12;

const URDU_PARTY_ORDINALS = [
  'فریق اول',
  'فریق دوم',
  'فریق سوم',
  'فریق چہارم',
  'فریق پنجم',
  'فریق ششم',
  'فریق ہفتم',
  'فریق ہشتم',
  'فریق نہم',
  'فریق دہم',
  'فریق یازدہم',
  'فریق دوازدہم',
];

const EN_PARTY_ORDINALS = [
  'FIRST PARTY',
  'SECOND PARTY',
  'THIRD PARTY',
  'FOURTH PARTY',
  'FIFTH PARTY',
  'SIXTH PARTY',
  'SEVENTH PARTY',
  'EIGHTH PARTY',
  'NINTH PARTY',
  'TENTH PARTY',
  'ELEVENTH PARTY',
  'TWELFTH PARTY',
];

const URDU_COUNT_WORDS: Record<number, { plain: string; collective: string; others: string }> = {
  2: { plain: 'دو (2)', collective: 'دونوں', others: 'دوسرے فریق' },
  3: { plain: 'تین (3)', collective: 'تینوں', others: 'دیگر دونوں فریقین' },
  4: { plain: 'چار (4)', collective: 'چاروں', others: 'دیگر تینوں فریقین' },
  5: { plain: 'پانچ (5)', collective: 'پانچوں', others: 'دیگر چاروں فریقین' },
  6: { plain: 'چھ (6)', collective: 'چھوں', others: 'دیگر تمام فریقین' },
  7: { plain: 'سات (7)', collective: 'ساتوں', others: 'دیگر تمام فریقین' },
  8: { plain: 'آٹھ (8)', collective: 'آٹھوں', others: 'دیگر تمام فریقین' },
  9: { plain: 'نو (9)', collective: 'نو (9)', others: 'دیگر تمام فریقین' },
  10: { plain: 'دس (10)', collective: 'دس (10)', others: 'دیگر تمام فریقین' },
  11: { plain: 'گیارہ (11)', collective: 'گیارہ (11)', others: 'دیگر تمام فریقین' },
  12: { plain: 'بارہ (12)', collective: 'بارہ (12)', others: 'دیگر تمام فریقین' },
};

const EN_COUNT_WORDS: Record<number, { plain: string; others: string }> = {
  2: { plain: 'two (2)', others: 'the other party' },
  3: { plain: 'three (3)', others: 'the other two (2) parties' },
  4: { plain: 'four (4)', others: 'the other three (3) parties' },
  5: { plain: 'five (5)', others: 'the other four (4) parties' },
  6: { plain: 'six (6)', others: 'the remaining five (5) parties' },
  7: { plain: 'seven (7)', others: 'the remaining six (6) parties' },
  8: { plain: 'eight (8)', others: 'the remaining seven (7) parties' },
  9: { plain: 'nine (9)', others: 'the remaining eight (8) parties' },
  10: { plain: 'ten (10)', others: 'the remaining nine (9) parties' },
  11: { plain: 'eleven (11)', others: 'the remaining ten (10) parties' },
  12: { plain: 'twelve (12)', others: 'the remaining eleven (11) parties' },
};

export function getUrduPartyOrdinal(index: number): string {
  return URDU_PARTY_ORDINALS[index] || `فریق نمبر ${index + 1}`;
}

export function getEnglishPartyOrdinal(index: number): string {
  return EN_PARTY_ORDINALS[index] || `PARTY NO. ${index + 1}`;
}

export function createEmptyPartitionParty(index: number): PartitionPartyEntry {
  return {
    id: `party_${index + 1}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    father_name: '',
    cnic: '',
    address: '',
  };
}

export function createEmptyPartitionProperty(index: number): PartitionPropertyEntry {
  return {
    id: `prop_${index + 1}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    label: `مکان / جائیداد نمبر ${index + 1}`,
    allottee: '',
    area_desc: '',
    north: '',
    south: '',
    east: '',
    west: '',
    status_note:
      'باہمی رضامندی سے مکمل طور پر مذکورہ فریق کے حصہ میں دے دیا گیا ہے اور انہی کے قبضہ و تصرف میں ہوگا',
  };
}

export function getDefaultPartitionParties(formValues?: Record<string, any>): PartitionPartyEntry[] {
  if (Array.isArray(formValues?.__partition_parties) && formValues.__partition_parties.length >= MIN_PARTITION_PARTIES) {
    return formValues.__partition_parties;
  }
  const vals = formValues || {};
  return [1, 2, 3, 4].map((num) => ({
    id: `party_${num}`,
    name: String(vals[`party${num}_name`] || ''),
    father_name: String(vals[`party${num}_father`] || ''),
    cnic: String(vals[`party${num}_cnic`] || ''),
    address: String(vals[`party${num}_address`] || ''),
  }));
}

export function getDefaultPartitionProperties(
  formValues?: Record<string, any>
): PartitionPropertyEntry[] {
  if (
    Array.isArray(formValues?.__partition_properties) &&
    formValues.__partition_properties.length >= MIN_PARTITION_PROPERTIES
  ) {
    return formValues.__partition_properties;
  }
  const vals = formValues || {};
  const defaults = [
    {
      label: 'مکان نمبر 1',
      status:
        'اس وقت مذکورہ فریق کے قبضہ و تصرف میں ہے اور تمام فریقین کی مشترکہ جائیداد تصور ہوتا تھا',
    },
    {
      label: 'مکان نمبر 2 بمعہ دکان',
      status:
        'مشترکہ جائیداد تھی جو باہمی رضامندی سے مکمل طور پر مذکورہ فریق کے حصہ میں دے دی گئی ہے',
    },
    {
      label: 'مکان نمبر 3',
      status:
        'پہلے ہی بذریعہ رجسٹری مذکورہ فریق کے نام منتقل و درج ہو چکا ہے اور انہی کے قبضہ و تصرف میں ہے',
    },
    {
      label: 'مکان نمبر 4',
      status:
        'پہلے ہی مذکورہ فریق کے نام پر ہے اور عملی قبضہ و تصرف بھی انہی کے پاس ہے',
    },
  ];
  return [1, 2, 3, 4].map((num, idx) => ({
    id: `prop_${num}`,
    label: defaults[idx].label,
    allottee: String(vals[`prop${num}_allottee`] || ''),
    area_desc: String(vals[`prop${num}_area_desc`] || ''),
    north: String(vals[`prop${num}_north`] || ''),
    south: String(vals[`prop${num}_south`] || ''),
    east: String(vals[`prop${num}_east`] || ''),
    west: String(vals[`prop${num}_west`] || ''),
    status_note: String(vals[`prop${num}_status_note`] || defaults[idx].status),
  }));
}

const cleanOrBlank = (val: unknown, fallback: string): string => {
  const s = String(val ?? '').trim();
  return s.length > 0 ? s : fallback;
};

/**
 * Generates the complete live Urdu or English legal draft for ANY number of parties (2–12)
 * and ANY number of partitioned houses/shops/properties (1–12), dynamically adjusting
 * Urdu/English ordinals, collective counts, clause numbers, and signature lines.
 */
export function buildDynamicPartitionDraftText(
  formValues: Record<string, any>,
  language: 'ur' | 'en'
): string {
  const parties = getDefaultPartitionParties(formValues);
  const properties = getDefaultPartitionProperties(formValues);
  const pCount = parties.length;
  const propCount = properties.length;

  const execDate = cleanOrBlank(formValues.execution_date, '____/____/20__');
  const execPlace = cleanOrBlank(formValues.execution_place, '______________');
  const stampNo = String(formValues.stamp_paper_no ?? '').trim();
  const customSummary = String(formValues.total_properties_summary ?? '').trim();
  const settlementNote = String(formValues.settlement_clearance_note ?? '').trim();

  const w1Name = cleanOrBlank(formValues.witness1_name, '________________');
  const w1Father = cleanOrBlank(formValues.witness1_father, '________________');
  const w1Cnic = cleanOrBlank(formValues.witness1_cnic, '_____-_______-_');
  const w1Addr = String(formValues.witness1_address ?? '').trim();

  const w2Name = cleanOrBlank(formValues.witness2_name, '________________');
  const w2Father = cleanOrBlank(formValues.witness2_father, '________________');
  const w2Cnic = cleanOrBlank(formValues.witness2_cnic, '_____-_______-_');
  const w2Addr = String(formValues.witness2_address ?? '').trim();

  if (language === 'en') {
    const enCount = EN_COUNT_WORDS[pCount] || {
      plain: `${pCount}`,
      others: `the other ${pCount - 1} parties`,
    };
    const propCountEn = EN_COUNT_WORDS[propCount]?.plain || `${propCount}`;
    const summaryText =
      customSummary && !/[\u0600-\u06FF]/.test(customSummary)
        ? customSummary
        : `${propCountEn} joint houses/properties`;

    const partyLines = parties.map((p, idx) => {
      const ord = getEnglishPartyOrdinal(idx);
      const nm = cleanOrBlank(p.name, '________________');
      const fn = cleanOrBlank(p.father_name, '________________');
      const addr = cleanOrBlank(p.address, '________________');
      const cnic = cleanOrBlank(p.cnic, '_____-_______-_');
      return `${ord}: Mr. ${nm} S/o ${fn}, Resident of ${addr}, CNIC No. ${cnic}.`;
    });

    const propertyClauses: string[] = [];
    properties.forEach((prop, idx) => {
      const clauseNo = idx + 1;
      const titleLabel =
        prop.label && !/[\u0600-\u06FF]/.test(prop.label)
          ? prop.label.trim()
          : `HOUSE / PROPERTY NO. ${clauseNo}`;
      const allottee = cleanOrBlank(prop.allottee, '________________');
      const area = cleanOrBlank(prop.area_desc, 'As per record / site');
      const hasBoundaries = Boolean(
        prop.north.trim() || prop.south.trim() || prop.east.trim() || prop.west.trim()
      );
      const boundaryLine = hasBoundaries
        ? `Boundaries (Hadood Arba): North: ${cleanOrBlank(prop.north, 'As per record')} | South: ${cleanOrBlank(prop.south, 'As per record')} | East: ${cleanOrBlank(prop.east, 'As per record')} | West: ${cleanOrBlank(prop.west, 'As per record')}.`
        : `Boundaries (Hadood Arba): As per existing title record, site plan, and revenue/registry entries.`;
      const statusText =
        prop.status_note && !/[\u0600-\u06FF]/.test(prop.status_note)
          ? prop.status_note.trim()
          : `jointly held property mutually settled and confirmed exclusively in favor of Mr. ${allottee}`;

      propertyClauses.push(
        `${clauseNo}. ${titleLabel} (Allotted to Mr. ${allottee} — Area / Particulars: ${area}):\n` +
          `${boundaryLine}\n` +
          `That the above property (${statusText}) has been mutually and unconditionally allotted exclusively to the share of Mr. ${allottee}. Henceforth, Mr. ${allottee} alone shall hold absolute ownership, possession, control, and enjoyment rights over this property, and none of ${enCount.others} shall have any right, title, share, claim, or objection therein.`
      );
    });

    const cFinal = propCount + 1;
    const cRelinquish = propCount + 2;
    const cNonInterfere = propCount + 3;
    const cClearance = propCount + 4;
    const cBinding = propCount + 5;
    const cDeclaration = propCount + 6;

    const clearanceDetail =
      settlementNote && !/[\u0600-\u06FF]/.test(settlementNote)
        ? ` ${settlementNote.replace(/\.$/, '')}.`
        : '';

    const sigLines = parties.map((p, idx) => {
      const ord = getEnglishPartyOrdinal(idx);
      const nm = cleanOrBlank(p.name, '________________');
      const fn = cleanOrBlank(p.father_name, '________________');
      const cnic = cleanOrBlank(p.cnic, '_____-_______-_');
      return `${ord}: ${nm} S/o ${fn} | CNIC: ${cnic} | Signature / Thumb: ____________________`;
    });

    return [
      `MUTUAL PROPERTY PARTITION & SETTLEMENT AGREEMENT (${pCount} PARTIES)`,
      ...(stampNo ? [`E-Stamp / Serial No.: ${stampNo}`] : []),
      `================================================================`,
      `This Deed of Mutual Property Partition and Settlement Agreement is executed on this ${execDate} at ${execPlace}, with free will, mutual consent, and amicable understanding, by and among the following ${enCount.plain} parties:`,
      ``,
      ...partyLines,
      ``,
      `WHEREAS the above-named ${enCount.plain} parties have been joint co-owners and entitled to ${summaryText}, and all matters relating to partition, physical possession, and demarcation of exclusive ownership rights over the said joint properties have been amicably settled among them; NOW THEREFORE, to avoid any future dispute, misunderstanding, or litigation, the parties hereby reduce this Mutual Partition Agreement into writing on the following terms and conditions:`,
      ``,
      `----------------------------------------------------------------`,
      `TERMS AND CONDITIONS OF PARTITION`,
      `----------------------------------------------------------------`,
      propertyClauses.join('\n\n'),
      ``,
      `${cFinal}. FINAL PARTITION & MUTUAL SATISFACTION: All ${enCount.plain} parties solemnly affirm and confirm that the partition of the aforesaid ${propCountEn} properties has been finalized fairly, completely, and with free mutual consent, and each party is fully satisfied with his allotted share.`,
      ``,
      `${cRelinquish}. RELINQUISHMENT OF CLAIMS: Each party irrevocably relinquishes all past, present, and future rights, shares, titles, and claims over the properties allotted to ${enCount.others}, and undertakes never to file any suit, petition, application, or objection before any Civil Court, Revenue Authority, or other legal forum.`,
      ``,
      `${cNonInterfere}. NON-INTERFERENCE & COOPERATION: No party shall interfere with or obstruct the ownership, possession, construction, renovation, enjoyment, sale, mutation (Inteqal), registration, or transfer of any property allotted to another party. Whenever formal execution, attestation, mutation, or registration signatures are required, all parties shall cooperate promptly without objection.`,
      ``,
      `${cClearance}. FULL & FINAL SETTLEMENT OF ACCOUNTS: Following this partition, no financial, proprietary, or partition-related claim remains outstanding between any of the parties.${clearanceDetail}`,
      ``,
      `${cBinding}. BINDING EFFECT: This Agreement shall be legally binding upon all ${enCount.plain} parties and their respective legal heirs, successors, and representatives. No party may retract from these terms, and in case of breach, the aggrieved party shall have full legal right to seek enforcement through a competent court of law.`,
      ``,
      `${cDeclaration}. DECLARATION & COUNTERPARTS: All ${enCount.plain} parties have read, heard, and fully understood this Agreement in sound mind and without any coercion, undue influence, pressure, or misrepresentation, and have affixed their signatures and thumb impressions in the presence of attesting witnesses. Each party shall retain one original executed copy for record.`,
      ``,
      `----------------------------------------------------------------`,
      `SIGNATURES & THUMB IMPRESSIONS OF PARTIES (${pCount})`,
      `----------------------------------------------------------------`,
      ...sigLines,
      ``,
      `----------------------------------------------------------------`,
      `ATTESTING WITNESSES`,
      `----------------------------------------------------------------`,
      `1. Witness 1: ${w1Name} S/o ${w1Father} | CNIC: ${w1Cnic}${w1Addr ? ` | Address: ${w1Addr}` : ''} | Signature: ____________________`,
      `2. Witness 2: ${w2Name} S/o ${w2Father} | CNIC: ${w2Cnic}${w2Addr ? ` | Address: ${w2Addr}` : ''} | Signature: ____________________`,
      ``,
      `Date of Execution: ${execDate}   |   Place of Execution: ${execPlace}`,
      `================================================================`,
      `LEGAL NOTE: This draft is fully editable to comply with applicable provincial Stamp Act and Registration Act requirements in Pakistan. Parties should verify title records and boundaries prior to execution.`,
    ].join('\n');
  }

  // URDU LEGAL DRAFT (Strictly Nastaleeq text + English digits 1234567890)
  const urCount = URDU_COUNT_WORDS[pCount] || {
    plain: `${pCount}`,
    collective: `تمام ${pCount}`,
    others: 'دیگر تمام فریقین',
  };
  const propCountUr = URDU_COUNT_WORDS[propCount]?.plain || `${propCount}`;
  const defaultSummaryUr =
    propCount === 1
      ? 'مذکورہ مشترکہ جائیداد'
      : `${propCountUr} عدد مکانات و جائیداد`;
  const summaryUr = customSummary || defaultSummaryUr;

  const partyLinesUr = parties.map((p, idx) => {
    const ord = getUrduPartyOrdinal(idx);
    const nm = cleanOrBlank(p.name, '________________');
    const fn = cleanOrBlank(p.father_name, '________________');
    const addr = cleanOrBlank(p.address, '________________');
    const cnic = cleanOrBlank(p.cnic, '_____-_______-_');
    return `${ord}: مسمی ${nm} ولد ${fn}، سکنہ ${addr}، شناختی کارڈ نمبر ${cnic}۔`;
  });

  const propertyClausesUr: string[] = [];
  properties.forEach((prop, idx) => {
    const clauseNo = idx + 1;
    const titleLabel = cleanOrBlank(prop.label, `مکان / جائیداد نمبر ${clauseNo}`);
    const allottee = cleanOrBlank(prop.allottee, '________________');
    const area = cleanOrBlank(prop.area_desc, 'حسبِ موقع و ریکارڈ');
    const hasBoundaries = Boolean(
      prop.north.trim() || prop.south.trim() || prop.east.trim() || prop.west.trim()
    );
    const boundaryLine = hasBoundaries
      ? `حدود اربعہ: جانب شمال ${cleanOrBlank(prop.north, 'حسبِ ریکارڈ')}، جانب جنوب ${cleanOrBlank(prop.south, 'حسبِ ریکارڈ')}، جانب مشرق ${cleanOrBlank(prop.east, 'حسبِ ریکارڈ')} اور جانب مغرب ${cleanOrBlank(prop.west, 'حسبِ ریکارڈ')} واقع ہیں۔`
      : `حدود اربعہ: حسبِ موقع، نقشہ و کاغذاتِ ملکیت و رجسٹری۔`;
    const statusText = cleanOrBlank(
      prop.status_note,
      `باہمی رضامندی سے مکمل طور پر مسمی ${allottee} کے حصہ میں دے دیا گیا ہے`
    );

    propertyClausesUr.push(
      `${clauseNo}. ${titleLabel} (جو مسمی ${allottee} کے حصہ میں آیا، رقبہ / تفصیل: ${area}):\n` +
        `${boundaryLine}\n` +
        `یہ کہ ${titleLabel} جو ${statusText}، باہمی رضامندی سے مکمل طور پر مسمی ${allottee} کے حصہ میں تسلیم و مختص کر دیا گیا ہے۔ اب مذکورہ جائیداد پر مکمل حقِ ملکیت، قبضہ، تصرف اور استعمال کا اختیار صرف مسمی ${allottee} کو حاصل ہوگا اور ${urCount.others} کا اس جائیداد میں آئندہ کسی قسم کا کوئی حق، حصہ، دعویٰ یا اعتراض باقی نہ ہوگا۔`
    );
  });

  const cFinal = propCount + 1;
  const cRelinquish = propCount + 2;
  const cNonInterfere = propCount + 3;
  const cClearance = propCount + 4;
  const cBinding = propCount + 5;
  const cDeclaration = propCount + 6;

  const clearanceUr = settlementNote
    ? ` ${settlementNote.replace(/[۔.]$/, '')}۔`
    : ' فریقین کے مابین تمام سابقہ مالی، جائیدادی اور تقسیم سے متعلق معاملات مکمل طور پر طے و بے باق ہو چکے ہیں۔';

  const sigLinesUr = parties.map((p, idx) => {
    const ord = getUrduPartyOrdinal(idx);
    const nm = cleanOrBlank(p.name, '________________');
    const fn = cleanOrBlank(p.father_name, '________________');
    const cnic = cleanOrBlank(p.cnic, '_____-_______-_');
    return `${ord}: ${nm} ولد ${fn} | شناختی کارڈ: ${cnic} | دستخط / انگوٹھا: ______________________`;
  });

  return [
    `معاہدہ تقسیم جائیداد و اقرار نامہ باہمی رضامندی`,
    ...(stampNo ? [`ای اسٹامپ / سیریل نمبر: ${stampNo}`] : []),
    `================================================================`,
    `آج مورخہ ${execDate} بمقام ${execPlace} یہ معاہدہ تقسیم جائیداد درج ذیل ${urCount.plain} فریقین کے درمیان باہمی رضامندی، آزادانہ مرضی اور خوش اسلوبی سے طے پایا:`,
    ``,
    ...partyLinesUr,
    ``,
    `چونکہ مندرجہ بالا ${urCount.collective} فریقین باہم مشترکہ طور پر ${summaryUr} کے مالک و حقدار ہیں اور ان کے درمیان مذکورہ مشترکہ جائیداد کی تقسیم، قبضہ اور ملکیتی حقوق کے تعین کے سلسلہ میں باہمی طور پر تمام معاملات طے پا چکے ہیں، لہٰذا آئندہ کسی قسم کے اختلاف، تنازعہ یا دعوے سے بچنے کے لیے فریقین نے حسبِ ذیل شرائط و ضوابط کے تحت یہ معاہدہ تحریر کروایا:`,
    ``,
    `----------------------------------------------------------------`,
    `شرائط معاہدہ`,
    `----------------------------------------------------------------`,
    propertyClausesUr.join('\n\n'),
    ``,
    `${cFinal}. حتمی تقسیم اور باہمی تصفیہ: یہ کہ ${urCount.collective} فریقین اس بات کا اقرار و تصدیق کرتے ہیں کہ مذکورہ بالا جائیداد کی تقسیم مکمل باہمی رضامندی، انصاف اور آزادانہ مرضی سے حتمی طور پر طے پا چکی ہے اور ہر فریق اپنے حصہ میں آنے والی جائیداد سے مکمل طور پر مطمئن ہے۔`,
    ``,
    `${cRelinquish}. دستبرداری از دعویٰ: یہ کہ ہر فریق اپنے حصہ میں آنے والی جائیداد کے علاوہ ${urCount.others} کے حصہ میں آنے والی جائیدادوں پر اپنے تمام سابقہ، موجودہ اور آئندہ حقوق، حصص اور دعووں سے مکمل طور پر دستبردار ہوتا ہے اور آئندہ کسی بھی عدالت، ریونیو محکمہ یا کسی دیگر قانونی فورم پر کوئی دعویٰ، درخواست یا اعتراض دائر نہیں کرے گا۔`,
    ``,
    `${cNonInterfere}. عدم مداخلت: یہ کہ کوئی بھی فریق دیگر فریقین کے حصہ کی جائیداد کی ملکیت، قبضہ، تعمیر و مرمت، استعمال، فروخت، انتقال، رجسٹری یا منتقلی میں کسی قسم کی مداخلت یا رکاوٹ نہیں ڈالے گا، اور اگر کہیں قانونی کارروائی، رجسٹری یا انتقال کے لیے کسی فریق کے دستخط یا تصدیق درکار ہو تو وہ بلاتاخیر تعاون کا پابند ہوگا۔`,
    ``,
    `${cClearance}. مکمل تصفیہ اور بقایا معاملات کا خاتمہ: یہ کہ اس تقسیم کے بعد کسی فریق کا دوسرے فریق کے ذمہ کوئی مالی، جائیدادی یا تقسیمی مطالبہ باقی نہیں رہا۔${clearanceUr}`,
    ``,
    `${cBinding}. پابندی معاہدہ: یہ کہ یہ معاہدہ ${urCount.collective} فریقین اور ان کے قانونی ورثاء پر یکساں طور پر لازم اور پابند ہوگا۔ کوئی بھی فریق اس معاہدہ کی شرائط سے منحرف نہیں ہو سکے گا اور خلاف ورزی کی صورت میں متاثرہ فریق کو قانونی چارہ جوئی اور اس معاہدہ پر عملدرآمد کروانے کا مکمل حق حاصل ہوگا۔`,
    ``,
    `${cDeclaration}. اقرار و تصدیق: یہ کہ یہ معاہدہ تمام فریقین نے بقائمی ہوش و حواس، بغیر کسی جبر، اکراہ، دباؤ یا دھوکہ دہی کے پڑھ، سن اور سمجھ کر روبرو گواہان تحریر کروایا اور اپنے اپنے دستخط و نشانِ انگوٹھا ثبت کر دیے ہیں تاکہ سند رہے اور بوقتِ ضرورت کام آئے۔ اس معاہدہ کی ایک ایک اصل نقل ہر فریق کے پاس محفوظ رہے گی۔`,
    ``,
    `----------------------------------------------------------------`,
    `دستخط فریقین (معہ نشانِ انگوٹھا) — کل فریقین: ${pCount}`,
    `----------------------------------------------------------------`,
    ...sigLinesUr,
    ``,
    `----------------------------------------------------------------`,
    `گواہان`,
    `----------------------------------------------------------------`,
    `1. گواہ نمبر 1: ${w1Name} ولد ${w1Father} | شناختی کارڈ: ${w1Cnic}${w1Addr ? ` | پتہ: ${w1Addr}` : ''} | دستخط: ______________________`,
    `2. گواہ نمبر 2: ${w2Name} ولد ${w2Father} | شناختی کارڈ: ${w2Cnic}${w2Addr ? ` | پتہ: ${w2Addr}` : ''} | دستخط: ______________________`,
    ``,
    `تاریخِ تحریر معاہدہ: ${execDate}   |   مقامِ تحریر معاہدہ: ${execPlace}`,
    `================================================================`,
    `قانونی نوٹ: یہ معاہدہ پاکستان کے رائج الوقت قوانین اور رجسٹریشن/اسٹامپ ایکٹ کے مطابق قابلِ ترمیم ہے۔ فریقین دستخط سے قبل تمام کوائف، حدود اربعہ اور ریکارڈ کی تصدیق خود کر لیں۔`,
  ].join('\n');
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

// Core structured fields (Parties & Properties are managed dynamically via DynamicPartitionBuilder inside DynamicFormFiller)
const PARTITION_BASE_FIELDS: FormField[] = [
  f(
    'pm_fp_exec_date',
    'execution_date',
    'Agreement Execution Date',
    'تاریخِ تحریر معاہدہ',
    'date',
    true,
    'sec_meta',
    'Agreement Date, Place & Summary',
    'تاریخ، مقامِ تحریر و خلاصہ جائیداد'
  ),
  f(
    'pm_fp_exec_place',
    'execution_place',
    'Place of Execution (City / Tehsil / District)',
    'مقامِ تحریر (شہر / تحصیل / ضلع)',
    'short_text',
    true,
    'sec_meta',
    'Agreement Date, Place & Summary',
    'تاریخ، مقامِ تحریر و خلاصہ جائیداد',
    {
      placeholder: 'e.g. Hazro, District Attock',
      placeholder_ur: 'مثلاً: حضرو، ضلع اٹک',
    }
  ),
  f(
    'pm_fp_stamp_no',
    'stamp_paper_no',
    'E-Stamp / Serial Number (Optional)',
    'ای اسٹامپ / سیریل نمبر (اختیاری)',
    'short_text',
    false,
    'sec_meta',
    'Agreement Date, Place & Summary',
    'تاریخ، مقامِ تحریر و خلاصہ جائیداد',
    {
      placeholder: 'e.g. PB-ATK-2026-0001234',
      placeholder_ur: 'مثلاً: ای اسٹامپ نمبر (اگر موجود ہو)',
    }
  ),
  f(
    'pm_fp_summary',
    'total_properties_summary',
    'Joint Properties Summary (Optional — auto-computed if blank)',
    'مشترکہ جائیداد کا خلاصہ (خالی چھوڑنے پر خودکار شمار ہوگا)',
    'short_text',
    false,
    'sec_meta',
    'Agreement Date, Place & Summary',
    'تاریخ، مقامِ تحریر و خلاصہ جائیداد',
    {
      placeholder: 'e.g. Four (4) joint houses and properties',
      placeholder_ur: 'مثلاً: چار عدد مکانات و جائیداد',
    }
  ),

  // Final Settlement & Clearance Note
  f(
    'pm_fp_settlement_note',
    'settlement_clearance_note',
    'Accounts Clearance / Special Settlement Condition (Optional)',
    'تصفیہ حسابات / بقایا معاملات کی وضاحت (اختیاری)',
    'long_text',
    false,
    'sec_settlement',
    'Settlement & Clearance Notes',
    'مکمل تصفیہ و خصوصی وضاحت',
    {
      default_value:
        'فریقین کے مابین تمام سابقہ مالی، جائیدادی اور تقسیم سے متعلق معاملات مکمل طور پر طے و بے باق ہو چکے ہیں',
      placeholder:
        'e.g. All financial, property, and partition accounts among all parties stand fully cleared',
      placeholder_ur: 'مثلاً: فریقین کے مابین کوئی رقم یا دعویٰ بقایا نہیں ہے',
    }
  ),

  // Attesting Witnesses
  f(
    'pm_fp_w1_name',
    'witness1_name',
    'Witness 1 Full Name',
    'گواہ نمبر 1 کا پورا نام',
    'name',
    true,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w1_father',
    'witness1_father',
    'Witness 1 Father Name',
    'گواہ نمبر 1 ولدیت',
    'father_name',
    true,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w1_cnic',
    'witness1_cnic',
    'Witness 1 CNIC Number',
    'گواہ نمبر 1 شناختی کارڈ نمبر',
    'cnic',
    true,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w1_address',
    'witness1_address',
    'Witness 1 Address / Residence',
    'گواہ نمبر 1 سکنہ / پتہ',
    'address',
    false,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w2_name',
    'witness2_name',
    'Witness 2 Full Name',
    'گواہ نمبر 2 کا پورا نام',
    'name',
    true,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w2_father',
    'witness2_father',
    'Witness 2 Father Name',
    'گواہ نمبر 2 ولدیت',
    'father_name',
    true,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w2_cnic',
    'witness2_cnic',
    'Witness 2 CNIC Number',
    'گواہ نمبر 2 شناختی کارڈ نمبر',
    'cnic',
    true,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
  f(
    'pm_fp_w2_address',
    'witness2_address',
    'Witness 2 Address / Residence',
    'گواہ نمبر 2 سکنہ / پتہ',
    'address',
    false,
    'sec_witnesses',
    'Attesting Witnesses (2 Required)',
    'گواہان کی تفصیلات (2 گواہان)'
  ),
];

const DEFAULT_BODY_UR = buildDynamicPartitionDraftText({}, 'ur');
const DEFAULT_BODY_EN = buildDynamicPartitionDraftText({}, 'en');

const VARIANTS: PropertyTemplateVariant[] = [
  {
    id: `${PARTITION_TEMPLATE_ID}::ur`,
    label: 'Mutual Property Partition & Settlement Agreement (2 to 12 Parties) — Urdu Legal Draft',
    label_ur: 'معاہدہ تقسیم جائیداد و اقرار نامہ باہمی رضامندی (2 تا 12 فریقین) — مکمل اردو قانونی مسودہ',
    language: 'ur',
    body_text: DEFAULT_BODY_UR,
    is_default: true,
  },
  {
    id: `${PARTITION_TEMPLATE_ID}::en`,
    label: 'Mutual Property Partition & Settlement Agreement (2 to 12 Parties) — English Legal Draft',
    label_ur: 'معاہدہ تقسیم جائیداد و اقرار نامہ باہمی رضامندی (2 تا 12 فریقین) — مکمل انگریزی قانونی مسودہ',
    language: 'en',
    body_text: DEFAULT_BODY_EN,
    is_default: false,
  },
];

export const FOUR_PARTY_PROPERTY_PARTITION_TEMPLATE: LegalFormTemplate = {
  id: PARTITION_TEMPLATE_ID,
  category_id: 'cat-property',
  subcategory_id: '',
  title: 'Mutual Property Partition & Settlement Agreement (Flexible Multi-Party)',
  title_ur: 'معاہدہ تقسیم جائیداد و اقرار نامہ باہمی رضامندی (2 یا زائد فریقین)',
  description:
    'Flexible multi-party mutual property partition and settlement agreement supporting 2 to 12 parties and 1 to 12 houses/shops/properties with dynamic add/remove controls, complete four-sided boundaries (Hadood Arba), exclusive ownership allotment, relinquishment of claims, non-interference, accounts clearance, signatures, and witnesses.',
  description_ur:
    '2 تا 12 فریقین اور 1 تا 12 مکانات/دکانوں/جائیدادوں کی باہمی رضامندی سے حتمی تقسیم کا مکمل ڈائنامک معاہدہ — ضرورت کے مطابق فریقین اور جائیدادوں کی تعداد کم یا زیادہ کرنے کی سہولت، ہر مکان کا رقبہ و حدود اربعہ (شمال، جنوب، مشرق، مغرب)، مکمل حقِ ملکیت و قبضہ، دستبرداری از دعویٰ، عدم مداخلت، تصفیہ حسابات، دستخط اور گواہان سمیت۔',
  language: 'ur',
  version: 2,
  is_active: true,
  workflow_status: 'published',
  created_by_admin: true,
  shared_with_guests: false,
  shared_with_normal_users: true,
  shared_with_vendors: true,
  allow_pdf_download: true,
  allow_print: true,
  allow_saved_documents: true,
  fixed_legal_text: DEFAULT_BODY_UR,
  body_template_ur: DEFAULT_BODY_UR,
  body_template_en: DEFAULT_BODY_EN,
  default_template_lang: 'ur',
  template_variants: VARIANTS,
  fields: PARTITION_BASE_FIELDS,
  is_property_module: true,
  property_category_ids: ['prop-residential', 'prop-commercial', 'prop-mixed-use', 'prop-other-special'],
  property_group: 'C',
  serial_code: 'PM-C10',
  display_order: 59,
};
