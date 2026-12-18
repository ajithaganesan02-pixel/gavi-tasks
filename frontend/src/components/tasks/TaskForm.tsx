import React, { useState } from 'react';
import type { Priority, CategoryItem, TaskStatus } from '../../types/task.types';

interface TaskFormProps {
  categories: CategoryItem[];
  onSubmit: (
    title: string,
    description: string,
    priority: Priority,
    category: string,
    dueDate: string,
    assignedTo?: string,
    enableReminder?: boolean,
    reminderTime?: string,
    reminderType?: 'on_due_date' | '1_day_before' | '1_hour_before' | 'custom',
    status?: TaskStatus
  ) => void;
  onOpenModal?: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ categories, onSubmit, onOpenModal }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState(categories[0]?.name || 'Work');
  const [dueDate, setDueDate] = useState('');
  const [assignedTo, setAssignedTo] = useState('Suganya');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [enableReminder, setEnableReminder] = useState(true);
  const [reminderType, setReminderType] = useState<
    'on_due_date' | '1_day_before' | '1_hour_before' | 'custom'
  >('on_due_date');
  const [reminderTime, setReminderTime] = useState('09:00');

  const handleReset = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setAssignedTo('Suganya');
    setStatus('pending');
    setPriority('medium');
    setCategory(categories[0]?.name || 'Work');
    setEnableReminder(true);
    setReminderType('on_due_date');
    setReminderTime('09:00');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit(
      title,
      description,
      priority,
      category,
      dueDate,
      assignedTo,
      enableReminder,
      reminderTime,
      reminderType,
      status
    );
    handleReset();
  };

  return (
    <div className="add-todo-card">
      <div
        className="card-header-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}
      >
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            style={{ color: 'var(--primary, #2563eb)' }}
          >
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="16"></line>
            <line x1="8" y1="12" x2="16" y2="12"></line>
          </svg>
          <span>Create New Task</span>
        </h3>
        {onOpenModal && (
          <button
            type="button"
            className="btn-modal-popout"
            onClick={onOpenModal}
            title="Open in Full Dialog Modal"
            style={{
              background: 'transparent',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '8px',
              padding: '5px 10px',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--text-muted, #64748b)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              transition: 'var(--transition)',
            }}
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M15 3h6v6"></path>
              <path d="M10 14L21 3"></path>
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            </svg>
            <span>Modal</span>
          </button>
        )}
      </div>

      <form id="create-todo-form" onSubmit={handleSubmit}>
        <div className="form-group-wrap" style={{ marginBottom: '14px' }}>
          <label htmlFor="todo-title">Task Title *</label>
          <input
            type="text"
            id="todo-title"
            className="form-control-input"
            placeholder="e.g. Prepare client architecture demo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '14px' }}>
          <label htmlFor="todo-desc">Description</label>
          <textarea
            id="todo-desc"
            className="form-control-textarea"
            rows={2}
            placeholder="Add relevant notes, checklist items, or links..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        {/* Priority & Category Grid (2 cols 50/50) */}
        <div
          className="form-row-2col"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <div className="form-group-wrap">
            <label htmlFor="todo-priority">Priority</label>
            <select
              id="todo-priority"
              className="form-control-select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
            >
              <option value="urgent">🟣 Urgent</option>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>

          <div className="form-group-wrap">
            <label htmlFor="todo-category">Category</label>
            <select
              id="todo-category"
              className="form-control-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Due Date & Assign To Grid (2 cols 50/50) */}
        <div
          className="form-row-2col"
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: '14px',
          }}
        >
          <div className="form-group-wrap">
            <label htmlFor="todo-due-date">Due Date</label>
            <input
              type="date"
              id="todo-due-date"
              className="form-control-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-group-wrap">
            <label htmlFor="todo-assign-to">Assign To</label>
            <input
              type="text"
              id="todo-assign-to"
              className="form-control-input"
              placeholder="e.g. Suganya"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            />
          </div>
        </div>

        {/* Status Dropdown (1:1 with My Todos AddTodoModal) */}
        <div className="form-group-wrap" style={{ marginBottom: '14px' }}>
          <label htmlFor="todo-status">Status</label>
          <select
            id="todo-status"
            className="form-control-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Automated Task Reminder Box (1:1 with My Todos AddTodoModal) */}
        <div
          className="automated-reminder-card"
          style={{
            marginBottom: '18px',
            padding: '12px 14px',
            background: 'var(--bg-surface, #f8fafc)',
            border: '1px solid var(--border-color, #e2e8f0)',
            borderRadius: 'var(--radius-md, 10px)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <span
              style={{
                fontSize: '0.86rem',
                fontWeight: 700,
                color: 'var(--text-main)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>🔔</span> Automated Task Reminder
            </span>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
              }}
            >
              <input
                type="checkbox"
                id="todo-enable-reminder"
                checked={enableReminder}
                onChange={(e) => setEnableReminder(e.target.checked)}
                style={{ accentColor: '#2563eb', width: '16px', height: '16px' }}
              />
              <span>Enabled</span>
            </label>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '10px',
              opacity: enableReminder ? 1 : 0.4,
              pointerEvents: enableReminder ? 'auto' : 'none',
              transition: 'opacity 0.2s ease',
            }}
          >
            <div className="form-group-wrap" style={{ marginBottom: 0 }}>
              <label htmlFor="todo-reminder-type" style={{ fontSize: '0.78rem' }}>
                Reminder Type
              </label>
              <select
                id="todo-reminder-type"
                className="form-control-select"
                value={reminderType}
                onChange={(e) => setReminderType(e.target.value as any)}
              >
                <option value="on_due_date">On Due Date</option>
                <option value="1_day_before">1 Day Before</option>
                <option value="1_hour_before">1 Hour Before</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div className="form-group-wrap" style={{ marginBottom: 0 }}>
              <label htmlFor="todo-reminder-time" style={{ fontSize: '0.78rem' }}>
                Reminder Time
              </label>
              <input
                type="time"
                id="todo-reminder-time"
                className="form-control-input"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Buttons (Cancel / Reset & Save Task) */}
        <div
          className="task-form-actions-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '10px',
            marginTop: 'auto',
            paddingTop: '16px',
          }}
        >
          <button
            type="button"
            className="btn-reset-form"
            onClick={handleReset}
            style={{
              padding: '10px 20px',
              backgroundColor: 'var(--bg-card, #ffffff)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '12px',
              fontSize: '0.88rem',
              fontWeight: 700,
              color: 'var(--text-muted, #64748b)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
              transition: 'all 0.2s ease',
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            id="btn-submit-todo"
            className="btn-submit-todo"
            style={{
              padding: '10px 24px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              fontSize: '0.92rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
              transition: 'all 0.2s ease',
            }}
          >
            <span>Save Task</span>
          </button>
        </div>
      </form>
    </div>
  );
};
