import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { resolvePortalDataPath } from './portalDataStore.ts';
import type { PortalAuthService } from './portalAuth.ts';

export type RetentionMinutes = 15 | 30 | 60;
export type PrintPaperSize = 'A4' | 'A3' | 'Legal' | 'Letter';
export type PrintPaymentMethod = 'cash' | 'jazzcash' | 'easypaisa' | 'bank_transfer';
export type PrintPaymentStatus = 'unpaid' | 'pending_verification' | 'confirmed' | 'failed';
export type PrintJobStatus =
  | 'uploaded'
  | 'awaiting_payment'
  | 'payment_confirmed'
  | 'queued'
  | 'printing'
  | 'completed'
  | 'printed' // legacy alias mapped seamlessly
  | 'failed';

export interface QrBrandingConfig {
  logoDataUrl: string;
  logoPlacement: 'inside' | 'below' | 'none';
  logoSizePct: number;
  disclaimerText: string;
  disclaimerPlacement: 'inside' | 'below';
  disclaimerFontStyle: 'sans' | 'serif' | 'bold' | 'mono';
  qrColor: string;
  borderColor: string;
  includeBrandingInPng: boolean;
}

export interface QrStylePreset {
  id: string;
  name: string;
  logoPlacement: 'inside' | 'below' | 'none';
  logoSizePct: number;
  disclaimerPlacement: 'inside' | 'below';
  disclaimerFontStyle: 'sans' | 'serif' | 'bold' | 'mono';
  qrColor: string;
  borderColor: string;
  includeBrandingInPng: boolean;
  disclaimerText?: string;
  createdAtMs: number;
}

export interface ShopRateCard {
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

export interface ShopPaymentConfig {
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

export interface ShopPrintConfig {
  shopCode: string;
  shopName: string;
  isActive: boolean;
  qrVersion: string;
  ownerEmail?: string;
  ownerVendorCode?: string;
  printerName: string;
  supportsDuplex: boolean;
  supportsColor: boolean;
  supportsA3: boolean;
  // Backward-compatible legacy rate fields synced with rateCard.a4Bw / a4Color
  bwRatePkr: number;
  colorRatePkr: number;
  duplexDiscountPct: number;
  rateCard: ShopRateCard;
  paymentConfig: ShopPaymentConfig;
  defaultRetentionMinutes: RetentionMinutes;
  requirePickupPin: boolean;
  agentApiKey: string;
  lastAgentHeartbeatMs?: number;
  qrBranding?: QrBrandingConfig;
  qrStylePresets?: QrStylePreset[];
  updatedAtMs: number;
}

export interface StoredPrintJob {
  id: string;
  shopCode: string;
  token: string;
  pickupPin: string;
  customerAccessToken: string;
  customerName: string;
  customerPhone?: string;
  kind: 'file' | 'text';
  fileName: string;
  fileType: string;
  fileSizeKb: number;
  textContent?: string;
  fileBuffer?: Buffer;
  copies: number;
  pageCountEstimate: number;
  pageRange: string;
  colorMode: 'bw' | 'color';
  duplex: 'single' | 'double';
  paperSize: PrintPaperSize;
  estimatedCostPkr: number;
  paymentMethod: PrintPaymentMethod;
  paymentStatus: PrintPaymentStatus;
  paymentReference?: string;
  paymentConfirmedBy?: string;
  paymentConfirmedAtMs?: number;
  notes: string;
  status: PrintJobStatus;
  failureReason?: string;
  printerName?: string;
  createdAtMs: number;
  expiresAtMs: number;
  printedAtMs?: number;
  source: 'qr-upload' | 'demo-sample';
}

export interface PublicPrintJobDto {
  id: string;
  shopCode: string;
  token: string;
  pickupPin: string;
  customerAccessToken?: string; // returned ONLY to submitting customer on creation
  customerName: string;
  customerPhone?: string;
  kind: 'file' | 'text';
  fileName: string;
  fileType: string;
  fileSizeKb: number;
  textContent?: string;
  hasFile: boolean;
  fileUrl?: string;
  copies: number;
  pageCountEstimate: number;
  pageRange: string;
  colorMode: 'bw' | 'color';
  duplex: 'single' | 'double';
  paperSize: PrintPaperSize;
  estimatedCostPkr: number;
  paymentMethod: PrintPaymentMethod;
  paymentStatus: PrintPaymentStatus;
  paymentReference?: string;
  paymentConfirmedBy?: string;
  paymentConfirmedAtMs?: number;
  notes: string;
  status: PrintJobStatus;
  failureReason?: string;
  printerName?: string;
  createdAtMs: number;
  expiresAtMs: number;
  printedAtMs?: number;
  source: 'qr-upload' | 'demo-sample';
}

/** Sanitized metadata-only history log (never stores document binaries or sensitive text). */
export interface PrintJobHistoryRecord {
  id: string;
  shopCode: string;
  token: string;
  customerName: string;
  fileName: string;
  paperSize: PrintPaperSize;
  colorMode: 'bw' | 'color';
  duplex: 'single' | 'double';
  copies: number;
  pageCountEstimate: number;
  estimatedCostPkr: number;
  paymentMethod: PrintPaymentMethod;
  paymentStatus: PrintPaymentStatus;
  paymentReference?: string;
  status: PrintJobStatus;
  createdAtMs: number;
  completedAtMs?: number;
  filePurged: boolean;
}

const MAX_ACTIVE_JOBS = 180;
const MAX_HISTORY_RECORDS = 1500;
const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB per file

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'text/plain',
]);

const SHOP_CONFIG_STORE_FILE = resolvePortalDataPath('deedwriter-qr-shops.json');
const JOBS_STORE_FILE = resolvePortalDataPath('deedwriter-qr-jobs.json');
const HISTORY_STORE_FILE = resolvePortalDataPath('deedwriter-qr-history.json');

const shopConfigs = new Map<string, ShopPrintConfig>();
const jobsStore = new Map<string, StoredPrintJob>();
const historyStore = new Map<string, PrintJobHistoryRecord>();
const shopTokenCounters = new Map<string, number>();
let totalAutoPurgedCount = 0;

interface SerializedPrintJob extends Omit<StoredPrintJob, 'fileBuffer'> {
  fileBufferBase64?: string;
}

function defaultRateCard(bw = 10, color = 30, duplexPct = 10): ShopRateCard {
  return {
    a4Bw: bw,
    a4Color: color,
    a3Bw: Math.max(bw * 2, 20),
    a3Color: Math.max(color * 2, 60),
    legalBw: Math.max(bw + 5, 15),
    legalColor: Math.max(color + 10, 40),
    letterBw: bw,
    letterColor: color,
    doubleSidedDiscountPct: duplexPct,
  };
}

