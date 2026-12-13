import {
  DraftPersonEntry,
  LegalFormTemplate,
  PersonRolePreset,
  TemplatePersonFormConfig,
} from '../types';

export const PERSON_ROLE_PRESETS: Array<{
  id: PersonRolePreset;
  labelEn: string;
  labelUr: string;
  singleEn: string;
  singleUr: string;
  pluralEn: string;
  pluralUr: string;
}> = [
  {
    id: 'person',
    labelEn: 'Person / Party',
    labelUr: 'شخص / فریق',
    singleEn: 'Person',
    singleUr: 'شخص',
    pluralEn: 'Person / Parties Particulars',
    pluralUr: 'شخص / افراد کی تفصیلات',
  },
  {
    id: 'seller',
    labelEn: 'Seller / Vendor',
    labelUr: 'فروخت کنندہ (بائع)',
    singleEn: 'Seller',
    singleUr: 'فروخت کنندہ',
    pluralEn: 'Seller(s) Particulars',
    pluralUr: 'فروخت کنندگان کی تفصیلات',
  },
  {
    id: 'buyer',
    labelEn: 'Buyer / Purchaser',
    labelUr: 'خریدار (مشتری)',
    singleEn: 'Buyer',
    singleUr: 'خریدار',
    pluralEn: 'Buyer(s) Particulars',
    pluralUr: 'خریداران کی تفصیلات',
  },
  {
    id: 'witness',
    labelEn: 'Witness',
    labelUr: 'گواہ',
    singleEn: 'Witness',
    singleUr: 'گواہ',
    pluralEn: 'Witnesses Particulars',
    pluralUr: 'گواہان کی تفصیلات',
  },
  {
    id: 'landlord',
    labelEn: 'Landlord / Owner',
    labelUr: 'مالکِ مکان',
    singleEn: 'Landlord',
    singleUr: 'مالک مکان',
    pluralEn: 'Landlord(s) Particulars',
    pluralUr: 'مالکان کی تفصیلات',
  },
  {
    id: 'tenant',
    labelEn: 'Tenant / Lessee',
    labelUr: 'کرایہ دار',
    singleEn: 'Tenant',
    singleUr: 'کرایہ دار',
    pluralEn: 'Tenant(s) Particulars',
    pluralUr: 'کرایہ داران کی تفصیلات',
  },
  {
    id: 'deponent',
    labelEn: 'Deponent / Declarant',
    labelUr: 'محلف / اقرار کنندہ',
    singleEn: 'Deponent',
    singleUr: 'محلف',
    pluralEn: 'Deponent(s) Particulars',
    pluralUr: 'محلفین کی تفصیلات',
  },
  {
    id: 'agent',
    labelEn: 'Attorney / Agent',
    labelUr: 'مختار / نمائندہ',
    singleEn: 'Attorney',
    singleUr: 'مختار',
    pluralEn: 'Attorney / Agent Particulars',
    pluralUr: 'مختار / نمائندگان کی تفصیلات',
  },
  {
    id: 'custom',
    labelEn: 'Custom Title',
    labelUr: 'اپنی مرضی کا عنوان',
    singleEn: 'Person',
    singleUr: 'شخص',
    pluralEn: 'Persons Particulars',
    pluralUr: 'افراد کی تفصیلات',
  },
];

export function createDefaultPersonFormConfig(
  preset: PersonRolePreset = 'person',
  enabled = false
): TemplatePersonFormConfig {
  const meta = PERSON_ROLE_PRESETS.find((p) => p.id === preset) || PERSON_ROLE_PRESETS[0];
  return {
    enabled,
    role_preset: preset,
    section_title: meta.pluralEn,
    section_title_ur: meta.pluralUr,
    allow_multiple_persons: true,
    min_persons: 1,
    max_persons: 10,
    include_relation_type: true,
    include_mobile: true,
    include_email: false,
    include_caste: false,
    include_age: false,
    include_notes: false,
    output_style: 'numbered_list',
  };
}

export function createEmptyPersonEntry(
  index = 0,
  config?: TemplatePersonFormConfig,
  lang: 'ur' | 'en' = 'ur'
): DraftPersonEntry {
  const preset = PERSON_ROLE_PRESETS.find((p) => p.id === (config?.role_preset || 'person')) || PERSON_ROLE_PRESETS[0];
  return {
    id: `per-${Date.now()}-${index}-${Math.floor(Math.random() * 10000)}`,
    role_label: `${preset.singleEn} #${index + 1}`,
    role_label_ur: `${preset.singleUr} #${index + 1}`,
    full_name: '',
    relation_type: lang === 'ur' ? 'ولد' : 'S/o',
    father_name: '',
    cnic: '',
    mobile: '',
    email: '',
    caste: '',
    age: '',
    address: '',
    notes: '',
  };
}

export function formatCnicDisplay(rawInput: string): string {
  const digits = String(rawInput || '').replace(/\D/g, '').slice(0, 13);
  if (digits.length > 12) {
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
  }
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}

