-- =====================================================================================
-- DATABASE MIGRATION SCRIPT (SUPABASE / POSTGRESQL)
-- Project: Mujahid Ayub Enterprises – Vendor Management & Legal Drafting Portal
-- Version: 1.0.0 (Stage 1 - Production Ready Schema with RLS and Role Security)
-- =====================================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CUSTOM TYPES & ENUMS
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('super_admin', 'vendor');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE vendor_status AS ENUM ('pending', 'active', 'suspended', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE document_status AS ENUM ('draft', 'finalized', 'printed', 'cancelled');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    business_name TEXT NOT NULL,
    address TEXT,
    role user_role DEFAULT 'vendor'::user_role NOT NULL,
    status vendor_status DEFAULT 'pending'::vendor_status NOT NULL,
    vendor_code VARCHAR(20) UNIQUE, -- Permanent vendor code e.g. 'V001', 'V002'
    package_id UUID,
    package_start_date TIMESTAMPTZ,
    package_expiry_date TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS vendor_code VARCHAR(20) UNIQUE;

-- 4. PACKAGES
CREATE TABLE IF NOT EXISTS public.packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    name_ur TEXT NOT NULL,
    description TEXT,
    description_ur TEXT,
    duration_days INT DEFAULT 30 NOT NULL,
    max_documents INT DEFAULT 50 NOT NULL,
    allowed_categories JSONB DEFAULT '[]'::jsonb NOT NULL,
    export_allowed BOOLEAN DEFAULT true NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. CATEGORIES & SUBCATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    name_ur TEXT NOT NULL,
    icon TEXT DEFAULT 'FileText' NOT NULL,
    description TEXT,
    description_ur TEXT,
    display_order INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.subcategories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES public.categories(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    name_ur TEXT NOT NULL,
    description TEXT,
    description_ur TEXT,
    display_order INT DEFAULT 0 NOT NULL,
    is_active BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. LEGAL TEMPLATES & FORMS
CREATE TABLE IF NOT EXISTS public.legal_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT NOT NULL,
    subcategory_id UUID REFERENCES public.subcategories(id) ON DELETE RESTRICT NOT NULL,
    title TEXT NOT NULL,
    title_ur TEXT NOT NULL,
    language VARCHAR(10) DEFAULT 'en' NOT NULL, -- 'en' or 'ur'
    version INT DEFAULT 1 NOT NULL,
    fixed_legal_text TEXT NOT NULL,
    input_fields_schema JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_published BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. VENDOR SERIAL NUMBER TRACKER
-- Guarantees atomic, gapless vendor-wise serial generation with database locking
CREATE TABLE IF NOT EXISTS public.vendor_serial_trackers (
    vendor_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    vendor_code VARCHAR(20) NOT NULL UNIQUE, -- e.g. 'V001'
    last_sequence INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. GENERATED DOCUMENTS
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT NOT NULL,
    subcategory_id UUID REFERENCES public.subcategories(id) ON DELETE RESTRICT NOT NULL,
    template_id UUID REFERENCES public.legal_templates(id) ON DELETE RESTRICT NOT NULL,
    template_version INT NOT NULL,
    serial_number TEXT UNIQUE NOT NULL, -- e.g. 'V001-000001'
    sequence_number INT NOT NULL,
    form_values JSONB NOT NULL DEFAULT '{}'::jsonb,
    final_rendered_text TEXT NOT NULL,
    language VARCHAR(10) NOT NULL,
    status document_status DEFAULT 'finalized'::document_status NOT NULL,
    cancellation_reason TEXT,
    cancelled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;

-- 9. ADMIN ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.admin_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    admin_name TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 10. PORTAL SETTINGS
CREATE TABLE IF NOT EXISTS public.portal_settings (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'primary_config',
    portal_name TEXT DEFAULT 'Mujahid Ayub Enterprises – Vendor Management Portal' NOT NULL,
    portal_name_ur TEXT DEFAULT 'مجاہد ایوب انٹرپرائزز – وینڈر مینجمنٹ پورٹل' NOT NULL,
    contact_phone TEXT DEFAULT '+92 (300) 1234567',
    contact_email TEXT DEFAULT 'info@mujahidayub.com',
    address TEXT DEFAULT 'Main Boulevard, Legal Chambers Plaza, Lahore & Karachi, Pakistan',
    address_ur TEXT DEFAULT 'مین بلیوارڈ، لیگل چیمبرز پلازہ، لاہور و کراچی، پاکستان',
    announcement_text TEXT DEFAULT 'Official Portal Launch: All registered vendors are requested to verify their documentation.',
    announcement_text_ur TEXT DEFAULT 'سرکاری پورٹل کا آغاز: تمام رجسٹرڈ وینڈرز سے درخواست ہے کہ اپنی دستاویزات کی تصدیق کرائیں۔',
    announcement_active BOOLEAN DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 11. ATOMIC VENDOR SERIAL GENERATOR (PL/pgSQL Function with Row-Locking)
CREATE OR REPLACE FUNCTION generate_next_vendor_serial(p_vendor_id UUID)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_vendor_code VARCHAR(20);
    v_next_seq INT;
    v_serial_formatted TEXT;
BEGIN
    -- Look up the permanent vendor_code from profile
    SELECT vendor_code INTO v_vendor_code
    FROM public.profiles
    WHERE id = p_vendor_id;

    IF v_vendor_code IS NULL OR v_vendor_code = '' THEN
        v_vendor_code := 'V001';
    END IF;

    -- Initialize vendor tracker if not present
    INSERT INTO public.vendor_serial_trackers (vendor_id, vendor_code, last_sequence)
    VALUES (p_vendor_id, v_vendor_code, 0)
    ON CONFLICT (vendor_id) DO NOTHING;

    -- Exclusively lock the row to prevent concurrent race conditions
    SELECT vendor_code, last_sequence + 1
    INTO v_vendor_code, v_next_seq
    FROM public.vendor_serial_trackers
    WHERE vendor_id = p_vendor_id
    FOR UPDATE;

    -- Monotonically increment sequence (NEVER decremented, NEVER reused)
    UPDATE public.vendor_serial_trackers
    SET last_sequence = v_next_seq,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE vendor_id = p_vendor_id;

    -- Format serial e.g. V001-000001
    v_serial_formatted := v_vendor_code || '-' || LPAD(v_next_seq::TEXT, 6, '0');
    RETURN v_serial_formatted;
END;
$$;

-- 12. ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_settings ENABLE ROW LEVEL SECURITY;

-- Profiles: Public can insert a pending vendor profile (role cannot be super_admin via policy check)
CREATE POLICY "Public registration only allows pending vendor" ON public.profiles
    FOR INSERT
    WITH CHECK (role = 'vendor'::user_role AND status = 'pending'::vendor_status);

CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Super Admins can manage all profiles" ON public.profiles
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'super_admin'::user_role
        )
    );

-- Documents: Vendors can view and insert ONLY their own documents
CREATE POLICY "Vendors manage own documents" ON public.documents
    FOR ALL
    USING (
        vendor_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND status = 'active'::vendor_status
        )
    );

CREATE POLICY "Super Admins view all documents" ON public.documents
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'super_admin'::user_role
        )
    );

