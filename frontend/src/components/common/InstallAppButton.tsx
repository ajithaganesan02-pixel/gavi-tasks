import React, { useState } from 'react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const InstallAppButton: React.FC = () => {
  const { isInstallable, isInstalled, promptInstall } = usePWAInstall();
  const [hint, setHint] = useState<string | null>(null);

  if (isInstalled) return null;

  const handleClick = async () => {
    const result = await promptInstall();
    if (result === 'unavailable') {
      setHint('Use browser menu (⋮ / Share) → "Install Gavi Tasks" / "Add to Home Screen"');
      setTimeout(() => setHint(null), 5000);
    }
  };

  return (
    <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      <button
        type="button"
        id="pwa-install-btn"
        onClick={handleClick}
        title={isInstallable ? 'Install Gavi Tasks as an App' : 'Install App'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 12px',
          borderRadius: 'var(--radius-full)',
          fontSize: '0.78rem',
          fontWeight: 700,
          cursor: 'pointer',
          background: 'rgba(37, 99, 235, 0.12)',
          color: '#2563eb',
          border: '1px solid rgba(37, 99, 235, 0.3)',
          whiteSpace: 'nowrap',
        }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span>Install App</span>
      </button>
      {hint && (
        <div
          role="status"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            zIndex: 999,
            width: '250px',
            padding: '10px 12px',
            borderRadius: '10px',
            background: '#0f172a',
            color: '#f8fafc',
            fontSize: '0.76rem',
            lineHeight: 1.4,
            boxShadow: '0 10px 25px rgba(0,0,0,0.25)',
          }}
        >
          {hint}
        </div>
      )}
    </div>
  );
};
