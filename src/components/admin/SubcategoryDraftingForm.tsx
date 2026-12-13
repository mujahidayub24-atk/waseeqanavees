import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Category,
  FormField,
  LegalAuditFinding,
  LegalAuditReport,
  LegalFormTemplate,
  LegalTemplateVersion,
  PreBuiltFormDefinition,
  StandardizedAssetVehicleBlock,
  StandardizedPartyBlock,
  StandardizedPaymentInstallment,
  StandardizedPaymentScheduleBlock,
  StandardizedSubcategoryDraftData,
  StandardizedWitnessCheckboxItem,
  Subcategory,
  TemplateFormInstance,
  User,
} from '../../types';
import { StorageService } from '../../services/storage';
import { expandTemplateFormInstances } from '../../services/defaultPreBuiltForms';
import {
  LOCAL_REGULATION_PROFILES,
  runLegalRiskAudit,
} from '../../services/legalAudit';
import { LegalRiskAuditPanel } from '../vendor/LegalRiskAuditPanel';
import { PlaceholdersSidePanel } from '../PlaceholdersSidePanel';
import {
  applyTemplatePlaceholderValues,
  buildHighlightedBodySegments,
  ExtractedPlaceholderItem,
  extractTemplatePlaceholders,
} from '../../utils/templatePlaceholders';
import {
  Braces,
  Building,
  Car,
  Check,
  CheckCircle2,
  CreditCard,
  Eye,
  FileText,
  Loader2,
  Plus,
  Rocket,
  Save,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

export interface CatalogTemplateEntry {
  template_id: string;
  latestVersion?: LegalTemplateVersion | null;
  publishedTemplate?: LegalFormTemplate | null;
}

export function createDefaultStandardizedDraft(): StandardizedSubcategoryDraftData {
  return {
    first_party: {
      enabled: true,
      role_label: 'Seller / 1st Party',
      name: '',
      father_name: '',
      cnic: '',
      mobile: '',
      address: '',
    },
    second_party: {
      enabled: true,
      role_label: 'Buyer / 2nd Party',
      name: '',
      father_name: '',
      cnic: '',
      mobile: '',
      address: '',
    },
    asset_vehicle: {
      asset_type: 'property',
      property_enabled: true,
      property_type: 'Residential Plot',
      property_area: '',
      property_khasra: '',
      property_location: '',
      property_boundaries: '',
      vehicle_enabled: false,
      vehicle_make_model: '',
      vehicle_reg_no: '',
      vehicle_chassis_no: '',
      vehicle_engine_no: '',
      vehicle_color_city: '',
    },
    payment_schedule: {
      enabled: true,
      total_amount: '',
      earnest_amount: '',
      remaining_amount: '',
      payment_mode: 'Pay Order / Cheque',
      final_date: '',
      installments: [],
    },
    witnesses_enabled: true,
    witnesses: [
      { id: 'wit-1', checked: true, name: '', father_name: '', cnic: '', address: '' },
      { id: 'wit-2', checked: true, name: '', father_name: '', cnic: '', address: '' },
    ],
    deed_date: '',
  };
}

function normalizeAssetType(
  propertyEnabled: boolean,
  vehicleEnabled: boolean
): StandardizedAssetVehicleBlock['asset_type'] {
  if (propertyEnabled && vehicleEnabled) return 'both';
  if (propertyEnabled) return 'property';
  if (vehicleEnabled) return 'vehicle';
  return 'none';
}

export function parseStandardizedDraftFromTemplate(
  ref?: LegalFormTemplate | LegalTemplateVersion | null
): StandardizedSubcategoryDraftData {
  const base = createDefaultStandardizedDraft();
  if (!ref) return base;

  if (ref.standardized_draft) {
    const sd = ref.standardized_draft;
    const propEnabled = Boolean(sd.asset_vehicle?.property_enabled);
    const vehEnabled = Boolean(sd.asset_vehicle?.vehicle_enabled);
    return {
      first_party: { ...base.first_party, ...(sd.first_party || {}) },
      second_party: { ...base.second_party, ...(sd.second_party || {}) },
      asset_vehicle: {
        ...base.asset_vehicle,
        ...(sd.asset_vehicle || {}),
        asset_type: normalizeAssetType(propEnabled, vehEnabled),
      },
      payment_schedule: {
        ...base.payment_schedule,
        ...(sd.payment_schedule || {}),
        installments: Array.isArray(sd.payment_schedule?.installments)
          ? sd.payment_schedule.installments.map((row, i) => ({
              id: row.id || `inst-${i + 1}`,
              description: row.description || '',
              due_date: row.due_date || '',
              amount: row.amount || '',
              status: row.status || 'scheduled',
            }))
          : [],
      },
      witnesses_enabled: sd.witnesses_enabled !== false,
      witnesses:
        Array.isArray(sd.witnesses) && sd.witnesses.length > 0
          ? sd.witnesses.map((w, idx) => ({
              id: w.id || `wit-${idx + 1}`,
              checked: Boolean(w.checked),
              name: w.name || '',
              father_name: w.father_name || '',
              cnic: w.cnic || '',
              address: w.address || '',
            }))
          : base.witnesses,
      deed_date: sd.deed_date || '',
      updated_at: sd.updated_at,
    };
  }

  // Fallback reconstruction from form_instances + fields.default_value
  const fieldMap = new Map<string, string>();
  (ref.fields || []).forEach((f) => {
    if (f.default_value !== undefined && f.default_value !== null) {
      fieldMap.set(f.placeholder_key, String(f.default_value));
    }
  });
  const getVal = (k: string) => fieldMap.get(k) || '';

  const instances = ref.form_instances || [];
  const hasInst = (prefix: string, formId?: string) =>
    instances.some((i) => i.prefix_override === prefix || (formId && i.form_id === formId));

  const firstPartyEnabled = instances.length > 0 ? hasInst('first_party') : true;
  const secondPartyEnabled = instances.length > 0 ? hasInst('second_party') : true;
  const propEnabled = hasInst('property', 'pbf-property');
  const vehEnabled = hasInst('vehicle', 'pbf-vehicle');
  const payEnabled = hasInst('payment', 'pbf-payment');
  const witInst = instances.find((i) => i.prefix_override === 'witness' || i.form_id === 'pbf-witness');
  const witCount = witInst ? Math.max(1, witInst.repeat_count || 2) : 2;
  const witEnabled = instances.length > 0 ? Boolean(witInst) : true;

  const witnesses: StandardizedWitnessCheckboxItem[] = Array.from(
    { length: Math.max(2, witCount) },
    (_, idx) => {
      const n = idx + 1;
      const pfx = witCount > 1 ? `witness_${n}` : 'witness';
      return {
        id: `wit-${n}`,
        checked: witEnabled && idx < witCount,
        name: getVal(`${pfx}_name`),
        father_name: getVal(`${pfx}_father`),
        cnic: getVal(`${pfx}_cnic`),
        address: getVal(`${pfx}_address`),
      };
    }
  );

  return {
    first_party: {
      enabled: firstPartyEnabled,
      role_label: 'Seller / 1st Party',
      name: getVal('first_party_name') || getVal('first_party_1_name'),
      father_name: getVal('first_party_father') || getVal('first_party_1_father'),
      cnic: getVal('first_party_cnic') || getVal('first_party_1_cnic'),
      mobile: getVal('first_party_mobile') || getVal('first_party_1_mobile'),
      address: getVal('first_party_address') || getVal('first_party_1_address'),
    },
    second_party: {
      enabled: secondPartyEnabled,
      role_label: 'Buyer / 2nd Party',
      name: getVal('second_party_name') || getVal('second_party_1_name'),
      father_name: getVal('second_party_father') || getVal('second_party_1_father'),
      cnic: getVal('second_party_cnic') || getVal('second_party_1_cnic'),
      mobile: getVal('second_party_mobile') || getVal('second_party_1_mobile'),
      address: getVal('second_party_address') || getVal('second_party_1_address'),
    },
    asset_vehicle: {
      asset_type: normalizeAssetType(propEnabled, vehEnabled),
      property_enabled: propEnabled,
      property_type: getVal('property_type') || 'Residential Plot',
      property_area: getVal('property_area'),
      property_khasra: getVal('property_khasra'),
      property_location: getVal('property_location'),
      property_boundaries: getVal('property_boundaries'),
      vehicle_enabled: vehEnabled,
      vehicle_make_model: getVal('vehicle_make_model'),
      vehicle_reg_no: getVal('vehicle_reg_no'),
      vehicle_chassis_no: getVal('vehicle_chassis_no'),
      vehicle_engine_no: getVal('vehicle_engine_no'),
      vehicle_color_city: getVal('vehicle_color_city'),
    },
    payment_schedule: {
      enabled: payEnabled,
      total_amount: getVal('payment_total_amount'),
      earnest_amount: getVal('payment_earnest_amount'),
      remaining_amount: getVal('payment_remaining_amount'),
      payment_mode: getVal('payment_mode') || 'Pay Order / Cheque',
      final_date: getVal('payment_final_date'),
      installments: [],
    },
    witnesses_enabled: witEnabled,
    witnesses,
    deed_date: getVal('deed_date'),
  };
}

function extractPlaceholdersFromText(bodyText: string): string[] {
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  const seen = new Set<string>();
  const ordered: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(bodyText)) !== null) {
    const key = m[1].trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }
  return ordered;
}

function humanizePlaceholderKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatInstallmentScheduleSummary(
  installments: StandardizedPaymentInstallment[],
  lang: 'ur' | 'en'
): string {
  const valid = installments.filter(
    (r) => r.description.trim() || r.due_date.trim() || r.amount.trim()
  );
  if (valid.length === 0) return '';
  return valid
    .map((r, i) => {
      const statusLabel =
        lang === 'ur'
          ? r.status === 'paid'
            ? 'ادا شدہ'
            : r.status === 'pending'
            ? 'زیرِ التواء'
            : 'طے شدہ'
          : r.status.toUpperCase();
      return `${i + 1}. ${r.description || (lang === 'ur' ? 'قسط' : 'Installment')} — ${
        r.due_date || '-'
      } — PKR ${r.amount || '0'} (${statusLabel})`;
    })
    .join('\n');
}

