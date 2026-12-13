import React from 'react';
import { PersonRolePreset, TemplatePersonFormConfig } from '../../types';
import {
  PERSON_ROLE_PRESETS,
  createDefaultPersonFormConfig,
} from '../../services/personFormHelpers';
import { Users, Plus, CheckCircle2 } from 'lucide-react';

interface PersonFormConfigCardProps {
  config: TemplatePersonFormConfig;
  onChange: (next: TemplatePersonFormConfig) => void;
  onInsertPlaceholder?: (key: string) => void;
  isUrdu: boolean;
}

export const PersonFormConfigCard: React.FC<PersonFormConfigCardProps> = ({
  config,
  onChange,
  onInsertPlaceholder,
  isUrdu,
}) => {
  const handlePresetChange = (presetId: PersonRolePreset) => {
    const presetMeta = PERSON_ROLE_PRESETS.find((p) => p.id === presetId) || PERSON_ROLE_PRESETS[0];
    onChange({
      ...config,
      role_preset: presetId,
      section_title: presetId === 'custom' ? config.section_title : presetMeta.pluralEn,
      section_title_ur: presetId === 'custom' ? config.section_title_ur : presetMeta.pluralUr,
    });
  };

  const toggleEnabled = (enabled: boolean) => {
    if (enabled && !config.section_title) {
      onChange({
        ...createDefaultPersonFormConfig(config.role_preset || 'person', true),
        ...config,
        enabled: true,
      });
      return;
    }
    onChange({ ...config, enabled });
  };

  return (
    <div className="p-4 rounded-xl bg-slate-950 border border-emerald-700/40 space-y-3 text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Users className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-white flex flex-wrap items-center gap-2">
              <span>
                {isUrdu
                  ? 'ٹیمپلیٹ کے ساتھ شخص / افراد کا ڈیٹا فارم شامل کریں'
                  : 'Attach Person / Persons Data Form to Template'}
              </span>
              {config.enabled && (
                <span className="text-[11px] font-mono text-emerald-400">
                  · {config.allow_multiple_persons
                    ? `${config.min_persons}–${config.max_persons} Persons`
                    : 'Single Person'}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isUrdu
                ? 'جب کوئی وینڈر یا صارف یہ ٹیمپلیٹ کھولے گا تو اسے ایک یا متعدد افراد (نام، ولدیت، شناختی کارڈ، موبائل، پتہ) شامل کرنے کا مکمل فارم ساتھ ملے گا۔'
                : 'Gives template fillers a dedicated repeatable Person / Persons form (Name, Father/Husband, CNIC, Mobile, Address) with Saved Client & CNIC Recall.'}
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 cursor-pointer shrink-0 select-none">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => toggleEnabled(e.target.checked)}
            className="w-4 h-4 accent-emerald-500"
          />
          <span className="font-bold text-white whitespace-nowrap">
            {config.enabled
              ? isUrdu
                ? 'فارم شامل ہے (ON)'
                : 'Enabled'
              : isUrdu
              ? 'فارم شامل کریں'
              : 'Enable Form'}
          </span>
        </label>
      </div>

      {config.enabled && (
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="text-[11px] text-slate-300 block mb-1">
                {isUrdu ? 'شخص کا کردار (Role Preset)' : 'Person Role Preset'}
              </label>
              <select
                value={config.role_preset}
                onChange={(e) => handlePresetChange(e.target.value as PersonRolePreset)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
              >
                {PERSON_ROLE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {isUrdu ? `${p.labelUr} (${p.labelEn})` : `${p.labelEn} · ${p.labelUr}`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-300 block mb-1">
                {isUrdu ? 'فارم کا عنوان (انگریزی)' : 'Form Heading (English)'}
              </label>
              <input
                type="text"
                value={config.section_title}
                onChange={(e) => onChange({ ...config, section_title: e.target.value })}
                placeholder="Person / Parties Particulars"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-300 block mb-1">
                {isUrdu ? 'فارم کا عنوان (اردو)' : 'Form Heading (Urdu)'}
              </label>
              <input
                type="text"
                dir="rtl"
                value={config.section_title_ur}
                onChange={(e) => onChange({ ...config, section_title_ur: e.target.value })}
                placeholder="شخص / افراد کی تفصیلات"
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-urdu"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end">
            <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={config.allow_multiple_persons}
                onChange={(e) =>
                  onChange({
                    ...config,
                    allow_multiple_persons: e.target.checked,
                    max_persons: e.target.checked ? Math.max(2, config.max_persons || 10) : 1,
                  })
                }
                className="accent-emerald-500"
              />
              <span className="text-slate-200 font-semibold">
                {isUrdu ? 'متعدد افراد (+ Add)' : 'Multiple Persons (+ Add)'}
              </span>
            </label>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                {isUrdu ? 'کم از کم افراد' : 'Min Persons'}
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={config.min_persons}
                onChange={(e) => {
                  const minVal = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                  onChange({
                    ...config,
                    min_persons: minVal,
                    max_persons: Math.max(minVal, config.max_persons || minVal),
                  });
                }}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono tabular-nums"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                {isUrdu ? 'زیادہ سے زیادہ افراد' : 'Max Persons'}
              </label>
              <input
                type="number"
                min={1}
                max={20}
                disabled={!config.allow_multiple_persons}
                value={config.allow_multiple_persons ? config.max_persons : 1}
                onChange={(e) =>
                  onChange({
                    ...config,
                    max_persons: Math.max(
                      config.min_persons || 1,
                      Math.min(20, Number(e.target.value) || 10)
                    ),
                  })
                }
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono tabular-nums disabled:opacity-50"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                {isUrdu ? 'متن میں ظاہری انداز' : 'Draft Output Style'}
              </label>
              <select
                value={config.output_style || 'numbered_list'}
                onChange={(e) =>
                  onChange({
                    ...config,
                    output_style: e.target.value as TemplatePersonFormConfig['output_style'],
                  })
                }
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white"
              >
                <option value="numbered_list">
                  {isUrdu ? 'نمبر وار فہرست (1, 2, 3)' : 'Numbered List (1, 2, 3)'}
                </option>
                <option value="inline_clauses">
                  {isUrdu ? 'پیراگراف لائن' : 'Inline Clauses'}
                </option>
                <option value="table_block">
                  {isUrdu ? 'تفصیلی بلاک کارڈز' : 'Structured Detail Blocks'}
                </option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] text-slate-400">
              {isUrdu
                ? 'بنیادی خانے (نام، ولدیت/زوجیت، شناختی کارڈ، پتہ) خودکار شامل ہیں — اضافی خانے منتخب کریں:'
                : 'Core fields (Full Name, Father/Husband, CNIC, Address) are always included — optional fields:'}
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: 'include_relation_type', labelEn: 'Relation (S/o · D/o · W/o)', labelUr: 'رشتہ (ولد / بنت / زوجہ)' },
                  { key: 'include_mobile', labelEn: 'Mobile No.', labelUr: 'موبائل نمبر' },
                  { key: 'include_caste', labelEn: 'Caste / Qaum', labelUr: 'قوم / ذات' },
                  { key: 'include_age', labelEn: 'Age', labelUr: 'عمر' },
                  { key: 'include_email', labelEn: 'Email', labelUr: 'ای میل' },
                  { key: 'include_notes', labelEn: 'Extra Notes', labelUr: 'اضافی نوٹ' },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer text-[11px] text-slate-200"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(config[opt.key])}
                    onChange={(e) => onChange({ ...config, [opt.key]: e.target.checked })}
                    className="accent-emerald-500"
                  />
                  <span>{isUrdu ? opt.labelUr : opt.labelEn}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-[11px] text-slate-300 flex items-start gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                {isUrdu
                  ? 'آپ {{persons_details}} کو متن میں کہیں بھی لگا سکتے ہیں — ورنہ درج کردہ افراد کی تفصیل خودکار دستاویز کے آخر میں شامل ہو جائے گی۔'
                  : 'Insert {{persons_details}} anywhere in your deed text — or leave it out and entered persons will append neatly as a schedule at the bottom.'}
              </span>
            </div>
            {onInsertPlaceholder && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onInsertPlaceholder('persons_details')}
                  className="px-2.5 py-1 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" />
                  <span>{'{{persons_details}}'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onInsertPlaceholder('persons_count')}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-mono text-[10px] whitespace-nowrap"
                >
                  + {'{{persons_count}}'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
