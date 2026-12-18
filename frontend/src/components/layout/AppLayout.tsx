import React from 'react';
import { Sidebar } from './Sidebar';
import type { NavTab } from './Sidebar';
import { Topbar } from './Topbar';
import { MobileBottomNav } from './MobileBottomNav';

interface AppLayoutProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  children: React.ReactNode;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentTab,
  onSelectTab,
  children,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <div className="app-root-container">
      <Sidebar currentTab={currentTab} onSelectTab={onSelectTab} />
      <div className="main-content-area">
        <Topbar searchQuery={searchQuery} onSearchChange={onSearchChange} />
        <main className="content-scrollable">{children}</main>
      </div>

      {/* Persistent 6-Item Mobile Bottom Navigation + More Bottom Sheet */}
      <MobileBottomNav currentTab={currentTab} onSelectTab={onSelectTab} />
    </div>
  );
};
