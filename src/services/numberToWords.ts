import type { FormField } from '../types';

const EN_ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const EN_TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

const UR_UNDER_HUNDRED: string[] = [
  'صفر',
  'ایک',
  'دو',
  'تین',
  'چار',
  'پانچ',
  'چھ',
  'سات',
  'آٹھ',
  'نو',
  'دس',
  'گیارہ',
  'بارہ',
  'تیرہ',
  'چودہ',
  'پندرہ',
  'سولہ',
  'سترہ',
  'اٹھارہ',
  'انیس',
  'بیس',
  'اکیس',
  'بائیس',
  'تئیس',
  'چوبیس',
  'پچیس',
  'چھبیس',
  'ستائیس',
  'اٹھائیس',
  'انتیس',
  'تیس',
  'اکتیس',
  'بتیس',
  'تینتیس',
  'چونتیس',
  'پینتیس',
  'چھتیس',
  'سینتیس',
  'اڑتیس',
  'انتالیس',
  'چالیس',
  'اکتالیس',
  'بیالیس',
  'تینتالیس',
  'چوالیس',
  'پینتالیس',
  'چھیالیس',
  'سینتالیس',
  'اڑتالیس',
  'انچاس',
  'پچاس',
  'اکیاون',
  'باون',
  'ترپن',
  'چون',
  'پچپن',
  'چھپن',
  'ستاون',
  'اٹھاون',
  'انسٹھ',
  'ساٹھ',
  'اکسٹھ',
  'باسٹھ',
  'تریسٹھ',
  'چونسٹھ',
  'پینسٹھ',
  'چھیاسٹھ',
  'سڑسٹھ',
  'اڑسٹھ',
  'انہتر',
  'ستر',
  'اکہتر',
  'بہتر',
  'تہتر',
  'چوہتر',
  'پچہتر',
  'چھہتر',
  'ستتر',
  'اٹھہتر',
  'اناسی',
  'اسی',
  'اکیاسی',
  'بیاسی',
  'تراسی',
  'چوراسی',
  'پچاسی',
  'چھیاسی',
  'ستاسی',
  'اٹھاسی',
  'نواسی',
  'نوے',
  'اکانوے',
  'بانوے',
  'ترانوے',
  'چورانوے',
  'پچانوے',
  'چھیانوے',
  'ستانوے',
  'اٹھانوے',
  'ننانوے',
];

function twoDigitsEn(n: number): string {
  if (n === 0) return '';
  if (n < 20) return EN_ONES[n];
  const tens = Math.floor(n / 10);
  const rem = n % 10;
  return rem ? `${EN_TENS[tens]}-${EN_ONES[rem]}` : EN_TENS[tens];
}

function threeDigitsEn(n: number): string {
  if (n === 0) return '';
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  if (hundreds && rem) return `${EN_ONES[hundreds]} Hundred ${twoDigitsEn(rem)}`;
  if (hundreds) return `${EN_ONES[hundreds]} Hundred`;
  return twoDigitsEn(rem);
}

function twoDigitsUr(n: number): string {
  if (n <= 0 || n >= 100) return '';
  return UR_UNDER_HUNDRED[n];
}

function threeDigitsUr(n: number): string {
  if (n <= 0) return '';
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const parts: string[] = [];
  if (hundreds > 0) parts.push(`${UR_UNDER_HUNDRED[hundreds]} سو`);
  if (rem > 0) parts.push(twoDigitsUr(rem));
  return parts.join(' ');
}

