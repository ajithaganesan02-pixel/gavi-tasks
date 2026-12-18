import React from 'react';
import type { Task } from '../../types/task.types';
import { PriorityBadge } from '../common/Badge';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onUpdateStatus?: (id: string, status: Task['status']) => void;
  onDelete: (id: string) => void;
  onEdit?: (task: Task) => void;
  onViewDetail?: (task: Task) => void;
  todayStr?: string;
  isSelected?: boolean;
  onToggleSelect?: (id: string, isChecked: boolean) => void;
  viewMode?: 'list' | 'grid' | 'panel';
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onToggleComplete,
  onUpdateStatus,
  onDelete,
  onEdit,
  onViewDetail,
  isSelected,
  onToggleSelect,
  viewMode = 'list',
}) => {
  const isCompleted = task.status === 'completed';

  const priorityBorderMap: Record<string, string> = {
    urgent: '#8b5cf6',
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981',
  };
  const borderLeftColor = priorityBorderMap[task.priority] || '#cbd5e1';

  const formatDisplayDate = (dateStr?: string) => {
    if (!dateStr) return 'No deadline';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const months = [
          'Jan',
          'Feb',
          'Mar',
          'Apr',
          'May',
          'Jun',
          'Jul',
          'Aug',
          'Sep',
          'Oct',
          'Nov',
          'Dec',
        ];
        const year = parts[0];
        const month = months[parseInt(parts[1], 10) - 1] || parts[1];
        const day = parseInt(parts[2], 10);
        return `${month} ${day}, ${year}`;
      }
    } catch {
      // fallback
    }
    return dateStr;
  };

  const formattedDueDate = formatDisplayDate(task.dueDate);

  const completionCheckbox = (
    <div
      className={`todo-checkbox-custom ${isCompleted ? 'checked' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onToggleComplete(task.id);
      }}
      title={isCompleted ? 'Reopen Task' : 'Mark Task Completed'}
      style={{
        width: '22px',
        height: '22px',
        borderRadius: '50%',
        border: isCompleted ? '2px solid #2563eb' : '2px solid var(--border-color)',
        background: isCompleted ? 'rgba(37, 99, 235, 0.12)' : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        marginTop: viewMode === 'grid' ? '2px' : 0,
      }}
    >
      {isCompleted && (
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#2563eb"
          strokeWidth="3.2"
        >
          <polyline points="20 6 9 17 4 12" />
        </svg>
      )}
    </div>
  );

  const bulkSelectBox = onToggleSelect ? (
    <input
      type="checkbox"
      className="task-bulk-select-box"
      checked={isSelected || false}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onToggleSelect(task.id, e.target.checked)}
      title="Select task for bulk actions"
      aria-label={`Select ${task.title}`}
      style={{
        cursor: 'pointer',
        width: '16px',
        height: '16px',
        flexShrink: 0,
        accentColor: '#2563eb',
        marginTop: viewMode === 'grid' ? '4px' : 0,
      }}
    />
  ) : null;

  const metadataPills = (
    <div
      className="task-meta-row"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        flexWrap: 'wrap',
        width: '100%',
      }}
    >
      <PriorityBadge priority={task.priority} />
      {task.category && (
        <span
          className="badge-pill badge-category"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.76rem',
            fontWeight: 700,
            background: 'rgba(100, 116, 139, 0.1)',
            color: 'var(--text-muted, #64748b)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full, 9999px)',
          }}
        >
          🏷️ {task.category}
        </span>
      )}
      {task.status && (
        <span
          className={`badge-pill badge-status badge-status-${task.status}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.76rem',
            fontWeight: 700,
            padding: '2px 8px',
            borderRadius: 'var(--radius-full, 9999px)',
            background:
              task.status === 'completed'
                ? 'rgba(16, 185, 129, 0.12)'
                : task.status === 'in_progress'
                  ? 'rgba(139, 92, 246, 0.12)'
                  : 'rgba(245, 158, 11, 0.12)',
            color:
              task.status === 'completed'
                ? '#10b981'
                : task.status === 'in_progress'
                  ? '#8b5cf6'
                  : '#f59e0b',
          }}
        >
          {task.status === 'in_progress'
            ? 'In Progress'
            : task.status === 'completed'
              ? 'Completed'
              : 'Pending'}
        </span>
      )}
      <span
        className="task-due-date-pill"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '0.82rem',
          fontWeight: 600,
          color: 'var(--text-muted)',
        }}
      >
        📅 {formattedDueDate}
      </span>
      {task.enableReminder !== false && task.dueDate && (
        <span
          className="task-reminder-pill"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '0.76rem',
            fontWeight: 700,
            background: 'rgba(59, 130, 246, 0.1)',
            color: '#2563eb',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
          }}
        >
          🔔 {task.reminderTime || '09:00'}
        </span>
      )}
    </div>
  );

  const actionButtons = (
    <div
      className="todo-card-actions task-desktop-actions"
      onClick={(e) => e.stopPropagation()}
      style={{
        display: 'flex',
        gap: '6px',
        alignItems: 'center',
        flexShrink: 0,
        justifyContent: viewMode === 'grid' ? 'flex-end' : 'flex-start',
        width: viewMode === 'grid' ? '100%' : 'auto',
        marginTop: viewMode === 'grid' ? 'auto' : 0,
        paddingTop: viewMode === 'grid' ? '10px' : 0,
        borderTop: viewMode === 'grid' ? '1px dashed var(--border-color, #e2e8f0)' : 'none',
      }}
    >
      {onUpdateStatus && task.status === 'pending' && (
        <button
          type="button"
          className="btn-action-pill btn-status-action"
          onClick={() => onUpdateStatus(task.id, 'in_progress')}
          title="Start Task"
          style={{
            padding: '4px 10px',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-surface, #ffffff)',
            border: '1px solid var(--border-color, #e2e8f0)',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: 'var(--text-main, #0f172a)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          ▶ Start
        </button>
      )}

      {onUpdateStatus && task.status === 'in_progress' && (
        <button
          type="button"
          className="btn-action-pill btn-status-action"
          onClick={() => onUpdateStatus(task.id, 'completed')}
          title="Mark Complete"
          style={{
            padding: '4px 10px',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-surface, #ffffff)',
            border: '1px solid var(--border-color, #e2e8f0)',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: '#10b981',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          ✓ Done
        </button>
      )}

      {onUpdateStatus && task.status === 'completed' && (
        <button
          type="button"
          className="btn-action-pill btn-status-action"
          onClick={() => onUpdateStatus(task.id, 'pending')}
          title="Reopen Task"
          style={{
            padding: '4px 10px',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-surface, #ffffff)',
            border: '1px solid var(--border-color, #e2e8f0)',
            fontSize: '0.76rem',
            fontWeight: 700,
            color: 'var(--text-muted, #64748b)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          ↺ Reopen
        </button>
      )}

      {onEdit && (
        <button
          type="button"
          className="btn-action-pill btn-edit-task"
          onClick={() => onEdit(task)}
          title="Edit Task"
          style={{
            padding: '4px 10px',
            borderRadius: '8px',
            backgroundColor: 'var(--bg-surface, #ffffff)',
            border: '1px solid var(--border-color, #e2e8f0)',
            fontSize: '0.82rem',
            fontWeight: 700,
            color: 'var(--text-main, #0f172a)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ✎
        </button>
      )}

      <button
        type="button"
        className="btn-action-pill btn-delete-task"
        onClick={() => onDelete(task.id)}
        title="Delete Task"
        style={{
          padding: '4px 10px',
          borderRadius: '8px',
          backgroundColor: 'var(--bg-surface, #ffffff)',
          border: '1px solid var(--border-color, #e2e8f0)',
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#ef4444',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        🗑
      </button>
    </div>
  );

  const chevronIcon = (
    <div
      className="task-chevron-btn"
      onClick={(e) => {
        e.stopPropagation();
        if (onViewDetail) onViewDetail(task);
      }}
      title="View Full Task Details & History"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '28px',
        height: '28px',
        borderRadius: '8px',
        color: 'var(--text-muted)',
        flexShrink: 0,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      }}
    >
      <svg
        className="task-detail-chevron-icon"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ display: 'block' }}
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </div>
  );

  if (viewMode === 'panel') {
    return (
      <div
        className={`todo-item-card is-panel-card priority-${task.priority || 'medium'} ${isCompleted ? 'completed' : ''}`}
        id={`task-item-${task.id}`}
        onClick={() => {
          if (onViewDetail) onViewDetail(task);
        }}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderLeft: `4px solid ${borderLeftColor}`,
          borderRadius: '12px',
          padding: '12px 14px',
          transition: 'var(--transition)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          cursor: 'pointer',
          boxSizing: 'border-box',
          width: '100%',
          position: 'relative',
        }}
      >
        {/* Top Row: Checkbox + Title + Chevron > */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '8px',
            width: '100%',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              flex: 1,
              minWidth: 0,
            }}
          >
            {completionCheckbox}
            <h4
              className={`todo-title-heading ${isCompleted ? 'line-through' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetail) onViewDetail(task);
              }}
              title="Click to view full description and details"
              style={{
                fontSize: '0.94rem',
                fontWeight: 700,
                margin: 0,
                marginTop: '1px',
                textDecoration: isCompleted ? 'line-through' : 'none',
                color: isCompleted ? 'var(--text-muted)' : 'var(--text-main)',
                wordBreak: 'break-word',
                lineHeight: '1.35',
                cursor: 'pointer',
                flex: 1,
              }}
            >
              {task.title}
            </h4>
          </div>
          {chevronIcon}
        </div>

        {/* Middle Metadata Badges Row */}
        <div
          className="task-meta-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            flexWrap: 'wrap',
            paddingLeft: '32px',
            width: '100%',
          }}
        >
          <PriorityBadge priority={task.priority} />
          {task.category && (
            <span
              className="badge-pill badge-category"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.74rem',
                fontWeight: 700,
                background: 'rgba(100, 116, 139, 0.1)',
                color: 'var(--text-muted, #64748b)',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full, 9999px)',
              }}
            >
              🏷️ {task.category}
            </span>
          )}
          {task.status && (
            <span
              className={`badge-pill badge-status badge-status-${task.status}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 'var(--radius-full, 9999px)',
                background:
                  task.status === 'completed'
                    ? 'rgba(16, 185, 129, 0.12)'
                    : task.status === 'in_progress'
                      ? 'rgba(139, 92, 246, 0.12)'
                      : 'rgba(245, 158, 11, 0.12)',
                color:
                  task.status === 'completed'
                    ? '#10b981'
                    : task.status === 'in_progress'
                      ? '#8b5cf6'
                      : '#f59e0b',
              }}
            >
              {task.status === 'in_progress'
                ? 'In Progress'
                : task.status === 'completed'
                  ? 'Completed'
                  : 'Pending'}
            </span>
          )}
          {task.enableReminder !== false && (
            <span
              className="task-reminder-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '0.74rem',
                fontWeight: 700,
                background: 'rgba(59, 130, 246, 0.1)',
                color: '#2563eb',
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
              }}
            >
              🔔 {task.reminderTime || '09:00'}
            </span>
          )}
        </div>

        {/* Bottom Actions Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '2px',
            paddingTop: '8px',
            borderTop: '1px solid var(--border-color)',
            paddingLeft: '32px',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {task.description ? (
            <span
              style={{
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '140px',
              }}
              title={task.description}
            >
              {task.description}
            </span>
          ) : (
            <span></span>
          )}
          {actionButtons}
        </div>
      </div>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div
        className={`todo-item-card is-grid-card priority-${task.priority || 'medium'} ${isCompleted ? 'completed' : ''}`}
        id={`task-item-${task.id}`}
        onClick={() => {
          if (onViewDetail) onViewDetail(task);
        }}
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderLeft: `4px solid ${borderLeftColor}`,
          borderRadius: '14px',
          padding: '16px',
          transition: 'var(--transition)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          gap: '12px',
          cursor: 'pointer',
          boxSizing: 'border-box',
          width: '100%',
          position: 'relative',
          minHeight: '165px',
        }}
      >
        {/* Top Header Row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', width: '100%' }}>
          {bulkSelectBox}
          {completionCheckbox}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h4
              className={`todo-title-heading ${isCompleted ? 'line-through' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                if (onViewDetail) onViewDetail(task);
              }}
              title="Click to view full description and details"
              style={{
                fontSize: '0.98rem',
                fontWeight: 800,
                margin: 0,
                textDecoration: isCompleted ? 'line-through' : 'none',
                color: isCompleted ? 'var(--text-muted)' : 'var(--text-main)',
                wordBreak: 'break-word',
                lineHeight: '1.35',
                cursor: 'pointer',
              }}
            >
              {task.title}
            </h4>
          </div>
          {chevronIcon}
        </div>

        {/* Middle Metadata */}
        {metadataPills}

        {/* Bottom Actions */}
        {actionButtons}
      </div>
    );
  }

  // Otherwise: LIST VIEW
  return (
    <div
      className={`todo-item-card priority-${task.priority || 'medium'} ${isCompleted ? 'completed' : ''}`}
      id={`task-item-${task.id}`}
      onClick={() => {
        if (onViewDetail) onViewDetail(task);
      }}
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderLeft: `4px solid ${borderLeftColor}`,
        borderRadius: '14px',
        padding: '14px 18px',
        transition: 'var(--transition)',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        cursor: 'pointer',
        boxSizing: 'border-box',
        width: '100%',
        position: 'relative',
      }}
    >
      {bulkSelectBox}
      {completionCheckbox}

      {/* Content Column */}
      <div className="todo-content-col" style={{ flex: 1, minWidth: 0 }}>
        <div
          className="task-top-row"
          style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}
        >
          <h4
            className={`todo-title-heading ${isCompleted ? 'line-through' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              if (onViewDetail) onViewDetail(task);
            }}
            title="Click to view full description and details"
            style={{
              fontSize: '1rem',
              fontWeight: 800,
              margin: 0,
              textDecoration: isCompleted ? 'line-through' : 'none',
              color: isCompleted ? 'var(--text-muted)' : 'var(--text-main)',
              wordBreak: 'break-word',
              cursor: 'pointer',
            }}
          >
            {task.title}
          </h4>
        </div>
        {metadataPills}
      </div>

      {actionButtons}
      {chevronIcon}
    </div>
  );
};
