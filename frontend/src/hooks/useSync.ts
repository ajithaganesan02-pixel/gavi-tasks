import { useState, useEffect } from 'react';
import type { SyncState } from '../types/task.types';
import { SyncService } from '../services/sync.service';

export const useSync = () => {
  const [syncState, setSyncState] = useState<SyncState>(() => SyncService.getState());

  useEffect(() => {
    const unsubscribe = SyncService.subscribe((state) => {
      setSyncState(state);
    });
    return unsubscribe;
  }, []);

  const triggerManualSync = async () => {
    await SyncService.checkBackendHealth();
    await SyncService.flushQueue();
  };

  return {
    ...syncState,
    triggerManualSync,
  };
};
