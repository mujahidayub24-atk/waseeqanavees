import React, { useState, useMemo } from 'react';
import { DynamicVariable, FormField } from '../../types';
import { StorageService, todayIsoDate } from '../../services/storage';
import {
  Braces,
  Search,
  Plus,
  Trash2,
  Wand2,
  Sparkles,
  Calendar,
  CheckCircle2,
  RotateCcw,
  ArrowDownToLine,
  X,
  Tag,
} from 'lucide-react';

interface DynamicVariableManagerProps {
  lang: 'ur' | 'en';
  variables: DynamicVariable[];
  onVariablesChange: (nextVars: DynamicVariable[]) => void;
  templateFields: FormField[];
  formValues: Record<string, any>;
  draftTextsToScan: string[];
  onInsertVariableToken: (textToInsert: string, tokenLabel: string) => void;
  onSyncFromForm: () => number;
  onAutoFillFormAndDraft: (vars: DynamicVariable[]) => {
    fieldsUpdated: number;
    textReplacements: number;
  };
  onClose?: () => void;
  className?: string;
}

export const DynamicVariableManager: React.FC<DynamicVariableManagerProps> = ({
  lang,
  variables,
  onVariablesChange,
  templateFields,
  formValues,
  draftTextsToScan,
  onInsertVariableToken,
  onSyncFromForm,
  onAutoFillFormAndDraft,
  onClose,
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newToken, setNewToken] = useState('');
  const [newLabelUr, setNewLabelUr] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newFieldType, setNewFieldType] = useState<DynamicVariable['field_type']>('text');
  const [addError, setAddError] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => {
      setFeedbackMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  // Detect any [Bracket] placeholders used across template text, clauses, or long text fields
  const detectedTokensInDraft = useMemo(() => {
    const combined = draftTextsToScan.filter(Boolean).join('\n');
    return StorageService.extractBracketPlaceholders(combined);
  }, [draftTextsToScan]);

  const definedTokenSet = useMemo(() => {
    return new Set(variables.map((v) => v.token.toLowerCase()));
  }, [variables]);

  const undefinedDetectedTokens = useMemo(() => {
    return detectedTokensInDraft.filter((tok) => !definedTokenSet.has(tok.toLowerCase()));
  }, [detectedTokensInDraft, definedTokenSet]);

  const detectedTokenSet = useMemo(() => {
    return new Set(detectedTokensInDraft.map((t) => t.toLowerCase()));
  }, [detectedTokensInDraft]);

  // Check if a variable matches any field in the current form
  const matchesFormField = (v: DynamicVariable): boolean => {
    const inner = v.token.slice(1, -1).toLowerCase();
    const snake = inner.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    return templateFields.some((f) => {
      const k = f.placeholder_key.toLowerCase();
      const l = f.label.toLowerCase();
      return (
        k === snake ||
        k.includes(snake) ||
        snake.includes(k) ||
        l.includes(inner) ||
        inner.includes(l)
      );
    });
  };

  const filteredVariables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return variables;
    return variables.filter(
      (v) =>
        v.token.toLowerCase().includes(q) ||
        v.label.toLowerCase().includes(q) ||
        v.label_ur.toLowerCase().includes(q) ||
        v.value.toLowerCase().includes(q)
    );
  }, [variables, searchQuery]);

  const filledCount = variables.filter((v) => (v.value ?? '').trim().length > 0).length;

  const handleValueUpdate = (id: string, value: string) => {
    const now = new Date().toISOString();
    const next = variables.map((v) => (v.id === id ? { ...v, value, updated_at: now } : v));
    StorageService.saveDynamicVariables(next);
    onVariablesChange(next);
  };

  const handleCreateCustomVariable = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const normalized = StorageService.normalizeVariableToken(newToken);
    if (!normalized) {
      setAddError(
        isUrdu ? 'براہ کرم درست پلیس ہولڈر نام درج کریں۔' : 'Please enter a valid placeholder name.'
      );
      return;
    }

    const res = StorageService.upsertDynamicVariable({
      token: normalized,
      label: normalized.slice(1, -1),
      label_ur: newLabelUr.trim() || normalized.slice(1, -1),
      value: newValue,
      field_type: newFieldType,
    });

    if (!res.success) {
      setAddError(isUrdu ? 'متغیر محفوظ نہیں ہو سکا۔' : 'Unable to save placeholder.');
      return;
    }

    onVariablesChange(res.variables);
    setNewToken('');
    setNewLabelUr('');
    setNewValue('');
    setNewFieldType('text');
    setIsAdding(false);
    showToast(
      isUrdu ? `پلیس ہولڈر ${normalized} شامل کر دیا گیا۔` : `Added placeholder ${normalized}.`
    );
  };

  const handleQuickDefineDetected = (token: string) => {
    const res = StorageService.upsertDynamicVariable({
      token,
      label: token.slice(1, -1),
      label_ur: token.slice(1, -1),
      value: token.toLowerCase().includes('date') ? todayIsoDate() : '',
      field_type: token.toLowerCase().includes('date') ? 'date' : 'text',
    });
    if (res.success) {
      onVariablesChange(res.variables);
      showToast(isUrdu ? `${token} شامل کر دیا گیا۔` : `Defined ${token} cleanly.`);
    }
  };

  const handleDeleteCustom = (id: string) => {
    const next = StorageService.deleteDynamicVariable(id);
    onVariablesChange(next);
  };

  const handleResetDefaults = () => {
    const defaults = StorageService.resetDynamicVariables();
    onVariablesChange(defaults);
    showToast(isUrdu ? 'ڈیفالٹ متغیرات بحال کر دیے گئے۔' : 'Default variables restored.');
  };

  const handleRunAutoFill = () => {
    const res = onAutoFillFormAndDraft(variables);
    if (res.fieldsUpdated === 0 && res.textReplacements === 0) {
      showToast(
        isUrdu
          ? 'کوئی خالی فیلڈ یا مماثل پلیس ہولڈر نہیں ملا — پہلے متغیر کی قدر درج کریں۔'
          : 'No matching placeholders or empty values to fill. Enter variable values first.'
      );
    } else {
      showToast(
        isUrdu
          ? `${res.fieldsUpdated} فارم فیلڈز اور ${res.textReplacements} مسودہ پلیس ہولڈرز پُر کر دیے گئے۔`
          : `Auto-filled ${res.fieldsUpdated} form field(s) & ${res.textReplacements} draft placeholder(s).`
      );
    }
  };

  const handleSyncClick = () => {
    const synced = onSyncFromForm();
    showToast(
      synced > 0
        ? isUrdu
          ? `فارم سے ${synced} متغیرات کی قدریں حاصل کر لی گئیں۔`
          : `Imported ${synced} value(s) from the active form.`
        : isUrdu
        ? 'فارم میں مطابقت رکھنے والی کوئی نئی قدر موجود نہیں۔'
        : 'No new matching form values found to sync.'
    );
  };

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 ${
        isUrdu ? 'font-urdu' : 'font-sans'
      } ${className}`}
    >
      {/* Header */}
      <div className="p-4 bg-slate-50 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
            <Braces className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif truncate">
              {isUrdu ? 'متغیر مینیجر (Dynamic Variables)' : 'Dynamic Variable Manager'}
            </h3>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              {filledCount}/{variables.length} {isUrdu ? 'پُر شدہ' : 'filled'}
              {detectedTokensInDraft.length > 0 && (
                <>
                  {' '}
                  · <span className="text-emerald-700 dark:text-emerald-400">{detectedTokensInDraft.length} in draft</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="p-1.5 rounded-lg bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-300 border border-slate-200 dark:border-slate-700 transition-colors"
            title={isUrdu ? 'ڈیفالٹ بحال کریں' : 'Reset Default Variables'}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700 transition-colors"
              aria-label={isUrdu ? 'بند کریں' : 'Close Variable Manager'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div className="mx-3 mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-[11px] flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="flex-1">{feedbackMsg}</span>
        </div>
      )}

      {/* Search & + Add Variable Controls */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800 space-y-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? 'متغیر یا [پلیس ہولڈر] تلاش کریں...' : 'Filter placeholders (e.g. Client, Date)...'}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 dark:focus:border-amber-400 rounded-lg ps-8 pe-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setIsAdding((prev) => !prev);
              setAddError(null);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'نیا متغیر' : 'Add'}</span>
          </button>
        </div>

        {/* Inline Add Placeholder Form */}
        {isAdding && (
          <form
            onSubmit={handleCreateCustomVariable}
            className="p-3 rounded-xl bg-amber-50/50 dark:bg-slate-950 border border-amber-200 dark:border-amber-500/40 space-y-2.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-800 dark:text-amber-300">
                {isUrdu ? 'نیا پلیس ہولڈر تعریف کریں' : 'Define New Placeholder'}
              </span>
              {newToken.trim() && (
                <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  {StorageService.normalizeVariableToken(newToken)}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                required
                value={newToken}
                onChange={(e) => setNewToken(e.target.value)}
                placeholder={isUrdu ? 'نام مثلاً Plot Number' : 'Token e.g. Plot Number'}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-emerald-500 dark:focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white font-mono focus:outline-none"
              />
              <input
                type="text"
                dir="rtl"
                value={newLabelUr}
                onChange={(e) => setNewLabelUr(e.target.value)}
                placeholder={isUrdu ? 'اردو لیبل (اختیاری)' : 'Urdu Label (optional)'}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-emerald-500 dark:focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <select
                value={newFieldType}
                onChange={(e) => setNewFieldType(e.target.value as DynamicVariable['field_type'])}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="text">Text</option>
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="cnic">CNIC</option>
                <option value="mobile">Mobile</option>
              </select>
              <input
                type={newFieldType === 'date' ? 'date' : 'text'}
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder={isUrdu ? 'ابتدائی قدر (اختیاری)' : 'Initial value (optional)'}
                className="col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-emerald-500 dark:focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none"
              />
            </div>

            {addError && <div className="text-[11px] text-rose-600 dark:text-rose-400">{addError}</div>}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px]"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-[11px]"
              >
                {isUrdu ? 'محفوظ کریں' : 'Save Placeholder'}
              </button>
            </div>
          </form>
        )}

        {/* Unregistered Placeholders Detected in Current Draft */}
        {undefinedDetectedTokens.length > 0 && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 space-y-1.5">
            <div className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isUrdu
                  ? 'مسودے میں نئے پلیس ہولڈر ملے:'
                  : 'Detected unregistered tokens in draft:'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {undefinedDetectedTokens.map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => handleQuickDefineDetected(tok)}
                  className="px-2 py-0.5 rounded bg-white hover:bg-amber-600 hover:text-white dark:bg-slate-950 dark:hover:bg-amber-400 dark:hover:text-slate-950 border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 text-[11px] font-mono inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>{tok}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Variables & Active Template Fields List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[430px]">
        {templateFields.length > 0 && (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {isUrdu ? 'منتخب ٹیمپلیٹ کے ڈائنامک فیلڈز' : 'Active Template Fields'}
              </span>
              <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                {
                  templateFields.filter((f) => {
                    const v = formValues[f.placeholder_key];
                    return typeof v === 'boolean' ? v : String(v ?? '').trim().length > 0;
                  }).length
                }
                /{templateFields.length}
              </span>
            </div>
            <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1.5">
              {templateFields.map((f) => {
                const rawVal = formValues[f.placeholder_key];
                const isFilled =
                  typeof rawVal === 'boolean' ? rawVal : String(rawVal ?? '').trim().length > 0;
                return (
                  <span
                    key={f.id}
                    title={`${isUrdu ? f.label_ur : f.label} (${f.placeholder_key})`}
                    className={`px-2 py-0.5 rounded-md border text-[10px] font-mono ${
                      isFilled
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {`{{${f.placeholder_key}}}`}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {filteredVariables.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500">
            {isUrdu ? 'کوئی متغیر نہیں ملا۔' : 'No placeholders match your filter.'}
          </div>
        ) : (
          filteredVariables.map((v) => {
            const inDraft = detectedTokenSet.has(v.token.toLowerCase());
            const linkedToField = matchesFormField(v);
            const hasValue = (v.value ?? '').trim().length > 0;

            return (
              <div
                key={v.id}
                className={`p-3 rounded-xl border transition-colors space-y-2 ${
                  hasValue
                    ? 'bg-emerald-50/40 dark:bg-slate-950/90 border-emerald-200 dark:border-emerald-500/35'
                    : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="font-mono text-xs font-bold text-amber-700 dark:text-amber-300">
                        {v.token}
                      </span>
                      {inDraft && (
                        <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold">
                          · in draft
                        </span>
                      )}
                      {linkedToField && (
                        <span className="text-[10px] font-mono text-sky-700 dark:text-sky-400">
                          · form-linked
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {isUrdu ? `${v.label_ur} (${v.label})` : `${v.label} · ${v.label_ur}`}
                    </div>
                  </div>

                  {!v.is_system && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(v.id)}
                      className="text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 p-1 rounded transition-colors shrink-0"
                      title={isUrdu ? 'حذف کریں' : 'Delete placeholder'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Inline Value Input */}
                <div className="flex items-center gap-1.5">
                  <input
                    type={v.field_type === 'date' ? 'date' : 'text'}
                    dir={v.field_type === 'cnic' || v.field_type === 'mobile' || v.field_type === 'date' ? 'ltr' : undefined}
                    value={v.value}
                    onChange={(e) => handleValueUpdate(v.id, e.target.value)}
                    placeholder={
                      isUrdu
                        ? `${v.label_ur} کی قدر درج کریں...`
                        : `Value for ${v.token}...`
                    }
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 dark:focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none"
                  />
                  {v.field_type === 'date' && (
                    <button
                      type="button"
                      onClick={() => handleValueUpdate(v.id, todayIsoDate())}
                      className="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-mono inline-flex items-center gap-1 shrink-0"
                      title={isUrdu ? 'آج کی تاریخ' : 'Set Today'}
                    >
                      <Calendar className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      <span>{isUrdu ? 'آج' : 'Today'}</span>
                    </button>
                  )}
                </div>

                {/* Quick Insert Tag / Resolved Value Actions */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onInsertVariableToken(v.token, v.token)}
                    className="px-2 py-1 rounded-md bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-transparent text-amber-700 dark:text-amber-300 text-[11px] font-mono inline-flex items-center gap-1 transition-colors"
                  >
                    <Tag className="w-3 h-3" />
                    <span>{isUrdu ? `شامل ${v.token}` : `Insert ${v.token}`}</span>
                  </button>

                  {hasValue && (
                    <button
                      type="button"
                      onClick={() => onInsertVariableToken(v.value, v.token)}
                      className="px-2 py-1 rounded-md bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-600/20 dark:hover:bg-emerald-600/35 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <ArrowDownToLine className="w-3 h-3" />
                      <span>{isUrdu ? 'قدر شامل کریں' : 'Insert Value'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Action Footer */}
      <div className="p-3 bg-slate-50 dark:bg-slate-950/90 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={handleSyncClick}
          className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          title={isUrdu ? 'فارم سے قدریں متغیرات میں لائیں' : 'Pull values from current form fields'}
        >
          <ArrowDownToLine className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
          <span>{isUrdu ? 'فارم سے سنک' : 'Sync Form'}</span>
        </button>

        <button
          type="button"
          onClick={handleRunAutoFill}
          className="flex-1 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors whitespace-nowrap"
        >
          <Wand2 className="w-3.5 h-3.5" />
          <span>{isUrdu ? 'خودکار پُر کریں (Auto-Fill)' : 'Auto-Fill Form & Draft'}</span>
        </button>
      </div>
    </div>
  );
};
