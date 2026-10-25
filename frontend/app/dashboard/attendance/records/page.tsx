"use client";

import PageLoader from "@/app/components/PageLoader";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FaCalendarAlt, FaCheck, FaPlus, FaFilter } from "react-icons/fa";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import { useGetStudentAttendanceRecordsQuery } from "@/redux/features/attendance/attendanceApi";

function todayKey() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function monthStartKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function formatDate(val: string) {
  try {
    const d = new Date(`${val}T00:00:00`);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return val;
  }
}

export default function AttendanceRecordsPage() {
  const { data: classes = [] } = useGetAllClassesQuery();
  const [classId, setClassId] = useState("");
  const [from, setFrom] = useState(monthStartKey());
  const [to, setTo] = useState(todayKey());

  const query = useMemo(
    () => ({
      classId: classId || undefined,
      from,
      to,
    }),
    [classId, from, to]
  );

  const { data: records = [], isLoading, isError } =
    useGetStudentAttendanceRecordsQuery(query);

  return (
    <div className="w-full min-w-0 pb-12">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Breadcrumb Header */}
        <div className="flex min-w-0 items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
            <FaCalendarAlt className="shrink-0 text-sky-600" />
            <Link
              href="/dashboard/attendance/students"
              className="font-medium text-slate-800 hover:text-sky-600"
            >
              Attendance
            </Link>
            <span className="text-slate-400">›</span>
            <span className="font-semibold text-sky-700">Attendance Records</span>
          </div>

          <Link
            href="/dashboard/attendance/students"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-700"
          >
            <FaPlus size={10} /> Take Attendance
          </Link>
        </div>

        {/* Filter Bar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <FaFilter className="text-sky-600" size={11} /> Filter Records
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500 uppercase">Class</label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/15"
              >
                <option value="">All classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500 uppercase">From Date</label>
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500 uppercase">To Date</label>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/15"
              />
            </div>
          </div>
        </div>

        {/* Records Content */}
        {isLoading ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <PageLoader compact label="Loading records..." />
          </div>
        ) : isError ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center text-sm font-semibold text-rose-600">
            Failed to load attendance records.
          </p>
        ) : records.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-400">
            No attendance records found for this period.
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-3.5 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Attendance Sheets ({records.length})
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {records.map((rec) => {
                const total = rec.present + rec.absent + rec.leave;
                const pct = total > 0 ? Math.round((rec.present / total) * 100) : 0;

                return (
                  <div
                    key={`${rec.class.id}-${rec.section?.id ?? "none"}-${rec.dateKey}`}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between transition hover:bg-slate-50/80"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">
                          {rec.class.className}
                          {rec.section?.sectionName ? ` - ${rec.section.sectionName}` : ""}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          {formatDate(rec.dateKey)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Total Students: <strong className="text-slate-700">{total}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <span className="rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        Present: {rec.present}
                      </span>
                      <span className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">
                        Leave: {rec.leave}
                      </span>
                      <span className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800">
                        Absent: {rec.absent}
                      </span>
                      <span className="rounded-xl bg-slate-900 px-3 py-1 text-xs font-bold text-white">
                        {pct}%
                      </span>

                      <Link
                        href={`/dashboard/attendance/students/mark?date=${rec.dateKey}&classId=${rec.class.id}${
                          rec.section?.id ? `&sectionId=${rec.section.id}` : ""
                        }`}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-sky-500 hover:text-sky-700 hover:bg-white"
                      >
                        Edit Sheet
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
