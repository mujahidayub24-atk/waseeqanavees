import type {
  LegalFormTemplate,
  VehicleAgreementGroupCode,
  VehicleDocCategoryDefinition,
  VehicleDocCategoryId,
} from '../types';

/**
 * 12 Vehicle Types shown directly under Category 4: Vehicles / گاڑیاں (NO subcategories).
 * One agreement/document can belong to multiple vehicle types.
 */
export const VEHICLE_DOC_CATEGORIES: VehicleDocCategoryDefinition[] = [
  {
    id: 'veh-car',
    orderNumber: 1,
    name: 'Car / Motor Car',
    name_ur: 'کار / موٹر کار',
    shortName: 'Car',
    shortName_ur: 'موٹر کار',
    description: 'Private sedans, hatchbacks, passenger motor cars, sale deeds, rentals, transfers, and affidavits.',
    description_ur: 'پرائیویٹ کار، سیڈان، ہیچ بیک اور موٹر کار کی خرید و فروخت، کرایہ، انتقال اور حلف نامے۔',
    icon: 'Car',
    accent: 'emerald',
  },
  {
    id: 'veh-motorcycle',
    orderNumber: 2,
    name: 'Motorcycle / Bike',
    name_ur: 'موٹر سائیکل / بائیک',
    shortName: 'Motorcycle',
    shortName_ur: 'موٹر سائیکل',
    description: 'Motorcycles, bikes, scooters, installment plans, sale receipts, rentals, and ownership transfers.',
    description_ur: 'موٹر سائیکل، بائیک اور اسکوٹر کی خرید و فروخت، اقساط، کرایہ اور ملکیت منتقلی کی دستاویزات۔',
    icon: 'Bike',
    accent: 'amber',
  },
  {
    id: 'veh-jeep-suv',
    orderNumber: 3,
    name: 'Jeep / SUV',
    name_ur: 'جیپ / ایس یو وی',
    shortName: 'Jeep / SUV',
    shortName_ur: 'جیپ / SUV',
    description: '4x4 jeeps, SUVs, crossovers, double-cabin cruisers, sale, lease, hire, and transfer documents.',
    description_ur: '4x4 جیپ، ایس یو وی اور کروس اوور گاڑیوں کے معاہدے، کرایہ نامے، انتقال اور حلف نامے۔',
    icon: 'CarFront',
    accent: 'sky',
  },
  {
    id: 'veh-van',
    orderNumber: 4,
    name: 'Van / Mini Van',
    name_ur: 'وین / منی وین',
    shortName: 'Van / Mini Van',
    shortName_ur: 'وین / منی وین',
    description: 'Passenger vans, hi-roofs, school/staff vans, commercial carriage, rental, and transfer agreements.',
    description_ur: 'ہائی روف، مسافر وین، اسکول/اسٹاف وین اور منی وین کے کرایہ، کنٹریکٹ اور خرید و فروخت معاہدے۔',
    icon: 'BusFront',
    accent: 'violet',
  },
  {
    id: 'veh-pickup',
    orderNumber: 5,
    name: 'Pickup',
    name_ur: 'پک اپ / ڈالہ',
    shortName: 'Pickup',
    shortName_ur: 'پک اپ / ڈالہ',
    description: 'Single/double cabin pickups, loaders, delivery vehicles, hire contracts, sales, and leases.',
    description_ur: 'سنگل و ڈبل کیبن پک اپ اور ڈالہ گاڑیوں کی خرید و فروخت، کرایہ، ترسیل اور انتقال کے معاہدے۔',
    icon: 'Truck',
    accent: 'emerald',
  },
  {
    id: 'veh-truck',
    orderNumber: 6,
    name: 'Truck / Heavy Vehicle',
    name_ur: 'ٹرک / ہیوی وہیکل',
    shortName: 'Truck / Heavy',
    shortName_ur: 'ٹرک / ہیوی',
    description: 'Cargo trucks, dumpers, tankers, heavy goods carriers, freight transport, partnerships, and sales.',
    description_ur: 'کارگو ٹرک، ڈمپر، ٹینکر اور ہیوی گاڑیوں کی مال برداری، خرید و فروخت، شراکت اور لیز معاہدے۔',
    icon: 'Truck',
    accent: 'amber',
  },
  {
    id: 'veh-bus-coaster',
    orderNumber: 7,
    name: 'Bus / Coaster',
    name_ur: 'بس / کوسٹر',
    shortName: 'Bus / Coaster',
    shortName_ur: 'بس / کوسٹر',
    description: 'Passenger buses, coasters, tourist coaches, contract carriage, staff transport, and rental deeds.',
    description_ur: 'مسافر بس، کوسٹر، کوچز، کنٹریکٹ کیریج، اسٹاف ٹرانسپورٹ اور کرایہ معاہدے۔',
    icon: 'Bus',
    accent: 'sky',
  },
  {
    id: 'veh-tractor',
    orderNumber: 8,
    name: 'Tractor',
    name_ur: 'ٹریکٹر',
    shortName: 'Tractor',
    shortName_ur: 'ٹریکٹر',
    description: 'Agricultural and commercial tractors, trolleys, installment purchases, rentals, and maintenance.',
    description_ur: 'زرعی و کمرشل ٹریکٹر، ٹرالی، اقساط پر خریداری، کرایہ، مرمت اور انتقالِ ملکیت کے معاہدے۔',
    icon: 'Tractor',
    accent: 'emerald',
  },
  {
    id: 'veh-loader',
    orderNumber: 9,
    name: 'Loader / Construction Vehicle',
    name_ur: 'لوڈر / تعمیراتی گاڑی',
    shortName: 'Loader / Const.',
    shortName_ur: 'لوڈر / تعمیراتی',
    description: 'Wheel loaders, excavators, cranes, concrete mixers, earth-moving and construction vehicles.',
    description_ur: 'ویل لوڈر، ایکسکیویٹر، کرین، مکسر اور تعمیراتی مشینری/گاڑیوں کے معاہدے، کرایہ اور مرمت۔',
    icon: 'Wrench',
    accent: 'rose',
  },
  {
    id: 'veh-rickshaw',
    orderNumber: 10,
    name: 'Rickshaw',
    name_ur: 'رکشہ',
    shortName: 'Rickshaw',
    shortName_ur: 'رکشہ',
    description: 'Auto rickshaws, Qingqi / loader rickshaws, installment plans, daily/monthly rent, and transfers.',
    description_ur: 'آٹو رکشہ، چنگ چی اور لوڈر رکشہ کی خرید و فروخت، اقساط، روزانہ/ماہانہ کرایہ اور حلف نامے۔',
    icon: 'Navigation',
    accent: 'amber',
  },
  {
    id: 'veh-trailer',
    orderNumber: 11,
    name: 'Trailer / Commercial Vehicle',
    name_ur: 'ٹریلر / کمرشل گاڑی',
    shortName: 'Trailer / Comm.',
    shortName_ur: 'ٹریلر / کمرشل',
    description: 'Long trailers, flatbeds, container carriers, commercial fleets, freight contracts, and financing.',
    description_ur: 'لانگ ٹریلر، کنٹینر کیریئر اور کمرشل فلیٹ گاڑیوں کے ٹرانسپورٹ، لیز، فنانس اور خرید و فروخت معاہدے۔',
    icon: 'Container',
    accent: 'violet',
  },
  {
    id: 'veh-other',
    orderNumber: 12,
    name: 'Other Vehicles',
    name_ur: 'دیگر گاڑیاں',
    shortName: 'Other Vehicles',
    shortName_ur: 'دیگر گاڑیاں',
    description: 'Ambulances, specialized vans, electric vehicles, forklifts, and all other motorized vehicles.',
    description_ur: 'ایمبولینس، الیکٹرک گاڑیاں، فورک لفٹر اور دیگر تمام خصوصی گاڑیوں کی دستاویزات و معاہدے۔',
    icon: 'Car',
    accent: 'slate',
  },
];

