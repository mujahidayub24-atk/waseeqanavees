import type { RevenueHubCategoryKey } from '../data/revenueHubCatalog';

import heroVisualBannerImg from '../assets/images/hero_visual_legal_banner_1796671150464.jpg';
import hubCatDeedImg from '../assets/images/hub_cat_deed_1795940823464.jpg';
import hubCatWirasatImg from '../assets/images/hub_cat_wirasat_1795940823742.jpg';
import hubCatPatwarImg from '../assets/images/hub_cat_patwar_1795940824273.jpg';
import hubCatStampsImg from '../assets/images/hub_cat_stamps_1795940824200.jpg';
import hubCatVehiclesImg from '../assets/images/cat4_vehicles_agreements_1796921086219.jpg';
import hubCatCivicImg from '../assets/images/cat5_cnic_passport_main_1796976191401.jpg';
import hubCatCourtsImg from '../assets/images/cat6_court_legal_main_1796839754772.jpg';
import hubCatCalculatorsImg from '../assets/images/hub_cat_calculators_1796017978381.jpg';
import hubCatPropertyImg from '../assets/images/hub_cat_property_1796030002052.jpg';
import hubCatBankBusinessImg from '../assets/images/cat8_bank_business_1796921421409.jpg';
import hubCatOverseasImg from '../assets/images/cat9_overseas_premium_1796983964785.jpg';
import hubCatTaxationImg from '../assets/images/cat10_taxation_excise_main_1796966539260.jpg';
import hubCatLocalGovtImg from '../assets/images/cat11_local_govt_main_1796967758716.jpg';
import hubCatEmploymentHrImg from '../assets/images/cat12_employment_hr_main_1796976916100.jpg';
import hubCatUtilitiesImg from '../assets/images/cat13_utilities_services_main_1796999848437.jpg';
import hubCatPoliceFiaImg from '../assets/images/cat14_police_fia_reports_main_1796999847597.jpg';
import hubCatFamilyUcImg from '../assets/images/cat15_family_uc_affairs_main_1796999848859.jpg';
import hubCatEducationImg from '../assets/images/cat16_education_degrees_main_1796999847708.jpg';
import hubCatAgricultureImg from '../assets/images/cat17_agriculture_farm_lease_main_1796999849229.jpg';
import hubCatGovtComplaintsImg from '../assets/images/cat18_govt_complaints_rights_main_1797090125178.jpg';

import catHibaOwnershipImg from '../assets/images/cat_hiba_ownership_1796671152278.jpg';
import catIqrarnamaAgreementImg from '../assets/images/cat_iqrarnama_agreement_1796671154366.jpg';
import catMukhtarnamaPoaImg from '../assets/images/cat_mukhtarnama_poa_1796671153667.jpg';
import catHalafnamaAffidavitImg from '../assets/images/cat_halafnama_affidavit_1796671155898.jpg';
import catRegistryArchiveImg from '../assets/images/cat_registry_archive_1796671156674.jpg';

export const HERO_VISUAL_BANNER_IMG = heroVisualBannerImg;

export const TOPIC_VISUAL_THUMBNAILS = {
  baiNama: hubCatPropertyImg,
  hibaNama: catHibaOwnershipImg,
  iqrarNama: catIqrarnamaAgreementImg,
  mukhtarNama: catMukhtarnamaPoaImg,
  halafNama: catHalafnamaAffidavitImg,
  stampPaper: hubCatStampsImg,
  vehicles: hubCatVehiclesImg,
  registry: catRegistryArchiveImg,
  deedHukam: hubCatDeedImg,
  wirasat: hubCatWirasatImg,
  patwar: hubCatPatwarImg,
  civic: hubCatCivicImg,
  courts: hubCatCourtsImg,
  calculators: hubCatCalculatorsImg,
  bankBusiness: hubCatBankBusinessImg,
  overseas: hubCatOverseasImg,
  taxation: hubCatTaxationImg,
  localGovt: hubCatLocalGovtImg,
  employmentHr: hubCatEmploymentHrImg,
  utilities: hubCatUtilitiesImg,
  policeFia: hubCatPoliceFiaImg,
  familyUc: hubCatFamilyUcImg,
  education: hubCatEducationImg,
  agriculture: hubCatAgricultureImg,
  govtComplaints: hubCatGovtComplaintsImg,
} as const;

