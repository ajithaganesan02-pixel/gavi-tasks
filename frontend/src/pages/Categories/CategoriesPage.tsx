import React, { useState, useMemo } from 'react';
import { useTasks } from '../../context/TaskContext';
import type { CategoryItem, Task } from '../../types/task.types';
import { CategoryStatsRow } from './components/CategoryStatsRow';
import { CategoryCard } from './components/CategoryCard';
import { AddCategoryModal } from './components/AddCategoryModal';
import { TaskCard } from '../../components/tasks/TaskCard';
import { TaskDetailModal } from '../Todos/components/TaskDetailModal';
import { NotificationBanner } from '../../components/common/NotificationBanner';

export const CategoriesPage: React.FC = () => {
  const {
    categories,
    tasks,
    todayStr,
    addCategory,
    updateCategory,
    deleteCategory,
    toggleComplete,
    updateStatus,
    deleteTask,
  } = useTasks();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'most' | 'least'>('all');
  const [isFilterChipsVisible, setIsFilterChipsVisible] = useState(true);
  const [drilldownCategory, setDrilldownCategory] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<CategoryItem | null>(null);
  const [selectedDetailTask, setSelectedDetailTask] = useState<Task | null>(null);
  const [isStatsCollapsed, setIsStatsCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('gavi_categories_stats_collapsed');
    return saved !== null ? saved === 'true' : true; // Matches collapsed proposed UI
  });

  const handleToggleStats = () => {
    setIsStatsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('gavi_categories_stats_collapsed', String(next));
      return next;
    });
  };

  // Compute Task Count Map
  const taskCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    categories.forEach((c) => {
      map[c.name] = tasks.filter((t) => t.category === c.name).length;
    });
    return map;
  }, [categories, tasks]);

  // Compute Completed Count Map
  const completedCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    categories.forEach((c) => {
      map[c.name] = tasks.filter((t) => t.category === c.name && t.status === 'completed').length;
    });
    return map;
  }, [categories, tasks]);

  // Most Used Category
  const mostUsed = useMemo(() => {
    let bestName = 'Work';
    let maxCount = 0;
    categories.forEach((c) => {
      const count = taskCountMap[c.name] || 0;
      if (count > maxCount) {
        maxCount = count;
        bestName = c.name;
      }
    });
    return { name: bestName, count: maxCount };
  }, [categories, taskCountMap]);

  // Filtered & Sorted Categories
  const filteredCategories = useMemo(() => {
    let list = categories.filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q))
      );
    });

    if (filterMode === 'most') {
      list = [...list].sort((a, b) => (taskCountMap[b.name] || 0) - (taskCountMap[a.name] || 0));
    } else if (filterMode === 'least') {
      list = [...list].sort((a, b) => (taskCountMap[a.name] || 0) - (taskCountMap[b.name] || 0));
    }

    return list;
  }, [categories, searchQuery, filterMode, taskCountMap]);

  const uncategorizedCount = useMemo(() => {
    const known = new Set(categories.map((c) => c.name.trim().toLowerCase()));
    return tasks.filter((t) => !t.category || !known.has(t.category.trim().toLowerCase())).length;
  }, [categories, tasks]);

  const drilldownTasks = useMemo(() => {
    return drilldownCategory ? tasks.filter((t) => t.category === drilldownCategory) : [];
  }, [drilldownCategory, tasks]);

  const activeCat = useMemo(() => {
    return (
      categories.find((c) => c.name.toLowerCase() === (drilldownCategory || '').toLowerCase()) ||
      null
    );
  }, [categories, drilldownCategory]);

  const handleEditCategory = (cat: CategoryItem) => {
    setCategoryToEdit(cat);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setCategoryToEdit(null);
  };

  return (
    <div className="categories-page-container">
      {/* 0. Notification Permission Banner (Matching HTML 1:1) */}
      <NotificationBanner />

      {drilldownCategory && activeCat ? (
        /* 5. Category Details Drill-Down View (Full-Page In-Place View matching HTML 1:1) */
        <div
          className="category-drilldown-panel"
          id="category-drilldown-view"
          style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
        >
          <button
            type="button"
            className="btn-back-categories"
            id="btn-back-to-categories"
            onClick={() => setDrilldownCategory(null)}
            title="Back to Categories"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            <span>Back to Categories</span>
          </button>

          <div className="drilldown-header-hero">
            <div className="drilldown-left-info">
              <div
                className="cat-icon-badge"
                id="drilldown-hero-icon"
                style={{
                  width: '58px',
                  height: '58px',
                  fontSize: '1.8rem',
                  background: `${activeCat.color || '#2563eb'}20`,
                  color: activeCat.color || '#2563eb',
                  border: `1px solid ${activeCat.color || '#2563eb'}35`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 'var(--radius-lg, 16px)',
                  flexShrink: 0,
                }}
              >
                {activeCat.icon || '📁'}
              </div>
              <div>
                <h2
                  id="drilldown-hero-title"
                  style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}
                >
                  {activeCat.name}
                </h2>
                <p
                  id="drilldown-hero-desc"
                  style={{
                    fontSize: '0.88rem',
                    color: 'var(--text-muted)',
                    margin: 0,
                    marginTop: '4px',
                  }}
                >
                  {activeCat.description || `All tasks categorized under ${activeCat.name}`}
                </p>
              </div>
            </div>

            <div className="drilldown-stats-pills">
              <span className="stat-pill" id="pill-total">
                Total: {drilldownTasks.length}
              </span>
              <span className="stat-pill" style={{ color: '#10b981' }} id="pill-completed">
                Done: {drilldownTasks.filter((t) => t.status === 'completed').length}
              </span>
              <span className="stat-pill" style={{ color: '#f59e0b' }} id="pill-pending">
                Pending: {drilldownTasks.filter((t) => t.status === 'pending').length}
              </span>
              <span className="stat-pill" style={{ color: '#8b5cf6' }} id="pill-progress">
                Active: {drilldownTasks.filter((t) => t.status === 'in_progress').length}
              </span>
            </div>
          </div>

          {/* Category Tasks List */}
          <div className="category-tasks-list" id="drilldown-tasks-target">
            {drilldownTasks.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '48px',
                  color: 'var(--text-muted)',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <p style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                  No tasks found in "{activeCat.name}".
                </p>
                <p style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                  Tasks assigned to this category will automatically appear here.
                </p>
              </div>
            ) : (
              drilldownTasks.map((t) => (
                <TaskCard
                  key={t.id}
                  task={t}
                  todayStr={todayStr}
                  onToggleComplete={toggleComplete}
                  onUpdateStatus={updateStatus}
                  onDelete={deleteTask}
                  onViewDetail={setSelectedDetailTask}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        <>
          {/* 1. Categories Hero Banner Card (Approved Proposed UI) */}
          <div className="categories-hero-banner">
            <div className="cat-hero-left">
              <div className="cat-hero-text">
                <h1 className="cat-hero-title">My Categories</h1>
              </div>
            </div>

            <div className="cat-hero-right">
              {/* Collapsible Stat Cards Toggle Button */}
              <button
                type="button"
                className={`btn-toggle-stats btn-toggle-cat-stats ${isStatsCollapsed ? 'collapsed' : ''}`}
                id="btn-toggle-stats"
                onClick={handleToggleStats}
                title={isStatsCollapsed ? 'Expand Statistics (v)' : 'Collapse Statistics (^)'}
                aria-label="Toggle statistics cards"
                aria-expanded={!isStatsCollapsed}
              >
                <svg
                  className="stats-collapse-chevron"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="18 15 12 9 6 15"></polyline>
                </svg>
              </button>
            </div>
          </div>

          {/* 2. Overview Metrics Grid (4 Summary Counters - Collapsible) */}
          <CategoryStatsRow
            categoriesCount={categories.length}
            tasksCount={tasks.length}
            mostUsedName={mostUsed.name}
            mostUsedCount={mostUsed.count}
            uncategorizedCount={uncategorizedCount}
            isCollapsed={isStatsCollapsed}
          />

          {/* 3. Search & Filter Bar Row (Proposed UI) */}
          <div className="filter-controls-row category-search-bar-row">
            <div className="category-search-field-wrap">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input
                type="text"
                id="cat-search-field"
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              type="button"
              className={`btn-filter-funnel ${isFilterChipsVisible ? 'active' : ''}`}
              id="btn-toggle-filter-chips"
              onClick={() => setIsFilterChipsVisible((prev) => !prev)}
              title="Filter categories"
              aria-label="Filter categories"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
              </svg>
            </button>
          </div>

          {/* Filter Tabs Pill */}
          {isFilterChipsVisible && (
            <div className="filter-tabs-pill" id="filter-tabs-pill-row">
              {(['all', 'most', 'least'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`btn-filter-tab ${filterMode === mode ? 'active' : ''}`}
                  onClick={() => setFilterMode(mode)}
                >
                  {mode === 'all' ? 'All' : mode === 'most' ? 'Most Used' : 'Least Used'}
                </button>
              ))}
            </div>
          )}

          {/* Prominent Full-Width + Add Category Action Button (Proposed UI) */}
          <button
            type="button"
            className="btn-add-category-banner"
            onClick={() => setIsAddModalOpen(true)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            <span>Add Category</span>
          </button>

          {/* 4. Category Cards Grid View (Main View) */}
          <div className="categories-grid-container" id="category-cards-target">
            {filteredCategories.map((cat) => (
              <CategoryCard
                key={cat.name}
                category={cat}
                taskCount={taskCountMap[cat.name] || 0}
                completedCount={completedCountMap[cat.name] || 0}
                onClick={() => setDrilldownCategory(cat.name)}
                onEdit={handleEditCategory}
                onDelete={deleteCategory}
              />
            ))}
          </div>
        </>
      )}

      {/* Add / Edit Category Modal */}
      <AddCategoryModal
        isOpen={isAddModalOpen}
        categoryToEdit={categoryToEdit}
        onClose={handleCloseAddModal}
        onSubmit={addCategory}
        onUpdate={updateCategory}
      />

      {/* Task Details Modal Dialog */}
      <TaskDetailModal
        task={selectedDetailTask}
        isOpen={!!selectedDetailTask}
        onClose={() => setSelectedDetailTask(null)}
      />
    </div>
  );
};
