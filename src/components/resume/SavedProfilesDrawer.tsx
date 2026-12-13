import React, { useState } from 'react';
import { ResumeData, SavedCVProfile } from '../../types';
import {
  X,
  FolderKanban,
  Save,
  Upload,
  Download,
  Trash2,
  FolderOpen,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';

interface SavedProfilesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  profiles: SavedCVProfile[];
  currentResume: ResumeData;
  onSaveProfile: (profileName: string, existingId?: string) => void;
  onLoadProfile: (profile: SavedCVProfile) => void;
  onDeleteProfile: (profileId: string) => void;
  onExportJson: () => void;
  onImportJson: (importedResume: ResumeData) => void;
  lang: 'ur' | 'en';
}

const CV_TYPE_LABELS: Record<string, { en: string; ur: string }> = {
  ats_international: { en: 'ATS International', ur: 'اے ٹی ایس انٹرنیشنل' },
  europass: { en: 'Europass Style', ur: 'یوروپاس اسٹائل' },
  pakistan_normal: { en: 'Pakistan Normal', ur: 'پاکستان معیاری' },
};

export const SavedProfilesDrawer: React.FC<SavedProfilesDrawerProps> = ({
  isOpen,
  onClose,
  profiles,
  currentResume,
  onSaveProfile,
  onLoadProfile,
  onDeleteProfile,
  onExportJson,
  onImportJson,
  lang,
}) => {
  const isUrdu = lang === 'ur';
  const [profileName, setProfileName] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(profileName);
    setProfileName('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = String(evt.target?.result || '');
        const parsed = JSON.parse(text);
        const candidate: ResumeData =
          parsed && typeof parsed === 'object' && parsed.data && parsed.data.personal
            ? parsed.data
            : parsed;

        if (
          !candidate ||
          typeof candidate !== 'object' ||
          !candidate.personal ||
          !Array.isArray(candidate.education) ||
          !Array.isArray(candidate.experience)
        ) {
          setImportError(
            isUrdu
              ? 'منتخب فائل درست CV JSON بیک اپ نہیں ہے۔'
              : 'Selected file is not a valid CV JSON backup.'
          );
          return;
        }

        onImportJson(candidate);
        onClose();
      } catch {
        setImportError(
          isUrdu
            ? 'JSON فائل پڑھنے میں خرابی آئی۔ براہِ کرم درست بیک اپ فائل منتخب کریں۔'
            : 'Failed to parse JSON file. Please verify the backup file.'
        );
      }
    };
    reader.readAsText(file);
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleString('en-GB', {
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
      aria-labelledby="saved-profiles-title"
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
              <FolderKanban className="w-4 h-4" />
            </div>
            <div>
              <h3 id="saved-profiles-title" className="font-bold text-base text-gray-900 dark:text-white">
                {isUrdu
                  ? 'محفوظ سی وی پروفائلز اور بیک اپ'
                  : 'Saved CV Profiles & JSON Backup'}
              </h3>
              <p className="text-xs text-gray-600 dark:text-slate-400">
                {isUrdu
                  ? 'مختلف کلائنٹس یا ملازمتوں کے لیے متعدد سی وی محفوظ کریں یا JSON بیک اپ امپورٹ/ایکسپورٹ کریں'
                  : 'Store multiple client/job CVs locally and export or restore full JSON backups'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close saved profiles'}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Save Current Profile + JSON Backup Bar */}
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3 shrink-0">
          <form onSubmit={handleSaveSubmit} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              placeholder={
                isUrdu
                  ? `پروفائل کا نام (مثلاً ${currentResume.personal.full_name || 'Applicant'} - Gulf)`
                  : `Profile name (e.g. ${currentResume.personal.full_name || 'Client'} - Gulf ATS)`
              }
              className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'نئی پروفائل محفوظ کریں' : 'Save as Profile'}</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-600 dark:text-slate-400">
              {isUrdu
                ? 'بیک اپ کے لیے موجودہ سی وی کو JSON فائل میں محفوظ یا دوبارہ اپلوڈ کریں:'
                : 'Transfer or safeguard your CV across devices with JSON backup:'}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span>{isUrdu ? 'JSON ایکسپورٹ' : 'Export JSON'}</span>
              </button>

              <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0">
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'JSON امپورٹ' : 'Import JSON'}</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {importError && (
            <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{importError}</span>
            </div>
          )}
        </div>

        {/* Saved Profiles List */}
        <div className="p-5 space-y-2.5 overflow-y-auto flex-1">
          {profiles.length === 0 ? (
            <div className="text-center py-10 space-y-2 text-slate-500 dark:text-slate-400">
              <FolderKanban className="w-8 h-8 mx-auto opacity-40" />
              <p className="text-xs font-semibold">
                {isUrdu ? 'ابھی تک کوئی پروفائل محفوظ نہیں کی گئی۔' : 'No saved CV profiles yet.'}
              </p>
              <p className="text-[11px]">
                {isUrdu
                  ? 'اوپر موجود فارم سے موجودہ سی وی کو محفوظ کریں۔'
                  : 'Use the form above to store this CV as a reusable profile.'}
              </p>
            </div>
          ) : (
            profiles.map((p) => {
              const typeLabel = CV_TYPE_LABELS[p.cv_type]?.[isUrdu ? 'ur' : 'en'] || p.cv_type;
              return (
                <div
                  key={p.id}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {p.profile_name}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span>{p.applicant_name}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{typeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase font-mono">{p.language}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatDate(p.updated_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadProfile(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    >
                      <FolderOpen className="w-3.5 h-3.5 shrink-0" />
                      <span>{isUrdu ? 'لوڈ کریں' : 'Load'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSaveProfile(p.profile_name, p.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                      title={isUrdu ? 'موجودہ ڈرافٹ سے اپڈیٹ کریں' : 'Overwrite profile with current draft'}
                    >
                      <RefreshCw className="w-3 h-3 shrink-0" />
                      <span>{isUrdu ? 'اپڈیٹ' : 'Update'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteProfile(p.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                      title={isUrdu ? 'حذف کریں' : 'Delete profile'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
