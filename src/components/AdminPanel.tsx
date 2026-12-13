import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  User,
  PortalSettings,
  Package,
  AdminActivityLog,
  AdminModuleKey,
  PackageTierType,
  DurationType,
  PaymentMethod,
  PaymentStatus,
  VendorStatus,
  PackageStatus,
  Category,
} from '../types';
import { BUILTIN_ICON_PICTURES, compressIconPictureFile } from '../utils/iconImage';
import {
  StorageService,
  parsePricePkr,
  formatPricePkr,
  getDurationDaysForType,
  todayIsoDate,
  hasAdminModulePermission,
  getEffectiveAdminRole,
  getCategoryAuthorities,
  ALL_ADMIN_MODULES,
  OWNER_ACCOUNT_IDS,
  OwnerAccountSlot,
} from '../services/storage';
import {
  renderCategoryIcon,
  getCategoryImageUrl,
  AVAILABLE_ICONS,
  CATEGORY_ACCENTS,
  CategoryAccent,
} from '../utils/categoryIcons';
import { WebsiteContentManagement } from './admin/WebsiteContentManagement';
import { AdminReportsDashboard } from './admin/AdminReportsDashboard';
import { PackageAssignRenewModal } from './admin/PackageAssignRenewModal';
import { VendorProfileModal } from './admin/VendorProfileModal';
import { UserProfilePrintModal } from './UserProfilePrintModal';
import { AdminSubscriptionsTab } from './admin/AdminSubscriptionsTab';
import { AdminDashboardHome, AdminDashboardTarget } from './admin/AdminDashboardHome';
import { AdminDeedManagement } from './admin/AdminDeedManagement';
import { AdminFinanceTab } from './admin/AdminFinanceTab';
import { AdminUsersTab } from './admin/AdminUsersTab';
import { AdminSettingsTab, type SettingsSection } from './admin/AdminSettingsTab';
import { AdminAnnouncementsTab } from './admin/AdminAnnouncementsTab';
import { AdminGlobalDocumentSearch } from './admin/AdminGlobalDocumentSearch';
import { AdminTemplateSearchModal } from './admin/AdminTemplateSearchModal';
import { AdminComplaintsPanel } from './admin/AdminComplaintsPanel';
import { ClientManagementPanel } from './ClientManagementPanel';
import { QrPrintDashboardPanel } from './qrprint/QrPrintDashboardPanel';
import { UnifiedDashboardShell, type UnifiedNavGroup } from './UnifiedDashboardShell';
import {
  VENDOR_VERIFICATION_STATUS_META,
  getEffectiveVerificationStatus,
} from '../constants/vendorCompliance';
import {
  Shield,
  ShieldAlert,
  BadgeCheck,
  Settings,
  Users,
  QrCode,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Home,
  Save,
  Search,
  Activity,
  PackageCheck,
  Edit,
  UserX,
  UserPlus,
  Plus,
  Archive,
  Eye,
  Layers,
  Globe,
  BarChart3,
  RefreshCw,
  CreditCard,
  Database,
  ToggleLeft,
  ToggleRight,
  LayoutDashboard,
  FileText,
  X,
  Copy,
  Lock,
  BookUser,
  FolderPlus,
  ChevronDown,
  ChevronUp,
  Upload,
  Printer,
  Trash2,
  Megaphone,
} from 'lucide-react';

