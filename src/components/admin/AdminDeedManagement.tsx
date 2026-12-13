import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  User,
  Category,
  Subcategory,
  PreBuiltFormDefinition,
  TemplateFormInstance,
  FormField,
  LegalFormTemplate,
  LegalTemplateVersion,
  ClauseCloudSyncState,
  TemplateRequest,
  TemplateRequestStatus,
  TemplatePersonFormConfig,
} from '../../types';
import { StorageService, getCategoryAuthorities } from '../../services/storage';
import { PersonFormConfigCard } from './PersonFormConfigCard';
import { createDefaultPersonFormConfig } from '../../services/personFormHelpers';
import { FirebaseSync } from '../../services/firebaseSync';
import { auth, signInWithGooglePopup } from '../../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { ClauseLibrary } from '../vendor/ClauseLibrary';
import { CategoryManagement } from './CategoryManagement';
import {
  AVAILABLE_ICONS,
  CATEGORY_ACCENTS,
  CategoryAccent,
  getCategoryAccentClasses,
  renderCategoryIcon,
  getCategoryImageUrl,
} from '../../utils/categoryIcons';
import { AdminDocumentHistory } from './AdminDocumentHistory';
import { ManualCatalogStudio } from './ManualCatalogStudio';
import { AdminFileCategoryMover } from './AdminFileCategoryMover';
import { PropertyAgreementManager } from './PropertyAgreementManager';
import { VehicleAgreementManager } from './VehicleAgreementManager';
import { BankBusinessAgreementManager } from './BankBusinessAgreementManager';
import { REVENUE_HUB_FILES } from '../../data/revenueHubCatalog';
import {
  FormSectionCheckboxes,
  buildInstancesFromSectionState,
  generateBodySkeletonFromSelections,
  parseSectionStateFromInstances,
} from './FormSectionCheckboxes';
import { SubcategoryDraftingForm } from './SubcategoryDraftingForm';
import { runAiCategoryAssist, runAiDraftTranslate } from '../../services/aiAssistant';
import {
  Layers,
  Blocks,
  FileText,
  Archive,
  Plus,
  Edit,
  Trash2,
  History,
  Lock,
  XCircle,
  ArrowUp,
  ArrowDown,
  ArrowRightLeft,
  Send,
  ShieldCheck,
  Rocket,
  RotateCcw,
  Search,
  AlertTriangle,
  Copy,
  Eye,
  Sparkles,
  Languages,
  CheckCircle2,
  Loader2,
  ChevronUp,
  ChevronDown,
  Share2,
  Link2,
  Sliders,
  Cloud,
  CloudOff,
  UploadCloud,
  BookOpen,
  FilePlus2,
  Download,
  Upload,
  Check,
  MessageCircle,
  FolderOpen,
  Building2,
  Car,
  Banknote,
} from 'lucide-react';

interface AdminDeedManagementProps {
  currentUser: User;
  lang: 'ur' | 'en';
  canWrite: boolean;
  initialSubTab?: 'move_files' | 'property_agreements' | 'vehicle_agreements' | 'bank_business_agreements' | 'manual_studio' | 'categories' | 'prebuilt_forms' | 'templates' | 'clauses' | 'documents' | 'template_requests';
  onSubTabChange?: (nextTab: 'move_files' | 'property_agreements' | 'vehicle_agreements' | 'bank_business_agreements' | 'manual_studio' | 'categories' | 'prebuilt_forms' | 'templates' | 'clauses' | 'documents' | 'template_requests') => void;
  initialTemplateFilter?: 'all' | 'published' | 'drafts';
  externalTemplateFocus?: {
    search?: string;
    editTemplateId?: string;
    nonce: number;
  } | null;
  onRefreshAll: () => void;
}

const WIZARD_STEPS = [
  { step: 1, labelEn: 'Category', labelUr: 'زمرہ' },
  { step: 2, labelEn: 'Sub-Category', labelUr: 'ذیلی زمرہ' },
  { step: 3, labelEn: 'Pre-Built Forms', labelUr: 'تیار فارمز' },
  { step: 4, labelEn: 'Compose Body', labelUr: 'مسودہ متن' },
  { step: 5, labelEn: 'Lang & Titles', labelUr: 'زبان و عنوان' },
  { step: 6, labelEn: 'Live Preview', labelUr: 'پیش نظارہ' },
  { step: 7, labelEn: 'Save Draft', labelUr: 'محفوظ ڈرافٹ' },
  { step: 8, labelEn: 'Submit Review', labelUr: 'جائزہ ارسال' },
  { step: 9, labelEn: 'Approve', labelUr: 'منظوری' },
  { step: 10, labelEn: 'Publish Live', labelUr: 'شائع کریں' },
  { step: 11, labelEn: 'Versions', labelUr: 'ورژن ہسٹری' },
];