export const HUB_CATEGORY_THUMBNAILS: Record<RevenueHubCategoryKey, string> = {
  deed: hubCatDeedImg,
  wirasat: hubCatWirasatImg,
  patwar: hubCatPatwarImg,
  stamps: hubCatVehiclesImg,
  civic: hubCatCivicImg,
  courts: hubCatCourtsImg,
  calculators: hubCatCalculatorsImg,
  property: hubCatPropertyImg,
  bank_business: hubCatBankBusinessImg,
  overseas: hubCatOverseasImg,
  taxation: hubCatTaxationImg,
  local_govt: hubCatLocalGovtImg,
  employment_hr: hubCatEmploymentHrImg,
  utilities: hubCatUtilitiesImg,
  police_fia: hubCatPoliceFiaImg,
  family_uc: hubCatFamilyUcImg,
  education: hubCatEducationImg,
  agriculture: hubCatAgricultureImg,
  govt_complaints: hubCatGovtComplaintsImg,
};

export const DEED_HUKAM_FORM_THUMBNAILS: Record<
  'form-1' | 'form-2' | 'form-3' | 'form-4' | 'form-5' | 'form-6',
  string
> = {
  'form-1': hubCatPropertyImg, // 1. بیع نامہ (Property Sale Deed & House Keys)
  'form-2': hubCatDeedImg, // 2. بیع نامہ مختیار نامہ (Registry Conveyance Deed)
  'form-3': catHibaOwnershipImg, // 3. ہبہ نامہ (Ownership Transfer Gift Deed)
  'form-4': catRegistryArchiveImg, // 4. ہبہ مختیار نامہ (Official Title Deed Registry)
  'form-5': catIqrarnamaAgreementImg, // 5. تبادلہ (Mutual Written Exchange Agreement)
  'form-6': catMukhtarnamaPoaImg, // 6. مختار نامہ عام (Power of Attorney & Scales)
};

/**
 * Resolves a cohesive, topic-accurate 16:9 editorial thumbnail for any legal document,
 * deed template, or portal module based on its Urdu/English title and keywords.
 */
