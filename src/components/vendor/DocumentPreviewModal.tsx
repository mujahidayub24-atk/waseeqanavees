import React, { useState, useRef, useEffect } from 'react';
import { LegalFormTemplate, Category, Subcategory, User, VendorGeneratedDocument, PrintSettings, LegalClause } from '../../types';
import { StorageService } from '../../services/storage';
import { JudicialSeal } from '../JudicialSeal';
import { PrintableLegalBody } from '../PrintableLegalBody';
import { PrintSettingsModal } from './PrintSettingsModal';
import { ClauseLibraryModal } from './ClauseLibraryModal';
import {
  buildDeedVerificationUrl,
  computeDeedChecksum,
  generateDeedQrDataUrl,
} from '../../utils/deedQr';
import {
  buildLegalDocumentPdf,
  exportLegalDocumentToPdf,
  type ExecutionMediaMap,
  type ExecutionSlotKey,
  type ExecutionSlotMedia,
} from '../../utils/legalPdfExport';
import {
  LegalPrintStudioModal,
  INITIAL_LEGAL_PRINT_STUDIO_STATE,
  type LegalPrintStudioState,
} from '../LegalPrintStudioModal';
import {
  buildExecutionSlotsForTemplate,
  formatSlotNameAndFather,
} from '../../utils/executionSlots';
import {
  createAutoPrintSheetUrl,
  suppressGlobalPrintFallbackOnce,
} from '../../utils/universalPrint';
import { runAiDraftTranslate } from '../../services/aiAssistant';
import {
  detectDraftScriptLanguage,
  extractDynamicPlaceholders,
} from '../../services/placeholderPreserver';
import {
  Printer,
  Download,
  Save,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  X,
  FileText,
  Shield,
  Clock,
  Sparkles,
  Loader2,
  SlidersHorizontal,
  BookOpen,
  Edit3,
  Check,
  Lock,
  ShieldAlert,
  History,
  Languages,
  QrCode,
  Mic,
  MicOff,
  MessageCircle,
  Fingerprint,
  Columns2,
  PenTool,
  Camera,
  Eraser,
  Trash2,
  Upload,
  FileDown,
  BookOpenCheck,
  UserPlus,
  Stamp,
} from 'lucide-react';
import { LegalRiskAuditPanel } from './LegalRiskAuditPanel';
import { DraftVersionHistoryPanel } from './DraftVersionHistoryPanel';
import { DocumentQrModal } from './DocumentQrModal';
import { runLegalRiskAudit } from '../../services/legalAudit';
import { downloadLegalDeedDocx } from '../../services/docxExport';
import {
  isVoiceDictationSupported,
  startVoiceDictation,
  VoiceDictationSession,
} from '../../services/voiceInput';
import type { DraftVersionSnapshot, LegalAuditReport } from '../../types';
import {
  MANDATORY_DOCUMENT_AFFIRMATION_UR,
  MANDATORY_DOCUMENT_AFFIRMATION_EN,
} from '../../constants/vendorCompliance';

