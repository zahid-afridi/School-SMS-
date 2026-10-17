"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  FaSearch,
  FaUserGraduate,
  FaTimes,
  FaPhoneAlt,
  FaUser,
  FaChevronDown,
  FaHistory,
} from "react-icons/fa";
import { useGetAllStudentsQuery } from "@/redux/features/students/studentApi";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import type { Student } from "@/redux/features/students/studentTypes";
import { resolveUploadUrl } from "@/lib/apiBase";

interface StudentFeePickerProps {
  selectedStudentId?: string;
  onSelectStudent: (student: Student | null) => void;
  showHistoryLink?: boolean;
  className?: string;
}

export default function StudentFeePicker({
  selectedStudentId,
  onSelectStudent,
  showHistoryLink = true,
  className = "",
}: StudentFeePickerProps) {
  const [classFilter, setClassFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: classes = [] } = useGetAllClassesQuery();
  const { data: studentsData, isFetching: loadingStudents } =
    useGetAllStudentsQuery({
      status: "ACTIVE",
      ...(classFilter ? { classId: classFilter } : {}),
      limit: 1000,
    });
  const students = studentsData?.students ?? [];

  // Currently selected student object
  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return students.find((s) => s.id === selectedStudentId) ?? null;
  }, [selectedStudentId, students]);

  // Filter students based on searchTerm
  const filteredStudents = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return students.slice(0, 50);

    return students.filter((s) => {
      const name = s.name?.toLowerCase() ?? "";
      const regNo = s.registrationNo?.toLowerCase() ?? "";
      const rollNo = s.enrollments?.[0]?.rollNo?.toLowerCase() ?? "";
      const father = s.parents?.[0]?.parent?.name?.toLowerCase() ?? "";
      const phone =
        s.contactPhone?.toLowerCase() ??
        s.parents?.[0]?.parent?.mobileNo?.toLowerCase() ??
        "";
      const className =
        s.enrollments?.[0]?.class?.className?.toLowerCase() ?? "";

      return (
        name.includes(term) ||
        regNo.includes(term) ||
        rollNo.includes(term) ||
        father.includes(term) ||
        phone.includes(term) ||
        className.includes(term)
      );
    });
  }, [students, searchTerm]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (student: Student) => {
    onSelectStudent(student);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleClear = () => {
    onSelectStudent(null);
    setSearchTerm("");
    setIsOpen(true);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* If a student is selected, display calm, clean student profile card */}
      {selectedStudent ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Photo Avatar */}
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-400">
                {selectedStudent.photoUrl ? (
                  <img
                    src={resolveUploadUrl(selectedStudent.photoUrl) ?? ""}
                    alt={selectedStudent.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FaUserGraduate size={18} />
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-baseline gap-2">
                  <h3 className="font-semibold text-sm sm:text-base text-slate-900 leading-tight">
                    {selectedStudent.name}
                  </h3>
                  <span className="text-xs text-slate-400">
                    Reg #{selectedStudent.registrationNo}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-2.5 text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    {selectedStudent.enrollments?.[0]?.class?.className ??
                      "No Class"}
                    {selectedStudent.enrollments?.[0]?.section?.sectionName
                      ? `-${selectedStudent.enrollments[0].section.sectionName}`
                      : ""}
                  </span>

                  {selectedStudent.enrollments?.[0]?.rollNo && (
                    <span>· Roll #{selectedStudent.enrollments[0].rollNo}</span>
                  )}

                  {selectedStudent.parents?.[0]?.parent?.name && (
                    <span>· Father: {selectedStudent.parents[0].parent.name}</span>
                  )}

                  {(selectedStudent.contactPhone ||
                    selectedStudent.parents?.[0]?.parent?.mobileNo) && (
                    <span>
                      · Ph:{" "}
                      {selectedStudent.contactPhone ||
                        selectedStudent.parents?.[0]?.parent?.mobileNo}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {showHistoryLink && (
                <Link
                  href={`/dashboard/fees/ledger/${selectedStudent.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
                >
                  <FaHistory size={10} className="text-slate-400" />
                  <span>Ledger</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition cursor-pointer"
              >
                Change student
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Unified Search Box & Controls */
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            {/* Search Input */}
            <div className="relative flex-1">
              <FaSearch
                size={13}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Search student by name, roll #, reg #, father, or phone..."
                value={searchTerm}
                onFocus={() => setIsOpen(true)}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsOpen(true);
                }}
                className="w-full h-11 rounded-xl border border-slate-200/90 bg-white pl-10 pr-9 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none shadow-2xs transition"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <FaTimes size={11} />
                </button>
              )}
            </div>

            {/* Class filter */}
            <div className="w-full sm:w-44 shrink-0">
              <div className="relative">
                <select
                  value={classFilter}
                  onChange={(e) => {
                    setClassFilter(e.target.value);
                    setIsOpen(true);
                  }}
                  className="w-full h-11 appearance-none rounded-xl border border-slate-200/90 bg-white px-3.5 pr-8 text-xs text-slate-700 focus:border-slate-800 focus:outline-none shadow-2xs"
                >
                  <option value="">All classes</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.className}
                    </option>
                  ))}
                </select>
                <FaChevronDown
                  size={9}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>

          {/* Autocomplete Dropdown */}
          {isOpen && (
            <div className="absolute left-0 right-0 z-30 mt-1 max-h-80 overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xl">
              {loadingStudents ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Loading students...
                </div>
              ) : filteredStudents.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  No students found matching &ldquo;{searchTerm}&rdquo;.
                </div>
              ) : (
                <div className="space-y-0.5">
                  <div className="px-2.5 py-1 text-[11px] font-medium text-slate-400">
                    Matches ({filteredStudents.length})
                  </div>
                  {filteredStudents.map((s) => {
                    const avatarUrl = resolveUploadUrl(s.photoUrl);
                    const classTitle =
                      s.enrollments?.[0]?.class?.className ?? "No class";
                    const sectionTitle =
                      s.enrollments?.[0]?.section?.sectionName;
                    const fatherName = s.parents?.[0]?.parent?.name;
                    const phone =
                      s.contactPhone || s.parents?.[0]?.parent?.mobileNo;

                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleSelect(s)}
                        className="w-full flex items-center gap-3 rounded-xl p-2.5 text-left transition hover:bg-slate-50 focus:bg-slate-50 focus:outline-none group cursor-pointer"
                      >
                        {/* Avatar */}
                        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={s.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <FaUserGraduate size={14} />
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs sm:text-sm text-slate-900 truncate">
                              {s.name}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              #{s.registrationNo}
                            </span>
                            {s.enrollments?.[0]?.rollNo && (
                              <span className="text-[11px] text-slate-400">
                                · Roll: {s.enrollments[0].rollNo}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 mt-0.5">
                            <span className="font-medium text-slate-700">
                              {classTitle}
                              {sectionTitle ? ` (${sectionTitle})` : ""}
                            </span>
                            {fatherName && <span>· Father: {fatherName}</span>}
                            {phone && <span>· Ph: {phone}</span>}
                          </div>
                        </div>

                        <span className="shrink-0 text-xs font-medium text-slate-400 group-hover:text-slate-900 transition pr-1">
                          Select →
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
