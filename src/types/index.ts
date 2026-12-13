export type UserRole = 'super_admin' | 'admin_user' | 'vendor' | 'normal';

export type AdminRoleType =
  | 'master_admin'
  | 'vendor_manager'
  | 'package_manager'
  | 'deed_manager'
  | 'finance_manager'
  | 'read_only_admin';

export type AdminModuleKey =
  | 'dashboard'
  | 'vendors'
  | 'packages'
  | 'deeds'
  | 'clients'
  | 'finance'
  | 'qr_printing'
  | 'announcements'
  | 'admin_users'
  | 'reports'
  | 'settings'
  | 'content'
  | 'logs';

export type VendorStatus = 'pending' | 'active' | 'suspended' | 'deactivated' | 'rejected';

export type VendorVerificationStatus =
  | 'new'
  | 'pending'
  | 'under_review'
  | 'documents_required'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'blocked';

export type PackageStatus = 'active' | 'expiring_soon' | 'expired' | 'none';

export type PackageTierType = 'basic' | 'standard' | 'premium' | 'custom';

export type DurationType = 'monthly' | 'quarterly' | 'six_monthly' | 'yearly' | 'custom';

export type PaymentStatus = 'Pending' | 'Partial' | 'Paid' | 'Refunded';

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'JazzCash' | 'Easypaisa' | 'Online' | 'Cheque' | 'Other';

export interface VendorAdditionalDocument {
  id: string;
  doc_type: 'business_registration' | 'professional_license' | 'certificate' | 'rent_agreement' | 'ownership_proof' | 'other';
  label: string;
  file_name: string;
  data_url: string;
  uploaded_at: string;
}

export interface VendorGpsLocationRecord {
  latitude: number;
  longitude: number;
  accuracy_meters?: number;
  source: 'device_gps' | 'manual_map';
  captured_at: string;
  reverse_address?: string;
  address_match_status?: 'matched' | 'mismatch_warning' | 'unverified';
  reverification_required?: boolean;
  previous_locations?: Array<{
    latitude: number;
    longitude: number;
    changed_at: string;
  }>;
}

export interface VendorVerificationProfile {
  full_name_ur?: string;
  full_name_en?: string;
  alternate_mobile?: string;
  permanent_address?: string;
  current_address?: string;
  // OTP Verification record (strictly authentic — never mocked)
  otp_verified?: boolean;
  otp_verified_at?: string;
  otp_channel?: 'sms' | 'email';
  otp_target?: string;
  // Business Extended Info
  business_type?: string;
  business_category?: string;
  owner_or_rep_name?: string;
  established_year?: string;
  business_mobile?: string;
  business_email?: string;
  business_address?: string;
  services_offered?: string[];
  business_registration_no?: string;
  certificate_details?: string;
  // Mandatory KYC & Office Media (Admin + Owner Only — Never Public)
  cnic_front_image?: string;
  cnic_back_image?: string;
  personal_photo?: string;
  office_exterior_photo?: string;
  office_interior_photo?: string;
  signboard_photo?: string;
  // Optional Additional Verification Docs
  additional_documents?: VendorAdditionalDocument[];
  // Live One-Time GPS Verification (No continuous tracking)
  gps_location?: VendorGpsLocationRecord;
  // Separate Legal Consents & Versioning
  terms_accepted?: boolean;
  terms_version?: string;
  terms_accepted_at?: string;
  legal_drafting_pledge_accepted?: boolean;
  legal_drafting_pledge_at?: string;
  privacy_consent_accepted?: boolean;
  privacy_version?: string;
  privacy_consent_at?: string;
  // Admin Verification & Investigation State
  verification_status?: VendorVerificationStatus;
  verified_badge?: boolean;
  verified_at?: string;
  verified_by?: string;
  rejection_reason?: string;
  additional_proof_request?: {
    requested_at: string;
    requested_by: string;
    message: string;
    resolved?: boolean;
  };
  reverification_request?: {
    requested_at: string;
    requested_by: string;
    reason: string;
    resolved?: boolean;
  };
  investigation_flag?: boolean;
  investigation_notes?: string;
  profile_completion_pct?: number;
}

export type VendorComplaintCategory =
  | 'fake_identity'
  | 'fake_documents'
  | 'incorrect_legal_agreement'
  | 'fraud_financial_loss'
  | 'illegal_services'
  | 'other';

export type VendorComplaintStatus =
  | 'new'
  | 'investigating'
  | 'action_taken'
  | 'resolved'
  | 'dismissed';

export interface VendorComplaintRecord {
  id: string;
  reference_no: string;
  vendor_id?: string;
  vendor_code?: string;
  vendor_name: string;
  category: VendorComplaintCategory;
  complainant_name: string;
  complainant_mobile: string;
  complainant_email?: string;
  document_serial_no?: string;
  description: string;
  evidence_name?: string;
  evidence_data?: string;
  status: VendorComplaintStatus;
  admin_investigation_notes?: string;
  action_taken?: string;
  reviewed_by?: string;
  created_at: string;
  updated_at: string;
}

export interface DocumentAffirmationRecord {
  accepted: boolean;
  statement_ur: string;
  accepted_by_vendor_id: string;
  accepted_by_vendor_code?: string;
  accepted_by_name: string;
  accepted_at: string;
}

export interface VendorStatusHistoryEntry {
  id: string;
  vendor_id: string;
  previous_status: VendorStatus;
  new_status: VendorStatus;
  previous_verification_status?: VendorVerificationStatus;
  new_verification_status?: VendorVerificationStatus;
  reason: string;
  changed_by: string;
  changed_by_id?: string;
  changed_at: string;
}

export interface UserAffidavitRecord {
  accepted: boolean;
  signed_name: string;
  signed_at: string;
  affidavit_text: string;
  cnic?: string;
  father_or_husband_name?: string;
  city_or_tehsil?: string;
  attachment_name?: string;
  attachment_data?: string;
}

