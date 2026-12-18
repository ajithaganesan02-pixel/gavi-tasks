import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { Task, CategoryItem, TaskStatus, Priority, SyncState } from '../types/task.types';
import { StorageService } from '../services/storage.service';
import { SyncService } from '../services/sync.service';
import { ApiService } from '../services/api.service';

export interface TaskMetrics {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  dueToday: number;
  overdue: number;
}

export interface TaskContextType {
  tasks: Task[];
  categories: CategoryItem[];
  metrics: TaskMetrics;
  todayStr: string;
  syncState: SyncState;
  createTask: (
    title: string,
    description: string,
    priority: Priority,
    category: string,
    dueDate: string,
    assignedTo?: string,
    enableReminder?: boolean,
    reminderTime?: string,
    reminderType?: 'on_due_date' | '1_day_before' | '1_hour_before' | 'custom',
    status?: TaskStatus
  ) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  updateStatus: (id: string, status: TaskStatus) => void;
  addCategory: (category: CategoryItem) => void;
  updateCategory: (oldName: string, updated: CategoryItem) => void;
  deleteCategory: (name: string) => void;
  getPrioritizedRecentTasks: (taskList?: Task[], limit?: number) => Task[];
  triggerManualSync: () => Promise<void>;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  bulkUpdateStatus: (ids: string[], status: TaskStatus) => void;
  bulkDeleteTasks: (ids: string[]) => void;
}

export const TaskContext = createContext<TaskContextType | undefined>(undefined);

