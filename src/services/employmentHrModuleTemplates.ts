import type { LegalFormTemplate } from '../types';
import { EMPLOYMENT_HR_CATALOG_PART1 } from './employmentHrCatalogPart1';
import { EMPLOYMENT_HR_CATALOG_PART2 } from './employmentHrCatalogPart2';

export const EMPLOYMENT_HR_MODULE_TEMPLATES: LegalFormTemplate[] = [
  ...EMPLOYMENT_HR_CATALOG_PART1,
  ...EMPLOYMENT_HR_CATALOG_PART2,
];

export const EMPLOYMENT_HR_MODULE_TEMPLATE_ID_SET = new Set<string>(
  EMPLOYMENT_HR_MODULE_TEMPLATES.map((t) => t.id)
);
