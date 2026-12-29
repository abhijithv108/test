/**
 * Dashboard page featuring KPI stat cards, Recharts visualizations,
 * Add New Task CTA, quick search, status filter chips, and recent tasks list.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  ListTodo,
  Plus,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskStore } from '../store/useTaskStore';
import StatCard from '../components/dashboard/StatCard';
import TaskCharts from '../components/dashboard/TaskCharts';
import TaskList from '../components/tasks/TaskList';
import TaskModal from '../components/tasks/TaskModal';
import ConfirmModal from '../components/common/ConfirmModal';

const STATUS_CHIPS = ['All', 'Pending', 'In Progress', 'Completed'];

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);

  const tasks = useTaskStore((state) => state.tasks);
  const stats = useTaskStore((state) => state.stats);
  const filters = useTaskStore((state) => state.filters);
  const loading = useTaskStore((state) => state.loading);
  const submitting = useTaskStore((state) => state.submitting);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const createTask = useTaskStore((state) => state.createTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const setFilter = useTaskStore((state) => state.setFilter);

  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Initial load of user's tasks and summary stats.
  useEffect(() => {
    fetchTasks({ page: 1, limit: 10 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce search input before syncing with the store & API.
  useEffect(() => {
    if (searchInput === filters.search) return undefined;
    const timer = setTimeout(() => {
      const next = setFilter('search', searchInput);
      fetchTasks(next);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleStatusChip = (status) => {
    const next = setFilter('status', status);
    fetchTasks(next);
  };

  const handleOpenCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleModalSubmit = async (payload) => {
    const result = editingTask
      ? await updateTask(editingTask.id, payload)
      : await createTask(payload);

    if (result.success) {
      toast.success(editingTask ? 'Task updated' : 'Task created');
      setModalOpen(false);
      setEditingTask(null);
    } else {
      toast.error(result.message || 'Could not save task');
    }
    return result;
  };

  const handleQuickStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;
    const result = await updateTask(task.id, { status: newStatus });
    if (result.success) {
      toast.success(`Marked as ${newStatus}`);
    } else {
      toast.error(result.message || 'Failed to update status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await deleteTask(deleteTarget.id);
    if (result.success) {
      toast.success('Task deleted');
      setDeleteTarget(null);
    } else {
      toast.error(result.message || 'Failed to delete task');
    }
  };

  const completionRate = stats.total
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Hello, {firstName}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Track your progress and stay ahead of upcoming deadlines.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Add New Task
        </button>
      </div>

      {/* API Error Banner */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Stat Cards */}
      <section aria-label="Task statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={Layers}
          tone="indigo"
          subtitle={`${completionRate}% completion rate`}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          icon={ListTodo}
          tone="amber"
          subtitle="Awaiting start"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Clock}
          tone="sky"
          subtitle="Currently active"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          tone="emerald"
          subtitle="Finished tasks"
        />
      </section>

      {/* Recharts Visualizations */}
      <TaskCharts stats={stats} tasks={tasks} />

      {/* Recent Tasks Panel */}
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200/80 p-5 dark:border-slate-800">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Tasks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Quickly search, filter by status, or update your latest items.
              </p>
            </div>
            <Link
              to="/tasks"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              View all tasks
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Status Filter Chips */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {STATUS_CHIPS.map((chip) => {
                const active = filters.status === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleStatusChip(chip)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20 dark:bg-indigo-500'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>

            {/* Quick Search */}
            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search tasks by title..."
                aria-label="Search tasks by title"
                className="input-field py-2 pl-9"
              />
            </div>
          </div>
        </div>

        <TaskList
          tasks={tasks}
          loading={loading}
          onEdit={handleOpenEdit}
          onDelete={setDeleteTarget}
          onQuickStatusChange={handleQuickStatusChange}
          onCreateNew={handleOpenCreate}
        />
      </section>

      {/* Create / Edit Modal */}
      <TaskModal
        isOpen={modalOpen}
        task={editingTask}
        submitting={submitting}
        onSubmit={handleModalSubmit}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Task"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title || ''}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
        variant="danger"
        loading={submitting}
        onConfirm={handleConfirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
