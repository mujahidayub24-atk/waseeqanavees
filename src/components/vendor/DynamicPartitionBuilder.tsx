import React from 'react';
import {
  Users,
  Home,
  Plus,
  Minus,
  Trash2,
  UserPlus,
  Building2,
  Link2,
} from 'lucide-react';
import {
  PartitionPartyEntry,
  PartitionPropertyEntry,
  MIN_PARTITION_PARTIES,
  MAX_PARTITION_PARTIES,
  MIN_PARTITION_PROPERTIES,
  MAX_PARTITION_PROPERTIES,
  createEmptyPartitionParty,
  createEmptyPartitionProperty,
  getUrduPartyOrdinal,
  getEnglishPartyOrdinal,
} from '../../services/propertyFourPartyPartitionTemplate';

interface DynamicPartitionBuilderProps {
  parties: PartitionPartyEntry[];
  properties: PartitionPropertyEntry[];
  isUrdu: boolean;
  onChangeParties: (next: PartitionPartyEntry[]) => void;
  onChangeProperties: (next: PartitionPropertyEntry[]) => void;
}

const formatCnicInput = (raw: string): string => {
  const digits = raw.replace(/\D/g, '').slice(0, 13);
  if (digits.length > 12) {
    return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
  }
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
};

export const DynamicPartitionBuilder: React.FC<DynamicPartitionBuilderProps> = ({
  parties,
  properties,
  isUrdu,
  onChangeParties,
  onChangeProperties,
}) => {
  const setPartyCount = (targetCount: number) => {
    const clamped = Math.max(MIN_PARTITION_PARTIES, Math.min(MAX_PARTITION_PARTIES, targetCount));
    if (clamped === parties.length) return;
    if (clamped > parties.length) {
      const additions: PartitionPartyEntry[] = [];
      for (let i = parties.length; i < clamped; i++) {
        additions.push(createEmptyPartitionParty(i));
      }
      onChangeParties([...parties, ...additions]);
    } else {
      onChangeParties(parties.slice(0, clamped));
    }
  };

  const setPropertyCount = (targetCount: number) => {
    const clamped = Math.max(
      MIN_PARTITION_PROPERTIES,
      Math.min(MAX_PARTITION_PROPERTIES, targetCount)
    );
    if (clamped === properties.length) return;
    if (clamped > properties.length) {
      const additions: PartitionPropertyEntry[] = [];
      for (let i = properties.length; i < clamped; i++) {
        additions.push(createEmptyPartitionProperty(i));
      }
      onChangeProperties([...properties, ...additions]);
    } else {
      onChangeProperties(properties.slice(0, clamped));
    }
  };

  const updateParty = (idx: number, field: keyof PartitionPartyEntry, value: string) => {
    const next = parties.map((p, i) => (i === idx ? { ...p, [field]: value } : p));
    onChangeParties(next);
  };

  const removeParty = (idx: number) => {
    if (parties.length <= MIN_PARTITION_PARTIES) return;
    onChangeParties(parties.filter((_, i) => i !== idx));
  };

  const updateProperty = (idx: number, field: keyof PartitionPropertyEntry, value: string) => {
    const next = properties.map((prop, i) => (i === idx ? { ...prop, [field]: value } : prop));
    onChangeProperties(next);
  };

  const removeProperty = (idx: number) => {
    if (properties.length <= MIN_PARTITION_PROPERTIES) return;
    onChangeProperties(properties.filter((_, i) => i !== idx));
  };

  const inputCls =
    'w-full min-h-[38px] px-2.5 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-[13px] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-emerald-700 transition-colors';

  const namedParties = parties
    .map((p, idx) => ({
      idx,
      name: p.name.trim(),
      ordinal: isUrdu ? getUrduPartyOrdinal(idx) : getEnglishPartyOrdinal(idx),
    }))
    .filter((p) => p.name.length > 0);

  return (
    <div className="space-y-5">
      {/* SECTION A: FLEXIBLE PARTIES MANAGER (2 to 12 Parties) */}
      <div className="space-y-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-800 text-amber-300 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-[13.5px] font-extrabold text-emerald-950 dark:text-amber-300 leading-tight">
                  {isUrdu
                    ? `فریقین کی تفصیلات (کل فریقین: ${parties.length})`
                    : `Parties to Agreement (Total: ${parties.length})`}
                </h4>
                <p className="text-[11px] text-emerald-800/80 dark:text-emerald-200/80">
                  {isUrdu
                    ? 'ضرورت کے مطابق 2 سے 12 فریقین تک کم یا زیادہ کریں'
                    : 'Adjust dynamically from 2 up to 12 parties'}
                </p>
              </div>
            </div>

            {/* Stepper Controls: [-] [Count] [+] */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPartyCount(parties.length - 1)}
                disabled={parties.length <= MIN_PARTITION_PARTIES}
                className="w-8 h-8 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-100 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
                title={isUrdu ? 'ایک فریق کم کریں' : 'Remove 1 party'}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[54px] h-8 px-2 rounded-lg bg-emerald-900 text-amber-300 text-xs font-extrabold font-mono tabular-nums flex items-center justify-center">
                {parties.length}
              </span>
              <button
                type="button"
                onClick={() => setPartyCount(parties.length + 1)}
                disabled={parties.length >= MAX_PARTITION_PARTIES}
                className="w-8 h-8 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-100 hover:bg-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
                title={isUrdu ? 'نیا فریق شامل کریں' : 'Add 1 party'}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick-Select Party Count Bar + Add Party CTA */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-200/70 dark:border-emerald-800/60">
            <div className="flex flex-wrap items-center gap-1">
              <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200 me-1">
                {isUrdu ? 'فوری انتخاب:' : 'Quick Count:'}
              </span>
              {[2, 3, 4, 5, 6].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPartyCount(cnt)}
                  className={`px-2.5 h-7 rounded-md text-xs font-bold font-mono tabular-nums transition-colors cursor-pointer ${
                    parties.length === cnt
                      ? 'bg-emerald-900 text-amber-300 shadow-xs'
                      : 'bg-white dark:bg-slate-900 text-emerald-900 dark:text-slate-200 border border-emerald-200 dark:border-slate-700 hover:bg-emerald-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPartyCount(parties.length + 1)}
              disabled={parties.length >= MAX_PARTITION_PARTIES}
              className="px-3 h-7 rounded-md bg-emerald-800 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نیا فریق شامل کریں' : 'Add Party'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Party Cards */}
        <div className="space-y-3">
          {parties.map((party, idx) => (
            <div
              key={party.id}
              className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-emerald-900 text-amber-300 text-xs font-extrabold font-mono flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-[13px] font-extrabold text-emerald-950 dark:text-amber-300">
                    {isUrdu ? getUrduPartyOrdinal(idx) : getEnglishPartyOrdinal(idx)}
                  </span>
                </div>

                {parties.length > MIN_PARTITION_PARTIES && (
                  <button
                    type="button"
                    onClick={() => removeParty(idx)}
                    className="px-2 h-7 rounded-md text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 inline-flex items-center gap-1 cursor-pointer transition-colors"
                    title={isUrdu ? 'اس فریق کو حذف کریں' : 'Remove this party'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'حذف' : 'Remove'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'پورا نام *' : 'Full Name *'}
                  </label>
                  <input
                    type="text"
                    value={party.name}
                    onChange={(e) => updateParty(idx, 'name', e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: منصف خان' : 'e.g. Munsif Khan'}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'ولدیت / زوجیت *' : 'Father / Husband Name *'}
                  </label>
                  <input
                    type="text"
                    value={party.father_name}
                    onChange={(e) => updateParty(idx, 'father_name', e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: محمد صادق' : 'e.g. Muhammad Sadiq'}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'شناختی کارڈ نمبر (CNIC)' : 'CNIC Number'}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={party.cnic}
                    onChange={(e) => updateParty(idx, 'cnic', formatCnicInput(e.target.value))}
                    placeholder="37101-1234567-1"
                    className={`${inputCls} font-mono`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'سکنہ / مکمل پتہ' : 'Residence / Address'}
                  </label>
                  <input
                    type="text"
                    value={party.address}
                    onChange={(e) => updateParty(idx, 'address', e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'مثلاً: حمید، تحصیل حضرو، ضلع اٹک'
                        : 'e.g. Village Hameed, Tehsil Hazro, District Attock'
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION B: FLEXIBLE PROPERTIES / SHARES MANAGER (1 to 12 Properties) */}
      <div className="space-y-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-600 text-white flex items-center justify-center shrink-0">
                <Home className="w-4 h-4" />
              </span>
              <div>
                <h4 className="text-[13.5px] font-extrabold text-slate-900 dark:text-amber-200 leading-tight">
                  {isUrdu
                    ? `تقسیم شدہ مکانات / جائیدادیں (کل: ${properties.length})`
                    : `Partitioned Houses / Properties (Total: ${properties.length})`}
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-amber-100/80">
                  {isUrdu
                    ? 'ہر مکان، دکان یا پلاٹ کا رقبہ، حقدار فریق اور حدود اربعہ درج کریں (1 تا 12)'
                    : 'Add or remove houses, shops, or plots with individual boundaries (1 to 12)'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPropertyCount(properties.length - 1)}
                disabled={properties.length <= MIN_PARTITION_PROPERTIES}
                className="w-8 h-8 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-amber-100 hover:bg-amber-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
                title={isUrdu ? 'ایک جائیداد کم کریں' : 'Remove 1 property'}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[54px] h-8 px-2 rounded-lg bg-amber-600 text-white text-xs font-extrabold font-mono tabular-nums flex items-center justify-center">
                {properties.length}
              </span>
              <button
                type="button"
                onClick={() => setPropertyCount(properties.length + 1)}
                disabled={properties.length >= MAX_PARTITION_PROPERTIES}
                className="w-8 h-8 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-amber-100 hover:bg-amber-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer transition-colors"
                title={isUrdu ? 'نئی جائیداد شامل کریں' : 'Add 1 property'}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-amber-200/70 dark:border-amber-800/50">
            {properties.length !== parties.length ? (
              <button
                type="button"
                onClick={() => setPropertyCount(parties.length)}
                className="px-2.5 h-7 rounded-md bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>
                  {isUrdu
                    ? `فریقین کے برابر (${parties.length}) کریں`
                    : `Match Parties Count (${parties.length})`}
                </span>
              </button>
            ) : (
              <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                {isUrdu
                  ? `فریقین (${parties.length}) اور جائیدادیں (${properties.length}) برابر ہیں`
                  : `Matched: ${parties.length} parties & ${properties.length} properties`}
              </span>
            )}

            <button
              type="button"
              onClick={() => setPropertyCount(properties.length + 1)}
              disabled={properties.length >= MAX_PARTITION_PROPERTIES}
              className="px-3 h-7 rounded-md bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نیا مکان / جائیداد شامل کریں' : 'Add Property'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Property Cards */}
        <div className="space-y-3">
          {properties.map((prop, idx) => (
            <div
              key={prop.id}
              className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-amber-600 text-white text-xs font-extrabold font-mono flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="text-[13px] font-extrabold text-slate-900 dark:text-amber-300 truncate">
                    {prop.label.trim() ||
                      (isUrdu ? `مکان / جائیداد نمبر ${idx + 1}` : `Property No. ${idx + 1}`)}
                  </span>
                </div>

                {properties.length > MIN_PARTITION_PROPERTIES && (
                  <button
                    type="button"
                    onClick={() => removeProperty(idx)}
                    className="px-2 h-7 rounded-md text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                    title={isUrdu ? 'اس جائیداد کو حذف کریں' : 'Remove this property'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'حذف' : 'Remove'}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'جائیداد کا عنوان (مکان / دکان / پلاٹ)' : 'Property Title / Label'}
                  </label>
                  <input
                    type="text"
                    value={prop.label}
                    onChange={(e) => updateProperty(idx, 'label', e.target.value)}
                    placeholder={isUrdu ? `مکان نمبر ${idx + 1}` : `House / Property No. ${idx + 1}`}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'کل رقبہ و مقام کی تفصیل' : 'Total Area & Location'}
                  </label>
                  <input
                    type="text"
                    value={prop.area_desc}
                    onChange={(e) => updateProperty(idx, 'area_desc', e.target.value)}
                    placeholder={
                      isUrdu ? 'مثلاً: ایک کنال یا 6 مرلہ واقع چوک' : 'e.g. 1 Kanal or 6 Marla at Chowk'
                    }
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {isUrdu ? 'کس فریق کے حصہ میں آیا (حقدار کا نام) *' : 'Allotted To (Party Name) *'}
                  </label>
                  <input
                    type="text"
                    value={prop.allottee}
                    onChange={(e) => updateProperty(idx, 'allottee', e.target.value)}
                    placeholder={isUrdu ? 'فریق کا نام لکھیں یا نیچے سے منتخب کریں' : 'Enter name or pick a party below'}
                    className={inputCls}
                  />
                  {namedParties.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 mt-1.5">
                      {namedParties.map((np) => (
                        <button
                          key={`${prop.id}_pick_${np.idx}`}
                          type="button"
                          onClick={() => updateProperty(idx, 'allottee', np.name)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-bold border transition-colors cursor-pointer ${
                            prop.allottee.trim() === np.name
                              ? 'bg-emerald-900 text-amber-300 border-emerald-900'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                          }`}
                        >
                          {np.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Four-Sided Boundaries (Hadood Arba) */}
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'حدود اربعہ — جانب شمال' : 'Boundary — North (Shumal)'}
                  </label>
                  <input
                    type="text"
                    value={prop.north}
                    onChange={(e) => updateProperty(idx, 'north', e.target.value)}
                    placeholder={isUrdu ? 'شمال کی جانب (اختیاری)' : 'North side (optional)'}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'حدود اربعہ — جانب جنوب' : 'Boundary — South (Janoob)'}
                  </label>
                  <input
                    type="text"
                    value={prop.south}
                    onChange={(e) => updateProperty(idx, 'south', e.target.value)}
                    placeholder={isUrdu ? 'جنوب کی جانب (اختیاری)' : 'South side (optional)'}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'حدود اربعہ — جانب مشرق' : 'Boundary — East (Mashriq)'}
                  </label>
                  <input
                    type="text"
                    value={prop.east}
                    onChange={(e) => updateProperty(idx, 'east', e.target.value)}
                    placeholder={isUrdu ? 'مشرق کی جانب (اختیاری)' : 'East side (optional)'}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'حدود اربعہ — جانب مغرب' : 'Boundary — West (Maghrib)'}
                  </label>
                  <input
                    type="text"
                    value={prop.west}
                    onChange={(e) => updateProperty(idx, 'west', e.target.value)}
                    placeholder={isUrdu ? 'مغرب کی جانب (اختیاری)' : 'West side (optional)'}
                    className={inputCls}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11.5px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'موجودہ قبضہ / رجسٹری کی حیثیت' : 'Current Possession / Registry Status'}
                  </label>
                  <input
                    type="text"
                    value={prop.status_note}
                    onChange={(e) => updateProperty(idx, 'status_note', e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'مثلاً: اس وقت مذکورہ فریق کے قبضہ میں ہے / پہلے سے رجسٹری شدہ ہے'
                        : 'e.g. Already registered or in physical possession of the allottee'
                    }
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
