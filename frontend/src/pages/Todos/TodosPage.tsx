import React, { useState, useMemo, useEffect } from 'react';
import { useTasks } from '../../context/TaskContext';
import type { Task, SortOption, TaskStatus } from '../../types/task.types';
import { TodosFilterBar } from './components/TodosFilterBar';
import { AddTodoModal } from './components/AddTodoModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { TaskCard } from '../../components/tasks/TaskCard';
import { EmptyState } from '../../components/common/EmptyState';
import { NotificationBanner } from '../../components/common/NotificationBanner';

export const TodosPage: React.FC = () => {
  const {
    tasks,
    categories,
    todayStr,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    updateStatus,
    bulkUpdateStatus,
    bulkDeleteTasks,
    searchQuery,
    setSearchQuery,
  } = useTasks();

  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'upcoming' | 'overdue'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>(
    'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [sortOption, setSortOption] = useState<SortOption>('dueDateAsc');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);
  const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    return (localStorage.getItem('gavi_todos_view_mode') as 'list' | 'grid') || 'list';
  });

  const handleToggleViewMode = (mode: 'list' | 'grid') => {
    setViewMode(mode);
    localStorage.setItem('gavi_todos_view_mode', mode);
  };

  const handleToggleSelectTask = (id: string, isChecked: boolean) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      if (isChecked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const handleClearBulkSelection = () => {
    setSelectedTaskIds(new Set());
  };

  const handleToggleSelectAll = (isChecked: boolean) => {
    if (isChecked) {
      setSelectedTaskIds(new Set(filteredTasks.map((t) => t.id)));
    } else {
      setSelectedTaskIds(new Set());
    }
  };

  const handleBulkStatus = (status: TaskStatus) => {
    if (selectedTaskIds.size === 0) return;
    bulkUpdateStatus(Array.from(selectedTaskIds), status);
    setSelectedTaskIds(new Set());
  };

  const handleBulkDelete = () => {
    const count = selectedTaskIds.size;
    if (count === 0) return;
    if (window.confirm(`Are you sure you want to delete ${count} selected task(s)?`)) {
      bulkDeleteTasks(Array.from(selectedTaskIds));
      setSelectedTaskIds(new Set());
    }
  };

  const handleOpenEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setTaskToEdit(null);
  };

  useEffect(() => {
    const handleOpenAdd = () => {
      setTaskToEdit(null);
      setIsAddModalOpen(true);
    };
    window.addEventListener('open-add-todo-modal', handleOpenAdd);
    return () => window.removeEventListener('open-add-todo-modal', handleOpenAdd);
  }, []);

  // Collapsible Stat Cards State
  const [isStatsCollapsed, setIsStatsCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('gavi_todos_stats_collapsed');
    return saved !== null ? saved === 'true' : true; // Default to collapsed matching proposed UI
  });

  const handleToggleStats = () => {
    setIsStatsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gavi_todos_stats_collapsed', String(next));
      return next;
    });
  };

  // Summary Metrics
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const pending = tasks.filter((t) => t.status === 'pending').length;
    return { total, completed, inProgress, pending };
  }, [tasks]);

  // Memoized Filtered & Sorted Tasks
  const filteredTasks = useMemo(() => {
    const list = tasks.filter((task) => {
      // 1. Date filter
      if (dateFilter === 'today') {
        if (task.dueDate !== todayStr) return false;
      } else if (dateFilter === 'overdue') {
        if (!task.dueDate || task.dueDate >= todayStr) return false;
      } else if (dateFilter === 'upcoming') {
        if (!task.dueDate || task.dueDate <= todayStr) return false;
      }

      // 2. Status filter
      if (statusFilter !== 'all') {
        if (task.status !== statusFilter) return false;
      }

      // 2. Category
      if (selectedCategory !== 'all' && task.category !== selectedCategory) return false;

      // 3. Priority
      if (selectedPriority !== 'all' && task.priority !== selectedPriority) return false;

      // 4. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = task.title.toLowerCase().includes(q);
        const matchDesc = task.description?.toLowerCase().includes(q);
        const matchCat = task.category.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchCat) return false;
      }

      return true;
    });

    return list.sort((a, b) => {
      if (sortOption === 'dueDateAsc') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortOption === 'priorityDesc') {
        const weights = { urgent: 4, high: 3, medium: 2, low: 1 };
        return weights[b.priority] - weights[a.priority];
      }
      if (sortOption === 'createdDesc') {
        return (b.created || '').localeCompare(a.created || '');
      }
      return a.title.localeCompare(b.title);
    });
  }, [
    tasks,
    dateFilter,
    statusFilter,
    selectedCategory,
    selectedPriority,
    searchQuery,
    sortOption,
    todayStr,
  ]);

  const handleClearAllFilters = () => {
    setDateFilter('all');
    setStatusFilter('all');
    setSelectedCategory('all');
    setSelectedPriority('all');
    setSortOption('dueDateAsc');
    setSearchQuery('');
  };

  return (
    <div className="todos-page-container">
      {/* 0. Notification Permission Banner (Matching HTML 1:1) */}
      <NotificationBanner />

      {/* Header Row: Proposed UI Matching Banner */}
      <div className="todos-header-bar">
        <div className="todos-title-cluster">
          <div className="todos-heading-text-group">
            <h1 className="todos-main-heading">My Todos</h1>
          </div>
          {/* Mobile Collapsible Stat Cards Toggle Chevron */}
          <button
            type="button"
            className={`btn-toggle-stats btn-toggle-stats-mobile ${isStatsCollapsed ? 'collapsed' : ''}`}
            id="btn-toggle-stats-mobile"
            onClick={handleToggleStats}
            title={isStatsCollapsed ? 'Expand Statistics (v)' : 'Collapse Statistics (^)'}
            aria-label="Toggle statistics cards"
            aria-expanded={!isStatsCollapsed}
          >
            <svg
              className="stats-collapse-chevron"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
        </div>

        <div className="todos-header-actions">
          {/* View Mode Switcher Pill (List vs Grid) */}
          <div className="view-switcher-pill" role="group" aria-label="View Switcher">
            <button
              type="button"
              className={`btn-view-toggle ${viewMode === 'list' ? 'active' : ''}`}
              id="view-mode-list"
              onClick={() => handleToggleViewMode('list')}
              title="List View"
            >
              ☰ List
            </button>
            <button
              type="button"
              className={`btn-view-toggle ${viewMode === 'grid' ? 'active' : ''}`}
              id="view-mode-grid"
              onClick={() => handleToggleViewMode('grid')}
              title="Grid View"
            >
              ⊞ Grid
            </button>
          </div>

          {/* Desktop Collapsible Stat Cards Toggle Button */}
          <button
            type="button"
            className={`btn-toggle-stats btn-toggle-stats-desktop ${isStatsCollapsed ? 'collapsed' : ''}`}
            id="btn-toggle-stats"
            onClick={handleToggleStats}
            title={isStatsCollapsed ? 'Expand Statistics (v)' : 'Collapse Statistics (^)'}
            aria-label="Toggle statistics cards"
            aria-expanded={!isStatsCollapsed}
          >
            <svg
              className="stats-collapse-chevron"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          </button>
          <button
            type="button"
            className="btn-add-todo-main"
            onClick={() => setIsAddModalOpen(true)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span className="btn-add-todo-label">Add New Todo</span>
          </button>
          <span className="header-sparkle-decor" aria-hidden="true">
            ✦
          </span>
        </div>
      </div>

      {/* Summary Statistics Cards (4 Cards - Collapsible) */}
      {!isStatsCollapsed && (
        <div className="summary-stats-grid" id="summaryStatsGrid">
          <div className="summary-card-box">
            <div
              className="summary-icon-badge"
              style={{ background: 'rgba(37, 99, 235, 0.12)', color: '#2563eb' }}
            >
              📋
            </div>
            <div className="summary-info">
              <small>Total Tasks</small>
              <strong id="stat-total">{stats.total}</strong>
            </div>
          </div>
          <div className="summary-card-box">
            <div
              className="summary-icon-badge"
              style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b' }}
            >
              ⏳
            </div>
            <div className="summary-info">
              <small style={{ color: '#fb923c' }}>Pending</small>
              <strong id="stat-pending" style={{ color: '#fb923c' }}>
                {stats.pending}
              </strong>
            </div>
          </div>
          <div className="summary-card-box">
            <div
              className="summary-icon-badge"
              style={{ background: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6' }}
            >
              ⚡
            </div>
            <div className="summary-info">
              <small style={{ color: '#c084fc' }}>In Progress</small>
              <strong id="stat-progress" style={{ color: '#c084fc' }}>
                {stats.inProgress}
              </strong>
            </div>
          </div>
          <div className="summary-card-box">
            <div
              className="summary-icon-badge"
              style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}
            >
              ✅
            </div>
            <div className="summary-info">
              <small style={{ color: '#34d399' }}>Completed</small>
              <strong id="stat-completed" style={{ color: '#34d399' }}>
                {stats.completed}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Controls - Proposed UI Optimized & Aligned */}
      <TodosFilterBar
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedPriority={selectedPriority}
        onPriorityChange={setSelectedPriority}
        sortOption={sortOption}
        onSortChange={setSortOption}
        categories={categories}
        totalTasksCount={filteredTasks.length}
        onClearAll={handleClearAllFilters}
      />

      {/* 4. Bulk Actions Bar (Matching HTML 1:1) */}
      {selectedTaskIds.size > 0 && (
        <div className="bulk-actions-toolbar is-active" id="bulk-toolbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <input
              type="checkbox"
              id="bulk-master-checkbox"
              checked={
                filteredTasks.length > 0 && filteredTasks.every((t) => selectedTaskIds.has(t.id))
              }
              onChange={(e) => handleToggleSelectAll(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#2563eb' }}
              title="Select all filtered tasks"
            />
            <span id="bulk-selected-count" style={{ fontWeight: 700, fontSize: '0.88rem' }}>
              {selectedTaskIds.size} task(s) selected
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="bulk-action-btn"
              onClick={() => handleBulkStatus('completed')}
            >
              ✓ Mark Done
            </button>
            <button
              type="button"
              className="bulk-action-btn"
              onClick={() => handleBulkStatus('pending')}
            >
              ↺ Mark Pending
            </button>
            <button
              type="button"
              className="bulk-action-btn"
              onClick={handleBulkDelete}
              style={{ background: 'rgba(239, 68, 68, 0.3)', borderColor: '#ef4444' }}
            >
              🗑 Delete Selected
            </button>
            <button type="button" className="bulk-action-btn" onClick={handleClearBulkSelection}>
              ✕ Clear
            </button>
          </div>
        </div>
      )}

      {/* Task Cards Target - supports list and grid view */}
      <div
        className={viewMode === 'grid' ? 'tasks-container-grid' : 'tasks-container-list'}
        id="tasks-display-target"
      >
        {filteredTasks.length === 0 ? (
          <EmptyState
            title="No matching tasks found"
            description="Try clearing your filters or search keywords to view all scheduled tasks."
            actionText="+ Create a Task"
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              todayStr={todayStr}
              isSelected={selectedTaskIds.has(task.id)}
              onToggleSelect={handleToggleSelectTask}
              onToggleComplete={toggleComplete}
              onUpdateStatus={updateStatus}
              onDelete={deleteTask}
              onEdit={handleOpenEdit}
              onViewDetail={setSelectedDetailTask}
              viewMode={viewMode}
            />
          ))
        )}
      </div>

      {/* Add / Edit Task Modal Dialog */}
      <AddTodoModal
        isOpen={isAddModalOpen}
        onClose={handleCloseAddModal}
        categories={categories}
        taskToEdit={taskToEdit}
        onSubmit={createTask}
        onUpdate={updateTask}
      />

      {/* View Task Details Modal Dialog */}
      <TaskDetailModal
        task={selectedDetailTask}
        isOpen={!!selectedDetailTask}
        onClose={() => setSelectedDetailTask(null)}
        onEdit={(task) => {
          setSelectedDetailTask(null);
          handleOpenEdit(task);
        }}
      />
    </div>
  );
};
