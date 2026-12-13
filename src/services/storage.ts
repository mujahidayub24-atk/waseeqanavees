import {
  User,
  PortalSettings,
  NormalUserBillingSettings,
  RoleAccessSettings,
  PortalFeatureKey,
  VendorWorkspaceFeatureKey,
  Banner,
  Package,
  Category,
  Subcategory,
  ImportantLink,
  AdminActivityLog,
  LegalFormTemplate,
  FormField,
  VendorGeneratedDocument,
  GeneratedDocumentStatus,
  VendorSerialTracker,
  WebsiteContent,
  ResumeData,
  ResumeVersionSnapshot,
  SavedCVProfile,
  LegalClause,
  ClauseCloudSyncState,
  ClauseCloudPayload,
  PrintSettings,
  DynamicVariable,
  DraftVersionSnapshot,
  DraftVersionTrigger,
  VendorStatus,
  VendorVerificationStatus,
  VendorVerificationProfile,
  VendorComplaintRecord,
  VendorComplaintCategory,
  VendorComplaintStatus,
  PackageStatus,
  DurationType,
  PaymentStatus,
  PaymentMethod,
  VendorSubscription,
  PaymentRecord,
  RenewalRequest,
  PortalNotification,
  QuickContactMessage,
  VendorStatusHistoryEntry,
  EmailNotificationConfig,
  AdminRoleType,
  AdminModuleKey,
  PreBuiltFormDefinition,
  TemplateFormInstance,
  TemplatePersonFormConfig,
  StandardizedSubcategoryDraftData,
  DraftPersonEntry,
  LegalTemplateVersion,
  TemplateWorkflowStatus,
  DailySchedulerTrigger,
  DailySchedulerRunSummary,
  DailySchedulerState,
  ClientRecord,
  ClientType,
  ClientTaxFilingStatus,
  VerifiedDeedRecord,
  PackageTierType,
  WaseeqaRegisterEntry,
  TemplateRequest,
  TemplateRequestStatus,
  ChamberStaffMember,
  PublicVendorListing,
  VendorSnippet,
  NormalTransactionStatus,
  NormalUserTransaction,
  UserAffidavitRecord,
  TaxationCat10BackupSnapshot,
  LocalGovtCat11BackupSnapshot,
  Cat5Cat11RestructureBackupSnapshot,
  EmploymentHrCat12BackupSnapshot,
  RevenueCat3BackupSnapshot,
} from '../types';
import { computeDeedChecksum, parseQrVerificationInput } from '../utils/deedQr';
import { DEFAULT_LEGAL_TEMPLATES as RAW_DEFAULT_LEGAL_TEMPLATES } from './defaultTemplates';
import { VENDOR_AGREEMENTS_PACK_TEMPLATES as RAW_VENDOR_AGREEMENTS_PACK_TEMPLATES } from './extraDefaultTemplates';
import { DEFAULT_LEGAL_CLAUSES } from './defaultClauses';
import { DEFAULT_PRE_BUILT_FORMS, expandTemplateFormInstances } from './defaultPreBuiltForms';
import {
  buildPersonsScheduleHeading,
  formatPersonsDetailsText,
  templateHasExplicitPersonsPlaceholder,
  validatePersonEntries,
} from './personFormHelpers';
import { sealSensitiveField, unsealSensitiveField } from './clientMapping';
import {
  NEW_PORTAL_CATEGORIES_13_TO_17_IDS,
  NEW_PORTAL_CATEGORIES_13_TO_17_TEMPLATES,
} from './newPortalCategoriesCatalog';
import {
  CATEGORY_18_ID,
  CATEGORY_18_GOVT_COMPLAINTS_TEMPLATES,
  CATEGORY_18_TEMPLATE_ID_SET,
} from './govtComplaintsCatalog';
import { ensureBilingualTemplate } from './bilingualLegacyEnhancer';
import {
  REVENUE_HUB_FILES,
  MAIN_9_CATEGORY_IDS,
  HUB_KEY_TO_MAIN_CATEGORY_ID,
  mapAnyCategoryIdToMain9,
  RevenueHubCategoryKey,
} from '../data/revenueHubCatalog';
import { PersistentVault, APP_DATA_SCHEMA_VERSION } from './persistentVault';
import { PROPERTY_MODULE_TEMPLATES } from './propertyModuleTemplates';
import {
  getTemplatePropertyCategoryIds,
  isProtectedSystemTemplate,
  resolveActiveTemplateVariant,
} from '../data/propertyCategories';
import type {
  PropertyDocCategoryId,
  PropertyModuleBackupSnapshot,
  VehicleDocCategoryId,
  VehicleModuleBackupSnapshot,
  BankBusinessDocCategoryId,
  BankBusinessModuleBackupSnapshot,
  CourtLegalDocCategoryId,
  OverseasDocCategoryId,
  CourtOverseasSplitBackupSnapshot,
  Cat5678RefinementBackupSnapshot,
} from '../types';
import {
  VEHICLE_MODULE_TEMPLATES,
  VEHICLE_MODULE_BUILTIN_ID_SET,
} from './vehicleModuleTemplates';
import { getTemplateVehicleCategoryIds } from '../data/vehicleCategories';
import {
  BANK_BUSINESS_MODULE_TEMPLATES,
  BANK_BUSINESS_MODULE_TEMPLATE_ID_SET,
} from './bankBusinessModuleTemplates';
import { getTemplateBankBusinessCategoryIds } from '../data/bankBusinessCategories';
import {
  COURT_LEGAL_MODULE_TEMPLATES,
  COURT_LEGAL_MODULE_TEMPLATE_ID_SET,
} from './courtLegalModuleTemplates';
import {
  OVERSEAS_MODULE_TEMPLATES,
  OVERSEAS_MODULE_TEMPLATE_ID_SET,
} from './overseasModuleTemplates';
import {
  TAXATION_MODULE_TEMPLATES,
  TAXATION_MODULE_TEMPLATE_ID_SET,
} from './taxationModuleTemplates';
import {
  LOCAL_GOVT_MODULE_TEMPLATES,
  LOCAL_GOVT_MODULE_TEMPLATE_ID_SET,
} from './localGovtModuleTemplates';
import {
  IDENTITY_PASSPORT_MODULE_TEMPLATES,
  IDENTITY_PASSPORT_MODULE_TEMPLATE_ID_SET,
} from './identityPassportModuleTemplates';
import {
  EMPLOYMENT_HR_MODULE_TEMPLATES,
  EMPLOYMENT_HR_MODULE_TEMPLATE_ID_SET,
} from './employmentHrModuleTemplates';
import {
  REVENUE_DEPT_MODULE_TEMPLATES,
  REVENUE_DEPT_MODULE_TEMPLATE_ID_SET,
} from './revenueDeptModuleTemplates';

export type CatalogItemLifecycleStatus = 'active' | 'unpublished' | 'suspended' | 'deleted';

// Existing templates migrated cleanly from Category 6 (cat-courts) to Category 9 (cat-overseas)
export const OVERSEAS_MIGRATED_TEMPLATE_ID_SET = new Set<string>([
  'tpl-con-overseas-visa',
  'tpl-aff-overseas-employment',
  'tpl-aff-overseas-undertaking',
  'tpl-poa-special-overseas-land',
  'tpl-ovs-refund-settlement',
  'tpl-ovs-passport-receipt',
  'tpl-ovs-sponsorship',
  'tpl-wn-aff-uk-financial',
  'tpl-con-experience',
]);

// Existing dual-relevance templates that also appear in Category 9 (cat-overseas) without duplication
export const DUAL_COURT_OVERSEAS_TEMPLATE_ID_SET = new Set<string>([
  'tpl-aff-one-same-person',
  'tpl-wn-aff-police-character',
  'tpl-wn-aff-nadra-family-c',
]);

// V17: Identity, NADRA, Domicile & Police Character affidavits cleanly organized in Category 5 (cat-civic)
export const CIVIC_IDENTITY_ALIGNED_TEMPLATE_ID_SET = new Set<string>([
  'tpl-wn-aff-domicile-father',
  'tpl-wn-aff-nadra-family-c',
  'tpl-aff-one-same-person',
  'tpl-wn-aff-police-character',
]);

// V17: Court suits, Rent Controller petitions & Court Succession POA cleanly organized in Category 6 (cat-courts)
export const COURT_LITIGATION_ALIGNED_TEMPLATE_ID_SET = new Set<string>([
  'tpl-wn-suit-order37',
  'tpl-wn-poa-succession-urdu',
  'tpl-wn-dept-eviction-petition-urdu',
]);

// V20: Union Council & Municipal files cleanly transferred from Category 5 (cat-civic) to Category 11 (cat-local-govt)
export const LOCAL_GOVT_TRANSFERRED_FROM_CAT5_TEMPLATE_ID_SET = new Set<string>([
  'tpl-wn-trn-birth-cert',
  'tpl-wn-trn-nikah-nama',
  'tpl-wn-dept-ac-civic-uc',
]);

function resolveTemplateMainCategoryId(t: {
  id?: string;
  category_id: string;
  title?: string;
  title_ur?: string;
  description?: string;
  description_ur?: string;
}): string {
  if (t.id && LOCAL_GOVT_TRANSFERRED_FROM_CAT5_TEMPLATE_ID_SET.has(t.id)) {
    return 'cat-local-govt';
  }
  if (t.id && OVERSEAS_MIGRATED_TEMPLATE_ID_SET.has(t.id)) {
    return 'cat-overseas';
  }
  if (t.id && CIVIC_IDENTITY_ALIGNED_TEMPLATE_ID_SET.has(t.id)) {
    return 'cat-civic';
  }
  if (t.id && COURT_LITIGATION_ALIGNED_TEMPLATE_ID_SET.has(t.id)) {
    return 'cat-courts';
  }
  const mapped = mapAnyCategoryIdToMain9(t.category_id, {
    name: t.title,
    name_ur: t.title_ur,
    description: t.description,
    description_ur: t.description_ur,
  });
  return mapped === 'cat-deed' ? 'cat-property' : mapped;
}

const DEFAULT_LEGAL_TEMPLATES: LegalFormTemplate[] = RAW_DEFAULT_LEGAL_TEMPLATES.map((t) => ({
  ...t,
  category_id: resolveTemplateMainCategoryId(t),
  additional_category_ids: DUAL_COURT_OVERSEAS_TEMPLATE_ID_SET.has(t.id)
    ? ['cat-overseas']
    : t.additional_category_ids,
  subcategory_id: '',
}));

const VENDOR_AGREEMENTS_PACK_TEMPLATES: LegalFormTemplate[] = RAW_VENDOR_AGREEMENTS_PACK_TEMPLATES.map((t) => ({
  ...t,
  category_id: resolveTemplateMainCategoryId(t),
  additional_category_ids: DUAL_COURT_OVERSEAS_TEMPLATE_ID_SET.has(t.id)
    ? ['cat-overseas']
    : t.additional_category_ids,
  subcategory_id: '',
}));

const SEEDED_TEMPLATE_CATEGORY_BY_ID = new Map<string, string>(
  [...DEFAULT_LEGAL_TEMPLATES, ...VENDOR_AGREEMENTS_PACK_TEMPLATES].map((t) => [t.id, t.category_id])
);

export const VENDOR_ROLE_TIERS: {
  id: PackageTierType;
  labelEn: string;
  labelUr: string;
  descriptionEn: string;
}[] = [
  { id: 'basic', labelEn: 'Basic Vendor', labelUr: 'بیسک وینڈر', descriptionEn: 'Entry-level daily deed writers' },
  { id: 'standard', labelEn: 'Standard Chamber', labelUr: 'اسٹینڈرڈ چیمبر', descriptionEn: 'Active chambers & auto/property dealers' },
  { id: 'premium', labelEn: 'Premium Enterprise', labelUr: 'پریمیم انٹرپرائز', descriptionEn: 'Full-suite commercial & high-volume offices' },
  { id: 'custom', labelEn: 'Custom / VIP Role', labelUr: 'مخصوص / وی آئی پی', descriptionEn: 'Special bespoke package accounts' },
];

export const ALL_ADMIN_MODULES: AdminModuleKey[] = [
  'dashboard',
  'vendors',
  'packages',
  'deeds',
  'clients',
  'finance',
  'qr_printing',
  'announcements',
  'admin_users',
  'reports',
  'settings',
  'content',
  'logs',
];

export const DEFAULT_ROLE_PERMISSIONS: Record<AdminRoleType, AdminModuleKey[]> = {
  master_admin: [...ALL_ADMIN_MODULES],
  vendor_manager: ['dashboard', 'vendors', 'clients', 'qr_printing', 'reports', 'logs'],
  package_manager: ['dashboard', 'packages', 'vendors', 'reports'],
  deed_manager: ['dashboard', 'deeds', 'clients', 'announcements', 'content', 'reports'],
  finance_manager: ['dashboard', 'finance', 'qr_printing', 'packages', 'reports'],
  read_only_admin: ['dashboard', 'vendors', 'packages', 'deeds', 'clients', 'finance', 'qr_printing', 'announcements', 'reports', 'settings', 'content', 'logs'],
};

export function isAdminAccount(user: User | null | undefined): boolean {
  return Boolean(user && (user.role === 'super_admin' || user.role === 'admin_user'));
}

export function getEffectiveAdminRole(user: User | null | undefined): AdminRoleType {
  if (!user) return 'read_only_admin';
  if (user.admin_role) return user.admin_role;
  if (user.role === 'super_admin') return 'master_admin';
  return 'read_only_admin';
}

export function getEffectiveAdminPermissions(user: User | null | undefined): AdminModuleKey[] {
  if (!user || !isAdminAccount(user)) return [];
  const role = getEffectiveAdminRole(user);
  if (role === 'master_admin' || user.role === 'super_admin') {
    if (user.admin_permissions && user.admin_permissions.length > 0) {
      return user.admin_permissions;
    }
    return [...ALL_ADMIN_MODULES];
  }
  if (user.admin_permissions && user.admin_permissions.length > 0) {
    return user.admin_permissions;
  }
  return DEFAULT_ROLE_PERMISSIONS[role] || ['dashboard'];
}

export function hasAdminModulePermission(
  user: User | null | undefined,
  module: AdminModuleKey,
  action: 'read' | 'write' = 'read'
): boolean {
  if (!user || !isAdminAccount(user)) return false;
  if (user.is_active === false) return false;
  const effRole = getEffectiveAdminRole(user);
  if (action === 'write' && effRole === 'read_only_admin') {
    return false;
  }
  if (effRole === 'master_admin' || user.role === 'super_admin') {
    return true;
  }
  const perms = getEffectiveAdminPermissions(user);
  return perms.includes(module);
}

export interface CategoryAuthorityFlags {
  can_create: boolean;
  can_edit: boolean;
  can_delete: boolean;
  can_share: boolean;
}

export function getCategoryAuthorities(user: User | null | undefined): CategoryAuthorityFlags {
  if (!user || !isAdminAccount(user) || user.is_active === false) {
    return { can_create: false, can_edit: false, can_delete: false, can_share: false };
  }
  const effRole = getEffectiveAdminRole(user);
  if (effRole === 'read_only_admin') {
    return { can_create: false, can_edit: false, can_delete: false, can_share: false };
  }
  if (effRole === 'master_admin' || user.role === 'super_admin') {
    return { can_create: true, can_edit: true, can_delete: true, can_share: true };
  }
  const canWriteDeeds = hasAdminModulePermission(user, 'deeds', 'write');
  if (user.category_authorities) {
    return {
      can_create: canWriteDeeds && Boolean(user.category_authorities.can_create),
      can_edit: canWriteDeeds && Boolean(user.category_authorities.can_edit),
      can_delete: canWriteDeeds && Boolean(user.category_authorities.can_delete),
      can_share: canWriteDeeds && Boolean(user.category_authorities.can_share),
    };
  }
  return {
    can_create: canWriteDeeds,
    can_edit: canWriteDeeds,
    can_delete: canWriteDeeds,
    can_share: canWriteDeeds,
  };
}

export function resolveActingAdmin(
  actingUser: User | string | undefined,
  module: AdminModuleKey,
  requireWrite = true
): { ok: boolean; adminName: string; adminId?: string; error?: string } {
  if (!actingUser) {
    return { ok: true, adminName: 'Super Admin' };
  }
  if (typeof actingUser === 'string') {
    return { ok: true, adminName: actingUser };
  }
  if (!hasAdminModulePermission(actingUser, module, requireWrite ? 'write' : 'read')) {
    return {
      ok: false,
      adminName: actingUser.full_name,
      adminId: actingUser.id,
      error:
        getEffectiveAdminRole(actingUser) === 'read_only_admin'
          ? 'UNAUTHORIZED_READ_ONLY'
          : `FORBIDDEN_ROLE_PERMISSION:${module}`,
    };
  }
  return { ok: true, adminName: actingUser.full_name, adminId: actingUser.id };
}

const STORAGE_KEYS = {
  CURRENT_USER: 'mae_current_user',
  USERS: 'mae_users',
  SETTINGS: 'mae_portal_settings',
  BANNERS: 'mae_banners',
  PACKAGES: 'mae_packages',
  CATEGORIES: 'mae_categories',
  SUBCATEGORIES: 'mae_subcategories',
  TEMPLATES: 'mae_legal_templates',
  TEMPLATE_VERSIONS: 'mae_template_versions',
  PRE_BUILT_FORMS: 'mae_pre_built_forms',
  DOCUMENTS: 'mae_vendor_documents',
  SERIAL_TRACKERS: 'mae_vendor_serial_trackers',
  LINKS: 'mae_important_links',
  LOGS: 'mae_admin_logs',
  WEBSITE_CONTENT: 'mae_website_content',
  PUBLIC_CV_DRAFT: 'mae_public_cv_draft',
  PUBLIC_CV_VERSIONS: 'mae_public_cv_versions',
  PUBLIC_CV_PROFILES: 'mae_public_cv_profiles',
  CLAUSES: 'mae_legal_clauses',
  DELETED_DEFAULT_CLAUSES: 'mae_deleted_default_clauses',
  CLAUSE_SYNC_STATE: 'mae_clause_cloud_sync_state',
  PRINT_SETTINGS: 'mae_print_settings',
  CATEGORY_PRINT_SETTINGS: 'mae_category_print_settings',
  SUBSCRIPTIONS: 'mae_vendor_subscriptions',
  PAYMENTS: 'mae_vendor_payments',
  RENEWAL_REQUESTS: 'mae_renewal_requests',
  NOTIFICATIONS: 'mae_portal_notifications',
  STATUS_HISTORY: 'mae_vendor_status_history',
  EMAIL_CONFIG: 'mae_email_config',
  LOGIN_ATTEMPTS: 'mae_login_attempts',
  CSRF_TOKEN: 'mae_csrf_token',
  SCHEDULER_STATE: 'mae_daily_scheduler_state',
  DYNAMIC_VARIABLES: 'mae_dynamic_variables',
  DRAFT_VERSIONS: 'mae_draft_versions',
  CLIENTS: 'mae_client_records',
  PRIVATE_DEEDS_MIGRATED: 'mae_private_deeds_v1_migrated',
  ALL_DEEDS_V2_MIGRATED: 'mae_all_deeds_v2_migrated',
  WASEEQA_REGISTER: 'mae_waseeqa_register',
  TEMPLATE_REQUESTS: 'mae_template_requests',
  CHAMBER_STAFF: 'mae_chamber_staff',
  VENDOR_SNIPPETS: 'mae_vendor_snippets',
  VENDOR_COMPLAINTS: 'mae_vendor_complaints_v1',
  VENDOR_REG_DRAFT: 'mae_vendor_registration_draft_v1',
  NORMAL_TRANSACTIONS: 'mae_normal_user_transactions',
  PURGED_AUTO_CATALOG_V1: 'mae_purged_auto_catalog_v1',
  VENDOR_AGREEMENTS_PACK_V2: 'mae_vendor_agreements_pack_v2',
  ORGANIZED_WORK_CATALOG_V3: 'mae_organized_work_catalog_v3',
  WASEEQANAVEESI_CATALOG_V4: 'mae_waseeqanaveesi_catalog_v4',
  BANK_BUSINESS_CATALOG_V5: 'mae_bank_business_catalog_v5',
  BANK_BUSINESS_CATALOG_V6: 'mae_bank_business_catalog_v6',
  HOUSE_SALE_PT1_V7: 'mae_house_sale_pt1_v7',
  CONSOLIDATED_9_CATEGORIES_V8: 'mae_consolidated_9_categories_v8',
  CONSOLIDATED_DEED_TO_RELEVANT_V9: 'mae_consolidated_deed_to_relevant_v9',
  CONSOLIDATED_TEMP_HOLDING_V10: 'mae_consolidated_temp_holding_v10',
  PROPERTY_DOC_MODULE_V11: 'mae_property_doc_module_v11',
  PROPERTY_DOC_MODULE_V12: 'mae_property_doc_module_v12',
  PROPERTY_MODULE_OVERRIDES: 'mae_property_module_overrides_v1',
  PROPERTY_MODULE_DELETED_IDS: 'mae_property_module_deleted_ids_v1',
  PROPERTY_MODULE_BACKUPS: 'mae_property_module_backups_v1',
  VEHICLE_DOC_MODULE_V13: 'mae_vehicle_doc_module_v13',
  VEHICLE_MODULE_OVERRIDES: 'mae_vehicle_module_overrides_v1',
  VEHICLE_MODULE_DELETED_IDS: 'mae_vehicle_module_deleted_ids_v1',
  VEHICLE_MODULE_BACKUPS: 'mae_vehicle_module_backups_v1',
  BANK_BUSINESS_DOC_MODULE_V14: 'mae_bank_business_doc_module_v14',
  BANK_BUSINESS_MODULE_OVERRIDES: 'mae_bank_business_module_overrides_v1',
  BANK_BUSINESS_MODULE_DELETED_IDS: 'mae_bank_business_module_deleted_ids_v1',
  BANK_BUSINESS_MODULE_BACKUPS: 'mae_bank_business_module_backups_v1',
  REMOVE_TEMP_HOLDING_CAT9_V15: 'mae_remove_temp_holding_cat9_v15',
  SPLIT_COURT_OVERSEAS_V16: 'mae_split_court_overseas_v16',
  COURT_LEGAL_MODULE_OVERRIDES: 'mae_court_legal_module_overrides_v1',
  COURT_LEGAL_MODULE_DELETED_IDS: 'mae_court_legal_module_deleted_ids_v1',
  OVERSEAS_MODULE_OVERRIDES: 'mae_overseas_module_overrides_v1',
  OVERSEAS_MODULE_DELETED_IDS: 'mae_overseas_module_deleted_ids_v1',
  COURT_OVERSEAS_SPLIT_BACKUPS: 'mae_court_overseas_split_backups_v1',
  REFINE_CAT5678_V17: 'mae_refine_cat5678_v17',
  CAT5678_REFINEMENT_BACKUPS: 'mae_cat5678_refinement_backups_v1',
  ADD_TAXATION_CAT10_V18: 'mae_add_taxation_cat10_v18',
  TAXATION_MODULE_OVERRIDES: 'mae_taxation_module_overrides_v1',
  TAXATION_MODULE_DELETED_IDS: 'mae_taxation_module_deleted_ids_v1',
  TAXATION_CAT10_BACKUPS: 'mae_taxation_cat10_backups_v1',
  ADD_LOCAL_GOVT_CAT11_V19: 'mae_add_local_govt_cat11_v19',
  LOCAL_GOVT_MODULE_OVERRIDES: 'mae_local_govt_module_overrides_v1',
  LOCAL_GOVT_MODULE_DELETED_IDS: 'mae_local_govt_module_deleted_ids_v1',
  LOCAL_GOVT_CAT11_BACKUPS: 'mae_local_govt_cat11_backups_v1',
  RESTRUCTURE_CAT5_TO_CAT11_V20: 'mae_restructure_cat5_to_cat11_v20',
  IDENTITY_PASSPORT_MODULE_OVERRIDES: 'mae_identity_passport_module_overrides_v1',
  IDENTITY_PASSPORT_MODULE_DELETED_IDS: 'mae_identity_passport_module_deleted_ids_v1',
  CAT5_CAT11_RESTRUCTURE_BACKUPS: 'mae_cat5_cat11_restructure_backups_v1',
  ADD_EMPLOYMENT_HR_CAT12_V21: 'mae_add_employment_hr_cat12_v21',
  EMPLOYMENT_HR_MODULE_OVERRIDES: 'mae_employment_hr_module_overrides_v1',
  EMPLOYMENT_HR_MODULE_DELETED_IDS: 'mae_employment_hr_module_deleted_ids_v1',
  EMPLOYMENT_HR_CAT12_BACKUPS: 'mae_employment_hr_cat12_backups_v1',
  EXPAND_REVENUE_CAT3_V22: 'mae_expand_revenue_cat3_v22',
  ADD_CATEGORIES_13_TO_17_V23: 'mae_add_categories_13_to_17_v23',
  ADD_CATEGORY_18_V24: 'mae_add_category_18_v24',
  GOVT_COMPLAINTS_MODULE_OVERRIDES: 'mae_govt_complaints_module_overrides_v1',
  GOVT_COMPLAINTS_MODULE_DELETED_IDS: 'mae_govt_complaints_module_deleted_ids_v1',
  REVENUE_DEPT_MODULE_OVERRIDES: 'mae_revenue_dept_module_overrides_v1',
  REVENUE_DEPT_MODULE_DELETED_IDS: 'mae_revenue_dept_module_deleted_ids_v1',
  REVENUE_CAT3_BACKUPS: 'mae_revenue_cat3_backups_v1',
  HUB_FILE_CATEGORY_OVERRIDES: 'mae_hub_file_category_overrides_v1',
  HUB_FILE_STATUS_OVERRIDES: 'mae_hub_file_status_overrides_v1',
  HUB_CATEGORY_STATUS_OVERRIDES: 'mae_hub_category_status_overrides_v1',
  PURGED_FAKE_SEED_IDS_V2: 'mae_purged_fake_seed_ids_v2',
  DATA_PROTECTION_PREFS: 'mae_data_protection_prefs',
  QUICK_CONTACT_MESSAGES: 'mae_quick_contact_messages',
};

const PROPERTY_MODULE_BUILTIN_ID_SET = new Set<string>(
  PROPERTY_MODULE_TEMPLATES.map((t) => t.id)
);

export const OWNER_ACCOUNT_IDS = {
  admin: 'usr-admin-1',
  vendor: 'usr-vendor-owner',
  user: 'usr-normal-owner',
} as const;

export type OwnerAccountSlot = keyof typeof OWNER_ACCOUNT_IDS;

export const LEGACY_FAKE_SEED_USER_IDS = new Set([
  'usr-vendor-1',
  'usr-vendor-2',
  'usr-vendor-3',
  'usr-vendor-4',
  'usr-vendor-5',
  'usr-mujahid-vendor',
]);

export const LEGACY_FAKE_SEED_EMAILS = new Set([
  'vendor@tariqlaw.com',
  'pending@kamran.com',
  'noman@bashirlaw.com',
  'sheikh@consultancy.pk',
  'farhan@apexdocs.com',
]);

const LEGACY_FAKE_SUBSCRIPTION_IDS = new Set(['sub-seed-v001', 'sub-seed-v004']);
const LEGACY_FAKE_PAYMENT_IDS = new Set(['pay-seed-v001', 'pay-seed-v004']);
const LEGACY_FAKE_CLIENT_IDS = new Set(['cli-seed-1', 'cli-seed-2', 'cli-seed-3', 'cli-seed-4']);

export interface DataProtectionPrefs {
  auto_cloud_sync_enabled: boolean;
  auto_checkpoint_on_update: boolean;
  last_cloud_sync_at?: string;
  last_cloud_sync_by?: string;
  last_cloud_sync_counts?: Record<string, number>;
}

function mergeRecordsById<T extends { id?: string; updated_at?: string; created_at?: string }>(
  localItems: T[],
  incomingItems: T[]
): T[] {
  if (!Array.isArray(incomingItems) || incomingItems.length === 0) {
    return Array.isArray(localItems) ? localItems : [];
  }
  const map = new Map<string, T>();
  (Array.isArray(localItems) ? localItems : []).forEach((item, idx) => {
    const id = item && item.id ? String(item.id) : `__local_${idx}`;
    map.set(id, item);
  });
  incomingItems.forEach((item, idx) => {
    const id = item && item.id ? String(item.id) : `__inc_${idx}`;
    const existing = map.get(id);
    if (!existing) {
      map.set(id, item);
    } else {
      const exTs = String(existing.updated_at || existing.created_at || '');
      const incTs = String(item.updated_at || item.created_at || '');
      if (!exTs || (incTs && incTs >= exTs)) {
        map.set(id, item);
      }
    }
  });
  return Array.from(map.values());
}

const DEFAULT_EMAIL_CONFIG: EmailNotificationConfig = {
  is_configured: false,
  enabled: false,
  provider: '',
  from_email: '',
};

export function normalizeMobile(mobile: string): string {
  const digits = (mobile || '').replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  if (digits.startsWith('0092') && digits.length === 14) {
    return `0${digits.slice(4)}`;
  }
  return digits;
}

export function parsePricePkr(priceStr?: string, fallback?: number): number {
  if (typeof fallback === 'number' && !Number.isNaN(fallback) && fallback >= 0) {
    return fallback;
  }
  if (!priceStr) return 0;
  const cleaned = priceStr.replace(/[^0-9.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatPricePkr(amount: number): string {
  return `Rs. ${Math.max(0, Math.round(amount)).toLocaleString('en-US')}`;
}

export function getDurationDaysForType(durationType: DurationType, customDays?: number): number {
  switch (durationType) {
    case 'monthly':
      return 30;
    case 'quarterly':
      return 90;
    case 'six_monthly':
      return 180;
    case 'yearly':
      return 365;
    case 'custom':
    default:
      return Math.max(1, Number(customDays) || 30);
  }
}

export function todayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function addDaysIsoDate(baseDateStr: string, days: number): string {
  const safeBase = /^\d{4}-\d{2}-\d{2}$/.test(baseDateStr) ? baseDateStr : todayIsoDate();
  const [y, m, d] = safeBase.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().split('T')[0];
}

export function diffCalendarDays(targetDateStr: string, fromDateStr = todayIsoDate()): number {
  const parseUtc = (s: string) => {
    const [y, m, d] = s.split('T')[0].split('-').map(Number);
    return Date.UTC(y, (m || 1) - 1, d || 1);
  };
  return Math.round((parseUtc(targetDateStr) - parseUtc(fromDateStr)) / (1000 * 60 * 60 * 24));
}

export const DEFAULT_PRINT_SETTINGS: PrintSettings = {
  showWatermark: true,
  paperSize: 'a4',
  marginPreset: 'standard',
  marginTop: 18,
  marginBottom: 18,
  marginLeft: 18,
  marginRight: 18,
  templateStyle: 'official',
  showQrCode: true,
  qrPosition: 'bottom-end',
  showStampCalibrationGuide: false,
  includeExecutionBoxes: false,
};

export const DEFAULT_WEBSITE_CONTENT: WebsiteContent = {
  about_us: {
    title: 'About DEED WRITER | وثیقہ نویس',
    title_ur: 'وثیقہ نویس (DEED WRITER) کے بارے میں',
    story: 'DEED WRITER by Mujahid Ayub Enterprises is a private documentation and unregistered bilateral agreement portal. Built for private deed writers, property/vehicle dealers, business partners, and individual practitioners to prepare clean agreements, receipts, 11-month tenancy contracts, and mutual settlements without government registry or roznamcha overhead.',
    story_ur: 'وثیقہ نویس (DEED WRITER) از مجاہد ایوب انٹرپرائزز نجی معاہدہ جات، باہمی اقرار ناموں اور غیر رجسٹرڈ دستاویزات کی تیاری کا جدید ڈیجیٹل پورٹل ہے۔ ہمارا مقصد بغیر کسی سرکاری روزنامچہ، اسٹامپ فیس یا رجسٹری کے جھنجھٹ کے، روزمرہ کے نجی و کاروباری لین دین کو صاف، محفوظ اور مستند تحریری شکل دینا ہے۔',
    mission: 'To empower private documentation professionals with structured bilingual templates, instant serial tracking, and secure client archiving.',
    mission_ur: 'نجی دستاویزات اور باہمی معاہدوں کی تیاری کے لیے تیز، محفوظ اور معیاری اردو و انگریزی سہولت فراہم کرنا۔',
    vision: 'A reliable digital workspace for everyday private agreements, receipts, and unregistered bilateral settlements.',
    vision_ur: 'روزمرہ کے نجی لین دین، معاہدات اور آپسی تصفیوں کے لیے قابلِ اعتماد ڈیجیٹل نظام۔',
    experience_years: 15,
    clients_count: 12500,
    documents_count: 48000,
  },
  services: [
    {
      id: 'srv-1',
      title: 'Private Agreements & Settlements',
      title_ur: 'نجی اقرار نامے، قرض و باہمی صلح نامے',
      description: 'Unregistered bilateral loan agreements, vehicle sale receipts, bayana receipts, and out-of-court settlement deeds.',
      description_ur: 'نجی اقرار نامہ قرض، گاڑی/بائیک کی رسید فروخت، بیعانہ رسید اور آپسی تصفیہ/صلح نامے۔',
      icon: 'FileText',
      is_active: true,
      display_order: 1,
    },
    {
      id: 'srv-2',
      title: '11-Month Private Tenancy Deeds',
      title_ur: '11 ماہ کے نجی کرایہ نامے و لیز معاہدات',
      description: 'Residential and shop tenancy agreements structured under 11 months for private unregistered execution.',
      description_ur: 'رہائشی مکان، فلیٹ، دکان اور گودام کے 11 ماہ کے سادہ و محفوظ نجی کرایہ نامے۔',
      icon: 'Building',
      is_active: true,
      display_order: 2,
    },
    {
      id: 'srv-3',
      title: 'Partnership & Commercial Contracts',
      title_ur: 'شراکت داری و کاروباری معاہدات',
      description: 'Partnership Act 1932 deeds, Non-Disclosure Agreements (NDAs), and business agreements.',
      description_ur: 'پارٹنرشپ ایکٹ 1932 کے تحت شراکت نامہ، این ڈی اے اور کاروباری اقرار نامے۔',
      icon: 'Briefcase',
      is_active: true,
      display_order: 3,
    },
    {
      id: 'srv-4',
      title: 'Power of Attorney (Mukhtar Nama)',
      title_ur: 'مختار نامہ عام و خاص',
      description: 'General and Special Power of Attorney deeds with verification stamps and chamber seals.',
      description_ur: 'مختار نامہ عام اور خاص کے جامع قانونی مسودات تصدیقی مہروں کے ساتھ۔',
      icon: 'Scale',
      is_active: true,
      display_order: 4,
    },
    {
      id: 'srv-5',
      title: 'Professional Multi-Format Resume Builder',
      title_ur: 'پیشہ ورانہ تین قسم کا ریزیومے بلڈر',
      description: 'ATS-Friendly International, Europass-inspired, and Pakistan Normal CV generation with PDF & Print export.',
      description_ur: 'اے ٹی ایس انٹرنیشنل، یوروپاس اور عام پاکستانی سی وی بلڈر مفت پی ڈی ایف ڈاؤن لوڈ اور پرنٹ کے ساتھ۔',
      icon: 'Sparkles',
      is_active: true,
      display_order: 5,
    },
  ],
  contact_info: {
    phone: '',
    mobile: '',
    whatsapp: '',
    email: 'info@mujahidayub.com',
    address_en: 'Commercial Chambers Plaza, Suite 402, Main Boulevard, Lahore & Karachi, Pakistan',
    address_ur: 'کمرشل چیمبرز پلازہ، سویٹ 402، مین بلیوارڈ، لاہور و کراچی، پاکستان',
    office_hours: 'Monday to Saturday: 9:00 AM – 7:00 PM (PKT)',
    office_hours_ur: 'پیر تا ہفتہ: صبح 9:00 بجے تا شام 7:00 بجے',
  },
  social_links: [
    { id: 'soc-1', platform: 'WhatsApp', url: '', is_active: false },
    { id: 'soc-2', platform: 'LinkedIn', url: 'https://linkedin.com/company/mujahidayub', is_active: true },
    { id: 'soc-3', platform: 'Facebook', url: 'https://facebook.com/mujahidayubenterprises', is_active: true },
    { id: 'soc-4', platform: 'YouTube', url: 'https://youtube.com/@mujahidayub', is_active: true },
  ],
  announcements: [
    {
      id: 'ann-1',
      text_en: 'Public Resume Builder is now fully accessible without registration with 3 specialized CV layouts!',
      text_ur: 'پبلک ریزیومے بلڈر اب بغیر رجسٹریشن کے تینوں بین الاقوامی و ملکی لے آؤٹس کے ساتھ مکمل فعال ہے!',
      badge_en: 'NEW FEATURE',
      badge_ur: 'نیا فیچر',
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ],
  terms_conditions: {
    title: 'Terms & Conditions of Service',
    title_ur: 'شرائط و ضوابط',
    content: 'DEED WRITER facilitates drafting, formatting, and private archiving of unregistered bilateral agreements, receipts, undertakings, and 11-month tenancy deeds under mutual party consent and the Contract Act 1872. Parties should verify original CNICs and secure two marginal witnesses when executing private deeds.',
    content_ur: 'وثیقہ نویس پورٹل نجی، غیر رجسٹرڈ باہمی معاہدوں، اقرار ناموں، رسیدوں اور 11 ماہ کے کرایہ ناموں کی تیز رفتار ڈرافٹنگ اور محفوظ ریکارڈ کے لیے ہے۔ کسی بھی نجی دستاویز کی تکمیل پر فریقین کے اصل شناختی کارڈ اور دو گواہان کی تصدیق لازم ہے۔',
    last_updated: '2026-02-01',
  },
  privacy_policy: {
    title: 'Privacy Policy & Data Protection',
    title_ur: 'پرائیویسی پالیسی اور تحفظِ معلومات',
    content: 'We adhere to strict confidentiality standards for all private client deeds and bilateral agreements. Public Resume Builder drafts remain in local browser sessions and can be purged anytime. Each vendor workspace and saved deed history is isolated strictly to its owner account.',
    content_ur: 'ہم فریقین کے نجی معاہدات اور ذاتی کوائف کی مکمل رازداری کے پابند ہیں۔ پبلک ریزیومے بلڈر کا ڈیٹا لوکل سیشن میں رہتا ہے اور ہر وینڈر کا ریکارڈ مکمل طور پر الگ اور محفوظ ہے۔',
    last_updated: '2026-02-01',
  },
};

const DEFAULT_SETTINGS: PortalSettings = {
  portal_name: 'DEED WRITER',
  portal_name_ur: 'وثیقہ نویس',
  contact_phone: '',
  contact_whatsapp: '',
  contact_email: 'info@mujahidayub.com',
  address: 'Commercial Chambers Plaza, Suite 402, Main Boulevard, Lahore & Karachi, Pakistan',
  address_ur: 'کمرشل چیمبرز پلازہ، سویٹ 402، مین بلیوارڈ، لاہور و کراچی، پاکستان',
  announcement_text: 'DEED WRITER Private Deeds Portal is live — Draft unregistered agreements, vehicle receipts, loan deeds, settlements & 11-month leases.',
  announcement_text_ur: 'وثیقہ نویس نجی و غیر رجسٹرڈ معاہدات پورٹل فعال ہے — اقرار نامے، گاڑی کی رسید فروخت، قرض نامے، صلح نامے اور 11 ماہ کے کرایہ نامے تیار کریں۔',
  announcement_active: true,
  announcement_badge_en: 'NOTICE',
  announcement_badge_ur: 'اعلان',
  announcement_tone: 'amber',
  general: {
    tagline_en: 'Private Deeds & Agreement Drafting Portal',
    tagline_ur: 'نجی معاہدات و غیر رجسٹرڈ دستاویزات پورٹل',
    company_name_en: 'Mujahid Ayub Enterprises',
    company_name_ur: 'مجاہد ایوب انٹرپرائزز',
    website_url: 'https://deedwriter.mujahidayub.com',
    custom_domain: '',
    logo_url: '/favicon.svg',
    favicon_url: '/favicon.svg',
  },
  appearance: {
    default_language: 'ur',
    default_direction: 'rtl',
    urdu_font: 'Jameel Noori Nastaleeq',
    english_font: 'Plus Jakarta Sans',
    color_theme: 'emerald',
    banner_height_px: 88,
    logo_size_px: 40,
    sidebar_compact: false,
  },
  document_defaults: {
    default_language: 'ur',
    page_size: 'a4',
    margin_top_mm: 18,
    margin_bottom_mm: 18,
    margin_left_mm: 18,
    margin_right_mm: 18,
    show_letterhead: true,
    letterhead_title: 'DEED WRITER | وثیقہ نویس Private Chambers',
    footer_text: 'Private Unregistered Agreement · Prepared via DEED WRITER | وثیقہ نویس',
    date_format: 'YYYY-MM-DD',
    serial_prefix: 'V',
    show_watermark: true,
  },
  registration: {
    allow_public_registration: true,
    require_manual_approval: true,
    default_vendor_status: 'pending',
    prevent_duplicate_email_mobile: true,
    require_address: false,
    require_city: false,
    require_cnic: false,
  },
  subscription_rules: {
    expiry_reminder_days: [7, 3, 0],
    renewal_rule: 'extend_after_expiry',
    grace_period_days: 0,
    enforce_document_limit: true,
    enforce_package_template_access: true,
  },
  normal_user_billing: {
    per_transaction_fee_pkr: 250,
    require_admin_confirmation: false,
    payment_account_title: 'Mujahid Ayub Enterprises',
    payment_account_number: '',
    jazzcash_number: '',
    easypaisa_number: '',
    bank_name: '',
    bank_iban: '',
    payment_instructions_en:
      'Normal Users pay per document transaction to unlock official Print. Vendors continue on package subscriptions.',
    payment_instructions_ur:
      'عام صارفین (Normal Users) ہر دستاویز کے پرنٹ کے لیے فی ٹرانزیکشن فیس ادا کریں گے۔ ادائیگی مکمل ہونے پر اس دستاویز کا پرنٹ اَن لاک ہو جائے گا۔',
    allow_jazzcash: true,
    allow_easypaisa: true,
    allow_bank_transfer: true,
    allow_online: true,
  },
  notifications_prefs: {
    on_registration: true,
    on_approval: true,
    on_package_assigned: true,
    on_renewal_reminder: true,
    on_expiry: true,
    on_payment: true,
    admin_alerts: true,
  },
  security: {
    session_timeout_minutes: 60,
    max_failed_login_attempts: 5,
    lockout_duration_minutes: 15,
    csrf_protection_enabled: true,
    audit_logging_enabled: true,
  },
  role_access: {
    admin: {
      bypass_all_restrictions: true,
      allow_hub_modules: true,
      allow_calculators: true,
      allow_survey_calculator: true,
      allow_resume_builder: true,
      allow_qr_print: true,
      allow_draft_management: true,
      allow_role_settings_edit: true,
    },
    vendors: {
      allow_hub_modules: true,
      allow_calculators: true,
      allow_survey_calculator: true,
      allow_resume_builder: true,
      allow_qr_print: true,
      allow_draft_templates: true,
      require_active_status_and_package: true,
      allow_client_management: true,
      allow_waseeqa_register: true,
      allow_risk_audit: true,
      allow_custom_snippets: true,
      allow_template_requests: true,
    },
    users: {
      allow_hub_modules: true,
      allow_calculators: true,
      allow_survey_calculator: true,
      allow_resume_builder: true,
      allow_qr_print: true,
      allow_draft_templates: true,
      allow_saved_transactions: true,
      require_payment_before_print: true,
    },
    visitors: {
      allow_hub_modules: false,
      allow_calculators: false,
      allow_survey_calculator: false,
      allow_resume_builder: false,
      allow_qr_print: true,
      allow_draft_templates: false,
      allow_public_directory_view: true,
      allow_qr_deed_verification: true,
      show_packages_pricing: true,
      restriction_notice_en:
        'Visitor access to portal tools is restricted. Please sign in or register an account to use this feature.',
      restriction_notice_ur:
        'وزیٹرز کے لیے پورٹل ٹولز اور دستاویزات کا مفت استعمال بند ہے۔ اس سروس کو استعمال کرنے کے لیے لاگ اِن یا نیا اکاؤنٹ رجسٹر کریں۔',
    },
  },
  updated_at: new Date().toISOString(),
};

const DEFAULT_BANNERS: Banner[] = [
  {
    id: 'ban-1',
    title: 'Private Unregistered Deeds Suite',
    title_ur: 'نجی و غیر رجسٹرڈ معاہدات کا مکمل نظام',
    description: 'Draft private loan deeds, vehicle sale receipts, mutual settlements, and bayana agreements on plain or bond paper.',
    description_ur: 'بغیر کسی سرکاری رجسٹری کے قرض نامے، گاڑی کی رسید فروخت، بیعانہ اور باہمی صلح نامے تیار کریں۔',
    badge: 'PRIVATE DEEDS',
    link: '#services',
    active: true,
  },
  {
    id: 'ban-2',
    title: 'Plain A4 & Custom Letterhead Printing',
    title_ur: 'سادہ A4 اور ذاتی لیٹر ہیڈ پر فوری پرنٹنگ',
    description: 'Compliant with bilateral Contract Act 1872 standards with witness blocks, QR verification, and digital archiving.',
    description_ur: 'دو گواہان کے خانوں، QR تصدیق اور محفوظ کلاؤڈ ریکارڈ کے ساتھ فوری پرنٹ اور پی ڈی ایف سہولت۔',
    badge: 'BILATERAL',
    link: '#services',
    active: true,
  },
];


const DEFAULT_PACKAGES: Package[] = [
  {
    id: 'pkg-basic',
    name: 'Basic Vendor',
    name_ur: 'بیسک وینڈر پیکج',
    tier_type: 'basic',
    description: 'For private deed writers handling everyday receipts, declarations & 11-month rent agreements.',
    description_ur: 'نجی اقرار ناموں، رسیدوں، قرض ناموں اور 11 ماہ کے کرایہ ناموں کے لیے موزوں۔',
    duration_type: 'monthly',
    duration_days: 30,
    max_documents: 25,
    price_amount: 3500,
    price_pkr: 'Rs. 3,500',
    popular: false,
    is_active: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    export_allowed: true,
    allow_clause_library: true,
    allowed_category_ids: [],
    allowed_subcategory_ids: [],
    features: [
      '25 Private Deeds per Month',
      'Vehicle Sale, Loan & Settlement Deeds',
      'Vendor-Wise Serial & QR Verification',
      'Plain A4 & PDF Export',
      'Urdu & English support',
    ],
    features_ur: [
      '25 نجی مسودات ماہانہ',
      'گاڑی فروخت، قرض، بیعانہ و صلح نامے',
      'منفرد وینڈر سیریل اور QR تصدیق',
      'سادہ A4 پرنٹ اور پی ڈی ایف ایکسپورٹ',
      'اردو و انگریزی مکمل سپورٹ',
    ],
  },
  {
    id: 'pkg-standard',
    name: 'Standard Chamber',
    name_ur: 'اسٹینڈرڈ چیمبر پیکج',
    tier_type: 'standard',
    description: 'For active deed writers, property/auto dealers, and private business offices.',
    description_ur: 'نجی وثیقہ نویسوں، پراپرٹی/آٹو ڈیلرز اور کاروباری دفاتر کے لیے بہترین۔',
    duration_type: 'custom',
    duration_days: 60,
    max_documents: 100,
    price_amount: 8500,
    price_pkr: 'Rs. 8,500',
    popular: true,
    is_active: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    export_allowed: true,
    allow_clause_library: true,
    allowed_category_ids: [],
    allowed_subcategory_ids: [],
    features: [
      '100 Private Deeds / 60 Days',
      'All Unregistered Agreements & Receipts',
      '11-Month Residential & Shop Leases',
      'Business Partnership & Mudarabah Deeds',
      'AI CNIC OCR & Urdu-English Translator',
    ],
    features_ur: [
      '100 نجی دستاویزات برائے 60 ایام',
      'تمام غیر رجسٹرڈ معاہدے و رسیدیں',
      '11 ماہ کے رہائشی و دکان کرایہ نامے',
      'کاروباری شراکت و مضاربہ اقرار نامے',
      'AI شناختی کارڈ اسکینر و اردو-انگریزی مترجم',
    ],
  },
  {
    id: 'pkg-premium',
    name: 'Premium Enterprise',
    name_ur: 'پریمیم انٹرپرائز پیکج',
    tier_type: 'premium',
    description: 'High-volume annual capacity with full private & commercial deed templates.',
    description_ur: 'بڑے دفاتر اور زیادہ کام کے لیے تمام نجی و کاروباری دستاویزات تک مکمل سالانہ رسائی۔',
    duration_type: 'yearly',
    duration_days: 365,
    max_documents: 1000,
    price_amount: 25000,
    price_pkr: 'Rs. 25,000',
    popular: false,
    is_active: true,
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    export_allowed: true,
    allow_clause_library: true,
    allowed_category_ids: [],
    allowed_subcategory_ids: [],
    features: [
      '1,000 Documents / Annual License',
      'Complete Private & Commercial Template Suite',
      'Client CRM + AI Legal Risk Audit',
      'Dedicated Serial Number & QR Verification',
      'DOCX Word + Print + PDF Export',
      '24/7 Priority Support',
    ],
    features_ur: [
      '1,000 مسودات سالانہ لائسنس',
      'تمام نجی و کاروباری فارمز تک مکمل رسائی',
      'کلائنٹ ریکارڈ + AI قانونی رسک آڈٹ',
      'مخصوص وینڈر سیریل اور QR تصدیق',
      'Word DOCX + پرنٹ + PDF ایکسپورٹ',
      '24/7 ترجیحی سپورٹ',
    ],
  },
];

const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'cat-deed',
    name: 'Deed Hukam Files (Registry Orders)',
    name_ur: 'ڈیڈ حکم فائلیں (رجسٹری احکام)',
    icon: 'FileSignature',
    accent_color: 'emerald',
    serial_prefix: 'DED',
    description: 'Registry orders, full Waseeqa deeds, Challan 32-A, General & Special Power of Attorney (Mukhtar Nama Aam/Khas) and Revocation.',
    description_ur: 'رجسٹری احکام، مکمل وثیقہ نویس، چالان 32-A، مختار نامہ عام، مختار نامہ خاص اور ابطالِ مختار نامہ۔',
    sort_order: 0,
    is_active: true,
  },
  {
    id: 'cat-property',
    name: '01. Property & Real Estate Hub',
    name_ur: '1. املاک و جائیداد پورٹل',
    icon: 'Home',
    accent_color: 'emerald',
    serial_prefix: 'PRP',
    description: 'Property sale & purchase deeds, Bai Nama, PT-1 agreements, Rent Agreements, Token & Bayana receipts, cancellation & possession handover (Dakhal Nama).',
    description_ur: 'جائیداد کی خرید و فروخت، بیع نامہ، کرایہ نامہ (Rent Agreement)، ٹوکن و بیعانہ معاہدہ، منسوخی سودا اور دخلی قبضہ نامہ۔',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 'cat-wirasat',
    name: '02. Inheritance, Family & Shajra',
    name_ur: '2. وراثت، خاندانی تقسیم و شجرہ نسب',
    icon: 'Users',
    accent_color: 'amber',
    serial_prefix: 'WIR',
    description: 'Inheritance mutations, Succession Certificate, Visual Shajra Nasab, Hiba (Gift), Dastbardari, Family Partition, Will & Matrimonial deeds.',
    description_ur: 'انتقالِ وراثت، جانشینی سرٹیفکیٹ، تصویری شجرہ نسب، ہبہ نامہ، دستبرداری، خاندانی تقسیم، وصیت اور طلاق/خلع دستاویزات۔',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 'cat-patwar',
    name: '03. Revenue Department & Land Administration',
    name_ur: '3. محکمہ مال و ریونیو امور',
    icon: 'Landmark',
    accent_color: 'emerald',
    serial_prefix: 'PTW',
    description: 'Revenue Department, land records, Fard, Mutation (Intiqal), Jamabandi, Khasra Girdawari, Patwari, Girdawar/Kanungo, Naib Tehsildar, Tehsildar, Assistant Commissioner (AC), Land Partition, Demarcation, Revenue Maps, Appeals & Provincial Revenue Affairs.',
    description_ur: 'محکمہ مال، اراضی ریکارڈ، فرد، انتقال، جمعبندی، خسرہ گرداوری، پٹواری، گرداور، قانونگو، نائب تحصیلدار، تحصیلدار، اسسٹنٹ کمشنر، تقسیم اراضی، حدبراری، ریونیو اپیلوں اور دیگر متعلقہ سرکاری امور کی دستاویزات۔',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 'cat-stamps',
    name: '04. Vehicles & Agreements',
    name_ur: '4. گاڑیاں اور معاہدے',
    icon: 'Car',
    accent_color: 'emerald',
    serial_prefix: 'STM',
    description: 'Complete Vehicle Documentation & Agreements: Sale, Purchase, Bayana, Installments, Ownership Transfer, Rent & Lease, Commercial Hire, Partnership/Finance, Repair & Affidavits.',
    description_ur: 'گاڑیوں کے مکمل قانونی معاہدے اور دستاویزات: خرید و فروخت، بیعانہ، اقساط، ملکیت منتقلی، کرایہ و لیز، کمرشل ٹرانسپورٹ، شراکت و فنانس، مرمت اور بیاناتِ حلفی۔',
    sort_order: 4,
    is_active: true,
  },
  {
    id: 'cat-civic',
    name: '05. Identity Card & Passport Documentation',
    name_ur: '5. شناختی کارڈ و پاسپورٹ دستاویزات',
    icon: 'IdCard',
    accent_color: 'sky',
    serial_prefix: 'CVC',
    description: 'CNIC, B-Form/CRC, NADRA, citizenship, passport, identity record corrections, and related applications & declarations.',
    description_ur: 'شناختی کارڈ، ب فارم، نادرا، شہریت، پاسپورٹ، شناختی ریکارڈ کی درستگی اور متعلقہ دستاویزات و درخواستیں۔',
    sort_order: 5,
    is_active: true,
  },
  {
    id: 'cat-courts',
    name: '06. Court & Legal Documentation',
    name_ur: '6. عدالتی و قانونی دستاویزات',
    icon: 'Scale',
    accent_color: 'slate',
    serial_prefix: 'CRT',
    description: 'Civil court applications & suits (including Order 37 recovery & Rent Controller eviction petitions), affidavits & undertakings, legal notices, family/civil deeds & police complaints.',
    description_ur: 'دیوانی دعویٰ جات (بشمول آرڈر 37 ریکوری اور کرایہ داری بے دخلی درخواست)، عدالتی درخواستیں، بیاناتِ حلفی، قانونی نوٹسز، خاندانی و فوجداری درخواستیں۔',
    sort_order: 6,
    is_active: true,
  },
  {
    id: 'cat-calculators',
    name: '07. Tax, Fee, Area & Legal Calculators',
    name_ur: '7. ٹیکس، فیس، رقبہ و قانونی کیلکولیٹرز',
    icon: 'Calculator',
    accent_color: 'violet',
    serial_prefix: 'CLC',
    description: 'Registry tax & stamp fee calculators, land area converter, Khata share splitter, Sharia inheritance, AutoCAD survey & legal calculators.',
    description_ur: 'رجسٹری ٹیکس و اسٹامپ فیس کیلکولیٹر، رقبہ تبدیلی، کھاتہ تقسیم، شرعی وراثت، آٹوکیڈ سروے اور قانونی کیلکولیٹرز۔',
    sort_order: 7,
    is_active: true,
  },
  {
    id: 'cat-bank-business',
    name: '08. Bank & Business Deeds',
    name_ur: '8. بینک و کاروباری دستاویزات',
    icon: 'Banknote',
    accent_color: 'emerald',
    serial_prefix: 'BNK',
    description: 'Bank accounts, loans, loan NOCs, Section 489-F cheque notices, cheques & pronotes, Khata, Murabaha, partnerships, commercial premises & business agreements.',
    description_ur: 'بینک اکاؤنٹ، اسٹاپ پیمنٹ، قرض و NOC، چیک 489-F نوٹس، پرونوٹ، کھاتہ، مرابحہ، شراکت داری، دکان و کاروباری معاہدے۔',
    sort_order: 8,
    is_active: true,
  },
  {
    id: 'cat-overseas',
    name: '09. Overseas & Immigration Documentation',
    name_ur: '9. بیرونِ ملک و امیگریشن دستاویزات',
    icon: 'Globe2',
    accent_color: 'sky',
    serial_prefix: 'OVS',
    description: 'Visa & immigration applications, overseas employment contracts & certificates, financial sponsorship, travel & passport declarations, overseas POA & personal/family affidavits.',
    description_ur: 'ویزا و امیگریشن درخواستیں، بیرونِ ملک ملازمت و سرٹیفکیٹس، مالی اسپانسرشپ، سفر و پاسپورٹ بیانات، اوورسیز مختار نامے اور خاندانی اسناد۔',
    sort_order: 9,
    is_active: true,
  },
  {
    id: 'cat-taxation',
    name: '10. Taxation, Excise & Income Tax Affairs',
    name_ur: '10. ٹیکس، ایکسائز و ٹیکسیشن امور',
    icon: 'Receipt',
    accent_color: 'emerald',
    serial_prefix: 'TAX',
    description: 'Federal (FBR) Income Tax, NTN, Wealth Statement, ATL/Filer, Sales Tax (FBR/PRA/SRB/KPRA/BRA), Provincial Excise & Motor Vehicles (Punjab, Sindh, KP, Balochistan, ICT), Property Tax (UIPT) & Tax Appeals.',
    description_ur: 'وفاقی FBR انکم ٹیکس، NTN، ویلتھ اسٹیٹمنٹ، ATL/فائلر، سیلز ٹیکس (FBR/PRA/SRB/KPRA/BRA)، صوبائی ایکسائز و موٹر وہیکل (پنجاب، سندھ، کے پی، بلوچستان، اسلام آباد)، پراپرٹی ٹیکس اور ٹیکس اپیلیں۔',
    sort_order: 10,
    is_active: true,
  },
  {
    id: 'cat-local-govt',
    name: '11. Local Government & Municipal Services',
    name_ur: '11. لوکل گورنمنٹ و میونسپل سروسز',
    icon: 'Building2',
    accent_color: 'emerald',
    serial_prefix: 'LGM',
    description: 'Municipal Committees, Corporations, Tehsil/District/Union Councils, Cantonment Boards & Development Authorities — administration, building plans, sanitation, encroachment, trade licenses, UC civil registration, municipal taxes & appeals.',
    description_ur: 'میونسپل کمیٹیاں، میونسپل و میٹروپولیٹن کارپوریشنز، تحصیل/ضلع/یونین کونسلز، کنٹونمنٹ بورڈز و ڈویلپمنٹ اتھارٹیز — ایڈمنسٹریشن، بلڈنگ پلان، صفائی، تجاوزات، ٹریڈ لائسنس، یونین کونسل رجسٹریشن، میونسپل ٹیکس اور اپیلیں۔',
    sort_order: 11,
    is_active: true,
  },
  {
    id: 'cat-employment-hr',
    name: '12. Employment, Labour & HR Documentation',
    name_ur: '12. ملازمت، لیبر و HR دستاویزات',
    icon: 'Briefcase',
    accent_color: 'emerald',
    serial_prefix: 'EMP',
    description: 'Employment agreements, appointment letters, resignation, termination, salary, employee rights, service records, labour laws, and organizational HR documentation.',
    description_ur: 'ملازمت کے معاہدے، تقرری، استعفیٰ، برطرفی، تنخواہ، ملازمین کے حقوق، سروس ریکارڈ، لیبر قوانین اور اداروں کے HR معاملات سے متعلق تمام دستاویزات۔',
    sort_order: 12,
    is_active: true,
  },
  {
    id: 'cat-utilities',
    name: '13. Electricity, Gas & Utility Services',
    name_ur: '13. بجلی، گیس و یوٹیلٹی سروسز (WAPDA / SNGPL)',
    icon: 'Building2',
    accent_color: 'amber',
    serial_prefix: 'UTL',
    description: 'New electricity & Sui Gas meter connections (WAPDA/LESCO/IESCO/SNGPL/SSGC), meter name transfer, load enhancement, defective meter review & bill installments.',
    description_ur: 'نیا بجلی و سوئی گیس میٹر درخواست، نام تبدیلی، لوڈ بڑھوانا، خراب میٹر/زائد بل درستگی اور بل اقساط کی درخواستیں۔',
    sort_order: 13,
    is_active: true,
  },
  {
    id: 'cat-police-fia',
    name: '14. Police, Lost Reports & FIA Cybercrime',
    name_ur: '14. پولیس، گمشدگی رپٹ و سائبر کرائم (Police & FIA)',
    icon: 'ShieldCheck',
    accent_color: 'slate',
    serial_prefix: 'POL',
    description: 'Lost CNIC/Passport/Mobile IMEI police reports, tenant/employee police verification, FIR registration, fair inquiry/transfer applications & FIA Cybercrime complaints.',
    description_ur: 'شناختی کارڈ/پاسپورٹ/موبائل گمشدگی رپٹ، کرایہ دار پولیس ویریفکیشن، FIR/تفتیش درخواست اور FIA سائبر کرائم شکایت۔',
    sort_order: 14,
    is_active: true,
  },
  {
    id: 'cat-family-uc',
    name: '15. Nikah, Talaq, Khula & Family Affairs',
    name_ur: '15. نکاح، طلاق، خلع و فیملی امور (Union Council)',
    icon: 'Users',
    accent_color: 'rose',
    serial_prefix: 'FAM',
    description: 'Written Talaq Nama & Union Council Section 7 notice, mutual Khula/Mubaraat settlement, child custody & maintenance agreement, family reconciliation & divorce certificate.',
    description_ur: 'طلاق نامہ و نوٹس چیئرمین یونین کونسل، باہمی رضامندی سے خلع/صلح نامہ، بچوں کی کفالت و ملاقات معاہدہ، حق مہر/جہیز تصفیہ اور طلاق سرٹیفکیٹ۔',
    sort_order: 15,
    is_active: true,
  },
  {
    id: 'cat-education',
    name: '16. Education, Board & University Documents',
    name_ur: '16. تعلیم، بورڈ اور یونیورسٹی دستاویزات',
    icon: 'Landmark',
    accent_color: 'sky',
    serial_prefix: 'EDU',
    description: 'Board & University name/DOB correction affidavits, duplicate Sanad/result card, migration NOC, fee concession/scholarship, degree verification & study gap affidavits.',
    description_ur: 'نام/تاریخِ پیدائش تصحیح بیانِ حلفی، ڈوپلیکیٹ سند، مائگریشن/NOC، فیس معافی، ڈگری تصدیق (IBCC/HEC) اور تعلیمی وقفہ حلف نامہ۔',
    sort_order: 16,
    is_active: true,
  },
  {
    id: 'cat-agriculture',
    name: '17. Agriculture & Farm Lease Deeds',
    name_ur: '17. زراعت اور زرعی زمین ٹھیکہ',
    icon: 'Landmark',
    accent_color: 'emerald',
    serial_prefix: 'AGR',
    description: 'Agricultural land lease (Theka Nama), sharecropping (Batai Nama), joint tubewell partnership, canal Warabandi application, orchard/crop sale & tractor/harvester hire.',
    description_ur: 'زرعی زمین ٹھیکہ نامہ، بٹائی معاہدہ، مشترکہ ٹیوب ویل شراکت نامہ، نہری پانی/وارہ بندی درخواست، باغ فروخت اور زرعی مشینری کرایہ۔',
    sort_order: 17,
    is_active: true,
  },
  {
    id: 'cat-govt-complaints',
    name: "18. Government Departments, Public Complaints & Citizens' Rights",
    name_ur: '18. سرکاری محکمے، عوامی شکایات و شہری حقوق',
    icon: 'Landmark',
    accent_color: 'emerald',
    serial_prefix: 'GOV',
    description:
      'General government applications (DC/AC/Commissioner/Secretary/Chief Secretary/CM/PM Complaint Cells), public complaints against negligence/bribery/delay, Right to Information (RTI) requests & appeals, and Federal/Provincial Ombudsman petitions.',
    description_ur:
      'سرکاری محکموں کو عمومی درخواستیں، عوامی شکایات و افسران کے خلاف درخواستیں، معلومات تک رسائی (RTI)، اور وفاقی و صوبائی محتسب کی 29 دو لسانی دستاویزات۔',
    sort_order: 18,
    is_active: true,
  },
];

const DEFAULT_SUBCATEGORIES: Subcategory[] = [];

// Set of seeded template IDs so cloud sync can merge cleanly without stale defaults
const SEEDED_DEFAULT_TEMPLATE_IDS = new Set(DEFAULT_LEGAL_TEMPLATES.map((t) => t.id));

const DEFAULT_LINKS: ImportantLink[] = [
  // =========================================================================
  // 1. E-STAMPING PORTALS (ای اسٹامپ لنکس - تمام صوبے)
  // =========================================================================
  {
    id: 'estamp-punjab',
    title: 'Punjab e-Stamping (Challan 32-A & Verify)',
    title_ur: 'پنجاب — ای اسٹامپ پیپر پورٹل و آن لائن تصدیق',
    url: 'https://es.punjab.gov.pk',
    category: 'e_stamp',
    description: 'Board of Revenue Punjab e-Stamping for Challan 32-A, DC valuation & online verification.',
  },
  {
    id: 'estamp-sindh',
    title: 'Sindh e-Stamping (BOR Sindh)',
    title_ur: 'سندھ — ای اسٹامپ پیپر و آن لائن تصدیق',
    url: 'https://estamps.gos.pk',
    category: 'e_stamp',
    description: 'Board of Revenue Sindh official judicial & non-judicial e-Stamping portal.',
  },
  {
    id: 'estamp-kp',
    title: 'Khyber Pakhtunkhwa e-Stamping',
    title_ur: 'خیبر پختونخوا — ای اسٹامپ پورٹل و چالان 32-A',
    url: 'https://estamping.kp.gov.pk',
    category: 'e_stamp',
    description: 'KP Revenue & Estate Department e-Stamping, valuation & verification portal.',
  },
  {
    id: 'estamp-balochistan',
    title: 'Balochistan e-Stamping (BOR)',
    title_ur: 'بلوچستان — ای اسٹامپ پیپر و آن لائن تصدیق',
    url: 'https://estamping.gob.pk',
    category: 'e_stamp',
    description: 'Board of Revenue Balochistan official e-Stamping & DC valuation portal.',
  },
  {
    id: 'estamp-ict',
    title: 'Islamabad e-Stamping & ICT Revenue',
    title_ur: 'اسلام آباد — ای اسٹامپ و ریونیو پورٹل (ICT)',
    url: 'https://ictadministration.gov.pk',
    category: 'e_stamp',
    description: 'Islamabad Capital Territory official stamp & revenue administration portal.',
  },
  {
    id: 'estamp-ajk',
    title: 'Azad Jammu & Kashmir Stamp & Revenue (AJK)',
    title_ur: 'آزاد کشمیر — اسٹامپ و ان لینڈ ریونیو (AJK)',
    url: 'https://ird.ajk.gov.pk',
    category: 'e_stamp',
    description: 'AJK Inland Revenue & Central Board of Revenue stamp & treasury portal.',
  },
  {
    id: 'estamp-gb',
    title: 'Gilgit-Baltistan Stamp & Revenue (GB)',
    title_ur: 'گلگت بلتستان — اسٹامپ و محکمہ مال پورٹل',
    url: 'https://gb.gov.pk',
    category: 'e_stamp',
    description: 'Government of Gilgit-Baltistan official stamp & revenue administration portal.',
  },

  // =========================================================================
  // 2. VEHICLE VERIFICATION & REGISTRATION (گاڑی کی تصدیق و رجسٹریشن)
  // =========================================================================
  {
    id: 'veh-punjab',
    title: 'Punjab Vehicle Verification (MTMIS)',
    title_ur: 'پنجاب — گاڑی و موٹر سائیکل تصدیق (MTMIS)',
    url: 'https://mtmis.excise.punjab.gov.pk',
    category: 'vehicle',
    description: 'Punjab Motor Transport Management Information System online vehicle & owner verification.',
  },
  {
    id: 'veh-sindh',
    title: 'Sindh Vehicle Verification',
    title_ur: 'سندھ — گاڑی رجسٹریشن و آن لائن تصدیق',
    url: 'https://www.excise.gos.pk/vehicle/vehicle_search',
    category: 'vehicle',
    description: 'Sindh Excise online vehicle registration number & ownership search.',
  },
  {
    id: 'veh-kp',
    title: 'Khyber Pakhtunkhwa Vehicle Verification',
    title_ur: 'خیبر پختونخوا — گاڑی آن لائن تصدیق (MV Records)',
    url: 'https://www.kpexcise.gov.pk/mvrecords/',
    category: 'vehicle',
    description: 'Khyber Pakhtunkhwa Excise Motor Vehicle online verification records.',
  },
  {
    id: 'veh-ict',
    title: 'Islamabad Vehicle Verification (ICT)',
    title_ur: 'اسلام آباد — گاڑی تصدیق و رجسٹریشن (ICT)',
    url: 'https://islamabadexcise.gov.pk',
    category: 'vehicle',
    description: 'Islamabad Capital Territory online vehicle registration & ownership verification.',
  },
  {
    id: 'veh-balochistan',
    title: 'Balochistan Vehicle Verification',
    title_ur: 'بلوچستان — گاڑی تصدیق و رجسٹریشن پورٹل',
    url: 'https://excise.balochistan.gov.pk',
    category: 'vehicle',
    description: 'Balochistan Excise & Taxation vehicle registration verification & inquiries.',
  },
  {
    id: 'veh-ajk',
    title: 'Azad Jammu & Kashmir Vehicle Verification',
    title_ur: 'آزاد جموں و کشمیر — گاڑی آن لائن تصدیق (AJK)',
    url: 'https://ird.ajk.gov.pk/tokentax/verification.php',
    category: 'vehicle',
    description: 'AJK Inland Revenue Department online motor vehicle verification portal.',
  },
  {
    id: 'veh-gb',
    title: 'Gilgit-Baltistan Vehicle & Portal (GB)',
    title_ur: 'گلگت بلتستان — گاڑی رجسٹریشن و سرکاری پورٹل',
    url: 'https://gb.gov.pk',
    category: 'vehicle',
    description: 'Government of Gilgit-Baltistan official services & motor registration portal.',
  },

  // =========================================================================
  // 3. EXCISE & TAXATION PORTALS (ایکسائز و ٹیکسیشن لنکس)
  // =========================================================================
  {
    id: 'exc-punjab',
    title: 'Excise & Taxation Punjab',
    title_ur: 'پنجاب — محکمہ ایکسائز، ٹیکسیشن و پراپرٹی ٹیکس',
    url: 'https://excise.punjab.gov.pk',
    category: 'excise',
    description: 'Official Punjab Excise, Taxation & Narcotics Control Department portal.',
  },
  {
    id: 'exc-epay-punjab',
    title: 'ePay Punjab (Excise & Stamp Challan)',
    title_ur: 'ای پے پنجاب — ایکسائز، ٹوکن ٹیکس و چالان',
    url: 'https://epay.punjab.gov.pk',
    category: 'excise',
    description: 'Official e-Payment portal for Punjab motor token tax, transfer fees & e-challans.',
  },
  {
    id: 'exc-sindh',
    title: 'Excise & Taxation Sindh',
    title_ur: 'سندھ — محکمہ ایکسائز، ٹیکسیشن و آن لائن ٹیکس',
    url: 'https://excise.gos.pk',
    category: 'excise',
    description: 'Official Excise, Taxation & Narcotics Control Department, Government of Sindh.',
  },
  {
    id: 'exc-kp',
    title: 'Excise & Taxation Khyber Pakhtunkhwa',
    title_ur: 'خیبر پختونخوا — محکمہ ایکسائز و ٹیکسیشن',
    url: 'https://www.kpexcise.gov.pk',
    category: 'excise',
    description: 'Official Excise, Taxation & Narcotics Control Department KP portal.',
  },
  {
    id: 'exc-balochistan',
    title: 'Excise & Taxation Balochistan',
    title_ur: 'بلوچستان — محکمہ ایکسائز و ٹیکسیشن',
    url: 'https://excise.balochistan.gov.pk',
    category: 'excise',
    description: 'Official Excise & Taxation Department, Government of Balochistan.',
  },
  {
    id: 'exc-ict',
    title: 'Excise & Taxation Islamabad (ICT)',
    title_ur: 'اسلام آباد — ایکسائز و ٹیکسیشن ڈیپارٹمنٹ',
    url: 'https://islamabadexcise.gov.pk',
    category: 'excise',
    description: 'Islamabad Excise & Taxation official portal for motor & property taxes.',
  },
  {
    id: 'exc-ajk',
    title: 'AJK Inland Revenue & Excise (IRD)',
    title_ur: 'آزاد کشمیر — ان لینڈ ریونیو و ایکسائز پورٹل',
    url: 'https://ird.ajk.gov.pk',
    category: 'excise',
    description: 'Central Board of Revenue / Inland Revenue Department AJK tax & excise portal.',
  },

  // =========================================================================
  // 4. LAND RECORD & REVENUE PORTALS (لینڈ ریکارڈ ویب سائٹ لنکس)
  // =========================================================================
  {
    id: 'land-punjab',
    title: 'Punjab Land Records Authority (PLRA)',
    title_ur: 'پنجاب — لینڈ ریکارڈ اتھارٹی (پنجاب زمین)',
    url: 'https://www.punjab-zameen.gov.pk',
    category: 'land_record',
    description: 'Official Punjab Land Records Authority portal for Fard, Arazi centers & land record verification.',
  },
  {
    id: 'land-sindh',
    title: 'Sindh Land Records (Sindh Zameen / BOR)',
    title_ur: 'سندھ — لینڈ ریکارڈ و بورڈ آف ریونیو (سندھ زمین)',
    url: 'https://sindhzameen.gos.pk',
    category: 'land_record',
    description: 'Board of Revenue Sindh LARMIS portal for online land record, Deh maps & property registers.',
  },
  {
    id: 'land-kp',
    title: 'Khyber Pakhtunkhwa Land Records (KPLR / e-Fard)',
    title_ur: 'خیبر پختونخوا — لینڈ ریکارڈ و ای فرد (KPLR)',
    url: 'https://kplr.gkp.pk',
    category: 'land_record',
    description: 'Board of Revenue KP Citizen Land Records & online e-Fard portal.',
  },
  {
    id: 'land-kp-rev',
    title: 'KP Revenue & Estate Department',
    title_ur: 'خیبر پختونخوا — محکمہ مال و بورڈ آف ریونیو',
    url: 'https://revenue.kp.gov.pk',
    category: 'land_record',
    description: 'Official Revenue & Estate Department, Government of Khyber Pakhtunkhwa.',
  },
  {
    id: 'land-balochistan',
    title: 'Balochistan Land Records & BOR',
    title_ur: 'بلوچستان — بورڈ آف ریونیو و لینڈ ریکارڈ',
    url: 'https://bor.balochistan.gov.pk',
    category: 'land_record',
    description: 'Board of Revenue Balochistan official land record & revenue portal.',
  },
  {
    id: 'land-ict',
    title: 'Islamabad Land Record & ICT Revenue',
    title_ur: 'اسلام آباد — لینڈ ریکارڈ و محکمہ مال (ICT)',
    url: 'https://ictadministration.gov.pk',
    category: 'land_record',
    description: 'Islamabad Capital Territory Administration Revenue & Land Record services.',
  },
  {
    id: 'land-ajk',
    title: 'Azad Jammu & Kashmir Land & Revenue (AJK)',
    title_ur: 'آزاد کشمیر — بورڈ آف ریونیو و لینڈ ریکارڈ',
    url: 'https://ajk.gov.pk',
    category: 'land_record',
    description: 'Azad Government of the State of Jammu & Kashmir official revenue portal.',
  },
  {
    id: 'land-gb',
    title: 'Gilgit-Baltistan Land & Revenue (GB)',
    title_ur: 'گلگت بلتستان — محکمہ مال و لینڈ ریکارڈ',
    url: 'https://gb.gov.pk',
    category: 'land_record',
    description: 'Government of Gilgit-Baltistan Revenue & Land Administration portal.',
  },
];

function buildOwnerSeedUsers(): User[] {
  const startDate = todayIsoDate();
  const expiryDate = addDaysIsoDate(startDate, 365);
  const nowIso = new Date().toISOString();
  return [
    {
      id: OWNER_ACCOUNT_IDS.admin,
      email: 'mujahidayub24@gmail.com',
      full_name: 'Mujahid Ayub (Super Admin)',
      mobile: '',
      business_name: 'Mujahid Ayub Enterprises',
      address: 'Executive Chambers, Lahore',
      city: 'Lahore',
      province: 'Punjab',
      district: 'Lahore',
      tehsil: 'Lahore',
      professional_designation: 'Chief Administrator & Legal Portal Owner',
      role: 'super_admin',
      admin_role: 'master_admin',
      admin_permissions: [...ALL_ADMIN_MODULES],
      is_active: true,
      status: 'active',
      created_at: '2026-01-01T00:00:00Z',
    },
    {
      id: OWNER_ACCOUNT_IDS.vendor,
      email: 'vendor@mujahidayub.pk',
      full_name: 'Mujahid Ayub',
      mobile: '',
      business_name: 'Mujahid Ayub Wasiqa & Legal Chamber',
      address: 'Wasiqa Chamber, Tehsil Courts, Lahore',
      city: 'Lahore',
      province: 'Punjab',
      district: 'Lahore',
      tehsil: 'Lahore',
      professional_designation: 'Licensed Deed Writer (وثیقہ نویس)',
      court_or_tehsil_office: 'Tehsil Courts / Sub-Registrar Office Lahore',
      specialization_areas: [
        'Property Bayana & Sale',
        'Rental & Lease Deeds',
        'Power of Attorney',
        'Affidavits & Undertakings',
      ],
      role: 'vendor',
      vendor_role: 'standard',
      status: 'active',
      vendor_code: 'V001',
      package_id: 'pkg-standard',
      package_name: 'Standard Chamber',
      package_start_date: startDate,
      package_expiry_date: expiryDate,
      package_status: 'active',
      current_subscription_id: 'sub-owner-v001',
      payment_status: 'Paid',
      max_documents: 100,
      used_documents: 0,
      export_allowed: true,
      allow_pdf_download: true,
      allow_print: true,
      allow_saved_documents: true,
      approved_at: nowIso,
      approved_by: 'Mujahid Ayub (Super Admin)',
      created_at: nowIso,
      updated_at: nowIso,
    },
    {
      id: OWNER_ACCOUNT_IDS.user,
      email: 'user@mujahidayub.pk',
      full_name: 'Mujahid Ayub (Normal User)',
      mobile: '',
      business_name: 'Normal User (Pay-Per-Transaction)',
      address: 'Lahore',
      city: 'Lahore',
      province: 'Punjab',
      district: 'Lahore',
      tehsil: 'Lahore',
      user_category: 'Individual / Citizen',
      intended_use: 'Portal Inspection & Pay-Per-Transaction Testing',
      role: 'normal',
      is_active: true,
      status: 'active',
      package_status: 'none',
      created_at: nowIso,
      updated_at: nowIso,
    },
  ];
}

function buildOwnerDefaultSubscription(): VendorSubscription {
  const startDate = todayIsoDate();
  const expiryDate = addDaysIsoDate(startDate, 365);
  const nowIso = new Date().toISOString();
  return {
    id: 'sub-owner-v001',
    vendor_id: OWNER_ACCOUNT_IDS.vendor,
    vendor_name: 'Mujahid Ayub',
    vendor_code: 'V001',
    package_id: 'pkg-standard',
    package_name: 'Standard Chamber',
    package_name_ur: 'اسٹینڈرڈ چیمبر پیکج',
    duration_type: 'yearly',
    duration_days: 365,
    start_date: startDate,
    end_date: expiryDate,
    max_documents: 100,
    original_price: 0,
    discount_amount: 0,
    final_amount: 0,
    status: 'active',
    action_type: 'assignment',
    admin_notes: 'Owner chamber test & verification workspace subscription.',
    assigned_by: 'Mujahid Ayub (Super Admin)',
    allow_pdf_download: true,
    allow_print: true,
    allow_saved_documents: true,
    export_allowed: true,
    created_at: nowIso,
  };
}

const SEED_USERS: User[] = buildOwnerSeedUsers();

export const StorageService = {
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(buildOwnerSeedUsers()));
    }
    const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!rawSettings) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    } else {
      try {
        const parsed = JSON.parse(rawSettings);
        if (
          parsed.portal_name !== 'DEED WRITER' ||
          parsed.portal_name_ur !== 'وثیقہ نویس'
        ) {
          parsed.portal_name = 'DEED WRITER';
          parsed.portal_name_ur = 'وثیقہ نویس';
          parsed.announcement_text = DEFAULT_SETTINGS.announcement_text;
          parsed.announcement_text_ur = DEFAULT_SETTINGS.announcement_text_ur;
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(parsed));
        }
      } catch {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
      }
    }
    if (!localStorage.getItem(STORAGE_KEYS.BANNERS)) {
      localStorage.setItem(STORAGE_KEYS.BANNERS, JSON.stringify(DEFAULT_BANNERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.PACKAGES)) {
      localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(DEFAULT_PACKAGES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES)) {
      localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TEMPLATES)) {
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NORMAL_TRANSACTIONS)) {
      localStorage.setItem(STORAGE_KEYS.NORMAL_TRANSACTIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.DOCUMENTS)) {
      localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLAUSES)) {
      localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(DEFAULT_LEGAL_CLAUSES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SERIAL_TRACKERS)) {
      const initialTrackers: VendorSerialTracker[] = [
        {
          vendor_id: OWNER_ACCOUNT_IDS.vendor,
          vendor_code: 'V001',
          last_sequence: 0,
          updated_at: new Date().toISOString(),
        },
      ];
      localStorage.setItem(STORAGE_KEYS.SERIAL_TRACKERS, JSON.stringify(initialTrackers));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LINKS)) {
      localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(DEFAULT_LINKS));
    }
    // One-time idempotent migration consolidating all categories & files strictly into the 9 Main Categories (1-9) with zero subcategories
    if (!localStorage.getItem(STORAGE_KEYS.CONSOLIDATED_9_CATEGORIES_V8)) {
      try {
        this.reconcileNineMainCategoriesCatalog({
          forceRefresh: true,
          updatePackages: true,
        });
        localStorage.setItem(STORAGE_KEYS.PURGED_AUTO_CATALOG_V1, '1');
        localStorage.setItem(STORAGE_KEYS.VENDOR_AGREEMENTS_PACK_V2, '1');
        localStorage.setItem(STORAGE_KEYS.ORGANIZED_WORK_CATALOG_V3, '1');
        localStorage.setItem(STORAGE_KEYS.WASEEQANAVEESI_CATALOG_V4, '1');
        localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_CATALOG_V5, '1');
        localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_CATALOG_V6, '1');
        localStorage.setItem(STORAGE_KEYS.HOUSE_SALE_PT1_V7, '1');
        localStorage.setItem(STORAGE_KEYS.CONSOLIDATED_9_CATEGORIES_V8, '1');
        localStorage.setItem(STORAGE_KEYS.CONSOLIDATED_DEED_TO_RELEVANT_V9, '1');
      } catch {
        // ignore migration error
      }
    } else if (!localStorage.getItem(STORAGE_KEYS.CONSOLIDATED_DEED_TO_RELEVANT_V9)) {
      try {
        this.reconcileNineMainCategoriesCatalog({
          forceRefresh: false,
          updatePackages: true,
        });
        localStorage.setItem(STORAGE_KEYS.CONSOLIDATED_DEED_TO_RELEVANT_V9, '1');
      } catch {
        // ignore migration error
      }
    }
    // Legacy V10 flag marked complete (Category 9 temporary holding has been retired by V15)
    if (!localStorage.getItem(STORAGE_KEYS.CONSOLIDATED_TEMP_HOLDING_V10)) {
      localStorage.setItem(STORAGE_KEYS.CONSOLIDATED_TEMP_HOLDING_V10, '1');
    }
    // One-time idempotent migration (V11/V12): Quota-safe dynamic overlay setup + cleanup of any oversized V11 copies + package sync (never touching existing Sale Deed ID 2)
    if (
      !localStorage.getItem(STORAGE_KEYS.PROPERTY_DOC_MODULE_V11) ||
      !localStorage.getItem(STORAGE_KEYS.PROPERTY_DOC_MODULE_V12)
    ) {
      try {
        this.seedPropertyDocumentationModule({ createBackupFirst: true, updatePackages: true });
        localStorage.setItem(STORAGE_KEYS.PROPERTY_DOC_MODULE_V11, '1');
        localStorage.setItem(STORAGE_KEYS.PROPERTY_DOC_MODULE_V12, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V13): Category 4 Vehicles & Agreements overlay initialization (strictly Category 4 only; never modifies packages or other categories)
    if (!localStorage.getItem(STORAGE_KEYS.VEHICLE_DOC_MODULE_V13)) {
      try {
        this.seedVehicleDocumentationModule({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.VEHICLE_DOC_MODULE_V13, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V14): Category 8 Banking & Business Documentation overlay initialization (strictly Category 8 only; never modifies packages or other categories)
    if (!localStorage.getItem(STORAGE_KEYS.BANK_BUSINESS_DOC_MODULE_V14)) {
      try {
        this.seedBankBusinessDocumentationModule({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_DOC_MODULE_V14, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V15): Remove Category 9 (cat-temp-holding) and transfer every file inside it to its relevant Category 1-8
    if (!localStorage.getItem(STORAGE_KEYS.REMOVE_TEMP_HOLDING_CAT9_V15)) {
      try {
        this.removeTempHoldingCategory9V15();
        localStorage.setItem(STORAGE_KEYS.REMOVE_TEMP_HOLDING_CAT9_V15, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V16): Split Category 6 into Category 6 (Court & Legal Documentation) + Category 9 (Overseas & Immigration Documentation) with pre-migration backup snapshot (never modifies Categories 1-5, 7, 8 or Packages)
    if (!localStorage.getItem(STORAGE_KEYS.SPLIT_COURT_OVERSEAS_V16)) {
      try {
        this.migrateSplitCourtOverseasV16({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.SPLIT_COURT_OVERSEAS_V16, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V17): Rename Categories 5 & 7 and cleanly align Category 5, 6 & 8 documents with pre-migration backup (strictly preserves all 9 categories, 576 entries, Categories 1-4 & 9, Packages, Users & Settings)
    if (!localStorage.getItem(STORAGE_KEYS.REFINE_CAT5678_V17)) {
      try {
        this.migrateRefineCategories5678V17({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.REFINE_CAT5678_V17, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V18): Add Category 10 (Taxation, Excise & Income Tax Affairs) with pre-migration backup snapshot (strictly preserves Categories 0-9, all existing templates, Users, Vendors & Settings)
    if (!localStorage.getItem(STORAGE_KEYS.ADD_TAXATION_CAT10_V18)) {
      try {
        this.migrateAddTaxationCat10V18({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.ADD_TAXATION_CAT10_V18, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V19): Add Category 11 (Local Government & Municipal Services) with pre-migration backup snapshot (strictly preserves Categories 0-10, all existing templates, Users, Vendors & Settings)
    if (!localStorage.getItem(STORAGE_KEYS.ADD_LOCAL_GOVT_CAT11_V19)) {
      try {
        this.migrateAddLocalGovtCat11V19({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.ADD_LOCAL_GOVT_CAT11_V19, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V20): Restructure Category 5 -> "Identity Card & Passport Documentation" and transfer Union Council & Municipal files to Category 11 with pre-migration backup snapshot (strictly preserves all other categories, IDs, forms, Users, Vendors & Packages)
    if (!localStorage.getItem(STORAGE_KEYS.RESTRUCTURE_CAT5_TO_CAT11_V20)) {
      try {
        this.migrateRestructureCat5ToCat11V20({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.RESTRUCTURE_CAT5_TO_CAT11_V20, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V21): Add Category 12 (Employment, Labour & HR Documentation) with pre-migration backup snapshot (strictly preserves Categories 0-11, all existing templates, Users, Vendors, Packages & Settings)
    if (!localStorage.getItem(STORAGE_KEYS.ADD_EMPLOYMENT_HR_CAT12_V21)) {
      try {
        this.migrateAddEmploymentHrCat12V21({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.ADD_EMPLOYMENT_HR_CAT12_V21, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V22): Expand existing Category 3 (cat-patwar) -> Revenue Department & Land Administration / محکمہ مال و ریونیو امور with pre-migration backup snapshot (strictly preserves all existing Category 3 items and all other categories, Users, Vendors, Packages & Settings)
    if (!localStorage.getItem(STORAGE_KEYS.EXPAND_REVENUE_CAT3_V22)) {
      try {
        this.migrateExpandRevenueCat3V22({ createBackupFirst: true });
        localStorage.setItem(STORAGE_KEYS.EXPAND_REVENUE_CAT3_V22, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V23): Add Categories 13-17 (Utilities, Police/FIA, Family/UC, Education, Agriculture)
    if (!localStorage.getItem(STORAGE_KEYS.ADD_CATEGORIES_13_TO_17_V23)) {
      try {
        this.migrateAddCategories13To17V23();
        localStorage.setItem(STORAGE_KEYS.ADD_CATEGORIES_13_TO_17_V23, '1');
      } catch {
        // ignore migration error
      }
    }
    // One-time idempotent migration (V24): Add Category 18 (Government Departments, Public Complaints & Citizens' Rights)
    if (!localStorage.getItem(STORAGE_KEYS.ADD_CATEGORY_18_V24)) {
      try {
        this.migrateAddCategory18V24();
        localStorage.setItem(STORAGE_KEYS.ADD_CATEGORY_18_V24, '1');
      } catch {
        // ignore migration error
      }
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
    } else {
      try {
        const existingUsers: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
        // Scrub any legacy plaintext passwords stored in browser localStorage
        let dirtyUsers = false;
        const cleanedUsers = existingUsers.map((eu) => {
          if (eu.password !== undefined) {
            dirtyUsers = true;
            const { password: _removed, ...rest } = eu;
            return rest as User;
          }
          return eu;
        });
        if (dirtyUsers) {
          localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(cleanedUsers));
        }
        const curRaw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        if (curRaw) {
          const parsedCur = JSON.parse(curRaw) as User;
          if (parsedCur && parsedCur.password !== undefined) {
            const { password: _removedCur, ...cleanCur } = parsedCur;
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(cleanCur));
          }
        }
      } catch {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
      }
    }

    // Clear legacy hardcoded sample defaults if they remain untouched in stored settings/website content
    try {
      const storedSettingsRaw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (storedSettingsRaw) {
        const storedSettings = JSON.parse(storedSettingsRaw) as PortalSettings;
        let settingsDirty = false;
        if (storedSettings.contact_phone === '+92 (300) 1234567') {
          storedSettings.contact_phone = '';
          settingsDirty = true;
        }
        if (storedSettings.normal_user_billing?.payment_account_number === '0300-1234567 (JazzCash / Easypaisa)') {
          storedSettings.normal_user_billing.payment_account_number = '';
          settingsDirty = true;
        }
        if (settingsDirty) {
          localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(storedSettings));
        }
      }
      const storedWebRaw = localStorage.getItem(STORAGE_KEYS.WEBSITE_CONTENT);
      if (storedWebRaw) {
        const storedWeb = JSON.parse(storedWebRaw) as WebsiteContent;
        let webDirty = false;
        if (storedWeb.contact_info) {
          if (storedWeb.contact_info.mobile === '+92 (300) 1234567') {
            storedWeb.contact_info.mobile = '';
            webDirty = true;
          }
          if (storedWeb.contact_info.whatsapp === '+92 (300) 1234567') {
            storedWeb.contact_info.whatsapp = '';
            webDirty = true;
          }
          if (storedWeb.contact_info.phone === '+92 (42) 35789012') {
            storedWeb.contact_info.phone = '';
            webDirty = true;
          }
        }
        if (Array.isArray(storedWeb.social_links)) {
          storedWeb.social_links = storedWeb.social_links.map((s) => {
            if (s.url === 'https://wa.me/923001234567') {
              webDirty = true;
              return { ...s, url: '', is_active: false };
            }
            return s;
          });
        }
        if (webDirty) {
          localStorage.setItem(STORAGE_KEYS.WEBSITE_CONTENT, JSON.stringify(storedWeb));
        }
      }
    } catch {
      // ignore settings cleanup error
    }

    if (!localStorage.getItem(STORAGE_KEYS.LOGS)) {
      const initialLogs: AdminActivityLog[] = [
        {
          id: 'log-1',
          admin_name: 'System Initializer',
          action: 'PORTAL_BOOTSTRAP',
          target_type: 'SYSTEM',
          details: 'Initialized Mujahid Ayub Enterprises portal with Stage 1 security protocols.',
          timestamp: new Date().toISOString(),
        },
      ];
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(initialLogs));
    }
    if (!localStorage.getItem(STORAGE_KEYS.WEBSITE_CONTENT)) {
      localStorage.setItem(STORAGE_KEYS.WEBSITE_CONTENT, JSON.stringify(DEFAULT_WEBSITE_CONTENT));
    }

    // Additive Stage 9+ migration for Packages (preserves custom edits)
    try {
      const pkgsRaw = localStorage.getItem(STORAGE_KEYS.PACKAGES);
      if (pkgsRaw) {
        const pkgs: Package[] = JSON.parse(pkgsRaw);
        let touched = false;
        const upgraded = pkgs.map((p) => {
          const updated: Package = { ...p };
          if (updated.price_amount === undefined) {
            updated.price_amount = parsePricePkr(updated.price_pkr);
            touched = true;
          }
          if (!updated.duration_type) {
            updated.duration_type =
              updated.duration_days === 30
                ? 'monthly'
                : updated.duration_days === 90
                ? 'quarterly'
                : updated.duration_days === 180
                ? 'six_monthly'
                : updated.duration_days === 365
                ? 'yearly'
                : 'custom';
            touched = true;
          }
          if (updated.allow_pdf_download === undefined) {
            updated.allow_pdf_download = true;
            touched = true;
          }
          if (updated.allow_print === undefined) {
            updated.allow_print = true;
            touched = true;
          }
          if (updated.allow_saved_documents === undefined) {
            updated.allow_saved_documents = true;
            touched = true;
          }
          if (updated.export_allowed === undefined) {
            updated.export_allowed = true;
            touched = true;
          }
          if (updated.allow_clause_library === undefined) {
            updated.allow_clause_library = true;
            touched = true;
          }
          return updated;
        });
        if (touched) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(upgraded));
        }
      }
    } catch {
      // ignore non-fatal migration error
    }

    // Clean initialization of Subscriptions, Payments, Renewals, Status History, Email Config
    if (!localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS)) {
      localStorage.setItem(
        STORAGE_KEYS.SUBSCRIPTIONS,
        JSON.stringify([buildOwnerDefaultSubscription()])
      );
    }

    if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) {
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify([]));
    }

    if (!localStorage.getItem(STORAGE_KEYS.RENEWAL_REQUESTS)) {
      localStorage.setItem(STORAGE_KEYS.RENEWAL_REQUESTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.STATUS_HISTORY)) {
      localStorage.setItem(STORAGE_KEYS.STATUS_HISTORY, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.EMAIL_CONFIG)) {
      localStorage.setItem(STORAGE_KEYS.EMAIL_CONFIG, JSON.stringify(DEFAULT_EMAIL_CONFIG));
    }

    if (!localStorage.getItem(STORAGE_KEYS.PRE_BUILT_FORMS)) {
      localStorage.setItem(STORAGE_KEYS.PRE_BUILT_FORMS, JSON.stringify(DEFAULT_PRE_BUILT_FORMS));
    } else {
      try {
        const storedForms: PreBuiltFormDefinition[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRE_BUILT_FORMS) || '[]');
        const ids = new Set(storedForms.map((f) => f.id));
        const missing = DEFAULT_PRE_BUILT_FORMS.filter((d) => !ids.has(d.id));
        if (missing.length > 0) {
          localStorage.setItem(STORAGE_KEYS.PRE_BUILT_FORMS, JSON.stringify([...storedForms, ...missing]));
        }
      } catch {
        // ignore
      }
    }

    // Additive Stage 10 template workflow_status
    try {
      const tplRaw = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      const tpls: LegalFormTemplate[] = tplRaw ? JSON.parse(tplRaw) : [];
      let tplTouched = false;
      const upgradedTpls = tpls.map((t) => {
        if (!t.workflow_status || t.allow_pdf_download === undefined) {
          tplTouched = true;
          return {
            ...t,
            workflow_status: t.workflow_status || ('published' as const),
            allow_pdf_download: t.allow_pdf_download ?? true,
            allow_print: t.allow_print ?? true,
            allow_saved_documents: t.allow_saved_documents ?? true,
          };
        }
        return t;
      });
      if (tplTouched) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(upgradedTpls));
      }

      if (!localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS)) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify([]));
      }
    } catch {
      // ignore
    }

    if (!localStorage.getItem(STORAGE_KEYS.CSRF_TOKEN)) {
      const token = `mae_csrf_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(STORAGE_KEYS.CSRF_TOKEN, token);
    }

    if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify([]));
    }

    // One-time idempotent purge of all fake seed IDs & provisioning of the 3 clean Owner IDs
    if (!localStorage.getItem(STORAGE_KEYS.PURGED_FAKE_SEED_IDS_V2)) {
      try {
        const ownerSeeds = buildOwnerSeedUsers();
        const existingRaw = localStorage.getItem(STORAGE_KEYS.USERS);
        const existingUsers: User[] = existingRaw ? JSON.parse(existingRaw) : [];

        // Keep real users while stripping fake seeded IDs & emails
        const realUsers = Array.isArray(existingUsers)
          ? existingUsers.filter(
              (u) =>
                u &&
                !LEGACY_FAKE_SEED_USER_IDS.has(u.id) &&
                !LEGACY_FAKE_SEED_EMAILS.has((u.email || '').trim().toLowerCase())
            )
          : [];

        const userMap = new Map<string, User>();
        realUsers.forEach((u) => {
          userMap.set(u.id, u);
        });

        ownerSeeds.forEach((ownerSeed) => {
          const byEmail = Array.from(userMap.values()).find(
            (u) => (u.email || '').trim().toLowerCase() === ownerSeed.email.toLowerCase()
          );
          if (!userMap.has(ownerSeed.id) && !byEmail) {
            userMap.set(ownerSeed.id, ownerSeed);
          }
        });

        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(Array.from(userMap.values())));

        // Strip fake serial trackers
        try {
          const trackersRaw = localStorage.getItem(STORAGE_KEYS.SERIAL_TRACKERS);
          const trackers: VendorSerialTracker[] = trackersRaw ? JSON.parse(trackersRaw) : [];
          const cleanTrackers = Array.isArray(trackers)
            ? trackers.filter((t) => !LEGACY_FAKE_SEED_USER_IDS.has(t.vendor_id))
            : [];
          if (!cleanTrackers.some((t) => t.vendor_id === OWNER_ACCOUNT_IDS.vendor)) {
            cleanTrackers.push({
              vendor_id: OWNER_ACCOUNT_IDS.vendor,
              vendor_code: 'V001',
              last_sequence: 0,
              updated_at: new Date().toISOString(),
            });
          }
          localStorage.setItem(STORAGE_KEYS.SERIAL_TRACKERS, JSON.stringify(cleanTrackers));
        } catch {
          // ignore
        }

        // Strip fake subscriptions & ensure owner vendor subscription exists
        try {
          const subsRaw = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS);
          const subs: VendorSubscription[] = subsRaw ? JSON.parse(subsRaw) : [];
          const cleanSubs = Array.isArray(subs)
            ? subs.filter(
                (s) =>
                  !LEGACY_FAKE_SUBSCRIPTION_IDS.has(s.id) &&
                  !LEGACY_FAKE_SEED_USER_IDS.has(s.vendor_id)
              )
            : [];
          if (!cleanSubs.some((s) => s.vendor_id === OWNER_ACCOUNT_IDS.vendor)) {
            cleanSubs.unshift(buildOwnerDefaultSubscription());
          }
          localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(cleanSubs));
        } catch {
          // ignore
        }

        // Strip fake payments
        try {
          const payRaw = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
          const pays: PaymentRecord[] = payRaw ? JSON.parse(payRaw) : [];
          const cleanPays = Array.isArray(pays)
            ? pays.filter(
                (p) =>
                  !LEGACY_FAKE_PAYMENT_IDS.has(p.id) &&
                  !LEGACY_FAKE_SEED_USER_IDS.has(p.vendor_id)
              )
            : [];
          localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(cleanPays));
        } catch {
          // ignore
        }

        // Strip fake clients
        try {
          const cliRaw = localStorage.getItem(STORAGE_KEYS.CLIENTS);
          const clis: ClientRecord[] = cliRaw ? JSON.parse(cliRaw) : [];
          const cleanClis = Array.isArray(clis)
            ? clis.filter(
                (c) =>
                  !LEGACY_FAKE_CLIENT_IDS.has(c.id) &&
                  !LEGACY_FAKE_SEED_USER_IDS.has(c.owner_user_id)
              )
            : [];
          localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(cleanClis));
        } catch {
          // ignore
        }

        // Clear active session only if currently signed into a purged fake seed ID
        const cur = this.getCurrentUser();
        if (
          cur &&
          (LEGACY_FAKE_SEED_USER_IDS.has(cur.id) ||
            LEGACY_FAKE_SEED_EMAILS.has((cur.email || '').trim().toLowerCase()))
        ) {
          this.setCurrentUser(null);
        }

        localStorage.setItem(STORAGE_KEYS.PURGED_FAKE_SEED_IDS_V2, '1');
      } catch {
        // ignore
      }
    }

    // Ensure Master Admin metadata remains healthy
    try {
      const users = this.getUsers();
      let usersTouched = false;
      const upgradedUsers = users.map((u) => {
        if (u.id === OWNER_ACCOUNT_IDS.admin && (!u.admin_role || u.is_active === undefined)) {
          usersTouched = true;
          return {
            ...u,
            admin_role: u.admin_role || ('master_admin' as const),
            admin_permissions: u.admin_permissions && u.admin_permissions.length > 0 ? u.admin_permissions : [...ALL_ADMIN_MODULES],
            is_active: u.is_active ?? true,
          };
        }
        return u;
      });
      if (usersTouched) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(upgradedUsers));
      }
    } catch {
      // ignore
    }

    this.syncExpiriesAndNotifications();
  },

  getSettings(): PortalSettings {
    const defRoles = DEFAULT_SETTINGS.role_access!;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) return DEFAULT_SETTINGS;
      const parsed = JSON.parse(raw);
      const parsedRoles = parsed.role_access || {};
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        general: { ...DEFAULT_SETTINGS.general, ...(parsed.general || {}) },
        appearance: { ...DEFAULT_SETTINGS.appearance, ...(parsed.appearance || {}) },
        document_defaults: { ...DEFAULT_SETTINGS.document_defaults, ...(parsed.document_defaults || {}) },
        registration: { ...DEFAULT_SETTINGS.registration, ...(parsed.registration || {}) },
        subscription_rules: { ...DEFAULT_SETTINGS.subscription_rules, ...(parsed.subscription_rules || {}) },
        normal_user_billing: { ...DEFAULT_SETTINGS.normal_user_billing, ...(parsed.normal_user_billing || {}) },
        notifications_prefs: { ...DEFAULT_SETTINGS.notifications_prefs, ...(parsed.notifications_prefs || {}) },
        security: { ...DEFAULT_SETTINGS.security, ...(parsed.security || {}) },
        role_access: {
          admin: { ...defRoles.admin, ...(parsedRoles.admin || {}) },
          vendors: { ...defRoles.vendors, ...(parsedRoles.vendors || {}) },
          users: { ...defRoles.users, ...(parsedRoles.users || {}) },
          visitors: { ...defRoles.visitors, ...(parsedRoles.visitors || {}) },
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  getRoleAccessSettings(): RoleAccessSettings {
    const defRoles = DEFAULT_SETTINGS.role_access!;
    const current = this.getSettings().role_access;
    return {
      admin: { ...defRoles.admin, ...(current?.admin || {}) },
      vendors: { ...defRoles.vendors, ...(current?.vendors || {}) },
      users: { ...defRoles.users, ...(current?.users || {}) },
      visitors: { ...defRoles.visitors, ...(current?.visitors || {}) },
    };
  },

  saveSettings(settings: PortalSettings, actingUser: User | string = 'Mujahid Ayub'): { success: boolean; error?: string } {
    const authSettings = resolveActingAdmin(actingUser, 'settings', true);
    const auth = authSettings.ok ? authSettings : resolveActingAdmin(actingUser, 'announcements', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const defRoles = DEFAULT_SETTINGS.role_access!;
    const incomingRoles = settings.role_access;
    const merged: PortalSettings = {
      ...DEFAULT_SETTINGS,
      ...settings,
      general: { ...DEFAULT_SETTINGS.general!, ...(settings.general || {}) },
      appearance: { ...DEFAULT_SETTINGS.appearance!, ...(settings.appearance || {}) },
      document_defaults: { ...DEFAULT_SETTINGS.document_defaults!, ...(settings.document_defaults || {}) },
      registration: { ...DEFAULT_SETTINGS.registration!, ...(settings.registration || {}) },
      subscription_rules: { ...DEFAULT_SETTINGS.subscription_rules!, ...(settings.subscription_rules || {}) },
      normal_user_billing: { ...DEFAULT_SETTINGS.normal_user_billing!, ...(settings.normal_user_billing || {}) },
      notifications_prefs: { ...DEFAULT_SETTINGS.notifications_prefs!, ...(settings.notifications_prefs || {}) },
      security: { ...DEFAULT_SETTINGS.security!, ...(settings.security || {}) },
      role_access: {
        admin: { ...defRoles.admin, ...(incomingRoles?.admin || {}) },
        vendors: { ...defRoles.vendors, ...(incomingRoles?.vendors || {}) },
        users: { ...defRoles.users, ...(incomingRoles?.users || {}) },
        visitors: { ...defRoles.visitors, ...(incomingRoles?.visitors || {}) },
      },
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('settings', merged, auth.adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      auth.adminName,
      'UPDATE_PORTAL_SETTINGS',
      'SETTINGS',
      `Updated portal settings (Name: "${merged.portal_name}", Timeout: ${merged.security?.session_timeout_minutes}m)`
    );
    return { success: true };
  },

  dispatchClausesUpdated(detail?: Record<string, unknown>): void {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mae:clauses-updated', { detail: detail || {} }));
    }
  },

  getDeletedDefaultClauseIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DELETED_DEFAULT_CLAUSES);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  },

  setDeletedDefaultClauseIds(ids: string[]): void {
    localStorage.setItem(STORAGE_KEYS.DELETED_DEFAULT_CLAUSES, JSON.stringify(Array.from(new Set(ids))));
  },

  getClauseCloudSyncState(): ClauseCloudSyncState {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CLAUSE_SYNC_STATE);
      if (!raw) {
        return { enabled: false, last_sync_status: 'local_only' };
      }
      const parsed = JSON.parse(raw);
      return {
        enabled: Boolean(parsed.enabled),
        last_pushed_at: parsed.last_pushed_at || undefined,
        last_pushed_by: parsed.last_pushed_by || undefined,
        last_revision: typeof parsed.last_revision === 'number' ? parsed.last_revision : undefined,
        last_clause_count: typeof parsed.last_clause_count === 'number' ? parsed.last_clause_count : undefined,
        last_sync_status: parsed.last_sync_status || (parsed.enabled ? 'idle' : 'local_only'),
        last_sync_error: parsed.last_sync_error || undefined,
      };
    } catch {
      return { enabled: false, last_sync_status: 'local_only' };
    }
  },

  saveClauseCloudSyncState(next: ClauseCloudSyncState): ClauseCloudSyncState {
    localStorage.setItem(STORAGE_KEYS.CLAUSE_SYNC_STATE, JSON.stringify(next));
    return next;
  },

  setClauseCloudSyncEnabled(
    enabled: boolean,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; state: ClauseCloudSyncState; error?: string } {
    const authCheck = resolveActingAdmin(actingUser, 'deeds', true);
    if (!authCheck.ok) {
      return { success: false, state: this.getClauseCloudSyncState(), error: authCheck.error };
    }
    const prev = this.getClauseCloudSyncState();
    const next: ClauseCloudSyncState = {
      ...prev,
      enabled,
      last_sync_status: enabled
        ? prev.last_pushed_at
          ? 'synced'
          : 'idle'
        : 'local_only',
      last_sync_error: enabled ? undefined : prev.last_sync_error,
    };
    this.saveClauseCloudSyncState(next);
    this.addAdminLog(
      authCheck.adminName,
      'TOGGLE_CLAUSE_CLOUD_SYNC',
      'TEMPLATE',
      `${enabled ? 'Enabled' : 'Disabled'} Clause Library cloud sync for vendor distribution`
    );
    this.dispatchClausesUpdated({ cloudSyncEnabled: enabled });
    return { success: true, state: next };
  },

  buildClauseCloudPayload(
    pushedBy: string,
    mode: 'auto' | 'force_push' = 'force_push'
  ): ClauseCloudPayload {
    const state = this.getClauseCloudSyncState();
    const clauses = this.getClauses().slice(0, 250);
    const deletedDefaultIds = this.getDeletedDefaultClauseIds();
    const nextRevision = Math.max(Date.now(), (state.last_revision || 0) + 1);
    return {
      clauses,
      deletedDefaultIds,
      revision: nextRevision,
      pushedAt: new Date().toISOString(),
      pushedBy,
      mode,
    };
  },

  async forcePushClausesToCloud(
    actingUser: User | string = 'Super Admin'
  ): Promise<{
    success: boolean;
    syncedCount: number;
    revision: number;
    pushedAt: string;
    requiresFirebaseAuth?: boolean;
    error?: string;
  }> {
    const authCheck = resolveActingAdmin(actingUser, 'deeds', true);
    if (!authCheck.ok) {
      return {
        success: false,
        syncedCount: 0,
        revision: 0,
        pushedAt: '',
        error: authCheck.error || 'Unauthorized admin role.',
      };
    }

    const syncState = this.getClauseCloudSyncState();
    if (!syncState.enabled) {
      return {
        success: false,
        syncedCount: 0,
        revision: 0,
        pushedAt: '',
        error: 'CLOUD_SYNC_DISABLED',
      };
    }

    const payload = this.buildClauseCloudPayload(authCheck.adminName, 'force_push');

    if (typeof window === 'undefined') {
      return {
        success: false,
        syncedCount: 0,
        revision: payload.revision,
        pushedAt: payload.pushedAt,
        error: 'Cloud force-push requires a browser client session.',
      };
    }

    try {
      const { FirebaseSync } = await import('./firebaseSync');
      const res = await FirebaseSync.forcePushClauseLibrary(payload, authCheck.adminName);
      if (!res.ok) {
        this.saveClauseCloudSyncState({
          ...syncState,
          enabled: true,
          last_sync_status: 'error',
          last_sync_error: res.error || 'Force-push failed.',
        });
        this.dispatchClausesUpdated({ forcePushError: res.error });
        return {
          success: false,
          syncedCount: 0,
          revision: res.revision,
          pushedAt: res.pushedAt,
          requiresFirebaseAuth: res.requiresFirebaseAuth,
          error: res.error || 'Force-push failed.',
        };
      }

      this.saveClauseCloudSyncState({
        enabled: true,
        last_pushed_at: res.pushedAt,
        last_pushed_by: authCheck.adminName,
        last_revision: res.revision,
        last_clause_count: res.syncedCount,
        last_sync_status: 'synced',
        last_sync_error: undefined,
      });

      this.addAdminLog(
        authCheck.adminName,
        'FORCE_PUSH_CLAUSES',
        'TEMPLATE',
        `Force-pushed ${res.syncedCount} legal clauses (Rev #${res.revision}) to all vendor devices`
      );
      this.dispatchClausesUpdated({
        revision: res.revision,
        mode: 'force_push',
        syncedCount: res.syncedCount,
      });

      return {
        success: true,
        syncedCount: res.syncedCount,
        revision: res.revision,
        pushedAt: res.pushedAt,
      };
    } catch (err: any) {
      const msg = err?.message || 'Unexpected error during cloud force-push.';
      this.saveClauseCloudSyncState({
        ...syncState,
        enabled: true,
        last_sync_status: 'error',
        last_sync_error: msg,
      });
      return {
        success: false,
        syncedCount: 0,
        revision: payload.revision,
        pushedAt: payload.pushedAt,
        error: msg,
      };
    }
  },

  getClauses(): LegalClause[] {
    try {
      const deletedSet = new Set(this.getDeletedDefaultClauseIds());
      const raw = localStorage.getItem(STORAGE_KEYS.CLAUSES);
      if (!raw) {
        return DEFAULT_LEGAL_CLAUSES.filter((def) => !deletedSet.has(def.id));
      }
      const stored: LegalClause[] = JSON.parse(raw);
      const existingIds = new Set(stored.map((c) => c.id));
      const missingDefaults = DEFAULT_LEGAL_CLAUSES.filter(
        (def) => !existingIds.has(def.id) && !deletedSet.has(def.id)
      );
      if (missingDefaults.length > 0) {
        const merged = [...stored, ...missingDefaults];
        localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(merged));
        return merged;
      }
      return stored;
    } catch {
      return DEFAULT_LEGAL_CLAUSES;
    }
  },

  saveClause(
    clause: Partial<LegalClause>,
    authorName = 'Advocate / Drafter',
    options?: { skipAutoSync?: boolean }
  ): LegalClause {
    const categoryUrMap: Record<LegalClause['category'], string> = {
      Termination: 'تنسیخ معاہدہ',
      Indemnity: 'ضمانت و عدم بار',
      'Force Majeure': 'ناگہانی حالات (فورس میژور)',
      Payment: 'وصولی زر ثمن',
      Possession: 'حوالگی قبضہ',
      Arbitration: 'ثالثی و تصفیہ',
      'Stamp Duty': 'اسٹامپ ڈیوٹی و ٹیکس',
      Confidentiality: 'رازداری و عدم افشاء',
      Affidavit: 'بیان حلفی',
      General: 'عمومی و ورثاء',
    };
    const resolvedCategory = clause.category || 'General';
    const list = this.getClauses();
    const existing = clause.id ? list.find((c) => c.id === clause.id) : undefined;
    const now = new Date().toISOString();
    const newClause: LegalClause = {
      id: clause.id || `cl-${Date.now()}`,
      category: resolvedCategory,
      category_ur: clause.category_ur || categoryUrMap[resolvedCategory] || 'عمومی',
      title: clause.title || existing?.title || 'Custom Legal Clause',
      title_ur: clause.title_ur || existing?.title_ur || 'خصوصی قانونی شق',
      text_en: clause.text_en ?? existing?.text_en ?? '',
      text_ur: clause.text_ur ?? existing?.text_ur ?? '',
      tags: clause.tags && clause.tags.length > 0 ? clause.tags : existing?.tags || ['custom', 'clause'],
      is_custom: clause.is_custom !== undefined ? clause.is_custom : existing ? existing.is_custom : true,
      created_at: existing?.created_at || clause.created_at || now,
      updated_at: now,
    };
    const idx = list.findIndex((c) => c.id === newClause.id);
    if (idx >= 0) {
      list[idx] = newClause;
    } else {
      list.unshift(newClause);
    }
    localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(list));

    const deletedIds = this.getDeletedDefaultClauseIds();
    if (deletedIds.includes(newClause.id)) {
      this.setDeletedDefaultClauseIds(deletedIds.filter((d) => d !== newClause.id));
    }

    this.addAdminLog(authorName, 'SAVE_CLAUSE', 'TEMPLATE', `Saved legal clause: "${newClause.title}"`);
    this.dispatchClausesUpdated({ savedId: newClause.id });

    if (!options?.skipAutoSync && typeof window !== 'undefined') {
      const syncState = this.getClauseCloudSyncState();
      if (syncState.enabled) {
        const autoPayload = this.buildClauseCloudPayload(authorName, 'auto');
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('clauses', autoPayload, authorName))
          .catch(() => {});
      }
    }
    return newClause;
  },

  deleteClause(id: string, authorName = 'Admin', options?: { skipAutoSync?: boolean }): void {
    const existing = this.getClauses().find((c) => c.id === id);
    const list = this.getClauses().filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(list));

    if (DEFAULT_LEGAL_CLAUSES.some((d) => d.id === id)) {
      const deleted = this.getDeletedDefaultClauseIds();
      this.setDeletedDefaultClauseIds([...deleted, id]);
    }

    if (existing) {
      this.addAdminLog(authorName, 'DELETE_CLAUSE', 'TEMPLATE', `Deleted legal clause: "${existing.title}"`);
    }
    this.dispatchClausesUpdated({ deletedId: id });

    if (!options?.skipAutoSync && typeof window !== 'undefined') {
      const syncState = this.getClauseCloudSyncState();
      if (syncState.enabled) {
        const autoPayload = this.buildClauseCloudPayload(authorName, 'auto');
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('clauses', autoPayload, authorName))
          .catch(() => {});
      }
    }
  },

  resetClausesToDefault(authorName = 'Admin'): LegalClause[] {
    this.setDeletedDefaultClauseIds([]);
    const defaultsCopy = DEFAULT_LEGAL_CLAUSES.map((c) => ({ ...c }));
    localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(defaultsCopy));
    this.addAdminLog(authorName, 'RESET_CLAUSES_DEFAULT', 'TEMPLATE', 'Reset local legal clause library to portal defaults');
    this.dispatchClausesUpdated({ reset: true });

    if (typeof window !== 'undefined') {
      const syncState = this.getClauseCloudSyncState();
      if (syncState.enabled) {
        const autoPayload = this.buildClauseCloudPayload(authorName, 'auto');
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('clauses', autoPayload, authorName))
          .catch(() => {});
      }
    }
    return defaultsCopy;
  },

  sanitizePrintSettings(
    raw?: Partial<PrintSettings> | null,
    fallback: PrintSettings = DEFAULT_PRINT_SETTINGS
  ): PrintSettings {
    const src = raw && typeof raw === 'object' ? raw : {};
    const clampNum = (val: unknown, min: number, max: number, fb: number): number => {
      const n = typeof val === 'number' ? val : Number(val);
      if (!Number.isFinite(n) || n <= 0) return fb;
      return Math.round(Math.max(min, Math.min(max, n)));
    };
    const paperSize: PrintSettings['paperSize'] =
      src.paperSize === 'legal' || src.paperSize === 'a4' ? src.paperSize : fallback.paperSize;
    const templateStyle: PrintSettings['templateStyle'] =
      src.templateStyle === 'official' || src.templateStyle === 'standard'
        ? src.templateStyle
        : fallback.templateStyle;
    const marginPreset: PrintSettings['marginPreset'] =
      src.marginPreset === 'standard' ||
      src.marginPreset === 'stamp_paper' ||
      src.marginPreset === 'narrow' ||
      src.marginPreset === 'custom'
        ? src.marginPreset
        : fallback.marginPreset;
    const qrPosition: PrintSettings['qrPosition'] =
      src.qrPosition === 'top-end' ||
      src.qrPosition === 'bottom-end' ||
      src.qrPosition === 'bottom-start'
        ? src.qrPosition
        : fallback.qrPosition || 'bottom-end';

    return {
      paperSize,
      templateStyle,
      marginPreset,
      marginTop: clampNum(src.marginTop, 5, 140, fallback.marginTop),
      marginBottom: clampNum(src.marginBottom, 5, 80, fallback.marginBottom),
      marginLeft: clampNum(src.marginLeft, 5, 50, fallback.marginLeft),
      marginRight: clampNum(src.marginRight, 5, 50, fallback.marginRight),
      showWatermark:
        typeof src.showWatermark === 'boolean' ? src.showWatermark : fallback.showWatermark,
      showStampCalibrationGuide:
        typeof src.showStampCalibrationGuide === 'boolean'
          ? src.showStampCalibrationGuide
          : Boolean(fallback.showStampCalibrationGuide),
      showQrCode:
        typeof src.showQrCode === 'boolean' ? src.showQrCode : fallback.showQrCode !== false,
      qrPosition,
      includeExecutionBoxes:
        typeof src.includeExecutionBoxes === 'boolean'
          ? src.includeExecutionBoxes
          : Boolean(fallback.includeExecutionBoxes),
    };
  },

  getPrintSettings(categoryId?: string): PrintSettings {
    let base = this.sanitizePrintSettings(DEFAULT_PRINT_SETTINGS);
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRINT_SETTINGS);
      if (raw) {
        base = this.sanitizePrintSettings(JSON.parse(raw), base);
      }
      if (categoryId) {
        const catRaw = localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS);
        if (catRaw) {
          const map: Record<string, Partial<PrintSettings>> = JSON.parse(catRaw);
          if (map && map[categoryId]) {
            return this.sanitizePrintSettings(map[categoryId], base);
          }
        }
      }
    } catch {
      return base;
    }
    return base;
  },

  savePrintSettings(settings: PrintSettings, categoryId?: string): void {
    const clean = this.sanitizePrintSettings(settings);
    if (categoryId) {
      try {
        const catRaw = localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS);
        const map: Record<string, PrintSettings> = catRaw ? JSON.parse(catRaw) : {};
        map[categoryId] = clean;
        localStorage.setItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS, JSON.stringify(map));
      } catch {
        localStorage.setItem(
          STORAGE_KEYS.CATEGORY_PRINT_SETTINGS,
          JSON.stringify({ [categoryId]: clean })
        );
      }
    } else {
      localStorage.setItem(STORAGE_KEYS.PRINT_SETTINGS, JSON.stringify(clean));
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mae:print-settings-updated', { detail: { categoryId: categoryId || null } })
      );
    }
  },

  savePrintSettingsToAllCategories(settings: PrintSettings): PrintSettings {
    const clean = this.sanitizePrintSettings(settings);
    try {
      localStorage.setItem(STORAGE_KEYS.PRINT_SETTINGS, JSON.stringify(clean));
      localStorage.removeItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS);
    } catch {
      // ignore storage quota errors
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mae:print-settings-updated', { detail: { allCategories: true } })
      );
    }
    return clean;
  },

  hasCategoryPrintOverride(categoryId: string): boolean {
    try {
      const catRaw = localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS);
      if (!catRaw) return false;
      const map: Record<string, PrintSettings> = JSON.parse(catRaw);
      return Boolean(map && map[categoryId]);
    } catch {
      return false;
    }
  },

  resetCategoryPrintSettings(categoryId: string): PrintSettings {
    try {
      const catRaw = localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS);
      if (catRaw) {
        const map: Record<string, PrintSettings> = JSON.parse(catRaw);
        if (map && map[categoryId]) {
          delete map[categoryId];
          localStorage.setItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS, JSON.stringify(map));
        }
      }
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('mae:print-settings-updated', { detail: { categoryId, reset: true } })
      );
    }
    return this.getPrintSettings();
  },

  getBanners(): Banner[] {
    const raw = localStorage.getItem(STORAGE_KEYS.BANNERS);
    return raw ? JSON.parse(raw) : DEFAULT_BANNERS;
  },

  getPackages(): Package[] {
    const raw = localStorage.getItem(STORAGE_KEYS.PACKAGES);
    return raw ? JSON.parse(raw) : DEFAULT_PACKAGES;
  },

  reconcileNineMainCategoriesCatalog(options?: {
    forceRefresh?: boolean;
    updatePackages?: boolean;
  }): boolean {
    const forceRefresh = Boolean(options?.forceRefresh);
    const updatePackages = options?.updatePackages !== false;
    let changed = false;

    try {
      const nowIso = new Date().toISOString();

      // 1. Enforce strictly the 9 Main Categories (1-9), preserving any custom icon image / share settings on matching IDs
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      const storedCats: Category[] = Array.isArray(rawCats) ? rawCats : [];
      const existingById = new Map<string, Category>();
      storedCats.forEach((c) => {
        if (c && MAIN_9_CATEGORY_IDS.has(c.id)) {
          existingById.set(c.id, c);
        }
      });

      const nextCats: Category[] = DEFAULT_CATEGORIES.map((defCat) => {
        const existing = existingById.get(defCat.id);
        if (!existing) {
          changed = true;
          return {
            ...defCat,
            is_active: true,
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: true,
            shared_with_vendors: true,
            created_at: nowIso,
            updated_at: nowIso,
          };
        }
        const mergedCat: Category = {
          ...existing,
          name: defCat.name,
          name_ur: defCat.name_ur,
          description: existing.description || defCat.description,
          description_ur: existing.description_ur || defCat.description_ur,
          icon: existing.icon_image || existing.image_url || existing.icon_url ? existing.icon : defCat.icon,
          accent_color: defCat.accent_color,
          serial_prefix: defCat.serial_prefix,
          sort_order: defCat.sort_order,
          is_active: true,
          created_by_admin: true,
          shared_with_guests: false,
          shared_with_normal_users: existing.shared_with_normal_users !== false,
          shared_with_vendors: existing.shared_with_vendors !== false,
          updated_at: forceRefresh ? nowIso : existing.updated_at || nowIso,
        };
        if (
          existing.name !== mergedCat.name ||
          existing.name_ur !== mergedCat.name_ur ||
          existing.sort_order !== mergedCat.sort_order ||
          existing.is_active !== true
        ) {
          changed = true;
        }
        return mergedCat;
      });

      if (storedCats.length !== nextCats.length || storedCats.some((c) => !MAIN_9_CATEGORY_IDS.has(c?.id))) {
        changed = true;
      }
      if (changed || forceRefresh) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(nextCats));
      }

      // 2. Eliminate ALL subcategories strictly
      const rawSubs = JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES) || '[]');
      if (Array.isArray(rawSubs) && rawSubs.length > 0) {
        localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify([]));
        changed = true;
      } else if (!localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES)) {
        localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify([]));
      }

      // 3. Re-map ALL existing templates (including custom templates) into 1-9 & clear subcategory_id, and ensure all default templates exist
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      const storedTpls: LegalFormTemplate[] = Array.isArray(rawTpls) ? [...rawTpls] : [];
      let tplsDirty = false;

      for (let i = 0; i < storedTpls.length; i++) {
        const cur = storedTpls[i];
        if (!cur) continue;
        let mappedCatId = mapAnyCategoryIdToMain9(cur.category_id, {
          name: cur.title,
          name_ur: cur.title_ur,
          description: cur.description,
          description_ur: cur.description_ur,
        });
        if (mappedCatId === 'cat-deed') {
          mappedCatId = 'cat-property';
        }
        if (cur.category_id !== mappedCatId || cur.subcategory_id !== '') {
          storedTpls[i] = {
            ...cur,
            category_id: mappedCatId,
            subcategory_id: '',
            updated_at: nowIso,
          };
          tplsDirty = true;
        }
      }

      const tplIndexMap = new Map(storedTpls.map((t, idx) => [t.id, idx]));
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      const storedVers: LegalTemplateVersion[] = Array.isArray(rawVers) ? [...rawVers] : [];
      let versDirty = false;

      for (let i = 0; i < storedVers.length; i++) {
        const curVer = storedVers[i];
        if (!curVer) continue;
        const mappedCatId = mapAnyCategoryIdToMain9(curVer.category_id, {
          name: curVer.title,
          name_ur: curVer.title_ur,
          description: curVer.description,
          description_ur: curVer.description_ur,
        });
        if (curVer.category_id !== mappedCatId || curVer.subcategory_id !== '') {
          storedVers[i] = {
            ...curVer,
            category_id: mappedCatId,
            subcategory_id: '',
            updated_at: nowIso,
          };
          versDirty = true;
        }
      }

      const verByTplId = new Map<string, number>();
      storedVers.forEach((v, idx) => {
        if (!verByTplId.has(v.template_id)) verByTplId.set(v.template_id, idx);
      });

      const UPGRADE_FLAG = 'mae_cat1_property_upgrade_v2';
      const shouldSyncCat1Upgrade = localStorage.getItem(UPGRADE_FLAG) !== '1';
      const UPGRADED_PROPERTY_TEMPLATE_IDS = new Set([
        'tpl-con-house-sale-deed',
        'tpl-prop-plot-sale-deed',
        'tpl-prop-house-sale-pt1',
        'tpl-con-sale',
        'tpl-aff-bayana',
        'tpl-priv-bayana-receipt',
        'tpl-wn-prop-society-sale',
        'tpl-ten-res',
        'tpl-prop-possession-memo',
        'tpl-wn-prop-surrender-deed',
        'tpl-prop-bayana-cancellation',
        'tpl-wn-prop-tatima-registry',
        'tpl-poa-gen',
        'tpl-poa-revocation',
      ]);

      DEFAULT_LEGAL_TEMPLATES.forEach((defTpl) => {
        const isUpgradedPropertyTpl = shouldSyncCat1Upgrade && UPGRADED_PROPERTY_TEMPLATE_IDS.has(defTpl.id);
        const existingIdx = tplIndexMap.get(defTpl.id);
        if (existingIdx === undefined) {
          const liveTpl: LegalFormTemplate = {
            ...JSON.parse(JSON.stringify(defTpl)),
            category_id: defTpl.category_id,
            subcategory_id: '',
            version: defTpl.version || 1,
            is_active: true,
            workflow_status: 'published',
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: true,
            shared_with_vendors: true,
            allow_pdf_download: true,
            allow_print: true,
            allow_saved_documents: true,
            published_by: 'System Admin Pack',
            published_at: nowIso,
            created_at: nowIso,
            updated_at: nowIso,
          };
          storedTpls.push(liveTpl);
          tplIndexMap.set(defTpl.id, storedTpls.length - 1);
          tplsDirty = true;
        } else {
          const curTpl = storedTpls[existingIdx];
          const hasValidMainCat = Boolean(curTpl.category_id && MAIN_9_CATEGORY_IDS.has(curTpl.category_id));
          if (isUpgradedPropertyTpl) {
            storedTpls[existingIdx] = {
              ...curTpl,
              category_id: hasValidMainCat ? curTpl.category_id : defTpl.category_id,
              title: defTpl.title,
              title_ur: defTpl.title_ur,
              description: defTpl.description,
              description_ur: defTpl.description_ur,
              fixed_legal_text: defTpl.fixed_legal_text,
              fields: JSON.parse(JSON.stringify(defTpl.fields || [])),
              version: Math.max(curTpl.version || 1, defTpl.version || 2),
              subcategory_id: '',
              updated_at: nowIso,
            };
            tplsDirty = true;
          } else if (!hasValidMainCat || curTpl.subcategory_id !== '') {
            storedTpls[existingIdx] = {
              ...curTpl,
              category_id: hasValidMainCat ? curTpl.category_id : defTpl.category_id,
              subcategory_id: '',
              updated_at: nowIso,
            };
            tplsDirty = true;
          }
        }

        const verIdx = verByTplId.get(defTpl.id);
        if (verIdx === undefined) {
          const matchedTpl = storedTpls[tplIndexMap.get(defTpl.id)!];
          const verRecord: LegalTemplateVersion = {
            id: `tplv-c9-${defTpl.id}`,
            template_id: defTpl.id,
            version: defTpl.version || 1,
            workflow_status: 'published',
            title: defTpl.title,
            title_ur: defTpl.title_ur,
            description: defTpl.description,
            description_ur: defTpl.description_ur,
            category_id: matchedTpl?.category_id || defTpl.category_id,
            subcategory_id: '',
            language: defTpl.language,
            fixed_legal_text: defTpl.fixed_legal_text,
            fields: JSON.parse(JSON.stringify(defTpl.fields || [])),
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: true,
            shared_with_vendors: true,
            allow_pdf_download: true,
            allow_print: true,
            allow_saved_documents: true,
            change_summary: 'Consolidated under 1-9 Main Categories without subcategories',
            created_by: 'System Admin Pack',
            published_by: 'System Admin Pack',
            published_at: nowIso,
            created_at: nowIso,
            updated_at: nowIso,
          };
          storedVers.unshift(verRecord);
          verByTplId.set(defTpl.id, 0);
          versDirty = true;
        } else {
          const curVer = storedVers[verIdx];
          const hasValidVerCat = Boolean(curVer.category_id && MAIN_9_CATEGORY_IDS.has(curVer.category_id));
          if (isUpgradedPropertyTpl) {
            storedVers[verIdx] = {
              ...curVer,
              category_id: hasValidVerCat ? curVer.category_id : defTpl.category_id,
              title: defTpl.title,
              title_ur: defTpl.title_ur,
              description: defTpl.description,
              description_ur: defTpl.description_ur,
              fixed_legal_text: defTpl.fixed_legal_text,
              fields: JSON.parse(JSON.stringify(defTpl.fields || [])),
              version: Math.max(curVer.version || 1, defTpl.version || 2),
              subcategory_id: '',
              updated_at: nowIso,
            };
            versDirty = true;
          } else if (!hasValidVerCat || curVer.subcategory_id !== '') {
            storedVers[verIdx] = {
              ...curVer,
              category_id: hasValidVerCat ? curVer.category_id : defTpl.category_id,
              subcategory_id: '',
              updated_at: nowIso,
            };
            versDirty = true;
          }
        }
      });

      if (shouldSyncCat1Upgrade) {
        try {
          const rawForms = localStorage.getItem(STORAGE_KEYS.PRE_BUILT_FORMS);
          if (rawForms) {
            const parsedForms: PreBuiltFormDefinition[] = JSON.parse(rawForms);
            const defPropForm = DEFAULT_PRE_BUILT_FORMS.find((pf) => pf.id === 'pbf-property');
            if (Array.isArray(parsedForms) && defPropForm) {
              const updatedForms = parsedForms.map((pf) =>
                pf.id === 'pbf-property' ? JSON.parse(JSON.stringify(defPropForm)) : pf
              );
              localStorage.setItem(STORAGE_KEYS.PRE_BUILT_FORMS, JSON.stringify(updatedForms));
            }
          }
        } catch {
          // ignore pre-built form sync error
        }
        localStorage.setItem(UPGRADE_FLAG, '1');
        changed = true;
      }

      if (tplsDirty) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(storedTpls));
        changed = true;
      }
      if (versDirty) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(storedVers));
        changed = true;
      }

      // 4. Clean & update packages (only 1-9 category IDs, empty allowed_subcategory_ids, full template allowlists)
      if (updatePackages) {
        const storedPkgs: Package[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
        if (Array.isArray(storedPkgs) && storedPkgs.length > 0) {
          const allCatIds = DEFAULT_CATEGORIES.map((c) => c.id);
          const allTplIds = storedTpls.map((t) => t.id);

          let pkgsDirty = false;
          const updatedPkgs = storedPkgs.map((p) => {
            if (p.is_active === false) return p;
            let pkgModified = false;

            let nextCatIds = p.allowed_category_ids;
            if (Array.isArray(p.allowed_category_ids) && p.allowed_category_ids.length > 0) {
              const remapped = p.allowed_category_ids
                .map((id) => mapAnyCategoryIdToMain9(id))
                .filter((id) => MAIN_9_CATEGORY_IDS.has(id));
              const mergedCats = Array.from(new Set([...remapped, ...allCatIds]));
              if (
                mergedCats.length !== p.allowed_category_ids.length ||
                mergedCats.some((id, idx) => p.allowed_category_ids![idx] !== id)
              ) {
                nextCatIds = mergedCats;
                pkgModified = true;
              }
            }

            let nextSubIds = p.allowed_subcategory_ids;
            if (Array.isArray(p.allowed_subcategory_ids) && p.allowed_subcategory_ids.length > 0) {
              nextSubIds = [];
              pkgModified = true;
            }

            let nextTplIds = p.allowed_template_ids;
            if (Array.isArray(p.allowed_template_ids) && p.allowed_template_ids.length > 0) {
              const mergedTpls = Array.from(new Set([...p.allowed_template_ids, ...allTplIds]));
              if (mergedTpls.length !== p.allowed_template_ids.length) {
                nextTplIds = mergedTpls;
                pkgModified = true;
              }
            }

            if (pkgModified || (forceRefresh && !p.updated_at)) {
              pkgsDirty = true;
              return {
                ...p,
                allowed_category_ids: nextCatIds,
                allowed_subcategory_ids: nextSubIds,
                allowed_template_ids: nextTplIds,
                updated_at: nowIso,
              };
            }
            return p;
          });

          if (pkgsDirty) {
            localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(updatedPkgs));
            changed = true;
          }
        }
      }
    } catch {
      // ignore reconciliation error
    }

    return changed;
  },

  reconcileBankBusinessCatalog(options?: {
    forceRefresh?: boolean;
    updatePackages?: boolean;
  }): boolean {
    return this.reconcileNineMainCategoriesCatalog(options);
  },

  removeTempHoldingCategory9V15(): boolean {
    const nowIso = new Date().toISOString();
    let changed = false;

    try {
      // 1. Remove cat-temp-holding from CATEGORIES while preserving Categories 1-8 & cat-deed
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      const storedCats: Category[] = Array.isArray(rawCats) ? rawCats : [];
      const filteredCats = storedCats.filter((c) => c && c.id !== 'cat-temp-holding');
      if (filteredCats.length !== storedCats.length) {
        changed = true;
      }
      const existingById = new Map<string, Category>();
      filteredCats.forEach((c) => {
        if (c && c.id) existingById.set(c.id, c);
      });
      DEFAULT_CATEGORIES.forEach((defCat) => {
        if (!existingById.has(defCat.id)) {
          filteredCats.push({
            ...defCat,
            is_active: true,
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: true,
            shared_with_vendors: true,
            created_at: nowIso,
            updated_at: nowIso,
          });
          existingById.set(defCat.id, defCat);
          changed = true;
        }
      });
      if (changed || !localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(filteredCats));
      }

      // 2. Transfer every template inside cat-temp-holding (or invalid category) to its relevant Category 1-8
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      const storedTpls: LegalFormTemplate[] = Array.isArray(rawTpls) ? [...rawTpls] : [];
      let tplsDirty = false;
      const migratedTpls = storedTpls.map((tpl) => {
        if (!tpl) return tpl;
        if (
          tpl.category_id === 'cat-temp-holding' ||
          !MAIN_9_CATEGORY_IDS.has(tpl.category_id)
        ) {
          const seededTarget = SEEDED_TEMPLATE_CATEGORY_BY_ID.get(tpl.id);
          const targetCatId = seededTarget || resolveTemplateMainCategoryId(tpl);
          tplsDirty = true;
          return {
            ...tpl,
            category_id: targetCatId,
            subcategory_id: '',
            updated_at: nowIso,
          };
        }
        return tpl;
      });
      if (tplsDirty) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(migratedTpls));
        changed = true;
      }

      // 3. Transfer template version records out of cat-temp-holding
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers) && rawVers.length > 0) {
        let versDirty = false;
        const migratedVers = rawVers.map((v: LegalTemplateVersion) => {
          if (!v) return v;
          if (
            v.category_id === 'cat-temp-holding' ||
            !MAIN_9_CATEGORY_IDS.has(v.category_id)
          ) {
            const seededTarget = SEEDED_TEMPLATE_CATEGORY_BY_ID.get(v.template_id);
            const targetCatId = seededTarget || resolveTemplateMainCategoryId(v);
            versDirty = true;
            return {
              ...v,
              category_id: targetCatId,
              subcategory_id: '',
              updated_at: nowIso,
            };
          }
          return v;
        });
        if (versDirty) {
          localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(migratedVers));
          changed = true;
        }
      }

      // 4. Remove any stale 'temp_holding' entries from HUB_FILE_CATEGORY_OVERRIDES so files use their proper Category 1-8
      const rawOverrides = localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES);
      if (rawOverrides) {
        const parsed = JSON.parse(rawOverrides) as Record<string, string>;
        if (parsed && typeof parsed === 'object') {
          let overridesDirty = false;
          const cleaned: Record<string, RevenueHubCategoryKey> = {};
          for (const [page, catKey] of Object.entries(parsed)) {
            if (
              catKey &&
              catKey !== 'temp_holding' &&
              Object.prototype.hasOwnProperty.call(HUB_KEY_TO_MAIN_CATEGORY_ID, catKey)
            ) {
              cleaned[page] = catKey as RevenueHubCategoryKey;
            } else {
              overridesDirty = true;
            }
          }
          if (overridesDirty) {
            localStorage.setItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES, JSON.stringify(cleaned));
            changed = true;
          }
        }
      }

      // 5. Remove stale 'temp_holding' from HUB_CATEGORY_STATUS_OVERRIDES
      const rawCatStatus = localStorage.getItem(STORAGE_KEYS.HUB_CATEGORY_STATUS_OVERRIDES);
      if (rawCatStatus) {
        const parsedStatus = JSON.parse(rawCatStatus) as Record<string, CatalogItemLifecycleStatus>;
        if (parsedStatus && typeof parsedStatus === 'object' && 'temp_holding' in parsedStatus) {
          delete parsedStatus['temp_holding'];
          localStorage.setItem(
            STORAGE_KEYS.HUB_CATEGORY_STATUS_OVERRIDES,
            JSON.stringify(parsedStatus)
          );
          changed = true;
        }
      }

      // 6. Strip retired 'cat-temp-holding' from package allowed_category_ids without changing any other package settings
      const rawPkgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
      if (Array.isArray(rawPkgs) && rawPkgs.length > 0) {
        let pkgsDirty = false;
        const cleanedPkgs = rawPkgs.map((p: Package) => {
          if (!p || !Array.isArray(p.allowed_category_ids)) return p;
          if (!p.allowed_category_ids.includes('cat-temp-holding')) return p;
          pkgsDirty = true;
          return {
            ...p,
            allowed_category_ids: p.allowed_category_ids.filter(
              (cid) => cid !== 'cat-temp-holding'
            ),
          };
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(cleanedPkgs));
          changed = true;
        }
      }
    } catch {
      // ignore migration error
    }

    return changed;
  },

  migrateAllFilesToTempHoldingV10(): boolean {
    return this.removeTempHoldingCategory9V15();
  },

  getCourtOverseasSplitBackups(): CourtOverseasSplitBackupSnapshot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.COURT_OVERSEAS_SPLIT_BACKUPS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  createCourtOverseasSplitBackup(
    note = 'Automatic pre-migration backup before splitting Category 6 (Court & Legal) and Category 9 (Overseas & Immigration)'
  ): CourtOverseasSplitBackupSnapshot {
    const nowIso = new Date().toISOString();
    let existingCats: Category[] = [];
    let existingTpls: LegalFormTemplate[] = [];
    let hubOverrides: Record<string, string> = {};
    try {
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      existingCats = Array.isArray(rawCats)
        ? rawCats.filter((c: Category) => c && (c.id === 'cat-courts' || c.id === 'cat-overseas'))
        : [];
    } catch {
      existingCats = [];
    }
    try {
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      existingTpls = Array.isArray(rawTpls)
        ? rawTpls.filter(
            (t: LegalFormTemplate) =>
              t && (t.category_id === 'cat-courts' || t.category_id === 'cat-overseas')
          )
        : [];
    } catch {
      existingTpls = [];
    }
    try {
      const rawOv = JSON.parse(localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES) || '{}');
      hubOverrides = rawOv && typeof rawOv === 'object' ? rawOv : {};
    } catch {
      hubOverrides = {};
    }

    let existingVers: LegalTemplateVersion[] = [];
    try {
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      existingVers = Array.isArray(rawVers)
        ? rawVers.filter(
            (v: LegalTemplateVersion) =>
              v && (v.category_id === 'cat-courts' || v.category_id === 'cat-overseas')
          )
        : [];
    } catch {
      existingVers = [];
    }

    const snapshot: CourtOverseasSplitBackupSnapshot = {
      id: `bak-cat6-cat9-split-${Date.now()}`,
      created_at: nowIso,
      reason: note,
      created_by: 'System Migration V16',
      category_count: existingCats.length,
      template_count: existingTpls.length,
      categories: existingCats,
      templates: existingTpls,
      template_versions: existingVers,
      hub_file_overrides: hubOverrides,
    };

    try {
      const existing = this.getCourtOverseasSplitBackups();
      const next = [snapshot, ...existing].slice(0, 5);
      localStorage.setItem(STORAGE_KEYS.COURT_OVERSEAS_SPLIT_BACKUPS, JSON.stringify(next));
    } catch {
      try {
        localStorage.setItem(STORAGE_KEYS.COURT_OVERSEAS_SPLIT_BACKUPS, JSON.stringify([snapshot]));
      } catch {
        // quota safe
      }
    }
    return snapshot;
  },

  /**
   * V16 Idempotent Migration:
   * Splits Category 6 ("Court or Overseas") into:
   *  - Category 6 (`cat-courts`): Court & Legal Documentation (53 new + 47 existing Court/Legal templates)
   *  - Category 9 (`cat-overseas`): Overseas & Immigration Documentation (56 new + 9 moved + 3 dual templates)
   * Strictly preserves Categories 1-5, 7, 8, existing Packages, Users, Vendors, and all existing Templates.
   */
  migrateSplitCourtOverseasV16(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
    movedTemplateIds: string[];
    dualAssignedTemplateIds: string[];
    movedHubFiles: string[];
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;
    const movedTemplateIds: string[] = [];
    const dualAssignedTemplateIds: string[] = [];
    const movedHubFiles: string[] = [];

    if (options?.createBackupFirst !== false) {
      const snap = this.createCourtOverseasSplitBackup();
      backupId = snap.id;
    }

    try {
      // 1. Update cat-courts title/description and ensure cat-overseas exists in CATEGORIES (never touch Categories 1-5, 7, 8)
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
      const defCourts = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-courts')!;
      const defOverseas = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-overseas')!;

      let catsDirty = false;
      const courtsIdx = storedCats.findIndex((c) => c && c.id === 'cat-courts');
      if (courtsIdx >= 0) {
        const cur = storedCats[courtsIdx];
        if (
          cur.name !== defCourts.name ||
          cur.name_ur !== defCourts.name_ur ||
          cur.description !== defCourts.description ||
          cur.description_ur !== defCourts.description_ur
        ) {
          storedCats[courtsIdx] = {
            ...cur,
            name: defCourts.name,
            name_ur: defCourts.name_ur,
            description: defCourts.description,
            description_ur: defCourts.description_ur,
            updated_at: nowIso,
          };
          catsDirty = true;
        }
      } else {
        storedCats.push({
          ...defCourts,
          is_active: true,
          created_by_admin: true,
          shared_with_guests: false,
          shared_with_normal_users: true,
          shared_with_vendors: true,
          created_at: nowIso,
          updated_at: nowIso,
        });
        catsDirty = true;
      }

      const overseasIdx = storedCats.findIndex((c) => c && c.id === 'cat-overseas');
      if (overseasIdx < 0) {
        storedCats.push({
          ...defOverseas,
          is_active: true,
          created_by_admin: true,
          shared_with_guests: false,
          shared_with_normal_users: true,
          shared_with_vendors: true,
          created_at: nowIso,
          updated_at: nowIso,
        });
        catsDirty = true;
      }

      if (catsDirty) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
        changed = true;
      }

      // 2. Migrate existing Overseas templates from cat-courts -> cat-overseas & attach dual category to shared IDs
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      const storedTpls: LegalFormTemplate[] = Array.isArray(rawTpls) ? [...rawTpls] : [];
      let tplsDirty = false;
      const migratedTpls = storedTpls
        .filter(
          (t) =>
            t &&
            !COURT_LEGAL_MODULE_TEMPLATE_ID_SET.has(t.id) &&
            !OVERSEAS_MODULE_TEMPLATE_ID_SET.has(t.id)
        )
        .map((tpl) => {
          if (OVERSEAS_MIGRATED_TEMPLATE_ID_SET.has(tpl.id) && tpl.category_id !== 'cat-overseas') {
            tplsDirty = true;
            movedTemplateIds.push(tpl.id);
            return {
              ...tpl,
              category_id: 'cat-overseas',
              subcategory_id: '',
              updated_at: nowIso,
            };
          }
          if (DUAL_COURT_OVERSEAS_TEMPLATE_ID_SET.has(tpl.id)) {
            const curAdditional = Array.isArray(tpl.additional_category_ids)
              ? tpl.additional_category_ids
              : [];
            if (tpl.category_id !== 'cat-courts' || !curAdditional.includes('cat-overseas')) {
              tplsDirty = true;
              dualAssignedTemplateIds.push(tpl.id);
              return {
                ...tpl,
                category_id: 'cat-courts',
                additional_category_ids: Array.from(new Set([...curAdditional, 'cat-overseas'])),
                subcategory_id: '',
                updated_at: nowIso,
              };
            }
          }
          return tpl;
        });

      if (tplsDirty || migratedTpls.length !== storedTpls.length) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(migratedTpls));
        changed = true;
      }

      // 3. Keep TEMPLATE_VERSIONS aligned for migrated Overseas templates
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers) && rawVers.length > 0) {
        let versDirty = false;
        const migratedVers = rawVers.map((v: LegalTemplateVersion) => {
          if (!v) return v;
          if (OVERSEAS_MIGRATED_TEMPLATE_ID_SET.has(v.template_id) && v.category_id !== 'cat-overseas') {
            versDirty = true;
            return {
              ...v,
              category_id: 'cat-overseas',
              subcategory_id: '',
              updated_at: nowIso,
            };
          }
          return v;
        });
        if (versDirty) {
          localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(migratedVers));
          changed = true;
        }
      }

      // 4. Ensure the 2 Overseas hub files (#41 & #80) are not pinned to 'courts' in HUB_FILE_CATEGORY_OVERRIDES
      const OVERSEAS_HUB_PAGES = [
        'pakistan_affidavits.html?cat=overseas',
        'commission_overseas.html?mode=overseas',
      ];
      const rawOverrides = localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES);
      if (rawOverrides) {
        const parsed = JSON.parse(rawOverrides) as Record<string, RevenueHubCategoryKey>;
        if (parsed && typeof parsed === 'object') {
          let ovDirty = false;
          for (const page of OVERSEAS_HUB_PAGES) {
            if (parsed[page] === 'courts') {
              delete parsed[page];
              movedHubFiles.push(page);
              ovDirty = true;
            }
          }
          if (ovDirty) {
            localStorage.setItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES, JSON.stringify(parsed));
            changed = true;
          }
        }
      }
      if (movedHubFiles.length === 0) {
        movedHubFiles.push(...OVERSEAS_HUB_PAGES);
      }

      // Notify UI listeners without modifying packages, users, vendors, or other categories
      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return {
      changed,
      backupId,
      movedTemplateIds,
      dualAssignedTemplateIds,
      movedHubFiles,
    };
  },

  getCat5678RefinementBackups(): Cat5678RefinementBackupSnapshot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CAT5678_REFINEMENT_BACKUPS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  createCat5678RefinementBackup(
    note = 'Automatic pre-migration backup before V17 refinement of Categories 5, 6, 7, and 8'
  ): Cat5678RefinementBackupSnapshot {
    const nowIso = new Date().toISOString();
    const targetCatIds = new Set(['cat-civic', 'cat-courts', 'cat-calculators', 'cat-bank-business']);
    let existingCats: Category[] = [];
    let existingTpls: LegalFormTemplate[] = [];
    let existingVers: LegalTemplateVersion[] = [];
    let hubOverrides: Record<string, string> = {};

    try {
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      existingCats = Array.isArray(rawCats)
        ? rawCats.filter((c: Category) => c && targetCatIds.has(c.id))
        : [];
    } catch {
      existingCats = [];
    }
    try {
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      existingTpls = Array.isArray(rawTpls)
        ? rawTpls.filter((t: LegalFormTemplate) => t && targetCatIds.has(t.category_id))
        : [];
    } catch {
      existingTpls = [];
    }
    try {
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      existingVers = Array.isArray(rawVers)
        ? rawVers.filter((v: LegalTemplateVersion) => v && targetCatIds.has(v.category_id))
        : [];
    } catch {
      existingVers = [];
    }
    try {
      const rawOv = JSON.parse(localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES) || '{}');
      hubOverrides = rawOv && typeof rawOv === 'object' ? rawOv : {};
    } catch {
      hubOverrides = {};
    }

    const snapshot: Cat5678RefinementBackupSnapshot = {
      id: `bak-cat5678-v17-${Date.now()}`,
      created_at: nowIso,
      reason: note,
      created_by: 'System Migration V17',
      category_count: existingCats.length,
      template_count: existingTpls.length,
      categories: existingCats,
      templates: existingTpls,
      template_versions: existingVers,
      hub_file_overrides: hubOverrides,
    };

    try {
      const existing = this.getCat5678RefinementBackups();
      const next = [snapshot, ...existing].slice(0, 5);
      localStorage.setItem(STORAGE_KEYS.CAT5678_REFINEMENT_BACKUPS, JSON.stringify(next));
    } catch {
      try {
        localStorage.setItem(STORAGE_KEYS.CAT5678_REFINEMENT_BACKUPS, JSON.stringify([snapshot]));
      } catch {
        // quota safe
      }
    }
    return snapshot;
  },

  /**
   * V17 Idempotent Migration:
   *  - Renames Category 5 (`cat-civic`) -> "Identity, Civil & Government Documentation" / "شناختی، شہری و سرکاری دستاویزات"
   *  - Renames Category 7 (`cat-calculators`) -> "Tax, Fee, Area & Legal Calculators" / "ٹیکس، فیس، رقبہ و قانونی کیلکولیٹرز"
   *  - Cleanly aligns 4 Identity/Domicile/NADRA affidavits -> `cat-civic` (preserving `additional_category_ids: ['cat-overseas']` on the 3 dual-overseas items)
   *  - Cleanly aligns 3 Court suits/petitions (`tpl-wn-suit-order37`, `tpl-wn-poa-succession-urdu`, `tpl-wn-dept-eviction-petition-urdu`) -> `cat-courts`
   *  - Strictly preserves all 9 categories, all IDs, zero deletions, zero duplicates, Categories 1-4 & 9, Packages, Users, Vendors, and Portal Settings.
   */
  migrateRefineCategories5678V17(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
    alignedToCivicIds: string[];
    alignedToCourtsIds: string[];
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;
    const alignedToCivicIds: string[] = [];
    const alignedToCourtsIds: string[] = [];

    if (options?.createBackupFirst !== false) {
      const snap = this.createCat5678RefinementBackup();
      backupId = snap.id;
    }

    try {
      // 1. Update ONLY Categories 5, 6, 7, 8 titles/descriptions in CATEGORIES (never touch Categories 1, 2, 3, 4, 9 or Packages/Users)
      const targetIds = new Set(['cat-civic', 'cat-courts', 'cat-calculators', 'cat-bank-business']);
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
      let catsDirty = false;

      for (const catId of targetIds) {
        const defCat = DEFAULT_CATEGORIES.find((c) => c.id === catId);
        if (!defCat) continue;
        const idx = storedCats.findIndex((c) => c && c.id === catId);
        if (idx >= 0) {
          const cur = storedCats[idx];
          if (
            cur.name !== defCat.name ||
            cur.name_ur !== defCat.name_ur ||
            cur.description !== defCat.description ||
            cur.description_ur !== defCat.description_ur
          ) {
            storedCats[idx] = {
              ...cur,
              name: defCat.name,
              name_ur: defCat.name_ur,
              description: defCat.description,
              description_ur: defCat.description_ur,
              updated_at: nowIso,
            };
            catsDirty = true;
          }
        }
      }

      if (catsDirty) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
        changed = true;
      }

      // 2. Align exact template IDs across Categories 5, 6, 8 without deleting or duplicating any record
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      const storedTpls: LegalFormTemplate[] = Array.isArray(rawTpls) ? [...rawTpls] : [];
      let tplsDirty = false;

      const updatedTpls = storedTpls.map((tpl) => {
        if (!tpl || !tpl.id) return tpl;
        if (CIVIC_IDENTITY_ALIGNED_TEMPLATE_ID_SET.has(tpl.id)) {
          const curAdditional = Array.isArray(tpl.additional_category_ids)
            ? tpl.additional_category_ids
            : [];
          const needsOverseas = DUAL_COURT_OVERSEAS_TEMPLATE_ID_SET.has(tpl.id);
          const nextAdditional = needsOverseas
            ? Array.from(new Set([...curAdditional, 'cat-overseas']))
            : curAdditional;
          const additionalChanged =
            nextAdditional.length !== curAdditional.length ||
            nextAdditional.some((x, i) => x !== curAdditional[i]);

          if (tpl.category_id !== 'cat-civic' || additionalChanged) {
            tplsDirty = true;
            alignedToCivicIds.push(tpl.id);
            return {
              ...tpl,
              category_id: 'cat-civic',
              additional_category_ids: nextAdditional.length > 0 ? nextAdditional : undefined,
              subcategory_id: '',
              updated_at: nowIso,
            };
          }
        }
        if (COURT_LITIGATION_ALIGNED_TEMPLATE_ID_SET.has(tpl.id) && tpl.category_id !== 'cat-courts') {
          tplsDirty = true;
          alignedToCourtsIds.push(tpl.id);
          return {
            ...tpl,
            category_id: 'cat-courts',
            subcategory_id: '',
            updated_at: nowIso,
          };
        }
        return tpl;
      });

      if (tplsDirty) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(updatedTpls));
        changed = true;
      }

      // 3. Keep TEMPLATE_VERSIONS aligned for the moved IDs
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers) && rawVers.length > 0) {
        let versDirty = false;
        const updatedVers = rawVers.map((v: LegalTemplateVersion) => {
          if (!v || !v.template_id) return v;
          if (CIVIC_IDENTITY_ALIGNED_TEMPLATE_ID_SET.has(v.template_id) && v.category_id !== 'cat-civic') {
            versDirty = true;
            return { ...v, category_id: 'cat-civic', subcategory_id: '', updated_at: nowIso };
          }
          if (COURT_LITIGATION_ALIGNED_TEMPLATE_ID_SET.has(v.template_id) && v.category_id !== 'cat-courts') {
            versDirty = true;
            return { ...v, category_id: 'cat-courts', subcategory_id: '', updated_at: nowIso };
          }
          return v;
        });
        if (versDirty) {
          localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(updatedVers));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return {
      changed,
      backupId,
      alignedToCivicIds,
      alignedToCourtsIds,
    };
  },

  createTaxationCat10Backup(
    reason = 'Pre-V18 Backup before adding Category 10 (Taxation, Excise & Income Tax Affairs)',
    createdBy = 'System'
  ): TaxationCat10BackupSnapshot {
    const rawCats: Category[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
    const rawTpls: LegalFormTemplate[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
    const rawVers: LegalTemplateVersion[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
    const rawHubOv: Record<string, string> = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES) || '{}'
    );

    const snapshot: TaxationCat10BackupSnapshot = {
      id: `tax10-bkp-${Date.now()}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      category_count: Array.isArray(rawCats) ? rawCats.length : 0,
      template_count: Array.isArray(rawTpls) ? rawTpls.length : 0,
      categories: Array.isArray(rawCats) ? rawCats : [],
      templates: Array.isArray(rawTpls) ? rawTpls.filter((t) => t && t.category_id === 'cat-taxation') : [],
      template_versions: Array.isArray(rawVers) ? rawVers.filter((v) => v && v.category_id === 'cat-taxation') : [],
      hub_file_overrides: rawHubOv && typeof rawHubOv === 'object' ? rawHubOv : {},
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.TAXATION_CAT10_BACKUPS);
      const existing: TaxationCat10BackupSnapshot[] = existingRaw ? JSON.parse(existingRaw) : [];
      const next = [snapshot, ...(Array.isArray(existing) ? existing : [])].slice(0, 5);
      localStorage.setItem(STORAGE_KEYS.TAXATION_CAT10_BACKUPS, JSON.stringify(next));
    } catch {
      // keep safe on tight quota
    }
    return snapshot;
  },

  /**
   * V18 Idempotent Migration:
   *  - Adds Category 10 (`cat-taxation`): Taxation, Excise & Income Tax Affairs / ٹیکس، ایکسائز و ٹیکسیشن امور
   *  - Strictly preserves Categories 0-9, all existing 576+ templates, Users, Vendors, and Portal Settings.
   *  - Grants `cat-taxation` access to active packages that already include all 9 existing categories so existing full-access vendors see Category 10 immediately.
   */
  migrateAddTaxationCat10V18(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const snap = this.createTaxationCat10Backup();
      backupId = snap.id;
    }

    try {
      const defTax = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-taxation');
      if (defTax) {
        const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
        const taxIdx = storedCats.findIndex((c) => c && c.id === 'cat-taxation');
        if (taxIdx < 0) {
          storedCats.push({ ...defTax, created_at: nowIso, updated_at: nowIso });
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
          changed = true;
        }
      }

      // Append cat-taxation to packages that explicitly list cat-overseas (full-catalog packages)
      const rawPkgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
      if (Array.isArray(rawPkgs) && rawPkgs.length > 0) {
        let pkgsDirty = false;
        const nextPkgs = rawPkgs.map((pkg: Package) => {
          if (
            pkg &&
            Array.isArray(pkg.allowed_category_ids) &&
            pkg.allowed_category_ids.length > 0 &&
            pkg.allowed_category_ids.includes('cat-overseas') &&
            !pkg.allowed_category_ids.includes('cat-taxation')
          ) {
            pkgsDirty = true;
            return {
              ...pkg,
              allowed_category_ids: [...pkg.allowed_category_ids, 'cat-taxation'],
            };
          }
          return pkg;
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return { changed, backupId };
  },

  createLocalGovtCat11Backup(
    reason = 'Pre-V19 Backup before adding Category 11 (Local Government & Municipal Services)',
    createdBy = 'System Migration V19'
  ): LocalGovtCat11BackupSnapshot {
    const rawCats: Category[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
    const rawTpls: LegalFormTemplate[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
    const rawVers: LegalTemplateVersion[] = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]'
    );
    const rawHubOv: Record<string, string> = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES) || '{}'
    );

    const snapshot: LocalGovtCat11BackupSnapshot = {
      id: `lgm11-bkp-${Date.now()}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      category_count: Array.isArray(rawCats) ? rawCats.length : 0,
      template_count: Array.isArray(rawTpls) ? rawTpls.length : 0,
      categories: Array.isArray(rawCats) ? rawCats : [],
      templates: Array.isArray(rawTpls) ? rawTpls.filter((t) => t && t.category_id === 'cat-local-govt') : [],
      template_versions: Array.isArray(rawVers) ? rawVers.filter((v) => v && v.category_id === 'cat-local-govt') : [],
      hub_file_overrides: rawHubOv && typeof rawHubOv === 'object' ? rawHubOv : {},
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.LOCAL_GOVT_CAT11_BACKUPS);
      const existing: LocalGovtCat11BackupSnapshot[] = existingRaw ? JSON.parse(existingRaw) : [];
      const next = [snapshot, ...(Array.isArray(existing) ? existing : [])].slice(0, 5);
      localStorage.setItem(STORAGE_KEYS.LOCAL_GOVT_CAT11_BACKUPS, JSON.stringify(next));
    } catch {
      // keep safe on tight quota
    }
    return snapshot;
  },

  /**
   * V19 Idempotent Migration:
   *  - Adds Category 11 (`cat-local-govt`): Local Government & Municipal Services / لوکل گورنمنٹ و میونسپل سروسز
   *  - Strictly preserves Categories 0-10, all existing templates, Users, Vendors, and Portal Settings.
   *  - Appends `cat-local-govt` to full-catalog packages that already include `cat-taxation` or `cat-overseas`.
   */
  migrateAddLocalGovtCat11V19(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const snap = this.createLocalGovtCat11Backup();
      backupId = snap.id;
    }

    try {
      const defLg = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-local-govt');
      if (defLg) {
        const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
        const lgIdx = storedCats.findIndex((c) => c && c.id === 'cat-local-govt');
        if (lgIdx < 0) {
          storedCats.push({ ...defLg, created_at: nowIso, updated_at: nowIso });
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
          changed = true;
        }
      }

      // Append cat-local-govt to packages that explicitly list cat-taxation or cat-overseas (full-catalog packages)
      const rawPkgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
      if (Array.isArray(rawPkgs) && rawPkgs.length > 0) {
        let pkgsDirty = false;
        const nextPkgs = rawPkgs.map((pkg: Package) => {
          if (
            pkg &&
            Array.isArray(pkg.allowed_category_ids) &&
            pkg.allowed_category_ids.length > 0 &&
            (pkg.allowed_category_ids.includes('cat-taxation') ||
              pkg.allowed_category_ids.includes('cat-overseas')) &&
            !pkg.allowed_category_ids.includes('cat-local-govt')
          ) {
            pkgsDirty = true;
            return {
              ...pkg,
              allowed_category_ids: [...pkg.allowed_category_ids, 'cat-local-govt'],
            };
          }
          return pkg;
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return { changed, backupId };
  },

  createCat5Cat11RestructureBackup(
    reason = 'Pre-V20 Category 5 Identity Card & Passport Restructuring and UC/Municipal Transfer to Category 11',
    createdBy = 'System Migration V20'
  ): Cat5Cat11RestructureBackupSnapshot {
    const rawCats: Category[] = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const rawTpls: LegalFormTemplate[] = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const rawVers: LegalTemplateVersion[] = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const rawHubOverrides: Record<string, string> = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES) || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    })();

    const snapshot: Cat5Cat11RestructureBackupSnapshot = {
      id: `cat5-cat11-bak-${Date.now()}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      category_count: rawCats.length,
      template_count: rawTpls.length,
      categories: rawCats.filter((c) => c && (c.id === 'cat-civic' || c.id === 'cat-local-govt')),
      templates: rawTpls.filter(
        (t) =>
          t &&
          (t.category_id === 'cat-civic' ||
            LOCAL_GOVT_TRANSFERRED_FROM_CAT5_TEMPLATE_ID_SET.has(t.id))
      ),
      template_versions: rawVers.filter(
        (v) => v && LOCAL_GOVT_TRANSFERRED_FROM_CAT5_TEMPLATE_ID_SET.has(v.template_id)
      ),
      hub_file_overrides: rawHubOverrides,
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.CAT5_CAT11_RESTRUCTURE_BACKUPS);
      const existing: Cat5Cat11RestructureBackupSnapshot[] = existingRaw ? JSON.parse(existingRaw) : [];
      const next = [snapshot, ...(Array.isArray(existing) ? existing : [])].slice(0, 3);
      localStorage.setItem(STORAGE_KEYS.CAT5_CAT11_RESTRUCTURE_BACKUPS, JSON.stringify(next));
    } catch {
      try {
        localStorage.setItem(STORAGE_KEYS.CAT5_CAT11_RESTRUCTURE_BACKUPS, JSON.stringify([snapshot]));
      } catch {
        // quota safe
      }
    }
    return snapshot;
  },

  /**
   * V20 Idempotent Migration:
   *  - Updates ONLY Category 5 (`cat-civic`) -> "05. Identity Card & Passport Documentation" / "5. شناختی کارڈ و پاسپورٹ دستاویزات" (icon: IdCard)
   *  - Transfers ONLY the 3 Union Council / Municipal templates (`tpl-wn-trn-birth-cert`, `tpl-wn-trn-nikah-nama`, `tpl-wn-dept-ac-civic-uc`) from `cat-civic` -> `cat-local-govt` (preserving IDs, forms, full bilingual text, print/PDF settings & history)
   *  - Ensures transferred Revenue Hub files (`late_entry.html`, `stamps.html?cat=gov`) are not pinned back to `civic` by stale overrides
   *  - Strictly preserves Categories 0-4 & 6-10, Packages, Users, Vendors, and Portal Settings.
   */
  migrateRestructureCat5ToCat11V20(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
    transferredTemplateIds: string[];
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;
    const transferredTemplateIds: string[] = [];

    if (options?.createBackupFirst !== false) {
      const snap = this.createCat5Cat11RestructureBackup();
      backupId = snap.id;
    }

    try {
      // 1. Update ONLY Category 5 (`cat-civic`) name, icon & description
      const defCivic = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-civic');
      if (defCivic) {
        const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
        const idx = storedCats.findIndex((c) => c && c.id === 'cat-civic');
        if (idx >= 0) {
          const cur = storedCats[idx];
          if (
            cur.name !== defCivic.name ||
            cur.name_ur !== defCivic.name_ur ||
            cur.icon !== defCivic.icon ||
            cur.description !== defCivic.description ||
            cur.description_ur !== defCivic.description_ur
          ) {
            storedCats[idx] = {
              ...cur,
              name: defCivic.name,
              name_ur: defCivic.name_ur,
              icon: defCivic.icon,
              description: defCivic.description,
              description_ur: defCivic.description_ur,
              updated_at: nowIso,
            };
            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
            changed = true;
          }
        }
      }

      // 2. Transfer ONLY the 3 UC/Municipal templates in TEMPLATES to cat-local-govt (zero deletion, zero duplication)
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      if (Array.isArray(rawTpls) && rawTpls.length > 0) {
        let tplsDirty = false;
        const updatedTpls = rawTpls.map((tpl: LegalFormTemplate) => {
          if (
            tpl &&
            tpl.id &&
            LOCAL_GOVT_TRANSFERRED_FROM_CAT5_TEMPLATE_ID_SET.has(tpl.id) &&
            tpl.category_id !== 'cat-local-govt'
          ) {
            tplsDirty = true;
            transferredTemplateIds.push(tpl.id);
            return {
              ...tpl,
              category_id: 'cat-local-govt',
              subcategory_id: '',
              updated_at: nowIso,
            };
          }
          return tpl;
        });
        if (tplsDirty) {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(updatedTpls));
          changed = true;
        }
      }

      // 3. Keep TEMPLATE_VERSIONS aligned for the 3 transferred template IDs
      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers) && rawVers.length > 0) {
        let versDirty = false;
        const updatedVers = rawVers.map((v: LegalTemplateVersion) => {
          if (
            v &&
            v.template_id &&
            LOCAL_GOVT_TRANSFERRED_FROM_CAT5_TEMPLATE_ID_SET.has(v.template_id) &&
            v.category_id !== 'cat-local-govt'
          ) {
            versDirty = true;
            return {
              ...v,
              category_id: 'cat-local-govt',
              subcategory_id: '',
              updated_at: nowIso,
            };
          }
          return v;
        });
        if (versDirty) {
          localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(updatedVers));
          changed = true;
        }
      }

      // 4. Clear stale hub overrides only if they pin the 2 transferred UC/TMA files back to 'civic'
      const overrides = this.getHubFileCategoryOverrides();
      let ovDirty = false;
      for (const movedPage of ['late_entry.html', 'stamps.html?cat=gov']) {
        if (overrides[movedPage] === 'civic') {
          delete overrides[movedPage];
          ovDirty = true;
        }
      }
      if (ovDirty) {
        localStorage.setItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES, JSON.stringify(overrides));
        changed = true;
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return { changed, backupId, transferredTemplateIds };
  },

  createEmploymentHrCat12Backup(
    reason = 'Pre-V21 Backup before adding Category 12 (Employment, Labour & HR Documentation)',
    createdBy = 'System Migration V21'
  ): EmploymentHrCat12BackupSnapshot {
    const rawCats: Category[] = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const rawTpls: LegalFormTemplate[] = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const rawVers: LegalTemplateVersion[] = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })();
    const rawHubOv: Record<string, string> = (() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES) || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    })();

    const snapshot: EmploymentHrCat12BackupSnapshot = {
      id: `emp12-bkp-${Date.now()}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      category_count: rawCats.length,
      template_count: rawTpls.length,
      categories: rawCats,
      templates: rawTpls.filter((t) => t && t.category_id === 'cat-employment-hr'),
      template_versions: rawVers.filter((v) => v && v.category_id === 'cat-employment-hr'),
      hub_file_overrides: rawHubOv,
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.EMPLOYMENT_HR_CAT12_BACKUPS);
      const existing: EmploymentHrCat12BackupSnapshot[] = existingRaw ? JSON.parse(existingRaw) : [];
      const next = [snapshot, ...(Array.isArray(existing) ? existing : [])].slice(0, 5);
      localStorage.setItem(STORAGE_KEYS.EMPLOYMENT_HR_CAT12_BACKUPS, JSON.stringify(next));
    } catch {
      // keep safe on tight quota
    }
    return snapshot;
  },

  /**
   * V21 Idempotent Migration:
   *  - Adds Category 12 (`cat-employment-hr`): Employment, Labour & HR Documentation / ملازمت، لیبر و HR دستاویزات
   *  - Strictly preserves Categories 0-11, all existing templates, Users, Vendors, and Portal Settings.
   *  - Appends `cat-employment-hr` to full-catalog packages that already include `cat-local-govt`, `cat-taxation`, or `cat-overseas`.
   */
  migrateAddEmploymentHrCat12V21(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const snap = this.createEmploymentHrCat12Backup();
      backupId = snap.id;
    }

    try {
      const defEmp = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-employment-hr');
      if (defEmp) {
        const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
        const empIdx = storedCats.findIndex((c) => c && c.id === 'cat-employment-hr');
        if (empIdx < 0) {
          storedCats.push({ ...defEmp, created_at: nowIso, updated_at: nowIso });
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
          changed = true;
        }
      }

      // Append cat-employment-hr to packages that explicitly list cat-local-govt, cat-taxation, or cat-overseas (full-catalog packages)
      const rawPkgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
      if (Array.isArray(rawPkgs) && rawPkgs.length > 0) {
        let pkgsDirty = false;
        const nextPkgs = rawPkgs.map((pkg: Package) => {
          if (
            pkg &&
            Array.isArray(pkg.allowed_category_ids) &&
            pkg.allowed_category_ids.length > 0 &&
            (pkg.allowed_category_ids.includes('cat-local-govt') ||
              pkg.allowed_category_ids.includes('cat-taxation') ||
              pkg.allowed_category_ids.includes('cat-overseas')) &&
            !pkg.allowed_category_ids.includes('cat-employment-hr')
          ) {
            pkgsDirty = true;
            return {
              ...pkg,
              allowed_category_ids: [...pkg.allowed_category_ids, 'cat-employment-hr'],
            };
          }
          return pkg;
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return { changed, backupId };
  },

  /**
   * V23 Idempotent Migration:
   *  - Adds Categories 13-17 (Utilities, Police/FIA, Family/UC, Education, Agriculture)
   *  - Preserves all existing categories, templates, users, vendors, and settings.
   *  - Appends new category IDs to full-catalog packages automatically.
   */
  migrateAddCategories13To17V23(): { changed: boolean } {
    const nowIso = new Date().toISOString();
    let changed = false;
    try {
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
      for (const catId of NEW_PORTAL_CATEGORIES_13_TO_17_IDS) {
        const defCat = DEFAULT_CATEGORIES.find((c) => c.id === catId);
        if (defCat && !storedCats.some((c) => c && c.id === catId)) {
          storedCats.push({ ...defCat, created_at: nowIso, updated_at: nowIso });
          changed = true;
        }
      }
      if (changed) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
      }

      const rawPkgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
      if (Array.isArray(rawPkgs) && rawPkgs.length > 0) {
        let pkgsDirty = false;
        const nextPkgs = rawPkgs.map((pkg: Package) => {
          if (
            pkg &&
            Array.isArray(pkg.allowed_category_ids) &&
            pkg.allowed_category_ids.length > 0 &&
            (pkg.allowed_category_ids.includes('cat-employment-hr') ||
              pkg.allowed_category_ids.includes('cat-local-govt') ||
              pkg.allowed_category_ids.includes('cat-taxation'))
          ) {
            const allowedIds = pkg.allowed_category_ids;
            const missing = NEW_PORTAL_CATEGORIES_13_TO_17_IDS.filter(
              (cid) => !allowedIds.includes(cid)
            );
            if (missing.length > 0) {
              pkgsDirty = true;
              return {
                ...pkg,
                allowed_category_ids: [...allowedIds, ...missing],
              };
            }
          }
          return pkg;
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }
    return { changed };
  },

  /**
   * V24 Idempotent Migration:
   *  - Adds Main Category 18 (Government Departments, Public Complaints & Citizens' Rights) with zero subcategories.
   *  - Strictly preserves all existing 17 categories, files, templates, users, vendors, and settings.
   *  - Appends cat-govt-complaints to existing full-catalog packages automatically.
   */
  migrateAddCategory18V24(): { changed: boolean } {
    const nowIso = new Date().toISOString();
    let changed = false;
    try {
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
      const defCat = DEFAULT_CATEGORIES.find((c) => c.id === CATEGORY_18_ID);
      if (defCat && !storedCats.some((c) => c && c.id === CATEGORY_18_ID)) {
        storedCats.push({ ...defCat, created_at: nowIso, updated_at: nowIso });
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
        changed = true;
      }

      const rawPkgs = JSON.parse(localStorage.getItem(STORAGE_KEYS.PACKAGES) || '[]');
      if (Array.isArray(rawPkgs) && rawPkgs.length > 0) {
        let pkgsDirty = false;
        const nextPkgs = rawPkgs.map((pkg: Package) => {
          if (
            pkg &&
            Array.isArray(pkg.allowed_category_ids) &&
            pkg.allowed_category_ids.length > 0 &&
            (pkg.allowed_category_ids.includes('cat-agriculture') ||
              pkg.allowed_category_ids.includes('cat-employment-hr') ||
              pkg.allowed_category_ids.includes('cat-local-govt') ||
              pkg.allowed_category_ids.includes('cat-taxation')) &&
            !pkg.allowed_category_ids.includes(CATEGORY_18_ID)
          ) {
            pkgsDirty = true;
            return {
              ...pkg,
              allowed_category_ids: [...pkg.allowed_category_ids, CATEGORY_18_ID],
            };
          }
          return pkg;
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }
    return { changed };
  },

  createRevenueCat3Backup(
    reason = 'Pre-migration backup before expanding Category 3 (Revenue Department & Land Administration / محکمہ مال و ریونیو امور)',
    createdBy = 'System Migration V22'
  ): RevenueCat3BackupSnapshot {
    let rawCats: Category[] = [];
    let rawTpls: LegalFormTemplate[] = [];
    let rawVers: LegalTemplateVersion[] = [];
    let rawHubOv: Record<string, RevenueHubCategoryKey> = {};
    try {
      const c = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      if (Array.isArray(c)) rawCats = c;
    } catch {
      rawCats = [];
    }
    try {
      const t = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      if (Array.isArray(t)) rawTpls = t;
    } catch {
      rawTpls = [];
    }
    try {
      const v = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(v)) rawVers = v;
    } catch {
      rawVers = [];
    }
    try {
      rawHubOv = this.getHubFileCategoryOverrides();
    } catch {
      rawHubOv = {};
    }

    const snapshot: RevenueCat3BackupSnapshot = {
      id: `rev3-bkp-${Date.now()}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      category_count: rawCats.length,
      template_count: rawTpls.length,
      categories: rawCats,
      templates: rawTpls.filter((t) => t && t.category_id === 'cat-patwar'),
      template_versions: rawVers.filter((v) => v && v.category_id === 'cat-patwar'),
      hub_file_overrides: rawHubOv,
    };

    try {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.REVENUE_CAT3_BACKUPS);
      const existing: RevenueCat3BackupSnapshot[] = existingRaw ? JSON.parse(existingRaw) : [];
      const next = [snapshot, ...(Array.isArray(existing) ? existing : [])].slice(0, 5);
      localStorage.setItem(STORAGE_KEYS.REVENUE_CAT3_BACKUPS, JSON.stringify(next));
    } catch {
      // keep safe on tight quota
    }
    return snapshot;
  },

  /**
   * V22 Idempotent Migration:
   *  - Updates ONLY existing Category 3 (`cat-patwar`) metadata -> Revenue Department & Land Administration / محکمہ مال و ریونیو امور.
   *  - Strictly preserves all 19 existing Category 3 items (13 Hub Files + 6 templates), all other categories, Users, Vendors, Packages & Settings.
   */
  migrateExpandRevenueCat3V22(options?: { createBackupFirst?: boolean }): {
    changed: boolean;
    backupId?: string;
  } {
    const nowIso = new Date().toISOString();
    let changed = false;
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const snap = this.createRevenueCat3Backup();
      backupId = snap.id;
    }

    try {
      const defPatwar = DEFAULT_CATEGORIES.find((c) => c.id === 'cat-patwar');
      if (defPatwar) {
        const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        const storedCats: Category[] = Array.isArray(rawCats) ? [...rawCats] : [];
        const patwarIdx = storedCats.findIndex((c) => c && c.id === 'cat-patwar');
        if (patwarIdx >= 0) {
          const cur = storedCats[patwarIdx];
          if (
            cur.name !== defPatwar.name ||
            cur.name_ur !== defPatwar.name_ur ||
            cur.description !== defPatwar.description ||
            cur.description_ur !== defPatwar.description_ur
          ) {
            storedCats[patwarIdx] = {
              ...cur,
              name: defPatwar.name,
              name_ur: defPatwar.name_ur,
              description: defPatwar.description,
              description_ur: defPatwar.description_ur,
              icon: defPatwar.icon || cur.icon,
              updated_at: nowIso,
            };
            localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
            changed = true;
          }
        } else {
          storedCats.push({ ...defPatwar, created_at: nowIso, updated_at: nowIso });
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(storedCats));
          changed = true;
        }
      }

      if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
      }
    } catch {
      // ignore migration error
    }

    return { changed, backupId };
  },

  getHubFileCategoryOverrides(): Record<string, RevenueHubCategoryKey> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const cleaned: Record<string, RevenueHubCategoryKey> = {};
      for (const [page, catKey] of Object.entries(parsed as Record<string, string>)) {
        if (
          catKey &&
          catKey !== 'temp_holding' &&
          Object.prototype.hasOwnProperty.call(HUB_KEY_TO_MAIN_CATEGORY_ID, catKey)
        ) {
          cleaned[page] = catKey as RevenueHubCategoryKey;
        }
      }
      return cleaned;
    } catch {
      return {};
    }
  },

  setHubFileCategoryOverride(page: string, targetCategory: RevenueHubCategoryKey): void {
    try {
      const overrides = this.getHubFileCategoryOverrides();
      overrides[page] = targetCategory;
      localStorage.setItem(STORAGE_KEYS.HUB_FILE_CATEGORY_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // ignore storage error
    }
  },

  moveLegalTemplateToCategory(templateId: string, targetCategoryId: string): boolean {
    try {
      const nowIso = new Date().toISOString();
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      if (!Array.isArray(rawTpls)) return false;

      let updated = false;
      const nextTpls = rawTpls.map((tpl: LegalFormTemplate) => {
        if (tpl && tpl.id === templateId) {
          updated = true;
          return {
            ...tpl,
            category_id: targetCategoryId,
            subcategory_id: '',
            updated_at: nowIso,
          };
        }
        return tpl;
      });

      if (!updated) return false;
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(nextTpls));

      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers) && rawVers.length > 0) {
        const nextVers = rawVers.map((v: LegalTemplateVersion) =>
          v && v.template_id === templateId
            ? {
                ...v,
                category_id: targetCategoryId,
                subcategory_id: '',
                updated_at: nowIso,
              }
            : v
        );
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(nextVers));
      }

      return true;
    } catch {
      return false;
    }
  },

  renameCategoryTitle(categoryId: string, nameUr: string, nameEn: string): boolean {
    try {
      const cleanUr = nameUr.trim();
      const cleanEn = nameEn.trim() || cleanUr;
      if (!cleanUr) return false;
      const nowIso = new Date().toISOString();
      const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
      if (!Array.isArray(rawCats)) return false;

      let updated = false;
      const nextCats = rawCats.map((cat: Category) => {
        if (cat && cat.id === categoryId) {
          updated = true;
          return {
            ...cat,
            name_ur: cleanUr,
            name: cleanEn,
            updated_at: nowIso,
          };
        }
        return cat;
      });

      if (!updated) return false;
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(nextCats));
      return true;
    } catch {
      return false;
    }
  },

  getHubFileStatusMap(): Record<string, CatalogItemLifecycleStatus> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HUB_FILE_STATUS_OVERRIDES);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  },

  setHubFileStatus(page: string, status: CatalogItemLifecycleStatus): void {
    try {
      const map = this.getHubFileStatusMap();
      if (status === 'active') {
        delete map[page];
      } else {
        map[page] = status;
      }
      localStorage.setItem(STORAGE_KEYS.HUB_FILE_STATUS_OVERRIDES, JSON.stringify(map));
    } catch {
      // ignore storage error
    }
  },

  getHubCategoryStatusMap(): Record<string, CatalogItemLifecycleStatus> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.HUB_CATEGORY_STATUS_OVERRIDES);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  },

  setHubCategoryStatus(hubKey: RevenueHubCategoryKey, status: CatalogItemLifecycleStatus): void {
    try {
      const map = this.getHubCategoryStatusMap();
      if (status === 'active') {
        delete map[hubKey];
      } else {
        map[hubKey] = status;
      }
      localStorage.setItem(STORAGE_KEYS.HUB_CATEGORY_STATUS_OVERRIDES, JSON.stringify(map));

      // Also sync matching Category record in STORAGE_KEYS.CATEGORIES
      const catId = HUB_KEY_TO_MAIN_CATEGORY_ID[hubKey];
      if (catId) {
        const nowIso = new Date().toISOString();
        const rawCats = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
        if (Array.isArray(rawCats)) {
          const nextCats = rawCats.map((c: Category) =>
            c && c.id === catId
              ? {
                  ...c,
                  is_active: status === 'active',
                  updated_at: nowIso,
                }
              : c
          );
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(nextCats));
        }
      }
    } catch {
      // ignore storage error
    }
  },

  getLegalTemplateLifecycleStatus(tpl: LegalFormTemplate): CatalogItemLifecycleStatus {
    const map = this.getHubFileStatusMap();
    const override = map[`tpl::${tpl.id}`];
    if (override) return override;
    if (!tpl.is_active || (tpl.workflow_status && tpl.workflow_status !== 'published')) {
      return tpl.workflow_status === 'archived' ? 'suspended' : 'unpublished';
    }
    return 'active';
  },

  setLegalTemplateLifecycleStatus(
    templateId: string,
    status: CatalogItemLifecycleStatus
  ): boolean {
    try {
      const nowIso = new Date().toISOString();
      const rawTpls = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATES) || '[]');
      if (!Array.isArray(rawTpls)) return false;

      const map = this.getHubFileStatusMap();
      if (status === 'active') {
        delete map[`tpl::${templateId}`];
      } else {
        map[`tpl::${templateId}`] = status;
      }
      localStorage.setItem(STORAGE_KEYS.HUB_FILE_STATUS_OVERRIDES, JSON.stringify(map));

      const nextWorkflow: TemplateWorkflowStatus =
        status === 'active'
          ? 'published'
          : status === 'unpublished'
          ? 'draft'
          : 'archived';

      let updated = false;
      const nextTpls = rawTpls.map((tpl: LegalFormTemplate) => {
        if (tpl && tpl.id === templateId) {
          updated = true;
          return {
            ...tpl,
            is_active: status === 'active',
            workflow_status: nextWorkflow,
            updated_at: nowIso,
          };
        }
        return tpl;
      });

      if (!updated) return false;
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(nextTpls));

      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers) && rawVers.length > 0) {
        const nextVers = rawVers.map((v: LegalTemplateVersion) =>
          v && v.template_id === templateId
            ? {
                ...v,
                workflow_status: nextWorkflow,
                updated_at: nowIso,
              }
            : v
        );
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(nextVers));
      }

      return true;
    } catch {
      return false;
    }
  },

  deleteLegalTemplatePermanently(templateId: string): boolean {
    try {
      if (isProtectedSystemTemplate(templateId)) {
        return false;
      }
      let removed = false;
      const rawTpls = this.getRawStoredLegalTemplates();
      const target = rawTpls.find((tpl: LegalFormTemplate) => tpl && tpl.id === templateId);
      if (isProtectedSystemTemplate(target)) return false;
      const nextTpls = rawTpls.filter((tpl: LegalFormTemplate) => tpl && tpl.id !== templateId);
      if (nextTpls.length !== rawTpls.length) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(nextTpls));
        removed = true;
      }

      const overrides = this.getPropertyModuleOverrides();
      if (overrides[templateId]) {
        delete overrides[templateId];
        this.savePropertyModuleOverrides(overrides);
        removed = true;
      }
      if (PROPERTY_MODULE_BUILTIN_ID_SET.has(templateId)) {
        const deletedIds = new Set(this.getPropertyModuleDeletedIds());
        deletedIds.add(templateId);
        this.savePropertyModuleDeletedIds(Array.from(deletedIds));
        removed = true;
      }

      const vehicleOverrides = this.getVehicleModuleOverrides();
      if (vehicleOverrides[templateId]) {
        delete vehicleOverrides[templateId];
        this.saveVehicleModuleOverrides(vehicleOverrides);
        removed = true;
      }
      if (VEHICLE_MODULE_BUILTIN_ID_SET.has(templateId)) {
        const deletedVehicleIds = new Set(this.getVehicleModuleDeletedIds());
        deletedVehicleIds.add(templateId);
        this.saveVehicleModuleDeletedIds(Array.from(deletedVehicleIds));
        removed = true;
      }

      const bankBusinessOverrides = this.getBankBusinessModuleOverrides();
      if (bankBusinessOverrides[templateId]) {
        delete bankBusinessOverrides[templateId];
        this.saveBankBusinessModuleOverrides(bankBusinessOverrides);
        removed = true;
      }
      if (BANK_BUSINESS_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedBankBusinessIds = new Set(this.getBankBusinessModuleDeletedIds());
        deletedBankBusinessIds.add(templateId);
        this.saveBankBusinessModuleDeletedIds(Array.from(deletedBankBusinessIds));
        removed = true;
      }

      const courtLegalOverrides = this.getCourtLegalModuleOverrides();
      if (courtLegalOverrides[templateId]) {
        delete courtLegalOverrides[templateId];
        this.saveCourtLegalModuleOverrides(courtLegalOverrides);
        removed = true;
      }
      if (COURT_LEGAL_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedCourtIds = new Set(this.getCourtLegalModuleDeletedIds());
        deletedCourtIds.add(templateId);
        this.saveCourtLegalModuleDeletedIds(Array.from(deletedCourtIds));
        removed = true;
      }

      const overseasOverrides = this.getOverseasModuleOverrides();
      if (overseasOverrides[templateId]) {
        delete overseasOverrides[templateId];
        this.saveOverseasModuleOverrides(overseasOverrides);
        removed = true;
      }
      if (OVERSEAS_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedOverseasIds = new Set(this.getOverseasModuleDeletedIds());
        deletedOverseasIds.add(templateId);
        this.saveOverseasModuleDeletedIds(Array.from(deletedOverseasIds));
        removed = true;
      }

      const taxationOverrides = this.getTaxationModuleOverrides();
      if (taxationOverrides[templateId]) {
        delete taxationOverrides[templateId];
        this.saveTaxationModuleOverrides(taxationOverrides);
        removed = true;
      }
      if (TAXATION_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedTaxationIds = new Set(this.getTaxationModuleDeletedIds());
        deletedTaxationIds.add(templateId);
        this.saveTaxationModuleDeletedIds(Array.from(deletedTaxationIds));
        removed = true;
      }

      const localGovtOverrides = this.getLocalGovtModuleOverrides();
      if (localGovtOverrides[templateId]) {
        delete localGovtOverrides[templateId];
        this.saveLocalGovtModuleOverrides(localGovtOverrides);
        removed = true;
      }
      if (LOCAL_GOVT_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedLgIds = new Set(this.getLocalGovtModuleDeletedIds());
        deletedLgIds.add(templateId);
        this.saveLocalGovtModuleDeletedIds(Array.from(deletedLgIds));
        removed = true;
      }

      const idpOverrides = this.getIdentityPassportModuleOverrides();
      if (idpOverrides[templateId]) {
        delete idpOverrides[templateId];
        this.saveIdentityPassportModuleOverrides(idpOverrides);
        removed = true;
      }
      if (IDENTITY_PASSPORT_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedIdpIds = new Set(this.getIdentityPassportModuleDeletedIds());
        deletedIdpIds.add(templateId);
        this.saveIdentityPassportModuleDeletedIds(Array.from(deletedIdpIds));
        removed = true;
      }

      const empHrOverrides = this.getEmploymentHrModuleOverrides();
      if (empHrOverrides[templateId]) {
        delete empHrOverrides[templateId];
        this.saveEmploymentHrModuleOverrides(empHrOverrides);
        removed = true;
      }
      if (EMPLOYMENT_HR_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedEmpIds = new Set(this.getEmploymentHrModuleDeletedIds());
        deletedEmpIds.add(templateId);
        this.saveEmploymentHrModuleDeletedIds(Array.from(deletedEmpIds));
        removed = true;
      }

      const revDeptOverrides = this.getRevenueDeptModuleOverrides();
      if (revDeptOverrides[templateId]) {
        delete revDeptOverrides[templateId];
        this.saveRevenueDeptModuleOverrides(revDeptOverrides);
        removed = true;
      }
      if (REVENUE_DEPT_MODULE_TEMPLATE_ID_SET.has(templateId)) {
        const deletedRevIds = new Set(this.getRevenueDeptModuleDeletedIds());
        deletedRevIds.add(templateId);
        this.saveRevenueDeptModuleDeletedIds(Array.from(deletedRevIds));
        removed = true;
      }

      const govtComplaintsOverrides = this.getGovtComplaintsModuleOverrides();
      if (govtComplaintsOverrides[templateId]) {
        delete govtComplaintsOverrides[templateId];
        this.saveGovtComplaintsModuleOverrides(govtComplaintsOverrides);
        removed = true;
      }
      if (CATEGORY_18_TEMPLATE_ID_SET.has(templateId)) {
        const deletedGovtIds = new Set(this.getGovtComplaintsModuleDeletedIds());
        deletedGovtIds.add(templateId);
        this.saveGovtComplaintsModuleDeletedIds(Array.from(deletedGovtIds));
        removed = true;
      }

      if (!removed) return false;

      const rawVers = JSON.parse(localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS) || '[]');
      if (Array.isArray(rawVers)) {
        const nextVers = rawVers.filter(
          (v: LegalTemplateVersion) => v && v.template_id !== templateId
        );
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(nextVers));
      }

      const map = this.getHubFileStatusMap();
      if (map[`tpl::${templateId}`]) {
        delete map[`tpl::${templateId}`];
        localStorage.setItem(STORAGE_KEYS.HUB_FILE_STATUS_OVERRIDES, JSON.stringify(map));
      }

      return true;
    } catch {
      return false;
    }
  },

  getCategories(): Category[] {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    const list: Category[] = raw ? JSON.parse(raw) : [];
    return list.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  },

  saveCategory(
    category: Category,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; category: Category; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) {
      return { success: false, category, error: auth.error };
    }
    const list = this.getCategories();
    const idx = list.findIndex((c) => c.id === category.id);
    if (typeof actingUser !== 'string') {
      const catAuth = getCategoryAuthorities(actingUser);
      if (idx >= 0 && !catAuth.can_edit) {
        return { success: false, category, error: 'FORBIDDEN_CATEGORY_EDIT' };
      }
      if (idx < 0 && !catAuth.can_create) {
        return { success: false, category, error: 'FORBIDDEN_CATEGORY_CREATE' };
      }
    }
    const updated: Category = {
      ...category,
      shared_with_guests: false,
      created_by_admin: true,
      updated_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      updated.created_at = new Date().toISOString();
      list.push(updated);
    }
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(list));

    // When a brand-new category is created with Vendors visibility enabled,
    // automatically include its ID in matching active packages that maintain explicit allow-lists
    // so vendors see the new category immediately without extra package reconfiguration.
    if (idx < 0 && updated.is_active && updated.shared_with_vendors !== false) {
      const pkgs = this.getPackages();
      let pkgChanged = false;
      const nowIso = new Date().toISOString();
      const updatedPkgs = pkgs.map((p) => {
        if (!p.is_active) return p;
        if (!p.allowed_category_ids || p.allowed_category_ids.length === 0) return p;
        if (
          Array.isArray(updated.allowed_package_ids) &&
          updated.allowed_package_ids.length > 0 &&
          !updated.allowed_package_ids.includes(p.id)
        ) {
          return p;
        }
        const pkgTier = (p.tier_type || 'standard') as PackageTierType;
        if (
          Array.isArray(updated.allowed_vendor_roles) &&
          updated.allowed_vendor_roles.length > 0 &&
          !updated.allowed_vendor_roles.includes(pkgTier)
        ) {
          return p;
        }
        if (p.allowed_category_ids.includes(updated.id)) return p;
        pkgChanged = true;
        return {
          ...p,
          allowed_category_ids: [...p.allowed_category_ids, updated.id],
          updated_at: nowIso,
        };
      });
      if (pkgChanged) {
        localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(updatedPkgs));
        if (typeof window !== 'undefined') {
          import('./firebaseSync')
            .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', updatedPkgs, auth.adminName))
            .catch(() => {});
        }
      }
    }

    if (typeof window !== 'undefined') {
      if (typeof Event !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', list, auth.adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      auth.adminName,
      'SAVE_CATEGORY',
      'CATEGORY',
      `Saved category: "${updated.name}" (${updated.name_ur}) - Order: ${updated.sort_order}, Active: ${updated.is_active}`
    );
    return { success: true, category: updated };
  },

  deleteCategory(
    categoryId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_delete) {
      return { success: false, error: 'FORBIDDEN_CATEGORY_DELETE' };
    }
    const adminName = auth.adminName;
    const subcategories = this.getSubcategories(categoryId);
    if (subcategories.length > 0) {
      return {
        success: false,
        error: `CATEGORY_HAS_SUBCATEGORIES: This category contains ${subcategories.length} subcategories. Please reassign or delete them first before deleting the category.`,
      };
    }

    const templates = this.getLegalTemplates(categoryId);
    if (templates.length > 0) {
      return {
        success: false,
        error: `CATEGORY_HAS_TEMPLATES: This category is linked to ${templates.length} legal template(s). Reassign or archive them first.`,
      };
    }

    const allDocs = this.getAllDocumentsForAdmin({ categoryId });
    if (allDocs.length > 0) {
      return {
        success: false,
        error: `CATEGORY_HAS_DOCUMENTS: ${allDocs.length} historical generated document(s) reference this category. Safe deletion blocked to preserve legal archive.`,
      };
    }

    let list = this.getCategories();
    const target = list.find((c) => c.id === categoryId);
    list = list.filter((c) => c.id !== categoryId);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      if (typeof Event !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', list, adminName))
        .catch(() => {});
    }

    // Clean up references in packages
    const pkgs = this.getPackages();
    let pkgsChanged = false;
    pkgs.forEach((p) => {
      if (p.allowed_category_ids && p.allowed_category_ids.includes(categoryId)) {
        p.allowed_category_ids = p.allowed_category_ids.filter((id) => id !== categoryId);
        pkgsChanged = true;
      }
    });
    if (pkgsChanged) {
      localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, adminName))
          .catch(() => {});
      }
    }

    this.addAdminLog(
      adminName,
      'DELETE_CATEGORY',
      'CATEGORY',
      `Safely deleted category: "${target?.name || categoryId}"`
    );
    return { success: true };
  },

  reassignCategorySubcategories(
    sourceCategoryId: string,
    targetCategoryId: string,
    adminName = 'Super Admin'
  ): { success: boolean; movedCount: number } {
    if (sourceCategoryId === targetCategoryId) {
      return { success: false, movedCount: 0 };
    }
    const categories = this.getCategories();
    const targetCat = categories.find((c) => c.id === targetCategoryId);
    if (!targetCat) {
      return { success: false, movedCount: 0 };
    }

    const allSubs = this.getSubcategories();
    let movedCount = 0;
    const updatedSubs = allSubs.map((sub) => {
      if (sub.category_id === sourceCategoryId) {
        movedCount++;
        return {
          ...sub,
          category_id: targetCategoryId,
          updated_at: new Date().toISOString(),
        };
      }
      return sub;
    });

    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(updatedSubs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('subcategories', updatedSubs, adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      adminName,
      'REASSIGN_SUBCATEGORIES',
      'CATEGORY',
      `Reassigned ${movedCount} subcategories from category ID ${sourceCategoryId} to "${targetCat.name}" (${targetCategoryId})`
    );
    return { success: true, movedCount };
  },

  deleteCategoryWithChildren(
    categoryId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; deletedSubsCount: number; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, deletedSubsCount: 0, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_delete) {
      return { success: false, deletedSubsCount: 0, error: 'FORBIDDEN_CATEGORY_DELETE' };
    }
    const adminName = auth.adminName;
    const categories = this.getCategories();
    const targetCat = categories.find((c) => c.id === categoryId);

    // Remove child subcategories
    const allSubs = this.getSubcategories();
    const childSubs = allSubs.filter((s) => s.category_id === categoryId);
    const remainingSubs = allSubs.filter((s) => s.category_id !== categoryId);
    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(remainingSubs));

    // Remove category
    const remainingCategories = categories.filter((c) => c.id !== categoryId);
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(remainingCategories));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => {
          FirebaseSync.syncPortalConfig('categories', remainingCategories, adminName);
          FirebaseSync.syncPortalConfig('subcategories', remainingSubs, adminName);
        })
        .catch(() => {});
    }

    // Clean up references in packages
    const pkgs = this.getPackages();
    let pkgsChanged = false;
    const childSubIds = childSubs.map((s) => s.id);
    pkgs.forEach((p) => {
      if (p.allowed_category_ids && p.allowed_category_ids.includes(categoryId)) {
        p.allowed_category_ids = p.allowed_category_ids.filter((id) => id !== categoryId);
        pkgsChanged = true;
      }
      if (p.allowed_subcategory_ids && childSubIds.length > 0) {
        p.allowed_subcategory_ids = p.allowed_subcategory_ids.filter((id) => !childSubIds.includes(id));
        pkgsChanged = true;
      }
    });
    if (pkgsChanged) {
      localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, adminName))
          .catch(() => {});
      }
    }

    this.addAdminLog(
      adminName,
      'CASCADE_DELETE_CATEGORY',
      'CATEGORY',
      `Cascade deleted category: "${targetCat?.name || categoryId}" along with ${childSubs.length} child subcategories.`
    );
    return { success: true, deletedSubsCount: childSubs.length };
  },

  duplicateCategory(
    sourceCategoryId: string,
    _includeSubcategories = false,
    adminName = 'Super Admin'
  ): { success: boolean; category?: Category; copiedSubsCount: number } {
    const categories = this.getCategories();
    const source = categories.find((c) => c.id === sourceCategoryId);
    if (!source) return { success: false, copiedSubsCount: 0 };

    const nextOrder =
      categories.length > 0 ? Math.max(...categories.map((c) => c.sort_order || 0)) + 1 : 1;
    const nowIso = new Date().toISOString();
    const newCat: Category = {
      ...source,
      id: `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: `${source.name} (Copy)`,
      name_ur: `${source.name_ur} (نقل)`,
      sort_order: nextOrder,
      shared_with_guests: false,
      created_by_admin: true,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const nextCats = [...categories, newCat];
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(nextCats));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', nextCats, adminName))
        .catch(() => {});
    }

    this.addAdminLog(
      adminName,
      'DUPLICATE_CATEGORY',
      'CATEGORY',
      `Duplicated category "${source.name}" as "${newCat.name}"`
    );
    return { success: true, category: newCat, copiedSubsCount: 0 };
  },

  renameCategory(
    categoryId: string,
    name: string,
    nameUr?: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; category?: Category; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_edit) {
      return { success: false, error: 'FORBIDDEN_CATEGORY_EDIT' };
    }
    const cleanName = name.trim();
    if (!cleanName) return { success: false, error: 'CATEGORY_NAME_REQUIRED' };

    const categories = this.getCategories();
    const idx = categories.findIndex((c) => c.id === categoryId);
    if (idx < 0) return { success: false, error: 'CATEGORY_NOT_FOUND' };

    const prevName = categories[idx].name;
    const updated: Category = {
      ...categories[idx],
      name: cleanName,
      name_ur: nameUr && nameUr.trim() ? nameUr.trim() : categories[idx].name_ur,
      updated_at: new Date().toISOString(),
    };
    categories[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', categories, auth.adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      auth.adminName,
      'RENAME_CATEGORY',
      'CATEGORY',
      `Renamed category "${prevName}" -> "${updated.name}" (${updated.name_ur})`
    );
    return { success: true, category: updated };
  },

  reorderCategories(orderedIds: string[], actingUser: User | string = 'Super Admin'): boolean {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return false;
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_edit) {
      return false;
    }
    const categories = this.getCategories();
    const updated = categories.map((cat) => {
      const newIndex = orderedIds.indexOf(cat.id);
      if (newIndex >= 0) {
        return { ...cat, sort_order: newIndex + 1, updated_at: new Date().toISOString() };
      }
      return cat;
    });
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', updated, auth.adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      auth.adminName,
      'REORDER_CATEGORIES',
      'CATEGORY',
      `Reordered ${orderedIds.length} categories`
    );
    return true;
  },

  getSubcategories(categoryId?: string): Subcategory[] {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES);
    const list: Subcategory[] = raw ? JSON.parse(raw) : [];
    const filtered = categoryId ? list.filter((s) => s.category_id === categoryId) : list;
    return filtered.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
  },

  saveSubcategory(sub: Subcategory, adminName = 'Super Admin'): { success: boolean; subcategory: Subcategory } {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES);
    const list: Subcategory[] = raw ? JSON.parse(raw) : [];
    const idx = list.findIndex((s) => s.id === sub.id);
    const updated: Subcategory = {
      ...sub,
      shared_with_guests: false,
      created_by_admin: true,
      updated_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      list[idx] = updated;
    } else {
      updated.created_at = new Date().toISOString();
      list.push(updated);
    }
    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(list));

    // Auto-include newly created vendor-shared subcategories in matching active packages
    if (idx < 0 && updated.is_active && updated.shared_with_vendors !== false) {
      const pkgs = this.getPackages();
      let pkgChanged = false;
      const nowIso = new Date().toISOString();
      const updatedPkgs = pkgs.map((p) => {
        if (!p.is_active) return p;
        if (!p.allowed_subcategory_ids || p.allowed_subcategory_ids.length === 0) return p;
        const parentPermitted =
          !p.allowed_category_ids ||
          p.allowed_category_ids.length === 0 ||
          p.allowed_category_ids.includes(updated.category_id);
        if (!parentPermitted) return p;
        if (p.allowed_subcategory_ids.includes(updated.id)) return p;
        pkgChanged = true;
        return {
          ...p,
          allowed_subcategory_ids: [...p.allowed_subcategory_ids, updated.id],
          updated_at: nowIso,
        };
      });
      if (pkgChanged) {
        localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(updatedPkgs));
        if (typeof window !== 'undefined') {
          import('./firebaseSync')
            .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', updatedPkgs, adminName))
            .catch(() => {});
        }
      }
    }

    if (typeof window !== 'undefined') {
      if (typeof Event !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('subcategories', list, adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      adminName,
      'SAVE_SUBCATEGORY',
      'SUBCATEGORY',
      `Saved subcategory: "${updated.name}" (${updated.name_ur}) under category ID: ${updated.category_id}`
    );
    return { success: true, subcategory: updated };
  },

  reorderSubcategories(orderedIds: string[], adminName = 'Super Admin'): boolean {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES);
    const list: Subcategory[] = raw ? JSON.parse(raw) : [];
    const updated = list.map((sub) => {
      const idx = orderedIds.indexOf(sub.id);
      if (idx >= 0) {
        return { ...sub, sort_order: idx + 1, updated_at: new Date().toISOString() };
      }
      return sub;
    });
    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(updated));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('subcategories', updated, adminName))
        .catch(() => {});
    }
    return true;
  },

  deleteSubcategory(subcategoryId: string, adminName = 'Super Admin'): { success: boolean; error?: string } {
    const linkedTemplates = this.getLegalTemplates(undefined, subcategoryId);
    if (linkedTemplates.length > 0) {
      return {
        success: false,
        error: `SUBCATEGORY_HAS_TEMPLATES: ${linkedTemplates.length} template(s) reference this subcategory.`,
      };
    }
    const linkedDocs = this.getAllDocumentsForAdmin().filter((d) => d.subcategory_id === subcategoryId);
    if (linkedDocs.length > 0) {
      return {
        success: false,
        error: `SUBCATEGORY_HAS_DOCUMENTS: ${linkedDocs.length} generated document(s) reference this subcategory.`,
      };
    }

    const raw = localStorage.getItem(STORAGE_KEYS.SUBCATEGORIES);
    let list: Subcategory[] = raw ? JSON.parse(raw) : [];
    const target = list.find((s) => s.id === subcategoryId);
    list = list.filter((s) => s.id !== subcategoryId);
    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      if (typeof Event !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('subcategories', list, adminName))
        .catch(() => {});
    }
    this.addAdminLog(
      adminName,
      'DELETE_SUBCATEGORY',
      'SUBCATEGORY',
      `Deleted subcategory: "${target?.name || subcategoryId}"`
    );
    return { success: true };
  },

  updatePackagePermissions(
    packageId: string,
    allowedCategoryIds: string[],
    allowedSubcategoryIds: string[],
    adminName = 'Super Admin',
    allowedTemplateIds?: string[]
  ): { success: boolean; package?: Package } {
    const pkgs = this.getPackages();
    const pkg = pkgs.find((p) => p.id === packageId);
    if (!pkg) return { success: false };

    pkg.allowed_category_ids = allowedCategoryIds;
    pkg.allowed_subcategory_ids = allowedSubcategoryIds;
    if (allowedTemplateIds !== undefined) {
      pkg.allowed_template_ids = allowedTemplateIds;
    }
    pkg.updated_at = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, adminName))
        .catch(() => {});
      import('./apiAuth')
        .then(({ authorizedFetch }) =>
          authorizedFetch('/api/packages/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: pkgs }),
          })
        )
        .catch(() => {});
    }

    this.addAdminLog(
      adminName,
      'UPDATE_PACKAGE_PERMISSIONS',
      'PACKAGE',
      `Updated permissions for package "${pkg.name}": ${allowedCategoryIds.length} categories, ${allowedSubcategoryIds.length} subcategories allowed.`
    );
    return { success: true, package: pkg };
  },

  getVendorActivePackage(vendor: User | null): Package | null {
    if (!vendor) return null;
    const pkgs = this.getPackages();
    return (
      pkgs.find((p) => p.id === vendor.package_id) ||
      pkgs.find((p) => p.name === vendor.package_name) ||
      null
    );
  },

  getVendorPackageStatus(
    vendor: User | null,
    asOfDateStr = todayIsoDate()
  ): {
    status: PackageStatus;
    remainingDays: number;
    expiresToday: boolean;
    isExpired: boolean;
  } {
    if (!vendor || vendor.role !== 'vendor') {
      return { status: 'active', remainingDays: 999, expiresToday: false, isExpired: false };
    }
    if (!vendor.package_id && !vendor.package_name) {
      return { status: 'none', remainingDays: 0, expiresToday: false, isExpired: false };
    }
    if (!vendor.package_expiry_date) {
      return { status: 'active', remainingDays: 30, expiresToday: false, isExpired: false };
    }
    const diff = diffCalendarDays(vendor.package_expiry_date, asOfDateStr);
    if (diff < 0) {
      return { status: 'expired', remainingDays: 0, expiresToday: false, isExpired: true };
    }
    if (diff <= 7) {
      return { status: 'expiring_soon', remainingDays: diff, expiresToday: diff === 0, isExpired: false };
    }
    return { status: 'active', remainingDays: diff, expiresToday: false, isExpired: false };
  },

  getEffectiveVendorRole(vendor: User | null): PackageTierType {
    if (!vendor) return 'basic';
    if (vendor.vendor_role) return vendor.vendor_role;
    const pkg = this.getVendorActivePackage(vendor);
    return (pkg?.tier_type || 'standard') as PackageTierType;
  },

  getVendorPermittedCategories(vendor: User | null): Category[] {
    const allCategories = this.getCategories().filter((c) => c.is_active);
    if (!vendor) return [];
    if (isAdminAccount(vendor)) return allCategories;
    if (vendor.status !== 'active') return [];

    const pkg = this.getVendorActivePackage(vendor);
    if (!pkg || !pkg.is_active) return [];

    const vendorRole = this.getEffectiveVendorRole(vendor);

    const pkgFiltered =
      !pkg.allowed_category_ids || pkg.allowed_category_ids.length === 0
        ? allCategories
        : allCategories.filter((c) => pkg.allowed_category_ids!.includes(c.id));

    return pkgFiltered.filter((c) => {
      if (c.shared_with_vendors === false) return false;
      if (Array.isArray(c.allowed_vendor_roles) && !c.allowed_vendor_roles.includes(vendorRole)) {
        return false;
      }
      if (Array.isArray(c.allowed_package_ids) && c.allowed_package_ids.length > 0 && !c.allowed_package_ids.includes(pkg.id)) {
        return false;
      }
      if (c.shared_vendor_ids && c.shared_vendor_ids.length > 0 && !c.shared_vendor_ids.includes(vendor.id)) {
        return false;
      }
      return true;
    });
  },

  getVendorPermittedSubcategories(vendor: User | null, categoryId: string): Subcategory[] {
    const allSubs = this.getSubcategories(categoryId).filter((s) => s.is_active);
    if (!vendor) return [];
    if (isAdminAccount(vendor)) return allSubs;
    if (vendor.status !== 'active') return [];

    if (!this.canVendorAccessCategory(vendor, categoryId)) {
      return [];
    }

    const pkg = this.getVendorActivePackage(vendor);
    if (!pkg || !pkg.is_active) return [];

    const pkgSubs =
      !pkg.allowed_subcategory_ids || pkg.allowed_subcategory_ids.length === 0
        ? allSubs
        : allSubs.filter((s) => pkg.allowed_subcategory_ids!.includes(s.id));

    return pkgSubs.filter((s) => {
      if (s.shared_with_vendors === false) return false;
      if (s.shared_vendor_ids && s.shared_vendor_ids.length > 0 && !s.shared_vendor_ids.includes(vendor.id)) {
        return false;
      }
      return true;
    });
  },

  getVendorPermittedTemplates(
    vendor: User | null,
    categoryId?: string,
    subcategoryId?: string
  ): LegalFormTemplate[] {
    const allTemplates = this.getLegalTemplates(categoryId, subcategoryId).filter(
      (t) => t.is_active && (!t.workflow_status || t.workflow_status === 'published')
    );
    if (!vendor) return [];
    if (isAdminAccount(vendor)) return allTemplates;
    if (vendor.status !== 'active') return [];

    const pkg = this.getVendorActivePackage(vendor);
    if (!pkg || !pkg.is_active) return [];

    let list = allTemplates.filter((t) => {
      const catIds = [t.category_id, ...(Array.isArray(t.additional_category_ids) ? t.additional_category_ids : [])];
      const hasCatAccess = catIds.some((cid) => this.canVendorAccessCategory(vendor, cid));
      return hasCatAccess && this.canVendorAccessSubcategory(vendor, t.subcategory_id);
    });

    if (pkg.allowed_template_ids && pkg.allowed_template_ids.length > 0) {
      list = list.filter(
        (t) =>
          pkg.allowed_template_ids!.includes(t.id) ||
          (t.is_property_module === true && this.canVendorAccessCategory(vendor, 'cat-property')) ||
          (t.is_vehicle_module === true && this.canVendorAccessCategory(vendor, 'cat-stamps')) ||
          (t.is_bank_business_module === true && this.canVendorAccessCategory(vendor, 'cat-bank-business')) ||
          (t.is_court_legal_module === true && this.canVendorAccessCategory(vendor, 'cat-courts')) ||
          (t.is_overseas_module === true && this.canVendorAccessCategory(vendor, 'cat-overseas')) ||
          (t.is_taxation_module === true && this.canVendorAccessCategory(vendor, 'cat-taxation')) ||
          (t.is_local_govt_module === true && this.canVendorAccessCategory(vendor, 'cat-local-govt')) ||
          (t.is_identity_passport_module === true && this.canVendorAccessCategory(vendor, 'cat-civic')) ||
          (t.is_employment_hr_module === true && this.canVendorAccessCategory(vendor, 'cat-employment-hr')) ||
          (t.is_revenue_dept_module === true && this.canVendorAccessCategory(vendor, 'cat-patwar')) ||
          (CATEGORY_18_TEMPLATE_ID_SET.has(t.id) && this.canVendorAccessCategory(vendor, CATEGORY_18_ID)) ||
          (NEW_PORTAL_CATEGORIES_13_TO_17_IDS.includes(t.category_id as any) &&
            this.canVendorAccessCategory(vendor, t.category_id))
      );
    }

    // Template-level audience sharing + package/vendor scoping (Stage 10 Deed Permissions)
    list = list.filter((t) => {
      if (t.shared_with_vendors === false) {
        return false;
      }
      if (t.allowed_package_ids && t.allowed_package_ids.length > 0 && !t.allowed_package_ids.includes(pkg.id)) {
        return false;
      }
      if (t.allowed_vendor_ids && t.allowed_vendor_ids.length > 0 && !t.allowed_vendor_ids.includes(vendor.id)) {
        return false;
      }
      return true;
    });

    return list;
  },

  canVendorAccessCategory(vendor: User | null, categoryId: string): boolean {
    if (!vendor) return false;
    if (isAdminAccount(vendor)) return true;
    const permitted = this.getVendorPermittedCategories(vendor);
    return permitted.some((c) => c.id === categoryId);
  },

  canVendorAccessSubcategory(vendor: User | null, subcategoryId: string): boolean {
    if (!vendor) return false;
    if (isAdminAccount(vendor)) return true;
    const allSubs = this.getSubcategories();
    if (!subcategoryId || allSubs.length === 0) return true;
    const targetSub = allSubs.find((s) => s.id === subcategoryId);
    if (!targetSub) return false;
    const permitted = this.getVendorPermittedSubcategories(vendor, targetSub.category_id);
    return permitted.some((s) => s.id === subcategoryId);
  },

  canVendorAccessTemplate(vendor: User | null, templateId: string): boolean {
    if (!vendor) return false;
    if (isAdminAccount(vendor)) return true;
    const tpl = this.getLegalTemplateById(templateId);
    if (!tpl || !tpl.is_active || (tpl.workflow_status && tpl.workflow_status !== 'published')) return false;
    if (tpl.shared_with_vendors === false) return false;
    const catIds = [
      tpl.category_id,
      ...(Array.isArray(tpl.additional_category_ids) ? tpl.additional_category_ids : []),
    ];
    if (!catIds.some((cid) => this.canVendorAccessCategory(vendor, cid))) return false;
    if (!this.canVendorAccessSubcategory(vendor, tpl.subcategory_id)) return false;
    const pkg = this.getVendorActivePackage(vendor);
    if (!pkg || !pkg.is_active) return false;
    if (
      pkg.allowed_template_ids &&
      pkg.allowed_template_ids.length > 0 &&
      !pkg.allowed_template_ids.includes(templateId) &&
      !(tpl.is_property_module === true && this.canVendorAccessCategory(vendor, 'cat-property')) &&
      !(tpl.is_vehicle_module === true && this.canVendorAccessCategory(vendor, 'cat-stamps')) &&
      !(tpl.is_bank_business_module === true && this.canVendorAccessCategory(vendor, 'cat-bank-business')) &&
      !(tpl.is_court_legal_module === true && this.canVendorAccessCategory(vendor, 'cat-courts')) &&
      !(tpl.is_overseas_module === true && this.canVendorAccessCategory(vendor, 'cat-overseas')) &&
      !(tpl.is_taxation_module === true && this.canVendorAccessCategory(vendor, 'cat-taxation')) &&
      !(tpl.is_local_govt_module === true && this.canVendorAccessCategory(vendor, 'cat-local-govt')) &&
      !(tpl.is_identity_passport_module === true && this.canVendorAccessCategory(vendor, 'cat-civic')) &&
      !(tpl.is_employment_hr_module === true && this.canVendorAccessCategory(vendor, 'cat-employment-hr')) &&
      !(tpl.is_revenue_dept_module === true && this.canVendorAccessCategory(vendor, 'cat-patwar')) &&
      !(CATEGORY_18_TEMPLATE_ID_SET.has(tpl.id) && this.canVendorAccessCategory(vendor, CATEGORY_18_ID)) &&
      !(
        NEW_PORTAL_CATEGORIES_13_TO_17_IDS.includes(tpl.category_id as any) &&
        this.canVendorAccessCategory(vendor, tpl.category_id)
      )
    ) {
      return false;
    }
    if (tpl.allowed_package_ids && tpl.allowed_package_ids.length > 0 && !tpl.allowed_package_ids.includes(pkg.id)) {
      return false;
    }
    if (tpl.allowed_vendor_ids && tpl.allowed_vendor_ids.length > 0 && !tpl.allowed_vendor_ids.includes(vendor.id)) {
      return false;
    }
    return true;
  },

  // ==========================================================================
  // STRICT AUDIENCE VISIBILITY & ADMIN SHARE CONTROLS
  // ==========================================================================

  resolveViewerAudience(viewer: User | null | undefined): 'admin' | 'vendor' | 'normal' | 'guest' {
    if (!viewer) return 'guest';
    if (isAdminAccount(viewer)) return 'admin';
    if (viewer.role === 'vendor') return 'vendor';
    if (viewer.role === 'normal') return 'normal';
    return 'guest';
  },

  canUserAccessFeature(
    viewer: User | null | undefined,
    feature: PortalFeatureKey
  ): {
    allowed: boolean;
    reason?: 'LOGIN_REQUIRED' | 'ROLE_RESTRICTED' | 'INACTIVE_VENDOR';
    messageEn?: string;
    messageUr?: string;
  } {
    const roles = this.getRoleAccessSettings();
    const audience = this.resolveViewerAudience(viewer);

    if (audience === 'admin') {
      if (viewer?.is_active === false) {
        return {
          allowed: false,
          reason: 'ROLE_RESTRICTED',
          messageEn: 'Your administrator account is deactivated.',
          messageUr: 'آپ کا ایڈمن اکاؤنٹ غیر فعال ہے۔',
        };
      }
      if (roles.admin.bypass_all_restrictions) return { allowed: true };
      const adminAllowed =
        feature === 'hub_modules'
          ? roles.admin.allow_hub_modules
          : feature === 'calculators'
          ? roles.admin.allow_calculators
          : feature === 'survey_calculator'
          ? roles.admin.allow_survey_calculator
          : feature === 'resume_builder'
          ? roles.admin.allow_resume_builder
          : feature === 'qr_print'
          ? roles.admin.allow_qr_print
          : feature === 'draft_templates'
          ? roles.admin.allow_draft_management
          : true;
      return adminAllowed
        ? { allowed: true }
        : {
            allowed: false,
            reason: 'ROLE_RESTRICTED',
            messageEn: 'This module is currently disabled in Admin role settings.',
            messageUr: 'ایڈمن رول سیٹنگز میں یہ سروس فی الحال بند کی گئی ہے۔',
          };
    }

    if (audience === 'guest') {
      const v = roles.visitors;
      const visitorAllowed =
        feature === 'hub_modules'
          ? v.allow_hub_modules
          : feature === 'calculators'
          ? v.allow_calculators
          : feature === 'survey_calculator'
          ? v.allow_survey_calculator
          : feature === 'resume_builder'
          ? v.allow_resume_builder
          : feature === 'qr_print'
          ? v.allow_qr_print
          : feature === 'draft_templates'
          ? v.allow_draft_templates
          : feature === 'public_directory'
          ? v.allow_public_directory_view
          : feature === 'qr_deed_verification'
          ? v.allow_qr_deed_verification
          : feature === 'packages_pricing'
          ? v.show_packages_pricing
          : false;
      if (visitorAllowed) return { allowed: true };
      return {
        allowed: false,
        reason: 'LOGIN_REQUIRED',
        messageEn: v.restriction_notice_en,
        messageUr: v.restriction_notice_ur,
      };
    }

    if (audience === 'normal') {
      if (viewer?.is_active === false || (viewer?.status && viewer.status !== 'active')) {
        return {
          allowed: false,
          reason: 'ROLE_RESTRICTED',
          messageEn: 'Your user account is currently inactive.',
          messageUr: 'آپ کا یوزر اکاؤنٹ فی الحال غیر فعال ہے۔',
        };
      }
      const u = roles.users;
      const userAllowed =
        feature === 'hub_modules'
          ? u.allow_hub_modules
          : feature === 'calculators'
          ? u.allow_calculators
          : feature === 'survey_calculator'
          ? u.allow_survey_calculator
          : feature === 'resume_builder'
          ? u.allow_resume_builder
          : feature === 'qr_print'
          ? u.allow_qr_print
          : feature === 'draft_templates'
          ? u.allow_draft_templates
          : true;
      if (userAllowed) return { allowed: true };
      return {
        allowed: false,
        reason: 'ROLE_RESTRICTED',
        messageEn: 'This tool is currently disabled for Normal User accounts by the Administrator.',
        messageUr: 'ایڈمن کی جانب سے نارمل یوزرز کے لیے یہ سروس فی الحال بند کی گئی ہے۔',
      };
    }

    // Vendor audience
    if (
      roles.vendors.require_active_status_and_package &&
      (!viewer || viewer.status !== 'active' || viewer.is_active === false)
    ) {
      return {
        allowed: false,
        reason: 'INACTIVE_VENDOR',
        messageEn: 'Active approved Vendor account required to access vendor services.',
        messageUr: 'وینڈر سروسز کے لیے فعال اور منظور شدہ وینڈر اکاؤنٹ ضروری ہے۔',
      };
    }
    const vr = roles.vendors;
    const vendorAllowed =
      feature === 'hub_modules'
        ? vr.allow_hub_modules
        : feature === 'calculators'
        ? vr.allow_calculators
        : feature === 'survey_calculator'
        ? vr.allow_survey_calculator
        : feature === 'resume_builder'
        ? vr.allow_resume_builder
        : feature === 'qr_print'
        ? vr.allow_qr_print
        : feature === 'draft_templates'
        ? vr.allow_draft_templates
        : true;
    if (vendorAllowed) return { allowed: true };
    return {
      allowed: false,
      reason: 'ROLE_RESTRICTED',
      messageEn: 'This portal feature is currently disabled for Vendor accounts by Administrator.',
      messageUr: 'ایڈمن کی جانب سے وینڈر اکاؤنٹس کے لیے یہ سروس فی الحال بند کی گئی ہے۔',
    };
  },

  canVendorAccessWorkspaceFeature(
    vendor: User | null | undefined,
    feature: VendorWorkspaceFeatureKey
  ): { allowed: boolean; messageEn?: string; messageUr?: string } {
    if (!vendor) {
      return { allowed: false, messageEn: 'Sign in required.', messageUr: 'لاگ اِن ضروری ہے۔' };
    }
    if (isAdminAccount(vendor)) return { allowed: true };
    const vr = this.getRoleAccessSettings().vendors;
    if (vr.require_active_status_and_package && (vendor.status !== 'active' || vendor.is_active === false)) {
      return {
        allowed: false,
        messageEn: 'Active vendor account required.',
        messageUr: 'فعال وینڈر اکاؤنٹ ضروری ہے۔',
      };
    }
    const allowed =
      feature === 'client_management'
        ? vr.allow_client_management
        : feature === 'waseeqa_register'
        ? vr.allow_waseeqa_register
        : feature === 'risk_audit'
        ? vr.allow_risk_audit
        : feature === 'custom_snippets'
        ? vr.allow_custom_snippets
        : feature === 'template_requests'
        ? vr.allow_template_requests
        : true;
    if (allowed) return { allowed: true };
    return {
      allowed: false,
      messageEn: 'This workspace module is disabled for Vendor accounts in Admin Role Settings.',
      messageUr: 'ایڈمن نے وینڈر سیٹنگز میں یہ ورک اسپیس ماڈیول فی الحال بند کیا ہوا ہے۔',
    };
  },

  isCategorySharedForViewer(cat: Category, viewer: User | null | undefined): boolean {
    const audience = this.resolveViewerAudience(viewer);
    if (audience === 'admin') return true;
    const roleAccess = this.getRoleAccessSettings();
    if (audience === 'guest') {
      return Boolean(roleAccess.visitors.allow_draft_templates && cat.is_active && cat.shared_with_guests === true);
    }
    if (!cat.is_active) return false;
    if (audience === 'normal') {
      return Boolean(roleAccess.users.allow_draft_templates && cat.shared_with_normal_users !== false);
    }
    if (!roleAccess.vendors.allow_draft_templates) return false;
    return this.canVendorAccessCategory(viewer || null, cat.id);
  },

  isSubcategorySharedForViewer(sub: Subcategory, viewer: User | null | undefined): boolean {
    const audience = this.resolveViewerAudience(viewer);
    if (audience === 'admin') return true;
    const roleAccess = this.getRoleAccessSettings();
    if (audience === 'guest') {
      if (!roleAccess.visitors.allow_draft_templates || !sub.is_active || sub.shared_with_guests !== true) {
        return false;
      }
      const parentCat = this.getCategories().find((c) => c.id === sub.category_id);
      return parentCat ? this.isCategorySharedForViewer(parentCat, viewer) : true;
    }
    if (!sub.is_active) return false;
    const parentCat = this.getCategories().find((c) => c.id === sub.category_id);
    if (parentCat && !this.isCategorySharedForViewer(parentCat, viewer)) {
      return false;
    }
    if (audience === 'normal') {
      return Boolean(roleAccess.users.allow_draft_templates && sub.shared_with_normal_users !== false);
    }
    if (!roleAccess.vendors.allow_draft_templates) return false;
    return this.canVendorAccessSubcategory(viewer || null, sub.id);
  },

  isTemplateSharedForViewer(tpl: LegalFormTemplate, viewer: User | null | undefined): boolean {
    const audience = this.resolveViewerAudience(viewer);
    if (audience === 'admin') return true;
    const roleAccess = this.getRoleAccessSettings();
    if (audience === 'guest') {
      if (
        !roleAccess.visitors.allow_draft_templates ||
        !tpl.is_active ||
        (tpl.workflow_status && tpl.workflow_status !== 'published') ||
        tpl.shared_with_guests !== true
      ) {
        return false;
      }
      const parentCat = this.getCategories().find((c) => c.id === tpl.category_id);
      if (parentCat && !this.isCategorySharedForViewer(parentCat, viewer)) return false;
      const parentSub = this.getSubcategories().find((s) => s.id === tpl.subcategory_id);
      if (parentSub && !this.isSubcategorySharedForViewer(parentSub, viewer)) return false;
      return true;
    }
    if (!tpl.is_active || (tpl.workflow_status && tpl.workflow_status !== 'published')) return false;
    const parentCat = this.getCategories().find((c) => c.id === tpl.category_id);
    if (parentCat && !this.isCategorySharedForViewer(parentCat, viewer)) {
      return false;
    }
    const parentSub = this.getSubcategories().find((s) => s.id === tpl.subcategory_id);
    if (parentSub && !this.isSubcategorySharedForViewer(parentSub, viewer)) {
      return false;
    }
    if (audience === 'normal') {
      return Boolean(roleAccess.users.allow_draft_templates && tpl.shared_with_normal_users !== false);
    }
    if (!roleAccess.vendors.allow_draft_templates) return false;
    return this.canVendorAccessTemplate(viewer || null, tpl.id);
  },

  getVisibleCategoriesForViewer(viewer: User | null | undefined): Category[] {
    return this.getCategories().filter((c) => this.isCategorySharedForViewer(c, viewer));
  },

  getVisibleSubcategoriesForViewer(viewer: User | null | undefined, categoryId?: string): Subcategory[] {
    return this.getSubcategories(categoryId).filter((s) => this.isSubcategorySharedForViewer(s, viewer));
  },

  getVisibleTemplatesForViewer(
    viewer: User | null | undefined,
    categoryId?: string,
    subcategoryId?: string
  ): LegalFormTemplate[] {
    return this.getLegalTemplates(categoryId, subcategoryId).filter((t) =>
      this.isTemplateSharedForViewer(t, viewer)
    );
  },

  updateCategoryShareSettings(
    categoryId: string,
    shareConfig: {
      shared_with_guests: boolean;
      shared_with_normal_users: boolean;
      shared_with_vendors: boolean;
      shared_vendor_ids?: string[];
      applyToChildren?: boolean;
      is_active?: boolean;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; category?: Category; updatedSubs?: number; updatedTemplates?: number; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_share) {
      return { success: false, error: 'FORBIDDEN_CATEGORY_SHARE' };
    }

    const categories = this.getCategories();
    const idx = categories.findIndex((c) => c.id === categoryId);
    if (idx < 0) return { success: false, error: 'CATEGORY_NOT_FOUND' };

    const nowIso = new Date().toISOString();
    const updatedCategory: Category = {
      ...categories[idx],
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: shareConfig.shared_with_normal_users,
      shared_with_vendors: shareConfig.shared_with_vendors,
      shared_vendor_ids:
        shareConfig.shared_vendor_ids !== undefined ? shareConfig.shared_vendor_ids : categories[idx].shared_vendor_ids,
      is_active: shareConfig.is_active !== undefined ? shareConfig.is_active : categories[idx].is_active,
      updated_at: nowIso,
    };
    categories[idx] = updatedCategory;
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));

    let updatedSubs = 0;
    let updatedTemplates = 0;
    if (shareConfig.applyToChildren) {
      const subs = this.getSubcategories();
      const nextSubs = subs.map((s) => {
        if (s.category_id === categoryId) {
          updatedSubs += 1;
          return {
            ...s,
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: shareConfig.shared_with_normal_users,
            shared_with_vendors: shareConfig.shared_with_vendors,
            shared_vendor_ids: shareConfig.shared_vendor_ids,
            updated_at: nowIso,
          };
        }
        return s;
      });
      localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(nextSubs));

      const templates = this.getLegalTemplates();
      const nextTemplates = templates.map((t) => {
        if (t.category_id === categoryId) {
          updatedTemplates += 1;
          return {
            ...t,
            created_by_admin: true,
            shared_with_guests: false,
            shared_with_normal_users: shareConfig.shared_with_normal_users,
            shared_with_vendors: shareConfig.shared_with_vendors,
            ...(shareConfig.shared_vendor_ids !== undefined
              ? { allowed_vendor_ids: shareConfig.shared_vendor_ids }
              : {}),
            updated_at: nowIso,
          };
        }
        return t;
      });
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(nextTemplates));

      const versions = this.getTemplateVersions();
      const nextVersions = versions.map((v) =>
        v.category_id === categoryId
          ? {
              ...v,
              shared_with_guests: shareConfig.shared_with_guests,
              shared_with_normal_users: shareConfig.shared_with_normal_users,
              shared_with_vendors: shareConfig.shared_with_vendors,
              ...(shareConfig.shared_vendor_ids !== undefined
                ? { allowed_vendor_ids: shareConfig.shared_vendor_ids }
                : {}),
              updated_at: nowIso,
            }
          : v
      );
      localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(nextVersions));

      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => {
            FirebaseSync.syncPortalConfig('categories', categories, auth.adminName);
            FirebaseSync.syncPortalConfig('subcategories', nextSubs, auth.adminName);
            FirebaseSync.syncPortalConfig('templates', nextTemplates, auth.adminName);
          })
          .catch(() => {});
      }
    } else if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', categories, auth.adminName))
        .catch(() => {});
    }

    this.addAdminLog(
      auth.adminName,
      'UPDATE_CATEGORY_SHARE',
      'CATEGORY',
      `Updated share settings for "${updatedCategory.name}": Guests=${updatedCategory.shared_with_guests}, Normal=${updatedCategory.shared_with_normal_users}, Vendors=${updatedCategory.shared_with_vendors}${updatedCategory.shared_vendor_ids?.length ? ` (${updatedCategory.shared_vendor_ids.length} specific vendors)` : ''}`
    );
    return { success: true, category: updatedCategory, updatedSubs, updatedTemplates };
  },

  updateCategoryRolePermissions(
    categoryId: string,
    config: {
      allowed_vendor_roles?: PackageTierType[];
      allowed_package_ids?: string[];
      shared_vendor_ids?: string[];
      shared_with_vendors?: boolean;
      shared_with_normal_users?: boolean;
      shared_with_guests?: boolean;
      syncToTierPackages?: boolean;
      applyToChildren?: boolean;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; category?: Category; syncedPackages?: number; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_share) {
      return { success: false, error: 'FORBIDDEN_CATEGORY_SHARE' };
    }

    const categories = this.getCategories();
    const idx = categories.findIndex((c) => c.id === categoryId);
    if (idx < 0) return { success: false, error: 'CATEGORY_NOT_FOUND' };

    const existing = categories[idx];
    const nowIso = new Date().toISOString();
    const nextAllowedRoles =
      config.allowed_vendor_roles !== undefined ? config.allowed_vendor_roles : existing.allowed_vendor_roles;
    const nextSharedVendors =
      config.shared_with_vendors !== undefined
        ? config.shared_with_vendors
        : Array.isArray(nextAllowedRoles) && nextAllowedRoles.length === 0
        ? false
        : existing.shared_with_vendors;

    const updatedCategory: Category = {
      ...existing,
      created_by_admin: true,
      allowed_vendor_roles: nextAllowedRoles,
      allowed_package_ids:
        config.allowed_package_ids !== undefined ? config.allowed_package_ids : existing.allowed_package_ids,
      shared_vendor_ids:
        config.shared_vendor_ids !== undefined ? config.shared_vendor_ids : existing.shared_vendor_ids,
      shared_with_vendors: nextSharedVendors,
      shared_with_normal_users:
        config.shared_with_normal_users !== undefined
          ? config.shared_with_normal_users
          : existing.shared_with_normal_users,
      shared_with_guests: false,
      updated_at: nowIso,
    };

    categories[idx] = updatedCategory;
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));

    let syncedPackages = 0;
    if (config.syncToTierPackages && Array.isArray(nextAllowedRoles)) {
      const pkgs = this.getPackages();
      let pkgChanged = false;
      const updatedPkgs = pkgs.map((p) => {
        if (!p.allowed_category_ids || p.allowed_category_ids.length === 0) return p;
        const pkgRole = (p.tier_type || 'standard') as PackageTierType;
        const shouldInclude = nextAllowedRoles.includes(pkgRole) && nextSharedVendors !== false;
        const hasCat = p.allowed_category_ids.includes(categoryId);
        if (shouldInclude && !hasCat) {
          pkgChanged = true;
          syncedPackages += 1;
          return {
            ...p,
            allowed_category_ids: [...p.allowed_category_ids, categoryId],
            updated_at: nowIso,
          };
        }
        if (!shouldInclude && hasCat) {
          pkgChanged = true;
          syncedPackages += 1;
          return {
            ...p,
            allowed_category_ids: p.allowed_category_ids.filter((id) => id !== categoryId),
            updated_at: nowIso,
          };
        }
        return p;
      });
      if (pkgChanged) {
        localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(updatedPkgs));
        if (typeof window !== 'undefined') {
          import('./firebaseSync')
            .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', updatedPkgs, auth.adminName))
            .catch(() => {});
        }
      }
    }

    if (config.applyToChildren) {
      const subs = this.getSubcategories();
      const nextSubs = subs.map((s) =>
        s.category_id === categoryId
          ? {
              ...s,
              shared_with_guests: updatedCategory.shared_with_guests,
              shared_with_normal_users: updatedCategory.shared_with_normal_users,
              shared_with_vendors: updatedCategory.shared_with_vendors,
              shared_vendor_ids: updatedCategory.shared_vendor_ids,
              updated_at: nowIso,
            }
          : s
      );
      localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(nextSubs));

      const templates = this.getLegalTemplates();
      const nextTemplates = templates.map((t) =>
        t.category_id === categoryId
          ? {
              ...t,
              shared_with_guests: updatedCategory.shared_with_guests,
              shared_with_normal_users: updatedCategory.shared_with_normal_users,
              shared_with_vendors: updatedCategory.shared_with_vendors,
              ...(updatedCategory.shared_vendor_ids !== undefined
                ? { allowed_vendor_ids: updatedCategory.shared_vendor_ids }
                : {}),
              ...(updatedCategory.allowed_package_ids !== undefined
                ? { allowed_package_ids: updatedCategory.allowed_package_ids }
                : {}),
              updated_at: nowIso,
            }
          : t
      );
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(nextTemplates));

      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => {
            FirebaseSync.syncPortalConfig('subcategories', nextSubs, auth.adminName);
            FirebaseSync.syncPortalConfig('templates', nextTemplates, auth.adminName);
          })
          .catch(() => {});
      }
    }

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', categories, auth.adminName))
        .catch(() => {});
    }

    this.addAdminLog(
      auth.adminName,
      'UPDATE_CATEGORY_PERMISSIONS',
      'CATEGORY',
      `Updated vendor role permissions for "${updatedCategory.name}": Roles=[${(nextAllowedRoles || ['all']).join(', ')}], SyncedPkgs=${syncedPackages}`
    );
    return { success: true, category: updatedCategory, syncedPackages };
  },

  updateSubcategoryShareSettings(
    subcategoryId: string,
    shareConfig: {
      shared_with_guests: boolean;
      shared_with_normal_users: boolean;
      shared_with_vendors: boolean;
      shared_vendor_ids?: string[];
      is_active?: boolean;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; subcategory?: Subcategory; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_share) {
      return { success: false, error: 'FORBIDDEN_CATEGORY_SHARE' };
    }

    const subs = this.getSubcategories();
    const idx = subs.findIndex((s) => s.id === subcategoryId);
    if (idx < 0) return { success: false, error: 'SUBCATEGORY_NOT_FOUND' };

    const updatedSub: Subcategory = {
      ...subs[idx],
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: shareConfig.shared_with_normal_users,
      shared_with_vendors: shareConfig.shared_with_vendors,
      shared_vendor_ids:
        shareConfig.shared_vendor_ids !== undefined ? shareConfig.shared_vendor_ids : subs[idx].shared_vendor_ids,
      is_active: shareConfig.is_active !== undefined ? shareConfig.is_active : subs[idx].is_active,
      updated_at: new Date().toISOString(),
    };
    subs[idx] = updatedSub;
    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(subs));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('subcategories', subs, auth.adminName))
        .catch(() => {});
    }

    this.addAdminLog(
      auth.adminName,
      'UPDATE_SUBCATEGORY_SHARE',
      'SUBCATEGORY',
      `Updated share settings for "${updatedSub.name}": Guests=${updatedSub.shared_with_guests}, Normal=${updatedSub.shared_with_normal_users}, Vendors=${updatedSub.shared_with_vendors}`
    );
    return { success: true, subcategory: updatedSub };
  },

  updateTemplateShareSettings(
    templateId: string,
    shareConfig: {
      shared_with_guests?: boolean;
      shared_with_normal_users?: boolean;
      shared_with_vendors?: boolean;
      allowed_vendor_ids?: string[];
      allowed_package_ids?: string[];
      allow_pdf_download?: boolean;
      allow_print?: boolean;
      allow_saved_documents?: boolean;
      normal_user_fee_pkr?: number;
      ensureParentVisibility?: boolean;
      syncToActivePackages?: boolean;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; template?: LegalFormTemplate; updatedParents?: number; syncedPackages?: number; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (typeof actingUser !== 'string' && !getCategoryAuthorities(actingUser).can_share) {
      return { success: false, error: 'FORBIDDEN_TEMPLATE_SHARE' };
    }

    const nowIso = new Date().toISOString();
    const {
      ensureParentVisibility = true,
      syncToActivePackages = true,
      ...persistedShareFields
    } = shareConfig;

    const cleanFields: Record<string, any> = {};
    (Object.keys(persistedShareFields) as Array<keyof typeof persistedShareFields>).forEach((k) => {
      if (persistedShareFields[k] !== undefined) {
        cleanFields[k] = persistedShareFields[k];
      }
    });

    const templates = this.getLegalTemplates();
    const idx = templates.findIndex((t) => t.id === templateId);

    const versions = this.getTemplateVersions();
    const nextVersions = versions.map((v) =>
      v.template_id === templateId
        ? {
            ...v,
            ...cleanFields,
            created_by_admin: true,
            shared_with_guests: false,
            updated_at: nowIso,
          }
        : v
    );
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(nextVersions));

    const targetRef = idx >= 0 ? templates[idx] : nextVersions.find((v) => v.template_id === templateId);
    let updatedParents = 0;
    let syncedPackages = 0;

    if (ensureParentVisibility && targetRef && (shareConfig.shared_with_normal_users || shareConfig.shared_with_vendors)) {
      const cats = this.getCategories();
      let catsChanged = false;
      const nextCats = cats.map((c) => {
        if (c.id !== targetRef.category_id) return c;
        const needNormal = shareConfig.shared_with_normal_users === true && c.shared_with_normal_users === false;
        const needVendor = shareConfig.shared_with_vendors === true && c.shared_with_vendors === false;
        const needActive = !c.is_active;
        if (needNormal || needVendor || needActive) {
          catsChanged = true;
          updatedParents += 1;
          return {
            ...c,
            is_active: true,
            shared_with_guests: false,
            shared_with_normal_users: shareConfig.shared_with_normal_users ? true : c.shared_with_normal_users,
            shared_with_vendors: shareConfig.shared_with_vendors ? true : c.shared_with_vendors,
            updated_at: nowIso,
          };
        }
        return c;
      });
      if (catsChanged) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(nextCats));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('mae:categories-updated'));
          import('./firebaseSync')
            .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('categories', nextCats, auth.adminName))
            .catch(() => {});
        }
      }

      const subs = this.getSubcategories();
      let subsChanged = false;
      const nextSubs = subs.map((s) => {
        if (s.id !== targetRef.subcategory_id) return s;
        const needNormal = shareConfig.shared_with_normal_users === true && s.shared_with_normal_users === false;
        const needVendor = shareConfig.shared_with_vendors === true && s.shared_with_vendors === false;
        const needActive = !s.is_active;
        if (needNormal || needVendor || needActive) {
          subsChanged = true;
          updatedParents += 1;
          return {
            ...s,
            is_active: true,
            shared_with_guests: false,
            shared_with_normal_users: shareConfig.shared_with_normal_users ? true : s.shared_with_normal_users,
            shared_with_vendors: shareConfig.shared_with_vendors ? true : s.shared_with_vendors,
            updated_at: nowIso,
          };
        }
        return s;
      });
      if (subsChanged) {
        localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(nextSubs));
        if (typeof window !== 'undefined') {
          import('./firebaseSync')
            .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('subcategories', nextSubs, auth.adminName))
            .catch(() => {});
        }
      }
    }

    if (syncToActivePackages && targetRef && shareConfig.shared_with_vendors !== false) {
      const pkgs = this.getPackages();
      let pkgsChanged = false;
      const targetPkgFilter = shareConfig.allowed_package_ids;
      const nextPkgs = pkgs.map((p) => {
        if (!p.is_active) return p;
        const pkgExplicitList = Array.isArray(p.allowed_template_ids) && p.allowed_template_ids.length > 0;
        const matchesPkg = !targetPkgFilter || targetPkgFilter.length === 0 || targetPkgFilter.includes(p.id);
        if (pkgExplicitList && matchesPkg && !p.allowed_template_ids!.includes(templateId)) {
          pkgsChanged = true;
          syncedPackages += 1;
          return {
            ...p,
            allowed_template_ids: [...p.allowed_template_ids!, templateId],
            updated_at: nowIso,
          };
        }
        return p;
      });
      if (pkgsChanged) {
        localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
      }
    }

    if (idx < 0) {
      return { success: nextVersions.some((v) => v.template_id === templateId), updatedParents, syncedPackages };
    }

    templates[idx] = {
      ...templates[idx],
      ...cleanFields,
      created_by_admin: true,
      shared_with_guests: false,
      updated_at: nowIso,
    };
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('templates', templates, auth.adminName))
        .catch(() => {});
    }

    this.addAdminLog(
      auth.adminName,
      'UPDATE_TEMPLATE_SHARE',
      'TEMPLATE',
      `Updated share visibility for "${templates[idx].title}": Guests=${templates[idx].shared_with_guests}, Normal=${templates[idx].shared_with_normal_users}, Vendors=${templates[idx].shared_with_vendors}, ParentsSynced=${updatedParents}`
    );
    return { success: true, template: templates[idx], updatedParents, syncedPackages };
  },

  getVendorEffectivePermissions(vendor: User | null): {
    allow_pdf_download: boolean;
    allow_print: boolean;
    allow_saved_documents: boolean;
    export_allowed: boolean;
    allow_clause_library: boolean;
  } {
    if (!vendor || isAdminAccount(vendor)) {
      return {
        allow_pdf_download: true,
        allow_print: true,
        allow_saved_documents: true,
        export_allowed: true,
        allow_clause_library: true,
      };
    }
    const pkgStatus = this.getVendorPackageStatus(vendor);
    if (vendor.status !== 'active' || pkgStatus.status === 'expired' || pkgStatus.status === 'none') {
      return {
        allow_pdf_download: false,
        allow_print: false,
        allow_saved_documents: vendor.allow_saved_documents !== false,
        export_allowed: false,
        allow_clause_library: false,
      };
    }
    const pkg = this.getVendorActivePackage(vendor);
    return {
      allow_pdf_download: vendor.allow_pdf_download ?? pkg?.allow_pdf_download ?? true,
      allow_print: vendor.allow_print ?? pkg?.allow_print ?? true,
      allow_saved_documents: vendor.allow_saved_documents ?? pkg?.allow_saved_documents ?? true,
      export_allowed: vendor.export_allowed ?? pkg?.export_allowed ?? true,
      allow_clause_library: pkg?.allow_clause_library ?? true,
    };
  },

  canVendorAccessDocumentAction(
    vendor: User | null,
    action: 'draft' | 'pdf' | 'print' | 'saved_docs' | 'clause_library',
    templateId?: string
  ): { allowed: boolean; messageEn?: string; messageUr?: string } {
    if (!vendor) {
      return {
        allowed: false,
        messageEn: 'Authentication required.',
        messageUr: 'لاگ اِن ضروری ہے۔',
      };
    }
    if (isAdminAccount(vendor)) return { allowed: true };

    if (vendor.status !== 'active') {
      return {
        allowed: false,
        messageEn: `Account status is ${vendor.status.toUpperCase()}. Active status required.`,
        messageUr: 'آپ کا اکاؤنٹ فعال نہیں ہے۔',
      };
    }

    const pkgStatus = this.getVendorPackageStatus(vendor);
    if (action !== 'saved_docs' && (pkgStatus.status === 'expired' || pkgStatus.status === 'none')) {
      return {
        allowed: false,
        messageEn:
          pkgStatus.status === 'expired'
            ? 'Your package has expired. Please submit a renewal request to restore paid features.'
            : 'No active package assigned. Please request a package from administration.',
        messageUr:
          pkgStatus.status === 'expired'
            ? 'آپ کے پیکج کی میعاد ختم ہو چکی ہے۔ فیچرز بحال کرنے کے لیے تجدید (Renewal) کی درخواست بھیجیں۔'
            : 'آپ کا کوئی فعال پیکج موجود نہیں ہے۔',
      };
    }

    const perms = this.getVendorEffectivePermissions(vendor);
    const tpl = templateId ? this.getLegalTemplateById(templateId) : null;

    if (action === 'pdf' && (!perms.allow_pdf_download || tpl?.allow_pdf_download === false)) {
      return {
        allowed: false,
        messageEn: tpl?.allow_pdf_download === false ? 'PDF download is disabled for this deed template.' : 'PDF download is disabled for your current package.',
        messageUr: tpl?.allow_pdf_download === false ? 'اس دستاویز کے لیے پی ڈی ایف ڈاؤن لوڈ بند ہے۔' : 'آپ کے موجودہ پیکج میں پی ڈی ایف ڈاؤن لوڈ کی اجازت شامل نہیں ہے۔',
      };
    }
    if (action === 'print' && (!perms.allow_print || tpl?.allow_print === false)) {
      return {
        allowed: false,
        messageEn: tpl?.allow_print === false ? 'Printing is disabled for this deed template.' : 'Printing is disabled for your current package.',
        messageUr: tpl?.allow_print === false ? 'اس دستاویز کے لیے پرنٹنگ بند ہے۔' : 'آپ کے موجودہ پیکج میں پرنٹنگ کی اجازت شامل نہیں ہے۔',
      };
    }
    if (action === 'saved_docs' && (!perms.allow_saved_documents || tpl?.allow_saved_documents === false)) {
      return {
        allowed: false,
        messageEn: 'Saved documents archive is disabled for your current package or template.',
        messageUr: 'آپ کے موجودہ پیکج یا ٹیمپلیٹ میں محفوظ دستاویزات تک رسائی شامل نہیں ہے۔',
      };
    }
    if (action === 'clause_library' && !perms.allow_clause_library) {
      return {
        allowed: false,
        messageEn: 'Clause library is disabled for your current package.',
        messageUr: 'آپ کے موجودہ پیکج میں شقوں کی لائبریری شامل نہیں ہے۔',
      };
    }
    if (action === 'draft') {
      const draftCheck = this.canVendorDraft(vendor);
      if (!draftCheck.allowed) {
        return {
          allowed: false,
          messageEn: draftCheck.messageEn,
          messageUr: draftCheck.messageUr,
        };
      }
      if (templateId && !this.canVendorAccessTemplate(vendor, templateId)) {
        return {
          allowed: false,
          messageEn: 'This form template is not included in your active package.',
          messageUr: 'یہ قانونی فارم آپ کے موجودہ پیکج میں شامل نہیں ہے۔',
        };
      }
    }
    return { allowed: true };
  },

  getImportantLinks(): ImportantLink[] {
    const LEGACY_IDS = new Set(['link-1', 'link-2', 'link-3', 'link-4', 'land-estamp-punjab']);
    const MIGRATION_FLAG = 'mae_links_provincial_v3';
    const raw = localStorage.getItem(STORAGE_KEYS.LINKS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(DEFAULT_LINKS));
      localStorage.setItem(MIGRATION_FLAG, '1');
      return DEFAULT_LINKS;
    }
    try {
      const parsed: ImportantLink[] = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_LINKS;
      const cleaned = parsed.filter((l) => !LEGACY_IDS.has(l.id));
      const hasLegacyOrNeedsMigration =
        cleaned.length !== parsed.length || localStorage.getItem(MIGRATION_FLAG) !== '1';
      if (hasLegacyOrNeedsMigration) {
        const defaultIds = new Set(DEFAULT_LINKS.map((l) => l.id));
        const merged = [
          ...DEFAULT_LINKS,
          ...cleaned.filter((l) => !defaultIds.has(l.id)),
        ];
        localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(merged));
        localStorage.setItem(MIGRATION_FLAG, '1');
        return merged;
      }
      return cleaned;
    } catch {
      return DEFAULT_LINKS;
    }
  },

  getUsers(): User[] {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? JSON.parse(raw) : SEED_USERS;
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? JSON.parse(raw) : null;
  },

  setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  getNextVendorCode(users: User[]): string {
    const maxNum = users
      .filter((u) => u.role === 'vendor' && u.vendor_code)
      .reduce((acc, u) => {
        const match = (u.vendor_code || '').match(/\d+/);
        const num = match ? parseInt(match[0], 10) : 0;
        return Math.max(acc, Number.isNaN(num) ? 0 : num);
      }, 0);
    return `V${String(maxNum + 1).padStart(3, '0')}`;
  },

  registerVendor(data: {
    full_name: string;
    father_or_husband_name?: string;
    email: string;
    mobile: string;
    whatsapp_number?: string;
    business_name: string;
    address: string;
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
    affidavit?: UserAffidavitRecord;
    password?: string;
  }): { success: boolean; error?: string; user?: User } {
    const portalSettings = this.getSettings();
    const regCfg = portalSettings.registration;
    if (regCfg && regCfg.allow_public_registration === false) {
      return { success: false, error: 'REGISTRATION_DISABLED' };
    }
    if (regCfg?.require_address && !(data.address || '').trim()) {
      return { success: false, error: 'ADDRESS_REQUIRED' };
    }
    if (regCfg?.require_city && !(data.city || '').trim()) {
      return { success: false, error: 'CITY_REQUIRED' };
    }
    if (regCfg?.require_cnic && !(data.cnic || '').trim()) {
      return { success: false, error: 'CNIC_REQUIRED' };
    }

    const users = this.getUsers();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanMobile = normalizeMobile(data.mobile);

    if (regCfg?.prevent_duplicate_email_mobile !== false) {
      if (users.find((u) => u.email.trim().toLowerCase() === cleanEmail)) {
        return { success: false, error: 'EMAIL_ALREADY_EXISTS' };
      }
      if (cleanMobile && users.find((u) => normalizeMobile(u.mobile) === cleanMobile)) {
        return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
      }
    }

    const vendorCode = this.getNextVendorCode(users);
    const nowIso = new Date().toISOString();
    const initialStatus: VendorStatus =
      regCfg?.require_manual_approval === false && regCfg?.default_vendor_status === 'active'
        ? 'active'
        : 'pending';

    const newVendor: User = {
      id: `usr-vendor-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: data.email.trim(),
      full_name: data.full_name.trim(),
      father_or_husband_name: (data.father_or_husband_name || '').trim() || undefined,
      mobile: data.mobile.trim(),
      whatsapp_number: (data.whatsapp_number || '').trim() || undefined,
      business_name: data.business_name.trim(),
      address: (data.address || '').trim(),
      city: (data.city || '').trim() || undefined,
      tehsil: (data.tehsil || '').trim() || undefined,
      district: (data.district || '').trim() || undefined,
      province: (data.province || '').trim() || undefined,
      cnic: (data.cnic || '').trim() || undefined,
      professional_designation: (data.professional_designation || '').trim() || undefined,
      license_number: (data.license_number || '').trim() || undefined,
      court_or_tehsil_office: (data.court_or_tehsil_office || '').trim() || undefined,
      experience_years: (data.experience_years || '').trim() || undefined,
      specialization_areas: Array.isArray(data.specialization_areas) && data.specialization_areas.length > 0
        ? data.specialization_areas
        : undefined,
      affidavit: data.affidavit,
      role: 'vendor', // Strictly vendor role, cannot escalate to super_admin
      status: initialStatus,
      package_status: 'none',
      vendor_code: vendorCode,
      approved_at: initialStatus === 'active' ? nowIso : undefined,
      approved_by: initialStatus === 'active' ? 'Auto Approval Rule' : undefined,
      created_at: nowIso,
      updated_at: nowIso,
    };

    users.push(newVendor);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    this.addStatusHistory({
      vendor_id: newVendor.id,
      previous_status: 'pending',
      new_status: 'pending',
      reason: 'Self-registered by vendor; awaiting Admin approval.',
      changed_by: 'Vendor Self-Registration',
    });

    this.createNotification({
      recipient_role: 'admin',
      type: 'registration',
      title_en: `New Vendor Registration: ${newVendor.full_name}`,
      title_ur: `نئی وینڈر رجسٹریشن: ${newVendor.full_name}`,
      message_en: `${newVendor.business_name} (${newVendor.vendor_code}) registered on ${todayIsoDate()} with signed Halaf Nama and is awaiting approval.`,
      message_ur: `${newVendor.business_name} (${newVendor.vendor_code}) نے حلف نامہ سمیت رجسٹریشن کروائی ہے اور منظوری کے منتظر ہیں۔`,
      related_vendor_id: newVendor.id,
      dedupe_key: `reg-${newVendor.id}`,
    });

    this.addAdminLog(
      'System Security',
      'VENDOR_REGISTRATION',
      'USER',
      `New vendor registered: "${newVendor.full_name}" (${newVendor.business_name}, ${newVendor.email}, ${newVendor.mobile}) - Halaf Nama: ${newVendor.affidavit?.accepted ? 'SIGNED' : 'N/A'}`
    );

    return { success: true, user: newVendor };
  },

  registerNormalUser(data: {
    full_name: string;
    father_or_husband_name?: string;
    email: string;
    mobile: string;
    whatsapp_number?: string;
    cnic?: string;
    city?: string;
    tehsil?: string;
    district?: string;
    province?: string;
    address?: string;
    user_category?: string;
    occupation_or_organization?: string;
    intended_use?: string;
    affidavit?: UserAffidavitRecord;
    password?: string;
  }): { success: boolean; error?: string; user?: User } {
    const portalSettings = this.getSettings();
    const regCfg = portalSettings.registration;
    if (regCfg && regCfg.allow_public_registration === false) {
      return { success: false, error: 'REGISTRATION_DISABLED' };
    }
    const cleanName = (data.full_name || '').trim();
    const cleanEmail = (data.email || '').trim().toLowerCase();
    const cleanMobileRaw = (data.mobile || '').trim();
    const cleanMobile = normalizeMobile(cleanMobileRaw);
    if (!cleanName || !cleanEmail || !cleanMobileRaw) {
      return { success: false, error: 'INVALID_NORMAL_USER_INPUT' };
    }

    const users = this.getUsers();
    if (users.find((u) => u.email.trim().toLowerCase() === cleanEmail)) {
      return { success: false, error: 'EMAIL_ALREADY_EXISTS' };
    }
    if (cleanMobile && users.find((u) => normalizeMobile(u.mobile) === cleanMobile)) {
      return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
    }

    const nowIso = new Date().toISOString();
    const newNormalUser: User = {
      id: `usr-normal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: data.email.trim(),
      full_name: cleanName,
      father_or_husband_name: (data.father_or_husband_name || '').trim() || undefined,
      mobile: cleanMobileRaw,
      whatsapp_number: (data.whatsapp_number || '').trim() || undefined,
      cnic: (data.cnic || '').trim() || undefined,
      business_name: (data.occupation_or_organization || '').trim() || 'Normal User (Pay-Per-Transaction)',
      address: (data.address || '').trim() || undefined,
      city: (data.city || '').trim() || undefined,
      tehsil: (data.tehsil || '').trim() || undefined,
      district: (data.district || '').trim() || undefined,
      province: (data.province || '').trim() || undefined,
      user_category: (data.user_category || '').trim() || undefined,
      occupation_or_organization: (data.occupation_or_organization || '').trim() || undefined,
      intended_use: (data.intended_use || '').trim() || undefined,
      affidavit: data.affidavit,
      role: 'normal',
      status: 'active',
      package_status: 'none',
      created_at: nowIso,
      updated_at: nowIso,
    };

    users.push(newNormalUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    this.createNotification({
      recipient_role: 'admin',
      type: 'registration',
      title_en: `New Normal User Registered: ${newNormalUser.full_name}`,
      title_ur: `نیا نارمل یوزر رجسٹر ہوا: ${newNormalUser.full_name}`,
      message_en: `${newNormalUser.full_name} (${newNormalUser.mobile}) registered on Pay-Per-Transaction public account with signed Halaf Nama.`,
      message_ur: `${newNormalUser.full_name} (${newNormalUser.mobile}) نے حلف نامہ سمیت فی ٹرانزیکشن نارمل یوزر اکاؤنٹ بنایا ہے۔`,
      dedupe_key: `reg-normal-${newNormalUser.id}`,
    });

    this.addAdminLog(
      'System Security',
      'NORMAL_USER_REGISTRATION',
      'USER',
      `New normal user registered: "${newNormalUser.full_name}" (${newNormalUser.email}, ${newNormalUser.mobile}) - Halaf Nama: ${newNormalUser.affidavit?.accepted ? 'SIGNED' : 'N/A'}`
    );

    return { success: true, user: newNormalUser };
  },

  adminCreateVendor(
    data: {
      full_name: string;
      email: string;
      mobile: string;
      business_name: string;
      address?: string;
      city?: string;
      cnic?: string;
      password?: string;
      status?: 'pending' | 'active';
      package_id?: string;
      start_date?: string;
      duration_type?: DurationType;
      duration_days?: number;
      discount_amount?: number;
      paid_amount?: number;
      payment_method?: PaymentMethod;
      transaction_reference?: string;
      payment_status?: PaymentStatus;
      admin_notes?: string;
    },
    adminUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string; user?: User } {
    const adminName = typeof adminUser === 'string' ? adminUser : adminUser.full_name;
    const adminId = typeof adminUser === 'string' ? undefined : adminUser.id;
    const users = this.getUsers();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanMobile = normalizeMobile(data.mobile);

    if (users.find((u) => u.email.trim().toLowerCase() === cleanEmail)) {
      return { success: false, error: 'EMAIL_ALREADY_EXISTS' };
    }
    if (cleanMobile && users.find((u) => normalizeMobile(u.mobile) === cleanMobile)) {
      return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
    }

    const vendorCode = this.getNextVendorCode(users);
    const nowIso = new Date().toISOString();
    const initialStatus: VendorStatus = data.status === 'active' ? 'active' : 'pending';

    const newVendor: User = {
      id: `usr-vendor-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: data.email.trim(),
      full_name: data.full_name.trim(),
      mobile: data.mobile.trim(),
      business_name: data.business_name.trim(),
      address: (data.address || '').trim(),
      city: (data.city || '').trim() || undefined,
      cnic: (data.cnic || '').trim() || undefined,
      role: 'vendor',
      status: initialStatus,
      package_status: 'none',
      vendor_code: vendorCode,
      admin_notes: data.admin_notes,
      approved_at: initialStatus === 'active' ? nowIso : undefined,
      approved_by: initialStatus === 'active' ? adminName : undefined,
      created_at: nowIso,
      updated_at: nowIso,
    };

    users.push(newVendor);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    this.addStatusHistory({
      vendor_id: newVendor.id,
      previous_status: initialStatus,
      new_status: initialStatus,
      reason: `Created directly by Admin (${adminName}).`,
      changed_by: adminName,
      changed_by_id: adminId,
    });

    this.addAdminLog(
      adminName,
      'ADMIN_CREATE_VENDOR',
      'USER',
      `Admin created vendor "${newVendor.full_name}" (${newVendor.vendor_code}, ${newVendor.email}) with status ${initialStatus.toUpperCase()}`
    );

    if (data.package_id) {
      const assignRes = this.assignPackageToVendor(
        newVendor.id,
        data.package_id,
        {
          startDate: data.start_date || todayIsoDate(),
          durationType: data.duration_type,
          durationDays: data.duration_days,
          discountAmount: data.discount_amount || 0,
          paidAmount: data.paid_amount || 0,
          paymentMethod: data.payment_method || 'Cash',
          transactionReference: data.transaction_reference,
          paymentStatus: data.payment_status || 'Pending',
          adminNotes: data.admin_notes,
          activateVendor: initialStatus === 'active',
        },
        adminName
      );
      if (assignRes.user) {
        return { success: true, user: assignRes.user };
      }
    }

    return { success: true, user: newVendor };
  },

  adminCreateNormalUser(
    data: {
      full_name: string;
      email: string;
      mobile: string;
      business_name?: string;
      address?: string;
      city?: string;
      cnic?: string;
      status?: 'active' | 'deactivated';
      admin_notes?: string;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string; user?: User } {
    const adminName = typeof actingUser === 'string' ? actingUser : actingUser.full_name;
    const users = this.getUsers();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanMobile = normalizeMobile(data.mobile);

    if (users.find((u) => u.email.trim().toLowerCase() === cleanEmail)) {
      return { success: false, error: 'EMAIL_ALREADY_EXISTS' };
    }
    if (cleanMobile && users.find((u) => normalizeMobile(u.mobile) === cleanMobile)) {
      return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
    }

    const nowIso = new Date().toISOString();
    const status: VendorStatus = data.status === 'deactivated' ? 'deactivated' : 'active';
    const newNormal: User = {
      id: `usr-normal-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      email: data.email.trim(),
      full_name: data.full_name.trim(),
      mobile: data.mobile.trim(),
      business_name: (data.business_name || data.full_name).trim(),
      address: (data.address || '').trim(),
      city: (data.city || '').trim() || undefined,
      cnic: (data.cnic || '').trim() || undefined,
      role: 'normal',
      status,
      is_active: status === 'active',
      package_status: 'none',
      admin_notes: data.admin_notes,
      created_at: nowIso,
      updated_at: nowIso,
    };

    users.push(newNormal);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.addAdminLog(
      adminName,
      'ADMIN_CREATE_NORMAL_USER',
      'USER',
      `Admin created normal user "${newNormal.full_name}" (${newNormal.email}) with status ${status.toUpperCase()}`
    );
    return { success: true, user: newNormal };
  },

  deletePortalUser(
    userId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string } {
    const authCheck = resolveActingAdmin(actingUser, 'vendors', true);
    if (!authCheck.ok) return { success: false, error: authCheck.error };

    const protectedIds = new Set<string>([
      OWNER_ACCOUNT_IDS.admin,
      OWNER_ACCOUNT_IDS.vendor,
      OWNER_ACCOUNT_IDS.user,
    ]);
    if (protectedIds.has(userId)) {
      return { success: false, error: 'CANNOT_DELETE_PROTECTED_ACCOUNT' };
    }
    if (typeof actingUser !== 'string' && actingUser.id === userId) {
      return { success: false, error: 'CANNOT_DELETE_SELF' };
    }

    const users = this.getUsers();
    const target = users.find((u) => u.id === userId);
    if (!target) return { success: false, error: 'USER_NOT_FOUND' };
    if (target.email.trim().toLowerCase() === 'mujahidayub24@gmail.com') {
      return { success: false, error: 'CANNOT_DELETE_PROTECTED_ACCOUNT' };
    }

    const remaining = users.filter((u) => u.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(remaining));

    const cur = this.getCurrentUser();
    if (cur && cur.id === userId) {
      this.setCurrentUser(null);
    }

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.deleteUserProfile(target.id))
        .catch(() => {});
    }

    this.addAdminLog(
      authCheck.adminName,
      'DELETE_PORTAL_USER',
      'USER',
      `Deleted ${target.role} account "${target.full_name}" (${target.email}${target.vendor_code ? `, ${target.vendor_code}` : ''})`
    );
    return { success: true };
  },

  approveServerPackageBooking(
    booking: {
      id: string;
      packageId: string;
      packageName: string;
      pricePkr: number;
      durationDays: number;
      maxDocuments: number;
      paymentMethod: string;
      transactionReference?: string;
      notes?: string;
      userId: string;
      userName: string;
      userEmail: string;
      userRole: string;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; user?: User } {
    const adminName = typeof actingUser === 'string' ? actingUser : actingUser.full_name;
    const users = this.getUsers();
    const cleanEmail = booking.userEmail.trim().toLowerCase();
    let idx = users.findIndex(
      (u) => u.id === booking.userId || u.email.trim().toLowerCase() === cleanEmail
    );

    if (idx < 0) {
      const vendorCode = this.getNextVendorCode(users);
      const nowIso = new Date().toISOString();
      const created: User = {
        id: booking.userId || `usr-vendor-${Date.now()}`,
        email: cleanEmail,
        full_name: booking.userName || cleanEmail,
        mobile: '',
        business_name: booking.userName || 'Portal Subscriber',
        address: '',
        role: 'vendor',
        status: 'active',
        is_active: true,
        vendor_code: vendorCode,
        package_status: 'active',
        created_at: nowIso,
        updated_at: nowIso,
      };
      users.push(created);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      idx = users.length - 1;
    } else if (users[idx].role === 'normal') {
      users[idx] = {
        ...users[idx],
        role: 'vendor',
        status: 'active',
        is_active: true,
        vendor_code: users[idx].vendor_code || this.getNextVendorCode(users),
        updated_at: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }

    const target = users[idx];
    const normalizedMethodMap: Record<string, PaymentMethod> = {
      'Bank Transfer': 'Bank Transfer',
      JazzCash: 'JazzCash',
      Easypaisa: 'Easypaisa',
      EasyPaisa: 'Easypaisa',
      Cash: 'Cash',
      Online: 'Online',
      'Online Checkout': 'Online',
      Cheque: 'Cheque',
      Other: 'Other',
    };
    const method: PaymentMethod =
      (booking.paymentMethod && normalizedMethodMap[booking.paymentMethod]) || 'Bank Transfer';

    const assigned = this.assignPackageToVendor(
      target.id,
      booking.packageId,
      {
        durationDays: booking.durationDays,
        maxDocs: booking.maxDocuments,
        paidAmount: booking.pricePkr,
        paymentMethod: method,
        transactionReference: booking.transactionReference || booking.id,
        paymentStatus: 'Paid',
        actionType: 'assignment',
        activateVendor: true,
        adminNotes: `Approved server package booking ${booking.id}${booking.notes ? ` (${booking.notes})` : ''}`,
      },
      adminName
    );
    return { success: Boolean(assigned.success), user: assigned.user || target };
  },

  updateVendorOwnProfile(
    vendorId: string,
    updates: {
      full_name?: string;
      mobile?: string;
      business_name?: string;
      address?: string;
      city?: string;
      cnic?: string;
      new_password?: string;
    }
  ): { success: boolean; error?: string; user?: User } {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === vendorId && u.role === 'vendor');
    if (idx < 0) {
      return { success: false, error: 'VENDOR_NOT_FOUND' };
    }

    const current = users[idx];
    if (updates.mobile) {
      const norm = normalizeMobile(updates.mobile);
      const conflict = users.find((u) => u.id !== vendorId && normalizeMobile(u.mobile) === norm);
      if (conflict) {
        return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
      }
    }

    // Strict field whitelist: vendor CANNOT modify status, role, package_id, vendor_code, quota, or permissions
    const updated: User = {
      ...current,
      full_name: updates.full_name !== undefined ? updates.full_name.trim() : current.full_name,
      mobile: updates.mobile !== undefined ? updates.mobile.trim() : current.mobile,
      business_name: updates.business_name !== undefined ? updates.business_name.trim() : current.business_name,
      address: updates.address !== undefined ? updates.address.trim() : current.address,
      city: updates.city !== undefined ? updates.city.trim() : current.city,
      cnic: updates.cnic !== undefined ? updates.cnic.trim() : current.cnic,
      updated_at: new Date().toISOString(),
    };

    users[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    const cur = this.getCurrentUser();
    if (cur && cur.id === vendorId) {
      this.setCurrentUser(updated);
    }

    this.addAdminLog(
      updated.full_name,
      'VENDOR_PROFILE_UPDATE',
      'USER',
      `Vendor ${updated.full_name} (${updated.vendor_code || updated.email}) updated their contact profile.`
    );

    return { success: true, user: updated };
  },

  updateVendorVerificationProfile(
    vendorId: string,
    payload: {
      full_name?: string;
      full_name_ur?: string;
      father_or_husband_name?: string;
      cnic?: string;
      mobile?: string;
      alternate_mobile?: string;
      whatsapp_number?: string;
      email?: string;
      permanent_address?: string;
      current_address?: string;
      address?: string;
      province?: string;
      district?: string;
      tehsil?: string;
      city?: string;
      business_name?: string;
      professional_designation?: string;
      license_number?: string;
      court_or_tehsil_office?: string;
      experience_years?: string;
      specialization_areas?: string[];
      affidavit?: UserAffidavitRecord;
      verification_profile?: Partial<VendorVerificationProfile>;
    }
  ): { success: boolean; error?: string; user?: User; gpsChanged?: boolean } {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === vendorId);
    if (idx < 0) return { success: false, error: 'VENDOR_NOT_FOUND' };

    const current = users[idx];
    const nowIso = new Date().toISOString();
    const prevVp = current.verification_profile || {};
    const incomingVp = payload.verification_profile || {};

    // Check if GPS location changed after an existing saved GPS coordinate
    let gpsChanged = false;
    let nextGps = incomingVp.gps_location ?? prevVp.gps_location;
    if (prevVp.gps_location && incomingVp.gps_location) {
      const latDiff = Math.abs(prevVp.gps_location.latitude - incomingVp.gps_location.latitude);
      const lngDiff = Math.abs(prevVp.gps_location.longitude - incomingVp.gps_location.longitude);
      if (latDiff > 0.0004 || lngDiff > 0.0004) {
        gpsChanged = true;
        const prevHistory = prevVp.gps_location.previous_locations || [];
        nextGps = {
          ...incomingVp.gps_location,
          reverification_required: true,
          previous_locations: [
            ...prevHistory.slice(-9),
            {
              latitude: prevVp.gps_location.latitude,
              longitude: prevVp.gps_location.longitude,
              changed_at: nowIso,
            },
          ],
        };
      }
    }

    const mergedVp: VendorVerificationProfile = {
      ...prevVp,
      ...incomingVp,
      ...(nextGps ? { gps_location: nextGps } : {}),
      additional_proof_request: prevVp.additional_proof_request
        ? { ...prevVp.additional_proof_request, resolved: true }
        : undefined,
      reverification_request: prevVp.reverification_request
        ? { ...prevVp.reverification_request, resolved: true }
        : undefined,
    };

    const nextVerificationStatus: VendorVerificationStatus = gpsChanged
      ? 'under_review'
      : current.verification_status === 'documents_required'
      ? 'under_review'
      : current.verification_status || (current.status === 'active' ? 'approved' : 'pending');

    mergedVp.verification_status = nextVerificationStatus;

    const updated: User = {
      ...current,
      full_name: payload.full_name !== undefined ? payload.full_name.trim() : current.full_name,
      full_name_ur: payload.full_name_ur !== undefined ? payload.full_name_ur.trim() || undefined : current.full_name_ur,
      father_or_husband_name:
        payload.father_or_husband_name !== undefined
          ? payload.father_or_husband_name.trim() || undefined
          : current.father_or_husband_name,
      cnic: payload.cnic !== undefined ? payload.cnic.trim() || undefined : current.cnic,
      mobile: payload.mobile !== undefined ? payload.mobile.trim() : current.mobile,
      alternate_mobile:
        payload.alternate_mobile !== undefined ? payload.alternate_mobile.trim() || undefined : current.alternate_mobile,
      whatsapp_number:
        payload.whatsapp_number !== undefined ? payload.whatsapp_number.trim() || undefined : current.whatsapp_number,
      permanent_address:
        payload.permanent_address !== undefined ? payload.permanent_address.trim() || undefined : current.permanent_address,
      current_address:
        payload.current_address !== undefined ? payload.current_address.trim() || undefined : current.current_address,
      address: payload.address !== undefined ? payload.address.trim() || undefined : current.address,
      province: payload.province !== undefined ? payload.province.trim() || undefined : current.province,
      district: payload.district !== undefined ? payload.district.trim() || undefined : current.district,
      tehsil: payload.tehsil !== undefined ? payload.tehsil.trim() || undefined : current.tehsil,
      city: payload.city !== undefined ? payload.city.trim() || undefined : current.city,
      business_name: payload.business_name !== undefined ? payload.business_name.trim() : current.business_name,
      professional_designation:
        payload.professional_designation !== undefined
          ? payload.professional_designation.trim() || undefined
          : current.professional_designation,
      license_number:
        payload.license_number !== undefined ? payload.license_number.trim() || undefined : current.license_number,
      court_or_tehsil_office:
        payload.court_or_tehsil_office !== undefined
          ? payload.court_or_tehsil_office.trim() || undefined
          : current.court_or_tehsil_office,
      experience_years:
        payload.experience_years !== undefined ? payload.experience_years.trim() || undefined : current.experience_years,
      specialization_areas: payload.specialization_areas ?? current.specialization_areas,
      affidavit: payload.affidavit ?? current.affidavit,
      verification_status: nextVerificationStatus,
      verification_profile: mergedVp,
      updated_at: nowIso,
    };

    users[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    const cur = this.getCurrentUser();
    if (cur && cur.id === vendorId) {
      this.setCurrentUser(updated);
    }

    if (gpsChanged) {
      this.createNotification({
        recipient_role: 'admin',
        type: 'status_change',
        title_en: `GPS Re-Verification Required: ${updated.vendor_code || updated.full_name}`,
        title_ur: `GPS مقام کی دوبارہ تصدیق درکار: ${updated.vendor_code || updated.full_name}`,
        message_en: `Vendor ${updated.full_name} updated their office GPS coordinates. Re-verification is required.`,
        message_ur: `وینڈر ${updated.full_name} نے دفتر کا GPS مقام تبدیل کیا ہے۔ دوبارہ تصدیق درکار ہے۔`,
        related_vendor_id: vendorId,
      });
    }

    this.addAdminLog(
      updated.full_name,
      'VENDOR_KYC_PROFILE_UPDATED',
      'USER',
      `Vendor ${updated.full_name} (${updated.vendor_code || updated.email}) updated verification dossier${gpsChanged ? ' (GPS changed — re-verification flagged)' : ''}.`
    );

    return { success: true, user: updated, gpsChanged };
  },

  updateVendorVerificationDecision(
    vendorId: string,
    decision: {
      verification_status: VendorVerificationStatus;
      reason?: string;
      issue_verified_badge?: boolean;
      additional_proof_message?: string;
      reverification_reason?: string;
      investigation_flag?: boolean;
      investigation_notes?: string;
      assign_vendor_code?: string;
    },
    adminName = 'Super Admin',
    adminId?: string
  ): { success: boolean; user?: User; error?: string } {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === vendorId);
    if (idx < 0) return { success: false, error: 'VENDOR_NOT_FOUND' };

    const nowIso = new Date().toISOString();
    const u = { ...users[idx] };
    const prevLegacyStatus = u.status;
    const prevVerificationStatus: VendorVerificationStatus =
      u.verification_status ||
      (u.status === 'active'
        ? 'approved'
        : u.status === 'rejected'
        ? 'rejected'
        : u.status === 'suspended'
        ? 'suspended'
        : u.status === 'deactivated'
        ? 'blocked'
        : 'pending');

    const mapToLegacy = (vs: VendorVerificationStatus): VendorStatus => {
      if (vs === 'approved') return 'active';
      if (vs === 'rejected') return 'rejected';
      if (vs === 'suspended') return 'suspended';
      if (vs === 'blocked') return 'deactivated';
      return 'pending';
    };

    const nextLegacy = mapToLegacy(decision.verification_status);
    const prevVp = u.verification_profile || {};

    const nextVp: VendorVerificationProfile = {
      ...prevVp,
      verification_status: decision.verification_status,
      verified_badge:
        decision.issue_verified_badge !== undefined
          ? decision.issue_verified_badge
          : decision.verification_status === 'approved'
          ? true
          : decision.verification_status === 'rejected' ||
            decision.verification_status === 'suspended' ||
            decision.verification_status === 'blocked'
          ? false
          : prevVp.verified_badge,
      verified_at: decision.verification_status === 'approved' ? nowIso : prevVp.verified_at,
      verified_by: decision.verification_status === 'approved' ? adminName : prevVp.verified_by,
      rejection_reason:
        decision.verification_status === 'rejected'
          ? (decision.reason || prevVp.rejection_reason || 'Rejected by administration').trim()
          : prevVp.rejection_reason,
      additional_proof_request: decision.additional_proof_message?.trim()
        ? {
            requested_at: nowIso,
            requested_by: adminName,
            message: decision.additional_proof_message.trim(),
            resolved: false,
          }
        : prevVp.additional_proof_request,
      reverification_request: decision.reverification_reason?.trim()
        ? {
            requested_at: nowIso,
            requested_by: adminName,
            reason: decision.reverification_reason.trim(),
            resolved: false,
          }
        : prevVp.reverification_request,
      investigation_flag:
        decision.investigation_flag !== undefined ? decision.investigation_flag : prevVp.investigation_flag,
      investigation_notes:
        decision.investigation_notes !== undefined
          ? decision.investigation_notes.trim() || undefined
          : prevVp.investigation_notes,
      gps_location:
        prevVp.gps_location && decision.verification_status === 'approved'
          ? { ...prevVp.gps_location, reverification_required: false }
          : prevVp.gps_location,
    };

    u.status = nextLegacy;
    u.verification_status = decision.verification_status;
    u.verified_badge = Boolean(nextVp.verified_badge);
    u.verification_profile = nextVp;
    if (decision.assign_vendor_code?.trim()) {
      u.vendor_code = decision.assign_vendor_code.trim().toUpperCase();
    } else if (!u.vendor_code && u.role === 'vendor' && decision.verification_status === 'approved') {
      u.vendor_code = this.getNextVendorCode(users);
    }
    if (decision.reason?.trim()) {
      u.status_reason = decision.reason.trim();
    }
    if (nextLegacy === 'active') {
      u.approved_at = u.approved_at || nowIso;
      u.approved_by = u.approved_by || adminName;
      if (prevLegacyStatus !== 'active') u.restored_at = nowIso;
    } else if (nextLegacy === 'suspended') {
      u.suspended_at = nowIso;
    } else if (nextLegacy === 'deactivated') {
      u.deactivated_at = nowIso;
    } else if (nextLegacy === 'rejected') {
      u.rejected_at = nowIso;
    }
    u.updated_at = nowIso;

    users[idx] = u;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    const cur = this.getCurrentUser();
    if (cur && cur.id === vendorId) {
      if (u.status === 'active') {
        this.setCurrentUser(u);
      } else {
        this.setCurrentUser(null);
      }
    }

    this.addStatusHistory({
      vendor_id: vendorId,
      previous_status: prevLegacyStatus,
      new_status: nextLegacy,
      previous_verification_status: prevVerificationStatus,
      new_verification_status: decision.verification_status,
      reason:
        decision.reason?.trim() ||
        decision.additional_proof_message?.trim() ||
        decision.reverification_reason?.trim() ||
        `Verification status updated to ${decision.verification_status}`,
      changed_by: adminName,
      changed_by_id: adminId,
    });

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: vendorId,
      type: decision.verification_status === 'approved' ? 'approval' : 'status_change',
      title_en: `Verification Status: ${decision.verification_status.replace(/_/g, ' ').toUpperCase()}`,
      title_ur: `تصدیقی اسٹیٹس اپ ڈیٹ: ${decision.verification_status.replace(/_/g, ' ').toUpperCase()}`,
      message_en:
        decision.additional_proof_message?.trim() ||
        decision.reverification_reason?.trim() ||
        decision.reason?.trim() ||
        `Your verification status is now ${decision.verification_status.replace(/_/g, ' ').toUpperCase()}.`,
      message_ur:
        decision.additional_proof_message?.trim() ||
        decision.reverification_reason?.trim() ||
        decision.reason?.trim() ||
        `آپ کے اکاؤنٹ کا تصدیقی اسٹیٹس اب ${decision.verification_status.replace(/_/g, ' ').toUpperCase()} ہے۔`,
      related_vendor_id: vendorId,
    });

    this.addAdminLog(
      adminName,
      `VENDOR_VERIFICATION_${decision.verification_status.toUpperCase()}`,
      'USER',
      `Vendor ${u.full_name} (${u.vendor_code || u.email}) verification updated: ${prevVerificationStatus} -> ${decision.verification_status}.${decision.reason ? ` Reason: ${decision.reason}` : ''}`
    );

    return { success: true, user: u };
  },

  // Vendor Complaints & Fraud Reporting (Requirement #11)
  getVendorComplaints(): VendorComplaintRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VENDOR_COMPLAINTS);
      const list = raw ? (JSON.parse(raw) as VendorComplaintRecord[]) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  },

  saveVendorComplaints(items: VendorComplaintRecord[]): void {
    localStorage.setItem(STORAGE_KEYS.VENDOR_COMPLAINTS, JSON.stringify(items.slice(0, 500)));
  },

  submitVendorComplaint(payload: {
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
  }): VendorComplaintRecord {
    const nowIso = new Date().toISOString();
    const datePart = nowIso.slice(0, 10).replace(/-/g, '');
    const randPart = String(Math.floor(1000 + Math.random() * 9000));
    const record: VendorComplaintRecord = {
      id: `cmp-${Date.now()}-${randPart}`,
      reference_no: `CMP-${datePart}-${randPart}`,
      vendor_id: payload.vendor_id,
      vendor_code: payload.vendor_code?.trim() || undefined,
      vendor_name: payload.vendor_name.trim(),
      category: payload.category,
      complainant_name: payload.complainant_name.trim(),
      complainant_mobile: payload.complainant_mobile.trim(),
      complainant_email: payload.complainant_email?.trim() || undefined,
      document_serial_no: payload.document_serial_no?.trim() || undefined,
      description: payload.description.trim(),
      evidence_name: payload.evidence_name || undefined,
      evidence_data: payload.evidence_data || undefined,
      status: 'new',
      created_at: nowIso,
      updated_at: nowIso,
    };

    const existing = this.getVendorComplaints();
    this.saveVendorComplaints([record, ...existing]);

    this.createNotification({
      recipient_role: 'admin',
      type: 'status_change',
      title_en: `New Vendor Fraud/Complaint Report (${record.reference_no})`,
      title_ur: `وینڈر کے خلاف نئی شکایت (${record.reference_no})`,
      message_en: `Complaint filed against ${record.vendor_name} (${record.vendor_code || 'N/A'}) for ${record.category.replace(/_/g, ' ')}.`,
      message_ur: `${record.vendor_name} کے خلاف نئی شکایت درج کی گئی ہے۔ حوالہ نمبر: ${record.reference_no}`,
      related_vendor_id: record.vendor_id,
    });

    this.addAdminLog(
      record.complainant_name,
      'VENDOR_COMPLAINT_FILED',
      'SECURITY',
      `Complaint ${record.reference_no} filed against ${record.vendor_name} (${record.vendor_code || 'N/A'}) — Category: ${record.category}.`
    );

    return record;
  },

  updateVendorComplaint(
    complaintId: string,
    updates: {
      status?: VendorComplaintStatus;
      admin_investigation_notes?: string;
      action_taken?: string;
    },
    adminName = 'Super Admin'
  ): VendorComplaintRecord | null {
    const list = this.getVendorComplaints();
    const idx = list.findIndex((c) => c.id === complaintId);
    if (idx < 0) return null;

    const updated: VendorComplaintRecord = {
      ...list[idx],
      status: updates.status ?? list[idx].status,
      admin_investigation_notes:
        updates.admin_investigation_notes !== undefined
          ? updates.admin_investigation_notes
          : list[idx].admin_investigation_notes,
      action_taken: updates.action_taken !== undefined ? updates.action_taken : list[idx].action_taken,
      reviewed_by: adminName,
      updated_at: new Date().toISOString(),
    };

    list[idx] = updated;
    this.saveVendorComplaints(list);

    this.addAdminLog(
      adminName,
      'VENDOR_COMPLAINT_UPDATED',
      'SECURITY',
      `Complaint ${updated.reference_no} updated to ${updated.status.toUpperCase()} by ${adminName}.`
    );

    return updated;
  },

  // Public-Safe Vendor List (STRICT PII Isolation: NEVER exposes CNIC, CNIC images, or private residential addresses)
  getPublicSafeVendors(): Array<{
    id: string;
    vendor_code?: string;
    full_name: string;
    full_name_ur?: string;
    business_name: string;
    city?: string;
    district?: string;
    verified_badge: boolean;
  }> {
    return this.getUsers()
      .filter((u) => u.role === 'vendor' && u.status === 'active')
      .map((u) => ({
        id: u.id,
        vendor_code: u.vendor_code,
        full_name: u.full_name,
        full_name_ur: u.full_name_ur,
        business_name: u.business_name,
        city: u.city,
        district: u.district,
        verified_badge: Boolean(u.verified_badge || u.verification_profile?.verified_badge),
      }));
  },

  getLoginAttempts(): Record<string, { count: number; lockedUntil?: string; lastAttemptAt: string }> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LOGIN_ATTEMPTS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  },

  resetLoginLockout(email: string, actingUser?: User | string): { success: boolean; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'settings', true);
    if (!auth.ok) return { success: false, error: auth.error };
    const cleanEmail = email.trim().toLowerCase();
    const attempts = this.getLoginAttempts();
    delete attempts[cleanEmail];
    localStorage.setItem(STORAGE_KEYS.LOGIN_ATTEMPTS, JSON.stringify(attempts));
    this.addAdminLog(auth.adminName, 'RESET_LOGIN_LOCKOUT', 'SECURITY', `Cleared login lockout for ${cleanEmail}`);
    return { success: true };
  },

  authenticate(
    email: string,
    _password?: string
  ): { success: boolean; error?: string; user?: User; lockedUntil?: string } {
    const cleanEmail = email.trim().toLowerCase();
    const attempts = this.getLoginAttempts();
    const attemptRec = attempts[cleanEmail];
    if (attemptRec?.lockedUntil && new Date(attemptRec.lockedUntil) > new Date()) {
      return { success: false, error: 'ACCOUNT_LOCKED', lockedUntil: attemptRec.lockedUntil };
    }
    return { success: false, error: 'FIREBASE_AUTH_REQUIRED' };
  },

  authenticateWithBiometricCredential(
    userId: string
  ): { success: boolean; error?: string; user?: User } {
    const users = this.getUsers();
    const userIdx = users.findIndex((u) => u.id === userId);
    if (userIdx < 0) {
      return { success: false, error: 'USER_NOT_FOUND' };
    }
    const user = users[userIdx];

    if (isAdminAccount(user) && user.is_active === false) {
      return { success: false, error: 'ACCOUNT_DEACTIVATED', user };
    }

    if (user.role === 'vendor') {
      if (user.status === 'pending') {
        return { success: false, error: 'PENDING_APPROVAL', user };
      }
      if (user.status === 'suspended') {
        return { success: false, error: 'ACCOUNT_SUSPENDED', user };
      }
      if (user.status === 'deactivated') {
        return { success: false, error: 'ACCOUNT_DEACTIVATED', user };
      }
      if (user.status === 'rejected') {
        return { success: false, error: 'ACCOUNT_REJECTED', user };
      }
    }

    const updatedUser: User = { ...user, last_login_at: new Date().toISOString() };
    users[userIdx] = updatedUser;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.setCurrentUser(updatedUser);
    return { success: true, user: updatedUser };
  },

  getVendorStatusHistory(vendorId?: string): VendorStatusHistoryEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATUS_HISTORY);
      const list: VendorStatusHistoryEntry[] = raw ? JSON.parse(raw) : [];
      return vendorId ? list.filter((e) => e.vendor_id === vendorId) : list;
    } catch {
      return [];
    }
  },

  addStatusHistory(entry: Omit<VendorStatusHistoryEntry, 'id' | 'changed_at'>): VendorStatusHistoryEntry {
    const list = this.getVendorStatusHistory();
    const item: VendorStatusHistoryEntry = {
      ...entry,
      id: `st-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      changed_at: new Date().toISOString(),
    };
    list.unshift(item);
    localStorage.setItem(STORAGE_KEYS.STATUS_HISTORY, JSON.stringify(list));
    return item;
  },

  changeVendorAccountStatus(
    userId: string,
    newStatus: VendorStatus,
    reason = '',
    adminName = 'Super Admin',
    adminId?: string
  ): { success: boolean; user?: User; error?: string } {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx < 0) return { success: false, error: 'VENDOR_NOT_FOUND' };

    const u = { ...users[idx] };
    const previousStatus = u.status;
    const nowIso = new Date().toISOString();

    u.status = newStatus;
    u.verification_status =
      newStatus === 'active'
        ? 'approved'
        : newStatus === 'rejected'
        ? 'rejected'
        : newStatus === 'suspended'
        ? 'suspended'
        : newStatus === 'deactivated'
        ? u.verification_status === 'blocked'
          ? 'blocked'
          : 'blocked'
        : u.verification_status && ['new', 'pending', 'under_review', 'documents_required'].includes(u.verification_status)
        ? u.verification_status
        : 'pending';
    if (u.verification_profile) {
      u.verification_profile = {
        ...u.verification_profile,
        verification_status: u.verification_status,
        verified_badge: newStatus === 'active' ? (u.verification_profile.verified_badge ?? true) : false,
      };
    }
    u.verified_badge = newStatus === 'active' ? (u.verified_badge ?? true) : false;
    u.status_reason = reason.trim() || u.status_reason;
    u.updated_at = nowIso;

    if (newStatus === 'active') {
      if (!u.approved_at) {
        u.approved_at = nowIso;
        u.approved_by = adminName;
      }
      if (previousStatus === 'suspended' || previousStatus === 'deactivated' || previousStatus === 'rejected') {
        u.restored_at = nowIso;
      }
    } else if (newStatus === 'suspended') {
      u.suspended_at = nowIso;
    } else if (newStatus === 'deactivated') {
      u.deactivated_at = nowIso;
    } else if (newStatus === 'rejected') {
      u.rejected_at = nowIso;
    }

    users[idx] = u;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // If deactivated or suspended while logged in, update/clear session appropriately
    const cur = this.getCurrentUser();
    if (cur && cur.id === userId) {
      if (newStatus === 'active') {
        this.setCurrentUser(u);
      } else {
        this.setCurrentUser(null);
      }
    }

    this.addStatusHistory({
      vendor_id: userId,
      previous_status: previousStatus,
      new_status: newStatus,
      reason: reason.trim() || `Status changed from ${previousStatus} to ${newStatus}`,
      changed_by: adminName,
      changed_by_id: adminId,
    });

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: userId,
      type: newStatus === 'active' && previousStatus === 'pending' ? 'approval' : 'status_change',
      title_en: `Account Status Updated: ${newStatus.toUpperCase()}`,
      title_ur: `اکاؤنٹ اسٹیٹس تبدیل: ${newStatus.toUpperCase()}`,
      message_en: `Your vendor account status changed from ${previousStatus.toUpperCase()} to ${newStatus.toUpperCase()}.${reason ? ` Reason: ${reason}` : ''}`,
      message_ur: `آپ کے وینڈر اکاؤنٹ کا اسٹیٹس ${previousStatus.toUpperCase()} سے ${newStatus.toUpperCase()} کر دیا گیا ہے۔${reason ? ` وجہ: ${reason}` : ''}`,
      related_vendor_id: userId,
    });

    this.addAdminLog(
      adminName,
      `VENDOR_${newStatus.toUpperCase()}`,
      'USER',
      `Vendor ${u.full_name} (${u.vendor_code || u.email}) status changed ${previousStatus.toUpperCase()} -> ${newStatus.toUpperCase()}.${reason ? ` Reason: ${reason}` : ''}`
    );

    return { success: true, user: u };
  },

  activateVendor(userId: string, reason = 'Approved and activated by Admin', adminName = 'Super Admin') {
    return this.changeVendorAccountStatus(userId, 'active', reason, adminName);
  },

  deactivateVendor(userId: string, reason = 'Deactivated by Admin', adminName = 'Super Admin') {
    return this.changeVendorAccountStatus(userId, 'deactivated', reason, adminName);
  },

  suspendVendor(userId: string, reason = 'Suspended by Admin', adminName = 'Super Admin') {
    return this.changeVendorAccountStatus(userId, 'suspended', reason, adminName);
  },

  restoreVendor(userId: string, reason = 'Account restored by Admin', adminName = 'Super Admin') {
    return this.changeVendorAccountStatus(userId, 'active', reason, adminName);
  },

  updateVendorStatus(
    userId: string,
    status: VendorStatus,
    packageId?: string,
    adminName = 'Super Admin',
    reason = ''
  ) {
    const res = this.changeVendorAccountStatus(userId, status, reason, adminName);
    if (packageId && res.success) {
      this.assignPackageToVendor(
        userId,
        packageId,
        { activateVendor: status === 'active' },
        adminName
      );
    }
    return res;
  },

  updateVendorDetails(
    userId: string,
    updates: Partial<User>,
    adminName = 'Super Admin'
  ): { success: boolean; user?: User; error?: string } {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx < 0) return { success: false, error: 'VENDOR_NOT_FOUND' };

    if (updates.email) {
      const cleanEmail = updates.email.trim().toLowerCase();
      if (users.find((x) => x.id !== userId && x.email.trim().toLowerCase() === cleanEmail)) {
        return { success: false, error: 'EMAIL_ALREADY_EXISTS' };
      }
    }
    if (updates.mobile) {
      const cleanMobile = normalizeMobile(updates.mobile);
      if (cleanMobile && users.find((x) => x.id !== userId && normalizeMobile(x.mobile) === cleanMobile)) {
        return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
      }
    }

    const prevStatus = users[idx].status;
    const u = { ...users[idx], ...updates, updated_at: new Date().toISOString() };
    users[idx] = u;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    if (updates.status && updates.status !== prevStatus) {
      this.addStatusHistory({
        vendor_id: userId,
        previous_status: prevStatus,
        new_status: updates.status,
        reason: updates.status_reason || updates.admin_notes || `Updated by ${adminName}`,
        changed_by: adminName,
      });
    }

    // Update active session if it's the current user
    const cur = this.getCurrentUser();
    if (cur && cur.id === userId) {
      this.setCurrentUser(u);
    }

    this.addAdminLog(
      adminName,
      'VENDOR_DETAILS_UPDATE',
      'USER',
      `Updated details for vendor ${u.full_name} (${u.vendor_code || u.email}): Package=${u.package_name || 'None'}, Status=${u.status.toUpperCase()}, Docs=${u.used_documents || 0}/${u.max_documents || 0}`
    );

    return { success: true, user: u };
  },

  getVendorSubscriptions(vendorId?: string): VendorSubscription[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS);
      const list: VendorSubscription[] = raw ? JSON.parse(raw) : [];
      return vendorId ? list.filter((s) => s.vendor_id === vendorId) : list;
    } catch {
      return [];
    }
  },

  getVendorPayments(vendorId?: string): PaymentRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PAYMENTS);
      const list: PaymentRecord[] = raw ? JSON.parse(raw) : [];
      return vendorId ? list.filter((p) => p.vendor_id === vendorId) : list;
    } catch {
      return [];
    }
  },

  assignPackageToVendor(
    userId: string,
    packageId: string,
    options?: {
      startDate?: string;
      expiryDate?: string;
      durationType?: DurationType;
      durationDays?: number;
      maxDocs?: number;
      customPkgName?: string;
      discountAmount?: number;
      paidAmount?: number;
      paymentMethod?: PaymentMethod;
      transactionReference?: string;
      paymentStatus?: PaymentStatus;
      adminNotes?: string;
      allowPdfDownload?: boolean;
      allowPrint?: boolean;
      allowSavedDocuments?: boolean;
      exportAllowed?: boolean;
      actionType?: 'assignment' | 'renewal';
      renewalRequestId?: string;
      activateVendor?: boolean;
      resetUsage?: boolean;
    },
    adminName = 'Super Admin'
  ): {
    success: boolean;
    user?: User;
    subscription?: VendorSubscription;
    payment?: PaymentRecord;
  } {
    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx < 0) return { success: false };

    const u = { ...users[idx] };
    const pkgs = this.getPackages();
    const pkg = pkgs.find((p) => p.id === packageId);

    const durationType: DurationType =
      options?.durationType || pkg?.duration_type || 'custom';
    const durationDays =
      options?.durationDays && options.durationDays > 0
        ? options.durationDays
        : durationType !== 'custom'
        ? getDurationDaysForType(durationType, pkg?.duration_days)
        : pkg?.duration_days || 30;

    const startDate = options?.startDate || todayIsoDate();
    const expiryDate = options?.expiryDate || addDaysIsoDate(startDate, durationDays);

    const originalPrice = parsePricePkr(pkg?.price_pkr, pkg?.price_amount);
    const discountAmount = Math.min(originalPrice, Math.max(0, Number(options?.discountAmount) || 0));
    const finalAmount = Math.max(0, originalPrice - discountAmount);

    // Payment MUST never become Paid automatically unless explicitly confirmed by Admin
    const explicitPaidAmount = Math.max(0, Number(options?.paidAmount) || 0);
    let paymentStatus: PaymentStatus = options?.paymentStatus || 'Pending';
    let paidAmount = explicitPaidAmount;

    if (options?.paymentStatus === 'Paid' && paidAmount === 0 && finalAmount > 0) {
      paidAmount = finalAmount;
    } else if (paidAmount > 0 && paidAmount < finalAmount && !options?.paymentStatus) {
      paymentStatus = 'Partial';
    } else if (!options?.paymentStatus) {
      paymentStatus = 'Pending';
    }
    const remainingAmount = Math.max(0, finalAmount - paidAmount);

    const nowIso = new Date().toISOString();
    const subId = `sub-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const allowPdf = options?.allowPdfDownload ?? pkg?.allow_pdf_download ?? true;
    const allowPrint = options?.allowPrint ?? pkg?.allow_print ?? true;
    const allowSaved = options?.allowSavedDocuments ?? pkg?.allow_saved_documents ?? true;
    const allowExport = options?.exportAllowed ?? pkg?.export_allowed ?? true;
    const maxDocs = options?.maxDocs !== undefined ? options.maxDocs : pkg?.max_documents || 50;
    const pkgDisplayName = options?.customPkgName || pkg?.name || 'Custom Package';

    // Preserve previous subscription history: supersede any currently active subscription
    const allSubs = this.getVendorSubscriptions();
    const updatedSubs = allSubs.map((s) => {
      if (s.vendor_id === userId && s.status === 'active') {
        return {
          ...s,
          status: 'superseded' as const,
          used_documents_at_end: u.used_documents || 0,
          updated_at: nowIso,
        };
      }
      return s;
    });

    const newSub: VendorSubscription = {
      id: subId,
      vendor_id: userId,
      vendor_name: u.full_name,
      vendor_code: u.vendor_code,
      package_id: packageId,
      package_name: pkgDisplayName,
      package_name_ur: pkg?.name_ur || pkgDisplayName,
      duration_type: durationType,
      duration_days: durationDays,
      start_date: startDate,
      end_date: expiryDate,
      max_documents: maxDocs,
      original_price: originalPrice,
      discount_amount: discountAmount,
      final_amount: finalAmount,
      status: diffCalendarDays(expiryDate) < 0 ? 'expired' : 'active',
      action_type: options?.actionType || 'assignment',
      renewal_request_id: options?.renewalRequestId,
      renewal_date: options?.actionType === 'renewal' ? todayIsoDate() : undefined,
      admin_notes: options?.adminNotes,
      assigned_by: adminName,
      allow_pdf_download: allowPdf,
      allow_print: allowPrint,
      allow_saved_documents: allowSaved,
      export_allowed: allowExport,
      created_at: nowIso,
      updated_at: nowIso,
    };

    updatedSubs.unshift(newSub);
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(updatedSubs));

    // Create Payment Ledger entry
    const allPayments = this.getVendorPayments();
    const paymentRecord: PaymentRecord = {
      id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      subscription_id: subId,
      vendor_id: userId,
      vendor_name: u.full_name,
      vendor_code: u.vendor_code,
      package_id: packageId,
      package_name: pkgDisplayName,
      original_price: originalPrice,
      discount_amount: discountAmount,
      final_amount: finalAmount,
      paid_amount: paidAmount,
      remaining_amount: remainingAmount,
      payment_method: options?.paymentMethod || 'Cash',
      transaction_reference: options?.transactionReference,
      payment_date: paidAmount > 0 ? todayIsoDate() : undefined,
      payment_status: paymentStatus,
      renewal_date: options?.actionType === 'renewal' ? todayIsoDate() : undefined,
      admin_notes: options?.adminNotes,
      confirmed_by: paymentStatus === 'Paid' ? adminName : undefined,
      confirmed_at: paymentStatus === 'Paid' ? nowIso : undefined,
      created_at: nowIso,
      updated_at: nowIso,
    };
    allPayments.unshift(paymentRecord);
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(allPayments));

    const prevStatus = u.status;
    const shouldActivate = options?.activateVendor !== false;
    if (shouldActivate) {
      u.status = 'active';
      if (!u.approved_at) {
        u.approved_at = nowIso;
        u.approved_by = adminName;
      }
    }

    u.package_id = packageId;
    u.package_name = pkgDisplayName;
    u.package_start_date = startDate;
    u.package_expiry_date = expiryDate;
    u.max_documents = maxDocs;
    u.used_documents = options?.resetUsage === false ? (u.used_documents || 0) : 0;
    u.current_subscription_id = subId;
    u.payment_status = paymentStatus;
    u.allow_pdf_download = allowPdf;
    u.allow_print = allowPrint;
    u.allow_saved_documents = allowSaved;
    u.export_allowed = allowExport;
    if (options?.adminNotes) u.admin_notes = options.adminNotes;
    u.package_status = diffCalendarDays(expiryDate) < 0 ? 'expired' : diffCalendarDays(expiryDate) <= 7 ? 'expiring_soon' : 'active';
    u.updated_at = nowIso;

    users[idx] = u;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    if (u.status !== prevStatus) {
      this.addStatusHistory({
        vendor_id: userId,
        previous_status: prevStatus,
        new_status: u.status,
        reason: `Package "${pkgDisplayName}" assigned (${startDate} to ${expiryDate}).`,
        changed_by: adminName,
      });
    }

    const cur = this.getCurrentUser();
    if (cur && cur.id === userId) {
      this.setCurrentUser(u);
    }

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: userId,
      type: 'package_assigned',
      title_en: `${options?.actionType === 'renewal' ? 'Package Renewed' : 'Package Assigned'}: ${pkgDisplayName}`,
      title_ur: `${options?.actionType === 'renewal' ? 'پیکج کی تجدید ہو گئی' : 'نیا پیکج تفویض ہو گیا'}: ${pkg?.name_ur || pkgDisplayName}`,
      message_en: `Active from ${startDate} to ${expiryDate} (${maxDocs} Docs). Final Amount: ${formatPricePkr(finalAmount)} (${paymentStatus}).`,
      message_ur: `مدت: ${startDate} تا ${expiryDate} (${maxDocs} دستاویزات)۔ واجب الادا رقم: ${formatPricePkr(finalAmount)} (${paymentStatus})۔`,
      related_vendor_id: userId,
    });

    this.addAdminLog(
      adminName,
      options?.actionType === 'renewal' ? 'PACKAGE_RENEWAL' : 'PACKAGE_ASSIGNMENT',
      'USER',
      `${options?.actionType === 'renewal' ? 'Renewed' : 'Assigned'} package "${u.package_name}" for ${u.full_name} (${u.vendor_code}) - Quota: ${u.max_documents} Docs, Valid: ${startDate} to ${expiryDate}, Final: ${formatPricePkr(finalAmount)} (${paymentStatus})`
    );

    return { success: true, user: u, subscription: newSub, payment: paymentRecord };
  },

  updatePaymentRecord(
    paymentId: string,
    updates: {
      paid_amount?: number;
      payment_method?: PaymentMethod;
      transaction_reference?: string;
      payment_date?: string;
      payment_status: PaymentStatus;
      admin_notes?: string;
    },
    adminName = 'Super Admin'
  ): { success: boolean; payment?: PaymentRecord; error?: string } {
    const payments = this.getVendorPayments();
    const idx = payments.findIndex((p) => p.id === paymentId);
    if (idx < 0) return { success: false, error: 'PAYMENT_NOT_FOUND' };

    const p = { ...payments[idx] };
    const nowIso = new Date().toISOString();
    let paidAmt = updates.paid_amount !== undefined ? Math.max(0, Number(updates.paid_amount)) : p.paid_amount;

    if (updates.payment_status === 'Paid' && updates.paid_amount === undefined) {
      paidAmt = p.final_amount;
    }
    if (updates.payment_status === 'Pending' && updates.paid_amount === undefined) {
      paidAmt = 0;
    }
    const remainingAmt = Math.max(0, p.final_amount - paidAmt);

    p.paid_amount = paidAmt;
    p.remaining_amount = remainingAmt;
    p.payment_status = updates.payment_status;
    if (updates.payment_method) p.payment_method = updates.payment_method;
    if (updates.transaction_reference !== undefined) p.transaction_reference = updates.transaction_reference;
    if (updates.payment_date) p.payment_date = updates.payment_date;
    else if (paidAmt > 0 && !p.payment_date) p.payment_date = todayIsoDate();
    if (updates.admin_notes !== undefined) p.admin_notes = updates.admin_notes;
    if (updates.payment_status === 'Paid' || updates.payment_status === 'Partial') {
      p.confirmed_by = adminName;
      p.confirmed_at = nowIso;
    }
    p.updated_at = nowIso;

    payments[idx] = p;
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));

    // Sync current payment status onto vendor record if matching latest subscription
    const users = this.getUsers();
    const uIdx = users.findIndex((u) => u.id === p.vendor_id);
    if (uIdx >= 0 && (!users[uIdx].current_subscription_id || users[uIdx].current_subscription_id === p.subscription_id)) {
      users[uIdx].payment_status = p.payment_status;
      users[uIdx].updated_at = nowIso;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      const cur = this.getCurrentUser();
      if (cur && cur.id === p.vendor_id) {
        this.setCurrentUser(users[uIdx]);
      }
    }

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: p.vendor_id,
      type: 'payment_updated',
      title_en: `Payment Status Updated: ${p.payment_status}`,
      title_ur: `ادائیگی کا اسٹیٹس اپ ڈیٹ: ${p.payment_status}`,
      message_en: `Package "${p.package_name}": Paid ${formatPricePkr(p.paid_amount)} of ${formatPricePkr(p.final_amount)}. Remaining: ${formatPricePkr(p.remaining_amount)}.`,
      message_ur: `پیکج "${p.package_name}": ادا شدہ ${formatPricePkr(p.paid_amount)} از ${formatPricePkr(p.final_amount)}۔ بقایا: ${formatPricePkr(p.remaining_amount)}۔`,
      related_vendor_id: p.vendor_id,
    });

    this.addAdminLog(
      adminName,
      'PAYMENT_UPDATED',
      'PAYMENT',
      `Updated payment ${p.id} for ${p.vendor_name} (${p.package_name}): Status=${p.payment_status}, Paid=${formatPricePkr(p.paid_amount)}/${formatPricePkr(p.final_amount)}, Method=${p.payment_method}`
    );

    return { success: true, payment: p };
  },

  // ==========================================================================
  // RENEWAL REQUESTS & ADMIN DIRECT RENEWAL
  // ==========================================================================

  getRenewalRequests(vendorId?: string): RenewalRequest[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RENEWAL_REQUESTS);
      const list: RenewalRequest[] = raw ? JSON.parse(raw) : [];
      return vendorId ? list.filter((r) => r.vendor_id === vendorId) : list;
    } catch {
      return [];
    }
  },

  submitRenewalRequest(
    vendor: User,
    data: {
      package_id: string;
      duration_type: DurationType;
      duration_days?: number;
      request_type?: 'package_renewal' | 'quota_topup';
      topup_docs_count?: number;
      topup_price_pkr?: number;
      payment_method?: PaymentMethod;
      transaction_reference?: string;
      receipt_image_data?: string;
      receipt_filename?: string;
      vendor_notes?: string;
    }
  ): { success: boolean; request?: RenewalRequest; error?: string } {
    const isTopup = data.request_type === 'quota_topup';
    const pkgs = this.getPackages();
    const pkg =
      pkgs.find((p) => p.id === data.package_id) ||
      (isTopup ? pkgs.find((p) => p.id === vendor.package_id) || pkgs[0] : undefined);
    if (!pkg) return { success: false, error: 'PACKAGE_NOT_FOUND' };

    const topupCount = isTopup ? Math.max(10, Number(data.topup_docs_count) || 50) : undefined;
    const durationDays = isTopup
      ? 0
      : getDurationDaysForType(data.duration_type, data.duration_days || pkg.duration_days);
    const quotedPrice = isTopup
      ? Math.max(0, Number(data.topup_price_pkr) || topupCount! * 20)
      : parsePricePkr(pkg.price_pkr, pkg.price_amount);
    const nowIso = new Date().toISOString();

    const reqItem: RenewalRequest = {
      id: `ren-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      vendor_id: vendor.id,
      vendor_name: vendor.full_name,
      vendor_code: vendor.vendor_code,
      request_type: isTopup ? 'quota_topup' : 'package_renewal',
      topup_docs_count: topupCount,
      topup_price_pkr: isTopup ? quotedPrice : undefined,
      current_package_id: vendor.package_id,
      current_package_name: vendor.package_name,
      current_expiry_date: vendor.package_expiry_date,
      requested_package_id: pkg.id,
      requested_package_name: isTopup ? `${pkg.name} (+${topupCount} Docs Top-Up)` : pkg.name,
      requested_duration_type: data.duration_type,
      requested_duration_days: durationDays,
      quoted_price: quotedPrice,
      payment_method: data.payment_method || 'Bank Transfer',
      transaction_reference: data.transaction_reference?.trim() || undefined,
      receipt_image_data: data.receipt_image_data || undefined,
      receipt_filename: data.receipt_filename || undefined,
      vendor_notes: data.vendor_notes?.trim() || undefined,
      status: 'pending',
      created_at: nowIso,
      updated_at: nowIso,
    };

    const list = this.getRenewalRequests();
    list.unshift(reqItem);
    localStorage.setItem(STORAGE_KEYS.RENEWAL_REQUESTS, JSON.stringify(list));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncRenewalRequest(reqItem))
        .catch(() => {});
    }

    this.createNotification({
      recipient_role: 'admin',
      type: 'renewal_requested',
      title_en: isTopup ? `Quota Top-Up Request: ${vendor.full_name}` : `Renewal Request: ${vendor.full_name}`,
      title_ur: isTopup ? `اضافی کوٹہ درخواست: ${vendor.full_name}` : `تجدید کی درخواست: ${vendor.full_name}`,
      message_en: isTopup
        ? `${vendor.vendor_code || ''} requested +${topupCount} extra documents quota top-up (PKR ${quotedPrice}).`
        : `${vendor.vendor_code || ''} requested renewal for "${pkg.name}" (${durationDays} days).`,
      message_ur: isTopup
        ? `${vendor.vendor_code || ''} نے +${topupCount} اضافی دستاویزات کوٹہ کی درخواست بھیجی ہے (PKR ${quotedPrice})۔`
        : `${vendor.vendor_code || ''} نے پیکج "${pkg.name_ur}" (${durationDays} دن) کی تجدید کی درخواست بھیجی ہے۔`,
      related_vendor_id: vendor.id,
    });

    this.addAdminLog(
      vendor.full_name,
      isTopup ? 'QUOTA_TOPUP_REQUEST_SUBMITTED' : 'RENEWAL_REQUEST_SUBMITTED',
      'RENEWAL',
      isTopup
        ? `Vendor ${vendor.full_name} (${vendor.vendor_code}) requested +${topupCount} quota top-up.`
        : `Vendor ${vendor.full_name} (${vendor.vendor_code}) submitted renewal request for "${pkg.name}" (${durationDays} days).`
    );

    return { success: true, request: reqItem };
  },

  computeRenewalDates(
    vendor: User,
    durationDays: number
  ): { startDate: string; endDate: string; extendsExisting: boolean } {
    const today = todayIsoDate();
    const hasUnexpiredPackage =
      Boolean(vendor.package_expiry_date) &&
      diffCalendarDays(vendor.package_expiry_date!) >= 0;

    // Rule: Active -> starts after current expiry date; Expired -> starts today (approval date)
    const startDate = hasUnexpiredPackage
      ? addDaysIsoDate(vendor.package_expiry_date!, 1)
      : today;
    const endDate = addDaysIsoDate(startDate, Math.max(1, durationDays));
    return { startDate, endDate, extendsExisting: hasUnexpiredPackage };
  },

  approveRenewalRequest(
    requestId: string,
    options?: {
      discountAmount?: number;
      paidAmount?: number;
      paymentMethod?: PaymentMethod;
      transactionReference?: string;
      paymentStatus?: PaymentStatus;
      adminNotes?: string;
      durationDays?: number;
      maxDocs?: number;
    },
    adminName = 'Super Admin'
  ): { success: boolean; request?: RenewalRequest; user?: User; error?: string } {
    const requests = this.getRenewalRequests();
    const rIdx = requests.findIndex((r) => r.id === requestId);
    if (rIdx < 0) return { success: false, error: 'REQUEST_NOT_FOUND' };

    const reqItem = { ...requests[rIdx] };
    if (reqItem.status !== 'pending') {
      return { success: false, error: 'REQUEST_ALREADY_PROCESSED' };
    }

    const users = this.getUsers();
    const vIdx = users.findIndex((u) => u.id === reqItem.vendor_id);
    if (vIdx < 0) return { success: false, error: 'VENDOR_NOT_FOUND' };
    const vendor = users[vIdx];

    const nowIso = new Date().toISOString();

    if (reqItem.request_type === 'quota_topup') {
      const addDocs = Math.max(1, reqItem.topup_docs_count || 50);
      const updatedUser: User = {
        ...vendor,
        max_documents: (vendor.max_documents || 0) + addDocs,
        updated_at: nowIso,
      };
      users[vIdx] = updatedUser;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === updatedUser.id) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedUser));
      }

      const originalPrice = Math.max(0, reqItem.topup_price_pkr ?? reqItem.quoted_price ?? 0);
      const discountAmt = Math.min(originalPrice, Math.max(0, options?.discountAmount || 0));
      const finalAmount = Math.max(0, originalPrice - discountAmt);
      const payStatus: PaymentStatus = options?.paymentStatus || 'Pending';
      const paidAmt =
        payStatus === 'Paid'
          ? options?.paidAmount && options.paidAmount > 0
            ? Math.min(finalAmount, options.paidAmount)
            : finalAmount
          : Math.min(finalAmount, Math.max(0, options?.paidAmount || 0));

      const paymentRec: PaymentRecord = {
        id: `pay-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        subscription_id: reqItem.id,
        vendor_id: vendor.id,
        vendor_name: vendor.full_name,
        vendor_code: vendor.vendor_code,
        package_id: reqItem.requested_package_id,
        package_name: reqItem.requested_package_name,
        original_price: originalPrice,
        discount_amount: discountAmt,
        final_amount: finalAmount,
        paid_amount: paidAmt,
        remaining_amount: Math.max(0, finalAmount - paidAmt),
        payment_method: options?.paymentMethod || reqItem.payment_method || 'Bank Transfer',
        payment_status: payStatus,
        payment_date: todayIsoDate(),
        transaction_reference: options?.transactionReference ?? reqItem.transaction_reference,
        admin_notes: options?.adminNotes || `Quota Top-Up (+${addDocs} docs)`,
        confirmed_by: payStatus === 'Paid' ? adminName : undefined,
        confirmed_at: payStatus === 'Paid' ? nowIso : undefined,
        created_at: nowIso,
        updated_at: nowIso,
      };
      const allPayments = this.getVendorPayments();
      allPayments.unshift(paymentRec);
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(allPayments));

      reqItem.status = 'approved';
      reqItem.admin_notes = options?.adminNotes;
      reqItem.reviewed_by = adminName;
      reqItem.reviewed_at = nowIso;
      reqItem.updated_at = nowIso;
      requests[rIdx] = reqItem;
      localStorage.setItem(STORAGE_KEYS.RENEWAL_REQUESTS, JSON.stringify(requests));

      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncRenewalRequest(reqItem))
          .catch(() => {});
      }

      this.createNotification({
        recipient_role: 'vendor',
        recipient_user_id: vendor.id,
        type: 'renewal_reviewed',
        title_en: 'Quota Top-Up Approved',
        title_ur: 'اضافی کوٹہ کی درخواست منظور ہو گئی',
        message_en: `+${addDocs} extra documents added to your quota. New limit: ${updatedUser.max_documents}.`,
        message_ur: `آپ کے کوٹہ میں +${addDocs} اضافی دستاویزات شامل کر دی گئی ہیں۔ نئی حد: ${updatedUser.max_documents}۔`,
        related_vendor_id: vendor.id,
      });

      this.addAdminLog(
        adminName,
        'QUOTA_TOPUP_APPROVED',
        'RENEWAL',
        `Approved +${addDocs} document quota top-up for ${vendor.full_name} (${vendor.vendor_code || ''}).`
      );

      return { success: true, request: reqItem, user: updatedUser };
    }

    const durDays = options?.durationDays || reqItem.requested_duration_days || 30;
    const { startDate, endDate } = this.computeRenewalDates(vendor, durDays);

    const assignRes = this.assignPackageToVendor(
      vendor.id,
      reqItem.requested_package_id,
      {
        startDate,
        expiryDate: endDate,
        durationType: reqItem.requested_duration_type,
        durationDays: durDays,
        maxDocs: options?.maxDocs,
        discountAmount: options?.discountAmount || 0,
        paidAmount: options?.paidAmount || 0,
        paymentMethod: options?.paymentMethod || reqItem.payment_method || 'Bank Transfer',
        transactionReference: options?.transactionReference ?? reqItem.transaction_reference,
        paymentStatus: options?.paymentStatus || 'Pending',
        adminNotes: options?.adminNotes || reqItem.vendor_notes,
        actionType: 'renewal',
        renewalRequestId: reqItem.id,
        activateVendor: true,
      },
      adminName
    );

    if (!assignRes.success) return { success: false, error: 'RENEWAL_ASSIGNMENT_FAILED' };

    reqItem.status = 'approved';
    reqItem.admin_notes = options?.adminNotes;
    reqItem.reviewed_by = adminName;
    reqItem.reviewed_at = nowIso;
    reqItem.updated_at = nowIso;
    requests[rIdx] = reqItem;
    localStorage.setItem(STORAGE_KEYS.RENEWAL_REQUESTS, JSON.stringify(requests));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncRenewalRequest(reqItem))
        .catch(() => {});
    }

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: vendor.id,
      type: 'renewal_reviewed',
      title_en: 'Renewal Request Approved',
      title_ur: 'تجدید کی درخواست منظور ہو گئی',
      message_en: `Your renewal for "${reqItem.requested_package_name}" is approved (${startDate} to ${endDate}).`,
      message_ur: `آپ کی پیکج "${reqItem.requested_package_name}" کی تجدید منظور ہو گئی ہے (${startDate} تا ${endDate})۔`,
      related_vendor_id: vendor.id,
    });

    return { success: true, request: reqItem, user: assignRes.user };
  },

  rejectRenewalRequest(
    requestId: string,
    adminNotes: string,
    adminName = 'Super Admin'
  ): { success: boolean; request?: RenewalRequest; error?: string } {
    const requests = this.getRenewalRequests();
    const rIdx = requests.findIndex((r) => r.id === requestId);
    if (rIdx < 0) return { success: false, error: 'REQUEST_NOT_FOUND' };

    const reqItem = { ...requests[rIdx] };
    const nowIso = new Date().toISOString();
    reqItem.status = 'rejected';
    reqItem.admin_notes = adminNotes;
    reqItem.reviewed_by = adminName;
    reqItem.reviewed_at = nowIso;
    reqItem.updated_at = nowIso;
    requests[rIdx] = reqItem;
    localStorage.setItem(STORAGE_KEYS.RENEWAL_REQUESTS, JSON.stringify(requests));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncRenewalRequest(reqItem))
        .catch(() => {});
    }

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: reqItem.vendor_id,
      type: 'renewal_reviewed',
      title_en: 'Renewal Request Rejected',
      title_ur: 'تجدید کی درخواست مسترد کر دی گئی',
      message_en: `Your renewal request for "${reqItem.requested_package_name}" was rejected.${adminNotes ? ` Reason: ${adminNotes}` : ''}`,
      message_ur: `آپ کی تجدید کی درخواست مسترد کر دی گئی ہے۔${adminNotes ? ` وجہ: ${adminNotes}` : ''}`,
      related_vendor_id: reqItem.vendor_id,
    });

    this.addAdminLog(
      adminName,
      'RENEWAL_REQUEST_REJECTED',
      'RENEWAL',
      `Rejected renewal request ${reqItem.id} for ${reqItem.vendor_name}. Reason: ${adminNotes}`
    );

    return { success: true, request: reqItem };
  },

  adminRenewVendorPackage(
    vendorId: string,
    options: {
      packageId: string;
      durationType: DurationType;
      durationDays?: number;
      startDate?: string;
      expiryDate?: string;
      maxDocs?: number;
      discountAmount?: number;
      paidAmount?: number;
      paymentMethod?: PaymentMethod;
      transactionReference?: string;
      paymentStatus?: PaymentStatus;
      adminNotes?: string;
    },
    adminName = 'Super Admin'
  ) {
    const users = this.getUsers();
    const vendor = users.find((u) => u.id === vendorId);
    if (!vendor) return { success: false };

    const pkg = this.getPackages().find((p) => p.id === options.packageId);
    const durDays =
      options.durationDays ||
      getDurationDaysForType(options.durationType, pkg?.duration_days);
    const computed = this.computeRenewalDates(vendor, durDays);

    return this.assignPackageToVendor(
      vendorId,
      options.packageId,
      {
        ...options,
        durationDays: durDays,
        startDate: options.startDate || computed.startDate,
        expiryDate: options.expiryDate || computed.endDate,
        actionType: 'renewal',
        activateVendor: true,
      },
      adminName
    );
  },

  // ==========================================================================
  // AUTOMATIC EXPIRY ENGINE & PORTAL NOTIFICATIONS
  // ==========================================================================

  getEmailConfig(): EmailNotificationConfig {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.EMAIL_CONFIG);
      return raw ? { ...DEFAULT_EMAIL_CONFIG, ...JSON.parse(raw) } : DEFAULT_EMAIL_CONFIG;
    } catch {
      return DEFAULT_EMAIL_CONFIG;
    }
  },

  saveEmailConfig(config: EmailNotificationConfig, adminName = 'Super Admin'): void {
    const updated = { ...config, updated_at: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.EMAIL_CONFIG, JSON.stringify(updated));
    this.addAdminLog(
      adminName,
      'UPDATE_EMAIL_CONFIG',
      'SETTINGS',
      `Email notifications ${updated.enabled && updated.is_configured ? 'enabled' : 'disabled'} (${updated.provider || 'Not Configured'})`
    );
  },

  getAllNotifications(): PortalNotification[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  getNotificationsForUser(user: User | null): PortalNotification[] {
    if (!user) return [];
    const all = this.getAllNotifications();
    if (isAdminAccount(user)) {
      return all.filter((n) => n.recipient_role === 'admin');
    }
    if (user.role === 'normal') {
      return all.filter(
        (n) => n.recipient_role === 'normal' && n.recipient_user_id === user.id
      );
    }
    return all.filter(
      (n) => n.recipient_role === 'vendor' && n.recipient_user_id === user.id
    );
  },

  createNotification(
    data: Omit<PortalNotification, 'id' | 'is_read' | 'created_at' | 'email_sent'>
  ): PortalNotification | null {
    const list = this.getAllNotifications();
    if (data.dedupe_key && list.some((n) => n.dedupe_key === data.dedupe_key)) {
      return null;
    }
    const emailCfg = this.getEmailConfig();
    const item: PortalNotification = {
      ...data,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      is_read: false,
      email_sent: Boolean(emailCfg.is_configured && emailCfg.enabled),
      created_at: new Date().toISOString(),
    };
    list.unshift(item);
    if (list.length > 300) list.length = 300;
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    if (typeof window !== 'undefined') {
      const targetUid = item.recipient_user_id || item.related_vendor_id || 'admin_broadcast';
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncNotification(item, targetUid))
        .catch(() => {});
    }
    return item;
  },

  markNotificationRead(notificationId: string): void {
    const list = this.getAllNotifications();
    const idx = list.findIndex((n) => n.id === notificationId);
    if (idx >= 0) {
      const targetNotif = { ...list[idx], is_read: true };
      list[idx] = targetNotif;
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) =>
            FirebaseSync.updateNotificationRead(notificationId, true, targetNotif)
          )
          .catch(() => {});
      }
    }
  },

  markAllNotificationsRead(user: User | null): void {
    if (!user) return;
    const changedItems: PortalNotification[] = [];
    const list = this.getAllNotifications().map((n) => {
      const matchesUser =
        (isAdminAccount(user) && n.recipient_role === 'admin') ||
        (user.role === 'vendor' && n.recipient_role === 'vendor' && n.recipient_user_id === user.id) ||
        (user.role === 'normal' && n.recipient_role === 'normal' && n.recipient_user_id === user.id);
      if (matchesUser && !n.is_read) {
        const updated = { ...n, is_read: true };
        changedItems.push(updated);
        return updated;
      }
      return n;
    });
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    if (typeof window !== 'undefined' && changedItems.length > 0) {
      import('./firebaseSync')
        .then(({ FirebaseSync }) =>
          Promise.all(
            changedItems.slice(0, 40).map((item) =>
              FirebaseSync.updateNotificationRead(item.id, true, item).catch(() => {})
            )
          )
        )
        .catch(() => {});
    }
  },

  getQuickContactMessages(): QuickContactMessage[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.QUICK_CONTACT_MESSAGES);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveQuickContactMessage(msg: QuickContactMessage): QuickContactMessage {
    const existing = this.getQuickContactMessages();
    const filtered = existing.filter((item) => item.id !== msg.id);
    const updated = [msg, ...filtered].slice(0, 200);
    localStorage.setItem(STORAGE_KEYS.QUICK_CONTACT_MESSAGES, JSON.stringify(updated));

    const senderContactParts = [msg.email, msg.phone].filter(Boolean).join(' · ');
    const contactSuffixEn = senderContactParts ? ` (${senderContactParts})` : '';
    const contactSuffixUr = senderContactParts ? ` (${senderContactParts})` : '';

    this.createNotification({
      recipient_role: 'admin',
      type: 'visitor_inquiry',
      title_en: `Quick Contact: ${msg.subject}`,
      title_ur: `فوری رابطہ پیغام: ${msg.subject}`,
      message_en: `From ${msg.name}${contactSuffixEn}: ${msg.message}`,
      message_ur: `مرسل: ${msg.name}${contactSuffixUr} — ${msg.message}`,
      dedupe_key: `quick_contact_${msg.id}`,
    });

    return msg;
  },

  mergeRemoteQuickContactMessages(remoteMsgs: QuickContactMessage[]): number {
    if (!Array.isArray(remoteMsgs) || remoteMsgs.length === 0) return 0;
    const localList = this.getQuickContactMessages();
    const seenIds = new Set(localList.map((m) => m.id));
    let addedCount = 0;

    for (const remote of remoteMsgs) {
      if (!remote || typeof remote.id !== 'string' || seenIds.has(remote.id)) continue;
      seenIds.add(remote.id);
      localList.unshift(remote);
      addedCount += 1;

      const senderContactParts = [remote.email, remote.phone].filter(Boolean).join(' · ');
      const contactSuffix = senderContactParts ? ` (${senderContactParts})` : '';
      this.createNotification({
        recipient_role: 'admin',
        type: 'visitor_inquiry',
        title_en: `Quick Contact: ${remote.subject}`,
        title_ur: `فوری رابطہ پیغام: ${remote.subject}`,
        message_en: `From ${remote.name}${contactSuffix}: ${remote.message}`,
        message_ur: `مرسل: ${remote.name}${contactSuffix} — ${remote.message}`,
        dedupe_key: `quick_contact_${remote.id}`,
      });
    }

    if (addedCount > 0) {
      localList.sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
      if (localList.length > 200) localList.length = 200;
      localStorage.setItem(STORAGE_KEYS.QUICK_CONTACT_MESSAGES, JSON.stringify(localList));
    }

    return addedCount;
  },

  markQuickContactMessageRead(id: string): void {
    const list = this.getQuickContactMessages().map((item) =>
      item.id === id ? { ...item, status: 'read' as const } : item
    );
    localStorage.setItem(STORAGE_KEYS.QUICK_CONTACT_MESSAGES, JSON.stringify(list));
  },

  getDailySchedulerState(): DailySchedulerState {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SCHEDULER_STATE);
      if (!raw) {
        return {
          last_run_date: null,
          last_run_at: null,
          next_scheduled_run_at: null,
          total_runs: 0,
          last_summary: null,
        };
      }
      return JSON.parse(raw);
    } catch {
      return {
        last_run_date: null,
        last_run_at: null,
        next_scheduled_run_at: null,
        total_runs: 0,
        last_summary: null,
      };
    }
  },

  saveDailySchedulerState(state: DailySchedulerState): void {
    localStorage.setItem(STORAGE_KEYS.SCHEDULER_STATE, JSON.stringify(state));
  },

  runDailyExpiryAndApprovalSync(options?: {
    trigger?: DailySchedulerTrigger;
    force?: boolean;
    todayOverride?: string;
  }): { summary: DailySchedulerRunSummary; createdNotifications: PortalNotification[] } {
    const todayStr = options?.todayOverride || todayIsoDate();
    const nowIso = new Date().toISOString();
    const trigger: DailySchedulerTrigger = options?.trigger || 'app_middleware';
    const createdNotifications: PortalNotification[] = [];

    const settings = this.getSettings();
    const configuredThresholds =
      settings.subscription_rules?.expiry_reminder_days &&
      settings.subscription_rules.expiry_reminder_days.length > 0
        ? settings.subscription_rules.expiry_reminder_days
        : [7, 3, 0];
    const sevenDayThreshold = Math.max(7, ...configuredThresholds);
    const threeDayThreshold = configuredThresholds.includes(3) ? 3 : Math.min(3, sevenDayThreshold);

    const allowReminderAlerts = settings.notifications_prefs?.on_renewal_reminder !== false;
    const allowExpiryAlerts = settings.notifications_prefs?.on_expiry !== false;
    const allowAdminAlerts = settings.notifications_prefs?.admin_alerts !== false;

    let expiring7dCount = 0;
    let expiring3dCount = 0;
    let expiringTodayCount = 0;
    let expiredCount = 0;
    let checkedVendors = 0;
    let pendingVendorApprovalsCount = 0;
    let pendingRenewalRequestsCount = 0;

    const recordNotification = (
      payload: Omit<PortalNotification, 'id' | 'is_read' | 'created_at' | 'email_sent'>
    ) => {
      const created = this.createNotification(payload);
      if (created) createdNotifications.push(created);
    };

    try {
      const users = this.getUsers();
      const subs = this.getVendorSubscriptions();
      let usersChanged = false;
      let subsChanged = false;

      const updatedSubs = subs.map((s) => {
        if (s.status === 'active' && s.end_date && diffCalendarDays(s.end_date, todayStr) < 0) {
          subsChanged = true;
          return { ...s, status: 'expired' as const, updated_at: nowIso };
        }
        return s;
      });
      if (subsChanged) {
        localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(updatedSubs));
      }

      const pendingVendors: User[] = [];

      const updatedUsers = users.map((u) => {
        if (u.role !== 'vendor') return u;
        checkedVendors++;

        if (u.status === 'pending') {
          pendingVendors.push(u);
        }

        const pkgState = this.getVendorPackageStatus(u, todayStr);
        const nextPkgStatus = pkgState.status;
        if (u.package_status !== nextPkgStatus) {
          usersChanged = true;
        }

        if (u.package_expiry_date && u.status === 'active') {
          const days = diffCalendarDays(u.package_expiry_date, todayStr);
          const expKey = `${u.id}-${u.package_expiry_date}`;

          if (days < 0) {
            expiredCount++;
            if (allowExpiryAlerts) {
              recordNotification({
                recipient_role: 'vendor',
                recipient_user_id: u.id,
                type: 'expired',
                title_en: `Package Expired: ${u.package_name}`,
                title_ur: `پیکج کی میعاد ختم ہو چکی ہے: ${u.package_name}`,
                message_en: `Your subscription expired on ${u.package_expiry_date}. Paid features are paused until renewal.`,
                message_ur: `آپ کے پیکج کی میعاد ${u.package_expiry_date} کو ختم ہو گئی ہے۔ تجدید تک بامعاوضہ سہولیات معطل ہیں۔`,
                related_vendor_id: u.id,
                dedupe_key: `exp-v-expired-${expKey}`,
              });
              if (allowAdminAlerts) {
                recordNotification({
                  recipient_role: 'admin',
                  type: 'expired',
                  title_en: `Vendor Package Expired: ${u.full_name}`,
                  title_ur: `وینڈر پیکج کی میعاد ختم: ${u.full_name}`,
                  message_en: `${u.vendor_code || ''} (${u.package_name}) expired on ${u.package_expiry_date}.`,
                  message_ur: `${u.vendor_code || ''} (${u.package_name}) کی میعاد ${u.package_expiry_date} کو ختم ہو گئی۔`,
                  related_vendor_id: u.id,
                  dedupe_key: `exp-a-expired-${expKey}`,
                });
              }
            }
          } else if (days === 0) {
            expiringTodayCount++;
            if (allowReminderAlerts) {
              recordNotification({
                recipient_role: 'vendor',
                recipient_user_id: u.id,
                type: 'expiry_today',
                title_en: 'Package Expires Today',
                title_ur: 'پیکج کی میعاد آج ختم ہو رہی ہے',
                message_en: `Your "${u.package_name}" subscription expires today (${u.package_expiry_date}). Submit a renewal request now.`,
                message_ur: `آپ کے پیکج "${u.package_name}" کی میعاد آج (${u.package_expiry_date}) ختم ہو رہی ہے۔ فوری تجدید کی درخواست بھیجیں۔`,
                related_vendor_id: u.id,
                dedupe_key: `exp-v-0d-${expKey}`,
              });
              if (allowAdminAlerts) {
                recordNotification({
                  recipient_role: 'admin',
                  type: 'expiry_today',
                  title_en: `Expires Today: ${u.full_name}`,
                  title_ur: `آج میعاد ختم: ${u.full_name}`,
                  message_en: `${u.vendor_code || ''} subscription expires today (${u.package_expiry_date}).`,
                  message_ur: `${u.vendor_code || ''} کا پیکج آج (${u.package_expiry_date}) ختم ہو رہا ہے۔`,
                  related_vendor_id: u.id,
                  dedupe_key: `exp-a-0d-${expKey}`,
                });
              }
            }
          } else if (days <= threeDayThreshold) {
            expiring3dCount++;
            if (allowReminderAlerts) {
              recordNotification({
                recipient_role: 'vendor',
                recipient_user_id: u.id,
                type: 'expiry_3d',
                title_en: `Urgent: Package Expires in ${days} Day(s)`,
                title_ur: `فوری اطلاع: پیکج ${days} دن میں ختم ہونے والا ہے`,
                message_en: `Your "${u.package_name}" expires on ${u.package_expiry_date} (${days} days left).`,
                message_ur: `آپ کا پیکج "${u.package_name}" تاریخ ${u.package_expiry_date} کو ختم ہو جائے گا (صرف ${days} دن باقی)۔`,
                related_vendor_id: u.id,
                dedupe_key: `exp-v-3d-${expKey}`,
              });
              if (allowAdminAlerts) {
                recordNotification({
                  recipient_role: 'admin',
                  type: 'expiry_3d',
                  title_en: `Expiring in ${days}d: ${u.full_name}`,
                  title_ur: `${days} دن میں ختم ہونے والا پیکج: ${u.full_name}`,
                  message_en: `${u.vendor_code || ''} expires on ${u.package_expiry_date}.`,
                  message_ur: `${u.vendor_code || ''} کا پیکج ${u.package_expiry_date} کو ختم ہو رہا ہے۔`,
                  related_vendor_id: u.id,
                  dedupe_key: `exp-a-3d-${expKey}`,
                });
              }
            }
          } else if (days <= sevenDayThreshold) {
            expiring7dCount++;
            if (allowReminderAlerts) {
              recordNotification({
                recipient_role: 'vendor',
                recipient_user_id: u.id,
                type: 'expiry_7d',
                title_en: `Reminder: Package Expires in ${days} Days`,
                title_ur: `یاددہانی: پیکج کی میعاد میں ${days} دن باقی ہیں`,
                message_en: `Your "${u.package_name}" will expire on ${u.package_expiry_date}. Renew early for uninterrupted service.`,
                message_ur: `آپ کا پیکج "${u.package_name}" تاریخ ${u.package_expiry_date} کو ختم ہوگا۔ بلا تعطل سروس کے لیے پیشگی تجدید کروائیں۔`,
                related_vendor_id: u.id,
                dedupe_key: `exp-v-7d-${expKey}`,
              });
              if (allowAdminAlerts) {
                recordNotification({
                  recipient_role: 'admin',
                  type: 'expiry_7d',
                  title_en: `Expiring Soon (${days}d): ${u.full_name}`,
                  title_ur: `جلد ختم ہونے والا (${days} دن): ${u.full_name}`,
                  message_en: `${u.vendor_code || ''} (${u.package_name}) expires on ${u.package_expiry_date}.`,
                  message_ur: `${u.vendor_code || ''} (${u.package_name}) کی میعاد ${u.package_expiry_date} کو ختم ہوگی۔`,
                  related_vendor_id: u.id,
                  dedupe_key: `exp-a-7d-${expKey}`,
                });
              }
            }
          }
        }

        return u.package_status !== nextPkgStatus ? { ...u, package_status: nextPkgStatus } : u;
      });

      // Pending Vendor Registrations Daily Check
      pendingVendorApprovalsCount = pendingVendors.length;
      if (pendingVendors.length > 0) {
        if (allowAdminAlerts) {
          const pendingNames = pendingVendors
            .slice(0, 4)
            .map((v) => `${v.full_name} (${v.vendor_code || v.email})`)
            .join(', ');
          const extraSuffix = pendingVendors.length > 4 ? ` +${pendingVendors.length - 4} more` : '';
          recordNotification({
            recipient_role: 'admin',
            type: 'pending_approval',
            title_en: `Pending Vendor Approvals (${pendingVendors.length})`,
            title_ur: `منظوری کے منتظر وینڈر اکاؤنٹس (${pendingVendors.length})`,
            message_en: `${pendingVendors.length} vendor account(s) await Admin review today: ${pendingNames}${extraSuffix}.`,
            message_ur: `آج ${pendingVendors.length} وینڈر اکاؤنٹس ایڈمن کی منظوری کے منتظر ہیں: ${pendingNames}${extraSuffix}۔`,
            related_vendor_id: pendingVendors[0]?.id,
            dedupe_key: `daily-pending-vendors-${todayStr}-${pendingVendors.map((v) => v.id).sort().join(',')}`,
          });
        }
        pendingVendors.forEach((pv) => {
          recordNotification({
            recipient_role: 'vendor',
            recipient_user_id: pv.id,
            type: 'pending_approval',
            title_en: 'Account Approval Pending',
            title_ur: 'اکاؤنٹ کی منظوری زیر التواء ہے',
            message_en: `Your vendor registration (${pv.vendor_code || pv.email}) is queued for Admin approval.`,
            message_ur: `آپ کی وینڈر رجسٹریشن (${pv.vendor_code || pv.email}) ایڈمن کی منظوری کے لیے زیرِ غور ہے۔`,
            related_vendor_id: pv.id,
            dedupe_key: `pending-approval-v-${pv.id}-${todayStr}`,
          });
        });
      }

      // Pending Package Renewal Requests Daily Check
      const pendingRenewals = this.getRenewalRequests().filter((r) => r.status === 'pending');
      pendingRenewalRequestsCount = pendingRenewals.length;
      if (pendingRenewals.length > 0) {
        if (allowAdminAlerts) {
          const renNames = pendingRenewals
            .slice(0, 4)
            .map((r) => `${r.vendor_name} (${r.requested_package_name})`)
            .join(', ');
          recordNotification({
            recipient_role: 'admin',
            type: 'pending_renewal',
            title_en: `Pending Renewal Requests (${pendingRenewals.length})`,
            title_ur: `پیکج تجدید کی زیر التواء درخواستیں (${pendingRenewals.length})`,
            message_en: `${pendingRenewals.length} package renewal request(s) require Admin action: ${renNames}.`,
            message_ur: `پیکج کی تجدید کی ${pendingRenewals.length} درخواستیں ایڈمن کے فیصلے کی منتظر ہیں: ${renNames}۔`,
            related_vendor_id: pendingRenewals[0]?.vendor_id,
            dedupe_key: `daily-pending-renewals-${todayStr}-${pendingRenewals.map((r) => r.id).sort().join(',')}`,
          });
        }
        pendingRenewals.forEach((pr) => {
          recordNotification({
            recipient_role: 'vendor',
            recipient_user_id: pr.vendor_id,
            type: 'pending_renewal',
            title_en: `Renewal Request Pending: ${pr.requested_package_name}`,
            title_ur: `تجدید کی درخواست زیر التواء: ${pr.requested_package_name}`,
            message_en: `Your renewal request for "${pr.requested_package_name}" is awaiting Admin approval.`,
            message_ur: `"${pr.requested_package_name}" کی تجدید کی درخواست ایڈمن کی منظوری کے لیے زیر التواء ہے۔`,
            related_vendor_id: pr.vendor_id,
            dedupe_key: `pending-renewal-v-${pr.id}-${todayStr}`,
          });
        });
      }

      if (usersChanged) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updatedUsers));
        const cur = this.getCurrentUser();
        if (cur) {
          const refreshedCur = updatedUsers.find((x) => x.id === cur.id);
          if (refreshedCur) this.setCurrentUser(refreshedCur);
        }
      }
    } catch {
      // ignore non-fatal sync error
    }

    const summary: DailySchedulerRunSummary = {
      run_date: todayStr,
      ran_at: nowIso,
      trigger,
      thresholds_checked: [sevenDayThreshold, threeDayThreshold, 0],
      checked_vendors: checkedVendors,
      expiring_7d_count: expiring7dCount,
      expiring_3d_count: expiring3dCount,
      expiring_today_count: expiringTodayCount,
      expired_count: expiredCount,
      pending_vendor_approvals_count: pendingVendorApprovalsCount,
      pending_renewal_requests_count: pendingRenewalRequestsCount,
      new_vendor_alerts_created: createdNotifications.filter((n) => n.recipient_role === 'vendor').length,
      new_admin_alerts_created: createdNotifications.filter((n) => n.recipient_role === 'admin').length,
      total_alerts_created: createdNotifications.length,
    };

    const prevState = this.getDailySchedulerState();
    const shouldPersistRun =
      options?.force ||
      prevState.last_run_date !== todayStr ||
      options?.trigger === 'auto_daily' ||
      options?.trigger === 'midnight_timer' ||
      options?.trigger === 'manual_admin';

    if (shouldPersistRun) {
      const nextDate = addDaysIsoDate(todayStr, 1);
      const nextState: DailySchedulerState = {
        last_run_date: todayStr,
        last_run_at: nowIso,
        next_scheduled_run_at: `${nextDate}T00:05:00.000Z`,
        total_runs: (prevState.total_runs || 0) + 1,
        last_summary: summary,
      };
      this.saveDailySchedulerState(nextState);

      if (
        options?.trigger &&
        options.trigger !== 'app_middleware' &&
        (createdNotifications.length > 0 || options.trigger === 'manual_admin')
      ) {
        this.addAdminLog(
          options.trigger === 'manual_admin' ? 'Admin Scheduler' : 'Daily Scheduler',
          'DAILY_EXPIRY_APPROVAL_SWEEP',
          'SCHEDULER',
          `Sweep (${trigger}) checked ${checkedVendors} vendors: 7d=${expiring7dCount}, 3d=${expiring3dCount}, today=${expiringTodayCount}, expired=${expiredCount}, pendingVendors=${pendingVendorApprovalsCount}, pendingRenewals=${pendingRenewalRequestsCount}. New alerts created: ${createdNotifications.length}.`
        );
      }
    }

    return { summary, createdNotifications };
  },

  syncExpiriesAndNotifications(): void {
    this.runDailyExpiryAndApprovalSync({ trigger: 'app_middleware' });
  },

  canVendorDraft(vendor: User): {
    allowed: boolean;
    reason?: 'NOT_ACTIVE' | 'PACKAGE_EXPIRED' | 'LIMIT_REACHED' | 'NO_PACKAGE';
    messageUr?: string;
    messageEn?: string;
    remainingDays: number;
    remainingDocs: number;
  } {
    const used = vendor.used_documents || 0;
    const max = vendor.max_documents || 0;
    const remainingDocs = Math.max(0, max - used);
    const pkgStatus = this.getVendorPackageStatus(vendor);
    const remainingDays = pkgStatus.remainingDays;

    if (vendor.role !== 'vendor') {
      return { allowed: true, remainingDays: 999, remainingDocs: 999 };
    }

    if (vendor.status !== 'active') {
      return {
        allowed: false,
        reason: 'NOT_ACTIVE',
        messageUr: 'آپ کا وینڈر اکاؤنٹ فعال نہیں ہے۔ قانونی دستاویزات تیار کرنے کے لیے ایڈمن کی منظوری درکار ہے۔',
        messageEn: 'Your vendor account is not active. Approval from Mujahid Ayub Enterprises is required.',
        remainingDays,
        remainingDocs,
      };
    }

    if (pkgStatus.status === 'none') {
      return {
        allowed: false,
        reason: 'NO_PACKAGE',
        messageUr: 'آپ کے اکاؤنٹ کو کوئی پیکج الاٹ نہیں کیا گیا۔ براہ کرم ایڈمن سے رابطہ کریں۔',
        messageEn: 'No package assigned. Please request a package assignment from administration.',
        remainingDays,
        remainingDocs,
      };
    }

    if (pkgStatus.isExpired) {
      return {
        allowed: false,
        reason: 'PACKAGE_EXPIRED',
        messageUr: 'آپ کے وینڈر پیکج کی میعاد ختم ہو چکی ہے۔ تجدید کی درخواست جمع کروائیں یا ایڈمن سے رابطہ کریں۔',
        messageEn: 'Your package subscription has expired. Please submit a renewal request to restore drafting access.',
        remainingDays: 0,
        remainingDocs,
      };
    }

    if (remainingDocs <= 0) {
      return {
        allowed: false,
        reason: 'LIMIT_REACHED',
        messageUr: 'آپ کے پیکج کی زیادہ سے زیادہ دستاویزات کی حد (Quota) پوری ہو چکی ہے۔ تجدید کی درخواست بھیجیں۔',
        messageEn: 'Document generation limit reached for this package period. Request a renewal or upgrade.',
        remainingDays,
        remainingDocs,
      };
    }

    return { allowed: true, remainingDays, remainingDocs };
  },

  savePackage(pkg: Package, adminName = 'Super Admin'): { success: boolean; package: Package } {
    const pkgs = this.getPackages();
    const idx = pkgs.findIndex((p) => p.id === pkg.id);
    const nowIso = new Date().toISOString();
    const numericPrice = parsePricePkr(pkg.price_pkr, pkg.price_amount);
    const enriched: Package = {
      ...pkg,
      price_amount: numericPrice,
      price_pkr: pkg.price_pkr || formatPricePkr(numericPrice),
      duration_type: pkg.duration_type || 'custom',
      allow_pdf_download: pkg.allow_pdf_download ?? true,
      allow_print: pkg.allow_print ?? true,
      allow_saved_documents: pkg.allow_saved_documents ?? true,
      export_allowed: pkg.export_allowed ?? true,
      allow_clause_library: pkg.allow_clause_library ?? true,
      updated_at: nowIso,
      created_at: pkg.created_at || nowIso,
    };

    if (idx >= 0) {
      pkgs[idx] = enriched;
    } else {
      pkgs.push(enriched);
    }
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, adminName))
        .catch(() => {});
      import('./apiAuth')
        .then(({ authorizedFetch }) =>
          authorizedFetch('/api/packages/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: pkgs }),
          })
        )
        .catch(() => {});
    }

    this.addAdminLog(
      adminName,
      'SAVE_PACKAGE',
      'PACKAGE',
      `Saved package: "${enriched.name}" (${enriched.name_ur}) - Docs: ${enriched.max_documents}, Duration: ${enriched.duration_days} days, Active: ${enriched.is_active}`
    );

    return { success: true, package: enriched };
  },

  togglePackageActive(pkgId: string, adminName = 'Super Admin'): { success: boolean; package?: Package } {
    const pkgs = this.getPackages();
    const idx = pkgs.findIndex((p) => p.id === pkgId);
    if (idx < 0) return { success: false };
    pkgs[idx] = {
      ...pkgs[idx],
      is_active: !pkgs[idx].is_active,
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, adminName))
        .catch(() => {});
      import('./apiAuth')
        .then(({ authorizedFetch }) =>
          authorizedFetch('/api/packages/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: pkgs }),
          })
        )
        .catch(() => {});
    }
    this.addAdminLog(
      adminName,
      pkgs[idx].is_active ? 'ACTIVATE_PACKAGE' : 'DEACTIVATE_PACKAGE',
      'PACKAGE',
      `${pkgs[idx].is_active ? 'Activated' : 'Deactivated'} package "${pkgs[idx].name}"`
    );
    return { success: true, package: pkgs[idx] };
  },

  deletePackage(pkgId: string, adminName = 'Super Admin'): boolean {
    let pkgs = this.getPackages();
    const found = pkgs.find((p) => p.id === pkgId);
    pkgs = pkgs.filter((p) => p.id !== pkgId);
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, adminName))
        .catch(() => {});
      import('./apiAuth')
        .then(({ authorizedFetch }) =>
          authorizedFetch('/api/packages/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: pkgs }),
          })
        )
        .catch(() => {});
    }

    this.addAdminLog(
      adminName,
      'DELETE_PACKAGE',
      'PACKAGE',
      `Deleted package ID: ${pkgId} ("${found?.name || 'Package'}")`
    );
    return true;
  },

  duplicatePackage(
    pkgId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; package?: Package; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'packages', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const pkgs = this.getPackages();
    const source = pkgs.find((p) => p.id === pkgId);
    if (!source) return { success: false, error: 'PACKAGE_NOT_FOUND' };

    const nowIso = new Date().toISOString();
    const copyPkg: Package = {
      ...JSON.parse(JSON.stringify(source)),
      id: `pkg-copy-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: `${source.name} (Copy)`,
      name_ur: `${source.name_ur} (نقل)`,
      is_active: false,
      is_archived: false,
      popular: false,
      created_at: nowIso,
      updated_at: nowIso,
    };
    pkgs.push(copyPkg);
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, auth.adminName))
        .catch(() => {});
      import('./apiAuth')
        .then(({ authorizedFetch }) =>
          authorizedFetch('/api/packages/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: pkgs }),
          })
        )
        .catch(() => {});
    }
    this.addAdminLog(auth.adminName, 'DUPLICATE_PACKAGE', 'PACKAGE', `Duplicated package "${source.name}" as "${copyPkg.name}"`);
    return { success: true, package: copyPkg };
  },

  archivePackage(
    pkgId: string,
    archive = true,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; package?: Package; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'packages', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const pkgs = this.getPackages();
    const idx = pkgs.findIndex((p) => p.id === pkgId);
    if (idx < 0) return { success: false, error: 'PACKAGE_NOT_FOUND' };

    pkgs[idx] = {
      ...pkgs[idx],
      is_archived: archive,
      is_active: archive ? false : pkgs[idx].is_active,
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(pkgs));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('packages', pkgs, auth.adminName))
        .catch(() => {});
      import('./apiAuth')
        .then(({ authorizedFetch }) =>
          authorizedFetch('/api/packages/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ packages: pkgs }),
          })
        )
        .catch(() => {});
    }
    this.addAdminLog(
      auth.adminName,
      archive ? 'ARCHIVE_PACKAGE' : 'UNARCHIVE_PACKAGE',
      'PACKAGE',
      `${archive ? 'Archived' : 'Restored'} package "${pkgs[idx].name}" (historical vendor subscriptions preserved)`
    );
    return { success: true, package: pkgs[idx] };
  },

  getAdminLogs(): AdminActivityLog[] {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    return raw ? JSON.parse(raw) : [];
  },

  addAdminLog(adminName: string, action: string, targetType: string, details: string) {
    const logs = this.getAdminLogs();
    const newLog: AdminActivityLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      admin_name: adminName,
      action,
      target_type: targetType,
      details,
      timestamp: new Date().toISOString(),
    };
    logs.unshift(newLog);
    if (logs.length > 200) logs.length = 200; // keep last 200 entries
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  },

  // ==========================================================================
  // STAGE 10: PRE-BUILT FORMS LIBRARY CRUD & MULTI-PARTY EXPANSION
  // ==========================================================================

  getPreBuiltForms(activeOnly = false): PreBuiltFormDefinition[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRE_BUILT_FORMS);
      const list: PreBuiltFormDefinition[] = raw ? JSON.parse(raw) : DEFAULT_PRE_BUILT_FORMS;
      return activeOnly ? list.filter((f) => f.is_active) : list;
    } catch {
      return activeOnly ? DEFAULT_PRE_BUILT_FORMS.filter((f) => f.is_active) : DEFAULT_PRE_BUILT_FORMS;
    }
  },

  savePreBuiltForm(
    form: PreBuiltFormDefinition,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; form?: PreBuiltFormDefinition; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const list = this.getPreBuiltForms();
    const idx = list.findIndex((f) => f.id === form.id);
    const nowIso = new Date().toISOString();
    const saved: PreBuiltFormDefinition = {
      ...form,
      id: form.id || `pbf-custom-${Date.now()}`,
      code: (form.code || 'custom').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase(),
      updated_at: nowIso,
      created_at: form.created_at || nowIso,
    };

    if (idx >= 0) {
      list[idx] = saved;
    } else {
      list.push(saved);
    }
    localStorage.setItem(STORAGE_KEYS.PRE_BUILT_FORMS, JSON.stringify(list));
    this.addAdminLog(auth.adminName, 'SAVE_PRE_BUILT_FORM', 'PRE_BUILT_FORM', `Saved pre-built form module "${saved.title}" (${saved.fields.length} fields)`);
    return { success: true, form: saved };
  },

  togglePreBuiltFormActive(
    formId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; form?: PreBuiltFormDefinition; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const list = this.getPreBuiltForms();
    const idx = list.findIndex((f) => f.id === formId);
    if (idx < 0) return { success: false, error: 'PRE_BUILT_FORM_NOT_FOUND' };

    list[idx] = {
      ...list[idx],
      is_active: !list[idx].is_active,
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.PRE_BUILT_FORMS, JSON.stringify(list));
    this.addAdminLog(auth.adminName, 'TOGGLE_PRE_BUILT_FORM', 'PRE_BUILT_FORM', `${list[idx].is_active ? 'Enabled' : 'Disabled'} pre-built form "${list[idx].title}"`);
    return { success: true, form: list[idx] };
  },

  expandFormInstancesForTemplate(instances: TemplateFormInstance[], extraCustomFields: FormField[] = []): FormField[] {
    return expandTemplateFormInstances(instances, this.getPreBuiltForms(), extraCustomFields);
  },

  // ==========================================================================
  // STAGE 5 & STAGE 10: LEGAL TEMPLATES, VERSIONING & WORKFLOW GOVERNANCE
  // ==========================================================================

  getRawStoredLegalTemplates(): LegalFormTemplate[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  getPropertyModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROPERTY_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  savePropertyModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROPERTY_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getPropertyModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROPERTY_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  savePropertyModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROPERTY_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getVehicleModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VEHICLE_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveVehicleModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.VEHICLE_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getVehicleModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VEHICLE_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveVehicleModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.VEHICLE_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getBankBusinessModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveBankBusinessModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getBankBusinessModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveBankBusinessModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getCourtLegalModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.COURT_LEGAL_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveCourtLegalModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COURT_LEGAL_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getCourtLegalModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.COURT_LEGAL_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveCourtLegalModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COURT_LEGAL_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getOverseasModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.OVERSEAS_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveOverseasModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.OVERSEAS_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getOverseasModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.OVERSEAS_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveOverseasModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.OVERSEAS_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getTaxationModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TAXATION_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveTaxationModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TAXATION_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getTaxationModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TAXATION_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveTaxationModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TAXATION_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getLocalGovtModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_GOVT_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveLocalGovtModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LOCAL_GOVT_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getLocalGovtModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.LOCAL_GOVT_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveLocalGovtModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.LOCAL_GOVT_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getIdentityPassportModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.IDENTITY_PASSPORT_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveIdentityPassportModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.IDENTITY_PASSPORT_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getIdentityPassportModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.IDENTITY_PASSPORT_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveIdentityPassportModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.IDENTITY_PASSPORT_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getEmploymentHrModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.EMPLOYMENT_HR_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveEmploymentHrModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EMPLOYMENT_HR_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getEmploymentHrModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.EMPLOYMENT_HR_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveEmploymentHrModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.EMPLOYMENT_HR_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getRevenueDeptModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REVENUE_DEPT_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveRevenueDeptModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.REVENUE_DEPT_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getRevenueDeptModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REVENUE_DEPT_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveRevenueDeptModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.REVENUE_DEPT_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getGovtComplaintsModuleOverrides(): Record<string, LegalFormTemplate> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GOVT_COMPLAINTS_MODULE_OVERRIDES);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  },

  saveGovtComplaintsModuleOverrides(overrides: Record<string, LegalFormTemplate>): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GOVT_COMPLAINTS_MODULE_OVERRIDES, JSON.stringify(overrides));
    } catch {
      // keep safe on tight browser quota
    }
  },

  getGovtComplaintsModuleDeletedIds(): string[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.GOVT_COMPLAINTS_MODULE_DELETED_IDS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
    } catch {
      return [];
    }
  },

  saveGovtComplaintsModuleDeletedIds(ids: string[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.GOVT_COMPLAINTS_MODULE_DELETED_IDS, JSON.stringify(Array.from(new Set(ids))));
    } catch {
      // ignore
    }
  },

  getLegalTemplates(categoryId?: string, subcategoryId?: string): LegalFormTemplate[] {
    const rawStored = this.getRawStoredLegalTemplates();
    const overrides = this.getPropertyModuleOverrides();
    const deletedSet = new Set(this.getPropertyModuleDeletedIds());
    const vehicleOverrides = this.getVehicleModuleOverrides();
    const vehicleDeletedSet = new Set(this.getVehicleModuleDeletedIds());
    const bankBusinessOverrides = this.getBankBusinessModuleOverrides();
    const bankBusinessDeletedSet = new Set(this.getBankBusinessModuleDeletedIds());
    const courtLegalOverrides = this.getCourtLegalModuleOverrides();
    const courtLegalDeletedSet = new Set(this.getCourtLegalModuleDeletedIds());
    const overseasOverrides = this.getOverseasModuleOverrides();
    const overseasDeletedSet = new Set(this.getOverseasModuleDeletedIds());
    const taxationOverrides = this.getTaxationModuleOverrides();
    const taxationDeletedSet = new Set(this.getTaxationModuleDeletedIds());
    const localGovtOverrides = this.getLocalGovtModuleOverrides();
    const localGovtDeletedSet = new Set(this.getLocalGovtModuleDeletedIds());
    const identityPassportOverrides = this.getIdentityPassportModuleOverrides();
    const identityPassportDeletedSet = new Set(this.getIdentityPassportModuleDeletedIds());
    const employmentHrOverrides = this.getEmploymentHrModuleOverrides();
    const employmentHrDeletedSet = new Set(this.getEmploymentHrModuleDeletedIds());
    const revenueDeptOverrides = this.getRevenueDeptModuleOverrides();
    const revenueDeptDeletedSet = new Set(this.getRevenueDeptModuleDeletedIds());
    const govtComplaintsOverrides = this.getGovtComplaintsModuleOverrides();
    const govtComplaintsDeletedSet = new Set(this.getGovtComplaintsModuleDeletedIds());

    const merged: LegalFormTemplate[] = [];
    const seenIds = new Set<string>();

    // 1. Preserve all existing stored templates (including Protected Sale Deed Template ID 2)
    for (const tpl of rawStored) {
      if (!tpl || !tpl.id || seenIds.has(tpl.id)) continue;
      if (
        (deletedSet.has(tpl.id) ||
          vehicleDeletedSet.has(tpl.id) ||
          bankBusinessDeletedSet.has(tpl.id) ||
          courtLegalDeletedSet.has(tpl.id) ||
          overseasDeletedSet.has(tpl.id) ||
          taxationDeletedSet.has(tpl.id) ||
          localGovtDeletedSet.has(tpl.id) ||
          identityPassportDeletedSet.has(tpl.id) ||
          employmentHrDeletedSet.has(tpl.id) ||
          revenueDeptDeletedSet.has(tpl.id) ||
          govtComplaintsDeletedSet.has(tpl.id)) &&
        !isProtectedSystemTemplate(tpl.id)
      ) {
        continue;
      }
      const resolved = !isProtectedSystemTemplate(tpl.id)
        ? overrides[tpl.id] ||
          vehicleOverrides[tpl.id] ||
          bankBusinessOverrides[tpl.id] ||
          courtLegalOverrides[tpl.id] ||
          overseasOverrides[tpl.id] ||
          taxationOverrides[tpl.id] ||
          localGovtOverrides[tpl.id] ||
          identityPassportOverrides[tpl.id] ||
          employmentHrOverrides[tpl.id] ||
          revenueDeptOverrides[tpl.id] ||
          govtComplaintsOverrides[tpl.id] ||
          tpl
        : tpl;
      merged.push(resolved);
      seenIds.add(resolved.id);
    }

    // 2. Include all 54 built-in bilingual Property Documentation & Agreement Module templates
    //    directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtin of PROPERTY_MODULE_TEMPLATES) {
      if (seenIds.has(builtin.id)) continue;
      if (deletedSet.has(builtin.id)) continue;
      const effective = overrides[builtin.id] || builtin;
      merged.push(effective);
      seenIds.add(effective.id);
    }

    // 3. Include any newly created custom Property Module agreements stored in overrides
    for (const [ovId, ovTpl] of Object.entries(overrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || deletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 4. Include all 71 built-in bilingual Category 4 Vehicle Documentation & Agreement templates
    //    directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinVeh of VEHICLE_MODULE_TEMPLATES) {
      if (seenIds.has(builtinVeh.id)) continue;
      if (vehicleDeletedSet.has(builtinVeh.id)) continue;
      const effectiveVeh = vehicleOverrides[builtinVeh.id] || builtinVeh;
      merged.push(effectiveVeh);
      seenIds.add(effectiveVeh.id);
    }

    // 5. Include any newly created custom Vehicle Module agreements stored in vehicle overrides
    for (const [ovId, ovTpl] of Object.entries(vehicleOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || vehicleDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 6. Include all 90 built-in bilingual Category 8 Banking & Business Documentation templates
    //    directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinBB of BANK_BUSINESS_MODULE_TEMPLATES) {
      if (seenIds.has(builtinBB.id)) continue;
      if (bankBusinessDeletedSet.has(builtinBB.id)) continue;
      const effectiveBB = bankBusinessOverrides[builtinBB.id] || builtinBB;
      merged.push(effectiveBB);
      seenIds.add(effectiveBB.id);
    }

    // 7. Include any newly created custom Category 8 Banking & Business documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(bankBusinessOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || bankBusinessDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 8. Include all 53 built-in bilingual Category 6 Court & Legal Documentation templates
    //    directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinCourt of COURT_LEGAL_MODULE_TEMPLATES) {
      if (seenIds.has(builtinCourt.id)) continue;
      if (courtLegalDeletedSet.has(builtinCourt.id)) continue;
      const effectiveCourt = courtLegalOverrides[builtinCourt.id] || builtinCourt;
      merged.push(effectiveCourt);
      seenIds.add(effectiveCourt.id);
    }

    // 9. Include any newly created custom Category 6 Court & Legal documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(courtLegalOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || courtLegalDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 10. Include all 56 built-in bilingual Category 9 Overseas & Immigration Documentation templates
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinOvs of OVERSEAS_MODULE_TEMPLATES) {
      if (seenIds.has(builtinOvs.id)) continue;
      if (overseasDeletedSet.has(builtinOvs.id)) continue;
      const effectiveOvs = overseasOverrides[builtinOvs.id] || builtinOvs;
      merged.push(effectiveOvs);
      seenIds.add(effectiveOvs.id);
    }

    // 11. Include any newly created custom Category 9 Overseas & Immigration documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(overseasOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || overseasDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 12. Include all 66 built-in bilingual Category 10 Taxation, Excise & Income Tax Affairs templates
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinTax of TAXATION_MODULE_TEMPLATES) {
      if (seenIds.has(builtinTax.id)) continue;
      if (taxationDeletedSet.has(builtinTax.id)) continue;
      const effectiveTax = taxationOverrides[builtinTax.id] || builtinTax;
      merged.push(effectiveTax);
      seenIds.add(effectiveTax.id);
    }

    // 13. Include any newly created custom Category 10 Taxation & Excise documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(taxationOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || taxationDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 14. Include all 86 built-in bilingual Category 11 Local Government & Municipal Services templates
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinLg of LOCAL_GOVT_MODULE_TEMPLATES) {
      if (seenIds.has(builtinLg.id)) continue;
      if (localGovtDeletedSet.has(builtinLg.id)) continue;
      const effectiveLg = localGovtOverrides[builtinLg.id] || builtinLg;
      merged.push(effectiveLg);
      seenIds.add(effectiveLg.id);
    }

    // 15. Include any newly created custom Category 11 Local Government & Municipal documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(localGovtOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || localGovtDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 16. Include all 31 built-in bilingual Category 5 Identity Card & Passport templates
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinIdp of IDENTITY_PASSPORT_MODULE_TEMPLATES) {
      if (seenIds.has(builtinIdp.id)) continue;
      if (identityPassportDeletedSet.has(builtinIdp.id)) continue;
      const effectiveIdp = identityPassportOverrides[builtinIdp.id] || builtinIdp;
      merged.push(effectiveIdp);
      seenIds.add(effectiveIdp.id);
    }

    // 17. Include any newly created custom Category 5 Identity Card & Passport documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(identityPassportOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || identityPassportDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 18. Include all 67 built-in bilingual Category 12 Employment, Labour & HR Documentation templates
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinEmp of EMPLOYMENT_HR_MODULE_TEMPLATES) {
      if (seenIds.has(builtinEmp.id)) continue;
      if (employmentHrDeletedSet.has(builtinEmp.id)) continue;
      const effectiveEmp = employmentHrOverrides[builtinEmp.id] || builtinEmp;
      merged.push(effectiveEmp);
      seenIds.add(effectiveEmp.id);
    }

    // 19. Include any newly created custom Category 12 Employment, Labour & HR documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(employmentHrOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || employmentHrDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 20. Include all 126 built-in bilingual Category 3 Revenue Department & Land Administration templates
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinRev of REVENUE_DEPT_MODULE_TEMPLATES) {
      if (seenIds.has(builtinRev.id)) continue;
      if (revenueDeptDeletedSet.has(builtinRev.id)) continue;
      const effectiveRev = revenueDeptOverrides[builtinRev.id] || builtinRev;
      merged.push(effectiveRev);
      seenIds.add(effectiveRev.id);
    }

    // 21. Include any newly created custom Category 3 Revenue Department documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(revenueDeptOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || revenueDeptDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 22. Include all 30 built-in bilingual Categories 13-17 templates (Utilities, Police/FIA, Family/UC, Education, Agriculture)
    for (const builtinNew of NEW_PORTAL_CATEGORIES_13_TO_17_TEMPLATES) {
      if (seenIds.has(builtinNew.id)) continue;
      merged.push(builtinNew);
      seenIds.add(builtinNew.id);
    }

    // 23. Include all 29 built-in bilingual Category 18 templates (Government Departments, Public Complaints & Citizens' Rights)
    //     directly via zero-bloat overlay (0 KB localStorage usage unless edited by Admin)
    for (const builtinCat18 of CATEGORY_18_GOVT_COMPLAINTS_TEMPLATES) {
      if (seenIds.has(builtinCat18.id)) continue;
      if (govtComplaintsDeletedSet.has(builtinCat18.id)) continue;
      const effectiveCat18 = govtComplaintsOverrides[builtinCat18.id] || builtinCat18;
      merged.push(effectiveCat18);
      seenIds.add(effectiveCat18.id);
    }

    // 23b. Include any newly created custom Category 18 documents stored in overrides
    for (const [ovId, ovTpl] of Object.entries(govtComplaintsOverrides)) {
      if (!ovTpl || !ovTpl.id || seenIds.has(ovId) || govtComplaintsDeletedSet.has(ovId)) continue;
      merged.push(ovTpl);
      seenIds.add(ovId);
    }

    // 24. Ensure 100% of legacy single-language templates expose complete bilingual (Urdu + English) fillable drafts
    let list = merged.map((tpl) => ensureBilingualTemplate(tpl));
    if (categoryId) {
      list = list.filter(
        (t) =>
          t.category_id === categoryId ||
          (Array.isArray(t.additional_category_ids) && t.additional_category_ids.includes(categoryId))
      );
    }
    if (subcategoryId) {
      list = list.filter((t) => t.subcategory_id === subcategoryId);
    }
    return list;
  },

  getLegalTemplateById(templateId: string): LegalFormTemplate | null {
    const list = this.getLegalTemplates();
    return list.find((t) => t.id === templateId) || null;
  },

  saveLegalTemplate(template: LegalFormTemplate, adminName = 'Super Admin'): { success: boolean; template: LegalFormTemplate } {
    const nowIso = new Date().toISOString();
    const updated: LegalFormTemplate = {
      ...template,
      workflow_status: template.workflow_status || 'published',
      shared_with_guests: false,
      created_by_admin: true,
      created_at: template.created_at || nowIso,
      updated_at: nowIso,
    };

    const isPropOverlay =
      PROPERTY_MODULE_BUILTIN_ID_SET.has(updated.id) || updated.is_property_module === true;
    const isVehOverlay =
      !isPropOverlay &&
      (VEHICLE_MODULE_BUILTIN_ID_SET.has(updated.id) || updated.is_vehicle_module === true);
    const isBankBusinessOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      (BANK_BUSINESS_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_bank_business_module === true);
    const isCourtLegalOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      (COURT_LEGAL_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_court_legal_module === true);
    const isOverseasOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      (OVERSEAS_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_overseas_module === true);
    const isTaxationOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      !isOverseasOverlay &&
      (TAXATION_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_taxation_module === true);
    const isLocalGovtOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      !isOverseasOverlay &&
      !isTaxationOverlay &&
      (LOCAL_GOVT_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_local_govt_module === true);
    const isIdentityPassportOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      !isOverseasOverlay &&
      !isTaxationOverlay &&
      !isLocalGovtOverlay &&
      (IDENTITY_PASSPORT_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_identity_passport_module === true);
    const isEmploymentHrOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      !isOverseasOverlay &&
      !isTaxationOverlay &&
      !isLocalGovtOverlay &&
      !isIdentityPassportOverlay &&
      (EMPLOYMENT_HR_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_employment_hr_module === true);
    const isRevenueDeptOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      !isOverseasOverlay &&
      !isTaxationOverlay &&
      !isLocalGovtOverlay &&
      !isIdentityPassportOverlay &&
      !isEmploymentHrOverlay &&
      (REVENUE_DEPT_MODULE_TEMPLATE_ID_SET.has(updated.id) || updated.is_revenue_dept_module === true);
    const isGovtComplaintsOverlay =
      !isPropOverlay &&
      !isVehOverlay &&
      !isBankBusinessOverlay &&
      !isCourtLegalOverlay &&
      !isOverseasOverlay &&
      !isTaxationOverlay &&
      !isLocalGovtOverlay &&
      !isIdentityPassportOverlay &&
      !isEmploymentHrOverlay &&
      !isRevenueDeptOverlay &&
      CATEGORY_18_TEMPLATE_ID_SET.has(updated.id);

    if (isPropOverlay) {
      const overrides = this.getPropertyModuleOverrides();
      overrides[updated.id] = updated;
      this.savePropertyModuleOverrides(overrides);

      const deletedIds = this.getPropertyModuleDeletedIds();
      if (deletedIds.includes(updated.id)) {
        this.savePropertyModuleDeletedIds(deletedIds.filter((id) => id !== updated.id));
      }

      // Keep mae_legal_templates free of duplicate property module copies
      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isVehOverlay) {
      const vehOverrides = this.getVehicleModuleOverrides();
      vehOverrides[updated.id] = updated;
      this.saveVehicleModuleOverrides(vehOverrides);

      const deletedVehIds = this.getVehicleModuleDeletedIds();
      if (deletedVehIds.includes(updated.id)) {
        this.saveVehicleModuleDeletedIds(deletedVehIds.filter((id) => id !== updated.id));
      }

      // Keep mae_legal_templates free of duplicate vehicle module copies
      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isBankBusinessOverlay) {
      const bbOverrides = this.getBankBusinessModuleOverrides();
      bbOverrides[updated.id] = updated;
      this.saveBankBusinessModuleOverrides(bbOverrides);

      const deletedBBIds = this.getBankBusinessModuleDeletedIds();
      if (deletedBBIds.includes(updated.id)) {
        this.saveBankBusinessModuleDeletedIds(deletedBBIds.filter((id) => id !== updated.id));
      }

      // Keep mae_legal_templates free of duplicate banking & business module copies
      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isCourtLegalOverlay) {
      const courtOverrides = this.getCourtLegalModuleOverrides();
      courtOverrides[updated.id] = updated;
      this.saveCourtLegalModuleOverrides(courtOverrides);

      const deletedCourtIds = this.getCourtLegalModuleDeletedIds();
      if (deletedCourtIds.includes(updated.id)) {
        this.saveCourtLegalModuleDeletedIds(deletedCourtIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isOverseasOverlay) {
      const ovsOverrides = this.getOverseasModuleOverrides();
      ovsOverrides[updated.id] = updated;
      this.saveOverseasModuleOverrides(ovsOverrides);

      const deletedOvsIds = this.getOverseasModuleDeletedIds();
      if (deletedOvsIds.includes(updated.id)) {
        this.saveOverseasModuleDeletedIds(deletedOvsIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isTaxationOverlay) {
      const taxOverrides = this.getTaxationModuleOverrides();
      taxOverrides[updated.id] = updated;
      this.saveTaxationModuleOverrides(taxOverrides);

      const deletedTaxIds = this.getTaxationModuleDeletedIds();
      if (deletedTaxIds.includes(updated.id)) {
        this.saveTaxationModuleDeletedIds(deletedTaxIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isLocalGovtOverlay) {
      const lgOverrides = this.getLocalGovtModuleOverrides();
      lgOverrides[updated.id] = updated;
      this.saveLocalGovtModuleOverrides(lgOverrides);

      const deletedLgIds = this.getLocalGovtModuleDeletedIds();
      if (deletedLgIds.includes(updated.id)) {
        this.saveLocalGovtModuleDeletedIds(deletedLgIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isIdentityPassportOverlay) {
      const idpOverrides = this.getIdentityPassportModuleOverrides();
      idpOverrides[updated.id] = updated;
      this.saveIdentityPassportModuleOverrides(idpOverrides);

      const deletedIdpIds = this.getIdentityPassportModuleDeletedIds();
      if (deletedIdpIds.includes(updated.id)) {
        this.saveIdentityPassportModuleDeletedIds(deletedIdpIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isEmploymentHrOverlay) {
      const empOverrides = this.getEmploymentHrModuleOverrides();
      empOverrides[updated.id] = updated;
      this.saveEmploymentHrModuleOverrides(empOverrides);

      const deletedEmpIds = this.getEmploymentHrModuleDeletedIds();
      if (deletedEmpIds.includes(updated.id)) {
        this.saveEmploymentHrModuleDeletedIds(deletedEmpIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isRevenueDeptOverlay) {
      const revOverrides = this.getRevenueDeptModuleOverrides();
      revOverrides[updated.id] = updated;
      this.saveRevenueDeptModuleOverrides(revOverrides);

      const deletedRevIds = this.getRevenueDeptModuleDeletedIds();
      if (deletedRevIds.includes(updated.id)) {
        this.saveRevenueDeptModuleDeletedIds(deletedRevIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else if (isGovtComplaintsOverlay) {
      const govtOverrides = this.getGovtComplaintsModuleOverrides();
      govtOverrides[updated.id] = updated;
      this.saveGovtComplaintsModuleOverrides(govtOverrides);

      const deletedGovtIds = this.getGovtComplaintsModuleDeletedIds();
      if (deletedGovtIds.includes(updated.id)) {
        this.saveGovtComplaintsModuleDeletedIds(deletedGovtIds.filter((id) => id !== updated.id));
      }

      const rawStored = this.getRawStoredLegalTemplates();
      const cleanedRaw = rawStored.filter((t) => t.id !== updated.id);
      if (cleanedRaw.length !== rawStored.length) {
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
        } catch {
          // ignore
        }
      }
    } else {
      const rawStored = this.getRawStoredLegalTemplates().filter(
        (t) =>
          !PROPERTY_MODULE_BUILTIN_ID_SET.has(t.id) &&
          !VEHICLE_MODULE_BUILTIN_ID_SET.has(t.id) &&
          !BANK_BUSINESS_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !COURT_LEGAL_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !OVERSEAS_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !TAXATION_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !LOCAL_GOVT_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !IDENTITY_PASSPORT_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !EMPLOYMENT_HR_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !REVENUE_DEPT_MODULE_TEMPLATE_ID_SET.has(t.id) &&
          !CATEGORY_18_TEMPLATE_ID_SET.has(t.id)
      );
      const idx = rawStored.findIndex((t) => t.id === updated.id);
      if (idx >= 0) {
        rawStored[idx] = updated;
      } else {
        rawStored.push(updated);
      }
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(rawStored));
      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('templates', rawStored, adminName))
          .catch(() => {});
      }
    }

    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }

    this.addAdminLog(
      adminName,
      'SAVE_LEGAL_TEMPLATE',
      'TEMPLATE',
      `Saved legal template "${updated.title}" (${updated.title_ur}) - Version: ${updated.version}`
    );
    return { success: true, template: updated };
  },

  deleteLegalTemplate(
    templateId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(templateId)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Existing Sale Deed system template cannot be deleted.',
      };
    }

    const linkedDocs = this.getAllDocumentsForAdmin().filter((d) => d.template_id === templateId);
    if (linkedDocs.length > 0) {
      return {
        success: false,
        error: `TEMPLATE_HAS_DOCUMENTS: ${linkedDocs.length} generated document(s) reference this template.`,
      };
    }

    const liveList = this.getLegalTemplates();
    const target = liveList.find((t) => t.id === templateId);
    if (isProtectedSystemTemplate(target)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Existing Sale Deed system template cannot be deleted.',
      };
    }

    // Remove from overrides & mark deleted if it's one of the 54 built-in agreements
    const overrides = this.getPropertyModuleOverrides();
    if (overrides[templateId]) {
      delete overrides[templateId];
      this.savePropertyModuleOverrides(overrides);
    }
    if (PROPERTY_MODULE_BUILTIN_ID_SET.has(templateId)) {
      const deletedIds = this.getPropertyModuleDeletedIds();
      if (!deletedIds.includes(templateId)) {
        this.savePropertyModuleDeletedIds([...deletedIds, templateId]);
      }
    }

    // Remove from vehicle overrides & mark deleted if it's one of the 71 built-in vehicle agreements
    const vehicleOverrides = this.getVehicleModuleOverrides();
    if (vehicleOverrides[templateId]) {
      delete vehicleOverrides[templateId];
      this.saveVehicleModuleOverrides(vehicleOverrides);
    }
    if (VEHICLE_MODULE_BUILTIN_ID_SET.has(templateId)) {
      const deletedVehIds = this.getVehicleModuleDeletedIds();
      if (!deletedVehIds.includes(templateId)) {
        this.saveVehicleModuleDeletedIds([...deletedVehIds, templateId]);
      }
    }

    // Remove from banking & business overrides & mark deleted if it's one of the 90 built-in Category 8 templates
    const bankBusinessOverrides = this.getBankBusinessModuleOverrides();
    if (bankBusinessOverrides[templateId]) {
      delete bankBusinessOverrides[templateId];
      this.saveBankBusinessModuleOverrides(bankBusinessOverrides);
    }
    if (BANK_BUSINESS_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedBBIds = this.getBankBusinessModuleDeletedIds();
      if (!deletedBBIds.includes(templateId)) {
        this.saveBankBusinessModuleDeletedIds([...deletedBBIds, templateId]);
      }
    }

    // Remove from court & legal overrides & mark deleted if it's one of the 53 built-in Category 6 templates
    const courtLegalOverrides = this.getCourtLegalModuleOverrides();
    if (courtLegalOverrides[templateId]) {
      delete courtLegalOverrides[templateId];
      this.saveCourtLegalModuleOverrides(courtLegalOverrides);
    }
    if (COURT_LEGAL_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedCourtIds = this.getCourtLegalModuleDeletedIds();
      if (!deletedCourtIds.includes(templateId)) {
        this.saveCourtLegalModuleDeletedIds([...deletedCourtIds, templateId]);
      }
    }

    // Remove from overseas & immigration overrides & mark deleted if it's one of the 56 built-in Category 9 templates
    const overseasOverrides = this.getOverseasModuleOverrides();
    if (overseasOverrides[templateId]) {
      delete overseasOverrides[templateId];
      this.saveOverseasModuleOverrides(overseasOverrides);
    }
    if (OVERSEAS_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedOvsIds = this.getOverseasModuleDeletedIds();
      if (!deletedOvsIds.includes(templateId)) {
        this.saveOverseasModuleDeletedIds([...deletedOvsIds, templateId]);
      }
    }

    // Remove from taxation & excise overrides & mark deleted if it's one of the 66 built-in Category 10 templates
    const taxationOverrides = this.getTaxationModuleOverrides();
    if (taxationOverrides[templateId]) {
      delete taxationOverrides[templateId];
      this.saveTaxationModuleOverrides(taxationOverrides);
    }
    if (TAXATION_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedTaxIds = this.getTaxationModuleDeletedIds();
      if (!deletedTaxIds.includes(templateId)) {
        this.saveTaxationModuleDeletedIds([...deletedTaxIds, templateId]);
      }
    }

    // Remove from local government & municipal overrides & mark deleted if it's one of the 86 built-in Category 11 templates
    const localGovtOverrides = this.getLocalGovtModuleOverrides();
    if (localGovtOverrides[templateId]) {
      delete localGovtOverrides[templateId];
      this.saveLocalGovtModuleOverrides(localGovtOverrides);
    }
    if (LOCAL_GOVT_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedLgIds = this.getLocalGovtModuleDeletedIds();
      if (!deletedLgIds.includes(templateId)) {
        this.saveLocalGovtModuleDeletedIds([...deletedLgIds, templateId]);
      }
    }

    // Remove from identity & passport overrides & mark deleted if it's one of the 31 built-in Category 5 templates
    const identityPassportOverrides = this.getIdentityPassportModuleOverrides();
    if (identityPassportOverrides[templateId]) {
      delete identityPassportOverrides[templateId];
      this.saveIdentityPassportModuleOverrides(identityPassportOverrides);
    }
    if (IDENTITY_PASSPORT_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedIdpIds = this.getIdentityPassportModuleDeletedIds();
      if (!deletedIdpIds.includes(templateId)) {
        this.saveIdentityPassportModuleDeletedIds([...deletedIdpIds, templateId]);
      }
    }

    // Remove from employment, labour & HR overrides & mark deleted if it's one of the 67 built-in Category 12 templates
    const employmentHrOverrides = this.getEmploymentHrModuleOverrides();
    if (employmentHrOverrides[templateId]) {
      delete employmentHrOverrides[templateId];
      this.saveEmploymentHrModuleOverrides(employmentHrOverrides);
    }
    if (EMPLOYMENT_HR_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedEmpIds = this.getEmploymentHrModuleDeletedIds();
      if (!deletedEmpIds.includes(templateId)) {
        this.saveEmploymentHrModuleDeletedIds([...deletedEmpIds, templateId]);
      }
    }

    // Remove from revenue department & land administration overrides & mark deleted if it's one of the 126 built-in Category 3 templates
    const revenueDeptOverrides = this.getRevenueDeptModuleOverrides();
    if (revenueDeptOverrides[templateId]) {
      delete revenueDeptOverrides[templateId];
      this.saveRevenueDeptModuleOverrides(revenueDeptOverrides);
    }
    if (REVENUE_DEPT_MODULE_TEMPLATE_ID_SET.has(templateId)) {
      const deletedRevIds = this.getRevenueDeptModuleDeletedIds();
      if (!deletedRevIds.includes(templateId)) {
        this.saveRevenueDeptModuleDeletedIds([...deletedRevIds, templateId]);
      }
    }

    // Remove from Category 18 overrides & mark deleted if it's one of the 29 built-in Category 18 templates
    const govtComplaintsOverrides = this.getGovtComplaintsModuleOverrides();
    if (govtComplaintsOverrides[templateId]) {
      delete govtComplaintsOverrides[templateId];
      this.saveGovtComplaintsModuleOverrides(govtComplaintsOverrides);
    }
    if (CATEGORY_18_TEMPLATE_ID_SET.has(templateId)) {
      const deletedGovtIds = this.getGovtComplaintsModuleDeletedIds();
      if (!deletedGovtIds.includes(templateId)) {
        this.saveGovtComplaintsModuleDeletedIds([...deletedGovtIds, templateId]);
      }
    }

    const rawStored = this.getRawStoredLegalTemplates();
    const nextRaw = rawStored.filter((t) => t.id !== templateId);
    if (nextRaw.length !== rawStored.length) {
      localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(nextRaw));
      if (typeof window !== 'undefined') {
        import('./firebaseSync')
          .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('templates', nextRaw, auth.adminName))
          .catch(() => {});
      }
    }

    const versions = this.getTemplateVersions();
    const nextVersions = versions.filter((v) => v.template_id !== templateId);
    if (nextVersions.length !== versions.length) {
      try {
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(nextVersions));
      } catch {
        // ignore
      }
    }

    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }

    this.addAdminLog(
      auth.adminName,
      'DELETE_LEGAL_TEMPLATE',
      'TEMPLATE',
      `Deleted template "${target?.title || templateId}" (${templateId})`
    );
    return { success: true };
  },

  // =========================================================================
  // PROPERTY DOCUMENTATION & AGREEMENT MANAGEMENT MODULE (CATEGORY 1)
  // =========================================================================

  getPropertyModuleBackups(): PropertyModuleBackupSnapshot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROPERTY_MODULE_BACKUPS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  createPropertyModuleBackup(
    reason = 'Manual Admin Backup',
    createdBy = 'System Migration'
  ): PropertyModuleBackupSnapshot {
    const allTemplates = this.getLegalTemplates();
    const rawTemplates = this.getRawStoredLegalTemplates().filter(
      (t) => !PROPERTY_MODULE_BUILTIN_ID_SET.has(t.id)
    );
    const existingCategories = this.getCategories();
    const overrides = this.getPropertyModuleOverrides();
    const deletedIds = this.getPropertyModuleDeletedIds();

    // Keep snapshot compact so it NEVER overflows browser 5MB localStorage quota
    const rawJsonSize = JSON.stringify(rawTemplates).length;
    const snapshot: PropertyModuleBackupSnapshot = {
      id: `pm-bkp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      template_count: allTemplates.length,
      category_count: existingCategories.length,
      templates: rawJsonSize < 650_000 ? JSON.parse(JSON.stringify(rawTemplates)) : [],
      categories: JSON.parse(JSON.stringify(existingCategories)),
      template_versions: [],
      property_overrides: JSON.parse(JSON.stringify(overrides)),
      property_deleted_ids: [...deletedIds],
    };
    const history = this.getPropertyModuleBackups();
    // Keep latest 5 compact snapshots
    const nextHistory = [snapshot, ...history].slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEYS.PROPERTY_MODULE_BACKUPS, JSON.stringify(nextHistory));
    } catch {
      try {
        const slimSnapshot: PropertyModuleBackupSnapshot = {
          ...snapshot,
          templates: [],
          categories: [],
        };
        localStorage.setItem(STORAGE_KEYS.PROPERTY_MODULE_BACKUPS, JSON.stringify([slimSnapshot]));
      } catch {
        // ignore quota overflow
      }
    }
    return snapshot;
  },

  restorePropertyModuleBackup(
    backupId: string,
    actingUser: User | string
  ): { success: boolean; error?: string; restoredCount?: number } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const backups = this.getPropertyModuleBackups();
    const target = backups.find((b) => b.id === backupId);
    if (!target) return { success: false, error: 'BACKUP_NOT_FOUND' };

    if (target.property_overrides !== undefined) {
      this.savePropertyModuleOverrides(target.property_overrides);
    }
    if (Array.isArray(target.property_deleted_ids)) {
      this.savePropertyModuleDeletedIds(target.property_deleted_ids);
    }
    if (Array.isArray(target.templates) && target.templates.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(target.templates));
      } catch {
        // ignore quota overflow
      }
    }
    if (Array.isArray(target.categories) && target.categories.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(target.categories));
      } catch {
        // ignore
      }
    }
    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }
    this.addAdminLog(
      auth.adminName,
      'RESTORE_PROPERTY_MODULE_BACKUP',
      'TEMPLATE',
      `Restored backup ${target.id} (${target.template_count} templates)`
    );
    return { success: true, restoredCount: this.getLegalTemplates().length };
  },

  seedPropertyDocumentationModule(options?: {
    createBackupFirst?: boolean;
    updatePackages?: boolean;
    actingUser?: User | string;
  }): { inserted: number; skippedDuplicates: number; backupId?: string } {
    const nowIso = new Date().toISOString();
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const bkp = this.createPropertyModuleBackup(
        'Automatic pre-migration backup before Property Documentation Module V12',
        typeof options?.actingUser === 'string'
          ? options.actingUser
          : options?.actingUser?.full_name || 'System Migration'
      );
      backupId = bkp.id;
    }

    // Cleanup any oversized V11 built-in copies in mae_legal_templates / mae_legal_template_versions
    // so browser localStorage never overflows 5MB (built-ins are served dynamically via overlay!)
    const rawStored = this.getRawStoredLegalTemplates();
    const cleanedRaw = rawStored.filter((t) => !t || !PROPERTY_MODULE_BUILTIN_ID_SET.has(t.id));
    if (cleanedRaw.length !== rawStored.length) {
      try {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
      } catch {
        // ignore
      }
    }
    try {
      const rawVers = this.getTemplateVersions();
      const cleanedVers = rawVers.filter((v) => !v || !v.id?.startsWith('tplv-pm-'));
      if (cleanedVers.length !== rawVers.length) {
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(cleanedVers));
      }
    } catch {
      // ignore
    }

    // Restore any deleted built-in property module templates only when explicitly requested
    const deletedSet = new Set(this.getPropertyModuleDeletedIds());
    let inserted = 0;
    let skippedDuplicates = 0;

    for (const seedTpl of PROPERTY_MODULE_TEMPLATES) {
      if (isProtectedSystemTemplate(seedTpl.id)) {
        skippedDuplicates += 1;
        continue;
      }
      if (deletedSet.has(seedTpl.id)) {
        deletedSet.delete(seedTpl.id);
        inserted += 1;
      } else {
        skippedDuplicates += 1;
      }
    }

    if (inserted > 0) {
      this.savePropertyModuleDeletedIds(Array.from(deletedSet));
    }

    // Ensure active packages with explicit template allowlists include all 54 Property Module IDs
    if (options?.updatePackages !== false) {
      try {
        const storedPkgs = this.getPackages();
        const pmIds = PROPERTY_MODULE_TEMPLATES.map((t) => t.id);
        let pkgsDirty = false;
        const nextPkgs = storedPkgs.map((pkg) => {
          if (pkg.is_active === false) return pkg;
          if (!Array.isArray(pkg.allowed_template_ids) || pkg.allowed_template_ids.length === 0) {
            return pkg;
          }
          const allowsCat1 =
            !Array.isArray(pkg.allowed_category_ids) ||
            pkg.allowed_category_ids.length === 0 ||
            pkg.allowed_category_ids.includes('cat-property');
          if (!allowsCat1) return pkg;

          const merged = Array.from(new Set([...pkg.allowed_template_ids, ...pmIds]));
          if (merged.length !== pkg.allowed_template_ids.length) {
            pkgsDirty = true;
            return { ...pkg, allowed_template_ids: merged, updated_at: nowIso };
          }
          return pkg;
        });
        if (pkgsDirty) {
          localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
        }
      } catch {
        // ignore package sync error
      }
    }

    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }

    return { inserted, skippedDuplicates, backupId };
  },

  getPropertyAgreementsByCategory(
    propertyCatId?: PropertyDocCategoryId | 'all',
    viewerUser?: User | null
  ): LegalFormTemplate[] {
    const source = viewerUser
      ? viewerUser.role === 'vendor'
        ? this.getVendorPermittedTemplates(viewerUser, 'cat-property')
        : this.getVisibleTemplatesForViewer(viewerUser).filter((t) => t.category_id === 'cat-property')
      : this.getLegalTemplates('cat-property');

    const filtered =
      !propertyCatId || propertyCatId === 'all'
        ? source
        : source.filter((tpl) => getTemplatePropertyCategoryIds(tpl).includes(propertyCatId));

    return [...filtered].sort((a, b) => {
      const oa = a.display_order ?? 9999;
      const ob = b.display_order ?? 9999;
      if (oa !== ob) return oa - ob;
      return (a.title || '').localeCompare(b.title || '');
    });
  },

  savePropertyAgreementAdmin(
    template: LegalFormTemplate,
    actingUser: User | string
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(template.id)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Existing Sale Deed Template ID 2 / protected system template cannot be modified here.',
      };
    }

    const defaultVariant = resolveActiveTemplateVariant(template, template.default_template_lang);
    const normalized: LegalFormTemplate = {
      ...template,
      category_id: 'cat-property',
      subcategory_id: '',
      is_property_module: true,
      language: defaultVariant.language,
      fixed_legal_text: defaultVariant.body_text || template.fixed_legal_text,
      body_template_ur:
        template.template_variants?.find((v) => v.language === 'ur' && v.is_default)?.body_text ||
        template.template_variants?.find((v) => v.language === 'ur')?.body_text ||
        template.body_template_ur,
      body_template_en:
        template.template_variants?.find((v) => v.language === 'en' && v.is_default)?.body_text ||
        template.template_variants?.find((v) => v.language === 'en')?.body_text ||
        template.body_template_en,
      default_template_lang: defaultVariant.language,
      property_category_ids:
        Array.isArray(template.property_category_ids) && template.property_category_ids.length > 0
          ? Array.from(new Set(template.property_category_ids))
          : ['prop-residential'],
      version: Math.max(1, template.version || 1),
      workflow_status: template.workflow_status || 'published',
      shared_with_guests: false,
      shared_with_normal_users: template.shared_with_normal_users !== false,
      shared_with_vendors: template.shared_with_vendors !== false,
      created_by_admin: true,
    };

    const res = this.saveLegalTemplate(normalized, auth.adminName);

    // Ensure active packages with allowlists include newly created property agreements
    try {
      const storedPkgs = this.getPackages();
      let pkgsDirty = false;
      const nextPkgs = storedPkgs.map((pkg) => {
        if (pkg.is_active === false) return pkg;
        if (!Array.isArray(pkg.allowed_template_ids) || pkg.allowed_template_ids.length === 0) return pkg;
        const allowsCat1 =
          !Array.isArray(pkg.allowed_category_ids) ||
          pkg.allowed_category_ids.length === 0 ||
          pkg.allowed_category_ids.includes('cat-property');
        if (!allowsCat1 || pkg.allowed_template_ids.includes(res.template.id)) return pkg;
        pkgsDirty = true;
        return {
          ...pkg,
          allowed_template_ids: [...pkg.allowed_template_ids, res.template.id],
          updated_at: new Date().toISOString(),
        };
      });
      if (pkgsDirty) {
        localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(nextPkgs));
      }
    } catch {
      // ignore
    }

    return { success: true, template: res.template };
  },

  togglePropertyAgreementStatusAdmin(
    templateId: string,
    isActive: boolean,
    actingUser: User | string
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(templateId)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Protected system Sale Deed template status cannot be altered here.',
      };
    }

    const existing = this.getLegalTemplateById(templateId);
    if (!existing) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const updated: LegalFormTemplate = {
      ...existing,
      is_active: isActive,
      workflow_status: isActive ? 'published' : 'archived',
      updated_at: new Date().toISOString(),
    };
    const res = this.saveLegalTemplate(updated, auth.adminName);
    return { success: true, template: res.template };
  },

  deletePropertyAgreementAdmin(
    templateId: string,
    actingUser: User | string
  ): { success: boolean; error?: string } {
    return this.deleteLegalTemplate(templateId, actingUser);
  },

  // =========================================================================
  // VEHICLE DOCUMENTATION & AGREEMENT MANAGEMENT MODULE (CATEGORY 4 ONLY)
  // =========================================================================

  getVehicleModuleBackups(): VehicleModuleBackupSnapshot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VEHICLE_MODULE_BACKUPS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  createVehicleModuleBackup(
    reason = 'Manual Admin Backup (Category 4 Vehicles)',
    createdBy = 'System Migration'
  ): VehicleModuleBackupSnapshot {
    const cat4Templates = this.getLegalTemplates('cat-stamps');
    const vehicleOverrides = this.getVehicleModuleOverrides();
    const vehicleDeletedIds = this.getVehicleModuleDeletedIds();
    const existingCategories = this.getCategories();

    const snapshot: VehicleModuleBackupSnapshot = {
      id: `vm-bkp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      template_count: cat4Templates.length,
      category_count: existingCategories.length,
      templates: [],
      categories: JSON.parse(JSON.stringify(existingCategories)),
      template_versions: [],
      vehicle_overrides: JSON.parse(JSON.stringify(vehicleOverrides)),
      vehicle_deleted_ids: [...vehicleDeletedIds],
    };
    const history = this.getVehicleModuleBackups();
    const nextHistory = [snapshot, ...history].slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEYS.VEHICLE_MODULE_BACKUPS, JSON.stringify(nextHistory));
    } catch {
      try {
        localStorage.setItem(STORAGE_KEYS.VEHICLE_MODULE_BACKUPS, JSON.stringify([snapshot]));
      } catch {
        // ignore quota overflow
      }
    }
    return snapshot;
  },

  restoreVehicleModuleBackup(
    backupId: string,
    actingUser: User | string
  ): { success: boolean; error?: string; restoredCount?: number } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const backups = this.getVehicleModuleBackups();
    const target = backups.find((b) => b.id === backupId);
    if (!target) return { success: false, error: 'BACKUP_NOT_FOUND' };

    if (target.vehicle_overrides !== undefined) {
      this.saveVehicleModuleOverrides(target.vehicle_overrides);
    }
    if (Array.isArray(target.vehicle_deleted_ids)) {
      this.saveVehicleModuleDeletedIds(target.vehicle_deleted_ids);
    }
    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }
    this.addAdminLog(
      auth.adminName,
      'RESTORE_VEHICLE_MODULE_BACKUP',
      'TEMPLATE',
      `Restored Category 4 Vehicle backup ${target.id} (${target.template_count} templates)`
    );
    return { success: true, restoredCount: this.getLegalTemplates('cat-stamps').length };
  },

  seedVehicleDocumentationModule(options?: {
    createBackupFirst?: boolean;
    actingUser?: User | string;
  }): { inserted: number; skippedDuplicates: number; backupId?: string } {
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const bkp = this.createVehicleModuleBackup(
        'Automatic backup before Category 4 Vehicle Documentation Module sync',
        typeof options?.actingUser === 'string'
          ? options.actingUser
          : options?.actingUser?.full_name || 'System Migration'
      );
      backupId = bkp.id;
    }

    // Update ONLY Category 4 (id: 'cat-stamps') display label & description; never touch any other category or package
    try {
      const storedCats = this.getCategories();
      let catsDirty = false;
      const nextCats = storedCats.map((cat) => {
        if (cat.id !== 'cat-stamps') return cat;
        if (
          cat.name === '04. Vehicles & Agreements' &&
          cat.name_ur === '4. گاڑیاں اور معاہدے' &&
          cat.icon === 'Car'
        ) {
          return cat;
        }
        catsDirty = true;
        return {
          ...cat,
          name: '04. Vehicles & Agreements',
          name_ur: '4. گاڑیاں اور معاہدے',
          icon: 'Car',
          description:
            'Complete Vehicle Documentation & Agreements: Sale, Purchase, Bayana, Installments, Ownership Transfer, Rent & Lease, Commercial Hire, Partnership/Finance, Repair & Affidavits.',
          description_ur:
            'گاڑیوں کے مکمل قانونی معاہدے اور دستاویزات: خرید و فروخت، بیعانہ، اقساط، ملکیت منتقلی، کرایہ و لیز، کمرشل ٹرانسپورٹ، شراکت و فنانس، مرمت اور بیاناتِ حلفی۔',
        };
      });
      if (catsDirty) {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(nextCats));
      }
    } catch {
      // ignore storage write error
    }

    // Keep mae_legal_templates free of duplicate built-in vehicle copies (served via zero-bloat overlay)
    const rawStored = this.getRawStoredLegalTemplates();
    const cleanedRaw = rawStored.filter((t) => !t || !VEHICLE_MODULE_BUILTIN_ID_SET.has(t.id));
    if (cleanedRaw.length !== rawStored.length) {
      try {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
      } catch {
        // ignore
      }
    }

    // Restore any previously deleted built-in vehicle agreements if requested
    const deletedSet = new Set(this.getVehicleModuleDeletedIds());
    let inserted = 0;
    let skippedDuplicates = 0;

    for (const seedTpl of VEHICLE_MODULE_TEMPLATES) {
      if (isProtectedSystemTemplate(seedTpl.id)) {
        skippedDuplicates += 1;
        continue;
      }
      if (deletedSet.has(seedTpl.id)) {
        deletedSet.delete(seedTpl.id);
        inserted += 1;
      } else {
        skippedDuplicates += 1;
      }
    }

    if (inserted > 0) {
      this.saveVehicleModuleDeletedIds(Array.from(deletedSet));
    }

    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }

    return { inserted, skippedDuplicates, backupId };
  },

  getVehicleAgreementsByCategory(
    vehicleCatId?: VehicleDocCategoryId | 'all',
    viewerUser?: User | null
  ): LegalFormTemplate[] {
    const source = viewerUser
      ? viewerUser.role === 'vendor'
        ? this.getVendorPermittedTemplates(viewerUser, 'cat-stamps')
        : this.getVisibleTemplatesForViewer(viewerUser).filter((t) => t.category_id === 'cat-stamps')
      : this.getLegalTemplates('cat-stamps');

    const filtered =
      !vehicleCatId || vehicleCatId === 'all'
        ? source
        : source.filter((tpl) => getTemplateVehicleCategoryIds(tpl).includes(vehicleCatId));

    return [...filtered].sort((a, b) => {
      const oa = a.display_order ?? 9999;
      const ob = b.display_order ?? 9999;
      if (oa !== ob) return oa - ob;
      return (a.title || '').localeCompare(b.title || '');
    });
  },

  saveVehicleAgreementAdmin(
    template: LegalFormTemplate,
    actingUser: User | string
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(template.id)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Protected system template cannot be modified here.',
      };
    }

    const defaultVariant = resolveActiveTemplateVariant(template, template.default_template_lang);
    const normalized: LegalFormTemplate = {
      ...template,
      category_id: 'cat-stamps',
      subcategory_id: '',
      is_vehicle_module: true,
      language: defaultVariant.language,
      fixed_legal_text: defaultVariant.body_text || template.fixed_legal_text,
      body_template_ur:
        template.template_variants?.find((v) => v.language === 'ur' && v.is_default)?.body_text ||
        template.template_variants?.find((v) => v.language === 'ur')?.body_text ||
        template.body_template_ur,
      body_template_en:
        template.template_variants?.find((v) => v.language === 'en' && v.is_default)?.body_text ||
        template.template_variants?.find((v) => v.language === 'en')?.body_text ||
        template.body_template_en,
      default_template_lang: defaultVariant.language,
      vehicle_category_ids:
        Array.isArray(template.vehicle_category_ids) && template.vehicle_category_ids.length > 0
          ? Array.from(new Set(template.vehicle_category_ids))
          : ['veh-car'],
      version: Math.max(1, template.version || 1),
      workflow_status: template.workflow_status || 'published',
      shared_with_guests: false,
      shared_with_normal_users: template.shared_with_normal_users !== false,
      shared_with_vendors: template.shared_with_vendors !== false,
      created_by_admin: true,
    };

    const res = this.saveLegalTemplate(normalized, auth.adminName);
    return { success: true, template: res.template };
  },

  toggleVehicleAgreementStatusAdmin(
    templateId: string,
    isActive: boolean,
    actingUser: User | string
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(templateId)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Protected system template status cannot be altered here.',
      };
    }

    const existing = this.getLegalTemplateById(templateId);
    if (!existing) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const updated: LegalFormTemplate = {
      ...existing,
      is_active: isActive,
      workflow_status: isActive ? 'published' : 'archived',
      updated_at: new Date().toISOString(),
    };
    const res = this.saveLegalTemplate(updated, auth.adminName);
    return { success: true, template: res.template };
  },

  deleteVehicleAgreementAdmin(
    templateId: string,
    actingUser: User | string
  ): { success: boolean; error?: string } {
    return this.deleteLegalTemplate(templateId, actingUser);
  },

  // =========================================================================
  // BANKING & BUSINESS DOCUMENTATION MODULE (CATEGORY 8 ONLY)
  // =========================================================================

  getBankBusinessModuleBackups(): BankBusinessModuleBackupSnapshot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_BACKUPS);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  createBankBusinessModuleBackup(
    reason = 'Manual Admin Backup (Category 8 Banking & Business)',
    createdBy = 'System Migration'
  ): BankBusinessModuleBackupSnapshot {
    const cat8Templates = this.getLegalTemplates('cat-bank-business');
    const bankBusinessOverrides = this.getBankBusinessModuleOverrides();
    const bankBusinessDeletedIds = this.getBankBusinessModuleDeletedIds();
    const existingCategories = this.getCategories();

    const snapshot: BankBusinessModuleBackupSnapshot = {
      id: `bb-bkp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: new Date().toISOString(),
      reason,
      created_by: createdBy,
      template_count: cat8Templates.length,
      category_count: existingCategories.length,
      templates: [],
      categories: JSON.parse(JSON.stringify(existingCategories)),
      template_versions: [],
      bank_business_overrides: JSON.parse(JSON.stringify(bankBusinessOverrides)),
      bank_business_deleted_ids: [...bankBusinessDeletedIds],
    };
    const history = this.getBankBusinessModuleBackups();
    const nextHistory = [snapshot, ...history].slice(0, 5);
    try {
      localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_BACKUPS, JSON.stringify(nextHistory));
    } catch {
      try {
        localStorage.setItem(STORAGE_KEYS.BANK_BUSINESS_MODULE_BACKUPS, JSON.stringify([snapshot]));
      } catch {
        // ignore quota overflow
      }
    }
    return snapshot;
  },

  restoreBankBusinessModuleBackup(
    backupId: string,
    actingUser: User | string
  ): { success: boolean; error?: string; restoredCount?: number } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const backups = this.getBankBusinessModuleBackups();
    const target = backups.find((b) => b.id === backupId);
    if (!target) return { success: false, error: 'BACKUP_NOT_FOUND' };

    if (target.bank_business_overrides !== undefined) {
      this.saveBankBusinessModuleOverrides(target.bank_business_overrides);
    }
    if (Array.isArray(target.bank_business_deleted_ids)) {
      this.saveBankBusinessModuleDeletedIds(target.bank_business_deleted_ids);
    }
    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }
    this.addAdminLog(
      auth.adminName,
      'RESTORE_BANK_BUSINESS_MODULE_BACKUP',
      'TEMPLATE',
      `Restored Category 8 Banking & Business backup ${target.id} (${target.template_count} templates)`
    );
    return { success: true, restoredCount: this.getLegalTemplates('cat-bank-business').length };
  },

  seedBankBusinessDocumentationModule(options?: {
    createBackupFirst?: boolean;
    actingUser?: User | string;
  }): { inserted: number; skippedDuplicates: number; backupId?: string } {
    let backupId: string | undefined;

    if (options?.createBackupFirst !== false) {
      const bkp = this.createBankBusinessModuleBackup(
        'Automatic backup before Category 8 Banking & Business Documentation Module sync',
        typeof options?.actingUser === 'string'
          ? options.actingUser
          : options?.actingUser?.full_name || 'System Migration'
      );
      backupId = bkp.id;
    }

    // Strictly preserve existing categories, packages, permissions & pre-existing Category 8 records.
    // Keep mae_legal_templates free of duplicate built-in Category 8 copies (served via zero-bloat overlay).
    const rawStored = this.getRawStoredLegalTemplates();
    const cleanedRaw = rawStored.filter((t) => !t || !BANK_BUSINESS_MODULE_TEMPLATE_ID_SET.has(t.id));
    if (cleanedRaw.length !== rawStored.length) {
      try {
        localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(cleanedRaw));
      } catch {
        // ignore
      }
    }

    // Restore any previously deleted built-in Category 8 documents if requested
    const deletedSet = new Set(this.getBankBusinessModuleDeletedIds());
    let inserted = 0;
    let skippedDuplicates = 0;

    for (const seedTpl of BANK_BUSINESS_MODULE_TEMPLATES) {
      if (isProtectedSystemTemplate(seedTpl.id)) {
        skippedDuplicates += 1;
        continue;
      }
      if (deletedSet.has(seedTpl.id)) {
        deletedSet.delete(seedTpl.id);
        inserted += 1;
      } else {
        skippedDuplicates += 1;
      }
    }

    if (inserted > 0) {
      this.saveBankBusinessModuleDeletedIds(Array.from(deletedSet));
    }

    if (typeof window !== 'undefined' && typeof Event !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }

    return { inserted, skippedDuplicates, backupId };
  },

  getBankBusinessAgreementsByCategory(
    bbCatId?: BankBusinessDocCategoryId | 'all',
    viewerUser?: User | null
  ): LegalFormTemplate[] {
    const source = viewerUser
      ? viewerUser.role === 'vendor'
        ? this.getVendorPermittedTemplates(viewerUser, 'cat-bank-business')
        : this.getVisibleTemplatesForViewer(viewerUser).filter((t) => t.category_id === 'cat-bank-business')
      : this.getLegalTemplates('cat-bank-business');

    const filtered =
      !bbCatId || bbCatId === 'all'
        ? source
        : source.filter((tpl) => getTemplateBankBusinessCategoryIds(tpl).includes(bbCatId));

    return [...filtered].sort((a, b) => {
      const oa = a.display_order ?? 9999;
      const ob = b.display_order ?? 9999;
      if (oa !== ob) return oa - ob;
      return (a.title || '').localeCompare(b.title || '');
    });
  },

  saveBankBusinessAgreementAdmin(
    template: LegalFormTemplate,
    actingUser: User | string
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(template.id)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Protected system template cannot be modified here.',
      };
    }

    const defaultVariant = resolveActiveTemplateVariant(template, template.default_template_lang);
    const normalized: LegalFormTemplate = {
      ...template,
      category_id: 'cat-bank-business',
      subcategory_id: '',
      is_bank_business_module: true,
      language: defaultVariant.language,
      fixed_legal_text: defaultVariant.body_text || template.fixed_legal_text,
      body_template_ur:
        template.template_variants?.find((v) => v.language === 'ur' && v.is_default)?.body_text ||
        template.template_variants?.find((v) => v.language === 'ur')?.body_text ||
        template.body_template_ur,
      body_template_en:
        template.template_variants?.find((v) => v.language === 'en' && v.is_default)?.body_text ||
        template.template_variants?.find((v) => v.language === 'en')?.body_text ||
        template.body_template_en,
      default_template_lang: defaultVariant.language,
      bank_business_category_ids:
        Array.isArray(template.bank_business_category_ids) && template.bank_business_category_ids.length > 0
          ? Array.from(new Set(template.bank_business_category_ids))
          : ['bb-banking'],
      version: Math.max(1, template.version || 1),
      workflow_status: template.workflow_status || 'published',
      shared_with_guests: false,
      shared_with_normal_users: template.shared_with_normal_users !== false,
      shared_with_vendors: template.shared_with_vendors !== false,
      created_by_admin: true,
    };

    const res = this.saveLegalTemplate(normalized, auth.adminName);
    return { success: true, template: res.template };
  },

  toggleBankBusinessAgreementStatusAdmin(
    templateId: string,
    isActive: boolean,
    actingUser: User | string
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (isProtectedSystemTemplate(templateId)) {
      return {
        success: false,
        error: 'PROTECTED_SYSTEM_TEMPLATE: Protected system template status cannot be altered here.',
      };
    }

    const existing = this.getLegalTemplateById(templateId);
    if (!existing) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const updated: LegalFormTemplate = {
      ...existing,
      is_active: isActive,
      workflow_status: isActive ? 'published' : 'archived',
      updated_at: new Date().toISOString(),
    };
    const res = this.saveLegalTemplate(updated, auth.adminName);
    return { success: true, template: res.template };
  },

  deleteBankBusinessAgreementAdmin(
    templateId: string,
    actingUser: User | string
  ): { success: boolean; error?: string } {
    return this.deleteLegalTemplate(templateId, actingUser);
  },

  getTemplateVersions(templateId?: string): LegalTemplateVersion[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATE_VERSIONS);
      const list: LegalTemplateVersion[] = raw ? JSON.parse(raw) : [];
      const filtered = templateId ? list.filter((v) => v.template_id === templateId) : list;
      return filtered.sort((a, b) => (b.version || 0) - (a.version || 0));
    } catch {
      return [];
    }
  },

  getAdminTemplateCatalog(): Array<{
    template_id: string;
    publishedTemplate: LegalFormTemplate | null;
    latestVersion: LegalTemplateVersion | null;
    allVersions: LegalTemplateVersion[];
  }> {
    const live = this.getLegalTemplates();
    const versions = this.getTemplateVersions();
    const ids = new Set<string>([...live.map((t) => t.id), ...versions.map((v) => v.template_id)]);
    const catalog: Array<{
      template_id: string;
      publishedTemplate: LegalFormTemplate | null;
      latestVersion: LegalTemplateVersion | null;
      allVersions: LegalTemplateVersion[];
    }> = [];

    ids.forEach((tid) => {
      const pub = live.find((t) => t.id === tid) || null;
      const tVersions = versions.filter((v) => v.template_id === tid).sort((a, b) => b.version - a.version);
      catalog.push({
        template_id: tid,
        publishedTemplate: pub,
        latestVersion: tVersions[0] || null,
        allVersions: tVersions,
      });
    });

    return catalog;
  },

  createNewDraftFromPublished(
    templateId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const live = this.getLegalTemplateById(templateId);
    const versions = this.getTemplateVersions(templateId);
    const source = live || versions.find((v) => v.workflow_status === 'published') || versions[0];
    if (!source) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const maxVer = versions.reduce((m, v) => Math.max(m, v.version || 0), live?.version || 1);
    const nowIso = new Date().toISOString();
    const draftVer: LegalTemplateVersion = {
      id: `tplv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      template_id: templateId,
      version: maxVer + 1,
      workflow_status: 'draft',
      title: source.title,
      title_ur: source.title_ur,
      description: source.description,
      description_ur: source.description_ur,
      category_id: source.category_id,
      subcategory_id: source.subcategory_id,
      language: source.language,
      fixed_legal_text: source.fixed_legal_text,
      fields: JSON.parse(JSON.stringify(source.fields || [])),
      form_instances: source.form_instances ? JSON.parse(JSON.stringify(source.form_instances)) : undefined,
      person_form_config: source.person_form_config ? JSON.parse(JSON.stringify(source.person_form_config)) : undefined,
      standardized_draft: source.standardized_draft ? JSON.parse(JSON.stringify(source.standardized_draft)) : undefined,
      allowed_package_ids: source.allowed_package_ids ? [...source.allowed_package_ids] : undefined,
      allowed_vendor_ids: source.allowed_vendor_ids ? [...source.allowed_vendor_ids] : undefined,
      allow_pdf_download: source.allow_pdf_download ?? true,
      allow_print: source.allow_print ?? true,
      allow_saved_documents: source.allow_saved_documents ?? true,
      change_summary: `Draft revision v${maxVer + 1} created from published v${live?.version || source.version}`,
      created_by: auth.adminName,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const all = this.getTemplateVersions();
    all.unshift(draftVer);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
    this.addAdminLog(
      auth.adminName,
      'CREATE_TEMPLATE_DRAFT_VERSION',
      'TEMPLATE',
      `Created draft v${draftVer.version} for "${draftVer.title}" without modifying live published version.`
    );
    return { success: true, version: draftVer };
  },

  saveTemplateDraftVersion(
    draftInput: Partial<LegalTemplateVersion> & {
      title: string;
      title_ur: string;
      category_id: string;
      subcategory_id?: string;
      language: 'ur' | 'en';
      fixed_legal_text: string;
      fields: FormField[];
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getTemplateVersions();
    const nowIso = new Date().toISOString();
    const normalizedCatId = mapAnyCategoryIdToMain9(draftInput.category_id, {
      name: draftInput.title,
      name_ur: draftInput.title_ur,
      description: draftInput.description,
      description_ur: draftInput.description_ur,
    });

    if (draftInput.id) {
      const idx = all.findIndex((v) => v.id === draftInput.id);
      if (idx >= 0) {
        const current = all[idx];
        // Never mutate an already published version record in place! Fork a new draft instead.
        if (current.workflow_status === 'published') {
          const forked = this.createNewDraftFromPublished(current.template_id, actingUser);
          if (!forked.success || !forked.version) return forked;
          return this.saveTemplateDraftVersion(
            {
              ...draftInput,
              category_id: normalizedCatId,
              subcategory_id: '',
              id: forked.version.id,
              template_id: forked.version.template_id,
              version: forked.version.version,
              workflow_status: 'draft',
            },
            actingUser
          );
        }

        const updated: LegalTemplateVersion = {
          ...current,
          ...draftInput,
          category_id: normalizedCatId,
          subcategory_id: '',
          workflow_status: current.workflow_status === 'in_review' || current.workflow_status === 'approved' ? 'draft' : current.workflow_status,
          updated_at: nowIso,
        };
        all[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
        this.addAdminLog(auth.adminName, 'SAVE_TEMPLATE_DRAFT', 'TEMPLATE', `Saved draft "${updated.title}" (v${updated.version})`);
        return { success: true, version: updated };
      }
    }

    const targetTemplateId = draftInput.template_id || `tpl-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const existingForTpl = all.filter((v) => v.template_id === targetTemplateId);
    const liveTpl = this.getLegalTemplateById(targetTemplateId);
    const nextVersion = existingForTpl.reduce((m, v) => Math.max(m, v.version || 0), liveTpl?.version || 0) + 1;

    const newDraft: LegalTemplateVersion = {
      id: `tplv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      template_id: targetTemplateId,
      version: nextVersion,
      workflow_status: 'draft',
      title: draftInput.title.trim(),
      title_ur: draftInput.title_ur.trim() || draftInput.title.trim(),
      description: (draftInput.description || '').trim(),
      description_ur: (draftInput.description_ur || '').trim(),
      category_id: normalizedCatId,
      subcategory_id: '',
      language: draftInput.language,
      fixed_legal_text: draftInput.fixed_legal_text,
      fields: JSON.parse(JSON.stringify(draftInput.fields || [])),
      form_instances: draftInput.form_instances ? JSON.parse(JSON.stringify(draftInput.form_instances)) : undefined,
      person_form_config: draftInput.person_form_config
        ? JSON.parse(JSON.stringify(draftInput.person_form_config))
        : liveTpl?.person_form_config
        ? JSON.parse(JSON.stringify(liveTpl.person_form_config))
        : undefined,
      standardized_draft: draftInput.standardized_draft
        ? JSON.parse(JSON.stringify(draftInput.standardized_draft))
        : liveTpl?.standardized_draft
        ? JSON.parse(JSON.stringify(liveTpl.standardized_draft))
        : undefined,
      allowed_package_ids: draftInput.allowed_package_ids,
      allowed_vendor_ids: draftInput.allowed_vendor_ids,
      shared_with_guests: false,
      shared_with_normal_users: draftInput.shared_with_normal_users ?? liveTpl?.shared_with_normal_users ?? true,
      shared_with_vendors: draftInput.shared_with_vendors ?? liveTpl?.shared_with_vendors ?? true,
      created_by_admin: true,
      allow_pdf_download: draftInput.allow_pdf_download ?? true,
      allow_print: draftInput.allow_print ?? true,
      allow_saved_documents: draftInput.allow_saved_documents ?? true,
      change_summary: draftInput.change_summary || `Created draft v${nextVersion}`,
      created_by: auth.adminName,
      created_at: nowIso,
      updated_at: nowIso,
    };

    all.unshift(newDraft);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
    this.addAdminLog(
      auth.adminName,
      'SAVE_TEMPLATE_DRAFT',
      'TEMPLATE',
      `Created draft version v${newDraft.version} for "${newDraft.title}" (${newDraft.template_id}) — NOT auto-published.`
    );
    return { success: true, version: newDraft };
  },

  submitTemplateForReview(
    versionId: string,
    reviewNotes = '',
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getTemplateVersions();
    const idx = all.findIndex((v) => v.id === versionId);
    if (idx < 0) return { success: false, error: 'VERSION_NOT_FOUND' };
    if (all[idx].workflow_status !== 'draft') {
      return { success: false, error: 'INVALID_STATUS_TRANSITION' };
    }

    const nowIso = new Date().toISOString();
    all[idx] = {
      ...all[idx],
      workflow_status: 'in_review',
      review_notes: reviewNotes || all[idx].review_notes,
      submitted_by: auth.adminName,
      submitted_at: nowIso,
      updated_at: nowIso,
    };
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
    this.addAdminLog(auth.adminName, 'SUBMIT_TEMPLATE_REVIEW', 'TEMPLATE', `Submitted "${all[idx].title}" v${all[idx].version} for review.`);
    return { success: true, version: all[idx] };
  },

  approveTemplateDraft(
    versionId: string,
    reviewNotes = '',
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getTemplateVersions();
    const idx = all.findIndex((v) => v.id === versionId);
    if (idx < 0) return { success: false, error: 'VERSION_NOT_FOUND' };
    if (all[idx].workflow_status !== 'in_review' && all[idx].workflow_status !== 'draft') {
      return { success: false, error: 'INVALID_STATUS_TRANSITION' };
    }

    const nowIso = new Date().toISOString();
    all[idx] = {
      ...all[idx],
      workflow_status: 'approved',
      review_notes: reviewNotes || all[idx].review_notes,
      approved_by: auth.adminName,
      approved_at: nowIso,
      updated_at: nowIso,
    };
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
    this.addAdminLog(auth.adminName, 'APPROVE_TEMPLATE_DRAFT', 'TEMPLATE', `Approved "${all[idx].title}" v${all[idx].version} (ready to publish).`);
    return { success: true, version: all[idx] };
  },

  publishTemplateVersion(
    versionId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getTemplateVersions();
    const idx = all.findIndex((v) => v.id === versionId);
    if (idx < 0) return { success: false, error: 'VERSION_NOT_FOUND' };

    const target = all[idx];
    if (target.workflow_status !== 'approved') {
      return { success: false, error: 'TEMPLATE_MUST_BE_APPROVED_FIRST' };
    }

    const nowIso = new Date().toISOString();
    // Archive previously published versions of same template_id
    const updatedVersions = all.map((v, i) => {
      if (i === idx) {
        return {
          ...v,
          workflow_status: 'published' as const,
          published_by: auth.adminName,
          published_at: nowIso,
          updated_at: nowIso,
        };
      }
      if (v.template_id === target.template_id && v.workflow_status === 'published') {
        return { ...v, workflow_status: 'archived' as const, updated_at: nowIso };
      }
      return v;
    });
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(updatedVersions));

    // Promote to live published LegalFormTemplate catalog
    const templates = this.getLegalTemplates();
    const existingIdx = templates.findIndex((t) => t.id === target.template_id);
    const liveTemplate: LegalFormTemplate = {
      id: target.template_id,
      category_id: target.category_id,
      subcategory_id: target.subcategory_id,
      title: target.title,
      title_ur: target.title_ur,
      description: target.description,
      description_ur: target.description_ur,
      language: target.language,
      version: target.version,
      is_active: true,
      workflow_status: 'published',
      form_instances: target.form_instances,
      person_form_config: target.person_form_config,
      standardized_draft: target.standardized_draft,
      allowed_package_ids: target.allowed_package_ids,
      allowed_vendor_ids: target.allowed_vendor_ids,
      shared_with_guests: false,
      shared_with_normal_users:
        target.shared_with_normal_users ??
        (existingIdx >= 0 ? templates[existingIdx].shared_with_normal_users : true),
      shared_with_vendors:
        target.shared_with_vendors ?? (existingIdx >= 0 ? templates[existingIdx].shared_with_vendors : true),
      created_by_admin: true,
      normal_user_fee_pkr:
        target.normal_user_fee_pkr ?? (existingIdx >= 0 ? templates[existingIdx].normal_user_fee_pkr : undefined),
      allow_pdf_download: target.allow_pdf_download ?? true,
      allow_print: target.allow_print ?? true,
      allow_saved_documents: target.allow_saved_documents ?? true,
      review_notes: target.review_notes,
      submitted_by: target.submitted_by,
      approved_by: target.approved_by,
      published_by: auth.adminName,
      published_at: nowIso,
      fixed_legal_text: target.fixed_legal_text,
      fields: target.fields,
      created_at: existingIdx >= 0 ? templates[existingIdx].created_at : nowIso,
      updated_at: nowIso,
    };

    if (existingIdx >= 0) {
      templates[existingIdx] = liveTemplate;
    } else {
      templates.push(liveTemplate);
    }
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(templates));
    if (typeof window !== 'undefined') {
      if (typeof Event !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncPortalConfig('templates', templates, auth.adminName))
        .catch(() => {});
    }

    this.addAdminLog(
      auth.adminName,
      'PUBLISH_TEMPLATE_VERSION',
      'TEMPLATE',
      `Published "${liveTemplate.title}" v${liveTemplate.version} (${liveTemplate.id})`
    );
    return { success: true, version: updatedVersions[idx], template: liveTemplate };
  },

  publishLatestTemplateDraftNow(
    templateId: string,
    actingUser: User | string = 'Super Admin',
    shareOverrides?: {
      shared_with_normal_users?: boolean;
      shared_with_vendors?: boolean;
      allowed_package_ids?: string[];
      allowed_vendor_ids?: string[];
      allow_pdf_download?: boolean;
      allow_print?: boolean;
      allow_saved_documents?: boolean;
      normal_user_fee_pkr?: number;
      ensureParentVisibility?: boolean;
      syncToActivePackages?: boolean;
    }
  ): { success: boolean; version?: LegalTemplateVersion; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const versions = this.getTemplateVersions(templateId);
    const openVer =
      versions.find((v) => v.workflow_status === 'approved') ||
      versions.find((v) => v.workflow_status === 'in_review') ||
      versions.find((v) => v.workflow_status === 'draft');

    if (!openVer) {
      const existingLive = this.getLegalTemplateById(templateId);
      if (existingLive && shareOverrides) {
        const shareRes = this.updateTemplateShareSettings(templateId, { ...shareOverrides, shared_with_guests: false }, actingUser);
        return { success: shareRes.success, template: shareRes.template, error: shareRes.error };
      }
      return { success: false, error: 'NO_OPEN_DRAFT_TO_PUBLISH' };
    }

    if (openVer.workflow_status !== 'approved') {
      const approved = this.approveTemplateDraft(openVer.id, '1-click admin approval & publish', actingUser);
      if (!approved.success) return { success: false, error: approved.error || 'APPROVE_FAILED' };
    }

    const published = this.publishTemplateVersion(openVer.id, actingUser);
    if (!published.success || !published.template) return published;

    if (shareOverrides) {
      const shareRes = this.updateTemplateShareSettings(
        published.template.id,
        { ...shareOverrides, shared_with_guests: false },
        actingUser
      );
      if (shareRes.success && shareRes.template) {
        return { success: true, version: published.version, template: shareRes.template };
      }
    }
    return published;
  },

  quickPublishAndShareTemplate(
    input: {
      template_id?: string;
      version_id?: string;
      title: string;
      title_ur: string;
      description?: string;
      description_ur?: string;
      category_id: string;
      subcategory_id?: string;
      language: 'ur' | 'en';
      fixed_legal_text: string;
      fields: FormField[];
      form_instances?: TemplateFormInstance[];
      person_form_config?: TemplatePersonFormConfig;
      standardized_draft?: StandardizedSubcategoryDraftData;
      publishNow?: boolean;
      shared_with_normal_users?: boolean;
      shared_with_vendors?: boolean;
      allowed_package_ids?: string[];
      allowed_vendor_ids?: string[];
      allow_pdf_download?: boolean;
      allow_print?: boolean;
      allow_saved_documents?: boolean;
      normal_user_fee_pkr?: number;
      ensureParentVisibility?: boolean;
      syncToActivePackages?: boolean;
      change_summary?: string;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    if (!input.title.trim()) return { success: false, error: 'TEMPLATE_TITLE_REQUIRED' };
    if (!input.category_id) return { success: false, error: 'CATEGORY_REQUIRED' };
    if (!input.fixed_legal_text.trim()) return { success: false, error: 'TEMPLATE_BODY_REQUIRED' };

    const publishNow = input.publishNow !== false;
    const shareNormal = input.shared_with_normal_users !== false;
    const shareVendors = input.shared_with_vendors !== false;
    const normalizedCatId = mapAnyCategoryIdToMain9(input.category_id, {
      name: input.title,
      name_ur: input.title_ur,
      description: input.description,
      description_ur: input.description_ur,
    });

    const draftRes = this.saveTemplateDraftVersion(
      {
        id: input.version_id,
        template_id: input.template_id,
        title: input.title.trim(),
        title_ur: (input.title_ur || input.title).trim(),
        description: (input.description || '').trim(),
        description_ur: (input.description_ur || input.description || '').trim(),
        category_id: normalizedCatId,
        subcategory_id: '',
        language: input.language,
        fixed_legal_text: input.fixed_legal_text,
        fields: input.fields || [],
        form_instances: input.form_instances,
        person_form_config: input.person_form_config,
        standardized_draft: input.standardized_draft,
        allowed_package_ids: input.allowed_package_ids,
        allowed_vendor_ids: input.allowed_vendor_ids,
        shared_with_guests: false,
        shared_with_normal_users: shareNormal,
        shared_with_vendors: shareVendors,
        allow_pdf_download: input.allow_pdf_download ?? true,
        allow_print: input.allow_print ?? true,
        allow_saved_documents: input.allow_saved_documents ?? true,
        normal_user_fee_pkr: input.normal_user_fee_pkr,
        change_summary: input.change_summary || (publishNow ? 'Quick created & published live' : 'Quick saved draft'),
      },
      actingUser
    );

    if (!draftRes.success || !draftRes.version) {
      return { success: false, error: draftRes.error || 'FAILED_TO_SAVE_TEMPLATE' };
    }

    if (!publishNow) {
      return { success: true, version: draftRes.version };
    }

    return this.publishLatestTemplateDraftNow(draftRes.version.template_id, actingUser, {
      shared_with_normal_users: shareNormal,
      shared_with_vendors: shareVendors,
      allowed_package_ids: input.allowed_package_ids || [],
      allowed_vendor_ids: input.allowed_vendor_ids || [],
      allow_pdf_download: input.allow_pdf_download ?? true,
      allow_print: input.allow_print ?? true,
      allow_saved_documents: input.allow_saved_documents ?? true,
      normal_user_fee_pkr: input.normal_user_fee_pkr,
      ensureParentVisibility: input.ensureParentVisibility ?? true,
      syncToActivePackages: input.syncToActivePackages ?? true,
    });
  },

  exportTemplateShareBundle(
    templateId: string
  ): { success: boolean; json?: string; filename?: string; templateTitle?: string; error?: string } {
    const catalogEntry = this.getAdminTemplateCatalog().find((c) => c.template_id === templateId);
    const tplRef = catalogEntry?.publishedTemplate || catalogEntry?.latestVersion || this.getLegalTemplateById(templateId);
    if (!tplRef) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const cat = this.getCategories().find((c) => c.id === tplRef.category_id) || null;
    const sub = this.getSubcategories().find((s) => s.id === tplRef.subcategory_id) || null;
    const bundle = {
      bundle_type: 'deed_writer_template_bundle',
      schema_version: 1,
      exported_at: new Date().toISOString(),
      category: cat,
      subcategory: sub,
      template: {
        id: 'template_id' in tplRef ? tplRef.template_id : tplRef.id,
        category_id: tplRef.category_id,
        subcategory_id: tplRef.subcategory_id,
        title: tplRef.title,
        title_ur: tplRef.title_ur,
        description: tplRef.description,
        description_ur: tplRef.description_ur,
        language: tplRef.language,
        fixed_legal_text: tplRef.fixed_legal_text,
        fields: tplRef.fields || [],
        form_instances: tplRef.form_instances,
        person_form_config: tplRef.person_form_config,
        standardized_draft: tplRef.standardized_draft,
        allow_pdf_download: tplRef.allow_pdf_download ?? true,
        allow_print: tplRef.allow_print ?? true,
        allow_saved_documents: tplRef.allow_saved_documents ?? true,
        shared_with_normal_users: tplRef.shared_with_normal_users !== false,
        shared_with_vendors: tplRef.shared_with_vendors !== false,
        normal_user_fee_pkr: tplRef.normal_user_fee_pkr,
      },
    };
    const slug = (tplRef.title || templateId).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || templateId;
    return {
      success: true,
      json: JSON.stringify(bundle, null, 2),
      filename: `template-${slug}.json`,
      templateTitle: tplRef.title,
    };
  },

  importTemplateShareBundle(
    rawJson: string,
    actingUser: User | string = 'Super Admin',
    options?: {
      publishImmediately?: boolean;
      shared_with_normal_users?: boolean;
      shared_with_vendors?: boolean;
      targetCategoryId?: string;
      targetSubcategoryId?: string;
    }
  ): {
    success: boolean;
    importedCount: number;
    publishedCount: number;
    createdTemplateIds: string[];
    error?: string;
  } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, importedCount: 0, publishedCount: 0, createdTemplateIds: [], error: auth.error };

    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return { success: false, importedCount: 0, publishedCount: 0, createdTemplateIds: [], error: 'INVALID_JSON_FILE' };
    }

    const items: any[] = Array.isArray(parsed?.templates)
      ? parsed.templates
      : parsed?.template
      ? [parsed.template]
      : Array.isArray(parsed)
      ? parsed
      : parsed?.title && parsed?.fixed_legal_text
      ? [parsed]
      : [];

    if (items.length === 0) {
      return { success: false, importedCount: 0, publishedCount: 0, createdTemplateIds: [], error: 'NO_TEMPLATES_FOUND_IN_BUNDLE' };
    }

    const existingTplIds = new Set(this.getAdminTemplateCatalog().map((c) => c.template_id));
    const createdTemplateIds: string[] = [];
    let publishedCount = 0;

    items.forEach((item, idx) => {
      if (!item || !item.title || !item.fixed_legal_text) return;
      const catId =
        options?.targetCategoryId && MAIN_9_CATEGORY_IDS.has(options.targetCategoryId)
          ? options.targetCategoryId
          : mapAnyCategoryIdToMain9(String(item.category_id || parsed?.category?.id || ''), {
              name: String(item.title || ''),
              name_ur: String(item.title_ur || ''),
              description: String(item.description || ''),
            });
      const baseId = item.id || `tpl-imp-${Date.now()}-${idx}`;
      const finalId = existingTplIds.has(baseId) ? `${baseId}-imp-${Date.now()}-${idx}` : baseId;
      existingTplIds.add(finalId);

      const res = this.quickPublishAndShareTemplate(
        {
          template_id: finalId,
          title: String(item.title),
          title_ur: String(item.title_ur || item.title),
          description: item.description || '',
          description_ur: item.description_ur || '',
          category_id: catId,
          subcategory_id: '',
          language: item.language === 'en' ? 'en' : 'ur',
          fixed_legal_text: String(item.fixed_legal_text),
          fields: Array.isArray(item.fields) ? item.fields : [],
          form_instances: Array.isArray(item.form_instances) ? item.form_instances : undefined,
          person_form_config: item.person_form_config && typeof item.person_form_config === 'object' ? item.person_form_config : undefined,
          standardized_draft: item.standardized_draft && typeof item.standardized_draft === 'object' ? item.standardized_draft : undefined,
          publishNow: options?.publishImmediately !== false,
          shared_with_normal_users: options?.shared_with_normal_users ?? (item.shared_with_normal_users !== false),
          shared_with_vendors: options?.shared_with_vendors ?? (item.shared_with_vendors !== false),
          allow_pdf_download: item.allow_pdf_download ?? true,
          allow_print: item.allow_print ?? true,
          allow_saved_documents: item.allow_saved_documents ?? true,
          normal_user_fee_pkr: typeof item.normal_user_fee_pkr === 'number' ? item.normal_user_fee_pkr : undefined,
          change_summary: 'Imported via Template JSON Share Bundle',
        },
        actingUser
      );

      if (res.success) {
        createdTemplateIds.push(finalId);
        if (options?.publishImmediately !== false) publishedCount += 1;
      }
    });

    if (createdTemplateIds.length === 0) {
      return { success: false, importedCount: 0, publishedCount: 0, createdTemplateIds: [], error: 'NO_VALID_TEMPLATES_IMPORTED' };
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
    }
    this.addAdminLog(
      auth.adminName,
      'IMPORT_TEMPLATE_JSON_BUNDLE',
      'TEMPLATE',
      `Imported ${createdTemplateIds.length} templates from JSON share bundle (Published=${publishedCount}).`
    );

    return {
      success: true,
      importedCount: createdTemplateIds.length,
      publishedCount,
      createdTemplateIds,
    };
  },

  duplicateTemplate(
    templateId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const catalogItem = this.getAdminTemplateCatalog().find((c) => c.template_id === templateId);
    const source = catalogItem?.latestVersion || catalogItem?.publishedTemplate;
    if (!source) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const nowIso = new Date().toISOString();
    const newTemplateId = `tpl-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const draftVer: LegalTemplateVersion = {
      id: `tplv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      template_id: newTemplateId,
      version: 1,
      workflow_status: 'draft',
      title: `${source.title} (Copy)`,
      title_ur: `${source.title_ur} (نقل)`,
      description: source.description,
      description_ur: source.description_ur,
      category_id: source.category_id,
      subcategory_id: source.subcategory_id,
      language: source.language,
      fixed_legal_text: source.fixed_legal_text,
      fields: JSON.parse(JSON.stringify(source.fields || [])),
      form_instances: source.form_instances ? JSON.parse(JSON.stringify(source.form_instances)) : undefined,
      person_form_config: source.person_form_config ? JSON.parse(JSON.stringify(source.person_form_config)) : undefined,
      standardized_draft: source.standardized_draft ? JSON.parse(JSON.stringify(source.standardized_draft)) : undefined,
      allowed_package_ids: source.allowed_package_ids ? [...source.allowed_package_ids] : undefined,
      allowed_vendor_ids: source.allowed_vendor_ids ? [...source.allowed_vendor_ids] : undefined,
      allow_pdf_download: source.allow_pdf_download ?? true,
      allow_print: source.allow_print ?? true,
      allow_saved_documents: source.allow_saved_documents ?? true,
      change_summary: `Cloned from "${source.title}" (${templateId})`,
      created_by: auth.adminName,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const all = this.getTemplateVersions();
    all.unshift(draftVer);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
    this.addAdminLog(
      auth.adminName,
      'DUPLICATE_TEMPLATE',
      'TEMPLATE',
      `Cloned template "${source.title}" into new draft "${draftVer.title}" (${newTemplateId})`
    );
    return { success: true, version: draftVer };
  },

  deleteTemplateDraftVersion(
    versionId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getTemplateVersions();
    const target = all.find((v) => v.id === versionId);
    if (!target) return { success: false, error: 'VERSION_NOT_FOUND' };
    if (target.workflow_status === 'published') {
      return { success: false, error: 'CANNOT_DELETE_PUBLISHED_VERSION' };
    }
    const next = all.filter((v) => v.id !== versionId);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(next));
    this.addAdminLog(
      auth.adminName,
      'DELETE_TEMPLATE_DRAFT',
      'TEMPLATE',
      `Deleted draft version v${target.version} of "${target.title}"`
    );
    return { success: true };
  },

  restoreTemplateVersion(
    versionId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; version?: LegalTemplateVersion; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getTemplateVersions();
    const source = all.find((v) => v.id === versionId);
    if (!source) return { success: false, error: 'VERSION_NOT_FOUND' };

    const maxVer = all
      .filter((v) => v.template_id === source.template_id)
      .reduce((m, v) => Math.max(m, v.version || 0), 0);
    const nowIso = new Date().toISOString();

    const restoredDraft: LegalTemplateVersion = {
      ...JSON.parse(JSON.stringify(source)),
      id: `tplv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      version: maxVer + 1,
      workflow_status: 'draft',
      change_summary: `Restored as draft v${maxVer + 1} from historical v${source.version}`,
      created_by: auth.adminName,
      submitted_by: undefined,
      submitted_at: undefined,
      approved_by: undefined,
      approved_at: undefined,
      published_by: undefined,
      published_at: undefined,
      created_at: nowIso,
      updated_at: nowIso,
    };

    all.unshift(restoredDraft);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(all));
    this.addAdminLog(
      auth.adminName,
      'RESTORE_TEMPLATE_VERSION',
      'TEMPLATE',
      `Restored "${source.title}" v${source.version} as new Draft v${restoredDraft.version}`
    );
    return { success: true, version: restoredDraft };
  },

  archiveTemplate(
    templateId: string,
    archive = true,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const target = this.getLegalTemplateById(templateId);
    if (!target) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const updated: LegalFormTemplate = {
      ...target,
      is_active: !archive,
      workflow_status: archive ? 'archived' : 'published',
      updated_at: new Date().toISOString(),
    };
    const res = this.saveLegalTemplate(updated, auth.adminName);
    this.addAdminLog(
      auth.adminName,
      archive ? 'ARCHIVE_TEMPLATE' : 'RESTORE_TEMPLATE',
      'TEMPLATE',
      `${archive ? 'Archived' : 'Unarchived'} template "${res.template.title}"`
    );
    return { success: true, template: res.template };
  },

  /**
   * Returns a structured preview of the Built-In Urdu/English Legal Templates Pack
   * grouped by category so the Admin can selectively or 1-click import starter templates
   * without breaking fresh-init zero-seed isolation.
   */
  getBuiltInTemplatePackPreview(): {
    categories: (Category & {
      alreadyImported: boolean;
      subcategories: Subcategory[];
      templates: (LegalFormTemplate & { alreadyImported: boolean })[];
    })[];
    totalCategories: number;
    totalTemplates: number;
    pendingTemplatesCount: number;
  } {
    const existingCatIds = new Set(this.getCategories().map((c) => c.id));
    const existingTplIds = new Set(this.getLegalTemplates().map((t) => t.id));
    const existingVersionTplIds = new Set(this.getTemplateVersions().map((v) => v.template_id));

    const grouped = DEFAULT_CATEGORIES.map((cat) => {
      const subs = DEFAULT_SUBCATEGORIES.filter((s) => s.category_id === cat.id);
      const tpls = DEFAULT_LEGAL_TEMPLATES.filter((t) => t.category_id === cat.id).map((t) => ({
        ...t,
        alreadyImported: existingTplIds.has(t.id) || existingVersionTplIds.has(t.id),
      }));
      return {
        ...cat,
        alreadyImported: existingCatIds.has(cat.id),
        subcategories: subs,
        templates: tpls,
      };
    });

    const totalTemplates = grouped.reduce((sum, g) => sum + g.templates.length, 0);
    const pendingTemplatesCount = grouped.reduce(
      (sum, g) => sum + g.templates.filter((t) => !t.alreadyImported).length,
      0
    );

    return {
      categories: grouped,
      totalCategories: grouped.length,
      totalTemplates,
      pendingTemplatesCount,
    };
  },

  /**
   * Explicitly imports selected (or all) Built-In Legal Categories, Subcategories, and Templates
   * under Admin authorization (`created_by_admin: true`), optionally publishing them live immediately.
   */
  importBuiltInTemplatePack(
    options: {
      templateIds?: string[];
      categoryIds?: string[];
      publishImmediately?: boolean;
    } = {},
    actingUser: User | string = 'Super Admin'
  ): {
    success: boolean;
    importedCategories: number;
    importedSubcategories: number;
    importedTemplates: number;
    skippedExisting: number;
    error?: string;
  } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) {
      return {
        success: false,
        importedCategories: 0,
        importedSubcategories: 0,
        importedTemplates: 0,
        skippedExisting: 0,
        error: auth.error,
      };
    }

    const publishImmediately = options.publishImmediately !== false;
    const nowIso = new Date().toISOString();

    const selectedTemplates = DEFAULT_LEGAL_TEMPLATES.filter((tpl) => {
      if (options.templateIds && options.templateIds.length > 0) {
        return options.templateIds.includes(tpl.id);
      }
      if (options.categoryIds && options.categoryIds.length > 0) {
        return options.categoryIds.includes(tpl.category_id);
      }
      return true;
    });

    if (selectedTemplates.length === 0) {
      return {
        success: false,
        importedCategories: 0,
        importedSubcategories: 0,
        importedTemplates: 0,
        skippedExisting: 0,
        error: 'NO_TEMPLATES_SELECTED',
      };
    }

    const neededCatIds = new Set(selectedTemplates.map((t) => t.category_id));
    if (options.categoryIds) {
      options.categoryIds.forEach((id) => neededCatIds.add(id));
    }
    const neededSubIds = new Set(selectedTemplates.map((t) => t.subcategory_id));

    const currentCats = this.getCategories();
    const currentCatMap = new Map(currentCats.map((c) => [c.id, c]));
    let importedCategories = 0;

    DEFAULT_CATEGORIES.forEach((defCat) => {
      if (!neededCatIds.has(defCat.id)) return;
      if (!currentCatMap.has(defCat.id)) {
        const addedCat: Category = {
          ...defCat,
          created_by_admin: true,
          shared_with_guests: false,
          shared_with_normal_users: true,
          shared_with_vendors: true,
          created_at: nowIso,
          updated_at: nowIso,
        };
        currentCats.push(addedCat);
        currentCatMap.set(defCat.id, addedCat);
        importedCategories += 1;
      }
    });

    const currentSubs = this.getSubcategories();
    const currentSubMap = new Map(currentSubs.map((s) => [s.id, s]));
    let importedSubcategories = 0;

    DEFAULT_SUBCATEGORIES.forEach((defSub) => {
      if (!neededCatIds.has(defSub.category_id) && !neededSubIds.has(defSub.id)) return;
      if (!currentSubMap.has(defSub.id)) {
        const addedSub: Subcategory = {
          ...defSub,
          created_by_admin: true,
          shared_with_guests: false,
          shared_with_normal_users: true,
          shared_with_vendors: true,
          created_at: nowIso,
          updated_at: nowIso,
        };
        currentSubs.push(addedSub);
        currentSubMap.set(defSub.id, addedSub);
        importedSubcategories += 1;
      }
    });

    const currentTemplates = this.getLegalTemplates();
    const currentTplIds = new Set(currentTemplates.map((t) => t.id));
    const currentVersions = this.getTemplateVersions();
    const currentVersionTplIds = new Set(currentVersions.map((v) => v.template_id));

    let importedTemplates = 0;
    let skippedExisting = 0;

    selectedTemplates.forEach((defTpl) => {
      if (currentTplIds.has(defTpl.id) || currentVersionTplIds.has(defTpl.id)) {
        skippedExisting += 1;
        return;
      }

      const versionRecord: LegalTemplateVersion = {
        id: `tplv-pack-${defTpl.id}-${Date.now()}`,
        template_id: defTpl.id,
        version: defTpl.version || 1,
        workflow_status: publishImmediately ? 'published' : 'draft',
        title: defTpl.title,
        title_ur: defTpl.title_ur,
        description: defTpl.description,
        description_ur: defTpl.description_ur,
        category_id: defTpl.category_id,
        subcategory_id: defTpl.subcategory_id,
        language: defTpl.language,
        fixed_legal_text: defTpl.fixed_legal_text,
        fields: JSON.parse(JSON.stringify(defTpl.fields || [])),
        form_instances: defTpl.form_instances ? JSON.parse(JSON.stringify(defTpl.form_instances)) : undefined,
        shared_with_guests: false,
        shared_with_normal_users: true,
        shared_with_vendors: true,
        created_by_admin: true,
        allow_pdf_download: true,
        allow_print: true,
        allow_saved_documents: true,
        change_summary: 'Imported from Built-In Legal Templates Pack',
        created_by: auth.adminName,
        published_by: publishImmediately ? auth.adminName : undefined,
        published_at: publishImmediately ? nowIso : undefined,
        created_at: nowIso,
        updated_at: nowIso,
      };
      currentVersions.unshift(versionRecord);

      if (publishImmediately) {
        const liveTemplate: LegalFormTemplate = {
          ...JSON.parse(JSON.stringify(defTpl)),
          version: defTpl.version || 1,
          is_active: true,
          workflow_status: 'published',
          shared_with_guests: false,
          shared_with_normal_users: true,
          shared_with_vendors: true,
          created_by_admin: true,
          allow_pdf_download: true,
          allow_print: true,
          allow_saved_documents: true,
          published_by: auth.adminName,
          published_at: nowIso,
          created_at: nowIso,
          updated_at: nowIso,
        };
        currentTemplates.push(liveTemplate);
        currentTplIds.add(defTpl.id);
      }

      importedTemplates += 1;
    });

    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(currentCats));
    localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify(currentSubs));
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSIONS, JSON.stringify(currentVersions));
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(currentTemplates));

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
      import('./firebaseSync')
        .then(({ FirebaseSync }) => {
          FirebaseSync.syncPortalConfig('categories', currentCats, auth.adminName);
          FirebaseSync.syncPortalConfig('subcategories', currentSubs, auth.adminName);
          FirebaseSync.syncPortalConfig('templates', currentTemplates, auth.adminName);
        })
        .catch(() => {});
    }

    this.addAdminLog(
      auth.adminName,
      'IMPORT_BUILTIN_TEMPLATE_PACK',
      'TEMPLATE',
      `Imported ${importedCategories} categories, ${importedSubcategories} subcategories, ${importedTemplates} templates (skipped ${skippedExisting} existing; mode=${publishImmediately ? 'published' : 'draft'}).`
    );

    return {
      success: true,
      importedCategories,
      importedSubcategories,
      importedTemplates,
      skippedExisting,
    };
  },

  updateTemplatePermissions(
    templateId: string,
    perms: {
      category_id?: string;
      subcategory_id?: string;
      allowed_package_ids?: string[];
      allowed_vendor_ids?: string[];
      allow_pdf_download?: boolean;
      allow_print?: boolean;
      allow_saved_documents?: boolean;
      is_active?: boolean;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; template?: LegalFormTemplate; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'deeds', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const target = this.getLegalTemplateById(templateId);
    if (!target) return { success: false, error: 'TEMPLATE_NOT_FOUND' };

    const updated: LegalFormTemplate = {
      ...target,
      ...perms,
      updated_at: new Date().toISOString(),
    };
    const res = this.saveLegalTemplate(updated, auth.adminName);
    this.addAdminLog(
      auth.adminName,
      'UPDATE_TEMPLATE_PERMISSIONS',
      'TEMPLATE',
      `Updated access & output permissions for "${res.template.title}" (PDF=${res.template.allow_pdf_download}, Print=${res.template.allow_print})`
    );
    return { success: true, template: res.template };
  },

  // ==========================================================================
  // STAGE 5: DYNAMIC FORM VALIDATION & DRAFT GENERATION
  // ==========================================================================

  validateAndRenderDraft(
    template: LegalFormTemplate,
    formValues: Record<string, any>
  ): {
    success: boolean;
    renderedText?: string;
    errors?: Record<string, string>;
    missingPlaceholders?: string[];
  } {
    const errors: Record<string, string> = {};
    const missingPlaceholders: string[] = [];

    // 1. Validate required fields and formats
    template.fields.forEach((field) => {
      const val = formValues[field.placeholder_key];
      const isValEmpty = val === undefined || val === null || (typeof val === 'string' && val.trim() === '');

      if (field.required && isValEmpty) {
        errors[field.placeholder_key] = `Required field missing: "${field.label}" / ${field.label_ur}`;
      } else if (!isValEmpty && typeof val === 'string') {
        const cleanVal = val.trim();
        // CNIC format check (e.g. 35202-1234567-1 or 13 digits)
        if (field.field_type === 'cnic') {
          const cnicRegex = /^(\d{5}-\d{7}-\d{1}|\d{13})$/;
          if (!cnicRegex.test(cleanVal)) {
            errors[field.placeholder_key] = `Invalid CNIC format. Expected 13 digits or 35202-1234567-1 (درست شناختی کارڈ نمبر درج کریں)`;
          }
        }
        // Mobile format check
        if (field.field_type === 'mobile') {
          const mobileRegex = /^(03\d{2}-?\d{7}|\+923\d{2}-?\d{7})$/;
          if (!mobileRegex.test(cleanVal)) {
            errors[field.placeholder_key] = `Invalid Mobile number. Expected format: 0300-1234567 (درست موبائل نمبر درج کریں)`;
          }
        }
      }
    });

    // Validate attached Person / Persons Data Form entries if enabled or populated
    const personEntries = Array.isArray(formValues.__persons_entries)
      ? (formValues.__persons_entries as DraftPersonEntry[])
      : [];
    const personErrors = validatePersonEntries(
      personEntries,
      template.person_form_config,
      template.language === 'ur'
    );
    Object.assign(errors, personErrors);

    if (Object.keys(errors).length > 0) {
      return { success: false, errors };
    }

    const formattedPersons = formatPersonsDetailsText(
      personEntries,
      template.person_form_config,
      template.language
    );

    // 2. Placeholder scan and replacement
    let rendered = template.fixed_legal_text;
    const placeholderRegex = /\{\{([a-zA-Z0-9_]+)\}\}/g;
    const foundKeysInTemplate: string[] = [];
    let match: RegExpExecArray | null;

    while ((match = placeholderRegex.exec(template.fixed_legal_text)) !== null) {
      foundKeysInTemplate.push(match[1]);
    }

    for (const key of foundKeysInTemplate) {
      const fieldDef = template.fields.find((f) => f.placeholder_key === key);
      let valStr = '';
      if (key === 'persons_details' || key === 'persons_list' || key === 'persons_block') {
        valStr = formattedPersons || String(formValues[key] || '').trim();
      } else if (key === 'persons_count') {
        valStr = String(formValues[key] ?? personEntries.length ?? 0).trim();
      } else {
        const rawVal = formValues[key];
        valStr = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : '';
      }

      if (!valStr && fieldDef?.required) {
        missingPlaceholders.push(key);
      } else {
        const replacement = valStr || `[${fieldDef?.label || key}]`;
        const targetPattern = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        rendered = rendered.replace(targetPattern, replacement);
      }
    }

    if (missingPlaceholders.length > 0) {
      return {
        success: false,
        missingPlaceholders,
        errors: {
          general: `Cannot generate legal draft. Missing mandatory placeholders: ${missingPlaceholders.join(', ')}`,
        },
      };
    }

    if (formattedPersons && !templateHasExplicitPersonsPlaceholder(template.fixed_legal_text)) {
      const personsHeading = buildPersonsScheduleHeading(
        template.person_form_config,
        template.language
      );
      rendered = `${rendered}\n\n${personsHeading}\n${formattedPersons}`;
    }

    return {
      success: true,
      renderedText: rendered,
    };
  },

  // ==========================================================================
  // STAGE 5: DOCUMENT PERSISTENCE & STRICT VENDOR ISOLATION
  // ==========================================================================

  saveGeneratedDocument(
    docData: Omit<VendorGeneratedDocument, 'id' | 'created_at' | 'serial_number' | 'sequence_number'>,
    vendor: User
  ): { success: boolean; error?: string; document?: VendorGeneratedDocument } {
    // 1. Server-side check of vendor eligibility
    const draftCheck = this.canVendorDraft(vendor);
    if (!draftCheck.allowed) {
      return {
        success: false,
        error: `DRAFTING_RESTRICTED: ${draftCheck.messageEn || 'Vendor is restricted from drafting.'} (${draftCheck.messageUr || ''})`,
      };
    }

    // 2. Check category and subcategory permissions
    if (!this.canVendorAccessCategory(vendor, docData.category_id)) {
      return {
        success: false,
        error: `CATEGORY_RESTRICTED: Category "${docData.category_name}" is not included in your active package permissions.`,
      };
    }
    if (!this.canVendorAccessSubcategory(vendor, docData.subcategory_id)) {
      return {
        success: false,
        error: `SUBCATEGORY_RESTRICTED: Service "${docData.subcategory_name}" is not included in your active package permissions.`,
      };
    }
    if (docData.template_id && !this.canVendorAccessTemplate(vendor, docData.template_id)) {
      return {
        success: false,
        error: `TEMPLATE_RESTRICTED: Form "${docData.form_title}" is not included in your active package permissions.`,
      };
    }

    // 3. Atomically allocate next vendor-wise serial number (e.g. V001-000001)
    const { serialNumber, sequenceNumber } = this.getNextVendorSerial(vendor);

    // Replace any remaining {{serial_number}} tag in the rendered text
    const finalRenderedTextWithSerial = docData.final_rendered_text.replace(
      /\{\{serial_number\}\}/g,
      serialNumber
    );

    // 4. Create document record with permanent serial number
    const newDoc: VendorGeneratedDocument = {
      ...docData,
      id: `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      serial_number: serialNumber,
      sequence_number: sequenceNumber,
      final_rendered_text: finalRenderedTextWithSerial,
      created_at: new Date().toISOString(),
    };

    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];
    docs.unshift(newDoc);
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));

    // 5. Atomically increment used_documents on vendor
    const users = this.getUsers();
    const uIdx = users.findIndex((u) => u.id === vendor.id);
    if (uIdx >= 0) {
      users[uIdx].used_documents = (users[uIdx].used_documents || 0) + 1;
      users[uIdx].updated_at = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

      // Update active session
      const cur = this.getCurrentUser();
      if (cur && cur.id === vendor.id) {
        this.setCurrentUser(users[uIdx]);
      }
    }

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncSavedDocument(newDoc, vendor.business_name))
        .catch(() => {});
    }

    this.addAdminLog(
      vendor.full_name,
      'DOCUMENT_GENERATED',
      'DOCUMENT',
      `Vendor "${vendor.full_name}" (${vendor.vendor_code || vendor.email}) generated document "${newDoc.form_title}" (${newDoc.form_title_ur}) - Serial: ${newDoc.serial_number}, Language: ${newDoc.language.toUpperCase()}`
    );

    if (typeof window !== 'undefined') {
      void this.recordCompletedService(
        'draft',
        `${docData.template_id || docData.subcategory_id || docData.form_title}:${docData.final_rendered_text.trim()}`
      );
    }

    return { success: true, document: newDoc };
  },

  // ==========================================================================
  // STAGE 6: ATOMIC VENDOR-WISE SERIAL NUMBER SEQUENCING
  // ==========================================================================

  getSerialTrackers(): VendorSerialTracker[] {
    const raw = localStorage.getItem(STORAGE_KEYS.SERIAL_TRACKERS);
    return raw ? JSON.parse(raw) : [];
  },

  getNextVendorSerial(vendor: User): { serialNumber: string; sequenceNumber: number } {
    const trackers = this.getSerialTrackers();
    const vCode = vendor.vendor_code || 'V001';

    let tracker = trackers.find((t) => t.vendor_id === vendor.id || t.vendor_code === vCode);
    if (!tracker) {
      tracker = {
        vendor_id: vendor.id,
        vendor_code: vCode,
        last_sequence: 0,
        updated_at: new Date().toISOString(),
      };
      trackers.push(tracker);
    }

    // Monotonically increase counter - Never reuse or decrement
    const nextSeq = tracker.last_sequence + 1;
    tracker.last_sequence = nextSeq;
    tracker.updated_at = new Date().toISOString();

    localStorage.setItem(STORAGE_KEYS.SERIAL_TRACKERS, JSON.stringify(trackers));

    // Formatted serial: e.g. V001-000001, V002-000001
    const serialNumber = `${tracker.vendor_code}-${String(nextSeq).padStart(6, '0')}`;
    return { serialNumber, sequenceNumber: nextSeq };
  },

  // ==========================================================================
  // STAGE 6: DOCUMENT HISTORY & ADVANCED FILTERING
  // ==========================================================================

  getVendorDocuments(
    vendorId: string,
    filters?: {
      searchQuery?: string;
      categoryId?: string;
      subcategoryId?: string;
      dateFrom?: string;
      dateTo?: string;
      status?: string;
    }
  ): VendorGeneratedDocument[] {
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    let docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];

    // Strict vendor data isolation: only documents belonging to this vendor
    docs = docs.filter((d) => d.vendor_id === vendorId);

    if (!filters) return docs;

    return docs.filter((doc) => {
      // 1. Smart Search Query (Serial Number, Title, Category, Subcategory, Party Names, CNIC, Phone, Form Fields)
      if (filters.searchQuery && filters.searchQuery.trim()) {
        const q = filters.searchQuery.trim().toLowerCase();
        const qDigits = q.replace(/\D/g, '');
        const matchesSerial = Boolean(doc.serial_number && doc.serial_number.toLowerCase().includes(q));
        const matchesId = (doc.id || '').toLowerCase().includes(q);
        const matchesTitle = (doc.form_title || '').toLowerCase().includes(q) || (doc.form_title_ur || '').toLowerCase().includes(q);
        const matchesCategory = (doc.category_name || '').toLowerCase().includes(q) || (doc.category_name_ur || '').toLowerCase().includes(q);
        const matchesSubcategory = (doc.subcategory_name || '').toLowerCase().includes(q) || (doc.subcategory_name_ur || '').toLowerCase().includes(q);

        let matchesFormValues = false;
        if (!matchesSerial && !matchesId && !matchesTitle && !matchesCategory && !matchesSubcategory && doc.form_values) {
          for (const [fk, fv] of Object.entries(doc.form_values)) {
            if (fk === '__execution_media' || fv === null || fv === undefined) continue;
            if (Array.isArray(fv)) {
              for (const item of fv) {
                const rawStr =
                  item && typeof item === 'object'
                    ? Object.values(item).map((v) => String(v ?? '')).join(' ')
                    : String(item ?? '');
                const low = rawStr.toLowerCase();
                if (low.includes(q) || (qDigits.length >= 4 && rawStr.replace(/\D/g, '').includes(qDigits))) {
                  matchesFormValues = true;
                  break;
                }
              }
            } else if (typeof fv === 'object') {
              const joined = Object.values(fv as Record<string, unknown>).map((v) => String(v ?? '')).join(' ');
              if (
                joined.toLowerCase().includes(q) ||
                (qDigits.length >= 4 && joined.replace(/\D/g, '').includes(qDigits))
              ) {
                matchesFormValues = true;
              }
            } else {
              const s = String(fv);
              if (
                s.toLowerCase().includes(q) ||
                (qDigits.length >= 4 && s.replace(/\D/g, '').includes(qDigits))
              ) {
                matchesFormValues = true;
              }
            }
            if (matchesFormValues) break;
          }
        }

        const matchesBody =
          !matchesSerial &&
          !matchesId &&
          !matchesTitle &&
          !matchesCategory &&
          !matchesSubcategory &&
          !matchesFormValues &&
          Boolean(doc.final_rendered_text && doc.final_rendered_text.toLowerCase().includes(q));

        if (!matchesSerial && !matchesId && !matchesTitle && !matchesCategory && !matchesSubcategory && !matchesFormValues && !matchesBody) {
          return false;
        }
      }

      // 2. Category Filter
      if (filters.categoryId && filters.categoryId !== 'all' && doc.category_id !== filters.categoryId) {
        return false;
      }

      // 3. Subcategory Filter
      if (filters.subcategoryId && filters.subcategoryId !== 'all' && doc.subcategory_id !== filters.subcategoryId) {
        return false;
      }

      // 4. Status Filter
      if (filters.status && filters.status !== 'all' && doc.status !== filters.status) {
        return false;
      }

      // 5. Date Range Filter
      if (filters.dateFrom) {
        const docDate = doc.created_at.split('T')[0];
        if (docDate < filters.dateFrom) return false;
      }
      if (filters.dateTo) {
        const docDate = doc.created_at.split('T')[0];
        if (docDate > filters.dateTo) return false;
      }

      return true;
    });
  },

  getAllDocumentsForAdmin(
    filters?: {
      searchQuery?: string;
      referenceNumber?: string;
      vendorName?: string;
      vendorCode?: string;
      categoryId?: string;
      dateFrom?: string;
      dateTo?: string;
      status?: string;
    }
  ): VendorGeneratedDocument[] {
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];

    if (!filters) return docs;

    const users = this.getUsers();
    const vendorLookup = new Map<string, User>();
    users.forEach((u) => {
      if (u.role === 'vendor') {
        vendorLookup.set(u.id, u);
      }
    });

    const matchesFormValues = (doc: VendorGeneratedDocument, needle: string): boolean => {
      if (!doc.form_values) return false;
      for (const val of Object.values(doc.form_values)) {
        if (val === null || val === undefined) continue;
        if (Array.isArray(val)) {
          for (const item of val) {
            if (item && typeof item === 'object') {
              if (Object.values(item).some((v) => String(v ?? '').toLowerCase().includes(needle))) {
                return true;
              }
            } else if (String(item ?? '').toLowerCase().includes(needle)) {
              return true;
            }
          }
        } else if (String(val).toLowerCase().includes(needle)) {
          return true;
        }
      }
      return false;
    };

    return docs.filter((doc) => {
      const ownerVendor = vendorLookup.get(doc.vendor_id);

      // 1. General Search Query (Reference/Serial Number, ID, Vendor Name/Business/Code, Title, Category, Form Fields)
      if (filters.searchQuery && filters.searchQuery.trim()) {
        const q = filters.searchQuery.trim().toLowerCase();
        const matchesSerial =
          (doc.serial_number && doc.serial_number.toLowerCase().includes(q)) ||
          doc.id.toLowerCase().includes(q) ||
          String(doc.sequence_number).includes(q);
        const matchesVendor =
          doc.vendor_name.toLowerCase().includes(q) ||
          (doc.vendor_code && doc.vendor_code.toLowerCase().includes(q)) ||
          (ownerVendor?.business_name && ownerVendor.business_name.toLowerCase().includes(q)) ||
          (ownerVendor?.email && ownerVendor.email.toLowerCase().includes(q));
        const matchesTitle =
          doc.form_title.toLowerCase().includes(q) ||
          doc.form_title_ur.toLowerCase().includes(q);
        const matchesCategory =
          doc.category_name.toLowerCase().includes(q) ||
          doc.category_name_ur.toLowerCase().includes(q) ||
          doc.subcategory_name.toLowerCase().includes(q) ||
          doc.subcategory_name_ur.toLowerCase().includes(q);

        if (!matchesSerial && !matchesVendor && !matchesTitle && !matchesCategory && !matchesFormValues(doc, q)) {
          return false;
        }
      }

      // 2. Specific Reference / Serial Number Filter
      if (filters.referenceNumber && filters.referenceNumber.trim()) {
        const refQ = filters.referenceNumber.trim().toLowerCase();
        const serialMatch =
          (doc.serial_number && doc.serial_number.toLowerCase().includes(refQ)) ||
          doc.id.toLowerCase().includes(refQ) ||
          String(doc.sequence_number).includes(refQ) ||
          matchesFormValues(doc, refQ);
        if (!serialMatch) {
          return false;
        }
      }

      // 3. Specific Vendor Name / Business / Code Filter
      if (filters.vendorName && filters.vendorName.trim()) {
        const vQ = filters.vendorName.trim().toLowerCase();
        const nameMatch =
          doc.vendor_name.toLowerCase().includes(vQ) ||
          (doc.vendor_code && doc.vendor_code.toLowerCase().includes(vQ)) ||
          (ownerVendor?.business_name && ownerVendor.business_name.toLowerCase().includes(vQ)) ||
          (ownerVendor?.email && ownerVendor.email.toLowerCase().includes(vQ));
        if (!nameMatch) {
          return false;
        }
      }

      // 4. Vendor Code Exact Filter
      if (filters.vendorCode && filters.vendorCode !== 'all' && doc.vendor_code !== filters.vendorCode) {
        return false;
      }

      // 5. Category Filter
      if (filters.categoryId && filters.categoryId !== 'all' && doc.category_id !== filters.categoryId) {
        return false;
      }

      // 6. Status Filter
      if (filters.status && filters.status !== 'all' && doc.status !== filters.status) {
        return false;
      }

      // 7. Date Range Filter (inclusive YYYY-MM-DD)
      if (filters.dateFrom) {
        const docDate = doc.created_at.split('T')[0];
        if (docDate < filters.dateFrom) return false;
      }
      if (filters.dateTo) {
        const docDate = doc.created_at.split('T')[0];
        if (docDate > filters.dateTo) return false;
      }

      return true;
    });
  },

  cancelDocument(
    docId: string,
    reason: string,
    adminUser: User
  ): { success: boolean; error?: string; document?: VendorGeneratedDocument } {
    if (!isAdminAccount(adminUser) || !hasAdminModulePermission(adminUser, 'deeds', 'write')) {
      return { success: false, error: 'UNAUTHORIZED: Insufficient Admin permission to cancel legal documents' };
    }

    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];
    const idx = docs.findIndex((d) => d.id === docId);
    if (idx < 0) {
      return { success: false, error: 'DOCUMENT_NOT_FOUND' };
    }

    const targetDoc = docs[idx];
    targetDoc.status = 'cancelled';
    targetDoc.cancellation_reason = reason;
    targetDoc.cancelled_at = new Date().toISOString();
    targetDoc.updated_at = new Date().toISOString();

    docs[idx] = targetDoc;
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));

    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncSavedDocument(targetDoc, targetDoc.vendor_name))
        .catch(() => {});
    }

    this.addAdminLog(
      adminUser.full_name,
      'CANCEL_DOCUMENT',
      'DOCUMENT',
      `Admin cancelled document "${targetDoc.serial_number}" (${targetDoc.form_title}) of vendor "${targetDoc.vendor_name}". Reason: ${reason}`
    );

    return { success: true, document: targetDoc };
  },

  getDocumentById(docId: string, requestingUser: User): VendorGeneratedDocument | null {
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];
    const doc = docs.find((d) => d.id === docId);
    if (!doc) return null;

    // Security check: only document owner or admin can read
    if (!isAdminAccount(requestingUser) && doc.vendor_id !== requestingUser.id) {
      return null;
    }
    return doc;
  },

  updateDocumentStatus(
    docId: string,
    status: GeneratedDocumentStatus,
    requestingUser: User
  ): boolean {
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];
    const idx = docs.findIndex((d) => d.id === docId);
    if (idx < 0) return false;

    // Security check
    if (!isAdminAccount(requestingUser) && docs[idx].vendor_id !== requestingUser.id) {
      return false;
    }

    docs[idx].status = status;
    docs[idx].updated_at = new Date().toISOString();
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
    if (typeof window !== 'undefined') {
      const updatedDoc = docs[idx];
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncSavedDocument(updatedDoc, updatedDoc.vendor_name))
        .catch(() => {});
    }
    return true;
  },

  // ==========================================================================
  // STAGE 7: PUBLIC WEBSITE CONTENT MANAGEMENT
  // ==========================================================================

  getWebsiteContent(): WebsiteContent {
    const raw = localStorage.getItem(STORAGE_KEYS.WEBSITE_CONTENT);
    return raw ? JSON.parse(raw) : DEFAULT_WEBSITE_CONTENT;
  },

  saveWebsiteContent(content: WebsiteContent, adminName = 'Super Admin'): void {
    localStorage.setItem(STORAGE_KEYS.WEBSITE_CONTENT, JSON.stringify(content));
    this.addAdminLog(
      adminName,
      'UPDATE_WEBSITE_CONTENT',
      'WEBSITE_CONTENT',
      'Updated public portal website content (About Us, Services, Contacts, Terms & Policies)'
    );
  },

  // ==========================================================================
  // STAGE 7: PUBLIC RESUME BUILDER (DRAFT PERSISTENCE WITH PRIVACY PROTECTION)
  // ==========================================================================

  getPublicCVDraft(): ResumeData | null {
    const raw = localStorage.getItem(STORAGE_KEYS.PUBLIC_CV_DRAFT);
    return raw ? JSON.parse(raw) : null;
  },

  savePublicCVDraft(cv: ResumeData): void {
    localStorage.setItem(STORAGE_KEYS.PUBLIC_CV_DRAFT, JSON.stringify(cv));
  },

  clearPublicCVDraft(): void {
    localStorage.removeItem(STORAGE_KEYS.PUBLIC_CV_DRAFT);
  },

  getPublicCVVersions(): ResumeVersionSnapshot[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLIC_CV_VERSIONS);
      if (!raw) return [];
      const parsed: ResumeVersionSnapshot[] = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  savePublicCVVersion(
    cv: ResumeData,
    label?: string,
    trigger: 'manual' | 'auto_revert' = 'manual'
  ): ResumeVersionSnapshot {
    const existing = this.getPublicCVVersions();
    const maxVersion = existing.reduce((max, item) => Math.max(max, item.versionNumber || 0), 0);
    const nextVersionNumber = maxVersion + 1;
    const clonedSnapshot: ResumeData = JSON.parse(JSON.stringify(cv));

    const entry: ResumeVersionSnapshot = {
      id: `cvv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      versionNumber: nextVersionNumber,
      label:
        label?.trim() ||
        (trigger === 'auto_revert'
          ? `Auto-backup before revert (v${nextVersionNumber})`
          : `Saved Draft v${nextVersionNumber}`),
      savedAt: new Date().toISOString(),
      cvType: cv.type,
      language: cv.language,
      applicantName: cv.personal.full_name || 'Untitled Draft',
      trigger,
      snapshot: clonedSnapshot,
    };

    const updated = [entry, ...existing].slice(0, 25);
    localStorage.setItem(STORAGE_KEYS.PUBLIC_CV_VERSIONS, JSON.stringify(updated));
    return entry;
  },

  deletePublicCVVersion(versionId: string): ResumeVersionSnapshot[] {
    const updated = this.getPublicCVVersions().filter((v) => v.id !== versionId);
    localStorage.setItem(STORAGE_KEYS.PUBLIC_CV_VERSIONS, JSON.stringify(updated));
    return updated;
  },

  clearPublicCVVersions(): void {
    localStorage.removeItem(STORAGE_KEYS.PUBLIC_CV_VERSIONS);
  },

  getPublicCVProfiles(): SavedCVProfile[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PUBLIC_CV_PROFILES);
      if (!raw) return [];
      const parsed: SavedCVProfile[] = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  savePublicCVProfile(cv: ResumeData, profileName?: string, existingId?: string): SavedCVProfile {
    const existing = this.getPublicCVProfiles();
    const clonedData: ResumeData = JSON.parse(JSON.stringify(cv));
    const applicantName = cv.personal.full_name?.trim() || 'Untitled Applicant';
    const now = new Date().toISOString();
    const cleanProfileName =
      profileName?.trim() || `${applicantName} (${cv.type.replace('_', ' ').toUpperCase()})`;

    const matchIndex = existingId ? existing.findIndex((p) => p.id === existingId) : -1;
    const savedRecord: SavedCVProfile = {
      id: matchIndex >= 0 ? existing[matchIndex].id : `cvp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      profile_name: cleanProfileName,
      applicant_name: applicantName,
      cv_type: cv.type,
      language: cv.language,
      updated_at: now,
      data: { ...clonedData, updated_at: now },
    };

    const updated =
      matchIndex >= 0
        ? [savedRecord, ...existing.filter((p) => p.id !== savedRecord.id)]
        : [savedRecord, ...existing].slice(0, 30);

    localStorage.setItem(STORAGE_KEYS.PUBLIC_CV_PROFILES, JSON.stringify(updated));
    return savedRecord;
  },

  deletePublicCVProfile(profileId: string): SavedCVProfile[] {
    const updated = this.getPublicCVProfiles().filter((p) => p.id !== profileId);
    localStorage.setItem(STORAGE_KEYS.PUBLIC_CV_PROFILES, JSON.stringify(updated));
    return updated;
  },

  // ==========================================================================
  // STAGE 7: REPORTS SUMMARY & ANALYTICS
  // ==========================================================================

  getReportsSummary(filters?: { dateFrom?: string; dateTo?: string }) {
    const allUsers = this.getUsers();
    const vendors = allUsers.filter((u) => u.role === 'vendor');
    const packages = this.getPackages();
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    let docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];

    if (filters?.dateFrom) {
      docs = docs.filter((d) => d.created_at.split('T')[0] >= filters.dateFrom!);
    }
    if (filters?.dateTo) {
      docs = docs.filter((d) => d.created_at.split('T')[0] <= filters.dateTo!);
    }

    const totalVendors = vendors.length;
    const activeVendors = vendors.filter((u) => u.status === 'active').length;
    const pendingVendors = vendors.filter((u) => u.status === 'pending').length;
    const suspendedVendors = vendors.filter((u) => u.status === 'suspended').length;
    const deactivatedVendors = vendors.filter((u) => u.status === 'deactivated').length;
    const rejectedVendors = vendors.filter((u) => u.status === 'rejected').length;

    // Expired packages count
    const nowStr = new Date().toISOString().split('T')[0];
    const expiredVendors = vendors.filter(
      (u) => u.package_expiry_date && u.package_expiry_date < nowStr
    ).length;

    // Package distribution
    const packageDistribution = packages.map((pkg) => {
      const vCount = vendors.filter(
        (u) => u.package_id === pkg.id || u.package_name === pkg.name
      ).length;
      return {
        packageId: pkg.id,
        packageName: pkg.name,
        packageNameUr: pkg.name_ur,
        count: vCount,
        maxDocs: pkg.max_documents,
      };
    });

    // Document counts
    const totalDocs = docs.length;
    const finalizedDocs = docs.filter((d) => d.status === 'finalized').length;
    const printedDocs = docs.filter((d) => d.status === 'printed').length;
    const cancelledDocs = docs.filter((d) => d.status === 'cancelled').length;

    // Category breakdown
    const categoryCounts: Record<string, { id: string; name: string; name_ur: string; count: number }> = {};
    docs.forEach((d) => {
      if (!categoryCounts[d.category_id]) {
        categoryCounts[d.category_id] = {
          id: d.category_id,
          name: d.category_name,
          name_ur: d.category_name_ur,
          count: 0,
        };
      }
      categoryCounts[d.category_id].count++;
    });

    // Vendor usage and rankings
    const vendorDocCounts = vendors
      .map((u) => {
        const vendorDocs = docs.filter((d) => d.vendor_id === u.id);
        const used = u.used_documents || vendorDocs.length;
        const max = u.max_documents || 50;
        const remaining = Math.max(0, max - used);
        const isExpired = u.package_expiry_date ? u.package_expiry_date < nowStr : false;

        return {
          vendorId: u.id,
          vendorCode: u.vendor_code || 'V001',
          vendorName: u.full_name,
          businessName: u.business_name,
          email: u.email,
          status: u.status,
          packageName: u.package_name || 'None',
          usedDocs: used,
          maxDocs: max,
          remainingDocs: remaining,
          expiryDate: u.package_expiry_date || 'N/A',
          isExpired,
          docsInPeriod: vendorDocs.length,
        };
      })
      .sort((a, b) => b.docsInPeriod - a.docsInPeriod);

    // Monthly aggregation
    const monthlyStats: Record<string, { month: string; count: number }> = {};
    docs.forEach((d) => {
      const monthKey = d.created_at.slice(0, 7); // e.g. "2026-02"
      if (!monthlyStats[monthKey]) {
        monthlyStats[monthKey] = { month: monthKey, count: 0 };
      }
      monthlyStats[monthKey].count++;
    });

    return {
      totalVendors,
      activeVendors,
      pendingVendors,
      suspendedVendors,
      deactivatedVendors,
      rejectedVendors,
      expiredVendors,
      packageDistribution,
      totalDocs,
      finalizedDocs,
      printedDocs,
      cancelledDocs,
      categoryCounts: Object.values(categoryCounts),
      vendorDocCounts,
      monthlyStats: Object.values(monthlyStats).sort((a, b) => a.month.localeCompare(b.month)),
    };
  },

  // ==========================================================================
  // STAGE 7: CSV EXPORT WITH UTF-8 BOM & ROLE DATA ISOLATION
  // ==========================================================================

  exportVendorsCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export full vendor directory');
    }

    const vendors = this.getUsers().filter((u) => u.role === 'vendor');
    const headers = [
      'Vendor Code',
      'Full Name',
      'Business Name',
      'Email',
      'Mobile',
      'Address',
      'Status',
      'Package Name',
      'Used Documents',
      'Max Documents',
      'Package Start Date',
      'Package Expiry Date',
      'Registration Date',
    ];

    const escapeCSV = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = vendors.map((v) => [
      escapeCSV(v.vendor_code || ''),
      escapeCSV(v.full_name),
      escapeCSV(v.business_name),
      escapeCSV(v.email),
      escapeCSV(v.mobile),
      escapeCSV(v.address || ''),
      escapeCSV(v.status.toUpperCase()),
      escapeCSV(v.package_name || 'None'),
      escapeCSV(v.used_documents || 0),
      escapeCSV(v.max_documents || 0),
      escapeCSV(v.package_start_date || ''),
      escapeCSV(v.package_expiry_date || ''),
      escapeCSV(v.created_at.split('T')[0]),
    ]);

    // Prefix with UTF-8 BOM for perfect Excel rendering of Urdu / Pakistani text
    return '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  },

  exportDocumentsCSV(currentUser: User): string {
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    let docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];

    // Strict Data Isolation:
    // If vendor, only export their own documents and check if export is permitted
    if (currentUser.role === 'vendor') {
      if (currentUser.export_allowed === false) {
        throw new Error('EXPORT_PROHIBITED: CSV export is disabled for your current package');
      }
      docs = docs.filter((d) => d.vendor_id === currentUser.id);
    }

    const headers = [
      'Serial Number',
      'Sequence No',
      'Vendor Code',
      'Vendor Name',
      'Category Name',
      'Subcategory / Service',
      'Form Title',
      'Form Title (Urdu)',
      'Language',
      'Status',
      'Cancellation Reason',
      'Created Date',
    ];

    const escapeCSV = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = docs.map((d) => [
      escapeCSV(d.serial_number || ''),
      escapeCSV(d.sequence_number || 0),
      escapeCSV(d.vendor_code || ''),
      escapeCSV(d.vendor_name),
      escapeCSV(d.category_name),
      escapeCSV(d.subcategory_name),
      escapeCSV(d.form_title),
      escapeCSV(d.form_title_ur),
      escapeCSV(d.language.toUpperCase()),
      escapeCSV(d.status.toUpperCase()),
      escapeCSV(d.cancellation_reason || ''),
      escapeCSV(d.created_at.split('T')[0]),
    ]);

    return '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  },

  exportPackageUsageCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export package usage statistics');
    }

    const vendors = this.getUsers().filter((u) => u.role === 'vendor');
    const headers = [
      'Vendor Code',
      'Vendor Name',
      'Business Name',
      'Package Name',
      'Used Limit',
      'Max Quota',
      'Remaining Quota',
      'Package Expiry Date',
      'Status',
    ];

    const escapeCSV = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = vendors.map((v) => {
      const used = v.used_documents || 0;
      const max = v.max_documents || 0;
      const remaining = Math.max(0, max - used);
      return [
        escapeCSV(v.vendor_code || ''),
        escapeCSV(v.full_name),
        escapeCSV(v.business_name),
        escapeCSV(v.package_name || 'None'),
        escapeCSV(used),
        escapeCSV(max),
        escapeCSV(remaining),
        escapeCSV(v.package_expiry_date || ''),
        escapeCSV(v.status.toUpperCase()),
      ];
    });

    return '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  },

  exportCategoryReportCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export category reports');
    }

    const categories = this.getCategories();
    const rawDocs = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
    const docs: VendorGeneratedDocument[] = rawDocs ? JSON.parse(rawDocs) : [];

    const headers = [
      'Category ID',
      'Category Name',
      'Category Name (Urdu)',
      'Subcategories Count',
      'Total Documents Generated',
      'Active Status',
    ];

    const escapeCSV = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = categories.map((cat) => {
      const subs = this.getSubcategories(cat.id);
      const docCount = docs.filter((d) => d.category_id === cat.id).length;
      return [
        escapeCSV(cat.id),
        escapeCSV(cat.name),
        escapeCSV(cat.name_ur),
        escapeCSV(subs.length),
        escapeCSV(docCount),
        escapeCSV(cat.is_active ? 'ACTIVE' : 'INACTIVE'),
      ];
    });

    return '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  },

  // ==========================================================================
  // STAGE 9: ADMIN DASHBOARD KPIs, PAYMENT REPORTS & FULL DATABASE BACKUP
  // ==========================================================================

  getSubscriptionKPIs() {
    this.syncExpiriesAndNotifications();
    const vendors = this.getUsers().filter((u) => u.role === 'vendor');
    const payments = this.getVendorPayments();
    const renewals = this.getRenewalRequests();
    const subs = this.getVendorSubscriptions();

    const activePackages = vendors.filter((v) => {
      const ps = this.getVendorPackageStatus(v);
      return ps.status === 'active' || ps.status === 'expiring_soon';
    });
    const expiringSoon = vendors.filter((v) => this.getVendorPackageStatus(v).status === 'expiring_soon');
    const expiredPackages = vendors.filter((v) => this.getVendorPackageStatus(v).status === 'expired');

    const pendingPayments = payments.filter((p) => p.payment_status === 'Pending' || p.payment_status === 'Partial');
    const paidPayments = payments.filter((p) => p.payment_status === 'Paid');

    return {
      totalVendors: vendors.length,
      pendingRegistrations: vendors.filter((v) => v.status === 'pending').length,
      activeVendors: vendors.filter((v) => v.status === 'active').length,
      suspendedVendors: vendors.filter((v) => v.status === 'suspended').length,
      deactivatedVendors: vendors.filter((v) => v.status === 'deactivated').length,
      rejectedVendors: vendors.filter((v) => v.status === 'rejected').length,
      activePackages: activePackages.length,
      expiringSoon: expiringSoon.length,
      expiredPackages: expiredPackages.length,
      pendingRenewalRequests: renewals.filter((r) => r.status === 'pending').length,
      pendingPayments: pendingPayments.length,
      paidSubscriptions: paidPayments.length,
      totalBilledAmount: payments.reduce((sum, p) => sum + (p.final_amount || 0), 0),
      totalCollectedAmount: payments.reduce((sum, p) => sum + (p.paid_amount || 0), 0),
      totalOutstandingAmount: payments.reduce((sum, p) => sum + (p.remaining_amount || 0), 0),
      totalSubscriptionsCount: subs.length,
    };
  },

  getVendorPaymentReport(currentUser: User) {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can view vendor payment reports');
    }
    const vendors = this.getUsers().filter((u) => u.role === 'vendor');
    const payments = this.getVendorPayments();
    const subs = this.getVendorSubscriptions();

    return vendors.map((v) => {
      const vPayments = payments.filter((p) => p.vendor_id === v.id);
      const vSubs = subs.filter((s) => s.vendor_id === v.id);
      const totalOriginal = vPayments.reduce((s, p) => s + (p.original_price || 0), 0);
      const totalDiscount = vPayments.reduce((s, p) => s + (p.discount_amount || 0), 0);
      const totalFinal = vPayments.reduce((s, p) => s + (p.final_amount || 0), 0);
      const totalPaid = vPayments.reduce((s, p) => s + (p.paid_amount || 0), 0);
      const totalRemaining = vPayments.reduce((s, p) => s + (p.remaining_amount || 0), 0);
      const latestPayment = vPayments[0];
      return {
        vendorId: v.id,
        vendorCode: v.vendor_code || 'V-N/A',
        vendorName: v.full_name,
        businessName: v.business_name,
        mobile: v.mobile,
        accountStatus: v.status,
        packageName: v.package_name || 'None',
        packageStatus: this.getVendorPackageStatus(v).status,
        expiryDate: v.package_expiry_date || 'N/A',
        subscriptionsCount: vSubs.length,
        totalOriginal,
        totalDiscount,
        totalFinal,
        totalPaid,
        totalRemaining,
        latestPaymentStatus: latestPayment?.payment_status || 'N/A',
      };
    });
  },

  exportPaymentsCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export payment ledger');
    }
    const payments = this.getVendorPayments();
    const headers = [
      'Payment ID',
      'Vendor Code',
      'Vendor Name',
      'Package Name',
      'Original Price',
      'Discount',
      'Final Amount',
      'Paid Amount',
      'Remaining Amount',
      'Payment Method',
      'Transaction Ref',
      'Payment Date',
      'Payment Status',
      'Renewal Date',
      'Admin Notes',
    ];
    const escapeCSV = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = payments.map((p) => [
      escapeCSV(p.id),
      escapeCSV(p.vendor_code || ''),
      escapeCSV(p.vendor_name),
      escapeCSV(p.package_name),
      escapeCSV(p.original_price),
      escapeCSV(p.discount_amount),
      escapeCSV(p.final_amount),
      escapeCSV(p.paid_amount),
      escapeCSV(p.remaining_amount),
      escapeCSV(p.payment_method),
      escapeCSV(p.transaction_reference || ''),
      escapeCSV(p.payment_date || ''),
      escapeCSV(p.payment_status),
      escapeCSV(p.renewal_date || ''),
      escapeCSV(p.admin_notes || ''),
    ]);
    return '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  },

  exportRenewalHistoryCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export renewal history');
    }
    const subs = this.getVendorSubscriptions();
    const headers = [
      'Subscription ID',
      'Vendor Code',
      'Vendor Name',
      'Package Name',
      'Action Type',
      'Duration Days',
      'Start Date',
      'End Date',
      'Status',
      'Final Amount',
      'Assigned By',
      'Renewal Date',
      'Admin Notes',
    ];
    const escapeCSV = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = subs.map((s) => [
      escapeCSV(s.id),
      escapeCSV(s.vendor_code || ''),
      escapeCSV(s.vendor_name),
      escapeCSV(s.package_name),
      escapeCSV(s.action_type.toUpperCase()),
      escapeCSV(s.duration_days),
      escapeCSV(s.start_date),
      escapeCSV(s.end_date),
      escapeCSV(s.status.toUpperCase()),
      escapeCSV(s.final_amount),
      escapeCSV(s.assigned_by),
      escapeCSV(s.renewal_date || ''),
      escapeCSV(s.admin_notes || ''),
    ]);
    return '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows.map((r) => r.join(','))].join('\r\n');
  },

  // ==========================================================================
  // STAGE 10: FINANCE ANALYTICS, RECEIPTS, ADMIN USERS & SECURITY
  // ==========================================================================

  getDateWiseFinanceReport(dateFrom?: string, dateTo?: string) {
    let payments = this.getVendorPayments();
    if (dateFrom) {
      payments = payments.filter((p) => (p.payment_date || p.created_at.slice(0, 10)) >= dateFrom);
    }
    if (dateTo) {
      payments = payments.filter((p) => (p.payment_date || p.created_at.slice(0, 10)) <= dateTo);
    }
    const billed = payments.reduce((s, p) => s + (p.final_amount || 0), 0);
    const discount = payments.reduce((s, p) => s + (p.discount_amount || 0), 0);
    const paid = payments.reduce((s, p) => s + (p.paid_amount || 0), 0);
    const remaining = payments.reduce((s, p) => s + (p.remaining_amount || 0), 0);
    const refunded = payments
      .filter((p) => p.payment_status === 'Refunded')
      .reduce((s, p) => s + (p.final_amount || 0), 0);

    return { payments, billed, discount, paid, remaining, refunded, count: payments.length };
  },

  getPackageWiseRevenue(filters?: { dateFrom?: string; dateTo?: string }) {
    const pkgs = this.getPackages();
    const { payments } = this.getDateWiseFinanceReport(filters?.dateFrom, filters?.dateTo);
    const map = new Map<
      string,
      {
        packageId: string;
        packageName: string;
        packageNameUr: string;
        subscriptionsCount: number;
        billedAmount: number;
        discountAmount: number;
        collectedAmount: number;
        remainingAmount: number;
        paidCount: number;
        pendingCount: number;
      }
    >();

    pkgs.forEach((pkg) => {
      map.set(pkg.id, {
        packageId: pkg.id,
        packageName: pkg.name,
        packageNameUr: pkg.name_ur,
        subscriptionsCount: 0,
        billedAmount: 0,
        discountAmount: 0,
        collectedAmount: 0,
        remainingAmount: 0,
        paidCount: 0,
        pendingCount: 0,
      });
    });

    payments.forEach((p) => {
      const existing = map.get(p.package_id) || {
        packageId: p.package_id,
        packageName: p.package_name,
        packageNameUr: p.package_name,
        subscriptionsCount: 0,
        billedAmount: 0,
        discountAmount: 0,
        collectedAmount: 0,
        remainingAmount: 0,
        paidCount: 0,
        pendingCount: 0,
      };
      existing.subscriptionsCount += 1;
      existing.billedAmount += p.final_amount || 0;
      existing.discountAmount += p.discount_amount || 0;
      existing.collectedAmount += p.paid_amount || 0;
      existing.remainingAmount += p.remaining_amount || 0;
      if (p.payment_status === 'Paid') existing.paidCount += 1;
      if (p.payment_status === 'Pending' || p.payment_status === 'Partial') existing.pendingCount += 1;
      map.set(p.package_id, existing);
    });

    return Array.from(map.values()).sort((a, b) => b.collectedAmount - a.collectedAmount || b.billedAmount - a.billedAmount);
  },

  getMonthlyRevenueReport(filters?: { dateFrom?: string; dateTo?: string }) {
    const { payments } = this.getDateWiseFinanceReport(filters?.dateFrom, filters?.dateTo);
    const map: Record<
      string,
      { month: string; transactions: number; billedAmount: number; discountAmount: number; collectedAmount: number; remainingAmount: number }
    > = {};

    payments.forEach((p) => {
      const dateStr = p.payment_date || p.created_at.slice(0, 10);
      const month = dateStr.slice(0, 7);
      if (!map[month]) {
        map[month] = {
          month,
          transactions: 0,
          billedAmount: 0,
          discountAmount: 0,
          collectedAmount: 0,
          remainingAmount: 0,
        };
      }
      map[month].transactions += 1;
      map[month].billedAmount += p.final_amount || 0;
      map[month].discountAmount += p.discount_amount || 0;
      map[month].collectedAmount += p.paid_amount || 0;
      map[month].remainingAmount += p.remaining_amount || 0;
    });

    return Object.values(map).sort((a, b) => b.month.localeCompare(a.month));
  },

  getPaymentReceiptData(paymentId: string) {
    const payment = this.getVendorPayments().find((p) => p.id === paymentId);
    if (!payment) return null;
    const vendor = this.getUsers().find((u) => u.id === payment.vendor_id) || null;
    const subscription = this.getVendorSubscriptions().find((s) => s.id === payment.subscription_id) || null;
    const settings = this.getSettings();
    return {
      receiptNumber: `RCPT-${payment.id.replace(/[^a-zA-Z0-9]/g, '').slice(-8).toUpperCase()}`,
      payment,
      vendor,
      subscription,
      settings,
    };
  },

  exportFinanceSummaryCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export finance summary');
    }
    const pkgRev = this.getPackageWiseRevenue();
    const monthly = this.getMonthlyRevenueReport();
    const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    const lines: string[] = [
      ['Section', 'Group / Month', 'Transactions', 'Billed PKR', 'Discount PKR', 'Collected PKR', 'Remaining PKR'].map(esc).join(','),
      ...pkgRev.map((r) =>
        [esc('PACKAGE'), esc(r.packageName), esc(r.subscriptionsCount), esc(r.billedAmount), esc(r.discountAmount), esc(r.collectedAmount), esc(r.remainingAmount)].join(',')
      ),
      ...monthly.map((m) =>
        [esc('MONTHLY'), esc(m.month), esc(m.transactions), esc(m.billedAmount), esc(m.discountAmount), esc(m.collectedAmount), esc(m.remainingAmount)].join(',')
      ),
    ];
    return '\uFEFF' + lines.join('\r\n');
  },

  getAdminUsers(): User[] {
    return this.getUsers().filter((u) => isAdminAccount(u));
  },

  saveAdminUser(
    data: {
      id?: string;
      full_name: string;
      email: string;
      mobile: string;
      password?: string;
      admin_role: AdminRoleType;
      admin_permissions?: AdminModuleKey[];
      category_authorities?: CategoryAuthorityFlags;
      is_active?: boolean;
      business_name?: string;
    },
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; user?: User; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'admin_users', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const users = this.getUsers();
    const cleanEmail = data.email.trim().toLowerCase();
    const cleanMobile = normalizeMobile(data.mobile);

    const dupEmail = users.find((u) => u.id !== data.id && u.email.trim().toLowerCase() === cleanEmail);
    if (dupEmail) return { success: false, error: 'EMAIL_ALREADY_EXISTS' };

    if (cleanMobile) {
      const dupMob = users.find((u) => u.id !== data.id && normalizeMobile(u.mobile) === cleanMobile);
      if (dupMob) return { success: false, error: 'MOBILE_ALREADY_EXISTS' };
    }

    const nowIso = new Date().toISOString();
    const perms =
      data.admin_permissions && data.admin_permissions.length > 0
        ? data.admin_permissions
        : DEFAULT_ROLE_PERMISSIONS[data.admin_role] || ['dashboard'];

    if (data.id) {
      const idx = users.findIndex((u) => u.id === data.id && isAdminAccount(u));
      if (idx < 0) return { success: false, error: 'ADMIN_NOT_FOUND' };
      const existing = users[idx];
      const safeRole: AdminRoleType = existing.id === 'usr-admin-1' ? 'master_admin' : data.admin_role;
      const resolvedCatAuth: CategoryAuthorityFlags =
        existing.id === 'usr-admin-1'
          ? { can_create: true, can_edit: true, can_delete: true, can_share: true }
          : data.category_authorities ||
            existing.category_authorities || {
              can_create: safeRole !== 'read_only_admin',
              can_edit: safeRole !== 'read_only_admin',
              can_delete: safeRole !== 'read_only_admin',
              can_share: safeRole !== 'read_only_admin',
            };
      const updated: User = {
        ...existing,
        full_name: data.full_name.trim(),
        email: data.email.trim(),
        mobile: data.mobile.trim(),
        business_name: (data.business_name || existing.business_name || 'Mujahid Ayub Enterprises').trim(),
        admin_role: safeRole,
        admin_permissions: existing.id === 'usr-admin-1' ? [...ALL_ADMIN_MODULES] : perms,
        category_authorities: resolvedCatAuth,
        is_active: existing.id === 'usr-admin-1' ? true : data.is_active ?? existing.is_active ?? true,
        updated_at: nowIso,
      };
      users[idx] = updated;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      const cur = this.getCurrentUser();
      if (cur && cur.id === updated.id) this.setCurrentUser(updated);
      this.addAdminLog(auth.adminName, 'UPDATE_ADMIN_USER', 'ADMIN_USER', `Updated admin "${updated.full_name}" (Role: ${updated.admin_role})`);
      return { success: true, user: updated };
    }

    const newCatAuth: CategoryAuthorityFlags =
      data.category_authorities || {
        can_create: data.admin_role !== 'read_only_admin',
        can_edit: data.admin_role !== 'read_only_admin',
        can_delete: data.admin_role !== 'read_only_admin',
        can_share: data.admin_role !== 'read_only_admin',
      };

    const newAdmin: User = {
      id: `usr-admin-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      full_name: data.full_name.trim(),
      email: data.email.trim(),
      mobile: data.mobile.trim(),
      business_name: (data.business_name || 'Mujahid Ayub Enterprises').trim(),
      role: 'admin_user',
      admin_role: data.admin_role,
      admin_permissions: perms,
      category_authorities: newCatAuth,
      is_active: data.is_active ?? true,
      status: 'active',
      created_at: nowIso,
      updated_at: nowIso,
    };
    users.push(newAdmin);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.addAdminLog(auth.adminName, 'CREATE_ADMIN_USER', 'ADMIN_USER', `Created admin user "${newAdmin.full_name}" (${newAdmin.admin_role})`);
    return { success: true, user: newAdmin };
  },

  createAdminUser(
    actingUser: User | string,
    data: {
      full_name: string;
      email: string;
      mobile: string;
      password?: string;
      admin_role: AdminRoleType;
      admin_permissions?: AdminModuleKey[];
      category_authorities?: CategoryAuthorityFlags;
      is_active?: boolean;
      business_name?: string;
    }
  ): { success: boolean; user?: User; error?: string } {
    return this.saveAdminUser(data, actingUser);
  },

  toggleAdminUserActive(
    userId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; user?: User; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'admin_users', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (userId === 'usr-admin-1') return { success: false, error: 'CANNOT_DEACTIVATE_MASTER_ADMIN' };
    if (typeof actingUser !== 'string' && actingUser.id === userId) {
      return { success: false, error: 'CANNOT_DEACTIVATE_SELF' };
    }

    const users = this.getUsers();
    const idx = users.findIndex((u) => u.id === userId && isAdminAccount(u));
    if (idx < 0) return { success: false, error: 'ADMIN_NOT_FOUND' };

    users[idx] = {
      ...users[idx],
      is_active: !(users[idx].is_active ?? true),
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.addAdminLog(
      auth.adminName,
      'TOGGLE_ADMIN_USER_STATUS',
      'ADMIN_USER',
      `${users[idx].is_active ? 'Activated' : 'Deactivated'} admin user "${users[idx].full_name}"`
    );
    return { success: true, user: users[idx] };
  },

  deleteAdminUser(
    userId: string,
    actingUser: User | string = 'Super Admin'
  ): { success: boolean; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'admin_users', true);
    if (!auth.ok) return { success: false, error: auth.error };
    if (userId === 'usr-admin-1' || userId === OWNER_ACCOUNT_IDS.admin) {
      return { success: false, error: 'CANNOT_DELETE_MASTER_ADMIN' };
    }
    if (typeof actingUser !== 'string' && actingUser.id === userId) {
      return { success: false, error: 'CANNOT_DELETE_SELF' };
    }

    const users = this.getUsers();
    const target = users.find((u) => u.id === userId && isAdminAccount(u));
    if (!target) return { success: false, error: 'ADMIN_NOT_FOUND' };
    if (target.email.trim().toLowerCase() === 'mujahidayub24@gmail.com') {
      return { success: false, error: 'CANNOT_DELETE_MASTER_ADMIN' };
    }

    const remaining = users.filter((u) => u.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(remaining));
    this.addAdminLog(
      auth.adminName,
      'DELETE_ADMIN_USER',
      'ADMIN_USER',
      `Deleted admin user "${target.full_name}" (${target.email})`
    );
    return { success: true };
  },

  changeAdminPassword(
    _adminId: string,
    _currentPassword: string,
    _newPassword: string,
    _actingUser?: User | string
  ): { success: boolean; error?: string } {
    return { success: false, error: 'USE_FIREBASE_PASSWORD_RESET' };
  },

  getCsrfToken(): string {
    let token = localStorage.getItem(STORAGE_KEYS.CSRF_TOKEN);
    if (!token) {
      token = `mae_csrf_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(STORAGE_KEYS.CSRF_TOKEN, token);
    }
    return token;
  },

  rotateCsrfToken(actingUser?: User | string): { success: boolean; token?: string; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'settings', true);
    if (!auth.ok) return { success: false, error: auth.error };
    const nextToken = `mae_csrf_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem(STORAGE_KEYS.CSRF_TOKEN, nextToken);
    this.addAdminLog(auth.adminName, 'ROTATE_CSRF_TOKEN', 'SECURITY', 'Rotated session CSRF security token');
    return { success: true, token: nextToken };
  },

  getAdminDashboardKPIs() {
    const subKPIs = this.getSubscriptionKPIs();
    const packages = this.getPackages();
    const activeNonArchivedPackages = packages.filter((p) => !p.is_archived);
    const catalog = this.getAdminTemplateCatalog();
    const publishedDeeds = catalog.filter((c) => Boolean(c.publishedTemplate && c.publishedTemplate.is_active && (c.publishedTemplate.workflow_status || 'published') === 'published')).length;
    const draftDeeds = catalog.filter(
      (c) =>
        (c.latestVersion && ['draft', 'in_review', 'approved'].includes(c.latestVersion.workflow_status)) ||
        !c.publishedTemplate
    ).length;
    const allDocs = this.getAllDocumentsForAdmin();
    const payments = this.getVendorPayments();
    const vendors = this.getUsers().filter((u) => u.role === 'vendor');
    const pendingPaymentsList = payments.filter((p) => p.payment_status === 'Pending' || p.payment_status === 'Partial');

    return {
      // 16 Core Admin Dashboard KPIs
      totalVendors: subKPIs.totalVendors,
      activeVendors: subKPIs.activeVendors,
      pendingVendors: subKPIs.pendingRegistrations,
      suspendedVendors: subKPIs.suspendedVendors,
      deactivatedVendors: subKPIs.deactivatedVendors,
      totalPackages: activeNonArchivedPackages.length,
      activeSubscriptions: subKPIs.activePackages,
      expiringPackages: subKPIs.expiringSoon,
      expiredPackages: subKPIs.expiredPackages,
      pendingRenewalRequests: subKPIs.pendingRenewalRequests,
      totalDeeds: catalog.length,
      publishedDeeds,
      draftDeeds,
      totalGeneratedDocuments: allDocs.length,
      pendingPayments: subKPIs.pendingPayments,
      pendingPaymentsAmount: pendingPaymentsList.reduce((s, p) => s + (p.remaining_amount || 0), 0),
      totalReceivedPayments: subKPIs.totalCollectedAmount,
      paidPaymentsCount: subKPIs.paidSubscriptions,
      rejectedVendors: subKPIs.rejectedVendors,
      totalBilledAmount: subKPIs.totalBilledAmount,

      // Operational Panels
      recentActivities: this.getAdminLogs().slice(0, 8),
      recentRegistrations: [...vendors]
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 6),
      recentPayments: [...payments]
        .sort((a, b) => (b.payment_date || b.created_at).localeCompare(a.payment_date || a.created_at))
        .slice(0, 6),
      expiringSubscriptions: vendors
        .filter((v) => {
          const st = this.getVendorPackageStatus(v).status;
          return st === 'expiring_soon' || st === 'expired';
        })
        .slice(0, 6),
    };
  },

  exportFullDatabaseBackup(): string {
    const readJsonSafe = (key: string, fallback: any) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    const snapshot: Record<string, any> = {
      exported_at: new Date().toISOString(),
      schema_version: APP_DATA_SCHEMA_VERSION,
      portal: 'DEED WRITER | وثیقہ نویس',
      data: {
        users: this.getUsers(),
        packages: this.getPackages(),
        subscriptions: this.getVendorSubscriptions(),
        payments: this.getVendorPayments(),
        renewal_requests: this.getRenewalRequests(),
        status_history: this.getVendorStatusHistory(),
        notifications: this.getAllNotifications(),
        categories: this.getCategories(),
        subcategories: this.getSubcategories(),
        templates: this.getLegalTemplates(),
        template_versions: this.getTemplateVersions(),
        pre_built_forms: this.getPreBuiltForms(),
        documents: this.getAllDocumentsForAdmin(),
        serial_trackers: this.getSerialTrackers(),
        admin_logs: this.getAdminLogs(),
        settings: this.getSettings(),
        dynamic_variables: this.getDynamicVariables(),
        normal_transactions: this.getNormalUserTransactions(),
        clients: this.getRawAllClients(),
        clauses: this.getClauses(),
        deleted_default_clauses: readJsonSafe(STORAGE_KEYS.DELETED_DEFAULT_CLAUSES, []),
        waseeqa_register: readJsonSafe(STORAGE_KEYS.WASEEQA_REGISTER, []),
        chamber_staff: readJsonSafe(STORAGE_KEYS.CHAMBER_STAFF, []),
        vendor_snippets: readJsonSafe(STORAGE_KEYS.VENDOR_SNIPPETS, []),
        template_requests: readJsonSafe(STORAGE_KEYS.TEMPLATE_REQUESTS, []),
        print_settings: readJsonSafe(STORAGE_KEYS.PRINT_SETTINGS, DEFAULT_PRINT_SETTINGS),
        category_print_settings: readJsonSafe(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS, {}),
        banners: this.getBanners(),
        links: this.getImportantLinks(),
        website_content: this.getWebsiteContent(),
      },
    };
    return JSON.stringify(snapshot, null, 2);
  },

  importFullDatabaseBackup(
    rawJson: string,
    actingUser: User | string = 'Super Admin',
    options?: { mode?: 'replace' | 'merge' }
  ): {
    success: boolean;
    error?: string;
    restoredCounts?: Record<string, number>;
    exportedAt?: string;
  } {
    const auth = resolveActingAdmin(actingUser, 'settings', true);
    if (!auth.ok) {
      return { success: false, error: auth.error || 'ADMIN_PERMISSION_REQUIRED' };
    }

    if (!rawJson || rawJson.length > 25 * 1024 * 1024) {
      return { success: false, error: 'INVALID_BACKUP_SIZE' };
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return { success: false, error: 'INVALID_JSON_FORMAT' };
    }

    const payload = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { success: false, error: 'INVALID_BACKUP_STRUCTURE' };
    }

    const mode = options?.mode === 'replace' ? 'replace' : 'merge';

    const arrayKeys: Array<[string, string]> = [
      ['users', STORAGE_KEYS.USERS],
      ['packages', STORAGE_KEYS.PACKAGES],
      ['subscriptions', STORAGE_KEYS.SUBSCRIPTIONS],
      ['payments', STORAGE_KEYS.PAYMENTS],
      ['renewal_requests', STORAGE_KEYS.RENEWAL_REQUESTS],
      ['status_history', STORAGE_KEYS.STATUS_HISTORY],
      ['notifications', STORAGE_KEYS.NOTIFICATIONS],
      ['categories', STORAGE_KEYS.CATEGORIES],
      ['subcategories', STORAGE_KEYS.SUBCATEGORIES],
      ['templates', STORAGE_KEYS.TEMPLATES],
      ['template_versions', STORAGE_KEYS.TEMPLATE_VERSIONS],
      ['pre_built_forms', STORAGE_KEYS.PRE_BUILT_FORMS],
      ['documents', STORAGE_KEYS.DOCUMENTS],
      ['serial_trackers', STORAGE_KEYS.SERIAL_TRACKERS],
      ['admin_logs', STORAGE_KEYS.LOGS],
      ['dynamic_variables', STORAGE_KEYS.DYNAMIC_VARIABLES],
      ['normal_transactions', STORAGE_KEYS.NORMAL_TRANSACTIONS],
      ['clients', STORAGE_KEYS.CLIENTS],
      ['clauses', STORAGE_KEYS.CLAUSES],
      ['waseeqa_register', STORAGE_KEYS.WASEEQA_REGISTER],
      ['chamber_staff', STORAGE_KEYS.CHAMBER_STAFF],
      ['vendor_snippets', STORAGE_KEYS.VENDOR_SNIPPETS],
      ['template_requests', STORAGE_KEYS.TEMPLATE_REQUESTS],
      ['banners', STORAGE_KEYS.BANNERS],
      ['links', STORAGE_KEYS.LINKS],
    ];

    const existingUsers = this.getUsers();
    const fallbackAdmin =
      (typeof actingUser === 'object' && actingUser ? actingUser : undefined) ||
      existingUsers.find((u) => u.id === auth.adminId) ||
      existingUsers.find((u) => u.role === 'super_admin' && u.is_active !== false);

    const restoredCounts: Record<string, number> = {};
    let matchedSections = 0;

    for (const [key, storageKey] of arrayKeys) {
      if (key in payload) {
        if (!Array.isArray(payload[key])) {
          return { success: false, error: `INVALID_SECTION_${key.toUpperCase()}` };
        }
        let items = payload[key] as any[];
        if (key === 'categories' || key === 'subcategories' || key === 'templates' || key === 'template_versions') {
          items = items.map((entry) =>
            entry && typeof entry === 'object' ? { ...entry, created_by_admin: true } : entry
          );
        }

        if (mode === 'merge') {
          try {
            const curRaw = localStorage.getItem(storageKey);
            const curArr = curRaw ? JSON.parse(curRaw) : [];
            if (Array.isArray(curArr) && curArr.length > 0) {
              if (key === 'serial_trackers') {
                const map = new Map<string, any>();
                curArr.forEach((t: any) => t?.vendor_id && map.set(t.vendor_id, t));
                items.forEach((t: any) => {
                  if (!t?.vendor_id) return;
                  const ex = map.get(t.vendor_id);
                  if (!ex || Number(t.last_sequence || 0) > Number(ex.last_sequence || 0)) {
                    map.set(t.vendor_id, t);
                  }
                });
                items = Array.from(map.values());
              } else {
                items = mergeRecordsById(curArr, items);
              }
            }
          } catch {
            // fallback to incoming items
          }
        }

        if (key === 'users') {
          const hasSuper = items.some(
            (u) => u && u.role === 'super_admin' && u.is_active !== false
          );
          if (!hasSuper && fallbackAdmin) {
            items = [fallbackAdmin, ...items];
          } else if (fallbackAdmin && !items.some((u) => u && u.id === fallbackAdmin.id)) {
            items = [fallbackAdmin, ...items];
          }
        }

        localStorage.setItem(storageKey, JSON.stringify(items));
        restoredCounts[key] = items.length;
        matchedSections += 1;
      }
    }

    if (Array.isArray(payload.deleted_default_clauses)) {
      localStorage.setItem(STORAGE_KEYS.DELETED_DEFAULT_CLAUSES, JSON.stringify(payload.deleted_default_clauses));
    }

    if (payload.print_settings && typeof payload.print_settings === 'object' && !Array.isArray(payload.print_settings)) {
      localStorage.setItem(STORAGE_KEYS.PRINT_SETTINGS, JSON.stringify({ ...DEFAULT_PRINT_SETTINGS, ...payload.print_settings }));
      matchedSections += 1;
    }

    if (payload.category_print_settings && typeof payload.category_print_settings === 'object' && !Array.isArray(payload.category_print_settings)) {
      const curCatPrint = (() => {
        try {
          const raw = localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS);
          return raw ? JSON.parse(raw) : {};
        } catch {
          return {};
        }
      })();
      localStorage.setItem(
        STORAGE_KEYS.CATEGORY_PRINT_SETTINGS,
        JSON.stringify(mode === 'merge' ? { ...curCatPrint, ...payload.category_print_settings } : payload.category_print_settings)
      );
      matchedSections += 1;
    }

    if (payload.settings && typeof payload.settings === 'object' && !Array.isArray(payload.settings)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(payload.settings));
      restoredCounts.settings = 1;
      matchedSections += 1;
    }

    if (
      payload.website_content &&
      typeof payload.website_content === 'object' &&
      !Array.isArray(payload.website_content)
    ) {
      localStorage.setItem(STORAGE_KEYS.WEBSITE_CONTENT, JSON.stringify(payload.website_content));
      restoredCounts.website_content = 1;
      matchedSections += 1;
    }

    if (matchedSections === 0) {
      return { success: false, error: 'NO_RECOGNIZED_BACKUP_SECTIONS' };
    }

    localStorage.setItem(STORAGE_KEYS.PURGED_AUTO_CATALOG_V1, '1');
    this.addAdminLog(
      auth.adminName,
      'IMPORT_DATABASE_BACKUP',
      'SYSTEM',
      `Restored (${mode}) ${matchedSections} backup sections (${restoredCounts.documents ?? 0} docs, ${restoredCounts.templates ?? 0} templates, ${restoredCounts.users ?? 0} users).`
    );

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('mae:categories-updated'));
      window.dispatchEvent(new Event('mae:clauses-updated'));
    }

    return {
      success: true,
      restoredCounts,
      exportedAt: typeof parsed?.exported_at === 'string' ? parsed.exported_at : undefined,
    };
  },

  // ==========================================================================
  // DYNAMIC VARIABLE MANAGER (DRAFTING AUTO-FILL PLACEHOLDERS)
  // ==========================================================================

  getDefaultDynamicVariables(): DynamicVariable[] {
    const today = todayIsoDate();
    const now = new Date().toISOString();
    return [
      {
        id: 'dv-client-name',
        token: '[Client Name]',
        label: 'Client Name',
        label_ur: 'سائل / موکل کا نام',
        value: '',
        field_type: 'text',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-father-name',
        token: '[Father Name]',
        label: 'Father / Husband Name',
        label_ur: 'ولدیت / زوجیت',
        value: '',
        field_type: 'text',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-cnic',
        token: '[CNIC]',
        label: 'CNIC Number',
        label_ur: 'شناختی کارڈ نمبر',
        value: '',
        field_type: 'cnic',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-mobile',
        token: '[Mobile]',
        label: 'Mobile Number',
        label_ur: 'موبائل نمبر',
        value: '',
        field_type: 'mobile',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-date',
        token: '[Date]',
        label: 'Execution Date',
        label_ur: 'تاریخِ تحریر',
        value: today,
        field_type: 'date',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-address',
        token: '[Address]',
        label: 'Address / Residence',
        label_ur: 'مکمل پتہ / سکونت',
        value: '',
        field_type: 'text',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-amount',
        token: '[Amount]',
        label: 'Amount (PKR)',
        label_ur: 'کل رقم (روپے)',
        value: '',
        field_type: 'amount',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-witness-1',
        token: '[Witness 1]',
        label: 'Witness 1 Name',
        label_ur: 'گواہ اول',
        value: '',
        field_type: 'text',
        is_system: true,
        updated_at: now,
      },
      {
        id: 'dv-witness-2',
        token: '[Witness 2]',
        label: 'Witness 2 Name',
        label_ur: 'گواہ دوم',
        value: '',
        field_type: 'text',
        is_system: true,
        updated_at: now,
      },
    ];
  },

  normalizeVariableToken(raw: string): string {
    const cleaned = (raw || '').trim().replace(/^\[+/, '').replace(/\]+$/, '').trim();
    return cleaned ? `[${cleaned}]` : '';
  },

  getDynamicVariables(scopeId?: string): DynamicVariable[] {
    const storageKey = scopeId ? `${STORAGE_KEYS.DYNAMIC_VARIABLES}_${scopeId}` : STORAGE_KEYS.DYNAMIC_VARIABLES;
    const raw = localStorage.getItem(storageKey);
    if (!raw) {
      const defaults = this.getDefaultDynamicVariables();
      localStorage.setItem(storageKey, JSON.stringify(defaults));
      return defaults;
    }
    try {
      const parsed: DynamicVariable[] = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : this.getDefaultDynamicVariables();
    } catch {
      return this.getDefaultDynamicVariables();
    }
  },

  saveDynamicVariables(vars: DynamicVariable[], scopeId?: string): void {
    const storageKey = scopeId ? `${STORAGE_KEYS.DYNAMIC_VARIABLES}_${scopeId}` : STORAGE_KEYS.DYNAMIC_VARIABLES;
    localStorage.setItem(storageKey, JSON.stringify(vars));
  },

  upsertDynamicVariable(
    input: {
      id?: string;
      token: string;
      label?: string;
      label_ur?: string;
      value: string;
      field_type?: DynamicVariable['field_type'];
    },
    scopeId?: string
  ): { success: boolean; variable?: DynamicVariable; variables: DynamicVariable[]; error?: string } {
    const normalizedToken = this.normalizeVariableToken(input.token);
    if (!normalizedToken) {
      return { success: false, variables: this.getDynamicVariables(scopeId), error: 'INVALID_TOKEN' };
    }

    const innerName = normalizedToken.slice(1, -1);
    const current = this.getDynamicVariables(scopeId);
    const now = new Date().toISOString();

    const existingIdx = current.findIndex(
      (v) =>
        (input.id && v.id === input.id) ||
        v.token.toLowerCase() === normalizedToken.toLowerCase()
    );

    if (existingIdx >= 0) {
      const updated: DynamicVariable = {
        ...current[existingIdx],
        token: normalizedToken,
        label: input.label?.trim() || current[existingIdx].label || innerName,
        label_ur: input.label_ur?.trim() || current[existingIdx].label_ur || innerName,
        value: input.value ?? current[existingIdx].value,
        field_type: input.field_type || current[existingIdx].field_type || 'text',
        updated_at: now,
      };
      const next = [...current];
      next[existingIdx] = updated;
      this.saveDynamicVariables(next, scopeId);
      return { success: true, variable: updated, variables: next };
    }

    const created: DynamicVariable = {
      id: `dv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      token: normalizedToken,
      label: input.label?.trim() || innerName,
      label_ur: input.label_ur?.trim() || innerName,
      value: input.value ?? '',
      field_type: input.field_type || 'text',
      is_system: false,
      updated_at: now,
    };
    const next = [...current, created];
    this.saveDynamicVariables(next, scopeId);
    return { success: true, variable: created, variables: next };
  },

  deleteDynamicVariable(variableId: string, scopeId?: string): DynamicVariable[] {
    const current = this.getDynamicVariables(scopeId);
    const next = current.filter((v) => v.id !== variableId || v.is_system);
    this.saveDynamicVariables(next, scopeId);
    return next;
  },

  resetDynamicVariables(scopeId?: string): DynamicVariable[] {
    const defaults = this.getDefaultDynamicVariables();
    this.saveDynamicVariables(defaults, scopeId);
    return defaults;
  },

  extractBracketPlaceholders(text: string): string[] {
    if (!text) return [];
    const regex = /\[([^\[\]\n]{1,64})\]/g;
    const seen = new Set<string>();
    const results: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const token = `[${match[1].trim()}]`;
      const lower = token.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        results.push(token);
      }
    }
    return results;
  },

  applyDynamicVariablesToText(
    inputText: string,
    variables: DynamicVariable[]
  ): { text: string; replacedCount: number; matchedTokens: string[] } {
    if (!inputText || !variables.length) {
      return { text: inputText, replacedCount: 0, matchedTokens: [] };
    }

    let output = inputText;
    let replacedCount = 0;
    const matchedTokens: string[] = [];

    for (const v of variables) {
      const val = (v.value ?? '').trim();
      if (!val) continue;
      const cleanInner = v.token.slice(1, -1);
      const escapedInner = cleanInner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const snakeInner = cleanInner.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');

      const bracketRegex = new RegExp(`\\[\\s*${escapedInner}\\s*\\]`, 'gi');
      const braceRegex = snakeInner ? new RegExp(`\\{\\{\\s*${snakeInner}\\s*\\}\\}`, 'gi') : null;

      let hit = false;
      output = output.replace(bracketRegex, () => {
        replacedCount++;
        hit = true;
        return val;
      });
      if (braceRegex) {
        output = output.replace(braceRegex, () => {
          replacedCount++;
          hit = true;
          return val;
        });
      }
      if (hit) {
        matchedTokens.push(v.token);
      }
    }

    return { text: output, replacedCount, matchedTokens };
  },

  // ==========================================================================
  // CONTRACT DRAFTING VERSION HISTORY (AUTO & MANUAL SNAPSHOTS + REVERT)
  // ==========================================================================

  getDraftVersionScopeKey(templateId: string, vendorId?: string): string {
    return `${vendorId || 'default'}:${templateId}`;
  },

  computeDraftSnapshotSignature(
    formValues: Record<string, any>,
    renderedPreviewText: string
  ): string {
    const sortedKeys = Object.keys(formValues || {}).sort();
    const normalizedValues: Record<string, any> = {};
    for (const key of sortedKeys) {
      normalizedValues[key] = formValues[key];
    }
    return JSON.stringify({
      values: normalizedValues,
      text: (renderedPreviewText || '').trim(),
    });
  },

  diffDraftSnapshots(
    previous: DraftVersionSnapshot | null,
    nextValues: Record<string, any>,
    nextText: string,
    template?: LegalFormTemplate
  ): { changedFields: string[]; summary: string } {
    if (!previous) {
      const filledCount = Object.entries(nextValues || {}).filter(([k, val]) => {
        if (k === '__additional_clauses') return typeof val === 'string' && val.trim().length > 0;
        if (typeof val === 'boolean') return val;
        return val !== undefined && val !== null && String(val).trim().length > 0;
      }).length;
      return {
        changedFields: [],
        summary:
          filledCount > 0
            ? `Initial baseline captured (${filledCount} pre-filled field${filledCount === 1 ? '' : 's'})`
            : 'Initial baseline draft created',
      };
    }

    const prevVals = previous.formValues || {};
    const allKeys = Array.from(
      new Set([...Object.keys(prevVals), ...Object.keys(nextValues || {})])
    );

    const changedKeys: string[] = [];
    const changedLabels: string[] = [];

    for (const key of allKeys) {
      const before = prevVals[key];
      const after = nextValues[key];
      const beforeNorm = before === undefined || before === null ? '' : String(before);
      const afterNorm = after === undefined || after === null ? '' : String(after);
      if (beforeNorm !== afterNorm) {
        changedKeys.push(key);
        if (key === '__additional_clauses') {
          changedLabels.push('Additional Clauses');
        } else {
          const fieldMeta = template?.fields.find((f) => f.placeholder_key === key);
          changedLabels.push(fieldMeta?.label || key);
        }
      }
    }

    const textChangedDirectly =
      changedKeys.length === 0 &&
      (previous.renderedPreviewText || '').trim() !== (nextText || '').trim();

    if (textChangedDirectly) {
      changedKeys.push('__body_text');
      changedLabels.push('Contract Body Text');
    }

    if (changedLabels.length === 0) {
      return { changedFields: [], summary: 'Manual checkpoint saved (no edits since previous snapshot)' };
    }

    const previewNames = changedLabels.slice(0, 3).join(', ');
    const remaining = changedLabels.length - 3;
    const summary =
      remaining > 0
        ? `Updated ${previewNames} (+${remaining} more)`
        : `Updated ${previewNames}`;

    return {
      changedFields: changedKeys,
      summary,
    };
  },

  getDraftVersions(templateId: string, vendorId?: string): DraftVersionSnapshot[] {
    const scopeKey = this.getDraftVersionScopeKey(templateId, vendorId);
    try {
      const raw = localStorage.getItem(`${STORAGE_KEYS.DRAFT_VERSIONS}_${scopeKey}`);
      if (!raw) return [];
      const parsed: DraftVersionSnapshot[] = JSON.parse(raw);
      return Array.isArray(parsed)
        ? [...parsed].sort((a, b) => (b.versionNumber || 0) - (a.versionNumber || 0))
        : [];
    } catch {
      return [];
    }
  },

  saveDraftVersion(params: {
    template: LegalFormTemplate;
    vendorId?: string;
    formValues: Record<string, any>;
    renderedPreviewText: string;
    label?: string;
    trigger?: DraftVersionTrigger;
    skipIfUnchanged?: boolean;
  }): { saved: boolean; version?: DraftVersionSnapshot; versions: DraftVersionSnapshot[] } {
    const {
      template,
      vendorId,
      formValues,
      renderedPreviewText,
      label,
      trigger = 'auto',
      skipIfUnchanged = true,
    } = params;

    const scopeKey = this.getDraftVersionScopeKey(template.id, vendorId);
    const storageKey = `${STORAGE_KEYS.DRAFT_VERSIONS}_${scopeKey}`;
    const existing = this.getDraftVersions(template.id, vendorId);
    const latest = existing[0] || null;

    if (skipIfUnchanged && latest) {
      const latestSig = this.computeDraftSnapshotSignature(
        latest.formValues,
        latest.renderedPreviewText
      );
      const nextSig = this.computeDraftSnapshotSignature(formValues, renderedPreviewText);
      if (latestSig === nextSig) {
        return { saved: false, versions: existing };
      }
    }

    const maxVersion = existing.reduce((max, item) => Math.max(max, item.versionNumber || 0), 0);
    const nextVersionNumber = maxVersion + 1;
    const { changedFields, summary } = this.diffDraftSnapshots(
      latest,
      formValues,
      renderedPreviewText,
      template
    );

    const clonedValues: Record<string, any> = JSON.parse(JSON.stringify(formValues || {}));

    const defaultLabelMap: Record<DraftVersionTrigger, string> = {
      initial: 'Initial Draft Baseline',
      auto: `Auto-saved Edit v${nextVersionNumber}`,
      manual: `Milestone Checkpoint v${nextVersionNumber}`,
      clause_insert: 'Clause Inserted',
      autofill: 'Auto-Filled Variables',
      text_edit: 'Direct Text Edit',
      before_revert: `Backup Before Revert (v${nextVersionNumber})`,
    };

    const entry: DraftVersionSnapshot = {
      id: `drv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: template.id,
      scopeKey,
      versionNumber: nextVersionNumber,
      label: label?.trim() || defaultLabelMap[trigger],
      summary,
      changedFields,
      trigger,
      savedAt: new Date().toISOString(),
      formValues: clonedValues,
      renderedPreviewText: renderedPreviewText || '',
    };

    const updated = [entry, ...existing].slice(0, 40);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    return { saved: true, version: entry, versions: updated };
  },

  deleteDraftVersion(
    versionId: string,
    templateId: string,
    vendorId?: string
  ): DraftVersionSnapshot[] {
    const scopeKey = this.getDraftVersionScopeKey(templateId, vendorId);
    const storageKey = `${STORAGE_KEYS.DRAFT_VERSIONS}_${scopeKey}`;
    const updated = this.getDraftVersions(templateId, vendorId).filter((v) => v.id !== versionId);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  },

  clearDraftVersions(templateId: string, vendorId?: string): DraftVersionSnapshot[] {
    const scopeKey = this.getDraftVersionScopeKey(templateId, vendorId);
    localStorage.removeItem(`${STORAGE_KEYS.DRAFT_VERSIONS}_${scopeKey}`);
    return [];
  },

  // ==========================================================================
  // SECURE CLIENT MANAGEMENT VAULT (ADMIN & VENDOR DIRECTORY + DRAFT PICKER)
  // ==========================================================================

  encodeClientForVault(client: ClientRecord): ClientRecord {
    return {
      ...client,
      email: client.email ? sealSensitiveField(client.email) : '',
      mobile: sealSensitiveField(client.mobile),
      alternate_phone: client.alternate_phone ? sealSensitiveField(client.alternate_phone) : '',
      address: sealSensitiveField(client.address),
      cnic: client.cnic ? sealSensitiveField(client.cnic) : '',
      ntn: client.ntn ? sealSensitiveField(client.ntn) : '',
      strn: client.strn ? sealSensitiveField(client.strn) : '',
    };
  },

  decodeClientFromVault(stored: ClientRecord): ClientRecord {
    return {
      ...stored,
      email: stored.email ? unsealSensitiveField(stored.email) : '',
      mobile: unsealSensitiveField(stored.mobile),
      alternate_phone: stored.alternate_phone ? unsealSensitiveField(stored.alternate_phone) : '',
      address: unsealSensitiveField(stored.address),
      cnic: stored.cnic ? unsealSensitiveField(stored.cnic) : '',
      ntn: stored.ntn ? unsealSensitiveField(stored.ntn) : '',
      strn: stored.strn ? unsealSensitiveField(stored.strn) : '',
    };
  },

  getRawAllClients(): ClientRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CLIENTS);
      if (!raw) return [];
      const parsed: ClientRecord[] = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((c) => this.decodeClientFromVault(c))
        .sort((a, b) => (b.updated_at || b.created_at).localeCompare(a.updated_at || a.created_at));
    } catch {
      return [];
    }
  },

  saveRawAllClients(clients: ClientRecord[]): void {
    const sealed = clients.map((c) => this.encodeClientForVault(c));
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(sealed));
  },

  getClientsForUser(
    actingUser: User,
    options?: { includeArchived?: boolean; ownerUserIdFilter?: string }
  ): ClientRecord[] {
    if (!actingUser) return [];
    const all = this.getRawAllClients();
    const includeArchived = Boolean(options?.includeArchived);

    let scoped: ClientRecord[] = [];
    if (isAdminAccount(actingUser)) {
      if (!hasAdminModulePermission(actingUser, 'clients', 'read')) return [];
      scoped = all;
      if (options?.ownerUserIdFilter && options.ownerUserIdFilter !== 'all') {
        if (options.ownerUserIdFilter === 'admin_directory') {
          scoped = scoped.filter((c) => c.owner_role === 'admin');
        } else {
          scoped = scoped.filter((c) => c.owner_user_id === options.ownerUserIdFilter);
        }
      }
    } else if (actingUser.role === 'vendor') {
      scoped = all.filter((c) => c.owner_user_id === actingUser.id);
    } else {
      return [];
    }

    return includeArchived ? scoped : scoped.filter((c) => !c.is_archived);
  },

  getClientById(actingUser: User, clientId: string): ClientRecord | undefined {
    return this.getClientsForUser(actingUser, { includeArchived: true }).find((c) => c.id === clientId);
  },

  lookupPartyByCnic(
    cnicRaw: string,
    actingUser?: User | null
  ): Array<{
    full_name: string;
    father_name: string;
    cnic: string;
    mobile: string;
    address: string;
    city: string;
    sourceType: 'client' | 'document';
    sourceLabel: string;
  }> {
    const needle = String(cnicRaw || '').replace(/\D/g, '');
    if (needle.length < 7) return [];

    const results: Array<{
      full_name: string;
      father_name: string;
      cnic: string;
      mobile: string;
      address: string;
      city: string;
      sourceType: 'client' | 'document';
      sourceLabel: string;
    }> = [];
    const seen = new Set<string>();

    const formatCnicDigits = (d: string) =>
      d.length === 13 ? `${d.slice(0, 5)}-${d.slice(5, 12)}-${d.slice(12, 13)}` : d;

    // 1. Search Client Directory (strictly role-scoped)
    if (actingUser && (actingUser.role === 'vendor' || isAdminAccount(actingUser))) {
      const clients = this.getClientsForUser(actingUser, { includeArchived: false });
      for (const c of clients) {
        const digits = String(c.cnic || '').replace(/\D/g, '');
        if (!digits) continue;
        const matched = needle.length === 13 ? digits === needle : digits.includes(needle);
        if (matched && c.full_name) {
          const dedupe = `${digits}:${c.full_name.toLowerCase()}`;
          if (!seen.has(dedupe)) {
            seen.add(dedupe);
            results.push({
              full_name: c.full_name,
              father_name: c.father_or_representative_name || '',
              cnic: formatCnicDigits(digits),
              mobile: c.mobile || '',
              address: c.address || '',
              city: c.city || '',
              sourceType: 'client',
              sourceLabel: `${c.client_code} · Client Directory`,
            });
          }
        }
      }
    }

    // 2. Search Previous Saved Deeds (scoped to acting vendor or admin)
    if (actingUser && (actingUser.role === 'vendor' || isAdminAccount(actingUser))) {
      const docs = isAdminAccount(actingUser)
        ? this.getAllDocumentsForAdmin()
        : this.getVendorDocuments(actingUser.id);

      for (const doc of docs) {
        const vals = doc.form_values || {};
        for (const [k, rawV] of Object.entries(vals)) {
          if (!k.toLowerCase().includes('cnic') || typeof rawV !== 'string') continue;
          const digits = rawV.replace(/\D/g, '');
          if (digits.length < 7) continue;
          const matched = needle.length === 13 ? digits === needle : digits.includes(needle);
          if (!matched) continue;

          // Extract party prefix (e.g., seller_, buyer_, party_1_, deponent_, witness_1_, or '')
          const prefix = k.replace(/cnic$/i, '');
          const pickStr = (candidates: string[]): string => {
            for (const cKey of candidates) {
              const found = vals[cKey];
              if (typeof found === 'string' && found.trim()) return found.trim();
            }
            return '';
          };

          const fullName = pickStr([
            `${prefix}name`,
            `${prefix}full_name`,
            prefix ? `${prefix.replace(/_$/, '')}` : '',
            'deponent_name',
            'client_name',
            'party_name',
            'name',
          ]);
          if (!fullName) continue;

          const dedupe = `${digits}:${fullName.toLowerCase()}`;
          if (seen.has(dedupe)) continue;
          seen.add(dedupe);

          results.push({
            full_name: fullName,
            father_name: pickStr([
              `${prefix}father_name`,
              `${prefix}father`,
              `${prefix}husband_name`,
              'father_name',
            ]),
            cnic: formatCnicDigits(digits),
            mobile: pickStr([`${prefix}mobile`, `${prefix}phone`, 'mobile', 'phone']),
            address: pickStr([`${prefix}address`, 'address']),
            city: pickStr([`${prefix}city`, 'city']),
            sourceType: 'document',
            sourceLabel: `${doc.serial_number} · ${doc.form_title}`,
          });
          if (results.length >= 6) return results;
        }
      }
    }

    return results.slice(0, 6);
  },

  extractPartiesFromDeedValues(formValues?: Record<string, any> | null): {
    party1: {
      full_name: string;
      father_name: string;
      cnic: string;
      mobile: string;
      address: string;
      city: string;
    } | null;
    party2: {
      full_name: string;
      father_name: string;
      cnic: string;
      mobile: string;
      address: string;
      city: string;
    } | null;
  } {
    const fv = formValues || {};
    const str = (k: string) => (typeof fv[k] === 'string' ? fv[k].trim() : '');
    const pickFromPrefixes = (prefixes: string[], allowUnprefixedFallback = false) => {
      let full_name = '';
      let matchedPrefix = '';
      for (const p of prefixes) {
        const candidates = p
          ? [`${p}name`, `${p}full_name`, p.replace(/_$/, '')]
          : ['full_name', 'name', 'deponent_name', 'client_name', 'party_name', 'applicant_name', 'executant_name'];
        for (const ck of candidates) {
          const val = str(ck);
          if (val) {
            full_name = val;
            matchedPrefix = p;
            break;
          }
        }
        if (full_name) break;
      }
      if (!full_name) return null;

      const father_name =
        str(`${matchedPrefix}father_name`) ||
        str(`${matchedPrefix}father`) ||
        str(`${matchedPrefix}husband_name`) ||
        (!matchedPrefix || allowUnprefixedFallback ? str('father_name') || str('father') : '');

      const cnic =
        str(`${matchedPrefix}cnic`) ||
        (!matchedPrefix || allowUnprefixedFallback ? str('cnic') : '');

      const mobile =
        str(`${matchedPrefix}mobile`) ||
        str(`${matchedPrefix}phone`) ||
        str(`${matchedPrefix}contact`) ||
        (!matchedPrefix || allowUnprefixedFallback ? str('mobile') || str('phone') : '');

      const address =
        str(`${matchedPrefix}address`) ||
        (!matchedPrefix || allowUnprefixedFallback ? str('address') : '');

      const city =
        str(`${matchedPrefix}city`) ||
        (!matchedPrefix || allowUnprefixedFallback ? str('city') : '');

      return { full_name, father_name, cnic, mobile, address, city };
    };

    const party1 = pickFromPrefixes([
      'first_party_',
      'party_1_',
      'seller_',
      'vendor_',
      'landlord_',
      'lessor_',
      'donor_',
      'lender_',
      'principal_',
      'owner_',
      'employer_',
      'claimant_',
      'complainant_',
      'deponent_',
      '',
    ], true);

    const party2 = pickFromPrefixes([
      'second_party_',
      'party_2_',
      'buyer_',
      'purchaser_',
      'tenant_',
      'lessee_',
      'donee_',
      'borrower_',
      'agent_',
      'attorney_',
      'employee_',
      'respondent_',
    ], false);

    return {
      party1,
      party2:
        party2 &&
        (!party1 || party2.full_name.toLowerCase() !== party1.full_name.toLowerCase())
          ? party2
          : null,
    };
  },

  validateClientPayload(input: {
    full_name: string;
    mobile: string;
    address: string;
    email?: string;
    cnic?: string;
    ntn?: string;
  }): { valid: boolean; error?: string; formattedCnic?: string } {
    if (!input.full_name?.trim()) {
      return { valid: false, error: 'Client full name is required.' };
    }
    if (!input.mobile?.trim() || input.mobile.replace(/\D/g, '').length < 7) {
      return { valid: false, error: 'A valid contact phone/mobile number is required.' };
    }
    if (!input.address?.trim()) {
      return { valid: false, error: 'Client address is required.' };
    }
    if (input.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
      return { valid: false, error: 'Please enter a valid email address.' };
    }

    let formattedCnic = '';
    if (input.cnic?.trim()) {
      const digits = input.cnic.replace(/\D/g, '');
      if (digits.length !== 13) {
        return { valid: false, error: 'CNIC must contain exactly 13 digits (XXXXX-XXXXXXX-X).' };
      }
      formattedCnic = `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
    }

    if (input.ntn?.trim()) {
      const cleanedNtn = input.ntn.replace(/[^a-zA-Z0-9-]/g, '');
      if (cleanedNtn.replace(/-/g, '').length < 6) {
        return { valid: false, error: 'Tax ID (NTN) must be at least 6 alphanumeric characters.' };
      }
    }

    return { valid: true, formattedCnic };
  },

  canActingUserMutateClient(actingUser: User, targetOwnerUserId?: string): { ok: boolean; error?: string } {
    if (!actingUser) return { ok: false, error: 'UNAUTHORIZED' };
    if (isAdminAccount(actingUser)) {
      if (!hasAdminModulePermission(actingUser, 'clients', 'write')) {
        return {
          ok: false,
          error:
            getEffectiveAdminRole(actingUser) === 'read_only_admin'
              ? 'Read-Only Admin accounts cannot modify client records.'
              : 'Insufficient admin permissions for Client Management.',
        };
      }
      return { ok: true };
    }
    if (actingUser.role === 'vendor') {
      if (actingUser.status !== 'active') {
        return { ok: false, error: 'Only active vendors can manage client records.' };
      }
      if (targetOwnerUserId && targetOwnerUserId !== actingUser.id) {
        return { ok: false, error: 'FORBIDDEN_CROSS_VENDOR_CLIENT_ACCESS' };
      }
      return { ok: true };
    }
    return { ok: false, error: 'FORBIDDEN' };
  },

  createClient(
    actingUser: User,
    input: {
      owner_user_id?: string;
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
    }
  ): { success: boolean; client?: ClientRecord; error?: string } {
    const auth = this.canActingUserMutateClient(actingUser);
    if (!auth.ok) return { success: false, error: auth.error };

    const validation = this.validateClientPayload(input);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const all = this.getRawAllClients();
    let ownerUserId = actingUser.id;
    let ownerRole: 'admin' | 'vendor' = isAdminAccount(actingUser) ? 'admin' : 'vendor';
    let vendorCode = actingUser.vendor_code;

    if (isAdminAccount(actingUser) && input.owner_user_id && input.owner_user_id !== actingUser.id) {
      const targetVendor = this.getUsers().find((u) => u.id === input.owner_user_id && u.role === 'vendor');
      if (targetVendor) {
        ownerUserId = targetVendor.id;
        ownerRole = 'vendor';
        vendorCode = targetVendor.vendor_code;
      }
    }

    // Prevent duplicate CNIC or NTN within the same owner's client directory
    const cnicToCheck = validation.formattedCnic || '';
    const ntnToCheck = (input.ntn || '').trim().toUpperCase();
    const sameOwnerClients = all.filter((c) => c.owner_user_id === ownerUserId);

    if (cnicToCheck && sameOwnerClients.some((c) => (c.cnic || '').trim() === cnicToCheck)) {
      return {
        success: false,
        error: `A client with CNIC ${cnicToCheck} already exists in this directory.`,
      };
    }
    if (ntnToCheck && sameOwnerClients.some((c) => (c.ntn || '').trim().toUpperCase() === ntnToCheck)) {
      return {
        success: false,
        error: `A client with Tax ID (NTN) ${ntnToCheck} already exists in this directory.`,
      };
    }

    const maxSeq = all.reduce((max, c) => {
      const num = parseInt((c.client_code || '').replace(/\D/g, ''), 10);
      return Number.isFinite(num) ? Math.max(max, num) : max;
    }, 0);
    const nextCode = `CL-${String(maxSeq + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const record: ClientRecord = {
      id: `cli-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      owner_user_id: ownerUserId,
      owner_role: ownerRole,
      vendor_code: vendorCode,
      client_code: nextCode,
      client_type: input.client_type || 'individual',
      full_name: input.full_name.trim(),
      father_or_representative_name: input.father_or_representative_name?.trim() || '',
      organization_name: input.organization_name?.trim() || '',
      email: input.email?.trim() || '',
      mobile: input.mobile.trim(),
      alternate_phone: input.alternate_phone?.trim() || '',
      address: input.address.trim(),
      city: input.city?.trim() || '',
      province: input.province?.trim() || '',
      postal_code: input.postal_code?.trim() || '',
      cnic: cnicToCheck,
      ntn: ntnToCheck,
      strn: (input.strn || '').trim().toUpperCase(),
      tax_filing_status: input.tax_filing_status || 'unknown',
      notes: input.notes?.trim() || '',
      is_archived: false,
      usage_count: 0,
      created_by: actingUser.full_name,
      created_at: now,
      updated_at: now,
    };

    this.saveRawAllClients([record, ...all]);
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncClientRecord(record))
        .catch(() => {});
    }
    if (isAdminAccount(actingUser)) {
      this.addAdminLog(
        actingUser.full_name,
        'CLIENT_CREATED',
        'CLIENT',
        `Added client ${record.client_code} (${record.full_name}) [${record.id}]`
      );
    }
    return { success: true, client: record };
  },

  updateClient(
    actingUser: User,
    clientId: string,
    updates: Partial<{
      client_type: ClientType;
      full_name: string;
      father_or_representative_name: string;
      organization_name: string;
      email: string;
      mobile: string;
      alternate_phone: string;
      address: string;
      city: string;
      province: string;
      postal_code: string;
      cnic: string;
      ntn: string;
      strn: string;
      tax_filing_status: ClientTaxFilingStatus;
      notes: string;
    }>
  ): { success: boolean; client?: ClientRecord; error?: string } {
    const all = this.getRawAllClients();
    const idx = all.findIndex((c) => c.id === clientId);
    if (idx === -1) return { success: false, error: 'Client record not found.' };

    const existing = all[idx];
    const auth = this.canActingUserMutateClient(actingUser, existing.owner_user_id);
    if (!auth.ok) return { success: false, error: auth.error };

    const merged = {
      full_name: updates.full_name !== undefined ? updates.full_name : existing.full_name,
      mobile: updates.mobile !== undefined ? updates.mobile : existing.mobile,
      address: updates.address !== undefined ? updates.address : existing.address,
      email: updates.email !== undefined ? updates.email : existing.email,
      cnic: updates.cnic !== undefined ? updates.cnic : existing.cnic,
      ntn: updates.ntn !== undefined ? updates.ntn : existing.ntn,
    };
    const validation = this.validateClientPayload(merged);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    const cnicToCheck = validation.formattedCnic || '';
    const ntnToCheck = (merged.ntn || '').trim().toUpperCase();
    const otherOwnerClients = all.filter(
      (c) => c.id !== clientId && c.owner_user_id === existing.owner_user_id
    );
    if (cnicToCheck && otherOwnerClients.some((c) => (c.cnic || '').trim() === cnicToCheck)) {
      return {
        success: false,
        error: `Another client with CNIC ${cnicToCheck} already exists in this directory.`,
      };
    }
    if (ntnToCheck && otherOwnerClients.some((c) => (c.ntn || '').trim().toUpperCase() === ntnToCheck)) {
      return {
        success: false,
        error: `Another client with Tax ID (NTN) ${ntnToCheck} already exists in this directory.`,
      };
    }

    const updated: ClientRecord = {
      ...existing,
      client_type: updates.client_type ?? existing.client_type,
      full_name: merged.full_name.trim(),
      father_or_representative_name:
        updates.father_or_representative_name !== undefined
          ? updates.father_or_representative_name.trim()
          : existing.father_or_representative_name,
      organization_name:
        updates.organization_name !== undefined
          ? updates.organization_name.trim()
          : existing.organization_name,
      email: (merged.email || '').trim(),
      mobile: merged.mobile.trim(),
      alternate_phone:
        updates.alternate_phone !== undefined
          ? updates.alternate_phone.trim()
          : existing.alternate_phone,
      address: merged.address.trim(),
      city: updates.city !== undefined ? updates.city.trim() : existing.city,
      province: updates.province !== undefined ? updates.province.trim() : existing.province,
      postal_code: updates.postal_code !== undefined ? updates.postal_code.trim() : existing.postal_code,
      cnic: cnicToCheck,
      ntn: ntnToCheck,
      strn:
        updates.strn !== undefined ? updates.strn.trim().toUpperCase() : existing.strn,
      tax_filing_status: updates.tax_filing_status ?? existing.tax_filing_status,
      notes: updates.notes !== undefined ? updates.notes.trim() : existing.notes,
      updated_at: new Date().toISOString(),
    };

    const next = [...all];
    next[idx] = updated;
    this.saveRawAllClients(next);
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncClientRecord(updated))
        .catch(() => {});
    }
    if (isAdminAccount(actingUser)) {
      this.addAdminLog(
        actingUser.full_name,
        'CLIENT_UPDATED',
        'CLIENT',
        `Updated client ${updated.client_code} (${updated.full_name}) [${updated.id}]`
      );
    }
    return { success: true, client: updated };
  },

  archiveClient(
    actingUser: User,
    clientId: string,
    isArchived: boolean
  ): { success: boolean; error?: string } {
    const all = this.getRawAllClients();
    const idx = all.findIndex((c) => c.id === clientId);
    if (idx === -1) return { success: false, error: 'Client record not found.' };
    const auth = this.canActingUserMutateClient(actingUser, all[idx].owner_user_id);
    if (!auth.ok) return { success: false, error: auth.error };

    const next = [...all];
    next[idx] = {
      ...next[idx],
      is_archived: isArchived,
      updated_at: new Date().toISOString(),
    };
    this.saveRawAllClients(next);
    return { success: true };
  },

  deleteClient(actingUser: User, clientId: string): { success: boolean; error?: string } {
    const all = this.getRawAllClients();
    const existing = all.find((c) => c.id === clientId);
    if (!existing) return { success: false, error: 'Client record not found.' };
    const auth = this.canActingUserMutateClient(actingUser, existing.owner_user_id);
    if (!auth.ok) return { success: false, error: auth.error };

    this.saveRawAllClients(all.filter((c) => c.id !== clientId));
    if (typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.deleteClientRecord(clientId))
        .catch(() => {});
    }
    if (isAdminAccount(actingUser)) {
      this.addAdminLog(
        actingUser.full_name,
        'CLIENT_DELETED',
        'CLIENT',
        `Deleted client ${existing.client_code} (${existing.full_name}) [${existing.id}]`
      );
    }
    return { success: true };
  },

  recordClientUsage(actingUser: User, clientId: string): ClientRecord | undefined {
    const all = this.getRawAllClients();
    const idx = all.findIndex((c) => c.id === clientId);
    if (idx === -1) return undefined;
    const existing = all[idx];
    if (!isAdminAccount(actingUser) && existing.owner_user_id !== actingUser.id) {
      return undefined;
    }
    const now = new Date().toISOString();
    const updated: ClientRecord = {
      ...existing,
      usage_count: (existing.usage_count || 0) + 1,
      last_used_at: now,
    };
    const next = [...all];
    next[idx] = updated;
    this.saveRawAllClients(next);
    return updated;
  },

  authenticateWithFirebaseUser(
    fbUser: {
      uid: string;
      email?: string | null;
      displayName?: string | null;
      emailVerified?: boolean;
    },
    options?: {
      preferredRole?: 'normal' | 'vendor';
      fullNameUr?: string;
      fatherOrHusbandName?: string;
      mobile?: string;
      alternateMobile?: string;
      whatsappNumber?: string;
      businessName?: string;
      address?: string;
      permanentAddress?: string;
      currentAddress?: string;
      city?: string;
      tehsil?: string;
      district?: string;
      province?: string;
      cnic?: string;
      professionalDesignation?: string;
      licenseNumber?: string;
      courtOrTehsilOffice?: string;
      experienceYears?: string;
      specializationAreas?: string[];
      userCategory?: string;
      occupationOrOrganization?: string;
      intendedUse?: string;
      affidavit?: UserAffidavitRecord;
      verificationStatus?: VendorVerificationStatus;
      verificationProfile?: VendorVerificationProfile;
    }
  ): { success: boolean; user?: User; error?: string } {
    const email = (fbUser.email || '').trim().toLowerCase();
    if (!email) {
      return { success: false, error: 'NO_EMAIL' };
    }
    const users = this.getUsers();
    let matched = users.find(
      (u) => u.firebase_uid === fbUser.uid || u.email.toLowerCase() === email
    );

    if (!matched) {
      const isMaster = email === 'mujahidayub24@gmail.com' && fbUser.emailVerified;
      const nowIso = new Date().toISOString();
      const targetRole = isMaster
        ? 'super_admin'
        : options?.preferredRole === 'normal'
        ? 'normal'
        : 'vendor';
      const regCfg = this.getSettings().registration;
      const autoActiveVendor =
        regCfg?.require_manual_approval === false && regCfg?.default_vendor_status === 'active';
      const targetStatus: VendorStatus =
        isMaster || targetRole === 'normal' || autoActiveVendor ? 'active' : 'pending';
      const targetVerificationStatus: VendorVerificationStatus =
        options?.verificationStatus ||
        (targetStatus === 'active' ? 'approved' : 'new');

      matched = {
        id: isMaster
          ? OWNER_ACCOUNT_IDS.admin
          : targetRole === 'normal'
          ? `usr-normal-${fbUser.uid.slice(0, 12)}`
          : `usr-fb-${fbUser.uid.slice(0, 12)}`,
        firebase_uid: fbUser.uid,
        email,
        full_name: fbUser.displayName || email.split('@')[0],
        full_name_ur: (options?.fullNameUr || '').trim() || undefined,
        father_or_husband_name: (options?.fatherOrHusbandName || '').trim() || undefined,
        mobile: (options?.mobile || '').trim(),
        alternate_mobile: (options?.alternateMobile || '').trim() || undefined,
        whatsapp_number: (options?.whatsappNumber || '').trim() || undefined,
        business_name: isMaster
          ? 'Mujahid Ayub Enterprises'
          : targetRole === 'normal'
          ? (options?.occupationOrOrganization || '').trim() || 'Normal User (Pay-Per-Transaction)'
          : (options?.businessName || `${fbUser.displayName || 'Legal'} Chamber`).trim(),
        address: (options?.address || '').trim() || undefined,
        permanent_address: (options?.permanentAddress || '').trim() || undefined,
        current_address: (options?.currentAddress || '').trim() || undefined,
        city: (options?.city || '').trim() || undefined,
        tehsil: (options?.tehsil || '').trim() || undefined,
        district: (options?.district || '').trim() || undefined,
        province: (options?.province || '').trim() || undefined,
        cnic: (options?.cnic || '').trim() || undefined,
        professional_designation: (options?.professionalDesignation || '').trim() || undefined,
        license_number: (options?.licenseNumber || '').trim() || undefined,
        court_or_tehsil_office: (options?.courtOrTehsilOffice || '').trim() || undefined,
        experience_years: (options?.experienceYears || '').trim() || undefined,
        specialization_areas:
          Array.isArray(options?.specializationAreas) && options.specializationAreas.length > 0
            ? options.specializationAreas
            : undefined,
        user_category: (options?.userCategory || '').trim() || undefined,
        occupation_or_organization: (options?.occupationOrOrganization || '').trim() || undefined,
        intended_use: (options?.intendedUse || '').trim() || undefined,
        affidavit: options?.affidavit,
        verification_status: targetRole === 'vendor' ? targetVerificationStatus : undefined,
        verified_badge: targetRole === 'vendor' ? targetStatus === 'active' : undefined,
        verification_profile: options?.verificationProfile
          ? { ...options.verificationProfile, verification_status: targetVerificationStatus }
          : undefined,
        role: targetRole,
        admin_role: isMaster ? 'master_admin' : undefined,
        admin_permissions: isMaster ? [...ALL_ADMIN_MODULES] : undefined,
        is_active: isMaster ? true : undefined,
        status: targetStatus,
        package_status: targetRole === 'vendor' ? 'none' : undefined,
        vendor_code: targetRole === 'vendor' ? this.getNextVendorCode(users) : undefined,
        created_at: nowIso,
        updated_at: nowIso,
        last_login_at: nowIso,
      };
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([...users, matched]));
    } else {
      const { password: _discarded, ...cleanMatched } = matched;
      const hasExtendedUpdates = Boolean(
        options?.fullNameUr ||
          options?.fatherOrHusbandName ||
          options?.alternateMobile ||
          options?.whatsappNumber ||
          options?.permanentAddress ||
          options?.currentAddress ||
          options?.province ||
          options?.district ||
          options?.tehsil ||
          options?.professionalDesignation ||
          options?.licenseNumber ||
          options?.courtOrTehsilOffice ||
          options?.experienceYears ||
          options?.specializationAreas?.length ||
          options?.userCategory ||
          options?.occupationOrOrganization ||
          options?.intendedUse ||
          options?.affidavit ||
          options?.verificationProfile
      );
      const shouldUpdate =
        cleanMatched.firebase_uid !== fbUser.uid ||
        matched.password !== undefined ||
        hasExtendedUpdates ||
        Boolean(options?.mobile && !cleanMatched.mobile);
      if (shouldUpdate) {
        matched = {
          ...cleanMatched,
          firebase_uid: fbUser.uid,
          full_name_ur: cleanMatched.full_name_ur || (options?.fullNameUr || '').trim() || undefined,
          father_or_husband_name:
            cleanMatched.father_or_husband_name || (options?.fatherOrHusbandName || '').trim() || undefined,
          mobile: cleanMatched.mobile || (options?.mobile || '').trim(),
          alternate_mobile:
            cleanMatched.alternate_mobile || (options?.alternateMobile || '').trim() || undefined,
          whatsapp_number:
            cleanMatched.whatsapp_number || (options?.whatsappNumber || '').trim() || undefined,
          address: cleanMatched.address || (options?.address || '').trim() || undefined,
          permanent_address:
            cleanMatched.permanent_address || (options?.permanentAddress || '').trim() || undefined,
          current_address:
            cleanMatched.current_address || (options?.currentAddress || '').trim() || undefined,
          city: cleanMatched.city || (options?.city || '').trim() || undefined,
          tehsil: cleanMatched.tehsil || (options?.tehsil || '').trim() || undefined,
          district: cleanMatched.district || (options?.district || '').trim() || undefined,
          province: cleanMatched.province || (options?.province || '').trim() || undefined,
          cnic: cleanMatched.cnic || (options?.cnic || '').trim() || undefined,
          professional_designation:
            cleanMatched.professional_designation ||
            (options?.professionalDesignation || '').trim() ||
            undefined,
          license_number:
            cleanMatched.license_number || (options?.licenseNumber || '').trim() || undefined,
          court_or_tehsil_office:
            cleanMatched.court_or_tehsil_office ||
            (options?.courtOrTehsilOffice || '').trim() ||
            undefined,
          experience_years:
            cleanMatched.experience_years || (options?.experienceYears || '').trim() || undefined,
          specialization_areas:
            cleanMatched.specialization_areas ||
            (options?.specializationAreas?.length ? options.specializationAreas : undefined),
          user_category:
            cleanMatched.user_category || (options?.userCategory || '').trim() || undefined,
          occupation_or_organization:
            cleanMatched.occupation_or_organization ||
            (options?.occupationOrOrganization || '').trim() ||
            undefined,
          intended_use:
            cleanMatched.intended_use || (options?.intendedUse || '').trim() || undefined,
          affidavit: cleanMatched.affidavit || options?.affidavit,
          verification_profile: options?.verificationProfile
            ? { ...(cleanMatched.verification_profile || {}), ...options.verificationProfile }
            : cleanMatched.verification_profile,
          last_login_at: new Date().toISOString(),
        };
        localStorage.setItem(
          STORAGE_KEYS.USERS,
          JSON.stringify(users.map((u) => (u.id === matched!.id ? matched! : u)))
        );
      }
    }

    if (isAdminAccount(matched) && matched.is_active === false) {
      return { success: false, error: 'ACCOUNT_DEACTIVATED', user: matched };
    }

    if (matched.status === 'pending') {
      return { success: false, error: 'PENDING_APPROVAL', user: matched };
    }
    if (matched.status === 'suspended') {
      return { success: false, error: 'ACCOUNT_SUSPENDED', user: matched };
    }
    if (matched.status === 'deactivated') {
      return { success: false, error: 'ACCOUNT_DEACTIVATED', user: matched };
    }
    if (matched.status === 'rejected') {
      return { success: false, error: 'ACCOUNT_REJECTED', user: matched };
    }

    if (!fbUser.emailVerified && matched.role !== 'super_admin') {
      return { success: false, error: 'EMAIL_NOT_VERIFIED', user: matched };
    }

    this.setCurrentUser(matched);
    return { success: true, user: matched };
  },

  getOwnerCoreAccounts(): {
    admin: User | null;
    vendor: User | null;
    user: User | null;
  } {
    const users = this.getUsers();
    const seeds = buildOwnerSeedUsers();
    const findOrRestore = (id: string, fallback: User): User => {
      const existing = users.find((u) => u.id === id);
      if (existing) return existing;
      return fallback;
    };
    return {
      admin: findOrRestore(OWNER_ACCOUNT_IDS.admin, seeds[0]),
      vendor: findOrRestore(OWNER_ACCOUNT_IDS.vendor, seeds[1]),
      user: findOrRestore(OWNER_ACCOUNT_IDS.user, seeds[2]),
    };
  },

  ensureOwnerAccountsPresent(): {
    admin: User;
    vendor: User;
    user: User;
  } {
    const users = this.getUsers();
    const seeds = buildOwnerSeedUsers();
    let changed = false;
    const resultUsers = [...users];
    for (const seed of seeds) {
      if (!resultUsers.some((u) => u.id === seed.id)) {
        resultUsers.push(seed);
        changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(resultUsers));
    }
    const admin = resultUsers.find((u) => u.id === OWNER_ACCOUNT_IDS.admin)!;
    const vendor = resultUsers.find((u) => u.id === OWNER_ACCOUNT_IDS.vendor)!;
    const user = resultUsers.find((u) => u.id === OWNER_ACCOUNT_IDS.user)!;
    return { admin, vendor, user };
  },

  switchOwnerSessionRole(
    slot: OwnerAccountSlot
  ): { success: boolean; user?: User; error?: string } {
    const accounts = this.ensureOwnerAccountsPresent();
    const target = accounts[slot];
    if (!target) {
      return { success: false, error: 'USER_NOT_FOUND' };
    }
    const nowIso = new Date().toISOString();
    const updated: User = { ...target, last_login_at: nowIso };
    const users = this.getUsers().map((u) => (u.id === updated.id ? updated : u));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.setCurrentUser(updated);
    return { success: true, user: updated };
  },

  authenticateVerifiedOwnerCredential(
    email: string,
    slot: OwnerAccountSlot
  ): { success: boolean; user?: User; error?: string } {
    const accounts = this.ensureOwnerAccountsPresent();
    const target = accounts[slot];
    if (!target || target.email.toLowerCase() !== email.trim().toLowerCase()) {
      return { success: false, error: 'INVALID_OWNER_ACCOUNT' };
    }
    if (target.status === 'suspended') return { success: false, error: 'ACCOUNT_SUSPENDED', user: target };
    if (target.status === 'deactivated' || target.is_active === false) {
      return { success: false, error: 'ACCOUNT_DEACTIVATED', user: target };
    }
    const nowIso = new Date().toISOString();
    const updated: User = { ...target, last_login_at: nowIso };
    const users = this.getUsers().map((u) => (u.id === updated.id ? updated : u));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.setCurrentUser(updated);
    return { success: true, user: updated };
  },

  mergeCloudDocuments(cloudDocs: VendorGeneratedDocument[]): void {
    if (!Array.isArray(cloudDocs) || cloudDocs.length === 0) return;
    PersistentVault.setHydratingFlag(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      const localDocs: VendorGeneratedDocument[] = raw ? JSON.parse(raw) : [];
      const merged = mergeRecordsById(localDocs, cloudDocs);
      localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(merged));
    } catch {
      // ignore
    } finally {
      PersistentVault.setHydratingFlag(false);
    }
  },

  mergeCloudClients(cloudClients: ClientRecord[]): void {
    if (!Array.isArray(cloudClients) || cloudClients.length === 0) return;
    PersistentVault.setHydratingFlag(true);
    try {
      const localClients = this.getRawAllClients();
      const merged = mergeRecordsById(localClients, cloudClients);
      this.saveRawAllClients(merged);
    } catch {
      // ignore
    } finally {
      PersistentVault.setHydratingFlag(false);
    }
  },

  mergeCloudPortalConfig(configKey: string, payload: unknown): void {
    if (!payload) return;
    PersistentVault.setHydratingFlag(true);
    try {
      if (configKey === 'settings' && typeof payload === 'object' && !Array.isArray(payload)) {
        const cur = this.getSettings();
        const incoming = payload as Partial<PortalSettings>;
        const curTs = String(cur.updated_at || '');
        const incTs = String(incoming.updated_at || '');
        if (curTs && incTs && curTs > incTs) {
          return;
        }
        const merged: PortalSettings = {
          ...cur,
          ...incoming,
          normal_user_billing: {
            ...(cur.normal_user_billing || DEFAULT_SETTINGS.normal_user_billing!),
            ...(incoming.normal_user_billing || {}),
          },
          role_access: {
            admin: {
              ...DEFAULT_SETTINGS.role_access!.admin,
              ...(cur.role_access?.admin || {}),
              ...(incoming.role_access?.admin || {}),
            },
            vendors: {
              ...DEFAULT_SETTINGS.role_access!.vendors,
              ...(cur.role_access?.vendors || {}),
              ...(incoming.role_access?.vendors || {}),
            },
            users: {
              ...DEFAULT_SETTINGS.role_access!.users,
              ...(cur.role_access?.users || {}),
              ...(incoming.role_access?.users || {}),
            },
            visitors: {
              ...DEFAULT_SETTINGS.role_access!.visitors,
              ...(cur.role_access?.visitors || {}),
              ...(incoming.role_access?.visitors || {}),
            },
          },
        };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));
      } else if (configKey === 'activity_metrics' && typeof payload === 'object' && !Array.isArray(payload)) {
        this.saveCloudActivityMetricsCache(payload as Record<string, unknown>);
      } else if (configKey === 'packages' && Array.isArray(payload) && payload.length > 0) {
        const sanitized = (payload as Package[]).map((p) => ({
          ...p,
          allowed_category_ids: Array.isArray(p.allowed_category_ids)
            ? Array.from(
                new Set(
                  p.allowed_category_ids
                    .map((id) => mapAnyCategoryIdToMain9(id))
                    .filter((id) => MAIN_9_CATEGORY_IDS.has(id))
                )
              )
            : [],
          allowed_subcategory_ids: [],
        }));
        const merged = mergeRecordsById(this.getPackages(), sanitized);
        localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(merged));
        if (this.reconcileNineMainCategoriesCatalog({ forceRefresh: false, updatePackages: true })) {
          if (typeof window !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
        }
      } else if (configKey === 'categories' && Array.isArray(payload) && payload.length > 0) {
        const filtered = (payload as Category[])
          .filter((c) => MAIN_9_CATEGORY_IDS.has(c.id))
          .map((c) => ({ ...c, created_by_admin: true }));
        const merged = mergeRecordsById(this.getCategories(), filtered);
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(merged));
        this.reconcileNineMainCategoriesCatalog({ forceRefresh: false, updatePackages: true });
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      } else if (configKey === 'subcategories') {
        localStorage.setItem(STORAGE_KEYS.SUBCATEGORIES, JSON.stringify([]));
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      } else if (configKey === 'templates' && Array.isArray(payload) && payload.length > 0) {
        const filtered = (payload as LegalFormTemplate[])
          .filter(
            (t) =>
              !PROPERTY_MODULE_BUILTIN_ID_SET.has(t.id) &&
              !VEHICLE_MODULE_BUILTIN_ID_SET.has(t.id) &&
              !BANK_BUSINESS_MODULE_TEMPLATE_ID_SET.has(t.id) &&
              !COURT_LEGAL_MODULE_TEMPLATE_ID_SET.has(t.id) &&
              !OVERSEAS_MODULE_TEMPLATE_ID_SET.has(t.id) &&
              !CATEGORY_18_TEMPLATE_ID_SET.has(t.id) &&
              (!SEEDED_DEFAULT_TEMPLATE_IDS.has(t.id) || t.created_by_admin === true)
          )
          .map((t) => ({
            ...t,
            category_id: mapAnyCategoryIdToMain9(t.category_id, {
              name: t.title,
              name_ur: t.title_ur,
              description: t.description,
              description_ur: t.description_ur,
            }),
            subcategory_id: '',
            created_by_admin: true,
          }));
        const merged = mergeRecordsById(this.getRawStoredLegalTemplates(), filtered);
        try {
          localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(merged));
        } catch {
          // ignore quota overflow
        }
        this.reconcileNineMainCategoriesCatalog({ forceRefresh: false, updatePackages: false });
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('mae:categories-updated'));
      } else if (configKey === 'prebuilt_forms' && Array.isArray(payload) && payload.length > 0) {
        const merged = mergeRecordsById(this.getPreBuiltForms(), payload as PreBuiltFormDefinition[]);
        localStorage.setItem(STORAGE_KEYS.PRE_BUILT_FORMS, JSON.stringify(merged));
      } else if (configKey === 'banners' && Array.isArray(payload) && payload.length > 0) {
        const merged = mergeRecordsById(this.getBanners(), payload as Banner[]);
        localStorage.setItem(STORAGE_KEYS.BANNERS, JSON.stringify(merged));
      } else if (configKey === 'links' && Array.isArray(payload) && payload.length > 0) {
        const legacyIds = new Set(['link-1', 'link-2', 'link-3', 'link-4', 'land-estamp-punjab']);
        const incoming = (payload as ImportantLink[]).filter((l) => !legacyIds.has(l.id));
        const merged = mergeRecordsById(this.getImportantLinks(), incoming);
        localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(merged));
      } else if (configKey === 'clauses') {
        const localSyncState = this.getClauseCloudSyncState();
        if (
          payload &&
          typeof payload === 'object' &&
          !Array.isArray(payload) &&
          Array.isArray((payload as ClauseCloudPayload).clauses)
        ) {
          const cloudPayload = payload as ClauseCloudPayload;
          const incomingRev = typeof cloudPayload.revision === 'number' ? cloudPayload.revision : 0;
          const localRev = localSyncState.last_revision || 0;
          if (incomingRev > 0 && localRev > 0 && incomingRev < localRev && cloudPayload.mode !== 'force_push') {
            return;
          }
          const mergedClauses =
            cloudPayload.mode === 'force_push'
              ? cloudPayload.clauses
              : mergeRecordsById(this.getClauses(), cloudPayload.clauses);
          localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(mergedClauses));
          this.setDeletedDefaultClauseIds(
            Array.isArray(cloudPayload.deletedDefaultIds) ? cloudPayload.deletedDefaultIds : []
          );
          this.saveClauseCloudSyncState({
            ...localSyncState,
            last_pushed_at: cloudPayload.pushedAt || new Date().toISOString(),
            last_pushed_by: cloudPayload.pushedBy || 'Admin',
            last_revision: incomingRev || Date.now(),
            last_clause_count: mergedClauses.length,
            last_sync_status: 'synced',
            last_sync_error: undefined,
          });
          this.dispatchClausesUpdated({
            fromCloud: true,
            revision: incomingRev,
            mode: cloudPayload.mode || 'force_push',
          });
        } else if (Array.isArray(payload) && payload.length > 0) {
          const mergedClauses = mergeRecordsById(this.getClauses(), payload as LegalClause[]);
          localStorage.setItem(STORAGE_KEYS.CLAUSES, JSON.stringify(mergedClauses));
          this.dispatchClausesUpdated({ fromCloud: true, mode: 'legacy_array' });
        }
      }
    } catch {
      // ignore
    } finally {
      PersistentVault.setHydratingFlag(false);
    }
  },

  mergeCloudRenewals(cloudReqs: RenewalRequest[]): void {
    if (!Array.isArray(cloudReqs) || cloudReqs.length === 0) return;
    PersistentVault.setHydratingFlag(true);
    try {
      const localReqs = this.getRenewalRequests();
      const merged = mergeRecordsById(localReqs, cloudReqs);
      localStorage.setItem(STORAGE_KEYS.RENEWAL_REQUESTS, JSON.stringify(merged));
    } catch {
      // ignore
    } finally {
      PersistentVault.setHydratingFlag(false);
    }
  },

  verifyDeedSerialLocal(serialNumberOrQr: string): VerifiedDeedRecord | null {
    const parsed = parseQrVerificationInput(serialNumberOrQr);
    const clean = (parsed.serial || serialNumberOrQr).trim().toLowerCase();
    if (!clean) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      const docs: VendorGeneratedDocument[] = raw ? JSON.parse(raw) : [];
      const match = docs.find((d) => d.serial_number.toLowerCase() === clean);
      if (match) {
        const users = this.getUsers();
        const vendor = users.find((u) => u.id === match.vendor_id);
        const expectedChecksum = computeDeedChecksum(match.serial_number, match.final_rendered_text);
        return {
          serialNumber: match.serial_number,
          vendorCode: match.vendor_code || vendor?.vendor_code || 'VENDOR',
          vendorBusinessName: vendor?.business_name || match.vendor_name,
          templateTitle: match.form_title,
          templateTitleUr: match.form_title_ur,
          categoryName: match.category_name,
          issuedDate: match.created_at,
          status: match.status === 'cancelled' ? 'revoked' : 'valid',
          checksum: expectedChecksum,
          checksumMatched: parsed.checksum
            ? parsed.checksum.toUpperCase() === expectedChecksum
            : undefined,
          recordSource: 'vendor_deed',
        };
      }

      // Check Paid / Rejected Normal User pay-per-transaction printed deeds (NTX-* or NRCPT-*)
      const txList = this.getNormalUserTransactions();
      const txMatch = txList.find(
        (t) =>
          (t.transaction_number.toLowerCase() === clean ||
            (t.receipt_number && t.receipt_number.toLowerCase() === clean)) &&
          ((t.payment_status === 'Paid' && t.print_unlocked) || t.payment_status === 'Rejected')
      );
      if (txMatch) {
        const expectedChecksum = computeDeedChecksum(txMatch.transaction_number, txMatch.rendered_text);
        return {
          serialNumber: txMatch.transaction_number,
          vendorCode: txMatch.receipt_number || 'NORMAL-TX',
          vendorBusinessName: 'Self-Service Pay-Per-Transaction',
          templateTitle: txMatch.template_title,
          templateTitleUr: txMatch.template_title_ur,
          categoryName: txMatch.category_name,
          issuedDate: txMatch.confirmed_at || txMatch.created_at,
          status: txMatch.payment_status === 'Rejected' ? 'revoked' : 'valid',
          checksum: expectedChecksum,
          checksumMatched: parsed.checksum
            ? parsed.checksum.toUpperCase() === expectedChecksum
            : undefined,
          recordSource: 'normal_transaction',
        };
      }

      return null;
    } catch {
      return null;
    }
  },

  // =========================================================================
  // WASEEQA REGISTER, e-STAMP VALIDATION & CLIENT RECEIPT LEDGER
  // =========================================================================
  getWaseeqaRegister(vendorId: string): WaseeqaRegisterEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.WASEEQA_REGISTER);
      const list: WaseeqaRegisterEntry[] = raw ? JSON.parse(raw) : [];
      return list
        .filter((e) => e.vendor_id === vendorId)
        .sort((a, b) => (b.entry_date || b.created_at).localeCompare(a.entry_date || a.created_at));
    } catch {
      return [];
    }
  },

  findWaseeqaEntryForDocument(
    vendorId: string,
    doc: { id?: string; serial_number?: string }
  ): WaseeqaRegisterEntry | null {
    if (!vendorId || (!doc.id && !doc.serial_number)) return null;
    return (
      this.getWaseeqaRegister(vendorId).find(
        (e) =>
          (doc.id && e.linked_document_id === doc.id) ||
          (doc.serial_number && e.linked_document_serial === doc.serial_number)
      ) || null
    );
  },

  findDuplicateEStampSerial(
    vendorId: string,
    serialRaw: string,
    excludeEntryId?: string
  ): WaseeqaRegisterEntry | null {
    const clean = (serialRaw || '').trim().toLowerCase();
    if (!clean) return null;
    return (
      this.getWaseeqaRegister(vendorId).find(
        (e) => e.id !== excludeEntryId && (e.e_stamp_serial || '').trim().toLowerCase() === clean
      ) || null
    );
  },

  saveWaseeqaEntry(
    vendor: User,
    payload: {
      id?: string;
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
      amount_paid_pkr: number;
      linked_document_id?: string;
      linked_document_serial?: string;
      prepared_by?: string;
      due_date?: string;
      due_label?: string;
      notes?: string;
    }
  ): WaseeqaRegisterEntry {
    const raw = localStorage.getItem(STORAGE_KEYS.WASEEQA_REGISTER);
    const all: WaseeqaRegisterEntry[] = raw ? JSON.parse(raw) : [];
    const nowIso = new Date().toISOString();

    const stampAmt = Math.max(0, Number(payload.stamp_amount_pkr) || 0);
    const feeAmt = Math.max(0, Number(payload.writer_fee_pkr) || 0);
    const miscAmt = Math.max(0, Number(payload.misc_charges_pkr) || 0);
    const totalBill = stampAmt + feeAmt + miscAmt;
    const paidAmt = Math.min(totalBill, Math.max(0, Number(payload.amount_paid_pkr) || 0));
    const balanceDue = Math.max(0, totalBill - paidAmt);

    if (payload.id) {
      const idx = all.findIndex((e) => e.id === payload.id && e.vendor_id === vendor.id);
      if (idx >= 0) {
        const updated: WaseeqaRegisterEntry = {
          ...all[idx],
          ...payload,
          stamp_amount_pkr: stampAmt,
          writer_fee_pkr: feeAmt,
          misc_charges_pkr: miscAmt,
          total_bill_pkr: totalBill,
          amount_paid_pkr: paidAmt,
          balance_due_pkr: balanceDue,
          updated_at: nowIso,
        };
        all[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.WASEEQA_REGISTER, JSON.stringify(all));
        return updated;
      }
    }

    const vendorEntries = all.filter((e) => e.vendor_id === vendor.id);
    const year = (payload.entry_date || todayIsoDate()).slice(0, 4) || String(new Date().getFullYear());
    const nextSeq = String(vendorEntries.length + 1).padStart(4, '0');
    const created: WaseeqaRegisterEntry = {
      id: `wr-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      vendor_id: vendor.id,
      vendor_code: vendor.vendor_code,
      register_no: `WR-${vendor.vendor_code || 'V001'}-${year}-${nextSeq}`,
      entry_date: payload.entry_date || todayIsoDate(),
      deed_title: payload.deed_title.trim(),
      category_name: payload.category_name?.trim() || undefined,
      party_one_name: payload.party_one_name.trim(),
      party_one_cnic: payload.party_one_cnic?.trim() || undefined,
      party_one_phone: payload.party_one_phone?.trim() || undefined,
      party_two_name: payload.party_two_name?.trim() || undefined,
      e_stamp_serial: payload.e_stamp_serial?.trim() || undefined,
      stamp_amount_pkr: stampAmt,
      writer_fee_pkr: feeAmt,
      misc_charges_pkr: miscAmt,
      total_bill_pkr: totalBill,
      amount_paid_pkr: paidAmt,
      balance_due_pkr: balanceDue,
      linked_document_id: payload.linked_document_id || undefined,
      linked_document_serial: payload.linked_document_serial || undefined,
      prepared_by: payload.prepared_by?.trim() || undefined,
      due_date: payload.due_date?.trim() || undefined,
      due_label: payload.due_label?.trim() || undefined,
      notes: payload.notes?.trim() || undefined,
      created_at: nowIso,
      updated_at: nowIso,
    };
    all.unshift(created);
    localStorage.setItem(STORAGE_KEYS.WASEEQA_REGISTER, JSON.stringify(all));
    return created;
  },

  getUpcomingWaseeqaDeadlines(
    vendorId: string,
    withinDays = 15
  ): Array<WaseeqaRegisterEntry & { days_remaining: number }> {
    const entries = this.getWaseeqaRegister(vendorId);
    const today = todayIsoDate();
    return entries
      .filter((e) => Boolean(e.due_date))
      .map((e) => ({
        ...e,
        days_remaining: diffCalendarDays(e.due_date!, today),
      }))
      .filter((e) => e.days_remaining <= withinDays)
      .sort((a, b) => a.days_remaining - b.days_remaining);
  },

  recordWaseeqaPayment(vendorId: string, entryId: string, additionalPaidPkr: number): WaseeqaRegisterEntry | null {
    const raw = localStorage.getItem(STORAGE_KEYS.WASEEQA_REGISTER);
    const all: WaseeqaRegisterEntry[] = raw ? JSON.parse(raw) : [];
    const idx = all.findIndex((e) => e.id === entryId && e.vendor_id === vendorId);
    if (idx < 0) return null;
    const item = all[idx];
    const nextPaid = Math.min(item.total_bill_pkr, Math.max(0, item.amount_paid_pkr + (Number(additionalPaidPkr) || 0)));
    const updated: WaseeqaRegisterEntry = {
      ...item,
      amount_paid_pkr: nextPaid,
      balance_due_pkr: Math.max(0, item.total_bill_pkr - nextPaid),
      updated_at: new Date().toISOString(),
    };
    all[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.WASEEQA_REGISTER, JSON.stringify(all));
    return updated;
  },

  getPendingWaseeqaBalances(vendorId: string): {
    entries: WaseeqaRegisterEntry[];
    totalDuePkr: number;
  } {
    const unpaid = this.getWaseeqaRegister(vendorId)
      .filter((e) => (e.balance_due_pkr || 0) > 0)
      .sort((a, b) => (b.balance_due_pkr || 0) - (a.balance_due_pkr || 0));
    const totalDuePkr = unpaid.reduce((sum, e) => sum + (e.balance_due_pkr || 0), 0);
    return { entries: unpaid, totalDuePkr };
  },

  getClientActivityHistory(
    actingUser: User,
    client: ClientRecord
  ): {
    documents: VendorGeneratedDocument[];
    waseeqaEntries: WaseeqaRegisterEntry[];
    totalBilled: number;
    totalPaid: number;
    totalDue: number;
  } {
    const isAdmin = isAdminAccount(actingUser);
    if (!isAdmin && client.owner_user_id !== actingUser.id) {
      return { documents: [], waseeqaEntries: [], totalBilled: 0, totalPaid: 0, totalDue: 0 };
    }

    const scopeVendorId = client.owner_user_id;
    const normDigits = (val?: string) => (val || '').replace(/\D/g, '');
    const clientCnicDigits = normDigits(client.cnic);
    const clientPhoneTail = normDigits(client.mobile).slice(-10);
    const clientNameLow = (client.full_name || '').trim().toLowerCase();

    const matchesPartyIdentity = (candidateText: string, extracted?: { full_name?: string; cnic?: string; mobile?: string } | null) => {
      if (clientCnicDigits.length === 13) {
        if (extracted && normDigits(extracted.cnic) === clientCnicDigits) return true;
        if (normDigits(candidateText).includes(clientCnicDigits)) return true;
      }
      if (clientPhoneTail.length >= 7) {
        if (extracted && normDigits(extracted.mobile).endsWith(clientPhoneTail)) return true;
        if (normDigits(candidateText).includes(clientPhoneTail)) return true;
      }
      if (clientNameLow.length >= 3) {
        if (extracted && (extracted.full_name || '').trim().toLowerCase() === clientNameLow) return true;
        if (candidateText.toLowerCase().includes(clientNameLow)) return true;
      }
      return false;
    };

    const allOwnerDocs = this.getVendorDocuments(scopeVendorId);
    const documents = allOwnerDocs.filter((doc) => {
      const parties = this.extractPartiesFromDeedValues(doc.form_values);
      const valText = Object.entries(doc.form_values || {})
        .filter(([k]) => k !== '__execution_media')
        .map(([, v]) => (typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')))
        .join(' ');
      return (
        matchesPartyIdentity(valText, parties.party1) ||
        matchesPartyIdentity(valText, parties.party2)
      );
    });

    const allOwnerEntries = this.getWaseeqaRegister(scopeVendorId);
    const waseeqaEntries = allOwnerEntries.filter((entry) => {
      const entryText = [
        entry.party_one_name,
        entry.party_two_name || '',
        entry.party_one_cnic || '',
        entry.party_one_phone || '',
      ].join(' ');
      if (clientCnicDigits.length === 13 && normDigits(entry.party_one_cnic) === clientCnicDigits) return true;
      if (clientPhoneTail.length >= 7 && normDigits(entry.party_one_phone).endsWith(clientPhoneTail)) return true;
      if (clientNameLow.length >= 3) {
        const p1 = (entry.party_one_name || '').trim().toLowerCase();
        const p2 = (entry.party_two_name || '').trim().toLowerCase();
        if (p1 === clientNameLow || p2 === clientNameLow || entryText.toLowerCase().includes(clientNameLow)) {
          return true;
        }
      }
      return false;
    });

    const totalBilled = waseeqaEntries.reduce((s, e) => s + (e.total_bill_pkr || 0), 0);
    const totalPaid = waseeqaEntries.reduce((s, e) => s + (e.amount_paid_pkr || 0), 0);
    const totalDue = waseeqaEntries.reduce((s, e) => s + (e.balance_due_pkr || 0), 0);

    return { documents, waseeqaEntries, totalBilled, totalPaid, totalDue };
  },

  deleteWaseeqaEntry(vendorId: string, entryId: string): boolean {
    const raw = localStorage.getItem(STORAGE_KEYS.WASEEQA_REGISTER);
    const all: WaseeqaRegisterEntry[] = raw ? JSON.parse(raw) : [];
    const next = all.filter((e) => !(e.id === entryId && e.vendor_id === vendorId));
    if (next.length === all.length) return false;
    localStorage.setItem(STORAGE_KEYS.WASEEQA_REGISTER, JSON.stringify(next));
    return true;
  },

  exportWaseeqaRegisterCSV(vendorId: string): string {
    const entries = this.getWaseeqaRegister(vendorId);
    const headers = [
      'Register No',
      'Date',
      'Deed Title',
      'Category',
      'Party 1 Name',
      'Party 1 CNIC',
      'Party 2 Name',
      'e-Stamp Serial',
      'Document Serial',
      'Stamp Amount (PKR)',
      'Writer Fee (PKR)',
      'Misc Charges (PKR)',
      'Total Bill (PKR)',
      'Paid (PKR)',
      'Balance Due (PKR)',
      'Prepared By',
      'Due Date',
      'Due Purpose',
      'Notes',
    ];
    const escape = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = entries.map((e) =>
      [
        e.register_no,
        e.entry_date,
        e.deed_title,
        e.category_name || '',
        e.party_one_name,
        e.party_one_cnic || '',
        e.party_two_name || '',
        e.e_stamp_serial || '',
        e.linked_document_serial || '',
        e.stamp_amount_pkr,
        e.writer_fee_pkr,
        e.misc_charges_pkr,
        e.total_bill_pkr,
        e.amount_paid_pkr,
        e.balance_due_pkr,
        e.prepared_by || '',
        e.due_date || '',
        e.due_label || '',
        e.notes || '',
      ]
        .map(escape)
        .join(',')
    );
    return `\uFEFF${[headers.map(escape).join(','), ...rows].join('\n')}`;
  },

  // =========================================================================
  // VENDOR CUSTOM TEMPLATE REQUEST QUEUE (VENDOR -> ADMIN)
  // =========================================================================
  getTemplateRequests(vendorId?: string): TemplateRequest[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATE_REQUESTS);
      const list: TemplateRequest[] = raw ? JSON.parse(raw) : [];
      return vendorId ? list.filter((r) => r.vendor_id === vendorId) : list;
    } catch {
      return [];
    }
  },

  submitTemplateRequest(
    vendor: User,
    data: {
      requested_title: string;
      requested_title_ur?: string;
      category_name: string;
      preferred_language: 'ur' | 'en' | 'bilingual';
      sample_clauses_or_notes: string;
    }
  ): TemplateRequest {
    const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATE_REQUESTS);
    const all: TemplateRequest[] = raw ? JSON.parse(raw) : [];
    const nowIso = new Date().toISOString();
    const item: TemplateRequest = {
      id: `treq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      vendor_id: vendor.id,
      vendor_name: vendor.full_name,
      vendor_code: vendor.vendor_code,
      requested_title: data.requested_title.trim(),
      requested_title_ur: data.requested_title_ur?.trim() || undefined,
      category_name: data.category_name.trim(),
      preferred_language: data.preferred_language,
      sample_clauses_or_notes: data.sample_clauses_or_notes.trim(),
      status: 'pending',
      created_at: nowIso,
      updated_at: nowIso,
    };
    all.unshift(item);
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_REQUESTS, JSON.stringify(all));

    this.createNotification({
      recipient_role: 'admin',
      type: 'info',
      title_en: `New Template Request: ${item.requested_title}`,
      title_ur: `نئے ٹیمپلیٹ کی درخواست: ${item.requested_title_ur || item.requested_title}`,
      message_en: `${vendor.full_name} (${vendor.vendor_code || ''}) requested a new template under ${item.category_name}.`,
      message_ur: `${vendor.full_name} (${vendor.vendor_code || ''}) نے "${item.category_name}" میں نیا ٹیمپلیٹ بنانے کی درخواست کی ہے۔`,
      related_vendor_id: vendor.id,
    });

    return item;
  },

  updateTemplateRequestStatus(
    requestId: string,
    status: TemplateRequestStatus,
    adminNotes: string,
    adminName = 'Super Admin'
  ): TemplateRequest | null {
    const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATE_REQUESTS);
    const all: TemplateRequest[] = raw ? JSON.parse(raw) : [];
    const idx = all.findIndex((r) => r.id === requestId);
    if (idx < 0) return null;
    const nowIso = new Date().toISOString();
    const updated: TemplateRequest = {
      ...all[idx],
      status,
      admin_notes: adminNotes.trim() || all[idx].admin_notes,
      reviewed_by: adminName,
      reviewed_at: nowIso,
      updated_at: nowIso,
    };
    all[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.TEMPLATE_REQUESTS, JSON.stringify(all));

    this.createNotification({
      recipient_role: 'vendor',
      recipient_user_id: updated.vendor_id,
      type: 'info',
      title_en: `Template Request ${status === 'completed' ? 'Ready' : status}`,
      title_ur: `ٹیمپلیٹ درخواست: ${status === 'completed' ? 'مکمل ہو گئی' : status === 'declined' ? 'مسترد' : 'زیرِ تیاری'}`,
      message_en: `"${updated.requested_title}" status updated to ${status}.${adminNotes ? ` Note: ${adminNotes}` : ''}`,
      message_ur: `"${updated.requested_title_ur || updated.requested_title}" کا اسٹیٹس اپ ڈیٹ ہو گیا۔`,
      related_vendor_id: updated.vendor_id,
    });

    return updated;
  },

  // =========================================================================
  // CHAMBER STAFF / ASSISTANT MUNSHI DIRECTORY (VENDOR CHAMBER)
  // =========================================================================
  getChamberStaff(vendorId: string): ChamberStaffMember[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CHAMBER_STAFF);
      const all: ChamberStaffMember[] = raw ? JSON.parse(raw) : [];
      return all.filter((m) => m.vendor_id === vendorId);
    } catch {
      return [];
    }
  },

  saveChamberStaffMember(
    vendorId: string,
    payload: Omit<ChamberStaffMember, 'id' | 'vendor_id' | 'created_at' | 'staff_code'> & {
      id?: string;
      staff_code?: string;
    }
  ): ChamberStaffMember {
    const raw = localStorage.getItem(STORAGE_KEYS.CHAMBER_STAFF);
    const all: ChamberStaffMember[] = raw ? JSON.parse(raw) : [];
    if (payload.id) {
      const idx = all.findIndex((m) => m.id === payload.id && m.vendor_id === vendorId);
      if (idx >= 0) {
        const updated: ChamberStaffMember = {
          ...all[idx],
          ...payload,
        };
        all[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.CHAMBER_STAFF, JSON.stringify(all));
        return updated;
      }
    }
    const count = all.filter((m) => m.vendor_id === vendorId).length;
    const created: ChamberStaffMember = {
      id: `staff-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      vendor_id: vendorId,
      full_name: payload.full_name.trim(),
      role_title: payload.role_title,
      phone: payload.phone?.trim() || undefined,
      staff_code: payload.staff_code?.trim() || `M-${String(count + 1).padStart(2, '0')}`,
      can_draft: payload.can_draft,
      can_print: payload.can_print,
      can_manage_register: payload.can_manage_register,
      is_active: payload.is_active,
      created_at: new Date().toISOString(),
    };
    all.unshift(created);
    localStorage.setItem(STORAGE_KEYS.CHAMBER_STAFF, JSON.stringify(all));
    return created;
  },

  deleteChamberStaffMember(vendorId: string, staffId: string): boolean {
    const raw = localStorage.getItem(STORAGE_KEYS.CHAMBER_STAFF);
    const all: ChamberStaffMember[] = raw ? JSON.parse(raw) : [];
    const next = all.filter((m) => !(m.id === staffId && m.vendor_id === vendorId));
    if (next.length === all.length) return false;
    localStorage.setItem(STORAGE_KEYS.CHAMBER_STAFF, JSON.stringify(next));
    return true;
  },

  // =========================================================================
  // SANITIZED PUBLIC VERIFIED DEED WRITERS DIRECTORY
  // =========================================================================
  getPublicVerifiedVendors(): PublicVendorListing[] {
    try {
      const users = this.getUsers()
        .filter((u) => u.role === 'vendor' && u.status === 'active')
        .sort((a, b) => {
          const aTime = new Date(a.updated_at || a.created_at || 0).getTime() || 0;
          const bTime = new Date(b.updated_at || b.created_at || 0).getTime() || 0;
          return bTime - aTime;
        });
      const listings: PublicVendorListing[] = [];
      for (const u of users) {
        const pkgState = this.getVendorPackageStatus(u);
        if (pkgState.isExpired || pkgState.status === 'none') continue;
        const permittedCats = this.getVendorPermittedCategories(u);
        const rawPhone = (u.whatsapp_number || u.mobile || '').replace(/\D/g, '');
        const waDigits = rawPhone.startsWith('0')
          ? `92${rawPhone.slice(1)}`
          : rawPhone.startsWith('92')
          ? rawPhone
          : '';
        listings.push({
          id: u.id,
          vendor_code: u.vendor_code || 'VENDOR',
          business_name: u.business_name || u.full_name,
          full_name: u.full_name,
          city: u.city || 'Pakistan',
          chamber_address: u.address || u.city || 'Verified Legal Chamber',
          phone: u.mobile || '',
          whatsapp: waDigits || undefined,
          package_name: u.package_name,
          permitted_category_count: permittedCats.length,
        });
      }
      return listings;
    } catch {
      return [];
    }
  },

  getPortalPublicStats(): {
    totalVendors: number;
    activeVendors: number;
    pendingVendors: number;
    registeredUsers: number;
    activeUsers: number;
    totalActiveAccounts: number;
    hubModulesCount: number;
    templatesCount: number;
    categoriesCount: number;
    totalServices: number;
  } {
    try {
      const users = this.getUsers();
      const vendors = users.filter((u) => u.role === 'vendor');
      const activeVendors = vendors.filter((u) => u.status === 'active').length;
      const pendingVendors = vendors.filter((u) => u.status === 'pending').length;
      const normalUsers = users.filter((u) => u.role === 'normal');
      const activeNormalUsers = normalUsers.filter(
        (u) => u.status === 'active' && u.is_active !== false
      ).length;
      const activeAdmins = users.filter(
        (u) => (u.role === 'super_admin' || u.role === 'admin_user') && u.is_active !== false
      ).length;
      const activeUsers = activeNormalUsers > 0 ? activeNormalUsers : normalUsers.length;
      const totalActiveAccounts = activeVendors + activeNormalUsers + activeAdmins;
      const activeTemplates = this.getLegalTemplates().filter((t) => t.is_active).length;
      const activeCategories = this.getCategories().filter((c) => c.is_active).length;
      const hubModulesCount = REVENUE_HUB_FILES.length;
      const studioSuitesCount = 3; // Resume Builder, QR Print Studio, Deed Serial Verification
      return {
        totalVendors: vendors.length,
        activeVendors,
        pendingVendors,
        registeredUsers: normalUsers.length,
        activeUsers,
        totalActiveAccounts,
        hubModulesCount,
        templatesCount: activeTemplates,
        categoriesCount: activeCategories,
        totalServices: hubModulesCount + activeTemplates + studioSuitesCount,
      };
    } catch {
      return {
        totalVendors: 0,
        activeVendors: 0,
        pendingVendors: 0,
        registeredUsers: 0,
        activeUsers: 0,
        totalActiveAccounts: 0,
        hubModulesCount: REVENUE_HUB_FILES.length,
        templatesCount: 0,
        categoriesCount: 0,
        totalServices: REVENUE_HUB_FILES.length + 3,
      };
    }
  },

  getCachedPortalVisitStats(): {
    totalVisits: number;
    uniqueVisitors: number;
    dailyVisitors: number;
    dailyVisits: number;
    completedDrafts: number;
    completedResumes: number;
    completedServices: number;
    todayDate: string;
  } {
    const todayDate = new Date().toISOString().slice(0, 10);
    try {
      const cached = localStorage.getItem('mae_portal_visit_cache_v1');
      if (cached) {
        const parsed = JSON.parse(cached) as {
          totalVisits?: number;
          uniqueVisitors?: number;
          dailyVisitors?: number;
          dailyVisits?: number;
          completedDrafts?: number;
          completedResumes?: number;
          todayDate?: string;
        };
        const isSameDay = parsed.todayDate === todayDate;
        const completedDrafts = Math.max(0, Number(parsed.completedDrafts || 0));
        const completedResumes = Math.max(0, Number(parsed.completedResumes || 0));
        return {
          totalVisits: Math.max(1, Number(parsed.totalVisits || 1)),
          uniqueVisitors: Math.max(1, Number(parsed.uniqueVisitors || 1)),
          dailyVisitors: isSameDay ? Math.max(1, Number(parsed.dailyVisitors || 1)) : 1,
          dailyVisits: isSameDay ? Math.max(1, Number(parsed.dailyVisits || 1)) : 1,
          completedDrafts,
          completedResumes,
          completedServices: completedDrafts + completedResumes,
          todayDate,
        };
      }
    } catch {
      // ignore
    }
    return {
      totalVisits: 1,
      uniqueVisitors: 1,
      dailyVisitors: 1,
      dailyVisits: 1,
      completedDrafts: 0,
      completedResumes: 0,
      completedServices: 0,
      todayDate,
    };
  },

  async fetchPortalVisitStats(): Promise<{
    totalVisits: number;
    uniqueVisitors: number;
    dailyVisitors: number;
    dailyVisits: number;
    completedDrafts: number;
    completedResumes: number;
    completedServices: number;
    todayDate: string;
  }> {
    const VISIT_CACHE_KEY = 'mae_portal_visit_cache_v1';
    const fallback = this.getCachedPortalVisitStats();
    try {
      const res = await fetch('/api/portal-stats', { method: 'GET' });
      if (res.ok) {
        const data = (await res.json()) as {
          totalVisits?: number;
          uniqueVisitors?: number;
          dailyVisitors?: number;
          dailyVisits?: number;
          completedDrafts?: number;
          completedResumes?: number;
          completedServices?: number;
          todayDate?: string;
        };
        const completedDrafts =
          typeof data.completedDrafts === 'number'
            ? Math.max(0, data.completedDrafts)
            : fallback.completedDrafts;
        const completedResumes =
          typeof data.completedResumes === 'number'
            ? Math.max(0, data.completedResumes)
            : fallback.completedResumes;
        const result = {
          totalVisits: Math.max(1, Number(data.totalVisits || fallback.totalVisits)),
          uniqueVisitors: Math.max(1, Number(data.uniqueVisitors || fallback.uniqueVisitors)),
          dailyVisitors: Math.max(0, Number(data.dailyVisitors ?? fallback.dailyVisitors)),
          dailyVisits: Math.max(0, Number(data.dailyVisits ?? fallback.dailyVisits)),
          completedDrafts,
          completedResumes,
          completedServices:
            typeof data.completedServices === 'number'
              ? Math.max(completedDrafts + completedResumes, data.completedServices)
              : completedDrafts + completedResumes,
          todayDate: data.todayDate || fallback.todayDate,
        };
        try {
          localStorage.setItem(VISIT_CACHE_KEY, JSON.stringify(result));
        } catch {
          // ignore
        }
        return result;
      }
    } catch {
      // fallback to cache
    }
    return fallback;
  },

  getCloudActivityMetricsCache(): Record<string, unknown> | null {
    try {
      const raw = localStorage.getItem('mae_cloud_activity_metrics_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
    } catch {
      return null;
    }
  },

  saveCloudActivityMetricsCache(payload: Record<string, unknown>): void {
    try {
      localStorage.setItem('mae_cloud_activity_metrics_v1', JSON.stringify(payload));
    } catch {
      // ignore
    }
  },

  computeServiceSignature(input: string): string {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
  },

  async recordCompletedService(
    kind: 'draft' | 'resume',
    rawSignature?: string
  ): Promise<{
    completedDrafts: number;
    completedResumes: number;
    completedServices: number;
    counted: boolean;
  }> {
    const VISIT_CACHE_KEY = 'mae_portal_visit_cache_v1';
    const DEDUPE_CACHE_KEY = 'mae_counted_services_v1';
    const cleanSignature = rawSignature?.trim();
    const dedupeKey = cleanSignature
      ? `${kind}:${this.computeServiceSignature(cleanSignature)}`
      : `${kind}:auto_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const cached = this.getCachedPortalVisitStats();
    let alreadyCountedLocally = false;
    let countedKeys: string[] = [];
    try {
      const rawKeys = localStorage.getItem(DEDUPE_CACHE_KEY);
      if (rawKeys) {
        const parsed = JSON.parse(rawKeys);
        if (Array.isArray(parsed)) {
          countedKeys = parsed.filter((v): v is string => typeof v === 'string' && v.length > 0);
        }
      }
      alreadyCountedLocally = Boolean(cleanSignature && countedKeys.includes(dedupeKey));
    } catch {
      alreadyCountedLocally = false;
    }

    if (alreadyCountedLocally) {
      return {
        completedDrafts: cached.completedDrafts,
        completedResumes: cached.completedResumes,
        completedServices: cached.completedServices,
        counted: false,
      };
    }

    let optimisticDrafts = cached.completedDrafts + (kind === 'draft' ? 1 : 0);
    let optimisticResumes = cached.completedResumes + (kind === 'resume' ? 1 : 0);
    let optimisticServices = optimisticDrafts + optimisticResumes;

    try {
      const nextKeys = [...countedKeys, dedupeKey].slice(-500);
      localStorage.setItem(DEDUPE_CACHE_KEY, JSON.stringify(nextKeys));
      localStorage.setItem(
        VISIT_CACHE_KEY,
        JSON.stringify({
          ...cached,
          completedDrafts: optimisticDrafts,
          completedResumes: optimisticResumes,
          completedServices: optimisticServices,
        })
      );
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('mae:portal-activity-updated'));
      }
    } catch {
      // ignore storage errors
    }

    try {
      const { authorizedFetch } = await import('./apiAuth');
      const res = await authorizedFetch('/api/portal-stats/service-completed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, dedupeKey }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          totalVisits?: number;
          uniqueVisitors?: number;
          dailyVisitors?: number;
          dailyVisits?: number;
          completedDrafts?: number;
          completedResumes?: number;
          completedServices?: number;
          todayDate?: string;
          counted?: boolean;
        };
        const latestCached = this.getCachedPortalVisitStats();
        optimisticDrafts = Math.max(
          latestCached.completedDrafts,
          Number(data.completedDrafts || 0)
        );
        optimisticResumes = Math.max(
          latestCached.completedResumes,
          Number(data.completedResumes || 0)
        );
        optimisticServices = optimisticDrafts + optimisticResumes;
        try {
          localStorage.setItem(
            VISIT_CACHE_KEY,
            JSON.stringify({
              ...latestCached,
              totalVisits: Math.max(latestCached.totalVisits, Number(data.totalVisits || 0)),
              uniqueVisitors: Math.max(latestCached.uniqueVisitors, Number(data.uniqueVisitors || 0)),
              dailyVisitors: Math.max(latestCached.dailyVisitors, Number(data.dailyVisitors || 0)),
              dailyVisits: Math.max(latestCached.dailyVisits, Number(data.dailyVisits || 0)),
              completedDrafts: optimisticDrafts,
              completedResumes: optimisticResumes,
              completedServices: optimisticServices,
              todayDate: data.todayDate || latestCached.todayDate,
            })
          );
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('mae:portal-activity-updated'));
          }
        } catch {
          // ignore
        }
        return {
          completedDrafts: optimisticDrafts,
          completedResumes: optimisticResumes,
          completedServices: optimisticServices,
          counted: data.counted !== false,
        };
      }
    } catch {
      // keep optimistic local increment when offline
    }

    return {
      completedDrafts: optimisticDrafts,
      completedResumes: optimisticResumes,
      completedServices: optimisticServices,
      counted: true,
    };
  },

  async recordPortalVisit(): Promise<{
    totalVisits: number;
    uniqueVisitors: number;
    dailyVisitors: number;
    dailyVisits: number;
    completedDrafts: number;
    completedResumes: number;
    completedServices: number;
    todayDate: string;
  }> {
    const VISITOR_ID_KEY = 'mae_visitor_uid_v1';
    const VISIT_CACHE_KEY = 'mae_portal_visit_cache_v1';
    const SESSION_KEY = 'mae_session_visit_recorded_v1';
    const todayDate = new Date().toISOString().slice(0, 10);
    const prevCached = this.getCachedPortalVisitStats();

    let visitorId = '';
    try {
      visitorId = localStorage.getItem(VISITOR_ID_KEY) || '';
      if (!visitorId) {
        visitorId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `vis_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(VISITOR_ID_KEY, visitorId);
      }
    } catch {
      visitorId = `vis_${Date.now()}`;
    }

    let alreadyRecordedInSession = false;
    try {
      alreadyRecordedInSession = sessionStorage.getItem(SESSION_KEY) === '1';
    } catch {
      alreadyRecordedInSession = false;
    }

    try {
      const res = await fetch('/api/portal-stats/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId,
          countSessionVisit: !alreadyRecordedInSession,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          totalVisits?: number;
          uniqueVisitors?: number;
          dailyVisitors?: number;
          dailyVisits?: number;
          completedDrafts?: number;
          completedResumes?: number;
          completedServices?: number;
          todayDate?: string;
        };
        const completedDrafts =
          typeof data.completedDrafts === 'number'
            ? Math.max(0, data.completedDrafts)
            : prevCached.completedDrafts;
        const completedResumes =
          typeof data.completedResumes === 'number'
            ? Math.max(0, data.completedResumes)
            : prevCached.completedResumes;
        const result = {
          totalVisits: Math.max(1, Number(data.totalVisits || 0)),
          uniqueVisitors: Math.max(1, Number(data.uniqueVisitors || 0)),
          dailyVisitors: Math.max(1, Number(data.dailyVisitors || 1)),
          dailyVisits: Math.max(1, Number(data.dailyVisits || 1)),
          completedDrafts,
          completedResumes,
          completedServices:
            typeof data.completedServices === 'number'
              ? Math.max(completedDrafts + completedResumes, data.completedServices)
              : completedDrafts + completedResumes,
          todayDate: data.todayDate || todayDate,
        };
        try {
          sessionStorage.setItem(SESSION_KEY, '1');
          localStorage.setItem(VISIT_CACHE_KEY, JSON.stringify(result));
        } catch {
          // ignore storage errors
        }
        return result;
      }
    } catch {
      // fall back to local counter cache if server is offline
    }

    try {
      const cachedRaw = localStorage.getItem(VISIT_CACHE_KEY);
      const parsed = cachedRaw
        ? (JSON.parse(cachedRaw) as {
            totalVisits?: number;
            uniqueVisitors?: number;
            dailyVisitors?: number;
            dailyVisits?: number;
            completedDrafts?: number;
            completedResumes?: number;
            todayDate?: string;
          })
        : {};
      const sameDay = parsed.todayDate === todayDate;
      const completedDrafts = Math.max(0, Number(parsed.completedDrafts || prevCached.completedDrafts));
      const completedResumes = Math.max(0, Number(parsed.completedResumes || prevCached.completedResumes));
      const next = {
        totalVisits: Math.max(1, Number(parsed.totalVisits || 0) + (alreadyRecordedInSession ? 0 : 1)),
        uniqueVisitors: Math.max(1, Number(parsed.uniqueVisitors || 0) || 1),
        dailyVisitors: sameDay ? Math.max(1, Number(parsed.dailyVisitors || 1)) : 1,
        dailyVisits: sameDay
          ? Math.max(1, Number(parsed.dailyVisits || 0) + (alreadyRecordedInSession ? 0 : 1))
          : 1,
        completedDrafts,
        completedResumes,
        completedServices: completedDrafts + completedResumes,
        todayDate,
      };
      if (!alreadyRecordedInSession) {
        sessionStorage.setItem(SESSION_KEY, '1');
        localStorage.setItem(VISIT_CACHE_KEY, JSON.stringify(next));
      }
      return next;
    } catch {
      return {
        totalVisits: 1,
        uniqueVisitors: 1,
        dailyVisitors: 1,
        dailyVisits: 1,
        completedDrafts: prevCached.completedDrafts,
        completedResumes: prevCached.completedResumes,
        completedServices: prevCached.completedServices,
        todayDate,
      };
    }
  },

  // =========================================================================
  // VENDOR PERSONAL CLAUSE SNIPPETS BOOK
  // =========================================================================
  getVendorSnippets(vendorId: string): VendorSnippet[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.VENDOR_SNIPPETS);
      const all: VendorSnippet[] = raw ? JSON.parse(raw) : [];
      return all.filter((s) => s.vendor_id === vendorId);
    } catch {
      return [];
    }
  },

  saveVendorSnippet(
    vendorId: string,
    payload: {
      id?: string;
      title: string;
      category_label?: string;
      language: 'ur' | 'en';
      body: string;
    }
  ): VendorSnippet {
    const raw = localStorage.getItem(STORAGE_KEYS.VENDOR_SNIPPETS);
    const all: VendorSnippet[] = raw ? JSON.parse(raw) : [];
    const nowIso = new Date().toISOString();
    if (payload.id) {
      const idx = all.findIndex((s) => s.id === payload.id && s.vendor_id === vendorId);
      if (idx >= 0) {
        const updated: VendorSnippet = {
          ...all[idx],
          title: payload.title.trim(),
          category_label: payload.category_label?.trim() || undefined,
          language: payload.language,
          body: payload.body.trim(),
          updated_at: nowIso,
        };
        all[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.VENDOR_SNIPPETS, JSON.stringify(all));
        return updated;
      }
    }
    const created: VendorSnippet = {
      id: `snip-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      vendor_id: vendorId,
      title: payload.title.trim(),
      category_label: payload.category_label?.trim() || undefined,
      language: payload.language,
      body: payload.body.trim(),
      created_at: nowIso,
      updated_at: nowIso,
    };
    all.unshift(created);
    localStorage.setItem(STORAGE_KEYS.VENDOR_SNIPPETS, JSON.stringify(all));
    return created;
  },

  deleteVendorSnippet(vendorId: string, snippetId: string): boolean {
    const raw = localStorage.getItem(STORAGE_KEYS.VENDOR_SNIPPETS);
    const all: VendorSnippet[] = raw ? JSON.parse(raw) : [];
    const next = all.filter((s) => !(s.id === snippetId && s.vendor_id === vendorId));
    if (next.length === all.length) return false;
    localStorage.setItem(STORAGE_KEYS.VENDOR_SNIPPETS, JSON.stringify(next));
    return true;
  },

  // =========================================================================
  // NORMAL USER PER-TRANSACTION PAYMENT & PRINT UNLOCK ACCOUNTING
  // =========================================================================

  getNormalUserBillingSettings(): NormalUserBillingSettings {
    const settings = this.getSettings();
    return {
      ...DEFAULT_SETTINGS.normal_user_billing!,
      ...(settings.normal_user_billing || {}),
    };
  },

  computeNormalDraftSignature(templateId: string, renderedText: string): string {
    const normalized = `${templateId}::${(renderedText || '').trim().replace(/\r\n/g, '\n')}`;
    let hash = 2166136261;
    for (let i = 0; i < normalized.length; i += 1) {
      hash ^= normalized.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `dsig_${templateId}_${(hash >>> 0).toString(16)}`;
  },

  getNormalTransactionFeeForTemplate(categoryId?: string, templateId?: string): number {
    const settings = this.getSettings();
    const defaultFee = Math.max(0, Number(settings.normal_user_billing?.per_transaction_fee_pkr ?? 250));
    if (templateId) {
      const tpl = this.getLegalTemplateById(templateId);
      if (tpl && typeof tpl.normal_user_fee_pkr === 'number' && tpl.normal_user_fee_pkr >= 0) {
        return tpl.normal_user_fee_pkr;
      }
      if (!categoryId && tpl?.category_id) {
        categoryId = tpl.category_id;
      }
    }
    if (categoryId) {
      const cat = this.getCategories().find((c) => c.id === categoryId);
      if (cat && typeof cat.normal_user_fee_pkr === 'number' && cat.normal_user_fee_pkr >= 0) {
        return cat.normal_user_fee_pkr;
      }
    }
    return defaultFee;
  },

  getNormalUserTransactions(userId?: string): NormalUserTransaction[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NORMAL_TRANSACTIONS);
      const all: NormalUserTransaction[] = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(all)) return [];
      const filtered = userId ? all.filter((t) => t.user_id === userId) : all;
      return [...filtered].sort((a, b) => b.created_at.localeCompare(a.created_at));
    } catch {
      return [];
    }
  },

  getNormalTransactionForDraft(
    userId: string,
    templateId: string,
    draftSignature: string
  ): NormalUserTransaction | null {
    const userTxns = this.getNormalUserTransactions(userId).filter(
      (t) => t.template_id === templateId && t.draft_signature === draftSignature
    );
    if (userTxns.length === 0) return null;
    const paid = userTxns.find((t) => t.payment_status === 'Paid' && t.print_unlocked);
    return paid || userTxns[0];
  },

  canNormalUserPrintDraft(
    user: User | null | undefined,
    templateId: string,
    draftSignature: string
  ): { allowed: boolean; transaction: NormalUserTransaction | null; reason?: string } {
    if (!user) {
      return { allowed: false, transaction: null, reason: 'LOGIN_REQUIRED' };
    }
    if (user.role !== 'normal') {
      return { allowed: true, transaction: null };
    }
    const roleAccess = this.getRoleAccessSettings();
    const tx = this.getNormalTransactionForDraft(user.id, templateId, draftSignature);
    if (!roleAccess.users.require_payment_before_print) {
      return { allowed: true, transaction: tx };
    }
    if (tx && tx.payment_status === 'Paid' && tx.print_unlocked) {
      return { allowed: true, transaction: tx };
    }
    if (tx && tx.payment_status === 'Pending') {
      return { allowed: false, transaction: tx, reason: 'PAYMENT_PENDING_APPROVAL' };
    }
    return { allowed: false, transaction: tx, reason: 'PER_TRANSACTION_PAYMENT_REQUIRED' };
  },

  createNormalTransaction(
    user: User,
    payload: {
      category_id: string;
      subcategory_id?: string;
      template_id: string;
      draft_signature: string;
      rendered_text: string;
      form_values?: Record<string, any>;
      payment_method: PaymentMethod;
      transaction_reference?: string;
      payer_mobile?: string;
      amount_pkr?: number;
    }
  ): { success: boolean; transaction?: NormalUserTransaction; error?: string } {
    if (!user || user.role !== 'normal') {
      return { success: false, error: 'NORMAL_USER_ONLY' };
    }
    const tpl = this.getLegalTemplateById(payload.template_id);
    if (!tpl) {
      return { success: false, error: 'TEMPLATE_NOT_FOUND' };
    }
    const cat = this.getCategories().find((c) => c.id === (payload.category_id || tpl.category_id));
    const settings = this.getSettings();
    const requireApproval = Boolean(settings.normal_user_billing?.require_admin_confirmation);
    const fee =
      typeof payload.amount_pkr === 'number' && payload.amount_pkr >= 0
        ? payload.amount_pkr
        : this.getNormalTransactionFeeForTemplate(cat?.id || payload.category_id, tpl.id);

    const existing = this.getNormalTransactionForDraft(user.id, tpl.id, payload.draft_signature);
    if (existing && existing.payment_status === 'Paid' && existing.print_unlocked) {
      return { success: true, transaction: existing };
    }

    const all = this.getNormalUserTransactions();
    const seq = all.length + 1;
    const nowIso = new Date().toISOString();
    const yr = nowIso.slice(0, 4);
    const txNumber = `NTX-${yr}-${String(seq).padStart(4, '0')}`;
    const isInstantPaid = !requireApproval;

    const tx: NormalUserTransaction = {
      id: `ntx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      transaction_number: txNumber,
      user_id: user.id,
      user_name: user.full_name,
      user_email: user.email,
      user_mobile: user.mobile,
      category_id: cat?.id || payload.category_id || tpl.category_id,
      category_name: cat?.name || 'Admin Category',
      category_name_ur: cat?.name_ur || 'زمرہ',
      subcategory_id: payload.subcategory_id || tpl.subcategory_id,
      template_id: tpl.id,
      template_title: tpl.title,
      template_title_ur: tpl.title_ur,
      draft_signature: payload.draft_signature,
      rendered_text: payload.rendered_text,
      form_values: payload.form_values,
      amount_pkr: fee,
      payment_method: payload.payment_method,
      transaction_reference: payload.transaction_reference?.trim() || (isInstantPaid ? txNumber : undefined),
      payer_mobile: payload.payer_mobile?.trim() || user.mobile,
      payment_status: isInstantPaid ? 'Paid' : 'Pending',
      print_unlocked: isInstantPaid,
      print_count: 0,
      receipt_number: isInstantPaid ? `NRCPT-${yr}-${String(seq).padStart(4, '0')}` : undefined,
      confirmed_by: isInstantPaid ? 'Automated Per-Transaction Checkout' : undefined,
      confirmed_at: isInstantPaid ? nowIso : undefined,
      created_at: nowIso,
      updated_at: nowIso,
    };

    all.unshift(tx);
    localStorage.setItem(STORAGE_KEYS.NORMAL_TRANSACTIONS, JSON.stringify(all));

    if (isInstantPaid && typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncVerifiedNormalTransaction(tx))
        .catch(() => {});
    }

    this.createNotification({
      recipient_role: 'admin',
      type: 'normal_payment',
      title_en: `Normal User Transaction: ${tx.transaction_number} (Rs. ${tx.amount_pkr})`,
      title_ur: `نارمل یوزر ٹرانزیکشن: ${tx.transaction_number} (روپے ${tx.amount_pkr})`,
      message_en: `${user.full_name} submitted ${tx.payment_method} payment for "${tpl.title}" (${tx.payment_status}).`,
      message_ur: `${user.full_name} نے "${tpl.title_ur}" کے پرنٹ کے لیے ${tx.amount_pkr} روپے کی ادائیگی (${tx.payment_status}) کی ہے۔`,
    });

    this.addAdminLog(
      user.full_name,
      'NORMAL_USER_TRANSACTION',
      'NORMAL_PAYMENT',
      `${tx.transaction_number}: ${user.email} paid Rs. ${tx.amount_pkr} via ${tx.payment_method} for "${tpl.title}" -> Status: ${tx.payment_status}`
    );

    return { success: true, transaction: tx };
  },

  updateNormalTransactionStatus(
    txId: string,
    status: NormalTransactionStatus,
    actingUser: User | string = 'Super Admin',
    adminNotes?: string
  ): { success: boolean; transaction?: NormalUserTransaction; error?: string } {
    const auth = resolveActingAdmin(actingUser, 'finance', true);
    if (!auth.ok) return { success: false, error: auth.error };

    const all = this.getNormalUserTransactions();
    const idx = all.findIndex((t) => t.id === txId);
    if (idx < 0) return { success: false, error: 'TRANSACTION_NOT_FOUND' };

    const cur = all[idx];
    const nowIso = new Date().toISOString();
    const isPaid = status === 'Paid';
    const yr = nowIso.slice(0, 4);

    const updated: NormalUserTransaction = {
      ...cur,
      payment_status: status,
      print_unlocked: isPaid,
      receipt_number: isPaid ? cur.receipt_number || `NRCPT-${yr}-${cur.transaction_number.slice(-4)}` : cur.receipt_number,
      admin_notes: adminNotes !== undefined ? adminNotes.trim() : cur.admin_notes,
      confirmed_by: auth.adminName,
      confirmed_at: nowIso,
      updated_at: nowIso,
    };

    all[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.NORMAL_TRANSACTIONS, JSON.stringify(all));

    if ((isPaid || status === 'Rejected') && typeof window !== 'undefined') {
      import('./firebaseSync')
        .then(({ FirebaseSync }) => FirebaseSync.syncVerifiedNormalTransaction(updated))
        .catch(() => {});
    }

    this.createNotification({
      recipient_role: 'normal',
      recipient_user_id: updated.user_id,
      type: isPaid ? 'normal_print_unlocked' : 'normal_payment',
      title_en: isPaid
        ? `Print Unlocked: ${updated.transaction_number}`
        : `Transaction ${status}: ${updated.transaction_number}`,
      title_ur: isPaid
        ? `پرنٹ اَن لاک ہو گیا: ${updated.transaction_number}`
        : `ٹرانزیکشن اسٹیٹس (${status}): ${updated.transaction_number}`,
      message_en: isPaid
        ? `Your payment of Rs. ${updated.amount_pkr} for "${updated.template_title}" is confirmed. Print is now unlocked.`
        : `Your transaction ${updated.transaction_number} is marked as ${status}.${adminNotes ? ` Note: ${adminNotes}` : ''}`,
      message_ur: isPaid
        ? `"${updated.template_title_ur}" کے لیے ${updated.amount_pkr} روپے کی ادائیگی تصدیق ہو گئی، اب آپ پرنٹ کر سکتے ہیں۔`
        : `آپ کی ٹرانزیکشن ${updated.transaction_number} کا اسٹیٹس ${status} کر دیا گیا ہے۔`,
    });

    this.addAdminLog(
      auth.adminName,
      'UPDATE_NORMAL_TRANSACTION',
      'NORMAL_PAYMENT',
      `${updated.transaction_number} (${updated.user_name}) marked ${status} -> Print Unlocked: ${updated.print_unlocked}`
    );

    return { success: true, transaction: updated };
  },

  recordNormalUserPrint(txId: string): NormalUserTransaction | null {
    const all = this.getNormalUserTransactions();
    const idx = all.findIndex((t) => t.id === txId);
    if (idx < 0) return null;
    const nowIso = new Date().toISOString();
    const updated: NormalUserTransaction = {
      ...all[idx],
      print_count: (all[idx].print_count || 0) + 1,
      last_printed_at: nowIso,
      updated_at: nowIso,
    };
    all[idx] = updated;
    localStorage.setItem(STORAGE_KEYS.NORMAL_TRANSACTIONS, JSON.stringify(all));
    this.addAdminLog(
      updated.user_name,
      'NORMAL_USER_PRINT',
      'NORMAL_PAYMENT',
      `Printed "${updated.template_title}" via ${updated.transaction_number} (Print #${updated.print_count})`
    );
    return updated;
  },

  getNormalUserBillingStats() {
    const all = this.getNormalUserTransactions();
    const paid = all.filter((t) => t.payment_status === 'Paid');
    const pending = all.filter((t) => t.payment_status === 'Pending');
    const rejected = all.filter((t) => t.payment_status === 'Rejected');
    return {
      totalTransactions: all.length,
      paidCount: paid.length,
      pendingCount: pending.length,
      rejectedCount: rejected.length,
      totalCollectedPkr: paid.reduce((s, t) => s + (t.amount_pkr || 0), 0),
      pendingAmountPkr: pending.reduce((s, t) => s + (t.amount_pkr || 0), 0),
      totalPrintsCount: all.reduce((s, t) => s + (t.print_count || 0), 0),
    };
  },

  exportNormalTransactionsCSV(currentUser: User): string {
    if (!isAdminAccount(currentUser)) {
      throw new Error('UNAUTHORIZED: Only Admin accounts can export normal user transactions');
    }
    const all = this.getNormalUserTransactions();
    const headers = [
      'Transaction No',
      'Receipt No',
      'Date',
      'User Name',
      'Email',
      'Mobile',
      'Category',
      'Template Title',
      'Amount (PKR)',
      'Payment Method',
      'Reference',
      'Status',
      'Print Unlocked',
      'Prints Count',
      'Confirmed By',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = all.map((t) =>
      [
        t.transaction_number,
        t.receipt_number || '',
        t.created_at.slice(0, 10),
        t.user_name,
        t.user_email,
        t.user_mobile,
        t.category_name,
        t.template_title,
        t.amount_pkr,
        t.payment_method,
        t.transaction_reference || '',
        t.payment_status,
        t.print_unlocked ? 'YES' : 'NO',
        t.print_count || 0,
        t.confirmed_by || '',
      ]
        .map(esc)
        .join(',')
    );
    return `\uFEFF${[headers.map(esc).join(','), ...rows].join('\r\n')}`;
  },

  // =========================================================================
  // UPDATE-SAFE DATA PROTECTION, VENDOR BACKUP & CLOUD SHARD HELPERS
  // =========================================================================

  getDataProtectionPrefs(): DataProtectionPrefs {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DATA_PROTECTION_PREFS);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          auto_cloud_sync_enabled: parsed.auto_cloud_sync_enabled !== false,
          auto_checkpoint_on_update: parsed.auto_checkpoint_on_update !== false,
          last_cloud_sync_at: parsed.last_cloud_sync_at,
          last_cloud_sync_by: parsed.last_cloud_sync_by,
          last_cloud_sync_counts: parsed.last_cloud_sync_counts,
        };
      }
    } catch {
      // fallback
    }
    return {
      auto_cloud_sync_enabled: true,
      auto_checkpoint_on_update: true,
    };
  },

  saveDataProtectionPrefs(patch: Partial<DataProtectionPrefs>): DataProtectionPrefs {
    const next: DataProtectionPrefs = {
      ...this.getDataProtectionPrefs(),
      ...patch,
    };
    localStorage.setItem(STORAGE_KEYS.DATA_PROTECTION_PREFS, JSON.stringify(next));
    return next;
  },

  exportVendorChamberBackup(vendor: User): string {
    const readArr = (key: string) => {
      try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };
    const readObj = (key: string, fallback: any) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    const payload = {
      exported_at: new Date().toISOString(),
      schema_version: APP_DATA_SCHEMA_VERSION,
      scope: 'vendor_chamber',
      vendor_id: vendor.id,
      vendor_code: vendor.vendor_code || '',
      vendor_name: vendor.full_name,
      data: {
        documents: this.getVendorDocuments(vendor.id),
        clients: this.getClientsForUser(vendor, { includeArchived: true }),
        waseeqa_register: readArr(STORAGE_KEYS.WASEEQA_REGISTER).filter(
          (r: any) => r?.vendor_id === vendor.id
        ),
        chamber_staff: readArr(STORAGE_KEYS.CHAMBER_STAFF).filter(
          (s: any) => s?.vendor_id === vendor.id
        ),
        vendor_snippets: readArr(STORAGE_KEYS.VENDOR_SNIPPETS).filter(
          (s: any) => s?.vendor_id === vendor.id
        ),
        template_requests: readArr(STORAGE_KEYS.TEMPLATE_REQUESTS).filter(
          (r: any) => r?.vendor_id === vendor.id
        ),
        serial_tracker: this.getSerialTrackers().find((t) => t.vendor_id === vendor.id) || null,
        print_settings: readObj(STORAGE_KEYS.PRINT_SETTINGS, DEFAULT_PRINT_SETTINGS),
        category_print_settings: readObj(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS, {}),
      },
    };
    return JSON.stringify(payload, null, 2);
  },

  importVendorChamberBackup(
    vendor: User,
    rawJson: string,
    mode: 'merge' | 'replace' = 'merge'
  ): {
    success: boolean;
    error?: string;
    restoredCounts?: Record<string, number>;
  } {
    if (!vendor || vendor.role !== 'vendor') {
      return { success: false, error: 'VENDOR_ACCOUNT_REQUIRED' };
    }
    if (!rawJson || rawJson.length > 20 * 1024 * 1024) {
      return { success: false, error: 'INVALID_BACKUP_SIZE' };
    }
    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return { success: false, error: 'INVALID_JSON_FORMAT' };
    }
    const payload = parsed?.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return { success: false, error: 'INVALID_BACKUP_STRUCTURE' };
    }

    const restoredCounts: Record<string, number> = {};
    const mergeVendorScopedArray = (storageKey: string, incomingRaw: any[], countKey: string) => {
      const normalized = incomingRaw
        .filter((x) => x && typeof x === 'object')
        .map((x) => ({
          ...x,
          vendor_id: x.owner_user_id !== undefined ? x.vendor_id : vendor.id,
          ...(x.owner_user_id !== undefined ? { owner_user_id: vendor.id } : {}),
        }));
      let allExisting: any[] = [];
      try {
        const raw = localStorage.getItem(storageKey);
        allExisting = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(allExisting)) allExisting = [];
      } catch {
        allExisting = [];
      }
      const isMine = (x: any) => x?.vendor_id === vendor.id || x?.owner_user_id === vendor.id;
      const others = allExisting.filter((x) => !isMine(x));
      const mine = allExisting.filter((x) => isMine(x));
      const nextMine = mode === 'merge' ? mergeRecordsById(mine, normalized) : normalized;
      localStorage.setItem(storageKey, JSON.stringify([...others, ...nextMine]));
      restoredCounts[countKey] = nextMine.length;
    };

    if (Array.isArray(payload.documents)) {
      mergeVendorScopedArray(STORAGE_KEYS.DOCUMENTS, payload.documents, 'documents');
    }
    if (Array.isArray(payload.clients)) {
      const normalizedClients = payload.clients
        .filter((x: any) => x && typeof x === 'object')
        .map((x: any) => ({
          ...x,
          owner_user_id: vendor.id,
          owner_role: 'vendor' as const,
        }));
      const allExistingClients = this.getRawAllClients();
      const others = allExistingClients.filter((c) => c.owner_user_id !== vendor.id);
      const mine = allExistingClients.filter((c) => c.owner_user_id === vendor.id);
      const nextMine =
        mode === 'merge' ? mergeRecordsById(mine, normalizedClients) : normalizedClients;
      this.saveRawAllClients([...others, ...nextMine]);
      restoredCounts.clients = nextMine.length;
    }
    if (Array.isArray(payload.waseeqa_register)) {
      mergeVendorScopedArray(STORAGE_KEYS.WASEEQA_REGISTER, payload.waseeqa_register, 'waseeqa_register');
    }
    if (Array.isArray(payload.chamber_staff)) {
      mergeVendorScopedArray(STORAGE_KEYS.CHAMBER_STAFF, payload.chamber_staff, 'chamber_staff');
    }
    if (Array.isArray(payload.vendor_snippets)) {
      mergeVendorScopedArray(STORAGE_KEYS.VENDOR_SNIPPETS, payload.vendor_snippets, 'vendor_snippets');
    }
    if (Array.isArray(payload.template_requests)) {
      mergeVendorScopedArray(STORAGE_KEYS.TEMPLATE_REQUESTS, payload.template_requests, 'template_requests');
    }

    if (payload.serial_tracker && typeof payload.serial_tracker === 'object') {
      const trackers = this.getSerialTrackers();
      const idx = trackers.findIndex((t) => t.vendor_id === vendor.id);
      const incSeq = Number(payload.serial_tracker.last_sequence || 0);
      if (idx >= 0) {
        if (mode === 'replace' || incSeq > trackers[idx].last_sequence) {
          trackers[idx] = { ...trackers[idx], ...payload.serial_tracker, vendor_id: vendor.id };
        }
      } else {
        trackers.push({ ...payload.serial_tracker, vendor_id: vendor.id });
      }
      localStorage.setItem(STORAGE_KEYS.SERIAL_TRACKERS, JSON.stringify(trackers));
    }

    if (payload.print_settings && typeof payload.print_settings === 'object') {
      localStorage.setItem(
        STORAGE_KEYS.PRINT_SETTINGS,
        JSON.stringify({ ...DEFAULT_PRINT_SETTINGS, ...payload.print_settings })
      );
    }

    return { success: true, restoredCounts };
  },

  exportWorkspaceShardsForCloud(user: User): Array<{
    shardKey: string;
    scope: 'admin_vault' | 'vendor_vault';
    recordCount: number;
    payload: Record<string, unknown>;
  }> {
    const MAX_SHARD_JSON_BYTES = 340_000;

    const estimateUtf8Bytes = (val: unknown): number => {
      try {
        const json = JSON.stringify(val);
        if (!json) return 0;
        if (typeof TextEncoder !== 'undefined') {
          return new TextEncoder().encode(json).length;
        }
        return json.length * 2;
      } catch {
        return 0;
      }
    };

    const trimHugeDataUris = (val: unknown, maxStrLen = 48_000, depth = 0): unknown => {
      if (depth > 8 || val === null || val === undefined) return val;
      if (typeof val === 'string') {
        if (val.length > maxStrLen && val.startsWith('data:')) {
          return '';
        }
        return val.length > 260_000 ? val.slice(0, 260_000) : val;
      }
      if (Array.isArray(val)) {
        return val.map((item) => trimHugeDataUris(item, maxStrLen, depth + 1));
      }
      if (typeof val === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          out[k] = trimHugeDataUris(v, maxStrLen, depth + 1);
        }
        return out;
      }
      return val;
    };

    const countRecordsInPayload = (obj: Record<string, unknown>): number => {
      let count = 0;
      for (const v of Object.values(obj)) {
        if (Array.isArray(v)) count += v.length;
      }
      return count;
    };

    const buildChunkShardKey = (baseKey: string, fieldKey: string, partIndex: number): string => {
      const cleanBase = baseKey.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 16);
      const cleanField = fieldKey.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 20);
      return `${cleanBase}_${cleanField}_p${partIndex}`.slice(0, 48);
    };

    const splitPayloadIntoSafeShards = (
      baseShardKey: string,
      scope: 'admin_vault' | 'vendor_vault',
      payload: Record<string, unknown>
    ): Array<{
      shardKey: string;
      scope: 'admin_vault' | 'vendor_vault';
      recordCount: number;
      payload: Record<string, unknown>;
    }> => {
      if (estimateUtf8Bytes(payload) <= MAX_SHARD_JSON_BYTES) {
        return [
          {
            shardKey: baseShardKey,
            scope,
            recordCount: countRecordsInPayload(payload),
            payload,
          },
        ];
      }

      const entries = Object.entries(payload).map(([k, v]) => ({
        key: k,
        value: v,
        bytes: estimateUtf8Bytes({ [k]: v }),
      }));
      // Pack smaller keys into the base shard first so the legacy base doc shrinks & stays valid
      entries.sort((a, b) => a.bytes - b.bytes);

      const basePayload: Record<string, unknown> = {};
      const overflowShards: Array<{
        shardKey: string;
        scope: 'admin_vault' | 'vendor_vault';
        recordCount: number;
        payload: Record<string, unknown>;
      }> = [];

      for (const entry of entries) {
        const candidate = { ...basePayload, [entry.key]: entry.value };
        if (estimateUtf8Bytes(candidate) <= MAX_SHARD_JSON_BYTES) {
          basePayload[entry.key] = entry.value;
          continue;
        }

        if (Array.isArray(entry.value)) {
          let chunk: unknown[] = [];
          let partIndex = 1;
          for (const rawItem of entry.value) {
            let safeItem = rawItem;
            if (estimateUtf8Bytes({ [entry.key]: [safeItem] }) > MAX_SHARD_JSON_BYTES) {
              safeItem = trimHugeDataUris(rawItem, 32_000);
            }
            const nextChunk = [...chunk, safeItem];
            if (chunk.length > 0 && estimateUtf8Bytes({ [entry.key]: nextChunk }) > MAX_SHARD_JSON_BYTES) {
              overflowShards.push({
                shardKey: buildChunkShardKey(baseShardKey, entry.key, partIndex),
                scope,
                recordCount: chunk.length,
                payload: { [entry.key]: chunk },
              });
              partIndex += 1;
              chunk = [safeItem];
            } else {
              chunk = nextChunk;
            }
          }
          if (chunk.length > 0) {
            overflowShards.push({
              shardKey: buildChunkShardKey(baseShardKey, entry.key, partIndex),
              scope,
              recordCount: chunk.length,
              payload: { [entry.key]: chunk },
            });
          }
        } else {
          let safeVal = entry.value;
          if (estimateUtf8Bytes({ [entry.key]: safeVal }) > MAX_SHARD_JSON_BYTES * 2) {
            safeVal = trimHugeDataUris(safeVal, 48_000);
          }
          overflowShards.push({
            shardKey: buildChunkShardKey(baseShardKey, entry.key, 1),
            scope,
            recordCount: 1,
            payload: { [entry.key]: safeVal },
          });
        }
      }

      if (Object.keys(basePayload).length === 0) {
        basePayload.__chunked_root = true;
      }

      return [
        {
          shardKey: baseShardKey,
          scope,
          recordCount: countRecordsInPayload(basePayload),
          payload: basePayload,
        },
        ...overflowShards,
      ];
    };

    const readArr = (key: string) => {
      try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };
    const readObj = (key: string, fallback: any) => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    };

    if (isAdminAccount(user)) {
      const catalogPayload = {
        categories: this.getCategories(),
        subcategories: this.getSubcategories(),
        templates: this.getLegalTemplates(),
        template_versions: this.getTemplateVersions(),
        pre_built_forms: this.getPreBuiltForms(),
        clauses: this.getClauses(),
        deleted_default_clauses: readArr(STORAGE_KEYS.DELETED_DEFAULT_CLAUSES),
        dynamic_variables: this.getDynamicVariables(),
        banners: this.getBanners(),
        links: this.getImportantLinks(),
        website_content: this.getWebsiteContent(),
      };
      const operationsPayload = {
        users: this.getUsers(),
        packages: this.getPackages(),
        subscriptions: this.getVendorSubscriptions(),
        payments: this.getVendorPayments(),
        renewal_requests: this.getRenewalRequests(),
        status_history: this.getVendorStatusHistory(),
        notifications: this.getAllNotifications(),
        serial_trackers: this.getSerialTrackers(),
        normal_transactions: this.getNormalUserTransactions(),
        settings: this.getSettings(),
      };
      const chamberPayload = {
        waseeqa_register: readArr(STORAGE_KEYS.WASEEQA_REGISTER),
        chamber_staff: readArr(STORAGE_KEYS.CHAMBER_STAFF),
        vendor_snippets: readArr(STORAGE_KEYS.VENDOR_SNIPPETS),
        template_requests: readArr(STORAGE_KEYS.TEMPLATE_REQUESTS),
        print_settings: readObj(STORAGE_KEYS.PRINT_SETTINGS, DEFAULT_PRINT_SETTINGS),
        category_print_settings: readObj(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS, {}),
      };
      return [
        ...splitPayloadIntoSafeShards('catalog', 'admin_vault', catalogPayload),
        ...splitPayloadIntoSafeShards('operations', 'admin_vault', operationsPayload),
        ...splitPayloadIntoSafeShards('chamber', 'admin_vault', chamberPayload),
      ];
    }

    const myWaseeqa = readArr(STORAGE_KEYS.WASEEQA_REGISTER).filter((r: any) => r?.vendor_id === user.id);
    const myStaff = readArr(STORAGE_KEYS.CHAMBER_STAFF).filter((s: any) => s?.vendor_id === user.id);
    const mySnippets = readArr(STORAGE_KEYS.VENDOR_SNIPPETS).filter((s: any) => s?.vendor_id === user.id);
    const myRequests = readArr(STORAGE_KEYS.TEMPLATE_REQUESTS).filter((r: any) => r?.vendor_id === user.id);
    const myTracker = this.getSerialTrackers().find((t) => t.vendor_id === user.id) || null;
    const vendorPayload = {
      vendor_id: user.id,
      waseeqa_register: myWaseeqa,
      chamber_staff: myStaff,
      vendor_snippets: mySnippets,
      template_requests: myRequests,
      serial_tracker: myTracker,
      print_settings: readObj(STORAGE_KEYS.PRINT_SETTINGS, DEFAULT_PRINT_SETTINGS),
      category_print_settings: readObj(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS, {}),
    };
    return splitPayloadIntoSafeShards('vendor_chamber', 'vendor_vault', vendorPayload);
  },

  mergeWorkspaceShardsFromCloud(
    shards: Array<{ shardKey: string; scope: string; payload: Record<string, any> }>,
    currentLocalUser?: User | null
  ): { mergedSections: number; mergedRecords: number } {
    if (!Array.isArray(shards) || shards.length === 0) {
      return { mergedSections: 0, mergedRecords: 0 };
    }
    PersistentVault.setHydratingFlag(true);
    let mergedSections = 0;
    let mergedRecords = 0;
    try {
      const mergeArrayKey = (storageKey: string, incoming: unknown, markAdmin = false) => {
        if (!Array.isArray(incoming) || incoming.length === 0) return;
        let items = incoming as any[];
        if (markAdmin) {
          items = items.map((x) => (x && typeof x === 'object' ? { ...x, created_by_admin: true } : x));
        }
        let localArr: any[] = [];
        try {
          const raw = localStorage.getItem(storageKey);
          localArr = raw ? JSON.parse(raw) : [];
          if (!Array.isArray(localArr)) localArr = [];
        } catch {
          localArr = [];
        }
        const merged = mergeRecordsById(localArr, items);
        localStorage.setItem(storageKey, JSON.stringify(merged));
        mergedSections += 1;
        mergedRecords += Math.max(0, merged.length - localArr.length);
      };

      for (const shard of shards) {
        const p = shard?.payload;
        if (!p || typeof p !== 'object') continue;

        if (shard.scope === 'admin_vault') {
          // Catalog fields (supports monolithic 'catalog' and chunked 'catalog_*_pN' shards)
          mergeArrayKey(STORAGE_KEYS.CATEGORIES, p.categories, true);
          mergeArrayKey(STORAGE_KEYS.SUBCATEGORIES, p.subcategories, true);
          mergeArrayKey(STORAGE_KEYS.TEMPLATES, p.templates, true);
          mergeArrayKey(STORAGE_KEYS.TEMPLATE_VERSIONS, p.template_versions, true);
          mergeArrayKey(STORAGE_KEYS.PRE_BUILT_FORMS, p.pre_built_forms);
          mergeArrayKey(STORAGE_KEYS.CLAUSES, p.clauses);
          mergeArrayKey(STORAGE_KEYS.DYNAMIC_VARIABLES, p.dynamic_variables);
          mergeArrayKey(STORAGE_KEYS.BANNERS, p.banners);
          mergeArrayKey(STORAGE_KEYS.LINKS, p.links);
          if (Array.isArray(p.deleted_default_clauses)) {
            const curDel = this.getDeletedDefaultClauseIds();
            const combined = Array.from(new Set([...curDel, ...p.deleted_default_clauses]));
            localStorage.setItem(STORAGE_KEYS.DELETED_DEFAULT_CLAUSES, JSON.stringify(combined));
          }
          if (p.website_content && typeof p.website_content === 'object') {
            localStorage.setItem(STORAGE_KEYS.WEBSITE_CONTENT, JSON.stringify(p.website_content));
            mergedSections += 1;
          }

          // Operations fields (supports monolithic 'operations' and chunked 'operations_*_pN' shards)
          mergeArrayKey(STORAGE_KEYS.USERS, p.users);
          mergeArrayKey(STORAGE_KEYS.PACKAGES, p.packages);
          mergeArrayKey(STORAGE_KEYS.SUBSCRIPTIONS, p.subscriptions);
          mergeArrayKey(STORAGE_KEYS.PAYMENTS, p.payments);
          mergeArrayKey(STORAGE_KEYS.RENEWAL_REQUESTS, p.renewal_requests);
          mergeArrayKey(STORAGE_KEYS.STATUS_HISTORY, p.status_history);
          mergeArrayKey(STORAGE_KEYS.NOTIFICATIONS, p.notifications);
          mergeArrayKey(STORAGE_KEYS.NORMAL_TRANSACTIONS, p.normal_transactions);
          if (Array.isArray(p.serial_trackers) && p.serial_trackers.length > 0) {
            const map = new Map<string, VendorSerialTracker>();
            this.getSerialTrackers().forEach((t) => map.set(t.vendor_id, t));
            (p.serial_trackers as VendorSerialTracker[]).forEach((t) => {
              if (!t?.vendor_id) return;
              const ex = map.get(t.vendor_id);
              if (!ex || t.last_sequence > ex.last_sequence) {
                map.set(t.vendor_id, t);
              }
            });
            localStorage.setItem(STORAGE_KEYS.SERIAL_TRACKERS, JSON.stringify(Array.from(map.values())));
            mergedSections += 1;
          }
          if (p.settings && typeof p.settings === 'object') {
            this.mergeCloudPortalConfig('settings', p.settings);
            mergedSections += 1;
          }

          // Chamber fields (supports monolithic 'chamber' and chunked 'chamber_*_pN' shards)
          mergeArrayKey(STORAGE_KEYS.WASEEQA_REGISTER, p.waseeqa_register);
          mergeArrayKey(STORAGE_KEYS.CHAMBER_STAFF, p.chamber_staff);
          mergeArrayKey(STORAGE_KEYS.VENDOR_SNIPPETS, p.vendor_snippets);
          mergeArrayKey(STORAGE_KEYS.TEMPLATE_REQUESTS, p.template_requests);
          if (p.print_settings && typeof p.print_settings === 'object') {
            localStorage.setItem(
              STORAGE_KEYS.PRINT_SETTINGS,
              JSON.stringify({ ...DEFAULT_PRINT_SETTINGS, ...p.print_settings })
            );
          }
          if (p.category_print_settings && typeof p.category_print_settings === 'object') {
            const curCat = (() => {
              try {
                return JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS) || '{}');
              } catch {
                return {};
              }
            })();
            localStorage.setItem(
              STORAGE_KEYS.CATEGORY_PRINT_SETTINGS,
              JSON.stringify({ ...curCat, ...p.category_print_settings })
            );
          }
        } else if (shard.scope === 'vendor_vault') {
          const targetVendorId = currentLocalUser?.id || String(p.vendor_id || '');
          const mergeVendorArr = (storageKey: string, incoming: unknown) => {
            if (!Array.isArray(incoming) || incoming.length === 0) return;
            const scoped = incoming.map((x: any) => ({
              ...x,
              vendor_id: targetVendorId || x.vendor_id,
            }));
            mergeArrayKey(storageKey, scoped);
          };
          mergeVendorArr(STORAGE_KEYS.WASEEQA_REGISTER, p.waseeqa_register);
          mergeVendorArr(STORAGE_KEYS.CHAMBER_STAFF, p.chamber_staff);
          mergeVendorArr(STORAGE_KEYS.VENDOR_SNIPPETS, p.vendor_snippets);
          mergeVendorArr(STORAGE_KEYS.TEMPLATE_REQUESTS, p.template_requests);
          if (p.serial_tracker && typeof p.serial_tracker === 'object') {
            const trackers = this.getSerialTrackers();
            const vid = targetVendorId || String(p.serial_tracker.vendor_id || '');
            if (vid) {
              const idx = trackers.findIndex((t) => t.vendor_id === vid);
              const seq = Number(p.serial_tracker.last_sequence || 0);
              if (idx >= 0) {
                if (seq > trackers[idx].last_sequence) {
                  trackers[idx] = { ...trackers[idx], ...p.serial_tracker, vendor_id: vid };
                }
              } else {
                trackers.push({ ...p.serial_tracker, vendor_id: vid });
              }
              localStorage.setItem(STORAGE_KEYS.SERIAL_TRACKERS, JSON.stringify(trackers));
            }
          }
          if (p.print_settings && typeof p.print_settings === 'object') {
            localStorage.setItem(
              STORAGE_KEYS.PRINT_SETTINGS,
              JSON.stringify({ ...DEFAULT_PRINT_SETTINGS, ...p.print_settings })
            );
          }
          if (p.category_print_settings && typeof p.category_print_settings === 'object') {
            const curCat = (() => {
              try {
                return JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORY_PRINT_SETTINGS) || '{}');
              } catch {
                return {};
              }
            })();
            localStorage.setItem(
              STORAGE_KEYS.CATEGORY_PRINT_SETTINGS,
              JSON.stringify({ ...curCat, ...p.category_print_settings })
            );
          }
        }
      }

      this.reconcileNineMainCategoriesCatalog({ forceRefresh: false, updatePackages: true });
      localStorage.setItem(STORAGE_KEYS.PURGED_AUTO_CATALOG_V1, '1');
      localStorage.setItem(STORAGE_KEYS.CONSOLIDATED_9_CATEGORIES_V8, '1');
      if (mergedSections > 0 && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('mae:categories-updated'));
        window.dispatchEvent(new Event('mae:clauses-updated'));
      }
      return { mergedSections, mergedRecords };
    } finally {
      PersistentVault.setHydratingFlag(false);
    }
  },
};



