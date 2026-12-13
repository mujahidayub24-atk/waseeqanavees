-- =====================================================================================
-- DATABASE MIGRATION SCRIPT (SUPABASE / POSTGRESQL) - STAGE 9 SUBSCRIPTIONS & VENDOR SYSTEM
-- Project: DEED WRITER | وثیقہ نویس (Mujahid Ayub Enterprises)
-- Strictly Additive Migration: Zero DROP statements, preserves all existing rows & tables.
-- =====================================================================================

-- 1. EXTEND EXISTING ENUMS & CREATE STAGE 9 ENUMS
ALTER TYPE public.vendor_status ADD VALUE IF NOT EXISTS 'deactivated';

DO $$ BEGIN
    CREATE TYPE package_status AS ENUM ('active', 'expiring_soon', 'expired', 'none');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE package_tier_type AS ENUM ('basic', 'standard', 'premium', 'custom');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE duration_type AS ENUM ('monthly', 'quarterly', 'six_monthly', 'yearly', 'custom');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_status AS ENUM ('Pending', 'Partial', 'Paid', 'Refunded');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE payment_method AS ENUM ('Cash', 'Bank Transfer', 'JazzCash', 'Easypaisa', 'Online', 'Cheque', 'Other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE renewal_request_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. ADDITIVE COLUMNS ON PROFILES (SEPARATING ACCOUNT STATUS & PACKAGE STATUS)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cnic VARCHAR(20);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS package_status package_status DEFAULT 'none'::package_status;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS current_subscription_id UUID;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS payment_status payment_status DEFAULT 'Pending'::payment_status;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS allow_pdf_download BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS allow_print BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS allow_saved_documents BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS status_reason TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS approved_by TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS restored_at TIMESTAMPTZ;

-- Duplicate prevention indexes for Email (case-insensitive) and normalized Mobile digits
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_email_lower_unique
    ON public.profiles (LOWER(TRIM(email)));

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_mobile_digits_unique
    ON public.profiles ((REGEXP_REPLACE(mobile, '\D', '', 'g')))
    WHERE mobile IS NOT NULL AND TRIM(mobile) <> '';

-- 3. ADDITIVE COLUMNS ON PACKAGES
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS tier_type package_tier_type DEFAULT 'custom'::package_tier_type;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS duration_type duration_type DEFAULT 'monthly'::duration_type;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS end_date DATE;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS allow_pdf_download BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS allow_print BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS allow_saved_documents BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS allow_clause_library BOOLEAN DEFAULT true NOT NULL;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS allowed_template_ids JSONB DEFAULT '[]'::jsonb NOT NULL;

-- 4. VENDOR SUBSCRIPTIONS (IMMUTABLE PACKAGE ASSIGNMENT & RENEWAL HISTORY)
CREATE TABLE IF NOT EXISTS public.vendor_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    vendor_name TEXT NOT NULL,
    vendor_code VARCHAR(20),
    package_id UUID REFERENCES public.packages(id) ON DELETE RESTRICT NOT NULL,
    package_name TEXT NOT NULL,
    package_name_ur TEXT,
    duration_type duration_type DEFAULT 'monthly'::duration_type NOT NULL,
    duration_days INT DEFAULT 30 NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_documents INT DEFAULT 50 NOT NULL,
    used_documents_at_end INT DEFAULT 0,
    original_price NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    discount_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    final_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    status VARCHAR(20) DEFAULT 'active' NOT NULL, -- 'active' | 'expired' | 'superseded' | 'cancelled'
    action_type VARCHAR(20) DEFAULT 'assignment' NOT NULL, -- 'assignment' | 'renewal' | 'seed'
    renewal_request_id UUID,
    renewal_date DATE,
    admin_notes TEXT,
    assigned_by TEXT NOT NULL,
    allow_pdf_download BOOLEAN DEFAULT true NOT NULL,
    allow_print BOOLEAN DEFAULT true NOT NULL,
    allow_saved_documents BOOLEAN DEFAULT true NOT NULL,
    export_allowed BOOLEAN DEFAULT true NOT NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vendor_subs_vendor ON public.vendor_subscriptions(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_subs_status ON public.vendor_subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_vendor_subs_end_date ON public.vendor_subscriptions(end_date);

-- Enforce max ONE active subscription per vendor at the database level
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_subscription_per_vendor
    ON public.vendor_subscriptions(vendor_id)
    WHERE status = 'active';

-- 5. PAYMENT RECORDS LEDGER
CREATE TABLE IF NOT EXISTS public.payment_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES public.vendor_subscriptions(id) ON DELETE RESTRICT NOT NULL,
    vendor_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT NOT NULL,
    vendor_name TEXT NOT NULL,
    vendor_code VARCHAR(20),
    package_id UUID REFERENCES public.packages(id) ON DELETE RESTRICT NOT NULL,
    package_name TEXT NOT NULL,
    original_price NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    discount_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    final_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    paid_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    remaining_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    payment_method payment_method DEFAULT 'Cash'::payment_method NOT NULL,
    transaction_reference TEXT,
    payment_date DATE,
    payment_status payment_status DEFAULT 'Pending'::payment_status NOT NULL,
    renewal_date DATE,
    admin_notes TEXT,
    confirmed_by TEXT,
    confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payment_records_vendor ON public.payment_records(vendor_id);
CREATE INDEX IF NOT EXISTS idx_payment_records_status ON public.payment_records(payment_status);

-- 6. VENDOR RENEWAL REQUESTS
CREATE TABLE IF NOT EXISTS public.renewal_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    vendor_name TEXT NOT NULL,
    vendor_code VARCHAR(20),
    current_package_id UUID,
    current_package_name TEXT,
    current_expiry_date DATE,
    requested_package_id UUID REFERENCES public.packages(id) ON DELETE RESTRICT NOT NULL,
    requested_package_name TEXT NOT NULL,
    requested_duration_type duration_type DEFAULT 'monthly'::duration_type NOT NULL,
    requested_duration_days INT DEFAULT 30 NOT NULL,
    quoted_price NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    payment_method payment_method DEFAULT 'Bank Transfer'::payment_method,
    transaction_reference TEXT,
    vendor_notes TEXT,
    status renewal_request_status DEFAULT 'pending'::renewal_request_status NOT NULL,
    admin_notes TEXT,
    reviewed_by TEXT,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_renewal_requests_vendor ON public.renewal_requests(vendor_id);
CREATE INDEX IF NOT EXISTS idx_renewal_requests_status ON public.renewal_requests(status);

-- 7. VENDOR ACCOUNT STATUS AUDIT HISTORY
CREATE TABLE IF NOT EXISTS public.vendor_status_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vendor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    previous_status vendor_status NOT NULL,
    new_status vendor_status NOT NULL,
    reason TEXT NOT NULL,
    changed_by TEXT NOT NULL,
    changed_by_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    changed_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vendor_status_history_vendor ON public.vendor_status_history(vendor_id);

-- 8. IN-PORTAL NOTIFICATIONS & EMAIL CONFIGURATION
CREATE TABLE IF NOT EXISTS public.portal_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_role user_role NOT NULL,
    recipient_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title_en TEXT NOT NULL,
    title_ur TEXT NOT NULL,
    message_en TEXT NOT NULL,
    message_ur TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false NOT NULL,
    email_sent BOOLEAN DEFAULT false NOT NULL,
    dedupe_key TEXT UNIQUE,
    related_vendor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_portal_notifications_user ON public.portal_notifications(recipient_user_id, recipient_role);

CREATE TABLE IF NOT EXISTS public.email_notification_config (
    id VARCHAR(50) PRIMARY KEY DEFAULT 'primary_email_cfg',
    is_configured BOOLEAN DEFAULT false NOT NULL,
    enabled BOOLEAN DEFAULT false NOT NULL,
    provider TEXT,
    from_email TEXT,
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 9. ROW LEVEL SECURITY (RLS) FOR STAGE 9 TABLES
ALTER TABLE public.vendor_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.renewal_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_notification_config ENABLE ROW LEVEL SECURITY;

-- Vendors read ONLY their own subscriptions, payments, renewals, status history, and notifications
CREATE POLICY "Vendors read own subscriptions" ON public.vendor_subscriptions
    FOR SELECT USING (vendor_id = auth.uid());

CREATE POLICY "Super Admins manage subscriptions" ON public.vendor_subscriptions
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'::user_role)
    );

CREATE POLICY "Vendors read own payments" ON public.payment_records
    FOR SELECT USING (vendor_id = auth.uid());

CREATE POLICY "Super Admins manage payments" ON public.payment_records
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'::user_role)
    );

CREATE POLICY "Vendors read & insert own renewal requests" ON public.renewal_requests
    FOR SELECT USING (vendor_id = auth.uid());

CREATE POLICY "Vendors create pending renewal requests" ON public.renewal_requests
    FOR INSERT WITH CHECK (vendor_id = auth.uid() AND status = 'pending'::renewal_request_status);

CREATE POLICY "Super Admins manage renewal requests" ON public.renewal_requests
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'::user_role)
    );

CREATE POLICY "Vendors read own status history" ON public.vendor_status_history
    FOR SELECT USING (vendor_id = auth.uid());

CREATE POLICY "Super Admins manage status history" ON public.vendor_status_history
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'::user_role)
    );

CREATE POLICY "Users read own notifications" ON public.portal_notifications
    FOR SELECT USING (
        recipient_user_id = auth.uid()
        OR (
            recipient_role = 'super_admin'::user_role
            AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'::user_role)
        )
    );

CREATE POLICY "Super Admins manage notifications & email config" ON public.email_notification_config
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'super_admin'::user_role)
    );