interface AdminPanelProps {
  currentUser: User;
  settings: PortalSettings;
  onUpdateSettings: (newSettings: PortalSettings) => void;
  onDataMutated?: () => void;
  lang: 'ur' | 'en';
  onBack?: () => void;
  registerBackHandler?: (handler: (() => boolean) | null, canStepBack?: boolean) => void;
  onExitToHome: () => void;
  externalNavRequest?: {
    section: AdminModuleKey;
    vendorStatusFilter?: 'all' | VendorStatus;
    packageSubTab?: 'plans' | 'subscriptions';
    subsInitialSubTab?: 'renewals' | 'payments' | 'expiry' | 'email';
    nonce: number;
  } | null;
  ownerWorkspaceUnlocked?: boolean;
  onSwitchOwnerRole?: (slot: OwnerAccountSlot) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  currentUser,
  settings,
  onUpdateSettings,
  onDataMutated,
  lang,
  onBack,
  registerBackHandler,
  onExitToHome,
  externalNavRequest,
  ownerWorkspaceUnlocked = false,
  onSwitchOwnerRole,
}) => {
  const isUrdu = lang === 'ur';
  const effectiveRole = getEffectiveAdminRole(currentUser);

  const firstPermittedSection =
    ALL_ADMIN_MODULES.find((m) => hasAdminModulePermission(currentUser, m, 'read')) || 'dashboard';

  const [activeSection, setActiveSection] = useState<AdminModuleKey>(firstPermittedSection);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [templateSearchOpen, setTemplateSearchOpen] = useState(false);
  const [deedTemplateFocus, setDeedTemplateFocus] = useState<{
    search?: string;
    editTemplateId?: string;
    nonce: number;
  } | null>(null);
  const [requestedSettingsSection, setRequestedSettingsSection] = useState<{
    section: SettingsSection;
    nonce: number;
  } | null>(null);

  const canReadDeeds = hasAdminModulePermission(currentUser, 'deeds', 'read');

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 't' && canReadDeeds) {
        e.preventDefault();
        setTemplateSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [canReadDeeds]);

  // Subtab & drill-down filter state (wired from Dashboard 16 KPI clicks)
  const [packageSubTab, setPackageSubTab] = useState<'plans' | 'subscriptions'>('plans');
  const [subsInitialSubTab, setSubsInitialSubTab] = useState<'renewals' | 'payments' | 'expiry' | 'email'>('renewals');
  const [deedInitialSubTab, setDeedInitialSubTab] = useState<'move_files' | 'property_agreements' | 'vehicle_agreements' | 'bank_business_agreements' | 'manual_studio' | 'categories' | 'prebuilt_forms' | 'templates' | 'clauses' | 'documents' | 'template_requests'>('move_files');
  const [deedInitialFilter, setDeedInitialFilter] = useState<'all' | 'published' | 'drafts'>('all');
  const [financeInitialSubTab, setFinanceInitialSubTab] = useState<'ledger' | 'packages' | 'monthly' | 'vendor_ledger'>('ledger');
  const [financeInitialStatus, setFinanceInitialStatus] = useState<'all' | PaymentStatus>('all');
  const [showArchivedPackages, setShowArchivedPackages] = useState(false);

  // Step-by-step Admin Navigation History Stack
  const [adminHistory, setAdminHistory] = useState<
    Array<{
      section: AdminModuleKey;
      deedSubTab: 'move_files' | 'property_agreements' | 'vehicle_agreements' | 'bank_business_agreements' | 'manual_studio' | 'categories' | 'prebuilt_forms' | 'templates' | 'clauses' | 'documents' | 'template_requests';
      packageSubTab: 'plans' | 'subscriptions';
      subsSubTab: 'renewals' | 'payments' | 'expiry' | 'email';
      vendorFilter: 'all' | VendorStatus | 'normal';
    }>
  >([]);

  // Ensure activeSection remains valid if currentUser role switches
  useEffect(() => {
    if (!hasAdminModulePermission(currentUser, activeSection, 'read')) {
      setActiveSection(firstPermittedSection);
    }
  }, [currentUser.id, currentUser.admin_role]);

  useEffect(() => {
    if (!externalNavRequest) return;
    if (hasAdminModulePermission(currentUser, externalNavRequest.section, 'read')) {
      setActiveSection(externalNavRequest.section);
    }
    if (externalNavRequest.vendorStatusFilter) {
      setVendorFilter(externalNavRequest.vendorStatusFilter);
    }
    if (externalNavRequest.packageSubTab) {
      setPackageSubTab(externalNavRequest.packageSubTab);
    }
    if (externalNavRequest.subsInitialSubTab) {
      setSubsInitialSubTab(externalNavRequest.subsInitialSubTab);
    }
  }, [externalNavRequest?.nonce]);

  const canWriteActive = hasAdminModulePermission(currentUser, activeSection, 'write');
  const canQuickCreateCategory =
    hasAdminModulePermission(currentUser, 'deeds', 'write') && getCategoryAuthorities(currentUser).can_create;

  // Top-Bar Ultra-Simple Quick Category Creator State
  const [quickCatModalOpen, setQuickCatModalOpen] = useState(false);
  const [quickCatName, setQuickCatName] = useState('');
  const [quickCatNameUr, setQuickCatNameUr] = useState('');
  const [quickCatDesc, setQuickCatDesc] = useState('');
  const [quickCatIcon, setQuickCatIcon] = useState('FileText');
  const [quickCatIconImage, setQuickCatIconImage] = useState('');
  const [quickCatAccent, setQuickCatAccent] = useState<CategoryAccent>('amber');
  const quickCatPicInputRef = useRef<HTMLInputElement>(null);
  const [quickCatStarterSub, setQuickCatStarterSub] = useState('');
  const [quickCatGuests, setQuickCatGuests] = useState(false);
  const [quickCatNormal, setQuickCatNormal] = useState(true);
  const [quickCatVendors, setQuickCatVendors] = useState(true);
  const [quickCatShowMore, setQuickCatShowMore] = useState(false);
  const [quickCatError, setQuickCatError] = useState('');
  const [quickCatToast, setQuickCatToast] = useState<string | null>(null);

  // Core refreshed data state
  const [users, setUsers] = useState<User[]>(StorageService.getUsers());
  const [packages, setPackages] = useState<Package[]>(StorageService.getPackages());
  const [categories, setCategories] = useState(StorageService.getCategories());
  const [subcategories, setSubcategories] = useState(StorageService.getSubcategories());
  const [logs, setLogs] = useState<AdminActivityLog[]>(StorageService.getAdminLogs());

  // Vendor Management Filters
  const [vendorFilter, setVendorFilter] = useState<'all' | VendorStatus | 'normal'>('all');
  const [showComplaintsPanel, setShowComplaintsPanel] = useState(false);
  const [packageStatusFilter, setPackageStatusFilter] = useState<'all' | PackageStatus>('all');
  const [packageIdFilter, setPackageIdFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Vendor & Normal User Modals
  const [vendorToEdit, setVendorToEdit] = useState<User | null>(null);
  const [vendorToReject, setVendorToReject] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [userStatusConfirm, setUserStatusConfirm] = useState<{
    user: User;
    nextStatus: VendorStatus;
  } | null>(null);
  const [packageToDelete, setPackageToDelete] = useState<Package | null>(null);
  const [userActionNotice, setUserActionNotice] = useState<string | null>(null);
  const [vendorProfileId, setVendorProfileId] = useState<string | null>(null);
  const [printProfileUser, setPrintProfileUser] = useState<User | null>(null);
  const [rejectReason, setRejectReason] = useState('Documentation verification incomplete or business credentials unverified.');

  const [assignRenewModal, setAssignRenewModal] = useState<{
    isOpen: boolean;
    mode: 'approve_assign' | 'assign' | 'renew';
    vendor: User | null;
  }>({ isOpen: false, mode: 'assign', vendor: null });

  // Admin Create Vendor / Normal User Modal
  const [isCreateVendorOpen, setIsCreateVendorOpen] = useState(false);
  const [cvAccountRole, setCvAccountRole] = useState<'vendor' | 'normal'>('vendor');
  const [cvFullName, setCvFullName] = useState('');
  const [cvEmail, setCvEmail] = useState('');
  const [cvMobile, setCvMobile] = useState('');
  const [cvBusiness, setCvBusiness] = useState('');
  const [cvAddress, setCvAddress] = useState('');
  const [cvCity, setCvCity] = useState('');
  const [cvStatus, setCvStatus] = useState<'active' | 'pending'>('active');
  const [cvPackageId, setCvPackageId] = useState<string>('pkg-standard');
  const [cvStartDate, setCvStartDate] = useState<string>(todayIsoDate());
  const [cvDurationType, setCvDurationType] = useState<DurationType>('monthly');
  const [cvDiscount, setCvDiscount] = useState<number>(0);
  const [cvPaidAmount, setCvPaidAmount] = useState<number>(0);
  const [cvPayStatus, setCvPayStatus] = useState<PaymentStatus>('Pending');
  const [cvPayMethod, setCvPayMethod] = useState<PaymentMethod>('Cash');
  const [cvNotes, setCvNotes] = useState('');
  const [cvError, setCvError] = useState('');

  // Package Modal State
  const [packageToEdit, setPackageToEdit] = useState<Package | null>(null);
  const [isCreatingPackage, setIsCreatingPackage] = useState(false);
  const [pkgName, setPkgName] = useState('');
  const [pkgNameUr, setPkgNameUr] = useState('');
  const [pkgTier, setPkgTier] = useState<PackageTierType>('standard');
  const [pkgDurationType, setPkgDurationType] = useState<DurationType>('monthly');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgDescUr, setPkgDescUr] = useState('');
  const [pkgDuration, setPkgDuration] = useState(30);
  const [pkgDocs, setPkgDocs] = useState(50);
  const [pkgPriceAmount, setPkgPriceAmount] = useState(5000);
  const [pkgStartDate, setPkgStartDate] = useState('');
  const [pkgEndDate, setPkgEndDate] = useState('');
  const [pkgActive, setPkgActive] = useState(true);
  const [pkgAllowPdf, setPkgAllowPdf] = useState(true);
  const [pkgAllowPrint, setPkgAllowPrint] = useState(true);
  const [pkgAllowSaved, setPkgAllowSaved] = useState(true);
  const [pkgAllowExport, setPkgAllowExport] = useState(true);
  const [pkgAllowClause, setPkgAllowClause] = useState(true);
  const [pkgFeatures, setPkgFeatures] = useState('');

  // Package Permissions Matrix Modal
  const [packageForPermissions, setPackageForPermissions] = useState<Package | null>(null);
  const [permAllowedCatIds, setPermAllowedCatIds] = useState<string[]>([]);
  const [permAllowedSubIds, setPermAllowedSubIds] = useState<string[]>([]);
  const [permAllowedTemplateIds, setPermAllowedTemplateIds] = useState<string[]>([]);
  const [permAllowPdf, setPermAllowPdf] = useState(true);
  const [permAllowPrint, setPermAllowPrint] = useState(true);
  const [permAllowSaved, setPermAllowSaved] = useState(true);
  const [permAllowExport, setPermAllowExport] = useState(true);
  const [permAllowClause, setPermAllowClause] = useState(true);
  const [permSuccessMessage, setPermSuccessMessage] = useState(false);

  const refreshAll = () => {
    StorageService.syncExpiriesAndNotifications();
    setUsers(StorageService.getUsers());
    setPackages(StorageService.getPackages());
    setCategories(StorageService.getCategories());
    setSubcategories(StorageService.getSubcategories());
    setLogs(StorageService.getAdminLogs());
    if (onDataMutated) onDataMutated();
  };

  const pushAdminHistory = useCallback(() => {
    setAdminHistory((prev) => {
      const snap = {
        section: activeSection,
        deedSubTab: deedInitialSubTab,
        packageSubTab,
        subsSubTab: subsInitialSubTab,
        vendorFilter,
      };
      const last = prev[prev.length - 1];
      if (
        last &&
        last.section === snap.section &&
        last.deedSubTab === snap.deedSubTab &&
        last.packageSubTab === snap.packageSubTab &&
        last.subsSubTab === snap.subsSubTab &&
        last.vendorFilter === snap.vendorFilter
      ) {
        return prev;
      }
      return [...prev.slice(-24), snap];
    });
  }, [activeSection, deedInitialSubTab, packageSubTab, subsInitialSubTab, vendorFilter]);

  const handleAdminStepBack = useCallback((): boolean => {
    if (adminHistory.length > 0) {
      const prev = adminHistory[adminHistory.length - 1];
      setAdminHistory((stack) => stack.slice(0, -1));
      setActiveSection(prev.section);
      setDeedInitialSubTab(prev.deedSubTab);
      setPackageSubTab(prev.packageSubTab);
      setSubsInitialSubTab(prev.subsSubTab);
      setVendorFilter(prev.vendorFilter);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    if (activeSection !== firstPermittedSection) {
      setActiveSection(firstPermittedSection);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    return false;
  }, [adminHistory, activeSection, firstPermittedSection]);

  useEffect(() => {
    if (!registerBackHandler) return;
    registerBackHandler(handleAdminStepBack, adminHistory.length > 0 || activeSection !== firstPermittedSection);
    return () => registerBackHandler(null, false);
  }, [registerBackHandler, handleAdminStepBack, adminHistory.length, activeSection, firstPermittedSection]);

  // Dashboard KPI drill-down router
  const handleDashboardTarget = (target: AdminDashboardTarget) => {
    if (!hasAdminModulePermission(currentUser, target.section, 'read')) return;
    pushAdminHistory();
    if (target.vendorFilter) setVendorFilter(target.vendorFilter);
    if (target.packageSubTab) setPackageSubTab(target.packageSubTab);
    if (target.subsSubTab) setSubsInitialSubTab(target.subsSubTab);
    if (target.deedSubTab) setDeedInitialSubTab(target.deedSubTab);
    if (target.deedStatusFilter) setDeedInitialFilter(target.deedStatusFilter);
    if (target.financeSubTab) setFinanceInitialSubTab(target.financeSubTab);
    if (target.financeStatusFilter) setFinanceInitialStatus(target.financeStatusFilter);
    setActiveSection(target.section);
  };

  const openQuickCategoryModal = () => {
    if (!canQuickCreateCategory) return;
    setQuickCatName('');
    setQuickCatNameUr('');
    setQuickCatDesc('');
    setQuickCatIcon('FileText');
    setQuickCatIconImage('');
    setQuickCatAccent('amber');
    setQuickCatStarterSub('');
    setQuickCatGuests(false);
    setQuickCatNormal(true);
    setQuickCatVendors(true);
    setQuickCatShowMore(false);
    setQuickCatError('');
    setQuickCatModalOpen(true);
  };

  const handleQuickCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canQuickCreateCategory) return;
    const cleanName = quickCatName.trim();
    const cleanNameUr = quickCatNameUr.trim();
    if (!cleanName && !cleanNameUr) {
      setQuickCatError(isUrdu ? 'براہ کرم کیٹیگری کا نام لکھیں۔' : 'Please enter a category name.');
      return;
    }

    const resolvedName = cleanName || cleanNameUr;
    const resolvedNameUr = cleanNameUr || resolvedName;
    const currentCats = StorageService.getCategories();
    const nextOrder =
      currentCats.length > 0 ? Math.max(...currentCats.map((c) => c.sort_order || 0)) + 1 : 1;

    const resolvedVisualUrl = quickCatIconImage.trim() || undefined;
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: resolvedName,
      name_ur: resolvedNameUr,
      description: quickCatDesc.trim(),
      description_ur: quickCatDesc.trim(),
      icon: quickCatIcon || 'FileText',
      icon_image: resolvedVisualUrl,
      image_url: resolvedVisualUrl,
      icon_url: resolvedVisualUrl,
      accent_color: quickCatAccent || 'amber',
      sort_order: nextOrder,
      is_active: true,
      created_by_admin: true,
      shared_with_guests: false,
      shared_with_normal_users: quickCatNormal,
      shared_with_vendors: quickCatVendors,
    };

    const res = StorageService.saveCategory(newCat, currentUser);
    if (!res.success) {
      setQuickCatError(res.error || 'Could not create category.');
      return;
    }

    const starterSub = quickCatStarterSub.trim();
    if (starterSub) {
      StorageService.saveSubcategory(
        {
          id: `sub-${Date.now()}`,
          category_id: res.category.id,
          name: starterSub,
          name_ur: starterSub,
          description: '',
          description_ur: '',
          icon: quickCatIcon || 'FileText',
          sort_order: 1,
          is_active: true,
          created_by_admin: true,
          shared_with_guests: false,
          shared_with_normal_users: quickCatNormal,
          shared_with_vendors: quickCatVendors,
        },
        currentUser.full_name || 'Super Admin'
      );
    }

    setQuickCatModalOpen(false);
    refreshAll();
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('mae:categories-updated'));
    }
    setQuickCatToast(
      isUrdu
        ? `نئی کیٹیگری "${resolvedNameUr}" کامیابی سے بن گئی۔`
        : `Category "${resolvedName}" created.`
    );
    setTimeout(() => {
      setQuickCatToast((prev) =>
        prev && prev.includes(isUrdu ? resolvedNameUr : resolvedName) ? null : prev
      );
    }, 5000);
  };

  // Vendor & Normal User Handlers
  const handleCreateVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteActive) return;
    setCvError('');
    const durDays = getDurationDaysForType(cvDurationType);
    const res =
      cvAccountRole === 'normal'
        ? StorageService.adminCreateNormalUser(
            {
              full_name: cvFullName,
              email: cvEmail,
              mobile: cvMobile,
              business_name: cvBusiness || cvFullName,
              address: cvAddress,
              city: cvCity,
              status: cvStatus === 'active' ? 'active' : 'deactivated',
              admin_notes: cvNotes,
            },
            currentUser
          )
        : StorageService.adminCreateVendor(
            {
              full_name: cvFullName,
              email: cvEmail,
              mobile: cvMobile,
              business_name: cvBusiness,
              address: cvAddress,
              city: cvCity,
              status: cvStatus,
              package_id: cvPackageId || undefined,
              start_date: cvStartDate,
              duration_type: cvDurationType,
              duration_days: durDays,
              discount_amount: cvDiscount,
              paid_amount: cvPaidAmount,
              payment_status: cvPayStatus,
              payment_method: cvPayMethod,
              admin_notes: cvNotes,
            },
            currentUser
          );
    if (!res.success) {
      setCvError(
        res.error === 'EMAIL_ALREADY_EXISTS'
          ? isUrdu
            ? 'یہ ای میل پہلے سے رجسٹرڈ ہے۔'
            : 'Email address already exists.'
          : res.error === 'MOBILE_ALREADY_EXISTS'
          ? isUrdu
            ? 'یہ موبائل نمبر پہلے سے رجسٹرڈ ہے۔'
            : 'Mobile number already exists.'
          : 'Failed to create user.'
      );
      return;
    }
    setIsCreateVendorOpen(false);
    setCvFullName('');
    setCvEmail('');
    setCvMobile('');
    setCvBusiness('');
    setCvAddress('');
    setCvCity('');
    setCvNotes('');
    setCvDiscount(0);
    setCvPaidAmount(0);
    setCvPayStatus('Pending');
    setUserActionNotice(
      cvAccountRole === 'normal'
        ? isUrdu
          ? 'نیا نارمل یوزر کامیابی سے شامل کر دیا گیا۔'
          : 'Normal User account created successfully.'
        : isUrdu
        ? 'نیا وینڈر اکاؤنٹ کامیابی سے شامل کر دیا گیا۔'
        : 'Vendor account created successfully.'
    );
    setTimeout(() => setUserActionNotice(null), 3500);
    refreshAll();
  };

  const handleConfirmReject = () => {
    if (!vendorToReject || !canWriteActive) return;
    StorageService.changeVendorAccountStatus(
      vendorToReject.id,
      'rejected',
      rejectReason,
      currentUser.full_name,
      currentUser.id
    );
    setVendorToReject(null);
    refreshAll();
  };

  const handleSaveVendorEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorToEdit || !canWriteActive) return;
    setCvError('');
    const res = StorageService.updateVendorDetails(
      vendorToEdit.id,
      {
        full_name: vendorToEdit.full_name,
        email: vendorToEdit.email,
        mobile: vendorToEdit.mobile,
        role: vendorToEdit.role,
        business_name: vendorToEdit.business_name,
        address: vendorToEdit.address,
        city: vendorToEdit.city,
        status: vendorToEdit.status,
        is_active: vendorToEdit.status === 'active',
        package_id: vendorToEdit.package_id,
        package_name: vendorToEdit.package_name,
        package_start_date: vendorToEdit.package_start_date,
        package_expiry_date: vendorToEdit.package_expiry_date,
        max_documents: vendorToEdit.max_documents,
        used_documents: vendorToEdit.used_documents,
        admin_notes: vendorToEdit.admin_notes,
        vendor_role: vendorToEdit.vendor_role,
      },
      currentUser.full_name
    );
    if (!res.success) {
      setCvError(res.error || 'Failed to update user account');
      return;
    }
    setVendorToEdit(null);
    refreshAll();
  };

  // Package Handlers
  const openCreatePackageModal = () => {
    setPackageToEdit(null);
    setPkgName('');
    setPkgNameUr('');
    setPkgTier('custom');
    setPkgDurationType('monthly');
    setPkgDesc('');
    setPkgDescUr('');
    setPkgDuration(30);
    setPkgDocs(50);
    setPkgPriceAmount(5000);
    setPkgStartDate('');
    setPkgEndDate('');
    setPkgActive(true);
    setPkgAllowPdf(true);
    setPkgAllowPrint(true);
    setPkgAllowSaved(true);
    setPkgAllowExport(true);
    setPkgAllowClause(true);
    setPkgFeatures('Full Legal Documents Access\nVendor-Wise Serial Logic\nA4 & Stamp Paper Printing');
    setIsCreatingPackage(true);
  };

  const openEditPackageModal = (p: Package) => {
    setPackageToEdit(p);
    setPkgName(p.name);
    setPkgNameUr(p.name_ur);
    setPkgTier(p.tier_type || 'standard');
    setPkgDurationType(p.duration_type || 'custom');
    setPkgDesc(p.description);
    setPkgDescUr(p.description_ur);
    setPkgDuration(p.duration_days);
    setPkgDocs(p.max_documents);
    setPkgPriceAmount(parsePricePkr(p.price_pkr, p.price_amount));
    setPkgStartDate(p.start_date || '');
    setPkgEndDate(p.end_date || '');
    setPkgActive(p.is_active);
    setPkgAllowPdf(p.allow_pdf_download ?? true);
    setPkgAllowPrint(p.allow_print ?? true);
    setPkgAllowSaved(p.allow_saved_documents ?? true);
    setPkgAllowExport(p.export_allowed ?? true);
    setPkgAllowClause(p.allow_clause_library ?? true);
    setPkgFeatures(p.features.join('\n'));
    setIsCreatingPackage(true);
  };

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canWriteActive) return;
    const pkgId = packageToEdit ? packageToEdit.id : `pkg-custom-${Date.now()}`;
    const featArray = pkgFeatures
      .split('\n')
      .map((f) => f.trim())
      .filter((f) => f.length > 0);
    const effectiveDays = getDurationDaysForType(pkgDurationType, pkgDuration);

    const newPkg: Package = {
      id: pkgId,
      name: pkgName.trim(),
      name_ur: pkgNameUr.trim() || pkgName.trim(),
      tier_type: pkgTier,
      description: pkgDesc.trim(),
      description_ur: pkgDescUr.trim() || pkgDesc.trim(),
      duration_type: pkgDurationType,
      duration_days: effectiveDays,
      max_documents: pkgDocs,
      price_amount: pkgPriceAmount,
      price_pkr: formatPricePkr(pkgPriceAmount),
      start_date: pkgStartDate || undefined,
      end_date: pkgEndDate || undefined,
      features: featArray.length > 0 ? featArray : ['Legal Drafting Access', 'Standard Print & Export'],
      features_ur: featArray.length > 0 ? featArray : ['قانونی مسودہ کاری رسائی', 'معیاری پرنٹ اور ایکسپورٹ'],
      allowed_category_ids: packageToEdit?.allowed_category_ids,
      allowed_subcategory_ids: packageToEdit?.allowed_subcategory_ids,
      allowed_template_ids: packageToEdit?.allowed_template_ids,
      allow_pdf_download: pkgAllowPdf,
      allow_print: pkgAllowPrint,
      allow_saved_documents: pkgAllowSaved,
      export_allowed: pkgAllowExport,
      allow_clause_library: pkgAllowClause,
      is_active: pkgActive,
      is_archived: packageToEdit?.is_archived || false,
      popular: packageToEdit?.popular || false,
    };

    StorageService.savePackage(newPkg, currentUser.full_name);
    setIsCreatingPackage(false);
    setPackageToEdit(null);
    refreshAll();
  };

  // Package Permissions Matrix Handlers
  const openPackagePermissionsModal = (pkg: Package) => {
    setPackageForPermissions(pkg);
    setPermAllowedCatIds(pkg.allowed_category_ids || []);
    setPermAllowedSubIds(pkg.allowed_subcategory_ids || []);
    setPermAllowedTemplateIds(pkg.allowed_template_ids || []);
    setPermAllowPdf(pkg.allow_pdf_download ?? true);
    setPermAllowPrint(pkg.allow_print ?? true);
    setPermAllowSaved(pkg.allow_saved_documents ?? true);
    setPermAllowExport(pkg.export_allowed ?? true);
    setPermAllowClause(pkg.allow_clause_library ?? true);
    setPermSuccessMessage(false);
  };

  const handleSavePackagePermissions = () => {
    if (!packageForPermissions || !canWriteActive) return;
    StorageService.updatePackagePermissions(
      packageForPermissions.id,
      permAllowedCatIds,
      [],
      currentUser.full_name,
      permAllowedTemplateIds
    );
    StorageService.savePackage(
      {
        ...packageForPermissions,
        allowed_category_ids: permAllowedCatIds,
        allowed_subcategory_ids: [],
        allowed_template_ids: permAllowedTemplateIds,
        allow_pdf_download: permAllowPdf,
        allow_print: permAllowPrint,
        allow_saved_documents: permAllowSaved,
        export_allowed: permAllowExport,
        allow_clause_library: permAllowClause,
      },
      currentUser.full_name
    );
    setPermSuccessMessage(true);
    setTimeout(() => {
      setPermSuccessMessage(false);
      setPackageForPermissions(null);
      refreshAll();
    }, 800);
  };

  const handleExportFullJsonBackup = () => {
    const json = StorageService.exportFullDatabaseBackup();
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DeedWriter_Full_Backup_${todayIsoDate()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const kpis = StorageService.getSubscriptionKPIs();
  const normalUsersCount = users.filter((u) => u.role === 'normal').length;
  const filteredVendors = users
    .filter((u) => (vendorFilter === 'normal' ? u.role === 'normal' : u.role === 'vendor'))
    .filter((u) =>
      vendorFilter === 'all' || vendorFilter === 'normal' ? true : u.status === vendorFilter
    )
    .filter((u) =>
      vendorFilter === 'normal' || packageStatusFilter === 'all'
        ? true
        : StorageService.getVendorPackageStatus(u).status === packageStatusFilter
    )
    .filter((u) =>
      vendorFilter === 'normal' || packageIdFilter === 'all' ? true : u.package_id === packageIdFilter
    )
    .filter((u) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        u.full_name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.mobile.toLowerCase().includes(q) ||
        u.business_name.toLowerCase().includes(q) ||
        (u.cnic && u.cnic.toLowerCase().includes(q)) ||
        (u.vendor_code && u.vendor_code.toLowerCase().includes(q))
      );
    });

  const visiblePackages = packages.filter((p) => (showArchivedPackages ? Boolean(p.is_archived) : !p.is_archived));
  const activeNonArchivedPackages = packages.filter((p) => !p.is_archived);

  const sidebarItems: Array<{
    key: AdminModuleKey;
    labelEn: string;
    labelUr: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
    group: 'overview' | 'core' | 'system';
  }> = [
    { key: 'dashboard', labelEn: 'Admin Dashboard', labelUr: 'ایڈمن ڈیش بورڈ', icon: LayoutDashboard, group: 'overview' },
    { key: 'vendors', labelEn: '1. Vendor Management', labelUr: '1. وینڈر مینجمنٹ', icon: Users, badge: kpis.pendingRegistrations || undefined, group: 'core' },
    { key: 'packages', labelEn: '2. Package Management', labelUr: '2. پیکج مینجمنٹ', icon: PackageCheck, badge: kpis.pendingRenewalRequests || undefined, group: 'core' },
    { key: 'deeds', labelEn: '3. Draft Management', labelUr: '3. ڈرافٹ مینجمنٹ', icon: FileText, group: 'core' },
    { key: 'finance', labelEn: 'Payments & Finance', labelUr: 'ادائیگیاں و فنانس', icon: CreditCard, badge: kpis.pendingPayments || undefined, group: 'system' },
    { key: 'qr_printing', labelEn: 'QR Printing – کیو آر پرنٹنگ', labelUr: 'کیو آر پرنٹنگ کنٹرول', icon: QrCode, group: 'system' },
    { key: 'announcements', labelEn: 'Announcements – اعلان', labelUr: 'اعلانات (Announcement)', icon: Megaphone, group: 'system' },
    { key: 'settings', labelEn: 'Settings & Access', labelUr: 'ترتیبات و رسائی', icon: Settings, group: 'system' },
  ];

  const permittedNavItems = sidebarItems.filter((item) => hasAdminModulePermission(currentUser, item.key, 'read'));
  const currentMeta = sidebarItems.find((s) => s.key === activeSection) || sidebarItems[0];
  const overviewItems = permittedNavItems.filter((item) => item.group === 'overview');
  const coreItems = permittedNavItems.filter((item) => item.group === 'core');
  const systemItems = permittedNavItems.filter((item) => item.group === 'system');

  const adminNavGroups: UnifiedNavGroup[] = [
    {
      id: 'overview',
      items: overviewItems.map((i) => ({
        key: i.key,
        labelEn: i.labelEn,
        labelUr: i.labelUr,
        icon: i.icon,
        badge: i.badge,
      })),
    },
    {
      id: 'core',
      labelEn: 'Core Management',
      labelUr: 'بنیادی مینجمنٹ سیکشنز',
      items: coreItems.map((i) => ({
        key: i.key,
        labelEn: i.labelEn,
        labelUr: i.labelUr,
        icon: i.icon,
        badge: i.badge,
      })),
    },
    {
      id: 'system',
      labelEn: 'System & Operations',
      labelUr: 'سسٹم و فنانس',
      items: systemItems.map((i) => ({
        key: i.key,
        labelEn: i.labelEn,
        labelUr: i.labelUr,
        icon: i.icon,
        badge: i.badge,
      })),
    },
  ];

  const adminSidebarFooterExtra = (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={handleExportFullJsonBackup}
          className="px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-300 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors"
        >
          <Database className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isUrdu ? 'بیک اپ' : 'Backup'}</span>
        </button>
        {hasAdminModulePermission(currentUser, 'settings', 'read') && (
          <button
            type="button"
            onClick={() => {
              setActiveSection('settings');
              setRequestedSettingsSection({ section: 'security', nonce: Date.now() });
            }}
            className="px-2.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-amber-300 dark:border-slate-700 text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{isUrdu ? 'بحال کریں' : 'Restore'}</span>
          </button>
        )}
      </div>
    </>
  );

  const adminTopNotices = (
    <>
      {quickCatToast && (
        <div className="mb-4 p-3 rounded-2xl bg-emerald-950/70 border border-emerald-700 text-emerald-200 text-xs flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-semibold">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{quickCatToast}</span>
          </span>
          <div className="flex items-center gap-3 shrink-0">
            {hasAdminModulePermission(currentUser, 'deeds', 'read') && (
              <button
                type="button"
                onClick={() => {
                  setDeedInitialSubTab('categories');
                  setActiveSection('deeds');
                  setQuickCatToast(null);
                }}
                className="text-amber-300 hover:text-amber-200 underline font-semibold"
              >
                {isUrdu ? 'کیٹیگریز دیکھیں' : 'View Categories'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setQuickCatToast(null)}
              className="text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {!canWriteActive && (
        <div className="mb-4 p-3 rounded-2xl bg-amber-950/50 border border-amber-700/60 text-amber-200 text-xs flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {isUrdu
              ? 'آپ کا اکاؤنٹ اس سیکشن کے لیے صرف مشاہدہ (Read-Only) موڈ میں ہے۔ ترمیم یا حذف کرنے کے اختیارات بند ہیں۔'
              : 'Read-Only Access: Your admin role can view this section, while write mutations are restricted.'}
          </span>
        </div>
      )}
    </>
  );

  return (
    <>
      <UnifiedDashboardShell
        currentUser={currentUser}
        lang={lang}
        bannerId="admin-banner-root"
        roleType="ADMIN"
        headline={
          isUrdu
            ? `ڈیش بورڈ ورک اسپیس — ${currentMeta.labelUr}`
            : `Dashboard Workspace — ${currentMeta.labelEn}`
        }
        badgeText={isUrdu ? 'مرکزی انتظام' : 'Central Governance'}
        description={
          isUrdu
            ? 'وینڈرز، پیکجز، قانونی ٹیمپلیٹس، ادائیگیاں، صارفین اور ویب سائٹ مواد کا مرکزی پورٹل کنٹرول۔'
            : 'Centralized workspace for vendors, packages, legal templates, billing ledger, admin roles, and portal CMS.'
        }
        sealTag={effectiveRole.replace('_', ' ').toUpperCase()}
        bannerActions={
          <>
            {canQuickCreateCategory && activeSection === 'deeds' && (
              <button
                type="button"
                onClick={openQuickCategoryModal}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
                title={isUrdu ? 'نئی کیٹیگری بنائیں' : 'Create a new category'}
              >
                <FolderPlus className="w-3.5 h-3.5 shrink-0" />
                <span>{isUrdu ? '+ نئی کیٹیگری' : '+ New Category'}</span>
              </button>
            )}
            {(onBack || adminHistory.length > 0 || activeSection !== firstPermittedSection) && (
              <button
                type="button"
                onClick={() => {
                  if (!handleAdminStepBack() && onBack) {
                    onBack();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isUrdu ? (
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{isUrdu ? 'واپس' : 'Back'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onExitToHome}
              className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg bg-emerald-950/40 hover:bg-emerald-950/60 border border-emerald-200/35 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{isUrdu ? 'مرکزی صفحہ' : 'Main Page'}</span>
            </button>
          </>
        }
        navGroups={adminNavGroups}
        activeKey={activeSection}
        onSelectKey={(k) => {
          const next = k as AdminModuleKey;
          if (next === activeSection) return;
          pushAdminHistory();
          if (next === 'deeds') {
            setDeedInitialSubTab('move_files');
          }
          setActiveSection(next);
        }}
        sidebarFooterExtra={adminSidebarFooterExtra}
        onExitToHome={onExitToHome}
        exitLabelEn="Public Portal"
        exitLabelUr="مرکزی صفحہ"
        contentWrapperClassName="admin-light-scope"
        topNotices={adminTopNotices}
      >
          {/* 1. DASHBOARD */}
          {activeSection === 'dashboard' && (
            <AdminDashboardHome
              lang={lang}
              adminName={currentUser.full_name}
              adminRoleLabel={effectiveRole.replace('_', ' ').toUpperCase()}
              onNavigateTarget={handleDashboardTarget}
              onOpenVendorProfile={(vid) => setVendorProfileId(vid)}
              onOpenGlobalSearch={() => setGlobalSearchOpen(true)}
              onOpenTemplateSearch={canReadDeeds ? () => setTemplateSearchOpen(true) : undefined}
            />
          )}

          {/* 2. VENDOR MANAGEMENT */}
          {activeSection === 'vendors' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
                    {(
                      [
                        { key: 'all', label: `${isUrdu ? 'تمام وینڈرز' : 'All Vendors'} (${kpis.totalVendors})` },
                        { key: 'pending', label: `${isUrdu ? 'زیرِ التواء' : 'Pending'} (${kpis.pendingRegistrations})` },
                        { key: 'active', label: `${isUrdu ? 'فعال' : 'Active'} (${kpis.activeVendors})` },
                        { key: 'suspended', label: `${isUrdu ? 'معطل' : 'Suspended'} (${kpis.suspendedVendors})` },
                        { key: 'deactivated', label: `${isUrdu ? 'غیر فعال' : 'Deactivated'} (${kpis.deactivatedVendors})` },
                        { key: 'rejected', label: `${isUrdu ? 'مسترد' : 'Rejected'} (${kpis.rejectedVendors})` },
                        { key: 'normal', label: `${isUrdu ? 'نارمل یوزرز' : 'Normal Users'} (${normalUsersCount})` },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => {
                          setShowComplaintsPanel(false);
                          setVendorFilter(item.key);
                        }}
                        className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          !showComplaintsPanel && vendorFilter === item.key
                            ? 'bg-amber-400 text-slate-950 font-bold'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowComplaintsPanel(true)}
                      className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        showComplaintsPanel
                          ? 'bg-rose-600 text-white font-bold'
                          : 'text-rose-400 hover:text-rose-200'
                      }`}
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>
                        {isUrdu ? 'شکایات و فراڈ رپورٹس' : 'Complaints & Fraud'} ({StorageService.getVendorComplaints().length})
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!canWriteActive}
                    onClick={() => {
                      setCvError('');
                      setCvAccountRole(vendorFilter === 'normal' ? 'normal' : 'vendor');
                      setIsCreateVendorOpen(true);
                    }}
                    className="px-3.5 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>
                      {vendorFilter === 'normal'
                        ? isUrdu
                          ? '+ نیا نارمل یوزر'
                          : '+ Create User'
                        : isUrdu
                        ? '+ نیا وینڈر / یوزر'
                        : '+ Create Vendor / User'}
                    </span>
                  </button>
                </div>

                {userActionNotice && (
                  <div className="p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-700 text-emerald-200 text-xs flex items-center justify-between gap-2">
                    <span>{userActionNotice}</span>
                    <button type="button" onClick={() => setUserActionNotice(null)} className="text-emerald-300 hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800/80 text-xs">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={isUrdu ? 'نام، موبائل، ای میل یا کوڈ تلاش کریں...' : 'Search name, mobile, email, code...'}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg py-1.5 pl-8 pr-3 text-white"
                    />
                  </div>
                  <select
                    value={packageStatusFilter}
                    onChange={(e) => setPackageStatusFilter(e.target.value as 'all' | PackageStatus)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
                  >
                    <option value="all">{isUrdu ? 'تمام پیکج اسٹیٹس' : 'All Package Statuses'}</option>
                    <option value="active">{isUrdu ? 'فعال پیکج' : 'Package Active'}</option>
                    <option value="expiring_soon">{isUrdu ? 'جلد ختم ہونے والا' : 'Expiring Soon'}</option>
                    <option value="expired">{isUrdu ? 'زائد المیعاد' : 'Package Expired'}</option>
                    <option value="none">{isUrdu ? 'بغیر پیکج' : 'No Package'}</option>
                  </select>
                  <select
                    value={packageIdFilter}
                    onChange={(e) => setPackageIdFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white"
                  >
                    <option value="all">{isUrdu ? 'تمام پیکجز' : 'All Packages'}</option>
                    {packages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {isUrdu ? p.name_ur : p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {showComplaintsPanel ? (
                <AdminComplaintsPanel
                  adminName={currentUser.full_name}
                  lang={lang}
                  onOpenVendorProfile={(vid) => setVendorProfileId(vid)}
                />
              ) : (
              <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900">
                <div className="overflow-x-auto">
                  <table className="w-full text-start text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">{isUrdu ? 'کوڈ' : 'Code'}</th>
                        <th className="py-3 px-4">{isUrdu ? 'وینڈر و کاروبار' : 'Vendor & Business'}</th>
                        <th className="py-3 px-4">{isUrdu ? 'رابطہ' : 'Contact'}</th>
                        <th className="py-3 px-4">{isUrdu ? 'پیکج و میعاد' : 'Package Validity'}</th>
                        <th className="py-3 px-4">{isUrdu ? 'کوٹہ' : 'Quota'}</th>
                        <th className="py-3 px-4">{isUrdu ? 'اسٹیٹس' : 'Status'}</th>
                        <th className="py-3 px-4 text-end">{isUrdu ? 'کارروائی' : 'Actions'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {filteredVendors.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                            {isUrdu ? 'اس فلٹر کے تحت کوئی ریکارڈ نہیں ملا۔' : 'No records found matching this filter.'}
                          </td>
                        </tr>
                      ) : (
                        filteredVendors.map((v) => {
                          const pkgState = StorageService.getVendorPackageStatus(v);
                          const isProtectedSlot =
                            v.id === OWNER_ACCOUNT_IDS.admin ||
                            v.id === OWNER_ACCOUNT_IDS.vendor ||
                            v.id === OWNER_ACCOUNT_IDS.user ||
                            v.email.trim().toLowerCase() === 'mujahidayub24@gmail.com' ||
                            v.id === currentUser.id;
                          return (
                            <tr key={v.id} className="hover:bg-slate-800/40 transition-colors">
                              <td className="py-3 px-4 font-mono font-bold text-amber-400">
                                {v.role === 'normal' ? (isUrdu ? 'یوزر' : 'USER') : v.vendor_code || 'V-N/A'}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => setVendorProfileId(v.id)}
                                  className="font-semibold text-white hover:text-amber-300 text-start cursor-pointer inline-flex items-center gap-1.5"
                                >
                                  <span>{v.full_name}</span>
                                  {(v.verified_badge || v.verification_profile?.verified_badge) && (
                                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                  )}
                                </button>
                                <div className="text-[11px] text-slate-400">
                                  {v.business_name} · <span className="uppercase font-mono">{v.role}</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px]">
                                <div className="text-slate-300">{v.email}</div>
                                <div className="text-slate-500">{v.mobile}</div>
                              </td>
                              <td className="py-3 px-4 text-[11px] font-mono tabular-nums">
                                {v.package_name ? (
                                  <div>
                                    <span className="font-sans font-semibold text-sky-400">{v.package_name}</span>
                                    <div className="text-slate-400">
                                      {v.package_expiry_date || 'N/A'} ·{' '}
                                      <span className={pkgState.isExpired ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                                        {pkgState.isExpired
                                          ? isUrdu
                                            ? 'زائد المیعاد'
                                            : 'Expired'
                                          : isUrdu
                                          ? `${pkgState.remainingDays} دن باقی`
                                          : `${pkgState.remainingDays}d`}
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-slate-500">{isUrdu ? 'بغیر پیکج' : 'No Package'}</span>
                                )}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-[11px]">
                                {v.package_name ? `${v.used_documents || 0} / ${v.max_documents || 0}` : '-'}
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px]">
                                {v.role === 'vendor' ? (
                                  <span
                                    className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                                      VENDOR_VERIFICATION_STATUS_META[getEffectiveVerificationStatus(v)].badgeClass
                                    }`}
                                  >
                                    {isUrdu
                                      ? VENDOR_VERIFICATION_STATUS_META[getEffectiveVerificationStatus(v)].ur
                                      : VENDOR_VERIFICATION_STATUS_META[getEffectiveVerificationStatus(v)].en}
                                  </span>
                                ) : (
                                  <span
                                    className={`font-bold uppercase ${
                                      v.status === 'active'
                                        ? 'text-emerald-400'
                                        : v.status === 'pending'
                                        ? 'text-amber-300'
                                        : 'text-rose-400'
                                    }`}
                                  >
                                    {v.status}
                                  </span>
                                )}
                                {v.verification_profile?.investigation_flag && (
                                  <div className="text-[10px] text-rose-400 font-bold mt-0.5">⚠ INVESTIGATION</div>
                                )}
                                {v.payment_status && (
                                  <div className="text-slate-400">
                                    {isUrdu ? 'ادائیگی:' : 'Pay:'} {v.payment_status}
                                  </div>
                                )}
                              </td>
                              <td className="py-3 px-4 text-end">
                                <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                                  {v.status === 'pending' && canWriteActive && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => setAssignRenewModal({ isOpen: true, mode: 'approve_assign', vendor: v })}
                                        className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer"
                                      >
                                        {isUrdu ? 'منظور' : 'Approve'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setVendorToReject(v)}
                                        className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
                                      >
                                        {isUrdu ? 'مسترد' : 'Reject'}
                                      </button>
                                    </>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setVendorProfileId(v.id)}
                                    className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Eye className="w-3 h-3" />
                                    <span>{isUrdu ? 'پروفائل' : 'Profile'}</span>
                                  </button>
                                  {canWriteActive && (
                                    <>
                                      {v.role === 'vendor' && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setAssignRenewModal({
                                              isOpen: true,
                                              mode: v.package_name ? 'renew' : 'assign',
                                              vendor: v,
                                            })
                                          }
                                          className="px-2 py-1 rounded bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-500/30 text-[11px] font-semibold cursor-pointer"
                                        >
                                          {v.package_name
                                            ? isUrdu
                                              ? 'تجدید'
                                              : 'Renew'
                                            : isUrdu
                                            ? 'پیکج تفویض'
                                            : 'Assign Pkg'}
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => setVendorToEdit(v)}
                                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] cursor-pointer"
                                      >
                                        {isUrdu ? 'ترمیم' : 'Edit'}
                                      </button>
                                      {v.status === 'active' && !isProtectedSlot && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setUserStatusConfirm({
                                              user: v,
                                              nextStatus: 'suspended',
                                            })
                                          }
                                          className="px-2 py-1 rounded bg-amber-950/60 hover:bg-amber-900 text-amber-300 border border-amber-700/60 text-[11px] cursor-pointer"
                                        >
                                          {isUrdu ? 'معطل' : 'Suspend'}
                                        </button>
                                      )}
                                      {v.status !== 'active' && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setUserStatusConfirm({
                                              user: v,
                                              nextStatus: 'active',
                                            })
                                          }
                                          className="px-2 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/60 text-[11px] font-semibold cursor-pointer"
                                        >
                                          {isUrdu ? 'فعال کریں' : 'Activate'}
                                        </button>
                                      )}
                                      {!isProtectedSlot && (
                                        <button
                                          type="button"
                                          onClick={() => setUserToDelete(v)}
                                          className="p-1 rounded bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-700/60 cursor-pointer"
                                          title={isUrdu ? 'صارف حذف کریں' : 'Delete User'}
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              )}
            </div>
          )}

          {/* 3. PACKAGE & SUBSCRIPTION MANAGEMENT */}
          {activeSection === 'packages' && (
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      if (packageSubTab !== 'plans') {
                        pushAdminHistory();
                        setPackageSubTab('plans');
                      }
                    }}
                    className={`px-3 py-2 rounded-lg font-semibold inline-flex items-center gap-1.5 ${
                      packageSubTab === 'plans' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <PackageCheck className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'پیکج پلانز' : 'Package Plans'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (packageSubTab !== 'subscriptions') {
                        pushAdminHistory();
                        setPackageSubTab('subscriptions');
                      }
                    }}
                    className={`px-3 py-2 rounded-lg font-semibold inline-flex items-center gap-1.5 ${
                      packageSubTab === 'subscriptions' ? 'bg-amber-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>{isUrdu ? 'سبسکرپشنز، تجدید و میعاد' : 'Subscriptions & Renewals'}</span>
                  </button>
                </div>

                {packageSubTab === 'plans' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowArchivedPackages((s) => !s)}
                      className="px-3 h-8 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white"
                    >
                      {showArchivedPackages ? (isUrdu ? 'فعال پلانز دیکھیں' : 'Show Active Plans') : (isUrdu ? 'آرکائیو پلانز' : 'View Archived')}
                    </button>
                    <button
                      type="button"
                      disabled={!canWriteActive}
                      onClick={openCreatePackageModal}
                      className="px-3.5 h-8 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-bold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isUrdu ? 'نیا پیکج' : 'Create Package'}</span>
                    </button>
                  </div>
                )}
              </div>

              {packageSubTab === 'plans' ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {visiblePackages.map((pkg) => {
                    const activeSubscribersOnPlan = users.filter(
                      (u) => u.role === 'vendor' && u.package_id === pkg.id && u.status === 'active'
                    ).length;
                    return (
                      <div
                        key={pkg.id}
                        className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                            <span className="text-amber-300 font-bold uppercase">
                              {pkg.duration_days} {isUrdu ? 'دن' : 'Days'} · {activeSubscribersOnPlan}{' '}
                              {isUrdu ? 'فعال وینڈرز' : 'Vendors'}
                            </span>
                            <button
                              type="button"
                              disabled={!canWriteActive}
                              onClick={() => {
                                StorageService.togglePackageActive(pkg.id, currentUser.full_name);
                                refreshAll();
                              }}
                              className={`inline-flex items-center gap-1 font-bold cursor-pointer ${
                                pkg.is_active ? 'text-emerald-400' : 'text-slate-400'
                              }`}
                            >
                              {pkg.is_active ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                              <span>{pkg.is_active ? (isUrdu ? 'فعال' : 'ACTIVE') : isUrdu ? 'غیر فعال' : 'INACTIVE'}</span>
                            </button>
                          </div>

                          <h3 className="font-bold text-white text-base font-serif mt-2">
                            {isUrdu ? pkg.name_ur : pkg.name}
                          </h3>
                          <div className="text-xs text-slate-400">{isUrdu ? pkg.name : pkg.name_ur}</div>
                          <div className="flex items-baseline justify-between mt-2.5 font-mono tabular-nums">
                            <span className="text-lg font-bold text-amber-400">
                              {formatPricePkr(parsePricePkr(pkg.price_pkr))}
                            </span>
                            <span className="text-xs font-bold text-emerald-400">
                              {pkg.max_documents} {isUrdu ? 'دستاویزات' : 'Docs'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-2">{pkg.description}</p>
                          <div className="mt-2 text-[11px] text-slate-300">
                            {isUrdu
                              ? `پی ڈی ایف: ${pkg.allow_pdf_download !== false ? '✓' : '✕'} · پرنٹ: ${
                                  pkg.allow_print !== false ? '✓' : '✕'
                                } · محفوظ: ${pkg.allow_saved_documents !== false ? '✓' : '✕'}`
                              : `PDF: ${pkg.allow_pdf_download !== false ? '✓' : '✕'} · Print: ${
                                  pkg.allow_print !== false ? '✓' : '✕'
                                } · Save: ${pkg.allow_saved_documents !== false ? '✓' : '✕'}`}
                          </div>
                          <ul className="mt-3 pt-3 border-t border-slate-800 space-y-1 text-xs text-slate-300">
                            {(isUrdu && pkg.features_ur?.length ? pkg.features_ur : pkg.features).map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-1.5 flex-wrap text-xs">
                          <button
                            type="button"
                            disabled={!canWriteActive}
                            onClick={() => openPackagePermissionsModal(pkg)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-emerald-300 border border-slate-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Layers className="w-3.5 h-3.5" />
                            <span>{isUrdu ? 'اجازتیں' : 'Permissions'}</span>
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={!canWriteActive}
                              onClick={() => openEditPackageModal(pkg)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Edit className="w-3 h-3 text-amber-400" />
                              <span>{isUrdu ? 'ترمیم' : 'Edit'}</span>
                            </button>
                            <button
                              type="button"
                              disabled={!canWriteActive}
                              onClick={() => {
                                StorageService.archivePackage(pkg.id, !pkg.is_archived, currentUser);
                                refreshAll();
                              }}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 border border-slate-700 cursor-pointer"
                              title={pkg.is_archived ? (isUrdu ? 'پیکج بحال کریں' : 'Restore Package') : isUrdu ? 'آرکائیو کریں' : 'Archive Package'}
                            >
                              <Archive className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={!canWriteActive}
                              onClick={() => setPackageToDelete(pkg)}
                              className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 disabled:opacity-40 text-rose-300 border border-rose-700/60 cursor-pointer"
                              title={isUrdu ? 'پیکج حذف کریں' : 'Delete Package'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <AdminSubscriptionsTab
                  currentUser={currentUser}
                  lang={lang}
                  initialSubTab={subsInitialSubTab}
                  onRefreshAll={refreshAll}
                  onOpenVendorProfile={(vid) => setVendorProfileId(vid)}
                  onOpenRenewModal={(v) => setAssignRenewModal({ isOpen: true, mode: 'renew', vendor: v })}
                />
              )}
            </div>
          )}

          {/* 4. DEED MANAGEMENT */}
          {activeSection === 'deeds' && (
            <AdminDeedManagement
              currentUser={currentUser}
              lang={lang}
              canWrite={canWriteActive}
              initialSubTab={deedInitialSubTab}
              onSubTabChange={(nextTab) => {
                if (nextTab !== deedInitialSubTab) {
                  pushAdminHistory();
                  setDeedInitialSubTab(nextTab);
                }
              }}
              initialTemplateFilter={deedInitialFilter}
              externalTemplateFocus={deedTemplateFocus}
              onRefreshAll={refreshAll}
            />
          )}

          {/* 4B. CLIENT MANAGEMENT */}
          {activeSection === 'clients' && (
            <ClientManagementPanel
              currentUser={currentUser}
              lang={lang}
              canWrite={canWriteActive}
              themeMode="auto"
              onRefreshAll={refreshAll}
            />
          )}

          {/* 5. PAYMENT & FINANCE */}
          {activeSection === 'finance' && (
            <AdminFinanceTab
              currentUser={currentUser}
              lang={lang}
              canWrite={canWriteActive}
              initialSubTab={financeInitialSubTab}
              initialStatusFilter={financeInitialStatus}
              onRefreshAll={refreshAll}
              onOpenVendorProfile={(vid) => setVendorProfileId(vid)}
            />
          )}

          {/* 6. ADMIN USERS & ROLES */}
          {activeSection === 'admin_users' && (
            <AdminUsersTab
              currentUser={currentUser}
              lang={lang}
              canWrite={canWriteActive}
              onRefreshAll={refreshAll}
              ownerWorkspaceUnlocked={ownerWorkspaceUnlocked}
              onSwitchOwnerRole={onSwitchOwnerRole}
            />
          )}

          {/* 7. REPORTS & EXPORTS */}
          {activeSection === 'reports' && (
            <AdminReportsDashboard currentUser={currentUser} lang={lang} />
          )}

          {/* 7B. QR PRINTING CONTROL CENTER */}
          {activeSection === 'qr_printing' && (
            <QrPrintDashboardPanel
              mode="admin"
              currentUser={currentUser}
              settings={settings}
              lang={lang}
            />
          )}

          {/* 7B. PORTAL ANNOUNCEMENTS */}
          {activeSection === 'announcements' && (
            <AdminAnnouncementsTab
              currentUser={currentUser}
              settings={settings}
              lang={lang}
              canWrite={canWriteActive}
              onUpdateSettings={onUpdateSettings}
              onRefreshAll={refreshAll}
            />
          )}

          {/* 8. SETTINGS & SECURITY */}
          {activeSection === 'settings' && (
            <AdminSettingsTab
              currentUser={currentUser}
              settings={settings}
              lang={lang}
              canWrite={canWriteActive}
              onUpdateSettings={onUpdateSettings}
              onRefreshAll={refreshAll}
              requestedSection={requestedSettingsSection}
            />
          )}

          {/* 9. WEBSITE CMS */}
          {activeSection === 'content' && (
            <WebsiteContentManagement currentUser={currentUser} lang={lang} onContentUpdated={refreshAll} />
          )}

          {/* 10. AUDIT LOGS */}
          {activeSection === 'logs' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <h2 className="text-sm font-bold text-white font-serif">
                  {isUrdu ? 'ایڈمن سرگرمی لاگز (Audit Trail)' : 'Administrative Security Audit Logs'}
                </h2>
                <span className="text-xs text-slate-400 font-mono tabular-nums">{logs.length} events</span>
              </div>
              <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1 text-xs">
                {logs.map((log) => (
                  <div key={log.id} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-3">
                    <Activity className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-amber-400 text-[11px]">{log.action}</span>
                        <span className="text-[10px] text-slate-500 font-mono tabular-nums">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-slate-300 mt-0.5">{log.details}</p>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        By: {log.admin_name} · Target: {log.target_type}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
      </UnifiedDashboardShell>

      <div className="admin-light-scope">
      {/* MODALS: CREATE VENDOR, PROFILE, ASSIGN/RENEW, REJECT, EDIT VENDOR, PACKAGE, PACKAGE PERMISSIONS */}
      {isCreateVendorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between shrink-0">
              <h3 className="text-sm font-bold text-white font-serif flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-emerald-400" />
                <span>{isUrdu ? 'نیا وینڈر اکاؤنٹ بنائیں (Admin)' : 'Create New Vendor Account'}</span>
              </h3>
              <button type="button" onClick={() => setIsCreateVendorOpen(false)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateVendorSubmit} className="p-5 overflow-y-auto space-y-4 text-xs">
              {cvError && <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-700 text-rose-200">{cvError}</div>}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
                <button
                  type="button"
                  onClick={() => setCvAccountRole('vendor')}
                  className={`py-2 rounded-lg font-bold transition-colors ${
                    cvAccountRole === 'vendor' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isUrdu ? 'وینڈر / چیمبر اکاؤنٹ' : 'Vendor / Chamber'}
                </button>
                <button
                  type="button"
                  onClick={() => setCvAccountRole('normal')}
                  className={`py-2 rounded-lg font-bold transition-colors ${
                    cvAccountRole === 'normal' ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isUrdu ? 'نارمل یوزر اکاؤنٹ' : 'Normal User'}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 block mb-1">Full Name *</label>
                  <input type="text" required value={cvFullName} onChange={(e) => setCvFullName(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Email *</label>
                  <input type="email" required value={cvEmail} onChange={(e) => setCvEmail(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono" />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Mobile *</label>
                  <input type="tel" required value={cvMobile} onChange={(e) => setCvMobile(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono" />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">
                    {cvAccountRole === 'normal' ? 'Organization / Title (Optional)' : 'Business Name *'}
                  </label>
                  <input type="text" required={cvAccountRole === 'vendor'} value={cvBusiness} onChange={(e) => setCvBusiness(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">City</label>
                  <input type="text" value={cvCity} onChange={(e) => setCvCity(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Address</label>
                  <input type="text" value={cvAddress} onChange={(e) => setCvAddress(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                </div>
                <div className="flex flex-col justify-center rounded-lg bg-slate-950/70 border border-slate-800 px-3 py-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-200">Authentication</span>
                  <span>User signs in via Google or Firebase Email/Password using their registered email.</span>
                </div>
                <div>
                  <label className="text-slate-300 block mb-1">Status</label>
                  <select value={cvStatus} onChange={(e) => setCvStatus(e.target.value as 'active' | 'pending')} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white">
                    <option value="active">Active</option>
                    <option value="pending">{cvAccountRole === 'normal' ? 'Deactivated' : 'Pending Approval'}</option>
                  </select>
                </div>
              </div>

              {cvAccountRole === 'vendor' && (
                <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
                  <div className="text-[11px] font-mono uppercase text-amber-400 font-bold">Initial Package & Payment</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select value={cvPackageId} onChange={(e) => setCvPackageId(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                      <option value="">No Package Yet</option>
                      {activeNonArchivedPackages.map((p) => (
                        <option key={p.id} value={p.id}>{p.name} ({p.price_pkr})</option>
                      ))}
                    </select>
                    <input type="date" value={cvStartDate} onChange={(e) => setCvStartDate(e.target.value)} className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono" />
                    <select value={cvDurationType} onChange={(e) => setCvDurationType(e.target.value as DurationType)} className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                      <option value="monthly">Monthly (30d)</option>
                      <option value="quarterly">Quarterly (90d)</option>
                      <option value="six_monthly">Six Monthly (180d)</option>
                      <option value="yearly">Yearly (365d)</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <input type="number" min={0} value={cvDiscount} onChange={(e) => setCvDiscount(Number(e.target.value))} placeholder="Discount" className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono" />
                    <input type="number" min={0} value={cvPaidAmount} onChange={(e) => setCvPaidAmount(Number(e.target.value))} placeholder="Paid" className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white font-mono" />
                    <select value={cvPayMethod} onChange={(e) => setCvPayMethod(e.target.value as PaymentMethod)} className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                      <option value="Cash">Cash</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Easypaisa">Easypaisa</option>
                      <option value="JazzCash">JazzCash</option>
                    </select>
                    <select value={cvPayStatus} onChange={(e) => setCvPayStatus(e.target.value as PaymentStatus)} className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white">
                      <option value="Pending">Pending</option>
                      <option value="Partial">Partial</option>
                      <option value="Paid">Paid</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setIsCreateVendorOpen(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold">
                  {cvAccountRole === 'normal' ? 'Create Normal User' : 'Create Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <PackageAssignRenewModal
        isOpen={assignRenewModal.isOpen}
        mode={assignRenewModal.mode}
        vendor={assignRenewModal.vendor}
        packages={activeNonArchivedPackages}
        adminName={currentUser.full_name}
        lang={lang}
        onClose={() => setAssignRenewModal({ isOpen: false, mode: 'assign', vendor: null })}
        onSuccess={refreshAll}
      />

      <VendorProfileModal
        isOpen={Boolean(vendorProfileId)}
        vendorId={vendorProfileId}
        adminName={currentUser.full_name}
        lang={lang}
        onClose={() => setVendorProfileId(null)}
        onRefresh={refreshAll}
        onOpenAssignRenew={(v, mode) => setAssignRenewModal({ isOpen: true, mode, vendor: v })}
      />

      <UserProfilePrintModal
        isOpen={Boolean(printProfileUser)}
        onClose={() => setPrintProfileUser(null)}
        user={printProfileUser}
        lang={lang}
        portalSettings={settings}
      />

      <AdminGlobalDocumentSearch
        isOpen={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        currentUser={currentUser}
        lang={lang}
        canOpenVendorProfile={hasAdminModulePermission(currentUser, 'vendors', 'read')}
        onOpenVendorProfile={(vid) => setVendorProfileId(vid)}
        onNavigateToDeedHistory={
          hasAdminModulePermission(currentUser, 'deeds', 'read')
            ? () => {
                setDeedInitialSubTab('documents');
                setActiveSection('deeds');
              }
            : undefined
        }
      />

      <AdminTemplateSearchModal
        isOpen={templateSearchOpen}
        onClose={() => setTemplateSearchOpen(false)}
        lang={lang}
        canWriteDeeds={hasAdminModulePermission(currentUser, 'deeds', 'write')}
        onLocateTemplate={(searchQuery) => {
          setDeedInitialSubTab('templates');
          setDeedInitialFilter('all');
          setDeedTemplateFocus({ search: searchQuery, nonce: Date.now() });
          setActiveSection('deeds');
        }}
        onOpenTemplate={(templateId, searchQuery) => {
          setDeedInitialSubTab('templates');
          setDeedInitialFilter('all');
          setDeedTemplateFocus({
            search: searchQuery || '',
            editTemplateId: templateId,
            nonce: Date.now(),
          });
          setActiveSection('deeds');
        }}
      />

      {vendorToReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                <UserX className="w-4 h-4" />
                <span>Reject Vendor Application</span>
              </h3>
              <button type="button" onClick={() => setVendorToReject(null)} className="text-slate-400 hover:text-white"><XCircle className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-300">Reject <strong>{vendorToReject.full_name}</strong> ({vendorToReject.business_name})?</p>
            <textarea rows={3} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setVendorToReject(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs">Cancel</button>
              <button type="button" onClick={handleConfirmReject} className="px-4 py-2 rounded-lg bg-rose-600 text-white font-bold text-xs">Confirm Rejection</button>
            </div>
          </div>
        </div>
      )}

      {vendorToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                {vendorToEdit.role === 'normal' ? 'Edit Normal User' : 'Edit Vendor'} · {vendorToEdit.vendor_code || vendorToEdit.email}
              </h3>
              <button type="button" onClick={() => { setCvError(''); setVendorToEdit(null); }} className="text-slate-400 hover:text-white"><XCircle className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSaveVendorEdits} className="p-5 overflow-y-auto space-y-3 text-xs">
              {cvError && (
                <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-700 text-rose-200 text-xs">
                  {cvError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" required value={vendorToEdit.full_name} onChange={(e) => setVendorToEdit({ ...vendorToEdit, full_name: e.target.value })} placeholder="Full Name" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                <input type="email" required value={vendorToEdit.email} onChange={(e) => setVendorToEdit({ ...vendorToEdit, email: e.target.value })} placeholder="Email" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono" />
                <input type="text" required={vendorToEdit.role !== 'normal'} value={vendorToEdit.mobile} onChange={(e) => setVendorToEdit({ ...vendorToEdit, mobile: e.target.value })} placeholder="Mobile" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono" />
                <input type="text" required={vendorToEdit.role !== 'normal'} value={vendorToEdit.business_name} onChange={(e) => setVendorToEdit({ ...vendorToEdit, business_name: e.target.value })} placeholder={vendorToEdit.role === 'normal' ? 'Business / Title (Optional)' : 'Business Name'} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  value={vendorToEdit.role === 'normal' ? 'normal' : 'vendor'}
                  onChange={(e) =>
                    setVendorToEdit({
                      ...vendorToEdit,
                      role: e.target.value as 'vendor' | 'normal',
                    })
                  }
                  className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  title="Portal Account Type"
                >
                  <option value="vendor">Account: Vendor</option>
                  <option value="normal">Account: Normal User</option>
                </select>
                <select value={vendorToEdit.status} onChange={(e) => setVendorToEdit({ ...vendorToEdit, status: e.target.value as VendorStatus })} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white">
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="suspended">Suspended</option>
                  <option value="deactivated">Deactivated</option>
                  <option value="rejected">Rejected</option>
                </select>
                {vendorToEdit.role !== 'normal' && (
                  <>
                    <select
                      value={vendorToEdit.vendor_role || ''}
                      onChange={(e) =>
                        setVendorToEdit({
                          ...vendorToEdit,
                          vendor_role: (e.target.value || undefined) as PackageTierType | undefined,
                        })
                      }
                      className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                      title="Vendor Role Tier for Category Permissions"
                    >
                      <option value="">Tier: Auto (From Package)</option>
                      <option value="basic">Tier: Basic Vendor</option>
                      <option value="standard">Tier: Standard Chamber</option>
                      <option value="premium">Tier: Premium Enterprise</option>
                      <option value="custom">Tier: Custom / VIP</option>
                    </select>
                    <input type="number" min={0} value={vendorToEdit.max_documents || 50} onChange={(e) => setVendorToEdit({ ...vendorToEdit, max_documents: Number(e.target.value) })} placeholder="Max Docs" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono" />
                    <input type="date" value={vendorToEdit.package_expiry_date || ''} onChange={(e) => setVendorToEdit({ ...vendorToEdit, package_expiry_date: e.target.value })} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono sm:col-span-2 lg:col-span-4" />
                  </>
                )}
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => { setCvError(''); setVendorToEdit(null); }} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isCreatingPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">{packageToEdit ? 'Edit Package' : 'Create Package'}</h3>
              <button type="button" onClick={() => setIsCreatingPackage(false)} className="text-slate-400 hover:text-white"><XCircle className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handleSavePackage} className="p-5 overflow-y-auto space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={pkgTier} onChange={(e) => setPkgTier(e.target.value as PackageTierType)} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white">
                  <option value="basic">Basic Package</option>
                  <option value="standard">Standard Package</option>
                  <option value="premium">Premium Package</option>
                  <option value="custom">Custom Package</option>
                </select>
                <input type="text" required value={pkgName} onChange={(e) => setPkgName(e.target.value)} placeholder="Name (English)" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                <input type="text" dir="rtl" value={pkgNameUr} onChange={(e) => setPkgNameUr(e.target.value)} placeholder="نام (اردو)" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-nastaleeq" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <select
                  value={pkgDurationType}
                  onChange={(e) => {
                    const dt = e.target.value as DurationType;
                    setPkgDurationType(dt);
                    if (dt !== 'custom') setPkgDuration(getDurationDaysForType(dt));
                  }}
                  className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white"
                >
                  <option value="monthly">Monthly (30d)</option>
                  <option value="quarterly">Quarterly (90d)</option>
                  <option value="six_monthly">Six Monthly (180d)</option>
                  <option value="yearly">Yearly (365d)</option>
                  <option value="custom">Custom Days</option>
                </select>
                <input type="number" min={1} disabled={pkgDurationType !== 'custom'} value={getDurationDaysForType(pkgDurationType, pkgDuration)} onChange={(e) => setPkgDuration(Number(e.target.value))} className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono disabled:opacity-60" />
                <input type="number" min={1} value={pkgDocs} onChange={(e) => setPkgDocs(Number(e.target.value))} placeholder="Max Docs" className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono" />
                <input type="number" min={0} value={pkgPriceAmount} onChange={(e) => setPkgPriceAmount(Number(e.target.value))} placeholder="Price PKR" className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-2 text-white font-mono" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="date" value={pkgStartDate} onChange={(e) => setPkgStartDate(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white font-mono" />
                <input type="date" value={pkgEndDate} onChange={(e) => setPkgEndDate(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-white font-mono" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" value={pkgDesc} onChange={(e) => setPkgDesc(e.target.value)} placeholder="Description (English)" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white" />
                <input type="text" dir="rtl" value={pkgDescUr} onChange={(e) => setPkgDescUr(e.target.value)} placeholder="تفصیل (اردو)" className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-urdu" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800">
                <label className="flex items-center gap-2"><input type="checkbox" checked={pkgAllowPdf} onChange={(e) => setPkgAllowPdf(e.target.checked)} /><span>PDF Download</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={pkgAllowPrint} onChange={(e) => setPkgAllowPrint(e.target.checked)} /><span>Printing</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={pkgAllowSaved} onChange={(e) => setPkgAllowSaved(e.target.checked)} /><span>Saved Docs</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={pkgAllowExport} onChange={(e) => setPkgAllowExport(e.target.checked)} /><span>CSV Export</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={pkgAllowClause} onChange={(e) => setPkgAllowClause(e.target.checked)} /><span>Clause Library</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={pkgActive} onChange={(e) => setPkgActive(e.target.checked)} /><span className="font-bold text-emerald-300">Active</span></label>
              </div>
              <textarea rows={3} value={pkgFeatures} onChange={(e) => setPkgFeatures(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white font-mono text-[11px]" />
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button type="button" onClick={() => setIsCreatingPackage(false)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-amber-400 text-slate-950 font-bold">{packageToEdit ? 'Update Package' : 'Create Package'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {packageForPermissions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-3xl max-h-[90vh] shadow-2xl flex flex-col overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-serif">
                Package Access Matrix · {packageForPermissions.name}
              </h3>
              <button type="button" onClick={() => setPackageForPermissions(null)} className="text-slate-400 hover:text-white"><XCircle className="w-4 h-4" /></button>
            </div>
            {permSuccessMessage && (
              <div className="mx-5 mt-3 p-2.5 rounded-lg bg-emerald-950/60 border border-emerald-700 text-emerald-300 text-xs">
                Permissions saved and enforced!
              </div>
            )}
            <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-lg bg-slate-950 border border-slate-800">
                <label className="flex items-center gap-2"><input type="checkbox" checked={permAllowPdf} onChange={(e) => setPermAllowPdf(e.target.checked)} /><span>PDF</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={permAllowPrint} onChange={(e) => setPermAllowPrint(e.target.checked)} /><span>Print</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={permAllowSaved} onChange={(e) => setPermAllowSaved(e.target.checked)} /><span>Archive</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={permAllowExport} onChange={(e) => setPermAllowExport(e.target.checked)} /><span>CSV</span></label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={permAllowClause} onChange={(e) => setPermAllowClause(e.target.checked)} /><span>Clauses</span></label>
              </div>
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase text-sky-400 font-bold">
                  Specific Templates (Unchecked = All templates inside permitted categories)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto">
                  {StorageService.getLegalTemplates().map((tpl) => (
                    <label key={tpl.id} className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={permAllowedTemplateIds.includes(tpl.id)}
                        onChange={() =>
                          setPermAllowedTemplateIds((prev) =>
                            prev.includes(tpl.id) ? prev.filter((id) => id !== tpl.id) : [...prev, tpl.id]
                          )
                        }
                      />
                      <span className="truncate">{isUrdu ? tpl.title_ur : tpl.title}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {categories.map((cat) => {
                  const isCatAllowed = permAllowedCatIds.includes(cat.id);
                  return (
                    <div key={cat.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                      <label className="flex items-center gap-2 font-bold text-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isCatAllowed}
                          onChange={() => {
                            if (isCatAllowed) {
                              setPermAllowedCatIds((p) => p.filter((id) => id !== cat.id));
                            } else {
                              setPermAllowedCatIds((p) => [...p, cat.id]);
                            }
                          }}
                        />
                        {renderCategoryIcon(cat.icon, 'w-4 h-4 text-amber-400', getCategoryImageUrl(cat))}
                        <span>{cat.name} ({cat.name_ur})</span>
                      </label>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="p-4 border-t border-slate-800 flex items-center justify-end gap-2 bg-slate-900">
              <button type="button" onClick={() => setPackageForPermissions(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs">Cancel</button>
              <button type="button" onClick={handleSavePackagePermissions} className="px-5 py-2 rounded-lg bg-emerald-600 text-white font-bold text-xs inline-flex items-center gap-1.5">
                <Save className="w-3.5 h-3.5" />
                <span>Save Access Matrix</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ULTRA-SIMPLE TOP-BAR QUICK CATEGORY CREATOR MODAL */}
      {quickCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div
            className={`bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md shadow-2xl overflow-hidden ${
              isUrdu ? 'font-urdu' : 'font-sans'
            }`}
            dir={isUrdu ? 'rtl' : 'ltr'}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-amber-400/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shrink-0">
                  <FolderPlus className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-white truncate">
                  {isUrdu ? 'آسان کیٹیگری بنائیں' : 'Create Simple Category'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickCatModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleQuickCategorySubmit} className="p-5 space-y-4 text-xs">
              {quickCatError && (
                <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-700 text-rose-200">
                  {quickCatError}
                </div>
              )}

              <div>
                <label className="block text-slate-200 font-semibold mb-1.5">
                  {isUrdu ? 'کیٹیگری کا نام *' : 'Category Name *'}
                </label>
                <input
                  type="text"
                  autoFocus
                  value={quickCatName}
                  onChange={(e) => {
                    setQuickCatName(e.target.value);
                    if (quickCatError) setQuickCatError('');
                  }}
                  placeholder={isUrdu ? 'مثلاً: گاڑی کی خرید و فروخت' : 'e.g. Vehicle Sale Agreements'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-medium mb-1.5">
                  {isUrdu ? 'اردو نام (اختیاری)' : 'Urdu Name (Optional)'}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={quickCatNameUr}
                  onChange={(e) => {
                    setQuickCatNameUr(e.target.value);
                    if (quickCatError) setQuickCatError('');
                  }}
                  placeholder={isUrdu ? 'خالی چھوڑنے پر اوپر والا نام استعمال ہوگا' : 'Leave blank to use name above'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-nastaleeq placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <div className="text-slate-300 font-medium mb-1">
                  {isUrdu ? 'لاگ اِن کے بعد کس کو نظر آئے؟' : 'Visible After Login To:'}
                </div>
                <div className="text-[11px] text-slate-400 mb-2">
                  {isUrdu
                    ? 'لاگ اِن سے پہلے فرنٹ پیج پر کوئی کیٹیگری نہیں دکھائی جاتی۔'
                    : 'Hidden before login on the front page; visible after sign-in to:'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={quickCatNormal}
                      onChange={(e) => setQuickCatNormal(e.target.checked)}
                    />
                    <span className="truncate">{isUrdu ? 'عام صارف (Pay-Per-Print)' : 'Normal Users (Pay-Per-Print)'}</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer text-slate-200">
                    <input
                      type="checkbox"
                      checked={quickCatVendors}
                      onChange={(e) => setQuickCatVendors(e.target.checked)}
                    />
                    <span className="truncate">{isUrdu ? 'وینڈرز (پیکج)' : 'Vendors'}</span>
                  </label>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setQuickCatShowMore((v) => !v)}
                  className="text-slate-400 hover:text-amber-300 inline-flex items-center gap-1.5 text-[11px] font-medium"
                >
                  {quickCatShowMore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  <span>
                    {isUrdu
                      ? 'اختیاری سیٹنگز (آئیکن، رنگ، ذیلی سروس، تفصیل)'
                      : 'Optional settings (Icon, Color, Starter Sub-category)'}
                  </span>
                </button>
                {quickCatShowMore && (
                  <div className="mt-2.5 p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-3">
                    {/* Accent Swatch Picker */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-300 font-medium">
                        {isUrdu ? 'رنگ:' : 'Color Accent:'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {CATEGORY_ACCENTS.map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => setQuickCatAccent(acc.id)}
                            title={isUrdu ? acc.labelUr : acc.labelEn}
                            aria-label={isUrdu ? acc.labelUr : acc.labelEn}
                            className={`w-5 h-5 rounded-full ${acc.swatchClass} transition-transform ${
                              quickCatAccent === acc.id
                                ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Compact Icon Picture + Vector Selector */}
                    <div className="space-y-2">
                      <input
                        ref={quickCatPicInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const url = await compressIconPictureFile(file, 144);
                            setQuickCatIconImage(url);
                            setQuickCatError('');
                          } catch (err: any) {
                            setQuickCatError(err?.message || 'Could not process image.');
                          }
                        }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-300 font-medium">
                          {isUrdu ? 'چھوٹی آئیکون تصویر / URL:' : 'Icon Picture / Image URL:'}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => quickCatPicInputRef.current?.click()}
                            className="px-2 py-1 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-[10px] inline-flex items-center gap-1"
                          >
                            <Upload className="w-3 h-3" />
                            <span>{isUrdu ? 'اپ لوڈ' : 'Upload'}</span>
                          </button>
                          {quickCatIconImage && (
                            <button
                              type="button"
                              onClick={() => setQuickCatIconImage('')}
                              className="px-2 py-1 rounded bg-slate-800 text-rose-300 text-[10px]"
                            >
                              {isUrdu ? 'ہٹائیں' : 'Remove'}
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="url"
                        value={quickCatIconImage.startsWith('data:') ? '' : quickCatIconImage}
                        onChange={(e) => setQuickCatIconImage(e.target.value)}
                        placeholder="https://example.com/category-icon.png"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white font-mono placeholder-slate-500 focus:outline-none focus:border-amber-400"
                      />
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                        {BUILTIN_ICON_PICTURES.map((pic) => (
                          <button
                            key={pic.id}
                            type="button"
                            onClick={() => {
                              setQuickCatIconImage(pic.dataUrl);
                              setQuickCatIcon(pic.matchingIcon);
                            }}
                            title={isUrdu ? pic.labelUr : pic.labelEn}
                            className={`w-9 h-9 rounded-lg overflow-hidden border-2 shrink-0 ${
                              quickCatIconImage === pic.dataUrl ? 'border-amber-400' : 'border-slate-800'
                            }`}
                          >
                            <img src={pic.dataUrl} alt={pic.labelEn} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-6 gap-1.5">
                        {AVAILABLE_ICONS.slice(0, 12).map((ico) => (
                          <button
                            key={ico.name}
                            type="button"
                            onClick={() => {
                              setQuickCatIcon(ico.name);
                              setQuickCatIconImage('');
                            }}
                            title={ico.label}
                            className={`h-8 rounded-lg border flex items-center justify-center transition-colors ${
                              !quickCatIconImage && quickCatIcon === ico.name
                                ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                            }`}
                          >
                            {renderCategoryIcon(ico.name, 'w-4 h-4')}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Optional Starter Sub-category */}
                    <div>
                      <label className="block text-[11px] text-slate-300 font-medium mb-1">
                        {isUrdu ? 'شروعاتی ذیلی سروس (اختیاری)' : 'Starter Sub-category (Optional)'}
                      </label>
                      <input
                        type="text"
                        value={quickCatStarterSub}
                        onChange={(e) => setQuickCatStarterSub(e.target.value)}
                        placeholder={isUrdu ? 'مثلاً: عمومی معاہدہ جات' : 'e.g. General Agreements'}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    {/* Optional Description */}
                    <textarea
                      rows={2}
                      value={quickCatDesc}
                      onChange={(e) => setQuickCatDesc(e.target.value)}
                      placeholder={isUrdu ? 'مختصر تفصیل لکھیں...' : 'Short note about this category...'}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white resize-none placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setQuickCatModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
                >
                  {isUrdu ? 'بند کریں' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isUrdu ? 'محفوظ کریں' : 'Save Category'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: ACTIVATE / DEACTIVATE PORTAL USER */}
      {userStatusConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                <span>
                  {userStatusConfirm.nextStatus === 'active'
                    ? isUrdu
                      ? 'صارف کو فعال کرنے کی تصدیق'
                      : 'Confirm Account Activation'
                    : isUrdu
                    ? 'صارف کو غیر فعال کرنے کی تصدیق'
                    : 'Confirm Account Deactivation'}
                </span>
              </h3>
              <button type="button" onClick={() => setUserStatusConfirm(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {userStatusConfirm.nextStatus === 'active'
                ? isUrdu
                  ? `کیا آپ "${userStatusConfirm.user.full_name}" (${userStatusConfirm.user.email}) کا اکاؤنٹ فعال کرنا چاہتے ہیں؟`
                  : `Activate "${userStatusConfirm.user.full_name}" (${userStatusConfirm.user.email}) so they can access authorized portal services?`
                : isUrdu
                ? `کیا آپ "${userStatusConfirm.user.full_name}" (${userStatusConfirm.user.email}) کا اکاؤنٹ غیر فعال کرنا چاہتے ہیں؟`
                : `Deactivate "${userStatusConfirm.user.full_name}" (${userStatusConfirm.user.email})? They will lose access to protected services until reactivated.`}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUserStatusConfirm(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs">
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = StorageService.changeVendorAccountStatus(
                    userStatusConfirm.user.id,
                    userStatusConfirm.nextStatus,
                    `Status updated via Admin Panel`,
                    currentUser.full_name,
                    currentUser.id
                  );
                  if (res.success) {
                    setUserActionNotice(
                      userStatusConfirm.nextStatus === 'active'
                        ? isUrdu
                          ? 'اکاؤنٹ فعال کر دیا گیا۔'
                          : 'Account activated successfully.'
                        : isUrdu
                        ? 'اکاؤنٹ غیر فعال کر دیا گیا۔'
                        : 'Account deactivated successfully.'
                    );
                    setTimeout(() => setUserActionNotice(null), 3500);
                  }
                  setUserStatusConfirm(null);
                  refreshAll();
                }}
                className={`px-4 py-2 rounded-lg text-white font-bold text-xs ${
                  userStatusConfirm.nextStatus === 'active'
                    ? 'bg-emerald-600 hover:bg-emerald-500'
                    : 'bg-amber-600 hover:bg-amber-500'
                }`}
              >
                {userStatusConfirm.nextStatus === 'active'
                  ? isUrdu
                    ? 'فعال کریں'
                    : 'Confirm Activate'
                  : isUrdu
                  ? 'غیر فعال کریں'
                  : 'Confirm Deactivate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: DELETE PORTAL USER */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                <span>{isUrdu ? 'صارف حذف کرنے کی تصدیق' : 'Confirm Delete User Account'}</span>
              </h3>
              <button type="button" onClick={() => setUserToDelete(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isUrdu
                ? `کیا آپ واقعی "${userToDelete.full_name}" (${userToDelete.email} · ${userToDelete.role}) کو مستقل طور پر حذف کرنا چاہتے ہیں؟ یہ عمل واپس نہیں ہو سکے گا۔`
                : `Permanently delete user "${userToDelete.full_name}" (${userToDelete.email} · ${userToDelete.role})? This removes their directory profile and cloud user record.`}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUserToDelete(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs">
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = StorageService.deletePortalUser(userToDelete.id, currentUser);
                  setUserToDelete(null);
                  if (!res.success) {
                    setUserActionNotice(res.error || 'Could not delete account.');
                  } else {
                    setUserActionNotice(isUrdu ? 'صارف اکاؤنٹ حذف کر دیا گیا۔' : 'User account permanently deleted.');
                  }
                  setTimeout(() => setUserActionNotice(null), 3500);
                  refreshAll();
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                {isUrdu ? 'مستقل حذف کریں' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMATION MODAL: DELETE PACKAGE */}
      {packageToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
                <Trash2 className="w-4 h-4" />
                <span>{isUrdu ? 'پیکج حذف کرنے کی تصدیق' : 'Confirm Delete Package'}</span>
              </h3>
              <button type="button" onClick={() => setPackageToDelete(null)} className="text-slate-400 hover:text-white">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {isUrdu
                ? `کیا آپ "${packageToDelete.name}" (${packageToDelete.price_pkr}) کو حذف کرنا چاہتے ہیں؟ اگر پرانی ہسٹری محفوظ رکھنی ہو تو صرف Archive کریں۔`
                : `Delete package "${packageToDelete.name}" (${packageToDelete.price_pkr}) from active catalog and server sync? (Use Archive if you prefer hiding it while keeping card history.)`}
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPackageToDelete(null)} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs">
                {isUrdu ? 'منسوخ' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  StorageService.deletePackage(packageToDelete.id, currentUser.full_name);
                  setPackageToDelete(null);
                  refreshAll();
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                {isUrdu ? 'پیکج حذف کریں' : 'Delete Package'}
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
};
