import type { LegalFormTemplate } from '../types';
import { compileLocalGovtTemplate } from './localGovtModuleFields';
import { LOCAL_GOVT_SPECS_PART_1 } from './localGovtCatalogPart1';
import { LOCAL_GOVT_SPECS_PART_2 } from './localGovtCatalogPart2';

/**
 * Complete built-in collection of 86 bilingual Urdu & English templates
 * for Category 11: Local Government & Municipal Services (لوکل گورنمنٹ و میونسپل سروسز).
 * Covers Sections A-H plus jurisdiction-specific Cantonment Board, Development Authority,
 * and provincial Punjab/Sindh/KP/Balochistan/ICT legal workflows.
 */
export const LOCAL_GOVT_MODULE_TEMPLATES: LegalFormTemplate[] = [
  ...LOCAL_GOVT_SPECS_PART_1,
  ...LOCAL_GOVT_SPECS_PART_2,
].map(compileLocalGovtTemplate);

export const LOCAL_GOVT_MODULE_TEMPLATE_ID_SET = new Set<string>(
  LOCAL_GOVT_MODULE_TEMPLATES.map((t) => t.id)
);
