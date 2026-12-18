import React, { useState } from 'react';
import { StorageService } from '../../services/storage.service';
import { SyncService } from '../../services/sync.service';
import type { SupportTicket, FeatureRequest } from '../../types/task.types';
import { HelpHero, HelpNavCards } from './components/HelpHeader';
import { BugReportSection } from './components/BugReportSection';
import { HelpFaqAndAbout } from './components/HelpFaqAndAbout';

export const HelpPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tickets, setTickets] = useState<SupportTicket[]>(() => StorageService.getTickets());
  const [features, setFeatures] = useState<FeatureRequest[]>(() => StorageService.getFeatures());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleBugSubmit = (title: string, type: string, desc: string, steps: string) => {
    const newTicket: SupportTicket = {
      id: `GAVI-TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      title,
      type,
      description: desc,
      steps,
      status: 'UNDER REVIEW',
      created: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };

    const updated = [newTicket, ...tickets];
    setTickets(updated);
    StorageService.saveTickets(updated);

    // Enqueue to offline-first sync engine
    SyncService.enqueue('SUBMIT_TICKET', {
      title,
      type,
      description: desc,
      steps,
    });

    setToastMsg(`Ticket created! Tracking ID: ${newTicket.id}`);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleUpvote = (id: string) => {
    const updated = features.map((f) => (f.id === id ? { ...f, votes: f.votes + 1 } : f));
    setFeatures(updated);
    StorageService.saveFeatures(updated);
  };

  return (
    <div className="help-page-container">
      {/* Toast Notification */}
      {toastMsg && (
        <div
          id="help-toast-banner"
          className="toast-notification is-visible"
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            background: '#10b981',
            color: '#fff',
            padding: '12px 24px',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: 700,
          }}
        >
          <span>✓</span>
          <span id="toast-msg-text">{toastMsg}</span>
        </div>
      )}

      {/* Hero Banner (Subtitle removed per instruction) */}
      <HelpHero searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* 6 Nav Overview Cards */}
      <HelpNavCards />

      {/* FAQs and User Guides */}
      <HelpFaqAndAbout
        features={features}
        onUpvoteFeature={handleUpvote}
        searchQuery={searchQuery}
      />

      {/* Bug Report Form & Live Ticket Tracking List */}
      <BugReportSection tickets={tickets} onSubmitBug={handleBugSubmit} />
    </div>
  );
};
