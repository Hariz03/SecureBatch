import { motion } from 'framer-motion';

export default function StatsCard({ title, value, icon: Icon, accent, caption, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="rounded-[28px] border border-slate-200/70 bg-white/80 p-5 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{caption}</p>
        </div>

        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl text-slate-950 shadow-lg"
          style={{ background: accent }}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
