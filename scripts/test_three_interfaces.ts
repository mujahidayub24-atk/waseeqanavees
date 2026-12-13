import fs from 'node:fs';
import path from 'node:path';
import { StorageService } from '../src/services/storage';
import {
  resolveViewFromPathname,
  getPathnameForView,
  getInterfaceModeForView,
  canAccessPortalView,
  getDefaultLandingViewForUser,
} from '../src/services/portalRouting';
import {
  computeDeedChecksum,
  buildDeedVerificationUrl,
  parseQrVerificationInput,
  generateDeedQrDataUrl,
  generateDeedQrSvg,
} from '../src/utils/deedQr';
import { User } from '../src/types';

// ==============================================================================
// THREE MAIN INTERFACES ISOLATION & PERMISSIONS VERIFICATION SUITE
// Public Main Portal | Admin Panel | Vendor Dashboard
// ==============================================================================

async function runThreeInterfaceTests() {
  console.log('====================================================================');
  console.log('DEED WRITER (وثیقہ نویس) – 3-INTERFACE SEPARATION & RBAC TEST SUITE');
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

  // Mock browser storage for Node execution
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

  // ---------------------------------------------------------------------------
  // 0. Zero Auto-Seeded Catalog & Pre-Login Guest Visibility Lock
  // ---------------------------------------------------------------------------
  console.log('\n[0] Zero Auto-Seeded Categories & Pre-Login Guest Lock');
  assert(StorageService.getCategories().length === 0, 'Fresh init has 0 auto-seeded categories');
  assert(StorageService.getSubcategories().length === 0, 'Fresh init has 0 auto-seeded subcategories');
  assert(StorageService.getLegalTemplates().length === 0, 'Fresh init has 0 auto-seeded templates');
  assert(StorageService.getVisibleCategoriesForViewer(null).length === 0, 'Guest sees 0 categories before login');
  assert(StorageService.getVisibleTemplatesForViewer(null).length === 0, 'Guest sees 0 templates before login');

  // Admin creates test catalog entries post-init
  const seededSuperAdmin = StorageService.getUsers().find((u) => u.role === 'super_admin')!;
  const cat1Res = StorageService.saveCategory({
    id: 'cat-admin-property',
    name: 'Property & Real Estate Deeds',
    name_ur: 'جائیداد و اراضی وثائق',
    description: 'Admin-created property deeds',
    description_ur: 'ایڈمن کی بنائی گئی جائیداد کی دستاویزات',
    icon: 'Home',
    sort_order: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const cat1 = cat1Res.category;
  const cat2Res = StorageService.saveCategory({
    id: 'cat-admin-affidavit',
    name: 'Affidavits & Declarations',
    name_ur: 'حلف نامے اور بیانات',
    description: 'Admin-created affidavits',
    description_ur: 'ایڈمن کے بنائے گئے حلف نامے',
    icon: 'FileText',
    sort_order: 2,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const cat2 = cat2Res.category;
  const sub1Res = StorageService.saveSubcategory({
    id: 'sub-admin-sale',
    category_id: cat1.id,
    name: 'Sale Agreements',
    name_ur: 'اقرار نامہ بیع',
    description: 'Property sale agreements',
    description_ur: 'خرید و فروخت کے معاہدے',
    icon: 'FileText',
    sort_order: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const sub1 = sub1Res.subcategory;
  const sub2Res = StorageService.saveSubcategory({
    id: 'sub-admin-general-aff',
    category_id: cat2.id,
    name: 'General Affidavits',
    name_ur: 'عام حلف نامہ',
    description: 'General oath statements',
    description_ur: 'عام بیان حلفی',
    icon: 'FileText',
    sort_order: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const sub2 = sub2Res.subcategory;
  const tpl1Res = StorageService.saveLegalTemplate({
    id: 'tpl-admin-sale',
    category_id: cat1.id,
    subcategory_id: sub1.id,
    title: 'Property Sale Agreement Alpha',
    title_ur: 'اقرار نامہ بیع الف',
    description: 'Property sale deed',
    description_ur: 'جائیداد کا اقرار نامہ',
    language: 'en',
    fixed_legal_text: 'AGREEMENT FOR {{plot_ref}} WITH BUYER {{buyer_name}}',
    fields: [
      { id: 'f-plot', placeholder_key: 'plot_ref', label: 'Plot Reference', label_ur: 'پلاٹ نمبر', field_type: 'short_text', required: true },
      { id: 'f-buyer', placeholder_key: 'buyer_name', label: 'Buyer Name', label_ur: 'خریدار کا نام', field_type: 'name', required: true },
    ],
    workflow_status: 'published',
    version: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
    normal_user_fee_pkr: 300,
  });
  const tpl1 = tpl1Res.template;
  const tpl2Res = StorageService.saveLegalTemplate({
    id: 'tpl-admin-affidavit',
    category_id: cat2.id,
    subcategory_id: sub2.id,
    title: 'Special Affidavit Beta',
    title_ur: 'بیان حلفی خاص',
    description: 'Oath affidavit',
    description_ur: 'بیان حلفی',
    language: 'ur',
    fixed_legal_text: 'بیان حلفی شناختی کارڈ {{cnic_ref}}',
    fields: [
      { id: 'f-cnic', placeholder_key: 'cnic_ref', label: 'CNIC', label_ur: 'شناختی کارڈ', field_type: 'cnic', required: true },
    ],
    workflow_status: 'published',
    version: 1,
    is_active: true,
    shared_with_guests: false,
    shared_with_normal_users: true,
    shared_with_vendors: true,
    created_by_admin: true,
  });
  const tpl2 = tpl2Res.template;

  assert(StorageService.getCategories().length === 2, 'Admin created 2 deed categories');
  assert(
    StorageService.getVisibleCategoriesForViewer(null).length === 0 &&
      StorageService.getVisibleTemplatesForViewer(null).length === 0,
    'Guest STILL sees 0 categories & 0 templates even after Admin creates catalog'
  );

  // ---------------------------------------------------------------------------
  // 1. Route Resolution & Interface Mode Mapping
  // ---------------------------------------------------------------------------
  console.log('\n[1] Route Resolution & Interface Mode Mapping');
  assert(resolveViewFromPathname('/') === 'home', 'Root "/" resolves to Public home');
  assert(resolveViewFromPathname('/resume') === 'resume', '"/resume" resolves to Public resume builder');
  assert(resolveViewFromPathname('/admin') === 'admin', '"/admin" resolves to Admin panel');
  assert(resolveViewFromPathname('/admin/vendors') === 'admin', '"/admin/*" resolves to Admin panel');
  assert(resolveViewFromPathname('/vendor') === 'vendor', '"/vendor" resolves to Vendor dashboard');
  assert(resolveViewFromPathname('/vendor/drafts') === 'vendor', '"/vendor/*" resolves to Vendor dashboard');
  assert(resolveViewFromPathname('/unknown-path') === 'home', 'Unknown path falls back cleanly to Public home');

  assert(getPathnameForView('home') === '/', 'Path for home is "/"');
  assert(getPathnameForView('admin') === '/admin', 'Path for admin is "/admin"');
  assert(getPathnameForView('vendor') === '/vendor', 'Path for vendor is "/vendor"');
  assert(getPathnameForView('resume') === '/resume', 'Path for resume is "/resume"');

  assert(getInterfaceModeForView('home') === 'public', 'Home uses "public" interface mode');
  assert(getInterfaceModeForView('resume') === 'public', 'Resume builder uses "public" interface mode');
  assert(getInterfaceModeForView('admin') === 'admin', 'Admin uses "admin" interface mode');
  assert(getInterfaceModeForView('vendor') === 'vendor', 'Vendor uses "vendor" interface mode');

  // ---------------------------------------------------------------------------
  // 2. Guest (Unauthenticated) Access Controls
  // ---------------------------------------------------------------------------
  console.log('\n[2] Guest Visitor Access Isolation');
  assert(canAccessPortalView(null, 'home').allowed === true, 'Guest can access Public home');
  assert(canAccessPortalView(null, 'resume').allowed === true, 'Guest can access Public resume builder');

  const guestAdmin = canAccessPortalView(null, 'admin');
  assert(!guestAdmin.allowed && guestAdmin.reason === 'LOGIN_REQUIRED' && guestAdmin.fallbackView === 'home', 'Guest blocked from Admin Panel (LOGIN_REQUIRED)');

  const guestVendor = canAccessPortalView(null, 'vendor');
  assert(!guestVendor.allowed && guestVendor.reason === 'LOGIN_REQUIRED' && guestVendor.fallbackView === 'home', 'Guest blocked from Vendor Dashboard (LOGIN_REQUIRED)');

  assert(getDefaultLandingViewForUser(null) === 'home', 'Guest default landing view is Public home');

  // ---------------------------------------------------------------------------
  // 3. Registered Vendor Access & Admin Isolation
  // ---------------------------------------------------------------------------
  console.log('\n[3] Vendor RBAC & Admin Panel Isolation');
  const users = StorageService.getUsers();
  const activeVendor = users.find((u) => u.role === 'vendor' && u.status === 'active');
  const pendingVendor = users.find((u) => u.role === 'vendor' && u.status === 'pending');

  assert(Boolean(activeVendor), 'Seeded active vendor exists');
  if (activeVendor) {
    assert(canAccessPortalView(activeVendor, 'vendor').allowed === true, 'Active Vendor can access Vendor Dashboard');
    assert(canAccessPortalView(activeVendor, 'home').allowed === true, 'Active Vendor can view Public Portal');

    const vendorToAdmin = canAccessPortalView(activeVendor, 'admin');
    assert(
      !vendorToAdmin.allowed && vendorToAdmin.reason === 'ADMIN_ONLY' && vendorToAdmin.fallbackView === 'vendor',
      'Active Vendor is strictly BLOCKED from Admin Panel (fallback -> vendor)'
    );
    assert(getDefaultLandingViewForUser(activeVendor) === 'vendor', 'Active Vendor default landing is Vendor Dashboard');
  }

  const blockedStatuses: Array<User['status']> = ['pending', 'suspended', 'deactivated', 'rejected'];
  for (const st of blockedStatuses) {
    const sampleVendor: User = {
      ...(pendingVendor || activeVendor!),
      id: `test-${st}`,
      role: 'vendor',
      status: st,
    };
    const resVendor = canAccessPortalView(sampleVendor, 'vendor');
    const resAdmin = canAccessPortalView(sampleVendor, 'admin');
    assert(!resVendor.allowed && resVendor.reason === 'ACTIVE_VENDOR_ONLY', `Vendor with status="${st}" blocked from Vendor Dashboard`);
    assert(!resAdmin.allowed && resAdmin.reason === 'ADMIN_ONLY', `Vendor with status="${st}" blocked from Admin Panel`);
    assert(getDefaultLandingViewForUser(sampleVendor) === 'home', `Vendor with status="${st}" lands safely on Public home`);
  }

  // ---------------------------------------------------------------------------
  // 4. Admin Account RBAC & Scoped Interface Separation
  // ---------------------------------------------------------------------------
  console.log('\n[4] Admin Account RBAC & Scoped Access');
  const superAdmin = seededSuperAdmin;
  assert(Boolean(superAdmin), 'Seeded super_admin exists');

  if (superAdmin) {
    assert(canAccessPortalView(superAdmin, 'admin').allowed === true, 'Active Super Admin can access Admin Panel');
    assert(canAccessPortalView(superAdmin, 'home').allowed === true, 'Super Admin can view Public Portal');

    const adminToVendor = canAccessPortalView(superAdmin, 'vendor');
    assert(
      !adminToVendor.allowed && adminToVendor.reason === 'ACTIVE_VENDOR_ONLY' && adminToVendor.fallbackView === 'admin',
      'Admin is kept isolated from Vendor drafting workspace (fallback -> admin)'
    );
    assert(getDefaultLandingViewForUser(superAdmin) === 'admin', 'Admin default landing is Admin Panel');

    const disabledAdmin: User = { ...superAdmin, is_active: false };
    assert(
      !canAccessPortalView(disabledAdmin, 'admin').allowed,
      'Deactivated Admin account is blocked from Admin Panel'
    );
  }

  const delegatedAdmin: User = {
    ...(superAdmin!),
    id: 'test-sub-admin',
    role: 'admin_user',
    admin_role: 'vendor_manager',
    is_active: true,
  };
  assert(canAccessPortalView(delegatedAdmin, 'admin').allowed === true, 'Active delegated admin_user can access Admin Panel');

  // ---------------------------------------------------------------------------
  // 5. Vendor Data & Package Isolation Checks
  // ---------------------------------------------------------------------------
  console.log('\n[5] Vendor Data & Package Permission Isolation');
  const allVendors = users.filter((u) => u.role === 'vendor' && u.status === 'active');
  if (allVendors.length >= 1) {
    const v1 = allVendors[0];
    const v1Docs = StorageService.getVendorDocuments(v1.id);
    assert(v1Docs.every((d) => d.vendor_id === v1.id), 'All returned vendor documents strictly belong to current vendor_id');

    const v1Cats = StorageService.getVendorPermittedCategories(v1);
    assert(Array.isArray(v1Cats) && v1Cats.length === 2, 'Active vendor resolves Admin-created deed categories post-login');
  }

  // ---------------------------------------------------------------------------
  // 6. UI Source Boundary Verification (Zero Internal Leaks)
  // ---------------------------------------------------------------------------
  console.log('\n[6] UI Component Boundary Verification');
  const headerSrc = fs.readFileSync(path.resolve('src/components/Header.tsx'), 'utf8');
  const publicHomeSrc = fs.readFileSync(path.resolve('src/components/PublicHome.tsx'), 'utf8');
  const footerSrc = fs.readFileSync(path.resolve('src/components/Footer.tsx'), 'utf8');
  const vendorSrc = fs.readFileSync(path.resolve('src/components/VendorDashboard.tsx'), 'utf8');
  const appSrc = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');

  assert(!headerSrc.includes('onQuickSwitchUser'), 'Header has zero public quick-switch bypass controls');
  assert(!publicHomeSrc.includes('Manage Banners in Admin'), 'PublicHome exposes zero internal Admin management links');
  assert(!footerSrc.includes('onNavigate(\'admin\')') && !footerSrc.includes("onNavigate('admin')"), 'Footer has zero Admin Portal links');
  assert(!footerSrc.includes("onNavigate('vendor')"), 'Footer has zero direct Vendor workspace bypass links');
  assert(!vendorSrc.includes("onNavigate('admin')") && !vendorSrc.includes('AdminPanel'), 'VendorDashboard contains zero Admin management options');
  assert(!appSrc.includes("StorageService.setCurrentUser(adminUser)"), 'App.tsx contains zero auto-login bypass to Admin');
  assert(!appSrc.includes("StorageService.setCurrentUser(activeVendor)"), 'App.tsx contains zero auto-login bypass to Vendor');
  assert(
    headerSrc.includes('DEED WRITER') &&
      publicHomeSrc.includes('DEED WRITER') &&
      vendorSrc.includes('وثیقہ نویس') &&
      footerSrc.includes('وثیقہ نویس'),
    'Unified bilingual branding (وثیقہ نویس | DEED WRITER) present across all 3 interfaces'
  );

  // ---------------------------------------------------------------------------
  // 7. Admin Global Document Search Across Categories
  // ---------------------------------------------------------------------------
  console.log('\n[7] Admin Global Document Search Across Categories');
  const adminPanelSrc = fs.readFileSync(path.resolve('src/components/AdminPanel.tsx'), 'utf8');
  const globalSearchSrc = fs.readFileSync(path.resolve('src/components/admin/AdminGlobalDocumentSearch.tsx'), 'utf8');
  assert(
    adminPanelSrc.includes('AdminGlobalDocumentSearch') && globalSearchSrc.includes('getAllDocumentsForAdmin'),
    'AdminPanel mounts AdminGlobalDocumentSearch wired to StorageService.getAllDocumentsForAdmin'
  );

  const testVendors = StorageService.getUsers().filter((u) => u.role === 'vendor' && u.status === 'active');
  const searchVendor = testVendors.find((v) => StorageService.canVendorDraft(v).allowed) || testVendors[0];
  const allCats = searchVendor ? StorageService.getVendorPermittedCategories(searchVendor) : [];
  assert(Boolean(searchVendor) && allCats.length >= 2, 'Search test vendor accesses both Admin-created categories');
  if (searchVendor && allCats.length >= 2) {
    const catA = allCats[0];
    const catB = allCats[1];
    const subsA = StorageService.getVendorPermittedSubcategories(searchVendor, catA.id);
    const subsB = StorageService.getVendorPermittedSubcategories(searchVendor, catB.id);
    const subA = subsA[0];
    const subB = subsB[0];
    const tplsA = StorageService.getVendorPermittedTemplates(searchVendor, catA.id, subA.id);
    const tplsB = StorageService.getVendorPermittedTemplates(searchVendor, catB.id, subB.id);
    const tplAId = tplsA[0]?.id || '';
    const tplBId = tplsB[0]?.id || '';

    const doc1 = StorageService.saveGeneratedDocument(
      {
        vendor_id: searchVendor.id,
        vendor_code: searchVendor.vendor_code || 'V001',
        vendor_name: searchVendor.full_name,
        category_id: catA.id,
        category_name: catA.name,
        category_name_ur: catA.name_ur,
        subcategory_id: subA.id,
        subcategory_name: subA.name,
        subcategory_name_ur: subA.name_ur,
        template_id: tplAId,
        form_id: tplAId,
        template_version: 1,
        form_title: 'Property Sale Agreement Alpha',
        form_title_ur: 'اقرار نامہ بیع الف',
        language: 'en',
        form_values: { plot_ref: 'PLOT-9988', buyer_name: 'Tariq Mahmood' },
        final_rendered_text: 'Agreement for Plot PLOT-9988',
        status: 'finalized',
      },
      searchVendor
    );

    const doc2 = StorageService.saveGeneratedDocument(
      {
        vendor_id: searchVendor.id,
        vendor_code: searchVendor.vendor_code || 'V001',
        vendor_name: searchVendor.full_name,
        category_id: catB.id,
        category_name: catB.name,
        category_name_ur: catB.name_ur,
        subcategory_id: subB.id,
        subcategory_name: subB.name,
        subcategory_name_ur: subB.name_ur,
        template_id: tplBId,
        form_id: tplBId,
        template_version: 1,
        form_title: 'Special Affidavit Beta',
        form_title_ur: 'بیان حلفی خاص',
        language: 'ur',
        form_values: { cnic_ref: '35202-1112223-1' },
        final_rendered_text: 'Affidavit with CNIC 35202-1112223-1',
        status: 'printed',
      },
      searchVendor
    );

    assert(doc1.success && Boolean(doc1.document), 'Saved first document for global search test');
    assert(doc2.success && Boolean(doc2.document), 'Saved second document across different category');

    if (doc1.document && doc2.document) {
      // Backdate doc2 cleanly in localStorage to verify date range filtering
      const storedRaw = localStorage.getItem('mae_vendor_documents');
      const storedDocs = storedRaw ? JSON.parse(storedRaw) : [];
      const doc2CreatedDate = '2026-01-15';
      const patched = storedDocs.map((d: any) =>
        d.id === doc2.document!.id ? { ...d, created_at: `${doc2CreatedDate}T10:00:00.000Z` } : d
      );
      localStorage.setItem('mae_vendor_documents', JSON.stringify(patched));

      const bySerial = StorageService.getAllDocumentsForAdmin({ referenceNumber: doc1.document.serial_number });
      assert(
        bySerial.length === 1 && bySerial[0].id === doc1.document.id,
        'Global search finds exact document by serial / reference number'
      );

      const byFormRef = StorageService.getAllDocumentsForAdmin({ referenceNumber: 'PLOT-9988' });
      assert(
        byFormRef.some((d) => d.id === doc1.document!.id),
        'Global search matches reference numbers embedded in form_values'
      );

      const byVendorName = StorageService.getAllDocumentsForAdmin({ vendorName: searchVendor.full_name });
      assert(
        byVendorName.some((d) => d.id === doc1.document!.id) && byVendorName.some((d) => d.id === doc2.document!.id),
        'Global search finds vendor documents across all categories by vendor name'
      );

      const byCategory = StorageService.getAllDocumentsForAdmin({
        vendorName: searchVendor.full_name,
        categoryId: catB.id,
      });
      assert(
        byCategory.some((d) => d.id === doc2.document!.id) && !byCategory.some((d) => d.id === doc1.document!.id),
        'Global search isolates results by deed category filter cleanly'
      );

      const byDateRange = StorageService.getAllDocumentsForAdmin({
        dateFrom: '2026-01-01',
        dateTo: '2026-01-31',
      });
      assert(
        byDateRange.some((d) => d.id === doc2.document!.id) && !byDateRange.some((d) => d.id === doc1.document!.id),
        'Global search enforces inclusive dateFrom / dateTo range accurately'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // 8. Personal Multi-Access IDs & Normal User Pay-Per-Transaction Print Flow
  // ---------------------------------------------------------------------------
  console.log('\n[8] Personal Multi-Access IDs & Normal User Pay-Per-Transaction Flow');

  const mAdminAuthAlias = StorageService.authenticate('mujahidayub24+admin@gmail.com', 'admin123');
  const mAdminAuthBase = StorageService.authenticate('mujahidayub24@gmail.com', 'admin123');
  assert(
    mAdminAuthAlias.success &&
      mAdminAuthAlias.user?.id === 'usr-mujahid-admin' &&
      mAdminAuthBase.success &&
      mAdminAuthBase.user?.id === 'usr-mujahid-admin',
    'Mujahid Admin ID authenticates via both +admin alias and base mujahidayub24@gmail.com'
  );
  if (mAdminAuthBase.user) {
    assert(
      canAccessPortalView(mAdminAuthBase.user, 'admin').allowed === true &&
        !canAccessPortalView(mAdminAuthBase.user, 'vendor').allowed &&
        getDefaultLandingViewForUser(mAdminAuthBase.user) === 'admin',
      'Mujahid Admin ID accesses Admin Panel cleanly and stays isolated from Vendor workspace'
    );
  }

  const mVendorAuthAlias = StorageService.authenticate('mujahidayub24+vendor@gmail.com', 'vendor123');
  const mVendorAuthBase = StorageService.authenticate('mujahidayub24@gmail.com', 'vendor123');
  assert(
    mVendorAuthAlias.success &&
      mVendorAuthAlias.user?.id === 'usr-mujahid-vendor' &&
      mVendorAuthBase.success &&
      mVendorAuthBase.user?.id === 'usr-mujahid-vendor',
    'Mujahid Vendor ID authenticates via both +vendor alias and base mujahidayub24@gmail.com'
  );
  if (mVendorAuthBase.user) {
    assert(
      canAccessPortalView(mVendorAuthBase.user, 'vendor').allowed === true &&
        !canAccessPortalView(mVendorAuthBase.user, 'admin').allowed &&
        getDefaultLandingViewForUser(mVendorAuthBase.user) === 'vendor',
      'Mujahid Vendor ID accesses Vendor Dashboard cleanly and is blocked from Admin Panel'
    );
  }

  const mNormalAuthAlias = StorageService.authenticate('mujahidayub24+normal@gmail.com', 'normal123');
  const mNormalAuthBase = StorageService.authenticate('mujahidayub24@gmail.com', 'normal123');
  assert(
    mNormalAuthAlias.success &&
      mNormalAuthAlias.user?.id === 'usr-mujahid-normal' &&
      mNormalAuthBase.success &&
      mNormalAuthBase.user?.id === 'usr-mujahid-normal',
    'Mujahid Normal ID authenticates via both +normal alias and base mujahidayub24@gmail.com'
  );
  if (mNormalAuthBase.user) {
    const normalUser = mNormalAuthBase.user;
    assert(
      canAccessPortalView(normalUser, 'home').allowed === true &&
        canAccessPortalView(normalUser, 'resume').allowed === true &&
        !canAccessPortalView(normalUser, 'admin').allowed &&
        !canAccessPortalView(normalUser, 'vendor').allowed &&
        getDefaultLandingViewForUser(normalUser) === 'home',
      'Mujahid Normal ID accesses Public Portal & Resume Builder only (blocked from Admin & Vendor)'
    );

    const visibleCatsForNormal = StorageService.getVisibleCategoriesForViewer(normalUser);
    const visibleTplsForNormal = StorageService.getVisibleTemplatesForViewer(normalUser);
    assert(
      visibleCatsForNormal.length === 2 && visibleTplsForNormal.length === 2,
      'Signed-in Normal User sees Admin-created categories & templates'
    );

    const draft1Text = 'AGREEMENT FOR P-101 WITH BUYER Kamran';
    const draft2Text = 'AGREEMENT FOR P-102 WITH BUYER Kamran';
    const sig1 = StorageService.computeNormalDraftSignature(tpl1.id, draft1Text);
    const sig2 = StorageService.computeNormalDraftSignature(tpl1.id, draft2Text);
    assert(sig1 !== sig2, 'Draft signature distinguishes modified transaction inputs');

    const lockBeforePay = StorageService.canNormalUserPrintDraft(normalUser, tpl1.id, sig1);
    assert(lockBeforePay.allowed === false, 'Normal User print is strictly LOCKED prior to per-transaction payment');

    const feeForTpl1 = StorageService.getNormalTransactionFeeForTemplate(cat1.id, tpl1.id);
    assert(feeForTpl1 === 300, 'Per-template Normal User transaction fee override (PKR 300) resolved accurately');

    const txnInstant = StorageService.createNormalTransaction(normalUser, {
      category_id: cat1.id,
      subcategory_id: sub1.id,
      template_id: tpl1.id,
      draft_signature: sig1,
      rendered_text: draft1Text,
      form_values: { plot_ref: 'P-101', buyer_name: 'Kamran' },
      payment_method: 'JazzCash',
      transaction_reference: 'JC-NORMAL-101',
    });
    assert(
      txnInstant.success && txnInstant.transaction?.payment_status === 'Paid' && txnInstant.transaction.amount_pkr === 300,
      'Normal User paid PKR 300 per-transaction and unlocked immediate print'
    );

    const unlockAfterPay = StorageService.canNormalUserPrintDraft(normalUser, tpl1.id, sig1);
    assert(unlockAfterPay.allowed === true, 'Normal User print UNLOCKS for exact paid draft signature');

    const lockAfterEdit = StorageService.canNormalUserPrintDraft(normalUser, tpl1.id, sig2);
    assert(lockAfterEdit.allowed === false, 'Editing draft after paying creates new draft signature requiring new transaction');

    const printRecorded = StorageService.recordNormalUserPrint(txnInstant.transaction!.id);
    assert(printRecorded?.print_count === 1 && Boolean(printRecorded.last_printed_at), 'Normal User print increments print_count & timestamps audit');
  }

  // Test Normal User self-registration + Admin Confirmation Mode
  const normalReg = StorageService.registerNormalUser({
    full_name: 'Usman Tariq',
    email: 'usman.normal@example.com',
    mobile: '0300-7788990',
    city: 'Lahore',
    password: 'UserPass@123',
  });
  assert(
    normalReg.success && normalReg.user?.role === 'normal' && normalReg.user.status === 'active',
    'Normal User self-registration activates immediately for pay-per-transaction use'
  );

  if (normalReg.user) {
    const prevSettings = StorageService.getSettings();
    StorageService.saveSettings({
      ...prevSettings,
      normal_user_billing: {
        ...prevSettings.normal_user_billing!,
        require_admin_confirmation: true,
        per_transaction_fee_pkr: 250,
      },
    });
    const pendingText = 'بیان حلفی شناختی کارڈ 35202-9999999-1';
    const sigPending = StorageService.computeNormalDraftSignature(tpl2.id, pendingText);
    const txnPending = StorageService.createNormalTransaction(normalReg.user, {
      category_id: cat2.id,
      subcategory_id: sub2.id,
      template_id: tpl2.id,
      draft_signature: sigPending,
      rendered_text: pendingText,
      form_values: { cnic_ref: '35202-9999999-1' },
      payment_method: 'Easypaisa',
      transaction_reference: 'EP-887766',
    });
    assert(
      txnPending.success && txnPending.transaction?.payment_status === 'Pending' && txnPending.transaction.amount_pkr === 250,
      'When Admin confirmation enabled, Normal User transaction stays Pending until verified'
    );
    assert(
      StorageService.canNormalUserPrintDraft(normalReg.user, tpl2.id, sigPending).allowed === false,
      'Pending Normal User transaction keeps Print locked until Admin approves'
    );
    const adminApproveTxn = StorageService.updateNormalTransactionStatus(
      txnPending.transaction!.id,
      'Paid',
      seededSuperAdmin.full_name,
      'Verified Easypaisa slip'
    );
    assert(adminApproveTxn.success && adminApproveTxn.transaction?.payment_status === 'Paid', 'Admin confirms Normal User transaction as Paid');
    assert(
      StorageService.canNormalUserPrintDraft(normalReg.user, tpl2.id, sigPending).allowed === true,
      'Admin confirmation unlocks Print for Normal User draft'
    );
  }

  // ---------------------------------------------------------------------------
  // 9. QR Code Generation Utility & Instant Document Verification
  // ---------------------------------------------------------------------------
  console.log('\n[9] QR Code Generation Utility & Instant Document Verification');

  const sampleBody = 'Agreement for Plot PLOT-9988';
  const expectedVendorChk = computeDeedChecksum('V001-000001', sampleBody);
  assert(expectedVendorChk.startsWith('CHK-') && expectedVendorChk.length === 12, 'computeDeedChecksum returns deterministic CHK-XXXXXXXX seal');

  const qrUrl = buildDeedVerificationUrl('V001-000001', {
    origin: 'https://deedwriter.portal',
    checksum: expectedVendorChk,
  });
  assert(
    qrUrl === `https://deedwriter.portal/?verify=V001-000001&chk=${expectedVendorChk}`,
    'buildDeedVerificationUrl encodes canonical ?verify=...&chk=... URL'
  );

  const parsedFromUrl = parseQrVerificationInput(qrUrl);
  assert(
    parsedFromUrl.serial === 'V001-000001' && parsedFromUrl.checksum === expectedVendorChk,
    'parseQrVerificationInput extracts serial & checksum from full QR URL'
  );

  const parsedFromJson = parseQrVerificationInput(
    JSON.stringify({ serial: 'NTX-2026-0001', checksum: 'CHK-AABBCCDD' })
  );
  assert(
    parsedFromJson.serial === 'NTX-2026-0001' && parsedFromJson.checksum === 'CHK-AABBCCDD',
    'parseQrVerificationInput parses structured JSON QR payloads'
  );

  const parsedFromTag = parseQrVerificationInput('DEEDWRITER: V001-000002');
  assert(
    parsedFromTag.serial === 'V001-000002',
    'parseQrVerificationInput strips DEEDWRITER:/SERIAL: prefixes'
  );

  const qrPngUrl = await generateDeedQrDataUrl('V001-000001', { size: 180, checksum: expectedVendorChk });
  assert(qrPngUrl.startsWith('data:image/png;base64,'), 'generateDeedQrDataUrl renders high-ECC PNG QR data URL');

  const qrSvgMarkup = await generateDeedQrSvg('V001-000001', { size: 180, checksum: expectedVendorChk });
  assert(qrSvgMarkup.includes('<svg') && qrSvgMarkup.includes('</svg>'), 'generateDeedQrSvg produces crisp vector SVG QR');

  // Verify existing saved Vendor Deed via full QR URL + Integrity Checksum
  const storedVendorDocs = StorageService.getAllDocumentsForAdmin({});
  if (storedVendorDocs.length > 0) {
    const firstVendorDoc = storedVendorDocs[0];
    const docChecksum = computeDeedChecksum(firstVendorDoc.serial_number, firstVendorDoc.final_rendered_text);
    const validQrPayload = buildDeedVerificationUrl(firstVendorDoc.serial_number, {
      origin: 'https://deedwriter.portal',
      checksum: docChecksum,
    });
    const verifiedVendor = StorageService.verifyDeedSerialLocal(validQrPayload);
    assert(
      verifiedVendor !== null &&
        verifiedVendor.serialNumber === firstVendorDoc.serial_number &&
        verifiedVendor.checksumMatched === true &&
        verifiedVendor.recordSource === 'vendor_deed',
      'verifyDeedSerialLocal verifies vendor deed QR URL & validates integrity checksum match'
    );

    const tamperedQrPayload = buildDeedVerificationUrl(firstVendorDoc.serial_number, {
      origin: 'https://deedwriter.portal',
      checksum: 'CHK-DEADBEEF',
    });
    const tamperedVendor = StorageService.verifyDeedSerialLocal(tamperedQrPayload);
    assert(
      tamperedVendor !== null && tamperedVendor.checksumMatched === false,
      'verifyDeedSerialLocal flags mismatched QR checksum cleanly'
    );
  }

  // Verify Paid Normal User Transaction Deed via QR URL & Transaction Number
  const normalTxs = StorageService.getNormalUserTransactions().filter(
    (t) => t.payment_status === 'Paid' && t.print_unlocked
  );
  assert(normalTxs.length > 0, 'At least one Paid Normal User transaction exists for QR verification');
  if (normalTxs.length > 0) {
    const paidTx = normalTxs[0];
    const txChk = computeDeedChecksum(paidTx.transaction_number, paidTx.rendered_text);
    const txQrUrl = buildDeedVerificationUrl(paidTx.transaction_number, {
      origin: 'https://deedwriter.portal',
      checksum: txChk,
    });
    const verifiedTx = StorageService.verifyDeedSerialLocal(txQrUrl);
    assert(
      verifiedTx !== null &&
        verifiedTx.serialNumber === paidTx.transaction_number &&
        verifiedTx.status === 'valid' &&
        verifiedTx.checksumMatched === true &&
        verifiedTx.recordSource === 'normal_transaction',
      'verifyDeedSerialLocal verifies Paid Normal User transaction QR & checksum cleanly'
    );
  }

  console.log('\n====================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('====================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runThreeInterfaceTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
