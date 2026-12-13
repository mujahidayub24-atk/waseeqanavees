import React, { useMemo, useState } from 'react';
import type { FormField } from '../types';
import {
  buildHighlightedBodySegments,
  ExtractedPlaceholderItem,
  extractTemplatePlaceholders,
  resolvePlaceholderValue,
} from '../utils/templatePlaceholders';
import {
  Braces,
  Calendar,
  CheckCircle2,
  Eye,
  RotateCcw,
  Search,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';

interface PlaceholdersSidePanelProps {
  lang: 'ur' | 'en';
  templateText: string;
  extraScanTexts?: string[];
  fields?: FormField[];
  values: Record<string, string | undefined | null>;
  onChangeValue: (item: ExtractedPlaceholderItem, nextValue: string) => void;
  onClearAll?: () => void;
  onAutoFillDates?: (dateItems: ExtractedPlaceholderItem[], todayIso: string) => void;
  onCommitToBody?: () => void;
  showLiveBodyPreview?: boolean;
  documentLanguage?: 'ur' | 'en';
  onClose?: () => void;
  theme?: 'dark' | 'auto';
  className?: string;
}

export const PlaceholdersSidePanel: React.FC<PlaceholdersSidePanelProps> = ({
  lang,
  templateText,
  extraScanTexts = [],
  fields = [],
  values,
  onChangeValue,
  onClearAll,
  onAutoFillDates,
  onCommitToBody,
  showLiveBodyPreview = false,
  documentLanguage,
  onClose,
  theme = 'auto',
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const [searchQuery, setSearchQuery] = useState('');
  const [previewExpanded, setPreviewExpanded] = useState(true);

  const placeholders = useMemo(
    () => extractTemplatePlaceholders(templateText, fields, extraScanTexts),
    [templateText, fields, extraScanTexts]
  );

  const resolvedMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of placeholders) {
      map.set(item.token, resolvePlaceholderValue(item, values, fields));
    }
    return map;
  }, [placeholders, values, fields]);

  const filledCount = useMemo(
    () =>
      placeholders.filter((p) => (resolvedMap.get(p.token) || '').trim().length > 0).length,
    [placeholders, resolvedMap]
  );

  const datePlaceholders = useMemo(
    () => placeholders.filter((p) => p.inputType === 'date'),
    [placeholders]
  );

  const filteredPlaceholders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return placeholders;
    return placeholders.filter(
      (p) =>
        p.token.toLowerCase().includes(q) ||
        p.key.toLowerCase().includes(q) ||
        p.label.toLowerCase().includes(q) ||
        p.labelUr.toLowerCase().includes(q)
    );
  }, [placeholders, searchQuery]);

  const previewSegments = useMemo(() => {
    if (!showLiveBodyPreview) return [];
    const combinedPreviewSource = [templateText, ...extraScanTexts.filter(Boolean)].join('\n\n');
    return buildHighlightedBodySegments(combinedPreviewSource, values, fields);
  }, [showLiveBodyPreview, templateText, extraScanTexts, values, fields]);

  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const docIsUrdu = (documentLanguage || lang) === 'ur';

  const isDark = theme === 'dark';
  const containerClass = isDark
    ? 'rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 flex flex-col overflow-hidden'
    : 'rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/90 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden';

  const headerClass = isDark
    ? 'p-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2 shrink-0'
    : 'p-4 bg-slate-50 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0';

  const inputClass = isDark
    ? 'w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors'
    : 'w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-colors';

  return (
    <div
      className={`${containerClass} ${isUrdu ? 'font-urdu' : 'font-sans'} ${className}`}
      aria-label={isUrdu ? 'ٹیمپلیٹ پلیس ہولڈرز پینل' : 'Template Placeholders Panel'}
    >
      {/* Panel Header */}
      <div className={headerClass}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
              isDark
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                : 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/40 text-amber-700 dark:text-amber-400'
            }`}
          >
            <Braces className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3
              className={`text-sm font-bold font-serif truncate ${
                isDark ? 'text-white' : 'text-slate-900 dark:text-white'
              }`}
            >
              {isUrdu ? 'ڈائنامک پلیس ہولڈرز' : 'Template Placeholders'}
            </h3>
            <div
              className={`text-[11px] font-mono tabular-nums ${
                isDark ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {placeholders.length === 0
                ? isUrdu
                  ? 'کوئی پلیس ہولڈر نہیں ملا'
                  : '0 placeholders found'
                : `${filledCount}/${placeholders.length} ${isUrdu ? 'پُر شدہ' : 'filled'}`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {datePlaceholders.length > 0 && onAutoFillDates && (
            <button
              type="button"
              onClick={() => onAutoFillDates(datePlaceholders, todayIso)}
              className={`px-2 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-amber-300'
                  : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-amber-300'
              }`}
              title={isUrdu ? 'تاریخ کے تمام خانوں میں آج کی تاریخ بھریں' : 'Fill date placeholders with today'}
            >
              <Calendar className="w-3 h-3" />
              <span>{isUrdu ? 'آج' : 'Today'}</span>
            </button>
          )}
          {filledCount > 0 && onClearAll && (
            <button
              type="button"
              onClick={onClearAll}
              className={`p-1.5 rounded-lg border transition-colors ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-rose-300'
                  : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-300'
              }`}
              title={isUrdu ? 'تمام قدریں صاف کریں' : 'Clear all placeholder values'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className={`p-1.5 rounded-lg border transition-colors ${
                isDark
                  ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300 hover:text-white'
                  : 'bg-white hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
              aria-label={isUrdu ? 'بند کریں' : 'Close Placeholders Panel'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar when >= 4 placeholders */}
      {placeholders.length >= 4 && (
        <div
          className={`px-3 py-2.5 border-b shrink-0 ${
            isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-100 dark:border-slate-800'
          }`}
        >
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'پلیس ہولڈر تلاش کریں (مثلاً DATE, VENDOR)...'
                  : 'Filter placeholders (e.g. DATE, VENDOR_NAME)...'
              }
              className={`${inputClass} ps-8`}
            />
          </div>
        </div>
      )}

      {/* Placeholder Inputs List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[420px]">
        {placeholders.length === 0 ? (
          <div
            className={`p-5 rounded-xl border border-dashed text-center space-y-2 text-xs ${
              isDark
                ? 'border-slate-800 bg-slate-900/50 text-slate-400'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Braces className="w-6 h-6 mx-auto opacity-60 text-amber-500" />
            <p className="font-semibold">
              {isUrdu
                ? 'منتخب ٹیمپلیٹ یا متن میں ابھی کوئی ڈائنامک پلیس ہولڈر موجود نہیں۔'
                : 'No dynamic placeholders found in the current template text yet.'}
            </p>
            <p className="text-[11px] opacity-85 leading-relaxed">
              {isUrdu
                ? 'دستاویز کے متن میں [DATE]، [VENDOR_NAME] یا {{first_party_name}} جیسے ٹوکن شامل کریں تاکہ یہاں فوری ان پٹ خانے بن جائیں۔'
                : 'Add tokens like [DATE], [VENDOR_NAME], or {{first_party_name}} in the template body to generate live inputs here.'}
            </p>
          </div>
        ) : filteredPlaceholders.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500">
            {isUrdu ? 'کوئی مماثل پلیس ہولڈر نہیں ملا۔' : 'No placeholders match your filter.'}
          </div>
        ) : (
          filteredPlaceholders.map((item) => {
            const currentVal = resolvedMap.get(item.token) || '';
            const isFilled = currentVal.trim().length > 0;
            return (
              <div
                key={item.token}
                className={`p-3 rounded-xl border transition-colors space-y-1.5 ${
                  isFilled
                    ? isDark
                      ? 'bg-emerald-950/25 border-emerald-700/60'
                      : 'bg-emerald-50/50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-700/60'
                    : isDark
                    ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                    <span
                      dir="ltr"
                      className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded border ${
                        isDark
                          ? 'bg-slate-950 border-slate-700 text-amber-300'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {item.token}
                    </span>
                    {item.occurrences > 1 && (
                      <span
                        className={`text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded ${
                          isDark
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                        title={
                          isUrdu
                            ? `متن میں ${item.occurrences} مرتبہ موجود`
                            : `Appears ${item.occurrences} times in document body`
                        }
                      >
                        ×{item.occurrences}
                      </span>
                    )}
                  </div>

                  {isFilled ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{isUrdu ? 'پُر' : 'Filled'}</span>
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] font-mono shrink-0 ${
                        isDark ? 'text-slate-500' : 'text-slate-400'
                      }`}
                    >
                      {isUrdu ? 'خالی' : 'Empty'}
                    </span>
                  )}
                </div>

                <label
                  htmlFor={`ph-input-${item.token}`}
                  className={`block text-[11px] font-semibold truncate ${
                    isDark ? 'text-slate-300' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {isUrdu ? item.labelUr : item.label}
                </label>

                <div className="flex items-center gap-1.5">
                  {item.inputType === 'textarea' ? (
                    <textarea
                      id={`ph-input-${item.token}`}
                      rows={2}
                      value={currentVal}
                      onChange={(e) => onChangeValue(item, e.target.value)}
                      placeholder={
                        isUrdu ? `${item.labelUr} درج کریں...` : `Enter ${item.label}...`
                      }
                      className={`${inputClass} flex-1 resize-y`}
                    />
                  ) : (
                    <input
                      id={`ph-input-${item.token}`}
                      type={item.inputType === 'date' ? 'date' : 'text'}
                      dir={
                        item.inputType === 'date' || item.inputType === 'tel' ? 'ltr' : undefined
                      }
                      value={currentVal}
                      onChange={(e) => onChangeValue(item, e.target.value)}
                      placeholder={
                        isUrdu ? `${item.labelUr} درج کریں...` : `Enter ${item.label}...`
                      }
                      className={`${inputClass} flex-1`}
                    />
                  )}

                  {item.inputType === 'date' && (
                    <button
                      type="button"
                      onClick={() => onChangeValue(item, todayIso)}
                      className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-semibold shrink-0 border transition-colors ${
                        isDark
                          ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-amber-300'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-amber-300'
                      }`}
                      title={isUrdu ? 'آج کی تاریخ' : 'Set today'}
                    >
                      {isUrdu ? 'آج' : 'Today'}
                    </button>
                  )}

                  {isFilled && (
                    <button
                      type="button"
                      onClick={() => onChangeValue(item, '')}
                      className={`p-1.5 rounded-lg border shrink-0 transition-colors ${
                        isDark
                          ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-400 hover:text-rose-300'
                          : 'bg-white hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/60 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600'
                      }`}
                      aria-label={`Clear ${item.token}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Real-time Document Body Preview (when enabled inside side-panel) */}
      {showLiveBodyPreview && placeholders.length > 0 && (
        <div
          className={`border-t shrink-0 ${
            isDark
              ? 'border-slate-800 bg-slate-900/70'
              : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/80'
          }`}
        >
          <button
            type="button"
            onClick={() => setPreviewExpanded((v) => !v)}
            className={`w-full px-3.5 py-2 flex items-center justify-between gap-2 text-[11px] font-bold transition-colors ${
              isDark
                ? 'text-emerald-300 hover:bg-slate-900'
                : 'text-emerald-800 dark:text-emerald-300 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>
                {isUrdu
                  ? 'لائیو دستاویز کا متن (فوری تبدیلی)'
                  : 'Real-Time Document Body Preview'}
              </span>
            </span>
            <span className="text-[10px] font-mono opacity-80">
              {previewExpanded ? (isUrdu ? 'چھپائیں' : 'Hide') : isUrdu ? 'دکھائیں' : 'Show'}
            </span>
          </button>

          {previewExpanded && (
            <div
              dir={docIsUrdu ? 'rtl' : 'ltr'}
              className={`mx-3 mb-3 p-3 rounded-xl max-h-48 overflow-y-auto whitespace-pre-wrap text-[11.5px] leading-relaxed border ${
                isDark
                  ? 'bg-white text-slate-900 border-slate-700'
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              } ${docIsUrdu ? 'font-urdu' : 'font-serif'}`}
            >
              {previewSegments.map((seg, idx) =>
                seg.kind === 'filled' ? (
                  <span
                    key={idx}
                    className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-900 dark:text-emerald-200 px-1 rounded font-semibold"
                    title={seg.token}
                  >
                    {seg.text}
                  </span>
                ) : seg.kind === 'unfilled' ? (
                  <span
                    key={idx}
                    dir="ltr"
                    className="inline-block font-mono text-[10px] px-1 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-500/40 mx-0.5"
                  >
                    {seg.text}
                  </span>
                ) : (
                  <React.Fragment key={idx}>{seg.text}</React.Fragment>
                )
              )}
            </div>
          )}
        </div>
      )}

      {/* Optional Commit Action Footer (used in Admin Template/Drafting Studio) */}
      {onCommitToBody && placeholders.length > 0 && (
        <div
          className={`p-3 border-t flex items-center justify-between gap-2 shrink-0 ${
            isDark
              ? 'bg-slate-900 border-slate-800'
              : 'bg-slate-50 dark:bg-slate-950/90 border-slate-200 dark:border-slate-800'
          }`}
        >
          <span
            className={`text-[10.5px] flex items-center gap-1 ${
              isDark ? 'text-slate-400' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
            <span>
              {isUrdu ? 'متن خودکار لائیو اپڈیٹ ہو رہا ہے' : 'Document body updates in real time'}
            </span>
          </span>
          <button
            type="button"
            disabled={filledCount === 0}
            onClick={onCommitToBody}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title={
              isUrdu
                ? 'درج شدہ قدریں مستقل طور پر باڈی ٹیکسٹ ایڈیٹر میں محفوظ کریں'
                : 'Replace tokens inside the raw body editor with filled values'
            }
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ایڈیٹر میں ضم کریں' : 'Apply to Body Text'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
