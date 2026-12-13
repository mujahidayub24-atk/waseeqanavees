import React from 'react';
import {
  Users,
  UserCheck,
  Building,
  Car,
  CreditCard,
  ShieldCheck,
  Check,
  Braces,
  Sparkles,
} from 'lucide-react';
import { FormField, PreBuiltFormDefinition, TemplateFormInstance } from '../../types';
import { expandTemplateFormInstances } from '../../services/defaultPreBuiltForms';

export type FirstPartyRolePreset = 'first_party' | 'seller' | 'landlord' | 'deponent';
export type SecondPartyRolePreset = 'second_party' | 'buyer' | 'tenant' | 'attorney';

export interface FormSectionSelectionState {
  firstPartyEnabled: boolean;
  firstPartyCount: number;
  firstPartyRole: FirstPartyRolePreset;
  secondPartyEnabled: boolean;
  secondPartyCount: number;
  secondPartyRole: SecondPartyRolePreset;
  propertyEnabled: boolean;
  propertyCount: number;
  vehicleEnabled: boolean;
  vehicleCount: number;
  paymentEnabled: boolean;
  witnessEnabled: boolean;
  witnessCount: number;
}

export const DEFAULT_FORM_SECTION_STATE: FormSectionSelectionState = {
  firstPartyEnabled: true,
  firstPartyCount: 1,
  firstPartyRole: 'first_party',
  secondPartyEnabled: true,
  secondPartyCount: 1,
  secondPartyRole: 'second_party',
  propertyEnabled: false,
  propertyCount: 1,
  vehicleEnabled: false,
  vehicleCount: 1,
  paymentEnabled: false,
  witnessEnabled: true,
  witnessCount: 2,
};

export const FIRST_PARTY_ROLE_LABELS: Record<
  FirstPartyRolePreset,
  { en: string; ur: string }
> = {
  first_party: { en: '1st Party', ur: 'فریقِ اول' },
  seller: { en: '1st Party (Seller)', ur: 'فریقِ اول (فروخت کنندہ)' },
  landlord: { en: '1st Party (Landlord)', ur: 'فریقِ اول (مالکِ مکان)' },
  deponent: { en: '1st Party (Deponent)', ur: 'فریقِ اول (محلف / اقرار کنندہ)' },
};

export const SECOND_PARTY_ROLE_LABELS: Record<
  SecondPartyRolePreset,
  { en: string; ur: string }
> = {
  second_party: { en: '2nd Party', ur: 'فریقِ دوم' },
  buyer: { en: '2nd Party (Buyer)', ur: 'فریقِ دوم (خریدار)' },
  tenant: { en: '2nd Party (Tenant)', ur: 'فریقِ دوم (کرایہ دار)' },
  attorney: { en: '2nd Party (Attorney)', ur: 'فریقِ دوم (مختار)' },
};

const CORE_MANAGED_PREFIXES = new Set([
  'first_party',
  'second_party',
  'property',
  'vehicle',
  'payment',
  'witness',
]);

const CORE_MANAGED_FORM_IDS = new Set([
  'pbf-property',
  'pbf-vehicle',
  'pbf-payment',
  'pbf-witness',
]);

export function isManagedCoreInstance(inst: TemplateFormInstance): boolean {
  const prefix = (inst.prefix_override || '').toLowerCase();
  if (CORE_MANAGED_PREFIXES.has(prefix)) return true;
  if (CORE_MANAGED_FORM_IDS.has(inst.form_id)) return true;
  if (
    inst.id.startsWith('chk-first_party') ||
    inst.id.startsWith('chk-second_party') ||
    inst.id.startsWith('chk-property') ||
    inst.id.startsWith('chk-vehicle') ||
    inst.id.startsWith('chk-payment') ||
    inst.id.startsWith('chk-witness')
  ) {
    return true;
  }
  return false;
}

