import React, { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  computeTypographyScale,
  DEFAULT_MIN_FONT_SIZE_PX,
  MIN_ALLOWED_FONT_SIZE_PX,
  MAX_ALLOWED_FONT_SIZE_PX,
  JAMEEL_URDU_FONT_NAME,
} from '../services/typographyConfig';
import { Check, RotateCcw, Save, Type } from 'lucide-react';

interface TypographySettingsPanelProps {
  lang: 'ur' | 'en';
  portalDefaultMinPx?: number;
  onSaved?: (minFontSizePx: number) => void;
  variant?: 'modal' | 'admin';
}

const PRESET_SIZES = [14, 16, 18, 20, 22, 24] as const;

export const TypographySettingsPanel: React.FC<TypographySettingsPanelProps> = ({
  lang,
  portalDefaultMinPx,
  onSaved,
  variant = 'modal',
}) => {
  const isUrdu = lang === 'ur';
  const { typography, updateTypography, resetTypography } = useTheme();
  const [draftMinPx, setDraftMinPx] = useState<number>(typography.minFontSizePx);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setDraftMinPx(typography.minFontSizePx);
  }, [typography.minFontSizePx]);

  const previewScale = computeTypographyScale(draftMinPx);
  const hasUnsavedChanges = draftMinPx !== typography.minFontSizePx;
  const isAdminDark = variant === 'admin';

  const handleSave = () => {
    const saved = updateTypography({
      minFontSizePx: draftMinPx,
      enforceEnglishDigits: true,
    });
    onSaved?.(saved.minFontSizePx);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  };

  const handleReset = () => {
    const resetCfg = resetTypography(portalDefaultMinPx ?? DEFAULT_MIN_FONT_SIZE_PX);
    setDraftMinPx(resetCfg.minFontSizePx);
    onSaved?.(resetCfg.minFontSizePx);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2600);
  };

  return (
    <div className="space-y-5" dir={isUrdu ? 'rtl' : 'ltr'}>
      {/* Active System Standards Strip */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border ${
          isAdminDark
            ? 'bg-slate-950/80 border-slate-800 text-slate-200'
            : 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-slate-800 dark:text-slate-100'
        }`}
      >
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold opacity-75">
            {isUrdu ? 'مقرر کردہ اردو فونٹ (یکساں)' : 'Locked Urdu Font (Portal-Wide)'}
          </span>
          <span className="font-bold text-emerald-800 dark:text-emerald-300">
            {isUrdu ? `جمیل نوری نستعلیق (${JAMEEL_URDU_FONT_NAME})` : JAMEEL_URDU_FONT_NAME}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold opacity-75">
            {isUrdu ? 'ہندسوں کا فارمیٹ (تمام صفحات و پرنٹ)' : 'Number Formatting (All Views & Print)'}
          </span>
          <span className="font-bold font-mono text-emerald-800 dark:text-emerald-300" dir="ltr">
            0123456789 · Rs. 15,000 · 07-12-2026
          </span>
        </div>
      </div>

      {/* 1. Minimum Font Size Selector */}
      <div
        className={`p-4 rounded-xl border space-y-4 ${
          isAdminDark
            ? 'bg-slate-950/60 border-slate-800'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Type className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-bold text-slate-900 dark:text-white leading-snug">
                {isUrdu ? 'کم از کم فونٹ سائز (Minimum Font Size)' : 'Portal Minimum Font Size'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? 'پورٹل میں کوئی بھی تحریر، لیبل، فارم یا جدول اس حد سے چھوٹا نہیں ہوگا اور تمام ہیڈنگز تناسب سے خودکار بڑی ہوں گی۔'
                  : 'No text, label, form field, or table cell across the portal will render smaller than this floor. Headings scale automatically.'}
              </p>
            </div>
          </div>
          <div
            className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white font-mono font-bold shrink-0"
            dir="ltr"
          >
            {draftMinPx}px
          </div>
        </div>

        {/* Range Slider */}
        <div className="space-y-2">
          <input
            type="range"
            min={MIN_ALLOWED_FONT_SIZE_PX}
            max={MAX_ALLOWED_FONT_SIZE_PX}
            step={1}
            value={draftMinPx}
            onChange={(e) => setDraftMinPx(Number(e.target.value))}
            aria-label={isUrdu ? 'کم از کم فونٹ سائز منتخب کریں' : 'Select Minimum Font Size'}
            className="w-full accent-emerald-700 cursor-pointer h-2.5 rounded-lg"
          />
          <div className="flex items-center justify-between font-mono text-xs text-slate-500 dark:text-slate-400" dir="ltr">
            <span>{MIN_ALLOWED_FONT_SIZE_PX}px</span>
            <span>{DEFAULT_MIN_FONT_SIZE_PX}px (Default)</span>
            <span>{MAX_ALLOWED_FONT_SIZE_PX}px</span>
          </div>
        </div>

        {/* Quick Preset Buttons */}
        <div className="flex flex-wrap gap-2">
          {PRESET_SIZES.map((size) => {
            const active = draftMinPx === size;
            return (
              <button
                key={size}
                type="button"
                onClick={() => setDraftMinPx(size)}
                className={`px-3 py-1.5 rounded-lg border font-mono font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-emerald-700 border-emerald-700 text-white shadow-xs'
                    : isAdminDark
                    ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-emerald-500'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-emerald-600'
                }`}
                dir="ltr"
              >
                {size}px{size === DEFAULT_MIN_FONT_SIZE_PX ? (isUrdu ? ' (معیاری)' : ' (Default)') : ''}
              </button>
            );
          })}
        </div>

        {/* Auto-Computed Hierarchy Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          {[
            { labelUr: 'مین ہیڈنگ', labelEn: 'Page Title', px: previewScale.pageHeadingPx },
            { labelUr: 'سیکشن ہیڈنگ', labelEn: 'Section', px: previewScale.sectionHeadingPx },
            { labelUr: 'سب ہیڈنگ', labelEn: 'Sub Heading', px: previewScale.subHeadingPx },
            { labelUr: 'کارڈ عنوان', labelEn: 'Card Title', px: previewScale.cardTitlePx },
            { labelUr: 'عام تحریر', labelEn: 'Body Text', px: previewScale.normalTextPx },
            { labelUr: 'چھوٹے لیبل', labelEn: 'Small Labels', px: previewScale.smallLabelPx },
          ].map((item) => (
            <div
              key={item.labelEn}
              className={`px-2.5 py-2 rounded-lg border text-center ${
                isAdminDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
              }`}
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {isUrdu ? item.labelUr : item.labelEn}
              </div>
              <div className="font-mono font-bold text-emerald-700 dark:text-emerald-400" dir="ltr">
                {Math.round(item.px)}px
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Live Preview Card */}
      <div
        data-typography-preview="true"
        className={`p-5 rounded-xl border space-y-3.5 ${
          isAdminDark
            ? 'bg-slate-950 border-slate-700 text-slate-100'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100'
        }`}
        dir="rtl"
        style={{ fontFamily: "'Jameel Noori Nastaleeq', 'Plus Jakarta Sans', sans-serif" }}
      >
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
          <span
            className="font-bold text-emerald-700 dark:text-emerald-400"
            style={{ fontSize: `${previewScale.smallLabelPx}px` }}
          >
            {isUrdu ? 'لائیو پری ویو (Live Preview — جمیل نوری نستعلیق)' : 'Live Preview — Jameel Noori Nastaleeq'}
          </span>
          <span
            className="font-mono text-slate-500 dark:text-slate-400"
            dir="ltr"
            style={{ fontSize: `${Math.max(13, Math.min(16, previewScale.smallLabelPx))}px` }}
          >
            Min: {previewScale.minFontSizePx}px
          </span>
        </div>

        {/* Main Page Heading */}
        <div
          className="font-bold text-slate-900 dark:text-white"
          style={{ fontSize: `${previewScale.pageHeadingPx}px`, lineHeight: 1.45 }}
        >
          وثیقہ نویسی، رجسٹری احکام اور قانونی دستاویزات کا ڈیجیٹل پورٹل
        </div>

        {/* Section Heading */}
        <div
          className="font-bold text-emerald-800 dark:text-emerald-300"
          style={{ fontSize: `${previewScale.sectionHeadingPx}px`, lineHeight: 1.5 }}
        >
          فوری استعمال کی سہولیات اور دفتر مینجمنٹ سسٹم
        </div>

        {/* Sub Heading & Card Title */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div
              className="font-bold text-slate-900 dark:text-white"
              style={{ fontSize: `${previewScale.subHeadingPx}px`, lineHeight: 1.55 }}
            >
              ذیلی عنوان: اراضی و ریونیو ریکارڈ
            </div>
            <div
              className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5"
              style={{ fontSize: `${previewScale.cardTitlePx}px`, lineHeight: 1.55 }}
            >
              کارڈ عنوان: اسٹامپ ڈیوٹی و ٹیکس کیلکولیٹر
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
            <div
              className="font-semibold text-slate-700 dark:text-slate-200"
              style={{ fontSize: `${previewScale.smallLabelPx}px`, lineHeight: 1.65 }}
            >
              انگریزی ہندسوں کا نمونہ (Dates &amp; Invoices):
            </div>
            <div
              className="font-bold text-slate-900 dark:text-white"
              style={{ fontSize: `${previewScale.normalTextPx}px`, lineHeight: 1.65 }}
            >
              تاریخ: 07-12-2026 · رسید: Invoice No. 125 · کل رقم: Rs. 15,000
            </div>
          </div>
        </div>

        {/* Normal Text Example (User's exact sample paragraph) */}
        <p
          className="text-slate-700 dark:text-slate-200"
          style={{ fontSize: `${previewScale.normalTextPx}px`, lineHeight: 1.85 }}
        >
          بیع نامہ، ہبہ نامہ، مختار نامہ، کرایہ نامہ، اقرار نامے، رجسٹری احکام (ڈیڈ حکم)، اسٹامپ ڈیوٹی و ٹیکس کیلکولیٹر، شرعی وراثت اور اراضی پیمائش سمیت تمام قانونی و ریونیو دستاویزات کو معیاری اردو نستعلیق فونٹ اور فوری A4 پرنٹ کی سہولت کے ساتھ چند لمحوں میں تیار کریں۔
        </p>

        {/* Small Label Example (Floored at Minimum Font Size) */}
        <div
          className="text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800"
          style={{ fontSize: `${previewScale.smallLabelPx}px`, lineHeight: 1.65 }}
        >
          چھوٹا لیبل / فارم رہنمائی: شناختی کارڈ نمبر 35202-1234567-1 اور موبائل نمبر 0300-1234567 صرف انگریزی ہندسوں میں درج ہوں گے۔
        </div>
      </div>

      {/* 3. Save & Reset Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleReset}
          className={`px-4 py-2.5 rounded-xl border font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
            isAdminDark
              ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
          }`}
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span>{isUrdu ? 'ڈیفالٹ پر بحال کریں' : 'Reset to Default'}</span>
        </button>

        <div className="flex items-center gap-3">
          {savedToast && (
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
              <Check className="w-4 h-4" />
              <span>
                {isUrdu
                  ? 'تبدیلیاں پورے پورٹل پر لاگو ہو گئیں!'
                  : 'Applied across the entire portal!'}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4 shrink-0" />
            <span>
              {isUrdu
                ? hasUnsavedChanges
                  ? 'تبدیلیاں محفوظ اور لاگو کریں'
                  : 'محفوظ کریں'
                : hasUnsavedChanges
                ? 'Save & Apply Changes'
                : 'Save Changes'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
