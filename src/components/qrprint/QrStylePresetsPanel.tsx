import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Eye, Plus, RefreshCw, Trash2 } from 'lucide-react';
import {
  BORDER_COLOR_THEMES,
  BUILT_IN_QR_STYLE_PRESETS,
  DISCLAIMER_FONT_STYLES,
  QrBrandingConfig,
  QrStylePreset,
  getDisclaimerFontClass,
} from '../../utils/qrCustomizer';

interface QrStylePresetsPanelProps {
  isUrdu: boolean;
  branding: QrBrandingConfig;
  savedPresets: QrStylePreset[];
  onApplyPreset: (preset: QrStylePreset) => void;
  onSavePreset: (name: string, includeDisclaimerText: boolean) => Promise<void> | void;
  onUpdatePreset: (presetId: string, includeDisclaimerText: boolean) => Promise<void> | void;
  onDeletePreset: (presetId: string) => Promise<void> | void;
  onOpenLivePreview?: () => void;
  saving?: boolean;
  compact?: boolean;
}

export const QrStylePresetsPanel: React.FC<QrStylePresetsPanelProps> = ({
  isUrdu,
  branding,
  savedPresets,
  onApplyPreset,
  onSavePreset,
  onUpdatePreset,
  onDeletePreset,
  onOpenLivePreview,
  saving = false,
  compact = false,
}) => {
  const [presetName, setPresetName] = useState('');
  const [includeDisclaimerText, setIncludeDisclaimerText] = useState(false);
  const [justAppliedId, setJustAppliedId] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const activeBorderThemeLabel = useMemo(() => {
    const match = BORDER_COLOR_THEMES.find(
      (t) => t.hex.toLowerCase() === (branding.borderColor || branding.qrColor).toLowerCase()
    );
    return match ? (isUrdu ? match.labelUr : match.labelEn) : branding.borderColor;
  }, [branding.borderColor, branding.qrColor, isUrdu]);

  const activeFontLabel = useMemo(() => {
    const match = DISCLAIMER_FONT_STYLES.find((f) => f.id === branding.disclaimerFontStyle);
    return match ? (isUrdu ? match.labelUr : match.labelEn) : 'Clean Sans';
  }, [branding.disclaimerFontStyle, isUrdu]);

  const formatPlacement = (placement: QrStylePreset['logoPlacement']) => {
    if (placement === 'inside') return isUrdu ? 'لوگو QR کے اندر' : 'Logo Inside';
    if (placement === 'below') return isUrdu ? 'لوگو QR کے نیچے' : 'Logo Below';
    return isUrdu ? 'لوگو مخفی' : 'No Logo';
  };

  const formatDisclaimerPlacement = (placement: QrStylePreset['disclaimerPlacement']) =>
    placement === 'inside'
      ? isUrdu
        ? 'ڈسکلیمر اندر'
        : 'Text Inside'
      : isUrdu
      ? 'ڈسکلیمر نیچے'
      : 'Text Below';

  const formatFontLabel = (fontStyle: QrStylePreset['disclaimerFontStyle']) => {
    const found = DISCLAIMER_FONT_STYLES.find((f) => f.id === fontStyle);
    return found ? (isUrdu ? found.labelUr : found.labelEn) : fontStyle;
  };

  const formatBorderLabel = (hex: string) => {
    const found = BORDER_COLOR_THEMES.find((t) => t.hex.toLowerCase() === hex.toLowerCase());
    return found ? (isUrdu ? found.labelUr : found.labelEn) : hex.toUpperCase();
  };

  const isPresetMatchingCurrent = (preset: QrStylePreset) =>
    preset.logoPlacement === branding.logoPlacement &&
    preset.disclaimerPlacement === branding.disclaimerPlacement &&
    preset.disclaimerFontStyle === branding.disclaimerFontStyle &&
    preset.qrColor.toLowerCase() === branding.qrColor.toLowerCase() &&
    preset.borderColor.toLowerCase() === (branding.borderColor || branding.qrColor).toLowerCase();

  const handleSaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = presetName.trim();
    if (!cleaned) return;
    await onSavePreset(cleaned, includeDisclaimerText);
    setPresetName('');
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
  };

  const handleApply = (preset: QrStylePreset) => {
    onApplyPreset(preset);
    setJustAppliedId(preset.id);
    setTimeout(() => setJustAppliedId((cur) => (cur === preset.id ? null : cur)), 1800);
  };

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/80 ${
        compact ? 'p-3.5 space-y-3.5' : 'p-4 space-y-4'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Bookmark className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {isUrdu ? 'کیو آر اسٹائل پری سیٹس' : 'QR Style Presets'}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {isUrdu
                ? 'لوگو پوزیشن، ڈسکلیمر فونٹ اور بارڈر رنگ کے امتزاج محفوظ کریں'
                : 'Save & reuse logo placement, disclaimer fonts, and border color themes'}
            </p>
          </div>
        </div>
        {onOpenLivePreview && (
          <button
            type="button"
            onClick={onOpenLivePreview}
            className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Eye className="w-3 h-3 text-emerald-700 dark:text-emerald-400" />
            <span>{isUrdu ? 'لائیو پری ویو' : 'Preview'}</span>
          </button>
        )}
      </div>

      {/* Save Current Configuration Form */}
      <form
        onSubmit={handleSaveSubmit}
        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100">
            {isUrdu ? 'موجودہ اسٹائل محفوظ کریں' : 'Save Current Style Combination'}
          </span>
          <span
            className="w-4 h-4 rounded-sm border-2 shrink-0"
            style={{
              backgroundColor: branding.qrColor,
              borderColor: branding.borderColor || branding.qrColor,
            }}
            title={`${branding.qrColor} / ${branding.borderColor}`}
          />
        </div>

        <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
          <span>{formatPlacement(branding.logoPlacement)}</span>
          <span aria-hidden="true"> · </span>
          <span>{formatDisclaimerPlacement(branding.disclaimerPlacement)}</span>
          <span aria-hidden="true"> · </span>
          <span>{activeFontLabel}</span>
          <span aria-hidden="true"> · </span>
          <span>{activeBorderThemeLabel}</span>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <input
            type="text"
            maxLength={48}
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder={
              isUrdu
                ? 'پری سیٹ کا نام (مثلاً: کورٹ اسٹیمپ گرین)'
                : 'Preset name (e.g. Court Stamp Emerald)'
            }
            className="flex-1 min-w-[150px] px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
          />
          <button
            type="submit"
            disabled={saving || !presetName.trim()}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            {justSaved ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>
              {justSaved
                ? isUrdu
                  ? 'محفوظ ہو گیا'
                  : 'Saved'
                : isUrdu
                ? 'پری سیٹ محفوظ کریں'
                : 'Save Preset'}
            </span>
          </button>
        </div>

        {branding.disclaimerText.trim() && (
          <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeDisclaimerText}
              onChange={(e) => setIncludeDisclaimerText(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 text-emerald-700 focus:ring-emerald-600"
            />
            <span>
              {isUrdu
                ? 'موجودہ قانونی عبارت بھی اس پری سیٹ میں محفوظ کریں'
                : 'Also store current disclaimer text inside this preset'}
            </span>
          </label>
        )}
      </form>

      {/* User Saved Presets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 dark:text-slate-200">
          <span>{isUrdu ? 'آپ کے محفوظ کردہ پری سیٹس' : 'Saved Shop Presets'}</span>
          <span dir="ltr" className="font-mono text-[10px] text-slate-500 tabular-nums">
            {savedPresets.length}
          </span>
        </div>

        {savedPresets.length === 0 ? (
          <div className="p-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 text-center">
            {isUrdu
              ? 'ابھی کوئی ذاتی پری سیٹ محفوظ نہیں۔ اوپر نام لکھ کر موجودہ لوگو، فونٹ اور بارڈر اسٹائل محفوظ کریں۔'
              : 'No saved presets yet. Name your current logo, font & border style above to save it for future print jobs.'}
          </div>
        ) : (
          <div className="space-y-2">
            {savedPresets.map((preset) => {
              const isMatched = isPresetMatchingCurrent(preset);
              const isJustApplied = justAppliedId === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`p-2.5 rounded-lg border bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 transition-colors ${
                    isMatched
                      ? 'border-emerald-600 dark:border-emerald-500'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <div
                      className="w-7 h-7 rounded-md border-2 bg-white flex items-center justify-center shrink-0 mt-0.5"
                      style={{ borderColor: preset.borderColor }}
                    >
                      <div
                        className="w-3.5 h-3.5 rounded-[2px]"
                        style={{ backgroundColor: preset.qrColor }}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {preset.name}
                        </span>
                        {isMatched && (
                          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
                            {isUrdu ? '· فعال' : '· Active'}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                        <span>{formatPlacement(preset.logoPlacement)}</span>
                        <span aria-hidden="true"> · </span>
                        <span className={getDisclaimerFontClass(preset.disclaimerFontStyle)}>
                          {formatFontLabel(preset.disclaimerFontStyle)}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span>{formatBorderLabel(preset.borderColor)}</span>
                      </div>
                      {preset.disclaimerText && (
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          “{preset.disclaimerText}”
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApply(preset)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                        isJustApplied || isMatched
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-emerald-700 hover:text-white text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {(isJustApplied || isMatched) && <Check className="w-3 h-3" />}
                      <span>
                        {isJustApplied
                          ? isUrdu
                            ? 'لاگو ہو گیا'
                            : 'Applied'
                          : isMatched
                          ? isUrdu
                            ? 'فعال'
                            : 'Active'
                          : isUrdu
                          ? 'لاگو کریں'
                          : 'Apply'}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdatePreset(preset.id, Boolean(preset.disclaimerText))}
                      title={
                        isUrdu
                          ? 'موجودہ سیٹنگز کے ساتھ اپ ڈیٹ کریں'
                          : 'Overwrite with current style'
                      }
                      aria-label={`Update ${preset.name}`}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePreset(preset.id)}
                      title={isUrdu ? 'پری سیٹ حذف کریں' : 'Delete preset'}
                      aria-label={`Delete ${preset.name}`}
                      className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Curated Starter Presets */}
      <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
          {isUrdu ? 'تیار اسٹائل تھیمز' : 'Quick Starter Themes'}
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {BUILT_IN_QR_STYLE_PRESETS.map((preset) => {
            const isMatched = isPresetMatchingCurrent(preset);
            const isJustApplied = justAppliedId === preset.id;
            return (
              <div
                key={preset.id}
                className={`p-2 rounded-lg border bg-white dark:bg-slate-900 flex items-center justify-between gap-2 ${
                  isMatched
                    ? 'border-emerald-600 dark:border-emerald-500'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-6 h-6 rounded-md border-2 bg-white flex items-center justify-center shrink-0"
                    style={{ borderColor: preset.borderColor }}
                  >
                    <div
                      className="w-3 h-3 rounded-[2px]"
                      style={{ backgroundColor: preset.qrColor }}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-900 dark:text-white truncate">
                      {preset.name}
                    </div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      <span>{formatPlacement(preset.logoPlacement)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatFontLabel(preset.disclaimerFontStyle)}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatBorderLabel(preset.borderColor)}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleApply(preset)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                    isJustApplied || isMatched
                      ? 'bg-emerald-700 text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-emerald-700 hover:text-white text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {(isJustApplied || isMatched) && <Check className="w-3 h-3" />}
                  <span>
                    {isJustApplied
                      ? isUrdu
                        ? 'لاگو ہو گیا'
                        : 'Applied'
                      : isMatched
                      ? isUrdu
                        ? 'فعال'
                        : 'Active'
                      : isUrdu
                      ? 'لاگو کریں'
                      : 'Apply'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