export function hasPersonEntryContent(entry: DraftPersonEntry): boolean {
  return Boolean(
    entry.full_name?.trim() ||
      entry.father_name?.trim() ||
      entry.cnic?.trim() ||
      entry.mobile?.trim() ||
      entry.address?.trim()
  );
}

export function getInitialPersonEntries(
  template: LegalFormTemplate,
  initialValues?: Record<string, any>
): DraftPersonEntry[] {
  if (Array.isArray(initialValues?.__persons_entries) && initialValues.__persons_entries.length > 0) {
    return initialValues.__persons_entries.map((entry: DraftPersonEntry, idx: number) => ({
      ...createEmptyPersonEntry(idx, template.person_form_config, template.language),
      ...entry,
      id: entry.id || `per-init-${idx}-${Date.now()}`,
    }));
  }
  if (template.person_form_config?.enabled) {
    const minCount = Math.max(1, Math.min(10, template.person_form_config.min_persons || 1));
    return Array.from({ length: minCount }, (_, idx) =>
      createEmptyPersonEntry(idx, template.person_form_config, template.language)
    );
  }
  return [];
}

function normalizeRelationLabel(relation: string | undefined, isUr: boolean): string {
  const val = (relation || '').trim();
  if (!val) return isUr ? 'ولد' : 'S/o';
  return val;
}

export function formatPersonsDetailsText(
  entries: DraftPersonEntry[],
  config: TemplatePersonFormConfig | undefined,
  lang: 'ur' | 'en'
): string {
  const active = (entries || []).filter(hasPersonEntryContent);
  if (active.length === 0) return '';

  const isUr = lang === 'ur';
  const style = config?.output_style || 'numbered_list';

  if (style === 'table_block') {
    return active
      .map((p, idx) => {
        const roleTag = isUr
          ? p.role_label_ur || p.role_label || `شخص #${idx + 1}`
          : p.role_label || `Person #${idx + 1}`;
        const rel = normalizeRelationLabel(p.relation_type, isUr);
        const lines = [
          isUr ? `${idx + 1}. [${roleTag}]` : `${idx + 1}. [${roleTag}]`,
          p.full_name?.trim()
            ? isUr
              ? `   نام: ${p.full_name.trim()}${p.father_name?.trim() ? ` ${rel} ${p.father_name.trim()}` : ''}`
              : `   Name: ${p.full_name.trim()}${p.father_name?.trim() ? ` (${rel} ${p.father_name.trim()})` : ''}`
            : '',
          p.caste?.trim() ? (isUr ? `   قوم: ${p.caste.trim()}` : `   Caste: ${p.caste.trim()}`) : '',
          p.age?.trim() ? (isUr ? `   عمر: ${p.age.trim()}` : `   Age: ${p.age.trim()}`) : '',
          p.cnic?.trim() ? (isUr ? `   شناختی کارڈ نمبر: ${p.cnic.trim()}` : `   CNIC: ${p.cnic.trim()}`) : '',
          p.mobile?.trim() ? (isUr ? `   موبائل: ${p.mobile.trim()}` : `   Mobile: ${p.mobile.trim()}`) : '',
          p.email?.trim() ? (isUr ? `   ای میل: ${p.email.trim()}` : `   Email: ${p.email.trim()}`) : '',
          p.address?.trim() ? (isUr ? `   پتہ: ${p.address.trim()}` : `   Address: ${p.address.trim()}`) : '',
          p.notes?.trim() ? (isUr ? `   نوٹ: ${p.notes.trim()}` : `   Notes: ${p.notes.trim()}`) : '',
        ].filter(Boolean);
        return lines.join('\n');
      })
      .join('\n\n');
  }

  const lines = active.map((p, idx) => {
    const rel = normalizeRelationLabel(p.relation_type, isUr);
    const parts: string[] = [];
    const nameBase = p.full_name?.trim() || (isUr ? 'نامعلوم شخص' : 'Unnamed Person');
    if (p.father_name?.trim()) {
      parts.push(`${nameBase} ${rel} ${p.father_name.trim()}`);
    } else {
      parts.push(nameBase);
    }
    if (p.caste?.trim()) {
      parts.push(isUr ? `قوم ${p.caste.trim()}` : `Caste: ${p.caste.trim()}`);
    }
    if (p.age?.trim()) {
      parts.push(isUr ? `عمر ${p.age.trim()}` : `Age: ${p.age.trim()}`);
    }
    if (p.cnic?.trim()) {
      parts.push(isUr ? `شناختی کارڈ نمبر ${p.cnic.trim()}` : `CNIC No. ${p.cnic.trim()}`);
    }
    if (p.mobile?.trim()) {
      parts.push(isUr ? `موبائل ${p.mobile.trim()}` : `Mobile: ${p.mobile.trim()}`);
    }
    if (p.email?.trim()) {
      parts.push(isUr ? `ای میل ${p.email.trim()}` : `Email: ${p.email.trim()}`);
    }
    if (p.address?.trim()) {
      parts.push(isUr ? `ساکن ${p.address.trim()}` : `R/o ${p.address.trim()}`);
    }
    if (p.notes?.trim()) {
      parts.push(`(${p.notes.trim()})`);
    }

    const joined = parts.join(isUr ? '، ' : ', ');
    if (style === 'inline_clauses') {
      return active.length > 1 ? `(${idx + 1}) ${joined}` : joined;
    }
    return `${idx + 1}. ${joined}`;
  });

  return style === 'inline_clauses' ? lines.join(isUr ? '؛ ' : '; ') : lines.join('\n');
}

