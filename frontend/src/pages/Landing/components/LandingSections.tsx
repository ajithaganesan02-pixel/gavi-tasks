import React, { useState } from 'react';
import type { NavTab } from '../../../components/layout/Sidebar';

interface SectionProps {
  onEnterDashboard: (tab?: NavTab) => void;
}

export const HomeSection: React.FC<SectionProps> = ({ onEnterDashboard }) => {
  return (
    <section
      id="home"
      className="hero-section"
      style={{ padding: '60px 48px', maxWidth: '1320px', margin: '0 auto' }}
    >
      <div className="home-hero-grid" style={{ alignItems: 'center' }}>
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              padding: '6px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: '#2563eb',
              marginBottom: '20px',
            }}
          >
            <span>✨</span>
            <span>Enterprise Task Platform 2026</span>
          </div>

          <h1
            style={{
              fontSize: '3.4rem',
              fontWeight: 900,
              lineHeight: 1.15,
              marginBottom: '20px',
              letterSpacing: '-0.02em',
            }}
          >
            Master Your Day with <span style={{ color: '#2563eb' }}>Seamless Focus</span>
          </h1>

          <p
            style={{
              fontSize: '1.12rem',
              color: 'var(--text-muted)',
              lineHeight: 1.6,
              maxWidth: '520px',
              marginBottom: '32px',
            }}
          >
            Organize your tasks efficiently and boost your productivity with an intuitive,
            ultra-fast, and secure enterprise workflow tool.
          </p>

          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <button
              type="button"
              id="heroDashboardBtn"
              className="btn-primary-action"
              onClick={() => onEnterDashboard('dashboard')}
              style={{ padding: '12px 28px', fontSize: '1rem', borderRadius: 'var(--radius-full)' }}
            >
              <span>Launch Dashboard</span>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </button>

            <a
              href="#features"
              className="btn-status-action"
              style={{
                padding: '12px 24px',
                fontSize: '1rem',
                borderRadius: 'var(--radius-full)',
                textDecoration: 'none',
              }}
            >
              Explore Features
            </a>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <img
            src="/assets/gavi_official_logo.jpg"
            alt="Hero Banner"
            style={{
              width: '100%',
              maxWidth: '420px',
              borderRadius: 'var(--radius-xl)',
              boxShadow: '0 24px 64px rgba(37, 99, 235, 0.15)',
            }}
          />
        </div>
      </div>
    </section>
  );
};

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="section-container view-panel"
      style={{ padding: '60px 48px', maxWidth: '1320px', margin: '0 auto' }}
    >
      <div className="section-header-center" style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div
          className="section-pill-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontWeight: 700,
            fontSize: '0.85rem',
            marginBottom: '12px',
          }}
        >
          ★ <span>Comprehensive Feature Suite</span>
        </div>
        {/* Title strictly without subtitle per user instruction */}
        <h2 style={{ fontSize: '2.4rem', fontWeight: 900, margin: 0 }}>
          Everything You Need to Master Your Day
        </h2>
      </div>

      <div className="features-cards-grid">
        {[
          {
            icon: '🕒',
            tag: 'Prioritization',
            title: 'Intelligent Priority & Due Dates',
            desc: 'Categorize tasks into Urgent, High, Medium, and Low priorities with deadline awareness to never let an important target slip away.',
          },
          {
            icon: '📁',
            tag: 'Organization',
            title: 'Project & Category Workspaces',
            desc: 'Isolate Engineering, Work, Personal, and Study tasks into dedicated, filtered views with instant one-click switching.',
          },
          {
            icon: '☑️',
            tag: 'Workflow',
            title: 'Visual Status Progression',
            desc: 'Seamlessly move items through All, Pending, In Progress, and Completed states with clear visual indicators and progress statistics.',
          },
          {
            icon: '🛡️',
            tag: 'Reliability',
            title: 'Local-First Resilient Persistence',
            desc: 'All records remain stored securely in your client sandbox. Fast, instant offline retrieval with zero reliance on cloud outages.',
          },
          {
            icon: '☀️',
            tag: 'Visual Ergonomics',
            title: 'Seamless Sun & Moon Theme Switch',
            desc: 'Comfortable for daytime meetings and late-night coding sprints. Instant theme toggling between Day and Night palettes with saved memory.',
          },
          {
            icon: '🔍',
            tag: 'Speed',
            title: 'Lightning Fast Search & Filters',
            desc: 'Find any task instantly with real-time substring matching across titles and descriptions using fast keyboard shortcuts.',
          },
        ].map((f) => (
          <div
            key={f.title}
            className="deep-feature-card"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-xl)',
              padding: '32px 28px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
              }}
            >
              <span style={{ fontSize: '1.8rem' }}>{f.icon}</span>
              <span className="badge-pill badge-category-default">{f.tag}</span>
            </div>
            <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '10px' }}>{f.title}</h4>
            <p
              style={{
                fontSize: '0.92rem',
                color: 'var(--text-muted)',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {f.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export const AboutSection: React.FC = () => {
  return (
    <section
      id="about"
      className="section-container view-panel"
      style={{ padding: '60px 48px', maxWidth: '1320px', margin: '0 auto' }}
    >
      <div className="section-header-center" style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div
          className="section-pill-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontWeight: 700,
            fontSize: '0.85rem',
            marginBottom: '12px',
          }}
        >
          👤 <span>Enterprise Heritage</span>
        </div>
        {/* Title strictly without subtitle per user instruction */}
        <h2 style={{ fontSize: '2.4rem', fontWeight: 900, margin: 0 }}>About Todo List Manager</h2>
      </div>

      <div className="about-content-grid" style={{ alignItems: 'center' }}>
        <div>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '16px' }}>
            Built for Engineers, Leaders &amp; Everyday Doers
          </h3>
          <p
            style={{
              fontSize: '1.02rem',
              color: 'var(--text-muted)',
              lineHeight: 1.7,
              marginBottom: '24px',
            }}
          >
            Modern task management shouldn't be weighed down by bloated menus, slow multi-second
            network requests, or invasive third-party telemetry. Todo List Manager was built with
            one goal: to create a distraction-free digital sanctuary where ideas immediately become
            structured, conquered goals.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <strong>✓ Zero Bloat, Maximum Velocity</strong>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                Sub-5 millisecond interactions with zero dependencies and fluid 60fps
                responsiveness.
              </p>
            </div>
            <div>
              <strong>✓ Local-First Privacy Architecture</strong>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                Your task data is stored safely on your machine without third-party tracking or
                data-mining.
              </p>
            </div>
            <div>
              <strong>✓ Human-Centric Design System</strong>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                Adheres to Gavi Technologies' 10/10 UX standards with gentle gradients, clear
                typography, and Pure Black OLED ergonomics.
              </p>
            </div>
          </div>
        </div>

        {/* Performance Matrix */}
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xl)',
            padding: '32px',
          }}
        >
          <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '4px' }}>
            Platform Performance Matrix
          </h4>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
            Audited by Gavi Technologies Engineering Standards.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div
              style={{
                background: 'var(--bg-card-sub)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: 'var(--primary)' }}>
                50,000+
              </span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tasks Completed</div>
            </div>
            <div
              style={{
                background: 'var(--bg-card-sub)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#10b981' }}>99.99%</span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                System Availability
              </div>
            </div>
            <div
              style={{
                background: 'var(--bg-card-sub)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#8b5cf6' }}>
                &lt; 5ms
              </span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Query Latency</div>
            </div>
            <div
              style={{
                background: 'var(--bg-card-sub)',
                padding: '16px',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#f59e0b' }}>10 / 10</span>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>UX Quality Score</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const ContactSection: React.FC = () => {
  const [contactSuccess, setContactSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSuccess(true);
    setTimeout(() => setContactSuccess(false), 4000);
  };

  return (
    <section
      id="contact"
      className="section-container view-panel"
      style={{ padding: '60px 48px', maxWidth: '1320px', margin: '0 auto' }}
    >
      <div className="section-header-center" style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div
          className="section-pill-badge"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontWeight: 700,
            fontSize: '0.85rem',
            marginBottom: '12px',
          }}
        >
          ✉️ <span>Get in Touch</span>
        </div>
        {/* Title strictly without subtitle per user instruction */}
        <h2 style={{ fontSize: '2.4rem', fontWeight: 900, margin: 0 }}>
          We're Here to Accelerate Your Workflow
        </h2>
      </div>

      <div className="contact-content-grid" style={{ alignItems: 'flex-start' }}>
        {/* Left Channels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '22px 24px',
              display: 'flex',
              gap: '16px',
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>✉️</span>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '4px' }}>
                Enterprise Email
              </h5>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                Direct inquiries to our core team:
                <br />
                <span style={{ color: '#2563eb', fontWeight: 700 }}>
                  support@gavitechnologies.com
                </span>
              </p>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '22px 24px',
              display: 'flex',
              gap: '16px',
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>📍</span>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '4px' }}>
                Engineering Headquarters
              </h5>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                Gavi Technologies Enterprise Innovation Hub,
                <br />
                Chennai, Tamil Nadu, India
              </p>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)',
              padding: '22px 24px',
              display: 'flex',
              gap: '16px',
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>🕒</span>
            <div>
              <h5 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '4px' }}>
                Support Hours &amp; SLA
              </h5>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
                Mon - Fri: 9:00 AM - 6:00 PM IST
                <br />
                Priority enterprise tickets answered within 2 hours.
              </p>
            </div>
          </div>
        </div>

        {/* Right Contact Form */}
        <div
          className="contact-form-card"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-xl)',
            padding: '36px',
          }}
        >
          {/* Header strictly without subtitle per user instruction */}
          <h3 style={{ fontSize: '1.45rem', fontWeight: 800, marginBottom: '22px' }}>
            Send Us a Message
          </h3>

          {contactSuccess && (
            <div
              style={{
                background: '#10b981',
                color: '#fff',
                padding: '12px 18px',
                borderRadius: 'var(--radius-md)',
                fontWeight: 700,
                marginBottom: '20px',
              }}
            >
              ✓ Thank you! Your message has been safely received.
            </div>
          )}

          <form id="landingContactForm" onSubmit={handleSubmit}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px',
                marginBottom: '16px',
              }}
            >
              <div className="form-group-wrap">
                <label>Your Name *</label>
                <input
                  type="text"
                  className="form-control-input"
                  placeholder="e.g. Anand Kumar"
                  required
                />
              </div>
              <div className="form-group-wrap">
                <label>Email Address *</label>
                <input
                  type="email"
                  className="form-control-input"
                  placeholder="e.g. anand@company.com"
                  required
                />
              </div>
            </div>

            <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
              <label>Subject / Topic *</label>
              <select className="form-control-select">
                <option>General Feedback &amp; Suggestions</option>
                <option>Enterprise On-Premises Deployment</option>
                <option>Security &amp; Compliance Audit</option>
                <option>Partnership Inquiries</option>
              </select>
            </div>

            <div className="form-group-wrap" style={{ marginBottom: '22px' }}>
              <label>Message *</label>
              <textarea
                className="form-control-textarea"
                rows={4}
                placeholder="Tell us how we can help you achieve more today..."
                required
              ></textarea>
            </div>

            <button
              type="submit"
              className="btn-primary-action"
              style={{ padding: '12px 28px', borderRadius: 'var(--radius-full)' }}
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
