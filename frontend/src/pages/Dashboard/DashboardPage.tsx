import React, { useState, useEffect } from 'react';
import type { Task, TaskStatus } from '../../types/task.types';
import { useTasks } from '../../context/TaskContext';
import { DashboardStats } from './components/DashboardStats';
import { TodayOverview } from './components/TodayOverview';
import { TaskForm } from '../../components/tasks/TaskForm';
import { RecentTasksHub } from './components/RecentTasksHub';
import { AddTodoModal } from '../Todos/components/AddTodoModal';
import { TaskDetailModal } from '../Todos/components/TaskDetailModal';
import { NotificationBanner } from '../../components/common/NotificationBanner';

interface DashboardPageProps {
  onNavigateTab: (
    tab: 'todos' | 'categories' | 'calendar' | 'settings' | 'help',
    filter?: string
  ) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigateTab }) => {
  const {
    tasks,
    categories,
    metrics,
    todayStr,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    updateStatus,
    getPrioritizedRecentTasks,
  } = useTasks();

  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);

  const handleOpenEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setTaskToEdit(null);
  };

  // Listen for mobile (+) center button or global modal open event
  useEffect(() => {
    const handleOpen = () => {
      setTaskToEdit(null);
      setIsAddModalOpen(true);
    };
    window.addEventListener('open-add-todo-modal', handleOpen);
    return () => window.removeEventListener('open-add-todo-modal', handleOpen);
  }, []);

  // Filter tasks for Recent list
  let filtered = tasks;
  if (statusFilter !== 'all') {
    filtered = filtered.filter((t) => t.status === statusFilter);
  }

  // Top 4 Priorities strictly enforced
  const recentTasks = getPrioritizedRecentTasks(filtered, 4);

  return (
    <div className="dashboard-content-wrapper">
      {/* 0. Browser Notifications Permission Banner (Matching HTML 1:1) */}
      <NotificationBanner />

      {/* 1. Four Clickable Statistics Cards */}
      <DashboardStats metrics={metrics} onNavigateTab={onNavigateTab} />

      {/* 2. Today's Overview (Due Today & Overdue) */}
      <TodayOverview metrics={metrics} onNavigateTab={onNavigateTab} />

      {/* 3. Main Workspace Two Columns: Add Todo Form + Recent Tasks Hub */}
      <section className="workspace-two-col">
        <TaskForm
          categories={categories}
          onSubmit={createTask}
          onOpenModal={() => {
            setTaskToEdit(null);
            setIsAddModalOpen(true);
          }}
        />

        <RecentTasksHub
          tasks={recentTasks}
          filteredTotalCount={filtered.length}
          totalMetricsCount={metrics.total}
          todayStr={todayStr}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onToggleComplete={toggleComplete}
          onUpdateStatus={updateStatus}
          onDelete={deleteTask}
          onEdit={handleOpenEdit}
          onViewDetail={setSelectedDetailTask}
          onNavigateTab={onNavigateTab}
          onOpenAddModal={() => {
            setTaskToEdit(null);
            setIsAddModalOpen(true);
          }}
        />
      </section>

      {/* 4. Unified Add Task Modal (Exact same 1:1 experience as My Todos) */}
      <AddTodoModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        categories={categories}
        taskToEdit={taskToEdit}
        onSubmit={createTask}
        onUpdate={updateTask}
      />

      {/* 5. View Task Details Modal Dialog (Showing Full Description & Created Date) */}
      <TaskDetailModal
        task={selectedDetailTask}
        isOpen={!!selectedDetailTask}
        onClose={() => setSelectedDetailTask(null)}
        onEdit={(task) => {
          setSelectedDetailTask(null);
          handleOpenEdit(task);
        }}
      />
    </div>
  );
};
