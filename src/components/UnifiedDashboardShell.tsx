import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { PortalHeroBanner, PortalBannerRole } from './PortalHeroBanner';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';

export interface UnifiedNavItem {
  key: string;
  labelEn: string;
  labelUr: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  locked?: boolean;
}

export interface UnifiedNavGroup {
  id: string;
  labelEn?: string;
  labelUr?: string;
  items: UnifiedNavItem[];
}

interface UnifiedDashboardShellProps {
  currentUser: User;
  lang: 'ur' | 'en';
  bannerId: string;
  roleType: PortalBannerRole;
  headline: string;
  badgeText?: string;
  description: string;
  sealTag: string;
  bannerActions?: React.ReactNode;
  bannerBottomBar?: React.ReactNode;
  navGroups: UnifiedNavGroup[];
  activeKey: string;
  onSelectKey: (key: string) => void;
  sidebarFooterExtra?: React.ReactNode;
  onExitToHome: () => void;
  exitLabelEn?: string;
  exitLabelUr?: string;
  contentWrapperClassName?: string;
  topNotices?: React.ReactNode;
  children: React.ReactNode;
}

export const UnifiedDashboardShell: React.FC<UnifiedDashboardShellProps> = ({
  currentUser,
  lang,
  bannerId,
  roleType,
  headline,
  badgeText,
  description,
  sealTag,
  bannerActions,
  bannerBottomBar,
  navGroups,
  activeKey,
  onSelectKey,
  sidebarFooterExtra,
  onExitToHome,
  exitLabelEn = 'Public Portal',
  exitLabelUr = 'مرکزی صفحہ',
  contentWrapperClassName = '',
  topNotices,
  children,
}) => {
  const isUrdu = lang === 'ur';
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [activeKey]);

  const renderNavItem = (item: UnifiedNavItem, showLabels: boolean) => {
    const Icon = item.icon;
    const active = activeKey === item.key;

    return (
      <button
        key={item.key}
        type="button"
        onClick={() => {
          onSelectKey(item.key);
          setMobileNavOpen(false);
        }}
        className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl font-medium transition-colors ${
          active
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold shadow-2xs dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
        }`}
        title={isUrdu ? item.labelUr : item.labelEn}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              active ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-400'
            }`}
          />
          {showLabels && <span className="truncate">{isUrdu ? item.labelUr : item.labelEn}</span>}
        </span>

        {showLabels && item.locked ? (
          <Lock className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 shrink-0" />
        ) : (
          showLabels &&
          item.badge !== undefined &&
          item.badge > 0 && (
            <span
              className={`text-[10px] font-mono font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                active
                  ? 'bg-emerald-700 text-white dark:bg-emerald-500/25 dark:text-emerald-200'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {item.badge}
            </span>
          )
        )}
      </button>
    );
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const showLabels = isMobileDrawer || !sidebarCollapsed;
    return (
      <div className="flex flex-col h-full">
        {/* Unified Header */}
        <div className="px-4 h-12 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0 bg-white dark:bg-slate-900">
          {showLabels && (
            <div className="min-w-0 text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
              {isUrdu ? 'ورک اسپیس مینو' : 'Workspace Menu'}
            </div>
          )}
          {!isMobileDrawer && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden lg:inline-flex p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
            </button>
          )}
          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              aria-label="Close Menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Unified Scrollable Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
          {navGroups.map((group, idx) => {
            if (group.items.length === 0) return null;
            return (
              <div
                key={group.id}
                className={`space-y-1 ${
                  idx > 0 ? 'pt-2.5 border-t border-slate-200/80 dark:border-slate-800/80' : ''
                }`}
              >
                {showLabels && (group.labelEn || group.labelUr) && (
                  <div className="px-2.5 pb-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold truncate">
                    {isUrdu ? group.labelUr || group.labelEn : group.labelEn || group.labelUr}
                  </div>
                )}
                {group.items.map((item) => renderNavItem(item, showLabels))}
              </div>
            );
          })}
        </nav>

        {/* Unified Sidebar Footer */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0 bg-slate-50/70 dark:bg-slate-900">
          {showLabels && sidebarFooterExtra}
          <button
            type="button"
            onClick={() => {
              setMobileNavOpen(false);
              onExitToHome();
            }}
            className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            {isUrdu ? <ArrowRight className="w-3.5 h-3.5 shrink-0" /> : <ArrowLeft className="w-3.5 h-3.5 shrink-0" />}
            {showLabels && <span className="truncate">{isUrdu ? exitLabelUr : exitLabelEn}</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`flex-1 bg-transparent text-inherit min-h-[calc(100vh-4rem)] flex flex-col ${
        isUrdu ? 'font-urdu' : 'font-sans'
      }`}
    >
      {/* Unified Compact Emerald Portal Banner Across All User Roles */}
      <PortalHeroBanner
        id={bannerId}
        roleType={roleType}
        variant="compact"
        isUrdu={isUrdu}
        leadingControl={
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/25 shrink-0"
            aria-label="Open Workspace Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        }
        headline={headline}
        badgeText={badgeText}
        description={description}
        sealSubtitle=""
        sealTag={`${currentUser.full_name.replace(/\s*\(vendor chamber\)\s*/gi, '').trim()} ${
          roleType === 'VENDOR'
            ? currentUser.vendor_code || currentUser.id
            : currentUser.id
        }`}
        sealMetaLine={undefined}
        actions={bannerActions}
        bottomBar={bannerBottomBar}
      />

      {/* Unified Centered Max-7XL Shell */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Sticky Desktop Sidebar Card (Identical 260px/72px Geometry) */}
        <aside
          className={`hidden lg:flex flex-col bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl shadow-xs shrink-0 transition-all duration-200 overflow-hidden lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] ${
            sidebarCollapsed ? 'w-[72px]' : 'w-[260px]'
          }`}
        >
          {renderSidebarContent(false)}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/45 backdrop-blur-xs">
            <aside className="w-[260px] bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-xl">
              {renderSidebarContent(true)}
            </aside>
            <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
          </div>
        )}

        {/* Main Workspace Content Column */}
        <div className={`flex-1 flex flex-col min-w-0 ${contentWrapperClassName}`}>
          {topNotices}
          <div className="w-full space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
};
