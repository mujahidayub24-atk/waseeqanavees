export type MarlaStandard = 272 | 272.25 | 250 | 225;

export const MARLA_STANDARDS: readonly MarlaStandard[] = [272, 272.25, 250, 225] as const;

export type TaxRegion = 'rural' | 'urban';
export type FilerStatus = 'filer' | 'non_filer' | 'custom';
export type PlraMode = 'standard' | 'custom';

export interface RegistryTaxInput {
  price: number;
  region: TaxRegion;
  buyerStatus: FilerStatus;
  buyerCustomRate: number;
  sellerEnabled: boolean;
  sellerStatus: FilerStatus;
  sellerCustomRate: number;
  plraMode: PlraMode;
  plraCustomFee: number;
  moawinEnabled: boolean;
  moawinFee: number;
}

export interface RegistryTaxResult {
  price: number;
  stampDuty: number;
  tmaTax: number;
  buyerRatePct: number;
  buyerRateLabelUr: string;
  buyerRateLabelEn: string;
  buyerTax: number;
  regFee: number;
  plraFee: number;
  plraLabelUr: string;
  plraLabelEn: string;
  plraBadgeUr: string;
  plraBadgeEn: string;
  moawinFee: number;
  buyerTotal: number;
  sellerRatePct: number;
  sellerRateLabelUr: string;
  sellerRateLabelEn: string;
  sellerTax: number;
  sellerTotal: number;
  grandTotal: number;
}

export interface KmfParts {
  k: number;
  m: number;
  f: number;
  fCents: number;
  totalCents: number;
  totalSqFt: number;
}

export interface LandAreaConversionResult {
  standard: MarlaStandard;
  totalSqFt: number;
  parts: KmfParts;
  totalMarlas: number;
  totalKanals: number;
  totalAcresStandard: number;
  totalAcresRevenue: number;
  totalSqYards: number;
  totalSqMeters: number;
  totalSarsahi: number;
  totalKaramSq: number;
}

export interface KhataShareResult {
  standard: MarlaStandard;
  totalSqFt: number;
  totalShares: number;
  holderShares: number;
  ratio: number;
  ratioPct: number;
  holderSqFt: number;
  remSqFt: number;
  holderParts: KmfParts;
  remParts: KmfParts;
  holderSarsahi: number;
  isOverflow: boolean;
}

export type ShariaRelation = 'بیوہ' | 'شوہر' | 'والد' | 'والدہ' | 'پسر' | 'دختر';

export interface ShariaHeirInput {
  id?: string;
  name: string;
  relation: ShariaRelation;
}

export type ShariaBaseOption = 'auto' | '240' | '2880' | '100';

export interface ShariaFraction {
  n: number;
  d: number;
}

export interface ShariaCalculatedRow {
  index: number;
  name: string;
  isPlaceholder: boolean;
  relation: ShariaRelation;
  eachFrac: ShariaFraction;
  ratio: number;
  percent: number;
  sihamValue: number;
  sihamDisplay: string;
  sqftCents: number;
  sqft: number;
  kmf: KmfParts;
  cashPkr: number;
}

export interface ShariaInheritanceInput {
  k: number;
  m: number;
  f: number;
  cashTotal: number;
  gender: 'male' | 'female';
  baseOpt: ShariaBaseOption;
  heirs: ShariaHeirInput[];
  standard: MarlaStandard;
}

export interface ShariaInheritanceResult {
  standard: MarlaStandard;
  totalSqFt: number;
  cashTotal: number;
  hasCash: boolean;
  makhraj: number;
  rows: ShariaCalculatedRow[];
  totalRatio: number;
  totalFracDisplay: string;
  totalPctDisplay: string;
  totalSihamDisplay: string;
  totalReconciledSqFt: number;
  totalReconciledKmf: KmfParts;
  totalReconciledCash: number;
  mismatchWarningUr: string | null;
  mismatchWarningEn: string | null;
  raddOrAwlNoteUr: string | null;
  raddOrAwlNoteEn: string | null;
}

