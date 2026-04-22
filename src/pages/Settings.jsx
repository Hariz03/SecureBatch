import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BellRing, Camera, Save, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import { cameraOptions } from '../services/api';

function Toggle({ label, description, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between rounded-[24px] border border-slate-200/70 bg-white px-4 py-4 text-left transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-slate-950/50"
    >
      <div>
        <p className="font-semibold text-slate-900 dark:text-white">{label}</p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <span
        className={`relative inline-flex h-7 w-14 items-center rounded-full transition ${
          checked ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
            checked ? 'translate-x-8' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}

export default function Settings({ settings, onSaveSettings }) {
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      await onSaveSettings(form);
      toast.success('Settings saved successfully.');
    } catch (error) {
      toast.error(error.message || 'Unable to save settings right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <motion.form
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        onSubmit={handleSubmit}
        className="rounded-[32px] border border-slate-200/70 bg-white/80 p-7 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">System Settings</p>
        <h1 className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">
          Tune the recognition pipeline
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Adjust the camera source, detection sensitivity, and confidence threshold before running the next live
          attendance session.
        </p>

        <div className="mt-8 space-y-6">
          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              <Camera className="h-4 w-4" />
              Camera Selection
            </span>
            <select
              value={form.camera}
              onChange={(event) => updateField('camera', event.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
            >
              {cameraOptions.map((camera) => (
                <option key={camera} value={camera} className="text-slate-900">
                  {camera}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-[28px] border border-slate-200/70 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Detection sensitivity</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Controls how aggressively the feed scans for faces.</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-900 dark:bg-slate-950 dark:text-white">
                {form.detectionSensitivity}%
              </span>
            </div>
            <input
              type="range"
              min="40"
              max="100"
              value={form.detectionSensitivity}
              onChange={(event) => updateField('detectionSensitivity', Number(event.target.value))}
              className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-teal-500 dark:bg-white/10"
            />
          </div>

          <div className="rounded-[28px] border border-slate-200/70 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Confidence threshold</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Minimum model confidence required before marking attendance.</p>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-slate-900 dark:bg-slate-950 dark:text-white">
                {form.confidenceThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="60"
              max="100"
              value={form.confidenceThreshold}
              onChange={(event) => updateField('confidenceThreshold', Number(event.target.value))}
              className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-orange-400 dark:bg-white/10"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Toggle
              label="Auto attendance"
              description="Mark students as present the moment a fresh detection passes threshold."
              checked={form.autoAttendance}
              onChange={(value) => updateField('autoAttendance', value)}
            />
            <Toggle
              label="Notifications"
              description="Show real-time toasts when new faces are detected on the stream."
              checked={form.notifications}
              onChange={(value) => updateField('notifications', value)}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-8 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-500 to-orange-300 px-5 py-3.5 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </motion.form>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08 }}
        className="rounded-[32px] border border-slate-200/70 bg-white/80 p-7 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-300">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Live config summary</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">A quick glance at how the detector is currently configured.</p>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          <div className="rounded-[28px] border border-slate-200/70 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">Selected Camera</p>
            <p className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">{form.camera}</p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[28px] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-950/50">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Sensitivity</p>
              <p className="mt-3 font-display text-4xl font-bold text-slate-900 dark:text-white">{form.detectionSensitivity}%</p>
            </div>
            <div className="rounded-[28px] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-950/50">
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Threshold</p>
              <p className="mt-3 font-display text-4xl font-bold text-slate-900 dark:text-white">{form.confidenceThreshold}%</p>
            </div>
          </div>

          <div className="rounded-[28px] border border-slate-200/70 bg-white p-5 dark:border-white/10 dark:bg-slate-950/50">
            <div className="flex items-center gap-3">
              <BellRing className="h-5 w-5 text-orange-500 dark:text-orange-300" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">
                  Alerts are {form.notifications ? 'enabled' : 'muted'}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Auto attendance is {form.autoAttendance ? 'currently active' : 'paused'} for new detections.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
