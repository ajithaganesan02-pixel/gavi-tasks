import React, { useState, useEffect, useRef } from 'react';
import type { UserSettings } from '../../../types/task.types';
import { StorageService } from '../../../services/storage.service';
import { NotificationService } from '../../../services/notification.service';
import type { NotificationPreferences } from '../../../services/notification.service';

interface OtherSettingsPanelsProps {
  activeTab: 'notifications' | 'tasks' | 'account' | 'datetime' | 'privacy';
  settings: UserSettings;
  onSettingsChange: (settings: UserSettings) => void;
  user: string | null;
}

export const OtherSettingsPanels: React.FC<OtherSettingsPanelsProps> = ({
  activeTab,
  settings,
  onSettingsChange,
  user,
}) => {
  const [pushStatus, setPushStatus] = useState<'enabled' | 'disabled' | 'denied' | 'unsupported'>(
    'disabled'
  );
  const [pushLoading, setPushLoading] = useState(false);
  const [testPushLoading, setTestPushLoading] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (activeTab === 'notifications') {
      NotificationService.getPushPermissionStatus().then(setPushStatus);
      NotificationService.fetchPreferences().then((prefs) => {
        if (prefs) setNotifPrefs(prefs);
      });
    }
  }, [activeTab]);

  const handlePushToggle = async (checked: boolean) => {
    setPushLoading(true);
    try {
      if (checked) {
        const res = await NotificationService.enablePush();
        setPushStatus(res);
      } else {
        const res = await NotificationService.disablePush();
        setPushStatus(res);
      }
    } catch (e) {
      console.error('Push toggle error:', e);
    } finally {
      setPushLoading(false);
    }
  };

  const handleSendTestPush = async () => {
    setTestPushLoading(true);
    try {
      await NotificationService.sendTestNotification();
    } catch (e) {
      console.error('Test push error:', e);
    } finally {
      setTestPushLoading(false);
    }
  };

  const handlePrefChange = async (key: keyof NotificationPreferences, value: any) => {
    if (!notifPrefs) return;
    const updated = { ...notifPrefs, [key]: value };
    setNotifPrefs(updated);
    await NotificationService.updatePreferences({ [key]: value });
  };

  // ── Data Management Handlers ────────────────────────────────
  const handleExportData = () => {
    const tasks = StorageService.getTasks();
    const categories = StorageService.getCategories();
    const payload = {
      app: 'GaviTasks',
      version: '2.7',
      exportedAt: new Date().toISOString(),
      tasks,
      categories,
      settings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gavi_tasks_export_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.tasks && Array.isArray(parsed.tasks)) {
          const existing = StorageService.getTasks();
          const existingIds = new Set(existing.map((t) => t.id));
          const newTasks = parsed.tasks.filter((t: any) => !existingIds.has(t.id));
          const merged = [...existing, ...newTasks];
          StorageService.saveTasks(merged);
          if (parsed.categories && Array.isArray(parsed.categories)) {
            StorageService.saveCategories(parsed.categories);
          }
          alert(`✅ Successfully imported ${parsed.tasks.length} tasks! Reloading...`);
          window.location.reload();
        } else {
          alert('Invalid JSON structure: Expected object with "tasks" array.');
        }
      } catch (err) {
        console.error('Import error:', err);
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllData = () => {
    if (
      window.confirm(
        '⚠️ DANGER: Are you sure you want to permanently clear all tasks and reset workspace data? This action cannot be undone.'
      )
    ) {
      StorageService.saveTasks([]);
      alert('All tasks cleared. Workspace reset.');
      window.location.reload();
    }
  };

  // ── 1. NOTIFICATIONS PANEL ──────────────────────────────────
  if (activeTab === 'notifications') {
    return (
      <section className="settings-section-card" id="section-notifications">
        <div className="card-header-block">
          <div>
            <h3>🔔 Notification Preferences</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              Configure in-app alerts, browser push delivery, and automated reminder schedules.
            </p>
          </div>
        </div>

        <div className="settings-rows-list">
          {/* Browser Push Option Card */}
          <div
            style={{
              background: 'rgba(37, 99, 235, 0.04)',
              border: '1px solid rgba(37, 99, 235, 0.18)',
              borderRadius: '14px',
              padding: '18px 20px',
              marginBottom: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <strong style={{ fontSize: '1.02rem' }}>Browser Push Notifications</strong>
                <span
                  className={`push-status-badge status-${pushStatus}`}
                  id="push-permission-badge"
                >
                  {pushStatus === 'enabled'
                    ? 'Enabled'
                    : pushStatus === 'denied'
                      ? 'Permission Denied'
                      : pushStatus === 'unsupported'
                        ? 'Not Supported'
                        : 'Disabled'}
                </span>
              </div>
              <small style={{ display: 'block', color: 'var(--text-muted)', marginTop: '4px' }}>
                Receive instant task alerts even when GaviTasks is minimized or closed.
              </small>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button
                type="button"
                id="btn-test-notification"
                onClick={handleSendTestPush}
                disabled={testPushLoading}
                style={{
                  padding: '6px 14px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  background: 'var(--bg-card)',
                  color: 'var(--primary)',
                  border: '1px solid var(--primary)',
                  borderRadius: '9999px',
                  cursor: 'pointer',
                }}
              >
                {testPushLoading ? 'Sending...' : '🔔 Send Test Push'}
              </button>

              <label className="toggle-switch-wrap">
                <input
                  type="checkbox"
                  id="setting-push-notifications"
                  checked={pushStatus === 'enabled'}
                  disabled={pushLoading || pushStatus === 'denied' || pushStatus === 'unsupported'}
                  onChange={(e) => handlePushToggle(e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>

          {/* Sound toggle */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Audio Chime on Task Reminders</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Play a subtle chime sound when reminders trigger
              </p>
            </div>
            <label className="toggle-switch-wrap">
              <input
                type="checkbox"
                id="setting-notif-sound"
                checked={notifPrefs ? notifPrefs.sound : true}
                onChange={(e) => handlePrefChange('sound', e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          {/* Detailed Reminder Timing Sub-toggles */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Upcoming Task Reminders</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Receive alerts before tasks reach their scheduled deadline
              </p>
            </div>
            <label className="toggle-switch-wrap">
              <input
                type="checkbox"
                id="setting-upcoming-reminders"
                checked={settings.upcomingReminders !== false}
                onChange={(e) =>
                  onSettingsChange({ ...settings, upcomingReminders: e.target.checked })
                }
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Overdue Task Alerts</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Persistent notifications for uncompleted tasks past due date
              </p>
            </div>
            <label className="toggle-switch-wrap">
              <input
                type="checkbox"
                id="setting-overdue-alerts"
                checked={settings.overdueAlerts !== false}
                onChange={(e) => onSettingsChange({ ...settings, overdueAlerts: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Daily Task Summary</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Morning digest of tasks scheduled for today at 08:30 AM
              </p>
            </div>
            <label className="toggle-switch-wrap">
              <input
                type="checkbox"
                id="setting-daily-summary"
                checked={settings.dailySummary !== false}
                onChange={(e) => onSettingsChange({ ...settings, dailySummary: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          {/* Reminder Timing Selector */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Default Reminder Timing</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Advance notice before task due time
              </p>
            </div>
            <select
              className="settings-select-ctrl"
              id="setting-reminder-timing"
              value={settings.reminderTiming || 'at_due_time'}
              onChange={(e) => onSettingsChange({ ...settings, reminderTiming: e.target.value })}
            >
              <option value="at_due_time">At due time</option>
              <option value="5_min_before">5 minutes before</option>
              <option value="15_min_before">15 minutes before</option>
              <option value="30_min_before">30 minutes before</option>
              <option value="1_hour_before">1 hour before</option>
            </select>
          </div>
        </div>
      </section>
    );
  }

  // ── 2. TASK PREFERENCES PANEL ───────────────────────────────
  if (activeTab === 'tasks') {
    return (
      <section className="settings-section-card" id="section-tasks">
        <div className="card-header-block">
          <div>
            <h3>📋 Task Preferences</h3>
          </div>
        </div>

        <div className="settings-rows-list">
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Default Priority</h4>
            </div>
            <select
              className="settings-select-ctrl"
              id="setting-default-priority"
              value={settings.defaultPriority}
              onChange={(e) =>
                onSettingsChange({ ...settings, defaultPriority: e.target.value as any })
              }
            >
              <option value="urgent">🟣 Urgent</option>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🟢 Low</option>
            </select>
          </div>

          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Auto-Archive Completed</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Move completed tasks after 30 days
              </p>
            </div>
            <label className="toggle-switch-wrap">
              <input
                type="checkbox"
                id="setting-auto-archive"
                checked={settings.autoArchive}
                onChange={(e) => onSettingsChange({ ...settings, autoArchive: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          {/* Confirm Before Delete Task Toggle */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Confirm Before Delete Task</h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Prompt confirmation dialog before permanently removing any task
              </p>
            </div>
            <label className="toggle-switch-wrap">
              <input
                type="checkbox"
                id="setting-confirm-delete"
                checked={settings.confirmDelete !== false}
                onChange={(e) => onSettingsChange({ ...settings, confirmDelete: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </section>
    );
  }

  // ── 3. ACCOUNT SETTINGS PANEL ───────────────────────────────
  if (activeTab === 'account') {
    return (
      <section className="settings-section-card" id="section-account">
        <div className="card-header-block">
          <div>
            <h3>👤 Account Information</h3>
          </div>
        </div>

        <div className="settings-rows-list">
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', padding: '16px 0' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: '#2563eb',
                color: '#fff',
                fontSize: '1.6rem',
                fontWeight: 900,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {user ? user.charAt(0).toUpperCase() : 'G'}
            </div>
            <div>
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>{user || 'Gavi Engineer'}</h4>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                {user ? `${user}@gavitechnologies.com` : 'engineer@gavitechnologies.com'}
              </span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ── 4. DATE & TIME PANEL ────────────────────────────────────
  if (activeTab === 'datetime') {
    return (
      <section className="settings-section-card" id="section-datetime">
        <div className="card-header-block">
          <div>
            <h3>🕒 Date &amp; Time Preferences</h3>
          </div>
        </div>

        <div className="settings-rows-list">
          {/* Date Format */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Date Format</h4>
            </div>
            <select
              className="settings-select-ctrl"
              id="setting-date-format"
              value={settings.dateFormat}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  dateFormat: e.target.value as 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD',
                })
              }
              style={{
                maxWidth: '100%',
                boxSizing: 'border-box',
                textOverflow: 'ellipsis',
              }}
            >
              <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 07/11/2026)</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 11/07/2026)</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-11-07)</option>
            </select>
          </div>

          {/* Time Format */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Time Format</h4>
            </div>
            <select
              className="settings-select-ctrl"
              id="setting-time-format"
              value={settings.timeFormat || '12h'}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  timeFormat: e.target.value as '12h' | '24h',
                })
              }
            >
              <option value="12h">12-hour (e.g. 2:30 PM)</option>
              <option value="24h">24-hour (e.g. 14:30)</option>
            </select>
          </div>

          {/* First Day of Week */}
          <div className="settings-row-item">
            <div className="row-meta-info">
              <h4>Week Starts On</h4>
            </div>
            <select
              className="settings-select-ctrl"
              id="setting-week-start"
              value={settings.weekStartSunday !== false ? 'sunday' : 'monday'}
              onChange={(e) =>
                onSettingsChange({
                  ...settings,
                  weekStartSunday: e.target.value === 'sunday',
                })
              }
            >
              <option value="sunday">Sunday (Default)</option>
              <option value="monday">Monday</option>
            </select>
          </div>
        </div>
      </section>
    );
  }

  // ── 5. PRIVACY & SECURITY PANEL (With Data Management) ──────
  if (activeTab === 'privacy') {
    return (
      <section className="settings-section-card" id="section-privacy">
        <div className="card-header-block">
          <div>
            <h3>🔒 Privacy &amp; Security</h3>
          </div>
        </div>

        <div className="settings-rows-list">
          <div style={{ padding: '8px 0 16px 0' }}>
            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.88rem',
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              Your data is processed locally with zero telemetry tracking. All task states
              synchronize securely with Gavi Enterprise Cloud infrastructure when online.
            </p>
          </div>

          {/* Data Management Section */}
          <div
            className="data-management-card"
            style={{
              background: 'var(--bg-surface, #f8fafc)',
              border: '1px solid var(--border-color, #e2e8f0)',
              borderRadius: '14px',
              padding: '20px',
              marginBottom: '20px',
            }}
          >
            <div style={{ marginBottom: '14px' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, margin: 0 }}>
                📦 Data Management &amp; Backup
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                Backup, restore, or export your complete enterprise workspace data.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {/* Export Button */}
              <button
                type="button"
                id="btn-export-data"
                onClick={handleExportData}
                style={{
                  padding: '9px 18px',
                  backgroundColor: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  transition: 'all 0.2s ease',
                }}
              >
                <span>📥</span> Export All Data (JSON)
              </button>

              {/* Import Button & Hidden File Input */}
              <input
                type="file"
                id="input-import-data"
                ref={fileInputRef}
                accept=".json"
                style={{ display: 'none' }}
                onChange={handleImportFileChange}
              />
              <button
                type="button"
                id="btn-import-data"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: '9px 18px',
                  backgroundColor: 'var(--bg-card, #ffffff)',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  color: 'var(--text-main)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  transition: 'all 0.2s ease',
                }}
              >
                <span>📤</span> Import Tasks (JSON)
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div
            className="danger-zone-card"
            style={{
              background: 'rgba(239, 68, 68, 0.04)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              borderRadius: '14px',
              padding: '20px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '14px',
              }}
            >
              <div>
                <h4 style={{ fontSize: '0.98rem', fontWeight: 800, margin: 0, color: '#ef4444' }}>
                  ⚠️ Danger Zone
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                  Permanently wipe all stored tasks, categories, and cached state.
                </p>
              </div>

              <button
                type="button"
                id="btn-clear-all-data"
                onClick={handleClearAllData}
                style={{
                  padding: '8px 18px',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  color: '#ef4444',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  borderRadius: '10px',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                🗑 Clear All Tasks &amp; Reset
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return null;
};
