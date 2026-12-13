import React, { useMemo, useState } from 'react';
import {
  HUB_KEY_TO_MAIN_CATEGORY_ID,
  REVENUE_HUB_CATEGORIES,
  REVENUE_HUB_FILES,
  RevenueHubCategoryKey,
  mapDocumentCategoryToHubKey,
} from '../../data/revenueHubCatalog';
import { Category, LegalFormTemplate } from '../../types';
import { CatalogItemLifecycleStatus, StorageService } from '../../services/storage';
import {
  ArrowRightLeft,
  Ban,
  Check,
  CheckCircle2,
  CheckSquare,
  EyeOff,
  FileText,
  FolderOpen,
  Layers,
  Pencil,
  RotateCcw,
  Search,
  Square,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';

interface AdminFileCategoryMoverProps {
  lang: 'ur' | 'en';
  canWrite: boolean;
  categories: Category[];
  onRefreshAll: () => void;
}

interface UnifiedMovableFile {
  uid: string;
  kind: 'portal' | 'draft';
  id: string;
  titleUr: string;
  titleEn: string;
  badgeUr: string;
  badgeEn: string;
  categoryKey: RevenueHubCategoryKey;
  status: CatalogItemLifecycleStatus;
}

function getStatusBadge(status: CatalogItemLifecycleStatus, isUrdu: boolean) {
  switch (status) {
    case 'unpublished':
      return {
        label: isUrdu ? 'ان پبلش' : 'Unpublished',
        cls: 'bg-slate-700/70 text-slate-200 border-slate-600',
      };
    case 'suspended':
      return {
        label: isUrdu ? 'معطل (Suspended)' : 'Suspended',
        cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      };
    case 'deleted':
      return {
        label: isUrdu ? 'حذف شدہ' : 'Deleted',
        cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      };
    default:
      return {
        label: isUrdu ? 'شائع شدہ' : 'Published',
        cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      };
  }
}

export const AdminFileCategoryMover: React.FC<AdminFileCategoryMoverProps> = ({
  lang,
  canWrite,
  categories,
  onRefreshAll,
}) => {
  const isUrdu = lang === 'ur';
  const [tick, setTick] = useState(0);
  const [sourceFilter, setSourceFilter] = useState<'all' | RevenueHubCategoryKey>('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'portal' | 'draft'>('all');
  const [statusFilter, setStatusFilter] = useState<'non_deleted' | CatalogItemLifecycleStatus>('non_deleted');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUids, setSelectedUids] = useState<Set<string>>(new Set());
  const [bulkTargetKey, setBulkTargetKey] = useState<RevenueHubCategoryKey>('property');
  const [notice, setNotice] = useState<string | null>(null);

  // Inline confirmation states (no window.confirm)
  const [confirmDeleteFileUid, setConfirmDeleteFileUid] = useState<string | null>(null);
  const [confirmDeleteCatKey, setConfirmDeleteCatKey] = useState<RevenueHubCategoryKey | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const liveCategories = useMemo(
    () => (tick > 0 ? StorageService.getCategories() : categories),
    [tick, categories]
  );

  const liveTemplates = useMemo<LegalFormTemplate[]>(
    () => StorageService.getLegalTemplates(),
    [tick, categories]
  );

  const hubOverrides = useMemo(
    () => StorageService.getHubFileCategoryOverrides(),
    [tick]
  );

  const fileStatusMap = useMemo(
    () => StorageService.getHubFileStatusMap(),
    [tick]
  );

  const categoryStatusMap = useMemo(
    () => StorageService.getHubCategoryStatusMap(),
    [tick]
  );

  const getCategoryStatus = (key: RevenueHubCategoryKey): CatalogItemLifecycleStatus => {
    const override = categoryStatusMap[key];
    if (override) return override;
    const catId = HUB_KEY_TO_MAIN_CATEGORY_ID[key];
    const catObj = liveCategories.find((c) => c.id === catId);
    if (catObj && catObj.is_active === false) return 'unpublished';
    return 'active';
  };

  // Ordered 12 Main Categories matching the Homepage (1-12)
  const orderedNineCategories = useMemo(() => {
    const withoutDeed = REVENUE_HUB_CATEGORIES.filter((c) => c.key !== 'deed');
    const propertyCat = withoutDeed.find((c) => c.key === 'property');
    const middleCats = withoutDeed.filter(
      (c) =>
        c.key !== 'property' &&
        c.key !== 'bank_business' &&
        c.key !== 'overseas' &&
        c.key !== 'taxation' &&
        c.key !== 'local_govt' &&
        c.key !== 'employment_hr' &&
        c.key !== 'utilities' &&
        c.key !== 'police_fia' &&
        c.key !== 'family_uc' &&
        c.key !== 'education' &&
        c.key !== 'agriculture' &&
        c.key !== 'govt_complaints'
    );
    const bankCat = withoutDeed.find((c) => c.key === 'bank_business');
    const overseasCat = withoutDeed.find((c) => c.key === 'overseas');
    const taxationCat = withoutDeed.find((c) => c.key === 'taxation');
    const localGovtCat = withoutDeed.find((c) => c.key === 'local_govt');
    const employmentHrCat = withoutDeed.find((c) => c.key === 'employment_hr');
    const utilitiesCat = withoutDeed.find((c) => c.key === 'utilities');
    const policeFiaCat = withoutDeed.find((c) => c.key === 'police_fia');
    const familyUcCat = withoutDeed.find((c) => c.key === 'family_uc');
    const educationCat = withoutDeed.find((c) => c.key === 'education');
    const agricultureCat = withoutDeed.find((c) => c.key === 'agriculture');
    const govtComplaintsCat = withoutDeed.find((c) => c.key === 'govt_complaints');

    return [
      ...(propertyCat
        ? [
            {
              ...propertyCat,
              titleUr: '۱۔ املاک و جائیداد پورٹل',
              titleEn: '01. Property & Real Estate Hub',
              shortTitleUr: 'املاک و جائیداد',
              shortTitleEn: 'Property & Real Estate',
              subtitleUr:
                'جائیداد کی خرید و فروخت، بیع نامہ، کرایہ نامہ (Rent Agreement)، ٹوکن و بیعانہ معاہدہ اور قبضہ نامہ فائلیں',
              subtitleEn:
                'Property sale & purchase deeds, rent agreements, token & bayana contracts, possession & real estate files',
            },
          ]
        : []),
      ...middleCats,
      ...(bankCat
        ? [
            {
              ...bankCat,
              titleUr: '۸۔ بینک و کاروباری دستاویزات',
              titleEn: '08. Bank & Business Deeds',
            },
          ]
        : []),
      ...(overseasCat
        ? [
            {
              ...overseasCat,
              titleUr: '۹۔ بیرونِ ملک و امیگریشن دستاویزات',
              titleEn: '09. Overseas & Immigration Documentation',
            },
          ]
        : []),
      ...(taxationCat
        ? [
            {
              ...taxationCat,
              titleUr: '۱۰۔ ٹیکس، ایکسائز و ٹیکسیشن امور',
              titleEn: '10. Taxation, Excise & Income Tax Affairs',
            },
          ]
        : []),
      ...(localGovtCat
        ? [
            {
              ...localGovtCat,
              titleUr: '۱۱۔ لوکل گورنمنٹ و میونسپل سروسز',
              titleEn: '11. Local Government & Municipal Services',
            },
          ]
        : []),
      ...(employmentHrCat
        ? [
            {
              ...employmentHrCat,
              titleUr: '۱۲۔ ملازمت، لیبر و HR دستاویزات',
              titleEn: '12. Employment, Labour & HR Documentation',
            },
          ]
        : []),
      ...(utilitiesCat ? [utilitiesCat] : []),
      ...(policeFiaCat ? [policeFiaCat] : []),
      ...(familyUcCat ? [familyUcCat] : []),
      ...(educationCat ? [educationCat] : []),
      ...(agricultureCat ? [agricultureCat] : []),
      ...(govtComplaintsCat ? [govtComplaintsCat] : []),
    ];
  }, []);

  const catMetaByKey = useMemo(() => {
    const map = new Map<RevenueHubCategoryKey, (typeof orderedNineCategories)[number]>();
    orderedNineCategories.forEach((c) => map.set(c.key, c));
    return map;
  }, [orderedNineCategories]);

  // Unified list of all Portal Files (28 non-deed) + all Legal Draft Templates
  const allMovableFiles = useMemo<UnifiedMovableFile[]>(() => {
    const catLookup = new Map(liveCategories.map((c) => [c.id, c]));

    const portalItems: UnifiedMovableFile[] = REVENUE_HUB_FILES.filter(
      (f) => f.category !== 'deed'
    ).map((f) => ({
      uid: `portal::${f.page}`,
      kind: 'portal',
      id: f.page,
      titleUr: f.titleUr,
      titleEn: f.titleEn,
      badgeUr: f.badgeUr,
      badgeEn: f.badgeEn,
      categoryKey: hubOverrides[f.page] || f.category,
      status: fileStatusMap[f.page] || 'active',
    }));

    const draftItems: UnifiedMovableFile[] = liveTemplates.map((tpl) => {
      const catObj = catLookup.get(tpl.category_id);
      let hubKey = mapDocumentCategoryToHubKey(
        catObj || {
          id: tpl.category_id,
          name: tpl.title,
          name_ur: tpl.title_ur,
          description: tpl.description,
        }
      );
      if (hubKey === 'deed') hubKey = 'property';
      return {
        uid: `draft::${tpl.id}`,
        kind: 'draft',
        id: tpl.id,
        titleUr: tpl.title_ur || tpl.title,
        titleEn: tpl.title || tpl.title_ur,
        badgeUr: `${tpl.fields?.length || 0} فیلڈز · ${tpl.language.toUpperCase()}`,
        badgeEn: `${tpl.fields?.length || 0} Fields · ${tpl.language.toUpperCase()}`,
        categoryKey: hubKey,
        status: StorageService.getLegalTemplateLifecycleStatus(tpl),
      };
    });

    return [...portalItems, ...draftItems];
  }, [liveCategories, liveTemplates, hubOverrides, fileStatusMap]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, { portal: number; draft: number; total: number }> = {};
    orderedNineCategories.forEach((c) => {
      map[c.key] = { portal: 0, draft: 0, total: 0 };
    });
    allMovableFiles.forEach((item) => {
      if (item.status === 'deleted') return;
      if (!map[item.categoryKey]) {
        map[item.categoryKey] = { portal: 0, draft: 0, total: 0 };
      }
      if (item.kind === 'portal') map[item.categoryKey].portal += 1;
      else map[item.categoryKey].draft += 1;
      map[item.categoryKey].total += 1;
    });
    return map;
  }, [orderedNineCategories, allMovableFiles]);

  const statusCounts = useMemo(() => {
    const res = { non_deleted: 0, active: 0, unpublished: 0, suspended: 0, deleted: 0 };
    allMovableFiles.forEach((item) => {
      if (sourceFilter !== 'all' && item.categoryKey !== sourceFilter) return;
      res[item.status] += 1;
      if (item.status !== 'deleted') res.non_deleted += 1;
    });
    return res;
  }, [allMovableFiles, sourceFilter]);

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMovableFiles.filter((item) => {
      if (sourceFilter !== 'all' && item.categoryKey !== sourceFilter) return false;
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (statusFilter === 'non_deleted') {
        if (item.status === 'deleted') return false;
      } else if (item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.titleUr} ${item.titleEn} ${item.badgeUr} ${item.badgeEn} ${item.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allMovableFiles, sourceFilter, kindFilter, statusFilter, searchQuery]);

  const triggerSync = (msg: string) => {
    setTick((t) => t + 1);
    onRefreshAll();
    setNotice(msg);
  };

  // --- CATEGORY LIFECYCLE ACTIONS ---
  const handleSetCategoryStatus = (
    catKey: RevenueHubCategoryKey,
    nextStatus: CatalogItemLifecycleStatus
  ) => {
    if (!canWrite) return;
    StorageService.setHubCategoryStatus(catKey, nextStatus);
    setConfirmDeleteCatKey(null);
    const meta = catMetaByKey.get(catKey);
    const title = isUrdu ? meta?.titleUr || catKey : meta?.titleEn || catKey;
    const labelMap: Record<CatalogItemLifecycleStatus, string> = isUrdu
      ? {
          active: `کیٹیگری شائع / فعال کر دی گئی: ${title}`,
          unpublished: `کیٹیگری ان پبلش (چھپا دی) گئی: ${title}`,
          suspended: `کیٹیگری معطل (Suspend) کر دی گئی: ${title}`,
          deleted: `کیٹیگری حذف کر دی گئی: ${title}`,
        }
      : {
          active: `Category published & active: ${title}`,
          unpublished: `Category unpublished: ${title}`,
          suspended: `Category suspended: ${title}`,
          deleted: `Category deleted: ${title}`,
        };
    triggerSync(labelMap[nextStatus]);
  };

  // --- SINGLE FILE MOVE & LIFECYCLE ACTIONS ---
  const handleMoveSingle = (item: UnifiedMovableFile, targetKey: RevenueHubCategoryKey) => {
    if (!canWrite || item.categoryKey === targetKey) return;
    if (item.kind === 'portal') {
      StorageService.setHubFileCategoryOverride(item.id, targetKey);
    } else {
      const targetCatId = HUB_KEY_TO_MAIN_CATEGORY_ID[targetKey];
      if (!targetCatId) return;
      StorageService.moveLegalTemplateToCategory(item.id, targetCatId);
    }
    setSelectedUids((prev) => {
      if (!prev.has(item.uid)) return prev;
      const next = new Set(prev);
      next.delete(item.uid);
      return next;
    });
    const destMeta = catMetaByKey.get(targetKey);
    triggerSync(
      isUrdu
        ? `"${item.titleUr}" منتقل کر دی گئی → ${destMeta?.titleUr || ''}`
        : `Moved "${item.titleEn}" → ${destMeta?.titleEn || ''}`
    );
  };

  const handleSetFileStatus = (
    item: UnifiedMovableFile,
    nextStatus: CatalogItemLifecycleStatus
  ) => {
    if (!canWrite) return;
    if (item.kind === 'portal') {
      StorageService.setHubFileStatus(item.id, nextStatus);
    } else if (nextStatus === 'deleted') {
      StorageService.deleteLegalTemplatePermanently(item.id);
    } else {
      StorageService.setLegalTemplateLifecycleStatus(item.id, nextStatus);
    }
    setConfirmDeleteFileUid(null);
    setSelectedUids((prev) => {
      if (!prev.has(item.uid)) return prev;
      const next = new Set(prev);
      next.delete(item.uid);
      return next;
    });
    const title = isUrdu ? item.titleUr : item.titleEn;
    const msgMap: Record<CatalogItemLifecycleStatus, string> = isUrdu
      ? {
          active: `فائل شائع / بحال کر دی گئی: ${title}`,
          unpublished: `فائل ان پبلش کر دی گئی: ${title}`,
          suspended: `فائل معطل (Suspend) کر دی گئی: ${title}`,
          deleted: `فائل حذف کر دی گئی: ${title}`,
        }
      : {
          active: `File published / restored: ${title}`,
          unpublished: `File unpublished: ${title}`,
          suspended: `File suspended: ${title}`,
          deleted: `File deleted: ${title}`,
        };
    triggerSync(msgMap[nextStatus]);
  };

  // --- BULK ACTIONS ---
  const handleBulkMoveSelected = () => {
    if (!canWrite || selectedUids.size === 0) return;
    const targetCatId = HUB_KEY_TO_MAIN_CATEGORY_ID[bulkTargetKey];
    if (!targetCatId) return;

    let movedCount = 0;
    allMovableFiles.forEach((item) => {
      if (!selectedUids.has(item.uid)) return;
      if (item.categoryKey === bulkTargetKey) return;
      if (item.kind === 'portal') {
        StorageService.setHubFileCategoryOverride(item.id, bulkTargetKey);
        movedCount += 1;
      } else if (StorageService.moveLegalTemplateToCategory(item.id, targetCatId)) {
        movedCount += 1;
      }
    });

    setSelectedUids(new Set());
    const destMeta = catMetaByKey.get(bulkTargetKey);
    triggerSync(
      isUrdu
        ? `${movedCount} فائلیں کامیابی سے منتقل کر دی گئیں → ${destMeta?.titleUr || ''}`
        : `Successfully moved ${movedCount} files → ${destMeta?.titleEn || ''}`
    );
  };

  const handleBulkStatusChange = (nextStatus: CatalogItemLifecycleStatus) => {
    if (!canWrite || selectedUids.size === 0) return;
    let count = 0;
    allMovableFiles.forEach((item) => {
      if (!selectedUids.has(item.uid)) return;
      if (item.kind === 'portal') {
        StorageService.setHubFileStatus(item.id, nextStatus);
        count += 1;
      } else if (nextStatus === 'deleted') {
        if (StorageService.deleteLegalTemplatePermanently(item.id)) count += 1;
      } else if (StorageService.setLegalTemplateLifecycleStatus(item.id, nextStatus)) {
        count += 1;
      }
    });
    setSelectedUids(new Set());
    setConfirmBulkDelete(false);
    const labelMap: Record<CatalogItemLifecycleStatus, string> = isUrdu
      ? {
          active: `${count} فائلیں شائع / فعال کر دی گئیں۔`,
          unpublished: `${count} فائلیں ان پبلش کر دی گئیں۔`,
          suspended: `${count} فائلیں معطل (Suspend) کر دی گئیں۔`,
          deleted: `${count} فائلیں حذف کر دی گئیں۔`,
        }
      : {
          active: `Published / restored ${count} files.`,
          unpublished: `Unpublished ${count} files.`,
          suspended: `Suspended ${count} files.`,
          deleted: `Deleted ${count} files.`,
        };
    triggerSync(labelMap[nextStatus]);
  };

  const toggleSelectUid = (uid: string) => {
    setSelectedUids((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  };

  const allVisibleSelected =
    filteredFiles.length > 0 && filteredFiles.every((f) => selectedUids.has(f.uid));

  const toggleSelectAllVisible = () => {
    if (allVisibleSelected) {
      setSelectedUids((prev) => {
        const next = new Set(prev);
        filteredFiles.forEach((f) => next.delete(f.uid));
        return next;
      });
    } else {
      setSelectedUids((prev) => {
        const next = new Set(prev);
        filteredFiles.forEach((f) => next.add(f.uid));
        return next;
      });
    }
  };

  const activeSelectedCatMeta =
    sourceFilter !== 'all' ? catMetaByKey.get(sourceFilter) || null : null;
  const activeSelectedCatStatus =
    sourceFilter !== 'all' ? getCategoryStatus(sourceFilter) : 'active';

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-400">
              <ArrowRightLeft className="w-4 h-4" />
              <span>
                {isUrdu
                  ? 'ڈرافٹ مینجمنٹ — کیٹیگری 1 تا 9 اور فائل کنٹرول (منتقل · شائع/ان پبلش · معطل · حذف)'
                  : 'DRAFT MANAGEMENT — CATEGORIES 1–9 & FILE CONTROL (MOVE · PUBLISH/UNPUBLISH · SUSPEND · DELETE)'}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              {isUrdu
                ? 'ڈرافٹ مینجمنٹ: تمام کیٹیگریز (1 تا 9) اور فائلیں منظم کریں'
                : 'Draft Management: Organize Categories (1–9) & All Files'}
            </h3>
            <p className="text-xs text-slate-400">
              {isUrdu
                ? 'کسی بھی کیٹیگری (1 تا 9) کو منتخب کر کے اسے شائع/فعال، ان پبلش، معطل یا حذف/بحال کریں، اور اندر موجود فائلوں کو ایک کلک یا بلک سلیکٹ سے منتقل، ان پبلش، معطل یا حذف کریں۔'
                : 'Select any Category (1–9) below to Publish/Restore, Unpublish, Suspend, or Delete it — and manage individual or bulk files with 1-click Move, Unpublish, Suspend, or Delete.'}
            </p>
          </div>
        </div>

        {notice && (
          <div className="px-3.5 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-600 text-emerald-200 text-xs font-bold flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{notice}</span>
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-emerald-300 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* 8 Category Live Count & Status Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          <button
            type="button"
            onClick={() => {
              setSourceFilter('all');
              setSelectedUids(new Set());
              setConfirmDeleteCatKey(null);
            }}
            className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer ${
              sourceFilter === 'all'
                ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-amber-400/60'
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 truncate">
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'تمام فائلیں' : 'All Files'}</span>
              </span>
              <span className="font-mono tabular-nums">
                {allMovableFiles.filter((f) => f.status !== 'deleted').length}
              </span>
            </div>
            <div className={`text-[10px] mt-1 ${sourceFilter === 'all' ? 'text-slate-900' : 'text-slate-400'}`}>
              {isUrdu ? 'تمام 8 کیٹیگریز' : 'Across all 8 categories'}
            </div>
          </button>

          {orderedNineCategories.map((cat) => {
            const active = sourceFilter === cat.key;
            const counts = countsByCategory[cat.key] || { portal: 0, draft: 0, total: 0 };
            const catStatus = getCategoryStatus(cat.key);
            const badge = getStatusBadge(catStatus, isUrdu);
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => {
                  setSourceFilter(cat.key);
                  setSelectedUids(new Set());
                  setConfirmDeleteCatKey(null);
                }}
                className={`p-2.5 rounded-xl border text-start transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                    : catStatus === 'deleted'
                    ? 'bg-rose-950/35 text-rose-200 border-rose-800/70 opacity-80'
                    : catStatus === 'suspended'
                    ? 'bg-amber-950/30 text-amber-200 border-amber-700/60'
                    : catStatus === 'unpublished'
                    ? 'bg-slate-950/60 text-slate-400 border-slate-700'
                    : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-emerald-500/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                  <span className="truncate">{isUrdu ? cat.titleUr : cat.titleEn}</span>
                  <span
                    className={`font-mono tabular-nums px-1.5 py-0.5 rounded text-[10px] shrink-0 ${
                      active
                        ? 'bg-slate-950/20 text-slate-950'
                        : counts.total === 0
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {counts.total}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 mt-1">
                  <span
                    className={`text-[10px] truncate ${
                      active ? 'text-slate-900' : 'text-slate-400'
                    }`}
                  >
                    {counts.total === 0
                      ? isUrdu
                        ? 'خالی / صاف'
                        : 'Empty'
                      : isUrdu
                      ? `${counts.portal} ٹولز · ${counts.draft} ڈرافٹس`
                      : `${counts.portal} Tools · ${counts.draft} Drafts`}
                  </span>
                  {catStatus !== 'active' && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold border shrink-0 ${
                        active ? 'bg-slate-950 text-amber-300 border-slate-900' : badge.cls
                      }`}
                    >
                      {badge.label}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Category Lifecycle Control Bar (Unpublish / Suspend / Delete / Restore) */}
        {canWrite && activeSelectedCatMeta && sourceFilter !== 'all' && (
          <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-700 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center flex-wrap gap-2 min-w-0">
              <span className="text-xs font-extrabold text-white truncate">
                {isUrdu ? activeSelectedCatMeta.titleUr : activeSelectedCatMeta.titleEn}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                  getStatusBadge(activeSelectedCatStatus, isUrdu).cls
                }`}
              >
                {getStatusBadge(activeSelectedCatStatus, isUrdu).label}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {activeSelectedCatStatus !== 'active' && (
                <button
                  type="button"
                  onClick={() => handleSetCategoryStatus(sourceFilter, 'active')}
                  className="px-2.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'شائع / فعال کریں' : 'Publish / Restore'}</span>
                </button>
              )}

              {activeSelectedCatStatus !== 'unpublished' && activeSelectedCatStatus !== 'deleted' && (
                <button
                  type="button"
                  onClick={() => handleSetCategoryStatus(sourceFilter, 'unpublished')}
                  className="px-2.5 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'کیٹیگری ان پبلش کریں' : 'Unpublish Category'}</span>
                </button>
              )}

              {activeSelectedCatStatus !== 'suspended' && activeSelectedCatStatus !== 'deleted' && (
                <button
                  type="button"
                  onClick={() => handleSetCategoryStatus(sourceFilter, 'suspended')}
                  className="px-2.5 h-8 rounded-lg bg-amber-600/90 hover:bg-amber-500 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'کیٹیگری معطل کریں' : 'Suspend Category'}</span>
                </button>
              )}

              {activeSelectedCatStatus !== 'deleted' &&
                (confirmDeleteCatKey === sourceFilter ? (
                  <div className="inline-flex items-center gap-1.5 px-2 h-8 rounded-lg bg-rose-950 border border-rose-500">
                    <span className="text-[11px] font-bold text-rose-200">
                      {isUrdu ? 'واقعی حذف کریں؟' : 'Confirm delete?'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSetCategoryStatus(sourceFilter, 'deleted')}
                      className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                    >
                      {isUrdu ? 'ہاں حذف' : 'Yes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCatKey(null)}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                    >
                      {isUrdu ? 'نہیں' : 'No'}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteCatKey(sourceFilter)}
                    className="px-2.5 h-8 rounded-lg bg-rose-900/70 hover:bg-rose-700 text-rose-100 border border-rose-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'کیٹیگری حذف کریں' : 'Delete Category'}</span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Search + Type Filter + Status Filter + Bulk Action Toolbar */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isUrdu
                  ? 'فائل کا نام اردو یا انگریزی میں تلاش کریں (مثلاً بیع نامہ، وراثت، بینک)...'
                  : 'Search files by Urdu or English title...'
              }
              className="w-full h-9 ps-9 pe-8 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
            {(
              [
                { id: 'all', labelUr: 'تمام اقسام', labelEn: 'All Types' },
                { id: 'portal', labelUr: 'پورٹل ٹولز', labelEn: 'Portal Tools' },
                { id: 'draft', labelUr: 'قانونی ڈرافٹس', labelEn: 'Legal Drafts' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKindFilter(opt.id)}
                className={`px-3 h-9 rounded-lg border text-xs font-bold whitespace-nowrap cursor-pointer ${
                  kindFilter === opt.id
                    ? 'bg-emerald-700 text-white border-emerald-600'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {isUrdu ? opt.labelUr : opt.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter Strip */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {(
            [
              { id: 'non_deleted', labelUr: `موجودہ فائلیں (${statusCounts.non_deleted})`, labelEn: `All Live/Hidden (${statusCounts.non_deleted})` },
              { id: 'active', labelUr: `شائع شدہ (${statusCounts.active})`, labelEn: `Published (${statusCounts.active})` },
              { id: 'unpublished', labelUr: `ان پبلش (${statusCounts.unpublished})`, labelEn: `Unpublished (${statusCounts.unpublished})` },
              { id: 'suspended', labelUr: `معطل (${statusCounts.suspended})`, labelEn: `Suspended (${statusCounts.suspended})` },
              { id: 'deleted', labelUr: `حذف شدہ (${statusCounts.deleted})`, labelEn: `Deleted (${statusCounts.deleted})` },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                setStatusFilter(st.id);
                setSelectedUids(new Set());
              }}
              className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                statusFilter === st.id
                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {isUrdu ? st.labelUr : st.labelEn}
            </button>
          ))}
        </div>

        {/* Bulk Multi-Select Move & Status Bar */}
        {canWrite && (
          <div className="pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleSelectAllVisible}
                className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {allVisibleSelected ? (
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                ) : (
                  <Square className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span>
                  {allVisibleSelected
                    ? isUrdu
                      ? 'سب کا انتخاب ختم کریں'
                      : 'Unselect All'
                    : isUrdu
                    ? `سب منتخب کریں (${filteredFiles.length})`
                    : `Select All (${filteredFiles.length})`}
                </span>
              </button>

              {selectedUids.size > 0 && (
                <span className="text-xs font-bold text-amber-300 font-mono tabular-nums">
                  {selectedUids.size} {isUrdu ? 'منتخب' : 'Selected'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={bulkTargetKey}
                onChange={(e) => setBulkTargetKey(e.target.value as RevenueHubCategoryKey)}
                className="h-8 px-2.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {orderedNineCategories.map((cat) => (
                  <option key={cat.key} value={cat.key}>
                    {isUrdu ? cat.titleUr : cat.titleEn}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={selectedUids.size === 0}
                onClick={handleBulkMoveSelected}
                className="px-3 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'منتقل' : 'Move'}</span>
              </button>

              <button
                type="button"
                disabled={selectedUids.size === 0}
                onClick={() => handleBulkStatusChange('active')}
                className="px-2.5 h-8 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'شائع' : 'Publish'}</span>
              </button>

              <button
                type="button"
                disabled={selectedUids.size === 0}
                onClick={() => handleBulkStatusChange('unpublished')}
                className="px-2.5 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-40 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'ان پبلش' : 'Unpublish'}</span>
              </button>

              <button
                type="button"
                disabled={selectedUids.size === 0}
                onClick={() => handleBulkStatusChange('suspended')}
                className="px-2.5 h-8 rounded-lg bg-amber-600/90 hover:bg-amber-500 disabled:opacity-40 text-slate-950 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'معطل' : 'Suspend'}</span>
              </button>

              {confirmBulkDelete && selectedUids.size > 0 ? (
                <div className="inline-flex items-center gap-1 px-2 h-8 rounded-lg bg-rose-950 border border-rose-500">
                  <button
                    type="button"
                    onClick={() => handleBulkStatusChange('deleted')}
                    className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                  >
                    {isUrdu ? `حذف کریں (${selectedUids.size})` : `Confirm (${selectedUids.size})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmBulkDelete(false)}
                    className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 text-[11px] font-bold cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={selectedUids.size === 0}
                  onClick={() => setConfirmBulkDelete(true)}
                  className="px-2.5 h-8 rounded-lg bg-rose-900/80 hover:bg-rose-700 disabled:opacity-40 text-rose-100 border border-rose-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'حذف' : 'Delete'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* File Rows List with 1-Click Move + Unpublish + Suspend + Delete */}
      {filteredFiles.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2.5">
          <FolderOpen className="w-9 h-9 mx-auto text-slate-500" />
          <div className="text-sm font-bold text-white">
            {searchQuery.trim()
              ? isUrdu
                ? `"${searchQuery}" سے ملتی ہوئی کوئی فائل نہیں ملی۔`
                : `No files matched "${searchQuery}".`
              : isUrdu
              ? 'اس فلٹر / کیٹیگری میں کوئی فائل موجود نہیں۔'
              : 'No files in this category or status filter.'}
          </div>
          {sourceFilter !== 'all' && !searchQuery.trim() && statusFilter === 'non_deleted' && (
            <button
              type="button"
              onClick={() => setSourceFilter('all')}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'تمام کیٹیگریز کی فائلیں دیکھیں' : 'View All Categories Files'}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="rounded-xl bg-slate-900 border border-slate-800 divide-y divide-slate-800 overflow-hidden">
          {filteredFiles.map((item, idx) => {
            const checked = selectedUids.has(item.uid);
            const currentCatMeta = catMetaByKey.get(item.categoryKey);
            const stBadge = getStatusBadge(item.status, isUrdu);
            return (
              <div
                key={item.uid}
                className={`p-3 sm:px-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3 transition-colors ${
                  checked ? 'bg-amber-500/10' : 'hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => toggleSelectUid(item.uid)}
                      aria-label="Select file"
                      className="mt-0.5 sm:mt-0 text-slate-400 hover:text-amber-400 shrink-0 cursor-pointer"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  )}

                  <span className="text-[11px] font-mono tabular-nums text-slate-500 w-6 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>

                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border ${
                      item.kind === 'portal'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                    }`}
                  >
                    {item.kind === 'portal' ? (
                      <Wrench className="w-3.5 h-3.5" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-white leading-snug">
                        {isUrdu ? item.titleUr : item.titleEn}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                          item.kind === 'portal'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                        }`}
                      >
                        {item.kind === 'portal'
                          ? isUrdu
                            ? 'پورٹل ٹول'
                            : 'Portal Tool'
                          : isUrdu
                          ? 'قانونی ڈرافٹ'
                          : 'Legal Draft'}
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${stBadge.cls}`}
                      >
                        {stBadge.label}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {isUrdu ? item.titleEn : item.titleUr}
                      {sourceFilter === 'all' && currentCatMeta && (
                        <span className="ms-2 text-amber-300">
                          · {isUrdu ? currentCatMeta.titleUr : currentCatMeta.titleEn}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Move Dropdown + Unpublish / Suspend / Delete Controls */}
                {canWrite && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {item.status !== 'deleted' && (
                      <div className="flex items-center gap-1.5 w-full sm:w-56">
                        <ArrowRightLeft className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <select
                          aria-label={isUrdu ? 'کیٹیگری منتقل کریں' : 'Move file to category'}
                          value={item.categoryKey}
                          onChange={(e) =>
                            handleMoveSingle(item, e.target.value as RevenueHubCategoryKey)
                          }
                          className="w-full h-8 px-2 rounded-lg bg-slate-950 border border-amber-500/40 hover:border-amber-400 text-[11px] font-bold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                        >
                          {orderedNineCategories.map((optCat) => (
                            <option key={optCat.key} value={optCat.key}>
                              {isUrdu ? optCat.titleUr : optCat.titleEn}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Publish / Restore button when unpublished, suspended, or deleted */}
                    {item.status !== 'active' && (
                      <button
                        type="button"
                        onClick={() => handleSetFileStatus(item, 'active')}
                        className="px-2.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title={isUrdu ? 'شائع / بحال کریں' : 'Publish / Restore'}
                      >
                        {item.status === 'deleted' ? (
                          <RotateCcw className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        <span>{item.status === 'deleted' ? (isUrdu ? 'بحال' : 'Restore') : isUrdu ? 'شائع' : 'Publish'}</span>
                      </button>
                    )}

                    {/* Unpublish button */}
                    {item.status !== 'unpublished' && item.status !== 'deleted' && (
                      <button
                        type="button"
                        onClick={() => handleSetFileStatus(item, 'unpublished')}
                        className="px-2.5 h-8 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title={isUrdu ? 'فائل ان پبلش کریں' : 'Unpublish File'}
                      >
                        <EyeOff className="w-3 h-3" />
                        <span>{isUrdu ? 'ان پبلش' : 'Unpublish'}</span>
                      </button>
                    )}

                    {/* Suspend button */}
                    {item.status !== 'suspended' && item.status !== 'deleted' && (
                      <button
                        type="button"
                        onClick={() => handleSetFileStatus(item, 'suspended')}
                        className="px-2.5 h-8 rounded-lg bg-amber-600/85 hover:bg-amber-500 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title={isUrdu ? 'فائل معطل (Suspend) کریں' : 'Suspend File'}
                      >
                        <Ban className="w-3 h-3" />
                        <span>{isUrdu ? 'معطل' : 'Suspend'}</span>
                      </button>
                    )}

                    {/* Delete button with inline 2-click confirm */}
                    {item.status !== 'deleted' &&
                      (confirmDeleteFileUid === item.uid ? (
                        <div className="inline-flex items-center gap-1 px-2 h-8 rounded-lg bg-rose-950 border border-rose-500">
                          <span className="text-[10px] font-bold text-rose-200">
                            {isUrdu ? 'حذف؟' : 'Delete?'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSetFileStatus(item, 'deleted')}
                            className="px-1.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                          >
                            {isUrdu ? 'ہاں' : 'Yes'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteFileUid(null)}
                            className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 text-[10px] font-bold cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteFileUid(item.uid)}
                          className="px-2 h-8 rounded-lg bg-rose-900/70 hover:bg-rose-700 text-rose-200 border border-rose-700/70 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          title={isUrdu ? 'فائل حذف کریں' : 'Delete File'}
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isUrdu ? 'حذف' : 'Delete'}</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
