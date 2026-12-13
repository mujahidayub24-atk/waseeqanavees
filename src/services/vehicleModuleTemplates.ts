import type { LegalFormTemplate } from '../types';
import { compileVehicleAgreementTemplate } from './vehicleModuleFields';
import { VEHICLE_AGREEMENT_SPECS_PART1 } from './vehicleModuleCatalogPart1';
import { VEHICLE_AGREEMENT_SPECS_PART2 } from './vehicleModuleCatalogPart2';

export const ALL_VEHICLE_AGREEMENT_SPECS = [
  ...VEHICLE_AGREEMENT_SPECS_PART1,
  ...VEHICLE_AGREEMENT_SPECS_PART2,
];

/**
 * All 71 complete bilingual (Urdu + English) Vehicle Agreements & Documents
 * for Category 4: Vehicles / گاڑیاں (Groups A–G across all 12 Vehicle Types).
 */
export const VEHICLE_MODULE_TEMPLATES: LegalFormTemplate[] = ALL_VEHICLE_AGREEMENT_SPECS.map(
  compileVehicleAgreementTemplate
);

export const VEHICLE_MODULE_BUILTIN_ID_SET = new Set<string>(
  VEHICLE_MODULE_TEMPLATES.map((t) => t.id)
);
