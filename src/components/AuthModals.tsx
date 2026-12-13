import React, { useState } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { User, UserAffidavitRecord } from '../types';
import { StorageService, OwnerAccountSlot } from '../services/storage';
import { saveOwnerSessionToken } from '../services/apiAuth';
import {
  HalafNamaPreviewModal,
  buildBilingualHalafNamaText,
  HalafNamaDeponentDetails,
} from './HalafNamaPreviewModal';
import { UserProfilePrintModal } from './UserProfilePrintModal';
import {
  VendorRegistrationWizard,
  VendorWizardSubmissionPayload,
} from './VendorRegistrationWizard';
import {
  signInWithGooglePopup,
  signInWithEmailPassword,
  registerWithEmailPassword,
  resendFirebaseVerification,
  sendFirebasePasswordReset,
} from '../firebase';
import { FirebaseSync } from '../services/firebaseSync';
import {
  X,
  Lock,
  Mail,
  Building,
  Scale,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ShieldCheck,
  KeyRound,
  Send,
  FileCheck2,
  Printer,
  Upload,
  Eye,
  EyeOff,
  Wand2,
  Copy,
  Check,
} from 'lucide-react';

interface AuthModalsProps {
  loginOpen: boolean;
  registerOpen: boolean;
  termsOpen: boolean;
  privacyOpen: boolean;
  onCloseLogin: () => void;
  onCloseRegister: () => void;
  onCloseTerms: () => void;
  onClosePrivacy: () => void;
  onLoginSuccess: (user: User) => void;
  onSwitchToRegister?: () => void;
  onSwitchToLogin?: () => void;
  lang: 'ur' | 'en';
  loginContextNotice?: string | null;
}

