import React, { useState } from 'react';
import type { NavTab } from './Sidebar';
import { useAuth } from '../../context/AuthContext';

interface MobileBottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onAddTodo?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onSelectTab,
  onAddTodo,
}) => {
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { logout } = useAuth();

  const handleAddClick = () => {
    if (onAddTodo) {
      onAddTodo();
    } else {
      onSelectTab('todos');
      // Dispatch custom event for opening Add Todo modal if todos page is active
      window.dispatchEvent(new CustomEvent('open-add-todo-modal'));
    }
  };

  const isMoreActive = currentTab === 'settings' || currentTab === 'help';

  return (
    <>
      <nav
        className="mobile-bottom-nav"
        id="mobile-bottom-nav-bar"
        aria-label="Mobile Bottom Navigation"
      >
        {/* 1. Home */}
        <button
          type="button"
          className={`mobile-bottom-nav-item ${currentTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => onSelectTab('dashboard')}
          aria-label="Home"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-5h-4v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9.5z"></path>
          </svg>
          <span>Home</span>
        </button>

        {/* 2. My Todos */}
        <button
          type="button"
          className={`mobile-bottom-nav-item ${currentTab === 'todos' ? 'active' : ''}`}
          onClick={() => onSelectTab('todos')}
          aria-label="My Todos"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 11l3 3L22 4"></path>
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
          </svg>
          <span>My Todos</span>
        </button>

        {/* 3. Center Add (+) Button */}
        <div className="mobile-bottom-nav-center-wrap">
          <button
            type="button"
            id="mobile-bottom-add-btn"
            className="mobile-bottom-nav-center-btn"
            onClick={handleAddClick}
            aria-label="Add Task (+)"
            title="Add Task (+)"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          </button>
        </div>

        {/* 4. Categories */}
        <button
          type="button"
          className={`mobile-bottom-nav-item ${currentTab === 'categories' ? 'active' : ''}`}
          onClick={() => onSelectTab('categories')}
          aria-label="Categories"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5"></rect>
            <rect x="14" y="3" width="7" height="7" rx="1.5"></rect>
            <rect x="14" y="14" width="7" height="7" rx="1.5"></rect>
            <rect x="3" y="14" width="7" height="7" rx="1.5"></rect>
          </svg>
          <span>Categories</span>
        </button>

        {/* 5. Calendar */}
        <button
          type="button"
          className={`mobile-bottom-nav-item ${currentTab === 'calendar' ? 'active' : ''}`}
          onClick={() => onSelectTab('calendar')}
          aria-label="Calendar"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
            <line x1="16" y1="2" x2="16" y2="6"></line>
            <line x1="8" y1="2" x2="8" y2="6"></line>
            <line x1="3" y1="10" x2="21" y2="10"></line>
          </svg>
          <span>Calendar</span>
        </button>

        {/* 6. More (...) */}
        <button
          type="button"
          className={`mobile-bottom-nav-item ${isMoreActive ? 'active' : ''}`}
          id="mobile-bottom-more-btn"
          onClick={() => setIsMoreOpen((prev) => !prev)}
          aria-label="More Options"
          title="More Options"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="1.5"></circle>
            <circle cx="19" cy="12" r="1.5"></circle>
            <circle cx="5" cy="12" r="1.5"></circle>
          </svg>
          <span>More</span>
        </button>
      </nav>

      {/* More Bottom Sheet Backdrop & Sheet - Conditionally rendered only when open */}
      {isMoreOpen && (
        <>
          <div
            id="more-sheet-backdrop"
            className="more-sheet-backdrop open"
            onClick={() => setIsMoreOpen(false)}
          />

          <div
            id="more-bottom-sheet"
            className="more-bottom-sheet open"
            role="dialog"
            aria-modal="true"
            aria-label="More Navigation Options"
          >
            <div className="more-sheet-handle-bar" onClick={() => setIsMoreOpen(false)}>
              <div className="more-sheet-handle"></div>
            </div>

            <div className="more-sheet-header">
              <h3 className="more-sheet-title">More Options</h3>
              <button
                type="button"
                className="more-sheet-close-btn"
                onClick={() => setIsMoreOpen(false)}
                aria-label="Close More Menu"
              >
                ✕
              </button>
            </div>

            <div className="more-sheet-menu-list">
              <button
                type="button"
                className={`more-sheet-menu-item ${currentTab === 'settings' ? 'active' : ''}`}
                onClick={() => {
                  setIsMoreOpen(false);
                  onSelectTab('settings');
                }}
              >
                <div className="more-sheet-item-icon-box icon-settings">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="3"></circle>
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                  </svg>
                </div>
                <div className="more-sheet-item-text">
                  <div className="more-sheet-item-title">Settings</div>
                  <div className="more-sheet-item-sub">Preferences, notifications & account</div>
                </div>
                <span className="more-sheet-chevron">›</span>
              </button>

              <button
                type="button"
                className={`more-sheet-menu-item ${currentTab === 'help' ? 'active' : ''}`}
                onClick={() => {
                  setIsMoreOpen(false);
                  onSelectTab('help');
                }}
              >
                <div className="more-sheet-item-icon-box icon-help">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                    <line x1="12" y1="17" x2="12.01" y2="17"></line>
                  </svg>
                </div>
                <div className="more-sheet-item-text">
                  <div className="more-sheet-item-title">Help & Support</div>
                  <div className="more-sheet-item-sub">Documentation, FAQs & shortcuts</div>
                </div>
                <span className="more-sheet-chevron">›</span>
              </button>

              <button
                type="button"
                className="more-sheet-menu-item more-sheet-logout-item"
                onClick={() => {
                  setIsMoreOpen(false);
                  logout();
                }}
              >
                <div className="more-sheet-item-icon-box icon-logout">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </div>
                <div className="more-sheet-item-text">
                  <div
                    className="more-sheet-item-title"
                    style={{ color: '#ef4444', fontWeight: 700 }}
                  >
                    Logout
                  </div>
                  <div className="more-sheet-item-sub">Sign out from GaviTasks session</div>
                </div>
                <span className="more-sheet-chevron" style={{ color: '#ef4444' }}>
                  ›
                </span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
};
