import type { LegalFormTemplate } from '../types';
import { IDENTITY_PASSPORT_CATALOG_TEMPLATES } from './identityPassportCatalog';

export const IDENTITY_PASSPORT_MODULE_TEMPLATES: LegalFormTemplate[] = [
  ...IDENTITY_PASSPORT_CATALOG_TEMPLATES,
];

export const IDENTITY_PASSPORT_MODULE_TEMPLATE_ID_SET = new Set<string>(
  IDENTITY_PASSPORT_MODULE_TEMPLATES.map((t) => t.id)
);
