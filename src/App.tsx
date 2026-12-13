import React, { useState, useEffect, useCallback, useRef } from 'react';
import { User, PortalSettings, Banner, Package, Category, ImportantLink, AdminModuleKey, VendorStatus } from './types';
import { StorageService, isAdminAccount, OWNER_ACCOUNT_IDS, OwnerAccountSlot } from './services/storage';
import { DailyNotificationScheduler } from './services/dailyScheduler';
import {
  PortalView,
  resolveViewFromPathname,
  getPathnameForView,
  canAccessPortalView,
  getDefaultLandingViewForUser,
} from './services/portalRouting';
import {
  clearOwnerSessionTokens,
  getPortalAuthHeaders,
  saveOwnerSessionToken,
} from './services/apiAuth';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { Header } from './components/Header';
import { PublicHome } from './components/PublicHome';
import { AdminPanel } from './components/AdminPanel';
import { VendorDashboard, VendorSectionKey } from './components/VendorDashboard';
import { NormalUserWorkspace } from './components/NormalUserWorkspace';
import { PackageBookingModal } from './components/PackageBookingModal';
import { ResumeBuilder } from './components/ResumeBuilder';
import { QrPrintStudio } from './components/QrPrintStudio';
import { OfficeManagementPortal } from './components/office/OfficeManagementPortal';
import {
  RevenueCalculatorWorkspace,
  CalculatorTabId,
} from './components/calculator/RevenueCalculatorWorkspace';
import { LandSurveyCalculator } from './components/calculator/LandSurveyCalculator';
import { RevenueModuleViewer } from './components/hub/RevenueModuleViewer';
import { RevenueHubCategoryKey } from './data/revenueHubCatalog';
import { AuthModals } from './components/AuthModals';
import { Footer } from './components/Footer';
import { NotificationCenterModal, NotificationQuickNavTarget } from './components/NotificationCenterModal';
import { NormalUserTransactionsModal } from './components/NormalUserTransactionsModal';
import { QuickContactModal } from './components/QuickContactModal';
import { UserProfilePrintModal } from './components/UserProfilePrintModal';
import { GlobalPrintStudioModal } from './components/GlobalPrintStudioModal';
import { TypographySettingsModal } from './components/TypographySettingsModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import {
  installGlobalPrintInterceptor,
  GlobalPrintTriggerOptions,
} from './utils/universalPrint';
import { installGlobalEnglishDigitsEnforcer } from './utils/englishDigits';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, signOutFirebase, testFirestoreConnection } from './firebase';
import { FirebaseSync } from './services/firebaseSync';
import { PersistentVault } from './services/persistentVault';
import {
  restoreAndMergeFromCloudNow,
  runFullCloudBackupNow,
  scheduleBackgroundAutoVaultSync,
} from './services/cloudVaultOrchestrator';

function syncBrowserPath(view: PortalView, replace = false, preserveSearch = false) {
  if (typeof window === 'undefined') return;
  const targetPath = getPathnameForView(view);
  const search = preserveSearch ? window.location.search : '';
  const targetUrl = `${targetPath}${search}`;
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (window.location.pathname !== targetPath || (preserveSearch && currentUrl !== targetUrl)) {
    if (replace) {
      window.history.replaceState({ view }, '', targetUrl);
    } else {
      window.history.pushState({ view }, '', targetUrl);
    }
  }
}

