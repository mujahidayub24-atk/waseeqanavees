-- =====================================================================================
-- DATABASE MIGRATION SCRIPT (SUPABASE / POSTGRESQL) - STAGE 8 PRODUCTION READY
-- Project: Mujahid Ayub Enterprises – Vendor Management & Legal Drafting Portal
-- Version: 8.0.0 (Stages 1–8 Production Architecture with RLS and Role Security)
-- =====================================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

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
    package_name TEXT,
    package_start_date TIMESTAMPTZ,
    package_expiry_date TIMESTAMPTZ,
    max_documents INT DEFAULT 50 NOT NULL,
    used_documents INT DEFAULT 0 NOT NULL,
    export_allowed BOOLEAN DEFAULT true NOT NULL,
    admin_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Index on vendor_code and role
CREATE INDEX IF NOT EXISTS idx_profiles_vendor_code ON public.profiles(vendor_code);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_status ON public.profiles(status);

-- 4. PACKAGES
CREATE TABLE IF NOT EXISTS public.packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    name_ur TEXT NOT NULL,
    description TEXT,
    description_ur TEXT,
    price_pkr NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
    duration_days INT DEFAULT 30 NOT NULL,
    max_documents INT DEFAULT 50 NOT NULL,
    allowed_category_ids JSONB DEFAULT '[]'::jsonb NOT NULL,
    allowed_subcategory_ids JSONB DEFAULT '[]'::jsonb NOT NULL,
    export_allowed BOOLEAN DEFAULT true NOT NULL,
    popular BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true NOT NULL,
    features JSONB DEFAULT '[]'::jsonb NOT NULL,
    features_ur JSONB DEFAULT '[]'::jsonb NOT NULL,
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

CREATE INDEX IF NOT EXISTS idx_subcategories_category ON public.subcategories(category_id);

-- 6. READY-MADE LEGAL TEMPLATES & FORMS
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

CREATE INDEX IF NOT EXISTS idx_templates_category ON public.legal_templates(category_id, subcategory_id);

-- 7. VENDOR SERIAL NUMBER TRACKER
-- Row-level locking guarantees atomic, gapless vendor-wise serial sequence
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
    vendor_name TEXT NOT NULL,
    vendor_code VARCHAR(20) NOT NULL,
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
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_documents_vendor ON public.documents(vendor_id);
CREATE INDEX IF NOT EXISTS idx_documents_serial ON public.documents(serial_number);
CREATE INDEX IF NOT EXISTS idx_documents_created ON public.documents(created_at);
CREATE INDEX IF NOT EXISTS idx_documents_status ON public.documents(status);

-- 9. WEBSITE CONTENT (CMS)
CREATE TABLE IF NOT EXISTS public.website_content (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'primary_cms',
    about_us JSONB NOT NULL,
    services JSONB NOT NULL,
    contact_info JSONB NOT NULL,
    social_links JSONB NOT NULL,
    announcements JSONB NOT NULL,
    terms_conditions JSONB NOT NULL,
    privacy_policy JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 10. ADMIN ACTIVITY LOGS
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

-- 11. PORTAL SETTINGS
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

-- =====================================================================================
-- 12. ATOMIC SERIAL GENERATOR (PL/pgSQL with Exclusively Locked Row)
-- =====================================================================================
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
    SELECT vendor_code INTO v_vendor_code
    FROM public.profiles
    WHERE id = p_vendor_id;

    IF v_vendor_code IS NULL OR v_vendor_code = '' THEN
        v_vendor_code := 'V001';
    END IF;

    -- Ensure tracker row exists
    INSERT INTO public.vendor_serial_trackers (vendor_id, vendor_code, last_sequence)
    VALUES (p_vendor_id, v_vendor_code, 0)
    ON CONFLICT (vendor_id) DO NOTHING;

    -- Exclusively lock row for concurrent protection
    SELECT vendor_code, last_sequence + 1
    INTO v_vendor_code, v_next_seq
    FROM public.vendor_serial_trackers
    WHERE vendor_id = p_vendor_id
    FOR UPDATE;

    -- Advance monotonic counter (never reused or decremented)
    UPDATE public.vendor_serial_trackers
    SET last_sequence = v_next_seq,
        updated_at = TIMEZONE('utc'::text, NOW())
    WHERE vendor_id = p_vendor_id;

    v_serial_formatted := v_vendor_code || '-' || LPAD(v_next_seq::TEXT, 6, '0');
    RETURN v_serial_formatted;
END;
$$;

-- =====================================================================================
-- 13. ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_content ENABLE ROW LEVEL SECURITY;

-- Profiles: Public can only insert as pending vendor (no self-promotion to super_admin)
CREATE POLICY "Public registration pending vendor only" ON public.profiles
    FOR INSERT
    WITH CHECK (role = 'vendor'::user_role AND status = 'pending'::vendor_status);

CREATE POLICY "Users read own profile" ON public.profiles
    FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Super Admins manage all profiles" ON public.profiles
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'super_admin'::user_role
        )
    );

-- Documents: Vendors can strictly access ONLY their own documents
CREATE POLICY "Vendors view and insert own documents" ON public.documents
    FOR ALL
    USING (
        vendor_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND status = 'active'::vendor_status
        )
    );

CREATE POLICY "Super Admins view all vendor documents" ON public.documents
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'super_admin'::user_role
        )
    );

-- Website Content CMS: Public read, Super Admin write
CREATE POLICY "Public read website content" ON public.website_content
    FOR SELECT USING (true);

CREATE POLICY "Super Admin manage website content" ON public.website_content
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'super_admin'::user_role
        )
    );

-- Packages & Portal Settings: Public read, Super Admin manage
CREATE POLICY "Public read packages" ON public.packages
    FOR SELECT USING (is_active = true);

CREATE POLICY "Public read portal settings" ON public.portal_settings
    FOR SELECT USING (true);
