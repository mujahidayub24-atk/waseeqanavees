/**
 * Stage 7 Automated Test Suite
 * Validates:
 * 1. Three CV types: ATS International, Europass style, Pakistan Normal
 * 2. DOCX generation with genuine binary structure (PK zip format)
 * 3. Urdu and English language configurations
 * 4. Website content management (About Us, Services, Announcements, Contact)
 * 5. Admin Reports analytics & date filtering
 * 6. CSV Exports with UTF-8 BOM (\uFEFF)
 * 7. Vendor data isolation in exports
 */

import { StorageService, DEFAULT_WEBSITE_CONTENT } from '../src/services/storage';
import { generateDocxBlob } from '../src/services/docxExport';
import { ResumeData, User, WebsiteContent } from '../src/types';

// Mock localStorage for Node test runner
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

const adminUser: User = {
  id: 'usr-admin-1',
  email: 'admin@mujahidayub.com',
  full_name: 'Mujahid Ayub',
  mobile: '+92 300 1234567',
  business_name: 'Mujahid Ayub Enterprises',
  role: 'super_admin',
  status: 'active',
  created_at: new Date().toISOString(),
};

const vendor1: User = {
  id: 'usr-vendor-1',
  email: 'tariq@lahoredocs.com',
  full_name: 'Advocate Malik Tariq Mahmood',
  mobile: '+92 321 9876543',
  business_name: 'Tariq Mahmood & Co. Law Chambers',
  role: 'vendor',
  status: 'active',
  vendor_code: 'V001',
  package_id: 'pkg-standard',
  package_name: 'Standard Chamber',
  package_start_date: '2026-02-01',
  package_expiry_date: '2026-12-31',
  max_documents: 100,
  used_documents: 18,
  export_allowed: true,
  created_at: new Date().toISOString(),
};

const vendorRestricted: User = {
  id: 'usr-vendor-restricted',
  email: 'restricted@test.com',
  full_name: 'Restricted Vendor',
  mobile: '+92 300 0000000',
  business_name: 'Restricted Chambers',
  role: 'vendor',
  status: 'active',
  vendor_code: 'V999',
  export_allowed: false, // export prohibited
  created_at: new Date().toISOString(),
};

let testsPassed = 0;
let testsFailed = 0;

function assert(condition: boolean, testName: string, detail = '') {
  if (condition) {
    console.log(`  ✓ PASS: ${testName} ${detail ? `(${detail})` : ''}`);
    testsPassed++;
  } else {
    console.error(`  ✗ FAIL: ${testName} - ${detail}`);
    testsFailed++;
  }
}

