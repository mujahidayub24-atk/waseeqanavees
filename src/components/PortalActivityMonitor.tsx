import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Building2,
  Cloud,
  Eye,
  Layers,
  RefreshCw,
  Users,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { authorizedFetch } from '../services/apiAuth';
import {
  FirebaseSync,
  PortalActivityCloudMetrics,
} from '../services/firebaseSync';

export interface PortalActivityMonitorProps {
  lang: 'ur' | 'en';
  variant?: 'footer' | 'dashboard';
  refreshKey?: number;
  recordVisit?: boolean;
  isAdminView?: boolean;
  adminName?: string;
  onNavigateToVendors?: () => void;
  onNavigateToServices?: () => void;
}

interface MonitorSnapshot {
  totalVendors: number;
  activeVendors: number;
  pendingVendors: number;
  registeredUsers: number;
  activeUsers: number;
  totalActiveAccounts: number;
  dailyVisitors: number;
  dailyVisits: number;
  totalVisits: number;
  uniqueVisitors: number;
  completedDrafts: number;
  completedResumes: number;
  completedServices: number;
  todayDate: string;
  cloudUserDocs?: number;
  sourceMode: 'firestore_live' | 'server_sync' | 'local_store';
  lastUpdatedAt: string;
}

function buildInitialSnapshot(): MonitorSnapshot {
  const localStats = StorageService.getPortalPublicStats();
  const visitStats = StorageService.getCachedPortalVisitStats();
  const cachedCloud = StorageService.getCloudActivityMetricsCache() as Partial<PortalActivityCloudMetrics> | null;
  const todayDate = visitStats.todayDate;
  const cloudSameDay = cachedCloud?.dateKey === todayDate;
  const completedDrafts = Math.max(
    visitStats.completedDrafts,
    Number(cachedCloud?.completedDrafts || 0)
  );
  const completedResumes = Math.max(
    visitStats.completedResumes,
    Number(cachedCloud?.completedResumes || 0)
  );

  return {
    totalVendors: Math.max(localStats.totalVendors, Number(cachedCloud?.totalVendors || 0)),
    activeVendors: Math.max(localStats.activeVendors, Number(cachedCloud?.activeVendors || 0)),
    pendingVendors: localStats.pendingVendors,
    registeredUsers: Math.max(localStats.registeredUsers, Number(cachedCloud?.registeredUsers || 0)),
    activeUsers: Math.max(localStats.activeUsers, Number(cachedCloud?.activeUsers || 0)),
    totalActiveAccounts: localStats.totalActiveAccounts,
    dailyVisitors: cloudSameDay
      ? Math.max(visitStats.dailyVisitors, Number(cachedCloud?.dailyVisitors || 0))
      : visitStats.dailyVisitors,
    dailyVisits: cloudSameDay
      ? Math.max(visitStats.dailyVisits, Number(cachedCloud?.dailyVisits || 0))
      : visitStats.dailyVisits,
    totalVisits: Math.max(visitStats.totalVisits, Number(cachedCloud?.totalVisits || 0)),
    uniqueVisitors: Math.max(visitStats.uniqueVisitors, Number(cachedCloud?.uniqueVisitors || 0)),
    completedDrafts,
    completedResumes,
    completedServices: completedDrafts + completedResumes,
    todayDate,
    cloudUserDocs:
      typeof cachedCloud?.cloudUserDocs === 'number' ? cachedCloud.cloudUserDocs : undefined,
    sourceMode: cachedCloud ? 'firestore_live' : 'local_store',
    lastUpdatedAt: String(cachedCloud?.updatedAt || new Date().toISOString()),
  };
}

