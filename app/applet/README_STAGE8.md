# Mujahid Ayub Enterprises – Vendor Management Portal
## Technical Architecture & Production Deployment Manual (Stage 8 Final)

**Author:** AI Studio Engineering  
**Client / Owner:** Mujahid Ayub Enterprises (`mujahidayub24@gmail.com`)  
**Version:** 8.0.0 (Production Ready)  
**Date:** November 2026  

---

## 1. System Architecture Overview

The **Mujahid Ayub Enterprises (MAE) Vendor Management Portal** is a high-security, high-performance web platform designed for multi-tenant vendor operations, bilingual (Urdu Nastaleeq / English) legal document generation, ATS/Europass/Pakistan CV creation, vendor serial quota tracking, and real-time administrative oversight.

### Tech Stack
- **Frontend Core:** React 19 / TypeScript / Vite 6
- **Styling & Theming:** Tailwind CSS v4, dynamic `ThemeProvider` (Light & Dark modes, zero hardcoded slate backgrounds)
- **Icons:** Lucide React
- **Document Engines:**
  - `docx` (v9.x) for structured DOCX resume downloads
  - `jspdf` & `html2canvas` for client-side pixel-perfect PDF rendering
  - Native browser print engine with dedicated `@media print` CSS rules
- **Backend / Database:**
  - Supabase PostgreSQL with Row Level Security (RLS)
  - Atomic sequence generator functions (`generate_next_vendor_serial`) with row-level locking (`FOR UPDATE`)
  - Client-side storage fallback & offline resiliency layer
- **Typography:**
  - Urdu: Jameel Noori Nastaleeq / Noto Nastaliq Urdu (with UTF-8 BOM encoding for Excel CSV compatibility)
  - English: Inter / Roboto / System Sans-Serif

---

## 2. Directory Structure

```
├── .env.example                  # Production & local environment template
├── BACKUP_AND_RECOVERY.md        # Disaster recovery & database maintenance manual
├── URDU_USER_MANUAL.md           # End-user & administrator Urdu user manual
├── README_STAGE8.md              # This technical engineering manual
├── supabase_schema_stage8.sql    # Complete PostgreSQL DDL with RLS & functions
├── index.html                    # Application HTML shell with Nastaleeq font imports
├── src/
│   ├── App.tsx                   # Main router & application container wrapped in ThemeProvider
│   ├── main.tsx                  # React entry point
│   ├── index.css                 # Global styling, Tailwind imports, print & RTL CSS
│   ├── context/
│   │   └── ThemeContext.tsx      # Dynamic ThemeProvider & useTheme hook (Light/Dark)
│   ├── components/
│   │   ├── Header.tsx            # Navigation, user profile, theme toggle & logout
│   │   ├── Footer.tsx            # Bilingual footer & portal credentials
│   │   ├── AdminDashboard.tsx    # Super Admin controls, approvals, package assignment, CMS
│   │   ├── VendorDashboard.tsx   # Vendor workspace, quota widgets, recent activity
│   │   ├── DocumentGenerator.tsx # Legal deed & stamp paper generator (Urdu/English)
│   │   ├── DocumentHistory.tsx   # Document registry, search, filters & reprint
│   │   ├── ReadyMadeForms.tsx    # Standardized templates with dynamic token replacement
│   │   ├── ResumeBuilder.tsx     # 3-mode CV Builder (ATS, Europass, Pakistan Normal)
│   │   ├── Reports.tsx           # Administrative analytics & UTF-8 BOM CSV exports
│   │   └── PublicHome.tsx        # Public landing page with announcements & vendor registration
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client initializer
│   │   └── resumeDocx.ts         # Multi-template DOCX document generator
│   ├── services/
│   │   └── storage.ts            # Core data service, RLS simulation, atomic sequences & quotas
│   └── types/
│       └── index.ts              # TypeScript interfaces, enums & type definitions
└── scripts/
    ├── test_stage8_audit.ts      # Comprehensive 51-point functional & security test suite
    ├── test_stage7.ts            # Stage 7 verification suite
    └── test_stage6.ts            # Stage 6 verification suite
```

---

## 3. Security Architecture & RLS Policies

### 3.1 Role-Based Access Control (RBAC)
Two primary roles are enforced across all services:
1. `super_admin`: Full administrative rights (approving vendors, modifying packages, setting legal drafts, global reports, cancelling documents).
2. `vendor`: Strictly isolated tenant rights (generating permitted documents within active package limits, managing own documents, creating CVs).

### 3.2 Tenant Data Isolation
- **Row Level Security (RLS)** is enabled on all tables (`vendors`, `vendor_packages`, `generated_documents`, `vendor_serial_trackers`, `website_content`).
- Vendors can **only read and insert their own records** (`auth.uid() = vendor_id`).
- Super Admins bypass tenant boundaries via `is_super_admin()` checks.
- Public registration creates vendor records with `status = 'pending'` and zero quota. Admins must explicitly approve them.

