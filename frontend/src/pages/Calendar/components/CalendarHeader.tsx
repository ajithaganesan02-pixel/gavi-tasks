import React from 'react';

interface CalendarHeaderProps {
  currentMonthName: string;
  currentYear: number;
  viewMode: 'month' | 'week' | 'day';
  onViewModeChange: (mode: 'month' | 'week' | 'day') => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  periodDisplay?: string;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentMonthName,
  currentYear,
  viewMode,
  onViewModeChange,
  onPrev,
  onNext,
  onToday,
  periodDisplay,
}) => {
  return (
    <div className="calendar-control-bar">
      <div className="calendar-title-group">
        <h1>
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>My Calendar</span>
        </h1>
      </div>

      {/* Navigation Group: Today, <, Month Year, > */}
      <div className="calendar-nav-group">
        <button type="button" className="btn-today" onClick={onToday}>
          Today
        </button>

        <div className="nav-arrows-group">
          <button
            type="button"
            className="btn-arrow"
            onClick={onPrev}
            title="Previous period"
            aria-label="Previous period"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <button
            type="button"
            className="btn-arrow"
            onClick={onNext}
            title="Next period"
            aria-label="Next period"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>

        <span className="current-period-display" id="period-display-label">
          {periodDisplay || `${currentMonthName} ${currentYear}`}
        </span>
      </div>

      {/* View Switcher (Month, Week, Day) */}
      <div className="view-switcher-pill">
        <button
          type="button"
          className={`btn-view-tab ${viewMode === 'month' ? 'active' : ''}`}
          id="tab-month"
          onClick={() => onViewModeChange('month')}
        >
          Month View
        </button>
        <button
          type="button"
          className={`btn-view-tab ${viewMode === 'week' ? 'active' : ''}`}
          id="tab-week"
          onClick={() => onViewModeChange('week')}
        >
          Week View
        </button>
        <button
          type="button"
          className={`btn-view-tab ${viewMode === 'day' ? 'active' : ''}`}
          id="tab-day"
          onClick={() => onViewModeChange('day')}
        >
          Day View
        </button>
      </div>
    </div>
  );
};