interface DocumentPreviewModalProps {
  template: LegalFormTemplate;
  category: Category;
  subcategory: Subcategory;
  renderedText: string;
  formValues: Record<string, any>;
  currentUser: User;
  lang: 'ur' | 'en';
  existingDocument?: VendorGeneratedDocument | null;
  initialDraftLanguage?: 'ur' | 'en';
  onClose: () => void;
  onEditValues: () => void;
  onDocumentSaved?: (doc: VendorGeneratedDocument) => void;
  onOpenWaseeqaRegister?: (doc: VendorGeneratedDocument) => void;
  onClientAdded?: () => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  template,
  category,
  subcategory,
  renderedText,
  formValues,
  currentUser,
  lang,
  existingDocument,
  initialDraftLanguage,
  onClose,
  onEditValues,
  onDocumentSaved,
  onOpenWaseeqaRegister,
  onClientAdded,
}) => {
  const [draftLanguage, setDraftLanguage] = useState<'ur' | 'en'>(
    () => initialDraftLanguage || template.language || detectDraftScriptLanguage(renderedText)
  );
  const isUrdu = draftLanguage === 'ur';
  const printAreaRef = useRef<HTMLDivElement>(null);

  const [savedDoc, setSavedDoc] = useState<VendorGeneratedDocument | null>(existingDocument || null);
  const [draftText, setDraftText] = useState<string>(renderedText);
  const [isEditingBody, setIsEditingBody] = useState(false);
  const [isClauseLibOpen, setIsClauseLibOpen] = useState(false);
  const [insertedClauseNotice, setInsertedClauseNotice] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isGeneratingDocx, setIsGeneratingDocx] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [docAffirmationChecked, setDocAffirmationChecked] = useState(false);
  const [affirmationHighlight, setAffirmationHighlight] = useState(false);
  const affirmationBoxRef = useRef<HTMLDivElement>(null);
  const [clientSaveNotice, setClientSaveNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingPartyForPhone, setPendingPartyForPhone] = useState<{
    roleLabel: string;
    full_name: string;
    father_name: string;
    cnic: string;
    address: string;
    city: string;
    mobile: string;
  } | null>(null);

  const [printSettings, setPrintSettings] = useState<PrintSettings>(() =>
    StorageService.getPrintSettings(category.id)
  );
  const [isPrintSettingsOpen, setIsPrintSettingsOpen] = useState(false);

  useEffect(() => {
    const syncPrintSettings = () => {
      setPrintSettings(StorageService.getPrintSettings(category.id));
    };
    syncPrintSettings();
    window.addEventListener('mae:print-settings-updated', syncPrintSettings);
    return () => window.removeEventListener('mae:print-settings-updated', syncPrintSettings);
  }, [category.id]);

  // Legal Risk Audit & Version History Side-Panel State
  const [rightPanelMode, setRightPanelMode] = useState<'none' | 'audit' | 'history'>('none');
  const isAuditOpen = rightPanelMode === 'audit';
  const isHistoryOpen = rightPanelMode === 'history';
  const [auditReport, setAuditReport] = useState<LegalAuditReport | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [isAuditStale, setIsAuditStale] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translateNotice, setTranslateNotice] = useState<string | null>(null);
  const [isBilingualMode, setIsBilingualMode] = useState(false);
  const [bilingualSecondaryText, setBilingualSecondaryText] = useState('');
  const [isTranslatingBilingual, setIsTranslatingBilingual] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [draftVersions, setDraftVersions] = useState<DraftVersionSnapshot[]>(() =>
    StorageService.getDraftVersions(template.id, currentUser.id)
  );
  const [executionMedia, setExecutionMedia] = useState<ExecutionMediaMap>(() => {
    const saved = existingDocument?.form_values?.__execution_media;
    return saved && typeof saved === 'object' ? (saved as ExecutionMediaMap) : {};
  });
  const hasSavedMedia = Object.values(executionMedia).some(
    (m) => m && (m.signature || m.thumb || m.photo || m.name || m.cnic)
  );
  const [showExecutionBoxes, setShowExecutionBoxes] = useState<boolean>(() => {
    const initialResolved = buildExecutionSlotsForTemplate(
      template,
      existingDocument?.form_values || formValues,
      existingDocument?.form_values?.__execution_media
    );
    return Boolean(
      StorageService.getPrintSettings(category.id).includeExecutionBoxes ||
        hasSavedMedia ||
        initialResolved.hasCheckedWitnesses
    );
  });
  const extractedParties = React.useMemo(
    () => StorageService.extractPartiesFromDeedValues(savedDoc?.form_values || formValues),
    [savedDoc?.form_values, formValues]
  );
  const chamberStaffList = React.useMemo(
    () => StorageService.getChamberStaff(currentUser.id).filter((s) => s.is_active),
    [currentUser.id]
  );
  const resolvedExecutionSlots = React.useMemo(
    () =>
      buildExecutionSlotsForTemplate(
        template,
        savedDoc?.form_values || formValues,
        executionMedia
      ),
    [template, savedDoc?.form_values, formValues, executionMedia]
  );
  const mergedExecutionMedia = resolvedExecutionSlots.executionMedia;
  const extraWitnesses = resolvedExecutionSlots.extraWitnesses;
  const [signaturePadTarget, setSignaturePadTarget] = useState<{
    slotKey: ExecutionSlotKey;
    label: string;
  } | null>(null);
  const [slotIdentityName, setSlotIdentityName] = useState('');
  const [slotIdentityCnic, setSlotIdentityCnic] = useState('');
  const sigCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingSigRef = useRef(false);
  const hasDrawnStrokeRef = useRef(false);
  const [waPopoverOpen, setWaPopoverOpen] = useState(false);
  const [waPhone, setWaPhone] = useState<string>(() => {
    const guess = formValues.phone || formValues.mobile || formValues.party_1_mobile || '';
    return typeof guess === 'string' ? guess : '';
  });

  // Voice Dictation during direct text editing
  const voiceSupported = isVoiceDictationSupported();
  const [isDictatingBody, setIsDictatingBody] = useState(false);
  const [bodyVoiceLang, setBodyVoiceLang] = useState<'ur' | 'en'>(draftLanguage);
  const bodyVoiceSessionRef = useRef<VoiceDictationSession | null>(null);

  const [printStudioState, setPrintStudioState] = useState<LegalPrintStudioState>(
    INITIAL_LEGAL_PRINT_STUDIO_STATE
  );

  useEffect(() => {
    const url = printStudioState.blobUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [printStudioState.blobUrl]);

  useEffect(() => {
    return () => {
      bodyVoiceSessionRef.current?.stop();
    };
  }, []);

  const toggleBodyVoiceDictation = () => {
    if (isDictatingBody) {
      bodyVoiceSessionRef.current?.stop();
      bodyVoiceSessionRef.current = null;
      setIsDictatingBody(false);
      return;
    }
    bodyVoiceSessionRef.current?.stop();
    const session = startVoiceDictation({
      language: bodyVoiceLang,
      onTranscript: (chunk) => {
        setDraftText((prev) => (prev.trim() ? `${prev.trim()} ${chunk}` : chunk));
        if (auditReport) setIsAuditStale(true);
      },
      onError: (msg) => {
        setSaveError(msg);
        setIsDictatingBody(false);
      },
      onEnd: () => setIsDictatingBody(false),
    });
    if (session) {
      bodyVoiceSessionRef.current = session;
      setIsDictatingBody(true);
    }
  };

  const currentSerial = savedDoc?.serial_number || `${currentUser.vendor_code || 'V001'}-DRAFT`;
  const deedChecksum = computeDeedChecksum(currentSerial, draftText);

  const buildWhatsAppShareHref = () => {
    const cleanDigits = waPhone.replace(/\D/g, '');
    const normalizedDigits = cleanDigits.startsWith('0')
      ? `92${cleanDigits.slice(1)}`
      : cleanDigits;
    const serial = savedDoc?.serial_number || 'PROVISIONAL DRAFT';
    const verifyUrl = savedDoc
      ? buildDeedVerificationUrl(savedDoc.serial_number, { checksum: deedChecksum })
      : window.location.origin;
    const title = isUrdu ? template.title_ur : template.title;
    const previewSnippet = draftText.trim().slice(0, 320);
    const msg = [
      `*${currentUser.business_name || currentUser.full_name}*`,
      `Document: ${title}`,
      `Serial: ${serial}`,
      savedDoc ? `Verify Online: ${verifyUrl}` : '',
      '',
      `${previewSnippet}${draftText.trim().length > 320 ? '...' : ''}`,
    ]
      .filter(Boolean)
      .join('\n');
    return normalizedDigits
      ? `https://wa.me/${normalizedDigits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  // Enforce package & subscription permissions
  const draftCheck = StorageService.canVendorAccessDocumentAction(currentUser, 'draft', template.id);
  const pdfCheck = StorageService.canVendorAccessDocumentAction(currentUser, 'pdf', template.id);
  const printCheck = StorageService.canVendorAccessDocumentAction(currentUser, 'print', template.id);
  const clauseCheck = StorageService.canVendorAccessDocumentAction(currentUser, 'clause_library', template.id);

  useEffect(() => {
    setDraftText(renderedText);
    setDraftLanguage(
      initialDraftLanguage || template.language || detectDraftScriptLanguage(renderedText)
    );
  }, [renderedText, initialDraftLanguage, template.language]);

  useEffect(() => {
    if (printSettings.showQrCode === false) {
      setQrDataUrl('');
      return;
    }
    let active = true;
    generateDeedQrDataUrl(currentSerial, {
      size: 160,
      margin: 1,
      checksum: deedChecksum,
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [currentSerial, deedChecksum, printSettings.showQrCode]);

  const recordPreviewVersion = (nextText: string, trigger: 'manual' | 'clause_insert' | 'text_edit', label?: string) => {
    const res = StorageService.saveDraftVersion({
      template,
      vendorId: currentUser.id,
      formValues,
      renderedPreviewText: nextText,
      label,
      trigger,
      skipIfUnchanged: true,
    });
    setDraftVersions(res.versions);
    return res;
  };

  const handleRevertPreviewVersion = (ver: DraftVersionSnapshot): { backupSaved: boolean } => {
    if (savedDoc) return { backupSaved: false };
    const latest = draftVersions[0];
    let backupSaved = false;
    if (
      !latest ||
      StorageService.computeDraftSnapshotSignature(latest.formValues, latest.renderedPreviewText) !==
        StorageService.computeDraftSnapshotSignature(formValues, draftText)
    ) {
      const backup = StorageService.saveDraftVersion({
        template,
        vendorId: currentUser.id,
        formValues,
        renderedPreviewText: draftText,
        label:
          lang === 'ur'
            ? `ورژن v${ver.versionNumber} پر واپسی سے قبل بیک اپ`
            : `Auto-backup before reverting to v${ver.versionNumber}`,
        trigger: 'before_revert',
        skipIfUnchanged: true,
      });
      backupSaved = backup.saved;
      setDraftVersions(backup.versions);
    }
    setDraftText(ver.renderedPreviewText);
    if (auditReport) setIsAuditStale(true);
    return { backupSaved };
  };

  const handleRunLegalReview = async () => {
    setRightPanelMode('audit');
    setIsAuditing(true);
    setAuditError(null);
    setIsAuditStale(false);

    try {
      const report = await runLegalRiskAudit({
        documentText: draftText,
        documentTitle: lang === 'ur' ? template.title_ur : template.title,
        categoryName: lang === 'ur' ? category.name_ur : category.name,
        subcategoryName: lang === 'ur' ? subcategory.name_ur : subcategory.name,
        uiLanguage: lang,
        documentLanguage: template.language,
      });
      setAuditReport(report);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to complete legal risk audit.';
      setAuditError(msg);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleAiTranslateDraft = async (explicitTarget?: 'ur' | 'en') => {
    if (!draftText.trim()) return;
    const currentScript = detectDraftScriptLanguage(draftText);
    const targetLang: 'ur' | 'en' =
      explicitTarget || (currentScript === 'ur' ? 'en' : 'ur');

    setIsTranslating(true);
    setSaveError(null);
    try {
      const templateTokens = template.fields.map((f) => `{{${f.placeholder_key}}}`);
      const varTokens = StorageService.getDynamicVariables().map((v) => v.token);
      const inlineTokens = extractDynamicPlaceholders(draftText, [...templateTokens, ...varTokens]);
      const knownPlaceholders = Array.from(
        new Set([...templateTokens, ...varTokens, ...inlineTokens])
      );

      const res = await runAiDraftTranslate({
        mode: 'translate',
        textOrPoints: draftText,
        targetLanguage: targetLang,
        categoryName: category.name,
        documentTitle: template.title,
        knownPlaceholders,
      });

      if (res.resultText) {
        const resolvedLang = res.targetLanguage || targetLang;
        setDraftText(res.resultText);
        setDraftLanguage(resolvedLang);
        if (auditReport) setIsAuditStale(true);
        if (!savedDoc) {
          recordPreviewVersion(
            res.resultText,
            'text_edit',
            resolvedLang === 'ur' ? 'AI اردو قانونی ترجمہ' : 'AI English Legal Translation'
          );
        }
        const totalPh = res.totalPlaceholders ?? inlineTokens.length;
        const preservedPh = res.preservedPlaceholders ?? totalPh;
        const phNote =
          totalPh > 0
            ? lang === 'ur'
              ? ` · ${preservedPh}/${totalPh} متغیرات محفوظ رہے`
              : ` · ${preservedPh}/${totalPh} dynamic placeholders preserved`
            : '';

        setTranslateNotice(
          resolvedLang === 'ur'
            ? lang === 'ur'
              ? `مسودہ کامیابی سے قانونی اردو میں ترجمہ کر دیا گیا${phNote}۔`
              : `Draft translated into formal Legal Urdu${phNote}.`
            : lang === 'ur'
            ? `مسودہ کامیابی سے انگریزی میں ترجمہ کر دیا گیا${phNote}۔`
            : `Draft translated into formal Legal English${phNote}.`
        );
        setTimeout(() => setTranslateNotice(null), 4000);
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'AI translation failed.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handlePopulateBilingualCounterpart = async () => {
    const counterpartLang: 'ur' | 'en' = isUrdu ? 'en' : 'ur';
    setIsTranslatingBilingual(true);
    setSaveError(null);
    try {
      const templateTokens = template.fields.map((f) => `{{${f.placeholder_key}}}`);
      const varTokens = StorageService.getDynamicVariables().map((v) => v.token);
      const inlineTokens = extractDynamicPlaceholders(draftText, [...templateTokens, ...varTokens]);
      const knownPlaceholders = Array.from(
        new Set([...templateTokens, ...varTokens, ...inlineTokens])
      );

      const res = await runAiDraftTranslate({
        mode: 'translate',
        textOrPoints: draftText,
        targetLanguage: counterpartLang,
        categoryName: category.name,
        documentTitle: template.title,
        knownPlaceholders,
      });

      if (res.resultText) {
        setBilingualSecondaryText(res.resultText);
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : 'Bilingual counterpart generation failed.');
    } finally {
      setIsTranslatingBilingual(false);
    }
  };

  const handleInsertSuggestedClause = (clauseTitle: string, suggestedText: string) => {
    if (savedDoc) return;
    const rawBlock = clauseTitle ? `${clauseTitle}:\n${suggestedText}` : suggestedText;
    const block = StorageService.applyDynamicVariablesToText(
      rawBlock,
      StorageService.getDynamicVariables()
    ).text;
    const nextText = draftText.trim() ? `${draftText.trim()}\n\n${block}` : block;
    setDraftText(nextText);
    setIsAuditStale(true);
    recordPreviewVersion(nextText, 'clause_insert', `Added suggested clause: ${clauseTitle}`);
    setInsertedClauseNotice(clauseTitle);
    setTimeout(() => setInsertedClauseNotice(null), 3000);
  };

  const handleSavePrintSettings = (newSettings: PrintSettings) => {
    StorageService.savePrintSettings(newSettings, category.id);
    const sanitized = StorageService.getPrintSettings(category.id);
    setPrintSettings(sanitized);
    setShowExecutionBoxes(Boolean(sanitized.includeExecutionBoxes));
  };

  const handleApplyPrintSettingsToAllCategories = (newSettings: PrintSettings) => {
    const sanitized = StorageService.savePrintSettingsToAllCategories(newSettings);
    setPrintSettings(sanitized);
    setShowExecutionBoxes(Boolean(sanitized.includeExecutionBoxes));
  };

  const isStampModeActive =
    printSettings.marginPreset === 'stamp_paper' || printSettings.marginTop >= 50;

  const handleToggleQuickStampMode = () => {
    const next: PrintSettings = isStampModeActive
      ? {
          ...printSettings,
          marginPreset: 'standard',
          marginTop: 18,
          marginBottom: 18,
          marginLeft: 18,
          marginRight: 18,
          showStampCalibrationGuide: false,
        }
      : {
          ...printSettings,
          templateStyle: 'standard',
          showWatermark: false,
          marginPreset: 'stamp_paper',
          marginTop: 85,
          marginBottom: 15,
          marginLeft: 18,
          marginRight: 18,
          showStampCalibrationGuide: true,
        };
    handleSavePrintSettings(next);
  };

  const handleInsertClauseToDraft = (clauseText: string, clause?: LegalClause) => {
    const clauseHeading = clause ? (isUrdu ? clause.title_ur : clause.title) : '';
    const rawBlock = clauseHeading ? `${clauseHeading}:\n${clauseText}` : clauseText;
    const block = StorageService.applyDynamicVariablesToText(
      rawBlock,
      StorageService.getDynamicVariables()
    ).text;
    const nextText = draftText.trim() ? `${draftText.trim()}\n\n${block}` : block;
    setDraftText(nextText);
    if (auditReport) setIsAuditStale(true);
    recordPreviewVersion(nextText, 'clause_insert', clauseHeading ? `Inserted clause: ${clauseHeading}` : undefined);
    setInsertedClauseNotice(clauseHeading || (isUrdu ? 'نئی قانونی شق' : 'Legal clause'));
    setTimeout(() => setInsertedClauseNotice(null), 3000);
  };

  const ensureDocumentAffirmationAccepted = (): boolean => {
    if (docAffirmationChecked) return true;
    setAffirmationHighlight(true);
    setSaveError(
      lang === 'ur'
        ? 'دستاویز مکمل، محفوظ، پرنٹ یا ڈاؤن لوڈ کرنے سے پہلے نیچے دیا گیا لازمی وینڈر تصدیقی اقرار نامہ ٹک (✓) کرنا ضروری ہے۔'
        : 'You must tick the mandatory vendor certification affirmation box below before finalizing, printing, or downloading this document.'
    );
    affirmationBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => setAffirmationHighlight(false), 3000);
    return false;
  };

  // Handle Save Document
  const handleSave = () => {
    if (!ensureDocumentAffirmationAccepted()) return;
    if (!draftCheck.allowed) {
      setSaveError(
        (lang === 'ur' ? draftCheck.messageUr : draftCheck.messageEn) ||
          'Document drafting/saving is disabled for your current package.'
      );
      return;
    }

    setIsSaving(true);
    setSaveError(null);

    const hasExecutionAssets = Object.values(executionMedia).some(
      (m) => m && (m.signature || m.thumb || m.photo || m.name || m.cnic)
    );
    const enrichedFormValues = hasExecutionAssets
      ? { ...formValues, __execution_media: executionMedia }
      : formValues;

    const res = StorageService.saveGeneratedDocument(
      {
        vendor_id: currentUser.id,
        vendor_name: currentUser.full_name,
        vendor_code: currentUser.vendor_code,
        category_id: category.id,
        category_name: category.name,
        category_name_ur: category.name_ur,
        subcategory_id: subcategory.id,
        subcategory_name: subcategory.name,
        subcategory_name_ur: subcategory.name_ur,
        form_id: template.id,
        form_title: template.title,
        form_title_ur: template.title_ur,
        template_id: template.id,
        template_version: template.version,
        form_values: enrichedFormValues,
        final_rendered_text: draftText,
        language: draftLanguage,
        status: 'finalized',
        document_affirmation: {
          accepted: true,
          statement_ur: MANDATORY_DOCUMENT_AFFIRMATION_UR,
          accepted_by_vendor_id: currentUser.id,
          accepted_by_vendor_code: currentUser.vendor_code,
          accepted_by_name: currentUser.full_name,
          accepted_at: new Date().toISOString(),
        },
      },
      currentUser
    );

    setIsSaving(false);

    if (!res.success || !res.document) {
      setSaveError(res.error || 'Failed to save document. Please check package quota limits.');
      return;
    }

    setSavedDoc(res.document);
    setSaveSuccess(true);
    if (onDocumentSaved) {
      onDocumentSaved(res.document);
    }
  };

  const openPrintStudioFallback = async () => {
    setPrintStudioState({
      open: true,
      loading: true,
      blobUrl: null,
      fileName: 'Legal_Document.pdf',
      pageDataUrls: [],
      paperLabel: printSettings.paperSize === 'legal' ? 'Legal (8.5 × 14 in)' : 'A4 (210 × 297 mm)',
      error: null,
    });
    try {
      const built = await buildLegalDocumentPdf({
        title: template.title,
        titleUr: template.title_ur,
        categoryName: category.name,
        categoryNameUr: category.name_ur,
        subcategoryName: subcategory.name,
        subcategoryNameUr: subcategory.name_ur,
        language: draftLanguage,
        uiLanguage: lang,
        bodyText: draftText,
        isBilingualMode,
        bilingualSecondaryText: isBilingualMode ? bilingualSecondaryText : undefined,
        serialNumber: savedDoc?.serial_number,
        sequenceNumber: savedDoc?.sequence_number,
        issuedDate: savedDoc
          ? savedDoc.created_at.split('T')[0]
          : new Date().toISOString().split('T')[0],
        status: savedDoc?.status || 'draft',
        cancellationReason: savedDoc?.cancellation_reason,
        vendorName: currentUser.full_name,
        vendorCode: currentUser.vendor_code,
        businessName: currentUser.business_name,
        vendorMobile: currentUser.mobile,
        printSettings,
        showExecutionBoxes,
        executionMedia: mergedExecutionMedia,
        extraWitnesses,
        qrDataUrl,
        checksum: deedChecksum,
        fileNameBase: savedDoc
          ? `${savedDoc.serial_number}_${template.title}`
          : `${template.title}_${Date.now()}`,
        autoPrint: true,
      });
      const blobUrl = URL.createObjectURL(built.pdf.output('blob'));
      const printSheet = await createAutoPrintSheetUrl({
        title: template.title,
        paperSize: printSettings.paperSize === 'legal' ? 'legal' : 'a4',
        pageDataUrls: built.pageDataUrls,
      });
      setPrintStudioState({
        open: true,
        loading: false,
        blobUrl,
        printSheetUrl: printSheet?.url || blobUrl,
        fileName: built.fileName,
        pageDataUrls: built.pageDataUrls,
        paperLabel: printSettings.paperSize === 'legal' ? 'Legal (8.5 × 14 in)' : 'A4 (210 × 297 mm)',
        error: null,
      });
    } catch (err) {
      console.error('Legal Print Studio fallback error:', err);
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

  // Handle Native Print (with iframe-sandbox Print Studio fallback)
  const handlePrint = () => {
    if (!ensureDocumentAffirmationAccepted()) return;
    if (!printCheck.allowed) {
      setSaveError(
        (lang === 'ur' ? printCheck.messageUr : printCheck.messageEn) ||
          'Printing is disabled for your current package.'
      );
      return;
    }
    if (savedDoc) {
      StorageService.updateDocumentStatus(savedDoc.id, 'printed', currentUser);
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
        void openPrintStudioFallback();
      }
    }, 320);
  };

  const downscaleImageFileToDataUrl = (file: File, maxDim = 320): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result || ''));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => reject(new Error('Invalid image file'));
        img.src = String(reader.result || '');
      };
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.readAsDataURL(file);
    });

  const handleUploadSlotMedia = async (
    slotKey: ExecutionSlotKey,
    field: 'signature' | 'thumb' | 'photo',
    file?: File | null
  ) => {
    if (!file) return;
    try {
      const dataUrl = await downscaleImageFileToDataUrl(file, field === 'signature' ? 380 : 280);
      setExecutionMedia((prev) => ({
        ...prev,
        [slotKey]: {
          ...(prev[slotKey] || {}),
          [field]: dataUrl,
        },
      }));
      setShowExecutionBoxes(true);
    } catch {
      setSaveError(
        lang === 'ur'
          ? 'تصویر لوڈ کرنے میں مسئلہ پیش آیا۔ براہ کرم درست PNG/JPG فائل منتخب کریں۔'
          : 'Could not load image file. Please select a valid PNG or JPG.'
      );
    }
  };

  const openSignaturePad = (slotKey: ExecutionSlotKey, label: string) => {
    const existing = executionMedia[slotKey];
    const resolved = mergedExecutionMedia[slotKey];
    setSlotIdentityName(existing?.name || resolved?.name || '');
    setSlotIdentityCnic(existing?.cnic || resolved?.cnic || '');
    setSignaturePadTarget({ slotKey, label });
    hasDrawnStrokeRef.current = Boolean(existing?.signature);
    setTimeout(() => {
      const canvas = sigCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (existing?.signature) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        };
        img.src = existing.signature;
      }
    }, 30);
  };

  const clearSignatureCanvas = () => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnStrokeRef.current = false;
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleSigPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    isDrawingSigRef.current = true;
    hasDrawnStrokeRef.current = true;
  };

  const handleSigPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingSigRef.current) return;
    const canvas = sigCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const handleSigPointerUp = () => {
    isDrawingSigRef.current = false;
  };

  const handleSaveSignaturePad = () => {
    if (!signaturePadTarget) return;
    const canvas = sigCanvasRef.current;
    const sigUrl = canvas && hasDrawnStrokeRef.current ? canvas.toDataURL('image/png') : undefined;
    setExecutionMedia((prev) => ({
      ...prev,
      [signaturePadTarget.slotKey]: {
        ...(prev[signaturePadTarget.slotKey] || {}),
        signature: sigUrl,
        name: slotIdentityName.trim() || undefined,
        cnic: slotIdentityCnic.trim() || undefined,
      },
    }));
    setShowExecutionBoxes(true);
    setSignaturePadTarget(null);
  };

  // Handle High-DPI Multi-Page Legal PDF Download via jsPDF compositor
  const handleDownloadPdf = async () => {
    if (!ensureDocumentAffirmationAccepted()) return;
    if (!pdfCheck.allowed) {
      setSaveError(
        (lang === 'ur' ? pdfCheck.messageUr : pdfCheck.messageEn) ||
          'PDF download is disabled for your current package.'
      );
      return;
    }
    setIsGeneratingPdf(true);
    setSaveError(null);

    try {
      await exportLegalDocumentToPdf({
        title: template.title,
        titleUr: template.title_ur,
        categoryName: category.name,
        categoryNameUr: category.name_ur,
        subcategoryName: subcategory.name,
        subcategoryNameUr: subcategory.name_ur,
        language: draftLanguage,
        uiLanguage: lang,
        bodyText: draftText,
        isBilingualMode,
        bilingualSecondaryText: isBilingualMode ? bilingualSecondaryText : undefined,
        serialNumber: savedDoc?.serial_number,
        sequenceNumber: savedDoc?.sequence_number,
        issuedDate: savedDoc
          ? savedDoc.created_at.split('T')[0]
          : new Date().toISOString().split('T')[0],
        status: savedDoc?.status || 'draft',
        cancellationReason: savedDoc?.cancellation_reason,
        vendorName: currentUser.full_name,
        vendorCode: currentUser.vendor_code,
        businessName: currentUser.business_name,
        vendorMobile: currentUser.mobile,
        printSettings,
        showExecutionBoxes,
        executionMedia: mergedExecutionMedia,
        extraWitnesses,
        qrDataUrl,
        checksum: deedChecksum,
        fileNameBase: savedDoc
          ? `${savedDoc.serial_number}_${template.title}`
          : `${template.title}_${Date.now()}`,
      });

      if (savedDoc) {
        StorageService.updateDocumentStatus(savedDoc.id, 'printed', currentUser);
      }
    } catch (err) {
      console.error('PDF Generation failed:', err);
      setSaveError(
        isUrdu
          ? 'پی ڈی ایف تیار کرنے میں مسئلہ پیش آیا۔ براہ کرم دوبارہ کوشش کریں۔'
          : 'Unable to generate PDF document. Please try again.'
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Handle Editable MS Word (.docx) Download
  const handleDownloadDocx = async () => {
    if (!ensureDocumentAffirmationAccepted()) return;
    if (!pdfCheck.allowed) {
      setSaveError(
        (lang === 'ur' ? pdfCheck.messageUr : pdfCheck.messageEn) ||
          'Document export is disabled for your current package.'
      );
      return;
    }
    setIsGeneratingDocx(true);
    setSaveError(null);
    try {
      await downloadLegalDeedDocx({
        title: template.title,
        titleUr: template.title_ur,
        categoryName: category.name,
        categoryNameUr: category.name_ur,
        subcategoryName: subcategory.name,
        subcategoryNameUr: subcategory.name_ur,
        language: draftLanguage,
        bodyText: draftText,
        isBilingualMode,
        bilingualSecondaryText: isBilingualMode ? bilingualSecondaryText : undefined,
        serialNumber: savedDoc?.serial_number,
        issuedDate: savedDoc
          ? savedDoc.created_at.split('T')[0]
          : new Date().toISOString().split('T')[0],
        vendorName: currentUser.full_name,
        vendorCode: currentUser.vendor_code,
        businessName: currentUser.business_name,
        vendorMobile: currentUser.mobile,
        paperSize: printSettings.paperSize === 'legal' ? 'legal' : 'a4',
        showExecutionBoxes,
        executionMedia: mergedExecutionMedia,
        extraWitnesses,
        fileNameBase: savedDoc
          ? `${savedDoc.serial_number}_${template.title}`
          : `${template.title}_${Date.now()}`,
      });
    } catch (err) {
      console.error('DOCX Generation failed:', err);
      setSaveError(
        lang === 'ur'
          ? 'ورڈ (.docx) فائل تیار کرنے میں مسئلہ پیش آیا۔ براہ کرم دوبارہ کوشش کریں۔'
          : 'Unable to generate Word (.docx) document. Please try again.'
      );
    } finally {
      setIsGeneratingDocx(false);
    }
  };

  const existingRegisterEntry = savedDoc
    ? StorageService.findWaseeqaEntryForDocument(currentUser.id, savedDoc)
    : null;

  const handleSavePartyToClients = (
    party: {
      full_name: string;
      father_name: string;
      cnic: string;
      mobile: string;
      address: string;
      city: string;
    },
    roleLabel: string,
    overrideMobile?: string
  ) => {
    setClientSaveNotice(null);
    const mobileCandidate = (overrideMobile !== undefined ? overrideMobile : party.mobile || '').trim();
    if (mobileCandidate.replace(/\D/g, '').length < 7) {
      setPendingPartyForPhone({
        roleLabel,
        full_name: party.full_name,
        father_name: party.father_name,
        cnic: party.cnic,
        address: party.address,
        city: party.city,
        mobile: mobileCandidate,
      });
      return;
    }

    const cleanCnicDigits = (party.cnic || '').replace(/\D/g, '');
    const res = StorageService.createClient(currentUser, {
      client_type: 'individual',
      full_name: party.full_name,
      father_or_representative_name: party.father_name || undefined,
      mobile: mobileCandidate,
      address: party.address || party.city || 'Chamber Record',
      city: party.city || undefined,
      cnic: cleanCnicDigits.length === 13 ? party.cnic : undefined,
      notes: savedDoc
        ? `Added from saved deed ${savedDoc.serial_number} (${savedDoc.form_title})`
        : `Added from draft (${template.title})`,
    });

    if (res.success && res.client) {
      setPendingPartyForPhone(null);
      setClientSaveNotice({
        type: 'ok',
        text:
          lang === 'ur'
            ? `${party.full_name} (${res.client.client_code}) کامیابی سے کلائنٹ ڈائریکٹری میں محفوظ ہو گئے۔`
            : `${party.full_name} (${res.client.client_code}) saved to Client Directory.`,
      });
      onClientAdded?.();
    } else {
      setClientSaveNotice({
        type: 'err',
        text: res.error || (lang === 'ur' ? 'کلائنٹ محفوظ نہیں ہو سکا۔' : 'Could not save client.'),
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-200/90 dark:bg-slate-950/85 backdrop-blur-md flex flex-col justify-between overflow-y-auto p-3 sm:p-6 print-modal-root">
      {/* Dynamic Native @page Size & Multi-Page Stamp Paper Margins */}
      {(() => {
        const safeTopMm = Math.max(10, Math.min(140, Number(printSettings.marginTop ?? 18)));
        const safeBottomMm = Math.max(12, Math.min(50, Number(printSettings.marginBottom ?? 18)));
        const safeLeftMm = Math.max(10, Math.min(45, Number(printSettings.marginLeft ?? 18)));
        const safeRightMm = Math.max(10, Math.min(45, Number(printSettings.marginRight ?? 18)));
        const continuationTopMm =
          printSettings.marginPreset === 'stamp_paper' || safeTopMm >= 50
            ? 18
            : safeTopMm;
        return (
          <style>{`
            @page {
              size: ${printSettings.paperSize === 'legal' ? 'legal' : 'A4'} portrait;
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

      {/* Top Modal Navigation & Action Bar */}
      <div className="max-w-5xl w-full mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 shadow-lg dark:shadow-2xl mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 no-print">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-amber-500 dark:bg-amber-400 text-white dark:text-slate-950 font-bold">
              PREVIEW MODE
            </span>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              Lang: {draftLanguage.toUpperCase()} · Version: v{template.version}
            </span>
            {savedDoc && (
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono bg-amber-50 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-400/40 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>SERIAL: {savedDoc.serial_number}</span>
              </span>
            )}
            {savedDoc && savedDoc.status === 'cancelled' && (
              <span className="px-2 py-0.5 rounded-lg text-xs font-mono bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-bold flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>CANCELLED</span>
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-serif mt-1">
            {isUrdu ? template.title_ur : template.title}
          </h2>
          <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
            {printSettings.templateStyle === 'official' ? 'Official Chamber' : 'Standard Clean'} ·{' '}
            {printSettings.paperSize.toUpperCase()} ·{' '}
            {printSettings.showWatermark ? 'Watermark On' : 'Watermark Off'} ·{' '}
            Margins {printSettings.marginTop}/{printSettings.marginBottom}/{printSettings.marginLeft}/{printSettings.marginRight}mm
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {!savedDoc ? (
            <>
              <button
                onClick={onEditValues}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                {isUrdu ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
                <span>{isUrdu ? 'ترمیم کریں (Edit)' : 'Edit Values'}</span>
              </button>
              <button
                onClick={() => {
                  if (clauseCheck.allowed) setIsClauseLibOpen(true);
                  else setSaveError((lang === 'ur' ? clauseCheck.messageUr : clauseCheck.messageEn) || '');
                }}
                disabled={!clauseCheck.allowed}
                title={!clauseCheck.allowed ? (lang === 'ur' ? clauseCheck.messageUr : clauseCheck.messageEn) : undefined}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  clauseCheck.allowed
                    ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-600/20 dark:hover:bg-emerald-600/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/40'
                    : 'bg-slate-100 dark:bg-slate-800/70 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 cursor-not-allowed'
                }`}
              >
                {clauseCheck.allowed ? (
                  <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                )}
                <span>{lang === 'ur' ? 'شق شامل کریں' : 'Insert Clause'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (isEditingBody) {
                    recordPreviewVersion(draftText, 'text_edit', lang === 'ur' ? 'متن میں براہِ راست ترمیم' : 'Direct contract text edit');
                  }
                  setIsEditingBody((prev) => !prev);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  isEditingBody
                    ? 'bg-emerald-700 dark:bg-emerald-600 text-white border-emerald-600 dark:border-emerald-500'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {isEditingBody ? <Check className="w-4 h-4" /> : <Edit3 className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
                <span>{isEditingBody ? (lang === 'ur' ? 'ترمیم مکمل' : 'Done Editing') : lang === 'ur' ? 'متن ترمیم' : 'Edit Text'}</span>
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || !draftCheck.allowed}
                title={!draftCheck.allowed ? (lang === 'ur' ? draftCheck.messageUr : draftCheck.messageEn) : undefined}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap shrink-0 ${
                  draftCheck.allowed
                    ? 'bg-emerald-700 hover:bg-emerald-600 text-white dark:bg-amber-400 dark:hover:bg-amber-300 dark:text-slate-950 disabled:opacity-50'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700 cursor-not-allowed'
                }`}
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : draftCheck.allowed ? (
                  <Save className="w-4 h-4" />
                ) : (
                  <Lock className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                )}
                <span>{isUrdu ? 'دستاویز محفوظ کریں' : 'Save Document'}</span>
              </button>
            </>
          ) : (
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 whitespace-nowrap shrink-0">
              <CheckCircle2 className="w-4 h-4" />
              <span>{isUrdu ? 'محفوظ شدہ' : 'Document Saved'}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleRunLegalReview}
            disabled={isAuditing}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isAuditOpen
                ? 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 border-sky-500 dark:border-sky-400 font-bold'
                : 'bg-sky-50 hover:bg-sky-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-sky-700 dark:text-sky-200 border-sky-200 dark:border-sky-500/40'
            }`}
          >
            {isAuditing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldAlert className="w-4 h-4" />
            )}
            <span>{lang === 'ur' ? 'AI قانونی رسک آڈٹ' : 'AI Legal Risk Audit'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleAiTranslateDraft()}
            disabled={isTranslating}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold border bg-violet-50 hover:bg-violet-100 dark:bg-violet-500/15 dark:hover:bg-violet-500/25 text-violet-800 dark:text-violet-200 border-violet-200 dark:border-violet-500/40 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {isTranslating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Languages className="w-4 h-4" />
            )}
            <span>
              {isTranslating
                ? lang === 'ur'
                  ? 'ترجمہ جاری ہے...'
                  : 'Translating...'
                : isUrdu
                ? lang === 'ur'
                  ? 'AI ترجمہ (UR → EN)'
                  : 'AI Translate (UR → EN)'
                : lang === 'ur'
                ? 'AI ترجمہ (EN → UR)'
                : 'AI Translate (EN → UR)'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !isBilingualMode;
              setIsBilingualMode(next);
              if (next && !bilingualSecondaryText.trim() && !isTranslatingBilingual) {
                void handlePopulateBilingualCounterpart();
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isBilingualMode
                ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-300 font-bold'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
            title={
              lang === 'ur'
                ? 'انگریزی اور اردو دونوں زبانوں میں آمنے سامنے پرنٹ کریں'
                : 'Enable Side-by-Side 2-Column English + Urdu Bilingual Print Mode'
            }
          >
            <Columns2 className="w-4 h-4" />
            <span>{lang === 'ur' ? 'دو لسانی 2-کالم پرنٹ' : '2-Col Bilingual'}</span>
          </button>

          {!savedDoc && (
            <button
              type="button"
              onClick={() => {
                setDraftVersions(StorageService.getDraftVersions(template.id, currentUser.id));
                setRightPanelMode((prev) => (prev === 'history' ? 'none' : 'history'));
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                isHistoryOpen
                  ? 'bg-slate-900 dark:bg-amber-400 text-white dark:text-slate-950 border-slate-900 dark:border-amber-300 font-bold'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              <History className="w-4 h-4" />
              <span>{lang === 'ur' ? 'ورژن ہسٹری' : 'Version History'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleQuickStampMode}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isStampModeActive
                ? 'bg-emerald-700 text-white border-emerald-700'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Stamp className="w-4 h-4" />
            <span>{lang === 'ur' ? 'اسٹامپ پیپر (85mm)' : 'Stamp Paper (85mm)'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPrintSettingsOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{lang === 'ur' ? 'پرنٹ سیٹنگز' : 'Print Settings'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={!printCheck.allowed}
            title={!printCheck.allowed ? (lang === 'ur' ? printCheck.messageUr : printCheck.messageEn) : undefined}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              printCheck.allowed
                ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700'
                : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 cursor-not-allowed'
            }`}
          >
            {printCheck.allowed ? (
              <Printer className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            ) : (
              <Lock className="w-4 h-4 text-rose-500 dark:text-rose-400" />
            )}
            <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf || !pdfCheck.allowed}
            title={!pdfCheck.allowed ? (lang === 'ur' ? pdfCheck.messageUr : pdfCheck.messageEn) : undefined}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              pdfCheck.allowed
                ? 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700 disabled:opacity-50'
                : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 cursor-not-allowed'
            }`}
          >
            {isGeneratingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin text-amber-600 dark:text-amber-400" />
            ) : pdfCheck.allowed ? (
              <Download className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            ) : (
              <Lock className="w-4 h-4 text-rose-500 dark:text-rose-400" />
            )}
            <span>{isUrdu ? 'پی ڈی ایف' : 'Download PDF'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadDocx}
            disabled={isGeneratingDocx || !pdfCheck.allowed}
            title={
              !pdfCheck.allowed
                ? (lang === 'ur' ? pdfCheck.messageUr : pdfCheck.messageEn)
                : lang === 'ur'
                ? 'ایڈیٹ ایبل مائیکروسافٹ ورڈ (.docx) فائل ڈاؤن لوڈ کریں'
                : 'Download Editable Microsoft Word (.docx) Document'
            }
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              pdfCheck.allowed
                ? 'bg-sky-50 hover:bg-sky-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-sky-800 dark:text-sky-200 border-sky-200 dark:border-sky-500/40 disabled:opacity-50'
                : 'bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-700 cursor-not-allowed'
            }`}
          >
            {isGeneratingDocx ? (
              <Loader2 className="w-4 h-4 animate-spin text-sky-600 dark:text-sky-400" />
            ) : pdfCheck.allowed ? (
              <FileDown className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            ) : (
              <Lock className="w-4 h-4 text-rose-500 dark:text-rose-400" />
            )}
            <span>{lang === 'ur' ? 'ورڈ (.docx)' : 'Word (.docx)'}</span>
          </button>

          {savedDoc && (
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <QrCode className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              <span>{lang === 'ur' ? 'QR تصدیق / ڈاؤن لوڈ' : 'QR Verify / PNG'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowExecutionBoxes((prev) => !prev)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              showExecutionBoxes
                ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 border-amber-400 dark:border-amber-500/50 font-bold'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
            }`}
            title={
              lang === 'ur'
                ? 'فریقین اور گواہان کے دستخط، انگوٹھے اور تصویر کے خانے پرنٹ میں شامل کریں'
                : 'Toggle Party & Witness Signature, Thumb & Photo Execution Boxes'
            }
          >
            <Fingerprint className="w-4 h-4 text-amber-700 dark:text-amber-400" />
            <span>{lang === 'ur' ? 'گواہ / انگوٹھا خانے' : 'Sign & Thumb Boxes'}</span>
          </button>

          <button
            type="button"
            onClick={() => setWaPopoverOpen((o) => !o)}
            className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-500/40 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            <span>{lang === 'ur' ? 'واٹس ایپ شیئر' : 'WhatsApp'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label={isUrdu ? 'بند کریں' : 'Close preview'}
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Quick WhatsApp Share Strip */}
      {waPopoverOpen && (
        <div className="max-w-5xl w-full mx-auto p-3.5 mb-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700/60 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs no-print">
          <div className="flex items-center gap-2 min-w-0">
            <MessageCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-bold text-slate-900 dark:text-white">
              {lang === 'ur'
                ? 'کلائنٹ کو واٹس ایپ پر مسودہ و تصدیقی لنک بھیجیں:'
                : 'Send Draft Summary & QR Verification Link on WhatsApp:'}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              dir="ltr"
              value={waPhone}
              onChange={(e) => setWaPhone(e.target.value)}
              placeholder="03001234567 (optional)"
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-white w-44"
            />
            <a
              href={buildWhatsAppShareHref()}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{lang === 'ur' ? 'واٹس ایپ کھولیں' : 'Open WhatsApp'}</span>
            </a>
            <button
              type="button"
              onClick={() => setWaPopoverOpen(false)}
              className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Mandatory Pre-Finalization / Pre-Print Vendor Affirmation (Requirement #8) */}
      <div
        ref={affirmationBoxRef}
        className={`max-w-5xl w-full mx-auto p-4 mb-4 rounded-2xl border-2 transition-all no-print ${
          docAffirmationChecked
            ? 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500/70'
            : affirmationHighlight
            ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 ring-2 ring-rose-500/40'
            : 'bg-amber-50 dark:bg-amber-950/30 border-amber-500/70'
        }`}
      >
        <div className="flex items-start gap-3">
          <ShieldAlert
            className={`w-5 h-5 shrink-0 mt-1 ${
              docAffirmationChecked ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-amber-900 dark:text-amber-300">
                {lang === 'ur'
                  ? 'لازمی وینڈر تصدیقی اقرار نامہ (دستاویز مکمل یا پرنٹ کرنے سے پہلے)'
                  : 'Mandatory Vendor Certification Before Finalizing / Printing'}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  docAffirmationChecked
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white'
                }`}
              >
                {docAffirmationChecked
                  ? lang === 'ur'
                    ? 'تصدیق شدہ ✓'
                    : 'CERTIFIED ✓'
                  : lang === 'ur'
                  ? 'مکمل / پرنٹ سے پہلے لازمی'
                  : 'REQUIRED BEFORE PRINT / SAVE'}
              </span>
            </div>

            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={docAffirmationChecked}
                onChange={(e) => {
                  setDocAffirmationChecked(e.target.checked);
                  if (e.target.checked && saveError) setSaveError(null);
                }}
                className="w-5 h-5 mt-1 accent-emerald-600 shrink-0 cursor-pointer"
              />
              <div className="space-y-1">
                <p dir="rtl" className="font-urdu text-base leading-loose font-semibold text-slate-900 dark:text-white">
                  "{MANDATORY_DOCUMENT_AFFIRMATION_UR}"
                </p>
                <p dir="ltr" className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {MANDATORY_DOCUMENT_AFFIRMATION_EN}
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {saveError && (
        <div className="max-w-5xl w-full mx-auto p-4 mb-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-3 no-print">
          <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {insertedClauseNotice && (
        <div className="max-w-5xl w-full mx-auto p-3.5 mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/35 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-3 no-print">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {lang === 'ur'
              ? `"${insertedClauseNotice}" موجودہ دستاویز کے آخر میں کامیابی سے شامل کر دی گئی ہے۔`
              : `Clause "${insertedClauseNotice}" has been inserted into your document draft.`}
          </span>
        </div>
      )}

      {translateNotice && (
        <div className="max-w-5xl w-full mx-auto p-3.5 mb-4 rounded-xl bg-violet-50 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/35 text-violet-900 dark:text-violet-200 text-xs flex items-center gap-3 no-print">
          <Sparkles className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
          <span>{translateNotice}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="max-w-5xl w-full mx-auto p-4 mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-3 no-print">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {isUrdu
              ? 'قانونی دستاویز کامیابی سے محفوظ ہو گئی اور آپ کے کوٹہ سے 1 شمار کر لیا گیا ہے۔'
              : 'Legal document successfully saved to your archive. Quota counter updated.'}
          </span>
        </div>
      )}

      {/* Post-Save / Archived Quick Workflow Strip: Waseeqa Register + Save Party to Clients */}
      {savedDoc && (
        <div className="max-w-5xl w-full mx-auto p-3.5 mb-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2.5 text-xs no-print">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {lang === 'ur'
                  ? 'چیمبر فاسٹ ایکشنز (وثیقہ رجسٹر و کلائنٹ ریکارڈ):'
                  : 'Chamber Quick Actions (Waseeqa Register & Client Directory):'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenWaseeqaRegister && (
                <button
                  type="button"
                  onClick={() => onOpenWaseeqaRegister(savedDoc)}
                  className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
                    existingRegisterEntry
                      ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700/60'
                      : 'bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-500/40'
                  }`}
                >
                  <BookOpenCheck className="w-3.5 h-3.5" />
                  <span>
                    {existingRegisterEntry
                      ? lang === 'ur'
                        ? `رجسٹر میں درج: ${existingRegisterEntry.register_no}`
                        : `Logged in Register (${existingRegisterEntry.register_no})`
                      : lang === 'ur'
                      ? 'وثیقہ رجسٹر میں درج کریں'
                      : 'Log in Waseeqa Register'}
                  </span>
                </button>
              )}

              {extractedParties.party1 && (
                <button
                  type="button"
                  onClick={() =>
                    handleSavePartyToClients(
                      extractedParties.party1!,
                      lang === 'ur' ? 'فریقِ اول' : 'Party 1'
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-sky-500/15 dark:hover:bg-sky-500/25 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-500/40 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'ur'
                      ? `فریقِ اول محفوظ کریں (${extractedParties.party1.full_name})`
                      : `Save Party 1 (${extractedParties.party1.full_name})`}
                  </span>
                </button>
              )}

              {extractedParties.party2 && (
                <button
                  type="button"
                  onClick={() =>
                    handleSavePartyToClients(
                      extractedParties.party2!,
                      lang === 'ur' ? 'فریقِ دوم' : 'Party 2'
                    )
                  }
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    {lang === 'ur'
                      ? `فریقِ دوم محفوظ کریں (${extractedParties.party2.full_name})`
                      : `Save Party 2 (${extractedParties.party2.full_name})`}
                  </span>
                </button>
              )}
            </div>
          </div>

          {pendingPartyForPhone && (
            <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sky-900 dark:text-sky-200 font-semibold">
                {lang === 'ur'
                  ? `${pendingPartyForPhone.full_name} کا موبائل نمبر کلائنٹ ریکارڈ کے لیے درج کریں:`
                  : `Enter mobile number to save ${pendingPartyForPhone.full_name} in Client Directory:`}
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  dir="ltr"
                  value={pendingPartyForPhone.mobile}
                  onChange={(e) =>
                    setPendingPartyForPhone((prev) =>
                      prev ? { ...prev, mobile: e.target.value } : null
                    )
                  }
                  placeholder="03001234567"
                  className="bg-white dark:bg-slate-900 border border-sky-300 dark:border-sky-700 rounded-lg px-2.5 py-1 font-mono text-xs w-40"
                />
                <button
                  type="button"
                  onClick={() =>
                    handleSavePartyToClients(
                      pendingPartyForPhone,
                      pendingPartyForPhone.roleLabel,
                      pendingPartyForPhone.mobile
                    )
                  }
                  className="px-3 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs"
                >
                  {lang === 'ur' ? 'محفوظ کریں' : 'Save Client'}
                </button>
                <button
                  type="button"
                  onClick={() => setPendingPartyForPhone(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {clientSaveNotice && (
            <div
              className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                clientSaveNotice.type === 'ok'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-200'
                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-700/60 text-amber-900 dark:text-amber-200'
              }`}
            >
              {clientSaveNotice.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              )}
              <span>{clientSaveNotice.text}</span>
            </div>
          )}
        </div>
      )}

      {/* Side-by-Side Bilingual Counterpart Editor Bar (Screen Only) */}
      {isBilingualMode && (
        <div className="max-w-5xl w-full mx-auto p-4 mb-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700/60 shadow-lg space-y-2.5 text-xs no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
              <Columns2 className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
              <span>
                {lang === 'ur'
                  ? `دو لسانی پرنٹ کالم (${isUrdu ? 'انگریزی بائیں کالم' : 'اردو دائیں کالم'} متن درج / AI ترجمہ کریں)`
                  : `Side-by-Side Bilingual Mode — ${isUrdu ? 'Left English Column' : 'Right Urdu Column'} Counterpart`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePopulateBilingualCounterpart}
                disabled={isTranslatingBilingual}
                className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {isTranslatingBilingual ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Languages className="w-3.5 h-3.5" />}
                <span>
                  {isTranslatingBilingual
                    ? lang === 'ur'
                      ? 'دوسرا کالم تیار ہو رہا ہے...'
                      : 'Translating counterpart...'
                    : lang === 'ur'
                    ? 'AI سے دوسرا کالم خودکار پُر کریں'
                    : 'AI Auto-Fill Counterpart'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsBilingualMode(false)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
              >
                {lang === 'ur' ? 'سنگل کالم' : 'Single Column'}
              </button>
            </div>
          </div>
          <textarea
            rows={4}
            dir={isUrdu ? 'ltr' : 'rtl'}
            value={bilingualSecondaryText}
            onChange={(e) => setBilingualSecondaryText(e.target.value)}
            placeholder={
              isUrdu
                ? 'Left column English translation will appear here (editable)...'
                : 'دائیں کالم کا اردو ترجمہ یہاں لکھیں یا AI بٹن سے پُر کریں...'
            }
            className={`w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 p-2.5 text-xs text-slate-900 dark:text-white ${
              isUrdu ? 'font-serif' : 'font-urdu'
            }`}
          />
        </div>
      )}

      {/* ========================================================================= */}
      {/* HIGH-FIDELITY LEGAL STAMP & DOCUMENT CONTAINER (TARGET FOR PRINT & PDF) */}
      {/* ========================================================================= */}
      <div
        className={`flex-1 w-full mx-auto pb-8 ${
          rightPanelMode !== 'none'
            ? 'max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
            : 'max-w-4xl flex justify-center'
        }`}
      >
        <div className={rightPanelMode !== 'none' ? 'lg:col-span-7 flex justify-center w-full' : 'w-full flex justify-center'}>
          <div
            id="printable-legal-document"
            ref={printAreaRef}
            data-paper-size={printSettings.paperSize}
            className={`w-full bg-white text-slate-900 rounded-xl shadow-2xl border border-slate-300 relative print-page printable-document ${
              isUrdu ? 'font-urdu' : 'font-sans'
            }`}
            dir={isUrdu ? 'rtl' : 'ltr'}
          style={{
            minHeight: printSettings.paperSize === 'legal' ? '356mm' : '297mm',
            maxWidth: printSettings.paperSize === 'legal' ? '216mm' : '210mm',
            paddingTop: `${printSettings.marginTop}mm`,
            paddingBottom: `${printSettings.marginBottom}mm`,
            paddingLeft: `${printSettings.marginLeft}mm`,
            paddingRight: `${printSettings.marginRight}mm`,
          }}
        >
          {/* E-Stamp Header Zone Calibration Overlay (Screen Preview Only) */}
          {(printSettings.showStampCalibrationGuide || printSettings.marginPreset === 'stamp_paper') && (
            <div
              className="absolute top-0 inset-x-0 bg-emerald-50/70 border-b-2 border-dashed border-emerald-600/70 flex items-end justify-between px-4 pb-1.5 text-[10px] font-mono text-emerald-800 pointer-events-none select-none no-print z-20"
              style={{ height: `${printSettings.marginTop}mm` }}
            >
              <span>TOP HEADER SAFE ZONE ({printSettings.marginTop}mm)</span>
              <span>Text begins below dashed line</span>
            </div>
          )}

          {/* Optional QR Verification Badge (Top Corner) */}
          {qrDataUrl && printSettings.showQrCode !== false && printSettings.qrPosition === 'top-end' && (
            <div className="print-top-qr absolute top-4 end-4 z-20 flex flex-col items-center bg-white/95 p-1.5 rounded border border-slate-300 shadow-2xs">
              <img src={qrDataUrl} alt="Verify Deed QR" className="w-14 h-14" />
              <span className="text-[7px] font-mono text-slate-700 mt-0.5 uppercase">
                {savedDoc ? savedDoc.serial_number : 'VERIFY QR'}
              </span>
              <span className="text-[6px] font-mono text-slate-500 uppercase">
                {deedChecksum}
              </span>
            </div>
          )}

          {/* Optional Background Watermark Seal */}
          {printSettings.showWatermark && (
            <div className="print-watermark absolute inset-0 flex items-center justify-center opacity-[0.045] pointer-events-none select-none overflow-hidden">
              <JudicialSeal className="w-[500px] h-[500px]" />
            </div>
          )}

          {printSettings.templateStyle === 'official' ? (
            <>
              {/* Official Document Header */}
              <div
                className={`print-doc-header border-b-2 border-slate-900 pb-4 mb-5 text-center space-y-1.5 relative z-10 ${
                  qrDataUrl && printSettings.showQrCode !== false && printSettings.qrPosition === 'top-end'
                    ? 'print-header-qr-safe'
                    : ''
                }`}
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2 text-[10px] font-mono text-slate-500 uppercase tracking-widest gap-2">
                  <span>{isUrdu ? 'وثیقہ نویس (DEED WRITER)' : 'DEED WRITER (وثیقہ نویس)'}</span>
                  <span>Mujahid Ayub Enterprises</span>
                  <span>ISO 9001:2015 Standards</span>
                </div>

                <div className="flex items-center justify-center gap-4">
                  <div className="w-12 h-12 shrink-0">
                    <JudicialSeal className="w-12 h-12" />
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight font-serif text-slate-900">
                      {isUrdu ? 'وثیقہ نویس (DEED WRITER)' : 'DEED WRITER (وثیقہ نویس)'}
                    </h1>
                    <p className="text-xs text-slate-600 font-sans tracking-wide uppercase">
                      {isUrdu
                        ? 'مجاہد ایوب انٹرپرائزز – نجی معاہدات و غیر رجسٹرڈ دستاویزات پورٹل'
                        : 'A Project of Mujahid Ayub Enterprises – Private Deeds & Bilateral Agreements'}
                    </p>
                    {(currentUser.business_name || currentUser.mobile || currentUser.city) && (
                      <p className="text-[11px] font-mono text-slate-700 mt-0.5">
                        {[currentUser.business_name || currentUser.full_name, currentUser.city, currentUser.mobile]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                </div>

                {savedDoc && savedDoc.status === 'cancelled' && (
                  <div className="bg-rose-600 text-white p-2.5 rounded-lg mb-3 text-xs font-bold font-mono tracking-wide flex items-center justify-between">
                    <span>⚠ OFFICIAL NOTICE: THIS DOCUMENT HAS BEEN CANCELLED</span>
                    <span>{savedDoc.cancellation_reason ? `Reason: ${savedDoc.cancellation_reason}` : ''}</span>
                  </div>
                )}

                <div className="pt-2 text-[11px] text-slate-700 flex flex-wrap items-center justify-between border-t border-slate-300 mt-2 gap-2">
                  <span className={isUrdu ? 'font-urdu text-xs' : 'font-mono'}>
                    {isUrdu ? `کیٹیگری: ${category.name_ur || category.name}` : `Category: ${category.name}`}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-300"
                  >
                    SERIAL: {savedDoc ? savedDoc.serial_number : 'PRE-SAVE PROVISIONAL DRAFT'}
                  </span>
                  <span dir="ltr" className="font-mono">
                    {currentUser.vendor_code || 'V001'} · {new Date().toISOString().split('T')[0]}
                  </span>
                </div>
              </div>

              {/* Official Title Banner */}
              <div className="print-doc-title-banner text-center my-5 py-2.5 px-4 bg-slate-100/80 border-y border-slate-300 rounded relative z-10">
                <h2 className={`text-lg sm:text-xl font-bold text-slate-950 ${isUrdu ? 'font-urdu' : 'font-serif'}`}>
                  {isUrdu ? template.title_ur : template.title}
                </h2>
                <div className={`text-xs text-slate-600 mt-0.5 ${isUrdu ? 'font-urdu' : 'font-mono'}`}>
                  {isUrdu ? subcategory.name_ur || subcategory.name : subcategory.name}{' '}
                  <span dir="ltr" className="font-mono">({draftLanguage.toUpperCase()})</span>
                </div>
              </div>
            </>
          ) : (
            /* Standard Minimal Header (Optimized for Government Stamp Paper / E-Stamp) */
            <div
              className={`print-doc-header mb-5 pb-3 border-b border-slate-300 relative z-10 ${
                qrDataUrl && printSettings.showQrCode !== false && printSettings.qrPosition === 'top-end'
                  ? 'print-header-qr-safe'
                  : ''
              }`}
            >
              {savedDoc && savedDoc.status === 'cancelled' && (
                <div className="bg-rose-600 text-white p-2 rounded mb-3 text-xs font-bold font-mono tracking-wide flex items-center justify-between">
                  <span>⚠ CANCELLED DOCUMENT</span>
                  <span>{savedDoc.cancellation_reason ? `Reason: ${savedDoc.cancellation_reason}` : ''}</span>
                </div>
              )}

              <div className="text-center">
                <h2 className={`text-lg sm:text-xl font-bold text-slate-950 ${isUrdu ? 'font-urdu' : 'font-serif'}`}>
                  {isUrdu ? template.title_ur : template.title}
                </h2>
                <div className={`text-[11px] text-slate-600 mt-1 flex flex-wrap items-center justify-center gap-3 ${isUrdu ? 'font-urdu' : 'font-mono'}`}>
                  <span>{isUrdu ? subcategory.name_ur || subcategory.name : subcategory.name}</span>
                  <span>·</span>
                  <span dir="ltr" className="font-mono">{savedDoc ? savedDoc.serial_number : 'DRAFT'}</span>
                  <span>·</span>
                  <span dir="ltr" className="font-mono">{new Date().toISOString().split('T')[0]}</span>
                </div>
              </div>
            </div>
          )}

          {/* Final Rendered Legal Body Text with Optional Direct Editing, Voice Dictation, or 2-Col Bilingual Print */}
          {isBilingualMode ? (
            <div dir="ltr" className="print-bilingual-grid my-5 grid grid-cols-2 gap-6 items-start relative z-10">
              <div className="print-bilingual-col print-bilingual-col--en pr-3 border-r border-slate-300 space-y-2">
                <div className="print-section-heading text-[10px] font-mono uppercase font-bold text-slate-500 border-b border-slate-200 pb-1">
                  ENGLISH VERSION
                </div>
                <PrintableLegalBody
                  text={
                    !isUrdu
                      ? draftText
                      : bilingualSecondaryText.trim() ||
                        '[Click "AI Auto-Fill Counterpart" above to generate formal English translation]'
                  }
                  isUrdu={false}
                  compact
                />
              </div>
              <div dir="rtl" className="print-bilingual-col print-bilingual-col--ur pl-3 space-y-2">
                <div className="print-section-heading text-[11px] font-urdu font-bold text-slate-600 border-b border-slate-200 pb-1 text-right">
                  اردو متن
                </div>
                <PrintableLegalBody
                  text={
                    isUrdu
                      ? draftText
                      : bilingualSecondaryText.trim() ||
                        '[اردو کالم پُر کرنے کے لیے اوپر AI Auto-Fill بٹن دبائیں]'
                  }
                  isUrdu
                  compact
                />
              </div>
            </div>
          ) : isEditingBody && !savedDoc ? (
            <div className="my-6 space-y-2 relative z-10">
              {voiceSupported && (
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs no-print">
                  <span className="font-semibold text-emerald-900">
                    {lang === 'ur'
                      ? 'براہِ راست متن میں وائس ٹائپنگ:'
                      : 'Voice Dictation into Draft Body:'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setBodyVoiceLang((l) => (l === 'ur' ? 'en' : 'ur'))}
                      className="px-2 py-1 rounded bg-white border border-emerald-200 font-mono font-bold text-slate-700"
                    >
                      {bodyVoiceLang.toUpperCase()}
                    </button>
                    <button
                      type="button"
                      onClick={toggleBodyVoiceDictation}
                      className={`px-3 py-1 rounded font-bold inline-flex items-center gap-1.5 ${
                        isDictatingBody
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-emerald-700 text-white hover:bg-emerald-800'
                      }`}
                    >
                      {isDictatingBody ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      <span>{isDictatingBody ? (lang === 'ur' ? 'روکیں' : 'Stop') : lang === 'ur' ? 'بول کر لکھیں' : 'Dictate'}</span>
                    </button>
                  </div>
                </div>
              )}
              <textarea
                rows={16}
                value={draftText}
                onChange={(e) => {
                  setDraftText(e.target.value);
                  if (auditReport) setIsAuditStale(true);
                }}
                dir={isUrdu ? 'rtl' : 'ltr'}
                className={`w-full p-4 rounded-xl border-2 border-emerald-500/60 bg-slate-50 text-slate-900 text-sm sm:text-base focus:outline-none print:hidden ${
                  isUrdu ? 'font-urdu leading-[2.2]' : 'font-serif leading-[1.8]'
                }`}
              />
              <div className="hidden print:block">
                <PrintableLegalBody text={draftText} isUrdu={isUrdu} />
              </div>
            </div>
          ) : (
            <PrintableLegalBody text={draftText} isUrdu={isUrdu} className="my-5" />
          )}

          {/* Optional Court-Ready Party & Witness Execution Grid (Signature, Thumb Impression & Photo) */}
          {showExecutionBoxes && (
            <div
              dir={isUrdu ? 'rtl' : 'ltr'}
              className="print-doc-execution mt-7 pt-5 border-t-2 border-slate-800 relative z-10 space-y-4"
            >
              <div className="print-doc-execution-heading flex flex-wrap items-center justify-between gap-2">
                <div
                  className={`font-bold text-slate-900 text-center flex-1 ${
                    isUrdu ? 'font-urdu text-sm leading-normal' : 'text-[11px] uppercase tracking-wider font-mono'
                  }`}
                >
                  {isUrdu
                    ? 'فریقین و گواہان کے دستخط، نشانِ انگوٹھا اور شناخت'
                    : 'EXECUTION BLOCK — PARTY SIGNATURES, THUMB IMPRESSIONS & WITNESSES'}
                </div>
                <span className="no-print text-[10px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  {lang === 'ur'
                    ? 'ہر خانے میں ڈیجیٹل دستخط، انگوٹھا یا تصویر شامل کی جا سکتی ہے'
                    : 'Click buttons below any box to Draw Sign / Upload Thumb or Photo'}
                </span>
              </div>
              <div className="print-doc-execution-grid grid grid-cols-2 gap-4">
                {(
                  [
                    {
                      slotKey: 'party1' as ExecutionSlotKey,
                      en: mergedExecutionMedia.party1?.roleLabel || 'First Party / Executant (فریقِ اول)',
                      ur: mergedExecutionMedia.party1?.roleLabel || 'فریقِ اول / مقر',
                      includePhoto: true,
                    },
                    {
                      slotKey: 'party2' as ExecutionSlotKey,
                      en: mergedExecutionMedia.party2?.roleLabel || 'Second Party / Beneficiary (فریقِ دوم)',
                      ur: mergedExecutionMedia.party2?.roleLabel || 'فریقِ دوم / مَقَر لَہ',
                      includePhoto: true,
                    },
                    {
                      slotKey: 'witness1' as ExecutionSlotKey,
                      en: 'Witness No. 1 (گواہ نمبر 1)',
                      ur: 'گواہ نمبر 1',
                      includePhoto: false,
                    },
                    {
                      slotKey: 'witness2' as ExecutionSlotKey,
                      en: 'Witness No. 2 (گواہ نمبر 2)',
                      ur: 'گواہ نمبر 2',
                      includePhoto: false,
                    },
                  ] as const
                ).map((slot) => {
                  const slotData = mergedExecutionMedia[slot.slotKey];
                  const formattedName = formatSlotNameAndFather(slotData, isUrdu);
                  const cleanCnic = (slotData?.cnic || '').trim();
                  return (
                    <div
                      key={slot.slotKey}
                      className="print-execution-card p-3 border border-slate-700 rounded-lg bg-white flex flex-col justify-between gap-2 min-h-[124px] break-inside-avoid"
                    >
                      <div className="flex items-stretch justify-between gap-2.5 flex-1">
                        <div className="flex-1 flex flex-col justify-between text-[10px] text-slate-900 min-w-0">
                          <div
                            className={`font-bold border-b border-slate-300 pb-1 ${
                              isUrdu ? 'font-urdu text-xs leading-snug' : 'text-[10.5px]'
                            }`}
                          >
                            {isUrdu ? slot.ur : slot.en}
                          </div>
                          <div className="space-y-1.5 pt-1.5">
                            <div className="border-b border-dashed border-slate-400 min-h-[26px] flex items-end justify-between gap-2 text-[9px] text-slate-600">
                              <span className={isUrdu ? 'font-urdu text-[10px]' : ''}>
                                {isUrdu ? 'دستخط:' : 'Signature:'}
                              </span>
                              {slotData?.signature && (
                                <img
                                  src={slotData.signature}
                                  alt="Signature"
                                  className="h-7 max-w-[110px] object-contain"
                                />
                              )}
                            </div>
                            <div
                              className={`border-b border-dashed border-slate-400 min-h-[18px] flex items-end text-[9.5px] text-slate-800 truncate ${
                                isUrdu ? 'font-urdu text-[11px] leading-snug' : ''
                              }`}
                            >
                              {formattedName || (isUrdu ? 'نام و ولدیت:' : 'Name & Father / Husband:')}
                            </div>
                            <div className="border-b border-dashed border-slate-400 min-h-[16px] flex items-end justify-between gap-1.5 text-[9px] text-slate-700">
                              <span className={isUrdu ? 'font-urdu text-[10px]' : 'font-mono'}>
                                {isUrdu ? 'شناختی کارڈ:' : 'CNIC:'}
                              </span>
                              <span dir="ltr" className="font-mono tabular-nums text-slate-900">
                                {cleanCnic || '_____-_______-_'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-stretch gap-1.5 shrink-0">
                          <div className="w-14 h-20 border border-dashed border-slate-500 rounded flex items-center justify-center text-center text-[8px] text-slate-500 p-0.5 overflow-hidden bg-white">
                            {slotData?.thumb ? (
                              <img
                                src={slotData.thumb}
                                alt="Thumb Impression"
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <span className={isUrdu ? 'font-urdu text-[9px] leading-tight' : ''}>
                                {isUrdu ? 'نشانِ انگوٹھا' : 'Thumb Print'}
                              </span>
                            )}
                          </div>
                          {slot.includePhoto && (
                            <div className="w-14 h-20 border border-dashed border-slate-500 rounded flex items-center justify-center text-center text-[8px] text-slate-500 p-0.5 overflow-hidden bg-white">
                              {slotData?.photo ? (
                                <img
                                  src={slotData.photo}
                                  alt="Party Photo"
                                  className="w-full h-full object-cover rounded-[2px]"
                                />
                              ) : (
                                <span className={isUrdu ? 'font-urdu text-[9px] leading-tight' : ''}>
                                  {isUrdu ? 'تصویر' : 'Photo'}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Screen-only Interactive Capture Controls */}
                      <div className="no-print pt-1.5 border-t border-slate-200 flex items-center justify-between gap-1 flex-wrap">
                        <div className="flex items-center gap-1 flex-wrap">
                          <button
                            type="button"
                            onClick={() => openSignaturePad(slot.slotKey, isUrdu ? slot.ur : slot.en)}
                            className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <PenTool className="w-2.5 h-2.5" />
                            <span>{lang === 'ur' ? 'دستخط پیڈ' : 'Sign Pad'}</span>
                          </button>
                          <label className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-[9px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0">
                            <Fingerprint className="w-2.5 h-2.5" />
                            <span>{lang === 'ur' ? 'انگوٹھا' : 'Thumb'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                handleUploadSlotMedia(slot.slotKey, 'thumb', e.target.files?.[0]);
                                e.target.value = '';
                              }}
                            />
                          </label>
                          {slot.includePhoto && (
                            <label className="px-2 py-0.5 rounded bg-amber-600 hover:bg-amber-700 text-white text-[9px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0">
                              <Camera className="w-2.5 h-2.5" />
                              <span>{lang === 'ur' ? 'تصویر' : 'Photo'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                capture="user"
                                className="hidden"
                                onChange={(e) => {
                                  handleUploadSlotMedia(slot.slotKey, 'photo', e.target.files?.[0]);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          )}
                        </div>
                        {(slotData?.signature || slotData?.thumb || slotData?.photo || slotData?.name || slotData?.cnic) && (
                          <button
                            type="button"
                            onClick={() =>
                              setExecutionMedia((prev) => {
                                const next = { ...prev };
                                delete next[slot.slotKey];
                                return next;
                              })
                            }
                            className="p-1 rounded text-rose-600 hover:bg-rose-50"
                            title={lang === 'ur' ? 'صاف کریں' : 'Clear Slot Media'}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Additional Checked / Entered Witnesses (Witness No. 3+) */}
                {extraWitnesses.map((wData: ExecutionSlotMedia, idx: number) => {
                  const wNum = idx + 3;
                  const formattedName = formatSlotNameAndFather(wData, isUrdu);
                  const cleanCnic = (wData?.cnic || '').trim();
                  return (
                    <div
                      key={`extra_witness_${wNum}`}
                      className="print-execution-card p-3 border border-slate-700 rounded-lg bg-white flex flex-col justify-between gap-2 min-h-[124px] break-inside-avoid"
                    >
                      <div className="flex items-stretch justify-between gap-2.5 flex-1">
                        <div className="flex-1 flex flex-col justify-between text-[10px] text-slate-900 min-w-0">
                          <div
                            className={`font-bold border-b border-slate-300 pb-1 ${
                              isUrdu ? 'font-urdu text-xs leading-snug' : 'text-[10.5px]'
                            }`}
                          >
                            {isUrdu ? `گواہ نمبر ${wNum}` : `Witness No. ${wNum}`}
                          </div>
                          <div className="space-y-1.5 pt-1.5">
                            <div className="border-b border-dashed border-slate-400 min-h-[26px] flex items-end justify-between gap-2 text-[9px] text-slate-600">
                              <span className={isUrdu ? 'font-urdu text-[10px]' : ''}>
                                {isUrdu ? 'دستخط:' : 'Signature:'}
                              </span>
                            </div>
                            <div
                              className={`border-b border-dashed border-slate-400 min-h-[18px] flex items-end text-[9.5px] text-slate-800 truncate ${
                                isUrdu ? 'font-urdu text-[11px] leading-snug' : ''
                              }`}
                            >
                              {formattedName || (isUrdu ? 'نام و ولدیت:' : 'Name & Father / Husband:')}
                            </div>
                            <div className="border-b border-dashed border-slate-400 min-h-[16px] flex items-end justify-between gap-1.5 text-[9px] text-slate-700">
                              <span className={isUrdu ? 'font-urdu text-[10px]' : 'font-mono'}>
                                {isUrdu ? 'شناختی کارڈ:' : 'CNIC:'}
                              </span>
                              <span dir="ltr" className="font-mono tabular-nums text-slate-900">
                                {cleanCnic || '_____-_______-_'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-stretch gap-1.5 shrink-0">
                          <div className="w-14 h-20 border border-dashed border-slate-500 rounded flex items-center justify-center text-center text-[8px] text-slate-500 p-0.5 overflow-hidden bg-white">
                            <span className={isUrdu ? 'font-urdu text-[9px] leading-tight' : ''}>
                              {isUrdu ? 'نشانِ انگوٹھا' : 'Thumb Print'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="print-footer-group relative z-10 mt-8 break-inside-avoid">
            {printSettings.templateStyle === 'official' ? (
              /* Official Chamber Document Footer Verification Block */
              <div className="print-doc-footer border-t-2 border-slate-900 pt-4 text-xs text-slate-700 space-y-4 break-inside-avoid">
                <div className="grid grid-cols-2 gap-8 pt-1 items-end">
                  <div className="space-y-1 text-start">
                    <span
                      className={`font-bold text-slate-900 block ${
                        isUrdu ? 'font-urdu text-xs' : 'font-mono'
                      }`}
                    >
                      {isUrdu ? 'تیار کنندہ / مجاز وثیقہ نویس:' : 'DRAFTED BY AUTHORIZED VENDOR:'}
                    </span>
                    <p className="text-xs text-slate-800">
                      {currentUser.full_name} (<span dir="ltr" className="font-mono">{currentUser.vendor_code || 'V001'}</span>)
                    </p>
                    {currentUser.business_name && (
                      <p className="text-[11px] text-slate-700">{currentUser.business_name}</p>
                    )}
                    {currentUser.mobile && (
                      <p className="text-[10px] text-slate-600 font-mono" dir="ltr">
                        Tel: {currentUser.mobile}
                      </p>
                    )}
                    {savedDoc && (
                      <p className="text-[10px] text-slate-900 font-mono font-bold mt-1" dir="ltr">
                        Serial: {savedDoc.serial_number} (Seq #{savedDoc.sequence_number})
                      </p>
                    )}
                  </div>

                  <div className="text-end space-y-1">
                    <span
                      className={`font-bold text-slate-900 block ${
                        isUrdu ? 'font-urdu text-xs' : 'font-mono'
                      }`}
                    >
                      {showExecutionBoxes
                        ? isUrdu
                          ? 'دستخط و مہرِ وثیقہ نویس:'
                          : 'CHAMBER SEAL & AUTHORIZATION:'
                        : isUrdu
                        ? 'گواہان / فریقین کی تصدیق:'
                        : 'PARTIES & WITNESS ATTESTATION:'}
                    </span>
                    <div className="h-10 border-b border-dashed border-slate-400 mt-2"></div>
                    <p className={`text-[10px] text-slate-600 pt-1 ${isUrdu ? 'font-urdu' : 'font-mono'}`}>
                      {showExecutionBoxes
                        ? isUrdu
                          ? 'مہر اور مجاز دستخط'
                          : 'Authorized Signature & Chamber Stamp'
                        : isUrdu
                        ? 'دستخط / نشانِ انگوٹھا'
                        : 'Signatures / Thumb Impressions'}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-slate-600 text-center font-mono border-t border-slate-300 pt-2.5 flex items-center justify-between gap-2 flex-wrap">
                  <span className={isUrdu ? 'font-urdu text-[11px]' : ''}>
                    {isUrdu ? 'وثیقہ نویس · مجاہد ایوب انٹرپرائزز' : 'DEED WRITER · Mujahid Ayub Enterprises'}
                  </span>
                  <span dir="ltr">
                    {savedDoc ? `Deed Serial No: ${savedDoc.serial_number}` : 'Private Unregistered Bilateral Agreement'}
                  </span>
                  <span className={isUrdu ? 'font-urdu text-[11px]' : ''}>
                    {isUrdu ? 'مستند مسودہ' : 'Verified Chamber Draft'}
                  </span>
                </div>
              </div>
            ) : (
              /* Standard Compact Signature Line */
              <div className="print-doc-footer border-t border-slate-300 pt-4 text-[11px] text-slate-700 flex items-end justify-between gap-6 break-inside-avoid">
                <div className="text-start">
                  <div className="font-semibold text-slate-900">
                    {currentUser.full_name} (<span dir="ltr" className="font-mono">{currentUser.vendor_code || 'V001'}</span>)
                  </div>
                  {savedDoc && (
                    <div className="font-mono text-[10px] text-slate-600" dir="ltr">
                      Ref: {savedDoc.serial_number}
                    </div>
                  )}
                </div>
                <div className="text-end">
                  <div className="w-40 border-b border-slate-400 h-6 ms-auto" />
                  <div className={`text-[10px] text-slate-600 mt-1 ${isUrdu ? 'font-urdu' : 'font-mono'}`}>
                    {isUrdu ? 'دستخط / مہر' : 'Signature & Seal'}
                  </div>
                </div>
              </div>
            )}

            {/* Optional QR Verification Badge (Bottom Corner) */}
            {qrDataUrl &&
              printSettings.showQrCode !== false &&
              (printSettings.qrPosition || 'bottom-end') !== 'top-end' && (
                <div
                  dir="ltr"
                  className={`print-qr-footer mt-3.5 pt-3 border-t border-dashed border-slate-300 flex items-center justify-between gap-3 break-inside-avoid ${
                    printSettings.qrPosition === 'bottom-start' ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  <div className="text-[10px] font-mono text-slate-600 flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-slate-700 shrink-0" />
                    <span>
                      {savedDoc
                        ? `Scan QR or Verify on Portal · Serial: ${savedDoc.serial_number} · Seal: ${deedChecksum}`
                        : `QR verification activates upon saving · Provisional Seal: ${deedChecksum}`}
                    </span>
                  </div>
                  <div className="flex flex-col items-center bg-white p-1 rounded border border-slate-300 shrink-0">
                    <img src={qrDataUrl} alt="Deed Verification QR Code" className="w-14 h-14" />
                  </div>
                </div>
              )}
          </div>
          </div>
        </div>

        {isAuditOpen && (
          <div className="lg:col-span-5 lg:sticky lg:top-4 no-print">
            <LegalRiskAuditPanel
              lang={lang}
              report={auditReport}
              isLoading={isAuditing}
              error={auditError}
              isStale={isAuditStale}
              canInsertClauses={!savedDoc}
              onRunAudit={handleRunLegalReview}
              onInsertSuggestedClause={handleInsertSuggestedClause}
              onClose={() => setRightPanelMode('none')}
              className="shadow-2xl"
            />
          </div>
        )}

        {isHistoryOpen && !savedDoc && (
          <div className="lg:col-span-5 lg:sticky lg:top-4 no-print">
            <DraftVersionHistoryPanel
              lang={lang}
              template={template}
              versions={draftVersions}
              currentFormValues={formValues}
              currentPreviewText={draftText}
              onSaveSnapshot={(label) => recordPreviewVersion(draftText, 'manual', label)}
              onRevertVersion={handleRevertPreviewVersion}
              onDeleteVersion={(id) =>
                setDraftVersions(StorageService.deleteDraftVersion(id, template.id, currentUser.id))
              }
              onClearHistory={() =>
                setDraftVersions(StorageService.clearDraftVersions(template.id, currentUser.id))
              }
              onClose={() => setRightPanelMode('none')}
              className="shadow-2xl"
            />
          </div>
        )}
      </div>

      {/* Print Settings Configuration Modal */}
      <PrintSettingsModal
        isOpen={isPrintSettingsOpen}
        onClose={() => setIsPrintSettingsOpen(false)}
        settings={printSettings}
        onSaveSettings={handleSavePrintSettings}
        onApplyToAllCategories={handleApplyPrintSettingsToAllCategories}
        lang={lang}
        categoryLabel={isUrdu ? category.name_ur : category.name}
      />

      {/* Clause Library Modal for Live Draft Insertion */}
      <ClauseLibraryModal
        isOpen={isClauseLibOpen}
        onClose={() => setIsClauseLibOpen(false)}
        lang={lang}
        defaultPreviewLang={template.language}
        onInsertClause={handleInsertClauseToDraft}
      />

      {/* QR Code Generation & Verification Link Modal for Finalized Documents */}
      <DocumentQrModal
        isOpen={isQrModalOpen}
        document={savedDoc}
        lang={lang}
        onClose={() => setIsQrModalOpen(false)}
      />

      {/* Digital Signature Pad & Identity Note Modal */}
      {signaturePadTarget && (
        <div className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div
            dir={lang === 'ur' ? 'rtl' : 'ltr'}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <PenTool className="w-4 h-4 text-emerald-700 dark:text-amber-400" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {lang === 'ur'
                    ? `ڈیجیٹل دستخط — ${signaturePadTarget.label}`
                    : `Digital Signature Pad — ${signaturePadTarget.label}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSignaturePadTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {lang === 'ur' ? 'نام (اختیاری)' : 'Signer Name (optional)'}
                </label>
                <input
                  type="text"
                  value={slotIdentityName}
                  onChange={(e) => setSlotIdentityName(e.target.value)}
                  placeholder={lang === 'ur' ? 'مکمل نام درج کریں' : 'Full name'}
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {lang === 'ur' ? 'شناختی کارڈ نمبر (اختیاری)' : 'CNIC Number (optional)'}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={slotIdentityCnic}
                  onChange={(e) => setSlotIdentityCnic(e.target.value)}
                  placeholder="35202-1234567-1"
                  className="w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 px-3 py-2 font-mono text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {(signaturePadTarget.slotKey === 'witness1' || signaturePadTarget.slotKey === 'witness2') &&
              chamberStaffList.length > 0 && (
                <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-1.5 text-xs">
                  <div className="text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                    {lang === 'ur'
                      ? 'چیمبر اسٹاف / منشی بطور گواہ منتخب کریں:'
                      : 'Quick-Fill Witness from Chamber Staff:'}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {chamberStaffList.map((staff) => (
                      <button
                        key={staff.id}
                        type="button"
                        onClick={() => setSlotIdentityName(staff.full_name)}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-emerald-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300 font-semibold text-[11px]"
                      >
                        {staff.full_name} ({staff.staff_code})
                      </button>
                    ))}
                  </div>
                </div>
              )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  {lang === 'ur'
                    ? 'نیچے سفید خانے میں ماؤس یا انگلی سے دستخط کریں:'
                    : 'Sign inside the white pad below using mouse, stylus, or touch:'}
                </span>
                <label className="inline-flex items-center gap-1 text-emerald-700 dark:text-amber-400 font-semibold cursor-pointer hover:underline">
                  <Upload className="w-3 h-3" />
                  <span>{lang === 'ur' ? 'یا PNG اپ لوڈ کریں' : 'Or upload PNG'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      await handleUploadSlotMedia(signaturePadTarget.slotKey, 'signature', file);
                      setSignaturePadTarget(null);
                    }}
                  />
                </label>
              </div>
              <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white overflow-hidden">
                <canvas
                  ref={sigCanvasRef}
                  width={520}
                  height={180}
                  onPointerDown={handleSigPointerDown}
                  onPointerMove={handleSigPointerMove}
                  onPointerUp={handleSigPointerUp}
                  onPointerLeave={handleSigPointerUp}
                  className="w-full h-44 touch-none cursor-crosshair block"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={clearSignatureCanvas}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>{lang === 'ur' ? 'صاف کریں' : 'Clear Pad'}</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSignaturePadTarget(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold"
                >
                  {lang === 'ur' ? 'منسوخ' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveSignaturePad}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{lang === 'ur' ? 'دستخط محفوظ کریں' : 'Apply Signature'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <LegalPrintStudioModal
        state={printStudioState}
        isUrdu={lang === 'ur'}
        onClose={() => setPrintStudioState(INITIAL_LEGAL_PRINT_STUDIO_STATE)}
      />
    </div>
  );
};
