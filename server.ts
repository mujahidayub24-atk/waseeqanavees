import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import nodemailer from 'nodemailer';
import {
  detectDraftScriptLanguage,
  maskDynamicPlaceholders,
  restoreDynamicPlaceholders,
} from './src/services/placeholderPreserver.ts';
import { createQrPrintRouter } from './src/server/qrPrintRoutes.ts';
import { createPrintRelayRouter } from './src/server/printRelayRoutes.ts';
import { resolvePortalDataDir, resolvePortalDataPath } from './src/server/portalDataStore.ts';
import {
  createPortalAuthService,
  OWNER_SLOT_EMAILS,
  type OwnerSlot,
} from './src/server/portalAuth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveServerPort(): number {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--port' && args[i + 1]) {
      const parsed = Number(args[i + 1]);
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) return parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) return parsed;
    }
  }
  if (
    process.env.NODE_ENV === 'production' &&
    process.env.PORT &&
    process.env.PORT !== process.env.NGINX_PORT
  ) {
    const parsed = Number(process.env.PORT);
    if (Number.isInteger(parsed) && parsed > 0 && parsed < 65536) return parsed;
  }
  return Number(process.env.DEFAULT_APP_PORT) || 3000;
}

const PORT = resolveServerPort();
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface LegalAuditRequestBody {
  documentText?: string;
  documentTitle?: string;
  categoryName?: string;
  subcategoryName?: string;
  jurisdictionContext?: string;
  structuredContext?: string;
  uiLanguage?: 'en' | 'ur';
  documentLanguage?: 'en' | 'ur';
}

function buildAuditSystemInstruction(
  uiLanguage: 'en' | 'ur',
  documentLanguage: 'en' | 'ur',
  jurisdictionContext?: string
): string {
  const feedbackLang = uiLanguage === 'ur' ? 'Urdu (formal Pakistani legal Urdu)' : 'English';
  const clauseLang = documentLanguage === 'ur' ? 'Urdu (formal Pakistani legal Urdu)' : 'English';
  const regFocus = jurisdictionContext?.trim()
    ? `Primary local regulatory framework: ${jurisdictionContext.trim()}.`
    : 'Primary local regulatory framework: Pakistani Private Civil & Contract Law (Contract Act 1872, Qanun-e-Shahadat Order 1984, Specific Relief Act 1877, Stamp Act 1899, Registration Act 1908, and Provincial Rented Premises Acts).';

  return [
    'You are a senior Pakistani legal counsel and bilateral agreement compliance auditor.',
    regFocus,
    'Analyze the provided draft clauses carefully for:',
    '1. Common contractual oversights & legal risks: one-sided obligations, ambiguous payment/refund terms, missing default/remedy consequences, unenforceable penalty forfeitures (Contract Act 1872 Sec. 74), or uncapped liability gaps.',
    '2. Missing definitions & undefined terms: undefined party designations, ambiguous asset/property/vehicle identifiers, vague milestones or undefined key terms.',
    '3. Contradictory payment clauses & internal contradictions: mismatched total vs earnest/advance + remaining balance math, conflicting installment sums or due dates, inconsistent payment modes, mismatched dates, conflicting amounts in figures vs words, or party role confusion.',
    '4. Statutory & local regulatory pitfalls (e.g., Qanun-e-Shahadat Order 1984 Art. 17 two-witness attestation for financial/future obligations, Registration Act 1908 Sec. 17(1)(d) mandatory registration if an immovable lease exceeds 11 months / 1 year, Provincial Rented Premises notice/security rules, Stamp Act 1899 execution & CNIC identification, Specific Relief Act performance/termination). Do NOT demand Sub-Registrar registration for short <=11-month leases or private vehicle receipts unless the draft triggers statutory thresholds.',
    '5. Missing essential protective clauses (Clear Party CNIC & Address Identification, Two Marginal Witnesses, Payment/Refund Schedule, Possession/Delivery Timing, Mutual Dispute/Arbitration Resolution, Termination/Exit Notice, Force Majeure, or Full & Final Settlement wording).',
    `Write "summary", finding "title", "description", and "recommendation" in ${feedbackLang}, and missing-clause "reason" in ${feedbackLang}.`,
    `Write every finding "suggestedCorrection" (exact replacement or corrective clause wording ready to insert into the draft) and every missing-clause "clauseTitle" & "suggestedText" in ${clauseLang}.`,
    'For every finding, cite the relevant local rule or statute in "regulationRef" (e.g. "Contract Act 1872 · Sec. 74", "Qanun-e-Shahadat 1984 · Art. 17", "Registration Act 1908 · Sec. 17").',
    'Keep "excerpt" strictly as a short verbatim quote from the draft when the issue relates to a specific phrase so the editor can locate and replace it.',
    'Be concrete, grounded strictly in the provided text, and avoid fabricated case citations.',
  ].join(' ');
}

function normalizeRiskLevel(val: unknown): 'low' | 'medium' | 'high' | 'critical' {
  if (val === 'low' || val === 'medium' || val === 'high' || val === 'critical') return val;
  return 'medium';
}

function normalizeCategory(
  val: unknown
): 'legal_risk' | 'contradiction' | 'missing_clause' | 'ambiguity' | 'compliance' {
  if (
    val === 'legal_risk' ||
    val === 'contradiction' ||
    val === 'missing_clause' ||
    val === 'ambiguity' ||
    val === 'compliance'
  ) {
    return val;
  }
  return 'legal_risk';
}

function normalizeSeverity(val: unknown): 'high' | 'medium' | 'low' {
  if (val === 'high' || val === 'medium' || val === 'low') return val;
  return 'medium';
}

