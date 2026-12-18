import React, { createContext, useState, useEffect, useCallback } from 'react';
import { StorageService } from '../services/storage.service';
import { ApiService } from '../services/api.service';

export interface AuthContextType {
  user: string | null;
  role: 'gavi_engineer' | 'admin' | 'guest';
  login: (username: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<string | null>(() => StorageService.getUser());
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  const role: 'gavi_engineer' | 'admin' | 'guest' = user ? 'gavi_engineer' : 'guest';

  // Cross-tab authentication session synchronization
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'todo_user') {
        setUser(e.newValue || null);
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = useCallback(async (username: string, password?: string) => {
    const cleanUser = username.trim() || 'gavi_engineer';

    // Attempt real API login if password provided
    if (password) {
      try {
        await ApiService.login({ username: cleanUser, password });
      } catch (err) {
        console.warn('[AuthContext] Backend auth failed, falling back to local session:', err);
      }
    }

    setUser(cleanUser);
    StorageService.saveUser(cleanUser);
    setIsAuthModalOpen(false);

    // Notify TaskContext to reload scoped data
    window.dispatchEvent(
      new CustomEvent('gavi-user-session-changed', {
        detail: { action: 'login', username: cleanUser },
      })
    );
  }, []);

  const logout = useCallback(async () => {
    if (window.confirm('Are you sure you want to log out from GaviTasks?')) {
      setUser(null);
      await StorageService.clearUserSessionData();

      // Notify TaskContext and app to clear all user data and caches
      window.dispatchEvent(
        new CustomEvent('gavi-user-session-changed', {
          detail: { action: 'logout' },
        })
      );
    }
  }, []);

  const openAuthModal = useCallback((mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setIsAuthModalOpen(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        login,
        logout,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { useAuth } from '../hooks/useAuth';
