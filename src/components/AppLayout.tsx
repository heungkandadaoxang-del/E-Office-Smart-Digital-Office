import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  FileText,
  FilePlus2,
  GitBranch,
  PenTool,
  QrCode,
  Archive,
  BarChart3,
  Bot,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  Clock,
  LogOut,
  Landmark,
  Users,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { ASSETS, roleLabels, useTranslation } from '../i18n';
import { PageRoute, UserRole, DocumentBox } from '../types';
import { AIChat } from './AIChat';
import { LanguageToggle } from './LanguageToggle';

interface AppLayoutProps {
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const {
    currentUser,
    switchRole,
    logout,
    activePage,
    setActivePage,
    documentBox,
    setDocumentBox,
    globalSearch,
    setGlobalSearch,
    documents,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    openDocument,
    setShow2FAModal,
    setShowSessionModal,
    floatingAIOpen,
    setFloatingAIOpen,
    hasPermission,
  } = useEOffice();

  const { language, t, formatNumber } = useTranslation();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [docsExpanded, setDocsExpanded] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mascotErr, setMascotErr] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const userMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const boxCounts = useMemo(() => {
    const active = documents.filter((d) => !d.isDeleted);
    return {
      inbox: active.filter((d) => d.box === 'inbox').length,
      outbox: active.filter((d) => d.box === 'outbox').length,
      internal: active.filter((d) => d.box === 'internal').length,
      drafts: active.filter((d) => d.box === 'drafts' || d.status === 'draft').length,
    };
  }, [documents]);

  const navigate = (page: PageRoute, box?: DocumentBox) => {
    if (box) setDocumentBox(box);
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const canSeeAdmin =
    currentUser?.role === 'admin' ||
    currentUser?.role === 'registrar' ||
    currentUser?.role === 'auditor';
  const canCreate = hasPermission('createDoc');

  const navItems: Array<{
    id: PageRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
    hasSubmenu?: boolean;
  }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard, visible: true },
    { id: 'documents', label: t.nav.documents, icon: FileText, visible: true, hasSubmenu: true },
    { id: 'create-document', label: t.nav.createDocument, icon: FilePlus2, visible: canCreate },
    { id: 'workflow', label: t.nav.workflow, icon: GitBranch, visible: true },
    { id: 'esignature', label: t.nav.esignature, icon: PenTool, visible: true },
    { id: 'qrcode', label: t.nav.qrcode, icon: QrCode, visible: true },
    { id: 'archive', label: t.nav.archive, icon: Archive, visible: true },
    { id: 'reports', label: t.nav.reports, icon: BarChart3, visible: true },
    { id: 'ai-assistant', label: t.nav.aiAssistant, icon: Bot, visible: true },
    { id: 'admin', label: t.nav.admin, icon: Settings, visible: canSeeAdmin },
  ];

  const renderSidebarLinks = (collapsed = false) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label={t.nav.mainNavLabel}>
      {navItems
        .filter((i) => i.visible)
        .map((item) => {
          const Icon = item.icon;
          const isActive =
            activePage === item.id ||
            (item.id === 'documents' && activePage === 'document-detail');

          if (item.hasSubmenu) {
            return (
              <div key={item.id}>
                <button
                  type="button"
                  title={collapsed ? item.label : undefined}
                  onClick={() => {
                    if (!collapsed) setDocsExpanded((p) => !p);
                    navigate('documents', 'all');
                  }}
                  className={`w-full flex items-center ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } gap-2.5 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#1E4FD8] text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="inline-flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform ${docsExpanded ? 'rotate-180' : ''}`}
                    />
                  )}
                </button>
                {!collapsed && docsExpanded && (
                  <div className="mt-1 ml-6 pl-3 border-l border-slate-200 space-y-0.5">
                    {(
                      [
                        { box: 'inbox', label: t.nav.inbox, count: boxCounts.inbox, dot: 'bg-[#1E4FD8]' },
                        { box: 'outbox', label: t.nav.outbox, count: boxCounts.outbox, dot: 'bg-[#F59E0B]' },
                        { box: 'internal', label: t.nav.internal, count: boxCounts.internal, dot: 'bg-[#22A06B]' },
                        { box: 'drafts', label: t.nav.drafts, count: boxCounts.drafts, dot: 'bg-slate-400' },
                      ] as Array<{ box: DocumentBox; label: string; count: number; dot: string }>
                    ).map((sub) => {
                      const subActive = activePage === 'documents' && documentBox === sub.box;
                      return (
                        <button
                          key={sub.box}
                          type="button"
                          onClick={() => navigate('documents', sub.box)}
                          className={`w-full flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                            subActive
                              ? 'text-[#1E4FD8] font-bold bg-[#1E4FD8]/[0.07]'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${sub.dot}`} />
                            <span className="truncate">{sub.label}</span>
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums shrink-0 ${
                              subActive
                                ? 'bg-[#1E4FD8] text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {formatNumber(sub.count)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center ${
                collapsed ? 'justify-center px-2' : 'gap-3 px-3'
              } py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#1E4FD8] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
    </nav>
  );

  return (
    <div className="min-h-screen eoffice-canvas-bg flex">
      {/* Desktop Left Sidebar (Collapsible) */}
      <aside
        className={`hidden lg:flex lg:flex-col shrink-0 bg-white border-r border-slate-200/80 sticky top-0 h-screen transition-all duration-200 ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div
          className={`h-16 border-b border-slate-100 flex items-center shrink-0 ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#1E4FD8] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Landmark className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
                {t.appName}
              </span>
            )}
          </div>
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label={t.common.collapseSidebar}
              title={t.common.collapseSidebar}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="px-3 pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label={t.common.expandSidebar}
              title={t.common.expandSidebar}
              className="p-2 rounded-xl text-slate-500 hover:text-[#1E4FD8] hover:bg-slate-100 transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        {renderSidebarLinks(sidebarCollapsed)}

        {/* Sidebar Bottom User Role Card */}
        {currentUser && (
          <div className="p-3 border-t border-slate-100">
            <div
              className={`rounded-xl bg-slate-50 border border-slate-200/60 flex items-center ${
                sidebarCollapsed ? 'justify-center p-2' : 'gap-2.5 p-3'
              }`}
              title={sidebarCollapsed ? `${currentUser.name} (${roleLabels[currentUser.role][language]})` : undefined}
            >
              <span
                className="w-8 h-8 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                style={{ backgroundColor: currentUser.avatarColor }}
              >
                {currentUser.initials}
              </span>
              {!sidebarCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {roleLabels[currentUser.role][language]}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Mobile / Tablet Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl">
            <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#1E4FD8] text-white flex items-center justify-center">
                  <Landmark className="w-4 h-4" />
                </div>
                <span className="text-base font-bold text-slate-900">{t.appName}</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t.nav.closeMenu}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* Mobile Menu Language Toggle */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <span className="text-xs font-semibold text-slate-600">{t.nav.languageLabel}</span>
              <LanguageToggle size="sm" />
            </div>
            {renderSidebarLinks(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.nav.openMenu}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setActivePage('documents');
              }}
              className="relative flex-1 max-w-md"
            >
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  if (activePage !== 'documents' && e.target.value.trim().length > 1) {
                    setActivePage('documents');
                  }
                }}
                placeholder={t.topbar.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#1E4FD8] focus:outline-none transition-colors"
              />
            </form>
          </div>

          {/* Right Controls: Language Toggle [ ລາວ | EN ], Notifications, Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageToggle size="sm" />

            {/* Notification Bell */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label={t.topbar.notifications}
                className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{t.topbar.notifications}</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] font-semibold text-[#1E4FD8] hover:underline"
                      >
                        {t.topbar.markAllRead}
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <p className="px-4 py-6 text-center text-xs text-slate-400">
                        {t.topbar.noNotifications}
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.documentId) openDocument(n.documentId);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                            !n.read ? 'bg-[#1E4FD8]/[0.03]' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">{n.title[language]}</p>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {n.timestamp[language]}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                            {n.description[language]}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70">
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        setActivePage('notifications');
                      }}
                      className="w-full text-center text-xs font-semibold text-[#1E4FD8] hover:underline"
                    >
                      {t.edoc.viewAllNotifications}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar Menu */}
            {currentUser && (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((p) => !p)}
                  aria-label={t.topbar.profileMenu}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 transition-colors"
                >
                  <span
                    className="w-8 h-8 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: currentUser.avatarColor }}
                  >
                    {currentUser.initials}
                  </span>
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-bold text-slate-900 leading-none truncate max-w-[120px]">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-none">
                      {roleLabels[currentUser.role][language]}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-40">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                    </div>

                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="px-1 text-[11px] font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                        <Users className="w-3 h-3" />
                        <span>{t.topbar.switchRole}</span>
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            'creator',
                            'reviewer',
                            'approver',
                            'director',
                            'registrar',
                            'legal_finance',
                            'auditor',
                            'admin',
                          ] as UserRole[]
                        ).map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => {
                              switchRole(role);
                              setUserMenuOpen(false);
                            }}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold text-left truncate transition-colors ${
                              currentUser.role === role
                                ? 'bg-[#1E4FD8] text-white'
                                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {roleLabels[role][language]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="py-1 px-2 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShow2FAModal(true);
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#22A06B]" />
                        <span>{t.topbar.security2FA}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowSessionModal(true);
                          setUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Clock className="w-4 h-4 text-[#F59E0B]" />
                        <span>{t.topbar.sessionNotice}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>{t.topbar.signOut}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label={t.nav.mobileNavLabel}
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/80 grid grid-cols-5 px-1"
      >
        {[
          { id: 'dashboard' as PageRoute, label: t.nav.dashboard, icon: LayoutDashboard },
          { id: 'documents' as PageRoute, label: t.nav.documents, icon: FileText },
          { id: 'create-document' as PageRoute, label: t.nav.createDocument, icon: FilePlus2 },
          { id: 'workflow' as PageRoute, label: t.nav.workflow, icon: GitBranch },
          { id: 'ai-assistant' as PageRoute, label: t.nav.aiShort, icon: Bot },
        ].map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${
                active ? 'text-[#1E4FD8]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-[62px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Floating AI Chat Button & Drawer (Every Page) */}
      {activePage !== 'ai-assistant' && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40">
          {floatingAIOpen && (
            <div className="mb-3 w-[340px] sm:w-[410px] max-w-[calc(100vw-2rem)] shadow-2xl rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-4 py-3 bg-[#1E4FD8] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full overflow-hidden bg-white shrink-0 flex items-center justify-center">
                    {!mascotErr ? (
                      <img
                        src={ASSETS.aiMascot}
                        alt={t.ai.title}
                        referrerPolicy="no-referrer"
                        onError={() => setMascotErr(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Bot className="w-4 h-4 text-[#1E4FD8]" />
                    )}
                  </div>
                  <span className="text-xs font-bold">{t.nav.aiAssistant}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFloatingAIOpen(false)}
                  aria-label={t.ai.closeAIChat}
                  className="p-1 rounded-lg hover:bg-white/15"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <AIChat compact />
            </div>
          )}

          <button
            type="button"
            onClick={() => setFloatingAIOpen(!floatingAIOpen)}
            aria-label={t.ai.openAIChat}
            className="ml-auto flex items-center gap-2.5 pl-2 pr-4 py-2 rounded-full bg-[#1E4FD8] hover:bg-[#173EB0] text-white shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="w-9 h-9 rounded-full overflow-hidden bg-white flex items-center justify-center shrink-0">
              {!mascotErr ? (
                <img
                  src={ASSETS.aiMascot}
                  alt={t.ai.title}
                  referrerPolicy="no-referrer"
                  onError={() => setMascotErr(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Bot className="w-5 h-5 text-[#1E4FD8]" />
              )}
            </span>
            <span className="text-xs font-semibold whitespace-nowrap hidden sm:inline">
              {t.nav.aiAssistant}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