export function getDeedTopicThumbnail(
  searchText: string,
  fallbackCategory: RevenueHubCategoryKey = 'deed'
): string {
  const normalized = searchText.toLowerCase();

  if (/(ہبہ|hiba|gift|واہب|موہوب)/.test(normalized)) {
    return catHibaOwnershipImg;
  }
  if (/(مختار نامہ|مختیار نامہ|mukhtar|power of attorney|\bpoa\b|ابطال مختار)/.test(normalized)) {
    return catMukhtarnamaPoaImg;
  }
  if (/(بیانِ حلفی|بیان حلفی|بیاناتِ حلفی|حلف نامہ|حلف|affidavit|oath|undertaking|انڈرٹیکنگ)/.test(normalized)) {
    return catHalafnamaAffidavitImg;
  }
  if (/(اقرار نامہ|معاہدہ|کرایہ|تبادلہ|شراکت|ٹھیکہ|بیعانہ|agreement|contract|rent|tabadala|bayana|arbitration|صلح|ثالثی)/.test(normalized)) {
    return catIqrarnamaAgreementImg;
  }
  if (/(بیع نامہ|جائیداد|مکان|پلاٹ|قبضہ|دخلی|sale deed|bai nama|property|possession)/.test(normalized)) {
    return hubCatPropertyImg;
  }
  if (/(گاڑی|موٹر کار|موٹرسائیکل|جیپ|ٹریکٹر|ٹرک|رکشہ|ٹرانسپورٹ|vehicle|motor car|motorcycle|jeep|tractor|truck|rickshaw|coaster)/.test(normalized)) {
    return hubCatVehiclesImg;
  }
  if (/(اسٹامپ|ای-اسٹامپ|چالان 32|estamp|stamp|challan)/.test(normalized)) {
    return hubCatStampsImg;
  }
  if (/(رجسٹری|وثیقہ|فائل کور|ڈیڈ حکم|registry|waseeqa|file cover|deed hukam|title deed)/.test(normalized)) {
    return catRegistryArchiveImg;
  }
  if (/(وراثت|جانشینی|شجرہ|شرعی|wirasat|inheritance|succession|shajra|sharia)/.test(normalized)) {
    return hubCatWirasatImg;
  }
  if (/(پٹوار|نقشہ|تقسیم اراضی|فرد بدر|نشان دہی|گرداوری|انتقال|patwar|naqsha|taqseem|fard|girdawari|intiqal)/.test(normalized)) {
    return hubCatPatwarImg;
  }
  if (/(کیلکولیٹر|رقبہ|سروے|آٹوکیڈ|calculator|survey|converter|share split)/.test(normalized)) {
    return hubCatCalculatorsImg;
  }
  if (/(انکم ٹیکس|سیلز ٹیکس|ودہولڈنگ|پراپرٹی ٹیکس|ٹوکن ٹیکس|ایکسائز|ٹیکس اپیل|ویلتھ اسٹیٹمنٹ|fbr|ntn|strn|taxation|income tax|sales tax|property tax|token tax|excise|tax refund|tax appeal)/.test(normalized)) {
    return hubCatTaxationImg;
  }
  if (/(لوکل گورنمنٹ|میونسپل|یونین کونسل|بلڈنگ پلان|تجاوزات|ٹریڈ لائسنس|سیوریج|اسٹریٹ لائٹ|کنٹونمنٹ|پیدائش سرٹیفکیٹ|وفات سرٹیفکیٹ|local government|local govt|municipal|union council|cantonment|building plan|encroachment|trade license|sewerage|street light|birth registration|death registration)/.test(normalized)) {
    return hubCatLocalGovtImg;
  }
  if (/(ملازمت|لیبر|تقرری|استعفیٰ|برطرفی|تنخواہ|سیلری سلپ|جوائننگ|ریلیونگ|ہراسانی|اوور ٹائم|رخصت|HR|employment|labour|resignation|termination|appointment letter|salary slip|joining report|relieving letter|workplace harassment|hr policy|performance evaluation)/.test(normalized)) {
    return hubCatEmploymentHrImg;
  }
  if (/(نادرا|شناختی کارڈ|ب فارم|ب-فارم|پاسپورٹ آفس|شہریت|ڈومیسائل|nadra|cnic|snic|b-form|\bcrc\b|\bfrc\b|biometric|citizenship|nationality|passport office|dgi&p|domicile)/.test(normalized)) {
    return hubCatCivicImg;
  }
  if (/(اوورسیز|بیرونِ ملک|بیرون ملک|ویزا|پاسپورٹ|امیگریشن|سفارت|اسپانسرشپ|overseas|visa|passport|immigration|embassy|mofa|sponsorship)/.test(normalized)) {
    return hubCatOverseasImg;
  }
  if (/(عدالت|اپیل|ضمانت|سپردداری|شفعہ|نوٹس|court|appeal|bail|notice)/.test(normalized)) {
    return hubCatCourtsImg;
  }
  if (/(بینک|قرض|چیک|پرونوٹ|رہن|فک الرہن|کاروبار|ztbl|bank|loan|mortgage|pronote|business)/.test(normalized)) {
    return hubCatBankBusinessImg;
  }
  if (/(بجلی|گیس|utility|wapda|lesco|iesco|sngpl|ssgc|meter)/.test(normalized)) {
    return hubCatUtilitiesImg;
  }
  if (/(پولیس|گمشدگی|سائبر کرائم|ایف آئی اے|police|fia|cybercrime|imei|\bfir\b)/.test(normalized)) {
    return hubCatPoliceFiaImg;
  }
  if (/(طلاق|خلع|مبارات|نکاح|حق مہر|حضانت|talaq|khula|mubaraat|nikah|custody|divorce)/.test(normalized)) {
    return hubCatFamilyUcImg;
  }
  if (/(تعلیم|بورڈ|یونیورسٹی|ڈگری|مائگریشن|اسکالرشپ|education|university|bise|ibcc|\bhec\b|sanad|degree|study gap)/.test(normalized)) {
    return hubCatEducationImg;
  }
  if (/(زراعت|زرعی|بٹائی|ٹیوب ویل|وارہ بندی|باغ|agriculture|theka nama|batai|tubewell|warabandi|orchard|harvester)/.test(normalized)) {
    return hubCatAgricultureImg;
  }
  if (/(محتسب|معلومات تک رسائی|پبلک انفارمیشن|شکایات سیل|انتظامی ناانصافی|غفلت|رشوت|سرکاری محکم|mohtasib|ombudsman|\brti\b|public information officer|maladministration|complaint cell|citizens' rights)/.test(normalized)) {
    return hubCatGovtComplaintsImg;
  }

  return HUB_CATEGORY_THUMBNAILS[fallbackCategory] || hubCatDeedImg;
}
