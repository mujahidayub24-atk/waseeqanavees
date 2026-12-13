import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Category, Subcategory, Package, PackageTierType, User } from '../../types';
import {
  StorageService,
  VENDOR_ROLE_TIERS,
  CategoryAuthorityFlags,
} from '../../services/storage';
import {
  AVAILABLE_ICONS,
  CATEGORY_ACCENTS,
  CategoryAccent,
  getCategoryAccentClasses,
  getCategoryImageUrl,
  renderCategoryIcon,
} from '../../utils/categoryIcons';
import { BUILTIN_ICON_PICTURES, compressIconPictureFile } from '../../utils/iconImage';
import {
  GripVertical,
  Plus,
  Edit3,
  Trash2,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Shield,
  Users,
  Globe,
  Layers,
  Sparkles,
  FolderPlus,
  Table2,
  Sliders,
  AlertCircle,
  ArrowUpDown,
  Upload,
} from 'lucide-react';

interface AdvancedCategoryEditorProps {
  categories: Category[];
  subcategories: Subcategory[];
  categoryStats: Record<string, { subs: number; tpls: number; docs: number }>;
  vendorsList: User[];
  currentUserFullName: string;
  currentUser?: User;
  lang: 'ur' | 'en';
  authorities: CategoryAuthorityFlags;
  canWrite: boolean;
  onRefreshData: () => void;
  onNotify: (message: string, type?: 'success' | 'error') => void;
  onOpenAiMakerModal: () => void;
  onInitiateDelete: (cat: Category) => void;
  onNavigateToSubcategories?: (categoryId: string, subcategoryId?: string) => void;
}

