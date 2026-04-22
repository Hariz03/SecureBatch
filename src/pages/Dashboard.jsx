import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  CirclePause,
  Fingerprint,
  PlayCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import StatsCard from '../components/StatsCard';
import VideoFeed from '../components/VideoFeed';
import { getLiveDetections } from '../services/api';

const todayKey = () => new Date().toISOString().split('T')[0];

function LoadingBlock({ className }) {
  return (
    <div
      className={`overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-soft dark:border-white/10 dark:bg-slate-900/70 ${className}`}
    >
      <div className="animate-pulse space-y-4">
        <div className="h-5 w-32 rounded-full bg-slate-200 dark:bg-white/10" />
        <div className="h-48 rounded-[24px] bg-slate-200 dark:bg-white/10" />
        <div className="grid gap-3 md:grid-cols-2">
          <div className="h-14 rounded-2xl bg-slate-200 dark:bg-white/10" />
          <div className="h-14 rounded-2xl bg-slate-200 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard({
  students,
  records,
  settings,
  currentSession,
  onStartSession,
  onEndSession,
  onMarkAttendance,
}) {
  const [detections, setDetections] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [freshIds, setFreshIds] = useState([]);
  const previousIds = useRef(new Set());

  useEffect(() => {
    let cancelled = false;
    let intervalId;

    const loadDetections = async () => {
      const nextDetections = await getLiveDetections();

      if (!cancelled) {
        setDetections(nextDetections);
        setLoadingFeed(false);
      }
    };

    if (currentSession?.active) {
      setLoadingFeed(true);
      loadDetections();
      intervalId = window.setInterval(loadDetections, 3200);
    } else {
      setDetections([]);
      setLoadingFeed(false);
      previousIds.current = new Set();
    }

    return () => {
      cancelled = true;
      if (intervalId) {
        window.clearInterval(intervalId);
      }
    };
  }, [currentSession?.active]);

  useEffect(() => {
    const nextIds = new Set(detections.map((item) => item.id));
    const newDetections = detections.filter((item) => !previousIds.current.has(item.id));

    if (newDetections.length > 0) {
      setFreshIds(newDetections.map((item) => item.id));

      if (settings.notifications) {
        newDetections.forEach((item) => {
          toast.success(`${item.name} detected`, {
            description: `${item.id} • Confidence ${item.confidence}%`,
          });
        });
      }

      if (settings.autoAttendance && currentSession?.active) {
        newDetections.forEach((item) => {
          onMarkAttendance(item, 'auto', item.confidence);
        });
      }

      const clearFresh = window.setTimeout(() => {
        setFreshIds([]);
      }, 2200);

      previousIds.current = nextIds;
      return () => window.clearTimeout(clearFresh);
    }

    previousIds.current = nextIds;
    return undefined;
  }, [detections, currentSession?.active, onMarkAttendance, settings.autoAttendance, settings.notifications]);

  const todayRecords = records.filter((record) => record.date === todayKey() && record.status === 'Present');
  const presentCount = new Set(todayRecords.map((record) => record.studentId)).size;
  const absentCount = Math.max(students.length - presentCount, 0);
  const accuracyBase = detections.length
    ? detections.reduce((sum, item) => sum + item.confidence, 0) / detections.length
    : todayRecords.length
      ? todayRecords.reduce((sum, item) => sum + (item.confidence || 0), 0) / todayRecords.length
      : 93.4;
  const accuracy = accuracyBase.toFixed(1);

  const handleQuickStart = async () => {
    const session = await onStartSession();
    toast.success(`Attendance started for ${session.subject} (${session.section})`);
  };

  const handleEndSession = async () => {
    const closedSession = await onEndSession();

    if (closedSession) {
      toast.success('Attendance session ended.');
    }
  };

  const handleManualMark = async () => {
    const target = detections[0] || students[0];

    if (!target) {
      toast.error('No student data available to mark manually.');
      return;
    }

    const result = await onMarkAttendance(target, 'manual', target.confidence || 95);

    if (result.skipped) {
      toast.message(`${target.name} is already marked present today.`);
      return;
    }

    toast.success(`Manual attendance added for ${target.name}.`);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">
            Live Dashboard
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
            AI-powered classroom monitoring
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Watch live detections, verify attendance in real time, and supervise the face recognition pipeline from one
            responsive dashboard.
          </p>
        </div>

        <div className="rounded-[28px] border border-slate-200/70 bg-white/80 px-5 py-4 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/70">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            {currentSession?.active ? currentSession.subject : 'No active session'}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {currentSession?.active
              ? `${currentSession.section} • ${currentSession.period}`
              : 'Use Start Session to begin attendance capture.'}
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Students"
          value={students.length}
          icon={Users}
          accent="linear-gradient(135deg, #2dd4bf, #99f6e4)"
          caption="Active roster across tracked sections"
          delay={0}
        />
        <StatsCard
          title="Present"
          value={presentCount}
          icon={Activity}
          accent="linear-gradient(135deg, #34d399, #86efac)"
          caption="Unique students marked present today"
          delay={0.06}
        />
        <StatsCard
          title="Absent"
          value={absentCount}
          icon={CirclePause}
          accent="linear-gradient(135deg, #fb923c, #fdba74)"
          caption="Students still missing from today’s log"
          delay={0.12}
        />
        <StatsCard
          title="Detection Accuracy"
          value={`${accuracy}%`}
          icon={ShieldCheck}
          accent="linear-gradient(135deg, #60a5fa, #93c5fd)"
          caption="Average confidence from the live feed"
          delay={0.18}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_0.9fr]">
        <div className="space-y-6">
          {loadingFeed ? (
            <LoadingBlock />
          ) : (
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
              <VideoFeed detections={detections} currentSession={currentSession} settings={settings} />
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="rounded-[30px] border border-slate-200/70 bg-white/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">
                  Controls
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
                  Attendance session actions
                </h2>
              </div>
              <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300">
                Auto attendance {settings.autoAttendance ? 'enabled' : 'disabled'}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <button
                type="button"
                onClick={handleQuickStart}
                disabled={currentSession?.active}
                className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-400 px-4 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
              >
                <PlayCircle className="h-4 w-4" />
                Start Attendance
              </button>
              <button
                type="button"
                onClick={handleEndSession}
                disabled={!currentSession?.active}
                className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
              >
                <CirclePause className="h-4 w-4" />
                End Session
              </button>
              <button
                type="button"
                onClick={handleManualMark}
                className="flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 font-semibold text-orange-700 transition hover:-translate-y-0.5 hover:shadow-md dark:border-orange-400/20 dark:bg-orange-400/10 dark:text-orange-200"
              >
                <Fingerprint className="h-4 w-4" />
                Manual Mark
              </button>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="rounded-[30px] border border-slate-200/70 bg-white/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="mb-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">
              Live Detected Students
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
              Real-time recognition feed
            </h2>
          </div>

          <div className="space-y-3">
            {loadingFeed ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse rounded-[24px] border border-slate-200/70 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5"
                >
                  <div className="h-4 w-36 rounded-full bg-slate-200 dark:bg-white/10" />
                  <div className="mt-4 h-3 w-24 rounded-full bg-slate-200 dark:bg-white/10" />
                </div>
              ))
            ) : detections.length ? (
              detections.map((student, index) => (
                <motion.div
                  key={student.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.05 }}
                  className={`rounded-[24px] border p-4 transition ${
                    freshIds.includes(student.id)
                      ? 'border-emerald-300 bg-emerald-50 shadow-lg dark:border-emerald-400/30 dark:bg-emerald-500/10'
                      : 'border-slate-200/70 bg-slate-50 dark:border-white/10 dark:bg-white/5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{student.name}</p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{student.id}</p>
                    </div>
                    <div className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-slate-900">
                      {student.confidence}%
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                    <span>{student.timeDetected}</span>
                    <span>{student.section}</span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="rounded-[24px] border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-400">
                Start a session to see live student detections.
              </div>
            )}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
