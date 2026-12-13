import { User } from '../types';

export interface BiometricCredentialRecord {
  credentialId: string;
  userId: string;
  email: string;
  fullName: string;
  role: User['role'];
  vendorCode?: string;
  deviceLabel: string;
  createdAt: string;
  lastUsedAt?: string;
}

const BIOMETRIC_STORAGE_KEY = 'mae_biometric_credentials';

function toBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(base64Url: string): Uint8Array {
  const padding = '='.repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    arr[i] = raw.charCodeAt(i);
  }
  return arr;
}

function getDefaultDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'This Device';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad/i.test(ua)) return 'Apple FaceID / TouchID';
  if (/Mac/i.test(ua)) return 'Mac TouchID Passkey';
  if (/Android/i.test(ua)) return 'Android Biometric Passkey';
  if (/Windows/i.test(ua)) return 'Windows Hello Passkey';
  return 'Hardware Security Key';
}

function mapWebAuthnError(err: unknown, isUrdu: boolean): string {
  const error = err as { name?: string; message?: string };
  const name = error?.name || '';
  const msg = error?.message || '';

  if (
    msg.includes('publickey-credentials') ||
    msg.includes('Permissions Policy') ||
    msg.includes('not enabled in this document')
  ) {
    return isUrdu
      ? 'اس ایمبیڈڈ ونڈو میں براؤزر بائیو میٹرک پرمیشن محدود ہے۔ مکمل TouchID / FaceID تصدیق کے لیے پورٹل کو الگ ٹیب (Direct URL) میں کھولیں۔'
      : 'Browser WebAuthn is restricted inside an embedded iframe by Permissions Policy. Open the portal in a dedicated browser tab to use TouchID / FaceID.';
  }

  if (name === 'NotAllowedError') {
    return isUrdu
      ? 'بائیو میٹرک تصدیق منسوخ کر دی گئی یا مقررہ وقت ختم ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔'
      : 'Biometric verification was cancelled or timed out. Please try again.';
  }

  if (name === 'SecurityError') {
    return isUrdu
      ? 'بائیو میٹرک تصدیق کے لیے محفوظ HTTPS کنکشن یا درست ڈومین درکار ہے۔'
      : 'WebAuthn requires a secure HTTPS context or localhost domain.';
  }

  if (name === 'InvalidStateError') {
    return isUrdu
      ? 'اس ڈیوائس پر یہ بائیو میٹرک پاس کی پہلے سے رجسٹرڈ ہے۔'
      : 'A biometric passkey for this account is already enrolled on this device.';
  }

  if (name === 'NotSupportedError') {
    return isUrdu
      ? 'یہ ڈیوائس یا براؤزر WebAuthn بائیو میٹرک سیکیورٹی کو سپورٹ نہیں کرتا۔'
      : 'This browser or device does not support WebAuthn hardware biometrics.';
  }

  return (
    msg ||
    (isUrdu
      ? 'بائیو میٹرک تصدیق مکمل نہ ہو سکی۔'
      : 'Biometric authentication could not be completed.')
  );
}