export function buildInstancesFromSectionState(
  state: FormSectionSelectionState,
  extraUnmanagedInstances: TemplateFormInstance[] = []
): TemplateFormInstance[] {
  const result: TemplateFormInstance[] = [];
  let order = 1;

  if (state.firstPartyEnabled) {
    const roleLabel = FIRST_PARTY_ROLE_LABELS[state.firstPartyRole] || FIRST_PARTY_ROLE_LABELS.first_party;
    result.push({
      id: 'chk-first_party',
      form_id: 'pbf-general-person',
      repeat_count: Math.max(1, Math.min(10, state.firstPartyCount || 1)),
      sort_order: order++,
      prefix_override: 'first_party',
      custom_label: roleLabel.en,
      custom_label_ur: roleLabel.ur,
    });
  }

  if (state.secondPartyEnabled) {
    const roleLabel = SECOND_PARTY_ROLE_LABELS[state.secondPartyRole] || SECOND_PARTY_ROLE_LABELS.second_party;
    result.push({
      id: 'chk-second_party',
      form_id: 'pbf-general-person',
      repeat_count: Math.max(1, Math.min(10, state.secondPartyCount || 1)),
      sort_order: order++,
      prefix_override: 'second_party',
      custom_label: roleLabel.en,
      custom_label_ur: roleLabel.ur,
    });
  }

  if (state.propertyEnabled) {
    result.push({
      id: 'chk-property',
      form_id: 'pbf-property',
      repeat_count: Math.max(1, Math.min(5, state.propertyCount || 1)),
      sort_order: order++,
      prefix_override: 'property',
      custom_label: 'Property Details (Jaedad)',
      custom_label_ur: 'جائیداد کی تفصیل',
    });
  }

  if (state.vehicleEnabled) {
    result.push({
      id: 'chk-vehicle',
      form_id: 'pbf-vehicle',
      repeat_count: Math.max(1, Math.min(5, state.vehicleCount || 1)),
      sort_order: order++,
      prefix_override: 'vehicle',
      custom_label: 'Vehicle Details (Gari)',
      custom_label_ur: 'گاڑی کی تفصیل',
    });
  }

  if (state.paymentEnabled) {
    result.push({
      id: 'chk-payment',
      form_id: 'pbf-payment',
      repeat_count: 1,
      sort_order: order++,
      prefix_override: 'payment',
      custom_label: 'Payment Details',
      custom_label_ur: 'ادائیگی و رقم کی تفصیل',
    });
  }

  if (state.witnessEnabled) {
    result.push({
      id: 'chk-witness',
      form_id: 'pbf-witness',
      repeat_count: Math.max(1, Math.min(10, state.witnessCount || 2)),
      sort_order: order++,
      prefix_override: 'witness',
      custom_label: 'Witness',
      custom_label_ur: 'گواہ',
    });
  }

  const extraFiltered = extraUnmanagedInstances.filter((inst) => !isManagedCoreInstance(inst));
  extraFiltered.forEach((inst) => {
    result.push({ ...inst, sort_order: order++ });
  });

  return result;
}

export function parseSectionStateFromInstances(
  instances?: TemplateFormInstance[]
): { state: FormSectionSelectionState; extraInstances: TemplateFormInstance[] } {
  const list = Array.isArray(instances) ? instances : [];
  if (list.length === 0) {
    return {
      state: {
        firstPartyEnabled: false,
        firstPartyCount: 1,
        firstPartyRole: 'first_party',
        secondPartyEnabled: false,
        secondPartyCount: 1,
        secondPartyRole: 'second_party',
        propertyEnabled: false,
        propertyCount: 1,
        vehicleEnabled: false,
        vehicleCount: 1,
        paymentEnabled: false,
        witnessEnabled: false,
        witnessCount: 2,
      },
      extraInstances: [],
    };
  }

  const state: FormSectionSelectionState = {
    firstPartyEnabled: false,
    firstPartyCount: 1,
    firstPartyRole: 'first_party',
    secondPartyEnabled: false,
    secondPartyCount: 1,
    secondPartyRole: 'second_party',
    propertyEnabled: false,
    propertyCount: 1,
    vehicleEnabled: false,
    vehicleCount: 1,
    paymentEnabled: false,
    witnessEnabled: false,
    witnessCount: 2,
  };

  const extraInstances: TemplateFormInstance[] = [];

  for (const inst of list) {
    const prefix = (inst.prefix_override || '').toLowerCase();
    if (prefix === 'first_party' || inst.id.startsWith('chk-first_party')) {
      state.firstPartyEnabled = true;
      state.firstPartyCount = Math.max(1, inst.repeat_count || 1);
      const lbl = (inst.custom_label || '').toLowerCase();
      if (lbl.includes('seller')) state.firstPartyRole = 'seller';
      else if (lbl.includes('landlord')) state.firstPartyRole = 'landlord';
      else if (lbl.includes('deponent')) state.firstPartyRole = 'deponent';
      else state.firstPartyRole = 'first_party';
    } else if (prefix === 'second_party' || inst.id.startsWith('chk-second_party')) {
      state.secondPartyEnabled = true;
      state.secondPartyCount = Math.max(1, inst.repeat_count || 1);
      const lbl = (inst.custom_label || '').toLowerCase();
      if (lbl.includes('buyer')) state.secondPartyRole = 'buyer';
      else if (lbl.includes('tenant')) state.secondPartyRole = 'tenant';
      else if (lbl.includes('attorney')) state.secondPartyRole = 'attorney';
      else state.secondPartyRole = 'second_party';
    } else if (prefix === 'property' || inst.form_id === 'pbf-property') {
      state.propertyEnabled = true;
      state.propertyCount = Math.max(1, inst.repeat_count || 1);
    } else if (prefix === 'vehicle' || inst.form_id === 'pbf-vehicle') {
      state.vehicleEnabled = true;
      state.vehicleCount = Math.max(1, inst.repeat_count || 1);
    } else if (prefix === 'payment' || inst.form_id === 'pbf-payment') {
      state.paymentEnabled = true;
    } else if (prefix === 'witness' || inst.form_id === 'pbf-witness') {
      state.witnessEnabled = true;
      state.witnessCount = Math.max(1, inst.repeat_count || 2);
    } else {
      extraInstances.push(inst);
    }
  }

  return { state, extraInstances };
}

