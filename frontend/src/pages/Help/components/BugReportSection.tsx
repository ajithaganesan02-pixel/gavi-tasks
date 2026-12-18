import React, { useState } from 'react';
import type { SupportTicket } from '../../../types/task.types';

interface BugReportSectionProps {
  tickets: SupportTicket[];
  onSubmitBug: (title: string, type: string, desc: string, steps: string) => void;
}

export const BugReportSection: React.FC<BugReportSectionProps> = ({ tickets, onSubmitBug }) => {
  const [bugTitle, setBugTitle] = useState('');
  const [bugType, setBugType] = useState('UI Glitch');
  const [bugDesc, setBugDesc] = useState('');
  const [bugSteps, setBugSteps] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bugTitle.trim() || !bugDesc.trim()) return;

    onSubmitBug(bugTitle.trim(), bugType, bugDesc.trim(), bugSteps.trim());
    setBugTitle('');
    setBugDesc('');
    setBugSteps('');
  };

  return (
    <section className="help-section-card" id="report-section">
      <div className="section-header-row">
        <div>
          <h2>🐞 Report a Problem &amp; Ticket Tracking</h2>
        </div>
      </div>

      <form id="reportBugForm" onSubmit={handleSubmit}>
        <div className="form-grid-2col">
          <div className="form-group-wrap">
            <label htmlFor="bug-title">Problem Title *</label>
            <input
              type="text"
              id="bug-title"
              className="form-control-input"
              placeholder="e.g. Due date badge alignment on mobile"
              value={bugTitle}
              onChange={(e) => setBugTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group-wrap">
            <label htmlFor="bug-type">Issue Type *</label>
            <select
              id="bug-type"
              className="form-control-select"
              value={bugType}
              onChange={(e) => setBugType(e.target.value)}
            >
              <option value="UI Glitch">UI Glitch</option>
              <option value="Data Sync Error">Data Sync Error</option>
              <option value="Theme Display">Theme Display</option>
              <option value="Calendar Navigation">Calendar Navigation</option>
              <option value="Performance">Performance</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
          <label htmlFor="bug-desc">Problem Description *</label>
          <textarea
            id="bug-desc"
            className="form-control-textarea"
            rows={3}
            placeholder="Explain what occurred versus what was expected..."
            value={bugDesc}
            onChange={(e) => setBugDesc(e.target.value)}
            required
          />
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '20px' }}>
          <label htmlFor="bug-steps">Steps to Reproduce</label>
          <textarea
            id="bug-steps"
            className="form-control-textarea"
            rows={2}
            placeholder="1. Go to Calendar -> 2. Click Week View..."
            value={bugSteps}
            onChange={(e) => setBugSteps(e.target.value)}
          />
        </div>

        <button type="submit" id="btn-submit-bug" className="btn-submit-support">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
          >
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
            <line x1="12" y1="9" x2="12" y2="13"></line>
            <line x1="12" y1="17" x2="12.01" y2="17"></line>
          </svg>
          <span>Submit Bug Report</span>
        </button>
      </form>

      {/* Live Ticket Tracking List */}
      <div className="tickets-tracking-card" style={{ marginTop: '28px' }}>
        <h3
          style={{
            fontSize: '1.1rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px',
          }}
        >
          <span>🎫 My Reported Tickets</span>
          <span id="ticket-count-badge" className="ticket-id-tag">
            {tickets.length} Active
          </span>
        </h3>

        <div className="tickets-list" id="tickets-render-target">
          {tickets.map((t) => (
            <div key={t.id} className="ticket-item-row" id={`row-${t.id}`}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <span className="ticket-id-tag">{t.id}</span>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ fontSize: '0.92rem', wordBreak: 'break-word' }}>
                    {t.title}
                  </strong>
                  <div
                    style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}
                  >
                    Category: {t.type} · Submitted {t.created}
                  </div>
                </div>
              </div>
              <span
                className={`ticket-status-badge status-${t.status.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {t.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
