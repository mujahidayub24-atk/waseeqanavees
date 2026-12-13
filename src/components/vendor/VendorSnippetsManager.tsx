import React, { useMemo, useState } from 'react';
import { User, VendorSnippet } from '../../types';
import { StorageService } from '../../services/storage';
import {
  BookmarkPlus,
  Plus,
  Search,
  Copy,
  Check,
  Edit3,
  Trash2,
  X,
  ArrowDownToLine,
  BookMarked,
  Filter,
  RotateCcw,
} from 'lucide-react';

interface VendorSnippetsManagerProps {
  currentUser: User;
  lang: 'ur' | 'en';
  onInsertSnippet?: (body: string, title: string) => void;
  compact?: boolean;
  onClose?: () => void;
  className?: string;
}

const SNIPPET_CATEGORIES = [
  'Bayana / Sale',
  'Rent / Tenancy',
  'Vehicle / Transfer',
  'Inheritance / Family',
  'Court / Notice',
  'General',
];

export const VendorSnippetsManager: React.FC<VendorSnippetsManagerProps> = ({
  currentUser,
  lang,
  onInsertSnippet,
  compact = false,
  onClose,
  className = '',
}) => {
  const isUrdu = lang === 'ur';
  const [snippets, setSnippets] = useState<VendorSnippet[]>(() =>
    StorageService.getVendorSnippets(currentUser.id)
  );
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [langFilter, setLangFilter] = useState<'all' | 'ur' | 'en'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [insertedId, setInsertedId] = useState<string | null>(null);

  // Add / Edit Form State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState('');
  const [categoryLabel, setCategoryLabel] = useState('General');
  const [snippetLang, setSnippetLang] = useState<'ur' | 'en'>(lang);
  const [body, setBody] = useState('');

  const refresh = () => {
    setSnippets(StorageService.getVendorSnippets(currentUser.id));
  };

  const availableCategories = useMemo(() => {
    const set = new Set<string>(SNIPPET_CATEGORIES);
    snippets.forEach((s) => {
      if (s.category_label?.trim()) set.add(s.category_label.trim());
    });
    return ['All', ...Array.from(set)];
  }, [snippets]);

  const filtered = useMemo(() => {
    const tokens = search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    return snippets.filter((s) => {
      if (langFilter !== 'all' && s.language !== langFilter) return false;
      if (
        selectedCategory !== 'All' &&
        (s.category_label || 'General').toLowerCase() !== selectedCategory.toLowerCase()
      ) {
        return false;
      }
      if (tokens.length === 0) return true;
      const haystack = [s.title, s.category_label || 'General', s.body].join(' ').toLowerCase();
      return tokens.every((t) => haystack.includes(t));
    });
  }, [snippets, search, selectedCategory, langFilter]);

  const hasActiveFilters = Boolean(
    search.trim() || selectedCategory !== 'All' || langFilter !== 'all'
  );

  const resetFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setLangFilter('all');
  };

  const openCreate = () => {
    setEditingId(undefined);
    setTitle('');
    setCategoryLabel('General');
    setSnippetLang(lang);
    setBody('');
    setIsEditorOpen(true);
  };

  const openEdit = (s: VendorSnippet) => {
    setEditingId(s.id);
    setTitle(s.title);
    setCategoryLabel(s.category_label || 'General');
    setSnippetLang(s.language);
    setBody(s.body);
    setIsEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    StorageService.saveVendorSnippet(currentUser.id, {
      id: editingId,
      title: title.trim(),
      category_label: categoryLabel.trim() || undefined,
      language: snippetLang,
      body: body.trim(),
    });
    refresh();
    setIsEditorOpen(false);
  };

  const handleCopy = async (s: VendorSnippet) => {
    try {
      await navigator.clipboard.writeText(s.body);
      setCopiedId(s.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleInsert = (s: VendorSnippet) => {
    if (!onInsertSnippet) return;
    onInsertSnippet(s.body, s.title);
    setInsertedId(s.id);
    setTimeout(() => setInsertedId(null), 1800);
  };

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden ${
        isUrdu ? 'font-urdu' : 'font-sans'
      } ${className}`}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white font-serif flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-emerald-700 dark:text-amber-400 shrink-0" />
            <span className="truncate">
              {isUrdu ? 'میری ذاتی قانونی شقیں و جملے (My Snippets)' : 'My Personal Clause & Phrase Book'}
            </span>
          </h3>
          {!compact && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {isUrdu
                ? 'اپنی پسندیدہ قانونی عبارات، شرائط اور چیمبر کے مخصوص پیراگراف محفوظ کریں اور 1 کلک سے مسودے میں شامل کریں۔'
                : 'Save your frequently used custom legal paragraphs, disclaimers, and chamber clauses for 1-click insertion.'}
            </p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={openCreate}
            className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'نئی شق محفوظ کریں' : 'New Snippet'}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={isUrdu ? 'بند کریں' : 'Close'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Inline Editor Drawer */}
      {isEditorOpen && (
        <form
          onSubmit={handleSave}
          className="p-4 border-b border-slate-200 dark:border-slate-800 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3 text-xs"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <BookmarkPlus className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{editingId ? (isUrdu ? 'ذاتی شق میں ترمیم' : 'Edit Snippet') : isUrdu ? 'نئی ذاتی شق شامل کریں' : 'Create Personal Snippet'}</span>
            </span>
            <button type="button" onClick={() => setIsEditorOpen(false)} className="text-slate-400 hover:text-slate-800 dark:hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                {isUrdu ? 'عنوان *' : 'Snippet Title *'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isUrdu ? 'مثلاً: چیک باؤنس شق / قبضہ تاریخ کی شرط' : 'e.g. Standard Bayana Forfeiture Clause'}
                className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUrdu ? 'زبان' : 'Lang'}
                </label>
                <select
                  value={snippetLang}
                  onChange={(e) => setSnippetLang(e.target.value as 'ur' | 'en')}
                  className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-2 py-2 text-slate-900 dark:text-white"
                >
                  <option value="ur">UR</option>
                  <option value="en">EN</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {isUrdu ? 'زمرہ' : 'Tag'}
                </label>
                <input
                  type="text"
                  list="vendor-snippet-cats"
                  value={categoryLabel}
                  onChange={(e) => setCategoryLabel(e.target.value)}
                  className="w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-2 py-2 text-slate-900 dark:text-white"
                />
                <datalist id="vendor-snippet-cats">
                  {SNIPPET_CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              {isUrdu ? 'شق کا مکمل متن *' : 'Clause / Phrase Body *'}
            </label>
            <textarea
              required
              rows={4}
              dir={snippetLang === 'ur' ? 'rtl' : 'ltr'}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                snippetLang === 'ur'
                  ? 'یہاں اپنی محفوظ قانونی شق یا عبارت لکھیں...'
                  : 'Write the legal paragraph or covenant text here...'
              }
              className={`w-full rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-3 text-slate-900 dark:text-white leading-relaxed ${
                snippetLang === 'ur' ? 'font-urdu' : 'font-serif'
              }`}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
            >
              {isUrdu ? 'منسوخ' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
            >
              {isUrdu ? 'محفوظ کریں' : 'Save Snippet'}
            </button>
          </div>
        </form>
      )}

      {/* Quick-Search, Category & Language Filter */}
      <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            className={`w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              isUrdu ? 'right-3' : 'left-3'
            }`}
          />
          <input
            type="search"
            role="searchbox"
            aria-label={
              isUrdu
                ? 'کلیدی لفظ یا زمرہ کے ذریعے ذاتی شقیں تلاش کریں'
                : 'Quick-search snippets by keyword or category'
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                setSearch('');
              }
            }}
            placeholder={
              isUrdu
                ? 'کلیدی لفظ یا زمرہ کے ذریعے ذاتی شقیں تلاش کریں...'
                : 'Quick-search snippets by keyword or category...'
            }
            className={`w-full h-8 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 [&::-webkit-search-cancel-button]:hidden ${
              isUrdu ? 'pr-8 pl-7' : 'pl-8 pr-7'
            }`}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label={isUrdu ? 'تلاش صاف کریں' : 'Clear search'}
              className={`absolute top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 ${
                isUrdu ? 'left-2' : 'right-2'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="relative sm:w-44 shrink-0">
          <Filter
            className={`w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
              isUrdu ? 'right-2.5' : 'left-2.5'
            }`}
          />
          <select
            aria-label={isUrdu ? 'زمرہ منتخب کریں' : 'Filter by category'}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className={`w-full h-8 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-emerald-600 cursor-pointer ${
              isUrdu ? 'pr-7 pl-2.5' : 'pl-7 pr-2.5'
            }`}
          >
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? (isUrdu ? 'تمام زمرے' : 'All Categories') : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] shrink-0">
          {(['all', 'ur', 'en'] as const).map((lf) => (
            <button
              key={lf}
              type="button"
              onClick={() => setLangFilter(lf)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                langFilter === lf
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {lf === 'all' ? (isUrdu ? 'تمام' : 'All') : lf.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Snippets List */}
      <div className={`p-3 space-y-2.5 overflow-y-auto ${compact ? 'max-h-[540px]' : 'max-h-[680px]'}`}>
        {filtered.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-2">
            <BookMarked className="w-7 h-7 text-slate-400 mx-auto" />
            <div className="text-xs font-bold text-slate-800 dark:text-white">
              {snippets.length === 0
                ? isUrdu
                  ? 'آپ کی ذاتی شقوں کی کتاب ابھی خالی ہے'
                  : 'Your Personal Snippet Book is Empty'
                : isUrdu
                ? 'کوئی متعلقہ ذاتی شق نہیں ملی'
                : 'No Matching Snippets Found'}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {isUrdu
                ? 'روزمرہ استعمال ہونے والی شرائط (بیعانہ، قبضہ، گاڑی چالان ذمہ داری، وغیرہ) محفوظ کر لیں۔'
                : 'Save your go-to clauses once and reuse them across every deed with one click.'}
            </p>
            {snippets.length === 0 ? (
              <button
                type="button"
                onClick={openCreate}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'پہلی شق شامل کریں' : 'Add First Snippet'}</span>
              </button>
            ) : (
              hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'فلٹرز صاف کریں' : 'Reset Filters'}</span>
                </button>
              )
            )}
          </div>
        ) : (
          filtered.map((s) => (
            <div
              key={s.id}
              className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 space-y-2 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 dark:text-white truncate">{s.title}</div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 flex-wrap">
                    <span>{s.language.toUpperCase()}</span>
                    {s.category_label && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => setSelectedCategory(s.category_label || 'General')}
                          className="text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          {s.category_label}
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {onInsertSnippet && (
                    <button
                      type="button"
                      onClick={() => handleInsert(s)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      {insertedId === s.id ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <ArrowDownToLine className="w-3 h-3" />
                      )}
                      <span>
                        {insertedId === s.id
                          ? isUrdu
                            ? 'شامل!'
                            : 'Added'
                          : isUrdu
                          ? 'شامل کریں'
                          : 'Insert'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(s)}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    title={isUrdu ? 'کاپی کریں' : 'Copy text'}
                  >
                    {copiedId === s.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    title={isUrdu ? 'ترمیم' : 'Edit'}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      StorageService.deleteVendorSnippet(currentUser.id, s.id);
                      refresh();
                    }}
                    className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50"
                    title={isUrdu ? 'حذف' : 'Delete'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div
                dir={s.language === 'ur' ? 'rtl' : 'ltr'}
                className={`text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed border-t border-slate-200/70 dark:border-slate-800 pt-2 ${
                  s.language === 'ur' ? 'font-urdu text-right' : 'font-serif text-left'
                }`}
              >
                {s.body}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
