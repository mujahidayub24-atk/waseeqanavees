import { StorageService, addDaysIsoDate } from '../src/services/storage';
import { DailyNotificationScheduler } from '../src/services/dailyScheduler';
import { PortalNotification } from '../src/types';

// ==============================================================================
// DAILY NOTIFICATION SCHEDULER & MIDDLEWARE TEST SUITE
// ==============================================================================

async function runDailySchedulerTests() {
  console.log('====================================================================');
  console.log('DAILY EXPIRY (7D / 3D / 0D) & PENDING APPROVAL SCHEDULER TEST SUITE');
  console.log('====================================================================');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  // Mock localStorage & sessionStorage for Node execution
  const localMap = new Map<string, string>();
  const sessionMap = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (localMap.has(k) ? localMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      localMap.set(k, v);
    },
    removeItem: (k: string) => {
      localMap.delete(k);
    },
    clear: () => {
      localMap.clear();
    },
  };
  (globalThis as any).sessionStorage = {
    getItem: (k: string) => (sessionMap.has(k) ? sessionMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      sessionMap.set(k, v);
    },
    removeItem: (k: string) => {
      sessionMap.delete(k);
    },
    clear: () => {
      sessionMap.clear();
    },
  };

  StorageService.init();
  DailyNotificationScheduler.resetModalSurfaceGuard();

  const DAY1 = '2026-11-13';
  const DAY2 = '2026-11-14';

  const adminUser = StorageService.getUsers().find((u) => u.role === 'super_admin')!;
  assert(Boolean(adminUser), 'Seeded super_admin found');

  // Create deterministic vendors covering every rule threshold on DAY1
  const v7 = StorageService.adminCreateVendor({
    full_name: 'Vendor SevenDays',
    email: 'v7@scheduler.test',
    mobile: '03001110007',
    business_name: 'Seven Days Enterprises',
    status: 'active',
    package_id: 'pkg-standard',
    start_date: addDaysIsoDate(DAY1, -23),
    duration_type: 'monthly', // 30 days -> ends 2026-11-20 (+7d)
    payment_status: 'Paid',
  }).user!;
  // Ensure exact +7d expiry
  StorageService.updateVendorDetails(v7.id, { package_expiry_date: addDaysIsoDate(DAY1, 7) });

  const v3 = StorageService.adminCreateVendor({
    full_name: 'Vendor ThreeDays',
    email: 'v3@scheduler.test',
    mobile: '03001110003',
    business_name: 'Three Days Enterprises',
    status: 'active',
    package_id: 'pkg-standard',
    start_date: addDaysIsoDate(DAY1, -27),
    duration_type: 'monthly',
    payment_status: 'Paid',
  }).user!;
  StorageService.updateVendorDetails(v3.id, { package_expiry_date: addDaysIsoDate(DAY1, 3) });

  const v4 = StorageService.adminCreateVendor({
    full_name: 'Vendor FourDays',
    email: 'v4@scheduler.test',
    mobile: '03001110004',
    business_name: 'Four Days Rollover',
    status: 'active',
    package_id: 'pkg-standard',
    start_date: addDaysIsoDate(DAY1, -26),
    duration_type: 'monthly',
    payment_status: 'Paid',
  }).user!;
  StorageService.updateVendorDetails(v4.id, { package_expiry_date: addDaysIsoDate(DAY1, 4) });

  const v0 = StorageService.adminCreateVendor({
    full_name: 'Vendor TodayExpiry',
    email: 'v0@scheduler.test',
    mobile: '03001110000',
    business_name: 'Today Expiry Enterprises',
    status: 'active',
    package_id: 'pkg-standard',
    start_date: addDaysIsoDate(DAY1, -30),
    duration_type: 'monthly',
    payment_status: 'Paid',
  }).user!;
  StorageService.updateVendorDetails(v0.id, { package_expiry_date: DAY1 });

  const vExpired = StorageService.adminCreateVendor({
    full_name: 'Vendor AlreadyExpired',
    email: 'vexp@scheduler.test',
    mobile: '03001110099',
    business_name: 'Expired Co',
    status: 'active',
    package_id: 'pkg-basic',
    start_date: addDaysIsoDate(DAY1, -35),
    duration_type: 'monthly',
    payment_status: 'Paid',
  }).user!;
  StorageService.updateVendorDetails(vExpired.id, { package_expiry_date: addDaysIsoDate(DAY1, -2) });

  // Pending vendor registration
  const pendingReg = StorageService.registerVendor({
    full_name: 'Pending Vendor Reg',
    email: 'pending@scheduler.test',
    mobile: '03002220001',
    business_name: 'Pending Docs',
    address: 'Chamber 12, District Courts',
    city: 'Lahore',
    password: 'password123',
  });
  assert(pendingReg.success && pendingReg.user?.status === 'pending', 'Created pending vendor registration');

  // Pending renewal request from v7
  const renReq = StorageService.submitRenewalRequest(v7, {
    package_id: 'pkg-premium',
    duration_type: 'monthly',
    payment_method: 'Online',
    transaction_reference: 'TRX-DAILY-01',
  });
  assert(renReq.success && renReq.request?.status === 'pending', 'Created pending renewal request');

  // Clear pre-existing notifications to isolate scheduler assertions cleanly
  localStorage.setItem('mae_portal_notifications', JSON.stringify([]));
  localStorage.removeItem('mae_daily_scheduler_state');

  let listenerCalls = 0;
  let lastListenerAlerts: PortalNotification[] = [];
  const unsub = DailyNotificationScheduler.subscribe((ev) => {
    listenerCalls++;
    lastListenerAlerts = ev.createdNotifications;
  });

  // 1. Check initial shouldRunDailySweep on DAY1
  assert(DailyNotificationScheduler.shouldRunDailySweep(DAY1) === true, 'Daily sweep pending before first DAY1 run');

  const day1Result = DailyNotificationScheduler.runDailySweep({
    trigger: 'auto_daily',
    todayOverride: DAY1,
  });

  assert(listenerCalls === 1, 'Scheduler subscribe listener invoked once on DAY1 sweep');
  assert(lastListenerAlerts.length > 0, `DAY1 sweep generated alerts (${day1Result.createdNotifications.length})`);
  assert(day1Result.summary.expiring_7d_count >= 2, 'DAY1 counted >=2 vendors in 7-day threshold window (v7 and v4)');
  assert(day1Result.summary.expiring_3d_count >= 1, 'DAY1 counted >=1 vendor in 3-day threshold window (v3)');
  assert(day1Result.summary.expiring_today_count >= 1, 'DAY1 counted >=1 vendor in expiration-day threshold (v0)');
  assert(day1Result.summary.expired_count >= 1, 'DAY1 counted >=1 expired vendor (vExpired)');
  assert(day1Result.summary.pending_vendor_approvals_count >= 1, 'DAY1 counted pending vendor registrations');
  assert(day1Result.summary.pending_renewal_requests_count >= 1, 'DAY1 counted pending renewal requests');

  // Verify specific notifications exist for Admin and affected Vendors
  const adminNotifsDay1 = StorageService.getNotificationsForUser(adminUser);
  assert(adminNotifsDay1.some((n) => n.type === 'expiry_7d' && n.related_vendor_id === v7.id), 'Admin received expiry_7d alert for v7');
  assert(adminNotifsDay1.some((n) => n.type === 'expiry_3d' && n.related_vendor_id === v3.id), 'Admin received expiry_3d alert for v3');
  assert(adminNotifsDay1.some((n) => n.type === 'expiry_today' && n.related_vendor_id === v0.id), 'Admin received expiry_today alert for v0');
  assert(adminNotifsDay1.some((n) => n.type === 'expired' && n.related_vendor_id === vExpired.id), 'Admin received expired alert for vExpired');
  assert(adminNotifsDay1.some((n) => n.type === 'pending_approval'), 'Admin received daily pending_approval alert');
  assert(adminNotifsDay1.some((n) => n.type === 'pending_renewal'), 'Admin received daily pending_renewal alert');

  const v7Notifs = StorageService.getNotificationsForUser(v7);
  const v3Notifs = StorageService.getNotificationsForUser(v3);
  const v0Notifs = StorageService.getNotificationsForUser(v0);
  assert(v7Notifs.some((n) => n.type === 'expiry_7d'), 'v7 vendor received expiry_7d alert');
  assert(v7Notifs.some((n) => n.type === 'pending_renewal'), 'v7 vendor received pending_renewal alert');
  assert(v3Notifs.some((n) => n.type === 'expiry_3d'), 'v3 vendor received expiry_3d alert');
  assert(v0Notifs.some((n) => n.type === 'expiry_today'), 'v0 vendor received expiry_today alert');

  const stateDay1 = StorageService.getDailySchedulerState();
  assert(stateDay1.last_run_date === DAY1, 'Scheduler state recorded last_run_date = DAY1');
  assert(stateDay1.total_runs === 1, 'Scheduler total_runs incremented to 1');
  assert(DailyNotificationScheduler.shouldRunDailySweep(DAY1) === false, 'shouldRunDailySweep(DAY1) is false after sweep');

  // 2. Re-running on DAY1 creates zero duplicate notifications
  const day1Repeat = DailyNotificationScheduler.runDailySweep({
    trigger: 'manual_admin',
    force: true,
    todayOverride: DAY1,
  });
  assert(day1Repeat.createdNotifications.length === 0, 'Repeat sweep on DAY1 created 0 duplicate notifications');

  // 3. Middleware check triggers NotificationCenterModal once per day per user
  const adminMw1 = DailyNotificationScheduler.middlewareCheck(adminUser, { todayOverride: DAY1 });
  assert(adminMw1.shouldTriggerModal === true, 'Admin middlewareCheck returns shouldTriggerModal=true on first check with unread alerts');
  assert(adminMw1.matchingUnreadCount >= 6, `Admin matchingUnreadCount >= 6 (actual: ${adminMw1.matchingUnreadCount})`);

  const adminMw2 = DailyNotificationScheduler.middlewareCheck(adminUser, { todayOverride: DAY1 });
  assert(adminMw2.shouldTriggerModal === false, 'Admin middlewareCheck guards against repeating modal popup same calendar day');

  const v3Latest = StorageService.getUsers().find((u) => u.id === v3.id)!;
  const v3Mw1 = DailyNotificationScheduler.middlewareCheck(v3Latest, { todayOverride: DAY1 });
  assert(v3Mw1.shouldTriggerModal === true, 'Vendor v3 middlewareCheck triggers NotificationCenterModal for 3-day expiry alert');
  const v3Mw2 = DailyNotificationScheduler.middlewareCheck(v3Latest, { todayOverride: DAY1 });
  assert(v3Mw2.shouldTriggerModal === false, 'Vendor v3 middlewareCheck suppresses duplicate modal same day');

  // 4. Advance to DAY2 -> v4 transitions from 4 days left -> 3 days left!
  assert(DailyNotificationScheduler.shouldRunDailySweep(DAY2) === true, 'shouldRunDailySweep(DAY2) returns true on midnight rollover');
  const day2MwAdmin = DailyNotificationScheduler.middlewareCheck(adminUser, { todayOverride: DAY2 });
  assert(day2MwAdmin.sweepRan === true, 'Middleware automatically executed DAY2 daily rollover sweep');
  assert(day2MwAdmin.shouldTriggerModal === true, 'Admin modal auto-triggers again on DAY2 rollover');

  const v4NotifsDay2 = StorageService.getNotificationsForUser(v4);
  assert(v4NotifsDay2.some((n) => n.type === 'expiry_3d'), 'Vendor v4 crossed from 4d -> 3d threshold on DAY2 and received expiry_3d alert');

  const stateDay2 = StorageService.getDailySchedulerState();
  assert(stateDay2.last_run_date === DAY2, 'Scheduler state updated last_run_date = DAY2');

  unsub();

  console.log('--------------------------------------------------------------------');
  console.log(`DAILY SCHEDULER SUMMARY: ${passed} passed, ${failed} failed`);
  console.log('====================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runDailySchedulerTests();
