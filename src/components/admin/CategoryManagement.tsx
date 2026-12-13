import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Category, Subcategory, LegalFormTemplate, VendorGeneratedDocument, User } from '../../types';
import { StorageService, getCategoryAuthorities } from '../../services/storage';
import { runAiCategoryAssist } from '../../services/aiAssistant';
import { BUILTIN_ICON_PICTURES, compressIconPictureFile } from '../../utils/iconImage';
import {
  CATEGORY_ACCENTS,
  getCategoryAccentClasses,
  AVAILABLE_ICONS,
  getCategoryImageUrl,
  renderCategoryIcon,
  type CategoryAccent,
} from '../../utils/categoryIcons';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Check,
  X,
  ChevronUp,
  ChevronDown,
  Layers,
  ArrowUpDown,
  AlertTriangle,
  FolderOpen,
  FolderCheck,
  ChevronRight,
  LayoutGrid,
  List,
  Sparkles,
  Copy,
  Eye,
  Loader2,
  Share2,
  Globe,
  Lock,
  Link2,
  Sliders,
  Upload,
  Image as ImageIcon,
  Handshake,
  Scale,
  Building,
  Home,
  Car,
  FileText,
  FileCheck,
  FileSignature,
  Receipt,
  Banknote,
  Briefcase,
  Shield,
  Users,
  Landmark,
  Scroll,
  Key,
  ClipboardCheck,
  Award,
  AlertCircle,
} from 'lucide-react';
import { AdvancedCategoryEditor } from './AdvancedCategoryEditor';
import { UnifiedCategoryDraftModal } from './UnifiedCategoryDraftModal';

export {
  CATEGORY_ACCENTS,
  getCategoryAccentClasses,
  AVAILABLE_ICONS,
  getCategoryImageUrl,
  renderCategoryIcon,
};
export type { CategoryAccent };

export interface CategoryManagementProps {
  currentUserFullName: string;
  currentUser?: User;
  lang: 'ur' | 'en';
  canWrite?: boolean;
  defaultViewMode?: 'editor' | 'grid' | 'table';
  onRefreshAll: () => void;
  onNavigateToSubcategories?: (categoryId: string, subcategoryId?: string) => void;
}

interface StarterSubDraft {
  tempId: string;
  name: string;
  name_ur: string;
  description: string;
  description_ur: string;
}

