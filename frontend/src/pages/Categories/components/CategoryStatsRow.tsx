import React from 'react';

interface CategoryStatsRowProps {
  categoriesCount: number;
  tasksCount: number;
  mostUsedName: string;
  mostUsedCount: number;
  uncategorizedCount?: number;
  isCollapsed?: boolean;
}

export const CategoryStatsRow: React.FC<CategoryStatsRowProps> = ({
  categoriesCount,
  tasksCount,
  mostUsedName,
  mostUsedCount,
  uncategorizedCount = 0,
  isCollapsed = false,
}) => {
  return (
    <div
      className={`overview-metrics-grid ${isCollapsed ? 'collapsed' : ''}`}
      id="categories-summary-grid"
    >
      <div className="metric-card-item">
        <div
          className="metric-icon-box"
          style={{ background: 'rgba(37, 99, 235, 0.12)', color: '#2563eb' }}
        >
          🏷️
        </div>
        <div className="metric-info-block">
          <small>Total Categories</small>
          <strong id="metric-total-cats">{categoriesCount}</strong>
        </div>
      </div>

      <div className="metric-card-item">
        <div
          className="metric-icon-box"
          style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}
        >
          📋
        </div>
        <div className="metric-info-block">
          <small>Total Tasks</small>
          <strong id="metric-total-tasks">{tasksCount}</strong>
        </div>
      </div>

      <div className="metric-card-item">
        <div
          className="metric-icon-box"
          style={{ background: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6' }}
        >
          🔥
        </div>
        <div className="metric-info-block">
          <small>Most Used</small>
          <strong id="metric-most-used">
            {mostUsedName} ({mostUsedCount})
          </strong>
        </div>
      </div>

      <div className="metric-card-item">
        <div
          className="metric-icon-box"
          style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b' }}
        >
          📁
        </div>
        <div className="metric-info-block">
          <small>Uncategorized</small>
          <strong id="metric-uncategorized">{uncategorizedCount}</strong>
        </div>
      </div>
    </div>
  );
};
