import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const hoverClass = hoverEffect
    ? 'hover:shadow-md hover:-translate-y-0.5 transition-all duration-200'
    : '';
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