export function buildStandardizedTemplatePayload(
  draftData: StandardizedSubcategoryDraftData,
  preBuiltForms: PreBuiltFormDefinition[],
  bodyText: string,
  lang: 'ur' | 'en'
): {
  form_instances: TemplateFormInstance[];
  fields: FormField[];
  standardized_draft: StandardizedSubcategoryDraftData;
} {
  const instances: TemplateFormInstance[] = [];
  let sortOrder = 1;

  if (draftData.first_party.enabled) {
    instances.push({
      id: 'chk-first_party',
      form_id: 'pbf-general-person',
      repeat_count: 1,
      sort_order: sortOrder++,
      prefix_override: 'first_party',
      custom_label: draftData.first_party.role_label?.trim() || '1st Party',
      custom_label_ur: 'فریقِ اول',
    });
  }

  if (draftData.second_party.enabled) {
    instances.push({
      id: 'chk-second_party',
      form_id: 'pbf-general-person',
      repeat_count: 1,
      sort_order: sortOrder++,
      prefix_override: 'second_party',
      custom_label: draftData.second_party.role_label?.trim() || '2nd Party',
      custom_label_ur: 'فریقِ دوم',
    });
  }

  if (draftData.asset_vehicle.property_enabled) {
    instances.push({
      id: 'chk-property',
      form_id: 'pbf-property',
      repeat_count: 1,
      sort_order: sortOrder++,
      prefix_override: 'property',
      custom_label: 'Property Details (Asset)',
      custom_label_ur: 'تفصیل جائیداد',
    });
  }

  if (draftData.asset_vehicle.vehicle_enabled) {
    instances.push({
      id: 'chk-vehicle',
      form_id: 'pbf-vehicle',
      repeat_count: 1,
      sort_order: sortOrder++,
      prefix_override: 'vehicle',
      custom_label: 'Vehicle Details',
      custom_label_ur: 'تفصیل گاڑی',
    });
  }

  if (draftData.payment_schedule.enabled) {
    instances.push({
      id: 'chk-payment',
      form_id: 'pbf-payment',
      repeat_count: 1,
      sort_order: sortOrder++,
      prefix_override: 'payment',
      custom_label: 'Payment Schedule',
      custom_label_ur: 'ادائیگی کا شیڈول',
    });
  }

  const checkedWitnesses = draftData.witnesses_enabled
    ? draftData.witnesses.filter((w) => w.checked)
    : [];

  if (checkedWitnesses.length > 0) {
    instances.push({
      id: 'chk-witness',
      form_id: 'pbf-witness',
      repeat_count: checkedWitnesses.length,
      sort_order: sortOrder++,
      prefix_override: 'witness',
      custom_label: 'Witness',
      custom_label_ur: 'گواہ',
    });
  }

  const extraFields: FormField[] = [];
  if (bodyText.includes('{{deed_date}}') || (draftData.deed_date || '').trim()) {
    extraFields.push({
      id: 'fld-std-deed-date',
      label: 'Execution Date',
      label_ur: 'تاریخِ تحریر / معاہدہ',
      field_type: 'date',
      placeholder_key: 'deed_date',
      default_value: draftData.deed_date || '',
      required: false,
      section_id: 'draft_meta',
      section_title: 'Document Date',
      section_title_ur: 'تاریخ دستاویز',
    });
  }

  const scheduleSummary = formatInstallmentScheduleSummary(
    draftData.payment_schedule.installments || [],
    lang
  );
  if (
    draftData.payment_schedule.enabled &&
    (scheduleSummary || bodyText.includes('{{payment_installments_schedule}}'))
  ) {
    extraFields.push({
      id: 'fld-std-payment-schedule',
      label: 'Payment Installments Schedule',
      label_ur: 'اقساط / ادائیگی کا تفصیلی شیڈول',
      field_type: 'long_text',
      placeholder_key: 'payment_installments_schedule',
      default_value: scheduleSummary,
      required: false,
      section_id: 'payment_1',
      section_title: 'Payment Schedule',
      section_title_ur: 'ادائیگی کا شیڈول',
    });
  }

  const expandedFields = expandTemplateFormInstances(instances, preBuiltForms, extraFields);

  // Build map of default values entered inside the standardized form
  const defaultValues: Record<string, string> = {};
  if (draftData.first_party.enabled) {
    defaultValues.first_party_name = draftData.first_party.name;
    defaultValues.first_party_father = draftData.first_party.father_name;
    defaultValues.first_party_cnic = draftData.first_party.cnic;
    defaultValues.first_party_mobile = draftData.first_party.mobile;
    defaultValues.first_party_address = draftData.first_party.address;
  }
  if (draftData.second_party.enabled) {
    defaultValues.second_party_name = draftData.second_party.name;
    defaultValues.second_party_father = draftData.second_party.father_name;
    defaultValues.second_party_cnic = draftData.second_party.cnic;
    defaultValues.second_party_mobile = draftData.second_party.mobile;
    defaultValues.second_party_address = draftData.second_party.address;
  }
  if (draftData.asset_vehicle.property_enabled) {
    defaultValues.property_type = draftData.asset_vehicle.property_type;
    defaultValues.property_area = draftData.asset_vehicle.property_area;
    defaultValues.property_khasra = draftData.asset_vehicle.property_khasra;
    defaultValues.property_location = draftData.asset_vehicle.property_location;
    defaultValues.property_boundaries = draftData.asset_vehicle.property_boundaries;
  }
  if (draftData.asset_vehicle.vehicle_enabled) {
    defaultValues.vehicle_make_model = draftData.asset_vehicle.vehicle_make_model;
    defaultValues.vehicle_reg_no = draftData.asset_vehicle.vehicle_reg_no;
    defaultValues.vehicle_chassis_no = draftData.asset_vehicle.vehicle_chassis_no;
    defaultValues.vehicle_engine_no = draftData.asset_vehicle.vehicle_engine_no;
    defaultValues.vehicle_color_city = draftData.asset_vehicle.vehicle_color_city;
  }
  if (draftData.payment_schedule.enabled) {
    defaultValues.payment_total_amount = draftData.payment_schedule.total_amount;
    defaultValues.payment_earnest_amount = draftData.payment_schedule.earnest_amount;
    defaultValues.payment_remaining_amount = draftData.payment_schedule.remaining_amount;
    defaultValues.payment_mode = draftData.payment_schedule.payment_mode;
    defaultValues.payment_final_date = draftData.payment_schedule.final_date;
  }
  checkedWitnesses.forEach((w, idx) => {
    const pfx = checkedWitnesses.length > 1 ? `witness_${idx + 1}` : 'witness';
    defaultValues[`${pfx}_name`] = w.name;
    defaultValues[`${pfx}_father`] = w.father_name;
    defaultValues[`${pfx}_cnic`] = w.cnic;
    defaultValues[`${pfx}_address`] = w.address;
  });

  const hydratedFields = expandedFields.map((fld) => {
    const val = defaultValues[fld.placeholder_key];
    return val !== undefined && val !== '' ? { ...fld, default_value: val } : fld;
  });

  const existingKeys = new Set(hydratedFields.map((f) => f.placeholder_key));
  const missingBodyKeys = extractPlaceholdersFromText(bodyText)
    .filter((k) => !existingKeys.has(k))
    .map(
      (k, idx): FormField => ({
        id: `fld-body-${Date.now()}-${idx}`,
        placeholder_key: k,
        label: humanizePlaceholderKey(k),
        label_ur: humanizePlaceholderKey(k),
        field_type: k.includes('date')
          ? 'date'
          : k.includes('cnic')
          ? 'cnic'
          : k.includes('mobile') || k.includes('phone')
          ? 'mobile'
          : k.includes('amount')
          ? 'amount'
          : 'short_text',
        required: true,
      })
    );

  const normalizedDraft: StandardizedSubcategoryDraftData = {
    ...draftData,
    asset_vehicle: {
      ...draftData.asset_vehicle,
      asset_type: normalizeAssetType(
        draftData.asset_vehicle.property_enabled,
        draftData.asset_vehicle.vehicle_enabled
      ),
    },
    updated_at: new Date().toISOString(),
  };

  return {
    form_instances: instances,
    fields: [...hydratedFields, ...missingBodyKeys],
    standardized_draft: normalizedDraft,
  };
}

