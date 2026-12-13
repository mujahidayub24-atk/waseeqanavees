import React, { useEffect, useState } from 'react';
import { PortalSettings, User, AdminRoleType } from '../../types';
import { StorageService, DEFAULT_ROLE_PERMISSIONS, todayIsoDate } from '../../services/storage';
import { authorizedFetch } from '../../services/apiAuth';
import { signInWithGooglePopup, sendFirebasePasswordReset } from '../../firebase';
import {
  FirebaseSync,
  FirestoreOverviewReport,
} from '../../services/firebaseSync';
import { PersistentVault, VaultCheckpoint, APP_DATA_SCHEMA_VERSION } from '../../services/persistentVault';
import { restoreAndMergeFromCloudNow, runFullCloudBackupNow } from '../../services/cloudVaultOrchestrator';
import { TypographySettingsPanel } from '../TypographySettingsPanel';
import {
  Save,
  Check,
  CheckCircle2,
  Settings,
  Palette,
  FileText,
  UserPlus,
  RefreshCw,
  Bell,
  Shield,
  Lock,
  KeyRound,
  AlertTriangle,
  Database,
  Download,
  Upload,
  Cloud,
  CloudUpload,
  History,
  Loader2,
  HardDrive,
  ExternalLink,
  Eye,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  FolderOpen,
  UserCheck,
  Users,
  EyeOff,
  Building2,
  Mail,
  Globe,
  CreditCard,
  Send,
} from 'lucide-react';

export type SettingsSection =
  | 'general'
  | 'role_admin'
  | 'role_vendors'
  | 'role_users'
  | 'role_visitors'
  | 'appearance'
  | 'document_defaults'
  | 'registration'
  | 'subscription_rules'
  | 'notifications_prefs'
  | 'security'
  | 'backup';

