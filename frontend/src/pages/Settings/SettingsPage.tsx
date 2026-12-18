import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/storage.service';
import type { UserSettings } from '../../types/task.types';
import { SettingsNav } from './components/SettingsNav';
import type { SettingsTabId } from './components/SettingsNav';
import { AppearanceSettings } from './components/AppearanceSettings';
import { OtherSettingsPanels } from './components/OtherSettingsPanels';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [activeCategory, setActiveCategory] = useState<SettingsTabId>('appearance');
  const [settings, setSettings] = useState<UserSettings>(() => StorageService.getSettings());
  const [isSavedToastVisible, setIsSavedToastVisible] = useState(false);

  const handleSave = () => {
    StorageService.saveSettings(settings);
    setIsSavedToastVisible(true);
    setTimeout(() => setIsSavedToastVisible(false), 2500);
  };

  const handleReset = () => {
    if (confirm('Reset all preferences to default?')) {
      const def = StorageService.getSettings();
      setSettings(def);
      setTheme('light');
    }
  };

  return (
    <div className="settings-page-container">
      {/* Header Banner */}
      <div className="settings-header-banner">
        <h1>
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.3"
          >
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
          <span>Settings</span>
        </h1>
      </div>

      {/* Settings 2-Column Grid */}
      <div className="settings-layout-grid">
        {/* 1. Settings Left Category Navigation */}
        <SettingsNav activeTab={activeCategory} onSelectTab={setActiveCategory} />

        {/* 2. Settings Content Panels Area */}
        <div className="settings-content-panel">
          {activeCategory === 'appearance' ? (
            <AppearanceSettings
              theme={theme}
              onThemeChange={setTheme}
              settings={settings}
              onSettingsChange={setSettings}
            />
          ) : (
            <OtherSettingsPanels
              activeTab={activeCategory}
              settings={settings}
              onSettingsChange={setSettings}
              user={user}
            />
          )}

          {/* Sticky Bottom Action Bar */}
          <div className="settings-action-bar">
            <div className="action-bar-left">
              <span id="save-status-indicator">
                {isSavedToastVisible ? (
                  <span style={{ color: '#10b981' }}>✅ Preferences saved successfully!</span>
                ) : (
                  <span style={{ color: '#10b981' }}>✅ All preferences are up to date</span>
                )}
              </span>
            </div>
            <div className="action-bar-btns">
              <button
                type="button"
                className="btn-reset-settings"
                onClick={handleReset}
                style={{
                  padding: '10px 20px',
                  backgroundColor: 'var(--bg-surface, #ffffff)',
                  border: '1px solid var(--border-color, #cbd5e1)',
                  borderRadius: '12px',
                  fontSize: '0.88rem',
                  fontWeight: 700,
                  color: 'var(--text-muted, #64748b)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                  transition: 'all 0.2s ease',
                }}
              >
                Reset to Default
              </button>
              <button
                type="button"
                className="btn-save-settings"
                onClick={handleSave}
                style={{
                  padding: '10px 26px',
                  backgroundColor: '#2563eb',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#ffffff',
                  fontSize: '0.92rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.35)',
                  transition: 'all 0.2s ease',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                >
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
