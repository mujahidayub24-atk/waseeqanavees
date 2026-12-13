import React from 'react';
import { AdminModuleKey } from '../../types';
import { StorageService, formatPricePkr } from '../../services/storage';
import { REVENUE_HUB_FILES } from '../../data/revenueHubCatalog';
import { authorizedFetch } from '../../services/apiAuth';
import {
  Users,
  UserCheck,
  Clock,
  AlertTriangle,
  UserX,
  Package,
  Layers,
  Calendar,
  RefreshCw,
  FileText,
  CheckCircle2,
  Archive,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
  Search,
  Check,
  MessageCircle,
  Mail,
  Phone,
  FolderOpen,
} from 'lucide-react';

interface AdminContactMessage {
  id: string;
  name: string;
  subject: string;
  message: string;
  email?: string;
  phone?: string;
  source: 'quick_modal' | 'contact_section';
  created_at: string;
  status: 'new' | 'read';
}

export interface AdminDashboardTarget {
  section: AdminModuleKey;
  vendorFilter?: 'all' | 'pending' | 'active' | 'suspended' | 'deactivated' | 'rejected';
  packageSubTab?: 'plans' | 'subscriptions';
  subsSubTab?: 'renewals' | 'payments' | 'expiry';
  deedSubTab?: 'move_files' | 'categories' | 'prebuilt_forms' | 'templates' | 'documents';
  deedStatusFilter?: 'all' | 'published' | 'drafts';
  financeSubTab?: 'ledger' | 'packages' | 'monthly' | 'vendor_ledger';
  financeStatusFilter?: 'all' | 'Pending' | 'Partial' | 'Paid';
}

interface AdminDashboardHomeProps {
  lang: 'ur' | 'en';
  adminName?: string;
  adminRoleLabel?: string;
  onNavigateTarget: (target: AdminDashboardTarget) => void;
  onOpenVendorProfile: (vendorId: string) => void;
  onOpenGlobalSearch?: () => void;
  onOpenTemplateSearch?: () => void;
}