export function generateBodySkeletonFromSelections(
  state: FormSectionSelectionState,
  docLang: 'ur' | 'en',
  draftTitle?: string
): string {
  const lines: string[] = [];
  const heading = (draftTitle || '').trim();

  if (docLang === 'ur') {
    lines.push(heading || 'قانونی معاہدہ / اقرار نامہ');
    lines.push('');
    lines.push('یہ تحریر / اقرار نامہ آج مورخہ {{deed_date}} کو درج ذیل فریقین کے مابین طے پایا:');
    if (state.firstPartyEnabled) {
      const cnt = Math.max(1, state.firstPartyCount);
      lines.push('');
      lines.push(`فریقِ اول (${FIRST_PARTY_ROLE_LABELS[state.firstPartyRole].ur}):`);
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `first_party_${i}` : 'first_party';
        const num = cnt > 1 ? `${i}. ` : '';
        lines.push(
          `${num}جناب {{${pfx}_name}} ولد/زوجہ {{${pfx}_father}} شناختی کارڈ نمبر {{${pfx}_cnic}} موبائل {{${pfx}_mobile}} ساکن {{${pfx}_address}}`
        );
      }
    }
    if (state.secondPartyEnabled) {
      const cnt = Math.max(1, state.secondPartyCount);
      lines.push('');
      lines.push(`فریقِ دوم (${SECOND_PARTY_ROLE_LABELS[state.secondPartyRole].ur}):`);
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `second_party_${i}` : 'second_party';
        const num = cnt > 1 ? `${i}. ` : '';
        lines.push(
          `${num}جناب {{${pfx}_name}} ولد/زوجہ {{${pfx}_father}} شناختی کارڈ نمبر {{${pfx}_cnic}} موبائل {{${pfx}_mobile}} ساکن {{${pfx}_address}}`
        );
      }
    }
    if (state.propertyEnabled) {
      const cnt = Math.max(1, state.propertyCount);
      lines.push('');
      lines.push('تفصیل جائیداد:');
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `property_${i}` : 'property';
        lines.push(
          `قسمِ جائیداد: {{${pfx}_type}}، رقبہ: {{${pfx}_area}}، پلاٹ/خسرہ نمبر: {{${pfx}_khasra}}، محل وقوع: {{${pfx}_location}}، حدودِ اربعہ: {{${pfx}_boundaries}}`
        );
      }
    }
    if (state.vehicleEnabled) {
      const cnt = Math.max(1, state.vehicleCount);
      lines.push('');
      lines.push('تفصیل گاڑی:');
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `vehicle_${i}` : 'vehicle';
        lines.push(
          `گاڑی میک/ماڈل: {{${pfx}_make_model}}، رجسٹریشن نمبر: {{${pfx}_reg_no}}، چیسز نمبر: {{${pfx}_chassis_no}}، انجن نمبر: {{${pfx}_engine_no}}، رنگ و شہر: {{${pfx}_color_city}}`
        );
      }
    }
    if (state.paymentEnabled) {
      lines.push('');
      lines.push('تفصیلِ ادائیگی و رقم:');
      lines.push(
        'کل طے شدہ رقم: {{payment_total_amount}} روپے، وصول شدہ پیشگی / بیعانہ: {{payment_earnest_amount}} روپے، بقیہ رقم: {{payment_remaining_amount}} روپے بذریعہ {{payment_mode}}، آخری تاریخ: {{payment_final_date}}۔'
      );
    }
    lines.push('');
    lines.push('شرائط و ضوابط:');
    lines.push('فریقین نے بقائمی ہوش و حواس بلا کسی جبر و اکراہ مندرجہ بالا شرائط تسلیم کر لی ہیں۔');
    if (state.witnessEnabled) {
      const cnt = Math.max(1, state.witnessCount);
      lines.push('');
      lines.push('گواہان:');
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `witness_${i}` : 'witness';
        lines.push(
          `گواہ ${i}: {{${pfx}_name}} ولد {{${pfx}_father}} شناختی کارڈ نمبر {{${pfx}_cnic}} پتہ {{${pfx}_address}}`
        );
      }
    }
  } else {
    lines.push(heading || 'PRIVATE LEGAL AGREEMENT / DEED');
    lines.push('');
    lines.push('This agreement is executed on {{deed_date}} between the following parties:');
    if (state.firstPartyEnabled) {
      const cnt = Math.max(1, state.firstPartyCount);
      lines.push('');
      lines.push(`1ST PARTY (${FIRST_PARTY_ROLE_LABELS[state.firstPartyRole].en}):`);
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `first_party_${i}` : 'first_party';
        const num = cnt > 1 ? `${i}. ` : '';
        lines.push(
          `${num}{{${pfx}_name}} S/O / W/O {{${pfx}_father}}, CNIC {{${pfx}_cnic}}, Mobile {{${pfx}_mobile}}, R/O {{${pfx}_address}}.`
        );
      }
    }
    if (state.secondPartyEnabled) {
      const cnt = Math.max(1, state.secondPartyCount);
      lines.push('');
      lines.push(`2ND PARTY (${SECOND_PARTY_ROLE_LABELS[state.secondPartyRole].en}):`);
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `second_party_${i}` : 'second_party';
        const num = cnt > 1 ? `${i}. ` : '';
        lines.push(
          `${num}{{${pfx}_name}} S/O / W/O {{${pfx}_father}}, CNIC {{${pfx}_cnic}}, Mobile {{${pfx}_mobile}}, R/O {{${pfx}_address}}.`
        );
      }
    }
    if (state.propertyEnabled) {
      const cnt = Math.max(1, state.propertyCount);
      lines.push('');
      lines.push('PROPERTY DETAILS:');
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `property_${i}` : 'property';
        lines.push(
          `Type: {{${pfx}_type}}, Area: {{${pfx}_area}}, Plot/Khasra: {{${pfx}_khasra}}, Location: {{${pfx}_location}}, Boundaries: {{${pfx}_boundaries}}.`
        );
      }
    }
    if (state.vehicleEnabled) {
      const cnt = Math.max(1, state.vehicleCount);
      lines.push('');
      lines.push('VEHICLE DETAILS:');
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `vehicle_${i}` : 'vehicle';
        lines.push(
          `Make/Model: {{${pfx}_make_model}}, Reg No: {{${pfx}_reg_no}}, Chassis No: {{${pfx}_chassis_no}}, Engine No: {{${pfx}_engine_no}}, Color/City: {{${pfx}_color_city}}.`
        );
      }
    }
    if (state.paymentEnabled) {
      lines.push('');
      lines.push('PAYMENT DETAILS:');
      lines.push(
        'Total Agreed Amount: PKR {{payment_total_amount}}, Earnest/Advance Paid: PKR {{payment_earnest_amount}}, Remaining Balance: PKR {{payment_remaining_amount}}, Mode: {{payment_mode}}, Final Settlement Date: {{payment_final_date}}.'
      );
    }
    lines.push('');
    lines.push('TERMS & CONDITIONS:');
    lines.push('Both parties have read, understood, and signed this deed freely without coercion.');
    if (state.witnessEnabled) {
      const cnt = Math.max(1, state.witnessCount);
      lines.push('');
      lines.push('WITNESSES:');
      for (let i = 1; i <= cnt; i++) {
        const pfx = cnt > 1 ? `witness_${i}` : 'witness';
        lines.push(
          `Witness ${i}: {{${pfx}_name}} S/O {{${pfx}_father}}, CNIC {{${pfx}_cnic}}, Address {{${pfx}_address}}.`
        );
      }
    }
  }

  return lines.join('\n');
}

