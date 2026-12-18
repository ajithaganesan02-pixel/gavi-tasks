import React, { useState, useMemo } from 'react';
import type { Task } from '../../types/task.types';
import { useTasks } from '../../context/TaskContext';
import { CalendarHeader } from './components/CalendarHeader';
import { CalendarGrid, type CalendarDayCell } from './components/CalendarGrid';
import { CalendarDatePanel } from './components/CalendarDatePanel';
import { AddTodoModal } from '../Todos/components/AddTodoModal';
import { TaskDetailModal } from '../Todos/components/TaskDetailModal';
import { NotificationBanner } from '../../components/common/NotificationBanner';

export const CalendarPage: React.FC = () => {
  const { tasks, categories, createTask, updateTask, toggleComplete, updateStatus, deleteTask } =
    useTasks();

  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);

  const handleOpenEdit = (task: Task) => {
    setTaskToEdit(task);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setTaskToEdit(null);
  };

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  const monthNames = useMemo(
    () => [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    []
  );

  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentYear, currentMonth - 1, 1));
    } else if (viewMode === 'week') {
      const next = new Date(currentDate);
      next.setDate(next.getDate() - 7);
      setCurrentDate(next);
    } else if (viewMode === 'day') {
      const next = new Date(selectedDate);
      next.setDate(next.getDate() - 1);
      setCurrentDate(next);
      setSelectedDate(next);
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(currentYear, currentMonth + 1, 1));
    } else if (viewMode === 'week') {
      const next = new Date(currentDate);
      next.setDate(next.getDate() + 7);
      setCurrentDate(next);
    } else if (viewMode === 'day') {
      const next = new Date(selectedDate);
      next.setDate(next.getDate() + 1);
      setCurrentDate(next);
      setSelectedDate(next);
    }
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const formatDateToYYYYMMDD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const todayDateStr = useMemo(() => formatDateToYYYYMMDD(new Date()), []);
  const selectedDateStr = useMemo(() => formatDateToYYYYMMDD(selectedDate), [selectedDate]);

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    if (
      date.getMonth() !== currentDate.getMonth() ||
      date.getFullYear() !== currentDate.getFullYear()
    ) {
      setCurrentDate(new Date(date));
    }
  };

  const periodDisplay = useMemo(() => {
    if (viewMode === 'month') {
      return `${monthNames[currentMonth]} ${currentYear}`;
    }
    if (viewMode === 'week') {
      const weekStart = new Date(currentDate);
      weekStart.setDate(currentDate.getDate() - currentDate.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      const startM = monthNames[weekStart.getMonth()].substring(0, 3);
      const endM = monthNames[weekEnd.getMonth()].substring(0, 3);
      return `${startM} ${weekStart.getDate()} - ${endM} ${weekEnd.getDate()}, ${weekEnd.getFullYear()}`;
    }
    if (viewMode === 'day') {
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      };
      return selectedDate.toLocaleDateString('en-US', options);
    }
    return '';
  }, [viewMode, currentDate, currentMonth, currentYear, monthNames, selectedDate]);

  // Build complete 35/42 days grid matching HTML renderMonthView()
  const cells: CalendarDayCell[] = useMemo(() => {
    const firstDay = new Date(currentYear, currentMonth, 1).getDay(); // 0 = Sun
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

    const list: CalendarDayCell[] = [];

    // 1. Previous Month Padding Days
    for (let i = firstDay - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const prevDate = new Date(currentYear, currentMonth - 1, dayNum);
      list.push({
        date: prevDate,
        dateStr: formatDateToYYYYMMDD(prevDate),
        dayNum,
        isOutside: true,
      });
    }

    // 2. Current Month Days
    for (let day = 1; day <= daysInMonth; day++) {
      const thisDate = new Date(currentYear, currentMonth, day);
      list.push({
        date: thisDate,
        dateStr: formatDateToYYYYMMDD(thisDate),
        dayNum: day,
        isOutside: false,
      });
    }

    // 3. Next Month Trailing Days
    const totalCellsSoFar = firstDay + daysInMonth;
    const remaining = (7 - (totalCellsSoFar % 7)) % 7;
    for (let nextDay = 1; nextDay <= remaining; nextDay++) {
      const nextDate = new Date(currentYear, currentMonth + 1, nextDay);
      list.push({
        date: nextDate,
        dateStr: formatDateToYYYYMMDD(nextDate),
        dayNum: nextDay,
        isOutside: true,
      });
    }

    return list;
  }, [currentYear, currentMonth]);

  // Tasks for selected day
  const selectedDateTasks = useMemo(() => {
    return tasks.filter((t) => t.dueDate === selectedDateStr);
  }, [tasks, selectedDateStr]);

  return (
    <div className="calendar-page-container">
      {/* 0. Notification Permission Banner (Matching HTML 1:1) */}
      <NotificationBanner />

      {/* Top Control Bar (Title, Nav Buttons, View Switcher) */}
      <CalendarHeader
        currentMonthName={monthNames[currentMonth]}
        currentYear={currentYear}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        periodDisplay={periodDisplay}
      />

      {/* 2-Column Responsive Workspace Grid */}
      <div className="calendar-workspace-grid">
        <CalendarGrid
          viewMode={viewMode}
          cells={cells}
          currentDate={currentDate}
          selectedDate={selectedDate}
          selectedDateStr={selectedDateStr}
          todayDateStr={todayDateStr}
          onSelectDate={handleSelectDate}
          tasks={tasks}
          onAddTask={() => setIsAddModalOpen(true)}
          onToggleComplete={toggleComplete}
          onUpdateStatus={updateStatus}
          onDelete={deleteTask}
          onViewDetail={setSelectedDetailTask}
          todayStr={todayDateStr}
        />

        <CalendarDatePanel
          selectedDate={selectedDate}
          tasks={selectedDateTasks}
          onAddTask={() => {
            setTaskToEdit(null);
            setIsAddModalOpen(true);
          }}
          onToggleComplete={toggleComplete}
          onUpdateStatus={updateStatus}
          onDelete={deleteTask}
          onViewDetail={setSelectedDetailTask}
          onEdit={handleOpenEdit}
          todayStr={todayDateStr}
        />
      </div>

      {/* Add / Edit Task Modal pre-populated with selected date */}
      {isAddModalOpen && (
        <AddTodoModal
          isOpen={isAddModalOpen}
          initialDueDate={selectedDateStr}
          categories={categories}
          taskToEdit={taskToEdit}
          onClose={handleCloseAddModal}
          onSubmit={createTask}
          onUpdate={updateTask}
        />
      )}

      {/* Task Details Modal Dialog */}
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
