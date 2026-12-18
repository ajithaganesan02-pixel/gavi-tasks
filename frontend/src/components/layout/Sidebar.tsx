import React from 'react';
import { useAuth } from '../../context/AuthContext';

export type NavTab =
  'dashboard' | 'todos' | 'categories' | 'calendar' | 'settings' | 'help' | 'landing';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const { logout } = useAuth();

  return (
    <aside className="sidebar">
      {/* Brand Header */}
      <a
        href="#dashboard"
        onClick={(e) => {
          e.preventDefault();
          onSelectTab('dashboard');
        }}
        className="brand-header"
      >
        <div className="brand-icon-box">
          <img
            src="/assets/gavi_official_logo.jpg"
            alt="Gavi Technologies"
            className="brand-icon-img"
          />
        </div>
        <div className="brand-text-wrap">
          <h2>Gavi Tasks</h2>
          <p>Plan · Organize · Achieve</p>
        </div>
      </a>

      {/* Navigation Menu */}
      <ul className="nav-menu">
        <li>
          <a
            className={`nav-link ${currentTab === 'dashboard' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('dashboard');
            }}
            href="/dashboard"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>Dashboard</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${currentTab === 'todos' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('todos');
            }}
            href="/todos"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 11 12 14 22 4"></polyline>
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
            </svg>
            <span>My Todos</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${currentTab === 'categories' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('categories');
            }}
            href="/categories"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
              <line x1="7" y1="7" x2="7.01" y2="7"></line>
            </svg>
            <span>Categories</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${currentTab === 'calendar' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('calendar');
            }}
            href="/calendar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>Calendar</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${currentTab === 'settings' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('settings');
            }}
            href="/settings"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            <span>Settings</span>
          </a>
        </li>
        <li>
          <a
            className={`nav-link ${currentTab === 'help' ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectTab('help');
            }}
            href="/help"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
            <span>Help &amp; Support</span>
          </a>
        </li>
      </ul>

      {/* Pinned Bottom Logout Button */}
      <div className="sidebar-bottom-footer">
        <a
          className="nav-link nav-link-logout"
          onClick={logout}
          style={{ cursor: 'pointer' }}
          title="Log out from Todo Manager"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
          <span>Logout</span>
        </a>
      </div>
    </aside>
  );
};
