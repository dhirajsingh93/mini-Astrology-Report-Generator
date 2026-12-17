import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Sparkles, LayoutDashboard, LogOut, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.08] bg-[#080B18]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D8B46A]/25 to-violet-600/25 border border-[#D8B46A]/35 group-hover:border-[#D8B46A]/65 transition-colors">
            <Sparkles className="w-4 h-4 text-[#D8B46A]" />
          </div>
          <span className="font-display text-2xl font-semibold tracking-wide text-slate-100">
            Astro<span className="text-[#D8B46A]">Verse</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7 text-sm text-slate-300">
          <a href="/#features" className="hover:text-[#D8B46A] transition-colors">
            Features
          </a>
          <a href="/#how-it-works" className="hover:text-[#D8B46A] transition-colors">
            How It Works
          </a>
          <a href="/#benefits" className="hover:text-[#D8B46A] transition-colors">
            Precision
          </a>
        </nav>

        {/* Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="cosmic-btn-secondary py-2 px-4 text-xs">
                <LayoutDashboard className="w-4 h-4 text-[#D8B46A]" />
                <span>{user?.name?.split(' ')[0] || 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link to="/register" className="cosmic-btn-primary py-2.5 px-4 text-xs">
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden rounded-lg p-2 text-slate-300 hover:bg-white/[0.06]"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#0B0F22] px-4 py-4 space-y-3">
          <a
            href="/#features"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-300 hover:text-[#D8B46A]"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-300 hover:text-[#D8B46A]"
          >
            How It Works
          </a>
          <a
            href="/#benefits"
            onClick={() => setMobileOpen(false)}
            className="block py-2 text-sm text-slate-300 hover:text-[#D8B46A]"
          >
            Precision
          </a>
          <div className="pt-2 border-t border-white/[0.08] flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="cosmic-btn-primary w-full justify-center"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Go to Dashboard</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="cosmic-btn-secondary w-full justify-center"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="cosmic-btn-secondary w-full justify-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="cosmic-btn-primary w-full justify-center"
                >
                  Generate Your Birth Chart
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
