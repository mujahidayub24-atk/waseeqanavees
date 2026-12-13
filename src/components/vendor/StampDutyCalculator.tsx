import React, { useMemo, useState } from 'react';
import jsPDF from 'jspdf';
import {
  numberToEnglishWordsPak,
  numberToUrduWordsPak,
} from '../../services/numberToWords';
import { RevenueCalculatorWorkspace } from '../calculator/RevenueCalculatorWorkspace';
import {
  Calculator,
  Copy,
  Check,
  Printer,
  RotateCcw,
  Info,
  Scale,
  Ruler,
  Users,
  Receipt,
  Download,
  MessageCircle,
  X,
} from 'lucide-react';

interface StampDutyCalculatorProps {
  lang: 'ur' | 'en';
  chamberName?: string;
  chamberPhone?: string;
  chamberAddress?: string;
}

type CalculatorEngineSuite = 'revenue_suite' | 'provincial_deeds';
type CalculatorModeTab = 'stamp_duty' | 'area_converter' | 'inheritance';

type ProvinceKey = 'punjab' | 'sindh' | 'kpk' | 'islamabad' | 'balochistan';
type DeedCalcType =
  | 'sale_deed'
  | 'hibah_blood'
  | 'hibah_non_blood'
  | 'rent_lease'
  | 'power_of_attorney'
  | 'mortgage'
  | 'private_agreement';

interface ProvinceRates {
  labelEn: string;
  labelUr: string;
  saleStampPct: number;
  saleTownPct: number;
  saleRegPct: number;
  saleCvtPct: number;
  hibahBloodFixedPkr: number;
  hibahNonBloodPct: number;
  mortgagePct: number;
  poaFixedPkr: number;
  rentAnnualPct: number;
}

const PROVINCE_CONFIG: Record<ProvinceKey, ProvinceRates> = {
  punjab: {
    labelEn: 'Punjab (PLRA / e-Stamp)',
    labelUr: 'پنجاب (پنجاب لینڈ ریکارڈ / ای اسٹامپ)',
    saleStampPct: 1.0,
    saleTownPct: 1.0,
    saleRegPct: 0.5,
    saleCvtPct: 0.0,
    hibahBloodFixedPkr: 1200,
    hibahNonBloodPct: 2.0,
    mortgagePct: 0.25,
    poaFixedPkr: 1500,
    rentAnnualPct: 1.0,
  },
  sindh: {
    labelEn: 'Sindh (BOR / e-Stamp)',
    labelUr: 'سندھ (بورڈ آف ریونیو / ای اسٹامپ)',
    saleStampPct: 2.0,
    saleTownPct: 0.5,
    saleRegPct: 1.0,
    saleCvtPct: 0.0,
    hibahBloodFixedPkr: 2000,
    hibahNonBloodPct: 2.0,
    mortgagePct: 0.5,
    poaFixedPkr: 2000,
    rentAnnualPct: 1.0,
  },
  kpk: {
    labelEn: 'Khyber Pakhtunkhwa (KPK)',
    labelUr: 'خیبر پختونخوا (کے پی کے)',
    saleStampPct: 2.0,
    saleTownPct: 1.0,
    saleRegPct: 0.5,
    saleCvtPct: 0.0,
    hibahBloodFixedPkr: 1500,
    hibahNonBloodPct: 2.0,
    mortgagePct: 0.25,
    poaFixedPkr: 1200,
    rentAnnualPct: 1.0,
  },
  islamabad: {
    labelEn: 'Islamabad (ICT / CDA)',
    labelUr: 'اسلام آباد (آئی سی ٹی / سی ڈی اے)',
    saleStampPct: 2.0,
    saleTownPct: 0.0,
    saleRegPct: 1.0,
    saleCvtPct: 1.0,
    hibahBloodFixedPkr: 2000,
    hibahNonBloodPct: 2.0,
    mortgagePct: 0.5,
    poaFixedPkr: 2000,
    rentAnnualPct: 1.0,
  },
  balochistan: {
    labelEn: 'Balochistan',
    labelUr: 'بلوچستان',
    saleStampPct: 2.0,
    saleTownPct: 0.5,
    saleRegPct: 0.5,
    saleCvtPct: 0.0,
    hibahBloodFixedPkr: 1200,
    hibahNonBloodPct: 2.0,
    mortgagePct: 0.25,
    poaFixedPkr: 1200,
    rentAnnualPct: 1.0,
  },
};

type AreaUnit = 'marla' | 'kanal' | 'acre' | 'sqft' | 'sqm' | 'gaz' | 'sarsahi' | 'karam_sq';
type MarlaStandard = 272.25 | 225 | 250;

interface InheritanceRow {
  key: string;
  labelEn: string;
  labelUr: string;
  count: number;
  basisEn: string;
  basisUr: string;
  totalShareRatio: number;
  totalPkr: number;
  perPersonPkr: number;
  totalMarlas: number;
  perPersonMarlas: number;
}

const formatNum = (n: number, maxDecimals = 4): string => {
  if (!Number.isFinite(n)) return '0';
  return n.toLocaleString(undefined, { maximumFractionDigits: maxDecimals });
};

