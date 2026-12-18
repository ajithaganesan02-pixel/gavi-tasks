export type Priority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskFilter =
  'all' | 'today' | 'upcoming' | 'overdue' | 'pending' | 'in_progress' | 'completed';
export type SortOption = 'dueDateAsc' | 'priorityDesc' | 'createdDesc' | 'titleAsc';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  category: string;
  dueDate: string;
  created: string;
  assignedTo?: string;
  enableReminder?: boolean;
  reminderTime?: string;
  reminderType?: 'on_due_date' | '1_day_before' | '1_hour_before' | 'custom';
}

export interface CategoryItem {
  id?: string;
  name: string;
  icon: string;
  description: string;
  color: string;
}

export interface SupportTicket {
  id: string;
  title: string;
  type: string;
  description: string;
  steps: string;
  status: string;
  created: string;
}

export interface FeatureRequest {
  id: string;
  title: string;
  category: string;
  desc: string;
  benefit: string;
  votes: number;
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system';
  density: 'comfortable' | 'compact';
  autoCollapseSidebar: boolean;
  highContrastBorders: boolean;
  dueReminders: boolean;
  browserAlerts: boolean;
  dailySummary: boolean;
  upcomingReminders?: boolean;
  overdueAlerts?: boolean;
  reminderTiming?: string;
  defaultPriority: Priority;
  autoArchive: boolean;
  confirmDelete?: boolean;
  weekStartSunday: boolean;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  timeFormat: '12h' | '24h';
}

// ── Offline Sync & State Types ──────────────────────────────
export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'error';

export type SyncActionType =
  | 'CREATE_TASK'
  | 'UPDATE_TASK'
  | 'DELETE_TASK'
  | 'TOGGLE_TASK'
  | 'CREATE_CATEGORY'
  | 'UPDATE_CATEGORY'
  | 'DELETE_CATEGORY'
  | 'SUBMIT_TICKET';

export interface SyncAction {
  id: string;
  type: SyncActionType;
  payload: any;
  timestamp: number;
  retryCount: number;
}

export interface SyncState {
  isOnline: boolean;
  status: SyncStatus;
  lastSyncedAt: string | null;
  pendingActionsCount: number;
  errorMessage?: string;
}

export interface UserProfile {
  username: string;
  email?: string;
  role: 'gavi_engineer' | 'admin' | 'team_member';
  loginTime: string;
}
