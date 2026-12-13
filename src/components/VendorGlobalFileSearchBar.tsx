import React, { useEffect, useMemo, useRef, useState } from 'react';
import { User } from '../types';
import { StorageService } from '../services/storage';
import {
  DEED_HUKAM_DIRECT_FILES,
  REVENUE_HUB_CATEGORIES,
  REVENUE_HUB_FILES,
  RevenueHubModuleMode,
} from '../data/revenueHubCatalog';
import { CalculatorTabId } from './calculator/RevenueCalculatorWorkspace';
import { FileSignature, FileText, FolderOpen, Search, X } from 'lucide-react';

interface VendorGlobalFileSearchBarProps {
  currentUser: User;
  lang: 'ur' | 'en';
  onOpenHubFile: (page: string) => void;
  onOpenCalculator: (initialTab?: CalculatorTabId) => void;
  onOpenSurveyCalculator: () => void;
  onOpenLegalDraft: (templateId: string, categoryId?: string, subcategoryId?: string) => void;
}

interface SearchResultEntry {
  id: string;
  kind: 'deed' | 'hub' | 'draft';
  titleUr: string;
  titleEn: string;
  categoryUr: string;
  categoryEn: string;
  searchBlob: string;
  page?: string;
  mode?: RevenueHubModuleMode;
  calculatorTab?: CalculatorTabId;
  templateId?: string;
  categoryId?: string;
  subcategoryId?: string;
}