### 3.3 Atomic Vendor Serial Numbers (`V-XXXXX`)
- Each vendor has an isolated sequence in `vendor_serial_trackers`.
- Sequence allocation uses PostgreSQL transaction locking (`SELECT ... FOR UPDATE`):
  ```sql
  SELECT current_serial INTO v_current_serial 
  FROM vendor_serial_trackers 
  WHERE vendor_id = p_vendor_id 
  FOR UPDATE;
  ```
- **Monotonic guarantee**: Deleting or cancelling a document **never** rolls back or reuses the serial number.
- Unique composite index `(vendor_id, serial_number)` prevents any duplicate sequence even under high-concurrency racing requests.

### 3.4 Quota & Package Verification
- Document generation verifies that:
  1. Vendor status is `approved`.
  2. Package has not passed `expiry_date`.
  3. `used_documents < max_documents`.
  4. Selected category and subcategory are in the vendor's permitted package list.
- If any check fails, document generation is immediately aborted with a localized error.

### 3.5 Cancellation Safeguards
- Only `super_admin` can execute document cancellation (`cancelDocument`).
- Cancelled documents are marked `is_cancelled = true` with a timestamp and reason, but remain permanently in the audit history for fraud prevention.

---

## 4. Production Deployment Guide

### Option A: Vercel Hosting (Recommended for Frontend)

1. **Push Code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "feat: Stage 8 production release for Mujahid Ayub Enterprises"
   git branch -M main
   git remote add origin https://github.com/<owner>/mujahid-ayub-portal.git
   git push -u origin main
   ```

2. **Connect to Vercel:**
   - Go to [vercel.com](https://vercel.com) and click **"Add New Project"**.
   - Select your GitHub repository.
   - Framework Preset: **Vite**.
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Configure Environment Variables in Vercel:**
   Add the following variables under Project Settings -> Environment Variables:
   - `VITE_SUPABASE_URL`: `https://<your-project-id>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY`: `<your-supabase-public-anon-key>`
   - `PORT`: `3000`

4. **Deploy & Custom Domain:**
   - Click **Deploy**.
   - Once deployed, navigate to **Settings -> Domains**.
   - Add your custom domain (e.g., `portal.mujahidayub.com` or `maevendors.com`).
   - Configure your DNS provider with the CNAME record provided by Vercel. SSL certificate is provisioned automatically.

---

### Option B: Supabase Production Database Setup

1. **Create Supabase Project:**
   - Log in to [supabase.com](https://supabase.com).
   - Create a new project (e.g., `ma-enterprises-prod`).
   - Choose a region close to your users (e.g., `Singapore` or `Frankfurt`).
   - Note the Database Password safely.

2. **Execute DDL Schema:**
   - In Supabase Dashboard, open the **SQL Editor**.
   - Copy the entire contents of `supabase_schema_stage8.sql`.
   - Click **Run** to provision all tables, constraints, RLS policies, indexes, and triggers.

3. **Verify Super Admin Creation:**
   - Sign up the initial Super Admin account via Supabase Auth or the portal signup.
   - In SQL Editor, elevate the account role:
     ```sql
     UPDATE vendors 
     SET role = 'super_admin', status = 'approved' 
     WHERE email = 'mujahidayub24@gmail.com';
     ```

4. **Storage Bucket Configuration (Optional for Avatars/Logos):**
   - In Supabase Dashboard, go to **Storage**.
   - Create a public bucket named `vendor-assets`.
   - Set max file size to 2MB (MIME types restricted to `image/png`, `image/jpeg`, `image/webp`).

---

## 5. Automated Verification & Testing

The repository includes automated test suites covering functional workflows, concurrent serial numbers, and security permissions.

To execute the full Stage 8 audit:
```bash
npx tsx scripts/test_stage8_audit.ts
```

Expected output:
```
==================================================
STAGE 8: FULL SYSTEM & SECURITY AUDIT TEST SUITE
Mujahid Ayub Enterprises – Vendor Management Portal
==================================================
...
Audit Results: 51 Passed | 0 Failed
Status: ALL TESTS PASSED SUCCESSFULLY!
```

---

## 6. Disaster Recovery & Rollback

- For database backup scripts and step-by-step restoration, consult `BACKUP_AND_RECOVERY.md`.
- Full project codebase archives:
  - `backup_stage8_final.tar.gz` (Complete production codebase)
- In case of a bad deployment, revert the Vercel deployment to the previous immutable hash in 1 click, or re-run `pg_restore` on the Supabase database.

---

## 7. Support & Maintenance

For operational inquiries or modifications, contact Mujahid Ayub Enterprises administration at `mujahidayub24@gmail.com`.