export const CategoryManagement: React.FC<CategoryManagementProps> = ({
  currentUserFullName,
  currentUser,
  lang,
  canWrite = true,
  defaultViewMode = 'editor',
  onRefreshAll,
  onNavigateToSubcategories,
}) => {
  const isUrdu = lang === 'ur';
  const authorities = currentUser
    ? getCategoryAuthorities(currentUser)
    : { can_create: true, can_edit: true, can_delete: true, can_share: true };
  const allowCreate = canWrite && authorities.can_create;
  const allowEdit = canWrite && authorities.can_edit;
  const allowDelete = canWrite && authorities.can_delete;
  const allowShare = canWrite && authorities.can_share;
  const actingActor: User | string = currentUser || currentUserFullName;

  // Live data snapshots
  const [categories, setCategories] = useState<Category[]>(() => StorageService.getCategories());
  const [subcategories, setSubcategories] = useState<Subcategory[]>(() => StorageService.getSubcategories());
  const [templates, setTemplates] = useState<LegalFormTemplate[]>(() => StorageService.getLegalTemplates());
  const [documents, setDocuments] = useState<VendorGeneratedDocument[]>(() =>
    StorageService.getAllDocumentsForAdmin()
  );
  const vendorsList = useMemo(
    () => StorageService.getUsers().filter((u) => u.role === 'vendor'),
    [categories]
  );

  // Simple 1-line Quick Add Category bar state
  const [fastCatName, setFastCatName] = useState('');
  const [fastCatNameUr, setFastCatNameUr] = useState('');
  const builtInPackPreview = useMemo(() => StorageService.getBuiltInTemplatePackPreview(), [categories, templates]);

  useEffect(() => {
    const syncCats = () => {
      setCategories(StorageService.getCategories());
      setSubcategories(StorageService.getSubcategories());
      setTemplates(StorageService.getLegalTemplates());
      setDocuments(StorageService.getAllDocumentsForAdmin());
    };
    window.addEventListener('mae:categories-updated', syncCats);
    return () => window.removeEventListener('mae:categories-updated', syncCats);
  }, []);

  // Filtering & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [audienceFilter, setAudienceFilter] = useState<'all' | 'guests' | 'normal' | 'vendors' | 'hidden'>('all');
  const [sortBy, setSortBy] = useState<'order' | 'name' | 'subs' | 'templates'>('order');
  const [viewMode, setViewMode] = useState<'editor' | 'grid' | 'table'>(defaultViewMode);

  // Inline Expandable Subcategories Drawer per card
  const [expandedCatIds, setExpandedCatIds] = useState<Record<string, boolean>>({});
  const [quickSubName, setQuickSubName] = useState<Record<string, string>>({});
  const [quickSubNameUr, setQuickSubNameUr] = useState<Record<string, string>>({});

  // Category Maker Studio Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUnifiedDraftOpen, setIsUnifiedDraftOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [nameUr, setNameUr] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionUr, setDescriptionUr] = useState('');
  const [icon, setIcon] = useState('Handshake');
  const [iconImage, setIconImage] = useState<string>('');
  const [accentColor, setAccentColor] = useState<CategoryAccent>('amber');
  const iconPicInputRef = useRef<HTMLInputElement>(null);
  const [serialPrefix, setSerialPrefix] = useState('');
  const [sortOrder, setSortOrder] = useState<number>(1);
  const [isActive, setIsActive] = useState(true);
  const [modalShareGuests, setModalShareGuests] = useState(false);
  const [modalShareNormal, setModalShareNormal] = useState(true);
  const [modalShareVendors, setModalShareVendors] = useState(true);
  const [previewLang, setPreviewLang] = useState<'en' | 'ur'>(lang);
  const [formError, setFormError] = useState<string | null>(null);

  // Category Share Studio Modal State
  const [shareModalCategory, setShareModalCategory] = useState<Category | null>(null);
  const [shareGuests, setShareGuests] = useState(false);
  const [shareNormal, setShareNormal] = useState(true);
  const [shareVendors, setShareVendors] = useState(true);
  const [shareVendorIds, setShareVendorIds] = useState<string[]>([]);
  const [shareActive, setShareActive] = useState(true);
  const [shareApplyChildren, setShareApplyChildren] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  // AI Category Assist inside Maker Studio
  const [aiConcept, setAiConcept] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Starter Subcategories queued inside Category Maker Modal
  const [starterSubs, setStarterSubs] = useState<StarterSubDraft[]>([]);
  const [newStarterName, setNewStarterName] = useState('');
  const [newStarterNameUr, setNewStarterNameUr] = useState('');

  // Safe Deletion & Reassignment Modal State
  const [deletionModal, setDeletionModal] = useState<{
    isOpen: boolean;
    category: Category | null;
    childCount: number;
    reassignTargetId: string;
    mode: 'safe_empty' | 'reassign_or_cascade';
  }>({
    isOpen: false,
    category: null,
    childCount: 0,
    reassignTargetId: '',
    mode: 'safe_empty',
  });

  // Feedback banner
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  const refreshData = () => {
    setCategories(StorageService.getCategories());
    setSubcategories(StorageService.getSubcategories());
    setTemplates(StorageService.getLegalTemplates());
    setDocuments(StorageService.getAllDocumentsForAdmin());
    onRefreshAll();
  };

  // Precompute counts per category
  const categoryStats = useMemo(() => {
    const map: Record<string, { subs: number; tpls: number; docs: number }> = {};
    categories.forEach((c) => {
      map[c.id] = { subs: 0, tpls: 0, docs: 0 };
    });
    subcategories.forEach((s) => {
      if (map[s.category_id]) map[s.category_id].subs += 1;
    });
    templates.forEach((t) => {
      if (map[t.category_id]) map[t.category_id].tpls += 1;
    });
    documents.forEach((d) => {
      if (map[d.category_id]) map[d.category_id].docs += 1;
    });
    return map;
  }, [categories, subcategories, templates, documents]);

  // Open Create Modal
  const openCreateModal = () => {
    if (!allowCreate) return;
    const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;
    setEditingCategory(null);
    setName('');
    setNameUr('');
    setDescription('');
    setDescriptionUr('');
    setIcon('Handshake');
    setIconImage('');
    setAccentColor('amber');
    setSerialPrefix('');
    setSortOrder(nextOrder);
    setIsActive(true);
    setModalShareGuests(false);
    setModalShareNormal(true);
    setModalShareVendors(true);
    setPreviewLang(lang);
    setStarterSubs([]);
    setNewStarterName('');
    setNewStarterNameUr('');
    setAiConcept('');
    setAiError(null);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (cat: Category) => {
    if (!allowEdit) return;
    setEditingCategory(cat);
    setName(cat.name);
    setNameUr(cat.name_ur);
    setDescription(cat.description || '');
    setDescriptionUr(cat.description_ur || '');
    setIcon(cat.icon || 'FileText');
    setIconImage(getCategoryImageUrl(cat) || '');
    setAccentColor((cat.accent_color as CategoryAccent) || 'amber');
    setSerialPrefix(cat.serial_prefix || '');
    setSortOrder(cat.sort_order || 1);
    setIsActive(cat.is_active);
    setModalShareGuests(false);
    setModalShareNormal(cat.shared_with_normal_users !== false);
    setModalShareVendors(cat.shared_with_vendors !== false);
    setPreviewLang(lang);
    setStarterSubs([]);
    setNewStarterName('');
    setNewStarterNameUr('');
    setAiConcept('');
    setAiError(null);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open Share & Audience Visibility Studio Modal
  const openShareModal = (cat: Category) => {
    if (!allowShare) return;
    setShareModalCategory(cat);
    setShareGuests(false);
    setShareNormal(cat.shared_with_normal_users !== false);
    setShareVendors(cat.shared_with_vendors !== false);
    setShareVendorIds(cat.shared_vendor_ids || []);
    setShareActive(cat.is_active);
    setShareApplyChildren(false);
    setCopiedShareLink(false);
  };

  const handleSaveShareSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareModalCategory || !allowShare) return;
    const res = StorageService.updateCategoryShareSettings(
      shareModalCategory.id,
      {
        shared_with_guests: false,
        shared_with_normal_users: shareNormal,
        shared_with_vendors: shareVendors,
        shared_vendor_ids: shareVendorIds,
        applyToChildren: shareApplyChildren,
        is_active: shareActive,
      },
      actingActor
    );
    if (!res.success) {
      showNotification(res.error || 'Share update blocked by authority permissions.', 'error');
      return;
    }
    setShareModalCategory(null);
    refreshData();
    showNotification(
      isUrdu
        ? `زمرہ "${shareModalCategory.name_ur}" کی شیئرنگ ترتیبات محفوظ ہو گئیں۔`
        : `Audience sharing updated for "${shareModalCategory.name}".`
    );
  };

  const buildCategoryShareUrl = (categoryId: string) => {
    if (typeof window === 'undefined') return `?share_category=${categoryId}`;
    return `${window.location.origin}/?share_category=${encodeURIComponent(categoryId)}`;
  };

  const handleCopyShareLink = async (categoryId: string) => {
    try {
      await navigator.clipboard.writeText(buildCategoryShareUrl(categoryId));
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2500);
    } catch {
      // ignore clipboard errors cleanly
    }
  };

  const formatAudienceSummary = (cat: Category) => {
    if (!cat.is_active) {
      return { text: isUrdu ? 'چھپایا گیا (Inactive)' : 'Hidden (Inactive)', cls: 'text-slate-500' };
    }
    const parts: string[] = [];
    if (cat.shared_with_normal_users !== false) parts.push(isUrdu ? 'عام صارف' : 'Normal Users');
    if (cat.shared_with_vendors !== false) {
      const vendorSuffix =
        cat.shared_vendor_ids && cat.shared_vendor_ids.length > 0 ? ` (${cat.shared_vendor_ids.length})` : '';
      parts.push((isUrdu ? 'وینڈرز' : 'Vendors') + vendorSuffix);
    }
    if (parts.length === 0) {
      return { text: isUrdu ? 'صرف ایڈمن (پوشیدہ)' : 'Admin Only (Hidden)', cls: 'text-rose-400' };
    }
    return {
      text: `${isUrdu ? 'لاگ اِن کے بعد:' : 'Post-Login:'} ${parts.join(' · ')}`,
      cls: parts.length === 2 ? 'text-emerald-400' : 'text-amber-300',
    };
  };

  // AI Auto-Fill inside Category Maker
  const handleRunAiCategoryAssist = async () => {
    if (!aiConcept.trim()) {
      setAiError(
        isUrdu
          ? 'براہ کرم پہلے زمرے کا مختصر موضوع یا نام درج کریں۔'
          : 'Enter a brief category concept or topic first.'
      );
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await runAiCategoryAssist({
        concept: aiConcept.trim(),
        uiLanguage: lang,
      });
      if (res.name) setName(res.name);
      if (res.name_ur) setNameUr(res.name_ur);
      if (res.description) setDescription(res.description);
      if (res.description_ur) setDescriptionUr(res.description_ur);
      if (res.icon && AVAILABLE_ICONS.some((i) => i.name === res.icon)) {
        setIcon(res.icon);
      }
      if (res.accentColor && CATEGORY_ACCENTS.some((a) => a.id === res.accentColor)) {
        setAccentColor(res.accentColor);
      }
      if (Array.isArray(res.suggestedSubcategories) && res.suggestedSubcategories.length > 0) {
        setStarterSubs(
          res.suggestedSubcategories.map((sub, i) => ({
            tempId: `ai-sub-${Date.now()}-${i}`,
            name: sub.name,
            name_ur: sub.name_ur,
            description: sub.description || '',
            description_ur: sub.description_ur || '',
          }))
        );
      }
    } catch (err: any) {
      setAiError(err?.message || 'AI category assistant unavailable.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAddStarterSub = () => {
    if (!newStarterName.trim()) return;
    setStarterSubs((prev) => [
      ...prev,
      {
        tempId: `sub-draft-${Date.now()}-${prev.length}`,
        name: newStarterName.trim(),
        name_ur: newStarterNameUr.trim() || newStarterName.trim(),
        description: '',
        description_ur: '',
      },
    ]);
    setNewStarterName('');
    setNewStarterNameUr('');
  };

  // Save Category + any queued starter Subcategories
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory ? !allowEdit : !allowCreate) return;
    if (!name.trim() && !nameUr.trim()) {
      setFormError(isUrdu ? 'براہ کرم کم از کم ایک نام درج کریں' : 'Category name is required.');
      return;
    }

    const resolvedName = name.trim() || nameUr.trim();
    const resolvedNameUr = nameUr.trim() || resolvedName;
    const catId = editingCategory ? editingCategory.id : `cat-${Date.now()}`;
    const resolvedVisualUrl = iconImage.trim() || undefined;
    const payload: Category = {
      id: catId,
      name: resolvedName,
      name_ur: resolvedNameUr,
      description: description.trim(),
      description_ur: descriptionUr.trim(),
      icon,
      icon_image: resolvedVisualUrl,
      image_url: resolvedVisualUrl,
      icon_url: resolvedVisualUrl,
      accent_color: accentColor,
      serial_prefix: serialPrefix.trim() ? serialPrefix.trim().toUpperCase().slice(0, 8) : undefined,
      sort_order: Number(sortOrder) || 1,
      is_active: isActive,
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: modalShareNormal,
      shared_with_vendors: modalShareVendors,
      shared_vendor_ids: editingCategory?.shared_vendor_ids,
    };

    const saveRes = StorageService.saveCategory(payload, actingActor);
    if (!saveRes.success) {
      setFormError(saveRes.error || 'Permission denied.');
      return;
    }

    let addedSubsCount = 0;
    if (starterSubs.length > 0) {
      const existingChildCount = subcategories.filter((s) => s.category_id === catId).length;
      starterSubs.forEach((sub, idx) => {
        StorageService.saveSubcategory(
          {
            id: `sub-${Date.now()}-${idx}-${Math.floor(Math.random() * 1000)}`,
            category_id: catId,
            name: sub.name,
            name_ur: sub.name_ur || sub.name,
            description: sub.description || `${payload.name} — ${sub.name}`,
            description_ur: sub.description_ur || `${payload.name_ur} — ${sub.name_ur || sub.name}`,
            icon,
            sort_order: existingChildCount + idx + 1,
            is_active: true,
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: modalShareNormal,
            shared_with_vendors: modalShareVendors,
          },
          currentUserFullName
        );
        addedSubsCount += 1;
      });
    }

    setIsModalOpen(false);
    refreshData();
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mae:categories-updated'));
    }
    showNotification(
      isUrdu
        ? addedSubsCount > 0
          ? `زمرہ "${payload.name_ur}" اور ${addedSubsCount} ذیلی زمرہ جات محفوظ ہو گئے۔`
          : `زمرہ "${payload.name_ur}" محفوظ ہو گیا۔`
        : addedSubsCount > 0
        ? `Category "${payload.name}" saved with ${addedSubsCount} starter sub-categories.`
        : `Category "${payload.name}" saved successfully.`
    );
  };

  // Ultra-Simple 1-Step Quick Add Category
  const handleFastCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allowCreate) return;
    const cleanEn = fastCatName.trim();
    const cleanUr = fastCatNameUr.trim();
    if (!cleanEn && !cleanUr) return;

    const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;
    const payload: Category = {
      id: `cat-${Date.now()}`,
      name: cleanEn || cleanUr,
      name_ur: cleanUr || cleanEn,
      description: '',
      description_ur: '',
      icon: 'FileText',
      accent_color: 'amber',
      sort_order: nextOrder,
      is_active: true,
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: true,
      shared_with_vendors: true,
    };

    const res = StorageService.saveCategory(payload, actingActor);
    if (!res.success) {
      showNotification(res.error || 'Permission denied.', 'error');
      return;
    }
    setFastCatName('');
    setFastCatNameUr('');
    refreshData();
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mae:categories-updated'));
    }
    showNotification(
      isUrdu ? `نیا زمرہ "${payload.name_ur}" بن گیا۔` : `Category "${payload.name}" created.`
    );
  };

  // Inline Quick Add Sub-Category inside Category Card Drawer
  const handleQuickAddSub = (cat: Category) => {
    if (!allowEdit && !allowCreate) return;
    const en = (quickSubName[cat.id] || '').trim();
    const ur = (quickSubNameUr[cat.id] || '').trim();
    if (!en) return;
    const existingCount = subcategories.filter((s) => s.category_id === cat.id).length;
    StorageService.saveSubcategory(
      {
        id: `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        category_id: cat.id,
        name: en,
        name_ur: ur || en,
        description: `${cat.name} — ${en}`,
        description_ur: `${cat.name_ur} — ${ur || en}`,
        icon: cat.icon || 'FileText',
        sort_order: existingCount + 1,
        is_active: true,
      },
      currentUserFullName
    );
    setQuickSubName((prev) => ({ ...prev, [cat.id]: '' }));
    setQuickSubNameUr((prev) => ({ ...prev, [cat.id]: '' }));
    refreshData();
    showNotification(
      isUrdu ? `ذیلی زمرہ "${ur || en}" شامل کر دیا گیا۔` : `Sub-category "${en}" added under "${cat.name}".`
    );
  };

  // Duplicate Category
  const handleDuplicateCategory = (cat: Category) => {
    if (!allowCreate) return;
    const res = StorageService.duplicateCategory(cat.id, true, currentUserFullName);
    if (res.success && res.category) {
      refreshData();
      showNotification(
        isUrdu
          ? `زمرہ "${cat.name_ur}" کی نقل (${res.copiedSubsCount} ذیلی زمرہ جات سمیت) بن گئی۔`
          : `Duplicated "${cat.name}" with ${res.copiedSubsCount} sub-categories.`
      );
    }
  };

  // Toggle Active/Inactive inline
  const handleToggleActive = (cat: Category) => {
    if (!allowEdit) return;
    const updated: Category = {
      ...cat,
      is_active: !cat.is_active,
    };
    const res = StorageService.saveCategory(updated, actingActor);
    if (!res.success) {
      showNotification(res.error || 'Permission denied.', 'error');
      return;
    }
    refreshData();
    showNotification(
      isUrdu
        ? `زمرہ "${cat.name_ur}" اب ${updated.is_active ? 'فعال' : 'غیر فعال'} ہے۔`
        : `Category "${cat.name}" is now ${updated.is_active ? 'Active' : 'Inactive'}.`
    );
  };

  // Move Category Up or Down
  const handleMoveOrder = (cat: Category, direction: 'up' | 'down') => {
    if (!allowEdit) return;
    const sorted = [...categories].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    const currentIndex = sorted.findIndex((c) => c.id === cat.id);
    if (currentIndex < 0) return;

    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;

    const reordered = [...sorted];
    const [moved] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, moved);
    const ok = StorageService.reorderCategories(
      reordered.map((c) => c.id),
      actingActor
    );
    if (!ok) {
      showNotification(isUrdu ? 'ترتیب تبدیل کرنے کی اجازت نہیں ہے۔' : 'Reorder blocked by authorities.', 'error');
      return;
    }
    refreshData();
  };

  // Prepare delete with safe relationship checks
  const handleInitiateDelete = (cat: Category) => {
    if (!allowDelete) return;
    const childSubs = subcategories.filter((s) => s.category_id === cat.id);
    const otherCategories = categories.filter((c) => c.id !== cat.id);

    if (childSubs.length > 0) {
      setDeletionModal({
        isOpen: true,
        category: cat,
        childCount: childSubs.length,
        reassignTargetId: otherCategories.length > 0 ? otherCategories[0].id : '',
        mode: 'reassign_or_cascade',
      });
    } else {
      setDeletionModal({
        isOpen: true,
        category: cat,
        childCount: 0,
        reassignTargetId: '',
        mode: 'safe_empty',
      });
    }
  };

  const executeSafeEmptyDelete = () => {
    if (!deletionModal.category || !allowDelete) return;
    const res = StorageService.deleteCategory(deletionModal.category.id, actingActor);
    if (res.success) {
      showNotification(
        isUrdu
          ? `زمرہ "${deletionModal.category.name_ur}" حذف ہو گیا۔`
          : `Category "${deletionModal.category.name}" was safely deleted.`
      );
    } else {
      showNotification(res.error || 'Failed to delete category.', 'error');
    }
    setDeletionModal({ isOpen: false, category: null, childCount: 0, reassignTargetId: '', mode: 'safe_empty' });
    refreshData();
  };

  const executeReassignAndDelete = () => {
    if (!deletionModal.category || !deletionModal.reassignTargetId || !allowDelete) return;
    const reassignRes = StorageService.reassignCategorySubcategories(
      deletionModal.category.id,
      deletionModal.reassignTargetId,
      currentUserFullName
    );
    if (reassignRes.success) {
      const delRes = StorageService.deleteCategory(deletionModal.category.id, actingActor);
      if (delRes.success) {
        showNotification(
          isUrdu
            ? `${reassignRes.movedCount} ذیلی زمرہ جات منتقل کر کے زمرہ حذف کر دیا گیا۔`
            : `Reassigned ${reassignRes.movedCount} sub-categories and deleted "${deletionModal.category.name}".`
        );
      } else {
        showNotification(delRes.error || 'Sub-categories reassigned, but category still has templates/documents.', 'error');
      }
    }
    setDeletionModal({ isOpen: false, category: null, childCount: 0, reassignTargetId: '', mode: 'safe_empty' });
    refreshData();
  };

  const executeCascadeDelete = () => {
    if (!deletionModal.category || !allowDelete) return;
    const res = StorageService.deleteCategoryWithChildren(deletionModal.category.id, actingActor);
    if (!res.success) {
      showNotification(res.error || 'Cascade delete denied.', 'error');
    } else {
      showNotification(
        isUrdu
          ? `زمرہ "${deletionModal.category.name_ur}" اور ${res.deletedSubsCount} ذیلی زمرہ جات حذف ہو گئے۔`
          : `Deleted "${deletionModal.category.name}" and ${res.deletedSubsCount} sub-categories.`,
        'success'
      );
    }
    setDeletionModal({ isOpen: false, category: null, childCount: 0, reassignTargetId: '', mode: 'safe_empty' });
    refreshData();
  };

  // Filtered & sorted categories list
  const filteredCategories = useMemo(() => {
    return categories
      .filter((cat) => {
        if (statusFilter === 'active' && !cat.is_active) return false;
        if (statusFilter === 'inactive' && cat.is_active) return false;
        if (audienceFilter === 'guests' && (!cat.is_active || cat.shared_with_guests === false)) return false;
        if (audienceFilter === 'normal' && (!cat.is_active || cat.shared_with_normal_users === false)) return false;
        if (audienceFilter === 'vendors' && (!cat.is_active || cat.shared_with_vendors === false)) return false;
        if (
          audienceFilter === 'hidden' &&
          cat.is_active &&
          (cat.shared_with_guests !== false ||
            cat.shared_with_normal_users !== false ||
            cat.shared_with_vendors !== false)
        ) {
          return false;
        }

        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          cat.name.toLowerCase().includes(q) ||
          cat.name_ur.toLowerCase().includes(q) ||
          (cat.description && cat.description.toLowerCase().includes(q)) ||
          (cat.description_ur && cat.description_ur.toLowerCase().includes(q)) ||
          (cat.serial_prefix && cat.serial_prefix.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'order') return (a.sort_order || 0) - (b.sort_order || 0);
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'subs') return (categoryStats[b.id]?.subs || 0) - (categoryStats[a.id]?.subs || 0);
        if (sortBy === 'templates') return (categoryStats[b.id]?.tpls || 0) - (categoryStats[a.id]?.tpls || 0);
        return 0;
      });
  }, [categories, statusFilter, audienceFilter, searchQuery, sortBy, categoryStats]);

  const activeCount = categories.filter((c) => c.is_active).length;
  const inactiveCount = categories.length - activeCount;
  const activeAccentMeta = getCategoryAccentClasses(accentColor);

  return (
    <div className={`space-y-5 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Notification */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 border ${
            notification.type === 'success'
              ? 'bg-emerald-950/90 text-emerald-200 border-emerald-700/80'
              : 'bg-rose-950/90 text-rose-200 border-rose-700/80'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button type="button" onClick={() => setNotification(null)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Simple 1-Step Quick Category Bar */}
      {allowCreate && (
        <form
          onSubmit={handleFastCreateCategory}
          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center gap-2.5 text-xs"
        >
          <span className="font-bold text-amber-300 shrink-0 whitespace-nowrap">
            {isUrdu ? 'فوری نیا زمرہ:' : 'Quick Add Category:'}
          </span>
          <input
            type="text"
            value={fastCatName}
            onChange={(e) => setFastCatName(e.target.value)}
            placeholder={isUrdu ? 'زمرے کا نام لکھیں...' : 'Category Name (e.g. Vehicle Sale)'}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 h-9 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <input
            type="text"
            dir="rtl"
            value={fastCatNameUr}
            onChange={(e) => setFastCatNameUr(e.target.value)}
            placeholder={isUrdu ? 'اردو نام (اختیاری)' : 'اردو نام (Optional)'}
            className="sm:w-52 bg-slate-950 border border-slate-800 rounded-lg px-3 h-9 text-white font-nastaleeq placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={!fastCatName.trim() && !fastCatNameUr.trim()}
            className="px-4 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{isUrdu ? 'شامل کریں' : 'Add Category'}</span>
          </button>
        </form>
      )}

      {/* High-Level KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isUrdu ? 'کل قانونی زمرے (1 تا 9)' : 'Total Main Categories (1–9)'}</span>
            <Layers className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{categories.length}</div>
          <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
            <span className="text-emerald-400 font-semibold">{activeCount}</span> {isUrdu ? 'فعال' : 'Active'} ·{' '}
            <span className="text-slate-400">{inactiveCount}</span> {isUrdu ? 'غیر فعال' : 'Inactive'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isUrdu ? 'منسلک ٹیمپلیٹس' : 'Published Templates'}</span>
            <FileText className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">{templates.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {isUrdu ? 'لائیو وینڈر کیٹلاگ میں فعال' : 'Live across vendor catalog'}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>{isUrdu ? 'تیار شدہ مسودات' : 'Generated Deeds'}</span>
            <Shield className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white mt-1">{documents.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">
            {isUrdu ? 'فارن کی حفاظتی گارڈ فعال' : 'Safe foreign-key guard active'}
          </div>
        </div>
      </div>

      {/* Category Maker Toolbar */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isUrdu ? 'زمرہ تلاش کریں...' : 'Search categories...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-7 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
            {(['all', 'active', 'inactive'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap font-medium ${
                  statusFilter === status
                    ? 'bg-amber-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {status === 'all'
                  ? isUrdu
                    ? 'تمام'
                    : 'All'
                  : status === 'active'
                  ? isUrdu
                    ? 'فعال'
                    : 'Active'
                  : isUrdu
                  ? 'غیر فعال'
                  : 'Inactive'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300">
            <Share2 className="w-3.5 h-3.5 text-amber-400" />
            <select
              value={audienceFilter}
              onChange={(e) => setAudienceFilter(e.target.value as any)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
              aria-label="Filter by shared audience"
            >
              <option value="all" className="bg-slate-900">
                {isUrdu ? 'تمام ناظرین' : 'All Audiences'}
              </option>
              <option value="guests" className="bg-slate-900">
                {isUrdu ? 'غیر رجسٹرڈ صارفین' : 'Shared: Guests'}
              </option>
              <option value="normal" className="bg-slate-900">
                {isUrdu ? 'عام رجسٹرڈ صارفین' : 'Shared: Normal Users'}
              </option>
              <option value="vendors" className="bg-slate-900">
                {isUrdu ? 'وینڈرز' : 'Shared: Vendors'}
              </option>
              <option value="hidden" className="bg-slate-900">
                {isUrdu ? 'پوشیدہ / صرف ایڈمن' : 'Hidden / Admin Only'}
              </option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="order" className="bg-slate-900">
                {isUrdu ? 'ترتیب: نمبر' : 'Order'}
              </option>
              <option value="name" className="bg-slate-900">
                {isUrdu ? 'نام (A-Z)' : 'Name (A-Z)'}
              </option>
              <option value="templates" className="bg-slate-900">
                {isUrdu ? 'ٹیمپلیٹس' : 'Templates'}
              </option>
            </select>
          </div>

          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('editor')}
              className={`px-2.5 py-1 rounded-md inline-flex items-center gap-1 whitespace-nowrap font-medium ${
                viewMode === 'editor' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
              title="Advanced Category Editor"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'ایڈوانسڈ ایڈیٹر' : 'Advanced Editor'}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md ${viewMode === 'grid' ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md ${viewMode === 'table' ? 'bg-slate-800 text-amber-400' : 'text-slate-500 hover:text-slate-300'}`}
              title="Table View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentUser && (!allowCreate || !allowDelete || !allowShare) && (
            <span className="text-[10px] font-mono text-amber-300">
              Auth: {[
                allowCreate ? 'Create' : null,
                allowEdit ? 'Edit' : null,
                allowDelete ? 'Delete' : null,
                allowShare ? 'Share' : null,
              ]
                .filter(Boolean)
                .join(' · ') || 'View Only'}
            </span>
          )}
          <button
            type="button"
            disabled={!allowCreate}
            onClick={() => setIsUnifiedDraftOpen(true)}
            className="px-4 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>
              {isUrdu
                ? 'کیٹیگری (1-9) ← ڈرافٹ میکر'
                : 'Category + Draft Maker'}
            </span>
          </button>
          <button
            type="button"
            disabled={!allowCreate}
            onClick={openCreateModal}
            className="px-4 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'نیا زمرہ بنائیں (Category Maker)' : 'Create Category'}</span>
          </button>
        </div>
      </div>

      {/* Empty-State Starter Pack CTA */}
      {categories.length === 0 && allowCreate && builtInPackPreview.pendingTemplatesCount > 0 && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-sky-950/40 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-1">
            <div className="font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>
                {isUrdu
                  ? `بلٹ اِن قانونی زمرے و ٹیمپلیٹس پیک (${builtInPackPreview.totalCategories} زمرے · ${builtInPackPreview.totalTemplates} ٹیمپلیٹس)`
                  : `Built-In Starter Pack Available (${builtInPackPreview.totalCategories} Categories · ${builtInPackPreview.totalTemplates} Templates)`}
              </span>
            </div>
            <p className="text-slate-300">
              {isUrdu
                ? `آپ چاہیں تو تمام بنیادی پاکستانی قانونی زمرے، ذیلی زمرے اور ${builtInPackPreview.totalTemplates} ٹیمپلیٹس ایک کلک میں امپورٹ کر سکتے ہیں۔`
                : `One-click import all default Pakistani legal categories, sub-categories, and ${builtInPackPreview.totalTemplates} bilingual templates live.`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const res = StorageService.importBuiltInTemplatePack({ publishImmediately: true }, actingActor);
              if (res.success) {
                showNotification(
                  isUrdu
                    ? `${res.importedCategories} زمرے، ${res.importedSubcategories} ذیلی زمرے اور ${res.importedTemplates} ٹیمپلیٹس کامیابی سے امپورٹ ہو گئے۔`
                    : `Imported ${res.importedCategories} categories, ${res.importedSubcategories} sub-categories & ${res.importedTemplates} templates.`,
                  'success'
                );
                refreshData();
              } else {
                showNotification(res.error || 'Import failed.', 'error');
              }
            }}
            className="px-4 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {isUrdu
                ? `تمام ${builtInPackPreview.totalTemplates} ٹیمپلیٹس ابھی امپورٹ کریں`
                : `1-Click Import All (${builtInPackPreview.totalTemplates})`}
            </span>
          </button>
        </div>
      )}

      {/* CATEGORIES LIST / ADVANCED EDITOR WORKBENCH */}
      {viewMode === 'editor' ? (
        <AdvancedCategoryEditor
          categories={categories}
          subcategories={subcategories}
          categoryStats={categoryStats}
          vendorsList={vendorsList}
          currentUserFullName={currentUserFullName}
          currentUser={currentUser}
          lang={lang}
          authorities={authorities}
          canWrite={canWrite}
          onRefreshData={refreshData}
          onNotify={showNotification}
          onOpenAiMakerModal={openCreateModal}
          onInitiateDelete={handleInitiateDelete}
          onNavigateToSubcategories={onNavigateToSubcategories}
        />
      ) : filteredCategories.length === 0 ? (
        <div className="p-12 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2.5">
          <FolderOpen className="w-9 h-9 mx-auto text-slate-500" />
          <h3 className="text-sm font-bold text-white">
            {isUrdu ? 'کوئی زمرہ نہیں ملا' : 'No Categories Found'}
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {isUrdu
              ? 'مطلوبہ تلاش یا فلٹر کے مطابق کوئی زمرہ دستیاب نہیں ہے۔'
              : 'No categories match your current filter. Create a new category above.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredCategories.map((cat, idx) => {
            const childSubs = subcategories.filter((s) => s.category_id === cat.id);
            const stats = categoryStats[cat.id] || { subs: 0, tpls: 0, docs: 0 };
            const accent = getCategoryAccentClasses(cat.accent_color);
            const isExpanded = Boolean(expandedCatIds[cat.id]);

            return (
              <div
                key={cat.id}
                className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3.5 ${
                  cat.is_active
                    ? `bg-slate-900 border-slate-800 ${accent.cardBorderClass}`
                    : 'bg-slate-950/70 border-slate-800/70 opacity-75'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-start gap-3 min-w-0">
                      {(() => {
                        const visualUrl = getCategoryImageUrl(cat);
                        return (
                          <div
                            className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden ${
                              visualUrl ? 'border-slate-700 bg-slate-950' : accent.iconBoxClass
                            }`}
                          >
                            {visualUrl
                              ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', visualUrl)
                              : renderCategoryIcon(cat.icon, 'w-5 h-5')}
                          </div>
                        );
                      })()}
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono tabular-nums text-slate-400 flex items-center gap-1.5 flex-wrap">
                          <span>#{cat.sort_order || idx + 1}</span>
                          {cat.serial_prefix && <span>· {cat.serial_prefix}</span>}
                          <span>·</span>
                          <span className={cat.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500 font-semibold'}>
                            {cat.is_active ? 'ACTIVE' : 'INACTIVE'}
                          </span>
                        </div>
                        <h3 className="font-bold text-white text-sm font-serif mt-0.5 truncate">{cat.name}</h3>
                        <div className={`text-sm font-nastaleeq font-bold truncate ${accent.accentTextClass}`}>
                          {cat.name_ur}
                        </div>
                      </div>
                    </div>

                    {/* Move Up / Down */}
                    <div className="flex flex-col border border-slate-800 rounded-md bg-slate-950 shrink-0">
                      <button
                        type="button"
                        disabled={!allowEdit || idx === 0}
                        onClick={() => handleMoveOrder(cat, 'up')}
                        title="Move Up"
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!allowEdit || idx === filteredCategories.length - 1}
                        onClick={() => handleMoveOrder(cat, 'down')}
                        title="Move Down"
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30 border-t border-slate-800"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Descriptions */}
                  <div className="text-xs text-slate-300 space-y-1.5 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                    <p className="line-clamp-2 text-slate-300 leading-relaxed">
                      {cat.description || 'No English description provided.'}
                    </p>
                    <p
                      className="font-nastaleeq text-[11px] text-slate-400 line-clamp-1 border-t border-slate-800/60 pt-1 leading-relaxed"
                      dir="rtl"
                    >
                      {cat.description_ur || 'کوئی اردو تفصیل درج نہیں۔'}
                    </p>
                  </div>

                  {/* Unboxed Audience Visibility Summary */}
                  {(() => {
                    const aud = formatAudienceSummary(cat);
                    return (
                      <div className={`text-[11px] font-mono flex items-center gap-1.5 ${aud.cls}`}>
                        <Share2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">{aud.text}</span>
                      </div>
                    );
                  })()}

                  {/* Unboxed Tabular Stats Line */}
                  <div className="text-[11px] font-mono tabular-nums text-slate-400 flex items-center justify-between gap-2">
                    <span>
                      {stats.tpls} {isUrdu ? 'فائلیں / ٹیمپلیٹس' : 'Templates'} · {stats.docs}{' '}
                      {isUrdu ? 'مسودات' : 'Deeds'}
                    </span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                  {onNavigateToSubcategories ? (
                    <button
                      type="button"
                      onClick={() => onNavigateToSubcategories(cat.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 text-[11px] font-mono inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <FolderCheck className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'فائلیں دیکھیں' : 'Open Files'}</span>
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-500 font-mono">{cat.id}</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!allowShare}
                      onClick={() => openShareModal(cat)}
                      className="px-2 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap disabled:opacity-40"
                      title={isUrdu ? 'شیئر اور مرئیت کنٹرول' : 'Share & Audience Visibility'}
                    >
                      <Share2 className="w-3 h-3" />
                      <span>{isUrdu ? 'شیئر' : 'Share'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={!allowEdit}
                      onClick={() => handleToggleActive(cat)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap disabled:opacity-40 ${
                        cat.is_active
                          ? 'bg-slate-950 hover:bg-slate-800 text-amber-300 border-slate-800'
                          : 'bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {cat.is_active ? (isUrdu ? 'معطل' : 'Disable') : isUrdu ? 'فعال' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      disabled={!allowCreate}
                      onClick={() => handleDuplicateCategory(cat)}
                      className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-sky-300 border border-slate-800 disabled:opacity-40"
                      title={isUrdu ? 'زمرہ ڈپلیکیٹ کریں' : 'Duplicate Category'}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!allowEdit}
                      onClick={() => openEditModal(cat)}
                      className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-amber-300 border border-slate-800 disabled:opacity-40"
                      title={isUrdu ? 'ترمیم کریں' : 'Edit Category'}
                    >
                      <Edit className="w-3.5 h-3.5 text-amber-400" />
                    </button>
                    <button
                      type="button"
                      disabled={!allowDelete}
                      onClick={() => handleInitiateDelete(cat)}
                      className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-800 disabled:opacity-40"
                      title={isUrdu ? 'محفوظ ڈیلیٹ' : 'Safe Delete'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 uppercase font-mono text-[10px]">
                <tr>
                  <th className="py-3 px-4 w-16">Order</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Urdu Name</th>
                  <th className="py-3 px-4">Metrics</th>
                  <th className="py-3 px-4">{isUrdu ? 'شیئرنگ و حیثیت' : 'Audience & Status'}</th>
                  <th className="py-3 px-4 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredCategories.map((cat, idx) => {
                  const stats = categoryStats[cat.id] || { subs: 0, tpls: 0, docs: 0 };
                  const accent = getCategoryAccentClasses(cat.accent_color);
                  const aud = formatAudienceSummary(cat);
                  return (
                    <tr key={cat.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono tabular-nums font-bold text-slate-400">
                        #{cat.sort_order || idx + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          {(() => {
                            const visualUrl = getCategoryImageUrl(cat);
                            return (
                              <div
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden ${
                                  visualUrl ? 'border-slate-700 bg-slate-950' : accent.iconBoxClass
                                }`}
                              >
                                {visualUrl
                                  ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', visualUrl)
                                  : renderCategoryIcon(cat.icon, 'w-4 h-4')}
                              </div>
                            );
                          })()}
                          <div>
                            <div className="font-bold text-white font-serif">{cat.name}</div>
                            {cat.serial_prefix && (
                              <div className="text-[10px] font-mono text-slate-500">Prefix: {cat.serial_prefix}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-nastaleeq text-sm text-amber-400 font-bold" dir="rtl">
                        {cat.name_ur}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-[11px] text-slate-300">
                        {stats.tpls} tpls · {stats.docs} deeds
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <div className={cat.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500 font-semibold'}>
                          {cat.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </div>
                        <div className={`text-[10px] ${aud.cls}`}>{aud.text}</div>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={!allowShare}
                            onClick={() => openShareModal(cat)}
                            className="p-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 disabled:opacity-40"
                            title={isUrdu ? 'شیئر و مرئیت' : 'Share & Visibility'}
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!allowEdit}
                            onClick={() => handleToggleActive(cat)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40"
                            title={cat.is_active ? 'Disable' : 'Enable'}
                          >
                            <Check className={`w-3.5 h-3.5 ${cat.is_active ? 'text-emerald-400' : 'text-slate-500'}`} />
                          </button>
                          <button
                            type="button"
                            disabled={!allowCreate}
                            onClick={() => handleDuplicateCategory(cat)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 disabled:opacity-40"
                            title="Duplicate"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!allowEdit}
                            onClick={() => openEditModal(cat)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-400 disabled:opacity-40"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={!allowDelete}
                            onClick={() => handleInitiateDelete(cat)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 disabled:opacity-40"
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

      {/* =================================================================== */}
      {/* CATEGORY MAKER STUDIO MODAL (WITH AI + LIVE PREVIEW + STARTER SUBS) */}
      {/* =================================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center overflow-hidden ${
                    iconImage ? 'border-slate-700 bg-slate-950' : activeAccentMeta.iconBoxClass
                  }`}
                >
                  {iconImage ? (
                    <img src={iconImage} alt="" className="w-full h-full object-cover" />
                  ) : (
                    renderCategoryIcon(icon, 'w-4 h-4')
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base font-serif">
                    {editingCategory
                      ? isUrdu
                        ? 'کیٹیگری میکر اسٹوڈیو — ترمیم'
                        : 'Category Maker Studio — Edit Category'
                      : isUrdu
                      ? 'کیٹیگری میکر اسٹوڈیو — نیا زمرہ بنائیں'
                      : 'Category Maker Studio — Create New Category'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {isUrdu
                      ? 'دو لسانی نام، AI معاون، آئیکن، رنگ اور ابتدائی ذیلی زمرہ جات ایک جگہ ترتیب دیں۔'
                      : 'Configure bilingual copy, AI auto-fill, visual theme, and starter sub-categories with live card preview.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: 2-Column Studio */}
            <form onSubmit={handleSave} className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-5 text-xs">
              {!editingCategory && (
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-emerald-300">
                      {isUrdu
                        ? 'مکمل ڈرافٹ میکر: کیٹیگری ← سب کیٹیگری ← ڈرافٹ نام ← فارمز (فریق اول، دوم، جائیداد/گاڑی، رقم، گواہ) ← باڈی ٹیکسٹ'
                        : 'Full Category → Subcategory → Draft → Form Checkboxes → Body Text Studio'}
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {isUrdu
                        ? 'اگر آپ زمرے کے ساتھ ذیلی زمرہ، ڈرافٹ کا نام، چیک باکس فارمز اور باڈی ٹیکسٹ بھی شامل کرنا چاہتے ہیں تو یہاں کلک کریں۔'
                        : 'Attach subcategory, draft name, party/property/vehicle/payment/witness checkboxes and body text in one screen.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setIsUnifiedDraftOpen(true);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs whitespace-nowrap shrink-0"
                  >
                    {isUrdu ? 'مکمل ڈرافٹ میکر کھولیں →' : 'Open Full Draft Maker →'}
                  </button>
                </div>
              )}

              {formError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* AI Auto-Fill Bar */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'AI کیٹیگری میکر اسسٹنٹ' : 'AI Category Auto-Fill & Sub-Category Generator'}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Gemini Structured Bilingual Assist</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={aiConcept}
                    onChange={(e) => setAiConcept(e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'موضوع لکھیں مثلاً: گاڑیوں کی خرید و فروخت کی رسیدیں، یا نجی قرض کے معاہدے'
                        : 'Describe concept e.g. Vehicle Sale Receipts, Freelance NDAs, or Private Loan Agreements...'
                    }
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleRunAiCategoryAssist}
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{aiLoading ? (isUrdu ? 'تیاری جاری...' : 'Generating...') : isUrdu ? 'AI سے بھریں' : 'AI Auto-Fill'}</span>
                  </button>
                </div>
                {aiError && (
                  <div className="text-[11px] text-rose-300 flex items-center gap-1.5 pt-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 7 Cols: Builder Controls */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-300 block mb-1 font-medium">
                        Category Name (English) <span className="text-amber-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Vehicle Sale & Transfer"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1 font-medium font-nastaleeq">
                        زمرے کا نام (اردو / اختیاری)
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={nameUr}
                        onChange={(e) => setNameUr(e.target.value)}
                        placeholder="مثلاً: گاڑیوں کی خرید و فروخت (خالی چھوڑنے پر انگریزی نام استعمال ہوگا)"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-slate-200 font-nastaleeq focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-300 block mb-1 font-medium">Description (English)</label>
                      <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Scope of unregistered deeds and templates..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white resize-none focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1 font-medium font-nastaleeq">تفصیل (اردو)</label>
                      <textarea
                        rows={2}
                        dir="rtl"
                        value={descriptionUr}
                        onChange={(e) => setDescriptionUr(e.target.value)}
                        placeholder="اس زمرے کے نجی معاہدوں کی مختصر تفصیل..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-slate-200 font-nastaleeq resize-none focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Accent Color & Metadata */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="text-slate-300 block mb-1 font-medium">Accent Theme</label>
                      <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg p-2">
                        {CATEGORY_ACCENTS.map((a) => (
                          <button
                            key={a.id}
                            type="button"
                            onClick={() => setAccentColor(a.id)}
                            title={isUrdu ? a.labelUr : a.labelEn}
                            className={`w-6 h-6 rounded-md ${a.swatchClass} transition-transform ${
                              accentColor === a.id ? 'ring-2 ring-white scale-110' : 'opacity-50 hover:opacity-90'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-300 block mb-1 font-medium">Serial Prefix (Optional)</label>
                      <input
                        type="text"
                        maxLength={8}
                        value={serialPrefix}
                        onChange={(e) => setSerialPrefix(e.target.value.toUpperCase())}
                        placeholder="e.g. VEH"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono uppercase focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-slate-300 block mb-1 font-medium">Sort Order</label>
                      <input
                        type="number"
                        min={1}
                        value={sortOrder}
                        onChange={(e) => setSortOrder(Number(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Small Icon Picture (Custom Upload + Ready-Made Mini Pictures) */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                    <input
                      ref={iconPicInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const dataUrl = await compressIconPictureFile(file, 144);
                          setIconImage(dataUrl);
                          setFormError(null);
                        } catch (err: any) {
                          setFormError(err?.message || 'Failed to load icon picture.');
                        }
                      }}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-amber-400" />
                        <span className="text-slate-200 font-semibold">
                          {isUrdu ? 'چھوٹی آئیکون تصویر (اختیاری / تجویز کردہ)' : 'Small Icon Picture (Optional)'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => iconPicInputRef.current?.click()}
                          className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <Upload className="w-3 h-3" />
                          <span>{isUrdu ? 'تصویر اپ لوڈ کریں' : 'Upload Picture'}</span>
                        </button>
                        {iconImage && (
                          <button
                            type="button"
                            onClick={() => setIconImage('')}
                            className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-rose-300 text-[11px] font-semibold"
                          >
                            {isUrdu ? 'تصویر ہٹائیں' : 'Remove'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] text-slate-400">
                        {isUrdu ? 'یا تصویر / آئیکون کا لنک (Image / Icon URL) پیسٹ کریں:' : 'Or Paste Image / Icon URL:'}
                      </label>
                      <input
                        type="url"
                        value={iconImage.startsWith('data:') ? '' : iconImage}
                        onChange={(e) => setIconImage(e.target.value)}
                        placeholder="https://example.com/category-icon.png"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {BUILTIN_ICON_PICTURES.map((pic) => {
                        const selected = iconImage === pic.dataUrl;
                        return (
                          <button
                            key={pic.id}
                            type="button"
                            onClick={() => {
                              setIconImage(pic.dataUrl);
                              setIcon(pic.matchingIcon);
                            }}
                            title={isUrdu ? pic.labelUr : pic.labelEn}
                            className={`w-11 h-11 rounded-xl overflow-hidden border-2 shrink-0 transition-transform ${
                              selected
                                ? 'border-amber-400 scale-105 ring-2 ring-amber-400/30'
                                : 'border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            <img src={pic.dataUrl} alt={pic.labelEn} className="w-full h-full object-cover" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Icon Grid (Fallback Vector Icon) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-slate-300 font-medium">
                        {isUrdu ? 'یا سادہ ویکٹر آئیکون منتخب کریں' : 'Or Choose Vector Fallback Icon'}
                      </span>
                      <span className="text-amber-400 font-mono text-[11px]">{icon}</span>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 bg-slate-950 p-2 rounded-xl border border-slate-800 max-h-40 overflow-y-auto">
                      {AVAILABLE_ICONS.map((ico) => (
                        <button
                          key={ico.name}
                          type="button"
                          onClick={() => {
                            setIcon(ico.name);
                            setIconImage('');
                          }}
                          className={`p-2 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors ${
                            !iconImage && icon === ico.name
                              ? 'bg-amber-400 text-slate-950 font-bold'
                              : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800/80'
                          }`}
                          title={ico.label}
                        >
                          {renderCategoryIcon(ico.name, 'w-4 h-4')}
                          <span className="text-[9px] truncate max-w-full font-mono">{ico.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Right 5 Cols: Live Portal & Vendor Card Preview */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="text-[11px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                        <Eye className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isUrdu ? 'لائیو کارڈ پیش نظارہ' : 'Live Portal Card Preview'}</span>
                      </div>
                      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-md p-0.5 text-[10px] font-mono">
                        <button
                          type="button"
                          onClick={() => setPreviewLang('en')}
                          className={`px-2 py-0.5 rounded ${
                            previewLang === 'en' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                          }`}
                        >
                          EN
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewLang('ur')}
                          className={`px-2 py-0.5 rounded ${
                            previewLang === 'ur' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400'
                          }`}
                        >
                          UR
                        </button>
                      </div>
                    </div>

                    {/* Preview Card */}
                    <div
                      dir={previewLang === 'ur' ? 'rtl' : 'ltr'}
                      className={`p-5 rounded-xl bg-slate-900 border border-slate-700/80 space-y-3 ${
                        previewLang === 'ur' ? 'font-urdu' : 'font-sans'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${
                            iconImage ? 'border-slate-700 bg-slate-950' : activeAccentMeta.iconBoxClass
                          }`}
                        >
                          {iconImage ? (
                            <img src={iconImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            renderCategoryIcon(icon, 'w-6 h-6')
                          )}
                        </div>
                        <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                          #{sortOrder || 1} {serialPrefix ? `· ${serialPrefix}` : ''} · {isActive ? 'ACTIVE' : 'HIDDEN'}
                        </span>
                      </div>
                      <div>
                        <h4 className={`text-base font-bold text-white ${previewLang === 'ur' ? 'font-nastaleeq text-lg' : 'font-serif'}`}>
                          {previewLang === 'ur'
                            ? nameUr.trim() || 'زمرے کا اردو نام یہاں ظاہر ہوگا'
                            : name.trim() || 'Category English Title'}
                        </h4>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {previewLang === 'ur'
                            ? descriptionUr.trim() || 'نجی معاہدات اور غیر رجسٹرڈ دستاویزات کی تفصیل۔'
                            : description.trim() || 'Scope and summary for vendors and portal visitors.'}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                        <span>
                          {editingCategory ? categoryStats[editingCategory.id]?.tpls || 0 : 0}{' '}
                          {previewLang === 'ur' ? 'فائلیں / ٹیمپلیٹس' : 'Files / Templates'}
                        </span>
                        <span className={activeAccentMeta.accentTextClass}>
                          {previewLang === 'ur' ? 'دستاویزات کھولیں →' : 'Browse Deeds →'}
                        </span>
                      </div>
                    </div>

                    {/* Visibility Checkbox */}
                    <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="w-4 h-4 rounded text-amber-500 bg-slate-950 border-slate-700"
                      />
                      <div>
                        <span className="text-xs text-white font-semibold block">
                          {isUrdu ? 'زمرہ فعال رکھیں (Active)' : 'Publish Category Active'}
                        </span>
                        <span className="text-[10px] text-slate-400 block">
                          {isUrdu ? 'وینڈر ڈیش بورڈ اور پورٹل پر دستیاب رہے گا' : 'Available across authorized audience portals'}
                        </span>
                      </div>
                    </label>

                    {/* Initial Audience Sharing Toggles */}
                    <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                      <div className="text-[11px] font-mono text-sky-300 font-bold uppercase flex items-center gap-1.5">
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'لاگ اِن کے بعد مرئیت (شیئرنگ)' : 'Post-Login Audience Visibility'}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {isUrdu
                          ? 'فرنٹ پیج پر لاگ اِن سے پہلے کوئی کیٹیگری نظر نہیں آتی؛ لاگ اِن کے بعد درج ذیل اکاؤنٹس دیکھ سکیں گے:'
                          : 'Hidden on front page before sign-in; visible after login to selected accounts:'}
                      </div>
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200">
                        <input
                          type="checkbox"
                          checked={modalShareNormal}
                          onChange={(e) => setModalShareNormal(e.target.checked)}
                        />
                        <span>{isUrdu ? 'عام رجسٹرڈ صارفین (Pay-Per-Print)' : 'Normal Registered Users (Pay-Per-Print)'}</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-200">
                        <input
                          type="checkbox"
                          checked={modalShareVendors}
                          onChange={(e) => setModalShareVendors(e.target.checked)}
                        />
                        <span>{isUrdu ? 'رجسٹرڈ وینڈرز (Vendors)' : 'Registered Vendors'}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  {editingCategory
                    ? isUrdu
                      ? 'تبدیلیاں محفوظ کریں'
                      : 'Save Category Changes'
                    : isUrdu
                    ? 'زمرہ تخلیق کریں'
                    : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SAFE DELETION & REASSIGNMENT MODAL */}
      {/* =================================================================== */}
      {deletionModal.isOpen && deletionModal.category && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-500/40 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white text-base font-serif">
                    {isUrdu ? 'حفاظتی توثیق برائے ڈیلیٹ زمرہ' : 'Safe Category Deletion Guard'}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {deletionModal.category.name} ({deletionModal.category.name_ur})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setDeletionModal({ isOpen: false, category: null, childCount: 0, reassignTargetId: '', mode: 'safe_empty' })
                }
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {deletionModal.mode === 'safe_empty' ? (
              <div className="space-y-4 text-xs text-slate-300">
                <p className="leading-relaxed">
                  {isUrdu
                    ? 'کیا آپ واقعی اس زمرے کو حذف کرنا چاہتے ہیں؟ اس کے تحت کوئی ذیلی زمرہ موجود نہیں ہے۔'
                    : 'Are you sure you want to delete this category? It has 0 linked sub-categories.'}
                </p>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() =>
                      setDeletionModal({ isOpen: false, category: null, childCount: 0, reassignTargetId: '', mode: 'safe_empty' })
                    }
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={executeSafeEmptyDelete}
                    className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold"
                  >
                    {isUrdu ? 'ہاں، حذف کریں' : 'Confirm Delete'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs text-slate-300">
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-200 space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-rose-300">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {isUrdu
                        ? `اس زمرے کے تحت ${deletionModal.childCount} ذیلی زمرہ جات موجود ہیں!`
                        : `Foreign Key Guard: This category contains ${deletionModal.childCount} sub-categories.`}
                    </span>
                  </div>
                  <p className="leading-relaxed text-[11px] opacity-90">
                    {isUrdu
                      ? 'ڈیٹا بیس کے تحفظ کے لیے پہلے ذیلی زمرہ جات منتقل کریں یا تمام یک لخت حذف کریں:'
                      : 'Reassign child sub-categories to another category or perform an intentional cascade delete.'}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                  <span className="font-bold text-amber-300 block">
                    {isUrdu ? 'آپشن 1 (تجویز کردہ): ذیلی زمرہ جات منتقل کریں' : 'Option 1 (Recommended): Reassign Sub-Categories'}
                  </span>
                  <div className="flex items-center gap-2">
                    <select
                      value={deletionModal.reassignTargetId}
                      onChange={(e) => setDeletionModal({ ...deletionModal, reassignTargetId: e.target.value })}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      {categories
                        .filter((c) => c.id !== deletionModal.category?.id)
                        .map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.name_ur})
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      onClick={executeReassignAndDelete}
                      disabled={!deletionModal.reassignTargetId}
                      className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold whitespace-nowrap disabled:opacity-40"
                    >
                      {isUrdu ? 'منتقل کر کے حذف کریں' : 'Reassign & Delete'}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-900/60 space-y-2">
                  <span className="font-bold text-rose-300 block">
                    {isUrdu ? 'آپشن 2: زمرہ اور تمام ذیلی زمرہ جات حذف کریں' : 'Option 2: Cascade Delete'}
                  </span>
                  <button
                    type="button"
                    onClick={executeCascadeDelete}
                    className="px-4 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white font-bold"
                  >
                    {isUrdu ? 'تمام حذف کریں (Cascade Delete)' : 'Delete Category & Sub-Categories'}
                  </button>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDeletionModal({ isOpen: false, category: null, childCount: 0, reassignTargetId: '', mode: 'safe_empty' })
                    }
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CATEGORY SHARE & AUDIENCE VISIBILITY STUDIO */}
      {/* =================================================================== */}
      {shareModalCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-sky-500/40 rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
                  <Share2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white font-serif truncate">
                    {isUrdu ? 'زمرہ شیئرنگ اور ناظرین کی اجازتیں' : 'Category Share & Audience Visibility'}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400 truncate">
                    {shareModalCategory.name} · {shareModalCategory.name_ur}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShareModalCategory(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShareSettings} className="p-5 overflow-y-auto space-y-4 text-xs">
              {/* 1-Click Presets */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">
                  {isUrdu ? 'فوری شیئرنگ پری سیٹس (صرف لاگ اِن کے بعد)' : '1-Click Post-Login Visibility Presets'}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShareActive(true);
                      setShareGuests(false);
                      setShareNormal(true);
                      setShareVendors(true);
                      setShareVendorIds([]);
                    }}
                    className="p-2 rounded-lg bg-slate-950 hover:bg-sky-950/50 border border-slate-800 hover:border-sky-600 text-sky-300 font-semibold"
                  >
                    {isUrdu ? 'تمام لاگ اِن صارفین و وینڈرز' : 'Normal Users + Vendors'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareActive(true);
                      setShareGuests(false);
                      setShareNormal(false);
                      setShareVendors(true);
                    }}
                    className="p-2 rounded-lg bg-slate-950 hover:bg-amber-950/50 border border-slate-800 hover:border-amber-600 text-amber-300 font-semibold"
                  >
                    {isUrdu ? 'صرف وینڈرز' : 'Vendors Only'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareGuests(false);
                      setShareNormal(false);
                      setShareVendors(false);
                    }}
                    className="p-2 rounded-lg bg-slate-950 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-600 text-rose-300 font-semibold"
                  >
                    {isUrdu ? 'سب سے چھپائیں' : 'Admin Only'}
                  </button>
                </div>
              </div>

              {/* Post-login Audience Toggles */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase text-slate-400 font-bold">
                  {isUrdu ? 'لاگ اِن کے بعد ناظرین منتخب کریں' : 'Select Who Sees This Category After Login'}
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400">
                  {isUrdu
                    ? 'سیکیورٹی پالیسی: لاگ اِن سے پہلے فرنٹ پیج پر کوئی کیٹیگری ظاہر نہیں ہوتی۔'
                    : 'Front-page policy: Categories remain hidden to guests until they sign in.'}
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareNormal}
                    onChange={(e) => setShareNormal(e.target.checked)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-sky-400" />
                      <span>{isUrdu ? 'عام رجسٹرڈ صارفین (Normal Users)' : 'Normal Registered Users (Aam Users)'}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {isUrdu
                        ? 'عام لاگ اِن صارفین (جن کے پاس وینڈر پیکج نہیں) کو دکھائی دے۔'
                        : 'Visible to signed-in standard / non-vendor user accounts.'}
                    </div>
                  </div>
                </label>

                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareVendors}
                    onChange={(e) => setShareVendors(e.target.checked)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5 text-amber-400" />
                      <span>{isUrdu ? 'رجسٹرڈ وینڈرز (Registered Vendors)' : 'Registered Vendors (Subscribed Accounts)'}</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {isUrdu
                        ? 'وینڈر ڈیش بورڈ اور پورٹل میں فعال وینڈرز کے لیے دستیاب ہو۔'
                        : 'Available to active vendors inside Vendor Dashboard & catalog.'}
                    </div>
                  </div>
                </label>
              </div>

              {/* Specific Vendors Selector */}
              {shareVendors && vendorsList.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-sky-300 uppercase">
                      {isUrdu
                        ? 'مخصوص وینڈرز تک محدود کریں (خالی = تمام مجاز وینڈرز)'
                        : 'Restrict to Specific Vendors (Empty = All Permitted Vendors)'}
                    </span>
                    {shareVendorIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShareVendorIds([])}
                        className="text-[10px] text-amber-300 underline"
                      >
                        Clear ({shareVendorIds.length})
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                    {vendorsList.map((v) => (
                      <label
                        key={v.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={shareVendorIds.includes(v.id)}
                          onChange={() =>
                            setShareVendorIds((prev) =>
                              prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]
                            )
                          }
                        />
                        <span className="truncate text-slate-200">
                          {v.full_name} ({v.vendor_code || v.status})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Cascade to Children & Active Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareApplyChildren}
                    onChange={(e) => setShareApplyChildren(e.target.checked)}
                  />
                  <span className="text-slate-200">
                    {isUrdu
                      ? 'ذیلی زمروں اور ٹیمپلیٹس پر بھی یہی شیئرنگ لاگو کریں'
                      : 'Apply rules to child Sub-Categories & Templates'}
                  </span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareActive}
                    onChange={(e) => setShareActive(e.target.checked)}
                  />
                  <span className="text-slate-200">
                    {isUrdu ? 'زمرہ فعال رکھیں (Active)' : 'Category Active (Published)'}
                  </span>
                </label>
              </div>

              {/* Direct Share Link */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                  <Link2 className="w-3 h-3 text-emerald-400" />
                  <span>{isUrdu ? 'براہِ راست شیئر لنک' : 'Direct Share URL'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={buildCategoryShareUrl(shareModalCategory.id)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(shareModalCategory.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[11px] whitespace-nowrap"
                  >
                    {copiedShareLink ? (isUrdu ? 'کاپی ہوگیا!' : 'Copied!') : isUrdu ? 'لنک کاپی کریں' : 'Copy Link'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShareModalCategory(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'شیئرنگ محفوظ کریں' : 'Save Share Rules'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {isUnifiedDraftOpen && (
        <UnifiedCategoryDraftModal
          isOpen={isUnifiedDraftOpen}
          onClose={() => setIsUnifiedDraftOpen(false)}
          onSaved={({ categoryName, subcategoryName, draftTitle, published }) => {
            refreshData();
            showNotification(
              published
                ? isUrdu
                  ? `شائع ہوگیا: ${categoryName} ← ${subcategoryName} ← ${draftTitle}`
                  : `Published: ${categoryName} → ${subcategoryName} → ${draftTitle}`
                : isUrdu
                ? `ڈرافٹ محفوظ: ${categoryName} ← ${subcategoryName} ← ${draftTitle}`
                : `Draft saved: ${categoryName} → ${subcategoryName} → ${draftTitle}`
            );
          }}
          currentUser={currentUser}
          currentUserFullName={currentUserFullName}
          lang={lang}
          defaultCreateNewCategory={true}
        />
      )}
    </div>
  );
};
