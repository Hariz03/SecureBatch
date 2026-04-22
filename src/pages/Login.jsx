import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LockKeyhole, Mail, ScanFace } from 'lucide-react';
import { toast } from 'sonner';

export default function Login({ onLogin, isAuthenticated }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: 'faculty@smartattendance.edu',
    password: 'admin123',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = 'Faculty email is required.';
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (form.password.trim().length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    try {
      setSubmitting(true);
      await onLogin(form);
      toast.success('Login successful. Dashboard is ready.');
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Unable to sign in right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  return (
    <div className="min-h-screen overflow-hidden px-4 py-6 md:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-7xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.section
          initial={{ opacity: 0, x: -28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[36px] border border-white/20 bg-slate-950 px-7 py-8 text-white shadow-soft md:px-10 md:py-10"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.28),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(251,146,60,0.28),_transparent_24%),linear-gradient(135deg,_#020617_0%,_#0f172a_48%,_#052e2b_100%)]" />
          <div className="absolute -left-10 top-20 h-48 w-48 rounded-full bg-teal-300/20 blur-3xl" />
          <div className="absolute bottom-10 right-0 h-72 w-72 rounded-full bg-orange-400/20 blur-3xl" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-10">
            <div>
              <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-md">
                <ScanFace className="h-7 w-7 text-teal-300" />
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.32em] text-teal-200">Vision Attendance Suite</p>
              <h1 className="mt-5 max-w-xl font-display text-4xl font-bold leading-tight md:text-6xl">
                Modern attendance ops for AI-enabled classrooms.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                Monitor live face detection streams, auto-mark attendance, and manage student enrollment from one
                responsive faculty dashboard.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {[
                ['Real-time CCTV stream', 'YOLO-style overlays with confidence labels'],
                ['Fast faculty workflow', 'One-click session launch, manual mark, and export'],
                ['Enrollment ready', 'Upload image sets and mock webcam captures'],
              ].map(([title, body]) => (
                <div key={title} className="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur-md">
                  <p className="font-semibold text-white">{title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, x: 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="flex items-center justify-center"
        >
          <div className="w-full max-w-xl rounded-[36px] border border-slate-200/80 bg-white/80 p-8 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80 md:p-10">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-teal-600 dark:text-teal-300">
                Faculty Login
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
                Access the command dashboard
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Demo credentials are prefilled for convenience. Use password <span className="font-semibold">admin123</span>.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Email</label>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                    placeholder="faculty@smartattendance.edu"
                  />
                </div>
                {errors.email ? <p className="mt-2 text-sm text-rose-500">{errors.email}</p> : null}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Password</label>
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5">
                  <LockKeyhole className="h-4 w-4 text-slate-400" />
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-white"
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    className="text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password ? <p className="mt-2 text-sm text-rose-500">{errors.password}</p> : null}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-gradient-to-r from-teal-500 via-teal-400 to-orange-300 px-5 py-3.5 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? 'Signing in...' : 'Login'}
              </button>
            </form>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
