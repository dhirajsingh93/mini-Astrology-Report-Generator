import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  LayoutDashboard,
  PlusCircle,
  LogOut,
  Menu,
  X,
  User,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Sidebar({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/birth-details',
      label: 'New Birth Chart',
      icon: PlusCircle,
    },
  ];

  const renderNavLinks = (onNavigate) => (
    <nav className="space-y-1.5 px-3">
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
              isActive
                ? 'bg-gradient-to-r from-[#D8B46A]/18 to-violet-600/15 text-[#EAD19A] border border-[#D8B46A]/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent'
            }`
          }
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#080B18] text-slate-100 relative z-10">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-white/[0.08] bg-[#0B0F21]/90 backdrop-blur-xl">
        <div className="flex h-16 items-center px-6 border-b border-white/[0.06]">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#D8B46A]/25 to-violet-600/25 border border-[#D8B46A]/35">
              <Sparkles className="w-4 h-4 text-[#D8B46A]" />
            </div>
            <span className="font-display text-xl font-semibold tracking-wide">
              Astro<span className="text-[#D8B46A]">Verse</span>
            </span>
          </Link>
        </div>

        <div className="flex-1 py-6 overflow-y-auto">
          <p className="px-6 mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>
          {renderNavLinks()}
        </div>

        {/* Account Menu */}
        <div className="p-4 border-t border-white/[0.06]">
          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              className="w-full flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] px-3 py-2.5 text-left transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-full bg-violet-600/25 border border-violet-400/30 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-[#D8B46A]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-100 truncate">{user?.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 transition-transform ${
                  accountMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {accountMenuOpen && (
              <div className="mt-2 rounded-xl border border-white/10 bg-[#111732] p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="no-print lg:hidden sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.08] bg-[#080B18]/85 backdrop-blur-xl px-4">
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#D8B46A]" />
            <span className="font-display text-xl font-semibold">
              Astro<span className="text-[#D8B46A]">Verse</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="rounded-lg p-2 text-slate-300 hover:bg-white/[0.06]"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-[#0B0F21] border-r border-white/10 flex flex-col h-full z-10">
              <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.08]">
                <span className="font-display text-xl font-semibold">
                  Astro<span className="text-[#D8B46A]">Verse</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 py-6">{renderNavLinks(() => setMobileOpen(false))}</div>
              <div className="p-4 border-t border-white/[0.08] space-y-3">
                <div className="px-2">
                  <p className="text-xs font-semibold text-slate-200 truncate">{user?.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cosmic-btn-secondary w-full justify-center py-2.5 text-xs text-rose-300 border-rose-500/20"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-6 lg:px-10 py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
