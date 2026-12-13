import { auth } from '../firebase';
import type { OwnerAccountSlot } from './storage';

const LEGACY_OWNER_SESSION_TOKEN_KEY = 'mae_owner_session_token';
const LEGACY_OWNER_ADMIN_TOKEN_KEY = 'mae_owner_admin_token';
const OWNER_WORKSPACE_KEY = 'mae_owner_workspace_unlocked';

// Keep signed owner session tokens strictly in JS memory (persistent across reloads via HttpOnly cookie).
let inMemoryOwnerSessionToken = '';
let inMemoryOwnerAdminToken = '';

try {
  sessionStorage.removeItem(LEGACY_OWNER_SESSION_TOKEN_KEY);
  sessionStorage.removeItem(LEGACY_OWNER_ADMIN_TOKEN_KEY);
} catch {
  // ignore
}

export function saveOwnerSessionToken(token: string | undefined, slot: OwnerAccountSlot) {
  if (!token) return;
  inMemoryOwnerSessionToken = token.trim();
  if (slot === 'admin') {
    inMemoryOwnerAdminToken = token.trim();
    try {
      sessionStorage.setItem(OWNER_WORKSPACE_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }
}

export function clearOwnerSessionTokens() {
  inMemoryOwnerSessionToken = '';
  inMemoryOwnerAdminToken = '';
  try {
    sessionStorage.removeItem(LEGACY_OWNER_SESSION_TOKEN_KEY);
    sessionStorage.removeItem(LEGACY_OWNER_ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(OWNER_WORKSPACE_KEY);
  } catch {
    // ignore
  }
  if (typeof fetch === 'function') {
    fetch('/api/auth/owner-logout', {
      method: 'POST',
      credentials: 'include',
    }).catch(() => {});
  }
}

export function getStoredOwnerSessionToken(): string {
  return inMemoryOwnerSessionToken || inMemoryOwnerAdminToken || '';
}

export function getStoredOwnerAdminToken(): string {
  return inMemoryOwnerAdminToken || '';
}

export async function getPortalAuthHeaders(
  extraHeaders: Record<string, string> = {}
): Promise<Record<string, string>> {
  const headers: Record<string, string> = { ...extraHeaders };
  const ownerToken = getStoredOwnerSessionToken();
  if (ownerToken) {
    headers['X-Owner-Token'] = ownerToken;
  }

  try {
    const fbUser = auth.currentUser;
    if (fbUser) {
      const idToken = await fbUser.getIdToken();
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
    }
  } catch {
    // ignore token lookup failures
  }

  if (!headers.Authorization && ownerToken) {
    headers.Authorization = `Bearer ${ownerToken}`;
  }
  return headers;
}

export async function authorizedFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const existingHeaders: Record<string, string> = {};
  if (init.headers) {
    const h = new Headers(init.headers);
    h.forEach((value, key) => {
      existingHeaders[key] = value;
    });
  }
  const mergedHeaders = await getPortalAuthHeaders(existingHeaders);
  return fetch(input, {
    credentials: 'include',
    ...init,
    headers: mergedHeaders,
  });
}