interface FormSectionCheckboxesProps {
  value: FormSectionSelectionState;
  onChange: (next: FormSectionSelectionState) => void;
  preBuiltForms: PreBuiltFormDefinition[];
  isUrdu: boolean;
  onInsertPlaceholder?: (key: string) => void;
  onInsertSkeleton?: () => void;
  extraFieldsCount?: number;
}

export const FormSectionCheckboxes: React.FC<FormSectionCheckboxesProps> = ({
  value,
  onChange,
  preBuiltForms,
  isUrdu,
  onInsertPlaceholder,
  onInsertSkeleton,
  extraFieldsCount = 0,
}) => {
  const expandedPreviewFields: FormField[] = React.useMemo(() => {
    const instances = buildInstancesFromSectionState(value);
    return expandTemplateFormInstances(instances, preBuiltForms, []);
  }, [value, preBuiltForms]);

  const activeSectionsCount = [
    value.firstPartyEnabled,
    value.secondPartyEnabled,
    value.propertyEnabled,
    value.vehicleEnabled,
    value.paymentEnabled,
    value.witnessEnabled,
  ].filter(Boolean).length;

  const cards = [
    {
      key: 'first_party' as const,
      checked: value.firstPartyEnabled,
      toggle: (checked: boolean) => onChange({ ...value, firstPartyEnabled: checked }),
      titleEn: '1st Parties',
      titleUr: 'فریقِ اول (1st Party)',
      descEn: 'Name, Father/Husband, CNIC, Mobile & Address',
      descUr: 'نام، ولدیت، شناختی کارڈ، موبائل اور پتہ',
      icon: UserCheck,
      count: value.firstPartyCount,
      maxCount: 10,
      onCountChange: (n: number) => onChange({ ...value, firstPartyCount: n }),
      roleSelect: (
        <select
          value={value.firstPartyRole}
          onChange={(e) => onChange({ ...value, firstPartyRole: e.target.value as FirstPartyRolePreset })}
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-amber-400"
        >
          {Object.entries(FIRST_PARTY_ROLE_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {isUrdu ? lbl.ur : lbl.en}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'second_party' as const,
      checked: value.secondPartyEnabled,
      toggle: (checked: boolean) => onChange({ ...value, secondPartyEnabled: checked }),
      titleEn: '2nd Parties',
      titleUr: 'فریقِ دوم (2nd Party)',
      descEn: 'Name, Father/Husband, CNIC, Mobile & Address',
      descUr: 'نام، ولدیت، شناختی کارڈ، موبائل اور پتہ',
      icon: Users,
      count: value.secondPartyCount,
      maxCount: 10,
      onCountChange: (n: number) => onChange({ ...value, secondPartyCount: n }),
      roleSelect: (
        <select
          value={value.secondPartyRole}
          onChange={(e) => onChange({ ...value, secondPartyRole: e.target.value as SecondPartyRolePreset })}
          onClick={(e) => e.stopPropagation()}
          className="bg-slate-950 border border-slate-700 rounded-md px-2 py-1 text-[11px] text-slate-200 focus:outline-none focus:border-amber-400"
        >
          {Object.entries(SECOND_PARTY_ROLE_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {isUrdu ? lbl.ur : lbl.en}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'property' as const,
      checked: value.propertyEnabled,
      toggle: (checked: boolean) => onChange({ ...value, propertyEnabled: checked }),
      titleEn: 'Property Details (Jaedad)',
      titleUr: 'جائیداد کی تفصیل',
      descEn: 'Type, Area/Marla, Plot/Khasra, Location & Boundaries',
      descUr: 'قسمِ جائیداد، رقبہ، پلاٹ/خسرہ نمبر، پتہ اور حدودِ اربعہ',
      icon: Building,
      count: value.propertyCount,
      maxCount: 5,
      onCountChange: (n: number) => onChange({ ...value, propertyCount: n }),
    },
    {
      key: 'vehicle' as const,
      checked: value.vehicleEnabled,
      toggle: (checked: boolean) => onChange({ ...value, vehicleEnabled: checked }),
      titleEn: 'Vehicle Details (Gari)',
      titleUr: 'گاڑی کی تفصیل',
      descEn: 'Make/Model, Reg No., Chassis, Engine & Color',
      descUr: 'کمپنی ماڈل، رجسٹریشن، چیسز، انجن نمبر اور رنگ',
      icon: Car,
      count: value.vehicleCount,
      maxCount: 5,
      onCountChange: (n: number) => onChange({ ...value, vehicleCount: n }),
    },
    {
      key: 'payment' as const,
      checked: value.paymentEnabled,
      toggle: (checked: boolean) => onChange({ ...value, paymentEnabled: checked }),
      titleEn: 'Payment Details',
      titleUr: 'ادائیگی / رقم کی تفصیل',
      descEn: 'Total Amount, Earnest/Advance, Balance, Mode & Date',
      descUr: 'کل قیمت، بیعانہ، بقیہ رقم، طریقہ ادائیگی اور تاریخ',
      icon: CreditCard,
    },
    {
      key: 'witness' as const,
      checked: value.witnessEnabled,
      toggle: (checked: boolean) => onChange({ ...value, witnessEnabled: checked }),
      titleEn: 'Witnesses',
      titleUr: 'گواہان کی تفصیل',
      descEn: 'Witness Name, Father Name, CNIC & Address',
      descUr: 'گواہ کا نام، ولدیت، شناختی کارڈ اور پتہ',
      icon: ShieldCheck,
      count: value.witnessCount,
      maxCount: 10,
      onCountChange: (n: number) => onChange({ ...value, witnessCount: n }),
    },
  ];

  return (
    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-bold text-amber-300 text-xs flex items-center gap-1.5">
            <span>
              {isUrdu
                ? 'فارم کے حصے بذریعہ چیک باکس منتخب کریں'
                : 'Attach Form Sections via Checkboxes'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
            {isUrdu
              ? `${activeSectionsCount} حصے منتخب · ${expandedPreviewFields.length + extraFieldsCount} ان پٹ فیلڈز فعال ہوں گی`
              : `${activeSectionsCount} section(s) checked · ${expandedPreviewFields.length + extraFieldsCount} active input field(s)`}
          </p>
        </div>

        {onInsertSkeleton && activeSectionsCount > 0 && (
          <button
            type="button"
            onClick={onInsertSkeleton}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isUrdu
                ? 'منتخب فارمز کا خاکہ متن میں ڈالیں'
                : 'Insert Selected Form Skeleton into Body'}
            </span>
          </button>
        )}
      </div>

      {/* 6 Checkbox Module Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.key}
              onClick={() => card.toggle(!card.checked)}
              role="checkbox"
              aria-checked={card.checked}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  card.toggle(!card.checked);
                }
              }}
              className={`p-3 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 select-none ${
                card.checked
                  ? 'bg-slate-900 border-amber-400/70'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                    card.checked
                      ? 'bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-950 border-slate-700 text-transparent'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${card.checked ? 'text-amber-400' : 'text-slate-400'}`} />
                    <span className="truncate">{isUrdu ? card.titleUr : card.titleEn}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    {isUrdu ? card.descUr : card.descEn}
                  </p>
                </div>
              </div>

              {card.checked && (card.onCountChange || card.roleSelect) && (
                <div
                  className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  {card.roleSelect || <span className="text-[10px] text-slate-400">{isUrdu ? 'تعداد:' : 'Count:'}</span>}

                  {card.onCountChange && typeof card.count === 'number' && (
                    <div className="inline-flex items-center gap-1 ms-auto">
                      <span className="text-[10px] text-slate-400">{isUrdu ? 'تعداد:' : 'Qty:'}</span>
                      <input
                        type="number"
                        min={1}
                        max={card.maxCount || 10}
                        value={card.count}
                        onChange={(e) => {
                          const v = Math.max(1, Math.min(card.maxCount || 10, Number(e.target.value) || 1));
                          card.onCountChange?.(v);
                        }}
                        className="w-12 bg-slate-950 border border-slate-700 rounded-md px-1.5 py-0.5 text-center text-white font-mono tabular-nums text-[11px] focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Clickable Placeholder Chips from Checked Sections */}
      {onInsertPlaceholder && expandedPreviewFields.length > 0 && (
        <div className="pt-2 border-t border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-300">
              <Braces className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {isUrdu
                  ? 'کلک کر کے متن میں {{ویری ایبل}} شامل کریں:'
                  : 'Click a field variable to insert {{placeholder}} into Body Text:'}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {expandedPreviewFields.map((fld) => (
              <button
                key={fld.placeholder_key}
                type="button"
                onClick={() => onInsertPlaceholder(fld.placeholder_key)}
                title={isUrdu ? fld.label_ur : fld.label}
                className="px-2 py-1 rounded-md bg-slate-900 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 text-[11px] font-mono text-amber-300 transition-colors whitespace-nowrap"
              >
                + {`{{${fld.placeholder_key}}}`}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
