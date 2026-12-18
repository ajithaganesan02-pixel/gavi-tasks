import React, { useState } from 'react';
import type { Task, TaskStatus } from '../../../types/task.types';
import { TaskCard } from '../../../components/tasks/TaskCard';
import { EmptyState } from '../../../components/common/EmptyState';

interface RecentTasksHubProps {
  tasks: Task[];
  filteredTotalCount: number;
  totalMetricsCount: number;
  todayStr: string;
  onToggleComplete: (id: string) => void;
  onUpdateStatus: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  onEdit?: (task: Task) => void;
  onViewDetail?: (task: Task) => void;
  onNavigateTab: (tab: 'todos', filter?: string) => void;
  statusFilter: 'all' | TaskStatus;
  onStatusFilterChange: (status: 'all' | TaskStatus) => void;
  onOpenAddModal?: () => void;
}

export const RecentTasksHub: React.FC<RecentTasksHubProps> = ({
  tasks,
  filteredTotalCount,
  totalMetricsCount,
  todayStr,
  onToggleComplete,
  onUpdateStatus,
  onDelete,
  onEdit,
  onViewDetail,
  onNavigateTab,
  statusFilter,
  onStatusFilterChange,
  onOpenAddModal,
}) => {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>(() => {
    try {
      return (localStorage.getItem('gavi_recent_view_mode') as 'list' | 'grid') || 'list';
    } catch {
      return 'list';
    }
  });

  const handleSetViewMode = (mode: 'list' | 'grid') => {
    setViewMode(mode);
    try {
      localStorage.setItem('gavi_recent_view_mode', mode);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="todos-hub-card">
      <div className="hub-header-bar">
        <div className="hub-header-top-row">
          <div className="hub-title-group">
            <h3>My Recent Tasks</h3>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {onOpenAddModal && (
              <button
                type="button"
                className="btn-add-todo-dashboard-hub"
                id="btn-add-todo-dashboard-hub"
                onClick={onOpenAddModal}
                title="Add New Todo"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 14px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: 'var(--radius-md, 10px)',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  boxShadow: '0 3px 10px rgba(37, 99, 235, 0.28)',
                  transition: 'var(--transition)',
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                >
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>Add Todo</span>
              </button>
            )}

            <div className="view-mode-buttons">
              <button
                type="button"
                id="btn-view-grid"
                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => handleSetViewMode('grid')}
                title="Grid View"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
              </button>
              <button
                type="button"
                id="btn-view-list"
                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => handleSetViewMode('list')}
                title="List View"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="8" y1="6" x2="21" y2="6"></line>
                  <line x1="8" y1="12" x2="21" y2="12"></line>
                  <line x1="8" y1="18" x2="21" y2="18"></line>
                  <line x1="3" y1="6" x2="3.01" y2="6"></line>
                  <line x1="3" y1="12" x2="3.01" y2="12"></line>
                  <line x1="3" y1="18" x2="3.01" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="filters-controls-wrap">
          <div className="filter-pills-list">
            {(['all', 'pending', 'in_progress', 'completed'] as const).map((s) => (
              <button
                key={s}
                type="button"
                className={`filter-pill-btn ${statusFilter === s ? 'active' : ''}`}
                onClick={() => onStatusFilterChange(s)}
              >
                {s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Render Recent Tasks (Strictly limited to Top 3) */}
      <div
        id="todos-render-target"
        className={`todos-list-wrap ${viewMode === 'grid' ? 'grid-view' : 'list-view'}`}
        style={
          viewMode === 'grid'
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                gap: '14px',
                width: '100%',
              }
            : {
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                width: '100%',
              }
        }
      >
        {tasks.length === 0 ? (
          <EmptyState
            title="No Tasks Found"
            description="Create a task on the left to begin organizing your work."
          />
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              todayStr={todayStr}
              onToggleComplete={onToggleComplete}
              onUpdateStatus={onUpdateStatus}
              onDelete={onDelete}
              onEdit={onEdit}
              onViewDetail={onViewDetail}
              viewMode={viewMode}
            />
          ))
        )}
      </div>

      {/* Bottom Footer Link */}
      <div id="recent-tasks-footer" className="recent-tasks-footer" style={{ display: 'flex' }}>
        <a
          href="#todos"
          className="btn-view-all-footer"
          onClick={(e) => {
            e.preventDefault();
            onNavigateTab('todos');
          }}
        >
          <span id="recent-tasks-footer-text">
            {filteredTotalCount > 4
              ? `Showing 4 of ${filteredTotalCount} prioritized tasks · View all in My Todos →`
              : `Manage and batch organize all ${totalMetricsCount} tasks in My Todos →`}
          </span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </a>
      </div>
    </div>
  );
};
