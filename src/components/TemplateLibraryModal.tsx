import React from 'react';
import { Category, Subcategory, LegalFormTemplate } from '../types';
import { TemplateLibraryCatalog } from './TemplateLibraryCatalog';
import { Library, X } from 'lucide-react';

interface TemplateLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  templates: LegalFormTemplate[];
  categories: Category[];
  subcategories: Subcategory[];
  lang: 'ur' | 'en';
  selectedTemplateId?: string | null;
  canSelectDraft?: boolean;
  lockedMessage?: string;
  onSelectTemplate: (
    template: LegalFormTemplate,
    category: Category,
    subcategory: Subcategory
  ) => void;
}

export const TemplateLibraryModal: React.FC<TemplateLibraryModalProps> = ({
  isOpen,
  onClose,
  templates,
  categories,
  subcategories,
  lang,
  selectedTemplateId,
  canSelectDraft = true,
  lockedMessage,
  onSelectTemplate,
}) => {
  if (!isOpen) return null;
  const isUrdu = lang === 'ur';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-7xl bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <Library className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-serif truncate">
                {isUrdu
                  ? 'پری ڈیفائنڈ دستاویزات ٹیمپلیٹ لائبریری'
                  : 'Predefined Document Template Library'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {isUrdu
                  ? 'کسی بھی معاہدے یا اقرار نامے کا انتخاب کریں — ڈرافٹنگ انٹرفیس خودکار متعلقہ ڈائنامک فیلڈز سے پُر ہو جائے گا۔'
                  : 'Select any predefined template to automatically populate the drafting interface with its dynamic variable fields.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors shrink-0"
            aria-label={isUrdu ? 'بند کریں' : 'Close Template Library'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Catalog Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          <TemplateLibraryCatalog
            templates={templates}
            categories={categories}
            subcategories={subcategories}
            lang={lang}
            canSelectDraft={canSelectDraft}
            lockedMessage={lockedMessage}
            selectedTemplateId={selectedTemplateId}
            compact
            onSelectTemplate={(tpl, cat, sub) => {
              onSelectTemplate(tpl, cat, sub);
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
