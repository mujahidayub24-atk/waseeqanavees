import React, { useState, useMemo, useRef } from 'react';
import {
  User,
  Category,
  Subcategory,
  FormField,
  LegalFormTemplate,
  LegalTemplateVersion,
  TemplateFormInstance,
} from '../../types';
import { StorageService, getCategoryAuthorities } from '../../services/storage';
import { expandTemplateFormInstances } from '../../services/defaultPreBuiltForms';
import {
  AVAILABLE_ICONS,
  CATEGORY_ACCENTS,
  CategoryAccent,
  getCategoryAccentClasses,
  renderCategoryIcon,
  getCategoryImageUrl,
} from '../../utils/categoryIcons';
import { BUILTIN_ICON_PICTURES, compressIconPictureFile } from '../../utils/iconImage';
import {
  DEFAULT_FORM_SECTION_STATE,
  FormSectionCheckboxes,
  FormSectionSelectionState,
  buildInstancesFromSectionState,
  generateBodySkeletonFromSelections,
  parseSectionStateFromInstances,
} from './FormSectionCheckboxes';
import { UnifiedCategoryDraftModal } from './UnifiedCategoryDraftModal';
import { SubcategoryDraftingForm } from './SubcategoryDraftingForm';
import {
  FolderOpen,
  FolderPlus,
  FilePlus2,
  Upload,
  Plus,
  Edit,
  Trash2,
  ArrowLeft,
  ArrowRight,
  ArrowRightLeft,
  ChevronRight,
  ChevronLeft,
  Check,
  X,
  CheckCircle2,
  AlertTriangle,
  Braces,
  Rocket,
  Save,
  Download,
  Sliders,
  FileText,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';

interface ManualCatalogStudioProps {
  currentUser: User;
  lang: 'ur' | 'en';
  canWrite: boolean;
  categories: Category[];
  subcategories: Subcategory[];
  catalog: Array<{
    template_id: string;
    publishedTemplate: LegalFormTemplate | null;
    latestVersion: LegalTemplateVersion | null;
    allVersions: LegalTemplateVersion[];
  }>;
  onRefreshAll: () => void;
  onOpenQuickCreateInLocation: (categoryId: string, subcategoryId: string) => void;
  onOpenWizardInLocation: (categoryId: string, subcategoryId: string) => void;
  onEditTemplateInWizard: (item: {
    template_id: string;
    publishedTemplate: LegalFormTemplate | null;
    latestVersion: LegalTemplateVersion | null;
    allVersions: LegalTemplateVersion[];
  }) => void;
}

function extractPlaceholdersFromText(text: string): string[] {
  const found = new Set<string>();
  const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    if (match[1]) found.add(match[1].trim().toLowerCase());
  }
  return Array.from(found);
}

function humanizePlaceholderKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const ManualCatalogStudio: React.FC<ManualCatalogStudioProps> = ({
  currentUser,
  lang,
  canWrite,
  categories,
  subcategories,
  catalog,
  onRefreshAll,
  onOpenQuickCreateInLocation,
  onOpenWizardInLocation,
  onEditTemplateInWizard,
}) => {
  const isUrdu = lang === 'ur';
  const catAuthorities = getCategoryAuthorities(currentUser);
  const allowCatCreate = canWrite && catAuthorities.can_create;
  const allowCatEdit = canWrite && catAuthorities.can_edit;
  const allowCatDelete = canWrite && catAuthorities.can_delete;
  void subcategories;

  // 2-Level Folder Selection State (Main Categories 1-9 -> Files / Templates)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Level 1: Category Manual Form State
  const [catFormOpen, setCatFormOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catNameUr, setCatNameUr] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catDescUr, setCatDescUr] = useState('');
  const [catIcon, setCatIcon] = useState('FileText');
  const [catIconImage, setCatIconImage] = useState<string>('');
  const [catAccent, setCatAccent] = useState<CategoryAccent>('emerald');
  const [catActive, setCatActive] = useState(true);
  const [catShareNormal, setCatShareNormal] = useState(true);
  const [catShareVendors, setCatShareVendors] = useState(true);

  // Level 2: Manual File / Template Form State
  const [tplFormOpen, setTplFormOpen] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | undefined>(undefined);
  const [editingVersionId, setEditingVersionId] = useState<string | undefined>(undefined);
  const [tplTitle, setTplTitle] = useState('');
  const [tplTitleUr, setTplTitleUr] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplLang, setTplLang] = useState<'ur' | 'en'>(lang);
  const [tplBody, setTplBody] = useState('');
  const [tplFields, setTplFields] = useState<FormField[]>([]);
  const [tplShareNormal, setTplShareNormal] = useState(true);
  const [tplShareVendors, setTplShareVendors] = useState(true);
  const [tplFeePkr, setTplFeePkr] = useState('');
  const [sourceFileLabel, setSourceFileLabel] = useState<string | null>(null);
  const [tplSectionState, setTplSectionState] = useState<FormSectionSelectionState>(
    DEFAULT_FORM_SECTION_STATE
  );
  const [tplExtraInstances, setTplExtraInstances] = useState<TemplateFormInstance[]>([]);
  const [unifiedStudioOpen, setUnifiedStudioOpen] = useState(false);
  const [stdDraftOpen, setStdDraftOpen] = useState(true);
  const [stdDraftTemplateId, setStdDraftTemplateId] = useState<string | undefined>(undefined);

  const preBuiltForms = useMemo(() => StorageService.getPreBuiltForms(true), []);

  // Manual field row inputs
  const [newFldKey, setNewFldKey] = useState('');
  const [newFldLabel, setNewFldLabel] = useState('');
  const [newFldLabelUr, setNewFldLabelUr] = useState('');
  const [newFldType, setNewFldType] = useState<FormField['field_type']>('short_text');

  const tplBodyRef = useRef<HTMLTextAreaElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const catPicInputRef = useRef<HTMLInputElement>(null);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  const virtualSubcategoryForCategory = useMemo<Subcategory | null>(
    () =>
      selectedCategory
        ? {
            id: '',
            category_id: selectedCategory.id,
            name: selectedCategory.name,
            name_ur: selectedCategory.name_ur,
            description: selectedCategory.description,
            description_ur: selectedCategory.description_ur,
            icon: selectedCategory.icon,
            sort_order: 1,
            is_active: true,
          }
        : null,
    [selectedCategory]
  );

  const templatesInSelectedCategory = useMemo(() => {
    if (!selectedCategory) return [];
    return catalog.filter((item) => {
      const ref = item.latestVersion || item.publishedTemplate;
      return ref && ref.category_id === selectedCategory.id;
    });
  }, [catalog, selectedCategory]);

  // =========================================================================
  // LEVEL 1: CATEGORY MANUAL CRUD
  // =========================================================================
  const openNewCategoryForm = () => {
    setEditingCat(null);
    setCatName('');
    setCatNameUr('');
    setCatDesc('');
    setCatDescUr('');
    setCatIcon('Handshake');
    setCatIconImage(BUILTIN_ICON_PICTURES[2]?.dataUrl || '');
    setCatAccent('emerald');
    setCatActive(true);
    setCatShareNormal(true);
    setCatShareVendors(true);
    setCatFormOpen(true);
    setNotice(null);
  };

  const openEditCategoryForm = (cat: Category) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setCatNameUr(cat.name_ur);
    setCatDesc(cat.description || '');
    setCatDescUr(cat.description_ur || '');
    setCatIcon(cat.icon || 'FileText');
    setCatIconImage(getCategoryImageUrl(cat) || '');
    setCatAccent((cat.accent_color as CategoryAccent) || 'emerald');
    setCatActive(cat.is_active);
    setCatShareNormal(cat.shared_with_normal_users !== false);
    setCatShareVendors(cat.shared_with_vendors !== false);
    setCatFormOpen(true);
    setNotice(null);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim() && !catNameUr.trim()) {
      setNotice({
        ok: false,
        text: isUrdu ? 'براہ کرم کیٹیگری کا نام درج کریں۔' : 'Please enter a category name.',
      });
      return;
    }
    const finalName = catName.trim() || catNameUr.trim();
    const finalNameUr = catNameUr.trim() || finalName;
    const nextOrder =
      categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;

    const payload: Category = {
      id: editingCat ? editingCat.id : `cat-${Date.now()}`,
      name: finalName,
      name_ur: finalNameUr,
      description: catDesc.trim() || `${finalName} agreements & forms`,
      description_ur: catDescUr.trim() || catDesc.trim() || `${finalNameUr} کی دستاویزات و فارمز`,
      icon: catIcon,
      icon_image: catIconImage.trim() || undefined,
      image_url: catIconImage.trim() || undefined,
      icon_url: catIconImage.trim() || undefined,
      accent_color: catAccent,
      sort_order: editingCat ? editingCat.sort_order : nextOrder,
      is_active: catActive,
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: catShareNormal,
      shared_with_vendors: catShareVendors,
    };

    const res = StorageService.saveCategory(payload, currentUser);
    if (!res.success) {
      setNotice({ ok: false, text: res.error || 'Failed to save category.' });
      return;
    }
    setCatFormOpen(false);
    setEditingCat(null);
    onRefreshAll();
    setNotice({
      ok: true,
      text: isUrdu
        ? `کیٹیگری "${payload.name_ur}" آئیکون کے ساتھ محفوظ ہو گئی۔ اب اس پر کلک کر کے اندر فائلیں/ٹیمپلیٹس شامل کریں۔`
        : `Category "${payload.name}" saved with icon! Click it to add files or templates inside.`,
    });
  };

  const handleDeleteCategory = (cat: Category) => {
    const res = StorageService.deleteCategory(cat.id, currentUser);
    if (!res.success) {
      setNotice({
        ok: false,
        text: res.error?.includes('TEMPLATES')
          ? isUrdu
            ? `پہلے "${cat.name_ur}" کے اندر موجود ٹیمپلیٹس حذف کریں۔`
            : `Delete the templates inside "${cat.name}" first.`
          : res.error || 'Delete blocked.',
      });
      return;
    }
    if (selectedCategoryId === cat.id) {
      setSelectedCategoryId(null);
    }
    onRefreshAll();
    setNotice({
      ok: true,
      text: isUrdu ? `کیٹیگری "${cat.name_ur}" حذف ہو گئی۔` : `Category "${cat.name}" deleted.`,
    });
  };

  // =========================================================================
  // LEVEL 2: MANUAL FILE / TEMPLATE CREATE, EDIT & FILE UPLOAD
  // =========================================================================
  const openNewManualTemplateForm = () => {
    setEditingTemplateId(undefined);
    setEditingVersionId(undefined);
    setTplTitle('');
    setTplTitleUr('');
    setTplDesc('');
    setTplLang(lang);
    setTplBody('');
    setTplFields([]);
    setTplShareNormal(true);
    setTplShareVendors(true);
    setTplFeePkr('');
    setSourceFileLabel(null);
    setTplSectionState(DEFAULT_FORM_SECTION_STATE);
    setTplExtraInstances([]);
    setTplFormOpen(true);
    setNotice(null);
  };

  const openEditInlineTemplate = (item: (typeof catalog)[number]) => {
    const ref = item.latestVersion || item.publishedTemplate;
    if (!ref) return;
    setEditingTemplateId(item.template_id);
    setEditingVersionId(
      item.latestVersion && item.latestVersion.workflow_status !== 'published'
        ? item.latestVersion.id
        : undefined
    );
    setTplTitle(ref.title);
    setTplTitleUr(ref.title_ur);
    setTplDesc(ref.description || '');
    setTplLang(ref.language);
    setTplBody(ref.fixed_legal_text);

    const parsed = parseSectionStateFromInstances(ref.form_instances);
    setTplSectionState(parsed.state);
    setTplExtraInstances(parsed.extraInstances);

    const attachedExpanded = expandTemplateFormInstances(ref.form_instances || [], preBuiltForms, []);
    const attachedKeys = new Set(attachedExpanded.map((f) => f.placeholder_key));
    const extraCustomOnly = (ref.fields || []).filter((f) => !attachedKeys.has(f.placeholder_key));
    setTplFields(JSON.parse(JSON.stringify(extraCustomOnly)));

    setTplShareNormal(ref.shared_with_normal_users !== false);
    setTplShareVendors(ref.shared_with_vendors !== false);
    setTplFeePkr(typeof ref.normal_user_fee_pkr === 'number' ? String(ref.normal_user_fee_pkr) : '');
    setSourceFileLabel(null);
    setTplFormOpen(true);
    setNotice(null);
  };

  const handleAddManualField = () => {
    const rawKey = newFldKey
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!rawKey) return;
    if (tplFields.some((f) => f.placeholder_key === rawKey)) {
      setNotice({
        ok: false,
        text: isUrdu ? `فیلڈ "${rawKey}" پہلے سے موجود ہے۔` : `Field key "${rawKey}" already exists.`,
      });
      return;
    }
    const label = newFldLabel.trim() || humanizePlaceholderKey(rawKey);
    const fld: FormField = {
      id: `fld-man-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      placeholder_key: rawKey,
      label,
      label_ur: newFldLabelUr.trim() || label,
      field_type: newFldType,
      required: true,
    };
    setTplFields((prev) => [...prev, fld]);
    setNewFldKey('');
    setNewFldLabel('');
    setNewFldLabelUr('');
  };

  const handleSyncPlaceholdersFromBody = () => {
    const keys = extractPlaceholdersFromText(tplBody);
    if (keys.length === 0) {
      setNotice({
        ok: false,
        text: isUrdu
          ? 'متن میں کوئی {{key}} ویری ایبل نہیں ملا۔ مثال: {{buyer_name}}'
          : 'No {{variable}} placeholders found inside the text body.',
      });
      return;
    }
    let addedCount = 0;
    const existingKeys = new Set(tplFields.map((f) => f.placeholder_key));
    const additions: FormField[] = [];
    keys.forEach((key) => {
      if (!existingKeys.has(key)) {
        addedCount++;
        const label = humanizePlaceholderKey(key);
        additions.push({
          id: `fld-auto-${Date.now()}-${Math.floor(Math.random() * 1000)}-${addedCount}`,
          placeholder_key: key,
          label,
          label_ur: label,
          field_type: key.includes('date')
            ? 'date'
            : key.includes('cnic')
            ? 'cnic'
            : key.includes('phone') || key.includes('mobile')
            ? 'mobile'
            : key.includes('amount') || key.includes('price') || key.includes('rent') || key.includes('fee')
            ? 'amount'
            : key.includes('address')
            ? 'address'
            : 'short_text',
          required: true,
        });
      }
    });
    if (additions.length > 0) {
      setTplFields((prev) => [...prev, ...additions]);
    }
    setNotice({
      ok: true,
      text: isUrdu
        ? `${addedCount} نئے {{ویری ایبل}} فیلڈز متن سے خودکار شامل ہو گئے (کل: ${keys.length})۔`
        : `Detected ${keys.length} placeholder(s); added ${addedCount} new field(s).`,
    });
  };

  const handleInsertPlaceholderToken = (key: string) => {
    const token = `{{${key}}}`;
    const el = tplBodyRef.current;
    if (!el) {
      setTplBody((prev) => prev + token);
      return;
    }
    const start = el.selectionStart ?? tplBody.length;
    const end = el.selectionEnd ?? tplBody.length;
    setTplBody(tplBody.slice(0, start) + token + tplBody.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 10);
  };

  const handleFileUploadIntoCategory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !canWrite || !selectedCategory) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const lowerName = file.name.toLowerCase();

      if (lowerName.endsWith('.json')) {
        const res = StorageService.importTemplateShareBundle(content, currentUser, {
          publishImmediately: true,
          targetCategoryId: selectedCategory.id,
          targetSubcategoryId: '',
        });
        if (res.success) {
          onRefreshAll();
          setNotice({
            ok: true,
            text: isUrdu
              ? `فائل "${file.name}" سے ${res.importedCount} ٹیمپلیٹ "${selectedCategory.name_ur}" میں امپورٹ اور شائع ہو گیا۔`
              : `Imported ${res.importedCount} template(s) from "${file.name}" directly into "${selectedCategory.name}".`,
          });
        } else {
          setNotice({
            ok: false,
            text: res.error || (isUrdu ? 'JSON فائل درست فارمیٹ میں نہیں ہے۔' : 'Invalid JSON template file.'),
          });
        }
        return;
      }

      // Plain text / Markdown template file -> populate manual editor with detected placeholders
      const cleanName = file.name.replace(/\.(txt|md|text)$/i, '').replace(/[_-]+/g, ' ').trim();
      const detectedKeys = extractPlaceholdersFromText(content);
      const autoFields: FormField[] = detectedKeys.map((key, idx) => {
        const label = humanizePlaceholderKey(key);
        return {
          id: `fld-file-${Date.now()}-${idx}`,
          placeholder_key: key,
          label,
          label_ur: label,
          field_type: key.includes('date')
            ? 'date'
            : key.includes('cnic')
            ? 'cnic'
            : key.includes('phone') || key.includes('mobile')
            ? 'mobile'
            : key.includes('amount') || key.includes('price') || key.includes('rent')
            ? 'amount'
            : 'short_text',
          required: true,
        };
      });

      const looksUrdu = /[\u0600-\u06FF]/.test(content);
      setEditingTemplateId(undefined);
      setEditingVersionId(undefined);
      setTplTitle(cleanName || 'Uploaded Template');
      setTplTitleUr(cleanName || 'اپ لوڈ شدہ ٹیمپلیٹ');
      setTplDesc(`Imported from file: ${file.name}`);
      setTplLang(looksUrdu ? 'ur' : 'en');
      setTplBody(content);
      setTplFields(autoFields);
      setTplShareNormal(true);
      setTplShareVendors(true);
      setTplFeePkr('');
      setSourceFileLabel(file.name);
      setTplFormOpen(true);
      setNotice({
        ok: true,
        text: isUrdu
          ? `فائل "${file.name}" لوڈ ہو گئی (${autoFields.length} ویری ایبلز ملے)۔ تفصیل چیک کر کے "محفوظ و شائع کریں" دبائیں۔`
          : `Loaded "${file.name}" (${autoFields.length} dynamic placeholder(s) detected). Review and click Save & Publish Live.`,
      });
    };
    reader.readAsText(file);
  };

  const handleSaveManualTemplate = (publishNow: boolean) => {
    if (!canWrite || !selectedCategory) return;
    if ((!tplTitle.trim() && !tplTitleUr.trim()) || !tplBody.trim()) {
      setNotice({
        ok: false,
        text: isUrdu
          ? 'ٹیمپلیٹ کا عنوان اور قانونی متن دونوں لازمی ہیں۔'
          : 'Please enter both Template Title and Legal Body Text.',
      });
      return;
    }

    const finalInstances = buildInstancesFromSectionState(tplSectionState, tplExtraInstances);
    const expandedWithCustom = expandTemplateFormInstances(finalInstances, preBuiltForms, tplFields);

    // Ensure any {{key}} in body text has a corresponding FormField so users always get input boxes
    const existingKeys = new Set(expandedWithCustom.map((f) => f.placeholder_key));
    const missingFromBody = extractPlaceholdersFromText(tplBody)
      .filter((k) => !existingKeys.has(k))
      .map((k, idx): FormField => ({
        id: `fld-body-${Date.now()}-${idx}`,
        placeholder_key: k,
        label: humanizePlaceholderKey(k),
        label_ur: humanizePlaceholderKey(k),
        field_type: 'short_text',
        required: true,
      }));
    const mergedFields = [...expandedWithCustom, ...missingFromBody];

    const finalTitle = tplTitle.trim() || tplTitleUr.trim();
    const finalTitleUr = tplTitleUr.trim() || finalTitle;
    const feeVal = tplFeePkr.trim() === '' ? undefined : Math.max(0, Number(tplFeePkr) || 0);

    const res = StorageService.quickPublishAndShareTemplate(
      {
        template_id: editingTemplateId,
        version_id: editingVersionId,
        title: finalTitle,
        title_ur: finalTitleUr,
        description: tplDesc.trim(),
        description_ur: tplDesc.trim(),
        category_id: selectedCategory.id,
        subcategory_id: '',
        language: tplLang,
        fixed_legal_text: tplBody,
        fields: mergedFields,
        form_instances: finalInstances,
        publishNow,
        shared_with_normal_users: tplShareNormal,
        shared_with_vendors: tplShareVendors,
        allow_pdf_download: true,
        allow_print: true,
        allow_saved_documents: true,
        normal_user_fee_pkr: feeVal,
        ensureParentVisibility: true,
        syncToActivePackages: true,
        change_summary: sourceFileLabel
          ? `Added manually from file ${sourceFileLabel}`
          : 'Created/updated via Manual Folder Studio',
      },
      currentUser
    );

    if (!res.success) {
      setNotice({ ok: false, text: res.error || 'Failed to save template.' });
      return;
    }

    setTplFormOpen(false);
    setEditingTemplateId(undefined);
    setEditingVersionId(undefined);
    setSourceFileLabel(null);
    onRefreshAll();
    setNotice({
      ok: true,
      text: publishNow
        ? isUrdu
          ? `ٹیمپلیٹ "${finalTitleUr}" کیٹیگری "${selectedCategory.name_ur}" میں لائیو شائع ہو گیا!`
          : `Template "${finalTitle}" published live inside "${selectedCategory.name}"!`
        : isUrdu
        ? `ٹیمپلیٹ "${finalTitleUr}" بطور ڈرافٹ محفوظ ہو گیا۔`
        : `Template "${finalTitle}" saved as Draft.`,
    });
  };

  const handlePublishItemNow = (item: (typeof catalog)[number]) => {
    if (!canWrite) return;
    const res = StorageService.publishLatestTemplateDraftNow(item.template_id, currentUser, {
      ensureParentVisibility: true,
      syncToActivePackages: true,
    });
    if (res.success) {
      onRefreshAll();
      setNotice({
        ok: true,
        text: isUrdu ? 'ٹیمپلیٹ فوری لائیو شائع ہو گیا۔' : 'Template published live immediately.',
      });
    } else {
      setNotice({ ok: false, text: res.error || 'Could not publish template.' });
    }
  };

  const handleDeleteTemplateItem = (item: (typeof catalog)[number]) => {
    if (!canWrite) return;
    if (!item.publishedTemplate && item.latestVersion) {
      const res = StorageService.deleteTemplateDraftVersion(item.latestVersion.id, currentUser);
      if (res.success) {
        onRefreshAll();
        setNotice({ ok: true, text: isUrdu ? 'ڈرافٹ حذف ہو گیا۔' : 'Draft deleted.' });
      } else {
        setNotice({ ok: false, text: res.error || 'Failed to delete draft.' });
      }
      return;
    }
    const res = StorageService.deleteLegalTemplate(item.template_id, currentUser);
    if (res.success) {
      onRefreshAll();
      setNotice({ ok: true, text: isUrdu ? 'ٹیمپلیٹ حذف ہو گیا۔' : 'Template deleted.' });
    } else {
      setNotice({
        ok: false,
        text: res.error?.includes('HAS_DOCUMENTS')
          ? isUrdu
            ? 'اس ٹیمپلیٹ پر دستاویزات بن چکی ہیں اس لیے ریکارڈ کے تحفظ کے لیے حذف نہیں ہو سکتا۔'
            : 'Cannot delete because generated documents already reference this template.'
          : res.error || 'Delete blocked.',
      });
    }
  };

  const handleDownloadJsonBundle = (templateId: string) => {
    const res = StorageService.exportTemplateShareBundle(templateId);
    if (!res.success || !res.json) {
      setNotice({ ok: false, text: res.error || 'Export failed.' });
      return;
    }
    const blob = new Blob([res.json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.filename || `template-${templateId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // =========================================================================
  // RENDER
  // =========================================================================
  const currentStepLevel = selectedCategory ? 2 : 1;

  return (
    <div className="space-y-4">
      {/* Top Guided Breadcrumb & 2-Step Manual Workflow Banner */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold">
              {isUrdu ? '1 تا 9 مین کیٹیگری و فائل آرگنائزر' : 'MAIN CATEGORIES (1–9) & FILES STUDIO'}
            </div>
            <h3 className="text-base font-bold text-white mt-0.5">
              {isUrdu
                ? '1. کیٹیگری (1 تا 9) منتخب کریں → 2. اندر متعلقہ فائلیں/ٹیمپلیٹس کھولیں یا شامل کریں'
                : '1. Select Main Category (1–9) → 2. Manage Direct Files & Templates Inside'}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canWrite && (
              <button
                type="button"
                onClick={() => setUnifiedStudioOpen(true)}
                className="px-3.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>
                  {isUrdu
                    ? 'کیٹیگری (1-9) ← نیا ڈرافٹ میکر'
                    : 'Category (1-9) → Draft Maker'}
                </span>
              </button>
            )}
            <div className="flex items-center gap-1.5 text-[11px]">
              {[
                { step: 1, label: isUrdu ? '1. مین کیٹیگریز (1-9)' : '1. Main Categories (1-9)' },
                { step: 2, label: isUrdu ? '2. فائلیں/ٹیمپلیٹس' : '2. Files / Templates' },
              ].map((s) => (
                <span
                  key={s.step}
                  className={`px-2.5 py-1 rounded-lg border font-semibold ${
                    currentStepLevel === s.step
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : currentStepLevel > s.step
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Folder Breadcrumb */}
        <div className="pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId(null);
                setTplFormOpen(false);
              }}
              className={`px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 font-semibold transition-colors ${
                !selectedCategory
                  ? 'bg-slate-800 text-amber-300 border border-slate-700'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'تمام مین کیٹیگریز (1-9)' : 'All Categories (1–9)'}</span>
            </button>

            {selectedCategory && (
              <>
                {isUrdu ? (
                  <ChevronLeft className="w-3.5 h-3.5 text-slate-500" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                )}
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1.5 font-semibold">
                  {renderCategoryIcon(selectedCategory.icon, 'w-4 h-4', getCategoryImageUrl(selectedCategory))}
                  <span>{isUrdu ? selectedCategory.name_ur : selectedCategory.name}</span>
                </span>
              </>
            )}
          </div>

          {selectedCategory && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryId(null);
                setTplFormOpen(false);
              }}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold inline-flex items-center gap-1.5"
            >
              {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{isUrdu ? 'واپس کیٹیگریز پر' : 'Back to Categories'}</span>
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
            notice.ok
              ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
              : 'bg-rose-950/60 border-rose-700 text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {notice.ok ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span>{notice.text}</span>
          </span>
          <button type="button" onClick={() => setNotice(null)} className="text-slate-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* LEVEL 1: CATEGORIES (ICON-TYPE CARDS)                                 */}
      {/* ===================================================================== */}
      {!selectedCategory && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              {isUrdu
                ? 'ہر کیٹیگری مین پیج پر آئیکون کارڈ کی صورت میں نظر آئے گی۔ اس کی فائلیں اور ٹیمپلیٹس شامل کرنے کے لیے کسی کیٹیگری پر کلک کریں۔'
                : 'Every category appears on the main page as an Icon-Type Card. Click a category to manage its direct files and templates.'}
            </div>
            <button
              type="button"
              disabled={!allowCatCreate}
              onClick={openNewCategoryForm}
              className="px-4 h-9 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{isUrdu ? 'نئی کیٹیگری بنائیں (دستی)' : 'Create Category (Manual)'}</span>
            </button>
          </div>

          {catFormOpen && (
            <form
              onSubmit={handleSaveCategory}
              className="p-5 rounded-xl bg-slate-900 border border-amber-400/40 space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h4 className="text-sm font-bold text-white">
                  {editingCat
                    ? isUrdu
                      ? `کیٹیگری ترمیم: ${editingCat.name_ur}`
                      : `Edit Category: ${editingCat.name}`
                    : isUrdu
                    ? 'نئی آئیکون کیٹیگری بنائیں'
                    : 'New Icon-Type Category'}
                </h4>
                <button
                  type="button"
                  onClick={() => setCatFormOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'نام (انگریزی) *' : 'Category Name (English) *'}
                  </label>
                  <input
                    type="text"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g. Property & Tenancy Deeds"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'نام (اردو) *' : 'Category Name (Urdu)'}
                  </label>
                  <input
                    type="text"
                    value={catNameUr}
                    onChange={(e) => setCatNameUr(e.target.value)}
                    placeholder="مثلاً: جائیداد و کرایہ داری معاہدے"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'مختصر تفصیل (اختیاری)' : 'Short Description (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    placeholder="Agreement types under this category"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'مختصر تفصیل (اردو)' : 'Description (Urdu, Optional)'}
                  </label>
                  <input
                    type="text"
                    value={catDescUr}
                    onChange={(e) => setCatDescUr(e.target.value)}
                    placeholder="اس کیٹیگری کی دستاویزات کی تفصیل"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              {/* Small Icon Picture (Built-in Mini Pictures + Custom Upload) */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <input
                  ref={catPicInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const dataUrl = await compressIconPictureFile(file, 144);
                      setCatIconImage(dataUrl);
                      setNotice(null);
                    } catch (err: any) {
                      setNotice({ ok: false, text: err?.message || 'Could not process image.' });
                    }
                  }}
                />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl border border-slate-700 bg-slate-900 overflow-hidden flex items-center justify-center shrink-0">
                      {catIconImage
                        ? renderCategoryIcon(catIcon, 'w-full h-full object-cover', catIconImage)
                        : renderCategoryIcon(catIcon, 'w-5 h-5 text-amber-400')}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                        <span>
                          {isUrdu
                            ? 'کیٹیگری کی چھوٹی تصویر یا URL منتخب کریں (مین پیج پر یہی تصویر نظر آئے گی)'
                            : 'Category Image / Icon URL (Shown on Main Page Card)'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isUrdu
                          ? 'تیار تصاویر میں سے چنیں، تصویر اپ لوڈ کریں یا image/icon URL درج کریں'
                          : 'Pick a ready-made mini picture, upload an image, or paste an image/icon URL'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => catPicInputRef.current?.click()}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'اپنی تصویر اپ لوڈ کریں' : 'Upload Small Picture'}</span>
                    </button>
                    {catIconImage && (
                      <button
                        type="button"
                        onClick={() => setCatIconImage('')}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-rose-300 font-semibold text-[11px]"
                      >
                        {isUrdu ? 'تصویر ہٹائیں' : 'Remove Pic'}
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                    {isUrdu ? 'یا تصویر / آئیکون URL درج کریں (Image / Icon URL):' : 'Or Paste Image / Icon URL:'}
                  </label>
                  <input
                    type="url"
                    value={catIconImage}
                    onChange={(e) => setCatIconImage(e.target.value)}
                    placeholder="https://example.com/category-icon.png"
                    dir="ltr"
                    className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-lg px-3 py-1.5 text-xs text-white font-mono placeholder:text-slate-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {BUILTIN_ICON_PICTURES.map((pic) => {
                    const selected = catIconImage === pic.dataUrl;
                    return (
                      <button
                        key={pic.id}
                        type="button"
                        onClick={() => {
                          setCatIconImage(pic.dataUrl);
                          setCatIcon(pic.matchingIcon);
                        }}
                        title={isUrdu ? pic.labelUr : pic.labelEn}
                        className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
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

              {/* Visual 18-Icon Fallback Picker */}
              <div>
                <label className="block text-[11px] text-slate-400 mb-2">
                  {isUrdu ? 'یا سادہ ویکٹر آئیکون منتخب کریں (تصویر نہ ہونے کی صورت میں):' : 'Or Select Vector Fallback Icon (if no picture is used):'}
                </label>
                <div className="grid grid-cols-6 sm:grid-cols-9 gap-1.5">
                  {AVAILABLE_ICONS.map((ic) => {
                    const selected = !catIconImage && catIcon === ic.name;
                    return (
                      <button
                        key={ic.name}
                        type="button"
                        onClick={() => {
                          setCatIcon(ic.name);
                          setCatIconImage('');
                        }}
                        title={ic.label}
                        className={`h-10 rounded-lg border flex items-center justify-center transition-all ${
                          selected
                            ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow-xs'
                            : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        {renderCategoryIcon(ic.name, 'w-4 h-4')}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color Swatches + Audience */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    {isUrdu ? 'رنگ:' : 'Accent Color:'}
                  </span>
                  {CATEGORY_ACCENTS.map((ac) => (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => setCatAccent(ac.id)}
                      title={isUrdu ? ac.labelUr : ac.labelEn}
                      className={`w-6 h-6 rounded-full ${ac.swatchClass} flex items-center justify-center border-2 ${
                        catAccent === ac.id ? 'border-white scale-110' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      {catAccent === ac.id && <Check className="w-3.5 h-3.5 text-slate-950" />}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-200">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={catActive}
                      onChange={(e) => setCatActive(e.target.checked)}
                    />
                    <span>{isUrdu ? 'فعال' : 'Active'}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={catShareNormal}
                      onChange={(e) => setCatShareNormal(e.target.checked)}
                    />
                    <span>{isUrdu ? 'عام صارفین دیکھ سکیں' : 'Visible to Normal Users'}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={catShareVendors}
                      onChange={(e) => setCatShareVendors(e.target.checked)}
                    />
                    <span>{isUrdu ? 'وینڈرز دیکھ سکیں' : 'Visible to Vendors'}</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setCatFormOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                >
                  {isUrdu ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'کیٹیگری محفوظ کریں' : 'Save Category'}</span>
                </button>
              </div>
            </form>
          )}

          {categories.length === 0 ? (
            <div className="p-10 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-3">
              <FolderPlus className="w-9 h-9 mx-auto text-amber-400" />
              <div className="text-sm font-bold text-white">
                {isUrdu ? 'ابھی کوئی کیٹیگری موجود نہیں' : 'No Categories Created Yet'}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {isUrdu
                  ? '"نئی کیٹیگری بنائیں" پر کلک کر کے کیٹیگری بنائیں، پھر اس کے اندر براہِ راست فائلیں اور ٹیمپلیٹس شامل کریں۔'
                  : 'Click "Create Category (Manual)" to make a category, then open it to add direct files and templates inside.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {categories.map((cat) => {
                const acc = getCategoryAccentClasses(cat.accent_color);
                const tplCount = catalog.filter(
                  (t) => (t.latestVersion || t.publishedTemplate)?.category_id === cat.id
                ).length;

                return (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategoryId(cat.id);
                      setTplFormOpen(false);
                      setNotice(null);
                    }}
                    className={`p-4 rounded-xl bg-slate-900 border border-slate-800 ${acc.cardBorderClass} cursor-pointer transition-all flex flex-col justify-between gap-4 group`}
                  >
                    <div className="space-y-3 text-center">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span
                          className={
                            cat.is_active ? 'text-emerald-400' : 'text-slate-500'
                          }
                        >
                          {cat.is_active ? (isUrdu ? 'فعال' : 'Active') : isUrdu ? 'غیر فعال' : 'Inactive'}
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {tplCount} {isUrdu ? 'فائلیں / ٹیمپلیٹس' : 'Files / Templates'}
                        </span>
                      </div>

                      {(() => {
                        const catVisualUrl = getCategoryImageUrl(cat);
                        return (
                          <div
                            className={`w-14 h-14 mx-auto rounded-2xl border flex items-center justify-center overflow-hidden ${
                              catVisualUrl ? 'border-slate-700 bg-slate-950' : acc.iconBoxClass
                            } group-hover:scale-105 transition-transform`}
                          >
                            {catVisualUrl
                              ? renderCategoryIcon(cat.icon, 'w-full h-full object-cover', catVisualUrl)
                              : renderCategoryIcon(cat.icon, 'w-7 h-7')}
                          </div>
                        );
                      })()}

                      <div>
                        <h4 className="text-sm font-bold text-white leading-snug">
                          {isUrdu ? cat.name_ur : cat.name}
                        </h4>
                        <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                          {isUrdu ? cat.name : cat.name_ur}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <span className={`font-bold inline-flex items-center gap-1 ${acc.accentTextClass}`}>
                        <span>{isUrdu ? 'اندر کھولیں' : 'Open Folder'}</span>
                        {isUrdu ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                      </span>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {allowCatEdit && (
                          <button
                            type="button"
                            onClick={() => openEditCategoryForm(cat)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
                            title={isUrdu ? 'ترمیم' : 'Edit'}
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {allowCatDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-rose-400"
                            title={isUrdu ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* LEVEL 2: FILES & TEMPLATES DIRECTLY INSIDE SELECTED CATEGORY          */}
      {/* ===================================================================== */}
      {selectedCategory && virtualSubcategoryForCategory && (
        <div className="space-y-4">
          <input
            ref={fileUploadRef}
            type="file"
            accept=".txt,.md,.json,text/plain,application/json"
            onChange={handleFileUploadIntoCategory}
            className="hidden"
          />

          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {(() => {
                const selectedCatVisualUrl = getCategoryImageUrl(selectedCategory);
                return (
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 overflow-hidden ${
                      selectedCatVisualUrl
                        ? 'border-slate-700 bg-slate-950'
                        : 'bg-emerald-400/10 border-emerald-400/30 text-emerald-300'
                    }`}
                  >
                    {selectedCatVisualUrl
                      ? renderCategoryIcon(selectedCategory.icon, 'w-full h-full object-cover', selectedCatVisualUrl)
                      : renderCategoryIcon(selectedCategory.icon, 'w-5 h-5')}
                  </div>
                );
              })()}
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white truncate">
                  {isUrdu ? selectedCategory.name_ur : selectedCategory.name} —{' '}
                  {isUrdu ? 'فائلیں و ٹیمپلیٹس' : 'Files & Templates'}
                </h4>
                <p className="text-[11px] text-slate-400">
                  {isUrdu
                    ? 'یہاں اس کیٹیگری کی تمام فائلیں/ٹیمپلیٹس براہِ راست موجود ہیں۔ نیا ٹیمپلیٹ لکھیں یا .txt / .md / .json فائل اپ لوڈ کریں۔'
                    : 'All files and templates live directly inside this category. Create manually or upload a .txt / .md / .json file.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setStdDraftTemplateId(undefined);
                  setStdDraftOpen((p) => !p);
                }}
                className={`px-3.5 h-9 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 border ${
                  stdDraftOpen
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-400/40'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>{isUrdu ? 'معیاری ڈرافٹنگ فارم' : 'Standardized Drafting Form'}</span>
              </button>

              <button
                type="button"
                disabled={!canWrite}
                onClick={openNewManualTemplateForm}
                className="px-3.5 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white border border-slate-700 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <FilePlus2 className="w-4 h-4 text-amber-300" />
                <span>{isUrdu ? 'نیا ٹیمپلیٹ لکھیں (دستی)' : 'New Manual Template'}</span>
              </button>

              <button
                type="button"
                disabled={!canWrite}
                onClick={() => fileUploadRef.current?.click()}
                className="px-3.5 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                <span>{isUrdu ? 'فائل اپ لوڈ کریں (.txt / .json)' : 'Upload File (.txt / .md / .json)'}</span>
              </button>

              <button
                type="button"
                disabled={!canWrite}
                onClick={() => onOpenQuickCreateInLocation(selectedCategory.id, '')}
                className="px-3 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 font-semibold text-xs inline-flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5 text-sky-400" />
                <span>{isUrdu ? 'ایڈوانسڈ فارمز / فریقین شامل کریں' : 'Quick Studio (Forms & Parties)'}</span>
              </button>
            </div>
          </div>

          {stdDraftOpen && (
            <SubcategoryDraftingForm
              key={selectedCategory.id}
              category={selectedCategory}
              subcategory={virtualSubcategoryForCategory}
              existingTemplates={templatesInSelectedCategory}
              currentUser={currentUser}
              lang={lang}
              canWrite={canWrite}
              onRefreshAll={onRefreshAll}
              initialEditingTemplateId={stdDraftTemplateId}
              onClose={() => setStdDraftOpen(false)}
            />
          )}

          {tplFormOpen && (
            <div className="p-5 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {editingTemplateId
                      ? isUrdu
                        ? 'ٹیمپلیٹ ترمیم کریں'
                        : 'Edit Manual Template'
                      : isUrdu
                      ? `"${selectedCategory.name_ur}" میں نیا دستی ٹیمپلیٹ / فائل`
                      : `New Manual Template / File inside "${selectedCategory.name}"`}
                  </h4>
                  {sourceFileLabel && (
                    <div className="text-[11px] text-emerald-400 mt-0.5 font-mono">
                      Loaded file: {sourceFileLabel}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setTplFormOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'عنوان (انگریزی) *' : 'Template Title (English) *'}
                  </label>
                  <input
                    type="text"
                    value={tplTitle}
                    onChange={(e) => setTplTitle(e.target.value)}
                    placeholder="e.g. Shop Rent Agreement"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'عنوان (اردو) *' : 'Template Title (Urdu)'}
                  </label>
                  <input
                    type="text"
                    value={tplTitleUr}
                    onChange={(e) => setTplTitleUr(e.target.value)}
                    placeholder="مثلاً: دکان کرایہ نامہ"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'دستاویز کی زبان' : 'Document Language'}
                  </label>
                  <select
                    value={tplLang}
                    onChange={(e) => setTplLang(e.target.value as 'ur' | 'en')}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="ur">اردو (Urdu)</option>
                    <option value="en">English</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'فیس فی ٹرانزیکشن (PKR، اختیاری)' : 'Normal User Fee PKR (Optional)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={tplFeePkr}
                    onChange={(e) => setTplFeePkr(e.target.value)}
                    placeholder={isUrdu ? 'ڈیفالٹ' : 'Portal default'}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'مختصر تفصیل (اختیاری)' : 'Description (Optional)'}
                </label>
                <input
                  type="text"
                  value={tplDesc}
                  onChange={(e) => setTplDesc(e.target.value)}
                  placeholder="Short note describing when this template is used"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              {/* 6-Checkbox Form Sections (1st Parties, 2nd Parties, Jaedad/Property, Gari/Vehicle, Payment, Witness) */}
              <FormSectionCheckboxes
                value={tplSectionState}
                onChange={setTplSectionState}
                preBuiltForms={preBuiltForms}
                isUrdu={isUrdu}
                onInsertPlaceholder={handleInsertPlaceholderToken}
                onInsertSkeleton={() => {
                  const skel = generateBodySkeletonFromSelections(
                    tplSectionState,
                    tplLang,
                    tplLang === 'ur' ? tplTitleUr || tplTitle : tplTitle || tplTitleUr
                  );
                  setTplBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${skel}` : skel));
                }}
                extraFieldsCount={tplFields.length}
              />

              {/* Manual Dynamic Input Fields Section */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-amber-300 inline-flex items-center gap-1.5">
                    <Braces className="w-3.5 h-3.5" />
                    <span>
                      {isUrdu
                        ? `ڈائنامک ان پٹ فیلڈز (${tplFields.length}) — کلک کر کے متن میں {{key}} شامل کریں`
                        : `Dynamic Input Fields (${tplFields.length}) — Click a chip to insert {{key}} into text`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncPlaceholdersFromBody}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 font-semibold inline-flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isUrdu ? 'متن سے {{ویری ایبلز}} اسکین کریں' : 'Scan {{variables}} from Body'}</span>
                  </button>
                </div>

                {tplFields.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {tplFields.map((fld) => (
                      <div
                        key={fld.id}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-[11px]"
                      >
                        <button
                          type="button"
                          onClick={() => handleInsertPlaceholderToken(fld.placeholder_key)}
                          className="font-mono text-amber-300 hover:text-amber-200"
                          title={isUrdu ? 'متن میں داخل کریں' : 'Insert into body text'}
                        >
                          {`{{${fld.placeholder_key}}}`}
                        </button>
                        <span className="text-slate-400">({isUrdu ? fld.label_ur : fld.label})</span>
                        <button
                          type="button"
                          onClick={() => setTplFields((prev) => prev.filter((x) => x.id !== fld.id))}
                          className="text-rose-400 hover:text-rose-300 ms-1"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                  <input
                    type="text"
                    value={newFldKey}
                    onChange={(e) => setNewFldKey(e.target.value)}
                    placeholder="key e.g. tenant_name"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                  />
                  <input
                    type="text"
                    value={newFldLabel}
                    onChange={(e) => setNewFldLabel(e.target.value)}
                    placeholder="Label EN e.g. Tenant Name"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  />
                  <input
                    type="text"
                    value={newFldLabelUr}
                    onChange={(e) => setNewFldLabelUr(e.target.value)}
                    placeholder="اردو لیبل"
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  />
                  <select
                    value={newFldType}
                    onChange={(e) => setNewFldType(e.target.value as FormField['field_type'])}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                  >
                    <option value="short_text">Text</option>
                    <option value="long_text">Long Text</option>
                    <option value="cnic">CNIC</option>
                    <option value="mobile">Mobile</option>
                    <option value="date">Date</option>
                    <option value="amount">Amount PKR</option>
                    <option value="address">Address</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddManualField}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold"
                  >
                    + {isUrdu ? 'فیلڈ شامل کریں' : 'Add Field'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'دستاویز کا مکمل قانونی متن *' : 'Complete Legal Document Body Text *'}
                </label>
                <textarea
                  ref={tplBodyRef}
                  rows={10}
                  dir={tplLang === 'ur' ? 'rtl' : 'ltr'}
                  value={tplBody}
                  onChange={(e) => setTplBody(e.target.value)}
                  placeholder={
                    tplLang === 'ur'
                      ? 'یہاں اپنا دستی معاہدہ یا دستاویز لکھیں۔ متغیر فیلڈز کے لیے {{buyer_name}} لکھیں...'
                      : 'Write or paste your legal deed template text here. Use {{field_key}} for fillable variables...'
                  }
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-white leading-relaxed font-serif"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-200">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tplShareNormal}
                      onChange={(e) => setTplShareNormal(e.target.checked)}
                    />
                    <span>{isUrdu ? 'عام صارفین کے لیے' : 'Visible to Normal Users'}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tplShareVendors}
                      onChange={(e) => setTplShareVendors(e.target.checked)}
                    />
                    <span>{isUrdu ? 'وینڈرز کے لیے' : 'Visible to Vendors'}</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTplFormOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-semibold"
                  >
                    {isUrdu ? 'منسوخ' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveManualTemplate(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'بطور ڈرافٹ محفوظ کریں' : 'Save as Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveManualTemplate(true)}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5"
                  >
                    <Rocket className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'محفوظ و لائیو شائع کریں' : 'Save & Publish Live'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {templatesInSelectedCategory.length === 0 ? (
            <div className="p-10 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-2">
              <FileText className="w-8 h-8 mx-auto text-emerald-400" />
              <div className="text-sm font-bold text-white">
                {isUrdu
                  ? `"${selectedCategory.name_ur}" میں ابھی کوئی فائل یا ٹیمپلیٹ نہیں`
                  : `No Files or Templates inside "${selectedCategory.name}" yet`}
              </div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                {isUrdu
                  ? 'اوپر "نیا ٹیمپلیٹ لکھیں (دستی)" یا "فائل اپ لوڈ کریں" استعمال کر کے اس کیٹیگری میں دستاویزات رکھیں۔'
                  : 'Use "New Manual Template" or "Upload File (.txt / .md / .json)" above to place templates inside this category.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templatesInSelectedCategory.map((item) => {
                const ref = item.latestVersion || item.publishedTemplate;
                if (!ref) return null;
                const isPublished = Boolean(item.publishedTemplate);
                const hasPendingDraft = Boolean(
                  item.latestVersion && item.latestVersion.workflow_status !== 'published'
                );

                return (
                  <div
                    key={item.template_id}
                    className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <span
                          className={`px-2 py-0.5 rounded border font-semibold ${
                            isPublished
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          {isPublished ? (isUrdu ? 'لائیو شائع شدہ' : 'Published Live') : isUrdu ? 'ڈرافٹ' : 'Draft'}
                        </span>
                        <span className="text-slate-400 tabular-nums">
                          {ref.language.toUpperCase()} · {ref.fields.length}{' '}
                          {isUrdu ? 'فیلڈز' : 'Fields'} · v{ref.version}
                        </span>
                      </div>

                      <h5 className="text-sm font-bold text-white">
                        {isUrdu ? ref.title_ur : ref.title}
                      </h5>
                      <div className="text-[11px] text-slate-400 truncate">
                        {isUrdu ? ref.title : ref.title_ur}
                      </div>
                      {ref.description && (
                        <p className="text-xs text-slate-400 line-clamp-2">{ref.description}</p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => {
                              if (ref.standardized_draft) {
                                setStdDraftTemplateId(item.template_id);
                                setStdDraftOpen(true);
                              } else {
                                openEditInlineTemplate(item);
                              }
                            }}
                            className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold inline-flex items-center gap-1"
                          >
                            <Edit className="w-3 h-3 text-amber-400" />
                            <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditTemplateInWizard(item)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 font-semibold inline-flex items-center gap-1"
                          title={isUrdu ? '11 سٹیپ فل بلڈر میں کھولیں' : 'Open in Full 11-Step Wizard'}
                        >
                          <Sliders className="w-3 h-3" />
                          <span>{isUrdu ? 'مکمل بلڈر' : 'Full Builder'}</span>
                        </button>
                        {canWrite && (!isPublished || hasPendingDraft) && (
                          <button
                            type="button"
                            onClick={() => handlePublishItemNow(item)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1"
                          >
                            <Rocket className="w-3 h-3" />
                            <span>{isUrdu ? 'شائع کریں' : 'Publish Live'}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDownloadJsonBundle(item.template_id)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300"
                          title={isUrdu ? 'JSON فائل ڈاؤن لوڈ' : 'Export .json'}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        {canWrite && (
                          <button
                            type="button"
                            onClick={() => handleDeleteTemplateItem(item)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-rose-400"
                            title={isUrdu ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {canWrite && categories.length > 1 && (
                      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 whitespace-nowrap shrink-0">
                          <ArrowRightLeft className="w-3 h-3" />
                          <span>{isUrdu ? 'کیٹیگری بدلیں:' : 'Move Category:'}</span>
                        </span>
                        <select
                          aria-label={isUrdu ? 'فائل کی کیٹیگری تبدیل کریں' : 'Move file to another category'}
                          value={ref.category_id}
                          onChange={(e) => {
                            const nextCatId = e.target.value;
                            if (!nextCatId || nextCatId === ref.category_id) return;
                            const ok = StorageService.moveLegalTemplateToCategory(item.template_id, nextCatId);
                            if (ok) {
                              const destCat = categories.find((c) => c.id === nextCatId);
                              onRefreshAll();
                              setNotice({
                                ok: true,
                                text: isUrdu
                                  ? `"${ref.title_ur}" منتقل کر دیا گیا → ${destCat?.name_ur || ''}`
                                  : `Moved "${ref.title}" → ${destCat?.name || ''}`,
                              });
                            }
                          }}
                          className="flex-1 min-w-0 h-8 px-2 rounded-lg bg-slate-950 border border-amber-500/40 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                        >
                          {categories.map((catOpt) => (
                            <option key={catOpt.id} value={catOpt.id}>
                              {isUrdu ? catOpt.name_ur : catOpt.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {unifiedStudioOpen && (
        <UnifiedCategoryDraftModal
          isOpen={unifiedStudioOpen}
          onClose={() => setUnifiedStudioOpen(false)}
          onSaved={({ categoryName, subcategoryName, draftTitle, published }) => {
            onRefreshAll();
            setNotice({
              ok: true,
              text: published
                ? isUrdu
                  ? `محفوظ و لائیو شائع: ${categoryName} ← ${subcategoryName} ← ${draftTitle}`
                  : `Saved & Published Live: ${categoryName} → ${subcategoryName} → ${draftTitle}`
                : isUrdu
                ? `ڈرافٹ محفوظ: ${categoryName} ← ${subcategoryName} ← ${draftTitle}`
                : `Saved as Draft: ${categoryName} → ${subcategoryName} → ${draftTitle}`,
            });
          }}
          currentUser={currentUser}
          currentUserFullName={currentUser.full_name}
          lang={lang}
          initialCategoryId={selectedCategory?.id}
          initialSubcategoryId=""
          defaultCreateNewCategory={!selectedCategory}
        />
      )}
    </div>
  );
};
