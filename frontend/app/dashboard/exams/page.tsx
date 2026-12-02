"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import PageLoader from "@/app/components/PageLoader";
import {
  FaCalendarAlt,
  FaClipboardList,
  FaFileAlt,
  FaListOl,
  FaPenFancy,
  FaPlus,
  FaSearch,
  FaTable,
  FaUserGraduate,
} from "react-icons/fa";
import { useGetExamsQuery } from "@/redux/features/exams/examApi";
import { formatExamDate } from "./_components/ExamUI";

const QUICK_LINKS = [
  { href: "/dashboard/exams/marks", label: "Enter marks", icon: FaPenFancy },
  { href: "/dashboard/exams/schedule", label: "Schedule", icon: FaCalendarAlt },
  { href: "/dashboard/exams/date-sheet", label: "Date sheet", icon: FaClipboardList },
  { href: "/dashboard/exams/result-card", label: "Result card", icon: FaUserGraduate },
  { href: "/dashboard/exams/result-sheet", label: "Result sheet", icon: FaTable },
  { href: "/dashboard/exams/award-list", label: "Award list", icon: FaListOl },
  { href: "/dashboard/exams/document-studio", label: "Print layouts", icon: FaFileAlt },
];

function statusBadge(status: string) {
  const s = status.toUpperCase();
  if (s === "COMPLETED" || s === "PUBLISHED") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (s === "SCHEDULED" || s === "ACTIVE") {
    return "bg-sky-50 text-sky-700";
  }
  return "bg-slate-100 text-slate-600";
}

export default function ExamsHubPage() {
  const { data: exams = [], isLoading } = useGetExamsQuery();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((exam) => {
      if (statusFilter && exam.status.toUpperCase() !== statusFilter) return false;
      if (q && !exam.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [exams, search, statusFilter]);

  return (
    <div className="w-full min-w-0 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Exams
        </h1>
        <Link
          href="/dashboard/exams/create"
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-700"
        >
          <FaPlus size={11} /> Create Exam
        </Link>
      </div>

      {/* Quick Actions Strip */}
      <div className="flex flex-wrap gap-2">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <Icon size={12} className="text-slate-500" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <FaSearch
            size={12}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exams…"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/15"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/15"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COMPLETED">Completed</option>
        </select>
      </div>

      {/* Exams Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {isLoading ? (
          <PageLoader compact label="Loading exams" />
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {exams.length === 0
              ? "No exams created yet."
              : "No exams match your search."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-4 py-3">Exam</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Subjects</th>
                  <th className="px-4 py-3 text-right">Marks</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {exam.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600 tabular-nums">
                      {formatExamDate(exam.startDate)}
                      {exam.endDate ? ` – ${formatExamDate(exam.endDate)}` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge(
                          exam.status
                        )}`}
                      >
                        {exam.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {exam._count?.subjects ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                      {exam._count?.marks ?? 0}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-xs font-medium">
                      <Link
                        href={`/dashboard/exams/schedule?examId=${exam.id}`}
                        className="mr-3 text-sky-600 hover:text-sky-700 hover:underline"
                      >
                        Schedule
                      </Link>
                      <Link
                        href={`/dashboard/exams/marks?examId=${exam.id}`}
                        className="mr-3 text-sky-600 hover:text-sky-700 hover:underline"
                      >
                        Marks
                      </Link>
                      <Link
                        href={`/dashboard/exams/result-sheet?examId=${exam.id}`}
                        className="text-sky-600 hover:text-sky-700 hover:underline"
                      >
                        Results
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