export function buildPersonsScheduleHeading(
  config: TemplatePersonFormConfig | undefined,
  lang: 'ur' | 'en'
): string {
  if (lang === 'ur') {
    const base = config?.section_title_ur?.trim() || 'شخص / افراد کی تفصیلات';
    return `${base}:`;
  }
  const base = config?.section_title?.trim() || 'PERSONS PARTICULARS';
  return `${base.toUpperCase()}:`;
}

export function templateHasExplicitPersonsPlaceholder(fixedLegalText: string): boolean {
  return /\{\{\s*(persons_details|persons_list|persons_block)\s*\}\}/i.test(fixedLegalText || '');
}

export function syncPersonsToFormValues(
  entries: DraftPersonEntry[],
  config: TemplatePersonFormConfig | undefined,
  lang: 'ur' | 'en',
  prevValues: Record<string, any>
): Record<string, any> {
  const formatted = formatPersonsDetailsText(entries, config, lang);
  const activeCount = entries.filter(hasPersonEntryContent).length;
  const next: Record<string, any> = {
    ...prevValues,
    __persons_entries: entries,
    persons_details: formatted,
    persons_list: formatted,
    persons_block: formatted,
    persons_count: String(activeCount),
  };
  return next;
}

export function validatePersonEntries(
  entries: DraftPersonEntry[],
  config: TemplatePersonFormConfig | undefined,
  isUrdu: boolean
): Record<string, string> {
  const errors: Record<string, string> = {};
  const cnicRegex = /^(\d{5}-\d{7}-\d{1}|\d{13})$/;
  const mobileRegex = /^(03\d{2}-?\d{7}|\+923\d{2}-?\d{7})$/;

  const requiredMin = config?.enabled ? Math.max(1, config.min_persons || 1) : 0;

  entries.forEach((entry, idx) => {
    const hasAny = hasPersonEntryContent(entry);
    const mustValidateRequired = idx < requiredMin || hasAny;
    if (!mustValidateRequired) return;

    if (!entry.full_name?.trim()) {
      errors[`__person_${idx}_full_name`] = isUrdu
        ? `شخص #${idx + 1} کا مکمل نام درج کریں۔`
        : `Person #${idx + 1} full name is required.`;
    }
    if (config?.enabled && !entry.father_name?.trim()) {
      errors[`__person_${idx}_father_name`] = isUrdu
        ? `شخص #${idx + 1} کی ولدیت / زوجیت درج کریں۔`
        : `Person #${idx + 1} father/husband name is required.`;
    }
    if (entry.cnic?.trim()) {
      if (!cnicRegex.test(entry.cnic.trim())) {
        errors[`__person_${idx}_cnic`] = isUrdu
          ? `شخص #${idx + 1} کا شناختی کارڈ درست فارمیٹ (35202-1234567-1) میں درج کریں۔`
          : `Person #${idx + 1} CNIC must be 13 digits (35202-1234567-1).`;
      }
    } else if (config?.enabled) {
      errors[`__person_${idx}_cnic`] = isUrdu
        ? `شخص #${idx + 1} کا شناختی کارڈ نمبر درج کریں۔`
        : `Person #${idx + 1} CNIC number is required.`;
    }

    if (entry.mobile?.trim() && !mobileRegex.test(entry.mobile.trim())) {
      errors[`__person_${idx}_mobile`] = isUrdu
        ? `شخص #${idx + 1} کا موبائل نمبر درست فارمیٹ (0300-1234567) میں درج کریں۔`
        : `Person #${idx + 1} mobile number format invalid (0300-1234567).`;
    }

    if (config?.enabled && !entry.address?.trim()) {
      errors[`__person_${idx}_address`] = isUrdu
        ? `شخص #${idx + 1} کا رہائشی پتہ درج کریں۔`
        : `Person #${idx + 1} residential address is required.`;
    }
  });

  if (config?.enabled && entries.length < requiredMin) {
    errors.__persons_general = isUrdu
      ? `اس ٹیمپلیٹ کے لیے کم از کم ${requiredMin} شخص کا ڈیٹا شامل کرنا ضروری ہے۔`
      : `At least ${requiredMin} person(s) must be added for this template.`;
  }

  return errors;
}
