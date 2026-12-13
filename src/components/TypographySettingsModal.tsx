import React, { useEffect } from 'react';
import { Type, X } from 'lucide-react';
import { TypographySettingsPanel } from './TypographySettingsPanel';

interface TypographySettingsModalProps {
  open: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  portalDefaultMinPx?: number;
}

export const TypographySettingsModal: React.FC<TypographySettingsModalProps> = ({
  open,
  onClose,
  lang,
  portalDefaultMinPx,
}) => {
  const isUrdu = lang === 'ur';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/65 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="typography-settings-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        dir={isUrdu ? 'rtl' : 'ltr'}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Type className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="typography-settings-modal-title"
                className="font-bold text-slate-900 dark:text-white leading-snug truncate"
              >
                {isUrdu
                  ? 'فونٹ اور ٹائپوگرافی سیٹنگز (Global Typography)'
                  : 'Global Font & Typography Settings'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {isUrdu
                  ? 'جمیل نوری نستعلیق، کم از کم فونٹ سائز اور انگریزی ہندسوں کا پورٹل بھر نظام'
                  : 'Jameel Noori Nastaleeq, Minimum Font Size & English Digits Portal-Wide'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close'}
            className="w-9 h-9 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 inline-flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          <TypographySettingsPanel
            lang={lang}
            portalDefaultMinPx={portalDefaultMinPx}
            variant="modal"
          />
        </div>
      </div>
    </div>
  );
};