export const PortalActivityMonitor: React.FC<PortalActivityMonitorProps> = ({
  lang,
  variant = 'footer',
  refreshKey = 0,
  recordVisit = false,
  isAdminView = false,
  adminName = 'Portal Admin',
  onNavigateToVendors,
  onNavigateToServices,
}) => {
  const isUrdu = lang === 'ur';
  const [snapshot, setSnapshot] = useState<MonitorSnapshot>(() => buildInitialSnapshot());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);
  const [cloudSyncedOnce, setCloudSyncedOnce] = useState(false);
  const cloudMetricsRef = useRef<PortalActivityCloudMetrics | null>(null);
  const hasRecordedInitialVisitRef = useRef(false);
  const lastRehydratedKeyRef = useRef<string>('');

  const rehydrateServerFromCloud = useCallback(
    (
      cloud: PortalActivityCloudMetrics | null | undefined,
      visit?: {
        totalVisits: number;
        uniqueVisitors: number;
        dailyVisitors: number;
        dailyVisits: number;
        completedDrafts?: number;
        completedResumes?: number;
        todayDate: string;
      }
    ) => {
      if (!cloud) return;
      const sameDay = !visit || cloud.dateKey === visit.todayDate;
      const cloudDrafts = Math.max(0, Number(cloud.completedDrafts || 0));
      const cloudResumes = Math.max(0, Number(cloud.completedResumes || 0));
      const needsRehydrate =
        !visit ||
        cloud.totalVisits > visit.totalVisits ||
        cloud.uniqueVisitors > visit.uniqueVisitors ||
        cloudDrafts > (visit.completedDrafts || 0) ||
        cloudResumes > (visit.completedResumes || 0) ||
        (sameDay &&
          (cloud.dailyVisits > visit.dailyVisits || cloud.dailyVisitors > visit.dailyVisitors));
      if (!needsRehydrate) return;
      const sig = `${cloud.totalVisits}:${cloud.uniqueVisitors}:${cloud.dateKey}:${cloud.dailyVisits}:${cloud.dailyVisitors}:${cloudDrafts}:${cloudResumes}`;
      if (lastRehydratedKeyRef.current === sig) return;
      lastRehydratedKeyRef.current = sig;
      authorizedFetch('/api/portal-stats/rehydrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          totalVisits: cloud.totalVisits,
          uniqueVisitors: cloud.uniqueVisitors,
          dailyVisits: cloud.dailyVisits,
          dailyVisitors: cloud.dailyVisitors,
          completedDrafts: cloudDrafts,
          completedResumes: cloudResumes,
          dateKey: cloud.dateKey,
        }),
      }).catch(() => {});
    },
    []
  );

  const reconcileSnapshot = useCallback(
    (params?: {
      visit?: {
        totalVisits: number;
        uniqueVisitors: number;
        dailyVisitors: number;
        dailyVisits: number;
        completedDrafts: number;
        completedResumes: number;
        completedServices: number;
        todayDate: string;
      };
      cloud?: PortalActivityCloudMetrics | null;
      cloudRoles?: {
        totalVendors: number;
        activeVendors: number;
        registeredUsers: number;
        activeUsers: number;
        cloudUserDocs: number;
      } | null;
      sourceMode?: MonitorSnapshot['sourceMode'];
    }) => {
      const localStats = StorageService.getPortalPublicStats();
      const visitStats = params?.visit || StorageService.getCachedPortalVisitStats();
      const cloud = params?.cloud !== undefined ? params.cloud : cloudMetricsRef.current;
      const roles = params?.cloudRoles;
      const todayDate = visitStats.todayDate;
      const cloudSameDay = cloud?.dateKey === todayDate;

      setSnapshot((prev) => {
        const totalVendors = Math.max(
          localStats.totalVendors,
          roles ? roles.totalVendors : 0,
          cloud ? cloud.totalVendors : 0
        );
        const activeVendors = Math.max(
          localStats.activeVendors,
          roles ? roles.activeVendors : 0,
          cloud ? cloud.activeVendors : 0
        );
        const registeredUsers = Math.max(
          localStats.registeredUsers,
          roles ? roles.registeredUsers : 0,
          cloud ? cloud.registeredUsers : 0
        );
        const activeUsers = Math.max(
          localStats.activeUsers,
          roles ? roles.activeUsers : 0,
          cloud ? cloud.activeUsers : 0
        );
        const dailyVisitors = Math.max(
          visitStats.dailyVisitors,
          cloud && cloudSameDay ? cloud.dailyVisitors : 0
        );
        const dailyVisits = Math.max(
          visitStats.dailyVisits,
          cloud && cloudSameDay ? cloud.dailyVisits : 0
        );
        const totalVisits = Math.max(
          visitStats.totalVisits,
          cloud ? cloud.totalVisits : 0
        );
        const uniqueVisitors = Math.max(
          visitStats.uniqueVisitors,
          cloud ? cloud.uniqueVisitors : 0
        );
        const completedDrafts = Math.max(
          visitStats.completedDrafts,
          Number(cloud?.completedDrafts || 0)
        );
        const completedResumes = Math.max(
          visitStats.completedResumes,
          Number(cloud?.completedResumes || 0)
        );

        return {
          totalVendors,
          activeVendors,
          pendingVendors: localStats.pendingVendors,
          registeredUsers,
          activeUsers,
          totalActiveAccounts: Math.max(
            localStats.totalActiveAccounts,
            activeVendors + activeUsers
          ),
          dailyVisitors,
          dailyVisits,
          totalVisits,
          uniqueVisitors,
          completedDrafts,
          completedResumes,
          completedServices: completedDrafts + completedResumes,
          todayDate,
          cloudUserDocs:
            roles?.cloudUserDocs ?? cloud?.cloudUserDocs ?? prev.cloudUserDocs,
          sourceMode:
            params?.sourceMode ||
            (cloud || roles ? 'firestore_live' : prev.sourceMode),
          lastUpdatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  const loadDynamicCounts = useCallback(
    async (options?: { forceRecordVisit?: boolean; pushCloudSnapshot?: boolean }) => {
      setIsRefreshing(true);
      try {
        const shouldRecord = Boolean(options?.forceRecordVisit && !hasRecordedInitialVisitRef.current);
        const visitPromise = shouldRecord
          ? StorageService.recordPortalVisit().then((res) => {
              hasRecordedInitialVisitRef.current = true;
              return res;
            })
          : StorageService.fetchPortalVisitStats();

        const rolesPromise = isAdminView
          ? FirebaseSync.fetchLiveFirestoreRoleCounts(true).catch(() => null)
          : Promise.resolve(null);

        const [visitRes, cloudRoles] = await Promise.all([visitPromise, rolesPromise]);

        if (cloudMetricsRef.current) {
          rehydrateServerFromCloud(cloudMetricsRef.current, visitRes);
        }

        reconcileSnapshot({
          visit: visitRes,
          cloudRoles,
          sourceMode:
            cloudRoles || cloudMetricsRef.current ? 'firestore_live' : 'server_sync',
        });

        if (isAdminView && options?.pushCloudSnapshot) {
          const localStats = StorageService.getPortalPublicStats();
          const cloud = cloudMetricsRef.current;
          const todayDate = visitRes.todayDate;
          const cloudSameDay = cloud?.dateKey === todayDate;
          const completedDrafts = Math.max(
            visitRes.completedDrafts,
            Number(cloud?.completedDrafts || 0)
          );
          const completedResumes = Math.max(
            visitRes.completedResumes,
            Number(cloud?.completedResumes || 0)
          );
          const payload: PortalActivityCloudMetrics = {
            totalVendors: Math.max(localStats.totalVendors, cloudRoles?.totalVendors || 0),
            activeVendors: Math.max(localStats.activeVendors, cloudRoles?.activeVendors || 0),
            registeredUsers: Math.max(localStats.registeredUsers, cloudRoles?.registeredUsers || 0),
            activeUsers: Math.max(localStats.activeUsers, cloudRoles?.activeUsers || 0),
            dailyVisitors: Math.max(
              visitRes.dailyVisitors,
              cloud && cloudSameDay ? cloud.dailyVisitors : 0
            ),
            dailyVisits: Math.max(
              visitRes.dailyVisits,
              cloud && cloudSameDay ? cloud.dailyVisits : 0
            ),
            totalVisits: Math.max(visitRes.totalVisits, cloud?.totalVisits || 0),
            uniqueVisitors: Math.max(visitRes.uniqueVisitors, cloud?.uniqueVisitors || 0),
            completedDrafts,
            completedResumes,
            totalServices: completedDrafts + completedResumes,
            dateKey: todayDate,
            cloudUserDocs: cloudRoles?.cloudUserDocs,
            updatedAt: new Date().toISOString(),
          };
          StorageService.saveCloudActivityMetricsCache(
            payload as unknown as Record<string, unknown>
          );
          const pushed = await FirebaseSync.publishActivityMetricsSnapshot(payload, adminName);
          if (pushed) setCloudSyncedOnce(true);
        }
      } finally {
        setIsRefreshing(false);
      }
    },
    [adminName, isAdminView, reconcileSnapshot, rehydrateServerFromCloud]
  );

  useEffect(() => {
    reconcileSnapshot();
  }, [refreshKey, reconcileSnapshot]);

  useEffect(() => {
    const handleActivityUpdated = () => {
      reconcileSnapshot();
    };
    window.addEventListener('mae:portal-activity-updated', handleActivityUpdated);
    return () => {
      window.removeEventListener('mae:portal-activity-updated', handleActivityUpdated);
    };
  }, [reconcileSnapshot]);

  useEffect(() => {
    loadDynamicCounts({
      forceRecordVisit: recordVisit,
      pushCloudSnapshot: isAdminView,
    });
  }, [recordVisit, isAdminView, loadDynamicCounts]);

  // Real-time Firestore listener on public portal_config/activity_metrics
  useEffect(() => {
    const unsub = FirebaseSync.subscribeActivityMetrics((cloudMetrics) => {
      cloudMetricsRef.current = cloudMetrics;
      StorageService.saveCloudActivityMetricsCache(
        cloudMetrics as unknown as Record<string, unknown>
      );
      reconcileSnapshot({
        cloud: cloudMetrics,
        sourceMode: 'firestore_live',
      });
      rehydrateServerFromCloud(cloudMetrics, StorageService.getCachedPortalVisitStats());
    });
    return () => {
      try {
        unsub();
      } catch {
        // ignore
      }
    };
  }, [reconcileSnapshot, rehydrateServerFromCloud]);

  // Periodic live refresh every 45s while visible
  useEffect(() => {
    const interval = setInterval(() => {
      loadDynamicCounts({ forceRecordVisit: false, pushCloudSnapshot: false });
    }, 45000);
    return () => clearInterval(interval);
  }, [loadDynamicCounts]);

  const handleManualSyncToFirestore = async () => {
    setIsSyncingCloud(true);
    try {
      await loadDynamicCounts({ forceRecordVisit: false, pushCloudSnapshot: true });
    } finally {
      setIsSyncingCloud(false);
    }
  };

  const formattedTime = (() => {
    try {
      return new Date(snapshot.lastUpdatedAt).toLocaleTimeString(
        'en-US',
        { hour: '2-digit', minute: '2-digit', second: '2-digit' }
      );
    } catch {
      return '';
    }
  })();

  const sourceLabel =
    snapshot.sourceMode === 'firestore_live'
      ? isUrdu
        ? 'فائراسٹور کلاؤڈ + پورٹل ڈیٹا'
        : 'Firestore Realtime + Portal Store'
      : snapshot.sourceMode === 'server_sync'
      ? isUrdu
        ? 'لائیو سرور + پورٹل اسٹور'
        : 'Live Server + Portal Store'
      : isUrdu
      ? 'مقامی پورٹل اسٹور'
      : 'Portal Store';

  const authStatus = FirebaseSync.getFirebaseAuthStatus();

  const cards = [
    {
      id: 'vendors',
      labelUr: 'رجسٹرڈ وینڈرز',
      labelEn: 'Registered Vendors',
      value: snapshot.totalVendors,
      subUr: `${snapshot.activeVendors} فعال و تصدیق شدہ${
        snapshot.pendingVendors > 0 ? ` · ${snapshot.pendingVendors} زیرِ التوا` : ''
      }`,
      subEn: `${snapshot.activeVendors} Active${
        snapshot.pendingVendors > 0 ? ` · ${snapshot.pendingVendors} Pending` : ''
      }`,
      icon: Building2,
      iconClass:
        'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
      onClick: onNavigateToVendors,
    },
    {
      id: 'active_users',
      labelUr: 'فعال صارفین (Active Users)',
      labelEn: 'Active Users',
      value: snapshot.activeUsers,
      subUr: `${snapshot.registeredUsers} رجسٹرڈ · ${snapshot.totalActiveAccounts} کل فعال اکاؤنٹس`,
      subEn: `${snapshot.registeredUsers} Registered · ${snapshot.totalActiveAccounts} Total Active`,
      icon: Users,
      iconClass:
        'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-800',
      onClick: undefined,
    },
    {
      id: 'daily_visitors',
      labelUr: 'روزانہ سائٹ وزٹرز (Daily)',
      labelEn: 'Daily Site Visitors',
      value: snapshot.dailyVisitors,
      subUr: `${snapshot.dailyVisits} آج کے وزٹس · ${snapshot.totalVisits.toLocaleString()} کل وزٹس`,
      subEn: `${snapshot.dailyVisits} Visits Today · ${snapshot.totalVisits.toLocaleString()} Total`,
      icon: Eye,
      iconClass:
        'bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
      onClick: undefined,
    },
    {
      id: 'services',
      labelUr: 'تیار کردہ ڈرافٹس و ریزیومے',
      labelEn: 'Completed Drafts & Resumes',
      value: snapshot.completedServices,
      subUr: `${snapshot.completedDrafts.toLocaleString()} ڈرافٹس · ${snapshot.completedResumes.toLocaleString()} ریزیومے`,
      subEn: `${snapshot.completedDrafts.toLocaleString()} Drafts · ${snapshot.completedResumes.toLocaleString()} Resumes`,
      icon: Layers,
      iconClass:
        'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800',
      onClick: onNavigateToServices,
    },
  ];

  if (variant === 'dashboard') {
    return (
      <section
        aria-label={isUrdu ? 'پورٹل ایکٹیویٹی مانیٹر' : 'Portal Activity Monitor'}
        className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-serif">
                {isUrdu
                  ? 'پورٹل ایکٹیویٹی مانیٹر — لائیو مصروفیت'
                  : 'Portal Activity Monitor'}
              </h3>
              <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-slate-400 mt-0.5">
                <span>{sourceLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{snapshot.todayDate}</span>
                {formattedTime && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isUrdu ? `اپ ڈیٹ: ${formattedTime}` : `Updated ${formattedTime}`}
                    </span>
                  </>
                )}
                {typeof snapshot.cloudUserDocs === 'number' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isUrdu
                        ? `کلاؤڈ پروفائلز: ${snapshot.cloudUserDocs}`
                        : `Cloud Profiles: ${snapshot.cloudUserDocs}`}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {authStatus.emailVerified && (
              <button
                type="button"
                onClick={handleManualSyncToFirestore}
                disabled={isSyncingCloud || isRefreshing}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
              >
                <Cloud className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-pulse' : ''}`} />
                <span>
                  {isSyncingCloud
                    ? isUrdu
                      ? 'کلاؤڈ سنک جاری...'
                      : 'Syncing Cloud...'
                    : cloudSyncedOnce
                    ? isUrdu
                      ? 'فائراسٹور اپ ڈیٹ کریں'
                      : 'Sync Firestore'
                    : isUrdu
                    ? 'فائراسٹور میں محفوظ کریں'
                    : 'Publish to Firestore'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => loadDynamicCounts({ forceRecordVisit: false, pushCloudSnapshot: false })}
              disabled={isRefreshing}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-60 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isUrdu ? 'ری فریش' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map((card) => {
              const Icon = card.icon;
              const inner = (
                <>
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="text-xs font-semibold text-slate-300 truncate">
                      {isUrdu ? card.labelUr : card.labelEn}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${card.iconClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div className="text-2xl font-extrabold text-white font-mono tabular-nums tracking-tight mt-2">
                    {card.value.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 truncate font-mono tabular-nums">
                    {isUrdu ? card.subUr : card.subEn}
                  </div>
                </>
              );

              if (card.onClick) {
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={card.onClick}
                    className="p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-start transition-colors flex flex-col justify-between"
                  >
                    {inner}
                  </button>
                );
              }

              return (
                <div
                  key={card.id}
                  className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-start flex flex-col justify-between"
                >
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={isUrdu ? 'پورٹل ایکٹیویٹی مانیٹر' : 'Portal Activity Monitor'}
      className="bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-xs sm:text-sm">
              <Activity className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>
                {isUrdu
                  ? 'پورٹل ایکٹیویٹی مانیٹر (لائیو اعداد و شمار)'
                  : 'Portal Activity Monitor'}
              </span>
            </div>
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              <span>{sourceLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {isUrdu
                  ? `منفرد وزٹرز: ${snapshot.uniqueVisitors.toLocaleString()}`
                  : `${snapshot.uniqueVisitors.toLocaleString()} Unique Visitors`}
              </span>
              {formattedTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{formattedTime}</span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadDynamicCounts({ forceRecordVisit: false })}
            disabled={isRefreshing}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isUrdu ? 'تازہ کریں' : 'Refresh'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3.5 flex items-center gap-3 shadow-2xs"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${card.iconClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums leading-tight">
                    {card.value.toLocaleString()}
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {isUrdu ? card.labelUr : card.labelEn}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate font-mono tabular-nums">
                    {isUrdu ? card.subUr : card.subEn}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
