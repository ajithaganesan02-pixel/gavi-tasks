import type {
  Task,
  CategoryItem,
  SupportTicket,
  FeatureRequest,
  UserSettings,
  SyncAction,
} from '../types/task.types';
import { indexedDbService } from './indexeddb.service';

const THEME_KEY = 'gavi_tasks_theme';
const USER_KEY = 'todo_user';
const SETTINGS_KEY = 'gavi_user_settings';
const LAST_SYNCED_KEY = 'gavi_last_synced_at';
const STORAGE_VERSION_KEY = 'gavi_storage_version';
const CURRENT_STORAGE_VERSION = '2.5.0';

export const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Complete Watchman Gatepass security audit',
    description: 'Verify QR verification flow and shift handover audit logs across campus gates.',
    priority: 'high',
    status: 'pending',
    category: 'Work',
    dueDate: '2026-11-10',
    created: '2026-11-06 14:30',
  },
  {
    id: 'task-2',
    title: 'Deploy Android SMS Gateway APK build',
    description:
      'Configure automated SMS broadcast endpoint and test with local telephony provider.',
    priority: 'urgent',
    status: 'pending',
    category: 'Engineering',
    dueDate: '2026-11-08',
    created: '2026-11-05 10:15',
  },
  {
    id: 'task-3',
    title: 'Review CP-SAT college timetabling constraints',
    description: 'Calibrate lecture room capacities, faculty availability grids, and exam slots.',
    priority: 'medium',
    status: 'pending',
    category: 'Work',
    dueDate: '2026-11-12',
    created: '2026-11-07 09:00',
  },
];

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    name: 'Work',
    icon: '💼',
    color: '#3b82f6',
    description: 'Professional sprints, meetings, and team deliverables',
  },
  {
    name: 'Engineering',
    icon: '💻',
    color: '#10b981',
    description: 'Architecture, bug fixes, APK builds, and deployments',
  },
  {
    name: 'Personal',
    icon: '👤',
    color: '#8b5cf6',
    description: 'Daily habits, personal goals, and routines',
  },
  {
    name: 'Study',
    icon: '📚',
    color: '#f59e0b',
    description: 'Certifications, algorithmic reading, and research',
  },
  {
    name: 'Shopping',
    icon: '🛒',
    color: '#ec4899',
    description: 'Supplies, subscriptions, and hardware requisitions',
  },
  {
    name: 'Projects',
    icon: '🚀',
    color: '#06b6d4',
    description: 'Independent ventures and prototype development',
  },
];

export const DEFAULT_TICKETS: SupportTicket[] = [
  {
    id: 'GAVI-TKT-8941',
    title: 'High contrast card borders in Pure Black theme',
    type: 'UI Glitch',
    description: 'Card border distinction is subtle on older LCD monitors.',
    steps: 'Go to Settings -> Toggle Pure Black theme.',
    status: 'RESOLVED',
    created: '2026-11-06 11:20',
  },
];

export const DEFAULT_FEATURES: FeatureRequest[] = [
  {
    id: 'feat-1',
    title: 'Slack & Microsoft Teams Webhook Integrations',
    category: 'Integrations',
    desc: 'Push task reminders and team milestone pings straight into dedicated chat channels.',
    benefit: 'Automates workflow sync across distributed team chat channels.',
    votes: 42,
  },
  {
    id: 'feat-2',
    title: 'Recurring Task Automation Rules',
    category: 'Calendar',
    desc: 'Set daily, weekly, and monthly recurrence patterns that auto-spawn new tasks upon completion.',
    benefit: 'Eliminates repetitive manual entries for routine tasks.',
    votes: 38,
  },
  {
    id: 'feat-3',
    title: 'Audio Chime on Task Completion',
    category: 'Ergonomics',
    desc: 'Play a subtle satisfying notification chime whenever checking off an item.',
    benefit: 'Provides instant auditory positive feedback and satisfaction.',
    votes: 27,
  },
];

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  density: 'comfortable',
  autoCollapseSidebar: true,
  highContrastBorders: true,
  dueReminders: true,
  browserAlerts: false,
  dailySummary: true,
  upcomingReminders: true,
  overdueAlerts: true,
  reminderTiming: 'at_due_time',
  defaultPriority: 'medium',
  autoArchive: false,
  confirmDelete: true,
  weekStartSunday: true,
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12h',
};

// In-memory synchronous mirrors backed asynchronously by IndexedDB
let tasksCache: Task[] = [...DEFAULT_TASKS];
let categoriesCache: CategoryItem[] = [...DEFAULT_CATEGORIES];
let ticketsCache: SupportTicket[] = [...DEFAULT_TICKETS];
let featuresCache: FeatureRequest[] = [...DEFAULT_FEATURES];
let syncQueueCache: SyncAction[] = [];
let isInitialized = false;

// Safe localStorage access helpers for lightweight user preferences only
const safeGetPref = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetPref = (key: string, value: string): void => {
  try {
    localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`[StorageService] Preference save failed for ${key}`, err);
  }
};

