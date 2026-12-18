import type { Task, CategoryItem, SupportTicket } from '../types/task.types';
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

export const ApiService = {
  async login(credentials: { username: string; password: string }) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Login failed');
    }
    const data = await res.json();
    localStorage.setItem('gavi_access_token', data.access_token);
    localStorage.setItem('gavi_current_user', JSON.stringify(data.user));
    localStorage.setItem('todo_user', data.user.username);
    return data;
  },

  async register(credentials: {
    username: string;
    email: string;
    password: string;
    full_name?: string;
  }) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Registration failed');
    }
    const data = await res.json();
    localStorage.setItem('gavi_access_token', data.access_token);
    localStorage.setItem('gavi_current_user', JSON.stringify(data.user));
    localStorage.setItem('todo_user', data.user.username);
    return data;
  },

  async fetchTasks(): Promise<Task[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        StorageService.saveTasks(data);
        return data;
      }
    } catch {
      // Fallback to local storage when backend is offline
    }
    return StorageService.getTasks();
  },

  async createTask(task: Omit<Task, 'id' | 'created'>): Promise<Task> {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(task),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    const newTask: Task = {
      ...task,
      id: 'task-' + Date.now(),
      created: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    return newTask;
  },

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    return null;
  },

  async deleteTask(id: string): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        return true;
      }
    } catch {
      // Fallback
    }
    return false;
  },

  async fetchCategories(): Promise<CategoryItem[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/categories`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        StorageService.saveCategories(data);
        return data;
      }
    } catch {
      // Fallback
    }
    return StorageService.getCategories();
  },

  async submitTicket(
    ticket: Omit<SupportTicket, 'id' | 'status' | 'created'>
  ): Promise<SupportTicket> {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(ticket),
      });
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }
    const fallbackTicket: SupportTicket = {
      ...ticket,
      id: `GAVI-TKT-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'UNDER REVIEW',
      created: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    return fallbackTicket;
  },
};
