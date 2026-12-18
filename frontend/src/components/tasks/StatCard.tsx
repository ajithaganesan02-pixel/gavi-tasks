import React from 'react';

interface StatCardProps {
  id?: string;
  label: string;
  value: number | string;
  icon: React.ReactNode;
  iconWrapClass?: string;
  valueColor?: string;
  onClick?: () => void;
  title?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  id,
  label,
  value,
  icon,
  iconWrapClass = 'stat-icon-blue',
  valueColor,
  onClick,
  title,
}) => {
  return (
    <div
      id={id}
      className={`metric-stat-card ${onClick ? 'clickable-stat-card' : ''}`}
      onClick={onClick}
      title={title}
    >
      <div className={`stat-icon-wrap ${iconWrapClass}`}>{icon}</div>
      <div className="stat-details">
        <h4>{label}</h4>
        <div
          className="stat-number"
          id={id ? `stat-${id.replace('card-stat-', '')}` : undefined}
          style={valueColor ? { color: valueColor } : undefined}
        >
          {value}
        </div>
      </div>
      {onClick && (
        <div className="stat-card-arrow" title="View in My Todos">
          →
        </div>
      )}
    </div>
  );
};
