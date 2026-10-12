"use client";

import PageLoader from "@/app/components/PageLoader";
import StudentIdCard from "@/app/components/StudentIdCard";
import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaArrowRight,
  FaIdCard,
  FaSearch,
  FaTimes,
  FaUserGraduate,
  FaUsers,
} from "react-icons/fa";
import {
  useGetAllStudentsQuery,
  useGetStudentByIdQuery,
} from "@/redux/features/students/studentApi";
import type { Student } from "@/redux/features/students/studentTypes";
import { resolveUploadUrl } from "@/lib/apiBase";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

function classLabel(student: Student) {
  const e = student.enrollments?.[0];
  if (!e?.class?.className) return "—";
  return e.section?.sectionName
    ? `${e.class.className}-${e.section.sectionName}`
    : e.class.className;
}

export default function StudentIdCardPage() {
  const [query, setQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const {
    data: listData,
    isFetching: searching,
    isError: searchError,
  } = useGetAllStudentsQuery(
    { search: appliedSearch, limit: 15, page: 1 },
    { skip: !appliedSearch }
  );

  const {
    data: selectedStudent,
    isFetching: loadingStudent,
  } = useGetStudentByIdQuery(selectedId!, { skip: !selectedId });

  const results = listData?.students ?? [];

  const runSearch = () => {
    const q = query.trim();
    if (!q) {
      toast.error("Enter a student name or registration number");
      return;
    }
    setAppliedSearch(q);
    setShowSearchResults(true);
  };

  const handleSelectStudent = (studentId: string) => {
    setSelectedId(studentId);
    setShowSearchResults(false);
  };

  const handleClearStudent = () => {
    setSelectedId(null);
    setQuery("");
    setAppliedSearch("");
    setShowSearchResults(false);
  };

  return (
    <div className="w-full min-w-0">
      {/* Breadcrumb Header */}
      <div className="mb-4 flex min-w-0 items-start justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-xs sm:mb-6 sm:items-center sm:px-4 print:hidden">
        <div className="flex items-center gap-2">
          <FaUserGraduate className="shrink-0 text-indigo-600" size={16} />
          <p className="min-w-0 break-words text-sm">
            <Link
              href="/dashboard/students"
              className="font-medium text-slate-700 hover:text-indigo-600"
            >
              Students
            </Link>
            <span className="mx-1.5 text-slate-300">›</span>
            <span className="font-semibold text-indigo-700">Student ID Card Studio</span>
          </p>
        </div>

        {selectedStudent && (
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
              Active: {selectedStudent.name}
            </span>
            <button
              type="button"
              onClick={handleClearStudent}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <FaTimes size={10} /> Clear
            </button>
          </div>
        )}
      </div>

      {/* Top Search & Student Selector Bar */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs print:hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <FaIdCard size={18} />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 sm:text-lg">
                Student Identity Card Designer
              </h1>
              <p className="text-xs text-slate-500">
                Design, customize, print, and export front &amp; back student ID cards
              </p>
            </div>
          </div>

          {/* Search Input Box */}
          <div className="flex w-full max-w-md items-center gap-2">
            <div className="relative min-w-0 flex-1">
              <FaSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch();
                }}
                placeholder="Search by student name or registration..."
                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-200"
              />
            </div>
            <button
              type="button"
              onClick={runSearch}
              disabled={searching}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
            >
              <FaSearch size={11} />
              {searching ? "Searching…" : "Search"}
            </button>
          </div>
        </div>

        {/* Search Results Dropdown/Box if open */}
        {showSearchResults && appliedSearch && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Search Results for &ldquo;{appliedSearch}&rdquo; ({results.length})
              </span>
              <button
                type="button"
                onClick={() => setShowSearchResults(false)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>

            {searching ? (
              <PageLoader compact label="Searching database" />
            ) : searchError ? (
              <p className="text-center text-xs text-rose-600">
                Failed to search students. Try again.
              </p>
            ) : results.length === 0 ? (
              <p className="py-2 text-center text-xs text-slate-400">
                No students found matching &ldquo;{appliedSearch}&rdquo;
              </p>
            ) : (
              <div className="grid max-h-60 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                {results.map((s) => {
                  const p = resolvePhoto(s.photoUrl);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => handleSelectStudent(s.id)}
                      className={`flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                        selectedId === s.id
                          ? "border-indigo-500 bg-indigo-50"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      {p ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p}
                          alt=""
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {s.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-slate-800">
                          {s.name}
                        </p>
                        <p className="truncate text-[11px] text-slate-500">
                          {s.registrationNo} · {classLabel(s)}
                        </p>
                      </div>
                      <FaArrowRight size={10} className="text-slate-400" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main ID Card Studio */}
      {loadingStudent ? (
        <div className="py-12">
          <PageLoader compact label="Loading student details" />
        </div>
      ) : (
        <StudentIdCard
          student={selectedStudent}
          onBack={selectedId ? handleClearStudent : undefined}
          backLabel="Reset to Default Studio"
        />
      )}
    </div>
  );
}