export function parseNumericAmount(raw: unknown): number | null {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? raw : null;
  }
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[,_\sPKRRs.روپے]/gi, '').trim();
  if (!cleaned || !/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

/**
 * Converts a numeric PKR amount into formal Pakistani English words
 * (Thousand, Lakh, Crore, Arab).
 */
export function numberToEnglishWordsPak(rawAmount: number | string, includeCurrency = true): string {
  const parsed = parseNumericAmount(rawAmount);
  if (parsed === null || parsed < 0) return '';
  const whole = Math.floor(parsed);
  if (whole === 0) return includeCurrency ? 'Zero Rupees Only' : 'Zero';

  if (whole > 999_999_999_999) {
    return includeCurrency ? `${whole.toLocaleString('en-PK')} Rupees Only` : whole.toLocaleString('en-PK');
  }

  const parts: string[] = [];
  let n = whole;

  const arab = Math.floor(n / 1_000_000_000);
  n %= 1_000_000_000;
  if (arab > 0) parts.push(`${threeDigitsEn(arab)} Arab`);

  const crore = Math.floor(n / 10_000_000);
  n %= 10_000_000;
  if (crore > 0) parts.push(`${twoDigitsEn(crore)} Crore`);

  const lakh = Math.floor(n / 100_000);
  n %= 100_000;
  if (lakh > 0) parts.push(`${twoDigitsEn(lakh)} Lakh`);

  const thousand = Math.floor(n / 1_000);
  n %= 1_000;
  if (thousand > 0) parts.push(`${twoDigitsEn(thousand)} Thousand`);

  if (n > 0) parts.push(threeDigitsEn(n));

  const words = parts.join(' ').trim();
  return includeCurrency ? `${words} Rupees Only` : words;
}

/**
 * Converts a numeric PKR amount into formal Pakistani Urdu words
 * (ہزار، لاکھ، کروڑ، ارب).
 */
export function numberToUrduWordsPak(rawAmount: number | string, includeCurrency = true): string {
  const parsed = parseNumericAmount(rawAmount);
  if (parsed === null || parsed < 0) return '';
  const whole = Math.floor(parsed);
  if (whole === 0) return includeCurrency ? 'صفر روپے صرف' : 'صفر';

  if (whole > 999_999_999_999) {
    return includeCurrency ? `${whole.toLocaleString('en-PK')} روپے صرف` : whole.toLocaleString('en-PK');
  }

  const parts: string[] = [];
  let n = whole;

  const arab = Math.floor(n / 1_000_000_000);
  n %= 1_000_000_000;
  if (arab > 0) parts.push(`${threeDigitsUr(arab)} ارب`);

  const crore = Math.floor(n / 10_000_000);
  n %= 10_000_000;
  if (crore > 0) parts.push(`${twoDigitsUr(crore)} کروڑ`);

  const lakh = Math.floor(n / 100_000);
  n %= 100_000;
  if (lakh > 0) parts.push(`${twoDigitsUr(lakh)} لاکھ`);

  const thousand = Math.floor(n / 1_000);
  n %= 1_000;
  if (thousand > 0) parts.push(`${twoDigitsUr(thousand)} ہزار`);

  if (n > 0) parts.push(threeDigitsUr(n));

  const words = parts.join(' ').trim();
  return includeCurrency ? `${words} روپے صرف` : words;
}

const MONETARY_KEYWORDS = [
  'amount',
  'price',
  'rent',
  'advance',
  'bayana',
  'token',
  'consideration',
  'loan',
  'deposit',
  'security',
  'fee',
  'value',
  'salary',
  'compensation',
  'capital',
  'share_value',
  'qimat',
  'raqam',
  'pkr',
  'rupees',
  'kiraya',
];

const NON_MONETARY_KEYWORDS = [
  'cnic',
  'phone',
  'mobile',
  'serial',
  'year',
  'month',
  'day',
  'age',
  'area',
  'marla',
  'kanal',
  'chassis',
  'engine',
  'registration',
  'model',
  'duration',
  'count',
  'khasra',
  'khatooni',
];

export function isMonetaryField(field: FormField): boolean {
  const key = (field.placeholder_key || '').toLowerCase();
  const label = `${field.label || ''} ${field.label_ur || ''}`.toLowerCase();
  if (NON_MONETARY_KEYWORDS.some((kw) => key.includes(kw) || label.includes(kw))) {
    return false;
  }
  if (MONETARY_KEYWORDS.some((kw) => key.includes(kw) || label.includes(kw))) {
    return true;
  }
  return field.field_type === 'amount';
}
