import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Shield, Sun, Moon, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.jsx';

export default function Home() {
  const navigate = useNavigate();
  const { darkMode, toggleTheme } = useTheme();
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [adminExists, setAdminExists] = useState(true);

  useEffect(() => {
    const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/api$/, '');
    fetch(`${apiBase}/api/auth/admin-exists`)
      .then((r) => r.json())
      .then((d) => setAdminExists(Boolean(d.exists)))
      .catch(() => setAdminExists(true));
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy font-bold text-white dark:bg-sky dark:text-navy">
              LF
            </div>
            <div>
              <p className="font-display text-base font-bold text-navy dark:text-white">
                Lost &amp; Found
              </p>
              <p className="text-xs text-muted dark:text-slate-400">Smart Campus</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-slate-200 p-2 text-navy transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link to="/login" className="btn-ghost">
              Sign in
            </Link>
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className="btn-primary"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-4 py-20 text-center sm:px-6">
        <span className="rounded-full bg-sky-soft px-4 py-1 text-xs font-semibold text-sky-deep dark:bg-sky/15 dark:text-sky">
          Campus Recovery Portal
        </span>
        <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-navy dark:text-white sm:text-5xl">
          Find lost campus items faster and safer.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted dark:text-slate-400">
          Report lost or found belongings, verify ownership claims, and manage campus handovers from one place.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setShowRoleModal(true)}
            className="btn-primary"
          >
            Get Started
          </button>
          <Link to="/login" className="btn-ghost">
            Sign in to Account
          </Link>
        </div>
      </main>

      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setShowRoleModal(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-navy dark:hover:bg-slate-800 dark:hover:text-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <h2 className="font-display text-xl font-bold text-navy dark:text-white">
              Choose Account Type
            </h2>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">
              Aap kis type ka account banana chahte hain?
            </p>

            <div className="mt-5 space-y-3">
              <button
                type="button"
                onClick={() => navigate('/register?role=student')}
                className="flex w-full items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-sky hover:bg-sky-soft/40 dark:border-slate-700 dark:hover:border-sky dark:hover:bg-slate-800"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-sky-soft text-sky-deep dark:bg-sky/15 dark:text-sky">
                  <GraduationCap size={22} />
                </div>
                <div>
                  <p className="font-semibold text-navy dark:text-white">Student Account</p>
                  <p className="text-xs text-muted dark:text-slate-400">
                    Items report karein, search karein aur claims submit karein.
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={adminExists}
                onClick={() => navigate('/register?role=admin')}
                className="flex w-full items-center gap-4 rounded-xl border border-slate-200 p-4 text-left transition hover:border-sky hover:bg-sky-soft/40 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:hover:border-sky dark:hover:bg-slate-800"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-navy/10 text-navy dark:bg-slate-800 dark:text-slate-200">
                  <Shield size={22} />
                </div>
                <div>
                  <p className="font-semibold text-navy dark:text-white">Admin Account</p>
                  <p className="text-xs text-muted dark:text-slate-400">
                    {adminExists
                      ? 'Admin pehle se registered hai (sirf 1 admin allowed hai).'
                      : 'Campus dashboard, claims aur students manage karein.'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}