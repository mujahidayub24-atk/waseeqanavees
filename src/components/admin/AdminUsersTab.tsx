import React, { useState, useEffect, useCallback } from 'react';
import { User, AdminRoleType, AdminModuleKey } from '../../types';
import {
  StorageService,
  ALL_ADMIN_MODULES,
  DEFAULT_ROLE_PERMISSIONS,
  getEffectiveAdminRole,
  getEffectiveAdminPermissions,
  getCategoryAuthorities,
  CategoryAuthorityFlags,
  OWNER_ACCOUNT_IDS,
  OwnerAccountSlot,
} from '../../services/storage';
import { auth, signInWithGooglePopup } from '../../firebase';
import { getStoredOwnerAdminToken } from '../../services/apiAuth';
import {
  Shield,
  UserPlus,
  Edit,
  CheckCircle2,
  XCircle,
  Lock,
  ToggleLeft,
  ToggleRight,
  KeyRound,
  ArrowRightLeft,
  Loader2,
  UserCheck,
  User as UserIcon,
  Trash2,
  Eye,
  EyeOff,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';

interface AdminUsersTabProps {
  currentUser: User;
  lang: 'ur' | 'en';
  canWrite: boolean;
  onRefreshAll: () => void;
  ownerWorkspaceUnlocked?: boolean;
  onSwitchOwnerRole?: (slot: OwnerAccountSlot) => void;
}

const ROLE_META: Record<AdminRoleType, { labelEn: string; labelUr: string; descEn: string }> = {
  master_admin: {
    labelEn: 'Master Admin',
    labelUr: 'ماسٹر ایڈمن',
    descEn: 'Unrestricted access to all modules, RBAC, and security settings.',
  },
  vendor_manager: {
    labelEn: 'Vendor Manager',
    labelUr: 'وینڈر مینیجر',
    descEn: 'Manage vendor approvals, profiles, statuses, and documents.',
  },
  package_manager: {
    labelEn: 'Package Manager',
    labelUr: 'پیکج مینیجر',
    descEn: 'Create/edit packages, permissions matrix, and renewals.',
  },
  deed_manager: {
    labelEn: 'Deed Manager',
    labelUr: 'وثائق مینیجر',
    descEn: 'Manage categories, pre-built forms, deed templates, and versions.',
  },
  finance_manager: {
    labelEn: 'Finance Manager',
    labelUr: 'فنانس مینیجر',
    descEn: 'Confirm payments, generate receipts, and export finance reports.',
  },
  read_only_admin: {
    labelEn: 'Read-Only Admin',
    labelUr: 'صرف مشاہدہ ایڈمن',
    descEn: 'Inspect dashboards and reports without write/mutation rights.',
  },
};

const MODULE_LABELS: Record<AdminModuleKey, { en: string; ur: string }> = {
  dashboard: { en: 'Dashboard', ur: 'ڈیش بورڈ' },
  vendors: { en: 'Vendors', ur: 'وینڈرز' },
  packages: { en: 'Packages & Subscriptions', ur: 'پیکجز و تجدید' },
  deeds: { en: 'Deeds, Forms & Versions', ur: 'وثائق و فارمز' },
  clients: { en: 'Client Management', ur: 'کلائنٹ مینجمنٹ' },
  finance: { en: 'Payment & Finance', ur: 'ادائیگیاں و فنانس' },
  qr_printing: { en: 'QR Printing Control', ur: 'کیو آر پرنٹنگ کنٹرول' },
  announcements: { en: 'Portal Announcements', ur: 'پورٹل اعلانات (Announcement)' },
  admin_users: { en: 'Admin Users & Roles', ur: 'ایڈمن یوزرز' },
  reports: { en: 'Reports & Exports', ur: 'رپورٹس' },
  settings: { en: 'Settings & Security', ur: 'ترتیبات و سیکیورٹی' },
  content: { en: 'Website CMS', ur: 'ویب سائٹ مواد' },
  logs: { en: 'Audit Logs', ur: 'آڈٹ لاگز' },
};

export const AdminUsersTab: React.FC<AdminUsersTabProps> = ({
  currentUser,
  lang,
  canWrite,
  onRefreshAll,
  ownerWorkspaceUnlocked = false,
  onSwitchOwnerRole,
}) => {
  const isUrdu = lang === 'ur';
  const adminUsers = StorageService.getAdminUsers();
  const ownerAccounts = StorageService.ensureOwnerAccountsPresent();

  type SlotStatus = { email: string; hasPassword: boolean; updatedAt: string | null };
  const [ownerCredStatus, setOwnerCredStatus] = useState<Partial<Record<OwnerAccountSlot, SlotStatus>>>({});
  const [credEditingSlot, setCredEditingSlot] = useState<OwnerAccountSlot | null>(null);
  const [credNewPassword, setCredNewPassword] = useState('');
  const [credConfirmPassword, setCredConfirmPassword] = useState('');
  const [credCurrentAdminPass, setCredCurrentAdminPass] = useState('');
  const [showCredPassword, setShowCredPassword] = useState(false);
  const [credCopied, setCredCopied] = useState(false);
  const [credBusy, setCredBusy] = useState(false);
  const [credNotice, setCredNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const generateStrongCredPassword = () => {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const digits = '23456789';
    const symbols = '!@#$%&*';
    const all = upper + lower + digits + symbols;
    const pick = (pool: string) => {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return pool[buf[0] % pool.length];
    };
    const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
    for (let i = 0; i < 10; i++) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      const j = buf[0] % (i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    const generated = chars.join('');
    setCredNewPassword(generated);
    setCredConfirmPassword(generated);
    setShowCredPassword(true);
    setCredCopied(false);
  };

  const handleCopyCredPassword = async () => {
    if (!credNewPassword) return;
    try {
      await navigator.clipboard.writeText(credNewPassword);
      setCredCopied(true);
      setTimeout(() => setCredCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const loadOwnerCredentialStatus = useCallback(async () => {
    try {
      const resp = await fetch('/api/auth/owner-credentials/status');
      if (!resp.ok) return;
      const data = (await resp.json()) as { slots?: Partial<Record<OwnerAccountSlot, SlotStatus>> };
      if (data?.slots) {
        setOwnerCredStatus(data.slots);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadOwnerCredentialStatus();
  }, [loadOwnerCredentialStatus]);

  const handleSaveOwnerPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!credEditingSlot || !canWrite) return;
    setCredNotice(null);

    if (credNewPassword.length < 6) {
      setCredNotice({
        type: 'err',
        text: isUrdu ? 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے۔' : 'Password must be at least 6 characters.',
      });
      return;
    }
    if (credNewPassword !== credConfirmPassword) {
      setCredNotice({
        type: 'err',
        text: isUrdu ? 'پاس ورڈ اور کنفرم پاس ورڈ مماثل نہیں ہیں۔' : 'Passwords do not match.',
      });
      return;
    }

    setCredBusy(true);
    try {
      let idToken = '';
      if (auth.currentUser && (auth.currentUser.email || '').toLowerCase() === 'mujahidayub24@gmail.com') {
        idToken = await auth.currentUser.getIdToken().catch(() => '');
      }
      const ownerToken = getStoredOwnerAdminToken();

      if (!idToken && !ownerToken && !credCurrentAdminPass.trim()) {
        try {
          const fbUser = await signInWithGooglePopup();
          if ((fbUser.email || '').toLowerCase() === 'mujahidayub24@gmail.com') {
            idToken = await fbUser.getIdToken();
          }
        } catch {
          // ignore popup cancel; server will respond with explicit 401 message
        }
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) headers.Authorization = `Bearer ${idToken}`;
      if (ownerToken) headers['X-Owner-Token'] = ownerToken;

      const resp = await fetch('/api/auth/owner-credentials/set', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          slot: credEditingSlot,
          email: ownerAccounts[credEditingSlot].email,
          password: credNewPassword,
          currentAdminPassword: credCurrentAdminPass.trim() || undefined,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!resp.ok || !data.ok) {
        setCredNotice({
          type: 'err',
          text: data.error || (isUrdu ? 'پاس ورڈ محفوظ نہیں ہو سکا۔' : 'Could not update owner credential.'),
        });
        return;
      }

      setCredNotice({
        type: 'ok',
        text: isUrdu
          ? `${credEditingSlot.toUpperCase()} آئی ڈی کا براہِ راست لاگ اِن پاس ورڈ محفوظ ہو گیا۔`
          : `Direct server password updated for ${credEditingSlot.toUpperCase()} ID.`,
      });
      setCredEditingSlot(null);
      setCredNewPassword('');
      setCredConfirmPassword('');
      setCredCurrentAdminPass('');
      await loadOwnerCredentialStatus();
    } finally {
      setCredBusy(false);
    }
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [adminRole, setAdminRole] = useState<AdminRoleType>('vendor_manager');
  const [permissions, setPermissions] = useState<AdminModuleKey[]>(DEFAULT_ROLE_PERMISSIONS.vendor_manager);
  const [catAuth, setCatAuth] = useState<CategoryAuthorityFlags>({
    can_create: true,
    can_edit: true,
    can_delete: true,
    can_share: true,
  });
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');
  const [adminToDelete, setAdminToDelete] = useState<User | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingId(null);
    setFullName('');
    setEmail('');
    setMobile('');
    setAdminRole('vendor_manager');
    setPermissions([...DEFAULT_ROLE_PERMISSIONS.vendor_manager]);
    setCatAuth({ can_create: true, can_edit: true, can_delete: true, can_share: true });
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (u: User) => {
    const role = getEffectiveAdminRole(u);
    setEditingId(u.id);
    setFullName(u.full_name);
    setEmail(u.email);
    setMobile(u.mobile);
    setAdminRole(role);
    setPermissions(getEffectiveAdminPermissions(u));
    setCatAuth(getCategoryAuthorities(u));
    setIsActive(u.is_active ?? true);
    setFormError('');
    setModalOpen(true);
  };

  const handleRoleChange = (nextRole: AdminRoleType) => {
    setAdminRole(nextRole);
    setPermissions([...DEFAULT_ROLE_PERMISSIONS[nextRole]]);
    const enabled = nextRole !== 'read_only_admin';
    setCatAuth({
      can_create: enabled,
      can_edit: enabled,
      can_delete: enabled,
      can_share: enabled,
    });
  };

  const toggleModulePermission = (mod: AdminModuleKey) => {
    setPermissions((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWrite) return;
    setFormError('');

    const res = StorageService.saveAdminUser(
      {
        id: editingId || undefined,
        full_name: fullName,
        email,
        mobile,
        admin_role: adminRole,
        admin_permissions: permissions,
        category_authorities: catAuth,
        is_active: isActive,
      },
      currentUser
    );

    if (!res.success) {
      setFormError(
        res.error === 'EMAIL_ALREADY_EXISTS'
          ? isUrdu
            ? 'یہ ای میل پہلے سے موجود ہے۔'
            : 'Email address already exists.'
          : res.error === 'MOBILE_ALREADY_EXISTS'
          ? isUrdu
            ? 'یہ موبائل نمبر پہلے سے موجود ہے۔'
            : 'Mobile number already exists.'
          : res.error || 'Failed to save admin user.'
      );
      return;
    }

    setModalOpen(false);
    onRefreshAll();
  };

  const handleToggleActive = (userId: string) => {
    if (!canWrite) return;
    const res = StorageService.toggleAdminUserActive(userId, currentUser);
    if (!res.success) {
      setFormError(res.error || 'Operation blocked');
      return;
    }
    onRefreshAll();
  };

  return (
    <div className="space-y-4">
      {/* Owner 3-ID Clean Portal Accounts Card */}
      <div className="bg-slate-900 border border-amber-500/30 rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span>
                {isUrdu
                  ? 'مالک کے 3 خالص پورٹل آئی ڈیز (Admin · Vendor V001 · Normal User)'
                  : 'Owner Portal IDs (Admin · Vendor V001 · Normal User)'}
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isUrdu
                ? 'تمام جعلی/ڈیمو آئی ڈیز ختم کر دی گئی ہیں۔ آپ کے 3 ذاتی آئی ڈیز ہر رول کے معائنہ اور براہِ راست لاگ اِن کے لیے فعال ہیں۔'
                : 'Legacy demo accounts are purged. Use these 3 clean owner accounts to inspect every workspace or set direct server passwords.'}
            </p>
          </div>
          {ownerWorkspaceUnlocked && (
            <span className="px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 text-[10px] font-mono font-bold self-start sm:self-center">
              OWNER WORKSPACE UNLOCKED
            </span>
          )}
        </div>

        {credNotice && (
          <div
            className={`p-2.5 rounded-lg border text-xs ${
              credNotice.type === 'ok'
                ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                : 'bg-rose-950/60 border-rose-700 text-rose-200'
            }`}
          >
            {credNotice.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(
            [
              {
                slot: 'admin' as OwnerAccountSlot,
                user: ownerAccounts.admin,
                titleEn: '1. Super Admin ID',
                titleUr: '1۔ سپر ایڈمن آئی ڈی',
                roleBadge: 'MASTER ADMIN',
                icon: Shield,
                accentClass: 'text-amber-400 border-amber-500/30',
              },
              {
                slot: 'vendor' as OwnerAccountSlot,
                user: ownerAccounts.vendor,
                titleEn: '2. Vendor Chamber ID',
                titleUr: '2۔ وینڈر چیمبر آئی ڈی',
                roleBadge: `VENDOR · ${ownerAccounts.vendor.vendor_code || 'V001'}`,
                icon: UserCheck,
                accentClass: 'text-emerald-400 border-emerald-500/30',
              },
              {
                slot: 'user' as OwnerAccountSlot,
                user: ownerAccounts.user,
                titleEn: '3. Normal User ID',
                titleUr: '3۔ نارمل یوزر آئی ڈی',
                roleBadge: 'NORMAL USER',
                icon: UserIcon,
                accentClass: 'text-sky-400 border-sky-500/30',
              },
            ] as const
          ).map((card) => {
            const Icon = card.icon;
            const status = ownerCredStatus[card.slot];
            const isCurrent = currentUser.id === OWNER_ACCOUNT_IDS[card.slot];
            return (
              <div
                key={card.slot}
                className={`p-3.5 rounded-xl bg-slate-950 border ${
                  isCurrent ? 'border-emerald-500/70' : 'border-slate-800'
                } space-y-2.5 flex flex-col justify-between`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 shrink-0 ${card.accentClass.split(' ')[0]}`} />
                      <span>{isUrdu ? card.titleUr : card.titleEn}</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-mono text-slate-300">
                      {card.roleBadge}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-300 truncate">{card.user.email}</div>
                  <div className="text-[10px] font-mono text-slate-500">
                    ID: {card.user.id} ·{' '}
                    <span className={status?.hasPassword ? 'text-emerald-400' : 'text-amber-400'}>
                      {status?.hasPassword
                        ? isUrdu
                          ? 'پاس ورڈ سیٹ ہے'
                          : 'Password Set'
                        : isUrdu
                        ? 'پاس ورڈ سیٹ نہیں'
                        : 'No Direct Password'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/80">
                  {onSwitchOwnerRole && (
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => onSwitchOwnerRole(card.slot)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-400 text-white text-[11px] font-bold inline-flex items-center justify-center gap-1"
                    >
                      <ArrowRightLeft className="w-3 h-3 shrink-0" />
                      <span>
                        {isCurrent
                          ? isUrdu
                            ? 'موجودہ فعال'
                            : 'Active Now'
                          : isUrdu
                          ? 'سوئچ و معائنہ'
                          : 'Switch & Inspect'}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canWrite}
                    onClick={() => {
                      setCredEditingSlot(credEditingSlot === card.slot ? null : card.slot);
                      setCredNewPassword('');
                      setCredConfirmPassword('');
                      setCredNotice(null);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-slate-700 text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <KeyRound className="w-3 h-3 shrink-0" />
                    <span>{isUrdu ? 'پاس ورڈ' : status?.hasPassword ? 'Update Pass' : 'Set Pass'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {credEditingSlot && (
          <form
            onSubmit={handleSaveOwnerPassword}
            className="p-3.5 rounded-xl bg-slate-950 border border-amber-500/40 space-y-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-amber-300">
                {isUrdu
                  ? `${credEditingSlot.toUpperCase()} آئی ڈی (${ownerAccounts[credEditingSlot].email}) کا پاس ورڈ سیٹ/تبدیل کریں`
                  : `Set / Update Direct Server Password for ${credEditingSlot.toUpperCase()} (${ownerAccounts[credEditingSlot].email})`}
              </div>
              <button
                type="button"
                onClick={() => setCredEditingSlot(null)}
                className="text-slate-400 hover:text-white"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/70 border border-slate-800 rounded-lg px-3 py-2">
              <span className="text-[11px] text-slate-400">
                {isUrdu
                  ? 'مضبوط پاس ورڈ خودکار بنائیں یا ظاہر کر کے کاپی کریں:'
                  : 'Generate a strong random password or reveal to verify:'}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={generateStrongCredPassword}
                  className="px-2.5 py-1 rounded bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-emerald-300 font-semibold text-[11px] inline-flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>{isUrdu ? 'مضبوط پاس ورڈ بنائیں' : 'Generate Strong'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCredPassword((v) => !v)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-[11px] inline-flex items-center gap-1"
                >
                  {showCredPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{showCredPassword ? (isUrdu ? 'چھپائیں' : 'Hide') : isUrdu ? 'دکھائیں' : 'Show'}</span>
                </button>
                {credNewPassword && (
                  <button
                    type="button"
                    onClick={handleCopyCredPassword}
                    className="px-2.5 py-1 rounded bg-amber-400/15 border border-amber-400/40 hover:bg-amber-400/25 text-amber-300 font-semibold text-[11px] inline-flex items-center gap-1"
                  >
                    {credCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{credCopied ? (isUrdu ? 'کاپی ہو گیا' : 'Copied') : isUrdu ? 'کاپی' : 'Copy'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type={showCredPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={credNewPassword}
                onChange={(e) => setCredNewPassword(e.target.value)}
                placeholder={isUrdu ? 'نیا پاس ورڈ (کم از کم 6 حروف)' : 'New Password (min 6 chars)'}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
              />
              <input
                type={showCredPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={credConfirmPassword}
                onChange={(e) => setCredConfirmPassword(e.target.value)}
                placeholder={isUrdu ? 'پاس ورڈ دوبارہ درج کریں' : 'Confirm New Password'}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
              />
              <input
                type="password"
                value={credCurrentAdminPass}
                onChange={(e) => setCredCurrentAdminPass(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'موجودہ ایڈمن پاس ورڈ (اگر Google سیشن نہ ہو)'
                    : 'Current Admin Pass (optional if Google signed in)'
                }
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-white"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCredEditingSlot(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={credBusy}
                className="px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-bold inline-flex items-center gap-1.5"
              >
                {credBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isUrdu ? 'سرور پر محفوظ کریں' : 'Save Server Credential'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Top Action Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white font-serif">
            {isUrdu ? 'ایڈمن یوزرز اور رول بیسڈ رسائی (RBAC)' : 'Admin Users & Role-Based Access Control'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {isUrdu
              ? 'ماسٹر ایڈمن، وینڈر/پیکج/وثائق/فنانس مینیجرز اور ریڈ اونلی اکاؤنٹس کا انتظام کریں۔'
              : 'Configure Master Admin, Domain Managers, Read-Only Admin, and custom module permissions.'}
          </p>
        </div>

        <button
          type="button"
          disabled={!canWrite}
          onClick={openCreateModal}
          className="px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>{isUrdu ? 'نیا ایڈمن بنائیں' : 'Add Admin User'}</span>
        </button>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-700/60 text-emerald-200 text-xs flex items-center justify-between gap-2">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-emerald-300 hover:text-white">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Admin Users Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">{isUrdu ? 'نام و ای میل' : 'Admin Account'}</th>
                <th className="py-3 px-4">{isUrdu ? 'موبائل' : 'Mobile'}</th>
                <th className="py-3 px-4">{isUrdu ? 'ایڈمن رول' : 'Role'}</th>
                <th className="py-3 px-4">{isUrdu ? 'مجاز ماڈیولز' : 'Modules'}</th>
                <th className="py-3 px-4">{isUrdu ? 'حیثیت / آخری لاگ اِن' : 'Status / Last Login'}</th>
                <th className="py-3 px-4 text-end">{isUrdu ? 'اختیارات' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {adminUsers.map((u) => {
                const effRole = getEffectiveAdminRole(u);
                const effPerms = getEffectiveAdminPermissions(u);
                const isMasterProtected = u.id === 'usr-admin-1';
                const active = u.is_active ?? true;
                return (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{u.full_name}</span>
                        {isMasterProtected && (
                          <span className="text-[10px] font-mono text-amber-300">(Root)</span>
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">{u.email}</div>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-300">{u.mobile}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-amber-300">
                        {isUrdu ? ROLE_META[effRole].labelUr : ROLE_META[effRole].labelEn}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">{effRole}</div>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-slate-300">
                      <div>{effPerms.map((m) => (isUrdu ? MODULE_LABELS[m].ur : MODULE_LABELS[m].en)).join(' · ')}</div>
                      {(() => {
                        const ca = getCategoryAuthorities(u);
                        const flags = [
                          ca.can_create ? (isUrdu ? 'تخلیق' : 'Create') : null,
                          ca.can_edit ? (isUrdu ? 'ترمیم' : 'Edit') : null,
                          ca.can_delete ? (isUrdu ? 'حذف' : 'Delete') : null,
                          ca.can_share ? (isUrdu ? 'شیئر' : 'Share') : null,
                        ].filter(Boolean);
                        return (
                          <div className="text-[10px] font-mono text-sky-300 mt-0.5">
                            {isUrdu ? 'کیٹیگری اختیار:' : 'Category Auth:'}{' '}
                            {flags.length > 0 ? flags.join(' · ') : isUrdu ? 'کوئی نہیں' : 'None'}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-[11px]">
                      <div className={active ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {active ? 'ACTIVE' : 'INACTIVE'}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : 'Never'}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-end">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!canWrite}
                          onClick={() => openEditModal(u)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 inline-flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3 text-amber-400" />
                          <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                        </button>
                        {!isMasterProtected && (
                          <>
                            <button
                              type="button"
                              disabled={!canWrite || u.id === currentUser.id}
                              onClick={() => handleToggleActive(u.id)}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 inline-flex items-center gap-1 text-slate-200"
                            >
                              {active ? (
                                <ToggleRight className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <ToggleLeft className="w-3.5 h-3.5 text-slate-400" />
                              )}
                              <span>{active ? (isUrdu ? 'معطل' : 'Disable') : (isUrdu ? 'فعال' : 'Enable')}</span>
                            </button>
                            <button
                              type="button"
                              disabled={!canWrite || u.id === currentUser.id}
                              onClick={() => setAdminToDelete(u)}
                              className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 disabled:opacity-40 text-rose-300 border border-rose-700/60"
                              title={isUrdu ? 'ایڈمن صارف حذف کریں' : 'Delete Admin User'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {adminToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                <span>{isUrdu ? 'ایڈمن صارف حذف کرنے کی تصدیق' : 'Confirm Delete Admin User'}</span>
              </h3>
              <button type="button" onClick={() => setAdminToDelete(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isUrdu
                ? `کیا آپ واقعی ایڈمن "${adminToDelete.full_name}" (${adminToDelete.email}) کو مستقل طور پر حذف کرنا چاہتے ہیں؟`
                : `Are you sure you want to permanently remove admin user "${adminToDelete.full_name}" (${adminToDelete.email})?`}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdminToDelete(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = StorageService.deleteAdminUser(adminToDelete.id, currentUser);
                  setAdminToDelete(null);
                  if (!res.success) {
                    setNotice(res.error || 'Could not delete admin user.');
                  } else {
                    setNotice(isUrdu ? 'ایڈمن صارف حذف کر دیا گیا۔' : 'Admin user deleted.');
                    onRefreshAll();
                  }
                  setTimeout(() => setNotice(null), 3500);
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                {isUrdu ? 'حذف کریں' : 'Delete Admin'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Admin User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <span>
                  {editingId
                    ? isUrdu
                      ? 'ایڈمن اکاؤنٹ میں ترمیم'
                      : 'Edit Admin User'
                    : isUrdu
                    ? 'نیا ایڈمن صارف شامل کریں'
                    : 'Create New Admin User'}
                </span>
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 overflow-y-auto space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-700 text-rose-200">{formError}</div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">{isUrdu ? 'مکمل نام *' : 'Full Name *'}</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">{isUrdu ? 'ای میل *' : 'Email *'}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">{isUrdu ? 'موبائل نمبر *' : 'Mobile *'}</label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono"
                  />
                </div>
                <div className="flex flex-col justify-center rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200 mb-0.5">
                    {isUrdu ? 'تصدیق و سائن اِن (Authentication)' : 'Firebase Sign-In Access'}
                  </span>
                  <span>
                    {isUrdu
                      ? 'یہ ایڈمن یوزر اپنے اسی ای میل سے Google Sign-In یا Firebase پاس ورڈ ری سیٹ کے ذریعے لاگ اِن کرے گا۔'
                      : 'This admin signs in with Google or Firebase Email/Password using this email.'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1 font-medium">{isUrdu ? 'ایڈمن رول' : 'Admin Role'}</label>
                  <select
                    value={adminRole}
                    disabled={editingId === 'usr-admin-1'}
                    onChange={(e) => handleRoleChange(e.target.value as AdminRoleType)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white disabled:opacity-60"
                  >
                    {(Object.keys(ROLE_META) as AdminRoleType[]).map((r) => (
                      <option key={r} value={r}>
                        {isUrdu ? ROLE_META[r].labelUr : ROLE_META[r].labelEn} ({r})
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-slate-400 mt-1">{ROLE_META[adminRole].descEn}</p>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      disabled={editingId === 'usr-admin-1'}
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-500"
                    />
                    <span className="text-white font-medium">
                      {isUrdu ? 'ایڈمن اکاؤنٹ فعال رکھیں' : 'Account Active (Allowed to Sign In)'}
                    </span>
                  </label>
                </div>
              </div>

              {/* Module Permissions Matrix */}
              <div className="border border-slate-800 rounded-lg p-3.5 bg-slate-950/60 space-y-2.5">
                <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">
                  {isUrdu ? 'ماڈیول رسائی کی اجازتیں' : 'Allowed Admin Modules'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {ALL_ADMIN_MODULES.map((mod) => {
                    const checked = permissions.includes(mod);
                    return (
                      <label
                        key={mod}
                        className="flex items-center gap-2 p-2 rounded-lg border border-slate-800 bg-slate-900 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          disabled={editingId === 'usr-admin-1'}
                          checked={checked}
                          onChange={() => toggleModulePermission(mod)}
                          className="w-3.5 h-3.5 rounded text-amber-500"
                        />
                        <span className="truncate">{isUrdu ? MODULE_LABELS[mod].ur : MODULE_LABELS[mod].en}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Granular Category Authorities */}
              <div className="border border-slate-800 rounded-lg p-3.5 bg-slate-950/60 space-y-2.5">
                <div className="text-[11px] font-mono uppercase text-sky-400 font-bold">
                  {isUrdu ? 'کیٹیگری اور شیئرنگ اختیارات (Category Authorities)' : 'Category Create / Delete / Share Authorities'}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { key: 'can_create' as const, en: 'Create Categories', ur: 'زمرہ بنانا' },
                    { key: 'can_edit' as const, en: 'Edit Categories', ur: 'زمرہ ترمیم' },
                    { key: 'can_delete' as const, en: 'Delete Categories', ur: 'زمرہ حذف' },
                    { key: 'can_share' as const, en: 'Share & Visibility', ur: 'شیئر اختیار' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 p-2 rounded-lg border border-slate-800 bg-slate-900 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        disabled={editingId === 'usr-admin-1'}
                        checked={catAuth[item.key]}
                        onChange={(e) => setCatAuth((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                        className="w-3.5 h-3.5 rounded text-sky-500"
                      />
                      <span className="truncate">{isUrdu ? item.ur : item.en}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  {isUrdu ? 'منسوخ کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'محفوظ کریں' : 'Save Admin User'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
