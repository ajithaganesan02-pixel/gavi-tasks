/**
 * Gavi Technologies - Enterprise IndexedDB Storage Engine
 * Primary, durable offline storage for Gavi Tasks.
 */

import type {
  Task,
  CategoryItem,
  SupportTicket,
  FeatureRequest,
  SyncAction,
} from '../types/task.types';

const DB_NAME = 'GaviTasksDB';
const DB_VERSION = 2;

export type StoreName = 'tasks' | 'categories' | 'tickets' | 'features' | 'sync_queue';

class IndexedDbService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  public getDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB is not supported in this environment.'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 1. Tasks Object Store (keyPath: 'id')
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('status', 'status', { unique: false });
          taskStore.createIndex('priority', 'priority', { unique: false });
          taskStore.createIndex('category', 'category', { unique: false });
          taskStore.createIndex('dueDate', 'dueDate', { unique: false });
        }

        // 2. Categories Object Store (keyPath: 'name')
        if (db.objectStoreNames.contains('categories')) {
          db.deleteObjectStore('categories');
        }
        db.createObjectStore('categories', { keyPath: 'name' });

        // 3. Support Tickets Object Store (keyPath: 'id')
        if (!db.objectStoreNames.contains('tickets')) {
          db.createObjectStore('tickets', { keyPath: 'id' });
        }

        // 4. Feature Requests Object Store (keyPath: 'id')
        if (!db.objectStoreNames.contains('features')) {
          db.createObjectStore('features', { keyPath: 'id' });
        }

        // 5. Offline Sync Outbox Queue (keyPath: 'id')
        if (!db.objectStoreNames.contains('sync_queue')) {
          db.createObjectStore('sync_queue', { keyPath: 'id' });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        reject(request.error || new Error('Failed to open IndexedDB.'));
      };
    });

    return this.dbPromise;
  }

  /**
   * Retrieve all items from a given object store
   */
  public async getAll<T>(storeName: StoreName): Promise<T[]> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result as T[]);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Put/Insert or Update an item
   */
  public async put<T>(storeName: StoreName, item: T): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(item);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Bulk replace all items in an object store (useful for clean state sync)
   */
  public async setAll<T>(storeName: StoreName, items: T[]): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      store.clear();

      for (const item of items) {
        store.put(item);
      }

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  /**
   * Clear all items in an object store
   */
  public async clearStore(storeName: StoreName): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  /**
   * Delete an item by ID
   */
  public async delete(storeName: StoreName, id: string): Promise<void> {
    const db = await this.getDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Safe migration from legacy LocalStorage to IndexedDB
   * Migrates task data once, sets a flag, and cleans up old duplicated records
   */
  public async migrateFromLocalStorageIfNecessary(
    defaultTasks: Task[],
    defaultCategories: CategoryItem[],
    defaultTickets: SupportTicket[],
    defaultFeatures: FeatureRequest[]
  ): Promise<{
    tasks: Task[];
    categories: CategoryItem[];
    tickets: SupportTicket[];
    features: FeatureRequest[];
    syncQueue: SyncAction[];
  }> {
    const MIGRATION_FLAG = 'gavi_indexeddb_migrated_v1';
    const isMigrated = localStorage.getItem(MIGRATION_FLAG) === 'true';

    // 1. If already migrated, read directly from IndexedDB
    if (isMigrated) {
      try {
        const [tasks, categories, tickets, features, syncQueue] = await Promise.all([
          this.getAll<Task>('tasks'),
          this.getAll<CategoryItem>('categories'),
          this.getAll<SupportTicket>('tickets'),
          this.getAll<FeatureRequest>('features'),
          this.getAll<SyncAction>('sync_queue'),
        ]);

        return {
          tasks: tasks.length > 0 ? tasks : defaultTasks,
          categories: categories.length > 0 ? categories : defaultCategories,
          tickets: tickets.length > 0 ? tickets : defaultTickets,
          features: features.length > 0 ? features : defaultFeatures,
          syncQueue,
        };
      } catch (err) {
        console.warn('[IndexedDbService] Read failed, will attempt re-seeding.', err);
      }
    }

    // 2. Perform one-time migration from LocalStorage
    console.info(
      '[IndexedDbService] Performing one-time safe migration from LocalStorage to IndexedDB...'
    );
    let initialTasks: Task[] = defaultTasks;
    let initialCategories: CategoryItem[] = defaultCategories;
    let initialTickets: SupportTicket[] = defaultTickets;
    let initialFeatures: FeatureRequest[] = defaultFeatures;
    let initialQueue: SyncAction[] = [];

    try {
      const storedTasks =
        localStorage.getItem('gavi_tasks_workspace_v2') || localStorage.getItem('gavi_tasks');
      if (storedTasks) {
        const parsed = JSON.parse(storedTasks);
        if (Array.isArray(parsed) && parsed.length > 0) initialTasks = parsed;
      }

      const storedCats = localStorage.getItem('gavi_tasks_categories');
      if (storedCats) {
        const parsed = JSON.parse(storedCats);
        if (Array.isArray(parsed) && parsed.length > 0) initialCategories = parsed;
      }

      const storedTickets = localStorage.getItem('gavi_support_tickets');
      if (storedTickets) {
        const parsed = JSON.parse(storedTickets);
        if (Array.isArray(parsed) && parsed.length > 0) initialTickets = parsed;
      }

      const storedFeatures = localStorage.getItem('gavi_feature_requests');
      if (storedFeatures) {
        const parsed = JSON.parse(storedFeatures);
        if (Array.isArray(parsed) && parsed.length > 0) initialFeatures = parsed;
      }

      const storedQueue = localStorage.getItem('gavi_sync_queue');
      if (storedQueue) {
        const parsed = JSON.parse(storedQueue);
        if (Array.isArray(parsed)) initialQueue = parsed;
      }
    } catch (err) {
      console.warn('[IndexedDbService] LocalStorage parse error during migration:', err);
    }

    // Write to IndexedDB stores
    await Promise.all([
      this.setAll<Task>('tasks', initialTasks),
      this.setAll<CategoryItem>('categories', initialCategories),
      this.setAll<SupportTicket>('tickets', initialTickets),
      this.setAll<FeatureRequest>('features', initialFeatures),
      this.setAll<SyncAction>('sync_queue', initialQueue),
    ]);

    // Clean up task records from LocalStorage to enforce single source of truth
    try {
      localStorage.removeItem('gavi_tasks_workspace_v2');
      localStorage.removeItem('gavi_tasks');
      localStorage.removeItem('gavi_tasks_categories');
      localStorage.removeItem('gavi_support_tickets');
      localStorage.removeItem('gavi_feature_requests');
      localStorage.removeItem('gavi_sync_queue');
      localStorage.setItem(MIGRATION_FLAG, 'true');
    } catch {
      // LocalStorage cleanup best-effort
    }

    console.info(
      '[IndexedDbService] Migration complete: IndexedDB is now the primary storage engine.'
    );

    return {
      tasks: initialTasks,
      categories: initialCategories,
      tickets: initialTickets,
      features: initialFeatures,
      syncQueue: initialQueue,
    };
  }
}

export const indexedDbService = new IndexedDbService();