export const ALL_VEHICLE_CATEGORY_IDS: VehicleDocCategoryId[] = VEHICLE_DOC_CATEGORIES.map((c) => c.id);

export const VEHICLE_AGREEMENT_GROUPS: Record<
  VehicleAgreementGroupCode,
  { code: VehicleAgreementGroupCode; name: string; name_ur: string }
> = {
  A: { code: 'A', name: 'Vehicle Sale & Purchase', name_ur: 'گاڑی کی خرید و فروخت' },
  B: { code: 'B', name: 'Vehicle Ownership & Transfer', name_ur: 'ملکیت و انتقالِ گاڑی' },
  C: { code: 'C', name: 'Vehicle Rent & Lease', name_ur: 'گاڑی کا کرایہ و لیز' },
  D: { code: 'D', name: 'Vehicle Hire & Commercial Use', name_ur: 'کمرشل استعمال و ٹرانسپورٹ معاہدے' },
  E: { code: 'E', name: 'Vehicle Partnership & Finance', name_ur: 'شراکت داری و فنانس' },
  F: { code: 'F', name: 'Vehicle Maintenance & Repair', name_ur: 'مرمت و دیکھ بھال (ورکشاپ)' },
  G: { code: 'G', name: 'Vehicle Affidavits & Declarations', name_ur: 'حلف نامے و اعلانات' },
};

