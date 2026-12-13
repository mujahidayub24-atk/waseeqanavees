import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Category, Subcategory } from '../../types';
import { StorageService } from '../../services/storage';
import {
  Search,
  X,
  FileText,
  ExternalLink,
  Edit3,
  Eye,
  Layers,
  RotateCcw,
} from 'lucide-react';

interface AdminTemplateSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  canWriteDeeds: boolean;
  onLocateTemplate: (searchQuery: string) => void;
  onOpenTemplate: (templateId: string, searchQuery?: string) => void;
}

export const AdminTemplateSearchModal: React.FC<AdminTemplateSearchModalProps> = ({
  isOpen,
  onClose,
  lang,
  canWriteDeeds,
  onLocateTemplate,
  onOpenTemplate,
}) => {
  const isUrdu = lang === 'ur';
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'drafts' | 'archived'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [catalog, setCatalog] = useState<ReturnType<typeof StorageService.getAdminTemplateCatalog>>([]);

  useEffect(() => {
    if (!isOpen) return;
    setCategories(StorageService.getCategories());
    setSubcategories(StorageService.getSubcategories());
    setCatalog(StorageService.getAdminTemplateCatalog());
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 40);
    return () => clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const catMap = useMemo(() => {
    const map = new Map<string, Category>();
    categories.forEach((c) => map.set(c.id, c));
    return map;
  }, [categories]);

  const subMap = useMemo(() => {
    const map = new Map<string, Subcategory>();
    subcategories.forEach((s) => map.set(s.id, s));
    return map;
  }, [subcategories]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return catalog.filter((item) => {
      const ref = item.latestVersion || item.publishedTemplate;
      if (!ref) return false;

      const hasDraftOpen = Boolean(
        item.latestVersion && ['draft', 'in_review', 'approved'].includes(item.latestVersion.workflow_status)
      );
      const isPublished = Boolean(item.publishedTemplate && item.publishedTemplate.is_active);
      const isArchived =
        item.publishedTemplate?.workflow_status === 'archived' || item.publishedTemplate?.is_active === false;

      if (statusFilter === 'published' && !isPublished) return false;
      if (statusFilter === 'drafts' && !hasDraftOpen) return false;
      if (statusFilter === 'archived' && !isArchived) return false;
      if (categoryFilter !== 'all' && ref.category_id !== categoryFilter) return false;

      if (!q) return true;

      const cat = catMap.get(ref.category_id);
      const sub = subMap.get(ref.subcategory_id);
      const haystack = [
        item.template_id,
        ref.title,
        ref.title_ur,
        ref.description || '',
        ref.language || '',
        cat?.name || '',
        cat?.name_ur || '',
        sub?.name || '',
        sub?.name_ur || '',
        ...(ref.fields || []).map((f) => `${f.label || ''} ${f.label_ur || ''} ${f.placeholder_key || ''}`),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [catalog, query, statusFilter, categoryFilter, catMap, subMap]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        dir={isUrdu ? 'rtl' : 'ltr'}
        className={`w-full max-w-4xl my-4 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {isUrdu ? 'ڈائریکٹ ٹیمپلیٹ تلاش (ایڈمن)' : 'Direct Template Search (Admin)'}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {isUrdu
                  ? 'انگریزی، اردو عنوان، ٹیمپلیٹ آئی ڈی، زمرہ یا فیلڈ کے نام سے فوری تلاش کریں۔'
                  : 'Search across published, draft, and archived deed templates by title, ID, category, or field.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0"
            aria-label={isUrdu ? 'بند کریں' : 'Close'}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filters Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/90 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
            <div className="md:col-span-6 relative">
              <Search
                className={`w-4 h-4 text-amber-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isUrdu ? 'right-3' : 'left-3'
                }`}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'ٹیمپلیٹ کا نام، اردو عنوان، آئی ڈی یا کیٹیگری لکھیں...'
                    : 'Search template name, Urdu title, ID, category, or field...'
                }
                className={`w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none ${
                  isUrdu ? 'pr-9 pl-8' : 'pl-9 pr-8'
                }`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className={`absolute top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white ${
                    isUrdu ? 'left-2' : 'right-2'
                  }`}
                  title={isUrdu ? 'صاف کریں' : 'Clear'}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
              >
                <option value="all">
                  {isUrdu ? `تمام اسٹیٹس (${catalog.length})` : `All Statuses (${catalog.length})`}
                </option>
                <option value="published">{isUrdu ? 'شائع شدہ (لائیو)' : 'Published Live'}</option>
                <option value="drafts">{isUrdu ? 'ڈرافٹ / زیر جائزہ' : 'Draft / Review / Approved'}</option>
                <option value="archived">{isUrdu ? 'آرکائیو شدہ' : 'Archived'}</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
              >
                <option value="all">{isUrdu ? 'تمام زمرہ جات' : 'All Categories'}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {isUrdu ? cat.name_ur || cat.name : cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
            <span className="font-mono tabular-nums">
              {isUrdu
                ? `${results.length} ٹیمپلیٹس ملے (کل ${catalog.length})`
                : `${results.length} matching templates (of ${catalog.length})`}
            </span>
            {(query || statusFilter !== 'all' || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                }}
                className="inline-flex items-center gap-1 text-amber-400 hover:text-amber-300 font-semibold"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{isUrdu ? 'فلٹر ری سیٹ کریں' : 'Reset Filters'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {results.length === 0 ? (
            <div className="py-12 px-4 text-center rounded-xl border border-dashed border-slate-800 bg-slate-950/40 space-y-2">
              <Search className="w-6 h-6 text-slate-600 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">
                {isUrdu ? 'اس تلاش کے مطابق کوئی ٹیمپلیٹ نہیں ملا' : 'No templates match your search'}
              </div>
              <p className="text-xs text-slate-500">
                {isUrdu
                  ? 'مختلف انگریزی یا اردو الفاظ آزمائیں یا فلٹرز صاف کریں۔'
                  : 'Try another English or Urdu keyword, template ID, or reset the category filter.'}
              </p>
            </div>
          ) : (
            results.map((item) => {
              const ref = item.latestVersion || item.publishedTemplate;
              if (!ref) return null;
              const cat = catMap.get(ref.category_id);
              const sub = subMap.get(ref.subcategory_id);
              const isPublished = Boolean(item.publishedTemplate && item.publishedTemplate.is_active);
              const isArchived =
                item.publishedTemplate?.workflow_status === 'archived' ||
                item.publishedTemplate?.is_active === false;
              const draftStatus =
                item.latestVersion &&
                ['draft', 'in_review', 'approved'].includes(item.latestVersion.workflow_status)
                  ? item.latestVersion.workflow_status
                  : null;

              const statusLabel = isArchived
                ? isUrdu
                  ? 'آرکائیو'
                  : 'Archived'
                : draftStatus
                ? isUrdu
                  ? `ڈرافٹ (${draftStatus})`
                  : `Draft (${draftStatus})`
                : isPublished
                ? isUrdu
                  ? 'لائیو شائع شدہ'
                  : 'Published'
                : isUrdu
                ? 'غیر فعال'
                : 'Inactive';

              const statusColor = isArchived
                ? 'text-slate-400'
                : draftStatus
                ? 'text-amber-300'
                : isPublished
                ? 'text-emerald-400'
                : 'text-rose-400';

              return (
                <div
                  key={item.template_id}
                  className="p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-amber-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className={`font-bold ${statusColor}`}>{statusLabel}</span>
                      <span className="text-slate-700">·</span>
                      <span className="text-slate-400 uppercase">{ref.language}</span>
                      <span className="text-slate-700">·</span>
                      <span className="text-slate-500 truncate">{item.template_id}</span>
                      <span className="text-slate-700">·</span>
                      <span className="text-slate-400 tabular-nums">
                        {ref.fields?.length || 0} {isUrdu ? 'فیلڈز' : 'fields'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="text-sm font-bold text-white truncate">
                        {isUrdu ? ref.title_ur || ref.title : ref.title}
                      </span>
                      {ref.title_ur && ref.title && (
                        <span className="text-xs text-slate-400 truncate">
                          {isUrdu ? ref.title : ref.title_ur}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 truncate">
                      <Layers className="w-3 h-3 text-amber-400/80 shrink-0" />
                      <span className="truncate">
                        {cat ? (isUrdu ? cat.name_ur || cat.name : cat.name) : ref.category_id}
                        {sub ? ` / ${isUrdu ? sub.name_ur || sub.name : sub.name}` : ''}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onLocateTemplate(query.trim() || ref.title || item.template_id);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>{isUrdu ? 'کیٹلاگ میں دیکھیں' : 'Locate in Catalog'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenTemplate(item.template_id, query.trim() || ref.title || item.template_id);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {canWriteDeeds ? (
                        <Edit3 className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>
                        {canWriteDeeds
                          ? isUrdu
                            ? 'بلڈر میں کھولیں'
                            : 'Open in Builder'
                          : isUrdu
                          ? 'پیش نظارہ'
                          : 'Preview'}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
