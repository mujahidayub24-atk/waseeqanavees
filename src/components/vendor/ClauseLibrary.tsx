import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LegalClause, ClauseCloudSyncState } from '../../types';
import { StorageService } from '../../services/storage';
import { runAiSemanticSearch, SemanticSearchMatch } from '../../services/aiAssistant';
import {
  BookOpen,
  Search,
  Copy,
  Check,
  Plus,
  Trash2,
  X,
  FileText,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Loader2,
  AlertTriangle,
  Edit3,
  Cloud,
  Filter,
} from 'lucide-react';

export interface ClauseLibraryProps {
  lang: 'ur' | 'en';
  defaultPreviewLang?: 'ur' | 'en';
  onInsertClause?: (text: string, clause: LegalClause) => void;
  compact?: boolean;
  showHeader?: boolean;
  onClose?: () => void;
  className?: string;
  isAdminMode?: boolean;
  canWrite?: boolean;
}

const CLAUSE_CATEGORIES: Array<{ en: 'All' | LegalClause['category']; ur: string }> = [
  { en: 'All', ur: 'تمام شقیں' },
  { en: 'Termination', ur: 'تنسیخ معاہدہ' },
  { en: 'Indemnity', ur: 'ضمانت و عدم بار' },
  { en: 'Force Majeure', ur: 'ناگہانی حالات' },
  { en: 'Payment', ur: 'وصولی زر ثمن' },
  { en: 'Possession', ur: 'حوالگی قبضہ' },
  { en: 'Arbitration', ur: 'ثالثی و تصفیہ' },
  { en: 'Stamp Duty', ur: 'اسٹامپ ڈیوٹی' },
  { en: 'Confidentiality', ur: 'رازداری و عدم افشاء' },
  { en: 'Affidavit', ur: 'اقرار نامہ و تصدیق' },
  { en: 'General', ur: 'عمومی و گواہان' },
];