export function generateStandardizedBodyText(
  draft: StandardizedSubcategoryDraftData,
  docLang: 'ur' | 'en',
  draftTitle: string,
  embedEnteredValues = false
): string {
  const pick = (entered: string, placeholder: string) =>
    embedEnteredValues && entered.trim() ? entered.trim() : `{{${placeholder}}}`;

  const checkedWitnesses = draft.witnesses_enabled
    ? draft.witnesses.filter((w) => w.checked)
    : [];

  const lines: string[] = [];
  const heading = draftTitle.trim();

  if (docLang === 'ur') {
    lines.push(heading || 'قانونی معاہدہ / اقرار نامہ');
    lines.push('');
    lines.push(
      `یہ تحریر / معاہدہ آج مورخہ ${pick(draft.deed_date || '', 'deed_date')} کو درج ذیل فریقین کے مابین طے پایا:`
    );

    if (draft.first_party.enabled) {
      lines.push('');
      lines.push(`فریقِ اول (${draft.first_party.role_label || 'فریقِ اول'}):`);
      lines.push(
        `جناب ${pick(draft.first_party.name, 'first_party_name')} ولد/زوجہ ${pick(
          draft.first_party.father_name,
          'first_party_father'
        )} شناختی کارڈ نمبر ${pick(draft.first_party.cnic, 'first_party_cnic')} موبائل ${pick(
          draft.first_party.mobile,
          'first_party_mobile'
        )} ساکن ${pick(draft.first_party.address, 'first_party_address')}`
      );
    }

    if (draft.second_party.enabled) {
      lines.push('');
      lines.push(`فریقِ دوم (${draft.second_party.role_label || 'فریقِ دوم'}):`);
      lines.push(
        `جناب ${pick(draft.second_party.name, 'second_party_name')} ولد/زوجہ ${pick(
          draft.second_party.father_name,
          'second_party_father'
        )} شناختی کارڈ نمبر ${pick(draft.second_party.cnic, 'second_party_cnic')} موبائل ${pick(
          draft.second_party.mobile,
          'second_party_mobile'
        )} ساکن ${pick(draft.second_party.address, 'second_party_address')}`
      );
    }

    if (draft.asset_vehicle.property_enabled) {
      lines.push('');
      lines.push('تفصیل جائیداد / اثاثہ:');
      lines.push(
        `قسم: ${pick(draft.asset_vehicle.property_type, 'property_type')}، رقبہ: ${pick(
          draft.asset_vehicle.property_area,
          'property_area'
        )}، پلاٹ/خسرہ نمبر: ${pick(
          draft.asset_vehicle.property_khasra,
          'property_khasra'
        )}، محل وقوع: ${pick(
          draft.asset_vehicle.property_location,
          'property_location'
        )}، حدودِ اربعہ: ${pick(draft.asset_vehicle.property_boundaries, 'property_boundaries')}`
      );
    }

    if (draft.asset_vehicle.vehicle_enabled) {
      lines.push('');
      lines.push('تفصیل گاڑی:');
      lines.push(
        `میک و ماڈل: ${pick(draft.asset_vehicle.vehicle_make_model, 'vehicle_make_model')}، رجسٹریشن نمبر: ${pick(
          draft.asset_vehicle.vehicle_reg_no,
          'vehicle_reg_no'
        )}، چیسز نمبر: ${pick(
          draft.asset_vehicle.vehicle_chassis_no,
          'vehicle_chassis_no'
        )}، انجن نمبر: ${pick(
          draft.asset_vehicle.vehicle_engine_no,
          'vehicle_engine_no'
        )}، رنگ و شہر: ${pick(draft.asset_vehicle.vehicle_color_city, 'vehicle_color_city')}`
      );
    }

    if (draft.payment_schedule.enabled) {
      lines.push('');
      lines.push('تفصیلِ ادائیگی و شیڈول:');
      lines.push(
        `کل رقم: ${pick(draft.payment_schedule.total_amount, 'payment_total_amount')} روپے، وصول شدہ پیشگی / بیعانہ: ${pick(
          draft.payment_schedule.earnest_amount,
          'payment_earnest_amount'
        )} روپے، بقیہ رقم: ${pick(
          draft.payment_schedule.remaining_amount,
          'payment_remaining_amount'
        )} روپے بذریعہ ${pick(
          draft.payment_schedule.payment_mode,
          'payment_mode'
        )}، آخری تاریخ: ${pick(draft.payment_schedule.final_date, 'payment_final_date')}۔`
      );
      const summary = formatInstallmentScheduleSummary(draft.payment_schedule.installments || [], 'ur');
      if (summary) {
        lines.push('شیڈول اقساط:');
        lines.push(embedEnteredValues ? summary : '{{payment_installments_schedule}}');
      }
    }

    lines.push('');
    lines.push('شرائط و ضوابط:');
    lines.push('فریقین نے بقائمی ہوش و حواس بلا کسی جبر و اکراہ مندرجہ بالا شرائط تسلیم کر کے دستخط ثبت کر دیے۔');

    if (checkedWitnesses.length > 0) {
      lines.push('');
      lines.push('گواہان:');
      checkedWitnesses.forEach((w, idx) => {
        const pfx = checkedWitnesses.length > 1 ? `witness_${idx + 1}` : 'witness';
        lines.push(
          `گواہ ${idx + 1}: ${pick(w.name, `${pfx}_name`)} ولد ${pick(
            w.father_name,
            `${pfx}_father`
          )} شناختی کارڈ نمبر ${pick(w.cnic, `${pfx}_cnic`)} پتہ ${pick(
            w.address,
            `${pfx}_address`
          )}`
        );
      });
    }
  } else {
    lines.push(heading || 'STANDARD LEGAL DEED / AGREEMENT');
    lines.push('');
    lines.push(
      `This agreement is executed on ${pick(draft.deed_date || '', 'deed_date')} between the following parties:`
    );

    if (draft.first_party.enabled) {
      lines.push('');
      lines.push(`1ST PARTY (${draft.first_party.role_label || '1st Party'}):`);
      lines.push(
        `${pick(draft.first_party.name, 'first_party_name')} S/O / W/O ${pick(
          draft.first_party.father_name,
          'first_party_father'
        )}, CNIC ${pick(draft.first_party.cnic, 'first_party_cnic')}, Mobile ${pick(
          draft.first_party.mobile,
          'first_party_mobile'
        )}, R/O ${pick(draft.first_party.address, 'first_party_address')}.`
      );
    }

    if (draft.second_party.enabled) {
      lines.push('');
      lines.push(`2ND PARTY (${draft.second_party.role_label || '2nd Party'}):`);
      lines.push(
        `${pick(draft.second_party.name, 'second_party_name')} S/O / W/O ${pick(
          draft.second_party.father_name,
          'second_party_father'
        )}, CNIC ${pick(draft.second_party.cnic, 'second_party_cnic')}, Mobile ${pick(
          draft.second_party.mobile,
          'second_party_mobile'
        )}, R/O ${pick(draft.second_party.address, 'second_party_address')}.`
      );
    }

    if (draft.asset_vehicle.property_enabled) {
      lines.push('');
      lines.push('ASSET / PROPERTY DETAILS:');
      lines.push(
        `Type: ${pick(draft.asset_vehicle.property_type, 'property_type')}, Area: ${pick(
          draft.asset_vehicle.property_area,
          'property_area'
        )}, Plot/Khasra No.: ${pick(
          draft.asset_vehicle.property_khasra,
          'property_khasra'
        )}, Location: ${pick(
          draft.asset_vehicle.property_location,
          'property_location'
        )}, Boundaries: ${pick(draft.asset_vehicle.property_boundaries, 'property_boundaries')}.`
      );
    }

    if (draft.asset_vehicle.vehicle_enabled) {
      lines.push('');
      lines.push('VEHICLE DETAILS:');
      lines.push(
        `Make/Model: ${pick(draft.asset_vehicle.vehicle_make_model, 'vehicle_make_model')}, Reg No.: ${pick(
          draft.asset_vehicle.vehicle_reg_no,
          'vehicle_reg_no'
        )}, Chassis No.: ${pick(
          draft.asset_vehicle.vehicle_chassis_no,
          'vehicle_chassis_no'
        )}, Engine No.: ${pick(
          draft.asset_vehicle.vehicle_engine_no,
          'vehicle_engine_no'
        )}, Color/City: ${pick(draft.asset_vehicle.vehicle_color_city, 'vehicle_color_city')}.`
      );
    }

    if (draft.payment_schedule.enabled) {
      lines.push('');
      lines.push('PAYMENT SCHEDULE:');
      lines.push(
        `Total Agreed Amount: PKR ${pick(
          draft.payment_schedule.total_amount,
          'payment_total_amount'
        )}, Earnest/Advance Paid: PKR ${pick(
          draft.payment_schedule.earnest_amount,
          'payment_earnest_amount'
        )}, Remaining Balance: PKR ${pick(
          draft.payment_schedule.remaining_amount,
          'payment_remaining_amount'
        )}, Mode: ${pick(draft.payment_schedule.payment_mode, 'payment_mode')}, Final Date: ${pick(
          draft.payment_schedule.final_date,
          'payment_final_date'
        )}.`
      );
      const summary = formatInstallmentScheduleSummary(draft.payment_schedule.installments || [], 'en');
      if (summary) {
        lines.push('Installments Schedule:');
        lines.push(embedEnteredValues ? summary : '{{payment_installments_schedule}}');
      }
    }

    lines.push('');
    lines.push('TERMS & CONDITIONS:');
    lines.push('Both parties have read, understood, and executed this deed freely without coercion.');

    if (checkedWitnesses.length > 0) {
      lines.push('');
      lines.push('WITNESSES:');
      checkedWitnesses.forEach((w, idx) => {
        const pfx = checkedWitnesses.length > 1 ? `witness_${idx + 1}` : 'witness';
        lines.push(
          `Witness ${idx + 1}: ${pick(w.name, `${pfx}_name`)} S/O ${pick(
            w.father_name,
            `${pfx}_father`
          )}, CNIC ${pick(w.cnic, `${pfx}_cnic`)}, Address ${pick(w.address, `${pfx}_address`)}.`
        );
      });
    }
  }

  return lines.join('\n');
}

