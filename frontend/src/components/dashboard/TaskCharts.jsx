/**
 * Recharts dashboard visualizations:
 * 1. Task breakdown by Status (Donut chart)
 * 2. Loaded tasks breakdown by Priority (Bar chart)
 */

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import { useThemeStore } from '../../store/useThemeStore';
import EmptyState from '../common/EmptyState';

const STATUS_COLORS = {
  Pending: '#f59e0b',
  'In Progress': '#0ea5e9',
  Completed: '#10b981',
};

const PRIORITY_COLORS = {
  Low: '#10b981',
  Medium: '#f59e0b',
  High: '#f43f5e',
};

function CustomTooltip({ active, payload, label, isDark }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs shadow-lg ${
        isDark
          ? 'border-slate-700 bg-slate-800 text-slate-100'
          : 'border-slate-200 bg-white text-slate-800'
      }`}
    >
      <p className="font-semibold">{label || item.name}</p>
      <p className="mt-0.5 text-slate-500 dark:text-slate-300">
        Tasks: <span className="font-bold text-slate-900 dark:text-white">{item.value}</span>
      </p>
    </div>
  );
}

export default function TaskCharts({ stats, tasks }) {
  const isDark = useThemeStore((state) => state.isDark);

  const statusData = [
    { name: 'Pending', value: stats?.pending || 0 },
    { name: 'In Progress', value: stats?.inProgress || 0 },
    { name: 'Completed', value: stats?.completed || 0 },
  ].filter((item) => item.value > 0);

  const priorityCounts = { Low: 0, Medium: 0, High: 0 };
  for (const task of tasks || []) {
    if (priorityCounts[task.priority] !== undefined) {
      priorityCounts[task.priority] += 1;
    }
  }

  const priorityData = [
    { name: 'Low', count: priorityCounts.Low },
    { name: 'Medium', count: priorityCounts.Medium },
    { name: 'High', count: priorityCounts.High },
  ];

  const hasStatusData = statusData.length > 0;
  const hasPriorityData = (tasks || []).length > 0;
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Status Donut Chart */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Tasks by Status
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Overall progress across all your tasks
            </p>
          </div>
          <PieChartIcon className="h-4 w-4 text-slate-400" />
        </div>

        {hasStatusData ? (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-56 w-full sm:w-3/5">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={4}
                    strokeWidth={0}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip isDark={isDark} />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex w-full flex-col gap-2.5 sm:w-2/5">
              {['Pending', 'In Progress', 'Completed'].map((status) => {
                const value =
                  status === 'Pending'
                    ? stats?.pending || 0
                    : status === 'In Progress'
                      ? stats?.inProgress || 0
                      : stats?.completed || 0;
                const percent = stats?.total ? Math.round((value / stats.total) * 100) : 0;

                return (
                  <div
                    key={status}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[status] }}
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {status}
                      </span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {value}{' '}
                      <span className="font-normal text-slate-400">({percent}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={PieChartIcon}
            title="No task data yet"
            description="Create your first task to see your completion breakdown."
          />
        )}
      </div>

      {/* Priority Bar Chart */}
      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Tasks by Priority
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Priority distribution across current view
            </p>
          </div>
          <BarChart3 className="h-4 w-4 text-slate-400" />
        </div>

        {hasPriorityData ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityData}
                margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: tickColor, fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={<CustomTooltip isDark={isDark} />}
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(99,102,241,0.06)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={56}>
                  {priorityData.map((entry) => (
                    <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <EmptyState
            icon={BarChart3}
            title="No matching tasks"
            description="Adjust your filters or add a task to visualize priorities."
          />
        )}
      </div>
    </div>
  );
}
