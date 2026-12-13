import { StorageService, ALL_ADMIN_MODULES } from '../src/services/storage';
import { DEFAULT_LEGAL_TEMPLATES } from '../src/services/defaultTemplates';

// ==============================================================================
// STAGE 10 TEST SUITE: COMPLETE ADMIN PORTAL AUDIT (RBAC, DEEDS, FINANCE, KPIs)
// ==============================================================================

async function runStage10AdminPortalTests() {
  console.log('====================================================================');
  console.log('STAGE 10: COMPLETE ADMIN PORTAL, RBAC, DEED WORKFLOW & FINANCE SUITE');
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

  // ---------------------------------------------------------------------------
  // TEST 1: Initial Seed Integrity & Default Templates / Forms Preservation
  // ---------------------------------------------------------------------------
  const masterAdmin = StorageService.getUsers().find((u) => u.id === 'usr-admin-1')!;
  assert(Boolean(masterAdmin), 'Master Admin usr-admin-1 exists after init');
  assert(
    masterAdmin.role === 'super_admin' && masterAdmin.admin_role === 'master_admin',
    'usr-admin-1 keeps super_admin + master_admin role'
  );

  const seededTemplates = StorageService.getLegalTemplates();
  assert(
    seededTemplates.length >= DEFAULT_LEGAL_TEMPLATES.length,
    `All ${DEFAULT_LEGAL_TEMPLATES.length} default templates preserved`
  );
  assert(
    seededTemplates.some((t) => t.id === 'tpl-aff-bayana') &&
      seededTemplates.some((t) => t.id === 'tpl-con-sale'),
    'Bayana & Sale Deed templates exist'
  );

  const preBuiltForms = StorageService.getPreBuiltForms();
  assert(preBuiltForms.length === 9, '9 Default Pre-Built Form Modules seeded cleanly');

  const templateVersions = StorageService.getTemplateVersions();
  assert(
    templateVersions.length >= DEFAULT_LEGAL_TEMPLATES.length,
    'Initial published version snapshots seeded in TEMPLATE_VERSIONS'
  );

  // ---------------------------------------------------------------------------
  // TEST 2: 6-Role RBAC Admin Users & Permission Enforcement
  // ---------------------------------------------------------------------------
  const roRes = StorageService.saveAdminUser(
    {
      full_name: 'Audit Viewer',
      email: 'viewer@deedwriter.pk',
      mobile: '03009990001',
      password: 'viewerpassword',
      admin_role: 'read_only_admin',
    },
    masterAdmin
  );
  assert(roRes.success && Boolean(roRes.user), 'Master Admin created Read-Only Admin user');
  const readOnlyAdmin = roRes.user!;

  const deedMgrRes = StorageService.saveAdminUser(
    {
      full_name: 'Deed Drafter Manager',
      email: 'deedmgr@deedwriter.pk',
      mobile: '03009990002',
      password: 'deedpassword',
      admin_role: 'deed_manager',
    },
    masterAdmin
  );
  assert(deedMgrRes.success && Boolean(deedMgrRes.user), 'Master Admin created Deed Manager user');
  const deedManager = deedMgrRes.user!;

  const blockedSaveSettings = StorageService.saveSettings(StorageService.getSettings(), readOnlyAdmin);
  assert(
    !blockedSaveSettings.success && blockedSaveSettings.error === 'UNAUTHORIZED_READ_ONLY',
    'Read-Only Admin blocked from writing Settings'
  );

  const blockedCreateAdmin = StorageService.saveAdminUser(
    { full_name: 'Escalator', email: 'esc@test.pk', mobile: '03009990003', admin_role: 'master_admin' },
    deedManager
  );
  assert(!blockedCreateAdmin.success, 'Deed Manager blocked from creating Admin Users');

  const cannotDeactivateRoot = StorageService.toggleAdminUserActive('usr-admin-1', masterAdmin);
  assert(
    !cannotDeactivateRoot.success && cannotDeactivateRoot.error === 'CANNOT_DEACTIVATE_MASTER_ADMIN',
    'Root Master Admin cannot be deactivated'
  );

  // ---------------------------------------------------------------------------
  // TEST 3: Registration Rules, Duplicate Prevention & Vendor Record Preservation
  // ---------------------------------------------------------------------------
  const settings = StorageService.getSettings();
  StorageService.saveSettings(
    {
      ...settings,
      registration: {
        ...settings.registration!,
        require_city: true,
        require_cnic: true,
        allow_public_registration: true,
      },
    },
    masterAdmin
  );

  const missingCityReg = StorageService.registerVendor({
    full_name: 'Tariq Mahmood',
    email: 'tariq@deeds.pk',
    mobile: '0311-5551234',
    business_name: 'Tariq Legal Center',
    address: 'Court Road',
    cnic: '35202-1112223-1',
  });
  assert(
    !missingCityReg.success && missingCityReg.error === 'CITY_REQUIRED',
    'Registration rule enforces required City field'
  );

  const regOk = StorageService.registerVendor({
    full_name: 'Tariq Mahmood',
    email: 'tariq@deeds.pk',
    mobile: '0311-5551234',
    business_name: 'Tariq Legal Center',
    address: 'Court Road, Multan',
    city: 'Multan',
    cnic: '35202-1112223-1',
    password: 'vendorpassword',
  });
  assert(regOk.success && regOk.user?.status === 'pending', 'Vendor self-registered successfully with Pending Approval');
  const newVendor = regOk.user!;

  const dupEmail = StorageService.registerVendor({
    full_name: 'Fake Duplicate',
    email: 'TARIQ@deeds.pk',
    mobile: '0311-5559999',
    business_name: 'Test',
    address: 'Addr',
    city: 'Lahore',
    cnic: '35202-9998887-1',
  });
  assert(!dupEmail.success && dupEmail.error === 'EMAIL_ALREADY_EXISTS', 'Duplicate email blocked cleanly');

  const dupMob = StorageService.registerVendor({
    full_name: 'Fake Mobile',
    email: 'unique@deeds.pk',
    mobile: '03115551234',
    business_name: 'Test',
    address: 'Addr',
    city: 'Lahore',
    cnic: '35202-9998887-1',
  });
  assert(!dupMob.success && dupMob.error === 'MOBILE_ALREADY_EXISTS', 'Duplicate mobile blocked cleanly');

  // Disable public registration temporarily
  const s2 = StorageService.getSettings();
  StorageService.saveSettings(
    { ...s2, registration: { ...s2.registration!, allow_public_registration: false } },
    masterAdmin
  );
  const blockedPublicReg = StorageService.registerVendor({
    full_name: 'Closed Reg',
    email: 'closed@deeds.pk',
    mobile: '03215551122',
    business_name: 'Closed Corp',
    address: 'Road',
    city: 'Lahore',
    cnic: '35202-1231234-5',
  });
  assert(
    !blockedPublicReg.success && blockedPublicReg.error === 'REGISTRATION_DISABLED',
    'Disabled public registration blocks signup'
  );
  StorageService.saveSettings(
    { ...s2, registration: { ...s2.registration!, allow_public_registration: true } },
    masterAdmin
  );

  // Assign Basic Package + Generate Permitted Affidavit Doc + Suspend Vendor => Document Archive Must Remain Intact
  const pkgBasic = StorageService.getPackages().find((p) => p.id === 'pkg-basic')!;
  const assignRes = StorageService.assignPackageToVendor(
    newVendor.id,
    pkgBasic.id,
    { durationType: 'monthly', discountAmount: 500, paidAmount: 0, paymentStatus: 'Pending', activateVendor: true },
    masterAdmin.full_name
  );
  assert(
    assignRes.success && assignRes.payment?.payment_status === 'Pending',
    'Assigned package creates Pending payment without auto-marking Paid'
  );

  const activeVendor = StorageService.getUsers().find((u) => u.id === newVendor.id)!;
  const tplGeneral = StorageService.getLegalTemplateById('tpl-aff-general')!;
  const docSaveRes = StorageService.saveGeneratedDocument(
    {
      vendor_id: activeVendor.id,
      vendor_name: activeVendor.full_name,
      vendor_code: activeVendor.vendor_code,
      category_id: tplGeneral.category_id,
      category_name: 'Affidavits',
      category_name_ur: 'بیاناتِ حلفی',
      subcategory_id: tplGeneral.subcategory_id,
      subcategory_name: 'General Oath Affidavit',
      subcategory_name_ur: 'عمومی بیانِ حلفی',
      form_id: tplGeneral.id,
      form_title: tplGeneral.title,
      form_title_ur: tplGeneral.title_ur,
      template_id: tplGeneral.id,
      template_version: tplGeneral.version,
      language: 'en',
      form_values: { person_name: 'Test Seller' },
      final_rendered_text: 'Sample General Affidavit for Archive Preservation',
      status: 'finalized',
    },
    activeVendor
  );
  assert(docSaveRes.success && Boolean(docSaveRes.document), 'Active vendor generated and saved a legal document');

  StorageService.suspendVendor(activeVendor.id, 'Audit verification suspend', masterAdmin.full_name);
  const docsAfterSuspend = StorageService.getVendorDocuments(activeVendor.id);
  assert(docsAfterSuspend.length === 1, 'Suspending vendor preserves previously generated documents');

  // ---------------------------------------------------------------------------
  // TEST 4: Package Duplicate & Archive + Safe Category/Subcategory Deletion
  // ---------------------------------------------------------------------------
  const dupPkgRes = StorageService.duplicatePackage(pkgBasic.id, masterAdmin);
  assert(
    dupPkgRes.success && Boolean(dupPkgRes.package) && dupPkgRes.package?.is_active === false,
    'Duplicated package created inactive copy'
  );
  const archPkgRes = StorageService.archivePackage(dupPkgRes.package!.id, true, masterAdmin);
  assert(archPkgRes.success && archPkgRes.package?.is_archived === true, 'Package archived cleanly');

  const safeDelCat = StorageService.deleteCategory('cat-affidavits', masterAdmin.full_name);
  assert(
    !safeDelCat.success && (safeDelCat.error || '').startsWith('CATEGORY_HAS_'),
    'Safe Delete blocks removing category with child subcategories/templates'
  );

  const safeDelSub = StorageService.deleteSubcategory(tplGeneral.subcategory_id, masterAdmin.full_name);
  assert(
    !safeDelSub.success && (safeDelSub.error || '').startsWith('SUBCATEGORY_HAS_'),
    'Safe Delete blocks removing subcategory referenced by templates/docs'
  );

  // ---------------------------------------------------------------------------
  // TEST 5: Pre-Built Forms Repeatable Expansion & 11-Step Deed Versioning
  // ---------------------------------------------------------------------------
  const expandedFields = StorageService.expandFormInstancesForTemplate([
    {
      id: 'inst-seller-5',
      form_id: 'pbf-seller',
      prefix_override: 'seller',
      custom_label: 'Seller',
      custom_label_ur: 'فریق اول',
      repeat_count: 5,
      sort_order: 1,
    },
    {
      id: 'inst-witness-2',
      form_id: 'pbf-witness',
      prefix_override: 'witness',
      custom_label: 'Witness',
      custom_label_ur: 'گواہ',
      repeat_count: 2,
      sort_order: 2,
    },
  ]);
  const hasSeller5Name = expandedFields.some((f) => f.placeholder_key === 'seller_5_name');
  const hasSeller1Cnic = expandedFields.some((f) => f.placeholder_key === 'seller_1_cnic');
  const hasWitness2Name = expandedFields.some((f) => f.placeholder_key === 'witness_2_name');
  assert(
    hasSeller5Name && hasSeller1Cnic && hasWitness2Name,
    'Multi-party repeatable expansion generates numbered seller_1..5 and witness_1..2 fields'
  );

  // Create draft template -> must NOT auto-publish
  const draftRes = StorageService.saveTemplateDraftVersion(
    {
      title: 'Multi-Seller Oath Declaration',
      title_ur: 'اقرار نامہ متعدد فریقین',
      description: '5 sellers declaration',
      description_ur: 'پانچ فریقین کا اقرار نامہ',
      category_id: 'cat-affidavits',
      subcategory_id: 'sub-aff-general',
      language: 'en',
      fixed_legal_text: 'Agreement between {{seller_1_name}} ... and {{seller_5_name}}',
      fields: expandedFields,
      allow_pdf_download: true,
      allow_print: false,
      allow_saved_documents: true,
    },
    deedManager
  );
  assert(
    draftRes.success && draftRes.version?.workflow_status === 'draft',
    'New template draft saved strictly with workflow_status=draft'
  );

  const draftId = draftRes.version!.template_id;
  const draftVerId = draftRes.version!.id;
  assert(
    !StorageService.getLegalTemplateById(draftId),
    'Draft template is NOT in live published catalog before explicit approval & publish'
  );

  const prematurePublish = StorageService.publishTemplateVersion(draftVerId, deedManager);
  assert(
    !prematurePublish.success && prematurePublish.error === 'TEMPLATE_MUST_BE_APPROVED_FIRST',
    'Unapproved draft cannot be published directly'
  );

  const reviewRes = StorageService.submitTemplateForReview(draftVerId, 'Ready for legal check', deedManager);
  assert(reviewRes.success && reviewRes.version?.workflow_status === 'in_review', 'Draft moved to in_review');

  const approveRes = StorageService.approveTemplateDraft(draftVerId, 'Approved by Admin', deedManager);
  assert(approveRes.success && approveRes.version?.workflow_status === 'approved', 'Template moved to approved');

  const publishRes = StorageService.publishTemplateVersion(draftVerId, deedManager);
  assert(
    publishRes.success && publishRes.template?.version === 1 && publishRes.template?.workflow_status === 'published',
    'Explicit publish promoted v1 to live catalog'
  );

  // Fork v2 draft without touching published v1
  const v2DraftRes = StorageService.createNewDraftFromPublished(draftId, deedManager);
  assert(
    v2DraftRes.success && v2DraftRes.version?.version === 2 && v2DraftRes.version?.workflow_status === 'draft',
    'Forked v2 draft cleanly while v1 stays live'
  );
  const v2Updated = StorageService.saveTemplateDraftVersion(
    {
      ...v2DraftRes.version!,
      title: 'Multi-Seller Oath Declaration (Revised)',
      fixed_legal_text: 'Revised text {{seller_1_name}}',
    },
    deedManager
  );
  assert(
    v2Updated.success && StorageService.getLegalTemplateById(draftId)?.version === 1,
    'Editing v2 draft does NOT mutate live v1 published template'
  );

  // Approve & publish v2, then restore v1 as v3 draft
  StorageService.approveTemplateDraft(v2DraftRes.version!.id, 'Approved v2', deedManager);
  StorageService.publishTemplateVersion(v2DraftRes.version!.id, deedManager);
  assert(StorageService.getLegalTemplateById(draftId)?.version === 2, 'Published v2 is now live');

  const restoredV3 = StorageService.restoreTemplateVersion(draftVerId, deedManager);
  assert(
    restoredV3.success && restoredV3.version?.version === 3 && restoredV3.version?.workflow_status === 'draft',
    'Restore v1 creates new Draft v3 without overwriting live v2'
  );

  // Template Permissions Enforcement
  StorageService.restoreVendor(activeVendor.id, 'Reactivate for template perm check', masterAdmin.full_name);
  const refreshedVendor = StorageService.getUsers().find((u) => u.id === activeVendor.id)!;
  const printDisabledAction = StorageService.canVendorAccessDocumentAction(refreshedVendor, 'print', draftId);
  assert(
    !printDisabledAction.allowed,
    'Template-level allow_print=false blocks printing even when vendor package permits printing'
  );

  StorageService.updateTemplatePermissions(draftId, { allowed_vendor_ids: ['usr-vendor-1'] }, deedManager);
  assert(
    !StorageService.canVendorAccessTemplate(refreshedVendor, draftId),
    'Template-level allowed_vendor_ids blocks non-listed vendors'
  );

  // ---------------------------------------------------------------------------
  // TEST 6: Finance Confirm Payment, Receipts, Revenue Reports & CSV Exports
  // ---------------------------------------------------------------------------
  const pendingPay = assignRes.payment!;
  const confirmPayRes = StorageService.updatePaymentRecord(
    pendingPay.id,
    { paid_amount: pendingPay.final_amount, payment_status: 'Paid', transaction_reference: 'TXN-ST10-991' },
    masterAdmin.full_name
  );
  assert(
    confirmPayRes.success &&
      confirmPayRes.payment?.payment_status === 'Paid' &&
      confirmPayRes.payment.remaining_amount === 0,
    'Explicit Admin payment confirmation sets Paid status and 0 balance'
  );

  const receiptData = StorageService.getPaymentReceiptData(pendingPay.id);
  assert(
    Boolean(receiptData && receiptData.receiptNumber.startsWith('RCPT-') && receiptData.payment.id === pendingPay.id),
    'Payment Receipt data generated cleanly'
  );

  const pkgRev = StorageService.getPackageWiseRevenue();
  assert(
    pkgRev.some((r) => r.packageId === pkgBasic.id && r.collectedAmount >= pendingPay.final_amount),
    'Package-wise revenue reflects confirmed payment'
  );

  const monthlyRev = StorageService.getMonthlyRevenueReport();
  assert(monthlyRev.length > 0 && monthlyRev[0].collectedAmount > 0, 'Monthly revenue report aggregates collections accurately');

  const finCsv = StorageService.exportFinanceSummaryCSV(masterAdmin);
  assert(
    finCsv.startsWith('\uFEFF') && finCsv.includes('PACKAGE') && finCsv.includes('MONTHLY'),
    'Finance summary CSV exports with UTF-8 BOM'
  );

  // ---------------------------------------------------------------------------
  // TEST 7: Security Controls (Lockout, Reset, Password Change, CSRF) & KPIs
  // ---------------------------------------------------------------------------
  const secS = StorageService.getSettings();
  StorageService.saveSettings(
    {
      ...secS,
      security: {
        ...secS.security!,
        max_failed_login_attempts: 3,
        lockout_duration_minutes: 15,
      },
    },
    masterAdmin
  );

  for (let i = 0; i < 3; i++) {
    StorageService.authenticate('tariq@deeds.pk', 'wrongpass');
  }
  const lockedAttempt = StorageService.authenticate('tariq@deeds.pk', 'vendorpassword');
  assert(!lockedAttempt.success && lockedAttempt.error === 'ACCOUNT_LOCKED', 'Failed logins trigger account lockout after threshold');

  const unlockRes = StorageService.resetLoginLockout('tariq@deeds.pk', masterAdmin);
  assert(unlockRes.success, 'Admin successfully cleared login lockout');
  const postUnlockAuth = StorageService.authenticate('tariq@deeds.pk', 'vendorpassword');
  assert(postUnlockAuth.success, 'Vendor authenticates successfully after lockout reset');

  const oldCsrf = StorageService.getCsrfToken();
  const rotRes = StorageService.rotateCsrfToken(masterAdmin);
  assert(rotRes.success && Boolean(rotRes.token) && rotRes.token !== oldCsrf, 'CSRF token rotated cleanly');

  const badPw = StorageService.changeAdminPassword(deedManager.id, 'wrongcurrent', 'newpass123', masterAdmin);
  assert(!badPw.success && badPw.error === 'CURRENT_PASSWORD_INCORRECT', 'Admin password change validates current password');
  const goodPw = StorageService.changeAdminPassword(deedManager.id, 'deedpassword', 'newdeedpass123', masterAdmin);
  assert(goodPw.success, 'Admin password changed cleanly');

  const kpis = StorageService.getAdminDashboardKPIs();
  assert(
    kpis.totalVendors >= 4 &&
      kpis.totalPackages >= 3 &&
      kpis.totalDeeds >= 12 &&
      kpis.publishedDeeds >= 12 &&
      kpis.recentActivities.length > 0 &&
      kpis.recentRegistrations.length > 0 &&
      kpis.recentPayments.length > 0 &&
      ALL_ADMIN_MODULES.length === 10,
    'Dashboard 16 KPIs & 4 operational panels compute live state accurately'
  );

  console.log('--------------------------------------------------------------------');
  console.log(`STAGE 10 SUITE COMPLETE: ${passed} Passed, ${failed} Failed`);
  console.log('--------------------------------------------------------------------');

  if (failed > 0) {
    process.exit(1);
  }
}

runStage10AdminPortalTests();
