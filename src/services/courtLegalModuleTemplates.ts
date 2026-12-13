import type { LegalFormTemplate } from '../types';
import { compileCourtLegalTemplate } from './courtLegalModuleFields';
import { COURT_LEGAL_SPECS_PART1 } from './courtLegalCatalogPart1';
import { COURT_LEGAL_SPECS_PART2 } from './courtLegalCatalogPart2';

export const ALL_COURT_LEGAL_SPECS = [
  ...COURT_LEGAL_SPECS_PART1,
  ...COURT_LEGAL_SPECS_PART2,
];

/**
 * All 53 complete bilingual (Urdu + English) Court & Legal Documentation templates
 * for Category 6: Court & Legal Documentation (Groups A–E):
 * - Group A: 12 Court Applications & Petitions
 * - Group B: 12 Affidavits & Undertakings
 * - Group C: 10 Legal Notices & Replies
 * - Group D: 10 Family & Civil Legal Documents
 * - Group E: 9 Criminal & General Legal Applications
 */
export const COURT_LEGAL_MODULE_TEMPLATES: LegalFormTemplate[] =
  ALL_COURT_LEGAL_SPECS.map(compileCourtLegalTemplate);

export const COURT_LEGAL_MODULE_TEMPLATE_ID_SET = new Set<string>(
  COURT_LEGAL_MODULE_TEMPLATES.map((t) => t.id)
);
