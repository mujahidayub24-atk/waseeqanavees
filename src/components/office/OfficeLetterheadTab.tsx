import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  Plus,
  Printer,
  RefreshCw,
  Save,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { PortalSettings, User } from '../../types';
import {
  OfficeLetterhead,
  OfficeLetterheadStyle,
  OfficeLogoPosition,
  OfficePrintJob,
} from '../../types/officeManagement';
import {
  buildAutoLetterheadFromUser,
  generateRecordId,
} from '../../services/officeManagementService';
import { OfficeLetterheadHeader, OfficeLetterheadFooter } from './OfficeLetterheadPreview';

interface OfficeLetterheadTabProps {
  user: User;
  settings?: PortalSettings;
  letterheads: OfficeLetterhead[];
  lang: 'ur' | 'en';
  onSaveLetterhead: (letterhead: OfficeLetterhead, isNew: boolean) => void;
  onSetDefaultLetterhead: (id: string) => void;
  onDeleteLetterhead: (id: string, name: string) => void;
  onPrintJob: (job: OfficePrintJob) => void;
}

const ACCENT_PRESETS = [
  { hex: '#064e3b', labelUr: 'زمرد سبز', labelEn: 'Emerald' },
  { hex: '#1e3a8a', labelUr: 'شاہی نیلا', labelEn: 'Royal Navy' },
  { hex: '#7c2d12', labelUr: 'گہرا عنبری', labelEn: 'Deep Bronze' },
  { hex: '#0f172a', labelUr: 'سلیٹ سیاہ', labelEn: 'Executive Slate' },
  { hex: '#4c1d95', labelUr: 'ارغوانی', labelEn: 'Plum' },
];

