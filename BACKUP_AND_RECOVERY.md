# MUJAHID AYUB ENTERPRISES – DATABASE BACKUP & DISASTER RECOVERY PROTOCOL

This document outlines the standard operating procedure (SOP) for automated cloud persistence, on-demand JSON snapshots, server-side durable files, and disaster recovery for the **DEED WRITER | وثیقہ نویس (Mujahid Ayub Enterprises)** portal.

---

## 1. Live Production Data Architecture (3-Tier Persistence)

The portal maintains synchronized persistence across three layers:

1. **Cloud Firestore (Primary Shared Database)**
   - **Database ID**: `ai-studio-remixremixlegald-3dff4c80-cfb0-4bdb-8d7e-0ee19e1f1806`
   - **Sharded Workspace Vaults** (`workspace_vaults/{vaultId}`): Core records (users, deed templates, generated documents, packages, subscriptions, payments, categories, CMS content, and audit logs) are automatically sharded across vault documents (`core`, `catalog`, `documents`, `ledger`) so each document stays well under Firestore's 1 MiB document size limit.
   - **Public Portal Configuration** (`portal_config/*`): Public announcements, active service showcase metadata, and non-sensitive portal settings.
   - **Firestore Security Rules** (`firestore.rules`): Enforces Firebase Auth identity verification, Master Admin / Admin privilege checks, owner-scoped read/write boundaries, and prevents unauthorized cross-user access.

2. **Express Backend Authoritative JSON Store**
   - Stored in the server runtime directory (protected by `requirePortalAuth`, `requireAdminAuth`, and role-based checks):
     - `deedwriter-packages-catalog.json` — Server-authoritative package pricing, quotas, durations, active/archive flags, and category permissions.
     - `deedwriter-package-bookings.json` — Authenticated user package requests, approval metadata (`reviewedBy`, `reviewedAt`, `adminNotes`, `expiresAt`), and transaction references.
     - `deedwriter-qr-shops.json` — Registered QR Print station configurations and hashed/rotated agent API keys.
     - `deedwriter-qr-jobs.json` — Persistent QR Print job queue and shop token counters across server restarts.
     - `deedwriter-portal-stats.json` — Aggregated portal visitor and drafting counters.
     - `deedwriter-quick-contact.json` — Customer quick contact submissions.
     - `deedwriter-owner-auth.json` — PBKDF2-salted hash for owner admin login credentials (never stored in plaintext).
     - `deedwriter-owner-secret.key` — Server-only HMAC signing key for `HttpOnly` owner session cookies (`mae_owner_session`).

3. **In-Portal Backup & Restore Engine (Admin Panel)**
   - Located in **Admin Panel -> Backup & Settings**.
   - **Full Database JSON Export** (`StorageService.exportFullDatabaseBackup()`): Downloads a timestamped, structured JSON archive of all portal users, packages, subscriptions, payments, categories, templates, deed history, announcements, and logs.
   - **Validated JSON Restore** (`StorageService.importFullDatabaseBackup()`): Restores exported data with schema validation, deduplication, and automatic sharded re-sync to Cloud Firestore and Express `/api/packages/sync`.
   - **UTF-8 CSV Audit Exports** (**Admin Panel -> Reports & Analytics**): Generates Excel-compatible UTF-8 BOM CSV exports for Vendors Directory, Documents Archive, Package Quota Usage, and Category Demand.

---

## 2. Routine Backup Schedule

| Backup Type | Frequency | Responsible Role | Storage Location |
| :--- | :--- | :--- | :--- |
| Cloud Firestore Real-Time Sync | Continuous (on every write) | Automatic (`firebaseSync.ts`) | Google Cloud Firestore |
| Full Portal JSON Snapshot | Weekly & before major updates | Master Admin (`mujahidayub24@gmail.com`) | Encrypted Admin offline drive / Cloud Drive |
| Server Store Files (`deedwriter-*.json`) | Daily / Pre-deployment | Server Operator | Encrypted host snapshot volume |
| CSV Compliance Ledger Exports | Monthly | Admin / Auditor | Accounting & Chamber archive |

---

## 3. On-Demand Server Snapshot & Restoration

### Step 1: Snapshot Server JSON Stores
Copy all persistent JSON files (excluding `.key` secrets from unencrypted locations; back up `.key` separately in a secret manager):

```bash
mkdir -p backups/$(date +%Y%m%d_%H%M%S)
cp deedwriter-packages-catalog.json \
   deedwriter-package-bookings.json \
   deedwriter-qr-shops.json \
   deedwriter-qr-jobs.json \
   deedwriter-portal-stats.json \
   deedwriter-quick-contact.json \
   deedwriter-owner-auth.json \
   backups/$(date +%Y%m%d_%H%M%S)/
```

### Step 2: Disaster Recovery & Full Restore Procedure
1. **Verify Environment & Secrets**: Confirm `firebase-applet-config.json` and required environment variables (`.env`) are present on the target host without committing secrets to version control.
2. **Restore Server JSON Stores**: Restore the latest verified `deedwriter-*.json` files to the application root before starting `server.ts`.
3. **Deploy Firestore Rules**: Ensure `firestore.rules` is deployed to the target Firebase project.
4. **Start Application & Verify Health**:
   ```bash
   npm install
   npm run build
   npm start
   ```
5. **Restore Vault Snapshot (if Firestore data was wiped)**:
   - Sign in as Master Admin (`mujahidayub24@gmail.com`).
   - Open **Admin Panel -> Backup & Settings -> Import Backup JSON**.
   - Upload the latest verified JSON snapshot; verify user counts, package active statuses, and document serial sequence continuity.

---

## 4. Security & Secret Safeguards

1. **NEVER** commit `.env`, `deedwriter-owner-secret.key`, service account credentials, or private API keys to git repositories.
2. **Session & Auth Hardening**:
   - Owner session tokens are issued as `HttpOnly`, `SameSite` cookies (`mae_owner_session`) backed by server-side HMAC verification (`deedwriter-owner-secret.key`).
   - Print Agent API keys are redacted for non-operator users and never exposed to public/guest endpoints.
   - Owner password verification uses salted PBKDF2-SHA512 hashes stored exclusively on the server (`deedwriter-owner-auth.json`).
3. **Input Validation & XSS Protection**:
   - All server endpoints validate payloads and enforce server-side package prices/quotas/expiry checks.
   - Custom editable tax receipts pass through strict DOM sanitization on load, save, and render.