function defaultPaymentConfig(): ShopPaymentConfig {
  return {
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
}

function normalizeShopConfig(raw: Partial<ShopPrintConfig>, shopCode: string): ShopPrintConfig {
  const bw = typeof raw.bwRatePkr === 'number' && Number.isFinite(raw.bwRatePkr) ? raw.bwRatePkr : 10;
  const color = typeof raw.colorRatePkr === 'number' && Number.isFinite(raw.colorRatePkr) ? raw.colorRatePkr : 30;
  const dup =
    typeof raw.duplexDiscountPct === 'number' && Number.isFinite(raw.duplexDiscountPct)
      ? raw.duplexDiscountPct
      : 10;
  const baseRates = defaultRateCard(bw, color, dup);
  const rc: ShopRateCard = {
    a4Bw: Number.isFinite(raw.rateCard?.a4Bw) ? Number(raw.rateCard!.a4Bw) : baseRates.a4Bw,
    a4Color: Number.isFinite(raw.rateCard?.a4Color) ? Number(raw.rateCard!.a4Color) : baseRates.a4Color,
    a3Bw: Number.isFinite(raw.rateCard?.a3Bw) ? Number(raw.rateCard!.a3Bw) : baseRates.a3Bw,
    a3Color: Number.isFinite(raw.rateCard?.a3Color) ? Number(raw.rateCard!.a3Color) : baseRates.a3Color,
    legalBw: Number.isFinite(raw.rateCard?.legalBw) ? Number(raw.rateCard!.legalBw) : baseRates.legalBw,
    legalColor: Number.isFinite(raw.rateCard?.legalColor) ? Number(raw.rateCard!.legalColor) : baseRates.legalColor,
    letterBw: Number.isFinite(raw.rateCard?.letterBw) ? Number(raw.rateCard!.letterBw) : baseRates.letterBw,
    letterColor: Number.isFinite(raw.rateCard?.letterColor) ? Number(raw.rateCard!.letterColor) : baseRates.letterColor,
    doubleSidedDiscountPct: Number.isFinite(raw.rateCard?.doubleSidedDiscountPct)
      ? Number(raw.rateCard!.doubleSidedDiscountPct)
      : baseRates.doubleSidedDiscountPct,
  };

  const pcDefaults = defaultPaymentConfig();
  const pc: ShopPaymentConfig = {
    cashEnabled: typeof raw.paymentConfig?.cashEnabled === 'boolean' ? raw.paymentConfig.cashEnabled : pcDefaults.cashEnabled,
    jazzcashEnabled:
      typeof raw.paymentConfig?.jazzcashEnabled === 'boolean' ? raw.paymentConfig.jazzcashEnabled : pcDefaults.jazzcashEnabled,
    easypaisaEnabled:
      typeof raw.paymentConfig?.easypaisaEnabled === 'boolean'
        ? raw.paymentConfig.easypaisaEnabled
        : pcDefaults.easypaisaEnabled,
    bankTransferEnabled:
      typeof raw.paymentConfig?.bankTransferEnabled === 'boolean'
        ? raw.paymentConfig.bankTransferEnabled
        : pcDefaults.bankTransferEnabled,
    jazzcashNumber: typeof raw.paymentConfig?.jazzcashNumber === 'string' ? raw.paymentConfig.jazzcashNumber : '',
    easypaisaNumber: typeof raw.paymentConfig?.easypaisaNumber === 'string' ? raw.paymentConfig.easypaisaNumber : '',
    bankAccountTitle: typeof raw.paymentConfig?.bankAccountTitle === 'string' ? raw.paymentConfig.bankAccountTitle : '',
    bankAccountNumber: typeof raw.paymentConfig?.bankAccountNumber === 'string' ? raw.paymentConfig.bankAccountNumber : '',
    bankName: typeof raw.paymentConfig?.bankName === 'string' ? raw.paymentConfig.bankName : '',
  };

  return {
    shopCode,
    shopName: typeof raw.shopName === 'string' && raw.shopName.trim() ? raw.shopName : `Counter ${shopCode}`,
    isActive: typeof raw.isActive === 'boolean' ? raw.isActive : true,
    qrVersion: typeof raw.qrVersion === 'string' && raw.qrVersion.trim() ? raw.qrVersion : 'v1',
    ownerEmail: typeof raw.ownerEmail === 'string' ? raw.ownerEmail : undefined,
    ownerVendorCode: typeof raw.ownerVendorCode === 'string' ? raw.ownerVendorCode : undefined,
    printerName: typeof raw.printerName === 'string' && raw.printerName.trim() ? raw.printerName : 'Default Office Printer',
    supportsDuplex: typeof raw.supportsDuplex === 'boolean' ? raw.supportsDuplex : true,
    supportsColor: typeof raw.supportsColor === 'boolean' ? raw.supportsColor : true,
    supportsA3: typeof raw.supportsA3 === 'boolean' ? raw.supportsA3 : true,
    bwRatePkr: rc.a4Bw,
    colorRatePkr: rc.a4Color,
    duplexDiscountPct: rc.doubleSidedDiscountPct,
    rateCard: rc,
    paymentConfig: pc,
    defaultRetentionMinutes:
      raw.defaultRetentionMinutes === 15 || raw.defaultRetentionMinutes === 60 ? raw.defaultRetentionMinutes : 30,
    requirePickupPin: typeof raw.requirePickupPin === 'boolean' ? raw.requirePickupPin : true,
    agentApiKey:
      typeof raw.agentApiKey === 'string' && raw.agentApiKey.trim()
        ? raw.agentApiKey
        : `dwq_${crypto.randomBytes(12).toString('hex')}`,
    lastAgentHeartbeatMs: typeof raw.lastAgentHeartbeatMs === 'number' ? raw.lastAgentHeartbeatMs : undefined,
    qrBranding: raw.qrBranding || {
      logoDataUrl: '',
      logoPlacement: 'inside',
      logoSizePct: 22,
      disclaimerText: '',
      disclaimerPlacement: 'inside',
      disclaimerFontStyle: 'sans',
      qrColor: '#064e3b',
      borderColor: '#064e3b',
      includeBrandingInPng: true,
    },
    qrStylePresets: Array.isArray(raw.qrStylePresets) ? raw.qrStylePresets : [],
    updatedAtMs: typeof raw.updatedAtMs === 'number' ? raw.updatedAtMs : Date.now(),
  };
}

function loadShopConfigsFromDisk(): void {
  try {
    if (!fs.existsSync(SHOP_CONFIG_STORE_FILE)) return;
    const raw = fs.readFileSync(SHOP_CONFIG_STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Record<string, Partial<ShopPrintConfig>>;
    if (!parsed || typeof parsed !== 'object') return;
    for (const [code, cfg] of Object.entries(parsed)) {
      if (cfg && typeof cfg === 'object') {
        const cleanCode = sanitizeShopCode(cfg.shopCode || code);
        shopConfigs.set(cleanCode, normalizeShopConfig(cfg, cleanCode));
      }
    }
  } catch {
    // Ignore corrupt temp store file
  }
}

function persistShopConfigsToDisk(): void {
  try {
    const obj: Record<string, ShopPrintConfig> = {};
    for (const [k, v] of shopConfigs.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(SHOP_CONFIG_STORE_FILE, JSON.stringify(obj), 'utf-8');
  } catch {
    // Ignore non-fatal tmp write failures
  }
}

function loadHistoryFromDisk(): void {
  try {
    if (!fs.existsSync(HISTORY_STORE_FILE)) return;
    const raw = fs.readFileSync(HISTORY_STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as PrintJobHistoryRecord[];
    if (!Array.isArray(parsed)) return;
    for (const item of parsed) {
      if (item && typeof item.id === 'string') {
        historyStore.set(item.id, item);
      }
    }
  } catch {
    // Ignore corrupt history file
  }
}

function persistHistoryToDisk(): void {
  try {
    const ordered = Array.from(historyStore.values())
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, MAX_HISTORY_RECORDS);
    fs.writeFileSync(HISTORY_STORE_FILE, JSON.stringify(ordered), 'utf-8');
  } catch {
    // Ignore non-fatal write errors
  }
}

function upsertHistoryFromJob(job: StoredPrintJob, filePurged = false): void {
  const existing = historyStore.get(job.id);
  historyStore.set(job.id, {
    id: job.id,
    shopCode: job.shopCode,
    token: job.token,
    customerName: job.customerName,
    fileName: job.fileName,
    paperSize: job.paperSize,
    colorMode: job.colorMode,
    duplex: job.duplex,
    copies: job.copies,
    pageCountEstimate: job.pageCountEstimate,
    estimatedCostPkr: job.estimatedCostPkr,
    paymentMethod: job.paymentMethod,
    paymentStatus: job.paymentStatus,
    paymentReference: job.paymentReference,
    status: job.status === 'printed' ? 'completed' : job.status,
    createdAtMs: job.createdAtMs,
    completedAtMs: job.printedAtMs ?? existing?.completedAtMs,
    filePurged: filePurged || !job.fileBuffer,
  });
  persistHistoryToDisk();
}

function loadJobsFromDisk(): void {
  try {
    if (!fs.existsSync(JOBS_STORE_FILE)) return;
    const raw = fs.readFileSync(JOBS_STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as SerializedPrintJob[];
    if (!Array.isArray(parsed)) return;
    const now = Date.now();
    for (const item of parsed) {
      if (!item || typeof item !== 'object' || typeof item.id !== 'string') continue;
      if (typeof item.expiresAtMs !== 'number' || item.expiresAtMs <= now) continue;
      const { fileBufferBase64, ...rest } = item;
      const job: StoredPrintJob = {
        ...rest,
        customerAccessToken: rest.customerAccessToken || crypto.randomBytes(16).toString('hex'),
        paymentMethod: rest.paymentMethod || 'cash',
        paymentStatus: rest.paymentStatus || 'unpaid',
        paperSize:
          rest.paperSize === 'A3' || rest.paperSize === 'Legal' || rest.paperSize === 'Letter'
            ? rest.paperSize
            : 'A4',
        fileBuffer:
          typeof fileBufferBase64 === 'string' && fileBufferBase64.length > 0
            ? Buffer.from(fileBufferBase64, 'base64')
            : undefined,
      };
      jobsStore.set(job.id, job);
      const tokenMatch = /^PRT-(\d+)$/.exec(String(job.token || ''));
      if (tokenMatch) {
        const num = Number(tokenMatch[1]);
        const current = shopTokenCounters.get(job.shopCode) ?? 100;
        if (num > current) {
          shopTokenCounters.set(job.shopCode, num);
        }
      }
    }
  } catch {
    // Ignore corrupt temp queue store
  }
}

function persistJobsToDisk(): void {
  try {
    const now = Date.now();
    const serialized: SerializedPrintJob[] = [];
    let accumulatedBase64Chars = 0;
    const MAX_DISK_B64_CHARS = 28 * 1024 * 1024;
    const ordered = Array.from(jobsStore.values())
      .filter((j) => j.expiresAtMs > now)
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
    for (const job of ordered) {
      const { fileBuffer, ...rest } = job;
      let b64: string | undefined;
      if (fileBuffer && fileBuffer.byteLength > 0) {
        const candidate = fileBuffer.toString('base64');
        if (accumulatedBase64Chars + candidate.length <= MAX_DISK_B64_CHARS) {
          b64 = candidate;
          accumulatedBase64Chars += candidate.length;
        }
      }
      serialized.push(b64 ? { ...rest, fileBufferBase64: b64 } : rest);
    }
    fs.writeFileSync(JOBS_STORE_FILE, JSON.stringify(serialized), 'utf-8');
  } catch {
    // Ignore non-fatal tmp write failures
  }
}

loadShopConfigsFromDisk();
loadHistoryFromDisk();
loadJobsFromDisk();

function sanitizeShopCode(raw: unknown): string {
  const cleaned = String(raw || 'MAE-COUNTER-01')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 28);
  return cleaned || 'MAE-COUNTER-01';
}

function getOrCreateShopConfig(rawShopCode: unknown): ShopPrintConfig {
  const shopCode = sanitizeShopCode(rawShopCode);
  let cfg = shopConfigs.get(shopCode);
  if (!cfg) {
    cfg = normalizeShopConfig({ shopCode }, shopCode);
    shopConfigs.set(shopCode, cfg);
    persistShopConfigsToDisk();
  }
  return cfg;
}

function nextTokenForShop(shopCode: string): string {
  const current = shopTokenCounters.get(shopCode) ?? 100;
  const next = current + 1;
  shopTokenCounters.set(shopCode, next);
  return `PRT-${next}`;
}

/**
 * Parses page range strings like "1-3, 5, 8-10" to count selected pages.
 * Falls back cleanly to pageCountEstimate when "All" or invalid.
 */
function countEffectivePages(pageCountEstimate: number, pageRange: string): number {
  const clean = (pageRange || 'All').trim();
  if (!clean || clean.toLowerCase() === 'all') {
    return Math.max(1, pageCountEstimate);
  }
  const uniquePages = new Set<number>();
  const parts = clean.split(',');
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(trimmed);
    if (rangeMatch) {
      const a = Math.max(1, Math.min(500, Number(rangeMatch[1])));
      const b = Math.max(1, Math.min(500, Number(rangeMatch[2])));
      const start = Math.min(a, b);
      const end = Math.max(a, b);
      for (let p = start; p <= end && uniquePages.size < 500; p++) {
        uniquePages.add(p);
      }
    } else if (/^\d+$/.test(trimmed)) {
      const p = Math.max(1, Math.min(500, Number(trimmed)));
      uniquePages.add(p);
    }
  }
  return uniquePages.size > 0 ? uniquePages.size : Math.max(1, pageCountEstimate);
}

function getUnitRatePkr(cfg: ShopPrintConfig, paperSize: PrintPaperSize, colorMode: 'bw' | 'color'): number {
  const rc = cfg.rateCard;
  if (paperSize === 'A3') return colorMode === 'color' ? rc.a3Color : rc.a3Bw;
  if (paperSize === 'Legal') return colorMode === 'color' ? rc.legalColor : rc.legalBw;
  if (paperSize === 'Letter') return colorMode === 'color' ? rc.letterColor : rc.letterBw;
  return colorMode === 'color' ? rc.a4Color : rc.a4Bw;
}

function calculateEstimatedCost(
  cfg: ShopPrintConfig,
  copies: number,
  pages: number,
  pageRange: string,
  paperSize: PrintPaperSize,
  colorMode: 'bw' | 'color',
  duplex: 'single' | 'double'
): number {
  const unitRate = getUnitRatePkr(cfg, paperSize, colorMode);
  const effectivePages = countEffectivePages(pages, pageRange);
  const rawTotal = Math.max(1, copies) * effectivePages * unitRate;
  const discountPct = cfg.rateCard.doubleSidedDiscountPct ?? cfg.duplexDiscountPct ?? 0;
  if (duplex === 'double' && discountPct > 0) {
    return Math.max(unitRate, Math.round(rawTotal * (1 - discountPct / 100)));
  }
  return Math.round(rawTotal);
}

function purgeExpiredJobs(): number {
  const now = Date.now();
  let removed = 0;
  for (const [id, job] of jobsStore.entries()) {
    if (job.expiresAtMs <= now) {
      job.fileBuffer = undefined;
      upsertHistoryFromJob(job, true);
      jobsStore.delete(id);
      removed += 1;
    }
  }
  if (removed > 0) {
    totalAutoPurgedCount += removed;
    persistJobsToDisk();
  }
  return removed;
}

function evictOldestIfOverLimit(): void {
  if (jobsStore.size < MAX_ACTIVE_JOBS) return;
  const ordered = Array.from(jobsStore.values()).sort((a, b) => {
    const aDone = a.status === 'completed' || a.status === 'printed' || a.status === 'failed';
    const bDone = b.status === 'completed' || b.status === 'printed' || b.status === 'failed';
    if (aDone && !bDone) return -1;
    if (bDone && !aDone) return 1;
    return a.createdAtMs - b.createdAtMs;
  });
  while (jobsStore.size >= MAX_ACTIVE_JOBS && ordered.length > 0) {
    const oldest = ordered.shift();
    if (oldest) {
      oldest.fileBuffer = undefined;
      upsertHistoryFromJob(oldest, true);
      jobsStore.delete(oldest.id);
    }
  }
}

function timingSafeEquals(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function toDto(job: StoredPrintJob, includeCustomerToken = false): PublicPrintJobDto {
  const hasFile = Boolean(job.fileBuffer && job.fileBuffer.length > 0);
  const tokenQuery =
    includeCustomerToken && job.customerAccessToken
      ? `?token=${encodeURIComponent(job.customerAccessToken)}`
      : '';
  return {
    id: job.id,
    shopCode: job.shopCode,
    token: job.token,
    pickupPin: job.pickupPin,
    ...(includeCustomerToken ? { customerAccessToken: job.customerAccessToken } : {}),
    customerName: job.customerName,
    customerPhone: job.customerPhone,
    kind: job.kind,
    fileName: job.fileName,
    fileType: job.fileType,
    fileSizeKb: job.fileSizeKb,
    textContent: job.textContent,
    hasFile,
    fileUrl: hasFile ? `/api/qr-print/jobs/${encodeURIComponent(job.id)}/file${tokenQuery}` : undefined,
    copies: job.copies,
    pageCountEstimate: job.pageCountEstimate,
    pageRange: job.pageRange,
    colorMode: job.colorMode,
    duplex: job.duplex,
    paperSize: job.paperSize,
    estimatedCostPkr: job.estimatedCostPkr,
    paymentMethod: job.paymentMethod,
    paymentStatus: job.paymentStatus,
    paymentReference: job.paymentReference,
    paymentConfirmedBy: job.paymentConfirmedBy,
    paymentConfirmedAtMs: job.paymentConfirmedAtMs,
    notes: job.notes,
    status: job.status,
    failureReason: job.failureReason,
    printerName: job.printerName,
    createdAtMs: job.createdAtMs,
    expiresAtMs: job.expiresAtMs,
    printedAtMs: job.printedAtMs,
    source: job.source,
  };
}

let cronStarted = false;

export function createQrPrintRouter(portalAuth?: PortalAuthService) {
  const router = express.Router();
  router.use(['/qr-print', '/agent'], express.json({ limit: '50mb' }));

  const uploadRateMap = new Map<string, { count: number; resetAt: number }>();
  const checkRateLimit = (req: Request, maxPerMinute: number): boolean => {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    const ip = forwarded || req.ip || 'local';
    const now = Date.now();
    const entry = uploadRateMap.get(ip);
    if (!entry || entry.resetAt <= now) {
      uploadRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
      if (uploadRateMap.size > 1000) {
        for (const [k, v] of uploadRateMap.entries()) {
          if (v.resetAt <= now) uploadRateMap.delete(k);
        }
      }
      return true;
    }
    if (entry.count >= maxPerMinute) return false;
    entry.count += 1;
    return true;
  };

  if (portalAuth) {
    router.use('/qr-print', async (req: Request, _res: Response, next) => {
      try {
        const session = await portalAuth.extractPortalSession(req);
        if (session) {
          req.portalAuth = session;
        }
      } catch {
        // Walk-in customer request
      }
      return next();
    });
  }

  if (!cronStarted) {
    cronStarted = true;
    const interval = setInterval(() => {
      purgeExpiredJobs();
    }, 15_000);
    interval.unref?.();
  }

  // -------------------------------------------------------------------------
  // Authorization & Multi-Vendor Isolation Helpers
  // -------------------------------------------------------------------------
  const isCounterOperator = (req: Request): boolean => {
    const s = req.portalAuth;
    return Boolean(s && (s.isAdmin || s.role === 'vendor'));
  };

  const canManageShop = (req: Request, cfg: ShopPrintConfig): boolean => {
    const s = req.portalAuth;
    if (!s) return false;
    if (s.isAdmin) return true;
    if (s.role !== 'vendor') return false;
    // Strict multi-vendor isolation: if counter already has an ownerEmail, only that vendor or Admin can access it
    if (cfg.ownerEmail && cfg.ownerEmail.toLowerCase() !== s.email.toLowerCase()) {
      return false;
    }
    return true;
  };

  const requireShopManager = (req: Request, res: Response, cfg: ShopPrintConfig): boolean => {
    if (!req.portalAuth) {
      res.status(401).json({
        error: 'Sign in as a registered Vendor or Administrator to manage this printing counter.',
        code: 'AUTH_REQUIRED',
      });
      return false;
    }
    if (!canManageShop(req, cfg)) {
      res.status(403).json({
        error: 'Access denied. You can only manage your own assigned printing counter.',
        code: 'VENDOR_ISOLATION_DENIED',
      });
      return false;
    }
    // Bind vendor ownership on first authenticated vendor action
    if (!req.portalAuth.isAdmin && req.portalAuth.role === 'vendor' && !cfg.ownerEmail) {
      cfg.ownerEmail = req.portalAuth.email.toLowerCase();
      shopConfigs.set(cfg.shopCode, cfg);
      persistShopConfigsToDisk();
    }
    return true;
  };

  const authorizeAgent = (req: Request, shopCode: string): boolean => {
    const cfg = getOrCreateShopConfig(shopCode);
    const authHeader = String(req.headers.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const xKey = String(req.headers['x-agent-key'] || '').trim();
    const provided = bearer || xKey;
    return Boolean(provided && timingSafeEquals(provided, cfg.agentApiKey));
  };

  const hasValidCustomerJobToken = (req: Request, job: StoredPrintJob): boolean => {
    const queryTok = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const headerTok = String(req.headers['x-job-token'] || '').trim();
    const provided = headerTok || queryTok;
    return Boolean(provided && job.customerAccessToken && timingSafeEquals(provided, job.customerAccessToken));
  };

  const toClientShopConfig = (cfg: ShopPrintConfig, includeSecretKey: boolean): ShopPrintConfig =>
    includeSecretKey ? cfg : { ...cfg, agentApiKey: '' };

  const clampRate = (val: unknown, fallback: number, max = 3000): number => {
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Math.max(1, Math.min(max, Math.round(val)));
    }
    return fallback;
  };

  const applyShopConfigPatch = (cfg: ShopPrintConfig, body: Partial<ShopPrintConfig>): void => {
    if (typeof body.shopName === 'string' && body.shopName.trim()) {
      cfg.shopName = body.shopName.trim().slice(0, 80);
    }
    if (typeof body.printerName === 'string' && body.printerName.trim()) {
      cfg.printerName = body.printerName.trim().slice(0, 80);
    }
    if (typeof body.supportsDuplex === 'boolean') cfg.supportsDuplex = body.supportsDuplex;
    if (typeof body.supportsColor === 'boolean') cfg.supportsColor = body.supportsColor;
    if (typeof body.supportsA3 === 'boolean') cfg.supportsA3 = body.supportsA3;

    // Rate card patch (supports both granular rateCard and legacy bwRatePkr/colorRatePkr)
    if (body.rateCard && typeof body.rateCard === 'object') {
      const r = body.rateCard;
      cfg.rateCard = {
        a4Bw: clampRate(r.a4Bw, cfg.rateCard.a4Bw, 500),
        a4Color: clampRate(r.a4Color, cfg.rateCard.a4Color, 2000),
        a3Bw: clampRate(r.a3Bw, cfg.rateCard.a3Bw, 1000),
        a3Color: clampRate(r.a3Color, cfg.rateCard.a3Color, 3000),
        legalBw: clampRate(r.legalBw, cfg.rateCard.legalBw, 500),
        legalColor: clampRate(r.legalColor, cfg.rateCard.legalColor, 2000),
        letterBw: clampRate(r.letterBw, cfg.rateCard.letterBw, 500),
        letterColor: clampRate(r.letterColor, cfg.rateCard.letterColor, 2000),
        doubleSidedDiscountPct:
          typeof r.doubleSidedDiscountPct === 'number' && Number.isFinite(r.doubleSidedDiscountPct)
            ? Math.max(0, Math.min(50, Math.round(r.doubleSidedDiscountPct)))
            : cfg.rateCard.doubleSidedDiscountPct,
      };
      cfg.bwRatePkr = cfg.rateCard.a4Bw;
      cfg.colorRatePkr = cfg.rateCard.a4Color;
      cfg.duplexDiscountPct = cfg.rateCard.doubleSidedDiscountPct;
    } else {
      if (typeof body.bwRatePkr === 'number' && Number.isFinite(body.bwRatePkr)) {
        cfg.bwRatePkr = clampRate(body.bwRatePkr, cfg.bwRatePkr, 500);
        cfg.rateCard.a4Bw = cfg.bwRatePkr;
      }
      if (typeof body.colorRatePkr === 'number' && Number.isFinite(body.colorRatePkr)) {
        cfg.colorRatePkr = clampRate(body.colorRatePkr, cfg.colorRatePkr, 2000);
        cfg.rateCard.a4Color = cfg.colorRatePkr;
      }
      if (typeof body.duplexDiscountPct === 'number' && Number.isFinite(body.duplexDiscountPct)) {
        cfg.duplexDiscountPct = Math.max(0, Math.min(50, Math.round(body.duplexDiscountPct)));
        cfg.rateCard.doubleSidedDiscountPct = cfg.duplexDiscountPct;
      }
    }

    if (body.paymentConfig && typeof body.paymentConfig === 'object') {
      const p = body.paymentConfig;
      cfg.paymentConfig = {
        cashEnabled: typeof p.cashEnabled === 'boolean' ? p.cashEnabled : cfg.paymentConfig.cashEnabled,
        jazzcashEnabled: typeof p.jazzcashEnabled === 'boolean' ? p.jazzcashEnabled : cfg.paymentConfig.jazzcashEnabled,
        easypaisaEnabled: typeof p.easypaisaEnabled === 'boolean' ? p.easypaisaEnabled : cfg.paymentConfig.easypaisaEnabled,
        bankTransferEnabled:
          typeof p.bankTransferEnabled === 'boolean' ? p.bankTransferEnabled : cfg.paymentConfig.bankTransferEnabled,
        jazzcashNumber:
          typeof p.jazzcashNumber === 'string' ? p.jazzcashNumber.trim().slice(0, 32) : cfg.paymentConfig.jazzcashNumber,
        easypaisaNumber:
          typeof p.easypaisaNumber === 'string' ? p.easypaisaNumber.trim().slice(0, 32) : cfg.paymentConfig.easypaisaNumber,
        bankAccountTitle:
          typeof p.bankAccountTitle === 'string'
            ? p.bankAccountTitle.trim().slice(0, 80)
            : cfg.paymentConfig.bankAccountTitle,
        bankAccountNumber:
          typeof p.bankAccountNumber === 'string'
            ? p.bankAccountNumber.trim().slice(0, 48)
            : cfg.paymentConfig.bankAccountNumber,
        bankName: typeof p.bankName === 'string' ? p.bankName.trim().slice(0, 64) : cfg.paymentConfig.bankName,
      };
    }

    if (
      body.defaultRetentionMinutes === 15 ||
      body.defaultRetentionMinutes === 30 ||
      body.defaultRetentionMinutes === 60
    ) {
      cfg.defaultRetentionMinutes = body.defaultRetentionMinutes;
    }
    if (typeof body.requirePickupPin === 'boolean') {
      cfg.requirePickupPin = body.requirePickupPin;
    }
    if (typeof body.ownerVendorCode === 'string' && body.ownerVendorCode.trim()) {
      cfg.ownerVendorCode = body.ownerVendorCode.trim().slice(0, 24);
    }

    if (body.qrBranding && typeof body.qrBranding === 'object') {
      const incoming = body.qrBranding as Partial<QrBrandingConfig>;
      const prev = cfg.qrBranding || {
        logoDataUrl: '',
        logoPlacement: 'inside',
        logoSizePct: 22,
        disclaimerText: '',
        disclaimerPlacement: 'inside',
        disclaimerFontStyle: 'sans',
        qrColor: '#064e3b',
        borderColor: '#064e3b',
        includeBrandingInPng: true,
      };
      const logoDataUrl =
        typeof incoming.logoDataUrl === 'string'
          ? incoming.logoDataUrl === ''
            ? ''
            : incoming.logoDataUrl.startsWith('data:image/') && incoming.logoDataUrl.length <= 450_000
            ? incoming.logoDataUrl
            : prev.logoDataUrl
          : prev.logoDataUrl;
      const logoPlacement =
        incoming.logoPlacement === 'inside' ||
        incoming.logoPlacement === 'below' ||
        incoming.logoPlacement === 'none'
          ? incoming.logoPlacement
          : prev.logoPlacement;
      const logoSizePct =
        typeof incoming.logoSizePct === 'number' && Number.isFinite(incoming.logoSizePct)
          ? Math.max(16, Math.min(26, Math.round(incoming.logoSizePct)))
          : prev.logoSizePct;
      const disclaimerText =
        typeof incoming.disclaimerText === 'string' ? incoming.disclaimerText.slice(0, 360) : prev.disclaimerText;
      const disclaimerPlacement =
        incoming.disclaimerPlacement === 'inside' || incoming.disclaimerPlacement === 'below'
          ? incoming.disclaimerPlacement
          : prev.disclaimerPlacement;
      const disclaimerFontStyle =
        incoming.disclaimerFontStyle === 'sans' ||
        incoming.disclaimerFontStyle === 'serif' ||
        incoming.disclaimerFontStyle === 'bold' ||
        incoming.disclaimerFontStyle === 'mono'
          ? incoming.disclaimerFontStyle
          : prev.disclaimerFontStyle;
      const qrColor =
        typeof incoming.qrColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(incoming.qrColor)
          ? incoming.qrColor
          : prev.qrColor;
      const borderColor =
        typeof incoming.borderColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(incoming.borderColor)
          ? incoming.borderColor
          : prev.borderColor;
      const includeBrandingInPng =
        typeof incoming.includeBrandingInPng === 'boolean'
          ? incoming.includeBrandingInPng
          : prev.includeBrandingInPng;

      cfg.qrBranding = {
        logoDataUrl,
        logoPlacement,
        logoSizePct,
        disclaimerText,
        disclaimerPlacement,
        disclaimerFontStyle,
        qrColor,
        borderColor,
        includeBrandingInPng,
      };
    }

    if (Array.isArray(body.qrStylePresets)) {
      const sanitizedPresets: QrStylePreset[] = [];
      for (const rawItem of body.qrStylePresets.slice(0, 25)) {
        if (!rawItem || typeof rawItem !== 'object') continue;
        const p = rawItem as Partial<QrStylePreset>;
        const id = typeof p.id === 'string' ? p.id.trim().slice(0, 64) : '';
        const name = typeof p.name === 'string' ? p.name.trim().slice(0, 48) : '';
        if (!id || !name) continue;
        sanitizedPresets.push({
          id,
          name,
          logoPlacement:
            p.logoPlacement === 'inside' || p.logoPlacement === 'below' || p.logoPlacement === 'none'
              ? p.logoPlacement
              : 'inside',
          logoSizePct:
            typeof p.logoSizePct === 'number' && Number.isFinite(p.logoSizePct)
              ? Math.max(16, Math.min(26, Math.round(p.logoSizePct)))
              : 22,
          disclaimerPlacement: p.disclaimerPlacement === 'below' ? 'below' : 'inside',
          disclaimerFontStyle:
            p.disclaimerFontStyle === 'serif' ||
            p.disclaimerFontStyle === 'bold' ||
            p.disclaimerFontStyle === 'mono'
              ? p.disclaimerFontStyle
              : 'sans',
          qrColor: typeof p.qrColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.qrColor) ? p.qrColor : '#064e3b',
          borderColor:
            typeof p.borderColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.borderColor)
              ? p.borderColor
              : '#064e3b',
          includeBrandingInPng: typeof p.includeBrandingInPng === 'boolean' ? p.includeBrandingInPng : true,
          disclaimerText:
            typeof p.disclaimerText === 'string' && p.disclaimerText.trim()
              ? p.disclaimerText.trim().slice(0, 360)
              : undefined,
          createdAtMs:
            typeof p.createdAtMs === 'number' && Number.isFinite(p.createdAtMs) ? p.createdAtMs : Date.now(),
        });
      }
      cfg.qrStylePresets = sanitizedPresets;
    }
  };

  // -------------------------------------------------------------------------
  // Public Shop Config (for QR Customer Page) & Secured Counter Config Mutations
  // -------------------------------------------------------------------------
  router.get('/qr-print/shops/:shopCode/settings', (req: Request, res: Response) => {
    const cfg = getOrCreateShopConfig(req.params.shopCode);
    const canSeeSecret = canManageShop(req, cfg);
    res.json({ settings: toClientShopConfig(cfg, canSeeSecret) });
  });

  router.put('/qr-print/shops/:shopCode/settings', (req: Request, res: Response) => {
    if (!checkRateLimit(req, 40)) {
      return res.status(429).json({
        error: 'Too many settings updates. Please wait a moment and try again.',
      });
    }
    const cfg = getOrCreateShopConfig(req.params.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    const body = (req.body || {}) as Partial<ShopPrintConfig>;
    applyShopConfigPatch(cfg, body);
    cfg.updatedAtMs = Date.now();
    shopConfigs.set(cfg.shopCode, cfg);
    persistShopConfigsToDisk();
    res.json({ settings: toClientShopConfig(cfg, true) });
  });

  router.post('/qr-print/shops/:shopCode/hydrate', (req: Request, res: Response) => {
    if (!checkRateLimit(req, 40)) {
      return res.status(429).json({ error: 'Too many requests.' });
    }
    const cfg = getOrCreateShopConfig(req.params.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    const body = (req.body || {}) as Partial<ShopPrintConfig>;
    const incomingUpdatedAt =
      typeof body.updatedAtMs === 'number' && Number.isFinite(body.updatedAtMs) ? body.updatedAtMs : 0;

    if (incomingUpdatedAt > cfg.updatedAtMs) {
      applyShopConfigPatch(cfg, body);
      cfg.updatedAtMs = Math.max(Date.now(), incomingUpdatedAt);
      shopConfigs.set(cfg.shopCode, cfg);
      persistShopConfigsToDisk();
      return res.json({ hydrated: true, settings: toClientShopConfig(cfg, true) });
    }
    return res.json({ hydrated: false, settings: toClientShopConfig(cfg, true) });
  });

  router.post('/qr-print/shops/:shopCode/toggle-active', (req: Request, res: Response) => {
    const cfg = getOrCreateShopConfig(req.params.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    const desired = (req.body as { isActive?: boolean })?.isActive;
    cfg.isActive = typeof desired === 'boolean' ? desired : !cfg.isActive;
    cfg.updatedAtMs = Date.now();
    shopConfigs.set(cfg.shopCode, cfg);
    persistShopConfigsToDisk();
    return res.json({ settings: toClientShopConfig(cfg, true) });
  });

  router.post('/qr-print/shops/:shopCode/regenerate-qr', (req: Request, res: Response) => {
    const cfg = getOrCreateShopConfig(req.params.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    cfg.qrVersion = `v${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`;
    cfg.updatedAtMs = Date.now();
    shopConfigs.set(cfg.shopCode, cfg);
    persistShopConfigsToDisk();
    return res.json({ settings: toClientShopConfig(cfg, true) });
  });

  router.post('/qr-print/shops/:shopCode/regenerate-key', (req: Request, res: Response) => {
    const cfg = getOrCreateShopConfig(req.params.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    cfg.agentApiKey = `dwq_${crypto.randomBytes(12).toString('hex')}`;
    cfg.updatedAtMs = Date.now();
    shopConfigs.set(cfg.shopCode, cfg);
    persistShopConfigsToDisk();
    res.json({ settings: cfg });
  });

  // -------------------------------------------------------------------------
  // Admin Global Overview Across All Counters & Reports
  // -------------------------------------------------------------------------
  router.get('/qr-print/admin/overview', (req: Request, res: Response) => {
    purgeExpiredJobs();
    if (!req.portalAuth?.isAdmin) {
      return res.status(403).json({
        error: 'Administrator access required for global QR Printing overview.',
      });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();

    const allActiveJobs = Array.from(jobsStore.values());
    const allHistory = Array.from(historyStore.values());

    // Combine active + historical records keyed by ID for accurate stats
    const mergedMap = new Map<string, PrintJobHistoryRecord>();
    for (const h of allHistory) mergedMap.set(h.id, h);
    for (const j of allActiveJobs) {
      mergedMap.set(j.id, {
        id: j.id,
        shopCode: j.shopCode,
        token: j.token,
        customerName: j.customerName,
        fileName: j.fileName,
        paperSize: j.paperSize,
        colorMode: j.colorMode,
        duplex: j.duplex,
        copies: j.copies,
        pageCountEstimate: j.pageCountEstimate,
        estimatedCostPkr: j.estimatedCostPkr,
        paymentMethod: j.paymentMethod,
        paymentStatus: j.paymentStatus,
        paymentReference: j.paymentReference,
        status: j.status === 'printed' ? 'completed' : j.status,
        createdAtMs: j.createdAtMs,
        completedAtMs: j.printedAtMs,
        filePurged: !j.fileBuffer,
      });
    }
    const records = Array.from(mergedMap.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);

    const summarize = (list: PrintJobHistoryRecord[]) => {
      const totalJobs = list.length;
      const pendingJobs = list.filter((r) =>
        ['uploaded', 'awaiting_payment', 'payment_confirmed', 'queued', 'printing'].includes(r.status)
      ).length;
      const completedJobs = list.filter((r) => r.status === 'completed' || r.status === 'printed').length;
      const failedJobs = list.filter((r) => r.status === 'failed').length;
      const todayRevenuePkr = list
        .filter(
          (r) =>
            r.createdAtMs >= todayMs &&
            (r.paymentStatus === 'confirmed' || r.status === 'completed' || r.status === 'printed')
        )
        .reduce((sum, r) => sum + (r.estimatedCostPkr || 0), 0);
      const totalRevenuePkr = list
        .filter((r) => r.paymentStatus === 'confirmed' || r.status === 'completed' || r.status === 'printed')
        .reduce((sum, r) => sum + (r.estimatedCostPkr || 0), 0);
      return { totalJobs, pendingJobs, completedJobs, failedJobs, todayRevenuePkr, totalRevenuePkr };
    };

    const shops = Array.from(shopConfigs.values()).map((cfg) => {
      const shopRecs = records.filter((r) => r.shopCode === cfg.shopCode);
      const activeCount = allActiveJobs.filter((j) => j.shopCode === cfg.shopCode).length;
      return {
        shopCode: cfg.shopCode,
        shopName: cfg.shopName,
        isActive: cfg.isActive,
        qrVersion: cfg.qrVersion,
        ownerEmail: cfg.ownerEmail || null,
        ownerVendorCode: cfg.ownerVendorCode || null,
        printerName: cfg.printerName,
        agentOnline: Boolean(cfg.lastAgentHeartbeatMs && Date.now() - cfg.lastAgentHeartbeatMs < 35_000),
        rateCard: cfg.rateCard,
        activeQueueCount: activeCount,
        metrics: summarize(shopRecs),
        updatedAtMs: cfg.updatedAtMs,
      };
    });

    return res.json({
      summary: summarize(records),
      shops,
      recentHistory: records.slice(0, 100),
      totalAutoPurgedCount,
    });
  });

  // -------------------------------------------------------------------------
  // Shop Queue, History & Reports (Strictly Authorized to Counter Vendor / Admin)
  // -------------------------------------------------------------------------
  router.get('/qr-print/jobs', (req: Request, res: Response) => {
    purgeExpiredJobs();
    const shopCode = sanitizeShopCode(req.query.shopCode);
    const cfg = getOrCreateShopConfig(shopCode);

    // Require Vendor (owner) or Admin to read full counter queue & other customers' jobs
    if (!requireShopManager(req, res, cfg)) return;

    const jobs = Array.from(jobsStore.values())
      .filter((j) => j.shopCode === shopCode)
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .map((j) => toDto(j, false));

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayMs = startOfToday.getTime();

    const shopHistory = Array.from(historyStore.values())
      .filter((h) => h.shopCode === shopCode)
      .sort((a, b) => b.createdAtMs - a.createdAtMs);

    // Merge active + history for accurate dashboard KPIs
    const mergedMap = new Map<string, PrintJobHistoryRecord>();
    for (const h of shopHistory) mergedMap.set(h.id, h);
    for (const j of jobs) {
      mergedMap.set(j.id, {
        id: j.id,
        shopCode: j.shopCode,
        token: j.token,
        customerName: j.customerName,
        fileName: j.fileName,
        paperSize: j.paperSize,
        colorMode: j.colorMode,
        duplex: j.duplex,
        copies: j.copies,
        pageCountEstimate: j.pageCountEstimate,
        estimatedCostPkr: j.estimatedCostPkr,
        paymentMethod: j.paymentMethod,
        paymentStatus: j.paymentStatus,
        paymentReference: j.paymentReference,
        status: j.status === 'printed' ? 'completed' : j.status,
        createdAtMs: j.createdAtMs,
        completedAtMs: j.printedAtMs,
        filePurged: !j.hasFile,
      });
    }
    const allRecords = Array.from(mergedMap.values()).sort((a, b) => b.createdAtMs - a.createdAtMs);

    const queuedCount = jobs.filter((j) =>
      ['uploaded', 'awaiting_payment', 'payment_confirmed', 'queued', 'printing'].includes(j.status)
    ).length;
    const printedCount = allRecords.filter((r) => r.status === 'completed' || r.status === 'printed').length;
    const failedCount = allRecords.filter((r) => r.status === 'failed').length;
    const todayRevenuePkr = allRecords
      .filter(
        (r) =>
          r.createdAtMs >= todayMs &&
          (r.paymentStatus === 'confirmed' || r.status === 'completed' || r.status === 'printed')
      )
      .reduce((sum, r) => sum + (r.estimatedCostPkr || 0), 0);
    const totalRevenuePkr = allRecords
      .filter((r) => r.paymentStatus === 'confirmed' || r.status === 'completed' || r.status === 'printed')
      .reduce((sum, r) => sum + (r.estimatedCostPkr || 0), 0);

    res.json({
      shopCode,
      jobs,
      history: allRecords.slice(0, 120),
      stats: {
        totalJobs: allRecords.length,
        queuedCount,
        printedCount,
        failedCount,
        todayRevenuePkr,
        totalRevenuePkr,
        totalAutoPurgedCount,
        agentOnline: Boolean(cfg.lastAgentHeartbeatMs && Date.now() - cfg.lastAgentHeartbeatMs < 35_000),
      },
    });
  });

  // -------------------------------------------------------------------------
  // Customer Job Submission (Walk-in QR Self-Service — No Login Required)
  // -------------------------------------------------------------------------
  router.post('/qr-print/jobs', (req: Request, res: Response) => {
    if (!checkRateLimit(req, 30)) {
      return res.status(429).json({
        error: 'Too many print uploads from this device. Please wait a minute and try again.',
      });
    }
    purgeExpiredJobs();

    const body = (req.body || {}) as {
      shopCode?: string;
      qrVersion?: string;
      retentionMinutes?: number;
      items?: Array<Record<string, unknown>>;
      customerName?: string;
      customerPhone?: string;
      kind?: 'file' | 'text';
      fileName?: string;
      fileType?: string;
      fileBase64?: string;
      textContent?: string;
      copies?: number;
      pageCountEstimate?: number;
      pageRange?: string;
      colorMode?: 'bw' | 'color';
      duplex?: 'single' | 'double';
      paperSize?: PrintPaperSize;
      paymentMethod?: PrintPaymentMethod;
      paymentReference?: string;
      notes?: string;
      source?: 'qr-upload' | 'demo-sample';
    };

    const shopCode = sanitizeShopCode(body.shopCode);
    const cfg = getOrCreateShopConfig(shopCode);

    if (!cfg.isActive) {
      return res.status(403).json({
        error: 'This printing counter QR code is currently deactivated by the office administrator.',
        code: 'SHOP_QR_INACTIVE',
      });
    }

    if (body.qrVersion && body.qrVersion !== cfg.qrVersion) {
      return res.status(403).json({
        error: 'This QR code has been regenerated. Please scan the updated counter QR code.',
        code: 'SHOP_QR_EXPIRED',
      });
    }

    const reqRetention =
      body.retentionMinutes === 15 || body.retentionMinutes === 30 || body.retentionMinutes === 60
        ? body.retentionMinutes
        : cfg.defaultRetentionMinutes;

    const rawItems: Array<Record<string, unknown>> =
      Array.isArray(body.items) && body.items.length > 0
        ? body.items.slice(0, 8)
        : [body as unknown as Record<string, unknown>];

    const createdJobs: PublicPrintJobDto[] = [];

    for (const raw of rawItems) {
      evictOldestIfOverLimit();

      const kind: 'file' | 'text' = raw.kind === 'text' ? 'text' : 'file';
      const customerName =
        typeof raw.customerName === 'string' && raw.customerName.trim()
          ? raw.customerName.trim().slice(0, 60)
          : typeof body.customerName === 'string' && body.customerName.trim()
          ? body.customerName.trim().slice(0, 60)
          : 'Counter Customer';
      const customerPhone =
        typeof (raw.customerPhone ?? body.customerPhone) === 'string' &&
        String(raw.customerPhone ?? body.customerPhone).trim()
          ? String(raw.customerPhone ?? body.customerPhone).trim().slice(0, 24)
          : undefined;

      const copies = Math.max(1, Math.min(200, Number(raw.copies ?? body.copies) || 1));
      const pageCountEstimate = Math.max(
        1,
        Math.min(500, Number(raw.pageCountEstimate ?? body.pageCountEstimate) || 1)
      );
      const pageRange =
        typeof (raw.pageRange ?? body.pageRange) === 'string' &&
        String(raw.pageRange ?? body.pageRange).trim()
          ? String(raw.pageRange ?? body.pageRange).trim().slice(0, 28)
          : 'All';
      const colorMode: 'bw' | 'color' =
        (raw.colorMode ?? body.colorMode) === 'color' && cfg.supportsColor ? 'color' : 'bw';
      const duplex: 'single' | 'double' =
        (raw.duplex ?? body.duplex) === 'double' && cfg.supportsDuplex ? 'double' : 'single';
      const paperSizeRaw = raw.paperSize ?? body.paperSize;
      const paperSize: PrintPaperSize =
        paperSizeRaw === 'A3' && cfg.supportsA3
          ? 'A3'
          : paperSizeRaw === 'Legal' || paperSizeRaw === 'Letter'
          ? paperSizeRaw
          : 'A4';

      const payRaw = raw.paymentMethod ?? body.paymentMethod;
      const paymentMethod: PrintPaymentMethod =
        payRaw === 'jazzcash' || payRaw === 'easypaisa' || payRaw === 'bank_transfer' ? payRaw : 'cash';
      const paymentReference =
        typeof (raw.paymentReference ?? body.paymentReference) === 'string' &&
        String(raw.paymentReference ?? body.paymentReference).trim()
          ? String(raw.paymentReference ?? body.paymentReference).trim().slice(0, 64)
          : undefined;

      const notes =
        typeof (raw.notes ?? body.notes) === 'string'
          ? String(raw.notes ?? body.notes).trim().slice(0, 240)
          : '';
      const source: 'qr-upload' | 'demo-sample' =
        raw.source === 'demo-sample' || body.source === 'demo-sample' ? 'demo-sample' : 'qr-upload';

      let fileBuffer: Buffer | undefined;
      let fileName =
        typeof raw.fileName === 'string' && raw.fileName.trim()
          ? raw.fileName.trim().slice(0, 120)
          : 'Document.pdf';
      let fileType =
        typeof raw.fileType === 'string' && raw.fileType.trim()
          ? raw.fileType.trim().toLowerCase()
          : 'application/pdf';
      let textContent: string | undefined;
      let fileSizeKb = 1;

      if (kind === 'text') {
        const rawText = typeof raw.textContent === 'string' ? raw.textContent.trim() : '';
        if (!rawText) {
          return res.status(400).json({ error: 'Text note content cannot be empty.' });
        }
        textContent = rawText.slice(0, 20_000);
        fileName =
          typeof raw.fileName === 'string' && raw.fileName.trim()
            ? raw.fileName.trim().slice(0, 80)
            : `Quick_Note_${Date.now().toString().slice(-4)}.txt`;
        fileType = 'text/plain';
        fileBuffer = Buffer.from(textContent, 'utf-8');
        fileSizeKb = Math.max(1, Math.round(fileBuffer.byteLength / 1024));
      } else {
        const rawBase64 = typeof raw.fileBase64 === 'string' ? raw.fileBase64.trim() : '';
        if (!rawBase64) {
          return res.status(400).json({ error: `Missing file payload for "${fileName}".` });
        }
        const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
        const decoded = Buffer.from(cleanBase64, 'base64');
        if (decoded.byteLength > MAX_FILE_BYTES) {
          return res.status(413).json({
            error: `File "${fileName}" exceeds the 15 MB per-file safety limit.`,
          });
        }
        if (decoded.byteLength === 0) {
          return res.status(400).json({ error: `Uploaded file "${fileName}" was empty.` });
        }
        // Normalize Word extensions if browser sends generic octet-stream
        if (fileType === 'application/octet-stream' || !fileType) {
          const lower = fileName.toLowerCase();
          if (lower.endsWith('.docx')) {
            fileType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          } else if (lower.endsWith('.doc')) {
            fileType = 'application/msword';
          } else if (lower.endsWith('.pdf')) {
            fileType = 'application/pdf';
          }
        }
        if (!ALLOWED_MIME_TYPES.has(fileType)) {
          return res.status(415).json({
            error: `Unsupported file format "${fileType}". Upload PDF, Word (.doc/.docx), JPG, PNG, WebP, or TXT.`,
          });
        }
        fileBuffer = decoded;
        fileSizeKb = Math.max(1, Math.round(decoded.byteLength / 1024));
        if (fileType === 'text/plain' || fileName.toLowerCase().endsWith('.txt')) {
          textContent = decoded.toString('utf-8').slice(0, 20_000);
        }
      }

      const now = Date.now();
      const id = `job-${now}-${crypto.randomBytes(8).toString('hex')}`;
      const token = nextTokenForShop(shopCode);
      const pickupPin = String(Math.floor(1000 + Math.random() * 9000));
      const customerAccessToken = crypto.randomBytes(20).toString('hex');
      const estimatedCostPkr = calculateEstimatedCost(
        cfg,
        copies,
        pageCountEstimate,
        pageRange,
        paperSize,
        colorMode,
        duplex
      );

      // Honest payment status: NEVER auto-confirm online/transfer payments from browser alone!
      const initialPaymentStatus: PrintPaymentStatus =
        paymentMethod === 'cash' ? 'unpaid' : 'pending_verification';
      const initialJobStatus: PrintJobStatus = 'awaiting_payment';

      const newJob: StoredPrintJob = {
        id,
        shopCode,
        token,
        pickupPin,
        customerAccessToken,
        customerName,
        customerPhone,
        kind,
        fileName,
        fileType,
        fileSizeKb,
        textContent,
        fileBuffer,
        copies,
        pageCountEstimate,
        pageRange,
        colorMode,
        duplex,
        paperSize,
        estimatedCostPkr,
        paymentMethod,
        paymentStatus: initialPaymentStatus,
        paymentReference,
        notes,
        status: initialJobStatus,
        createdAtMs: now,
        expiresAtMs: now + reqRetention * 60_000,
        source,
      };

      jobsStore.set(id, newJob);
      upsertHistoryFromJob(newJob, false);
      createdJobs.push(toDto(newJob, true));
    }

    if (createdJobs.length > 0) {
      persistJobsToDisk();
    }

    return res.status(201).json({
      shopCode,
      jobs: createdJobs,
      primaryJob: createdJobs[0],
    });
  });

  // -------------------------------------------------------------------------
  // Strictly Protected File Streaming (Customer Token OR Counter Manager OR Print Agent)
  // -------------------------------------------------------------------------
  router.get('/qr-print/jobs/:id/file', (req: Request, res: Response) => {
    purgeExpiredJobs();
    const job = jobsStore.get(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Print job not found or already purged.' });
    }
    const cfg = getOrCreateShopConfig(job.shopCode);
    const allowed =
      hasValidCustomerJobToken(req, job) ||
      canManageShop(req, cfg) ||
      authorizeAgent(req, job.shopCode);

    if (!allowed) {
      return res.status(403).json({
        error: 'Private document access denied. Only the submitting customer, assigned counter, or Print Agent may access this file.',
      });
    }

    const safeFileName = job.fileName.replace(/["\r\n\\]/g, '_');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store, private');
    if (!job.fileBuffer) {
      if (job.textContent) {
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(safeFileName)}"`);
        return res.send(job.textContent);
      }
      return res.status(404).json({ error: 'File binary has already been purged for privacy.' });
    }

    const safeMime = ALLOWED_MIME_TYPES.has(job.fileType) ? job.fileType : 'application/octet-stream';
    res.setHeader('Content-Type', safeMime);
    res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(safeFileName)}"`);
    return res.send(job.fileBuffer);
  });

  // -------------------------------------------------------------------------
  // Customer Job Status Tracker (Requires Customer Job Token OR Counter Manager)
  // -------------------------------------------------------------------------
  router.get('/qr-print/jobs/:id/status', (req: Request, res: Response) => {
    purgeExpiredJobs();
    const job = jobsStore.get(req.params.id);
    if (!job) {
      const hist = historyStore.get(req.params.id);
      if (hist) {
        return res.json({
          id: hist.id,
          shopCode: hist.shopCode,
          token: hist.token,
          status: hist.status,
          paymentMethod: hist.paymentMethod,
          paymentStatus: hist.paymentStatus,
          estimatedCostPkr: hist.estimatedCostPkr,
          printedAtMs: hist.completedAtMs,
          filePurged: true,
        });
      }
      return res.status(404).json({ error: 'Job expired or purged.' });
    }

    const cfg = getOrCreateShopConfig(job.shopCode);
    if (!hasValidCustomerJobToken(req, job) && !canManageShop(req, cfg)) {
      return res.status(403).json({ error: 'Valid customer job token required to inspect status.' });
    }

    return res.json({
      id: job.id,
      shopCode: job.shopCode,
      token: job.token,
      status: job.status,
      paymentMethod: job.paymentMethod,
      paymentStatus: job.paymentStatus,
      paymentReference: job.paymentReference,
      estimatedCostPkr: job.estimatedCostPkr,
      failureReason: job.failureReason,
      printerName: job.printerName,
      expiresAtMs: job.expiresAtMs,
      printedAtMs: job.printedAtMs,
      filePurged: !job.fileBuffer,
    });
  });

  // -------------------------------------------------------------------------
  // Operator Job Status & Server-Side Payment Confirmation Endpoints
  // -------------------------------------------------------------------------
  router.patch('/qr-print/jobs/:id/payment', (req: Request, res: Response) => {
    purgeExpiredJobs();
    const job = jobsStore.get(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Print job not found or already purged.' });
    }
    const cfg = getOrCreateShopConfig(job.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    const body = (req.body || {}) as {
      paymentStatus?: PrintPaymentStatus;
      paymentReference?: string;
      autoQueue?: boolean;
    };

    if (
      body.paymentStatus === 'confirmed' ||
      body.paymentStatus === 'failed' ||
      body.paymentStatus === 'pending_verification' ||
      body.paymentStatus === 'unpaid'
    ) {
      job.paymentStatus = body.paymentStatus;
      if (typeof body.paymentReference === 'string' && body.paymentReference.trim()) {
        job.paymentReference = body.paymentReference.trim().slice(0, 64);
      }
      if (body.paymentStatus === 'confirmed') {
        job.paymentConfirmedBy = req.portalAuth?.email || 'Counter Operator';
        job.paymentConfirmedAtMs = Date.now();
        // Move straight to queued (ready for Print Agent or manual print) when confirmed
        if (job.status === 'uploaded' || job.status === 'awaiting_payment') {
          job.status = body.autoQueue === false ? 'payment_confirmed' : 'queued';
        }
      } else if (body.paymentStatus === 'failed') {
        job.status = 'failed';
        job.failureReason = 'Payment not received / verification failed';
      }
      jobsStore.set(job.id, job);
      upsertHistoryFromJob(job, !job.fileBuffer);
      persistJobsToDisk();
    }
    return res.json({ job: toDto(job, false) });
  });

  router.patch('/qr-print/jobs/:id', (req: Request, res: Response) => {
    purgeExpiredJobs();
    const job = jobsStore.get(req.params.id);
    if (!job) {
      return res.status(404).json({ error: 'Print job not found or already purged.' });
    }
    const cfg = getOrCreateShopConfig(job.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    const body = (req.body || {}) as {
      status?: PrintJobStatus;
      failureReason?: string;
      printerName?: string;
    };
    const allowedStatuses: PrintJobStatus[] = [
      'uploaded',
      'awaiting_payment',
      'payment_confirmed',
      'queued',
      'printing',
      'completed',
      'printed',
      'failed',
    ];
    if (body.status && allowedStatuses.includes(body.status)) {
      const normalizedStatus: PrintJobStatus = body.status === 'printed' ? 'completed' : body.status;
      job.status = normalizedStatus;
      if (typeof body.printerName === 'string' && body.printerName.trim()) {
        job.printerName = body.printerName.trim().slice(0, 80);
      }
      if (normalizedStatus === 'completed') {
        job.printedAtMs = Date.now();
        if (job.paymentMethod === 'cash' && job.paymentStatus === 'unpaid') {
          job.paymentStatus = 'confirmed';
          job.paymentConfirmedBy = req.portalAuth?.email || 'Counter Cash';
          job.paymentConfirmedAtMs = Date.now();
        }
      } else if (normalizedStatus === 'failed') {
        job.failureReason =
          typeof body.failureReason === 'string' && body.failureReason.trim()
            ? body.failureReason.trim().slice(0, 160)
            : 'Printing failed at counter';
      }
      jobsStore.set(job.id, job);
      upsertHistoryFromJob(job, !job.fileBuffer);
      persistJobsToDisk();
    }
    return res.json({ job: toDto(job, false) });
  });

  router.delete('/qr-print/jobs/:id', (req: Request, res: Response) => {
    const job = jobsStore.get(req.params.id);
    if (!job) {
      return res.json({ purged: true });
    }
    const cfg = getOrCreateShopConfig(job.shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    job.fileBuffer = undefined;
    upsertHistoryFromJob(job, true);
    jobsStore.delete(job.id);
    persistJobsToDisk();
    return res.json({ purged: true, id: req.params.id });
  });

  router.post('/qr-print/shops/:shopCode/purge-printed', (req: Request, res: Response) => {
    const shopCode = sanitizeShopCode(req.params.shopCode);
    const cfg = getOrCreateShopConfig(shopCode);
    if (!requireShopManager(req, res, cfg)) return;

    let purged = 0;
    for (const [id, job] of jobsStore.entries()) {
      if (job.shopCode === shopCode && (job.status === 'completed' || job.status === 'printed' || job.status === 'failed')) {
        job.fileBuffer = undefined;
        upsertHistoryFromJob(job, true);
        jobsStore.delete(id);
        purged += 1;
      }
    }
    if (purged > 0) {
      persistJobsToDisk();
    }
    res.json({ shopCode, purged });
  });

  // -------------------------------------------------------------------------
  // Windows Print Agent Companion API (Real Working Polling & Auto-Purge)
  // Only serves jobs that are payment_confirmed or queued (never unpaid!)
  // -------------------------------------------------------------------------
  router.get('/agent/queue', (req: Request, res: Response) => {
    purgeExpiredJobs();
    const shopCode = sanitizeShopCode(req.query.shopCode);
    if (!authorizeAgent(req, shopCode)) {
      return res.status(401).json({
        error: 'Unauthorized Print Agent token. Provide Authorization: Bearer <agentApiKey>.',
      });
    }
    const cfg = getOrCreateShopConfig(shopCode);
    cfg.lastAgentHeartbeatMs = Date.now();
    shopConfigs.set(shopCode, cfg);

    const pending = Array.from(jobsStore.values())
      .filter((j) => j.shopCode === shopCode && (j.status === 'queued' || j.status === 'payment_confirmed'))
      .sort((a, b) => a.createdAtMs - b.createdAtMs)
      .map((j) => ({
        jobId: j.id,
        token: j.token,
        customerName: j.customerName,
        fileName: j.fileName,
        fileType: j.fileType,
        fileUrl: j.fileBuffer ? `/api/qr-print/jobs/${encodeURIComponent(j.id)}/file` : null,
        copies: j.copies,
        pageRange: j.pageRange,
        colorMode: j.colorMode,
        duplex: j.duplex,
        paperSize: j.paperSize,
        paymentStatus: j.paymentStatus,
        expiresAt: new Date(j.expiresAtMs).toISOString(),
      }));

    return res.json({ shopCode, count: pending.length, jobs: pending });
  });

  router.post('/agent/ack', (req: Request, res: Response) => {
    const body = (req.body || {}) as {
      shopCode?: string;
      jobId?: string;
      status?: PrintJobStatus;
      printerName?: string;
      failureReason?: string;
    };
    const job = body.jobId ? jobsStore.get(body.jobId) : undefined;
    if (!job) {
      return res.status(404).json({ error: 'Job not found or already expired.' });
    }
    if (!authorizeAgent(req, job.shopCode)) {
      return res.status(401).json({ error: 'Unauthorized Print Agent token.' });
    }
    const cfg = getOrCreateShopConfig(job.shopCode);
    cfg.lastAgentHeartbeatMs = Date.now();
    if (body.printerName && body.printerName.trim()) {
      cfg.printerName = body.printerName.trim().slice(0, 80);
      job.printerName = cfg.printerName;
    }

    if (body.status === 'printing') {
      job.status = 'printing';
    } else if (body.status === 'failed') {
      job.status = 'failed';
      job.failureReason = body.failureReason?.slice(0, 160) || 'Physical printer reported an error';
    } else {
      job.status = 'completed';
      job.printedAtMs = Date.now();
    }

    jobsStore.set(job.id, job);
    upsertHistoryFromJob(job, !job.fileBuffer);
    persistJobsToDisk();
    return res.json({
      ok: true,
      jobId: job.id,
      status: job.status,
      printerName: job.printerName || cfg.printerName,
    });
  });

  router.delete('/agent/purge/:jobId', (req: Request, res: Response) => {
    const job = jobsStore.get(req.params.jobId);
    if (!job) {
      return res.json({ ok: true, purged: true });
    }
    if (!authorizeAgent(req, job.shopCode)) {
      return res.status(401).json({ error: 'Unauthorized Print Agent token.' });
    }
    job.fileBuffer = undefined;
    upsertHistoryFromJob(job, true);
    jobsStore.delete(job.id);
    persistJobsToDisk();
    return res.json({ ok: true, purged: true, jobId: req.params.jobId });
  });

  return router;
}
