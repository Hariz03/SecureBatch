import { Navigate, Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function ProtectedLayout({
  isAuthenticated,
  faculty,
  darkMode,
  onToggleDarkMode,
  onLogout,
  sidebarOpen,
  onOpenSidebar,
  onCloseSidebar,
  currentSession,
}) {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-transparent px-4 py-4 text-slate-900 dark:text-slate-100 md:px-6 lg:px-7">
      <div className="mx-auto flex max-w-[1700px] gap-6">
        <Sidebar isOpen={sidebarOpen} onClose={onCloseSidebar} onLogout={onLogout} />

        <div className="min-w-0 flex-1">
          <Topbar
            faculty={faculty}
            darkMode={darkMode}
            onToggleDarkMode={onToggleDarkMode}
            onOpenSidebar={onOpenSidebar}
            currentSession={currentSession}
          />

          <main className="pb-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
