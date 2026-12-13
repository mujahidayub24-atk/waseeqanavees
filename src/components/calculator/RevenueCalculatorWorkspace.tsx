import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MARLA_STANDARDS,
  MarlaStandard,
  TaxRegion,
  FilerStatus,
  PlraMode,
  ShariaRelation,
  ShariaHeirInput,
  ShariaBaseOption,
  calculateRegistryTaxes,
  convertLandArea,
  calculateKhataShare,
  calculateShariaInheritance,
  formatAreaFeet,
  formatSqFtValue,
  kmfToSqFt,
  sqFtToKmfParts,
  getShariaRelationLabel,
} from '../../utils/revenueCalculator';
import { numberToEnglishWordsPak, numberToUrduWordsPak } from '../../services/numberToWords';
import { PortalHeroBanner } from '../PortalHeroBanner';
import {
  Calculator,
  Ruler,
  PieChart,
  Scale,
  Receipt,
  Copy,
  Check,
  Printer,
  RotateCcw,
  Edit3,
  Save,
  Plus,
  X,
  ArrowLeft,
  ArrowRight,
  Home,
  Info,
  AlertTriangle,
  Users,
  Landmark,
  CheckCircle2,
} from 'lucide-react';

export type CalculatorTabId = 'tab-tax' | 'tab-area' | 'tab-share' | 'tab-sharia';

interface RevenueCalculatorWorkspaceProps {
  lang: 'ur' | 'en';
  embedded?: boolean;
  onBack?: () => void;
  registerBackHandler?: (handler: (() => boolean) | null, canStepBack?: boolean) => void;
  onGoHome?: () => void;
  chamberName?: string;
  chamberPhone?: string;
  chamberAddress?: string;
  initialTab?: CalculatorTabId;
}

const STANDARD_STORAGE_KEY = 'saved_calculator_marla_std_v1';
const MOAWIN_FEE_STORAGE_KEY = 'saved_calculator_moawin_fee_v1';
const MOAWIN_ENABLED_STORAGE_KEY = 'saved_calculator_moawin_enabled_v1';
const RECEIPT_HTML_STORAGE_KEY = 'saved_calculator_receipt_html';
const RECEIPT_CUSTOM_STORAGE_KEY = 'saved_calculator_receipt_is_custom';
const SHARIA_STORAGE_KEY = 'saved_calculator_sharia_v1';

const DEFAULT_SHARIA_HEIRS: ShariaHeirInput[] = [
  { id: 'h-1', name: 'عائشہ بی بی', relation: 'بیوہ' },
  { id: 'h-2', name: 'احمد علی', relation: 'پسر' },
  { id: 'h-3', name: 'عمران خان', relation: 'پسر' },
  { id: 'h-4', name: 'فاطمہ بی بی', relation: 'دختر' },
  { id: 'h-5', name: 'زینب بی بی', relation: 'دختر' },
];

const SHARIA_RELATIONS: ShariaRelation[] = ['بیوہ', 'شوہر', 'والد', 'والدہ', 'پسر', 'دختر'];

