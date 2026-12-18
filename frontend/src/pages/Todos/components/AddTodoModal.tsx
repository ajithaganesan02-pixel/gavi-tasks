import React, { useState, useEffect } from 'react';
import type { Priority, CategoryItem, Task, TaskStatus } from '../../../types/task.types';
import { Modal } from '../../../components/common/Modal';

interface AddTodoModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  initialDueDate?: string;
  taskToEdit?: Task | null;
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
  onUpdate?: (id: string, updates: Partial<Task>) => void;
}

export const AddTodoModal: React.FC<AddTodoModalProps> = ({
  isOpen,
  onClose,
  categories,
  initialDueDate,
  taskToEdit,
  onSubmit,
  onUpdate,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [category, setCategory] = useState(categories[0]?.name || 'Work');
  const [dueDate, setDueDate] = useState(initialDueDate || '');
  const [assignedTo, setAssignedTo] = useState('Suganya');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [enableReminder, setEnableReminder] = useState(true);
  const [reminderType, setReminderType] = useState<
    'on_due_date' | '1_day_before' | '1_hour_before' | 'custom'
  >('on_due_date');
  const [reminderTime, setReminderTime] = useState('09:00');

  useEffect(() => {
    if (taskToEdit) {
      setTitle(taskToEdit.title || '');
      setDescription(taskToEdit.description || '');
      setPriority(taskToEdit.priority || 'medium');
      setCategory(taskToEdit.category || categories[0]?.name || 'Work');
      setDueDate(taskToEdit.dueDate || '');
      setAssignedTo(taskToEdit.assignedTo || 'Suganya');
      setStatus(taskToEdit.status || 'pending');
      setEnableReminder(taskToEdit.enableReminder !== false);
      setReminderType(taskToEdit.reminderType || 'on_due_date');
      setReminderTime(taskToEdit.reminderTime || '09:00');
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory(categories[0]?.name || 'Work');
      setDueDate(initialDueDate || '');
      setAssignedTo('Suganya');
      setStatus('pending');
      setEnableReminder(true);
      setReminderType('on_due_date');
      setReminderTime('09:00');
    }
  }, [taskToEdit, isOpen, initialDueDate, categories]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (taskToEdit && onUpdate) {
      onUpdate(taskToEdit.id, {
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        dueDate,
        assignedTo,
        status,
        enableReminder,
        reminderTime,
        reminderType,
      });
    } else {
      onSubmit(
        title.trim(),
        description.trim(),
        priority,
        category,
        dueDate,
        assignedTo,
        enableReminder,
        reminderTime,
        reminderType,
        status
      );
    }

    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={taskToEdit ? 'Edit Task' : 'Create New Task'}>
      <form onSubmit={handleSubmit}>
        <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
          <label>Task Title *</label>
          <input
            type="text"
            className="form-control-input"
            placeholder="e.g. Prepare client architecture demo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
          <label>Description</label>
          <textarea
            className="form-control-textarea"
            rows={3}
            placeholder="Add relevant notes, checklist items, or links..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '14px',
            marginBottom: '12px',
          }}
        >
          <div className="form-group-wrap">
            <label>Priority</label>
            <select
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
            <label>Category</label>
            <select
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

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '14px',
            marginBottom: '12px',
          }}
        >
          <div className="form-group-wrap">
            <label>Due Date</label>
            <input
              type="date"
              className="form-control-input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="form-group-wrap">
            <label>Assign To</label>
            <input
              type="text"
              className="form-control-input"
              placeholder="e.g. Suganya"
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '12px' }}>
          <label>Status</label>
          <select
            className="form-control-select"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Automated Due Date Reminder Card */}
        <div
          style={{
            marginBottom: '14px',
            padding: '10px 14px',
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
                fontSize: '0.88rem',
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
              gap: '12px',
              opacity: enableReminder ? 1 : 0.4,
              pointerEvents: enableReminder ? 'auto' : 'none',
              transition: 'opacity 0.2s ease',
            }}
          >
            <div className="form-group-wrap" style={{ marginBottom: 0 }}>
              <label style={{ fontSize: '0.78rem' }}>Reminder Type</label>
              <select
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
              <label style={{ fontSize: '0.78rem' }}>Reminder Time</label>
              <input
                type="time"
                className="form-control-input"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div
          className="modal-actions-row"
          style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}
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
            Cancel
          </button>
          <button
            type="submit"
            className="btn-modal-save"
            id="btn-modal-submit-task"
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
            Save Task
          </button>
        </div>
      </form>
    </Modal>
  );
};
