/**
 * KPI stat card for the Dashboard overview.
 */

const TONE_STYLES = {
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    accent: 'from-indigo-500 to-violet-500',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    accent: 'from-amber-400 to-orange-500',
  },
  sky: {
    iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    accent: 'from-sky-400 to-blue-600',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    accent: 'from-emerald-400 to-teal-500',
  },
};

export default function StatCard({ label, value, icon: Icon, tone = 'indigo', subtitle }) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.indigo;

  return (
    <div className="card group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${styles.accent} opacity-80`}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition group-hover:scale-105 ${styles.iconBg}`}
        >
          {Icon && <Icon className="h-5 w-5" />}
        </div>
      </div>
    </div>
  );
}
