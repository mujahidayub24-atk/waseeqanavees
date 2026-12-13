import React, { useState, useMemo } from 'react';
import { User, PortalNotification, DailySchedulerRunSummary } from '../types';
import { StorageService, isAdminAccount } from '../services/storage';
import {
  X,
  Bell,
  CheckCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  Info,
  RefreshCw,
  CalendarClock,
  UserCheck,
  Play,
  ArrowUpRight,
} from 'lucide-react';

export interface NotificationQuickNavTarget {
  view: 'admin' | 'vendor';
  adminSection?: 'vendors' | 'packages';
  vendorStatusFilter?: 'all' | 'pending';
  packageSubTab?: 'plans' | 'subscriptions';
  subsInitialSubTab?: 'renewals' | 'payments' | 'expiry' | 'email';
  openVendorRenewal?: boolean;
}

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  lang: 'ur' | 'en';
  onChanged: () => void;
  onRunDailyCheck?: () => { summary: DailySchedulerRunSummary; createdNotifications: PortalNotification[] } | void;
  onQuickNavigate?: (target: NotificationQuickNavTarget) => void;
}

type NotificationFilterTab = 'all' | 'unread' | 'expiry' | 'approvals' | 'inquiries';

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  lang,
  onChanged,
  onRunDailyCheck,
  onQuickNavigate,
}) => {
  const [filterTab, setFilterTab] = useState<NotificationFilterTab>('all');
  const [lastCheckFeedback, setLastCheckFeedback] = useState<DailySchedulerRunSummary | null>(null);

  const notifications: PortalNotification[] = useMemo(() => {
    if (!isOpen || !currentUser) return [];
    return StorageService.getNotificationsForUser(currentUser);
  }, [isOpen, currentUser, lastCheckFeedback]);

  if (!isOpen || !currentUser) return null;

  const isUrdu = lang === 'ur';
  const isAdmin = isAdminAccount(currentUser);
  const unreadCount = notifications.filter((n) => !n.is_read).length;
  const emailCfg = StorageService.getEmailConfig();
  const schedulerState = StorageService.getDailySchedulerState();
  const activeSummary = lastCheckFeedback || schedulerState.last_summary;

  const expiryTypes = new Set<PortalNotification['type']>([
    'expiry_7d',
    'expiry_3d',
    'expiry_today',
    'expired',
  ]);
  const approvalTypes = new Set<PortalNotification['type']>([
    'pending_approval',
    'pending_renewal',
    'registration',
    'approval',
    'renewal_requested',
    'renewal_reviewed',
  ]);

  const expiryCount = notifications.filter((n) => expiryTypes.has(n.type)).length;
  const approvalCount = notifications.filter((n) => approvalTypes.has(n.type)).length;
  const inquiryCount = notifications.filter((n) => n.type === 'visitor_inquiry').length;

  const filteredNotifications = notifications.filter((n) => {
    if (filterTab === 'unread') return !n.is_read;
    if (filterTab === 'expiry') return expiryTypes.has(n.type);
    if (filterTab === 'approvals') return approvalTypes.has(n.type);
    if (filterTab === 'inquiries') return n.type === 'visitor_inquiry';
    return true;
  });

  const handleMarkRead = (id: string) => {
    StorageService.markNotificationRead(id);
    onChanged();
  };

  const handleMarkAllRead = () => {
    StorageService.markAllNotificationsRead(currentUser);
    onChanged();
  };

  const handleManualDailyCheck = () => {
    if (onRunDailyCheck) {
      const res = onRunDailyCheck();
      if (res && res.summary) {
        setLastCheckFeedback(res.summary);
      }
    } else {
      const res = StorageService.runDailyExpiryAndApprovalSync({ trigger: 'manual_admin', force: true });
      setLastCheckFeedback(res.summary);
    }
    onChanged();
  };

  const handleJumpAction = (n: PortalNotification) => {
    if (!n.is_read) {
      StorageService.markNotificationRead(n.id);
      onChanged();
    }
    if (!onQuickNavigate) return;

    if (isAdmin) {
      if (n.type === 'pending_approval' || n.type === 'registration') {
        onQuickNavigate({
          view: 'admin',
          adminSection: 'vendors',
          vendorStatusFilter: 'pending',
        });
      } else if (n.type === 'pending_renewal' || n.type === 'renewal_requested') {
        onQuickNavigate({
          view: 'admin',
          adminSection: 'packages',
          packageSubTab: 'subscriptions',
          subsInitialSubTab: 'renewals',
        });
      } else {
        onQuickNavigate({
          view: 'admin',
          adminSection: 'packages',
          packageSubTab: 'subscriptions',
          subsInitialSubTab: 'expiry',
        });
      }
      onClose();
    } else if (currentUser.role === 'vendor') {
      onQuickNavigate({
        view: 'vendor',
        openVendorRenewal: expiryTypes.has(n.type),
      });
      onClose();
    }
  };

  const getIconForType = (type: PortalNotification['type']) => {
    switch (type) {
      case 'expired':
      case 'expiry_today':
      case 'expiry_3d':
        return <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />;
      case 'expiry_7d':
        return <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />;
      case 'pending_approval':
      case 'registration':
        return <UserCheck className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0 mt-0.5" />;
      case 'pending_renewal':
      case 'renewal_requested':
      case 'renewal_reviewed':
        return <RefreshCw className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />;
      case 'approval':
      case 'package_assigned':
      case 'payment_updated':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />;
      case 'visitor_inquiry':
        return <Mail className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />;
      default:
        return <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" />;
    }
  };

  const getBadgeForType = (type: PortalNotification['type']) => {
    switch (type) {
      case 'expiry_7d':
        return (
          <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 text-[10px] font-semibold">
            {isUrdu ? '7 دن باقی' : '7-Day Rule'}
          </span>
        );
      case 'expiry_3d':
        return (
          <span className="px-1.5 py-0.5 rounded bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-500/30 text-[10px] font-semibold">
            {isUrdu ? '3 دن باقی' : '3-Day Rule'}
          </span>
        );
      case 'expiry_today':
        return (
          <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-500/25 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/40 text-[10px] font-semibold">
            {isUrdu ? 'آج آخری دن' : 'Expires Today'}
          </span>
        );
      case 'expired':
        return (
          <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-900/50 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700 text-[10px] font-semibold">
            {isUrdu ? 'میعاد ختم' : 'Expired'}
          </span>
        );
      case 'pending_approval':
      case 'registration':
        return (
          <span className="px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-500/20 text-violet-800 dark:text-violet-300 border border-violet-300 dark:border-violet-500/30 text-[10px] font-semibold">
            {isUrdu ? 'منظوری منتظر' : 'Pending Approval'}
          </span>
        );
      case 'pending_renewal':
      case 'renewal_requested':
        return (
          <span className="px-1.5 py-0.5 rounded bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/30 text-[10px] font-semibold">
            {isUrdu ? 'تجدید منتظر' : 'Pending Renewal'}
          </span>
        );
      case 'visitor_inquiry':
        return (
          <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30 text-[10px] font-semibold">
            {isUrdu ? 'فوری رابطہ' : 'Quick Contact'}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 ${
          isUrdu ? 'font-urdu' : 'font-sans'
        }`}
      >
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-emerald-50/80 via-white to-amber-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white font-serif flex items-center gap-2">
                <span>{isUrdu ? 'اطلاعات و یاددہانی مرکز' : 'Portal Notifications Center'}</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-600 text-white tabular-nums">
                    {unreadCount} {isUrdu ? 'نئی' : 'unread'}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {isUrdu
                  ? 'روزانہ خودکار شیڈولر: 7 دن، 3 دن، میعاد کے دن اور زیر التواء منظوریوں کی اطلاعات'
                  : 'Daily automated checks: 7-day, 3-day, expiration-day rules & pending approvals'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={handleManualDailyCheck}
                className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title={isUrdu ? 'ابھی روزانہ چیک چلائیں' : 'Run daily expiry & approval check now'}
              >
                <Play className="w-3 h-3" />
                <span>{isUrdu ? 'روزانہ چیک چلائیں' : 'Run Daily Check'}</span>
              </button>
            )}
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{isUrdu ? 'سب پڑھا ہوا قرار دیں' : 'Mark All Read'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Daily Scheduler Status Strip */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-950/90 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400 shrink-0">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              {isUrdu ? 'آخری روزانہ شیڈول چیک:' : 'Daily Scheduler:'}{' '}
              <strong className="text-slate-900 dark:text-slate-200 font-mono">
                {schedulerState.last_run_date || (isUrdu ? 'ابھی نہیں' : 'Pending')}
              </strong>
              {schedulerState.last_run_at && (
                <span className="text-slate-500 font-mono ms-1.5">
                  ({new Date(schedulerState.last_run_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})
                </span>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono">
            <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
              {isUrdu ? 'قوانین: 7d · 3d · 0d · منظوری' : 'Rules: 7d · 3d · 0d · Approvals'}
            </span>
            {activeSummary && (
              <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
                {isUrdu
                  ? `چیک: ${activeSummary.checked_vendors} | منتظر: ${activeSummary.pending_vendor_approvals_count + activeSummary.pending_renewal_requests_count}`
                  : `Checked: ${activeSummary.checked_vendors} | Pending: ${activeSummary.pending_vendor_approvals_count + activeSummary.pending_renewal_requests_count}`}
              </span>
            )}
          </div>
        </div>

        {/* Manual sweep instant result banner */}
        {lastCheckFeedback && (
          <div className="px-5 py-2 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/50 text-[11px] text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2 shrink-0">
            <span>
              {isUrdu
                ? `شیڈول چیک مکمل: ${lastCheckFeedback.checked_vendors} وینڈرز چیک ہوئے، ${lastCheckFeedback.total_alerts_created} نئی اطلاعات شامل ہوئیں۔`
                : `Sweep complete: checked ${lastCheckFeedback.checked_vendors} vendors (7d: ${lastCheckFeedback.expiring_7d_count}, 3d: ${lastCheckFeedback.expiring_3d_count}, today: ${lastCheckFeedback.expiring_today_count}, pending approvals: ${lastCheckFeedback.pending_vendor_approvals_count}, pending renewals: ${lastCheckFeedback.pending_renewal_requests_count}). New alerts: ${lastCheckFeedback.total_alerts_created}.`}
            </span>
          </div>
        )}

        {/* Filter Tabs + Email Delivery Indicator */}
        <div className="px-5 py-2.5 bg-slate-50/70 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', labelEn: `All (${notifications.length})`, labelUr: `تمام (${notifications.length})` },
                { id: 'unread', labelEn: `Unread (${unreadCount})`, labelUr: `نئی (${unreadCount})` },
                { id: 'expiry', labelEn: `Expiry Rules (${expiryCount})`, labelUr: `میعاد الرٹس (${expiryCount})` },
                { id: 'approvals', labelEn: `Approvals (${approvalCount})`, labelUr: `منظوریاں (${approvalCount})` },
                ...(isAdmin
                  ? [
                      {
                        id: 'inquiries' as const,
                        labelEn: `Visitor Messages (${inquiryCount})`,
                        labelUr: `فوری پیغامات (${inquiryCount})`,
                      },
                    ]
                  : []),
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  filterTab === tab.id
                    ? 'bg-emerald-700 dark:bg-amber-500 text-white dark:text-slate-950 shadow-xs'
                    : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/70'
                }`}
              >
                {isUrdu ? tab.labelUr : tab.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400">
            <Mail className="w-3 h-3 text-slate-400 dark:text-slate-500" />
            <span
              className={`px-2 py-0.5 rounded font-mono font-bold ${
                emailCfg.is_configured && emailCfg.enabled
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {emailCfg.is_configured && emailCfg.enabled ? 'EMAIL ON' : 'IN-PORTAL ALERTS'}
            </span>
          </div>
        </div>

        {/* Notifications List */}
        <div className="p-5 overflow-y-auto space-y-2.5 flex-1 bg-slate-50/40 dark:bg-transparent">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 text-center space-y-2 text-slate-500 dark:text-slate-400">
              <Bell className="w-9 h-9 mx-auto text-slate-300 dark:text-slate-600" />
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                {isUrdu ? 'اس زمرے میں کوئی اطلاع موجود نہیں ہے' : 'No notifications in this filter'}
              </div>
              <p className="text-xs text-slate-500">
                {isUrdu
                  ? 'پیکج کی میعاد ختم ہونے سے 7 دن، 3 دن قبل، آخری دن اور زیر التواء منظوریوں کی خودکار اطلاعات یہاں ظاہر ہوں گی۔'
                  : 'Automatic alerts (7 days before, 3 days before, expiration day, and pending approvals) appear here.'}
              </p>
            </div>
          ) : (
            filteredNotifications.map((n) => {
              const badge = getBadgeForType(n.type);
              const showJump =
                Boolean(onQuickNavigate) &&
                (expiryTypes.has(n.type) ||
                  n.type === 'pending_approval' ||
                  n.type === 'pending_renewal' ||
                  n.type === 'registration' ||
                  n.type === 'renewal_requested');

              return (
                <div
                  key={n.id}
                  onClick={() => !n.is_read && handleMarkRead(n.id)}
                  className={`p-3.5 rounded-xl border transition-colors flex items-start gap-3 ${
                    n.is_read
                      ? 'bg-white/80 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800/80 text-slate-600 dark:text-slate-400'
                      : 'bg-white dark:bg-slate-800/70 border-amber-300 dark:border-amber-500/35 text-slate-900 dark:text-slate-100 cursor-pointer hover:bg-amber-50/50 dark:hover:bg-slate-800 shadow-2xs'
                  }`}
                >
                  {getIconForType(n.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className={`text-xs font-bold ${n.is_read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>
                          {isUrdu ? n.title_ur : n.title_en}
                        </h4>
                        {badge}
                      </div>
                      <span className="text-[10px] font-mono tabular-nums text-slate-500 shrink-0">
                        {n.created_at.split('T')[0]}
                      </span>
                    </div>
                    <p className="text-xs mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                      {isUrdu ? n.message_ur : n.message_en}
                    </p>
                    {showJump && (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleJumpAction(n);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 hover:bg-amber-100 dark:bg-slate-900 dark:hover:bg-slate-950 border border-amber-300 dark:border-slate-700 text-[11px] font-semibold text-amber-800 dark:text-amber-300 transition-colors"
                        >
                          <span>
                            {isAdmin
                              ? isUrdu
                                ? 'مکمل تفصیل / منظوری کھولیں'
                                : 'Open Review Queue'
                              : isUrdu
                              ? 'پیکج کی تجدید کریں'
                              : 'Renew / View Package'}
                          </span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  {!n.is_read && (
                    <span
                      className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 shrink-0 mt-1.5"
                      title={isUrdu ? 'نئی اطلاع' : 'Unread'}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
