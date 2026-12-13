// Security Rule Verification Spec for DEED WRITER Firestore Rules
// Tests the "Dirty Dozen" adversarial vectors against firestore.rules expectations.

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated document read',
    operation: 'get',
    path: '/documents/doc-1',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-vendor client read',
    operation: 'get',
    path: '/clients/client-a',
    auth: { uid: 'vendor-b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket user list scraping',
    operation: 'list',
    path: '/users',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Role self-escalation to super_admin',
    operation: 'create',
    path: '/users/vendor-a',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { uid: 'vendor-a', email: 'a@example.com', fullName: 'A', role: 'super_admin', status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Vendor status self-activation',
    operation: 'update',
    path: '/users/vendor-a',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow ghost field injection on document',
    operation: 'create',
    path: '/documents/doc-1',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { id: 'doc-1', ownerUid: 'vendor-a', serialNumber: 'MAE-001', templateId: 't1', renderedText: 'ok', status: 'final', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Unverified admin email spoofing',
    operation: 'create',
    path: '/portal_config/settings',
    auth: { uid: 'spoof-uid', email: 'mujahidayub24@gmail.com', email_verified: false },
    payload: { configKey: 'settings' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Document ID poisoning',
    operation: 'create',
    path: '/documents/bad$id',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { id: 'bad$id', ownerUid: 'vendor-a' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Resource exhaustion (>200KB text)',
    operation: 'create',
    path: '/documents/doc-big',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { id: 'doc-big', ownerUid: 'vendor-a', renderedTextSize: 250000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Owner hijack on client update',
    operation: 'update',
    path: '/clients/c1',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { ownerUid: 'vendor-b' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal state bypass on renewal request',
    operation: 'update',
    path: '/renewal_requests/r1',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { status: 'approved' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Public scraping of verified_deeds collection',
    operation: 'list',
    path: '/verified_deeds',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 13,
    name: 'Vendor escalating workspace_vaults scope to admin_vault',
    operation: 'create',
    path: '/workspace_vaults/admin_vault_catalog',
    auth: { uid: 'vendor-a', email: 'a@example.com', email_verified: true },
    payload: { id: 'admin_vault_catalog', ownerUid: 'vendor-a', scope: 'admin_vault', shardKey: 'catalog', schemaVersion: 1, recordCount: 0, payload: {} },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 14,
    name: 'Cross-vendor workspace_vaults read',
    operation: 'get',
    path: '/workspace_vaults/vendor_vault_a',
    auth: { uid: 'vendor-b', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
