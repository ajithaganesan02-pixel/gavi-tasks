import React, { useState, useEffect, useRef } from 'react';
import type { SortOption, CategoryItem } from '../../../types/task.types';

interface TodosFilterBarProps {
  dateFilter: 'all' | 'today' | 'upcoming' | 'overdue';
  onDateFilterChange: (d: 'all' | 'today' | 'upcoming' | 'overdue') => void;
  statusFilter: 'all' | 'pending' | 'in_progress' | 'completed';
  onStatusFilterChange: (s: 'all' | 'pending' | 'in_progress' | 'completed') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onCategoryChange: (c: string) => void;
  selectedPriority: string;
  onPriorityChange: (p: string) => void;
  sortOption: SortOption;
  onSortChange: (s: SortOption) => void;
  categories: CategoryItem[];
  totalTasksCount: number;
  onClearAll?: () => void;
}

export const TodosFilterBar: React.FC<TodosFilterBarProps> = ({
  dateFilter,
  onDateFilterChange,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedPriority,
  onPriorityChange,
  sortOption,
  onSortChange,
  categories,
  totalTasksCount,
  onClearAll,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSortMenuOpen, setIsSortMenuOpen] = useState(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  // Local draft state for Expanded Drawer
  const [draftDate, setDraftDate] = useState(dateFilter);
  const [draftStatus, setDraftStatus] = useState(statusFilter);
  const [draftCategory, setDraftCategory] = useState(selectedCategory);
  const [draftPriority, setDraftPriority] = useState(selectedPriority);
  const [draftSort, setDraftSort] = useState(sortOption);

  // Sync draft state when drawer opens or active filters change
  useEffect(() => {
    setDraftDate(dateFilter);
    setDraftStatus(statusFilter);
    setDraftCategory(selectedCategory);
    setDraftPriority(selectedPriority);
    setDraftSort(sortOption);
  }, [dateFilter, statusFilter, selectedCategory, selectedPriority, sortOption, isExpanded]);

  // Click-outside listener for Sort menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target as Node)) {
        setIsSortMenuOpen(false);
      }
    };
    if (isSortMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSortMenuOpen]);

  // Active filters count for badge
  const activeCount = [
    dateFilter !== 'all',
    statusFilter !== 'all',
    selectedCategory !== 'all',
    selectedPriority !== 'all',
  ].filter(Boolean).length;

  const handleApplyFilters = () => {
    onDateFilterChange(draftDate);
    onStatusFilterChange(draftStatus);
    onCategoryChange(draftCategory);
    onPriorityChange(draftPriority);
    onSortChange(draftSort);
    setIsExpanded(false);
  };

  const handleCancelFilters = () => {
    setDraftDate(dateFilter);
    setDraftStatus(statusFilter);
    setDraftCategory(selectedCategory);
    setDraftPriority(selectedPriority);
    setDraftSort(sortOption);
    setIsExpanded(false);
  };

  const handleClearAllDrafts = () => {
    setDraftDate('all');
    setDraftStatus('all');
    setDraftCategory('all');
    setDraftPriority('all');
    setDraftSort('dueDateAsc');
    if (onClearAll) {
      onClearAll();
    } else {
      onDateFilterChange('all');
      onStatusFilterChange('all');
      onCategoryChange('all');
      onPriorityChange('all');
      onSortChange('dueDateAsc');
    }
  };

  const priorityLabels: Record<string, string> = {
    urgent: 'Urgent',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
  };

  const statusLabels: Record<string, string> = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed',
  };

  const dateLabels: Record<string, string> = {
    today: 'Today',
    upcoming: 'Upcoming',
    overdue: 'Overdue',
  };

  return (
    <div className="todos-filter-section-wrapper" id="todos-filter-section">
      {/* 1. Collapsed View Top Bar (Search + Filters Pill Toggle + Sort Dropdown) */}
      <div className="todos-filter-top-bar">
        {/* Search input field */}
        <div className="filter-search-field-box">
          <svg
            className="filter-search-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="filter-search-input"
            id="todos-search-input"
            placeholder="Search tasks by title, description or categ..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Filters Toggle Button with Count Badge */}
        <button
          type="button"
          className={`btn-filters-toggle ${isExpanded ? 'active' : ''}`}
          id="btn-filters-toggle"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          title="Toggle Expanded Filters"
        >
          <svg
            className="filter-sliders-icon"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="4" y1="21" x2="4" y2="14" />
            <line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" />
            <line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" />
            <line x1="9" y1="8" x2="15" y2="8" />
            <line x1="17" y1="16" x2="23" y2="16" />
          </svg>
          <span className="filter-toggle-label">Filters</span>
          <span className="filter-badge-counter" id="filter-badge-counter">
            {activeCount}
          </span>
          {isExpanded && (
            <svg
              className="filter-chevron-indicator"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="18 15 12 9 6 15" />
            </svg>
          )}
        </button>

        {/* Sort Dropdown Button */}
        <div className="sort-dropdown-container" ref={sortMenuRef}>
          <button
            type="button"
            className={`btn-sort-toggle ${isSortMenuOpen ? 'active' : ''}`}
            id="btn-sort-toggle"
            onClick={() => setIsSortMenuOpen(!isSortMenuOpen)}
            title="Sort Tasks"
            aria-expanded={isSortMenuOpen}
          >
            <svg
              className="sort-arrows-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="7" y1="4" x2="7" y2="20" />
              <polyline points="3 8 7 4 11 8" />
              <line x1="17" y1="20" x2="17" y2="4" />
              <polyline points="13 16 17 20 21 16" />
            </svg>
            <span className="sort-toggle-label">Sort</span>
            <svg
              className="sort-chevron-icon"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {isSortMenuOpen && (
            <div className="sort-options-popover" role="menu">
              {(
                [
                  { id: 'dueDateAsc', label: 'Due Date (Earliest)', icon: '🕒' },
                  { id: 'createdDesc', label: 'Created Date (Newest)', icon: '📅' },
                  { id: 'priorityDesc', label: 'Priority (Highest)', icon: '⭐' },
                  { id: 'titleAsc', label: 'Title (A-Z)', icon: '🔤' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`sort-option-item ${sortOption === opt.id ? 'selected' : ''}`}
                  onClick={() => {
                    onSortChange(opt.id);
                    setIsSortMenuOpen(false);
                  }}
                >
                  <span className="sort-opt-icon">{opt.icon}</span>
                  <span className="sort-opt-text">{opt.label}</span>
                  {sortOption === opt.id && <span className="sort-opt-check">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 2. Expanded Filters Card (State 2) */}
      {isExpanded && (
        <div className="expanded-filters-drawer-card" id="expanded-filters-drawer">
          <div className="expanded-filter-columns-grid">
            {/* Column 1: Date */}
            <div className="filter-drawer-col">
              <div className="filter-col-header">
                <svg
                  className="filter-col-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span className="filter-col-title">Date</span>
              </div>
              <div className="filter-pills-cluster">
                <button
                  type="button"
                  className={`btn-drawer-pill ${draftDate === 'all' ? 'active-pill' : ''}`}
                  onClick={() => setDraftDate('all')}
                >
                  All
                </button>
                <button
                  type="button"
                  className={`btn-drawer-pill ${draftDate === 'today' ? 'active-pill' : ''}`}
                  onClick={() => setDraftDate('today')}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={`btn-drawer-pill ${draftDate === 'upcoming' ? 'active-pill' : ''}`}
                  onClick={() => setDraftDate('upcoming')}
                >
                  Upcoming
                </button>
              </div>
            </div>

            {/* Column 2: Status */}
            <div className="filter-drawer-col">
              <div className="filter-col-header">
                <svg
                  className="filter-col-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span className="filter-col-title">Status</span>
              </div>
              <div className="filter-pills-cluster">
                <button
                  type="button"
                  className={`btn-drawer-pill pill-pending ${draftStatus === 'pending' ? 'active-status-pending' : ''}`}
                  onClick={() => setDraftStatus(draftStatus === 'pending' ? 'all' : 'pending')}
                >
                  Pending
                </button>
                <button
                  type="button"
                  className={`btn-drawer-pill pill-inprogress ${draftStatus === 'in_progress' ? 'active-status-progress' : ''}`}
                  onClick={() =>
                    setDraftStatus(draftStatus === 'in_progress' ? 'all' : 'in_progress')
                  }
                >
                  In Progress
                </button>
                <button
                  type="button"
                  className={`btn-drawer-pill pill-completed ${draftStatus === 'completed' ? 'active-status-completed' : ''}`}
                  onClick={() => setDraftStatus(draftStatus === 'completed' ? 'all' : 'completed')}
                >
                  Completed
                </button>
              </div>
            </div>

            {/* Column 3: Category */}
            <div className="filter-drawer-col">
              <div className="filter-col-header">
                <svg
                  className="filter-col-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                <span className="filter-col-title">Category</span>
              </div>
              <div className="drawer-select-wrapper">
                <select
                  className="drawer-custom-select"
                  value={draftCategory}
                  onChange={(e) => setDraftCategory(e.target.value)}
                >
                  <option value="all">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <svg
                  className="drawer-select-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            {/* Column 4: Priority */}
            <div className="filter-drawer-col">
              <div className="filter-col-header">
                <svg
                  className="filter-col-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="none"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span className="filter-col-title">Priority</span>
              </div>
              <div className="drawer-select-wrapper">
                <select
                  className="drawer-custom-select"
                  value={draftPriority}
                  onChange={(e) => setDraftPriority(e.target.value)}
                >
                  <option value="all">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
                <svg
                  className="drawer-select-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>

            {/* Column 5: Due Date (Earliest) */}
            <div className="filter-drawer-col">
              <div className="filter-col-header">
                <svg
                  className="filter-col-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="filter-col-title">Due Date</span>
              </div>
              <div className="drawer-select-wrapper">
                <select
                  className="drawer-custom-select"
                  value={draftSort}
                  onChange={(e) => setDraftSort(e.target.value as SortOption)}
                >
                  <option value="dueDateAsc">(Earliest)</option>
                  <option value="createdDesc">(Newest)</option>
                  <option value="priorityDesc">(Highest Priority)</option>
                  <option value="titleAsc">(Title A-Z)</option>
                </select>
                <svg
                  className="drawer-select-chevron"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </div>

          {/* Drawer Footer Actions (Clear All, Cancel, Apply Filters) */}
          <div className="filter-drawer-footer-row">
            <button
              type="button"
              className="btn-drawer-clear-link"
              id="btn-drawer-clear-all"
              onClick={handleClearAllDrafts}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
              </svg>
              <span>Clear All</span>
            </button>

            <div className="drawer-commit-buttons">
              <button
                type="button"
                className="btn-drawer-cancel"
                id="btn-drawer-cancel"
                onClick={handleCancelFilters}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-drawer-apply"
                id="btn-drawer-apply"
                onClick={handleApplyFilters}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Active Filter Chips Row */}
      {(dateFilter !== 'all' ||
        statusFilter !== 'all' ||
        selectedCategory !== 'all' ||
        selectedPriority !== 'all' ||
        searchQuery.trim().length > 0) && (
        <div className="active-filter-chips-row" id="active-filter-chips-bar">
          {dateFilter !== 'all' && (
            <div className="active-chip-pill">
              <span className="active-chip-icon">📅</span>
              <span className="active-chip-text">{dateLabels[dateFilter] || dateFilter}</span>
              <button
                type="button"
                className="active-chip-remove"
                onClick={() => onDateFilterChange('all')}
                title="Remove date filter"
              >
                ✕
              </button>
            </div>
          )}

          {statusFilter !== 'all' && (
            <div className="active-chip-pill">
              <span className="active-chip-icon">🛡️</span>
              <span className="active-chip-text">{statusLabels[statusFilter] || statusFilter}</span>
              <button
                type="button"
                className="active-chip-remove"
                onClick={() => onStatusFilterChange('all')}
                title="Remove status filter"
              >
                ✕
              </button>
            </div>
          )}

          {selectedCategory !== 'all' && (
            <div className="active-chip-pill">
              <span className="active-chip-icon">⊞</span>
              <span className="active-chip-text">{selectedCategory}</span>
              <button
                type="button"
                className="active-chip-remove"
                onClick={() => onCategoryChange('all')}
                title="Remove category filter"
              >
                ✕
              </button>
            </div>
          )}

          {selectedPriority !== 'all' && (
            <div className="active-chip-pill">
              <span className="active-chip-icon">★</span>
              <span className="active-chip-text">
                {priorityLabels[selectedPriority] || selectedPriority}
              </span>
              <button
                type="button"
                className="active-chip-remove"
                onClick={() => onPriorityChange('all')}
                title="Remove priority filter"
              >
                ✕
              </button>
            </div>
          )}

          {searchQuery.trim().length > 0 && (
            <div className="active-chip-pill">
              <span className="active-chip-icon">🔍</span>
              <span className="active-chip-text">"{searchQuery.trim()}"</span>
              <button
                type="button"
                className="active-chip-remove"
                onClick={() => onSearchChange('')}
                title="Clear search query"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. Sub-Header Bar (e.g. "24 Tasks" | "View: All Tasks v") */}
      <div className="todos-tasks-subheader-bar" id="todos-tasks-subheader">
        <div className="tasks-count-headline">
          <strong className="tasks-count-number">{totalTasksCount} Tasks</strong>
        </div>

        <div className="tasks-status-view-selector">
          <span className="tasks-view-label">View:</span>
          <div className="view-select-custom-wrapper">
            <select
              className="view-select-dropdown"
              id="tasks-view-select"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value as any)}
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <svg
              className="view-select-chevron"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