function AppContent() {
  const { bgClass, typography, syncPortalDefaultMinFontSize } = useTheme();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<PortalView>('home');
  const [lang, setLang] = useState<'ur' | 'en'>('ur');
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);
  const [accessDeniedNotice, setAccessDeniedNotice] = useState<{
    code: 'ADMIN_ONLY' | 'ACTIVE_VENDOR_ONLY' | 'ROLE_RESTRICTED';
    messageEn?: string;
    messageUr?: string;
  } | null>(null);
  const [pendingProtectedView, setPendingProtectedView] = useState<PortalView | null>(null);
  const [pendingPackage, setPendingPackage] = useState<Package | null>(null);
  const [activePackageForBooking, setActivePackageForBooking] = useState<Package | null>(null);
  const [packageBookingOpen, setPackageBookingOpen] = useState(false);
  const [loginContextNotice, setLoginContextNotice] = useState<string | null>(null);
  const [ownerWorkspaceUnlocked, setOwnerWorkspaceUnlocked] = useState<boolean>(() => {
    try {
      const active = StorageService.getCurrentUser();
      if (active?.id === OWNER_ACCOUNT_IDS.admin) {
        sessionStorage.setItem('mae_owner_workspace_unlocked', '1');
        return true;
      }
      return sessionStorage.getItem('mae_owner_workspace_unlocked') === '1';
    } catch {
      return false;
    }
  });

  // Modals
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [normalTransactionsOpen, setNormalTransactionsOpen] = useState(false);
  const [myProfilePrintOpen, setMyProfilePrintOpen] = useState(false);
  const [quickContactOpen, setQuickContactOpen] = useState(false);
  const [quickContactSubject, setQuickContactSubject] = useState('');
  const [typographySettingsOpen, setTypographySettingsOpen] = useState(false);
  const [globalPrintRequest, setGlobalPrintRequest] = useState<{
    nonce: number;
    options?: GlobalPrintTriggerOptions;
  } | null>(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [adminNavRequest, setAdminNavRequest] = useState<{
    section: AdminModuleKey;
    vendorStatusFilter?: 'all' | VendorStatus;
    packageSubTab?: 'plans' | 'subscriptions';
    subsInitialSubTab?: 'renewals' | 'payments' | 'expiry' | 'email';
    nonce: number;
  } | null>(null);
  const [vendorFocusRequest, setVendorFocusRequest] = useState<{
    tab?: 'drafting' | 'saved_docs' | 'subscription_history' | VendorSectionKey;
    openRenewal?: boolean;
    packageId?: string;
    categoryId?: string;
    subcategoryId?: string;
    templateId?: string;
    nonce: number;
  } | null>(null);
  const [selectedHubPage, setSelectedHubPage] = useState<string>('deed.html');
  const [selectedHubCategory, setSelectedHubCategory] = useState<RevenueHubCategoryKey | null>(null);
  const [deedHubModalOpen, setDeedHubModalOpen] = useState(false);
  const [calculatorInitialTab, setCalculatorInitialTab] = useState<CalculatorTabId>('tab-tax');
  const [navHistory, setNavHistory] = useState<
    Array<{
      view: PortalView;
      hubCategory: RevenueHubCategoryKey | null;
      hubPage: string;
      calcTab: CalculatorTabId;
      deedHubOpen?: boolean;
    }>
  >([]);
  const childBackHandlerRef = useRef<(() => boolean) | null>(null);
  const [childCanGoBack, setChildCanGoBack] = useState(false);

  const registerBackHandler = useCallback(
    (handler: (() => boolean) | null, canStepBack = false) => {
      childBackHandlerRef.current = handler;
      setChildCanGoBack(Boolean(handler && canStepBack));
    },
    []
  );

  const currentUserRef = useRef<User | null>(currentUser);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const langRef = useRef<'ur' | 'en'>(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    return installGlobalPrintInterceptor((options) => {
      setGlobalPrintRequest({ nonce: Date.now(), options });
    });
  }, []);

  // Storage references
  const [settings, setSettings] = useState<PortalSettings>(StorageService.getSettings());
  const [banners, setBanners] = useState<Banner[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [importantLinks, setImportantLinks] = useState<ImportantLink[]>([]);
  const [statsNonce, setStatsNonce] = useState(0);

  const refreshAllData = useCallback(() => {
    StorageService.syncExpiriesAndNotifications();
    setSettings(StorageService.getSettings());
    setBanners(StorageService.getBanners());
    setPackages(StorageService.getPackages());
    setCategories(StorageService.getCategories());
    setImportantLinks(StorageService.getImportantLinks());
    const active = StorageService.getCurrentUser();
    setCurrentUser(active);
    currentUserRef.current = active;
    const notifs = StorageService.getNotificationsForUser(active);
    setUnreadNotifications(notifs.filter((n) => !n.is_read).length);
    setStatsNonce((n) => n + 1);
  }, []);

  const openQuickContact = useCallback((subject = '') => {
    setQuickContactSubject(subject);
    setQuickContactOpen(true);
  }, []);

  useEffect(() => {
    if (!isAdminAccount(currentUser)) return;
    let cancelled = false;
    Promise.all([
      getPortalAuthHeaders()
        .then((headers) => fetch('/api/contact/messages', { headers }))
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      FirebaseSync.fetchContactInquiriesFromFirestore().catch(() => []),
    ])
      .then(([serverData, cloudMessages]) => {
        if (cancelled) return;
        const serverList = Array.isArray(serverData?.messages) ? serverData.messages : [];
        const cloudList = Array.isArray(cloudMessages) ? cloudMessages : [];
        const mergedInput = [...serverList, ...cloudList];
        const added = mergedInput.length > 0 ? StorageService.mergeRemoteQuickContactMessages(mergedInput) : 0;

        // Push server-only visitor inquiries into Firestore when verified Admin is online
        if (auth.currentUser?.emailVerified && serverList.length > 0) {
          const cloudIds = new Set(cloudList.map((m) => m.id));
          serverList.forEach((msg: { id: string }) => {
            if (!cloudIds.has(msg.id)) {
              FirebaseSync.syncContactInquiry(msg as any).catch(() => {});
            }
          });
        }

        if (added > 0) {
          refreshAllData();
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentUser?.id, notificationsOpen, refreshAllData]);

  const buildLoginPromptForView = useCallback((view: PortalView, activeLang: 'ur' | 'en') => {
    if (view === 'admin') {
      return activeLang === 'ur'
        ? 'ایڈمن پینل تک رسائی کے لیے مجاز ایڈمن اکاؤنٹ سے لاگ اِن کرنا ضروری ہے۔'
        : 'Please sign in with an authorized Administrator account to access the Admin Panel.';
    }
    if (view === 'vendor') {
      return activeLang === 'ur'
        ? 'وینڈر ڈیش بورڈ تک رسائی کے لیے فعال رجسٹرڈ وینڈر اکاؤنٹ سے لاگ اِن کریں۔'
        : 'Please sign in with an active registered Vendor account to access the Vendor Dashboard.';
    }
    if (view === 'office-management') {
      return activeLang === 'ur'
        ? 'دفتر مینجمنٹ سسٹم استعمال کرنے کے لیے اپنے رجسٹرڈ وینڈر / دفتری اکاؤنٹ سے لاگ اِن کریں۔'
        : 'Please sign in with your registered vendor or office account to open the Office Management System.';
    }
    if (view === 'workspace') {
      return activeLang === 'ur'
        ? 'اپنے ڈیش بورڈ اور محفوظ دستاویزات تک رسائی کے لیے لاگ اِن کریں۔'
        : 'Please sign in to access your Portal Dashboard and saved workspace.';
    }
    const visitorCfg = StorageService.getRoleAccessSettings().visitors;
    return activeLang === 'ur'
      ? visitorCfg.restriction_notice_ur
      : visitorCfg.restriction_notice_en;
  }, []);

  // Initialize data, enforce initial URL route guard, & start daily background scheduler + middleware
  useEffect(() => {
    PersistentVault.installLocalStorageMirrorHook(() => {
      scheduleBackgroundAutoVaultSync(() => currentUserRef.current || StorageService.getCurrentUser());
    });
    StorageService.init();
    StorageService.recordPortalVisit().catch(() => {});
    PersistentVault.bootRecoverAndCheckpoint()
      .then((res) => {
        const reconciled = StorageService.reconcileNineMainCategoriesCatalog({
          forceRefresh: false,
          updatePackages: true,
        });
        if (res.restoredKeys > 0 || res.mergedRecords > 0 || reconciled) {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('mae:categories-updated'));
          }
          refreshAllData();
        }
      })
      .catch(() => {});

    const loaded = StorageService.getSettings();
    const bootLang: 'ur' | 'en' = loaded.appearance?.default_language || 'ur';
    if (loaded.appearance?.default_language) {
      setLang(loaded.appearance.default_language);
      langRef.current = loaded.appearance.default_language;
    }

    const stopScheduler = DailyNotificationScheduler.start(
      () => currentUserRef.current,
      (mwResult) => {
        refreshAllData();
        if (mwResult.shouldTriggerModal) {
          setNotificationsOpen(true);
        }
      }
    );

    const unsubscribe = DailyNotificationScheduler.subscribe(() => {
      const active = StorageService.getCurrentUser();
      setCurrentUser(active);
      currentUserRef.current = active;
      const notifs = StorageService.getNotificationsForUser(active);
      setUnreadNotifications(notifs.filter((n) => !n.is_read).length);
    });

    refreshAllData();

    const activeOnBoot = StorageService.getCurrentUser();
    if (activeOnBoot?.id === OWNER_ACCOUNT_IDS.admin) {
      try {
        sessionStorage.setItem('mae_owner_workspace_unlocked', '1');
      } catch {
        // ignore
      }
      setOwnerWorkspaceUnlocked(true);
    }
    const bootSearchParams = new URLSearchParams(window.location.search);
    const hasShopDeepLink = Boolean(bootSearchParams.get('shop'));
    const pathBootView = resolveViewFromPathname(window.location.pathname);
    const requestedBootView: PortalView =
      pathBootView === 'home' && hasShopDeepLink ? 'qr-print' : pathBootView;
    const bootAccess = canAccessPortalView(activeOnBoot, requestedBootView);

    if (bootAccess.allowed) {
      setCurrentView(requestedBootView);
      syncBrowserPath(requestedBootView, true, requestedBootView === 'qr-print');
    } else {
      setCurrentView(bootAccess.fallbackView);
      syncBrowserPath(bootAccess.fallbackView, true);
      if (bootAccess.reason === 'LOGIN_REQUIRED') {
        setPendingProtectedView(requestedBootView);
        setLoginContextNotice(
          (bootLang === 'ur' ? bootAccess.messageUr : bootAccess.messageEn) ||
            buildLoginPromptForView(requestedBootView, bootLang)
        );
        setLoginOpen(true);
      } else if (
        bootAccess.reason === 'ADMIN_ONLY' ||
        bootAccess.reason === 'ACTIVE_VENDOR_ONLY' ||
        bootAccess.reason === 'ROLE_RESTRICTED'
      ) {
        setAccessDeniedNotice({
          code: bootAccess.reason,
          messageEn: bootAccess.messageEn,
          messageUr: bootAccess.messageUr,
        });
      }
    }

    if (activeOnBoot) {
      const bootCheck = DailyNotificationScheduler.middlewareCheck(activeOnBoot);
      if (bootCheck.shouldTriggerModal) {
        setNotificationsOpen(true);
      }
    }

    const handlePopState = () => {
      const target = resolveViewFromPathname(window.location.pathname);
      const user = currentUserRef.current || StorageService.getCurrentUser();
      const access = canAccessPortalView(user, target);
      if (access.allowed) {
        setAccessDeniedNotice(null);
        setCurrentView(target);
      } else {
        setCurrentView(access.fallbackView);
        syncBrowserPath(access.fallbackView, true);
        if (access.reason === 'LOGIN_REQUIRED') {
          setPendingProtectedView(target);
          setLoginContextNotice(
            (langRef.current === 'ur' ? access.messageUr : access.messageEn) ||
              buildLoginPromptForView(target, langRef.current)
          );
          setLoginOpen(true);
        } else if (
          access.reason === 'ADMIN_ONLY' ||
          access.reason === 'ACTIVE_VENDOR_ONLY' ||
          access.reason === 'ROLE_RESTRICTED'
        ) {
          setAccessDeniedNotice({
            code: access.reason,
            messageEn: access.messageEn,
            messageUr: access.messageUr,
          });
        }
      }
    };

    window.addEventListener('popstate', handlePopState);

    // Sync public cloud config for unauthenticated visitors & non-Firebase sessions
    FirebaseSync.fetchPublicPortalConfig()
      .then((entries) => {
        if (entries.length > 0) {
          entries.forEach(({ configKey, payload }) => {
            StorageService.mergeCloudPortalConfig(configKey, payload);
          });
          refreshAllData();
        }
      })
      .catch(() => {});

    const unsubFbAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        FirebaseSync.stopListeners();
        return;
      }
      const localActive = currentUserRef.current || StorageService.getCurrentUser();
      await testFirestoreConnection().catch(() => false);
      await FirebaseSync.ensureUserProfile(fbUser, localActive).catch(() => {});
      const isAdm = isAdminAccount(localActive) || (fbUser.email || '').toLowerCase() === 'mujahidayub24@gmail.com';
      FirebaseSync.startRealtimeSync(fbUser, isAdm, {
        onDocumentsSynced: (docs) => {
          StorageService.mergeCloudDocuments(docs);
          refreshAllData();
        },
        onClientsSynced: (clients) => {
          StorageService.mergeCloudClients(clients);
          refreshAllData();
        },
        onRenewalsSynced: (reqs) => {
          StorageService.mergeCloudRenewals(reqs);
          refreshAllData();
        },
        onConfigSynced: (configKey, payload) => {
          StorageService.mergeCloudPortalConfig(configKey, payload);
          refreshAllData();
        },
        onVaultsSynced: (shards) => {
          StorageService.mergeWorkspaceShardsFromCloud(
            shards,
            currentUserRef.current || StorageService.getCurrentUser()
          );
          refreshAllData();
        },
      });

      const syncUser =
        localActive ||
        StorageService.getUsers().find(
          (u) => u.email.toLowerCase() === (fbUser.email || '').toLowerCase()
        ) ||
        null;
      if (syncUser && fbUser.emailVerified) {
        await restoreAndMergeFromCloudNow(syncUser).catch(() => {});
        const prefs = StorageService.getDataProtectionPrefs();
        if (prefs.auto_cloud_sync_enabled) {
          await runFullCloudBackupNow(syncUser).catch(() => {});
        }
        refreshAllData();
      }
    });

    const handleOnlineReconnect = async () => {
      const fbUser = auth.currentUser;
      await testFirestoreConnection(true).catch(() => false);
      if (!fbUser || !fbUser.emailVerified) return;
      const localActive = currentUserRef.current || StorageService.getCurrentUser();
      await FirebaseSync.ensureUserProfile(fbUser, localActive).catch(() => {});
      if (localActive) {
        await restoreAndMergeFromCloudNow(localActive).catch(() => {});
        const prefs = StorageService.getDataProtectionPrefs();
        if (prefs.auto_cloud_sync_enabled) {
          await runFullCloudBackupNow(localActive).catch(() => {});
        }
        refreshAllData();
      }
    };
    window.addEventListener('online', handleOnlineReconnect);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('online', handleOnlineReconnect);
      unsubFbAuth();
      FirebaseSync.stopListeners();
      stopScheduler();
      unsubscribe();
    };
  }, [refreshAllData, buildLoginPromptForView]);

  // Synchronize document root attributes with language state
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    if (lang === 'ur') {
      document.documentElement.classList.add('urdu-active');
      document.body.classList.add('urdu-active');
    } else {
      document.documentElement.classList.remove('urdu-active');
      document.body.classList.remove('urdu-active');
    }
  }, [lang]);

  // Synchronize browser tab title, favicon, and CSRF meta token from PortalSettings
  useEffect(() => {
    const titleEn = settings.portal_name;
    const titleUr = settings.portal_name_ur;
    const taglineEn = settings.general?.tagline_en || 'Legal Drafting & Documentation Portal';
    document.title = `${titleEn} | ${titleUr} – ${taglineEn}`;

    const favHref = settings.general?.favicon_url || '/favicon.svg';
    const iconLinks = document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"]');
    iconLinks.forEach((lnk) => {
      lnk.href = favHref;
    });

    const csrfEnabled = settings.security?.csrf_protection_enabled !== false;
    let csrfMeta = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]');
    if (csrfEnabled) {
      if (!csrfMeta) {
        csrfMeta = document.createElement('meta');
        csrfMeta.name = 'csrf-token';
        document.head.appendChild(csrfMeta);
      }
      csrfMeta.content = StorageService.getCsrfToken();
    } else if (csrfMeta) {
      csrfMeta.remove();
    }

    syncPortalDefaultMinFontSize(settings.appearance?.min_font_size_px);
  }, [settings, syncPortalDefaultMinFontSize]);

  // Enforce strict English digits (0-9) across all text nodes, tables, reports, and inputs portal-wide
  useEffect(() => {
    if (!typography.enforceEnglishDigits) return;
    return installGlobalEnglishDigitsEnforcer(document);
  }, [typography.enforceEnglishDigits]);

  const handleLogout = useCallback(() => {
    signOutFirebase().catch(() => {});
    FirebaseSync.stopListeners();
    clearOwnerSessionTokens();
    setOwnerWorkspaceUnlocked(false);
    StorageService.setCurrentUser(null);
    setCurrentUser(null);
    currentUserRef.current = null;
    setPendingProtectedView(null);
    setPendingPackage(null);
    setActivePackageForBooking(null);
    setPackageBookingOpen(false);
    setLoginContextNotice(null);
    setAccessDeniedNotice(null);
    setCurrentView('home');
    syncBrowserPath('home');
    refreshAllData();
  }, [refreshAllData]);

  // Enforce idle session timeout when authenticated
  useEffect(() => {
    if (!currentUser) return;
    const timeoutMinutes = settings.security?.session_timeout_minutes ?? 60;
    if (timeoutMinutes <= 0) return;

    let timer: ReturnType<typeof setTimeout>;
    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setSessionExpiredNotice(true);
        handleLogout();
      }, timeoutMinutes * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll'] as const;
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [currentUser, settings.security?.session_timeout_minutes, handleLogout]);

  const pushCurrentToHistory = useCallback(() => {
    setNavHistory((prev) => {
      const snap = {
        view: currentView,
        hubCategory: selectedHubCategory,
        hubPage: selectedHubPage,
        calcTab: calculatorInitialTab,
        deedHubOpen: deedHubModalOpen,
      };
      const last = prev[prev.length - 1];
      if (
        last &&
        last.view === snap.view &&
        last.hubCategory === snap.hubCategory &&
        last.hubPage === snap.hubPage &&
        last.calcTab === snap.calcTab &&
        Boolean(last.deedHubOpen) === Boolean(snap.deedHubOpen)
      ) {
        return prev;
      }
      return [...prev.slice(-24), snap];
    });
  }, [currentView, selectedHubCategory, selectedHubPage, calculatorInitialTab, deedHubModalOpen]);

  const handleSelectHubCategory = useCallback(
    (nextCat: RevenueHubCategoryKey | null) => {
      if (nextCat === selectedHubCategory) return;
      if (nextCat !== null) {
        pushCurrentToHistory();
      }
      setSelectedHubCategory(nextCat);
    },
    [selectedHubCategory, pushCurrentToHistory]
  );

  const handleOpenDeedHubModal = useCallback(() => {
    if (deedHubModalOpen) return;
    pushCurrentToHistory();
    setDeedHubModalOpen(true);
  }, [deedHubModalOpen, pushCurrentToHistory]);

  const handleCloseDeedHubModal = useCallback(() => {
    if (!deedHubModalOpen) return;
    if (navHistory.length > 0) {
      const top = navHistory[navHistory.length - 1];
      if (top.view === 'home' && !top.deedHubOpen) {
        setNavHistory((prev) => prev.slice(0, -1));
        setSelectedHubCategory(top.hubCategory);
        setDeedHubModalOpen(false);
        return;
      }
    }
    setDeedHubModalOpen(false);
  }, [deedHubModalOpen, navHistory]);

  const handleGoMainPage = useCallback(() => {
    setAccessDeniedNotice(null);
    setPendingProtectedView(null);
    setLoginContextNotice(null);
    setNavHistory([]);
    setDeedHubModalOpen(false);
    setSelectedHubCategory(null);
    setCurrentView('home');
    syncBrowserPath('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoBack = useCallback(() => {
    setAccessDeniedNotice(null);
    if (childBackHandlerRef.current && childBackHandlerRef.current()) {
      return;
    }
    if (navHistory.length > 0) {
      const prevSnap = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      setSelectedHubCategory(prevSnap.hubCategory);
      setSelectedHubPage(prevSnap.hubPage);
      setCalculatorInitialTab(prevSnap.calcTab);
      setDeedHubModalOpen(Boolean(prevSnap.deedHubOpen));
      setCurrentView(prevSnap.view);
      syncBrowserPath(prevSnap.view);
      if (prevSnap.view === 'home' && prevSnap.hubCategory && !prevSnap.deedHubOpen) {
        window.setTimeout(() => {
          document.getElementById('revenue-portal-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else if (!prevSnap.deedHubOpen) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (currentView === 'home' && deedHubModalOpen) {
      setDeedHubModalOpen(false);
      return;
    }
    if (currentView === 'home' && selectedHubCategory !== null) {
      setSelectedHubCategory(null);
      return;
    }
    handleGoMainPage();
  }, [navHistory, currentView, selectedHubCategory, deedHubModalOpen, handleGoMainPage]);

  const handleNavigate = (view: PortalView) => {
    if (view === 'home') {
      handleGoMainPage();
      return;
    }
    setAccessDeniedNotice(null);
    const activeUser = currentUserRef.current || StorageService.getCurrentUser();
    const access = canAccessPortalView(activeUser, view);

    if (access.allowed) {
      if (view !== currentView) {
        pushCurrentToHistory();
      }
      if (deedHubModalOpen) {
        setDeedHubModalOpen(false);
      }
      setPendingProtectedView(null);
      setLoginContextNotice(null);
      setCurrentView(view);
      syncBrowserPath(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (access.reason === 'LOGIN_REQUIRED') {
      setPendingProtectedView(view);
      setLoginContextNotice(
        (lang === 'ur' ? access.messageUr : access.messageEn) || buildLoginPromptForView(view, lang)
      );
      setLoginOpen(true);
      return;
    }

    setCurrentView(access.fallbackView);
    syncBrowserPath(access.fallbackView, true);
    if (
      access.reason === 'ADMIN_ONLY' ||
      access.reason === 'ACTIVE_VENDOR_ONLY' ||
      access.reason === 'ROLE_RESTRICTED'
    ) {
      setAccessDeniedNotice({
        code: access.reason,
        messageEn: access.messageEn,
        messageUr: access.messageUr,
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPackageServiceForUser = useCallback(
    (user: User, pkg: Package) => {
      if (isAdminAccount(user) && user.is_active !== false) {
        setCurrentView('admin');
        syncBrowserPath('admin');
        setAdminNavRequest({
          section: 'packages',
          packageSubTab: 'plans',
          nonce: Date.now(),
        });
        return;
      }
      if (user.role === 'vendor' && user.status === 'active') {
        setCurrentView('vendor');
        syncBrowserPath('vendor');
        setVendorFocusRequest({
          tab: 'package',
          openRenewal: true,
          packageId: pkg.id,
          nonce: Date.now(),
        });
        return;
      }
      setActivePackageForBooking(pkg);
      setPackageBookingOpen(true);
    },
    []
  );

  const handleSelectPackage = useCallback(
    (pkg: Package) => {
      const activeUser = currentUserRef.current || StorageService.getCurrentUser();
      if (!activeUser) {
        setPendingPackage(pkg);
        setPendingProtectedView(null);
        setLoginContextNotice(
          lang === 'ur'
            ? `پیکج "${pkg.name_ur}" کو حاصل کرنے یا استعمال کرنے کے لیے پہلے لاگ اِن یا نیا اکاؤنٹ رجسٹر کریں۔`
            : `Please sign in or register an account to purchase, activate, or book "${pkg.name}".`
        );
        setLoginOpen(true);
        return;
      }
      openPackageServiceForUser(activeUser, pkg);
    },
    [lang, openPackageServiceForUser]
  );

  const handleLoginSuccess = (user: User) => {
    setSessionExpiredNotice(false);
    setAccessDeniedNotice(null);
    if (
      user.id === OWNER_ACCOUNT_IDS.admin ||
      (isAdminAccount(user) && user.email.toLowerCase() === 'mujahidayub24@gmail.com')
    ) {
      try {
        sessionStorage.setItem('mae_owner_workspace_unlocked', '1');
      } catch {
        // ignore
      }
      setOwnerWorkspaceUnlocked(true);
    }
    setCurrentUser(user);
    currentUserRef.current = user;
    const mwCheck = DailyNotificationScheduler.middlewareCheck(user);
    refreshAllData();

    const pkgToResume = pendingPackage;
    setPendingPackage(null);

    if (pkgToResume) {
      setPendingProtectedView(null);
      setLoginContextNotice(null);
      openPackageServiceForUser(user, pkgToResume);
      if (mwCheck.shouldTriggerModal) {
        setNotificationsOpen(true);
      }
      return;
    }

    let pendingDraftFromHome: { id: string; categoryId?: string; subcategoryId?: string } | null = null;
    try {
      const rawPendingDraft = sessionStorage.getItem('mae_pending_draft_launch');
      if (rawPendingDraft) {
        const parsed = JSON.parse(rawPendingDraft);
        if (parsed && typeof parsed.id === 'string' && parsed.id.trim()) {
          pendingDraftFromHome = parsed;
        }
      }
    } catch {
      // ignore
    }

    if (pendingDraftFromHome) {
      try {
        sessionStorage.removeItem('mae_pending_draft_launch');
      } catch {
        // ignore
      }
      setPendingProtectedView(null);
      setLoginContextNotice(null);
      setCurrentView('home');
      syncBrowserPath('home');
      if (mwCheck.shouldTriggerModal) {
        setNotificationsOpen(true);
      }
      return;
    }

    let destination: PortalView = getDefaultLandingViewForUser(user);
    if (pendingProtectedView) {
      const requestedAccess = canAccessPortalView(user, pendingProtectedView);
      if (requestedAccess.allowed) {
        destination = pendingProtectedView;
      } else if (
        requestedAccess.reason === 'ADMIN_ONLY' ||
        requestedAccess.reason === 'ACTIVE_VENDOR_ONLY' ||
        requestedAccess.reason === 'ROLE_RESTRICTED'
      ) {
        setAccessDeniedNotice({
          code: requestedAccess.reason,
          messageEn: requestedAccess.messageEn,
          messageUr: requestedAccess.messageUr,
        });
      }
    }

    setPendingProtectedView(null);
    setLoginContextNotice(null);
    setCurrentView(destination);
    syncBrowserPath(destination);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (mwCheck.shouldTriggerModal) {
      setNotificationsOpen(true);
    }
  };

  const handleSwitchOwnerRole = useCallback(
    async (slot: OwnerAccountSlot) => {
      const cur = currentUserRef.current || StorageService.getCurrentUser();
      const canSwitch =
        ownerWorkspaceUnlocked ||
        cur?.id === OWNER_ACCOUNT_IDS.admin ||
        (isAdminAccount(cur) && cur?.email.toLowerCase() === 'mujahidayub24@gmail.com');
      if (!canSwitch) return;

      try {
        const headers = await getPortalAuthHeaders({ 'Content-Type': 'application/json' });
        const resp = await fetch('/api/auth/switch-owner-slot', {
          method: 'POST',
          credentials: 'include',
          headers,
          body: JSON.stringify({ slot }),
        });
        if (resp.ok) {
          const data = (await resp.json()) as { ok?: boolean; ownerToken?: string };
          if (data.ok && data.ownerToken) {
            saveOwnerSessionToken(data.ownerToken, slot);
          }
        }
      } catch {
        // continue with local session state if network unavailable
      }

      const res = StorageService.switchOwnerSessionRole(slot);
      if (!res.success || !res.user) return;
      setSessionExpiredNotice(false);
      setAccessDeniedNotice(null);
      setPendingProtectedView(null);
      setPendingPackage(null);
      setLoginContextNotice(null);
      setCurrentUser(res.user);
      currentUserRef.current = res.user;
      refreshAllData();
      const destination: PortalView = getDefaultLandingViewForUser(res.user);
      setCurrentView(destination);
      syncBrowserPath(destination);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [ownerWorkspaceUnlocked, refreshAllData]
  );

  const handleRunDailyCheck = () => {
    const result = DailyNotificationScheduler.runDailySweep({
      trigger: 'manual_admin',
      force: true,
    });
    refreshAllData();
    return result;
  };

  const handleNotificationQuickNavigate = (target: NotificationQuickNavTarget) => {
    const activeUser = currentUserRef.current || StorageService.getCurrentUser();
    if (target.view === 'admin') {
      if (!canAccessPortalView(activeUser, 'admin').allowed) {
        handleNavigate('admin');
        return;
      }
      setCurrentView('admin');
      syncBrowserPath('admin');
      setAdminNavRequest({
        section: target.adminSection || 'vendors',
        vendorStatusFilter: target.vendorStatusFilter,
        packageSubTab: target.packageSubTab,
        subsInitialSubTab: target.subsInitialSubTab,
        nonce: Date.now(),
      });
    } else if (target.view === 'vendor') {
      if (!canAccessPortalView(activeUser, 'vendor').allowed) {
        handleNavigate('vendor');
        return;
      }
      setCurrentView('vendor');
      syncBrowserPath('vendor');
      setVendorFocusRequest({
        tab: target.openVendorRenewal ? 'package' : 'drafting',
        openRenewal: target.openVendorRenewal,
        nonce: Date.now(),
      });
    }
  };

  const handleUpdateSettings = (newSettings: PortalSettings) => {
    setSettings(newSettings);
    refreshAllData();
  };

  return (
    <div
      dir={lang === 'ur' ? 'rtl' : 'ltr'}
      className={`min-h-screen flex flex-col ${bgClass} transition-colors duration-200 ${
        lang === 'ur' ? 'font-urdu' : 'font-sans'
      }`}
    >
      {/* 1. Unified Portal Header */}
      <Header
        currentUser={currentUser}
        settings={settings}
        currentView={currentView}
        onNavigate={handleNavigate}
        canGoBack={
          childCanGoBack ||
          navHistory.length > 0 ||
          currentView !== 'home' ||
          selectedHubCategory !== null ||
          deedHubModalOpen
        }
        onBack={handleGoBack}
        onOpenLogin={() => {
          setPendingProtectedView(null);
          setLoginContextNotice(null);
          setLoginOpen(true);
        }}
        onOpenRegister={() => setRegisterOpen(true)}
        onLogout={handleLogout}
        lang={lang}
        onToggleLang={() => setLang(lang === 'ur' ? 'en' : 'ur')}
        unreadNotificationCount={unreadNotifications}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenNormalTransactions={() => setNormalTransactionsOpen(true)}
        onOpenMyProfilePrint={() => setMyProfilePrintOpen(true)}
        onOpenQuickContact={() => openQuickContact('')}
        ownerWorkspaceUnlocked={ownerWorkspaceUnlocked}
        onSwitchOwnerRole={handleSwitchOwnerRole}
        onOpenTypographySettings={() => setTypographySettingsOpen(true)}
      />

      {sessionExpiredNotice && (
        <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 px-4 py-2 text-xs flex items-center justify-between gap-2 no-print">
          <span>
            {lang === 'ur'
              ? 'غیر فعالیت (Idle Timeout) کی وجہ سے آپ کا سیشن سیکیورٹی قوانین کے تحت لاگ آؤٹ کر دیا گیا ہے۔'
              : 'Your session timed out due to inactivity and was signed out for security.'}
          </span>
          <button
            type="button"
            onClick={() => setSessionExpiredNotice(false)}
            className="text-xs font-semibold underline shrink-0"
          >
            {lang === 'ur' ? 'بند کریں' : 'Dismiss'}
          </button>
        </div>
      )}

      {accessDeniedNotice && (
        <div className="bg-rose-50 dark:bg-rose-950/60 border-b border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 px-4 py-2 text-xs flex items-center justify-between gap-2 no-print">
          <span>
            {accessDeniedNotice.code === 'ADMIN_ONLY'
              ? lang === 'ur'
                ? 'رسائی مسترد: ایڈمن پینل صرف مجاز ایڈمنسٹریٹرز کے لیے مخصوص ہے۔ وینڈر اکاؤنٹس کو ایڈمن اختیارات تک رسائی کی اجازت نہیں۔'
                : 'Access Denied: The Admin Panel is strictly restricted to authorized administrators.'
              : accessDeniedNotice.code === 'ACTIVE_VENDOR_ONLY'
              ? lang === 'ur'
                ? 'رسائی مسترد: وینڈر ڈیش بورڈ صرف فعال رجسٹرڈ وینڈرز کے لیے مخصوص ہے۔'
                : 'Access Denied: The Vendor Dashboard is strictly restricted to active registered vendors.'
              : lang === 'ur'
              ? accessDeniedNotice.messageUr || 'آپ کے اکاؤنٹ رول کے لیے اس سروس تک رسائی محدود ہے۔'
              : accessDeniedNotice.messageEn || 'Access to this feature is restricted for your account role.'}
          </span>
          <button
            type="button"
            onClick={() => setAccessDeniedNotice(null)}
            className="text-xs font-semibold underline shrink-0"
          >
            {lang === 'ur' ? 'بند کریں' : 'Dismiss'}
          </button>
        </div>
      )}

      {/* 2. Isolated Main Interface Viewport */}
      <main className="flex-1 flex flex-col">
        {currentView === 'home' && (
          <PublicHome
            settings={settings}
            banners={banners}
            packages={packages}
            categories={StorageService.getVisibleCategoriesForViewer(currentUser)}
            importantLinks={importantLinks}
            currentUser={currentUser}
            onOpenLogin={(customNotice?: string) => {
              setPendingProtectedView(null);
              const visitorCfg = StorageService.getRoleAccessSettings().visitors;
              setLoginContextNotice(
                customNotice ||
                  (currentUser
                    ? null
                    : lang === 'ur'
                    ? visitorCfg.restriction_notice_ur
                    : visitorCfg.restriction_notice_en)
              );
              setLoginOpen(true);
            }}
            onOpenRegister={() => setRegisterOpen(true)}
            onOpenResumeBuilder={() => handleNavigate('resume')}
            onOpenQrPrint={() => handleNavigate('qr-print')}
            onOpenOfficeManagement={() => handleNavigate('office-management')}
            onOpenCalculator={(initialTab) => {
              setCalculatorInitialTab(initialTab || 'tab-tax');
              handleNavigate('calculator');
            }}
            onOpenHubFile={(page) => {
              setSelectedHubPage(page);
              handleNavigate('revenue-hub');
            }}
            onOpenSurveyCalculator={() => handleNavigate('survey-calculator')}
            onNavigateToAdmin={() => handleNavigate('admin')}
            onNavigateToVendor={(categoryId, subcategoryId, templateId, tab) => {
              if (categoryId || subcategoryId || templateId || tab) {
                setVendorFocusRequest({
                  tab: tab || 'drafting',
                  categoryId,
                  subcategoryId,
                  templateId,
                  nonce: Date.now(),
                });
              }
              handleNavigate('vendor');
            }}
            onOpenNormalTransactions={() => {
              if (StorageService.getRoleAccessSettings().users.allow_saved_transactions) {
                setNormalTransactionsOpen(true);
              }
            }}
            onNormalTransactionChanged={refreshAllData}
            onOpenQuickContact={(subj) => openQuickContact(subj || '')}
            onSelectPackage={handleSelectPackage}
            selectedHubCategory={selectedHubCategory}
            onSelectHubCategory={handleSelectHubCategory}
            deedHubModalOpen={deedHubModalOpen}
            onOpenDeedHubModal={handleOpenDeedHubModal}
            onCloseDeedHubModal={handleCloseDeedHubModal}
            onBack={handleGoBack}
            lang={lang}
          />
        )}

        {currentView === 'admin' && currentUser && isAdminAccount(currentUser) && currentUser.is_active !== false && (
          <AdminPanel
            currentUser={currentUser}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onDataMutated={refreshAllData}
            lang={lang}
            onBack={handleGoBack}
            registerBackHandler={registerBackHandler}
            onExitToHome={handleGoMainPage}
            externalNavRequest={adminNavRequest}
            ownerWorkspaceUnlocked={ownerWorkspaceUnlocked}
            onSwitchOwnerRole={handleSwitchOwnerRole}
          />
        )}

        {currentView === 'vendor' && currentUser?.role === 'vendor' && currentUser.status === 'active' && (
          <VendorDashboard
            currentUser={currentUser}
            settings={settings}
            lang={lang}
            onBack={handleGoBack}
            registerBackHandler={registerBackHandler}
            onExitToHome={handleGoMainPage}
            onOpenResumeBuilder={() => handleNavigate('resume')}
            onOpenHubFile={(page) => {
              setSelectedHubPage(page);
              handleNavigate('revenue-hub');
            }}
            onOpenCalculator={(initialTab) => {
              setCalculatorInitialTab(initialTab || 'tab-tax');
              handleNavigate('calculator');
            }}
            onOpenSurveyCalculator={() => handleNavigate('survey-calculator')}
            onUserUpdated={refreshAllData}
            externalFocusRequest={vendorFocusRequest}
          />
        )}

        {currentView === 'workspace' && currentUser && (
          <NormalUserWorkspace
            currentUser={currentUser}
            settings={settings}
            packages={packages}
            lang={lang}
            onBack={handleGoBack}
            registerBackHandler={registerBackHandler}
            onExitToHome={handleGoMainPage}
            onOpenTransactionsModal={() => setNormalTransactionsOpen(true)}
            onOpenCalculator={() => handleNavigate('calculator')}
            onOpenSurveyCalculator={() => handleNavigate('survey-calculator')}
            onOpenResumeBuilder={() => handleNavigate('resume')}
            onChanged={refreshAllData}
          />
        )}

        {currentView === 'resume' && canAccessPortalView(currentUser, 'resume').allowed && (
          <ResumeBuilder
            onBack={handleGoBack}
            lang={lang}
          />
        )}

        {currentView === 'qr-print' && canAccessPortalView(currentUser, 'qr-print').allowed && (
          <QrPrintStudio
            onBack={handleGoBack}
            lang={lang}
            settings={settings}
            currentUser={currentUser}
          />
        )}

        {currentView === 'office-management' && currentUser && (
          <OfficeManagementPortal
            currentUser={currentUser}
            settings={settings}
            lang={lang}
            onBack={handleGoBack}
          />
        )}

        {currentView === 'calculator' && canAccessPortalView(currentUser, 'calculator').allowed && (
          <RevenueCalculatorWorkspace
            onBack={handleGoBack}
            registerBackHandler={registerBackHandler}
            onGoHome={handleGoMainPage}
            lang={lang}
            initialTab={calculatorInitialTab}
            chamberName={lang === 'ur' ? settings.portal_name_ur : settings.portal_name}
            chamberPhone={settings.contact_phone}
            chamberAddress={lang === 'ur' ? settings.address_ur : settings.address}
          />
        )}

        {currentView === 'survey-calculator' && canAccessPortalView(currentUser, 'survey-calculator').allowed && (
          <LandSurveyCalculator
            onBack={handleGoBack}
            onGoHome={handleGoMainPage}
            lang={lang}
          />
        )}

        {currentView === 'revenue-hub' && canAccessPortalView(currentUser, 'revenue-hub').allowed && (
          <RevenueModuleViewer
            initialPage={selectedHubPage}
            lang={lang}
            currentUser={currentUser}
            onBack={handleGoBack}
            registerBackHandler={registerBackHandler}
            onGoHome={handleGoMainPage}
            onOpenLogin={() => {
              setPendingProtectedView('revenue-hub');
              setLoginContextNotice(buildLoginPromptForView('revenue-hub', lang));
              setLoginOpen(true);
            }}
            onOpenCalculator={(initialTab) => {
              setCalculatorInitialTab(initialTab || 'tab-tax');
              handleNavigate('calculator');
            }}
            onOpenSurveyCalculator={() => handleNavigate('survey-calculator')}
          />
        )}
      </main>

      {/* 3. Unified Portal Footer (Consistent Across All Pages & User Types) */}
      <Footer
        portalName={settings.portal_name}
        portalNameUr={settings.portal_name_ur}
        contactPhone={settings.contact_phone}
        contactEmail={settings.contact_email}
        address={settings.address}
        addressUr={settings.address_ur}
        onNavigate={handleNavigate}
        onOpenTerms={() => setTermsOpen(true)}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        lang={lang}
        statsRefreshKey={statsNonce}
        currentUser={currentUser}
        onOpenQuickContact={() => openQuickContact('')}
      />

      {/* 4. Authentication & Governance Modals */}
      <AuthModals
        loginOpen={loginOpen}
        registerOpen={registerOpen}
        termsOpen={termsOpen}
        privacyOpen={privacyOpen}
        onCloseLogin={() => {
          setLoginOpen(false);
          setPendingProtectedView(null);
          setPendingPackage(null);
          setLoginContextNotice(null);
        }}
        onCloseRegister={() => setRegisterOpen(false)}
        onCloseTerms={() => setTermsOpen(false)}
        onClosePrivacy={() => setPrivacyOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onSwitchToRegister={() => setRegisterOpen(true)}
        onSwitchToLogin={() => setLoginOpen(true)}
        lang={lang}
        loginContextNotice={loginContextNotice}
      />

      {currentUser && (
        <PackageBookingModal
          isOpen={packageBookingOpen}
          onClose={() => {
            setPackageBookingOpen(false);
            setActivePackageForBooking(null);
          }}
          selectedPackage={activePackageForBooking}
          packages={packages}
          currentUser={currentUser}
          lang={lang}
          onBooked={refreshAllData}
        />
      )}

      {/* 5. In-Portal Notification Center */}
      <NotificationCenterModal
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        currentUser={currentUser}
        lang={lang}
        onChanged={refreshAllData}
        onRunDailyCheck={handleRunDailyCheck}
        onQuickNavigate={handleNotificationQuickNavigate}
      />

      {/* 5.5 Normal User Pay-Per-Transaction & Paid Prints Modal */}
      <NormalUserTransactionsModal
        isOpen={normalTransactionsOpen}
        onClose={() => setNormalTransactionsOpen(false)}
        currentUser={currentUser}
        lang={lang}
        onChanged={refreshAllData}
      />

      {/* 5.6 Quick Contact Modal (Public Portal Visitor-to-Admin Direct Email/Inbox) */}
      <QuickContactModal
        isOpen={quickContactOpen}
        onClose={() => setQuickContactOpen(false)}
        lang={lang}
        settings={settings}
        currentUser={currentUser}
        initialSubject={quickContactSubject}
        onMessageSubmitted={refreshAllData}
      />

      <UserProfilePrintModal
        isOpen={myProfilePrintOpen}
        onClose={() => setMyProfilePrintOpen(false)}
        user={currentUser}
        lang={lang}
        portalSettings={settings}
      />

      {/* 5.7 Universal Print Studio Fallback (handles sandboxed preview iframe across all tabs & modals) */}
      <GlobalPrintStudioModal
        request={globalPrintRequest}
        lang={lang}
        onClose={() => setGlobalPrintRequest(null)}
      />

      {/* 5.8 Global Font & Typography Settings Modal */}
      <TypographySettingsModal
        open={typographySettingsOpen}
        onClose={() => setTypographySettingsOpen(false)}
        lang={lang}
        portalDefaultMinPx={settings.appearance?.min_font_size_px}
      />

      {/* 6. PWA Offline Status Indicator */}
      <OfflineIndicator lang={lang} />
    </div>
  );
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error) {
    console.error('Portal render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] dark:bg-slate-950 p-6 text-center">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
              DEED WRITER · وثیقہ نویس
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Something interrupted loading this screen ({this.state.message}). Reload to restore the portal.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold"
            >
              Reload Portal / صفحہ دوبارہ لوڈ کریں
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AppErrorBoundary>
  );
}
