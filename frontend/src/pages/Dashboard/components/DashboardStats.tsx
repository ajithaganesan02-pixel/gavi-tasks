import React, { useState } from 'react';
import type { TaskMetrics } from '../../../context/TaskContext';
import { StatCard } from '../../../components/tasks/StatCard';

interface DashboardStatsProps {
  metrics: TaskMetrics;
  onNavigateTab: (tab: 'todos', filter?: string) => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ metrics, onNavigateTab }) => {
  const [isStatsCollapsed, setIsStatsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('gavi_dashboard_stats_collapsed') === 'true';
  });

  const handleToggleStats = () => {
    setIsStatsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gavi_dashboard_stats_collapsed', String(next));
      return next;
    });
  };

  return (
    <div className="dashboard-stats-container" style={{ marginBottom: '24px' }}>
      <div
        className="dashboard-stats-header"
        id="dashboard-stats-header-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}
      >
        <h3
          style={{
            fontSize: '1.15rem',
            fontWeight: 800,
            margin: 0,
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>📊 Task Overview</span>
        </h3>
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

      {!isStatsCollapsed && (
        <section className="stats-grid-row" id="dashboardStatsGrid">
          <StatCard
            id="card-stat-total"
            label="Total Tasks"
            value={metrics.total}
            iconWrapClass="stat-icon-blue"
            onClick={() => onNavigateTab('todos', 'all')}
            title="Click to view all tasks in My Todos"
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            }
          />

          <StatCard
            id="card-stat-completed"
            label="Completed"
            value={metrics.completed}
            iconWrapClass="stat-icon-green"
            valueColor="#10b981"
            onClick={() => onNavigateTab('todos', 'completed')}
            title="Click to view completed tasks in My Todos"
            icon={
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            }
          />

          <StatCard
            id="card-stat-pending"
            label="Pending"
            value={metrics.pending}
            iconWrapClass="stat-icon-orange"
            valueColor="#f59e0b"
            onClick={() => onNavigateTab('todos', 'pending')}
            title="Click to view pending tasks in My Todos"
            icon={
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            }
          />

          <StatCard
            id="card-stat-progress"
            label="In Progress"
            value={metrics.inProgress}
            iconWrapClass="stat-icon-purple"
            valueColor="#8b5cf6"
            onClick={() => onNavigateTab('todos', 'in_progress')}
            title="Click to view in-progress tasks in My Todos"
            icon={
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            }
          />
        </section>
      )}
    </div>
  );
};
