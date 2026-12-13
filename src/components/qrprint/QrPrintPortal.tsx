import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import { PortalSettings, User } from '../../types';
import { isAdminAccount } from '../../services/storage';
import { auth } from '../../firebase';
import { FirebaseSync } from '../../services/firebaseSync';
import { authorizedFetch } from '../../services/apiAuth';
import qrHeroImg from '../../assets/images/qr_print_hero_desk_1795532948035.jpg';
import {
  DEFAULT_QR_BRANDING,
  QrBrandingConfig,
  QrStylePreset,
  getDisclaimerFontClass,
  renderCustomQrDataUrl,
  sanitizeQrBrandingConfig,
  sanitizeQrStylePresetsList,
} from '../../utils/qrCustomizer';
import { QrCustomizationPanel } from './QrCustomizationPanel';
import { QrStandeeLivePreviewModal } from './QrStandeeLivePreviewModal';
import { QrStylePresetsPanel } from './QrStylePresetsPanel';
import { DocumentScannerModal } from './DocumentScannerModal';
import {
  autoCleanDocumentFile,
  autoCleanImageUrl,
  ScanFilterMode,
} from '../../utils/documentImageProcessor';
import { triggerGlobalPrintStudio } from '../../utils/universalPrint';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Banknote,
  Bell,
  BellOff,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  Crop,
  Database,
  Download,
  Eraser,
  ExternalLink,
  Eye,
  FileText,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Monitor,
  Palette,
  Phone,
  Power,
  Printer,
  QrCode,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Scale,
  ScanLine,
  Search,
  Send,
  Server,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Trash2,
  Type as TypeIcon,
  Upload,
  Users,
  Wand2,
  X,
} from 'lucide-react';

type QrPortalTab = 'home' | 'live-demo' | 'setup-api' | 'partner-contact' | 'legal';
type SimulatorLayout = 'split' | 'shop' | 'customer';
type RetentionMinutes = 15 | 30 | 60;
type PrintPaperSize = 'A4' | 'A3' | 'Legal' | 'Letter';
type PrintPaymentMethod = 'cash' | 'jazzcash' | 'easypaisa' | 'bank_transfer';
type PrintPaymentStatus = 'unpaid' | 'pending_verification' | 'confirmed' | 'failed';
type PrintJobStatus =
  | 'uploaded'
  | 'awaiting_payment'
  | 'payment_confirmed'
  | 'queued'
  | 'printing'
  | 'completed'
  | 'printed'
  | 'failed';

interface ShopRateCard {
  a4Bw: number;
  a4Color: number;
  a3Bw: number;
  a3Color: number;
  legalBw: number;
  legalColor: number;
  letterBw: number;
  letterColor: number;
  doubleSidedDiscountPct: number;
}

interface ShopPaymentConfig {
  cashEnabled: boolean;
  jazzcashEnabled: boolean;
  easypaisaEnabled: boolean;
  bankTransferEnabled: boolean;
  jazzcashNumber: string;
  easypaisaNumber: string;
  bankAccountTitle: string;
  bankAccountNumber: string;
  bankName: string;
}

interface ShopPrintConfig {
  shopCode: string;
  shopName: string;
  isActive?: boolean;
  qrVersion?: string;
  ownerEmail?: string;
  ownerVendorCode?: string;
  printerName?: string;
  supportsDuplex?: boolean;
  supportsColor?: boolean;
  supportsA3?: boolean;
  bwRatePkr: number;
  colorRatePkr: number;
  duplexDiscountPct: number;
  rateCard?: ShopRateCard;
  paymentConfig?: ShopPaymentConfig;
  defaultRetentionMinutes: RetentionMinutes;
  requirePickupPin: boolean;
  agentApiKey: string;
  lastAgentHeartbeatMs?: number;
  qrBranding?: QrBrandingConfig;
  qrStylePresets?: QrStylePreset[];
  updatedAtMs: number;
}

interface PrintJobItem {
  id: string;
  shopCode: string;
  token: string;
  pickupPin: string;
  customerAccessToken?: string;
  customerName: string;
  customerPhone?: string;
  kind: 'file' | 'text';
  fileName: string;
  fileType: string;
  fileSizeKb: number;
  textContent?: string;
  hasFile: boolean;
  fileUrl?: string;
  localPreviewUrl?: string;
  copies: number;
  pageCountEstimate: number;
  pageRange: string;
  colorMode: 'bw' | 'color';
  duplex: 'single' | 'double';
  paperSize: PrintPaperSize;
  estimatedCostPkr: number;
  paymentMethod?: PrintPaymentMethod;
  paymentStatus?: PrintPaymentStatus;
  paymentReference?: string;
  notes: string;
  status: PrintJobStatus;
  failureReason?: string;
  printerName?: string;
  createdAtMs: number;
  expiresAtMs: number;
  printedAtMs?: number;
  source?: 'qr-upload' | 'demo-sample';
}

interface PendingUploadFile {
  id: string;
  name: string;
  type: string;
  sizeKb: number;
  base64?: string;
  localPreviewUrl?: string;
  rawFile?: File;
  originalRawFile?: File;
  originalName?: string;
  autoCleaned?: boolean;
  autoCleanMeta?: {
    edgePct: number;
    deskewDeg: number;
  };
}

interface QrPrintPortalProps {
  onClose: () => void;
  lang: 'ur' | 'en';
  settings: PortalSettings;
  currentUser?: User | null;
  initialShopCode?: string;
  embedded?: boolean;
}

const DEFAULT_RATE_CARD: ShopRateCard = {
  a4Bw: 10,
  a4Color: 30,
  a3Bw: 20,
  a3Color: 60,
  legalBw: 15,
  legalColor: 40,
  letterBw: 10,
  letterColor: 30,
  doubleSidedDiscountPct: 10,
};

const DEFAULT_PAYMENT_CONFIG: ShopPaymentConfig = {
  cashEnabled: true,
  jazzcashEnabled: true,
  easypaisaEnabled: true,
  bankTransferEnabled: true,
  jazzcashNumber: '',
  easypaisaNumber: '',
  bankAccountTitle: '',
  bankAccountNumber: '',
  bankName: '',
};

function countSelectedPages(totalEstimate: number, pageRange: string): number {
  const clean = (pageRange || 'All').trim();
  if (!clean || clean.toLowerCase() === 'all') return Math.max(1, totalEstimate);
  const set = new Set<number>();
  for (const part of clean.split(',')) {
    const t = part.trim();
    const m = /^(\d+)\s*-\s*(\d+)$/.exec(t);
    if (m) {
      const a = Math.max(1, Math.min(500, Number(m[1])));
      const b = Math.max(1, Math.min(500, Number(m[2])));
      for (let p = Math.min(a, b); p <= Math.max(a, b) && set.size < 500; p++) set.add(p);
    } else if (/^\d+$/.test(t)) {
      set.add(Math.max(1, Math.min(500, Number(t))));
    }
  }
  return set.size > 0 ? set.size : Math.max(1, totalEstimate);
}

function getRateForSelection(cfg: ShopPrintConfig, paperSize: PrintPaperSize, colorMode: 'bw' | 'color'): number {
  const rc = cfg.rateCard || DEFAULT_RATE_CARD;
  if (paperSize === 'A3') return colorMode === 'color' ? rc.a3Color : rc.a3Bw;
  if (paperSize === 'Legal') return colorMode === 'color' ? rc.legalColor : rc.legalBw;
  if (paperSize === 'Letter') return colorMode === 'color' ? rc.letterColor : rc.letterBw;
  return colorMode === 'color' ? (rc.a4Color || cfg.colorRatePkr) : (rc.a4Bw || cfg.bwRatePkr);
}

function getJobStatusLabel(status: PrintJobStatus, isUrdu: boolean): { text: string; tone: string } {
  switch (status) {
    case 'uploaded':
      return {
        text: isUrdu ? 'اپلوڈ ہو گئی' : 'Uploaded',
        tone: 'text-slate-700 dark:text-slate-300',
      };
    case 'awaiting_payment':
      return {
        text: isUrdu ? 'ادائیگی کی منتظر' : 'Awaiting Payment',
        tone: 'text-amber-700 dark:text-amber-400',
      };
    case 'payment_confirmed':
      return {
        text: isUrdu ? 'ادائیگی تصدیق شدہ' : 'Payment Confirmed',
        tone: 'text-emerald-700 dark:text-emerald-400',
      };
    case 'queued':
      return {
        text: isUrdu ? 'پرنٹ قطار میں' : 'Queued',
        tone: 'text-sky-700 dark:text-sky-400',
      };
    case 'printing':
      return {
        text: isUrdu ? 'پرنٹ ہو رہی ہے' : 'Printing',
        tone: 'text-indigo-700 dark:text-indigo-400',
      };
    case 'completed':
    case 'printed':
      return {
        text: isUrdu ? 'پرنٹ مکمل' : 'Completed',
        tone: 'text-emerald-700 dark:text-emerald-400',
      };
    case 'failed':
      return {
        text: isUrdu ? 'ناکام' : 'Failed',
        tone: 'text-rose-700 dark:text-rose-400',
      };
    default:
      return {
        text: String(status),
        tone: 'text-slate-600 dark:text-slate-300',
      };
  }
}

function sanitizeShopCodeInput(raw: string): string {
  return (
    raw
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '')
      .slice(0, 24) || 'MAE-COUNTER-01'
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function playNewJobChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now);
    gain1.gain.setValueAtTime(0.08, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.17);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1174.66, now + 0.12);
    gain2.gain.setValueAtTime(0.09, now + 0.12);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 0.35);

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Audio playback skipped when blocked by browser autoplay policy
  }
}

