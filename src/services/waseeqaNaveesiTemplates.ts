import { LegalFormTemplate } from '../types';
import { WASEEQA_CIVIL_AND_TRANSLATION_TEMPLATES } from './waseeqaCivilTranslationsTemplates';
import { WASEEQA_COURTS_AND_APPS_TEMPLATES } from './waseeqaCourtsAndAppsTemplates';

export const WASEEQA_NAVEESI_TEMPLATES: LegalFormTemplate[] = [
  ...WASEEQA_CIVIL_AND_TRANSLATION_TEMPLATES,
  ...WASEEQA_COURTS_AND_APPS_TEMPLATES,
];
