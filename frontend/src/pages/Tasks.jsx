/**
 * Dedicated Task Management page with full CRUD modal, search, status/priority
 * filters, sort controls, pagination, overdue indicators, and delete confirmation modal.
 */

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useTaskStore } from '../store/useTaskStore';
import TaskList from '../components/tasks/TaskList';
import TaskModal from '../components/tasks/TaskModal';
import ConfirmModal from '../components/common/ConfirmModal';

export default function Tasks() {
  const tasks = useTaskStore((state) => state.tasks);
  const filters = useTaskStore((state) => state.filters);
  const pagination = useTaskStore((state) => state.pagination);
  const loading = useTaskStore((state) => state.loading);
  const submitting = useTaskStore((state) => state.submitting);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const createTask = useTaskStore((state) => state.createTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const setFilter = useTaskStore((state) => state.setFilter);
  const resetFilters = useTaskStore((state) => state.resetFilters);

  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounce search input to reduce unnecessary API requests while typing.
  useEffect(() => {
    if (searchInput === filters.search) return undefined;
    const timer = setTimeout(() => {
      const next = setFilter('search', searchInput);
      fetchTasks(next);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleFilterChange = (key, value) => {
    const next = setFilter(key, value);
    fetchTasks(next);
  };

  const handleToggleSortOrder = () => {
    const nextOrder = filters.order === 'asc' ? 'desc' : 'asc';
    const next = setFilter('order', nextOrder);
    fetchTasks(next);
  };

  const handleResetFilters = () => {
    setSearchInput('');
    const reset = resetFilters();
    fetchTasks(reset);
  };

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    const next = setFilter('page', newPage);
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
      toast.success(editingTask ? 'Task updated successfully' : 'Task created successfully');
      setModalOpen(false);
      setEditingTask(null);
    } else {
      toast.error(result.message || 'Unable to save task');
    }
    return result;
  };

  const handleQuickStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;
    const result = await updateTask(task.id, { status: newStatus });
    if (result.success) {
      toast.success(`Status updated to ${newStatus}`);
    } else {
      toast.error(result.message || 'Could not update task status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await deleteTask(deleteTarget.id);
    if (result.success) {
      toast.success('Task deleted successfully');
      setDeleteTarget(null);
    } else {
      toast.error(result.message || 'Could not delete task');
    }
  };

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.sortBy !== 'createdAt' ||
    filters.order !== 'desc';

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Tasks
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, prioritize, and update all your tasks in one place.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Add New Task
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter & Sort Toolbar */}
      <section aria-label="Task filters" className="card p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by task title..."
              aria-label="Search by task title"
              className="input-field py-2 pl-9"
            />
          </div>

          {/* Status */}
          <div className="lg:col-span-2">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              aria-label="Filter by status"
              className="input-field py-2"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Priority */}
          <div className="lg:col-span-2">
            <select
              value={filters.priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
              aria-label="Filter by priority"
              className="input-field py-2"
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Sort field */}
          <div className="lg:col-span-2">
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              aria-label="Sort by field"
              className="input-field py-2"
            >
              <option value="createdAt">Sort: Created Date</option>
              <option value="due_date">Sort: Due Date</option>
            </select>
          </div>

          {/* Order toggle & Reset */}
          <div className="flex gap-2 lg:col-span-2">
            <button
              type="button"
              onClick={handleToggleSortOrder}
              title={filters.order === 'asc' ? 'Ascending order' : 'Descending order'}
              aria-label={`Sort order: ${filters.order === 'asc' ? 'ascending' : 'descending'}`}
              className="btn-secondary flex-1 px-3 py-2 text-xs"
            >
              {filters.order === 'asc' ? (
                <>
                  <ArrowUp className="h-3.5 w-3.5" />
                  Asc
                </>
              ) : (
                <>
                  <ArrowDown className="h-3.5 w-3.5" />
                  Desc
                </>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                title="Reset all filters"
                aria-label="Reset all filters"
                className="btn-secondary px-3 py-2 text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Task List */}
      <section className="card overflow-hidden">
        <TaskList
          tasks={tasks}
          loading={loading}
          onEdit={handleOpenEdit}
          onDelete={setDeleteTarget}
          onQuickStatusChange={handleQuickStatusChange}
          onCreateNew={handleOpenCreate}
          emptyTitle={hasActiveFilters ? 'No tasks match your filters' : 'No tasks yet'}
          emptyDescription={
            hasActiveFilters
              ? 'Try clearing a filter or broadening your search term.'
              : 'Create your first task to start organizing your schedule.'
          }
        />

        {/* Pagination Bar */}
        {!loading && pagination.totalItems > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
            <p>
              Showing{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {(pagination.page - 1) * pagination.limit + 1}
              </span>
              –
              <span className="font-semibold text-slate-900 dark:text-white">
                {Math.min(pagination.page * pagination.limit, pagination.totalItems)}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {pagination.totalItems}
              </span>{' '}
              tasks
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={!pagination.hasPrevPage}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              <span className="px-2 font-semibold text-slate-700 dark:text-slate-200">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={!pagination.hasNextPage}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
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
