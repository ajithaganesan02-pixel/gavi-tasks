/**
 * GaviTasks Enterprise React Notification & Web Push Service Layer
 */
import { API_BASE_URL } from '../config/api.config';

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type:
    | 'task_reminder'
    | 'upcoming_task'
    | 'overdue_task'
    | 'task_completed'
    | 'new_task'
    | 'daily_summary'
    | 'system';
  task_id?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface NotificationPreferences {
  user_id: string;
  push_enabled: boolean;
  task_reminders: boolean;
  upcoming_tasks: boolean;
  overdue_alerts: boolean;
  task_completed: boolean;
  new_tasks: boolean;
  daily_summary: boolean;
  timing: string;
  sound: boolean;
  updated_at: string;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const NotificationService = {
  async fetchNotifications(unreadOnly = false): Promise<NotificationItem[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications?unread_only=${unreadOnly}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Failed to fetch notifications from backend:', e);
    }
    return [];
  },

  async fetchUnreadCount(): Promise<number> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/unread-count`);
      if (res.ok) {
        const data = await res.json();
        return data.unread_count || 0;
      }
    } catch (e) {
      console.warn('Failed to fetch unread count:', e);
    }
    return 0;
  },

  async markAsRead(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/${id}/read`, { method: 'PATCH' });
      return res.ok;
    } catch {
      return false;
    }
  },

  async markAllAsRead(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/read-all`, { method: 'PATCH' });
      return res.ok;
    } catch {
      return false;
    }
  },

  async deleteNotification(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/${id}`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return false;
    }
  },

  async clearAllNotifications(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications`, { method: 'DELETE' });
      return res.ok;
    } catch {
      return false;
    }
  },

  async fetchPreferences(): Promise<NotificationPreferences | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/preferences`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Failed to fetch preferences:', e);
    }
    return null;
  },

  async updatePreferences(
    prefs: Partial<NotificationPreferences>
  ): Promise<NotificationPreferences | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/notifications/preferences`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Failed to update preferences:', e);
    }
    return null;
  },

  _audioCtx: null as AudioContext | null,

  _getAudioContext(): AudioContext | null {
    if (!this._audioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this._audioCtx = new AudioCtx();
    }
    if (this._audioCtx && this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  },

  playNotificationChime(): void {
    try {
      const ctx = this._getAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      // Tone 1: High crisp bell (A5)
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now);
      gain1.gain.setValueAtTime(0.7, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.35);

      // Tone 2: Warm fundamental (C6)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1046.5, now + 0.12);
      gain2.gain.setValueAtTime(0.8, now + 0.12);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now + 0.12);
      osc2.stop(now + 0.65);
    } catch (e) {
      console.warn('Audio chime playback failed:', e);
    }
  },

  async sendTestNotification(): Promise<boolean> {
    try {
      this.playNotificationChime();
      const res = await fetch(`${API_BASE_URL}/notifications/send-test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      return res.ok;
    } catch {
      return false;
    }
  },

  // ── Browser Web Push Methods ─────────────────────────────────────
  isPushSupported(): boolean {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  },

  async getPushPermissionStatus(): Promise<'enabled' | 'disabled' | 'denied' | 'unsupported'> {
    if (!this.isPushSupported()) return 'unsupported';
    if (Notification.permission === 'denied') return 'denied';
    if (Notification.permission === 'default') return 'disabled';

    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        const sub = await reg.pushManager.getSubscription();
        if (sub) return 'enabled';
      }
    } catch (e) {
      console.warn('[Push] Error checking subscription:', e);
    }
    return 'disabled';
  },

  async enablePush(): Promise<'enabled' | 'denied' | 'unsupported'> {
    if (!this.isPushSupported()) return 'unsupported';

    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return 'denied';

    const registration = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;

    const keyRes = await fetch(`${API_BASE_URL}/notifications/vapid-public-key`);
    if (!keyRes.ok) throw new Error('Failed to retrieve VAPID public key');
    const { public_key } = await keyRes.json();

    const applicationServerKey = urlBase64ToUint8Array(public_key);
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: applicationServerKey as unknown as BufferSource,
      });
    }

    const subData = subscription.toJSON();
    await fetch(`${API_BASE_URL}/notifications/push-subscription`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        endpoint: subData.endpoint,
        keys: {
          p256dh: subData.keys?.p256dh,
          auth: subData.keys?.auth,
        },
      }),
    });

    await this.updatePreferences({ push_enabled: true });
    return 'enabled';
  },

  async disablePush(): Promise<'disabled' | 'unsupported'> {
    if (!this.isPushSupported()) return 'unsupported';

    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration) {
        const sub = await registration.pushManager.getSubscription();
        if (sub) {
          const endpoint = sub.endpoint;
          await sub.unsubscribe();
          await fetch(
            `${API_BASE_URL}/notifications/push-subscription?endpoint=${encodeURIComponent(endpoint)}`,
            {
              method: 'DELETE',
            }
          );
        }
      }
    } catch (e) {
      console.warn('[Push] Error during unsubscribe:', e);
    }

    await this.updatePreferences({ push_enabled: false });
    return 'disabled';
  },
};