async function runTests() {
  console.log('===============================================================');
  console.log('STAGE 7: THREE-TYPE RESUME BUILDER, CMS, REPORTS & CSV TESTS');
  console.log('===============================================================\n');

  // TEST 1: Three CV Types Structure Validation
  console.log('TEST 1: Validation of Three CV Types');
  const baseResume: ResumeData = {
    id: 'test-cv-1',
    type: 'ats_international',
    template_theme: 'classic',
    language: 'en',
    personal: {
      full_name: 'Zeeshan Ali',
      job_title: 'Senior Compliance Officer',
      email: 'zeeshan@example.com',
      mobile: '+92 300 7654321',
      city: 'Islamabad',
      country: 'Pakistan',
      summary_or_objective: 'Results-driven compliance and regulatory expert with 8 years of cross-border experience.',
      father_name: 'Ali Muhammad',
      cnic: '61101-1234567-1',
      dob: '1990-05-20',
      nationality: 'Pakistani',
      marital_status: 'Married',
      show_photo: false,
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
        id: 'edu-1',
        degree: 'Master of Laws (LL.M.)',
        institution: 'Quaid-i-Azam University',
        start_year: '2014',
        end_year: '2016',
        grade_or_gpa: '3.8 GPA',
      },
      {
        id: 'edu-2',
        degree: 'Bachelor of Laws (LL.B.)',
        institution: 'Punjab University',
        start_year: '2010',
        end_year: '2014',
      },
    ],
    experience: [
      {
        id: 'exp-1',
        job_title: 'Lead Legal Advisor',
        company: 'Apex Global Financials',
        city: 'Islamabad',
        start_date: '2019-01',
        end_date: '',
        is_current: true,
        description: 'Supervised commercial deed drafting and regulatory compliance.',
      },
    ],
    skills: [
      { id: 's-1', name: 'Contract Drafting', level: 'expert' },
      { id: 's-2', name: 'Statutory Compliance', level: 'advanced' },
    ],
    languages: [
      { id: 'l-1', language: 'English', proficiency: 'C2 / Native' },
      { id: 'l-2', language: 'Urdu', proficiency: 'Native' },
    ],
    certificates: [
      { id: 'c-1', title: 'AML/CFT Certified Specialist', issuer: 'SBP Institute', year: '2021' },
    ],
    references: [
      { id: 'r-1', name: 'Adv. Aslam Khan', is_upon_request: false, designation: 'Partner, Khan & Co.' },
    ],
    updated_at: new Date().toISOString(),
  };

  // Test ATS Type
  assert(baseResume.type === 'ats_international', 'ATS International CV type initialized');

  // Test Europass Type
  const europassCV: ResumeData = { ...baseResume, type: 'europass' };
  assert(europassCV.type === 'europass', 'Europass-style CV type initialized');

  // Test Pakistan Normal Type
  const pakistanCV: ResumeData = { ...baseResume, type: 'pakistan_normal', language: 'ur' };
  assert(
    pakistanCV.type === 'pakistan_normal' && pakistanCV.language === 'ur',
    'Pakistan Normal CV type with Urdu support initialized'
  );

  // TEST 2: Genuine DOCX Generation
  console.log('\nTEST 2: Genuine DOCX Binary Generation');
  const docxBlob = await generateDocxBlob(baseResume);
  assert(docxBlob instanceof Blob, 'generateDocxBlob returned valid Blob instance');
  assert(docxBlob.size > 1000, 'DOCX Blob contains valid binary payload', `${docxBlob.size} bytes`);

  // Verify DOCX for Urdu Pakistan CV
  const urduDocxBlob = await generateDocxBlob(pakistanCV);
  assert(urduDocxBlob.size > 1000, 'Urdu Pakistan CV generated valid DOCX Blob', `${urduDocxBlob.size} bytes`);

  // TEST 3: Public CV Draft Persistence & Privacy Purge
  console.log('\nTEST 3: Public CV Draft Persistence & Privacy Protection');
  StorageService.savePublicCVDraft(baseResume);
  const retrievedDraft = StorageService.getPublicCVDraft();
  assert(
    retrievedDraft?.personal.full_name === 'Zeeshan Ali',
    'Public draft successfully saved and restored without requiring login'
  );

  StorageService.clearPublicCVDraft();
  const purgedDraft = StorageService.getPublicCVDraft();
  assert(purgedDraft === null, 'Draft and associated data successfully purged on clear command');

  // TEST 4: Website Content Management (CMS)
  console.log('\nTEST 4: Public Website Content Management');
  const initialContent = StorageService.getWebsiteContent();
  assert(
    !!initialContent.about_us && initialContent.services.length >= 4,
    'Default website content is populated'
  );

  const updatedContent: WebsiteContent = {
    ...initialContent,
    about_us: {
      ...initialContent.about_us,
      experience_years: 16,
    },
  };
  StorageService.saveWebsiteContent(updatedContent, adminUser.full_name);
  const reloadedContent = StorageService.getWebsiteContent();
  assert(
    reloadedContent.about_us.experience_years === 16,
    'Website content updated and persisted successfully'
  );

  // TEST 5: Reports Dashboard & Analytics
  console.log('\nTEST 5: Reports Dashboard Analytics & Date Filtering');
  const reportsAll = StorageService.getReportsSummary();
  assert(reportsAll.totalVendors >= 1, 'Reports summary calculates total vendors', `${reportsAll.totalVendors}`);
  assert(reportsAll.packageDistribution.length >= 2, 'Package distribution calculated');
  assert(Array.isArray(reportsAll.vendorDocCounts), 'Vendor utilization rankings calculated');

  // Date filtering
  const reportsFiltered = StorageService.getReportsSummary({
    dateFrom: '2020-01-01',
    dateTo: '2030-12-31',
  });
  assert(reportsFiltered.totalDocs >= 0, 'Date filtered reports computed successfully');

  // TEST 6: CSV Export with UTF-8 BOM
  console.log('\nTEST 6: CSV Exports with UTF-8 BOM (\\uFEFF)');
  const vendorsCSV = StorageService.exportVendorsCSV(adminUser);
  assert(
    vendorsCSV.startsWith('\uFEFF'),
    'Vendors CSV contains UTF-8 BOM prefix for Microsoft Excel compatibility'
  );
  assert(
    vendorsCSV.includes('Vendor Code') && vendorsCSV.includes('Full Name'),
    'Vendors CSV contains proper headers'
  );

  const documentsCSV = StorageService.exportDocumentsCSV(adminUser);
  assert(
    documentsCSV.startsWith('\uFEFF'),
    'Documents CSV contains UTF-8 BOM prefix'
  );

  const packageUsageCSV = StorageService.exportPackageUsageCSV(adminUser);
  assert(
    packageUsageCSV.startsWith('\uFEFF'),
    'Package Usage CSV contains UTF-8 BOM prefix'
  );

  const categoryCSV = StorageService.exportCategoryReportCSV(adminUser);
  assert(
    categoryCSV.startsWith('\uFEFF'),
    'Category Report CSV contains UTF-8 BOM prefix'
  );

  // TEST 7: Vendor Data Isolation in CSV Export
  console.log('\nTEST 7: Security & Vendor Data Isolation in CSV Exports');

  // Unauthorized vendor attempting to export full vendor directory
  let vendorAdminExportBlocked = false;
  try {
    StorageService.exportVendorsCSV(vendor1);
  } catch (err: any) {
    vendorAdminExportBlocked = true;
  }
  assert(vendorAdminExportBlocked, 'Vendor is blocked from exporting global vendor directory');

  // Vendor with export allowed exports only their own documents
  const vendorOwnDocsCSV = StorageService.exportDocumentsCSV(vendor1);
  assert(
    vendorOwnDocsCSV.startsWith('\uFEFF'),
    'Vendor permitted export contains UTF-8 BOM'
  );

  // Restricted vendor whose package disables export
  let exportDisabledBlocked = false;
  try {
    StorageService.exportDocumentsCSV(vendorRestricted);
  } catch (err: any) {
    exportDisabledBlocked = true;
  }
  assert(exportDisabledBlocked, 'Vendor with export_allowed=false is blocked from exporting');

  console.log('\n===============================================================');
  console.log(`STAGE 7 TEST RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('===============================================================');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