export const OfficeLetterheadTab: React.FC<OfficeLetterheadTabProps> = ({
  user,
  settings,
  letterheads,
  lang,
  onSaveLetterhead,
  onSetDefaultLetterhead,
  onDeleteLetterhead,
  onPrintJob,
}) => {
  const isUrdu = lang === 'ur';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const defaultLh = letterheads.find((l) => l.is_default) || letterheads[0];
  const [selectedId, setSelectedId] = useState<string>(defaultLh?.id || '');
  const [draft, setDraft] = useState<OfficeLetterhead>(
    () => defaultLh || buildAutoLetterheadFromUser(user, settings)
  );
  const [isNewMode, setIsNewMode] = useState(false);
  const [previewLang, setPreviewLang] = useState<'ur' | 'en'>(lang);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isNewMode) return;
    const found = letterheads.find((l) => l.id === selectedId) || letterheads[0];
    if (found) {
      setSelectedId(found.id);
      setDraft(found);
    }
  }, [letterheads, selectedId, isNewMode]);

  const showNotice = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => setStatusNotice(null), 3200);
  };

  const handleSelectExisting = (lh: OfficeLetterhead) => {
    setIsNewMode(false);
    setSelectedId(lh.id);
    setDraft(lh);
  };

  const handleCreateNew = () => {
    const auto = buildAutoLetterheadFromUser(user, settings);
    const now = new Date().toISOString();
    setIsNewMode(true);
    setSelectedId('');
    setDraft({
      ...auto,
      id: generateRecordId('lh'),
      name: isUrdu
        ? `اضافی لیٹر ہیڈ ${letterheads.length + 1}`
        : `Additional Letterhead ${letterheads.length + 1}`,
      is_default: false,
      created_at: now,
      updated_at: now,
    });
  };

  const handleResetFromProfile = () => {
    const auto = buildAutoLetterheadFromUser(user, settings);
    setDraft((prev) => ({
      ...prev,
      office_name: auto.office_name,
      owner_name: auto.owner_name,
      address: auto.address,
      mobile: auto.mobile,
      whatsapp: auto.whatsapp,
      email: auto.email,
      website: auto.website,
      registration_number: auto.registration_number,
      logo_data_url: prev.logo_data_url || auto.logo_data_url,
    }));
    showNotice(
      isUrdu
        ? 'رجسٹریشن کی معلومات خودکار طور پر بھر دی گئیں۔'
        : 'Registration details auto-filled.'
    );
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        // Compress & resize logo cleanly to max 360px so Firestore & localStorage stay lightweight
        const maxDim = 360;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const compact = canvas.toDataURL('image/png');
          setDraft((prev) => ({ ...prev, logo_data_url: compact }));
        } else {
          setDraft((prev) => ({ ...prev, logo_data_url: dataUrl }));
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: OfficeLetterhead = {
      ...draft,
      vendor_id: user.id,
      name: draft.name.trim() || draft.office_name.trim() || 'Office Letterhead',
      office_name: draft.office_name.trim() || user.business_name || user.full_name,
      updated_at: new Date().toISOString(),
    };
    onSaveLetterhead(cleaned, isNewMode);
    setIsNewMode(false);
    setSelectedId(cleaned.id);
    showNotice(
      isUrdu
        ? 'لیٹر ہیڈ کامیابی سے محفوظ ہو گیا۔'
        : 'Letterhead saved successfully.'
    );
  };

  return (
    <div className="space-y-5">
      {/* Saved Letterheads Bar */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {letterheads.map((lh) => {
            const active = !isNewMode && selectedId === lh.id;
            return (
              <div
                key={lh.id}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-emerald-900 text-white border-emerald-900'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSelectExisting(lh)}
                  className="inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {lh.is_default && <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />}
                  <span>{lh.name}</span>
                </button>
                {!lh.is_default && (
                  <button
                    type="button"
                    title={isUrdu ? 'بنیادی بنائیں' : 'Set as default'}
                    onClick={() => onSetDefaultLetterhead(lh.id)}
                    className={`p-0.5 rounded hover:bg-white/20 cursor-pointer ${
                      active ? 'text-amber-300' : 'text-slate-400 hover:text-amber-600'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                  </button>
                )}
                {letterheads.length > 1 && (
                  <button
                    type="button"
                    title={isUrdu ? 'حذف کریں' : 'Delete'}
                    onClick={() => onDeleteLetterhead(lh.id, lh.name)}
                    className={`p-0.5 rounded hover:bg-rose-600/20 cursor-pointer ${
                      active ? 'text-rose-200' : 'text-rose-600'
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetFromProfile}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-emerald-700" />
            <span>{isUrdu ? 'پروفائل سے خودکار بھریں' : 'Sync From Profile'}</span>
          </button>
          <button
            type="button"
            onClick={handleCreateNew}
            className="px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'نیا لیٹر ہیڈ شامل کریں' : 'Add Another Letterhead'}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 px-4 py-2.5 text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
          <span>{statusNotice}</span>
          <button type="button" onClick={() => setStatusNotice(null)} className="cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Form Editor */}
        <form
          onSubmit={handleSave}
          className="xl:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
              {isNewMode
                ? isUrdu
                  ? 'نیا لیٹر ہیڈ بنائیں'
                  : 'Create New Letterhead'
                : isUrdu
                ? 'لیٹر ہیڈ میں ترمیم کریں'
                : 'Customize Letterhead'}
            </h3>
            {isNewMode && (
              <button
                type="button"
                onClick={() => {
                  setIsNewMode(false);
                  if (defaultLh) {
                    setSelectedId(defaultLh.id);
                    setDraft(defaultLh);
                  }
                }}
                className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'لیٹر ہیڈ کا نام (شناخت کے لیے)' : 'Letterhead Preset Name'}
              </label>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'دفتر / ادارے کا نام' : 'Office / Organization Name'}
              </label>
              <input
                type="text"
                required
                value={draft.office_name}
                onChange={(e) => setDraft({ ...draft, office_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'مالک / ذمہ دار کا نام' : 'Owner / Responsible Person'}
              </label>
              <input
                type="text"
                value={draft.owner_name}
                onChange={(e) => setDraft({ ...draft, owner_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'رجسٹریشن / لائسنس نمبر' : 'Registration / License No.'}
              </label>
              <input
                type="text"
                value={draft.registration_number}
                onChange={(e) => setDraft({ ...draft, registration_number: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'مکمل پتہ' : 'Full Office Address'}
              </label>
              <input
                type="text"
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'موبائل نمبر' : 'Mobile Number'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.mobile}
                onChange={(e) => setDraft({ ...draft, mobile: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'واٹس ایپ نمبر' : 'WhatsApp Number'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.whatsapp}
                onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'ای میل' : 'Email'}
              </label>
              <input
                type="email"
                dir="ltr"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'ویب سائٹ (اختیاری)' : 'Website (Optional)'}
              </label>
              <input
                type="text"
                dir="ltr"
                value={draft.website}
                onChange={(e) => setDraft({ ...draft, website: e.target.value })}
                placeholder="https://"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            </div>
          </div>

          {/* Logo & Design Controls */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {isUrdu ? 'دفتر کا لوگو' : 'Office Logo'}
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{isUrdu ? 'لوگو اپ لوڈ کریں' : 'Upload Logo'}</span>
                </button>
                {draft.logo_data_url && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, logo_data_url: '' })}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-semibold cursor-pointer"
                  >
                    {isUrdu ? 'ہٹائیں' : 'Remove'}
                  </button>
                )}
              </div>
            </div>

            {/* Logo Position */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isUrdu ? 'لوگو کی پوزیشن' : 'Logo Position'}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['right', 'center', 'left'] as OfficeLogoPosition[]).map((pos) => (
                    <button
                      key={pos}
                      type="button"
                      onClick={() => setDraft({ ...draft, logo_position: pos })}
                      className={`py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        draft.logo_position === pos
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {pos === 'right'
                        ? isUrdu
                          ? 'دائیں'
                          : 'Right'
                        : pos === 'center'
                        ? isUrdu
                          ? 'درمیان'
                          : 'Center'
                        : isUrdu
                        ? 'بائیں'
                        : 'Left'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isUrdu ? `لوگو کا سائز (${draft.logo_size_px}px)` : `Logo Size (${draft.logo_size_px}px)`}
                </label>
                <input
                  type="range"
                  min={44}
                  max={120}
                  step={2}
                  value={draft.logo_size_px}
                  onChange={(e) => setDraft({ ...draft, logo_size_px: Number(e.target.value) })}
                  className="w-full accent-emerald-700 mt-1.5"
                />
              </div>
            </div>

            {/* Header Style & Color */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isUrdu ? 'لیٹر ہیڈ کا ڈیزائن' : 'Header Design Style'}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['emerald', 'classic', 'minimal'] as OfficeLetterheadStyle[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setDraft({ ...draft, header_style: st })}
                      className={`py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        draft.header_style === st
                          ? 'bg-emerald-800 text-white border-emerald-800'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {st === 'emerald'
                        ? isUrdu
                          ? 'جدید'
                          : 'Modern'
                        : st === 'classic'
                        ? isUrdu
                          ? 'کلاسک'
                          : 'Classic'
                        : isUrdu
                        ? 'سادہ'
                        : 'Minimal'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                  {isUrdu ? 'تھیم کلر' : 'Accent Color'}
                </label>
                <div className="flex items-center gap-2 pt-1">
                  {ACCENT_PRESETS.map((p) => (
                    <button
                      key={p.hex}
                      type="button"
                      title={isUrdu ? p.labelUr : p.labelEn}
                      onClick={() => setDraft({ ...draft, accent_color: p.hex })}
                      style={{ backgroundColor: p.hex }}
                      className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                        draft.accent_color === p.hex
                          ? 'ring-2 ring-offset-2 ring-amber-400 scale-110'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                {isUrdu ? 'فوٹر نوٹ (صفحے کے نیچے)' : 'Footer Note'}
              </label>
              <input
                type="text"
                value={draft.footer_note}
                onChange={(e) => setDraft({ ...draft, footer_note: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{isUrdu ? 'لیٹر ہیڈ محفوظ کریں' : 'Save Letterhead'}</span>
            </button>
            <button
              type="button"
              onClick={() => onPrintJob({ kind: 'letterhead', letterhead: draft })}
              className="py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{isUrdu ? 'A4 پرنٹ پری ویو' : 'A4 Print Preview'}</span>
            </button>
          </div>
        </form>

        {/* Right: Live A4 Letterhead Preview */}
        <div className="xl:col-span-7 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              {isUrdu ? 'براہِ راست A4 لیٹر ہیڈ پری ویو' : 'Live A4 Letterhead Preview'}
            </span>
            <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setPreviewLang('ur')}
                className={`px-3 py-1 cursor-pointer ${
                  previewLang === 'ur'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                اردو (RTL)
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang('en')}
                className={`px-3 py-1 cursor-pointer ${
                  previewLang === 'en'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                English (LTR)
              </button>
            </div>
          </div>

          <div
            dir={previewLang === 'ur' ? 'rtl' : 'ltr'}
            className={`bg-white text-slate-900 rounded-xl shadow-lg border border-slate-300 overflow-hidden min-h-[480px] flex flex-col ${
              previewLang === 'ur' ? 'font-urdu' : 'font-sans'
            }`}
          >
            <OfficeLetterheadHeader letterhead={draft} language={previewLang} />
            <div className="flex-1 p-6 space-y-5">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200 pb-2">
                <span>{previewLang === 'ur' ? 'حوالہ نمبر: LTR-2026-0001' : 'Ref No: LTR-2026-0001'}</span>
                <span>{previewLang === 'ur' ? 'تاریخ: آج' : 'Date: Today'}</span>
              </div>
              <div className="py-16 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-xl px-4">
                {previewLang === 'ur'
                  ? 'یہ آپ کے دفتر کا خودکار پروفیشنل لیٹر ہیڈ ہے۔ تمام خطوط، درخواستیں، بل، رسیدیں اور رپورٹس اسی لیٹر ہیڈ پر A4 سائز میں پرنٹ ہوں گی۔'
                  : 'This is your office professional letterhead. All letters, applications, invoices, receipts, and reports will print on A4 using this letterhead.'}
              </div>
            </div>
            <OfficeLetterheadFooter letterhead={draft} language={previewLang} />
          </div>
        </div>
      </div>
    </div>
  );
};
