import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';

import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { TaskProvider, useTasks } from './context/TaskContext';
import { AppLayout } from './components/layout/AppLayout';
import type { NavTab } from './components/layout/Sidebar';

import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { TodosPage } from './pages/Todos/TodosPage';
import { CategoriesPage } from './pages/Categories/CategoriesPage';
import { CalendarPage } from './pages/Calendar/CalendarPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { HelpPage } from './pages/Help/HelpPage';
import { LandingPage } from './pages/Landing/LandingPage';

import './styles/tokens.css';
import './styles/app.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function AppRouterContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { searchQuery, setSearchQuery } = useTasks();

  // Determine current active tab from pathname
  const currentPath = location.pathname.replace('/', '').toLowerCase();
  const validTabs: NavTab[] = [
    'dashboard',
    'todos',
    'categories',
    'calendar',
    'settings',
    'help',
    'landing',
  ];
  const currentTab: NavTab = validTabs.includes(currentPath as NavTab)
    ? (currentPath as NavTab)
    : 'dashboard';

  const handleSelectTab = (tab: NavTab) => {
    if (tab === 'landing') {
      navigate('/landing');
    } else {
      navigate(`/${tab}`);
    }
  };

  return (
    <Routes>
      {/* Landing Page */}
      <Route
        path="/landing"
        element={<LandingPage onEnterDashboard={(tab = 'dashboard') => handleSelectTab(tab)} />}
      />

      {/* Main App Workspace */}
      <Route
        path="/*"
        element={
          <AppLayout
            currentTab={currentTab}
            onSelectTab={handleSelectTab}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          >
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={<DashboardPage onNavigateTab={handleSelectTab} />}
              />
              <Route path="/todos" element={<TodosPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/help" element={<HelpPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </AppLayout>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TaskProvider>
            <BrowserRouter>
              <AppRouterContent />
            </BrowserRouter>
          </TaskProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
