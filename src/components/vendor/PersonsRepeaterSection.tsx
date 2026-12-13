import React, { useState } from 'react';
import {
  ClientRecord,
  DraftPersonEntry,
  TemplatePersonFormConfig,
  User as AppUser,
} from '../../types';
import { StorageService } from '../../services/storage';
import {
  createDefaultPersonFormConfig,
  createEmptyPersonEntry,
  formatCnicDisplay,
  formatPersonsDetailsText,
} from '../../services/personFormHelpers';
import {
  Users,
  Plus,
  Trash2,
  UserCheck,
  BookUser,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';

interface PersonsRepeaterSectionProps {
  config?: TemplatePersonFormConfig;
  entries: DraftPersonEntry[];
  onChange: (nextEntries: DraftPersonEntry[]) => void;
  fieldErrors: Record<string, string>;
  savedClients: ClientRecord[];
  actingUser?: AppUser | null;
  templateLanguage: 'ur' | 'en';
  isUrdu: boolean;
}

export const PersonsRepeaterSection: React.FC<PersonsRepeaterSectionProps> = ({
  config,
  entries,
  onChange,
  fieldErrors,
  savedClients,
  actingUser,
  templateLanguage,
  isUrdu,
}) => {
  const effectiveConfig = config || createDefaultPersonFormConfig('person', false);
  const [dismissedCnicIdx, setDismissedCnicIdx] = useState<Record<number, boolean>>({});
  const [recallNoticeIdx, setRecallNoticeIdx] = useState<Record<number, string>>({});

  const maxAllowed = effectiveConfig.enabled
    ? effectiveConfig.allow_multiple_persons
      ? Math.max(1, effectiveConfig.max_persons || 10)
      : 1
    : 20;
  const minAllowed = effectiveConfig.enabled ? Math.max(1, effectiveConfig.min_persons || 1) : 0;

  const heading = isUrdu
    ? effectiveConfig.section_title_ur || 'شخص / افراد کی تفصیلات'
    : effectiveConfig.section_title || 'Person / Persons Data Form';

  const handleAddPerson = () => {
    if (entries.length >= maxAllowed) return;
    onChange([
      ...entries,
      createEmptyPersonEntry(entries.length, effectiveConfig, templateLanguage),
    ]);
  };

  const handleRemovePerson = (idx: number) => {
    if (entries.length <= minAllowed) return;
    onChange(entries.filter((_, i) => i !== idx));
  };

  const updatePersonField = (
    idx: number,
    key: keyof DraftPersonEntry,
    value: string
  ) => {
    onChange(
      entries.map((item, i) => (i === idx ? { ...item, [key]: value } : item))
    );
  };

  const applyClientToPerson = (idx: number, client: ClientRecord) => {
    onChange(
      entries.map((item, i) =>
        i === idx
          ? {
              ...item,
              full_name: client.full_name || item.full_name,
              father_name: client.father_or_representative_name || item.father_name,
              cnic: client.cnic ? formatCnicDisplay(client.cnic) : item.cnic,
              mobile: client.mobile || item.mobile,
              email: client.email || item.email,
              address: client.address || item.address,
            }
          : item
      )
    );
    setRecallNoticeIdx((prev) => ({
      ...prev,
      [idx]: isUrdu
        ? `"${client.full_name}" کا ریکارڈ لوڈ ہو گیا`
        : `Loaded "${client.full_name}"`,
    }));
  };

  // When template didn't pre-enable person_form_config and user hasn't added any person yet,
  // render a lightweight 1-click button so any template can attach person(s) data anytime.
  if (!effectiveConfig.enabled && entries.length === 0) {
    return (
      <div className="pt-4 border-t border-slate-100 dark:border-slate-700/80">
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-start gap-2.5">
            <Users className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-bold text-slate-900 dark:text-white">
                {isUrdu
                  ? 'شخص / افراد کا ڈیٹا فارم (اختیاری)'
                  : 'Person / Persons Data Form (Optional)'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? 'اس ٹیمپلیٹ کے ساتھ 1 یا متعدد افراد کا ڈیٹا (نام، ولدیت، شناختی کارڈ، پتہ) شامل کریں۔'
                  : 'Add 1 or multiple persons particulars (Name, Father/Husband, CNIC, Address) alongside this template.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddPerson}
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'شخص / افراد شامل کریں' : 'Add Person Data'}</span>
          </button>
        </div>
      </div>
    );
  }

  const formattedPreview = formatPersonsDetailsText(
    entries,
    effectiveConfig,
    templateLanguage
  );

  return (
    <section
      id="draft-section-persons-form"
      className="pt-5 border-t border-slate-200 dark:border-slate-700/80 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <Users className="w-4 h-4 text-emerald-700 dark:text-amber-400 shrink-0 mt-1" />
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif flex flex-wrap items-center gap-2">
              <span>{heading}</span>
              <span className="text-[11px] font-mono font-normal text-slate-500 dark:text-slate-400 tabular-nums">
                · {entries.length} {isUrdu ? 'شخص' : entries.length === 1 ? 'Person' : 'Persons'}
              </span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isUrdu
                ? 'ہر شخص کا ڈیٹا الگ کارڈ میں درج کریں — شناختی کارڈ یا کلائنٹ لسٹ سے خودکار پُر کرنے کی سہولت موجود ہے۔'
                : 'Enter details for each person below. Supports saved client autofill and instant CNIC recall.'}
            </p>
          </div>
        </div>

        {(effectiveConfig.allow_multiple_persons || !effectiveConfig.enabled) &&
          entries.length < maxAllowed && (
            <button
              type="button"
              onClick={handleAddPerson}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {isUrdu ? 'مزید شخص شامل کریں' : 'Add Another Person'}
              </span>
            </button>
          )}
      </div>

      {fieldErrors.__persons_general && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{fieldErrors.__persons_general}</span>
        </div>
      )}

      <div className="space-y-4">
        {entries.map((person, idx) => {
          const digits = (person.cnic || '').replace(/\D/g, '');
          const cnicMatches =
            actingUser && digits.length >= 7 && !dismissedCnicIdx[idx]
              ? StorageService.lookupPartyByCnic(person.cnic, actingUser)
              : [];

          const nameErr = fieldErrors[`__person_${idx}_full_name`];
          const fatherErr = fieldErrors[`__person_${idx}_father_name`];
          const cnicErr = fieldErrors[`__person_${idx}_cnic`];
          const mobileErr = fieldErrors[`__person_${idx}_mobile`];
          const addrErr = fieldErrors[`__person_${idx}_address`];

          return (
            <div
              key={person.id}
              className="p-4 rounded-xl bg-slate-50/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-slate-800">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                    {isUrdu
                      ? person.role_label_ur || `شخص #${idx + 1}`
                      : person.role_label || `Person #${idx + 1}`}
                  </span>
                  {recallNoticeIdx[idx] && (
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{recallNoticeIdx[idx]}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {savedClients.length > 0 && (
                    <div className="inline-flex items-center gap-1.5">
                      <BookUser className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-400 shrink-0" />
                      <select
                        value=""
                        onChange={(e) => {
                          const found = savedClients.find((c) => c.id === e.target.value);
                          if (found) applyClientToPerson(idx, found);
                        }}
                        aria-label={isUrdu ? 'کلائنٹ سے پُر کریں' : 'Autofill person from client'}
                        className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-[11px] text-slate-800 dark:text-slate-200 max-w-[180px]"
                      >
                        <option value="">
                          {isUrdu ? 'کلائنٹ سے پُر کریں...' : 'Load from Client...'}
                        </option>
                        {savedClients.map((cl) => (
                          <option key={cl.id} value={cl.id}>
                            {cl.full_name} ({cl.client_code})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {entries.length > minAllowed && (
                    <button
                      type="button"
                      onClick={() => handleRemovePerson(idx)}
                      className="px-2 py-1 rounded-lg text-[11px] font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 inline-flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'ہٹائیں' : 'Remove'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isUrdu ? 'مکمل نام (Full Name)' : 'Full Name'}
                    {effectiveConfig.enabled && <span className="text-amber-600 dark:text-amber-400 ml-1">*</span>}
                  </label>
                  <input
                    type="text"
                    value={person.full_name}
                    onChange={(e) => updatePersonField(idx, 'full_name', e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: محمد علی خان' : 'e.g. Muhammad Ali Khan'}
                    className={`w-full bg-white dark:bg-slate-950 border rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none ${
                      nameErr
                        ? 'border-rose-500'
                        : 'border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400'
                    }`}
                  />
                  {nameErr && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{nameErr}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isUrdu ? 'والد / شوہر کا نام' : 'Father / Husband Name'}
                    {effectiveConfig.enabled && <span className="text-amber-600 dark:text-amber-400 ml-1">*</span>}
                  </label>
                  <div className="flex gap-2">
                    {(effectiveConfig.include_relation_type ?? true) && (
                      <select
                        value={person.relation_type || (templateLanguage === 'ur' ? 'ولد' : 'S/o')}
                        onChange={(e) => updatePersonField(idx, 'relation_type', e.target.value)}
                        className="w-24 shrink-0 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 text-slate-900 dark:text-white"
                      >
                        <option value="ولد">ولد</option>
                        <option value="بنت">بنت</option>
                        <option value="زوجہ">زوجہ</option>
                        <option value="S/o">S/o</option>
                        <option value="D/o">D/o</option>
                        <option value="W/o">W/o</option>
                      </select>
                    )}
                    <input
                      type="text"
                      value={person.father_name}
                      onChange={(e) => updatePersonField(idx, 'father_name', e.target.value)}
                      placeholder={isUrdu ? 'والد یا شوہر کا نام' : 'Father / Husband Name'}
                      className={`flex-1 min-w-0 bg-white dark:bg-slate-950 border rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none ${
                        fatherErr
                          ? 'border-rose-500'
                          : 'border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400'
                      }`}
                    />
                  </div>
                  {fatherErr && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{fatherErr}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isUrdu ? 'قومی شناختی کارڈ نمبر (CNIC)' : 'CNIC Number'}
                    {effectiveConfig.enabled && <span className="text-amber-600 dark:text-amber-400 ml-1">*</span>}
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={person.cnic}
                    onChange={(e) => {
                      const formatted = formatCnicDisplay(e.target.value);
                      setDismissedCnicIdx((prev) => (prev[idx] ? { ...prev, [idx]: false } : prev));
                      updatePersonField(idx, 'cnic', formatted);
                    }}
                    placeholder="35202-1234567-1"
                    className={`w-full bg-white dark:bg-slate-950 border rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none ${
                      cnicErr
                        ? 'border-rose-500'
                        : 'border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400'
                    }`}
                  />
                  {cnicErr && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{cnicErr}</p>}

                  {cnicMatches.length > 0 && (
                    <div className="mt-1.5 p-2 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/60 space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-amber-900 dark:text-amber-200 inline-flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{isUrdu ? 'سابقہ ریکارڈ مل گیا:' : 'CNIC Match Found:'}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setDismissedCnicIdx((prev) => ({ ...prev, [idx]: true }))}
                          className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {cnicMatches.map((m, mIdx) => (
                        <div key={mIdx} className="flex items-center justify-between gap-2 bg-white dark:bg-slate-900 p-1.5 rounded border border-amber-200/70 dark:border-slate-800">
                          <span className="truncate text-slate-800 dark:text-slate-200 font-medium">
                            {m.full_name} {m.father_name ? `(${m.father_name})` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              onChange(
                                entries.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        full_name: m.full_name || item.full_name,
                                        father_name: m.father_name || item.father_name,
                                        cnic: formatCnicDisplay(m.cnic),
                                        mobile: m.mobile || item.mobile,
                                        address: m.address || item.address,
                                      }
                                    : item
                                )
                              );
                              setDismissedCnicIdx((prev) => ({ ...prev, [idx]: true }));
                              setRecallNoticeIdx((prev) => ({
                                ...prev,
                                [idx]: isUrdu ? `"${m.full_name}" پُر ہو گیا` : `Filled "${m.full_name}"`,
                              }));
                            }}
                            className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 text-white dark:text-slate-950 font-bold text-[10px] shrink-0"
                          >
                            {isUrdu ? 'پُر کریں' : 'Auto-Fill'}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {(effectiveConfig.include_mobile ?? true) && (
                  <div>
                    <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {isUrdu ? 'موبائل نمبر' : 'Mobile Number'}
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={person.mobile || ''}
                      onChange={(e) => updatePersonField(idx, 'mobile', e.target.value)}
                      placeholder="0300-1234567"
                      className={`w-full bg-white dark:bg-slate-950 border rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none ${
                        mobileErr
                          ? 'border-rose-500'
                          : 'border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400'
                      }`}
                    />
                    {mobileErr && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{mobileErr}</p>}
                  </div>
                )}

                {effectiveConfig.include_caste && (
                  <div>
                    <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {isUrdu ? 'قوم / ذات (Caste)' : 'Caste / Tribe'}
                    </label>
                    <input
                      type="text"
                      value={person.caste || ''}
                      onChange={(e) => updatePersonField(idx, 'caste', e.target.value)}
                      placeholder={isUrdu ? 'مثلاً: آرائیں / راجپوت' : 'e.g. Arain / Rajput'}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-amber-400"
                    />
                  </div>
                )}

                {effectiveConfig.include_age && (
                  <div>
                    <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {isUrdu ? 'عمر (Age)' : 'Age'}
                    </label>
                    <input
                      type="text"
                      value={person.age || ''}
                      onChange={(e) => updatePersonField(idx, 'age', e.target.value)}
                      placeholder={isUrdu ? 'مثلاً: 35 سال' : 'e.g. 35 Years'}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-amber-400"
                    />
                  </div>
                )}

                {effectiveConfig.include_email && (
                  <div>
                    <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {isUrdu ? 'ای میل' : 'Email'}
                    </label>
                    <input
                      type="email"
                      dir="ltr"
                      value={person.email || ''}
                      onChange={(e) => updatePersonField(idx, 'email', e.target.value)}
                      placeholder="name@example.com"
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-amber-400"
                    />
                  </div>
                )}

                <div className="md:col-span-2">
                  <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                    {isUrdu ? 'مکمل رہائشی پتہ' : 'Residential Address'}
                    {effectiveConfig.enabled && <span className="text-amber-600 dark:text-amber-400 ml-1">*</span>}
                  </label>
                  <input
                    type="text"
                    value={person.address}
                    onChange={(e) => updatePersonField(idx, 'address', e.target.value)}
                    placeholder={isUrdu ? 'مکان نمبر، گلی، محلہ، شہر' : 'House, Street, Mohallah, City'}
                    className={`w-full bg-white dark:bg-slate-950 border rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none ${
                      addrErr
                        ? 'border-rose-500'
                        : 'border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400'
                    }`}
                  />
                  {addrErr && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{addrErr}</p>}
                </div>

                {effectiveConfig.include_notes && (
                  <div className="md:col-span-2">
                    <label className="block font-semibold text-slate-800 dark:text-slate-200 mb-1">
                      {isUrdu ? 'اضافی تفصیل / کردار نوٹ' : 'Additional Role / Notes'}
                    </label>
                    <input
                      type="text"
                      value={person.notes || ''}
                      onChange={(e) => updatePersonField(idx, 'notes', e.target.value)}
                      placeholder={isUrdu ? 'مثلاً: فریق اول / حصہ دار 50%' : 'e.g. 50% Share Holder / Authorized Signatory'}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-amber-400"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {formattedPreview && (
        <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-1">
          <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
            {isUrdu
              ? 'مسودے میں شامل ہونے والی عبارت (Live Preview):'
              : 'Formatted Person(s) Block in Deed:'}
          </div>
          <pre
            dir={templateLanguage === 'ur' ? 'rtl' : 'ltr'}
            className={`whitespace-pre-wrap text-xs text-slate-800 dark:text-slate-200 leading-relaxed ${
              templateLanguage === 'ur' ? 'font-urdu' : 'font-serif'
            }`}
          >
            {formattedPreview}
          </pre>
        </div>
      )}
    </section>
  );
};
