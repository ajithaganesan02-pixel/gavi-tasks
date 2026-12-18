import React, { useState } from 'react';
import type { TaskMetrics } from '../../../context/TaskContext';

interface TodayOverviewProps {
  metrics: TaskMetrics;
  onNavigateTab: (tab: 'todos', filter?: string) => void;
}

const TODAY_OVERVIEW_STORAGE_KEY = 'gavi_overview_collapsed';

export const TodayOverview: React.FC<TodayOverviewProps> = ({ metrics, onNavigateTab }) => {
  const [isOverviewCollapsed, setIsOverviewCollapsed] = useState<boolean>(() => {
    return localStorage.getItem(TODAY_OVERVIEW_STORAGE_KEY) === 'true';
  });

  const handleToggleOverview = () => {
    setIsOverviewCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(TODAY_OVERVIEW_STORAGE_KEY, String(next));
      return next;
    });
  };

  return (
    <section className="today-overview-row" id="section-today-overview">
      <div
        className="today-overview-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          className="today-title-wrap"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            style={{ color: 'var(--primary)' }}
          >
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <h4 style={{ margin: 0 }}>TODAY'S OVERVIEW</h4>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className={`btn-toggle-stats btn-toggle-overview ${isOverviewCollapsed ? 'collapsed' : ''}`}
            id="btn-toggle-overview"
            onClick={handleToggleOverview}
            title={isOverviewCollapsed ? 'Expand Overview (v)' : 'Collapse Overview (^)'}
            aria-label="Toggle Today's Overview"
            aria-expanded={!isOverviewCollapsed}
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
      </div>

      {!isOverviewCollapsed && (
        <div className="today-overview-grid" id="today-overview-grid">
          {/* Due Today Card */}
          <div
            id="card-due-today"
            className="overview-compact-card card-due-today"
            onClick={() => onNavigateTab('todos', 'today')}
            title="Click to view tasks due today in My Todos"
          >
            <div className="overview-card-left">
              <div className="overview-icon-badge icon-due-today">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div>
                <div className="overview-label">Due Today</div>
              </div>
            </div>
            <div className="overview-card-right">
              <span className="overview-count-number" id="count-due-today">
                {metrics.dueToday}
              </span>
              <span className="overview-count-tag">Tasks</span>
              <span className="stat-card-arrow" style={{ opacity: 0.6, marginLeft: '8px' }}>
                →
              </span>
            </div>
          </div>

          {/* Overdue Tasks Card */}
          <div
            id="card-overdue"
            className="overview-compact-card card-overdue"
            onClick={() => onNavigateTab('todos', 'overdue')}
            title="Click to view overdue tasks in My Todos"
          >
            <div className="overview-card-left">
              <div className="overview-icon-badge icon-overdue">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <div>
                <div className="overview-label">Overdue Tasks</div>
              </div>
            </div>
            <div className="overview-card-right">
              <span className="overview-count-number" id="count-overdue">
                {metrics.overdue}
              </span>
              <span className="overview-count-tag">Tasks</span>
              <span className="stat-card-arrow" style={{ opacity: 0.6, marginLeft: '8px' }}>
                →
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