export const AdminDeedManagement: React.FC<AdminDeedManagementProps> = ({
  currentUser,
  lang,
  canWrite,
  initialSubTab = 'move_files',
  onSubTabChange,
  initialTemplateFilter = 'all',
  externalTemplateFocus,
  onRefreshAll,
}) => {
  const isUrdu = lang === 'ur';
  const catAuthorities = getCategoryAuthorities(currentUser);
  const allowCatCreate = canWrite && catAuthorities.can_create;
  const allowCatShare = canWrite && catAuthorities.can_share;
  const [subTab, setSubTabInternal] = useState<'move_files' | 'property_agreements' | 'vehicle_agreements' | 'bank_business_agreements' | 'manual_studio' | 'categories' | 'prebuilt_forms' | 'templates' | 'clauses' | 'documents' | 'template_requests'>(
    initialSubTab
  );
  const setSubTab = (
    next: 'move_files' | 'property_agreements' | 'vehicle_agreements' | 'bank_business_agreements' | 'manual_studio' | 'categories' | 'prebuilt_forms' | 'templates' | 'clauses' | 'documents' | 'template_requests'
  ) => {
    setSubTabInternal(next);
    if (onSubTabChange && next !== subTab) {
      onSubTabChange(next);
    }
  };
  const [templateRequests, setTemplateRequests] = useState<TemplateRequest[]>(() =>
    StorageService.getTemplateRequests()
  );
  const [reqFilterStatus, setReqFilterStatus] = useState<'all' | TemplateRequestStatus>('all');
  const [reqAdminNotes, setReqAdminNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    setSubTabInternal(initialSubTab);
  }, [initialSubTab]);

  // Clause Library Cloud Sync state
  const [clauseSyncState, setClauseSyncState] = useState<ClauseCloudSyncState>(() =>
    StorageService.getClauseCloudSyncState()
  );
  const [localClauseCount, setLocalClauseCount] = useState<number>(() => StorageService.getClauses().length);
  const [fbAuthStatus, setFbAuthStatus] = useState(() => FirebaseSync.getFirebaseAuthStatus());
  const [isForcePushingClauses, setIsForcePushingClauses] = useState(false);
  const [isConnectingCloudAuth, setIsConnectingCloudAuth] = useState(false);
  const [clauseSyncNotice, setClauseSyncNotice] = useState<{
    ok: boolean;
    text: string;
    needsAuth?: boolean;
  } | null>(null);

  useEffect(() => {
    const syncClauseStats = () => {
      setClauseSyncState(StorageService.getClauseCloudSyncState());
      setLocalClauseCount(StorageService.getClauses().length);
    };
    const unsubAuth = onAuthStateChanged(auth, () => {
      setFbAuthStatus(FirebaseSync.getFirebaseAuthStatus());
    });
    window.addEventListener('mae:clauses-updated', syncClauseStats);
    return () => {
      unsubAuth();
      window.removeEventListener('mae:clauses-updated', syncClauseStats);
    };
  }, []);

  const handleToggleClauseCloudSync = () => {
    if (!canWrite) return;
    const nextEnabled = !clauseSyncState.enabled;
    const res = StorageService.setClauseCloudSyncEnabled(nextEnabled, currentUser);
    if (!res.success) {
      setClauseSyncNotice({ ok: false, text: res.error || 'Permission denied.' });
      return;
    }
    setClauseSyncState(res.state);
    setClauseSyncNotice({
      ok: true,
      text: nextEnabled
        ? isUrdu
          ? 'کلاؤڈ سنک فعال کر دیا گیا ہے۔ اب آپ مقامی شقیں تمام وینڈر ڈیوائسز پر فورس پش کر سکتے ہیں۔'
          : 'Cloud Sync enabled. Local clause changes can now be force-pushed to all vendor devices.'
        : isUrdu
        ? 'کلاؤڈ سنک بند کر دیا گیا ہے (مقامی موڈ)۔ تبدیلیاں فی الحال صرف آپ کی ڈیوائس پر محفوظ رہیں گی۔'
        : 'Cloud Sync paused (Local-Only mode). Clause edits remain local until re-enabled.',
    });
  };

  const handleConnectCloudAuth = async () => {
    setIsConnectingCloudAuth(true);
    try {
      const fbUser = await signInWithGooglePopup();
      await FirebaseSync.ensureUserProfile(fbUser, currentUser);
      const status = FirebaseSync.getFirebaseAuthStatus();
      setFbAuthStatus(status);
      if (status.connected && status.emailVerified) {
        setClauseSyncNotice({
          ok: true,
          text: isUrdu
            ? `فائر بیس کلاؤڈ سیشن (${status.email}) منسلک ہو گیا۔ اب فورس پش کریں۔`
            : `Cloud Admin session connected (${status.email}). Ready to force-push.`,
        });
      }
    } catch (err: any) {
      setClauseSyncNotice({
        ok: false,
        text: err?.message || (isUrdu ? 'کلاؤڈ اکاؤنٹ منسلک نہ ہو سکا۔' : 'Could not connect Google Cloud session.'),
      });
    } finally {
      setIsConnectingCloudAuth(false);
    }
  };

  const handleForcePushClauses = async () => {
    if (!canWrite || isForcePushingClauses) return;
    if (!clauseSyncState.enabled) {
      setClauseSyncNotice({
        ok: false,
        text: isUrdu
          ? 'فورس پش کرنے کے لیے پہلے اوپر دیا گیا کلاؤڈ سنک ٹوگل آن (ON) کریں۔'
          : 'Enable the Cloud Sync toggle first before force-pushing to vendor devices.',
      });
      return;
    }
    setIsForcePushingClauses(true);
    setClauseSyncNotice(null);
    try {
      const res = await StorageService.forcePushClausesToCloud(currentUser);
      setClauseSyncState(StorageService.getClauseCloudSyncState());
      setLocalClauseCount(StorageService.getClauses().length);
      if (res.success) {
        setClauseSyncNotice({
          ok: true,
          text: isUrdu
            ? `${res.syncedCount} قانونی شقیں (Rev #${res.revision}) تمام وینڈر ڈیوائسز پر کامیابی سے فورس پش کر دی گئیں۔`
            : `Force-pushed ${res.syncedCount} legal clauses (Rev #${res.revision}) to all vendor devices.`,
        });
        onRefreshAll();
      } else {
        setClauseSyncNotice({
          ok: false,
          needsAuth: res.requiresFirebaseAuth,
          text: res.requiresFirebaseAuth
            ? isUrdu
              ? 'کلاؤڈ فورس پش کے لیے تصدیق شدہ Google ایڈمن سیشن درکار ہے۔ دائیں جانب "Connect Cloud Auth" پر کلک کریں۔'
              : 'Verified Google Admin Firebase session is required to force-push to vendor devices. Click Connect Cloud Auth.'
            : res.error || (isUrdu ? 'فورس پش ناکام رہا۔' : 'Cloud force-push failed.'),
        });
      }
    } finally {
      setIsForcePushingClauses(false);
    }
  };

  const handleResetClausesDefault = () => {
    if (!canWrite) return;
    const resetList = StorageService.resetClausesToDefault(currentUser.full_name);
    setLocalClauseCount(resetList.length);
    setClauseSyncNotice({
      ok: true,
      text: isUrdu
        ? `قانونی شقوں کی مقامی لائبریری اصل ڈیفالٹ (${resetList.length} شقیں) پر بحال کر دی گئی۔`
        : `Reset local clause library to ${resetList.length} default clauses.`,
    });
  };

  // Categories / Subcategories sub-state
  const [catViewMode, setCatViewMode] = useState<'categories' | 'subcategories'>('categories');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [activeDraftingSubId, setActiveDraftingSubId] = useState<string>('');
  const [catError, setCatError] = useState<string | null>(null);
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subcategory | null>(null);
  const [subParentId, setSubParentId] = useState('');
  const [subName, setSubName] = useState('');
  const [subNameUr, setSubNameUr] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [subDescUr, setSubDescUr] = useState('');
  const [subIcon, setSubIcon] = useState('FileText');
  const [subOrder, setSubOrder] = useState(1);
  const [subActive, setSubActive] = useState(true);

  // Subcategory Share Modal
  const [shareSubTarget, setShareSubTarget] = useState<Subcategory | null>(null);
  const [subShareGuests, setSubShareGuests] = useState(true);
  const [subShareNormal, setSubShareNormal] = useState(true);
  const [subShareVendors, setSubShareVendors] = useState(true);
  const [subShareVendorIds, setSubShareVendorIds] = useState<string[]>([]);

  // Pre-Built Forms state
  const [pbfModalOpen, setPbfModalOpen] = useState(false);
  const [editingPbf, setEditingPbf] = useState<PreBuiltFormDefinition | null>(null);
  const [pbfCode, setPbfCode] = useState('');
  const [pbfTitle, setPbfTitle] = useState('');
  const [pbfTitleUr, setPbfTitleUr] = useState('');
  const [pbfDesc, setPbfDesc] = useState('');
  const [pbfRepeatable, setPbfRepeatable] = useState(true);
  const [pbfActive, setPbfActive] = useState(true);
  const [pbfFields, setPbfFields] = useState<FormField[]>([]);
  const [testFormId, setTestFormId] = useState('pbf-seller');
  const [testRepeatCount, setTestRepeatCount] = useState(3);

  // Template Catalog filters
  const [tplFilter, setTplFilter] = useState<'all' | 'published' | 'drafts' | 'archived'>(initialTemplateFilter);
  const [tplCatFilter, setTplCatFilter] = useState('all');
  const [tplSearch, setTplSearch] = useState('');

  // Permissions Modal
  const [permTemplate, setPermTemplate] = useState<LegalFormTemplate | null>(null);
  const [permCatId, setPermCatId] = useState('');
  const [permSubId, setPermSubId] = useState('');
  const [permPkgIds, setPermPkgIds] = useState<string[]>([]);
  const [permVendorIds, setPermVendorIds] = useState<string[]>([]);
  const [permPdf, setPermPdf] = useState(true);
  const [permPrint, setPermPrint] = useState(true);
  const [permSaved, setPermSaved] = useState(true);

  // Template Share & Audience Visibility Modal
  const [shareTplTarget, setShareTplTarget] = useState<{
    templateId: string;
    title: string;
    titleUr: string;
    isUnpublished?: boolean;
  } | null>(null);
  const [tplShareGuests, setTplShareGuests] = useState(true);
  const [tplShareNormal, setTplShareNormal] = useState(true);
  const [tplShareVendors, setTplShareVendors] = useState(true);
  const [tplShareVendorIds, setTplShareVendorIds] = useState<string[]>([]);
  const [tplSharePkgIds, setTplSharePkgIds] = useState<string[]>([]);
  const [tplSharePdf, setTplSharePdf] = useState(true);
  const [tplSharePrint, setTplSharePrint] = useState(true);
  const [tplShareSaved, setTplShareSaved] = useState(true);
  const [tplShareFeePkr, setTplShareFeePkr] = useState<string>('');
  const [tplSharePublishNow, setTplSharePublishNow] = useState(true);
  const [tplShareEnsureParent, setTplShareEnsureParent] = useState(true);
  const [tplShareSyncPackages, setTplShareSyncPackages] = useState(true);
  const [copiedTplShareLink, setCopiedTplShareLink] = useState(false);

  // Templates Cloud Sync state
  const [isSyncingTemplatesCloud, setIsSyncingTemplatesCloud] = useState(false);
  const [tplCloudNotice, setTplCloudNotice] = useState<{
    ok: boolean;
    text: string;
    needsAuth?: boolean;
  } | null>(null);
  const importBundleInputRef = useRef<HTMLInputElement | null>(null);

  // Quick Create & Share Studio Modal State
  const [quickStudioOpen, setQuickStudioOpen] = useState(false);
  const [qsCatId, setQsCatId] = useState('');
  const [qsSubId, setQsSubId] = useState('');
  const [qsLang, setQsLang] = useState<'ur' | 'en'>('ur');
  const [qsTitle, setQsTitle] = useState('');
  const [qsTitleUr, setQsTitleUr] = useState('');
  const [qsDesc, setQsDesc] = useState('');
  const [qsDescUr, setQsDescUr] = useState('');
  const [qsBody, setQsBody] = useState('');
  const [qsInstances, setQsInstances] = useState<TemplateFormInstance[]>([]);
  const [qsExtraFields, setQsExtraFields] = useState<FormField[]>([]);
  const [qsPersonConfig, setQsPersonConfig] = useState<TemplatePersonFormConfig>(() =>
    createDefaultPersonFormConfig('person', false)
  );
  const [qsShareNormal, setQsShareNormal] = useState(true);
  const [qsShareVendors, setQsShareVendors] = useState(true);
  const [qsPkgIds, setQsPkgIds] = useState<string[]>([]);
  const [qsVendorIds, setQsVendorIds] = useState<string[]>([]);
  const [qsAllowPdf, setQsAllowPdf] = useState(true);
  const [qsAllowPrint, setQsAllowPrint] = useState(true);
  const [qsAllowSave, setQsAllowSave] = useState(true);
  const [qsFeePkr, setQsFeePkr] = useState('');
  const [qsEnsureParent, setQsEnsureParent] = useState(true);
  const [qsPreviewMode, setQsPreviewMode] = useState(false);
  const [qsAiPrompt, setQsAiPrompt] = useState('');
  const [qsAiLoading, setQsAiLoading] = useState(false);
  const [qsCustomKey, setQsCustomKey] = useState('');
  const [qsCustomLabel, setQsCustomLabel] = useState('');
  const [qsCustomLabelUr, setQsCustomLabelUr] = useState('');
  const [qsCustomType, setQsCustomType] = useState<FormField['field_type']>('short_text');
  const [qsInlineCatOpen, setQsInlineCatOpen] = useState(false);
  const [qsInlineCatName, setQsInlineCatName] = useState('');
  const [qsInlineCatNameUr, setQsInlineCatNameUr] = useState('');
  const [qsInlineSubOpen, setQsInlineSubOpen] = useState(false);
  const [qsInlineSubName, setQsInlineSubName] = useState('');
  const [qsInlineSubNameUr, setQsInlineSubNameUr] = useState('');
  const [qsNotice, setQsNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [qsCreatedShareTpl, setQsCreatedShareTpl] = useState<{
    id: string;
    title: string;
    titleUr: string;
    isPublished: boolean;
  } | null>(null);
  const [qsCopiedLink, setQsCopiedLink] = useState(false);
  const qsBodyRef = useRef<HTMLTextAreaElement | null>(null);

  // Quick Read-Only Preview & Catalog Feedback
  const [quickPreviewRef, setQuickPreviewRef] = useState<LegalTemplateVersion | LegalFormTemplate | null>(null);
  const [catalogNotice, setCatalogNotice] = useState<{ ok: boolean; text: string } | null>(null);

  // Built-In Legal Templates Pack Importer State
  const [packModalOpen, setPackModalOpen] = useState(false);
  const [packSelectedTplIds, setPackSelectedTplIds] = useState<string[]>([]);
  const [packPublishNow, setPackPublishNow] = useState(true);
  const [packImporting, setPackImporting] = useState(false);
  const [packExpandedCats, setPackExpandedCats] = useState<Record<string, boolean>>({});

  // Version History Modal
  const [versionModalTplId, setVersionModalTplId] = useState<string | null>(null);

  // 11-Step Builder Wizard State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [wizVersionId, setWizVersionId] = useState<string | undefined>(undefined);
  const [wizTemplateId, setWizTemplateId] = useState<string | undefined>(undefined);
  const [wizStatus, setWizStatus] = useState<LegalTemplateVersion['workflow_status']>('draft');
  const [wizCatId, setWizCatId] = useState('');
  const [wizSubId, setWizSubId] = useState('');
  const [wizInstances, setWizInstances] = useState<TemplateFormInstance[]>([]);
  const [wizExtraFields, setWizExtraFields] = useState<FormField[]>([]);
  const [wizPersonConfig, setWizPersonConfig] = useState<TemplatePersonFormConfig>(() =>
    createDefaultPersonFormConfig('person', false)
  );
  const [wizBody, setWizBody] = useState('');
  const [wizLang, setWizLang] = useState<'ur' | 'en'>('ur');
  const [wizTitle, setWizTitle] = useState('');
  const [wizTitleUr, setWizTitleUr] = useState('');
  const [wizDesc, setWizDesc] = useState('');
  const [wizDescUr, setWizDescUr] = useState('');
  const [wizChangeSummary, setWizChangeSummary] = useState('');
  const [wizReviewNotes, setWizReviewNotes] = useState('');
  const [wizShareNormal, setWizShareNormal] = useState(true);
  const [wizShareVendors, setWizShareVendors] = useState(true);
  const [wizAllowPdf, setWizAllowPdf] = useState(true);
  const [wizAllowPrint, setWizAllowPrint] = useState(true);
  const [wizAllowSave, setWizAllowSave] = useState(true);
  const [wizNormalFeePkr, setWizNormalFeePkr] = useState('');
  const [wizNotice, setWizNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Step 1 & Step 2 Inline Category / Subcategory Maker state inside Wizard
  const [quickCatOpen, setQuickCatOpen] = useState(false);
  const [quickCatConcept, setQuickCatConcept] = useState('');
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatNameUr, setQuickCatNameUr] = useState('');
  const [quickCatIcon, setQuickCatIcon] = useState('Handshake');
  const [quickCatAccent, setQuickCatAccent] = useState<CategoryAccent>('amber');
  const [quickCatAiLoading, setQuickCatAiLoading] = useState(false);

  const [quickSubOpen, setQuickSubOpen] = useState(false);
  const [quickSubName, setQuickSubName] = useState('');
  const [quickSubNameUr, setQuickSubNameUr] = useState('');
  const [quickSubDesc, setQuickSubDesc] = useState('');

  // Step 3 Custom Field Builder state
  const [newFldKey, setNewFldKey] = useState('');
  const [newFldLabel, setNewFldLabel] = useState('');
  const [newFldLabelUr, setNewFldLabelUr] = useState('');
  const [newFldType, setNewFldType] = useState<FormField['field_type']>('short_text');
  const [newFldRequired, setNewFldRequired] = useState(true);
  const [newFldOptions, setNewFldOptions] = useState('');

  // Step 4 AI Draft / Translate Helper state
  const [wizAiPrompt, setWizAiPrompt] = useState('');
  const [wizAiLoading, setWizAiLoading] = useState(false);

  // Live data snapshots
  const categories = StorageService.getCategories();
  const subcategories = StorageService.getSubcategories();
  const preBuiltForms = StorageService.getPreBuiltForms();
  const packages = StorageService.getPackages();
  const vendors = StorageService.getUsers().filter((u) => u.role === 'vendor');
  const catalog = StorageService.getAdminTemplateCatalog();
  const publishedTemplates = StorageService.getLegalTemplates();
  const builtInPackPreview = StorageService.getBuiltInTemplatePackPreview();

  const openBuiltInPackModal = () => {
    const preview = StorageService.getBuiltInTemplatePackPreview();
    const pendingIds: string[] = [];
    const expanded: Record<string, boolean> = {};
    preview.categories.forEach((cat) => {
      expanded[cat.id] = true;
      cat.templates.forEach((tpl) => {
        if (!tpl.alreadyImported) {
          pendingIds.push(tpl.id);
        }
      });
    });
    setPackSelectedTplIds(pendingIds);
    setPackExpandedCats(expanded);
    setPackPublishNow(true);
    setPackModalOpen(true);
  };

  const handleImportBuiltInPack = (importAllPendingImmediately = false) => {
    if (!canWrite || packImporting) return;
    setPackImporting(true);
    try {
      const targetIds = importAllPendingImmediately
        ? builtInPackPreview.categories
            .flatMap((c) => c.templates)
            .filter((t) => !t.alreadyImported)
            .map((t) => t.id)
        : packSelectedTplIds;

      const res = StorageService.importBuiltInTemplatePack(
        {
          templateIds: targetIds.length > 0 ? targetIds : undefined,
          publishImmediately: importAllPendingImmediately ? true : packPublishNow,
        },
        currentUser
      );

      if (res.success) {
        const modeLabel = (importAllPendingImmediately ? true : packPublishNow)
          ? isUrdu
            ? 'لائیو شائع'
            : 'published live'
          : isUrdu
          ? 'بطور ڈرافٹ محفوظ'
          : 'imported as drafts';
        setCatalogNotice({
          ok: true,
          text: isUrdu
            ? `بلٹ اِن پیک امپورٹ مکمل: ${res.importedCategories} زمرے، ${res.importedSubcategories} ذیلی زمرے، اور ${res.importedTemplates} ٹیمپلیٹس (${modeLabel}) شامل کر دیے گئے۔${
                res.skippedExisting > 0 ? ` (${res.skippedExisting} پہلے سے موجود نظر انداز)` : ''
              }`
            : `Built-In Pack imported: +${res.importedCategories} categories, +${res.importedSubcategories} sub-categories, +${res.importedTemplates} templates (${modeLabel}).${
                res.skippedExisting > 0 ? ` (${res.skippedExisting} already existing skipped)` : ''
              }`,
        });
        setPackModalOpen(false);
        onRefreshAll();
      } else {
        setCatalogNotice({
          ok: false,
          text: res.error || (isUrdu ? 'ٹیمپلیٹ پیک امپورٹ ناکام رہا۔' : 'Could not import built-in templates pack.'),
        });
      }
    } finally {
      setPackImporting(false);
    }
  };

  const expandedWizardFields = useMemo(
    () => StorageService.expandFormInstancesForTemplate(wizInstances, wizExtraFields),
    [wizInstances, wizExtraFields]
  );

  // Placeholder health audit for Step 4
  const placeholderHealth = useMemo(() => {
    const foundSet = new Set<string>();
    const regex = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(wizBody)) !== null) {
      if (m[1]) foundSet.add(m[1]);
    }
    const mappedKeys = new Set(expandedWizardFields.map((f) => f.placeholder_key));
    if (wizPersonConfig.enabled) {
      mappedKeys.add('persons_details');
      mappedKeys.add('persons_list');
      mappedKeys.add('persons_block');
      mappedKeys.add('persons_count');
    }
    const missingInFields = Array.from(foundSet).filter((k) => !mappedKeys.has(k));
    const unusedFields = expandedWizardFields.filter((f) => !foundSet.has(f.placeholder_key));
    const matchedCount = Array.from(foundSet).filter((k) => mappedKeys.has(k)).length;
    return {
      totalInBody: foundSet.size,
      matchedCount,
      missingInFields,
      unusedFields,
    };
  }, [wizBody, expandedWizardFields, wizPersonConfig.enabled]);

  const testExpandedPreview = useMemo(() => {
    const f = preBuiltForms.find((x) => x.id === testFormId);
    if (!f) return [];
    return StorageService.expandFormInstancesForTemplate([
      {
        id: 'preview-1',
        form_id: f.id,
        repeat_count: testRepeatCount,
        sort_order: 1,
        custom_label: f.title,
        custom_label_ur: f.title_ur,
      },
    ]);
  }, [testFormId, testRepeatCount, preBuiltForms]);

  const filteredCatalog = catalog.filter((item) => {
    const ref = item.latestVersion || item.publishedTemplate;
    if (!ref) return false;
    const hasDraftOpen =
      item.latestVersion && ['draft', 'in_review', 'approved'].includes(item.latestVersion.workflow_status);
    const isPublished = Boolean(item.publishedTemplate && item.publishedTemplate.is_active);
    const isArchived = item.publishedTemplate?.workflow_status === 'archived' || item.publishedTemplate?.is_active === false;

    if (tplFilter === 'published' && !isPublished) return false;
    if (tplFilter === 'drafts' && !hasDraftOpen) return false;
    if (tplFilter === 'archived' && !isArchived) return false;
    if (tplCatFilter !== 'all' && ref.category_id !== tplCatFilter) return false;

    if (tplSearch.trim()) {
      const q = tplSearch.trim().toLowerCase();
      const cat = categories.find((c) => c.id === ref.category_id);
      const sub = subcategories.find((s) => s.id === ref.subcategory_id);
      const haystack = [
        ref.title,
        ref.title_ur,
        ref.description || '',
        item.template_id,
        cat?.name || '',
        cat?.name_ur || '',
        sub?.name || '',
        sub?.name_ur || '',
        ...(ref.fields || []).map((f) => `${f.label || ''} ${f.label_ur || ''}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });

  // =========================================================================
  // SUBCATEGORY HANDLERS
  // =========================================================================
  const openCreateSubModal = () => {
    setEditingSub(null);
    setSubParentId(catFilter !== 'all' ? catFilter : categories[0]?.id || '');
    setSubName('');
    setSubNameUr('');
    setSubDesc('');
    setSubDescUr('');
    setSubIcon('FileText');
    setSubOrder(subcategories.length + 1);
    setSubActive(true);
    setSubModalOpen(true);
  };

  const openEditSubModal = (s: Subcategory) => {
    setEditingSub(s);
    setSubParentId(s.category_id);
    setSubName(s.name);
    setSubNameUr(s.name_ur);
    setSubDesc(s.description);
    setSubDescUr(s.description_ur);
    setSubIcon(s.icon || 'FileText');
    setSubOrder(s.sort_order || 1);
    setSubActive(s.is_active);
    setSubModalOpen(true);
  };

  const handleSaveSub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    StorageService.saveSubcategory(
      {
        id: editingSub ? editingSub.id : `sub-${Date.now()}`,
        category_id: subParentId,
        name: subName.trim(),
        name_ur: subNameUr.trim() || subName.trim(),
        description: subDesc.trim(),
        description_ur: subDescUr.trim() || subDesc.trim(),
        icon: subIcon,
        sort_order: Number(subOrder) || 1,
        is_active: subActive,
      },
      currentUser.full_name
    );
    setSubModalOpen(false);
    onRefreshAll();
  };

  const handleDeleteSub = (sub: Subcategory) => {
    if (!canWrite) return;
    setCatError(null);
    const res = StorageService.deleteSubcategory(sub.id, currentUser.full_name);
    if (!res.success) {
      setCatError(res.error || 'Safe delete blocked: templates or documents exist under this subcategory.');
      return;
    }
    onRefreshAll();
  };

  const openShareSubModal = (sub: Subcategory) => {
    if (!allowCatShare) return;
    setShareSubTarget(sub);
    setSubShareGuests(false);
    setSubShareNormal(sub.shared_with_normal_users !== false);
    setSubShareVendors(sub.shared_with_vendors !== false);
    setSubShareVendorIds(sub.shared_vendor_ids || []);
  };

  const handleSaveSubShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareSubTarget || !allowCatShare) return;
    const res = StorageService.updateSubcategoryShareSettings(
      shareSubTarget.id,
      {
        shared_with_guests: false,
        shared_with_normal_users: subShareNormal,
        shared_with_vendors: subShareVendors,
        shared_vendor_ids: subShareVendorIds,
      },
      currentUser
    );
    if (!res.success) {
      setCatError(res.error || 'Failed to update subcategory share visibility.');
      return;
    }
    setShareSubTarget(null);
    onRefreshAll();
  };

  const openShareTplModal = (
    templateId: string,
    ref: {
      title: string;
      title_ur: string;
      shared_with_guests?: boolean;
      shared_with_normal_users?: boolean;
      shared_with_vendors?: boolean;
      allowed_vendor_ids?: string[];
      allowed_package_ids?: string[];
      allow_pdf_download?: boolean;
      allow_print?: boolean;
      allow_saved_documents?: boolean;
      normal_user_fee_pkr?: number;
    },
    isUnpublished = false
  ) => {
    if (!allowCatShare) return;
    setShareTplTarget({ templateId, title: ref.title, titleUr: ref.title_ur, isUnpublished });
    setTplShareGuests(false);
    setTplShareNormal(ref.shared_with_normal_users !== false);
    setTplShareVendors(ref.shared_with_vendors !== false);
    setTplShareVendorIds(ref.allowed_vendor_ids || []);
    setTplSharePkgIds(ref.allowed_package_ids || []);
    setTplSharePdf(ref.allow_pdf_download ?? true);
    setTplSharePrint(ref.allow_print ?? true);
    setTplShareSaved(ref.allow_saved_documents ?? true);
    setTplShareFeePkr(typeof ref.normal_user_fee_pkr === 'number' ? String(ref.normal_user_fee_pkr) : '');
    setTplSharePublishNow(true);
    setTplShareEnsureParent(true);
    setTplShareSyncPackages(true);
    setCopiedTplShareLink(false);
  };

  const handleSaveTplShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shareTplTarget || !allowCatShare) return;
    const feeParsed = tplShareFeePkr.trim() === '' ? undefined : Math.max(0, Number(tplShareFeePkr) || 0);
    const sharePayload = {
      shared_with_guests: false,
      shared_with_normal_users: tplShareNormal,
      shared_with_vendors: tplShareVendors,
      allowed_vendor_ids: tplShareVendorIds,
      allowed_package_ids: tplSharePkgIds,
      allow_pdf_download: tplSharePdf,
      allow_print: tplSharePrint,
      allow_saved_documents: tplShareSaved,
      normal_user_fee_pkr: feeParsed,
      ensureParentVisibility: tplShareEnsureParent,
      syncToActivePackages: tplShareSyncPackages,
    };

    const res =
      shareTplTarget.isUnpublished && tplSharePublishNow
        ? StorageService.publishLatestTemplateDraftNow(shareTplTarget.templateId, currentUser, sharePayload)
        : StorageService.updateTemplateShareSettings(shareTplTarget.templateId, sharePayload, currentUser);

    if (res.success) {
      setCatalogNotice({
        ok: true,
        text: isUrdu
          ? `"${shareTplTarget.titleUr}" کی شیئرنگ ترتیبات${shareTplTarget.isUnpublished && tplSharePublishNow ? ' اور لائیو اشاعت' : ''} محفوظ ہو گئیں۔`
          : `Saved share settings${shareTplTarget.isUnpublished && tplSharePublishNow ? ' and published live' : ''} for "${shareTplTarget.title}".`,
      });
    } else {
      setCatalogNotice({ ok: false, text: res.error || 'Failed to save template share visibility.' });
    }
    setShareTplTarget(null);
    onRefreshAll();
  };

  const buildTemplateShareUrl = (tplId: string) => {
    if (typeof window === 'undefined') return `?share_template=${tplId}`;
    return `${window.location.origin}/?share_template=${encodeURIComponent(tplId)}`;
  };

  const buildWhatsAppShareUrl = (tplId: string, title: string, titleUr?: string) => {
    const url = buildTemplateShareUrl(tplId);
    const text = isUrdu
      ? `قانونی دستاویز ٹیمپلیٹ: ${titleUr || title}\nبراہِ کرم لاگ اِن کر کے استعمال کریں:\n${url}`
      : `Legal Deed Template: ${title}${titleUr ? ` (${titleUr})` : ''}\nSign in to open & draft:\n${url}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const handleCopyTplShareLink = async (tplId: string) => {
    try {
      await navigator.clipboard.writeText(buildTemplateShareUrl(tplId));
      setCopiedTplShareLink(true);
      setTimeout(() => setCopiedTplShareLink(false), 2500);
    } catch {
      // ignore clipboard errors cleanly
    }
  };

  const handleDownloadTemplateBundle = (tplId: string) => {
    const res = StorageService.exportTemplateShareBundle(tplId);
    if (!res.success || !res.json) {
      setCatalogNotice({ ok: false, text: res.error || 'Could not export template JSON.' });
      return;
    }
    const blob = new Blob([res.json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = res.filename || `template-${tplId}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setCatalogNotice({
      ok: true,
      text: isUrdu
        ? `ٹیمپلیٹ "${res.templateTitle}" کی JSON شیئرنگ فائل ڈاؤن لوڈ ہو گئی۔`
        : `Downloaded shareable JSON bundle for "${res.templateTitle}".`,
    });
  };

  const handleImportTemplateBundleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !canWrite) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = StorageService.importTemplateShareBundle(text, currentUser, {
        publishImmediately: true,
      });
      if (res.success) {
        onRefreshAll();
        setCatalogNotice({
          ok: true,
          text: isUrdu
            ? `${res.importedCount} ٹیمپلیٹ JSON سے امپورٹ اور لائیو شائع ہو گیا۔`
            : `Imported and published ${res.importedCount} template(s) from JSON share file.`,
        });
      } else {
        setCatalogNotice({
          ok: false,
          text: res.error || (isUrdu ? 'JSON ٹیمپلیٹ فائل امپورٹ نہ ہو سکی۔' : 'Could not import JSON template file.'),
        });
      }
    };
    reader.readAsText(file);
  };

  const handleOneClickPublishDraft = (templateId: string, title: string) => {
    if (!canWrite) return;
    const res = StorageService.publishLatestTemplateDraftNow(templateId, currentUser, {
      ensureParentVisibility: true,
    });
    if (res.success) {
      onRefreshAll();
      setCatalogNotice({
        ok: true,
        text: isUrdu
          ? `"${title}" فوری طور پر لائیو شائع کر دیا گیا۔`
          : `"${title}" published live immediately and ready to share.`,
      });
    } else {
      setCatalogNotice({ ok: false, text: res.error || 'Could not publish template draft.' });
    }
  };

  const handleSyncTemplateCatalogToCloud = async () => {
    if (!canWrite || isSyncingTemplatesCloud) return;
    setIsSyncingTemplatesCloud(true);
    setTplCloudNotice(null);
    try {
      const res = await FirebaseSync.syncTemplateCatalogToCloud({
        categories: StorageService.getCategories(),
        subcategories: StorageService.getSubcategories(),
        templates: StorageService.getLegalTemplates(),
        updatedBy: currentUser.full_name,
      });
      if (res.ok) {
        setTplCloudNotice({
          ok: true,
          text: isUrdu
            ? `${res.syncedCategories} زمرے، ${res.syncedSubcategories} ذیلی زمرے، اور ${res.syncedTemplates} لائیو ٹیمپلیٹس کلاؤڈ پر محفوظ و شیئر ہو گئے۔`
            : `Synced ${res.syncedCategories} categories, ${res.syncedSubcategories} sub-categories, and ${res.syncedTemplates} live templates to Google Cloud.`,
        });
      } else {
        setTplCloudNotice({
          ok: false,
          needsAuth: res.requiresFirebaseAuth,
          text: res.requiresFirebaseAuth
            ? isUrdu
              ? 'کلاؤڈ شیئرنگ کے لیے Google ایڈمن سیشن جوڑیں ("Connect Cloud Auth" پر کلک کریں)۔'
              : 'Connect your verified Google Admin session first to sync templates to cloud.'
            : res.error || 'Cloud template sync failed.',
        });
      }
    } finally {
      setIsSyncingTemplatesCloud(false);
    }
  };

  const formatItemShareSummary = (item: {
    shared_with_guests?: boolean;
    shared_with_normal_users?: boolean;
    shared_with_vendors?: boolean;
  }) => {
    const parts: string[] = [];
    if (item.shared_with_normal_users !== false) parts.push(isUrdu ? 'صارفین' : 'Normal Users');
    if (item.shared_with_vendors !== false) parts.push(isUrdu ? 'وینڈرز' : 'Vendors');
    if (parts.length === 0) return { label: isUrdu ? 'صرف ایڈمن' : 'Admin Only', cls: 'text-rose-400' };
    return {
      label: parts.join(' · '),
      cls: parts.length === 2 ? 'text-emerald-400' : 'text-amber-300',
    };
  };

  // =========================================================================
  // PRE-BUILT FORMS HANDLERS
  // =========================================================================
  const openCreatePbf = () => {
    setEditingPbf(null);
    setPbfCode('');
    setPbfTitle('');
    setPbfTitleUr('');
    setPbfDesc('');
    setPbfRepeatable(true);
    setPbfActive(true);
    setPbfFields([
      {
        id: `fld-${Date.now()}`,
        placeholder_key: 'full_name',
        label: 'Full Name',
        label_ur: 'مکمل نام',
        field_type: 'short_text',
        required: true,
      },
    ]);
    setPbfModalOpen(true);
  };

  const openEditPbf = (f: PreBuiltFormDefinition) => {
    setEditingPbf(f);
    setPbfCode(f.code);
    setPbfTitle(f.title);
    setPbfTitleUr(f.title_ur);
    setPbfDesc(f.description || '');
    setPbfRepeatable(f.repeatable);
    setPbfActive(f.is_active);
    setPbfFields(JSON.parse(JSON.stringify(f.fields)));
    setPbfModalOpen(true);
  };

  const handleSavePbf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    const payload: PreBuiltFormDefinition = {
      id: editingPbf ? editingPbf.id : `pbf-custom-${Date.now()}`,
      code: pbfCode.trim() || 'custom_module',
      title: pbfTitle.trim(),
      title_ur: pbfTitleUr.trim() || pbfTitle.trim(),
      description: pbfDesc.trim(),
      description_ur: editingPbf?.description_ur || pbfDesc.trim(),
      icon: editingPbf?.icon || 'Users',
      repeatable: pbfRepeatable,
      allow_multiple: editingPbf?.allow_multiple ?? pbfRepeatable,
      fields: pbfFields,
      is_active: pbfActive,
    };
    StorageService.savePreBuiltForm(payload, currentUser);
    setPbfModalOpen(false);
    onRefreshAll();
  };

  // =========================================================================
  // 11-STEP BUILDER WIZARD HANDLERS
  // =========================================================================
  const openNewTemplateWizard = (presetCatId?: unknown, presetSubId?: unknown) => {
    const firstCat =
      typeof presetCatId === 'string' && presetCatId ? presetCatId : categories[0]?.id || '';
    const firstSub =
      typeof presetSubId === 'string' && presetSubId
        ? presetSubId
        : subcategories.find((s) => s.category_id === firstCat)?.id || subcategories[0]?.id || '';
    setWizardStep(1);
    setWizVersionId(undefined);
    setWizTemplateId(undefined);
    setWizStatus('draft');
    setWizCatId(firstCat);
    setWizSubId(firstSub);
    setWizInstances([]);
    setWizExtraFields([]);
    setWizPersonConfig(createDefaultPersonFormConfig('person', false));
    setWizBody('');
    setWizLang('ur');
    setWizTitle('');
    setWizTitleUr('');
    setWizDesc('');
    setWizDescUr('');
    setWizChangeSummary('Initial draft version');
    setWizReviewNotes('');
    setWizShareNormal(true);
    setWizShareVendors(true);
    setWizAllowPdf(true);
    setWizAllowPrint(true);
    setWizAllowSave(true);
    setWizNormalFeePkr('');
    setWizNotice(null);
    setWizardOpen(true);
  };

  const loadVersionIntoWizard = (v: LegalTemplateVersion, jumpStep = 4) => {
    setWizardStep(jumpStep);
    setWizVersionId(v.id);
    setWizTemplateId(v.template_id);
    setWizStatus(v.workflow_status);
    setWizCatId(v.category_id);
    setWizSubId(v.subcategory_id);
    setWizInstances(v.form_instances ? JSON.parse(JSON.stringify(v.form_instances)) : []);
    // Preserve custom fields not generated from attached form_instances
    const attachedFields = v.form_instances
      ? StorageService.expandFormInstancesForTemplate(v.form_instances, [])
      : [];
    const attachedKeys = new Set(attachedFields.map((f) => f.placeholder_key));
    const extras = (v.fields || []).filter((f) => !attachedKeys.has(f.placeholder_key));
    setWizExtraFields(JSON.parse(JSON.stringify(extras)));
    setWizPersonConfig(
      v.person_form_config
        ? JSON.parse(JSON.stringify(v.person_form_config))
        : createDefaultPersonFormConfig('person', false)
    );
    setWizBody(v.fixed_legal_text);
    setWizLang(v.language);
    setWizTitle(v.title);
    setWizTitleUr(v.title_ur);
    setWizDesc(v.description || '');
    setWizDescUr(v.description_ur || '');
    setWizChangeSummary(v.change_summary || '');
    setWizReviewNotes(v.review_notes || '');
    setWizShareNormal(v.shared_with_normal_users !== false);
    setWizShareVendors(v.shared_with_vendors !== false);
    setWizAllowPdf(v.allow_pdf_download ?? true);
    setWizAllowPrint(v.allow_print ?? true);
    setWizAllowSave(v.allow_saved_documents ?? true);
    setWizNormalFeePkr(typeof v.normal_user_fee_pkr === 'number' ? String(v.normal_user_fee_pkr) : '');
    setWizNotice(null);
    setWizardOpen(true);
  };

  const handleOpenTemplateInWizard = (item: (typeof catalog)[number]) => {
    const openDraft = item.allVersions.find((v) => ['draft', 'in_review', 'approved'].includes(v.workflow_status));
    if (openDraft) {
      loadVersionIntoWizard(openDraft, 4);
      return;
    }
    if (!canWrite) {
      if (item.latestVersion) loadVersionIntoWizard(item.latestVersion, 6);
      return;
    }
    const created = StorageService.createNewDraftFromPublished(item.template_id, currentUser);
    if (created.success && created.version) {
      onRefreshAll();
      loadVersionIntoWizard(created.version, 4);
    }
  };

  useEffect(() => {
    if (!externalTemplateFocus) return;
    setSubTab('templates');
    setTplFilter('all');
    setTplCatFilter('all');
    setTplSearch(externalTemplateFocus.search || '');
    if (externalTemplateFocus.editTemplateId) {
      const freshCatalog = StorageService.getAdminTemplateCatalog();
      const targetItem = freshCatalog.find(
        (c) => c.template_id === externalTemplateFocus.editTemplateId
      );
      if (targetItem) {
        handleOpenTemplateInWizard(targetItem);
      }
    }
  }, [externalTemplateFocus?.nonce]);

  const addPreBuiltInstanceToWizard = (form: PreBuiltFormDefinition) => {
    setWizInstances((prev) => [
      ...prev,
      {
        id: `inst-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        form_id: form.id,
        repeat_count: 1,
        sort_order: prev.length + 1,
        custom_label: form.title,
        custom_label_ur: form.title_ur,
      },
    ]);
  };

  const insertPlaceholderAtCursor = (key: string) => {
    const token = `{{${key}}}`;
    const el = bodyTextareaRef.current;
    if (!el) {
      setWizBody((prev) => prev + token);
      return;
    }
    const start = el.selectionStart ?? wizBody.length;
    const end = el.selectionEnd ?? wizBody.length;
    const next = wizBody.slice(0, start) + token + wizBody.slice(end);
    setWizBody(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 10);
  };

  const handleWizardSaveDraft = (): LegalTemplateVersion | null => {
    if (!canWrite) return null;
    if (!wizTitle.trim()) {
      setWizNotice({ ok: false, text: isUrdu ? 'براہ کرم عنوان درج کریں (Step 5)' : 'Please enter template title in Step 5.' });
      setWizardStep(5);
      return null;
    }
    const res = StorageService.saveTemplateDraftVersion(
      {
        id: wizVersionId,
        template_id: wizTemplateId,
        title: wizTitle.trim(),
        title_ur: wizTitleUr.trim() || wizTitle.trim(),
        description: wizDesc.trim(),
        description_ur: wizDescUr.trim() || wizDesc.trim(),
        category_id: wizCatId,
        subcategory_id: wizSubId,
        language: wizLang,
        fixed_legal_text: wizBody,
        fields: expandedWizardFields,
        form_instances: wizInstances,
        person_form_config: wizPersonConfig,
        change_summary: wizChangeSummary.trim() || undefined,
      },
      currentUser
    );
    if (!res.success || !res.version) {
      setWizNotice({ ok: false, text: res.error || 'Failed to save draft' });
      return null;
    }
    setWizVersionId(res.version.id);
    setWizTemplateId(res.version.template_id);
    setWizStatus(res.version.workflow_status);
    setWizNotice({
      ok: true,
      text: isUrdu
        ? `ڈرافٹ ورژن v${res.version.version} محفوظ ہو گیا (ابھی شائع نہیں ہوا)۔`
        : `Saved as Draft v${res.version.version} — NOT auto-published.`,
    });
    onRefreshAll();
    return res.version;
  };

  const handleWizardSubmitReview = () => {
    if (!canWrite) return;
    const saved = wizVersionId ? { id: wizVersionId } : handleWizardSaveDraft();
    const targetId = wizVersionId || saved?.id;
    if (!targetId) return;
    const res = StorageService.submitTemplateForReview(targetId, wizReviewNotes, currentUser);
    if (res.success && res.version) {
      setWizStatus(res.version.workflow_status);
      setWizNotice({ ok: true, text: isUrdu ? 'جائزے کے لیے ارسال کر دیا گیا (In Review)۔' : 'Submitted for review.' });
      setWizardStep(9);
      onRefreshAll();
    } else {
      setWizNotice({ ok: false, text: res.error || 'Submit review failed' });
    }
  };

  const handleWizardApprove = () => {
    if (!canWrite || !wizVersionId) return;
    const res = StorageService.approveTemplateDraft(wizVersionId, wizReviewNotes, currentUser);
    if (res.success && res.version) {
      setWizStatus(res.version.workflow_status);
      setWizNotice({ ok: true, text: isUrdu ? 'مسودہ منظور ہو گیا، اب Publish کیا جا سکتا ہے۔' : 'Draft approved and ready for explicit Publish.' });
      setWizardStep(10);
      onRefreshAll();
    } else {
      setWizNotice({ ok: false, text: res.error || 'Approve failed' });
    }
  };

  const handleWizardPublish = () => {
    if (!canWrite || !wizVersionId) return;
    const feeVal = wizNormalFeePkr.trim() === '' ? undefined : Math.max(0, Number(wizNormalFeePkr) || 0);
    const res = StorageService.publishTemplateVersion(wizVersionId, currentUser);
    if (res.success && res.version) {
      StorageService.updateTemplateShareSettings(
        res.version.template_id,
        {
          shared_with_guests: false,
          shared_with_normal_users: wizShareNormal,
          shared_with_vendors: wizShareVendors,
          allow_pdf_download: wizAllowPdf,
          allow_print: wizAllowPrint,
          allow_saved_documents: wizAllowSave,
          normal_user_fee_pkr: feeVal,
          ensureParentVisibility: true,
        },
        currentUser
      );
      setWizStatus(res.version.workflow_status);
      setWizNotice({
        ok: true,
        text: isUrdu ? `ورژن v${res.version.version} کامیابی سے شائع اور شیئر کر دیا گیا!` : `Published v${res.version.version} live and applied share settings!`,
      });
      setWizardStep(11);
      onRefreshAll();
    } else {
      setWizNotice({ ok: false, text: res.error || 'Publish failed' });
    }
  };

  const handleWizardOneClickPublishAndShare = () => {
    if (!canWrite) return;
    if (!wizTitle.trim()) {
      setWizNotice({ ok: false, text: isUrdu ? 'براہ کرم عنوان درج کریں (Step 5)' : 'Please enter template title in Step 5.' });
      setWizardStep(5);
      return;
    }
    const feeVal = wizNormalFeePkr.trim() === '' ? undefined : Math.max(0, Number(wizNormalFeePkr) || 0);
    const res = StorageService.quickPublishAndShareTemplate(
      {
        version_id: wizVersionId,
        template_id: wizTemplateId,
        title: wizTitle.trim(),
        title_ur: wizTitleUr.trim() || wizTitle.trim(),
        description: wizDesc.trim(),
        description_ur: wizDescUr.trim() || wizDesc.trim(),
        category_id: wizCatId,
        subcategory_id: wizSubId,
        language: wizLang,
        fixed_legal_text: wizBody,
        fields: expandedWizardFields,
        form_instances: wizInstances,
        person_form_config: wizPersonConfig,
        publishNow: true,
        shared_with_normal_users: wizShareNormal,
        shared_with_vendors: wizShareVendors,
        allow_pdf_download: wizAllowPdf,
        allow_print: wizAllowPrint,
        allow_saved_documents: wizAllowSave,
        normal_user_fee_pkr: feeVal,
        ensureParentVisibility: true,
        syncToActivePackages: true,
        change_summary: wizChangeSummary.trim() || '1-click published live from builder',
      },
      currentUser
    );
    if (res.success && res.template) {
      setWizVersionId(res.version?.id || wizVersionId);
      setWizTemplateId(res.template.id);
      setWizStatus('published');
      setWizNotice({
        ok: true,
        text: isUrdu
          ? `ٹیمپلیٹ "${res.template.title_ur}" فوری طور پر لائیو شائع اور شیئر ہو گیا!`
          : `"${res.template.title}" published live & shared immediately!`,
      });
      onRefreshAll();
      setWizardStep(11);
    } else {
      setWizNotice({ ok: false, text: res.error || 'Could not publish template.' });
    }
  };

  // Quick Create & Share Studio Handlers
  const qsExpandedFields = useMemo(
    () => StorageService.expandFormInstancesForTemplate(qsInstances, qsExtraFields),
    [qsInstances, qsExtraFields]
  );

  const openQuickCreateModal = (presetCatId?: unknown, presetSubId?: unknown) => {
    const firstCat =
      typeof presetCatId === 'string' && presetCatId ? presetCatId : categories[0]?.id || '';
    const firstSub =
      typeof presetSubId === 'string' && presetSubId
        ? presetSubId
        : subcategories.find((s) => s.category_id === firstCat)?.id || subcategories[0]?.id || '';
    setQsCatId(firstCat);
    setQsSubId(firstSub);
    setQsLang(lang);
    setQsTitle('');
    setQsTitleUr('');
    setQsDesc('');
    setQsDescUr('');
    setQsBody('');
    setQsInstances([]);
    setQsExtraFields([]);
    setQsPersonConfig(createDefaultPersonFormConfig('person', false));
    setQsShareNormal(true);
    setQsShareVendors(true);
    setQsPkgIds([]);
    setQsVendorIds([]);
    setQsAllowPdf(true);
    setQsAllowPrint(true);
    setQsAllowSave(true);
    setQsFeePkr('');
    setQsEnsureParent(true);
    setQsPreviewMode(false);
    setQsAiPrompt('');
    setQsInlineCatOpen(false);
    setQsInlineSubOpen(false);
    setQsNotice(null);
    setQsCreatedShareTpl(null);
    setQsCopiedLink(false);
    setQuickStudioOpen(true);
  };

  const handleQsInsertPlaceholder = (key: string) => {
    const token = `{{${key}}}`;
    const el = qsBodyRef.current;
    if (!el) {
      setQsBody((prev) => prev + token);
      return;
    }
    const start = el.selectionStart ?? qsBody.length;
    const end = el.selectionEnd ?? qsBody.length;
    setQsBody(qsBody.slice(0, start) + token + qsBody.slice(end));
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    }, 10);
  };

  const handleQsAddCustomField = () => {
    const rawKey = qsCustomKey.trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
    if (!rawKey) return;
    if (qsExpandedFields.some((f) => f.placeholder_key === rawKey)) {
      setQsNotice({ ok: false, text: `Field key "${rawKey}" already exists.` });
      return;
    }
    const prettyLabel = qsCustomLabel.trim() || rawKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    setQsExtraFields((prev) => [
      ...prev,
      {
        id: `fld-qs-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        placeholder_key: rawKey,
        label: prettyLabel,
        label_ur: qsCustomLabelUr.trim() || prettyLabel,
        field_type: qsCustomType,
        required: true,
      },
    ]);
    setQsCustomKey('');
    setQsCustomLabel('');
    setQsCustomLabelUr('');
  };

  const handleQsAiDraft = async (mode: 'generate' | 'translate') => {
    const cat = categories.find((c) => c.id === qsCatId);
    const sourceText =
      mode === 'translate'
        ? qsBody.trim()
        : qsAiPrompt.trim() || `${qsTitle || cat?.name || 'Private Legal Deed'} (${qsDesc || 'Mutual agreement with two witnesses'})`;
    if (!sourceText) {
      setQsNotice({ ok: false, text: isUrdu ? 'پہلے عنوان یا نکات درج کریں۔' : 'Enter a title or AI points first.' });
      return;
    }
    setQsAiLoading(true);
    setQsNotice(null);
    try {
      const res = await runAiDraftTranslate({
        mode,
        textOrPoints: sourceText,
        targetLanguage: qsLang,
        categoryName: cat?.name,
        documentTitle: qsTitle || cat?.name,
      });
      if (res.resultText) {
        setQsBody((prev) =>
          mode === 'translate' || !prev.trim() ? res.resultText : `${prev.trim()}\n\n${res.resultText}`
        );
      }
    } catch (err: any) {
      setQsNotice({ ok: false, text: err?.message || 'AI helper unavailable.' });
    } finally {
      setQsAiLoading(false);
    }
  };

  const handleQsCreateCategory = () => {
    if (!allowCatCreate || !qsInlineCatName.trim()) return;
    const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: qsInlineCatName.trim(),
      name_ur: qsInlineCatNameUr.trim() || qsInlineCatName.trim(),
      description: `${qsInlineCatName.trim()} legal deeds.`,
      description_ur: `${qsInlineCatNameUr.trim() || qsInlineCatName.trim()} قانونی دستاویزات۔`,
      icon: 'FileText',
      accent_color: 'amber',
      sort_order: nextOrder,
      is_active: true,
      shared_with_guests: false,
      shared_with_normal_users: true,
      shared_with_vendors: true,
    };
    const saveRes = StorageService.saveCategory(newCat, currentUser);
    if (!saveRes.success) {
      setQsNotice({ ok: false, text: saveRes.error || 'Could not create category.' });
      return;
    }
    setQsCatId(newCat.id);
    setQsSubId('');
    setQsInlineCatName('');
    setQsInlineCatNameUr('');
    setQsInlineCatOpen(false);
    onRefreshAll();
  };

  const handleQsCreateSubcategory = () => {
    if (!canWrite || !qsCatId || !qsInlineSubName.trim()) return;
    const newSub: Subcategory = {
      id: `sub-${Date.now()}`,
      category_id: qsCatId,
      name: qsInlineSubName.trim(),
      name_ur: qsInlineSubNameUr.trim() || qsInlineSubName.trim(),
      description: qsInlineSubName.trim(),
      description_ur: qsInlineSubNameUr.trim() || qsInlineSubName.trim(),
      icon: 'FileText',
      sort_order: subcategories.filter((s) => s.category_id === qsCatId).length + 1,
      is_active: true,
      shared_with_guests: false,
      shared_with_normal_users: true,
      shared_with_vendors: true,
    };
    StorageService.saveSubcategory(newSub, currentUser.full_name);
    setQsSubId(newSub.id);
    setQsInlineSubName('');
    setQsInlineSubNameUr('');
    setQsInlineSubOpen(false);
    onRefreshAll();
  };

  const handleSubmitQuickCreate = (publishNow: boolean) => {
    if (!canWrite) return;
    if (!qsCatId) {
      setQsNotice({ ok: false, text: isUrdu ? 'براہ کرم بنیادی زمرہ (1 تا 9) منتخب کریں۔' : 'Please select a Main Category (1–9).' });
      return;
    }
    if (!qsTitle.trim() || !qsBody.trim()) {
      setQsNotice({ ok: false, text: isUrdu ? 'براہ کرم ٹیمپلیٹ کا عنوان اور قانونی متن درج کریں۔' : 'Please enter both Template Title and Legal Body Text.' });
      return;
    }

    const feeVal = qsFeePkr.trim() === '' ? undefined : Math.max(0, Number(qsFeePkr) || 0);
    const res = StorageService.quickPublishAndShareTemplate(
      {
        title: qsTitle.trim(),
        title_ur: qsTitleUr.trim() || qsTitle.trim(),
        description: qsDesc.trim(),
        description_ur: qsDescUr.trim() || qsDesc.trim(),
        category_id: qsCatId,
        subcategory_id: qsSubId || '',
        language: qsLang,
        fixed_legal_text: qsBody,
        fields: qsExpandedFields,
        form_instances: qsInstances,
        person_form_config: qsPersonConfig,
        publishNow,
        shared_with_normal_users: qsShareNormal,
        shared_with_vendors: qsShareVendors,
        allowed_package_ids: qsPkgIds,
        allowed_vendor_ids: qsVendorIds,
        allow_pdf_download: qsAllowPdf,
        allow_print: qsAllowPrint,
        allow_saved_documents: qsAllowSave,
        normal_user_fee_pkr: feeVal,
        ensureParentVisibility: qsEnsureParent,
        syncToActivePackages: true,
      },
      currentUser
    );

    if (!res.success) {
      setQsNotice({ ok: false, text: res.error || 'Could not create template.' });
      return;
    }

    const tplId = res.template?.id || res.version?.template_id || '';
    const title = res.template?.title || res.version?.title || qsTitle.trim();
    const titleUr = res.template?.title_ur || res.version?.title_ur || qsTitleUr.trim() || title;

    setQsCreatedShareTpl({ id: tplId, title, titleUr, isPublished: publishNow });
    setQsNotice({
      ok: true,
      text: publishNow
        ? isUrdu
          ? `ٹیمپلیٹ "${titleUr}" کامیابی سے بن گیا، لائیو شائع ہو گیا، اور منتخب صارفین کے ساتھ شیئر کر دیا گیا!`
          : `Template "${title}" created, published live, and shared with your selected audience!`
        : isUrdu
        ? `ٹیمپلیٹ "${titleUr}" بطور ڈرافٹ محفوظ ہو گیا۔`
        : `Template "${title}" saved as Draft.`,
    });
    setCatalogNotice({
      ok: true,
      text: publishNow
        ? isUrdu
          ? `نیا ٹیمپلیٹ "${titleUr}" لائیو شائع اور شیئر ہو گیا۔`
          : `New template "${title}" is now live and shared.`
        : isUrdu
        ? `نیا ڈرافٹ "${titleUr}" محفوظ ہو گیا۔`
        : `Draft "${title}" saved.`,
    });
    onRefreshAll();
  };

  const handleRestoreVersion = (versionId: string) => {
    if (!canWrite) return;
    const res = StorageService.restoreTemplateVersion(versionId, currentUser);
    if (res.success && res.version) {
      onRefreshAll();
      setVersionModalTplId(null);
      loadVersionIntoWizard(res.version, 4);
      setWizNotice({
        ok: true,
        text: `Restored historical snapshot as new Draft v${res.version.version}.`,
      });
    }
  };

  // Permissions modal save
  const openPermModal = (tpl: LegalFormTemplate) => {
    setPermTemplate(tpl);
    setPermCatId(tpl.category_id);
    setPermSubId(tpl.subcategory_id);
    setPermPkgIds(tpl.allowed_package_ids || []);
    setPermVendorIds(tpl.allowed_vendor_ids || []);
    setPermPdf(tpl.allow_pdf_download ?? true);
    setPermPrint(tpl.allow_print ?? true);
    setPermSaved(tpl.allow_saved_documents ?? true);
  };

  const handleSavePermissions = (e: React.FormEvent) => {
    e.preventDefault();
    if (!permTemplate || !canWrite) return;
    StorageService.updateTemplatePermissions(
      permTemplate.id,
      {
        category_id: permCatId,
        subcategory_id: permSubId,
        allowed_package_ids: permPkgIds,
        allowed_vendor_ids: permVendorIds,
        allow_pdf_download: permPdf,
        allow_print: permPrint,
        allow_saved_documents: permSaved,
      },
      currentUser
    );
    setPermTemplate(null);
    onRefreshAll();
  };

  const renderedPreviewText = useMemo(() => {
    let out = wizBody;
    expandedWizardFields.forEach((f) => {
      out = out.replace(new RegExp(`\\{\\{${f.placeholder_key}\\}\\}`, 'g'), `[${isUrdu ? f.label_ur : f.label}]`);
    });
    if (wizPersonConfig.enabled) {
      const samplePersons =
        wizLang === 'ur'
          ? `[${wizPersonConfig.section_title_ur || 'افراد کی تفصیلات'}: 1۔ نام / ولدیت / شناختی کارڈ / پتہ ...]`
          : `[${wizPersonConfig.section_title || 'Persons Particulars'}: 1. Full Name, S/o Father Name, CNIC, Address ...]`;
      const hasExplicit = /\{\{\s*(persons_details|persons_list|persons_block)\s*\}\}/i.test(out);
      out = out.replace(/\{\{\s*(persons_details|persons_list|persons_block)\s*\}\}/gi, samplePersons);
      out = out.replace(/\{\{\s*persons_count\s*\}\}/gi, String(wizPersonConfig.min_persons || 1));
      if (!hasExplicit && out.trim()) {
        out = `${out}\n\n${wizLang === 'ur' ? `${wizPersonConfig.section_title_ur || 'تفصیلات افراد'}:` : `${wizPersonConfig.section_title || 'DETAILS OF PERSONS'}:`}\n${samplePersons}`;
      }
    }
    return out;
  }, [wizBody, expandedWizardFields, isUrdu, wizPersonConfig, wizLang]);

  // Inline Quick Category / Sub-Category / Custom Field / AI Handlers inside Wizard
  const handleQuickCreateCategoryInWizard = () => {
    if (!allowCatCreate || !quickCatName.trim()) return;
    const nextOrder = categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: quickCatName.trim(),
      name_ur: quickCatNameUr.trim() || quickCatName.trim(),
      description: `${quickCatName.trim()} private deeds and agreements.`,
      description_ur: `${quickCatNameUr.trim() || quickCatName.trim()} کے نجی معاہدات و دستاویزات۔`,
      icon: quickCatIcon,
      accent_color: quickCatAccent,
      sort_order: nextOrder,
      is_active: true,
    };
    const saveRes = StorageService.saveCategory(newCat, currentUser);
    if (!saveRes.success) {
      setWizNotice({ ok: false, text: saveRes.error || 'Category creation denied.' });
      return;
    }
    setWizCatId(newCat.id);
    setWizSubId('');
    setQuickCatName('');
    setQuickCatNameUr('');
    setQuickCatConcept('');
    setQuickCatOpen(false);
    setWizNotice({
      ok: true,
      text: isUrdu ? `نیا زمرہ "${newCat.name_ur}" بنا کر منتخب کر لیا گیا۔` : `Created and selected category "${newCat.name}".`,
    });
    onRefreshAll();
  };

  const handleQuickCatAiAssist = async () => {
    if (!quickCatConcept.trim()) return;
    setQuickCatAiLoading(true);
    try {
      const res = await runAiCategoryAssist({ concept: quickCatConcept.trim(), uiLanguage: lang });
      if (res.name) setQuickCatName(res.name);
      if (res.name_ur) setQuickCatNameUr(res.name_ur);
      if (res.icon && AVAILABLE_ICONS.some((i) => i.name === res.icon)) setQuickCatIcon(res.icon);
      if (res.accentColor) setQuickCatAccent(res.accentColor);
    } catch (err: any) {
      setWizNotice({ ok: false, text: err?.message || 'AI category assist failed.' });
    } finally {
      setQuickCatAiLoading(false);
    }
  };

  const handleQuickCreateSubInWizard = () => {
    if (!canWrite || !wizCatId || !quickSubName.trim()) return;
    const childCount = subcategories.filter((s) => s.category_id === wizCatId).length;
    const newSub: Subcategory = {
      id: `sub-${Date.now()}`,
      category_id: wizCatId,
      name: quickSubName.trim(),
      name_ur: quickSubNameUr.trim() || quickSubName.trim(),
      description: quickSubDesc.trim() || quickSubName.trim(),
      description_ur: quickSubDesc.trim() || quickSubNameUr.trim() || quickSubName.trim(),
      icon: 'FileText',
      sort_order: childCount + 1,
      is_active: true,
    };
    StorageService.saveSubcategory(newSub, currentUser.full_name);
    setWizSubId(newSub.id);
    setQuickSubName('');
    setQuickSubNameUr('');
    setQuickSubDesc('');
    setQuickSubOpen(false);
    setWizNotice({
      ok: true,
      text: isUrdu ? `ذیلی زمرہ "${newSub.name_ur}" شامل اور منتخب کر لیا گیا۔` : `Created & selected sub-category "${newSub.name}".`,
    });
    onRefreshAll();
  };

  const handleAddCustomFieldToWizard = (overrideKey?: string) => {
    const rawKey = (overrideKey || newFldKey).trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '');
    if (!rawKey) return;
    if (expandedWizardFields.some((f) => f.placeholder_key === rawKey)) {
      setWizNotice({ ok: false, text: `Field key "${rawKey}" already exists in this template.` });
      return;
    }
    const prettyLabel = newFldLabel.trim() || rawKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const opts =
      (newFldType === 'dropdown' || newFldType === 'radio') && newFldOptions.trim()
        ? newFldOptions
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : undefined;

    const fld: FormField = {
      id: `fld-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      placeholder_key: rawKey,
      label: prettyLabel,
      label_ur: newFldLabelUr.trim() || prettyLabel,
      field_type: newFldType,
      required: newFldRequired,
      options: opts,
    };
    setWizExtraFields((prev) => [...prev, fld]);
    if (!overrideKey) {
      setNewFldKey('');
      setNewFldLabel('');
      setNewFldLabelUr('');
      setNewFldOptions('');
    }
  };

  const handleWizAiHelper = async (mode: 'generate' | 'translate') => {
    const cat = categories.find((c) => c.id === wizCatId);
    const sourceText =
      mode === 'translate'
        ? wizBody.trim()
        : wizAiPrompt.trim() ||
          `${wizTitle || cat?.name || 'Private Unregistered Bilateral Agreement'} (${wizDesc || 'Mutual private deed with witnesses'})`;
    if (!sourceText) {
      setWizNotice({
        ok: false,
        text:
          mode === 'translate'
            ? 'Enter legal body text first before translating.'
            : 'Enter a template title or brief points to generate starter clauses.',
      });
      return;
    }
    setWizAiLoading(true);
    setWizNotice(null);
    try {
      const res = await runAiDraftTranslate({
        mode,
        textOrPoints: sourceText,
        targetLanguage: wizLang,
        categoryName: cat?.name,
        documentTitle: wizTitle || cat?.name,
      });
      if (res.resultText) {
        setWizBody((prev) =>
          mode === 'translate' || !prev.trim() ? res.resultText : `${prev.trim()}\n\n${res.resultText}`
        );
      }
    } catch (err: any) {
      setWizNotice({ ok: false, text: err?.message || 'AI draft helper unavailable.' });
    } finally {
      setWizAiLoading(false);
    }
  };

  const handleDuplicateTemplateToWizard = (templateId: string) => {
    if (!canWrite) return;
    const res = StorageService.duplicateTemplate(templateId, currentUser);
    if (res.success && res.version) {
      onRefreshAll();
      loadVersionIntoWizard(res.version, 4);
      setCatalogNotice({
        ok: true,
        text: isUrdu
          ? `ٹیمپلیٹ "${res.version.title_ur}" کی نقل تیار کر کے بلڈر میں کھول دی گئی ہے۔`
          : `Cloned template into draft "${res.version.title}" and opened in builder.`,
      });
    } else {
      setCatalogNotice({ ok: false, text: res.error || 'Failed to clone template.' });
    }
  };

  const handleDeleteTemplateDraft = (versionId: string, title: string) => {
    if (!canWrite) return;
    const res = StorageService.deleteTemplateDraftVersion(versionId, currentUser);
    if (res.success) {
      onRefreshAll();
      setCatalogNotice({
        ok: true,
        text: isUrdu ? `ڈرافٹ "${title}" حذف کر دیا گیا۔` : `Deleted draft version of "${title}".`,
      });
    } else {
      setCatalogNotice({ ok: false, text: res.error || 'Cannot delete this version.' });
    }
  };

  const handleMoveSubOrder = (sub: Subcategory, dir: 'up' | 'down') => {
    if (!canWrite) return;
    const siblings = subcategories
      .filter((s) => catFilter === 'all' || s.category_id === catFilter)
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    const idx = siblings.findIndex((s) => s.id === sub.id);
    const swapIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || swapIdx < 0 || swapIdx >= siblings.length) return;
    const reordered = [...siblings];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);
    const remainingIds = subcategories.filter((s) => !reordered.some((r) => r.id === s.id)).map((s) => s.id);
    StorageService.reorderSubcategories([...reordered.map((r) => r.id), ...remainingIds], currentUser.full_name);
    onRefreshAll();
  };

  const publishedCount = catalog.filter((c) => c.publishedTemplate && c.publishedTemplate.is_active).length;
  const openDraftsCount = catalog.filter(
    (c) => c.latestVersion && ['draft', 'in_review', 'approved'].includes(c.latestVersion.workflow_status)
  ).length;
  const activeHubFilesCount = useMemo(() => {
    const statusMap = StorageService.getHubFileStatusMap();
    return REVENUE_HUB_FILES.filter((f) => {
      if (f.category === 'deed') return false;
      const st = statusMap[f.page];
      return !st || st === 'active';
    }).length;
  }, [categories, catalog]);
  const generatedDocsCount = StorageService.getAllDocumentsForAdmin({}).length;

  return (
    <div className="space-y-4">
      {/* Top Draft Management Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <button
          type="button"
          onClick={() => setSubTab('move_files')}
          className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-start transition-colors"
        >
          <div className="text-[11px] text-slate-400">{isUrdu ? 'مرکزی کیٹیگریز (1–9)' : 'Categories (1–9)'}</div>
          <div className="text-xl font-bold font-mono tabular-nums text-amber-300 mt-0.5">{categories.length}</div>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('move_files')}
          className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-400/50 text-start transition-colors"
        >
          <div className="text-[11px] text-slate-400">{isUrdu ? 'کھلی پورٹل فائلیں' : 'Open Portal Files'}</div>
          <div className="text-xl font-bold font-mono tabular-nums text-emerald-400 mt-0.5">{activeHubFilesCount}</div>
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('templates');
            setTplFilter('all');
          }}
          className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-sky-400/50 text-start transition-colors"
        >
          <div className="text-[11px] text-slate-400">{isUrdu ? 'ڈرافٹ ٹیمپلیٹس (لائیو / کل)' : 'Draft Templates (Live / Total)'}</div>
          <div className="text-xl font-bold font-mono tabular-nums text-sky-300 mt-0.5">
            {publishedCount} <span className="text-xs font-normal text-slate-500">/ {catalog.length}</span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('documents')}
          className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-400/50 text-start transition-colors"
        >
          <div className="text-[11px] text-slate-400">{isUrdu ? 'تیار شدہ ڈرافٹس' : 'Generated Drafts'}</div>
          <div className="text-xl font-bold font-mono tabular-nums text-white mt-0.5">{generatedDocsCount}</div>
        </button>
      </div>

      {/* Sub-module Switcher (3 Clean Core Tabs) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 flex items-center justify-between gap-2 overflow-x-auto text-xs">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'move_files', label: isUrdu ? 'کیٹیگری 1–9 اور فائلیں' : 'Categories 1–9 & Files', icon: ArrowRightLeft },
              { id: 'property_agreements', label: isUrdu ? 'پراپرٹی معاہدے (کیٹیگری 1)' : 'Property Agreements (Cat 1)', icon: Building2 },
              { id: 'vehicle_agreements', label: isUrdu ? 'گاڑیاں و معاہدے (کیٹیگری 4)' : 'Vehicle Agreements (Cat 4)', icon: Car },
              { id: 'bank_business_agreements', label: isUrdu ? 'بینک و کاروبار (کیٹیگری 8)' : 'Banking & Business (Cat 8)', icon: Banknote },
              { id: 'templates', label: isUrdu ? 'ڈرافٹ ٹیمپلیٹس و بلڈر' : 'Draft Templates & Builder', icon: FileText },
              { id: 'documents', label: isUrdu ? 'تیار شدہ ڈرافٹس' : 'Generated Drafts', icon: Archive },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  subTab === tab.id ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {subTab === 'templates' && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              ref={importBundleInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportTemplateBundleFile}
              className="hidden"
            />
            <button
              type="button"
              disabled={!canWrite}
              onClick={openQuickCreateModal}
              className="px-3.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نیا ٹیمپلیٹ بنائیں و شیئر کریں' : 'Quick Create & Share'}</span>
            </button>
            <button
              type="button"
              disabled={!canWrite}
              onClick={() => importBundleInputRef.current?.click()}
              className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-emerald-300 border border-slate-700 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              title={isUrdu ? 'شیئر کی گئی JSON ٹیمپلیٹ فائل امپورٹ کریں' : 'Import shared .json template bundle'}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'JSON امپورٹ' : 'Import JSON'}</span>
            </button>
            <button
              type="button"
              disabled={!canWrite}
              onClick={openBuiltInPackModal}
              className="px-3 h-8 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-40 text-sky-300 border border-sky-500/35 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              title={isUrdu ? 'بلٹ اِن قانونی دستاویزات پیک امپورٹ کریں' : 'Inspect & Import Built-In Legal Templates Pack'}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'بلٹ اِن پیک' : 'Built-in Pack'}</span>
              {builtInPackPreview.pendingTemplatesCount > 0 ? (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[10px] font-bold">
                  +{builtInPackPreview.pendingTemplatesCount}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px]">
                  ✓
                </span>
              )}
            </button>
            <button
              type="button"
              disabled={!canWrite}
              onClick={openNewTemplateWizard}
              className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? '11-اسٹیپ بلڈر' : '11-Step Builder'}</span>
            </button>
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* TEMPLATES & CATEGORIES CLOUD SHARING BAR                            */}
      {/* =================================================================== */}
      {subTab === 'templates' && (
        <div className="space-y-2">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                  fbAuthStatus.connected && fbAuthStatus.emailVerified
                    ? 'bg-sky-500/15 border-sky-500/35 text-sky-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {fbAuthStatus.connected && fbAuthStatus.emailVerified ? (
                  <Cloud className="w-4 h-4" />
                ) : (
                  <CloudOff className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white">
                    {isUrdu ? 'ٹیمپلیٹس و زمرہ جات کی کلاؤڈ شیئرنگ' : 'Template Catalog Cloud Share & Sync'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                    {publishedCount} {isUrdu ? 'لائیو' : 'live'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-sky-300">
                    {openDraftsCount} {isUrdu ? 'ڈرافٹس' : 'drafts'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {fbAuthStatus.connected && fbAuthStatus.emailVerified
                      ? `${fbAuthStatus.email}`
                      : isUrdu
                      ? 'صرف مقامی براؤزر'
                      : 'Local Browser Only'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'کسی بھی ٹیمپلیٹ پر "شیئر" دبائیں تاکہ عام صارفین یا وینڈرز کو اجازت دیں، لنک/واٹس ایپ پر بھیجیں، یا تمام ڈیوائسز پر کلاؤڈ سنک کریں۔'
                    : 'Share templates with Normal Users or Vendors, send direct links/WhatsApp, export portable .json files, or sync to Google Cloud for all devices.'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!(fbAuthStatus.connected && fbAuthStatus.emailVerified) && (
                <button
                  type="button"
                  disabled={isConnectingCloudAuth}
                  onClick={handleConnectCloudAuth}
                  className="px-3 h-8 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {isConnectingCloudAuth ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>{isUrdu ? 'Google کلاؤڈ جوڑیں' : 'Connect Cloud Auth'}</span>
                </button>
              )}
              <button
                type="button"
                disabled={!canWrite || isSyncingTemplatesCloud}
                onClick={handleSyncTemplateCatalogToCloud}
                className="px-3.5 h-8 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-45 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                {isSyncingTemplatesCloud ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>
                  {isSyncingTemplatesCloud
                    ? isUrdu
                      ? 'سنک ہو رہا ہے...'
                      : 'Syncing...'
                    : isUrdu
                    ? 'تمام ٹیمپلیٹس کلاؤڈ پر شیئر کریں'
                    : 'Sync Templates to Cloud Now'}
                </span>
              </button>
            </div>
          </div>

          {tplCloudNotice && (
            <div
              className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                tplCloudNotice.ok
                  ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                  : 'bg-rose-950/60 border-rose-700 text-rose-200'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {tplCloudNotice.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{tplCloudNotice.text}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {tplCloudNotice.needsAuth && (
                  <button
                    type="button"
                    disabled={isConnectingCloudAuth}
                    onClick={handleConnectCloudAuth}
                    className="px-2.5 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[11px]"
                  >
                    {isUrdu ? 'Google سیشن سے لاگ ان کریں' : 'Connect Google Session'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setTplCloudNotice(null)}
                  className="text-slate-300 hover:text-white"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* CLAUSE LIBRARY CLOUD SYNC & FORCE-PUSH BAR (Clauses Subtab)         */}
      {/* =================================================================== */}
      {subTab === 'clauses' && (
        <div className="space-y-2">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                  clauseSyncState.enabled
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {clauseSyncState.enabled ? <Cloud className="w-4 h-4" /> : <CloudOff className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-white">
                    {isUrdu ? 'قانونی شقوں (Clause Library) کی کلاؤڈ سنک' : 'Clause Library Cloud Sync'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      clauseSyncState.enabled ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {clauseSyncState.enabled
                      ? isUrdu
                        ? 'سنک فعال (ON)'
                        : 'SYNC ON'
                      : isUrdu
                      ? 'مقامی موڈ (OFF)'
                      : 'LOCAL ONLY'}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono tabular-nums text-slate-300">
                    {localClauseCount} {isUrdu ? 'مقامی شقیں' : 'local clauses'}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap font-mono tabular-nums">
                  {clauseSyncState.last_pushed_at ? (
                    <span>
                      {isUrdu ? 'آخری فورس پش:' : 'Last pushed:'}{' '}
                      {new Date(clauseSyncState.last_pushed_at).toLocaleString()}
                      {clauseSyncState.last_revision ? ` · Rev #${clauseSyncState.last_revision}` : ''}
                    </span>
                  ) : (
                    <span>
                      {isUrdu
                        ? 'تمام وینڈر ڈیوائسز پر مقامی شقوں کی تبدیلیاں فوری بھیجنے کے لیے کلاؤڈ سنک آن کریں۔'
                        : 'Toggle Cloud Sync ON to push your local clause library changes to all vendor devices.'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {/* Cloud Sync Toggle Switch */}
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 h-8">
                <span className="text-[11px] text-slate-300 font-medium">
                  {isUrdu ? 'کلاؤڈ سنک' : 'Cloud Sync'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={clauseSyncState.enabled}
                  aria-label={isUrdu ? 'کلاؤڈ سنک ٹوگل' : 'Toggle Clause Library Cloud Sync'}
                  disabled={!canWrite}
                  onClick={handleToggleClauseCloudSync}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors focus:outline-none disabled:opacity-40 ${
                    clauseSyncState.enabled
                      ? 'bg-emerald-600 border-emerald-500'
                      : 'bg-slate-800 border-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                      clauseSyncState.enabled
                        ? isUrdu
                          ? '-translate-x-4'
                          : 'translate-x-4'
                        : isUrdu
                        ? '-translate-x-0.5'
                        : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setSubTab('templates')}
                className="px-3 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <FileText className="w-3.5 h-3.5 text-amber-300" />
                <span>{isUrdu ? 'واپس ٹیمپلیٹس' : 'Back to Templates'}</span>
              </button>

              {!(fbAuthStatus.connected && fbAuthStatus.emailVerified) && (
                <button
                  type="button"
                  disabled={isConnectingCloudAuth}
                  onClick={handleConnectCloudAuth}
                  className="px-3 h-8 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/35 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {isConnectingCloudAuth ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>{isUrdu ? 'کلاؤڈ سیشن جوڑیں' : 'Connect Cloud Auth'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={!canWrite || !clauseSyncState.enabled || isForcePushingClauses}
                onClick={handleForcePushClauses}
                title={
                  !clauseSyncState.enabled
                    ? isUrdu
                      ? 'فورس پش کے لیے کلاؤڈ سنک آن کریں'
                      : 'Enable Cloud Sync toggle to force-push'
                    : isUrdu
                    ? 'اپنی مقامی کلاز لائبریری تمام وینڈر ڈیوائسز پر بھیجیں'
                    : 'Force-push local clause library to all vendor devices'
                }
                className="px-3.5 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                {isForcePushingClauses ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>
                  {isForcePushingClauses
                    ? isUrdu
                      ? 'پش ہو رہا ہے...'
                      : 'Pushing...'
                    : isUrdu
                    ? 'وینڈرز پر فورس پش کریں'
                    : 'Force-Push to Vendors'}
                </span>
              </button>
            </div>
          </div>

          {clauseSyncNotice && (
            <div
              className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                clauseSyncNotice.ok
                  ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                  : 'bg-rose-950/60 border-rose-700 text-rose-200'
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {clauseSyncNotice.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{clauseSyncNotice.text}</span>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                {clauseSyncNotice.needsAuth && (
                  <button
                    type="button"
                    disabled={isConnectingCloudAuth}
                    onClick={handleConnectCloudAuth}
                    className="px-2.5 py-1 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-[11px]"
                  >
                    {isUrdu ? 'Google سیشن سے لاگ ان کریں' : 'Connect Google Session'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setClauseSyncNotice(null)}
                  className="text-slate-300 hover:text-white"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SUBTAB 00: BULK & 1-CLICK FILE CATEGORY MOVER (1-9)                 */}
      {/* =================================================================== */}
      {subTab === 'move_files' && (
        <AdminFileCategoryMover
          lang={lang}
          canWrite={canWrite}
          categories={categories}
          onRefreshAll={onRefreshAll}
        />
      )}

      {subTab === 'property_agreements' && (
        <PropertyAgreementManager
          currentUser={currentUser}
          lang={lang}
          canWrite={canWrite}
          onRefreshAll={onRefreshAll}
        />
      )}

      {subTab === 'vehicle_agreements' && (
        <VehicleAgreementManager
          currentUser={currentUser}
          lang={lang}
          canWrite={canWrite}
          onRefreshAll={onRefreshAll}
        />
      )}

      {subTab === 'bank_business_agreements' && (
        <BankBusinessAgreementManager
          currentUser={currentUser}
          lang={lang}
          canWrite={canWrite}
          onRefreshAll={onRefreshAll}
        />
      )}

      {/* =================================================================== */}
      {/* SUBTAB 0: MANUAL 3-LEVEL FOLDER & ICON STUDIO                        */}
      {/* =================================================================== */}
      {subTab === 'manual_studio' && (
        <ManualCatalogStudio
          currentUser={currentUser}
          lang={lang}
          canWrite={canWrite}
          categories={categories}
          subcategories={subcategories}
          catalog={catalog}
          onRefreshAll={onRefreshAll}
          onOpenQuickCreateInLocation={(catId, subId) => openQuickCreateModal(catId, subId)}
          onOpenWizardInLocation={(catId, subId) => openNewTemplateWizard(catId, subId)}
          onEditTemplateInWizard={handleOpenTemplateInWizard}
        />
      )}

      {/* =================================================================== */}
      {/* SUBTAB 1: MAIN CATEGORIES (1-9) */}
      {/* =================================================================== */}
      {subTab === 'categories' && (
        <div className="space-y-4">
          {catError && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-700 text-rose-200 text-xs flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{catError}</span>
              </span>
              <button type="button" onClick={() => setCatError(null)} className="text-rose-300 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}

          {catViewMode === 'categories' ? (
            <CategoryManagement
              currentUserFullName={currentUser.full_name}
              currentUser={currentUser}
              lang={lang}
              canWrite={canWrite}
              defaultViewMode="editor"
              onRefreshAll={onRefreshAll}
              onNavigateToSubcategories={() => {
                setSubTab('manual_studio');
              }}
            />
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 flex-wrap text-xs">
                <button
                  type="button"
                  onClick={() => setCatFilter('all')}
                  className={`px-3 py-1.5 rounded-lg border ${
                    catFilter === 'all' ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold' : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  {isUrdu ? 'تمام زمرے' : 'All'} ({subcategories.length})
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCatFilter(c.id)}
                    className={`px-3 py-1.5 rounded-lg border ${
                      catFilter === c.id ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold' : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    {isUrdu ? c.name_ur : c.name}
                  </button>
                ))}
              </div>

              {(() => {
                const targetSub = subcategories.find((s) => s.id === activeDraftingSubId);
                const targetCat = targetSub ? categories.find((c) => c.id === targetSub.category_id) : undefined;
                if (!targetSub || !targetCat) return null;
                const existingInSub = catalog.filter((item) => {
                  const ref = item.latestVersion || item.publishedTemplate;
                  return ref && ref.subcategory_id === targetSub.id;
                });
                return (
                  <SubcategoryDraftingForm
                    category={targetCat}
                    subcategory={targetSub}
                    existingTemplates={existingInSub}
                    currentUser={currentUser}
                    lang={lang}
                    canWrite={canWrite}
                    onRefreshAll={onRefreshAll}
                    onClose={() => setActiveDraftingSubId('')}
                  />
                );
              })()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {subcategories
                  .filter((s) => catFilter === 'all' || s.category_id === catFilter)
                  .map((sub, subIdx, arr) => {
                    const parent = categories.find((c) => c.id === sub.category_id);
                    const tplCount = publishedTemplates.filter((t) => t.subcategory_id === sub.id).length;
                    return (
                      <div key={sub.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-[11px] font-mono tabular-nums text-slate-400">
                              {parent ? (isUrdu ? parent.name_ur : parent.name) : sub.category_id} · #{sub.sort_order || subIdx + 1} ·{' '}
                              {tplCount} {isUrdu ? 'ٹیمپلیٹس' : 'templates'} ·{' '}
                              <span className={sub.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                                {sub.is_active ? 'ACTIVE' : 'INACTIVE'}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-white font-serif mt-1">{sub.name}</h4>
                            <div className="text-xs text-amber-300 font-nastaleeq">{sub.name_ur}</div>
                            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{sub.description}</p>
                            {(() => {
                              const aud = formatItemShareSummary(sub);
                              return (
                                <div className={`text-[10px] font-mono mt-1.5 flex items-center gap-1 ${aud.cls}`}>
                                  <Share2 className="w-3 h-3 shrink-0" />
                                  <span>{isUrdu ? 'مرئیت:' : 'Visible:'} {aud.label}</span>
                                </div>
                              );
                            })()}
                          </div>
                          <div className="flex flex-col border border-slate-800 rounded-md bg-slate-950 shrink-0">
                            <button
                              type="button"
                              disabled={!canWrite || subIdx === 0}
                              onClick={() => handleMoveSubOrder(sub, 'up')}
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                              title="Move Up"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!canWrite || subIdx === arr.length - 1}
                              onClick={() => handleMoveSubOrder(sub, 'down')}
                              className="p-1 text-slate-400 hover:text-white disabled:opacity-30 border-t border-slate-800"
                              title="Move Down"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveDraftingSubId((prev) => (prev === sub.id ? '' : sub.id))
                              }
                              className={`px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 font-semibold ${
                                activeDraftingSubId === sub.id
                                  ? 'bg-amber-400 text-slate-950 border-amber-400'
                                  : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              <FileText className="w-3 h-3" />
                              <span>{isUrdu ? 'ڈرافٹ فارم' : 'Draft Form'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={!allowCatShare}
                              onClick={() => openShareSubModal(sub)}
                              className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-40 text-sky-300 border border-sky-500/30 inline-flex items-center gap-1"
                            >
                              <Share2 className="w-3 h-3" />
                              <span>{isUrdu ? 'شیئر' : 'Share'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={!canWrite}
                              onClick={() => openEditSubModal(sub)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 inline-flex items-center gap-1"
                            >
                              <Edit className="w-3 h-3 text-amber-400" />
                              <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={!canWrite}
                              onClick={() => {
                                StorageService.saveSubcategory({ ...sub, is_active: !sub.is_active }, currentUser.full_name);
                                onRefreshAll();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300"
                            >
                              {sub.is_active ? (isUrdu ? 'معطل' : 'Disable') : (isUrdu ? 'فعال' : 'Enable')}
                            </button>
                          </div>
                          <button
                            type="button"
                            disabled={!canWrite}
                            onClick={() => handleDeleteSub(sub)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 disabled:opacity-40"
                            title="Safe Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* SUBTAB 2: PRE-BUILT FORMS LIBRARY */}
      {/* =================================================================== */}
      {subTab === 'prebuilt_forms' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'پری بلٹ فارمز لائبریری (دوبارہ قابلِ استعمال ماڈیولز)' : 'Pre-Built Forms Library (Reusable Party & Asset Modules)'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {isUrdu
                  ? 'بائع، مشتری، گواہان، جائیداد اور ادائیگی کے ماڈیولز — ایک ٹیمپلیٹ میں متعدد بار شامل کریں۔'
                  : 'Attach Seller, Buyer, Witness, Property, Vehicle, or Payment blocks to any deed with multi-party repeat counts.'}
              </p>
            </div>
            <button
              type="button"
              disabled={!canWrite}
              onClick={openCreatePbf}
              className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isUrdu ? 'نیا ماڈیول شامل کریں' : 'Create Form Module'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {preBuiltForms.map((f) => (
              <div key={f.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-amber-300 font-bold">{f.code}</span>
                    <span className={f.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                      {f.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white font-serif mt-1">{f.title}</h4>
                  <div className="text-xs text-amber-300 font-nastaleeq">{f.title_ur}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1.5">
                    {f.fields.length} fields · {f.repeatable ? 'Repeatable (1-10x)' : 'Single Instance'}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-2 line-clamp-2">
                    {f.fields.map((fld) => fld.placeholder_key).join(', ')}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => openEditPbf(f)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 inline-flex items-center gap-1"
                  >
                    <Edit className="w-3 h-3 text-amber-400" />
                    <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => {
                      StorageService.togglePreBuiltFormActive(f.id, currentUser);
                      onRefreshAll();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300"
                  >
                    {f.is_active ? (isUrdu ? 'معطل' : 'Disable') : (isUrdu ? 'فعال' : 'Enable')}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Multi-Party Repeat Test Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-bold text-white font-mono text-[11px] uppercase">
                {isUrdu ? 'ملٹی پارٹی تکرار ٹیسٹ (Live Field Key Expansion)' : 'Multi-Party Repeat Expansion Preview'}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={testFormId}
                  onChange={(e) => setTestFormId(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                >
                  {preBuiltForms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title} ({f.code})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={testRepeatCount}
                  onChange={(e) => setTestRepeatCount(Math.max(1, Math.min(10, Number(e.target.value))))}
                  className="w-20 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {testExpandedPreview.map((fld) => (
                <span key={fld.placeholder_key} className="px-2 py-1 rounded bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-300">
                  {`{{${fld.placeholder_key}}}`}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUBTAB 3: TEMPLATES CATALOG & 11-STEP BUILDER */}
      {/* =================================================================== */}
      {subTab === 'templates' && (
        <div className="space-y-4">
          {catalogNotice && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-2 ${
                catalogNotice.ok
                  ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200'
                  : 'bg-rose-950/70 border-rose-700 text-rose-200'
              }`}
            >
              <span>{catalogNotice.text}</span>
              <button type="button" onClick={() => setCatalogNotice(null)}>
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={tplSearch}
                onChange={(e) => setTplSearch(e.target.value)}
                placeholder={isUrdu ? 'ٹیمپلیٹ تلاش کریں...' : 'Search deed templates...'}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1.5 pl-8 pr-8 text-white focus:outline-none focus:border-amber-400"
              />
              {tplSearch && (
                <button
                  type="button"
                  onClick={() => setTplSearch('')}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-white"
                  aria-label="Clear search"
                >
                  <XCircle className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <select
              value={tplFilter}
              onChange={(e) => setTplFilter(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
            >
              <option value="all">All Statuses ({catalog.length})</option>
              <option value="published">Published Live</option>
              <option value="drafts">Pending Drafts / Review / Approved</option>
              <option value="archived">Archived</option>
            </select>
            <select
              value={tplCatFilter}
              onChange={(e) => setTplCatFilter(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
            >
              <option value="all">{isUrdu ? 'تمام زمرے' : 'All Categories'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isUrdu ? c.name_ur : c.name}
                </option>
              ))}
            </select>
          </div>

          {catalog.length === 0 && builtInPackPreview.pendingTemplatesCount > 0 && (
            <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 border border-sky-500/30 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-300 font-bold">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isUrdu
                      ? `مکمل اسٹارٹر پیک دستیاب: ${builtInPackPreview.totalCategories} زمرے · ${builtInPackPreview.totalTemplates} ٹیمپلیٹس`
                      : `BUILT-IN STARTER PACK READY: ${builtInPackPreview.totalCategories} CATEGORIES · ${builtInPackPreview.totalTemplates} TEMPLATES`}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white font-serif">
                  {isUrdu
                    ? 'پاکستانی اردو اور انگریزی قانونی دستاویزات کا مکمل پیک ایک کلک میں امپورٹ کریں'
                    : 'Import Complete Pakistani Legal Deeds & Contracts Starter Pack in 1 Click'}
                </h3>
                <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
                  {isUrdu
                    ? `اس پیک میں بیع نامہ، اقرار نامہ، کرایہ نامہ، پگڑی/خالی نامہ، پارٹنرشپ ڈیڈ، این ڈی اے، تجربہ سرٹیفکیٹ، مختار نامہ، قانونی نوٹسز، حلف نامے، وہیکل سیل اور فیملی ایگریمنٹس شامل ہیں۔ آپ چاہیں تو منتخب ٹیمپلیٹس یا تمام ${builtInPackPreview.totalTemplates} ٹیمپلیٹس ایک کلک میں لائیو کر سکتے ہیں۔`
                    : `Includes Property Sale/Agreement, Tenancy & Shop Goodwill/Vacating Deeds, Partnership Deed, NDA, Experience Certificate, Power of Attorney, Defamation & Eviction Legal Notices, Undertakings, Vehicle Sale & Family Deeds. Import all ${builtInPackPreview.totalTemplates} live or choose specific templates.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={!canWrite || packImporting}
                  onClick={openBuiltInPackModal}
                  className="px-3.5 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5 text-sky-300" />
                  <span>{isUrdu ? 'انتخاب کر کے دیکھیں' : 'Inspect & Choose'}</span>
                </button>
                <button
                  type="button"
                  disabled={!canWrite || packImporting}
                  onClick={() => handleImportBuiltInPack(true)}
                  className="px-4 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  {packImporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Rocket className="w-3.5 h-3.5" />}
                  <span>
                    {isUrdu
                      ? `تمام ${builtInPackPreview.pendingTemplatesCount} ٹیمپلیٹس ابھی امپورٹ کریں`
                      : `1-Click Import All (${builtInPackPreview.pendingTemplatesCount})`}
                  </span>
                </button>
              </div>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">{isUrdu ? 'ٹیمپلیٹ عنوان' : 'Template Title'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'زمرہ / ذیلی زمرہ' : 'Category'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'ورژن و ورک فلو' : 'Version & Workflow'}</th>
                    <th className="py-3 px-4">{isUrdu ? 'اجازتیں' : 'Permissions'}</th>
                    <th className="py-3 px-4 text-end">{isUrdu ? 'اختیارات' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredCatalog.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-10 px-4 text-center text-slate-400 text-xs">
                        {catalog.length === 0
                          ? isUrdu
                            ? 'ابھی کوئی ٹیمپلیٹ موجود نہیں ہے۔ اوپر دیے گئے "بلٹ اِن پیک امپورٹ" یا "نیا ڈرافٹ ٹیمپلیٹ" بٹن کا استعمال کریں۔'
                            : 'No templates imported yet. Use "Import Built-in Pack" or "New Draft Template" above to start.'
                          : isUrdu
                          ? 'موجودہ تلاش یا فلٹر کے مطابق کوئی ٹیمپلیٹ نہیں ملا۔'
                          : 'No templates match your current search or status filter.'}
                      </td>
                    </tr>
                  )}
                  {filteredCatalog.map((item) => {
                    const pub = item.publishedTemplate;
                    const latest = item.latestVersion;
                    const ref = latest || pub!;
                    const cat = categories.find((c) => c.id === ref.category_id);
                    const sub = subcategories.find((s) => s.id === ref.subcategory_id);
                    const hasOpenDraft = latest && ['draft', 'in_review', 'approved'].includes(latest.workflow_status);

                    return (
                      <tr key={item.template_id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{ref.title}</div>
                          <div className="text-xs text-amber-300 font-nastaleeq">{ref.title_ur}</div>
                          <div className="text-[10px] font-mono tabular-nums text-slate-500">
                            {item.template_id} · {ref.language.toUpperCase()} · {ref.fields.length} fields
                          </div>
                        </td>
                        <td className="py-3 px-4 text-[11px]">
                          <div className="text-slate-200">{cat ? (isUrdu ? cat.name_ur : cat.name) : ref.category_id}</div>
                          {sub && <div className="text-slate-400">{isUrdu ? sub.name_ur : sub.name}</div>}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-[11px]">
                          {pub ? (
                            <div className={pub.is_active ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                              LIVE v{pub.version} ({pub.is_active ? 'PUBLISHED' : 'ARCHIVED'})
                            </div>
                          ) : (
                            <div className="text-amber-300">UNPUBLISHED</div>
                          )}
                          {hasOpenDraft && latest && (
                            <div className="text-sky-300">
                              OPEN v{latest.version}: {latest.workflow_status.toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-300">
                          <div>
                            PDF:{ref.allow_pdf_download !== false ? '✓' : '✕'} · Print:{ref.allow_print !== false ? '✓' : '✕'} · Save:
                            {ref.allow_saved_documents !== false ? '✓' : '✕'}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Pkgs:{ref.allowed_package_ids?.length || 'All'} · Vendors:{ref.allowed_vendor_ids?.length || 'All'}
                          </div>
                          {(() => {
                            const aud = formatItemShareSummary(pub || ref);
                            return (
                              <div className={`text-[10px] ${aud.cls}`}>
                                {isUrdu ? 'مرئیت:' : 'Share:'} {aud.label}
                              </div>
                            );
                          })()}
                        </td>
                        <td className="py-3 px-4 text-end">
                          <div className="inline-flex items-center gap-1.5 flex-wrap justify-end">
                            {hasOpenDraft && canWrite && (
                              <button
                                type="button"
                                onClick={() => handleOneClickPublishDraft(item.template_id, ref.title)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1 whitespace-nowrap"
                                title={isUrdu ? 'ڈرافٹ کو فوری لائیو شائع کریں' : 'Publish this draft live immediately'}
                              >
                                <Rocket className="w-3 h-3" />
                                <span>{isUrdu ? 'لائیو کریں' : 'Publish Live'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={!allowCatShare}
                              onClick={() => openShareTplModal(item.template_id, pub || ref, !pub)}
                              className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 disabled:opacity-40 text-sky-300 border border-sky-500/30 inline-flex items-center gap-1"
                              title={isUrdu ? 'شیئر و مرئیت کنٹرول' : 'Share & Audience Visibility'}
                            >
                              <Share2 className="w-3 h-3" />
                              <span>{isUrdu ? 'شیئر' : 'Share'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadTemplateBundle(item.template_id)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700"
                              title={isUrdu ? 'JSON فائل ڈاؤن لوڈ کریں (شیئر کے لیے)' : 'Download .json template file'}
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickPreviewRef(ref)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700"
                              title={isUrdu ? 'فوری پیش نظارہ' : 'Quick Preview'}
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenTemplateInWizard(item)}
                              className="px-2.5 py-1 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-500/30 font-semibold whitespace-nowrap"
                            >
                              {hasOpenDraft
                                ? isUrdu
                                  ? 'ڈرافٹ کھولیں'
                                  : 'Resume Draft'
                                : isUrdu
                                ? 'نیا ورژن بنائیں'
                                : 'New Version'}
                            </button>
                            <button
                              type="button"
                              disabled={!canWrite}
                              onClick={() => handleDuplicateTemplateToWizard(item.template_id)}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 border border-slate-700"
                              title={isUrdu ? 'ٹیمپلیٹ کلون کریں' : 'Clone / Duplicate Template'}
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setVersionModalTplId(item.template_id)}
                              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 inline-flex items-center gap-1 font-mono tabular-nums"
                              title="Version History"
                            >
                              <History className="w-3 h-3" />
                              <span>{item.allVersions.length}</span>
                            </button>
                            {hasOpenDraft && latest?.workflow_status === 'draft' && (
                              <button
                                type="button"
                                disabled={!canWrite}
                                onClick={() => handleDeleteTemplateDraft(latest.id, ref.title)}
                                className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-950/60 disabled:opacity-40 text-rose-400 border border-slate-700"
                                title={isUrdu ? 'ڈرافٹ حذف کریں' : 'Delete Draft'}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {pub && (
                              <>
                                <button
                                  type="button"
                                  disabled={!canWrite}
                                  onClick={() => openPermModal(pub)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 border border-slate-700 inline-flex items-center gap-1"
                                >
                                  <Lock className="w-3 h-3" />
                                  <span>{isUrdu ? 'اجازتیں' : 'Access'}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={!canWrite}
                                  onClick={() => {
                                    StorageService.archiveTemplate(pub.id, pub.is_active, currentUser);
                                    onRefreshAll();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-400 border border-slate-700"
                                >
                                  {pub.is_active ? 'Archive' : 'Restore'}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SUBTAB: CLAUSE LIBRARY EDITOR & CLOUD DISTRIBUTION                  */}
      {/* =================================================================== */}
      {subTab === 'clauses' && (
        <div className="space-y-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-300">
              {isUrdu
                ? 'یہاں شامل یا تبدیل کی گئی قانونی شقیں کلاؤڈ سنک آن ہونے پر تمام وینڈر ڈیوائسز پر اپڈیٹ ہو جائیں گی۔'
                : 'Add, edit, or delete legal clauses locally here, then Force-Push to overwrite vendor libraries across all devices.'}
            </span>
            <button
              type="button"
              disabled={!canWrite}
              onClick={handleResetClausesDefault}
              className="px-3 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 border border-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{isUrdu ? 'ڈیفالٹ بحال کریں' : 'Reset Defaults'}</span>
            </button>
          </div>
          <ClauseLibrary
            lang={lang}
            defaultPreviewLang={lang}
            showHeader={true}
            isAdminMode={true}
            canWrite={canWrite}
          />
        </div>
      )}

      {/* =================================================================== */}
      {/* SUBTAB 4: GENERATED DOCUMENTS ARCHIVE */}
      {/* =================================================================== */}
      {subTab === 'documents' && (
        <AdminDocumentHistory currentUser={currentUser} lang={lang} onRefreshAll={onRefreshAll} />
      )}

      {/* =================================================================== */}
      {/* SUBTAB 5: VENDOR CUSTOM TEMPLATE REQUEST QUEUE */}
      {/* =================================================================== */}
      {subTab === 'template_requests' && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FilePlus2 className="w-4 h-4 text-amber-400" />
                <span>{isUrdu ? 'وینڈرز کی کسٹم ٹیمپلیٹ درخواستیں' : 'Vendor Custom Template Requests Queue'}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {isUrdu
                  ? 'وینڈرز کی جانب سے نئے قانونی ٹیمپلیٹس بنانے کی درخواستوں کا جائزہ لیں اور اسٹیٹس اپ ڈیٹ کریں۔'
                  : 'Review new legal deed template requests submitted by chambers and notify vendors upon completion.'}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <select
                value={reqFilterStatus}
                onChange={(e) => setReqFilterStatus(e.target.value as 'all' | TemplateRequestStatus)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs"
              >
                <option value="all">{isUrdu ? 'تمام درخواستیں' : 'All Requests'}</option>
                <option value="pending">{isUrdu ? 'زیر التواء' : 'Pending'}</option>
                <option value="in_progress">{isUrdu ? 'زیر تیاری' : 'In Progress'}</option>
                <option value="completed">{isUrdu ? 'مکمل شدہ' : 'Completed'}</option>
                <option value="declined">{isUrdu ? 'مسترد' : 'Declined'}</option>
              </select>
              <button
                type="button"
                onClick={() => setTemplateRequests(StorageService.getTemplateRequests())}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold"
              >
                {isUrdu ? 'ریفریش' : 'Refresh'}
              </button>
            </div>
          </div>

          {(() => {
            const visibleReqs = templateRequests.filter(
              (r) => reqFilterStatus === 'all' || r.status === reqFilterStatus
            );
            if (visibleReqs.length === 0) {
              return (
                <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-800 rounded-xl">
                  {isUrdu ? 'اس وقت کوئی ٹیمپلیٹ درخواست موجود نہیں ہے۔' : 'No vendor template requests match the current filter.'}
                </div>
              );
            }
            return (
              <div className="space-y-3">
                {visibleReqs.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-white text-sm">{req.requested_title}</span>
                          {req.requested_title_ur && (
                            <span className="font-nastaleeq text-amber-300 text-sm">{req.requested_title_ur}</span>
                          )}
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                            {req.category_name} · {req.preferred_language.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">
                          {req.vendor_name} ({req.vendor_code || 'VENDOR'}) · {req.created_at.split('T')[0]}
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded font-mono text-[11px] font-bold uppercase ${
                          req.status === 'completed'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
                            : req.status === 'in_progress'
                            ? 'bg-sky-950 text-sky-300 border border-sky-700/50'
                            : req.status === 'declined'
                            ? 'bg-rose-950 text-rose-300 border border-rose-700/50'
                            : 'bg-amber-950 text-amber-300 border border-amber-700/50'
                        }`}
                      >
                        {req.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-slate-300 bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 leading-relaxed whitespace-pre-wrap">
                      {req.sample_clauses_or_notes}
                    </p>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={reqAdminNotes[req.id] ?? req.admin_notes ?? ''}
                        onChange={(e) =>
                          setReqAdminNotes((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder={isUrdu ? 'ایڈمن نوٹ یا ہدایت لکھیں...' : 'Admin note for vendor...'}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs"
                      />
                      <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                        <button
                          type="button"
                          disabled={!canWrite}
                          onClick={() => {
                            StorageService.updateTemplateRequestStatus(
                              req.id,
                              'in_progress',
                              reqAdminNotes[req.id] ?? req.admin_notes ?? '',
                              currentUser.full_name
                            );
                            setTemplateRequests(StorageService.getTemplateRequests());
                            onRefreshAll();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-700 hover:bg-sky-600 disabled:opacity-40 text-white font-semibold text-[11px]"
                        >
                          {isUrdu ? 'زیر تیاری' : 'In Progress'}
                        </button>
                        <button
                          type="button"
                          disabled={!canWrite}
                          onClick={() => {
                            StorageService.updateTemplateRequestStatus(
                              req.id,
                              'completed',
                              reqAdminNotes[req.id] ?? req.admin_notes ?? '',
                              currentUser.full_name
                            );
                            setTemplateRequests(StorageService.getTemplateRequests());
                            onRefreshAll();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-semibold text-[11px]"
                        >
                          {isUrdu ? 'مکمل و شائع' : 'Complete & Ready'}
                        </button>
                        <button
                          type="button"
                          disabled={!canWrite}
                          onClick={() => {
                            StorageService.updateTemplateRequestStatus(
                              req.id,
                              'declined',
                              reqAdminNotes[req.id] ?? req.admin_notes ?? '',
                              currentUser.full_name
                            );
                            setTemplateRequests(StorageService.getTemplateRequests());
                            onRefreshAll();
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-white font-semibold text-[11px]"
                        >
                          {isUrdu ? 'مسترد' : 'Decline'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: 11-STEP DEED TEMPLATE BUILDER WIZARD */}
      {/* =================================================================== */}
      {wizardOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Wizard Top Header */}
            <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-[11px] font-mono text-amber-400 font-bold uppercase">
                  11-Step Deed Builder · Status: {wizStatus.toUpperCase()} {wizTemplateId ? `· ${wizTemplateId}` : ''}
                </div>
                <h3 className="text-sm font-bold text-white font-serif">
                  {wizTitle || (isUrdu ? 'نیا قانونی مسودہ ٹیمپلیٹ' : 'New Deed Template Draft')}
                </h3>
              </div>
              <button type="button" onClick={() => setWizardOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* 11-Step Stepper Bar */}
            <div className="px-4 py-2.5 bg-slate-950/70 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px] shrink-0">
              {WIZARD_STEPS.map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setWizardStep(s.step)}
                  className={`px-2.5 py-1 rounded-lg font-mono whitespace-nowrap transition-colors ${
                    wizardStep === s.step
                      ? 'bg-amber-400 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {s.step}. {isUrdu ? s.labelUr : s.labelEn}
                </button>
              ))}
            </div>

            {wizNotice && (
              <div
                className={`mx-5 mt-3 p-3 rounded-lg border text-xs flex items-center justify-between ${
                  wizNotice.ok
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-700 text-rose-200'
                }`}
              >
                <span>{wizNotice.text}</span>
                <button type="button" onClick={() => setWizNotice(null)}>
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Wizard Body */}
            <div className="p-5 overflow-y-auto flex-1 text-xs space-y-4">
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">Step 1 · Select Deed Category</h4>
                    {allowCatCreate && (
                      <button
                        type="button"
                        onClick={() => setQuickCatOpen((o) => !o)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-500/30 font-semibold inline-flex items-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'نیا زمرہ یہیں بنائیں' : 'Quick Category Maker'}</span>
                      </button>
                    )}
                  </div>

                  {quickCatOpen && (
                    <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/40 space-y-3">
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={quickCatConcept}
                          onChange={(e) => setQuickCatConcept(e.target.value)}
                          placeholder="AI topic hint e.g. Freelance Agreements, Property Bayana..."
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
                        />
                        <button
                          type="button"
                          disabled={quickCatAiLoading || !quickCatConcept.trim()}
                          onClick={handleQuickCatAiAssist}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold inline-flex items-center gap-1.5 shrink-0"
                        >
                          {quickCatAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>AI Fill</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={quickCatName}
                          onChange={(e) => setQuickCatName(e.target.value)}
                          placeholder="Category English Name *"
                          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
                        />
                        <input
                          type="text"
                          dir="rtl"
                          value={quickCatNameUr}
                          onChange={(e) => setQuickCatNameUr(e.target.value)}
                          placeholder="زمرے کا اردو نام"
                          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-nastaleeq"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <select
                            value={quickCatIcon}
                            onChange={(e) => setQuickCatIcon(e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                          >
                            {AVAILABLE_ICONS.map((ic) => (
                              <option key={ic.name} value={ic.name}>
                                {ic.name}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-1">
                            {CATEGORY_ACCENTS.map((a) => (
                              <button
                                key={a.id}
                                type="button"
                                onClick={() => setQuickCatAccent(a.id)}
                                className={`w-5 h-5 rounded ${a.swatchClass} ${
                                  quickCatAccent === a.id ? 'ring-2 ring-white' : 'opacity-50'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!quickCatName.trim()}
                          onClick={handleQuickCreateCategoryInWizard}
                          className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold"
                        >
                          Create & Select
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {categories.map((c) => {
                      const accent = getCategoryAccentClasses(c.accent_color);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setWizCatId(c.id);
                            const child = subcategories.find((s) => s.category_id === c.id);
                            if (child) setWizSubId(child.id);
                          }}
                          className={`p-3 rounded-xl border text-start transition-colors flex items-center gap-3 ${
                            wizCatId === c.id
                              ? 'bg-amber-400/15 border-amber-400 text-white'
                              : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {(() => {
                            const visualUrl = getCategoryImageUrl(c);
                            return (
                              <div
                                className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden ${
                                  visualUrl ? 'border-slate-700 bg-slate-950' : accent.iconBoxClass
                                }`}
                              >
                                {visualUrl
                                  ? renderCategoryIcon(c.icon, 'w-full h-full object-cover', visualUrl)
                                  : renderCategoryIcon(c.icon, 'w-4 h-4')}
                              </div>
                            );
                          })()}
                          <div className="min-w-0">
                            <div className="font-bold truncate">{c.name}</div>
                            <div className="text-amber-300 font-nastaleeq truncate">{c.name_ur}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">
                      {isUrdu ? 'مرحلہ 2 · براہِ راست کیٹیگری فائلیں' : 'Step 2 · Direct Category Placement'}
                    </h4>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-2">
                    <p>
                      {isUrdu
                        ? 'ذیلی زمرے (Sub-Categories) ختم کر دیے گئے ہیں۔ یہ فائل براہِ راست منتخب کیٹیگری (1 تا 9) کے اندر محفوظ ہوگی۔'
                        : 'Sub-categories are disabled. This template will be placed directly inside your selected Main Category (1–9).'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setWizSubId('');
                        setWizardStep(3);
                      }}
                      className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold"
                    >
                      {isUrdu ? 'اگلا مرحلہ: فارمز شامل کریں →' : 'Continue to Step 3: Attach Forms →'}
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="space-y-2.5">
                      <h4 className="font-bold text-white text-sm">Step 3 · Attach Pre-Built Form Modules</h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {preBuiltForms
                          .filter((f) => f.is_active)
                          .map((f) => (
                            <div
                              key={f.id}
                              className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                            >
                              <div>
                                <div className="font-semibold text-white">
                                  {f.title} ({f.title_ur})
                                </div>
                                <div className="text-[11px] font-mono text-slate-400">
                                  {f.code} · {f.fields.length} fields
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => addPreBuiltInstanceToWizard(f)}
                                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold shrink-0"
                              >
                                + Attach
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="font-bold text-white text-sm">
                        Attached Modules & Repeat Counts ({expandedWizardFields.length} total fields)
                      </h4>
                      {wizInstances.length === 0 ? (
                        <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
                          No pre-built forms attached yet. Click + Attach on the left or create custom dynamic fields below.
                        </div>
                      ) : (
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                          {wizInstances.map((inst, idx) => {
                            const def = preBuiltForms.find((f) => f.id === inst.form_id);
                            return (
                              <div
                                key={inst.id}
                                className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="font-semibold text-white truncate">{def?.title || inst.custom_label}</div>
                                  <div className="text-[11px] font-mono text-slate-400">Repeat Count (1-10)</div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <input
                                    type="number"
                                    min={1}
                                    max={10}
                                    value={inst.repeat_count}
                                    onChange={(e) => {
                                      const val = Math.max(1, Math.min(10, Number(e.target.value)));
                                      setWizInstances((prev) =>
                                        prev.map((x, i) => (i === idx ? { ...x, repeat_count: val } : x))
                                      );
                                    }}
                                    className="w-14 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white font-mono"
                                  />
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() =>
                                      setWizInstances((prev) => {
                                        const copy = [...prev];
                                        [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                        return copy;
                                      })
                                    }
                                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === wizInstances.length - 1}
                                    onClick={() =>
                                      setWizInstances((prev) => {
                                        const copy = [...prev];
                                        [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                        return copy;
                                      })
                                    }
                                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setWizInstances((prev) => prev.filter((_, i) => i !== idx))}
                                    className="p-1 text-rose-400 hover:text-rose-300"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Attached Person / Persons Repeatable Data Form Configurator */}
                  <PersonFormConfigCard
                    config={wizPersonConfig}
                    onChange={setWizPersonConfig}
                    onInsertPlaceholder={(key) => {
                      insertPlaceholderAtCursor(key);
                      setWizardStep(4);
                    }}
                    isUrdu={isUrdu}
                  />

                  {/* Custom Dynamic Fields Maker */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-bold text-amber-300">
                          {isUrdu ? `کسٹم ڈائنامک فیلڈز میکر (${wizExtraFields.length})` : `Custom Dynamic Fields Maker (${wizExtraFields.length})`}
                        </h5>
                        <p className="text-[11px] text-slate-400">
                          Add standalone deed-specific placeholders beyond pre-built party/asset modules.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={newFldKey}
                        onChange={(e) => setNewFldKey(e.target.value)}
                        placeholder="placeholder_key"
                        className="sm:col-span-3 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                      />
                      <input
                        type="text"
                        value={newFldLabel}
                        onChange={(e) => setNewFldLabel(e.target.value)}
                        placeholder="English Label"
                        className="sm:col-span-3 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={newFldLabelUr}
                        onChange={(e) => setNewFldLabelUr(e.target.value)}
                        placeholder="اردو لیبل"
                        className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-nastaleeq"
                      />
                      <select
                        value={newFldType}
                        onChange={(e) => setNewFldType(e.target.value as FormField['field_type'])}
                        className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white"
                      >
                        <option value="short_text">short_text</option>
                        <option value="long_text">long_text</option>
                        <option value="name">name</option>
                        <option value="father_name">father_name</option>
                        <option value="cnic">cnic</option>
                        <option value="mobile">mobile</option>
                        <option value="address">address</option>
                        <option value="date">date</option>
                        <option value="amount">amount</option>
                        <option value="dropdown">dropdown</option>
                        <option value="radio">radio</option>
                        <option value="checkbox">checkbox</option>
                      </select>
                      <button
                        type="button"
                        disabled={!newFldKey.trim()}
                        onClick={() => handleAddCustomFieldToWizard()}
                        className="sm:col-span-2 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold"
                      >
                        + Add Field
                      </button>
                    </div>

                    {(newFldType === 'dropdown' || newFldType === 'radio') && (
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={newFldOptions}
                          onChange={(e) => setNewFldOptions(e.target.value)}
                          placeholder="Comma-separated options e.g. Cash, Bank Transfer, Cheque"
                          className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                        />
                        <label className="flex items-center gap-1.5 text-slate-300 shrink-0">
                          <input
                            type="checkbox"
                            checked={newFldRequired}
                            onChange={(e) => setNewFldRequired(e.target.checked)}
                          />
                          <span>Required</span>
                        </label>
                      </div>
                    )}

                    {wizExtraFields.length > 0 && (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
                        {wizExtraFields.map((fld, fIdx) => (
                          <div
                            key={fld.id || fld.placeholder_key}
                            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-amber-300">{`{{${fld.placeholder_key}}}`}</span>
                              <span className="text-white font-medium">{fld.label}</span>
                              <span className="text-slate-400 font-nastaleeq">{fld.label_ur}</span>
                              <span className="text-[10px] font-mono text-slate-500">
                                · {fld.field_type} {fld.required ? '· required' : ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={fIdx === 0}
                                onClick={() =>
                                  setWizExtraFields((prev) => {
                                    const copy = [...prev];
                                    [copy[fIdx - 1], copy[fIdx]] = [copy[fIdx], copy[fIdx - 1]];
                                    return copy;
                                  })
                                }
                                className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={fIdx === wizExtraFields.length - 1}
                                onClick={() =>
                                  setWizExtraFields((prev) => {
                                    const copy = [...prev];
                                    [copy[fIdx], copy[fIdx + 1]] = [copy[fIdx + 1], copy[fIdx]];
                                    return copy;
                                  })
                                }
                                className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setWizExtraFields((prev) => prev.filter((_, i) => i !== fIdx))}
                                className="p-1 text-rose-400 hover:text-rose-300"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {wizardStep === 4 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-bold text-white text-sm">
                      Step 4 · Compose Legal Draft Body & Click-to-Insert Mapped Placeholders
                    </h4>
                    <div className="text-[11px] font-mono tabular-nums text-slate-400">
                      <span className="text-emerald-400 font-semibold">{placeholderHealth.matchedCount}</span> mapped ·{' '}
                      <span className={placeholderHealth.missingInFields.length > 0 ? 'text-rose-400 font-bold' : 'text-slate-400'}>
                        {placeholderHealth.missingInFields.length}
                      </span>{' '}
                      unmapped
                    </div>
                  </div>

                  {/* AI Bilingual Draft & Translation Bar */}
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={wizAiPrompt}
                      onChange={(e) => setWizAiPrompt(e.target.value)}
                      placeholder={
                        isUrdu
                          ? 'AI کے لیے مختصر نکات (اختیاری) مثلاً: دو گواہان، 11 ماہ کا کرایہ، سیکیورٹی ایڈوانس...'
                          : 'Optional AI points e.g. 11-month private tenancy, refundable deposit, two witnesses...'
                      }
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={wizAiLoading}
                        onClick={() => handleWizAiHelper('generate')}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        {wizAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>{isUrdu ? 'AI مسودہ بنائیں' : 'AI Draft Clauses'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={wizAiLoading || !wizBody.trim()}
                        onClick={() => handleWizAiHelper('translate')}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 border border-slate-700 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Languages className="w-3.5 h-3.5" />
                        <span>{wizLang === 'ur' ? 'Translate → UR' : 'Translate → EN'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    {wizPersonConfig.enabled && (
                      <>
                        <button
                          type="button"
                          onClick={() => insertPlaceholderAtCursor('persons_details')}
                          title={isUrdu ? 'تمام شامل شدہ افراد کا مکمل بلاک درج کریں' : 'Insert formatted Persons Details block'}
                          className="px-2 py-1 rounded bg-emerald-950 hover:bg-emerald-500 hover:text-slate-950 border border-emerald-600/60 font-mono text-[11px] text-emerald-300 transition-colors"
                        >
                          + {`{{persons_details}}`}
                        </button>
                        <button
                          type="button"
                          onClick={() => insertPlaceholderAtCursor('persons_count')}
                          title={isUrdu ? 'کل افراد کی تعداد' : 'Total number of persons'}
                          className="px-2 py-1 rounded bg-emerald-950 hover:bg-emerald-500 hover:text-slate-950 border border-emerald-600/60 font-mono text-[11px] text-emerald-300 transition-colors"
                        >
                          + {`{{persons_count}}`}
                        </button>
                      </>
                    )}
                    {expandedWizardFields.map((fld) => (
                      <button
                        key={fld.placeholder_key}
                        type="button"
                        onClick={() => insertPlaceholderAtCursor(fld.placeholder_key)}
                        title={`${fld.label} (${fld.label_ur})`}
                        className="px-2 py-1 rounded bg-slate-900 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 font-mono text-[11px] text-amber-300 transition-colors"
                      >
                        + {`{{${fld.placeholder_key}}}`}
                      </button>
                    ))}
                  </div>

                  <textarea
                    ref={bodyTextareaRef}
                    rows={11}
                    dir={wizLang === 'ur' ? 'rtl' : 'ltr'}
                    value={wizBody}
                    onChange={(e) => setWizBody(e.target.value)}
                    placeholder="Write fixed legal text and click placeholder chips above to insert dynamic fields..."
                    className={`w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-white leading-relaxed ${
                      wizLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                    }`}
                  />

                  {/* Placeholder Health Inspector */}
                  {placeholderHealth.missingInFields.length > 0 ? (
                    <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-700/60 space-y-2">
                      <div className="text-[11px] font-bold text-rose-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isUrdu
                            ? 'متن میں موجود درج ذیل پلیس ہولڈرز ابھی کسی فیلڈ سے منسلک نہیں:'
                            : 'Unmapped {{placeholders}} detected in body text — add custom fields in 1 click:'}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {placeholderHealth.missingInFields.map((key) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleAddCustomFieldToWizard(key)}
                            className="px-2.5 py-1 rounded-lg bg-rose-900/60 hover:bg-emerald-600 text-white border border-rose-600/50 hover:border-emerald-500 font-mono text-[11px] transition-colors"
                          >
                            + Add Field for {`{{${key}}}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    wizBody.trim() && (
                      <div className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-mono">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>All placeholders in draft body are mapped cleanly to form fields.</span>
                      </div>
                    )
                  )}
                </div>
              )}

              {wizardStep === 5 && (
                <div className="space-y-4">
                  <h4 className="font-bold text-white text-sm">Step 5 · Language, Bilingual Titles & Version Notes</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-slate-300 block mb-1">Document Language</label>
                      <select
                        value={wizLang}
                        onChange={(e) => setWizLang(e.target.value as 'ur' | 'en')}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                      >
                        <option value="ur">Urdu (RTL)</option>
                        <option value="en">English (LTR)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1">Title (English) *</label>
                      <input
                        type="text"
                        required
                        value={wizTitle}
                        onChange={(e) => setWizTitle(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1">Title (Urdu) *</label>
                      <input
                        type="text"
                        dir="rtl"
                        value={wizTitleUr}
                        onChange={(e) => setWizTitleUr(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-nastaleeq"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-300 block mb-1">Description (English)</label>
                      <input
                        type="text"
                        value={wizDesc}
                        onChange={(e) => setWizDesc(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1">Description (Urdu)</label>
                      <input
                        type="text"
                        dir="rtl"
                        value={wizDescUr}
                        onChange={(e) => setWizDescUr(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-slate-300 block mb-1">Version Change Summary</label>
                    <input
                      type="text"
                      value={wizChangeSummary}
                      onChange={(e) => setWizChangeSummary(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>
              )}

              {wizardStep === 6 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-white text-sm">Step 6 · Live Render Preview</h4>
                  <div
                    dir={wizLang === 'ur' ? 'rtl' : 'ltr'}
                    className={`p-5 rounded-xl bg-white text-slate-900 whitespace-pre-wrap leading-loose border border-slate-300 ${
                      wizLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                    }`}
                  >
                    {renderedPreviewText || (isUrdu ? 'کوئی متن درج نہیں کیا گیا۔' : 'No legal text entered yet.')}
                  </div>
                </div>
              )}

              {wizardStep === 7 && (
                <div className="space-y-4">
                  <h4 className="font-bold text-white text-sm">Step 7 · Save as Draft (Safe Non-Publishing Save)</h4>
                  <p className="text-slate-300">
                    Saving stores an isolated draft version inside Version History. Live vendors continue using the existing published version until explicit approval & publishing in Steps 9–10.
                  </p>
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={handleWizardSaveDraft}
                    className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold"
                  >
                    {isUrdu ? 'بطور ڈرافٹ محفوظ کریں' : 'Save Draft Version'}
                  </button>
                </div>
              )}

              {wizardStep === 8 && (
                <div className="space-y-4">
                  <h4 className="font-bold text-white text-sm">Step 8 · Submit Draft for Review</h4>
                  <textarea
                    rows={3}
                    value={wizReviewNotes}
                    onChange={(e) => setWizReviewNotes(e.target.value)}
                    placeholder="Optional notes for reviewer..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-white"
                  />
                  <button
                    type="button"
                    disabled={!canWrite || wizStatus !== 'draft'}
                    onClick={handleWizardSubmitReview}
                    className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit for Review (In Review)</span>
                  </button>
                </div>
              )}

              {wizardStep === 9 && (
                <div className="space-y-4">
                  <h4 className="font-bold text-white text-sm">Step 9 · Approve Reviewed Draft</h4>
                  <p className="text-slate-300">Current workflow state: <strong className="font-mono text-amber-300">{wizStatus.toUpperCase()}</strong></p>
                  <button
                    type="button"
                    disabled={!canWrite || !wizVersionId || (wizStatus !== 'in_review' && wizStatus !== 'draft')}
                    onClick={handleWizardApprove}
                    className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Approve Draft</span>
                  </button>
                </div>
              )}

              {wizardStep === 10 && (
                <div className="space-y-4">
                  <h4 className="font-bold text-white text-sm">
                    {isUrdu ? 'مرحلہ 10 · لائیو شائع اور شیئر کریں' : 'Step 10 · Publish Live & Configure Sharing'}
                  </h4>
                  <p className="text-slate-300">
                    {isUrdu
                      ? 'آپ نیچے دی گئی شیئرنگ ترتیبات منتخب کر کے ایک کلک میں فوری طور پر لائیو شائع و شیئر کر سکتے ہیں، یا صرف منظور شدہ ڈرافٹ شائع کریں۔'
                      : 'Configure who sees this template after login, set output permissions, and either publish an approved draft or 1-click approve, publish & share immediately.'}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                    <label className="flex items-center gap-2 cursor-pointer text-white">
                      <input type="checkbox" checked={wizShareNormal} onChange={(e) => setWizShareNormal(e.target.checked)} />
                      <span>{isUrdu ? 'عام صارفین کے ساتھ شیئر کریں' : 'Share with Normal Users'}</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-white">
                      <input type="checkbox" checked={wizShareVendors} onChange={(e) => setWizShareVendors(e.target.checked)} />
                      <span>{isUrdu ? 'رجسٹرڈ وینڈرز کے ساتھ شیئر کریں' : 'Share with Registered Vendors'}</span>
                    </label>
                    <div className="flex items-center gap-3 flex-wrap">
                      <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={wizAllowPdf} onChange={(e) => setWizAllowPdf(e.target.checked)} />
                        <span>PDF</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={wizAllowPrint} onChange={(e) => setWizAllowPrint(e.target.checked)} />
                        <span>Print</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer">
                        <input type="checkbox" checked={wizAllowSave} onChange={(e) => setWizAllowSave(e.target.checked)} />
                        <span>Save</span>
                      </label>
                    </div>
                    <div>
                      <input
                        type="number"
                        min={0}
                        value={wizNormalFeePkr}
                        onChange={(e) => setWizNormalFeePkr(e.target.value)}
                        placeholder={isUrdu ? 'عام صارف فیس PKR (اختیاری)' : 'Normal User Fee PKR (optional)'}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {wizStatus === 'approved' && (
                      <button
                        type="button"
                        disabled={!canWrite || !wizVersionId}
                        onClick={handleWizardPublish}
                        className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold inline-flex items-center gap-1.5"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'منظور شدہ ڈرافٹ شائع کریں' : 'Publish Approved Draft'}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!canWrite}
                      onClick={handleWizardOneClickPublishAndShare}
                      className="px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isUrdu ? '1-کلک منظور، لائیو اور شیئر کریں' : '1-Click Approve, Publish Live & Share'}</span>
                    </button>
                  </div>
                </div>
              )}

              {wizardStep === 11 && (
                <div className="space-y-3">
                  <h4 className="font-bold text-white text-sm">Step 11 · Template Version History & Restore</h4>
                  {wizTemplateId ? (
                    <div className="space-y-2">
                      {StorageService.getTemplateVersions(wizTemplateId).map((ver) => (
                        <div
                          key={ver.id}
                          className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
                        >
                          <div>
                            <div className="font-mono font-bold text-white">
                              v{ver.version} · <span className="text-amber-300 uppercase">{ver.workflow_status}</span>
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {ver.change_summary || 'Snapshot'} · By {ver.created_by} · {ver.created_at.slice(0, 10)}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={!canWrite}
                            onClick={() => handleRestoreVersion(ver.id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 inline-flex items-center gap-1"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore as Draft</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-slate-400">Save the draft first to inspect version history.</div>
                  )}
                </div>
              )}
            </div>

            {/* Wizard Footer Navigation */}
            <div className="p-4 border-t border-slate-800 flex items-center justify-between gap-3 bg-slate-950/60 shrink-0 text-xs">
              <button
                type="button"
                disabled={wizardStep <= 1}
                onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 font-semibold"
              >
                {isUrdu ? 'پچھلا مرحلہ' : 'Previous'}
              </button>
              <div className="flex items-center gap-2">
                {canWrite && wizardStep <= 7 && (
                  <button
                    type="button"
                    onClick={handleWizardSaveDraft}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-bold"
                  >
                    {isUrdu ? 'ڈرافٹ محفوظ' : 'Save Draft'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={wizardStep >= 11}
                  onClick={() => setWizardStep((s) => Math.min(11, s + 1))}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold"
                >
                  {isUrdu ? 'اگلا مرحلہ' : 'Next Step'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: VERSION HISTORY STANDALONE */}
      {/* =================================================================== */}
      {versionModalTplId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'ٹیمپلیٹ ورژن ہسٹری' : 'Template Version History'} · {versionModalTplId}
              </h3>
              <button type="button" onClick={() => setVersionModalTplId(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-2.5 text-xs">
              {StorageService.getTemplateVersions(versionModalTplId).map((ver) => (
                <div
                  key={ver.id}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-mono font-bold text-white">
                      v{ver.version} · <span className="text-amber-300 uppercase">{ver.workflow_status}</span>
                    </div>
                    <div className="text-slate-300">{ver.title}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {ver.change_summary} · By {ver.created_by} · {ver.created_at.slice(0, 10)}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => handleRestoreVersion(ver.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 font-semibold shrink-0"
                  >
                    Restore as Draft
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: DEED TEMPLATE PERMISSIONS */}
      {/* =================================================================== */}
      {permTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? 'دستاویز ٹیمپلیٹ اجازتیں' : 'Deed Access & Output Permissions'} · {permTemplate.title}
              </h3>
              <button type="button" onClick={() => setPermTemplate(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSavePermissions} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Main Category (1–9)</label>
                  <select
                    value={permCatId}
                    onChange={(e) => {
                      setPermCatId(e.target.value);
                      setPermSubId('');
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.name_ur})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input type="checkbox" checked={permPdf} onChange={(e) => setPermPdf(e.target.checked)} />
                  <span>PDF Download</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input type="checkbox" checked={permPrint} onChange={(e) => setPermPrint(e.target.checked)} />
                  <span>Printing</span>
                </label>
                <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input type="checkbox" checked={permSaved} onChange={(e) => setPermSaved(e.target.checked)} />
                  <span>Save Draft</span>
                </label>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-mono text-amber-400 font-bold uppercase">
                  Allowed Packages (Empty = All Eligible Packages)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {packages.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={permPkgIds.includes(p.id)}
                        onChange={() =>
                          setPermPkgIds((prev) => (prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]))
                        }
                      />
                      <span>{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-mono text-sky-400 font-bold uppercase">
                  Restrict to Specific Vendors (Empty = All Vendors)
                </div>
                <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                  {vendors.map((v) => (
                    <label key={v.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={permVendorIds.includes(v.id)}
                        onChange={() =>
                          setPermVendorIds((prev) =>
                            prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]
                          )
                        }
                      />
                      <span className="truncate">{v.full_name} ({v.vendor_code})</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setPermTemplate(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold">
                  Save Template Permissions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: CREATE / EDIT PRE-BUILT FORM */}
      {/* =================================================================== */}
      {pbfModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {editingPbf ? 'Edit Pre-Built Form Module' : 'Create Pre-Built Form Module'}
              </h3>
              <button type="button" onClick={() => setPbfModalOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSavePbf} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Prefix Code *</label>
                  <input
                    type="text"
                    required
                    value={pbfCode}
                    onChange={(e) => setPbfCode(e.target.value)}
                    placeholder="e.g. guarantor"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={pbfTitle}
                    onChange={(e) => setPbfTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Title (Urdu) *</label>
                  <input
                    type="text"
                    required
                    dir="rtl"
                    value={pbfTitleUr}
                    onChange={(e) => setPbfTitleUr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-nastaleeq"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={pbfRepeatable} onChange={(e) => setPbfRepeatable(e.target.checked)} />
                  <span>Repeatable Multi-Party Module</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={pbfActive} onChange={(e) => setPbfActive(e.target.checked)} />
                  <span>Active</span>
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-300 uppercase font-mono text-[11px]">Module Fields</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const now = Date.now();
                        setPbfFields([
                          { id: `fld-${now}-1`, placeholder_key: 'full_name', label: 'Full Name', label_ur: 'مکمل نام', field_type: 'name', required: true },
                          { id: `fld-${now}-2`, placeholder_key: 'father_name', label: 'Father / Husband Name', label_ur: 'ولدیت / زوجیت', field_type: 'father_name', required: true },
                          { id: `fld-${now}-3`, placeholder_key: 'cnic', label: 'CNIC Number', label_ur: 'شناختی کارڈ نمبر', field_type: 'cnic', required: true },
                          { id: `fld-${now}-4`, placeholder_key: 'mobile', label: 'Mobile Number', label_ur: 'موبائل نمبر', field_type: 'mobile', required: false },
                          { id: `fld-${now}-5`, placeholder_key: 'address', label: 'Residential Address', label_ur: 'مکمل رہائشی پتہ', field_type: 'address', required: true },
                        ]);
                      }}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 font-semibold border border-slate-700"
                    >
                      {isUrdu ? 'شخص کے معیاری خانے لوڈ کریں' : 'Load Person Preset Fields'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPbfFields((prev) => [
                          ...prev,
                          {
                            id: `fld-${Date.now()}-${prev.length + 1}`,
                            placeholder_key: `field_${prev.length + 1}`,
                            label: 'New Field',
                            label_ur: 'نیا خانہ',
                            field_type: 'short_text',
                            required: false,
                          },
                        ])
                      }
                      className="px-2.5 py-1 rounded bg-slate-800 text-emerald-300 font-semibold"
                    >
                      + Add Field
                    </button>
                  </div>
                </div>
                {pbfFields.map((fld, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-950 p-2 rounded-lg border border-slate-800">
                    <input
                      type="text"
                      value={fld.placeholder_key}
                      onChange={(e) =>
                        setPbfFields((prev) => prev.map((x, i) => (i === idx ? { ...x, placeholder_key: e.target.value } : x)))
                      }
                      placeholder="key"
                      className="col-span-3 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white font-mono"
                    />
                    <input
                      type="text"
                      value={fld.label}
                      onChange={(e) =>
                        setPbfFields((prev) => prev.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))
                      }
                      placeholder="English label"
                      className="col-span-3 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={fld.label_ur}
                      onChange={(e) =>
                        setPbfFields((prev) => prev.map((x, i) => (i === idx ? { ...x, label_ur: e.target.value } : x)))
                      }
                      placeholder="اردو نام"
                      className="col-span-3 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white font-urdu"
                    />
                    <select
                      value={fld.field_type}
                      onChange={(e) =>
                        setPbfFields((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, field_type: e.target.value as any } : x))
                        )
                      }
                      className="col-span-2 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-white"
                    >
                      <option value="short_text">short_text</option>
                      <option value="name">name</option>
                      <option value="father_name">father_name</option>
                      <option value="cnic">cnic</option>
                      <option value="mobile">mobile</option>
                      <option value="address">address</option>
                      <option value="date">date</option>
                      <option value="amount">amount</option>
                      <option value="long_text">long_text</option>
                      <option value="dropdown">dropdown</option>
                      <option value="radio">radio</option>
                      <option value="checkbox">checkbox</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setPbfFields((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 text-rose-400 hover:text-rose-300 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setPbfModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold">
                  Save Pre-Built Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: ADD / EDIT SUBCATEGORY */}
      {/* =================================================================== */}
      {subModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {editingSub ? 'Edit Sub-Category' : 'Create Sub-Category'}
              </h3>
              <button type="button" onClick={() => setSubModalOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSub} className="p-5 space-y-3 text-xs">
              <div>
                <label className="text-slate-300 block mb-1">Parent Category</label>
                <select
                  required
                  value={subParentId}
                  onChange={(e) => setSubParentId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.name_ur})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Sub-Category Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Sub-Category Name (Urdu) *</label>
                  <input
                    type="text"
                    required
                    dir="rtl"
                    value={subNameUr}
                    onChange={(e) => setSubNameUr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-nastaleeq"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Description (English)</label>
                  <input
                    type="text"
                    value={subDesc}
                    onChange={(e) => setSubDesc(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Description (Urdu)</label>
                  <input
                    type="text"
                    dir="rtl"
                    value={subDescUr}
                    onChange={(e) => setSubDescUr(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 items-center">
                <div>
                  <label className="text-slate-300 block mb-1">Icon</label>
                  <select
                    value={subIcon}
                    onChange={(e) => setSubIcon(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                  >
                    {AVAILABLE_ICONS.map((ic) => (
                      <option key={ic.name} value={ic.name}>
                        {ic.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Sort Order</label>
                  <input
                    type="number"
                    min={1}
                    value={subOrder}
                    onChange={(e) => setSubOrder(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono"
                  />
                </div>
                <label className="flex items-center gap-2 pt-4 cursor-pointer">
                  <input type="checkbox" checked={subActive} onChange={(e) => setSubActive(e.target.checked)} />
                  <span>Active</span>
                </label>
              </div>
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setSubModalOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold">
                  Save Sub-Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: READ-ONLY QUICK TEMPLATE PREVIEW */}
      {/* =================================================================== */}
      {quickPreviewRef && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-amber-400 uppercase">
                  Quick Preview · {quickPreviewRef.language.toUpperCase()} · v{quickPreviewRef.version} · {quickPreviewRef.fields.length} Fields
                </div>
                <h3 className="text-sm font-bold text-white font-serif">{quickPreviewRef.title}</h3>
                <div className="text-xs text-amber-300 font-nastaleeq">{quickPreviewRef.title_ur}</div>
              </div>
              <button
                type="button"
                onClick={() => setQuickPreviewRef(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {quickPreviewRef.fields.map((fld) => (
                  <span
                    key={fld.placeholder_key}
                    className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 font-mono text-[10px] text-sky-300"
                  >
                    {`{{${fld.placeholder_key}}}`}
                  </span>
                ))}
              </div>
              <div
                dir={quickPreviewRef.language === 'ur' ? 'rtl' : 'ltr'}
                className={`p-5 rounded-xl bg-white text-slate-900 whitespace-pre-wrap leading-loose border border-slate-300 ${
                  quickPreviewRef.language === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                }`}
              >
                {quickPreviewRef.fixed_legal_text}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: SUB-CATEGORY SHARE & AUDIENCE VISIBILITY */}
      {/* =================================================================== */}
      {shareSubTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-sky-500/40 rounded-xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-sky-400" />
                  <span>{isUrdu ? 'ذیلی زمرہ شیئرنگ کنٹرول' : 'Sub-Category Share & Audience Control'}</span>
                </h3>
                <div className="text-[11px] font-mono text-slate-400">
                  {shareSubTarget.name} · {shareSubTarget.name_ur}
                </div>
              </div>
              <button type="button" onClick={() => setShareSubTarget(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSubShare} className="p-5 overflow-y-auto space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-[11px] text-slate-400">
                {isUrdu
                  ? 'لاگ اِن سے پہلے فرنٹ پیج پر کوئی ذیلی زمرہ نظر نہیں آتا۔'
                  : 'Hidden before sign-in on front page; visible post-login to:'}
              </div>
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={subShareNormal}
                  onChange={(e) => setSubShareNormal(e.target.checked)}
                />
                <span className="text-white">
                  {isUrdu ? 'عام رجسٹرڈ صارفین (Aam Users)' : 'Normal Registered Users'}
                </span>
              </label>
              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={subShareVendors}
                  onChange={(e) => setSubShareVendors(e.target.checked)}
                />
                <span className="text-white">
                  {isUrdu ? 'رجسٹرڈ وینڈرز (Vendors)' : 'Registered Vendors'}
                </span>
              </label>

              {subShareVendors && vendors.length > 0 && (
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-mono text-sky-300 uppercase font-bold">
                    {isUrdu ? 'مخصوص وینڈرز (خالی = سب)' : 'Restrict to Specific Vendors (Empty = All)'}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                    {vendors.map((v) => (
                      <label
                        key={v.id}
                        className="flex items-center gap-2 p-1.5 rounded bg-slate-900 border border-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={subShareVendorIds.includes(v.id)}
                          onChange={() =>
                            setSubShareVendorIds((prev) =>
                              prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]
                            )
                          }
                        />
                        <span className="truncate text-slate-200">
                          {v.full_name} ({v.vendor_code})
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShareSubTarget(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-sky-500 text-slate-950 font-bold">
                  {isUrdu ? 'محفوظ کریں' : 'Save Share Rules'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: TEMPLATE SHARE & DIRECT LINK STUDIO */}
      {/* =================================================================== */}
      {shareTplTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-sky-500/40 rounded-xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-sky-400" />
                  <span>{isUrdu ? 'ٹیمپلیٹ شیئرنگ اور ناظرین کی اجازت' : 'Template Share & Audience Studio'}</span>
                </h3>
                <div className="text-[11px] font-mono text-slate-400">
                  {shareTplTarget.title} · {shareTplTarget.titleUr}
                </div>
              </div>
              <button type="button" onClick={() => setShareTplTarget(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTplShare} className="p-5 overflow-y-auto space-y-4 text-xs">
              {shareTplTarget.isUnpublished && (
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tplSharePublishNow}
                    onChange={(e) => setTplSharePublishNow(e.target.checked)}
                  />
                  <span>
                    {isUrdu
                      ? 'یہ ٹیمپلیٹ ابھی ڈرافٹ ہے۔ محفوظ کرتے وقت اسے فوری طور پر لائیو شائع بھی کریں (تاکہ صارفین اسے کھول سکیں)۔'
                      : 'This template is currently an unpublished draft. Also Publish Live now so recipients can open it.'}
                  </span>
                </label>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTplShareGuests(false);
                    setTplShareNormal(true);
                    setTplShareVendors(true);
                    setTplShareVendorIds([]);
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-sky-950/50 border border-slate-800 text-sky-300 font-semibold"
                >
                  {isUrdu ? 'صارفین + وینڈرز' : 'Normal + Vendors'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTplShareGuests(false);
                    setTplShareNormal(false);
                    setTplShareVendors(true);
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-amber-950/50 border border-slate-800 text-amber-300 font-semibold"
                >
                  {isUrdu ? 'صرف وینڈرز' : 'Vendors Only'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTplShareGuests(false);
                    setTplShareNormal(true);
                    setTplShareVendors(false);
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-emerald-950/50 border border-slate-800 text-emerald-300 font-semibold"
                >
                  {isUrdu ? 'صرف عام صارفین' : 'Normal Only'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTplShareGuests(false);
                    setTplShareNormal(false);
                    setTplShareVendors(false);
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-rose-950/50 border border-slate-800 text-rose-300 font-semibold"
                >
                  {isUrdu ? 'صرف ایڈمن' : 'Admin Only'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tplShareNormal}
                    onChange={(e) => setTplShareNormal(e.target.checked)}
                  />
                  <span className="text-white">
                    {isUrdu ? 'عام رجسٹرڈ صارفین (Aam Users)' : 'Normal Registered Users'}
                  </span>
                </label>
                <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tplShareVendors}
                    onChange={(e) => setTplShareVendors(e.target.checked)}
                  />
                  <span className="text-white">
                    {isUrdu ? 'رجسٹرڈ وینڈرز (Vendors)' : 'Registered Vendors'}
                  </span>
                </label>
              </div>

              {/* Output Permissions & Normal User Fee */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center p-3 rounded-lg bg-slate-950 border border-slate-800">
                <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                  <input type="checkbox" checked={tplSharePdf} onChange={(e) => setTplSharePdf(e.target.checked)} />
                  <span>PDF</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                  <input type="checkbox" checked={tplSharePrint} onChange={(e) => setTplSharePrint(e.target.checked)} />
                  <span>Print</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-slate-200">
                  <input type="checkbox" checked={tplShareSaved} onChange={(e) => setTplShareSaved(e.target.checked)} />
                  <span>Save Draft</span>
                </label>
                <input
                  type="number"
                  min={0}
                  value={tplShareFeePkr}
                  onChange={(e) => setTplShareFeePkr(e.target.value)}
                  placeholder="Fee PKR"
                  title={isUrdu ? 'عام صارف فیس (PKR)' : 'Normal User Fee (PKR)'}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-mono"
                />
              </div>

              {tplShareVendors && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                    <div className="text-[10px] font-mono text-amber-400 font-bold uppercase">
                      {isUrdu ? 'مخصوص پیکجز (خالی = سب)' : 'Allowed Packages (Empty = All)'}
                    </div>
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {packages.map((p) => (
                        <label key={p.id} className="flex items-center gap-2 text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tplSharePkgIds.includes(p.id)}
                            onChange={() =>
                              setTplSharePkgIds((prev) =>
                                prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                              )
                            }
                          />
                          <span>{p.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                    <div className="text-[10px] font-mono text-sky-400 font-bold uppercase">
                      {isUrdu ? 'مخصوص وینڈرز (خالی = سب)' : 'Specific Vendors (Empty = All)'}
                    </div>
                    <div className="space-y-1 max-h-28 overflow-y-auto">
                      {vendors.map((v) => (
                        <label key={v.id} className="flex items-center gap-2 text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tplShareVendorIds.includes(v.id)}
                            onChange={() =>
                              setTplShareVendorIds((prev) =>
                                prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]
                              )
                            }
                          />
                          <span className="truncate">
                            {v.full_name} ({v.vendor_code})
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 text-[11px] text-slate-300">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tplShareEnsureParent}
                    onChange={(e) => setTplShareEnsureParent(e.target.checked)}
                  />
                  <span>
                    {isUrdu
                      ? 'متعلقہ زمرہ اور ذیلی زمرہ کی مرئیت بھی خودکار فعال کریں (تاکہ صارفین کو نظر آئے)'
                      : 'Auto-enable parent Category & Sub-Category visibility for selected audience'}
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={tplShareSyncPackages}
                    onChange={(e) => setTplShareSyncPackages(e.target.checked)}
                  />
                  <span>
                    {isUrdu
                      ? 'موجودہ فعال پیکجز کی اجازت فہرست میں بھی شامل کریں'
                      : 'Also include in active whitelisted vendor packages'}
                  </span>
                </label>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
                  <Link2 className="w-3 h-3 text-emerald-400" />
                  <span>{isUrdu ? 'براہِ راست لنک، واٹس ایپ اور JSON فائل شیئر' : 'Direct Share Link, WhatsApp & Portable JSON'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={buildTemplateShareUrl(shareTplTarget.templateId)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[11px] font-mono text-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopyTplShareLink(shareTplTarget.templateId)}
                    className="px-3 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-[11px] whitespace-nowrap"
                  >
                    {copiedTplShareLink ? (isUrdu ? 'کاپی ہوگیا!' : 'Copied!') : isUrdu ? 'کاپی کریں' : 'Copy Link'}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildWhatsAppShareUrl(shareTplTarget.templateId, shareTplTarget.title, shareTplTarget.titleUr)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-semibold inline-flex items-center gap-1.5 text-[11px]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'واٹس ایپ پر شیئر کریں' : 'Share via WhatsApp'}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDownloadTemplateBundle(shareTplTarget.templateId)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-semibold inline-flex items-center gap-1.5 text-[11px]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'JSON فائل ڈاؤن لوڈ' : 'Download .json Bundle'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSyncTemplateCatalogToCloud}
                    disabled={isSyncingTemplatesCloud}
                    className="px-3 py-1.5 rounded-lg bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-300 font-semibold inline-flex items-center gap-1.5 text-[11px]"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'کلاؤڈ سنک کریں' : 'Sync to Cloud'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShareTplTarget(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold">
                  {shareTplTarget.isUnpublished && tplSharePublishNow
                    ? isUrdu
                      ? 'لائیو شائع و شیئر کریں'
                      : 'Publish Live & Save Share'
                    : isUrdu
                    ? 'شیئرنگ محفوظ کریں'
                    : 'Save Template Share'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: QUICK CREATE & SHARE TEMPLATE STUDIO                         */}
      {/* =================================================================== */}
      {quickStudioOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="text-[11px] font-mono text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                  <Rocket className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'فوری ٹیمپلیٹ بلڈر و شیئر اسٹوڈیو' : 'Quick Create, Publish & Share Studio'}</span>
                </div>
                <h3 className="text-sm font-bold text-white font-serif mt-0.5">
                  {isUrdu ? 'ایک ہی اسکرین پر نیا ٹیمپلیٹ بنائیں، لائیو کریں اور شیئر کریں' : 'Create Template & Share with Users/Vendors in One Step'}
                </h3>
              </div>
              <button type="button" onClick={() => setQuickStudioOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
              {qsNotice && (
                <div
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                    qsNotice.ok
                      ? 'bg-emerald-950/70 border-emerald-700 text-emerald-200'
                      : 'bg-rose-950/70 border-rose-700 text-rose-200'
                  }`}
                >
                  <span>{qsNotice.text}</span>
                  <button type="button" onClick={() => setQsNotice(null)}>
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              )}

              {qsCreatedShareTpl && (
                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 space-y-2.5">
                  <div className="font-bold text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {qsCreatedShareTpl.isPublished
                        ? isUrdu
                          ? `لائیو و شیئر شدہ: ${qsCreatedShareTpl.titleUr}`
                          : `Live & Ready to Share: ${qsCreatedShareTpl.title}`
                        : isUrdu
                        ? `ڈرافٹ محفوظ: ${qsCreatedShareTpl.titleUr}`
                        : `Saved Draft: ${qsCreatedShareTpl.title}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={buildTemplateShareUrl(qsCreatedShareTpl.id)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 font-mono text-[11px] text-slate-200"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(buildTemplateShareUrl(qsCreatedShareTpl.id));
                          setQsCopiedLink(true);
                          setTimeout(() => setQsCopiedLink(false), 2500);
                        } catch {
                          // ignore clipboard errors
                        }
                      }}
                      className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold whitespace-nowrap"
                    >
                      {qsCopiedLink ? (isUrdu ? 'کاپی ہوگیا!' : 'Copied!') : isUrdu ? 'لنک کاپی کریں' : 'Copy Link'}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildWhatsAppShareUrl(qsCreatedShareTpl.id, qsCreatedShareTpl.title, qsCreatedShareTpl.titleUr)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-200 font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'واٹس ایپ شیئر' : 'WhatsApp Share'}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDownloadTemplateBundle(qsCreatedShareTpl.id)}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sky-300 font-semibold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'JSON ڈاؤن لوڈ' : 'Download .json'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleSyncTemplateCatalogToCloud}
                      disabled={isSyncingTemplatesCloud}
                      className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold inline-flex items-center gap-1.5"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'کلاؤڈ سنک کریں' : 'Sync to Cloud Now'}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left 7 Cols: Category, Title, Fields & Body */}
                <div className="lg:col-span-7 space-y-3.5">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-slate-300 font-semibold">{isUrdu ? 'بنیادی زمرہ (1 تا 9) *' : 'Main Category (1–9) *'}</label>
                        {allowCatCreate && (
                          <button
                            type="button"
                            onClick={() => setQsInlineCatOpen((v) => !v)}
                            className="text-[11px] text-amber-300 hover:underline font-semibold"
                          >
                            + {isUrdu ? 'نیا زمرہ' : 'New'}
                          </button>
                        )}
                      </div>
                      <select
                        value={qsCatId}
                        onChange={(e) => {
                          setQsCatId(e.target.value);
                          setQsSubId('');
                        }}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                      >
                        <option value="">{isUrdu ? 'زمرہ منتخب کریں' : 'Select Category'}</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {isUrdu ? c.name_ur : c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {qsInlineCatOpen && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                        <input
                          type="text"
                          value={qsInlineCatName}
                          onChange={(e) => setQsInlineCatName(e.target.value)}
                          placeholder="Category English Name *"
                          className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white"
                        />
                        <input
                          type="text"
                          dir="rtl"
                          value={qsInlineCatNameUr}
                          onChange={(e) => setQsInlineCatNameUr(e.target.value)}
                          placeholder="اردو نام"
                          className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-white font-nastaleeq"
                        />
                        <button
                          type="button"
                          onClick={handleQsCreateCategory}
                          className="px-3 py-1.5 rounded bg-amber-400 text-slate-950 font-bold"
                        >
                          {isUrdu ? 'زمرہ محفوظ' : 'Save Category'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-slate-300 block mb-1">{isUrdu ? 'زبان' : 'Language'}</label>
                      <select
                        value={qsLang}
                        onChange={(e) => setQsLang(e.target.value as 'ur' | 'en')}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                      >
                        <option value="ur">Urdu (RTL)</option>
                        <option value="en">English (LTR)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1">Title (English) *</label>
                      <input
                        type="text"
                        value={qsTitle}
                        onChange={(e) => setQsTitle(e.target.value)}
                        placeholder="e.g. Shop Tenancy Agreement"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="text-slate-300 block mb-1">Title (Urdu)</label>
                      <input
                        type="text"
                        dir="rtl"
                        value={qsTitleUr}
                        onChange={(e) => setQsTitleUr(e.target.value)}
                        placeholder="مثلاً کرایہ نامہ دکان"
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-nastaleeq"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={qsDesc}
                      onChange={(e) => setQsDesc(e.target.value)}
                      placeholder="Short description (English)"
                      className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      value={qsDescUr}
                      onChange={(e) => setQsDescUr(e.target.value)}
                      placeholder="مختصر تفصیل (اردو)"
                      className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-urdu"
                    />
                  </div>

                  {/* 6-Checkbox Form Sections (1st Parties, 2nd Parties, Jaedad/Property, Gari/Vehicle, Payment, Witness) */}
                  {(() => {
                    const parsedQs = parseSectionStateFromInstances(qsInstances);
                    return (
                      <FormSectionCheckboxes
                        value={parsedQs.state}
                        onChange={(nextState) =>
                          setQsInstances(buildInstancesFromSectionState(nextState, parsedQs.extraInstances))
                        }
                        preBuiltForms={preBuiltForms}
                        isUrdu={isUrdu}
                        onInsertPlaceholder={handleQsInsertPlaceholder}
                        onInsertSkeleton={() => {
                          const skel = generateBodySkeletonFromSelections(
                            parsedQs.state,
                            qsLang,
                            qsLang === 'ur' ? qsTitleUr || qsTitle : qsTitle || qsTitleUr
                          );
                          setQsBody((prev) => (prev.trim() ? `${prev.trim()}\n\n${skel}` : skel));
                        }}
                        extraFieldsCount={qsExtraFields.length}
                      />
                    );
                  })()}

                  {/* Quick Pre-built Party Modules & Custom Field Creator */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-300">
                        {isUrdu ? 'مزید پری بلٹ فارمز / کسٹم فیلڈز:' : 'Additional Form Modules & Custom Fields:'}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {qsExpandedFields.length} {isUrdu ? 'فیلڈز' : 'fields'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {preBuiltForms
                        .filter((f) => f.is_active)
                        .map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() =>
                              setQsInstances((prev) => [
                                ...prev,
                                {
                                  id: `qs-inst-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                                  form_id: f.id,
                                  repeat_count: 1,
                                  sort_order: prev.length + 1,
                                  custom_label: f.title,
                                  custom_label_ur: f.title_ur,
                                },
                              ])
                            }
                            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-emerald-700 border border-slate-700 text-slate-200 text-[11px] font-medium"
                          >
                            + {isUrdu ? f.title_ur : f.title}
                          </button>
                        ))}
                    </div>

                    {qsInstances.length > 0 && (
                      <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                        {qsInstances.map((inst, idx) => {
                          const def = preBuiltForms.find((f) => f.id === inst.form_id);
                          return (
                            <div
                              key={inst.id}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="font-semibold text-white truncate">
                                {isUrdu ? def?.title_ur || inst.custom_label_ur : def?.title || inst.custom_label}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <label className="inline-flex items-center gap-1 text-slate-400">
                                  <span>{isUrdu ? 'تعداد:' : 'Qty:'}</span>
                                  <input
                                    type="number"
                                    min={1}
                                    max={10}
                                    value={inst.repeat_count}
                                    onChange={(e) => {
                                      const val = Math.max(1, Math.min(10, Number(e.target.value) || 1));
                                      setQsInstances((prev) =>
                                        prev.map((x, i) => (i === idx ? { ...x, repeat_count: val } : x))
                                      );
                                    }}
                                    className="w-12 bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-white font-mono tabular-nums"
                                  />
                                </label>
                                <button
                                  type="button"
                                  onClick={() => setQsInstances((prev) => prev.filter((_, i) => i !== idx))}
                                  className="text-rose-400 hover:text-rose-300"
                                  aria-label={isUrdu ? 'فارم ہٹائیں' : 'Remove module'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-12 gap-1.5 pt-1">
                      <input
                        type="text"
                        value={qsCustomKey}
                        onChange={(e) => setQsCustomKey(e.target.value)}
                        placeholder="custom_key"
                        className="col-span-3 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white font-mono"
                      />
                      <input
                        type="text"
                        value={qsCustomLabel}
                        onChange={(e) => setQsCustomLabel(e.target.value)}
                        placeholder="Label EN"
                        className="col-span-3 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white"
                      />
                      <input
                        type="text"
                        dir="rtl"
                        value={qsCustomLabelUr}
                        onChange={(e) => setQsCustomLabelUr(e.target.value)}
                        placeholder="اردو لیبل"
                        className="col-span-2 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-white font-nastaleeq"
                      />
                      <select
                        value={qsCustomType}
                        onChange={(e) => setQsCustomType(e.target.value as FormField['field_type'])}
                        className="col-span-2 bg-slate-900 border border-slate-800 rounded px-1.5 py-1 text-white"
                      >
                        <option value="short_text">text</option>
                        <option value="name">name</option>
                        <option value="cnic">cnic</option>
                        <option value="mobile">mobile</option>
                        <option value="date">date</option>
                        <option value="amount">amount</option>
                        <option value="address">address</option>
                      </select>
                      <button
                        type="button"
                        disabled={!qsCustomKey.trim()}
                        onClick={handleQsAddCustomField}
                        className="col-span-2 rounded bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold"
                      >
                        + Add
                      </button>
                    </div>

                    {(qsExpandedFields.length > 0 || qsPersonConfig.enabled) && (
                      <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto pt-1">
                        {qsPersonConfig.enabled && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQsInsertPlaceholder('persons_details')}
                              className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-500 hover:text-slate-950 border border-emerald-600/60 font-mono text-[10px] text-emerald-300"
                            >
                              + {`{{persons_details}}`}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQsInsertPlaceholder('persons_count')}
                              className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-500 hover:text-slate-950 border border-emerald-600/60 font-mono text-[10px] text-emerald-300"
                            >
                              + {`{{persons_count}}`}
                            </button>
                          </>
                        )}
                        {qsExpandedFields.map((fld) => (
                          <button
                            key={fld.placeholder_key}
                            type="button"
                            onClick={() => handleQsInsertPlaceholder(fld.placeholder_key)}
                            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-amber-400 hover:text-slate-950 border border-slate-700 font-mono text-[10px] text-amber-300"
                          >
                            + {`{{${fld.placeholder_key}}}`}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dedicated Person / Persons Data Form Attachment Card */}
                  <PersonFormConfigCard
                    config={qsPersonConfig}
                    onChange={setQsPersonConfig}
                    onInsertPlaceholder={handleQsInsertPlaceholder}
                    isUrdu={isUrdu}
                  />

                  {/* AI Helper & Legal Text Body */}
                  <div className="space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={qsAiPrompt}
                        onChange={(e) => setQsAiPrompt(e.target.value)}
                        placeholder={isUrdu ? 'AI سے متن بنوانے کے لیے مختصر نکات...' : 'Optional AI prompt notes (e.g. 11-month tenancy, 2 witnesses)...'}
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={qsAiLoading}
                          onClick={() => handleQsAiDraft('generate')}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold inline-flex items-center gap-1"
                        >
                          {qsAiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          <span>{isUrdu ? 'AI متن' : 'AI Draft'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={qsAiLoading || !qsBody.trim()}
                          onClick={() => handleQsAiDraft('translate')}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sky-300 border border-slate-700 font-semibold inline-flex items-center gap-1"
                        >
                          <Languages className="w-3.5 h-3.5" />
                          <span>{qsLang === 'ur' ? '→ UR' : '→ EN'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQsPreviewMode((p) => !p)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{qsPreviewMode ? (isUrdu ? 'ایڈٹ' : 'Edit') : isUrdu ? 'پیش نظارہ' : 'Preview'}</span>
                        </button>
                      </div>
                    </div>

                    {qsPreviewMode ? (
                      <div
                        dir={qsLang === 'ur' ? 'rtl' : 'ltr'}
                        className={`p-4 rounded-xl bg-white text-slate-900 whitespace-pre-wrap leading-loose border border-slate-300 min-h-[210px] ${
                          qsLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                        }`}
                      >
                        {qsBody || (isUrdu ? 'ابھی متن خالی ہے۔' : 'No body text entered yet.')}
                      </div>
                    ) : (
                      <textarea
                        ref={qsBodyRef}
                        rows={9}
                        dir={qsLang === 'ur' ? 'rtl' : 'ltr'}
                        value={qsBody}
                        onChange={(e) => setQsBody(e.target.value)}
                        placeholder={
                          isUrdu
                            ? 'یہاں دستاویز کا قانونی متن لکھیں اور اوپر دیے گئے {{placeholder}} بٹن دبا کر خانے شامل کریں...'
                            : 'Write deed body text here and click {{placeholder}} chips above to insert dynamic fields...'
                        }
                        className={`w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white leading-relaxed ${
                          qsLang === 'ur' ? 'font-urdu text-sm' : 'font-serif text-xs'
                        }`}
                      />
                    )}
                  </div>
                </div>

                {/* Right 5 Cols: Share Audience, Package/Vendor Restrictions & Output Controls */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-sky-500/30 space-y-3">
                    <div className="font-bold text-sky-300 flex items-center gap-1.5 text-sm">
                      <Share2 className="w-4 h-4" />
                      <span>{isUrdu ? 'ٹیمپلیٹ شیئرنگ و ناظرین' : 'Share & Audience Settings'}</span>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                        <input type="checkbox" checked={qsShareNormal} onChange={(e) => setQsShareNormal(e.target.checked)} />
                        <span className="text-white font-medium">
                          {isUrdu ? 'عام رجسٹرڈ صارفین (Aam Users)' : 'Share with Normal Registered Users'}
                        </span>
                      </label>
                      <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer">
                        <input type="checkbox" checked={qsShareVendors} onChange={(e) => setQsShareVendors(e.target.checked)} />
                        <span className="text-white font-medium">
                          {isUrdu ? 'رجسٹرڈ وینڈرز (Vendors)' : 'Share with Registered Vendors'}
                        </span>
                      </label>
                    </div>

                    {qsShareNormal && (
                      <div>
                        <label className="text-slate-400 block mb-1">
                          {isUrdu ? 'عام صارف فیس PKR (خالی = ڈیفالٹ)' : 'Normal User Fee PKR (blank = global default)'}
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={qsFeePkr}
                          onChange={(e) => setQsFeePkr(e.target.value)}
                          placeholder="e.g. 100"
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono"
                        />
                      </div>
                    )}

                    {qsShareVendors && (
                      <div className="space-y-2.5">
                        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                          <div className="text-[10px] font-mono text-amber-400 font-bold uppercase">
                            {isUrdu ? 'مخصوص پیکجز (خالی = تمام فعال پیکجز)' : 'Allowed Packages (Empty = All)'}
                          </div>
                          <div className="space-y-1 max-h-24 overflow-y-auto">
                            {packages.map((p) => (
                              <label key={p.id} className="flex items-center gap-2 text-slate-200 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={qsPkgIds.includes(p.id)}
                                  onChange={() =>
                                    setQsPkgIds((prev) => (prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]))
                                  }
                                />
                                <span>{p.name}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {vendors.length > 0 && (
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
                            <div className="text-[10px] font-mono text-sky-400 font-bold uppercase">
                              {isUrdu ? 'مخصوص وینڈرز (خالی = سب)' : 'Specific Vendors (Empty = All)'}
                            </div>
                            <div className="space-y-1 max-h-24 overflow-y-auto">
                              {vendors.map((v) => (
                                <label key={v.id} className="flex items-center gap-2 text-slate-200 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={qsVendorIds.includes(v.id)}
                                    onChange={() =>
                                      setQsVendorIds((prev) => (prev.includes(v.id) ? prev.filter((id) => id !== v.id) : [...prev, v.id]))
                                    }
                                  />
                                  <span className="truncate">{v.full_name} ({v.vendor_code})</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-800 space-y-2">
                      <div className="text-[10px] font-mono text-slate-400 uppercase font-bold">
                        {isUrdu ? 'دستاویز آؤٹ پٹ اجازتیں' : 'Document Output Permissions'}
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <label className="flex items-center gap-1.5 p-2 rounded bg-slate-900 border border-slate-800 cursor-pointer">
                          <input type="checkbox" checked={qsAllowPdf} onChange={(e) => setQsAllowPdf(e.target.checked)} />
                          <span>PDF</span>
                        </label>
                        <label className="flex items-center gap-1.5 p-2 rounded bg-slate-900 border border-slate-800 cursor-pointer">
                          <input type="checkbox" checked={qsAllowPrint} onChange={(e) => setQsAllowPrint(e.target.checked)} />
                          <span>Print</span>
                        </label>
                        <label className="flex items-center gap-1.5 p-2 rounded bg-slate-900 border border-slate-800 cursor-pointer">
                          <input type="checkbox" checked={qsAllowSave} onChange={(e) => setQsAllowSave(e.target.checked)} />
                          <span>Save</span>
                        </label>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer pt-1">
                      <input type="checkbox" checked={qsEnsureParent} onChange={(e) => setQsEnsureParent(e.target.checked)} />
                      <span>
                        {isUrdu
                          ? 'متعلقہ زمرے کی شیئرنگ بھی خودکار آن رکھیں'
                          : 'Auto-enable parent Category & Sub-Category visibility'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-950/70 shrink-0 text-xs">
              <button
                type="button"
                onClick={() => setQuickStudioOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
              >
                {isUrdu ? 'بند کریں' : 'Close'}
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!canWrite}
                  onClick={() => handleSubmitQuickCreate(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 font-bold"
                >
                  {isUrdu ? 'صرف بطور ڈرافٹ محفوظ کریں' : 'Save Draft Only'}
                </button>
                <button
                  type="button"
                  disabled={!canWrite}
                  onClick={() => handleSubmitQuickCreate(true)}
                  className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Rocket className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'بنائیں، لائیو کریں اور شیئر کریں' : 'Publish Live & Share Now'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL: BUILT-IN LEGAL TEMPLATES PACK IMPORTER                       */}
      {/* =================================================================== */}
      {packModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-mono text-amber-300 font-bold uppercase">
                  <Download className="w-3.5 h-3.5" />
                  <span>
                    {isUrdu
                      ? `بلٹ اِن قانونی ٹیمپلیٹس پیک (${builtInPackPreview.totalCategories} زمرے · ${builtInPackPreview.totalTemplates} ٹیمپلیٹس)`
                      : `Built-In Legal Templates Pack (${builtInPackPreview.totalCategories} Categories · ${builtInPackPreview.totalTemplates} Templates)`}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white font-serif mt-1">
                  {isUrdu
                    ? 'زمرہ جات اور قانونی دستاویزات منتخب کر کے امپورٹ کریں'
                    : 'Inspect & Import Built-In Pakistani Legal Deeds & Notices'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'پہلے سے موجود ایڈمن کسٹمائزیشن اور ٹیمپلیٹس محفوظ رہیں گے؛ صرف نئے منتخب کردہ ٹیمپلیٹس شامل ہوں گے۔'
                    : 'Existing admin templates and customizations remain untouched; only newly selected templates are added.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPackModalOpen(false)}
                className="text-slate-400 hover:text-white shrink-0"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Selection Controls & Publish Mode */}
            <div className="px-5 py-3 bg-slate-950/70 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const pendingIds = builtInPackPreview.categories
                      .flatMap((c) => c.templates)
                      .filter((t) => !t.alreadyImported)
                      .map((t) => t.id);
                    setPackSelectedTplIds(pendingIds);
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 font-semibold"
                >
                  {isUrdu
                    ? `تمام نئے منتخب کریں (${builtInPackPreview.pendingTemplatesCount})`
                    : `Select All Pending (${builtInPackPreview.pendingTemplatesCount})`}
                </button>
                <button
                  type="button"
                  onClick={() => setPackSelectedTplIds([])}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
                >
                  {isUrdu ? 'انتخاب صاف کریں' : 'Clear'}
                </button>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums px-1">
                  {packSelectedTplIds.length} {isUrdu ? 'منتخب شدہ' : 'selected'}
                </span>
              </div>

              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setPackPublishNow(true)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    packPublishNow ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isUrdu ? 'فوری لائیو شائع کریں' : 'Publish Live Immediately'}
                </button>
                <button
                  type="button"
                  onClick={() => setPackPublishNow(false)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    !packPublishNow ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isUrdu ? 'بطور ڈرافٹ محفوظ کریں' : 'Import as Drafts'}
                </button>
              </div>
            </div>

            {/* Category & Template Checklist */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {builtInPackPreview.categories.map((cat) => {
                const isExpanded = packExpandedCats[cat.id] !== false;
                const pendingInCat = cat.templates.filter((t) => !t.alreadyImported);
                const selectedPendingCount = pendingInCat.filter((t) => packSelectedTplIds.includes(t.id)).length;
                const allPendingSelected = pendingInCat.length > 0 && selectedPendingCount === pendingInCat.length;

                return (
                  <div key={cat.id} className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="px-4 py-3 flex items-center justify-between gap-3 bg-slate-900/70">
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          disabled={pendingInCat.length === 0}
                          checked={allPendingSelected}
                          onChange={() => {
                            const catPendingIds = pendingInCat.map((t) => t.id);
                            if (allPendingSelected) {
                              setPackSelectedTplIds((prev) => prev.filter((id) => !catPendingIds.includes(id)));
                            } else {
                              setPackSelectedTplIds((prev) => Array.from(new Set([...prev, ...catPendingIds])));
                            }
                          }}
                          className="accent-amber-400 w-4 h-4 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-white font-serif">{cat.name}</span>
                            <span className="text-xs text-amber-300 font-nastaleeq">{cat.name_ur}</span>
                            {cat.alreadyImported ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono text-[10px]">
                                Imported
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30 font-mono text-[10px]">
                                NEW
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">
                            {cat.subcategories.length} {isUrdu ? 'ذیلی زمرے' : 'sub-categories'} ·{' '}
                            {cat.templates.length} {isUrdu ? 'ٹیمپلیٹس' : 'templates'} ·{' '}
                            {pendingInCat.length > 0
                              ? isUrdu
                                ? `${pendingInCat.length} باقی`
                                : `${pendingInCat.length} pending`
                              : isUrdu
                              ? 'مکمل امپورٹ شدہ'
                              : 'All imported'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPackExpandedCats((prev) => ({ ...prev, [cat.id]: !isExpanded }))}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2 border-t border-slate-800">
                        {cat.templates.map((tpl) => {
                          const checked = tpl.alreadyImported || packSelectedTplIds.includes(tpl.id);
                          return (
                            <label
                              key={tpl.id}
                              className={`p-2.5 rounded-lg border text-xs flex items-start gap-2.5 transition-colors ${
                                tpl.alreadyImported
                                  ? 'bg-slate-900/40 border-slate-800/70 opacity-70 cursor-default'
                                  : checked
                                  ? 'bg-sky-950/35 border-sky-500/40 cursor-pointer'
                                  : 'bg-slate-900 border-slate-800 hover:border-slate-700 cursor-pointer'
                              }`}
                            >
                              <input
                                type="checkbox"
                                disabled={tpl.alreadyImported}
                                checked={checked}
                                onChange={() => {
                                  if (tpl.alreadyImported) return;
                                  setPackSelectedTplIds((prev) =>
                                    prev.includes(tpl.id) ? prev.filter((id) => id !== tpl.id) : [...prev, tpl.id]
                                  );
                                }}
                                className="mt-1 accent-amber-400 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="font-semibold text-white truncate">{tpl.title}</span>
                                  {tpl.alreadyImported ? (
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-mono text-emerald-400 shrink-0">
                                      <Check className="w-3 h-3" />
                                      <span>Imported</span>
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-mono text-amber-300 shrink-0">NEW</span>
                                  )}
                                </div>
                                <div className="text-xs text-amber-300/90 font-nastaleeq truncate mt-0.5">
                                  {tpl.title_ur}
                                </div>
                                <div className="text-[10px] font-mono text-slate-400 mt-1 flex items-center gap-2">
                                  <span>{tpl.language.toUpperCase()}</span>
                                  <span>·</span>
                                  <span>{tpl.fields.length} fields</span>
                                </div>
                              </div>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="text-slate-400 font-mono text-[11px]">
                {packPublishNow
                  ? isUrdu
                    ? 'موڈ: منتخب ٹیمپلیٹس فوری طور پر لائیو شائع ہوں گے۔'
                    : 'Mode: Selected templates will be published live immediately.'
                  : isUrdu
                  ? 'موڈ: منتخب ٹیمپلیٹس بطور ڈرافٹ محفوظ ہوں گے (بعد میں ترمیم و منظوری کے لیے)۔'
                  : 'Mode: Selected templates will be saved as Drafts for review first.'}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPackModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  {isUrdu ? 'بند کریں' : 'Close'}
                </button>
                <button
                  type="button"
                  disabled={!canWrite || packImporting || packSelectedTplIds.length === 0}
                  onClick={() => handleImportBuiltInPack(false)}
                  className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold inline-flex items-center gap-1.5"
                >
                  {packImporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  <span>
                    {isUrdu
                      ? `منتخب ٹیمپلیٹس امپورٹ کریں (${packSelectedTplIds.length})`
                      : `Import Selected (${packSelectedTplIds.length})`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