export const StampDutyCalculator: React.FC<StampDutyCalculatorProps> = ({
  lang,
  chamberName,
  chamberPhone,
  chamberAddress,
}) => {
  const isUrdu = lang === 'ur';
  const [suiteMode, setSuiteMode] = useState<CalculatorEngineSuite>('revenue_suite');
  const [activeTab, setActiveTab] = useState<CalculatorModeTab>('stamp_duty');

  // --- Tab 1: Stamp Duty State ---
  const [province, setProvince] = useState<ProvinceKey>('punjab');
  const [deedType, setDeedType] = useState<DeedCalcType>('sale_deed');
  const [propertyValue, setPropertyValue] = useState<number>(5000000);
  const [monthlyRent, setMonthlyRent] = useState<number>(50000);
  const [leaseMonths, setLeaseMonths] = useState<number>(11);
  const [areaLocality, setAreaLocality] = useState<'urban' | 'rural'>('urban');
  const [writerServiceFee, setWriterServiceFee] = useState<number>(3000);
  const [copied, setCopied] = useState(false);
  const [showEstimateSlip, setShowEstimateSlip] = useState(false);
  const [estimateClientName, setEstimateClientName] = useState('');
  const [estimatePropertyDesc, setEstimatePropertyDesc] = useState('');
  const [estimateRef] = useState(() => `EST-${Date.now().toString().slice(-6)}`);

  const DEED_TYPE_LABELS: Record<DeedCalcType, { en: string; ur: string }> = {
    sale_deed: { en: 'Sale Deed (Baye Nama)', ur: 'بیع نامہ / پراپرٹی فروخت' },
    hibah_blood: { en: 'Gift / Hibah (Blood Relative)', ur: 'ہبہ نامہ (خونی رشتہ دار)' },
    hibah_non_blood: { en: 'Gift / Hibah (Non-Blood Relative)', ur: 'ہبہ نامہ (غیر خونی رشتہ)' },
    rent_lease: { en: 'Rent / Tenancy Agreement', ur: 'کرایہ نامہ / لیز معاہدہ' },
    power_of_attorney: { en: 'Power of Attorney (General / Special)', ur: 'مختار نامہ عام / خاص' },
    mortgage: { en: 'Mortgage / Collateral Deed', ur: 'رہن / گروی نامہ' },
    private_agreement: { en: 'Private Agreement / Vehicle Receipt', ur: 'نجی معاہدہ / اقرار نامہ / گاڑی رسید' },
  };

  // --- Tab 2: Land Area Converter State ---
  const [marlaSqFtStd, setMarlaSqFtStd] = useState<MarlaStandard>(272.25);
  const [areaInputValue, setAreaInputValue] = useState<number>(10);
  const [areaInputUnit, setAreaInputUnit] = useState<AreaUnit>('marla');

  // --- Tab 3: Inheritance Calculator State ---
  const [estateValuePkr, setEstateValuePkr] = useState<number>(10000000);
  const [estateLandMarlas, setEstateLandMarlas] = useState<number>(20);
  const [deceasedGender, setDeceasedGender] = useState<'male' | 'female'>('male');
  const [wivesCount, setWivesCount] = useState<number>(1);
  const [hasHusband, setHasHusband] = useState<boolean>(false);
  const [hasFather, setHasFather] = useState<boolean>(false);
  const [hasMother, setHasMother] = useState<boolean>(true);
  const [sonsCount, setSonsCount] = useState<number>(2);
  const [daughtersCount, setDaughtersCount] = useState<number>(1);
  const [brothersCount, setBrothersCount] = useState<number>(0);
  const [sistersCount, setSistersCount] = useState<number>(0);

  // --- Calculations: Tab 1 (Stamp Duty) ---
  const calc = useMemo(() => {
    const cfg = PROVINCE_CONFIG[province];
    const baseVal = Math.max(0, Number(propertyValue) || 0);
    const totalRent = Math.max(0, (Number(monthlyRent) || 0) * Math.max(1, Number(leaseMonths) || 1));

    let stampDuty = 0;
    let townOrMunicipalTax = 0;
    let registrationFee = 0;
    let cvtOrOther = 0;
    let rateNoteEn = '';
    let rateNoteUr = '';

    if (deedType === 'sale_deed') {
      const stampPct = areaLocality === 'urban' ? cfg.saleStampPct : Math.max(0.5, cfg.saleStampPct - 0.25);
      const townPct = areaLocality === 'urban' ? cfg.saleTownPct : Math.max(0, cfg.saleTownPct - 0.5);
      stampDuty = Math.round((baseVal * stampPct) / 100);
      townOrMunicipalTax = Math.round((baseVal * townPct) / 100);
      registrationFee = Math.round((baseVal * cfg.saleRegPct) / 100);
      cvtOrOther = Math.round((baseVal * cfg.saleCvtPct) / 100);
      rateNoteEn = `Stamp ${stampPct}% + Municipal/Town ${townPct}% + Reg ${cfg.saleRegPct}%${cfg.saleCvtPct > 0 ? ` + CVT ${cfg.saleCvtPct}%` : ''}`;
      rateNoteUr = `اسٹامپ ${stampPct}% + ٹاؤن ٹیکس ${townPct}% + رجسٹریشن ${cfg.saleRegPct}%${cfg.saleCvtPct > 0 ? ` + CVT ${cfg.saleCvtPct}%` : ''}`;
    } else if (deedType === 'hibah_blood') {
      stampDuty = cfg.hibahBloodFixedPkr;
      registrationFee = 1000;
      rateNoteEn = 'Fixed nominal provincial stamp duty for blood-relative Gift (Hibah) + flat registration charge.';
      rateNoteUr = 'خونی رشتہ داروں کے درمیان ہبہ نامہ (تحفہ) کے لیے مقررہ اسٹامپ ڈیوٹی اور فلیٹ رجسٹریشن فیس۔';
    } else if (deedType === 'hibah_non_blood') {
      stampDuty = Math.round((baseVal * cfg.hibahNonBloodPct) / 100);
      registrationFee = Math.round((baseVal * cfg.saleRegPct) / 100);
      rateNoteEn = `Non-blood relative Hibah treated at ${cfg.hibahNonBloodPct}% stamp + ${cfg.saleRegPct}% registration.`;
      rateNoteUr = `غیر خونی رشتہ دار کو ہبہ پر ${cfg.hibahNonBloodPct}% اسٹامپ اور ${cfg.saleRegPct}% رجسٹریشن لاگو ہوتی ہے۔`;
    } else if (deedType === 'rent_lease') {
      if (leaseMonths <= 11) {
        stampDuty = 1200;
        registrationFee = 0;
        rateNoteEn = '11-Month Private Tenancy Agreement: standard e-Stamp paper (PKR 1,200); Sub-Registrar registration not mandatory.';
        rateNoteUr = '11 ماہ کا نجی کرایہ نامہ: معیاری ای اسٹامپ (1,200 روپے)، سب رجسٹرار رجسٹریشن لازمی نہیں۔';
      } else {
        stampDuty = Math.max(1200, Math.round((totalRent * cfg.rentAnnualPct) / 100));
        registrationFee = Math.max(1500, Math.round((totalRent * 0.5) / 100));
        rateNoteEn = 'Lease exceeding 11 months falls under Registration Act Sec. 17(1)(d) mandatory registration.';
        rateNoteUr = '11 ماہ سے زائد کا کرایہ نامہ رجسٹریشن ایکٹ سیکشن 17(1)(d) کے تحت رجسٹر کرانا لازم ہے۔';
      }
    } else if (deedType === 'power_of_attorney') {
      stampDuty = cfg.poaFixedPkr;
      registrationFee = 1000;
      rateNoteEn = 'Standard Special / General Power of Attorney stamp & attestation fee.';
      rateNoteUr = 'مختار نامہ عام یا خاص کے لیے معیاری اسٹامپ پیپر اور تصدیقی فیس۔';
    } else if (deedType === 'mortgage') {
      stampDuty = Math.round((baseVal * cfg.mortgagePct) / 100);
      registrationFee = Math.min(25000, Math.round((baseVal * 0.25) / 100));
      rateNoteEn = `Mortgage / Collateral deed calculated at ${cfg.mortgagePct}% stamp + 0.25% capped registration.`;
      rateNoteUr = `رہن / گروی نامہ ${cfg.mortgagePct}% اسٹامپ ڈیوٹی اور رجسٹریشن فیس کے مطابق۔`;
    } else {
      stampDuty = 1200;
      registrationFee = 0;
      rateNoteEn = 'Private unregistered bilateral agreement / vehicle receipt / iqrar nama on standard e-Stamp.';
      rateNoteUr = 'نجی غیر رجسٹرڈ معاہدہ، اقرار نامہ یا گاڑی رسید کے لیے معیاری ای اسٹامپ پیپر۔';
    }

    const totalGovtCharges = stampDuty + townOrMunicipalTax + registrationFee + cvtOrOther;
    const grandTotalWithFee = totalGovtCharges + Math.max(0, Number(writerServiceFee) || 0);

    return {
      stampDuty,
      townOrMunicipalTax,
      registrationFee,
      cvtOrOther,
      totalGovtCharges,
      grandTotalWithFee,
      rateNoteEn,
      rateNoteUr,
    };
  }, [province, deedType, propertyValue, monthlyRent, leaseMonths, areaLocality, writerServiceFee]);

  // --- Calculations: Tab 2 (Land Area Converter) ---
  const areaConverted = useMemo(() => {
    const val = Math.max(0, Number(areaInputValue) || 0);
    const sqFtPerMarla = marlaSqFtStd;
    const sqFtPerKanal = sqFtPerMarla * 20;
    const sqFtPerAcre = sqFtPerMarla * 160; // 8 Kanals = 160 Marlas (Revenue acre standard for Marla-based conversion)
    const sqFtPerGaz = 9;
    const sqFtPerSqm = 10.7639104;
    const sqFtPerSarsahi = sqFtPerMarla / 9;
    const sqFtPerKaramSq = 30.25; // 5.5 ft * 5.5 ft revenue karam square

    let totalSqFt = val * sqFtPerMarla;
    if (areaInputUnit === 'kanal') totalSqFt = val * sqFtPerKanal;
    else if (areaInputUnit === 'acre') totalSqFt = val * sqFtPerAcre;
    else if (areaInputUnit === 'sqft') totalSqFt = val;
    else if (areaInputUnit === 'sqm') totalSqFt = val * sqFtPerSqm;
    else if (areaInputUnit === 'gaz') totalSqFt = val * sqFtPerGaz;
    else if (areaInputUnit === 'sarsahi') totalSqFt = val * sqFtPerSarsahi;
    else if (areaInputUnit === 'karam_sq') totalSqFt = val * sqFtPerKaramSq;

    const marlas = totalSqFt / sqFtPerMarla;
    const kanals = totalSqFt / sqFtPerKanal;
    const acres = totalSqFt / sqFtPerAcre;
    const gaz = totalSqFt / sqFtPerGaz;
    const sqm = totalSqFt / sqFtPerSqm;
    const sarsahi = totalSqFt / sqFtPerSarsahi;
    const karamSq = totalSqFt / sqFtPerKaramSq;

    const wholeKanals = Math.floor(marlas / 20);
    const remMarlas = marlas - wholeKanals * 20;
    const wholeMarlas = Math.floor(remMarlas);
    const remSarsahi = (remMarlas - wholeMarlas) * 9;

    return {
      totalSqFt,
      marlas,
      kanals,
      acres,
      gaz,
      sqm,
      sarsahi,
      karamSq,
      fardNotationEn: `${wholeKanals} Kanal - ${wholeMarlas} Marla - ${remSarsahi.toFixed(2)} Sarsahi`,
      fardNotationUr: `${wholeKanals} کنال - ${wholeMarlas} مرلہ - ${remSarsahi.toFixed(2)} سرساہی`,
    };
  }, [areaInputValue, areaInputUnit, marlaSqFtStd]);

  // --- Calculations: Tab 3 (Hanafi Inheritance / Siham) ---
  const inheritanceResult = useMemo(() => {
    const valPkr = Math.max(0, Number(estateValuePkr) || 0);
    const landMarlas = Math.max(0, Number(estateLandMarlas) || 0);
    const wives = deceasedGender === 'male' ? Math.min(4, Math.max(0, wivesCount)) : 0;
    const husband = deceasedGender === 'female' && hasHusband ? 1 : 0;
    const sons = Math.max(0, sonsCount);
    const daughters = Math.max(0, daughtersCount);
    const hasChildren = sons + daughters > 0;
    const bros = Math.max(0, brothersCount);
    const sis = Math.max(0, sistersCount);
    const siblingsBlocked = hasFather || sons > 0;
    const activeBros = siblingsBlocked ? 0 : bros;
    const activeSis = siblingsBlocked ? 0 : sis;

    interface RawShare {
      key: string;
      labelEn: string;
      labelUr: string;
      count: number;
      basisEn: string;
      basisUr: string;
      ratio: number;
      isSpouse?: boolean;
      isFixed: boolean;
    }

    const fixedHeirs: RawShare[] = [];

    if (husband > 0) {
      fixedHeirs.push({
        key: 'husband',
        labelEn: 'Husband',
        labelUr: 'شوہر',
        count: 1,
        basisEn: hasChildren ? '1/4 (With Children)' : '1/2 (No Children)',
        basisUr: hasChildren ? '1/4 (اولاد کی موجودگی میں)' : '1/2 (اولاد نہ ہونے پر)',
        ratio: hasChildren ? 0.25 : 0.5,
        isSpouse: true,
        isFixed: true,
      });
    }

    if (wives > 0) {
      fixedHeirs.push({
        key: 'wives',
        labelEn: wives > 1 ? `Wives (${wives})` : 'Widow / Wife',
        labelUr: wives > 1 ? `بیوگان (${wives})` : 'بیوہ',
        count: wives,
        basisEn: hasChildren ? '1/8 Shared (With Children)' : '1/4 Shared (No Children)',
        basisUr: hasChildren ? '1/8 مشترکہ (اولاد کے ساتھ)' : '1/4 مشترکہ (بغیر اولاد)',
        ratio: hasChildren ? 0.125 : 0.25,
        isSpouse: true,
        isFixed: true,
      });
    }

    const totalSiblingsForMotherRule = bros + sis;
    const spouseShareOnly = fixedHeirs.reduce((s, h) => s + h.ratio, 0);
    const isUmariyyatayn = (husband > 0 || wives > 0) && hasFather && hasMother && !hasChildren && totalSiblingsForMotherRule < 2;

    if (hasMother) {
      let motherRatio = 1 / 3;
      let mEn = '1/3 (No children & <2 siblings)';
      let mUr = '1/3 (بغیر اولاد و دو سے کم بہن بھائی)';
      if (hasChildren || totalSiblingsForMotherRule >= 2) {
        motherRatio = 1 / 6;
        mEn = '1/6 (Children or 2+ siblings)';
        mUr = '1/6 (اولاد یا 2+ بہن بھائی کی وجہ سے)';
      } else if (isUmariyyatayn) {
        motherRatio = (1 - spouseShareOnly) / 3;
        mEn = '1/3 of Remainder (Umariyyatayn)';
        mUr = 'باقی مال کا 1/3 (مسئلہ عمریہ)';
      }
      fixedHeirs.push({
        key: 'mother',
        labelEn: 'Mother',
        labelUr: 'والدہ',
        count: 1,
        basisEn: mEn,
        basisUr: mUr,
        ratio: motherRatio,
        isFixed: true,
      });
    }

    if (hasFather && sons > 0) {
      fixedHeirs.push({
        key: 'father',
        labelEn: 'Father',
        labelUr: 'والد',
        count: 1,
        basisEn: '1/6 Fixed (With Son)',
        basisUr: '1/6 مقررہ (بیٹے کی موجودگی میں)',
        ratio: 1 / 6,
        isFixed: true,
      });
    } else if (hasFather && sons === 0 && daughters > 0) {
      fixedHeirs.push({
        key: 'father',
        labelEn: 'Father',
        labelUr: 'والد',
        count: 1,
        basisEn: '1/6 Fixed + Asaba Residuary',
        basisUr: '1/6 مقررہ + عصبہ (باقی ماندہ)',
        ratio: 1 / 6,
        isFixed: true,
      });
    }

    if (sons === 0 && daughters > 0) {
      fixedHeirs.push({
        key: 'daughters',
        labelEn: daughters > 1 ? `Daughters (${daughters})` : 'Daughter',
        labelUr: daughters > 1 ? `بیٹیاں (${daughters})` : 'بیٹی',
        count: daughters,
        basisEn: daughters === 1 ? '1/2 Fixed (Single Daughter)' : '2/3 Shared Fixed (2+ Daughters)',
        basisUr: daughters === 1 ? '1/2 مقررہ (اکلوتی بیٹی)' : '2/3 مشترکہ (2 یا زائد بیٹیاں)',
        ratio: daughters === 1 ? 0.5 : 2 / 3,
        isFixed: true,
      });
    }

    if (!hasFather && !hasChildren && activeBros === 0 && activeSis > 0) {
      fixedHeirs.push({
        key: 'sisters',
        labelEn: activeSis > 1 ? `Full Sisters (${activeSis})` : 'Full Sister',
        labelUr: activeSis > 1 ? `سگی بہنیں (${activeSis})` : 'سگی بہن',
        count: activeSis,
        basisEn: activeSis === 1 ? '1/2 Fixed (Kalala)' : '2/3 Shared Fixed (Kalala)',
        basisUr: activeSis === 1 ? '1/2 مقررہ (کلالہ)' : '2/3 مشترکہ (کلالہ)',
        ratio: activeSis === 1 ? 0.5 : 2 / 3,
        isFixed: true,
      });
    }

    let fixedSum = fixedHeirs.reduce((s, h) => s + h.ratio, 0);
    let isAwl = false;
    let isRadd = false;

    if (fixedSum > 1 + 1e-9) {
      // Awl: proportional scaling
      isAwl = true;
      fixedHeirs.forEach((h) => {
        h.ratio = h.ratio / fixedSum;
        h.basisEn += ' (Awl Adjusted)';
        h.basisUr += ' (عول کے مطابق)';
      });
      fixedSum = 1;
    }

    const remainder = Math.max(0, 1 - fixedSum);
    const asabaHeirs: RawShare[] = [];

    if (remainder > 1e-6) {
      if (sons > 0) {
        const totalUnits = sons * 2 + daughters;
        asabaHeirs.push({
          key: 'sons',
          labelEn: sons > 1 ? `Sons (${sons})` : 'Son',
          labelUr: sons > 1 ? `بیٹے (${sons})` : 'بیٹا',
          count: sons,
          basisEn: daughters > 0 ? 'Asaba (2:1 ratio with daughters)' : 'Asaba (Equal Residuary)',
          basisUr: daughters > 0 ? 'عصبہ (بیٹیوں سے دوگنا حصہ 2:1)' : 'عصبہ (باقی تمام ترکہ)',
          ratio: remainder * ((sons * 2) / totalUnits),
          isFixed: false,
        });
        if (daughters > 0) {
          asabaHeirs.push({
            key: 'daughters',
            labelEn: daughters > 1 ? `Daughters (${daughters})` : 'Daughter',
            labelUr: daughters > 1 ? `بیٹیاں (${daughters})` : 'بیٹی',
            count: daughters,
            basisEn: 'Asaba (1 unit per daughter vs 2 per son)',
            basisUr: 'عصبہ (بیٹے کے نصف کے برابر حصہ)',
            ratio: remainder * (daughters / totalUnits),
            isFixed: false,
          });
        }
      } else if (hasFather) {
        const existingFather = fixedHeirs.find((h) => h.key === 'father');
        if (existingFather) {
          existingFather.ratio += remainder;
        } else {
          asabaHeirs.push({
            key: 'father',
            labelEn: 'Father',
            labelUr: 'والد',
            count: 1,
            basisEn: 'Asaba (Residuary)',
            basisUr: 'عصبہ (باقی تمام ترکہ)',
            ratio: remainder,
            isFixed: false,
          });
        }
      } else if (activeBros > 0) {
        const totalUnits = activeBros * 2 + activeSis;
        asabaHeirs.push({
          key: 'brothers',
          labelEn: activeBros > 1 ? `Full Brothers (${activeBros})` : 'Full Brother',
          labelUr: activeBros > 1 ? `سگے بھائی (${activeBros})` : 'سگا بھائی',
          count: activeBros,
          basisEn: activeSis > 0 ? 'Asaba (2:1 with sisters)' : 'Asaba (Residuary)',
          basisUr: activeSis > 0 ? 'عصبہ (بہنوں سے دوگنا 2:1)' : 'عصبہ (باقی ترکہ)',
          ratio: remainder * ((activeBros * 2) / totalUnits),
          isFixed: false,
        });
        if (activeSis > 0) {
          asabaHeirs.push({
            key: 'sisters',
            labelEn: activeSis > 1 ? `Full Sisters (${activeSis})` : 'Full Sister',
            labelUr: activeSis > 1 ? `سگی بہنیں (${activeSis})` : 'سگی بہن',
            count: activeSis,
            basisEn: 'Asaba (1:2 with brothers)',
            basisUr: 'عصبہ (بھائی کے نصف)',
            ratio: remainder * (activeSis / totalUnits),
            isFixed: false,
          });
        }
      } else if (!hasFather && !hasChildren && activeSis > 0 && daughters === 0) {
        // Already given fixed share; Radd applies below
      } else if (fixedHeirs.length > 0) {
        // Radd to blood fixed heirs (excluding spouse unless only spouse exists)
        const bloodHeirs = fixedHeirs.filter((h) => !h.isSpouse);
        const targetList = bloodHeirs.length > 0 ? bloodHeirs : fixedHeirs;
        const targetSum = targetList.reduce((s, h) => s + h.ratio, 0);
        if (targetSum > 0) {
          isRadd = true;
          targetList.forEach((h) => {
            h.ratio += remainder * (h.ratio / targetSum);
            h.basisEn += ' + Radd';
            h.basisUr += ' + رَد';
          });
        }
      }
    }

    const combined = [...fixedHeirs, ...asabaHeirs];
    const rows: InheritanceRow[] = combined.map((h) => {
      const totalPkr = Math.round(valPkr * h.ratio);
      const totalMarlas = landMarlas * h.ratio;
      return {
        key: h.key,
        labelEn: h.labelEn,
        labelUr: h.labelUr,
        count: h.count,
        basisEn: h.basisEn,
        basisUr: h.basisUr,
        totalShareRatio: h.ratio,
        totalPkr,
        perPersonPkr: Math.round(totalPkr / Math.max(1, h.count)),
        totalMarlas,
        perPersonMarlas: totalMarlas / Math.max(1, h.count),
      };
    });

    const distributedRatio = rows.reduce((s, r) => s + r.totalShareRatio, 0);

    return {
      rows,
      isAwl,
      isRadd,
      siblingsBlocked,
      distributedRatio,
    };
  }, [
    estateValuePkr,
    estateLandMarlas,
    deceasedGender,
    wivesCount,
    hasHusband,
    hasFather,
    hasMother,
    sonsCount,
    daughtersCount,
    brothersCount,
    sistersCount,
  ]);

  // --- Copy Summary Builder based on active tab ---
  const summaryText = useMemo(() => {
    const header = chamberName || 'DEED WRITER';
    if (activeTab === 'stamp_duty') {
      const provLabel = isUrdu ? PROVINCE_CONFIG[province].labelUr : PROVINCE_CONFIG[province].labelEn;
      return [
        `${header} — ${isUrdu ? 'اسٹامپ ڈیوٹی اور فیس کا تخمینہ' : 'Stamp Duty & Fee Estimate'}`,
        `${isUrdu ? 'صوبہ/علاقہ:' : 'Province:'} ${provLabel}`,
        `${isUrdu ? 'اسٹامپ ڈیوٹی:' : 'Stamp Duty:'} PKR ${calc.stampDuty.toLocaleString()}`,
        calc.townOrMunicipalTax > 0 ? `${isUrdu ? 'ٹاؤن/میونسپل ٹیکس:' : 'Town / Municipal Tax:'} PKR ${calc.townOrMunicipalTax.toLocaleString()}` : '',
        calc.registrationFee > 0 ? `${isUrdu ? 'رجسٹریشن فیس:' : 'Registration Fee:'} PKR ${calc.registrationFee.toLocaleString()}` : '',
        calc.cvtOrOther > 0 ? `CVT / Other: PKR ${calc.cvtOrOther.toLocaleString()}` : '',
        `${isUrdu ? 'کل سرکاری خرچ:' : 'Total Govt Stamp & Reg:'} PKR ${calc.totalGovtCharges.toLocaleString()}`,
        `${isUrdu ? 'وثیقہ نویس فیس:' : 'Chamber Drafting Fee:'} PKR ${writerServiceFee.toLocaleString()}`,
        `${isUrdu ? 'مجموعی رقم:' : 'Grand Total:'} PKR ${calc.grandTotalWithFee.toLocaleString()} (${
          isUrdu ? numberToUrduWordsPak(calc.grandTotalWithFee) : numberToEnglishWordsPak(calc.grandTotalWithFee)
        })`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (activeTab === 'area_converter') {
      return [
        `${header} — ${isUrdu ? 'پیمانہ اراضی کنورژن' : 'Land Area Conversion'} (1 Marla = ${marlaSqFtStd} Sq.Ft)`,
        `Revenue Fard Format: ${isUrdu ? areaConverted.fardNotationUr : areaConverted.fardNotationEn}`,
        `Marlas: ${formatNum(areaConverted.marlas, 4)}`,
        `Kanals: ${formatNum(areaConverted.kanals, 4)}`,
        `Acres: ${formatNum(areaConverted.acres, 5)}`,
        `Sq. Feet: ${formatNum(areaConverted.totalSqFt, 2)}`,
        `Sq. Yards (Gaz): ${formatNum(areaConverted.gaz, 2)}`,
        `Sq. Meters: ${formatNum(areaConverted.sqm, 2)}`,
      ].join('\n');
    }

    return [
      `${header} — ${isUrdu ? 'وراثتی حصص کا تخمینہ' : 'Inheritance Share Estimate (Hanafi Siham)'}`,
      `Estate Value: PKR ${estateValuePkr.toLocaleString()} | Land: ${estateLandMarlas} Marlas`,
      ...inheritanceResult.rows.map(
        (r) =>
          `- ${isUrdu ? r.labelUr : r.labelEn}: ${(r.totalShareRatio * 100).toFixed(2)}% -> PKR ${r.totalPkr.toLocaleString()} (${formatNum(r.totalMarlas, 3)} Marla)`
      ),
      'Note: Advisory estimate only. Consult court/Mufti for formal decree.',
    ].join('\n');
  }, [
    activeTab,
    chamberName,
    isUrdu,
    province,
    calc,
    writerServiceFee,
    marlaSqFtStd,
    areaConverted,
    estateValuePkr,
    estateLandMarlas,
    inheritanceResult,
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadEstimatePdf = () => {
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const issuedOn = new Date().toISOString().split('T')[0];
    const provTitle = PROVINCE_CONFIG[province].labelEn;
    const deedTitle = DEED_TYPE_LABELS[deedType].en;
    const baseValuation =
      deedType === 'rent_lease'
        ? monthlyRent * Math.max(1, leaseMonths)
        : propertyValue;

    let y = 20;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text(chamberName || 'DEED WRITER — Chamber Fee Estimate', 105, y, { align: 'center' });
    y += 7;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text('CLIENT STAMP DUTY, REGISTRY & DRAFTING COST ESTIMATE SLIP', 105, y, {
      align: 'center',
    });
    y += 6;
    pdf.setDrawColor(30, 41, 59);
    pdf.setLineWidth(0.6);
    pdf.line(18, y, 192, y);
    y += 8;

    pdf.setFontSize(10);
    pdf.text(`Estimate Ref: ${estimateRef}`, 18, y);
    pdf.text(`Date: ${issuedOn}`, 192, y, { align: 'right' });
    y += 6;
    if (estimateClientName.trim()) {
      pdf.text(`Client Name: ${estimateClientName.trim()}`, 18, y);
      y += 6;
    }
    if (estimatePropertyDesc.trim()) {
      pdf.text(`Property / Matter: ${estimatePropertyDesc.trim()}`, 18, y);
      y += 6;
    }
    pdf.text(`Jurisdiction: ${provTitle} (${areaLocality.toUpperCase()})`, 18, y);
    y += 6;
    pdf.text(`Deed Category: ${deedTitle}`, 18, y);
    y += 6;
    pdf.text(
      deedType === 'rent_lease'
        ? `Rent Base (${leaseMonths} mo @ PKR ${monthlyRent.toLocaleString()}): PKR ${baseValuation.toLocaleString()}`
        : `Declared DC / Deed Valuation: PKR ${baseValuation.toLocaleString()}`,
      18,
      y
    );
    y += 8;

    pdf.setFillColor(241, 245, 249);
    pdf.rect(18, y, 174, 8, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.text('Charge / Levy Head', 22, y + 5.5);
    pdf.text('Estimated Amount', 188, y + 5.5, { align: 'right' });
    y += 12;

    const rows: Array<[string, string, boolean?]> = [
      ['Provincial Stamp Duty (e-Stamp Challan)', `PKR ${calc.stampDuty.toLocaleString()}`],
      ...(calc.townOrMunicipalTax > 0
        ? [['Town / Municipal Corporation Tax', `PKR ${calc.townOrMunicipalTax.toLocaleString()}`] as [string, string]]
        : []),
      ['Sub-Registrar / Registration Fee', `PKR ${calc.registrationFee.toLocaleString()}`],
      ...(calc.cvtOrOther > 0
        ? [['CVT / Statutory Levy', `PKR ${calc.cvtOrOther.toLocaleString()}`] as [string, string]]
        : []),
      ['Subtotal Government Charges', `PKR ${calc.totalGovtCharges.toLocaleString()}`, true],
      ['Chamber Drafting & Documentation Fee', `PKR ${writerServiceFee.toLocaleString()}`],
    ];

    rows.forEach(([label, amount, highlight]) => {
      pdf.setFont('helvetica', highlight ? 'bold' : 'normal');
      pdf.text(label, 22, y);
      pdf.text(amount, 188, y, { align: 'right' });
      pdf.setDrawColor(226, 232, 240);
      pdf.setLineWidth(0.2);
      pdf.line(18, y + 2.5, 192, y + 2.5);
      y += 8;
    });

    y += 2;
    pdf.setFillColor(236, 253, 245);
    pdf.setDrawColor(5, 150, 105);
    pdf.rect(18, y, 174, 18, 'FD');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text('ESTIMATED GRAND TOTAL PAYABLE:', 22, y + 7);
    pdf.text(`PKR ${calc.grandTotalWithFee.toLocaleString()}`, 188, y + 7, { align: 'right' });
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    pdf.text(`In Words: ${numberToEnglishWordsPak(calc.grandTotalWithFee)}`, 22, y + 13.5, {
      maxWidth: 166,
    });
    y += 26;

    pdf.setFontSize(8.5);
    pdf.setTextColor(100, 116, 139);
    pdf.text(
      'Advisory Estimate Note: Final payable challan depends on official e-Stamp / District DC valuation table and FBR Sec. 236C/236K Filer/Non-Filer status.',
      18,
      y,
      { maxWidth: 174 }
    );
    y += 22;
    pdf.setTextColor(15, 23, 42);
    pdf.line(130, y, 192, y);
    pdf.text('Chamber Stamp & Authorized Signature', 161, y + 5, { align: 'center' });

    pdf.save(`${estimateRef}_Fee_Estimate.pdf`);
  };

  return (
    <div className={`space-y-5 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Top Engine Suite Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 no-print">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 px-2">
          {isUrdu ? 'کیلکولیٹر موڈ:' : 'Calculator Mode:'}
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSuiteMode('revenue_suite')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              suiteMode === 'revenue_suite'
                ? 'bg-emerald-700 text-white dark:bg-amber-400 dark:text-slate-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isUrdu
              ? 'رجسٹری ٹیکس (236K/236C/PLRA)، اراضی، حصص و شرعی وراثت'
              : 'Registry Tax (236K/236C/PLRA), Area, Khata & Sharia Suite'}
          </button>
          <button
            type="button"
            onClick={() => setSuiteMode('provincial_deeds')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              suiteMode === 'provincial_deeds'
                ? 'bg-emerald-700 text-white dark:bg-amber-400 dark:text-slate-950'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isUrdu
              ? 'صوبائی اسٹامپ و دیگر معاہدات (ہبہ / کرایہ / رہن)'
              : 'All Provinces & Other Deeds (Hibah / Lease / Mortgage)'}
          </button>
        </div>
      </div>

      {suiteMode === 'revenue_suite' ? (
        <RevenueCalculatorWorkspace
          lang={lang}
          embedded
          chamberName={chamberName}
          chamberPhone={chamberPhone}
          chamberAddress={chamberAddress}
        />
      ) : (
        <div className="space-y-6">
      {/* Top Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-white via-emerald-50/40 to-amber-50/35 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold">
              {isUrdu ? 'چیمبر قانونی و مالی کیلکولیٹر سوٹ' : 'CHAMBER REVENUE, LAND & INHERITANCE SUITE'}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
              <Calculator className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {activeTab === 'stamp_duty'
                  ? isUrdu
                    ? 'اسٹامپ ڈیوٹی اور رجسٹری فیس کیلکولیٹر'
                    : 'Stamp Duty & Registry Fee Calculator'
                  : activeTab === 'area_converter'
                  ? isUrdu
                    ? 'پیمانہ اراضی کنورٹر (مرلہ / کنال / ایکڑ / گز)'
                    : 'Land Area Converter (Marla / Kanal / Acre / Gaz)'
                  : isUrdu
                  ? 'اسلامی و سول وراثت حصص کیلکولیٹر (سِہام)'
                  : 'Islamic / Civil Inheritance Share Calculator (Siham)'}
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap no-print">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'stamp_duty') {
                  setPropertyValue(5000000);
                  setMonthlyRent(50000);
                  setLeaseMonths(11);
                  setWriterServiceFee(3000);
                } else if (activeTab === 'area_converter') {
                  setAreaInputValue(10);
                  setAreaInputUnit('marla');
                  setMarlaSqFtStd(272.25);
                } else {
                  setEstateValuePkr(10000000);
                  setEstateLandMarlas(20);
                  setDeceasedGender('male');
                  setWivesCount(1);
                  setHasFather(false);
                  setHasMother(true);
                  setSonsCount(2);
                  setDaughtersCount(1);
                  setBrothersCount(0);
                  setSistersCount(0);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'ری سیٹ' : 'Reset'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-amber-600" />}
              <span>{copied ? (isUrdu ? 'کاپی ہو گیا!' : 'Copied!') : (isUrdu ? 'خلاصہ کاپی کریں' : 'Copy Result')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
            </button>
          </div>
        </div>

        {/* 3 Segmented Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 w-fit no-print">
          <button
            type="button"
            onClick={() => setActiveTab('stamp_duty')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'stamp_duty'
                ? 'bg-white dark:bg-emerald-600 text-emerald-800 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'اسٹامپ ڈیوٹی و رجسٹری' : 'Stamp Duty & Fee'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('area_converter')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'area_converter'
                ? 'bg-white dark:bg-emerald-600 text-emerald-800 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'پیمانہ اراضی کنورٹر' : 'Land Area Converter'}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('inheritance')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              activeTab === 'inheritance'
                ? 'bg-white dark:bg-emerald-600 text-emerald-800 dark:text-white shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'وراثت حصص (سِہام)' : 'Inheritance Shares (Siham)'}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TAB 1: STAMP DUTY & REGISTRY CALCULATOR */}
      {/* ================================================================= */}
      {activeTab === 'stamp_duty' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Inputs */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'صوبہ / علاقہ' : 'Province / Jurisdiction'}
                </label>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value as ProvinceKey)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  {(Object.keys(PROVINCE_CONFIG) as ProvinceKey[]).map((key) => (
                    <option key={key} value={key}>
                      {isUrdu ? PROVINCE_CONFIG[key].labelUr : PROVINCE_CONFIG[key].labelEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'دستاویز کی قسم' : 'Deed / Agreement Type'}
                </label>
                <select
                  value={deedType}
                  onChange={(e) => setDeedType(e.target.value as DeedCalcType)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-slate-900 dark:text-white"
                >
                  <option value="sale_deed">{isUrdu ? 'بیع نامہ / پراپرٹی فروخت (Sale Deed)' : 'Sale Deed (Baye Nama)'}</option>
                  <option value="hibah_blood">{isUrdu ? 'ہبہ نامہ خونی رشتہ دار (Gift Blood)' : 'Gift / Hibah (Blood Relative)'}</option>
                  <option value="hibah_non_blood">{isUrdu ? 'ہبہ نامہ غیر خونی رشتہ (Gift Other)' : 'Gift / Hibah (Non-Blood)'}</option>
                  <option value="rent_lease">{isUrdu ? 'کرایہ نامہ / لیز (Rent / Lease)' : 'Rent / Tenancy Agreement'}</option>
                  <option value="power_of_attorney">{isUrdu ? 'مختار نامہ عام/خاص (Power of Attorney)' : 'Power of Attorney (General/Special)'}</option>
                  <option value="mortgage">{isUrdu ? 'رہن / گروی نامہ (Mortgage Deed)' : 'Mortgage / Collateral Deed'}</option>
                  <option value="private_agreement">{isUrdu ? 'نجی معاہدہ / اقرار نامہ / گاڑی رسید' : 'Private Agreement / Vehicle Receipt'}</option>
                </select>
              </div>
            </div>

            {deedType === 'rent_lease' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'ماہانہ کرایہ (PKR)' : 'Monthly Rent (PKR)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={monthlyRent}
                    onChange={(e) => setMonthlyRent(Math.max(0, Number(e.target.value)))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'مدت (ماہ میں)' : 'Duration (Months)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={leaseMonths}
                    onChange={(e) => setLeaseMonths(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700 dark:text-slate-200">
                    {isUrdu ? 'پراپرٹی / معاہدے کی مالیت (DC Rate / PKR)' : 'Property / Deed Valuation (DC Rate / PKR)'}
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setAreaLocality('urban')}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                        areaLocality === 'urban'
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isUrdu ? 'شہری (Urban)' : 'Urban'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAreaLocality('rural')}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                        areaLocality === 'rural'
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isUrdu ? 'دیہی (Rural)' : 'Rural'}
                    </button>
                  </div>
                </div>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={propertyValue}
                  onChange={(e) => setPropertyValue(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white"
                />
                {propertyValue > 0 && (
                  <div className="mt-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 space-y-0.5">
                    <div>{numberToEnglishWordsPak(propertyValue)}</div>
                    <div dir="rtl" className="font-urdu text-right">
                      {numberToUrduWordsPak(propertyValue)}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                {isUrdu ? 'وثیقہ نویس / چیمبر ڈرافٹنگ فیس (PKR)' : 'Chamber / Deed Writer Drafting Fee (PKR)'}
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={writerServiceFee}
                onChange={(e) => setWriterServiceFee(Math.max(0, Number(e.target.value)))}
                className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums text-slate-900 dark:text-white"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 flex items-start gap-2 text-[11px] text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span>
                {isUrdu
                  ? `${calc.rateNoteUr} — فائنل ای اسٹامپ چالان نکالنے سے قبل متعلقہ ضلع کے تازہ ترین DC ریٹ اور FBR سیکشن 236C/236K (فائلر/نان فائلر) چیک کر لیں۔`
                  : `${calc.rateNoteEn} Verify current district DC rate & FBR Sec. 236C/236K (Filer/Non-Filer) before final e-Stamp challan issuance.`}
              </span>
            </div>
          </div>

          {/* Right Breakdown Ledger */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                    {isUrdu ? 'اخراجات کی تفصیل' : 'Itemized Cost Breakdown'}
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {province.toUpperCase()}
                </span>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isUrdu ? 'اسٹامپ ڈیوٹی / ای اسٹامپ چالان' : 'Provincial Stamp Duty (e-Stamp)'}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    PKR {calc.stampDuty.toLocaleString()}
                  </span>
                </div>

                {calc.townOrMunicipalTax > 0 && (
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300">
                      {isUrdu ? 'ٹاؤن / میونسپل / کارپوریشن فیس' : 'Town / Municipal Corporation Tax'}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      PKR {calc.townOrMunicipalTax.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isUrdu ? 'رجسٹریشن / سب رجسٹرار فیس' : 'Sub-Registrar / Registration Fee'}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    PKR {calc.registrationFee.toLocaleString()}
                  </span>
                </div>

                {calc.cvtOrOther > 0 && (
                  <div className="py-2.5 flex items-center justify-between gap-2">
                    <span className="text-slate-600 dark:text-slate-300">CVT / Statutory Levy</span>
                    <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      PKR {calc.cvtOrOther.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="py-2.5 flex items-center justify-between gap-2 font-semibold">
                  <span className="text-emerald-700 dark:text-emerald-400">
                    {isUrdu ? 'کل سرکاری اسٹامپ و رجسٹریشن خرچ' : 'Subtotal Govt Stamp & Registration'}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    PKR {calc.totalGovtCharges.toLocaleString()}
                  </span>
                </div>

                <div className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-600 dark:text-slate-300">
                    {isUrdu ? 'چیمبر ڈرافٹنگ و سروس فیس' : 'Chamber Drafting & Documentation Fee'}
                  </span>
                  <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                    PKR {writerServiceFee.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  {isUrdu ? 'مجموعی تخمینہ (کلائنٹ بل)' : 'Estimated Grand Total (Client Estimate)'}
                </span>
                <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  PKR {calc.grandTotalWithFee.toLocaleString()}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {numberToEnglishWordsPak(calc.grandTotalWithFee)}
              </div>
              <div dir="rtl" className="text-[11px] text-emerald-700 dark:text-emerald-400 font-urdu text-right">
                {numberToUrduWordsPak(calc.grandTotalWithFee)}
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-end gap-2 no-print">
              <button
                type="button"
                onClick={() => setShowEstimateSlip(true)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Receipt className="w-4 h-4" />
                <span>
                  {isUrdu
                    ? 'کلائنٹ فیس اسٹیمیٹ پرچی پرنٹ / PDF کریں'
                    : 'Open Printable Client Cost Estimate Slip'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: PAKISTAN LAND AREA CONVERTER */}
      {/* ================================================================= */}
      {activeTab === 'area_converter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700 dark:text-slate-200">
                {isUrdu ? 'مرلہ کا علاقائی معیار منتخب کریں (1 Marla Standard)' : 'Select Regional Marla Standard (Sq.Ft per Marla)'}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { val: 272.25 as MarlaStandard, en: '272.25 sq.ft', ur: '272.25 فٹ (تحصیل/ریونیو)' },
                  { val: 225 as MarlaStandard, en: '225 sq.ft (Lahore)', ur: '225 فٹ (لاہور/شہری)' },
                  { val: 250 as MarlaStandard, en: '250 sq.ft (Society)', ur: '250 فٹ (سوسائٹی)' },
                ].map((std) => (
                  <button
                    key={std.val}
                    type="button"
                    onClick={() => setMarlaSqFtStd(std.val)}
                    className={`p-2 rounded-xl border text-center font-semibold transition-colors ${
                      marlaSqFtStd === std.val
                        ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-300'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {isUrdu ? std.ur : std.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'رقبہ درج کریں' : 'Area Value'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={areaInputValue}
                  onChange={(e) => setAreaInputValue(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'اکائی (Unit)' : 'Input Unit'}
                </label>
                <select
                  value={areaInputUnit}
                  onChange={(e) => setAreaInputUnit(e.target.value as AreaUnit)}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2.5 text-slate-900 dark:text-white"
                >
                  <option value="marla">{isUrdu ? 'مرلہ (Marla)' : 'Marla'}</option>
                  <option value="kanal">{isUrdu ? 'کنال (Kanal)' : 'Kanal (20 Marla)'}</option>
                  <option value="acre">{isUrdu ? 'ایکڑ / قلعہ (Acre)' : 'Acre / Qilla (8 Kanal)'}</option>
                  <option value="sqft">{isUrdu ? 'مربع فٹ (Sq.Ft)' : 'Square Feet (Sq.Ft)'}</option>
                  <option value="gaz">{isUrdu ? 'مربع گز (Sq. Yards)' : 'Square Yards (Gaz)'}</option>
                  <option value="sqm">{isUrdu ? 'مربع میٹر (Sq.M)' : 'Square Meters (Sq.M)'}</option>
                  <option value="sarsahi">{isUrdu ? 'سرساہی (Sarsahi)' : 'Sarsahi (1/9 Marla)'}</option>
                  <option value="karam_sq">{isUrdu ? 'مربع کرم (Karam²)' : 'Square Karam (30.25 sq.ft)'}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {isUrdu ? 'فوری پلاٹ سائز:' : 'Quick Plot Presets:'}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: isUrdu ? '5 مرلہ' : '5 Marla', v: 5, u: 'marla' as AreaUnit },
                  { label: isUrdu ? '10 مرلہ' : '10 Marla', v: 10, u: 'marla' as AreaUnit },
                  { label: isUrdu ? '1 کنال' : '1 Kanal', v: 1, u: 'kanal' as AreaUnit },
                  { label: isUrdu ? '120 گز' : '120 Sq.Yd', v: 120, u: 'gaz' as AreaUnit },
                  { label: isUrdu ? '1 ایکڑ' : '1 Acre', v: 1, u: 'acre' as AreaUnit },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAreaInputValue(preset.v);
                      setAreaInputUnit(preset.u);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/60 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
              <div className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-400 font-bold">
                {isUrdu ? 'ریونیو فرد فارمیٹ (کنال - مرلہ - سرساہی)' : 'REVENUE FARD / MUTATION NOTATION'}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
                {isUrdu ? areaConverted.fardNotationUr : areaConverted.fardNotationEn}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
                <Ruler className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{isUrdu ? 'تمام اکائیوں میں مساوی رقبہ' : 'Equivalent Area Across All Pakistani & Metric Units'}</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-500">1M = {marlaSqFtStd} ft²</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                { labelEn: 'Marla', labelUr: 'مرلہ', value: formatNum(areaConverted.marlas, 4) },
                { labelEn: 'Kanal', labelUr: 'کنال', value: formatNum(areaConverted.kanals, 4) },
                { labelEn: 'Acre / Qilla', labelUr: 'ایکڑ / قلعہ', value: formatNum(areaConverted.acres, 5) },
                { labelEn: 'Sq. Yards (Gaz)', labelUr: 'مربع گز', value: formatNum(areaConverted.gaz, 2) },
                { labelEn: 'Square Feet', labelUr: 'مربع فٹ', value: formatNum(areaConverted.totalSqFt, 2) },
                { labelEn: 'Square Meters', labelUr: 'مربع میٹر', value: formatNum(areaConverted.sqm, 2) },
                { labelEn: 'Sarsahi', labelUr: 'سرساہی', value: formatNum(areaConverted.sarsahi, 2) },
                { labelEn: 'Sq. Karam', labelUr: 'مربع کرم', value: formatNum(areaConverted.karamSq, 2) },
              ].map((u) => (
                <div
                  key={u.labelEn}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-1"
                >
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {isUrdu ? u.labelUr : u.labelEn}
                  </div>
                  <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {u.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: ISLAMIC & CIVIL INHERITANCE SHARE CALCULATOR */}
      {/* ================================================================= */}
      {activeTab === 'inheritance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'کل ترکہ مالیت (PKR)' : 'Net Estate Value (PKR)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step={100000}
                  value={estateValuePkr}
                  onChange={(e) => setEstateValuePkr(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono font-bold tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'کل زمین / رقبہ (مرلہ)' : 'Total Land Area (Marlas)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={estateLandMarlas}
                  onChange={(e) => setEstateLandMarlas(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono font-bold tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {isUrdu ? 'مرحوم / مرحومہ کی جنس:' : 'Deceased Gender:'}
              </span>
              <div className="flex items-center gap-1">
                {(['male', 'female'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setDeceasedGender(g)}
                    className={`px-3 py-1 rounded-lg font-bold border ${
                      deceasedGender === g
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {g === 'male' ? (isUrdu ? 'مرد (مرحوم)' : 'Male') : isUrdu ? 'عورت (مرحومہ)' : 'Female'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {deceasedGender === 'male' ? (
                <div>
                  <label className="block font-semibold mb-1">{isUrdu ? 'بیویاں (0-4)' : 'Wives (0–4)'}</label>
                  <input
                    type="number"
                    min={0}
                    max={4}
                    value={wivesCount}
                    onChange={(e) => setWivesCount(Math.min(4, Math.max(0, Number(e.target.value))))}
                    className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums"
                  />
                </div>
              ) : (
                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={hasHusband}
                    onChange={(e) => setHasHusband(e.target.checked)}
                    className="rounded border-slate-300 text-emerald-700"
                  />
                  <span>{isUrdu ? 'شوہر حیات ہیں' : 'Husband Alive'}</span>
                </label>
              )}

              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" checked={hasFather} onChange={(e) => setHasFather(e.target.checked)} />
                  <span>{isUrdu ? 'والد' : 'Father'}</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="checkbox" checked={hasMother} onChange={(e) => setHasMother(e.target.checked)} />
                  <span>{isUrdu ? 'والدہ' : 'Mother'}</span>
                </label>
              </div>

              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'بیٹے (Sons)' : 'Sons'}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={sonsCount}
                  onChange={(e) => setSonsCount(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'بیٹیاں (Daughters)' : 'Daughters'}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={daughtersCount}
                  onChange={(e) => setDaughtersCount(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'سگے بھائی' : 'Full Brothers'}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={brothersCount}
                  onChange={(e) => setBrothersCount(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{isUrdu ? 'سگی بہنیں' : 'Full Sisters'}</label>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={sistersCount}
                  onChange={(e) => setSistersCount(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 font-mono tabular-nums"
                />
              </div>
            </div>

            {inheritanceResult.siblingsBlocked && (brothersCount > 0 || sistersCount > 0) && (
              <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200">
                {isUrdu
                  ? 'شرعی اصول (حجب): والد یا بیٹے کی موجودگی میں بہن بھائیوں کو وراثت سے حصہ نہیں ملتا۔'
                  : 'Hijab Rule: Full siblings are excluded when the Father or any Son is alive.'}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                  {isUrdu ? 'ورثاء کا حصہ نامہ (شرعی و قانونی تقسیم)' : 'Heir-Wise Inheritance Division Table'}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {(inheritanceResult.distributedRatio * 100).toFixed(1)}% {isUrdu ? 'تقسیم شدہ' : 'Distributed'}
                {inheritanceResult.isAwl ? ' · AWL' : inheritanceResult.isRadd ? ' · RADD' : ''}
              </span>
            </div>

            {inheritanceResult.rows.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {isUrdu ? 'حساب کے لیے کم از کم ایک وارث منتخب کریں۔' : 'Select at least one surviving heir to calculate shares.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="py-2.5 px-3 text-start">{isUrdu ? 'وارث' : 'Heir'}</th>
                      <th className="py-2.5 px-3 text-start">{isUrdu ? 'شرعی بنیاد' : 'Rule / Basis'}</th>
                      <th className="py-2.5 px-3 text-end">{isUrdu ? 'فیصد (%)' : 'Share %'}</th>
                      <th className="py-2.5 px-3 text-end">{isUrdu ? 'فی کس رقم (PKR)' : 'Per Person PKR'}</th>
                      <th className="py-2.5 px-3 text-end">{isUrdu ? 'فی کس زمین (مرلہ)' : 'Per Person Marla'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {inheritanceResult.rows.map((row) => (
                      <tr key={row.key}>
                        <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                          {isUrdu ? row.labelUr : row.labelEn}
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-slate-600 dark:text-slate-400">
                          {isUrdu ? row.basisUr : row.basisEn}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                          {(row.totalShareRatio * 100).toFixed(2)}%
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                          {row.perPersonPkr.toLocaleString()}
                          {row.count > 1 && (
                            <div className="text-[10px] font-normal text-slate-500">
                              Total: {row.totalPkr.toLocaleString()}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-end font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {formatNum(row.perPersonMarlas, 3)} M
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-start gap-2 text-[11px] text-slate-600 dark:text-slate-400">
              <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
              <span>
                {isUrdu
                  ? 'وضاحت: یہ جدول حنفی فقہ کے بنیادی فروض و عصبہ اصولوں کے مطابق ابتدائی تخمینہ ہے۔ عدالتی جانشینی سرٹیفکیٹ (Succession Certificate) یا تقسیم نامہ رجسٹر کرانے کے لیے حتمی شرعی فتویٰ / نادرا شجرہ نسب تصدیق کروائیں۔'
                  : 'Advisory Notice: Standard Hanafi Fard & Asaba estimate for quick chamber drafting. Obtain a formal NADRA Family Registration Certificate / Mufti Fatwa or Civil Court Succession Decree for final execution.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Printable Client Cost Estimate Slip Modal */}
      {showEstimateSlip && activeTab === 'stamp_duty' && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 flex flex-col items-center justify-start">
          {/* Screen Toolbar (Hidden on Print) */}
          <div className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-3.5 mb-4 shadow-xl space-y-3 no-print">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                <Receipt className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
                <span>
                  {isUrdu ? 'کلائنٹ فیس و اسٹامپ اسٹیمیٹ پرچی' : 'Client Cost Estimate Slip'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پرنٹ کریں' : 'Print Slip'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadEstimatePdf}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{isUrdu ? 'PDF محفوظ کریں' : 'Save PDF'}</span>
                </button>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${
                      estimateClientName ? `Client: ${estimateClientName}\n` : ''
                    }${estimatePropertyDesc ? `Property: ${estimatePropertyDesc}\n` : ''}${summaryText}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/35 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'واٹس ایپ' : 'WhatsApp'}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setShowEstimateSlip(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  aria-label="Close slip"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <input
                type="text"
                value={estimateClientName}
                onChange={(e) => setEstimateClientName(e.target.value)}
                placeholder={isUrdu ? 'کلائنٹ کا نام (اختیاری)' : 'Client Name (optional)'}
                className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={estimatePropertyDesc}
                onChange={(e) => setEstimatePropertyDesc(e.target.value)}
                placeholder={isUrdu ? 'پراپرٹی / معاملے کی تفصیل (اختیاری)' : 'Property / Deed Subject (optional)'}
                className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Printable Slip Sheet */}
          <div
            dir={isUrdu ? 'rtl' : 'ltr'}
            className={`max-w-2xl w-full bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-300 p-6 sm:p-8 space-y-5 printable-document ${
              isUrdu ? 'font-urdu' : 'font-sans'
            }`}
          >
            <div className="border-b-2 border-slate-900 pb-4 text-center space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500">
                DEED WRITER (وثیقہ نویس) · MUJAHID AYUB ENTERPRISES
              </div>
              <h3 className="text-lg sm:text-xl font-bold font-serif text-slate-950">
                {chamberName || (isUrdu ? 'وثیقہ نویس چیمبر — فیس و اسٹامپ تخمینہ پرچی' : 'CHAMBER STAMP DUTY & FEE ESTIMATE SLIP')}
              </h3>
              <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-600 pt-2">
                <span>Ref: {estimateRef}</span>
                <span>Date: {new Date().toISOString().split('T')[0]}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              {estimateClientName.trim() && (
                <div>
                  <span className="text-slate-500 block text-[10px]">
                    {isUrdu ? 'نام کلائنٹ:' : 'Client Name:'}
                  </span>
                  <span className="font-bold text-slate-900">{estimateClientName}</span>
                </div>
              )}
              {estimatePropertyDesc.trim() && (
                <div>
                  <span className="text-slate-500 block text-[10px]">
                    {isUrdu ? 'تفصیل معاملہ / جائیداد:' : 'Matter / Property:'}
                  </span>
                  <span className="font-bold text-slate-900">{estimatePropertyDesc}</span>
                </div>
              )}
              <div>
                <span className="text-slate-500 block text-[10px]">
                  {isUrdu ? 'صوبہ و حدود:' : 'Jurisdiction:'}
                </span>
                <span className="font-semibold text-slate-900">
                  {isUrdu ? PROVINCE_CONFIG[province].labelUr : PROVINCE_CONFIG[province].labelEn} ({areaLocality.toUpperCase()})
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">
                  {isUrdu ? 'دستاویز کی قسم:' : 'Deed Type:'}
                </span>
                <span className="font-semibold text-slate-900">
                  {isUrdu ? DEED_TYPE_LABELS[deedType].ur : DEED_TYPE_LABELS[deedType].en}
                </span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-500 block text-[10px]">
                  {deedType === 'rent_lease'
                    ? isUrdu
                      ? `کل کرایہ بنیاد (${leaseMonths} ماہ)`
                      : `Total Lease Value (${leaseMonths} months)`
                    : isUrdu
                    ? 'طے شدہ / ڈی سی مالیت:'
                    : 'Declared Valuation (DC / Agreement):'}
                </span>
                <span className="font-mono font-bold text-slate-900">
                  PKR {(deedType === 'rent_lease' ? monthlyRent * Math.max(1, leaseMonths) : propertyValue).toLocaleString()}
                </span>
              </div>
            </div>

            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-300 text-slate-700">
                  <th className="py-2 px-3 text-start font-bold">
                    {isUrdu ? 'تفصیل اخراجات و سرکاری فیس' : 'Cost / Statutory Levy Item'}
                  </th>
                  <th className="py-2 px-3 text-end font-bold">
                    {isUrdu ? 'تخمینی رقم' : 'Amount (PKR)'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-2.5 px-3">{isUrdu ? 'اسٹامپ ڈیوٹی / ای اسٹامپ چالان' : 'Provincial Stamp Duty (e-Stamp)'}</td>
                  <td className="py-2.5 px-3 text-end font-mono font-bold tabular-nums">PKR {calc.stampDuty.toLocaleString()}</td>
                </tr>
                {calc.townOrMunicipalTax > 0 && (
                  <tr>
                    <td className="py-2.5 px-3">{isUrdu ? 'ٹاؤن / میونسپل کارپوریشن ٹیکس' : 'Town / Municipal Corporation Tax'}</td>
                    <td className="py-2.5 px-3 text-end font-mono font-bold tabular-nums">PKR {calc.townOrMunicipalTax.toLocaleString()}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-2.5 px-3">{isUrdu ? 'رجسٹریشن / سب رجسٹرار فیس' : 'Sub-Registrar / Registration Fee'}</td>
                  <td className="py-2.5 px-3 text-end font-mono font-bold tabular-nums">PKR {calc.registrationFee.toLocaleString()}</td>
                </tr>
                {calc.cvtOrOther > 0 && (
                  <tr>
                    <td className="py-2.5 px-3">CVT / Statutory Levy</td>
                    <td className="py-2.5 px-3 text-end font-mono font-bold tabular-nums">PKR {calc.cvtOrOther.toLocaleString()}</td>
                  </tr>
                )}
                <tr className="bg-slate-50 font-semibold text-emerald-800">
                  <td className="py-2.5 px-3">{isUrdu ? 'کل سرکاری اسٹامپ و رجسٹریشن خرچ' : 'Subtotal Govt Stamp & Registration'}</td>
                  <td className="py-2.5 px-3 text-end font-mono font-bold tabular-nums">PKR {calc.totalGovtCharges.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3">{isUrdu ? 'وثیقہ نویس / چیمبر ڈرافٹنگ فیس' : 'Chamber Drafting & Service Fee'}</td>
                  <td className="py-2.5 px-3 text-end font-mono font-bold tabular-nums">PKR {writerServiceFee.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>

            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900">
                  {isUrdu ? 'مجموعی قابلِ ادا تخمینہ:' : 'ESTIMATED GRAND TOTAL:'}
                </span>
                <span className="text-xl font-bold font-mono tabular-nums text-emerald-900">
                  PKR {calc.grandTotalWithFee.toLocaleString()}
                </span>
              </div>
              <div className="text-[11px] text-slate-700">
                {numberToEnglishWordsPak(calc.grandTotalWithFee)}
              </div>
              <div dir="rtl" className="text-xs font-urdu text-emerald-900 text-right">
                {numberToUrduWordsPak(calc.grandTotalWithFee)}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-300 flex items-end justify-between gap-4 text-[10px] text-slate-600">
              <p className="max-w-md leading-relaxed">
                {isUrdu
                  ? 'نوٹ: یہ ابتدائی تخمینہ پرچی ہے۔ حتمی سرکاری چالان متعلقہ ضلع کے تازہ DC ریٹ اور FBR سیکشن 236C/236K (فائلر/نان فائلر) کے مطابق جاری ہوگا۔'
                  : 'Note: Preliminary client cost estimate only. Final government challan depends on official district DC valuation tables and FBR Sec. 236C/236K Filer/Non-Filer tax status.'}
              </p>
              <div className="text-center shrink-0">
                <div className="w-36 border-b border-slate-500 h-6" />
                <div className="mt-1 font-mono font-semibold text-slate-800">
                  {isUrdu ? 'دستخط و مہر چیمبر' : 'Chamber Stamp & Sign'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
        </div>
      )}
    </div>
  );
};

