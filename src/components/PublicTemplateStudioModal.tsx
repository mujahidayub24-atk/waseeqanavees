import React, { useState, useEffect, useMemo } from 'react';
import { Category, Subcategory, LegalFormTemplate, User, PaymentMethod, PrintSettings } from '../types';
import { StorageService, formatPricePkr, isAdminAccount } from '../services/storage';
import { authorizedFetch } from '../services/apiAuth';
import { TemplateLibraryCatalog } from './TemplateLibraryCatalog';
import { DynamicFormFiller } from './vendor/DynamicFormFiller';
import { PrintSettingsModal } from './vendor/PrintSettingsModal';
import { JudicialSeal } from './JudicialSeal';
import { PrintableLegalBody } from './PrintableLegalBody';
import {
  Library,
  X,
  ArrowLeft,
  ArrowRight,
  Printer,
  Copy,
  Check,
  FileText,
  Sparkles,
  LogIn,
  Lock,
  CreditCard,
  CheckCircle2,
  Clock,
  Receipt,
  RefreshCw,
  QrCode,
  Download,
  Loader2,
  Stamp,
  Fingerprint,
  SlidersHorizontal,
  MessageCircle,
} from 'lucide-react';
import {
  buildDeedVerificationUrl,
  computeDeedChecksum,
  createDeedStickerPngDataUrl,
  generateDeedQrDataUrl,
} from '../utils/deedQr';
import {
  buildLegalDocumentPdf,
  exportLegalDocumentToPdf,
  type ExecutionSlotKey,
  type ExecutionSlotMedia,
} from '../utils/legalPdfExport';
import {
  LegalPrintStudioModal,
  INITIAL_LEGAL_PRINT_STUDIO_STATE,
  type LegalPrintStudioState,
} from './LegalPrintStudioModal';
import {
  buildExecutionSlotsForTemplate,
  formatSlotNameAndFather,
} from '../utils/executionSlots';
import {
  createAutoPrintSheetUrl,
  suppressGlobalPrintFallbackOnce,
} from '../utils/universalPrint';

interface PublicTemplateStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ur' | 'en';
  initialTemplateId?: string | null;
  initialCategoryId?: string | null;
  initialSubcategoryId?: string | null;
  launchNonce?: number;
  currentUser: User | null;
  onOpenLogin: () => void;
  onNavigateToVendor?: (categoryId?: string, subcategoryId?: string, templateId?: string) => void;
  onOpenNormalTransactions?: () => void;
  onNormalTransactionChanged?: () => void;
}

