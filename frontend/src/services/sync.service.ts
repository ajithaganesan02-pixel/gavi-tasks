import type { SyncAction, SyncState, SyncActionType } from '../types/task.types';
import { StorageService } from './storage.service';
import { API_BASE_URL } from '../config/api.config';

function getAuthHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('gavi_access_token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...extraHeaders,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

type SyncListener = (state: SyncState) => void;

class EnterpriseSyncService {
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private isSyncing: boolean = false;
  private lastSyncedAt: string | null = StorageService.getLastSyncedAt();
  private listeners: Set<SyncListener> = new Set();
  private healthCheckInterval: any = null;

  constructor() {
    this.initNetworkListeners();
    this.startHealthPolling();
  }

  private initNetworkListeners(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('online', () => {
      this.isOnline = true;
      this.notify();
      this.flushQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.notify();
    });
  }

  private startHealthPolling(): void {
    // Check backend health periodically (every 30 seconds)
    if (typeof window === 'undefined') return;
    this.checkBackendHealth();
    this.healthCheckInterval = setInterval(() => {
      this.checkBackendHealth();
    }, 30000);
  }

  public async checkBackendHealth(): Promise<boolean> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${API_BASE_URL}/health`, {
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const healthy = res.ok;
      const prevOnline = this.isOnline;
      this.isOnline = healthy;

      if (!prevOnline && healthy) {
        // Just came back online
        this.flushQueue();
      }

      this.notify();
      return healthy;
    } catch {
      this.isOnline = false;
      this.notify();
      return false;
    }
  }

  public getState(): SyncState {
    const queue = StorageService.getSyncQueue();
    let status: SyncState['status'] = 'synced';

    if (!this.isOnline) {
      status = 'offline';
    } else if (this.isSyncing) {
      status = 'syncing';
    } else if (queue.length > 0) {
      status = 'syncing';
    }

    return {
      isOnline: this.isOnline,
      status,
      lastSyncedAt: this.lastSyncedAt,
      pendingActionsCount: queue.length,
    };
  }

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    const state = this.getState();
    this.listeners.forEach((l) => l(state));
  }

  public enqueue(type: SyncActionType, payload: any): void {
    const action: SyncAction = {
      id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
    };

    const currentQueue = StorageService.getSyncQueue();
    const updatedQueue = [...currentQueue, action];
    StorageService.saveSyncQueue(updatedQueue);
    this.notify();

    // Trigger flush if currently online
    if (this.isOnline && !this.isSyncing) {
      this.flushQueue();
    }
  }

  public async flushQueue(): Promise<void> {
    const queue = StorageService.getSyncQueue();
    if (queue.length === 0 || this.isSyncing) return;

    this.isSyncing = true;
    this.notify();

    const remainingQueue: SyncAction[] = [];

    for (const action of queue) {
      try {
        const success = await this.executeAction(action);
        if (!success) {
          action.retryCount += 1;
          if (action.retryCount < 5) {
            remainingQueue.push(action);
          } else {
            console.warn(`[SyncService] Action ${action.id} exceeded retry limit. Discarding.`);
          }
        }
      } catch {
        action.retryCount += 1;
        if (action.retryCount < 5) {
          remainingQueue.push(action);
        }
      }
    }

    StorageService.saveSyncQueue(remainingQueue);
    this.isSyncing = false;

    if (remainingQueue.length === 0) {
      const nowStr = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      this.lastSyncedAt = nowStr;
      StorageService.saveLastSyncedAt(nowStr);
    }

    this.notify();
  }

  private async executeAction(action: SyncAction): Promise<boolean> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      switch (action.type) {
        case 'CREATE_TASK': {
          const res = await fetch(`${API_BASE_URL}/tasks`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(action.payload),
            signal: controller.signal,
          });
          return res.ok;
        }

        case 'UPDATE_TASK':
        case 'TOGGLE_TASK': {
          const { id, updates } = action.payload;
          const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(updates),
            signal: controller.signal,
          });
          return res.ok;
        }

        case 'DELETE_TASK': {
          const { id } = action.payload;
          const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
            signal: controller.signal,
          });
          return res.ok;
        }

        case 'CREATE_CATEGORY': {
          const res = await fetch(`${API_BASE_URL}/categories`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(action.payload),
            signal: controller.signal,
          });
          return res.ok;
        }

        case 'SUBMIT_TICKET': {
          const res = await fetch(`${API_BASE_URL}/tickets`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(action.payload),
            signal: controller.signal,
          });
          return res.ok;
        }

        default:
          return true;
      }
    } catch {
      return false;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  public destroy(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }
    this.listeners.clear();
  }
}

export const SyncService = new EnterpriseSyncService();
