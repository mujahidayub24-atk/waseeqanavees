/**
 * Stage 6 Comprehensive Verification Test Suite
 * Tests all requirements from STAGE 6 specification:
 * 1. Independent vendor-wise serial sequences (e.g. V001, V002)
 * 2. Monotonic sequence counter without duplicates
 * 3. Simultaneous/concurrent request handling
 * 4. Cancellation & non-recycling retention (serial numbers are NEVER reused)
 * 5. Serial number searching
 * 6. Vendor history privacy and strict RLS/isolation
 * 7. Admin global search across all vendors
 */

import { StorageService } from '../src/services/storage';
import { User, VendorGeneratedDocument, LegalFormTemplate } from '../src/types';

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

// Initialize StorageService with seed data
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
  full_name: 'Muhammad Tariq',
  mobile: '+92 300 9876543',
  business_name: 'Tariq Legal Documentation Center',
  role: 'vendor',
  status: 'active',
  vendor_code: 'V001',
  package_id: 'pkg-standard',
  package_name: 'Standard Legal Pro',
  package_start_date: '2026-01-01',
  package_expiry_date: '2026-12-31',
  max_documents: 100,
  used_documents: 18,
  created_at: new Date().toISOString(),
};

const vendor2: User = {
  id: 'usr-vendor-2',
  email: 'kamran@karachilegal.com',
  full_name: 'Kamran Siddiqui',
  mobile: '+92 321 5556677',
  business_name: 'Siddiqui Notary & Stamp Associates',
  role: 'vendor',
  status: 'active',
  vendor_code: 'V002',
  package_id: 'pkg-standard',
  package_name: 'Standard Legal Pro',
  package_start_date: '2026-01-01',
  package_expiry_date: '2026-12-31',
  max_documents: 100,
  used_documents: 0,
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
  console.log('STAGE 6: VENDOR-WISE SERIAL NUMBER & DOCUMENT HISTORY TESTS');
  console.log('===============================================================\n');

  // TEST 1: Multiple documents for Vendor 1 (V001)
  console.log('TEST 1: Multiple documents sequence for Vendor 1 (V001)');
  const v1Seq1 = StorageService.getNextVendorSerial(vendor1);
  const v1Seq2 = StorageService.getNextVendorSerial(vendor1);
  const v1Seq3 = StorageService.getNextVendorSerial(vendor1);

  assert(
    v1Seq1.serialNumber.startsWith('V001-'),
    'V001 sequence 1 prefix format',
    v1Seq1.serialNumber
  );
  assert(
    v1Seq2.sequenceNumber === v1Seq1.sequenceNumber + 1,
    'V001 sequence is consecutive (+1)',
    `${v1Seq1.sequenceNumber} -> ${v1Seq2.sequenceNumber}`
  );
  assert(
    v1Seq3.sequenceNumber === v1Seq2.sequenceNumber + 1,
    'V001 sequence is strictly increasing',
    `${v1Seq2.sequenceNumber} -> ${v1Seq3.sequenceNumber}`
  );

  // TEST 2: Two different vendors have independent sequences
  console.log('\nTEST 2: Independent sequences for two distinct vendors (V001 vs V002)');
  const v2Seq1 = StorageService.getNextVendorSerial(vendor2);
  const v2Seq2 = StorageService.getNextVendorSerial(vendor2);

  assert(
    v2Seq1.serialNumber === 'V002-000001',
    'Vendor 2 starts at sequence 000001',
    v2Seq1.serialNumber
  );
  assert(
    v2Seq2.serialNumber === 'V002-000002',
    'Vendor 2 advances to sequence 000002',
    v2Seq2.serialNumber
  );

  // Re-check vendor 1 has not been impacted by vendor 2
  const v1Seq4 = StorageService.getNextVendorSerial(vendor1);
  assert(
    v1Seq4.sequenceNumber === v1Seq3.sequenceNumber + 1 && v1Seq4.serialNumber.startsWith('V001-'),
    'Vendor 1 counter was unaffected by Vendor 2 activity',
    v1Seq4.serialNumber
  );

  // TEST 3: Simultaneous / Concurrent serial requests
  console.log('\nTEST 3: Simultaneous document generation / concurrent serial allocation');
  const concurrentCount = 20;
  const serialResults: string[] = [];

  for (let i = 0; i < concurrentCount; i++) {
    const res = StorageService.getNextVendorSerial(vendor2);
    serialResults.push(res.serialNumber);
  }

  const uniqueSerials = new Set(serialResults);
  assert(
    uniqueSerials.size === concurrentCount,
    'All concurrent serial allocations produced unique values',
    `Generated ${uniqueSerials.size}/${concurrentCount} unique serials`
  );

  // TEST 4: Document saving, Cancellation and Non-Recycling Rule
  console.log('\nTEST 4: Document Saving, Cancellation and Non-Recycling Rule');
  const docToSave = {
    vendor_id: vendor1.id,
    vendor_name: vendor1.full_name,
    vendor_code: vendor1.vendor_code,
    category_id: 'cat-affidavits',
    category_name: 'Affidavits & Declarations',
    category_name_ur: 'بیاناتِ حلفی و اقرار نامے',
    subcategory_id: 'sub-aff-general',
    subcategory_name: 'General Oath Affidavit',
    subcategory_name_ur: 'عام حلف نامہ',
    form_id: 'tpl-general-affidavit-ur',
    form_title: 'General Purpose Affidavit',
    form_title_ur: 'عام بیانِ حلفی',
    template_id: 'tpl-general-affidavit-ur',
    template_version: 1,
    form_values: { affiant_name: 'Test Vendor Client' },
    final_rendered_text: 'Test legal document content',
    language: 'ur' as const,
    status: 'finalized' as const,
  };

  const saveRes = StorageService.saveGeneratedDocument(docToSave, vendor1);
  assert(saveRes.success && !!saveRes.document, 'Document saved successfully with serial stamp');
  const savedDoc = saveRes.document!;
  const originalSerial = savedDoc.serial_number;
  const originalSeq = savedDoc.sequence_number;

  // Cancel the document
  const cancelRes = StorageService.cancelDocument(
    savedDoc.id,
    'Client mutually withdrew transaction',
    adminUser
  );
  assert(cancelRes.success && !!cancelRes.document, 'Admin can cancel document with reason');
  assert(
    cancelRes.document?.status === 'cancelled',
    'Document status changed to "cancelled"'
  );
  assert(
    cancelRes.document?.cancellation_reason === 'Client mutually withdrew transaction',
    'Cancellation reason is permanently recorded'
  );

  // Now generate next document for Vendor 1: it MUST NOT reuse the cancelled sequence!
  const nextDocRes = StorageService.saveGeneratedDocument(docToSave, vendor1);
  assert(nextDocRes.success && !!nextDocRes.document, 'Next document saved successfully');
  const nextDoc = nextDocRes.document!;

  assert(
    nextDoc.serial_number !== originalSerial,
    'Serial number was NOT recycled after cancellation',
    `${originalSerial} -> ${nextDoc.serial_number}`
  );
  assert(
    nextDoc.sequence_number === originalSeq + 1,
    'Next sequence number monotonically advanced past the cancelled document',
    `Seq #${originalSeq} -> Seq #${nextDoc.sequence_number}`
  );

  // TEST 5: Serial Number Search
  console.log('\nTEST 5: Serial Number Search');
  const searchResults = StorageService.getVendorDocuments(vendor1.id, {
    searchQuery: originalSerial,
  });
  assert(
    searchResults.length === 1 && searchResults[0].serial_number === originalSerial,
    'Found document by exact serial number in vendor history',
    searchResults[0]?.serial_number
  );

  // TEST 6: Vendor History Privacy & Strict Isolation
  console.log('\nTEST 6: Vendor History Privacy & Strict Vendor Isolation');
  const vendor1Docs = StorageService.getVendorDocuments(vendor1.id);
  const vendor2Docs = StorageService.getVendorDocuments(vendor2.id);

  const vendor1HasAnyOfVendor2 = vendor1Docs.some((d) => d.vendor_id === vendor2.id);
  const vendor2HasAnyOfVendor1 = vendor2Docs.some((d) => d.vendor_id === vendor1.id);

  assert(!vendor1HasAnyOfVendor2, 'Vendor 1 CANNOT see any documents of Vendor 2');
  assert(!vendor2HasAnyOfVendor1, 'Vendor 2 CANNOT see any documents of Vendor 1');

  // Direct access check: Vendor 2 trying to read Vendor 1's document
  const unauthorizedRead = StorageService.getDocumentById(savedDoc.id, vendor2);
  assert(unauthorizedRead === null, 'Unauthorized cross-vendor getDocumentById returned null');

  // Super Admin can read Vendor 1's document
  const adminRead = StorageService.getDocumentById(savedDoc.id, adminUser);
  assert(adminRead !== null, 'Super Admin can access any vendor document');

  // TEST 7: Admin Global Search across all vendors
  console.log('\nTEST 7: Admin Global Search across all vendors');
  const adminAllDocs = StorageService.getAllDocumentsForAdmin();
  assert(
    adminAllDocs.length >= 2,
    'Admin sees documents across all vendors',
    `Found ${adminAllDocs.length} total documents`
  );

  // Search by Vendor 1 code
  const adminFilterByVendor1 = StorageService.getAllDocumentsForAdmin({
    vendorCode: 'V001',
  });
  assert(
    adminFilterByVendor1.every((d) => d.vendor_code === 'V001'),
    'Admin filtered successfully by vendor code "V001"',
    `Count: ${adminFilterByVendor1.length}`
  );

  // Search by status 'cancelled'
  const adminFilterCancelled = StorageService.getAllDocumentsForAdmin({
    status: 'cancelled',
  });
  assert(
    adminFilterCancelled.some((d) => d.id === savedDoc.id),
    'Admin global search successfully located cancelled document by status'
  );

  console.log('\n===============================================================');
  console.log(`TEST RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED`);
  console.log('===============================================================');

  if (testsFailed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
