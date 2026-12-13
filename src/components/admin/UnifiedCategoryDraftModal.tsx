import React, { useMemo, useRef, useState } from 'react';
import {
  Category,
  FormField,
  LegalAuditFinding,
  LegalAuditReport,
  PreBuiltFormDefinition,
  User,
} from '../../types';
import { StorageService } from '../../services/storage';
import { runAiDraftTranslate } from '../../services/aiAssistant';
import { runLegalRiskAudit } from '../../services/legalAudit';
import { expandTemplateFormInstances } from '../../services/defaultPreBuiltForms';
import { LegalRiskAuditPanel } from '../vendor/LegalRiskAuditPanel';
import { PlaceholdersSidePanel } from '../PlaceholdersSidePanel';
import {
  applyTemplatePlaceholderValues,
  buildHighlightedBodySegments,
  ExtractedPlaceholderItem,
  extractTemplatePlaceholders,
} from '../../utils/templatePlaceholders';
import { BUILTIN_ICON_PICTURES, compressIconPictureFile } from '../../utils/iconImage';
import {
  AVAILABLE_ICONS,
  CATEGORY_ACCENTS,
  CategoryAccent,
  renderCategoryIcon,
} from '../../utils/categoryIcons';
import {
  DEFAULT_FORM_SECTION_STATE,
  FormSectionCheckboxes,
  FormSectionSelectionState,
  buildInstancesFromSectionState,
  generateBodySkeletonFromSelections,
} from './FormSectionCheckboxes';
import {
  X,
  Save,
  Rocket,
  Sparkles,
  Languages,
  Eye,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Upload,
  Plus,
  Layers,
  FileText,
  Scale,
  Braces,
} from 'lucide-react';

interface UnifiedCategoryDraftModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (summary: {
    categoryName: string;
    subcategoryName: string;
    draftTitle: string;
    published: boolean;
  }) => void;
  currentUser?: User;
  currentUserFullName: string;
  lang: 'ur' | 'en';
  initialCategoryId?: string;
  initialSubcategoryId?: string;
  defaultCreateNewCategory?: boolean;
}

function extractPlaceholdersFromText(bodyText: string): string[] {
  const regex = /\{\{([a-zA-Z0-9_]+)\}\}/g;
  const seen = new Set<string>();
  const ordered: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(bodyText)) !== null) {
    const key = m[1].trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }
  return ordered;
}

function humanizePlaceholderKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export const UnifiedCategoryDraftModal: React.FC<UnifiedCategoryDraftModalProps> = ({
  isOpen,
  onClose,
  onSaved,
  currentUser,
  currentUserFullName,
  lang,
  initialCategoryId,
  initialSubcategoryId,
  defaultCreateNewCategory = false,
}) => {
  const isUrdu = lang === 'ur';
  const actingActor: User | string = currentUser || currentUserFullName;

  const categories = useMemo(() => StorageService.getCategories(), [isOpen]);
  const preBuiltForms: PreBuiltFormDefinition[] = useMemo(
    () => StorageService.getPreBuiltForms(true),
    [isOpen]
  );

  const initialCatMode: 'existing' | 'new' =
    defaultCreateNewCategory || categories.length === 0 ? 'new' : 'existing';
  const initialCatId =
    initialCategoryId || (categories.length > 0 ? categories[0].id : '');

  // Step 1: Category state
  const [catMode, setCatMode] = useState<'existing' | 'new'>(initialCatMode);
  const [selectedCatId, setSelectedCatId] = useState<string>(initialCatId);
  const [newCatName, setNewCatName] = useState('');
  const [newCatNameUr, setNewCatNameUr] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('Handshake');
  const [newCatIconImage, setNewCatIconImage] = useState('');
  const [newCatAccent, setNewCatAccent] = useState<CategoryAccent>('amber');
  const catPicRef = useRef<HTMLInputElement>(null);
  void initialSubcategoryId;

  // Step 3: Draft Name & Options
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTitleUr, setDraftTitleUr] = useState('');
  const [draftLang, setDraftLang] = useState<'ur' | 'en'>(lang);
  const [draftFeePkr, setDraftFeePkr] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [shareNormal, setShareNormal] = useState(true);
  const [shareVendors, setShareVendors] = useState(true);

  // Step 4: Form Checkboxes + Optional Extra Custom Fields
  const [sectionState, setSectionState] = useState<FormSectionSelectionState>(
    DEFAULT_FORM_SECTION_STATE
  );
  const [extraCustomFields, setExtraCustomFields] = useState<FormField[]>([]);
  const [showCustomFieldBar, setShowCustomFieldBar] = useState(false);
  const [customKey, setCustomKey] = useState('');
  const [customLabel, setCustomLabel] = useState('');
  const [customLabelUr, setCustomLabelUr] = useState('');
  const [customType, setCustomType] = useState<FormField['field_type']>('short_text');

  // Step 5: Body Text & Save
  const [bodyText, setBodyText] = useState('');
  const [previewMode, setPreviewMode] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [sidePanelMode, setSidePanelMode] = useState<'none' | 'placeholders' | 'audit'>('none');
  const [placeholderValues, setPlaceholderValues] = useState<Record<string, string>>({});
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditReport, setAuditReport] = useState<LegalAuditReport | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditedBodySnapshot, setAuditedBodySnapshot] = useState<string>('');
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  if (!isOpen) return null;

  const builtInstances = buildInstancesFromSectionState(sectionState);
  const expandedFields = expandTemplateFormInstances(
    builtInstances,
    preBuiltForms,
    extraCustomFields
  );

  const detectedPlaceholders = useMemo(
    () => extractTemplatePlaceholders(bodyText, expandedFields),
    [bodyText, expandedFields]
  );

  const highlightedPreviewSegments = useMemo(
    () => buildHighlightedBodySegments(bodyText, placeholderValues, expandedFields),
    [bodyText, placeholderValues, expandedFields]
  );

  const liveRenderedBody = useMemo(
    () => applyTemplatePlaceholderValues(bodyText, placeholderValues, expandedFields),
    [bodyText, placeholderValues, expandedFields]
  );

  const handlePlaceholderValueChange = (item: ExtractedPlaceholderItem, nextValue: string) => {
    setPlaceholderValues((prev) => ({
      ...prev,
      [item.token]: nextValue,
      [item.key]: nextValue,
      ...(item.fieldKey ? { [item.fieldKey]: nextValue } : {}),
    }));
  };

  const handleAutoFillPlaceholderDates = (dateItems: ExtractedPlaceholderItem[], todayIso: string) => {
    setPlaceholderValues((prev) => {
      const next = { ...prev };
      dateItems.forEach((item) => {
        next[item.token] = todayIso;
        next[item.key] = todayIso;
        if (item.fieldKey) next[item.fieldKey] = todayIso;
      });
      return next;
    });
  };

  const handleCommitPlaceholdersToBody = () => {
    setBodyText(applyTemplatePlaceholderValues(bodyText, placeholderValues, expandedFields));
    setPlaceholderValues({});
  };

  const handleInsertPlaceholder = (key: string) => {
    const token = `{{${key}}}`;
    const el = bodyRef.current;
    if (!el || previewMode) {
      setBodyText((prev) => (prev ? `${prev} ${token}` : token));
      return;
    }
    const start = el.selectionStart ?? bodyText.length;
    const end = el.selectionEnd ?? bodyText.length;
    setBodyText(bodyText.slice(0, start) + token + bodyText.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 10);
  };

  const handleInsertSkeleton = () => {
    const skel = generateBodySkeletonFromSelections(
      sectionState,
      draftLang,
      draftLang === 'ur' ? draftTitleUr || draftTitle : draftTitle || draftTitleUr
    );
    setBodyText((prev) => (prev.trim() ? `${prev.trim()}\n\n${skel}` : skel));
    setPreviewMode(false);
  };

  const handleAddCustomField = () => {
    const cleanKey = customKey
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, '_')
      .replace(/^_+|_+$/g, '');
    if (!cleanKey) return;
    if (expandedFields.some((f) => f.placeholder_key === cleanKey)) {
      setErrorMsg(
        isUrdu ? `فیلڈ "${cleanKey}" پہلے سے موجود ہے۔` : `Field key "${cleanKey}" already exists.`
      );
      return;
    }
    const lbl = customLabel.trim() || humanizePlaceholderKey(cleanKey);
    setExtraCustomFields((prev) => [
      ...prev,
      {
        id: `fld-uni-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        placeholder_key: cleanKey,
        label: lbl,
        label_ur: customLabelUr.trim() || lbl,
        field_type: customType,
        required: true,
      },
    ]);
    setCustomKey('');
    setCustomLabel('');
    setCustomLabelUr('');
    setErrorMsg(null);
  };

  const handleRunAiDraft = async (mode: 'generate' | 'translate') => {
    const catName =
      catMode === 'new'
        ? newCatName.trim() || newCatNameUr.trim()
        : categories.find((c) => c.id === selectedCatId)?.name;
    const sourceText =
      mode === 'translate'
        ? bodyText.trim()
        : aiPrompt.trim() ||
          `${draftTitle || draftTitleUr || catName || 'Private Legal Deed'} (${draftDesc || 'Legal deed with selected parties and clauses'})`;
    if (!sourceText) {
      setErrorMsg(
        isUrdu ? 'پہلے ڈرافٹ کا نام یا نکات درج کریں۔' : 'Enter a draft name or AI notes first.'
      );
      return;
    }
    setAiLoading(true);
    setErrorMsg(null);
    try {
      const res = await runAiDraftTranslate({
        mode,
        textOrPoints: sourceText,
        targetLanguage: draftLang,
        categoryName: catName,
        documentTitle: draftTitle || draftTitleUr || catName,
      });
      if (res.resultText) {
        setBodyText((prev) =>
          mode === 'translate' || !prev.trim() ? res.resultText : `${prev.trim()}\n\n${res.resultText}`
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'AI draft helper unavailable.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleRunLegalAudit = async () => {
    setSidePanelMode('audit');
    setAuditError(null);
    const trimmed = bodyText.trim();
    if (trimmed.length < 15) {
      setAuditReport(null);
      setAuditError(
        isUrdu
          ? 'آڈٹ چلانے سے پہلے کم از کم 15 حروف کا باڈی ٹیکسٹ لکھیں یا خاکہ شامل کریں۔'
          : 'Please write Body Text (at least 15 characters) or insert a form skeleton before running AI Legal Audit.'
      );
      return;
    }
    const catName =
      catMode === 'new'
        ? newCatName.trim() || newCatNameUr.trim()
        : categories.find((c) => c.id === selectedCatId)?.name;
    setAuditLoading(true);
    try {
      const report = await runLegalRiskAudit({
        documentText: trimmed,
        documentTitle: (draftLang === 'ur' ? draftTitleUr || draftTitle : draftTitle || draftTitleUr).trim() || undefined,
        categoryName: catName || undefined,
        uiLanguage: lang,
        documentLanguage: draftLang,
      });
      setAuditReport(report);
      setAuditedBodySnapshot(bodyText);
    } catch (err: unknown) {
      setAuditError(err instanceof Error ? err.message : 'AI Legal Audit failed.');
    } finally {
      setAuditLoading(false);
    }
  };

  const handleInsertAuditClause = (clauseTitle: string, suggestedText: string) => {
    const addition = `${clauseTitle ? `${clauseTitle}\n` : ''}${suggestedText.trim()}`;
    setBodyText((prev) => (prev.trim() ? `${prev.trim()}\n\n${addition}` : addition));
  };

  const handleApplyAuditCorrection = (finding: LegalAuditFinding) => {
    const correction = (finding.suggestedCorrection || '').trim();
    if (!correction) return;
    const excerpt = (finding.excerpt || '').trim();
    if (excerpt && bodyText.includes(excerpt)) {
      setBodyText((prev) => prev.replace(excerpt, correction));
    } else {
      setBodyText((prev) => (prev.trim() ? `${prev.trim()}\n\n${correction}` : correction));
    }
  };

  const handleSaveAll = (publishNow: boolean) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    // 1. Validate Category
    let finalCategoryId = selectedCatId;
    let finalCategoryName = '';
    if (catMode === 'new') {
      if (!newCatName.trim() && !newCatNameUr.trim()) {
        setErrorMsg(
          isUrdu
            ? 'براہ کرم نئی کیٹیگری کا نام درج کریں (یا موجودہ کیٹیگری منتخب کریں)۔'
            : 'Please enter a new Category Name (or select an existing category).'
        );
        return;
      }
    } else {
      const existingCat = categories.find((c) => c.id === selectedCatId);
      if (!existingCat) {
        setErrorMsg(isUrdu ? 'براہ کرم کیٹیگری منتخب کریں۔' : 'Please select a Category.');
        return;
      }
      finalCategoryName = isUrdu ? existingCat.name_ur : existingCat.name;
    }

    // 2. Direct category-level files (no subcategories)
    const finalSubcategoryId = '';
    const finalSubcategoryName = '';

    // 3. Validate Draft Name & Body Text
    if (!draftTitle.trim() && !draftTitleUr.trim()) {
      setErrorMsg(
        isUrdu ? 'براہ کرم ڈرافٹ / ٹیمپلیٹ کا نام درج کریں۔' : 'Please enter a Draft Name.'
      );
      return;
    }
    if (!bodyText.trim()) {
      setErrorMsg(
        isUrdu ? 'براہ کرم دستاویز کا باڈی ٹیکسٹ (Body Text) درج کریں۔' : 'Please write the Body Text before saving.'
      );
      return;
    }

    // Persist Category if New
    if (catMode === 'new') {
      const nextOrder =
        categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;
      const catEn = newCatName.trim() || newCatNameUr.trim();
      const catUr = newCatNameUr.trim() || catEn;
      const resolvedVisualUrl = newCatIconImage.trim() || undefined;
      const newCat: Category = {
        id: `cat-${Date.now()}`,
        name: catEn,
        name_ur: catUr,
        description: `${catEn} legal drafts and deeds.`,
        description_ur: `${catUr} قانونی مسودات و دستاویزات۔`,
        icon: newCatIcon,
        icon_image: resolvedVisualUrl,
        image_url: resolvedVisualUrl,
        icon_url: resolvedVisualUrl,
        accent_color: newCatAccent,
        sort_order: nextOrder,
        is_active: true,
        created_by_admin: true,
        shared_with_guests: false,
        shared_with_normal_users: shareNormal,
        shared_with_vendors: shareVendors,
      };
      const catRes = StorageService.saveCategory(newCat, actingActor);
      if (!catRes.success) {
        setErrorMsg(catRes.error || 'Could not create category.');
        return;
      }
      finalCategoryId = newCat.id;
      finalCategoryName = isUrdu ? catUr : catEn;
    }

    // Merge checked form fields + any {{placeholder}} typed manually in Body Text
    const existingKeys = new Set(expandedFields.map((f) => f.placeholder_key));
    const missingFromBody = extractPlaceholdersFromText(bodyText)
      .filter((k) => !existingKeys.has(k))
      .map((k, idx): FormField => ({
        id: `fld-body-${Date.now()}-${idx}`,
        placeholder_key: k,
        label: humanizePlaceholderKey(k),
        label_ur: humanizePlaceholderKey(k),
        field_type: k.includes('date')
          ? 'date'
          : k.includes('cnic')
          ? 'cnic'
          : k.includes('mobile') || k.includes('phone')
          ? 'mobile'
          : k.includes('amount') || k.includes('price')
          ? 'amount'
          : k.includes('address')
          ? 'address'
          : 'short_text',
        required: true,
      }));
    const finalFields = [...expandedFields, ...missingFromBody];

    const finalTitle = draftTitle.trim() || draftTitleUr.trim();
    const finalTitleUr = draftTitleUr.trim() || finalTitle;
    const feeVal = draftFeePkr.trim() === '' ? undefined : Math.max(0, Number(draftFeePkr) || 0);

    const tplRes = StorageService.quickPublishAndShareTemplate(
      {
        title: finalTitle,
        title_ur: finalTitleUr,
        description: draftDesc.trim(),
        description_ur: draftDesc.trim(),
        category_id: finalCategoryId,
        subcategory_id: finalSubcategoryId,
        language: draftLang,
        fixed_legal_text: bodyText,
        fields: finalFields,
        form_instances: builtInstances,
        publishNow,
        shared_with_normal_users: shareNormal,
        shared_with_vendors: shareVendors,
        allow_pdf_download: true,
        allow_print: true,
        allow_saved_documents: true,
        normal_user_fee_pkr: feeVal,
        ensureParentVisibility: true,
        syncToActivePackages: true,
        change_summary: 'Created via Category-Subcategory-Draft-Form Studio',
      },
      actingActor
    );

    if (!tplRes.success) {
      setErrorMsg(tplRes.error || 'Failed to save draft.');
      return;
    }

    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }

    setSuccessMsg(
      publishNow
        ? isUrdu
          ? `مکمل سیٹ اپ محفوظ اور لائیو شائع ہو گیا: "${finalCategoryName}" ← "${finalSubcategoryName}" ← "${finalTitleUr}" (${finalFields.length} فارم فیلڈز)۔`
          : `Saved & Published Live: ${finalCategoryName} → ${finalSubcategoryName} → ${finalTitle} (${finalFields.length} fields).`
        : isUrdu
        ? `ڈرافٹ محفوظ ہو گیا: "${finalCategoryName}" ← "${finalSubcategoryName}" ← "${finalTitleUr}"۔`
        : `Saved as Draft: ${finalCategoryName} → ${finalSubcategoryName} → ${finalTitle}.`
    );

    onSaved({
      categoryName: finalCategoryName,
      subcategoryName: finalSubcategoryName,
      draftTitle: isUrdu ? finalTitleUr : finalTitle,
      published: publishNow,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div
        className={`bg-slate-900 border border-slate-700 rounded-2xl w-full shadow-2xl max-h-[93vh] flex flex-col overflow-hidden transition-all ${
          sidePanelMode !== 'none' ? 'max-w-7xl' : 'max-w-5xl'
        }`}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="font-bold text-white text-base font-serif">
              {isUrdu
                ? 'کیٹیگری (1-9) ← ڈرافٹ ← فارمز ← باڈی ٹیکسٹ اسٹوڈیو'
                : 'Category (1-9) → Draft → Forms → Body Text Studio'}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isUrdu
                ? 'ایک ہی جگہ کیٹیگری (1 تا 9)، ڈرافٹ کا نام، چیک باکس فارمز (فریقین، جائیداد/گاڑی، ادائیگی، گواہ) اور باڈی ٹیکسٹ محفوظ کریں۔'
                : 'Configure Category (1-9), Draft Name, Checkbox Forms (1st/2nd Parties, Property/Vehicle, Payment, Witnesses), and Body Text in one flow.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Bar */}
        <div className="px-6 py-2.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center gap-2 text-[11px] text-slate-300 shrink-0">
          <span className="font-semibold text-amber-300">
            {isUrdu ? '01. کیٹیگری (1-9)' : '01. Category (1-9)'}
          </span>
          <span className="text-slate-600">→</span>
          <span className="font-semibold text-sky-300">
            {isUrdu ? '02. ڈرافٹ کا نام' : '02. Draft Name'}
          </span>
          <span className="text-slate-600">→</span>
          <span className="font-semibold text-amber-200">
            {isUrdu ? '03. فارمز (چیک باکس)' : '03. Forms (Checkboxes)'}
          </span>
          <span className="text-slate-600">→</span>
          <span className="font-semibold text-white">
            {isUrdu ? '04. باڈی ٹیکسٹ و محفوظ' : '04. Body Text & Save'}
          </span>
        </div>

        {/* Scrollable Body */}
        <div
          className={`overflow-y-auto flex-1 p-5 sm:p-6 text-xs ${
            sidePanelMode !== 'none' ? 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start' : 'space-y-5'
          }`}
        >
          <div className={sidePanelMode !== 'none' ? 'lg:col-span-7 space-y-5 min-w-0' : 'space-y-5'}>
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700 text-rose-200 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </span>
              <button type="button" onClick={() => setErrorMsg(null)} className="text-rose-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-600 text-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{successMsg}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftTitle('');
                    setDraftTitleUr('');
                    setDraftDesc('');
                    setBodyText('');
                    setSuccessMsg(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px]"
                >
                  + {isUrdu ? 'ایک اور ڈرافٹ بنائیں' : 'Create Another Draft'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px]"
                >
                  {isUrdu ? 'بند کریں' : 'Close'}
                </button>
              </div>
            </div>
          )}

          {/* STEP 1: CATEGORY (1-9) */}
          <div className="grid grid-cols-1 gap-4">
            {/* Step 1: Category */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="font-bold text-amber-300 flex items-center gap-1.5 text-sm">
                  <Layers className="w-4 h-4" />
                  <span>{isUrdu ? '01. کیٹیگری منتخب کریں (1 تا 9)' : '01. Category (1-9)'}</span>
                </div>
                <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 text-[11px]">
                  {categories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCatMode('existing')}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                        catMode === 'existing' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {isUrdu ? 'موجودہ' : 'Existing'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setCatMode('new')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                      catMode === 'new' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    + {isUrdu ? 'نئی کیٹیگری' : 'New Category'}
                  </button>
                </div>
              </div>

              {catMode === 'existing' ? (
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    {isUrdu ? 'کیٹیگری منتخب کریں *' : 'Select Category *'}
                  </label>
                  <select
                    value={selectedCatId}
                    onChange={(e) => setSelectedCatId(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="">{isUrdu ? '-- کیٹیگری چنیں --' : '-- Choose Category --'}</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isUrdu ? `${c.name_ur} (${c.name})` : `${c.name} (${c.name_ur})`}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isUrdu ? 'کیٹیگری کا نام (انگریزی) *' : 'Category Name (English) *'}
                      </label>
                      <input
                        type="text"
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="e.g. Property & Vehicle Deeds"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">
                        {isUrdu ? 'کیٹیگری کا نام (اردو)' : 'Category Name (Urdu)'}
                      </label>
                      <input
                        type="text"
                        dir="rtl"
                        value={newCatNameUr}
                        onChange={(e) => setNewCatNameUr(e.target.value)}
                        placeholder="مثلاً: جائیداد و گاڑی معاہدے"
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-nastaleeq focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  {/* Quick Icon / Picture + Accent */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <input
                      ref={catPicRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        try {
                          const dataUrl = await compressIconPictureFile(file, 144);
                          setNewCatIconImage(dataUrl);
                        } catch {
                          // ignore bad file
                        }
                      }}
                    />
                    <div className="flex items-center gap-1.5 overflow-x-auto">
                      {BUILTIN_ICON_PICTURES.slice(0, 5).map((pic) => (
                        <button
                          key={pic.id}
                          type="button"
                          onClick={() => {
                            setNewCatIconImage(pic.dataUrl);
                            setNewCatIcon(pic.matchingIcon);
                          }}
                          title={isUrdu ? pic.labelUr : pic.labelEn}
                          className={`w-8 h-8 rounded-lg overflow-hidden border shrink-0 ${
                            newCatIconImage === pic.dataUrl ? 'border-amber-400 ring-1 ring-amber-400' : 'border-slate-700'
                          }`}
                        >
                          <img src={pic.dataUrl} alt={pic.labelEn} className="w-full h-full object-cover" />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => catPicRef.current?.click()}
                        className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[10px] inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <Upload className="w-3 h-3" />
                        <span>{isUrdu ? 'تصویر' : 'Icon Pic'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {CATEGORY_ACCENTS.map((ac) => (
                        <button
                          key={ac.id}
                          type="button"
                          onClick={() => setNewCatAccent(ac.id)}
                          title={isUrdu ? ac.labelUr : ac.labelEn}
                          className={`w-5 h-5 rounded-md ${ac.swatchClass} ${
                            newCatAccent === ac.id ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* STEP 2: DRAFT NAME & OPTIONS */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="font-bold text-sky-300 flex items-center gap-1.5 text-sm">
              <FileText className="w-4 h-4" />
              <span>{isUrdu ? '02. ڈرافٹ / ٹیمپلیٹ کا نام اور تفصیل' : '02. Draft Name & Details'}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'ڈرافٹ کا نام (انگریزی) *' : 'Draft Name (English) *'}
                </label>
                <input
                  type="text"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g. Plot Sale Agreement (Bayana)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'ڈرافٹ کا نام (اردو)' : 'Draft Name (Urdu)'}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={draftTitleUr}
                  onChange={(e) => setDraftTitleUr(e.target.value)}
                  placeholder="مثلاً: اقرار نامہ بیعانہ پلاٹ"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-nastaleeq focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'دستاویز کی زبان' : 'Draft Language'}
                </label>
                <select
                  value={draftLang}
                  onChange={(e) => setDraftLang(e.target.value as 'ur' | 'en')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-sky-400"
                >
                  <option value="ur">اردو (Urdu RTL)</option>
                  <option value="en">English (LTR)</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  {isUrdu ? 'عام صارف فیس (PKR، اختیاری)' : 'Normal User Fee PKR (Optional)'}
                </label>
                <input
                  type="number"
                  min={0}
                  value={draftFeePkr}
                  onChange={(e) => setDraftFeePkr(e.target.value)}
                  placeholder={isUrdu ? 'ڈیفالٹ' : 'Portal default'}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono tabular-nums focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                placeholder={isUrdu ? 'مختصر وضاحت (اختیاری)' : 'Short note about this draft (optional)'}
                className="flex-1 min-w-[220px] bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-sky-400"
              />
              <div className="flex items-center gap-4 text-[11px] text-slate-200">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareNormal}
                    onChange={(e) => setShareNormal(e.target.checked)}
                  />
                  <span>{isUrdu ? 'عام صارفین دیکھیں' : 'Visible to Normal Users'}</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareVendors}
                    onChange={(e) => setShareVendors(e.target.checked)}
                  />
                  <span>{isUrdu ? 'وینڈرز دیکھیں' : 'Visible to Vendors'}</span>
                </label>
              </div>
            </div>
          </div>

          {/* STEP 4: CHECKBOX FORM SECTIONS */}
          <FormSectionCheckboxes
            value={sectionState}
            onChange={setSectionState}
            preBuiltForms={preBuiltForms}
            isUrdu={isUrdu}
            onInsertPlaceholder={handleInsertPlaceholder}
            onInsertSkeleton={handleInsertSkeleton}
            extraFieldsCount={extraCustomFields.length}
          />

          {/* Optional Extra Custom Field Drawer */}
          <div className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-300 font-semibold">
                {isUrdu
                  ? `اضافی کسٹم فیلڈز (${extraCustomFields.length})`
                  : `Extra Custom Fields (${extraCustomFields.length})`}
              </span>
              <button
                type="button"
                onClick={() => setShowCustomFieldBar((v) => !v)}
                className="text-[11px] text-amber-300 hover:underline font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>{showCustomFieldBar ? (isUrdu ? 'بند کریں' : 'Hide') : isUrdu ? 'اضافی فیلڈ جوڑیں' : 'Add Custom Field'}</span>
              </button>
            </div>

            {extraCustomFields.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {extraCustomFields.map((fld) => (
                  <div
                    key={fld.id}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-900 border border-slate-700 text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => handleInsertPlaceholder(fld.placeholder_key)}
                      className="font-mono text-sky-300 hover:text-sky-200"
                    >
                      + {`{{${fld.placeholder_key}}}`}
                    </button>
                    <span className="text-slate-400">({isUrdu ? fld.label_ur : fld.label})</span>
                    <button
                      type="button"
                      onClick={() => setExtraCustomFields((prev) => prev.filter((x) => x.id !== fld.id))}
                      className="text-rose-400 hover:text-rose-300 ms-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {showCustomFieldBar && (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-1">
                <input
                  type="text"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder="key e.g. stamp_value"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-mono"
                />
                <input
                  type="text"
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  placeholder="Label EN"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                />
                <input
                  type="text"
                  dir="rtl"
                  value={customLabelUr}
                  onChange={(e) => setCustomLabelUr(e.target.value)}
                  placeholder="اردو لیبل"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white font-nastaleeq"
                />
                <select
                  value={customType}
                  onChange={(e) => setCustomType(e.target.value as FormField['field_type'])}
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
                  onClick={handleAddCustomField}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                >
                  + {isUrdu ? 'شامل کریں' : 'Add'}
                </button>
              </div>
            )}
          </div>

          {/* STEP 4: BODY TEXT */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-white text-sm">
                {isUrdu ? '04. ڈرافٹ کا باڈی ٹیکسٹ (Body Text) لکھیں *' : '04. Deed Body Text *'}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <input
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder={isUrdu ? 'AI نکات (اختیاری)...' : 'Optional AI notes...'}
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white text-[11px] w-44 sm:w-56"
                />
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => handleRunAiDraft('generate')}
                  className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>{isUrdu ? 'AI متن' : 'AI Draft'}</span>
                </button>
                <button
                  type="button"
                  disabled={aiLoading || !bodyText.trim()}
                  onClick={() => handleRunAiDraft('translate')}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 border border-slate-700 font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span>{draftLang === 'ur' ? '→ UR' : '→ EN'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSidePanelMode((prev) => (prev === 'placeholders' ? 'none' : 'placeholders'))
                  }
                  className={`px-2.5 py-1 rounded-lg border font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                    sidePanelMode === 'placeholders'
                      ? 'bg-amber-400 text-slate-950 border-amber-400'
                      : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border-amber-400/40'
                  }`}
                >
                  <Braces className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پلیس ہولڈرز' : 'Placeholders'}</span>
                  {detectedPlaceholders.length > 0 && (
                    <span className="font-mono text-[10px] tabular-nums opacity-85">
                      ({detectedPlaceholders.length})
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  disabled={auditLoading}
                  onClick={handleRunLegalAudit}
                  className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-50 text-sky-300 border border-sky-400/40 font-bold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  {auditLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Scale className="w-3.5 h-3.5" />}
                  <span>{isUrdu ? 'اے آئی قانونی آڈٹ' : 'AI Legal Audit'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode((p) => !p)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{previewMode ? (isUrdu ? 'ایڈٹ' : 'Edit') : isUrdu ? 'پیش نظارہ' : 'Preview'}</span>
                </button>
              </div>
            </div>

            {previewMode ? (
              <div
                dir={draftLang === 'ur' ? 'rtl' : 'ltr'}
                className={`p-4 rounded-xl bg-white text-slate-900 whitespace-pre-wrap leading-loose border border-slate-300 min-h-[220px] ${
                  draftLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                }`}
              >
                {bodyText.trim() ? (
                  highlightedPreviewSegments.map((seg, idx) =>
                    seg.kind === 'filled' ? (
                      <span
                        key={idx}
                        className="bg-emerald-100 text-emerald-950 px-1 rounded font-semibold"
                        title={seg.token}
                      >
                        {seg.text}
                      </span>
                    ) : seg.kind === 'unfilled' ? (
                      <span
                        key={idx}
                        dir="ltr"
                        className="inline-block font-mono text-[10.5px] px-1 rounded bg-amber-100 text-amber-900 border border-amber-300 mx-0.5"
                      >
                        {seg.text}
                      </span>
                    ) : (
                      <React.Fragment key={idx}>{seg.text}</React.Fragment>
                    )
                  )
                ) : isUrdu ? (
                  'ابھی باڈی ٹیکسٹ خالی ہے۔'
                ) : (
                  'No body text entered yet.'
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <textarea
                  ref={bodyRef}
                  rows={10}
                  dir={draftLang === 'ur' ? 'rtl' : 'ltr'}
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  placeholder={
                    draftLang === 'ur'
                      ? 'یہاں دستاویز کا اصل قانونی متن لکھیں۔ اوپر چیک باکسز سے منتخب کردہ فارمز کا خاکہ ڈالیں یا {{first_party_name}} وغیرہ پر کلک کریں...'
                      : 'Write your legal body text here. Click "Insert Selected Form Skeleton into Body" or click individual {{placeholder}} chips above...'
                  }
                  className={`w-full p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white leading-relaxed focus:outline-none focus:border-amber-400 ${
                    draftLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                  }`}
                />

                {(sidePanelMode === 'placeholders' || Object.values(placeholderValues).some((v) => v.trim())) &&
                  bodyText.trim().length > 0 && (
                    <div className="rounded-xl border border-emerald-700/50 bg-slate-900/90 overflow-hidden">
                      <div className="px-3 py-2 bg-emerald-950/60 border-b border-emerald-800/60 flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-bold text-emerald-300 inline-flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          <span>
                            {isUrdu
                              ? 'لائیو دستاویز کا متن (پلیس ہولڈرز کے ساتھ فوری اپڈیٹ)'
                              : 'Live Document Body (Real-Time Placeholder Output)'}
                          </span>
                        </span>
                        <span className="text-[10px] font-mono text-emerald-200/80">
                          {liveRenderedBody.length} chars
                        </span>
                      </div>
                      <div
                        dir={draftLang === 'ur' ? 'rtl' : 'ltr'}
                        className={`p-3.5 bg-white text-slate-900 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto ${
                          draftLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                        }`}
                      >
                        {highlightedPreviewSegments.map((seg, idx) =>
                          seg.kind === 'filled' ? (
                            <span
                              key={idx}
                              className="bg-emerald-100 text-emerald-950 px-1 rounded font-semibold"
                              title={seg.token}
                            >
                              {seg.text}
                            </span>
                          ) : seg.kind === 'unfilled' ? (
                            <span
                              key={idx}
                              dir="ltr"
                              className="inline-block font-mono text-[10.5px] px-1 rounded bg-amber-100 text-amber-900 border border-amber-300 mx-0.5"
                            >
                              {seg.text}
                            </span>
                          ) : (
                            <React.Fragment key={idx}>{seg.text}</React.Fragment>
                          )
                        )}
                      </div>
                    </div>
                  )}
              </div>
            )}
          </div>
          </div>

          {sidePanelMode === 'placeholders' && (
            <div className="lg:col-span-5 lg:sticky lg:top-0 min-w-0">
              <PlaceholdersSidePanel
                lang={lang}
                theme="dark"
                templateText={bodyText}
                fields={expandedFields}
                values={placeholderValues}
                onChangeValue={handlePlaceholderValueChange}
                onAutoFillDates={handleAutoFillPlaceholderDates}
                onClearAll={() => setPlaceholderValues({})}
                onCommitToBody={handleCommitPlaceholdersToBody}
                documentLanguage={draftLang}
                onClose={() => setSidePanelMode('none')}
              />
            </div>
          )}

          {sidePanelMode === 'audit' && (
            <div className="lg:col-span-5 lg:sticky lg:top-0 min-w-0">
              <LegalRiskAuditPanel
                lang={lang}
                report={auditReport}
                isLoading={auditLoading}
                error={auditError}
                isStale={Boolean(auditReport && auditedBodySnapshot !== bodyText)}
                canInsertClauses={true}
                onRunAudit={handleRunLegalAudit}
                onInsertSuggestedClause={handleInsertAuditClause}
                onApplyCorrection={handleApplyAuditCorrection}
                onClose={() => setSidePanelMode('none')}
                className="dark border-sky-500/40"
              />
            </div>
          )}
        </div>

        {/* Footer Save Controls */}
        <div className="px-6 py-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-slate-900">
          <div className="text-[11px] text-slate-400 tabular-nums">
            {isUrdu
              ? `کل ${expandedFields.length} فارم فیلڈز اس ڈرافٹ کے ساتھ محفوظ ہوں گی`
              : `${expandedFields.length} form field(s) will be saved with this draft`}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold whitespace-nowrap"
            >
              {isUrdu ? 'بند کریں' : 'Close'}
            </button>
            <button
              type="button"
              onClick={() => handleSaveAll(false)}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'بطور ڈرافٹ محفوظ کریں' : 'Save as Draft'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSaveAll(true)}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'محفوظ و لائیو شائع کریں' : 'Save & Publish Live'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
