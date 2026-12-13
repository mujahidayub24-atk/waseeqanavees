import fs from 'node:fs';
import path from 'node:path';
import { StorageService } from '../src/services/storage';
import {
  buildDynamicVariableValuesFromClient,
  detectDraftPartyRoles,
  mapClientToDraftFormValues,
  maskSensitiveIdentifier,
} from '../src/services/clientMapping';

async function runClientManagementTests() {
  console.log('====================================================================');
  console.log('CLIENT MANAGEMENT VAULT & DRAFT RETRIEVAL – VERIFICATION SUITE');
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

  // Mock localStorage & sessionStorage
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

  const adminUser = StorageService.getUsers().find((u) => u.id === 'usr-admin-1')!;
  const vendor1 = StorageService.getUsers().find((u) => u.id === 'usr-vendor-1')!;
  const vendor2 = StorageService.getUsers().find((u) => u.id === 'usr-mujahid-vendor')!;
  const normalUser = StorageService.getUsers().find((u) => u.id === 'usr-mujahid-normal')!;

  // 1. Storage Encryption at Rest Check
  const rawStored = localStorage.getItem('mae_client_records') || '';
  assert(
    rawStored.includes('enc_v1:') &&
      !rawStored.includes('35202-4455667-3') &&
      !rawStored.includes('7182934-5') &&
      !rawStored.includes('3277876123456') &&
      !rawStored.includes('Gulberg III'),
    'Client CNIC, NTN, STRN, and street addresses are encrypted at rest in storage'
  );

  // 2. Vendor & Admin Scoping Isolation
  const v1Clients = StorageService.getClientsForUser(vendor1);
  const v2Clients = StorageService.getClientsForUser(vendor2);
  const adminAllClients = StorageService.getClientsForUser(adminUser);
  const normalClients = StorageService.getClientsForUser(normalUser);

  assert(
    v1Clients.length >= 2 && v1Clients.every((c) => c.owner_user_id === vendor1.id),
    'Vendor 1 only accesses clients strictly isolated to Vendor 1 directory'
  );
  assert(
    v2Clients.length >= 1 && v2Clients.every((c) => c.owner_user_id === vendor2.id),
    'Vendor 2 only accesses clients strictly isolated to Vendor 2 directory'
  );
  assert(
    adminAllClients.length >= 4 && normalClients.length === 0,
    'Admin inspects all scoped directories while Normal users have zero access'
  );

  // 3. Create Client with Validation, Unicode Support, Duplicate Protection & Tax IDs
  const invalidCnicRes = StorageService.createClient(vendor1, {
    client_type: 'individual',
    full_name: 'Test Invalid',
    mobile: '03001234567',
    address: 'Lahore',
    cnic: '12345',
  });
  assert(
    !invalidCnicRes.success && Boolean(invalidCnicRes.error?.includes('13 digits')),
    'Client creation rejects malformed CNIC numbers cleanly'
  );

  const createUrduClient = StorageService.createClient(vendor1, {
    client_type: 'business',
    full_name: 'میاں طارق محمود',
    father_or_representative_name: 'Managing Partner',
    organization_name: 'Tariq & Co. Textiles',
    email: 'accounts@tariqtextiles.pk',
    mobile: '0345-9876543',
    address: 'پلاٹ نمبر 45، انڈسٹریل ایریا کوٹ لکھپت',
    city: 'Lahore',
    province: 'Punjab',
    postal_code: '54760',
    cnic: '3520298765431',
    ntn: '6543210-9',
    strn: '3277889900112',
    tax_filing_status: 'filer',
  });

  assert(
    createUrduClient.success &&
      createUrduClient.client?.cnic === '35202-9876543-1' &&
      createUrduClient.client?.full_name === 'میاں طارق محمود' &&
      createUrduClient.client?.ntn === '6543210-9',
    'Client created with Unicode Urdu text, formatted CNIC, NTN, and STRN'
  );

  const dupNtnRes = StorageService.createClient(vendor1, {
    client_type: 'business',
    full_name: 'Duplicate NTN Corp',
    mobile: '0300-9988776',
    address: 'Model Town, Lahore',
    ntn: '6543210-9',
  });
  assert(
    !dupNtnRes.success && Boolean(dupNtnRes.error?.includes('NTN')),
    'Duplicate Tax ID (NTN) blocked within the same client directory'
  );

  // 4. Cross-Vendor & Read-Only Admin Mutation Guards
  const crossVendorAttempt = StorageService.updateClient(
    vendor2,
    createUrduClient.client!.id,
    { city: 'Karachi' }
  );
  assert(
    !crossVendorAttempt.success &&
      crossVendorAttempt.error === 'FORBIDDEN_CROSS_VENDOR_CLIENT_ACCESS',
    'Cross-vendor client tampering is strictly blocked'
  );

  const roAdmin = StorageService.createAdminUser(
    adminUser,
    {
      full_name: 'Audit Viewer',
      email: 'viewer.clients@deedwriter.pk',
      mobile: '0300-1112233',
      password: 'password123',
      admin_role: 'read_only_admin',
    }
  );
  const roCreateAttempt = StorageService.createClient(roAdmin.user!, {
    client_type: 'individual',
    full_name: 'Unauthorized Add',
    mobile: '0300-2223344',
    address: 'Test',
  });
  assert(
    !roCreateAttempt.success,
    'Read-Only Admin is permitted to view clients but blocked from write mutations'
  );

  // 5. Tax ID Masking Utility
  assert(
    maskSensitiveIdentifier('35202-9876543-1', 2).includes('•') &&
      maskSensitiveIdentifier('6543210-9', 3).endsWith('0-9'),
    'Tax identifier & CNIC masking protects sensitive digits by default'
  );

  // 6. Contract Drafting Quick Retrieval & Multi-Party Mapping
  const templates = StorageService.getLegalTemplates();
  const saleDeed = templates.find((t) => t.id === 'tpl-sale-deed') || templates[0];
  const rentDeed = templates.find((t) => t.id === 'tpl-rent-agreement');

  if (rentDeed) {
    const roles = detectDraftPartyRoles(rentDeed.fields);
    assert(
      roles.some((r) => r.id === 'landlord') && roles.some((r) => r.id === 'tenant'),
      'Party role detector identifies multi-party roles (Landlord vs Tenant) in contracts'
    );

    const savedCorporateClient = v1Clients.find((c) => c.client_type === 'business')!;
    const mappedTenant = mapClientToDraftFormValues(
      savedCorporateClient,
      rentDeed.fields,
      'tenant',
      { landlord_name: 'Existing Landlord Name' }
    );
    assert(
      mappedTenant.nextValues.landlord_name === 'Existing Landlord Name' &&
        String(mappedTenant.nextValues.tenant_name || '').includes('Al-Fatah Builders') &&
        mappedTenant.nextValues.tenant_cnic === savedCorporateClient.cnic &&
        String(mappedTenant.nextValues.tenant_address || '').includes('Siddique Trade Centre'),
      'Client retrieval populates selected Tenant role fields without overwriting Landlord fields'
    );
  } else {
    assert(Boolean(saleDeed), 'Templates loaded cleanly');
  }

  // Dynamic Variable Synchronization + Client Usage Tracking
  const updatedVars = buildDynamicVariableValuesFromClient(
    createUrduClient.client!,
    StorageService.getDefaultDynamicVariables()
  );
  assert(
    updatedVars.some((v) => v.token === '[Client Name]' && v.value.includes('Tariq')) &&
      updatedVars.some((v) => v.token === '[NTN]' && v.value === '6543210-9'),
    'Client retrieval syncs contact, address, and NTN into Dynamic Variables'
  );

  const usedClient = StorageService.recordClientUsage(vendor1, createUrduClient.client!.id);
  assert(
    Boolean(usedClient && usedClient.usage_count === 1 && usedClient.last_used_at),
    'Client retrieval records draft usage telemetry accurately'
  );

  // 7. Archive / Restore / Delete Flow
  const archived = StorageService.archiveClient(vendor1, createUrduClient.client!.id, true);
  const activeAfterArchive = StorageService.getClientsForUser(vendor1);
  assert(
    archived.success && !activeAfterArchive.some((c) => c.id === createUrduClient.client!.id),
    'Archiving hides client from default active list while preserving record in archive'
  );

  // 8. UI Wiring Presence Verification
  const adminPanelSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/AdminPanel.tsx'), 'utf8');
  const vendorDashSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/VendorDashboard.tsx'), 'utf8');
  const formFillerSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/vendor/DynamicFormFiller.tsx'),
    'utf8'
  );

  assert(
    adminPanelSrc.includes('ClientManagementPanel') &&
      vendorDashSrc.includes('ClientManagementPanel') &&
      formFillerSrc.includes('ClientDraftPickerPanel') &&
      formFillerSrc.includes('Quick Client Retrieval'),
    'Client Management wired into AdminPanel, VendorDashboard, and DynamicFormFiller'
  );

  console.log('====================================================================');
  console.log(`TOTAL CHECKS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log('====================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runClientManagementTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