export const VendorGlobalFileSearchBar: React.FC<VendorGlobalFileSearchBarProps> = ({
  currentUser,
  lang,
  onOpenHubFile,
  onOpenCalculator,
  onOpenSurveyCalculator,
  onOpenLegalDraft,
}) => {
  const isUrdu = lang === 'ur';
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const allEntries = useMemo<SearchResultEntry[]>(() => {
    const fileOverrides = StorageService.getHubFileCategoryOverrides();
    const fileStatusMap = StorageService.getHubFileStatusMap();
    const catStatusMap = StorageService.getHubCategoryStatusMap();
    const categories = StorageService.getCategories();
    const getHubCatLabel = (catKey: string) => {
      const meta = REVENUE_HUB_CATEGORIES.find((c) => c.key === catKey);
      return {
        ur: meta?.titleUr || catKey,
        en: meta?.titleEn || catKey,
      };
    };

    const results: SearchResultEntry[] = [];

    // 1. All 6 Deed Hukam Direct Files
    for (const d of DEED_HUKAM_DIRECT_FILES) {
      results.push({
        id: `deed-${d.formId}`,
        kind: 'deed',
        titleUr: d.titleUr,
        titleEn: d.titleEn,
        categoryUr: 'ڈیڈ حکم (رجسٹری احکام)',
        categoryEn: 'Deed Hukam (Registry Orders)',
        searchBlob: `${d.titleUr} ${d.titleEn} ${d.badgeUr} ${d.badgeEn} ${d.descriptionUr} ${(d.keywords || []).join(' ')}`.toLowerCase(),
        page: d.page,
        mode: 'iframe',
      });
    }

    // 2. All active Portal Hub Files across Categories 1-9
    for (const f of REVENUE_HUB_FILES) {
      if (f.category === 'deed') continue;
      const fst = fileStatusMap[f.page];
      if (fst && fst !== 'active') continue;
      const effectiveCat = fileOverrides[f.page] || f.category;
      const cst = catStatusMap[effectiveCat];
      if (cst && cst !== 'active') continue;
      const catLabel = getHubCatLabel(effectiveCat);
      results.push({
        id: `hub-${f.page}`,
        kind: 'hub',
        titleUr: f.titleUr,
        titleEn: f.titleEn,
        categoryUr: catLabel.ur,
        categoryEn: catLabel.en,
        searchBlob: `${f.titleUr} ${f.titleEn} ${f.badgeUr} ${f.badgeEn} ${catLabel.ur} ${catLabel.en} ${(f.keywords || []).join(' ')}`.toLowerCase(),
        page: f.page,
        mode: f.mode,
        calculatorTab: f.calculatorTab,
      });
    }

    // 3. All visible Legal Draft Templates across all categories
    const visibleTemplates = StorageService.getVisibleTemplatesForViewer(currentUser);
    for (const tpl of visibleTemplates) {
      const cat = categories.find((c) => c.id === tpl.category_id);
      const catUr = cat?.name_ur || cat?.name || 'قانونی ڈرافٹ';
      const catEn = cat?.name || 'Legal Draft';
      results.push({
        id: `draft-${tpl.id}`,
        kind: 'draft',
        titleUr: tpl.title_ur || tpl.title,
        titleEn: tpl.title,
        categoryUr: catUr,
        categoryEn: catEn,
        searchBlob: `${tpl.title_ur || ''} ${tpl.title} ${tpl.description || ''} ${catUr} ${catEn}`.toLowerCase(),
        templateId: tpl.id,
        categoryId: tpl.category_id,
        subcategoryId: tpl.subcategory_id,
      });
    }

    return results;
  }, [currentUser]);

  const normalizedQuery = query.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!normalizedQuery) return allEntries.slice(0, 18);
    return allEntries.filter((entry) => entry.searchBlob.includes(normalizedQuery)).slice(0, 30);
  }, [allEntries, normalizedQuery]);

  const handleSelectEntry = (entry: SearchResultEntry) => {
    setOpen(false);
    setQuery('');
    if (entry.kind === 'draft' && entry.templateId) {
      onOpenLegalDraft(entry.templateId, entry.categoryId, entry.subcategoryId);
      return;
    }
    if (entry.mode === 'calculator' || entry.page?.startsWith('calculator.html')) {
      onOpenCalculator(entry.calculatorTab || 'tab-tax');
      return;
    }
    if (entry.mode === 'survey_calc' || entry.page?.startsWith('land_survey_calculator.html')) {
      onOpenSurveyCalculator();
      return;
    }
    if (entry.page) {
      onOpenHubFile(entry.page);
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center">
      <div className="relative w-full">
        <Search className="w-3.5 h-3.5 text-amber-300 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder={
            isUrdu
              ? `تمام کیٹیگریز و فائلیں تلاش کریں (${allEntries.length})...`
              : `Search all categories & files (${allEntries.length})...`
          }
          aria-label={isUrdu ? 'تمام کیٹیگریز کی فائلیں براہِ راست تلاش کریں' : 'Direct Search All Categories & Files'}
          className="w-full h-8 ps-8 pe-7 rounded-lg bg-emerald-950/85 border border-amber-300/45 focus:border-amber-300 text-xs text-white placeholder:text-emerald-200/80 focus:outline-none shadow-inner"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label={isUrdu ? 'صاف کریں' : 'Clear'}
            className="absolute end-2.5 top-1/2 -translate-y-1/2 text-emerald-200 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        {open && (
          <div className="absolute end-0 start-0 sm:start-auto sm:w-96 top-full mt-2 bg-slate-900 border border-amber-400/45 rounded-xl shadow-2xl z-50 overflow-hidden">
            <div className="px-3 py-2 bg-emerald-950 border-b border-emerald-800 flex items-center justify-between gap-2 text-[11px]">
              <span className="font-extrabold text-amber-300 truncate">
                {isUrdu ? 'وینڈر براہِ راست تمام فائلیں تلاش' : 'Vendor Direct All-Files Search'}
              </span>
              <span className="font-mono text-emerald-300 shrink-0">
                {normalizedQuery
                  ? `${matches.length} ${isUrdu ? 'نتائج' : 'matches'}`
                  : `${allEntries.length} ${isUrdu ? 'فائلیں' : 'files'}`}
              </span>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/80">
              {matches.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-400">
                  {isUrdu
                    ? `"${query}" سے ملتی ہوئی کوئی فائل نہیں ملی۔`
                    : `No files matched "${query}".`}
                </div>
              ) : (
                matches.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => handleSelectEntry(entry)}
                    className="w-full px-3 py-2.5 text-start hover:bg-emerald-900/60 transition-colors flex items-start gap-2.5 cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-700 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
                      {entry.kind === 'deed' ? (
                        <FileSignature className="w-3.5 h-3.5" />
                      ) : entry.kind === 'draft' ? (
                        <FileText className="w-3.5 h-3.5" />
                      ) : (
                        <FolderOpen className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">
                        {isUrdu ? entry.titleUr : entry.titleEn}
                      </div>
                      <div className="text-[11px] text-emerald-300/90 truncate mt-0.5">
                        {isUrdu ? entry.categoryUr : entry.categoryEn}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
