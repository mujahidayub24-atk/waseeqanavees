import React, { useMemo, useState } from 'react';
import {
  DraftVersionSnapshot,
  DraftVersionTrigger,
  LegalFormTemplate,
} from '../../types';
import { StorageService } from '../../services/storage';
import {
  History,
  Save,
  RotateCcw,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  Search,
  CheckCircle2,
  Clock,
  FileText,
  GitCompare,
} from 'lucide-react';

interface DraftVersionHistoryPanelProps {
  lang: 'ur' | 'en';
  template: LegalFormTemplate;
  versions: DraftVersionSnapshot[];
  currentFormValues: Record<string, any>;
  currentPreviewText: string;
  onSaveSnapshot: (label: string) => { saved: boolean; version?: DraftVersionSnapshot };
  onRevertVersion: (version: DraftVersionSnapshot) => { backupSaved: boolean };
  onDeleteVersion: (versionId: string) => void;
  onClearHistory: () => void;
  onClose?: () => void;
  className?: string;
}

const TRIGGER_LABELS: Record<DraftVersionTrigger, { en: string; ur: string }> = {
  initial: { en: 'Baseline', ur: 'ابتدائی مسودہ' },
  auto: { en: 'Auto-saved', ur: 'خودکار محفوظ' },
  manual: { en: 'Checkpoint', ur: 'محفوظ کردہ ورژن' },
  clause_insert: { en: 'Clause Added', ur: 'شق شامل' },
  autofill: { en: 'Auto-filled', ur: 'خودکار پُر' },
  text_edit: { en: 'Text Edited', ur: 'متن ترمیم' },
  before_revert: { en: 'Pre-revert Backup', ur: 'واپسی سے قبل بیک اپ' },
};

