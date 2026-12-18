import React from 'react';
import type { NavTab } from './Sidebar';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

interface MobileMoreDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const MobileMoreDrawer: React.FC<MobileMoreDrawerProps> = ({
  isOpen,
  onClose,
  currentTab,
  onSelectTab,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    onClose();
  };

  return (
    <div className="mobile-drawer-backdrop" onClick={onClose}>
      <div
        className="mobile-drawer-sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="More navigation options"
      >
        <div className="mobile-drawer-handle" />

        <div className="mobile-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="/assets/gavi_official_logo.jpg"
              alt="Gavi Tasks"
              style={{ width: '32px', height: '32px', borderRadius: '8px' }}
            />
            <div>
              <strong style={{ fontSize: '1rem', display: 'block' }}>Gavi Tasks</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {user ? `Signed in as ${user}` : 'Enterprise Edition'}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="mobile-drawer-close-btn"
            onClick={onClose}
            aria-label="Close drawer"
          >
            ✕
          </button>
        </div>

        <div className="mobile-drawer-links">
          <button
            type="button"
            className={`mobile-drawer-item ${currentTab === 'settings' ? 'active' : ''}`}
            onClick={() => handleNav('settings')}
          >
            <span className="drawer-icon">⚙️</span>
            <span className="drawer-text">Settings &amp; Preferences</span>
          </button>

          <button
            type="button"
            className={`mobile-drawer-item ${currentTab === 'help' ? 'active' : ''}`}
            onClick={() => handleNav('help')}
          >
            <span className="drawer-icon">❓</span>
            <span className="drawer-text">Help, FAQs &amp; Support</span>
          </button>

          <button
            type="button"
            className="mobile-drawer-item"
            onClick={() => {
              toggleTheme();
              onClose();
            }}
          >
            <span className="drawer-icon">{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span className="drawer-text">
              {theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Pure Black OLED Theme'}
            </span>
          </button>

          <button type="button" className="mobile-drawer-item" onClick={() => handleNav('landing')}>
            <span className="drawer-icon">🌐</span>
            <span className="drawer-text">About Todo List Manager (Home)</span>
          </button>

          {user && (
            <button
              type="button"
              className="mobile-drawer-item danger"
              onClick={() => {
                logout();
                onClose();
              }}
            >
              <span className="drawer-icon">🚪</span>
              <span className="drawer-text">Log Out</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