// Pure module-level date helper (YYYY-MM-DD)
const getTodayStr = () => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>(() => StorageService.getTasks());
  const [categories, setCategories] = useState<CategoryItem[]>(() =>
    StorageService.getCategories()
  );
  const [syncState, setSyncState] = useState<SyncState>(() => SyncService.getState());
  const [searchQuery, setSearchQuery] = useState<string>('');

  const todayStr = useMemo(() => getTodayStr(), []);

  // Initialize IndexedDB as primary storage and hydrate user-scoped state
  useEffect(() => {
    StorageService.initStorage()
      .then(async () => {
        const token = localStorage.getItem('gavi_access_token');
        if (token) {
          try {
            const remoteTasks = await ApiService.fetchTasks();
            setTasks(remoteTasks);
          } catch {
            setTasks([...StorageService.getTasks()]);
          }
        } else {
          setTasks([...StorageService.getTasks()]);
        }
        setCategories([...StorageService.getCategories()]);
      })
      .catch((err) => {
        console.warn('[TaskContext] IndexedDB initialization warning:', err);
      });
  }, []);

  // Listen for user login/logout session events for strict multi-tenant isolation
  useEffect(() => {
    const handleSessionChange = async () => {
      const token = localStorage.getItem('gavi_access_token');
      if (token) {
        try {
          const freshTasks = await ApiService.fetchTasks();
          setTasks(freshTasks);
        } catch {
          setTasks([]);
        }
      } else {
        await StorageService.clearUserSessionData();
        setTasks([]);
      }
    };

    window.addEventListener('gavi-user-session-changed', handleSessionChange);
    return () => window.removeEventListener('gavi-user-session-changed', handleSessionChange);
  }, []);

  // Subscribe to live offline sync status
  useEffect(() => {
    const unsubscribe = SyncService.subscribe((state) => {
      setSyncState(state);
    });
    return unsubscribe;
  }, []);

  // Listen for cross-tab storage changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'gavi_tasks_workspace_v2' && e.newValue) {
        try {
          const remoteTasks = JSON.parse(e.newValue);
          if (Array.isArray(remoteTasks)) {
            setTasks(remoteTasks);
          }
        } catch {
          // ignore corrupted cross-tab payload
        }
      } else if (e.key === 'gavi_tasks_categories' && e.newValue) {
        try {
          const remoteCats = JSON.parse(e.newValue);
          if (Array.isArray(remoteCats)) {
            setCategories(remoteCats);
          }
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const saveTasks = useCallback((newTasks: Task[]) => {
    setTasks(newTasks);
    StorageService.saveTasks(newTasks);
  }, []);

  const saveCategories = useCallback((newCats: CategoryItem[]) => {
    setCategories(newCats);
    StorageService.saveCategories(newCats);
  }, []);

  const createTask = useCallback(
    (
      title: string,
      description: string,
      priority: Priority,
      category: string,
      dueDate: string,
      assignedTo: string = 'Suganya',
      enableReminder: boolean = true,
      reminderTime: string = '09:00',
      reminderType: 'on_due_date' | '1_day_before' | '1_hour_before' | 'custom' = 'on_due_date',
      status: TaskStatus = 'pending'
    ) => {
      const newTask: Task = {
        id: 'task-' + Date.now(),
        title: title.trim(),
        description: description.trim(),
        priority,
        status: status || 'pending',
        category: category || 'General',
        dueDate: dueDate || '',
        assignedTo,
        enableReminder,
        reminderTime,
        reminderType,
        created: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };

      const updated = [newTask, ...tasks];
      saveTasks(updated);

      // Enqueue to offline-first sync engine
      SyncService.enqueue('CREATE_TASK', newTask);
    },
    [tasks, saveTasks]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      const updated = tasks.map((t) => (t.id === id ? { ...t, ...updates } : t));
      saveTasks(updated);

      // Enqueue to offline-first sync engine
      SyncService.enqueue('UPDATE_TASK', { id, updates });
    },
    [tasks, saveTasks]
  );

  const deleteTask = useCallback(
    (id: string) => {
      const updated = tasks.filter((t) => t.id !== id);
      saveTasks(updated);

      // Enqueue to offline-first sync engine
      SyncService.enqueue('DELETE_TASK', { id });
    },
    [tasks, saveTasks]
  );

  const toggleComplete = useCallback(
    (id: string) => {
      let toggledStatus: TaskStatus = 'completed';
      const updated = tasks.map((t) => {
        if (t.id === id) {
          toggledStatus = (t.status === 'completed' ? 'pending' : 'completed') as TaskStatus;
          return {
            ...t,
            status: toggledStatus,
          };
        }
        return t;
      });
      saveTasks(updated);

      // Enqueue to offline-first sync engine
      SyncService.enqueue('TOGGLE_TASK', { id, updates: { status: toggledStatus } });
    },
    [tasks, saveTasks]
  );

  const updateStatus = useCallback(
    (id: string, status: TaskStatus) => {
      const updated = tasks.map((t) => (t.id === id ? { ...t, status } : t));
      saveTasks(updated);

      SyncService.enqueue('UPDATE_TASK', { id, updates: { status } });
    },
    [tasks, saveTasks]
  );

  const addCategory = useCallback(
    (category: CategoryItem) => {
      const exists = categories.some((c) => c.name.toLowerCase() === category.name.toLowerCase());
      if (exists) return;
      const updated = [...categories, category];
      saveCategories(updated);

      SyncService.enqueue('CREATE_CATEGORY', category);
    },
    [categories, saveCategories]
  );

  const updateCategory = useCallback(
    (oldName: string, updated: CategoryItem) => {
      const updatedCategories = categories.map((c) =>
        c.name.toLowerCase() === oldName.toLowerCase() ? updated : c
      );
      saveCategories(updatedCategories);

      if (oldName.toLowerCase() !== updated.name.toLowerCase()) {
        const updatedTasks = tasks.map((t) =>
          (t.category || '').toLowerCase() === oldName.toLowerCase()
            ? { ...t, category: updated.name }
            : t
        );
        saveTasks(updatedTasks);
      }

      SyncService.enqueue('UPDATE_CATEGORY', { oldName, updated });
    },
    [categories, tasks, saveCategories, saveTasks]
  );

  const deleteCategory = useCallback(
    (name: string) => {
      const updated = categories.filter((c) => c.name !== name);
      saveCategories(updated);

      SyncService.enqueue('DELETE_CATEGORY', { name });
    },
    [categories, saveCategories]
  );

  // Top Prioritized Tasks Algorithm (Default limit: 4)
  const getPrioritizedRecentTasks = useCallback(
    (taskList = tasks, limit = 4): Task[] => {
      const priorityWeight: Record<Priority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };

      const sorted = [...taskList].sort((a, b) => {
        const isAOverdue = a.dueDate && a.dueDate < todayStr && a.status !== 'completed';
        const isBOverdue = b.dueDate && b.dueDate < todayStr && b.status !== 'completed';
        if (isAOverdue !== isBOverdue) return isAOverdue ? -1 : 1;

        const isAToday = a.dueDate === todayStr && a.status !== 'completed';
        const isBToday = b.dueDate === todayStr && b.status !== 'completed';
        if (isAToday !== isBToday) return isAToday ? -1 : 1;

        const weightA = priorityWeight[a.priority] || 2;
        const weightB = priorityWeight[b.priority] || 2;
        if (weightA !== weightB) return weightB - weightA;

        const createdA = a.created || '';
        const createdB = b.created || '';
        return createdB.localeCompare(createdA);
      });

      return sorted.slice(0, limit);
    },
    [tasks, todayStr]
  );

  // Live Memoized Metrics
  const metrics: TaskMetrics = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const pending = tasks.filter((t) => t.status === 'pending').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const dueToday = tasks.filter((t) => t.dueDate === todayStr && t.status !== 'completed').length;
    const overdue = tasks.filter(
      (t) => t.dueDate && t.dueDate < todayStr && t.status !== 'completed'
    ).length;

    return {
      total,
      completed,
      pending,
      inProgress,
      dueToday,
      overdue,
    };
  }, [tasks, todayStr]);

  const triggerManualSync = useCallback(async () => {
    await SyncService.checkBackendHealth();
    await SyncService.flushQueue();
  }, []);

  const bulkUpdateStatus = useCallback(
    (ids: string[], status: TaskStatus) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const updated = tasks.map((t) => (idSet.has(t.id) ? { ...t, status } : t));
      saveTasks(updated);

      ids.forEach((id) => {
        SyncService.enqueue('UPDATE_TASK', { id, updates: { status } });
      });
    },
    [tasks, saveTasks]
  );

  const bulkDeleteTasks = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      const updated = tasks.filter((t) => !idSet.has(t.id));
      saveTasks(updated);

      ids.forEach((id) => {
        SyncService.enqueue('DELETE_TASK', { id });
      });
    },
    [tasks, saveTasks]
  );

  return (
    <TaskContext.Provider
      value={{
        tasks,
        categories,
        metrics,
        todayStr,
        syncState,
        searchQuery,
        setSearchQuery,
        createTask,
        updateTask,
        deleteTask,
        toggleComplete,
        updateStatus,
        bulkUpdateStatus,
        bulkDeleteTasks,
        addCategory,
        updateCategory,
        deleteCategory,
        getPrioritizedRecentTasks,
        triggerManualSync,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export { useTasks } from '../hooks/useTasks';
