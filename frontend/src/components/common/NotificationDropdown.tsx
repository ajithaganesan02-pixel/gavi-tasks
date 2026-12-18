import React, { useState, useEffect, useRef } from 'react';
import { NotificationService } from '../../services/notification.service';
import type { NotificationItem } from '../../services/notification.service';

export const NotificationDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'unread'>('all');
  const [loading, setLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const fetchCount = async () => {
    const count = await NotificationService.fetchUnreadCount();
    setUnreadCount(count);
  };

  const loadNotifications = async () => {
    setLoading(true);
    const list = await NotificationService.fetchNotifications();
    setNotifications(list);
    setLoading(false);
    fetchCount();
  };

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('click', handleOutsideClick);
    }
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isOpen]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    await NotificationService.markAsRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    fetchCount();
  };

  const handleMarkAllAsRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await NotificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    fetchCount();
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await NotificationService.deleteNotification(id);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    fetchCount();
  };

  const handleClearAll = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      await NotificationService.clearAllNotifications();
      setNotifications([]);
      fetchCount();
    }
  };

  const handleNotificationClick = (item: NotificationItem) => {
    if (!item.is_read) {
      handleMarkAsRead(item.id);
    }
    setIsOpen(false);
    if (item.task_id) {
      window.location.hash = `#/todos?highlight=${encodeURIComponent(item.task_id)}`;
    }
  };

  const filteredNotifications =
    activeTab === 'unread' ? notifications.filter((n) => !n.is_read) : notifications;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'task_reminder':
        return '⏰';
      case 'upcoming_task':
        return '📅';
      case 'overdue_task':
        return '⚠️';
      case 'task_completed':
        return '✅';
      case 'new_task':
        return '➕';
      case 'daily_summary':
        return '📊';
      default:
        return '🔔';
    }
  };

  return (
    <div
      className="notif-relative-wrapper"
      ref={panelRef}
      style={{ position: 'relative', display: 'inline-flex' }}
    >
      <button
        type="button"
        id="notif-bell-btn"
        className="icon-circle-btn notif-btn"
        title={`Notifications (${unreadCount} unread)`}
        aria-expanded={isOpen}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        {unreadCount > 0 && (
          <span className="notif-badge-pill">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notif-dropdown-panel is-open" id="gavi-notif-dropdown-panel">
          {/* Header */}
          <div className="notif-panel-header">
            <div className="notif-panel-title-wrap">
              <span className="notif-panel-title">Notifications</span>
              <span className="notif-panel-count-tag" id="notif-header-unread-tag">
                {unreadCount} unread
              </span>
            </div>
            <div className="notif-panel-actions">
              <button
                type="button"
                className="notif-action-btn-text"
                id="notif-mark-all-read-btn"
                title="Mark all notifications as read"
                onClick={handleMarkAllAsRead}
              >
                ✓✓ Read All
              </button>
              <button
                type="button"
                className="notif-action-btn-text danger-action"
                id="notif-clear-all-btn"
                title="Clear all notifications"
                onClick={handleClearAll}
              >
                Clear
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="notif-tabs-bar">
            <button
              type="button"
              className={`notif-tab-chip ${activeTab === 'all' ? 'active' : ''}`}
              id="notif-tab-all"
              onClick={() => setActiveTab('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`notif-tab-chip ${activeTab === 'unread' ? 'active' : ''}`}
              id="notif-tab-unread"
              onClick={() => setActiveTab('unread')}
            >
              Unread
            </button>
          </div>

          {/* List Content */}
          <div className="notif-items-list" id="notif-items-container">
            {loading ? (
              <>
                <div className="notif-skeleton-item">
                  <div className="skeleton-icon"></div>
                  <div className="skeleton-text-col">
                    <div className="skeleton-line" style={{ width: '70%' }}></div>
                    <div className="skeleton-line" style={{ width: '90%' }}></div>
                  </div>
                </div>
                <div className="notif-skeleton-item">
                  <div className="skeleton-icon"></div>
                  <div className="skeleton-text-col">
                    <div className="skeleton-line" style={{ width: '60%' }}></div>
                    <div className="skeleton-line" style={{ width: '85%' }}></div>
                  </div>
                </div>
              </>
            ) : filteredNotifications.length === 0 ? (
              <div className="notif-state-container">
                <div className="notif-state-icon">🎉</div>
                <div className="notif-state-title">All Caught Up!</div>
                <div className="notif-state-desc">
                  No {activeTab === 'unread' ? 'unread ' : ''}notifications at the moment.
                </div>
              </div>
            ) : (
              filteredNotifications.map((item) => (
                <div
                  key={item.id}
                  className={`notif-item-card ${!item.is_read ? 'is-unread' : ''}`}
                  data-id={item.id}
                  data-task-id={item.task_id || ''}
                  onClick={() => handleNotificationClick(item)}
                >
                  <div className={`notif-type-icon-box type-${item.type}`}>
                    {getTypeIcon(item.type)}
                  </div>
                  <div className="notif-item-content">
                    <div className="notif-item-title-row">
                      <span className="notif-item-title">{item.title}</span>
                      {!item.is_read && <span className="notif-unread-dot" title="Unread"></span>}
                    </div>
                    <div className="notif-item-message">{item.message}</div>
                    <div className="notif-item-time">{item.created_at}</div>
                  </div>
                  <div className="notif-item-hover-actions">
                    {!item.is_read && (
                      <button
                        type="button"
                        className="notif-mini-btn btn-read-item"
                        title="Mark as Read"
                        onClick={(e) => handleMarkAsRead(item.id, e)}
                      >
                        ✓
                      </button>
                    )}
                    <button
                      type="button"
                      className="notif-mini-btn btn-delete-item"
                      title="Delete Notification"
                      onClick={(e) => handleDelete(item.id, e)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="notif-panel-footer">
            <a
              href="#/settings"
              className="notif-footer-link"
              id="notif-settings-link"
              onClick={() => setIsOpen(false)}
            >
              ⚙️ Notification Preferences
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
