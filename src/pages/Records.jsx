import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileSpreadsheet, Filter } from 'lucide-react';
import { toast } from 'sonner';
import { createCsv } from '../services/api';

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Records({ records }) {
  const [filters, setFilters] = useState({
    date: '',
    section: 'All Sections',
  });
  const [loading, setLoading] = useState(true);
  const [displayedRecords, setDisplayedRecords] = useState([]);

  const sections = ['All Sections', ...new Set(records.map((record) => record.section).filter(Boolean))];

  useEffect(() => {
    setLoading(true);

    const timer = window.setTimeout(() => {
      let nextRecords = [...records];

      if (filters.date) {
        nextRecords = nextRecords.filter((record) => record.date === filters.date);
      }

      if (filters.section !== 'All Sections') {
        nextRecords = nextRecords.filter((record) => record.section === filters.section);
      }

      setDisplayedRecords(nextRecords);
      setLoading(false);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [filters.date, filters.section, records]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleExportCsv = () => {
    downloadFile('attendance-records.csv', createCsv(displayedRecords), 'text/csv;charset=utf-8;');
    toast.success('CSV export is ready.');
  };

  const handleDownloadReport = () => {
    const presentCount = displayedRecords.filter((record) => record.status === 'Present').length;
    const absentCount = displayedRecords.filter((record) => record.status === 'Absent').length;

    const report = [
      'Smart Attendance Report',
      `Generated: ${new Date().toLocaleString()}`,
      `Filter Date: ${filters.date || 'All Dates'}`,
      `Filter Section: ${filters.section}`,
      `Rows: ${displayedRecords.length}`,
      `Present: ${presentCount}`,
      `Absent: ${absentCount}`,
      '',
      'Records',
      ...displayedRecords.map(
        (record) =>
          `${record.studentName} | ${record.studentId} | ${record.date} ${record.time} | ${record.status} | ${record.confidence ?? '--'}%`
      ),
    ].join('\n');

    downloadFile('attendance-report.txt', report, 'text/plain;charset=utf-8;');
    toast.success('Attendance report downloaded.');
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-600 dark:text-teal-300">Attendance Records</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">Review, filter, and export logs</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Browse attendance history, slice by date or section, and export the current view as a CSV or a quick report.
          </p>
        </div>

        <div className="rounded-[28px] border border-slate-200/70 bg-white/80 px-5 py-4 shadow-soft dark:border-white/10 dark:bg-slate-900/75">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{displayedRecords.length} visible rows</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Filters update the table with a short loading state.</p>
        </div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="rounded-[32px] border border-slate-200/70 bg-white/80 p-6 shadow-soft backdrop-blur-sm dark:border-white/10 dark:bg-slate-900/75"
      >
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <Filter className="h-4 w-4" />
                Date
              </span>
              <input
                type="date"
                name="date"
                value={filters.date}
                onChange={handleFilterChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">Section</span>
              <select
                name="section"
                value={filters.section}
                onChange={handleFilterChange}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-400 dark:border-white/10 dark:bg-white/5 dark:text-white"
              >
                {sections.map((section) => (
                  <option key={section} value={section} className="text-slate-900">
                    {section}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:text-slate-100"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-teal-500 to-orange-300 px-4 py-3 font-semibold text-slate-950 transition hover:-translate-y-0.5 hover:shadow-lg"
            >
              <Download className="h-4 w-4" />
              Download Report
            </button>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[28px] border border-slate-200/70 dark:border-white/10">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/70 dark:divide-white/10">
              <thead className="bg-slate-50 dark:bg-slate-950/50">
                <tr className="text-left text-xs font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  {['Student Name', 'ID', 'Date', 'Time', 'Status', 'Confidence %'].map((heading) => (
                    <th key={heading} className="px-5 py-4">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 bg-white/80 dark:divide-white/10 dark:bg-slate-900/60">
                {loading ? (
                  Array.from({ length: 6 }).map((_, index) => (
                    <tr key={index} className="animate-pulse">
                      {Array.from({ length: 6 }).map((__, cellIndex) => (
                        <td key={cellIndex} className="px-5 py-4">
                          <div className="h-4 w-24 rounded-full bg-slate-200 dark:bg-white/10" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : displayedRecords.length ? (
                  displayedRecords.map((record) => (
                    <tr key={record.recordId} className="text-sm text-slate-700 transition hover:bg-slate-50/80 dark:text-slate-200 dark:hover:bg-white/5">
                      <td className="px-5 py-4 font-semibold text-slate-900 dark:text-white">{record.studentName}</td>
                      <td className="px-5 py-4">{record.studentId}</td>
                      <td className="px-5 py-4">{record.date}</td>
                      <td className="px-5 py-4">{record.time}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            record.status === 'Present'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                              : 'bg-orange-500/10 text-orange-700 dark:text-orange-300'
                          }`}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">{record.confidence ? `${record.confidence}%` : '--'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                      No records match the selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
