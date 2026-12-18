import React from 'react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No Tasks Found',
  description = 'Create a task to begin organizing your work with ease.',
  actionText,
  onAction,
}) => {
  return (
    <div className="empty-state-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
      <div className="empty-illustration-box" style={{ marginBottom: '16px' }}>
        <svg width="100" height="100" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="55" fill="#F0F7FF" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect
            x="36"
            y="24"
            width="48"
            height="66"
            rx="6"
            fill="#FFFFFF"
            stroke="#2563EB"
            strokeWidth="2.2"
          />
          <rect x="49" y="20" width="22" height="8" rx="3" fill="#2563EB" />
          <line
            x1="45"
            y1="42"
            x2="72"
            y2="42"
            stroke="#93C5FD"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="45"
            y1="52"
            x2="68"
            y2="52"
            stroke="#93C5FD"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="45"
            y1="62"
            x2="74"
            y2="62"
            stroke="#93C5FD"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>{title}</h4>
      <p
        style={{
          fontSize: '0.9rem',
          color: 'var(--text-muted)',
          maxWidth: '400px',
          margin: '0 auto 16px',
        }}
      >
        {description}
      </p>
      {actionText && onAction && (
        <button type="button" className="btn-primary-action" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
};