export const AuthModals: React.FC<AuthModalsProps> = ({
  loginOpen,
  registerOpen,
  termsOpen,
  privacyOpen,
  onCloseLogin,
  onCloseRegister,
  onCloseTerms,
  onClosePrivacy,
  onLoginSuccess,
  onSwitchToRegister,
  onSwitchToLogin,
  lang,
  loginContextNotice,
}) => {
  const isUrdu = lang === 'ur';

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginNotice, setLoginNotice] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [unverifiedFbUser, setUnverifiedFbUser] = useState<FirebaseUser | null>(null);
  const [pendingUserNotice, setPendingUserNotice] = useState<User | null>(null);

  // Master Admin Email & First-Run Password Setup State
  const [adminEmail, setAdminEmail] = useState('mujahidayub24@gmail.com');
  const [canClaimAdmin, setCanClaimAdmin] = useState(false);
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [setupShowPassword, setSetupShowPassword] = useState(true);
  const [setupCopied, setSetupCopied] = useState(false);
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupError, setSetupError] = useState('');

  const createBrowserRandomPassword = (): string => {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnpqrstuvwxyz';
    const digits = '23456789';
    const symbols = '@#$%&*!';
    const all = upper + lower + digits + symbols;
    const pick = (pool: string): string => {
      if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return pool[arr[0] % pool.length];
      }
      return pool[Math.floor(Math.random() * pool.length)];
    };
    const chars = [
      pick(upper),
      pick(upper),
      pick(lower),
      pick(lower),
      pick(digits),
      pick(digits),
      pick(symbols),
      ...Array.from({ length: 5 }, () => pick(all)),
    ];
    for (let i = chars.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        j = arr[0] % (i + 1);
      }
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  };

  const handleGenerateSetupPassword = () => {
    const fresh = createBrowserRandomPassword();
    setSetupPassword(fresh);
    setSetupConfirmPassword(fresh);
    setSetupShowPassword(true);
    setSetupCopied(false);
    setSetupError('');
  };

  const handleCopySetupPassword = async () => {
    if (!setupPassword) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(setupPassword);
        setSetupCopied(true);
        setTimeout(() => setSetupCopied(false), 2500);
      }
    } catch {
      // ignore clipboard permission issues inside restricted frames
    }
  };

  // Registration State (Detailed Wasiqa Naveesi + Sworn Halaf Nama)
  const [regAccountType, setRegAccountType] = useState<'normal' | 'vendor'>('normal');
  const [regFullName, setRegFullName] = useState('');
  const [regFatherName, setRegFatherName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regWhatsapp, setRegWhatsapp] = useState('');
  const [regBusiness, setRegBusiness] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regCity, setRegCity] = useState('');
  const [regTehsil, setRegTehsil] = useState('');
  const [regDistrict, setRegDistrict] = useState('');
  const [regProvince, setRegProvince] = useState('Punjab');
  const [regCnic, setRegCnic] = useState('');
  const [regDesignation, setRegDesignation] = useState('Licensed Deed Writer (وثیقہ نویس)');
  const [regLicenseNo, setRegLicenseNo] = useState('');
  const [regCourtOffice, setRegCourtOffice] = useState('');
  const [regExperience, setRegExperience] = useState('');
  const [regSpecializations, setRegSpecializations] = useState<string[]>([
    'Property Bayana & Sale',
    'Rental & Lease Deeds',
    'Affidavits & Undertakings',
  ]);
  const [regUserCategory, setRegUserCategory] = useState('Individual / Citizen');
  const [regOccupation, setRegOccupation] = useState('');
  const [regIntendedUse, setRegIntendedUse] = useState('Personal Legal Documentation & Deeds');
  const [regHalafAccepted, setRegHalafAccepted] = useState(false);
  const [regHalafSignature, setRegHalafSignature] = useState('');
  const [regHalafAttachmentName, setRegHalafAttachmentName] = useState('');
  const [regHalafAttachmentData, setRegHalafAttachmentData] = useState('');
  const [halafPreviewOpen, setHalafPreviewOpen] = useState(false);
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [regBusy, setRegBusy] = useState(false);
  const [regFbUser, setRegFbUser] = useState<FirebaseUser | null>(null);
  const [regResendDone, setRegResendDone] = useState(false);
  const [regSuccessUser, setRegSuccessUser] = useState<User | null>(null);
  const [regProfilePrintOpen, setRegProfilePrintOpen] = useState(false);

  const regSettings = StorageService.getSettings().registration;

  const SPECIALIZATION_OPTIONS = [
    { en: 'Property Bayana & Sale', ur: 'بیعانہ و فروختِ جائیداد' },
    { en: 'Rental & Lease Deeds', ur: 'کرایہ نامہ و لیز' },
    { en: 'Power of Attorney', ur: 'مختار نامہ عام و خاص' },
    { en: 'Affidavits & Undertakings', ur: 'حلف نامہ و اقرار نامہ' },
    { en: 'Vehicle & Commercial Agreements', ur: 'گاڑی و کاروباری معاہدے' },
    { en: 'Family & Inheritance', ur: 'خاندانی و وراثتی دستاویزات' },
  ];

  const toggleSpecialization = (item: string) => {
    setRegSpecializations((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const currentRegDeponent: HalafNamaDeponentDetails = {
    fullName: regFullName,
    fatherOrHusbandName: regFatherName,
    cnic: regCnic,
    email: regEmail,
    mobile: regMobile,
    whatsappNumber: regWhatsapp,
    role: regAccountType,
    businessName: regBusiness,
    professionalDesignation: regDesignation,
    licenseNumber: regLicenseNo,
    courtOrTehsilOffice: regCourtOffice,
    experienceYears: regExperience,
    specializationAreas: regSpecializations,
    userCategory: regUserCategory,
    occupationOrOrganization: regOccupation,
    intendedUse: regIntendedUse,
    province: regProvince,
    district: regDistrict,
    tehsil: regTehsil,
    city: regCity,
    address: regAddress,
    signedName: regHalafSignature || regFullName,
  };

  const handleHalafAttachmentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 250 * 1024) {
      setRegError(
        isUrdu
          ? 'منسلک فائل کا سائز 250KB سے کم ہونا چاہیے۔'
          : 'Attached Halaf Nama / license copy must be 250KB or smaller.'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRegHalafAttachmentName(file.name);
        setRegHalafAttachmentData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  React.useEffect(() => {
    if (!loginOpen) return;
    let active = true;
    fetch('/api/auth/owner-credentials/status', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            canClaimAdmin?: boolean;
            slots?: { admin?: { email?: string; hasPassword?: boolean } };
          } | null
        ) => {
          if (!active || !data) return;
          const resolvedEmail = data.slots?.admin?.email || 'mujahidayub24@gmail.com';
          const claimable =
            typeof data.canClaimAdmin === 'boolean'
              ? data.canClaimAdmin
              : !data.slots?.admin?.hasPassword;
          setAdminEmail(resolvedEmail);
          setCanClaimAdmin(claimable);
          if (claimable) {
            setSetupPassword((prev) => {
              if (prev) return prev;
              const fresh = createBrowserRandomPassword();
              setSetupConfirmPassword(fresh);
              setSetupShowPassword(true);
              return fresh;
            });
          }
        }
      )
      .catch(() => {
        // ignore network failures on modal open
      });
    return () => {
      active = false;
    };
  }, [loginOpen]);

  const formatFirebaseAuthError = (err: unknown, context: 'login' | 'register' | 'reset'): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return isUrdu
        ? 'ای میل/پاس ورڈ سائن اِن فی الحال Firebase Console میں فعال نہیں ہے۔ براہ کرم اوپر "Google سے لاگ اِن" استعمال کریں یا ایڈمن ای میل/پاس ورڈ استعمال کریں۔'
        : 'Email/Password sign-in is not enabled in Firebase Console. Please use "Continue with Google" or configured Admin credentials.';
    }
    if (code === 'auth/email-already-in-use') {
      return isUrdu
        ? 'یہ ای میل پہلے سے رجسٹرڈ ہے۔ براہ کرم لاگ اِن کریں یا پاس ورڈ ری سیٹ استعمال کریں۔'
        : 'This email address is already registered. Please Sign In or use Forgot Password.';
    }
    if (code === 'auth/weak-password') {
      return isUrdu
        ? 'پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔'
        : 'Password must be at least 6 characters long.';
    }
    if (code === 'auth/invalid-email') {
      return isUrdu ? 'براہ کرم درست ای میل ایڈریس درج کریں۔' : 'Please enter a valid email address.';
    }
    if (code === 'auth/too-many-requests') {
      return isUrdu
        ? 'بہت زیادہ کوششوں کی وجہ سے عارضی پابندی لگی ہے۔ کچھ دیر بعد کوشش کریں۔'
        : 'Too many attempts. Please wait a few minutes and try again.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return isUrdu
        ? 'ای میل یا پاس ورڈ درست نہیں ہے۔ اگر آپ نے گوگل سے اکاؤنٹ بنایا تھا تو "Continue with Google" استعمال کریں۔'
        : 'Invalid email or password. If you signed up with Google, use "Continue with Google" above.';
    }
    if (context === 'reset') {
      return isUrdu ? 'پاس ورڈ ری سیٹ لنک بھیجنے میں مسئلہ پیش آیا۔' : 'Could not send password reset email.';
    }
    if (context === 'register') {
      return isUrdu ? 'رجسٹریشن مکمل نہیں ہو سکی۔ براہ کرم معلومات چیک کریں۔' : 'Registration failed. Please verify your details.';
    }
    return isUrdu ? 'لاگ اِن ناکام ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔' : 'Sign-in failed. Please try again.';
  };

  const handleClaimAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError('');
    setLoginError('');
    setLoginNotice('');

    if (setupPassword.length < 6 || setupPassword.length > 128) {
      setSetupError(
        isUrdu
          ? 'پاس ورڈ کم از کم 6 حروف پر مشتمل ہونا چاہیے۔'
          : 'Password must be at least 6 characters long.'
      );
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setSetupError(
        isUrdu
          ? 'دونوں پاس ورڈ آپس میں مماثل نہیں ہیں۔'
          : 'Passwords do not match. Please enter the same password twice.'
      );
      return;
    }

    setSetupBusy(true);
    try {
      const resp = await fetch('/api/auth/claim-admin-password', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: adminEmail,
          password: setupPassword,
        }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        slot?: OwnerAccountSlot;
        email?: string;
        ownerToken?: string;
        error?: string;
      };

      if (!resp.ok || !payload.ok || !payload.email) {
        setSetupError(
          payload.error ||
            (isUrdu
              ? 'ایڈمن پاس ورڈ محفوظ نہیں ہو سکا۔'
              : 'Could not save admin password. Please try again.')
        );
        if (resp.status === 409) {
          setCanClaimAdmin(false);
        }
        return;
      }

      if (payload.ownerToken) {
        saveOwnerSessionToken(payload.ownerToken, 'admin');
      }
      setCanClaimAdmin(false);
      setLoginEmail(payload.email);
      setSetupPassword('');
      setSetupConfirmPassword('');

      const ownerAuthRes = StorageService.authenticateVerifiedOwnerCredential(
        payload.email,
        'admin'
      );
      if (ownerAuthRes.success && ownerAuthRes.user) {
        onLoginSuccess(ownerAuthRes.user);
        onCloseLogin();
      } else {
        setLoginNotice(
          isUrdu
            ? `ایڈمن پاس ورڈ محفوظ ہو گیا ہے۔ اب ${payload.email} اور اپنے نئے پاس ورڈ سے لاگ اِن کریں۔`
            : `Admin password saved for ${payload.email}. You can now sign in below.`
        );
      }
    } catch {
      setSetupError(
        isUrdu
          ? 'سرور سے رابطہ نہیں ہو سکا۔ براہ کرم دوبارہ کوشش کریں۔'
          : 'Could not reach server to save password. Please try again.'
      );
    } finally {
      setSetupBusy(false);
    }
  };

  const tryVerifyOwnerSlotLogin = async (
    emailToVerify: string,
    passwordToVerify: string
  ): Promise<{ handled: boolean; error?: string }> => {
    try {
      const resp = await fetch('/api/auth/verify-owner', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailToVerify, password: passwordToVerify }),
      });
      const payload = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        slot?: OwnerAccountSlot;
        email?: string;
        ownerToken?: string;
        error?: string;
      };

      if (resp.ok && payload.ok && payload.slot && payload.email) {
        if (payload.ownerToken) {
          saveOwnerSessionToken(payload.ownerToken, payload.slot);
        }
        const ownerAuthRes = StorageService.authenticateVerifiedOwnerCredential(
          payload.email,
          payload.slot
        );
        if (ownerAuthRes.success && ownerAuthRes.user) {
          onLoginSuccess(ownerAuthRes.user);
          onCloseLogin();
          return { handled: true };
        }
      }

      if (resp.status === 401) {
        return {
          handled: true,
          error: isUrdu
            ? 'ای میل یا پاس ورڈ درست نہیں ہے۔ براہ کرم اپنا درست پاس ورڈ درج کریں۔'
            : 'Invalid password for this account. Please check and try again.',
        };
      }
      if (resp.status === 429) {
        return {
          handled: true,
          error:
            payload.error ||
            (isUrdu
              ? 'بہت زیادہ کوششوں کی وجہ سے عارضی پابندی لگی ہے۔ کچھ دیر بعد کوشش کریں۔'
              : 'Too many attempts. Please wait a few minutes and try again.'),
        };
      }
      return { handled: false };
    } catch {
      return { handled: false };
    }
  };

  // Handle Real Email/Password Login (Owner Credential + Firebase Auth)
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoginNotice('');
    setUnverifiedFbUser(null);
    setPendingUserNotice(null);

    const normalizedEmail = loginEmail.trim().toLowerCase();
    const lockoutCheck = StorageService.authenticate(loginEmail);
    if (lockoutCheck.error === 'ACCOUNT_LOCKED') {
      const unlockStr = lockoutCheck.lockedUntil
        ? new Date(lockoutCheck.lockedUntil).toLocaleTimeString()
        : '';
      setLoginError(
        isUrdu
          ? `متعدد ناکام کوششوں کی وجہ سے اکاؤنٹ عارضی طور پر لاک ہے۔ ${unlockStr ? `دوبارہ کوشش: ${unlockStr}` : ''}`
          : `Account temporarily locked due to repeated failed attempts.${unlockStr ? ` Try again after ${unlockStr}.` : ''}`
      );
      return;
    }

    setLoginBusy(true);
    try {
      // Check configured server owner slot first when matching Master Admin email
      if (normalizedEmail === adminEmail.toLowerCase()) {
        const directOwnerAttempt = await tryVerifyOwnerSlotLogin(
          normalizedEmail,
          loginPassword
        );
        if (directOwnerAttempt.handled) {
          if (directOwnerAttempt.error) {
            setLoginError(directOwnerAttempt.error);
          }
          return;
        }
      }

      const fbUser = await signInWithEmailPassword(loginEmail.trim(), loginPassword);
      if (!fbUser.emailVerified && fbUser.email?.toLowerCase() !== adminEmail.toLowerCase()) {
        setUnverifiedFbUser(fbUser);
        setLoginError(
          isUrdu
            ? 'آپ کا ای میل ابھی تصدیق شدہ (Verified) نہیں ہے۔ براہ کرم ان باکس میں موجود لنک پر کلک کریں یا نیا لنک منگوائیں۔'
            : 'Your email address is not verified yet. Please click the verification link in your inbox or resend it below.'
        );
        return;
      }

      const authRes = StorageService.authenticateWithFirebaseUser({
        uid: fbUser.uid,
        email: fbUser.email,
        displayName: fbUser.displayName,
        emailVerified: fbUser.emailVerified,
      });
      await FirebaseSync.ensureUserProfile(fbUser, authRes.user || null).catch(() => {});

      if (authRes.success && authRes.user) {
        onLoginSuccess(authRes.user);
        onCloseLogin();
        return;
      }

      if (authRes.error === 'PENDING_APPROVAL') {
        setPendingUserNotice(authRes.user || null);
        setLoginError(
          isUrdu
            ? 'آپ کا وینڈر اکاؤنٹ ابھی زیرِ جائزہ (Pending) ہے۔ ایڈمن کی منظوری اور پیکج تفویض کے بعد آپ لاگ اِن ہو سکیں گے۔'
            : 'Your vendor account is pending Admin approval. Please contact administration for package allocation.'
        );
        return;
      }

      if (authRes.error === 'ACCOUNT_SUSPENDED') {
        setLoginError(
          isUrdu
            ? 'یہ اکاؤنٹ معطل (Suspended) ہے۔ برائے مہربانی ایڈمنسٹریشن سے رابطہ کریں۔'
            : 'This account has been suspended by administration. Please contact support.'
        );
        return;
      }

      if (authRes.error === 'ACCOUNT_DEACTIVATED') {
        setLoginError(
          isUrdu
            ? 'یہ اکاؤنٹ غیر فعال (Deactivated) کر دیا گیا ہے۔ آپ کا سابقہ ڈیٹا محفوظ ہے، بحالی کے لیے ایڈمن سے رابطہ کریں۔'
            : 'This account has been deactivated by administration. All existing records are preserved; contact Admin to restore access.'
        );
        return;
      }

      if (authRes.error === 'ACCOUNT_REJECTED') {
        setLoginError(
          isUrdu
            ? 'آپ کی وینڈر درخواست مسترد (Rejected) کر دی گئی تھی۔ مزید معلومات کے لیے ایڈمن سے رابطہ کریں۔'
            : 'This vendor registration was rejected. Please contact administration for details.'
        );
        return;
      }

      setLoginError(
        isUrdu ? 'لاگ اِن ناکام ہو گیا۔ براہ کرم دوبارہ کوشش کریں۔' : 'Sign-in could not be completed.'
      );
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/operation-not-allowed'
      ) {
        const ownerFallback = await tryVerifyOwnerSlotLogin(normalizedEmail, loginPassword);
        if (ownerFallback.handled) {
          if (ownerFallback.error) {
            setLoginError(ownerFallback.error);
          }
          return;
        }
        if (normalizedEmail === adminEmail.toLowerCase() && canClaimAdmin) {
          setLoginError(
            isUrdu
              ? 'ابھی آپ کا ایڈمن پاس ورڈ سیٹ نہیں ہوا۔ براہ کرم اوپر "Admin پاس ورڈ سیٹ اپ" باکس میں اپنا نیا پاس ورڈ محفوظ کریں۔'
              : 'Admin password is not configured yet. Use the Admin Password Setup box above to create your password.'
          );
          return;
        }
      }
      setLoginError(formatFirebaseAuthError(err, 'login'));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleResendLoginVerification = async () => {
    if (!unverifiedFbUser) return;
    setResendBusy(true);
    setLoginNotice('');
    try {
      await resendFirebaseVerification(unverifiedFbUser);
      setLoginNotice(
        isUrdu
          ? 'تصدیقی ای میل دوبارہ ارسال کر دی گئی ہے! ان باکس اور اسپیم فولڈر چیک کریں۔'
          : 'Verification email resent! Please check your inbox and spam folder.'
      );
    } catch (err) {
      setLoginError(formatFirebaseAuthError(err, 'login'));
    } finally {
      setResendBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoginError('');
    setLoginNotice('');
    const targetEmail = loginEmail.trim();
    if (!targetEmail || !targetEmail.includes('@')) {
      setLoginError(
        isUrdu
          ? 'پاس ورڈ ری سیٹ لنک حاصل کرنے کے لیے پہلے اوپر اپنا ای میل ایڈریس درج کریں۔'
          : 'Please enter your Email Address above first to receive a password reset link.'
      );
      return;
    }
    setResetBusy(true);
    try {
      await sendFirebasePasswordReset(targetEmail);
      setLoginNotice(
        isUrdu
          ? `پاس ورڈ ری سیٹ لنک ${targetEmail} پر بھیج دیا گیا ہے۔`
          : `Password reset email sent to ${targetEmail}.`
      );
    } catch (err) {
      setLoginError(formatFirebaseAuthError(err, 'reset'));
    } finally {
      setResetBusy(false);
    }
  };

  // Real Google Cloud Sign-In via Firebase Auth
  const [googleSigningIn, setGoogleSigningIn] = useState(false);
  const handleGoogleLogin = async () => {
    setLoginError('');
    setLoginNotice('');
    setUnverifiedFbUser(null);
    setPendingUserNotice(null);
    setGoogleSigningIn(true);
    try {
      const fbUser = await signInWithGooglePopup();
      const authRes = StorageService.authenticateWithFirebaseUser({
        uid: fbUser.uid,
        email: fbUser.email,
        displayName: fbUser.displayName,
        emailVerified: fbUser.emailVerified,
      });
      await FirebaseSync.ensureUserProfile(fbUser, authRes.user || null).catch(() => {});

      if (authRes.success && authRes.user) {
        onLoginSuccess(authRes.user);
        onCloseLogin();
      } else if (authRes.error === 'PENDING_APPROVAL') {
        setPendingUserNotice(authRes.user || null);
        setLoginError(
          isUrdu
            ? 'گوگل اکاؤنٹ سے پروفائل بن گئی ہے، اب ایڈمن کی منظوری (Approval) درکار ہے۔'
            : 'Google account registered as pending vendor. Admin approval & package assignment required.'
        );
      } else {
        setLoginError(
          isUrdu ? 'یہ اکاؤنٹ فی الحال فعال نہیں ہے۔' : 'This account is currently inactive or restricted.'
        );
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setLoginError(msg);
      }
    } finally {
      setGoogleSigningIn(false);
    }
  };

  // Handle Real Firebase Email/Password Registration + Sworn Halaf Nama
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegResendDone(false);

    if (regSettings && regSettings.allow_public_registration === false) {
      setRegError(
        isUrdu
          ? 'نئی عوامی رجسٹریشن فی الحال ایڈمن کی جانب سے بند ہے۔'
          : 'Public registration is currently disabled by administration.'
      );
      return;
    }

    if (!regFullName.trim() || !regFatherName.trim()) {
      setRegError(
        isUrdu
          ? 'حلف نامہ اور ریکارڈ کے لیے مکمل نام اور والد/شوہر کا نام لازمی ہے۔'
          : 'Full Name and Father/Husband Name are required for registration and Halaf Nama.'
      );
      return;
    }

    if (!regCnic.trim()) {
      setRegError(
        isUrdu
          ? 'قومی شناختی کارڈ نمبر (CNIC) درج کرنا لازمی ہے۔'
          : 'National CNIC number is required.'
      );
      return;
    }

    if (!regDistrict.trim() || !regAddress.trim()) {
      setRegError(
        isUrdu
          ? 'ضلع اور مکمل پتہ درج کرنا لازمی ہے۔'
          : 'District and complete office/residential address are required.'
      );
      return;
    }

    if (regPassword.length < 6) {
      setRegError(isUrdu ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔' : 'Password must be at least 6 characters.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setRegError(isUrdu ? 'پاس ورڈ اور کنفرم پاس ورڈ مماثل نہیں ہیں۔' : 'Passwords do not match.');
      return;
    }

    if (regAccountType === 'vendor') {
      if (!regBusiness.trim()) {
        setRegError(isUrdu ? 'چیمبر / بزنس کا نام درج کرنا لازمی ہے۔' : 'Business / Chamber name is required.');
        return;
      }
      if (regSettings?.require_city && !regCity.trim()) {
        setRegError(isUrdu ? 'شہر کا نام درج کرنا لازمی ہے۔' : 'City is required by portal registration rules.');
        return;
      }
    }

    if (!regHalafAccepted || !regHalafSignature.trim()) {
      setRegError(
        isUrdu
          ? 'رجسٹریشن مکمل کرنے کے لیے منسلک حلف نامہ پر حلفیہ دستخط (اپنا نام) اور اقرار نامہ باکس ٹک کرنا لازمی ہے۔'
          : 'You must type your full signature and accept the attached Sworn Halaf Nama to submit registration.'
      );
      return;
    }

    const nowIso = new Date().toISOString();
    const signedDate = nowIso.split('T')[0];
    const affidavitRecord: UserAffidavitRecord = {
      accepted: true,
      signed_name: regHalafSignature.trim(),
      signed_at: nowIso,
      affidavit_text: buildBilingualHalafNamaText({
        ...currentRegDeponent,
        signedName: regHalafSignature.trim(),
        signedDate,
      }),
      cnic: regCnic.trim(),
      father_or_husband_name: regFatherName.trim(),
      city_or_tehsil: [regTehsil.trim(), regCity.trim() || regDistrict.trim()].filter(Boolean).join(', '),
      attachment_name: regHalafAttachmentName || undefined,
      attachment_data: regHalafAttachmentData || undefined,
    };

    setRegBusy(true);
    try {
      const fbUser = await registerWithEmailPassword({
        email: regEmail.trim(),
        password: regPassword,
        displayName: regFullName.trim(),
      });
      const authRes = StorageService.authenticateWithFirebaseUser(
        {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: regFullName.trim() || fbUser.displayName,
          emailVerified: fbUser.emailVerified,
        },
        {
          preferredRole: regAccountType,
          fatherOrHusbandName: regFatherName.trim(),
          mobile: regMobile.trim(),
          whatsappNumber: regWhatsapp.trim() || undefined,
          businessName:
            regAccountType === 'vendor'
              ? regBusiness.trim()
              : regOccupation.trim() || 'Normal User (Pay-Per-Transaction)',
          address: regAddress.trim(),
          city: regCity.trim() || regDistrict.trim(),
          tehsil: regTehsil.trim() || undefined,
          district: regDistrict.trim(),
          province: regProvince,
          cnic: regCnic.trim(),
          professionalDesignation: regAccountType === 'vendor' ? regDesignation : undefined,
          licenseNumber: regAccountType === 'vendor' ? regLicenseNo.trim() || undefined : undefined,
          courtOrTehsilOffice: regAccountType === 'vendor' ? regCourtOffice.trim() || undefined : undefined,
          experienceYears: regAccountType === 'vendor' ? regExperience.trim() || undefined : undefined,
          specializationAreas: regAccountType === 'vendor' ? regSpecializations : undefined,
          userCategory: regAccountType === 'normal' ? regUserCategory : undefined,
          occupationOrOrganization: regAccountType === 'normal' ? regOccupation.trim() || undefined : undefined,
          intendedUse: regAccountType === 'normal' ? regIntendedUse.trim() || undefined : undefined,
          affidavit: affidavitRecord,
        }
      );

      if (authRes.user) {
        await FirebaseSync.ensureUserProfile(fbUser, authRes.user).catch(() => {});
      }

      setRegFbUser(fbUser);
      setRegSuccessUser(authRes.user || null);
    } catch (err) {
      setRegError(formatFirebaseAuthError(err, 'register'));
    } finally {
      setRegBusy(false);
    }
  };

  // Handle 6-Step Comprehensive Vendor Registration Wizard Submission
  const handleVendorWizardSubmit = async (payload: VendorWizardSubmissionPayload) => {
    setRegError('');
    setRegResendDone(false);
    if (regSettings && regSettings.allow_public_registration === false) {
      setRegError(
        isUrdu
          ? 'نئی عوامی رجسٹریشن فی الحال ایڈمن کی جانب سے بند ہے۔'
          : 'Public registration is currently disabled by administration.'
      );
      return;
    }

    setRegBusy(true);
    try {
      const fbUser = await registerWithEmailPassword({
        email: payload.email.trim(),
        password: payload.password || '',
        displayName: payload.full_name.trim(),
      });
      const authRes = StorageService.authenticateWithFirebaseUser(
        {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: payload.full_name.trim() || fbUser.displayName,
          emailVerified: fbUser.emailVerified,
        },
        {
          preferredRole: 'vendor',
          fatherOrHusbandName: payload.father_or_husband_name,
          mobile: payload.mobile,
          whatsappNumber: payload.whatsapp_number || undefined,
          businessName: payload.business_name,
          address: payload.address,
          city: payload.city,
          tehsil: payload.tehsil || undefined,
          district: payload.district,
          province: payload.province,
          cnic: payload.cnic,
          professionalDesignation: payload.professional_designation,
          licenseNumber: payload.license_number || undefined,
          courtOrTehsilOffice: payload.court_or_tehsil_office || undefined,
          experienceYears: payload.experience_years || undefined,
          specializationAreas: payload.specialization_areas,
          affidavit: payload.affidavit,
        }
      );

      let finalUser = authRes.user || null;
      if (finalUser) {
        const enriched = StorageService.updateVendorVerificationProfile(finalUser.id, {
          full_name: payload.full_name,
          full_name_ur: payload.full_name_ur,
          father_or_husband_name: payload.father_or_husband_name,
          cnic: payload.cnic,
          mobile: payload.mobile,
          alternate_mobile: payload.alternate_mobile,
          whatsapp_number: payload.whatsapp_number,
          permanent_address: payload.permanent_address,
          current_address: payload.current_address,
          address: payload.address,
          province: payload.province,
          district: payload.district,
          tehsil: payload.tehsil,
          city: payload.city,
          business_name: payload.business_name,
          professional_designation: payload.professional_designation,
          license_number: payload.license_number,
          court_or_tehsil_office: payload.court_or_tehsil_office,
          experience_years: payload.experience_years,
          specialization_areas: payload.specialization_areas,
          affidavit: payload.affidavit,
          verification_profile: payload.verification_profile,
        });
        if (enriched.success && enriched.user) {
          finalUser = enriched.user;
        }
        await FirebaseSync.ensureUserProfile(fbUser, finalUser).catch(() => {});
      }

      setRegFbUser(fbUser);
      setRegSuccessUser(finalUser);
    } catch (err) {
      setRegError(formatFirebaseAuthError(err, 'register'));
    } finally {
      setRegBusy(false);
    }
  };

  return (
    <>
      {/* 1. LOGIN MODAL */}
      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full max-w-md max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-gray-900 dark:text-white ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
            <div className="p-5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400">
                  <Scale className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900 dark:text-white font-serif">
                    {isUrdu ? 'وثیقہ نویس – وینڈر و ایڈمن لاگ اِن' : 'DEED WRITER – Portal Sign In'}
                  </h3>
                  <p className="text-[11px] text-gray-600 dark:text-slate-400">
                    {isUrdu ? 'مجاہد ایوب انٹرپرائزز · قانونی مسودہ کاری پورٹل' : 'A Project of Mujahid Ayub Enterprises'}
                  </p>
                </div>
              </div>
              <button
                onClick={onCloseLogin}
                className="text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
              {loginContextNotice && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                  <Shield className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{loginContextNotice}</span>
                </div>
              )}

              {/* First-Time Admin Email & Password Setup Card (shown until Admin password is configured) */}
              {canClaimAdmin && (
                <form
                  onSubmit={handleClaimAdminPassword}
                  className="p-3.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/70 space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                      <KeyRound className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {isUrdu
                          ? 'ایڈمن ای میل اور پاس ورڈ سیٹ اپ (پہلی بار)'
                          : 'Admin Email & Password Setup (First Time)'}
                      </div>
                      <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-snug mt-0.5">
                        {isUrdu
                          ? 'اپنی ایڈمن آئی ڈی کے لیے پاس ورڈ سیٹ کریں اور فوراً ڈیش بورڈ میں داخل ہوں۔'
                          : 'Choose a password for your Admin ID below to save it and sign in immediately.'}
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                      {isUrdu ? 'ایڈمن لاگ اِن ای میل (ID)' : 'Admin Login Email (ID)'}
                    </label>
                    <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-between gap-2">
                      <span className="truncate">{adminEmail}</span>
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </div>
                  </div>

                  {setupError && (
                    <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700 text-[11px] text-rose-800 dark:text-rose-200">
                      {setupError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                      {isUrdu
                        ? 'محفوظ پاس ورڈ نیچے خودکار تیار ہے (کاپی کر کے محفوظ کر لیں):'
                        : 'Ready-to-use strong password (copy or customize before saving):'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleGenerateSetupPassword}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-amber-100 dark:hover:bg-slate-800 border border-amber-300 dark:border-amber-700 text-[11px] font-semibold text-amber-900 dark:text-amber-300 inline-flex items-center gap-1"
                      >
                        <Wand2 className="w-3 h-3" />
                        <span>{isUrdu ? 'نیا بنائیں' : 'Regenerate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopySetupPassword}
                        disabled={!setupPassword}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        {setupCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>
                          {setupCopied
                            ? isUrdu
                              ? 'کاپی ہو گیا'
                              : 'Copied'
                            : isUrdu
                            ? 'کاپی کریں'
                            : 'Copy'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu ? 'نیا پاس ورڈ (کم از کم 6 حروف)' : 'New Password (min 6 chars)'}
                      </label>
                      <div className="relative">
                        <input
                          type={setupShowPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          value={setupPassword}
                          onChange={(e) => setSetupPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-white dark:bg-slate-950 border border-amber-200 dark:border-slate-700 rounded-lg py-2 pl-3 pr-8 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setSetupShowPassword((v) => !v)}
                          aria-label={setupShowPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                        >
                          {setupShowPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu ? 'پاس ورڈ کی تصدیق کریں' : 'Confirm Password'}
                      </label>
                      <input
                        type={setupShowPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={setupConfirmPassword}
                        onChange={(e) => setSetupConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white dark:bg-slate-950 border border-amber-200 dark:border-slate-700 rounded-lg py-2 px-3 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={setupBusy}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors shadow-2xs"
                  >
                    {setupBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ShieldCheck className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {setupBusy
                        ? isUrdu
                          ? 'محفوظ کیا جا رہا ہے...'
                          : 'Saving Password...'
                        : isUrdu
                        ? 'پاس ورڈ محفوظ کریں اور ایڈمن لاگ اِن کریں'
                        : 'Save Admin Password & Sign In'}
                    </span>
                  </button>
                </form>
              )}

              {/* Real Cloud Sign-In with Google */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleSigningIn}
                className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-bold flex items-center justify-center gap-2.5 shadow-2xs transition-colors disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>
                  {googleSigningIn
                    ? isUrdu
                      ? 'گوگل سے تصدیق جاری ہے...'
                      : 'Signing in with Google...'
                    : isUrdu
                    ? 'گوگل کلاؤڈ اکاؤنٹ سے لاگ اِن (Cloud Sync)'
                    : 'Continue with Google (Cloud Sync)'}
                </span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-[#E5E7EB] dark:border-slate-800 w-full" />
                <span className="bg-white dark:bg-slate-900 px-3 text-[10px] text-gray-500 dark:text-slate-400 uppercase font-mono">
                  {isUrdu ? 'یا ای میل و پاس ورڈ سے لاگ اِن کریں' : 'Or Sign In with Email'}
                </span>
              </div>

              {loginNotice && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{loginNotice}</span>
                </div>
              )}

              {loginError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <p>{loginError}</p>
                    {pendingUserNotice && (
                      <p className="text-[11px] text-amber-800 dark:text-amber-300 font-mono font-bold">
                        Vendor Code: {pendingUserNotice.vendor_code} · Status: PENDING
                      </p>
                    )}
                    {unverifiedFbUser && (
                      <button
                        type="button"
                        disabled={resendBusy}
                        onClick={handleResendLoginVerification}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[11px] disabled:opacity-60"
                      >
                        {resendBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                        <span>{isUrdu ? 'تصدیقی لنک دوبارہ بھیجیں' : 'Resend Verification Email'}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="text-xs text-gray-700 dark:text-slate-300 font-semibold">
                      {isUrdu ? 'ای میل ایڈریس (Login ID)' : 'Email Address (Login ID)'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setLoginEmail(adminEmail)}
                      className="text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline font-semibold truncate"
                    >
                      {isUrdu ? `ایڈمن ID بھریں (${adminEmail})` : `Use Admin ID (${adminEmail})`}
                    </button>
                  </div>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-500 dark:text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder={adminEmail}
                      className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs text-gray-700 dark:text-slate-300 font-semibold">
                      {isUrdu ? 'پاس ورڈ' : 'Password'}
                    </label>
                    <button
                      type="button"
                      disabled={resetBusy}
                      onClick={handleForgotPassword}
                      className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline font-semibold disabled:opacity-60"
                    >
                      {resetBusy
                        ? isUrdu
                          ? 'بھیجا جا رہا ہے...'
                          : 'Sending...'
                        : isUrdu
                        ? 'پاس ورڈ بھول گئے؟'
                        : 'Forgot Password?'}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-500 dark:text-slate-400 absolute left-3 top-3" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl py-2.5 pl-9 pr-9 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((v) => !v)}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-gray-500 dark:text-slate-400 hover:text-gray-800 dark:hover:text-white"
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loginBusy}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 font-bold text-xs transition-colors shadow-xs inline-flex items-center justify-center gap-2"
                >
                  {loginBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{isUrdu ? 'لاگ اِن کریں' : 'Sign In'}</span>
                </button>
              </form>

              {onSwitchToRegister && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600 dark:text-slate-400">
                    {isUrdu ? 'ابھی تک اکاؤنٹ نہیں ہے؟' : 'New to Deed Writer Portal?'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onCloseLogin();
                      onSwitchToRegister();
                    }}
                    className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                  >
                    {isUrdu ? 'نیا اکاؤنٹ رجسٹر کریں' : 'Create Free Account →'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. REGISTRATION MODAL (Detailed Wasiqa Naveesi + Sworn Halaf Nama) */}
      {registerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full ${regAccountType === 'vendor' && !regSuccessUser ? 'max-w-4xl' : 'max-w-2xl'} max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-gray-900 dark:text-white ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
            <div className="p-4 sm:p-5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400">
                  <Building className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-gray-900 dark:text-white font-serif">
                    {regAccountType === 'normal'
                      ? isUrdu
                        ? 'وثیقہ نویس – تفصیلی نارمل یوزر رجسٹریشن و حلف نامہ'
                        : 'DEED WRITER – Detailed Normal User Registration & Affidavit'
                      : isUrdu
                      ? 'وثیقہ نویس – تفصیلی وینڈر رجسٹریشن و حلف نامہ'
                      : 'DEED WRITER – Detailed Vendor Registration & Affidavit'}
                  </h3>
                  <p className="text-[11px] text-gray-600 dark:text-slate-400">
                    {regAccountType === 'normal'
                      ? isUrdu
                        ? 'ذاتی و قانونی کوائف اور منسلک حلف نامہ کے ساتھ فوری اکاؤنٹ'
                        : 'Verified particulars & sworn Halaf Nama · Pay-Per-Transaction print access'
                      : isUrdu
                      ? 'پیشہ ورانہ وثیقہ نویسی کوائف، لائسنس تفصیل اور حلف نامہ برائے ایڈمن منظوری'
                      : 'Chamber credentials, jurisdiction, license particulars & signed Halaf Nama'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseRegister}
                className="text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
              {regSettings && regSettings.allow_public_registration === false ? (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-center space-y-3">
                  <AlertTriangle className="w-10 h-10 text-amber-600 dark:text-amber-400 mx-auto" />
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm font-serif">
                    {isUrdu ? 'آن لائن رجسٹریشن عارضی طور پر بند ہے' : 'Public Registration Disabled'}
                  </h4>
                  <p className="text-xs text-gray-700 dark:text-slate-300 leading-relaxed">
                    {isUrdu
                      ? 'اس وقت نئے اکاؤنٹس صرف ایڈمنسٹریشن کے ذریعے رجسٹر کیے جا سکتے ہیں۔ اکاؤنٹ کے لیے مجاہد ایوب انٹرپرائزز سے رابطہ کریں۔'
                      : 'Self-registration is currently turned off in Admin Settings. Please contact administration to create your account.'}
                  </p>
                </div>
              ) : regSuccessUser ? (
                <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h4 className="font-bold text-gray-900 dark:text-white text-base font-serif">
                    {isUrdu
                      ? 'تفصیلی رجسٹریشن و حلف نامہ جمع ہو گیا — اب ای میل کی تصدیق کریں!'
                      : 'Detailed Registration & Halaf Nama Saved — Verify Email!'}
                  </h4>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-[#E5E7EB] dark:border-slate-800 text-xs text-gray-700 dark:text-slate-300 font-mono space-y-1">
                    {regSuccessUser.vendor_code && (
                      <div>
                        Vendor Code: <strong className="text-amber-700 dark:text-amber-400">{regSuccessUser.vendor_code}</strong>
                      </div>
                    )}
                    <div>
                      Account Type:{' '}
                      <strong className="text-emerald-700 dark:text-emerald-400 uppercase">
                        {regSuccessUser.role === 'normal' ? 'NORMAL USER (PAY PER TXN)' : 'VENDOR (SUBSCRIPTION)'}
                      </strong>
                    </div>
                    <div>
                      Account Status: <strong className="text-amber-700 dark:text-amber-400 uppercase">{regSuccessUser.status}</strong>
                    </div>
                    <div>
                      Halaf Nama: <strong className="text-emerald-700 dark:text-emerald-400">ATTACHED &amp; SIGNED ({regSuccessUser.affidavit?.signed_name})</strong>
                    </div>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-slate-300 leading-relaxed">
                    {isUrdu
                      ? `ہم نے ${regSuccessUser.email} پر ایک تصدیقی لنک (Verification Email) بھیجا ہے۔ لنک پر کلک کرنے کے بعد لاگ اِن کریں۔`
                      : `A verification link has been sent to ${regSuccessUser.email}. Click that link in your inbox, then sign in.`}{' '}
                    {regSuccessUser.role === 'vendor' && regSuccessUser.status === 'pending' && (
                      <span>
                        {isUrdu
                          ? 'وینڈر اکاؤنٹ ایڈمن منظوری اور پیکج تفویض کے بعد فعال ہوگا۔'
                          : 'Vendor accounts also require Admin approval and package assignment.'}
                      </span>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setRegProfilePrintOpen(true)}
                      className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'مکمل پروفائل پرنٹ / محفوظ کریں' : 'Print / Save Complete Profile'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHalafPreviewOpen(true)}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'حلف نامہ پرنٹ / محفوظ کریں' : 'Print / Save Halaf Nama'}</span>
                    </button>
                    {regFbUser && (
                      <button
                        type="button"
                        disabled={regResendDone}
                        onClick={async () => {
                          try {
                            await resendFirebaseVerification(regFbUser);
                            setRegResendDone(true);
                          } catch {
                            // ignore rate limit
                          }
                        }}
                        className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs border border-slate-300 dark:border-slate-700 disabled:opacity-60"
                      >
                        {regResendDone
                          ? isUrdu
                            ? 'دوبارہ بھیجا گیا ✓'
                            : 'Resent ✓'
                          : isUrdu
                          ? 'تصدیقی لنک دوبارہ بھیجیں'
                          : 'Resend Verification Email'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRegSuccessUser(null);
                        setRegFbUser(null);
                        onCloseRegister();
                      }}
                      className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-colors shadow-xs"
                    >
                      {isUrdu ? 'ٹھیک ہے (Close)' : 'Done'}
                    </button>
                  </div>
                </div>
              ) : regAccountType === 'vendor' ? (
                <div className="space-y-4">
                  {/* Account Type Switcher: Normal User vs Vendor */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        setRegAccountType('normal');
                        setRegError('');
                      }}
                      className="py-2 px-3 rounded-lg text-xs font-bold transition-colors text-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      <div>{isUrdu ? 'نارمل یوزر (عام صارف)' : 'Normal User'}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {isUrdu ? 'فی ٹرانزیکشن ادائیگی پر پرنٹ' : 'Pay Per Transaction'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRegAccountType('vendor');
                        setRegError('');
                      }}
                      className="py-2 px-3 rounded-lg text-xs font-bold transition-colors text-center bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 shadow-2xs border border-amber-200 dark:border-amber-700"
                    >
                      <div>{isUrdu ? 'وینڈر اکاؤنٹ (وثیقہ نویس چیمبر)' : 'Vendor / Wasiqa Navees Chamber'}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {isUrdu ? '6 مراحل پر مشتمل مکمل تصدیقی نظام' : '6-Step Verified Registration'}
                      </div>
                    </button>
                  </div>

                  <VendorRegistrationWizard
                    mode="register"
                    lang={lang}
                    busy={regBusy}
                    externalError={regError}
                    onSubmit={handleVendorWizardSubmit}
                  />

                  {onSwitchToLogin && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">
                        {isUrdu ? 'پہلے سے اکاؤنٹ موجود ہے؟' : 'Already have an account?'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onCloseRegister();
                          onSwitchToLogin();
                        }}
                        className="text-amber-700 dark:text-amber-400 font-bold hover:underline"
                      >
                        {isUrdu ? 'لاگ اِن کریں' : 'Sign In'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  {/* Account Type Switcher: Normal User vs Vendor */}
                  <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => {
                        setRegAccountType('normal');
                        setRegError('');
                      }}
                      className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors text-center ${
                        regAccountType === 'normal'
                          ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-2xs border border-emerald-200 dark:border-emerald-700'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                      }`}
                    >
                      <div>{isUrdu ? 'نارمل یوزر (عام صارف)' : 'Normal User'}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {isUrdu ? 'فی ٹرانزیکشن ادائیگی پر پرنٹ' : 'Pay Per Transaction'}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRegAccountType('vendor');
                        setRegError('');
                      }}
                      className="py-2 px-3 rounded-lg text-xs font-bold transition-colors text-center text-slate-600 dark:text-slate-300 hover:text-slate-900"
                    >
                      <div>{isUrdu ? 'وینڈر اکاؤنٹ (وثیقہ نویس چیمبر)' : 'Vendor / Wasiqa Navees Chamber'}</div>
                      <div className="text-[10px] font-normal opacity-80">
                        {isUrdu ? 'پیکج سبسکرپشن سسٹم' : 'Package Subscription'}
                      </div>
                    </button>
                  </div>

                  {regError && (
                    <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs">
                      {regError}
                    </div>
                  )}

                  {/* SECTION A: Personal & Identity Particulars */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-[#E5E7EB] dark:border-slate-800 space-y-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                      {isUrdu ? '1. ذاتی و شناختی کوائف (Identity Particulars)' : '1. Personal & Identity Particulars'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'مکمل نام (Full Name) *' : 'Full Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={regFullName}
                          onChange={(e) => {
                            setRegFullName(e.target.value);
                            if (!regHalafSignature) setRegHalafSignature(e.target.value);
                          }}
                          placeholder={regAccountType === 'normal' ? 'e.g. Muhammad Usman' : 'e.g. Adv. Bilal Qureshi'}
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'والد / شوہر کا نام *' : 'Father / Husband Name *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={regFatherName}
                          onChange={(e) => setRegFatherName(e.target.value)}
                          placeholder={isUrdu ? 'مثلاً حاجی عبدالرشید' : 'e.g. Haji Abdul Rasheed'}
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'قومی شناختی کارڈ نمبر (CNIC) *' : 'CNIC Number *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={regCnic}
                          onChange={(e) => setRegCnic(e.target.value)}
                          placeholder="35202-0000000-1"
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'ای میل ایڈریس *' : 'Email Address *'}
                        </label>
                        <input
                          type="email"
                          required
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="e.g. chamber@example.pk"
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'موبائل نمبر *' : 'Mobile Number *'}
                        </label>
                        <input
                          type="tel"
                          required
                          value={regMobile}
                          onChange={(e) => setRegMobile(e.target.value)}
                          placeholder="0300-0000000"
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'واٹس ایپ نمبر (اختیاری)' : 'WhatsApp Number (Optional)'}
                        </label>
                        <input
                          type="tel"
                          value={regWhatsapp}
                          onChange={(e) => setRegWhatsapp(e.target.value)}
                          placeholder="0300-0000000"
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* SECTION B: Jurisdiction & Location */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-[#E5E7EB] dark:border-slate-800 space-y-3">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                      {isUrdu ? '2. علاقہ، تحصیل، ضلع اور پتہ (Jurisdiction & Address)' : '2. Jurisdiction & Complete Address'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'صوبہ *' : 'Province *'}
                        </label>
                        <select
                          value={regProvince}
                          onChange={(e) => setRegProvince(e.target.value)}
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="Punjab">Punjab (پنجاب)</option>
                          <option value="Sindh">Sindh (سندھ)</option>
                          <option value="KPK">KPK (خیبر پختونخوا)</option>
                          <option value="Balochistan">Balochistan (بلوچستان)</option>
                          <option value="ICT">Islamabad (اسلام آباد)</option>
                          <option value="AJK / GB">AJK / GB</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'ضلع (District) *' : 'District *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={regDistrict}
                          onChange={(e) => setRegDistrict(e.target.value)}
                          placeholder={isUrdu ? 'مثلاً لاہور' : 'e.g. Lahore'}
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'تحصیل / سب رجسٹرار' : 'Tehsil / Sub-Registrar'}
                        </label>
                        <input
                          type="text"
                          value={regTehsil}
                          onChange={(e) => setRegTehsil(e.target.value)}
                          placeholder={isUrdu ? 'مثلاً ماڈل ٹاؤن' : 'e.g. Model Town'}
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'شہر' : 'City'}
                        </label>
                        <input
                          type="text"
                          value={regCity}
                          onChange={(e) => setRegCity(e.target.value)}
                          placeholder="e.g. Lahore"
                          className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu
                          ? 'مکمل رہائشی / دفتری پتہ *'
                          : 'Complete Residential / Office Address *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                        placeholder={
                          isUrdu
                            ? 'مکان نمبر، محلہ، سڑک، شہر...'
                            : 'House #, Street, Sector / Town...'
                        }
                        className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* SECTION C: Role-Specific Wasiqa Naveesi Details */}
                  {(regAccountType as 'normal' | 'vendor') === 'vendor' ? (
                    <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-slate-950/70 border border-amber-200 dark:border-slate-800 space-y-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                        {isUrdu ? '3. پیشہ ورانہ وثیقہ نویسی و چیمبر تفصیلات' : '3. Wasiqa Naveesi & Chamber Credentials'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'چیمبر / بزنس کا نام *' : 'Chamber / Firm Name *'}
                          </label>
                          <input
                            type="text"
                            required
                            value={regBusiness}
                            onChange={(e) => setRegBusiness(e.target.value)}
                            placeholder="e.g. Al-Qanoon Wasiqa & Legal Chamber"
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'عہدہ / پیشہ وارانہ حیثیت *' : 'Professional Designation *'}
                          </label>
                          <select
                            value={regDesignation}
                            onChange={(e) => setRegDesignation(e.target.value)}
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                          >
                            <option value="Licensed Deed Writer (وثیقہ نویس)">Licensed Deed Writer (لائسنس یافتہ وثیقہ نویس)</option>
                            <option value="Advocate / Legal Practitioner">Advocate / Legal Counsel (ایڈووکیٹ)</option>
                            <option value="Licensed Stamp Vendor (اسٹامپ فروش)">Licensed Stamp Vendor (اسٹامپ فروش)</option>
                            <option value="Property & Documentation Center">Property &amp; Documentation Center</option>
                            <option value="Tax & Corporate Legal Advisor">Tax &amp; Corporate Consultant</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'لائسنس / بار کونسل / اسٹامپ نمبر' : 'License / Bar Council / Stamp No.'}
                          </label>
                          <input
                            type="text"
                            value={regLicenseNo}
                            onChange={(e) => setRegLicenseNo(e.target.value)}
                            placeholder="e.g. WN-LHR-402 / PBC-12345"
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white font-mono focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'متعلقہ عدالت / سب رجسٹرار آفس' : 'Attached Court / Sub-Registrar Office'}
                          </label>
                          <input
                            type="text"
                            value={regCourtOffice}
                            onChange={(e) => setRegCourtOffice(e.target.value)}
                            placeholder={isUrdu ? 'تحصیل کچہری / سب رجسٹرار آفس...' : 'e.g. Tehsil Kachehri / Sub-Registrar Office'}
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'پیشہ ورانہ تجربہ (سال)' : 'Practice Experience'}
                          </label>
                          <select
                            value={regExperience}
                            onChange={(e) => setRegExperience(e.target.value)}
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                          >
                            <option value="">{isUrdu ? 'منتخب کریں...' : 'Select experience...'}</option>
                            <option value="0-2 Years">0–2 Years</option>
                            <option value="3-5 Years">3–5 Years</option>
                            <option value="6-10 Years">6–10 Years</option>
                            <option value="10+ Years">10+ Years (Senior Chamber)</option>
                          </select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-xs text-gray-700 dark:text-slate-300 font-semibold">
                          {isUrdu ? 'کام کے بنیادی شعبے (Specializations):' : 'Legal Documentation Specializations:'}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                          {SPECIALIZATION_OPTIONS.map((opt) => {
                            const checked = regSpecializations.includes(opt.en);
                            return (
                              <label
                                key={opt.en}
                                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 cursor-pointer text-[11px]"
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleSpecialization(opt.en)}
                                  className="w-3.5 h-3.5 rounded text-amber-600"
                                />
                                <span>{isUrdu ? opt.ur : opt.en}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl bg-emerald-50/50 dark:bg-slate-950/70 border border-emerald-200 dark:border-slate-800 space-y-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                        {isUrdu ? '3. صارف کی پیشہ ورانہ و استعمال کی تفصیل' : '3. Applicant Profile & Purpose of Use'}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'صارف کی نوعیت *' : 'Applicant Category *'}
                          </label>
                          <select
                            value={regUserCategory}
                            onChange={(e) => setRegUserCategory(e.target.value)}
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-2.5 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500"
                          >
                            <option value="Individual / Citizen">Individual / Citizen (شہری)</option>
                            <option value="Property Buyer / Seller">Property Buyer / Seller</option>
                            <option value="Business / Firm Representative">Business / Firm Representative</option>
                            <option value="Overseas Pakistani / Representative">Overseas Pakistani</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'پیشہ / ادارے کا نام' : 'Occupation / Organization'}
                          </label>
                          <input
                            type="text"
                            value={regOccupation}
                            onChange={(e) => setRegOccupation(e.target.value)}
                            placeholder={isUrdu ? 'ملازمت / کاروبار' : 'e.g. Business Owner / Private Service'}
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                            {isUrdu ? 'استعمال کا مقصد' : 'Intended Portal Use'}
                          </label>
                          <input
                            type="text"
                            value={regIntendedUse}
                            onChange={(e) => setRegIntendedUse(e.target.value)}
                            placeholder={isUrdu ? 'کرایہ نامہ / حلف نامہ / سی وی' : 'e.g. Agreements, Affidavits & CV'}
                            className="w-full bg-white dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Password Section */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu ? 'پاس ورڈ *' : 'Password *'}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                        {isUrdu ? 'کنفرم پاس ورڈ *' : 'Confirm Password *'}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-[#F9FAFB] dark:bg-slate-950 border border-[#E5E7EB] dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* SECTION D: ATTACHED SWORN HALAF NAMA */}
                  <div className="p-4 rounded-xl bg-amber-50/80 dark:bg-slate-950 border-2 border-amber-300 dark:border-amber-700/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
                        <span className="text-xs font-bold text-gray-900 dark:text-amber-300">
                          {isUrdu
                            ? '4. منسلک قانونی حلف نامہ (Mandatory Sworn Halaf Nama)'
                            : '4. Attached Sworn Legal Halaf Nama (Affidavit)'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setHalafPreviewOpen(true)}
                        className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-amber-100 dark:hover:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 text-[11px] font-bold inline-flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{isUrdu ? 'مکمل حلف نامہ دیکھیں / پرنٹ کریں' : 'Preview / Print Full Halaf Nama'}</span>
                      </button>
                    </div>

                    <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-[11px] text-gray-700 dark:text-slate-300 leading-relaxed max-h-36 overflow-y-auto whitespace-pre-wrap">
                      {buildBilingualHalafNamaText(currentRegDeponent)}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'حلفیہ ڈیجیٹل دستخط (اپنا مکمل نام لکھیں) *' : 'Digital Sworn Signature (Type Full Name) *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={regHalafSignature}
                          onChange={(e) => setRegHalafSignature(e.target.value)}
                          placeholder={regFullName || (isUrdu ? 'اپنا مکمل نام درج کریں' : 'Type your full name')}
                          className="w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] text-gray-700 dark:text-slate-300 block mb-1 font-semibold">
                          {isUrdu ? 'اسٹامپ پیپر / لائسنس کاپی منسلک کریں (اختیاری، <= 250KB)' : 'Attach Stamp Affidavit / License Copy (Optional)'}
                        </label>
                        <label className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-dashed border-amber-400 dark:border-amber-700 cursor-pointer text-[11px] text-gray-700 dark:text-slate-300 hover:bg-amber-50/50">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Upload className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                            <span className="truncate">
                              {regHalafAttachmentName || (isUrdu ? 'فائل منتخب کریں (JPG/PNG/PDF)' : 'Choose Image or PDF')}
                            </span>
                          </span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,application/pdf"
                            onChange={handleHalafAttachmentChange}
                            className="hidden"
                          />
                          {regHalafAttachmentData && (
                            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">✓</span>
                          )}
                        </label>
                      </div>
                    </div>

                    <label className="flex items-start gap-2.5 cursor-pointer text-xs text-gray-800 dark:text-slate-200 font-medium pt-1">
                      <input
                        type="checkbox"
                        required
                        checked={regHalafAccepted}
                        onChange={(e) => setRegHalafAccepted(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-emerald-600 shrink-0"
                      />
                      <span>
                        {isUrdu
                          ? 'میں حلفاً تصدیق کرتا/کرتی ہوں کہ فارم میں درج تمام شناختی، علاقائی و پیشہ ورانہ کوائف بالکل درست ہیں اور میں مندرجہ بالا حلف نامہ کی تمام قانونی شرائط کا پابند ہوں گا/گی۔'
                          : 'I solemnly affirm on oath that all submitted particulars are true and I agree to be legally bound by the attached Sworn Halaf Nama.'}
                      </span>
                    </label>
                  </div>

                  {regAccountType === 'normal' ? (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-[11px] text-emerald-900 dark:text-emerald-200 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>
                        {isUrdu
                          ? 'نارمل یوزر کا حساب وینڈر پیکج سے الگ ہوتا ہے: آپ دستاویز پُر کر کے فی ٹرانزیکشن ادائیگی کریں گے تب پرنٹ ملے گا۔'
                          : 'Normal User accounts operate on a separate Per-Transaction billing model: fill your form and pay per transaction to unlock Print.'}
                      </span>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-amber-50 dark:bg-slate-950 border border-amber-200 dark:border-slate-800 text-[11px] text-amber-900 dark:text-slate-300 flex items-start gap-2">
                      <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>
                        {isUrdu
                          ? 'نوٹ: وینڈر رجسٹریشن اور حلف نامہ جمع کروانے کے بعد آپ کا اکاؤنٹ Pending رہے گا جب تک ایڈمنسٹریشن تصدیق اور پیکج تفویض نہ کرے۔'
                          : 'Notice: Upon submission with signed Halaf Nama, your vendor account enters PENDING status until Admin review and package provisioning.'}
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={regBusy}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors shadow-xs inline-flex items-center justify-center gap-2 disabled:opacity-60 ${
                      regAccountType === 'normal'
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                    }`}
                  >
                    {regBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>
                      {regAccountType === 'normal'
                        ? isUrdu
                          ? 'نارمل یوزر رجسٹریشن و حلف نامہ جمع کروائیں'
                          : 'Submit Normal User Registration & Halaf Nama'
                        : isUrdu
                        ? 'وینڈر رجسٹریشن و حلف نامہ جمع کروائیں'
                        : 'Submit Vendor Registration & Halaf Nama'}
                    </span>
                  </button>

                  {onSwitchToLogin && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 dark:text-slate-400">
                        {isUrdu ? 'پہلے سے اکاؤنٹ موجود ہے؟' : 'Already have an account?'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onCloseRegister();
                          onSwitchToLogin();
                        }}
                        className="font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                      >
                        {isUrdu ? 'لاگ اِن کریں' : 'Sign In Instead →'}
                      </button>
                    </div>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <HalafNamaPreviewModal
        isOpen={halafPreviewOpen}
        onClose={() => setHalafPreviewOpen(false)}
        lang={lang}
        deponent={
          regSuccessUser
            ? {
                fullName: regSuccessUser.full_name,
                fatherOrHusbandName: regSuccessUser.father_or_husband_name,
                cnic: regSuccessUser.cnic,
                email: regSuccessUser.email,
                mobile: regSuccessUser.mobile,
                whatsappNumber: regSuccessUser.whatsapp_number,
                role: regSuccessUser.role === 'normal' ? 'normal' : 'vendor',
                businessName: regSuccessUser.business_name,
                professionalDesignation: regSuccessUser.professional_designation,
                licenseNumber: regSuccessUser.license_number,
                courtOrTehsilOffice: regSuccessUser.court_or_tehsil_office,
                province: regSuccessUser.province,
                district: regSuccessUser.district,
                tehsil: regSuccessUser.tehsil,
                city: regSuccessUser.city,
                address: regSuccessUser.address,
                userCategory: regSuccessUser.user_category,
                intendedUse: regSuccessUser.intended_use,
                signedName: regSuccessUser.affidavit?.signed_name || regSuccessUser.full_name,
              }
            : currentRegDeponent
        }
        affidavit={
          regSuccessUser?.affidavit || {
            accepted: regHalafAccepted,
            signed_name: regHalafSignature || regFullName,
            signed_at: new Date().toISOString(),
            affidavit_text: buildBilingualHalafNamaText(currentRegDeponent),
            cnic: regCnic,
            father_or_husband_name: regFatherName,
            attachment_name: regHalafAttachmentName || undefined,
            attachment_data: regHalafAttachmentData || undefined,
          }
        }
      />

      <UserProfilePrintModal
        isOpen={regProfilePrintOpen}
        onClose={() => setRegProfilePrintOpen(false)}
        user={regSuccessUser}
        lang={lang}
      />

      {/* 3. TERMS OF SERVICE MODAL */}
      {termsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden text-gray-900 dark:text-white ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
            <div className="p-5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-base text-gray-900 dark:text-white font-serif">
                {isUrdu ? 'شرائط و ضوابط (Terms of Service)' : 'Terms of Service'}
              </h3>
              <button onClick={onCloseTerms} className="text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs text-gray-700 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-amber-700 dark:text-amber-400">
                Mujahid Ayub Enterprises Governance & Vendor Terms:
              </p>
              <p>
                1. Only approved and active vendors are permitted to access ready-made legal forms and draft generation features.
              </p>
              <p>
                2. Every vendor is assigned a unique, immutable vendor-wise serial sequence (e.g. V001-000001). Serial numbers once generated cannot be re-assigned or re-used.
              </p>
              <p>
                3. The portal reserves the right to suspend or revoke access for any vendor violating terms or engaging in unauthorized document duplication.
              </p>
            </div>
            <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 text-right">
              <button
                onClick={onCloseTerms}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-600 shadow-xs"
              >
                {isUrdu ? 'سمجھ آگیا (Close)' : 'I Understand'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. PRIVACY POLICY MODAL */}
      {privacyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden text-gray-900 dark:text-white ${isUrdu ? 'font-urdu' : 'font-sans'}`}>
            <div className="p-5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="font-bold text-base text-gray-900 dark:text-white font-serif">
                {isUrdu ? 'پرائیویسی پالیسی (Privacy Policy)' : 'Privacy Policy & Data Security'}
              </h3>
              <button onClick={onClosePrivacy} className="text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-xs text-gray-700 dark:text-slate-300 leading-relaxed">
              <p className="font-semibold text-emerald-700 dark:text-emerald-400">
                Row Level Security & Confidentiality:
              </p>
              <p>
                1. Strict Row Level Security (RLS) ensures that a vendor can never view, query, or download another vendor’s draft documents or private party details.
              </p>
              <p>
                2. Super Admin maintains activity logs of all account approvals, package assignments, and administrative configurations for compliance audit trails.
              </p>
            </div>
            <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 text-right">
              <button
                onClick={onClosePrivacy}
                className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-600 shadow-xs"
              >
                {isUrdu ? 'بند کریں (Close)' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
