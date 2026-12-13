import {
  User,
  PortalNotification,
  DailySchedulerRunSummary,
  DailySchedulerTrigger,
  NotificationType,
} from '../types';
import { StorageService, todayIsoDate, isAdminAccount } from './storage';

export interface DailySchedulerSweepEvent {
  summary: DailySchedulerRunSummary;
  createdNotifications: PortalNotification[];
}

export interface MiddlewareCheckResult {
  sweepRan: boolean;
  summary: DailySchedulerRunSummary;
  createdNotifications: PortalNotification[];
  shouldTriggerModal: boolean;
  matchingUnreadCount: number;
  relevantTypesPresent: NotificationType[];
}

type SchedulerListener = (event: DailySchedulerSweepEvent) => void;

const THRESHOLD_AND_APPROVAL_TYPES = new Set<NotificationType>([
  'expiry_7d',
  'expiry_3d',
  'expiry_today',
  'expired',
  'pending_approval',
  'pending_renewal',
  'registration',
  'renewal_requested',
]);

// Fallback in-memory guard for non-DOM test environments where sessionStorage isn't defined
const inMemoryModalShownGuard = new Set<string>();

function getModalGuardKey(userId: string, dateStr: string): string {
  return `mae_notif_modal_shown_${userId}_${dateStr}`;
}

function hasModalBeenSurfacedToday(userId: string, dateStr: string): boolean {
  const key = getModalGuardKey(userId, dateStr);
  try {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage.getItem(key) === '1';
    }
  } catch {
    // ignore storage access restrictions
  }
  return inMemoryModalShownGuard.has(key);
}

function markModalSurfacedToday(userId: string, dateStr: string): void {
  const key = getModalGuardKey(userId, dateStr);
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(key, '1');
      return;
    }
  } catch {
    // ignore storage access restrictions
  }
  inMemoryModalShownGuard.add(key);
}

function msUntilNextLocalMidnightSweep(): number {
  const now = new Date();
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    5,
    0,
    0
  );
  return Math.max(5000, next.getTime() - now.getTime());
}

const listeners = new Set<SchedulerListener>();

