# Firestore Security Specification — DEED WRITER (وثیقہ نویس)

## 1. Data Invariants
1. **Default Deny**: Every unmatched path is denied (`allow read, write: if false`).
2. **Identity Integrity**: Every vendor-owned record (`documents`, `clients`, `renewal_requests`, `verified_deeds`) must carry `ownerUid == request.auth.uid` on creation (unless created by an `isAdmin()`), and `ownerUid` + `createdAt` are immutable after creation.
3. **Privilege Escalation Prevention**: Self-registering users in `/users/{userId}` can only create `role: 'vendor'` or `'normal'` with `status: 'pending'` (never `super_admin`, `admin_user`, or `active`).
4. **PII Isolation**: `/users/{userId}` and `/clients/{clientId}` are strictly unreadable by other non-admin users. Public QR verification uses `/verified_deeds/{serialId}` which contains zero client PII (`cnic`, `mobile`, `address` are forbidden) and only allows single-document `get` (never `list`).
5. **Email Verification & Admin Bootstrap**: All standard authenticated writes require `request.auth.token.email_verified == true`. Master admin bootstrap recognizes `/admins/$(request.auth.uid)` or verified `mujahidayub24@gmail.com`.
6. **Strict Schema & Size Enforcements**: Every string has explicit `.size()` bounds; document IDs match `^[a-zA-Z0-9_\-]+$`; `hasOnly` prevents shadow/ghost fields.
7. **Temporal Integrity**: `createdAt` on create and `updatedAt` on update must match `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Document Read**: `GET /documents/doc-1` with `auth == null` -> `PERMISSION_DENIED`.
2. **Cross-Vendor Client Read**: Vendor B (`uid-b`) reads `/clients/client-a` owned by `uid-a` -> `PERMISSION_DENIED`.
3. **Blanket User List Scraping**: Vendor A runs `LIST /users` -> `PERMISSION_DENIED`.
4. **Role Self-Escalation**: User creates `/users/{uid}` with `role: "super_admin"` -> `PERMISSION_DENIED`.
5. **Status Self-Activation**: User updates `/users/{uid}` changing `status: "active"` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Vendor creates `/documents/doc-1` with extra ghost field `isVerified: true` -> `PERMISSION_DENIED`.
7. **Email Spoof (Unverified)**: User signs in with `email: "mujahidayub24@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED` on admin write.
8. **ID Poisoning**: Creating `/documents/bad$id..1500chars` -> `PERMISSION_DENIED` via `isValidId()`.
9. **Resource Poisoning**: Creating `/documents/doc-1` with `renderedText` > 200KB -> `PERMISSION_DENIED`.
10. **Owner Hijack Update**: Updating `/clients/c1` to change `ownerUid` -> `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Vendor updates `/renewal_requests/r1` from `rejected` back to `approved` -> `PERMISSION_DENIED`.
12. **Public Deed List Scraping**: Anonymous user runs `LIST /verified_deeds` -> `PERMISSION_DENIED` (only `get` by exact serial ID allowed).
13. **Vault Scope Escalation**: Non-admin vendor creates `/workspace_vaults/admin_vault_catalog` with `scope: "admin_vault"` -> `PERMISSION_DENIED`.
14. **Cross-Vendor Vault Read**: Vendor B (`uid-b`) reads `/workspace_vaults/vendor_vault_a` owned by `uid-a` -> `PERMISSION_DENIED`.

