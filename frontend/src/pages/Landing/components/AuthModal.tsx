import React, { useState } from 'react';
import { Modal } from '../../../components/common/Modal';

interface AuthModalProps {
  isOpen: boolean;
  mode: 'login' | 'register';
  onClose: () => void;
  onSubmit: (username: string, password?: string) => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  mode,
  onClose,
  onSubmit,
  onSwitchMode,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    onSubmit(username.trim(), password);
    setUsername('');
    setPassword('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'login' ? '🔑 Sign In to GaviTasks' : '✨ Create Free Workspace Account'}
      maxWidth="460px"
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group-wrap" style={{ marginBottom: '16px' }}>
          <label>Username or Email *</label>
          <input
            type="text"
            className="form-control-input"
            placeholder="e.g. gavi_engineer"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
          />
        </div>

        <div className="form-group-wrap" style={{ marginBottom: '24px' }}>
          <label>Password *</label>
          <input
            type="password"
            className="form-control-input"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="btn-primary-action"
          style={{ width: '100%', padding: '12px', fontSize: '0.98rem', marginBottom: '16px' }}
        >
          {mode === 'login' ? 'Sign In Now' : 'Create Account'}
        </button>

        <div style={{ textAlign: 'center', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          {mode === 'login' ? (
            <>
              Don't have an account?{' '}
              <span
                style={{ color: '#2563eb', fontWeight: 700, cursor: 'pointer' }}
                onClick={() => onSwitchMode('register')}
              >
                Sign Up free
              </span>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <span
                style={{ color: '#2563eb', fontWeight: 700, cursor: 'pointer' }}
                onClick={() => onSwitchMode('login')}
              >
                Sign In
              </span>
            </>
          )}
        </div>
      </form>
    </Modal>
  );
};
