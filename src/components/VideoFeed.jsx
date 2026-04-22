import { motion } from 'framer-motion';
import { Camera, Radar } from 'lucide-react';

export default function VideoFeed({ detections, currentSession, settings }) {
  return (
    <div className="relative overflow-hidden rounded-[32px] border border-slate-200/70 bg-slate-950 shadow-soft dark:border-white/10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.22),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(251,146,60,0.24),_transparent_28%),linear-gradient(135deg,_#030712_10%,_#0f172a_45%,_#022c22_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,_transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,_transparent_1px)] bg-[size:34px_34px]" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-emerald-300/10 to-transparent" />
      <div className="absolute inset-0 animate-scan bg-gradient-to-b from-transparent via-emerald-300/15 to-transparent" />

      <div className="relative aspect-[16/10] min-h-[340px]">
        <div className="absolute left-6 top-6 flex items-center gap-3 rounded-full border border-white/10 bg-slate-950/70 px-4 py-2 text-sm text-slate-200 backdrop-blur-md">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          {currentSession?.active ? 'Camera Stream Active' : 'Standby Feed'}
        </div>

        <div className="absolute right-6 top-6 rounded-full border border-white/10 bg-slate-950/70 px-4 py-2 text-sm text-slate-200 backdrop-blur-md">
          Threshold {settings.confidenceThreshold}%
        </div>

        <div className="absolute inset-0">
          {detections.map((student) => (
            <motion.div
              key={student.id}
              layout
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className="absolute rounded-3xl border-2 border-emerald-300/90 bg-emerald-400/10 shadow-[0_0_0_1px_rgba(16,185,129,0.35),0_0_30px_rgba(16,185,129,0.18)]"
              style={{
                left: `${student.box.x}%`,
                top: `${student.box.y}%`,
                width: `${student.box.width}%`,
                height: `${student.box.height}%`,
              }}
            >
              <div className="absolute -top-10 left-0 rounded-2xl border border-emerald-300/20 bg-slate-950/90 px-3 py-2 text-xs font-semibold text-emerald-200 shadow-lg backdrop-blur-md">
                {student.name} • {student.confidence}%
              </div>
            </motion.div>
          ))}
        </div>

        <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-white/10 bg-slate-950/70 px-5 py-4 text-sm text-slate-200 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-white">{settings.camera}</p>
              <p className="text-slate-400">
                {currentSession?.active
                  ? `${currentSession.subject} • ${currentSession.period}`
                  : 'Waiting for a new attendance session'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-emerald-400/10 px-3 py-2 text-emerald-200">
            <Radar className="h-4 w-4" />
            {detections.length} faces in frame
          </div>
        </div>
      </div>
    </div>
  );
}