export const QrPrintPortal: React.FC<QrPrintPortalProps> = ({
  onClose,
  lang,
  settings,
  currentUser = null,
  initialShopCode,
  embedded = false,
}) => {
  const isUrdu = lang === 'ur';
  const isAdmin = isAdminAccount(currentUser);
  const isVendor = Boolean(currentUser && currentUser.role === 'vendor' && currentUser.status === 'active');
  const isCounterOperator = isAdmin || isVendor;
  const resolvedDefaultShop = sanitizeShopCodeInput(
    initialShopCode || (isVendor && currentUser?.vendor_code ? currentUser.vendor_code : 'MAE-COUNTER-01')
  );

  const brandName = isUrdu
    ? `${settings.portal_name_ur || 'وثیقہ نویس'} کیو آر پرنٹ`
    : `${settings.portal_name || 'DEED WRITER'} QR Print`;
  const contactPhone = (settings.contact_phone || '').trim();
  const contactEmail = settings.contact_email || 'info@deedwriter.pk';
  const contactAddress = isUrdu
    ? settings.address_ur || 'لاہور، پاکستان'
    : settings.address || 'Lahore, Pakistan';

  const defaultOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://deedwriter.pk';

  const [activeTab, setActiveTab] = useState<QrPortalTab>('live-demo');
  const [simulatorLayout, setSimulatorLayout] = useState<SimulatorLayout>(
    isCounterOperator ? 'split' : 'customer'
  );
  const [lockedCustomerMode, setLockedCustomerMode] = useState(!isCounterOperator);
  const [qrVersionParam, setQrVersionParam] = useState<string>('');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [walkthroughView, setWalkthroughView] = useState<'customer' | 'shop'>('customer');
  const [heroImgError, setHeroImgError] = useState(false);

  // Smart Document Scanner Modal & Auto-Clean Pipeline state
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerInitialFile, setScannerInitialFile] = useState<File | null>(null);
  const [scannerInitialImageUrl, setScannerInitialImageUrl] = useState<string | null>(null);
  const [scannerTargetMode, setScannerTargetMode] = useState<'upload' | 'operator_preview'>('upload');
  const [editingPendingFileId, setEditingPendingFileId] = useState<string | null>(null);
  const [autoCleanOnUpload, setAutoCleanOnUpload] = useState(true);
  const [autoCleaningFileId, setAutoCleaningFileId] = useState<string | null>(null);
  const [batchAutoCleaning, setBatchAutoCleaning] = useState(false);

  // Demo / Inquiry Modal state
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryTopic, setInquiryTopic] = useState('Shop Demo');
  const [inqName, setInqName] = useState('');
  const [inqShop, setInqShop] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqCity, setInqCity] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSubmitted, setInqSubmitted] = useState(false);

  // Shop Code, Config & Cross-Device Base URL
  const [shopCode, setShopCode] = useState(resolvedDefaultShop);
  const [customBaseUrl, setCustomBaseUrl] = useState(defaultOrigin);
  const [editingBaseUrl, setEditingBaseUrl] = useState(false);
  const [shopConfig, setShopConfig] = useState<ShopPrintConfig>({
    shopCode: resolvedDefaultShop,
    shopName: `Counter ${resolvedDefaultShop}`,
    isActive: true,
    qrVersion: 'v1',
    printerName: 'Default Office Printer',
    supportsDuplex: true,
    supportsColor: true,
    supportsA3: true,
    bwRatePkr: 10,
    colorRatePkr: 30,
    duplexDiscountPct: 10,
    rateCard: DEFAULT_RATE_CARD,
    paymentConfig: DEFAULT_PAYMENT_CONFIG,
    defaultRetentionMinutes: 30,
    requirePickupPin: true,
    agentApiKey: '',
    updatedAtMs: Date.now(),
  });
  const [shopSettingsOpen, setShopSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsNotice, setSettingsNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [retentionMinutes, setRetentionMinutes] = useState<RetentionMinutes>(30);
  const [qrBranding, setQrBranding] = useState<QrBrandingConfig>(DEFAULT_QR_BRANDING);
  const [qrStylePresets, setQrStylePresets] = useState<QrStylePreset[]>([]);
  const [qrCustomizeOpen, setQrCustomizeOpen] = useState(false);
  const [qrPresetsOpen, setQrPresetsOpen] = useState(false);
  const [standeeStudioTab, setStandeeStudioTab] = useState<'customize' | 'presets'>('customize');
  const [savingBranding, setSavingBranding] = useState(false);
  const [brandingSavedNotice, setBrandingSavedNotice] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [standeeQrDataUrl, setStandeeQrDataUrl] = useState<string>('');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Customer Upload Form State (Files OR Quick Text Note)
  const [uploadMode, setUploadMode] = useState<'files' | 'text'>('files');
  const [pendingFiles, setPendingFiles] = useState<PendingUploadFile[]>([]);
  const [quickTextTitle, setQuickTextTitle] = useState('');
  const [quickTextBody, setQuickTextBody] = useState('');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custNotes, setCustNotes] = useState('');
  const [copies, setCopies] = useState(1);
  const [pageCountEstimate, setPageCountEstimate] = useState(1);
  const [pageRange, setPageRange] = useState('All');
  const [colorMode, setColorMode] = useState<'bw' | 'color'>('bw');
  const [duplex, setDuplex] = useState<'single' | 'double'>('single');
  const [paperSize, setPaperSize] = useState<PrintPaperSize>('A4');
  const [paymentMethod, setPaymentMethod] = useState<PrintPaymentMethod>('cash');
  const [paymentReference, setPaymentReference] = useState('');
  const [submittingJob, setSubmittingJob] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mySubmittedJobs, setMySubmittedJobs] = useState<PrintJobItem[]>([]);
  const [pendingPreviewFile, setPendingPreviewFile] = useState<PendingUploadFile | null>(null);

  // Shop Dashboard Queue, Search, Audio Chime, & Modals
  const [printQueue, setPrintQueue] = useState<PrintJobItem[]>([]);
  const [queueLoading, setQueueLoading] = useState(false);
  const [queueSyncOnline, setQueueSyncOnline] = useState(true);
  const [totalAutoPurgedCount, setTotalAutoPurgedCount] = useState(0);
  const [queueFilter, setQueueFilter] = useState<'all' | 'queued' | 'printed'>('all');
  const [queueSearch, setQueueSearch] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedApi, setCopiedApi] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [previewJob, setPreviewJob] = useState<PrintJobItem | null>(null);
  const [authorizedPreviewUrl, setAuthorizedPreviewUrl] = useState<string>('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewRotation, setPreviewRotation] = useState<0 | 90 | 180 | 270>(0);
  const [operatorCleanedUrl, setOperatorCleanedUrl] = useState<string>('');
  const [operatorCleaning, setOperatorCleaning] = useState(false);
  const [operatorFilter, setOperatorFilter] = useState<ScanFilterMode>('magic_clean');
  const [operatorShowOriginal, setOperatorShowOriginal] = useState(false);
  const [operatorCleanMeta, setOperatorCleanMeta] = useState<{
    edgePct: number;
    deskewDeg: number;
  } | null>(null);
  const [standeeModalOpen, setStandeeModalOpen] = useState(false);
  const [livePreviewOpen, setLivePreviewOpen] = useState(false);

  const pdfIframeRef = useRef<HTMLIFrameElement | null>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  const knownJobIdsRef = useRef<Set<string>>(new Set());
  const initialFetchDoneRef = useRef(false);

  // Contact / Partner form inside Partner & Contact tab
  const [partnerSent, setPartnerSent] = useState(false);
  const [partnerForm, setPartnerForm] = useState({
    name: '',
    phone: '',
    city: '',
    shopsCount: '1-5 Shops',
    notes: '',
  });

  const copyTextSafely = useCallback(async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fall through to textarea copy fallback
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    setOperatorCleanedUrl('');
    setOperatorCleaning(false);
    setOperatorShowOriginal(false);
    setOperatorCleanMeta(null);
    setPreviewRotation(0);

    if (!previewJob?.fileUrl) {
      setAuthorizedPreviewUrl('');
      setPreviewLoading(false);
      return;
    }
    let cancelled = false;
    let createdUrl = '';
    setPreviewLoading(true);
    authorizedFetch(previewJob.fileUrl)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (cancelled) return;
        if (blob) {
          createdUrl = URL.createObjectURL(blob);
          setAuthorizedPreviewUrl(createdUrl);
        } else {
          setAuthorizedPreviewUrl('');
        }
      })
      .catch(() => {
        if (!cancelled) setAuthorizedPreviewUrl('');
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [previewJob?.id, previewJob?.fileUrl]);

  // Clean up object URLs on unmount
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
      urls.clear();
    };
  }, []);

  // Handle ?shop=...&v=... QR scan deep-link on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const paramShop = params.get('shop');
    const paramVer = params.get('v');
    if (paramShop) {
      const cleaned = sanitizeShopCodeInput(paramShop);
      setShopCode(cleaned);
      if (paramVer) setQrVersionParam(paramVer);
      setActiveTab('live-demo');
      setSimulatorLayout('customer');
      setLockedCustomerMode(true);
    } else if (initialShopCode) {
      setShopCode(sanitizeShopCodeInput(initialShopCode));
    }
  }, [initialShopCode]);

  // Live countdown ticker
  useEffect(() => {
    const timer = setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      setPrintQueue((prev) => prev.filter((item) => item.expiresAtMs > current));
      setMySubmittedJobs((prev) => prev.filter((item) => item.expiresAtMs > current));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Reset queue baseline whenever shopCode changes
  useEffect(() => {
    knownJobIdsRef.current.clear();
    initialFetchDoneRef.current = false;
  }, [shopCode]);

  // Fetch Shop Config from backend + merge persisted QR branding & style presets
  const fetchShopSettings = useCallback(async (targetCode: string) => {
    let localBranding: QrBrandingConfig | null = null;
    let localPresets: QrStylePreset[] | null = null;
    try {
      const savedRaw = localStorage.getItem(`dw_qr_branding_${targetCode}`);
      if (savedRaw) {
        localBranding = sanitizeQrBrandingConfig(JSON.parse(savedRaw));
      }
      const savedPresetsRaw = localStorage.getItem(`dw_qr_style_presets_${targetCode}`);
      if (savedPresetsRaw) {
        localPresets = sanitizeQrStylePresetsList(JSON.parse(savedPresetsRaw));
      }
    } catch {
      localBranding = null;
      localPresets = null;
    }

    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(targetCode)}/settings`);
      if (!res.ok) {
        if (localBranding) setQrBranding(localBranding);
        if (localPresets) setQrStylePresets(localPresets);
        return;
      }
      const data = (await res.json()) as { settings?: ShopPrintConfig };
      let resolvedSettings = data.settings;

      const serverBranding = resolvedSettings?.qrBranding
        ? sanitizeQrBrandingConfig(resolvedSettings.qrBranding)
        : null;
      const hasServerBrandingCustomization = Boolean(
        serverBranding &&
          (serverBranding.logoDataUrl ||
            serverBranding.disclaimerText.trim() ||
            serverBranding.logoPlacement !== DEFAULT_QR_BRANDING.logoPlacement ||
            serverBranding.disclaimerPlacement !== DEFAULT_QR_BRANDING.disclaimerPlacement ||
            serverBranding.disclaimerFontStyle !== DEFAULT_QR_BRANDING.disclaimerFontStyle ||
            serverBranding.borderColor !== DEFAULT_QR_BRANDING.borderColor ||
            serverBranding.qrColor !== DEFAULT_QR_BRANDING.qrColor)
      );
      const serverPresetsInitial = sanitizeQrStylePresetsList(resolvedSettings?.qrStylePresets);

      // Rehydrate from Firestore if server lost ephemeral state or has older timestamp
      try {
        const cloudShop = await FirebaseSync.fetchQrPrintShop(targetCode);
        if (cloudShop) {
          const serverTime = Number(resolvedSettings?.updatedAtMs || 0);
          const cloudTime = Number(cloudShop.updatedAtMs || 0);
          const serverUncustomized =
            !hasServerBrandingCustomization &&
            serverPresetsInitial.length === 0 &&
            (!resolvedSettings?.shopName || resolvedSettings.shopName === 'Mujahid Print Center & Chambers');

          if (serverUncustomized || cloudTime > serverTime) {
            const hydrateRes = await authorizedFetch(
              `/api/qr-print/shops/${encodeURIComponent(targetCode)}/hydrate`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cloudShop),
              }
            );
            if (hydrateRes.ok) {
              const hydrated = (await hydrateRes.json()) as { settings?: ShopPrintConfig };
              if (hydrated.settings) {
                resolvedSettings = hydrated.settings;
              }
            } else {
              resolvedSettings = {
                ...(resolvedSettings || ({} as ShopPrintConfig)),
                shopCode: targetCode,
                shopName: cloudShop.shopName || resolvedSettings?.shopName || 'DEED WRITER Print Partner',
                bwRatePkr: Number(cloudShop.bwRatePkr ?? resolvedSettings?.bwRatePkr ?? 15),
                colorRatePkr: Number(cloudShop.colorRatePkr ?? resolvedSettings?.colorRatePkr ?? 50),
                duplexDiscountPct: Number(cloudShop.duplexDiscountPct ?? resolvedSettings?.duplexDiscountPct ?? 15),
                defaultRetentionMinutes: Number(
                  cloudShop.defaultRetentionMinutes ?? resolvedSettings?.defaultRetentionMinutes ?? 30
                ),
                requirePickupPin: Boolean(cloudShop.requirePickupPin ?? resolvedSettings?.requirePickupPin),
                qrBranding: cloudShop.qrBranding as QrBrandingConfig | undefined,
                qrStylePresets: cloudShop.qrStylePresets as QrStylePreset[] | undefined,
              } as ShopPrintConfig;
            }
          }
        }
      } catch {
        // continue gracefully if offline
      }

      if (resolvedSettings) {
        setShopConfig(resolvedSettings);
        setRetentionMinutes(resolvedSettings.defaultRetentionMinutes);
        const finalBranding = resolvedSettings.qrBranding
          ? sanitizeQrBrandingConfig(resolvedSettings.qrBranding)
          : null;
        const hasFinalCustomization = Boolean(
          finalBranding &&
            (finalBranding.logoDataUrl ||
              finalBranding.disclaimerText.trim() ||
              finalBranding.logoPlacement !== DEFAULT_QR_BRANDING.logoPlacement ||
              finalBranding.disclaimerPlacement !== DEFAULT_QR_BRANDING.disclaimerPlacement ||
              finalBranding.disclaimerFontStyle !== DEFAULT_QR_BRANDING.disclaimerFontStyle ||
              finalBranding.borderColor !== DEFAULT_QR_BRANDING.borderColor ||
              finalBranding.qrColor !== DEFAULT_QR_BRANDING.qrColor)
        );
        if (hasFinalCustomization && finalBranding) {
          setQrBranding(finalBranding);
        } else if (localBranding) {
          setQrBranding(localBranding);
        } else if (finalBranding) {
          setQrBranding(finalBranding);
        }

        const serverPresets = sanitizeQrStylePresetsList(resolvedSettings.qrStylePresets);
        if (serverPresets.length > 0) {
          setQrStylePresets(serverPresets);
        } else if (localPresets) {
          setQrStylePresets(localPresets);
        } else {
          setQrStylePresets([]);
        }
      }
    } catch {
      if (localBranding) setQrBranding(localBranding);
      if (localPresets) setQrStylePresets(localPresets);
    }
  }, []);

  // Fetch active queue from Express backend (cross-device live sync)
  const fetchShopQueue = useCallback(
    async (targetCode: string, quiet = true) => {
      if (!quiet) setQueueLoading(true);
      try {
        const res = await authorizedFetch(`/api/qr-print/jobs?shopCode=${encodeURIComponent(targetCode)}`);
        if (!res.ok) throw new Error('Failed to load queue');
        const data = (await res.json()) as {
          jobs?: PrintJobItem[];
          stats?: { totalAutoPurgedCount?: number };
        };
        const incoming = Array.isArray(data.jobs) ? data.jobs : [];

        // Trigger chime if a brand new non-sample job arrived from any phone/tab
        if (initialFetchDoneRef.current && soundEnabled) {
          const hasNewCustomerJob = incoming.some(
            (job) => !knownJobIdsRef.current.has(job.id) && job.source !== 'demo-sample'
          );
          if (hasNewCustomerJob) {
            playNewJobChime();
          }
        }
        incoming.forEach((j) => knownJobIdsRef.current.add(j.id));
        initialFetchDoneRef.current = true;

        setPrintQueue(incoming);
        setTotalAutoPurgedCount(Number(data.stats?.totalAutoPurgedCount || 0));
        setQueueSyncOnline(true);
      } catch {
        setQueueSyncOnline(false);
      } finally {
        if (!quiet) setQueueLoading(false);
      }
    },
    [soundEnabled]
  );

  const mySubmittedJobsRef = useRef<PrintJobItem[]>([]);
  useEffect(() => {
    mySubmittedJobsRef.current = mySubmittedJobs;
  }, [mySubmittedJobs]);

  // Sync settings & poll queue every 2.5 seconds across devices
  useEffect(() => {
    const code = sanitizeShopCodeInput(shopCode);
    fetchShopSettings(code);
    if (!lockedCustomerMode && isCounterOperator) {
      fetchShopQueue(code, false);
    }

    const pollTimer = setInterval(() => {
      if (!lockedCustomerMode && isCounterOperator && (activeTab === 'live-demo' || activeTab === 'home')) {
        fetchShopQueue(code, true);
      }
      const tracked = mySubmittedJobsRef.current;
      if (tracked.length > 0) {
        tracked.forEach(async (mine) => {
          try {
            const tokQuery = mine.customerAccessToken
              ? `?token=${encodeURIComponent(mine.customerAccessToken)}`
              : '';
            const res = await authorizedFetch(
              `/api/qr-print/jobs/${encodeURIComponent(mine.id)}/status${tokQuery}`
            );
            if (res.status === 404) {
              setMySubmittedJobs((prev) => prev.filter((x) => x.id !== mine.id));
              return;
            }
            if (!res.ok) return;
            const statusData = (await res.json()) as {
              status: PrintJobStatus;
              paymentStatus?: PrintPaymentStatus;
              expiresAtMs?: number;
              printedAtMs?: number;
              failureReason?: string;
            };
            if (
              statusData.status !== mine.status ||
              statusData.paymentStatus !== mine.paymentStatus ||
              statusData.expiresAtMs !== mine.expiresAtMs ||
              statusData.printedAtMs !== mine.printedAtMs
            ) {
              setMySubmittedJobs((prev) =>
                prev.map((x) =>
                  x.id === mine.id
                    ? {
                        ...x,
                        status: statusData.status,
                        paymentStatus: statusData.paymentStatus ?? x.paymentStatus,
                        expiresAtMs: statusData.expiresAtMs ?? x.expiresAtMs,
                        printedAtMs: statusData.printedAtMs,
                        failureReason: statusData.failureReason,
                      }
                    : x
                )
              );
            }
          } catch {
            // ignore transient network check
          }
        });
      }
    }, 2500);

    return () => clearInterval(pollTimer);
  }, [shopCode, activeTab, lockedCustomerMode, isCounterOperator, fetchShopSettings, fetchShopQueue]);

  // Scannable Counter QR URL (includes current qrVersion so regenerated QRs invalidate old prints)
  const counterUploadUrl = useMemo(() => {
    const cleanBase = (customBaseUrl || defaultOrigin).trim().replace(/\/+$/, '');
    const verPart = shopConfig.qrVersion ? `&v=${encodeURIComponent(shopConfig.qrVersion)}` : '';
    return `${cleanBase}/qr-print?shop=${encodeURIComponent(sanitizeShopCodeInput(shopCode))}${verPart}`;
  }, [customBaseUrl, defaultOrigin, shopCode, shopConfig.qrVersion]);

  const handleQrBrandingChange = useCallback(
    (next: QrBrandingConfig) => {
      const clean = sanitizeQrBrandingConfig(next);
      setQrBranding(clean);
      setBrandingSavedNotice(false);
      try {
        localStorage.setItem(
          `dw_qr_branding_${sanitizeShopCodeInput(shopCode)}`,
          JSON.stringify(clean)
        );
      } catch {
        // Ignore storage quota errors
      }
    },
    [shopCode]
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      renderCustomQrDataUrl(counterUploadUrl, qrBranding, {
        width: 480,
        includeFooterInImage: true,
      }),
      renderCustomQrDataUrl(counterUploadUrl, qrBranding, {
        width: 480,
        includeFooterInImage: false,
      }),
    ])
      .then(([fullPngUrl, matrixOnlyUrl]) => {
        if (active) {
          setQrDataUrl(fullPngUrl);
          setStandeeQrDataUrl(matrixOnlyUrl);
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl('');
          setStandeeQrDataUrl('');
        }
      });
    return () => {
      active = false;
    };
  }, [counterUploadUrl, qrBranding]);

  // Estimated PKR Cost Calculator (matches exact server-side rate card for A4, A3, Legal, Letter)
  const estimatedCustomerCostPkr = useMemo(() => {
    const itemCount = uploadMode === 'files' ? Math.max(1, pendingFiles.length) : 1;
    const unitRate = getRateForSelection(shopConfig, paperSize, colorMode);
    const effectivePages = countSelectedPages(pageCountEstimate, pageRange);
    const baseTotal = itemCount * Math.max(1, copies) * effectivePages * unitRate;
    const discountPct = shopConfig.rateCard?.doubleSidedDiscountPct ?? shopConfig.duplexDiscountPct ?? 0;
    if (duplex === 'double' && discountPct > 0) {
      return Math.max(unitRate, Math.round(baseTotal * (1 - discountPct / 100)));
    }
    return Math.round(baseTotal);
  }, [uploadMode, pendingFiles.length, copies, pageCountEstimate, pageRange, paperSize, colorMode, duplex, shopConfig]);

  const openDemoModal = (topic: string) => {
    setInquiryTopic(topic);
    setInqSubmitted(false);
    setInquiryOpen(true);
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqName.trim() || !inqPhone.trim()) return;
    setInqSubmitted(true);
  };

  const processFilesIntoPending = useCallback(
    async (
      files: File[],
      pageCountOverride?: number,
      opts?: { skipAutoClean?: boolean; replaceFileId?: string }
    ) => {
      if (files.length === 0) return;
      const accepted: PendingUploadFile[] = [];
      let autoCleanedCount = 0;

      for (const originalFile of files.slice(0, 6)) {
        if (originalFile.size > 15 * 1024 * 1024) {
          setUploadNotice({
            type: 'error',
            text: isUrdu
              ? `${originalFile.name} 15 MB سے بڑی ہے، براہ کرم چھوٹی فائل منتخب کریں۔`
              : `${originalFile.name} exceeds the 15 MB per-file limit.`,
          });
          continue;
        }
        const lowerName = originalFile.name.toLowerCase();
        const inferredMime = lowerName.endsWith('.pdf')
          ? 'application/pdf'
          : lowerName.endsWith('.docx')
          ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          : lowerName.endsWith('.doc')
          ? 'application/msword'
          : lowerName.endsWith('.txt')
          ? 'text/plain'
          : lowerName.endsWith('.png')
          ? 'image/png'
          : lowerName.endsWith('.webp')
          ? 'image/webp'
          : lowerName.endsWith('.gif')
          ? 'image/gif'
          : 'image/jpeg';
        const initialMime =
          originalFile.type && originalFile.type !== 'application/octet-stream'
            ? originalFile.type
            : inferredMime;

        let effectiveFile = originalFile;
        let effectiveMime = initialMime;
        let wasAutoCleaned = false;
        let cleanMeta: { edgePct: number; deskewDeg: number } | undefined;

        if (autoCleanOnUpload && !opts?.skipAutoClean && initialMime.startsWith('image/')) {
          try {
            setBatchAutoCleaning(true);
            const cleanRes = await autoCleanDocumentFile(originalFile);
            effectiveFile = cleanRes.file;
            effectiveMime = cleanRes.file.type || 'image/jpeg';
            wasAutoCleaned = true;
            autoCleanedCount += 1;
            cleanMeta = {
              edgePct: Math.round(cleanRes.edgeResult.confidence * 100),
              deskewDeg: cleanRes.appliedAutoDeskewDeg,
            };
          } catch {
            // Fall back cleanly to original file if auto-clean cannot process it
          }
        }

        const sizeKb = Math.max(1, Math.round(effectiveFile.size / 1024));
        try {
          const dataUrl = await readFileAsDataUrl(effectiveFile);
          const localUrl = URL.createObjectURL(effectiveFile);
          objectUrlsRef.current.add(localUrl);
          accepted.push({
            id:
              opts?.replaceFileId && accepted.length === 0
                ? opts.replaceFileId
                : `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            name: effectiveFile.name,
            type: effectiveMime,
            sizeKb,
            base64: dataUrl,
            localPreviewUrl: localUrl,
            rawFile: effectiveFile,
            originalRawFile: wasAutoCleaned ? originalFile : undefined,
            originalName: wasAutoCleaned ? originalFile.name : undefined,
            autoCleaned: wasAutoCleaned || Boolean(opts?.skipAutoClean && effectiveMime.startsWith('image/')),
            autoCleanMeta: cleanMeta,
          });
        } catch {
          setUploadNotice({
            type: 'error',
            text: `Failed to read ${originalFile.name}.`,
          });
        }
      }

      setBatchAutoCleaning(false);

      if (accepted.length > 0) {
        setUploadMode('files');
        if (opts?.replaceFileId) {
          const replacement = accepted[0];
          setPendingFiles((prev) => {
            const exists = prev.some((item) => item.id === opts.replaceFileId);
            if (!exists) return [...prev, ...accepted].slice(0, 6);
            return prev
              .map((item) => {
                if (item.id !== opts.replaceFileId) return item;
                if (item.localPreviewUrl) {
                  URL.revokeObjectURL(item.localPreviewUrl);
                  objectUrlsRef.current.delete(item.localPreviewUrl);
                }
                return {
                  ...replacement,
                  originalRawFile: item.originalRawFile || item.rawFile,
                  originalName: item.originalName || item.name,
                };
              })
              .concat(accepted.slice(1))
              .slice(0, 6);
          });
        } else {
          setPendingFiles((prev) => [...prev, ...accepted].slice(0, 6));
        }

        if (pageCountOverride && pageCountOverride > 0) {
          setPageCountEstimate(pageCountOverride);
        }
        setUploadNotice({
          type: 'success',
          text:
            autoCleanedCount > 0
              ? isUrdu
                ? `${accepted.length} فائل شامل — ${autoCleanedCount} تصویر کے کونے، ٹیڑھا پن اور پس منظر کا شور خودکار صاف کر دیا گیا۔`
                : `${accepted.length} file(s) added — auto edge-detected, deskewed & denoised ${autoCleanedCount} photo(s).`
              : isUrdu
              ? `${accepted.length} صاف فائل پرنٹ لسٹ میں شامل ہو گئی۔`
              : `${accepted.length} file(s) added and ready to print.`,
        });
      }
    },
    [autoCleanOnUpload, isUrdu]
  );

  const handleCustomerFilesSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    await processFilesIntoPending(files);
    e.target.value = '';
  };

  const handleQuickAutoCleanPendingFile = useCallback(
    async (target: PendingUploadFile) => {
      const sourceFile = target.originalRawFile || target.rawFile;
      if (!sourceFile || autoCleaningFileId) return;
      setAutoCleaningFileId(target.id);
      try {
        const res = await autoCleanDocumentFile(sourceFile);
        const dataUrl = await readFileAsDataUrl(res.file);
        const newLocalUrl = URL.createObjectURL(res.file);
        objectUrlsRef.current.add(newLocalUrl);
        const edgePct = Math.round(res.edgeResult.confidence * 100);
        setPendingFiles((prev) =>
          prev.map((item) => {
            if (item.id !== target.id) return item;
            if (item.localPreviewUrl) {
              URL.revokeObjectURL(item.localPreviewUrl);
              objectUrlsRef.current.delete(item.localPreviewUrl);
            }
            return {
              ...item,
              name: res.file.name,
              type: res.file.type || 'image/jpeg',
              sizeKb: Math.max(1, Math.round(res.file.size / 1024)),
              base64: dataUrl,
              localPreviewUrl: newLocalUrl,
              rawFile: res.file,
              originalRawFile: item.originalRawFile || item.rawFile,
              originalName: item.originalName || item.name,
              autoCleaned: true,
              autoCleanMeta: {
                edgePct,
                deskewDeg: res.appliedAutoDeskewDeg,
              },
            };
          })
        );
        const deskewNote =
          res.appliedAutoDeskewDeg !== 0
            ? ` · Deskew ${res.appliedAutoDeskewDeg > 0 ? `+${res.appliedAutoDeskewDeg}°` : `${res.appliedAutoDeskewDeg}°`}`
            : '';
        setUploadNotice({
          type: 'success',
          text: isUrdu
            ? `خودکار صفائی مکمل: کونے (${edgePct}%)${deskewNote}، سائے اور شور ختم کر دیے گئے۔`
            : `Auto-cleaned: edges (${edgePct}%)${deskewNote}, perspective deskewed & background noise removed.`,
        });
      } catch {
        setUploadNotice({
          type: 'error',
          text: isUrdu
            ? 'خودکار صفائی میں مسئلہ آیا، براہ کرم دستی اسکینر کھولیں۔'
            : 'Auto-clean failed for this image. Open the Smart Scanner for manual corner adjustment.',
        });
      } finally {
        setAutoCleaningFileId(null);
      }
    },
    [autoCleaningFileId, isUrdu]
  );

  const handleRevertPendingFile = useCallback(
    async (target: PendingUploadFile) => {
      if (!target.originalRawFile) return;
      const orig = target.originalRawFile;
      try {
        const dataUrl = await readFileAsDataUrl(orig);
        const origLocalUrl = URL.createObjectURL(orig);
        objectUrlsRef.current.add(origLocalUrl);
        setPendingFiles((prev) =>
          prev.map((item) => {
            if (item.id !== target.id) return item;
            if (item.localPreviewUrl) {
              URL.revokeObjectURL(item.localPreviewUrl);
              objectUrlsRef.current.delete(item.localPreviewUrl);
            }
            return {
              ...item,
              name: item.originalName || orig.name,
              type: orig.type || 'image/jpeg',
              sizeKb: Math.max(1, Math.round(orig.size / 1024)),
              base64: dataUrl,
              localPreviewUrl: origLocalUrl,
              rawFile: orig,
              originalRawFile: undefined,
              originalName: undefined,
              autoCleaned: false,
              autoCleanMeta: undefined,
            };
          })
        );
        setUploadNotice({
          type: 'success',
          text: isUrdu ? 'اصل تصویر بحال کر دی گئی۔' : 'Reverted to original unedited photo.',
        });
      } catch {
        // ignore
      }
    },
    [isUrdu]
  );

  const handleBatchAutoCleanAllPending = useCallback(async () => {
    const targets = pendingFiles.filter(
      (f) => f.type.startsWith('image/') && f.rawFile && !f.autoCleaned
    );
    if (targets.length === 0 || batchAutoCleaning) return;
    setBatchAutoCleaning(true);
    let cleaned = 0;
    try {
      for (const item of targets) {
        const src = item.originalRawFile || item.rawFile;
        if (!src) continue;
        try {
          const res = await autoCleanDocumentFile(src);
          const dataUrl = await readFileAsDataUrl(res.file);
          const newLocalUrl = URL.createObjectURL(res.file);
          objectUrlsRef.current.add(newLocalUrl);
          const edgePct = Math.round(res.edgeResult.confidence * 100);
          setPendingFiles((prev) =>
            prev.map((row) => {
              if (row.id !== item.id) return row;
              if (row.localPreviewUrl) {
                URL.revokeObjectURL(row.localPreviewUrl);
                objectUrlsRef.current.delete(row.localPreviewUrl);
              }
              return {
                ...row,
                name: res.file.name,
                type: res.file.type || 'image/jpeg',
                sizeKb: Math.max(1, Math.round(res.file.size / 1024)),
                base64: dataUrl,
                localPreviewUrl: newLocalUrl,
                rawFile: res.file,
                originalRawFile: row.originalRawFile || row.rawFile,
                originalName: row.originalName || row.name,
                autoCleaned: true,
                autoCleanMeta: {
                  edgePct,
                  deskewDeg: res.appliedAutoDeskewDeg,
                },
              };
            })
          );
          cleaned += 1;
        } catch {
          // continue cleaning remaining files
        }
      }
      if (cleaned > 0) {
        setUploadNotice({
          type: 'success',
          text: isUrdu
            ? `${cleaned} تصاویر کے کونے، ٹیڑھا پن اور پس منظر کا شور خودکار صاف کر دیا گیا۔`
            : `Auto-cleaned ${cleaned} photo(s) with edge detection, perspective deskew & noise removal.`,
        });
      }
    } finally {
      setBatchAutoCleaning(false);
    }
  }, [batchAutoCleaning, isUrdu, pendingFiles]);

  const handleOperatorAutoCleanPreview = useCallback(
    async (overrideFilter?: ScanFilterMode) => {
      const rawSrc = authorizedPreviewUrl || previewJob?.localPreviewUrl || '';
      if (!rawSrc || operatorCleaning) return;
      const chosenFilter = overrideFilter || operatorFilter;
      setOperatorFilter(chosenFilter);
      setOperatorCleaning(true);
      try {
        const res = await autoCleanImageUrl(rawSrc, {
          filter: chosenFilter,
          autoDeskew: true,
          despeckle: true,
          shadowRemoval: 82,
          denoiseStrength: 58,
        });
        setOperatorCleanedUrl(res.cleanedDataUrl);
        setOperatorShowOriginal(false);
        setOperatorCleanMeta({
          edgePct: Math.round(res.edgeResult.confidence * 100),
          deskewDeg: res.appliedAutoDeskewDeg,
        });
      } catch {
        // leave original preview untouched on failure
      } finally {
        setOperatorCleaning(false);
      }
    },
    [authorizedPreviewUrl, operatorCleaning, operatorFilter, previewJob?.localPreviewUrl]
  );

  const handleDownloadQrPdf = () => {
    if (!qrDataUrl) return;
    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    pdf.setFillColor(4, 47, 37);
    pdf.rect(0, 0, pageW, 38, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(22);
    pdf.text('SCAN TO PRINT — SELF-SERVICE COUNTER', pageW / 2, 18, { align: 'center' });
    pdf.setFontSize(12);
    pdf.setTextColor(251, 191, 36);
    pdf.text(`${shopConfig.shopName}  |  Counter Code: ${shopCode}`, pageW / 2, 29, { align: 'center' });

    const qrSize = 112;
    pdf.setDrawColor(6, 78, 59);
    pdf.setLineWidth(1.2);
    pdf.roundedRect((pageW - qrSize - 14) / 2, 50, qrSize + 14, qrSize + 14, 6, 6);
    pdf.addImage(qrDataUrl, 'PNG', (pageW - qrSize) / 2, 57, qrSize, qrSize);

    const rc = shopConfig.rateCard || DEFAULT_RATE_CARD;
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(13);
    pdf.text('1. Scan QR with Mobile Camera   2. Upload PDF / Word / Photo   3. Collect Print', pageW / 2, 182, {
      align: 'center',
    });

    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    pdf.text(
      `Rates (PKR/Page): A4 B&W Rs ${rc.a4Bw} | A4 Color Rs ${rc.a4Color} | Legal B&W Rs ${rc.legalBw} | A3 B&W Rs ${rc.a3Bw}`,
      pageW / 2,
      195,
      { align: 'center' }
    );
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text(counterUploadUrl, pageW / 2, 206, { align: 'center' });
    pdf.text('Files auto-delete automatically after printing for customer privacy.', pageW / 2, 275, {
      align: 'center',
    });

    pdf.save(`QR-Counter-Standee-${shopCode}.pdf`);
  };

  const handleToggleShopActive = async () => {
    const code = sanitizeShopCodeInput(shopCode);
    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/toggle-active`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !(shopConfig.isActive !== false) }),
      });
      const data = (await res.json().catch(() => ({}))) as { settings?: ShopPrintConfig; error?: string };
      if (res.ok && data.settings) {
        setShopConfig(data.settings);
        setSettingsNotice({
          type: 'success',
          text: data.settings.isActive
            ? isUrdu
              ? 'کاؤنٹر QR کوڈ فعال کر دیا گیا ہے۔'
              : 'Counter QR code activated.'
            : isUrdu
            ? 'کاؤنٹر QR کوڈ عارضی طور پر بند کر دیا گیا ہے۔'
            : 'Counter QR code deactivated.',
        });
      } else {
        setSettingsNotice({ type: 'error', text: data.error || 'Action requires Admin/Vendor sign-in.' });
      }
    } catch {
      setSettingsNotice({ type: 'error', text: 'Failed to toggle QR status.' });
    }
  };

  const handleRegenerateQr = async () => {
    const code = sanitizeShopCodeInput(shopCode);
    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/regenerate-qr`, {
        method: 'POST',
      });
      const data = (await res.json().catch(() => ({}))) as { settings?: ShopPrintConfig; error?: string };
      if (res.ok && data.settings) {
        setShopConfig(data.settings);
        setSettingsNotice({
          type: 'success',
          text: isUrdu
            ? 'نیا QR کوڈ جاری کر دیا گیا ہے — پرانا QR اب کام نہیں کرے گا۔'
            : 'New QR code generated — old QR links are now invalidated.',
        });
      } else {
        setSettingsNotice({ type: 'error', text: data.error || 'Action requires Admin/Vendor sign-in.' });
      }
    } catch {
      setSettingsNotice({ type: 'error', text: 'Failed to regenerate QR code.' });
    }
  };

  const handleConfirmJobPayment = async (jobId: string) => {
    try {
      const res = await authorizedFetch(`/api/qr-print/jobs/${encodeURIComponent(jobId)}/payment`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: 'confirmed', autoQueue: true }),
      });
      if (res.ok) {
        const data = (await res.json()) as { job?: PrintJobItem };
        if (data.job) {
          setPrintQueue((prev) => prev.map((j) => (j.id === jobId ? data.job! : j)));
          setPreviewJob((prev) => (prev && prev.id === jobId ? data.job! : prev));
        }
      }
    } catch {
      // ignore transient error
    }
  };

  const handleUpdateJobStatus = async (jobId: string, nextStatus: PrintJobStatus) => {
    try {
      const res = await authorizedFetch(`/api/qr-print/jobs/${encodeURIComponent(jobId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        const data = (await res.json()) as { job?: PrintJobItem };
        if (data.job) {
          setPrintQueue((prev) => prev.map((j) => (j.id === jobId ? data.job! : j)));
          setPreviewJob((prev) => (prev && prev.id === jobId ? data.job! : prev));
          return;
        }
      }
    } catch {
      // ignore
    }
  };

  const handleRemovePendingFile = (id: string) => {
    setPendingFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.localPreviewUrl && objectUrlsRef.current.has(target.localPreviewUrl)) {
        URL.revokeObjectURL(target.localPreviewUrl);
        objectUrlsRef.current.delete(target.localPreviewUrl);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleLoadSampleFile = () => {
    setUploadMode('files');
    setPendingFiles([
      {
        id: `sample-${Date.now()}`,
        name: 'Customer_Affidavit_Sample.txt',
        type: 'text/plain',
        sizeKb: 2,
      },
    ]);
    setUploadNotice(null);
  };

  const handleSubmitPrintJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetShop = sanitizeShopCodeInput(shopCode);

    if (uploadMode === 'files' && pendingFiles.length === 0) {
      setUploadNotice({
        type: 'error',
        text: isUrdu
          ? 'پہلے کم از کم ایک PDF/تصویر منتخب کریں یا فوری ٹیکسٹ پرنٹ منتخب کریں۔'
          : 'Select at least one PDF or image file first, or switch to Quick Text Note.',
      });
      return;
    }
    if (uploadMode === 'text' && !quickTextBody.trim()) {
      setUploadNotice({
        type: 'error',
        text: isUrdu ? 'براہ کرم پرنٹ کرنے کے لیے متن لکھیں۔' : 'Enter the text message/note you want printed.',
      });
      return;
    }

    setSubmittingJob(true);
    setUploadNotice(null);

    try {
      const payloadItems =
        uploadMode === 'text'
          ? [
              {
                kind: 'text',
                fileName: quickTextTitle.trim()
                  ? `${quickTextTitle.trim().replace(/\s+/g, '_')}.txt`
                  : `Quick_Text_Note_${Date.now().toString().slice(-4)}.txt`,
                fileType: 'text/plain',
                textContent: quickTextBody.trim(),
                copies,
                pageCountEstimate,
                pageRange,
                colorMode,
                duplex,
                paperSize,
                notes: custNotes.trim(),
              },
            ]
          : pendingFiles.map((f) =>
              f.base64
                ? {
                    kind: 'file',
                    fileName: f.name,
                    fileType: f.type,
                    fileSizeKb: f.sizeKb,
                    fileBase64: f.base64,
                    copies,
                    pageCountEstimate,
                    pageRange,
                    colorMode,
                    duplex,
                    paperSize,
                    notes: custNotes.trim(),
                  }
                : {
                    kind: 'text',
                    fileName: f.name,
                    fileType: 'text/plain',
                    textContent: `SAMPLE PRINT JOB: ${f.name}\nCustomer: ${custName.trim() || 'Counter Customer'}\nCopies: ${copies} · ${colorMode.toUpperCase()} · ${paperSize}`,
                    copies,
                    pageCountEstimate,
                    pageRange,
                    colorMode,
                    duplex,
                    paperSize,
                    notes: custNotes.trim(),
                    source: 'demo-sample',
                  }
            );

      const res = await authorizedFetch('/api/qr-print/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopCode: targetShop,
          qrVersion: qrVersionParam || undefined,
          retentionMinutes,
          customerName: custName.trim() || (isUrdu ? 'کاؤنٹر گاہک' : 'Counter Customer'),
          customerPhone: custPhone.trim() || undefined,
          paymentMethod,
          paymentReference: paymentReference.trim() || undefined,
          items: payloadItems,
        }),
      });

      const data = (await res.json()) as {
        jobs?: PrintJobItem[];
        primaryJob?: PrintJobItem;
        error?: string;
      };

      if (!res.ok || !data.jobs?.length) {
        throw new Error(data.error || 'Failed to upload print job.');
      }

      data.jobs.forEach((j) => knownJobIdsRef.current.add(j.id));
      setMySubmittedJobs((prev) => [...data.jobs!, ...prev].slice(0, 6));
      if (!lockedCustomerMode) {
        await fetchShopQueue(targetShop, true);
      }

      // Reset form cleanly
      pendingFiles.forEach((f) => {
        if (f.localPreviewUrl && objectUrlsRef.current.has(f.localPreviewUrl)) {
          URL.revokeObjectURL(f.localPreviewUrl);
          objectUrlsRef.current.delete(f.localPreviewUrl);
        }
      });
      setPendingFiles([]);
      setQuickTextTitle('');
      setQuickTextBody('');
      setCustName('');
      setCustNotes('');
      setCopies(1);
      setPageCountEstimate(1);
      setPageRange('All');

      const tok = data.primaryJob?.token || data.jobs[0].token;
      const pin = data.primaryJob?.pickupPin || data.jobs[0].pickupPin;
      setUploadNotice({
        type: 'success',
        text: isUrdu
          ? `فائل شاپ پرنٹ قطار میں پہنچ گئی! ٹوکن: ${tok} · پک اپ پن: ${pin}`
          : `Sent to shop queue! Counter Token: ${tok}${shopConfig.requirePickupPin ? ` · Pickup PIN: ${pin}` : ''}`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Upload failed';
      setUploadNotice({ type: 'error', text: msg });
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleMarkPrinted = async (jobId: string) => {
    await handleUpdateJobStatus(jobId, 'completed');
  };

  const handlePurgeJob = async (jobId: string) => {
    try {
      await authorizedFetch(`/api/qr-print/jobs/${encodeURIComponent(jobId)}`, { method: 'DELETE' });
    } catch {
      // ignore network error
    }
    setPrintQueue((prev) => prev.filter((j) => j.id !== jobId));
    setMySubmittedJobs((prev) => prev.filter((j) => j.id !== jobId));
    setPreviewJob((prev) => (prev && prev.id === jobId ? null : prev));
  };

  const handlePurgeAllPrinted = async () => {
    const code = sanitizeShopCodeInput(shopCode);
    try {
      await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/purge-printed`, {
        method: 'POST',
      });
    } catch {
      // ignore network error
    }
    setPrintQueue((prev) => prev.filter((j) => j.status !== 'printed'));
  };

  const handleSaveQrBranding = async () => {
    const code = sanitizeShopCodeInput(shopCode);
    setSavingBranding(true);
    try {
      localStorage.setItem(`dw_qr_branding_${code}`, JSON.stringify(qrBranding));
    } catch {
      // ignore storage quota errors
    }
    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrBranding, qrStylePresets }),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings?: ShopPrintConfig };
        if (data.settings) setShopConfig(data.settings);
      }
      setBrandingSavedNotice(true);
      setTimeout(() => setBrandingSavedNotice(false), 2600);
    } finally {
      setSavingBranding(false);
    }
  };

  const persistQrStylePresets = async (nextPresets: QrStylePreset[], nextBranding?: QrBrandingConfig) => {
    const code = sanitizeShopCodeInput(shopCode);
    setQrStylePresets(nextPresets);
    try {
      localStorage.setItem(`dw_qr_style_presets_${code}`, JSON.stringify(nextPresets));
      if (nextBranding) {
        localStorage.setItem(`dw_qr_branding_${code}`, JSON.stringify(nextBranding));
      }
    } catch {
      // ignore storage quota errors
    }
    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrBranding: nextBranding ?? qrBranding,
          qrStylePresets: nextPresets,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { settings?: ShopPrintConfig };
        if (data.settings) setShopConfig(data.settings);
      }
    } catch {
      // keep localStorage copy
    }
    if (auth.currentUser?.emailVerified) {
      FirebaseSync.syncQrPrintShop({
        shopCode: code,
        shopName: shopConfig.shopName,
        bwRatePkr: shopConfig.bwRatePkr,
        colorRatePkr: shopConfig.colorRatePkr,
        duplexDiscountPct: shopConfig.duplexDiscountPct,
        defaultRetentionMinutes: retentionMinutes,
        requirePickupPin: shopConfig.requirePickupPin,
        qrBranding: (nextBranding ?? qrBranding) as unknown as Record<string, unknown>,
        qrStylePresets: nextPresets as unknown as Array<Record<string, unknown>>,
      }).catch(() => {});
    }
  };

  const handleApplyQrStylePreset = (preset: QrStylePreset) => {
    const next = sanitizeQrBrandingConfig({
      ...qrBranding,
      logoPlacement: preset.logoPlacement,
      logoSizePct: preset.logoSizePct,
      disclaimerPlacement: preset.disclaimerPlacement,
      disclaimerFontStyle: preset.disclaimerFontStyle,
      qrColor: preset.qrColor,
      borderColor: preset.borderColor,
      includeBrandingInPng: preset.includeBrandingInPng,
      disclaimerText:
        typeof preset.disclaimerText === 'string' && preset.disclaimerText.trim()
          ? preset.disclaimerText
          : qrBranding.disclaimerText,
    });
    handleQrBrandingChange(next);
  };

  const handleSaveQrStylePreset = async (name: string, includeDisclaimerText: boolean) => {
    const newPreset: QrStylePreset = {
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim().slice(0, 48),
      isBuiltIn: false,
      logoPlacement: qrBranding.logoPlacement,
      logoSizePct: qrBranding.logoSizePct,
      disclaimerPlacement: qrBranding.disclaimerPlacement,
      disclaimerFontStyle: qrBranding.disclaimerFontStyle,
      qrColor: qrBranding.qrColor,
      borderColor: qrBranding.borderColor || qrBranding.qrColor,
      includeBrandingInPng: qrBranding.includeBrandingInPng,
      disclaimerText:
        includeDisclaimerText && qrBranding.disclaimerText.trim()
          ? qrBranding.disclaimerText.trim().slice(0, 360)
          : undefined,
      createdAtMs: Date.now(),
    };
    const nextPresets = [newPreset, ...qrStylePresets].slice(0, 25);
    await persistQrStylePresets(nextPresets);
  };

  const handleUpdateQrStylePreset = async (presetId: string, includeDisclaimerText: boolean) => {
    const nextPresets = qrStylePresets.map((p) =>
      p.id === presetId
        ? {
            ...p,
            logoPlacement: qrBranding.logoPlacement,
            logoSizePct: qrBranding.logoSizePct,
            disclaimerPlacement: qrBranding.disclaimerPlacement,
            disclaimerFontStyle: qrBranding.disclaimerFontStyle,
            qrColor: qrBranding.qrColor,
            borderColor: qrBranding.borderColor || qrBranding.qrColor,
            includeBrandingInPng: qrBranding.includeBrandingInPng,
            disclaimerText:
              includeDisclaimerText && qrBranding.disclaimerText.trim()
                ? qrBranding.disclaimerText.trim().slice(0, 360)
                : undefined,
          }
        : p
    );
    await persistQrStylePresets(nextPresets);
  };

  const handleDeleteQrStylePreset = async (presetId: string) => {
    const nextPresets = qrStylePresets.filter((p) => p.id !== presetId);
    await persistQrStylePresets(nextPresets);
  };

  const handleSaveShopSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = sanitizeShopCodeInput(shopCode);
    setSavingSettings(true);
    setSettingsNotice(null);
    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopName: shopConfig.shopName,
          printerName: shopConfig.printerName || 'Default Office Printer',
          bwRatePkr: shopConfig.rateCard?.a4Bw ?? shopConfig.bwRatePkr,
          colorRatePkr: shopConfig.rateCard?.a4Color ?? shopConfig.colorRatePkr,
          duplexDiscountPct: shopConfig.rateCard?.doubleSidedDiscountPct ?? shopConfig.duplexDiscountPct,
          rateCard: shopConfig.rateCard || DEFAULT_RATE_CARD,
          paymentConfig: shopConfig.paymentConfig || DEFAULT_PAYMENT_CONFIG,
          defaultRetentionMinutes: retentionMinutes,
          requirePickupPin: shopConfig.requirePickupPin,
          qrBranding,
          qrStylePresets,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { settings?: ShopPrintConfig; error?: string };
      if (!res.ok) {
        setSettingsNotice({
          type: 'error',
          text:
            data.error ||
            (isUrdu ? 'شاپ سیٹنگز محفوظ نہیں ہو سکیں۔ دوبارہ کوشش کریں۔' : 'Could not save shop settings. Please retry.'),
        });
        return;
      }
      if (data.settings) setShopConfig(data.settings);
      if (auth.currentUser?.emailVerified) {
        FirebaseSync.syncQrPrintShop({
          shopCode: code,
          shopName: shopConfig.shopName,
          bwRatePkr: shopConfig.bwRatePkr,
          colorRatePkr: shopConfig.colorRatePkr,
          duplexDiscountPct: shopConfig.duplexDiscountPct,
          defaultRetentionMinutes: retentionMinutes,
          requirePickupPin: shopConfig.requirePickupPin,
          qrBranding: qrBranding as unknown as Record<string, unknown>,
          qrStylePresets: qrStylePresets as unknown as Array<Record<string, unknown>>,
        }).catch(() => {});
      }
      setSettingsNotice({
        type: 'success',
        text: isUrdu ? 'شاپ ریٹس اور سیٹنگز محفوظ ہو گئیں!' : 'Shop rates & counter settings saved!',
      });
      setTimeout(() => setSettingsNotice(null), 3000);
      setShopSettingsOpen(false);
    } catch {
      setSettingsNotice({
        type: 'error',
        text: isUrdu ? 'سرور سے رابطہ نہ ہو سکا۔' : 'Unable to reach server to save settings.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRegenerateAgentKey = async () => {
    const code = sanitizeShopCodeInput(shopCode);
    setSettingsNotice(null);
    try {
      const res = await authorizedFetch(`/api/qr-print/shops/${encodeURIComponent(code)}/regenerate-key`, {
        method: 'POST',
      });
      const data = (await res.json().catch(() => ({}))) as { settings?: ShopPrintConfig; error?: string };
      if (res.ok && data.settings) {
        setShopConfig(data.settings);
        setSettingsNotice({
          type: 'success',
          text: isUrdu ? 'نئی پرنٹ ایجنٹ API Key جاری ہو گئی۔' : 'New Print Agent API Key generated.',
        });
        setTimeout(() => setSettingsNotice(null), 3000);
      } else {
        setSettingsNotice({
          type: 'error',
          text:
            data.error ||
            (isUrdu
              ? 'نئی کی بنانے کے لیے ایڈمن یا وینڈر اکاؤنٹ سے لاگ اِن ضروری ہے۔'
              : 'Sign in as an Admin or Vendor account to rotate the Print Agent key.'),
        });
      }
    } catch {
      setSettingsNotice({
        type: 'error',
        text: isUrdu ? 'سرور سے رابطہ نہ ہو سکا۔' : 'Could not contact server to rotate key.',
      });
    }
  };

  const handleCopyCounterUrl = async () => {
    const ok = await copyTextSafely(counterUploadUrl);
    if (ok) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    }
  };

  const handleDownloadPythonAgent = () => {
    const cleanBase = (customBaseUrl || defaultOrigin).trim().replace(/\/+$/, '');
    const code = sanitizeShopCodeInput(shopCode);
    const pyScript = `"""
DEED WRITER QR Print - Windows Companion Agent (Python 3)
Auto-polls your shop queue and downloads/prints ready jobs.
Requires: pip install requests (optional pywin32 for silent Windows spooling)
"""
import os
import time
import tempfile
import urllib.request
import json

BASE_URL = "${cleanBase}"
SHOP_CODE = "${code}"
AGENT_KEY = "${shopConfig.agentApiKey || 'YOUR_AGENT_API_KEY'}"
POLL_SECONDS = 4

def request_json(path, method="GET", payload=None):
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode("utf-8") if payload else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", f"Bearer {AGENT_KEY}")
    if payload:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=15) as resp:
        return json.loads(resp.read().decode("utf-8"))

print(f"[QR Print Agent] Listening for shop {SHOP_CODE} at {BASE_URL}...")
while True:
    try:
        queue = request_json(f"/api/agent/queue?shopCode={SHOP_CODE}")
        for job in queue.get("jobs", []):
            job_id = job["jobId"]
            file_url = job.get("fileUrl")
            print(f"-> Received {job['token']} ({job['fileName']}) x{job['copies']} [{job['colorMode']}]")
            if file_url:
                req = urllib.request.Request(f"{BASE_URL}{file_url}")
                req.add_header("Authorization", f"Bearer {AGENT_KEY}")
                with urllib.request.urlopen(req, timeout=30) as f_resp:
                    safe_name = os.path.basename(job.get("fileName") or "document.pdf")
                    tmp_path = os.path.join(tempfile.gettempdir(), f"{job['token']}_{safe_name}")
                    with open(tmp_path, "wb") as out_f:
                        out_f.write(f_resp.read())
                if os.name == "nt":
                    os.startfile(tmp_path, "print")
            request_json("/api/agent/ack", method="POST", payload={"jobId": job_id, "status": "printed"})
            print(f"   Printed & acknowledged {job['token']}")
    except Exception as exc:
        print(f"[Agent Poll Error] {exc}")
    time.sleep(POLL_SECONDS)
`;
    const blob = new Blob([pyScript], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `print_agent_${code.toLowerCase()}.py`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const formatCountdown = (expiresAtMs: number) => {
    const diffSec = Math.max(0, Math.floor((expiresAtMs - nowMs) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const filteredQueue = useMemo(() => {
    const q = queueSearch.trim().toLowerCase();
    return printQueue.filter((job) => {
      if (queueFilter === 'queued' && job.status === 'printed') return false;
      if (queueFilter === 'printed' && job.status !== 'printed') return false;
      if (!q) return true;
      return (
        job.token.toLowerCase().includes(q) ||
        job.customerName.toLowerCase().includes(q) ||
        job.fileName.toLowerCase().includes(q) ||
        job.pickupPin.includes(q)
      );
    });
  }, [printQueue, queueFilter, queueSearch]);

  const queuedCount = useMemo(
    () => printQueue.filter((j) => j.status !== 'printed').length,
    [printQueue]
  );

  const pricingTiers = [
    {
      id: 'starter',
      name: isUrdu ? 'اسٹارٹر کاؤنٹر' : 'Starter Counter',
      desc: isUrdu
        ? 'سنگل پرنٹر دکان اور چھوٹے ڈرافٹنگ چیمبرز کے لیے'
        : 'For single-counter photocopy shops and typing desks.',
      monthlyPkr: 950,
      annualPkr: 790,
      features: [
        isUrdu ? '1 پرنٹ شاپ QR کوڈ اسٹینڈی' : '1 Dedicated Counter QR Code',
        isUrdu ? 'پی ڈی ایف، تصویر اور فوری ٹیکسٹ پرنٹ' : 'PDF, Multi-Image & Quick Text Upload',
        isUrdu ? '30 منٹ خودکار فائل ڈیلیٹ ٹائمر' : '30-Min Auto-Delete Privacy Timer',
        isUrdu ? 'قیمت کیلکولیٹر اور پک اپ پن' : 'PKR Price Estimator & Pickup PIN',
      ],
    },
    {
      id: 'pro',
      name: isUrdu ? 'پرو پرنٹ اسٹوڈیو' : 'Pro Print Studio',
      desc: isUrdu
        ? 'تیز رفتار کمرشل پرنٹ شاپس اور دستاویزی مراکز کے لیے'
        : 'For busy commercial print counters needing agent bridge.',
      monthlyPkr: 1950,
      annualPkr: 1590,
      featured: true,
      features: [
        isUrdu ? '3 کاؤنٹر QR کوڈز اور ترجیحی قطار' : 'Up to 3 Counter QRs & Token Queue',
        isUrdu ? 'ونڈوز پرنٹ ایجنٹ API اور Python اسکرپٹ' : 'Windows Print Agent API & Python Bridge',
        isUrdu ? 'کسٹم آٹو ڈیلیٹ ٹائمر (15/30/60 منٹ)' : 'Configurable Auto-Delete (15/30/60m)',
        isUrdu ? 'ڈبل سائیڈ و لیگل/A4 پیپر روٹنگ' : 'Duplex & A4 / Legal Paper Routing',
      ],
    },
    {
      id: 'partner',
      name: isUrdu ? 'ملٹی برانچ / پارٹنر' : 'Multi-Branch & Partner',
      desc: isUrdu
        ? 'ایجنسیوں، ڈسٹری بیوٹرز اور وائٹ لیبل شاپ نیٹ ورکس کے لیے'
        : 'For multi-branch centers & white-label reseller partners.',
      monthlyPkr: 4500,
      annualPkr: 3750,
      features: [
        isUrdu ? 'لامحدود کاؤنٹرز اور کسٹم برانڈ لوگو' : 'Multiple Branches & Custom Branding',
        isUrdu ? 'وائٹ لیبل ڈومین سپورٹ' : 'Custom Domain & Partner Console Ready',
        isUrdu ? 'ملٹی پرنٹر روٹنگ API ٹوکنز' : 'Dedicated Print Agent API Tokens',
        isUrdu ? 'براہ راست واٹس ایپ آن بورڈنگ سپورٹ' : 'Direct Priority Onboarding Support',
      ],
    },
  ];

  const faqs = [
    {
      q: isUrdu
        ? 'کیا گاہک کو پرنٹ کے لیے واٹس ایپ یا ایپ انسٹال کرنی پڑے گی؟'
        : 'Does the customer need WhatsApp or any mobile app installed?',
      a: isUrdu
        ? 'نہیں۔ گاہک اپنے فون کے کیمرے یا QR اسکینر سے کاؤنٹر QR اسکین کرتا ہے، موبائل براؤزر میں صفحہ کھلتا ہے، اور وہ فوراً پی ڈی ایف، تصاویر یا فوری ٹیکسٹ نوٹ شاپ پرنٹ قطار میں بھیج دیتا ہے۔'
        : 'No. Customers scan the counter QR with their phone camera, open the upload view in browser, pick PDFs/photos (or paste text), see the PKR cost estimate, and receive a Token + Pickup PIN immediately.',
    },
    {
      q: isUrdu
        ? 'کیا فون سے بھیجی گئی فائلیں کمپیوٹر ڈیش بورڈ پر واقعی آتی ہیں؟'
        : 'Do files uploaded from another device or tab arrive on the shop dashboard?',
      a: isUrdu
        ? 'جی ہاں۔ اب تمام پرنٹ جابز بیک اینڈ سرور کے ذریعے حقیقی وقت میں مطابقت پذیر (Sync) ہوتی ہیں۔ ایک فون یا ٹیب سے اپ لوڈ ہونے والی فائل چند سیکنڈ میں کاؤنٹر ڈیش بورڈ پر آڈیو گھنٹی (Chime) کے ساتھ ظاہر ہو جاتی ہے۔'
        : 'Yes. Uploads go through our Express print queue API and sync automatically to the Shop Counter Console every 2.5 seconds with an optional audio chime and full PDF/image preview.',
    },
    {
      q: isUrdu
        ? 'ونڈوز پرنٹ ایجنٹ (Print Agent) کیسے کام کرتا ہے؟'
        : 'How does the Windows Print Agent work with this portal?',
      a: isUrdu
        ? 'Setup & Agent API ٹیب میں آپ کو اپنا شاپ API ٹوکن اور تیار Python پرنٹ ایجنٹ اسکرپٹ ملتا ہے جو /api/agent/queue سے نئی فائلیں لے کر ونڈوز پرنٹر پر بھیج سکتا ہے۔'
        : 'The Setup & Agent API tab provides a real shop Bearer token and downloadable Python companion script wired to live /api/agent/queue, /api/agent/ack, and /api/agent/purge endpoints.',
    },
    {
      q: isUrdu
        ? 'گاہک کی اپ لوڈ کردہ فائلیں کب ڈیلیٹ ہوتی ہیں؟'
        : 'When are customer uploaded files deleted?',
      a: isUrdu
        ? 'ہر فائل منتخب کردہ ٹائمر (15، 30 یا 60 منٹ) کے بعد سرور کے خودکار کرون جاب سے حذف ہو جاتی ہے، یا دکاندار پرنٹ کے فوراً بعد Purge بٹن سے ختم کر سکتا ہے۔'
        : 'Files automatically expire and are purged from server memory by a 15-second cleanup interval according to the shop retention timer (15, 30, or 60 minutes), or immediately via Purge.',
    },
  ];

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className={`min-h-screen bg-[#F9FAFB] dark:bg-slate-950 text-slate-900 dark:text-slate-100 ${isUrdu ? 'font-urdu' : 'font-sans'}`}
    >
      {/* Top Sub-Portal Toolbar (Docks cleanly under main Header h-16 on md+, scrolls naturally on mobile) */}
      <div className="md:sticky md:top-16 md:z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              {brandName}
            </span>
          </div>

          {/* Sub-Page Navigation (Hidden in direct walk-in ?shop= scan mode so customers get a focused upload screen) */}
          {!lockedCustomerMode && (
            <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-300">
              {(
                [
                  { id: 'live-demo', labelEn: 'Live QR & Queue', labelUr: 'لائیو QR و پرنٹ قطار' },
                  { id: 'home', labelEn: 'How It Works', labelUr: 'طریقۂ کار و تعارف' },
                  { id: 'setup-api', labelEn: 'Setup & Agent API', labelUr: 'سیٹ اپ و ایجنٹ API' },
                  { id: 'partner-contact', labelEn: 'Partner & Contact', labelUr: 'پارٹنر و رابطہ' },
                  { id: 'legal', labelEn: 'Legal & Privacy', labelUr: 'قانونی و پرائیویسی' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'border-emerald-700 text-emerald-800 dark:border-emerald-400 dark:text-emerald-300 font-bold'
                      : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isUrdu ? tab.labelUr : tab.labelEn}
                  {tab.id === 'live-demo' && queuedCount > 0 && (
                    <span className="ms-1.5 font-mono text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      ({queuedCount})
                    </span>
                  )}
                </button>
              ))}
            </nav>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {!lockedCustomerMode && (
              <button
                type="button"
                onClick={() => setStandeeModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'QR اسٹینڈی پرنٹ' : 'Print QR Standee'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {isUrdu ? <ArrowRight className="w-3.5 h-3.5" /> : <ArrowLeft className="w-3.5 h-3.5" />}
              <span>{isUrdu ? 'مین پورٹل پر واپس' : 'Back to Portal'}</span>
            </button>
          </div>
        </div>

        {/* Mobile sub-tab switcher */}
        {!lockedCustomerMode && (
          <div className="md:hidden border-t border-slate-100 dark:border-slate-800 px-3 py-1.5 flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: 'live-demo', labelEn: 'Live QR', labelUr: 'لائیو QR' },
                { id: 'home', labelEn: 'Guide', labelUr: 'طریقۂ کار' },
                { id: 'setup-api', labelEn: 'Setup/API', labelUr: 'سیٹ اپ' },
                { id: 'partner-contact', labelEn: 'Partner', labelUr: 'پارٹنر' },
                { id: 'legal', labelEn: 'Legal', labelUr: 'قانونی' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {isUrdu ? tab.labelUr : tab.labelEn}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: HOME OVERVIEW                                                */}
      {/* =================================================================== */}
      {activeTab === 'home' && (
        <div className="space-y-0">
          {/* 1. HERO SECTION */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 tracking-wide">
                  <span>{settings.portal_name || 'DEED WRITER'}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{isUrdu ? 'کاؤنٹر QR سے فوری پرنٹ سسٹم' : 'Contactless Counter Print Queue'}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12] [text-wrap:balance]">
                  {isUrdu
                    ? 'کاؤنٹر QR اسکین کریں، فائل اپ لوڈ کریں اور سیکنڈوں میں پرنٹ حاصل کریں'
                    : 'Scan Counter QR, Upload Files & Print in Seconds'}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  {isUrdu
                    ? 'اب پرنٹ شاپ پر ذاتی واٹس ایپ نمبر شیئر کرنے یا چیٹ ہسٹری بھرنے کی ضرورت نہیں۔ گاہک QR اسکین کر کے سیدھا پرنٹ قطار میں PDF، متعدد تصاویر یا ٹیکسٹ بھیجتا ہے، لاگت کا تخمینہ دیکھتا ہے اور فائلیں خودکار حذف ہو جاتی ہیں۔'
                    : 'Replace messy WhatsApp chats and USB drives at your counter. Customers scan your QR, upload PDFs, multi-photo sets, or quick text notes, see live PKR cost estimates, get a Pickup PIN, and auto-purge after printing.'}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('live-demo')}
                    className="px-5 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors shadow-xs whitespace-nowrap"
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>{isUrdu ? 'لائیو QR پرنٹ چلائیں' : 'Open Live QR Queue'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStandeeModalOpen(true)}
                    className="px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <Palette className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{isUrdu ? 'QR کسٹمائز و اسٹینڈی پرنٹ' : 'Customize & Print QR Standee'}</span>
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>{isUrdu ? 'فون سے کمپیوٹر پر براہ راست سنک' : 'Real Cross-Device Server Queue'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isUrdu ? 'ملٹی فائل و ٹیکسٹ پرنٹ' : 'Multi-File PDF & Quick Text'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{isUrdu ? 'پک اپ پن و آٹو ڈیلیٹ' : 'Pickup PIN & Auto-Delete'}</span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative">
                  {!heroImgError ? (
                    <img
                      src={qrHeroImg}
                      alt={isUrdu ? 'کاؤنٹر QR پرنٹ اسٹوڈیو کا منظر' : 'Modern counter QR print workflow'}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-900 text-white flex flex-col items-center justify-center p-8 text-center gap-3">
                      <QrCode className="w-16 h-16 text-amber-300" />
                      <div className="text-lg font-bold">{brandName}</div>
                      <div className="text-xs text-emerald-200 max-w-sm">
                        {isUrdu
                          ? 'اسکین کریں، فائل اپ لوڈ کریں اور سیکنڈوں میں محفوظ پرنٹ نکالیں۔'
                          : 'Scan counter QR, upload PDF or photos cleanly, and auto-purge after printing.'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. TRUST STRIP */}
            <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 border-t border-b border-slate-200 dark:border-slate-800 py-5">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'ریئل ٹائم کراس ڈیوائس سنک' : 'Live Cross-Device Sync'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'فون سے اپ لوڈ فوری شاپ کمپیوٹر پر آئے'
                    : 'Phone scans push directly to shop queue'}
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'پک اپ پن و خودکار اخراج' : 'Pickup PIN & Auto-Purge'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUrdu
                    ? '4 ہندسوں کا پن اور 15/30/60 منٹ ٹائمر'
                    : '4-digit release PIN + timed server purge'}
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'لاگت کیلکولیٹر (PKR)' : 'Instant PKR Cost Estimator'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'فی صفحہ B&W، کلر اور ڈپلیکس ریٹ سیٹنگز'
                    : 'Custom B&W, Color & Duplex rates per shop'}
                </div>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'Python پرنٹ ایجنٹ تیار' : 'Python Print Agent Included'}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'تصدیق شدہ Token و ونڈوز اسکرپٹ ڈاؤن لوڈ'
                    : 'Live API endpoints & downloadable bridge'}
                </div>
              </div>
            </div>
          </section>

          {/* 3. WORKFLOW WALKTHROUGH */}
          <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-14 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    {isUrdu ? '01. یہ سسٹم تین مراحل میں کیسے کام کرتا ہے' : '01. How Counter QR Printing Works'}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
                    {isUrdu
                      ? 'گاہک کے موبائل سے دکان کے پرنٹر تک مکمل محفوظ اور منظم بہاؤ دیکھیں۔'
                      : 'Compare the customer mobile upload screen and the shop counter queue before going live.'}
                  </p>
                </div>

                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0">
                  <button
                    type="button"
                    onClick={() => setWalkthroughView('customer')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      walkthroughView === 'customer'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isUrdu ? 'گاہک کا ویو' : 'Customer Screen'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWalkthroughView('shop')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                      walkthroughView === 'shop'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {isUrdu ? 'شاپ کاؤنٹر ویو' : 'Shop Queue View'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-6">
                  {[
                    {
                      num: '01',
                      title: isUrdu ? 'کاؤنٹر پر QR اسٹینڈی رکھیں' : 'Display Counter QR Standee',
                      desc: isUrdu
                        ? 'اپنا دکان کوڈ سیٹ کریں، QR پوسٹر پرنٹ کریں اور کاؤنٹر پر رکھیں۔ گاہک سیدھے آپ کی شاپ کی قطار سے جڑتا ہے۔'
                        : 'Print a formatted A4 standee poster linked directly to your branch code and rates.',
                    },
                    {
                      num: '02',
                      title: isUrdu ? 'گاہک متعدد فائلیں یا ٹیکسٹ بھیجتا ہے' : 'Customer Uploads Files or Quick Note',
                      desc: isUrdu
                        ? 'PDF، تصاویر یا فوری ٹیکسٹ منتخب کریں، پیج رینج و کاپیز سیٹ کریں، تخمینہ قیمت دیکھیں اور بھیج دیں۔'
                        : 'Zero app install. Pick multi-files or quick text notes, see instant PKR estimates, and get a token + PIN.',
                    },
                    {
                      num: '03',
                      title: isUrdu ? 'آڈیو گھنٹی پر پرنٹ نکالیں اور صاف کریں' : 'Chime Alert, Print & Auto-Purge',
                      desc: isUrdu
                        ? 'کاؤنٹر کمپیوٹر پر آڈیو گھنٹی بجتی ہے، PDF یا تصویر کا پری ویو کر کے پرنٹ نکالیں اور فائل خودکار حذف ہو جاتی ہے۔'
                        : 'Counter PC chimes on arrival, streams crisp PDF/image preview for immediate printing, and purges on schedule.',
                    },
                  ].map((step) => (
                    <div key={step.num} className="flex items-start gap-4">
                      <div className="font-mono text-sm font-bold text-emerald-700 dark:text-emerald-400 pt-0.5 tabular-nums">
                        {step.num}
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{step.title}</h3>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-7">
                  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        {walkthroughView === 'customer' ? (
                          <Smartphone className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Monitor className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                        )}
                        <span>
                          {walkthroughView === 'customer'
                            ? isUrdu
                              ? 'موبائل کسٹمر پورٹل پیش نظارہ'
                              : 'Customer Mobile Upload Preview'
                            : isUrdu
                            ? 'دکاندار کاؤنٹر پرنٹ قطار پیش نظارہ'
                            : 'Shop Counter Queue Preview'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('live-demo')}
                        className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                      >
                        {isUrdu ? 'لائیو قطار کھولیں' : 'Open Live Queue'}
                      </button>
                    </div>

                    {walkthroughView === 'customer' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                          {qrDataUrl ? (
                            <img
                              src={qrDataUrl}
                              alt="Counter QR Code"
                              className="w-36 h-36 mx-auto rounded-lg border border-slate-100"
                            />
                          ) : (
                            <div className="w-36 h-36 mx-auto bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                              <QrCode className="w-10 h-10 text-emerald-700" />
                            </div>
                          )}
                          <div dir="ltr" className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                            {shopCode}
                          </div>
                        </div>
                        <div className="space-y-2.5 text-xs">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {isUrdu ? 'منتخب پرنٹ خصوصیات:' : 'Customer Upload Checklist'}
                          </div>
                          <div className="space-y-1.5 text-slate-600 dark:text-slate-300">
                            <div>{isUrdu ? '1. متعدد PDF، تصاویر یا فوری ٹیکسٹ' : '1. Multi PDF / Image / Quick Text Note'}</div>
                            <div>{isUrdu ? '2. پیج رینج، کاپیاں اور A4 / Legal سائز' : '2. Page Range, Copies, Duplex & A4/Legal'}</div>
                            <div>{isUrdu ? `3. خودکار قیمت: Rs. ${shopConfig.bwRatePkr} / صفحہ` : `3. Live Cost Estimate (from PKR ${shopConfig.bwRatePkr}/pg)`}</div>
                            <div>
                              {isUrdu
                                ? `4. پک اپ پن و ${retentionMinutes} منٹ آٹو ڈیلیٹ`
                                : `4. 4-Digit Pickup PIN & ${retentionMinutes}m auto-delete`}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('live-demo')}
                            className="mt-2 px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isUrdu ? 'ابھی فائل ٹیسٹ کریں' : 'Test Live Upload'}</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-4 text-[11px] font-mono text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-2">
                          <span>TOKEN</span>
                          <span>FILE</span>
                          <span>SPECS</span>
                          <span className="text-end">EXPIRES</span>
                        </div>
                        {printQueue.slice(0, 3).map((job) => (
                          <div
                            key={job.id}
                            className="grid grid-cols-4 items-center text-xs py-1.5 border-b border-slate-100 dark:border-slate-800/70 last:border-0"
                          >
                            <span dir="ltr" className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                              {job.token}
                            </span>
                            <span className="truncate pe-2 text-slate-800 dark:text-slate-200">{job.fileName}</span>
                            <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                              {job.copies}x · PKR {job.estimatedCostPkr}
                            </span>
                            <span dir="ltr" className="font-mono text-[11px] text-end text-amber-700 dark:text-amber-400 tabular-nums">
                              {formatCountdown(job.expiresAtMs)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4. PRICING PLANS */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {isUrdu ? '02. شفاف ماہانہ اور سالانہ پلانز' : '02. Transparent Shop Plans'}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {isUrdu
                    ? 'اپنی دکان کے حجم کے مطابق پلان منتخب کریں — کسی وقت بھی اپ گریڈ کریں۔'
                    : 'Straightforward PKR pricing structured for single counters, commercial shops, and branch partners.'}
                </p>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg shrink-0">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    billingCycle === 'monthly'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {isUrdu ? 'ماہانہ' : 'Monthly'}
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    billingCycle === 'annual'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {isUrdu ? 'سالانہ (رعایت)' : 'Annual (Save ~18%)'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pricingTiers.map((tier) => {
                const price = billingCycle === 'monthly' ? tier.monthlyPkr : tier.annualPkr;
                return (
                  <div
                    key={tier.id}
                    className={`rounded-2xl p-6 flex flex-col justify-between bg-white dark:bg-slate-900 border ${
                      tier.featured
                        ? 'border-emerald-600 dark:border-emerald-500 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-4">
                      <div>
                        <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          {tier.featured
                            ? isUrdu
                              ? 'سب سے زیادہ منتخب کردہ'
                              : 'Recommended for Busy Shops'
                            : isUrdu
                            ? 'کاروباری پلان'
                            : 'Standard Tier'}
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{tier.name}</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{tier.desc}</p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div dir="ltr" className="flex items-baseline gap-1.5 font-mono tabular-nums">
                          <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                            PKR {price.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            / {isUrdu ? 'ماہ' : 'month'}
                          </span>
                        </div>
                      </div>

                      <ul className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                        {tier.features.map((feat, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openDemoModal(`Plan Inquiry: ${tier.name}`)}
                      className={`mt-6 w-full py-2.5 px-4 rounded-lg text-xs font-bold transition-colors ${
                        tier.featured
                          ? 'bg-emerald-700 hover:bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                      }`}
                    >
                      {isUrdu ? `${tier.name} حاصل کریں` : `Select ${tier.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. TARGET WORKFLOWS */}
          <section className="bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 py-14 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {isUrdu ? '03. کون سے کاروبار اس سے فائدہ اٹھاتے ہیں' : '03. Target Shop Workflows'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {isUrdu
                    ? 'ذیل میں عملی استعمال کے نمونے ہیں — لانچ کے بعد یہاں صرف تصدیق شدہ دکانداروں کے اصل ریویوز شامل کیے جائیں گے۔'
                    : 'Workflow examples illustrate target shop setups. Replace with verified shop reviews after launch.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    role: isUrdu ? 'وثیقہ نویس و اسٹامپ کاؤنٹر' : 'Deed Writers & Stamp Counters',
                    before: isUrdu
                      ? 'گاہک شناختی کارڈ اور دستاویزات واٹس ایپ پر بھیجتے تھے جس سے موبائل گیلری بھر جاتی تھی۔'
                      : 'Clients sent CNICs and drafts via personal WhatsApp, cluttering phone storage.',
                    outcome: isUrdu
                      ? 'کاؤنٹر QR سے سیدھے کمپیوٹر پر ٹوکن و پن آتا ہے اور مقررہ وقت بعد فائل خود حذف ہو جاتی ہے۔'
                      : 'Direct PC queue with token + 4-digit PIN and timed server purge.',
                  },
                  {
                    role: isUrdu ? 'یونیورسٹی و کالج فوٹوکاپی شاپ' : 'Campus Copy & Print Centers',
                    before: isUrdu
                      ? 'اسائنمنٹس پرنٹ کروانے والوں کا رش اور USB وائرس کا مسئلہ۔'
                      : 'Peak-hour queues waiting to pair Bluetooth or plug in USB flash drives.',
                    outcome: isUrdu
                      ? 'طلبہ متعدد PDFs یا تصاویر بھیج کر فوری تخمینہ قیمت (PKR) دیکھ لیتے ہیں۔'
                      : 'Students queue multi-file uploads with copies, page range, and instant PKR total.',
                  },
                  {
                    role: isUrdu ? 'کمرشل ٹائپنگ و ای-سہولت مرکز' : 'Documentation & E-Service Desks',
                    before: isUrdu
                      ? 'صرف چند سطری تحریر یا نمبر پرنٹ کروانے کے لیے بھی الگ فائل بنانی پڑتی تھی۔'
                      : 'Walking customers needed small text messages or serials typed manually just to print.',
                    outcome: isUrdu
                      ? 'فوری ٹیکسٹ پرنٹ موڈ میں گاہک خود متن پیسٹ کر کے صاف پرنٹ سلپ نکالوا سکتا ہے۔'
                      : 'Quick Text Note mode formats pasted instructions or messages directly for counter print.',
                  },
                ].map((uc, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3"
                  >
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{uc.role}</h3>
                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-2 leading-relaxed">
                      <p>
                        <strong className="text-slate-800 dark:text-slate-200">
                          {isUrdu ? 'پہلے:' : 'Challenge:'}
                        </strong>{' '}
                        {uc.before}
                      </p>
                      <p>
                        <strong className="text-emerald-700 dark:text-emerald-400">
                          {isUrdu ? 'تبدیلی:' : 'Workflow:'}
                        </strong>{' '}
                        {uc.outcome}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 6. FEATURES BENTO GRID */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {isUrdu ? '04. مکمل خصوصیات برائے پرنٹ شاپس' : '04. Core Capabilities'}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <QrCode className="w-4 h-4" />
                  <span>{isUrdu ? 'لائیو سرور سنک و کاؤنٹر QR' : 'Real Server Queue & Counter QR'}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {isUrdu
                    ? 'فون سے اپ لوڈ کریں، چند سیکنڈ میں کاؤنٹر پر گھنٹی اور پرنٹ ٹوکن'
                    : 'Scan with any phone — live Express API sync & counter chime'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {isUrdu
                    ? 'فون سے بھیجی جانے والی فائلیں (PDF، JPG، PNG) یا فوری ٹیکسٹ براہ راست سرور کے ذریعے کاؤنٹر کمپیوٹر پر آتی ہیں، جہاں آپ PDF کو براہ راست یا تصاویر کو گھما کر صاف پرنٹ کر سکتے ہیں۔'
                    : 'Customer uploads stream cleanly through backend routes so counter operators receive files in real time, preview multi-page PDFs or rotated photos, and track exact PKR charges.'}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <Terminal className="w-4 h-4" />
                  <span>{isUrdu ? 'ونڈوز ایجنٹ API و Python اسکرپٹ' : 'Working Agent API + Python Script'}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'تصدیق شدہ ٹوکن کے ساتھ فوری ڈاؤن لوڈ' : 'Live Bearer Token & Spooler Script'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isUrdu
                    ? 'Setup ٹیب سے اپنا Shop API Key کاپی کریں اور ونڈوز کے لیے تیار print_agent.py ڈاؤن لوڈ کریں۔'
                    : 'Includes live /api/agent/queue, /ack, and /purge endpoints plus downloadable Python bridge configured for your shop.'}
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <Clock className="w-4 h-4" />
                  <span>{isUrdu ? 'پک اپ پن و آٹو ڈیلیٹ' : '4-Digit PIN & Auto-Purge'}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'دستاویزات کا مکمل تحفظ' : 'Timed Cleanup & Counter Privacy'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isUrdu
                    ? 'ہر جاب کو پک اپ پن ملتا ہے اور 15/30/60 منٹ بعد سرور میموری سے خودکار ختم ہو جاتی ہے۔'
                    : 'Every submission issues a secret 4-digit PIN and is cleaned automatically every 15s upon TTL expiry.'}
                </p>
              </div>

              <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <Users className="w-4 h-4" />
                  <span>{isUrdu ? 'کسٹم ریٹس، QR اسٹینڈی و وائٹ لیبل' : 'Custom Shop Rates, Printable Standee & White-Label'}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isUrdu
                    ? 'اپنی دکان کے ریٹس سیٹ کریں اور کاؤنٹر اسٹینڈی پوسٹر پرنٹ کریں'
                    : 'Configure shop PKR pricing, print A4 counter tent cards & run under your brand'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {isUrdu
                    ? 'ہر دکان اپنا B&W، Color اور ڈبل سائیڈ ڈسکاؤنٹ سیٹ کر سکتی ہے اور 1 کلک پر اردو/انگلش QR پوسٹر پرنٹ کر سکتی ہے۔'
                    : 'Shops customize per-page rates, toggle customer PIN requirements, and generate bilingual standee posters instantly.'}
                </p>
              </div>
            </div>
          </section>

          {/* 7. PRIVACY & PAYMENTS */}
          <section className="bg-emerald-950 text-white py-12 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isUrdu ? 'پرائیویسی اور ڈیٹا تحفظ' : 'Honest File Privacy & Retention Policy'}</span>
                </div>
                <h2 className="text-2xl font-bold leading-snug">
                  {isUrdu
                    ? 'صرف وہی دعوے جو سسٹم عملاً پورا کرتا ہے'
                    : 'Real timed RAM cleanup with clear retention boundaries'}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
                  {isUrdu
                    ? 'اپ لوڈ شدہ فائلیں سرور کی عارضی میموری میں رہتی ہیں اور مقررہ ٹائمر (15/30/60 منٹ) یا دستی Purge پر فوراً ختم کر دی جاتی ہیں۔ کمرشل لانچ سے قبل اپنی قانونی پالیسی کسی مستند وکیل سے ضرور چیک کروائیں۔'
                    : 'Uploaded print documents reside strictly in transient server memory (max 15 MB per file) and are swept every 15 seconds when expired or deleted immediately upon Purge. Have legal counsel review final terms before launch.'}
                </p>
              </div>

              <div className="lg:col-span-5 bg-white/10 border border-white/15 rounded-2xl p-5 space-y-3">
                <div className="text-xs font-bold text-amber-300">
                  {isUrdu ? 'معاون ادائیگی کے ذرائع' : 'Supported Payment Channels'}
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
                  <div className="px-3 py-2.5 rounded-lg bg-white/10 border border-white/10 flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>JazzCash / Easypaisa</span>
                  </div>
                  <div className="px-3 py-2.5 rounded-lg bg-white/10 border border-white/10 flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Raast / Bank Transfer</span>
                  </div>
                  <div className="px-3 py-2.5 rounded-lg bg-white/10 border border-white/10 flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Razorpay Plan API</span>
                  </div>
                  <div className="px-3 py-2.5 rounded-lg bg-white/10 border border-white/10 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>Manual Admin Verify</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 9. FAQ ACCORDION */}
          <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 space-y-6">
            <div className="text-center space-y-1">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'اکثر پوچھے جانے والے سوالات (FAQ)' : 'Frequently Asked Questions'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isUrdu
                  ? 'کراس ڈیوائس سنک، ونڈوز پرنٹ ایجنٹ اور پرائیویسی سے متعلق وضاحت'
                  : 'Answers on counter setup, cross-device uploads, Windows agent script, and retention.'}
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 overflow-hidden">
              {faqs.map((item, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={idx}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-start hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{item.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 10. PORTAL FOOTER CTA */}
          <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-10 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1">
                <div className="text-base font-bold text-slate-900 dark:text-white">{brandName}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                  {contactPhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-emerald-700" /> {contactPhone}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-emerald-700" /> {contactEmail}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700" /> {contactAddress}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('live-demo')}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  {isUrdu ? 'لائیو QR سسٹم کھولیں' : 'Open Live QR Queue'}
                </button>
                <button
                  type="button"
                  onClick={() => openDemoModal('Custom Inquiry')}
                  className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                >
                  {isUrdu ? 'ڈیمو یا رابطہ کریں' : 'Request Demo / Inquiry'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: LIVE CUSTOMER QR UPLOAD & SHOP COUNTER PRINT QUEUE           */}
      {/* =================================================================== */}
      {activeTab === 'live-demo' && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {/* Header Bar & View Mode Switcher */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <span>{shopConfig.shopName}</span>
                <span aria-hidden="true"> · </span>
                <span dir="ltr" className="font-mono">
                  {shopCode}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
                {lockedCustomerMode || simulatorLayout === 'customer'
                  ? isUrdu
                    ? 'کاؤنٹر QR موبائل پرنٹ اپ لوڈ'
                    : 'Counter QR Customer Print Upload'
                  : isUrdu
                  ? 'لائیو کسٹمر QR اپ لوڈ اور شاپ کاؤنٹر قطار'
                  : 'Live Customer QR Upload & Shop Counter Queue'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Role Layout Switcher (hidden if locked from direct ?shop= QR scan, with escape option) */}
              {!lockedCustomerMode ? (
                <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                  {(
                    [
                      { id: 'split', en: 'Split View', ur: 'دونوں اسکرینز' },
                      { id: 'shop', en: 'Shop Counter Only', ur: 'صرف شاپ کاؤنٹر' },
                      { id: 'customer', en: 'Customer Phone', ur: 'گاہک ویو' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setSimulatorLayout(mode.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        simulatorLayout === mode.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {isUrdu ? mode.ur : mode.en}
                    </button>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setLockedCustomerMode(false);
                    setSimulatorLayout('split');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  {isUrdu ? 'شاپ کاؤنٹر ڈیش بورڈ کھولیں' : 'Switch to Shop Operator Mode'}
                </button>
              )}

              {!lockedCustomerMode && (
                <button
                  type="button"
                  onClick={() => setShopSettingsOpen((v) => !v)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Settings className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{isUrdu ? 'شاپ سیٹنگز و ریٹس' : 'Shop Rates & Settings'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Settings Save Feedback Banner */}
          {settingsNotice && (
            <div
              className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${
                settingsNotice.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              <span>{settingsNotice.text}</span>
              <button
                type="button"
                onClick={() => setSettingsNotice(null)}
                className="p-0.5 rounded hover:bg-black/5 dark:hover:bg-white/10"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Collapsible Shop Rates & Full Rate Card Panel */}
          {shopSettingsOpen && !lockedCustomerMode && isCounterOperator && (
            <form
              onSubmit={handleSaveShopSettings}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'شاپ / کاؤنٹر کا نام' : 'Counter Display Name'}
                  </label>
                  <input
                    type="text"
                    value={shopConfig.shopName}
                    onChange={(e) => setShopConfig({ ...shopConfig, shopName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'پرنٹر کا نام' : 'Printer Name'}
                  </label>
                  <input
                    type="text"
                    value={shopConfig.printerName || ''}
                    onChange={(e) => setShopConfig({ ...shopConfig, printerName: e.target.value })}
                    placeholder="HP LaserJet / Canon"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'ڈبل سائیڈ ڈسکاؤنٹ (%)' : 'Double-Sided Discount (%)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={shopConfig.rateCard?.doubleSidedDiscountPct ?? shopConfig.duplexDiscountPct}
                    onChange={(e) => {
                      const val = Math.max(0, Math.min(50, Number(e.target.value) || 0));
                      setShopConfig({
                        ...shopConfig,
                        duplexDiscountPct: val,
                        rateCard: { ...(shopConfig.rateCard || DEFAULT_RATE_CARD), doubleSidedDiscountPct: val },
                      });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {isUrdu ? 'آٹو ڈیلیٹ ٹائمر' : 'Default Auto-Delete'}
                  </label>
                  <select
                    value={retentionMinutes}
                    onChange={(e) => setRetentionMinutes(Number(e.target.value) as RetentionMinutes)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono font-bold"
                  >
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                    <option value={60}>60 min</option>
                  </select>
                </div>
              </div>

              {/* Granular Rate Card (A4, A3, Legal, Letter — B&W & Color) */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mb-2">
                  {isUrdu ? 'پرنٹنگ ریٹ کارڈ (PKR فی صفحہ)' : 'Printing Rate Card (PKR / Page)'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {(
                    [
                      { key: 'a4Bw', label: 'A4 B&W' },
                      { key: 'a4Color', label: 'A4 Color' },
                      { key: 'a3Bw', label: 'A3 B&W' },
                      { key: 'a3Color', label: 'A3 Color' },
                      { key: 'legalBw', label: 'Legal B&W' },
                      { key: 'legalColor', label: 'Legal Color' },
                      { key: 'letterBw', label: 'Letter B&W' },
                      { key: 'letterColor', label: 'Letter Color' },
                    ] as Array<{ key: keyof ShopRateCard; label: string }>
                  ).map((item) => {
                    const rc = shopConfig.rateCard || DEFAULT_RATE_CARD;
                    return (
                      <div key={item.key}>
                        <label className="block text-[10px] font-semibold text-slate-500 mb-1">{item.label}</label>
                        <input
                          type="number"
                          min={1}
                          max={2500}
                          value={rc[item.key]}
                          onChange={(e) => {
                            const v = Math.max(1, Number(e.target.value) || 1);
                            const nextRc = { ...rc, [item.key]: v };
                            setShopConfig({
                              ...shopConfig,
                              bwRatePkr: nextRc.a4Bw,
                              colorRatePkr: nextRc.a4Color,
                              rateCard: nextRc,
                            });
                          }}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono tabular-nums"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment Accounts (JazzCash, Easypaisa, Bank) */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">JazzCash Number</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={shopConfig.paymentConfig?.jazzcashNumber || ''}
                    onChange={(e) =>
                      setShopConfig({
                        ...shopConfig,
                        paymentConfig: {
                          ...(shopConfig.paymentConfig || DEFAULT_PAYMENT_CONFIG),
                          jazzcashNumber: e.target.value,
                        },
                      })
                    }
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Easypaisa Number</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={shopConfig.paymentConfig?.easypaisaNumber || ''}
                    onChange={(e) =>
                      setShopConfig({
                        ...shopConfig,
                        paymentConfig: {
                          ...(shopConfig.paymentConfig || DEFAULT_PAYMENT_CONFIG),
                          easypaisaNumber: e.target.value,
                        },
                      })
                    }
                    placeholder="03XX-XXXXXXX"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-500 mb-1">Bank IBAN / Account</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={shopConfig.paymentConfig?.bankAccountNumber || ''}
                    onChange={(e) =>
                      setShopConfig({
                        ...shopConfig,
                        paymentConfig: {
                          ...(shopConfig.paymentConfig || DEFAULT_PAYMENT_CONFIG),
                          bankAccountNumber: e.target.value,
                        },
                      })
                    }
                    placeholder="Bank Name & IBAN"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="py-2 px-5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  {savingSettings
                    ? isUrdu
                      ? 'محفوظ ہو رہا ہے...'
                      : 'Saving...'
                    : isUrdu
                    ? 'ریٹ کارڈ اور سیٹنگز محفوظ کریں'
                    : 'Save Rate Card & Settings'}
                </button>
              </div>
            </form>
          )}

          {/* Main Grid: Adaptive 1 or 2 Columns depending on SimulatorLayout */}
          <div
            className={`grid grid-cols-1 gap-6 ${
              simulatorLayout === 'split' ? 'lg:grid-cols-12' : 'max-w-4xl mx-auto'
            }`}
          >
            {/* LEFT PANEL: CUSTOMER QR & UPLOAD PORTAL */}
            {(simulatorLayout === 'split' || simulatorLayout === 'customer') && (
              <div
                className={`${
                  simulatorLayout === 'split' ? 'lg:col-span-5' : ''
                } bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-5`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {isUrdu ? 'کسٹمر موبائل پورٹل' : 'Customer QR Upload Portal'}
                    </div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {isUrdu ? 'فائلیں یا فوری ٹیکسٹ پرنٹ کے لیے بھیجیں' : 'Upload PDF / Photos or Quick Text'}
                    </div>
                  </div>
                  <input
                    type="text"
                    dir="ltr"
                    value={shopCode}
                    disabled={lockedCustomerMode}
                    onChange={(e) =>
                      setShopCode(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z0-9_-]/g, '')
                          .slice(0, 24)
                      )
                    }
                    onBlur={() => setShopCode((prev) => sanitizeShopCodeInput(prev))}
                    aria-label="Shop Counter Code"
                    className="w-36 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-mono font-bold text-center disabled:opacity-75"
                  />
                </div>

                {/* Counter QR Box (shown in split or when operator checks QR) */}
                {!lockedCustomerMode && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center gap-4">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt="Shop Counter QR"
                          className="w-24 max-h-28 object-contain rounded-lg border border-slate-200 bg-white shrink-0 p-1"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-lg border border-slate-200 bg-white shrink-0 flex items-center justify-center text-slate-400">
                          <QrCode className="w-10 h-10 animate-pulse" />
                        </div>
                      )}
                      <div className="text-xs space-y-1 min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {isUrdu ? 'کاؤنٹر اسٹینڈی QR' : 'Counter Standee QR'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setEditingBaseUrl((v) => !v)}
                            className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                          >
                            {editingBaseUrl
                              ? isUrdu
                                ? 'مکمل'
                                : 'Done'
                              : isUrdu
                              ? 'ڈومین تبدیل کریں'
                              : 'Edit Domain'}
                          </button>
                        </div>
                        <div dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400 break-all">
                          {counterUploadUrl}
                        </div>
                        {(qrBranding.logoDataUrl || qrBranding.disclaimerText.trim()) && (
                          <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                            {qrBranding.logoDataUrl
                              ? isUrdu
                                ? 'کسٹم لوگو فعال'
                                : 'Logo embedded'
                              : ''}
                            {qrBranding.logoDataUrl && qrBranding.disclaimerText.trim() ? ' · ' : ''}
                            {qrBranding.disclaimerText.trim()
                              ? isUrdu
                                ? 'قانونی ڈسکلیمر شامل'
                                : 'Legal disclaimer active'
                              : ''}
                          </div>
                        )}
                      </div>
                    </div>

                    {/ais-dev-|localhost|127\.0\.0\.1/i.test(counterUploadUrl) && (
                      <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2 leading-relaxed">
                        <span className="flex-1 min-w-[200px]">
                          {isUrdu
                            ? 'نوٹ: موبائل کیمرہ سے QR اسکین کرنے کے لیے ایپ کو Publish / Share کر کے پبلک لنک "ڈومین تبدیل کریں" میں لگائیں۔ ابھی ٹیسٹ کرنے کے لیے نیچے سے فائل اپ لوڈ کریں یا کسٹمر ویو کھولیں۔'
                            : 'Note: External phone cameras cannot open private preview links (ais-dev/localhost). Publish/Share the app and set your public link in "Edit Domain", or test right here using the upload form.'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSimulatorLayout('customer')}
                          className="px-2.5 py-1 rounded-md bg-amber-600 hover:bg-amber-500 text-white font-bold whitespace-nowrap shrink-0"
                        >
                          {isUrdu ? 'کسٹمر اسکین ٹیسٹ' : 'Test Customer View'}
                        </button>
                      </div>
                    )}

                    {editingBaseUrl && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                          {isUrdu
                            ? 'پبلک ڈومین / شیئرڈ URL (اگر فون سے مختلف لنک پر اسکین کروانا ہو):'
                            : 'Public Counter Base URL (for external phone scans):'}
                        </label>
                        <input
                          type="url"
                          dir="ltr"
                          value={customBaseUrl}
                          onChange={(e) => setCustomBaseUrl(e.target.value)}
                          placeholder="https://your-public-domain.com"
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-mono"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => {
                          setQrCustomizeOpen((v) => !v);
                          setQrPresetsOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          qrCustomizeOpen
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <Palette className={`w-3.5 h-3.5 ${qrCustomizeOpen ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'}`} />
                        <span>{isUrdu ? 'لوگو و ڈسکلیمر کسٹمائز' : 'Customize QR'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setQrPresetsOpen((v) => !v);
                          setQrCustomizeOpen(false);
                        }}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                          qrPresetsOpen
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${qrPresetsOpen ? 'text-white' : 'text-emerald-700 dark:text-emerald-400'}`} />
                        <span>
                          {isUrdu
                            ? `اسٹائل پری سیٹس${qrStylePresets.length > 0 ? ` (${qrStylePresets.length})` : ''}`
                            : `Style Presets${qrStylePresets.length > 0 ? ` (${qrStylePresets.length})` : ''}`}
                        </span>
                      </button>
                      {qrDataUrl && (
                        <>
                          <a
                            href={qrDataUrl}
                            download={`qr-${shopCode || 'counter'}.png`}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span>{isUrdu ? 'PNG ڈاؤن لوڈ' : 'Download PNG'}</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleDownloadQrPdf}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                            <span>{isUrdu ? 'PDF ڈاؤن لوڈ' : 'Download PDF'}</span>
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setLivePreviewOpen(true)}
                        className="px-2.5 py-1.5 rounded-lg border border-emerald-700/40 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span>{isUrdu ? 'لائیو پری ویو' : 'Live Preview'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStandeeModalOpen(true)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Printer className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        <span>{isUrdu ? 'اسٹینڈی پوسٹر پرنٹ' : 'Print Standee'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyCounterUrl}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        {copiedUrl ? (
                          <Check className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                        )}
                        <span>{copiedUrl ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'لنک کاپی' : 'Copy Link'}</span>
                      </button>
                      {isCounterOperator && (
                        <>
                          <button
                            type="button"
                            onClick={handleToggleShopActive}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                              shopConfig.isActive !== false
                                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                                : 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                            }`}
                          >
                            <Power className="w-3.5 h-3.5" />
                            <span>
                              {shopConfig.isActive !== false
                                ? isUrdu
                                  ? 'QR فعال ہے'
                                  : 'QR Active'
                                : isUrdu
                                ? 'QR بند ہے'
                                : 'QR Inactive'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={handleRegenerateQr}
                            className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                            title={isUrdu ? 'نیا QR جاری کریں (پرانا منسوخ)' : 'Regenerate QR (invalidates old QR)'}
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>{isUrdu ? 'نیا QR بنائیں' : 'Regenerate QR'}</span>
                          </button>
                        </>
                      )}
                    </div>

                    {qrCustomizeOpen && (
                      <div className="pt-2">
                        <QrCustomizationPanel
                          isUrdu={isUrdu}
                          branding={qrBranding}
                          onChange={handleQrBrandingChange}
                          onSaveToServer={handleSaveQrBranding}
                          onOpenLivePreview={() => setLivePreviewOpen(true)}
                          saving={savingBranding}
                          savedNotice={brandingSavedNotice}
                          compact
                        />
                      </div>
                    )}

                    {qrPresetsOpen && (
                      <div className="pt-2">
                        <QrStylePresetsPanel
                          isUrdu={isUrdu}
                          branding={qrBranding}
                          savedPresets={qrStylePresets}
                          onApplyPreset={handleApplyQrStylePreset}
                          onSavePreset={handleSaveQrStylePreset}
                          onUpdatePreset={handleUpdateQrStylePreset}
                          onDeletePreset={handleDeleteQrStylePreset}
                          onOpenLivePreview={() => setLivePreviewOpen(true)}
                          saving={savingBranding}
                          compact
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Prominent Smart Document Scanner Banner (Page Clean & Crooked Page Straightener) */}
                <button
                  type="button"
                  onClick={() => {
                    setScannerTargetMode('upload');
                    setEditingPendingFileId(null);
                    setScannerInitialImageUrl(null);
                    setScannerInitialFile(null);
                    setScannerOpen(true);
                  }}
                  className="w-full p-3.5 rounded-xl bg-gradient-to-r from-emerald-800 to-emerald-700 hover:from-emerald-700 hover:to-emerald-600 text-white shadow-sm transition-all flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                      <ScanLine className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-extrabold leading-tight">
                        {isUrdu
                          ? 'اسمارٹ اسکینر: خودکار کونے، سیدھا صفحہ اور شور ختم کریں'
                          : 'Smart Scanner: Auto Edge-Detect, Deskew & Noise Removal'}
                      </div>
                      <div className="text-[11px] text-emerald-100 mt-0.5 truncate">
                        {isUrdu
                          ? 'کیمرہ یا گیلری سے تصویر لیں — خودکار کنارے، ٹیڑھا پن سیدھا اور سائے و شور ختم کر کے صاف A4 PDF بنائیں'
                          : 'Capture or upload photo — auto edge-detect, perspective deskew, shadow & noise removal to clean A4 PDF'}
                      </div>
                    </div>
                  </div>
                  <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                </button>

                {shopConfig.isActive === false && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {isUrdu
                        ? 'یہ پرنٹنگ کاؤنٹر فی الحال بند ہے۔ براہ کرم آفس آپریٹر سے رابطہ کریں۔'
                        : 'This counter QR is currently paused by the office administrator.'}
                    </span>
                  </div>
                )}

                {/* Upload Mode Toggle: Multi-Files OR Quick Text Note */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setUploadMode('files')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      uploadMode === 'files'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{isUrdu ? 'PDF / Word / تصاویر اپ لوڈ' : 'Upload PDF / Word / Photos'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode('text')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      uploadMode === 'text'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <TypeIcon className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{isUrdu ? 'فوری ٹیکسٹ پرنٹ' : 'Quick Text Note'}</span>
                  </button>
                </div>

                <form onSubmit={handleSubmitPrintJob} className="space-y-4">
                  {uploadMode === 'files' ? (
                    <div className="space-y-2.5">
                      {/* Automatic Edge-Detect, Deskew & Denoise on Photo Upload Bar */}
                      <div className="px-3 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <label className="inline-flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-200 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={autoCleanOnUpload}
                            onChange={(e) => setAutoCleanOnUpload(e.target.checked)}
                            className="w-3.5 h-3.5 accent-emerald-700 rounded cursor-pointer"
                          />
                          <Wand2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <span>
                            {isUrdu
                              ? 'اپ لوڈ پر تصاویر کے کونے، ٹیڑھا پن اور سائے/شور خودکار صاف کریں'
                              : 'Auto edge-detect, deskew & remove background noise on photo upload'}
                          </span>
                        </label>

                        {pendingFiles.some((f) => f.type.startsWith('image/') && f.rawFile && !f.autoCleaned) && (
                          <button
                            type="button"
                            disabled={batchAutoCleaning}
                            onClick={() => void handleBatchAutoCleanAllPending()}
                            className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                          >
                            {batchAutoCleaning ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Sparkles className="w-3 h-3" />
                            )}
                            <span>{isUrdu ? 'سب تصاویر خودکار صاف کریں' : 'Auto-Clean All Photos'}</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <label className="flex-1 min-w-[180px] cursor-pointer px-3.5 py-3 rounded-xl border border-dashed border-emerald-500/70 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-2 transition-colors">
                          {batchAutoCleaning ? (
                            <RefreshCw className="w-4 h-4 shrink-0 animate-spin" />
                          ) : (
                            <Upload className="w-4 h-4 shrink-0" />
                          )}
                          <span className="truncate">
                            {batchAutoCleaning
                              ? isUrdu
                                ? 'خودکار کنارے، ڈیسکیو اور شور کی صفائی جاری ہے...'
                                : 'Auto edge-detecting, deskewing & cleaning photos...'
                              : pendingFiles.length > 0
                              ? isUrdu
                                ? `${pendingFiles.length} فائلیں منتخب — مزید شامل کریں`
                                : `${pendingFiles.length} file(s) selected — add more`
                              : isUrdu
                              ? 'فائلیں منتخب کریں (PDF / Word / JPG / PNG)'
                              : 'Choose PDF / Word (.docx) / Images'}
                          </span>
                          <input
                            type="file"
                            multiple
                            accept=".pdf,.doc,.docx,image/*,.txt"
                            onChange={handleCustomerFilesSelect}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      {pendingFiles.length > 0 && (
                        <div className="space-y-1.5">
                          {pendingFiles.map((f) => (
                            <div
                              key={f.id}
                              className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <FileText className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                                <span className="truncate font-medium">{f.name}</span>
                                <span dir="ltr" className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums">
                                  {f.sizeKb} KB
                                </span>
                                {f.autoCleaned && (
                                  <span
                                    dir="ltr"
                                    className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 text-[10px] font-mono font-bold shrink-0 tabular-nums"
                                  >
                                    {f.autoCleanMeta
                                      ? `Clean · ${f.autoCleanMeta.edgePct}%${
                                          f.autoCleanMeta.deskewDeg !== 0
                                            ? ` · ${f.autoCleanMeta.deskewDeg > 0 ? '+' : ''}${f.autoCleanMeta.deskewDeg}°`
                                            : ''
                                        }`
                                      : isUrdu
                                      ? 'صاف شدہ'
                                      : 'Cleaned'}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {f.type.startsWith('image/') && f.rawFile && (
                                  <>
                                    {f.autoCleaned && f.originalRawFile ? (
                                      <button
                                        type="button"
                                        onClick={() => void handleRevertPendingFile(f)}
                                        className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-600"
                                        title={isUrdu ? 'اصل تصویر واپس لائیں' : 'Revert to original photo'}
                                      >
                                        <RotateCcw className="w-2.5 h-2.5" />
                                        <span>{isUrdu ? 'اصل' : 'Revert'}</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={autoCleaningFileId === f.id}
                                        onClick={() => void handleQuickAutoCleanPendingFile(f)}
                                        className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                                        title={
                                          isUrdu
                                            ? 'ایک کلک میں خودکار کونے، سیدھا پن اور سائے/شور ختم کریں'
                                            : '1-Click Auto Edge-Detect, Deskew & Noise Removal'
                                        }
                                      >
                                        {autoCleaningFileId === f.id ? (
                                          <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                                        ) : (
                                          <Sparkles className="w-2.5 h-2.5" />
                                        )}
                                        <span>{isUrdu ? 'خودکار صاف' : 'Auto-Clean'}</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setScannerTargetMode('upload');
                                        setEditingPendingFileId(f.id);
                                        setScannerInitialImageUrl(null);
                                        setScannerInitialFile(f.originalRawFile || f.rawFile || null);
                                        setScannerOpen(true);
                                      }}
                                      className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold cursor-pointer"
                                      title={isUrdu ? 'دستی کونے اور صفائی ایڈیٹر کھولیں' : 'Open Manual Scanner Editor'}
                                    >
                                      {isUrdu ? 'اسکین ایڈیٹر' : 'Edit Scan'}
                                    </button>
                                  </>
                                )}
                                {f.localPreviewUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setPendingPreviewFile(f)}
                                    className="p-1 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 rounded cursor-pointer"
                                    title={isUrdu ? 'پری ویو دیکھیں' : 'Preview before printing'}
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleRemovePendingFile(f.id)}
                                  className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                                  aria-label="Remove file"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={quickTextTitle}
                        onChange={(e) => setQuickTextTitle(e.target.value)}
                        placeholder={isUrdu ? 'عنوان (مثلاً شناختی کارڈ / درخواست نوٹ)' : 'Note Title (optional, e.g., Application Slip)'}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                      <textarea
                        rows={4}
                        value={quickTextBody}
                        onChange={(e) => setQuickTextBody(e.target.value)}
                        placeholder={
                          isUrdu
                            ? 'یہاں کوئی تحریر، شناختی کارڈ نمبر، واٹس ایپ میسج یا ہدایت پیسٹ کریں جو کاؤنٹر پر پرنٹ کروانی ہے...'
                            : 'Paste text, WhatsApp message, roll number, or instructions to print as a clean document...'
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-y"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'گاہک کا نام' : 'Customer Name'}
                      </label>
                      <input
                        type="text"
                        value={custName}
                        onChange={(e) => setCustName(e.target.value)}
                        placeholder={isUrdu ? 'اختیاری نام' : 'Optional name'}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'کاپیاں' : 'Copies'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={copies}
                        onChange={(e) => setCopies(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'تخمینی صفحات' : 'Est. Pages'}
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={pageCountEstimate}
                        onChange={(e) =>
                          setPageCountEstimate(Math.max(1, Math.min(500, Number(e.target.value) || 1)))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'پیپر سائز' : 'Paper Size'}
                      </label>
                      <select
                        value={paperSize}
                        onChange={(e) => setPaperSize(e.target.value as PrintPaperSize)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        <option value="A4">A4</option>
                        {shopConfig.supportsA3 !== false && <option value="A3">A3</option>}
                        <option value="Legal">Legal</option>
                        <option value="Letter">Letter</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'رنگ' : 'Color'}
                      </label>
                      <select
                        value={colorMode}
                        onChange={(e) => setColorMode(e.target.value as 'bw' | 'color')}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        <option value="bw">B&amp;W (PKR {getRateForSelection(shopConfig, paperSize, 'bw')})</option>
                        {shopConfig.supportsColor !== false && (
                          <option value="color">
                            Color (PKR {getRateForSelection(shopConfig, paperSize, 'color')})
                          </option>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'سائیڈ' : 'Sides'}
                      </label>
                      <select
                        value={duplex}
                        onChange={(e) => setDuplex(e.target.value as 'single' | 'double')}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        <option value="single">{isUrdu ? 'سنگل سائیڈ' : 'Single-sided'}</option>
                        {shopConfig.supportsDuplex !== false && (
                          <option value="double">
                            {isUrdu ? 'ڈبل سائیڈ' : 'Double-sided'} (-
                            {shopConfig.rateCard?.doubleSidedDiscountPct ?? shopConfig.duplexDiscountPct}%)
                          </option>
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        {isUrdu ? 'صفحات کی رینج' : 'Page Range'}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={pageRange}
                        onChange={(e) => setPageRange(e.target.value)}
                        placeholder="All or 1-4"
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                      />
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
                        <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{isUrdu ? 'ادائیگی کا طریقہ منتخب کریں' : 'Select Payment Method'}</span>
                      </span>
                      <span dir="ltr" className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        PKR {estimatedCustomerCostPkr.toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {(
                        [
                          { id: 'cash', ur: 'کاؤنٹر پر نقد', en: 'Cash at Counter' },
                          { id: 'jazzcash', ur: 'JazzCash', en: 'JazzCash' },
                          { id: 'easypaisa', ur: 'Easypaisa', en: 'Easypaisa' },
                          { id: 'bank_transfer', ur: 'بینک ٹرانسفر', en: 'Bank Transfer' },
                        ] as Array<{ id: PrintPaymentMethod; ur: string; en: string }>
                      ).map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            paymentMethod === pm.id
                              ? 'bg-emerald-700 text-white border-emerald-700'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isUrdu ? pm.ur : pm.en}
                        </button>
                      ))}
                    </div>

                    {paymentMethod !== 'cash' && (
                      <div className="space-y-1.5 pt-1 text-[11px]">
                        <div className="text-slate-600 dark:text-slate-300">
                          {paymentMethod === 'jazzcash' && shopConfig.paymentConfig?.jazzcashNumber && (
                            <span>JazzCash: <strong className="font-mono">{shopConfig.paymentConfig.jazzcashNumber}</strong></span>
                          )}
                          {paymentMethod === 'easypaisa' && shopConfig.paymentConfig?.easypaisaNumber && (
                            <span>Easypaisa: <strong className="font-mono">{shopConfig.paymentConfig.easypaisaNumber}</strong></span>
                          )}
                          {paymentMethod === 'bank_transfer' && shopConfig.paymentConfig?.bankAccountNumber && (
                            <span>Bank: <strong className="font-mono">{shopConfig.paymentConfig.bankAccountNumber}</strong></span>
                          )}
                          <span className="block text-[10px] text-amber-700 dark:text-amber-400 mt-0.5">
                            {isUrdu
                              ? 'ادائیگی کی تصدیق کاؤنٹر / سرور پر ہونے کے بعد پرنٹ شروع ہوگا۔'
                              : 'Digital transfer is verified by the counter/server before automatic printing begins.'}
                          </span>
                        </div>
                        <input
                          type="text"
                          dir="ltr"
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          placeholder={isUrdu ? 'ٹرانزیکشن آئی ڈی / TID (اختیاری)' : 'Transaction ID / TID (optional)'}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      value={custNotes}
                      onChange={(e) => setCustNotes(e.target.value)}
                      placeholder={
                        isUrdu
                          ? 'پرنٹ ہدایات (مثلاً 80 گرام پیپر یا صرف پہلا صفحہ)'
                          : 'Optional note for shop operator (e.g., glossy paper or back-to-back)'
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>

                  {uploadNotice && (
                    <div
                      className={`p-3 rounded-xl border text-xs font-medium ${
                        uploadNotice.type === 'success'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                          : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                      }`}
                    >
                      {uploadNotice.text}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submittingJob || shopConfig.isActive === false}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {submittingJob
                        ? isUrdu
                          ? 'بھیجا جا رہا ہے...'
                          : 'Uploading to Queue...'
                        : isUrdu
                        ? `پرنٹ آرڈر جمع کروائیں (PKR ${estimatedCustomerCostPkr.toLocaleString()})`
                        : `Submit Print Job (PKR ${estimatedCustomerCostPkr.toLocaleString()})`}
                    </span>
                  </button>
                </form>

                {/* Customer Own Submitted Receipt & Live 7-Stage Status Tracker */}
                {mySubmittedJobs.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {isUrdu ? 'آپ کے بھیجے گئے پرنٹ ٹوکنز (لائیو اسٹیٹس):' : 'Your Submitted Jobs (Live Status):'}
                    </div>
                    <div className="space-y-2">
                      {mySubmittedJobs.map((mine) => {
                        const badge = getJobStatusLabel(mine.status, isUrdu);
                        return (
                          <div
                            key={mine.id}
                            className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span dir="ltr" className="font-mono font-extrabold text-emerald-800 dark:text-emerald-300 tabular-nums">
                                  {mine.token}
                                </span>
                                {shopConfig.requirePickupPin && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span dir="ltr" className="font-mono font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                                      PIN: {mine.pickupPin}
                                    </span>
                                  </>
                                )}
                              </div>
                              <div className="truncate text-[11px] text-slate-600 dark:text-slate-300">
                                {mine.fileName} · {mine.paperSize} · PKR {mine.estimatedCostPkr}
                              </div>
                            </div>
                            <div className="text-end shrink-0 space-y-0.5">
                              <div className={`font-bold text-[11px] ${badge.tone}`}>{badge.text}</div>
                              <div dir="ltr" className="font-mono text-[10px] text-amber-700 dark:text-amber-400 tabular-nums">
                                {formatCountdown(mine.expiresAtMs)}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* RIGHT PANEL: SHOP COUNTER DASHBOARD (hidden if locked in Customer Phone QR view) */}
            {(simulatorLayout === 'split' || simulatorLayout === 'shop') && !lockedCustomerMode && (
              <div
                className={`${
                  simulatorLayout === 'split' ? 'lg:col-span-7' : ''
                } bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4`}
              >
                <div className="space-y-4">
                  {/* Counter Header + Audio Chime + Refresh + Purge Printed */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        {isUrdu ? 'شاپ کاؤنٹر ڈیش بورڈ' : 'Shop Counter Dashboard'}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                        {isUrdu ? 'موصول شدہ پرنٹ جابز' : 'Incoming Print Queue'} ({printQueue.length})
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSoundEnabled((s) => !s)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                          soundEnabled
                            ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
                        }`}
                        title={isUrdu ? 'نئی فائل کی آواز آن/آف' : 'Toggle new job audio chime'}
                      >
                        {soundEnabled ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
                        <span>{soundEnabled ? (isUrdu ? 'گھنٹی آن' : 'Chime On') : isUrdu ? 'میوٹ' : 'Muted'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fetchShopQueue(sanitizeShopCodeInput(shopCode), false)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${queueLoading ? 'animate-spin' : ''}`} />
                        <span>{isUrdu ? 'تازہ کریں' : 'Refresh'}</span>
                      </button>

                      {printQueue.some((j) => j.status === 'printed') && (
                        <button
                          type="button"
                          onClick={handlePurgeAllPrinted}
                          className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-[11px] font-semibold whitespace-nowrap"
                        >
                          {isUrdu ? 'پرنٹ شدہ صاف کریں' : 'Purge Printed'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Filter Tabs & Token Search */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg self-start">
                      {(
                        [
                          { id: 'all', en: 'All', ur: 'سب' },
                          { id: 'queued', en: 'Waiting', ur: 'باقی' },
                          { id: 'printed', en: 'Printed', ur: 'مکمل' },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setQueueFilter(f.id)}
                          className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                            queueFilter === f.id
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {isUrdu ? f.ur : f.en}
                        </button>
                      ))}
                    </div>

                    <div className="relative flex-1 sm:max-w-xs">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={queueSearch}
                        onChange={(e) => setQueueSearch(e.target.value)}
                        placeholder={isUrdu ? 'ٹوکن، نام یا پن تلاش کریں...' : 'Search token, name, or PIN...'}
                        className="w-full ps-8 pe-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                    </div>
                  </div>

                  {!queueSyncOnline && (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
                      <span>
                        {isUrdu
                          ? 'پرنٹ قطار سرور سے عارضی طور پر منقطع ہے — دوبارہ کوشش کریں۔'
                          : 'Could not load the latest print queue. Tap Refresh to retry.'}
                      </span>
                      <button
                        type="button"
                        onClick={() => fetchShopQueue(sanitizeShopCodeInput(shopCode), false)}
                        className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold whitespace-nowrap"
                      >
                        {isUrdu ? 'دوبارہ کوشش' : 'Retry'}
                      </button>
                    </div>
                  )}

                  {/* Queue Items List */}
                  {filteredQueue.length === 0 ? (
                    <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
                      <Printer className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" />
                      <div>
                        {isUrdu
                          ? 'اس فلٹر میں کوئی جاب موجود نہیں۔ QR اسکین یا فائل اپ لوڈ کر کے ٹیسٹ کریں۔'
                          : 'No jobs match this view. Scan the QR or upload a file to see it appear live.'}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredQueue.map((job) => (
                        <div
                          key={job.id}
                          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span dir="ltr" className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                {job.token}
                              </span>
                              {shopConfig.requirePickupPin && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span dir="ltr" className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                                    PIN {job.pickupPin}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="font-bold text-slate-900 dark:text-white truncate">{job.fileName}</span>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                                {job.fileSizeKb} KB
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <span>{job.customerName}</span>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono tabular-nums">
                                {job.copies}x · {job.pageRange} · {job.colorMode.toUpperCase()} · {job.duplex} · {job.paperSize}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                                PKR {job.estimatedCostPkr}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span dir="ltr" className="font-mono text-amber-700 dark:text-amber-400 tabular-nums">
                                {isUrdu ? 'حذف:' : 'Purge in'} {formatCountdown(job.expiresAtMs)}
                              </span>
                            </div>
                            {job.notes && (
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                {isUrdu ? 'ہدایت:' : 'Note:'} {job.notes}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {job.paymentStatus !== 'confirmed' && job.status !== 'completed' && job.status !== 'printed' && (
                              <button
                                type="button"
                                onClick={() => handleConfirmJobPayment(job.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                                title={isUrdu ? 'ادائیگی تصدیق کر کے پرنٹ قطار میں بھیجیں' : 'Confirm payment & release to print queue'}
                              >
                                <Banknote className="w-3.5 h-3.5" />
                                <span>{isUrdu ? 'ادائیگی تصدیق' : 'Confirm Pay'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setPreviewRotation(0);
                                setPreviewJob(job);
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                              title={isUrdu ? 'فائل دیکھیں اور پرنٹ کریں' : 'Preview & Print Job'}
                            >
                              <Eye className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                              <span>{isUrdu ? 'پری ویو و پرنٹ' : 'Preview & Print'}</span>
                            </button>
                            {job.status !== 'printed' && job.status !== 'completed' ? (
                              <button
                                type="button"
                                onClick={() => handleMarkPrinted(job.id)}
                                className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{isUrdu ? 'مکمل' : 'Completed'}</span>
                              </button>
                            ) : (
                              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 px-2">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>{isUrdu ? 'پرنٹ مکمل' : 'Completed'}</span>
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => handlePurgeJob(job.id)}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                              title="Delete File Immediately"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{isUrdu ? 'حذف' : 'Purge'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {isUrdu
                      ? `لائیو سرور قطار فعال · خودکار حذف شدہ فائلیں: ${totalAutoPurgedCount}`
                      : `Express Server Queue Sync Active · Auto-Purged Jobs: ${totalAutoPurgedCount}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('setup-api')}
                    className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline whitespace-nowrap"
                  >
                    {isUrdu ? 'ونڈوز ایجنٹ اسکرپٹ و API دیکھیں' : 'Download Windows Agent Script & API'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 3: SETUP GUIDE & WINDOWS PRINT AGENT API                        */}
      {/* =================================================================== */}
      {activeTab === 'setup-api' && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'شاپ سیٹ اپ گائیڈ اور ونڈوز پرنٹ ایجنٹ API' : 'Shop Setup Guide & Windows Print Agent API'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {isUrdu
                  ? 'حقیقی سرور API endpoints اور ونڈوز پرنٹر ایجنٹ (Python) جو ابھی کام کر رہے ہیں۔'
                  : 'Live backend endpoints + ready-to-run Windows companion script wired to your counter code.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadPythonAgent}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap self-start"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'print_agent.py ڈاؤن لوڈ کریں' : 'Download print_agent.py'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                step: 'Step 01',
                title: isUrdu ? 'شاپ اکاؤنٹ اور QR اسٹینڈی بنائیں' : 'Register Shop & Print Counter QR',
                desc: isUrdu
                  ? 'دکان کا نام، فی صفحہ ریٹ (PKR) اور آٹو ڈیلیٹ ٹائمر سیٹ کر کے کاؤنٹر پر A4 اسٹینڈی رکھیں۔'
                  : 'Configure counter name, per-page PKR rates, and retention timer, then print your A4 counter standee.',
              },
              {
                step: 'Step 02',
                title: isUrdu ? 'ونڈوز پرنٹ ایجنٹ چلائیں (Python)' : 'Run Windows Print Agent Script',
                desc: isUrdu
                  ? 'اوپر دیے گئے بٹن سے print_agent.py ڈاؤن لوڈ کر کے شاپ پی سی پر چلائیں تاکہ آنے والی فائلیں خودکار پرنٹر پر جائیں۔'
                  : 'Run the downloaded Python companion script on Windows PC to auto-poll /api/agent/queue and trigger printing.',
              },
              {
                step: 'Step 03',
                title: isUrdu ? 'آٹو ڈیلیٹ کرون جاب (15 سیکنڈ وقفہ)' : 'Automatic Server TTL Purge Cron',
                desc: isUrdu
                  ? 'سرور ہر 15 سیکنڈ بعد میعاد ختم ہونے والی فائلیں اور بفر میموری خودکار صاف کر دیتا ہے۔'
                  : 'Background cleanup sweeps expired documents every 15 seconds according to 15/30/60 minute shop settings.',
              },
              {
                step: 'Step 04',
                title: isUrdu ? 'پک اپ پن و ادائیگی کنٹرول' : 'Pickup PIN & Payment Readiness',
                desc: isUrdu
                  ? 'ہر گاہک کو خفیہ 4 ہندسوں کا پن اور اندازاً PKR بل ملتا ہے، جبکہ پلان ادائیگیاں JazzCash/Easypaisa/Razorpay سے منسلک ہیں۔'
                  : 'Customers receive a 4-digit release PIN and estimated PKR bill, with subscription hooks ready for local gateways.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div dir="ltr" className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {s.step}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>

          {settingsNotice && (
            <div
              className={`px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-3 ${
                settingsNotice.type === 'success'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              }`}
            >
              <span>{settingsNotice.text}</span>
              <button
                type="button"
                onClick={() => setSettingsNotice(null)}
                className="p-0.5 rounded hover:bg-black/5 dark:hover:bg-white/10"
                aria-label="Dismiss notice"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Live Shop API Key Box */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {isUrdu ? `شاپ ${shopCode} کا لائیو ایجنٹ API Key:` : `Live Agent Bearer Key for ${shopCode}:`}
              </div>
              <div dir="ltr" className="font-mono text-xs text-emerald-700 dark:text-emerald-400 break-all">
                {shopConfig.agentApiKey ||
                  (isUrdu
                    ? 'ایجنٹ API Key دیکھنے کے لیے ایڈمن یا وینڈر اکاؤنٹ سے لاگ اِن کریں۔'
                    : 'Sign in as an Administrator or Vendor account to reveal your live Print Agent Bearer Key.')}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={!shopConfig.agentApiKey}
                onClick={async () => {
                  if (!shopConfig.agentApiKey) return;
                  const ok = await copyTextSafely(shopConfig.agentApiKey);
                  if (ok) {
                    setCopiedKey(true);
                    setTimeout(() => setCopiedKey(false), 1800);
                  }
                }}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 disabled:opacity-50 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کی کاپی' : 'Copy Key'}</span>
              </button>
              <button
                type="button"
                onClick={handleRegenerateAgentKey}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                {isUrdu ? 'نئی کی بنائیں' : 'Rotate Key'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950 text-slate-100 p-6 space-y-4 border border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
                <Terminal className="w-4 h-4" />
                <span>Live Server API Specification</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-slate-400">Bearer Token Auth</span>
                <button
                  type="button"
                  onClick={async () => {
                    const spec = `GET /api/agent/queue?shopCode=${shopCode}\nHeader: Authorization: Bearer ${shopConfig.agentApiKey || '<YOUR_AGENT_KEY>'}\nPOST /api/agent/ack\nDELETE /api/agent/purge/:jobId`;
                    const ok = await copyTextSafely(spec);
                    if (ok) {
                      setCopiedApi(true);
                      setTimeout(() => setCopiedApi(false), 1800);
                    }
                  }}
                  className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  {copiedApi ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedApi ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <pre dir="ltr" className="text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed">
{`GET    /api/agent/queue?shopCode=${shopCode}
       Header: Authorization: Bearer ${shopConfig.agentApiKey || '<YOUR_AGENT_KEY>'}
       -> Returns active queued jobs with downloadable fileUrl & print specs

GET    /api/qr-print/jobs/:jobId/file
       -> Streams uploaded PDF, image, or text document directly

POST   /api/agent/ack
       -> Body: { "jobId": "job-...", "status": "printed", "printerName": "HP LaserJet" }

DELETE /api/agent/purge/:jobId
       -> Immediately wipes stored file buffer post-print`}
            </pre>
            <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Desktop Agent polls every 3–5s over HTTPS with Shop API Key</span>
              </div>
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>15-second server sweep deletes expired buffers cleanly</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 4: PARTNER / WHITE-LABEL, ABOUT & CONTACT                       */}
      {/* =================================================================== */}
      {activeTab === 'partner-contact' && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'پارٹنر، وائٹ لیبل اور رابطہ' : 'White-Label Partner Program & Contact'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'مجاہد ایوب انٹرپرائزز کا QR پرنٹ نظام پرنٹ شاپس، وثیقہ نویس چیمبرز اور ری سیلر پارٹنرز کو اپنے مقامی نام اور رابطے کے تحت تیز رفتار کاؤنٹر ورک فلو چلانے کی سہولت دیتا ہے۔'
                  : 'Built by Mujahid Ayub Enterprises to help print centers, documentation desks, and regional resellers launch contactless counter QR printing under their own brand.'}
              </p>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'براہ راست رابطہ' : 'Direct Contact'}
                </div>
                {contactPhone && (
                  <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                    <Phone className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{contactPhone}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <Mail className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{contactEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                  <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{contactAddress}</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isUrdu ? 'پارٹنر یا شاپ انکوائری فارم' : 'Partner & Shop Inquiry'}
              </h3>

              {partnerSent ? (
                <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
                  <CheckCircle2 className="w-7 h-7 text-emerald-700 mx-auto" />
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {isUrdu ? 'درخواست موصول ہو گئی!' : 'Inquiry Recorded'}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {isUrdu
                      ? 'آپ کی انکوائری محفوظ کر لی گئی ہے۔ ہماری ٹیم جلد رابطہ کرے گی۔'
                      : 'Thank you. Your inquiry details have been captured for follow-up.'}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setPartnerSent(true);
                  }}
                  className="space-y-3"
                >
                  <input
                    type="text"
                    required
                    value={partnerForm.name}
                    onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                    placeholder={isUrdu ? 'مکمل نام' : 'Full Name'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="tel"
                      required
                      value={partnerForm.phone}
                      onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })}
                      placeholder={isUrdu ? 'واٹس ایپ / فون' : 'Phone / WhatsApp'}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                    <input
                      type="text"
                      required
                      value={partnerForm.city}
                      onChange={(e) => setPartnerForm({ ...partnerForm, city: e.target.value })}
                      placeholder={isUrdu ? 'شہر' : 'City'}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                  <select
                    value={partnerForm.shopsCount}
                    onChange={(e) => setPartnerForm({ ...partnerForm, shopsCount: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    <option value="1-5 Shops">1-5 Counters / Shops</option>
                    <option value="6-25 Shops">6-25 Regional Reseller</option>
                    <option value="White-Label">Full White-Label Deployment</option>
                  </select>
                  <textarea
                    rows={3}
                    value={partnerForm.notes}
                    onChange={(e) => setPartnerForm({ ...partnerForm, notes: e.target.value })}
                    placeholder={isUrdu ? 'اپنی ضروریات لکھیں...' : 'Tell us about your shop or white-label needs...'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                  >
                    {isUrdu ? 'انکوائری ارسال کریں' : 'Submit Inquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 5: LEGAL PAGES                                                  */}
      {/* =================================================================== */}
      {activeTab === 'legal' && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-950 dark:text-amber-200">
            <strong>{isUrdu ? 'اہم نوٹ:' : 'Legal Review Notice:'}</strong>{' '}
            {isUrdu
              ? 'نیچے دیا گیا قانونی متن موجودہ سسٹم کے عملی رویے پر مبنی ہے۔ لائیو کمرشل لانچ سے پہلے کسی مستند وکیل سے حتمی تصدیق ضرور کروائیں۔'
              : 'The drafts below reflect actual system behavior (session retention & purge behavior). Have qualified legal counsel review these pages before public commercial launch.'}
          </div>

          <div className="space-y-5">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-emerald-700" />
                <span>{isUrdu ? 'پرائیویسی اور خودکار اخراج پالیسی' : 'Privacy & File Retention Policy'}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'گاہکوں کی اپ لوڈ کردہ دستاویزات صرف منتخب کاؤنٹر پر پرنٹ نکالنے کے مقصد کے لیے سرور کی عارضی میموری میں محفوظ کی جاتی ہیں۔ مقررہ وقت (15، 30 یا 60 منٹ) مکمل ہونے یا دکاندار کے Purge بٹن دبانے پر فائل فوراً حذف ہو جاتی ہے۔'
                  : 'Files uploaded via a shop QR link are processed strictly in transient server memory for counter printing. Files are automatically purged every 15s upon expiration of the selected retention timer (15, 30, or 60 minutes) or upon manual purge.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-700" />
                <span>{isUrdu ? 'شرائطِ استعمال و ذمہ داری' : 'Terms of Service & Print Liability'}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'دکاندار پرنٹ سے پہلے کاغذ کے سائز، کاپیز اور کسٹمر کے پک اپ پن کی تصدیق کا خود ذمہ دار ہے، جبکہ گاہک صرف قانونی و مجاز دستاویزات اپ لوڈ کرنے کا پابند ہے۔'
                  : 'Customers certify they hold the right to reproduce uploaded files. Shops manage physical paper stock, per-page pricing, and PIN verification at release independently.'}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                <span>{isUrdu ? 'ری فنڈ و سبسکرپشن پالیسی' : 'Subscription & Refund Terms'}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'ماہانہ یا سالانہ شاپ پلانز کی تفصیل، ٹرائل مدت اور ری فنڈ شرائط دکان کی ادائیگی رسید اور آپ کے حتمی کمرشل معاہدے کے مطابق لاگو ہوں گی۔'
                  : 'Shop subscription billing cycles, upgrade credits, and cancellation/refund eligibility follow your finalized invoice terms and gateway settlement rules.'}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* DEMO & PLAN INQUIRY MODAL                                           */}
      {/* =================================================================== */}
      {inquiryOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          onClick={() => setInquiryOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{inquiryTopic}</div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {isUrdu ? 'شاپ ڈیمو / انکوائری فارم' : 'Schedule Shop Demo & Setup'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInquiryOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inqSubmitted ? (
              <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-700 mx-auto" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'درخواست محفوظ ہو گئی' : 'Demo Request Confirmed'}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {isUrdu
                    ? `شکریہ ${inqName}۔ آپ کی تفصیلات (${inquiryTopic}) موصول ہو گئی ہیں۔`
                    : `Thanks ${inqName}. Your inquiry for ${inquiryTopic} is logged for ${inqPhone}.`}
                </p>
                <button
                  type="button"
                  onClick={() => setInquiryOpen(false)}
                  className="mt-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold"
                >
                  {isUrdu ? 'بند کریں' : 'Close'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3">
                <input
                  type="text"
                  required
                  value={inqName}
                  onChange={(e) => setInqName(e.target.value)}
                  placeholder={isUrdu ? 'آپ کا نام' : 'Your Full Name'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
                <input
                  type="text"
                  value={inqShop}
                  onChange={(e) => setInqShop(e.target.value)}
                  placeholder={isUrdu ? 'دکان / چیمبر کا نام' : 'Shop / Chamber Name'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="tel"
                    required
                    value={inqPhone}
                    onChange={(e) => setInqPhone(e.target.value)}
                    placeholder={isUrdu ? 'واٹس ایپ / فون' : 'Phone / WhatsApp'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                  <input
                    type="text"
                    value={inqCity}
                    onChange={(e) => setInqCity(e.target.value)}
                    placeholder={isUrdu ? 'شہر' : 'City'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={inqMessage}
                  onChange={(e) => setInqMessage(e.target.value)}
                  placeholder={isUrdu ? 'پرنٹر یا کاؤنٹر کی تفصیل (اختیاری)' : 'Printer count or setup notes (optional)'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold transition-colors"
                >
                  {isUrdu ? 'درخواست جمع کروائیں' : 'Submit Demo Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* PRINT JOB PREVIEW, PDF PRINT & COUNTER SLIP MODAL                   */}
      {/* =================================================================== */}
      {previewJob && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 print-modal-root"
          onClick={() => setPreviewJob(null)}
        >
          <div
            className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl print-modal-shell"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 dark:border-slate-800 no-print">
              <div className="min-w-0">
                <div dir="ltr" className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {previewJob.token} · PIN {previewJob.pickupPin} · PKR {previewJob.estimatedCostPkr}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{previewJob.fileName}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewJob.fileType.startsWith('image/') && (
                  <button
                    type="button"
                    onClick={() => setPreviewRotation((r) => (((r + 90) % 360) as 0 | 90 | 180 | 270))}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'گھمائیں' : 'Rotate'}</span>
                  </button>
                )}
                {(authorizedPreviewUrl || previewJob.localPreviewUrl) && (
                  <a
                    href={
                      !operatorShowOriginal && operatorCleanedUrl
                        ? operatorCleanedUrl
                        : authorizedPreviewUrl || previewJob.localPreviewUrl
                    }
                    download={
                      !operatorShowOriginal && operatorCleanedUrl
                        ? `Clean_${previewJob.fileName.replace(/\.[^.]+$/, '')}.jpg`
                        : previewJob.fileName
                    }
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'ڈاؤن لوڈ' : 'Download'}</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewJob(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                  aria-label="Close preview modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 printable-document bg-white text-slate-900">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-semibold text-emerald-700">{shopConfig.shopName}</div>
                  <h4 dir="ltr" className="text-xl font-extrabold text-slate-900 font-mono tabular-nums mt-0.5">
                    {previewJob.token} {shopConfig.requirePickupPin ? `· PIN ${previewJob.pickupPin}` : ''}
                  </h4>
                  <div className="text-xs text-slate-600 mt-1">
                    {isUrdu ? 'گاہک:' : 'Customer:'} <strong>{previewJob.customerName}</strong>
                  </div>
                </div>
                <div dir="ltr" className="text-xs font-mono text-end space-y-1 tabular-nums text-slate-700">
                  <div>
                    {previewJob.fileName} ({previewJob.fileSizeKb} KB)
                  </div>
                  <div>
                    {previewJob.copies}x · {previewJob.pageRange} · {previewJob.colorMode.toUpperCase()} · {previewJob.duplex} ·{' '}
                    {previewJob.paperSize}
                  </div>
                  <div className="font-bold text-emerald-700">Total: PKR {previewJob.estimatedCostPkr}</div>
                  <div className="text-amber-700 no-print">
                    {isUrdu ? 'خودکار اخراج:' : 'Auto-delete in'} {formatCountdown(previewJob.expiresAtMs)}
                  </div>
                </div>
              </div>

              {previewJob.notes && (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong>{isUrdu ? 'پرنٹ ہدایات:' : 'Instructions:'}</strong> {previewJob.notes}
                </div>
              )}

              {/* Content Preview (Loading / Image / PDF / Text) */}
              {previewLoading ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-10 text-center space-y-2 no-print">
                  <RefreshCw className="w-7 h-7 text-emerald-700 mx-auto animate-spin" />
                  <div className="text-xs font-semibold text-slate-600">
                    {isUrdu ? 'فائل لوڈ ہو رہی ہے...' : 'Loading document preview...'}
                  </div>
                </div>
              ) : (authorizedPreviewUrl || previewJob.localPreviewUrl) && previewJob.fileType.startsWith('image/') ? (
                <div className="space-y-3">
                  {/* Counter Operator 1-Click Auto Edge-Detect, Deskew & Noise Removal Bar */}
                  <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-wrap items-center justify-between gap-2.5 text-xs no-print">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={operatorCleaning}
                        onClick={() => void handleOperatorAutoCleanPreview()}
                        className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        {operatorCleaning ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Wand2 className="w-3.5 h-3.5 text-amber-300" />
                        )}
                        <span>
                          {operatorCleanedUrl
                            ? isUrdu
                              ? 'دوبارہ خودکار صفائی'
                              : 'Re-Run Auto Clean'
                            : isUrdu
                            ? 'خودکار کونے، ڈیسکیو و صفائی'
                            : 'Auto-Clean & Deskew'}
                        </span>
                      </button>

                      <div className="inline-flex items-center rounded-lg bg-white border border-slate-200 p-0.5 text-[11px]">
                        {(
                          [
                            { id: 'magic_clean', ur: 'سپر صاف', en: 'Magic Clean' },
                            { id: 'bw_legal', ur: 'B&W', en: 'Sauvola B&W' },
                            { id: 'stamp_seal', ur: 'اسٹامپ', en: 'Stamp & Seal' },
                          ] as Array<{ id: ScanFilterMode; ur: string; en: string }>
                        ).map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            disabled={operatorCleaning}
                            onClick={() => {
                              setOperatorFilter(preset.id);
                              if (operatorCleanedUrl) {
                                void handleOperatorAutoCleanPreview(preset.id);
                              }
                            }}
                            className={`px-2 py-1 rounded-md font-bold cursor-pointer transition-colors ${
                              operatorFilter === preset.id
                                ? 'bg-emerald-700 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {isUrdu ? preset.ur : preset.en}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const rawSrc = authorizedPreviewUrl || previewJob.localPreviewUrl || '';
                          if (!rawSrc) return;
                          setScannerTargetMode('operator_preview');
                          setEditingPendingFileId(null);
                          setScannerInitialFile(null);
                          setScannerInitialImageUrl(rawSrc);
                          setScannerOpen(true);
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 text-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Crop className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{isUrdu ? 'کونے دستی درست کریں' : 'Adjust Corners'}</span>
                      </button>
                    </div>

                    {operatorCleanedUrl && (
                      <div className="flex flex-wrap items-center gap-2">
                        {operatorCleanMeta && (
                          <span
                            dir="ltr"
                            className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-900 font-mono text-[10px] font-bold inline-flex items-center gap-1 tabular-nums"
                          >
                            <Eraser className="w-3 h-3" />
                            <span>
                              Edges {operatorCleanMeta.edgePct}%
                              {operatorCleanMeta.deskewDeg !== 0
                                ? ` · Deskew ${operatorCleanMeta.deskewDeg > 0 ? '+' : ''}${operatorCleanMeta.deskewDeg}°`
                                : ''}
                              {' · Denoised'}
                            </span>
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setOperatorShowOriginal((prev) => !prev)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>
                            {operatorShowOriginal
                              ? isUrdu
                                ? 'صاف شدہ دیکھیں'
                                : 'Show Cleaned'
                              : isUrdu
                              ? 'اصل دیکھیں'
                              : 'Show Original'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setOperatorCleanedUrl('');
                            setOperatorCleanMeta(null);
                            setOperatorShowOriginal(false);
                          }}
                          className="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-200 text-[11px] font-semibold cursor-pointer"
                        >
                          {isUrdu ? 'ری سیٹ' : 'Reset'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center p-2">
                    <img
                      src={
                        !operatorShowOriginal && operatorCleanedUrl
                          ? operatorCleanedUrl
                          : authorizedPreviewUrl || previewJob.localPreviewUrl
                      }
                      alt={previewJob.fileName}
                      style={{ transform: `rotate(${previewRotation}deg)` }}
                      className="max-h-[68vh] w-auto object-contain mx-auto transition-transform"
                    />
                  </div>
                </div>
              ) : (authorizedPreviewUrl || previewJob.localPreviewUrl) && previewJob.fileType === 'application/pdf' ? (
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 space-y-2">
                  <iframe
                    ref={pdfIframeRef}
                    src={authorizedPreviewUrl || previewJob.localPreviewUrl}
                    title={previewJob.fileName}
                    className="w-full h-[58vh] bg-white"
                  />
                </div>
              ) : previewJob.textContent ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 whitespace-pre-wrap text-sm leading-relaxed font-sans text-slate-900">
                  {previewJob.textContent}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-2">
                  <FileText className="w-10 h-10 text-emerald-700 mx-auto" />
                  <div className="text-sm font-bold text-slate-900">{previewJob.fileName}</div>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    {isUrdu
                      ? 'اس جاب کے ساتھ کوئی فائل منسلک نہیں۔ اپنا اصلی PDF، تصویر یا ٹیکسٹ اپ لوڈ کر کے براہ راست پرنٹ کریں۔'
                      : 'Upload a PDF, photo, or quick text note to preview and print directly.'}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 no-print">
              <div className="flex flex-wrap items-center gap-2">
                {previewJob.fileType === 'application/pdf' && (authorizedPreviewUrl || previewJob.localPreviewUrl) ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleMarkPrinted(previewJob.id);
                        const pdfUrl = authorizedPreviewUrl || previewJob.localPreviewUrl || '';
                        const win = pdfIframeRef.current?.contentWindow;
                        let printStarted = false;
                        const onBeforePrint = () => {
                          printStarted = true;
                        };
                        try {
                          win?.addEventListener('beforeprint', onBeforePrint, { once: true });
                        } catch {
                          // ignore
                        }
                        window.addEventListener('beforeprint', onBeforePrint, { once: true });
                        try {
                          win?.focus();
                          win?.print();
                        } catch {
                          printStarted = false;
                        }
                        window.setTimeout(() => {
                          try {
                            win?.removeEventListener('beforeprint', onBeforePrint);
                          } catch {
                            // ignore
                          }
                          window.removeEventListener('beforeprint', onBeforePrint);
                          if (!printStarted) {
                            triggerGlobalPrintStudio({
                              pdfUrl,
                              fileName: previewJob.fileName,
                              title: previewJob.fileName,
                            });
                          }
                        }, 220);
                      }}
                      className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'پی ڈی ایف پرنٹ کریں' : 'Print PDF Directly'}</span>
                    </button>
                    <a
                      href={authorizedPreviewUrl || previewJob.localPreviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'مکمل PDF کھولیں' : 'Open PDF Tab'}</span>
                    </a>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      handleMarkPrinted(previewJob.id);
                      window.print();
                    }}
                    className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'پرنٹ نکالیں' : 'Print Now'}</span>
                  </button>
                )}

                {previewJob.status !== 'printed' && (
                  <button
                    type="button"
                    onClick={() => handleMarkPrinted(previewJob.id)}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-700"
                  >
                    {isUrdu ? 'پرنٹ شدہ نشان زد کریں' : 'Mark Printed'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handlePurgeJob(previewJob.id)}
                  className="px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'فوری حذف کریں' : 'Purge File'}</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setPreviewJob(null)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                {isUrdu ? 'بند کریں' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* PRINTABLE COUNTER QR STANDEE POSTER MODAL + CUSTOMIZATION STUDIO    */}
      {/* =================================================================== */}
      {standeeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print-modal-root"
          onClick={() => setStandeeModalOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] print-modal-shell"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 no-print shrink-0">
              <div className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  {isUrdu ? 'کاؤنٹر QR اسٹینڈی کسٹمائزر اور پرنٹ' : 'Counter QR Standee Studio & Print'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStandeeModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                aria-label="Close standee modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto flex-1 print:block">
              {/* Left Side: Live Customization Controls OR QR Style Presets (Hidden when printing) */}
              <div className="lg:col-span-6 p-4 sm:p-5 border-b lg:border-b-0 lg:border-e border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-3 no-print">
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 dark:bg-slate-800 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setStandeeStudioTab('customize')}
                    className={`py-1.5 px-3 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      standeeStudioTab === 'customize'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Palette className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>{isUrdu ? 'لوگو و ڈیزائن' : 'Customize Design'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStandeeStudioTab('presets')}
                    className={`py-1.5 px-3 rounded-md text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                      standeeStudioTab === 'presets'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                    <span>
                      {isUrdu
                        ? `اسٹائل پری سیٹس (${qrStylePresets.length})`
                        : `QR Style Presets (${qrStylePresets.length})`}
                    </span>
                  </button>
                </div>

                {standeeStudioTab === 'customize' ? (
                  <QrCustomizationPanel
                    isUrdu={isUrdu}
                    branding={qrBranding}
                    onChange={handleQrBrandingChange}
                    onSaveToServer={handleSaveQrBranding}
                    onOpenLivePreview={() => setLivePreviewOpen(true)}
                    saving={savingBranding}
                    savedNotice={brandingSavedNotice}
                  />
                ) : (
                  <QrStylePresetsPanel
                    isUrdu={isUrdu}
                    branding={qrBranding}
                    savedPresets={qrStylePresets}
                    onApplyPreset={handleApplyQrStylePreset}
                    onSavePreset={handleSaveQrStylePreset}
                    onUpdatePreset={handleUpdateQrStylePreset}
                    onDeletePreset={handleDeleteQrStylePreset}
                    onOpenLivePreview={() => setLivePreviewOpen(true)}
                    saving={savingBranding}
                  />
                )}
              </div>

              {/* Right Side: Live Printable Standee Document */}
              <div
                className={`lg:col-span-6 p-6 sm:p-8 bg-white text-slate-900 text-center flex flex-col items-center justify-center space-y-4 ${
                  livePreviewOpen ? 'no-print' : 'printable-document'
                }`}
              >
                <div className="space-y-1">
                  <div
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: qrBranding.borderColor || qrBranding.qrColor }}
                  >
                    {shopConfig.shopName}
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    {isUrdu ? 'اسکین کریں اور فوری پرنٹ بھیجیں' : 'Scan to Upload & Print'}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {isUrdu
                      ? 'واٹس ایپ کی ضرورت نہیں · اپنے فون کیمرہ سے اسکین کریں'
                      : 'No app or phone number sharing required — open phone camera to scan'}
                  </p>
                </div>

                {/* Bordered QR Standee Frame */}
                <div
                  className="inline-flex flex-col items-center p-4 rounded-2xl border-2 bg-white max-w-[300px] w-full"
                  style={{ borderColor: qrBranding.borderColor || qrBranding.qrColor }}
                >
                  {(standeeQrDataUrl || qrDataUrl) && (
                    <img
                      src={standeeQrDataUrl || qrDataUrl}
                      alt={`Counter QR ${shopCode}`}
                      className="w-52 h-52 mx-auto object-contain"
                    />
                  )}

                  {qrBranding.logoDataUrl && qrBranding.logoPlacement === 'below' && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200 w-full flex items-center justify-center">
                      <img
                        src={qrBranding.logoDataUrl}
                        alt="Business Logo"
                        className="max-h-11 max-w-[160px] object-contain"
                      />
                    </div>
                  )}

                  {qrBranding.disclaimerText.trim() && qrBranding.disclaimerPlacement === 'inside' && (
                    <div
                      dir={/[\u0600-\u06FF]/.test(qrBranding.disclaimerText) ? 'rtl' : 'ltr'}
                      className={`mt-3 w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-[11px] leading-snug text-slate-700 text-center break-words ${getDisclaimerFontClass(
                        qrBranding.disclaimerFontStyle
                      )}`}
                    >
                      {qrBranding.disclaimerText.trim()}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <div
                    dir="ltr"
                    className="font-mono text-sm font-extrabold"
                    style={{ color: qrBranding.borderColor || qrBranding.qrColor }}
                  >
                    {shopCode}
                  </div>
                  <div dir="ltr" className="font-mono text-[10px] text-slate-500 break-all">
                    {counterUploadUrl}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-600 pt-1">
                    B&amp;W: PKR {shopConfig.bwRatePkr}/pg · Color: PKR {shopConfig.colorRatePkr}/pg
                  </div>
                </div>

                {qrBranding.disclaimerText.trim() && qrBranding.disclaimerPlacement === 'below' && (
                  <div
                    dir={/[\u0600-\u06FF]/.test(qrBranding.disclaimerText) ? 'rtl' : 'ltr'}
                    className={`w-full max-w-sm px-3.5 py-2.5 rounded-lg border bg-slate-50 text-[11px] leading-relaxed text-slate-700 text-center break-words ${getDisclaimerFontClass(
                      qrBranding.disclaimerFontStyle
                    )}`}
                    style={{ borderColor: `${qrBranding.borderColor || qrBranding.qrColor}45` }}
                  >
                    {qrBranding.disclaimerText.trim()}
                  </div>
                )}

                <div className="w-full grid grid-cols-3 gap-2 pt-3 border-t border-slate-200 text-[11px] font-semibold text-slate-700">
                  <div>1. {isUrdu ? 'QR اسکین کریں' : 'Scan QR'}</div>
                  <div>2. {isUrdu ? 'فائل یا ٹیکسٹ چنیں' : 'Upload File'}</div>
                  <div>3. {isUrdu ? 'ٹوکن پر پرنٹ لیں' : 'Collect Print'}</div>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 no-print shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLivePreviewOpen(true)}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'پرنٹ سے پہلے لائیو پری ویو' : 'Live Preview Before Print'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>{isUrdu ? 'فوری پرنٹ' : 'Direct Print'}</span>
                </button>
                {qrDataUrl && (
                  <a
                    href={qrDataUrl}
                    download={`qr-${shopCode || 'counter'}.png`}
                    className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'PNG ڈاؤن لوڈ' : 'Download Branded PNG'}</span>
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setStandeeModalOpen(false)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                {isUrdu ? 'بند کریں' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* FULL-SHEET LIVE PRINT PREVIEW MODAL BEFORE SYSTEM PRINT DIALOG      */}
      {/* =================================================================== */}
      <QrStandeeLivePreviewModal
        open={livePreviewOpen}
        isUrdu={isUrdu}
        shopCode={shopCode}
        shopName={shopConfig.shopName}
        bwRatePkr={shopConfig.bwRatePkr}
        colorRatePkr={shopConfig.colorRatePkr}
        duplexDiscountPct={shopConfig.duplexDiscountPct}
        retentionMinutes={retentionMinutes}
        counterUploadUrl={counterUploadUrl}
        qrBranding={qrBranding}
        standeeQrDataUrl={standeeQrDataUrl}
        fullPngDataUrl={qrDataUrl}
        onClose={() => setLivePreviewOpen(false)}
        onEditCustomization={() => {
          setLivePreviewOpen(false);
          setStandeeModalOpen(true);
        }}
        onSystemPrint={() => window.print()}
      />

      {/* Smart Document Scanner — Auto Edge-Detect, Perspective Deskew & Background Noise Removal */}
      <DocumentScannerModal
        open={scannerOpen}
        onClose={() => {
          setScannerOpen(false);
          setScannerInitialFile(null);
          setScannerInitialImageUrl(null);
          setEditingPendingFileId(null);
          setScannerTargetMode('upload');
        }}
        lang={lang}
        initialFile={scannerInitialFile}
        initialImageUrl={scannerInitialImageUrl}
        onAttachFiles={(files, pageCountOverride) => {
          const replaceId = editingPendingFileId || undefined;
          setEditingPendingFileId(null);
          void processFilesIntoPending(files, pageCountOverride, {
            skipAutoClean: true,
            replaceFileId: replaceId,
          });
        }}
        onApplyCleanedDataUrl={
          scannerTargetMode === 'operator_preview'
            ? (dataUrl, meta) => {
                setOperatorCleanedUrl(dataUrl);
                setOperatorShowOriginal(false);
                setOperatorCleanMeta({
                  edgePct: Math.round(meta.edgeConfidence * 100),
                  deskewDeg: meta.appliedAutoDeskewDeg,
                });
              }
            : undefined
        }
      />

      {/* Pre-Submit Customer File Preview Modal */}
      {pendingPreviewFile && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPendingPreviewFile(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {pendingPreviewFile.name} ({pendingPreviewFile.sizeKb} KB)
              </div>
              <button
                type="button"
                onClick={() => setPendingPreviewFile(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close file preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-auto p-4 bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
              {pendingPreviewFile.type.startsWith('image/') && pendingPreviewFile.localPreviewUrl ? (
                <img
                  src={pendingPreviewFile.localPreviewUrl}
                  alt={pendingPreviewFile.name}
                  className="max-h-[70vh] w-auto object-contain rounded shadow"
                />
              ) : pendingPreviewFile.type === 'application/pdf' && pendingPreviewFile.localPreviewUrl ? (
                <iframe
                  src={pendingPreviewFile.localPreviewUrl}
                  title={pendingPreviewFile.name}
                  className="w-full h-[68vh] bg-white rounded"
                />
              ) : (
                <div className="text-center space-y-2 p-8">
                  <FileText className="w-10 h-10 text-emerald-700 mx-auto" />
                  <div className="text-sm font-bold text-slate-900 dark:text-white">
                    {pendingPreviewFile.name}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {isUrdu
                      ? 'ورڈ / ٹیکسٹ دستاویز پرنٹ کے لیے تیار ہے (پرنٹ کاؤنٹر پر مکمل کھلے گی)۔'
                      : 'Word / document file attached and ready for counter printing.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
