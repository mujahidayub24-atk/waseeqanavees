-- =====================================================================================
-- DATABASE MIGRATION SCRIPT (SUPABASE / POSTGRESQL) - STAGE 10 COMPLETE ADMIN PORTAL
-- Project: DEED WRITER | وثیقہ نویس (Mujahid Ayub Enterprises)
-- Strictly Additive Migration: Zero DROP statements, preserves all existing rows & tables.
-- =====================================================================================

-- 1. EXTEND USER ROLE ENUM & CREATE STAGE 10 RBAC / WORKFLOW ENUMS
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'admin_user';

DO $$ BEGIN
    CREATE TYPE admin_role_type AS ENUM (
        'master_admin',
        'vendor_manager',
        'package_manager',
        'deed_manager',
        'finance_manager',
        'read_only_admin'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE template_workflow_status AS ENUM (
        'draft',
        'in_review',
        'approved',
        'published',
        'archived'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. ADDITIVE ADMIN RBAC & SECURITY COLUMNS ON PROFILES
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admin_role admin_role_type;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS admin_permissions JSONB DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;

-- Ensure existing Super Admin rows carry master_admin metadata
UPDATE public.profiles
SET admin_role = 'master_admin'::admin_role_type,
    is_active = true
WHERE role = 'super_admin'::user_role AND admin_role IS NULL;

-- 3. ADDITIVE ARCHIVE COLUMN ON PACKAGES
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS is_archived BOOLEAN DEFAULT false NOT NULL;

-- 4. ADDITIVE WORKFLOW, COMPOSER & GRANULAR PERMISSION COLUMNS ON LEGAL TEMPLATES
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS workflow_status template_workflow_status DEFAULT 'published'::template_workflow_status NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS form_instances JSONB DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS allowed_package_ids JSONB DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS allowed_vendor_ids JSONB DEFAULT '[]'::jsonb NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS allow_pdf_download BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS allow_print BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS allow_saved_documents BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS review_notes TEXT;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS submitted_by TEXT;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS approved_by TEXT;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS published_by TEXT;
ALTER TABLE public.legal_templates ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ;

-- 5. PRE-BUILT FORMS LIBRARY (REUSABLE PARTY & ASSET MODULES)
CREATE TABLE IF NOT EXISTS public.pre_built_forms (
    id VARCHAR(80) PRIMARY KEY,
    code VARCHAR(60) UNIQUE NOT NULL,
    title TEXT NOT NULL,
    title_ur TEXT NOT NULL,
    description TEXT,
    description_ur TEXT,
    icon VARCHAR(50) DEFAULT 'Users',
    repeatable BOOLEAN DEFAULT true NOT NULL,
    default_repeat_label TEXT,
    default_repeat_label_ur TEXT,
    fields JSONB DEFAULT '[]'::jsonb NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    is_system BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pre_built_forms_active ON public.pre_built_forms(is_active);

-- 6. LEGAL TEMPLATE VERSIONING & PUBLISHING WORKFLOW HISTORY
CREATE TABLE IF NOT EXISTS public.legal_template_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id TEXT NOT NULL,
    version INT NOT NULL DEFAULT 1,
    workflow_status template_workflow_status DEFAULT 'draft'::template_workflow_status NOT NULL,
    title TEXT NOT NULL,
    title_ur TEXT NOT NULL,
    description TEXT,
    description_ur TEXT,
    category_id TEXT NOT NULL,
    subcategory_id TEXT NOT NULL,
    language VARCHAR(5) DEFAULT 'ur' NOT NULL,
    fixed_legal_text TEXT NOT NULL,
    fields JSONB DEFAULT '[]'::jsonb NOT NULL,
    form_instances JSONB DEFAULT '[]'::jsonb NOT NULL,
    allowed_package_ids JSONB DEFAULT '[]'::jsonb NOT NULL,
    allowed_vendor_ids JSONB DEFAULT '[]'::jsonb NOT NULL,
    allow_pdf_download BOOLEAN DEFAULT true NOT NULL,
    allow_print BOOLEAN DEFAULT true NOT NULL,
    allow_saved_documents BOOLEAN DEFAULT true NOT NULL,
    change_summary TEXT,
    review_notes TEXT,
    created_by TEXT NOT NULL,
    submitted_by TEXT,
    submitted_at TIMESTAMPTZ,
    approved_by TEXT,
    approved_at TIMESTAMPTZ,
    published_by TEXT,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_tpl_versions_tpl_id ON public.legal_template_versions(template_id, version DESC);
CREATE INDEX IF NOT EXISTS idx_tpl_versions_status ON public.legal_template_versions(workflow_status);

-- Enforce at most one live published snapshot per template_id in version history
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_published_version_per_template
    ON public.legal_template_versions(template_id)
    WHERE workflow_status = 'published';

-- 7. EXTENDED PORTAL SETTINGS (7 ADMIN SETTINGS SUBSECTIONS)
CREATE TABLE IF NOT EXISTS public.portal_settings_extended (
    id VARCHAR(60) PRIMARY KEY DEFAULT 'primary_portal_settings',
    general JSONB DEFAULT '{}'::jsonb NOT NULL,
    appearance JSONB DEFAULT '{}'::jsonb NOT NULL,
    document_defaults JSONB DEFAULT '{}'::jsonb NOT NULL,
    registration JSONB DEFAULT '{}'::jsonb NOT NULL,
    subscription_rules JSONB DEFAULT '{}'::jsonb NOT NULL,
    notifications_prefs JSONB DEFAULT '{}'::jsonb NOT NULL,
    security JSONB DEFAULT '{}'::jsonb NOT NULL,
    updated_by TEXT,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. ROW LEVEL SECURITY (RLS) FOR STAGE 10 TABLES & RBAC ADMIN ACCESS
ALTER TABLE public.pre_built_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_template_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_settings_extended ENABLE ROW LEVEL SECURITY;

-- Public/Vendors can read active pre-built forms metadata if needed; only Admins modify
CREATE POLICY "Admins read pre_built_forms" ON public.pre_built_forms
    FOR SELECT USING (
        is_active = true
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('super_admin'::user_role, 'admin_user'::user_role) AND is_active = true
        )
    );

CREATE POLICY "Master and Deed Admins manage pre_built_forms" ON public.pre_built_forms
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
              AND is_active = true
              AND (
                  role = 'super_admin'::user_role
                  OR (role = 'admin_user'::user_role AND admin_role IN ('master_admin'::admin_role_type, 'deed_manager'::admin_role_type))
              )
        )
    );

CREATE POLICY "Admins read template versions" ON public.legal_template_versions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('super_admin'::user_role, 'admin_user'::user_role) AND is_active = true
        )
    );

CREATE POLICY "Master and Deed Admins manage template versions" ON public.legal_template_versions
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
              AND is_active = true
              AND (
                  role = 'super_admin'::user_role
                  OR (role = 'admin_user'::user_role AND admin_role IN ('master_admin'::admin_role_type, 'deed_manager'::admin_role_type))
              )
        )
    );

CREATE POLICY "Master Admins manage extended settings" ON public.portal_settings_extended
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid()
              AND is_active = true
              AND (role = 'super_admin'::user_role OR admin_role = 'master_admin'::admin_role_type)
        )
    );
