import React from 'react';
import type { Task } from '../../../types/task.types';
import { PriorityBadge, StatusBadge, CategoryBadge } from '../../../components/common/Badge';

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (task: Task) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  isOpen,
  onClose,
  onEdit,
}) => {
  if (!isOpen || !task) return null;

  const formatCreatedDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return d.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    } catch {
      // fallback
    }
    return dateStr;
  };

  return (
    <div
      className="modal-overlay"
      id="task-detail-modal-overlay"
      style={{ display: 'flex' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h3>Task Details</h3>
          <button
            type="button"
            id="btn-close-detail-modal"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              fontSize: '1.25rem',
              color: 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <h2
              style={{
                fontSize: '1.35rem',
                fontWeight: 800,
                color: 'var(--text-main)',
                margin: '0 0 8px',
                lineHeight: 1.3,
              }}
            >
              {task.title}
            </h2>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <PriorityBadge priority={task.priority} />
              <StatusBadge status={task.status} />
              <CategoryBadge category={task.category} />
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-surface)',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              fontSize: '0.92rem',
              lineHeight: 1.6,
            }}
          >
            <div
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                marginBottom: '6px',
                letterSpacing: '0.5px',
              }}
            >
              Full Task Description
            </div>
            <p
              id="detail-modal-desc"
              style={{ margin: 0, color: 'var(--text-main)', whiteSpace: 'pre-wrap' }}
            >
              {task.description || 'No detailed description provided.'}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              background: 'var(--bg-surface)',
              padding: '14px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  marginBottom: '3px',
                }}
              >
                Due Date
              </div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                📅 {task.dueDate || 'No deadline'}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  marginBottom: '3px',
                }}
              >
                Assigned To
              </div>
              <div style={{ color: '#9333ea', fontWeight: 600 }}>
                👤 {task.assignedTo || 'Suganya'}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  marginBottom: '3px',
                }}
              >
                Automated Reminder
              </div>
              <div
                style={{
                  color: task.enableReminder !== false ? '#2563eb' : 'var(--text-muted)',
                  fontWeight: 600,
                }}
              >
                {task.enableReminder !== false
                  ? `🔔 ${task.reminderTime || '09:00'} (${task.reminderType === '1_day_before' ? '1 Day Before' : task.reminderType === '1_hour_before' ? '1 Hour Before' : 'On Due Date'})`
                  : 'Disabled'}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  marginBottom: '3px',
                }}
              >
                Created
              </div>
              <div style={{ color: 'var(--text-main)', fontWeight: 600 }}>
                🕒 {formatCreatedDate(task.created)}
              </div>
            </div>
          </div>

          <div
            style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}
          >
            <button
              type="button"
              className="btn-modal-cancel"
              onClick={onClose}
              style={{
                padding: '10px 20px',
                backgroundColor: 'var(--bg-card, #ffffff)',
                border: '1px solid var(--border-color, #e2e8f0)',
                borderRadius: '12px',
                color: 'var(--text-muted, #475569)',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s ease',
              }}
            >
              Close
            </button>
            {onEdit && (
              <button
                type="button"
                className="btn-modal-save"
                onClick={() => {
                  onClose();
                  onEdit(task);
                }}
                style={{
                  padding: '10px 24px',
                  backgroundColor: '#2563eb',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
                  transition: 'all 0.2s ease',
                }}
              >
                Edit Task
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
