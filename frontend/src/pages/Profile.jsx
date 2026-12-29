/**
 * User Profile & Preferences page.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, LogOut, Mail, Moon, ShieldCheck, Sun, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';
import { useThemeStore } from '../store/useThemeStore';
import { formatDate } from '../components/common/Badges';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Profile() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const stats = useTaskStore((state) => state.stats);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks({ page: 1, limit: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Account Summary Card */}
      <section className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600" />
        <div className="px-6 pb-6">
          <div className="-mt-11 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-gradient-to-br from-indigo-600 to-violet-600 text-2xl font-extrabold text-white shadow-lg dark:border-slate-900">
                {getInitials(user?.name)}
              </div>
              <div className="pb-1">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  {user?.name || 'User'}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30">
              <ShieldCheck className="h-3.5 w-3.5" />
              JWT Authenticated
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-5 dark:border-slate-800 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Full Name
                </p>
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                  {user?.name || '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Mail className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Email
                </p>
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                  {user?.email || '—'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Calendar className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Member Since
                </p>
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                  {user?.createdAt ? formatDate(user.createdAt) : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Task Snapshot */}
      <section className="card p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Your Task Snapshot</h3>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Total', value: stats.total, color: 'text-indigo-600 dark:text-indigo-400' },
            { label: 'Pending', value: stats.pending, color: 'text-amber-600 dark:text-amber-400' },
            { label: 'In Progress', value: stats.inProgress, color: 'text-sky-600 dark:text-sky-400' },
            { label: 'Completed', value: stats.completed, color: 'text-emerald-600 dark:text-emerald-400' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-slate-50 p-3.5 text-center dark:bg-slate-800/60"
            >
              <p className={`text-2xl font-extrabold ${item.color}`}>{item.value}</p>
              <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Appearance & Session */}
      <section className="card divide-y divide-slate-200/80 dark:divide-slate-800">
        <div className="flex items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-amber-300">
              {isDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">Appearance</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Currently using {isDark ? 'Dark' : 'Light'} mode (saved in your browser).
              </p>
            </div>
          </div>

          <button type="button" onClick={toggleTheme} className="btn-secondary text-xs">
            Switch to {isDark ? 'Light' : 'Dark'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Sign Out</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Clears your JWT session and cached task data from this device.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500/40 dark:bg-rose-500 dark:hover:bg-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </section>
    </div>
  );
}
