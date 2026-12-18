import React from 'react';

interface HelpHeroProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const HelpHero: React.FC<HelpHeroProps> = ({ searchQuery, onSearchChange }) => {
  return (
    <div className="help-hero-banner">
      <h1>Help &amp; Support</h1>

      <div className="help-search-large-box">
        <svg
          className="hero-search-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
        >
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <input
          type="text"
          id="help-search-input"
          placeholder="Search for help (e.g., 'create task', 'pure black theme', 'calendar', 'delete')..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
    </div>
  );
};

export const HelpNavCards: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<string>('help-center');
  const [isStatsCollapsed, setIsStatsCollapsed] = React.useState<boolean>(() => {
    return localStorage.getItem('gavi_help_stats_collapsed') === 'true';
  });

  const handleToggleStats = () => {
    setIsStatsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gavi_help_stats_collapsed', String(next));
      return next;
    });
  };

  const jumpTo = (id: string) => {
    setActiveTab(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navCards = [
    {
      id: 'help-center',
      title: 'Help Center',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
        </svg>
      ),
    },
    {
      id: 'faq-section',
      title: 'FAQs',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      ),
    },
    {
      id: 'contact-section',
      title: 'Contact Support',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
          <polyline points="22,6 12,13 2,6"></polyline>
        </svg>
      ),
    },
    {
      id: 'report-section',
      title: 'Report a Problem',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
          <line x1="12" y1="9" x2="12" y2="13"></line>
          <line x1="12" y1="17" x2="12.01" y2="17"></line>
        </svg>
      ),
    },
    {
      id: 'feature-section',
      title: 'Feature Requests',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
        </svg>
      ),
    },
    {
      id: 'about-section',
      title: 'About GaviTasks',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
      ),
    },
  ];

  return (
    <div className="help-nav-wrapper" style={{ marginBottom: '32px' }}>
      <div
        className="help-nav-header-bar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '14px',
        }}
      >
        <h3
          style={{
            fontSize: '1.15rem',
            fontWeight: 800,
            margin: 0,
            color: 'var(--text-main)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <span>📚 Quick Topics &amp; Navigation</span>
        </h3>
        <button
          type="button"
          className={`btn-toggle-stats ${isStatsCollapsed ? 'collapsed' : ''}`}
          id="btn-toggle-stats"
          onClick={handleToggleStats}
          title={isStatsCollapsed ? 'Expand Statistics (v)' : 'Collapse Statistics (^)'}
          aria-label="Toggle navigation cards"
          aria-expanded={!isStatsCollapsed}
        >
          <svg
            className="stats-collapse-chevron"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="18 15 12 9 6 15"></polyline>
          </svg>
        </button>
      </div>

      {!isStatsCollapsed && (
        <div className="help-nav-grid" id="helpNavGrid">
          {navCards.map((c) => (
            <div
              key={c.id}
              className={`help-nav-card ${activeTab === c.id ? 'active' : ''}`}
              id={`tab-nav-${c.id}`}
              onClick={() => jumpTo(c.id)}
            >
              <div className="nav-icon-circle">{c.icon}</div>
              <h3>{c.title}</h3>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
