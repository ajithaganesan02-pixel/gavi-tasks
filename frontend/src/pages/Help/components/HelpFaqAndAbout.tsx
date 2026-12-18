import React, { useState } from 'react';
import type { FeatureRequest } from '../../../types/task.types';

interface HelpFaqAndAboutProps {
  features: FeatureRequest[];
  onUpvoteFeature: (id: string) => void;
  searchQuery: string;
}

export const HelpFaqAndAbout: React.FC<HelpFaqAndAboutProps> = ({
  features,
  onUpvoteFeature,
  searchQuery,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [contactSuccess, setContactSuccess] = useState(false);

  const guides = [
    {
      category: 'Fundamentals',
      title: 'Getting Started',
      desc: 'Welcome to GaviTasks! A fast, resilient task manager built for enterprise productivity.',
      steps: [
        'Open Dashboard to view current metrics.',
        'Organize work items by categories.',
        'Toggle Light or Pure Black Dark theme.',
      ],
    },
    {
      category: 'Core Workflow',
      title: 'Creating & Managing Tasks',
      desc: 'Quickly add tasks with priority tags, categories, and calendar deadlines.',
      steps: [
        'Type title and description in "Add New Todo".',
        'Set Priority (Low, Med, High, Urgent).',
        'Click circle to mark task Completed.',
      ],
    },
    {
      category: 'Organization',
      title: 'Categories Management',
      desc: 'Isolate Engineering, Work, Personal, and Study tasks into dedicated filtered views.',
      steps: [
        'Assign category dropdown during task creation.',
        'Use top category pills in Dashboard to filter.',
        'Color-coded category chips distinguish tasks.',
      ],
    },
    {
      category: 'Planning',
      title: 'Calendar & Due Dates',
      desc: 'Visualize deadlines with Sunday-start 7-column calendar and status indicators.',
      steps: [
        'Switch Month, Week, or Day view.',
        'Click date cell to filter scheduled tasks.',
        'Add Task pre-populates the selected date.',
      ],
    },
    {
      category: 'Analytics',
      title: 'Dashboard Overview',
      desc: 'Monitor completion statistics, pending backlog, and active tasks at a glance.',
      steps: [
        'View Total, Completed, Pending, and Active.',
        'Use Ctrl + K for lightning-fast search.',
        'One-click Start, Done, and Reopen actions.',
      ],
    },
    {
      category: 'Personalization',
      title: 'Settings & Theme Guide',
      desc: 'Configure notifications, date formats (DD/MM/YYYY), and pure black OLED dark mode.',
      steps: [
        'Open Settings from left sidebar.',
        'Select Dark Theme (#000000 pure black).',
        'Click "Save Changes" to persist settings.',
      ],
    },
  ];

  const faqs = [
    {
      q: 'How do I create a new task?',
      a: 'Navigate to the Dashboard, enter your task title and description into the "Add New Todo" form, select your priority and category, then click "+ Add Todo". You can also add tasks directly from the Calendar module for any selected date.',
    },
    {
      q: 'How do I mark a task as completed or reopen it?',
      a: 'Click the circle checkbox on the left side of any task card. Completed tasks are struck through and automatically update your dashboard completion metrics.',
    },
    {
      q: 'How do I change between Light and Pure Black Dark Theme?',
      a: 'Click the Sun / Moon icon located in the top navbar at any time. Your preference is automatically persisted across browser refreshes.',
    },
    {
      q: 'How do I view and organize upcoming tasks by due date?',
      a: 'Click Calendar in the sidebar. You can browse tasks in Month, Week, or Day views. Dates containing tasks display colored status chips (Orange for Pending, Purple for In Progress, Green for Completed). Clicking any date filters tasks in the side panel.',
    },
    {
      q: 'Can I recover deleted tasks?',
      a: 'For security and privacy, when a task is deleted with confirmation, it is permanently removed from the active workspace storage. In Settings → Task Preferences, ensure "Confirm Before Deleting" remains turned ON to avoid accidental removals.',
    },
    {
      q: 'Where is my application data stored?',
      a: 'GaviTasks uses resilient client-side storage with zero-latency instant hydration, ensuring your tasks, preferences, and tickets load in under 5 milliseconds even during offline workflows.',
    },
  ];

  const filteredGuides = searchQuery.trim()
    ? guides.filter(
        (g) =>
          g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          g.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
          g.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : guides;

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(true);
    setTimeout(() => setContactSuccess(false), 4000);
  };

  return (
    <>
      {/* ── SECTION 1: HELP CENTER ─────────────────────────── */}
      <section className="help-section-card" id="help-center">
        <div className="section-header-row">
          <div>
            <h2>📖 Help Center &amp; User Guides</h2>
          </div>
        </div>

        <div className="guides-grid">
          {filteredGuides.map((g) => (
            <div key={g.title} className="guide-box">
              <span className="guide-badge-pill">{g.category}</span>
              <h3>{g.title}</h3>
              <p>{g.desc}</p>
              <ul className="guide-steps-list">
                {g.steps.map((s, idx) => (
                  <li key={idx}>
                    <span className="step-num">{idx + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 2: FREQUENTLY ASKED QUESTIONS (FAQS) ───── */}
      <section className="help-section-card" id="faq-section">
        <div className="section-header-row">
          <div>
            <h2>❓ Frequently Asked Questions (FAQs)</h2>
          </div>
        </div>

        <div className="faq-accordion-container" id="faq-list-container">
          {faqs.map((f, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={f.q} className={`faq-item-card ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-question-btn"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                >
                  <span>{f.q}</span>
                  <svg
                    className="faq-chevron-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'var(--transition)',
                    }}
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>
                {isOpen && <div className="faq-answer-panel">{f.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* ── SECTION 3: CONTACT SUPPORT ─────────────────────── */}
      <section className="help-section-card" id="contact-section">
        <div className="section-header-row">
          <div>
            <h2>✉️ Contact Support</h2>
          </div>
        </div>

        {contactSuccess ? (
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              color: 'var(--success)',
              fontWeight: 700,
            }}
          >
            ✓ Support message sent successfully! Our engineering team will respond within 24 hours.
          </div>
        ) : (
          <form id="contactSupportForm" onSubmit={handleContactSubmit}>
            <div className="form-grid-2col">
              <div className="form-group-wrap">
                <label htmlFor="contact-name">Your Name *</label>
                <input
                  type="text"
                  id="contact-name"
                  className="form-control-input"
                  defaultValue="Gavi Engineer"
                  required
                />
              </div>
              <div className="form-group-wrap">
                <label htmlFor="contact-email">Your Email Address *</label>
                <input
                  type="email"
                  id="contact-email"
                  className="form-control-input"
                  defaultValue="engineer@gavitech.com"
                  required
                />
              </div>
            </div>

            <div className="form-grid-2col">
              <div className="form-group-wrap">
                <label htmlFor="contact-category">Issue Category *</label>
                <select id="contact-category" className="form-control-select" required>
                  <option value="Task Management">Task Management</option>
                  <option value="Calendar Issue">Calendar Issue</option>
                  <option value="Account Issue">Account Issue</option>
                  <option value="Notification Issue">Notification Issue</option>
                  <option value="Technical Issue">Technical Issue</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group-wrap">
                <label htmlFor="contact-subject">Subject *</label>
                <input
                  type="text"
                  id="contact-subject"
                  className="form-control-input"
                  placeholder="Brief summary of your question"
                  required
                />
              </div>
            </div>

            <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
              <label htmlFor="contact-message">Message *</label>
              <textarea
                id="contact-message"
                className="form-control-textarea"
                rows={4}
                placeholder="Please describe how we can assist you..."
                required
              ></textarea>
            </div>

            <button type="submit" className="btn-submit-support">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
              >
                <line x1="22" y1="2" x2="11" y2="13"></line>
                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
              <span>Send Support Message</span>
            </button>
          </form>
        )}
      </section>

      {/* ── SECTION 5: FEATURE REQUESTS ────────────────────── */}
      <section className="help-section-card" id="feature-section">
        <div className="section-header-row">
          <div>
            <h2>💡 Feature Requests &amp; Community Board</h2>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {features.map((f) => (
            <div
              key={f.id}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-lg)',
                padding: '20px 24px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '6px',
                  }}
                >
                  <span className="guide-badge-pill">{f.category}</span>
                  <strong style={{ fontSize: '1.05rem' }}>{f.title}</strong>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                  {f.desc}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => onUpvoteFeature(f.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(37, 99, 235, 0.12)',
                    color: '#2563eb',
                    border: '1px solid rgba(37, 99, 235, 0.25)',
                    cursor: 'pointer',
                    fontWeight: 800,
                  }}
                >
                  <span>▲</span>
                  <strong>{f.votes}</strong>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SECTION 6: ABOUT GAVITASKS ─────────────────────── */}
      <section className="help-section-card" id="about-section">
        <div className="section-header-row">
          <div>
            <h2>ℹ️ About GaviTasks</h2>
          </div>
        </div>

        <div className="about-app-card">
          <div className="about-logo-box">
            <svg
              width="44"
              height="44"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div className="about-text-content">
            <h3 className="about-app-title">GaviTasks Enterprise To-Do Manager</h3>
            <p className="about-app-version">
              <strong>Version 2.4.0 (Enterprise Release)</strong> · Build 2026.11.07 · Optimized for
              High Productivity
            </p>
            <p className="about-app-desc">
              Engineered by <strong>Gavi Technologies</strong> Multi-Role Engineering Team. Built
              with zero-latency client hydration, layered OLED Pure Black (#000000) design system,
              and responsive cross-platform layout.
            </p>
            <div className="about-footer-meta">
              <a href="#about-section" className="about-link">
                Terms of Service
              </a>
              <span className="about-sep">·</span>
              <a href="#about-section" className="about-link">
                Privacy Policy
              </a>
              <span className="about-sep">·</span>
              <span className="about-copy">© 2026 Gavi Technologies. All rights reserved.</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
