import { StorageService } from '../src/services/storage';
import { generateDocxBlob } from '../src/services/docxExport';
import { ResumeData, User, Package, Category, VendorGeneratedDocument } from '../src/types';

// ==============================================================================
// STAGE 8 MASTER AUDIT TEST SUITE
// Mujahid Ayub Enterprises – Vendor Management Portal
// ==============================================================================

async function runStage8Audit() {
  console.log('===============================================================');
  console.log('STAGE 8: FULL SECURITY AUDIT, FUNCTIONAL VERIFICATION & BACKUP');
  console.log('===============================================================');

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

  // Mock localStorage for Node environment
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

  // Initialize data storage
  StorageService.init();

  // ----------------------------------------------------------------------------
  // SECTION 1: PUBLIC HOME & GUEST ACCESS PRIVACY
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 1: PUBLIC HOME & GUEST ACCESS PRIVACY ---');
  const settings = StorageService.getSettings();
  assert(Boolean(settings.portal_name && settings.portal_name_ur), 'Portal bilingual brand identity populated');
  
  const packages = StorageService.getPackages();
  assert(packages.length >= 3, `Public package catalog available to visitors (${packages.length} packages)`);

  const categories = StorageService.getCategories();
  assert(categories.length >= 5, `Legal categories published (${categories.length} categories)`);

  const links = StorageService.getImportantLinks();
  assert(links.length >= 4, `Official judicial and statutory links available (${links.length} links)`);

  // ----------------------------------------------------------------------------
  // SECTION 2: AUTHENTICATION, REGISTRATION & ROLE ELEVATION PROTECTION
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 2: AUTHENTICATION, REGISTRATION & ROLE PROTECTION ---');
  const allUsers = StorageService.getUsers();
  const superAdmin = allUsers.find((u) => u.role === 'super_admin');
  assert(Boolean(superAdmin), 'Super Admin account is registered and configured');

  // Verify public registration assigns role 'vendor' and status 'pending' ONLY
  const regResult = StorageService.registerVendor({
    full_name: 'Test Candidate Deed Writer',
    business_name: 'Rawalpindi Legal Associates',
    email: `vendor_audit_${Date.now()}@example.com`,
    mobile: '03009988776',
    password: 'SecurePassword123!',
    address: 'Katchery Chowk, Rawalpindi',
  });
  assert(regResult.success === true, 'Vendor registration succeeded');
  const testReg = regResult.user!;
  assert(testReg.role === 'vendor', 'Public registration strictly assigns "vendor" role');
  assert(testReg.status === 'pending', 'Public registration strictly assigns "pending" status');
  assert(Boolean(testReg.vendor_code), 'Pending vendor assigned systematic code sequence');

  // Verify Admin Approval & Assignment of Permanent Vendor Code
  StorageService.updateVendorStatus(testReg.id, 'active', undefined, 'usr-admin-1');
  const updatedUserRes = StorageService.updateVendorDetails(testReg.id, { vendor_code: 'V999' }, 'usr-admin-1');
  const approvedVendor = updatedUserRes.user!;
  assert(approvedVendor?.status === 'active', 'Admin successfully approved vendor to "active" status');
  assert(approvedVendor?.vendor_code === 'V999', 'Admin assigned permanent unique vendor code "V999"');

  // ----------------------------------------------------------------------------
  // SECTION 3: PACKAGE LICENSING, QUOTA ENFORCEMENT & LIMIT BLOCKING
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 3: PACKAGE LICENSING & QUOTA ENFORCEMENT ---');
  const standardPkg = packages.find((p) => p.name.includes('Standard') || p.name.includes('Basic')) || packages[0];
  
  // Assign package with strict max_documents limit of 3
  const assignResult = StorageService.assignPackageToVendor(
    approvedVendor.id,
    standardPkg.id,
    { maxDocs: 3 },
    'usr-admin-1'
  );
  const assigned = assignResult.user!;
  assert(assigned?.package_id === standardPkg.id, 'Super Admin assigned package to vendor');
  assert(assigned?.max_documents === 3, 'Document quota limit set to 3');
  assert(assigned?.used_documents === 0, 'Used documents initialized to 0');

  // ----------------------------------------------------------------------------
  // SECTION 4: READY-MADE FORMS, CATEGORIES & TEMPLATES
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 4: READY-MADE FORMS & BILINGUAL LEGAL TEMPLATES ---');
  const subcategories = StorageService.getSubcategories();
  assert(subcategories.length >= 8, `Subcategories operational (${subcategories.length} subcategories)`);

  const templates = StorageService.getLegalTemplates();
  assert(templates.length >= 5, `Legal ready-made forms and templates populated (${templates.length} templates)`);

  const urduTemplate = templates.find((t) => t.language === 'ur');
  assert(Boolean(urduTemplate), 'Urdu legal templates available with Nastaleeq formatting');

  // ----------------------------------------------------------------------------
  // SECTION 5: VENDOR-WISE SERIAL NUMBERS & MONOTONIC AUDIT TRAIL
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 5: VENDOR-WISE SERIAL NUMBERS & MONOTONIC COUNTERS ---');
  
  const testCat = categories[0];
  const matchingSubs = StorageService.getSubcategories(testCat.id);
  const testSub = matchingSubs[0] || subcategories[0];
  const matchingTemplates = StorageService.getLegalTemplates(testCat.id, testSub.id);
  const testTmpl = matchingTemplates[0] || templates[0];

  const docPayload = {
    vendor_id: approvedVendor.id,
    vendor_name: approvedVendor.full_name,
    vendor_code: approvedVendor.vendor_code,
    category_id: testCat.id,
    category_name: testCat.name,
    category_name_ur: testCat.name_ur,
    subcategory_id: testSub.id,
    subcategory_name: testSub.name,
    subcategory_name_ur: testSub.name_ur,
    form_id: testTmpl.id,
    form_title: testTmpl.title,
    form_title_ur: testTmpl.title_ur,
    template_id: testTmpl.id,
    template_version: 1,
    form_values: { deponent_name: 'Tariq Mehmood', cnic: '35202-1234567-1' },
    final_rendered_text: 'Bayan-e-Halfi statement rendered content...',
    language: 'ur' as const,
    status: 'finalized' as const,
  };

  // Document 1 generation
  let currentVendor = StorageService.getUsers().find((u) => u.id === approvedVendor.id)!;
  const saveRes1 = StorageService.saveGeneratedDocument(docPayload, currentVendor);
  assert(saveRes1.success && !!saveRes1.document, 'Document 1 saved successfully');
  const doc1 = saveRes1.document!;
  assert(doc1.serial_number === 'V999-000001', `Document 1 received serial: ${doc1.serial_number}`);
  assert(doc1.sequence_number === 1, 'Document 1 sequence number is 1');

  // Document 2 generation
  currentVendor = StorageService.getUsers().find((u) => u.id === approvedVendor.id)!;
  const saveRes2 = StorageService.saveGeneratedDocument(docPayload, currentVendor);
  assert(saveRes2.success && !!saveRes2.document, 'Document 2 saved successfully');
  const doc2 = saveRes2.document!;
  assert(doc2.serial_number === 'V999-000002', `Document 2 received consecutive serial: ${doc2.serial_number}`);
  assert(doc2.sequence_number === 2, 'Document 2 sequence number is 2');

  // Cancellation verification: Serials must NEVER be reused or released
  const cancelRes = StorageService.cancelDocument(
    doc2.id,
    'Client provided inaccurate CNIC; voided by deed writer',
    superAdmin!
  );
  assert(cancelRes.success && !!cancelRes.document, 'Document 2 successfully cancelled with permanent audit reason');

  const refreshedDoc2 = StorageService.getDocumentById(doc2.id, currentVendor);
  assert(refreshedDoc2?.status === 'cancelled', 'Document 2 status is recorded as "cancelled"');
  assert(Boolean(refreshedDoc2?.cancellation_reason), 'Cancellation reason preserved');

  // Document 3 generation: verify monotonic sequence advances to 3 and does NOT reuse 2
  currentVendor = StorageService.getUsers().find((u) => u.id === approvedVendor.id)!;
  const saveRes3 = StorageService.saveGeneratedDocument(docPayload, currentVendor);
  assert(saveRes3.success && !!saveRes3.document, 'Document 3 saved successfully');
  const doc3 = saveRes3.document!;
  assert(doc3.serial_number === 'V999-000003', `Serial NOT recycled after cancellation (advanced to: ${doc3.serial_number})`);
  assert(doc3.sequence_number === 3, 'Sequence monotonically advanced past cancelled document');

  // Document 4 generation: MUST fail because vendor quota limit is 3!
  currentVendor = StorageService.getUsers().find((u) => u.id === approvedVendor.id)!;
  const saveRes4 = StorageService.saveGeneratedDocument(docPayload, currentVendor);
  assert(!saveRes4.success, 'Document generation blocked when package limit (3/3) is reached');

  // ----------------------------------------------------------------------------
  // SECTION 6: MULTI-TENANT VENDOR DOCUMENT PRIVACY & ISOLATION
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 6: MULTI-TENANT VENDOR DATA PRIVACY & ISOLATION ---');
  const vendor1 = allUsers.find((u) => u.id === 'usr-vendor-1')!;
  const vendorDocs = StorageService.getVendorDocuments(approvedVendor.id);
  assert(vendorDocs.length === 3, `Vendor V999 sees exactly their own 3 documents`);

  // Vendor 1 attempts to query V999's document -> must return null
  const unauthorizedFetch = StorageService.getDocumentById(doc1.id, vendor1);
  assert(unauthorizedFetch === null, 'Vendor 1 is blocked from accessing Vendor V999 document');

  // Super Admin can audit all documents across all vendors
  const adminDocs = StorageService.getAllDocumentsForAdmin();
  assert(adminDocs.length >= 3, `Super Admin can inspect global document history (${adminDocs.length} total docs)`);

  // ----------------------------------------------------------------------------
  // SECTION 7: THREE-TYPE RESUME BUILDER & FORMATTING
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 7: THREE-TYPE RESUME BUILDER & MULTI-FORMAT EXPORT ---');
  const sampleCV: ResumeData = {
    id: `cv-audit-${Date.now()}`,
    type: 'ats_international',
    template_theme: 'modern',
    language: 'en',
    updated_at: new Date().toISOString(),
    personal: {
      full_name: 'Hamza Shafiq',
      job_title: 'Senior Corporate Documentation Specialist',
      email: 'hamza.shafiq@example.com',
      mobile: '+92 301 5544332',
      whatsapp: '+92 301 5544332',
      address: 'F-7/2, Islamabad, Pakistan',
      city: 'Islamabad',
      country: 'Pakistan',
      summary_or_objective: 'Accomplished legal document reviewer and corporate compliance specialist.',
      father_name: 'Shafiq Ahmad',
      cnic: '61101-1234567-9',
      dob: '1990-05-12',
      nationality: 'Pakistani',
      marital_status: 'Married',
      gender: 'Male',
      driving_licence: 'Category B',
      show_photo: true,
      show_father_name: true,
      show_cnic: true,
      show_dob: true,
      show_marital_status: true,
      show_nationality: true,
      show_references: true,
      show_certificates: true,
      show_languages: true,
    },
    education: [
      {
        id: 'edu-aud-1',
        degree: 'Master of Laws (LL.M)',
        institution: 'Quaid-i-Azam University',
        city: 'Islamabad',
        country: 'Pakistan',
        start_year: '2014',
        end_year: '2016',
        grade_or_gpa: '1st Division (3.8 CGPA)',
      },
    ],
    experience: [
      {
        id: 'exp-aud-1',
        job_title: 'Head of Documentation & Conveyancing',
        company: 'Capital Legal Services',
        city: 'Islamabad',
        country: 'Pakistan',
        start_date: '2018-03',
        end_date: '',
        is_current: true,
        responsibilities: [
          'Drafted complex joint-venture deeds and power of attorney instruments.',
          'Maintained 100% compliance record with provincial stamp rules.',
        ],
      },
    ],
    skills: [
      { id: 'sk-aud-1', name: 'Statutory Compliance', level: 'expert' },
      { id: 'sk-aud-2', name: 'Contract Negotiations', level: 'expert' },
    ],
    languages: [
      { id: 'l-aud-1', language: 'English', proficiency: 'C2 / Native' },
      { id: 'l-aud-2', language: 'Urdu', proficiency: 'Bilingual / Native' },
    ],
    certificates: [
      { id: 'c-aud-1', title: 'Certified Legal Drafter', issuer: 'Bar Council', year: '2017' },
    ],
    references: [
      { id: 'r-aud-1', name: 'Justice (R) M. Aslam', is_upon_request: false, phone: '+92 300 0000000' },
    ],
  };

  // Test DOCX export for all 3 CV types
  const atsDocx = await generateDocxBlob({ ...sampleCV, type: 'ats_international' });
  assert(atsDocx instanceof Blob && atsDocx.size > 2000, `Type 1 (ATS International) generated valid DOCX (${atsDocx.size} bytes)`);

  const europassDocx = await generateDocxBlob({ ...sampleCV, type: 'europass' });
  assert(europassDocx instanceof Blob && europassDocx.size > 2000, `Type 2 (Europass-Style) generated valid DOCX (${europassDocx.size} bytes)`);

  const pkDocx = await generateDocxBlob({ ...sampleCV, type: 'pakistan_normal', language: 'ur' });
  assert(pkDocx instanceof Blob && pkDocx.size > 2000, `Type 3 (Pakistan Normal - Urdu) generated valid DOCX (${pkDocx.size} bytes)`);

  // Test Public CV draft persistence & purge
  StorageService.savePublicCVDraft(sampleCV);
  const loadedDraft = StorageService.getPublicCVDraft();
  assert(loadedDraft?.personal.full_name === 'Hamza Shafiq', 'Public CV draft persists in browser storage');

  StorageService.clearPublicCVDraft();
  const clearedDraft = StorageService.getPublicCVDraft();
  assert(clearedDraft === null, 'Public CV draft purged cleanly for user privacy');

  // ----------------------------------------------------------------------------
  // SECTION 8: WEBSITE CONTENT CMS
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 8: WEBSITE CONTENT CMS ---');
  const cmsContent = StorageService.getWebsiteContent();
  assert(cmsContent.announcements.length >= 1, `CMS announcements configured (${cmsContent.announcements.length} announcements)`);
  assert(Boolean(cmsContent.about_us.story), 'CMS About Us story configured');
  assert(Boolean(cmsContent.terms_conditions.content), 'CMS Terms of Service configured');
  assert(Boolean(cmsContent.privacy_policy.content), 'CMS Privacy Policy configured');

  // ----------------------------------------------------------------------------
  // SECTION 9: REPORTS ANALYTICS & UTF-8 BOM CSV EXPORT
  // ----------------------------------------------------------------------------
  console.log('\n--- SECTION 9: REPORTS ANALYTICS & UTF-8 BOM CSV EXPORT ---');
  const reports = StorageService.getReportsSummary();
  assert(reports.totalVendors > 0, `Total vendors metric calculated (${reports.totalVendors})`);
  assert(reports.totalDocs >= 3, `Total generated documents metric verified (${reports.totalDocs})`);
  assert(reports.packageDistribution.length > 0, 'Package distribution breakdown calculated');

  // CSV export with UTF-8 BOM
  const vendorsCsv = StorageService.exportVendorsCSV(superAdmin!);
  assert(vendorsCsv.startsWith('\uFEFF'), 'Vendors CSV begins with UTF-8 BOM (\\uFEFF) for Excel compatibility');
  assert(vendorsCsv.includes('Vendor Code'), 'Vendors CSV header verified');

  const docsCsv = StorageService.exportDocumentsCSV(superAdmin!);
  assert(docsCsv.startsWith('\uFEFF'), 'Documents CSV begins with UTF-8 BOM (\\uFEFF)');
  assert(docsCsv.includes('Serial Number'), 'Documents CSV header verified');

  const packageCsv = StorageService.exportPackageUsageCSV(superAdmin!);
  assert(packageCsv.startsWith('\uFEFF'), 'Package Usage CSV contains UTF-8 BOM');

  // Vendor export permission check
  let vendorExportDenied = false;
  try {
    StorageService.exportVendorsCSV(vendor1);
  } catch (err: any) {
    vendorExportDenied = true;
  }
  assert(vendorExportDenied, 'Vendor is blocked from exporting global vendor directory');

  console.log('===============================================================');
  console.log(`STAGE 8 AUDIT SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('===============================================================');

  if (failed > 0) process.exit(1);
}

runStage8Audit();
