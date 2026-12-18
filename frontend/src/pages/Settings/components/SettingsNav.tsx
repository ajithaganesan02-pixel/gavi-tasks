import React, { useRef, useEffect } from 'react';

export type SettingsTabId =
  'appearance' | 'notifications' | 'tasks' | 'account' | 'datetime' | 'privacy';

interface SettingsNavProps {
  activeTab: SettingsTabId;
  onSelectTab: (tab: SettingsTabId) => void;
}

export const SettingsNav: React.FC<SettingsNavProps> = ({ activeTab, onSelectTab }) => {
  const navRef = useRef<HTMLElement>(null);

  // Smoothly center active category tab on mobile horizontally (Exact 1:1 match with HTML)
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const activeBtn = nav.querySelector(`.settings-cat-btn.active`) as HTMLElement | null;
    if (activeBtn) {
      const targetLeft = activeBtn.offsetLeft - nav.clientWidth / 2 + activeBtn.offsetWidth / 2;
      nav.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [activeTab]);

  return (
    <nav ref={navRef} className="settings-nav-card" aria-label="Settings Categories">
      <ul className="settings-category-list">
        <li>
          <button
            type="button"
            className={`settings-cat-btn ${activeTab === 'appearance' ? 'active' : ''}`}
            id="btn-cat-appearance"
            onClick={() => onSelectTab('appearance')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5"></circle>
              <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path>
            </svg>
            <span>Appearance</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className={`settings-cat-btn ${activeTab === 'notifications' ? 'active' : ''}`}
            id="btn-cat-notifications"
            onClick={() => onSelectTab('notifications')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            <span>Notifications</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className={`settings-cat-btn ${activeTab === 'tasks' ? 'active' : ''}`}
            id="btn-cat-tasks"
            onClick={() => onSelectTab('tasks')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 11 12 14 22 4"></polyline>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
            <span>Task Preferences</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className={`settings-cat-btn ${activeTab === 'account' ? 'active' : ''}`}
            id="btn-cat-account"
            onClick={() => onSelectTab('account')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <span>Account Settings</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className={`settings-cat-btn ${activeTab === 'datetime' ? 'active' : ''}`}
            id="btn-cat-datetime"
            onClick={() => onSelectTab('datetime')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            <span>Date &amp; Time</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            className={`settings-cat-btn ${activeTab === 'privacy' ? 'active' : ''}`}
            id="btn-cat-privacy"
            onClick={() => onSelectTab('privacy')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <span>Privacy &amp; Security</span>
          </button>
        </li>
      </ul>
    </nav>
  );
};
