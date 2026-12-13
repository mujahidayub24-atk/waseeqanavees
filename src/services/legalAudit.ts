import { DraftPersonEntry, DynamicVariable, LegalAuditReport, LegalFormTemplate } from '../types';
import { StorageService } from './storage';
import { authorizedFetch } from './apiAuth';
import {
  buildPersonsScheduleHeading,
  formatPersonsDetailsText,
  templateHasExplicitPersonsPlaceholder,
} from './personFormHelpers';

export interface LegalAuditRequestPayload {
  documentText: string;
  documentTitle?: string;
  categoryName?: string;
  subcategoryName?: string;
  jurisdictionContext?: string;
  structuredContext?: string;
  uiLanguage: 'en' | 'ur';
  documentLanguage: 'en' | 'ur';
}

export interface LocalRegulationProfile {
  id: string;
  labelEn: string;
  labelUr: string;
  statutes: string;
  promptContext: string;
}

export const LOCAL_REGULATION_PROFILES: LocalRegulationProfile[] = [
  {
    id: 'general_contract',
    labelEn: 'General Civil & Contract Law',
    labelUr: 'عمومی معاہدات و دیوانی قانون',
    statutes: 'Contract Act 1872 · Qanun-e-Shahadat 1984 · Specific Relief Act 1877',
    promptContext:
      'Pakistani General Civil & Contract Law (Contract Act 1872 Sec. 10, 23, 73-74, Qanun-e-Shahadat Order 1984 Art. 17 two-witness attestation, Specific Relief Act 1877, Stamp Act 1899)',
  },
  {
    id: 'tenancy_rent',
    labelEn: 'Tenancy & Rented Premises',
    labelUr: 'کرایہ داری و رینٹ قوانین',
    statutes: 'Provincial Rented Premises Acts · Registration Act 1908 (11-Month Rule)',
    promptContext:
      'Pakistani Rented Premises & Tenancy Laws (Punjab Rented Premises Act 2009 / Sindh / Islamabad Rent Laws, Registration Act 1908 Sec. 17(1)(d) 11-month unregistered lease threshold, security deposit & notice period rules, utility clearance)',
  },
  {
    id: 'property_sale',
    labelEn: 'Property Sale / Bayana & Mutation',
    labelUr: 'جائیداد فروخت، بیعانہ و انتقال',
    statutes: 'Transfer of Property Act 1882 · Registration Act 1908 · Stamp Act 1899',
    promptContext:
      'Pakistani Immovable Property Sale, Token/Bayana & Mutation Regulations (Transfer of Property Act 1882 Sec. 54, Contract Act 1872 Sec. 74 reasonable forfeiture vs penalty, Registration Act 1908, Stamp Act 1899, Fard/Registry/NOC verification)',
  },
  {
    id: 'vehicle_sale',
    labelEn: 'Motor Vehicle Sale & Excise',
    labelUr: 'گاڑی فروخت و ایکسائز ٹرانسفر',
    statutes: 'Motor Vehicles Ordinance 1965 · Excise & Biometric Transfer Rules',
    promptContext:
      'Pakistani Motor Vehicle Sale Receipt & Excise Transfer Rules (Provincial Motor Vehicles Ordinance 1965, NADRA Biometric verification window, Engine/Chassis number accuracy, Open Transfer Letter liability & e-challan/token tax clearance indemnity)',
  },
  {
    id: 'affidavit_oath',
    labelEn: 'Affidavits, NOC & Declarations',
    labelUr: 'بیانِ حلفی، این او سی و اقرار نامہ',
    statutes: 'Oaths Act 1873 · Qanun-e-Shahadat 1984 · PPC Sec. 191-193',
    promptContext:
      'Pakistani Affidavit & Sworn Declaration Standards (Oaths Act 1873, Qanun-e-Shahadat Order 1984, Pakistan Penal Code Sec. 191-193 verification clause, Oath Commissioner attestation, CNIC & factual knowledge vs belief distinction)',
  },
  {
    id: 'employment_partnership',
    labelEn: 'Business Partnership & Employment',
    labelUr: 'کاروباری شراکت و ملازمت',
    statutes: 'Partnership Act 1932 · Contract Act Sec. 27 · Standing Orders',
    promptContext:
      'Pakistani Partnership & Employment Agreements (Partnership Act 1932 profit/loss sharing & dissolution, Contract Act 1872 Sec. 27 non-compete enforceability limits, notice pay & confidentiality)',
  },
];

/**
 * Builds the current draft text directly from template, form values, dynamic variables,
 * and additional clauses without blocking on unfinished required-field validation,
 * so the AI Legal Risk Audit can review both partially-filled and complete drafts.
 */
export function buildLiveDraftTextForAudit(
  template: LegalFormTemplate,
  formValues: Record<string, any>,
  dynamicVariables: DynamicVariable[]
): string {
  let rendered = template.fixed_legal_text || '';
  const placeholderRegex = /\{\{([a-zA-Z0-9_]+)\}\}/g;
  const keys = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = placeholderRegex.exec(rendered)) !== null) {
    keys.add(match[1]);
  }

  const personEntries = Array.isArray(formValues.__persons_entries)
    ? (formValues.__persons_entries as DraftPersonEntry[])
    : [];
  const formattedPersons = formatPersonsDetailsText(
    personEntries,
    template.person_form_config,
    template.language
  );

  for (const key of keys) {
    const fieldDef = template.fields.find((f) => f.placeholder_key === key);
    let valStr = '';
    if (key === 'persons_details' || key === 'persons_list' || key === 'persons_block') {
      valStr = formattedPersons || String(formValues[key] || '').trim();
    } else if (key === 'persons_count') {
      valStr = String(formValues[key] ?? personEntries.length ?? 0).trim();
    } else {
      const rawVal = formValues[key];
      valStr = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : '';
    }
    const replacement = valStr || `[${fieldDef?.label || key}]`;
    rendered = rendered.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), replacement);
  }

  let renderedWithVars = StorageService.applyDynamicVariablesToText(
    rendered,
    dynamicVariables
  ).text;

  if (formattedPersons && !templateHasExplicitPersonsPlaceholder(template.fixed_legal_text)) {
    const personsHeading = buildPersonsScheduleHeading(template.person_form_config, template.language);
    renderedWithVars = `${renderedWithVars}\n\n${personsHeading}\n${formattedPersons}`;
  }

  const extraClauses =
    typeof formValues.__additional_clauses === 'string'
      ? StorageService.applyDynamicVariablesToText(
          formValues.__additional_clauses.trim(),
          dynamicVariables
        ).text
      : '';

  if (!extraClauses) {
    return renderedWithVars;
  }

  const heading =
    template.language === 'ur'
      ? 'اضافی قانونی شقیں و خصوصی شرائط:'
      : 'ADDITIONAL LEGAL CLAUSES & SPECIAL COVENANTS:';

  return `${renderedWithVars}\n\n${heading}\n${extraClauses}`;
}

export async function runLegalRiskAudit(
  payload: LegalAuditRequestPayload
): Promise<LegalAuditReport> {
  const response = await authorizedFetch('/api/legal-audit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg =
      typeof data?.error === 'string' && data.error.trim()
        ? data.error
        : `Legal audit request failed (HTTP ${response.status}).`;
    throw new Error(errorMsg);
  }

  return data as LegalAuditReport;
}
