import { useEffect, useState } from 'react';
import { Menu, MoonStar, SunMedium } from 'lucide-react';

const formatHeaderDate = (value) =>
  value.toLocaleString([], {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

export default function Topbar({ faculty, darkMode, onToggleDarkMode, onOpenSidebar, currentSession }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-20 mb-6 flex flex-col gap-4 rounded-[28px] border border-slate-200/70 bg-white/75 px-5 py-4 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="rounded-2xl border border-slate-200 bg-white p-3 text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-white/5 lg:hidden"
          onClick={onOpenSidebar}
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">
            Command Center
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Smart Attendance System
          </h2>
        </div>
      </div>

      <div className="flex flex-col gap-3 md:items-end">
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
            {formatHeaderDate(now)}
          </div>

          {currentSession?.active ? (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              {currentSession.subject} • {currentSession.section}
            </div>
          ) : null}

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="rounded-2xl border border-slate-200/80 bg-white p-3 text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md dark:border-white/10 dark:bg-slate-950 dark:text-slate-100 dark:hover:bg-slate-900"
          >
            {darkMode ? <SunMedium className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
          </button>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{faculty?.name}</p>
          <p className="text-sm text-slate-500 dark:text-slate-400">{faculty?.role}</p>
        </div>
      </div>
    </header>
  );
}
