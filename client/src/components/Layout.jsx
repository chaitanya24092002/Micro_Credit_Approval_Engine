import { NavLink, Outlet } from 'react-router-dom';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';

const linkClass = ({ isActive }) =>
  clsx(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-brand-600 text-white shadow-sm'
      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
  );

export function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 via-white to-brand-50/40 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div className="mx-auto flex min-h-full max-w-7xl gap-6 px-4 py-6 lg:px-8">
        <aside className="hidden w-56 shrink-0 flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/80 lg:flex">
          <div>
            <div className="flex items-center gap-2 px-1">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                M
              </div>
              <div>
                <div className="font-display text-sm font-semibold leading-tight">Micro-Credit</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Approval Engine</div>
              </div>
            </div>
            <nav className="mt-8 flex flex-col gap-1">
              <NavLink to="/" className={linkClass} end>
                Dashboard
              </NavLink>
              <NavLink to="/apply" className={linkClass}>
                New application
              </NavLink>
              <NavLink to="/history" className={linkClass}>
                History
              </NavLink>
              <NavLink to="/rules" className={linkClass}>
                Rule engine
              </NavLink>
              {isAdmin ? (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              ) : null}
            </nav>
          </div>
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
            <div className="font-medium text-slate-800 dark:text-slate-100">{user?.name}</div>
            <div className="truncate text-slate-500 dark:text-slate-400">{user?.email}</div>
            <div className="mt-1 inline-flex rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {user?.role}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <header className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                M
              </div>
              <div className="font-display text-sm font-semibold">Micro-Credit</div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
              >
                Sign out
              </button>
            </div>
          </header>

          <div className="lg:hidden">
            <nav className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white/80 p-2 dark:border-slate-800 dark:bg-slate-900/70">
              <NavLink to="/" className={linkClass} end>
                Home
              </NavLink>
              <NavLink to="/apply" className={linkClass}>
                Apply
              </NavLink>
              <NavLink to="/history" className={linkClass}>
                History
              </NavLink>
              <NavLink to="/rules" className={linkClass}>
                Rules
              </NavLink>
              {isAdmin ? (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              ) : null}
            </nav>
          </div>

          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
