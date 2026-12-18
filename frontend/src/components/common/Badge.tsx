import React from 'react';
import type { Priority, TaskStatus } from '../../types/task.types';

interface PriorityBadgeProps {
  priority: Priority;
  showIcon?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => {
  return (
    <span className={`badge-pill badge-priority-${priority}`}>● {priority.toUpperCase()}</span>
  );
};

interface StatusBadgeProps {
  status: TaskStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const getLabel = (s: TaskStatus) => {
    switch (s) {
      case 'in_progress':
        return 'In Progress';
      case 'pending':
        return 'Pending';
      case 'completed':
        return 'Completed';
    }
  };

  return <span className={`badge-pill badge-status-${status}`}>{getLabel(status)}</span>;
};

interface CategoryBadgeProps {
  category: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({ category }) => {
  return <span className="badge-pill badge-category-default">{category}</span>;
};