async function startServer() {
  const app = express();
  const portalAuth = createPortalAuthService({ resolvePortalDataPath, rootDir: __dirname });

  app.use('/api', createQrPrintRouter(portalAuth));
  app.use(createPrintRelayRouter());
  app.use(
    express.json({
      limit: '2mb',
      verify: (req, _res, buf) => {
        (req as express.Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );

  // Enforce backend authentication & admin authorization on protected API endpoints
  app.use(
    [
      '/api/portal-stats/rehydrate',
      '/api/portal-stats/service-completed',
      '/api/legal-audit',
      '/api/ai/semantic-search',
      '/api/ai/ocr-extract',
      '/api/ai/draft-translate',
      '/api/ai/draft-chat',
      '/api/ai/resume-tailor',
      '/api/payments/gateway-status',
      '/api/payments/create-checkout',
      '/api/payments/verify',
    ],
    portalAuth.requirePortalAuth
  );

  app.use(
    [
      '/api/ai/category-assist',
      '/api/notifications/email-status',
      '/api/notifications/send-email',
      '/api/notifications/test-email',
      '/api/contact/messages',
    ],
    portalAuth.requireAdminAuth
  );

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, storageMode: resolvePortalDataDir().mode });
  });

  // Persistent Portal Visitor Counter (All-Time + Daily Site Visitors)
  const PORTAL_STATS_FILE = resolvePortalDataPath('deedwriter-portal-stats.json');
  interface DailyVisitBucket {
    visits: number;
    visitorIds: string[];
  }
  interface PersistedPortalStats {
    totalVisits: number;
    uniqueVisitorsFloor?: number;
    visitorIds: string[];
    dailyStats: Record<string, DailyVisitBucket>;
    dailyVisitorsFloor?: Record<string, number>;
    completedDrafts?: number;
    completedResumes?: number;
    completedServiceKeys?: string[];
    updatedAt: string;
  }

  const getTodayKey = (): string => new Date().toISOString().slice(0, 10);

  const pruneDailyStats = (raw: unknown): Record<string, DailyVisitBucket> => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const keys = Object.keys(raw)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))
      .sort()
      .slice(-90);
    const out: Record<string, DailyVisitBucket> = {};
    for (const k of keys) {
      const entry = (raw as Record<string, unknown>)[k] as Partial<DailyVisitBucket> | undefined;
      if (!entry || typeof entry !== 'object') continue;
      out[k] = {
        visits:
          typeof entry.visits === 'number' && Number.isFinite(entry.visits) && entry.visits >= 0
            ? Math.floor(entry.visits)
            : 0,
        visitorIds: Array.isArray(entry.visitorIds)
          ? entry.visitorIds.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(-5000)
          : [],
      };
    }
    return out;
  };

  const pruneDailyFloor = (raw: unknown): Record<string, number> => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const keys = Object.keys(raw)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k))
      .sort()
      .slice(-90);
    const out: Record<string, number> = {};
    for (const k of keys) {
      const val = (raw as Record<string, unknown>)[k];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        out[k] = Math.floor(val);
      }
    }
    return out;
  };

  const readPortalStats = (): PersistedPortalStats => {
    try {
      if (fs.existsSync(PORTAL_STATS_FILE)) {
        const raw = fs.readFileSync(PORTAL_STATS_FILE, 'utf8');
        const parsed = JSON.parse(raw) as Partial<PersistedPortalStats>;
        return {
          totalVisits:
            typeof parsed.totalVisits === 'number' && Number.isFinite(parsed.totalVisits) && parsed.totalVisits >= 0
              ? Math.floor(parsed.totalVisits)
              : 0,
          uniqueVisitorsFloor:
            typeof parsed.uniqueVisitorsFloor === 'number' && Number.isFinite(parsed.uniqueVisitorsFloor) && parsed.uniqueVisitorsFloor >= 0
              ? Math.floor(parsed.uniqueVisitorsFloor)
              : 0,
          visitorIds: Array.isArray(parsed.visitorIds)
            ? parsed.visitorIds.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(-10000)
            : [],
          dailyStats: pruneDailyStats(parsed.dailyStats),
          dailyVisitorsFloor: pruneDailyFloor(parsed.dailyVisitorsFloor),
          completedDrafts:
            typeof parsed.completedDrafts === 'number' && Number.isFinite(parsed.completedDrafts) && parsed.completedDrafts >= 0
              ? Math.floor(parsed.completedDrafts)
              : 0,
          completedResumes:
            typeof parsed.completedResumes === 'number' && Number.isFinite(parsed.completedResumes) && parsed.completedResumes >= 0
              ? Math.floor(parsed.completedResumes)
              : 0,
          completedServiceKeys: Array.isArray(parsed.completedServiceKeys)
            ? parsed.completedServiceKeys.filter((v): v is string => typeof v === 'string' && v.length > 0).slice(-5000)
            : [],
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        };
      }
    } catch {
      // fall through to default
    }
    return {
      totalVisits: 0,
      uniqueVisitorsFloor: 0,
      visitorIds: [],
      dailyStats: {},
      dailyVisitorsFloor: {},
      completedDrafts: 0,
      completedResumes: 0,
      completedServiceKeys: [],
      updatedAt: new Date().toISOString(),
    };
  };

  let cachedPortalStats: PersistedPortalStats = readPortalStats();

  const writePortalStats = (stats: PersistedPortalStats) => {
    try {
      fs.writeFileSync(PORTAL_STATS_FILE, JSON.stringify(stats), 'utf8');
    } catch {
      // ignore disk write issues in ephemeral containers
    }
  };

  const buildPortalStatsResponse = () => {
    const todayDate = getTodayKey();
    const todayBucket = cachedPortalStats.dailyStats[todayDate];
    const completedDrafts = cachedPortalStats.completedDrafts || 0;
    const completedResumes = cachedPortalStats.completedResumes || 0;
    return {
      totalVisits: cachedPortalStats.totalVisits,
      uniqueVisitors: Math.max(
        cachedPortalStats.visitorIds.length,
        cachedPortalStats.uniqueVisitorsFloor || 0
      ),
      dailyVisitors: Math.max(
        todayBucket ? todayBucket.visitorIds.length : 0,
        cachedPortalStats.dailyVisitorsFloor?.[todayDate] || 0
      ),
      dailyVisits: todayBucket ? todayBucket.visits : 0,
      completedDrafts,
      completedResumes,
      completedServices: completedDrafts + completedResumes,
      todayDate,
      storageMode: resolvePortalDataDir().mode,
      updatedAt: cachedPortalStats.updatedAt,
    };
  };

  app.get('/api/portal-stats', (_req, res) => {
    return res.json(buildPortalStatsResponse());
  });

  app.post('/api/portal-stats/rehydrate', portalAuth.requireAdminAuth, (req, res) => {
    const body = (req.body || {}) as {
      totalVisits?: unknown;
      uniqueVisitors?: unknown;
      dailyVisits?: unknown;
      dailyVisitors?: unknown;
      completedDrafts?: unknown;
      completedResumes?: unknown;
      dateKey?: unknown;
    };

    const clampInt = (v: unknown) =>
      typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;

    const incomingTotal = clampInt(body.totalVisits);
    const incomingUnique = clampInt(body.uniqueVisitors);
    const incomingDailyVisits = clampInt(body.dailyVisits);
    const incomingDailyVisitors = clampInt(body.dailyVisitors);
    const incomingDrafts = clampInt(body.completedDrafts);
    const incomingResumes = clampInt(body.completedResumes);
    const todayDate = getTodayKey();
    const incomingDateKey =
      typeof body.dateKey === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.dateKey)
        ? body.dateKey
        : todayDate;

    let changed = false;
    if (incomingTotal > cachedPortalStats.totalVisits) {
      cachedPortalStats.totalVisits = incomingTotal;
      changed = true;
    }
    if (incomingUnique > Math.max(cachedPortalStats.visitorIds.length, cachedPortalStats.uniqueVisitorsFloor || 0)) {
      cachedPortalStats.uniqueVisitorsFloor = incomingUnique;
      changed = true;
    }
    if (incomingDrafts > (cachedPortalStats.completedDrafts || 0)) {
      cachedPortalStats.completedDrafts = incomingDrafts;
      changed = true;
    }
    if (incomingResumes > (cachedPortalStats.completedResumes || 0)) {
      cachedPortalStats.completedResumes = incomingResumes;
      changed = true;
    }
    if (incomingDateKey === todayDate) {
      if (!cachedPortalStats.dailyStats[todayDate]) {
        cachedPortalStats.dailyStats[todayDate] = { visits: 0, visitorIds: [] };
      }
      if (incomingDailyVisits > cachedPortalStats.dailyStats[todayDate].visits) {
        cachedPortalStats.dailyStats[todayDate].visits = incomingDailyVisits;
        changed = true;
      }
      if (!cachedPortalStats.dailyVisitorsFloor) {
        cachedPortalStats.dailyVisitorsFloor = {};
      }
      const prevDailyFloor = Math.max(
        cachedPortalStats.dailyStats[todayDate].visitorIds.length,
        cachedPortalStats.dailyVisitorsFloor[todayDate] || 0
      );
      if (incomingDailyVisitors > prevDailyFloor) {
        cachedPortalStats.dailyVisitorsFloor[todayDate] = incomingDailyVisitors;
        changed = true;
      }
    }

    if (changed) {
      cachedPortalStats.dailyStats = pruneDailyStats(cachedPortalStats.dailyStats);
      cachedPortalStats.dailyVisitorsFloor = pruneDailyFloor(cachedPortalStats.dailyVisitorsFloor);
      cachedPortalStats.updatedAt = new Date().toISOString();
      writePortalStats(cachedPortalStats);
    }

    return res.json(buildPortalStatsResponse());
  });

  app.post('/api/portal-stats/service-completed', (req, res) => {
    const body = (req.body || {}) as { kind?: unknown; dedupeKey?: unknown };
    const kind = body.kind === 'draft' || body.kind === 'resume' ? body.kind : null;
    if (!kind) {
      return res.status(400).json({ error: 'Invalid service kind. Expected "draft" or "resume".' });
    }

    const rawKey = typeof body.dedupeKey === 'string' ? body.dedupeKey.trim().slice(0, 120) : '';
    const existingKeys = Array.isArray(cachedPortalStats.completedServiceKeys)
      ? cachedPortalStats.completedServiceKeys
      : [];

    if (rawKey && existingKeys.includes(rawKey)) {
      return res.json({
        ...buildPortalStatsResponse(),
        counted: false,
      });
    }

    if (kind === 'draft') {
      cachedPortalStats.completedDrafts = (cachedPortalStats.completedDrafts || 0) + 1;
    } else {
      cachedPortalStats.completedResumes = (cachedPortalStats.completedResumes || 0) + 1;
    }

    if (rawKey) {
      existingKeys.push(rawKey);
      cachedPortalStats.completedServiceKeys = existingKeys.slice(-5000);
    }

    cachedPortalStats.updatedAt = new Date().toISOString();
    writePortalStats(cachedPortalStats);

    return res.json({
      ...buildPortalStatsResponse(),
      counted: true,
    });
  });

  app.post('/api/portal-stats/visit', (req, res) => {
    const body = (req.body || {}) as { visitorId?: unknown; countSessionVisit?: unknown };
    const visitorId =
      typeof body.visitorId === 'string' ? body.visitorId.trim().slice(0, 80) : '';
    const shouldIncrementVisit = body.countSessionVisit !== false;
    const todayDate = getTodayKey();

    if (!cachedPortalStats.dailyStats[todayDate]) {
      cachedPortalStats.dailyStats[todayDate] = { visits: 0, visitorIds: [] };
    }
    const todayBucket = cachedPortalStats.dailyStats[todayDate];

    let changed = false;
    if (shouldIncrementVisit) {
      cachedPortalStats.totalVisits += 1;
      todayBucket.visits += 1;
      changed = true;
    }
    if (visitorId && !cachedPortalStats.visitorIds.includes(visitorId)) {
      cachedPortalStats.visitorIds.push(visitorId);
      if (cachedPortalStats.visitorIds.length > 10000) {
        cachedPortalStats.visitorIds = cachedPortalStats.visitorIds.slice(-10000);
      }
      if (
        cachedPortalStats.uniqueVisitorsFloor &&
        cachedPortalStats.visitorIds.length <= cachedPortalStats.uniqueVisitorsFloor
      ) {
        cachedPortalStats.uniqueVisitorsFloor += 1;
      }
      changed = true;
    }
    if (visitorId && !todayBucket.visitorIds.includes(visitorId)) {
      todayBucket.visitorIds.push(visitorId);
      if (todayBucket.visitorIds.length > 5000) {
        todayBucket.visitorIds = todayBucket.visitorIds.slice(-5000);
      }
      if (
        cachedPortalStats.dailyVisitorsFloor?.[todayDate] &&
        todayBucket.visitorIds.length <= cachedPortalStats.dailyVisitorsFloor[todayDate]
      ) {
        cachedPortalStats.dailyVisitorsFloor[todayDate] += 1;
      }
      changed = true;
    }
    if (changed) {
      cachedPortalStats.dailyStats = pruneDailyStats(cachedPortalStats.dailyStats);
      cachedPortalStats.dailyVisitorsFloor = pruneDailyFloor(cachedPortalStats.dailyVisitorsFloor);
      cachedPortalStats.updatedAt = new Date().toISOString();
      writePortalStats(cachedPortalStats);
    }

    return res.json(buildPortalStatsResponse());
  });

  // =========================================================================
  // OWNER 3-ID SERVER-SIDE SCRYPT CREDENTIALS (ADMIN / VENDOR / USER)
  // =========================================================================
  const OWNER_AUTH_FILE = resolvePortalDataPath('deedwriter-owner-auth.json');

  interface OwnerCredentialRecord {
    email: string;
    salt: string;
    hash: string;
    updatedAt: string;
  }
  type OwnerAuthStore = Partial<Record<OwnerSlot, OwnerCredentialRecord>>;

  const readOwnerAuthStore = (): OwnerAuthStore => {
    try {
      if (fs.existsSync(OWNER_AUTH_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(OWNER_AUTH_FILE, 'utf8')) as OwnerAuthStore;
        return parsed && typeof parsed === 'object' ? parsed : {};
      }
    } catch {
      // ignore
    }
    return {};
  };

  const writeOwnerAuthStore = (store: OwnerAuthStore) => {
    fs.writeFileSync(OWNER_AUTH_FILE, JSON.stringify(store, null, 2), 'utf8');
  };

  const hashOwnerSecret = (password: string): { salt: string; hash: string } => {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return { salt, hash };
  };

  const verifyOwnerSecret = (password: string, salt: string, expectedHashHex: string): boolean => {
    try {
      const derived = crypto.scryptSync(password, salt, 64);
      const expected = Buffer.from(expectedHashHex, 'hex');
      if (derived.length !== expected.length) return false;
      return crypto.timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  };

  const getEnvAdminPassword = (): string => (process.env.ADMIN_LOGIN_PASSWORD || '').trim();

  const verifyEnvAdminPassword = (candidate: string): boolean => {
    const expected = getEnvAdminPassword();
    if (!expected || !candidate) return false;
    const a = crypto.createHash('sha256').update(candidate, 'utf8').digest();
    const b = crypto.createHash('sha256').update(expected, 'utf8').digest();
    return crypto.timingSafeEqual(a, b);
  };

  const ownerVerifyAttempts = new Map<string, { count: number; resetAt: number }>();

  app.get('/api/auth/owner-credentials/status', (_req, res) => {
    const store = readOwnerAuthStore();
    const adminEnvConfigured = Boolean(getEnvAdminPassword());
    const adminHasPassword = Boolean(store.admin?.hash || adminEnvConfigured);
    return res.json({
      canClaimAdmin: !adminHasPassword,
      adminEnvConfigured,
      slots: {
        admin: {
          email: OWNER_SLOT_EMAILS.admin,
          hasPassword: adminHasPassword,
          updatedAt: store.admin?.updatedAt || null,
        },
        vendor: {
          email: store.vendor?.email || OWNER_SLOT_EMAILS.vendor,
          hasPassword: Boolean(store.vendor?.hash),
          updatedAt: store.vendor?.updatedAt || null,
        },
        user: {
          email: store.user?.email || OWNER_SLOT_EMAILS.user,
          hasPassword: Boolean(store.user?.hash),
          updatedAt: store.user?.updatedAt || null,
        },
      },
    });
  });

  // One-time atomic first-run password setup for the Master Admin (locked once claimed or env-configured)
  app.post('/api/auth/claim-admin-password', (req, res) => {
    const store = readOwnerAuthStore();
    if (getEnvAdminPassword() || store.admin?.hash) {
      return res.status(409).json({
        ok: false,
        error: 'Admin password is already configured. Please sign in with your password or update it from Admin Dashboard.',
      });
    }

    const body = (req.body || {}) as { email?: unknown; password?: unknown };
    const requestedEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : OWNER_SLOT_EMAILS.admin;
    if (requestedEmail && requestedEmail !== OWNER_SLOT_EMAILS.admin) {
      return res.status(403).json({
        ok: false,
        error: `Admin setup is restricted to ${OWNER_SLOT_EMAILS.admin}.`,
      });
    }

    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({
        ok: false,
        error: 'Password must be between 6 and 128 characters.',
      });
    }

    const { salt, hash } = hashOwnerSecret(password);
    const updatedAt = new Date().toISOString();
    store.admin = {
      email: OWNER_SLOT_EMAILS.admin,
      salt,
      hash,
      updatedAt,
    };
    writeOwnerAuthStore(store);

    ownerVerifyAttempts.delete(OWNER_SLOT_EMAILS.admin);
    const ownerToken = portalAuth.signOwnerToken('admin', OWNER_SLOT_EMAILS.admin);
    res.setHeader('Set-Cookie', portalAuth.buildOwnerSessionCookie(req, ownerToken));
    return res.json({
      ok: true,
      slot: 'admin' as OwnerSlot,
      email: OWNER_SLOT_EMAILS.admin,
      ownerToken,
      updatedAt,
    });
  });

  app.post('/api/auth/owner-credentials/set', async (req, res) => {
    const body = (req.body || {}) as {
      slot?: unknown;
      email?: unknown;
      password?: unknown;
      currentAdminPassword?: unknown;
    };
    const slot: OwnerSlot | null =
      body.slot === 'admin' || body.slot === 'vendor' || body.slot === 'user' ? body.slot : null;
    if (!slot) {
      return res.status(400).json({ error: 'Invalid owner slot. Expected admin, vendor, or user.' });
    }
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    }

    const store = readOwnerAuthStore();
    const portalSession = await portalAuth.extractPortalSession(req);
    const currentAdminPassword =
      typeof body.currentAdminPassword === 'string' ? body.currentAdminPassword : '';

    let authorized = Boolean(portalSession && portalSession.isAdmin);
    if (
      !authorized &&
      currentAdminPassword &&
      (verifyEnvAdminPassword(currentAdminPassword) ||
        (store.admin && verifyOwnerSecret(currentAdminPassword, store.admin.salt, store.admin.hash)))
    ) {
      authorized = true;
    }

    if (!authorized) {
      return res.status(401).json({
        error:
          'Master Admin authentication required (sign in with Google or verify current Admin password first).',
      });
    }

    const requestedEmail =
      typeof body.email === 'string' && body.email.trim().includes('@') && slot !== 'admin'
        ? body.email.trim().toLowerCase()
        : OWNER_SLOT_EMAILS[slot];

    const { salt, hash } = hashOwnerSecret(password);
    store[slot] = {
      email: requestedEmail,
      salt,
      hash,
      updatedAt: new Date().toISOString(),
    };
    writeOwnerAuthStore(store);

    return res.json({
      ok: true,
      slot,
      email: requestedEmail,
      updatedAt: store[slot]?.updatedAt,
    });
  });

  app.post('/api/auth/verify-owner', (req, res) => {
    const body = (req.body || {}) as { email?: unknown; password?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email and password are required.' });
    }

    const now = Date.now();
    const bucket = ownerVerifyAttempts.get(email);
    if (bucket && bucket.resetAt > now && bucket.count >= 15) {
      return res.status(429).json({
        ok: false,
        error: 'Too many verification attempts. Please wait a few minutes.',
      });
    }

    const store = readOwnerAuthStore();
    const slots: OwnerSlot[] = ['admin', 'vendor', 'user'];
    const matchedSlot = slots.find((s) => {
      const configuredEmail = (store[s]?.email || OWNER_SLOT_EMAILS[s]).toLowerCase();
      return configuredEmail === email;
    });

    if (!matchedSlot) {
      return res.status(404).json({ ok: false, configured: false, error: 'Not an owner slot.' });
    }

    const rec = store[matchedSlot];
    const adminEnvConfigured = matchedSlot === 'admin' && Boolean(getEnvAdminPassword());
    if (!adminEnvConfigured && (!rec || !rec.hash || !rec.salt)) {
      return res.status(404).json({
        ok: false,
        configured: false,
        slot: matchedSlot,
        error: 'Owner password not configured yet.',
      });
    }

    const valid = adminEnvConfigured
      ? verifyEnvAdminPassword(password)
      : Boolean(rec && verifyOwnerSecret(password, rec.salt, rec.hash));

    if (!valid) {
      const nextCount = bucket && bucket.resetAt > now ? bucket.count + 1 : 1;
      ownerVerifyAttempts.set(email, {
        count: nextCount,
        resetAt: bucket && bucket.resetAt > now ? bucket.resetAt : now + 15 * 60 * 1000,
      });
      return res.status(401).json({ ok: false, configured: true, error: 'Invalid credentials.' });
    }

    ownerVerifyAttempts.delete(email);
    const resolvedEmail = (rec?.email || OWNER_SLOT_EMAILS[matchedSlot]).toLowerCase();
    const ownerToken = portalAuth.signOwnerToken(matchedSlot, resolvedEmail);
    res.setHeader('Set-Cookie', portalAuth.buildOwnerSessionCookie(req, ownerToken));
    return res.json({
      ok: true,
      slot: matchedSlot,
      email: resolvedEmail,
      ownerToken,
    });
  });

  app.post('/api/auth/switch-owner-slot', portalAuth.requireAdminAuth, (req, res) => {
    const body = (req.body || {}) as { slot?: unknown };
    const slot: OwnerSlot | null =
      body.slot === 'admin' || body.slot === 'vendor' || body.slot === 'user' ? body.slot : null;
    if (!slot) {
      return res.status(400).json({ ok: false, error: 'Invalid owner slot requested.' });
    }
    const store = readOwnerAuthStore();
    const targetEmail = (store[slot]?.email || OWNER_SLOT_EMAILS[slot]).toLowerCase();
    const ownerToken = portalAuth.signOwnerToken(slot, targetEmail);
    res.setHeader('Set-Cookie', portalAuth.buildOwnerSessionCookie(req, ownerToken));
    return res.json({
      ok: true,
      slot,
      email: targetEmail,
      ownerToken,
    });
  });

  app.post('/api/auth/owner-logout', (req, res) => {
    res.setHeader('Set-Cookie', portalAuth.clearOwnerSessionCookie(req));
    return res.json({ ok: true });
  });

  // =========================================================================
  // PACKAGE CATALOG, AUTHORIZATION & AUTHENTICATED BOOKING ROUTES
  // =========================================================================
  const PACKAGE_BOOKINGS_FILE = resolvePortalDataPath('deedwriter-package-bookings.json');
  const PACKAGES_CATALOG_FILE = resolvePortalDataPath('deedwriter-packages-catalog.json');

  interface ServerPackageCatalogItem {
    id: string;
    name: string;
    name_ur?: string;
    tier_type: 'basic' | 'standard' | 'premium' | 'custom';
    description: string;
    description_ur?: string;
    duration_type: 'monthly' | 'yearly' | 'custom';
    duration_days: number;
    max_documents: number;
    price_amount: number;
    price_pkr: string;
    popular?: boolean;
    is_active: boolean;
    is_archived?: boolean;
    end_date?: string;
    allow_pdf_download: boolean;
    allow_print: boolean;
    allow_saved_documents: boolean;
    export_allowed: boolean;
    allow_clause_library: boolean;
    allowed_category_ids: string[];
    allowed_subcategory_ids: string[];
    allowed_template_ids?: string[];
    features: string[];
    features_ur?: string[];
    updated_at?: string;
  }

  const DEFAULT_SERVER_PACKAGES: ServerPackageCatalogItem[] = [
    {
      id: 'pkg-basic',
      name: 'Basic Vendor',
      name_ur: 'بیسک وینڈر پیکج',
      tier_type: 'basic',
      description: 'For private deed writers handling everyday receipts, declarations & 11-month rent agreements.',
      description_ur: 'نجی اقرار ناموں، رسیدوں، قرض ناموں اور 11 ماہ کے کرایہ ناموں کے لیے موزوں۔',
      duration_type: 'monthly',
      duration_days: 30,
      max_documents: 25,
      price_amount: 3500,
      price_pkr: 'Rs. 3,500',
      popular: false,
      is_active: true,
      is_archived: false,
      allow_pdf_download: true,
      allow_print: true,
      allow_saved_documents: true,
      export_allowed: true,
      allow_clause_library: true,
      allowed_category_ids: [],
      allowed_subcategory_ids: [],
      allowed_template_ids: [],
      features: [
        '25 Private Deeds per Month',
        'Vehicle Sale, Loan & Settlement Deeds',
        'Vendor-Wise Serial & QR Verification',
        'Plain A4 & PDF Export',
        'Urdu & English support',
      ],
      features_ur: [
        '25 نجی مسودات ماہانہ',
        'گاڑی فروخت، قرض، بیعانہ و صلح نامے',
        'منفرد وینڈر سیریل اور QR تصدیق',
        'سادہ A4 پرنٹ اور پی ڈی ایف ایکسپورٹ',
        'اردو و انگریزی مکمل سپورٹ',
      ],
    },
    {
      id: 'pkg-standard',
      name: 'Standard Chamber',
      name_ur: 'اسٹینڈرڈ چیمبر پیکج',
      tier_type: 'standard',
      description: 'For active deed writers, property/auto dealers, and private business offices.',
      description_ur: 'نجی وثیقہ نویسوں، پراپرٹی/آٹو ڈیلرز اور کاروباری دفاتر کے لیے بہترین۔',
      duration_type: 'custom',
      duration_days: 60,
      max_documents: 100,
      price_amount: 8500,
      price_pkr: 'Rs. 8,500',
      popular: true,
      is_active: true,
      is_archived: false,
      allow_pdf_download: true,
      allow_print: true,
      allow_saved_documents: true,
      export_allowed: true,
      allow_clause_library: true,
      allowed_category_ids: [],
      allowed_subcategory_ids: [],
      allowed_template_ids: [],
      features: [
        '100 Private Deeds / 60 Days',
        'All Unregistered Agreements & Receipts',
        '11-Month Residential & Shop Leases',
        'Business Partnership & Mudarabah Deeds',
        'AI CNIC OCR & Urdu-English Translator',
      ],
      features_ur: [
        '100 نجی دستاویزات برائے 60 ایام',
        'تمام غیر رجسٹرڈ معاہدے و رسیدیں',
        '11 ماہ کے رہائشی و دکان کرایہ نامے',
        'کاروباری شراکت و مضاربہ اقرار نامے',
        'AI شناختی کارڈ اسکینر و اردو-انگریزی مترجم',
      ],
    },
    {
      id: 'pkg-premium',
      name: 'Premium Enterprise',
      name_ur: 'پریمیم انٹرپرائز پیکج',
      tier_type: 'premium',
      description: 'High-volume annual capacity with full private & commercial deed templates.',
      description_ur: 'بڑے دفاتر اور زیادہ کام کے لیے تمام نجی و کاروباری دستاویزات تک مکمل سالانہ رسائی۔',
      duration_type: 'yearly',
      duration_days: 365,
      max_documents: 1000,
      price_amount: 25000,
      price_pkr: 'Rs. 25,000',
      popular: false,
      is_active: true,
      is_archived: false,
      allow_pdf_download: true,
      allow_print: true,
      allow_saved_documents: true,
      export_allowed: true,
      allow_clause_library: true,
      allowed_category_ids: [],
      allowed_subcategory_ids: [],
      allowed_template_ids: [],
      features: [
        '1,000 Documents / Annual License',
        'Complete Private & Commercial Template Suite',
        'Client CRM + AI Legal Risk Audit',
        'Dedicated Serial Number & QR Verification',
        'DOCX Word + Print + PDF Export',
        '24/7 Priority Support',
      ],
      features_ur: [
        '1,000 مسودات سالانہ لائسنس',
        'تمام نجی و کاروباری فارمز تک مکمل رسائی',
        'کلائنٹ ریکارڈ + AI قانونی رسک آڈٹ',
        'مخصوص وینڈر سیریل اور QR تصدیق',
        'Word DOCX + پرنٹ + PDF ایکسپورٹ',
        '24/7 ترجیحی سپورٹ',
      ],
    },
  ];

  const sanitizeServerPackage = (raw: unknown): ServerPackageCatalogItem | null => {
    if (!raw || typeof raw !== 'object') return null;
    const item = raw as Record<string, unknown>;
    const id = typeof item.id === 'string' ? item.id.trim().slice(0, 80) : '';
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 140) : '';
    if (!id || !name) return null;
    const priceAmount =
      typeof item.price_amount === 'number' && Number.isFinite(item.price_amount) && item.price_amount >= 0
        ? Math.round(item.price_amount)
        : 0;
    const durationDays =
      typeof item.duration_days === 'number' && Number.isFinite(item.duration_days) && item.duration_days > 0
        ? Math.round(item.duration_days)
        : 30;
    const maxDocuments =
      typeof item.max_documents === 'number' && Number.isFinite(item.max_documents) && item.max_documents > 0
        ? Math.round(item.max_documents)
        : 100;
    const tierType: ServerPackageCatalogItem['tier_type'] =
      item.tier_type === 'basic' ||
      item.tier_type === 'standard' ||
      item.tier_type === 'premium' ||
      item.tier_type === 'custom'
        ? item.tier_type
        : 'custom';
    const durationType: ServerPackageCatalogItem['duration_type'] =
      item.duration_type === 'monthly' || item.duration_type === 'yearly' || item.duration_type === 'custom'
        ? item.duration_type
        : 'custom';
    const toStrArr = (v: unknown, max = 50): string[] =>
      Array.isArray(v)
        ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((x) => x.trim().slice(0, 180)).slice(0, max)
        : [];
    const endDate =
      typeof item.end_date === 'string' && item.end_date.trim() ? item.end_date.trim().slice(0, 40) : undefined;

    return {
      id,
      name,
      name_ur: typeof item.name_ur === 'string' ? item.name_ur.trim().slice(0, 160) : undefined,
      tier_type: tierType,
      description:
        typeof item.description === 'string' ? item.description.trim().slice(0, 500) : '',
      description_ur:
        typeof item.description_ur === 'string' ? item.description_ur.trim().slice(0, 500) : undefined,
      duration_type: durationType,
      duration_days: durationDays,
      max_documents: maxDocuments,
      price_amount: priceAmount,
      price_pkr:
        typeof item.price_pkr === 'string' && item.price_pkr.trim()
          ? item.price_pkr.trim().slice(0, 60)
          : `Rs. ${priceAmount.toLocaleString()}`,
      popular: Boolean(item.popular),
      is_active: item.is_active !== false,
      is_archived: Boolean(item.is_archived),
      end_date: endDate,
      allow_pdf_download: item.allow_pdf_download !== false,
      allow_print: item.allow_print !== false,
      allow_saved_documents: item.allow_saved_documents !== false,
      export_allowed: item.export_allowed !== false,
      allow_clause_library: item.allow_clause_library !== false,
      allowed_category_ids: toStrArr(item.allowed_category_ids, 100),
      allowed_subcategory_ids: toStrArr(item.allowed_subcategory_ids, 200),
      allowed_template_ids: toStrArr(item.allowed_template_ids, 300),
      features: toStrArr(item.features, 25),
      features_ur: toStrArr(item.features_ur, 25),
      updated_at: new Date().toISOString(),
    };
  };

  const readPackageCatalog = (): ServerPackageCatalogItem[] => {
    try {
      if (fs.existsSync(PACKAGES_CATALOG_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(PACKAGES_CATALOG_FILE, 'utf8'));
        if (Array.isArray(parsed) && parsed.length > 0) {
          const clean = parsed
            .map(sanitizeServerPackage)
            .filter((x): x is ServerPackageCatalogItem => Boolean(x));
          if (clean.length > 0) return clean;
        }
      }
    } catch {
      // fall back to default packages
    }
    return DEFAULT_SERVER_PACKAGES;
  };

  const writePackageCatalog = (catalog: ServerPackageCatalogItem[]) => {
    try {
      fs.writeFileSync(PACKAGES_CATALOG_FILE, JSON.stringify(catalog.slice(0, 100), null, 2), 'utf8');
    } catch {
      // ignore ephemeral disk failures
    }
  };

  let cachedPackageCatalog: ServerPackageCatalogItem[] = readPackageCatalog();

  const isPackageExpired = (pkg: ServerPackageCatalogItem): boolean => {
    if (!pkg.end_date) return false;
    const ms = new Date(pkg.end_date).getTime();
    return Number.isFinite(ms) && ms < Date.now();
  };

  interface ServerPackageBookingRecord {
    id: string;
    packageId: string;
    packageName: string;
    pricePkr: number;
    durationDays: number;
    maxDocuments: number;
    paymentMethod: string;
    transactionReference?: string;
    notes?: string;
    userId: string;
    userName: string;
    userEmail: string;
    userRole: string;
    authType: 'firebase' | 'owner';
    status: 'pending_verification' | 'approved' | 'rejected';
    reviewedBy?: string;
    reviewedAt?: string;
    adminNotes?: string;
    expiresAt?: string;
    createdAt: string;
    updatedAt: string;
  }

  const readPackageBookings = (): ServerPackageBookingRecord[] => {
    try {
      if (fs.existsSync(PACKAGE_BOOKINGS_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(PACKAGE_BOOKINGS_FILE, 'utf8'));
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  };

  const writePackageBookings = (records: ServerPackageBookingRecord[]) => {
    try {
      fs.writeFileSync(PACKAGE_BOOKINGS_FILE, JSON.stringify(records.slice(0, 1000), null, 2), 'utf8');
    } catch {
      // ignore ephemeral disk failures
    }
  };

  let cachedPackageBookings: ServerPackageBookingRecord[] = readPackageBookings();

  // Public package directory (non-sensitive active package summary only; visitors cannot activate or book)
  app.get('/api/packages/public', (_req, res) => {
    const publicPackages = cachedPackageCatalog
      .filter((pkg) => pkg.is_active && !pkg.is_archived && !isPackageExpired(pkg))
      .map((pkg) => ({
        id: pkg.id,
        name: pkg.name,
        name_ur: pkg.name_ur,
        tier_type: pkg.tier_type,
        description: pkg.description,
        description_ur: pkg.description_ur,
        duration_type: pkg.duration_type,
        duration_days: pkg.duration_days,
        max_documents: pkg.max_documents,
        price_amount: pkg.price_amount,
        price_pkr: pkg.price_pkr,
        popular: Boolean(pkg.popular),
        end_date: pkg.end_date,
        allow_pdf_download: pkg.allow_pdf_download,
        allow_print: pkg.allow_print,
        allow_saved_documents: pkg.allow_saved_documents,
        export_allowed: pkg.export_allowed,
        allow_clause_library: pkg.allow_clause_library,
        features: pkg.features,
        features_ur: pkg.features_ur,
      }));
    return res.json({ ok: true, packages: publicPackages });
  });

  app.post('/api/packages/sync', portalAuth.requireAdminAuth, (req, res) => {
    const body = (req.body || {}) as { packages?: unknown };
    if (!Array.isArray(body.packages)) {
      return res.status(400).json({ error: 'packages array is required.' });
    }
    const sanitized = body.packages
      .map(sanitizeServerPackage)
      .filter((x): x is ServerPackageCatalogItem => Boolean(x));
    if (sanitized.length === 0) {
      return res.status(400).json({ error: 'At least one valid package definition is required.' });
    }
    cachedPackageCatalog = sanitized.slice(0, 100);
    writePackageCatalog(cachedPackageCatalog);
    return res.json({ ok: true, count: cachedPackageCatalog.length });
  });

  app.get('/api/packages/services', portalAuth.requirePortalAuth, (req, res) => {
    const session = req.portalAuth!;
    const approvedBookings = cachedPackageBookings.filter(
      (b) =>
        b.status === 'approved' &&
        (b.userEmail.toLowerCase() === session.email.toLowerCase() ||
          (session.uid && b.userId === session.uid)) &&
        (!b.expiresAt || new Date(b.expiresAt).getTime() > Date.now())
    );
    return res.json({
      ok: true,
      servicesEnabled: true,
      user: session,
      approvedBookingsCount: approvedBookings.length,
    });
  });

  app.post('/api/packages/authorize-service', portalAuth.requirePortalAuth, (req, res) => {
    const session = req.portalAuth!;
    const body = (req.body || {}) as {
      packageId?: unknown;
      categoryId?: unknown;
      templateId?: unknown;
      feature?: unknown;
    };
    const requestedPkgId =
      typeof body.packageId === 'string' ? body.packageId.trim().slice(0, 80) : '';
    const categoryId =
      typeof body.categoryId === 'string' ? body.categoryId.trim().slice(0, 100) : '';
    const templateId =
      typeof body.templateId === 'string' ? body.templateId.trim().slice(0, 120) : '';
    const feature = typeof body.feature === 'string' ? body.feature.trim().slice(0, 60) : '';

    if (session.isAdmin) {
      return res.json({ authorized: true, role: session.role });
    }

    const activeBooking = cachedPackageBookings.find(
      (b) =>
        b.status === 'approved' &&
        (!requestedPkgId || b.packageId === requestedPkgId) &&
        (b.userEmail.toLowerCase() === session.email.toLowerCase() ||
          (session.uid && b.userId === session.uid)) &&
        (!b.expiresAt || new Date(b.expiresAt).getTime() > Date.now())
    );

    const targetPkgId = requestedPkgId || activeBooking?.packageId || '';
    const pkg = targetPkgId ? cachedPackageCatalog.find((p) => p.id === targetPkgId) : undefined;
    if (targetPkgId && (!pkg || !pkg.is_active || pkg.is_archived || isPackageExpired(pkg))) {
      return res.status(403).json({
        authorized: false,
        reason: 'This package is inactive, archived, or expired.',
      });
    }

    if (pkg && categoryId && pkg.allowed_category_ids.length > 0 && !pkg.allowed_category_ids.includes(categoryId)) {
      return res.status(403).json({
        authorized: false,
        reason: 'Requested category is not included in the active package tier.',
      });
    }

    if (
      pkg &&
      templateId &&
      pkg.allowed_template_ids &&
      pkg.allowed_template_ids.length > 0 &&
      !pkg.allowed_template_ids.includes(templateId)
    ) {
      return res.status(403).json({
        authorized: false,
        reason: 'Requested template is not unlocked for this package.',
      });
    }

    if (pkg && feature === 'pdf' && !pkg.allow_pdf_download) {
      return res.status(403).json({ authorized: false, reason: 'PDF download is disabled on this package.' });
    }
    if (pkg && feature === 'print' && !pkg.allow_print) {
      return res.status(403).json({ authorized: false, reason: 'Printing is disabled on this package.' });
    }
    if (pkg && feature === 'export' && !pkg.export_allowed) {
      return res.status(403).json({ authorized: false, reason: 'Export is disabled on this package.' });
    }

    const authorizedByRole = session.authType === 'owner' || session.role === 'vendor' || Boolean(activeBooking);
    if (!authorizedByRole) {
      return res.status(403).json({
        authorized: false,
        reason: 'An active approved package subscription is required for this service.',
      });
    }

    return res.json({
      authorized: true,
      role: session.role,
      packageId: pkg?.id || activeBooking?.packageId || null,
    });
  });

  app.get('/api/packages/bookings', portalAuth.requirePortalAuth, (req, res) => {
    const session = req.portalAuth!;
    const bookings = session.isAdmin
      ? cachedPackageBookings
      : cachedPackageBookings.filter(
          (b) =>
            b.userEmail.toLowerCase() === session.email.toLowerCase() ||
            (session.uid && b.userId === session.uid)
        );
    return res.json({ ok: true, bookings });
  });

  app.post('/api/packages/book', portalAuth.requirePortalAuth, (req, res) => {
    const session = req.portalAuth!;
    const body = (req.body || {}) as {
      packageId?: unknown;
      paymentMethod?: unknown;
      transactionReference?: unknown;
      notes?: unknown;
      userId?: unknown;
      userName?: unknown;
    };

    const packageId = typeof body.packageId === 'string' ? body.packageId.trim().slice(0, 80) : '';
    if (!packageId) {
      return res.status(400).json({ error: 'Valid packageId is required.' });
    }

    // Authoritative server-side package lookup & enforcement (never trust client price/limits)
    const authoritativePkg = cachedPackageCatalog.find((p) => p.id === packageId);
    if (!authoritativePkg) {
      return res.status(404).json({ error: 'Selected package does not exist in the portal catalog.' });
    }
    if (!authoritativePkg.is_active || authoritativePkg.is_archived || isPackageExpired(authoritativePkg)) {
      return res.status(403).json({
        error: 'This package is currently inactive, archived, or expired and cannot be booked.',
      });
    }

    const existingPending = cachedPackageBookings.find(
      (b) =>
        b.packageId === authoritativePkg.id &&
        b.status === 'pending_verification' &&
        (b.userEmail.toLowerCase() === session.email.toLowerCase() ||
          (session.uid && b.userId === session.uid))
    );
    if (existingPending) {
      return res.status(409).json({
        error: `You already have a pending verification booking (${existingPending.id}) for "${authoritativePkg.name}".`,
        booking: existingPending,
      });
    }

    const allowedMethods = new Set([
      'Bank Transfer',
      'JazzCash',
      'EasyPaisa',
      'Online Checkout',
      'Cash',
    ]);
    const paymentMethod =
      typeof body.paymentMethod === 'string' && allowedMethods.has(body.paymentMethod)
        ? body.paymentMethod
        : 'Bank Transfer';

    const nowIso = new Date().toISOString();
    const record: ServerPackageBookingRecord = {
      id: `PKG-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      packageId: authoritativePkg.id,
      packageName: authoritativePkg.name,
      pricePkr: authoritativePkg.price_amount,
      durationDays: authoritativePkg.duration_days,
      maxDocuments: authoritativePkg.max_documents,
      paymentMethod,
      transactionReference:
        typeof body.transactionReference === 'string' && body.transactionReference.trim()
          ? body.transactionReference.trim().slice(0, 120)
          : undefined,
      notes:
        typeof body.notes === 'string' && body.notes.trim()
          ? body.notes.trim().slice(0, 500)
          : undefined,
      userId:
        session.uid ||
        (typeof body.userId === 'string' && body.userId.trim()
          ? body.userId.trim().slice(0, 120)
          : session.email),
      userName:
        typeof body.userName === 'string' && body.userName.trim()
          ? body.userName.trim().slice(0, 120)
          : session.email,
      userEmail: session.email,
      userRole: session.role,
      authType: session.authType,
      status: 'pending_verification',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    cachedPackageBookings = [record, ...cachedPackageBookings].slice(0, 1000);
    writePackageBookings(cachedPackageBookings);

    return res.status(201).json({ ok: true, booking: record });
  });

  app.patch('/api/packages/bookings/:id', portalAuth.requireAdminAuth, (req, res) => {
    const targetId = String(req.params.id || '').trim();
    const body = (req.body || {}) as { status?: unknown; adminNotes?: unknown };
    const status = body.status;
    if (status !== 'pending_verification' && status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ error: 'Invalid booking status.' });
    }
    const idx = cachedPackageBookings.findIndex((b) => b.id === targetId);
    if (idx < 0) {
      return res.status(404).json({ error: 'Package booking not found.' });
    }
    const current = cachedPackageBookings[idx];
    const now = new Date();
    const expiresAt =
      status === 'approved'
        ? new Date(now.getTime() + Math.max(1, current.durationDays) * 86_400_000).toISOString()
        : undefined;

    cachedPackageBookings[idx] = {
      ...current,
      status,
      reviewedBy: req.portalAuth?.email || 'Admin',
      reviewedAt: now.toISOString(),
      adminNotes:
        typeof body.adminNotes === 'string' && body.adminNotes.trim()
          ? body.adminNotes.trim().slice(0, 300)
          : current.adminNotes,
      expiresAt: expiresAt ?? current.expiresAt,
      updatedAt: now.toISOString(),
    };
    writePackageBookings(cachedPackageBookings);
    return res.json({ ok: true, booking: cachedPackageBookings[idx] });
  });

  app.post('/api/legal-audit', async (req, res) => {
    try {
      const body = (req.body || {}) as LegalAuditRequestBody;
      const documentText = typeof body.documentText === 'string' ? body.documentText.trim() : '';

      if (documentText.length < 15) {
        return res.status(400).json({
          error: 'Please enter or draft document text before running a Legal Risk Audit.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI legal audit service is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const uiLanguage = body.uiLanguage === 'ur' ? 'ur' : 'en';
      const documentLanguage = body.documentLanguage === 'ur' ? 'ur' : 'en';
      const jurisdictionContext =
        typeof body.jurisdictionContext === 'string' && body.jurisdictionContext.trim()
          ? body.jurisdictionContext.trim()
          : undefined;
      const structuredContext =
        typeof body.structuredContext === 'string' && body.structuredContext.trim()
          ? body.structuredContext.trim().slice(0, 4000)
          : undefined;

      const promptParts = [
        body.documentTitle ? `Document Title: ${body.documentTitle}` : '',
        body.categoryName ? `Category: ${body.categoryName}` : '',
        body.subcategoryName ? `Subcategory: ${body.subcategoryName}` : '',
        jurisdictionContext ? `Local Regulation Context: ${jurisdictionContext}` : '',
        structuredContext ? `Form Structured Metadata:\n${structuredContext}` : '',
        `Document Language: ${documentLanguage.toUpperCase()}`,
        '--- BEGIN DOCUMENT TEXT ---',
        documentText.slice(0, 32000),
        '--- END DOCUMENT TEXT ---',
      ].filter(Boolean);

      const auditConfig = {
        systemInstruction: buildAuditSystemInstruction(
          uiLanguage,
          documentLanguage,
          jurisdictionContext
        ),
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallRiskLevel: {
              type: Type.STRING,
              description: 'One of: low, medium, high, critical',
            },
            summary: {
              type: Type.STRING,
              description: 'Concise 2-3 sentence executive summary of the legal risk audit.',
            },
            findings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  category: {
                    type: Type.STRING,
                    description:
                      'One of: legal_risk, contradiction, missing_clause, ambiguity, compliance',
                  },
                  severity: {
                    type: Type.STRING,
                    description: 'One of: high, medium, low',
                  },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  excerpt: {
                    type: Type.STRING,
                    description: 'Optional short verbatim quote or placeholder reference from the draft.',
                  },
                  regulationRef: {
                    type: Type.STRING,
                    description: 'Applicable Pakistani statute, section, or local legal rule.',
                  },
                  recommendation: { type: Type.STRING },
                  suggestedCorrection: {
                    type: Type.STRING,
                    description:
                      'Ready-to-apply corrected clause or replacement wording in the document language.',
                  },
                },
                required: ['category', 'severity', 'title', 'description', 'recommendation'],
              },
            },
            missingClauses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  clauseTitle: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  suggestedText: {
                    type: Type.STRING,
                    description: 'Ready-to-insert clause text matching the document language.',
                  },
                },
                required: ['clauseTitle', 'reason', 'suggestedText'],
              },
            },
          },
          required: ['overallRiskLevel', 'summary', 'findings', 'missingClauses'],
        },
      };

      const callAuditWithRetry = async () => {
        const delays = [600, 1400];
        for (let attempt = 0; attempt <= delays.length; attempt++) {
          try {
            return await ai.models.generateContent({
              model: MODEL_NAME,
              contents: promptParts.join('\n'),
              config: auditConfig,
            });
          } catch (err: unknown) {
            const errObj = err as { status?: number; message?: string };
            const status = typeof errObj?.status === 'number' ? errObj.status : 0;
            const msg = String(errObj?.message || '');
            const isTransient =
              status === 503 ||
              status === 429 ||
              msg.includes('503') ||
              msg.includes('UNAVAILABLE');
            if (!isTransient || attempt === delays.length) {
              throw err;
            }
            await new Promise((r) => setTimeout(r, delays[attempt]));
          }
        }
        throw new Error('Legal audit request failed.');
      };

      const response = await callAuditWithRetry();

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(rawJson) as {
        overallRiskLevel?: string;
        summary?: string;
        findings?: Array<Record<string, unknown>>;
        missingClauses?: Array<Record<string, unknown>>;
      };

      const report = {
        overallRiskLevel: normalizeRiskLevel(parsed.overallRiskLevel),
        summary:
          typeof parsed.summary === 'string' && parsed.summary.trim()
            ? parsed.summary.trim()
            : 'Audit completed.',
        findings: Array.isArray(parsed.findings)
          ? parsed.findings.map((f, idx) => ({
              id: typeof f.id === 'string' && f.id.trim() ? f.id : `finding-${idx + 1}`,
              category: normalizeCategory(f.category),
              severity: normalizeSeverity(f.severity),
              title: typeof f.title === 'string' ? f.title : 'Legal Observation',
              description: typeof f.description === 'string' ? f.description : '',
              excerpt: typeof f.excerpt === 'string' && f.excerpt.trim() ? f.excerpt.trim() : undefined,
              regulationRef:
                typeof f.regulationRef === 'string' && f.regulationRef.trim()
                  ? f.regulationRef.trim()
                  : undefined,
              recommendation: typeof f.recommendation === 'string' ? f.recommendation : '',
              suggestedCorrection:
                typeof f.suggestedCorrection === 'string' && f.suggestedCorrection.trim()
                  ? f.suggestedCorrection.trim()
                  : undefined,
            }))
          : [],
        missingClauses: Array.isArray(parsed.missingClauses)
          ? parsed.missingClauses.map((c) => ({
              clauseTitle: typeof c.clauseTitle === 'string' ? c.clauseTitle : 'Recommended Clause',
              reason: typeof c.reason === 'string' ? c.reason : '',
              suggestedText: typeof c.suggestedText === 'string' ? c.suggestedText : '',
            }))
          : [],
        checkedAt: new Date().toISOString(),
        auditedCharCount: documentText.length,
        jurisdictionContext,
      };

      return res.json(report);
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string; code?: number };
      let message = errObj?.message || 'Failed to perform legal risk audit.';
      try {
        if (message.trim().startsWith('{')) {
          const parsedErr = JSON.parse(message) as { error?: { message?: string } };
          if (parsedErr?.error?.message) {
            message = parsedErr.error.message;
          }
        }
      } catch {
        // keep original message
      }
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : message.includes('PERMISSION_DENIED') || message.includes('403')
          ? 403
          : message.includes('RESOURCE_EXHAUSTED') || message.includes('429')
          ? 429
          : 500;

      console.error('Legal audit error:', message);
      return res.status(status).json({ error: message });
    }
  });

  // AI Semantic Search for Legal Templates & Clauses (English, Urdu, and Roman Urdu natural language)
  app.post('/api/ai/semantic-search', async (req, res) => {
    try {
      const body = (req.body || {}) as {
        query?: string;
        mode?: 'templates' | 'clauses' | 'both';
        uiLanguage?: 'en' | 'ur';
        templates?: Array<{
          id: string;
          title: string;
          title_ur?: string;
          description?: string;
          description_ur?: string;
          category?: string;
          language?: string;
          fieldLabels?: string[];
        }>;
        clauses?: Array<{
          id: string;
          title: string;
          title_ur?: string;
          category?: string;
          category_ur?: string;
          text_preview?: string;
          tags?: string[];
        }>;
      };

      const query = typeof body.query === 'string' ? body.query.trim() : '';
      if (query.length < 3) {
        return res.status(400).json({
          error: 'Please enter a natural-language description (at least 3 characters) to run semantic search.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI semantic search is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const uiLanguage = body.uiLanguage === 'ur' ? 'ur' : 'en';
      const mode = body.mode === 'templates' || body.mode === 'clauses' ? body.mode : 'both';
      const templates = Array.isArray(body.templates) ? body.templates.slice(0, 60) : [];
      const clauses = Array.isArray(body.clauses) ? body.clauses.slice(0, 80) : [];

      const systemInstruction = [
        'You are an expert bilingual Pakistani legal search assistant (English, Urdu, and Roman Urdu).',
        'A user will describe a real-world situation or need in natural language (e.g., "cash loan without cheque", "shop tenant refuses to leave", "gaari bechne ki raseed", "tenant wants early exit protection").',
        'Match their intent semantically (not just exact keywords) against the catalog of provided templates and/or legal clauses.',
        `Write queryInterpretation and each match "reason" concisely (1 sentence max) in ${uiLanguage === 'ur' ? 'Urdu' : 'English'}.`,
        'Return ONLY valid IDs from the input lists, ordered from highest relevanceScore (0-100) to lowest. Exclude weak/unrelated matches (relevanceScore < 45). Limit to top 8 templateMatches and top 8 clauseMatches.',
      ].join(' ');

      const promptSections: string[] = [`User Search Query: "${query}"`, `Search Mode: ${mode}`];
      if (templates.length > 0 && mode !== 'clauses') {
        promptSections.push(
          '--- AVAILABLE TEMPLATES ---',
          ...templates.map(
            (t) =>
              `ID: ${t.id} | Title: ${t.title} (${t.title_ur || ''}) | Category: ${t.category || ''} | Lang: ${t.language || ''} | Desc: ${(t.description || '').slice(0, 140)} | Fields: ${(t.fieldLabels || []).slice(0, 8).join(', ')}`
          )
        );
      }
      if (clauses.length > 0 && mode !== 'templates') {
        promptSections.push(
          '--- AVAILABLE LEGAL CLAUSES ---',
          ...clauses.map(
            (c) =>
              `ID: ${c.id} | Title: ${c.title} (${c.title_ur || ''}) | Category: ${c.category || ''} | Tags: ${(c.tags || []).join(', ')} | Excerpt: ${(c.text_preview || '').slice(0, 180)}`
          )
        );
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: promptSections.join('\n'),
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              queryInterpretation: { type: Type.STRING },
              templateMatches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    relevanceScore: { type: Type.NUMBER },
                    reason: { type: Type.STRING },
                  },
                  required: ['id', 'relevanceScore', 'reason'],
                },
              },
              clauseMatches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    relevanceScore: { type: Type.NUMBER },
                    reason: { type: Type.STRING },
                  },
                  required: ['id', 'relevanceScore', 'reason'],
                },
              },
            },
            required: ['queryInterpretation', 'templateMatches', 'clauseMatches'],
          },
        },
      });

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'AI semantic search returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(rawJson) as {
        queryInterpretation?: string;
        templateMatches?: Array<{ id?: string; relevanceScore?: number; reason?: string }>;
        clauseMatches?: Array<{ id?: string; relevanceScore?: number; reason?: string }>;
      };

      const validTemplateIds = new Set(templates.map((t) => t.id));
      const validClauseIds = new Set(clauses.map((c) => c.id));

      return res.json({
        queryInterpretation: parsed.queryInterpretation || query,
        templateMatches: Array.isArray(parsed.templateMatches)
          ? parsed.templateMatches
              .filter((m) => typeof m?.id === 'string' && validTemplateIds.has(m.id))
              .map((m) => ({
                id: String(m.id),
                relevanceScore: Math.min(100, Math.max(0, Number(m.relevanceScore) || 70)),
                reason: typeof m.reason === 'string' ? m.reason : '',
              }))
          : [],
        clauseMatches: Array.isArray(parsed.clauseMatches)
          ? parsed.clauseMatches
              .filter((m) => typeof m?.id === 'string' && validClauseIds.has(m.id))
              .map((m) => ({
                id: String(m.id),
                relevanceScore: Math.min(100, Math.max(0, Number(m.relevanceScore) || 70)),
                reason: typeof m.reason === 'string' ? m.reason : '',
              }))
          : [],
      });
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      const message = errObj?.message || 'AI semantic search failed.';
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : 500;
      console.error('AI semantic-search error:', message);
      return res.status(status).json({ error: message });
    }
  });

  // AI Bilingual Category & Subcategory Maker Helper
  app.post('/api/ai/category-assist', async (req, res) => {
    try {
      const body = (req.body || {}) as {
        concept?: string;
        uiLanguage?: 'en' | 'ur';
      };
      const concept = typeof body.concept === 'string' ? body.concept.trim() : '';
      if (concept.length < 2) {
        return res.status(400).json({ error: 'Please enter a category name or concept first.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI Category Assist is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Category idea or partial title: "${concept}"`,
        config: {
          systemInstruction: [
            'You are a bilingual Pakistani Private Deeds Architect (English and formal Pakistani Legal Urdu).',
            'Given a category idea or partial name (in English, Urdu, or Roman Urdu), produce a structured, authentic Category definition suitable for a private unregistered deeds & agreements portal.',
            'Choose icon from strictly one of: Scale, Building, FileText, FileCheck, AlertCircle, Briefcase, Shield, Users, Landmark, Scroll, FileSignature, Award, Handshake, Car, Home, Receipt, Banknote, Key.',
            'Choose accentColor from strictly one of: amber, emerald, sky, violet, rose.',
            'Provide 3 to 4 practical starter subcategories under this category with both English and formal Urdu names & concise descriptions.',
          ].join(' '),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              name_ur: { type: Type.STRING },
              description: { type: Type.STRING },
              description_ur: { type: Type.STRING },
              icon: { type: Type.STRING },
              accentColor: { type: Type.STRING },
              suggestedSubcategories: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    name_ur: { type: Type.STRING },
                    description: { type: Type.STRING },
                    description_ur: { type: Type.STRING },
                  },
                  required: ['name', 'name_ur', 'description', 'description_ur'],
                },
              },
            },
            required: ['name', 'name_ur', 'description', 'description_ur', 'icon', 'accentColor', 'suggestedSubcategories'],
          },
        },
      });

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        return res.status(502).json({ error: 'AI category assist returned an empty response.' });
      }
      return res.json(JSON.parse(rawJson));
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      const message = errObj?.message || 'AI category assist failed.';
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : 500;
      console.error('AI category-assist error:', message);
      return res.status(status).json({ error: message });
    }
  });

  // AI CNIC / Fard / Stamp Paper OCR Extraction -> Maps directly to template fields
  app.post('/api/ai/ocr-extract', async (req, res) => {
    try {
      const { imageBase64, mimeType, fields, uiLanguage } = (req.body || {}) as {
        imageBase64?: string;
        mimeType?: string;
        fields?: Array<{ key: string; label: string; labelUr?: string }>;
        uiLanguage?: 'ur' | 'en';
      };

      if (!imageBase64 || typeof imageBase64 !== 'string') {
        return res.status(400).json({ error: 'Please upload a CNIC, Fard, or document image.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI OCR service is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
      const safeMime = typeof mimeType === 'string' && mimeType.startsWith('image/') ? mimeType : 'image/jpeg';
      const fieldList = Array.isArray(fields) ? fields.slice(0, 40) : [];

      const systemInstruction = [
        'You are an expert Pakistani legal document & CNIC/Fard OCR extractor.',
        'Read the uploaded image (Pakistani CNIC front/back, Land Fard, Registry, or Stamp Paper) carefully.',
        'Extract factual values visible in the image and map them accurately to the requested template field keys.',
        'Format CNIC strictly as XXXXX-XXXXXXX-X if detected, and dates as YYYY-MM-DD if clear.',
        `Write confidenceNote in ${uiLanguage === 'ur' ? 'Urdu' : 'English'}.`,
        'Return only keys from the provided field list inside matchedFields.',
      ].join(' ');

      const promptText = [
        'Target form fields:',
        ...fieldList.map((f) => `- key: "${f.key}" | label: "${f.label}"${f.labelUr ? ` (${f.labelUr})` : ''}`),
        'Extract all matching values clearly visible in the document image.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            { inlineData: { mimeType: safeMime, data: cleanBase64 } },
            { text: promptText },
          ],
        },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              documentType: { type: Type.STRING },
              confidenceNote: { type: Type.STRING },
              matchedFields: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    key: { type: Type.STRING },
                    value: { type: Type.STRING },
                  },
                  required: ['key', 'value'],
                },
              },
            },
            required: ['documentType', 'confidenceNote', 'matchedFields'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim()) as {
        documentType?: string;
        confidenceNote?: string;
        matchedFields?: Array<{ key?: string; value?: string }>;
      };

      const extractedValues: Record<string, string> = {};
      if (Array.isArray(parsed.matchedFields)) {
        for (const item of parsed.matchedFields) {
          if (item?.key && typeof item.value === 'string' && item.value.trim()) {
            extractedValues[item.key] = item.value.trim();
          }
        }
      }

      return res.json({
        documentType: parsed.documentType || 'Scanned Document',
        confidenceNote: parsed.confidenceNote || 'Extraction completed.',
        extractedValues,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'OCR extraction failed.';
      console.error('AI OCR error:', msg);
      return res.status(500).json({ error: msg });
    }
  });

  // AI Legal Draft Generator & Urdu <-> English Translator (with deterministic placeholder preservation)
  app.post('/api/ai/draft-translate', async (req, res) => {
    try {
      const { mode, textOrPoints, targetLanguage, categoryName, documentTitle, knownPlaceholders } = (
        req.body || {}
      ) as {
        mode?: 'translate' | 'generate';
        textOrPoints?: string;
        targetLanguage?: 'ur' | 'en' | 'auto';
        categoryName?: string;
        documentTitle?: string;
        knownPlaceholders?: string[];
      };

      const input = typeof textOrPoints === 'string' ? textOrPoints.trim() : '';
      if (input.length < 3) {
        return res.status(400).json({ error: 'Please provide legal draft text or key points first.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI translation service is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const detectedSourceLang = detectDraftScriptLanguage(input);
      const resolvedTargetLang: 'ur' | 'en' =
        targetLanguage === 'ur' || targetLanguage === 'en'
          ? targetLanguage
          : detectedSourceLang === 'ur'
          ? 'en'
          : 'ur';

      const targetLangName =
        resolvedTargetLang === 'ur'
          ? 'formal Pakistani Legal Urdu (وثیقہ نویسی اردو / Nastaleeq prose)'
          : 'formal Pakistani Legal English';

      const sourceSlice = input.slice(0, 28000);
      const safeKnown = Array.isArray(knownPlaceholders)
        ? knownPlaceholders.filter((k): k is string => typeof k === 'string')
        : [];
      const masked = maskDynamicPlaceholders(sourceSlice, safeKnown);

      const placeholderListGuidance =
        masked.tokens.length > 0
          ? `CRITICAL PLACEHOLDER RULE: The source text contains ${masked.tokens.length} protected dynamic variable marker(s) (${masked.tokens
              .slice(0, 25)
              .map((t) => t.marker)
              .join(', ')}${masked.tokens.length > 25 ? ', ...' : ''}). Keep EVERY marker token (e.g. ⟦PH_0⟧) 100% VERBATIM, UNTRANSLATED, UNMODIFIED, and placed naturally inside the translated sentence structure. Never translate, rename, drop, or wrap markers in backticks.`
          : 'Preserve any {{placeholder}} or [Variable] tokens verbatim if present.';

      const systemInstruction =
        mode === 'generate'
          ? [
              'You are a senior Pakistani deed writer (وثیقہ نویس) and legal draftsman.',
              `Draft a formal, court-ready Pakistani legal document or clause section in ${targetLangName} based on the user instructions/points.`,
              'Use proper legal headings, numbered clauses, and witness/deponent sign-off blocks where appropriate.',
              placeholderListGuidance,
            ].join(' ')
          : [
              'You are an experienced Pakistani legal translator and bilateral deed writer (وثیقہ نویس).',
              `Translate the provided legal draft faithfully from ${
                detectedSourceLang === 'ur' ? 'Urdu' : 'English'
              } into ${targetLangName}.`,
              placeholderListGuidance,
              'Preserve all numbered legal clauses, headings, paragraph spacing, CNIC numbers, monetary figures, and dates accurately.',
              'Output clean, ready-to-print legal document text inside resultText without conversational commentary.',
            ].join(' ');

      const prompt = [
        documentTitle ? `Document Title: ${documentTitle}` : '',
        categoryName ? `Category: ${categoryName}` : '',
        mode === 'generate' ? '--- USER DRAFTING INSTRUCTIONS ---' : '--- SOURCE DRAFT TO TRANSLATE ---',
        masked.maskedText,
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              resultText: { type: Type.STRING },
              notes: { type: Type.STRING },
            },
            required: ['resultText'],
          },
        },
      });

      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'The AI translation service returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(rawJson) as {
        resultText?: string;
        notes?: string;
      };

      const restored = restoreDynamicPlaceholders((parsed.resultText || '').trim(), masked.tokens);

      return res.json({
        resultText: restored.restoredText,
        notes: parsed.notes || undefined,
        sourceLanguage: detectedSourceLang,
        targetLanguage: resolvedTargetLang,
        preservedPlaceholders: restored.preservedCount,
        totalPlaceholders: restored.totalCount,
        missingPlaceholders: restored.missingPlaceholders,
      });
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      const msg = errObj?.message || 'AI draft translation failed.';
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : msg.includes('PERMISSION_DENIED') || msg.includes('403')
          ? 403
          : msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')
          ? 429
          : 500;
      console.error('AI draft-translate error:', msg);
      return res.status(status).json({ error: msg });
    }
  });

  // AI Legal Drafting Chat Sidebar (Multi-turn clause refinement & legal clarification)
  app.post('/api/ai/draft-chat', async (req, res) => {
    try {
      const {
        message,
        history,
        documentTitle,
        categoryName,
        subcategoryName,
        documentLanguage,
        uiLanguage,
        draftText,
        clauseTargetLabel,
        knownPlaceholders,
      } = (req.body || {}) as {
        message?: string;
        history?: Array<{ role?: string; text?: string }>;
        documentTitle?: string;
        categoryName?: string;
        subcategoryName?: string;
        documentLanguage?: 'en' | 'ur';
        uiLanguage?: 'en' | 'ur';
        draftText?: string;
        clauseTargetLabel?: string;
        knownPlaceholders?: string[];
      };

      const userMessage = typeof message === 'string' ? message.trim() : '';
      if (!userMessage) {
        return res.status(400).json({
          error: 'Please enter a message or legal drafting question.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI Legal Chat is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const docLang: 'en' | 'ur' = documentLanguage === 'ur' ? 'ur' : 'en';
      const feedbackLang: 'en' | 'ur' = uiLanguage === 'ur' ? 'ur' : 'en';
      const safeKnown = Array.isArray(knownPlaceholders)
        ? knownPlaceholders.filter((k): k is string => typeof k === 'string')
        : [];

      const draftSlice = typeof draftText === 'string' ? draftText.trim().slice(0, 14000) : '';
      const maskedDraft = draftSlice
        ? maskDynamicPlaceholders(draftSlice, safeKnown)
        : { maskedText: '', tokens: [] };

      const maskedUserMsg = maskDynamicPlaceholders(userMessage.slice(0, 4000), safeKnown);
      const combinedTokens = [...maskedDraft.tokens, ...maskedUserMsg.tokens];

      const systemInstruction = [
        'You are a senior Pakistani legal counsel and bilateral deed writer (وثیقہ نویس) embedded inside a live legal drafting sidebar.',
        'Help the user refine legal language, tighten ambiguous wording, explain clauses/risks, check compliance under Pakistani civil & contract laws (Contract Act 1872, Qanun-e-Shahadat Order 1984, Registration Act 1908, Stamp Act 1899, Specific Relief Act 1877, Provincial Rented Premises Acts), or draft new clauses.',
        'Never invent fake court case citations or fabricated statutory section numbers.',
        `Active document context: Title="${(documentTitle || 'Legal Document').trim()}", Category="${(categoryName || '').trim()}", Subcategory="${(subcategoryName || '').trim()}", Template Language=${docLang === 'ur' ? 'Urdu (وثیقہ نویسی اردو)' : 'English'}, Insertion Target="${(clauseTargetLabel || 'Additional Clauses').trim()}".`,
        `Write "reply" and "quickFollowUps" clearly in ${
          feedbackLang === 'ur' ? 'formal clear Urdu (unless the user writes in English, in which case match the user language)' : 'clear concise English (unless the user writes in Urdu, in which case reply in Urdu)'
        }.`,
        `Whenever the user asks to draft, rewrite, refine, tighten, or translate a clause or legal wording, populate "suggestedClauseTitle" and "suggestedClauseText" in ${
          docLang === 'ur' ? 'formal Pakistani Legal Urdu' : 'formal Pakistani Legal English'
        } (unless the user explicitly requested the other language) so it can be inserted directly into the document in one click.`,
        'If the user is only asking a general legal explanation or question and no insertable clause wording is needed, set "suggestedClauseTitle" and "suggestedClauseText" to empty string "".',
        'Preserve any protected placeholder markers (such as ⟦PH_0⟧) or {{placeholder}} / [Variable] tokens verbatim.',
        maskedDraft.maskedText
          ? `--- CURRENT LIVE DRAFT CONTEXT ---\n${maskedDraft.maskedText}`
          : '',
      ]
        .filter(Boolean)
        .join('\n');

      const sanitizedHistory = Array.isArray(history)
        ? history
            .slice(-16)
            .filter(
              (turn): turn is { role: 'user' | 'model'; text: string } =>
                (turn?.role === 'user' || turn?.role === 'model') &&
                typeof turn?.text === 'string' &&
                turn.text.trim().length > 0
            )
            .map((turn) => ({
              role: turn.role,
              parts: [{ text: turn.text.trim().slice(0, 4000) }],
            }))
        : [];

      const chat = ai.chats.create({
        model: MODEL_NAME,
        history: sanitizedHistory,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              suggestedClauseTitle: { type: Type.STRING },
              suggestedClauseText: { type: Type.STRING },
              clauseLanguage: { type: Type.STRING, enum: ['ur', 'en'] },
              quickFollowUps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['reply', 'suggestedClauseTitle', 'suggestedClauseText', 'clauseLanguage', 'quickFollowUps'],
          },
        },
      });

      const response = await chat.sendMessage({ message: maskedUserMsg.maskedText });
      const rawJson = (response.text || '').trim();
      if (!rawJson) {
        return res.status(502).json({
          error: 'The AI legal assistant returned an empty response. Please try again.',
        });
      }

      const parsed = JSON.parse(rawJson) as {
        reply?: string;
        suggestedClauseTitle?: string;
        suggestedClauseText?: string;
        clauseLanguage?: 'ur' | 'en';
        quickFollowUps?: string[];
      };

      const restoredReply = restoreDynamicPlaceholders(
        (parsed.reply || '').trim(),
        combinedTokens
      ).restoredText;
      const rawClauseText = (parsed.suggestedClauseText || '').trim();
      const restoredClauseText = rawClauseText
        ? restoreDynamicPlaceholders(rawClauseText, combinedTokens).restoredText
        : '';

      return res.json({
        reply: restoredReply || 'Please review the suggested wording below.',
        suggestedClauseTitle: (parsed.suggestedClauseTitle || '').trim() || undefined,
        suggestedClauseText: restoredClauseText || undefined,
        clauseLanguage:
          parsed.clauseLanguage === 'ur' || parsed.clauseLanguage === 'en'
            ? parsed.clauseLanguage
            : restoredClauseText
            ? detectDraftScriptLanguage(restoredClauseText)
            : docLang,
        quickFollowUps: Array.isArray(parsed.quickFollowUps)
          ? parsed.quickFollowUps
              .filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
              .slice(0, 3)
          : [],
      });
    } catch (err: unknown) {
      const errObj = err as { status?: number; message?: string };
      const msg = errObj?.message || 'AI legal drafting chat failed.';
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : msg.includes('PERMISSION_DENIED') || msg.includes('403')
          ? 403
          : msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')
          ? 429
          : 500;
      console.error('AI draft-chat error:', msg);
      return res.status(status).json({ error: msg });
    }
  });

  // AI Resume Tailor
  app.post('/api/ai/resume-tailor', async (req, res) => {
    try {
      const { currentSummary, jobTitle, targetJobDescription, skills, language } = (req.body || {}) as {
        currentSummary?: string;
        jobTitle?: string;
        targetJobDescription?: string;
        skills?: string[];
        language?: 'ur' | 'en';
      };

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error: 'AI resume tailoring is unavailable because GEMINI_API_KEY is not configured.',
        });
      }

      const outputLang = language === 'ur' ? 'Urdu' : 'English';
      const systemInstruction = [
        'You are an ATS resume strategist and executive career coach.',
        `Write tailoredSummary, suggestedSkills, and improvementTips in ${outputLang}.`,
        'Keep tailoredSummary concise (3-4 strong impact sentences) and ATS-keyword rich without fabricating employers or degrees.',
      ].join(' ');

      const prompt = [
        `Role / Job Title: ${jobTitle || 'Professional'}`,
        `Current Summary: ${currentSummary || ''}`,
        `Current Skills: ${Array.isArray(skills) ? skills.join(', ') : ''}`,
        targetJobDescription ? `Target Job Description:\n${targetJobDescription.slice(0, 6000)}` : '',
      ]
        .filter(Boolean)
        .join('\n\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tailoredSummary: { type: Type.STRING },
              suggestedSkills: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              improvementTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['tailoredSummary', 'suggestedSkills', 'improvementTips'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim()) as {
        tailoredSummary?: string;
        suggestedSkills?: string[];
        improvementTips?: string[];
      };

      return res.json({
        tailoredSummary: parsed.tailoredSummary || currentSummary || '',
        suggestedSkills: Array.isArray(parsed.suggestedSkills) ? parsed.suggestedSkills.slice(0, 8) : [],
        improvementTips: Array.isArray(parsed.improvementTips) ? parsed.improvementTips.slice(0, 5) : [],
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'AI resume tailoring failed.';
      console.error('AI resume-tailor error:', msg);
      return res.status(500).json({ error: msg });
    }
  });

  // Live SMTP Server Status Check (Admin-only, never exposes credentials)
  app.get('/api/notifications/email-status', portalAuth.requireAdminAuth, (_req, res) => {
    const host = (process.env.SMTP_HOST || '').trim();
    const user = (process.env.SMTP_USER || '').trim();
    const pass = (process.env.SMTP_PASS || '').trim();
    const port = Number(process.env.SMTP_PORT || 587);
    const from = (process.env.SMTP_FROM || user || 'DEED WRITER <noreply@mujahidayub.com>').trim();
    res.json({
      configured: Boolean(host && user && pass),
      host: host || null,
      port,
      from,
    });
  });

  // Real SMTP Email Alert Endpoint (Nodemailer — Admin-only)
  app.post('/api/notifications/send-email', portalAuth.requireAdminAuth, async (req, res) => {
    try {
      const { to, subject, text, html } = (req.body || {}) as {
        to?: string;
        subject?: string;
        text?: string;
        html?: string;
      };

      if (!to || !subject || !text) {
        return res.status(400).json({ error: 'Missing required fields: to, subject, text.' });
      }

      const host = (process.env.SMTP_HOST || '').trim();
      const user = (process.env.SMTP_USER || '').trim();
      const pass = (process.env.SMTP_PASS || '').trim();
      const port = Number(process.env.SMTP_PORT || 587);
      const from = (process.env.SMTP_FROM || user || 'DEED WRITER <noreply@mujahidayub.com>').trim();

      if (!host || !user || !pass) {
        return res.json({
          sent: false,
          configured: false,
          message:
            'SMTP credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured in environment Secrets. In-app notification and WhatsApp alert remain active.',
        });
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from,
        to,
        subject,
        text,
        html: html || undefined,
      });

      return res.json({
        sent: true,
        configured: true,
        message: `Email dispatched successfully to ${to}.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send email.';
      console.error('SMTP email error:', msg);
      return res.status(500).json({ error: msg });
    }
  });

  // Live SMTP Verification Test Endpoint (Admin-only)
  app.post('/api/notifications/test-email', portalAuth.requireAdminAuth, async (req, res) => {
    try {
      const body = (req.body || {}) as { to?: unknown; portalName?: unknown };
      const host = (process.env.SMTP_HOST || '').trim();
      const user = (process.env.SMTP_USER || '').trim();
      const pass = (process.env.SMTP_PASS || '').trim();
      const port = Number(process.env.SMTP_PORT || 587);
      const from = (process.env.SMTP_FROM || user || 'DEED WRITER <noreply@mujahidayub.com>').trim();

      const targetEmail =
        typeof body.to === 'string' && body.to.trim()
          ? body.to.trim().slice(0, 160)
          : (process.env.ADMIN_CONTACT_EMAIL || user || '').trim();

      if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
        return res.status(400).json({ error: 'Please provide a valid recipient email address.' });
      }

      if (!host || !user || !pass) {
        return res.json({
          sent: false,
          configured: false,
          message:
            'SMTP secrets (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured on the server yet.',
        });
      }

      const portalLabel =
        typeof body.portalName === 'string' && body.portalName.trim()
          ? body.portalName.trim().slice(0, 100)
          : 'DEED WRITER | وثیقہ نویس';

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.verify();
      await transporter.sendMail({
        from,
        to: targetEmail,
        subject: `[${portalLabel}] SMTP Live Verification Test`,
        text: `SMTP connection verified successfully at ${new Date().toISOString()}.\nHost: ${host}:${port}\nRecipient: ${targetEmail}`,
        html: `<div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #d1fae5; border-radius: 12px; max-width: 560px;">
          <h2 style="margin: 0 0 8px; color: #064e3b;">${escapeHtml(portalLabel)} — SMTP Live Verification</h2>
          <p style="margin: 0 0 12px; color: #334155;">Your production SMTP email server is connected and delivering emails.</p>
          <p style="margin: 0; font-size: 12px; color: #64748b;">Server: ${escapeHtml(host)}:${port} · Tested: ${new Date().toISOString()}</p>
        </div>`,
      });

      return res.json({
        sent: true,
        configured: true,
        message: `Verification email sent cleanly to ${targetEmail}.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'SMTP verification test failed.';
      console.error('SMTP test error:', msg);
      return res.status(500).json({ sent: false, configured: true, error: msg });
    }
  });

  // Automated Payment Gateway Integration (JazzCash / Easypaisa HMAC-SHA256 Checkout & Webhook)
  const VERIFIED_PAYMENTS_FILE = resolvePortalDataPath('deedwriter-verified-payments.json');
  interface VerifiedGatewayPaymentRecord {
    referenceId: string;
    provider: 'JazzCash' | 'Easypaisa';
    amountPkr: number;
    transactionId: string;
    status: 'verified';
    verifiedAt: string;
  }

  const readVerifiedPayments = (): VerifiedGatewayPaymentRecord[] => {
    try {
      if (fs.existsSync(VERIFIED_PAYMENTS_FILE)) {
        const raw = fs.readFileSync(VERIFIED_PAYMENTS_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore disk failure
    }
    return [];
  };

  let cachedVerifiedPayments: VerifiedGatewayPaymentRecord[] = readVerifiedPayments();

  const writeVerifiedPayments = (records: VerifiedGatewayPaymentRecord[]) => {
    try {
      fs.writeFileSync(VERIFIED_PAYMENTS_FILE, JSON.stringify(records.slice(0, 500)), 'utf8');
    } catch {
      // ignore disk failure
    }
  };

  const timingSafeHexCompare = (expectedHex: string, actualHex: string): boolean => {
    const cleanExpected = expectedHex.trim().toLowerCase();
    const cleanActual = actualHex.trim().toLowerCase();
    if (!cleanExpected || cleanExpected.length !== cleanActual.length) return false;
    try {
      return crypto.timingSafeEqual(Buffer.from(cleanExpected, 'utf8'), Buffer.from(cleanActual, 'utf8'));
    } catch {
      return false;
    }
  };

  const computeJazzCashSecureHash = (fields: Record<string, string>, integritySalt: string): string => {
    const sortedKeys = Object.keys(fields)
      .filter((k) => k !== 'pp_SecureHash' && k.startsWith('pp_') && String(fields[k] ?? '').trim() !== '')
      .sort();
    const message = [integritySalt, ...sortedKeys.map((k) => String(fields[k]).trim())].join('&');
    return crypto.createHmac('sha256', integritySalt).update(message).digest('hex').toUpperCase();
  };

  app.get('/api/payments/gateway-status', (_req, res) => {
    const jazzcashConfigured = Boolean(
      (process.env.JAZZCASH_MERCHANT_ID || '').trim() &&
        (process.env.JAZZCASH_PASSWORD || '').trim() &&
        (process.env.JAZZCASH_INTEGRITY_SALT || '').trim()
    );
    const easypaisaConfigured = Boolean(
      (process.env.EASYPAISA_STORE_ID || '').trim() &&
        (process.env.EASYPAISA_HASH_KEY || '').trim()
    );
    const webhookSecretConfigured = Boolean((process.env.PAYMENT_WEBHOOK_SECRET || '').trim());

    return res.json({
      jazzcashConfigured,
      easypaisaConfigured,
      webhookSecretConfigured,
      manualVerificationSupported: true,
      appUrl: (process.env.APP_URL || '').trim() || null,
    });
  });

  app.post('/api/payments/create-checkout', portalAuth.requirePortalAuth, (req, res) => {
    const body = (req.body || {}) as {
      provider?: unknown;
      amountPkr?: unknown;
      referenceId?: unknown;
      description?: unknown;
      customerEmail?: unknown;
      customerMobile?: unknown;
    };

    const provider: 'JazzCash' | 'Easypaisa' =
      body.provider === 'Easypaisa' ? 'Easypaisa' : 'JazzCash';
    const amountPkr =
      typeof body.amountPkr === 'number' &&
      Number.isFinite(body.amountPkr) &&
      body.amountPkr > 0 &&
      body.amountPkr <= 10_000_000
        ? Math.round(body.amountPkr)
        : 0;

    if (amountPkr <= 0) {
      return res
        .status(400)
        .json({ error: 'Amount in PKR must be a valid positive number (up to 10,000,000).' });
    }

    const rawRef =
      typeof body.referenceId === 'string'
        ? body.referenceId.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64)
        : '';
    const referenceId = rawRef || `DW-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const baseAppUrl =
      (process.env.APP_URL || '').trim().replace(/\/+$/, '') ||
      `${req.protocol}://${req.get('host') || 'localhost:3000'}`;

    if (provider === 'JazzCash') {
      const merchantId = (process.env.JAZZCASH_MERCHANT_ID || '').trim();
      const password = (process.env.JAZZCASH_PASSWORD || '').trim();
      const integritySalt = (process.env.JAZZCASH_INTEGRITY_SALT || '').trim();
      const checkoutUrl =
        (process.env.JAZZCASH_CHECKOUT_URL || '').trim() ||
        'https://payments.jazzcash.com.pk/CustomerPortal/transactionmanagement/merchantform/';

      if (!merchantId || !password || !integritySalt) {
        return res.json({
          configured: false,
          mode: 'manual_verification',
          provider,
          referenceId,
          amountPkr,
          message:
            'JazzCash merchant credentials are not configured on the server yet. Use manual wallet transfer + TID verification.',
        });
      }

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const formatJcTime = (d: Date) =>
        `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
      const expiry = new Date(now.getTime() + 60 * 60 * 1000);

      const formFields: Record<string, string> = {
        pp_Version: '1.1',
        pp_TxnType: 'MWALLET',
        pp_Language: 'EN',
        pp_MerchantID: merchantId,
        pp_Password: password,
        pp_TxnRefNo: referenceId,
        pp_Amount: String(amountPkr * 100),
        pp_TxnCurrency: 'PKR',
        pp_TxnDateTime: formatJcTime(now),
        pp_TxnExpiryDateTime: formatJcTime(expiry),
        pp_BillReference: referenceId,
        pp_Description:
          typeof body.description === 'string' && body.description.trim()
            ? body.description.trim().slice(0, 100)
            : 'DEED WRITER Document Payment',
        pp_ReturnURL: `${baseAppUrl}/api/payments/webhook/jazzcash`,
      };
      formFields.pp_SecureHash = computeJazzCashSecureHash(formFields, integritySalt);

      return res.json({
        configured: true,
        mode: 'gateway_checkout',
        provider,
        referenceId,
        amountPkr,
        checkoutUrl,
        formFields,
      });
    }

    const storeId = (process.env.EASYPAISA_STORE_ID || '').trim();
    const hashKey = (process.env.EASYPAISA_HASH_KEY || '').trim();
    const epCheckoutUrl =
      (process.env.EASYPAISA_CHECKOUT_URL || '').trim() ||
      'https://easypay.easypaisa.com.pk/easypay/Index.jsf';

    if (!storeId || !hashKey) {
      return res.json({
        configured: false,
        mode: 'manual_verification',
        provider: 'Easypaisa',
        referenceId,
        amountPkr,
        message:
          'Easypaisa store credentials are not configured on the server yet. Use manual wallet transfer + TID verification.',
      });
    }

    const timestamp = new Date().toISOString();
    const epFields: Record<string, string> = {
      storeId,
      amount: amountPkr.toFixed(2),
      orderRefNum: referenceId,
      postBackURL: `${baseAppUrl}/api/payments/webhook/easypaisa`,
      emailAddr: typeof body.customerEmail === 'string' ? body.customerEmail.trim().slice(0, 120) : '',
      mobileNum: typeof body.customerMobile === 'string' ? body.customerMobile.trim().slice(0, 32) : '',
      timeStamp: timestamp,
    };
    const canonicalString = `amount=${epFields.amount}&orderRefNum=${epFields.orderRefNum}&storeId=${epFields.storeId}&timeStamp=${epFields.timeStamp}`;
    epFields.merchantHashedReq = crypto
      .createHmac('sha256', hashKey)
      .update(canonicalString)
      .digest('hex');

    return res.json({
      configured: true,
      mode: 'gateway_checkout',
      provider: 'Easypaisa',
      referenceId,
      amountPkr,
      checkoutUrl: epCheckoutUrl,
      formFields: epFields,
    });
  });

  app.post('/api/payments/webhook/:provider', (req, res) => {
    const rawProvider = String(req.params.provider || '').toLowerCase();
    const provider: 'JazzCash' | 'Easypaisa' | null =
      rawProvider === 'jazzcash' ? 'JazzCash' : rawProvider === 'easypaisa' ? 'Easypaisa' : null;
    if (!provider) {
      return res.status(400).json({ verified: false, error: 'Unsupported payment provider.' });
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const headerSig = String(req.header('x-webhook-signature') || '').trim();
    const webhookSecret = (process.env.PAYMENT_WEBHOOK_SECRET || '').trim();
    const jcSalt = (process.env.JAZZCASH_INTEGRITY_SALT || '').trim();
    const epHashKey = (process.env.EASYPAISA_HASH_KEY || '').trim();

    if (!webhookSecret && (provider === 'JazzCash' ? !jcSalt : !epHashKey)) {
      return res.status(503).json({
        verified: false,
        error: 'Payment verification secret is not configured on the server.',
      });
    }

    let signatureVerified = false;
    if (webhookSecret && headerSig) {
      const rawBuf = (req as express.Request & { rawBody?: Buffer }).rawBody;
      const expectedHeaderSig = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBuf && rawBuf.length > 0 ? rawBuf : JSON.stringify(body))
        .digest('hex');
      signatureVerified = timingSafeHexCompare(expectedHeaderSig, headerSig);
    }

    if (!signatureVerified && provider === 'JazzCash' && jcSalt && typeof body.pp_SecureHash === 'string') {
      const strFields: Record<string, string> = {};
      for (const [k, v] of Object.entries(body)) {
        if (k.startsWith('pp_') && typeof v === 'string') {
          strFields[k] = v;
        }
      }
      const expectedJc = computeJazzCashSecureHash(strFields, jcSalt);
      signatureVerified = timingSafeHexCompare(expectedJc, body.pp_SecureHash);
    }

    if (!signatureVerified && provider === 'Easypaisa' && epHashKey && typeof body.merchantHashedReq === 'string') {
      const canonical = `amount=${String(body.amount || '')}&orderRefNum=${String(body.orderRefNum || '')}&storeId=${String(body.storeId || '')}&timeStamp=${String(body.timeStamp || '')}`;
      const expectedEp = crypto.createHmac('sha256', epHashKey).update(canonical).digest('hex');
      signatureVerified = timingSafeHexCompare(expectedEp, body.merchantHashedReq);
    }

    if (!signatureVerified) {
      return res.status(401).json({
        verified: false,
        error: 'Invalid or missing payment webhook HMAC signature.',
      });
    }

    const referenceId = String(
      body.pp_TxnRefNo || body.orderRefNum || body.referenceId || ''
    )
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64);

    if (!referenceId) {
      return res.status(400).json({ verified: false, error: 'Missing transaction reference ID.' });
    }

    const rawCode = String(
      body.pp_ResponseCode || body.responseCode || body.status || ''
    )
      .trim()
      .toUpperCase();
    const isPaid = rawCode === '000' || rawCode === '0000' || rawCode === 'PAID' || rawCode === 'SUCCESS';
    if (!isPaid) {
      return res.status(400).json({ verified: false, error: `Payment status not successful (${rawCode || 'UNKNOWN'}).` });
    }

    const rawAmt = Number(body.pp_Amount ? Number(body.pp_Amount) / 100 : body.amount || body.amountPkr || 0);
    const txId = String(body.pp_RetreivalReferenceNo || body.transactionId || referenceId).slice(0, 80);

    const record: VerifiedGatewayPaymentRecord = {
      referenceId,
      provider,
      amountPkr: Number.isFinite(rawAmt) && rawAmt > 0 ? Math.round(rawAmt) : 0,
      transactionId: txId,
      status: 'verified',
      verifiedAt: new Date().toISOString(),
    };

    cachedVerifiedPayments = [
      record,
      ...cachedVerifiedPayments.filter((p) => p.referenceId !== referenceId),
    ].slice(0, 500);
    writeVerifiedPayments(cachedVerifiedPayments);

    return res.json({ verified: true, record });
  });

  app.get('/api/payments/verify/:referenceId', portalAuth.requirePortalAuth, (req, res) => {
    const cleanRef = String(req.params.referenceId || '')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64);
    if (!cleanRef) {
      return res.status(400).json({ verified: false, error: 'Invalid reference ID.' });
    }
    const found = cachedVerifiedPayments.find((p) => p.referenceId === cleanRef) || null;
    return res.json({ verified: Boolean(found), record: found });
  });

  // Public Portal Quick Contact & Visitor Inquiry Endpoints
  const QUICK_CONTACT_FILE = resolvePortalDataPath('deedwriter-quick-contact.json');
  interface ServerQuickContactRecord {
    id: string;
    name: string;
    subject: string;
    message: string;
    email?: string;
    phone?: string;
    recipient_email: string;
    email_sent: boolean;
    smtp_configured: boolean;
    source: 'quick_modal' | 'contact_section';
    created_at: string;
    status: 'new' | 'read';
  }

  const readQuickContactRecords = (): ServerQuickContactRecord[] => {
    try {
      if (fs.existsSync(QUICK_CONTACT_FILE)) {
        const raw = fs.readFileSync(QUICK_CONTACT_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore read failure
    }
    return [];
  };

  const writeQuickContactRecords = (records: ServerQuickContactRecord[]) => {
    try {
      fs.writeFileSync(QUICK_CONTACT_FILE, JSON.stringify(records.slice(0, 200)), 'utf8');
    } catch {
      // ignore disk write issues in ephemeral containers
    }
  };

  let cachedQuickContactRecords: ServerQuickContactRecord[] = readQuickContactRecords();

  const escapeHtml = (input: string): string =>
    input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  app.get('/api/contact/messages', portalAuth.requireAdminAuth, (_req, res) => {
    return res.json({ messages: cachedQuickContactRecords.slice(0, 200) });
  });

  app.patch('/api/contact/messages/:id/read', portalAuth.requireAdminAuth, (req, res) => {
    const targetId = String(req.params.id || '').trim().slice(0, 80);
    if (!targetId) {
      return res.status(400).json({ error: 'Valid message ID is required.' });
    }
    const idx = cachedQuickContactRecords.findIndex((item) => item.id === targetId);
    if (idx < 0) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    cachedQuickContactRecords[idx] = { ...cachedQuickContactRecords[idx], status: 'read' };
    writeQuickContactRecords(cachedQuickContactRecords);
    return res.json({ ok: true });
  });

  const contactRateAttempts = new Map<string, { count: number; resetAt: number }>();

  app.post('/api/contact/quick-message', async (req, res) => {
    try {
      const clientIp =
        String(req.headers['x-forwarded-for'] || req.ip || 'unknown')
          .split(',')[0]
          .trim() || 'unknown';
      const nowMs = Date.now();
      const rateBucket = contactRateAttempts.get(clientIp);
      if (rateBucket && rateBucket.resetAt > nowMs && rateBucket.count >= 15) {
        return res.status(429).json({
          error: 'Too many inquiries sent recently. Please wait a few minutes before sending another message.',
        });
      }
      contactRateAttempts.set(clientIp, {
        count: rateBucket && rateBucket.resetAt > nowMs ? rateBucket.count + 1 : 1,
        resetAt: rateBucket && rateBucket.resetAt > nowMs ? rateBucket.resetAt : nowMs + 15 * 60 * 1000,
      });

      const body = (req.body || {}) as {
        name?: unknown;
        subject?: unknown;
        message?: unknown;
        email?: unknown;
        phone?: unknown;
        adminEmail?: unknown;
        source?: unknown;
      };

      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
      const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
      const senderEmail = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
      const senderPhone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : '';
      const rawAdminEmail =
        typeof body.adminEmail === 'string' ? body.adminEmail.trim().slice(0, 160) : '';
      const source: 'quick_modal' | 'contact_section' =
        body.source === 'contact_section' ? 'contact_section' : 'quick_modal';

      if (name.length < 2) {
        return res.status(400).json({ error: 'Please enter your full name (minimum 2 characters).' });
      }
      if (subject.length < 2) {
        return res.status(400).json({ error: 'Please enter a message subject.' });
      }
      if (message.length < 5) {
        return res.status(400).json({ error: 'Please enter your message (minimum 5 characters).' });
      }
      if (senderEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
        return res.status(400).json({ error: 'Please provide a valid reply email address.' });
      }

      const recipientEmail =
        rawAdminEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawAdminEmail)
          ? rawAdminEmail
          : (process.env.ADMIN_CONTACT_EMAIL || 'mujahidayub24@gmail.com').trim();

      const emailSubject = `[DEED WRITER · Visitor Inquiry] ${subject}`;
      const plainLines = [
        `New Visitor Message via DEED WRITER | وثیقہ نویس`,
        `--------------------------------------------------`,
        `Name: ${name}`,
        senderEmail ? `Reply Email: ${senderEmail}` : 'Reply Email: Not provided',
        senderPhone ? `Phone / WhatsApp: ${senderPhone}` : 'Phone / WhatsApp: Not provided',
        `Subject: ${subject}`,
        `Submitted At: ${new Date().toISOString()}`,
        ``,
        `Message:`,
        message,
      ];
      const plainText = plainLines.join('\n');
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
          <div style="background: #064e3b; color: #ffffff; padding: 16px 20px;">
            <div style="font-size: 12px; opacity: 0.85; letter-spacing: 0.05em;">DEED WRITER · وثیقہ نویس</div>
            <h2 style="margin: 4px 0 0; font-size: 18px;">Quick Contact Visitor Message</h2>
          </div>
          <div style="padding: 20px; background: #ffffff; color: #0f172a; font-size: 14px; line-height: 1.6;">
            <p style="margin: 0 0 8px;"><strong>From:</strong> ${escapeHtml(name)}</p>
            ${senderEmail ? `<p style="margin: 0 0 8px;"><strong>Reply Email:</strong> ${escapeHtml(senderEmail)}</p>` : ''}
            ${senderPhone ? `<p style="margin: 0 0 8px;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(senderPhone)}</p>` : ''}
            <p style="margin: 0 0 16px;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px; white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>
        </div>
      `;

      const mailtoUrl = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
        emailSubject
      )}&body=${encodeURIComponent(plainText)}`;

      const host = (process.env.SMTP_HOST || '').trim();
      const user = (process.env.SMTP_USER || '').trim();
      const pass = (process.env.SMTP_PASS || '').trim();
      const port = Number(process.env.SMTP_PORT || 587);
      const from = (process.env.SMTP_FROM || user || 'DEED WRITER <noreply@mujahidayub.com>').trim();

      let emailSent = false;
      const smtpConfigured = Boolean(host && user && pass);
      let feedbackMessage = 'Message logged directly in Admin Portal Inbox.';

      if (smtpConfigured) {
        try {
          const transporter = nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
          });
          await transporter.sendMail({
            from,
            to: recipientEmail,
            replyTo: senderEmail || undefined,
            subject: emailSubject,
            text: plainText,
            html: htmlBody,
          });
          emailSent = true;
          feedbackMessage = `Email sent to ${recipientEmail} and logged in Admin Inbox.`;
        } catch (smtpErr) {
          console.error(
            'Quick contact SMTP dispatch failed (saved to Admin inbox):',
            smtpErr instanceof Error ? smtpErr.message : smtpErr
          );
          feedbackMessage =
            'Saved to Admin Inbox. Direct SMTP delivery failed; mail app option is ready.';
        }
      }

      const record: ServerQuickContactRecord = {
        id: `qc-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        name,
        subject,
        message,
        email: senderEmail || undefined,
        phone: senderPhone || undefined,
        recipient_email: recipientEmail,
        email_sent: emailSent,
        smtp_configured: smtpConfigured,
        source,
        created_at: new Date().toISOString(),
        status: 'new',
      };

      cachedQuickContactRecords = [record, ...cachedQuickContactRecords].slice(0, 200);
      writeQuickContactRecords(cachedQuickContactRecords);

      return res.json({
        ok: true,
        record,
        emailSent,
        smtpConfigured,
        recipientEmail,
        mailtoUrl,
        feedbackMessage,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to submit message.';
      return res.status(500).json({ error: msg });
    }
  });

  // ============================================================================
  // REAL VENDOR OTP VERIFICATION (SMS Gateway Webhook / SMTP Email — Zero Demo Bypass)
  // ============================================================================
  const otpSigningSecret =
    (process.env.OTP_HMAC_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');

  interface PendingOtpSession {
    targetKey: string;
    channel: 'sms' | 'email';
    codeHash: string;
    expiresAt: number;
    createdAt: number;
    attempts: number;
  }
  const otpSessions = new Map<string, PendingOtpSession>();

  const hashOtpCode = (targetKey: string, code: string): string =>
    crypto.createHmac('sha256', otpSigningSecret).update(`${targetKey}:${code}`).digest('hex');

  const isSafeExternalHttpsUrl = (rawUrl: string): boolean => {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol !== 'https:') return false;
      const host = parsed.hostname.toLowerCase();
      if (
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host === '::1' ||
        host === '169.254.169.254' ||
        host.startsWith('10.') ||
        host.startsWith('192.168.') ||
        /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  };

  app.get('/api/vendor-otp/status', (_req, res) => {
    const smsUrl = (process.env.SMS_GATEWAY_WEBHOOK_URL || '').trim();
    const smtpConfigured = Boolean(
      (process.env.SMTP_HOST || '').trim() &&
        (process.env.SMTP_USER || '').trim() &&
        (process.env.SMTP_PASS || '').trim()
    );
    return res.json({
      ok: true,
      smsConfigured: Boolean(smsUrl && isSafeExternalHttpsUrl(smsUrl)),
      emailConfigured: smtpConfigured,
    });
  });

  app.post('/api/vendor-otp/send', async (req, res) => {
    try {
      const body = (req.body || {}) as {
        channel?: unknown;
        mobile?: unknown;
        email?: unknown;
      };
      const channel: 'sms' | 'email' = body.channel === 'email' ? 'email' : 'sms';
      const rawMobile = typeof body.mobile === 'string' ? body.mobile.trim().slice(0, 24) : '';
      const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 160) : '';

      const target = channel === 'sms' ? rawMobile.replace(/[^0-9+]/g, '') : rawEmail;
      if (channel === 'sms' && target.length < 10) {
        return res.status(400).json({ ok: false, sent: false, error: 'Valid mobile number is required for SMS OTP.' });
      }
      if (channel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
        return res.status(400).json({ ok: false, sent: false, error: 'Valid email address is required for Email OTP.' });
      }

      const targetKey = `${channel}:${target}`;
      const existing = otpSessions.get(targetKey);
      const now = Date.now();
      if (existing && now - existing.createdAt < 45_000) {
        const waitSec = Math.ceil((45_000 - (now - existing.createdAt)) / 1000);
        return res.status(429).json({
          ok: false,
          sent: false,
          error: `Please wait ${waitSec}s before requesting another OTP.`,
          retryAfterSec: waitSec,
        });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const expiresAt = now + 5 * 60_000;

      if (channel === 'sms') {
        const smsUrl = (process.env.SMS_GATEWAY_WEBHOOK_URL || '').trim();
        const smsApiKey = (process.env.SMS_GATEWAY_API_KEY || '').trim();
        if (!smsUrl || !isSafeExternalHttpsUrl(smsUrl)) {
          return res.status(503).json({
            ok: false,
            sent: false,
            configured: false,
            channel: 'sms',
            error:
              'Live SMS OTP gateway (SMS_GATEWAY_WEBHOOK_URL) is not configured on this server. Configure an HTTPS SMS provider in Settings -> Secrets or verify via Email OTP if SMTP is active.',
          });
        }

        const smsResp = await fetch(smsUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(smsApiKey ? { Authorization: `Bearer ${smsApiKey}` } : {}),
          },
          body: JSON.stringify({
            to: target,
            channel: 'sms',
            message: `DEED WRITER Verification OTP: ${code}. Valid for 5 minutes. Do not share this code.`,
          }),
        });

        if (!smsResp.ok) {
          return res.status(502).json({
            ok: false,
            sent: false,
            configured: true,
            channel: 'sms',
            error: `SMS gateway rejected delivery (HTTP ${smsResp.status}).`,
          });
        }

        otpSessions.set(targetKey, {
          targetKey,
          channel: 'sms',
          codeHash: hashOtpCode(targetKey, code),
          expiresAt,
          createdAt: now,
          attempts: 0,
        });

        return res.json({
          ok: true,
          sent: true,
          configured: true,
          channel: 'sms',
          expiresInSeconds: 300,
        });
      }

      // Real SMTP Email OTP
      const host = (process.env.SMTP_HOST || '').trim();
      const user = (process.env.SMTP_USER || '').trim();
      const pass = (process.env.SMTP_PASS || '').trim();
      const port = Number(process.env.SMTP_PORT || 587);
      const from = (process.env.SMTP_FROM || user || 'DEED WRITER <noreply@mujahidayub.com>').trim();

      if (!host || !user || !pass) {
        return res.status(503).json({
          ok: false,
          sent: false,
          configured: false,
          channel: 'email',
          error:
            'Live SMTP email credentials (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured on this server. Configure SMTP secrets to dispatch real Email OTP codes.',
        });
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from,
        to: target,
        subject: 'DEED WRITER — Vendor Registration Verification OTP',
        text: `Your DEED WRITER Vendor Registration OTP is: ${code}\n\nThis verification code expires in 5 minutes. Never share this code with anyone.`,
      });

      otpSessions.set(targetKey, {
        targetKey,
        channel: 'email',
        codeHash: hashOtpCode(targetKey, code),
        expiresAt,
        createdAt: now,
        attempts: 0,
      });

      return res.json({
        ok: true,
        sent: true,
        configured: true,
        channel: 'email',
        expiresInSeconds: 300,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'OTP dispatch failed.';
      return res.status(500).json({ ok: false, sent: false, error: msg });
    }
  });

  app.post('/api/vendor-otp/verify', (req, res) => {
    const body = (req.body || {}) as {
      channel?: unknown;
      mobile?: unknown;
      email?: unknown;
      code?: unknown;
    };
    const channel: 'sms' | 'email' = body.channel === 'email' ? 'email' : 'sms';
    const target =
      channel === 'sms'
        ? String(body.mobile || '').trim().replace(/[^0-9+]/g, '')
        : String(body.email || '').trim().toLowerCase();
    const code = String(body.code || '').trim().replace(/\D/g, '');

    if (!target || code.length !== 6) {
      return res.status(400).json({ ok: false, verified: false, error: 'Please enter the 6-digit OTP code.' });
    }

    const targetKey = `${channel}:${target}`;
    const session = otpSessions.get(targetKey);
    if (!session) {
      return res.status(400).json({ ok: false, verified: false, error: 'No active OTP found. Please request a new code.' });
    }
    if (Date.now() > session.expiresAt) {
      otpSessions.delete(targetKey);
      return res.status(400).json({ ok: false, verified: false, error: 'OTP has expired. Please request a new code.' });
    }
    if (session.attempts >= 5) {
      otpSessions.delete(targetKey);
      return res.status(429).json({ ok: false, verified: false, error: 'Maximum OTP verification attempts exceeded.' });
    }

    session.attempts += 1;
    const candidateHash = hashOtpCode(targetKey, code);
    const a = Buffer.from(session.codeHash, 'hex');
    const b = Buffer.from(candidateHash, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(401).json({
        ok: false,
        verified: false,
        error: 'Incorrect OTP code.',
        remainingAttempts: Math.max(0, 5 - session.attempts),
      });
    }

    otpSessions.delete(targetKey);
    return res.json({
      ok: true,
      verified: true,
      channel,
      target,
      verifiedAt: new Date().toISOString(),
    });
  });

  // ============================================================================
  // VENDOR COMPLAINTS & FRAUD REPORTING (Public Submit + Admin Investigation)
  // ============================================================================
  const VENDOR_COMPLAINTS_FILE = resolvePortalDataPath('deedwriter-vendor-complaints.json');
  interface ServerVendorComplaint {
    id: string;
    reference_no: string;
    vendor_id?: string;
    vendor_code?: string;
    vendor_name: string;
    category: string;
    complainant_name: string;
    complainant_mobile: string;
    complainant_email?: string;
    document_serial_no?: string;
    description: string;
    evidence_name?: string;
    evidence_data?: string;
    status: string;
    admin_investigation_notes?: string;
    action_taken?: string;
    reviewed_by?: string;
    created_at: string;
    updated_at: string;
  }

  const readVendorComplaints = (): ServerVendorComplaint[] => {
    try {
      if (fs.existsSync(VENDOR_COMPLAINTS_FILE)) {
        const parsed = JSON.parse(fs.readFileSync(VENDOR_COMPLAINTS_FILE, 'utf8'));
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch {
      // ignore corrupted file
    }
    return [];
  };

  const writeVendorComplaints = (items: ServerVendorComplaint[]) => {
    try {
      fs.writeFileSync(VENDOR_COMPLAINTS_FILE, JSON.stringify(items.slice(0, 500), null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to persist vendor complaints:', err);
    }
  };

  let cachedVendorComplaints: ServerVendorComplaint[] = readVendorComplaints();

  app.post('/api/vendor-complaints', (req, res) => {
    try {
      const body = (req.body || {}) as Record<string, unknown>;
      const vendorName = String(body.vendor_name || '').trim().slice(0, 160);
      const complainantName = String(body.complainant_name || '').trim().slice(0, 120);
      const complainantMobile = String(body.complainant_mobile || '').trim().slice(0, 40);
      const description = String(body.description || '').trim().slice(0, 4000);
      const allowedCategories = [
        'fake_identity',
        'fake_documents',
        'incorrect_legal_agreement',
        'fraud_financial_loss',
        'illegal_services',
        'other',
      ];
      const category = allowedCategories.includes(String(body.category || ''))
        ? String(body.category)
        : 'other';

      if (vendorName.length < 2 || complainantName.length < 2 || complainantMobile.length < 7 || description.length < 10) {
        return res.status(400).json({ ok: false, error: 'Please complete all required complaint fields.' });
      }

      const evidenceData =
        typeof body.evidence_data === 'string' &&
        (body.evidence_data.startsWith('data:image/') || body.evidence_data.startsWith('data:application/pdf')) &&
        body.evidence_data.length <= 450_000
          ? body.evidence_data
          : undefined;

      const nowIso = new Date().toISOString();
      const randPart = String(crypto.randomInt(1000, 10000));
      const record: ServerVendorComplaint = {
        id: typeof body.id === 'string' && body.id.trim() ? body.id.trim().slice(0, 80) : `cmp-${Date.now()}-${randPart}`,
        reference_no:
          typeof body.reference_no === 'string' && body.reference_no.trim()
            ? body.reference_no.trim().slice(0, 40)
            : `CMP-${nowIso.slice(0, 10).replace(/-/g, '')}-${randPart}`,
        vendor_id: typeof body.vendor_id === 'string' ? body.vendor_id.trim().slice(0, 100) || undefined : undefined,
        vendor_code: typeof body.vendor_code === 'string' ? body.vendor_code.trim().slice(0, 40) || undefined : undefined,
        vendor_name: vendorName,
        category,
        complainant_name: complainantName,
        complainant_mobile: complainantMobile,
        complainant_email: typeof body.complainant_email === 'string' ? body.complainant_email.trim().slice(0, 160) || undefined : undefined,
        document_serial_no: typeof body.document_serial_no === 'string' ? body.document_serial_no.trim().slice(0, 80) || undefined : undefined,
        description,
        evidence_name: typeof body.evidence_name === 'string' ? body.evidence_name.trim().slice(0, 160) || undefined : undefined,
        evidence_data: evidenceData,
        status: 'new',
        created_at: nowIso,
        updated_at: nowIso,
      };

      cachedVendorComplaints = [record, ...cachedVendorComplaints.filter((c) => c.id !== record.id)].slice(0, 500);
      writeVendorComplaints(cachedVendorComplaints);
      return res.json({ ok: true, complaint: record });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to save complaint.';
      return res.status(500).json({ ok: false, error: msg });
    }
  });

  app.get('/api/admin/vendor-complaints', portalAuth.requireAdminAuth, (_req, res) => {
    return res.json({ ok: true, complaints: cachedVendorComplaints });
  });

  app.patch('/api/admin/vendor-complaints/:id', portalAuth.requireAdminAuth, (req, res) => {
    const id = String(req.params.id || '').trim();
    const idx = cachedVendorComplaints.findIndex((c) => c.id === id);
    if (idx < 0) {
      return res.status(404).json({ ok: false, error: 'Complaint not found.' });
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const allowedStatuses = ['new', 'investigating', 'action_taken', 'resolved', 'dismissed'];
    const nextStatus =
      typeof body.status === 'string' && allowedStatuses.includes(body.status)
        ? body.status
        : cachedVendorComplaints[idx].status;

    cachedVendorComplaints[idx] = {
      ...cachedVendorComplaints[idx],
      status: nextStatus,
      admin_investigation_notes:
        typeof body.admin_investigation_notes === 'string'
          ? body.admin_investigation_notes.trim().slice(0, 2000)
          : cachedVendorComplaints[idx].admin_investigation_notes,
      action_taken:
        typeof body.action_taken === 'string'
          ? body.action_taken.trim().slice(0, 500)
          : cachedVendorComplaints[idx].action_taken,
      reviewed_by:
        typeof body.reviewed_by === 'string'
          ? body.reviewed_by.trim().slice(0, 120)
          : cachedVendorComplaints[idx].reviewed_by,
      updated_at: new Date().toISOString(),
    };
    writeVendorComplaints(cachedVendorComplaints);
    return res.json({ ok: true, complaint: cachedVendorComplaints[idx] });
  });

  // Admin Full Server Data Backup & Safe Restore (excludes auth hashes & signing secrets)
  app.get('/api/admin/server-backup', portalAuth.requireAdminAuth, (_req, res) => {
    return res.json({
      ok: true,
      exportedAt: new Date().toISOString(),
      storageMode: resolvePortalDataDir().mode,
      data: {
        packagesCatalog: cachedPackageCatalog,
        packageBookings: cachedPackageBookings,
        verifiedPayments: cachedVerifiedPayments,
        quickContactRecords: cachedQuickContactRecords,
        portalStats: cachedPortalStats,
      },
    });
  });

  app.post('/api/admin/server-backup/restore', portalAuth.requireAdminAuth, (req, res) => {
    const body = (req.body || {}) as { mode?: unknown; data?: unknown };
    const mode: 'merge' | 'replace' = body.mode === 'replace' ? 'replace' : 'merge';
    const rawData =
      body.data && typeof body.data === 'object' && !Array.isArray(body.data)
        ? (body.data as Record<string, unknown>)
        : null;

    if (!rawData) {
      return res.status(400).json({ ok: false, error: 'Invalid server backup payload.' });
    }

    const mergeByKey = <T>(
      existing: T[],
      incoming: T[],
      getKey: (item: T) => string,
      cap: number
    ): T[] => {
      if (mode === 'replace') return incoming.slice(0, cap);
      const map = new Map<string, T>();
      for (const item of existing) {
        const k = getKey(item);
        if (k) map.set(k, item);
      }
      for (const item of incoming) {
        const k = getKey(item);
        if (k && !map.has(k)) map.set(k, item);
      }
      return Array.from(map.values()).slice(0, cap);
    };

    const counts = {
      packagesCatalog: 0,
      packageBookings: 0,
      verifiedPayments: 0,
      quickContactRecords: 0,
    };

    if (Array.isArray(rawData.packagesCatalog)) {
      const cleanPackages = rawData.packagesCatalog
        .map(sanitizeServerPackage)
        .filter((x): x is ServerPackageCatalogItem => Boolean(x));
      if (cleanPackages.length > 0 || mode === 'replace') {
        cachedPackageCatalog =
          cleanPackages.length > 0
            ? mergeByKey(cachedPackageCatalog, cleanPackages, (p) => p.id, 100)
            : cachedPackageCatalog;
        writePackageCatalog(cachedPackageCatalog);
        counts.packagesCatalog = cleanPackages.length;
      }
    }

    if (Array.isArray(rawData.packageBookings)) {
      const cleanBookings = rawData.packageBookings.filter(
        (b): b is ServerPackageBookingRecord =>
          Boolean(
            b &&
              typeof b === 'object' &&
              typeof (b as ServerPackageBookingRecord).id === 'string' &&
              typeof (b as ServerPackageBookingRecord).packageId === 'string' &&
              typeof (b as ServerPackageBookingRecord).userId === 'string'
          )
      );
      cachedPackageBookings = mergeByKey(cachedPackageBookings, cleanBookings, (b) => b.id, 1000);
      writePackageBookings(cachedPackageBookings);
      counts.packageBookings = cleanBookings.length;
    }

    if (Array.isArray(rawData.verifiedPayments)) {
      const cleanPayments = rawData.verifiedPayments.filter(
        (p): p is VerifiedGatewayPaymentRecord =>
          Boolean(
            p &&
              typeof p === 'object' &&
              typeof (p as VerifiedGatewayPaymentRecord).referenceId === 'string' &&
              typeof (p as VerifiedGatewayPaymentRecord).transactionId === 'string'
          )
      );
      cachedVerifiedPayments = mergeByKey(
        cachedVerifiedPayments,
        cleanPayments,
        (p) => p.referenceId,
        500
      );
      writeVerifiedPayments(cachedVerifiedPayments);
      counts.verifiedPayments = cleanPayments.length;
    }

    if (Array.isArray(rawData.quickContactRecords)) {
      const cleanContacts = rawData.quickContactRecords.filter(
        (c): c is ServerQuickContactRecord =>
          Boolean(
            c &&
              typeof c === 'object' &&
              typeof (c as ServerQuickContactRecord).id === 'string' &&
              typeof (c as ServerQuickContactRecord).message === 'string'
          )
      );
      cachedQuickContactRecords = mergeByKey(
        cachedQuickContactRecords,
        cleanContacts,
        (c) => c.id,
        200
      );
      writeQuickContactRecords(cachedQuickContactRecords);
      counts.quickContactRecords = cleanContacts.length;
    }

    if (rawData.portalStats && typeof rawData.portalStats === 'object') {
      const ps = rawData.portalStats as Partial<PersistedPortalStats>;
      if (mode === 'replace') {
        cachedPortalStats = {
          ...cachedPortalStats,
          totalVisits:
            typeof ps.totalVisits === 'number' && ps.totalVisits >= 0
              ? Math.floor(ps.totalVisits)
              : cachedPortalStats.totalVisits,
          uniqueVisitorsFloor:
            typeof ps.uniqueVisitorsFloor === 'number' && ps.uniqueVisitorsFloor >= 0
              ? Math.floor(ps.uniqueVisitorsFloor)
              : cachedPortalStats.uniqueVisitorsFloor,
          completedDrafts:
            typeof ps.completedDrafts === 'number' && ps.completedDrafts >= 0
              ? Math.floor(ps.completedDrafts)
              : cachedPortalStats.completedDrafts,
          completedResumes:
            typeof ps.completedResumes === 'number' && ps.completedResumes >= 0
              ? Math.floor(ps.completedResumes)
              : cachedPortalStats.completedResumes,
          updatedAt: new Date().toISOString(),
        };
      } else {
        cachedPortalStats = {
          ...cachedPortalStats,
          totalVisits: Math.max(
            cachedPortalStats.totalVisits,
            typeof ps.totalVisits === 'number' ? Math.floor(ps.totalVisits) : 0
          ),
          uniqueVisitorsFloor: Math.max(
            cachedPortalStats.uniqueVisitorsFloor || 0,
            typeof ps.uniqueVisitorsFloor === 'number' ? Math.floor(ps.uniqueVisitorsFloor) : 0
          ),
          completedDrafts: Math.max(
            cachedPortalStats.completedDrafts || 0,
            typeof ps.completedDrafts === 'number' ? Math.floor(ps.completedDrafts) : 0
          ),
          completedResumes: Math.max(
            cachedPortalStats.completedResumes || 0,
            typeof ps.completedResumes === 'number' ? Math.floor(ps.completedResumes) : 0
          ),
          updatedAt: new Date().toISOString(),
        };
      }
      writePortalStats(cachedPortalStats);
    }

    return res.json({ ok: true, mode, restoredCounts: counts });
  });

  app.use((req, res, next) => {
    if (
      req.path === '/' ||
      req.path === '/index.html' ||
      req.path === '/sw.js' ||
      req.path === '/dev-sw.js' ||
      req.path === '/registerSW.js' ||
      (req.path.startsWith('/revenue-hub/') && req.path.endsWith('.html'))
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
    next();
  });

  let listenServer: ReturnType<typeof app.listen>;

  if (process.env.NODE_ENV !== 'production') {
    const selfDestructSw = `
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    clients.forEach((c) => c.navigate(c.url));
  })());
});
`;
    app.get(['/dev-sw.js', '/sw.js'], (_req, res) => {
      res.type('application/javascript').send(selfDestructSw);
    });

    let vitePromise: Promise<import('vite').ViteDevServer> | null = null;
    const getVite = () => {
      if (!vitePromise) {
        vitePromise = import('vite').then(({ createServer: createViteServer }) =>
          createViteServer({
            root: __dirname,
            configFile: path.join(__dirname, 'vite.config.ts'),
            server: { middlewareMode: true, hmr: false, ws: false, watch: null },
            appType: 'spa',
          })
        );
        vitePromise.catch((err) => {
          console.error('Failed to initialize Vite dev middleware:', err);
          vitePromise = null;
        });
      }
      return vitePromise;
    };

    app.get('/@vite/client', async (req, res, next) => {
      try {
        const vite = await getVite();
        const result = await vite.transformRequest(req.originalUrl);
        if (result?.code) {
          const patched = result.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled in AI Studio preview */'
            )
            .replace(
              'else throw new SendBeforeConnectError("send was called before connect");',
              'else return;'
            )
            .replace(
              'ws.send(JSON.stringify(data));',
              'if (ws && ws.readyState === ws.OPEN) ws.send(JSON.stringify(data));'
            );
          res.type('application/javascript').send(patched);
          return;
        }
      } catch {
        // fall back to default vite middleware
      }
      next();
    });

    app.use(async (req, res, next) => {
      try {
        const vite = await getVite();
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });

    listenServer = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server listening on http://localhost:${PORT}`);
      // Warm up Vite middleware right after port 3000 is bound so health checks pass immediately
      setImmediate(() => {
        void getVite();
      });
    });

    const shutdown = () => {
      const forceTimer = setTimeout(() => process.exit(0), 2000);
      forceTimer.unref();
      listenServer.close(() => {
        if (vitePromise) {
          vitePromise
            .then((v) => v.close())
            .catch(() => {})
            .finally(() => process.exit(0));
        } else {
          process.exit(0);
        }
      });
    };
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);

    return listenServer;
  } else {
    const distDir = path.join(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  listenServer = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
  return listenServer;
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection in server:', reason);
});

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
