/**
 * Reusable Priority, Status, and Overdue badge components plus date helpers.
 */

import { AlertCircle, CheckCircle2, Clock, CircleDashed } from 'lucide-react';

const PRIORITY_STYLES = {
  Low: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30',
  Medium:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30',
  High: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-400/30',
};

const PRIORITY_DOTS = {
  Low: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  High: 'bg-rose-500',
};

const STATUS_STYLES = {
  Pending:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300 dark:ring-amber-400/30',
  'In Progress':
    'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/30',
  Completed:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/30',
};

const STATUS_ICONS = {
  Pending: CircleDashed,
  'In Progress': Clock,
  Completed: CheckCircle2,
};

/**
 * Returns true if the task has a due date strictly before today and is not completed.
 */
export function isTaskOverdue(task) {
  if (!task?.due_date || task.status === 'Completed') {
    return false;
  }
  const due = new Date(task.due_date);
  if (Number.isNaN(due.getTime())) return false;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  return due < todayStart;
}

/**
 * Formats an ISO date string into a concise readable label (e.g., "Dec 30, 2026").
 */
export function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Converts an ISO date string to YYYY-MM-DD for native date inputs.
 */
export function toDateInputValue(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function PriorityBadge({ priority = 'Medium' }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium;
  const dot = PRIORITY_DOTS[priority] || PRIORITY_DOTS.Medium;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {priority}
    </span>
  );
}

export function StatusBadge({ status = 'Pending' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Pending;
  const Icon = STATUS_ICONS[status] || CircleDashed;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {status}
    </span>
  );
}

export function OverdueBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/30">
      <AlertCircle className="h-3 w-3" aria-hidden="true" />
      Overdue
    </span>
  );
}
