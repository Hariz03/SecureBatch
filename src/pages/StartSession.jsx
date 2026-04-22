import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, GraduationCap, Layers3 } from 'lucide-react';
import { toast } from 'sonner';
import { periodOptions, sectionOptions, subjectOptions } from '../services/api';

export default function StartSession({ onStartSession, currentSession }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    subject: subjectOptions[0],
    section: sectionOptions[0],
    period: periodOptions[1],
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.subject || !form.section || !form.period) {
      toast.error('Please select subject, section, and period.');
      return;
    }

    try {
      setSubmitting(true);
      await onStartSession(form);
      toast.success(`Session started for ${form.subject} in ${form.section}.`);
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Unable to start the session right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-[32px] border border-slate-200/70 bg-white/80 p-7 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">Start Session</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
          Configure the next attendance run
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Choose the class context before opening the live camera pipeline. The dashboard will immediately switch into
          active attendance mode after launch.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 md:grid-cols-3">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Subject</span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                <GraduationCap className="h-4 w-4 text-slate-400" />
                <select
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-white"
                >
                  {subjectOptions.map((subject) => (
                    <option key={subject} value={subject} className="text-slate-900">
                      {subject}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Section</span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                <Layers3 className="h-4 w-4 text-slate-400" />
                <select
                  name="section"
                  value={form.section}
                  onChange={handleChange}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-white"
                >
                  {sectionOptions.map((section) => (
                    <option key={section} value={section} className="text-slate-900">
                      {section}
                    </option>
                  ))}
                </select>
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Period / Time</span>
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                <CalendarClock className="h-4 w-4 text-slate-400" />
                <select
                  name="period"
                  value={form.period}
                  onChange={handleChange}
                  className="w-full bg-transparent text-sm text-slate-900 outline-none dark:text-white"
                >
                  {periodOptions.map((period) => (
                    <option key={period} value={period} className="text-slate-900">
                      {period}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-2xl bg-gradient-to-r from-teal-500 to-orange-300 px-5 py-3.5 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Starting session...' : 'Start Session'}
          </button>
        </form>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="rounded-[32px] border border-slate-200/70 bg-white/80 p-7 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">Session Snapshot</p>
        <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">Current room status</h2>

        <div className="mt-6 space-y-4">
          <div className="rounded-[28px] border border-slate-200/70 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {currentSession?.active ? currentSession.subject : 'No active session'}
            </p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {currentSession?.active
                ? `${currentSession.section} • ${currentSession.period}`
                : 'The live feed is idle and ready for a new launch.'}
            </p>
          </div>

          {[
            ['Detection ready', 'Live camera placeholders, bounding boxes, and auto attendance are prepared.'],
            ['Responsive shell', 'Faculty can launch from desktop or mobile with the same navigation flow.'],
            ['Backend aligned', 'Session data is structured to plug into OpenCV and YOLO detection services.'],
          ].map(([title, body]) => (
            <div key={title} className="rounded-[28px] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-950/50">
              <p className="font-semibold text-slate-900 dark:text-white">{title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{body}</p>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
