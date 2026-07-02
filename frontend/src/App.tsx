import { useCallback, useEffect, useState } from 'react';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { ProjectPage } from './pages/ProjectPage';
import { RegisterPage } from './pages/RegisterPage';
import { TaskDetailPage } from './pages/TaskDetailPage';

function normalizePath(pathname: string) {
  if (pathname === '/') {
    return pathname;
  }

  return pathname.replace(/\/$/, '');
}

export default function App() {
  const { loading, isAuthenticated } = useAuth();
  const [path, setPath] = useState(() => normalizePath(window.location.pathname));

  const navigate = useCallback((nextPath: string) => {
    const normalizedPath = normalizePath(nextPath);

    if (window.location.pathname !== normalizedPath) {
      window.history.pushState(null, '', normalizedPath);
    }

    setPath(normalizedPath);
  }, []);

  useEffect(() => {
    function handlePopState() {
      setPath(normalizePath(window.location.pathname));
    }

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (path === '/' || (isAuthenticated && (path === '/login' || path === '/register'))) {
      navigate(isAuthenticated ? '/dashboard' : '/login');
    }
  }, [isAuthenticated, loading, navigate, path]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-6 text-slate-950">
        <p className="text-sm font-medium text-slate-600">Carregando sessão...</p>
      </main>
    );
  }

  if (path === '/register') {
    return <RegisterPage onNavigate={navigate} />;
  }

  if (path === '/dashboard') {
    return (
      <ProtectedRoute onRedirect={navigate}>
        <DashboardPage onNavigate={navigate} />
      </ProtectedRoute>
    );
  }

  if (path.startsWith('/projects/') && path.includes('/tasks/')) {
    const [, , projectId, , taskId] = path.split('/');

    return (
      <ProtectedRoute onRedirect={navigate}>
        <TaskDetailPage projectId={projectId} taskId={taskId} onNavigate={navigate} />
      </ProtectedRoute>
    );
  }

  if (path.startsWith('/projects/')) {
    const projectId = path.split('/')[2];

    return (
      <ProtectedRoute onRedirect={navigate}>
        <ProjectPage projectId={projectId} onNavigate={navigate} />
      </ProtectedRoute>
    );
  }

  return <LoginPage onNavigate={navigate} />;
}
