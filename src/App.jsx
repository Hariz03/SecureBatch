import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import ProtectedLayout from './components/ProtectedLayout';
import Dashboard from './pages/Dashboard';
import Enroll from './pages/Enroll';
import Login from './pages/Login';
import Records from './pages/Records';
import Settings from './pages/Settings';
import StartSession from './pages/StartSession';
import {
  endSession,
  facultyProfile,
  getCurrentSession,
  getRecords,
  getSettings,
  getStudents,
  login,
  markAttendance,
  saveSettings,
  saveStudent,
  startSession,
} from './services/api';

const TOKEN_KEY = 'smart-attendance-token';
const FACULTY_KEY = 'smart-attendance-faculty';
const THEME_KEY = 'smart-attendance-theme';

const defaultSettings = {
  camera: 'Classroom North - Cam 02',
  detectionSensitivity: 72,
  confidenceThreshold: 88,
  autoAttendance: true,
  notifications: true,
};

const defaultQuickSession = {
  subject: 'Computer Vision',
  section: 'CSE-A',
  period: '10:00 - 10:50',
};

function BootScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-md rounded-[32px] border border-white/20 bg-slate-950/90 p-8 text-center text-white shadow-soft backdrop-blur-xl">
        <div className="mx-auto mb-5 h-16 w-16 rounded-3xl bg-gradient-to-br from-teal-400 to-orange-300 p-[3px]">
          <div className="flex h-full w-full animate-pulse items-center justify-center rounded-[22px] bg-slate-950 text-sm font-bold uppercase tracking-[0.26em]">
            AI
          </div>
        </div>
        <h1 className="font-display text-3xl font-bold">Loading command center</h1>
        <p className="mt-3 text-sm leading-6 text-slate-300">
          Syncing students, attendance records, session state, and detector settings.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [faculty, setFaculty] = useState(() => {
    try {
      const savedFaculty = window.localStorage.getItem(FACULTY_KEY);
      return savedFaculty ? JSON.parse(savedFaculty) : null;
    } catch {
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(window.localStorage.getItem(TOKEN_KEY)));
  const [darkMode, setDarkMode] = useState(() => window.localStorage.getItem(THEME_KEY) === 'dark');
  const [booting, setBooting] = useState(() => Boolean(window.localStorage.getItem(TOKEN_KEY)));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [currentSession, setCurrentSession] = useState(null);

  const hydrateData = async () => {
    setBooting(true);

    try {
      const [studentsData, recordsData, settingsData, sessionData] = await Promise.all([
        getStudents(),
        getRecords(),
        getSettings(),
        getCurrentSession(),
      ]);

      setStudents(studentsData);
      setRecords(recordsData);
      setSettings(settingsData);
      setCurrentSession(sessionData);
    } finally {
      setBooting(false);
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    window.localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (window.localStorage.getItem(TOKEN_KEY)) {
      hydrateData();
    }
  }, []);

  const handleLogin = async (credentials) => {
    const response = await login(credentials);

    setFaculty(response.faculty || facultyProfile);
    setIsAuthenticated(true);
    window.localStorage.setItem(TOKEN_KEY, response.token);
    window.localStorage.setItem(FACULTY_KEY, JSON.stringify(response.faculty || facultyProfile));
    await hydrateData();

    return response;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setFaculty(null);
    setStudents([]);
    setRecords([]);
    setSettings(defaultSettings);
    setCurrentSession(null);
    setSidebarOpen(false);
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(FACULTY_KEY);
  };

  const handleStartSession = async (payload = defaultQuickSession) => {
    const session = await startSession(payload);
    setCurrentSession(session);
    return session;
  };

  const handleEndSession = async () => {
    const closedSession = await endSession();
    setCurrentSession(null);
    return closedSession;
  };

  const handleSaveStudent = async (payload) => {
    const savedStudent = await saveStudent(payload);
    setStudents((current) => [savedStudent, ...current]);
    return savedStudent;
  };

  const handleSaveSettings = async (payload) => {
    const savedConfig = await saveSettings(payload);
    setSettings(savedConfig);
    return savedConfig;
  };

  const handleMarkAttendance = async (student, source = 'manual', confidence = 94) => {
    const studentId = student.id || student.studentId;
    const studentName = student.name || student.studentName;
    const today = new Date().toISOString().split('T')[0];

    const alreadyMarked = records.some(
      (record) => record.studentId === studentId && record.date === today && record.status === 'Present'
    );

    if (alreadyMarked) {
      return { skipped: true };
    }

    const nextRecord = await markAttendance({
      student: {
        id: studentId,
        name: studentName,
        section: student.section || currentSession?.section || 'CSE-A',
      },
      confidence,
      session: currentSession,
    });

    setRecords((current) => [nextRecord, ...current]);
    return { saved: true, record: nextRecord, source };
  };

  if (booting && isAuthenticated) {
    return (
      <>
        <BootScreen />
        <Toaster theme={darkMode ? 'dark' : 'light'} richColors position="top-right" />
      </>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} isAuthenticated={isAuthenticated} />} />

        <Route
          path="/"
          element={
            <ProtectedLayout
              isAuthenticated={isAuthenticated}
              faculty={faculty}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((current) => !current)}
              onLogout={handleLogout}
              sidebarOpen={sidebarOpen}
              onOpenSidebar={() => setSidebarOpen(true)}
              onCloseSidebar={() => setSidebarOpen(false)}
              currentSession={currentSession}
            />
          }
        >
          <Route
            index
            element={
              <Dashboard
                students={students}
                records={records}
                settings={settings}
                currentSession={currentSession}
                onStartSession={handleStartSession}
                onEndSession={handleEndSession}
                onMarkAttendance={handleMarkAttendance}
              />
            }
          />
          <Route
            path="start-session"
            element={<StartSession onStartSession={handleStartSession} currentSession={currentSession} />}
          />
          <Route path="enroll" element={<Enroll onSaveStudent={handleSaveStudent} />} />
          <Route path="records" element={<Records records={records} />} />
          <Route path="settings" element={<Settings settings={settings} onSaveSettings={handleSaveSettings} />} />
        </Route>

        <Route path="*" element={<Navigate to={isAuthenticated ? '/' : '/login'} replace />} />
      </Routes>

      <Toaster theme={darkMode ? 'dark' : 'light'} richColors position="top-right" />
    </>
  );
}
