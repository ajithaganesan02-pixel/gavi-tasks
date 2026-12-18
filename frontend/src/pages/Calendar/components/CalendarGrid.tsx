import React from 'react';
import type { Task } from '../../../types/task.types';
import { TaskCard } from '../../../components/tasks/TaskCard';

export interface CalendarDayCell {
  date: Date;
  dateStr: string; // YYYY-MM-DD
  dayNum: number;
  isOutside: boolean;
}

interface CalendarGridProps {
  viewMode: 'month' | 'week' | 'day';
  cells: CalendarDayCell[];
  currentDate: Date;
  selectedDate: Date;
  selectedDateStr: string;
  todayDateStr: string;
  onSelectDate: (date: Date) => void;
  tasks: Task[];
  onAddTask: () => void;
  onToggleComplete: (id: string) => void;
  onUpdateStatus?: (id: string, status: Task['status']) => void;
  onDelete: (id: string) => void;
  onViewDetail?: (task: Task) => void;
  todayStr?: string;
}

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  viewMode,
  cells,
  currentDate,
  selectedDate,
  selectedDateStr,
  todayDateStr,
  onSelectDate,
  tasks,
  onAddTask,
  onToggleComplete,
  onUpdateStatus,
  onDelete,
  onViewDetail,
  todayStr,
}) => {
  const formatDateToYYYYMMDD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  // 1. MONTH VIEW
  if (viewMode === 'month') {
    return (
      <div className="calendar-main-card">
        <div id="month-view-wrap">
          <div className="calendar-weekdays-row">
            <div className="weekday-label">Sun</div>
            <div className="weekday-label">Mon</div>
            <div className="weekday-label">Tue</div>
            <div className="weekday-label">Wed</div>
            <div className="weekday-label">Thu</div>
            <div className="weekday-label">Fri</div>
            <div className="weekday-label">Sat</div>
          </div>

          <div className="calendar-days-grid" id="calendar-days-target">
            {cells.map((cell) => {
              const isToday = cell.dateStr === todayDateStr;
              const isSelected = cell.dateStr === selectedDateStr;
              const cellTasks = tasks.filter((t) => t.dueDate === cell.dateStr);
              const visibleTasks = cellTasks.slice(0, 2);
              const remainingCount = cellTasks.length - 2;

              return (
                <div
                  key={cell.dateStr}
                  className={`date-cell ${cell.isOutside ? 'outside-month' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => onSelectDate(cell.date)}
                >
                  <div className="date-cell-header">
                    <span className="date-num-badge">{cell.dayNum}</span>
                    {isToday && <span className="today-text-tag">Today</span>}
                  </div>

                  <div className="cell-tasks-container">
                    {visibleTasks.map((t) => {
                      const statusClass = `chip-status-${t.status || 'pending'}`;
                      return (
                        <div
                          key={t.id}
                          className={`cell-task-chip ${statusClass}`}
                          title={`${t.title} - Click to view full details`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onViewDetail) onViewDetail(t);
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <span className="chip-status-dot"></span>
                          <span className="chip-task-name">{t.title}</span>
                        </div>
                      );
                    })}
                    {remainingCount > 0 && (
                      <span className="cell-more-tasks">+{remainingCount} more</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. WEEK VIEW
  if (viewMode === 'week') {
    const weekStart = new Date(currentDate);
    weekStart.setDate(currentDate.getDate() - currentDate.getDay()); // Sunday

    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weekDaysList = [];

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const dateStr = formatDateToYYYYMMDD(d);
      const isToday = dateStr === todayDateStr;
      const isSelected = dateStr === selectedDateStr;
      const dayTasks = tasks.filter((t) => t.dueDate === dateStr);

      weekDaysList.push({
        date: d,
        dateStr,
        dayName: weekdays[i],
        dayNum: d.getDate(),
        isToday,
        isSelected,
        dayTasks,
      });
    }

    return (
      <div className="calendar-main-card">
        <div id="week-view-wrap">
          <div className="weekly-view-grid" id="week-view-target">
            {weekDaysList.map((day) => (
              <div
                key={day.dateStr}
                className={`week-day-column ${day.isSelected ? 'is-selected' : ''}`}
                onClick={() => onSelectDate(day.date)}
                style={{ cursor: 'pointer' }}
              >
                <div className={`week-day-header ${day.isToday ? 'is-today' : ''}`}>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 800,
                      color: 'var(--text-muted)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {day.dayName}
                  </div>
                  <div
                    style={{
                      fontSize: '1.25rem',
                      fontWeight: 800,
                      marginTop: '2px',
                      color: day.isToday ? '#2563eb' : 'var(--text-main)',
                    }}
                  >
                    {day.dayNum}
                  </div>
                </div>

                <div className="week-tasks-list">
                  {day.dayTasks.length === 0 ? (
                    <div
                      style={{
                        fontSize: '0.76rem',
                        color: 'var(--text-muted)',
                        textAlign: 'center',
                        paddingTop: '20px',
                      }}
                    >
                      No tasks
                    </div>
                  ) : (
                    day.dayTasks.map((t) => {
                      const statusClass = `chip-status-${t.status || 'pending'}`;
                      return (
                        <div
                          key={t.id}
                          className={`cell-task-chip ${statusClass}`}
                          style={{
                            padding: '6px 8px',
                            borderRadius: '6px',
                            fontSize: '0.78rem',
                            cursor: 'pointer',
                          }}
                          title={`${t.title} - Click to view full details`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (onViewDetail) onViewDetail(t);
                          }}
                        >
                          <strong>{t.status === 'completed' ? '✓' : '●'}</strong>
                          <span style={{ marginLeft: '4px' }}>{t.title}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 3. DAY VIEW
  const dayTasks = tasks.filter((t) => t.dueDate === selectedDateStr);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  const formattedLong = selectedDate.toLocaleDateString('en-US', options);

  return (
    <div className="calendar-main-card">
      <div id="day-view-wrap">
        <div className="daily-view-container" id="day-view-target">
          <div className="daily-date-hero">
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0 }}>{formattedLong}</h2>
              <p
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--text-muted)',
                  marginTop: '4px',
                  margin: 0,
                }}
              >
                {dayTasks.length} task(s) scheduled for this day
              </p>
            </div>
            <button type="button" className="btn-today" onClick={onAddTask}>
              + Add Task
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '10px' }}>
            {dayTasks.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '40px',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border-color)',
                }}
              >
                No tasks scheduled for this day. Click "+ Add Task" to schedule one!
              </div>
            ) : (
              dayTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  todayStr={todayStr}
                  onToggleComplete={onToggleComplete}
                  onUpdateStatus={onUpdateStatus}
                  onDelete={onDelete}
                  onViewDetail={onViewDetail}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
