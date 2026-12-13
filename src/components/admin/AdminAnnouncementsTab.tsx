import React, { useEffect, useState } from 'react';
import { PortalSettings, User } from '../../types';
import { StorageService } from '../../services/storage';
import {
  Megaphone,
  Save,
  RotateCcw,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

interface AdminAnnouncementsTabProps {
  currentUser: User;
  settings: PortalSettings;
  lang: 'ur' | 'en';
  canWrite: boolean;
  onUpdateSettings: (newSettings: PortalSettings) => void;
  onRefreshAll?: () => void;
}

type AnnouncementTone = 'amber' | 'emerald' | 'sky' | 'rose';

const DEFAULT_ANNOUNCEMENT_EN =
  'DEED WRITER Private Deeds Portal is live — Draft unregistered agreements, vehicle receipts, loan deeds, settlements & 11-month leases.';
const DEFAULT_ANNOUNCEMENT_UR =
  'وثیقہ نویس نجی و غیر رجسٹرڈ معاہدات پورٹل فعال ہے — اقرار نامے، گاڑی کی رسید فروخت، قرض نامے، صلح نامے اور 11 ماہ کے کرایہ نامے تیار کریں۔';

const TONE_OPTIONS: Array<{
  id: AnnouncementTone;
  labelEn: string;
  labelUr: string;
  swatchClass: string;
  barClass: string;
  badgeClass: string;
  textClass: string;
  linkClass: string;
}> = [
  {
    id: 'amber',
    labelEn: 'Amber Notice',
    labelUr: 'سنہری (عمومی اعلان)',
    swatchClass: 'bg-amber-400',
    barClass: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300/80 dark:border-amber-800/80',
    badgeClass: 'bg-amber-400 text-slate-950',
    textClass: 'text-amber-950 dark:text-amber-100',
    linkClass: 'text-amber-800 dark:text-amber-300',
  },
  {
    id: 'emerald',
    labelEn: 'Emerald Live',
    labelUr: 'سبز (نئی سہولت)',
    swatchClass: 'bg-emerald-500',
    barClass: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300/80 dark:border-emerald-800/80',
    badgeClass: 'bg-emerald-600 text-white',
    textClass: 'text-emerald-950 dark:text-emerald-100',
    linkClass: 'text-emerald-800 dark:text-emerald-300',
  },
  {
    id: 'sky',
    labelEn: 'Sky Info',
    labelUr: 'نیلا (معلومات)',
    swatchClass: 'bg-sky-500',
    barClass: 'bg-sky-50 dark:bg-sky-950/40 border-sky-300/80 dark:border-sky-800/80',
    badgeClass: 'bg-sky-600 text-white',
    textClass: 'text-sky-950 dark:text-sky-100',
    linkClass: 'text-sky-800 dark:text-sky-300',
  },
  {
    id: 'rose',
    labelEn: 'Urgent Alert',
    labelUr: 'سرخ (ضروری انتباہ)',
    swatchClass: 'bg-rose-500',
    barClass: 'bg-rose-50 dark:bg-rose-950/40 border-rose-300/80 dark:border-rose-800/80',
    badgeClass: 'bg-rose-600 text-white',
    textClass: 'text-rose-950 dark:text-rose-100',
    linkClass: 'text-rose-800 dark:text-rose-300',
  },
];

const QUICK_PRESETS: Array<{
  id: string;
  titleEn: string;
  titleUr: string;
  badgeEn: string;
  badgeUr: string;
  tone: AnnouncementTone;
  textEn: string;
  textUr: string;
}> = [
  {
    id: 'portal-live',
    titleEn: 'Portal Live (Default)',
    titleUr: 'پورٹل فعال (ڈیفالٹ)',
    badgeEn: 'NOTICE',
    badgeUr: 'اعلان',
    tone: 'amber',
    textEn: DEFAULT_ANNOUNCEMENT_EN,
    textUr: DEFAULT_ANNOUNCEMENT_UR,
  },
  {
    id: 'new-templates',
    titleEn: 'New Drafts Added',
    titleUr: 'نئے قانونی مسودات',
    badgeEn: 'NEW',
    badgeUr: 'نیا اعلان',
    tone: 'emerald',
    textEn:
      'New Urdu & English legal draft templates are now available with instant A4 print formatting and QR verification.',
    textUr:
      'نئے اردو اور انگریزی قانونی مسودات اب فوری A4 پرنٹ سیٹنگ اور کیو آر تصدیق کے ساتھ دستیاب ہیں۔',
  },
  {
    id: 'office-hours',
    titleEn: 'Support & Office Hours',
    titleUr: 'دفتری اوقات و معاونت',
    badgeEn: 'INFO',
    badgeUr: 'اطلاع',
    tone: 'sky',
    textEn:
      'Portal support & vendor package approvals are active Monday to Saturday, 9:00 AM to 6:00 PM PKT.',
    textUr:
      'پورٹل معاونت اور وینڈر پیکج منظوری کی سہولت پیر تا ہفتہ صبح 9 بجے سے شام 6 بجے تک دستیاب ہے۔',
  },
  {
    id: 'maintenance',
    titleEn: 'Important Notice',
    titleUr: 'ضروری اطلاع',
    badgeEn: 'ALERT',
    badgeUr: 'ضروری اعلان',
    tone: 'rose',
    textEn:
      'Please verify all party CNIC details and review the A4 print preview carefully before final signing.',
    textUr:
      'براہِ کرم حتمی دستخط سے قبل فریقین کے شناختی کارڈ نمبرز اور A4 پرنٹ پریویو کی اچھی طرح جانچ کر لیں۔',
  },
];

export const AdminAnnouncementsTab: React.FC<AdminAnnouncementsTabProps> = ({
  currentUser,
  settings,
  lang,
  canWrite,
  onUpdateSettings,
  onRefreshAll,
}) => {
  const isUrdu = lang === 'ur';

  const [isActive, setIsActive] = useState<boolean>(settings.announcement_active ?? true);
  const [textUr, setTextUr] = useState<string>(settings.announcement_text_ur || DEFAULT_ANNOUNCEMENT_UR);
  const [textEn, setTextEn] = useState<string>(settings.announcement_text || DEFAULT_ANNOUNCEMENT_EN);
  const [badgeUr, setBadgeUr] = useState<string>(settings.announcement_badge_ur || 'اعلان');
  const [badgeEn, setBadgeEn] = useState<string>(settings.announcement_badge_en || 'NOTICE');
  const [tone, setTone] = useState<AnnouncementTone>(settings.announcement_tone || 'amber');
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setIsActive(settings.announcement_active ?? true);
    setTextUr(settings.announcement_text_ur || DEFAULT_ANNOUNCEMENT_UR);
    setTextEn(settings.announcement_text || DEFAULT_ANNOUNCEMENT_EN);
    setBadgeUr(settings.announcement_badge_ur || 'اعلان');
    setBadgeEn(settings.announcement_badge_en || 'NOTICE');
    setTone(settings.announcement_tone || 'amber');
  }, [settings]);

  const activeToneMeta = TONE_OPTIONS.find((t) => t.id === tone) || TONE_OPTIONS[0];

  const isDirty =
    isActive !== (settings.announcement_active ?? true) ||
    textUr !== (settings.announcement_text_ur || '') ||
    textEn !== (settings.announcement_text || '') ||
    badgeUr !== (settings.announcement_badge_ur || 'اعلان') ||
    badgeEn !== (settings.announcement_badge_en || 'NOTICE') ||
    tone !== (settings.announcement_tone || 'amber');

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!canWrite) return;
    setErrorMsg(null);

    const cleanEn = textEn.trim();
    const cleanUr = textUr.trim();
    if (isActive && !cleanEn && !cleanUr) {
      setErrorMsg(
        isUrdu
          ? 'اعلان فعال رکھنے کے لیے اردو یا انگریزی متن درج کریں۔'
          : 'Please enter Urdu or English announcement text while the banner is active.'
      );
      return;
    }

    const updated: PortalSettings = {
      ...settings,
      announcement_active: isActive,
      announcement_text: cleanEn,
      announcement_text_ur: cleanUr,
      announcement_badge_en: badgeEn.trim() || 'NOTICE',
      announcement_badge_ur: badgeUr.trim() || 'اعلان',
      announcement_tone: tone,
    };

    const res = StorageService.saveSettings(updated, currentUser);
    if (!res.success) {
      setErrorMsg(res.error || 'Failed to save announcement.');
      return;
    }

    const freshSettings = StorageService.getSettings();
    onUpdateSettings(freshSettings);
    onRefreshAll?.();
    setSavedToast(
      isUrdu
        ? 'اعلان کامیابی سے محفوظ ہو گیا ہے اور مرکزی صفحہ پر اپ ڈیٹ کر دیا گیا ہے۔'
        : 'Announcement saved and published live to the portal homepage.'
    );
    setTimeout(() => setSavedToast(null), 4000);
  };

  const handleRestoreDefaults = () => {
    setIsActive(true);
    setTextEn(DEFAULT_ANNOUNCEMENT_EN);
    setTextUr(DEFAULT_ANNOUNCEMENT_UR);
    setBadgeEn('NOTICE');
    setBadgeUr('اعلان');
    setTone('amber');
    setErrorMsg(null);
  };

  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    setIsActive(true);
    setTextEn(preset.textEn);
    setTextUr(preset.textUr);
    setBadgeEn(preset.badgeEn);
    setBadgeUr(preset.badgeUr);
    setTone(preset.tone);
    setErrorMsg(null);
  };

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Header & Visibility Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2 flex-wrap">
              <span>
                {isUrdu
                  ? 'پورٹل اعلان کنٹرول (Homepage Announcement)'
                  : 'Portal Homepage Announcement Control'}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                  isActive
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {isActive
                  ? isUrdu
                    ? 'لائیو (فعال)'
                    : 'LIVE'
                  : isUrdu
                  ? 'بند (پوشیدہ)'
                  : 'HIDDEN'}
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {isUrdu
                ? 'مرکزی صفحہ پر نظر آنے والا اعلان اردو اور انگریزی دونوں زبانوں میں تبدیل، فعال یا بند کریں۔'
                : 'Edit, translate, style, or toggle the live announcement banner displayed on the public portal homepage.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <button
            type="button"
            disabled={!canWrite}
            onClick={() => setIsActive((prev) => !prev)}
            className={`px-3.5 h-9 rounded-lg text-xs font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer disabled:opacity-40 ${
              isActive
                ? 'bg-emerald-950/60 border-emerald-600/60 text-emerald-300 hover:bg-emerald-900/60'
                : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            <span>
              {isActive
                ? isUrdu
                  ? 'اعلان فعال ہے (بند کریں)'
                  : 'Banner Visible (Hide)'
                : isUrdu
                ? 'اعلان بند ہے (فعال کریں)'
                : 'Banner Hidden (Show)'}
            </span>
          </button>

          <button
            type="submit"
            disabled={!canWrite}
            className="px-4 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
          >
            <Save className="w-4 h-4" />
            <span>{isUrdu ? 'محفوظ و شائع کریں' : 'Save & Publish'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {savedToast && (
        <div className="p-3.5 rounded-xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{savedToast}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-700 text-rose-200 text-xs flex items-center gap-2 font-semibold">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Live Bilingual Preview */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300 flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-400" />
            <span>{isUrdu ? 'لائیو پیش منظر (اردو و انگریزی)' : 'Live Homepage Preview (Urdu & English)'}</span>
          </h3>
          {isDirty && (
            <span className="text-[11px] font-semibold text-amber-400">
              {isUrdu ? 'غیر محفوظ شدہ تبدیلیاں' : 'Unsaved changes'}
            </span>
          )}
        </div>

        <div className={`space-y-2.5 transition-opacity ${isActive ? 'opacity-100' : 'opacity-45'}`}>
          {/* Urdu Preview */}
          <div dir="rtl" className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${activeToneMeta.barClass}`}>
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold font-urdu shrink-0 ${activeToneMeta.badgeClass}`}>
                {badgeUr.trim() || 'اعلان'}
              </span>
              <p className={`text-xs sm:text-sm font-medium font-urdu leading-relaxed ${activeToneMeta.textClass}`}>
                {textUr.trim() || textEn.trim() || '—'}
              </p>
            </div>
            <span className={`text-xs font-bold font-urdu shrink-0 ${activeToneMeta.linkClass}`}>
              تفصیلات
            </span>
          </div>

          {/* English Preview */}
          <div dir="ltr" className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${activeToneMeta.barClass}`}>
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-extrabold shrink-0 ${activeToneMeta.badgeClass}`}>
                {badgeEn.trim() || 'NOTICE'}
              </span>
              <p className={`text-xs sm:text-sm font-medium leading-relaxed ${activeToneMeta.textClass}`}>
                {textEn.trim() || textUr.trim() || '—'}
              </p>
            </div>
            <span className={`text-xs font-bold shrink-0 ${activeToneMeta.linkClass}`}>
              Details
            </span>
          </div>
        </div>
      </div>

      {/* Bilingual Editor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Urdu Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3.5" dir="rtl">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-bold text-white font-urdu">
              اردو اعلان (Urdu Announcement)
            </h3>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums" dir="ltr">
              {textUr.length} chars
            </span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 font-urdu block mb-1.5">
              بیج عنوان (Badge Label)
            </label>
            <input
              type="text"
              dir="rtl"
              disabled={!canWrite}
              value={badgeUr}
              onChange={(e) => setBadgeUr(e.target.value)}
              placeholder="اعلان"
              maxLength={28}
              className="w-full sm:w-56 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-urdu focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 font-urdu block mb-1.5">
              اعلان کا مکمل متن (اردو)
            </label>
            <textarea
              rows={4}
              dir="rtl"
              disabled={!canWrite}
              value={textUr}
              onChange={(e) => setTextUr(e.target.value)}
              placeholder="یہاں اردو اعلان لکھیں جو پورٹل کے مرکزی صفحہ پر ظاہر ہوگا..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-white font-urdu leading-[2] focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>

        {/* English Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3.5" dir="ltr">
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <h3 className="text-sm font-bold text-white">
              English Announcement
            </h3>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums">
              {textEn.length} chars
            </span>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Badge Label (English)
            </label>
            <input
              type="text"
              dir="ltr"
              disabled={!canWrite}
              value={badgeEn}
              onChange={(e) => setBadgeEn(e.target.value)}
              placeholder="NOTICE"
              maxLength={24}
              className="w-full sm:w-56 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Announcement Text (English)
            </label>
            <textarea
              rows={4}
              dir="ltr"
              disabled={!canWrite}
              value={textEn}
              onChange={(e) => setTextEn(e.target.value)}
              placeholder="Write the English announcement displayed on the portal homepage..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs sm:text-sm text-white leading-relaxed focus:outline-none focus:border-amber-400"
            />
          </div>
        </div>
      </div>

      {/* Style Tone & Quick Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Banner Accent Tone */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300">
            {isUrdu ? 'اعلان کی پٹی کا رنگ (Banner Theme)' : 'Banner Style Theme'}
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            {TONE_OPTIONS.map((opt) => {
              const selected = tone === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!canWrite}
                  onClick={() => setTone(opt.id)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer disabled:opacity-40 ${
                    selected
                      ? 'bg-slate-800 border-amber-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${opt.swatchClass}`} />
                  <span className="truncate">{isUrdu ? opt.labelUr : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Presets */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isUrdu ? 'فوری تیار شدہ اعلانات (Presets)' : 'Quick Ready-Made Presets'}</span>
            </h3>
            <button
              type="button"
              disabled={!canWrite}
              onClick={handleRestoreDefaults}
              className="text-[11px] font-semibold text-slate-400 hover:text-amber-300 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isUrdu ? 'ڈیفالٹ بحال کریں' : 'Restore Default'}</span>
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={!canWrite}
                onClick={() => applyPreset(preset)}
                className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-start transition-colors cursor-pointer disabled:opacity-40"
              >
                <div className="text-xs font-bold text-white truncate">
                  {isUrdu ? preset.titleUr : preset.titleEn}
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {isUrdu ? preset.textUr : preset.textEn}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Save Action */}
      <div className="flex items-center justify-end gap-3 pt-1">
        <button
          type="button"
          disabled={!canWrite}
          onClick={handleRestoreDefaults}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isUrdu ? 'ڈیفالٹ متن' : 'Reset Default'}</span>
        </button>
        <button
          type="submit"
          disabled={!canWrite}
          className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isUrdu ? 'تبدیلیاں محفوظ کریں' : 'Save Announcement Changes'}</span>
        </button>
      </div>
    </form>
  );
};