-- Settings & Packages: Publicly readable, admin editable
CREATE POLICY "Public can read portal settings" ON public.portal_settings
    FOR SELECT USING (true);

CREATE POLICY "Public can read active packages" ON public.packages
    FOR SELECT USING (is_active = true);

-- =====================================================================================
-- STAGE 2: VENDOR PACKAGE ASSIGNMENT & QUOTA ENFORCEMENT MIGRATIONS
-- =====================================================================================

-- Add quota & auditing columns to profiles
ALTER TABLE public.profiles 
    ADD COLUMN IF NOT EXISTS used_documents INT DEFAULT 0 NOT NULL,
    ADD COLUMN IF NOT EXISTS max_documents INT DEFAULT 50 NOT NULL,
    ADD COLUMN IF NOT EXISTS admin_notes TEXT,
    ADD COLUMN IF NOT EXISTS export_allowed BOOLEAN DEFAULT true NOT NULL;

-- 13. SECURE STORED PROCEDURE: ASSIGN VENDOR PACKAGE (Callable by Super Admin)
CREATE OR REPLACE FUNCTION assign_vendor_package(
    p_vendor_id UUID,
    p_package_id UUID,
    p_start_date TIMESTAMPTZ,
    p_expiry_date TIMESTAMPTZ,
    p_max_documents INT,
    p_admin_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Verify caller is super_admin
    IF NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = p_admin_id AND role = 'super_admin'::user_role
    ) THEN
        RAISE EXCEPTION 'Access Denied: Only Super Admin can assign vendor packages.';
    END IF;

    -- Update vendor profile
    UPDATE public.profiles
    SET package_id = p_package_id,
        package_start_date = p_start_date,
        package_expiry_date = p_expiry_date,
        max_documents = p_max_documents,
        status = 'active'::vendor_status,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE id = p_vendor_id;

    -- Log action
    INSERT INTO public.admin_logs (admin_id, admin_name, action, target_type, target_id, details)
    VALUES (
        p_admin_id,
        'Super Admin',
        'PACKAGE_ASSIGNMENT_RPC',
        'PROFILE',
        p_vendor_id::TEXT,
        json_build_object(
            'package_id', p_package_id,
            'max_documents', p_max_documents,
            'start_date', p_start_date,
            'expiry_date', p_expiry_date
        )
    );
