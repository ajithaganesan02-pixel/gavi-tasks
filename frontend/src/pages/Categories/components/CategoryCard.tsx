import React, { useState } from 'react';
import type { CategoryItem } from '../../../types/task.types';

interface CategoryCardProps {
  category: CategoryItem;
  taskCount: number;
  completedCount: number;
  onClick: () => void;
  onEdit: (cat: CategoryItem) => void;
  onDelete: (name: string) => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  category,
  taskCount,
  completedCount,
  onClick,
  onEdit,
  onDelete,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const percent = taskCount > 0 ? Math.round((completedCount / taskCount) * 100) : 0;
  const remainingCount = Math.max(0, taskCount - completedCount);

  return (
    <div
      className="category-card"
      id={`card-${category.name}`}
      style={{ '--cat-accent-color': category.color } as React.CSSProperties}
      onClick={onClick}
    >
      {/* Top Header with Icon and Actions */}
      <div className="card-top-header">
        <div
          className="cat-icon-badge"
          style={{
            background: `${category.color}15`,
            color: category.color,
            border: `1px solid ${category.color}35`,
          }}
        >
          {category.icon}
        </div>

        {/* Desktop Actions (Side-by-side Edit and Delete) */}
        <div className="cat-actions-menu cat-actions-desktop" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="btn-card-action btn-action-edit"
            onClick={() => onEdit(category)}
            title="Edit Category"
            aria-label="Edit Category"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button
            type="button"
            className="btn-card-action btn-action-delete"
            onClick={() => onDelete(category.name)}
            title="Delete Category"
            aria-label="Delete Category"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>

        {/* Mobile Compact Kebab Action Menu (...) */}
        <div className="cat-kebab-menu-wrap" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="btn-cat-kebab"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            title="Category Actions"
            aria-label="Category Actions"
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
              <circle cx="12" cy="12" r="1.5"></circle>
              <circle cx="19" cy="12" r="1.5"></circle>
              <circle cx="5" cy="12" r="1.5"></circle>
            </svg>
          </button>
          {isMenuOpen && (
            <div className="cat-kebab-dropdown open">
              <button
                type="button"
                className="cat-menu-item btn-action-edit"
                onClick={() => {
                  setIsMenuOpen(false);
                  onEdit(category);
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="cat-menu-item btn-action-delete text-danger"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDelete(category.name);
                }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="cat-main-content">
        <h3 className="cat-title-text">{category.name}</h3>
        <p className="cat-desc-text">{category.description || 'No description provided'}</p>
      </div>

      {/* Desktop Task Count & Progress */}
      <div className="cat-stats-row-desktop">
        <strong>{taskCount} Tasks</strong>
        <span>
          {completedCount} completed · {remainingCount} remaining
        </span>
      </div>

      {/* Mobile Single Row Counters */}
      <div className="cat-task-count-row">
        <span className="cat-task-count-label">{taskCount} Tasks</span>
      </div>

      <div className="cat-progress-container">
        <div
          className="cat-progress-bar"
          style={{ width: `${percent}%`, background: category.color || '#6366f1' }}
        ></div>
      </div>

      <div className="cat-completed-row">
        <span className="cat-completed-count-text">
          {completedCount}/{taskCount} completed
        </span>
      </div>

      {/* Modern Quick Access View Notes Link (Proposed UI) */}
      <div className="cat-card-action-footer">
        <span className="cat-view-notes-btn" style={{ color: category.color || '#6366f1' }}>
          <span>View Notes</span>
          <span>&rarr;</span>
        </span>
      </div>
    </div>
  );
};
