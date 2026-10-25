"use client";

import PageLoader from "@/app/components/PageLoader";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FaCalendarAlt, FaChartBar, FaFilter, FaFilePdf, FaPrint } from "react-icons/fa";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import { useGetStudentAttendanceReportQuery } from "@/redux/features/attendance/attendanceApi";
import { resolveUploadUrl } from "@/lib/apiBase";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function monthStartKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

export default function StudentsAttendanceReportPage() {
  const { data: classes = [] } = useGetAllClassesQuery();
  const [classId, setClassId] = useState("");
  const [from, setFrom] = useState(monthStartKey());
  const [to, setTo] = useState(todayKey());

  const args = useMemo(
    () => ({ from, to, classId: classId || undefined }),
    [from, to, classId]
  );

  const { data, isLoading, isError, isFetching } =
    useGetStudentAttendanceReportQuery(args);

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
            <span className="font-semibold text-sky-700">Attendance Report</span>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <FaPrint size={11} className="text-slate-500" /> Print Report
          </button>
        </div>

        {/* Filter Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
          <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <FaFilter className="text-sky-600" size={11} /> Filter Report Period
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

        {/* Report Content */}
        {isLoading || isFetching ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <PageLoader compact label="Generating report..." />
          </div>
        ) : isError || !data ? (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-center text-sm font-semibold text-rose-600">
            Failed to load attendance report.
          </p>
        ) : data.students.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-400">
            No attendance data found in this date range.
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">Attendance Summary Report</h2>
                <p className="text-xs text-slate-500">
                  Total Students: <strong className="text-slate-800">{data.students.length}</strong> • Range: {from} to {to}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 text-left">Student</th>
                    <th className="px-4 py-3 text-left">Class & Reg</th>
                    <th className="px-4 py-3 text-center">Present</th>
                    <th className="px-4 py-3 text-center">Leave</th>
                    <th className="px-4 py-3 text-center">Absent</th>
                    <th className="px-4 py-3 text-center">Total Days</th>
                    <th className="px-4 py-3 text-right">Attendance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.students.map((row) => {
                    const photo = resolvePhoto(row.student.photoUrl);
                    const pct = row.percentage;
                    const pctColor =
                      pct >= 85
                        ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                        : pct >= 65
                          ? "text-amber-700 bg-amber-50 border-amber-200"
                          : "text-rose-700 bg-rose-50 border-rose-200";

                    return (
                      <tr key={row.student.id} className="transition hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            {photo ? (
                              <img
                                src={photo}
                                alt={row.student.name}
                                className="h-8 w-8 rounded-full border border-slate-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600">
                                {row.student.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-slate-800">{row.student.name}</p>
                              {row.student.rollNo && (
                                <p className="text-[10px] text-slate-400">Roll: {row.student.rollNo}</p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          <p className="font-medium text-slate-800">{row.student.className ?? "—"}</p>
                          <p className="font-mono text-[10px] text-slate-400">{row.student.registrationNo}</p>
                        </td>

                        <td className="px-4 py-3 text-center font-semibold text-emerald-700">
                          {row.present}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-amber-700">
                          {row.leave}
                        </td>
                        <td className="px-4 py-3 text-center font-semibold text-rose-700">
                          {row.absent}
                        </td>
                        <td className="px-4 py-3 text-center font-medium text-slate-700">
                          {row.totalDays}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className={`inline-block rounded-lg border px-2.5 py-1 font-bold ${pctColor}`}>
                            {pct}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