export const BiometricAuthService = {
  isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.PublicKeyCredential !== 'undefined' &&
      typeof navigator !== 'undefined' &&
      typeof navigator.credentials !== 'undefined'
    );
  },

  async isPlatformAuthenticatorAvailable(): Promise<boolean> {
    if (!this.isSupported()) return false;
    try {
      if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
        return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      }
      return true;
    } catch {
      return false;
    }
  },

  getEnrolledCredentials(userId?: string): BiometricCredentialRecord[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(BIOMETRIC_STORAGE_KEY);
      const list: BiometricCredentialRecord[] = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return userId ? list.filter((c) => c.userId === userId) : list;
    } catch {
      return [];
    }
  },

  removeCredential(credentialId: string): BiometricCredentialRecord[] {
    const existing = this.getEnrolledCredentials();
    const filtered = existing.filter((c) => c.credentialId !== credentialId);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(BIOMETRIC_STORAGE_KEY, JSON.stringify(filtered));
    }
    return filtered;
  },

  async enrollPasskey(
    user: User,
    options?: { deviceLabel?: string; isUrdu?: boolean }
  ): Promise<{ success: boolean; credential?: BiometricCredentialRecord; error?: string }> {
    const isUrdu = Boolean(options?.isUrdu);
    if (!this.isSupported()) {
      return {
        success: false,
        error: isUrdu
          ? 'آپ کا براؤزر WebAuthn بائیو میٹرک سیکیورٹی کو سپورٹ نہیں کرتا۔'
          : 'Your browser does not support WebAuthn biometric authentication.',
      };
    }

    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const userHandle = new TextEncoder().encode(user.id);
      const existingForUser = this.getEnrolledCredentials(user.id);

      const rpHost = window.location.hostname;
      const useExplicitRpId = rpHost && !/^\d{1,3}(\.\d{1,3}){3}$/.test(rpHost);

      const publicKeyOptions: PublicKeyCredentialCreationOptions = {
        challenge,
        rp: {
          name: 'DEED WRITER | Mujahid Ayub Enterprises',
          ...(useExplicitRpId ? { id: rpHost } : {}),
        },
        user: {
          id: userHandle,
          name: user.email,
          displayName: `${user.full_name} (${user.vendor_code || user.role.toUpperCase()})`,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 }, // ES256 (TouchID / FaceID / Android Keystore / TPM)
          { type: 'public-key', alg: -257 }, // RS256 fallback
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'preferred',
          residentKey: 'preferred',
        },
        excludeCredentials: existingForUser.map((c) => ({
          type: 'public-key' as const,
          id: fromBase64Url(c.credentialId) as BufferSource,
        })),
        timeout: 60000,
        attestation: 'none',
      };

      const credential = (await navigator.credentials.create({
        publicKey: publicKeyOptions,
      })) as PublicKeyCredential | null;

      if (!credential) {
        return {
          success: false,
          error: isUrdu
            ? 'بائیو میٹرک کریڈینشل تیار نہیں ہو سکا۔'
            : 'No biometric credential was returned by the device authenticator.',
        };
      }

      const credentialId = toBase64Url(credential.rawId);
      const record: BiometricCredentialRecord = {
        credentialId,
        userId: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        vendorCode: user.vendor_code,
        deviceLabel: (options?.deviceLabel || '').trim() || getDefaultDeviceLabel(),
        createdAt: new Date().toISOString(),
        lastUsedAt: new Date().toISOString(),
      };

      const all = this.getEnrolledCredentials().filter((c) => c.credentialId !== credentialId);
      all.unshift(record);
      localStorage.setItem(BIOMETRIC_STORAGE_KEY, JSON.stringify(all));

      return { success: true, credential: record };
    } catch (err) {
      return {
        success: false,
        error: mapWebAuthnError(err, isUrdu),
      };
    }
  },

  async verifyBiometricSignIn(options?: {
    credentialId?: string;
    isUrdu?: boolean;
  }): Promise<{ success: boolean; credential?: BiometricCredentialRecord; error?: string }> {
    const isUrdu = Boolean(options?.isUrdu);
    if (!this.isSupported()) {
      return {
        success: false,
        error: isUrdu
          ? 'آپ کا براؤزر WebAuthn بائیو میٹرک تصدیق کو سپورٹ نہیں کرتا۔'
          : 'WebAuthn biometric authentication is not supported in this browser.',
      };
    }

    const registered = this.getEnrolledCredentials();
    if (registered.length === 0) {
      return {
        success: false,
        error: isUrdu
          ? 'اس ڈیوائس پر ابھی کوئی بائیو میٹرک پاس کی (TouchID / FaceID) رجسٹر نہیں ہے۔ پہلے اکاؤنٹ لنک کریں۔'
          : 'No biometric passkey is enrolled on this device yet. Enroll your account first.',
      };
    }

    const targetList = options?.credentialId
      ? registered.filter((c) => c.credentialId === options.credentialId)
      : registered;

    if (targetList.length === 0) {
      return {
        success: false,
        error: isUrdu
          ? 'منتخب کردہ بائیو میٹرک پاس کی اس ڈیوائس پر موجود نہیں ہے۔'
          : 'Selected biometric passkey was not found on this device.',
      };
    }

    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const rpHost = window.location.hostname;
      const useExplicitRpId = rpHost && !/^\d{1,3}(\.\d{1,3}){3}$/.test(rpHost);

      const assertion = (await navigator.credentials.get({
        publicKey: {
          challenge,
          ...(useExplicitRpId ? { rpId: rpHost } : {}),
          allowCredentials: targetList.map((c) => ({
            type: 'public-key' as const,
            id: fromBase64Url(c.credentialId) as BufferSource,
            transports: ['internal', 'hybrid'] as AuthenticatorTransport[],
          })),
          userVerification: 'preferred',
          timeout: 60000,
        },
      })) as PublicKeyCredential | null;

      if (!assertion) {
        return {
          success: false,
          error: isUrdu ? 'بائیو میٹرک تصدیق ناکام ہو گئی۔' : 'Biometric assertion was not returned.',
        };
      }

      const matchedId = toBase64Url(assertion.rawId);
      const matched = registered.find((c) => c.credentialId === matchedId) || targetList[0];

      const updatedAll = registered.map((c) =>
        c.credentialId === matched.credentialId
          ? { ...c, lastUsedAt: new Date().toISOString() }
          : c
      );
      localStorage.setItem(BIOMETRIC_STORAGE_KEY, JSON.stringify(updatedAll));

      return { success: true, credential: matched };
    } catch (err) {
      return {
        success: false,
        error: mapWebAuthnError(err, isUrdu),
      };
    }
  },
};
