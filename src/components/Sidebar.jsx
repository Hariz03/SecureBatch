import { NavLink } from 'react-router-dom';
import {
  Activity,
  Camera,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ScanFace,
  Settings,
  UserPlus,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/start-session', label: 'Start Session', icon: Activity },
  { to: '/enroll', label: 'Enroll Student', icon: UserPlus },
  { to: '/records', label: 'Attendance Records', icon: ClipboardList },
  { to: '/settings', label: 'Settings', icon: Settings },
];

function SidebarContent({ onLogout, onClose }) {
  return (
    <div className="flex h-full flex-col gap-8 rounded-[28px] border border-white/10 bg-slate-950/80 px-5 py-6 text-slate-100 shadow-soft backdrop-blur-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 to-orange-400 text-slate-950 shadow-lg">
            <ScanFace className="h-6 w-6" />
          </div>
          <h1 className="font-display text-xl font-bold tracking-tight">Smart Attendance</h1>
          <p className="mt-1 text-sm text-slate-400">YOLO-powered face recognition control room</p>
        </div>
        <button
          type="button"
          className="rounded-full border border-white/10 p-2 text-slate-300 transition hover:border-white/20 hover:bg-white/10 lg:hidden"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-400/15 text-teal-300">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Detection Engine</p>
            <p className="text-xs text-slate-400">OpenCV + YOLO stream online</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                  ? 'bg-gradient-to-r from-teal-400 to-orange-300 text-slate-950 shadow-lg'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={onLogout}
        className="flex items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-rose-500/15 hover:text-rose-200"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </div>
  );
}

export default function Sidebar({ isOpen, onClose, onLogout }) {
  return (
    <>
      <div className="hidden lg:block lg:w-80 lg:shrink-0">
        <SidebarContent onClose={onClose} onLogout={onLogout} />
      </div>

      <div
        className={`fixed inset-0 z-40 bg-slate-950/60 px-4 py-4 backdrop-blur-sm transition lg:hidden ${
          isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div
          className={`h-full max-w-xs transition duration-300 ${
            isOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <SidebarContent onClose={onClose} onLogout={onLogout} />
        </div>
      </div>
    </>
  );
}
