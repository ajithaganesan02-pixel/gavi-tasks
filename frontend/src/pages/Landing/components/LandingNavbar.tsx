import React from 'react';
import { InstallAppButton } from '../../../components/common/InstallAppButton';
import type { NavTab } from '../../../components/layout/Sidebar';

export type LandingTab = 'home' | 'features' | 'about' | 'contact';

interface LandingNavbarProps {
  activeTab: LandingTab;
  onSelectTab: (tab: LandingTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  user: string | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onEnterDashboard: (tab?: NavTab) => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  user,
  onOpenAuth,
  onEnterDashboard,
}) => {
  return (
    <header
      className="landing-navbar"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)',
        height: '72px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <a
        href="#home"
        onClick={(e) => {
          e.preventDefault();
          onSelectTab('home');
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          textDecoration: 'none',
          flexShrink: 0,
        }}
      >
        <img
          src="/assets/gavi_official_logo.jpg"
          alt="Logo"
          style={{ width: '36px', height: '36px', borderRadius: '10px' }}
        />
        <span
          className="landing-brand-title"
          style={{ fontSize: '1.2rem', fontWeight: 900, color: 'var(--text-main)' }}
        >
          Todo List Manager
        </span>
      </a>

      {/* Center Nav Links */}
      <nav className="landing-nav-links" style={{ display: 'flex', gap: '6px' }}>
        {[
          { id: 'home', label: 'Home' },
          { id: 'features', label: 'Features' },
          { id: 'about', label: 'About' },
          { id: 'contact', label: 'Contact Us' },
        ].map((item) => (
          <a
            key={item.id}
            data-nav={item.id}
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab(item.id as LandingTab);
            }}
            className={activeTab === item.id ? 'active' : ''}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: '0.88rem',
              color: activeTab === item.id ? '#2563eb' : 'var(--text-muted)',
              background: activeTab === item.id ? 'var(--primary-light)' : 'transparent',
              transition: 'var(--transition)',
              whiteSpace: 'nowrap',
            }}
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Right Controls */}
      <div
        className="landing-right-controls"
        style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}
      >
        <InstallAppButton />
        <button
          type="button"
          id="theme-toggle-btn"
          className="action-icon-btn"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light' : 'Switch to Pure Black'}
        >
          {theme === 'dark' ? (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#f59e0b"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
            </svg>
          ) : (
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          )}
        </button>

        {user ? (
          <button
            type="button"
            className="btn-primary-action"
            onClick={() => onEnterDashboard('dashboard')}
            style={{ padding: '8px 20px', borderRadius: 'var(--radius-full)' }}
          >
            Go to Dashboard ({user})
          </button>
        ) : (
          <>
            <button
              type="button"
              className="btn-status-action"
              onClick={() => onOpenAuth('login')}
              style={{ padding: '8px 18px', borderRadius: 'var(--radius-full)' }}
            >
              →] Login
            </button>
            <button
              type="button"
              className="btn-primary-action"
              onClick={() => onOpenAuth('register')}
              style={{ padding: '8px 20px', borderRadius: 'var(--radius-full)' }}
            >
              + Sign Up
            </button>
          </>
        )}
      </div>
    </header>
  );
};