function buildStructuredContextFromStandardizedDraft(
  draft: StandardizedSubcategoryDraftData
): string {
  const ctxLines: string[] = [];
  if (draft.deed_date) {
    ctxLines.push(`Deed Execution Date: ${draft.deed_date}`);
  }
  if (draft.first_party.enabled) {
    ctxLines.push(
      `1st Party (${draft.first_party.role_label || '1st Party'}): Name="${draft.first_party.name || '-'}", Father/Husband="${draft.first_party.father_name || '-'}", CNIC="${draft.first_party.cnic || '-'}", Mobile="${draft.first_party.mobile || '-'}", Address="${draft.first_party.address || '-'}"`
    );
  }
  if (draft.second_party.enabled) {
    ctxLines.push(
      `2nd Party (${draft.second_party.role_label || '2nd Party'}): Name="${draft.second_party.name || '-'}", Father/Husband="${draft.second_party.father_name || '-'}", CNIC="${draft.second_party.cnic || '-'}", Mobile="${draft.second_party.mobile || '-'}", Address="${draft.second_party.address || '-'}"`
    );
  }
  if (draft.asset_vehicle.property_enabled) {
    ctxLines.push(
      `Property Asset: Type="${draft.asset_vehicle.property_type}", Area="${draft.asset_vehicle.property_area || '-'}", Khasra/Plot="${draft.asset_vehicle.property_khasra || '-'}", Location="${draft.asset_vehicle.property_location || '-'}", Boundaries="${draft.asset_vehicle.property_boundaries || '-'}"`
    );
  }
  if (draft.asset_vehicle.vehicle_enabled) {
    ctxLines.push(
      `Vehicle Asset: Make/Model="${draft.asset_vehicle.vehicle_make_model || '-'}", RegNo="${draft.asset_vehicle.vehicle_reg_no || '-'}", Chassis="${draft.asset_vehicle.vehicle_chassis_no || '-'}", Engine="${draft.asset_vehicle.vehicle_engine_no || '-'}", Color/City="${draft.asset_vehicle.vehicle_color_city || '-'}"`
    );
  }
  if (draft.payment_schedule.enabled) {
    ctxLines.push(
      `Payment Schedule: Total="${draft.payment_schedule.total_amount || '-'}", Earnest="${draft.payment_schedule.earnest_amount || '-'}", Remaining="${draft.payment_schedule.remaining_amount || '-'}", Mode="${draft.payment_schedule.payment_mode || '-'}", FinalDate="${draft.payment_schedule.final_date || '-'}"`
    );
    if (draft.payment_schedule.installments.length > 0) {
      ctxLines.push(
        `Installments: ${draft.payment_schedule.installments
          .map(
            (r, i) =>
              `#${i + 1} ${r.description} (${r.due_date || '-'}) PKR ${r.amount || '0'} [${r.status}]`
          )
          .join('; ')}`
      );
    }
  }
  const checkedWitnesses = draft.witnesses_enabled
    ? draft.witnesses.filter((w) => w.checked)
    : [];
  ctxLines.push(`Checked Witnesses: ${checkedWitnesses.length}`);
  checkedWitnesses.forEach((w, idx) => {
    ctxLines.push(
      `Witness ${idx + 1}: Name="${w.name || '-'}", Father="${w.father_name || '-'}", CNIC="${w.cnic || '-'}", Address="${w.address || '-'}"`
    );
  });
  return ctxLines.join('\n');
}

function buildAuditTextFromStandardizedDraft(
  bodyText: string,
  _draft: StandardizedSubcategoryDraftData,
  fields: FormField[],
  _docLang: 'ur' | 'en'
): string {
  const defaultMap = new Map<string, string>();
  fields.forEach((f) => {
    if (f.default_value && String(f.default_value).trim()) {
      defaultMap.set(f.placeholder_key, String(f.default_value).trim());
    }
  });
  return bodyText
    .replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (full, key) => defaultMap.get(key) || full)
    .trim();
}

interface SubcategoryDraftingFormProps {
  category: Category;
  subcategory: Subcategory;
  existingTemplates: CatalogTemplateEntry[];
  currentUser: User | string;
  lang: 'ur' | 'en';
  canWrite: boolean;
  onRefreshAll: () => void;
  initialEditingTemplateId?: string;
  onClose?: () => void;
}

export const SubcategoryDraftingForm: React.FC<SubcategoryDraftingFormProps> = ({
  category,
  subcategory,
  existingTemplates,
  currentUser,
  lang,
  canWrite,
  onRefreshAll,
  initialEditingTemplateId,
  onClose,
}) => {
  const isUrdu = lang === 'ur';
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);
  const preBuiltForms = useMemo(() => StorageService.getPreBuiltForms(true), []);

  const [editingTemplateId, setEditingTemplateId] = useState<string | undefined>(
    initialEditingTemplateId
  );
  const [editingVersionId, setEditingVersionId] = useState<string | undefined>(undefined);
  const [titleEn, setTitleEn] = useState('');
  const [titleUr, setTitleUr] = useState('');
  const [docLang, setDocLang] = useState<'ur' | 'en'>(lang);
  const [feePkr, setFeePkr] = useState('');
  const [draftData, setDraftData] = useState<StandardizedSubcategoryDraftData>(() =>
    createDefaultStandardizedDraft()
  );
  const [bodyText, setBodyText] = useState('');
  const [shareNormal, setShareNormal] = useState(true);
  const [shareVendors, setShareVendors] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Right-hand side panel mode ('none' | 'placeholders' | 'audit') + live placeholder values
  const [sidePanelMode, setSidePanelMode] = useState<'none' | 'placeholders' | 'audit'>('none');
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [auditReport, setAuditReport] = useState<LegalAuditReport | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [lastAuditedText, setLastAuditedText] = useState<string>('');
  const [auditRegProfileId, setAuditRegProfileId] = useState<string>('general_contract');

  const loadTemplateIntoForm = (entry?: CatalogTemplateEntry) => {
    if (!entry) {
      setEditingTemplateId(undefined);
      setEditingVersionId(undefined);
      setTitleEn('');
      setTitleUr('');
      setDocLang(lang);
      setFeePkr('');
      setDraftData(createDefaultStandardizedDraft());
      setBodyText('');
      setPlaceholderValues({});
      setShareNormal(true);
      setShareVendors(true);
      setNotice(null);
      setAuditReport(null);
      setAuditError(null);
      setLastAuditedText('');
      return;
    }
    const ref = entry.latestVersion || entry.publishedTemplate;
    if (!ref) return;
    setEditingTemplateId(entry.template_id);
    setEditingVersionId(
      entry.latestVersion && entry.latestVersion.workflow_status !== 'published'
        ? entry.latestVersion.id
        : undefined
    );
    setTitleEn(ref.title);
    setTitleUr(ref.title_ur);
    setDocLang(ref.language);
    setFeePkr(typeof ref.normal_user_fee_pkr === 'number' ? String(ref.normal_user_fee_pkr) : '');
    setDraftData(parseStandardizedDraftFromTemplate(ref));
    setBodyText(ref.fixed_legal_text || '');
    setPlaceholderValues({});
    setShareNormal(ref.shared_with_normal_users !== false);
    setShareVendors(ref.shared_with_vendors !== false);
    setNotice(null);
    setAuditReport(null);
    setAuditError(null);
    setLastAuditedText('');
  };

  useEffect(() => {
    if (initialEditingTemplateId) {
      const found = existingTemplates.find((t) => t.template_id === initialEditingTemplateId);
      if (found) {
        loadTemplateIntoForm(found);
        return;
      }
    }
    // Reset cleanly when category or subcategory changes
    loadTemplateIntoForm(undefined);
  }, [category.id, subcategory.id, initialEditingTemplateId]);

  const checkedWitnessCount = useMemo(
    () =>
      draftData.witnesses_enabled ? draftData.witnesses.filter((w) => w.checked).length : 0,
    [draftData.witnesses_enabled, draftData.witnesses]
  );

  const builtPayloadPreview = useMemo(
    () => buildStandardizedTemplatePayload(draftData, preBuiltForms, bodyText, docLang),
    [draftData, preBuiltForms, bodyText, docLang]
  );

  const detectedPlaceholders = useMemo(
    () => extractTemplatePlaceholders(bodyText, builtPayloadPreview.fields),
    [bodyText, builtPayloadPreview.fields]
  );

  const effectivePlaceholderValues = useMemo(() => {
    const combined: Record<string, string> = {};
    builtPayloadPreview.fields.forEach((f) => {
      if (f.default_value !== undefined && f.default_value !== null && String(f.default_value).trim()) {
        combined[f.placeholder_key] = String(f.default_value);
      }
    });
    Object.entries(placeholderValues).forEach(([k, v]) => {
      if (v !== undefined) {
        combined[k] = v;
      }
    });
    return combined;
  }, [builtPayloadPreview.fields, placeholderValues]);

  const renderedPreviewText = useMemo(
    () => applyTemplatePlaceholderValues(bodyText, effectivePlaceholderValues, builtPayloadPreview.fields),
    [bodyText, effectivePlaceholderValues, builtPayloadPreview.fields]
  );

  const highlightedPreviewSegments = useMemo(
    () => buildHighlightedBodySegments(bodyText, effectivePlaceholderValues, builtPayloadPreview.fields),
    [bodyText, effectivePlaceholderValues, builtPayloadPreview.fields]
  );

  const handlePlaceholderValueChange = (item: ExtractedPlaceholderItem, nextValue: string) => {
    setPlaceholderValues((prev) => ({
      ...prev,
      [item.token]: nextValue,
      [item.key]: nextValue,
      ...(item.fieldKey ? { [item.fieldKey]: nextValue } : {}),
    }));
  };

  const handleAutoFillPlaceholderDates = (dateItems: ExtractedPlaceholderItem[], todayIso: string) => {
    setPlaceholderValues((prev) => {
      const next = { ...prev };
      dateItems.forEach((item) => {
        next[item.token] = todayIso;
        next[item.key] = todayIso;
        if (item.fieldKey) next[item.fieldKey] = todayIso;
      });
      return next;
    });
  };

  const handleClearPlaceholders = () => {
    setPlaceholderValues({});
  };

  const handleCommitPlaceholdersToBody = () => {
    const populated = applyTemplatePlaceholderValues(
      bodyText,
      effectivePlaceholderValues,
      builtPayloadPreview.fields
    );
    setBodyText(populated);
    setPlaceholderValues({});
    setNotice({
      ok: true,
      text: isUrdu
        ? 'درج شدہ تمام پلیس ہولڈر قدریں دستاویز کے متن میں مستقل طور پر شامل کر دی گئیں۔'
        : 'Applied filled placeholder values directly into the Body Text editor.',
    });
  };

  const handleInsertPlaceholder = (key: string) => {
    const token = `{{${key}}}`;
    const el = bodyRef.current;
    if (!el) {
      setBodyText((prev) => prev + token);
      return;
    }
    const start = el.selectionStart ?? bodyText.length;
    const end = el.selectionEnd ?? bodyText.length;
    setBodyText(bodyText.slice(0, start) + token + bodyText.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 10);
  };

  const updateFirstParty = (patch: Partial<StandardizedPartyBlock>) => {
    setDraftData((prev) => ({
      ...prev,
      first_party: { ...prev.first_party, ...patch },
    }));
  };

  const updateSecondParty = (patch: Partial<StandardizedPartyBlock>) => {
    setDraftData((prev) => ({
      ...prev,
      second_party: { ...prev.second_party, ...patch },
    }));
  };

  const updateAsset = (patch: Partial<StandardizedAssetVehicleBlock>) => {
    setDraftData((prev) => {
      const next = { ...prev.asset_vehicle, ...patch };
      next.asset_type = normalizeAssetType(next.property_enabled, next.vehicle_enabled);
      return { ...prev, asset_vehicle: next };
    });
  };

  const updatePayment = (patch: Partial<StandardizedPaymentScheduleBlock>) => {
    setDraftData((prev) => ({
      ...prev,
      payment_schedule: { ...prev.payment_schedule, ...patch },
    }));
  };

  const handleAutoComputeRemaining = () => {
    const total = Number(String(draftData.payment_schedule.total_amount).replace(/[^0-9.]/g, '')) || 0;
    const earnest = Number(String(draftData.payment_schedule.earnest_amount).replace(/[^0-9.]/g, '')) || 0;
    const rem = Math.max(0, total - earnest);
    updatePayment({ remaining_amount: rem > 0 ? rem.toLocaleString('en-US') : '0' });
  };

  const handleAddInstallment = () => {
    const nextRow: StandardizedPaymentInstallment = {
      id: `inst-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: `Installment #${draftData.payment_schedule.installments.length + 1}`,
      due_date: '',
      amount: '',
      status: 'scheduled',
    };
    updatePayment({
      installments: [...draftData.payment_schedule.installments, nextRow],
    });
  };

  const handleUpdateInstallment = (
    id: string,
    patch: Partial<StandardizedPaymentInstallment>
  ) => {
    updatePayment({
      installments: draftData.payment_schedule.installments.map((row) =>
        row.id === id ? { ...row, ...patch } : row
      ),
    });
  };

  const handleRemoveInstallment = (id: string) => {
    updatePayment({
      installments: draftData.payment_schedule.installments.filter((row) => row.id !== id),
    });
  };

  const handleToggleWitness = (id: string) => {
    setDraftData((prev) => ({
      ...prev,
      witnesses: prev.witnesses.map((w) => (w.id === id ? { ...w, checked: !w.checked } : w)),
    }));
  };

  const handleUpdateWitness = (
    id: string,
    patch: Partial<StandardizedWitnessCheckboxItem>
  ) => {
    setDraftData((prev) => ({
      ...prev,
      witnesses: prev.witnesses.map((w) => (w.id === id ? { ...w, ...patch } : w)),
    }));
  };

  const handleAddWitnessRow = () => {
    setDraftData((prev) => ({
      ...prev,
      witnesses_enabled: true,
      witnesses: [
        ...prev.witnesses,
        {
          id: `wit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          checked: true,
          name: '',
          father_name: '',
          cnic: '',
          address: '',
        },
      ],
    }));
  };

  const handleGenerateBody = (embedValues: boolean) => {
    const activeHeading =
      docLang === 'ur' ? titleUr.trim() || titleEn.trim() : titleEn.trim() || titleUr.trim();
    const generated = generateStandardizedBodyText(draftData, docLang, activeHeading, embedValues);
    setBodyText(generated);
    setNotice({
      ok: true,
      text: embedValues
        ? isUrdu
          ? 'فارم کی تمام تفصیلات دستاویز کے متن میں شامل کر دی گئیں۔'
          : 'Inserted entered form details directly into Body Text.'
        : isUrdu
        ? 'منتخب سیکشنز اور {{placeholders}} سے مکمل قانونی ڈرافٹ تیار ہو گیا۔'
        : 'Generated structured Body Text with {{placeholders}} from active sections.',
    });
  };

  const handleSave = (publishNow: boolean) => {
    if (!canWrite) return;
    const finalTitle = titleEn.trim() || titleUr.trim();
    const finalTitleUr = titleUr.trim() || finalTitle;
    if (!finalTitle) {
      setNotice({
        ok: false,
        text: isUrdu
          ? 'برائے مہربانی ڈرافٹ کا نام / عنوان درج کریں۔'
          : 'Please enter a Draft Name / Title before saving.',
      });
      return;
    }
    if (!bodyText.trim()) {
      setNotice({
        ok: false,
        text: isUrdu
          ? 'برائے مہربانی دستاویز کا قانونی متن (Body Text) لکھیں یا اوپر بٹن سے تیار کریں۔'
          : 'Please write Body Text or click "Generate Body Text" before saving.',
      });
      return;
    }

    const { form_instances, fields, standardized_draft } = buildStandardizedTemplatePayload(
      draftData,
      preBuiltForms,
      bodyText,
      docLang
    );

    const parsedFee = feePkr.trim() === '' ? undefined : Math.max(0, Number(feePkr) || 0);
    const res = StorageService.quickPublishAndShareTemplate(
      {
        template_id: editingTemplateId,
        version_id: editingVersionId,
        title: finalTitle,
        title_ur: finalTitleUr,
        description: subcategory.id ? `${category.name} — ${subcategory.name}` : category.name,
        description_ur: subcategory.id ? `${category.name_ur} — ${subcategory.name_ur}` : category.name_ur,
        category_id: category.id,
        subcategory_id: subcategory.id || '',
        language: docLang,
        fixed_legal_text: bodyText,
        fields,
        form_instances,
        standardized_draft,
        publishNow,
        shared_with_normal_users: shareNormal,
        shared_with_vendors: shareVendors,
        allow_pdf_download: true,
        allow_print: true,
        allow_saved_documents: true,
        normal_user_fee_pkr: parsedFee,
        ensureParentVisibility: true,
        syncToActivePackages: true,
        change_summary: 'Saved via Standardized Subcategory Drafting Form',
      },
      currentUser
    );

    if (!res.success) {
      setNotice({ ok: false, text: res.error || 'Could not save standardized draft.' });
      return;
    }

    if (res.template?.id || res.version?.template_id) {
      setEditingTemplateId(res.template?.id || res.version?.template_id);
      setEditingVersionId(
        res.version && res.version.workflow_status !== 'published' ? res.version.id : undefined
      );
    }

    onRefreshAll();
    setNotice({
      ok: true,
      text: publishNow
        ? isUrdu
          ? `ڈرافٹ "${finalTitleUr}" تمام فریقین، جائیداد/گاڑی، ادائیگی اور گواہان سمیت لائیو شائع و محفوظ ہو گیا۔`
          : `Saved & Published "${finalTitle}" with 1st/2nd Party, Asset/Vehicle, Payment Schedule, Witnesses & Body Text.`
        : isUrdu
        ? `ڈرافٹ "${finalTitleUr}" تمام تفصیلات سمیت بطور ڈرافٹ محفوظ ہو گیا۔`
        : `Draft "${finalTitle}" and all standardized form fields saved cleanly alongside Body Text.`,
    });
  };

  const handleRunLegalAudit = async () => {
    setSidePanelMode('audit');
    setAuditError(null);
    if (bodyText.trim().length < 15) {
      setAuditError(
        isUrdu
          ? 'آڈٹ شروع کرنے سے پہلے کم از کم 15 حروف کا قانونی متن لکھیں یا "متن بنائیں" بٹن دبائیں۔'
          : 'Please write at least 15 characters of Body Text (or click Generate Body) before running AI Legal Audit.'
      );
      return;
    }

    const auditBodySource = applyTemplatePlaceholderValues(
      bodyText,
      effectivePlaceholderValues,
      builtPayloadPreview.fields
    );
    const auditDocumentText = buildAuditTextFromStandardizedDraft(
      auditBodySource,
      draftData,
      builtPayloadPreview.fields,
      docLang
    );

    const regProfile =
      LOCAL_REGULATION_PROFILES.find((p) => p.id === auditRegProfileId) ||
      LOCAL_REGULATION_PROFILES[0];

    setAuditLoading(true);
    try {
      const report = await runLegalRiskAudit({
        documentText: auditDocumentText,
        documentTitle:
          (docLang === 'ur' ? titleUr.trim() || titleEn.trim() : titleEn.trim() || titleUr.trim()) ||
          subcategory.name,
        categoryName: category.name,
        subcategoryName: subcategory.name,
        jurisdictionContext: regProfile.promptContext,
        structuredContext: buildStructuredContextFromStandardizedDraft(draftData),
        uiLanguage: lang,
        documentLanguage: docLang,
      });
      setAuditReport({
        ...report,
        checkedAt: report.checkedAt || new Date().toISOString(),
        auditedCharCount: report.auditedCharCount || auditDocumentText.length,
      });
      setLastAuditedText(bodyText);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : isUrdu
          ? 'اے آئی قانونی آڈٹ مکمل نہ ہو سکا۔'
          : 'AI Legal Audit could not complete.';
      setAuditError(msg);
    } finally {
      setAuditLoading(false);
    }
  };

  const handleApplyAuditCorrection = (finding: LegalAuditFinding) => {
    const correction = (finding.suggestedCorrection || '').trim();
    if (!correction) return;
    setBodyText((prev) => {
      if (finding.excerpt && prev.includes(finding.excerpt)) {
        return prev.replace(finding.excerpt, correction);
      }
      const prefix = prev.trim() ? `${prev.trim()}\n\n` : '';
      return `${prefix}${finding.title ? `[${finding.title}]\n` : ''}${correction}`;
    });
    setNotice({
      ok: true,
      text: isUrdu
        ? `آڈٹ کی تجویز کردہ تصحیح "${finding.title}" مسودے میں شامل کر دی گئی۔`
        : `Applied correction for "${finding.title}" into Body Text.`,
    });
  };

  const handleInsertAuditMissingClause = (clauseTitle: string, suggestedText: string) => {
    const cleanText = suggestedText.trim();
    if (!cleanText) return;
    setBodyText((prev) => {
      const prefix = prev.trim() ? `${prev.trim()}\n\n` : '';
      return `${prefix}${clauseTitle ? `${clauseTitle}:\n` : ''}${cleanText}`;
    });
    setNotice({
      ok: true,
      text: isUrdu
        ? `غائب شق "${clauseTitle}" دستاویز کے متن میں شامل کر دی گئی۔`
        : `Inserted missing clause "${clauseTitle}" into Body Text.`,
    });
  };

  const isAuditStale = Boolean(auditReport && lastAuditedText !== bodyText);

  return (
    <div className="bg-slate-900 border border-amber-400/40 rounded-xl overflow-hidden text-xs">
      {/* Header Bar */}
      <div className="px-4 py-3 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold">
              {isUrdu ? 'معیاری ڈرافٹنگ فارم' : 'STANDARDIZED DRAFTING FORM'}
            </span>
            <span className="text-[11px] font-mono text-slate-400 truncate">
              {subcategory.id
                ? isUrdu
                  ? `${category.name_ur} / ${subcategory.name_ur}`
                  : `${category.name} / ${subcategory.name}`
                : isUrdu
                ? category.name_ur
                : category.name}
            </span>
          </div>
          <h4 className="text-sm font-bold text-white mt-1 font-serif">
            {editingTemplateId
              ? isUrdu
                ? `ترمیم ڈرافٹ: ${titleUr || titleEn}`
                : `Editing Saved Draft: ${titleEn || titleUr}`
              : isUrdu
              ? `"${subcategory.id ? subcategory.name_ur : category.name_ur}" کے اندر نیا معیاری ڈرافٹ`
              : `New Standardized Draft inside "${subcategory.id ? subcategory.name : category.name}"`}
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSidePanelMode((prev) => (prev === 'placeholders' ? 'none' : 'placeholders'))
            }
            className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 whitespace-nowrap border transition-colors ${
              sidePanelMode === 'placeholders'
                ? 'bg-amber-400 text-slate-950 border-amber-400'
                : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/40'
            }`}
          >
            <Braces className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'پلیس ہولڈرز' : 'Placeholders'}</span>
            {detectedPlaceholders.length > 0 && (
              <span
                className={`text-[10px] font-mono tabular-nums px-1.5 rounded ${
                  sidePanelMode === 'placeholders'
                    ? 'bg-slate-950/20 text-slate-950'
                    : 'bg-amber-400/20 text-amber-200'
                }`}
              >
                {detectedPlaceholders.length}
              </span>
            )}
          </button>
          <button
            type="button"
            disabled={auditLoading}
            onClick={handleRunLegalAudit}
            className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 whitespace-nowrap border transition-colors ${
              sidePanelMode === 'audit'
                ? 'bg-amber-400 text-slate-950 border-amber-400'
                : 'bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border-sky-500/40'
            }`}
          >
            {auditLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Scale className="w-3.5 h-3.5" />
            )}
            <span>{isUrdu ? 'اے آئی قانونی آڈٹ' : 'AI Legal Audit'}</span>
          </button>
          <button
            type="button"
            onClick={() => loadTemplateIntoForm(undefined)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-semibold inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'نیا ڈرافٹ' : 'New Draft'}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
              title={isUrdu ? 'بند کریں' : 'Close'}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Existing Saved Drafts Selector inside this Subcategory */}
      {existingTemplates.length > 0 && (
        <div className="px-4 py-2.5 bg-slate-950/60 border-b border-slate-800 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] text-slate-400 font-semibold shrink-0">
            {isUrdu ? 'محفوظ ڈرافٹس لوڈ کریں:' : 'Load Saved Draft:'}
          </span>
          {existingTemplates.map((entry) => {
            const ref = entry.latestVersion || entry.publishedTemplate;
            if (!ref) return null;
            const active = editingTemplateId === entry.template_id;
            const hasStd = Boolean(ref.standardized_draft);
            return (
              <button
                key={entry.template_id}
                type="button"
                onClick={() => loadTemplateIntoForm(entry)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-200 border-slate-700 hover:border-amber-400/50'
                }`}
              >
                <FileText className="w-3 h-3 shrink-0" />
                <span>{isUrdu ? ref.title_ur || ref.title : ref.title}</span>
                {hasStd && (
                  <span
                    className={`text-[9px] font-mono px-1 rounded ${
                      active ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    FORM
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div
        className={`p-4 grid grid-cols-1 gap-4 items-start ${
          sidePanelMode !== 'none' ? 'lg:grid-cols-12' : ''
        }`}
      >
        <div className={`space-y-4 ${sidePanelMode !== 'none' ? 'lg:col-span-7 xl:col-span-8' : ''}`}>
        {notice && (
          <div
            className={`p-3 rounded-lg border flex items-center justify-between gap-2 text-xs ${
              notice.ok
                ? 'bg-emerald-950/50 border-emerald-700 text-emerald-200'
                : 'bg-rose-950/50 border-rose-700 text-rose-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice.text}</span>
            </span>
            <button type="button" onClick={() => setNotice(null)} className="text-slate-300 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Draft Name, Language, Deed Date, Fee */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
          <div className="md:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">
              {isUrdu ? 'ڈرافٹ کا نام (انگریزی) *' : 'Draft Name (English) *'}
            </label>
            <input
              type="text"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g. Plot Sale Agreement (Bayana)"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              {isUrdu ? 'ڈرافٹ کا نام (اردو)' : 'Draft Name (Urdu)'}
            </label>
            <input
              type="text"
              dir="rtl"
              value={titleUr}
              onChange={(e) => setTitleUr(e.target.value)}
              placeholder="مثلاً: اقرار نامہ بیعانہ"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-nastaleeq focus:outline-none focus:border-amber-400"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              {isUrdu ? 'دستاویز کی زبان' : 'Language'}
            </label>
            <select
              value={docLang}
              onChange={(e) => setDocLang(e.target.value as 'ur' | 'en')}
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white focus:outline-none focus:border-amber-400"
            >
              <option value="ur">اردو (Urdu)</option>
              <option value="en">English</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                {isUrdu ? 'تاریخ' : 'Deed Date'}
              </label>
              <input
                type="date"
                value={draftData.deed_date || ''}
                onChange={(e) => setDraftData((prev) => ({ ...prev, deed_date: e.target.value }))}
                className="w-full px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-[11px] focus:outline-none focus:border-amber-400"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                {isUrdu ? 'فیس PKR' : 'Fee PKR'}
              </label>
              <input
                type="number"
                min={0}
                value={feePkr}
                onChange={(e) => setFeePkr(e.target.value)}
                placeholder="0"
                className="w-full px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* 1st Party & 2nd Party Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* 1ST PARTY */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-amber-300">
                <input
                  type="checkbox"
                  checked={draftData.first_party.enabled}
                  onChange={(e) => updateFirstParty({ enabled: e.target.checked })}
                  className="accent-amber-400 w-4 h-4"
                />
                <UserCheck className="w-4 h-4" />
                <span>{isUrdu ? '1. فریقِ اول (1st Party)' : '1. 1st Party Details'}</span>
              </label>
              <input
                type="text"
                disabled={!draftData.first_party.enabled}
                value={draftData.first_party.role_label || ''}
                onChange={(e) => updateFirstParty({ role_label: e.target.value })}
                placeholder="Role e.g. Seller / Landlord"
                className="w-40 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 disabled:opacity-40"
              />
            </div>

            {draftData.first_party.enabled ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={draftData.first_party.name}
                  onChange={(e) => updateFirstParty({ name: e.target.value })}
                  placeholder={isUrdu ? 'مکمل نام (1st Party Name)' : 'Full Name'}
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.first_party.father_name}
                  onChange={(e) => updateFirstParty({ father_name: e.target.value })}
                  placeholder={isUrdu ? 'ولدیت / زوجیت' : 'Father / Husband Name'}
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.first_party.cnic}
                  onChange={(e) => updateFirstParty({ cnic: e.target.value })}
                  placeholder="CNIC (35202-1234567-1)"
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                />
                <input
                  type="text"
                  value={draftData.first_party.mobile}
                  onChange={(e) => updateFirstParty({ mobile: e.target.value })}
                  placeholder="Mobile (0300-1234567)"
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                />
                <input
                  type="text"
                  value={draftData.first_party.address}
                  onChange={(e) => updateFirstParty({ address: e.target.value })}
                  placeholder={isUrdu ? 'مکمل رہائشی پتہ' : 'Residential Address'}
                  className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 py-2">
                {isUrdu ? 'فریقِ اول اس ڈرافٹ میں شامل نہیں۔' : '1st Party is excluded from this draft.'}
              </div>
            )}
          </div>

          {/* 2ND PARTY */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-sky-300">
                <input
                  type="checkbox"
                  checked={draftData.second_party.enabled}
                  onChange={(e) => updateSecondParty({ enabled: e.target.checked })}
                  className="accent-sky-400 w-4 h-4"
                />
                <Users className="w-4 h-4" />
                <span>{isUrdu ? '2. فریقِ دوم (2nd Party)' : '2. 2nd Party Details'}</span>
              </label>
              <input
                type="text"
                disabled={!draftData.second_party.enabled}
                value={draftData.second_party.role_label || ''}
                onChange={(e) => updateSecondParty({ role_label: e.target.value })}
                placeholder="Role e.g. Buyer / Tenant"
                className="w-40 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-[11px] text-slate-200 disabled:opacity-40"
              />
            </div>

            {draftData.second_party.enabled ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={draftData.second_party.name}
                  onChange={(e) => updateSecondParty({ name: e.target.value })}
                  placeholder={isUrdu ? 'مکمل نام (2nd Party Name)' : 'Full Name'}
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.second_party.father_name}
                  onChange={(e) => updateSecondParty({ father_name: e.target.value })}
                  placeholder={isUrdu ? 'ولدیت / زوجیت' : 'Father / Husband Name'}
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.second_party.cnic}
                  onChange={(e) => updateSecondParty({ cnic: e.target.value })}
                  placeholder="CNIC (35201-7654321-1)"
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                />
                <input
                  type="text"
                  value={draftData.second_party.mobile}
                  onChange={(e) => updateSecondParty({ mobile: e.target.value })}
                  placeholder="Mobile (0321-1234567)"
                  className="px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                />
                <input
                  type="text"
                  value={draftData.second_party.address}
                  onChange={(e) => updateSecondParty({ address: e.target.value })}
                  placeholder={isUrdu ? 'مکمل رہائشی پتہ' : 'Residential Address'}
                  className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 py-2">
                {isUrdu ? 'فریقِ دوم اس ڈرافٹ میں شامل نہیں۔' : '2nd Party is excluded from this draft.'}
              </div>
            )}
          </div>
        </div>

        {/* 3. ASSET / VEHICLE DETAILS */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
            <span className="font-bold text-emerald-300 inline-flex items-center gap-2">
              <Building className="w-4 h-4" />
              <span>
                {isUrdu
                  ? '3. جائیداد / گاڑی کی تفصیل (Asset / Vehicle Details)'
                  : '3. Asset / Vehicle Details'}
              </span>
            </span>

            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200 font-semibold">
                <input
                  type="checkbox"
                  checked={draftData.asset_vehicle.property_enabled}
                  onChange={(e) => updateAsset({ property_enabled: e.target.checked })}
                  className="accent-emerald-400 w-4 h-4"
                />
                <Building className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isUrdu ? 'جائیداد / اثاثہ شامل کریں' : 'Include Property / Asset'}</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-200 font-semibold">
                <input
                  type="checkbox"
                  checked={draftData.asset_vehicle.vehicle_enabled}
                  onChange={(e) => updateAsset({ vehicle_enabled: e.target.checked })}
                  className="accent-emerald-400 w-4 h-4"
                />
                <Car className="w-3.5 h-3.5 text-amber-400" />
                <span>{isUrdu ? 'گاڑی شامل کریں' : 'Include Vehicle'}</span>
              </label>
            </div>
          </div>

          {draftData.asset_vehicle.property_enabled && (
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'جائیداد / اثاثہ کی تفصیل' : 'Property / Asset Fields'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={draftData.asset_vehicle.property_type}
                  onChange={(e) => updateAsset({ property_type: e.target.value })}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="Residential Plot">Residential Plot / رہائشی پلاٹ</option>
                  <option value="Residential House">Residential House / رہائشی مکان</option>
                  <option value="Commercial Shop / Plaza">Commercial Shop / کمرشل دکان</option>
                  <option value="Agricultural Land">Agricultural Land / زرعی اراضی</option>
                  <option value="Flat / Apartment">Flat / Apartment</option>
                </select>
                <input
                  type="text"
                  value={draftData.asset_vehicle.property_area}
                  onChange={(e) => updateAsset({ property_area: e.target.value })}
                  placeholder={isUrdu ? 'رقبہ (مثلاً 5 مرلہ)' : 'Area (e.g. 5 Marla)'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.property_khasra}
                  onChange={(e) => updateAsset({ property_khasra: e.target.value })}
                  placeholder={isUrdu ? 'پلاٹ / خسرہ / کھیوٹ نمبر' : 'Plot / Khasra / Khata No.'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.property_location}
                  onChange={(e) => updateAsset({ property_location: e.target.value })}
                  placeholder={isUrdu ? 'محل وقوع / مکمل پتہ' : 'Location / Society / Tehsil'}
                  className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.property_boundaries}
                  onChange={(e) => updateAsset({ property_boundaries: e.target.value })}
                  placeholder={isUrdu ? 'حدودِ اربعہ (مشرق، مغرب، شمال، جنوب)' : 'Boundaries (East/West/North/South)'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>
            </div>
          )}

          {draftData.asset_vehicle.vehicle_enabled && (
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2.5">
              <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'گاڑی کی تفصیل' : 'Vehicle Fields'}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={draftData.asset_vehicle.vehicle_make_model}
                  onChange={(e) => updateAsset({ vehicle_make_model: e.target.value })}
                  placeholder={isUrdu ? 'کمپنی و ماڈل (Toyota Corolla 2022)' : 'Make & Model (e.g. Corolla 2022)'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.vehicle_reg_no}
                  onChange={(e) => updateAsset({ vehicle_reg_no: e.target.value })}
                  placeholder={isUrdu ? 'رجسٹریشن نمبر (LEA-22-4589)' : 'Registration No. (LEA-22-4589)'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.vehicle_chassis_no}
                  onChange={(e) => updateAsset({ vehicle_chassis_no: e.target.value })}
                  placeholder={isUrdu ? 'چیسز نمبر' : 'Chassis No.'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.vehicle_engine_no}
                  onChange={(e) => updateAsset({ vehicle_engine_no: e.target.value })}
                  placeholder={isUrdu ? 'انجن نمبر' : 'Engine No.'}
                  className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
                />
                <input
                  type="text"
                  value={draftData.asset_vehicle.vehicle_color_city}
                  onChange={(e) => updateAsset({ vehicle_color_city: e.target.value })}
                  placeholder={isUrdu ? 'رنگ اور رجسٹریشن شہر' : 'Color & Registration City'}
                  className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>
            </div>
          )}

          {!draftData.asset_vehicle.property_enabled && !draftData.asset_vehicle.vehicle_enabled && (
            <div className="text-[11px] text-slate-500">
              {isUrdu
                ? 'کوئی جائیداد یا گاڑی منتخب نہیں — ضرورت ہو تو اوپر چیک باکس ٹک کریں۔'
                : 'No Property or Vehicle attached. Check either box above to include asset details.'}
            </div>
          )}
        </div>

        {/* 4. PAYMENT SCHEDULE */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-violet-300">
              <input
                type="checkbox"
                checked={draftData.payment_schedule.enabled}
                onChange={(e) => updatePayment({ enabled: e.target.checked })}
                className="accent-violet-400 w-4 h-4"
              />
              <CreditCard className="w-4 h-4" />
              <span>{isUrdu ? '4. ادائیگی کا شیڈول (Payment Schedule)' : '4. Payment Schedule'}</span>
            </label>

            {draftData.payment_schedule.enabled && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAutoComputeRemaining}
                  className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-slate-200"
                >
                  {isUrdu ? 'بقیہ رقم خودکار نکالیں' : 'Auto-Calc Balance'}
                </button>
                <button
                  type="button"
                  onClick={handleAddInstallment}
                  className="px-2.5 py-1 rounded bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/40 text-[11px] text-violet-200 font-semibold inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isUrdu ? 'قسط شامل کریں' : 'Add Installment'}</span>
                </button>
              </div>
            )}
          </div>

          {draftData.payment_schedule.enabled && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    {isUrdu ? 'کل طے شدہ رقم (PKR)' : 'Total Amount (PKR)'}
                  </label>
                  <input
                    type="text"
                    value={draftData.payment_schedule.total_amount}
                    onChange={(e) => updatePayment({ total_amount: e.target.value })}
                    placeholder="5,000,000"
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    {isUrdu ? 'پیشگی / بیعانہ (PKR)' : 'Earnest / Advance'}
                  </label>
                  <input
                    type="text"
                    value={draftData.payment_schedule.earnest_amount}
                    onChange={(e) => updatePayment({ earnest_amount: e.target.value })}
                    placeholder="1,000,000"
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    {isUrdu ? 'بقیہ واجب الادا' : 'Remaining Balance'}
                  </label>
                  <input
                    type="text"
                    value={draftData.payment_schedule.remaining_amount}
                    onChange={(e) => updatePayment({ remaining_amount: e.target.value })}
                    placeholder="4,000,000"
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    {isUrdu ? 'طریقہ ادائیگی' : 'Payment Mode'}
                  </label>
                  <select
                    value={draftData.payment_schedule.payment_mode}
                    onChange={(e) => updatePayment({ payment_mode: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="Pay Order / Cheque">Pay Order / Cheque</option>
                    <option value="Cash">Cash / نقدی</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">
                    {isUrdu ? 'حتمی تاریخِ ادائیگی' : 'Final Date'}
                  </label>
                  <input
                    type="date"
                    value={draftData.payment_schedule.final_date}
                    onChange={(e) => updatePayment({ final_date: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  />
                </div>
              </div>

              {draftData.payment_schedule.installments.length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="text-[11px] font-semibold text-slate-300">
                    {isUrdu ? 'اقساط / مراحل کا شیڈول' : 'Scheduled Payment Tranches'}
                  </div>
                  {draftData.payment_schedule.installments.map((row, idx) => (
                    <div
                      key={row.id}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2 rounded-lg bg-slate-900 border border-slate-800"
                    >
                      <input
                        type="text"
                        value={row.description}
                        onChange={(e) =>
                          handleUpdateInstallment(row.id, { description: e.target.value })
                        }
                        placeholder={`Tranche #${idx + 1} e.g. 2nd Bayana / Registry`}
                        className="sm:col-span-5 px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                      />
                      <input
                        type="date"
                        value={row.due_date}
                        onChange={(e) =>
                          handleUpdateInstallment(row.id, { due_date: e.target.value })
                        }
                        className="sm:col-span-3 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                      />
                      <input
                        type="text"
                        value={row.amount}
                        onChange={(e) =>
                          handleUpdateInstallment(row.id, { amount: e.target.value })
                        }
                        placeholder="PKR Amount"
                        className="sm:col-span-2 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono tabular-nums"
                      />
                      <select
                        value={row.status}
                        onChange={(e) =>
                          handleUpdateInstallment(row.id, {
                            status: e.target.value as StandardizedPaymentInstallment['status'],
                          })
                        }
                        className="sm:col-span-1 px-1.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white text-[11px]"
                      >
                        <option value="scheduled">Sched</option>
                        <option value="paid">Paid</option>
                        <option value="pending">Pend</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveInstallment(row.id)}
                        className="sm:col-span-1 p-1.5 rounded text-rose-400 hover:bg-rose-950/50 justify-self-end"
                        title={isUrdu ? 'حذف' : 'Remove'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* 5. WITNESS CHECKBOXES */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
            <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-amber-300">
              <input
                type="checkbox"
                checked={draftData.witnesses_enabled}
                onChange={(e) =>
                  setDraftData((prev) => ({ ...prev, witnesses_enabled: e.target.checked }))
                }
                className="accent-amber-400 w-4 h-4"
              />
              <ShieldCheck className="w-4 h-4" />
              <span>
                {isUrdu
                  ? `5. گواہان چیک باکسز (${checkedWitnessCount} فعال)`
                  : `5. Witness Checkboxes (${checkedWitnessCount} Active)`}
              </span>
            </label>

            <button
              type="button"
              onClick={handleAddWitnessRow}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-[11px] text-amber-300 font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              <span>{isUrdu ? 'مزید گواہ شامل کریں' : 'Add Witness Checkbox'}</span>
            </button>
          </div>

          {draftData.witnesses_enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {draftData.witnesses.map((wit, idx) => (
                <div
                  key={wit.id}
                  className={`p-3 rounded-lg border space-y-2 transition-colors ${
                    wit.checked
                      ? 'bg-slate-900 border-amber-400/60'
                      : 'bg-slate-900/40 border-slate-800 opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-white">
                      <span
                        onClick={(e) => {
                          e.preventDefault();
                          handleToggleWitness(wit.id);
                        }}
                        role="checkbox"
                        aria-checked={wit.checked}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            handleToggleWitness(wit.id);
                          }
                        }}
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          wit.checked
                            ? 'bg-amber-400 border-amber-300 text-slate-950'
                            : 'bg-slate-950 border-slate-700 text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                      <input
                        type="checkbox"
                        checked={wit.checked}
                        onChange={() => handleToggleWitness(wit.id)}
                        className="sr-only"
                      />
                      <span>
                        {isUrdu ? `گواہ نمبر ${idx + 1}` : `Witness #${idx + 1}`}
                      </span>
                    </label>
                    <span
                      className={`text-[10px] font-mono ${
                        wit.checked ? 'text-emerald-400 font-bold' : 'text-slate-500'
                      }`}
                    >
                      {wit.checked ? 'INCLUDED' : 'SKIPPED'}
                    </span>
                  </div>

                  {wit.checked && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={wit.name}
                        onChange={(e) => handleUpdateWitness(wit.id, { name: e.target.value })}
                        placeholder={isUrdu ? 'گواہ کا نام' : 'Witness Name'}
                        className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                      />
                      <input
                        type="text"
                        value={wit.father_name}
                        onChange={(e) =>
                          handleUpdateWitness(wit.id, { father_name: e.target.value })
                        }
                        placeholder={isUrdu ? 'ولدیت' : 'Father Name'}
                        className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                      />
                      <input
                        type="text"
                        value={wit.cnic}
                        onChange={(e) => handleUpdateWitness(wit.id, { cnic: e.target.value })}
                        placeholder="CNIC"
                        className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono tabular-nums"
                      />
                      <input
                        type="text"
                        value={wit.address}
                        onChange={(e) => handleUpdateWitness(wit.id, { address: e.target.value })}
                        placeholder={isUrdu ? 'پتہ' : 'Address'}
                        className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. BODY TEXT & PERSISTENCE */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-amber-400" />
              <span>
                {isUrdu
                  ? '6. دستاویز کا قانونی متن (Body Text) — تمام فارم ڈیٹا کے ساتھ محفوظ ہوگا'
                  : '6. Document Body Text — Persisted Alongside Standardized Form Data'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerateBody(false)}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isUrdu ? '{{ویری ایبل}} متن بنائیں' : 'Generate Body ({{placeholders}})'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleGenerateBody(true)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-semibold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{isUrdu ? 'درج شدہ تفصیل متن میں ڈالیں' : 'Insert Entered Values'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setSidePanelMode((prev) => (prev === 'placeholders' ? 'none' : 'placeholders'))
                }
                className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 whitespace-nowrap border transition-colors ${
                  sidePanelMode === 'placeholders'
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-500/40'
                }`}
              >
                <Braces className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'پلیس ہولڈرز' : 'Placeholders'}</span>
                {detectedPlaceholders.length > 0 && (
                  <span className="text-[10px] font-mono tabular-nums opacity-85">
                    ({detectedPlaceholders.length})
                  </span>
                )}
              </button>
              <button
                type="button"
                disabled={auditLoading}
                onClick={handleRunLegalAudit}
                className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 font-bold inline-flex items-center gap-1 whitespace-nowrap"
              >
                {auditLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Scale className="w-3.5 h-3.5" />
                )}
                <span>{isUrdu ? 'اے آئی قانونی آڈٹ' : 'AI Legal Audit'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode((p) => !p)}
                className={`px-2.5 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                  previewMode
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{previewMode ? (isUrdu ? 'ایڈیٹر' : 'Edit Text') : isUrdu ? 'پیش نظارہ' : 'Preview'}</span>
              </button>
            </div>
          </div>

          {builtPayloadPreview.fields.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg bg-slate-900 border border-slate-800 max-h-24 overflow-y-auto">
              <span className="text-[10px] text-slate-400 inline-flex items-center gap-1 mr-1">
                <Braces className="w-3 h-3 text-amber-400" />
                {isUrdu ? 'کلک کر کے شامل کریں:' : 'Insert variable:'}
              </span>
              {builtPayloadPreview.fields.map((fld) => (
                <button
                  key={fld.placeholder_key}
                  type="button"
                  onClick={() => handleInsertPlaceholder(fld.placeholder_key)}
                  className="px-2 py-0.5 rounded bg-slate-950 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-[10px] font-mono text-amber-300 transition-colors"
                >
                  +{`{{${fld.placeholder_key}}}`}
                </button>
              ))}
            </div>
          )}

          {previewMode ? (
            <div
              dir={docLang === 'ur' ? 'rtl' : 'ltr'}
              className="p-4 rounded-xl bg-white text-slate-900 font-serif whitespace-pre-wrap leading-relaxed min-h-[220px] border border-slate-300"
            >
              {bodyText.trim() ? (
                highlightedPreviewSegments.map((seg, idx) =>
                  seg.kind === 'filled' ? (
                    <span
                      key={idx}
                      className="bg-emerald-100 text-emerald-950 px-1 rounded font-semibold"
                      title={seg.token}
                    >
                      {seg.text}
                    </span>
                  ) : seg.kind === 'unfilled' ? (
                    <span
                      key={idx}
                      dir="ltr"
                      className="inline-block font-mono text-[11px] px-1 rounded bg-amber-100 text-amber-900 border border-amber-300 mx-0.5"
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <React.Fragment key={idx}>{seg.text}</React.Fragment>
                  )
                )
              ) : (
                isUrdu ? 'متن ابھی خالی ہے۔' : 'Body text is empty.'
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                ref={bodyRef}
                rows={9}
                dir={docLang === 'ur' ? 'rtl' : 'ltr'}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                placeholder={
                  docLang === 'ur'
                    ? 'یہاں قانونی دستاویز کا متن لکھیں یا اوپر "متن بنائیں" بٹن پر کلک کریں...'
                    : 'Write the legal deed body text here or click "Generate Body" above...'
                }
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-serif leading-relaxed focus:outline-none focus:border-amber-400"
              />

              {(sidePanelMode === 'placeholders' || Object.values(placeholderValues).some((v) => v.trim())) &&
                bodyText.trim().length > 0 && (
                  <div className="rounded-xl border border-emerald-700/50 bg-slate-900/90 overflow-hidden">
                    <div className="px-3 py-2 bg-emerald-950/60 border-b border-emerald-800/60 flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-emerald-300 inline-flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          {isUrdu
                            ? 'لائیو دستاویز کا متن (پلیس ہولڈرز کے ساتھ فوری اپڈیٹ)'
                            : 'Live Document Body (Real-Time Placeholder Output)'}
                        </span>
                      </span>
                      <span className="text-[10px] font-mono text-emerald-200/80">
                        {renderedPreviewText.length} chars
                      </span>
                    </div>
                    <div
                      dir={docLang === 'ur' ? 'rtl' : 'ltr'}
                      className={`p-3.5 bg-white text-slate-900 whitespace-pre-wrap leading-relaxed max-h-64 overflow-y-auto ${
                        docLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                      }`}
                    >
                      {highlightedPreviewSegments.map((seg, idx) =>
                        seg.kind === 'filled' ? (
                          <span
                            key={idx}
                            className="bg-emerald-100 text-emerald-950 px-1 rounded font-semibold"
                            title={seg.token}
                          >
                            {seg.text}
                          </span>
                        ) : seg.kind === 'unfilled' ? (
                          <span
                            key={idx}
                            dir="ltr"
                            className="inline-block font-mono text-[10.5px] px-1 rounded bg-amber-100 text-amber-900 border border-amber-300 mx-0.5"
                          >
                            {seg.text}
                          </span>
                        ) : (
                          <React.Fragment key={idx}>{seg.text}</React.Fragment>
                        )
                      )}
                    </div>
                  </div>
                )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-200">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareNormal}
                  onChange={(e) => setShareNormal(e.target.checked)}
                />
                <span>{isUrdu ? 'عام صارفین کے لیے فعال' : 'Visible to Normal Users'}</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shareVendors}
                  onChange={(e) => setShareVendors(e.target.checked)}
                />
                <span>{isUrdu ? 'وینڈرز کے لیے فعال' : 'Visible to Vendors'}</span>
              </label>
              <span className="text-slate-400 font-mono tabular-nums">
                {builtPayloadPreview.fields.length} {isUrdu ? 'فیلڈز' : 'fields'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!canWrite}
                onClick={() => handleSave(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'بطور ڈرافٹ محفوظ کریں' : 'Save Draft'}</span>
              </button>
              <button
                type="button"
                disabled={!canWrite}
                onClick={() => handleSave(true)}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Rocket className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'محفوظ و لائیو شائع کریں' : 'Save & Publish Live'}</span>
              </button>
            </div>
          </div>
        </div>
        </div>

        {/* RIGHT SIDE PANEL: PLACEHOLDERS FILLER OR AI LEGAL AUDIT */}
        {sidePanelMode === 'placeholders' && (
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-4 space-y-2.5 dark">
            <PlaceholdersSidePanel
              lang={lang}
              theme="dark"
              templateText={bodyText}
              fields={builtPayloadPreview.fields}
              values={effectivePlaceholderValues}
              onChangeValue={handlePlaceholderValueChange}
              onAutoFillDates={handleAutoFillPlaceholderDates}
              onClearAll={handleClearPlaceholders}
              onCommitToBody={handleCommitPlaceholdersToBody}
              documentLanguage={docLang}
              onClose={() => setSidePanelMode('none')}
            />
          </aside>
        )}

        {sidePanelMode === 'audit' && (
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-4 space-y-2.5 dark">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-300 shrink-0">
                {isUrdu ? 'قانونی دائرہ کار:' : 'Audit Profile:'}
              </span>
              <select
                value={auditRegProfileId}
                onChange={(e) => setAuditRegProfileId(e.target.value)}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-[11px] focus:outline-none focus:border-amber-400"
              >
                {LOCAL_REGULATION_PROFILES.map((prof) => (
                  <option key={prof.id} value={prof.id}>
                    {isUrdu ? prof.labelUr : prof.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <LegalRiskAuditPanel
              lang={lang}
              report={auditReport}
              isLoading={auditLoading}
              error={auditError}
              isStale={isAuditStale}
              canInsertClauses={canWrite}
              onRunAudit={handleRunLegalAudit}
              onApplyCorrection={handleApplyAuditCorrection}
              onInsertSuggestedClause={handleInsertAuditMissingClause}
              onClose={() => setSidePanelMode('none')}
            />
          </aside>
        )}
      </div>
    </div>
  );
};
