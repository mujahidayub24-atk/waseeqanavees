import React, { useState, useEffect } from 'react';
import {
  PrintSettings,
  PrintMarginPreset,
  PrintPaperSize,
  PrintTemplateStyle,
} from '../../types';
import { DEFAULT_PRINT_SETTINGS } from '../../services/storage';
import {
  X,
  SlidersHorizontal,
  FileText,
  ShieldCheck,
  RotateCcw,
  Check,
  Stamp,
  Maximize2,
  QrCode,
  Ruler,
  Fingerprint,
  Layers,
} from 'lucide-react';

interface PrintSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PrintSettings;
  onSaveSettings: (newSettings: PrintSettings) => void;
  onApplyToAllCategories?: (newSettings: PrintSettings) => void;
  lang: 'ur' | 'en';
  categoryLabel?: string;
}

const MARGIN_PRESETS: Record<
  Exclude<PrintMarginPreset, 'custom'>,
  { top: number; bottom: number; left: number; right: number; labelEn: string; labelUr: string; descEn: string; descUr: string }
> = {
  standard: {
    top: 18,
    bottom: 18,
    left: 18,
    right: 18,
    labelEn: 'Standard Margins',
    labelUr: 'معیاری حاشیہ',
    descEn: '18 mm balanced border',
    descUr: '18 ملی میٹر متوازن حاشیہ',
  },
  stamp_paper: {
    top: 85,
    bottom: 15,
    left: 18,
    right: 18,
    labelEn: 'E-Stamp / Stamp Paper / Pad',
    labelUr: 'ای اسٹامپ / اسٹامپ پیپر / لیٹر ہیڈ',
    descEn: '85 mm Page 1 · 18 mm Page 2+',
    descUr: 'صفحہ اول 85mm · اگلے صفحات 18mm',
  },
  narrow: {
    top: 10,
    bottom: 10,
    left: 10,
    right: 10,
    labelEn: 'Compact / Narrow',
    labelUr: 'کم حاشیہ (زیادہ متن)',
    descEn: '10 mm tight layout',
    descUr: '10 ملی میٹر تنگ حاشیہ',
  },
};