export const PublicTemplateStudioModal: React.FC<PublicTemplateStudioModalProps> = ({
  isOpen,
  onClose,
  lang,
  initialTemplateId = null,
  initialCategoryId = null,
  initialSubcategoryId = null,
  launchNonce = 0,
  currentUser,
  onOpenLogin,
  onNavigateToVendor,
  onOpenNormalTransactions,
  onNormalTransactionChanged,
}) => {
  const isUrdu = lang === 'ur';

  const [catalogTick, setCatalogTick] = useState(0);

  useEffect(() => {
    const onCatUpdate = () => setCatalogTick((t) => t + 1);
    window.addEventListener('mae:categories-updated', onCatUpdate);
    return () => window.removeEventListener('mae:categories-updated', onCatUpdate);
  }, []);

  const categories = useMemo(
    () => StorageService.getVisibleCategoriesForViewer(currentUser),
    [isOpen, currentUser, catalogTick]
  );
  const subcategories = useMemo(
    () => StorageService.getVisibleSubcategoriesForViewer(currentUser),
    [isOpen, currentUser, catalogTick]
  );
  const templates = useMemo(
    () => StorageService.getVisibleTemplatesForViewer(currentUser),
    [isOpen, currentUser, catalogTick]
  );

  const canDraftAccess = StorageService.canUserAccessFeature(currentUser, 'draft_templates');

  const resolveTemplatePair = (
    tplId: string | null | undefined
  ): {
    template: LegalFormTemplate;
    category: Category;
    subcategory: Subcategory;
  } | null => {
    if (!tplId || !canDraftAccess.allowed) return null;
    const directFallback = StorageService.getLegalTemplateById(tplId);
    const isPublishedDirect = Boolean(
      directFallback &&
        directFallback.is_active &&
        (!directFallback.workflow_status || directFallback.workflow_status === 'published')
    );
    const tpl =
      templates.find((t) => t.id === tplId) ||
      (isPublishedDirect &&
      directFallback &&
      (isAdminAccount(currentUser) ||
        StorageService.isTemplateSharedForViewer(directFallback, currentUser) ||
        (currentUser?.role === 'normal' && directFallback.shared_with_normal_users !== false) ||
        (currentUser?.role === 'vendor' && directFallback.shared_with_vendors !== false) ||
        (!currentUser && canDraftAccess.allowed))
        ? directFallback
        : null);
    if (!tpl) return null;
    const cat =
      categories.find((c) => c.id === tpl.category_id) ||
      StorageService.getCategories().find((c) => c.id === tpl.category_id) || {
        id: tpl.category_id || 'cat-property',
        name: 'Property & Real Estate Hub',
        name_ur: 'املاک و جائیداد پورٹل',
        icon: 'Home',
        description: '',
        description_ur: '',
        sort_order: 1,
        is_active: true,
      };
    const sub = subcategories.find((s) => s.id === tpl.subcategory_id) || {
      id: '',
      category_id: cat.id,
      name: cat.name,
      name_ur: cat.name_ur,
      description: cat.description,
      description_ur: cat.description_ur,
      icon: cat.icon || 'FileText',
      sort_order: 1,
      is_active: true,
    };
    return { template: tpl, category: cat, subcategory: sub };
  };

  const [manualSelectedPair, setManualSelectedPair] = useState<{
    template: LegalFormTemplate;
    category: Category;
    subcategory: Subcategory;
  } | null>(null);
  const [browsingLibrary, setBrowsingLibrary] = useState(false);

  const initialResolvedPair = useMemo(
    () => (isOpen && initialTemplateId ? resolveTemplatePair(initialTemplateId) : null),
    [isOpen, initialTemplateId, currentUser, catalogTick, launchNonce]
  );

  const selectedPair = browsingLibrary
    ? manualSelectedPair
    : manualSelectedPair || initialResolvedPair;

  const setSelectedPair = (
    next: {
      template: LegalFormTemplate;
      category: Category;
      subcategory: Subcategory;
    } | null
  ) => {
    setManualSelectedPair(next);
    if (next === null) {
      setBrowsingLibrary(true);
    } else {
      setBrowsingLibrary(false);
    }
  };

  const [previewDraft, setPreviewDraft] = useState<{
    renderedText: string;
    formValues: Record<string, any>;
    overrideLanguage?: 'ur' | 'en';
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [txQrDataUrl, setTxQrDataUrl] = useState<string>('');
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [stampPaperMode, setStampPaperMode] = useState(false);
  const [showExecutionBoxes, setShowExecutionBoxes] = useState(false);
  const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(false);
  const [printSettingsTick, setPrintSettingsTick] = useState(0);

  // Normal User Per-Transaction Payment Checkout State
  const [payMethod, setPayMethod] = useState<PaymentMethod>('JazzCash');
  const [payRef, setPayRef] = useState('');
  const [payerMobile, setPayerMobile] = useState(currentUser?.mobile || '');
  const [payError, setPayError] = useState('');
  const [payNotice, setPayNotice] = useState('');
  const [gatewayBusy, setGatewayBusy] = useState(false);
  const [gatewayStatus, setGatewayStatus] = useState<{
    jazzcashConfigured: boolean;
    easypaisaConfigured: boolean;
  } | null>(null);
  const [txTick, setTxTick] = useState(0);
  const [printStudioState, setPrintStudioState] = useState<LegalPrintStudioState>(
    INITIAL_LEGAL_PRINT_STUDIO_STATE
  );

  useEffect(() => {
    if (!isOpen || currentUser?.role !== 'normal') return;
    authorizedFetch('/api/payments/gateway-status')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setGatewayStatus({
            jazzcashConfigured: Boolean(d.jazzcashConfigured),
            easypaisaConfigured: Boolean(d.easypaisaConfigured),
          });
        }
      })
      .catch(() => {});
  }, [isOpen, currentUser?.role]);

  useEffect(() => {
    const url = printStudioState.blobUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [printStudioState.blobUrl]);

  useEffect(() => {
    setPayerMobile(currentUser?.mobile || '');
  }, [currentUser]);

  useEffect(() => {
    const syncPrint = () => setPrintSettingsTick((t) => t + 1);
    window.addEventListener('mae:print-settings-updated', syncPrint);
    return () => window.removeEventListener('mae:print-settings-updated', syncPrint);
  }, []);

  const categoryPrintSettings = useMemo<PrintSettings>(() => {
    void printSettingsTick;
    const base = selectedPair
      ? StorageService.getPrintSettings(selectedPair.category.id)
      : StorageService.getPrintSettings();
    if (stampPaperMode) {
      return {
        ...base,
        templateStyle: 'standard',
        showWatermark: false,
        marginPreset: 'stamp_paper',
        marginTop: Math.max(base.marginTop >= 50 ? base.marginTop : 85, 85),
        marginBottom: 15,
        marginLeft: 18,
        marginRight: 18,
        showStampCalibrationGuide: true,
      };
    }
    // If user toggled Stamp Paper OFF on a category whose saved preset was stamp paper,
    // immediately restore balanced 18mm plain margins in preview & print.
    if (base.marginPreset === 'stamp_paper' || base.marginTop >= 50) {
      return {
        ...base,
        marginPreset: 'standard',
        marginTop: 18,
        marginBottom: 18,
        showStampCalibrationGuide: false,
      };
    }
    return base;
  }, [selectedPair, stampPaperMode, printSettingsTick]);

  const handleSaveStudioPrintSettings = (newSettings: PrintSettings) => {
    StorageService.savePrintSettings(newSettings, selectedPair?.category.id);
    setStampPaperMode(newSettings.marginPreset === 'stamp_paper' || newSettings.marginTop >= 50);
    setShowExecutionBoxes(Boolean(newSettings.includeExecutionBoxes));
    setPrintSettingsTick((t) => t + 1);
  };

  const handleApplyStudioPrintSettingsToAll = (newSettings: PrintSettings) => {
    const clean = StorageService.savePrintSettingsToAllCategories(newSettings);
    setStampPaperMode(clean.marginPreset === 'stamp_paper' || clean.marginTop >= 50);
    setShowExecutionBoxes(Boolean(clean.includeExecutionBoxes));
    setPrintSettingsTick((t) => t + 1);
  };

  const resolvedSlots = useMemo(() => {
    if (!selectedPair || !previewDraft) return null;
    return buildExecutionSlotsForTemplate(
      selectedPair.template,
      previewDraft.formValues,
      previewDraft.formValues?.__execution_media
    );
  }, [selectedPair, previewDraft]);

  useEffect(() => {
    if (!selectedPair) return;
    const catSettings = StorageService.getPrintSettings(selectedPair.category.id);
    setStampPaperMode(catSettings.marginPreset === 'stamp_paper' || catSettings.marginTop >= 50);
    const slots = previewDraft
      ? buildExecutionSlotsForTemplate(
          selectedPair.template,
          previewDraft.formValues,
          previewDraft.formValues?.__execution_media
        )
      : null;
    setShowExecutionBoxes(Boolean(catSettings.includeExecutionBoxes || slots?.hasCheckedWitnesses));
  }, [selectedPair?.template.id, Boolean(previewDraft)]);

  // Reset modal selection cleanly only when opening/closing or launching a new template
  useEffect(() => {
    if (!isOpen) {
      setManualSelectedPair(null);
      setBrowsingLibrary(false);
      setPreviewDraft(null);
      setPayError('');
      setPayRef('');
      return;
    }
    setManualSelectedPair(null);
    setBrowsingLibrary(!initialTemplateId);
    setPreviewDraft(null);
    setPayError('');
    setPayRef('');
  }, [isOpen, initialTemplateId, launchNonce]);

  const isActiveVendor = Boolean(currentUser?.role === 'vendor' && currentUser.status === 'active');
  const isNormalUser = currentUser?.role === 'normal';

  const settings = StorageService.getSettings();
  const billingCfg = settings.normal_user_billing;

  const allowedMethods: PaymentMethod[] = [];
  if (billingCfg?.allow_jazzcash !== false) allowedMethods.push('JazzCash');
  if (billingCfg?.allow_easypaisa !== false) allowedMethods.push('Easypaisa');
  if (billingCfg?.allow_bank_transfer !== false) allowedMethods.push('Bank Transfer');
  if (billingCfg?.allow_online !== false) allowedMethods.push('Online');
  if (allowedMethods.length === 0) allowedMethods.push('JazzCash');

  const draftSignature =
    selectedPair && previewDraft
      ? StorageService.computeNormalDraftSignature(selectedPair.template.id, previewDraft.renderedText)
      : '';

  const normalPrintCheck =
    isNormalUser && selectedPair && previewDraft
      ? StorageService.canNormalUserPrintDraft(currentUser, selectedPair.template.id, draftSignature)
      : { allowed: true, transaction: null };

  // Include txTick in computation dependency clarity
  void txTick;

  const unlockedTx = normalPrintCheck.allowed ? normalPrintCheck.transaction : null;
  const txChecksum =
    unlockedTx && previewDraft
      ? computeDeedChecksum(unlockedTx.transaction_number, previewDraft.renderedText)
      : '';

  useEffect(() => {
    if (!isOpen || !unlockedTx || !previewDraft) {
      setTxQrDataUrl('');
      return;
    }
    let active = true;
    generateDeedQrDataUrl(unlockedTx.transaction_number, {
      size: 160,
      margin: 1,
      checksum: txChecksum,
    })
      .then((url) => {
        if (active) setTxQrDataUrl(url);
      })
      .catch(() => {
        if (active) setTxQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [isOpen, unlockedTx?.transaction_number, txChecksum, Boolean(previewDraft)]);

  if (!isOpen) return null;

  const perTxnFeePkr = selectedPair
    ? StorageService.getNormalTransactionFeeForTemplate(selectedPair.category.id, selectedPair.template.id)
    : billingCfg?.per_transaction_fee_pkr ?? 250;

  const isPrintLocked = Boolean(isNormalUser && !normalPrintCheck.allowed);

  const handleDownloadTxQr = async () => {
    if (!unlockedTx || !selectedPair) return;
    try {
      const pngUrl = await createDeedStickerPngDataUrl({
        serialNumber: unlockedTx.transaction_number,
        title: selectedPair.template.title,
        statusLabel: `STATUS: PAID & VERIFIED (${unlockedTx.receipt_number || 'UNLOCKED'})`,
        checksum: txChecksum,
      });
      if (!pngUrl) return;
      const a = window.document.createElement('a');
      a.href = pngUrl;
      a.download = `Verification_QR_${unlockedTx.transaction_number}.png`;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
    } catch {
      // Fallback gracefully
    }
  };

  const handleCopyDraft = async () => {
    if (!previewDraft || isPrintLocked) return;
    try {
      await navigator.clipboard.writeText(previewDraft.renderedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const openStudioPrintFallback = async () => {
    if (!previewDraft || !selectedPair) return;
    const paperLabel =
      categoryPrintSettings.paperSize === 'legal' ? 'Legal (8.5 × 14 in)' : 'A4 (210 × 297 mm)';
    setPrintStudioState({
      open: true,
      loading: true,
      blobUrl: null,
      fileName: 'Legal_Document.pdf',
      pageDataUrls: [],
      paperLabel,
      error: null,
    });
    try {
      const tx = unlockedTx;
      const effectiveLanguage: 'ur' | 'en' =
        previewDraft.overrideLanguage || selectedPair.template.language;
      const built = await buildLegalDocumentPdf({
        title: selectedPair.template.title,
        titleUr: selectedPair.template.title_ur,
        categoryName: selectedPair.category.name,
        categoryNameUr: selectedPair.category.name_ur,
        subcategoryName: selectedPair.subcategory.name,
        subcategoryNameUr: selectedPair.subcategory.name_ur,
        language: effectiveLanguage,
        uiLanguage: lang,
        bodyText: previewDraft.renderedText,
        serialNumber: tx?.transaction_number,
        receiptNumber: tx?.receipt_number,
        issuedDate: new Date().toISOString().split('T')[0],
        status: tx ? 'paid' : 'draft',
        vendorName: currentUser?.full_name || 'Portal User',
        vendorCode: currentUser?.vendor_code,
        businessName: currentUser?.business_name || 'Mujahid Ayub Enterprises',
        printSettings: categoryPrintSettings,
        showExecutionBoxes,
        executionMedia: resolvedSlots?.executionMedia,
        extraWitnesses: resolvedSlots?.extraWitnesses,
        qrDataUrl: txQrDataUrl || undefined,
        checksum: txChecksum || undefined,
        fileNameBase: tx
          ? `${tx.transaction_number}_${selectedPair.template.title}`
          : `${selectedPair.template.title}_${Date.now()}`,
        autoPrint: true,
      });
      const blobUrl = URL.createObjectURL(built.pdf.output('blob'));
      const printSheet = await createAutoPrintSheetUrl({
        title: selectedPair.template.title,
        paperSize: categoryPrintSettings.paperSize === 'legal' ? 'legal' : 'a4',
        pageDataUrls: built.pageDataUrls,
      });
      setPrintStudioState({
        open: true,
        loading: false,
        blobUrl,
        printSheetUrl: printSheet?.url || blobUrl,
        fileName: built.fileName,
        pageDataUrls: built.pageDataUrls,
        paperLabel,
        error: null,
      });
    } catch (err) {
      console.error('Studio Print fallback error:', err);
      setPrintStudioState((prev) => ({
        ...prev,
        open: true,
        loading: false,
        error: isUrdu
          ? 'پرنٹ پری ویو تیار کرنے میں مسئلہ پیش آیا۔ براہ کرم PDF ڈاؤن لوڈ یا Ctrl+P استعمال کریں۔'
          : 'Could not prepare print preview pages. Please press Ctrl+P / Cmd+P or use Download PDF.',
      }));
    }
  };

  const handlePrintDraft = () => {
    if (!previewDraft || !selectedPair) return;
    if (isNormalUser) {
      const check = StorageService.canNormalUserPrintDraft(
        currentUser,
        selectedPair.template.id,
        draftSignature
      );
      if (!check.allowed || !check.transaction) {
        setPayError(
          isUrdu
            ? 'پرنٹ حاصل کرنے کے لیے پہلے اس دستاویز کی فی ٹرانزیکشن فیس ادا کریں۔'
            : 'Please complete the per-transaction payment below to unlock Print.'
        );
        return;
      }
      StorageService.recordNormalUserPrint(check.transaction.id);
      setTxTick((t) => t + 1);
      onNormalTransactionChanged?.();
    }

    let printStarted = false;
    const onBeforePrint = () => {
      printStarted = true;
    };
    window.addEventListener('beforeprint', onBeforePrint, { once: true });

    try {
      suppressGlobalPrintFallbackOnce();
      window.print();
    } catch {
      printStarted = false;
    }

    window.setTimeout(() => {
      window.removeEventListener('beforeprint', onBeforePrint);
      if (!printStarted) {
        void openStudioPrintFallback();
      }
    }, 320);
  };

  const handleExportDraftPdf = async () => {
    if (!previewDraft || !selectedPair) return;
    if (isNormalUser) {
      const check = StorageService.canNormalUserPrintDraft(
        currentUser,
        selectedPair.template.id,
        draftSignature
      );
      if (!check.allowed || !check.transaction) {
        setPayError(
          isUrdu
            ? 'پی ڈی ایف ڈاؤن لوڈ کرنے کے لیے پہلے اس دستاویز کی فی ٹرانزیکشن فیس ادا کریں۔'
            : 'Please complete the per-transaction payment below to unlock PDF download.'
        );
        return;
      }
    }

    setIsExportingPdf(true);
    setPayError('');
    try {
      const tx = unlockedTx;
      const effectiveLanguage: 'ur' | 'en' =
        previewDraft.overrideLanguage || selectedPair.template.language;
      await exportLegalDocumentToPdf({
        title: selectedPair.template.title,
        titleUr: selectedPair.template.title_ur,
        categoryName: selectedPair.category.name,
        categoryNameUr: selectedPair.category.name_ur,
        subcategoryName: selectedPair.subcategory.name,
        subcategoryNameUr: selectedPair.subcategory.name_ur,
        language: effectiveLanguage,
        uiLanguage: lang,
        bodyText: previewDraft.renderedText,
        serialNumber: tx?.transaction_number,
        receiptNumber: tx?.receipt_number,
        issuedDate: new Date().toISOString().split('T')[0],
        status: tx ? 'paid' : 'draft',
        vendorName: currentUser?.full_name || 'Portal User',
        vendorCode: currentUser?.vendor_code,
        businessName: currentUser?.business_name || 'Mujahid Ayub Enterprises',
        printSettings: categoryPrintSettings,
        showExecutionBoxes,
        executionMedia: resolvedSlots?.executionMedia,
        extraWitnesses: resolvedSlots?.extraWitnesses,
        qrDataUrl: txQrDataUrl || undefined,
        checksum: txChecksum || undefined,
        fileNameBase: tx
          ? `${tx.transaction_number}_${selectedPair.template.title}`
          : `${selectedPair.template.title}_${Date.now()}`,
      });
    } catch (err) {
      console.error('Studio PDF export error:', err);
      setPayError(
        isUrdu
          ? 'پی ڈی ایف تیار کرنے میں مسئلہ پیش آیا۔ براہ کرم دوبارہ کوشش کریں۔'
          : 'Unable to generate PDF document. Please try again.'
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleLaunchGatewayCheckout = async () => {
    if (!currentUser || !selectedPair || !previewDraft) return;
    if (payMethod !== 'JazzCash' && payMethod !== 'Easypaisa') return;
    setPayError('');
    setPayNotice('');
    setGatewayBusy(true);
    try {
      const refCandidate =
        payRef.trim() || `DW-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const res = await authorizedFetch('/api/payments/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: payMethod,
          amountPkr: perTxnFeePkr,
          referenceId: refCandidate,
          description: `${selectedPair.template.title} (${currentUser.full_name})`,
          customerEmail: currentUser.email,
          customerMobile: payerMobile.trim() || currentUser.mobile,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not initialize gateway checkout.');
      }
      if (data.mode === 'gateway_checkout' && data.checkoutUrl && data.formFields) {
        setPayRef(data.referenceId || refCandidate);
        const form = window.document.createElement('form');
        form.method = 'POST';
        form.action = String(data.checkoutUrl);
        form.target = '_blank';
        Object.entries(data.formFields as Record<string, string>).forEach(([key, val]) => {
          const input = window.document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = String(val ?? '');
          form.appendChild(input);
        });
        window.document.body.appendChild(form);
        form.submit();
        window.document.body.removeChild(form);
        setPayNotice(
          isUrdu
            ? `${payMethod} چیک آؤٹ نیا ٹیب میں کھل گیا ہے (ریفرنس: ${data.referenceId})۔ ادائیگی مکمل ہونے کے بعد نیچے جمع کریں۔`
            : `${payMethod} checkout opened (Ref: ${data.referenceId}). Complete payment and click Verify & Unlock below.`
        );
      } else {
        setPayNotice(
          isUrdu
            ? `${payMethod} آٹو گیٹ وے کیز سرور پر سیٹ نہیں ہیں — براہِ کرم اوپر دیے گئے اکاؤنٹ نمبر پر ادائیگی کر کے TID درج کریں۔`
            : `${payMethod} automated gateway keys are not yet configured on server — please transfer to the account above and enter your TID.`
        );
      }
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Payment gateway error.');
    } finally {
      setGatewayBusy(false);
    }
  };

  const handleSubmitNormalPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedPair || !previewDraft) return;
    setPayError('');
    setPayNotice('');
    if (billingCfg?.require_admin_confirmation && !payRef.trim()) {
      setPayError(
        isUrdu
          ? 'ایڈمن تصدیق کے لیے ٹرانزیکشن ریفرنس / TID نمبر درج کریں۔'
          : 'Please enter the Transaction Reference / TID for Admin verification.'
      );
      return;
    }

    let verifiedByGateway = false;
    if (payRef.trim() && (payMethod === 'JazzCash' || payMethod === 'Easypaisa')) {
      try {
        const vRes = await authorizedFetch(`/api/payments/verify/${encodeURIComponent(payRef.trim())}`);
        if (vRes.ok) {
          const vData = await vRes.json();
          if (vData?.verified) {
            verifiedByGateway = true;
          }
        }
      } catch {
        // continue with manual submission
      }
    }

    const res = StorageService.createNormalTransaction(currentUser, {
      category_id: selectedPair.category.id,
      subcategory_id: selectedPair.subcategory.id,
      template_id: selectedPair.template.id,
      draft_signature: draftSignature,
      rendered_text: previewDraft.renderedText,
      form_values: previewDraft.formValues,
      payment_method: allowedMethods.includes(payMethod) ? payMethod : allowedMethods[0],
      transaction_reference: payRef.trim() || undefined,
      payer_mobile: payerMobile.trim() || currentUser.mobile,
      amount_pkr: perTxnFeePkr,
    });

    if (!res.success) {
      setPayError(isUrdu ? 'ادائیگی محفوظ کرنے میں مسئلہ پیش آیا۔' : 'Unable to record transaction payment.');
      return;
    }

    if (verifiedByGateway && res.transaction) {
      StorageService.updateNormalTransactionStatus(
        res.transaction.id,
        'Paid',
        'Automated Payment Gateway',
        'Verified automatically via payment gateway'
      );
    }

    setPayRef('');
    setTxTick((t) => t + 1);
    onNormalTransactionChanged?.();
  };

  const isDirectDeedEditing = Boolean(canDraftAccess.allowed && selectedPair && !previewDraft);

  return (
    <div
      className={
        isDirectDeedEditing
          ? 'fixed inset-0 z-50 bg-[#F4F2EC] dark:bg-slate-950 flex flex-col overflow-hidden print-modal-root'
          : 'fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-1.5 sm:p-3 overflow-y-auto print-modal-root'
      }
      onClick={isDirectDeedEditing ? undefined : onClose}
    >
      <div
        className={
          isDirectDeedEditing
            ? `w-full h-full flex flex-col overflow-hidden print-modal-shell ${
                isUrdu ? 'font-urdu' : 'font-sans'
              }`
            : `w-full max-w-[98vw] 2xl:max-w-[1600px] bg-[#F8FAFC] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[96vh] print-modal-shell ${
                isUrdu ? 'font-urdu' : 'font-sans'
              }`
        }
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Header (Hidden during direct single-screen court deed editing) */}
        {!isDirectDeedEditing && (
        <div className="px-4 sm:px-5 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              {selectedPair ? <FileText className="w-5 h-5" /> : <Library className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-bold truncate">
                {selectedPair
                  ? isUrdu
                    ? `${selectedPair.category.name_ur} · ${selectedPair.template.fields.length} ڈائنامک فیلڈز`
                    : `${selectedPair.category.name} · ${selectedPair.template.fields.length} Dynamic Fields`
                  : isUrdu
                  ? 'DEED WRITER · ایڈمن دستاویز لائبریری'
                  : 'DEED WRITER · ADMIN TEMPLATE LIBRARY'}
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-serif truncate">
                {previewDraft && selectedPair
                  ? isUrdu
                    ? `تیار شدہ مسودہ: ${selectedPair.template.title_ur}`
                    : `Draft Preview: ${selectedPair.template.title}`
                  : selectedPair
                  ? isUrdu
                    ? selectedPair.template.title_ur
                    : selectedPair.template.title
                  : isUrdu
                  ? 'دستاویزات و کیٹیگریز (لاگ اِن کے بعد)'
                  : 'Document Templates Library'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isNormalUser && onOpenNormalTransactions && (
              <button
                type="button"
                onClick={onOpenNormalTransactions}
                className="px-3 h-9 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'میری ٹرانزیکشنز' : 'My Transactions'}</span>
              </button>
            )}

            {selectedPair && currentUser && (
              <button
                type="button"
                onClick={() => {
                  setPreviewDraft(null);
                  setSelectedPair(null);
                }}
                className="px-3 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Library className="w-3.5 h-3.5 text-emerald-700 dark:text-amber-400" />
                <span>{isUrdu ? 'تمام ٹیمپلیٹس' : 'All Templates'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors shrink-0"
              aria-label={isUrdu ? 'بند کریں' : 'Close Studio'}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        )}

        {/* Studio Main Viewport */}
        <div
          className={
            isDirectDeedEditing
              ? 'p-2.5 sm:p-4 flex-1 min-h-0 flex flex-col overflow-y-auto lg:overflow-hidden'
              : 'p-4 sm:p-6 overflow-y-auto flex-1'
          }
        >
          {!canDraftAccess.allowed ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4 max-w-lg mx-auto my-8">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700 flex items-center justify-center mx-auto text-amber-700 dark:text-amber-400">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isUrdu
                  ? 'کیٹیگریز دیکھنے کے لیے لاگ اِن ضروری ہے'
                  : 'Sign In Required to View Categories & Templates'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'لاگ اِن سے پہلے کوئی کیٹیگری یا دستاویز ظاہر نہیں کی جاتی۔ لاگ اِن کے بعد آپ کو ایڈمن کی بنائی گئی کیٹیگریز نظر آئیں گی۔ نارمل یوزر فی ٹرانزیکشن ادائیگی کر کے پرنٹ حاصل کر سکتے ہیں۔'
                  : 'Categories and templates are hidden prior to sign-in. Please sign in to access Admin-created categories. Normal Users pay per transaction to unlock Print.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLogin();
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs"
              >
                <LogIn className="w-4 h-4" />
                <span>{isUrdu ? 'لاگ اِن کریں' : 'Sign In Now'}</span>
              </button>
            </div>
          ) : !selectedPair ? (
            templates.length === 0 ? (
              <div className="p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3 max-w-lg mx-auto my-8">
                <Library className="w-10 h-10 mx-auto text-slate-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu
                    ? 'ایڈمن نے ابھی تک کوئی دستاویز ٹیمپلیٹ نہیں بنایا'
                    : 'No Admin-Created Templates Available Yet'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {isUrdu
                    ? 'آٹو بنی ہوئی تمام کیٹیگریز ختم کر دی گئی ہیں۔ اب صرف وہی کیٹیگریز اور ٹیمپلیٹس نظر آئیں گے جو ایڈمن نے خود بنائے اور آپ کے اکاؤنٹ کے لیے شیئر کیے ہوں۔'
                    : 'All auto-seeded categories have been removed. Only categories and templates explicitly created by the Administrator will appear here.'}
                </p>
              </div>
            ) : (
              <TemplateLibraryCatalog
                templates={templates}
                categories={categories}
                subcategories={subcategories}
                lang={lang}
                initialCategoryId={initialCategoryId}
                initialSubcategoryId={initialSubcategoryId}
                compact
                onSelectTemplate={(template, category, subcategory) => {
                  setPreviewDraft(null);
                  setSelectedPair({ template, category, subcategory });
                }}
              />
            )
          ) : previewDraft ? (
            <div className="max-w-4xl mx-auto space-y-4">
              {/* Preview Action Toolbar */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-2xs no-print">
                <button
                  type="button"
                  onClick={() => setPreviewDraft(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  {isUrdu ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                  <span>{isUrdu ? 'فیلڈز میں ترمیم کریں' : 'Edit Dynamic Fields'}</span>
                </button>

                <div className="flex items-center flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setStampPaperMode((v) => !v)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      stampPaperMode
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Stamp className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'اسٹامپ پیپر (85mm)' : 'Stamp Paper (85mm)'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPrintSettingsOpen(true)}
                    className="px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{isUrdu ? 'پرنٹ سیٹنگز' : 'Print Settings'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowExecutionBoxes((v) => !v)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                      showExecutionBoxes
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Fingerprint className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'دستخط و گواہ خانے' : 'Witness & Sign Block'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isPrintLocked}
                    onClick={handleCopyDraft}
                    className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isPrintLocked
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isPrintLocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                    ) : copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copied
                        ? isUrdu
                          ? 'کاپی ہو گیا!'
                          : 'Copied!'
                        : isUrdu
                        ? 'متن کاپی کریں'
                        : 'Copy Draft Text'}
                    </span>
                  </button>

                  {!isPrintLocked && previewDraft && selectedPair && (() => {
                    const fv = previewDraft.formValues || {};
                    const rawPhone =
                      fv.mobile || fv.applicant_mobile || fv.party1_mobile || fv.seller_mobile || fv.phone || '';
                    const digits = String(rawPhone || '').replace(/\D/g, '');
                    const normalizedPhone =
                      digits.startsWith('0') && digits.length >= 10 ? `92${digits.slice(1)}` : digits;
                    const txSerial = normalPrintCheck.transaction?.transaction_number || '';
                    const verifyUrl = txSerial
                      ? buildDeedVerificationUrl(txSerial, {
                          checksum: computeDeedChecksum(txSerial, previewDraft.renderedText),
                        })
                      : typeof window !== 'undefined'
                      ? window.location.origin
                      : '';
                    const docTitle = isUrdu ? selectedPair.template.title_ur : selectedPair.template.title;
                    const snippet = previewDraft.renderedText.trim().slice(0, 320);
                    const waText = [
                      `*${currentUser?.business_name || currentUser?.full_name || 'Deed Writer Portal'}*`,
                      `${isUrdu ? 'دستاویز' : 'Document'}: ${docTitle}`,
                      txSerial ? `${isUrdu ? 'سیریل / حوالہ' : 'Reference'}: ${txSerial}` : '',
                      verifyUrl ? `${isUrdu ? 'آن لائن QR تصدیق لنک' : 'QR Verify Link'}: ${verifyUrl}` : '',
                      '',
                      `${snippet}${previewDraft.renderedText.trim().length > 320 ? '...' : ''}`,
                    ]
                      .filter(Boolean)
                      .join('\n');
                    const waHref = normalizedPhone
                      ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(waText)}`
                      : `https://wa.me/?text=${encodeURIComponent(waText)}`;
                    return (
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        title={isUrdu ? 'کلائنٹ کو واٹس ایپ پر خلاصہ و QR لنک بھیجیں' : 'Send summary & QR link to client on WhatsApp'}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'واٹس ایپ شیئر' : 'WhatsApp Share'}</span>
                      </a>
                    );
                  })()}

                  <button
                    type="button"
                    disabled={isPrintLocked || isExportingPdf}
                    onClick={handleExportDraftPdf}
                    className={`px-4 py-2 rounded-xl border font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isPrintLocked
                        ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                        : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 disabled:opacity-60'
                    }`}
                  >
                    {isExportingPdf ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : isPrintLocked ? (
                      <Lock className="w-3.5 h-3.5 text-amber-600" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isPrintLocked
                        ? isUrdu
                          ? 'پی ڈی ایف مقفل'
                          : 'PDF Locked'
                        : isUrdu
                        ? 'پی ڈی ایف ڈاؤن لوڈ'
                        : 'Download PDF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isPrintLocked}
                    onClick={handlePrintDraft}
                    className={`px-4 py-2 rounded-xl font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      isPrintLocked
                        ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        : 'bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950'
                    }`}
                  >
                    {isPrintLocked ? <Lock className="w-3.5 h-3.5" /> : <Printer className="w-3.5 h-3.5" />}
                    <span>
                      {isPrintLocked
                        ? isUrdu
                          ? 'پرنٹ مقفل (ادائیگی درکار)'
                          : 'Print Locked (Pay First)'
                        : isUrdu
                        ? 'مسودہ پرنٹ کریں'
                        : 'Print Document'}
                    </span>
                  </button>

                  {isActiveVendor && onNavigateToVendor && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateToVendor();
                      }}
                      className="px-4 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'وینڈر سیریل آرکائیو کھولیں' : 'Save in Vendor Workspace'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Normal User Per-Transaction Billing Checkout / Unlocked Receipt Panel */}
              {isNormalUser && (
                <div className="no-print">
                  {normalPrintCheck.allowed && normalPrintCheck.transaction ? (
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-700 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-emerald-900 dark:text-emerald-200 text-xs">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <div>
                          <div className="font-bold">
                            {isUrdu
                              ? `ادائیگی مکمل (${normalPrintCheck.transaction.transaction_number}) · پرنٹ اَن لاک ہے`
                              : `Paid (${normalPrintCheck.transaction.transaction_number}) · Print Unlocked`}
                          </div>
                          <div className="text-[11px] opacity-85 font-mono">
                            {normalPrintCheck.transaction.receipt_number || 'PAID'} ·{' '}
                            {formatPricePkr(normalPrintCheck.transaction.amount_pkr)} ·{' '}
                            {normalPrintCheck.transaction.payment_method}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {txQrDataUrl && (
                          <button
                            type="button"
                            onClick={handleDownloadTxQr}
                            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-100/60 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{isUrdu ? 'QR ڈاؤن لوڈ' : 'QR Sticker'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isExportingPdf}
                          onClick={handleExportDraftPdf}
                          className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-600 text-amber-900 dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 transition-colors"
                        >
                          {isExportingPdf ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>{isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ' : 'Download PDF'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePrintDraft}
                          className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Printer className="w-4 h-4" />
                          <span>{isUrdu ? 'ابھی پرنٹ کریں' : 'Print Now'}</span>
                        </button>
                      </div>
                    </div>
                  ) : normalPrintCheck.transaction?.payment_status === 'Pending' ? (
                    <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-amber-950 dark:text-amber-100 text-xs">
                        <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="font-bold">
                            {isUrdu
                              ? `ٹرانزیکشن (${normalPrintCheck.transaction.transaction_number}) ایڈمن تصدیق کے لیے زیرِ التوا ہے`
                              : `Transaction ${normalPrintCheck.transaction.transaction_number} Awaiting Admin Approval`}
                          </div>
                          <div className="text-[11px] opacity-85 mt-0.5">
                            {isUrdu
                              ? 'جیسے ہی ایڈمن آپ کی ادائیگی کی تصدیق کریں گے، پرنٹ خودکار اَن لاک ہو جائے گا۔'
                              : 'Once Admin confirms this transaction in Finance, the Print button will unlock for this draft.'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setTxTick((t) => t + 1)}
                        className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'اسٹیٹس چیک کریں' : 'Check Approval'}</span>
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmitNormalPayment}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-700 shadow-sm space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0">
                            <CreditCard className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-[11px] font-mono font-bold text-amber-700 dark:text-amber-400">
                              {isUrdu ? 'نارمل یوزر · فی ٹرانزیکشن ادائیگی' : 'NORMAL USER · PAY PER TRANSACTION TO PRINT'}
                            </div>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                              {isUrdu
                                ? 'اس دستاویز کا پرنٹ اَن لاک کرنے کے لیے فی ٹرانزیکشن فیس ادا کریں'
                                : 'Pay Per-Transaction Fee to Unlock Document Print'}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {isUrdu
                                ? billingCfg?.payment_instructions_ur ||
                                  'نارمل یوزرز کے لیے ہر دستاویز کے پرنٹ پر فی ٹرانزیکشن فیس ادا کرنا لازم ہے۔'
                                : billingCfg?.payment_instructions_en ||
                                  'Normal Users pay per document transaction instead of vendor packages.'}
                            </p>
                          </div>
                        </div>

                        <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-end shrink-0">
                          <div className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">
                            {isUrdu ? 'فی ٹرانزیکشن فیس' : 'TRANSACTION FEE'}
                          </div>
                          <div className="text-lg font-extrabold font-mono text-emerald-800 dark:text-emerald-300">
                            {formatPricePkr(perTxnFeePkr)}
                          </div>
                        </div>
                      </div>

                      {(() => {
                        const hasJazzCash = Boolean(billingCfg?.jazzcash_number?.trim());
                        const hasEasypaisa = Boolean(billingCfg?.easypaisa_number?.trim());
                        const hasBank = Boolean(billingCfg?.bank_iban?.trim() || billingCfg?.bank_name?.trim());
                        const hasLegacy = Boolean(billingCfg?.payment_account_number?.trim());
                        if (!hasJazzCash && !hasEasypaisa && !hasBank && !hasLegacy) {
                          return (
                            <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
                              {isUrdu
                                ? 'وصولی اکاؤنٹ نمبر ابھی ایڈمن سیٹنگز میں شامل نہیں کیے گئے۔ ادائیگی کی تفصیلات کے لیے انتظامیہ سے رابطہ کریں۔'
                                : 'Portal payout account details have not been configured in Admin Settings yet. Contact administration for transfer instructions.'}
                            </div>
                          );
                        }
                        return (
                          <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {billingCfg?.payment_account_title || 'Mujahid Ayub Enterprises'}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
                              {hasJazzCash && (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  JazzCash: {billingCfg!.jazzcash_number}
                                </span>
                              )}
                              {hasEasypaisa && (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  Easypaisa: {billingCfg!.easypaisa_number}
                                </span>
                              )}
                              {hasBank && (
                                <span className="text-sky-700 dark:text-sky-400">
                                  {billingCfg?.bank_name ? `${billingCfg.bank_name}: ` : 'Bank IBAN: '}
                                  {billingCfg?.bank_iban}
                                </span>
                              )}
                              {hasLegacy && !hasJazzCash && !hasEasypaisa && (
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  {billingCfg!.payment_account_number}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })()}

                      {payNotice && (
                        <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs text-sky-800 dark:text-sky-200">
                          {payNotice}
                        </div>
                      )}

                      {payError && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-700 text-xs text-rose-700 dark:text-rose-300 font-semibold">
                          {payError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                            {isUrdu ? 'ادائیگی کا طریقہ *' : 'Payment Method *'}
                          </label>
                          <select
                            value={payMethod}
                            onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white"
                          >
                            {allowedMethods.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                            {isUrdu ? 'ادائیگی موبائل نمبر' : 'Payer Mobile Number'}
                          </label>
                          <input
                            type="tel"
                            value={payerMobile}
                            onChange={(e) => setPayerMobile(e.target.value)}
                            placeholder="0300-0000000"
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                            {billingCfg?.require_admin_confirmation
                              ? isUrdu
                                ? 'ٹرانزیکشن ریفرنس / TID *'
                                : 'Transaction Reference / TID *'
                              : isUrdu
                              ? 'ریفرنس / TID (اختیاری)'
                              : 'Reference / TID (Optional)'}
                          </label>
                          <input
                            type="text"
                            required={Boolean(billingCfg?.require_admin_confirmation)}
                            value={payRef}
                            onChange={(e) => setPayRef(e.target.value)}
                            placeholder="e.g. TID-9843120"
                            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="text-[11px] text-slate-500">
                          {isUrdu
                            ? 'نوٹ: کسی نئے مسودے یا دوسری دستاویز کے پرنٹ کے لیے الگ ٹرانزیکشن فیس لاگو ہوگی۔'
                            : 'Note: Payment unlocks printing specifically for this completed draft.'}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {((payMethod === 'JazzCash' && gatewayStatus?.jazzcashConfigured) ||
                            (payMethod === 'Easypaisa' && gatewayStatus?.easypaisaConfigured)) && (
                            <button
                              type="button"
                              disabled={gatewayBusy}
                              onClick={handleLaunchGatewayCheckout}
                              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                            >
                              {gatewayBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                              <span>
                                {isUrdu
                                  ? `${payMethod} آن لائن پے کریں`
                                  : `Checkout via ${payMethod}`}
                              </span>
                            </button>
                          )}
                          <button
                            type="submit"
                            className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm"
                          >
                            <CreditCard className="w-4 h-4" />
                            <span>
                              {billingCfg?.require_admin_confirmation
                                ? isUrdu
                                  ? `${formatPricePkr(perTxnFeePkr)} کی ادائیگی تصدیق کے لیے جمع کریں`
                                  : `Submit ${formatPricePkr(perTxnFeePkr)} Payment for Approval`
                                : isUrdu
                                ? `${formatPricePkr(perTxnFeePkr)} ادا کریں اور پرنٹ اَن لاک کریں`
                                : `Pay ${formatPricePkr(perTxnFeePkr)} & Unlock Print`}
                            </span>
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Dynamic Native @page Size & Multi-Page Stamp Paper Margins (when Unlocked) */}
              {!isPrintLocked &&
                (() => {
                  const ps = categoryPrintSettings;
                  const safeTopMm = Math.max(10, Math.min(140, Number(ps.marginTop ?? 18)));
                  const safeBottomMm = Math.max(12, Math.min(50, Number(ps.marginBottom ?? 18)));
                  const safeLeftMm = Math.max(10, Math.min(45, Number(ps.marginLeft ?? 18)));
                  const safeRightMm = Math.max(10, Math.min(45, Number(ps.marginRight ?? 18)));
                  const continuationTopMm =
                    ps.marginPreset === 'stamp_paper' || safeTopMm >= 50 ? 18 : safeTopMm;
                  return (
                    <style>{`
                      @page {
                        size: ${ps.paperSize === 'legal' ? 'legal' : 'A4'} portrait;
                        margin: ${continuationTopMm}mm ${safeRightMm}mm ${safeBottomMm}mm ${safeLeftMm}mm;
                      }
                      @page :first {
                        margin-top: ${safeTopMm}mm;
                      }
                      @media print {
                        #printable-legal-document {
                          padding: 0 !important;
                          min-height: 0 !important;
                          max-width: none !important;
                          width: 100% !important;
                          border: none !important;
                          border-radius: 0 !important;
                          box-shadow: none !important;
                        }
                      }
                    `}</style>
                  );
                })()}

              {/* Clean Paper Sheet Preview (Locked from Ctrl+P / Copy until Paid for Normal Users) */}
              {(() => {
                const docLanguage: 'ur' | 'en' =
                  previewDraft.overrideLanguage || selectedPair.template.language;
                const docIsUrdu = docLanguage === 'ur';
                const ps = categoryPrintSettings;
                return (
                  <div
                    id={!isPrintLocked ? 'printable-legal-document' : undefined}
                    data-paper-size={ps.paperSize}
                    dir={docIsUrdu ? 'rtl' : 'ltr'}
                    onCopy={(e) => {
                      if (isPrintLocked) e.preventDefault();
                    }}
                    style={{
                      minHeight: ps.paperSize === 'legal' ? '356mm' : '297mm',
                      maxWidth: ps.paperSize === 'legal' ? '216mm' : '210mm',
                      paddingTop: `${ps.marginTop}mm`,
                      paddingBottom: `${ps.marginBottom}mm`,
                      paddingLeft: `${ps.marginLeft}mm`,
                      paddingRight: `${ps.marginRight}mm`,
                    }}
                    className={`relative mx-auto rounded-2xl bg-white text-slate-900 border border-slate-300 shadow-lg text-sm ${
                      docIsUrdu ? 'font-urdu' : 'font-serif'
                    } ${isPrintLocked ? 'no-print select-none' : 'printable-document'}`}
                  >
                    {/* E-Stamp Header Safe Zone Calibration Guide (Screen Preview Only) */}
                    {(stampPaperMode || ps.showStampCalibrationGuide || ps.marginPreset === 'stamp_paper') && (
                      <div
                        className="absolute top-0 inset-x-0 bg-emerald-50/75 border-b-2 border-dashed border-emerald-600/70 flex items-end justify-between px-4 pb-1.5 text-[10px] font-mono text-emerald-800 pointer-events-none select-none no-print z-20 rounded-t-2xl"
                        style={{ height: `${ps.marginTop}mm` }}
                      >
                        <span>STAMP PAPER SAFE ZONE ({ps.marginTop}mm)</span>
                        <span>Text begins below dashed line</span>
                      </div>
                    )}

                    {/* Optional Top Corner QR Verification Badge */}
                    {!isPrintLocked &&
                      unlockedTx &&
                      txQrDataUrl &&
                      ps.showQrCode !== false &&
                      ps.qrPosition === 'top-end' && (
                        <div className="print-top-qr absolute top-4 end-4 z-20 flex flex-col items-center bg-white/95 p-1.5 rounded border border-slate-300 shadow-2xs">
                          <img
                            src={txQrDataUrl}
                            alt={`Verification QR ${unlockedTx.transaction_number}`}
                            className="w-14 h-14"
                          />
                          <span className="text-[7px] font-mono text-slate-700 mt-0.5 uppercase">
                            {unlockedTx.transaction_number}
                          </span>
                          <span className="text-[6px] font-mono text-slate-500 uppercase">
                            {txChecksum}
                          </span>
                        </div>
                      )}

                    {/* Optional Background Watermark Seal */}
                    {ps.showWatermark && (
                      <div className="print-watermark absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none select-none overflow-hidden">
                        <JudicialSeal className="w-[460px] h-[460px]" />
                      </div>
                    )}

                    {isPrintLocked && (
                      <div className="mb-4 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-sans flex items-center gap-2 no-print relative z-10">
                        <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          {isUrdu
                            ? 'پریویو موڈ: پرنٹ اور کاپی فی ٹرانزیکشن ادائیگی کے بعد اَن لاک ہوں گے۔'
                            : 'Preview Only: Printing and copying unlock immediately after per-transaction payment.'}
                        </span>
                      </div>
                    )}

                    {/* Document Heading (Official Chamber Header vs Standard Clean Header) */}
                    {(() => {
                      const hasTopQr =
                        !isPrintLocked &&
                        Boolean(unlockedTx && txQrDataUrl) &&
                        ps.showQrCode !== false &&
                        ps.qrPosition === 'top-end';
                      return ps.templateStyle === 'official' ? (
                        <>
                          <div
                            className={`print-doc-header border-b-2 border-slate-900 pb-3.5 mb-5 text-center space-y-1.5 relative z-10 ${
                              hasTopQr ? 'print-header-qr-safe' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 mb-2 text-[10px] font-mono text-slate-500 uppercase tracking-widest gap-2">
                              <span>{docIsUrdu ? 'وثیقہ نویس (DEED WRITER)' : 'DEED WRITER (وثیقہ نویس)'}</span>
                              <span>Mujahid Ayub Enterprises</span>
                              <span dir="ltr">{new Date().toISOString().split('T')[0]}</span>
                            </div>
                            <div className="flex items-center justify-center gap-3">
                              <div className="w-11 h-11 shrink-0">
                                <JudicialSeal className="w-11 h-11" />
                              </div>
                              <div>
                                <h1 className="text-lg sm:text-xl font-bold tracking-tight font-serif text-slate-900">
                                  {docIsUrdu ? 'وثیقہ نویس (DEED WRITER)' : 'DEED WRITER (وثیقہ نویس)'}
                                </h1>
                                <p className="text-[11px] text-slate-600 font-sans tracking-wide">
                                  {docIsUrdu
                                    ? 'مجاہد ایوب انٹرپرائزز – نجی معاہدات و قانونی دستاویزات پورٹل'
                                    : 'Mujahid Ayub Enterprises – Private Deeds & Legal Documentation Portal'}
                                </p>
                              </div>
                            </div>
                          </div>
                          <div className="print-doc-title-banner text-center mb-5 py-2.5 px-4 bg-slate-100/80 border-y border-slate-300 rounded relative z-10">
                            <h2
                              className={`text-lg sm:text-xl font-bold text-slate-950 ${
                                docIsUrdu ? 'font-urdu' : 'font-serif'
                              }`}
                            >
                              {docIsUrdu
                                ? selectedPair.template.title_ur || selectedPair.template.title
                                : selectedPair.template.title}
                            </h2>
                            <div
                              className={`text-[11px] text-slate-600 mt-0.5 flex flex-wrap items-center justify-center gap-2 ${
                                docIsUrdu ? 'font-urdu' : 'font-mono'
                              }`}
                            >
                              <span>
                                {docIsUrdu
                                  ? selectedPair.category.name_ur || selectedPair.category.name
                                  : selectedPair.category.name}
                              </span>
                              {unlockedTx?.transaction_number && (
                                <>
                                  <span>·</span>
                                  <span dir="ltr" className="font-mono">
                                    {unlockedTx.transaction_number}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        </>
                      ) : (
                        <div
                          className={`print-doc-header mb-5 pb-3 border-b border-slate-300 text-center relative z-10 ${
                            hasTopQr ? 'print-header-qr-safe' : ''
                          }`}
                        >
                          <h2
                            className={`text-lg sm:text-xl font-bold text-slate-950 ${
                              docIsUrdu ? 'font-urdu' : 'font-serif'
                            }`}
                          >
                            {docIsUrdu
                              ? selectedPair.template.title_ur || selectedPair.template.title
                              : selectedPair.template.title}
                          </h2>
                          <div
                            className={`text-[11px] text-slate-600 mt-1 flex flex-wrap items-center justify-center gap-2.5 ${
                              docIsUrdu ? 'font-urdu' : 'font-mono'
                            }`}
                          >
                            <span>
                              {docIsUrdu
                                ? selectedPair.category.name_ur || selectedPair.category.name
                                : selectedPair.category.name}
                            </span>
                            {unlockedTx?.transaction_number && (
                              <>
                                <span>·</span>
                                <span dir="ltr" className="font-mono">
                                  {unlockedTx.transaction_number}
                                </span>
                              </>
                            )}
                            <span>·</span>
                            <span dir="ltr" className="font-mono">
                              {new Date().toISOString().split('T')[0]}
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Legal Body Text (Paginated Semantic Paragraphs & Headings) */}
                    <PrintableLegalBody text={previewDraft.renderedText} isUrdu={docIsUrdu} className="my-4" />

                    {/* Party & Witness Execution Grid */}
                    {showExecutionBoxes && resolvedSlots && (
                      <div
                        dir={docIsUrdu ? 'rtl' : 'ltr'}
                        className="print-doc-execution mt-7 pt-5 border-t-2 border-slate-800 space-y-4 relative z-10"
                      >
                        <div
                          className={`print-doc-execution-heading font-bold text-slate-900 text-center ${
                            docIsUrdu
                              ? 'font-urdu text-sm leading-normal'
                              : 'text-[11px] uppercase tracking-wider font-mono'
                          }`}
                        >
                          {docIsUrdu
                            ? 'فریقین و گواہان کے دستخط، نشانِ انگوٹھا اور شناخت'
                            : 'EXECUTION BLOCK — PARTY SIGNATURES, THUMB IMPRESSIONS & WITNESSES'}
                        </div>
                        <div className="print-doc-execution-grid grid grid-cols-2 gap-4">
                          {(
                            [
                              {
                                slotKey: 'party1' as ExecutionSlotKey,
                                en:
                                  resolvedSlots.executionMedia.party1?.roleLabel ||
                                  'First Party / Executant',
                                ur:
                                  resolvedSlots.executionMedia.party1?.roleLabel ||
                                  'فریقِ اول / مقر',
                                includePhoto: true,
                              },
                              {
                                slotKey: 'party2' as ExecutionSlotKey,
                                en:
                                  resolvedSlots.executionMedia.party2?.roleLabel ||
                                  'Second Party / Beneficiary',
                                ur:
                                  resolvedSlots.executionMedia.party2?.roleLabel ||
                                  'فریقِ دوم / مَقَر لَہ',
                                includePhoto: true,
                              },
                              {
                                slotKey: 'witness1' as ExecutionSlotKey,
                                en: 'Witness No. 1',
                                ur: 'گواہ نمبر 1',
                                includePhoto: false,
                              },
                              {
                                slotKey: 'witness2' as ExecutionSlotKey,
                                en: 'Witness No. 2',
                                ur: 'گواہ نمبر 2',
                                includePhoto: false,
                              },
                            ] as const
                          ).map((slot) => {
                            const slotData = resolvedSlots.executionMedia[slot.slotKey];
                            const formattedName = formatSlotNameAndFather(slotData, docIsUrdu);
                            const cleanCnic = (slotData?.cnic || '').trim();
                            return (
                              <div
                                key={slot.slotKey}
                                className="print-execution-card p-3 border border-slate-700 rounded-lg bg-white flex items-stretch justify-between gap-2.5 min-h-[116px] break-inside-avoid"
                              >
                                <div className="flex-1 flex flex-col justify-between text-[10px] text-slate-900 min-w-0">
                                  <div
                                    className={`font-bold border-b border-slate-300 pb-1 ${
                                      docIsUrdu ? 'font-urdu text-xs leading-snug' : 'text-[10.5px]'
                                    }`}
                                  >
                                    {docIsUrdu ? slot.ur : slot.en}
                                  </div>
                                  <div className="space-y-1.5 pt-1.5">
                                    <div className="border-b border-dashed border-slate-400 min-h-[24px] flex items-end text-[9px] text-slate-600">
                                      <span className={docIsUrdu ? 'font-urdu text-[10px]' : ''}>
                                        {docIsUrdu ? 'دستخط:' : 'Signature:'}
                                      </span>
                                    </div>
                                    <div
                                      className={`border-b border-dashed border-slate-400 min-h-[18px] flex items-end text-[9.5px] text-slate-800 truncate ${
                                        docIsUrdu ? 'font-urdu text-[11px] leading-snug' : ''
                                      }`}
                                    >
                                      {formattedName ||
                                        (docIsUrdu ? 'نام و ولدیت:' : 'Name & Father / Husband:')}
                                    </div>
                                    <div className="border-b border-dashed border-slate-400 min-h-[16px] flex items-end justify-between gap-1.5 text-[9px] text-slate-700">
                                      <span className={docIsUrdu ? 'font-urdu text-[10px]' : 'font-mono'}>
                                        {docIsUrdu ? 'شناختی کارڈ:' : 'CNIC:'}
                                      </span>
                                      <span dir="ltr" className="font-mono tabular-nums text-slate-900">
                                        {cleanCnic || '_____-_______-_'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-stretch gap-1.5 shrink-0">
                                  <div className="w-14 h-20 border border-dashed border-slate-500 rounded flex items-center justify-center text-center text-[8px] text-slate-500 p-0.5 bg-white">
                                    <span className={docIsUrdu ? 'font-urdu text-[9px] leading-tight' : ''}>
                                      {docIsUrdu ? 'نشانِ انگوٹھا' : 'Thumb Print'}
                                    </span>
                                  </div>
                                  {slot.includePhoto && (
                                    <div className="w-14 h-20 border border-dashed border-slate-500 rounded flex items-center justify-center text-center text-[8px] text-slate-500 p-0.5 bg-white">
                                      <span className={docIsUrdu ? 'font-urdu text-[9px] leading-tight' : ''}>
                                        {docIsUrdu ? 'تصویر' : 'Photo'}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {resolvedSlots.extraWitnesses.map((wData: ExecutionSlotMedia, idx: number) => {
                            const wNum = idx + 3;
                            const formattedName = formatSlotNameAndFather(wData, docIsUrdu);
                            const cleanCnic = (wData?.cnic || '').trim();
                            return (
                              <div
                                key={`studio_extra_w_${wNum}`}
                                className="print-execution-card p-3 border border-slate-700 rounded-lg bg-white flex items-stretch justify-between gap-2.5 min-h-[116px] break-inside-avoid"
                              >
                                <div className="flex-1 flex flex-col justify-between text-[10px] text-slate-900 min-w-0">
                                  <div
                                    className={`font-bold border-b border-slate-300 pb-1 ${
                                      docIsUrdu ? 'font-urdu text-xs leading-snug' : 'text-[10.5px]'
                                    }`}
                                  >
                                    {docIsUrdu ? `گواہ نمبر ${wNum}` : `Witness No. ${wNum}`}
                                  </div>
                                  <div className="space-y-1.5 pt-1.5">
                                    <div className="border-b border-dashed border-slate-400 min-h-[24px] flex items-end text-[9px] text-slate-600">
                                      <span className={docIsUrdu ? 'font-urdu text-[10px]' : ''}>
                                        {docIsUrdu ? 'دستخط:' : 'Signature:'}
                                      </span>
                                    </div>
                                    <div
                                      className={`border-b border-dashed border-slate-400 min-h-[18px] flex items-end text-[9.5px] text-slate-800 truncate ${
                                        docIsUrdu ? 'font-urdu text-[11px] leading-snug' : ''
                                      }`}
                                    >
                                      {formattedName ||
                                        (docIsUrdu ? 'نام و ولدیت:' : 'Name & Father / Husband:')}
                                    </div>
                                    <div className="border-b border-dashed border-slate-400 min-h-[16px] flex items-end justify-between gap-1.5 text-[9px] text-slate-700">
                                      <span className={docIsUrdu ? 'font-urdu text-[10px]' : 'font-mono'}>
                                        {docIsUrdu ? 'شناختی کارڈ:' : 'CNIC:'}
                                      </span>
                                      <span dir="ltr" className="font-mono tabular-nums text-slate-900">
                                        {cleanCnic || '_____-_______-_'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-stretch gap-1.5 shrink-0">
                                  <div className="w-14 h-20 border border-dashed border-slate-500 rounded flex items-center justify-center text-center text-[8px] text-slate-500 p-0.5 bg-white">
                                    <span className={docIsUrdu ? 'font-urdu text-[9px] leading-tight' : ''}>
                                      {docIsUrdu ? 'نشانِ انگوٹھا' : 'Thumb Print'}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Clean Paired Document Footer & Bottom QR Verification Strip */}
                    <div className="print-footer-group relative z-10 mt-7 break-inside-avoid">
                      {ps.templateStyle === 'official' ? (
                        <div className="print-doc-footer pt-3 border-t-2 border-slate-900 text-[10px] text-slate-600 font-mono flex items-center justify-between gap-2 flex-wrap break-inside-avoid">
                          <span className={docIsUrdu ? 'font-urdu text-[11px]' : ''}>
                            {docIsUrdu
                              ? 'وثیقہ نویس · مجاہد ایوب انٹرپرائزز'
                              : 'DEED WRITER · Mujahid Ayub Enterprises'}
                          </span>
                          <span dir="ltr">
                            {unlockedTx?.transaction_number || selectedPair.category.name}
                          </span>
                          <span className={docIsUrdu ? 'font-urdu text-[11px]' : ''}>
                            {docIsUrdu ? 'مستند مسودہ' : 'Verified Legal Draft'}
                          </span>
                        </div>
                      ) : (
                        <div className="print-doc-footer pt-3 border-t border-slate-300 text-[10px] text-slate-600 flex items-center justify-between gap-3 flex-wrap break-inside-avoid">
                          <span className={docIsUrdu ? 'font-urdu text-[11px]' : 'font-mono'}>
                            {docIsUrdu
                              ? selectedPair.category.name_ur || selectedPair.category.name
                              : selectedPair.category.name}
                          </span>
                          <span dir="ltr" className="font-mono">
                            {unlockedTx?.transaction_number || new Date().toISOString().split('T')[0]}
                          </span>
                        </div>
                      )}

                      {!isPrintLocked &&
                        unlockedTx &&
                        txQrDataUrl &&
                        ps.showQrCode !== false &&
                        ps.qrPosition !== 'top-end' && (
                          <div
                            dir="ltr"
                            className={`print-qr-footer mt-3.5 pt-3 border-t border-dashed border-slate-300 flex items-center justify-between gap-4 font-sans break-inside-avoid ${
                              ps.qrPosition === 'bottom-start' ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            <div className="text-[11px] font-mono text-slate-700 space-y-0.5">
                              <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                <QrCode className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                <span>VERIFIED DIGITAL DEED QR</span>
                              </div>
                              <div>Transaction ID: {unlockedTx.transaction_number}</div>
                              {unlockedTx.receipt_number && <div>Receipt: {unlockedTx.receipt_number}</div>}
                              <div>Integrity Seal: {txChecksum}</div>
                              <div className="text-[10px] text-slate-500">
                                Scan QR or use Verify on portal homepage to confirm authenticity.
                              </div>
                            </div>
                            <div className="p-1.5 bg-white border border-slate-300 rounded-lg shrink-0">
                              <img
                                src={txQrDataUrl}
                                alt={`Verification QR ${unlockedTx.transaction_number}`}
                                className="w-16 h-16"
                              />
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : (
            <DynamicFormFiller
              key={`${selectedPair.template.id}-${launchNonce}`}
              template={selectedPair.template}
              category={selectedPair.category}
              subcategory={selectedPair.subcategory}
              vendorId={currentUser?.id}
              currentUser={currentUser || undefined}
              lang={lang}
              onBack={() => {
                if (initialTemplateId && !browsingLibrary) {
                  onClose();
                } else {
                  setSelectedPair(null);
                }
              }}
              onOpenTemplateLibrary={() => setSelectedPair(null)}
              onPreviewDraft={(renderedText, formValues, overrideLanguage) => {
                setPreviewDraft({ renderedText, formValues, overrideLanguage });
                setPayError('');
              }}
            />
          )}
        </div>
      </div>

      <LegalPrintStudioModal
        state={printStudioState}
        isUrdu={isUrdu}
        onClose={() => setPrintStudioState(INITIAL_LEGAL_PRINT_STUDIO_STATE)}
      />

      <PrintSettingsModal
        isOpen={isPrintSettingsOpen}
        onClose={() => setIsPrintSettingsOpen(false)}
        settings={categoryPrintSettings}
        onSaveSettings={handleSaveStudioPrintSettings}
        onApplyToAllCategories={handleApplyStudioPrintSettingsToAll}
        lang={lang}
        categoryLabel={
          selectedPair
            ? isUrdu
              ? selectedPair.category.name_ur || selectedPair.category.name
              : selectedPair.category.name
            : undefined
        }
      />
    </div>
  );
};
