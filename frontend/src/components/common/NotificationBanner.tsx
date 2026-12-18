import React, { useState, useEffect } from 'react';
import { NotificationService } from '../../services/notification.service';

export const NotificationBanner: React.FC = () => {
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    // Check if user dismissed the banner in this session
    const isDismissed = sessionStorage.getItem('gavi_dismiss_notif_banner') === 'true';
    if (isDismissed) return;

    // Check if browser notifications are supported and not yet granted
    if (typeof window !== 'undefined' && 'Notification' in window) {
      if (Notification.permission !== 'granted') {
        setShowBanner(true);
      }
    }
  }, []);

  const handleEnable = async () => {
    setLoading(true);
    try {
      NotificationService.playNotificationChime();
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        setShowBanner(false);
        NotificationService.playNotificationChime();
        if ('Notification' in window) {
          new Notification('🎉 GaviTasks Notifications Enabled!', {
            body: 'You will now receive instant audible reminders for all your tasks.',
            icon: '/assets/favicon-192.png',
          });
        }
        if (NotificationService.isPushSupported()) {
          NotificationService.enablePush().catch(() => {});
        }
      } else {
        alert(
          'Please click the site settings icon in your browser address bar and set Notifications to "Allow".'
        );
      }
    } catch (err) {
      console.warn('Error enabling notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    sessionStorage.setItem('gavi_dismiss_notif_banner', 'true');
  };

  if (!showBanner) return null;

  return (
    <div className="enable-notifications-banner" id="enable-notifications-banner">
      <div className="enable-notif-text">
        <span style={{ fontSize: '1.15rem' }}>🔔</span>
        <span>
          <strong>Browser Notifications &amp; Sound</strong> are currently off. Turn them on to
          receive audio &amp; pop-up task reminders!
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button
          type="button"
          className="btn-enable-notifs-action"
          id="btn-enable-browser-alerts"
          onClick={handleEnable}
          disabled={loading}
        >
          {loading ? 'Enabling...' : 'Turn On Notifications & Sound ➔'}
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          title="Dismiss banner"
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '1rem',
            color: 'var(--text-muted, #64748b)',
            cursor: 'pointer',
            padding: '4px 6px',
            lineHeight: 1,
            borderRadius: '6px',
          }}
        >
          ✕
        </button>
      </div>
    </div>
  );
};
