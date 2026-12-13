import React, { useState } from 'react';
import { ResumeData, ResumeVersionSnapshot } from '../../types';
import {
  X,
  History,
  Save,
  RotateCcw,
  Trash2,
  Clock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
} from 'lucide-react';

interface VersionHistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  versions: ResumeVersionSnapshot[];
  currentResume: ResumeData;
  onSaveVersion: (label: string) => void;
  onRevertVersion: (version: ResumeVersionSnapshot) => void;
  onDeleteVersion: (versionId: string) => void;
  onClearAllVersions: () => void;
  lang: 'ur' | 'en';
}

const CV_TYPE_LABELS: Record<string, { en: string; ur: string }> = {
  ats_international: { en: 'ATS International', ur: 'اے ٹی ایس انٹرنیشنل' },
  europass: { en: 'Europass Style', ur: 'یوروپاس اسٹائل' },
  pakistan_normal: { en: 'Pakistan Normal', ur: 'پاکستان معیاری' },
};

export const VersionHistoryDrawer: React.FC<VersionHistoryDrawerProps> = ({
  isOpen,
  onClose,
  versions,
  currentResume,
  onSaveVersion,
  onRevertVersion,
  onDeleteVersion,
  onClearAllVersions,
  lang,
}) => {
  const isUrdu = lang === 'ur';
  const [versionLabel, setVersionLabel] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  if (!isOpen) return null;

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveVersion(versionLabel);
    setVersionLabel('');
  };

  const formatDateTime = (iso: string) => {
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

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="version-history-title"
    >
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-gray-900 dark:text-white ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between bg-[#F9FAFB] dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <History className="w-4 h-4" />
            </div>
            <div>
              <h3 id="version-history-title" className="font-bold text-base text-gray-900 dark:text-white">
                {isUrdu ? 'ورژن ہسٹری اور اسنیپ شاٹس (Version History)' : 'Version History & Draft Snapshots'}
              </h3>
              <p className="text-xs text-gray-600 dark:text-slate-400">
                {isUrdu
                  ? 'اپنے ڈرافٹ کے محفوظ ورژن دیکھیں یا کسی بھی پچھلے ورژن پر واپس جائیں'
                  : 'Save milestone snapshots and revert cleanly to any previous revision'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close version history'}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save New Snapshot Form */}
        <form
          onSubmit={handleSaveSubmit}
          className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-2.5 shrink-0"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{isUrdu ? 'موجودہ ڈرافٹ کا نیا ورژن محفوظ کریں' : 'Save Current Draft Snapshot'}</span>
            </span>
            <span className="text-[11px] font-mono text-gray-600 dark:text-slate-400 truncate max-w-[200px]">
              {currentResume.personal.full_name || (isUrdu ? 'بغیر عنوان' : 'Untitled')} ·{' '}
              {CV_TYPE_LABELS[currentResume.type]?.[isUrdu ? 'ur' : 'en']}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={versionLabel}
              onChange={(e) => setVersionLabel(e.target.value)}
              placeholder={
                isUrdu
                  ? 'ورژن کا نام یا نوٹ لکھیں (مثلاً: بار کونسل اپلائی سے پہلے)...'
                  : 'Optional label (e.g., Before Europass edit, Final Advocate draft)...'
              }
              className="flex-1 bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs shrink-0"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'ورژن محفوظ کریں' : 'Save Version'}</span>
            </button>
          </div>
        </form>

        {/* Version List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {versions.length === 0 ? (
            <div className="text-center py-12 px-4 border border-dashed border-[#E5E7EB] dark:border-slate-800 rounded-2xl bg-[#F9FAFB] dark:bg-slate-950/60">
              <History className="w-9 h-9 text-gray-400 dark:text-slate-600 mx-auto mb-2.5" />
              <h4 className="font-bold text-sm text-gray-800 dark:text-slate-200">
                {isUrdu ? 'ابھی تک کوئی ورژن محفوظ نہیں کیا گیا' : 'No Saved Versions Yet'}
              </h4>
              <p className="text-xs text-gray-600 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                {isUrdu
                  ? 'اوپر دیے گئے فارم سے موجودہ ڈرافٹ محفوظ کریں تاکہ آپ بعد میں کسی بھی وقت اس پر واپس آ سکیں۔'
                  : 'Save your current draft above to create a restore point you can revert to at any time.'}
              </p>
            </div>
          ) : (
            versions.map((ver, idx) => {
              const isExpanded = expandedId === ver.id;
              const typeInfo = CV_TYPE_LABELS[ver.cvType] || { en: ver.cvType, ur: ver.cvType };
              return (
                <div
                  key={ver.id}
                  className="p-4 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-emerald-500/50 transition-colors space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-[11px] font-mono font-bold tabular-nums">
                          v{ver.versionNumber}
                        </span>
                        {idx === 0 && (
                          <span className="text-[10px] font-mono font-semibold text-amber-700 dark:text-amber-400">
                            {isUrdu ? 'تازہ ترین' : 'Latest'}
                          </span>
                        )}
                        {ver.trigger === 'auto_revert' && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-mono">
                            {isUrdu ? 'آٹو بیک اپ' : 'Auto-Backup'}
                          </span>
                        )}
                        <h4 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white truncate">
                          {ver.label}
                        </h4>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-600 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3 h-3 text-gray-400" />
                          {formatDateTime(ver.savedAt)}
                        </span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <FileText className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          {isUrdu ? typeInfo.ur : typeInfo.en} ({ver.language.toUpperCase()})
                        </span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">
                          {ver.snapshot.experience.length} Exp · {ver.snapshot.education.length} Edu ·{' '}
                          {ver.snapshot.skills.length} Skills
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : ver.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-[#F9FAFB] dark:bg-slate-900 hover:bg-gray-100 dark:hover:bg-slate-800 text-[11px] font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        <span>{isUrdu ? 'تفصیل' : 'Inspect'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onRevertVersion(ver)}
                        className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px] flex items-center gap-1 transition-colors shadow-2xs"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{isUrdu ? 'بحال کریں' : 'Revert'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteVersion(ver.id)}
                        aria-label={isUrdu ? 'ورژن حذف کریں' : 'Delete version'}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Snapshot Inspection */}
                  {isExpanded && (
                    <div className="pt-2.5 mt-1 border-t border-[#E5E7EB] dark:border-slate-800 text-xs text-gray-700 dark:text-slate-300 space-y-1.5 bg-[#F9FAFB] dark:bg-slate-900/70 p-3 rounded-lg">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span>
                          <strong>{isUrdu ? 'نام:' : 'Name:'}</strong> {ver.snapshot.personal.full_name || '—'}
                        </span>
                        <span>
                          <strong>{isUrdu ? 'عہدہ / عنوان:' : 'Headline:'}</strong>{' '}
                          {ver.snapshot.personal.job_title || '—'}
                        </span>
                      </div>
                      {ver.snapshot.personal.summary_or_objective && (
                        <p className="text-[11px] text-gray-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                          {ver.snapshot.personal.summary_or_objective}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#E5E7EB] dark:border-slate-800 bg-[#F9FAFB] dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-600 dark:text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              {isUrdu
                ? 'ریورٹ کرنے سے قبل موجودہ ڈرافٹ کا خودکار بیک اپ محفوظ کیا جاتا ہے۔'
                : 'Auto-backup is saved automatically before reverting.'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {versions.length > 0 && !confirmClearAll && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3 py-1.5 rounded-lg text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
              >
                {isUrdu ? 'تمام ہسٹری صاف کریں' : 'Clear All'}
              </button>
            )}
            {confirmClearAll && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllVersions();
                    setConfirmClearAll(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700 transition-colors"
                >
                  {isUrdu ? 'تصدیق حذف' : 'Confirm Clear'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-1 rounded-lg border border-gray-300 dark:border-slate-700 text-[11px]"
                >
                  {isUrdu ? 'نہیں' : 'No'}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-100" />
              <span>{isUrdu ? 'بند کریں' : 'Done'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