const safeRemovePref = (key: string): void => {
  try {
    localStorage.removeItem(key);
  } catch {
    // best-effort
  }
};

export const StorageService = {
  /**
   * Initializes IndexedDB as the primary storage engine,
   * migrates any legacy LocalStorage task data once, and warms the in-memory mirrors.
   */
  async initStorage(): Promise<void> {
    if (isInitialized) return;

    try {
      safeSetPref(STORAGE_VERSION_KEY, CURRENT_STORAGE_VERSION);
      const migratedData = await indexedDbService.migrateFromLocalStorageIfNecessary(
        DEFAULT_TASKS,
        DEFAULT_CATEGORIES,
        DEFAULT_TICKETS,
        DEFAULT_FEATURES
      );

      tasksCache = migratedData.tasks;
      categoriesCache = migratedData.categories;
      ticketsCache = migratedData.tickets;
      featuresCache = migratedData.features;
      syncQueueCache = migratedData.syncQueue;
      isInitialized = true;
    } catch (err) {
      console.error('[StorageService] IndexedDB initialization error, operating in memory:', err);
    }
  },

  // ── 1. Tasks (Primary: IndexedDB) ──────────────────────────
  getTasks(): Task[] {
    return tasksCache;
  },

  saveTasks(tasks: Task[]): void {
    tasksCache = tasks;
    // Persist asynchronously to IndexedDB (no duplicate LocalStorage copy)
    indexedDbService.setAll('tasks', tasks).catch((err) => {
      console.error('[StorageService] Failed to persist tasks to IndexedDB:', err);
    });
  },

  // ── 2. Categories (Primary: IndexedDB) ──────────────────────
  getCategories(): CategoryItem[] {
    return categoriesCache;
  },

  saveCategories(cats: CategoryItem[]): void {
    categoriesCache = cats;
    indexedDbService.setAll('categories', cats).catch((err) => {
      console.error('[StorageService] Failed to persist categories to IndexedDB:', err);
    });
  },

  // ── 3. Support Tickets (Primary: IndexedDB) ─────────────────
  getTickets(): SupportTicket[] {
    return ticketsCache;
  },

  saveTickets(tickets: SupportTicket[]): void {
    ticketsCache = tickets;
    indexedDbService.setAll('tickets', tickets).catch((err) => {
      console.error('[StorageService] Failed to persist tickets to IndexedDB:', err);
    });
  },

  // ── 4. Feature Requests (Primary: IndexedDB) ────────────────
  getFeatures(): FeatureRequest[] {
    return featuresCache;
  },

  saveFeatures(features: FeatureRequest[]): void {
    featuresCache = features;
    indexedDbService.setAll('features', features).catch((err) => {
      console.error('[StorageService] Failed to persist features to IndexedDB:', err);
    });
  },

  // ── 5. Offline Sync Outbox Queue (Primary: IndexedDB) ───────
  getSyncQueue(): SyncAction[] {
    return syncQueueCache;
  },

  saveSyncQueue(queue: SyncAction[]): void {
    syncQueueCache = queue;
    indexedDbService.setAll('sync_queue', queue).catch((err) => {
      console.error('[StorageService] Failed to persist sync queue to IndexedDB:', err);
    });
  },

  // ── 6. Lightweight Preferences (LocalStorage Only) ──────────
  getTheme(): 'light' | 'dark' {
    const theme = safeGetPref(THEME_KEY);
    return theme === 'dark' ? 'dark' : 'light';
  },

  saveTheme(theme: 'light' | 'dark'): void {
    safeSetPref(THEME_KEY, theme);
  },

  getUser(): string | null {
    return safeGetPref(USER_KEY);
  },

  saveUser(username: string): void {
    safeSetPref(USER_KEY, username);
  },

  removeUser(): void {
    safeRemovePref(USER_KEY);
    safeRemovePref('gavi_access_token');
    safeRemovePref('gavi_current_user');
  },

  async clearUserSessionData(): Promise<void> {
    this.removeUser();
    tasksCache = [];
    syncQueueCache = [];
    try {
      await indexedDbService.clearStore('tasks');
      await indexedDbService.clearStore('sync_queue');
    } catch {
      // best-effort
    }
  },

  async loadUserTasks(tasks: Task[]): Promise<void> {
    tasksCache = tasks;
    try {
      await indexedDbService.setAll('tasks', tasks);
    } catch {
      // best-effort
    }
  },

  getSettings(): UserSettings {
    try {
      const data = safeGetPref(SETTINGS_KEY);
      if (data) return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    } catch (e) {
      console.error('[StorageService] Settings reading error:', e);
    }
    return DEFAULT_SETTINGS;
  },

  saveSettings(settings: UserSettings): void {
    try {
      safeSetPref(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.error('[StorageService] Settings saving error:', e);
    }
  },

  getLastSyncedAt(): string | null {
    return safeGetPref(LAST_SYNCED_KEY);
  },

  saveLastSyncedAt(timestampStr: string): void {
    safeSetPref(LAST_SYNCED_KEY, timestampStr);
  },
};