export const DraftVersionHistoryPanel: React.FC<DraftVersionHistoryPanelProps> = ({
  lang,
  template,
  versions,
  currentFormValues,
  currentPreviewText,
  onSaveSnapshot,
  onRevertVersion,
  onDeleteVersion,
  onClearHistory,
  onClose,
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const [checkpointLabel, setCheckpointLabel] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'milestones' | 'auto'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3200);
  };

  const hasUnsavedDiffFromLatest = useMemo(() => {
    const latest = versions[0];
    if (!latest) return true;
    const latestSig = StorageService.computeDraftSnapshotSignature(
      latest.formValues,
      latest.renderedPreviewText
    );
    const currentSig = StorageService.computeDraftSnapshotSignature(
      currentFormValues,
      currentPreviewText
    );
    return latestSig !== currentSig;
  }, [versions, currentFormValues, currentPreviewText]);

  const filteredVersions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return versions.filter((v) => {
      if (filterMode === 'milestones' && v.trigger === 'auto') return false;
      if (filterMode === 'auto' && v.trigger !== 'auto') return false;
      if (!q) return true;
      return (
        v.label.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        `v${v.versionNumber}`.includes(q) ||
        v.changedFields.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [versions, filterMode, searchQuery]);

  const handleCreateCheckpoint = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onSaveSnapshot(checkpointLabel);
    setCheckpointLabel('');
    if (res.saved && res.version) {
      showToast(
        isUrdu
          ? `ورژن v${res.version.versionNumber} کامیابی سے محفوظ ہو گیا۔`
          : `Saved checkpoint v${res.version.versionNumber}.`
      );
    } else {
      showToast(
        isUrdu
          ? 'آخری محفوظ ورژن کے بعد کوئی نئی تبدیلی نہیں کی گئی۔'
          : 'No changes detected since the last saved version.'
      );
    }
  };

  const handleRevert = (ver: DraftVersionSnapshot) => {
    const res = onRevertVersion(ver);
    showToast(
      isUrdu
        ? res.backupSaved
          ? `معاہدہ ورژن v${ver.versionNumber} پر واپس آ گیا (موجودہ حالت کا خودکار بیک اپ محفوظ کر لیا گیا)۔`
          : `معاہدہ ورژن v${ver.versionNumber} پر واپس بحال ہو گیا۔`
        : res.backupSaved
        ? `Reverted contract to v${ver.versionNumber} (auto-backup saved).`
        : `Reverted contract to v${ver.versionNumber}.`
    );
  };

  const formatTimestamp = (iso: string) => {
    try {
      const dt = new Date(iso);
      return dt.toLocaleString('en-GB', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const getFieldLabel = (key: string) => {
    if (key === '__additional_clauses') {
      return isUrdu ? 'اضافی قانونی شقیں' : 'Additional Clauses';
    }
    if (key === '__body_text') {
      return isUrdu ? 'معاہدے کا متن' : 'Contract Text';
    }
    const found = template.fields.find((f) => f.placeholder_key === key);
    if (!found) return key;
    return isUrdu ? found.label_ur : found.label;
  };

  const computeFieldDiffsAgainstCurrent = (ver: DraftVersionSnapshot) => {
    const keys = Array.from(
      new Set([
        ...Object.keys(ver.formValues || {}),
        ...Object.keys(currentFormValues || {}),
      ])
    );
    const diffs: Array<{ key: string; label: string; snapshotVal: string; currentVal: string }> = [];
    for (const key of keys) {
      const snapStr =
        ver.formValues?.[key] !== undefined && ver.formValues?.[key] !== null
          ? String(ver.formValues[key])
          : '';
      const currStr =
        currentFormValues?.[key] !== undefined && currentFormValues?.[key] !== null
          ? String(currentFormValues[key])
          : '';
      if (snapStr !== currStr) {
        diffs.push({
          key,
          label: getFieldLabel(key),
          snapshotVal: snapStr,
          currentVal: currStr,
        });
      }
    }
    return diffs;
  };

  return (
    <aside
      aria-label={isUrdu ? 'ورژن ہسٹری پینل' : 'Version History Panel'}
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col max-h-[760px] ${className}`}
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <History className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {isUrdu ? 'ورژن ہسٹری (Version History)' : 'Version History'}
            </h4>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 tabular-nums">
              <span>
                {versions.length} {isUrdu ? 'محفوظ ورژن' : versions.length === 1 ? 'revision' : 'revisions'}
              </span>
              <span aria-hidden="true">·</span>
              <span className={hasUnsavedDiffFromLatest ? 'text-amber-700 dark:text-amber-400 font-medium' : 'text-emerald-700 dark:text-emerald-400'}>
                {hasUnsavedDiffFromLatest
                  ? isUrdu
                    ? 'تبدیلیاں زیرِ ٹریک'
                    : 'Unsaved edits pending'
                  : isUrdu
                  ? 'تازہ ترین محفوظ'
                  : 'Synced'}
              </span>
            </div>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'پینل بند کریں' : 'Close Version History'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Save Checkpoint Form */}
      <form
        onSubmit={handleCreateCheckpoint}
        className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-2 shrink-0"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={checkpointLabel}
            onChange={(e) => setCheckpointLabel(e.target.value)}
            placeholder={
              isUrdu
                ? 'نئے ورژن کا عنوان لکھیں (اختیاری)...'
                : 'Checkpoint note (e.g. Before indemnity edit)...'
            }
            className="flex-1 min-w-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 dark:focus:border-amber-400"
          />
          <button
            type="submit"
            className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'محفوظ کریں' : 'Save Version'}</span>
          </button>
        </div>

        {/* Filter + Search Controls */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]">
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                filterMode === 'all'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isUrdu ? 'تمام' : 'All'}
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('milestones')}
              className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                filterMode === 'milestones'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isUrdu ? 'اہم مراحل' : 'Milestones'}
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('auto')}
              className={`px-2 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 ${
                filterMode === 'auto'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isUrdu ? 'خودکار' : 'Auto'}
            </button>
          </div>

          <div className="relative flex-1 max-w-[170px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? 'تلاش...' : 'Filter...'}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg pl-7 pr-2.5 py-1 text-[11px] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
          </div>
        </div>
      </form>

      {/* Feedback Toast */}
      {feedback && (
        <div className="mx-3.5 mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-[11px] flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Version Timeline List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        {filteredVersions.length === 0 ? (
          <div className="p-8 text-center space-y-3">
            <History className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {versions.length === 0
                  ? isUrdu
                    ? 'ابھی تک کوئی ورژن محفوظ نہیں ہوا'
                    : 'No saved revisions yet'
                  : isUrdu
                  ? 'تلاش کے مطابق کوئی ورژن نہیں ملا'
                  : 'No revisions match your filter'}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs mx-auto">
                {versions.length === 0
                  ? isUrdu
                    ? 'جیسے ہی آپ کوائف درج یا تبدیل کریں گے، تبدیلیاں خودکار طریقے سے یہاں محفوظ ہوتی رہیں گی۔'
                    : 'Changes are tracked automatically as you draft, or save a named checkpoint anytime.'
                  : isUrdu
                  ? 'تمام محفوظ شدہ ورژنز دیکھنے کے لیے فلٹر صاف کریں۔'
                  : 'Clear the filter or switch to All to view every revision.'}
              </p>
            </div>
            {versions.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  const res = onSaveSnapshot(isUrdu ? 'ابتدائی مسودہ' : 'Initial Baseline');
                  if (res.saved && res.version) {
                    showToast(
                      isUrdu
                        ? `ورژن v${res.version.versionNumber} محفوظ ہو گیا۔`
                        : `Saved baseline v${res.version.versionNumber}.`
                    );
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'ابتدائی ورژن محفوظ کریں' : 'Capture Initial Snapshot'}</span>
              </button>
            )}
          </div>
        ) : (
          filteredVersions.map((ver, index) => {
            const isExpanded = expandedId === ver.id;
            const isLatest = versions[0]?.id === ver.id;
            const triggerInfo = TRIGGER_LABELS[ver.trigger] || TRIGGER_LABELS.auto;
            const diffs = isExpanded ? computeFieldDiffsAgainstCurrent(ver) : [];

            return (
              <div
                key={ver.id}
                className={`p-3.5 transition-colors ${
                  isExpanded ? 'bg-slate-50/80 dark:bg-slate-800/30' : 'hover:bg-slate-50/50 dark:hover:bg-slate-800/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    {/* Top Metadata Line (Clean unboxed typography per frontend-design) */}
                    <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono font-bold text-emerald-700 dark:text-amber-400">
                        v{ver.versionNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {isUrdu ? triggerInfo.ur : triggerInfo.en}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimestamp(ver.savedAt)}</span>
                      </span>
                      {isLatest && index === 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                            {isUrdu ? 'تازہ ترین' : 'Latest'}
                          </span>
                        </>
                      )}
                    </div>

                    <h5 className="text-xs font-bold text-slate-900 dark:text-white leading-snug truncate">
                      {ver.label}
                    </h5>

                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {ver.summary}
                    </p>

                    {ver.changedFields.length > 0 && (
                      <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                        {ver.changedFields.slice(0, 4).map(getFieldLabel).join(' · ')}
                        {ver.changedFields.length > 4 ? ` (+${ver.changedFields.length - 4})` : ''}
                      </div>
                    )}
                  </div>

                  {/* Single-Line Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : ver.id)}
                      title={isUrdu ? 'تفصیل و موازنہ دیکھیں' : 'Compare & inspect'}
                      className="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-medium inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    >
                      <GitCompare className="w-3 h-3" />
                      <span>{isUrdu ? 'موازنہ' : 'Inspect'}</span>
                      {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRevert(ver)}
                      title={isUrdu ? 'اس ورژن پر واپس جائیں' : 'Revert contract to this version'}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{isUrdu ? 'بحال کریں' : 'Revert'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onDeleteVersion(ver.id);
                        if (expandedId === ver.id) setExpandedId(null);
                      }}
                      aria-label={isUrdu ? 'ورژن حذف کریں' : `Delete v${ver.versionNumber}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Expanded Inspector & Diff View */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-3">
                    {/* Differences vs Current Draft */}
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                        <span>
                          {isUrdu
                            ? 'موجودہ مسودے سے فرق:'
                            : 'Differences vs Current Working Draft:'}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {diffs.length} {isUrdu ? 'تبدیل شدہ فیلڈز' : 'fields differ'}
                        </span>
                      </div>

                      {diffs.length === 0 ? (
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          {isUrdu
                            ? 'یہ ورژن آپ کے موجودہ مسودے کے عین مطابق ہے۔'
                            : 'This revision matches your current working draft.'}
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                          {diffs.map((d) => (
                            <div
                              key={d.key}
                              className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] space-y-1"
                            >
                              <div className="font-semibold text-slate-800 dark:text-slate-200">
                                {d.label}
                              </div>
                              <div className="grid grid-cols-1 gap-1 font-mono text-[10px]">
                                <div className="text-emerald-800 dark:text-emerald-300 truncate">
                                  {isUrdu ? 'اس ورژن میں: ' : `v${ver.versionNumber}: `}
                                  {d.snapshotVal || (isUrdu ? '(خالی)' : '(empty)')}
                                </div>
                                <div className="text-slate-500 dark:text-slate-400 truncate">
                                  {isUrdu ? 'موجودہ: ' : 'Now: '}
                                  {d.currentVal || (isUrdu ? '(خالی)' : '(empty)')}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Captured Contract Text Preview */}
                    <div className="space-y-1">
                      <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span>{isUrdu ? 'محفوظ شدہ معاہدے کا متن' : 'Captured Contract Snapshot'}</span>
                        </span>
                        <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                          {ver.renderedPreviewText.length} chars
                        </span>
                      </div>
                      <pre
                        dir={template.language === 'ur' ? 'rtl' : 'ltr'}
                        className={`p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 whitespace-pre-wrap max-h-44 overflow-y-auto leading-relaxed ${
                          template.language === 'ur' ? 'font-urdu' : 'font-serif'
                        }`}
                      >
                        {ver.renderedPreviewText || (isUrdu ? 'متن دستیاب نہیں۔' : 'Empty draft snapshot.')}
                      </pre>
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => handleRevert(ver)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>
                          {isUrdu
                            ? `ورژن v${ver.versionNumber} پر واپس بحال کریں`
                            : `Restore Version v${ver.versionNumber}`}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
        <span>
          {isUrdu ? 'ترامیم خودکار محفوظ ہو رہی ہیں' : 'Auto-tracking active · Max 40 revisions'}
        </span>

        {versions.length > 0 && (
          confirmClear ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                  setExpandedId(null);
                  showToast(isUrdu ? 'ورژن ہسٹری صاف کر دی گئی۔' : 'Version history cleared.');
                }}
                className="px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[10px] transition-colors whitespace-nowrap shrink-0"
              >
                {isUrdu ? 'جی ہاں، صاف کریں' : 'Confirm Clear'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium whitespace-nowrap shrink-0"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors whitespace-nowrap shrink-0"
            >
              {isUrdu ? 'ہسٹری صاف کریں' : 'Clear History'}
            </button>
          )
        )}
      </div>
    </aside>
  );
};
