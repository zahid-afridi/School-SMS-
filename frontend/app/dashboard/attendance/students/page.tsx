"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaCalendarAlt, FaCheck, FaHistory, FaChartBar } from "react-icons/fa";
import toast from "react-hot-toast";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";

function todayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function StudentsAttendanceSelectPage() {
  const router = useRouter();
  const { data: classes = [], isLoading } = useGetAllClassesQuery();
  const [date, setDate] = useState(todayKey());
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === classId) ?? null,
    [classes, classId]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) {
      toast.error("Date is required");
      return;
    }
    if (!classId) {
      toast.error("Class is required");
      return;
    }
    const params = new URLSearchParams({ date, classId });
    if (sectionId) params.set("sectionId", sectionId);
    router.push(`/dashboard/attendance/students/mark?${params.toString()}`);
  };

  return (
    <div className="w-full min-w-0">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex min-w-0 items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
            <FaCalendarAlt className="shrink-0 text-sky-600" />
            <span className="font-medium text-slate-800">Attendance</span>
            <span className="text-slate-400">›</span>
            <span className="font-semibold text-sky-700">Mark Student Attendance</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Link
              href="/dashboard/attendance/records"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-slate-700 transition hover:bg-slate-50"
            >
              <FaHistory size={11} className="text-slate-400" /> Records
            </Link>
            <Link
              href="/dashboard/attendance/reports"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-slate-700 transition hover:bg-slate-50"
            >
              <FaChartBar size={11} className="text-slate-400" /> Reports
            </Link>
          </div>
        </div>

        {/* Selection Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <form onSubmit={handleSubmit} className="p-6 md:p-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-600 text-sm font-bold text-white shadow-sm">
                1
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Select Date & Class
                </h2>
                <p className="text-xs text-slate-500">
                  Pick date and classroom to open or update daily student attendance sheet.
                </p>
              </div>
            </div>
            <div className="mb-8 h-px bg-slate-100" />

            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  DATE <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-12 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  CLASS <span className="text-rose-500">*</span>
                </label>
                <select
                  value={classId}
                  onChange={(e) => {
                    setClassId(e.target.value);
                    setSectionId("");
                  }}
                  className="h-12 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                  required
                  disabled={isLoading}
                >
                  <option value="">Select Class</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.className}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedClass && (selectedClass.sections?.length ?? 0) > 0 && (
              <div className="mb-8 max-w-md">
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                  SECTION (optional)
                </label>
                <select
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  className="h-12 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
                >
                  <option value="">All sections</option>
                  {selectedClass.sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      Section {s.sectionName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex justify-center pt-2">
              <button
                type="submit"
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-10 font-semibold text-white shadow-sm transition hover:bg-sky-700"
              >
                <FaCheck /> Open Attendance Sheet
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
