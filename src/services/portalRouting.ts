import { PortalFeatureKey, User } from '../types';
import { StorageService, isAdminAccount } from './storage';

export type PortalView =
  | 'home'
  | 'admin'
  | 'vendor'
  | 'workspace'
  | 'resume'
  | 'qr-print'
  | 'office-management'
  | 'calculator'
  | 'revenue-hub'
  | 'survey-calculator';
export type PortalInterfaceMode = 'public' | 'admin' | 'vendor' | 'workspace';

export const VIEW_PATHS: Record<PortalView, string> = {
  home: '/',
  admin: '/admin',
  vendor: '/vendor',
  workspace: '/workspace',
  resume: '/resume',
  'qr-print': '/qr-print',
  'office-management': '/office-management',
  calculator: '/calculator',
  'revenue-hub': '/revenue-hub',
  'survey-calculator': '/survey-calculator',
};

export function getInterfaceModeForView(view: PortalView): PortalInterfaceMode {
  if (view === 'admin') return 'admin';
  if (view === 'vendor') return 'vendor';
  if (view === 'workspace') return 'workspace';
  return 'public';
}

export function getDashboardViewForUser(user: User | null): PortalView {
  if (!user) return 'home';
  if (isAdminAccount(user) && user.is_active !== false) return 'admin';
  if (user.role === 'vendor' && user.status === 'active') return 'vendor';
  return 'workspace';
}

export function resolveViewFromPathname(pathname: string): PortalView {
  const clean = (pathname || '/').toLowerCase().replace(/\/+$/, '') || '/';
  if (clean === '/admin' || clean.startsWith('/admin/')) return 'admin';
  if (clean === '/vendor' || clean.startsWith('/vendor/')) return 'vendor';
  if (
    clean === '/workspace' ||
    clean.startsWith('/workspace/') ||
    clean === '/dashboard' ||
    clean.startsWith('/dashboard/')
  ) {
    return 'workspace';
  }
  if (clean === '/resume' || clean.startsWith('/resume/')) return 'resume';
  if (clean === '/qr-print' || clean.startsWith('/qr-print/')) return 'qr-print';
  if (clean === '/office-management' || clean.startsWith('/office-management/')) {
    return 'office-management';
  }
  if (clean === '/calculator' || clean.startsWith('/calculator/')) return 'calculator';
  if (clean === '/revenue-hub' || clean.startsWith('/revenue-hub/')) return 'revenue-hub';
  if (clean === '/survey-calculator' || clean.startsWith('/survey-calculator/')) {
    return 'survey-calculator';
  }
  return 'home';
}

export function getPathnameForView(view: PortalView): string {
  return VIEW_PATHS[view] || '/';
}

export interface PortalAccessCheck {
  allowed: boolean;
  reason?: 'LOGIN_REQUIRED' | 'ROLE_RESTRICTED' | 'ADMIN_ONLY' | 'ACTIVE_VENDOR_ONLY';
  fallbackView: PortalView;
  messageEn?: string;
  messageUr?: string;
}

const VIEW_FEATURE_MAP: Partial<Record<PortalView, PortalFeatureKey>> = {
  resume: 'resume_builder',
  'qr-print': 'qr_print',
  calculator: 'calculators',
  'revenue-hub': 'hub_modules',
  'survey-calculator': 'survey_calculator',
};

/**
 * Enforces unified portal routing & role-based permissions:
 * 1. Public Home ('home'): identical storefront layout for Guests and all 3 user types
 * 2. Portal Tool Views ('resume' | 'qr-print' | 'calculator' | 'revenue-hub' | 'survey-calculator'): checked via StorageService.canUserAccessFeature
 * 3. Admin Panel ('admin'): strictly restricted to active Admin accounts (super_admin | admin_user)
 * 4. Vendor Dashboard ('vendor'): strictly restricted to active registered Vendors
 * 5. User Workspace ('workspace'): accessible to any authenticated user
 */
export function canAccessPortalView(user: User | null, targetView: PortalView): PortalAccessCheck {
  if (targetView === 'home') {
    return { allowed: true, fallbackView: 'home' };
  }

  // Counter QR Print Studio & ?shop=... walk-in customer scans remain directly accessible
  if (targetView === 'qr-print') {
    return { allowed: true, fallbackView: 'qr-print' };
  }

  const featureKey = VIEW_FEATURE_MAP[targetView];
  if (featureKey) {
    const check = StorageService.canUserAccessFeature(user, featureKey);
    if (check.allowed) {
      return { allowed: true, fallbackView: targetView };
    }
    return {
      allowed: false,
      reason:
        check.reason === 'LOGIN_REQUIRED'
          ? 'LOGIN_REQUIRED'
          : check.reason === 'INACTIVE_VENDOR'
          ? 'ACTIVE_VENDOR_ONLY'
          : 'ROLE_RESTRICTED',
      fallbackView: 'home',
      messageEn: check.messageEn,
      messageUr: check.messageUr,
    };
  }

  if (targetView === 'admin') {
    if (!user) {
      return { allowed: false, reason: 'LOGIN_REQUIRED', fallbackView: 'home' };
    }
    if (!isAdminAccount(user) || user.is_active === false) {
      return {
        allowed: false,
        reason: 'ADMIN_ONLY',
        fallbackView: 'home',
      };
    }
    return { allowed: true, fallbackView: 'admin' };
  }

  if (targetView === 'vendor') {
    if (!user) {
      return { allowed: false, reason: 'LOGIN_REQUIRED', fallbackView: 'home' };
    }
    if (user.role !== 'vendor' || user.status !== 'active') {
      return {
        allowed: false,
        reason: 'ACTIVE_VENDOR_ONLY',
        fallbackView: 'home',
      };
    }
    return { allowed: true, fallbackView: 'vendor' };
  }

  if (targetView === 'office-management') {
    if (!user) {
      return {
        allowed: false,
        reason: 'LOGIN_REQUIRED',
        fallbackView: 'home',
        messageUr: 'دفتر مینجمنٹ سسٹم استعمال کرنے کے لیے اپنے رجسٹرڈ وینڈر / دفتری اکاؤنٹ سے لاگ اِن کریں۔',
        messageEn: 'Please sign in with your registered vendor or office account to open the Office Management System.',
      };
    }
    return { allowed: true, fallbackView: 'office-management' };
  }

  if (targetView === 'workspace') {
    if (!user) {
      return { allowed: false, reason: 'LOGIN_REQUIRED', fallbackView: 'home' };
    }
    return { allowed: true, fallbackView: 'workspace' };
  }

  return { allowed: true, fallbackView: 'home' };
}

export function getDefaultLandingViewForUser(_user: User | null): PortalView {
  return 'home';
}
