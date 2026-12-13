import type { LegalFormTemplate } from '../types';
import { compileBankBusinessAgreementTemplate } from './bankBusinessModuleFields';
import { BANK_BUSINESS_SPECS_PART1 } from './bankBusinessCatalogPart1';
import { BANK_BUSINESS_SPECS_PART_2 } from './bankBusinessCatalogPart2';
import { BANK_BUSINESS_SPECS_PART3 } from './bankBusinessCatalogPart3';

export const ALL_BANK_BUSINESS_AGREEMENT_SPECS = [
  ...BANK_BUSINESS_SPECS_PART1,
  ...BANK_BUSINESS_SPECS_PART_2,
  ...BANK_BUSINESS_SPECS_PART3,
];

/**
 * All 90 complete bilingual (Urdu + English) Banking & Business Documents
 * for Category 8: Banking & Business Documentation (Groups A–E).
 * - Group A: 25 Banking Documents
 * - Group B: 25 Business Agreements
 * - Group C: 15 Shop, Office & Commercial Business Documents
 * - Group D: 15 Money, Payment & Transaction Documents
 * - Group E: 10 Business Affidavits & Declarations
 */
export const BANK_BUSINESS_MODULE_TEMPLATES: LegalFormTemplate[] =
  ALL_BANK_BUSINESS_AGREEMENT_SPECS.map(compileBankBusinessAgreementTemplate);

export const BANK_BUSINESS_MODULE_TEMPLATE_ID_SET = new Set<string>(
  BANK_BUSINESS_MODULE_TEMPLATES.map((t) => t.id)
);

export const BANK_BUSINESS_MODULE_BUILTIN_ID_SET = BANK_BUSINESS_MODULE_TEMPLATE_ID_SET;