export interface User {
  id: string;
  firebase_uid?: string;
  email: string;
  password?: string;
  full_name: string;
  full_name_ur?: string;
  father_or_husband_name?: string;
  mobile: string;
  alternate_mobile?: string;
  whatsapp_number?: string;
  business_name: string;
  address?: string;
  permanent_address?: string;
  current_address?: string;
  city?: string;
  tehsil?: string;
  district?: string;
  province?: string;
  cnic?: string;
  professional_designation?: string;
  license_number?: string;
  court_or_tehsil_office?: string;
  experience_years?: string;
  specialization_areas?: string[];
  user_category?: string;
  occupation_or_organization?: string;
  intended_use?: string;
  affidavit?: UserAffidavitRecord;
  verification_status?: VendorVerificationStatus;
  verified_badge?: boolean;
  verification_profile?: VendorVerificationProfile;
  role: UserRole;
  admin_role?: AdminRoleType;
  admin_permissions?: AdminModuleKey[];
  category_authorities?: {
    can_create: boolean;
    can_edit: boolean;
    can_delete: boolean;
    can_share: boolean;
  };
  is_active?: boolean;
  last_login_at?: string;
  status: VendorStatus;
  vendor_code?: string; // e.g. V001
  vendor_role?: PackageTierType;
  package_id?: string;
  package_name?: string;
  package_start_date?: string;
  package_expiry_date?: string;
  package_status?: PackageStatus;
  current_subscription_id?: string;
  payment_status?: PaymentStatus;
  max_documents?: number;
  used_documents?: number;
  export_allowed?: boolean;
  allow_pdf_download?: boolean;
  allow_print?: boolean;
  allow_saved_documents?: boolean;
  admin_notes?: string;
  status_reason?: string;
  approved_at?: string;
  approved_by?: string;
  deactivated_at?: string;
  suspended_at?: string;
  restored_at?: string;
  rejected_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface PortalGeneralSettings {
  tagline_en: string;
  tagline_ur: string;
  company_name_en: string;
  company_name_ur: string;
  website_url: string;
  custom_domain?: string;
  chamber_address_en?: string;
  chamber_address_ur?: string;
  logo_url: string;
  favicon_url: string;
}

export interface PortalAppearanceSettings {
  default_language: 'ur' | 'en';
  default_direction: 'rtl' | 'ltr';
  urdu_font: string;
  english_font: string;
  color_theme: string;
  banner_height_px: number;
  logo_size_px: number;
  sidebar_compact: boolean;
  min_font_size_px?: number;
  enforce_english_digits?: boolean;
}

export interface PortalDocumentDefaultSettings {
  default_language: 'ur' | 'en';
  page_size: 'a4' | 'legal';
  margin_top_mm: number;
  margin_bottom_mm: number;
  margin_left_mm: number;
  margin_right_mm: number;
  show_letterhead: boolean;
  letterhead_title: string;
  footer_text: string;
  date_format: 'YYYY-MM-DD' | 'DD/MM/YYYY';
  serial_prefix: string;
  show_watermark: boolean;
}

export interface PortalRegistrationSettings {
  allow_public_registration: boolean;
  require_manual_approval: boolean;
  default_vendor_status: 'pending' | 'active';
  prevent_duplicate_email_mobile: boolean;
  require_address: boolean;
  require_city: boolean;
  require_cnic: boolean;
}

export interface PortalSubscriptionRuleSettings {
  expiry_reminder_days: number[];
  renewal_rule: 'extend_after_expiry' | 'start_from_approval';
  grace_period_days: number;
  enforce_document_limit: boolean;
  enforce_package_template_access: boolean;
}

export interface PortalNotificationPrefSettings {
  on_registration: boolean;
  on_approval: boolean;
  on_package_assigned: boolean;
  on_renewal_reminder: boolean;
  on_expiry: boolean;
  on_payment: boolean;
  admin_alerts: boolean;
}

export interface PortalSecuritySettings {
  session_timeout_minutes: number;
  max_failed_login_attempts: number;
  lockout_duration_minutes: number;
  csrf_protection_enabled: boolean;
  audit_logging_enabled?: boolean;
}

export interface NormalUserBillingSettings {
  per_transaction_fee_pkr: number;
  require_admin_confirmation: boolean;
  payment_account_title: string;
  payment_account_number: string;
  jazzcash_number?: string;
  easypaisa_number?: string;
  bank_name?: string;
  bank_iban?: string;
  payment_instructions_en: string;
  payment_instructions_ur: string;
  allow_jazzcash: boolean;
  allow_easypaisa: boolean;
  allow_bank_transfer: boolean;
  allow_online: boolean;
}

export type PortalFeatureKey =
  | 'hub_modules'
  | 'calculators'
  | 'survey_calculator'
  | 'resume_builder'
  | 'qr_print'
  | 'draft_templates'
  | 'public_directory'
  | 'qr_deed_verification'
  | 'packages_pricing';

export type VendorWorkspaceFeatureKey =
  | 'client_management'
  | 'waseeqa_register'
  | 'risk_audit'
  | 'custom_snippets'
  | 'template_requests';

export interface AdminRoleSettings {
  bypass_all_restrictions: boolean;
  allow_hub_modules: boolean;
  allow_calculators: boolean;
  allow_survey_calculator: boolean;
  allow_resume_builder: boolean;
  allow_qr_print: boolean;
  allow_draft_management: boolean;
  allow_role_settings_edit: boolean;
}

export interface VendorRoleSettings {
  allow_hub_modules: boolean;
  allow_calculators: boolean;
  allow_survey_calculator: boolean;
  allow_resume_builder: boolean;
  allow_qr_print: boolean;
  allow_draft_templates: boolean;
  require_active_status_and_package: boolean;
  allow_client_management: boolean;
  allow_waseeqa_register: boolean;
  allow_risk_audit: boolean;
  allow_custom_snippets: boolean;
  allow_template_requests: boolean;
}

export interface NormalUserRoleSettings {
  allow_hub_modules: boolean;
  allow_calculators: boolean;
  allow_survey_calculator: boolean;
  allow_resume_builder: boolean;
  allow_qr_print: boolean;
  allow_draft_templates: boolean;
  allow_saved_transactions: boolean;
  require_payment_before_print: boolean;
}

export interface VisitorRoleSettings {
  allow_hub_modules: boolean;
  allow_calculators: boolean;
  allow_survey_calculator: boolean;
  allow_resume_builder: boolean;
  allow_qr_print: boolean;
  allow_draft_templates: boolean;
  allow_public_directory_view: boolean;
  allow_qr_deed_verification: boolean;
  show_packages_pricing: boolean;
  restriction_notice_en: string;
  restriction_notice_ur: string;
}

export interface RoleAccessSettings {
  admin: AdminRoleSettings;
  vendors: VendorRoleSettings;
  users: NormalUserRoleSettings;
  visitors: VisitorRoleSettings;
}

export interface PortalSettings {
  portal_name: string;
  portal_name_ur: string;
  contact_phone: string;
  contact_whatsapp?: string;
  contact_email: string;
  address: string;
  address_ur: string;
  announcement_text: string;
  announcement_text_ur: string;
  announcement_active: boolean;
  announcement_badge_en?: string;
  announcement_badge_ur?: string;
  announcement_tone?: 'amber' | 'emerald' | 'sky' | 'rose';
  general?: PortalGeneralSettings;
  appearance?: PortalAppearanceSettings;
  document_defaults?: PortalDocumentDefaultSettings;
  registration?: PortalRegistrationSettings;
  subscription_rules?: PortalSubscriptionRuleSettings;
  normal_user_billing?: NormalUserBillingSettings;
  notifications_prefs?: PortalNotificationPrefSettings;
  security?: PortalSecuritySettings;
  role_access?: RoleAccessSettings;
  updated_at?: string;
}

export interface Banner {
  id: string;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  badge: string;
  link: string;
  active: boolean;
}

export interface Package {
  id: string;
  name: string;
  name_ur: string;
  tier_type?: PackageTierType;
  description: string;
  description_ur: string;
  duration_type?: DurationType;
  duration_days: number;
  start_date?: string;
  end_date?: string;
  max_documents: number;
  price_amount?: number;
  price_pkr: string;
  features: string[];
  features_ur: string[];
  is_active: boolean;
  is_archived?: boolean;
  popular?: boolean;
  // Granular feature & export permissions
  allow_pdf_download?: boolean;
  allow_print?: boolean;
  allow_saved_documents?: boolean;
  export_allowed?: boolean;
  allow_clause_library?: boolean;
  // Stage 3+: Package-based category, subcategory & template access control
  allowed_category_ids?: string[];
  allowed_subcategory_ids?: string[];
  allowed_template_ids?: string[];
  created_at?: string;
  updated_at?: string;
}

export type SubscriptionRecordStatus = 'active' | 'expired' | 'superseded' | 'cancelled';

export interface VendorSubscription {
  id: string;
  vendor_id: string;
  vendor_name: string;
  vendor_code?: string;
  package_id: string;
  package_name: string;
  package_name_ur?: string;
  duration_type: DurationType;
  duration_days: number;
  start_date: string; // YYYY-MM-DD
  end_date: string; // YYYY-MM-DD
  max_documents: number;
  used_documents_at_end?: number;
  original_price: number;
  discount_amount: number;
  final_amount: number;
  status: SubscriptionRecordStatus;
  action_type: 'assignment' | 'renewal' | 'seed';
  renewal_request_id?: string;
  renewal_date?: string;
  admin_notes?: string;
  assigned_by: string;
  allow_pdf_download: boolean;
  allow_print: boolean;
  allow_saved_documents: boolean;
  export_allowed: boolean;
  created_at: string;
  updated_at?: string;
}

export interface PaymentRecord {
  id: string;
  subscription_id: string;
  vendor_id: string;
  vendor_name: string;
  vendor_code?: string;
  package_id: string;
  package_name: string;
  original_price: number;
  discount_amount: number;
  final_amount: number;
  paid_amount: number;
  remaining_amount: number;
  payment_method: PaymentMethod;
  transaction_reference?: string;
  payment_date?: string;
  payment_status: PaymentStatus;
  renewal_date?: string;
  admin_notes?: string;
  confirmed_by?: string;
  confirmed_at?: string;
  created_at: string;
  updated_at?: string;
}

export type RenewalRequestStatus = 'pending' | 'approved' | 'rejected';

export interface RenewalRequest {
  id: string;
  vendor_id: string;
  vendor_name: string;
  vendor_code?: string;
  request_type?: 'package_renewal' | 'quota_topup';
  topup_docs_count?: number;
  topup_price_pkr?: number;
  current_package_id?: string;
  current_package_name?: string;
  current_expiry_date?: string;
  requested_package_id: string;
  requested_package_name: string;
  requested_duration_type: DurationType;
  requested_duration_days: number;
  quoted_price: number;
  payment_method?: PaymentMethod;
  transaction_reference?: string;
  receipt_image_data?: string;
  receipt_filename?: string;
  vendor_notes?: string;
  status: RenewalRequestStatus;
  admin_notes?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at?: string;
}

export type NotificationType =
  | 'expiry_7d'
  | 'expiry_3d'
  | 'expiry_today'
  | 'expired'
  | 'pending_approval'
  | 'pending_renewal'
  | 'registration'
  | 'approval'
  | 'status_change'
  | 'package_assigned'
  | 'renewal_requested'
  | 'renewal_reviewed'
  | 'payment_updated'
  | 'template_request'
  | 'normal_payment'
  | 'normal_print_unlocked'
  | 'visitor_inquiry'
  | 'info';

export interface QuickContactMessage {
  id: string;
  name: string;
  subject: string;
  message: string;
  email?: string;
  phone?: string;
  recipient_email: string;
  email_sent: boolean;
  smtp_configured: boolean;
  source: 'quick_modal' | 'contact_section';
  created_at: string;
  status: 'new' | 'read';
}

export interface PortalNotification {
  id: string;
  recipient_role: 'vendor' | 'admin' | 'normal';
  recipient_user_id?: string; // vendor/normal id for user notifications
  type: NotificationType;
  title_en: string;
  title_ur: string;
  message_en: string;
  message_ur: string;
  is_read: boolean;
  email_sent?: boolean;
  dedupe_key?: string;
  related_vendor_id?: string;
  created_at: string;
}

export interface EmailNotificationConfig {
  is_configured: boolean;
  enabled: boolean;
  provider?: string;
  from_email?: string;
  updated_at?: string;
}

export type DailySchedulerTrigger = 'auto_daily' | 'midnight_timer' | 'app_middleware' | 'manual_admin';

export interface DailySchedulerRunSummary {
  run_date: string; // YYYY-MM-DD
  ran_at: string;
  trigger: DailySchedulerTrigger;
  thresholds_checked: number[];
  checked_vendors: number;
  expiring_7d_count: number;
  expiring_3d_count: number;
  expiring_today_count: number;
  expired_count: number;
  pending_vendor_approvals_count: number;
  pending_renewal_requests_count: number;
  new_vendor_alerts_created: number;
  new_admin_alerts_created: number;
  total_alerts_created: number;
}

export interface DailySchedulerState {
  last_run_date: string | null;
  last_run_at: string | null;
  next_scheduled_run_at: string | null;
  total_runs: number;
  last_summary: DailySchedulerRunSummary | null;
}


export interface Category {
  id: string;
  name: string;
  name_ur: string;
  icon: string;
  icon_image?: string;
  image_url?: string;
  icon_url?: string;
  accent_color?: 'amber' | 'emerald' | 'sky' | 'violet' | 'rose' | 'slate';
  serial_prefix?: string;
  description: string;
  description_ur: string;
  sort_order: number;
  is_active: boolean;
  shared_with_guests?: boolean;
  shared_with_normal_users?: boolean;
  shared_with_vendors?: boolean;
  shared_vendor_ids?: string[];
  allowed_vendor_roles?: PackageTierType[];
  allowed_package_ids?: string[];
  created_by_admin?: boolean;
  normal_user_fee_pkr?: number;
  count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Subcategory {
  id: string;
  category_id: string;
  name: string;
  name_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  icon_image?: string;
  image_url?: string;
  icon_url?: string;
  sort_order: number;
  is_active: boolean;
  shared_with_guests?: boolean;
  shared_with_normal_users?: boolean;
  shared_with_vendors?: boolean;
  shared_vendor_ids?: string[];
  created_by_admin?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ImportantLink {
  id: string;
  title: string;
  title_ur: string;
  url: string;
  category: string;
  description: string;
}

export interface AdminActivityLog {
  id: string;
  admin_name: string;
  action: string;
  target_type: string;
  target_id?: string;
  details: string;
  timestamp: string;
}

// ============================================================================
// STAGE 5: FORMS, TEMPLATES & GENERATED DOCUMENTS TYPES
// ============================================================================

export type FormFieldType =
  | 'name'
  | 'father_name'
  | 'cnic'
  | 'mobile'
  | 'address'
  | 'date'
  | 'amount'
  | 'short_text'
  | 'long_text'
  | 'dropdown'
  | 'radio'
  | 'checkbox';

export interface FormField {
  id: string;
  label: string;
  label_ur: string;
  field_type: FormFieldType;
  placeholder_key: string; // e.g. "person_name", "father_name", "cnic", "address", "date"
  placeholder?: string;
  placeholder_ur?: string;
  required: boolean;
  options?: string[]; // for dropdown / radio
  options_ur?: string[];
  default_value?: any;
  help_text?: string;
  help_text_ur?: string;
  section_id?: string;
  section_title?: string;
  section_title_ur?: string;
  section_subtitle?: string;
  section_subtitle_ur?: string;
  terminology_chips?: string[];
}

export type TemplateWorkflowStatus = 'draft' | 'in_review' | 'approved' | 'published' | 'archived';

export interface PreBuiltFormDefinition {
  id: string;
  code: string; // e.g. 'seller', 'buyer', 'witness'
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  repeatable: boolean;
  allow_multiple: boolean;
  is_active: boolean;
  fields: FormField[];
  created_at?: string;
  updated_at?: string;
}

export interface TemplateFormInstance {
  id: string;
  form_id: string;
  custom_label?: string;
  custom_label_ur?: string;
  repeat_count: number; // e.g. 1..10 (e.g., 5 sellers, 2 witnesses)
  sort_order: number;
  prefix_override?: string;
}

export type PersonRolePreset =
  | 'person'
  | 'seller'
  | 'buyer'
  | 'witness'
  | 'landlord'
  | 'tenant'
  | 'deponent'
  | 'agent'
  | 'custom';

export interface DraftPersonEntry {
  id: string;
  role_label?: string;
  role_label_ur?: string;
  full_name: string;
  relation_type?: string;
  father_name: string;
  cnic: string;
  mobile?: string;
  email?: string;
  caste?: string;
  age?: string;
  address: string;
  notes?: string;
}

export interface TemplatePersonFormConfig {
  enabled: boolean;
  role_preset: PersonRolePreset;
  section_title: string;
  section_title_ur: string;
  allow_multiple_persons: boolean;
  min_persons: number;
  max_persons: number;
  include_relation_type?: boolean;
  include_mobile?: boolean;
  include_email?: boolean;
  include_caste?: boolean;
  include_age?: boolean;
  include_notes?: boolean;
  output_style?: 'numbered_list' | 'inline_clauses' | 'table_block';
}

export interface StandardizedPartyBlock {
  enabled: boolean;
  role_label?: string;
  name: string;
  father_name: string;
  cnic: string;
  mobile: string;
  address: string;
}

export interface StandardizedAssetVehicleBlock {
  asset_type: 'none' | 'property' | 'vehicle' | 'both';
  property_enabled: boolean;
  property_type: string;
  property_area: string;
  property_khasra: string;
  property_location: string;
  property_boundaries: string;
  vehicle_enabled: boolean;
  vehicle_make_model: string;
  vehicle_reg_no: string;
  vehicle_chassis_no: string;
  vehicle_engine_no: string;
  vehicle_color_city: string;
}

export interface StandardizedPaymentInstallment {
  id: string;
  description: string;
  due_date: string;
  amount: string;
  status: 'paid' | 'scheduled' | 'pending';
}

export interface StandardizedPaymentScheduleBlock {
  enabled: boolean;
  total_amount: string;
  earnest_amount: string;
  remaining_amount: string;
  payment_mode: string;
  final_date: string;
  installments: StandardizedPaymentInstallment[];
}

export interface StandardizedWitnessCheckboxItem {
  id: string;
  checked: boolean;
  name: string;
  father_name: string;
  cnic: string;
  address: string;
}

export interface StandardizedSubcategoryDraftData {
  first_party: StandardizedPartyBlock;
  second_party: StandardizedPartyBlock;
  asset_vehicle: StandardizedAssetVehicleBlock;
  payment_schedule: StandardizedPaymentScheduleBlock;
  witnesses_enabled: boolean;
  witnesses: StandardizedWitnessCheckboxItem[];
  deed_date?: string;
  updated_at?: string;
}

export type PropertyDocCategoryId =
  | 'prop-residential'
  | 'prop-commercial'
  | 'prop-agricultural'
  | 'prop-industrial'
  | 'prop-mixed-use'
  | 'prop-other-special';

export type PropertyAgreementGroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface PropertyDocCategoryDefinition {
  id: PropertyDocCategoryId;
  orderNumber: number;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export interface PropertyTemplateVariant {
  id: string;
  label: string;
  label_ur: string;
  language: 'ur' | 'en';
  body_text: string;
  is_default?: boolean;
  updated_at?: string;
}

export interface PropertyModuleBackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  template_count: number;
  category_count: number;
  templates: LegalFormTemplate[];
  categories: Category[];
  template_versions: LegalTemplateVersion[];
  property_overrides?: Record<string, LegalFormTemplate>;
  property_deleted_ids?: string[];
}

export type VehicleDocCategoryId =
  | 'veh-car'
  | 'veh-motorcycle'
  | 'veh-jeep-suv'
  | 'veh-van'
  | 'veh-pickup'
  | 'veh-truck'
  | 'veh-bus-coaster'
  | 'veh-tractor'
  | 'veh-loader'
  | 'veh-rickshaw'
  | 'veh-trailer'
  | 'veh-other';

export type VehicleAgreementGroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';

export interface VehicleDocCategoryDefinition {
  id: VehicleDocCategoryId;
  orderNumber: number;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export interface VehicleModuleBackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  template_count: number;
  category_count: number;
  templates: LegalFormTemplate[];
  categories: Category[];
  template_versions: LegalTemplateVersion[];
  vehicle_overrides?: Record<string, LegalFormTemplate>;
  vehicle_deleted_ids?: string[];
}

export type BankBusinessDocCategoryId =
  | 'bb-banking'
  | 'bb-business'
  | 'bb-commercial-premises'
  | 'bb-money-payments'
  | 'bb-affidavits';

export type BankBusinessGroupCode = 'A' | 'B' | 'C' | 'D' | 'E';

export type BankBusinessDocNature = 'bank_application' | 'private_agreement' | 'affidavit_declaration';

export interface BankBusinessDocCategoryDefinition {
  id: BankBusinessDocCategoryId;
  orderNumber: number;
  groupCode: BankBusinessGroupCode;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export interface BankBusinessModuleBackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  template_count: number;
  category_count: number;
  templates: LegalFormTemplate[];
  categories: Category[];
  template_versions: LegalTemplateVersion[];
  bank_business_overrides?: Record<string, LegalFormTemplate>;
  bank_business_deleted_ids?: string[];
}

export type CourtLegalDocCategoryId =
  | 'ct-applications'
  | 'ct-affidavits'
  | 'ct-notices'
  | 'ct-family-civil'
  | 'ct-criminal-general';

export type CourtLegalGroupCode = 'A' | 'B' | 'C' | 'D' | 'E';

export interface CourtLegalDocCategoryDefinition {
  id: CourtLegalDocCategoryId;
  orderNumber: number;
  groupCode: CourtLegalGroupCode;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export type OverseasDocCategoryId =
  | 'ov-visa-immigration'
  | 'ov-employment'
  | 'ov-sponsorship'
  | 'ov-travel-declarations'
  | 'ov-property-poa'
  | 'ov-personal-family';

export type OverseasGroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface OverseasDocCategoryDefinition {
  id: OverseasDocCategoryId;
  orderNumber: number;
  groupCode: OverseasGroupCode;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export type TaxationDocCategoryId =
  | 'tax-income-fbr'
  | 'tax-sales-business'
  | 'tax-excise-vehicle'
  | 'tax-property-other'
  | 'tax-appeals-legal';

export type TaxationGroupCode = 'A' | 'B' | 'C' | 'D' | 'E';

export interface TaxationDocCategoryDefinition {
  id: TaxationDocCategoryId;
  orderNumber: number;
  groupCode: TaxationGroupCode;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export interface TaxationCat10BackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export type LocalGovtDocCategoryId =
  | 'lg-admin'
  | 'lg-building'
  | 'lg-sanitation'
  | 'lg-encroachment'
  | 'lg-trade'
  | 'lg-civil'
  | 'lg-taxes'
  | 'lg-appeals';

export type LocalGovtGroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export interface LocalGovtDocCategoryDefinition {
  id: LocalGovtDocCategoryId;
  orderNumber: number;
  groupCode: LocalGovtGroupCode;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  accent: 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'slate';
}

export interface LocalGovtCat11BackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export type EmploymentHrDocCategoryId =
  | 'emp-agreements'
  | 'emp-appointment'
  | 'emp-resignation'
  | 'emp-salary'
  | 'emp-labour-rights'
  | 'emp-hr-management';

export type EmploymentHrGroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface EmploymentHrDocCategoryDefinition {
  id: EmploymentHrDocCategoryId;
  groupCode: EmploymentHrGroupCode;
  orderNumber: number;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: 'FileSignature' | 'Briefcase' | 'UserMinus' | 'Banknote' | 'Scale' | 'Users';
  accent: 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'slate';
}

export interface EmploymentHrCat12BackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export type RevenueDeptDocCategoryId =
  | 'rev-patwari'
  | 'rev-girdawar'
  | 'rev-tehsildar'
  | 'rev-ac'
  | 'rev-partition'
  | 'rev-maps'
  | 'rev-courts'
  | 'rev-other';

export type RevenueDeptGroupCode = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H';

export interface RevenueDeptDocCategoryDefinition {
  id: RevenueDeptDocCategoryId;
  groupCode: RevenueDeptGroupCode;
  orderNumber: number;
  name: string;
  name_ur: string;
  shortName: string;
  shortName_ur: string;
  description: string;
  description_ur: string;
  icon: 'FileText' | 'ClipboardCheck' | 'Landmark' | 'ShieldCheck' | 'Compass' | 'Map' | 'Scale' | 'FolderOpen';
  accent: 'emerald' | 'sky' | 'amber' | 'violet' | 'rose' | 'slate' | 'teal' | 'indigo';
}

export interface RevenueCat3BackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export interface CourtOverseasSplitBackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export type CivicIdentitySectionId =
  | 'civ-nadra-cnic'
  | 'civ-citizenship-identity'
  | 'civ-passport-travel'
  | 'civ-other-preserved';

export type IdentityPassportGroupCode = 'A' | 'B' | 'C';

export interface Cat5Cat11RestructureBackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export interface Cat5678RefinementBackupSnapshot {
  id: string;
  created_at: string;
  reason: string;
  created_by: string;
  category_count: number;
  template_count: number;
  categories: Category[];
  templates: LegalFormTemplate[];
  template_versions: LegalTemplateVersion[];
  hub_file_overrides: Record<string, string>;
}

export interface LegalFormTemplate {
  id: string;
  category_id: string;
  additional_category_ids?: string[];
  subcategory_id: string;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  language: 'ur' | 'en';
  version: number;
  is_active: boolean;
  workflow_status?: TemplateWorkflowStatus;
  form_instances?: TemplateFormInstance[];
  person_form_config?: TemplatePersonFormConfig;
  standardized_draft?: StandardizedSubcategoryDraftData;
  allowed_package_ids?: string[];
  allowed_vendor_ids?: string[];
  shared_with_guests?: boolean;
  shared_with_normal_users?: boolean;
  shared_with_vendors?: boolean;
  allow_pdf_download?: boolean;
  allow_print?: boolean;
  allow_saved_documents?: boolean;
  review_notes?: string;
  submitted_by?: string;
  approved_by?: string;
  published_by?: string;
  published_at?: string;
  fixed_legal_text: string; // Contains {{placeholder_key}}
  fields: FormField[];
  created_by_admin?: boolean;
  normal_user_fee_pkr?: number;
  // Property Documentation & Agreement Management Module extensions (backward-compatible)
  is_property_module?: boolean;
  property_category_ids?: PropertyDocCategoryId[];
  property_group?: PropertyAgreementGroupCode;
  serial_code?: string;
  display_order?: number;
  body_template_ur?: string;
  body_template_en?: string;
  default_template_lang?: 'ur' | 'en';
  template_variants?: PropertyTemplateVariant[];
  protected_system_template?: boolean;
  // Category 4 Vehicle Documentation & Agreements Module extensions (backward-compatible)
  is_vehicle_module?: boolean;
  vehicle_category_ids?: VehicleDocCategoryId[];
  vehicle_group?: VehicleAgreementGroupCode;
  // Category 8 Banking & Business Documentation Module extensions (backward-compatible)
  is_bank_business_module?: boolean;
  bank_business_category_ids?: BankBusinessDocCategoryId[];
  bank_business_group?: BankBusinessGroupCode;
  bank_business_doc_nature?: BankBusinessDocNature;
  // Category 6 Court & Legal Documentation Module extensions (backward-compatible)
  is_court_legal_module?: boolean;
  court_legal_category_ids?: CourtLegalDocCategoryId[];
  court_legal_group?: CourtLegalGroupCode;
  // Category 9 Overseas & Immigration Documentation Module extensions (backward-compatible)
  is_overseas_module?: boolean;
  overseas_category_ids?: OverseasDocCategoryId[];
  overseas_group?: OverseasGroupCode;
  // Category 10 Taxation, Excise & Income Tax Affairs Module extensions (backward-compatible)
  is_taxation_module?: boolean;
  taxation_category_ids?: TaxationDocCategoryId[];
  taxation_group?: TaxationGroupCode;
  taxation_jurisdiction?: 'federal' | 'provincial' | 'both';
  // Category 11 Local Government & Municipal Services Module extensions (backward-compatible)
  is_local_govt_module?: boolean;
  local_govt_category_ids?: LocalGovtDocCategoryId[];
  local_govt_group?: LocalGovtGroupCode;
  local_govt_authority_scope?: string;
  // Category 5 Identity Card & Passport Documentation Module extensions (backward-compatible)
  is_identity_passport_module?: boolean;
  civic_identity_section_ids?: CivicIdentitySectionId[];
  identity_passport_group?: IdentityPassportGroupCode;
  identity_authority_scope?: string;
  // Category 12 Employment, Labour & HR Documentation Module extensions (backward-compatible)
  is_employment_hr_module?: boolean;
  employment_hr_category_ids?: EmploymentHrDocCategoryId[];
  employment_hr_group?: EmploymentHrGroupCode;
  employment_hr_jurisdiction_scope?: string;
  // Category 3 Revenue Department & Land Administration Module extensions (backward-compatible)
  is_revenue_dept_module?: boolean;
  revenue_dept_category_ids?: RevenueDeptDocCategoryId[];
  revenue_dept_group?: RevenueDeptGroupCode;
  revenue_dept_authority_level?: string;
  created_at?: string;
  updated_at?: string;
}

export interface LegalTemplateVersion {
  id: string;
  template_id: string;
  version: number;
  workflow_status: TemplateWorkflowStatus;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  category_id: string;
  subcategory_id: string;
  language: 'ur' | 'en';
  fixed_legal_text: string;
  fields: FormField[];
  form_instances?: TemplateFormInstance[];
  person_form_config?: TemplatePersonFormConfig;
  standardized_draft?: StandardizedSubcategoryDraftData;
  allowed_package_ids?: string[];
  allowed_vendor_ids?: string[];
  shared_with_guests?: boolean;
  shared_with_normal_users?: boolean;
  shared_with_vendors?: boolean;
  allow_pdf_download?: boolean;
  allow_print?: boolean;
  allow_saved_documents?: boolean;
  created_by_admin?: boolean;
  normal_user_fee_pkr?: number;
  is_property_module?: boolean;
  property_category_ids?: PropertyDocCategoryId[];
  property_group?: PropertyAgreementGroupCode;
  serial_code?: string;
  display_order?: number;
  body_template_ur?: string;
  body_template_en?: string;
  default_template_lang?: 'ur' | 'en';
  template_variants?: PropertyTemplateVariant[];
  is_vehicle_module?: boolean;
  vehicle_category_ids?: VehicleDocCategoryId[];
  vehicle_group?: VehicleAgreementGroupCode;
  is_bank_business_module?: boolean;
  bank_business_category_ids?: BankBusinessDocCategoryId[];
  bank_business_group?: BankBusinessGroupCode;
  bank_business_doc_nature?: BankBusinessDocNature;
  change_summary?: string;
  review_notes?: string;
  created_by: string;
  submitted_by?: string;
  submitted_at?: string;
  approved_by?: string;
  approved_at?: string;
  published_by?: string;
  published_at?: string;
  created_at: string;
  updated_at?: string;
}

export type GeneratedDocumentStatus = 'draft' | 'finalized' | 'printed' | 'cancelled';

export interface VendorGeneratedDocument {
  id: string;
  serial_number: string; // Stage 6: Unique vendor-wise sequence (e.g. V001-000001)
  sequence_number: number; // Monotonic integer sequence (e.g. 1)
  vendor_id: string;
  vendor_name: string;
  vendor_code?: string;
  category_id: string;
  category_name: string;
  category_name_ur: string;
  subcategory_id: string;
  subcategory_name: string;
  subcategory_name_ur: string;
  form_id: string;
  form_title: string;
  form_title_ur: string;
  template_id: string;
  template_version: number;
  form_values: Record<string, any>;
  final_rendered_text: string;
  language: 'ur' | 'en';
  status: GeneratedDocumentStatus;
  document_affirmation?: DocumentAffirmationRecord;
  cancellation_reason?: string;
  cancelled_at?: string;
  created_at: string;
  updated_at?: string;
}

export interface VendorSerialTracker {
  vendor_id: string;
  vendor_code: string;
  last_sequence: number;
  updated_at: string;
}

// ============================================================================
// STAGE 7: RESUME BUILDER (3 CV TYPES), WEBSITE CONTENT & REPORTS
// ============================================================================

export type CVType = 'ats_international' | 'europass' | 'pakistan_normal';
export type CVDesignVariant = 'design_1' | 'design_2' | 'design_3';
export type CVLanguage = 'en' | 'ur';

export interface CVEducation {
  id: string;
  degree: string;
  institution: string;
  city?: string;
  country?: string;
  start_year: string;
  end_year: string;
  grade_or_gpa?: string;
  is_current?: boolean;
  description?: string;
}

export interface CVExperience {
  id: string;
  job_title: string;
  company: string;
  city?: string;
  country?: string;
  start_date: string;
  end_date: string;
  is_current?: boolean;
  description?: string;
  responsibilities?: string[];
}

export interface CVSkill {
  id: string;
  name: string;
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
}

export interface CVLanguageSkill {
  id: string;
  language: string;
  proficiency: string; // e.g. "Native", "Fluent", "Professional", "B2", "C1"
}

export interface CVCertificate {
  id: string;
  title: string;
  issuer: string;
  year: string;
  url?: string;
}

export interface CVReference {
  id: string;
  name: string;
  designation?: string;
  organization?: string;
  phone?: string;
  email?: string;
  is_upon_request: boolean;
}

export interface CVPersonalDetails {
  full_name: string;
  job_title: string;
  email: string;
  mobile: string;
  whatsapp?: string;
  address?: string;
  city?: string;
  country?: string;
  photo_url?: string;
  summary_or_objective: string;

  // Specific to Pakistan Normal CV
  father_name?: string;
  cnic?: string;
  dob?: string;
  nationality?: string;
  marital_status?: 'Single' | 'Married' | 'Other' | 'غیر شادی شدہ' | 'شادی شدہ';

  // Specific to Europass CV
  gender?: string;
  driving_licence?: string;
  digital_skills?: string[];
  linkedin_or_website?: string;

  // Visibility Toggles
  show_photo: boolean;
  show_father_name: boolean;
  show_cnic: boolean;
  show_dob: boolean;
  show_marital_status: boolean;
  show_nationality: boolean;
  show_references: boolean;
  show_certificates: boolean;
  show_languages: boolean;
}

export interface CVPageSettings {
  paper_size: 'a4' | 'letter';
  margin_preset: 'compact' | 'normal' | 'wide';
  font_scale: 'compact' | 'standard' | 'comfortable';
  show_continuation_header: boolean;
  show_page_numbers: boolean;
}

export interface CVDocumentMetadata {
  enabled: boolean;
  prepared_by: string;
  date_of_issue: string;
  company_registration_id: string;
  organization_name?: string;
  document_reference?: string;
  footer_note?: string;
  show_in_header: boolean;
  show_in_footer: boolean;
  include_qr_stamp?: boolean;
  qr_placement?: 'header' | 'footer';
}

export interface ResumeData {
  id: string;
  type: CVType;
  design_variant?: CVDesignVariant;
  template_theme: 'classic' | 'modern' | 'minimal' | 'executive';
  language: CVLanguage;
  personal: CVPersonalDetails;
  education: CVEducation[];
  experience: CVExperience[];
  skills: CVSkill[];
  languages: CVLanguageSkill[];
  certificates: CVCertificate[];
  references: CVReference[];
  page_settings?: CVPageSettings;
  document_metadata?: CVDocumentMetadata;
  updated_at: string;
}

export interface ResumeVersionSnapshot {
  id: string;
  versionNumber: number;
  label: string;
  savedAt: string;
  cvType: CVType;
  language: CVLanguage;
  applicantName: string;
  trigger: 'manual' | 'auto_revert';
  snapshot: ResumeData;
}

export interface SavedCVProfile {
  id: string;
  profile_name: string;
  applicant_name: string;
  cv_type: CVType;
  language: CVLanguage;
  updated_at: string;
  data: ResumeData;
}

export interface AnnouncementItem {
  id: string;
  text_en: string;
  text_ur: string;
  badge_en?: string;
  badge_ur?: string;
  is_active: boolean;
  link?: string;
  created_at: string;
}

export interface WebsiteServiceItem {
  id: string;
  title: string;
  title_ur: string;
  description: string;
  description_ur: string;
  icon: string;
  is_active: boolean;
  display_order: number;
}

export interface SocialLinkItem {
  id: string;
  platform: 'Facebook' | 'Twitter' | 'LinkedIn' | 'YouTube' | 'WhatsApp' | 'Instagram';
  url: string;
  is_active: boolean;
}

export interface WebsiteContent {
  about_us: {
    title: string;
    title_ur: string;
    story: string;
    story_ur: string;
    mission: string;
    mission_ur: string;
    vision: string;
    vision_ur: string;
    experience_years: number;
    clients_count: number;
    documents_count: number;
  };
  services: WebsiteServiceItem[];
  contact_info: {
    phone: string;
    mobile: string;
    whatsapp: string;
    email: string;
    address_en: string;
    address_ur: string;
    office_hours: string;
    office_hours_ur: string;
  };
  social_links: SocialLinkItem[];
  announcements: AnnouncementItem[];
  terms_conditions: {
    title: string;
    title_ur: string;
    content: string;
    content_ur: string;
    last_updated: string;
  };
  privacy_policy: {
    title: string;
    title_ur: string;
    content: string;
    content_ur: string;
    last_updated: string;
  };
}

export interface LegalClause {
  id: string;
  category:
    | 'Termination'
    | 'Indemnity'
    | 'Force Majeure'
    | 'Payment'
    | 'Possession'
    | 'Arbitration'
    | 'Stamp Duty'
    | 'Confidentiality'
    | 'Affidavit'
    | 'General';
  category_ur: string;
  title: string;
  title_ur: string;
  text_en: string;
  text_ur: string;
  tags: string[];
  is_custom?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ClauseCloudSyncState {
  enabled: boolean;
  last_pushed_at?: string;
  last_pushed_by?: string;
  last_revision?: number;
  last_clause_count?: number;
  last_sync_status?: 'idle' | 'synced' | 'local_only' | 'error';
  last_sync_error?: string;
}

export interface ClauseCloudPayload {
  clauses: LegalClause[];
  deletedDefaultIds: string[];
  revision: number;
  pushedAt: string;
  pushedBy: string;
  mode: 'auto' | 'force_push';
}

export type PrintPaperSize = 'a4' | 'legal';
export type PrintMarginPreset = 'standard' | 'stamp_paper' | 'narrow' | 'custom';
export type PrintTemplateStyle = 'official' | 'standard';

export interface PrintSettings {
  showWatermark: boolean;
  paperSize: PrintPaperSize;
  marginPreset: PrintMarginPreset;
  marginTop: number; // in mm
  marginBottom: number; // in mm
  marginLeft: number; // in mm
  marginRight: number; // in mm
  templateStyle: PrintTemplateStyle;
  showQrCode?: boolean;
  qrPosition?: 'top-end' | 'bottom-end' | 'bottom-start';
  showStampCalibrationGuide?: boolean;
  includeExecutionBoxes?: boolean;
}

export interface DynamicVariable {
  id: string;
  token: string; // e.g. "[Client Name]", "[Date]"
  label: string;
  label_ur: string;
  value: string;
  field_type?: 'text' | 'date' | 'amount' | 'cnic' | 'mobile';
  is_system?: boolean;
  updated_at: string;
}

export type LegalAuditRiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type LegalAuditFindingCategory =
  | 'legal_risk'
  | 'contradiction'
  | 'missing_clause'
  | 'ambiguity'
  | 'compliance';

export type LegalAuditSeverity = 'high' | 'medium' | 'low';

export interface LegalAuditFinding {
  id: string;
  category: LegalAuditFindingCategory;
  severity: LegalAuditSeverity;
  title: string;
  description: string;
  excerpt?: string;
  regulationRef?: string;
  recommendation: string;
  suggestedCorrection?: string;
}

export interface LegalAuditMissingClause {
  clauseTitle: string;
  reason: string;
  suggestedText: string;
}

export interface LegalAuditReport {
  overallRiskLevel: LegalAuditRiskLevel;
  summary: string;
  findings: LegalAuditFinding[];
  missingClauses: LegalAuditMissingClause[];
  checkedAt: string;
  auditedCharCount: number;
  jurisdictionContext?: string;
}

export type DraftVersionTrigger =
  | 'initial'
  | 'auto'
  | 'manual'
  | 'clause_insert'
  | 'autofill'
  | 'text_edit'
  | 'before_revert';

export interface DraftVersionSnapshot {
  id: string;
  templateId: string;
  scopeKey: string;
  versionNumber: number;
  label: string;
  summary: string;
  changedFields: string[];
  trigger: DraftVersionTrigger;
  savedAt: string;
  formValues: Record<string, any>;
  renderedPreviewText: string;
}

export type ClientType = 'individual' | 'business' | 'institutional';

export type ClientTaxFilingStatus = 'filer' | 'non_filer' | 'exempt' | 'unknown';

export interface ClientRecord {
  id: string;
  owner_user_id: string;
  owner_role: 'admin' | 'vendor';
  vendor_code?: string;
  client_code: string;
  client_type: ClientType;
  full_name: string;
  father_or_representative_name?: string;
  organization_name?: string;
  email?: string;
  mobile: string;
  alternate_phone?: string;
  address: string;
  city?: string;
  province?: string;
  postal_code?: string;
  cnic?: string;
  ntn?: string;
  strn?: string;
  tax_filing_status?: ClientTaxFilingStatus;
  notes?: string;
  is_archived?: boolean;
  usage_count?: number;
  last_used_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface VerifiedDeedRecord {
  serialNumber: string;
  ownerUid?: string;
  vendorCode: string;
  vendorBusinessName: string;
  templateTitle: string;
  templateTitleUr?: string;
  categoryName?: string;
  issuedDate: string;
  status: 'valid' | 'revoked';
  checksum?: string;
  checksumMatched?: boolean;
  recordSource?: 'vendor_deed' | 'normal_transaction';
}

export interface WaseeqaRegisterEntry {
  id: string;
  vendor_id: string;
  vendor_code?: string;
  register_no: string;
  entry_date: string;
  deed_title: string;
  category_name?: string;
  party_one_name: string;
  party_one_cnic?: string;
  party_one_phone?: string;
  party_two_name?: string;
  e_stamp_serial?: string;
  stamp_amount_pkr: number;
  writer_fee_pkr: number;
  misc_charges_pkr: number;
  total_bill_pkr: number;
  amount_paid_pkr: number;
  balance_due_pkr: number;
  linked_document_id?: string;
  linked_document_serial?: string;
  prepared_by?: string;
  due_date?: string;
  due_label?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface VendorSnippet {
  id: string;
  vendor_id: string;
  title: string;
  category_label?: string;
  language: 'ur' | 'en';
  body: string;
  created_at: string;
  updated_at: string;
}

export type TemplateRequestStatus = 'pending' | 'in_progress' | 'completed' | 'declined';

export interface TemplateRequest {
  id: string;
  vendor_id: string;
  vendor_name: string;
  vendor_code?: string;
  requested_title: string;
  requested_title_ur?: string;
  category_name: string;
  preferred_language: 'ur' | 'en' | 'bilingual';
  sample_clauses_or_notes: string;
  status: TemplateRequestStatus;
  admin_notes?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ChamberStaffMember {
  id: string;
  vendor_id: string;
  full_name: string;
  role_title: 'Drafting Clerk (Munshi)' | 'Typist' | 'Verification Assistant';
  phone?: string;
  staff_code: string;
  can_draft: boolean;
  can_print: boolean;
  can_manage_register: boolean;
  is_active: boolean;
  created_at: string;
}

export interface PublicVendorListing {
  id: string;
  vendor_code: string;
  business_name: string;
  full_name: string;
  city: string;
  chamber_address: string;
  phone: string;
  whatsapp?: string;
  package_name?: string;
  permitted_category_count: number;
}

export type NormalTransactionStatus = 'Pending' | 'Paid' | 'Rejected';

export interface NormalUserTransaction {
  id: string;
  transaction_number: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_mobile: string;
  category_id: string;
  category_name: string;
  category_name_ur: string;
  subcategory_id?: string;
  template_id: string;
  template_title: string;
  template_title_ur: string;
  draft_signature: string;
  rendered_text: string;
  form_values?: Record<string, any>;
  amount_pkr: number;
  payment_method: PaymentMethod;
  transaction_reference?: string;
  payer_mobile?: string;
  payment_status: NormalTransactionStatus;
  print_unlocked: boolean;
  print_count: number;
  last_printed_at?: string;
  receipt_number?: string;
  admin_notes?: string;
  confirmed_by?: string;
  confirmed_at?: string;
  created_at: string;
  updated_at?: string;
}