export const PrintSettingsModal: React.FC<PrintSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onApplyToAllCategories,
  lang,
  categoryLabel,
}) => {
  const isUrdu = lang === 'ur';
  const [draft, setDraft] = useState<PrintSettings>({ ...settings });

  useEffect(() => {
    if (isOpen) {
      setDraft({ ...settings });
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handlePresetSelect = (preset: Exclude<PrintMarginPreset, 'custom'>) => {
    const p = MARGIN_PRESETS[preset];
    setDraft((prev) => ({
      ...prev,
      marginPreset: preset,
      marginTop: p.top,
      marginBottom: p.bottom,
      marginLeft: p.left,
      marginRight: p.right,
    }));
  };

  const handleCustomMarginChange = (
    key: 'marginTop' | 'marginBottom' | 'marginLeft' | 'marginRight',
    rawVal: string
  ) => {
    const maxMap: Record<'marginTop' | 'marginBottom' | 'marginLeft' | 'marginRight', number> = {
      marginTop: 140,
      marginBottom: 80,
      marginLeft: 50,
      marginRight: 50,
    };
    const parsed = Number(rawVal);
    const num = Number.isFinite(parsed)
      ? Math.max(5, Math.min(maxMap[key], Math.round(parsed)))
      : 18;
    setDraft((prev) => ({
      ...prev,
      marginPreset: 'custom',
      [key]: num,
    }));
  };

  const handleTemplateSelect = (templateStyle: PrintTemplateStyle) => {
    setDraft((prev) => ({ ...prev, templateStyle }));
  };

  const handlePaperSelect = (paperSize: PrintPaperSize) => {
    setDraft((prev) => ({ ...prev, paperSize }));
  };

  const handleReset = () => {
    setDraft({ ...DEFAULT_PRINT_SETTINGS });
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(draft);
    onClose();
  };

  // Visual preview box ratios
  const pageHeightMm = draft.paperSize === 'legal' ? 356 : 297;
  const pageWidthMm = draft.paperSize === 'legal' ? 216 : 210;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-150 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-settings-title"
    >
      <form
        onSubmit={handleApply}
        dir={isUrdu ? 'rtl' : 'ltr'}
        className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-gray-900 dark:text-white ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between bg-[#F9FAFB] dark:bg-slate-900/95 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 id="print-settings-title" className="font-bold text-base text-gray-900 dark:text-white font-serif">
                {categoryLabel
                  ? isUrdu
                    ? `پیج سیٹ اپ: ${categoryLabel}`
                    : `Page Setup: ${categoryLabel}`
                  : isUrdu
                  ? 'پرنٹ اور پیج سیٹ اپ (Page Setup)'
                  : 'Print & Page Setup'}
              </h3>
              <p className="text-xs text-gray-600 dark:text-slate-400">
                {categoryLabel
                  ? isUrdu
                    ? 'اس کیٹیگری کے لیے حاشیہ، کاغذ سائز، واٹر مارک اور انداز سیٹ کریں'
                    : 'Configure page margins, paper size, watermark & layout for this category'
                  : isUrdu
                  ? 'کاغذ کے حاشیہ، واٹر مارک اور نجی دستاویز کا انداز ترتیب دیں'
                  : 'Configure watermark, page margins, paper size, and private layout style'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close print settings'}
            className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-amber-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-6">
          {/* 1. Document Template Style (Official vs Standard) */}
          <div className="space-y-2.5">
            <label className="text-xs font-bold text-gray-800 dark:text-slate-200 block">
              {isUrdu ? '1. دستاویز کا ٹیمپلیٹ انداز (Document Template)' : '1. Document Template Style'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTemplateSelect('official')}
                className={`p-3.5 rounded-xl border text-start transition-all flex items-start gap-3 focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  draft.templateStyle === 'official'
                    ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500 text-gray-900 dark:text-white shadow-xs'
                    : 'bg-[#F9FAFB] dark:bg-slate-950 border-[#E5E7EB] dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="p-2 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-400 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">
                      {isUrdu ? 'چیمبر ہیڈر اسٹائل (Header)' : 'Private Chamber Header Style'}
                    </span>
                    {draft.templateStyle === 'official' && (
                      <Check className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {isUrdu
                      ? 'وثیقہ نویس لوگو، سیریل نمبر اور گواہان/چیمبر تصدیقی بلاک کے ساتھ'
                      : 'Includes DEED WRITER crest, serial border & witness attestation block'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleTemplateSelect('standard')}
                className={`p-3.5 rounded-xl border text-start transition-all flex items-start gap-3 focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  draft.templateStyle === 'standard'
                    ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500 text-gray-900 dark:text-white shadow-xs'
                    : 'bg-[#F9FAFB] dark:bg-slate-950 border-[#E5E7EB] dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="p-2 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">
                      {isUrdu ? 'معیاری سادہ اسٹائل (Standard)' : 'Standard Clean Layout'}
                    </span>
                    {draft.templateStyle === 'standard' && (
                      <Check className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-gray-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {isUrdu
                      ? 'سادہ اور صاف متن، نجی لیٹر ہیڈ یا سادہ کاغذ پر پرنٹ کے لیے موزوں'
                      : 'Minimal header without crest, ideal for plain paper or custom letterhead'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* 2. Paper Size & PDF Watermark Toggle Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Paper Size */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-800 dark:text-slate-200 block">
                {isUrdu ? '2. کاغذ کا سائز (Paper Size)' : '2. Paper Size'}
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#E5E7EB] dark:bg-slate-800 rounded-xl border border-gray-300 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => handlePaperSelect('a4')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    draft.paperSize === 'a4'
                      ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-xs'
                      : 'text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <div>A4</div>
                  <div className="text-[10px] font-mono tabular-nums text-gray-500 dark:text-slate-400">
                    210 × 297 mm
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handlePaperSelect('legal')}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    draft.paperSize === 'legal'
                      ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-xs'
                      : 'text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <div>Legal / Bond</div>
                  <div className="text-[10px] font-mono tabular-nums text-gray-500 dark:text-slate-400">
                    216 × 356 mm
                  </div>
                </button>
              </div>
            </div>

            {/* PDF Watermark Toggle */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-800 dark:text-slate-200 block">
                {isUrdu ? '3. پی ڈی ایف واٹر مارک (Watermark)' : '3. PDF & Print Watermark'}
              </label>
              <button
                type="button"
                role="switch"
                aria-checked={draft.showWatermark}
                onClick={() => setDraft((prev) => ({ ...prev, showWatermark: !prev.showWatermark }))}
                className={`w-full p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors focus-visible:outline-2 focus-visible:outline-amber-500 ${
                  draft.showWatermark
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 text-gray-900 dark:text-white'
                    : 'bg-[#F9FAFB] dark:bg-slate-950 border-[#E5E7EB] dark:border-slate-800 text-gray-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 text-start">
                  <Stamp className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                  <div>
                    <div className="text-xs font-bold">
                      {isUrdu ? 'نجی چیمبر واٹر مارک' : 'Chamber Seal Watermark'}
                    </div>
                    <div className="text-[11px] text-gray-600 dark:text-slate-400">
                      {draft.showWatermark
                        ? isUrdu
                          ? 'فعال (صفحے کے پس منظر میں مہر)'
                          : 'Enabled behind document text'
                        : isUrdu
                        ? 'بند (سادہ پرنٹ کے لیے صاف)'
                        : 'Disabled for plain clean print'}
                    </div>
                  </div>
                </div>

                {/* Switch pill */}
                <span
                  aria-hidden="true"
                  className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    draft.showWatermark ? 'bg-emerald-600 justify-end' : 'bg-gray-300 dark:bg-slate-700 justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </span>
              </button>
            </div>
          </div>

          {/* 4. Page Margin Presets & Custom MM Inputs */}
          <div className="space-y-3 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>{isUrdu ? '4. کاغذ کے حاشیے (Page Margins in mm)' : '4. Page Margins (mm)'}</span>
              </label>
              <span className="text-[11px] font-mono tabular-nums text-gray-600 dark:text-slate-400">
                T:{draft.marginTop} · B:{draft.marginBottom} · L:{draft.marginLeft} · R:{draft.marginRight} mm
              </span>
            </div>

            {/* Preset Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Object.keys(MARGIN_PRESETS) as Array<Exclude<PrintMarginPreset, 'custom'>>).map((key) => {
                const preset = MARGIN_PRESETS[key];
                const isActive = draft.marginPreset === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handlePresetSelect(key)}
                    className={`p-2.5 rounded-xl border text-start transition-all ${
                      isActive
                        ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-500 text-gray-900 dark:text-white'
                        : 'bg-[#F9FAFB] dark:bg-slate-950 border-[#E5E7EB] dark:border-slate-800 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold">{isUrdu ? preset.labelUr : preset.labelEn}</div>
                    <div className="text-[11px] text-gray-600 dark:text-slate-400 mt-0.5">
                      {isUrdu ? preset.descUr : preset.descEn}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Numeric inputs + Visual Proportion Indicator */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-1">
              <div className="sm:col-span-8 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'اوپری حاشیہ (Top mm)' : 'Top Margin (mm)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={140}
                    value={draft.marginTop}
                    onChange={(e) => handleCustomMarginChange('marginTop', e.target.value)}
                    className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-mono tabular-nums text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'نچلا حاشیہ (Bottom mm)' : 'Bottom Margin (mm)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={80}
                    value={draft.marginBottom}
                    onChange={(e) => handleCustomMarginChange('marginBottom', e.target.value)}
                    className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-mono tabular-nums text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'بایاں حاشیہ (Left mm)' : 'Left Margin (mm)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={draft.marginLeft}
                    onChange={(e) => handleCustomMarginChange('marginLeft', e.target.value)}
                    className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-mono tabular-nums text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'دایاں حاشیہ (Right mm)' : 'Right Margin (mm)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={draft.marginRight}
                    onChange={(e) => handleCustomMarginChange('marginRight', e.target.value)}
                    className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-mono tabular-nums text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Miniature Page Margin Diagram */}
              <div className="sm:col-span-4 flex flex-col items-center justify-center p-3 rounded-xl bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800">
                <div
                  className="bg-white dark:bg-slate-800 border border-gray-400 dark:border-slate-600 shadow-xs relative flex flex-col justify-between overflow-hidden"
                  style={{
                    width: '84px',
                    height: draft.paperSize === 'legal' ? '138px' : '118px',
                    paddingTop: `${(draft.marginTop / pageHeightMm) * 100}%`,
                    paddingBottom: `${(draft.marginBottom / pageHeightMm) * 100}%`,
                    paddingLeft: `${(draft.marginLeft / pageWidthMm) * 100}%`,
                    paddingRight: `${(draft.marginRight / pageWidthMm) * 100}%`,
                  }}
                >
                  {draft.marginTop >= 50 && (
                    <div
                      className="absolute top-0 inset-x-0 bg-emerald-500/15 border-b border-dashed border-emerald-600/60 flex items-center justify-center text-[7px] font-mono text-emerald-800 dark:text-emerald-300"
                      style={{ height: `${(draft.marginTop / pageHeightMm) * 100}%` }}
                    >
                      Header
                    </div>
                  )}
                  <div className="w-full h-full border border-dashed border-amber-500/70 bg-amber-50/40 dark:bg-amber-500/10 flex flex-col items-center justify-center p-1 gap-1 relative">
                    {draft.templateStyle === 'official' && (
                      <div className="w-full h-1.5 bg-gray-800 dark:bg-slate-300 rounded-xs opacity-60" />
                    )}
                    <div className="w-full h-1 bg-gray-400 rounded-xs opacity-50" />
                    <div className="w-4/5 h-1 bg-gray-400 rounded-xs opacity-50" />
                    <div className="w-full h-1 bg-gray-400 rounded-xs opacity-50" />
                    {draft.showQrCode !== false && (
                      <div className="absolute bottom-1 end-1 w-2.5 h-2.5 bg-slate-900 dark:bg-white rounded-[1px]" />
                    )}
                  </div>
                </div>
                <span className="text-[10px] font-mono tabular-nums text-gray-600 dark:text-slate-400 mt-2">
                  {draft.paperSize.toUpperCase()} ({pageWidthMm}×{pageHeightMm}mm)
                </span>
              </div>
            </div>

            {/* Top Header Fine-Tune Slider */}
            <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <Ruler className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    {isUrdu
                      ? 'اوپری ہیڈر / لیٹر ہیڈ کیلیبریشن سلائیڈر (Top Offset)'
                      : 'Top Header / Letterhead Offset Calibration'}
                  </span>
                </span>
                <span className="text-xs font-mono font-bold tabular-nums text-emerald-800 dark:text-emerald-300">
                  {draft.marginTop} mm ({(draft.marginTop / 25.4).toFixed(2)} in)
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={130}
                step={1}
                value={draft.marginTop}
                onChange={(e) => handleCustomMarginChange('marginTop', e.target.value)}
                className="w-full accent-emerald-600 cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>{isUrdu ? 'سادہ A4 (18mm)' : 'Plain A4 (18mm)'}</span>
                <span>{isUrdu ? 'پیڈ / لیٹر ہیڈ (85mm)' : 'Letterhead Pad (85mm)'}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      showStampCalibrationGuide: !prev.showStampCalibrationGuide,
                    }))
                  }
                  className={`px-2 py-0.5 rounded border text-[10px] font-semibold transition-colors ${
                    draft.showStampCalibrationGuide
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {isUrdu ? 'پری ویو گائیڈ لائن' : 'Preview Ruler Guide'}
                </button>
              </div>
            </div>
          </div>

          {/* 5. QR Verification Badge Settings */}
          <div className="space-y-3 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>
                  {isUrdu
                    ? '5. دستاویز کی تصدیق کے لیے QR کوڈ (QR Verification)'
                    : '5. Deed Verification QR Code'}
                </span>
              </label>

              <button
                type="button"
                role="switch"
                aria-checked={draft.showQrCode !== false}
                onClick={() =>
                  setDraft((prev) => ({ ...prev, showQrCode: prev.showQrCode === false ? true : false }))
                }
                className={`px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                  draft.showQrCode !== false
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                {draft.showQrCode !== false
                  ? isUrdu
                    ? 'QR فعال ہے'
                    : 'QR Enabled'
                  : isUrdu
                  ? 'QR بند ہے'
                  : 'QR Hidden'}
              </button>
            </div>

            {draft.showQrCode !== false && (
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { key: 'top-end', labelEn: 'Top Corner', labelUr: 'اوپر کونے میں' },
                    { key: 'bottom-end', labelEn: 'Bottom Corner', labelUr: 'نیچے دائیں/بائیں' },
                    { key: 'bottom-start', labelEn: 'Bottom Opposite', labelUr: 'نیچے مخالف کونے میں' },
                  ] as const
                ).map((pos) => (
                  <button
                    key={pos.key}
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, qrPosition: pos.key }))}
                    className={`py-2 px-2.5 rounded-xl border text-[11px] font-semibold transition-colors ${
                      (draft.qrPosition || 'bottom-end') === pos.key
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-emerald-900 dark:text-emerald-200'
                        : 'bg-[#F9FAFB] dark:bg-slate-950 border-[#E5E7EB] dark:border-slate-800 text-gray-700 dark:text-slate-300'
                    }`}
                  >
                    {isUrdu ? pos.labelUr : pos.labelEn}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 6. Party & Witness Execution Boxes (Signatures, Thumb Impressions & Photos) */}
          <div className="space-y-2.5 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-gray-800 dark:text-slate-200 flex items-center gap-1.5">
                <Fingerprint className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                <span>
                  {isUrdu
                    ? '6. فریقین و گواہان کے دستخط، انگوٹھا اور تصویر کے خانے'
                    : '6. Party & Witness Signature / Thumb / Photo Boxes'}
                </span>
              </label>

              <button
                type="button"
                role="switch"
                aria-checked={Boolean(draft.includeExecutionBoxes)}
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    includeExecutionBoxes: !prev.includeExecutionBoxes,
                  }))
                }
                className={`w-full max-w-[140px] py-1.5 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                  draft.includeExecutionBoxes
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'
                }`}
              >
                {draft.includeExecutionBoxes
                  ? isUrdu
                    ? 'باکس فعال ہیں'
                    : 'Boxes Enabled'
                  : isUrdu
                  ? 'بند ہیں'
                  : 'Disabled'}
              </button>
            </div>
            <p className="text-[11px] text-gray-600 dark:text-slate-400 leading-relaxed">
              {isUrdu
                ? 'پرنٹ و پی ڈی ایف کے آخر میں فریق اول، فریق دوم اور دو گواہان کے لیے دستخط، انگوٹھے کے نشان اور پاسپورٹ سائز تصویر کے باقاعدہ خانے شامل کرتا ہے۔'
                : 'Appends court-ready execution boxes for First Party, Second Party & two Witnesses (Signature, Thumb Impression & Photo slots) to print and PDF output.'}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-[#E5E7EB] dark:border-slate-800 bg-[#F9FAFB] dark:bg-slate-900/95 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ڈیفالٹ بحال کریں' : 'Reset Defaults'}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              {isUrdu ? 'منسوخ' : 'Cancel'}
            </button>
            {onApplyToAllCategories && (
              <button
                type="button"
                onClick={() => {
                  onApplyToAllCategories(draft);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'تمام کیٹیگریز پر لاگو کریں' : 'Apply to All Categories'}</span>
              </button>
            )}
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Check className="w-4 h-4" />
              <span>
                {categoryLabel
                  ? isUrdu
                    ? 'اس کیٹیگری پر لاگو کریں'
                    : 'Save for Category'
                  : isUrdu
                  ? 'ترتیبات لاگو کریں'
                  : 'Apply Settings'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
