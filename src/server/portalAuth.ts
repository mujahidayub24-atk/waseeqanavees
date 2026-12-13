import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { NextFunction, Request, Response } from 'express';

export type OwnerSlot = 'admin' | 'vendor' | 'user';

export const OWNER_SLOT_EMAILS: Record<OwnerSlot, string> = {
  admin: 'mujahidayub24@gmail.com',
  vendor: 'vendor@mujahidayub.pk',
  user: 'user@mujahidayub.pk',
};

export interface VerifiedPortalSession {
  authType: 'firebase' | 'owner';
  email: string;
  uid?: string;
  slot?: OwnerSlot;
  role: 'admin' | 'vendor' | 'user';
  isAdmin: boolean;
}

declare global {
  namespace Express {
    interface Request {
      portalAuth?: VerifiedPortalSession;
    }
  }
}

const OWNER_SESSION_COOKIE = 'mae_owner_session';

function parseCookies(req: Request): Record<string, string> {
  const raw = String(req.headers.cookie || '');
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(val);
    } catch {
      out[key] = val;
    }
  }
  return out;
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

export function createPortalAuthService(params: {
  resolvePortalDataPath: (fileName: string) => string;
  rootDir: string;
}) {
  const OWNER_SECRET_FILE = params.resolvePortalDataPath('deedwriter-owner-secret.key');

  const getOrCreateOwnerTokenSecret = (): string => {
    try {
      if (fs.existsSync(OWNER_SECRET_FILE)) {
        const existing = fs.readFileSync(OWNER_SECRET_FILE, 'utf8').trim();
        if (existing.length >= 32) return existing;
      }
      const fresh = crypto.randomBytes(32).toString('hex');
      fs.writeFileSync(OWNER_SECRET_FILE, fresh, 'utf8');
      return fresh;
    } catch {
      return crypto.randomBytes(32).toString('hex');
    }
  };

  const ownerTokenSecret = getOrCreateOwnerTokenSecret();

  const getFirebaseWebApiKey = (): string => {
    try {
      const cfgPath = path.join(params.rootDir, 'firebase-applet-config.json');
      if (fs.existsSync(cfgPath)) {
        const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { apiKey?: string };
        return typeof cfg.apiKey === 'string' ? cfg.apiKey.trim() : '';
      }
    } catch {
      // ignore
    }
    return '';
  };

  const signOwnerToken = (slot: OwnerSlot, email: string): string => {
    const payload = Buffer.from(
      JSON.stringify({ slot, email: email.toLowerCase(), exp: Date.now() + 12 * 60 * 60 * 1000 }),
      'utf8'
    ).toString('base64url');
    const sig = crypto.createHmac('sha256', ownerTokenSecret).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  };

  const verifyOwnerToken = (token: string): { slot: OwnerSlot; email: string } | null => {
    try {
      const parts = token.split('.');
      if (parts.length !== 2) return null;
      const [payloadB64, sigB64] = parts;
      const expectedSig = crypto
        .createHmac('sha256', ownerTokenSecret)
        .update(payloadB64)
        .digest('base64url');
      const a = Buffer.from(sigB64, 'utf8');
      const b = Buffer.from(expectedSig, 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
      const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
        slot?: string;
        email?: string;
        exp?: number;
      };
      if (
        (parsed.slot !== 'admin' && parsed.slot !== 'vendor' && parsed.slot !== 'user') ||
        typeof parsed.email !== 'string' ||
        !parsed.email.includes('@') ||
        typeof parsed.exp !== 'number' ||
        parsed.exp <= Date.now()
      ) {
        return null;
      }
      if (parsed.slot === 'admin' && parsed.email.toLowerCase() !== OWNER_SLOT_EMAILS.admin) {
        return null;
      }
      return { slot: parsed.slot, email: parsed.email.toLowerCase() };
    } catch {
      return null;
    }
  };

  const verifyOwnerAdminToken = (token: string): boolean => {
    const verified = verifyOwnerToken(token);
    return Boolean(verified && verified.slot === 'admin');
  };

  const buildOwnerSessionCookie = (req: Request, token: string): string => {
    const encoded = encodeURIComponent(token);
    const attrs = [`${OWNER_SESSION_COOKIE}=${encoded}`, 'Path=/', 'HttpOnly', 'Max-Age=43200'];
    if (isHttpsRequest(req)) {
      attrs.push('SameSite=None', 'Secure', 'Partitioned');
    } else {
      attrs.push('SameSite=Lax');
    }
    return attrs.join('; ');
  };

  const clearOwnerSessionCookie = (req: Request): string => {
    const attrs = [`${OWNER_SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
    if (isHttpsRequest(req)) {
      attrs.push('SameSite=None', 'Secure', 'Partitioned');
    } else {
      attrs.push('SameSite=Lax');
    }
    return attrs.join('; ');
  };

  const firebaseLookupCache = new Map<
    string,
    { session: VerifiedPortalSession | null; expiresAt: number }
  >();

  const verifyFirebaseIdToken = async (idToken: string): Promise<VerifiedPortalSession | null> => {
    const apiKey = getFirebaseWebApiKey();
    if (!apiKey || !idToken || idToken.length < 32) return null;

    const tokenHash = crypto.createHash('sha256').update(idToken).digest('hex');
    const now = Date.now();
    const cached = firebaseLookupCache.get(tokenHash);
    if (cached && cached.expiresAt > now) {
      return cached.session;
    }

    try {
      const resp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );
      if (!resp.ok) {
        firebaseLookupCache.set(tokenHash, { session: null, expiresAt: now + 10_000 });
        return null;
      }
      const data = (await resp.json()) as {
        users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
      };
      const user = Array.isArray(data?.users) ? data.users[0] : undefined;
      const email = (user?.email || '').trim().toLowerCase();
      if (!user || !email) {
        firebaseLookupCache.set(tokenHash, { session: null, expiresAt: now + 10_000 });
        return null;
      }
      const isMasterAdmin = email === OWNER_SLOT_EMAILS.admin;
      if (!user.emailVerified && !isMasterAdmin) {
        firebaseLookupCache.set(tokenHash, { session: null, expiresAt: now + 10_000 });
        return null;
      }

      const session: VerifiedPortalSession = {
        authType: 'firebase',
        email,
        uid: user.localId,
        role: isMasterAdmin ? 'admin' : 'user',
        isAdmin: isMasterAdmin,
      };
      firebaseLookupCache.set(tokenHash, { session, expiresAt: now + 45_000 });
      if (firebaseLookupCache.size > 500) {
        for (const [k, v] of firebaseLookupCache.entries()) {
          if (v.expiresAt <= now) firebaseLookupCache.delete(k);
        }
      }
      return session;
    } catch {
      return null;
    }
  };

  const verifyFirebaseMasterAdminIdToken = async (idToken: string): Promise<boolean> => {
    const session = await verifyFirebaseIdToken(idToken);
    return Boolean(session && session.isAdmin);
  };

  const extractPortalSession = async (req: Request): Promise<VerifiedPortalSession | null> => {
    const ownerHeader = String(req.headers['x-owner-token'] || '').trim();
    if (ownerHeader) {
      const owner = verifyOwnerToken(ownerHeader);
      if (owner) {
        return {
          authType: 'owner',
          email: owner.email,
          slot: owner.slot,
          role: owner.slot,
          isAdmin: owner.slot === 'admin',
        };
      }
    }

    const authHeader = String(req.headers.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (bearer) {
      const ownerFromBearer = verifyOwnerToken(bearer);
      if (ownerFromBearer) {
        return {
          authType: 'owner',
          email: ownerFromBearer.email,
          slot: ownerFromBearer.slot,
          role: ownerFromBearer.slot,
          isAdmin: ownerFromBearer.slot === 'admin',
        };
      }
      const fbSession = await verifyFirebaseIdToken(bearer);
      if (fbSession) {
        return fbSession;
      }
    }

    const cookies = parseCookies(req);
    const cookieToken = (cookies[OWNER_SESSION_COOKIE] || '').trim();
    if (cookieToken) {
      const ownerFromCookie = verifyOwnerToken(cookieToken);
      if (ownerFromCookie) {
        return {
          authType: 'owner',
          email: ownerFromCookie.email,
          slot: ownerFromCookie.slot,
          role: ownerFromCookie.slot,
          isAdmin: ownerFromCookie.slot === 'admin',
        };
      }
    }

    return null;
  };

  const requirePortalAuth = async (req: Request, res: Response, next: NextFunction) => {
    const session = await extractPortalSession(req);
    if (!session) {
      return res.status(401).json({
        error: 'Authentication required. Please sign in to access this portal service.',
        code: 'AUTH_REQUIRED',
      });
    }
    req.portalAuth = session;
    return next();
  };

  const requireAdminAuth = async (req: Request, res: Response, next: NextFunction) => {
    const session = await extractPortalSession(req);
    if (!session) {
      return res.status(401).json({
        error: 'Administrator authentication required.',
        code: 'AUTH_REQUIRED',
      });
    }
    if (!session.isAdmin) {
      return res.status(403).json({
        error: 'Forbidden: Administrator permissions are required for this action.',
        code: 'ADMIN_ONLY',
      });
    }
    req.portalAuth = session;
    return next();
  };

  return {
    signOwnerToken,
    verifyOwnerToken,
    verifyOwnerAdminToken,
    buildOwnerSessionCookie,
    clearOwnerSessionCookie,
    verifyFirebaseIdToken,
    verifyFirebaseMasterAdminIdToken,
    extractPortalSession,
    requirePortalAuth,
    requireAdminAuth,
  };
}

export type PortalAuthService = ReturnType<typeof createPortalAuthService>;