export const DailyNotificationScheduler = {
  /**
   * Subscribe to background or manual daily sweep completion events.
   */
  subscribe(listener: SchedulerListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /**
   * True if today's calendar date (or todayOverride) has not yet completed a persisted sweep.
   */
  shouldRunDailySweep(todayOverride?: string): boolean {
    const todayStr = todayOverride || todayIsoDate();
    const state = StorageService.getDailySchedulerState();
    return state.last_run_date !== todayStr;
  },

  /**
   * Executes the daily subscription-expiry (7-day, 3-day, expiration-day, expired)
   * and pending approval / renewal sweep, persists run summary, and notifies listeners.
   */
  runDailySweep(options?: {
    trigger?: DailySchedulerTrigger;
    force?: boolean;
    todayOverride?: string;
  }): DailySchedulerSweepEvent {
    const result = StorageService.runDailyExpiryAndApprovalSync({
      trigger: options?.trigger || 'auto_daily',
      force: options?.force,
      todayOverride: options?.todayOverride,
    });

    if (
      typeof window !== 'undefined' &&
      result.createdNotifications.length > 0 &&
      StorageService.getEmailConfig().enabled
    ) {
      const users = StorageService.getUsers();
      const portalSettings = StorageService.getSettings();
      import('./aiAssistant')
        .then(({ sendPortalEmailAlert }) => {
          result.createdNotifications.slice(0, 10).forEach((notif) => {
            const targetVendor = notif.related_vendor_id
              ? users.find((u) => u.id === notif.related_vendor_id)
              : undefined;
            const recipientEmail =
              notif.recipient_role === 'vendor'
                ? targetVendor?.email
                : portalSettings.contact_email || 'mujahidayub24@gmail.com';
            if (recipientEmail) {
              sendPortalEmailAlert({
                to: recipientEmail,
                subject: `[DEED WRITER] ${notif.title_en}`,
                text: `${notif.message_en}\n\n${notif.message_ur}`,
              }).catch(() => {});
            }
          });
        })
        .catch(() => {});
    }

    listeners.forEach((cb) => {
      try {
        cb(result);
      } catch {
        // isolate subscriber errors
      }
    });

    return result;
  },

  /**
   * Returns unread notifications matching threshold (7d / 3d / 0d / expired) or pending approvals/renewals.
   */
  getRelevantUnreadNotificationsForUser(user: User | null): PortalNotification[] {
    if (!user) return [];
    const list = StorageService.getNotificationsForUser(user);
    return list.filter((n) => !n.is_read && THRESHOLD_AND_APPROVAL_TYPES.has(n.type));
  },

  /**
   * Middleware executed on app boot, login, account switch, tab focus resume, or manual refresh.
   * Ensures today's daily check has run and determines if NotificationCenterModal should auto-open
   * once per calendar day per active Admin or Vendor user.
   */
  middlewareCheck(
    user: User | null,
    options?: {
      todayOverride?: string;
      forceSweep?: boolean;
      ignoreDailyModalGuard?: boolean;
    }
  ): MiddlewareCheckResult {
    const todayStr = options?.todayOverride || todayIsoDate();
    const needsSweep = Boolean(options?.forceSweep) || this.shouldRunDailySweep(todayStr);

    let event: DailySchedulerSweepEvent;
    if (needsSweep) {
      event = this.runDailySweep({
        trigger: options?.forceSweep ? 'manual_admin' : 'auto_daily',
        force: options?.forceSweep,
        todayOverride: todayStr,
      });
    } else {
      const existing = StorageService.runDailyExpiryAndApprovalSync({
        trigger: 'app_middleware',
        todayOverride: todayStr,
      });
      event = existing;
    }

    if (!user || (!isAdminAccount(user) && user.role !== 'vendor')) {
      return {
        sweepRan: needsSweep,
        summary: event.summary,
        createdNotifications: event.createdNotifications,
        shouldTriggerModal: false,
        matchingUnreadCount: 0,
        relevantTypesPresent: [],
      };
    }

    const relevantUnread = this.getRelevantUnreadNotificationsForUser(user);
    const matchingUnreadCount = relevantUnread.length;
    const relevantTypesPresent = Array.from(new Set(relevantUnread.map((n) => n.type)));

    const alreadyShown = !options?.ignoreDailyModalGuard && hasModalBeenSurfacedToday(user.id, todayStr);
    const shouldTriggerModal = matchingUnreadCount > 0 && !alreadyShown;

    if (shouldTriggerModal) {
      markModalSurfacedToday(user.id, todayStr);
    }

    return {
      sweepRan: needsSweep,
      summary: event.summary,
      createdNotifications: event.createdNotifications,
      shouldTriggerModal,
      matchingUnreadCount,
      relevantTypesPresent,
    };
  },

  /**
   * Clears today's session modal guard (useful in tests or after manual reset).
   */
  resetModalSurfaceGuard(userId?: string, dateStr = todayIsoDate()): void {
    if (userId) {
      const key = getModalGuardKey(userId, dateStr);
      inMemoryModalShownGuard.delete(key);
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem(key);
        }
      } catch {
        // ignore
      }
      return;
    }
    inMemoryModalShownGuard.clear();
  },

  /**
   * Starts the background scheduler daemon in the browser runtime:
   * - Runs immediate catch-up sweep if today hasn't been checked yet
   * - Schedules next midnight rollover timer (00:05 local time)
   * - Runs a 60s lightweight heartbeat to catch device sleep/wake midnight transitions
   * - Runs middleware checks when browser tab regains visibility or window focus
   */
  start(
    getActiveUser: () => User | null,
    onAutoModalTrigger?: (result: MiddlewareCheckResult) => void
  ): () => void {
    // Immediate boot check
    if (this.shouldRunDailySweep()) {
      this.runDailySweep({ trigger: 'auto_daily' });
    }

    let midnightTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleMidnight = () => {
      if (midnightTimer) clearTimeout(midnightTimer);
      midnightTimer = setTimeout(() => {
        const res = this.runDailySweep({ trigger: 'midnight_timer', force: true });
        const activeUser = getActiveUser();
        if (activeUser && res.createdNotifications.length > 0) {
          const check = this.middlewareCheck(activeUser, { ignoreDailyModalGuard: false });
          if (check.shouldTriggerModal && onAutoModalTrigger) {
            onAutoModalTrigger(check);
          }
        }
        scheduleMidnight();
      }, msUntilNextLocalMidnightSweep());
    };
    scheduleMidnight();

    // 60s interval heartbeat catches midnight crossing if tab/computer slept
    const heartbeat = setInterval(() => {
      if (this.shouldRunDailySweep()) {
        const res = this.runDailySweep({ trigger: 'midnight_timer' });
        const activeUser = getActiveUser();
        if (activeUser && res.createdNotifications.length > 0 && onAutoModalTrigger) {
          const check = this.middlewareCheck(activeUser);
          if (check.shouldTriggerModal) {
            onAutoModalTrigger(check);
          }
        }
      }
    }, 60_000);

    const handleResume = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const activeUser = getActiveUser();
      if (this.shouldRunDailySweep()) {
        const check = this.middlewareCheck(activeUser);
        if (check.shouldTriggerModal && onAutoModalTrigger) {
          onAutoModalTrigger(check);
        }
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleResume);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('focus', handleResume);
    }

    return () => {
      if (midnightTimer) clearTimeout(midnightTimer);
      clearInterval(heartbeat);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleResume);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('focus', handleResume);
      }
    };
  },
};
