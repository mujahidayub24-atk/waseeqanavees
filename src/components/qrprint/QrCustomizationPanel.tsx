import React, { useState } from 'react';
import {
  Check,
  Eye,
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  BORDER_COLOR_THEMES,
  DEFAULT_QR_BRANDING,
  DISCLAIMER_FONT_STYLES,
  DISCLAIMER_PRESETS,
  QR_ACCENT_SWATCHES,
  QrBrandingConfig,
  QrDisclaimerFontStyle,
  QrDisclaimerPlacement,
  QrLogoPlacement,
  resizeLogoImageToDataUrl,
} from '../../utils/qrCustomizer';

interface QrCustomizationPanelProps {
  isUrdu: boolean;
  branding: QrBrandingConfig;
  onChange: (next: QrBrandingConfig) => void;
  onSaveToServer: () => Promise<void>;
  onOpenLivePreview?: () => void;
  saving?: boolean;
  savedNotice?: boolean;
  compact?: boolean;
}

export const QrCustomizationPanel: React.FC<QrCustomizationPanelProps> = ({
  isUrdu,
  branding,
  onChange,
  onSaveToServer,
  onOpenLivePreview,
  saving = false,
  savedNotice = false,
  compact = false,
}) => {
  const [logoError, setLogoError] = useState<string | null>(null);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/') && !file.name.toLowerCase().endsWith('.svg')) {
      setLogoError(
        isUrdu
          ? 'براہ کرم صرف PNG، JPG، WebP یا SVG لوگو منتخب کریں۔'
          : 'Please choose a valid PNG, JPG, WebP, or SVG image.'
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoError(
        isUrdu ? 'لوگو فائل 5 MB سے کم ہونی چاہیے۔' : 'Logo image must be under 5 MB.'
      );
      return;
    }

    try {
      setLogoError(null);
      const resized = await resizeLogoImageToDataUrl(file);
      onChange({
        ...branding,
        logoDataUrl: resized,
        logoPlacement: branding.logoPlacement === 'none' ? 'inside' : branding.logoPlacement,
      });
    } catch {
      setLogoError(
        isUrdu ? 'لوگو امیج پڑھنے میں خرابی آئی۔' : 'Could not process that logo file.'
      );
    }
  };

  const setLogoPlacement = (logoPlacement: QrLogoPlacement) => {
    onChange({ ...branding, logoPlacement });
  };

  const setDisclaimerPlacement = (disclaimerPlacement: QrDisclaimerPlacement) => {
    onChange({ ...branding, disclaimerPlacement });
  };

  const setDisclaimerFontStyle = (disclaimerFontStyle: QrDisclaimerFontStyle) => {
    onChange({ ...branding, disclaimerFontStyle });
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/80 ${
        compact ? 'p-3.5 space-y-3.5' : 'p-4 space-y-4'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Palette className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {isUrdu ? 'کیو آر لوگو اور قانونی ڈسکلیمر کسٹمائزیشن' : 'QR Logo & Legal Disclaimer Studio'}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {isUrdu
                ? 'پرنٹ کرنے سے پہلے لوگو اور ڈسکلیمر کیو آر کے اندر یا نیچے لگائیں'
                : 'Embed business logo or legal disclaimer inside or below your QR before printing'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setLogoError(null);
            onChange({ ...DEFAULT_QR_BRANDING });
          }}
          className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3 h-3" />
          <span>{isUrdu ? 'ری سیٹ' : 'Reset'}</span>
        </button>
      </div>

      {/* 1. Business Logo Upload + Placement */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>{isUrdu ? 'بزنس لوگو' : 'Business Logo'}</span>
          </label>
          {branding.logoDataUrl && (
            <button
              type="button"
              onClick={() => onChange({ ...branding, logoDataUrl: '' })}
              className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <Trash2 className="w-3 h-3" />
              <span>{isUrdu ? 'لوگو ہٹائیں' : 'Remove Logo'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {branding.logoDataUrl && (
            <div className="w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-1 flex items-center justify-center shrink-0">
              <img
                src={branding.logoDataUrl}
                alt="Business logo preview"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          )}

          <label className="flex-1 min-w-[170px] cursor-pointer px-3 py-2 rounded-lg border border-dashed border-emerald-600/60 bg-white dark:bg-slate-900 hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1.5 transition-colors">
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">
              {branding.logoDataUrl
                ? isUrdu
                  ? 'لوگو تبدیل کریں'
                  : 'Replace Business Logo'
                : isUrdu
                ? 'لوگو اپ لوڈ کریں (PNG / JPG / SVG)'
                : 'Upload Business Logo (PNG / JPG / SVG)'}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleLogoUpload}
              className="sr-only"
            />
          </label>
        </div>

        {logoError && (
          <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">{logoError}</div>
        )}

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: 'inside', en: 'Inside Center', ur: 'QR کے اندر' },
              { id: 'below', en: 'Below QR', ur: 'QR کے نیچے' },
              { id: 'none', en: 'Hide Logo', ur: 'لوگو چھپائیں' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setLogoPlacement(opt.id)}
              className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                branding.logoPlacement === opt.id
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isUrdu ? opt.ur : opt.en}
            </button>
          ))}
        </div>

        {branding.logoDataUrl && branding.logoPlacement === 'inside' && (
          <div className="flex items-center gap-3 pt-1">
            <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 whitespace-nowrap">
              {isUrdu ? 'لوگو سائز:' : 'Center Badge:'}
            </label>
            <input
              type="range"
              min={16}
              max={26}
              step={1}
              value={branding.logoSizePct}
              onChange={(e) =>
                onChange({ ...branding, logoSizePct: Number(e.target.value) || 22 })
              }
              className="flex-1 accent-emerald-700"
            />
            <span dir="ltr" className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums w-9 text-right">
              {branding.logoSizePct}%
            </span>
          </div>
        )}
      </div>

      {/* 2. Legal Disclaimer Text & Placement */}
      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
            <span>{isUrdu ? 'قانونی ڈسکلیمر عبارت' : 'Legal Disclaimer Text'}</span>
          </label>
          <span dir="ltr" className="text-[10px] font-mono text-slate-500 tabular-nums">
            {branding.disclaimerText.length}/360
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'inside', en: 'Inside QR Frame', ur: 'QR کارڈ کے اندر' },
              { id: 'below', en: 'Below QR Code', ur: 'QR کے نیچے' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDisclaimerPlacement(opt.id)}
              className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors whitespace-nowrap ${
                branding.disclaimerPlacement === opt.id
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isUrdu ? opt.ur : opt.en}
            </button>
          ))}
        </div>

        <textarea
          rows={compact ? 2 : 3}
          maxLength={360}
          value={branding.disclaimerText}
          onChange={(e) => onChange({ ...branding, disclaimerText: e.target.value })}
          placeholder={
            isUrdu
              ? 'مثلاً: اس QR سے بھیجی گئی فائلیں پرنٹ کے بعد خودکار حذف ہو جاتی ہیں...'
              : 'e.g. Files uploaded via this QR are strictly for printing and auto-deleted after pickup...'
          }
          className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {DISCLAIMER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  ...branding,
                  disclaimerText: isUrdu ? preset.textUr : preset.textEn,
                })
              }
              className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-[10px] font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap"
            >
              + {isUrdu ? preset.labelUr : preset.labelEn}
            </button>
          ))}
          {branding.disclaimerText.trim() && (
            <button
              type="button"
              onClick={() => onChange({ ...branding, disclaimerText: '' })}
              className="px-2 py-1 rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-[10px] font-semibold text-rose-700 dark:text-rose-300 whitespace-nowrap"
            >
              {isUrdu ? 'متن صاف کریں' : 'Clear Text'}
            </button>
          )}
        </div>

        {/* Disclaimer Font Style Picker */}
        <div className="pt-1 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isUrdu ? 'ڈسکلیمر فونٹ اسٹائل:' : 'Disclaimer Font Style:'}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {DISCLAIMER_FONT_STYLES.map((fontOpt) => {
              const active = branding.disclaimerFontStyle === fontOpt.id;
              return (
                <button
                  key={fontOpt.id}
                  type="button"
                  onClick={() => setDisclaimerFontStyle(fontOpt.id)}
                  className={`px-2 py-1.5 rounded-lg border text-[11px] transition-colors whitespace-nowrap ${
                    fontOpt.id === 'serif'
                      ? 'font-legal'
                      : fontOpt.id === 'bold'
                      ? 'font-bold'
                      : fontOpt.id === 'mono'
                      ? 'font-mono text-[10px]'
                      : 'font-sans font-semibold'
                  } ${
                    active
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isUrdu ? fontOpt.labelUr : fontOpt.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. QR Ink Color, Border Color Theme, PNG Option & Save */}
      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isUrdu ? 'QR کوڈ رنگ:' : 'QR Ink Color:'}
          </span>
          <div className="flex items-center gap-1.5">
            {QR_ACCENT_SWATCHES.map((swatch) => {
              const active = branding.qrColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  title={swatch.label}
                  aria-label={`QR Color ${swatch.label}`}
                  onClick={() => onChange({ ...branding, qrColor: swatch.hex })}
                  className={`w-6 h-6 rounded-md border flex items-center justify-center transition-transform ${
                    active
                      ? 'border-slate-900 dark:border-white scale-110 ring-2 ring-emerald-500/40'
                      : 'border-slate-300 dark:border-slate-700'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                >
                  {active && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            {isUrdu ? 'بارڈر کلر تھیم:' : 'Border Color Theme:'}
          </span>
          <div className="flex items-center gap-1.5">
            {BORDER_COLOR_THEMES.map((theme) => {
              const currentBorder = branding.borderColor || branding.qrColor;
              const active = currentBorder.toLowerCase() === theme.hex.toLowerCase();
              return (
                <button
                  key={theme.id}
                  type="button"
                  title={isUrdu ? theme.labelUr : theme.labelEn}
                  aria-label={`Border Theme ${theme.labelEn}`}
                  onClick={() => onChange({ ...branding, borderColor: theme.hex })}
                  className={`w-6 h-6 rounded-md border-2 bg-white dark:bg-slate-900 flex items-center justify-center transition-transform ${
                    active ? 'scale-110 ring-2 ring-emerald-500/40' : 'opacity-85 hover:opacity-100'
                  }`}
                  style={{ borderColor: theme.hex }}
                >
                  <span
                    className="w-3 h-3 rounded-[2px] flex items-center justify-center"
                    style={{ backgroundColor: theme.hex }}
                  >
                    {active && <Check className="w-2.5 h-2.5 text-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={branding.includeBrandingInPng}
            onChange={(e) =>
              onChange({ ...branding, includeBrandingInPng: e.target.checked })
            }
            className="rounded border-slate-300 dark:border-slate-700 text-emerald-700 focus:ring-emerald-600"
          />
          <span>
            {isUrdu
              ? 'ڈاؤن لوڈ PNG تصویر میں بھی لوگو اور ڈسکلیمر شامل کریں'
              : 'Include logo & disclaimer inside exported PNG download'}
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onSaveToServer}
            disabled={saving}
            className="flex-1 min-w-[140px] py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>
              {saving
                ? isUrdu
                  ? 'محفوظ ہو رہا ہے...'
                  : 'Saving Branding...'
                : savedNotice
                ? isUrdu
                  ? 'کاؤنٹر برانڈنگ محفوظ ہو گئی'
                  : 'Branding Saved for Counter'
                : isUrdu
                ? 'شاپ برانڈنگ محفوظ کریں'
                : 'Save Branding Settings'}
            </span>
          </button>

          {onOpenLivePreview && (
            <button
              type="button"
              onClick={onOpenLivePreview}
              className="py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{isUrdu ? 'لائیو پری ویو' : 'Live Preview'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
