import React, { useEffect, useState } from 'react';
import { User } from '../../types';
import { StorageService, todayIsoDate } from '../../services/storage';
import { signInWithGooglePopup } from '../../firebase';
import { FirebaseSync } from '../../services/firebaseSync';
import {
  PersistentVault,
  VaultCheckpoint,
  APP_DATA_SCHEMA_VERSION,
} from '../../services/persistentVault';
import {
  restoreAndMergeFromCloudNow,
  runFullCloudBackupNow,
} from '../../services/cloudVaultOrchestrator';
import {
  X,
  Cloud,
  CloudUpload,
  RefreshCw,
  Download,
  Upload,
  History,
  Save,
  Check,
  AlertTriangle,
  HardDrive,
  Database,
  Loader2,
  ShieldCheck,
} from 'lucide-react';

interface VendorBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  lang: 'ur' | 'en';
  onRefreshData: () => void;
}

export const VendorBackupModal: React.FC<VendorBackupModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  lang,
  onRefreshData,
}) => {
  const isUrdu = lang === 'ur';

  const [protectionPrefs, setProtectionPrefs] = useState(() =>
    StorageService.getDataProtectionPrefs()
  );
  const [fbAuthStatus, setFbAuthStatus] = useState(() =>
    FirebaseSync.getFirebaseAuthStatus()
  );
  const [busy, setBusy] = useState(false);
  const [cloudMsg, setCloudMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkpoints, setCheckpoints] = useState<VaultCheckpoint[]>([]);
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

  // Chamber JSON restore confirmation state
  const [pendingRaw, setPendingRaw] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge');
  const [pendingPreview, setPendingPreview] = useState<{
    filename: string;
    exportedAt?: string;
    counts: { label: string; count: number }[];
  } | null>(null);
  const [jsonFeedback, setJsonFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const refreshPanel = async () => {
    setFbAuthStatus(FirebaseSync.getFirebaseAuthStatus());
    setProtectionPrefs(StorageService.getDataProtectionPrefs());
    const [cps, ov] = await Promise.all([
      PersistentVault.listCheckpoints(),
      PersistentVault.getVaultOverview(),
    ]);
    setCheckpoints(cps);
    setVaultOverview(ov);
  };

  useEffect(() => {
    if (isOpen) {
      setCloudMsg(null);
      setJsonFeedback(null);
      setPendingRaw(null);
      setPendingPreview(null);
      refreshPanel().catch(() => {});
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleToggleAutoSync = (enabled: boolean) => {
    const next = StorageService.saveDataProtectionPrefs({
      auto_cloud_sync_enabled: enabled,
    });
    setProtectionPrefs(next);
  };

  const handleConnectGoogle = async () => {
    setCloudMsg(null);
    setBusy(true);
    try {
      const fbUser = await signInWithGooglePopup();
      await FirebaseSync.ensureUserProfile(fbUser, currentUser).catch(() => {});
      setFbAuthStatus(FirebaseSync.getFirebaseAuthStatus());
      const pullRes = await restoreAndMergeFromCloudNow(currentUser);
      const pushRes = await runFullCloudBackupNow(currentUser);
      onRefreshData();
      await refreshPanel();
      if (pushRes.ok) {
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `گوگل کلاؤڈ والٹ منسلک ہو گیا! کلاؤڈ سے ${pullRes.mergedRecords} ریکارڈز ضم ہوئے اور ${pushRes.syncedDocs} دستاویزات + ${pushRes.syncedClients} کلائنٹس کلاؤڈ میں محفوظ کر دیے گئے۔`
            : `Google Cloud Vault linked! Merged ${pullRes.mergedRecords} cloud records and backed up ${pushRes.syncedDocs} deeds + ${pushRes.syncedClients} clients.`,
        });
      } else {
        setCloudMsg({ ok: false, text: pushRes.error || 'Cloud sync failed.' });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setCloudMsg({ ok: false, text: msg });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSyncChamberNow = async () => {
    setCloudMsg(null);
    setBusy(true);
    try {
      const res = await runFullCloudBackupNow(currentUser);
      await refreshPanel();
      if (res.ok) {
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `چیمبر کا مکمل ڈیٹا (${res.syncedDocs} دستاویزات، ${res.syncedClients} کلائنٹس اور وثیقہ رجسٹر) فائربیس کلاؤڈ میں محفوظ ہو گیا!`
            : `Chamber data synced to Cloud (${res.syncedDocs} deeds, ${res.syncedClients} clients, register & staff).`,
        });
      } else {
        setCloudMsg({
          ok: false,
          text:
            res.error === 'GOOGLE_AUTH_REQUIRED'
              ? isUrdu
                ? 'کلاؤڈ بیک اپ کے لیے پہلے "گوگل کلاؤڈ والٹ منسلک کریں" بٹن دبائیں۔'
                : 'Please connect your Google account first to sync with Cloud Vault.'
              : res.error || 'Sync failed.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePullChamberFromCloud = async () => {
    setCloudMsg(null);
    setBusy(true);
    try {
      const res = await restoreAndMergeFromCloudNow(currentUser);
      onRefreshData();
      await refreshPanel();
      if (res.ok) {
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `کلاؤڈ سے ${res.mergedRecords} ریکارڈز بحال و ضم کر دیے گئے (موجودہ لوکل ڈیٹا محفوظ رہا)۔`
            : `Restored & merged ${res.mergedRecords} records from Cloud Vault without overwriting local work.`,
        });
      } else {
        setCloudMsg({
          ok: false,
          text:
            res.error === 'GOOGLE_AUTH_REQUIRED'
              ? isUrdu
                ? 'کلاؤڈ سے بحالی کے لیے پہلے گوگل اکاؤنٹ منسلک کریں۔'
                : 'Connect Google account first to restore from Cloud Vault.'
              : res.error || 'Restore failed.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadChamberJson = () => {
    const raw = StorageService.exportVendorChamberBackup(currentUser);
    const blob = new Blob([raw], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const code = (currentUser.vendor_code || 'vendor').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    a.download = `chamber_backup_${code}_${todayIsoDate()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setJsonFeedback({
      ok: true,
      text: isUrdu
        ? 'چیمبر JSON بیک اپ فائل کامیابی سے ڈاؤن لوڈ ہو گئی۔'
        : 'Chamber JSON backup file downloaded cleanly.',
    });
  };

  const handleSelectChamberJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setJsonFeedback(null);
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const data = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!data || typeof data !== 'object') {
        setJsonFeedback({
          ok: false,
          text: isUrdu ? 'غلط بیک اپ فائل فارمیٹ۔' : 'Invalid backup JSON format.',
        });
        return;
      }
      setPendingRaw(text);
      setRestoreMode('merge');
      setPendingPreview({
        filename: file.name,
        exportedAt: parsed?.exported_at,
        counts: [
          { label: isUrdu ? 'دستاویزات' : 'Deeds', count: Array.isArray(data.documents) ? data.documents.length : 0 },
          { label: isUrdu ? 'کلائنٹس' : 'Clients', count: Array.isArray(data.clients) ? data.clients.length : 0 },
          {
            label: isUrdu ? 'وثیقہ رجسٹر' : 'Register',
            count: Array.isArray(data.waseeqa_register) ? data.waseeqa_register.length : 0,
          },
          {
            label: isUrdu ? 'چیمبر اسٹاف' : 'Staff',
            count: Array.isArray(data.chamber_staff) ? data.chamber_staff.length : 0,
          },
          {
            label: isUrdu ? 'اسنیپٹس' : 'Snippets',
            count: Array.isArray(data.vendor_snippets) ? data.vendor_snippets.length : 0,
          },
          {
            label: isUrdu ? 'درخواستیں' : 'Requests',
            count: Array.isArray(data.template_requests) ? data.template_requests.length : 0,
          },
        ],
      });
    } catch {
      setJsonFeedback({
        ok: false,
        text: isUrdu ? 'JSON فائل پڑھی نہیں جا سکی۔' : 'Could not parse the selected JSON file.',
      });
    }
  };

  const handleConfirmChamberRestore = async () => {
    if (!pendingRaw) return;
    setBusy(true);
    try {
      await PersistentVault.createCheckpoint(
        isUrdu ? 'بحالی سے پہلے خودکار محفوظ کاپی' : 'Auto-backup before Chamber JSON restore',
        'manual'
      );
      const res = StorageService.importVendorChamberBackup(
        currentUser,
        pendingRaw,
        restoreMode
      );
      if (res.success) {
        await PersistentVault.mirrorAllFromLocalStorage().catch(() => {});
        onRefreshData();
        await refreshPanel();
        setPendingRaw(null);
        setPendingPreview(null);
        setJsonFeedback({
          ok: true,
          text: isUrdu
            ? `چیمبر بیک اپ کامیابی سے ${restoreMode === 'merge' ? 'ضم' : 'بحال'} ہو گیا! (${res.restoredCounts?.documents || 0} دستاویزات، ${res.restoredCounts?.clients || 0} کلائنٹس، ${res.restoredCounts?.waseeqa_register || 0} رجسٹر اندراجات)`
            : `Chamber backup ${restoreMode === 'merge' ? 'merged' : 'restored'} (${res.restoredCounts?.documents || 0} deeds, ${res.restoredCounts?.clients || 0} clients, ${res.restoredCounts?.waseeqa_register || 0} register entries).`,
        });
      } else {
        setJsonFeedback({
          ok: false,
          text: res.error || 'Chamber restore failed.',
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCreateCheckpoint = async () => {
    setBusy(true);
    try {
      await PersistentVault.createCheckpoint(
        isUrdu
          ? `چیمبر دستی چیک پوائنٹ (${new Date().toLocaleTimeString()})`
          : `Chamber Manual Snapshot (${new Date().toLocaleTimeString()})`,
        'manual'
      );
      await refreshPanel();
      setCloudMsg({
        ok: true,
        text: isUrdu
          ? 'لوکل محفوظ چیک پوائنٹ (IndexedDB) فوری طور پر محفوظ کر لیا گیا!'
          : 'Local IndexedDB recovery checkpoint saved!',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleMergeCheckpoint = async (cpId: string) => {
    setBusy(true);
    try {
      const res = await PersistentVault.restoreCheckpoint(cpId, 'merge');
      if (res.success) {
        onRefreshData();
        await refreshPanel();
        setCloudMsg({
          ok: true,
          text: isUrdu
            ? `چیک پوائنٹ محفوظ طریقے سے ضم ہو گیا (${res.mergedRecords} ریکارڈز بحال ہوئے)۔`
            : `Checkpoint merged safely (${res.mergedRecords} records restored).`,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-xs"
      dir={isUrdu ? 'rtl' : 'ltr'}
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold truncate">
                {isUrdu
                  ? 'اپ ڈیٹ سے محفوظ چیمبر بیک اپ و کلاؤڈ والٹ'
                  : 'Update-Proof Chamber Backup & Cloud Vault'}
              </h2>
              <p className="text-[11px] text-emerald-100/90 truncate">
                {isUrdu
                  ? 'آپ کی محفوظ دستاویزات، کلائنٹس، وثیقہ رجسٹر، اسٹاف اور سیٹنگز ہر اپ ڈیٹ میں محفوظ رہیں گی۔'
                  : 'Your saved deeds, clients, Waseeqa Register, staff, and print settings stay protected across updates.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {/* Cloud Sync Section */}
          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-700/50 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    {isUrdu
                      ? 'گوگل فائربیس کلاؤڈ والٹ (Cloud Sync)'
                      : 'Google Firestore Cloud Vault'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                  {isUrdu
                    ? 'کسی بھی ڈیوائس یا نئی اپ ڈیٹ پر لاگ ان کر کے اپنا پورا چیمبر ڈیٹا واپس لائیں۔'
                    : 'Sync your private chamber to Google Firestore so updates or browser resets never lose your work.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!fbAuthStatus.connected ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleConnectGoogle}
                    className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5 shadow-xs"
                  >
                    {busy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CloudUpload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isUrdu ? 'گوگل کلاؤڈ منسلک کریں' : 'Connect Google Cloud'}
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleSyncChamberNow}
                      className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-1.5"
                    >
                      {busy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" />
                      )}
                      <span>{isUrdu ? 'ابھی کلاؤڈ بیک اپ کریں' : 'Sync Chamber Now'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handlePullChamberFromCloud}
                      className="px-3 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold inline-flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'کلاؤڈ سے بحال کریں' : 'Restore & Merge'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[10px] uppercase font-mono text-slate-500">
                  {isUrdu ? 'کلاؤڈ اکاؤنٹ' : 'Cloud Account'}
                </div>
                <div
                  className={`font-bold truncate ${
                    fbAuthStatus.connected
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {fbAuthStatus.connected
                    ? fbAuthStatus.email || (isUrdu ? 'منسلک' : 'Connected')
                    : isUrdu
                    ? 'منسلک نہیں (لوکل والٹ فعال)'
                    : 'Not Linked (Local Active)'}
                </div>
                {protectionPrefs.last_cloud_sync_at && (
                  <div className="text-[10px] text-slate-500 font-mono">
                    {new Date(protectionPrefs.last_cloud_sync_at).toLocaleString()}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[10px] uppercase font-mono text-slate-500">
                  {isUrdu ? 'لوکل انڈیکسڈ ڈی بی' : 'Local IndexedDB Mirror'}
                </div>
                <div className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {vaultOverview.indexedDbAvailable
                      ? isUrdu
                        ? `فعال (${vaultOverview.mirroredKeyCount} سیکشنز)`
                        : `Active (${vaultOverview.mirroredKeyCount} keys)`
                      : isUrdu
                      ? 'غیر دستیاب'
                      : 'Unavailable'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  Schema: {vaultOverview.schemaVersion}
                </div>
              </div>

              <label className="p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {isUrdu ? 'آٹو کلاؤڈ سنک' : 'Auto Cloud Sync'}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {isUrdu
                      ? 'ہر تبدیلی پر خودکار محفوظ'
                      : 'Auto-backup every change'}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={protectionPrefs.auto_cloud_sync_enabled}
                  onChange={(e) => handleToggleAutoSync(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
              </label>
            </div>

            {cloudMsg && (
              <div
                className={`p-3 rounded-lg border flex items-center gap-2 ${
                  cloudMsg.ok
                    ? 'bg-emerald-100/80 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-100/80 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
                }`}
              >
                {cloudMsg.ok ? (
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
                )}
                <span>{cloudMsg.text}</span>
              </div>
            )}
          </div>

          {/* Chamber JSON File Backup & Safe Merge Restore */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    {isUrdu
                      ? 'چیمبر JSON بیک اپ فائل ڈاؤن لوڈ و بحالی'
                      : 'Chamber JSON Export & Safe Merge Restore'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'اپنی تمام دستاویزات، کلائنٹس، وثیقہ رجسٹر، اسٹاف اور اسنیپٹس کی JSON کاپی ڈاؤن لوڈ رکھیں۔'
                    : 'Download your private chamber archive (.json) and safely merge it back anytime without losing newer work.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadChamberJson}
                  className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'JSON بیک اپ ڈاؤن لوڈ' : 'Download Backup (.json)'}</span>
                </button>
                <label className="px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'JSON سے بحال کریں' : 'Restore / Merge (.json)'}</span>
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleSelectChamberJson}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {jsonFeedback && (
              <div
                className={`p-3 rounded-lg border flex items-center gap-2 ${
                  jsonFeedback.ok
                    ? 'bg-emerald-100/80 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-200'
                    : 'bg-rose-100/80 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
                }`}
              >
                {jsonFeedback.ok ? (
                  <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0" />
                )}
                <span>{jsonFeedback.text}</span>
              </div>
            )}

            {pendingPreview && (
              <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-amber-900 dark:text-amber-300">
                    {pendingPreview.filename}
                  </span>
                  {pendingPreview.exportedAt && (
                    <span className="font-mono text-[10px] text-slate-600 dark:text-slate-300">
                      {new Date(pendingPreview.exportedAt).toLocaleString()}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {pendingPreview.counts.map((c) => (
                    <div
                      key={c.label}
                      className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center"
                    >
                      <div className="text-sm font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                        {c.count}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{c.label}</div>
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[11px]">
                  <label className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300 cursor-pointer">
                    <input
                      type="radio"
                      name="vendorRestoreMode"
                      checked={restoreMode === 'merge'}
                      onChange={() => setRestoreMode('merge')}
                    />
                    <span>
                      {isUrdu
                        ? 'محفوظ ضم (Merge — موجودہ ڈیٹا محفوظ رہے گا)'
                        : 'Safe Merge (Keep current + add missing)'}
                    </span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300 cursor-pointer">
                    <input
                      type="radio"
                      name="vendorRestoreMode"
                      checked={restoreMode === 'replace'}
                      onChange={() => setRestoreMode('replace')}
                    />
                    <span>{isUrdu ? 'مکمل تبدیلی (Replace)' : 'Full Replace'}</span>
                  </label>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingRaw(null);
                      setPendingPreview(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold"
                  >
                    {isUrdu ? 'منسوخ' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleConfirmChamberRestore}
                    className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'تصدیق و بحال کریں' : 'Confirm Restore'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Local Pre-Update & Daily Recovery Checkpoints */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <History className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>
                    {isUrdu
                      ? 'اپ ڈیٹ سے پہلے اور روزانہ کے محفوظ چیک پوائنٹس'
                      : 'Pre-Update & Daily Recovery Checkpoints'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isUrdu
                    ? 'سافٹ ویئر کی ہر اپ ڈیٹ سے پہلے خودکار محفوظ کاپی بنتی ہے۔'
                    : 'Saved automatically before every schema update and daily so you can merge back anytime.'}
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleCreateCheckpoint}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold inline-flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5 text-amber-400" />
                <span>{isUrdu ? 'ابھی چیک پوائنٹ محفوظ کریں' : 'Save Checkpoint'}</span>
              </button>
            </div>

            {checkpoints.length === 0 ? (
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 text-center">
                {isUrdu
                  ? 'ابھی کوئی چیک پوائنٹ موجود نہیں۔'
                  : 'No checkpoints saved yet. Click "Save Checkpoint" to create one.'}
              </div>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {checkpoints.map((cp) => (
                  <div
                    key={cp.id}
                    className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-slate-800 text-amber-900 dark:text-amber-300 font-mono text-[10px] uppercase font-bold">
                          {cp.reason}
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {cp.label}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {new Date(cp.createdAt).toLocaleString()} · {cp.summary.documents} deeds ·{' '}
                        {cp.summary.clients} clients · {cp.summary.waseeqaEntries} register
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMergeCheckpoint(cp.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold inline-flex items-center gap-1.5 shrink-0"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>{isUrdu ? 'محفوظ ضم بحالی' : 'Merge Restore'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold"
          >
            {isUrdu ? 'بند کریں' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
