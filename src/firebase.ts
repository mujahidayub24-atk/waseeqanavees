import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  memoryLocalCache,
  doc,
  getDocFromServer,
  enableNetwork,
  disableNetwork,
  setLogLevel,
  type FirestoreSettings,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

if (typeof window !== 'undefined') {
  // Suppress internal Firestore transport retry noise; structured handleFirestoreError
  // and configuration checks still report all real errors explicitly.
  setLogLevel('silent');
}

function initFirestoreClient() {
  const baseSettings: FirestoreSettings = {
    ignoreUndefinedProperties: true,
    ...(typeof window !== 'undefined'
      ? {
          experimentalForceLongPolling: true,
        }
      : {}),
  };

  try {
    return initializeFirestore(
      app,
      {
        ...baseSettings,
        localCache: memoryLocalCache(),
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = initFirestoreClient();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function isFirestoreOfflineError(error: unknown): boolean {
  if (!error) return false;
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  if (code === 'unavailable' || code === 'deadline-exceeded') {
    return true;
  }
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('client is offline') ||
    msg.includes('failed to get document because the client is offline') ||
    msg.includes('could not reach cloud firestore backend') ||
    msg.includes('backend didn\'t respond') ||
    msg.includes('network error') ||
    msg.includes('failed to fetch')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  if (isFirestoreOfflineError(error)) {
    console.warn('Firestore Offline Notice: ', JSON.stringify(errInfo));
  } else {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  }
  throw new Error(JSON.stringify(errInfo));
}

function hasValidFirebaseConfig(): boolean {
  return Boolean(
    firebaseConfig?.apiKey &&
      firebaseConfig?.projectId &&
      firebaseConfig.projectId !== 'remixed-project-id' &&
      firebaseConfig?.firestoreDatabaseId
  );
}

type RestProbeStatus = 'reachable' | 'invalid_config' | 'network_unreachable';
export type FirestoreConnectionState = 'unknown' | 'online' | 'rest_only' | 'offline';

let lastConnectionState: FirestoreConnectionState = 'unknown';
let inFlightConnectionCheck: Promise<boolean> | null = null;

export function getLastFirestoreConnectionStatus(): FirestoreConnectionState {
  return lastConnectionState;
}

export function markFirestoreOnline(): void {
  lastConnectionState = 'online';
}

async function checkFirestoreRestFallback(): Promise<RestProbeStatus> {
  if (!hasValidFirebaseConfig()) return 'invalid_config';
  if (typeof fetch !== 'function') return 'network_unreachable';
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseConfig.projectId
    )}/databases/${encodeURIComponent(
      firebaseConfig.firestoreDatabaseId
    )}/documents/portal_config/settings?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
    const res = await fetch(url, {
      method: 'GET',
      signal: controller?.signal,
    });
    if (res.status === 200) return 'reachable';
    const body = await res.json().catch(() => null);
    const msg = String(body?.error?.message || '');
    const lowerMsg = msg.toLowerCase();
    if (res.status === 404) {
      if (lowerMsg.includes('database') && (lowerMsg.includes('not found') || lowerMsg.includes('does not exist'))) {
        return 'invalid_config';
      }
      return 'reachable';
    }
    if (res.status === 403 && lowerMsg.includes('missing or insufficient permissions')) {
      return 'reachable';
    }
    if (
      lowerMsg.includes('api_key_invalid') ||
      lowerMsg.includes('api key not valid') ||
      (lowerMsg.includes('project') && lowerMsg.includes('not found'))
    ) {
      return 'invalid_config';
    }
    return 'network_unreachable';
  } catch {
    return 'network_unreachable';
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function testFirestoreConnection(forceRetry = false): Promise<boolean> {
  if (inFlightConnectionCheck) {
    return inFlightConnectionCheck;
  }
  if (!forceRetry && lastConnectionState === 'online') {
    return true;
  }
  inFlightConnectionCheck = (async () => {
    if (!hasValidFirebaseConfig()) {
      console.error('Please check your Firebase configuration.');
      lastConnectionState = 'offline';
      await disableNetwork(db).catch(() => {});
      return false;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      lastConnectionState = 'offline';
      await disableNetwork(db).catch(() => {});
      return false;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    try {
      await enableNetwork(db).catch(() => {});
      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          const err = new Error('Firestore connection probe timed out; client is offline.');
          (err as Error & { code?: string }).code = 'unavailable';
          reject(err);
        }, 7500);
      });
      await Promise.race([
        getDocFromServer(doc(db, 'test', 'connection')),
        timeoutPromise,
      ]);
      lastConnectionState = 'online';
      return true;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code || '').toLowerCase()
          : '';
      // A permission-denied response proves the live Firestore server responded cleanly
      if (code === 'permission-denied') {
        lastConnectionState = 'online';
        return true;
      }
      if (isFirestoreOfflineError(error)) {
        const restStatus = await checkFirestoreRestFallback();
        if (restStatus === 'reachable') {
          lastConnectionState = 'rest_only';
          await disableNetwork(db).catch(() => {});
          console.warn('Firestore stream unavailable; operating cleanly via REST & local-first fallback.');
        } else if (restStatus === 'invalid_config') {
          console.error('Please check your Firebase configuration.');
          lastConnectionState = 'offline';
          await disableNetwork(db).catch(() => {});
        } else {
          lastConnectionState = 'offline';
          await disableNetwork(db).catch(() => {});
          console.warn('Cloud Firestore backend is temporarily unreachable; operating in local-first offline mode.');
        }
      } else {
        lastConnectionState = 'offline';
        await disableNetwork(db).catch(() => {});
      }
      return false;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      inFlightConnectionCheck = null;
    }
  })();
  return inFlightConnectionCheck;
}

export async function signInWithGooglePopup(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<FirebaseUser> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmailPassword(params: {
  email: string;
  password: string;
  displayName: string;
}): Promise<FirebaseUser> {
  const result = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
  if (params.displayName.trim()) {
    await updateProfile(result.user, { displayName: params.displayName.trim() }).catch(() => {});
  }
  await sendEmailVerification(result.user).catch(() => {});
  return result.user;
}

export async function resendFirebaseVerification(user?: FirebaseUser | null): Promise<boolean> {
  const target = user || auth.currentUser;
  if (!target) return false;
  await sendEmailVerification(target);
  return true;
}

export async function sendFirebasePasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

if (typeof window !== 'undefined') {
  testFirestoreConnection();
}
