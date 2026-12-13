import type { LegalFormTemplate } from '../types';
import { compileOverseasTemplate } from './overseasModuleFields';
import { OVERSEAS_SPECS_PART1 } from './overseasCatalogPart1';
import { OVERSEAS_SPECS_PART2 } from './overseasCatalogPart2';

export const ALL_OVERSEAS_SPECS = [
  ...OVERSEAS_SPECS_PART1,
  ...OVERSEAS_SPECS_PART2,
];

/**
 * All 56 complete bilingual (English + Urdu) Overseas & Immigration Documentation templates
 * for Category 9: Overseas & Immigration Documentation (Groups A–F):
 * - Group A: 10 Visa & Immigration Applications
 * - Group B: 11 Overseas Employment Documents
 * - Group C: 8 Sponsorship & Guarantee Documents
 * - Group D: 9 Travel & Overseas Declarations
 * - Group E: 8 Overseas Property & Power of Attorney
 * - Group F: 10 Overseas Personal & Family Documents
 */
export const OVERSEAS_MODULE_TEMPLATES: LegalFormTemplate[] =
  ALL_OVERSEAS_SPECS.map(compileOverseasTemplate);

export const OVERSEAS_MODULE_TEMPLATE_ID_SET = new Set<string>(
  OVERSEAS_MODULE_TEMPLATES.map((t) => t.id)
);
