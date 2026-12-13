import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ResumeData,
  CVType,
  CVDesignVariant,
  CVLanguage,
  CVEducation,
  CVExperience,
  CVSkill,
  CVLanguageSkill,
  CVCertificate,
  CVReference,
  CVPageSettings,
  CVDocumentMetadata,
  ResumeVersionSnapshot,
  SavedCVProfile,
} from '../../types';
import { StorageService } from '../../services/storage';
import { runAiResumeTailor, ResumeTailorResponse } from '../../services/aiAssistant';
import { AtsInternationalTemplate } from './templates/AtsInternationalTemplate';
import { VersionHistoryDrawer } from './VersionHistoryDrawer';
import { SavedProfilesDrawer } from './SavedProfilesDrawer';
import { EuropassTemplate } from './templates/EuropassTemplate';
import { PakistanProfessionalTemplate } from './templates/PakistanProfessionalTemplate';
import { DocumentMetadataSidebar } from './DocumentMetadataSidebar';
import {
  DEFAULT_CV_PAGE_SETTINGS,
  DEFAULT_CV_DOCUMENT_METADATA,
  CV_PAPER_CONFIG,
  CV_MARGIN_MM,
  CVPageSlicePlan,
  normalizeCVPageSettings,
  normalizeCVDocumentMetadata,
  formatCVDocumentMetadataDisplay,
  measureCVPagePlan,
  buildCVMultiPagePdf,
  exportCVToMultiPagePdf,
  generateCVVerificationQrDataUrl,
} from '../../utils/cvPagination';
import {
  callNativePrintOnly,
  createAutoPrintSheetUrl,
  suppressGlobalPrintFallbackOnce,
} from '../../utils/universalPrint';
import { PortalHeroBanner } from '../PortalHeroBanner';
import {
  FileText,
  FileCheck2,
  Download,
  Printer,
  X,
  Plus,
  Trash2,
  Sparkles,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Languages,
  Users,
  Eye,
  Settings,
  Shield,
  RotateCcw,
  ChevronRight,
  ExternalLink,
  Loader2,
  History,
  BookmarkPlus,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Copy,
  FolderKanban,
  Palette,
  ZoomIn,
} from 'lucide-react';

interface ResumeBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang?: 'ur' | 'en';
}

const DEFAULT_RESUME: ResumeData = {
  id: 'resume-public-1',
  type: 'ats_international',
  design_variant: 'design_1',
  template_theme: 'modern',
  language: 'en',
  page_settings: { ...DEFAULT_CV_PAGE_SETTINGS },
  document_metadata: { ...DEFAULT_CV_DOCUMENT_METADATA },
  updated_at: new Date().toISOString(),
  personal: {
    full_name: 'Muhammad Usman Khan',
    job_title: 'Senior Operations & Compliance Specialist',
    email: 'usman.khan@example.com',
    mobile: '+92 300 1234567',
    whatsapp: '+92 300 1234567',
    address: 'Gulberg III, Lahore, Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    summary_or_objective:
      'Results-oriented legal documentation and corporate compliance specialist with over 7 years of proven expertise in deed drafting, statutory compliance, contract negotiations, and process automation across multinational and regional firms.',
    father_name: 'Muhammad Tariq Khan',
    cnic: '35202-1234567-1',
    dob: '1992-08-14',
    nationality: 'Pakistani',
    marital_status: 'Married',
    gender: 'Male',
    driving_licence: 'Category B (Motor Car / LTV)',
    linkedin_or_website: 'linkedin.com/in/usmankhan-pk',
    show_photo: false,
    show_father_name: true,
    show_cnic: true,
    show_dob: true,
    show_marital_status: true,
    show_nationality: true,
    show_references: true,
    show_certificates: true,
    show_languages: true,
  },
  education: [
    {
      id: 'edu-1',
      degree: 'LL.B (Honours) / Bachelor of Laws',
      institution: 'Punjab University Law College',
      city: 'Lahore',
      country: 'Pakistan',
      start_year: '2012',
      end_year: '2016',
      grade_or_gpa: '1st Division (3.65 GPA)',
      description: 'Specialized in Corporate Law, Contractual Jurisprudence, and Statutory Interpretation.',
    },
    {
      id: 'edu-2',
      degree: 'Higher Secondary School Certificate (Pre-Law / Arts)',
      institution: 'Government College University (GCU)',
      city: 'Lahore',
      country: 'Pakistan',
      start_year: '2010',
      end_year: '2012',
      grade_or_gpa: 'A Grade',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      job_title: 'Lead Compliance & Legal Officer',
      company: 'Apex Corporate Associates Ltd.',
      city: 'Lahore',
      country: 'Pakistan',
      start_date: '2020-01',
      end_date: '',
      is_current: true,
      description: 'Supervising statutory documentation, deed drafting, and regulatory filings for over 150 commercial clients.',
      responsibilities: [
        'Drafted and executed 500+ commercial agreements, partnership deeds, and non-disclosure contracts with zero compliance notices.',
        'Streamlined client onboarding verification protocols, decreasing document turnaround time by 35%.',
        'Liaised with provincial revenue boards and sub-registrars for non-judicial stamp registration compliance.',
      ],
    },
    {
      id: 'exp-2',
      job_title: 'Associate Legal Consultant',
      company: 'High Court Chambers & Partners',
      city: 'Lahore',
      country: 'Pakistan',
      start_date: '2017-06',
      end_date: '2019-12',
      is_current: false,
      description: 'Handled tenancy agreements, power of attorney executions, and civil affidavits.',
      responsibilities: [
        'Drafted standard tenancy agreements and recovery notices under Punjab Rented Premises Act.',
        'Advised corporate clients on employment documentation and employee confidentiality agreements.',
      ],
    },
  ],
  skills: [
    { id: 'sk-1', name: 'Statutory Compliance', level: 'expert' },
    { id: 'sk-2', name: 'Commercial Contract Drafting', level: 'expert' },
    { id: 'sk-3', name: 'Tenancy & Lease Agreements', level: 'advanced' },
    { id: 'sk-4', name: 'Due Diligence & Verification', level: 'advanced' },
    { id: 'sk-5', name: 'Document Automation & CRM', level: 'advanced' },
    { id: 'sk-6', name: 'Corporate Governance', level: 'intermediate' },
  ],
  languages: [
    { id: 'lang-1', language: 'English', proficiency: 'Full Professional (C1 / Fluent)' },
    { id: 'lang-2', language: 'Urdu', proficiency: 'Native / Bilingual' },
    { id: 'lang-3', language: 'Punjabi', proficiency: 'Native / Conversational' },
  ],
  certificates: [
    {
      id: 'cert-1',
      title: 'Certified Corporate Governance Practitioner',
      issuer: 'Pakistan Institute of Corporate Governance (PICG)',
      year: '2022',
    },
    {
      id: 'cert-2',
      title: 'Advanced Contract Law & Deed Drafting',
      issuer: 'Punjab Bar Council Academy',
      year: '2019',
    },
  ],
  references: [
    {
      id: 'ref-1',
      name: 'Malik Jahangir Advocate',
      designation: 'Senior Partner',
      organization: 'Jahangir & Associates Legal Consultants',
      phone: '+92 321 9876543',
      is_upon_request: false,
    },
    {
      id: 'ref-2',
      name: 'Tariq Mehmood',
      designation: 'Director of Operations',
      organization: 'Commercial Corporate Solutions',
      is_upon_request: true,
    },
  ],
};

function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);
  return next;
}