interface AdminSettingsTabProps {
  currentUser: User;
  settings: PortalSettings;
  lang: 'ur' | 'en';
  canWrite: boolean;
  onUpdateSettings: (newSettings: PortalSettings) => void;
  onRefreshAll: () => void;
  requestedSection?: { section: SettingsSection; nonce: number } | null;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  currentUser,
  settings,
  lang,
  canWrite,
  onUpdateSettings,
  onRefreshAll,
  requestedSection,
}) => {
  const isUrdu = lang === 'ur';
  const [section, setSection] = useState<SettingsSection>(requestedSection?.section || 'general');
  useEffect(() => {
    if (requestedSection?.section) {
      setSection(requestedSection.section);
    }
  }, [requestedSection?.section, requestedSection?.nonce]);
  const [formState, setFormState] = useState<PortalSettings>(() => ({
    ...settings,
    role_access: settings.role_access || StorageService.getRoleAccessSettings(),
  }));
  useEffect(() => {
    setFormState({
      ...settings,
      role_access: settings.role_access || StorageService.getRoleAccessSettings(),
    });
  }, [settings]);
  const [savedBanner, setSavedBanner] = useState(false);

  // Security actions state
  const [passBusy, setPassBusy] = useState(false);
  const [passMsg, setPassMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [csrfToken, setCsrfToken] = useState(() => StorageService.getCsrfToken());
  const [loginAttempts, setLoginAttempts] = useState(() => StorageService.getLoginAttempts());

  // Live production diagnostics (SMTP, Payment Gateways, Persistent Storage)
  const [diagLoading, setDiagLoading] = useState(false);
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    host: string | null;
    port: number;
    from: string;
  } | null>(null);
  const [gatewayStatus, setGatewayStatus] = useState<{
    jazzcashConfigured: boolean;
    easypaisaConfigured: boolean;
    webhookSecretConfigured: boolean;
    appUrl: string | null;
  } | null>(null);
  const [storageMode, setStorageMode] = useState<'custom_env' | 'workspace_data' | 'tmpdir' | null>(null);
  const [testEmailTo, setTestEmailTo] = useState(
    () => currentUser.email || settings.contact_email || ''
  );
  const [testEmailBusy, setTestEmailBusy] = useState(false);
  const [testEmailResult, setTestEmailResult] = useState<{ ok: boolean; text: string } | null>(null);

  // Full Database Backup, Cloud Vault & Checkpoints state
  const [pendingRestoreRaw, setPendingRestoreRaw] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [pendingRestoreInfo, setPendingRestoreInfo] = useState<{
    filename: string;
    exportedAt?: string;
    counts: { label: string; count: number }[];
  } | null>(null);
  const [restoreFeedback, setRestoreFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [protectionPrefs, setProtectionPrefs] = useState(() => StorageService.getDataProtectionPrefs());
  const [fbAuthStatus, setFbAuthStatus] = useState(() => FirebaseSync.getFirebaseAuthStatus());
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudMsg, setCloudMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkpoints, setCheckpoints] = useState<VaultCheckpoint[]>([]);
  const [fsReport, setFsReport] = useState<FirestoreOverviewReport | null>(null);
  const [fsLoading, setFsLoading] = useState(false);
  const [fsExpandedCol, setFsExpandedCol] = useState<string | null>('portal_config');
  const [vaultOverview, setVaultOverview] = useState<{
    indexedDbAvailable: boolean;
    mirroredKeyCount: number;
    checkpointCount: number;
    lastMirroredAt: string | null;
    schemaVersion: string;
  }>({
    indexedDbAvailable: true,
    mirroredKeyCount: 0,
    checkpointCount: 0,
    lastMirroredAt: null,
    schemaVersion: APP_DATA_SCHEMA_VERSION,
  });

  const handleInspectFirestore = async () => {
    setFsLoading(true);
    try {
      const report = await FirebaseSync.inspectFirestoreOverview();
      setFsReport(report);
      setFbAuthStatus(FirebaseSync.getFirebaseAuthStatus());
    } finally {
      setFsLoading(false);
    }
  };

  const refreshVaultPanel = async () => {
    setFbAuthStatus(FirebaseSync.getFirebaseAuthStatus());
    setProtectionPrefs(StorageService.getDataProtectionPrefs());
    const [cps, ov] = await Promise.all([
      PersistentVault.listCheckpoints(),
      PersistentVault.getVaultOverview(),
    ]);
    setCheckpoints(cps);
    setVaultOverview(ov);
  };

  const refreshLiveDiagnostics = async () => {
    setDiagLoading(true);
    try {
      const [emailRes, gwRes, statsRes] = await Promise.all([
        authorizedFetch('/api/notifications/email-status').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        authorizedFetch('/api/payments/gateway-status').then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/portal-stats').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);
      if (emailRes && typeof emailRes === 'object') {
        setEmailStatus(emailRes);
      }
      if (gwRes && typeof gwRes === 'object') {
        setGatewayStatus(gwRes);
      }
      if (statsRes && typeof statsRes.storageMode === 'string') {
        setStorageMode(statsRes.storageMode as 'custom_env' | 'workspace_data' | 'tmpdir');
      }
    } finally {
      setDiagLoading(false);
    }
  };

  useEffect(() => {
    if (section === 'backup' || section === 'security') {
      refreshVaultPanel().catch(() => {});
    }
    if (section === 'backup') {
      handleInspectFirestore().catch(() => {});
    }
    if (
      section === 'general' ||
      section === 'role_users' ||
      section === 'notifications_prefs' ||
      section === 'security'
    ) {
      refreshLiveDiagnostics().catch(() => {});
    }
  }, [section]);

  const handleToggleAutoCloudSync = (enabled: boolean) => {
    const next = StorageService.saveDataProtectionPrefs({ auto_cloud_sync_enabled: enabled });
    setProtectionPrefs(next);
  };

  const handleConnectGoogleCloud = async () => {
    setCloudMsg(null);
    setCloudBusy(true);
    try {
      const fbUser = await signInWithGooglePopup();
      await FirebaseSync.ensureUserProfile(fbUser, currentUser).catch(() => {});
      setFbAuthStatus(FirebaseSync.getFirebaseAuthStatus());
      const pullRes = await restoreAndMergeFromCloudNow(currentUser);
      const pushRes = await runFullCloudBackupNow(currentUser);
      onRefreshAll();
      await refreshVaultPanel();
      await handleInspectFirestore();
      if (pushRes.ok) {
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `گوگل کلاؤڈ منسلک ہو گیا! کلاؤڈ سے ${pullRes.mergedRecords} ریکارڈز ضم کیے گئے اور ${pushRes.syncedDocs} دستاویزات + ${pushRes.syncedShards} بیک اپ شارڈز محفوظ ہو گئے۔`
            : `Google Cloud connected! Merged ${pullRes.mergedRecords} cloud records and backed up ${pushRes.syncedDocs} deeds + ${pushRes.syncedShards} vault shards.`,
        });
      } else {
        setCloudMsg({ ok: false, text: pushRes.error || 'Sync failed.' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setCloudMsg({ ok: false, text: msg });
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const handlePushAllToCloudNow = async () => {
    setCloudMsg(null);
    setCloudBusy(true);
    try {
      const res = await runFullCloudBackupNow(currentUser);
      await refreshVaultPanel();
      await handleInspectFirestore();
      if (res.ok) {
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `تمام ڈیٹا (${res.syncedDocs} دستاویزات، ${res.syncedClients} کلائنٹس، ${res.syncedShards} کلاؤڈ والٹ شارڈز) فائربیس کلاؤڈ میں محفوظ ہو گیا!`
            : `Full workspace backed up to Cloud (${res.syncedDocs} deeds, ${res.syncedClients} clients, ${res.syncedShards} vault shards).`,
        });
      } else {
        setCloudMsg({
          ok: false,
          text:
            res.error === 'GOOGLE_AUTH_REQUIRED'
              ? isUrdu
                ? 'کلاؤڈ بیک اپ کے لیے پہلے اوپر "گوگل اکاؤنٹ منسلک کریں" بٹن دبائیں۔'
                : 'Please connect your Google account first to sync with Cloud Vault.'
              : res.error || 'Cloud backup failed.',
        });
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const handlePullMergeFromCloudNow = async () => {
    setCloudMsg(null);
    setCloudBusy(true);
    try {
      const res = await restoreAndMergeFromCloudNow(currentUser);
      onRefreshAll();
      setFormState(StorageService.getSettings());
      onUpdateSettings(StorageService.getSettings());
      await refreshVaultPanel();
      await handleInspectFirestore();
      if (res.ok) {
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `کلاؤڈ سے ${res.mergedSections} سیکشنز اور ${res.mergedRecords} اضافی ریکارڈز بحال و ضم کر دیے گئے!`
            : `Merged ${res.mergedSections} cloud sections (${res.mergedRecords} new records restored without overwriting local data).`,
        });
      } else {
        setCloudMsg({
          ok: false,
          text:
            res.error === 'GOOGLE_AUTH_REQUIRED'
              ? isUrdu
                ? 'کلاؤڈ سے ڈیٹا لانے کے لیے پہلے گوگل اکاؤنٹ منسلک کریں۔'
                : 'Connect Google account first to restore from Cloud Vault.'
              : res.error || 'Cloud restore failed.',
        });
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const handleCreateManualCheckpoint = async () => {
    setCloudBusy(true);
    try {
      await PersistentVault.createCheckpoint(
        isUrdu ? `دستی بیک اپ (${new Date().toLocaleTimeString()})` : undefined,
        'manual'
      );
      await refreshVaultPanel();
      setCloudMsg({
        ok: true,
        text: isUrdu
          ? 'لوکل محفوظ چیک پوائنٹ (IndexedDB Snapshot) فوری طور پر محفوظ کر لیا گیا!'
          : 'Local IndexedDB recovery checkpoint saved!',
      });
    } finally {
      setCloudBusy(false);
    }
  };

  const handleRestoreCheckpoint = async (cpId: string) => {
    setCloudBusy(true);
    try {
      const res = await PersistentVault.restoreCheckpoint(cpId, 'merge');
      if (res.success) {
        onRefreshAll();
        setFormState(StorageService.getSettings());
        onUpdateSettings(StorageService.getSettings());
        await refreshVaultPanel();
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `چیک پوائنٹ بحال ہو گیا (${res.restoredKeys} سیکشنز، ${res.mergedRecords} ریکارڈز شامل کیے گئے)۔`
            : `Checkpoint merged cleanly (${res.restoredKeys} sections checked, ${res.mergedRecords} records restored).`,
        });
      }
    } finally {
      setCloudBusy(false);
    }
  };

  const handleDownloadJsonBackup = async () => {
    const localRaw = StorageService.exportFullDatabaseBackup();
    let combinedPayload: Record<string, unknown>;
    try {
      combinedPayload = JSON.parse(localRaw) as Record<string, unknown>;
    } catch {
      combinedPayload = { exported_at: new Date().toISOString(), data: {} };
    }

    let serverIncluded = false;
    try {
      const resp = await authorizedFetch('/api/admin/server-backup');
      if (resp.ok) {
        const srv = (await resp.json()) as { ok?: boolean; data?: unknown };
        if (srv?.ok && srv.data) {
          combinedPayload.server_data = srv.data;
          serverIncluded = true;
        }
      }
    } catch {
      // proceed cleanly with local database export if server fetch is unavailable
    }

    const json = JSON.stringify(combinedPayload, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DeedWriter_Full_Backup_${todayIsoDate()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setRestoreFeedback({
      ok: true,
      text: isUrdu
        ? `مکمل بیک اپ فائل ڈاؤن لوڈ ہو گئی (${serverIncluded ? 'پورٹل + سرور ڈیٹا شامل' : 'لوکل پورٹل ڈیٹا'})۔`
        : `Complete JSON backup downloaded (${serverIncluded ? 'Portal + Server data included' : 'Portal data exported'}).`,
    });
  };

  const handleSelectRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setRestoreFeedback(null);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      try {
        const parsed = JSON.parse(text);
        const payload = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
        if (!payload || typeof payload !== 'object') {
          throw new Error('INVALID_FORMAT');
        }
        const srvData = parsed?.server_data && typeof parsed.server_data === 'object' ? parsed.server_data : null;
        const counts = [
          { label: isUrdu ? 'صارفین و وینڈرز' : 'Users & Vendors', count: Array.isArray(payload.users) ? payload.users.length : 0 },
          { label: isUrdu ? 'زمرے' : 'Categories', count: Array.isArray(payload.categories) ? payload.categories.length : 0 },
          { label: isUrdu ? 'ٹیمپلیٹس' : 'Templates', count: Array.isArray(payload.templates) ? payload.templates.length : 0 },
          { label: isUrdu ? 'محفوظ دستاویزات' : 'Saved Deeds', count: Array.isArray(payload.documents) ? payload.documents.length : 0 },
          { label: isUrdu ? 'کلائنٹس' : 'Clients', count: Array.isArray(payload.clients) ? payload.clients.length : 0 },
          {
            label: isUrdu ? 'وثیقہ رجسٹر / بکنگز' : 'Register & Bookings',
            count:
              (Array.isArray(payload.waseeqa_register) ? payload.waseeqa_register.length : 0) +
              (srvData && Array.isArray(srvData.packageBookings) ? srvData.packageBookings.length : 0),
          },
        ];
        setPendingRestoreRaw(text);
        setPendingRestoreInfo({
          filename: file.name,
          exportedAt: typeof parsed?.exported_at === 'string' ? parsed.exported_at : undefined,
          counts,
        });
      } catch {
        setPendingRestoreRaw(null);
        setPendingRestoreInfo(null);
        setRestoreFeedback({
          ok: false,
          text: isUrdu
            ? 'منتخب کردہ فائل درست JSON بیک اپ نہیں ہے۔ براہ کرم DeedWriter کی بیک اپ فائل منتخب کریں۔'
            : 'Selected file is not a valid DeedWriter JSON backup.',
        });
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmRestoreBackup = async () => {
    if (!canWrite || !pendingRestoreRaw) return;
    const res = StorageService.importFullDatabaseBackup(pendingRestoreRaw, currentUser, {
      mode: restoreMode,
    });
    if (!res.success) {
      setRestoreFeedback({
        ok: false,
        text: res.error || (isUrdu ? 'بیک اپ ریسٹور ناکام رہا۔' : 'Backup restore failed.'),
      });
      return;
    }

    let serverRestoredNote = '';
    try {
      const parsed = JSON.parse(pendingRestoreRaw) as { server_data?: unknown };
      if (parsed?.server_data && typeof parsed.server_data === 'object') {
        const srvResp = await authorizedFetch('/api/admin/server-backup/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: restoreMode, data: parsed.server_data }),
        });
        if (srvResp.ok) {
          const srvJson = (await srvResp.json()) as {
            restoredCounts?: { packagesCatalog?: number; packageBookings?: number };
          };
          const bk = srvJson.restoredCounts?.packageBookings ?? 0;
          const pk = srvJson.restoredCounts?.packagesCatalog ?? 0;
          serverRestoredNote = isUrdu
            ? ` + سرور (${pk} پیکجز، ${bk} بکنگز)`
            : ` + Server (${pk} packages, ${bk} bookings)`;
        }
      }
    } catch {
      // client restore already succeeded
    }

    setPendingRestoreRaw(null);
    setPendingRestoreInfo(null);
    setFormState(StorageService.getSettings());
    onUpdateSettings(StorageService.getSettings());
    onRefreshAll();
    PersistentVault.mirrorAllFromLocalStorage().then(() => refreshVaultPanel()).catch(() => {});
    setRestoreFeedback({
      ok: true,
      text: isUrdu
        ? `مکمل ڈیٹا بیس (${restoreMode === 'merge' ? 'محفوظ ضم' : 'مکمل تبدیلی'}) کے ساتھ بحال ہو گیا! (${res.restoredCounts?.documents ?? 0} دستاویزات، ${res.restoredCounts?.templates ?? 0} ٹیمپلیٹس، ${res.restoredCounts?.users ?? 0} صارفین${serverRestoredNote})`
        : `Database restored (${restoreMode} mode)! (${res.restoredCounts?.documents ?? 0} deeds, ${res.restoredCounts?.templates ?? 0} templates, ${res.restoredCounts?.users ?? 0} users${serverRestoredNote})`,
    });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    const synced: PortalSettings = {
      ...formState,
      role_access: formState.role_access || StorageService.getRoleAccessSettings(),
      updated_at: new Date().toISOString(),
    };
    StorageService.saveSettings(synced, currentUser);
    const saved = StorageService.getSettings();
    setFormState(saved);
    onUpdateSettings(saved);
    onRefreshAll();
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3000);
  };

  const handleSendFirebasePasswordReset = async () => {
    if (!canWrite || passBusy) return;
    if (!currentUser.email) {
      setPassMsg({
        ok: false,
        text: isUrdu ? 'ایڈمن اکاؤنٹ میں ای میل موجود نہیں ہے۔' : 'Admin account has no email configured.',
      });
      return;
    }
    setPassBusy(true);
    setPassMsg(null);
    try {
      await sendFirebasePasswordReset(currentUser.email);
      setPassMsg({
        ok: true,
        text: isUrdu
          ? `${currentUser.email} پر فائربیس پاس ورڈ ری سیٹ لنک بھیج دیا گیا ہے۔ اپنا ان باکس/سپیم چیک کریں۔`
          : `Firebase password reset email sent to ${currentUser.email}. Check your inbox/spam folder.`,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to send reset email.';
      setPassMsg({ ok: false, text: msg });
    } finally {
      setPassBusy(false);
    }
  };

  const handleSendTestEmail = async () => {
    if (testEmailBusy) return;
    setTestEmailBusy(true);
    setTestEmailResult(null);
    try {
      const res = await authorizedFetch('/api/notifications/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: testEmailTo.trim() || currentUser.email || formState.contact_email,
          portalName: formState.portal_name,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.sent) {
        setTestEmailResult({
          ok: true,
          text: data.message || (isUrdu ? 'ٹیسٹ ای میل کامیابی سے بھیج دی گئی۔' : 'Test email dispatched successfully.'),
        });
      } else {
        setTestEmailResult({
          ok: false,
          text:
            data?.error ||
            data?.message ||
            (isUrdu ? 'SMTP سرور کنفیگر نہیں ہے یا ای میل بھیجنے میں مسئلہ آیا۔' : 'SMTP not configured or email dispatch failed.'),
        });
      }
    } catch (err: unknown) {
      setTestEmailResult({
        ok: false,
        text: err instanceof Error ? err.message : 'Network error testing SMTP.',
      });
    } finally {
      setTestEmailBusy(false);
    }
  };

  const handleRotateCsrf = () => {
    if (!canWrite) return;
    const res = StorageService.rotateCsrfToken(currentUser);
    if (res.success && res.token) {
      setCsrfToken(res.token);
      onRefreshAll();
    }
  };

  const handleUnlockEmail = (email: string) => {
    if (!canWrite) return;
    StorageService.resetLoginLockout(email, currentUser);
    setLoginAttempts(StorageService.getLoginAttempts());
    onRefreshAll();
  };

  const roleAccess = formState.role_access || StorageService.getRoleAccessSettings();

  const updateRoleAccessSection = <K extends keyof NonNullable<PortalSettings['role_access']>>(
    roleKey: K,
    patch: Partial<NonNullable<PortalSettings['role_access']>[K]>
  ) => {
    const base = formState.role_access || StorageService.getRoleAccessSettings();
    setFormState({
      ...formState,
      role_access: {
        ...base,
        [roleKey]: {
          ...base[roleKey],
          ...patch,
        },
      },
    });
  };

  const sections: Array<{ id: SettingsSection; labelEn: string; labelUr: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'general', labelEn: 'General', labelUr: 'عمومی ترتیبات', icon: Settings },
    { id: 'role_admin', labelEn: 'Admin Settings', labelUr: 'ایڈمن سیٹنگز', icon: Shield },
    { id: 'role_vendors', labelEn: 'Vendor Settings', labelUr: 'وینڈر سیٹنگز', icon: Building2 },
    { id: 'role_users', labelEn: 'User Settings', labelUr: 'یوزر سیٹنگز', icon: Users },
    { id: 'role_visitors', labelEn: 'Visitor Restrictions', labelUr: 'وزیٹر پابندیاں', icon: EyeOff },
    { id: 'appearance', labelEn: 'Font, Language & UI', labelUr: 'فونٹ، زبان و ظاہری شکل', icon: Palette },
    { id: 'document_defaults', labelEn: 'Document Defaults', labelUr: 'دستاویز ڈیفالٹس', icon: FileText },
    { id: 'registration', labelEn: 'Registration Rules', labelUr: 'رجسٹریشن قوانین', icon: UserPlus },
    { id: 'subscription_rules', labelEn: 'Subscription Rules', labelUr: 'سبسکرپشن قوانین', icon: RefreshCw },
    { id: 'notifications_prefs', labelEn: 'Notifications', labelUr: 'اطلاعات و الرٹس', icon: Bell },
    { id: 'backup', labelEn: 'Data & Cloud Backup', labelUr: 'ڈیٹا تحفظ و کلاؤڈ بیک اپ', icon: Cloud },
    { id: 'security', labelEn: 'Security & RBAC', labelUr: 'سیکیورٹی و رولز', icon: UserCheck },
  ];

  const lockedEntries = Object.entries(loginAttempts);

  return (
    <div className="space-y-4">
      {/* Section Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 flex items-center gap-1.5 overflow-x-auto text-xs">
        {sections.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              className={`px-3 py-2 rounded-lg font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                section === s.id ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{isUrdu ? s.labelUr : s.labelEn}</span>
            </button>
          );
        })}
      </div>

      {savedBanner && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700 text-emerald-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{isUrdu ? 'تمام پورٹل ترتیبات کامیابی سے محفوظ ہو گئیں!' : 'Settings saved and synchronized across the portal.'}</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5 text-xs">
        {/* 1. GENERAL */}
        {section === 'general' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'عمومی برانڈنگ و رابطے کی تفصیلات' : 'General Portal Branding & Contact Settings'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Portal Name (English) *</label>
                <input
                  type="text"
                  required
                  value={formState.portal_name}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      portal_name: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Portal Name (Urdu) *</label>
                <input
                  type="text"
                  required
                  dir="rtl"
                  value={formState.portal_name_ur}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      portal_name_ur: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Tagline (English)</label>
                <input
                  type="text"
                  value={formState.general?.tagline_en ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      general: { ...formState.general!, tagline_en: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Tagline (Urdu)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={formState.general?.tagline_ur ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      general: { ...formState.general!, tagline_ur: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Parent Company Name</label>
                <input
                  type="text"
                  value={formState.general?.company_name_en ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      general: { ...formState.general!, company_name_en: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Favicon URL</label>
                <input
                  type="text"
                  value={formState.general?.favicon_url ?? '/favicon.svg'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      general: { ...formState.general!, favicon_url: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={formState.contact_phone}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      contact_phone: e.target.value,
                    })
                  }
                  placeholder="+92 3XX XXXXXXX"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">WhatsApp Support Number</label>
                <input
                  type="text"
                  value={formState.contact_whatsapp ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      contact_whatsapp: e.target.value,
                    })
                  }
                  placeholder="+92 3XX XXXXXXX"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Contact Email</label>
                <input
                  type="email"
                  value={formState.contact_email}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      contact_email: e.target.value,
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Custom Production Domain</label>
                <input
                  type="text"
                  value={formState.general?.custom_domain ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      general: {
                        ...(formState.general || StorageService.getSettings().general!),
                        custom_domain: e.target.value,
                      },
                    })
                  }
                  placeholder="https://portal.yourdomain.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Primary Website URL</label>
                <input
                  type="text"
                  value={formState.general?.website_url ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      general: {
                        ...(formState.general || StorageService.getSettings().general!),
                        website_url: e.target.value,
                      },
                    })
                  }
                  placeholder="https://yourdomain.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            {/* Official Chamber Address & Direct Payment Accounts */}
            <div className="rounded-xl border border-emerald-800/60 bg-slate-950/70 p-4 space-y-4">
              <div>
                <h4 className="text-sm font-bold text-emerald-300">
                  {isUrdu
                    ? 'چیمبر کا اصل پتہ اور پیمنٹ اکاؤنٹس (JazzCash / Easypaisa / Bank IBAN)'
                    : 'Official Chamber Address & Direct Payment Accounts'}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'اپنا اصل دفتر/چیمبر پتہ اور رقم وصولی کے اکاؤنٹس یہاں اپ ڈیٹ کریں — یہ خودکار طور پر ادائیگی اور رابطہ سیکشن میں نظر آئیں گے۔'
                    : 'Update your real chamber address and JazzCash, Easypaisa, and Bank IBAN payout details in one place.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 block mb-1">
                    {isUrdu ? 'چیمبر / دفتر کا پتہ (انگریزی)' : 'Chamber / Office Address (English)'}
                  </label>
                  <input
                    type="text"
                    value={formState.general?.chamber_address_en ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        general: {
                          ...(formState.general || StorageService.getSettings().general!),
                          chamber_address_en: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g., Chamber No. 14, District Courts, Lahore"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">
                    {isUrdu ? 'چیمبر / دفتر کا پتہ (اردو)' : 'Chamber / Office Address (Urdu)'}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={formState.general?.chamber_address_ur ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        general: {
                          ...(formState.general || StorageService.getSettings().general!),
                          chamber_address_ur: e.target.value,
                        },
                      })
                    }
                    placeholder="مثلاً: چیمبر نمبر 14، ضلع کچہری، لاہور"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-300 block mb-1">
                    {isUrdu ? 'اکاؤنٹ ٹائٹل (Account Title)' : 'Account Holder Title'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.payment_account_title ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...(formState.normal_user_billing ||
                            StorageService.getSettings().normal_user_billing!),
                          payment_account_title: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g., Muhammad Ahmed / Legal Chamber"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">JazzCash Number</label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.jazzcash_number ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...(formState.normal_user_billing ||
                            StorageService.getSettings().normal_user_billing!),
                          jazzcash_number: e.target.value,
                        },
                      })
                    }
                    placeholder="0300-XXXXXXX"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Easypaisa Number</label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.easypaisa_number ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...(formState.normal_user_billing ||
                            StorageService.getSettings().normal_user_billing!),
                          easypaisa_number: e.target.value,
                        },
                      })
                    }
                    placeholder="0345-XXXXXXX"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 block mb-1">
                    {isUrdu ? 'بینک کا نام (Bank Name)' : 'Bank Name'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.bank_name ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...(formState.normal_user_billing ||
                            StorageService.getSettings().normal_user_billing!),
                          bank_name: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g., Meezan Bank / HBL / UBL"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">
                    {isUrdu ? 'بینک IBAN / اکاؤنٹ نمبر' : 'Bank IBAN / Account Number'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.bank_iban ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...(formState.normal_user_billing ||
                            StorageService.getSettings().normal_user_billing!),
                          bank_iban: e.target.value,
                        },
                      })
                    }
                    placeholder="PK00 MEZN 0000 0000 0000 0000"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Announcement Ticker (English)</label>
                <input
                  type="text"
                  value={formState.announcement_text}
                  onChange={(e) => setFormState({ ...formState, announcement_text: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Announcement Ticker (Urdu)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={formState.announcement_text_ur}
                  onChange={(e) => setFormState({ ...formState, announcement_text_ur: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formState.announcement_active}
                onChange={(e) => setFormState({ ...formState, announcement_active: e.target.checked })}
                className="w-4 h-4 rounded text-amber-500"
              />
              <span className="text-slate-200">Show announcement banner on portal homepage</span>
            </label>

            {/* Production Launch Readiness Checklist */}
            {(() => {
              const hasRealPhone =
                Boolean((formState.contact_phone || '').trim() || (formState.contact_whatsapp || '').trim()) &&
                !(formState.contact_phone || '').includes('1234567') &&
                !(formState.contact_whatsapp || '').includes('1234567');
              const billing = formState.normal_user_billing;
              const hasRealPayout =
                Boolean(
                  (billing?.jazzcash_number || '').trim() ||
                    (billing?.easypaisa_number || '').trim() ||
                    (billing?.bank_iban || '').trim() ||
                    (billing?.payment_account_number || '').trim()
                ) &&
                !(billing?.payment_account_number || '').includes('1234567');
              const hasDomain = Boolean(
                (formState.general?.custom_domain || '').trim() ||
                  (formState.general?.website_url || '').trim()
              );
              const smtpOk = Boolean(emailStatus?.configured);
              const gatewayOk = Boolean(
                gatewayStatus?.jazzcashConfigured || gatewayStatus?.easypaisaConfigured
              );
              const storagePermanent = storageMode === 'custom_env' || storageMode === 'workspace_data';

              const checklist = [
                {
                  id: 'contact',
                  ok: hasRealPhone,
                  title: isUrdu ? 'حقیقی فون / واٹس ایپ نمبر' : 'Real Contact Phone / WhatsApp',
                  detail: hasRealPhone
                    ? `${formState.contact_phone || formState.contact_whatsapp}`
                    : isUrdu
                    ? 'کوئی حقیقی رابطہ یا واٹس ایپ نمبر ابھی محفوظ نہیں ہے'
                    : 'Enter your official phone and WhatsApp support numbers above and Save.',
                },
                {
                  id: 'payout',
                  ok: hasRealPayout,
                  title: isUrdu ? 'ادائیگی وصولی اکاؤنٹس (JazzCash / Easypaisa / Bank IBAN)' : 'Real Payout Accounts (JazzCash / Easypaisa / Bank IBAN)',
                  detail: hasRealPayout
                    ? isUrdu
                      ? 'کم از کم ایک حقیقی وصولی اکاؤنٹ محفوظ ہے'
                      : 'At least one structured payout account is configured'
                    : isUrdu
                    ? 'یوزر سیٹنگز میں جا کر حقیقی JazzCash / Easypaisa / IBAN درج کریں'
                    : 'Open User Settings to enter your real JazzCash, Easypaisa, or Bank IBAN.',
                  jumpTo: 'role_users' as SettingsSection,
                },
                {
                  id: 'domain',
                  ok: hasDomain,
                  title: isUrdu ? 'پروڈکشن ویب سائٹ / کسٹم ڈومین' : 'Production Website / Custom Domain',
                  detail: hasDomain
                    ? formState.general?.custom_domain || formState.general?.website_url || ''
                    : isUrdu
                    ? 'اپنی لائیو ڈومین (مثلاً portal.yourdomain.com) اوپر درج کریں'
                    : 'Configure Custom Production Domain or Website URL above.',
                },
                {
                  id: 'smtp',
                  ok: smtpOk,
                  title: isUrdu ? 'لائیو SMTP ای میل ڈسپیچ' : 'Live Server SMTP Email Delivery',
                  detail: smtpOk
                    ? `${emailStatus?.host}:${emailStatus?.port}`
                    : isUrdu
                    ? 'سرور سیکرٹس میں SMTP_HOST, SMTP_USER, SMTP_PASS شامل کریں (Notifications ٹیب میں ٹیسٹ کریں)'
                    : 'Configure SMTP_HOST, SMTP_USER, SMTP_PASS in Secrets and run Test Email in Notifications.',
                  jumpTo: 'notifications_prefs' as SettingsSection,
                },
                {
                  id: 'gateway',
                  ok: gatewayOk,
                  title: isUrdu ? 'آٹو میٹڈ پیمنٹ گیٹ وے (JazzCash / Easypaisa)' : 'Automated Payment Gateway Keys',
                  detail: gatewayOk
                    ? [
                        gatewayStatus?.jazzcashConfigured ? 'JazzCash Ready' : '',
                        gatewayStatus?.easypaisaConfigured ? 'Easypaisa Ready' : '',
                        gatewayStatus?.webhookSecretConfigured ? 'HMAC Secret Ready' : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : isUrdu
                    ? 'مرچنٹ کیز کے بغیر دستی TID تصدیق فعال ہے؛ آٹو چیک آؤٹ کے لیے مرچنٹ سیکرٹس شامل کریں'
                    : 'Manual TID mode active; add JAZZCASH_* / EASYPAISA_* + PAYMENT_WEBHOOK_SECRET for auto checkout.',
                  jumpTo: 'role_users' as SettingsSection,
                },
                {
                  id: 'storage',
                  ok: storagePermanent,
                  title: isUrdu ? 'مستقل سرور ڈیٹا اسٹوریج (QR Print & Stats)' : 'Permanent Server Storage (QR Print & Visitor Stats)',
                  detail: storageMode
                    ? `Active storage mode: ${storageMode} (+ Firestore cloud rehydration)`
                    : 'Checking server storage status...',
                },
                {
                  id: 'firebase_auth',
                  ok: true,
                  title: isUrdu ? 'فائربیس ای میل/پاس ورڈ اور گوگل لاگ اِن' : 'Firebase Email/Password & Google Auth',
                  detail: isUrdu
                    ? 'لاگ اِن سسٹم فائربیس پر منتقل ہو چکا ہے؛ یقینی بنائیں Firebase Console میں Email/Password آن ہے'
                    : 'Demo passwords removed; confirm Email/Password provider is enabled in Firebase Console -> Authentication.',
                },
              ];

              return (
                <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2 font-bold text-white">
                      <Globe className="w-4 h-4 text-emerald-400" />
                      <span>
                        {isUrdu ? 'پروڈکشن لانچ ریڈینیس چیک لسٹ' : 'Production Launch Readiness Checklist'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => refreshLiveDiagnostics()}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] inline-flex items-center gap-1"
                    >
                      <RefreshCw className={`w-3 h-3 ${diagLoading ? 'animate-spin' : ''}`} />
                      <span>{isUrdu ? 'ریفریش' : 'Refresh'}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {checklist.map((item) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-lg border flex items-start justify-between gap-2 ${
                          item.ok
                            ? 'bg-emerald-950/30 border-emerald-800/60'
                            : 'bg-amber-950/30 border-amber-800/60'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          {item.ok ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0">
                            <div className="font-bold text-slate-100 truncate">{item.title}</div>
                            <div className="text-[11px] text-slate-400 mt-0.5 break-words">{item.detail}</div>
                          </div>
                        </div>
                        {item.jumpTo && (
                          <button
                            type="button"
                            onClick={() => setSection(item.jumpTo!)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 text-[10px] font-bold shrink-0"
                          >
                            {isUrdu ? 'کھولیں' : 'Configure'}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* 2. LANGUAGE & APPEARANCE */}
        {section === 'appearance' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'زبان، فونٹ اور بینر/لوگو یکسانیت' : 'Language, Typography & Banner Sizing'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Default Portal Language</label>
                <select
                  value={formState.appearance?.default_language ?? 'ur'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      appearance: { ...formState.appearance!, default_language: e.target.value as 'ur' | 'en' },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                >
                  <option value="ur">Urdu (RTL · Jameel Noori Nastaleeq)</option>
                  <option value="en">English (LTR · Plus Jakarta Sans)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Color Theme Preset</label>
                <select
                  value={formState.appearance?.color_theme ?? 'emerald'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      appearance: {
                        ...formState.appearance!,
                        color_theme: e.target.value,
                      },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                >
                  <option value="emerald">Emerald & Slate</option>
                  <option value="amber">Amber Gold</option>
                  <option value="slate">Executive Slate</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Banner Min-Height (px, Uniform Urdu & English)</label>
                <input
                  type="number"
                  min={56}
                  max={220}
                  value={formState.appearance?.banner_height_px ?? 88}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      appearance: { ...formState.appearance!, banner_height_px: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Logo Size (px, Locked Square Aspect)</label>
                <input
                  type="number"
                  min={28}
                  max={72}
                  value={formState.appearance?.logo_size_px ?? 40}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      appearance: { ...formState.appearance!, logo_size_px: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <h4 className="text-sm font-bold text-white">
                {isUrdu
                  ? 'پورے پورٹل کے لیے یکساں فونٹ اور ٹائپوگرافی سیٹنگز'
                  : 'Global Portal Font & Typography Settings'}
              </h4>
              <TypographySettingsPanel
                lang={lang}
                variant="admin"
                portalDefaultMinPx={formState.appearance?.min_font_size_px}
                onSaved={(minPx) => {
                  const nextSettings: PortalSettings = {
                    ...formState,
                    appearance: {
                      ...(formState.appearance || {
                        default_language: 'ur',
                        default_direction: 'rtl',
                        urdu_font: 'Jameel Noori Nastaleeq',
                        english_font: 'Plus Jakarta Sans',
                        color_theme: 'emerald',
                        banner_height_px: 88,
                        logo_size_px: 40,
                        sidebar_compact: false,
                      }),
                      urdu_font: 'Jameel Noori Nastaleeq',
                      min_font_size_px: minPx,
                      enforce_english_digits: true,
                    },
                  };
                  setFormState(nextSettings);
                  if (canWrite) {
                    StorageService.saveSettings(nextSettings);
                    onUpdateSettings(nextSettings);
                  }
                }}
              />
            </div>
          </div>
        )}

        {/* 3. DOCUMENT DEFAULTS */}
        {section === 'document_defaults' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'دستاویز پرنٹنگ، مارجنز اور واٹر مارک' : 'Legal Document Page Setup & Serial Defaults'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Default Page Size</label>
                <select
                  value={formState.document_defaults?.page_size ?? 'legal'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: {
                        ...formState.document_defaults!,
                        page_size: e.target.value as 'a4' | 'legal',
                      },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                >
                  <option value="legal">Legal Stamp Paper (8.5 × 14 in)</option>
                  <option value="a4">A4 Standard (210 × 297 mm)</option>
                </select>
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Serial Number Prefix</label>
                <input
                  type="text"
                  value={formState.document_defaults?.serial_prefix ?? 'V'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: { ...formState.document_defaults!, serial_prefix: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Date Format</label>
                <select
                  value={formState.document_defaults?.date_format ?? 'YYYY-MM-DD'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: {
                        ...formState.document_defaults!,
                        date_format: e.target.value as 'YYYY-MM-DD' | 'DD/MM/YYYY',
                      },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(['margin_top_mm', 'margin_bottom_mm', 'margin_left_mm', 'margin_right_mm'] as const).map((key) => (
                <div key={key}>
                  <label className="text-slate-300 block mb-1 uppercase font-mono text-[10px]">
                    {key.replace(/_/g, ' ')}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={formState.document_defaults?.[key] ?? 18}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        document_defaults: { ...formState.document_defaults!, [key]: Number(e.target.value) },
                      })
                    }
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white font-mono"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Default Letterhead Title</label>
                <input
                  type="text"
                  value={formState.document_defaults?.letterhead_title ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: { ...formState.document_defaults!, letterhead_title: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Default Footer Text</label>
                <input
                  type="text"
                  value={formState.document_defaults?.footer_text ?? ''}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: { ...formState.document_defaults!, footer_text: e.target.value },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.document_defaults?.show_watermark ?? true}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: { ...formState.document_defaults!, show_watermark: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>Include official document watermark</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.document_defaults?.show_letterhead ?? true}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      document_defaults: { ...formState.document_defaults!, show_letterhead: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>Show official chamber letterhead by default</span>
              </label>
            </div>
          </div>
        )}

        {/* 4. REGISTRATION RULES */}
        {section === 'registration' && (
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'وینڈر رجسٹریشن کے قواعد' : 'Vendor Registration & Duplicate Protection'}
            </h3>
            {(
              [
                { key: 'allow_public_registration', label: 'Enable public self-registration for new vendors' },
                { key: 'require_manual_approval', label: 'Require manual Admin approval before vendor login (Pending state)' },
                { key: 'prevent_duplicate_email_mobile', label: 'Enforce unique email & mobile protection across all accounts' },
                { key: 'require_address', label: 'Require Business Address on public registration' },
                { key: 'require_city', label: 'Require City field on public registration' },
                { key: 'require_cnic', label: 'Require CNIC number on public registration' },
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formState.registration?.[item.key])}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      registration: { ...formState.registration!, [item.key]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span className="text-slate-200">{item.label}</span>
              </label>
            ))}
          </div>
        )}

        {/* 5. SUBSCRIPTION RULES */}
        {section === 'subscription_rules' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'پیکج میعاد اور تجدید کے ضوابط' : 'Subscription Lifecycle & Expiry Governance'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Primary Reminder Day Before Expiry</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={formState.subscription_rules?.expiry_reminder_days?.[0] ?? 7}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      subscription_rules: {
                        ...formState.subscription_rules!,
                        expiry_reminder_days: [Math.max(1, Number(e.target.value) || 7), 3, 0],
                      },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Grace Period (Days)</label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={formState.subscription_rules?.grace_period_days ?? 0}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      subscription_rules: {
                        ...formState.subscription_rules!,
                        grace_period_days: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Active Renewal Start Rule</label>
                <select
                  value={formState.subscription_rules?.renewal_rule ?? 'extend_after_expiry'}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      subscription_rules: {
                        ...formState.subscription_rules!,
                        renewal_rule: e.target.value as 'extend_after_expiry' | 'start_from_approval',
                      },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                >
                  <option value="extend_after_expiry">Extend after current expiry</option>
                  <option value="start_from_approval">Start from approval date</option>
                </select>
              </div>
            </div>
            {(
              [
                { key: 'enforce_document_limit', label: 'Enforce package document generation quota limit' },
                { key: 'enforce_package_template_access', label: 'Restrict templates & categories strictly by package permissions' },
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formState.subscription_rules?.[item.key])}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      subscription_rules: { ...formState.subscription_rules!, [item.key]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span className="text-slate-200">{item.label}</span>
              </label>
            ))}

            {/* Normal User Pay-Per-Transaction Settings */}
            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white font-serif">
                    {isUrdu
                      ? 'نارمل یوزر فی ٹرانزیکشن ادائیگی و پرنٹ ضوابط'
                      : 'Normal User Pay-Per-Transaction Print Billing'}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isUrdu
                      ? 'عام صارفین پیکج کے بجائے ہر دستاویز کے پرنٹ سے پہلے فی ٹرانزیکشن فیس ادا کرتے ہیں۔'
                      : 'Normal users do not use subscription packages; they pay per transaction to unlock Print for each draft.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'فی ٹرانزیکشن فیس (PKR)' : 'Per-Transaction Fee (PKR)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formState.normal_user_billing?.per_transaction_fee_pkr ?? 250}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          per_transaction_fee_pkr: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'وصولی اکاؤنٹ کا نام' : 'Payment Account Title'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.payment_account_title ?? 'Mujahid Ayub Enterprises'}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          payment_account_title: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'JazzCash اکاؤنٹ نمبر' : 'JazzCash Number'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.jazzcash_number ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          jazzcash_number: e.target.value,
                        },
                      })
                    }
                    placeholder="03XX-XXXXXXX"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'Easypaisa اکاؤنٹ نمبر' : 'Easypaisa Number'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.easypaisa_number ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          easypaisa_number: e.target.value,
                        },
                      })
                    }
                    placeholder="03XX-XXXXXXX"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'بینک کا نام' : 'Bank Name'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.bank_name ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          bank_name: e.target.value,
                        },
                      })
                    }
                    placeholder="e.g. Meezan Bank / HBL"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'بینک اکاؤنٹ / IBAN نمبر' : 'Bank Account / IBAN'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.bank_iban ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          bank_iban: e.target.value,
                        },
                      })
                    }
                    placeholder="PKXXMEZN000..."
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'اضافی / عمومی والٹ نوٹ (اختیاری)' : 'Fallback / Combined Wallet Summary (Optional)'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.payment_account_number ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          payment_account_number: e.target.value,
                        },
                      })
                    }
                    placeholder="Optional combined display note"
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-mono"
                  />
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[11px] space-y-1">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isUrdu ? 'پیمنٹ گیٹ وے اسٹیٹس' : 'Automated Payment Gateway Status'}</span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-400">
                    JazzCash: {gatewayStatus?.jazzcashConfigured ? 'Configured' : 'Manual TID'} · Easypaisa:{' '}
                    {gatewayStatus?.easypaisaConfigured ? 'Configured' : 'Manual TID'} · HMAC Webhook:{' '}
                    {gatewayStatus?.webhookSecretConfigured ? 'Protected' : 'Not set'}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formState.normal_user_billing?.require_admin_confirmation)}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      normal_user_billing: {
                        ...StorageService.getNormalUserBillingSettings(),
                        ...formState.normal_user_billing,
                        require_admin_confirmation: e.target.checked,
                      },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span className="text-slate-800 dark:text-slate-200">
                  {isUrdu
                    ? 'پرنٹ اَن لاک کرنے سے پہلے ایڈمن کی دستی تصدیق لازمی قرار دیں (بصورت دیگر فوری پرنٹ اَن لاک ہوگا)'
                    : 'Require manual Admin confirmation before unlocking Print (uncheck for instant unlock upon payment submission)'}
                </span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'ادائیگی کی ہدایات (انگریزی)' : 'Checkout Instructions (English)'}
                  </label>
                  <input
                    type="text"
                    value={formState.normal_user_billing?.payment_instructions_en ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          payment_instructions_en: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-700 dark:text-slate-300 block mb-1">
                    {isUrdu ? 'ادائیگی کی ہدایات (اردو)' : 'Checkout Instructions (Urdu)'}
                  </label>
                  <input
                    type="text"
                    dir="rtl"
                    value={formState.normal_user_billing?.payment_instructions_ur ?? ''}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          payment_instructions_ur: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-slate-900 dark:text-white font-nastaleeq"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. NOTIFICATIONS */}
        {section === 'notifications_prefs' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'ان-پورٹل الرٹس و لائیو SMTP ای میل تصدیق' : 'In-Portal Alerts & Live SMTP Email Verification'}
            </h3>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-white">
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>{isUrdu ? 'سرور SMTP ای میل سروس اسٹیٹس' : 'Server SMTP Email Delivery Status'}</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded font-mono text-[11px] font-bold ${
                    emailStatus?.configured
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      : 'bg-amber-950 text-amber-300 border border-amber-700'
                  }`}
                >
                  {emailStatus?.configured
                    ? `CONNECTED (${emailStatus.host}:${emailStatus.port})`
                    : 'SMTP SECRETS PENDING'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {emailStatus?.configured
                  ? `Sender: ${emailStatus.from}. Enter any recipient address below and dispatch a live SMTP verification email.`
                  : 'In-portal bell alerts remain active. To deliver real emails for inquiries and receipts, add SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM in environment Secrets.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={testEmailTo}
                  onChange={(e) => setTestEmailTo(e.target.value)}
                  placeholder="recipient@example.com"
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                />
                <button
                  type="button"
                  disabled={testEmailBusy}
                  onClick={handleSendTestEmail}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  {testEmailBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{isUrdu ? 'ٹیسٹ ای میل بھیجیں' : 'Send Live Test Email'}</span>
                </button>
              </div>
              {testEmailResult && (
                <div
                  className={`p-2.5 rounded-lg border text-xs ${
                    testEmailResult.ok
                      ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                      : 'bg-amber-950/60 border-amber-700 text-amber-200'
                  }`}
                >
                  {testEmailResult.text}
                </div>
              )}
            </div>
            {(
              [
                { key: 'on_registration', label: 'Notify Admins on new vendor registration' },
                { key: 'on_approval', label: 'Notify Vendor on account approval or status change' },
                { key: 'on_package_assigned', label: 'Notify Vendor when a package is assigned or updated' },
                { key: 'on_renewal_reminder', label: 'Notify Vendor & Admin on upcoming expiry reminders' },
                { key: 'on_expiry', label: 'Notify Vendor on package expiration' },
                { key: 'on_payment', label: 'Notify Vendor when payment confirmation or receipt is updated' },
                { key: 'admin_alerts', label: 'Deliver system-wide operational alerts to Admins' },
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formState.notifications_prefs?.[item.key])}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      notifications_prefs: { ...formState.notifications_prefs!, [item.key]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span className="text-slate-200">{item.label}</span>
              </label>
            ))}
          </div>
        )}

        {/* 1B. ROLE SETTINGS — ADMIN */}
        {section === 'role_admin' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-400" />
                  <span>{isUrdu ? '1. ایڈمن سیٹنگز و اختیارات' : '1. Admin Role Settings & Overrides'}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'سپر ایڈمن اور ایڈمن اکاؤنٹس کے لیے پورٹل ٹولز، ڈرافٹ مینجمنٹ اور پابندیوں سے استثنیٰ کی الگ ترتیبات۔'
                    : 'Dedicated access policy for Admin accounts, completely separate from Vendors, Normal Users, and Visitors.'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-amber-950/60 border border-amber-700/60 text-amber-300 font-mono text-[10px] font-bold uppercase shrink-0">
                ROLE: ADMIN
              </span>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-950/25 border border-amber-700/50 cursor-pointer">
              <input
                type="checkbox"
                checked={roleAccess.admin.bypass_all_restrictions}
                onChange={(e) => updateRoleAccessSection('admin', { bypass_all_restrictions: e.target.checked })}
                className="w-4 h-4 mt-0.5 rounded text-amber-500"
              />
              <div>
                <div className="font-bold text-slate-100">
                  {isUrdu ? 'تمام پورٹل پابندیوں سے مکمل استثنیٰ (Master Admin Bypass)' : 'Bypass All Feature & Billing Restrictions for Active Admins'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'فعال رہنے پر ایڈمن اکاؤنٹس بغیر کسی فیس یا حد کے تمام ڈرافٹس، کیلکولیٹرز اور ٹولز استعمال کر سکتے ہیں۔'
                    : 'Active Administrators retain full unrestricted access across all modules, templates, and preview tools.'}
                </div>
              </div>
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  { key: 'allow_hub_modules', labelEn: 'Access Revenue & Deed Hub Modules', labelUr: 'ریونیو و ڈیڈ ہب ماڈیولز تک رسائی' },
                  { key: 'allow_calculators', labelEn: 'Access Stamp Duty & Tax Calculators', labelUr: 'اسٹامپ ڈیوٹی و ٹیکس کیلکولیٹرز تک رسائی' },
                  { key: 'allow_survey_calculator', labelEn: 'Access Land Survey & CAD Plotter', labelUr: 'زمین پیمائش و سروے کیلکولیٹر تک رسائی' },
                  { key: 'allow_resume_builder', labelEn: 'Access Online Resume Builder', labelUr: 'آن لائن سی وی میکر تک رسائی' },
                  { key: 'allow_qr_print', labelEn: 'Access QR to Print Studio', labelUr: 'کیو آر پرنٹ سسٹم تک رسائی' },
                  { key: 'allow_draft_management', labelEn: 'Access All Legal Drafts & Templates', labelUr: 'تمام قانونی ڈرافٹس و ٹیمپلیٹس تک رسائی' },
                  { key: 'allow_role_settings_edit', labelEn: 'Allow Editing 4-Role Access Policies', labelUr: 'چاروں رولز کی سیٹنگز تبدیل کرنے کا اختیار' },
                ] as const
              ).map((item) => (
                <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(roleAccess.admin[item.key])}
                    onChange={(e) => updateRoleAccessSection('admin', { [item.key]: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500"
                  />
                  <span className="text-slate-200">{isUrdu ? item.labelUr : item.labelEn}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* 1C. ROLE SETTINGS — VENDORS */}
        {section === 'role_vendors' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span>{isUrdu ? '2. وینڈر سیٹنگز (Licensed Vendors)' : '2. Vendor Role Settings (Licensed Chambers)'}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'منظور شدہ وینڈرز کے لیے پورٹل ٹولز اور وینڈر ورک اسپیس ماڈیولز (کلائنٹ، وثیقہ رجسٹر، رسک آڈٹ) کی الگ سیٹنگز۔'
                    : 'Configure portal tools, workspace modules, and active package enforcement exclusively for Vendor accounts.'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-700/60 text-emerald-300 font-mono text-[10px] font-bold uppercase shrink-0">
                ROLE: VENDOR
              </span>
            </div>

            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-700/50 cursor-pointer">
              <input
                type="checkbox"
                checked={roleAccess.vendors.require_active_status_and_package}
                onChange={(e) =>
                  updateRoleAccessSection('vendors', { require_active_status_and_package: e.target.checked })
                }
                className="w-4 h-4 mt-0.5 rounded text-emerald-500"
              />
              <div>
                <div className="font-bold text-slate-100">
                  {isUrdu
                    ? 'صرف فعال و منظور شدہ وینڈرز کو رسائی دیں (Active Status Required)'
                    : 'Require Active Approved Vendor Status & Package'}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'معطل یا زیرِ التواء وینڈرز کو وینڈر ورک اسپیس اور پیڈ ٹولز سے روکا جائے گا۔'
                    : 'Pending, suspended, or deactivated vendors are blocked from drafting and workspace modules.'}
                </div>
              </div>
            </label>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                {isUrdu ? 'وینڈر کے لیے پبلک پورٹل ٹولز' : 'Portal Tools Access for Vendors'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    { key: 'allow_draft_templates', labelEn: 'Legal Draft Templates (Package Filtered)', labelUr: 'قانونی ڈرافٹ ٹیمپلیٹس (پیکج کے مطابق)' },
                    { key: 'allow_hub_modules', labelEn: 'Revenue & Deed Hub Modules', labelUr: 'ریونیو و ڈیڈ ہب ماڈیولز' },
                    { key: 'allow_calculators', labelEn: 'Stamp Duty, Tax & Inheritance Calculators', labelUr: 'اسٹامپ ڈیوٹی و ٹیکس کیلکولیٹرز' },
                    { key: 'allow_survey_calculator', labelEn: 'Land Survey & CAD Plotter', labelUr: 'زمین پیمائش و سروے کیلکولیٹر' },
                    { key: 'allow_resume_builder', labelEn: 'Online Resume Builder', labelUr: 'آن لائن سی وی میکر' },
                    { key: 'allow_qr_print', labelEn: 'QR to Print Studio', labelUr: 'کیو آر پرنٹ سسٹم' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(roleAccess.vendors[item.key])}
                      onChange={(e) => updateRoleAccessSection('vendors', { [item.key]: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500"
                    />
                    <span className="text-slate-200">{isUrdu ? item.labelUr : item.labelEn}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                {isUrdu ? 'وینڈر ڈیش بورڈ ورک اسپیس ماڈیولز' : 'Vendor Dashboard Workspace Modules'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    { key: 'allow_client_management', labelEn: 'Client Management Vault', labelUr: 'کلائنٹ مینجمنٹ والٹ' },
                    { key: 'allow_waseeqa_register', labelEn: 'Daily Waseeqa & Fee Register', labelUr: 'وثیقہ و ای اسٹامپ رجسٹر' },
                    { key: 'allow_risk_audit', labelEn: 'AI Legal Risk Audit Workspace', labelUr: 'اے آئی رسک آڈٹ ورک اسپیس' },
                    { key: 'allow_custom_snippets', labelEn: 'Personal Snippets & Clause Book', labelUr: 'ذاتی شقیں و جملے بک' },
                    { key: 'allow_template_requests', labelEn: 'Custom Template Requests', labelUr: 'کسٹم ٹیمپلیٹ کی درخواست' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(roleAccess.vendors[item.key])}
                      onChange={(e) => updateRoleAccessSection('vendors', { [item.key]: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500"
                    />
                    <span className="text-slate-200">{isUrdu ? item.labelUr : item.labelEn}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 1D. ROLE SETTINGS — NORMAL USERS */}
        {section === 'role_users' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-400" />
                  <span>{isUrdu ? '3. نارمل یوزر سیٹنگز (Registered Normal Users)' : '3. Normal User Role Settings'}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'لاگ اِن شدہ عام صارفین (Normal Users) کے لیے دستیاب سروسز اور فی ٹرانزیکشن ادائیگی کی الگ سیٹنگز۔'
                    : 'Configure signed-in Normal User tool access, transaction archive, and pay-per-print billing rules separately.'}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-sky-950/60 border border-sky-700/60 text-sky-300 font-mono text-[10px] font-bold uppercase shrink-0">
                ROLE: USER
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  { key: 'allow_draft_templates', labelEn: 'Access Shared Legal Draft Templates', labelUr: 'شیئر کردہ قانونی ڈرافٹ ٹیمپلیٹس تک رسائی' },
                  { key: 'allow_hub_modules', labelEn: 'Access Revenue & Deed Hub Modules', labelUr: 'ریونیو و ڈیڈ ہب ماڈیولز تک رسائی' },
                  { key: 'allow_calculators', labelEn: 'Access Stamp Duty & Tax Calculators', labelUr: 'اسٹامپ ڈیوٹی و ٹیکس کیلکولیٹرز تک رسائی' },
                  { key: 'allow_survey_calculator', labelEn: 'Access Land Survey & CAD Plotter', labelUr: 'زمین پیمائش و سروے کیلکولیٹر تک رسائی' },
                  { key: 'allow_resume_builder', labelEn: 'Access Online Resume Builder', labelUr: 'آن لائن سی وی میکر تک رسائی' },
                  { key: 'allow_qr_print', labelEn: 'Access QR to Print Studio', labelUr: 'کیو آر پرنٹ سسٹم تک رسائی' },
                  { key: 'allow_saved_transactions', labelEn: 'View My Paid Transactions & Unlocked Prints', labelUr: 'میری ٹرانزیکشنز اور اَن لاک شدہ پرنٹس دیکھنا' },
                  { key: 'require_payment_before_print', labelEn: 'Require Per-Transaction Payment Before Print', labelUr: 'دستاویز پرنٹ سے پہلے فی ٹرانزیکشن ادائیگی لازم کریں' },
                ] as const
              ).map((item) => (
                <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(roleAccess.users[item.key])}
                    onChange={(e) => updateRoleAccessSection('users', { [item.key]: e.target.checked })}
                    className="w-4 h-4 rounded text-sky-500"
                  />
                  <span className="text-slate-200">{isUrdu ? item.labelUr : item.labelEn}</span>
                </label>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
              <div className="text-xs font-bold text-white">
                {isUrdu ? 'نارمل یوزر فی ٹرانزیکشن فیس و تصدیق' : 'Normal User Fee & Admin Confirmation'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-300 block mb-1">
                    {isUrdu ? 'فی ٹرانزیکشن فیس (PKR)' : 'Per-Transaction Print Fee (PKR)'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formState.normal_user_billing?.per_transaction_fee_pkr ?? 250}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          per_transaction_fee_pkr: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer self-end">
                  <input
                    type="checkbox"
                    checked={Boolean(formState.normal_user_billing?.require_admin_confirmation)}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        normal_user_billing: {
                          ...StorageService.getNormalUserBillingSettings(),
                          ...formState.normal_user_billing,
                          require_admin_confirmation: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 rounded text-sky-500"
                  />
                  <span className="text-slate-200">
                    {isUrdu ? 'ادائیگی پر ایڈمن کی دستی تصدیق لازمی' : 'Require manual Admin approval before print unlock'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* 1E. ROLE SETTINGS — VISITORS (GUEST PAYWALL & RESTRICTIONS) */}
        {section === 'role_visitors' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                  <EyeOff className="w-4 h-4 text-rose-400" />
                  <span>{isUrdu ? '4. وزیٹر پابندیاں (Unauthenticated Visitors)' : '4. Visitor Restrictions & Free-Access Lock'}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'بغیر لاگ اِن آنے والے وزیٹرز کے لیے تمام ٹولز اور دستاویزات بند رکھیں تاکہ کوئی بھی چیز مفت استعمال نہ ہو سکے۔'
                    : 'Control strictly what unauthenticated Visitors can view or use. Keep portal tools unchecked so Visitors cannot use services for free without signing in.'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    updateRoleAccessSection('visitors', {
                      allow_hub_modules: false,
                      allow_calculators: false,
                      allow_survey_calculator: false,
                      allow_resume_builder: false,
                      allow_qr_print: true,
                      allow_draft_templates: false,
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] inline-flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'وزیٹرز کے لیے تمام ٹولز بند کریں' : 'Lock All Paid Tools for Visitors'}</span>
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-700/50 text-rose-200 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                {isUrdu
                  ? 'جب نیچے دیے گئے ٹولز بند (Unchecked) ہوں گے تو کوئی بھی وزیٹر بغیر لاگ اِن کیے سی وی میکر، کیو آر پرنٹ، کیلکولیٹرز، ہب فائلیں یا قانونی ڈرافٹس مفت استعمال نہیں کر سکے گا — کلک کرنے پر لاگ اِن / رجسٹر اسکرین کھلے گی۔'
                  : 'Unchecked items below are locked for Visitors. Clicking any locked tool will prompt the Visitor to Sign In or Register instead of granting free access.'}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-rose-300 font-bold">
                {isUrdu ? 'وزیٹرز کے لیے بند / محدود سروسز (Unchecked = لاگ اِن لازمی)' : 'Portal Tools & Drafts for Visitors (Unchecked = Locked / Login Required)'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {(
                  [
                    { key: 'allow_hub_modules', labelEn: 'Allow Visitors: Revenue & Deed Hub Files', labelUr: 'وزیٹرز کو اجازت: ریونیو و ڈیڈ ہب فائلیں' },
                    { key: 'allow_calculators', labelEn: 'Allow Visitors: Stamp Duty & Tax Calculators', labelUr: 'وزیٹرز کو اجازت: اسٹامپ ڈیوٹی و ٹیکس کیلکولیٹرز' },
                    { key: 'allow_survey_calculator', labelEn: 'Allow Visitors: Land Survey & CAD Plotter', labelUr: 'وزیٹرز کو اجازت: زمین پیمائش و سروے ٹول' },
                    { key: 'allow_resume_builder', labelEn: 'Allow Visitors: Online Resume Builder', labelUr: 'وزیٹرز کو اجازت: آن لائن سی وی میکر' },
                    { key: 'allow_qr_print', labelEn: 'Allow Visitors: QR to Print Studio', labelUr: 'وزیٹرز کو اجازت: کیو آر پرنٹ پورٹل' },
                    { key: 'allow_draft_templates', labelEn: 'Allow Visitors: Open Shared Legal Drafts', labelUr: 'وزیٹرز کو اجازت: قانونی ڈرافٹس کھولنا' },
                  ] as const
                ).map((item) => {
                  const isOpenForVisitor = Boolean(roleAccess.visitors[item.key]);
                  return (
                    <label
                      key={item.key}
                      className={`flex items-center justify-between gap-2.5 p-3 rounded-lg border cursor-pointer ${
                        isOpenForVisitor
                          ? 'bg-amber-950/25 border-amber-700/60'
                          : 'bg-slate-950/70 border-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isOpenForVisitor}
                          onChange={(e) => updateRoleAccessSection('visitors', { [item.key]: e.target.checked })}
                          className="w-4 h-4 rounded text-rose-500"
                        />
                        <span className="text-slate-200">{isUrdu ? item.labelUr : item.labelEn}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 ${
                          isOpenForVisitor
                            ? 'bg-amber-900/50 text-amber-300'
                            : 'bg-rose-950/80 text-rose-300 border border-rose-800/60'
                        }`}
                      >
                        {isOpenForVisitor ? (isUrdu ? 'فری کھلا' : 'FREE') : isUrdu ? 'مقفل (LOCKED)' : 'LOCKED'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                {isUrdu ? 'پبلک معلوماتی سیکشنز (Storefront Visibility)' : 'Public Storefront Sections Visibility'}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {(
                  [
                    { key: 'show_packages_pricing', labelEn: 'Show Packages & Pricing', labelUr: 'وینڈر پیکجز و قیمتیں دکھائیں' },
                    { key: 'allow_public_directory_view', labelEn: 'Show Verified Chambers Directory', labelUr: 'وثیقہ نویس ڈائریکٹری دکھائیں' },
                    { key: 'allow_qr_deed_verification', labelEn: 'Allow Public Serial/QR Verification', labelUr: 'دستاویز QR تصدیق دکھائیں' },
                  ] as const
                ).map((item) => (
                  <label key={item.key} className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(roleAccess.visitors[item.key])}
                      onChange={(e) => updateRoleAccessSection('visitors', { [item.key]: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-500"
                    />
                    <span className="text-slate-200">{isUrdu ? item.labelUr : item.labelEn}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="text-slate-300 block mb-1">
                  {isUrdu ? 'وزیٹر پابندی کا پیغام (انگریزی)' : 'Visitor Lock Prompt Message (English)'}
                </label>
                <textarea
                  rows={2}
                  value={roleAccess.visitors.restriction_notice_en}
                  onChange={(e) => updateRoleAccessSection('visitors', { restriction_notice_en: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">
                  {isUrdu ? 'وزیٹر پابندی کا پیغام (اردو)' : 'Visitor Lock Prompt Message (Urdu)'}
                </label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={roleAccess.visitors.restriction_notice_ur}
                  onChange={(e) => updateRoleAccessSection('visitors', { restriction_notice_ur: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu"
                />
              </div>
            </div>
          </div>
        )}

        {/* 7. SECURITY PARAMETERS INSIDE FORM */}
        {section === 'security' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white font-serif border-b border-slate-800 pb-2">
              {isUrdu ? 'سیشن ٹائم آؤٹ، لاک آؤٹ اور CSRF تحفظ' : 'Session Timeout, Login Lockout & CSRF Controls'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-slate-300 block mb-1">Idle Session Timeout (Minutes)</label>
                <input
                  type="number"
                  min={5}
                  max={720}
                  value={formState.security?.session_timeout_minutes ?? 60}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      security: { ...formState.security!, session_timeout_minutes: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Max Failed Login Attempts</label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  value={formState.security?.max_failed_login_attempts ?? 5}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      security: { ...formState.security!, max_failed_login_attempts: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="text-slate-300 block mb-1">Lockout Duration (Minutes)</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={formState.security?.lockout_duration_minutes ?? 15}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      security: { ...formState.security!, lockout_duration_minutes: Number(e.target.value) },
                    })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.security?.csrf_protection_enabled ?? true}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      security: { ...formState.security!, csrf_protection_enabled: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>Inject CSRF Meta Token Header Protection</span>
              </label>
              <label className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.security?.audit_logging_enabled ?? true}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      security: { ...formState.security!, audit_logging_enabled: e.target.checked },
                    })
                  }
                  className="w-4 h-4 rounded text-amber-500"
                />
                <span>Record Immutable Administrative Audit Logs</span>
              </label>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-800 flex items-center justify-end">
          <button
            type="submit"
            disabled={!canWrite}
            className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isUrdu ? 'ترتیبات محفوظ کریں' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* ADDITIONAL SECURITY TOOLS WHEN SECURITY TAB IS ACTIVE */}
      {section === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          {/* Firebase Password Reset */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="font-bold text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span>{isUrdu ? 'فائربیس ایڈمن پاس ورڈ ری سیٹ' : 'Firebase Admin Password Reset'}</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {isUrdu
                ? 'سیکیورٹی کے لیے ایڈمن پاس ورڈ براہِ راست Firebase Authentication پر محفوظ ہے۔ پاس ورڈ تبدیل کرنے کے لیے نیچے ری سیٹ لنک ای میل پر منگوائیں۔'
                : 'Passwords are managed exclusively by Firebase Authentication with zero plaintext storage. Send a secure reset link to your admin email below.'}
            </p>
            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-200">
              {currentUser.email}
            </div>
            {passMsg && (
              <div
                className={`p-2.5 rounded-lg border ${
                  passMsg.ok ? 'bg-emerald-950/60 border-emerald-700 text-emerald-300' : 'bg-rose-950/60 border-rose-700 text-rose-200'
                }`}
              >
                {passMsg.text}
              </div>
            )}
            <button
              type="button"
              disabled={!canWrite || passBusy}
              onClick={handleSendFirebasePasswordReset}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 font-bold inline-flex items-center gap-1.5"
            >
              {passBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isUrdu ? 'پاس ورڈ ری سیٹ ای میل بھیجیں' : 'Send Password Reset Email'}</span>
            </button>
          </div>

          {/* CSRF & Login Lockout Monitor */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div>
              <div className="font-bold text-white flex items-center justify-between gap-2 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-emerald-400" />
                  <span>CSRF Session Token</span>
                </span>
                <button
                  type="button"
                  disabled={!canWrite}
                  onClick={handleRotateCsrf}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 text-[11px]"
                >
                  Rotate Token
                </button>
              </div>
              <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 truncate">
                {csrfToken}
              </div>
            </div>

            <div>
              <div className="font-bold text-white mb-1.5">
                {isUrdu ? 'ناکام لاگ اِن و لاک آؤٹ ریکارڈز' : 'Failed Login / Lockout Protection List'}
              </div>
              {lockedEntries.length === 0 ? (
                <div className="text-slate-400 text-[11px]">No active failed-attempt lockouts recorded.</div>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {lockedEntries.map(([em, rec]) => (
                    <div
                      key={em}
                      className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px]"
                    >
                      <div className="truncate">
                        <span className="text-white">{em}</span> · {rec.count} fails
                        {rec.lockedUntil && <span className="text-rose-400"> (Locked)</span>}
                      </div>
                      <button
                        type="button"
                        disabled={!canWrite}
                        onClick={() => handleUnlockEmail(em)}
                        className="px-2 py-0.5 rounded bg-emerald-600 text-white font-sans font-semibold shrink-0"
                      >
                        Reset
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Full Database Backup Export & Safe Restore (Also visible inside Security) */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white flex items-center gap-2 text-sm">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isUrdu
                      ? 'مکمل ڈیٹا بیس بیک اپ اور ریسٹور (JSON Backup & Merge)'
                      : 'Full Database Backup & Safe Restore (JSON)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isUrdu
                    ? 'پوری ایپ کا مکمل ڈیٹا (وینڈرز، کلائنٹس، ٹیمپلیٹس، محفوظ دستاویزات، وثیقہ رجسٹر، عملہ، اسنیپٹس اور ترتیبات) محفوظ کریں یا ضم (Merge) کر کے بحال کریں۔'
                    : 'Download a complete JSON snapshot or safely merge/restore vendors, clients, templates, saved deeds, staff, snippets, and register records.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'بیک اپ ڈاؤن لوڈ کریں' : 'Export JSON Backup'}</span>
                </button>
                <label
                  className={`px-3.5 py-2 rounded-lg border font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    canWrite
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 border-slate-700 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'بیک اپ فائل ریسٹور کریں' : 'Restore From JSON'}</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    disabled={!canWrite}
                    onChange={handleSelectRestoreFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {restoreFeedback && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                  restoreFeedback.ok
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-700 text-rose-200'
                }`}
              >
                {restoreFeedback.ok ? (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{restoreFeedback.text}</span>
              </div>
            )}

            {pendingRestoreInfo && (
              <div className="p-4 rounded-xl bg-amber-950/35 border border-amber-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      {isUrdu
                        ? `بیک اپ فائل کی تصدیق کریں: ${pendingRestoreInfo.filename}`
                        : `Confirm Backup Restore: ${pendingRestoreInfo.filename}`}
                    </span>
                  </div>
                  {pendingRestoreInfo.exportedAt && (
                    <span className="font-mono text-[11px] text-slate-300">
                      {new Date(pendingRestoreInfo.exportedAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {pendingRestoreInfo.counts.map((c) => (
                    <div
                      key={c.label}
                      className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-center"
                    >
                      <div className="text-base font-bold font-mono text-white tabular-nums">
                        {c.count}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">{c.label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px]">
                  <label className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="restoreModeSec"
                      checked={restoreMode === 'merge'}
                      onChange={() => setRestoreMode('merge')}
                    />
                    <span>
                      {isUrdu
                        ? 'محفوظ ضم (Merge — موجودہ ڈیٹا محفوظ رہے گا)'
                        : 'Safe Merge (Keep current + add missing/newer)'}
                    </span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-amber-300 font-semibold cursor-pointer">
                    <input
                      type="radio"
                      name="restoreModeSec"
                      checked={restoreMode === 'replace'}
                      onChange={() => setRestoreMode('replace')}
                    />
                    <span>
                      {isUrdu ? 'مکمل تبدیلی (Replace)' : 'Full Replace'}
                    </span>
                  </label>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-[11px] text-amber-200/90">
                    {restoreMode === 'merge'
                      ? isUrdu
                        ? 'محفوظ موڈ: موجودہ ریکارڈز ضائع نہیں ہوں گے، صرف گمشدہ یا نئے ریکارڈز شامل ہوں گے۔'
                        : 'Safe Merge mode: Existing records stay intact; missing/newer backup records are merged.'
                      : isUrdu
                      ? 'خبردار: مکمل تبدیلی سے موجودہ لوکل ڈیٹا اس بیک اپ فائل سے تبدیل ہو جائے گا۔'
                      : 'Warning: Full Replace will overwrite current local records with this backup.'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingRestoreRaw(null);
                        setPendingRestoreInfo(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                    >
                      {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      disabled={!canWrite}
                      onClick={handleConfirmRestoreBackup}
                      className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'تصدیق کر کے بحال کریں' : 'Confirm & Restore Data'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 6-Role Permission Matrix Reference */}
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-800 font-bold text-white font-mono text-[11px] uppercase">
              {isUrdu ? '۶ ایڈمن رولز کی اجازتوں کا جدول' : '6-Role RBAC Permissions Matrix'}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-[11px]">
                <thead className="bg-slate-950/60 text-slate-400 font-mono border-b border-slate-800">
                  <tr>
                    <th className="py-2 px-4">Role</th>
                    <th className="py-2 px-4">Write Access</th>
                    <th className="py-2 px-4">Permitted Modules</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {(Object.keys(DEFAULT_ROLE_PERMISSIONS) as AdminRoleType[]).map((role) => (
                    <tr key={role}>
                      <td className="py-2 px-4 font-mono font-bold text-amber-300">{role}</td>
                      <td className="py-2 px-4 font-mono">
                        {role === 'read_only_admin' ? (
                          <span className="text-rose-400">READ ONLY</span>
                        ) : (
                          <span className="text-emerald-400">READ + WRITE</span>
                        )}
                      </td>
                      <td className="py-2 px-4 text-slate-300">{DEFAULT_ROLE_PERMISSIONS[role].join(' · ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DEDICATED UPDATE-SAFE DATA PROTECTION & CLOUD AUTO-VAULT TAB */}
      {section === 'backup' && (
        <div className="space-y-4 text-xs">
          {/* Cloud Vault Sync Card */}
          <div className="bg-slate-900 border border-emerald-700/40 rounded-xl p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isUrdu
                      ? 'اپ ڈیٹ سے محفوظ کلاؤڈ آٹو بیک اپ (Firestore Cloud Vault)'
                      : 'Update-Proof Cloud Auto-Vault (Google Firestore)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isUrdu
                    ? 'سافٹ ویئر میں کوئی بھی نئی اپ ڈیٹ یا فیچر آنے پر آپ کا محفوظ ڈیٹا (ٹیمپلیٹس، دستاویزات، کلائنٹس، وثیقہ رجسٹر، وینڈرز اور ترتیبات) کلاؤڈ اور لوکل والٹ دونوں میں محفوظ رہتا ہے۔'
                    : 'Your templates, saved deeds, clients, Waseeqa Register, staff, vendors, and settings sync automatically to Firestore Cloud Vault and IndexedDB so software updates never wipe your data.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!fbAuthStatus.connected ? (
                  <button
                    type="button"
                    disabled={cloudBusy}
                    onClick={handleConnectGoogleCloud}
                    className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-2"
                  >
                    {cloudBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
                    <span>{isUrdu ? 'گوگل کلاؤڈ بیک اپ منسلک کریں' : 'Connect Google Cloud Vault'}</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={handlePushAllToCloudNow}
                      className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5"
                    >
                      {cloudBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CloudUpload className="w-3.5 h-3.5" />}
                      <span>{isUrdu ? 'ابھی مکمل کلاؤڈ بیک اپ کریں' : 'Backup Everything to Cloud Now'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={cloudBusy}
                      onClick={handlePullMergeFromCloudNow}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold inline-flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'کلاؤڈ سے بحال و ضم کریں' : 'Restore & Merge from Cloud'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-[10px] uppercase font-mono text-slate-400">
                  {isUrdu ? 'کلاؤڈ کنکشن' : 'Cloud Connection'}
                </div>
                <div className={`font-bold ${fbAuthStatus.connected ? 'text-emerald-400' : 'text-amber-300'}`}>
                  {fbAuthStatus.connected
                    ? `${isUrdu ? 'منسلک' : 'Connected'}: ${fbAuthStatus.email || ''}`
                    : isUrdu
                    ? 'ابھی منسلک نہیں (لوکل والٹ فعال)'
                    : 'Not Linked (Local Vault Active)'}
                </div>
                {protectionPrefs.last_cloud_sync_at && (
                  <div className="text-[10px] text-slate-400 font-mono">
                    {isUrdu ? 'آخری سنک:' : 'Last sync:'} {new Date(protectionPrefs.last_cloud_sync_at).toLocaleString()}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-[10px] uppercase font-mono text-slate-400">
                  {isUrdu ? 'لوکل انڈیکسڈ ڈی بی آئینہ' : 'Local IndexedDB Mirror'}
                </div>
                <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>
                    {vaultOverview.indexedDbAvailable
                      ? isUrdu
                        ? `فعال (${vaultOverview.mirroredKeyCount} سیکشنز محفوظ)`
                        : `Active (${vaultOverview.mirroredKeyCount} mirrored keys)`
                      : isUrdu
                      ? 'غیر دستیاب'
                      : 'Unavailable'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Schema: {vaultOverview.schemaVersion}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-white">
                    {isUrdu ? 'ہر تبدیلی پر آٹو کلاؤڈ سنک' : 'Auto-Sync on Every Change'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {isUrdu ? 'ڈیٹا محفوظ ہوتے ہی خودکار بیک اپ' : 'Automatically pushes updates in 3s'}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={protectionPrefs.auto_cloud_sync_enabled}
                  onChange={(e) => handleToggleAutoCloudSync(e.target.checked)}
                  className="w-4 h-4 accent-emerald-500"
                />
              </div>
            </div>

            {cloudMsg && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                  cloudMsg.ok
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-700 text-rose-200'
                }`}
              >
                {cloudMsg.ok ? (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span>{cloudMsg.text}</span>
              </div>
            )}
          </div>

          {/* Firestore Live Data Inspector (Beginner-Friendly View) */}
          {(() => {
            const consoleUrls = FirebaseSync.getFirebaseConsoleUrls();
            const activeConsoleDataUrl = fsReport?.consoleDataUrl || consoleUrls.consoleDataUrl;
            const activeConsoleRulesUrl = fsReport?.consoleRulesUrl || consoleUrls.consoleRulesUrl;
            return (
              <div className="bg-slate-900 border border-sky-700/40 rounded-xl p-5 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-2">
                      <Eye className="w-4 h-4 text-sky-400" />
                      <span>
                        {isUrdu
                          ? 'فائراسٹور کا براہِ راست جائزہ (Firestore Live Inspector)'
                          : 'Firestore Live Data Inspector'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {isUrdu
                        ? 'یہاں آپ بغیر کسی تکنیکی علم کے براہِ راست دیکھ سکتے ہیں کہ گوگل فائراسٹور کلاؤڈ میں آپ کے کتنے ریکارڈز محفوظ ہیں اور ہر فولڈر کے اندر کیا پڑا ہے۔'
                        : 'Inspect everything stored inside Google Firestore in plain language — live record counts, folder previews, and direct Firebase Console links.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={fsLoading}
                      onClick={handleInspectFirestore}
                      className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold inline-flex items-center gap-1.5"
                    >
                      {fsLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>{isUrdu ? 'ابھی جائزہ لیں / تازہ کریں' : 'Inspect Firestore Now'}</span>
                    </button>
                    <a
                      href={activeConsoleDataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                      <span>{isUrdu ? 'Firebase Console ڈیٹا' : 'Open Firebase Data'}</span>
                    </a>
                    <a
                      href={activeConsoleRulesUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold inline-flex items-center gap-1.5"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{isUrdu ? 'سیکیورٹی رولز' : 'View Rules'}</span>
                    </a>
                  </div>
                </div>

                {/* Summary cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-[10px] uppercase font-mono text-slate-400">
                      {isUrdu ? 'ڈیٹا بیس کنکشن' : 'Database Status'}
                    </div>
                    <div
                      className={`font-bold flex items-center gap-1.5 ${
                        fsReport?.isOnlineReachable ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>
                        {fsLoading
                          ? isUrdu
                            ? 'چیک کیا جا رہا ہے...'
                            : 'Checking...'
                          : fsReport?.isOnlineReachable
                          ? isUrdu
                            ? 'فائراسٹور آن لائن اور دستیاب ہے'
                            : 'Firestore Online & Reachable'
                          : isUrdu
                          ? 'مقامی کیش / آف لائن موڈ'
                          : 'Local Cache / Offline Fallback'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono truncate">
                      Project: {fsReport?.projectId || consoleUrls.projectId}
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-[10px] uppercase font-mono text-slate-400">
                      {isUrdu ? 'ایڈمن کلاؤڈ رسائی' : 'Admin Cloud Access'}
                    </div>
                    <div
                      className={`font-bold ${
                        fsReport?.authVerified ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {fsReport?.authVerified
                        ? isUrdu
                          ? `مکمل رسائی فعال (${fsReport.authEmail || ''})`
                          : `Full Admin Access (${fsReport.authEmail || ''})`
                        : isUrdu
                        ? 'صرف عوامی سیٹنگز کھلی ہیں — مکمل ڈیٹا کے لیے گوگل سے جڑیں'
                        : 'Public Config Only — Connect Google for Full Data'}
                    </div>
                    {!fsReport?.authVerified && (
                      <button
                        type="button"
                        disabled={cloudBusy}
                        onClick={handleConnectGoogleCloud}
                        className="mt-1 px-2.5 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <CloudUpload className="w-3 h-3" />
                        <span>{isUrdu ? 'گوگل سے ابھی منسلک کریں' : 'Connect Google Admin'}</span>
                      </button>
                    )}
                  </div>

                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                    <div className="text-[10px] uppercase font-mono text-slate-400">
                      {isUrdu ? 'کلاؤڈ میں موجود کل ریکارڈز' : 'Cloud Records Inspected'}
                    </div>
                    <div className="font-bold text-sky-300 text-sm">
                      {fsReport ? `${fsReport.totalDocsLoaded} ${isUrdu ? 'ریکارڈز ملے' : 'Documents Loaded'}` : '—'}
                    </div>
                    {fsReport?.checkedAt && (
                      <div className="text-[10px] text-slate-400 font-mono">
                        {isUrdu ? 'آخری چیک:' : 'Checked:'} {new Date(fsReport.checkedAt).toLocaleTimeString()}
                      </div>
                    )}
                  </div>
                </div>

                {/* Friendly auth banner if user hasn't signed in with Google popup yet */}
                {fsReport && !fsReport.authVerified && (
                  <div className="p-3 rounded-lg bg-amber-950/40 border border-amber-700/50 text-amber-200 text-xs flex items-start gap-2">
                    <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <div className="font-bold">
                        {isUrdu
                          ? 'نجی کلاؤڈ فولڈرز دیکھنے کے لیے ایڈمن گوگل لاگ ان درکار ہے'
                          : 'Connect Verified Admin Google Account to Inspect Protected Folders'}
                      </div>
                      <p className="text-[11px] text-amber-200/80">
                        {isUrdu
                          ? 'سیکیورٹی قوانین کی وجہ سے وینڈرز، محفوظ دستاویزات، کلائنٹس اور کلاؤڈ والٹ شارڈز صرف تصدیق شدہ ایڈمن (mujahidayub24@gmail.com) کے گوگل سائن ان کے بعد ہی نظر آتے ہیں۔ اوپر "گوگل سے ابھی منسلک کریں" دبائیں۔'
                          : 'By design, Users, Deeds, Clients, QR Registry, Renewals, and Cloud Vault Shards are protected and only visible after signing in with your verified Google admin account (mujahidayub24@gmail.com).'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Collections Grid */}
                {fsReport && (
                  <div className="space-y-2">
                    {fsReport.collections.map((col) => {
                      const isExpanded = fsExpandedCol === col.key;
                      return (
                        <div
                          key={col.key}
                          className="rounded-lg bg-slate-950 border border-slate-800 overflow-hidden"
                        >
                          <div className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              {col.status === 'loaded' ? (
                                <FolderOpen className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                              ) : col.status === 'auth_required' ? (
                                <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                              )}
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-white">
                                    {isUrdu ? col.labelUr : col.labelEn}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    ({col.key})
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-0.5">
                                  {isUrdu ? col.descriptionUr : col.descriptionEn}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {col.status === 'loaded' && (
                                <>
                                  <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-emerald-300 font-bold text-[11px]">
                                    {col.docCount} {isUrdu ? 'ریکارڈز' : 'docs'}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setFsExpandedCol(isExpanded ? null : col.key)
                                    }
                                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] inline-flex items-center gap-1"
                                  >
                                    <span>
                                      {isExpanded
                                        ? isUrdu
                                          ? 'بند کریں'
                                          : 'Hide'
                                        : isUrdu
                                        ? 'اندر دیکھیں'
                                        : 'Preview'}
                                    </span>
                                    {isExpanded ? (
                                      <ChevronUp className="w-3.5 h-3.5" />
                                    ) : (
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </>
                              )}
                              {col.status === 'auth_required' && (
                                <span className="px-2.5 py-1 rounded bg-amber-950/60 border border-amber-700/50 text-amber-300 font-semibold text-[11px]">
                                  {isUrdu ? 'گوگل لاگ ان درکار' : 'Google Sign-In Needed'}
                                </span>
                              )}
                              {col.status === 'error' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setFsExpandedCol(isExpanded ? null : col.key)
                                  }
                                  className="px-2.5 py-1 rounded bg-rose-950/60 border border-rose-700/60 text-rose-300 font-semibold text-[11px] inline-flex items-center gap-1"
                                >
                                  <span>{isUrdu ? 'تفصیل دیکھیں' : 'View Issue'}</span>
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="border-t border-slate-800 bg-slate-900/60 p-3">
                              {col.status === 'error' ? (
                                <div className="text-[11px] text-rose-300 space-y-1">
                                  <div className="font-bold">
                                    {isUrdu
                                      ? 'اس فولڈر کو پڑھنے میں رکاوٹ:'
                                      : 'Could not read this collection:'}
                                  </div>
                                  <div className="font-mono text-rose-200/80 break-all">
                                    {col.errorText}
                                  </div>
                                  <div className="text-slate-400">
                                    {isUrdu
                                      ? 'مشورہ: تصدیق کریں کہ آپ mujahidayub24@gmail.com والے گوگل اکاؤنٹ سے جڑے ہیں۔'
                                      : 'Tip: Ensure you are signed into Google with your authorized master admin email (mujahidayub24@gmail.com).'}
                                  </div>
                                </div>
                              ) : col.items.length === 0 ? (
                                <div className="text-[11px] text-slate-400 py-1">
                                  {isUrdu
                                    ? 'اس فولڈر میں ابھی کوئی ریکارڈ موجود نہیں ہے۔'
                                    : 'This collection currently contains 0 documents.'}
                                </div>
                              ) : (
                                <div className="space-y-1.5 max-h-64 overflow-y-auto">
                                  {col.items.map((item) => (
                                    <div
                                      key={item.id}
                                      className="px-3 py-2 rounded bg-slate-950 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                                    >
                                      <div className="min-w-0">
                                        <div className="font-semibold text-white truncate">
                                          {item.title}
                                        </div>
                                        <div className="text-[11px] text-slate-400 truncate">
                                          {item.subtitle}
                                        </div>
                                      </div>
                                      <div className="text-[10px] text-slate-500 font-mono shrink-0">
                                        {item.updatedAt
                                          ? new Date(item.updatedAt).toLocaleString()
                                          : item.id}
                                      </div>
                                    </div>
                                  ))}
                                  {col.docCount > col.items.length && (
                                    <div className="text-[10px] text-slate-400 pt-1">
                                      {isUrdu
                                        ? `تازہ ترین ${col.items.length} ریکارڈز دکھائے جا رہے ہیں (کل ${col.docCount})۔ مکمل فہرست کے لیے "Firebase Console ڈیٹا" کھولیں۔`
                                        : `Showing latest ${col.items.length} of ${col.docCount} documents. Open Firebase Data Console to browse all.`}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    {isUrdu
                      ? 'سیکیورٹی مشورہ: وسیع پیمانے پر صارفین کو لنک دینے سے پہلے Firebase Console → Firestore → Rules میں ایک بار جائزہ ضرور لے لیں تاکہ صارفین صرف اپنا ذاتی ڈیٹا دیکھ سکیں۔'
                      : 'Security Reminder: Before distributing the app widely, review your Firestore security rules in Firebase Console to verify each vendor and user can only access their own records.'}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Pre-Update & Manual Recovery Checkpoints */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white flex items-center gap-2 text-sm">
                  <History className="w-4 h-4 text-amber-400" />
                  <span>
                    {isUrdu
                      ? 'اپ ڈیٹ سے پہلے اور روزانہ کے آٹو چیک پوائنٹس (Recovery Snapshots)'
                      : 'Pre-Update & Daily Auto-Checkpoints (IndexedDB)'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'ہر نئی اپ ڈیٹ سے پہلے اور روزانہ خودکار بیک اپ محفوظ ہوتا ہے۔ کسی بھی وقت 1 کلک سے ضم کریں۔'
                    : 'Saved automatically before every software schema update and once per day. Merge any snapshot without losing newer records.'}
                </p>
              </div>
              <button
                type="button"
                disabled={cloudBusy}
                onClick={handleCreateManualCheckpoint}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>{isUrdu ? 'ابھی چیک پوائنٹ محفوظ کریں' : 'Create Checkpoint Now'}</span>
              </button>
            </div>

            {checkpoints.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 text-center">
                {isUrdu ? 'ابھی کوئی چیک پوائنٹ موجود نہیں۔ اوپر بٹن دبا کر بنائیں۔' : 'No checkpoints recorded yet. Click "Create Checkpoint Now" to save a snapshot.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {checkpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-mono text-[10px] uppercase">
                          {cp.reason}
                        </span>
                        <span className="font-bold text-white">{cp.label}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {new Date(cp.createdAt).toLocaleString()} · {cp.summary.documents} deeds · {cp.summary.templates} templates · {cp.summary.clients} clients · {cp.summary.waseeqaEntries} register
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={cloudBusy || !canWrite}
                      onClick={() => handleRestoreCheckpoint(cp.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isUrdu ? 'محفوظ ضم بحالی' : 'Merge Restore'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* JSON Export & Merge Restore */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-white flex items-center gap-2 text-sm">
                  <Database className="w-4 h-4 text-emerald-400" />
                  <span>
                    {isUrdu
                      ? 'مکمل ڈیٹا بیس JSON فائل بیک اپ اور بحالی'
                      : 'Full JSON File Backup & Safe Restore'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isUrdu
                    ? 'اضافی احتیاط کے لیے اپنے کمپیوٹر یا موبائل میں JSON فائل ڈاؤن لوڈ رکھیں۔'
                    : 'Download a portable JSON archive containing all portal, vendor, template, and register data.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadJsonBackup}
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'بیک اپ ڈاؤن لوڈ کریں' : 'Export JSON Backup'}</span>
                </button>
                <label
                  className={`px-3.5 py-2 rounded-lg border font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                    canWrite
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300 cursor-pointer'
                      : 'bg-slate-800 text-slate-500 border-slate-700 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'JSON فائل ریسٹور کریں' : 'Restore From JSON'}</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    disabled={!canWrite}
                    onChange={handleSelectRestoreFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {restoreFeedback && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                  restoreFeedback.ok
                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                    : 'bg-rose-950/60 border-rose-700 text-rose-200'
                }`}
              >
                {restoreFeedback.ok ? <Check className="w-4 h-4 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
                <span>{restoreFeedback.text}</span>
              </div>
            )}

            {pendingRestoreInfo && (
              <div className="p-4 rounded-xl bg-amber-950/35 border border-amber-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold text-amber-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{pendingRestoreInfo.filename}</span>
                  </div>
                  {pendingRestoreInfo.exportedAt && (
                    <span className="font-mono text-[11px] text-slate-300">
                      {new Date(pendingRestoreInfo.exportedAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {pendingRestoreInfo.counts.map((c) => (
                    <div key={c.label} className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-center">
                      <div className="text-base font-bold font-mono text-white tabular-nums">{c.count}</div>
                      <div className="text-[10px] text-slate-400 truncate">{c.label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  <label className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold cursor-pointer">
                    <input type="radio" name="restoreModeTab" checked={restoreMode === 'merge'} onChange={() => setRestoreMode('merge')} />
                    <span>{isUrdu ? 'محفوظ ضم (Merge — موجودہ ڈیٹا محفوظ رہے گا)' : 'Safe Merge (Keep current + add missing)'}</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-amber-300 font-semibold cursor-pointer">
                    <input type="radio" name="restoreModeTab" checked={restoreMode === 'replace'} onChange={() => setRestoreMode('replace')} />
                    <span>{isUrdu ? 'مکمل تبدیلی (Replace)' : 'Full Replace'}</span>
                  </label>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingRestoreRaw(null);
                      setPendingRestoreInfo(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                  >
                    {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={handleConfirmRestoreBackup}
                    className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'تصدیق کر کے بحال کریں' : 'Confirm & Restore Data'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
