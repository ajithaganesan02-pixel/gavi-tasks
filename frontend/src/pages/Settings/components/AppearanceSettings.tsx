import React from 'react';
import type { UserSettings } from '../../../types/task.types';

interface AppearanceSettingsProps {
  theme: 'light' | 'dark';
  onThemeChange: (theme: 'light' | 'dark') => void;
  settings: UserSettings;
  onSettingsChange: (settings: UserSettings) => void;
}

export const AppearanceSettings: React.FC<AppearanceSettingsProps> = ({
  theme,
  onThemeChange,
  settings,
  onSettingsChange,
}) => {
  return (
    <section className="settings-section-card" id="section-appearance">
      <div className="card-header-block">
        <div>
          <h3>🎨 Appearance &amp; Interface</h3>
        </div>
      </div>

      <div className="settings-rows-list">
        {/* Color Theme Selector Cards */}
        <div>
          <div className="row-meta-info" style={{ marginBottom: '12px' }}>
            <h4>Color Theme</h4>
          </div>

          <div className="theme-selection-grid">
            {/* Light Theme Card */}
            <div
              className={`theme-card-option ${theme === 'light' ? 'is-selected' : ''}`}
              id="card-theme-light"
              onClick={() => onThemeChange('light')}
            >
              <div className="theme-mockup-preview theme-mock-light">
                <div className="mock-sidebar"></div>
                <div className="mock-card"></div>
              </div>
              <div className="theme-card-label">
                <span>Light Theme</span>
                <span className="check-badge-icon">✓</span>
              </div>
            </div>

            {/* Dark Theme Card (Pure Black #000000) */}
            <div
              className={`theme-card-option ${theme === 'dark' ? 'is-selected' : ''}`}
              id="card-theme-dark"
              onClick={() => onThemeChange('dark')}
            >
              <div className="theme-mockup-preview theme-mock-dark">
                <div className="mock-sidebar"></div>
                <div className="mock-card"></div>
              </div>
              <div className="theme-card-label">
                <span>Dark Theme (Pure Black)</span>
                <span className="check-badge-icon">✓</span>
              </div>
            </div>

            {/* System Default Card */}
            <div
              className="theme-card-option"
              id="card-theme-system"
              onClick={() => onThemeChange('light')}
            >
              <div className="theme-mockup-preview theme-mock-system"></div>
              <div className="theme-card-label">
                <span>System Default</span>
                <span className="check-badge-icon">✓</span>
              </div>
            </div>
          </div>
        </div>

        {/* Layout Density */}
        <div className="settings-row-item">
          <div className="row-meta-info">
            <h4>Layout Density</h4>
          </div>
          <select
            className="settings-select-ctrl"
            id="setting-layout-density"
            value={settings.density}
            onChange={(e) => onSettingsChange({ ...settings, density: e.target.value as any })}
          >
            <option value="comfortable">Comfortable (Recommended)</option>
            <option value="compact">Compact (High Density)</option>
          </select>
        </div>

        {/* Auto-Collapse Sidebar */}
        <div className="settings-row-item">
          <div className="row-meta-info">
            <h4>Auto-Collapse Sidebar</h4>
          </div>
          <label className="toggle-switch-wrap">
            <input
              type="checkbox"
              id="setting-auto-collapse-sidebar"
              checked={settings.autoCollapseSidebar ?? true}
              onChange={(e) =>
                onSettingsChange({ ...settings, autoCollapseSidebar: e.target.checked })
              }
            />
            <span className="toggle-slider"></span>
          </label>
        </div>

        {/* High Contrast Card Borders */}
        <div className="settings-row-item">
          <div className="row-meta-info">
            <h4>High Contrast Card Borders</h4>
          </div>
          <label className="toggle-switch-wrap">
            <input
              type="checkbox"
              id="setting-high-contrast-borders"
              checked={settings.highContrastBorders ?? true}
              onChange={(e) =>
                onSettingsChange({ ...settings, highContrastBorders: e.target.checked })
              }
            />
            <span className="toggle-slider"></span>
          </label>
        </div>
      </div>
    </section>
  );
};