export const RevenueCalculatorWorkspace: React.FC<RevenueCalculatorWorkspaceProps> = ({
  lang,
  embedded = false,
  onBack,
  registerBackHandler,
  onGoHome,
  chamberName,
  chamberPhone,
  chamberAddress,
  initialTab = 'tab-tax',
}) => {
  const isUrdu = lang === 'ur';
  const [activeTab, setActiveTab] = useState<CalculatorTabId>(initialTab);
  const [tabHistory, setTabHistory] = useState<CalculatorTabId[]>([]);

  useEffect(() => {
    setActiveTab(initialTab);
    setTabHistory([]);
  }, [initialTab]);

  const handleSelectTab = (nextTab: CalculatorTabId) => {
    if (nextTab === activeTab) return;
    setTabHistory((prev) => [...prev.slice(-15), activeTab]);
    setActiveTab(nextTab);
  };

  const stepBackInternal = React.useCallback((): boolean => {
    if (tabHistory.length > 0) {
      const prevTab = tabHistory[tabHistory.length - 1];
      setTabHistory((prev) => prev.slice(0, -1));
      setActiveTab(prevTab);
      return true;
    }
    return false;
  }, [tabHistory]);

  useEffect(() => {
    if (embedded || !registerBackHandler) return;
    registerBackHandler(stepBackInternal, tabHistory.length > 0);
    return () => registerBackHandler(null, false);
  }, [embedded, registerBackHandler, stepBackInternal, tabHistory.length]);
  const [toastText, setToastText] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastText(null), 2600);
  };

  // Shared Marla Standard (272 | 272.25 | 250 | 225)
  const [marlaStd, setMarlaStd] = useState<MarlaStandard>(() => {
    try {
      const saved = parseFloat(localStorage.getItem(STANDARD_STORAGE_KEY) || '272');
      return (MARLA_STANDARDS as readonly number[]).includes(saved)
        ? (saved as MarlaStandard)
        : 272;
    } catch {
      return 272;
    }
  });

  const handleChangeStandard = (std: MarlaStandard) => {
    setMarlaStd(std);
    try {
      localStorage.setItem(STANDARD_STORAGE_KEY, String(std));
    } catch {
      // ignore storage failure
    }
  };

  // ==================== TAB 1: TAX & FEE STATE ====================
  const [taxPriceRaw, setTaxPriceRaw] = useState<number>(1000000);
  const [taxPriceDisplay, setTaxPriceDisplay] = useState<string>('1,000,000');
  const [taxRegion, setTaxRegion] = useState<TaxRegion>('rural');
  const [buyerStatus, setBuyerStatus] = useState<FilerStatus>('filer');
  const [buyerCustomRate, setBuyerCustomRate] = useState<number>(1.25);
  const [sellerEnabled, setSellerEnabled] = useState<boolean>(true);
  const [sellerStatus, setSellerStatus] = useState<FilerStatus>('filer');
  const [sellerCustomRate, setSellerCustomRate] = useState<number>(2.75);
  const [plraMode, setPlraMode] = useState<PlraMode>('standard');
  const [plraCustomFee, setPlraCustomFee] = useState<number>(5000);
  const [moawinEnabled, setMoawinEnabled] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(MOAWIN_ENABLED_STORAGE_KEY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });
  const [moawinFee, setMoawinFee] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(MOAWIN_FEE_STORAGE_KEY);
      return raw !== null && raw !== '' ? Math.max(0, Number(raw) || 0) : 1000;
    } catch {
      return 1000;
    }
  });

  // Editable receipt controls
  const sanitizeReceiptHtml = (raw: string): string => {
    if (!raw || typeof raw !== 'string') return '';
    try {
      if (typeof DOMParser !== 'undefined') {
        const parser = new DOMParser();
        const doc = parser.parseFromString(raw, 'text/html');
        const allowedTags = new Set([
          'DIV', 'SPAN', 'P', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TD', 'TH',
          'STRONG', 'B', 'I', 'EM', 'U', 'SMALL', 'BR', 'HR', 'UL', 'OL', 'LI',
          'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
        ]);
        const allowedAttrs = new Set(['class', 'dir', 'colspan', 'rowspan', 'align']);
        const cleanNode = (node: Node) => {
          const children = Array.from(node.childNodes);
          for (const child of children) {
            if (child.nodeType === Node.COMMENT_NODE) {
              node.removeChild(child);
              continue;
            }
            if (child.nodeType === Node.ELEMENT_NODE) {
              const el = child as HTMLElement;
              if (!allowedTags.has(el.tagName)) {
                if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'SVG', 'LINK', 'META', 'BASE'].includes(el.tagName)) {
                  node.removeChild(el);
                  continue;
                }
                const textFallback = doc.createTextNode(el.textContent || '');
                node.replaceChild(textFallback, el);
                continue;
              }
              for (const attr of Array.from(el.attributes)) {
                const name = attr.name.toLowerCase();
                if (!allowedAttrs.has(name) || name.startsWith('on')) {
                  el.removeAttribute(attr.name);
                  continue;
                }
                if (/javascript:|vbscript:|data:text\/html/i.test(attr.value)) {
                  el.removeAttribute(attr.name);
                }
              }
              cleanNode(el);
            }
          }
        };
        cleanNode(doc.body);
        return doc.body.innerHTML;
      }
    } catch {
      // Fallback regex sanitizer below
    }
    return raw
      .replace(/<\s*(script|style|iframe|object|embed|svg|link|meta|base)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(['"]).*?\1/gi, '')
      .replace(/javascript:/gi, '');
  };

  const [receiptEditMode, setReceiptEditMode] = useState<boolean>(false);
  const [savedCustomReceiptHtml, setSavedCustomReceiptHtml] = useState<string | null>(() => {
    try {
      const isCustom = localStorage.getItem(RECEIPT_CUSTOM_STORAGE_KEY) === 'true';
      const html = localStorage.getItem(RECEIPT_HTML_STORAGE_KEY);
      return isCustom && html ? sanitizeReceiptHtml(html) : null;
    } catch {
      return null;
    }
  });
  const [confirmResetOpen, setConfirmResetOpen] = useState<boolean>(false);
  const receiptContainerRef = useRef<HTMLDivElement | null>(null);

  const taxResult = useMemo(
    () =>
      calculateRegistryTaxes({
        price: taxPriceRaw,
        region: taxRegion,
        buyerStatus,
        buyerCustomRate,
        sellerEnabled,
        sellerStatus,
        sellerCustomRate,
        plraMode,
        plraCustomFee,
        moawinEnabled,
        moawinFee,
      }),
    [
      taxPriceRaw,
      taxRegion,
      buyerStatus,
      buyerCustomRate,
      sellerEnabled,
      sellerStatus,
      sellerCustomRate,
      plraMode,
      plraCustomFee,
      moawinEnabled,
      moawinFee,
    ]
  );

  const handlePriceInputChange = (rawText: string) => {
    const digits = rawText.replace(/,/g, '').replace(/\D/g, '');
    if (!digits) {
      setTaxPriceDisplay('');
      setTaxPriceRaw(0);
      return;
    }
    const num = Number(digits);
    setTaxPriceRaw(num);
    setTaxPriceDisplay(num.toLocaleString('en-US'));
  };

  const applyPresetPrice = (val: number) => {
    setTaxPriceRaw(val);
    setTaxPriceDisplay(val.toLocaleString('en-US'));
    if (savedCustomReceiptHtml) {
      setSavedCustomReceiptHtml(null);
      try {
        localStorage.removeItem(RECEIPT_HTML_STORAGE_KEY);
        localStorage.removeItem(RECEIPT_CUSTOM_STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  };

  const handleSaveReceiptHtml = (announce = true) => {
    if (!receiptContainerRef.current) return;
    const html = sanitizeReceiptHtml(receiptContainerRef.current.innerHTML);
    setSavedCustomReceiptHtml(html);
    try {
      localStorage.setItem(RECEIPT_HTML_STORAGE_KEY, html);
      localStorage.setItem(RECEIPT_CUSTOM_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    if (announce) {
      showToast(
        isUrdu
          ? 'ٹیکس رسید و بریک ڈاؤن محفوظ کر دی گئی!'
          : 'Tax breakdown receipt saved!'
      );
    }
  };

  const handleConfirmResetReceipt = () => {
    setConfirmResetOpen(false);
    setSavedCustomReceiptHtml(null);
    setReceiptEditMode(false);
    try {
      localStorage.removeItem(RECEIPT_HTML_STORAGE_KEY);
      localStorage.removeItem(RECEIPT_CUSTOM_STORAGE_KEY);
    } catch {
      // ignore
    }
    showToast(
      isUrdu
        ? 'حسابی رسید اصل حالت میں بحال کر دی گئی'
        : 'Receipt restored to live calculated values'
    );
  };

  const handleCopyTaxReceipt = async () => {
    const textLines = [
      isUrdu
        ? 'تخمینہ سرکاری اخراجات رجسٹری و انتقال'
        : 'Registry & Transfer Govt Taxes & Fee Estimate',
      `${isUrdu ? 'جائیداد کی قیمت / ڈی سی ریٹ' : 'Property Value / DC Rate'}: Rs. ${Math.round(
        taxResult.price
      ).toLocaleString('en-US')}`,
      `${isUrdu ? 'علاقائی حدود' : 'Region'}: ${
        taxRegion === 'rural'
          ? isUrdu
            ? 'بیرون حدود کمیٹی (دیہی / ضلع کونسل 1%)'
            : 'Rural / District Council (1%)'
          : isUrdu
          ? 'اندرون حدود کمیٹی (شہری / TMA 1%)'
          : 'Urban / Municipal TMA (1%)'
      }`,
      '',
      isUrdu ? '۱۔ خریدار کے واجبات:' : '1. Buyer Payable Taxes & Fees:',
      `  • ${isUrdu ? 'پنجاب ای-اسٹامپ ڈیوٹی (1.5%)' : 'Punjab e-Stamp Duty (1.5%)'}: Rs. ${taxResult.stampDuty.toLocaleString('en-US')}`,
      `  • ${isUrdu ? 'ضلع کونسل / ٹی ایم اے (1%)' : 'District Council / TMA (1%)'}: Rs. ${taxResult.tmaTax.toLocaleString('en-US')}`,
      `  • ${isUrdu ? `خریدار ایف بی آر ٹیکس 236K (${taxResult.buyerRateLabelUr})` : `Buyer FBR 236K (${taxResult.buyerRateLabelEn})`}: Rs. ${taxResult.buyerTax.toLocaleString('en-US')}`,
      `  • ${isUrdu ? 'رجسٹریشن فیس' : 'Registration Fee'}: Rs. ${taxResult.regFee.toLocaleString('en-US')}`,
      `  • ${isUrdu ? 'پی ایل آر اے سروس چارجز' : 'PLRA Service Charges'}: Rs. ${taxResult.plraFee.toLocaleString('en-US')}`,
      ...(moawinEnabled
        ? [
            `  • ${isUrdu ? 'اراضی معاون فیس' : 'Arazi Moawin Fee'}: Rs. ${taxResult.moawinFee.toLocaleString('en-US')}`,
          ]
        : []),
      `  => ${isUrdu ? 'میزان واجبات خریدار' : 'Buyer Subtotal'}: Rs. ${taxResult.buyerTotal.toLocaleString('en-US')}`,
    ];

    if (sellerEnabled) {
      textLines.push(
        '',
        isUrdu ? '۲۔ بائع / فروخت کنندہ کے واجبات:' : '2. Seller Taxes:',
        `  • ${isUrdu ? `بائع ایف بی آر ٹیکس 236C (${taxResult.sellerRateLabelUr})` : `Seller FBR 236C (${taxResult.sellerRateLabelEn})`}: Rs. ${taxResult.sellerTax.toLocaleString('en-US')}`,
        `  => ${isUrdu ? 'میزان واجبات بائع' : 'Seller Subtotal'}: Rs. ${taxResult.sellerTotal.toLocaleString('en-US')}`
      );
    }

    textLines.push(
      '',
      `${isUrdu ? 'کل میزان سرکاری واجبات' : 'Grand Total Payable'}: Rs. ${taxResult.grandTotal.toLocaleString('en-US')}`
    );

    try {
      await navigator.clipboard.writeText(textLines.join('\n'));
      showToast(
        isUrdu
          ? 'مکمل ٹیکس رسید و بریک ڈاؤن کاپی ہو گئی!'
          : 'Complete tax receipt copied!'
      );
    } catch {
      showToast(isUrdu ? 'کاپی کرنے میں دشواری آئی۔' : 'Unable to copy to clipboard.');
    }
  };

  // ==================== TAB 2: LAND AREA CONVERTER STATE ====================
  const [areaTotalSqFt, setAreaTotalSqFt] = useState<number>(() => kmfToSqFt(1, 0, 0, marlaStd));
  const [areaK, setAreaK] = useState<string>('1');
  const [areaM, setAreaM] = useState<string>('0');
  const [areaF, setAreaF] = useState<string>('0');
  const [areaDirectSqFt, setAreaDirectSqFt] = useState<string>(() =>
    formatAreaFeet(kmfToSqFt(1, 0, 0, marlaStd))
  );
  const [areaDirectMarla, setAreaDirectMarla] = useState<string>('20');

  // Re-sync derived outputs whenever standard changes while keeping K/M/F inputs anchored
  const handleAreaKmfChange = (nextK: string, nextM: string, nextF: string) => {
    setAreaK(nextK);
    setAreaM(nextM);
    setAreaF(nextF);
    const total = kmfToSqFt(parseFloat(nextK) || 0, parseFloat(nextM) || 0, parseFloat(nextF) || 0, marlaStd);
    const parts = sqFtToKmfParts(total, marlaStd);
    setAreaTotalSqFt(parts.totalSqFt);
    setAreaDirectSqFt(formatAreaFeet(parts.totalSqFt));
    setAreaDirectMarla((parts.totalSqFt / marlaStd).toFixed(4).replace(/\.?0+$/, ''));
  };

  const handleAreaDirectSqFtChange = (nextSqFt: string) => {
    setAreaDirectSqFt(nextSqFt);
    const sqft = Math.max(0, parseFloat(nextSqFt) || 0);
    const parts = sqFtToKmfParts(sqft, marlaStd);
    setAreaTotalSqFt(parts.totalSqFt);
    setAreaK(String(parts.k));
    setAreaM(String(parts.m));
    setAreaF(formatAreaFeet(parts.f));
    setAreaDirectMarla((parts.totalSqFt / marlaStd).toFixed(4).replace(/\.?0+$/, ''));
  };

  const handleAreaDirectMarlaChange = (nextMarla: string) => {
    setAreaDirectMarla(nextMarla);
    const marlas = Math.max(0, parseFloat(nextMarla) || 0);
    const parts = sqFtToKmfParts(marlas * marlaStd, marlaStd);
    setAreaTotalSqFt(parts.totalSqFt);
    setAreaK(String(parts.k));
    setAreaM(String(parts.m));
    setAreaF(formatAreaFeet(parts.f));
    setAreaDirectSqFt(formatAreaFeet(parts.totalSqFt));
  };

  useEffect(() => {
    const total = kmfToSqFt(parseFloat(areaK) || 0, parseFloat(areaM) || 0, parseFloat(areaF) || 0, marlaStd);
    const parts = sqFtToKmfParts(total, marlaStd);
    setAreaTotalSqFt(parts.totalSqFt);
    setAreaDirectSqFt(formatAreaFeet(parts.totalSqFt));
    setAreaDirectMarla((parts.totalSqFt / marlaStd).toFixed(4).replace(/\.?0+$/, ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marlaStd]);

  const areaResult = useMemo(
    () => convertLandArea(areaTotalSqFt, marlaStd),
    [areaTotalSqFt, marlaStd]
  );

  const areaStatementText = isUrdu
    ? `تعدادی ${areaResult.parts.k} کنال - ${areaResult.parts.m} مرلہ - ${formatAreaFeet(areaResult.parts.f)} مربع فٹ (${marlaStd} فٹ/مرلہ)`
    : `${areaResult.parts.k} Kanal - ${areaResult.parts.m} Marla - ${formatAreaFeet(areaResult.parts.f)} Sq.Ft (${marlaStd} sq.ft/Marla)`;

  // ==================== TAB 3: KHATA SHARE DIVISION STATE ====================
  const [shareK, setShareK] = useState<string>('10');
  const [shareM, setShareM] = useState<string>('0');
  const [shareF, setShareF] = useState<string>('0');
  const [shareTotalShares, setShareTotalShares] = useState<string>('240');
  const [shareHolderShares, setShareHolderShares] = useState<string>('40');

  const shareResult = useMemo(
    () =>
      calculateKhataShare(
        parseFloat(shareK) || 0,
        parseFloat(shareM) || 0,
        parseFloat(shareF) || 0,
        parseFloat(shareTotalShares) || 1,
        parseFloat(shareHolderShares) || 0,
        marlaStd
      ),
    [shareK, shareM, shareF, shareTotalShares, shareHolderShares, marlaStd]
  );

  const shareStatementText = isUrdu
    ? `حصہ دار بحساب ${shareResult.holderShares} بٹہ ${shareResult.totalShares} تعدادی ${shareResult.holderParts.k} کنال - ${shareResult.holderParts.m} مرلہ - ${formatAreaFeet(shareResult.holderParts.f)} مربع فٹ (کل ${formatSqFtValue(shareResult.holderSqFt)} مربع فٹ، پیمانہ ${marlaStd}) کا حقدار و مالک ہے۔`
    : `Co-sharer holding ${shareResult.holderShares} / ${shareResult.totalShares} shares (${shareResult.ratioPct.toFixed(2)}%) is entitled to ${shareResult.holderParts.k} Kanal - ${shareResult.holderParts.m} Marla - ${formatAreaFeet(shareResult.holderParts.f)} Sq.Ft (Total ${formatSqFtValue(shareResult.holderSqFt)} sq.ft at ${marlaStd} sq.ft/Marla).`;

  // ==================== TAB 4: SHARIA INHERITANCE STATE ====================
  const loadSavedSharia = () => {
    try {
      const raw = localStorage.getItem(SHARIA_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };
  const initialSharia = useMemo(() => loadSavedSharia(), []);

  const [shariaDeceasedName, setShariaDeceasedName] = useState<string>(
    initialSharia?.deceasedName ?? ''
  );
  const [shariaMozaKhata, setShariaMozaKhata] = useState<string>(
    initialSharia?.mozaKhata ?? ''
  );
  const [shariaK, setShariaK] = useState<string>(initialSharia?.k ?? '10');
  const [shariaM, setShariaM] = useState<string>(initialSharia?.m ?? '0');
  const [shariaF, setShariaF] = useState<string>(initialSharia?.f ?? '0');
  const [shariaCash, setShariaCash] = useState<string>(initialSharia?.cash ?? '0');
  const [shariaGender, setShariaGender] = useState<'male' | 'female'>(
    initialSharia?.gender === 'female' ? 'female' : 'male'
  );
  const [shariaBaseOpt, setShariaBaseOpt] = useState<ShariaBaseOption>(
    initialSharia?.base || 'auto'
  );
  const [shariaHeirs, setShariaHeirs] = useState<ShariaHeirInput[]>(() => {
    if (Array.isArray(initialSharia?.heirs) && initialSharia.heirs.length > 0) {
      return initialSharia.heirs.map((h: ShariaHeirInput, i: number) => ({
        id: h.id || `h-${i}-${Date.now()}`,
        name: h.name || '',
        relation: h.relation || 'پسر',
      }));
    }
    return DEFAULT_SHARIA_HEIRS;
  });
  const [shariaEditMode, setShariaEditMode] = useState<boolean>(false);
  const heirInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  useEffect(() => {
    try {
      localStorage.setItem(
        SHARIA_STORAGE_KEY,
        JSON.stringify({
          deceasedName: shariaDeceasedName,
          mozaKhata: shariaMozaKhata,
          k: shariaK,
          m: shariaM,
          f: shariaF,
          cash: shariaCash,
          gender: shariaGender,
          base: shariaBaseOpt,
          heirs: shariaHeirs,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    shariaDeceasedName,
    shariaMozaKhata,
    shariaK,
    shariaM,
    shariaF,
    shariaCash,
    shariaGender,
    shariaBaseOpt,
    shariaHeirs,
  ]);

  const shariaResult = useMemo(
    () =>
      calculateShariaInheritance({
        k: parseFloat(shariaK) || 0,
        m: parseFloat(shariaM) || 0,
        f: parseFloat(shariaF) || 0,
        cashTotal: parseFloat(shariaCash) || 0,
        gender: shariaGender,
        baseOpt: shariaBaseOpt,
        heirs: shariaHeirs,
        standard: marlaStd,
      }),
    [shariaK, shariaM, shariaF, shariaCash, shariaGender, shariaBaseOpt, shariaHeirs, marlaStd]
  );

  const handleAddHeirRow = (focusNew = true) => {
    const newId = `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const lastRel = shariaHeirs[shariaHeirs.length - 1]?.relation;
    const defaultRel: ShariaRelation = lastRel === 'دختر' ? 'دختر' : 'پسر';
    setShariaHeirs((prev) => [...prev, { id: newId, name: '', relation: defaultRel }]);
    if (focusNew) {
      setTimeout(() => {
        heirInputRefs.current[newId]?.focus();
      }, 20);
    }
  };

  const handleCopyShariaTable = async () => {
    const headerLines = [
      isUrdu
        ? 'نقشہ شرعی تقسیم وراثت و حصص وارثان (فقہ حنفی)'
        : 'Hanafi Sharia Inheritance Share Distribution Schedule',
    ];
    if (shariaDeceasedName.trim()) {
      headerLines.push(
        `${isUrdu ? 'مرحوم / مرحومہ' : 'Deceased'}: ${shariaDeceasedName.trim()}`
      );
    }
    if (shariaMozaKhata.trim()) {
      headerLines.push(`${isUrdu ? 'موضع / کھاتہ' : 'Mauza / Khata'}: ${shariaMozaKhata.trim()}`);
    }
    headerLines.push(
      `${isUrdu ? 'کل متروکہ رقبہ' : 'Total Estate Area'}: ${shariaK || 0}K - ${shariaM || 0}M - ${shariaF || 0}SqFt (${marlaStd} sq.ft/Marla)`
    );
    const bodyLines = shariaResult.rows.map((r) => {
      const kmf = `${r.kmf.k} - ${r.kmf.m} - ${formatAreaFeet(r.kmf.f)}`;
      return [
        r.index,
        r.name,
        getShariaRelationLabel(r.relation, isUrdu),
        `${r.eachFrac.n}/${r.eachFrac.d}`,
        `${r.percent.toFixed(2)}%`,
        `${r.sihamDisplay}/${shariaResult.makhraj}`,
        kmf,
        ...(shariaResult.hasCash ? [`Rs. ${r.cashPkr.toLocaleString('en-US')}`] : []),
      ].join(' | ');
    });
    const footerLine = [
      isUrdu ? `کل میزان (${shariaResult.rows.length} ورثاء)` : `Total (${shariaResult.rows.length} heirs)`,
      shariaResult.totalFracDisplay,
      shariaResult.totalPctDisplay,
      `${shariaResult.totalSihamDisplay}/${shariaResult.makhraj}`,
      `${shariaResult.totalReconciledKmf.k} - ${shariaResult.totalReconciledKmf.m} - ${formatAreaFeet(
        shariaResult.totalReconciledKmf.f
      )}`,
      ...(shariaResult.hasCash
        ? [`Rs. ${shariaResult.totalReconciledCash.toLocaleString('en-US')}`]
        : []),
    ].join(' | ');

    try {
      await navigator.clipboard.writeText(
        `${headerLines.join('\n')}\n\n${bodyLines.join('\n')}\n${footerLine}`
      );
      showToast(
        isUrdu
          ? 'ناموں سمیت شرعی حصص کا مکمل جدول کاپی ہو گیا!'
          : 'Sharia inheritance schedule copied!'
      );
    } catch {
      showToast(isUrdu ? 'کاپی کرنے میں دشواری آئی۔' : 'Unable to copy.');
    }
  };

  const handlePrintActive = () => {
    if (receiptEditMode) {
      setReceiptEditMode(false);
    }
    if (shariaEditMode) {
      setShariaEditMode(false);
    }
    window.print();
  };

  const effectiveBrand = (chamberName || 'DEED WRITER · وثیقہ نویس').trim();
  const effectivePhone = (chamberPhone || '').trim();
  const effectiveAddr = (chamberAddress || '').trim();

  const renderMarlaStdSelector = (compact = false) => (
    <div
      className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 gap-1 no-print"
      role="group"
      aria-label={isUrdu ? 'مرلہ پیمانہ' : 'Marla Standard'}
    >
      {MARLA_STANDARDS.map((std) => {
        const active = Math.abs(marlaStd - std) < 1e-6;
        return (
          <button
            key={std}
            type="button"
            onClick={() => handleChangeStandard(std)}
            className={`${
              compact ? 'h-6 px-1.5 text-[11px]' : 'h-7 px-2.5 text-xs'
            } rounded font-mono font-bold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-emerald-700 text-white dark:bg-amber-400 dark:text-slate-950'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            {std}
          </button>
        );
      })}
    </div>
  );

  const tabsMeta: Array<{
    id: CalculatorTabId;
    labelUr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'tab-tax',
      labelUr: '۱۔ فیس و ٹیکس کیلکولیٹر',
      labelEn: '1. Stamp & FBR Tax',
      icon: Receipt,
    },
    {
      id: 'tab-area',
      labelUr: '۲۔ اراضی کنورٹر',
      labelEn: '2. Area Converter',
      icon: Ruler,
    },
    {
      id: 'tab-share',
      labelUr: '۳۔ کھاتہ حصص تقسیم',
      labelEn: '3. Khata Shares',
      icon: PieChart,
    },
    {
      id: 'tab-sharia',
      labelUr: '۴۔ شرعی وراثتی حصص',
      labelEn: '4. Sharia Inheritance',
      icon: Scale,
    },
  ];

  return (
    <div className={`w-full space-y-5 ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
      {/* Standalone Top Hero Banner when accessed via /calculator route */}
      {!embedded && (
        <PortalHeroBanner
          id="calculator-hero-banner"
          roleType="USER"
          variant="compact"
          isUrdu={isUrdu}
          headline={
            isUrdu
              ? 'فیس، اراضی، کھاتہ حصص اور شرعی وراثت کیلکولیٹر'
              : 'Registry Tax, Land Area, Share & Sharia Inheritance Suite'
          }
          badgeText={
            isUrdu ? 'اسٹامپ ڈیوٹی · FBR 236K/236C · PLRA' : 'e-Stamp · FBR 236K/236C · PLRA'
          }
          description={
            isUrdu
              ? 'پنجاب ای-اسٹامپ، ٹی ایم اے، ایف بی آر 236K/236C، پی ایل آر اے، کنال مرلہ سرسائی کنورژن، کھاتہ حصص تقسیم اور وارثان کے ناموں کے ساتھ پرنٹ ایبل شرعی تقسیم۔'
              : 'Calculate Punjab e-Stamp, TMA, FBR 236K/236C & PLRA fees, convert Kanal/Marla/Sq.Ft across 225–272.25 standards, split Khata shares, and print Hanafi Sharia schedules.'
          }
          sealSubtitle={effectiveBrand}
          sealTag={isUrdu ? 'ریونیو کیلکولیٹر سوٹ' : 'REVENUE CALCULATOR'}
          actions={
            (onBack || onGoHome) && (
              <div className="flex items-center gap-2 flex-wrap">
                {(onBack || tabHistory.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!stepBackInternal() && onBack) {
                        onBack();
                      }
                    }}
                    className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    {isUrdu ? (
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>{isUrdu ? 'واپس' : 'Back'}</span>
                  </button>
                )}
                {onGoHome && (
                  <button
                    type="button"
                    onClick={onGoHome}
                    className="px-3.5 h-9 rounded-lg bg-emerald-950/45 hover:bg-emerald-950/65 border border-emerald-200/35 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    <Home className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span>{isUrdu ? 'مرکزی صفحہ' : 'Main Page'}</span>
                  </button>
                )}
              </div>
            )
          }
        />
      )}

      <div className={`${embedded ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 pb-10'} space-y-5`}>
        {/* 4-Tab Workspace Navigation Bar */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <Calculator className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {isUrdu
                  ? 'اراضی، فیس و شرعی وراثت کیلکولیٹر'
                  : 'Revenue, Land & Inheritance Calculator'}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isUrdu
                  ? 'رجسٹری واجبات، پیمائش، کھاتہ تقسیم اور پرنٹ ایبل شرعی نقشہ'
                  : 'Tax receipt, bidirectional area conversion, Khata division & Sharia distribution'}
              </p>
            </div>
          </div>

          <div
            role="tablist"
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            {tabsMeta.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectTab(tab.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-emerald-700 text-white dark:bg-amber-400 dark:text-slate-950'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{isUrdu ? tab.labelUr : tab.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ================================================================= */}
        {/* TAB 1: REGISTRY TAX & FEE CALCULATOR (Stamp, TMA, 236K/236C, PLRA) */}
        {/* ================================================================= */}
        {activeTab === 'tab-tax' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Inputs */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 no-print">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-700 dark:text-amber-400 shrink-0" />
                  <span>{isUrdu ? 'رجسٹری کوائف درج کریں' : 'Enter Property & Filer Details'}</span>
                </h3>
                <button
                  type="button"
                  onClick={() => applyPresetPrice(1000000)}
                  className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{isUrdu ? 'ری سیٹ' : 'Reset'}</span>
                </button>
              </div>

              {/* Property Valuation */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                  {isUrdu
                    ? 'جائیداد کی مالیت / ڈی سی ریٹ (روپے میں):'
                    : 'Property Valuation / DC Rate (PKR):'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={taxPriceDisplay}
                    onChange={(e) => handlePriceInputChange(e.target.value)}
                    placeholder="1,000,000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus:border-emerald-600 dark:focus:border-amber-400 text-base font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                  />
                  <span className="absolute end-3 top-1/2 -translate-y-1/2 text-[11px] font-mono font-bold text-slate-400">
                    PKR
                  </span>
                </div>

                {/* Quick DC Valuation Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { labelUr: '۱۰ لاکھ', labelEn: '1M', val: 1000000 },
                    { labelUr: '۲۵ لاکھ', labelEn: '2.5M', val: 2500000 },
                    { labelUr: '۵۰ لاکھ', labelEn: '5M', val: 5000000 },
                    { labelUr: '۱ کروڑ', labelEn: '10M', val: 10000000 },
                    { labelUr: '۲ کروڑ', labelEn: '20M', val: 20000000 },
                  ].map((p) => (
                    <button
                      key={p.val}
                      type="button"
                      onClick={() => applyPresetPrice(p.val)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                        taxPriceRaw === p.val
                          ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {isUrdu ? p.labelUr : p.labelEn}
                    </button>
                  ))}
                </div>

                {taxResult.price > 0 && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                    {isUrdu
                      ? numberToUrduWordsPak(taxResult.price)
                      : numberToEnglishWordsPak(taxResult.price)}
                  </p>
                )}
              </div>

              {/* Locality / Region */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'علاقائی حدود (Local Tax):' : 'Local Jurisdiction (TMA / District Council):'}
                </label>
                <select
                  value={taxRegion}
                  onChange={(e) => setTaxRegion(e.target.value as TaxRegion)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none"
                >
                  <option value="rural">
                    {isUrdu
                      ? 'بیرون حدود کمیٹی (دیہی / ضلع کونسل 1%)'
                      : 'Outside Municipal Limits — Rural / District Council (1%)'}
                  </option>
                  <option value="urban">
                    {isUrdu
                      ? 'اندرون حدود کمیٹی (شہری / TMA 1%)'
                      : 'Within Municipal Limits — Urban / TMA (1%)'}
                  </option>
                </select>
              </div>

              {/* 1. BUYER TAX (Section 236K) */}
              <div className="p-3.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200 dark:border-sky-800/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-950 dark:text-sky-200">
                    {isUrdu ? 'خریدار کا ٹیکس (Section 236K)' : 'Buyer Tax (FBR Section 236K)'}
                  </span>
                  <span className="text-[11px] font-mono font-bold tabular-nums text-sky-800 dark:text-sky-300">
                    {isUrdu ? taxResult.buyerRateLabelUr : taxResult.buyerRateLabelEn}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  {[
                    { val: 'filer' as const, ur: 'فائلر (1.25%)', en: 'Filer 1.25%' },
                    { val: 'non_filer' as const, ur: 'نان فائلر (10.5%)', en: 'Non-Filer 10.5%' },
                    { val: 'custom' as const, ur: 'کسٹم %', en: 'Custom %' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setBuyerStatus(opt.val)}
                      className={`min-h-[32px] px-2 rounded-lg border transition-colors whitespace-nowrap ${
                        buyerStatus === opt.val
                          ? 'bg-sky-700 text-white border-sky-700 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isUrdu ? opt.ur : opt.en}
                    </button>
                  ))}
                </div>

                {buyerStatus === 'custom' && (
                  <div>
                    <label className="block text-[11px] font-bold text-sky-900 dark:text-sky-200 mb-1">
                      {isUrdu ? 'کسٹم خریدار شرح (% درج کریں):' : 'Custom Buyer Rate (%):'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.01}
                      value={buyerCustomRate}
                      onChange={(e) => setBuyerCustomRate(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-sky-300 dark:border-sky-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                )}
              </div>

              {/* 2. SELLER TAX (Section 236C) */}
              <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-950 dark:text-amber-200 select-none">
                    <input
                      type="checkbox"
                      checked={sellerEnabled}
                      onChange={(e) => setSellerEnabled(e.target.checked)}
                      className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                    />
                    <span>
                      {isUrdu
                        ? 'فروخت کنندہ / بائع کا ٹیکس (Section 236C)'
                        : 'Seller Tax (FBR Section 236C)'}
                    </span>
                  </label>
                  <span className="text-[11px] font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                    {isUrdu ? taxResult.sellerRateLabelUr : taxResult.sellerRateLabelEn}
                  </span>
                </div>

                <div
                  className={`grid grid-cols-3 gap-1.5 text-[11px] font-bold transition-opacity ${
                    sellerEnabled ? '' : 'opacity-40 pointer-events-none'
                  }`}
                >
                  {[
                    { val: 'filer' as const, ur: 'فائلر (2.75%)', en: 'Filer 2.75%' },
                    { val: 'non_filer' as const, ur: 'نان فائلر (11.5%)', en: 'Non-Filer 11.5%' },
                    { val: 'custom' as const, ur: 'کسٹم %', en: 'Custom %' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setSellerStatus(opt.val)}
                      className={`min-h-[32px] px-2 rounded-lg border transition-colors whitespace-nowrap ${
                        sellerStatus === opt.val
                          ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-400 dark:text-slate-950 dark:border-amber-400'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isUrdu ? opt.ur : opt.en}
                    </button>
                  ))}
                </div>

                {sellerEnabled && sellerStatus === 'custom' && (
                  <div>
                    <label className="block text-[11px] font-bold text-amber-900 dark:text-amber-200 mb-1">
                      {isUrdu ? 'کسٹم بائع شرح (% درج کریں):' : 'Custom Seller Rate (%):'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.01}
                      value={sellerCustomRate}
                      onChange={(e) => setSellerCustomRate(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                )}
              </div>

              {/* 3. PLRA & ARAZI MOAWIN FEES */}
              <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/70 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-950 dark:text-emerald-200 inline-flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                    <span>{isUrdu ? 'پی ایل آر اے و اراضی معاون فیس' : 'PLRA & Arazi Moawin Fees'}</span>
                  </span>
                  <span className="text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300">
                    {isUrdu ? taxResult.plraBadgeUr : taxResult.plraBadgeEn}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPlraMode('standard')}
                    className={`min-h-[32px] px-2 rounded-lg border transition-colors whitespace-nowrap ${
                      plraMode === 'standard'
                        ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isUrdu ? 'PLRA معیاری (0.1% — حد 50 لاکھ)' : 'PLRA Standard (0.1% — 5M Cap)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlraMode('custom')}
                    className={`min-h-[32px] px-2 rounded-lg border transition-colors whitespace-nowrap ${
                      plraMode === 'custom'
                        ? 'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-600'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {isUrdu ? 'کسٹم PLRA فیس' : 'Custom PLRA Fee'}
                  </button>
                </div>

                {plraMode === 'custom' && (
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-900 dark:text-emerald-200 mb-1">
                      {isUrdu ? 'کسٹم پی ایل آر اے چارجز (روپے):' : 'Custom PLRA Charges (PKR):'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={plraCustomFee}
                      onChange={(e) => setPlraCustomFee(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                )}

                <div className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-emerald-950 dark:text-emerald-200 select-none">
                      <input
                        type="checkbox"
                        checked={moawinEnabled}
                        onChange={(e) => {
                          const next = e.target.checked;
                          setMoawinEnabled(next);
                          try {
                            localStorage.setItem(MOAWIN_ENABLED_STORAGE_KEY, next ? 'true' : 'false');
                          } catch {
                            // ignore
                          }
                        }}
                        className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                      />
                      <span>{isUrdu ? 'اراضی معاون فیس شامل کریں' : 'Include Arazi Moawin Fee'}</span>
                    </label>
                    <span className="text-[11px] font-mono font-bold tabular-nums text-emerald-800 dark:text-emerald-300">
                      {moawinEnabled
                        ? `Rs. ${taxResult.moawinFee.toLocaleString('en-US')}`
                        : isUrdu
                        ? 'شامل نہیں'
                        : 'Excluded'}
                    </span>
                  </div>

                  <div
                    className={`flex items-center gap-2 transition-opacity ${
                      moawinEnabled ? '' : 'opacity-40 pointer-events-none'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 shrink-0">
                      {isUrdu ? 'فیس رقم (روپے):' : 'Fee (PKR):'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={100}
                      value={moawinFee}
                      onChange={(e) => {
                        const val = Math.max(0, parseFloat(e.target.value) || 0);
                        setMoawinFee(val);
                        try {
                          localStorage.setItem(MOAWIN_FEE_STORAGE_KEY, String(val));
                        } catch {
                          // ignore
                        }
                      }}
                      className="w-full px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-emerald-300 dark:border-emerald-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {isUrdu
                    ? 'خریدار سے دفعہ 236K اور بیچنے والے سے دفعہ 236C کے تحت ٹیکس وصول ہوتا ہے۔ PLRA سروس چارجز 0.1% (کم از کم Rs. 3,600 اور 50 لاکھ مالیت کے بعد زیادہ سے زیادہ Rs. 5,000 پر فکس) جبکہ رجسٹریشن فیس 1% (Rs. 500 تا Rs. 50,000) ہے۔'
                    : 'FBR Sec 236K applies to Buyer & 236C to Seller. PLRA charges are 0.1% (min Rs. 3,600, max Rs. 5,000 capped at 5M valuation); Sub-Registrar fee is 1% clamped Rs. 500–50,000.'}
                </span>
              </div>
            </div>

            {/* Right: Editable & Printable Breakdown Receipt */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 no-print">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'مکمل بریک ڈاؤن سرکاری واجبات و رسید'
                      : 'Complete Official Taxes & Fees Breakdown Receipt'}
                  </span>
                </h3>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (receiptEditMode) {
                        handleSaveReceiptHtml(true);
                        setReceiptEditMode(false);
                      } else {
                        setReceiptEditMode(true);
                      }
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 ${
                      receiptEditMode
                        ? 'bg-amber-500 text-slate-950 border-amber-500'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {receiptEditMode
                        ? isUrdu
                          ? 'ترمیم مکمل'
                          : 'Done Edit'
                        : isUrdu
                        ? 'متن ایڈٹ'
                        : 'Edit Text'}
                    </span>
                  </button>

                  {receiptEditMode && (
                    <button
                      type="button"
                      onClick={() => handleSaveReceiptHtml(true)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      <Save className="w-3.5 h-3.5 shrink-0" />
                      <span>{isUrdu ? 'محفوظ کریں' : 'Save'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyTaxReceipt}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUrdu ? 'رسید کاپی' : 'Copy'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintActive}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUrdu ? 'پرنٹ' : 'Print'}</span>
                  </button>
                </div>
              </div>

              {(receiptEditMode || savedCustomReceiptHtml) && (
                <div className="no-print p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    {savedCustomReceiptHtml
                      ? isUrdu
                        ? 'آپ کی کسٹم ایڈٹ شدہ رسید فعال ہے۔ حسابی فارمولے سے دوبارہ لنک کرنے کے لیے اصل بحال کریں۔'
                        : 'Custom edited receipt active. Reset to restore live formula calculations.'
                      : isUrdu
                      ? 'متن ایڈٹ موڈ: رسید کی کسی بھی تحریر یا قیمت پر کلک کر کے تبدیلی کریں۔'
                      : 'Edit mode active: click any label or amount in the receipt below to customize.'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(true)}
                    className="text-xs font-bold underline text-amber-900 dark:text-amber-300 whitespace-nowrap"
                  >
                    {isUrdu ? 'اصل ری سیٹ کریں' : 'Reset Original'}
                  </button>
                </div>
              )}

              {/* Printable Receipt Root */}
              <div className="printable-document bg-white text-slate-900 rounded-xl">
                <div className="print-only pb-3 mb-3 border-b-2 border-slate-900 text-center">
                  <div className="text-lg font-extrabold text-slate-950">
                    {isUrdu
                      ? 'تخمینہ سرکاری واجبات رجسٹری و انتقال اراضی'
                      : 'OFFICIAL PROPERTY TRANSFER & REGISTRY FEE ESTIMATE'}
                  </div>
                  <div className="text-xs text-slate-600 font-mono mt-0.5">
                    {effectiveBrand} · {new Date().toLocaleDateString('en-GB')}
                  </div>
                </div>

                {savedCustomReceiptHtml && !receiptEditMode ? (
                  <div
                    id="tax-receipt-container"
                    ref={receiptContainerRef}
                    className="space-y-3 rounded-xl p-1"
                    dangerouslySetInnerHTML={{ __html: sanitizeReceiptHtml(savedCustomReceiptHtml) }}
                  />
                ) : (
                  <div
                    id="tax-receipt-container"
                    ref={receiptContainerRef}
                    contentEditable={receiptEditMode}
                    suppressContentEditableWarning
                    spellCheck={false}
                    className={`space-y-3 rounded-xl transition-all ${
                      receiptEditMode
                        ? 'p-2 outline-2 outline-dashed outline-amber-500 bg-amber-50/30 cursor-text'
                        : ''
                    }`}
                  >
                    {/* Summary Bar */}
                    <div className="border border-slate-200 bg-slate-50 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-700">
                          {isUrdu ? 'جائیداد کی مالیت / ڈی سی ریٹ:' : 'Property Value / DC Rate:'}
                        </span>
                        <span className="font-mono font-black tabular-nums text-emerald-700 text-base">
                          Rs. {Math.round(taxResult.price).toLocaleString('en-US')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-700">
                          {isUrdu ? 'علاقائی حدود:' : 'Region:'}
                        </span>
                        <span className="font-bold text-slate-900 bg-white px-2.5 py-0.5 rounded-md border border-slate-200 text-xs">
                          {taxRegion === 'rural'
                            ? isUrdu
                              ? 'بیرون حدود کمیٹی (دیہی / ضلع کونسل 1%)'
                              : 'Rural / District Council (1%)'
                            : isUrdu
                            ? 'اندرون حدود کمیٹی (شہری / TMA 1%)'
                            : 'Urban / TMA (1%)'}
                        </span>
                      </div>
                    </div>

                    {/* Buyer Section */}
                    <div className="border border-sky-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                      <div className="bg-sky-100/75 font-bold p-2.5 flex justify-between items-center border-b border-sky-200 text-sky-950">
                        <span>
                          {isUrdu
                            ? '۱۔ خریدار کے واجب الادا اخراجات (Buyer Taxes & Fees)'
                            : '1. Buyer Payable Taxes & Fees'}
                        </span>
                        <span className="font-mono font-black tabular-nums text-sky-900">
                          Rs. {taxResult.buyerTotal.toLocaleString('en-US')}
                        </span>
                      </div>

                      <div className="divide-y divide-slate-100 text-slate-700 bg-white">
                        <div className="p-2.5 flex justify-between items-center gap-2">
                          <span>
                            {isUrdu ? 'اسٹامپ ڈیوٹی (1.5% پنجاب ای-اسٹامپ):' : 'Stamp Duty (1.5% Punjab e-Stamp):'}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-slate-900">
                            Rs. {taxResult.stampDuty.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="p-2.5 flex justify-between items-center gap-2">
                          <span>
                            {isUrdu ? 'ضلع کونسل / ٹی ایم اے فیس (1%):' : 'District Council / TMA Fee (1%):'}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-slate-900">
                            Rs. {taxResult.tmaTax.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="p-2.5 flex justify-between items-center gap-2 bg-sky-50/40">
                          <span className="font-bold text-sky-950">
                            {isUrdu
                              ? `خریدار ودہولڈنگ ٹیکس 236K (${taxResult.buyerRateLabelUr}):`
                              : `Buyer Withholding Tax 236K (${taxResult.buyerRateLabelEn}):`}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-sky-800 text-base">
                            Rs. {taxResult.buyerTax.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="p-2.5 flex justify-between items-center gap-2">
                          <span>
                            {isUrdu ? 'رجسٹریشن فیس (سب رجسٹرار برانچ):' : 'Registration Fee (Sub-Registrar):'}
                          </span>
                          <span className="font-mono font-bold tabular-nums text-slate-900">
                            Rs. {taxResult.regFee.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="p-2.5 flex justify-between items-center gap-2">
                          <span>{isUrdu ? taxResult.plraLabelUr : taxResult.plraLabelEn}</span>
                          <span className="font-mono font-bold tabular-nums text-slate-900">
                            Rs. {taxResult.plraFee.toLocaleString('en-US')}
                          </span>
                        </div>
                        {moawinEnabled && (
                          <div className="p-2.5 flex justify-between items-center gap-2 bg-emerald-50/40">
                            <span className="font-bold text-emerald-950">
                              {isUrdu ? 'اراضی معاون فیس (Arazi Moawin Fee):' : 'Arazi Moawin Service Fee:'}
                            </span>
                            <span className="font-mono font-bold tabular-nums text-emerald-800">
                              Rs. {taxResult.moawinFee.toLocaleString('en-US')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-2.5 bg-sky-50 flex justify-between items-center font-bold text-sky-950 border-t border-sky-200">
                        <span>{isUrdu ? 'میزان کل واجبات خریدار:' : 'Buyer Total Payable:'}</span>
                        <span className="font-mono font-black tabular-nums text-sky-900 text-base">
                          Rs. {taxResult.buyerTotal.toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>

                    {/* Seller Section */}
                    {sellerEnabled && (
                      <div className="border border-amber-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                        <div className="bg-amber-100/75 font-bold p-2.5 flex justify-between items-center border-b border-amber-200 text-amber-950">
                          <span>
                            {isUrdu
                              ? '۲۔ فروخت کنندہ / بائع کے واجبات (Seller Taxes)'
                              : '2. Seller Withholding Tax'}
                          </span>
                          <span className="font-mono font-black tabular-nums text-amber-900">
                            Rs. {taxResult.sellerTotal.toLocaleString('en-US')}
                          </span>
                        </div>
                        <div className="divide-y divide-amber-50 text-slate-700 bg-white">
                          <div className="p-2.5 flex justify-between items-center gap-2 bg-amber-50/40">
                            <span className="font-bold text-amber-950">
                              {isUrdu
                                ? `بائع ودہولڈنگ ٹیکس 236C (${taxResult.sellerRateLabelUr}):`
                                : `Seller Withholding Tax 236C (${taxResult.sellerRateLabelEn}):`}
                            </span>
                            <span className="font-mono font-bold tabular-nums text-amber-800 text-base">
                              Rs. {taxResult.sellerTax.toLocaleString('en-US')}
                            </span>
                          </div>
                        </div>
                        <div className="p-2.5 bg-amber-50 flex justify-between items-center font-bold text-amber-950 border-t border-amber-200">
                          <span>
                            {isUrdu
                              ? 'میزان کل واجبات فروخت کنندہ (بائع):'
                              : 'Seller Total Payable:'}
                          </span>
                          <span className="font-mono font-black tabular-nums text-amber-900 text-base">
                            Rs. {taxResult.sellerTotal.toLocaleString('en-US')}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Grand Total */}
                    <div className="p-4 bg-emerald-950 text-white rounded-xl border border-emerald-800 flex flex-wrap justify-between items-center gap-2">
                      <div>
                        <span className="text-xs text-amber-300 font-bold block">
                          {isUrdu
                            ? 'مجموعی کل سرکاری واجبات (Grand Total):'
                            : 'Grand Total Payable (Buyer + Seller):'}
                        </span>
                        <span className="text-[11px] text-emerald-200">
                          {isUrdu ? 'خریدار واجبات + بائع واجبات' : 'All Statutory & Service Levies'}
                        </span>
                      </div>
                      <span className="font-mono font-black tabular-nums text-amber-300 text-2xl">
                        Rs. {taxResult.grandTotal.toLocaleString('en-US')}
                      </span>
                    </div>
                  </div>
                )}

                {/* Chamber Print Footer */}
                <div className="mt-3 pt-2 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2 text-[11px] text-slate-600 font-sans">
                  <span>
                    <strong>{effectiveBrand}</strong>
                    {effectiveAddr ? ` — ${effectiveAddr}` : ''}
                  </span>
                  <span className="font-mono">
                    {effectivePhone ? `Contact: ${effectivePhone}` : 'Advisory Estimate Slip'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 2: LAND AREA CONVERTER */}
        {/* ================================================================= */}
        {activeTab === 'tab-area' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Inputs */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{isUrdu ? 'رقبہ درج کریں' : 'Enter Land Area'}</span>
                </h3>
                {renderMarlaStdSelector()}
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'کنال (Kanal):' : 'Kanal:'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={areaK}
                    onChange={(e) => handleAreaKmfChange(e.target.value, areaM, areaF)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'مرلہ (Marla):' : 'Marla:'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={19}
                    step={1}
                    value={areaM}
                    onChange={(e) => handleAreaKmfChange(areaK, e.target.value, areaF)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'مربع فٹ (Sq Ft):' : 'Sq.Ft:'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={marlaStd}
                    step="any"
                    value={areaF}
                    onChange={(e) => handleAreaKmfChange(areaK, areaM, e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                <span className="shrink mx-3 text-[11px] text-slate-400 font-bold">
                  {isUrdu ? 'یا مجموعی رقبہ درج کریں' : 'OR ENTER TOTAL DIRECTLY'}
                </span>
                <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu
                    ? 'براہِ راست کل مربع فٹ (Total Sq. Feet):'
                    : 'Direct Total Square Feet:'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={areaDirectSqFt}
                  onChange={(e) => handleAreaDirectSqFtChange(e.target.value)}
                  placeholder="5440"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'براہِ راست کل مرلے (Total Marlas):' : 'Direct Total Marlas:'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={areaDirectMarla}
                  onChange={(e) => handleAreaDirectMarlaChange(e.target.value)}
                  placeholder="20"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none focus:border-emerald-600"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-xs text-amber-950 dark:text-amber-200 leading-relaxed flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  {isUrdu ? (
                    <>
                      <strong>ریونیو قانون:</strong> ۱ کنال = ۲۰ مرلے، ۱ مرلہ = ۹ سرسائی ={' '}
                      <strong className="font-mono">{marlaStd}</strong> مربع فٹ، ۱ ایکڑ (۸ کنال) ={' '}
                      <strong className="font-mono">
                        {(160 * marlaStd).toLocaleString('en-US')}
                      </strong>{' '}
                      مربع فٹ۔
                    </>
                  ) : (
                    <>
                      <strong>Revenue Law:</strong> 1 Kanal = 20 Marla, 1 Marla = 9 Sarsahi ={' '}
                      <strong className="font-mono">{marlaStd}</strong> Sq.Ft, 1 Acre (8 Kanal) ={' '}
                      <strong className="font-mono">
                        {(160 * marlaStd).toLocaleString('en-US')}
                      </strong>{' '}
                      Sq.Ft.
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Right Outputs */}
            <div className="lg:col-span-7 printable-document bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>{isUrdu ? 'نتائج پیمائش (Conversion Output)' : 'Conversion Output'}</span>
                </h3>
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-amber-300">
                  {isUrdu ? `پیمانہ: ${marlaStd} فٹ فی مرلہ` : `Std: ${marlaStd} sq.ft / Marla`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {isUrdu ? 'مجموعی مربع فٹ:' : 'Total Sq. Feet:'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-xl sm:text-2xl text-amber-700 dark:text-amber-400 block">
                    {formatSqFtValue(areaResult.totalSqFt)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Square Feet</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {isUrdu ? 'مجموعی مرلے:' : 'Total Marlas:'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-xl sm:text-2xl text-emerald-700 dark:text-emerald-400 block">
                    {areaResult.totalMarlas.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Marlas</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {isUrdu ? 'مجموعی کنال:' : 'Total Kanals:'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-xl sm:text-2xl text-sky-700 dark:text-sky-400 block">
                    {areaResult.totalKanals.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">Kanals</span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {isUrdu ? 'ایکڑ (گھماؤ / 8 کنال):' : 'Acres (8 Kanals):'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-xl text-violet-700 dark:text-violet-400 block">
                    {areaResult.totalAcresRevenue.toFixed(4)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Std 43,560: {areaResult.totalAcresStandard.toFixed(4)}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {isUrdu ? 'مربع گز (Ghaz):' : 'Square Yards (Ghaz):'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-xl text-amber-700 dark:text-amber-300 block">
                    {areaResult.totalSqYards.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Sq.M: {areaResult.totalSqMeters.toFixed(2)}
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    {isUrdu ? 'سرسائی (Sarsahi):' : 'Sarsahi (9 / Marla):'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-xl text-teal-700 dark:text-teal-400 block">
                    {areaResult.totalSarsahi.toFixed(2)}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    Karam Sq: {areaResult.totalKaramSq.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 block mb-0.5">
                    {isUrdu ? 'سرکاری تحریری کیفیت:' : 'Formal Revenue Fard Notation:'}
                  </span>
                  <p className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {areaStatementText}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(areaStatementText);
                      showToast(
                        isUrdu ? 'رقبہ کی تفصیل کاپی کر لی گئی ہے!' : 'Area notation copied!'
                      );
                    } catch {
                      showToast(isUrdu ? 'کاپی کرنے میں دشواری آئی۔' : 'Unable to copy.');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 no-print"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{isUrdu ? 'کاپی' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 3: KHATA / KHEWAT SHARE DIVISION CALCULATOR */}
        {/* ================================================================= */}
        {activeTab === 'tab-share' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Inputs */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{isUrdu ? 'کوائف کھاتہ و کل رقبہ' : 'Khata / Khewat Land & Shares'}</span>
                </h3>
                {renderMarlaStdSelector()}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  {isUrdu ? 'کل رقبہ کھاتہ / کھیوٹ:' : 'Total Khata / Khewat Area:'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="block text-[10px] text-slate-500 mb-0.5">
                      {isUrdu ? 'کنال' : 'Kanal'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={shareK}
                      onChange={(e) => setShareK(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 mb-0.5">
                      {isUrdu ? 'مرلہ' : 'Marla'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={19}
                      step={1}
                      value={shareM}
                      onChange={(e) => setShareM(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 mb-0.5">
                      {isUrdu ? 'مربع فٹ' : 'Sq.Ft'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={marlaStd}
                      step="any"
                      value={shareF}
                      onChange={(e) => setShareF(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'کل سہام / حصے (Total Shares):' : 'Total Shares:'}
                  </label>
                  <input
                    type="number"
                    min={0.0001}
                    step="any"
                    value={shareTotalShares}
                    onChange={(e) => setShareTotalShares(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'مطلوبہ حصہ دار کے سہام:' : 'Holder Shares:'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={shareHolderShares}
                    onChange={(e) => setShareHolderShares(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 text-xs text-sky-950 dark:text-sky-200 leading-relaxed flex items-start gap-2">
                <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  {isUrdu
                    ? 'مثال: کل رقبہ ۱۰ کنال ہو اور کھاتہ کے ۲۴۰ حصے ہوں، تو ۴۰ حصص رکھنے والے وارث کا رقبہ اور بقیہ کھاتہ خودکار طور پر برابر حساب سے الگ ہو جائے گا (بلا کمی)۔'
                    : 'Example: If a 10-Kanal Khata has 240 total shares, a shareholder with 40 shares receives their exact proportional share with zero remainder discrepancy.'}
                </span>
              </div>
            </div>

            {/* Right Share Results */}
            <div className="lg:col-span-7 printable-document bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>{isUrdu ? 'رقبہ بموجب حصہ' : 'Calculated Share Area'}</span>
                </h3>
                <span className="text-xs font-mono font-bold tabular-nums text-amber-800 dark:text-amber-300">
                  {isUrdu
                    ? `نسبت: ${shareResult.holderShares} / ${shareResult.totalShares} (${shareResult.ratioPct.toFixed(2)}%)`
                    : `Ratio: ${shareResult.holderShares} / ${shareResult.totalShares} (${shareResult.ratioPct.toFixed(2)}%)`}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 text-center">
                  <span className="text-xs text-amber-800 dark:text-amber-300 font-bold block mb-1">
                    {isUrdu ? 'کنال (Kanal)' : 'Kanal'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-3xl text-amber-700 dark:text-amber-400">
                    {shareResult.holderParts.k}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 text-center">
                  <span className="text-xs text-emerald-800 dark:text-emerald-300 font-bold block mb-1">
                    {isUrdu ? 'مرلہ (Marla)' : 'Marla'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-3xl text-emerald-700 dark:text-emerald-400">
                    {shareResult.holderParts.m}
                  </span>
                </div>
                <div className="p-4 rounded-xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 text-center">
                  <span className="text-xs text-sky-800 dark:text-sky-300 font-bold block mb-1">
                    {isUrdu ? 'مربع فٹ (Sq Ft)' : 'Sq.Ft'}
                  </span>
                  <span className="font-mono font-black tabular-nums text-3xl text-sky-700 dark:text-sky-400">
                    {formatAreaFeet(shareResult.holderParts.f)}
                  </span>
                </div>
              </div>

              {/* Zero-shortfall reconciliation bar */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 flex flex-wrap justify-between gap-2">
                <span>
                  {isUrdu ? 'حصہ دار:' : 'Shareholder:'}{' '}
                  <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatSqFtValue(shareResult.holderSqFt)}
                  </strong>{' '}
                  {isUrdu ? 'فٹ' : 'sq.ft'} ({shareResult.holderSarsahi.toFixed(2)}{' '}
                  {isUrdu ? 'سرسائی' : 'Sarsahi'})
                </span>
                {!shareResult.isOverflow && (
                  <>
                    <span>
                      {isUrdu ? 'بقیہ کھاتہ:' : 'Remaining Khata:'}{' '}
                      <strong className="font-mono tabular-nums">
                        {shareResult.remParts.k}-{shareResult.remParts.m}-
                        {formatAreaFeet(shareResult.remParts.f)}
                      </strong>{' '}
                      ({formatSqFtValue(shareResult.remSqFt)} {isUrdu ? 'فٹ' : 'sq.ft'})
                    </span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-mono">
                      {isUrdu ? 'فرق: 0 فٹ ✔' : 'Diff: 0 sq.ft ✔'}
                    </span>
                  </>
                )}
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 space-y-2">
                <span className="text-xs text-emerald-800 dark:text-emerald-300 font-bold block">
                  {isUrdu ? 'عبارت برائے انتقال یا ڈیڈ آرڈر:' : 'Intiqal / Mutation Statement:'}
                </span>
                <p className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-relaxed">
                  {shareStatementText}
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 no-print">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(shareStatementText);
                      showToast(
                        isUrdu
                          ? 'حصص کی کیفیت کاپی کر لی گئی ہے!'
                          : 'Share statement copied!'
                      );
                    } catch {
                      showToast(isUrdu ? 'کاپی کرنے میں دشواری آئی۔' : 'Unable to copy.');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span>{isUrdu ? 'نتیجہ کاپی کریں' : 'Copy Statement'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* TAB 4: SHARIA INHERITANCE CALCULATOR WITH NAMED HEIRS */}
        {/* ================================================================= */}
        {activeTab === 'tab-sharia' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Named Heirs Builder */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3.5 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'شرعی وراثت مع نام وارثان'
                      : 'Sharia Inheritance & Named Heirs'}
                  </span>
                </h3>
                {renderMarlaStdSelector(true)}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'نام متوفی / متوفیہ:' : 'Deceased Name:'}
                  </label>
                  <input
                    type="text"
                    value={shariaDeceasedName}
                    onChange={(e) => setShariaDeceasedName(e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: محمد اسلم مرحوم' : 'e.g. Muhammad Aslam'}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'موضع / کھاتہ / انتقال:' : 'Mauza / Khata / Intiqal:'}
                  </label>
                  <input
                    type="text"
                    value={shariaMozaKhata}
                    onChange={(e) => setShariaMozaKhata(e.target.value)}
                    placeholder={isUrdu ? 'مثلاً: موضع حضرو، کھیوٹ 45' : 'e.g. Mauza Hazro, Khata 45'}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              {/* Estate Land + Cash */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                <div className="sm:col-span-8">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu
                      ? 'متروکہ رقبہ (کنال - مرلہ - فٹ):'
                      : 'Estate Land (Kanal - Marla - Sq.Ft):'}
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={shariaK}
                      onChange={(e) => setShariaK(e.target.value)}
                      title={isUrdu ? 'کنال' : 'Kanal'}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      max={19}
                      step={1}
                      value={shariaM}
                      onChange={(e) => setShariaM(e.target.value)}
                      title={isUrdu ? 'مرلہ' : 'Marla'}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      max={marlaStd}
                      step="any"
                      value={shariaF}
                      onChange={(e) => setShariaF(e.target.value)}
                      title={isUrdu ? 'مربع فٹ' : 'Sq.Ft'}
                      className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>
                <div className="sm:col-span-4">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'نقد رقم (روپے):' : 'Cash (PKR):'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={shariaCash}
                    onChange={(e) => setShariaCash(e.target.value)}
                    placeholder="0"
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold tabular-nums text-slate-900 dark:text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'میت کی جنس:' : 'Deceased Gender:'}
                  </label>
                  <select
                    value={shariaGender}
                    onChange={(e) =>
                      setShariaGender(e.target.value === 'female' ? 'female' : 'male')
                    }
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none"
                  >
                    <option value="male">
                      {isUrdu ? 'مرحوم (مرد — بیوہ)' : 'Male Deceased (Widow)'}
                    </option>
                    <option value="female">
                      {isUrdu ? 'مرحومہ (عورت — شوہر)' : 'Female Deceased (Husband)'}
                    </option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    {isUrdu ? 'کل سہام / مخرج:' : 'Makhraj / Siham Base:'}
                  </label>
                  <select
                    value={shariaBaseOpt}
                    onChange={(e) => setShariaBaseOpt(e.target.value as ShariaBaseOption)}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none"
                  >
                    <option value="auto">
                      {isUrdu ? 'خودکار (شرعی مخرج)' : 'Auto (Exact LCM)'}
                    </option>
                    <option value="240">{isUrdu ? '240 سہام' : '240 Siham'}</option>
                    <option value="2880">{isUrdu ? '2880 سہام' : '2880 Siham'}</option>
                    <option value="100">{isUrdu ? '100 فیصد' : '100 Percent'}</option>
                  </select>
                </div>
              </div>

              {/* Named Heirs List Builder */}
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isUrdu ? 'وارثان کے نام و رشتہ:' : 'Heir Names & Relations:'}</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setShariaHeirs((prev) => prev.map((h) => ({ ...h, name: '' })))
                      }
                      className="text-[11px] bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold px-2 py-1 rounded-lg whitespace-nowrap"
                    >
                      {isUrdu ? 'نام صاف' : 'Clear Names'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShariaGender('male');
                        setShariaHeirs(DEFAULT_SHARIA_HEIRS);
                      }}
                      className="text-[11px] bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-900 dark:text-amber-200 font-bold px-2 py-1 rounded-lg whitespace-nowrap"
                    >
                      {isUrdu ? 'نمونہ' : 'Sample'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddHeirRow(true)}
                      className="text-[11px] bg-emerald-700 hover:bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3" />
                      <span>{isUrdu ? 'نیا وارث' : 'Add Heir'}</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 max-h-[260px] overflow-y-auto pe-1">
                  {shariaHeirs.map((heir, idx) => {
                    const rowId = heir.id || `row-${idx}`;
                    return (
                      <div
                        key={rowId}
                        className="flex items-center gap-1.5 bg-white dark:bg-slate-900 p-1.5 rounded-lg border border-slate-200 dark:border-slate-800"
                      >
                        <span className="text-[11px] font-mono font-bold text-slate-400 w-5 text-center shrink-0">
                          {idx + 1}
                        </span>
                        <input
                          ref={(el) => {
                            heirInputRefs.current[rowId] = el;
                          }}
                          type="text"
                          value={heir.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setShariaHeirs((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, name: val } : item))
                            );
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddHeirRow(true);
                            }
                          }}
                          placeholder={isUrdu ? 'وارث کا نام...' : 'Heir full name...'}
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500"
                        />
                        <select
                          value={heir.relation}
                          onChange={(e) => {
                            const rel = e.target.value as ShariaRelation;
                            setShariaHeirs((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, relation: rel } : item))
                            );
                          }}
                          className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white outline-none shrink-0"
                        >
                          {SHARIA_RELATIONS.map((rel) => (
                            <option key={rel} value={rel}>
                              {getShariaRelationLabel(rel, isUrdu)}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setShariaHeirs((prev) => prev.filter((_, i) => i !== idx))
                          }
                          title={isUrdu ? 'حذف کریں' : 'Remove'}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-400 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isUrdu
                    ? 'ٹپ: نام لکھ کر Enter دبانے سے فوراً اگلے وارث کی لائن کھل جاتی ہے۔'
                    : 'Tip: Press Enter inside a name box to immediately add the next heir row.'}
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 text-[11px] text-emerald-950 dark:text-emerald-200 leading-relaxed flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  {isUrdu ? (
                    <>
                      <strong>شرعی اصول (فقہ حنفی):</strong> اولاد کی موجودگی میں بیوہ کو 1/8 (بغیر
                      اولاد 1/4)، شوہر کو 1/4 (بغیر اولاد 1/2)، والدین میں ہر ایک کو 1/6، اور بقیہ
                      مال بیٹوں و بیٹیوں میں بحساب <strong>2:1</strong> تقسیم ہوتا ہے۔
                    </>
                  ) : (
                    <>
                      <strong>Hanafi Jurisprudence:</strong> With children: Widow 1/8 (1/4 without),
                      Husband 1/4 (1/2 without), Father/Mother 1/6 each; residue divided 2:1 between
                      Sons and Daughters. Awl & Radd handled automatically.
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Right: Printable Official Sharia Schedule */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-slate-800 no-print">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>
                    {isUrdu
                      ? 'پرنٹ ایبل جدول شرعی تقسیم وراثت'
                      : 'Printable Sharia Inheritance Schedule'}
                  </span>
                </h3>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShariaEditMode((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 ${
                      shariaEditMode
                        ? 'bg-amber-400 text-slate-950 border-amber-400'
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {shariaEditMode
                        ? isUrdu
                          ? 'ترمیم مکمل'
                          : 'Done Edit'
                        : isUrdu
                        ? 'متن ایڈٹ'
                        : 'Edit Text'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyShariaTable}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUrdu ? 'کاپی جدول' : 'Copy Table'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintActive}
                    className="px-3 py-1.5 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Printer className="w-3.5 h-3.5 shrink-0" />
                    <span>{isUrdu ? 'پرنٹ جدول' : 'Print Table'}</span>
                  </button>
                </div>
              </div>

              {/* Printable Sheet */}
              <div
                id="sharia-print-sheet"
                contentEditable={shariaEditMode}
                suppressContentEditableWarning
                spellCheck={false}
                className={`printable-document bg-white text-slate-900 rounded-xl space-y-3 ${
                  shariaEditMode
                    ? 'p-2.5 outline-2 outline-dashed outline-amber-500 cursor-text'
                    : ''
                }`}
              >
                <div className="text-center border-b-2 border-slate-900 pb-2">
                  <h4 className="text-lg sm:text-xl font-black text-slate-950">
                    {isUrdu
                      ? 'نقشہ شرعی تقسیمِ وراثت و حصص وارثان (فقہ حنفی)'
                      : 'Hanafi Sharia Inheritance Distribution Schedule'}
                  </h4>
                  <p className="text-xs font-bold text-slate-700 mt-0.5">
                    {[
                      shariaDeceasedName.trim()
                        ? `${isUrdu ? 'مرحوم/مرحومہ' : 'Deceased'}: ${shariaDeceasedName.trim()}`
                        : null,
                      shariaMozaKhata.trim()
                        ? `${isUrdu ? 'موضع / کھاتہ' : 'Mauza / Khata'}: ${shariaMozaKhata.trim()}`
                        : null,
                      `${isUrdu ? 'تاریخ' : 'Date'}: ${new Date().toLocaleDateString('en-GB')}`,
                    ]
                      .filter(Boolean)
                      .join('  |  ')}
                  </p>
                </div>

                <div className="p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 flex flex-wrap justify-between gap-2">
                  <span>
                    {isUrdu ? 'کل متروکہ رقبہ:' : 'Total Land:'}{' '}
                    <strong className="font-mono tabular-nums">
                      {shariaK || 0} {isUrdu ? 'کنال' : 'K'} - {shariaM || 0}{' '}
                      {isUrdu ? 'مرلہ' : 'M'} - {shariaF || 0} {isUrdu ? 'فٹ' : 'SqFt'}
                    </strong>{' '}
                    <span className="text-slate-500 font-mono">
                      ({marlaStd} · {formatSqFtValue(shariaResult.totalSqFt)} sq.ft)
                    </span>
                  </span>
                  {shariaResult.hasCash && (
                    <span>
                      {isUrdu ? 'کل رقم:' : 'Cash:'}{' '}
                      <strong className="font-mono tabular-nums">
                        Rs. {shariaResult.cashTotal.toLocaleString('en-US')}
                      </strong>
                    </span>
                  )}
                  <span>
                    {isUrdu ? 'مخرج:' : 'Makhraj:'}{' '}
                    <strong className="font-mono tabular-nums">{shariaResult.makhraj}</strong>{' '}
                    {isUrdu ? 'سہام' : 'Siham'}
                  </span>
                </div>

                <div className="overflow-x-auto border border-slate-300 rounded-xl">
                  <table className="w-full text-xs sm:text-sm border-collapse">
                    <thead className="bg-emerald-950 text-amber-300">
                      <tr>
                        <th className="p-2 border-b border-slate-700 text-center w-10">
                          {isUrdu ? 'شمار' : '#'}
                        </th>
                        <th className="p-2 border-b border-slate-700 text-start">
                          {isUrdu ? 'نام وارث' : 'Heir Name'}
                        </th>
                        <th className="p-2 border-b border-slate-700 text-center">
                          {isUrdu ? 'رشتہ' : 'Relation'}
                        </th>
                        <th className="p-2 border-b border-slate-700 text-center">
                          {isUrdu ? 'شرعی حصہ (بٹہ)' : 'Fraction'}
                        </th>
                        <th className="p-2 border-b border-slate-700 text-center">
                          {isUrdu ? 'فیصد (%)' : 'Share %'}
                        </th>
                        <th className="p-2 border-b border-slate-700 text-center">
                          {isUrdu ? 'سہام' : 'Siham'}
                        </th>
                        <th className="p-2 border-b border-slate-700 text-center">
                          {isUrdu ? 'رقبہ (ک - م - ف)' : 'Area (K-M-F)'}
                        </th>
                        {shariaResult.hasCash && (
                          <th className="p-2 border-b border-slate-700 text-center">
                            {isUrdu ? 'رقوم (روپے)' : 'Cash (PKR)'}
                          </th>
                        )}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white">
                      {shariaResult.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={shariaResult.hasCash ? 8 : 7}
                            className="p-4 text-center text-slate-500"
                          >
                            {isUrdu
                              ? 'کم از کم ایک وارث شامل کریں'
                              : 'Add at least one heir row'}
                          </td>
                        </tr>
                      ) : (
                        shariaResult.rows.map((r) => (
                          <tr key={r.index} className="hover:bg-amber-50/40">
                            <td className="p-2 text-center font-mono tabular-nums font-bold text-slate-500">
                              {r.index}
                            </td>
                            <td
                              className={`p-2 font-bold ${
                                r.isPlaceholder ? 'text-slate-400 italic' : 'text-slate-950'
                              }`}
                            >
                              {r.name}
                            </td>
                            <td className="p-2 text-center font-bold text-slate-700">
                              {getShariaRelationLabel(r.relation, isUrdu)}
                            </td>
                            <td className="p-2 text-center font-mono tabular-nums font-bold text-sky-700">
                              {r.eachFrac.n} / {r.eachFrac.d}
                            </td>
                            <td className="p-2 text-center font-mono tabular-nums font-bold text-emerald-700">
                              {r.percent.toFixed(2)}%
                            </td>
                            <td className="p-2 text-center font-mono tabular-nums font-bold text-amber-800">
                              {r.sihamDisplay} / {shariaResult.makhraj}
                            </td>
                            <td className="p-2 text-center font-mono tabular-nums font-bold text-slate-900">
                              {r.kmf.k} - {r.kmf.m} - {formatAreaFeet(r.kmf.f)}
                            </td>
                            {shariaResult.hasCash && (
                              <td className="p-2 text-center font-mono tabular-nums font-bold text-emerald-800">
                                {r.cashPkr.toLocaleString('en-US')}
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>

                    {shariaResult.rows.length > 0 && (
                      <tfoot className="bg-amber-50 border-t-2 border-slate-700 font-bold text-slate-900">
                        <tr>
                          <td colSpan={3} className="p-2 text-start font-black text-slate-900">
                            {isUrdu
                              ? `کل میزان (${shariaResult.rows.length} ورثاء — فرق 0 فٹ):`
                              : `Grand Total (${shariaResult.rows.length} Heirs — 0 Diff):`}
                          </td>
                          <td className="p-2 text-center font-mono tabular-nums font-black text-sky-900">
                            {shariaResult.totalFracDisplay}
                          </td>
                          <td className="p-2 text-center font-mono tabular-nums font-black text-emerald-900">
                            {shariaResult.totalPctDisplay}
                          </td>
                          <td className="p-2 text-center font-mono tabular-nums font-black text-amber-900">
                            {shariaResult.totalSihamDisplay} / {shariaResult.makhraj}
                          </td>
                          <td className="p-2 text-center font-mono tabular-nums font-black text-slate-950">
                            {shariaResult.totalReconciledKmf.k} -{' '}
                            {shariaResult.totalReconciledKmf.m} -{' '}
                            {formatAreaFeet(shariaResult.totalReconciledKmf.f)}
                          </td>
                          {shariaResult.hasCash && (
                            <td className="p-2 text-center font-mono tabular-nums font-black text-emerald-900">
                              {shariaResult.totalReconciledCash.toLocaleString('en-US')}
                            </td>
                          )}
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>

                {/* Note / Warning Box */}
                <div
                  className={`p-2.5 rounded-xl border text-xs leading-relaxed ${
                    shariaResult.mismatchWarningUr
                      ? 'bg-rose-50 border-rose-300 text-rose-800 font-bold'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  {shariaResult.mismatchWarningUr ? (
                    <span className="inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        {isUrdu ? shariaResult.mismatchWarningUr : shariaResult.mismatchWarningEn}
                      </span>
                    </span>
                  ) : isUrdu ? (
                    shariaResult.raddOrAwlNoteUr ||
                    'تمام شرعی حصص درج کردہ وارثان کے ناموں کے مطابق 100% درست تناسب سے تقسیم ہو چکے ہیں۔ اگر اولاد اور والد دونوں حیات نہ ہوں تو کلالہ/عصبہ بھائی بہن کے لیے عالمِ دین یا تحصیل آفس سے تصدیق ضرور کروائیں۔'
                  ) : (
                    shariaResult.raddOrAwlNoteEn ||
                    'All Hanafi Sharia shares are reconciled 100% with zero remainder discrepancy. If deceased left no children and no father, consult an Islamic scholar or revenue officer for Kalala/Asaba siblings.'
                  )}
                </div>

                {/* Print Signature Row */}
                <div className="print-only pt-5">
                  <div className="flex justify-between items-end text-xs font-bold text-slate-900 px-2">
                    <div>
                      {isUrdu
                        ? 'تیار کردہ / دستخط: _____________________'
                        : 'Prepared By / Signature: _____________________'}
                    </div>
                    <div>
                      {isUrdu
                        ? 'تصدیق / مہر: _____________________'
                        : 'Attestation / Stamp: _____________________'}
                    </div>
                  </div>
                </div>

                {/* Chamber Print Footer */}
                <div className="mt-3 pt-2 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2 text-[11px] text-slate-600 font-sans">
                  <span>
                    <strong>{effectiveBrand}</strong>
                    {effectiveAddr ? ` — ${effectiveAddr}` : ''}
                  </span>
                  <span className="font-mono">
                    {effectivePhone ? `Contact: ${effectivePhone}` : 'Hanafi Sharia Schedule'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Non-blocking Confirmation Modal for Resetting Custom Receipt */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          onClick={() => setConfirmResetOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="font-bold text-base text-rose-700 dark:text-rose-400 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>{isUrdu ? 'اصل رسید بحال کریں؟' : 'Restore Original Receipt?'}</span>
            </h4>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {isUrdu
                ? 'کیا آپ اپنے محفوظ کردہ کسٹم متن کو ختم کر کے اصل حسابی رسید بحال کرنا چاہتے ہیں؟'
                : 'Do you want to clear your custom text edits and restore live formula-calculated values?'}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmResetReceipt}
                className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs"
              >
                {isUrdu ? 'ہاں، بحال کریں' : 'Yes, Restore'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-blocking Toast */}
      {toastText && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-950 text-amber-300 border border-amber-400/60 shadow-xl text-xs font-bold flex items-center gap-2 no-print">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastText}</span>
        </div>
      )}
    </div>
  );
};