export const AdminDashboardHome: React.FC<AdminDashboardHomeProps> = ({
  lang,
  adminName,
  adminRoleLabel = 'SUPER ADMIN',
  onNavigateTarget,
  onOpenVendorProfile,
  onOpenGlobalSearch,
  onOpenTemplateSearch,
}) => {
  const isUrdu = lang === 'ur';
  const kpis = StorageService.getAdminDashboardKPIs();
  const recentGeneratedDrafts = StorageService.getAllDocumentsForAdmin().slice(0, 5);
  const [quickQuery, setQuickQuery] = React.useState('');
  const [contactMessages, setContactMessages] = React.useState<AdminContactMessage[]>([]);
  const [contactLoading, setContactLoading] = React.useState(false);
  const [markingMessageId, setMarkingMessageId] = React.useState<string | null>(null);

  const loadContactMessages = React.useCallback(async () => {
    setContactLoading(true);
    try {
      const res = await authorizedFetch('/api/contact/messages');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.messages)) {
          setContactMessages(data.messages);
        }
      }
    } catch {
      // ignore transient fetch errors
    } finally {
      setContactLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadContactMessages();
  }, [loadContactMessages]);

  const handleMarkContactRead = async (id: string) => {
    setMarkingMessageId(id);
    try {
      const res = await authorizedFetch(`/api/contact/messages/${encodeURIComponent(id)}/read`, {
        method: 'PATCH',
      });
      if (res.ok) {
        setContactMessages((prev) =>
          prev.map((msg) => (msg.id === id ? { ...msg, status: 'read' } : msg))
        );
      }
    } catch {
      // ignore error
    } finally {
      setMarkingMessageId(null);
    }
  };

  const buildReplyWhatsAppHref = (phone: string, msg: AdminContactMessage) => {
    const raw = phone.replace(/[^\d]/g, '');
    const normalized = raw.startsWith('0') ? `92${raw.slice(1)}` : raw.startsWith('92') ? raw : `92${raw}`;
    const replyText = `Assalam-o-Alaikum ${msg.name}, DEED WRITER Support responding regarding "${msg.subject}": `;
    return `https://wa.me/${normalized}?text=${encodeURIComponent(replyText)}`;
  };

  const unreadContactCount = React.useMemo(
    () => contactMessages.filter((m) => m.status === 'new').length,
    [contactMessages]
  );
  const allTemplates = React.useMemo(() => StorageService.getLegalTemplates(), []);
  const filteredTemplates = React.useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    return allTemplates
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          (t.title_ur || '').toLowerCase().includes(q) ||
          (t.description || '').toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [quickQuery, allTemplates]);
  const activeRatio = kpis.totalVendors > 0 ? Math.min(100, Math.round((kpis.activeVendors / kpis.totalVendors) * 100)) : 0;
  const totalPendingQueue = kpis.pendingVendors + kpis.pendingRenewalRequests + kpis.pendingPayments;

  const vendorCards: Array<{
    id: string;
    label: string;
    value: number;
    subtext: string;
    icon: React.ReactNode;
    accentClass: string;
    target: AdminDashboardTarget;
  }> = [
    {
      id: 'total_vendors',
      label: isUrdu ? 'کل وینڈرز' : 'Total Vendors',
      value: kpis.totalVendors,
      subtext: isUrdu ? 'تمام رجسٹرڈ اکاؤنٹس' : 'All registered vendors',
      icon: <Users className="w-4 h-4 text-slate-300" />,
      accentClass: 'text-white',
      target: { section: 'vendors', vendorFilter: 'all' },
    },
    {
      id: 'active_vendors',
      label: isUrdu ? 'فعال وینڈرز' : 'Active Vendors',
      value: kpis.activeVendors,
      subtext: isUrdu ? 'مسودہ سازی کی اجازت' : 'Cleared to draft',
      icon: <UserCheck className="w-4 h-4 text-emerald-400" />,
      accentClass: 'text-emerald-300',
      target: { section: 'vendors', vendorFilter: 'active' },
    },
    {
      id: 'pending_vendors',
      label: isUrdu ? 'زیرِ التوا منظوری' : 'Pending Approval',
      value: kpis.pendingVendors,
      subtext: isUrdu ? 'منظوری کے منتظر' : 'Awaiting admin review',
      icon: <Clock className="w-4 h-4 text-amber-400" />,
      accentClass: 'text-amber-300',
      target: { section: 'vendors', vendorFilter: 'pending' },
    },
    {
      id: 'suspended_vendors',
      label: isUrdu ? 'معطل وینڈرز' : 'Suspended',
      value: kpis.suspendedVendors,
      subtext: isUrdu ? 'عارضی معطلی' : 'Temporarily paused',
      icon: <AlertTriangle className="w-4 h-4 text-rose-400" />,
      accentClass: 'text-rose-300',
      target: { section: 'vendors', vendorFilter: 'suspended' },
    },
    {
      id: 'deactivated_vendors',
      label: isUrdu ? 'غیر فعال وینڈرز' : 'Deactivated',
      value: kpis.deactivatedVendors,
      subtext: isUrdu ? 'ریکارڈ محفوظ' : 'Records preserved',
      icon: <UserX className="w-4 h-4 text-slate-400" />,
      accentClass: 'text-slate-300',
      target: { section: 'vendors', vendorFilter: 'deactivated' },
    },
  ];

  const packageCards: Array<{
    id: string;
    label: string;
    value: number;
    subtext: string;
    icon: React.ReactNode;
    accentClass: string;
    target: AdminDashboardTarget;
  }> = [
    {
      id: 'total_packages',
      label: isUrdu ? 'کل پیکجز' : 'Package Plans',
      value: kpis.totalPackages,
      subtext: isUrdu ? 'دستیاب پلانز' : 'Active & paused plans',
      icon: <Package className="w-4 h-4 text-sky-400" />,
      accentClass: 'text-sky-300',
      target: { section: 'packages', packageSubTab: 'plans' },
    },
    {
      id: 'active_subs',
      label: isUrdu ? 'فعال سبسکرپشنز' : 'Active Subscriptions',
      value: kpis.activeSubscriptions,
      subtext: isUrdu ? 'جاری وینڈر پیکجز' : 'Running vendor plans',
      icon: <Layers className="w-4 h-4 text-emerald-400" />,
      accentClass: 'text-emerald-300',
      target: { section: 'packages', packageSubTab: 'subscriptions', subsSubTab: 'expiry' },
    },
    {
      id: 'expiring_packages',
      label: isUrdu ? 'ختم ہونے والے (۷ دن)' : 'Expiring (7 Days)',
      value: kpis.expiringPackages,
      subtext: isUrdu ? 'فوری توجہ درکار' : 'Expiring soon',
      icon: <Calendar className="w-4 h-4 text-amber-400" />,
      accentClass: 'text-amber-300',
      target: { section: 'packages', packageSubTab: 'subscriptions', subsSubTab: 'expiry' },
    },
    {
      id: 'expired_packages',
      label: isUrdu ? 'میعاد ختم' : 'Expired Plans',
      value: kpis.expiredPackages,
      subtext: isUrdu ? 'تجدید درکار' : 'Needs renewal',
      icon: <AlertTriangle className="w-4 h-4 text-rose-400" />,
      accentClass: 'text-rose-300',
      target: { section: 'packages', packageSubTab: 'subscriptions', subsSubTab: 'expiry' },
    },
    {
      id: 'pending_renewals',
      label: isUrdu ? 'تجدید درخواستیں' : 'Pending Renewals',
      value: kpis.pendingRenewalRequests,
      subtext: isUrdu ? 'منظوری باقی' : 'Awaiting confirmation',
      icon: <RefreshCw className="w-4 h-4 text-sky-400" />,
      accentClass: 'text-sky-300',
      target: { section: 'packages', packageSubTab: 'subscriptions', subsSubTab: 'renewals' },
    },
  ];

  const activeHubFilesCount = REVENUE_HUB_FILES.filter((f) => {
    if (f.category === 'deed') return false;
    const st = StorageService.getHubFileStatusMap()[f.page];
    return !st || st === 'active';
  }).length;
  const totalCategoriesCount = StorageService.getCategories().length;

  const draftCards: Array<{
    id: string;
    label: string;
    value: number;
    subtext: string;
    icon: React.ReactNode;
    accentClass: string;
    target: AdminDashboardTarget;
  }> = [
    {
      id: 'categories_9',
      label: isUrdu ? 'مرکزی کیٹیگریز (1–9)' : 'Main Categories (1–9)',
      value: totalCategoriesCount,
      subtext: isUrdu ? 'شائع، ان پبلش اور ترتیب' : 'Publish, unpublish & sort',
      icon: <Layers className="w-4 h-4 text-amber-400" />,
      accentClass: 'text-amber-300',
      target: { section: 'deeds', deedSubTab: 'move_files' },
    },
    {
      id: 'open_portal_files',
      label: isUrdu ? 'کھلی پورٹل فائلیں' : 'Open Portal Files',
      value: activeHubFilesCount,
      subtext: isUrdu ? 'فائلیں منتقل و کنٹرول' : 'Move, suspend or delete',
      icon: <FolderOpen className="w-4 h-4 text-emerald-400" />,
      accentClass: 'text-emerald-300',
      target: { section: 'deeds', deedSubTab: 'move_files' },
    },
    {
      id: 'published_deeds',
      label: isUrdu ? 'قانونی ڈرافٹ ٹیمپلیٹس' : 'Draft Templates',
      value: kpis.publishedDeeds,
      subtext: isUrdu ? `کل ${kpis.totalDeeds} میں سے شائع` : `Published of ${kpis.totalDeeds}`,
      icon: <CheckCircle2 className="w-4 h-4 text-sky-400" />,
      accentClass: 'text-sky-300',
      target: { section: 'deeds', deedSubTab: 'templates', deedStatusFilter: 'published' },
    },
    {
      id: 'generated_docs',
      label: isUrdu ? 'تیار شدہ ڈرافٹس' : 'Generated Drafts',
      value: kpis.totalGeneratedDocuments,
      subtext: isUrdu ? 'جاری شدہ سیریل نمبر' : 'Issued with serials',
      icon: <Archive className="w-4 h-4 text-slate-300" />,
      accentClass: 'text-white',
      target: { section: 'deeds', deedSubTab: 'documents' },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Direct Template & Control Search Bar (Unified Across All User Dashboards) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-bold text-white font-serif truncate">
                {isUrdu ? 'ڈائریکٹ ڈرافٹ / پورٹل تلاش' : 'Direct Draft / Portal Search'}
              </h3>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                ({allTemplates.length})
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {isUrdu
                ? 'ٹیمپلیٹ تلاش کریں یا براہِ راست وینڈر، پیکج اور ڈرافٹ مینجمنٹ میں جائیں۔'
                : 'Search legal templates directly or jump straight into Vendor, Package, and Draft management.'}
            </p>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto md:min-w-[380px] lg:min-w-[440px]">
            <div className="relative flex-1">
              <Search
                className={`w-4 h-4 text-emerald-400 absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                  isUrdu ? 'right-3' : 'left-3'
                }`}
              />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder={
                  isUrdu
                    ? 'ٹیمپلیٹ تلاش کریں (مثلاً: بیع نامہ، کرایہ، حلف نامہ)...'
                    : 'Search templates directly (e.g. Sale Deed, Rent, Affidavit)...'
                }
                aria-label={isUrdu ? 'ٹیمپلیٹ تلاش' : 'Search templates'}
                className={`w-full h-10 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 text-xs text-white placeholder-slate-400 focus:outline-none ${
                  isUrdu ? 'pr-9 pl-3' : 'pl-9 pr-3'
                }`}
              />
            </div>

            {onOpenTemplateSearch ? (
              <button
                type="button"
                onClick={onOpenTemplateSearch}
                className="h-10 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{isUrdu ? 'مکمل لائبریری' : 'Browse All'}</span>
              </button>
            ) : (
              onOpenGlobalSearch && (
                <button
                  type="button"
                  onClick={onOpenGlobalSearch}
                  className="h-10 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  <Search className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{isUrdu ? 'دستاویز تلاش' : 'Search Docs'}</span>
                </button>
              )
            )}
          </div>
        </div>

        {quickQuery.trim() && (
          <div className="pt-3 border-t border-slate-800 space-y-2">
            {filteredTemplates.length === 0 ? (
              <div className="p-3 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-400">
                {isUrdu ? 'اس تلاش کے مطابق کوئی ٹیمپلیٹ نہیں ملا۔' : 'No templates match this search.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      onNavigateTarget({ section: 'deeds', deedSubTab: 'templates', deedStatusFilter: 'all' })
                    }
                    className="text-start p-3 rounded-xl bg-slate-950/60 hover:bg-slate-800/70 border border-slate-800 hover:border-emerald-500 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {isUrdu ? tpl.title_ur || tpl.title : tpl.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {tpl.workflow_status === 'published' || tpl.is_active
                          ? isUrdu
                            ? 'شائع شدہ'
                            : 'Published'
                          : isUrdu
                          ? 'مسودہ'
                          : 'Draft'}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-bold shrink-0">
                      {isUrdu ? 'انتظام' : 'Manage'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Clean 3-Pillar Admin Overview Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono text-amber-400 font-bold uppercase">
              {adminRoleLabel}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white font-serif leading-tight mt-0.5">
              {adminName || (isUrdu ? 'ایڈمنسٹریٹر' : 'Portal Administrator')}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isUrdu
                ? 'تین بنیادی حصوں (وینڈر، پیکج اور ڈرافٹ مینجمنٹ) کا مکمل اور سادہ کنٹرول۔'
                : 'Focused control across Vendor Management, Package Management, and Draft Management.'}
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-300 bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2 shrink-0">
            <span className="text-emerald-400 font-bold">{kpis.activeVendors}</span> / {kpis.totalVendors}{' '}
            <span className="text-slate-400 font-sans">
              {isUrdu ? 'فعال وینڈرز' : 'Active Vendors'} ({activeRatio}%)
            </span>
            {totalPendingQueue > 0 && (
              <span className="ms-2 text-amber-300 font-bold">
                · {totalPendingQueue} {isUrdu ? 'زیرِ التواء' : 'Pending'}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => onNavigateTarget({ section: 'vendors', vendorFilter: 'all' })}
            className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-amber-400/70 text-start transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-400 flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white truncate">
                  {isUrdu ? '1. وینڈر مینجمنٹ' : '1. Vendor Management'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {kpis.totalVendors} {isUrdu ? 'وینڈرز' : 'Vendors'} · {kpis.pendingVendors}{' '}
                  {isUrdu ? 'زیرِ التواء' : 'Pending'}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-amber-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTarget({ section: 'packages', packageSubTab: 'plans' })}
            className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-sky-400/70 text-start transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-sky-500/15 border border-sky-500/35 text-sky-400 flex items-center justify-center shrink-0">
                <Package className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white truncate">
                  {isUrdu ? '2. پیکج مینجمنٹ' : '2. Package Management'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {kpis.activeSubscriptions} {isUrdu ? 'فعال' : 'Active'} · {kpis.pendingRenewalRequests}{' '}
                  {isUrdu ? 'تجدید' : 'Renewals'}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-sky-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTarget({ section: 'deeds', deedSubTab: 'move_files' })}
            className="p-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 hover:border-emerald-400/70 text-start transition-colors flex items-center justify-between gap-3 cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white truncate">
                  {isUrdu ? '3. ڈرافٹ مینجمنٹ' : '3. Draft Management'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {totalCategoriesCount} {isUrdu ? 'کیٹیگریز' : 'Categories'} · {activeHubFilesCount}{' '}
                  {isUrdu ? 'فائلیں' : 'Files'}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-emerald-400 shrink-0" />
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* SECTION 1: VENDOR MANAGEMENT                                        */}
      {/* =================================================================== */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? '01. وینڈر مینجمنٹ' : '01. Vendor Management'}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                {isUrdu
                  ? 'نئی درخواستوں کی منظوری، وینڈر اکاؤنٹس، معطلی اور پروفائل کنٹرول'
                  : 'Registrations, approvals, vendor accounts, status & quota control'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {kpis.pendingVendors > 0 && (
              <button
                type="button"
                onClick={() => onNavigateTarget({ section: 'vendors', vendorFilter: 'pending' })}
                className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/35 text-xs font-semibold whitespace-nowrap shrink-0 tabular-nums transition-colors"
              >
                {isUrdu ? `زیرِ التوا (${kpis.pendingVendors})` : `Pending (${kpis.pendingVendors})`}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTarget({ section: 'vendors', vendorFilter: 'all' })}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{isUrdu ? 'وینڈر مینجمنٹ کھولیں' : 'Open Vendor Management'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {vendorCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateTarget(card.target)}
                className="group p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-start transition-colors flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-xs font-medium text-slate-400 truncate">{card.label}</span>
                  <span className="shrink-0">{card.icon}</span>
                </div>
                <div className={`text-xl font-bold font-mono tabular-nums tracking-tight ${card.accentClass}`}>
                  {card.value}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 w-full">
                  <span className="truncate">{card.subtext}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0 transition-colors" />
                </div>
              </button>
            ))}
          </div>

          <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/50">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                {isUrdu ? 'حالیہ وینڈر رجسٹریشنز' : 'Recent Vendor Registrations'}
              </span>
              <button
                type="button"
                onClick={() => onNavigateTarget({ section: 'vendors', vendorFilter: 'all' })}
                className="text-[11px] text-amber-400 hover:underline font-medium whitespace-nowrap"
              >
                {isUrdu ? 'تمام وینڈرز دیکھیں' : 'View All Vendors'}
              </button>
            </div>
            <div className="divide-y divide-slate-800/70">
              {kpis.recentRegistrations.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  {isUrdu ? 'کوئی وینڈر رجسٹریشن موجود نہیں۔' : 'No vendor registrations found.'}
                </div>
              ) : (
                kpis.recentRegistrations.slice(0, 4).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onOpenVendorProfile(v.id)}
                    className="w-full px-4 py-2.5 hover:bg-slate-800/50 text-start flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">{v.full_name}</div>
                      <div className="text-[11px] text-slate-400 truncate font-mono tabular-nums">
                        {v.vendor_code || 'V-NEW'} · {v.business_name} · {v.created_at.slice(0, 10)}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono font-bold uppercase shrink-0 ${
                        v.status === 'active'
                          ? 'text-emerald-400'
                          : v.status === 'pending'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                      }`}
                    >
                      {v.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 2: PACKAGE MANAGEMENT                                       */}
      {/* =================================================================== */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 shrink-0">
              <Package className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? '02. پیکج مینجمنٹ' : '02. Package Management'}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                {isUrdu
                  ? 'سبسکرپشن پلانز، قیمتیں، میعاد، تجدید درخواستیں اور دستاویز کوٹہ'
                  : 'Subscription plans, pricing, permissions, expiry tracking & renewals'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() =>
                onNavigateTarget({ section: 'packages', packageSubTab: 'subscriptions', subsSubTab: 'renewals' })
              }
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {isUrdu ? 'سبسکرپشنز و تجدید' : 'Subscriptions & Renewals'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTarget({ section: 'packages', packageSubTab: 'plans' })}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{isUrdu ? 'پیکج مینجمنٹ کھولیں' : 'Open Package Management'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {packageCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateTarget(card.target)}
                className="group p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-start transition-colors flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-xs font-medium text-slate-400 truncate">{card.label}</span>
                  <span className="shrink-0">{card.icon}</span>
                </div>
                <div className={`text-xl font-bold font-mono tabular-nums tracking-tight ${card.accentClass}`}>
                  {card.value}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 w-full">
                  <span className="truncate">{card.subtext}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0 transition-colors" />
                </div>
              </button>
            ))}
          </div>

          <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/50">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                {isUrdu ? 'ختم ہونے والی اور زائد المیعاد سبسکرپشنز' : 'Expiring & Expired Subscriptions'}
              </span>
              <button
                type="button"
                onClick={() =>
                  onNavigateTarget({ section: 'packages', packageSubTab: 'subscriptions', subsSubTab: 'expiry' })
                }
                className="text-[11px] text-amber-400 hover:underline font-medium whitespace-nowrap"
              >
                {isUrdu ? 'میعاد کنٹرول کھولیں' : 'Manage Expiry'}
              </button>
            </div>
            <div className="divide-y divide-slate-800/70">
              {kpis.expiringSubscriptions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  {isUrdu ? 'کوئی پیکج فوری میعاد ختم ہونے کے قریب نہیں۔' : 'No expiring or expired subscriptions.'}
                </div>
              ) : (
                kpis.expiringSubscriptions.slice(0, 4).map((v) => {
                  const st = StorageService.getVendorPackageStatus(v);
                  const digits = (v.mobile || v.whatsapp_number || '').replace(/[^\d]/g, '');
                  const phone = digits
                    ? digits.startsWith('0')
                      ? `92${digits.slice(1)}`
                      : digits.startsWith('92')
                      ? digits
                      : `92${digits}`
                    : '';
                  const reminderMsg = st.isExpired
                    ? `Assalam-o-Alaikum ${v.full_name} (${v.vendor_code || ''}), aapka DEED WRITER package (${v.package_name || ''}) ${v.package_expiry_date || ''} ko khatam ho chuka hai. Baraye meherbani portal se renewal submit kar dein. - Mujahid Ayub Enterprises`
                    : `Assalam-o-Alaikum ${v.full_name} (${v.vendor_code || ''}), aapka DEED WRITER package (${v.package_name || ''}) ${st.remainingDays} din mein (${v.package_expiry_date || ''}) khatam hone wala hai. Waqt par renewal karwa lein. - Mujahid Ayub Enterprises`;
                  const waHref = phone
                    ? `https://wa.me/${phone}?text=${encodeURIComponent(reminderMsg)}`
                    : `https://wa.me/?text=${encodeURIComponent(reminderMsg)}`;
                  return (
                    <div
                      key={v.id}
                      className="w-full px-4 py-2.5 hover:bg-slate-800/50 flex items-center justify-between gap-3 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenVendorProfile(v.id)}
                        className="min-w-0 flex-1 text-start"
                      >
                        <div className="text-xs font-semibold text-white truncate">{v.full_name}</div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums truncate">
                          {v.package_name || 'None'} · Exp: {v.package_expiry_date || 'N/A'}
                        </div>
                      </button>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[11px] font-mono font-bold tabular-nums ${
                            st.isExpired ? 'text-rose-400' : 'text-amber-400'
                          }`}
                        >
                          {st.isExpired ? 'EXPIRED' : `${st.remainingDays}d left`}
                        </span>
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={isUrdu ? 'واٹس ایپ یاددہانی بھیجیں' : 'Send WhatsApp Reminder'}
                          className="px-2 py-1 rounded-lg bg-emerald-950/60 hover:bg-emerald-700 text-emerald-300 hover:text-white border border-emerald-700/60 text-[10px] font-bold inline-flex items-center gap-1 transition-colors"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>{isUrdu ? 'یاددہانی' : 'Remind'}</span>
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* SECTION 3: DRAFT MANAGEMENT                                         */}
      {/* =================================================================== */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu ? '03. ڈرافٹ مینجمنٹ' : '03. Draft Management'}
              </h3>
              <p className="text-xs text-slate-400 truncate">
                {isUrdu
                  ? 'کیٹیگری 1 تا 9، فائلیں منتقل، شائع/ان پبلش، معطل، حذف/بحال اور قانونی ڈرافٹ ٹیمپلیٹس'
                  : 'Categories 1–9, move files, publish/unpublish, suspend, delete/restore & draft templates'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {onOpenGlobalSearch && (
              <button
                type="button"
                onClick={onOpenGlobalSearch}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Search className="w-3.5 h-3.5 text-amber-400" />
                <span>{isUrdu ? 'ڈرافٹ تلاش کریں' : 'Search All Drafts'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTarget({ section: 'deeds', deedSubTab: 'documents' })}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {isUrdu ? 'تیار شدہ ڈرافٹس' : 'Generated Drafts'}
            </button>
            <button
              type="button"
              onClick={() => onNavigateTarget({ section: 'deeds', deedSubTab: 'move_files', deedStatusFilter: 'all' })}
              className="px-3.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{isUrdu ? 'ڈرافٹ مینجمنٹ کھولیں' : 'Open Draft Management'}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {draftCards.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onNavigateTarget(card.target)}
                className="group p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-start transition-colors flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-xs font-medium text-slate-400 truncate">{card.label}</span>
                  <span className="shrink-0">{card.icon}</span>
                </div>
                <div className={`text-xl font-bold font-mono tabular-nums tracking-tight ${card.accentClass}`}>
                  {card.value}
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 w-full">
                  <span className="truncate">{card.subtext}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0 transition-colors" />
                </div>
              </button>
            ))}
          </div>

          <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/50">
            <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                {isUrdu ? 'حالیہ تیار شدہ وینڈر ڈرافٹس' : 'Recent Generated Drafts'}
              </span>
              <button
                type="button"
                onClick={() => onNavigateTarget({ section: 'deeds', deedSubTab: 'documents' })}
                className="text-[11px] text-amber-400 hover:underline font-medium whitespace-nowrap"
              >
                {isUrdu ? 'مکمل ڈرافٹ ہسٹری دیکھیں' : 'View All Drafts'}
              </button>
            </div>
            <div className="divide-y divide-slate-800/70">
              {recentGeneratedDrafts.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">
                  {isUrdu
                    ? 'ابھی تک وینڈرز کی جانب سے کوئی ڈرافٹ محفوظ نہیں ہوا۔'
                    : 'No vendor drafts generated yet.'}
                </div>
              ) : (
                recentGeneratedDrafts.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => onNavigateTarget({ section: 'deeds', deedSubTab: 'documents' })}
                    className="w-full px-4 py-2.5 hover:bg-slate-800/50 text-start flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {isUrdu ? doc.form_title_ur : doc.form_title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate font-mono tabular-nums">
                        {doc.serial_number} · {doc.vendor_name} · {doc.created_at.slice(0, 10)}
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-mono font-bold uppercase shrink-0 ${
                        doc.status === 'cancelled'
                          ? 'text-rose-400'
                          : doc.status === 'printed'
                          ? 'text-sky-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Payment & Finance Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-white flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-400" />
            <span>{isUrdu ? 'مالیاتی خلاصہ و ادائیگیاں' : 'Finance & Payment Summary'}</span>
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTarget({ section: 'finance', financeSubTab: 'ledger' })}
            className="text-[11px] text-amber-400 hover:underline font-medium whitespace-nowrap"
          >
            {isUrdu ? 'فنانس کھولیں' : 'Open Finance'}
          </button>
        </div>
        <div className="p-4 grid grid-cols-2 gap-3 font-mono tabular-nums">
          <button
            type="button"
            onClick={() =>
              onNavigateTarget({ section: 'finance', financeSubTab: 'ledger', financeStatusFilter: 'Paid' })
            }
            className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-slate-700 text-start transition-colors"
          >
            <div className="text-[11px] text-slate-400 font-sans flex items-center justify-between">
              <span>{isUrdu ? 'موصول شدہ' : 'Received'}</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-base font-bold text-emerald-300 mt-1">
              {formatPricePkr(kpis.totalReceivedPayments)}
            </div>
          </button>
          <button
            type="button"
            onClick={() =>
              onNavigateTarget({ section: 'finance', financeSubTab: 'ledger', financeStatusFilter: 'Pending' })
            }
            className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 hover:border-slate-700 text-start transition-colors"
          >
            <div className="text-[11px] text-slate-400 font-sans">
              {isUrdu ? 'واجب الادا' : 'Pending'} ({kpis.pendingPayments})
            </div>
            <div className="text-base font-bold text-rose-300 mt-1">
              {formatPricePkr(kpis.pendingPaymentsAmount)}
            </div>
          </button>
        </div>
      </div>

      {/* Live Visitor Inquiries & Contact Inbox */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-white">
              {isUrdu ? 'وزیٹر پیغامات اور رابطہ ان باکس' : 'Visitor Inquiries & Contact Inbox'}
            </h3>
            <span className="text-[11px] font-mono tabular-nums text-slate-400">
              · {unreadContactCount} {isUrdu ? 'نئے' : 'unread'} · {contactMessages.length}{' '}
              {isUrdu ? 'کل' : 'total'}
            </span>
          </div>
          <button
            type="button"
            onClick={loadContactMessages}
            disabled={contactLoading}
            className="text-[11px] text-amber-400 hover:underline font-medium inline-flex items-center gap-1 disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${contactLoading ? 'animate-spin' : ''}`} />
            <span>{isUrdu ? 'ری فریش' : 'Refresh'}</span>
          </button>
        </div>

        <div className="divide-y divide-slate-800/70">
          {contactMessages.length === 0 ? (
            <div className="p-5 text-center text-xs text-slate-400">
              {contactLoading
                ? isUrdu
                  ? 'پیغامات لوڈ ہو رہے ہیں...'
                  : 'Loading visitor inquiries...'
                : isUrdu
                ? 'ابھی تک کوئی وزیٹر پیغام موصول نہیں ہوا۔'
                : 'No visitor inquiries received yet.'}
            </div>
          ) : (
            contactMessages.slice(0, 8).map((msg) => (
              <div key={msg.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-white">{msg.name}</span>
                    <span
                      className={`text-[11px] font-mono font-bold uppercase ${
                        msg.status === 'new' ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {msg.status === 'new' ? (isUrdu ? 'نیا پیغام' : 'NEW') : isUrdu ? 'پڑھا گیا' : 'READ'}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-slate-500">
                      · {new Date(msg.created_at).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-sky-300 truncate">{msg.subject}</div>
                  <p className="text-xs text-slate-300 line-clamp-2">{msg.message}</p>
                  {(msg.phone || msg.email) && (
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400 pt-0.5">
                      {msg.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3 text-emerald-400" />
                          <span>{msg.phone}</span>
                        </span>
                      )}
                      {msg.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3 h-3 text-sky-400" />
                          <span>{msg.email}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {msg.phone && (
                    <a
                      href={buildReplyWhatsAppHref(msg.phone, msg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>{isUrdu ? 'واٹس ایپ' : 'WhatsApp'}</span>
                    </a>
                  )}
                  {msg.email && (
                    <a
                      href={`mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                      className="px-2.5 py-1.5 rounded-lg bg-sky-600/20 border border-sky-500/40 hover:bg-sky-600/30 text-sky-300 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3" />
                      <span>{isUrdu ? 'ای میل' : 'Email'}</span>
                    </a>
                  )}
                  {msg.status === 'new' && (
                    <button
                      type="button"
                      onClick={() => handleMarkContactRead(msg.id)}
                      disabled={markingMessageId === msg.id}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-400/15 border border-amber-400/40 hover:bg-amber-400/25 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <Check className="w-3 h-3" />
                      <span>{isUrdu ? 'پڑھا گیا مارک کریں' : 'Mark Read'}</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