export function formatAreaFeet(v: number): string {
  const safe = Number.isFinite(v) ? v : 0;
  const rounded = Math.round(safe * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : String(Number(rounded.toFixed(2)));
}

export function formatSqFtValue(v: number): string {
  const safe = Number.isFinite(v) ? v : 0;
  const rounded = Math.round(safe * 100) / 100;
  return Number.isInteger(rounded)
    ? rounded.toLocaleString('en-US')
    : rounded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function sqFtToKmfParts(sqft: number, standard: MarlaStandard = 272): KmfParts {
  const safe = Math.max(0, Number.isFinite(sqft) ? sqft : 0);
  const totalCents = Math.round(safe * 100);
  const stdCents = Math.round(standard * 100);
  const kanalCents = 20 * stdCents;
  const k = Math.floor(totalCents / kanalCents);
  const remAfterK = totalCents % kanalCents;
  const m = Math.floor(remAfterK / stdCents);
  const fCents = remAfterK % stdCents;
  return {
    k,
    m,
    f: fCents / 100,
    fCents,
    totalCents,
    totalSqFt: totalCents / 100,
  };
}

export function kmfToSqFt(k: number, m: number, f: number, standard: MarlaStandard = 272): number {
  const safeK = Math.max(0, Number.isFinite(k) ? k : 0);
  const safeM = Math.max(0, Number.isFinite(m) ? m : 0);
  const safeF = Math.max(0, Number.isFinite(f) ? f : 0);
  return safeK * 20 * standard + safeM * standard + safeF;
}

/**
 * Hamilton / Largest-Remainder method so sum of row values ALWAYS equals exact total (0 shortfall).
 */
export function reconcileTotalToRows(
  totalValueCents: number,
  exactItems: Array<{ rawCents: number; active: boolean }>
): number[] {
  if (!exactItems || exactItems.length === 0) return [];
  const floors = exactItems.map((item) => Math.floor(item.rawCents + 1e-9));
  let diff = totalValueCents - floors.reduce((a, b) => a + b, 0);
  if (diff !== 0) {
    const order = exactItems
      .map((item, idx) => ({ idx, frac: item.rawCents - floors[idx] }))
      .filter((o) => exactItems[o.idx].active)
      .sort((a, b) => (diff > 0 ? b.frac - a.frac : a.frac - b.frac));
    let ptr = 0;
    while (diff !== 0 && order.length > 0) {
      const targetIdx = order[ptr % order.length].idx;
      if (diff > 0) {
        floors[targetIdx] += 1;
        diff -= 1;
      } else if (floors[targetIdx] > 0) {
        floors[targetIdx] -= 1;
        diff += 1;
      }
      ptr++;
      if (ptr > order.length * 4 && diff < 0) break;
    }
  }
  return floors;
}

export function calculateRegistryTaxes(input: RegistryTaxInput): RegistryTaxResult {
  const price = Math.max(0, Number.isFinite(input.price) ? input.price : 0);

  // 1. Stamp Duty 1.5% (Punjab e-Stamp updated rate)
  const stampDuty = Math.round(price * 0.015);

  // 2. District Council / TMA 1%
  const tmaTax = Math.round(price * 0.01);

  // 3. Buyer Withholding Tax (FBR Section 236K)
  let buyerRatePct = 1.25;
  let buyerRateLabelUr = 'فائلر 1.25%';
  let buyerRateLabelEn = 'Filer 1.25%';
  if (input.buyerStatus === 'non_filer') {
    buyerRatePct = 10.5;
    buyerRateLabelUr = 'نان فائلر 10.5%';
    buyerRateLabelEn = 'Non-Filer 10.5%';
  } else if (input.buyerStatus === 'custom') {
    buyerRatePct = Math.max(0, Number.isFinite(input.buyerCustomRate) ? input.buyerCustomRate : 0);
    buyerRateLabelUr = `کسٹم ${buyerRatePct}%`;
    buyerRateLabelEn = `Custom ${buyerRatePct}%`;
  }
  const buyerTax = Math.round(price * (buyerRatePct / 100));

  // 4. Registration Fee 1% (clamped between Rs. 500 and Rs. 50,000 when price > 0)
  const regFee = price > 0 ? Math.round(Math.min(Math.max(price * 0.01, 500), 50000)) : 0;

  // 5. PLRA Service Charges (0.1% of property value, min Rs. 3,600, capped at 50 lac => max Rs. 5,000)
  let plraFee = 0;
  let plraLabelUr = 'پی ایل آر اے سروس چارجز (0.1% — حد 50 لاکھ تک):';
  let plraLabelEn = 'PLRA Service Charges (0.1% — Capped at 5M):';
  let plraBadgeUr = 'حد 50 لاکھ (زیادہ سے زیادہ 5,000)';
  let plraBadgeEn = 'Cap 5M (Max Rs. 5,000)';

  if (input.plraMode === 'custom') {
    plraFee = Math.round(Math.max(0, Number.isFinite(input.plraCustomFee) ? input.plraCustomFee : 0));
    plraLabelUr = 'پی ایل آر اے سروس چارجز (کسٹم رقم):';
    plraLabelEn = 'PLRA Service Charges (Custom Amount):';
    plraBadgeUr = 'کسٹم فیس فعال';
    plraBadgeEn = 'Custom Fee Active';
  } else if (price > 0) {
    const cappedPlraBase = Math.min(price, 5000000);
    plraFee = Math.min(Math.max(Math.round(cappedPlraBase * 0.001), 3600), 5000);
    if (price > 5000000) {
      plraLabelUr = 'پی ایل آر اے سروس چارجز (50 لاکھ حد پر فکس):';
      plraLabelEn = 'PLRA Service Charges (Fixed at 5M Cap):';
      plraBadgeUr = '50 لاکھ سے اوپر Rs. 5,000 فکس';
      plraBadgeEn = 'Fixed Rs. 5,000 above 5M';
    } else if (price <= 3600000) {
      plraLabelUr = 'پی ایل آر اے سروس چارجز (کم از کم مقررہ چالان):';
      plraLabelEn = 'PLRA Service Charges (Minimum Fee Slab):';
      plraBadgeUr = 'کم از کم Rs. 3,600';
      plraBadgeEn = 'Minimum Rs. 3,600';
    } else {
      plraLabelUr = 'پی ایل آر اے سروس چارجز (0.1% مالیت):';
      plraLabelEn = 'PLRA Service Charges (0.1% Valuation):';
      plraBadgeUr = '0.1% لاگو (حد 50 لاکھ)';
      plraBadgeEn = '0.1% Applied (Cap 5M)';
    }
  }

  // 6. Arazi Moawin Fee
  const moawinFee = input.moawinEnabled
    ? Math.round(Math.max(0, Number.isFinite(input.moawinFee) ? input.moawinFee : 0))
    : 0;

  const buyerTotal = stampDuty + tmaTax + buyerTax + regFee + plraFee + moawinFee;

  // 7. Seller Withholding Tax (FBR Section 236C)
  let sellerRatePct = 0;
  let sellerRateLabelUr = 'غیر فعال';
  let sellerRateLabelEn = 'Disabled';
  let sellerTax = 0;

  if (input.sellerEnabled) {
    if (input.sellerStatus === 'filer') {
      sellerRatePct = 2.75;
      sellerRateLabelUr = 'فائلر 2.75%';
      sellerRateLabelEn = 'Filer 2.75%';
    } else if (input.sellerStatus === 'non_filer') {
      sellerRatePct = 11.5;
      sellerRateLabelUr = 'نان فائلر 11.5%';
      sellerRateLabelEn = 'Non-Filer 11.5%';
    } else {
      sellerRatePct = Math.max(0, Number.isFinite(input.sellerCustomRate) ? input.sellerCustomRate : 0);
      sellerRateLabelUr = `کسٹم ${sellerRatePct}%`;
      sellerRateLabelEn = `Custom ${sellerRatePct}%`;
    }
    sellerTax = Math.round(price * (sellerRatePct / 100));
  }

  const sellerTotal = sellerTax;
  const grandTotal = buyerTotal + sellerTotal;

  return {
    price,
    stampDuty,
    tmaTax,
    buyerRatePct,
    buyerRateLabelUr,
    buyerRateLabelEn,
    buyerTax,
    regFee,
    plraFee,
    plraLabelUr,
    plraLabelEn,
    plraBadgeUr,
    plraBadgeEn,
    moawinFee,
    buyerTotal,
    sellerRatePct,
    sellerRateLabelUr,
    sellerRateLabelEn,
    sellerTax,
    sellerTotal,
    grandTotal,
  };
}

export function convertLandArea(
  rawTotalSqFt: number,
  standard: MarlaStandard = 272
): LandAreaConversionResult {
  const parts = sqFtToKmfParts(rawTotalSqFt, standard);
  const totalSqFt = parts.totalSqFt;
  return {
    standard,
    totalSqFt,
    parts,
    totalMarlas: totalSqFt / standard,
    totalKanals: totalSqFt / (20 * standard),
    totalAcresStandard: totalSqFt / 43560,
    totalAcresRevenue: totalSqFt / (160 * standard),
    totalSqYards: totalSqFt / 9,
    totalSqMeters: totalSqFt / 10.7639104,
    totalSarsahi: (totalSqFt / standard) * 9,
    totalKaramSq: totalSqFt / 30.25,
  };
}

export function calculateKhataShare(
  totalK: number,
  totalM: number,
  totalF: number,
  totalSharesInput: number,
  holderSharesInput: number,
  standard: MarlaStandard = 272
): KhataShareResult {
  const totalSqFt = kmfToSqFt(totalK, totalM, totalF, standard);
  const totalCents = Math.round(totalSqFt * 100);
  const totalShares = Math.max(0.0001, Number.isFinite(totalSharesInput) ? totalSharesInput : 1);
  const holderShares = Math.max(0, Number.isFinite(holderSharesInput) ? holderSharesInput : 0);
  const ratio = holderShares / totalShares;
  const isOverflow = ratio > 1;

  let holderCents: number;
  let remCents: number;

  if (!isOverflow) {
    const rec = reconcileTotalToRows(totalCents, [
      { rawCents: totalCents * ratio, active: holderShares > 0 },
      { rawCents: totalCents * (1 - ratio), active: totalShares - holderShares > 0 },
    ]);
    holderCents = rec[0] ?? 0;
    remCents = rec[1] ?? 0;
  } else {
    holderCents = Math.round(totalCents * ratio);
    remCents = 0;
  }

  const holderSqFt = holderCents / 100;
  const remSqFt = remCents / 100;

  return {
    standard,
    totalSqFt: totalCents / 100,
    totalShares,
    holderShares,
    ratio,
    ratioPct: ratio * 100,
    holderSqFt,
    remSqFt,
    holderParts: sqFtToKmfParts(holderSqFt, standard),
    remParts: sqFtToKmfParts(remSqFt, standard),
    holderSarsahi: (holderSqFt / standard) * 9,
    isOverflow,
  };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}

function makeFrac(n: number, d: number): ShariaFraction {
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function addFrac(a: ShariaFraction, b: ShariaFraction): ShariaFraction {
  return makeFrac(a.n * b.d + b.n * a.d, a.d * b.d);
}

function subFrac(a: ShariaFraction, b: ShariaFraction): ShariaFraction {
  return makeFrac(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function normalizeShariaRelation(rel?: string): ShariaRelation {
  const r = (rel || '').trim();
  if (r.includes('بیوہ') || r.toLowerCase().includes('widow')) return 'بیوہ';
  if (r.includes('شوہر') || r.toLowerCase().includes('husband')) return 'شوہر';
  if (r === 'والد' || r.includes('باپ') || r.toLowerCase().includes('father')) return 'والد';
  if (r === 'والدہ' || r.includes('ماں') || r.toLowerCase().includes('mother')) return 'والدہ';
  if (r.includes('دختر') || r.includes('بیٹی') || r.toLowerCase().includes('daughter')) return 'دختر';
  return 'پسر';
}

export function getShariaRelationLabel(rel: ShariaRelation, isUrdu: boolean): string {
  if (isUrdu) {
    if (rel === 'پسر') return 'پسر / بیٹا';
    if (rel === 'دختر') return 'دختر / بیٹی';
    return rel;
  }
  switch (rel) {
    case 'بیوہ':
      return 'Widow';
    case 'شوہر':
      return 'Husband';
    case 'والد':
      return 'Father';
    case 'والدہ':
      return 'Mother';
    case 'پسر':
      return 'Son';
    case 'دختر':
      return 'Daughter';
  }
}

export function calculateShariaInheritance(
  input: ShariaInheritanceInput
): ShariaInheritanceResult {
  const totalSqFt = kmfToSqFt(input.k, input.m, input.f, input.standard);
  const cashTotal = Math.max(0, Number.isFinite(input.cashTotal) ? input.cashTotal : 0);
  const hasCash = cashTotal > 0;

  let widows = 0;
  let husbands = 0;
  let fathers = 0;
  let mothers = 0;
  let sons = 0;
  let daughters = 0;

  let mismatchWarningUr: string | null = null;
  let mismatchWarningEn: string | null = null;

  input.heirs.forEach((h) => {
    if (h.relation === 'بیوہ') {
      if (input.gender === 'male') widows++;
      else {
        mismatchWarningUr =
          'توجہ: میت کی جنس "مرحومہ (عورت)" منتخب ہے جبکہ فہرست میں "بیوہ" شامل ہے۔ براہ کرم جنس یا رشتہ درست کریں۔';
        mismatchWarningEn =
          'Notice: Deceased gender is Female while Widow is listed. Please correct gender or relation.';
      }
    } else if (h.relation === 'شوہر') {
      if (input.gender === 'female') husbands++;
      else {
        mismatchWarningUr =
          'توجہ: میت کی جنس "مرحوم (مرد)" منتخب ہے جبکہ فہرست میں "شوہر" شامل ہے۔ براہ کرم جنس یا رشتہ درست کریں۔';
        mismatchWarningEn =
          'Notice: Deceased gender is Male while Husband is listed. Please correct gender or relation.';
      }
    } else if (h.relation === 'والد') {
      fathers++;
    } else if (h.relation === 'والدہ') {
      mothers++;
    } else if (h.relation === 'پسر') {
      sons++;
    } else if (h.relation === 'دختر') {
      daughters++;
    }
  });

  if (widows > 4) {
    mismatchWarningUr = 'توجہ: شرعاً بیوہ کی زیادہ سے زیادہ تعداد 4 ہو سکتی ہے۔';
    mismatchWarningEn = 'Notice: Maximum permissible count of widows is 4.';
  }
  if (husbands > 1) {
    mismatchWarningUr = 'توجہ: ایک وقت میں شوہر کی تعداد 1 ہو سکتی ہے۔';
    mismatchWarningEn = 'Notice: Husband count cannot exceed 1.';
  }
  if (fathers > 1 || mothers > 1) {
    mismatchWarningUr = 'توجہ: والد اور والدہ کی تعداد 1 سے زائد نہیں ہو سکتی۔';
    mismatchWarningEn = 'Notice: Father and Mother counts cannot exceed 1 each.';
  }

  const effectiveWidows = input.gender === 'male' ? widows : 0;
  const effectiveHusbands = input.gender === 'female' ? husbands : 0;
  const fatherAlive = fathers > 0;
  const motherAlive = mothers > 0;
  const hasChildren = sons + daughters > 0;

  let spouseFrac = makeFrac(0, 1);
  if (effectiveWidows > 0) spouseFrac = hasChildren ? makeFrac(1, 8) : makeFrac(1, 4);
  else if (effectiveHusbands > 0) spouseFrac = hasChildren ? makeFrac(1, 4) : makeFrac(1, 2);

  let motherFrac = makeFrac(0, 1);
  let fatherFixedFrac = makeFrac(0, 1);

  if (motherAlive) {
    if (hasChildren) {
      motherFrac = makeFrac(1, 6);
    } else if (fatherAlive && (effectiveWidows > 0 || effectiveHusbands > 0)) {
      const remAfterSpouse = subFrac(makeFrac(1, 1), spouseFrac);
      motherFrac = makeFrac(remAfterSpouse.n, remAfterSpouse.d * 3);
    } else {
      motherFrac = makeFrac(1, 3);
    }
  }

  if (fatherAlive) {
    fatherFixedFrac = hasChildren ? makeFrac(1, 6) : makeFrac(0, 1);
  }

  let daughtersFixedFrac = makeFrac(0, 1);
  if (sons === 0 && daughters > 0) {
    daughtersFixedFrac = daughters === 1 ? makeFrac(1, 2) : makeFrac(2, 3);
  }

  const assignedFixed = addFrac(
    addFrac(spouseFrac, motherFrac),
    addFrac(fatherFixedFrac, daughtersFixedFrac)
  );
  let remainder = subFrac(makeFrac(1, 1), assignedFixed);

  let sonsTotalFrac = makeFrac(0, 1);
  let daughtersTotalFrac = daughtersFixedFrac;
  let fatherResidueFrac = makeFrac(0, 1);

  if (remainder.n > 0) {
    if (sons > 0) {
      const totalParts = sons * 2 + daughters;
      sonsTotalFrac = makeFrac(remainder.n * (sons * 2), remainder.d * totalParts);
      daughtersTotalFrac = makeFrac(remainder.n * daughters, remainder.d * totalParts);
      remainder = makeFrac(0, 1);
    } else if (fatherAlive) {
      fatherResidueFrac = remainder;
      remainder = makeFrac(0, 1);
    }
  }

  const fatherTotalFrac = addFrac(fatherFixedFrac, fatherResidueFrac);
  const groupFracs: Partial<Record<ShariaRelation, { totalFrac: ShariaFraction; count: number }>> = {};

  if (effectiveWidows > 0) groupFracs['بیوہ'] = { totalFrac: spouseFrac, count: effectiveWidows };
  if (effectiveHusbands > 0) groupFracs['شوہر'] = { totalFrac: spouseFrac, count: effectiveHusbands };
  if (fatherAlive) groupFracs['والد'] = { totalFrac: fatherTotalFrac, count: fathers };
  if (motherAlive) groupFracs['والدہ'] = { totalFrac: motherFrac, count: mothers };
  if (sons > 0) groupFracs['پسر'] = { totalFrac: sonsTotalFrac, count: sons };
  if (daughters > 0) groupFracs['دختر'] = { totalFrac: daughtersTotalFrac, count: daughters };

  const groupKeys = Object.keys(groupFracs) as ShariaRelation[];
  const totalSum = groupKeys.reduce(
    (acc, key) => addFrac(acc, groupFracs[key]!.totalFrac),
    makeFrac(0, 1)
  );

  let raddOrAwlNoteUr: string | null = null;
  let raddOrAwlNoteEn: string | null = null;

  if (totalSum.n > 0 && totalSum.n !== totalSum.d) {
    const isAwl = totalSum.n > totalSum.d;
    const onlySpouse = groupKeys.every((key) => key === 'بیوہ' || key === 'شوہر');

    if (isAwl) {
      raddOrAwlNoteUr = `عول (Awl) لاگو ہوا — مجموعی حصص ${totalSum.n}/${totalSum.d} کو متناسب تقسیم کیا گیا ہے۔`;
      raddOrAwlNoteEn = `Awl applied — total shares ${totalSum.n}/${totalSum.d} scaled proportionally to 1.`;
      groupKeys.forEach((key) => {
        const tf = groupFracs[key]!.totalFrac;
        groupFracs[key]!.totalFrac = makeFrac(tf.n * totalSum.d, tf.d * totalSum.n);
      });
    } else if (onlySpouse) {
      raddOrAwlNoteUr = `صرف شریکِ حیات موجود ہے (${totalSum.n}/${totalSum.d})، باقی حصہ عصبہ / ذوی الارحام میں جائے گا۔`;
      raddOrAwlNoteEn = `Only spouse exists (${totalSum.n}/${totalSum.d}); remaining estate goes to distant residuaries (Asaba / Dhawil Arham).`;
    } else {
      raddOrAwlNoteUr = 'رد (Radd) لاگو ہوا — بچ جانے والا حصہ غیر زوجین ورثاء میں متناسب تقسیم کر دیا گیا۔';
      raddOrAwlNoteEn = 'Radd applied — remainder redistributed proportionally among non-spouse blood heirs.';
      const nonSpouseKeys = groupKeys.filter((key) => key !== 'بیوہ' && key !== 'شوہر');
      if (nonSpouseKeys.length > 0) {
        const remNonSpouse = subFrac(makeFrac(1, 1), spouseFrac);
        const nonSpouseSum = nonSpouseKeys.reduce(
          (acc, key) => addFrac(acc, groupFracs[key]!.totalFrac),
          makeFrac(0, 1)
        );
        nonSpouseKeys.forEach((key) => {
          const tf = groupFracs[key]!.totalFrac;
          groupFracs[key]!.totalFrac = makeFrac(
            tf.n * remNonSpouse.n * nonSpouseSum.d,
            tf.d * remNonSpouse.d * nonSpouseSum.n
          );
        });
      }
    }
  }

  let commonDen = 1;
  const individualBase = input.heirs.map((h, idx) => {
    const grp = groupFracs[h.relation];
    let eachFrac = makeFrac(0, 1);
    if (grp && grp.count > 0 && grp.totalFrac.n > 0) {
      eachFrac = makeFrac(grp.totalFrac.n, grp.totalFrac.d * grp.count);
      commonDen = lcm(commonDen, eachFrac.d);
    }
    const cleanName = (h.name || '').trim();
    return {
      index: idx + 1,
      name: cleanName || `وارث نمبر ${idx + 1}`,
      isPlaceholder: !cleanName,
      relation: h.relation,
      eachFrac,
    };
  });

  const makhraj = input.baseOpt === 'auto' ? commonDen : parseInt(input.baseOpt, 10);

  let totalRatio = 0;
  individualBase.forEach((r) => {
    totalRatio += r.eachFrac.n > 0 ? r.eachFrac.n / r.eachFrac.d : 0;
  });

  const exactTargetSqFt = totalSqFt * totalRatio;
  const targetTotalCents = Math.round(exactTargetSqFt * 100);
  const reconciledCents = reconcileTotalToRows(
    targetTotalCents,
    individualBase.map((r) => {
      const ratioEach = r.eachFrac.n > 0 ? r.eachFrac.n / r.eachFrac.d : 0;
      return { rawCents: totalSqFt * ratioEach * 100, active: ratioEach > 0 };
    })
  );

  const targetTotalCash = hasCash ? Math.round(cashTotal * totalRatio) : 0;
  const reconciledCash = hasCash
    ? reconcileTotalToRows(
        targetTotalCash,
        individualBase.map((r) => {
          const ratioEach = r.eachFrac.n > 0 ? r.eachFrac.n / r.eachFrac.d : 0;
          return { rawCents: cashTotal * ratioEach, active: ratioEach > 0 };
        })
      )
    : [];

  const rows: ShariaCalculatedRow[] = individualBase.map((r, idx) => {
    const ratio = r.eachFrac.n > 0 ? r.eachFrac.n / r.eachFrac.d : 0;
    const sihamValue = ratio * makhraj;
    const sihamDisplay = input.baseOpt === 'auto' ? String(Math.round(sihamValue)) : sihamValue.toFixed(2);
    const sqftCents = reconciledCents[idx] || 0;
    const sqft = ratio > 0 ? sqftCents / 100 : 0;
    return {
      index: r.index,
      name: r.name,
      isPlaceholder: r.isPlaceholder,
      relation: r.relation,
      eachFrac: r.eachFrac,
      ratio,
      percent: ratio * 100,
      sihamValue,
      sihamDisplay,
      sqftCents,
      sqft,
      kmf: sqFtToKmfParts(sqft, input.standard),
      cashPkr: hasCash ? reconciledCash[idx] || 0 : 0,
    };
  });

  const sumReconciledCents = reconciledCents.reduce((a, b) => a + b, 0);
  const totalReconciledSqFt = totalRatio > 0 ? sumReconciledCents / 100 : 0;
  const totalReconciledCash = reconciledCash.reduce((a, b) => a + b, 0);

  return {
    standard: input.standard,
    totalSqFt,
    cashTotal,
    hasCash,
    makhraj,
    rows,
    totalRatio,
    totalFracDisplay:
      Math.abs(totalRatio - 1) < 1e-6 ? '1 / 1' : `${totalSum.n} / ${totalSum.d}`,
    totalPctDisplay: `${(totalRatio * 100).toFixed(2)}%`,
    totalSihamDisplay:
      input.baseOpt === 'auto'
        ? String(Math.round(totalRatio * makhraj))
        : (totalRatio * makhraj).toFixed(2),
    totalReconciledSqFt,
    totalReconciledKmf: sqFtToKmfParts(totalReconciledSqFt, input.standard),
    totalReconciledCash,
    mismatchWarningUr,
    mismatchWarningEn,
    raddOrAwlNoteUr,
    raddOrAwlNoteEn,
  };
}
