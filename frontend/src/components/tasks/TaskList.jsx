/**
 * Responsive task collection renderer:
 * - Desktop (`md+`): clean data table
 * - Mobile (`<md`): stacked touch-friendly cards
 */

import { Calendar, ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  OverdueBadge,
  PriorityBadge,
  StatusBadge,
  formatDate,
  isTaskOverdue,
} from '../common/Badges';
import EmptyState from '../common/EmptyState';

function LoadingSkeleton() {
  return (
    <div className="space-y-3 p-4">
      {[1, 2, 3, 4].map((row) => (
        <div
          key={row}
          className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/70"
        />
      ))}
    </div>
  );
}

export default function TaskList({
  tasks,
  loading = false,
  onEdit,
  onDelete,
  onQuickStatusChange,
  onCreateNew,
  emptyTitle = 'No tasks found',
  emptyDescription = 'Get started by creating a new task or adjusting your filters.',
}) {
  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!tasks || tasks.length === 0) {
    return (
      <div className="p-4 sm:p-6">
        <EmptyState
          icon={ClipboardList}
          title={emptyTitle}
          description={emptyDescription}
          action={
            onCreateNew && (
              <button type="button" onClick={onCreateNew} className="btn-primary">
                <Plus className="h-4 w-4" />
                Add New Task
              </button>
            )
          }
        />
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full divide-y divide-slate-200/80 dark:divide-slate-800">
          <thead className="bg-slate-50/80 dark:bg-slate-800/50">
            <tr>
              <th className="px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Task
              </th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Priority
              </th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Status
              </th>
              <th className="px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Due Date
              </th>
              <th className="px-5 py-3.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              return (
                <tr
                  key={task.id}
                  className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="max-w-xs px-5 py-4">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            className={`truncate text-sm font-semibold ${
                              task.status === 'Completed'
                                ? 'text-slate-400 line-through dark:text-slate-500'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {task.title}
                          </p>
                          {overdue && <OverdueBadge />}
                        </div>
                        {task.description && (
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <PriorityBadge priority={task.priority} />
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    {onQuickStatusChange ? (
                      <select
                        value={task.status}
                        onChange={(e) => onQuickStatusChange(task, e.target.value)}
                        aria-label={`Change status for ${task.title}`}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    ) : (
                      <StatusBadge status={task.status} />
                    )}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        overdue
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Calendar className="h-3.5 w-3.5 opacity-70" />
                      {formatDate(task.due_date)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit?.(task)}
                        aria-label={`Edit ${task.title}`}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete?.(task)}
                        aria-label={`Delete ${task.title}`}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
        {tasks.map((task) => {
          const overdue = isTaskOverdue(task);
          return (
            <article key={task.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3
                      className={`text-sm font-semibold ${
                        task.status === 'Completed'
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {task.title}
                    </h3>
                    {overdue && <OverdueBadge />}
                  </div>
                  {task.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                      {task.description}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit?.(task)}
                    aria-label={`Edit ${task.title}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(task)}
                    aria-label={`Delete ${task.title}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={task.priority} />
                  {onQuickStatusChange ? (
                    <select
                      value={task.status}
                      onChange={(e) => onQuickStatusChange(task, e.target.value)}
                      aria-label={`Change status for ${task.title}`}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  ) : (
                    <StatusBadge status={task.status} />
                  )}
                </div>

                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    overdue
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(task.due_date)}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