const CATEGORY_URDU_MAP: Record<string, string> = Object.fromEntries(
  CLAUSE_CATEGORIES.filter((c) => c.en !== 'All').map((c) => [c.en, c.ur])
);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const renderHighlightedText = (text: string, tokens: string[]): React.ReactNode => {
  if (!text || tokens.length === 0) return text;
  const activeTokens = tokens.filter((t) => t.length >= 2);
  if (activeTokens.length === 0) return text;

  const pattern = new RegExp(`(${activeTokens.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);
  if (parts.length === 1) return text;

  const lowerTokens = new Set(activeTokens.map((t) => t.toLowerCase()));
  return parts.map((part, idx) =>
    lowerTokens.has(part.toLowerCase()) ? (
      <mark
        key={idx}
        className="bg-amber-200/80 dark:bg-amber-500/30 text-gray-900 dark:text-amber-100 rounded px-0.5"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
};

export const ClauseLibrary: React.FC<ClauseLibraryProps> = ({
  lang,
  defaultPreviewLang,
  onInsertClause,
  compact = false,
  showHeader = true,
  onClose,
  className = '',
  isAdminMode = false,
  canWrite = true,
}) => {
  const isUrdu = lang === 'ur';
  const [clauses, setClauses] = useState<LegalClause[]>(() => StorageService.getClauses());
  const [syncMeta, setSyncMeta] = useState<ClauseCloudSyncState>(() =>
    StorageService.getClauseCloudSyncState()
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | LegalClause['category']>('All');
  const [previewLang, setPreviewLang] = useState<'ur' | 'en'>(defaultPreviewLang || lang);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [insertedId, setInsertedId] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      if (
        tagName === 'input' ||
        tagName === 'textarea' ||
        tagName === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }
      if (searchInputRef.current) {
        e.preventDefault();
        searchInputRef.current.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    const syncFromStorage = () => {
      setClauses(StorageService.getClauses());
      setSyncMeta(StorageService.getClauseCloudSyncState());
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        e.key === 'mae_legal_clauses' ||
        e.key === 'mae_clause_cloud_sync_state' ||
        e.key === 'mae_deleted_default_clauses'
      ) {
        syncFromStorage();
      }
    };
    window.addEventListener('mae:clauses-updated', syncFromStorage);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('mae:clauses-updated', syncFromStorage);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  // New / Edit Clause Form State
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingClauseId, setEditingClauseId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newTitleUr, setNewTitleUr] = useState('');
  const [newCategory, setNewCategory] = useState<LegalClause['category']>('Termination');
  const [newTextEn, setNewTextEn] = useState('');
  const [newTextUr, setNewTextUr] = useState('');
  const [newTagsInput, setNewTagsInput] = useState('');

  // AI Semantic Search State
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiInterpretation, setAiInterpretation] = useState<string | null>(null);
  const [aiMatches, setAiMatches] = useState<SemanticSearchMatch[] | null>(null);

  const aiMatchMap = useMemo(() => {
    if (!aiMatches) return null;
    const map = new Map<string, SemanticSearchMatch>();
    aiMatches.forEach((m) => map.set(m.id, m));
    return map;
  }, [aiMatches]);

  const handleRunAiClauseSearch = async (overrideQuery?: string) => {
    const targetQ = (overrideQuery ?? searchQuery).trim();
    if (overrideQuery !== undefined) {
      setSearchQuery(overrideQuery);
    }
    if (targetQ.length < 3) {
      setAiError(
        isUrdu
          ? 'قدرتی زبان میں AI تلاش کے لیے کم از کم 3 حروف درج کریں۔'
          : 'Enter a phrase (at least 3 characters) to search clauses with AI.'
      );
      return;
    }

    setIsAiSearching(true);
    setAiError(null);
    setSelectedCategory('All');

    try {
      const response = await runAiSemanticSearch({
        query: targetQ,
        mode: 'clauses',
        uiLanguage: lang,
        clauses: clauses.map((c) => ({
          id: c.id,
          title: c.title,
          title_ur: c.title_ur,
          category: c.category,
          category_ur: c.category_ur,
          text_preview: previewLang === 'ur' ? c.text_ur : c.text_en,
          tags: c.tags,
        })),
      });
      setAiInterpretation(response.queryInterpretation);
      setAiMatches(response.clauseMatches);
    } catch (err: unknown) {
      setAiMatches(null);
      setAiInterpretation(null);
      setAiError(err instanceof Error ? err.message : 'AI semantic clause search failed.');
    } finally {
      setIsAiSearching(false);
    }
  };

  const clearAiSearch = () => {
    setAiMatches(null);
    setAiInterpretation(null);
    setAiError(null);
  };

  const searchTokens = useMemo(
    () =>
      searchQuery
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .map((token) => token.replace(/^(?:cat|category):/i, '').trim())
        .filter(Boolean),
    [searchQuery]
  );

  const matchesClauseQuickSearch = (clause: LegalClause, tokens: string[]): number => {
    if (tokens.length === 0) return 1;
    const canonicalCatUr = (CATEGORY_URDU_MAP[clause.category] || '').toLowerCase();
    const titleEn = clause.title.toLowerCase();
    const titleUr = clause.title_ur.toLowerCase();
    const catEn = clause.category.toLowerCase();
    const catUr = clause.category_ur.toLowerCase();
    const tagsJoined = clause.tags.join(' ').toLowerCase();
    const bodyEn = clause.text_en.toLowerCase();
    const bodyUr = clause.text_ur.toLowerCase();

    let score = 0;
    for (const token of tokens) {
      const inTitle = titleEn.includes(token) || titleUr.includes(token);
      const inCategory =
        catEn.includes(token) || catUr.includes(token) || canonicalCatUr.includes(token);
      const inTags = tagsJoined.includes(token);
      const inBody = bodyEn.includes(token) || bodyUr.includes(token);

      if (!inTitle && !inCategory && !inTags && !inBody) {
        return 0;
      }
      if (inTitle) score += 4;
      if (inCategory) score += 3;
      if (inTags) score += 2;
      if (inBody) score += 1;
    }
    return score;
  };

  const keywordMatchedClauses = useMemo(() => {
    if (aiMatchMap) {
      return clauses.filter((clause) => aiMatchMap.has(clause.id));
    }
    if (searchTokens.length === 0) return clauses;
    return clauses
      .map((clause) => ({ clause, score: matchesClauseQuickSearch(clause, searchTokens) }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.clause);
  }, [clauses, searchTokens, aiMatchMap]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: keywordMatchedClauses.length };
    keywordMatchedClauses.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, [keywordMatchedClauses]);

  const totalCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: clauses.length };
    clauses.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, [clauses]);

  const suggestedCategories = useMemo(() => {
    if (selectedCategory !== 'All' || aiMatchMap || searchTokens.length === 0) return [];
    return CLAUSE_CATEGORIES.filter((cat) => {
      if (cat.en === 'All') return false;
      const enLower = cat.en.toLowerCase();
      const urLower = cat.ur.toLowerCase();
      return searchTokens.some((t) => t.length >= 2 && (enLower.includes(t) || urLower.includes(t)));
    });
  }, [selectedCategory, aiMatchMap, searchTokens]);

  const filteredClauses = useMemo(() => {
    const base = keywordMatchedClauses.filter(
      (clause) => selectedCategory === 'All' || clause.category === selectedCategory
    );

    if (aiMatchMap) {
      return [...base].sort((a, b) => {
        const sA = aiMatchMap.get(a.id)?.relevanceScore ?? 0;
        const sB = aiMatchMap.get(b.id)?.relevanceScore ?? 0;
        return sB - sA;
      });
    }
    return base;
  }, [keywordMatchedClauses, selectedCategory, aiMatchMap]);

  const hasActiveFilters = Boolean(searchQuery.trim() || selectedCategory !== 'All' || aiMatches);

  const handleCopy = (clause: LegalClause) => {
    const textToCopy =
      previewLang === 'ur' ? clause.text_ur || clause.text_en : clause.text_en || clause.text_ur;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(clause.id);
    setTimeout(() => setCopiedId((prev) => (prev === clause.id ? null : prev)), 2000);
  };

  const handleInsert = (clause: LegalClause) => {
    const textToInsert =
      previewLang === 'ur' ? clause.text_ur || clause.text_en : clause.text_en || clause.text_ur;
    if (onInsertClause) {
      onInsertClause(textToInsert, clause);
      setInsertedId(clause.id);
      setTimeout(() => setInsertedId((prev) => (prev === clause.id ? null : prev)), 2000);
    } else {
      handleCopy(clause);
    }
  };

  const openCreateForm = () => {
    setEditingClauseId(null);
    setNewTitle('');
    setNewTitleUr('');
    setNewCategory('Termination');
    setNewTextEn('');
    setNewTextUr('');
    setNewTagsInput('');
    setIsAddingNew(true);
  };

  const openEditForm = (clause: LegalClause) => {
    setEditingClauseId(clause.id);
    setNewTitle(clause.title);
    setNewTitleUr(clause.title_ur);
    setNewCategory(clause.category);
    setNewTextEn(clause.text_en);
    setNewTextUr(clause.text_ur);
    setNewTagsInput(clause.tags.join(', '));
    setIsAddingNew(true);
  };

  const handleSaveNewClause = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    if (!newTitle.trim() && !newTitleUr.trim()) return;
    if (!newTextEn.trim() && !newTextUr.trim()) return;

    const tags = newTagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const existingClause = editingClauseId ? clauses.find((c) => c.id === editingClauseId) : undefined;

    StorageService.saveClause(
      {
        id: editingClauseId || undefined,
        title: newTitle.trim() || newTitleUr.trim(),
        title_ur: newTitleUr.trim() || newTitle.trim(),
        category: newCategory,
        text_en: newTextEn.trim(),
        text_ur: newTextUr.trim(),
        tags: tags.length > 0 ? tags : [newCategory.toLowerCase(), 'custom'],
        is_custom: existingClause ? existingClause.is_custom : true,
      },
      isAdminMode ? 'Admin' : 'Advocate / Drafter'
    );

    setClauses(StorageService.getClauses());
    setSyncMeta(StorageService.getClauseCloudSyncState());
    setIsAddingNew(false);
    setEditingClauseId(null);
    setNewTitle('');
    setNewTitleUr('');
    setNewTextEn('');
    setNewTextUr('');
    setNewTagsInput('');
    setSelectedCategory(newCategory);
  };

  const handleDeleteClause = (id: string) => {
    if (!canWrite) return;
    StorageService.deleteClause(id, isAdminMode ? 'Admin' : 'Advocate / Drafter');
    setClauses(StorageService.getClauses());
    setSyncMeta(StorageService.getClauseCloudSyncState());
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    clearAiSearch();
  };

  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl flex flex-col overflow-hidden text-gray-900 dark:text-slate-100 ${
        isUrdu ? 'font-urdu' : 'font-sans'
      } ${className}`}
      dir={isUrdu ? 'rtl' : 'ltr'}
    >
      {/* Header */}
      {showHeader && (
        <div
          className={`${
            compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-5'
          } border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-[#F9FAFB] dark:bg-slate-900`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/10 border border-emerald-600/25 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <BookOpen className="w-5 h-5 stroke-[2.1]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {isUrdu ? 'وثیقہ نویس' : 'Deed Writer'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-mono">
                  {clauses.length} {isUrdu ? 'مستند شقیں' : 'Legal Clauses'}
                </span>
              </div>
              <h2
                className={`${
                  compact ? 'text-sm sm:text-base' : 'text-base sm:text-lg'
                } font-bold text-gray-900 dark:text-white truncate`}
              >
                {isUrdu ? 'قانونی شقوں کی لائبریری (Clause Library)' : 'Legal Clause Library'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Language preview toggle */}
            <div className="flex items-center bg-gray-200/80 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setPreviewLang('ur')}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                  previewLang === 'ur'
                    ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-2xs'
                    : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                اردو
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang('en')}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                  previewLang === 'en'
                    ? 'bg-white dark:bg-slate-700 text-gray-900 dark:text-white shadow-2xs'
                    : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label={isUrdu ? 'بند کریں' : 'Close Clause Library'}
                className="text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white p-1.5 rounded-lg hover:bg-gray-200/70 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div
        className={`${
          compact ? 'p-3 sm:p-3.5' : 'p-4'
        } border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shrink-0`}
      >
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
          <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            {/* Quick-Search Keyword / Category Input */}
            <div className="relative flex-1 min-w-0">
              <Search
                className={`w-4 h-4 absolute top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 pointer-events-none ${
                  isUrdu ? 'right-3' : 'left-3'
                }`}
              />
              <input
                ref={searchInputRef}
                type="search"
                role="searchbox"
                aria-label={
                  isUrdu
                    ? 'کلیدی لفظ یا زمرہ کے ذریعے شقیں تلاش کریں'
                    : 'Quick-search clauses by keyword or category'
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (aiMatches) clearAiSearch();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault();
                    setSearchQuery('');
                    clearAiSearch();
                    return;
                  }
                  if (e.key === 'Enter' && searchQuery.trim().split(/\s+/).length >= 3) {
                    e.preventDefault();
                    handleRunAiClauseSearch();
                  }
                }}
                placeholder={
                  isUrdu
                    ? 'کلیدی لفظ یا زمرہ لکھ کر فوری تلاش کریں (مثلاً: تنسیخ، ضمانت، قبضہ، نوٹس)...'
                    : 'Quick-search by keyword or category (e.g. termination, indemnity, notice, stamp)...'
                }
                className={`w-full py-2 bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl text-xs text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 [&::-webkit-search-cancel-button]:hidden ${
                  isUrdu ? 'pr-9 pl-9' : 'pl-9 pr-9'
                }`}
              />
              {searchQuery || aiMatches ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    clearAiSearch();
                    searchInputRef.current?.focus();
                  }}
                  aria-label={isUrdu ? 'تلاش صاف کریں' : 'Clear search'}
                  className={`absolute top-1/2 -translate-y-1/2 p-0.5 rounded text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 ${
                    isUrdu ? 'left-2.5' : 'right-2.5'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  title={isUrdu ? 'تلاش کے لیے / دبائیں' : 'Press / to focus search'}
                  className={`hidden sm:inline-flex items-center justify-center absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] font-mono text-gray-400 dark:text-slate-500 pointer-events-none ${
                    isUrdu ? 'left-2.5' : 'right-2.5'
                  }`}
                >
                  /
                </kbd>
              )}
            </div>

            {/* Quick Category Filter Dropdown */}
            <div className="relative sm:w-48 shrink-0">
              <Filter
                className={`w-3.5 h-3.5 absolute top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 pointer-events-none ${
                  isUrdu ? 'right-3' : 'left-3'
                }`}
              />
              <select
                aria-label={isUrdu ? 'زمرہ منتخب کریں' : 'Filter by category'}
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as 'All' | LegalClause['category'])
                }
                className={`w-full py-2 bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl text-xs font-medium text-gray-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 cursor-pointer ${
                  isUrdu ? 'pr-8 pl-3' : 'pl-8 pr-3'
                }`}
              >
                {CLAUSE_CATEGORIES.map((cat) => {
                  const count = searchQuery.trim()
                    ? categoryCounts[cat.en] || 0
                    : totalCategoryCounts[cat.en] || 0;
                  return (
                    <option key={cat.en} value={cat.en}>
                      {isUrdu ? cat.ur : cat.en === 'All' ? 'All Categories' : cat.en} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              disabled={isAiSearching}
              onClick={() => handleRunAiClauseSearch()}
              className="px-3 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
            >
              {isAiSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isUrdu ? 'AI تلاش' : 'AI Search'}</span>
            </button>
          </div>

          {canWrite && (
            <button
              type="button"
              onClick={() => (isAddingNew && !editingClauseId ? setIsAddingNew(false) : openCreateForm())}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>{isUrdu ? 'نئی شق شامل کریں' : 'Add Custom Clause'}</span>
            </button>
          )}
        </div>

        {/* Category Shortcut Suggestions when keyword matches a category name */}
        {suggestedCategories.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap text-[11px] text-gray-600 dark:text-slate-400">
            <span className="font-medium">
              {isUrdu ? 'متعلقہ زمرہ پر جائیں:' : 'Quick category filter:'}
            </span>
            {suggestedCategories.map((cat) => (
              <button
                key={cat.en}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.en);
                  setSearchQuery('');
                }}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-semibold hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors inline-flex items-center gap-1.5"
              >
                <span>{isUrdu ? cat.ur : cat.en}</span>
                <span className="font-mono text-[10px] opacity-80">
                  ({totalCategoryCounts[cat.en] || 0})
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Active Quick-Filter Summary Strip */}
        {hasActiveFilters && !aiMatches && (
          <div className="flex items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 text-gray-600 dark:text-slate-300">
            <div className="flex items-center gap-1.5 flex-wrap min-w-0">
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {filteredClauses.length} / {clauses.length}
              </span>
              <span>
                {isUrdu ? 'مطابق شقیں' : 'matching clauses'}
              </span>
              {selectedCategory !== 'All' && (
                <span className="text-gray-800 dark:text-slate-200 font-medium">
                  · {isUrdu ? CATEGORY_URDU_MAP[selectedCategory] || selectedCategory : selectedCategory}
                </span>
              )}
              {searchQuery.trim() && (
                <span className="text-gray-800 dark:text-slate-200 font-medium truncate">
                  · &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isUrdu ? 'فلٹر صاف کریں' : 'Reset'}</span>
            </button>
          </div>
        )}

        {aiError && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-700/60 text-rose-800 dark:text-rose-200 text-xs flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 min-w-0">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="truncate">{aiError}</span>
            </span>
            <button
              type="button"
              onClick={() => setAiError(null)}
              className="text-[11px] font-semibold shrink-0"
            >
              {isUrdu ? 'بند' : 'Dismiss'}
            </button>
          </div>
        )}

        {aiMatches && (
          <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-700/60 text-violet-900 dark:text-violet-100 text-xs flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 min-w-0 truncate">
              <Sparkles className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
              <span className="truncate">
                <strong>{isUrdu ? 'AI تشریح:' : 'AI Match:'}</strong> {aiInterpretation}
              </span>
            </span>
            <button
              type="button"
              onClick={clearAiSearch}
              className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-violet-200 dark:border-violet-700 text-[11px] font-semibold shrink-0"
            >
              {isUrdu ? 'صاف کریں' : 'Reset'}
            </button>
          </div>
        )}

        {/* Interactive Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          {CLAUSE_CATEGORIES.map((cat) => {
            const count = categoryCounts[cat.en] || 0;
            const isActive = selectedCategory === cat.en;
            const isDimmed = Boolean(searchQuery.trim()) && count === 0 && !isActive;
            return (
              <button
                key={cat.en}
                type="button"
                onClick={() => setSelectedCategory(cat.en)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 font-medium transition-colors flex items-center gap-1.5 border ${
                  isActive
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                    : isDimmed
                    ? 'bg-[#F9FAFB]/60 dark:bg-slate-900 text-gray-400 dark:text-slate-600 border-[#E5E7EB]/70 dark:border-slate-800 hover:text-gray-700 dark:hover:text-slate-300'
                    : 'bg-[#F9FAFB] dark:bg-slate-800 text-gray-700 dark:text-slate-300 border-[#E5E7EB] dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                <span>{isUrdu ? cat.ur : cat.en}</span>
                <span
                  className={`text-[10px] font-mono tabular-nums ${
                    isActive ? 'text-emerald-100' : 'text-gray-400 dark:text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Body */}
      <div className={`flex-1 overflow-y-auto ${compact ? 'p-3.5 sm:p-4' : 'p-4 sm:p-6'} space-y-4`}>
        {/* Add Custom Clause Form */}
        {isAddingNew && (
          <form
            onSubmit={handleSaveNewClause}
            className="p-4 sm:p-5 rounded-xl bg-[#F9FAFB] dark:bg-slate-950 border border-emerald-600/35 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] dark:border-slate-800 pb-2.5">
              <h4 className="font-bold text-xs text-emerald-700 dark:text-emerald-400">
                {editingClauseId
                  ? isUrdu
                    ? 'قانونی شق میں ترمیم کریں'
                    : 'Edit Legal Clause'
                  : isUrdu
                  ? 'نئی قانونی شق تحریر کریں'
                  : 'Create & Save Custom Legal Clause'}
              </h4>
              <button
                type="button"
                onClick={() => {
                  setIsAddingNew(false);
                  setEditingClauseId(null);
                }}
                className="text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                  Title (English) *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Early Termination Notice"
                  className="w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-lg px-2.5 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                  عنوان (اردو) *
                </label>
                <input
                  type="text"
                  required
                  dir="rtl"
                  value={newTitleUr}
                  onChange={(e) => setNewTitleUr(e.target.value)}
                  placeholder="مثلاً: قبل از وقت تنسیخ معاہدہ"
                  className="w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-lg px-2.5 py-2 text-xs text-gray-900 dark:text-white font-urdu focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                  Category / زمرہ
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as LegalClause['category'])}
                  className="w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-lg px-2.5 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-600"
                >
                  {CLAUSE_CATEGORIES.filter((c) => c.en !== 'All').map((cat) => (
                    <option key={cat.en} value={cat.en}>
                      {cat.en} / {cat.ur}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                  Clause Text (English)
                </label>
                <textarea
                  rows={4}
                  dir="ltr"
                  value={newTextEn}
                  onChange={(e) => setNewTextEn(e.target.value)}
                  placeholder="Enter standard English legal clause wording..."
                  className="w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-lg p-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-600 font-serif"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-700 dark:text-slate-300 block mb-1">
                  شق کا قانونی متن (اردو)
                </label>
                <textarea
                  rows={4}
                  dir="rtl"
                  value={newTextUr}
                  onChange={(e) => setNewTextUr(e.target.value)}
                  placeholder="اردو نستعلیق میں شق کا قانونی مسودہ درج کریں..."
                  className="w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-lg p-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-600 font-urdu leading-relaxed"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <input
                type="text"
                value={newTagsInput}
                onChange={(e) => setNewTagsInput(e.target.value)}
                placeholder={isUrdu ? 'ٹیگز (کوما سے جدا کریں)' : 'Keywords / tags (comma-separated)'}
                className="flex-1 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-600"
              />
              <div className="flex justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                >
                  {isUrdu ? 'شق محفوظ کریں' : 'Save Clause'}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Clause List */}
        {filteredClauses.length === 0 ? (
          <div className="p-10 text-center border border-dashed border-[#E5E7EB] dark:border-slate-800 rounded-2xl space-y-3">
            <FileText className="w-10 h-10 mx-auto text-gray-400 dark:text-slate-600" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-800 dark:text-slate-200">
                {isUrdu ? 'کوئی متعلقہ شق نہیں ملی' : 'No matching legal clauses found'}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {isUrdu
                  ? 'موجودہ تلاش یا زمرہ کے تحت کوئی شق دستیاب نہیں۔'
                  : 'Try another keyword or clear your category filter.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-xs font-semibold text-gray-700 dark:text-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'فلٹرز صاف کریں' : 'Reset Search & Filters'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {filteredClauses.map((clause) => {
              const isCopied = copiedId === clause.id;
              const isInserted = insertedId === clause.id;
              const displayText =
                previewLang === 'ur'
                  ? clause.text_ur || clause.text_en
                  : clause.text_en || clause.text_ur;
              const wordCount = displayText.trim().split(/\s+/).filter(Boolean).length;

              return (
                <article
                  key={clause.id}
                  className="p-4 sm:p-5 rounded-xl bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 hover:border-emerald-600/40 transition-colors flex flex-col gap-3"
                >
                  {/* Card Top Metadata & Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-slate-400 flex-wrap">
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(clause.category)}
                          title={
                            isUrdu
                              ? 'اس زمرہ کے تحت فلٹر کریں'
                              : `Filter by ${clause.category}`
                          }
                          className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {renderHighlightedText(
                            isUrdu ? clause.category_ur : clause.category,
                            aiMatchMap ? [] : searchTokens
                          )}
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {wordCount} {isUrdu ? 'الفاظ' : 'words'}
                        </span>
                        {clause.is_custom && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-sky-700 dark:text-sky-400 font-medium">
                              {isUrdu ? 'ذاتی شق' : 'Custom'}
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white mt-1">
                        {renderHighlightedText(
                          previewLang === 'ur' ? clause.title_ur : clause.title,
                          aiMatchMap ? [] : searchTokens
                        )}
                      </h3>
                      {aiMatchMap?.get(clause.id) && (
                        <div className="mt-1 text-[11px] text-violet-700 dark:text-violet-300 flex items-start gap-1">
                          <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{aiMatchMap.get(clause.id)?.reason}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onInsertClause && (
                        <button
                          type="button"
                          onClick={() => handleInsert(clause)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                            isInserted
                              ? 'bg-emerald-700 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                          title={
                            isUrdu
                              ? 'یہ شق موجودہ دستاویز میں شامل کریں'
                              : 'Insert clause into current document draft'
                          }
                        >
                          {isInserted ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {isInserted
                              ? isUrdu
                                ? 'شامل ہو گئی'
                                : 'Inserted'
                              : isUrdu
                              ? 'مسودے میں شامل کریں'
                              : 'Insert into Draft'}
                          </span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleCopy(clause)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap border ${
                          isCopied
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-200 border-[#E5E7EB] dark:border-slate-700 hover:border-gray-400 dark:hover:border-slate-500'
                        }`}
                        title={isUrdu ? 'کلپ بورڈ پر کاپی کریں' : 'Copy to clipboard'}
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {isCopied ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کاپی' : 'Copy'}
                        </span>
                      </button>

                      {canWrite && (isAdminMode || clause.is_custom) && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditForm(clause)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-sky-600 dark:hover:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                            title={isUrdu ? 'ترمیم کریں' : 'Edit clause'}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteClause(clause.id)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title={isUrdu ? 'حذف کریں' : 'Delete clause'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Clause Legal Text Body */}
                  <div
                    className={`p-3.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-xs sm:text-sm text-gray-800 dark:text-slate-200 text-justify select-all ${
                      previewLang === 'ur'
                        ? 'font-urdu leading-[2.1]'
                        : 'font-serif leading-[1.75]'
                    }`}
                    dir={previewLang === 'ur' ? 'rtl' : 'ltr'}
                  >
                    {renderHighlightedText(displayText, aiMatchMap ? [] : searchTokens)}
                  </div>

                  {/* Clean Metadata Keywords Footer (clickable to quick-filter) */}
                  {clause.tags.length > 0 && (
                    <div className="flex items-center gap-2 flex-wrap text-[11px] text-gray-500 dark:text-slate-400">
                      {clause.tags.map((tag, idx) => (
                        <React.Fragment key={`${clause.id}-tag-${idx}`}>
                          {idx > 0 && <span aria-hidden="true">/</span>}
                          <button
                            type="button"
                            onClick={() => {
                              setSearchQuery(tag);
                              if (aiMatches) clearAiSearch();
                            }}
                            title={
                              isUrdu
                                ? `"${tag}" کے مطابق تلاش کریں`
                                : `Quick-filter by "${tag}"`
                            }
                            className="hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline transition-colors cursor-pointer"
                          >
                            {renderHighlightedText(tag, aiMatchMap ? [] : searchTokens)}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 sm:px-4 border-t border-[#E5E7EB] dark:border-slate-800 bg-[#F9FAFB] dark:bg-slate-900/90 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-600 dark:text-slate-400 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="truncate">
            {isUrdu
              ? 'نجی غیر رجسٹرڈ معاہدوں اور باہمی اقرار ناموں (کنٹریکٹ ایکٹ 1872) کے لیے مستند شقیں'
              : 'Aligned with Bilateral Private Agreements & Contract Act 1872'}
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0 font-mono text-[11px] tabular-nums">
          {syncMeta.last_pushed_at && (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <Cloud className="w-3.5 h-3.5" />
              <span>
                {isUrdu ? 'کلاؤڈ سنک:' : 'Cloud Synced:'}{' '}
                {new Date(syncMeta.last_pushed_at).toLocaleDateString()}
              </span>
            </span>
          )}
          <span>
            {filteredClauses.length} / {clauses.length}{' '}
            {isUrdu ? 'شقیں دکھائی جا رہی ہیں' : 'clauses shown'}
          </span>
        </div>
      </div>
    </div>
  );
};
