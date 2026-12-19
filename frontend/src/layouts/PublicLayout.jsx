import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandLogo, Button } from '../components/UI';
import { useAuth } from '../context/AuthContext';

export function PublicLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { label: 'Overview', to: '/' },
    { label: 'Methodology', to: '/#how-it-works' },
    { label: 'Capabilities', to: '/#features' },
    { label: 'About', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const handleNavClick = (e, to) => {
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = to.slice(2);
      if (window.location.pathname !== '/') {
        navigate('/');
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 150);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-ink">
      <header className="sticky top-0 z-40 border-b border-hairline bg-obsidian/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <BrandLogo />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13px]">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(e, item.to)}
                className="text-ink-muted hover:text-ink transition-colors font-medium tracking-wide"
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <Button size="sm" onClick={() => navigate('/dashboard')}>
                Dashboard
              </Button>
            ) : (
              <>
                <Link to="/login" className="text-[13px] font-medium text-ink-muted hover:text-ink px-3 py-2">
                  Sign In
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="gold">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-white/[0.04]"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-hairline bg-obsidian-elevated px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(e, item.to)}
                className="block py-2 text-sm text-ink-muted hover:text-emerald-mint"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 flex flex-col gap-2">
              {isAuthenticated ? (
                <Button onClick={() => { setMobileOpen(false); navigate('/dashboard'); }}>
                  Dashboard
                </Button>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="secondary" className="w-full">Sign In</Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)}>
                    <Button variant="gold" className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-hairline bg-obsidian-elevated/60 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5 space-y-4">
              <BrandLogo showTagline />
              <p className="text-sm text-ink-muted max-w-sm leading-relaxed">
                Predict Your Potential. Discover Your Worth. A full-stack campus placement
                intelligence monograph built with React, Three.js, FastAPI, and Scikit-learn.
              </p>
              <p className="text-[11px] font-mono text-gold/80 leading-relaxed max-w-md">
                DISCLOSURE · Salary estimates and benchmarks reflect a synthetic demonstration
                dataset for educational illustration — not guaranteed offers.
              </p>
            </div>
            <div className="md:col-span-3 md:col-start-7">
              <h4 className="eyebrow mb-4">Platform</h4>
              <ul className="space-y-2.5 text-sm text-ink-muted">
                <li><Link to="/" className="hover:text-ink transition-colors">Overview</Link></li>
                <li><Link to="/predict" className="hover:text-ink transition-colors">Salary Estimator</Link></li>
                <li><Link to="/analytics" className="hover:text-ink transition-colors">Analytics Center</Link></li>
                <li><Link to="/about" className="hover:text-ink transition-colors">About & ML</Link></li>
                <li><Link to="/contact" className="hover:text-ink transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div className="md:col-span-3">
              <h4 className="eyebrow mb-4">Architecture</h4>
              <ul className="space-y-2.5 text-xs font-mono text-ink-muted">
                <li>frontend/ · React + Vite + R3F</li>
                <li>backend/ · FastAPI + SQLAlchemy</li>
                <li>ml/ · Scikit-learn + Joblib</li>
                <li>db/ · SQLite (dev) / PostgreSQL</li>
                <li>reports/ · ReportLab PDF + Charts</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-ink-subtle">
            <span>© {new Date().getFullYear()} CAMPUSIQ 2.0</span>
            <span>OBSIDIAN EMERALD SYSTEM</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
