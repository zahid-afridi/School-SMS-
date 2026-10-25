"use client";

import PageLoader from "@/app/components/PageLoader";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FaArrowRight, FaCheckSquare, FaSquare, FaUserGraduate } from "react-icons/fa";
import {
  useBulkPromoteStudentsMutation,
  useGetAllStudentsQuery,
} from "@/redux/features/students/studentApi";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";

import { resolveUploadUrl } from "@/lib/apiBase";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

export default function Page() {
  const [fromClassId, setFromClassId] = useState("");
  const [fromSectionId, setFromSectionId] = useState("");
  const [toClassId, setToClassId] = useState("");
  const [toSectionId, setToSectionId] = useState("");
  const [academicYear, setAcademicYear] = useState("2026-2027");
  const [feeDiscount, setFeeDiscount] = useState("0");
  const [remarks, setRemarks] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const { data: classes = [] } = useGetAllClassesQuery();
  const { data, isLoading, isFetching } = useGetAllStudentsQuery(
    {
      limit: 100,
      status: "ACTIVE",
      ...(fromClassId ? { classId: fromClassId } : {}),
      ...(fromSectionId ? { sectionId: fromSectionId } : {}),
    },
    { skip: !fromClassId }
  );
  const [bulkPromote, { isLoading: isPromoting }] =
    useBulkPromoteStudentsMutation();

  const students = data?.students ?? [];
  const fromClass = useMemo(
    () => classes.find((c) => c.id === fromClassId) ?? null,
    [classes, fromClassId]
  );
  const toClass = useMemo(
    () => classes.find((c) => c.id === toClassId) ?? null,
    [classes, toClassId]
  );

  const allSelected =
    students.length > 0 && selectedIds.length === students.length;

  const toggleAll = () => {
    if (allSelected) setSelectedIds([]);
    else setSelectedIds(students.map((s) => s.id));
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handlePromote = async () => {
    if (!fromClassId) return toast.error("Select current class");
    if (!toClassId) return toast.error("Select target class");
    if (!academicYear.trim()) return toast.error("Academic year is required");
    if (selectedIds.length === 0) return toast.error("Select at least one student");

    try {
      const res = await bulkPromote({
        studentIds: selectedIds,
        classId: toClassId,
        sectionId: toSectionId || undefined,
        academicYear: academicYear.trim(),
        feeDiscount: Number(feeDiscount) || 0,
        remarks: remarks || undefined,
      }).unwrap();

      const { promotedCount, failedCount, failed } = res.data;
      if (promotedCount > 0) {
        toast.success(`${promotedCount} student(s) promoted successfully`);
      }
      if (failedCount > 0) {
        toast.error(
          `${failedCount} failed: ${failed
            .slice(0, 2)
            .map((f) => `${f.name} (${f.reason})`)
            .join(", ")}`
        );
      }

      setSelectedIds([]);
      setRemarks("");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Promotion failed"
      );
    }
  };

  return (
    <div className="w-full min-w-0">
      <div className="mb-6 flex min-w-0 items-start gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm sm:items-center sm:px-4">
        <FaUserGraduate className="mt-0.5 shrink-0 text-sky-600" size={16} />
        <p className="min-w-0 break-words text-sm">
          <span className="font-medium text-slate-700">Students</span>
          <span className="mx-1.5 text-slate-300">›</span>
          <span className="font-semibold text-sky-700">Promote Students</span>
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6">
        {/* Source students */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 text-base">Select Students</h2>
            {students.length > 0 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                {selectedIds.length} of {students.length} selected
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                FROM CLASS *
              </label>
              <select
                value={fromClassId}
                onChange={(e) => {
                  setFromClassId(e.target.value);
                  setFromSectionId("");
                  setSelectedIds([]);
                }}
                className="mt-1 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
              >
                <option value="">-- Select class --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                FROM SECTION
              </label>
              <select
                value={fromSectionId}
                onChange={(e) => {
                  setFromSectionId(e.target.value);
                  setSelectedIds([]);
                }}
                disabled={!fromClass}
                className="mt-1 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">All sections</option>
                {fromClass?.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sectionName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!fromClassId ? (
            <p className="text-sm text-slate-400 py-12 text-center">
              Choose a class to load students.
            </p>
          ) : isLoading || isFetching ? (
            <PageLoader compact label="Loading students..." />
          ) : students.length === 0 ? (
            <p className="text-sm text-slate-400 py-12 text-center">
              No active students found in this class.
            </p>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleAll}
                className="mb-3 inline-flex cursor-pointer items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-600 hover:text-sky-700"
              >
                {allSelected ? <FaCheckSquare /> : <FaSquare className="text-slate-300" />}
                {allSelected ? "Unselect all" : "Select all"} ({students.length})
              </button>

              <ul className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto rounded-xl border border-slate-200">
                {students.map((student) => {
                  const selected = selectedIds.includes(student.id);
                  const enrollment = student.enrollments?.[0];
                  const photo = resolvePhoto(student.photoUrl);

                  return (
                    <li
                      key={student.id}
                      onClick={() => toggleOne(student.id)}
                      className={`flex cursor-pointer items-center gap-3 p-3 transition ${
                        selected ? "bg-sky-50/80" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="text-sky-600">
                        {selected ? <FaCheckSquare /> : <FaSquare className="text-slate-300" />}
                      </span>
                      {photo ? (
                        <img
                          src={photo}
                          alt={student.name}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-800 truncate">
                          {student.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          Reg: <strong className="font-mono text-slate-700">{student.registrationNo}</strong>
                          {enrollment?.rollNo ? ` · Roll ${enrollment.rollNo}` : ""}
                          {enrollment?.section?.sectionName
                            ? ` · Sec ${enrollment.section.sectionName}`
                            : ""}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>

        {/* Target */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 h-fit">
          <h2 className="font-bold text-slate-900 text-base mb-4">Promotion Target</h2>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                TO CLASS *
              </label>
              <select
                value={toClassId}
                onChange={(e) => {
                  setToClassId(e.target.value);
                  setToSectionId("");
                }}
                className="mt-1 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
              >
                <option value="">-- Select target class --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.className}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                TO SECTION
              </label>
              <select
                value={toSectionId}
                onChange={(e) => setToSectionId(e.target.value)}
                disabled={!toClass}
                className="mt-1 w-full cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">Optional (inherit or unassigned)</option>
                {toClass?.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.sectionName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                NEW ACADEMIC YEAR *
              </label>
              <input
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026-2027"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                TUITION CONCESSION (% OFF BASE TUITION)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={feeDiscount}
                onChange={(e) => setFeeDiscount(e.target.value)}
                placeholder="e.g. 10"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15"
              />
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                REMARKS
              </label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                rows={3}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 transition focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/15 resize-none"
                placeholder="Optional promotion notes"
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-600">
            <p className="font-bold uppercase tracking-wider text-slate-700 mb-2">Promotion Summary</p>
            <div className="flex items-center gap-2 flex-wrap text-sm font-semibold text-slate-800">
              <span>{fromClass?.className || "Current Class"}</span>
              <FaArrowRight className="text-sky-500" size={12} />
              <span className="text-sky-700">{toClass?.className || "Target Class"}</span>
            </div>
            <p className="mt-2 text-slate-600">
              Selected: <strong className="text-slate-800">{selectedIds.length}</strong> student(s)
            </p>
            <p className="mt-0.5 text-slate-600">
              Session: <strong className="text-slate-800">{academicYear || "—"}</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={handlePromote}
            disabled={isPromoting || selectedIds.length === 0}
            className="mt-5 w-full cursor-pointer rounded-xl bg-sky-600 hover:bg-sky-700 text-white py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 shadow-sm"
          >
            {isPromoting
              ? "Promoting..."
              : `Promote ${selectedIds.length ? `${selectedIds.length} ` : ""}Student(s)`}
          </button>
        </section>
      </div>
    </div>
  );
}
