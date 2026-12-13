import type { LegalFormTemplate } from '../types';
import { compilePropertyAgreementTemplate } from './propertyModuleFields';
import { PROPERTY_SPECS_PART_1 } from './propertyModuleCatalogPart1';
import { PROPERTY_SPECS_PART_2 } from './propertyModuleCatalogPart2';
import { FOUR_PARTY_PROPERTY_PARTITION_TEMPLATE } from './propertyFourPartyPartitionTemplate';

export const ALL_PROPERTY_AGREEMENT_SPECS = [
  ...PROPERTY_SPECS_PART_1,
  ...PROPERTY_SPECS_PART_2,
];

/**
 * Complete catalog of Property Documentation & Agreement templates
 * across Groups A–G, mapped directly to the 6 main Property Categories (no subcategories),
 * each with FULL usable Urdu (RTL) and English (LTR) legal wording, dynamic placeholders,
 * complete property particulars, witnesses, provincial editability note, and legal disclaimer.
 */
export const PROPERTY_MODULE_TEMPLATES: LegalFormTemplate[] = [
  ...ALL_PROPERTY_AGREEMENT_SPECS.map((spec) => compilePropertyAgreementTemplate(spec)),
  FOUR_PARTY_PROPERTY_PARTITION_TEMPLATE,
];

export const PROPERTY_MODULE_TEMPLATE_ID_SET = new Set<string>(
  PROPERTY_MODULE_TEMPLATES.map((t) => t.id)
);
