import React, { useState } from 'react';
import type { Task } from '../../../types/task.types';
import { TaskCard } from '../../../components/tasks/TaskCard';

interface CalendarDatePanelProps {
  selectedDate: Date;
  tasks: Task[];
  onAddTask: () => void;
  onToggleComplete: (id: string) => void;
  onUpdateStatus?: (id: string, status: Task['status']) => void;
  onDelete: (id: string) => void;
  onViewDetail?: (task: Task) => void;
  onEdit?: (task: Task) => void;
  todayStr?: string;
}

export const CalendarDatePanel: React.FC<CalendarDatePanelProps> = ({
  selectedDate,
  tasks,
  onAddTask,
  onToggleComplete,
  onUpdateStatus,
  onDelete,
  onViewDetail,
  onEdit,
  todayStr,
}) => {
  const [isStatsCollapsed, setIsStatsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('gavi_calendar_stats_collapsed') === 'true';
  });

  const handleToggleStats = () => {
    setIsStatsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gavi_calendar_stats_collapsed', String(next));
      return next;
    });
  };

  const total = tasks.length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const completed = tasks.filter((t) => t.status === 'completed').length;

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  };
  const formattedTitle = selectedDate.toLocaleDateString('en-US', options);

  return (
    <aside className="selected-date-panel">
      <div
        className="panel-header-block"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
      >
        <div>
          <h2 id="panel-date-title" style={{ margin: 0 }}>
            📅 {formattedTitle}
          </h2>
          <p
            id="panel-date-subtitle"
            style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}
          >
            {tasks.length} task(s) scheduled for this day
          </p>
        </div>
        <button
          type="button"
          className={`btn-toggle-stats ${isStatsCollapsed ? 'collapsed' : ''}`}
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
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
      </div>

      {/* Summary Stats for Selected Date */}
      <div className={`date-stats-grid ${isStatsCollapsed ? 'collapsed' : ''}`} id="dateStatsGrid">
        <div className="date-stat-chip">
          <small>Total</small>
          <strong id="date-stat-total">{total}</strong>
        </div>
        <div className="date-stat-chip">
          <small style={{ color: '#fb923c' }}>Pending</small>
          <strong id="date-stat-pending" style={{ color: '#fb923c' }}>
            {pending}
          </strong>
        </div>
        <div className="date-stat-chip">
          <small style={{ color: '#c084fc' }}>Active</small>
          <strong id="date-stat-progress" style={{ color: '#c084fc' }}>
            {inProgress}
          </strong>
        </div>
        <div className="date-stat-chip">
          <small style={{ color: '#34d399' }}>Done</small>
          <strong id="date-stat-done" style={{ color: '#34d399' }}>
            {completed}
          </strong>
        </div>
      </div>

      {/* Add Task for this date Button */}
      <button type="button" className="btn-add-date-task" onClick={onAddTask}>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
        <span>Add Task for This Date</span>
      </button>

      {/* Tasks List on Selected Date */}
      <div
        className="selected-tasks-list"
        id="selected-tasks-render-target"
        style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
      >
        {tasks.length === 0 ? (
          <div className="panel-empty-box">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <h4>No tasks on this date</h4>
            <p style={{ fontSize: '0.82rem' }}>
              Click the button above to add a task scheduled for {formattedTitle}.
            </p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              todayStr={todayStr}
              onToggleComplete={onToggleComplete}
              onUpdateStatus={onUpdateStatus}
              onDelete={onDelete}
              onViewDetail={onViewDetail}
              onEdit={onEdit}
              viewMode="panel"
            />
          ))
        )}
      </div>
    </aside>
  );
};
