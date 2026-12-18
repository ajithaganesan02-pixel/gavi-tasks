import React, { useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import type { NavTab } from '../../components/layout/Sidebar';
import { LandingNavbar } from './components/LandingNavbar';
import type { LandingTab } from './components/LandingNavbar';
import {
  HomeSection,
  FeaturesSection,
  AboutSection,
  ContactSection,
} from './components/LandingSections';
import { AuthModal } from './components/AuthModal';

interface LandingPageProps {
  onEnterDashboard: (tab?: NavTab) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterDashboard }) => {
  const { theme, toggleTheme } = useTheme();
  const { user, login, isAuthModalOpen, authModalMode, openAuthModal, closeAuthModal } = useAuth();

  const [activeTab, setActiveTab] = useState<LandingTab>('home');

  const handleAuthSubmit = async (username: string, password?: string) => {
    await login(username, password);
    onEnterDashboard('dashboard');
  };

  return (
    <div
      className="landing-page-root"
      style={{ minHeight: '100vh', background: 'var(--bg-page)', color: 'var(--text-main)' }}
    >
      {/* ── Top Header Navigation Bar ───────────────────────────────── */}
      <LandingNavbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        user={user}
        onOpenAuth={openAuthModal}
        onEnterDashboard={onEnterDashboard}
      />

      {/* ── Main Tabbed Sections ────────────────────────────────────── */}
      {activeTab === 'home' && <HomeSection onEnterDashboard={onEnterDashboard} />}
      {activeTab === 'features' && <FeaturesSection />}
      {activeTab === 'about' && <AboutSection />}
      {activeTab === 'contact' && <ContactSection />}

      {/* ── Authentication Modal Dialog ──────────────────────────────── */}
      <AuthModal
        isOpen={isAuthModalOpen}
        mode={authModalMode}
        onClose={closeAuthModal}
        onSubmit={handleAuthSubmit}
        onSwitchMode={openAuthModal}
      />
    </div>
  );
};