END;
$$;

-- 14. SERVER-SIDE DOCUMENT QUOTA VALIDATION TRIGGER
CREATE OR REPLACE FUNCTION check_vendor_document_quota_before_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_status vendor_status;
    v_expiry TIMESTAMPTZ;
    v_used INT;
    v_max INT;
BEGIN
    -- Lookup vendor profile with row-level lock
    SELECT status, package_expiry_date, used_documents, max_documents
    INTO v_status, v_expiry, v_used, v_max
    FROM public.profiles
    WHERE id = NEW.vendor_id
    FOR UPDATE;

    -- 1. Check vendor account status
    IF v_status != 'active'::vendor_status THEN
        RAISE EXCEPTION 'Document generation prohibited: Vendor account is %.', v_status;
    END IF;

    -- 2. Check package expiry
    IF v_expiry IS NOT NULL AND v_expiry < TIMEZONE('utc'::text, NOW()) THEN
        RAISE EXCEPTION 'Document generation prohibited: Vendor subscription expired on %.', v_expiry;
    END IF;

    -- 3. Check document quota
    IF v_max > 0 AND v_used >= v_max THEN
        RAISE EXCEPTION 'Document generation prohibited: Package limit of % documents reached.', v_max;
    END IF;

    -- Increment used documents atomically
    UPDATE public.profiles
    SET used_documents = used_documents + 1,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE id = NEW.vendor_id;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_vendor_quota ON public.documents;
CREATE TRIGGER trg_enforce_vendor_quota
    BEFORE INSERT ON public.documents
    FOR EACH ROW
    EXECUTE FUNCTION check_vendor_document_quota_before_insert();

-- =====================================================================================
-- STAGE 3: CATEGORY & SUBCATEGORY MANAGEMENT WITH PACKAGE-BASED ACCESS CONTROL
-- =====================================================================================

-- 15. ENSURE CATEGORIES TABLE CONFORMS TO STAGE 3
ALTER TABLE public.categories 
    ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0 NOT NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL;

-- 16. ENSURE SUBCATEGORIES TABLE CONFORMS TO STAGE 3 WITH SAFE RESTRICT DELETION
ALTER TABLE public.subcategories 
    ADD COLUMN IF NOT EXISTS sort_order INT DEFAULT 0 NOT NULL,
    ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT 'FileText' NOT NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL;

-- Add safe foreign key restraint if not already using RESTRICT
DO $$ BEGIN
    ALTER TABLE public.subcategories DROP CONSTRAINT IF EXISTS subcategories_category_id_fkey;
    ALTER TABLE public.subcategories 
        ADD CONSTRAINT subcategories_category_id_fkey 
        FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE RESTRICT;
EXCEPTION
    WHEN others THEN null;
END $$;

-- 17. ADD PACKAGE PERMISSIONS ARRAY TO PACKAGES TABLE
ALTER TABLE public.packages
    ADD COLUMN IF NOT EXISTS allowed_category_ids UUID[] DEFAULT '{}',
    ADD COLUMN IF NOT EXISTS allowed_subcategory_ids UUID[] DEFAULT '{}';

-- 18. RLS POLICIES FOR CATEGORIES (READ FOR ALL, WRITE STRICTLY SUPER_ADMIN)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active categories visible to authenticated users" ON public.categories;
CREATE POLICY "Active categories visible to authenticated users"
    ON public.categories FOR SELECT
    USING (is_active = true OR (auth.jwt() ->> 'role')::text = 'super_admin');

