import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useSync } from '../../hooks/useSync';
import { InstallAppButton } from '../common/InstallAppButton';
import { NotificationDropdown } from '../common/NotificationDropdown';

interface TopbarProps {
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const Topbar: React.FC<TopbarProps> = ({ searchQuery = '', onSearchChange }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, openAuthModal } = useAuth();
  const { isOnline, status, lastSyncedAt, pendingActionsCount, triggerManualSync } = useSync();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  return (
    <>
      <header className="top-navbar">
        {/* Mobile Header Left (Brand Logo + Title, Hamburger removed) */}
        <div className="mobile-header-left">
          <div className="mobile-brand-wrap">
            <img
              src="/assets/gavi_official_logo.jpg"
              alt="Gavi"
              className="mobile-brand-img"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/favicon.ico';
              }}
            />
            <span className="mobile-brand-title">Gavi Tasks</span>
          </div>
        </div>

        {/* Global Search Bar (Desktop) */}
        <div className="search-box-wrap">
          <svg
            className="search-icon-svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            id="global-search-input"
            className="search-input"
            placeholder="Search tasks by title, category, or date... (Ctrl + K)"
            value={searchQuery}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          />
        </div>

        {/* Right Controls Group */}
        <div className="top-nav-actions">
          <InstallAppButton />
          {/* Mobile Search Toggle Button (visible only on mobile) */}
          <button
            type="button"
            id="mobile-search-btn"
            className="icon-circle-btn mobile-search-btn"
            title="Search Tasks"
            onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </button>

          {/* Offline / Online Sync State Pill */}
          <div
            id="sync-status-indicator"
            onClick={() => triggerManualSync()}
            title={
              isOnline
                ? `Cloud Sync: Synced (Last: ${lastSyncedAt || 'Just now'}). Click to refresh.`
                : `Offline Mode (${pendingActionsCount} actions queued). Click to retry connection.`
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '5px 12px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.74rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: isOnline ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.12)',
              color: isOnline ? '#10b981' : '#f59e0b',
              border: isOnline
                ? '1px solid rgba(16, 185, 129, 0.28)'
                : '1px solid rgba(245, 158, 11, 0.28)',
              userSelect: 'none',
              transition: 'var(--transition)',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: isOnline ? '#10b981' : '#f59e0b',
                boxShadow: isOnline
                  ? '0 0 8px rgba(16, 185, 129, 0.6)'
                  : '0 0 8px rgba(245, 158, 11, 0.6)',
                display: 'inline-block',
              }}
            />
            <span>
              {isOnline
                ? status === 'syncing'
                  ? 'Syncing...'
                  : 'Synced'
                : `Offline (${pendingActionsCount})`}
            </span>
          </div>

          {/* Sun & Moon Pure Black Theme Toggle */}
          <button
            type="button"
            id="theme-toggle-btn"
            className="icon-circle-btn theme-toggle-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Pure Black Dark Theme'}
          >
            {theme === 'dark' ? (
              <svg
                id="theme-sun-icon"
                className="theme-sun-icon"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            ) : (
              <svg
                id="theme-moon-icon"
                className="theme-moon-icon"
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

          {/* Notifications Dropdown Component */}
          <NotificationDropdown />

          {/* Mobile Profile Avatar Badge */}
          <div
            id="mobile-top-user-avatar"
            className="mobile-avatar-badge-wrap"
            onClick={() => {
              window.location.href = '/settings';
            }}
            title="Account Settings"
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)',
                border: '2px solid #ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 800,
                fontSize: '0.82rem',
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
                cursor: 'pointer',
              }}
            >
              {user ? user.charAt(0).toUpperCase() : 'G'}
            </div>
          </div>

          {/* User Profile Pill & Dropdown */}
          <div className="user-profile-wrapper" style={{ position: 'relative' }}>
            <div
              className="user-profile-pill"
              id="user-profile-pill"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              title="Account Options"
            >
              <div className="avatar-circle" id="user-avatar-initial">
                <span>{user ? user.charAt(0).toUpperCase() : 'G'}</span>
              </div>
              <span className="user-name-text" id="user-display-name">
                {user || 'gavi_engineer'}
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>

            {isDropdownOpen && (
              <div
                className="user-dropdown-menu"
                id="user-dropdown-menu"
                style={{ display: 'block' }}
              >
                <div className="dropdown-header">
                  <strong>{user || 'Gavi Engineer'}</strong>
                  <small>
                    {user ? `${user}@gavitechnologies.com` : 'engineer@gavitechnologies.com'}
                  </small>
                </div>
                <div className="dropdown-divider"></div>
                {user ? (
                  <button
                    type="button"
                    className="dropdown-item logout-item"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      logout();
                    }}
                  >
                    🚪 Sign Out
                  </button>
                ) : (
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      openAuthModal('login');
                    }}
                  >
                    🔑 Sign In
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Search Expandable Bar */}
      {isMobileSearchOpen && (
        <div className="mobile-search-expandable open">
          <div className="mobile-search-inner">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            >
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="text"
              className="mobile-search-input"
              placeholder="Search tasks, categories..."
              value={searchQuery}
              onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
              autoFocus
            />
            <button
              type="button"
              className="mobile-search-close-btn"
              onClick={() => setIsMobileSearchOpen(false)}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
};
