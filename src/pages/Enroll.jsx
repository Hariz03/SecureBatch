import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, ImagePlus, Trash2, UploadCloud, UserRoundPlus } from 'lucide-react';
import { toast } from 'sonner';
import { departmentOptions } from '../services/api';

const createCapturePreview = (name, studentId) => {
  const label = name || 'New Student';
  const badge = studentId || 'Pending ID';

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="520" height="360" viewBox="0 0 520 360">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0f766e" />
          <stop offset="100%" stop-color="#fb923c" />
        </linearGradient>
      </defs>
      <rect width="520" height="360" fill="url(#bg)" rx="28" />
      <rect x="36" y="36" width="448" height="288" rx="24" fill="rgba(2, 6, 23, 0.28)" stroke="rgba(255,255,255,0.22)" />
      <circle cx="260" cy="148" r="58" fill="rgba(255,255,255,0.18)" />
      <rect x="178" y="214" width="164" height="50" rx="25" fill="rgba(255,255,255,0.18)" />
      <text x="50%" y="312" text-anchor="middle" font-family="Arial" font-size="24" fill="white">${label}</text>
      <text x="50%" y="336" text-anchor="middle" font-family="Arial" font-size="15" fill="rgba(255,255,255,0.88)">${badge}</text>
    </svg>
  `)}`;
};

export default function Enroll({ onSaveStudent }) {
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    department: departmentOptions[0],
  });
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleUpload = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) {
      return;
    }

    const nextImages = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name: file.name,
      url: URL.createObjectURL(file),
      source: 'upload',
    }));

    setImages((current) => [...current, ...nextImages]);
    toast.success(`${files.length} image${files.length > 1 ? 's' : ''} added to the enrollment set.`);
  };

  const handleCapture = () => {
    const preview = {
      id: `capture-${Date.now()}`,
      name: `Webcam Capture ${images.length + 1}`,
      url: createCapturePreview(form.name, form.studentId),
      source: 'capture',
    };

    setImages((current) => [preview, ...current]);
    toast.success('Mock webcam capture added.');
  };

  const handleRemove = (image) => {
    if (image.source === 'upload') {
      URL.revokeObjectURL(image.url);
    }

    setImages((current) => current.filter((item) => item.id !== image.id));
  };

  const resetForm = () => {
    images.forEach((image) => {
      if (image.source === 'upload') {
        URL.revokeObjectURL(image.url);
      }
    });

    setImages([]);
    setForm({
      name: '',
      studentId: '',
      department: departmentOptions[0],
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.studentId.trim() || !form.department) {
      toast.error('Please complete the student details before saving.');
      return;
    }

    if (!images.length) {
      toast.error('Add at least one uploaded image or webcam capture.');
      return;
    }

    try {
      setSaving(true);
      await onSaveStudent({
        ...form,
        section: 'Pending Assignment',
        images: images.map((image) => image.url),
      });
      toast.success(`${form.name} has been enrolled successfully.`);
      resetForm();
    } catch (error) {
      toast.error(error.message || 'Unable to save the student right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">Student Enrollment</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">Register a new student profile</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
          Prepare identity data, upload multiple face samples, and simulate a webcam capture so the recognition backend
          has a clean enrollment record to work from.
        </p>
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <motion.form
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          onSubmit={handleSubmit}
          className="rounded-[32px] border border-slate-200/70 bg-white/80 p-7 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-300">
              <UserRoundPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Enrollment Form</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Capture the details required by the recognition pipeline.</p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Name</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Student full name"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Student ID</span>
              <input
                name="studentId"
                value={form.studentId}
                onChange={handleChange}
                placeholder="CSE24045"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Department</span>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                {departmentOptions.map((department) => (
                  <option key={department} value={department} className="text-slate-900">
                    {department}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-7 w-full rounded-2xl bg-gradient-to-r from-teal-500 to-orange-300 px-5 py-3.5 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? 'Saving student...' : 'Save Student'}
          </button>
        </motion.form>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="rounded-[32px] border border-slate-200/70 bg-white/80 p-7 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="cursor-pointer rounded-[28px] border border-dashed border-slate-300 bg-slate-50 p-6 transition hover:border-teal-400 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-300">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Upload multiple images</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Add clear face samples from different angles for better matching accuracy.
                  </p>
                </div>
              </div>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleUpload} />
            </label>

            <button
              type="button"
              onClick={handleCapture}
              className="rounded-[28px] border border-slate-200 bg-white p-6 text-left transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-400/10 text-orange-600 dark:text-orange-300">
                  <Camera className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Webcam capture placeholder</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    Simulate a snapshot from the enrollment camera to preview the workflow.
                  </p>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-6 rounded-[28px] border border-slate-200/70 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center gap-3">
              <ImagePlus className="h-5 w-5 text-teal-600 dark:text-teal-300" />
              <div>
                <p className="font-semibold text-slate-900 dark:text-white">Image preview grid</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{images.length} sample(s) ready for enrollment</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {images.length ? (
                images.map((image) => (
                  <div key={image.id} className="overflow-hidden rounded-[24px] border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-950/50">
                    <img src={image.url} alt={image.name} className="h-40 w-full object-cover" />
                    <div className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{image.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{image.source === 'upload' ? 'Uploaded file' : 'Mock capture'}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemove(image)}
                        className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:border-rose-300 hover:text-rose-500 dark:border-white/10 dark:text-slate-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full rounded-[24px] border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-slate-950/50 dark:text-slate-400">
                  No images yet. Upload files or add a mock webcam capture to populate the preview grid.
                </div>
              )}
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