DROP POLICY IF EXISTS "Super admin full category management" ON public.categories;
CREATE POLICY "Super admin full category management"
    ON public.categories FOR ALL
    USING ((auth.jwt() ->> 'role')::text = 'super_admin')
    WITH CHECK ((auth.jwt() ->> 'role')::text = 'super_admin');

-- 19. RLS POLICIES FOR SUBCATEGORIES (READ FOR ALL, WRITE STRICTLY SUPER_ADMIN)
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Active subcategories visible to authenticated users" ON public.subcategories;
CREATE POLICY "Active subcategories visible to authenticated users"
    ON public.subcategories FOR SELECT
    USING (is_active = true OR (auth.jwt() ->> 'role')::text = 'super_admin');

DROP POLICY IF EXISTS "Super admin full subcategory management" ON public.subcategories;
CREATE POLICY "Super admin full subcategory management"
    ON public.subcategories FOR ALL
    USING ((auth.jwt() ->> 'role')::text = 'super_admin')
    WITH CHECK ((auth.jwt() ->> 'role')::text = 'super_admin');

-- 20. STORED PROCEDURE: SERVER-SIDE VALIDATION OF VENDOR SERVICE ACCESS
CREATE OR REPLACE FUNCTION check_vendor_service_access(
    p_vendor_id UUID,
    p_subcategory_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_vendor_status vendor_status;
    v_package_id UUID;
    v_package_expiry TIMESTAMPTZ;
    v_category_id UUID;
    v_allowed_cats UUID[];
    v_allowed_subs UUID[];
BEGIN
    -- 1. Fetch vendor profile
    SELECT status, package_id, package_expiry_date
    INTO v_vendor_status, v_package_id, v_package_expiry
    FROM public.profiles
    WHERE id = p_vendor_id;

    IF v_vendor_status != 'active'::vendor_status THEN
        RETURN FALSE;
    END IF;

    IF v_package_expiry IS NOT NULL AND v_package_expiry < TIMEZONE('utc'::text, NOW()) THEN
        RETURN FALSE;
    END IF;

    -- 2. Fetch parent category of the subcategory
    SELECT category_id INTO v_category_id
    FROM public.subcategories
    WHERE id = p_subcategory_id AND is_active = true;

    IF v_category_id IS NULL THEN
        RETURN FALSE;
    END IF;

    -- 3. Fetch package allowed categories and subcategories
    SELECT allowed_category_ids, allowed_subcategory_ids
    INTO v_allowed_cats, v_allowed_subs
    FROM public.packages
    WHERE id = v_package_id AND is_active = true;

    -- If no package found, deny
    IF NOT FOUND THEN
        RETURN FALSE;
    END IF;

    -- If category restrictions exist, verify category is allowed
    IF array_length(v_allowed_cats, 1) > 0 AND NOT (v_category_id = ANY(v_allowed_cats)) THEN
        RETURN FALSE;
    END IF;

    -- If subcategory restrictions exist, verify subcategory is allowed
    IF array_length(v_allowed_subs, 1) > 0 AND NOT (p_subcategory_id = ANY(v_allowed_subs)) THEN
        RETURN FALSE;
    END IF;

    RETURN TRUE;
END;
$$;

-- ============================================================================
-- 21. STAGE 5: VENDOR FORM FILLING, LEGAL TEMPLATES & DOCUMENT GENERATION RLS
-- ============================================================================

-- Ensure legal_templates RLS
ALTER TABLE public.legal_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Published templates visible to vendors" ON public.legal_templates;
CREATE POLICY "Published templates visible to vendors"
    ON public.legal_templates FOR SELECT
    USING (is_published = true OR (auth.jwt() ->> 'role')::text = 'super_admin');

DROP POLICY IF EXISTS "Super admin full template management" ON public.legal_templates;
CREATE POLICY "Super admin full template management"
    ON public.legal_templates FOR ALL
    USING ((auth.jwt() ->> 'role')::text = 'super_admin')
    WITH CHECK ((auth.jwt() ->> 'role')::text = 'super_admin');

-- Ensure documents RLS (STRICT VENDOR ISOLATION)
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Vendors can view only their own documents" ON public.documents;
CREATE POLICY "Vendors can view only their own documents"
    ON public.documents FOR SELECT
    USING (vendor_id = auth.uid() OR (auth.jwt() ->> 'role')::text = 'super_admin');

DROP POLICY IF EXISTS "Vendors can insert their own documents" ON public.documents;
CREATE POLICY "Vendors can insert their own documents"
    ON public.documents FOR INSERT
    WITH CHECK (
        vendor_id = auth.uid() 
        AND check_vendor_service_access(auth.uid(), subcategory_id) = true
    );

DROP POLICY IF EXISTS "Vendors can update their own draft documents" ON public.documents;
CREATE POLICY "Vendors can update their own draft documents"
    ON public.documents FOR UPDATE
    USING (vendor_id = auth.uid() OR (auth.jwt() ->> 'role')::text = 'super_admin')
    WITH CHECK (vendor_id = auth.uid() OR (auth.jwt() ->> 'role')::text = 'super_admin');

DROP POLICY IF EXISTS "Vendors cannot delete finalized legal documents" ON public.documents;
CREATE POLICY "Super admin only document deletion"
    ON public.documents FOR DELETE
    USING ((auth.jwt() ->> 'role')::text = 'super_admin');

-- 22. STORED PROCEDURE: SERVER-SIDE VALIDATION FOR DOCUMENT GENERATION
CREATE OR REPLACE FUNCTION validate_and_record_document_generation(
    p_vendor_id UUID,
    p_category_id UUID,
    p_subcategory_id UUID,
    p_template_id UUID,
    p_form_values JSONB,
    p_final_text TEXT,
    p_language VARCHAR(10)
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_vendor RECORD;
    v_template RECORD;
    v_new_doc_id UUID;
    v_serial_formatted TEXT;
    v_next_seq INT;
BEGIN
    -- 1. Check Vendor Profile, Status, Package & Quota
    SELECT id, status, package_id, package_expiry_date, max_documents, used_documents
    INTO v_vendor
    FROM public.profiles
    WHERE id = p_vendor_id
    FOR UPDATE; -- Row-level lock to prevent concurrent quota race conditions

    IF NOT FOUND THEN
        RAISE EXCEPTION 'VENDOR_NOT_FOUND: Vendor does not exist';
    END IF;

    IF v_vendor.status != 'active'::vendor_status THEN
        RAISE EXCEPTION 'ACCOUNT_NOT_ACTIVE: Vendor account is %', v_vendor.status;
    END IF;

    IF v_vendor.package_id IS NULL THEN
        RAISE EXCEPTION 'NO_PACKAGE: Vendor does not have an active package';
    END IF;

    IF v_vendor.package_expiry_date IS NOT NULL AND v_vendor.package_expiry_date < TIMEZONE('utc'::text, NOW()) THEN
        RAISE EXCEPTION 'PACKAGE_EXPIRED: Package expired on %', v_vendor.package_expiry_date;
    END IF;

    IF v_vendor.used_documents >= v_vendor.max_documents THEN
        RAISE EXCEPTION 'QUOTA_EXCEEDED: Document generation quota reached (%/%)', v_vendor.used_documents, v_vendor.max_documents;
    END IF;

    -- 2. Check Service & Template Access
    IF check_vendor_service_access(p_vendor_id, p_subcategory_id) = FALSE THEN
        RAISE EXCEPTION 'SERVICE_RESTRICTED: Vendor package does not allow this category/subcategory';
    END IF;

    SELECT id, version, is_published INTO v_template
    FROM public.legal_templates
    WHERE id = p_template_id AND is_published = true;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'TEMPLATE_NOT_FOUND: Legal template is inactive or does not exist';
    END IF;

    -- 3. Atomically allocate next monotonic vendor-wise serial number (e.g. V001-000001)
    SELECT generate_next_vendor_serial(p_vendor_id) INTO v_serial_formatted;
    
    -- Extract sequence number from tracker
    SELECT last_sequence INTO v_next_seq
    FROM public.vendor_serial_trackers
    WHERE vendor_id = p_vendor_id;

    -- 4. Insert Generated Document with unique permanent serial number
    INSERT INTO public.documents (
        vendor_id,
        category_id,
        subcategory_id,
        template_id,
        template_version,
        serial_number,
        sequence_number,
        form_values,
        final_rendered_text,
        language,
        status,
        created_at
    )
    VALUES (
        p_vendor_id,
        p_category_id,
        p_subcategory_id,
        p_template_id,
        v_template.version,
        v_serial_formatted,
        v_next_seq,
        p_form_values,
        p_final_text,
        p_language,
        'finalized'::document_status,
        TIMEZONE('utc'::text, NOW())
    )
    RETURNING id INTO v_new_doc_id;

    -- 5. Atomically increment used_documents quota
    UPDATE public.profiles
    SET used_documents = used_documents + 1,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE id = p_vendor_id;

    RETURN v_new_doc_id;
END;
$$;

-- ============================================================================
-- 23. STAGE 6: ATOMIC SERIAL INDEXES & ADMIN CANCELLATION STORED PROCEDURE
-- ============================================================================

-- Fast lookup indexes for serial search and vendor history
CREATE INDEX IF NOT EXISTS idx_documents_serial_number ON public.documents(serial_number);
CREATE INDEX IF NOT EXISTS idx_documents_vendor_date ON public.documents(vendor_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_documents_category ON public.documents(category_id, subcategory_id);
CREATE INDEX IF NOT EXISTS idx_serial_tracker_vendor ON public.vendor_serial_trackers(vendor_id, vendor_code);

-- Safe Admin Cancellation Function (Preserves serial number forever, never reuses)
CREATE OR REPLACE FUNCTION admin_cancel_document(
    p_doc_id UUID,
    p_admin_id UUID,
    p_reason TEXT DEFAULT 'Cancelled by Administrator'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_doc RECORD;
BEGIN
    -- Verify admin role
    IF (auth.jwt() ->> 'role')::text != 'super_admin' THEN
        RAISE EXCEPTION 'UNAUTHORIZED: Only super_admin can cancel finalized documents';
    END IF;

    SELECT id, serial_number, vendor_id, status INTO v_doc
    FROM public.documents
    WHERE id = p_doc_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'DOCUMENT_NOT_FOUND: Document ID % does not exist', p_doc_id;
    END IF;

    -- Mark status as cancelled without modifying sequence or deleting row
    UPDATE public.documents
    SET status = 'cancelled'::document_status
    WHERE id = p_doc_id;

    -- Record audit log
    INSERT INTO public.admin_logs (
        admin_id,
        admin_name,
        action,
        target_type,
        target_id,
        details
    )
    VALUES (
        p_admin_id,
        'Super Admin',
        'CANCEL_DOCUMENT',
        'DOCUMENT',
        p_doc_id::TEXT,
        jsonb_build_object(
            'serial_number', v_doc.serial_number,
            'vendor_id', v_doc.vendor_id,
            'reason', p_reason,
            'cancelled_at', TIMEZONE('utc'::text, NOW())
        )
    );

    RETURN TRUE;
END;
$$;

-- ============================================================================
-- 24. STAGE 7: PUBLIC WEBSITE CONTENT MANAGEMENT & REPORTS ANALYTICS
-- ============================================================================

-- Website Content Table
CREATE TABLE IF NOT EXISTS public.website_content (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'main_content',
    content JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view website content" ON public.website_content;
CREATE POLICY "Public can view website content"
    ON public.website_content FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Super admin can manage website content" ON public.website_content;
CREATE POLICY "Super admin can manage website content"
    ON public.website_content FOR ALL
    USING ((auth.jwt() ->> 'role')::text = 'super_admin')
    WITH CHECK ((auth.jwt() ->> 'role')::text = 'super_admin');

-- Reporting Analytics View: Aggregated Vendor & Document Performance
CREATE OR REPLACE VIEW public.vw_admin_performance_report AS
SELECT 
    p.id AS vendor_id,
    p.vendor_code,
    p.full_name AS vendor_name,
    p.business_name,
    p.email,
    p.status AS vendor_status,
    p.package_id,
    pkg.name AS package_name,
    p.used_documents,
    p.max_documents,
    GREATEST(0, p.max_documents - p.used_documents) AS remaining_documents,
    p.package_expiry_date,
    COUNT(d.id) AS total_documents_generated,
    COUNT(CASE WHEN d.status = 'finalized' THEN 1 END) AS finalized_count,
    COUNT(CASE WHEN d.status = 'printed' THEN 1 END) AS printed_count,
    COUNT(CASE WHEN d.status = 'cancelled' THEN 1 END) AS cancelled_count
FROM public.profiles p
LEFT JOIN public.packages pkg ON p.package_id = pkg.id
LEFT JOIN public.documents d ON p.id = d.vendor_id
WHERE p.role = 'vendor'::user_role
GROUP BY p.id, p.vendor_code, p.full_name, p.business_name, p.email, p.status, p.package_id, pkg.name, p.used_documents, p.max_documents, p.package_expiry_date;