/**
 * Resolves which of the 12 Vehicle Types a Category 4 template belongs to.
 * Supports explicit multi-type assignment (`vehicle_category_ids`) and gracefully
 * infers types for any pre-existing vehicle templates without modifying them.
 */
export function getTemplateVehicleCategoryIds(template: LegalFormTemplate): VehicleDocCategoryId[] {
  if (Array.isArray(template.vehicle_category_ids) && template.vehicle_category_ids.length > 0) {
    return template.vehicle_category_ids;
  }
  if (template.category_id !== 'cat-stamps') return [];
  const hay = `${template.id} ${template.title} ${template.title_ur} ${template.description} ${template.description_ur}`.toLowerCase();
  const inferred = new Set<VehicleDocCategoryId>();
  if (/(موٹر کار|کار|car|sedan|motor)/.test(hay)) inferred.add('veh-car');
  if (/(موٹر سائیکل|بائیک|motorcycle|bike)/.test(hay)) inferred.add('veh-motorcycle');
  if (/(جیپ|jeep|suv|4x4)/.test(hay)) inferred.add('veh-jeep-suv');
  if (/(وین|van|hi-roof|ہائی روف)/.test(hay)) inferred.add('veh-van');
  if (/(پک اپ|ڈالہ|pickup)/.test(hay)) inferred.add('veh-pickup');
  if (/(ٹرک|ہیوی|truck|heavy|dumper)/.test(hay)) inferred.add('veh-truck');
  if (/(بس|کوسٹر|bus|coaster|coach)/.test(hay)) inferred.add('veh-bus-coaster');
  if (/(ٹریکٹر|tractor)/.test(hay)) inferred.add('veh-tractor');
  if (/(لوڈر|تعمیراتی|loader|excavator|crane)/.test(hay)) inferred.add('veh-loader');
  if (/(رکشہ|چنگ چی|rickshaw)/.test(hay)) inferred.add('veh-rickshaw');
  if (/(ٹریلر|کمرشل|trailer|commercial|freight)/.test(hay)) inferred.add('veh-trailer');
  if (inferred.size === 0 && /(گاڑی|وہیکل|vehicle|excise|ایکسائز|اقساط|installment|transport|ٹرانسپورٹ)/.test(hay)) {
    return [...ALL_VEHICLE_CATEGORY_IDS];
  }
  if (inferred.size === 0) {
    inferred.add('veh-other');
  }
  return Array.from(inferred);
}
