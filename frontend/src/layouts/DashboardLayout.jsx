import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Compass,
  Gauge,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  Target,
  UserCircle,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/UI';
import { AssistantWidget } from '../components/AssistantWidget';
import { useAuth } from '../context/AuthContext';

const SIDEBAR_GROUPS = [
  {
    label: 'Intelligence',
    items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Salary Prediction', to: '/predict', icon: Calculator },
      { label: 'What-If Simulator', to: '/simulator', icon: SlidersHorizontal },
    ],
  },
  {
    label: 'Diagnostics',
    items: [
      { label: 'Skill Analyzer', to: '/skills', icon: Target },
      { label: 'Readiness Score', to: '/readiness', icon: Gauge },
      { label: 'Career Roadmap', to: '/roadmap', icon: Compass },
      { label: 'Company Insights', to: '/insights', icon: Building2 },
    ],
  },
  {
    label: 'Archive & Account',
    items: [
      { label: 'Analytics Center', to: '/analytics', icon: BarChart3 },
      { label: 'Prediction History', to: '/history', icon: History },
      { label: 'My Profile', to: '/profile', icon: UserCircle },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

export function DashboardLayout({ children, title, subtitle }) {
  const { user, profile, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/history?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-hairline">
        <Link to="/" className="overflow-hidden">
          {collapsed && !isMobile ? (
            <div className="w-8 h-8 rounded-lg border border-emerald/40 bg-obsidian-elevated flex items-center justify-center font-mono text-xs font-semibold text-gold">
              IQ
            </div>
          ) : (
            <BrandLogo size="sm" showTagline />
          )}
        </Link>
        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-white/[0.04]"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="p-1.5 text-ink-muted hover:text-ink">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1">
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-subtle">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'text-ink bg-emerald/[0.09]'
                        : 'text-ink-muted hover:text-ink hover:bg-white/[0.03]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-emerald" />
                      )}
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-emerald' : 'text-ink-muted'
                        }`}
                      />
                      {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-hairline">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] text-ink-muted hover:text-rose-200 hover:bg-rose-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-obsidian text-ink">
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-hairline bg-obsidian-elevated/95 transition-all duration-300 sticky top-0 h-screen ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/75" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 max-w-[82vw] bg-obsidian-elevated border-r border-hairline h-full z-10">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-hairline bg-obsidian/90 backdrop-blur-md px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-white/[0.04]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="truncate">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-gold truncate">
                {title || 'Workspace'}
              </p>
              {subtitle && <p className="text-xs text-ink-muted truncate mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative">
              <Search className="w-3.5 h-3.5 text-ink-subtle absolute left-3" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history…"
                className="w-44 lg:w-56 rounded-lg bg-obsidian-elevated border border-hairline pl-8 pr-3 py-1.5 text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-emerald/45"
              />
            </form>

            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setMenuOpen(false);
                }}
                className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-white/[0.04] relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 glass-panel rounded-xl p-3.5 z-40">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold mb-2.5">
                    System Status
                  </p>
                  <div className="space-y-2 text-xs text-ink-muted">
                    <p className="pb-2 border-b border-hairline">
                      Pipeline running on synthetic demonstration data. Re-run predictions anytime after updating your profile.
                    </p>
                    <p className="font-mono text-[11px]">
                      Branch: <span className="text-emerald-mint">{profile?.branch || 'CSE'}</span> · CGPA:{' '}
                      <span className="text-gold">{profile?.cgpa ?? '-'}</span>
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-hairline bg-obsidian-elevated px-2.5 py-1.5 hover:border-emerald/35 transition-colors"
              >
                <div className="w-6 h-6 rounded-md bg-emerald-deep border border-emerald/40 flex items-center justify-center font-mono text-[11px] font-semibold text-gold">
                  {(user?.full_name || 'S').charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline text-xs font-medium text-ink max-w-[110px] truncate">
                  {user?.full_name || 'Student'}
                </span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-44 glass-panel rounded-xl p-1.5 z-40 text-xs">
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-ink-muted hover:text-ink hover:bg-white/[0.04]"
                  >
                    My Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-md text-ink-muted hover:text-ink hover:bg-white/[0.04]"
                  >
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-3 py-2 rounded-md text-rose-300 hover:bg-rose-500/10"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <AssistantWidget />
    </div>
  );
}
