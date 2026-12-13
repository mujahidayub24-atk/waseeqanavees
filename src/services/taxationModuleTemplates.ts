import type { LegalFormTemplate } from '../types';
import { compileTaxationTemplate } from './taxationModuleFields';
import { TAXATION_SPECS_PART1 } from './taxationCatalogPart1';
import { TAXATION_SPECS_PART2 } from './taxationCatalogPart2';

/**
 * Category 10 – Taxation, Excise & Income Tax Affairs (ٹیکس، ایکسائز و ٹیکسیشن امور)
 * 66 Complete Bilingual (Urdu + English) Dynamic Templates across 5 Sections (A–E):
 *  - Group A: Income Tax & FBR Documents (16)
 *  - Group B: Sales Tax & Business Tax (11 — including Provincial PRA/SRB/KPRA/BRA)
 *  - Group C: Excise & Motor Vehicle Documents (18 — including Punjab, Sindh, ICT/KP/Balochistan)
 *  - Group D: Property & Other Tax Documents (9 — including Provincial Professional Tax)
 *  - Group E: Tax Appeals & Legal Documents (12)
 */
export const TAXATION_MODULE_TEMPLATES: LegalFormTemplate[] = [
  ...TAXATION_SPECS_PART1,
  ...TAXATION_SPECS_PART2,
].map(compileTaxationTemplate);

export const TAXATION_MODULE_TEMPLATE_ID_SET = new Set<string>(
  TAXATION_MODULE_TEMPLATES.map((t) => t.id)
);