export const AdvancedCategoryEditor: React.FC<AdvancedCategoryEditorProps> = ({
  categories,
  subcategories,
  categoryStats,
  vendorsList,
  currentUserFullName,
  currentUser,
  lang,
  authorities,
  canWrite,
  onRefreshData,
  onNotify,
  onOpenAiMakerModal,
  onInitiateDelete,
  onNavigateToSubcategories,
}) => {
  const isUrdu = lang === 'ur';
  const allowCreate = canWrite && authorities.can_create;
  const allowEdit = canWrite && authorities.can_edit;
  const allowDelete = canWrite && authorities.can_delete;
  const allowShare = canWrite && authorities.can_share;
  const actingActor: User | string = currentUser || currentUserFullName;

  const packages: Package[] = useMemo(
    () => StorageService.getPackages().filter((p) => !p.is_archived),
    [categories]
  );

  // Ordered categories (always canonical sort_order for safe drag-reorder)
  const orderedCategories = useMemo(
    () => [...categories].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)),
    [categories]
  );

  const [editorMode, setEditorMode] = useState<'workbench' | 'matrix'>('workbench');
  const [selectedId, setSelectedId] = useState<string>(() => orderedCategories[0]?.id || '');

  // Keep selectedId valid if categories change or get deleted
  useEffect(() => {
    if (!orderedCategories.some((c) => c.id === selectedId)) {
      setSelectedId(orderedCategories[0]?.id || '');
    }
  }, [orderedCategories, selectedId]);

  const selectedCategory = useMemo(
    () => orderedCategories.find((c) => c.id === selectedId) || null,
    [orderedCategories, selectedId]
  );

  // Drag-and-drop state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Inline Quick Rename in left tree
  const [inlineRenameId, setInlineRenameId] = useState<string | null>(null);
  const [inlineRenameEn, setInlineRenameEn] = useState('');
  const [inlineRenameUr, setInlineRenameUr] = useState('');

  // Quick Create Category Drawer inside Left Tree
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [qcName, setQcName] = useState('');
  const [qcNameUr, setQcNameUr] = useState('');
  const [qcPrefix, setQcPrefix] = useState('');
  const [qcIcon, setQcIcon] = useState('Handshake');
  const [qcAccent, setQcAccent] = useState<CategoryAccent>('amber');
  const [qcRoles, setQcRoles] = useState<PackageTierType[]>(['basic', 'standard', 'premium', 'custom']);
  const [qcSyncPkgs, setQcSyncPkgs] = useState(true);

  // Inspector Panel Tabs & Form State
  const [inspectorTab, setInspectorTab] = useState<'details' | 'permissions'>('details');
  void subcategories;
  void onNavigateToSubcategories;
  const [editName, setEditName] = useState('');
  const [editNameUr, setEditNameUr] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDescUr, setEditDescUr] = useState('');
  const [editIcon, setEditIcon] = useState('FileText');
  const [editIconImage, setEditIconImage] = useState('');
  const [editAccent, setEditAccent] = useState<CategoryAccent>('amber');
  const editPicInputRef = useRef<HTMLInputElement>(null);
  const [editPrefix, setEditPrefix] = useState('');
  const [editOrder, setEditOrder] = useState(1);
  const [editActive, setEditActive] = useState(true);

  // Vendor Role & Audience Permissions Inspector State
  const [permRestrictRoles, setPermRestrictRoles] = useState(false);
  const [permRoles, setPermRoles] = useState<PackageTierType[]>(['basic', 'standard', 'premium', 'custom']);
  const [permPkgIds, setPermPkgIds] = useState<string[]>([]);
  const [permVendorIds, setPermVendorIds] = useState<string[]>([]);
  const [permGuests, setPermGuests] = useState(true);
  const [permNormal, setPermNormal] = useState(true);
  const [permVendors, setPermVendors] = useState(true);
  const [permSyncTierPackages, setPermSyncTierPackages] = useState(true);
  const [permApplyChildren, setPermApplyChildren] = useState(false);

  // Matrix header sync toggle
  const [matrixSyncPkgs, setMatrixSyncPkgs] = useState(true);

  // Inline quick subcategory add in Inspector
  const [newSubEn, setNewSubEn] = useState('');
  const [newSubUr, setNewSubUr] = useState('');

  // Sync Inspector state when selectedCategory changes
  useEffect(() => {
    if (!selectedCategory) return;
    setEditName(selectedCategory.name);
    setEditNameUr(selectedCategory.name_ur);
    setEditDesc(selectedCategory.description || '');
    setEditDescUr(selectedCategory.description_ur || '');
    setEditIcon(selectedCategory.icon || 'FileText');
    setEditIconImage(getCategoryImageUrl(selectedCategory) || '');
    setEditAccent((selectedCategory.accent_color as CategoryAccent) || 'amber');
    setEditPrefix(selectedCategory.serial_prefix || '');
    setEditOrder(selectedCategory.sort_order || 1);
    setEditActive(selectedCategory.is_active);

    const hasExplicitRoles = Array.isArray(selectedCategory.allowed_vendor_roles);
    setPermRestrictRoles(hasExplicitRoles);
    setPermRoles(
      hasExplicitRoles
        ? (selectedCategory.allowed_vendor_roles as PackageTierType[])
        : ['basic', 'standard', 'premium', 'custom']
    );
    setPermPkgIds(selectedCategory.allowed_package_ids || []);
    setPermVendorIds(selectedCategory.shared_vendor_ids || []);
    setPermGuests(selectedCategory.shared_with_guests !== false);
    setPermNormal(selectedCategory.shared_with_normal_users !== false);
    setPermVendors(selectedCategory.shared_with_vendors !== false);
    setPermApplyChildren(false);
  }, [selectedCategory]);

  // Count vendors & packages per tier role
  const roleStats = useMemo(() => {
    const map: Record<PackageTierType, { pkgCount: number; vendorCount: number }> = {
      basic: { pkgCount: 0, vendorCount: 0 },
      standard: { pkgCount: 0, vendorCount: 0 },
      premium: { pkgCount: 0, vendorCount: 0 },
      custom: { pkgCount: 0, vendorCount: 0 },
    };
    packages.forEach((p) => {
      const t = (p.tier_type || 'standard') as PackageTierType;
      if (map[t]) map[t].pkgCount += 1;
    });
    vendorsList
      .filter((v) => v.status === 'active')
      .forEach((v) => {
        const effRole = StorageService.getEffectiveVendorRole(v);
        if (map[effRole]) map[effRole].vendorCount += 1;
      });
    return map;
  }, [packages, vendorsList]);

  // Reorder Handlers (Drag & Drop + Up/Down + Jump Position)
  const commitOrderedIds = (orderedIds: string[], msgEn: string, msgUr: string) => {
    if (!allowEdit) return;
    const ok = StorageService.reorderCategories(orderedIds, actingActor);
    if (!ok) {
      onNotify(isUrdu ? 'ترتیب تبدیل کرنے کی اجازت نہیں ہے۔' : 'Reorder denied by category authorities.', 'error');
      return;
    }
    onRefreshData();
    onNotify(isUrdu ? msgUr : msgEn);
  };

  const handleDropReorder = (targetId: string) => {
    if (!allowEdit || !draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const list = [...orderedCategories];
    const fromIdx = list.findIndex((c) => c.id === draggedId);
    const toIdx = list.findIndex((c) => c.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    setDraggedId(null);
    setDragOverId(null);
    commitOrderedIds(
      list.map((c) => c.id),
      `Moved "${moved.name}" to position #${toIdx + 1}.`,
      `زمرہ "${moved.name_ur}" نمبر #${toIdx + 1} پر منتقل کر دیا گیا۔`
    );
  };

  const handleStepOrder = (catId: string, dir: 'up' | 'down') => {
    if (!allowEdit) return;
    const list = [...orderedCategories];
    const idx = list.findIndex((c) => c.id === catId);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
    const [moved] = list.splice(idx, 1);
    list.splice(swapIdx, 0, moved);
    commitOrderedIds(
      list.map((c) => c.id),
      `Reordered "${moved.name}" to #${swapIdx + 1}.`,
      `زمرہ "${moved.name_ur}" نمبر #${swapIdx + 1} پر منتقل کر دیا گیا۔`
    );
  };

  const handleJumpPosition = (catId: string, newPosOneBased: number) => {
    if (!allowEdit) return;
    const list = [...orderedCategories];
    const fromIdx = list.findIndex((c) => c.id === catId);
    const clampedTo = Math.max(0, Math.min(list.length - 1, newPosOneBased - 1));
    if (fromIdx < 0 || fromIdx === clampedTo) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(clampedTo, 0, moved);
    commitOrderedIds(
      list.map((c) => c.id),
      `Placed "${moved.name}" at position #${clampedTo + 1}.`,
      `زمرہ "${moved.name_ur}" نمبر #${clampedTo + 1} پر سیٹ کر دیا گیا۔`
    );
  };

  // Inline Quick Rename Handlers
  const startInlineRename = (cat: Category) => {
    if (!allowEdit) return;
    setInlineRenameId(cat.id);
    setInlineRenameEn(cat.name);
    setInlineRenameUr(cat.name_ur);
  };

  const commitInlineRename = (catId: string) => {
    if (!allowEdit || !inlineRenameEn.trim()) return;
    const res = StorageService.renameCategory(catId, inlineRenameEn, inlineRenameUr, actingActor);
    if (!res.success) {
      onNotify(res.error || 'Rename failed.', 'error');
      return;
    }
    setInlineRenameId(null);
    onRefreshData();
    onNotify(
      isUrdu
        ? `زمرے کا نام تبدیل ہو گیا: "${res.category?.name_ur}"`
        : `Renamed category to "${res.category?.name}".`
    );
  };

  // Quick Create Category Handler
  const handleQuickCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allowCreate) return;
    if (!qcName.trim()) {
      onNotify(isUrdu ? 'زمرے کا انگریزی نام لازمی ہے۔' : 'English category name is required.', 'error');
      return;
    }
    const nextOrder = orderedCategories.length + 1;
    const newId = `cat-${Date.now()}`;
    const newCat: Category = {
      id: newId,
      name: qcName.trim(),
      name_ur: qcNameUr.trim() || qcName.trim(),
      description: `${qcName.trim()} private deeds and legal documents.`,
      description_ur: `${qcNameUr.trim() || qcName.trim()} سے متعلق نجی دستاویزات اور معاہدے۔`,
      icon: qcIcon,
      accent_color: qcAccent,
      serial_prefix: qcPrefix.trim() ? qcPrefix.trim().toUpperCase().slice(0, 8) : undefined,
      sort_order: nextOrder,
      is_active: true,
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: true,
      shared_with_vendors: qcRoles.length > 0,
      allowed_vendor_roles: qcRoles,
    };

    const res = StorageService.saveCategory(newCat, actingActor);
    if (!res.success) {
      onNotify(res.error || 'Category creation denied.', 'error');
      return;
    }

    if (qcSyncPkgs) {
      StorageService.updateCategoryRolePermissions(
        newId,
        {
          allowed_vendor_roles: qcRoles,
          shared_with_vendors: qcRoles.length > 0,
          syncToTierPackages: true,
        },
        actingActor
      );
    }

    setQcName('');
    setQcNameUr('');
    setQcPrefix('');
    setQuickCreateOpen(false);
    setSelectedId(newId);
    onRefreshData();
    onNotify(
      isUrdu
        ? `نیا زمرہ "${newCat.name_ur}" وینڈر رولز کے ساتھ تخلیق ہو گیا۔`
        : `Created category "${newCat.name}" with vendor role permissions.`
    );
  };

  // Inspector Save Details & Rename
  const handleSaveInspectorDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !allowEdit) return;
    if (!editName.trim() || !editNameUr.trim()) {
      onNotify(
        isUrdu ? 'انگریزی اور اردو دونوں نام لازمی ہیں۔' : 'Both English and Urdu names are required.',
        'error'
      );
      return;
    }

    const resolvedVisualUrl = editIconImage.trim() || undefined;
    const updated: Category = {
      ...selectedCategory,
      name: editName.trim(),
      name_ur: editNameUr.trim(),
      description: editDesc.trim(),
      description_ur: editDescUr.trim(),
      icon: editIcon,
      icon_image: resolvedVisualUrl,
      image_url: resolvedVisualUrl,
      icon_url: resolvedVisualUrl,
      accent_color: editAccent,
      serial_prefix: editPrefix.trim() ? editPrefix.trim().toUpperCase().slice(0, 8) : undefined,
      is_active: editActive,
    };
    const res = StorageService.saveCategory(updated, actingActor);
    if (!res.success) {
      onNotify(res.error || 'Permission denied.', 'error');
      return;
    }
    if (editOrder !== (selectedCategory.sort_order || 1)) {
      handleJumpPosition(selectedCategory.id, editOrder);
    } else {
      onRefreshData();
      onNotify(
        isUrdu
          ? `زمرہ "${updated.name_ur}" کی تفصیلات محفوظ ہو گئیں۔`
          : `Saved details for "${updated.name}".`
      );
    }
  };

  // Inspector Save Vendor Role & Audience Permissions
  const handleSavePermissions = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !allowShare) return;

    const finalRoles = permRestrictRoles ? permRoles : undefined;
    const res = StorageService.updateCategoryRolePermissions(
      selectedCategory.id,
      {
        allowed_vendor_roles: finalRoles,
        allowed_package_ids: permPkgIds,
        shared_vendor_ids: permVendorIds,
        shared_with_vendors: permVendors,
        shared_with_normal_users: permNormal,
        shared_with_guests: false,
        syncToTierPackages: permRestrictRoles ? permSyncTierPackages : false,
        applyToChildren: permApplyChildren,
      },
      actingActor
    );

    if (!res.success) {
      onNotify(res.error || 'Permission update blocked.', 'error');
      return;
    }
    onRefreshData();
    onNotify(
      isUrdu
        ? `زمرہ "${selectedCategory.name_ur}" کے وینڈر رولز و اختیارات محفوظ ہو گئے۔`
        : `Updated vendor role permissions for "${selectedCategory.name}"${
            res.syncedPackages ? ` (${res.syncedPackages} package links synced)` : ''
          }.`
    );
  };

  // Matrix inline toggle handler
  const handleMatrixToggleRole = (cat: Category, roleId: PackageTierType) => {
    if (!allowShare) return;
    const currentRoles: PackageTierType[] = Array.isArray(cat.allowed_vendor_roles)
      ? cat.allowed_vendor_roles
      : ['basic', 'standard', 'premium', 'custom'];
    const exists = currentRoles.includes(roleId);
    const nextRoles = exists ? currentRoles.filter((r) => r !== roleId) : [...currentRoles, roleId];

    const res = StorageService.updateCategoryRolePermissions(
      cat.id,
      {
        allowed_vendor_roles: nextRoles,
        shared_with_vendors: nextRoles.length > 0,
        syncToTierPackages: matrixSyncPkgs,
      },
      actingActor
    );
    if (!res.success) {
      onNotify(res.error || 'Failed to update role permission.', 'error');
      return;
    }
    onRefreshData();
  };

  const handleMatrixToggleAudience = (cat: Category, field: 'shared_with_guests' | 'shared_with_normal_users') => {
    if (!allowShare) return;
    const currentVal = cat[field] !== false;
    const res = StorageService.updateCategoryRolePermissions(
      cat.id,
      {
        [field]: !currentVal,
      },
      actingActor
    );
    if (!res.success) {
      onNotify(res.error || 'Failed to update audience visibility.', 'error');
      return;
    }
    onRefreshData();
  };

  // Quick Add Sub-Category inside Inspector
  const handleAddInspectorSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || (!allowCreate && !allowEdit) || !newSubEn.trim()) return;
    const count = subcategories.filter((s) => s.category_id === selectedCategory.id).length;
    StorageService.saveSubcategory(
      {
        id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        category_id: selectedCategory.id,
        name: newSubEn.trim(),
        name_ur: newSubUr.trim() || newSubEn.trim(),
        description: `${selectedCategory.name} — ${newSubEn.trim()}`,
        description_ur: `${selectedCategory.name_ur} — ${newSubUr.trim() || newSubEn.trim()}`,
        icon: selectedCategory.icon || 'FileText',
        sort_order: count + 1,
        is_active: true,
        created_by_admin: true,
        shared_with_guests: false,
        shared_with_normal_users: selectedCategory.shared_with_normal_users !== false,
        shared_with_vendors: selectedCategory.shared_with_vendors !== false,
      },
      currentUserFullName
    );
    setNewSubEn('');
    setNewSubUr('');
    onRefreshData();
    onNotify(
      isUrdu
        ? `ذیلی زمرہ "${newSubUr.trim() || newSubEn.trim()}" شامل کر دیا گیا۔`
        : `Added sub-category "${newSubEn.trim()}".`
    );
  };

  const summarizeVendorRoles = (cat: Category) => {
    if (!cat.is_active) return isUrdu ? 'غیر فعال' : 'Inactive';
    if (cat.shared_with_vendors === false) return isUrdu ? 'وینڈرز بند' : 'Vendors Blocked';
    if (!Array.isArray(cat.allowed_vendor_roles)) {
      return isUrdu ? 'تمام وینڈر رولز (پیکج کے مطابق)' : 'All Vendor Roles (Package Scoped)';
    }
    if (cat.allowed_vendor_roles.length === 0) return isUrdu ? 'کوئی رول مجاز نہیں' : 'No Vendor Roles Allowed';
    return cat.allowed_vendor_roles
      .map((r) => VENDOR_ROLE_TIERS.find((t) => t.id === r)?.labelEn.split(' ')[0] || r)
      .join(' · ');
  };

  const selectedSubs = useMemo(
    () =>
      selectedCategory
        ? subcategories
            .filter((s) => s.category_id === selectedCategory.id)
            .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
        : [],
    [subcategories, selectedCategory]
  );

  // Live simulation of which active vendors can currently access selectedCategory
  const eligibleVendorsCount = useMemo(() => {
    if (!selectedCategory) return 0;
    return vendorsList.filter(
      (v) => v.status === 'active' && StorageService.canVendorAccessCategory(v, selectedCategory.id)
    ).length;
  }, [vendorsList, selectedCategory, categories, packages]);

  return (
    <div className="space-y-4">
      {/* Editor Sub-Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center shrink-0">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white font-serif">
              {isUrdu
                ? 'ایڈوانسڈ کیٹیگری ایڈیٹر و وینڈر رول پرمیشنز'
                : 'Advanced Category Editor & Vendor Role Access'}
            </h3>
            <p className="text-[11px] text-slate-400">
              {isUrdu
                ? 'زمرے بنائیں، نام بدلیں، حذف کریں، ڈریگ کر کے ترتیب دیں اور وینڈر رولز کی رسائی متعین کریں۔'
                : 'Create, inline-rename, safely delete, drag-reorder document categories, and configure vendor role access.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Segmented Workbench vs Role Matrix */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setEditorMode('workbench')}
              className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                editorMode === 'workbench'
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'ورک بینچ ایڈیٹر' : 'Editor Workbench'}</span>
            </button>
            <button
              type="button"
              onClick={() => setEditorMode('matrix')}
              className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                editorMode === 'matrix'
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'رول پرمیشن میٹرکس' : 'Role Permission Matrix'}</span>
            </button>
          </div>

          <button
            type="button"
            disabled={!allowCreate}
            onClick={onOpenAiMakerModal}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'AI کیٹیگری اسٹوڈیو' : 'AI Studio'}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* MODE 1: SPLIT WORKBENCH (ORDERED TREE + INSPECTOR)                */}
      {/* ================================================================= */}
      {editorMode === 'workbench' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT 5 COLS: ORDERED TREE (CREATE, RENAME, DELETE, REORDER) */}
          <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-950/60">
              <div className="text-xs font-mono text-slate-300 flex items-center gap-1.5 tabular-nums">
                <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {isUrdu
                    ? `ترتیب شدہ زمرہ جات (${orderedCategories.length})`
                    : `Document Categories (${orderedCategories.length})`}
                </span>
              </div>
              {allowCreate && (
                <button
                  type="button"
                  onClick={() => setQuickCreateOpen((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Plus className="w-3 h-3" />
                  <span>{isUrdu ? 'فوری نیا زمرہ' : 'New Category'}</span>
                </button>
              )}
            </div>

            {/* Inline Quick Create Form */}
            {quickCreateOpen && allowCreate && (
              <form
                onSubmit={handleQuickCreateCategory}
                className="p-3.5 border-b border-slate-800 bg-slate-950 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-amber-300 font-bold">
                  <span>{isUrdu ? 'فوری نیا زمرہ تخلیق کریں' : 'Quick Create Document Category'}</span>
                  <button
                    type="button"
                    onClick={() => setQuickCreateOpen(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={qcName}
                    onChange={(e) => setQcName(e.target.value)}
                    placeholder="English Name *"
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="text"
                    dir="rtl"
                    value={qcNameUr}
                    onChange={(e) => setQcNameUr(e.target.value)}
                    placeholder="اردو نام (اختیاری)"
                    className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-nastaleeq focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="grid grid-cols-12 gap-2">
                  <select
                    value={qcIcon}
                    onChange={(e) => setQcIcon(e.target.value)}
                    className="col-span-5 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-slate-200"
                  >
                    {AVAILABLE_ICONS.map((ico) => (
                      <option key={ico.name} value={ico.name}>
                        {ico.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    maxLength={8}
                    value={qcPrefix}
                    onChange={(e) => setQcPrefix(e.target.value.toUpperCase())}
                    placeholder="Prefix (DOC)"
                    className="col-span-4 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white font-mono uppercase"
                  />
                  <div className="col-span-3 flex items-center justify-end gap-1">
                    {CATEGORY_ACCENTS.slice(0, 4).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setQcAccent(a.id)}
                        className={`w-4 h-4 rounded ${a.swatchClass} ${
                          qcAccent === a.id ? 'ring-2 ring-white' : 'opacity-50'
                        }`}
                        title={a.labelEn}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-mono text-slate-400">
                    {isUrdu ? 'مجاز وینڈر رولز:' : 'Allowed Vendor Roles:'}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {VENDOR_ROLE_TIERS.map((tier) => (
                      <label key={tier.id} className="inline-flex items-center gap-1.5 text-[11px] text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={qcRoles.includes(tier.id)}
                          onChange={() =>
                            setQcRoles((prev) =>
                              prev.includes(tier.id) ? prev.filter((r) => r !== tier.id) : [...prev, tier.id]
                            )
                          }
                        />
                        <span>{tier.labelEn.split(' ')[0]}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={qcSyncPkgs}
                      onChange={(e) => setQcSyncPkgs(e.target.checked)}
                    />
                    <span>{isUrdu ? 'پیکجز میں خودکار شامل کریں' : 'Sync to tier packages'}</span>
                  </label>
                  <button
                    type="submit"
                    disabled={!qcName.trim()}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold whitespace-nowrap"
                  >
                    {isUrdu ? 'زمرہ بنائیں' : 'Create Category'}
                  </button>
                </div>
              </form>
            )}

            {/* Drag-and-Drop Reorderable Category Rows */}
            <div className="divide-y divide-slate-800/70 max-h-[620px] overflow-y-auto">
              {orderedCategories.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                  <div>{isUrdu ? 'ابھی کوئی زمرہ موجود نہیں ہے۔' : 'No document categories exist yet.'}</div>
                  {allowCreate && (
                    <button
                      type="button"
                      onClick={() => setQuickCreateOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold"
                    >
                      {isUrdu ? 'پہلا زمرہ بنائیں' : 'Create First Category'}
                    </button>
                  )}
                </div>
              ) : (
                orderedCategories.map((cat, idx) => {
                  const accent = getCategoryAccentClasses(cat.accent_color);
                  const stats = categoryStats[cat.id] || { subs: 0, tpls: 0, docs: 0 };
                  const isSelected = cat.id === selectedId;
                  const isRenaming = inlineRenameId === cat.id;
                  const isDragOver = dragOverId === cat.id && draggedId !== cat.id;

                  return (
                    <div
                      key={cat.id}
                      draggable={allowEdit && !isRenaming}
                      onDragStart={(e) => {
                        setDraggedId(cat.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverId !== cat.id) setDragOverId(cat.id);
                      }}
                      onDragLeave={() => {
                        if (dragOverId === cat.id) setDragOverId(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleDropReorder(cat.id);
                      }}
                      onDragEnd={() => {
                        setDraggedId(null);
                        setDragOverId(null);
                      }}
                      onClick={() => {
                        if (!isRenaming) setSelectedId(cat.id);
                      }}
                      className={`px-3.5 py-3 flex items-start justify-between gap-2 cursor-pointer transition-colors ${
                        isDragOver
                          ? 'bg-amber-400/15'
                          : isSelected
                          ? 'bg-slate-800/80'
                          : 'hover:bg-slate-800/35'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        {allowEdit && (
                          <span
                            className="mt-1.5 text-slate-500 hover:text-amber-400 cursor-grab active:cursor-grabbing shrink-0"
                            title={isUrdu ? 'ترتیب بدلنے کے لیے ڈریگ کریں' : 'Drag to reorder'}
                          >
                            <GripVertical className="w-4 h-4" />
                          </span>
                        )}
                        {(() => {
                          const visualUrl = getCategoryImageUrl(cat);
                          return (
                            <div
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 overflow-hidden ${
                                visualUrl ? 'border-slate-700 bg-slate-950' : accent.iconBoxClass
                              }`}
                            >
                              {visualUrl
                                ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', visualUrl)
                                : renderCategoryIcon(cat.icon, 'w-4 h-4')}
                            </div>
                          );
                        })()}

                        <div className="min-w-0 flex-1">
                          {isRenaming ? (
                            <div
                              className="space-y-1.5"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="text"
                                autoFocus
                                value={inlineRenameEn}
                                onChange={(e) => setInlineRenameEn(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    commitInlineRename(cat.id);
                                  } else if (e.key === 'Escape') {
                                    setInlineRenameId(null);
                                  }
                                }}
                                placeholder="English Name"
                                className="w-full bg-slate-950 border border-amber-500 rounded px-2 py-1 text-xs text-white focus:outline-none"
                              />
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  dir="rtl"
                                  value={inlineRenameUr}
                                  onChange={(e) => setInlineRenameUr(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      commitInlineRename(cat.id);
                                    } else if (e.key === 'Escape') {
                                      setInlineRenameId(null);
                                    }
                                  }}
                                  placeholder="اردو نام"
                                  className="flex-1 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-white font-nastaleeq focus:outline-none focus:border-amber-500"
                                />
                                <button
                                  type="button"
                                  onClick={() => commitInlineRename(cat.id)}
                                  className="p-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white"
                                  title="Save Name"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInlineRenameId(null)}
                                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                                  title="Cancel"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="text-[10px] font-mono tabular-nums text-slate-400 flex items-center gap-1.5">
                                <span>#{cat.sort_order || idx + 1}</span>
                                {cat.serial_prefix && <span>· {cat.serial_prefix}</span>}
                                <span>·</span>
                                <span className={cat.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                                  {cat.is_active ? 'ACTIVE' : 'HIDDEN'}
                                </span>
                              </div>
                              <div className="font-semibold text-xs text-white truncate mt-0.5">
                                {cat.name}
                              </div>
                              <div className="text-xs text-amber-300 font-nastaleeq truncate">
                                {cat.name_ur}
                              </div>
                              <div className="text-[10px] font-mono tabular-nums text-slate-400 mt-1 truncate">
                                {stats.subs} subs · {stats.tpls} tpls · {summarizeVendorRoles(cat)}
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Row Quick Controls: Reorder Up/Down, Inline Rename, Safe Delete */}
                      {!isRenaming && (
                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={!allowEdit || idx === 0}
                            onClick={() => handleStepOrder(cat.id, 'up')}
                            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-25"
                            title="Move Up"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!allowEdit || idx === orderedCategories.length - 1}
                            onClick={() => handleStepOrder(cat.id, 'down')}
                            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-25"
                            title="Move Down"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!allowEdit}
                            onClick={() => startInlineRename(cat)}
                            className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800 disabled:opacity-25"
                            title={isUrdu ? 'فوری نام بدلیں' : 'Quick Rename'}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!allowDelete}
                            onClick={() => onInitiateDelete(cat)}
                            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-950/50 disabled:opacity-25"
                            title={isUrdu ? 'زمرہ حذف کریں' : 'Delete Category'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT 7 COLS: CATEGORY INSPECTOR & VENDOR ROLE PERMISSIONS */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            {!selectedCategory ? (
              <div className="p-12 text-center text-xs text-slate-400">
                {isUrdu
                  ? 'ترمیم یا پرمیشنز سیٹ کرنے کے لیے بائیں جانب سے کسی زمرے کا انتخاب کریں۔'
                  : 'Select a category on the left to rename, reorder, or configure vendor role permissions.'}
              </div>
            ) : (
              <div>
                {/* Inspector Header */}
                <div className="px-5 py-4 border-b border-slate-800 bg-slate-950/50 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {(() => {
                      const visualUrl = getCategoryImageUrl(selectedCategory);
                      return (
                        <div
                          className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden ${
                            visualUrl
                              ? 'border-slate-700 bg-slate-950'
                              : getCategoryAccentClasses(selectedCategory.accent_color).iconBoxClass
                          }`}
                        >
                          {visualUrl
                            ? renderCategoryIcon(selectedCategory.icon, 'w-full h-full object-cover', visualUrl)
                            : renderCategoryIcon(selectedCategory.icon, 'w-5 h-5')}
                        </div>
                      );
                    })()}
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono tabular-nums text-slate-400">
                        {selectedCategory.id} · Order #{selectedCategory.sort_order} ·{' '}
                        <span className="text-sky-300">
                          {eligibleVendorsCount}/{vendorsList.filter((v) => v.status === 'active').length} active vendors permitted
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white font-serif truncate">
                        {selectedCategory.name} ·{' '}
                        <span className="font-nastaleeq text-amber-300">{selectedCategory.name_ur}</span>
                      </h4>
                    </div>
                  </div>

                  {/* Inspector Tabs */}
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setInspectorTab('details')}
                      className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap ${
                        inspectorTab === 'details'
                          ? 'bg-amber-400 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {isUrdu ? 'تفصیل و نام تبدیلی' : 'Details & Rename'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setInspectorTab('permissions')}
                      className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap inline-flex items-center gap-1 ${
                        inspectorTab === 'permissions'
                          ? 'bg-sky-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Shield className="w-3 h-3" />
                      <span>{isUrdu ? 'وینڈر رول پرمیشنز' : 'Vendor Role Permissions'}</span>
                    </button>
                  </div>
                </div>

                {/* INSPECTOR TAB 1: DETAILS, RENAME, POSITION & APPEARANCE */}
                {inspectorTab === 'details' && (
                  <form onSubmit={handleSaveInspectorDetails} className="p-5 space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">
                          {isUrdu ? 'زمرے کا انگریزی نام *' : 'Category Name (English) *'}
                        </label>
                        <input
                          type="text"
                          required
                          disabled={!allowEdit}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500 disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-medium mb-1 font-nastaleeq">
                          {isUrdu ? 'زمرے کا اردو نام *' : 'Category Name (Urdu) *'}
                        </label>
                        <input
                          type="text"
                          required
                          dir="rtl"
                          disabled={!allowEdit}
                          value={editNameUr}
                          onChange={(e) => setEditNameUr(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-amber-200 font-nastaleeq focus:outline-none focus:border-amber-500 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Description (English)</label>
                        <textarea
                          rows={2}
                          disabled={!allowEdit}
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white resize-none focus:outline-none focus:border-amber-500 disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-300 font-medium mb-1 font-nastaleeq">تفصیل (اردو)</label>
                        <textarea
                          rows={2}
                          dir="rtl"
                          disabled={!allowEdit}
                          value={editDescUr}
                          onChange={(e) => setEditDescUr(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 font-nastaleeq resize-none focus:outline-none focus:border-amber-500 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Accent Color</label>
                        <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg p-2">
                          {CATEGORY_ACCENTS.map((a) => (
                            <button
                              key={a.id}
                              type="button"
                              disabled={!allowEdit}
                              onClick={() => setEditAccent(a.id)}
                              className={`w-5 h-5 rounded ${a.swatchClass} ${
                                editAccent === a.id ? 'ring-2 ring-white scale-110' : 'opacity-45 hover:opacity-90'
                              }`}
                              title={a.labelEn}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Serial Prefix</label>
                        <input
                          type="text"
                          maxLength={8}
                          disabled={!allowEdit}
                          value={editPrefix}
                          onChange={(e) => setEditPrefix(e.target.value.toUpperCase())}
                          placeholder="e.g. TEN"
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-300 font-medium mb-1">Display Position</label>
                        <select
                          disabled={!allowEdit}
                          value={editOrder}
                          onChange={(e) => setEditOrder(Number(e.target.value))}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono tabular-nums"
                        >
                          {orderedCategories.map((_, i) => (
                            <option key={i + 1} value={i + 1}>
                              Position #{i + 1}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!allowEdit}
                            checked={editActive}
                            onChange={(e) => setEditActive(e.target.checked)}
                          />
                          <span className="text-slate-200 font-medium">
                            {editActive ? (isUrdu ? 'فعال (Active)' : 'Active') : isUrdu ? 'معطل' : 'Hidden'}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Icon Selector */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-slate-300 font-medium">Category Icon</span>
                        <span className="text-[11px] font-mono text-amber-300">{editIcon}</span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 mb-2">
                        <input
                          ref={editPicInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            try {
                              const url = await compressIconPictureFile(file, 144);
                              setEditIconImage(url);
                            } catch (err: any) {
                              onNotify(err?.message || 'Could not load image.', 'error');
                            }
                          }}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 overflow-hidden flex items-center justify-center shrink-0">
                              {editIconImage
                                ? renderCategoryIcon(editIcon, 'w-full h-full object-cover', editIconImage)
                                : renderCategoryIcon(editIcon, 'w-4 h-4 text-amber-400')}
                            </div>
                            <span className="text-[11px] font-semibold text-slate-200">
                              {isUrdu ? 'چھوٹی آئیکون تصویر / URL:' : 'Icon Picture / Image URL:'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!allowEdit}
                              onClick={() => editPicInputRef.current?.click()}
                              className="px-2 py-1 rounded bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold text-[10px] inline-flex items-center gap-1"
                            >
                              <Upload className="w-3 h-3" />
                              <span>{isUrdu ? 'اپ لوڈ' : 'Upload'}</span>
                            </button>
                            {editIconImage && (
                              <button
                                type="button"
                                disabled={!allowEdit}
                                onClick={() => setEditIconImage('')}
                                className="px-2 py-1 rounded bg-slate-800 hover:bg-rose-900/60 text-rose-300 text-[10px]"
                              >
                                {isUrdu ? 'ہٹائیں' : 'Remove'}
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          type="url"
                          disabled={!allowEdit}
                          value={editIconImage.startsWith('data:') ? '' : editIconImage}
                          onChange={(e) => setEditIconImage(e.target.value)}
                          placeholder="https://example.com/category-icon.png"
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-500"
                        />
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                          {BUILTIN_ICON_PICTURES.map((pic) => (
                            <button
                              key={pic.id}
                              type="button"
                              disabled={!allowEdit}
                              onClick={() => {
                                setEditIconImage(pic.dataUrl);
                                setEditIcon(pic.matchingIcon);
                              }}
                              title={isUrdu ? pic.labelUr : pic.labelEn}
                              className={`w-9 h-9 rounded-lg overflow-hidden border-2 shrink-0 ${
                                editIconImage === pic.dataUrl ? 'border-amber-400' : 'border-slate-800'
                              }`}
                            >
                              <img src={pic.dataUrl} alt={pic.labelEn} className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 bg-slate-950 p-2 rounded-xl border border-slate-800 max-h-40 overflow-y-auto">
                        {AVAILABLE_ICONS.map((ico) => (
                          <button
                            key={ico.name}
                            type="button"
                            disabled={!allowEdit}
                            onClick={() => {
                              setEditIcon(ico.name);
                              setEditIconImage('');
                            }}
                            className={`p-1.5 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors ${
                              !editIconImage && editIcon === ico.name
                                ? 'bg-amber-400 text-slate-950 font-bold'
                                : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800/70'
                            }`}
                          >
                            {renderCategoryIcon(ico.name, 'w-3.5 h-3.5')}
                            <span className="text-[9px] font-mono truncate max-w-full">{ico.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={!allowDelete}
                        onClick={() => onInitiateDelete(selectedCategory)}
                        className="px-3.5 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-800/80 text-rose-300 font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'زمرہ حذف کریں' : 'Delete Category'}</span>
                      </button>

                      <button
                        type="submit"
                        disabled={!allowEdit}
                        className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold inline-flex items-center gap-1.5"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isUrdu ? 'نام و تفصیل محفوظ کریں' : 'Save Category Changes'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* INSPECTOR TAB 2: CUSTOM VENDOR ROLE PERMISSIONS */}
                {inspectorTab === 'permissions' && (
                  <form onSubmit={handleSavePermissions} className="p-5 space-y-4 text-xs">
                    {/* Role Restriction Mode Switch */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                      <div>
                        <div className="font-bold text-white">
                          {isUrdu
                            ? 'کسٹم وینڈر رول پرمیشنز (Vendor Role Access Control)'
                            : 'Custom Vendor Role Access Control'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {isUrdu
                            ? 'منتخب کریں کہ کون سے وینڈر رولز/درجات اس زمرے کی دستاویزات استعمال کر سکتے ہیں۔'
                            : 'Define exactly which vendor roles/tiers, packages, and user groups can access this category.'}
                        </div>
                      </div>
                      <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          disabled={!allowShare}
                          checked={permRestrictRoles}
                          onChange={(e) => setPermRestrictRoles(e.target.checked)}
                        />
                        <span className="font-semibold text-amber-300">
                          {isUrdu ? 'کسٹم رول فلٹر فعال کریں' : 'Enforce Custom Role Rules'}
                        </span>
                      </label>
                    </div>

                    {/* Vendor Roles Matrix Cards (Flat 1px Hairline Border) */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                          {isUrdu ? 'وینڈر رولز منتخب کریں' : 'Permitted Vendor Roles'}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!allowShare}
                            onClick={() => {
                              setPermRestrictRoles(true);
                              setPermVendors(true);
                              setPermRoles(['basic', 'standard', 'premium', 'custom']);
                            }}
                            className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-emerald-300 text-[11px]"
                          >
                            All Roles
                          </button>
                          <button
                            type="button"
                            disabled={!allowShare}
                            onClick={() => {
                              setPermRestrictRoles(true);
                              setPermVendors(true);
                              setPermRoles(['standard', 'premium', 'custom']);
                            }}
                            className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-sky-300 text-[11px]"
                          >
                            Standard + Premium
                          </button>
                          <button
                            type="button"
                            disabled={!allowShare}
                            onClick={() => {
                              setPermRestrictRoles(true);
                              setPermVendors(true);
                              setPermRoles(['premium']);
                            }}
                            className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-amber-300 text-[11px]"
                          >
                            Premium Only
                          </button>
                          <button
                            type="button"
                            disabled={!allowShare}
                            onClick={() => {
                              setPermRestrictRoles(true);
                              setPermRoles([]);
                              setPermVendors(false);
                            }}
                            className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-rose-300 text-[11px]"
                          >
                            Block Vendors
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {VENDOR_ROLE_TIERS.map((tier) => {
                          const checked = permRestrictRoles ? permRoles.includes(tier.id) : true;
                          const stats = roleStats[tier.id];
                          return (
                            <label
                              key={tier.id}
                              className={`p-3 rounded-lg border flex items-start gap-2.5 cursor-pointer transition-colors ${
                                !permRestrictRoles
                                  ? 'bg-slate-950/60 border-slate-800/80 opacity-80'
                                  : checked
                                  ? 'bg-slate-950 border-amber-400/50'
                                  : 'bg-slate-950 border-slate-800 opacity-65'
                              }`}
                            >
                              <input
                                type="checkbox"
                                disabled={!allowShare}
                                checked={checked}
                                onChange={() => {
                                  if (!permRestrictRoles) {
                                    setPermRestrictRoles(true);
                                    setPermRoles(
                                      VENDOR_ROLE_TIERS.map((t) => t.id).filter((id) => id !== tier.id)
                                    );
                                    return;
                                  }
                                  setPermRoles((prev) =>
                                    prev.includes(tier.id)
                                      ? prev.filter((r) => r !== tier.id)
                                      : [...prev, tier.id]
                                  );
                                }}
                                className="mt-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="font-bold text-white flex items-center justify-between gap-2">
                                  <span>{isUrdu ? tier.labelUr : tier.labelEn}</span>
                                  <span className="text-[10px] font-mono tabular-nums text-slate-400">
                                    {stats.pkgCount} pkg · {stats.vendorCount} vendors
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5">{tier.descriptionEn}</div>
                              </div>
                            </label>
                          );
                        })}
                      </div>

                      {!permRestrictRoles && (
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>
                            {isUrdu
                              ? 'کسٹم رول فلٹر بند ہے — رسائی صرف وینڈر پیکج کی فہرست کے مطابق ہوگی۔ کسی بھی رول کو ٹوگل کر کے فلٹر آن کریں۔'
                              : 'Custom role restriction is off — access follows package category lists. Toggle any role above to enforce role rules.'}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Package Overrides & Sync */}
                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                          {isUrdu ? 'مخصوص پیکجز اور وینڈرز (اختیاری)' : 'Package & Vendor Overrides (Optional)'}
                        </span>
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-sky-300 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!allowShare || !permRestrictRoles}
                            checked={permSyncTierPackages}
                            onChange={(e) => setPermSyncTierPackages(e.target.checked)}
                          />
                          <span>
                            {isUrdu
                              ? 'منتخب رولز کے پیکجز میں خودکار اپ ڈیٹ کریں'
                              : 'Sync category into matching tier packages'}
                          </span>
                        </label>
                      </div>

                      {packages.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {packages.map((pkg) => (
                            <label
                              key={pkg.id}
                              className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 cursor-pointer text-[11px]"
                            >
                              <input
                                type="checkbox"
                                disabled={!allowShare}
                                checked={permPkgIds.includes(pkg.id)}
                                onChange={() =>
                                  setPermPkgIds((prev) =>
                                    prev.includes(pkg.id) ? prev.filter((id) => id !== pkg.id) : [...prev, pkg.id]
                                  )
                                }
                              />
                              <span className="truncate text-slate-200">
                                {pkg.name} ({pkg.tier_type || 'standard'})
                              </span>
                            </label>
                          ))}
                        </div>
                      )}

                      {vendorsList.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>
                              {isUrdu
                                ? 'صرف مخصوص وینڈرز (خالی = تمام مجاز رولز)'
                                : 'Whitelist Specific Vendors (Empty = All matching roles)'}
                            </span>
                            {permVendorIds.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setPermVendorIds([])}
                                className="text-amber-300 underline"
                              >
                                Clear ({permVendorIds.length})
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-28 overflow-y-auto">
                            {vendorsList.map((v) => {
                              const vRole = StorageService.getEffectiveVendorRole(v);
                              return (
                                <label
                                  key={v.id}
                                  className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer text-[11px]"
                                >
                                  <span className="inline-flex items-center gap-2 min-w-0">
                                    <input
                                      type="checkbox"
                                      disabled={!allowShare}
                                      checked={permVendorIds.includes(v.id)}
                                      onChange={() =>
                                        setPermVendorIds((prev) =>
                                          prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]
                                        )
                                      }
                                    />
                                    <span className="truncate text-slate-200">{v.full_name}</span>
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                                    {v.vendor_code || v.status} · {vRole}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Audience Visibility & Child Cascade */}
                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                        {isUrdu ? 'عوامی و صارف مرئیت' : 'Audience Portal Visibility'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!allowShare}
                            checked={permGuests}
                            onChange={(e) => setPermGuests(e.target.checked)}
                          />
                          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="text-slate-200">{isUrdu ? 'غیر رجسٹرڈ' : 'Guests'}</span>
                        </label>
                        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!allowShare}
                            checked={permNormal}
                            onChange={(e) => setPermNormal(e.target.checked)}
                          />
                          <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="text-slate-200">{isUrdu ? 'عام صارفین' : 'Normal Users'}</span>
                        </label>
                        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!allowShare}
                            checked={permVendors}
                            onChange={(e) => setPermVendors(e.target.checked)}
                          />
                          <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="text-slate-200">{isUrdu ? 'وینڈرز' : 'Vendors'}</span>
                        </label>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                        <label className="inline-flex items-center gap-2 text-slate-300 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={!allowShare}
                            checked={permApplyChildren}
                            onChange={(e) => setPermApplyChildren(e.target.checked)}
                          />
                          <span>
                            {isUrdu
                              ? 'ذیلی زمروں اور ٹیمپلیٹس پر بھی یہی مرئیت لاگو کریں'
                              : 'Apply audience visibility to child sub-categories & templates'}
                          </span>
                        </label>

                        <button
                          type="submit"
                          disabled={!allowShare}
                          className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold inline-flex items-center gap-1.5"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>{isUrdu ? 'رول پرمیشنز محفوظ کریں' : 'Save Role Permissions'}</span>
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODE 2: CROSS-CATEGORY VENDOR ROLE PERMISSION MATRIX               */}
      {/* ================================================================= */}
      {editorMode === 'matrix' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 bg-slate-950/70 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-bold text-white block">
                {isUrdu
                  ? 'کل زمرہ جات × وینڈر رولز اجازت نامہ میٹرکس'
                  : 'Category × Vendor Role Access Matrix'}
              </span>
              <span className="text-[11px] text-slate-400">
                {isUrdu
                  ? 'کسی بھی خانے پر کلک کر کے اس وینڈر رول یا صارف درجے کی رسائی فوری طور پر آن یا آف کریں۔'
                  : 'Click any cell checkbox to immediately grant or revoke category access for that vendor role or user tier.'}
              </span>
            </div>
            <label className="inline-flex items-center gap-2 text-sky-300 cursor-pointer">
              <input
                type="checkbox"
                checked={matrixSyncPkgs}
                onChange={(e) => setMatrixSyncPkgs(e.target.checked)}
              />
              <span>
                {isUrdu ? 'تبدیلی کو پیکجز میں بھی اپ ڈیٹ کریں' : 'Sync changes to matching tier packages'}
              </span>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 font-mono text-[10px] uppercase">
                <tr>
                  <th className="py-3 px-4 w-16">#</th>
                  <th className="py-3 px-4">{isUrdu ? 'زمرہ' : 'Document Category'}</th>
                  {VENDOR_ROLE_TIERS.map((tier) => (
                    <th key={tier.id} className="py-3 px-3 text-center">
                      {tier.labelEn.split(' ')[0]}
                    </th>
                  ))}
                  <th className="py-3 px-3 text-center">Normal</th>
                  <th className="py-3 px-4 text-end">{isUrdu ? 'کارروائی' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {orderedCategories.map((cat, idx) => {
                  const accent = getCategoryAccentClasses(cat.accent_color);
                  const hasExplicitRoles = Array.isArray(cat.allowed_vendor_roles);
                  return (
                    <tr key={cat.id} className="hover:bg-slate-800/35 transition-colors">
                      <td className="py-2.5 px-4 font-mono tabular-nums text-slate-400 font-bold">
                        #{cat.sort_order || idx + 1}
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          {(() => {
                            const visualUrl = getCategoryImageUrl(cat);
                            return (
                              <div
                                className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 overflow-hidden ${
                                  visualUrl ? 'border-slate-700 bg-slate-950' : accent.iconBoxClass
                                }`}
                              >
                                {visualUrl
                                  ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', visualUrl)
                                  : renderCategoryIcon(cat.icon, 'w-3.5 h-3.5')}
                              </div>
                            );
                          })()}
                          <div>
                            <div className="font-semibold text-white">{cat.name}</div>
                            <div className="text-[11px] font-nastaleeq text-amber-300">{cat.name_ur}</div>
                          </div>
                        </div>
                      </td>
                      {VENDOR_ROLE_TIERS.map((tier) => {
                        const checked =
                          cat.shared_with_vendors !== false &&
                          (!hasExplicitRoles || cat.allowed_vendor_roles!.includes(tier.id));
                        return (
                          <td key={tier.id} className="py-2.5 px-3 text-center">
                            <input
                              type="checkbox"
                              disabled={!allowShare}
                              checked={checked}
                              onChange={() => handleMatrixToggleRole(cat, tier.id)}
                              className="w-4 h-4 accent-amber-400 cursor-pointer disabled:opacity-40"
                              aria-label={`${cat.name} access for ${tier.labelEn}`}
                            />
                          </td>
                        );
                      })}
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          disabled={!allowShare}
                          checked={cat.shared_with_normal_users !== false}
                          onChange={() => handleMatrixToggleAudience(cat, 'shared_with_normal_users')}
                          className="w-4 h-4 accent-sky-400 cursor-pointer disabled:opacity-40"
                          aria-label={`${cat.name} access for Normal Users`}
                        />
                      </td>
                      <td className="py-2.5 px-4 text-end">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(cat.id);
                              setInspectorTab('permissions');
                              setEditorMode('workbench');
                            }}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px]"
                          >
                            {isUrdu ? 'ایڈٹ' : 'Inspect'}
                          </button>
                          <button
                            type="button"
                            disabled={!allowDelete}
                            onClick={() => onInitiateDelete(cat)}
                            className="p-1 rounded text-slate-400 hover:text-rose-400 disabled:opacity-30"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