function duplicateArrayItem<T extends { id: string }>(
  items: T[],
  index: number,
  idPrefix: string
): T[] {
  const source = items[index];
  if (!source) return items;
  const copy: T = {
    ...JSON.parse(JSON.stringify(source)),
    id: `${idPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  const next = [...items];
  next.splice(index + 1, 0, copy);
  return next;
}

export const ResumeBuilderModal: React.FC<ResumeBuilderModalProps> = ({
  isOpen,
  onClose,
  lang = 'en',
}) => {
  const [resume, setResume] = useState<ResumeData>(() => {
    const saved = StorageService.getPublicCVDraft();
    if (!saved) return DEFAULT_RESUME;
    return {
      ...saved,
      page_settings: normalizeCVPageSettings(saved.page_settings),
      document_metadata: normalizeCVDocumentMetadata(saved.document_metadata),
    };
  });

  const [activeTab, setActiveTab] = useState<
    'personal' | 'experience' | 'education' | 'skills' | 'languages' | 'certificates' | 'references'
  >('personal');

  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [inlineNotice, setInlineNotice] = useState<string | null>(null);
  const [showMetadataSidebar, setShowMetadataSidebar] = useState(false);
  const [previewZoom, setPreviewZoom] = useState<'auto' | 0.75 | 0.9 | 1>('auto');
  const [autoFitScale, setAutoFitScale] = useState<number>(1);
  const [paperDocHeightPx, setPaperDocHeightPx] = useState<number>(1123);
  const previewViewportRef = useRef<HTMLDivElement>(null);
  const [qrStampDataUrl, setQrStampDataUrl] = useState<string>('');
  const [versions, setVersions] = useState<ResumeVersionSnapshot[]>(() =>
    StorageService.getPublicCVVersions()
  );
  const [isVersionHistoryOpen, setIsVersionHistoryOpen] = useState(false);
  const [profiles, setProfiles] = useState<SavedCVProfile[]>(() =>
    StorageService.getPublicCVProfiles()
  );
  const [isProfilesDrawerOpen, setIsProfilesDrawerOpen] = useState(false);
  const [printPreviewModal, setPrintPreviewModal] = useState<{
    open: boolean;
    loading: boolean;
    blobUrl: string | null;
    printSheetUrl: string | null;
    revokePrintSheetOnClose?: boolean;
    filename: string;
    pageDataUrls: string[];
    error: string | null;
  }>({
    open: false,
    loading: false,
    blobUrl: null,
    printSheetUrl: null,
    revokePrintSheetOnClose: false,
    filename: 'CV.pdf',
    pageDataUrls: [],
    error: null,
  });

  useEffect(() => {
    const currentUrl = printPreviewModal.blobUrl;
    const currentSheetUrl = printPreviewModal.revokePrintSheetOnClose
      ? printPreviewModal.printSheetUrl
      : null;
    return () => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }
      if (currentSheetUrl) {
        URL.revokeObjectURL(currentSheetUrl);
      }
    };
  }, [
    printPreviewModal.blobUrl,
    printPreviewModal.printSheetUrl,
    printPreviewModal.revokePrintSheetOnClose,
  ]);

  // AI Resume Tailor State
  const [targetJobDesc, setTargetJobDesc] = useState('');
  const [isAiTailoring, setIsAiTailoring] = useState(false);
  const [aiTailorResult, setAiTailorResult] = useState<ResumeTailorResponse | null>(null);
  const [aiTailorError, setAiTailorError] = useState<string | null>(null);

  const handleRunAiTailor = async () => {
    setIsAiTailoring(true);
    setAiTailorError(null);
    try {
      const res = await runAiResumeTailor({
        currentSummary: resume.personal.summary_or_objective || '',
        jobTitle: resume.personal.job_title || 'Professional',
        targetJobDescription: targetJobDesc.trim() || undefined,
        skills: resume.skills.map((s) => s.name).filter(Boolean),
        language: resume.language === 'ur' ? 'ur' : 'en',
      });
      setAiTailorResult(res);
      if (res.tailoredSummary) {
        setResume((prev) => ({
          ...prev,
          personal: {
            ...prev.personal,
            summary_or_objective: res.tailoredSummary,
          },
        }));
      }
    } catch (err: any) {
      setAiTailorError(err?.message || 'AI resume tailoring failed.');
    } finally {
      setIsAiTailoring(false);
    }
  };

  const handleAddSuggestedSkill = (skillName: string) => {
    const clean = skillName.trim();
    if (!clean) return;
    if (resume.skills.some((s) => s.name.toLowerCase() === clean.toLowerCase())) return;
    setResume((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { id: `sk-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: clean, level: 'advanced' },
      ],
    }));
  };

  const cvPrintRef = useRef<HTMLDivElement>(null);
  const pageSettings = normalizeCVPageSettings(resume.page_settings);
  const documentMetadata = normalizeCVDocumentMetadata(resume.document_metadata);
  const metadataDisplay = formatCVDocumentMetadataDisplay(documentMetadata, resume.language === 'ur');
  const paperCfg = CV_PAPER_CONFIG[pageSettings.paper_size];
  const marginMm = CV_MARGIN_MM[pageSettings.margin_preset];
  const paperPxWidth = Math.round((paperCfg.widthMm * 96) / 25.4);
  const effectiveZoom = previewZoom === 'auto' ? autoFitScale : previewZoom;

  const [pagePlan, setPagePlan] = useState<CVPageSlicePlan>({
    pageCount: 1,
    pages: [{ pageIndex: 0, startPx: 0, endPx: 1122, sliceHeightPx: 1122 }],
    breakGuidesPx: [],
    pxPerMm: 3.78,
    marginMm: 25.4,
    page1HeaderReserveMm: 0,
    headerReserveMm: 8,
    footerReserveMm: 7.5,
    hasMetadataHeader: false,
    hasMetadataFooter: false,
  });

  const recalculatePages = useCallback(() => {
    const el = cvPrintRef.current;
    if (!el) return;
    setPagePlan(measureCVPagePlan(el, pageSettings, documentMetadata));
  }, [pageSettings, documentMetadata]);

  const updatePageSettings = (patch: Partial<CVPageSettings>) => {
    setResume((prev) => ({
      ...prev,
      page_settings: normalizeCVPageSettings({
        ...normalizeCVPageSettings(prev.page_settings),
        ...patch,
      }),
    }));
  };

  const updateDocumentMetadata = (updated: CVDocumentMetadata) => {
    setResume((prev) => ({
      ...prev,
      document_metadata: normalizeCVDocumentMetadata(updated),
    }));
  };

  // Sync draft to local storage on change
  useEffect(() => {
    StorageService.savePublicCVDraft(resume);
    setSaveStatus('Draft saved automatically');
    const timer = setTimeout(() => setSaveStatus(''), 2500);
    return () => clearTimeout(timer);
  }, [resume]);

  // Generate Verification QR Stamp whenever enabled in Document Metadata
  useEffect(() => {
    if (!isOpen || (!metadataDisplay.showQrInHeader && !metadataDisplay.showQrInFooter)) {
      setQrStampDataUrl('');
      return;
    }
    let cancelled = false;
    generateCVVerificationQrDataUrl(resume, documentMetadata)
      .then((url) => {
        if (!cancelled) setQrStampDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrStampDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [
    isOpen,
    metadataDisplay.showQrInHeader,
    metadataDisplay.showQrInFooter,
    resume.personal.full_name,
    resume.type,
    documentMetadata,
    resume,
  ]);

  // Recalculate multi-page break boundaries and viewport auto-fit scale whenever CV content, template, language, or page settings change
  useEffect(() => {
    if (!isOpen) return;
    const syncViewportAndPages = () => {
      const viewportEl = previewViewportRef.current;
      if (viewportEl) {
        const availW = Math.max(260, viewportEl.clientWidth - 48);
        const nextScale = Math.min(1, Math.max(0.42, availW / paperPxWidth));
        setAutoFitScale((prev) => (Math.abs(prev - nextScale) > 0.005 ? nextScale : prev));
      }
      const docEl = cvPrintRef.current;
      if (docEl) {
        const nextHeight = docEl.scrollHeight || Math.round((paperCfg.heightMm * 96) / 25.4);
        setPaperDocHeightPx((prev) => (Math.abs(prev - nextHeight) > 1 ? nextHeight : prev));
      }
      recalculatePages();
    };

    const rafId = requestAnimationFrame(syncViewportAndPages);
    const el = cvPrintRef.current;
    const viewportEl = previewViewportRef.current;
    if (typeof ResizeObserver === 'undefined') {
      return () => cancelAnimationFrame(rafId);
    }
    const ro = new ResizeObserver(() => {
      syncViewportAndPages();
    });
    if (el) ro.observe(el);
    if (viewportEl) ro.observe(viewportEl);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isOpen, resume, previewZoom, paperPxWidth, paperCfg.heightMm, recalculatePages]);

  if (!isOpen) return null;

  const isUrdu = resume.language === 'ur';

  // Photo upload handler (validates < 2MB, image MIME)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setInlineNotice(isUrdu ? 'براہِ کرم صرف تصویر (JPEG, PNG, WebP) اپلوڈ کریں۔' : 'Please upload a valid image file (JPEG, PNG, WebP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setInlineNotice(isUrdu ? 'تصویر کا سائز 2MB سے زیادہ ہے۔ براہِ کرم چھوٹی فائل منتخب کریں۔' : 'Image size exceeds 2MB. Please upload a smaller file.');
      return;
    }

    setInlineNotice(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setResume((prev) => ({
        ...prev,
        personal: {
          ...prev.personal,
          photo_url: base64,
          show_photo: true,
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setResume((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        photo_url: undefined,
        show_photo: false,
      },
    }));
  };

  const handleClearDraft = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      setTimeout(() => setConfirmingReset(false), 4500);
      return;
    }
    setConfirmingReset(false);
    StorageService.clearPublicCVDraft();
    setResume({
      ...DEFAULT_RESUME,
      id: `resume-${Date.now()}`,
      page_settings: { ...DEFAULT_CV_PAGE_SETTINGS },
      document_metadata: { ...DEFAULT_CV_DOCUMENT_METADATA },
      updated_at: new Date().toISOString(),
    });
    setSaveStatus(isUrdu ? 'ڈرافٹ ری سیٹ ہو گیا' : 'Draft reset to default');
  };

  const buildResumeSignature = (data: ResumeData): string => {
    const name = (data.personal?.full_name || '').trim().toLowerCase();
    const email = (data.personal?.email || '').trim().toLowerCase();
    const summary = (data.personal?.summary_or_objective || '').trim().slice(0, 80).toLowerCase();
    const counts = [
      data.experience?.length || 0,
      data.education?.length || 0,
      data.skills?.length || 0,
      data.certificates?.length || 0,
    ].join('-');
    return `${data.id || 'cv'}:${data.type}:${data.design_variant || 'design_1'}:${data.language}:${name}:${email}:${summary}:${counts}`;
  };

  const notifyCompletedResume = (snapshotResume: ResumeData) => {
    void StorageService.recordCompletedService('resume', buildResumeSignature(snapshotResume));
  };

  // Version History Handlers
  const handleSaveVersion = (label?: string) => {
    const saved = StorageService.savePublicCVVersion(resume, label, 'manual');
    setVersions(StorageService.getPublicCVVersions());
    notifyCompletedResume(resume);
    setSaveStatus(isUrdu ? `ورژن v${saved.versionNumber} محفوظ ہو گیا` : `Saved v${saved.versionNumber}`);
  };

  const handleRevertVersion = (ver: ResumeVersionSnapshot) => {
    // Save an automatic backup of current unsaved state before reverting
    StorageService.savePublicCVVersion(resume, undefined, 'auto_revert');
    const restored: ResumeData = {
      ...JSON.parse(JSON.stringify(ver.snapshot)),
      page_settings: normalizeCVPageSettings(ver.snapshot.page_settings),
      document_metadata: normalizeCVDocumentMetadata(ver.snapshot.document_metadata),
      updated_at: new Date().toISOString(),
    };
    setResume(restored);
    setVersions(StorageService.getPublicCVVersions());
    setIsVersionHistoryOpen(false);
    setSaveStatus(
      isUrdu ? `ورژن v${ver.versionNumber} بحال کر دیا گیا` : `Reverted to v${ver.versionNumber}`
    );
  };

  const handleDeleteVersion = (versionId: string) => {
    const updated = StorageService.deletePublicCVVersion(versionId);
    setVersions(updated);
  };

  const handleClearAllVersions = () => {
    StorageService.clearPublicCVVersions();
    setVersions([]);
  };

  // Multi-Profile & JSON Backup Handlers
  const handleSaveProfile = (profileName: string, existingId?: string) => {
    const saved = StorageService.savePublicCVProfile(resume, profileName, existingId);
    setProfiles(StorageService.getPublicCVProfiles());
    notifyCompletedResume(resume);
    setSaveStatus(
      isUrdu ? `پروفائل "${saved.profile_name}" محفوظ ہو گئی` : `Saved profile "${saved.profile_name}"`
    );
  };

  const handleLoadProfile = (profile: SavedCVProfile) => {
    const restored: ResumeData = {
      ...JSON.parse(JSON.stringify(profile.data)),
      page_settings: normalizeCVPageSettings(profile.data.page_settings),
      document_metadata: normalizeCVDocumentMetadata(profile.data.document_metadata),
      updated_at: new Date().toISOString(),
    };
    setResume(restored);
    setIsProfilesDrawerOpen(false);
    setSaveStatus(
      isUrdu ? `پروفائل "${profile.profile_name}" لوڈ ہو گئی` : `Loaded profile "${profile.profile_name}"`
    );
  };

  const handleDeleteProfile = (profileId: string) => {
    const updated = StorageService.deletePublicCVProfile(profileId);
    setProfiles(updated);
  };

  const handleExportJson = () => {
    const payload = {
      app: 'MAE_CV_BUILDER',
      exported_at: new Date().toISOString(),
      data: resume,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const cleanName = (resume.personal.full_name || 'CV_Backup').replace(/[^a-zA-Z0-9_-]/g, '_');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${cleanName}_${resume.type}_Backup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSaveStatus(isUrdu ? 'JSON بیک اپ ایکسپورٹ ہو گیا' : 'Exported JSON backup');
  };

  const handleImportJson = (importedResume: ResumeData) => {
    const restored: ResumeData = {
      ...JSON.parse(JSON.stringify(importedResume)),
      page_settings: normalizeCVPageSettings(importedResume.page_settings),
      document_metadata: normalizeCVDocumentMetadata(importedResume.document_metadata),
      updated_at: new Date().toISOString(),
    };
    setResume(restored);
    setSaveStatus(isUrdu ? 'JSON بیک اپ امپورٹ ہو گیا' : 'Imported JSON backup');
  };

  // Multi-page PDF export synchronized with Page Settings
  const handleDownloadPdf = async () => {
    if (!cvPrintRef.current) return;
    try {
      setIsExportingPdf(true);
      setInlineNotice(null);
      await exportCVToMultiPagePdf({
        element: cvPrintRef.current,
        resume,
        settings: pageSettings,
      });
      notifyCompletedResume(resume);
      setSaveStatus(isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ ہو گئی' : 'PDF downloaded');
    } catch (err) {
      console.error('PDF export error:', err);
      setInlineNotice(
        isUrdu
          ? 'PDF ایکسپورٹ میں غیر متوقع خرابی آئی۔ براہِ کرم دوبارہ کوشش کریں۔'
          : 'PDF generation encountered an unexpected browser error. Please try again.'
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const openInAppPrintPreview = async () => {
    if (!cvPrintRef.current) return;
    setPrintPreviewModal((prev) => ({
      open: true,
      loading: true,
      blobUrl: prev.blobUrl,
      printSheetUrl: prev.printSheetUrl,
      revokePrintSheetOnClose: prev.revokePrintSheetOnClose,
      filename: prev.filename,
      pageDataUrls: [],
      error: null,
    }));

    try {
      const { pdf, filename, pageDataUrls } = await buildCVMultiPagePdf({
        element: cvPrintRef.current,
        resume,
        settings: pageSettings,
        autoPrint: true,
      });
      const blob = pdf.output('blob');
      const nextBlobUrl = URL.createObjectURL(blob);
      const printSheet = await createAutoPrintSheetUrl({
        title: filename.replace(/\.pdf$/i, ''),
        paperSize: pageSettings.paper_size === 'letter' ? 'letter' : 'a4',
        pageDataUrls,
      });
      setPrintPreviewModal({
        open: true,
        loading: false,
        blobUrl: nextBlobUrl,
        printSheetUrl: printSheet?.url || nextBlobUrl,
        revokePrintSheetOnClose: Boolean(printSheet?.revokeOnClose),
        filename,
        pageDataUrls,
        error: null,
      });
    } catch (err) {
      console.error('Print preview build error:', err);
      setPrintPreviewModal((prev) => ({
        ...prev,
        open: true,
        loading: false,
        error: isUrdu
          ? 'پرنٹ پری ویو تیار کرنے میں خرابی آئی۔ براہِ کرم Ctrl+P یا PDF ڈاؤن لوڈ استعمال کریں۔'
          : 'Could not prepare print preview pages. Please press Ctrl+P / Cmd+P or use Download PDF.',
      }));
    }
  };

  const closePrintPreviewModal = () => {
    setPrintPreviewModal({
      open: false,
      loading: false,
      blobUrl: null,
      printSheetUrl: null,
      revokePrintSheetOnClose: false,
      filename: 'CV.pdf',
      pageDataUrls: [],
      error: null,
    });
  };

  const handlePrint = () => {
    setInlineNotice(null);
    notifyCompletedResume(resume);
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
        void openInAppPrintPreview();
      }
    }, 320);
  };

  return (
    <div className={`w-full bg-transparent text-inherit flex-1 flex flex-col ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Slim Compact Emerald Banner (Unified Brand Identity + Maximum Workspace Room) */}
      <PortalHeroBanner
        id="resume-banner-root"
        roleType="USER"
        variant="compact"
        isUrdu={isUrdu}
        headline={
          isUrdu
            ? 'آن لائن پیشہ ورانہ سی وی / ریزیومے بلڈر'
            : 'Multi-Format Professional Resume Builder'
        }
        badgeText={isUrdu ? 'مفت پبلک سروس · لاگ اِن ضروری نہیں' : 'PUBLIC · NO LOGIN REQUIRED'}
        description={
          isUrdu
            ? 'ATS انٹرنیشنل، یوروپاس اور پاکستانی معیار کے مطابق اردو و انگریزی سی وی چند منٹوں میں تیار کریں اور PDF ڈاؤن لوڈ یا پرنٹ کریں۔'
            : 'Build ATS International, Europass, and Pakistan Normal CVs in English or Urdu with instant live preview, version history, and PDF export.'
        }
        sealTitle={isUrdu ? 'سی وی اسٹوڈیو' : 'CV STUDIO'}
        sealSubtitle={isUrdu ? 'پیشہ ورانہ اردو و انگریزی سی وی' : 'ATS, Europass & Bilingual CV'}
        sealTag="Mujahid Ayub Enterprises"
        actions={
          <>
            <button
              type="button"
              onClick={() => handleSaveVersion()}
              className="px-3.5 h-9 rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap shrink-0"
              title={isUrdu ? 'موجودہ ڈرافٹ کا نیا ورژن محفوظ کریں' : 'Save a snapshot version of current draft'}
            >
              <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
              <span>{isUrdu ? 'ورژن محفوظ کریں' : 'Save Version'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isExportingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" /> : <Download className="w-3.5 h-3.5 shrink-0" />}
              <span>{isUrdu ? 'پی ڈی ایف ڈاؤن لوڈ' : 'Download PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/45 hover:bg-emerald-950/65 border border-amber-300/50 text-amber-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setProfiles(StorageService.getPublicCVProfiles());
                setIsProfilesDrawerOpen(true);
              }}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-200/35 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              title={isUrdu ? 'متعدد پروفائلز محفوظ یا لوڈ کریں اور JSON بیک اپ لیں' : 'Manage saved CV profiles & JSON backup'}
            >
              <FolderKanban className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span>{isUrdu ? 'پروفائلز' : 'Profiles'}</span>
              {profiles.length > 0 && (
                <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded bg-emerald-400 text-slate-950 font-bold">
                  {profiles.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setVersions(StorageService.getPublicCVVersions());
                setIsVersionHistoryOpen(true);
              }}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-200/35 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              title={isUrdu ? 'محفوظ شدہ پچھلے ورژن دیکھیں اور بحال کریں' : 'View and revert to previous saved versions'}
            >
              <History className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
              <span>{isUrdu ? 'ورژن ہسٹری' : 'History'}</span>
              {versions.length > 0 && (
                <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-bold">
                  {versions.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleClearDraft}
              className={`px-3 h-9 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                confirmingReset
                  ? 'bg-rose-600 hover:bg-rose-700 border-rose-400 text-white'
                  : 'bg-emerald-950/40 hover:bg-rose-900/70 border-emerald-200/35 hover:border-rose-300/60 text-emerald-50 hover:text-white'
              }`}
              title={isUrdu ? 'ڈرافٹ صاف کریں' : 'Purge draft for privacy'}
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>
                {confirmingReset
                  ? isUrdu
                    ? 'تصدیق کریں؟'
                    : 'Confirm Reset?'
                  : isUrdu
                  ? 'صاف کریں'
                  : 'Reset'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 h-9 rounded-lg bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-200/35 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {isUrdu ? <ArrowRight className="w-3.5 h-3.5 shrink-0" /> : <ArrowLeft className="w-3.5 h-3.5 shrink-0" />}
              <span>{isUrdu ? 'مرکزی صفحہ' : 'Back to Home'}</span>
            </button>

            {saveStatus && (
              <span className="text-[11px] font-mono text-emerald-100 font-semibold px-2">
                {saveStatus}
              </span>
            )}
          </>
        }
      />

      {/* Dynamic Print Page Settings synchronized with Preview & PDF Export */}
      <style>{`
        @media print {
          @page {
            size: ${paperCfg.cssSize};
            margin: ${marginMm}mm;
            ${
              pageSettings.show_page_numbers
                ? `@bottom-right {
                    content: "Page " counter(page) " of " counter(pages);
                    font-size: 8pt;
                    color: #64748b;
                  }`
                : ''
            }
            ${
              !metadataDisplay.showHeader && pageSettings.show_continuation_header
                ? `@top-left {
                    content: "${(resume.personal.full_name || 'Curriculum Vitae').replace(/"/g, '\\"')}";
                    font-size: 8pt;
                    font-weight: 600;
                    color: #334155;
                  }
                  @top-right {
                    content: "Page " counter(page);
                    font-size: 8pt;
                    color: #64748b;
                  }`
                : ''
            }
          }
          @page :first {
            @top-left { content: none; }
            @top-right { content: none; }
          }
          #printable-cv-document-scale-box {
            width: auto !important;
            height: auto !important;
            margin: 0 !important;
            overflow: visible !important;
            box-shadow: none !important;
            border-radius: 0 !important;
          }
          #printable-cv-document-zoom-shell {
            transform: none !important;
            width: 100% !important;
            min-width: 0 !important;
            max-width: none !important;
          }
          #printable-cv-document {
            padding: 0 !important;
            min-height: 0 !important;
            min-width: 0 !important;
            max-width: none !important;
            width: 100% !important;
          }
        }
      `}</style>

      {inlineNotice && (
        <div className="no-print max-w-[1520px] mx-auto w-full px-4 sm:px-6 pt-3">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs">
            <span className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{inlineNotice}</span>
            </span>
            <button
              type="button"
              onClick={() => setInlineNotice(null)}
              className="p-0.5 hover:opacity-75"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Split Interface inside Workspace Framing */}
      <div className="max-w-[1520px] mx-auto w-full px-4 sm:px-6 py-6 flex-1">
        <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col lg:flex-row min-h-[780px]">
          {/* =================================================================== */}
          {/* LEFT COLUMN: BUILDER CONTROLS & FORM SECTIONS */}
          {/* =================================================================== */}
          <div className="no-print w-full lg:w-[420px] xl:w-[450px] shrink-0 bg-[#F9FAFB] dark:bg-slate-950 border-b lg:border-b-0 lg:border-e border-[#E5E7EB] dark:border-slate-800 flex flex-col justify-start overflow-y-auto overflow-x-hidden p-4 sm:p-5 space-y-4 text-gray-900 dark:text-gray-100 relative z-10">
          {/* Top Controls: 3 CV Types + Language + Theme */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bold text-gray-800 dark:text-slate-200 font-mono block mb-1.5">
                SELECT CV TYPE (تین فارمیٹس میں سے ایک منتخب کریں):
              </label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#E5E7EB] dark:bg-slate-800/80 rounded-xl border border-slate-300 dark:border-slate-700">
                <button
                  onClick={() =>
                    setResume((prev) => ({
                      ...prev,
                      type: 'ats_international',
                      personal: { ...prev.personal, show_photo: false },
                    }))
                  }
                  className={`py-2 px-2 rounded-lg text-[11px] font-bold text-center transition-all ${
                    resume.type === 'ats_international'
                      ? 'bg-white dark:bg-slate-900 text-gray-900 dark:text-white shadow-xs border border-[#E5E7EB] dark:border-slate-700'
                      : 'text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  ATS International
                </button>

                <button
                  onClick={() => setResume((prev) => ({ ...prev, type: 'europass' }))}
                  className={`py-2 px-2 rounded-lg text-[11px] font-bold text-center transition-all ${
                    resume.type === 'europass'
                      ? 'bg-white dark:bg-slate-900 text-[#003399] dark:text-sky-300 shadow-xs border border-[#E5E7EB] dark:border-slate-700'
                      : 'text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Europass Style
                </button>

                <button
                  type="button"
                  onClick={() => setResume((prev) => ({ ...prev, type: 'pakistan_normal' }))}
                  className={`py-2 px-2 rounded-lg text-[11px] font-bold text-center transition-all ${
                    resume.type === 'pakistan_normal'
                      ? 'bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 shadow-xs border border-[#E5E7EB] dark:border-slate-700'
                      : 'text-slate-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  Pakistan Normal
                </button>
              </div>
            </div>

            {/* 3 Layout Designs Selector for Active CV Format */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-gray-800 dark:text-slate-200">
                  {isUrdu ? 'ڈیزائن منتخب کریں (3 ڈیزائنز):' : 'Select Layout Design (3 Designs):'}
                </label>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                  {resume.type === 'ats_international'
                    ? 'ATS (3)'
                    : resume.type === 'europass'
                    ? 'Europass (3)'
                    : 'Pakistan (3)'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {((resume.type === 'ats_international'
                  ? [
                      {
                        id: 'design_1' as CVDesignVariant,
                        labelEn: 'Classic',
                        labelUr: 'کلاسک',
                        subEn: 'Centered',
                        subUr: 'درمیانی ہیڈر',
                        preview: 'ats_1',
                      },
                      {
                        id: 'design_2' as CVDesignVariant,
                        labelEn: 'Corporate',
                        labelUr: 'کارپوریٹ',
                        subEn: 'Shaded Bands',
                        subUr: 'شیڈڈ پٹیاں',
                        preview: 'ats_2',
                      },
                      {
                        id: 'design_3' as CVDesignVariant,
                        labelEn: 'Swiss Grid',
                        labelUr: 'سوئس گرڈ',
                        subEn: 'Side Labels',
                        subUr: 'سائیڈ لیبل',
                        preview: 'ats_3',
                      },
                    ]
                  : resume.type === 'europass'
                  ? [
                      {
                        id: 'design_1' as CVDesignVariant,
                        labelEn: 'EU Classic',
                        labelUr: 'یورپی کلاسک',
                        subEn: 'Light Sidebar',
                        subUr: 'سفید سائیڈبار',
                        preview: 'eu_1',
                      },
                      {
                        id: 'design_2' as CVDesignVariant,
                        labelEn: 'Navy Exec',
                        labelUr: 'نیوی ایگزیکٹو',
                        subEn: 'Dark Sidebar',
                        subUr: 'نیوی سائیڈبار',
                        preview: 'eu_2',
                      },
                      {
                        id: 'design_3' as CVDesignVariant,
                        labelEn: 'EU Grid',
                        labelUr: 'یورپی گرڈ',
                        subEn: 'CEFR Table',
                        subUr: 'ٹائم لائن گرڈ',
                        preview: 'eu_3',
                      },
                    ]
                  : [
                      {
                        id: 'design_1' as CVDesignVariant,
                        labelEn: 'Emerald',
                        labelUr: 'آفیشل ایمرلڈ',
                        subEn: 'Classic Strips',
                        subUr: 'سبز پٹیاں',
                        preview: 'pk_1',
                      },
                      {
                        id: 'design_2' as CVDesignVariant,
                        labelEn: 'Royal 2-Col',
                        labelUr: 'رائل دو کالم',
                        subEn: 'Banner + Split',
                        subUr: 'بینر + دو کالم',
                        preview: 'pk_2',
                      },
                      {
                        id: 'design_3' as CVDesignVariant,
                        labelEn: 'Gazette',
                        labelUr: 'سرکاری گزٹ',
                        subEn: 'Official Table',
                        subUr: 'ٹیبل + اقرارنامہ',
                        preview: 'pk_3',
                      },
                    ])
                ).map((d, idx) => {
                  const active = (resume.design_variant || 'design_1') === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setResume((prev) => ({ ...prev, design_variant: d.id }))}
                      className={`p-2 rounded-xl border text-start transition-all flex flex-col gap-1.5 ${
                        active
                          ? 'bg-white dark:bg-slate-900 border-emerald-600 dark:border-emerald-400 ring-1 ring-emerald-600/30 shadow-xs'
                          : 'bg-white/60 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      {/* Mini Architectural Wireframe Thumbnail */}
                      <div
                        dir="ltr"
                        aria-hidden="true"
                        className="w-full h-11 rounded border border-slate-200 dark:border-slate-700 bg-white overflow-hidden p-1 flex flex-col gap-0.5"
                      >
                        {d.preview === 'ats_1' && (
                          <>
                            <div className="w-2/3 h-1.5 bg-slate-800 rounded-xs mx-auto" />
                            <div className="w-1/2 h-0.5 bg-slate-400 mx-auto mb-0.5" />
                            <div className="w-full h-px bg-slate-800" />
                            <div className="w-1/3 h-1 bg-slate-700 mt-0.5" />
                            <div className="w-full h-0.5 bg-slate-300" />
                            <div className="w-5/6 h-0.5 bg-slate-300" />
                            <div className="w-1/3 h-1 bg-slate-700 mt-0.5" />
                            <div className="w-full h-0.5 bg-slate-300" />
                          </>
                        )}
                        {d.preview === 'ats_2' && (
                          <>
                            <div className="flex justify-between items-center border-b border-slate-800 pb-0.5">
                              <div className="w-1/2 h-1.5 bg-slate-900 rounded-xs" />
                              <div className="w-1/4 h-1 bg-emerald-700 rounded-xs" />
                            </div>
                            <div className="w-full h-1.5 bg-slate-200 rounded-xs mt-0.5" />
                            <div className="grid grid-cols-2 gap-0.5">
                              <div className="h-1 bg-slate-300" />
                              <div className="h-1 bg-slate-300" />
                            </div>
                            <div className="w-full h-1.5 bg-slate-200 rounded-xs mt-0.5" />
                            <div className="w-5/6 h-0.5 bg-slate-300" />
                          </>
                        )}
                        {d.preview === 'ats_3' && (
                          <>
                            <div className="w-1/2 h-1.5 bg-slate-900 border-b border-slate-300 pb-0.5" />
                            <div className="grid grid-cols-12 gap-1 pt-0.5 flex-1">
                              <div className="col-span-4 space-y-1.5">
                                <div className="h-1 bg-slate-500 w-3/4" />
                                <div className="h-1 bg-slate-500 w-full" />
                                <div className="h-1 bg-slate-500 w-2/3" />
                              </div>
                              <div className="col-span-8 space-y-1">
                                <div className="h-1 bg-slate-300 w-full" />
                                <div className="h-1 bg-slate-300 w-5/6" />
                                <div className="h-1 bg-slate-300 w-full" />
                                <div className="h-1 bg-slate-300 w-4/5" />
                              </div>
                            </div>
                          </>
                        )}
                        {d.preview === 'eu_1' && (
                          <>
                            <div className="w-full h-2 border-b-2 border-[#003399] flex items-center justify-between">
                              <div className="w-1/2 h-1 bg-[#003399]" />
                              <div className="w-2 h-1.5 bg-[#003399]/30" />
                            </div>
                            <div className="grid grid-cols-12 gap-1 flex-1 pt-0.5">
                              <div className="col-span-4 bg-slate-100 border-r border-slate-200 p-0.5 space-y-0.5">
                                <div className="h-0.5 bg-[#003399] w-full" />
                                <div className="h-0.5 bg-slate-300 w-3/4" />
                              </div>
                              <div className="col-span-8 space-y-0.5 p-0.5">
                                <div className="h-0.5 bg-[#003399] w-1/2" />
                                <div className="h-0.5 bg-slate-300 w-full" />
                                <div className="h-0.5 bg-slate-300 w-5/6" />
                              </div>
                            </div>
                          </>
                        )}
                        {d.preview === 'eu_2' && (
                          <div className="grid grid-cols-12 h-full rounded-xs overflow-hidden">
                            <div className="col-span-4 bg-[#0B2545] p-0.5 space-y-1">
                              <div className="w-3 h-3 rounded-xs bg-amber-300/80 mx-auto" />
                              <div className="h-0.5 bg-white/60 w-full" />
                              <div className="h-0.5 bg-white/40 w-3/4" />
                            </div>
                            <div className="col-span-8 p-1 space-y-1 bg-white">
                              <div className="h-1 bg-[#003399] w-2/3" />
                              <div className="h-0.5 bg-slate-300 w-full" />
                              <div className="h-0.5 bg-slate-300 w-5/6" />
                              <div className="h-1 bg-[#003399] w-1/2 mt-0.5" />
                            </div>
                          </div>
                        )}
                        {d.preview === 'eu_3' && (
                          <>
                            <div className="w-full h-2.5 bg-[#003399]/15 border-t-2 border-[#003399] px-1 flex items-center">
                              <div className="w-1/2 h-1 bg-[#003399]" />
                            </div>
                            <div className="grid grid-cols-12 gap-1 pt-0.5">
                              <div className="col-span-4 h-1 bg-[#003399]/70" />
                              <div className="col-span-8 h-1 bg-slate-300" />
                              <div className="col-span-4 h-1 bg-[#003399]/70" />
                              <div className="col-span-8 h-2 border border-slate-300 bg-slate-50" />
                            </div>
                          </>
                        )}
                        {d.preview === 'pk_1' && (
                          <>
                            <div className="flex justify-between items-center border-b border-emerald-900 pb-0.5">
                              <div className="w-1/2 h-1.5 bg-emerald-900" />
                              <div className="w-2.5 h-2.5 border border-emerald-800 bg-slate-100" />
                            </div>
                            <div className="w-full h-1.5 bg-emerald-950 rounded-xs" />
                            <div className="w-full h-1.5 border border-slate-300 bg-slate-50" />
                            <div className="w-full h-1.5 bg-emerald-950 rounded-xs" />
                          </>
                        )}
                        {d.preview === 'pk_2' && (
                          <>
                            <div className="w-full h-2.5 bg-[#064E3B] border-b border-amber-500 px-1 flex items-center justify-between">
                              <div className="w-1/2 h-1 bg-amber-300" />
                              <div className="w-2 h-2 bg-white/80" />
                            </div>
                            <div className="grid grid-cols-12 gap-1 flex-1 pt-0.5">
                              <div className="col-span-4 bg-slate-100 border border-slate-200 p-0.5 space-y-0.5">
                                <div className="h-0.5 bg-emerald-800 w-full" />
                                <div className="h-0.5 bg-slate-300 w-3/4" />
                              </div>
                              <div className="col-span-8 space-y-0.5">
                                <div className="h-0.5 bg-emerald-900 w-2/3" />
                                <div className="h-1.5 border border-slate-300 w-full" />
                              </div>
                            </div>
                          </>
                        )}
                        {d.preview === 'pk_3' && (
                          <>
                            <div className="w-full border-t-2 border-double border-slate-900 pt-0.5 flex items-center justify-between">
                              <div className="w-2/3 h-1 bg-slate-900 mx-auto" />
                              <div className="w-2 h-2 border border-slate-700" />
                            </div>
                            <div className="grid grid-cols-2 gap-px bg-slate-300 border border-slate-400 mt-0.5">
                              <div className="h-1.5 bg-slate-100" />
                              <div className="h-1.5 bg-white" />
                              <div className="h-1.5 bg-white" />
                              <div className="h-1.5 bg-slate-100" />
                            </div>
                            <div className="w-1/3 h-0.5 bg-slate-700 ms-auto mt-0.5" />
                          </>
                        )}
                      </div>

                      <div className="min-w-0 leading-tight">
                        <div className="text-[10.5px] font-extrabold text-slate-900 dark:text-white truncate">
                          {isUrdu ? `${idx + 1}. ${d.labelUr}` : `${idx + 1}. ${d.labelEn}`}
                        </div>
                        <div className="text-[9.5px] text-slate-500 dark:text-slate-400 truncate">
                          {isUrdu ? d.subUr : d.subEn}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language & Template Row */}
            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-gray-600 dark:text-slate-300 font-mono text-[11px]">Language:</span>
                <button
                  type="button"
                  onClick={() => setResume((prev) => ({ ...prev, language: 'en' }))}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors whitespace-nowrap shrink-0 ${
                    resume.language === 'en'
                      ? 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-[#E5E7EB] dark:border-slate-700 shadow-2xs'
                      : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setResume((prev) => ({ ...prev, language: 'ur' }))}
                  className={`px-2.5 py-1 rounded-lg font-bold transition-colors whitespace-nowrap shrink-0 ${
                    resume.language === 'ur'
                      ? 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-[#E5E7EB] dark:border-slate-700 shadow-2xs'
                      : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  اردو (Urdu)
                </button>
              </div>

              <div className="text-[11px] text-gray-600 dark:text-slate-400 font-mono truncate">
                {resume.type === 'ats_international' && 'Single Column · ATS'}
                {resume.type === 'europass' && 'Europass · CEFR Grid'}
                {resume.type === 'pakistan_normal' && 'CNIC / Father / Table'}
              </div>
            </div>

            {/* Color Accent Theme Selector */}
            <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-gray-600 dark:text-slate-300 shrink-0">
                <Palette className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{isUrdu ? 'تھیم رنگ:' : 'Theme Accent:'}</span>
              </span>
              <div className="grid grid-cols-4 gap-1 flex-1 p-0.5 rounded-lg bg-[#E5E7EB] dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700">
                {([
                  { id: 'modern', label: 'Modern', swatch: 'bg-emerald-700' },
                  { id: 'classic', label: 'Classic', swatch: 'bg-blue-800' },
                  { id: 'minimal', label: 'Minimal', swatch: 'bg-zinc-900' },
                  { id: 'executive', label: 'Exec', swatch: 'bg-amber-800' },
                ] as const).map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setResume((prev) => ({ ...prev, template_theme: th.id }))}
                    className={`px-1.5 py-1 rounded text-[10px] font-bold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                      (resume.template_theme || 'modern') === th.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-xs shrink-0 ${th.swatch}`} aria-hidden="true" />
                    <span>{th.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section Navigation Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs border-b border-[#E5E7EB] dark:border-slate-800">
            {[
              { id: 'personal', label: 'Personal Info' },
              { id: 'experience', label: `Experience (${resume.experience.length})` },
              { id: 'education', label: `Education (${resume.education.length})` },
              { id: 'skills', label: `Skills (${resume.skills.length})` },
              { id: 'languages', label: 'Languages' },
              { id: 'certificates', label: 'Certs' },
              { id: 'references', label: 'References' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-gray-900 dark:text-white border border-[#E5E7EB] dark:border-slate-700 shadow-2xs'
                    : 'text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Form Content Body */}
          <div className="space-y-4">
            {/* TAB 1: PERSONAL INFORMATION */}
            {activeTab === 'personal' && (
              <div className="space-y-3.5 animate-in fade-in duration-150">
                {/* Photo Upload Section */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Profile Photograph (اختیاری تصویر)</span>
                    </span>
                    <label className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={resume.personal.show_photo}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, show_photo: e.target.checked },
                          }))
                        }
                        className="rounded border-slate-300 dark:border-slate-600 text-amber-500 focus:ring-amber-400"
                      />
                      <span>Show in CV</span>
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    {resume.personal.photo_url ? (
                      <div className="relative group">
                        <img
                          src={resume.personal.photo_url}
                          alt="CV Avatar"
                          className="w-14 h-14 rounded-xl object-cover border border-amber-400"
                        />
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="absolute -top-1 -right-1 p-0.5 rounded-md bg-rose-600 text-white shadow-xs"
                          title="Remove photo"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-400">
                        <User className="w-6 h-6" />
                      </div>
                    )}

                    <div className="flex-1 space-y-1">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold border border-slate-300 dark:border-slate-700 transition-colors">
                        <Upload className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>Upload Photo (Max 2MB)</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        Note: ATS International typically excludes photos for maximum compatibility.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Basic Personal Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Full Name (مکمل نام) *
                    </label>
                    <input
                      type="text"
                      value={resume.personal.full_name}
                      onChange={(e) =>
                        setResume((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, full_name: e.target.value },
                        }))
                      }
                      placeholder="e.g. Muhammad Usman Khan"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Target Job Title / Profession (عہدہ / شعبہ)
                    </label>
                    <input
                      type="text"
                      value={resume.personal.job_title || ''}
                      onChange={(e) =>
                        setResume((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, job_title: e.target.value },
                        }))
                      }
                      placeholder="e.g. Legal Compliance Specialist"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Email Address (ای میل ایڈریس) *
                    </label>
                    <input
                      type="email"
                      value={resume.personal.email}
                      onChange={(e) =>
                        setResume((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, email: e.target.value },
                        }))
                      }
                      placeholder="e.g. usman.khan@example.com"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Mobile Number (موبائل فون) *
                    </label>
                    <input
                      type="tel"
                      value={resume.personal.mobile}
                      onChange={(e) =>
                        setResume((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, mobile: e.target.value },
                        }))
                      }
                      placeholder="e.g. +92 300 1234567"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      City & Country (شہر و ملک)
                    </label>
                    <input
                      type="text"
                      value={[resume.personal.city, resume.personal.country].filter(Boolean).join(', ')}
                      onChange={(e) => {
                        const parts = e.target.value.split(',');
                        setResume((prev) => ({
                          ...prev,
                          personal: {
                            ...prev.personal,
                            city: parts[0]?.trim() || '',
                            country: parts[1]?.trim() || '',
                          },
                        }));
                      }}
                      placeholder="e.g. Lahore, Pakistan"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      LinkedIn / Portfolio URL
                    </label>
                    <input
                      type="text"
                      value={resume.personal.linkedin_or_website || ''}
                      onChange={(e) =>
                        setResume((prev) => ({
                          ...prev,
                          personal: { ...prev.personal, linkedin_or_website: e.target.value },
                        }))
                      }
                      placeholder="e.g. linkedin.com/in/usmankhan"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Postal Address (مکمل ڈاک کا پتہ)
                  </label>
                  <input
                    type="text"
                    value={resume.personal.address || ''}
                    onChange={(e) =>
                      setResume((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, address: e.target.value },
                      }))
                    }
                    placeholder="e.g. House No. 12, Street 4, Gulberg III, Lahore"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Professional Summary */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 block">
                      Career Objective / Professional Summary (پیشہ ورانہ خلاصہ / مقصد)
                    </label>
                    <button
                      type="button"
                      disabled={isAiTailoring}
                      onClick={handleRunAiTailor}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {isAiTailoring ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                      <span>{isUrdu ? 'AI خلاصہ و مہارتیں بہتر بنائیں' : 'AI Tailor Summary & Skills'}</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={targetJobDesc}
                    onChange={(e) => setTargetJobDesc(e.target.value)}
                    placeholder={
                      isUrdu
                        ? 'اختیاری: مطلوبہ ملازمت یا کمپنی کی تفصیل لکھیں...'
                        : 'Optional: paste target job title or key job requirements for AI tailoring...'
                    }
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
                  />
                  <textarea
                    rows={4}
                    value={resume.personal.summary_or_objective || ''}
                    onChange={(e) =>
                      setResume((prev) => ({
                        ...prev,
                        personal: { ...prev.personal, summary_or_objective: e.target.value },
                      }))
                    }
                    placeholder="Provide a compelling 2-4 sentence summary of your expertise and goals..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg p-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                  />

                  {aiTailorError && (
                    <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-[11px]">
                      {aiTailorError}
                    </div>
                  )}

                  {aiTailorResult && (
                    <div className="p-3 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 space-y-2 text-[11px]">
                      {aiTailorResult.suggestedSkills?.length > 0 && (
                        <div className="space-y-1">
                          <div className="font-bold text-emerald-900 dark:text-emerald-200">
                            {isUrdu ? 'تجویز کردہ مہارتیں (شامل کرنے کے لیے کلک کریں):' : 'Suggested Skills (Click to Add):'}
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {aiTailorResult.suggestedSkills.map((sk) => {
                              const already = resume.skills.some((s) => s.name.toLowerCase() === sk.toLowerCase());
                              return (
                                <button
                                  key={sk}
                                  type="button"
                                  disabled={already}
                                  onClick={() => handleAddSuggestedSkill(sk)}
                                  className={`px-2 py-0.5 rounded border text-[10px] font-semibold transition-colors ${
                                    already
                                      ? 'bg-emerald-200/70 dark:bg-emerald-900/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200 opacity-75'
                                      : 'bg-white dark:bg-slate-900 hover:bg-emerald-100 dark:hover:bg-slate-800 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                                  }`}
                                >
                                  {already ? `✓ ${sk}` : `+ ${sk}`}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {aiTailorResult.improvementTips?.length > 0 && (
                        <ul className="list-disc ps-4 text-emerald-900/90 dark:text-emerald-200/90 space-y-0.5">
                          {aiTailorResult.improvementTips.map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>

                {/* Specific Fields for Pakistan / Europass CVs */}
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      Pakistan / European Particulars (اختیاری فیلڈز برائے پاکستانی و یورپی سی وی)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Father's Name (ولدیت)
                      </label>
                      <input
                        type="text"
                        value={resume.personal.father_name || ''}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, father_name: e.target.value },
                          }))
                        }
                        placeholder="Muhammad Tariq Khan"
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        CNIC Number (قومی شناختی کارڈ)
                      </label>
                      <input
                        type="text"
                        value={resume.personal.cnic || ''}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, cnic: e.target.value },
                          }))
                        }
                        placeholder="35202-1234567-1"
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Date of Birth (تاریخِ پیدائش)
                      </label>
                      <input
                        type="date"
                        value={resume.personal.dob || ''}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, dob: e.target.value },
                          }))
                        }
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Nationality (قومیت)
                      </label>
                      <input
                        type="text"
                        value={resume.personal.nationality || ''}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, nationality: e.target.value },
                          }))
                        }
                        placeholder="Pakistani"
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Marital Status (ازدواجی حیثیت)
                      </label>
                      <select
                        value={resume.personal.marital_status || 'Single'}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, marital_status: e.target.value as any },
                          }))
                        }
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      >
                        <option value="Single">Single (غیر شادی شدہ)</option>
                        <option value="Married">Married (شادی شدہ)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Driving Licence (ڈرائیونگ لائسنس)
                      </label>
                      <input
                        type="text"
                        value={resume.personal.driving_licence || ''}
                        onChange={(e) =>
                          setResume((prev) => ({
                            ...prev,
                            personal: { ...prev.personal, driving_licence: e.target.value },
                          }))
                        }
                        placeholder="e.g. Category B (LTV / Car)"
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: WORK EXPERIENCE */}
            {activeTab === 'experience' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                    WORK EXPERIENCES ({resume.experience.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newExp: CVExperience = {
                        id: `exp-${Date.now()}`,
                        job_title: '',
                        company: '',
                        start_date: '2023-01',
                        end_date: '',
                        is_current: true,
                        responsibilities: [''],
                      };
                      setResume((prev) => ({
                        ...prev,
                        experience: [newExp, ...prev.experience],
                      }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Experience</span>
                  </button>
                </div>

                {resume.experience.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        #{idx + 1} · {exp.company || (isUrdu ? 'نیا تجربہ' : 'Experience Entry')}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              experience: moveArrayItem(prev.experience, idx, -1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resume.experience.length - 1}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              experience: moveArrayItem(prev.experience, idx, 1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              experience: duplicateArrayItem(prev.experience, idx, 'exp'),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400"
                          title="Duplicate entry"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.filter((e) => e.id !== exp.id),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Remove experience"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">Job Title</label>
                        <input
                          type="text"
                          value={exp.job_title}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, job_title: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. Lead Compliance Officer"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">Company Name</label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, company: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. Apex Corporate Associates"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">Start Date</label>
                        <input
                          type="text"
                          value={exp.start_date}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, start_date: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. 2020-01 or Jan 2020"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-0.5">
                          <label className="text-[10px] text-slate-600 dark:text-slate-400">End Date</label>
                          <label className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={exp.is_current}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setResume((prev) => ({
                                  ...prev,
                                  experience: prev.experience.map((item, i) =>
                                    i === idx ? { ...item, is_current: checked } : item
                                  ),
                                }));
                              }}
                              className="rounded text-amber-500"
                            />
                            <span>Currently Working</span>
                          </label>
                        </div>
                        <input
                          type="text"
                          disabled={exp.is_current}
                          value={exp.is_current ? 'Present' : exp.end_date}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              experience: prev.experience.map((item, i) =>
                                i === idx ? { ...item, end_date: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. 2023-12"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Role Overview (Summary Paragraph)
                      </label>
                      <textarea
                        rows={2}
                        value={exp.description || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, description: val } : item
                            ),
                          }));
                        }}
                        placeholder="Brief overview of role and scope..."
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                        Key Responsibilities / Bullet Points (1 bullet per line)
                      </label>
                      <textarea
                        rows={3}
                        value={(exp.responsibilities || []).join('\n')}
                        onChange={(e) => {
                          const lines = e.target.value.split('\n');
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx ? { ...item, responsibilities: lines } : item
                            ),
                          }));
                        }}
                        onBlur={() => {
                          setResume((prev) => ({
                            ...prev,
                            experience: prev.experience.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    responsibilities: (item.responsibilities || [])
                                      .map((line) => line.trim())
                                      .filter(Boolean),
                                  }
                                : item
                            ),
                          }));
                        }}
                        placeholder="Each new line renders as a CV bullet point..."
                        className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg p-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 3: EDUCATION */}
            {activeTab === 'education' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                    EDUCATION RECORDS ({resume.education.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newEdu: CVEducation = {
                        id: `edu-${Date.now()}`,
                        degree: '',
                        institution: '',
                        start_year: '2018',
                        end_year: '2022',
                        grade_or_gpa: '1st Div',
                      };
                      setResume((prev) => ({
                        ...prev,
                        education: [...prev.education, newEdu],
                      }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Qualification</span>
                  </button>
                </div>

                {resume.education.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                      <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        #{idx + 1} · {edu.degree || (isUrdu ? 'نئی ڈگری' : 'Qualification')}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              education: moveArrayItem(prev.education, idx, -1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resume.education.length - 1}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              education: moveArrayItem(prev.education, idx, 1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              education: duplicateArrayItem(prev.education, idx, 'edu'),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400"
                          title="Duplicate entry"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.filter((e) => e.id !== edu.id),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Remove qualification"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                          Degree / Examination
                        </label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.map((item, i) =>
                                i === idx ? { ...item, degree: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. LL.B (Hons) / B.Com / Matric"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                          Board / University / School
                        </label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.map((item, i) =>
                                i === idx ? { ...item, institution: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. Punjab University / BISE Lahore"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">Passing Year</label>
                        <input
                          type="text"
                          value={edu.end_year}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.map((item, i) =>
                                i === idx ? { ...item, end_year: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. 2016"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-slate-600 dark:text-slate-400 block mb-0.5">
                          Grade / Division / Marks
                        </label>
                        <input
                          type="text"
                          value={edu.grade_or_gpa || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              education: prev.education.map((item, i) =>
                                i === idx ? { ...item, grade_or_gpa: val } : item
                              ),
                            }));
                          }}
                          placeholder="e.g. 1st Division / 3.65 CGPA"
                          className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: SKILLS */}
            {activeTab === 'skills' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                    SKILLS & COMPETENCIES ({resume.skills.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newSkill: CVSkill = {
                        id: `sk-${Date.now()}`,
                        name: '',
                        level: 'advanced',
                      };
                      setResume((prev) => ({
                        ...prev,
                        skills: [...prev.skills, newSkill],
                      }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Skill</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {resume.skills.map((s, idx) => (
                    <div
                      key={s.id}
                      className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={s.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setResume((prev) => ({
                            ...prev,
                            skills: prev.skills.map((item, i) =>
                              i === idx ? { ...item, name: val } : item
                            ),
                          }));
                        }}
                        placeholder="Skill (e.g. Deed Drafting)"
                        className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setResume((prev) => ({
                            ...prev,
                            skills: prev.skills.filter((item) => item.id !== s.id),
                          }))
                        }
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: LANGUAGES */}
            {activeTab === 'languages' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">LANGUAGES</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newLang: CVLanguageSkill = {
                        id: `lang-${Date.now()}`,
                        language: '',
                        proficiency: 'Fluent',
                      };
                      setResume((prev) => ({
                        ...prev,
                        languages: [...prev.languages, newLang],
                      }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Language</span>
                  </button>
                </div>

                {resume.languages.map((l, idx) => (
                  <div
                    key={l.id}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={l.language}
                      onChange={(e) => {
                        const val = e.target.value;
                        setResume((prev) => ({
                          ...prev,
                          languages: prev.languages.map((item, i) =>
                            i === idx ? { ...item, language: val } : item
                          ),
                        }));
                      }}
                      placeholder="Language (e.g. English, Urdu, Arabic)"
                      className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />

                    <input
                      type="text"
                      value={l.proficiency}
                      onChange={(e) => {
                        const val = e.target.value;
                        setResume((prev) => ({
                          ...prev,
                          languages: prev.languages.map((item, i) =>
                            i === idx ? { ...item, proficiency: val } : item
                          ),
                        }));
                      }}
                      placeholder="Proficiency (e.g. Native, C1, Fluent)"
                      className="w-36 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setResume((prev) => ({
                          ...prev,
                          languages: prev.languages.filter((item) => item.id !== l.id),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 6: CERTIFICATES */}
            {activeTab === 'certificates' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono tabular-nums">
                    CERTIFICATES & TRAINING ({resume.certificates.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const newCert: CVCertificate = {
                        id: `cert-${Date.now()}`,
                        title: '',
                        issuer: '',
                        year: '2023',
                      };
                      setResume((prev) => ({
                        ...prev,
                        certificates: [...prev.certificates, newCert],
                      }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Certificate</span>
                  </button>
                </div>

                {resume.certificates.map((cert, idx) => (
                  <div
                    key={cert.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        #{idx + 1} · {cert.title || (isUrdu ? 'نیا سرٹیفکیٹ' : 'Certificate')}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              certificates: moveArrayItem(prev.certificates, idx, -1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resume.certificates.length - 1}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              certificates: moveArrayItem(prev.certificates, idx, 1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              certificates: duplicateArrayItem(prev.certificates, idx, 'cert'),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400"
                          title="Duplicate entry"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              certificates: prev.certificates.filter((c) => c.id !== cert.id),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Remove certificate"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={cert.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setResume((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c, i) =>
                              i === idx ? { ...c, title: val } : c
                            ),
                          }));
                        }}
                        placeholder="Certificate Title"
                        className="sm:col-span-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />

                      <input
                        type="text"
                        value={cert.year}
                        onChange={(e) => {
                          const val = e.target.value;
                          setResume((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c, i) =>
                              i === idx ? { ...c, year: val } : c
                            ),
                          }));
                        }}
                        placeholder="Year"
                        className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />

                      <input
                        type="text"
                        value={cert.issuer || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setResume((prev) => ({
                            ...prev,
                            certificates: prev.certificates.map((c, i) =>
                              i === idx ? { ...c, issuer: val } : c
                            ),
                          }));
                        }}
                        placeholder="Issuing Institute / Organization (e.g. PICG)"
                        className="sm:col-span-3 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 7: REFERENCES */}
            {activeTab === 'references' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono">REFERENCES</span>
                  <button
                    type="button"
                    onClick={() => {
                      const newRef: CVReference = {
                        id: `ref-${Date.now()}`,
                        name: '',
                        designation: '',
                        organization: '',
                        phone: '',
                        is_upon_request: false,
                      };
                      setResume((prev) => ({
                        ...prev,
                        references: [...prev.references, newRef],
                      }));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1 shadow-xs whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Reference</span>
                  </button>
                </div>

                {resume.references.map((ref, idx) => (
                  <div
                    key={ref.id}
                    className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                        #{idx + 1} · {ref.is_upon_request ? 'Upon Request' : ref.name || 'Referee'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              references: moveArrayItem(prev.references, idx, -1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resume.references.length - 1}
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              references: moveArrayItem(prev.references, idx, 1),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              references: duplicateArrayItem(prev.references, idx, 'ref'),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400"
                          title="Duplicate entry"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setResume((prev) => ({
                              ...prev,
                              references: prev.references.filter((r) => r.id !== ref.id),
                            }))
                          }
                          className="p-1 text-slate-400 hover:text-rose-600"
                          title="Remove reference"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ref.is_upon_request}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setResume((prev) => ({
                            ...prev,
                            references: prev.references.map((item, i) =>
                              i === idx ? { ...item, is_upon_request: checked } : item
                            ),
                          }));
                        }}
                        className="rounded text-amber-500"
                      />
                      <span>Furnished upon request (بوقتِ ضرورت حوالے پیش کیے جائیں گے)</span>
                    </label>

                    {!ref.is_upon_request && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <input
                          type="text"
                          value={ref.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              references: prev.references.map((item, i) =>
                                i === idx ? { ...item, name: val } : item
                              ),
                            }));
                          }}
                          placeholder="Referee Full Name"
                          className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="text"
                          value={ref.designation || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              references: prev.references.map((item, i) =>
                                i === idx ? { ...item, designation: val } : item
                              ),
                            }));
                          }}
                          placeholder="Designation"
                          className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="text"
                          value={ref.organization || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              references: prev.references.map((item, i) =>
                                i === idx ? { ...item, organization: val } : item
                              ),
                            }));
                          }}
                          placeholder="Organization / Firm"
                          className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                        <input
                          type="text"
                          value={ref.phone || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setResume((prev) => ({
                              ...prev,
                              references: prev.references.map((item, i) =>
                                i === idx ? { ...item, phone: val } : item
                              ),
                            }));
                          }}
                          placeholder="Contact Phone / Email"
                          className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* =================================================================== */}
        {/* CENTER COLUMN: PAGE SETTINGS BAR + REAL-TIME MULTI-PAGE PREVIEW */}
        {/* =================================================================== */}
        <div className="flex-1 bg-[#E5E7EB]/70 dark:bg-slate-900/90 flex flex-col min-w-0 overflow-hidden relative z-0">
          {/* Page Setup & Pagination Controls */}
          <div className="no-print bg-white dark:bg-slate-900 border-b border-[#E5E7EB] dark:border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
                <Settings className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{isUrdu ? 'صفحہ سیٹنگز:' : 'Page Setup:'}</span>
              </span>

              {/* Paper Size */}
              <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
                {(['a4', 'letter'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updatePageSettings({ paper_size: sz })}
                    title={sz === 'a4' ? 'A4 Vertical (210 × 297 mm)' : 'US Letter Vertical (8.5 × 11 in)'}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      pageSettings.paper_size === sz
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {sz === 'a4' ? 'A4 Vertical' : 'Letter'}
                  </button>
                ))}
              </div>

              {/* Margins */}
              <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
                {([
                  { id: 'compact', label: '0.5" (12.7mm)' },
                  { id: 'normal', label: '1" (25.4mm)' },
                  { id: 'wide', label: '1.25" (32mm)' },
                ] as const).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => updatePageSettings({ margin_preset: m.id })}
                    title={`Page margins: ${m.label}`}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      pageSettings.margin_preset === m.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* Density Scale */}
              <div className="inline-flex rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5">
                {([
                  { id: 'compact', label: '92%' },
                  { id: 'standard', label: '100%' },
                  { id: 'comfortable', label: '106%' },
                ] as const).map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => updatePageSettings({ font_scale: sc.id })}
                    title={isUrdu ? 'متن کا سائز' : 'Content scale'}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      pageSettings.font_scale === sc.id
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {sc.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={pageSettings.show_continuation_header}
                  onChange={(e) =>
                    updatePageSettings({ show_continuation_header: e.target.checked })
                  }
                  className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>{isUrdu ? 'صفحہ 2+ ہیڈر' : 'Page 2+ Header'}</span>
              </label>

              <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={pageSettings.show_page_numbers}
                  onChange={(e) =>
                    updatePageSettings({ show_page_numbers: e.target.checked })
                  }
                  className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>{isUrdu ? 'صفحہ نمبر' : 'Page Numbers'}</span>
              </label>

              <button
                type="button"
                onClick={() => setShowMetadataSidebar((v) => !v)}
                className={`px-2 py-1 rounded-md border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  showMetadataSidebar
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
                title={isUrdu ? 'دستاویز میٹا ڈیٹا سائیڈبار' : 'Toggle Document Metadata sidebar'}
              >
                <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? 'میٹا ڈیٹا' : 'Doc Metadata'}</span>
              </button>

              {/* Screen Preview Zoom (does not affect print or PDF page size) */}
              <div
                className="inline-flex items-center rounded-md border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 p-0.5"
                title={isUrdu ? 'اسکرین پر زوم (پرنٹ اور پی ڈی ایف اصل A4 سائز پر رہیں گے)' : 'Screen preview zoom (print & PDF stay exact A4 Vertical)'}
              >
                <ZoomIn className="w-3 h-3 text-slate-500 dark:text-slate-400 mx-1 shrink-0" />
                {(['auto', 0.75, 0.9, 1] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => setPreviewZoom(z)}
                    className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors tabular-nums whitespace-nowrap shrink-0 ${
                      previewZoom === z
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {z === 'auto' ? (isUrdu ? 'فٹ' : 'Fit') : `${Math.round(z * 100)}%`}
                  </button>
                ))}
              </div>

              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-100 font-mono text-[11px] font-bold tabular-nums whitespace-nowrap shrink-0">
                {pagePlan.pageCount} {pagePlan.pageCount === 1 ? (isUrdu ? 'صفحہ' : 'Page') : isUrdu ? 'صفحات' : 'Pages'}
              </span>
            </div>
          </div>

          {/* Paper Canvas Viewport (dir="ltr" strictly for geometric scale-box coordinates; CV paper sets its own RTL/LTR dir) */}
          <div ref={previewViewportRef} dir="ltr" className="p-4 sm:p-6 overflow-auto flex-1 min-w-0">
            <div
              id="printable-cv-document-scale-box"
              dir="ltr"
              className="mx-auto relative overflow-hidden rounded-lg shadow-xl"
              style={{
                width: `${Math.round(paperPxWidth * effectiveZoom)}px`,
                height: `${Math.round(paperDocHeightPx * effectiveZoom)}px`,
              }}
            >
              <div
                id="printable-cv-document-zoom-shell"
                style={{
                  transform: effectiveZoom !== 1 ? `scale(${effectiveZoom})` : undefined,
                  transformOrigin: 'top left',
                  width: `${paperCfg.widthMm}mm`,
                  minWidth: `${paperCfg.widthMm}mm`,
                }}
              >
                <div
                  id="printable-cv-document"
                  ref={cvPrintRef}
                  data-cv-scale={pageSettings.font_scale}
                  data-cv-theme={resume.template_theme || 'modern'}
                  style={{
                    width: `${paperCfg.widthMm}mm`,
                    minWidth: `${paperCfg.widthMm}mm`,
                    maxWidth: `${paperCfg.widthMm}mm`,
                    minHeight: `${paperCfg.heightMm}mm`,
                    paddingTop: `${marginMm + pagePlan.page1HeaderReserveMm}mm`,
                    paddingBottom: `${marginMm + pagePlan.footerReserveMm}mm`,
                    paddingLeft: `${marginMm}mm`,
                    paddingRight: `${marginMm}mm`,
                  }}
                  className={`bg-white text-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg relative ${
                    isUrdu ? 'font-urdu' : 'font-sans'
                  }`}
                  dir={isUrdu ? 'rtl' : 'ltr'}
                >
                  {/* Screen-only Page 1 Top Badge */}
                  <div className="no-print absolute top-1.5 right-2 text-[10px] font-mono font-semibold text-slate-400 select-none pointer-events-none tabular-nums">
                    PAGE 1 · {paperCfg.widthMm === 210 ? 'A4 VERTICAL' : 'LETTER'} ·{' '}
                    {marginMm === 25.4 ? '1 INCH (25.4MM)' : `${marginMm}MM`}
                  </div>

                {/* Screen-only Page 1 Document Metadata Header */}
                {metadataDisplay.showHeader && (
                  <div
                    style={{
                      top: `${marginMm}mm`,
                      left: `${marginMm}mm`,
                      right: `${marginMm}mm`,
                    }}
                    className="no-print pointer-events-none select-none absolute pb-1 border-b border-slate-300 flex items-center justify-between gap-2.5 text-[10px] text-slate-600"
                  >
                    <span className="font-semibold text-slate-800 truncate">
                      {metadataDisplay.headerLeft || resume.personal.full_name || 'Curriculum Vitae'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {metadataDisplay.headerRight && (
                        <span className="font-mono text-[9.5px] text-slate-500 tabular-nums">
                          {metadataDisplay.headerRight}
                        </span>
                      )}
                      {metadataDisplay.showQrInHeader && qrStampDataUrl && (
                        <img
                          src={qrStampDataUrl}
                          alt="Verification QR"
                          className="w-7 h-7 border border-slate-300 rounded-xs bg-white p-0.5 shrink-0"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Only use repeating Table Shell when Document Metadata Header/Footer are enabled so multi-page CSS Grid layouts paginate cleanly */}
                {metadataDisplay.showHeader || metadataDisplay.showFooter ? (
                  <table className="cv-print-shell-table w-full border-collapse table-fixed">
                    {metadataDisplay.showHeader && (
                      <thead className="hidden print:table-header-group">
                        <tr>
                          <td className="p-0 pb-2.5 border-0">
                            <div className="border-b border-slate-300 pb-1.5 flex items-center justify-between gap-3 text-[9pt] text-slate-700">
                              <span className="font-bold text-slate-900">
                                {metadataDisplay.headerLeft || resume.personal.full_name || 'Curriculum Vitae'}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                {metadataDisplay.headerRight && (
                                  <span className="font-mono text-[8.5pt] text-slate-600 tabular-nums">
                                    {metadataDisplay.headerRight}
                                  </span>
                                )}
                                {metadataDisplay.showQrInHeader && qrStampDataUrl && (
                                  <img
                                    src={qrStampDataUrl}
                                    alt="Verification QR"
                                    className="w-8 h-8 border border-slate-300 bg-white p-0.5 shrink-0"
                                  />
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      </thead>
                    )}

                    <tbody>
                      <tr className="cv-print-shell-row">
                        <td className="p-0 border-0 align-top">
                          <div data-cv-content-root="true">
                            {resume.type === 'ats_international' && (
                              <AtsInternationalTemplate resume={resume} isUrdu={isUrdu} />
                            )}
                            {resume.type === 'europass' && (
                              <EuropassTemplate resume={resume} isUrdu={isUrdu} />
                            )}
                            {resume.type === 'pakistan_normal' && (
                              <PakistanProfessionalTemplate resume={resume} isUrdu={isUrdu} />
                            )}
                          </div>
                        </td>
                      </tr>
                    </tbody>

                    {metadataDisplay.showFooter && (
                      <tfoot className="hidden print:table-footer-group">
                        <tr>
                          <td className="p-0 pt-2.5 border-0">
                            <div className="border-t border-slate-300 pt-1.5 flex items-center justify-between gap-3 text-[8.5pt] text-slate-600">
                              <span>{metadataDisplay.footerLeft || resume.personal.full_name}</span>
                              <div className="flex items-center gap-2 shrink-0">
                                {resume.personal.full_name && metadataDisplay.footerLeft && (
                                  <span className="font-mono text-[8pt] text-slate-500">
                                    {resume.personal.full_name}
                                  </span>
                                )}
                                {metadataDisplay.showQrInFooter && qrStampDataUrl && (
                                  <img
                                    src={qrStampDataUrl}
                                    alt="Verification QR"
                                    className="w-8 h-8 border border-slate-300 bg-white p-0.5 shrink-0"
                                  />
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                ) : (
                  <div data-cv-content-root="true">
                    {resume.type === 'ats_international' && (
                      <AtsInternationalTemplate resume={resume} isUrdu={isUrdu} />
                    )}
                    {resume.type === 'europass' && (
                      <EuropassTemplate resume={resume} isUrdu={isUrdu} />
                    )}
                    {resume.type === 'pakistan_normal' && (
                      <PakistanProfessionalTemplate resume={resume} isUrdu={isUrdu} />
                    )}
                  </div>
                )}

                {/* Screen-only Multi-Page Break Guides (Page 1 Footer + Break Line + Page 2+ Header) */}
                {pagePlan.breakGuidesPx.map((breakY, idx) => (
                  <div
                    key={`break-${idx}`}
                    style={{ top: `${Math.round(breakY)}px` }}
                    className="no-print pointer-events-none select-none absolute left-0 right-0 z-10 flex flex-col"
                  >
                    {(metadataDisplay.showFooter || pageSettings.show_page_numbers) && (
                      <div
                        style={{ marginLeft: `${marginMm}mm`, marginRight: `${marginMm}mm` }}
                        className="-mt-7 mb-1.5 pt-1 border-t border-slate-300/80 flex items-center justify-between gap-2 text-[9.5px] text-slate-500 bg-white/95 px-1"
                      >
                        <span className="truncate">
                          {metadataDisplay.showFooter
                            ? metadataDisplay.footerLeft || resume.personal.full_name || 'Curriculum Vitae'
                            : resume.personal.full_name || 'Curriculum Vitae'}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          {pageSettings.show_page_numbers && (
                            <span className="font-mono tabular-nums">
                              {isUrdu
                                ? `صفحہ ${idx + 1} از ${pagePlan.pageCount}`
                                : `Page ${idx + 1} of ${pagePlan.pageCount}`}
                            </span>
                          )}
                          {metadataDisplay.showQrInFooter && qrStampDataUrl && (
                            <img
                              src={qrStampDataUrl}
                              alt="Verification QR"
                              className="w-6 h-6 border border-slate-300 rounded-xs bg-white p-0.5 shrink-0"
                            />
                          )}
                        </div>
                      </div>
                    )}

                    <div className="border-t-2 border-dashed border-amber-500/80 w-full relative">
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded bg-amber-500 text-slate-950 font-mono text-[10px] font-bold shadow-xs whitespace-nowrap tabular-nums">
                        {isUrdu
                          ? `صفحہ ${idx + 1} ختم · صفحہ ${idx + 2} شروع`
                          : `PAGE ${idx + 1} ENDS · PAGE ${idx + 2} STARTS`}
                      </div>
                    </div>

                    {(metadataDisplay.showHeader || pageSettings.show_continuation_header) && (
                      <div
                        style={{ marginLeft: `${marginMm}mm`, marginRight: `${marginMm}mm` }}
                        className="mt-3 pb-1 border-b border-slate-300/80 flex items-center justify-between gap-2 text-[10px] text-slate-500 bg-slate-50/90 px-2 py-0.5 rounded-t"
                      >
                        <span className="font-semibold text-slate-700 truncate max-w-[60%]">
                          {metadataDisplay.showHeader
                            ? metadataDisplay.headerLeft || resume.personal.full_name || 'Curriculum Vitae'
                            : `${resume.personal.full_name || 'Curriculum Vitae'}${
                                resume.personal.job_title ? ` · ${resume.personal.job_title}` : ''
                              }`}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono tabular-nums">
                            {metadataDisplay.showHeader && metadataDisplay.headerRight
                              ? `${metadataDisplay.headerRight}${
                                  pageSettings.show_continuation_header
                                    ? ` · ${isUrdu ? `صفحہ ${idx + 2}` : `Page ${idx + 2}`}`
                                    : ''
                                }`
                              : isUrdu
                              ? `صفحہ ${idx + 2}`
                              : `Continuation · Page ${idx + 2}`}
                          </span>
                          {metadataDisplay.showQrInHeader && qrStampDataUrl && (
                            <img
                              src={qrStampDataUrl}
                              alt="Verification QR"
                              className="w-6 h-6 border border-slate-300 rounded-xs bg-white p-0.5 shrink-0"
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Screen-only Final Page Bottom Metadata Footer */}
                {(metadataDisplay.showFooter || pageSettings.show_page_numbers) && (
                  <div
                    style={{
                      bottom: `${marginMm}mm`,
                      left: `${marginMm}mm`,
                      right: `${marginMm}mm`,
                    }}
                    className="no-print pointer-events-none select-none absolute pt-1 border-t border-slate-300 flex items-center justify-between gap-3 text-[9.5px] text-slate-500"
                  >
                    <span className="truncate">
                      {metadataDisplay.showFooter
                        ? metadataDisplay.footerLeft || resume.personal.full_name || 'Curriculum Vitae'
                        : resume.personal.full_name || 'Curriculum Vitae'}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {pageSettings.show_page_numbers && (
                        <span className="font-mono tabular-nums">
                          {isUrdu
                            ? `صفحہ ${pagePlan.pageCount} از ${pagePlan.pageCount}`
                            : `Page ${pagePlan.pageCount} of ${pagePlan.pageCount}`}
                        </span>
                      )}
                      {metadataDisplay.showQrInFooter && qrStampDataUrl && (
                        <img
                          src={qrStampDataUrl}
                          alt="Verification QR"
                          className="w-7 h-7 border border-slate-300 rounded-xs bg-white p-0.5 shrink-0"
                        />
                      )}
                    </div>
                  </div>
                )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* RIGHT SIDEBAR: DOCUMENT METADATA (EVERY-PAGE PRINT HEADER/FOOTER) */}
        {/* =================================================================== */}
        {showMetadataSidebar && (
          <DocumentMetadataSidebar
            metadata={documentMetadata}
            onChange={updateDocumentMetadata}
            onClose={() => setShowMetadataSidebar(false)}
            isUrdu={isUrdu}
            applicantName={resume.personal.full_name}
            qrDataUrl={qrStampDataUrl}
          />
        )}
        </div>
      </div>

      {/* Saved CV Profiles & JSON Backup Drawer Modal */}
      <SavedProfilesDrawer
        isOpen={isProfilesDrawerOpen}
        onClose={() => setIsProfilesDrawerOpen(false)}
        profiles={profiles}
        currentResume={resume}
        onSaveProfile={handleSaveProfile}
        onLoadProfile={handleLoadProfile}
        onDeleteProfile={handleDeleteProfile}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        lang={lang}
      />

      {/* Version History Drawer Modal */}
      <VersionHistoryDrawer
        isOpen={isVersionHistoryOpen}
        onClose={() => setIsVersionHistoryOpen(false)}
        versions={versions}
        currentResume={resume}
        onSaveVersion={(label) => handleSaveVersion(label)}
        onRevertVersion={handleRevertVersion}
        onDeleteVersion={handleDeleteVersion}
        onClearAllVersions={handleClearAllVersions}
        lang={lang}
      />

      {/* In-App Print Preview & Direct Print Studio Modal (when iframe blocks window.print()) */}
      {printPreviewModal.open && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={isUrdu ? 'سی وی پرنٹ پری ویو' : 'CV Print Preview'}
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 sm:px-5 py-3.5 bg-[#064E3B] text-white flex flex-wrap items-center justify-between gap-3 border-b border-emerald-700/60">
              <div className="flex items-center gap-2.5 min-w-0">
                <Printer className="w-5 h-5 text-amber-300 shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-bold leading-tight truncate">
                    {isUrdu ? 'سی وی پرنٹ پری ویو اور پرنٹ اسٹوڈیو' : 'CV Print Preview & Print Studio'}
                  </h3>
                  <p className="text-[11px] text-emerald-100/90 leading-snug">
                    {isUrdu
                      ? 'ایمبیڈڈ پری ویو فریم میں براؤزر براہِ راست پرنٹ کی اجازت نہیں دیتا (چاہے پاپ اپ بلاکر بند ہو) — نیچے بٹن سے نئی ٹیب میں فوری پرنٹ ڈائیلاگ خود کھل جائے گا۔'
                      : 'Embedded preview frames restrict native print even with popups allowed — click below to open a tab that launches the Print dialog automatically.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {printPreviewModal.blobUrl && (
                  <>
                    <a
                      href={printPreviewModal.printSheetUrl || printPreviewModal.blobUrl}
                      target="_blank"
                      rel="noopener"
                      className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{isUrdu ? 'نئی ٹیب میں فوری پرنٹ کریں' : 'Open & Auto-Print Now'}</span>
                    </a>

                    <a
                      href={printPreviewModal.blobUrl}
                      download={printPreviewModal.filename}
                      className="px-3 h-9 rounded-lg bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5 shrink-0" />
                      <span>{isUrdu ? 'پرنٹ PDF ڈاؤن لوڈ' : 'Download Print PDF'}</span>
                    </a>
                  </>
                )}

                <button
                  type="button"
                  onClick={callNativePrintOnly}
                  className="px-3 h-9 rounded-lg bg-emerald-900/70 hover:bg-emerald-800 border border-emerald-300/40 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  title="Ctrl+P / Cmd+P"
                >
                  <Printer className="w-3.5 h-3.5 shrink-0" />
                  <span>{isUrdu ? 'دوبارہ پرنٹ (Ctrl+P)' : 'Print (Ctrl+P)'}</span>
                </button>

                <button
                  type="button"
                  onClick={closePrintPreviewModal}
                  className="p-1.5 rounded-lg bg-emerald-950/50 hover:bg-emerald-950 text-white transition-colors"
                  aria-label={isUrdu ? 'بند کریں' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Body: Rendered Crisp Print Pages */}
            <div className="flex-1 overflow-y-auto bg-slate-200 dark:bg-slate-950 p-4 sm:p-6">
              {printPreviewModal.loading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-700 dark:text-slate-200">
                  <Loader2 className="w-8 h-8 animate-spin text-emerald-700 dark:text-emerald-400" />
                  <p className="text-sm font-semibold">
                    {isUrdu ? 'پرنٹ کے لیے صفحات تیار کیے جا رہے ہیں...' : 'Preparing print-ready CV pages...'}
                  </p>
                </div>
              ) : printPreviewModal.error ? (
                <div className="max-w-lg mx-auto my-10 p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <span>{printPreviewModal.error}</span>
                </div>
              ) : (
                <div className="space-y-6 flex flex-col items-center">
                  {printPreviewModal.pageDataUrls.map((src, idx) => (
                    <div
                      key={`print-preview-page-${idx}`}
                      className="w-full max-w-[794px] bg-white rounded-lg shadow-xl border border-slate-300 overflow-hidden"
                    >
                      <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-600 tabular-nums">
                        <span>
                          {isUrdu
                            ? `پرنٹ صفحہ ${idx + 1} از ${printPreviewModal.pageDataUrls.length}`
                            : `Print Page ${idx + 1} of ${printPreviewModal.pageDataUrls.length}`}
                        </span>
                        <span>{paperCfg.label}</span>
                      </div>
                      <img
                        src={src}
                        alt={`CV Page ${idx + 1}`}
                        className="w-full h-auto block bg-white"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
