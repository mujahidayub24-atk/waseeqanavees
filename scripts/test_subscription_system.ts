import { StorageService } from '../src/services/storage';

// ==============================================================================
// STAGE 9 TEST SUITE: VENDOR REGISTRATION, PACKAGES, SUBSCRIPTIONS & RENEWALS
// ==============================================================================

function addDaysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

async function runStage9SubscriptionTests() {
  console.log('====================================================================');
  console.log('STAGE 9: VENDOR REGISTRATION, PACKAGE, RENEWAL & EXPIRY AUDIT SUITE');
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

  // Mock localStorage for Node execution
  const storageMap = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => (storageMap.has(k) ? storageMap.get(k)! : null),
    setItem: (k: string, v: string) => {
      storageMap.set(k, v);
    },
    removeItem: (k: string) => {
      storageMap.delete(k);
    },
    clear: () => {
      storageMap.clear();
    },
  };

  StorageService.init();

  assert(
    StorageService.getCategories().length === 0 && StorageService.getLegalTemplates().length === 0,
    'Fresh init has 0 auto-seeded categories and 0 auto-seeded templates'
  );

  const admin = StorageService.getUsers().find((u) => u.role === 'super_admin')!;
  assert(Boolean(admin), 'Seed Super Admin exists');

  // Admin creates 1 category, 1 subcategory, and 2 published templates for package audit checks
  const testCatRes = StorageService.saveCategory({
    id: 'cat-stage9-admin',
    name: 'Property Deeds',
    name_ur: 'جائیداد وثائق',
    description: 'Admin created property category',
    description_ur: 'جائیداد کی دستاویزات',
    icon: 'Home',
    sort_order: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const testCat = testCatRes.category;
  const testSubRes = StorageService.saveSubcategory({
    id: 'sub-stage9-admin',
    category_id: testCat.id,
    name: 'Agreements',
    name_ur: 'اقرار نامے',
    description: 'General agreements',
    description_ur: 'معاہدے',
    icon: 'FileText',
    sort_order: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const testSub = testSubRes.subcategory;
  StorageService.saveLegalTemplate({
    id: 'tpl-stage9-permitted',
    category_id: testCat.id,
    subcategory_id: testSub.id,
    title: 'Permitted Sale Deed',
    title_ur: 'مجاز اقرار نامہ بیع',
    description: 'Permitted template',
    description_ur: 'مجاز ٹیمپلیٹ',
    language: 'en',
    fixed_legal_text: 'Sample sale deed',
    fields: [],
    workflow_status: 'published',
    version: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  StorageService.saveLegalTemplate({
    id: 'tpl-stage9-restricted',
    category_id: testCat.id,
    subcategory_id: testSub.id,
    title: 'Restricted Power of Attorney',
    title_ur: 'محدود مختار نامہ',
    description: 'Restricted template',
    description_ur: 'محدود ٹیمپلیٹ',
    language: 'en',
    fixed_legal_text: 'Restricted deed body',
    fields: [],
    workflow_status: 'published',
    version: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });

  // ---------------------------------------------------------------------------
  // 1. VENDOR REGISTRATION & DUPLICATE EMAIL / NORMALIZED MOBILE PREVENTION
  // ---------------------------------------------------------------------------
  console.log('\n--- 1. VENDOR REGISTRATION & DUPLICATE PREVENTION ---');
  const reg1 = StorageService.registerVendor({
    full_name: 'Bilal Ahmed Khan',
    email: 'bilal.deedwriter@example.com',
    mobile: '0301-5554433',
    business_name: 'Bilal Stamp & Legal Services',
    address: 'Session Courts Road, Gujranwala',
    city: 'Gujranwala',
    cnic: '34101-1234567-1',
    password: 'Password@123',
  });
  assert(reg1.success === true && Boolean(reg1.user), 'Vendor self-registration succeeded');
  const v1 = reg1.user!;
  assert(v1.status === 'pending', 'Self-registered vendor starts in Pending Approval status');
  assert(v1.package_status === 'none', 'Self-registered vendor package_status starts as none');

  // Pending vendor cannot authenticate
  const loginPending = StorageService.authenticate(v1.email, 'Password@123');
  assert(!loginPending.success && loginPending.error === 'PENDING_APPROVAL', 'Pending vendor blocked from login');

  // Duplicate Email blocked (case-insensitive)
  const dupEmail = StorageService.registerVendor({
    full_name: 'Fake Duplicate',
    email: 'BILAL.DEEDWRITER@example.com',
    mobile: '0321-9998877',
    business_name: 'Another Chamber',
    address: 'Lahore',
  });
  assert(!dupEmail.success && dupEmail.error === 'EMAIL_ALREADY_EXISTS', 'Duplicate email blocked (case-insensitive)');

  // Duplicate Mobile blocked even in +92 format!
  const dupMobile = StorageService.registerVendor({
    full_name: 'Mobile Duplicate',
    email: 'unique.person@example.com',
    mobile: '+92 301 5554433',
    business_name: 'Another Chamber',
    address: 'Karachi',
  });
  assert(!dupMobile.success && dupMobile.error === 'MOBILE_ALREADY_EXISTS', 'Duplicate mobile blocked across 03xx vs +92 formats');

  // Admin Create Vendor directly with duplicate mobile check & active status
  const adminCreateDup = StorageService.adminCreateVendor({
    full_name: 'Dup Admin Vendor',
    email: 'admin.created.dup@example.com',
    mobile: '923015554433',
    business_name: 'Dup Corp',
  }, admin);
  assert(!adminCreateDup.success && adminCreateDup.error === 'MOBILE_ALREADY_EXISTS', 'Admin vendor creation also blocks duplicate normalized mobile');

  const adminCreateOk = StorageService.adminCreateVendor({
    full_name: 'Sadia Parveen',
    email: 'sadia.vendor@example.com',
    mobile: '0333-1122334',
    business_name: 'Sadia Documentation Center',
    city: 'Islamabad',
    status: 'active',
  }, admin);
  assert(adminCreateOk.success === true && adminCreateOk.user?.status === 'active', 'Admin directly created active vendor');
  assert(Boolean(adminCreateOk.user?.approved_at), 'Admin-created active vendor records approved_at timestamp');

  // Vendor profile update prevents mobile collision and blocks privilege escalation
  const profDup = StorageService.updateVendorOwnProfile(adminCreateOk.user!.id, {
    mobile: '+923015554433',
  });
  assert(!profDup.success && profDup.error === 'MOBILE_ALREADY_EXISTS', 'Vendor profile update blocks duplicate mobile');

  const profOk = StorageService.updateVendorOwnProfile(adminCreateOk.user!.id, {
    city: 'Rawalpindi',
    address: 'F-8 Markaz / Katchery',
  });
  assert(profOk.success === true && profOk.user?.city === 'Rawalpindi', 'Vendor profile permitted field update succeeded');

  // ---------------------------------------------------------------------------
  // 2. PACKAGE MANAGEMENT (TIERS, DURATIONS, PERMISSIONS, TEMPLATES)
  // ---------------------------------------------------------------------------
  console.log('\n--- 2. PACKAGE MANAGEMENT & GRANULAR PERMISSIONS ---');
  const allTemplates = StorageService.getLegalTemplates();
  const sampleTplId = allTemplates[0]?.id;
  const customPkgRes = StorageService.savePackage({
    id: 'pkg-stage9-custom',
    name: 'Restricted Audit Package',
    name_ur: 'محدود آڈٹ پیکج',
    tier_type: 'custom',
    description: 'Testing strict PDF off & single template access',
    description_ur: 'ٹیسٹ پیکج',
    duration_type: 'quarterly',
    duration_days: 90,
    max_documents: 15,
    price_amount: 4000,
    price_pkr: 'PKR 4,000',
    features: ['90 Days', 'No PDF'],
    features_ur: ['90 دن'],
    is_active: true,
    allow_pdf_download: false,
    allow_print: true,
    allow_saved_documents: true,
    export_allowed: false,
    allow_clause_library: false,
    allowed_template_ids: sampleTplId ? [sampleTplId] : [],
  }, admin.full_name);
  assert(customPkgRes.success && customPkgRes.package.price_amount === 4000, 'Custom package saved with numeric PKR price and granular permissions');

  // ---------------------------------------------------------------------------
  // 3. PACKAGE ASSIGNMENT, DISCOUNT & MANUAL PAYMENT CONFIRMATION
  // ---------------------------------------------------------------------------
  console.log('\n--- 3. PACKAGE ASSIGNMENT, DISCOUNT & PAYMENT RULES ---');
  const assignRes = StorageService.assignPackageToVendor(
    v1.id,
    customPkgRes.package.id,
    {
      startDate: addDaysFromToday(-10),
      durationType: 'monthly',
      durationDays: 30,
      discountAmount: 500,
      paymentMethod: 'Bank Transfer',
      transactionReference: 'IBFT-9901',
      paymentStatus: 'Pending',
      adminNotes: 'Assigned on credit pending bank verification',
      activateVendor: true,
    },
    admin.full_name
  );
  assert(assignRes.success === true, 'Package assigned and pending vendor approved/activated');
  assert(assignRes.payment?.original_price === 4000, 'Payment captures original price PKR 4,000');
  assert(assignRes.payment?.discount_amount === 500, 'Payment captures discount PKR 500');
  assert(assignRes.payment?.final_amount === 3500, 'Payment auto-calculates Final Amount PKR 3,500');
  assert(assignRes.payment?.payment_status === 'Pending', 'Payment MUST stay Pending unless Admin explicitly confirms Paid');
  assert(assignRes.payment?.remaining_amount === 3500, 'Remaining amount defaults to full PKR 3,500 when Pending');

  // Admin confirms Partial payment then Paid
  const partialRes = StorageService.updatePaymentRecord(assignRes.payment!.id, {
    paid_amount: 1500,
    payment_status: 'Partial',
    payment_method: 'JazzCash',
    transaction_reference: 'JC-1122',
  }, admin.full_name);
  assert(partialRes.success && partialRes.payment?.remaining_amount === 2000, 'Partial payment updates remaining balance to PKR 2,000');

  const paidRes = StorageService.updatePaymentRecord(assignRes.payment!.id, {
    payment_status: 'Paid',
  }, admin.full_name);
  assert(paidRes.success && paidRes.payment?.paid_amount === 3500 && paidRes.payment?.remaining_amount === 0, 'Explicit Admin confirmation marks payment Paid with 0 remaining');

  // Check granular permission enforcement on Bilal's restricted package
  const activeV1 = StorageService.getUsers().find((u) => u.id === v1.id)!;
  assert(StorageService.canVendorAccessDocumentAction(activeV1, 'pdf').allowed === false, 'Disabled allow_pdf_download blocks PDF download');
  assert(StorageService.canVendorAccessDocumentAction(activeV1, 'print').allowed === true, 'Enabled allow_print allows Printing');
  assert(StorageService.canVendorAccessDocumentAction(activeV1, 'clause_library').allowed === false, 'Disabled allow_clause_library blocks Clause Library');
  if (allTemplates.length >= 2) {
    assert(StorageService.canVendorAccessTemplate(activeV1, allTemplates[0].id) === true, 'Allowed template accessible');
    assert(StorageService.canVendorAccessTemplate(activeV1, allTemplates[1].id) === false, 'Unpermitted template strictly blocked');
  }

  // Save a document under Bilal so we verify preservation later
  const permittedTpl = allTemplates[0];
  const savedDoc = StorageService.saveGeneratedDocument({
    vendor_id: activeV1.id,
    vendor_name: activeV1.full_name,
    vendor_code: activeV1.vendor_code,
    category_id: permittedTpl.category_id,
    category_name: 'Property',
    category_name_ur: 'جائیداد',
    subcategory_id: permittedTpl.subcategory_id,
    subcategory_name: 'General',
    subcategory_name_ur: 'عمومی',
    form_id: permittedTpl.id,
    form_title: permittedTpl.title,
    form_title_ur: permittedTpl.title_ur,
    template_id: permittedTpl.id,
    template_version: 1,
    form_values: {},
    final_rendered_text: 'Sample deed body for preservation test',
    language: permittedTpl.language,
    status: 'finalized',
  }, activeV1);
  assert(savedDoc.success === true, 'Vendor saved document under active permitted template');

  // ---------------------------------------------------------------------------
  // 4. RENEWAL SYSTEM (ACTIVE EXTENSION VS EXPIRED RESET) & IMMUTABLE HISTORY
  // ---------------------------------------------------------------------------
  console.log('\n--- 4. RENEWAL DATE LOGIC & IMMUTABLE SUBSCRIPTION HISTORY ---');
  // Bilal currently expires in ~20 days (unexpired). Submit renewal request & approve.
  const renReq = StorageService.submitRenewalRequest(activeV1, {
    package_id: 'pkg-standard',
    duration_type: 'monthly',
    payment_method: 'Easypaisa',
    transaction_reference: 'EP-554433',
    vendor_notes: 'Extending before expiry',
  });
  assert(renReq.success && renReq.request?.status === 'pending', 'Vendor submitted pending Renewal Request');

  const prevExpiry = activeV1.package_expiry_date!;
  const expectedStartForUnexpired = (() => {
    const d = new Date(prevExpiry + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  })();

  const approveRen = StorageService.approveRenewalRequest(renReq.request!.id, {
    paymentStatus: 'Pending',
    adminNotes: 'Approved extension awaiting Easypaisa slip check',
  }, admin.full_name);
  assert(approveRen.success && approveRen.request?.status === 'approved', 'Admin approved Renewal Request');
  assert(
    approveRen.user?.package_start_date === expectedStartForUnexpired,
    `Active unexpired renewal starts the day AFTER current expiry (${expectedStartForUnexpired})`
  );

  // Verify previous subscription was superseded, NEVER deleted
  const v1Subs = StorageService.getVendorSubscriptions(v1.id);
  assert(v1Subs.length === 2, `Vendor keeps full immutable subscription history (${v1Subs.length} records)`);
  assert(v1Subs.some((s) => s.status === 'superseded') && v1Subs.filter((s) => s.status === 'active').length === 1, 'Previous subscription marked superseded and only 1 active subscription exists');

  // Now test Expired vendor renewal: assign an already-expired package to Sadia
  const sadiaId = adminCreateOk.user!.id;
  StorageService.assignPackageToVendor(sadiaId, 'pkg-basic', {
    startDate: addDaysFromToday(-40),
    expiryDate: addDaysFromToday(-5),
    activateVendor: true,
  }, admin.full_name);
  StorageService.syncExpiriesAndNotifications();

  const expiredSadia = StorageService.getUsers().find((u) => u.id === sadiaId)!;
  assert(expiredSadia.status === 'active', 'Expired package keeps Account Status as active');
  assert(expiredSadia.package_status === 'expired', 'Expired package sets Package Status to expired');
  assert(StorageService.canVendorDraft(expiredSadia).allowed === false, 'Expired package blocks paid drafting');
  assert(StorageService.canVendorAccessDocumentAction(expiredSadia, 'pdf').allowed === false, 'Expired package blocks PDF download');

  const sadiaRenew = StorageService.adminRenewVendorPackage(sadiaId, {
    packageId: 'pkg-standard',
    durationType: 'monthly',
    paymentStatus: 'Paid',
    paidAmount: 2500,
  }, admin.full_name);
  const todayStr = addDaysFromToday(0);
  assert(sadiaRenew.success && sadiaRenew.user?.package_start_date === todayStr, `Expired package renewal starts TODAY (${todayStr})`);
  assert(sadiaRenew.user?.package_status === 'active', 'Package status restored to active after renewal');

  // ---------------------------------------------------------------------------
  // 5. ACCOUNT LIFECYCLE: SUSPEND, DEACTIVATE, RESTORE, AUDIT TRAIL & PRESERVATION
  // ---------------------------------------------------------------------------
  console.log('\n--- 5. ACCOUNT LIFECYCLE & DATA PRESERVATION ---');
  StorageService.suspendVendor(v1.id, 'Pending CNIC verification', admin.full_name);
  const suspLogin = StorageService.authenticate(v1.email, 'Password@123');
  assert(!suspLogin.success && suspLogin.error === 'ACCOUNT_SUSPENDED', 'Suspended vendor blocked from login');

  StorageService.deactivateVendor(v1.id, 'Temporarily deactivated by Admin', admin.full_name);
  const deactLogin = StorageService.authenticate(v1.email, 'Password@123');
  assert(!deactLogin.success && deactLogin.error === 'ACCOUNT_DEACTIVATED', 'Deactivated vendor blocked from login');

  const docsAfterDeact = StorageService.getVendorDocuments(v1.id);
  assert(docsAfterDeact.length >= 1, 'Deactivating vendor does NOT delete any saved documents');

  StorageService.restoreVendor(v1.id, 'Verification completed', admin.full_name);
  const restoredLogin = StorageService.authenticate(v1.email, 'Password@123');
  assert(restoredLogin.success === true, 'Restored vendor can log in again');

  const statusHist = StorageService.getVendorStatusHistory(v1.id);
  assert(statusHist.length >= 4, `Status audit history logged every transition (${statusHist.length} entries)`);

  // ---------------------------------------------------------------------------
  // 6. EXPIRY ENGINE ALERTS (7D / 3D / 0D / EXPIRED) & EMAIL HONESTY
  // ---------------------------------------------------------------------------
  console.log('\n--- 6. AUTOMATIC EXPIRY ENGINE & DEDUPLICATED NOTIFICATIONS ---');
  StorageService.assignPackageToVendor(sadiaId, 'pkg-basic', {
    startDate: addDaysFromToday(-27),
    expiryDate: addDaysFromToday(3),
    activateVendor: true,
  }, admin.full_name);
  StorageService.syncExpiriesAndNotifications();
  const sadiaNotifs1 = StorageService.getNotificationsForUser(StorageService.getUsers().find((u) => u.id === sadiaId)!);
  const has3dAlert = sadiaNotifs1.some((n) => n.type === 'expiry_3d');
  assert(has3dAlert, '3-day expiry alert generated automatically');
  assert(sadiaNotifs1.every((n) => n.email_sent === false), 'Email flag remains false when Email Configuration is disabled');

  const countBeforeResync = StorageService.getAllNotifications().length;
  StorageService.syncExpiriesAndNotifications();
  const countAfterResync = StorageService.getAllNotifications().length;
  assert(countBeforeResync === countAfterResync, 'Notification dedupe_key prevents duplicate alerts on repeated syncs');

  // ---------------------------------------------------------------------------
  // 7. KPI SUMMARY, FINANCIAL REPORTS, CSV EXPORTS & JSON BACKUP
  // ---------------------------------------------------------------------------
  console.log('\n--- 7. KPI DASHBOARD METRICS, REPORTS & EXPORTS ---');
  const kpis = StorageService.getSubscriptionKPIs();
  assert(kpis.totalVendors >= 4, `KPI totalVendors accurate (${kpis.totalVendors})`);
  assert(kpis.paidSubscriptions >= 1 && kpis.pendingPayments >= 1, 'KPI tracks Paid and Pending subscriptions separately');

  const report = StorageService.getVendorPaymentReport(admin);
  assert(report.length === kpis.totalVendors, 'Vendor-wise Financial Report generated for all vendors');

  const payCsv = StorageService.exportPaymentsCSV(admin);
  assert(payCsv.startsWith('\uFEFF') && payCsv.includes('Final Amount'), 'Payments CSV includes UTF-8 BOM and columns');

  const renCsv = StorageService.exportRenewalHistoryCSV(admin);
  assert(renCsv.startsWith('\uFEFF') && renCsv.includes('Subscription ID'), 'Renewal History CSV includes UTF-8 BOM and columns');

  const backupJson = JSON.parse(StorageService.exportFullDatabaseBackup());
  assert(
    Array.isArray(backupJson.data.subscriptions) &&
      Array.isArray(backupJson.data.payments) &&
      Array.isArray(backupJson.data.renewal_requests),
    'Full Database JSON Backup includes Stage 9 subscriptions, payments, and renewal_requests'
  );

  console.log('\n====================================================================');
  console.log(`STAGE 9 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================================');
  if (failed > 0) {
    process.exit(1);
  }
}

runStage9SubscriptionTests().catch((err) => {
  console.error('Test suite crashed:', err);
  process.exit(1);
});
