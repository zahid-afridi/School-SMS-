"use client";

import PageLoader from "@/app/components/PageLoader";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaCheck,
  FaSync,
  FaUser,
  FaPaperPlane,
} from "react-icons/fa";
import { IoLogoWhatsapp } from "react-icons/io";
import toast from "react-hot-toast";
import {
  useGetStudentAttendanceSheetQuery,
  useSaveStudentAttendanceSheetMutation,
} from "@/redux/features/attendance/attendanceApi";
import { useSendAttendanceWhatsAppMutation } from "@/redux/features/messages/messageApi";
import type { AttendanceStatus } from "@/redux/features/attendance/attendanceTypes";
import { resolveUploadUrl } from "@/lib/apiBase";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

function formatDisplayDate(dateKey: string) {
  const d = new Date(`${dateKey}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MarkStudentAttendancePage() {
  const router = useRouter();
  const search = useSearchParams();
  const date = search.get("date") ?? "";
  const classId = search.get("classId") ?? "";
  const sectionId = search.get("sectionId") ?? undefined;

  const skip = !date || !classId;
  const { data, isLoading, isError, isFetching } =
    useGetStudentAttendanceSheetQuery(
      { date, classId, sectionId },
      { skip }
    );
  const [saveSheet, { isLoading: isSaving }] =
    useSaveStudentAttendanceSheetMutation();
  const [sendAttendanceWhatsApp, { isLoading: isSendingWhatsApp }] =
    useSendAttendanceWhatsAppMutation();

  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [isSavedRecently, setIsSavedRecently] = useState(false);
  const [sendingSingleId, setSendingSingleId] = useState<string | null>(null);

  useEffect(() => {
    if (!data?.students) return;
    const next: Record<string, AttendanceStatus> = {};
    data.students.forEach((s) => {
      next[s.studentId] = s.status;
    });
    setMarks(next);
  }, [data]);

  const counts = useMemo(() => {
    const values = Object.values(marks);
    return {
      present: values.filter((v) => v === "PRESENT").length,
      leave: values.filter((v) => v === "LEAVE").length,
      absent: values.filter((v) => v === "ABSENT").length,
      total: values.length,
    };
  }, [marks]);

  const absentStudents = useMemo(() => {
    if (!data?.students) return [];
    return data.students.filter((s) => (marks[s.studentId] ?? "PRESENT") === "ABSENT");
  }, [data?.students, marks]);

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setMarks((prev) => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status: AttendanceStatus) => {
    if (!data?.students) return;
    const next: Record<string, AttendanceStatus> = {};
    data.students.forEach((s) => {
      next[s.studentId] = status;
    });
    setMarks(next);
  };

  const handleSave = async () => {
    if (!data) return;
    try {
      await saveSheet({
        date,
        classId,
        sectionId: sectionId || null,
        entries: data.students.map((s) => ({
          studentId: s.studentId,
          status: marks[s.studentId] ?? "PRESENT",
        })),
      }).unwrap();
      setIsSavedRecently(true);
      toast.success(
        data.alreadyTaken
          ? "Attendance updated successfully"
          : "Attendance saved successfully"
      );
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to save attendance"
      );
    }
  };

  // Send WhatsApp message to a single student's parent
  const handleSendSingleAbsentNotice = async (studentId: string, studentName: string) => {
    setSendingSingleId(studentId);
    try {
      await sendAttendanceWhatsApp({
        studentId,
        studentName,
      }).unwrap();
      toast.success(`Absence alert sent to ${studentName}'s parent`);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          `Failed to send message to ${studentName}'s parent`
      );
    } finally {
      setSendingSingleId(null);
    }
  };

  // Send WhatsApp message to ALL absent students' parents
  const handleSendAllAbsentNotices = async () => {
    if (absentStudents.length === 0) {
      toast.error("No absent students marked");
      return;
    }

    let successCount = 0;
    let failCount = 0;

    for (const student of absentStudents) {
      try {
        await sendAttendanceWhatsApp({
          studentId: student.studentId,
          studentName: student.name,
        }).unwrap();
        successCount++;
      } catch {
        failCount++;
      }
    }

    if (successCount > 0) {
      toast.success(`WhatsApp absence notice sent to ${successCount} parent(s)`);
    }
    if (failCount > 0) {
      toast.error(`Failed to send to ${failCount} parent(s). Check WhatsApp connection & mobile numbers.`);
    }
  };

  if (skip) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <div className="text-center">
          <p className="mb-4 text-slate-500">Missing date or class.</p>
          <Link
            href="/dashboard/attendance/students"
            className="font-medium text-sky-600 underline"
          >
            Go back
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading || isFetching) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <PageLoader compact label="Loading students..." />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center px-4">
        <div className="text-center">
          <p className="mb-4 text-rose-500">Failed to load attendance sheet.</p>
          <button
            type="button"
            onClick={() => router.push("/dashboard/attendance/students")}
            className="cursor-pointer font-medium text-sky-600 underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 pb-12">
      <div className="mx-auto max-w-4xl space-y-4">
        {/* Breadcrumb Bar */}
        <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 shadow-sm sm:px-5">
          <FaCalendarAlt className="shrink-0 text-sky-600" />
          <Link
            href="/dashboard/attendance/students"
            className="font-medium text-slate-800 hover:text-sky-600"
          >
            Attendance
          </Link>
          <span className="text-slate-400">›</span>
          <span className="font-semibold text-sky-700">Add / Update Attendance</span>
        </div>

        {/* Attendance Workspace Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => router.push("/dashboard/attendance/students")}
                className="mb-2 inline-flex min-h-10 cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-sky-600"
              >
                <FaArrowLeft size={10} /> Change class or date
              </button>
              <h1 className="break-words text-xl font-black uppercase tracking-wide text-slate-900 sm:text-2xl">
                {data.class.className}
                {data.section ? ` - ${data.section.sectionName}` : ""}
              </h1>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Date: <strong className="text-slate-700">{formatDisplayDate(data.dateKey)}</strong>
              </p>
            </div>
            {data.alreadyTaken && (
              <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                <FaCheck size={10} /> RECORDED
              </span>
            )}
          </div>

          {/* Stat Pills */}
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <Legend
              badgeClass="bg-emerald-50 text-emerald-800 border-emerald-200"
              dotClass="bg-emerald-500"
              label="Present"
              count={counts.present}
            />
            <Legend
              badgeClass="bg-amber-50 text-amber-800 border-amber-200"
              dotClass="bg-amber-500"
              label="On-leave"
              count={counts.leave}
            />
            <Legend
              badgeClass="bg-rose-50 text-rose-800 border-rose-200"
              dotClass="bg-rose-500"
              label="Absent"
              count={counts.absent}
            />
          </div>

          {/* Quick Actions Row */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-y border-slate-100 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick:</span>
              <QuickBtn label="All Present" onClick={() => markAll("PRESENT")} />
              <QuickBtn label="All Leave" onClick={() => markAll("LEAVE")} />
              <QuickBtn label="All Absent" onClick={() => markAll("ABSENT")} />
            </div>

            {/* Direct Send Absent Notice Button */}
            {absentStudents.length > 0 && (
              <button
                type="button"
                onClick={() => void handleSendAllAbsentNotices()}
                disabled={isSendingWhatsApp}
                title="Send attendance message template to all marked absent students' parents via WhatsApp"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <IoLogoWhatsapp size={14} />
                {isSendingWhatsApp
                  ? "Sending WhatsApp..."
                  : `Notify ${absentStudents.length} Absent Parents`}
              </button>
            )}
          </div>

          {/* Students List */}
          {data.students.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No active students enrolled in this class/section.
            </p>
          ) : (
            <div className="mb-8 space-y-2.5">
              {data.students.map((student) => {
                const photo = resolvePhoto(student.photoUrl);
                const status = marks[student.studentId] ?? "PRESENT";
                const isAbsent = status === "ABSENT";
                const isSingleSending = sendingSingleId === student.studentId;

                return (
                  <div
                    key={student.studentId}
                    className={`flex flex-col gap-3 rounded-2xl border p-3 transition min-[480px]:flex-row min-[480px]:items-center ${
                      isAbsent
                        ? "border-rose-200 bg-rose-50/30"
                        : "border-slate-100 bg-white hover:border-slate-200"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {photo ? (
                        <img
                          src={photo}
                          alt={student.name}
                          className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 font-bold text-sm">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate font-semibold capitalize text-slate-800">
                            {student.name}
                          </p>
                          {isAbsent && (
                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                              Absent
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-slate-500">
                          Reg: <strong className="font-mono text-slate-700">{student.registrationNo}</strong>
                          {student.parentName ? ` • Guardian: ${student.parentName}` : ""}
                          {student.rollNo ? ` • Roll: ${student.rollNo}` : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between sm:justify-end gap-2">
                      {/* Individual WhatsApp button if student is marked absent */}
                      {isAbsent && (
                        <button
                          type="button"
                          onClick={() => void handleSendSingleAbsentNotice(student.studentId, student.name)}
                          disabled={isSingleSending}
                          title="Send absent WhatsApp notification to parent"
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
                        >
                          <IoLogoWhatsapp size={13} className="text-emerald-600" />
                          <span>{isSingleSending ? "Sending…" : "Notify Parent"}</span>
                        </button>
                      )}

                      <div className="flex items-center gap-1.5">
                        <StatusBtn
                          label="P"
                          title="Mark Present"
                          active={status === "PRESENT"}
                          activeClass="bg-emerald-600 border-emerald-600 text-white shadow-sm"
                          onClick={() => setStatus(student.studentId, "PRESENT")}
                        />
                        <StatusBtn
                          label="L"
                          title="Mark On-Leave"
                          active={status === "LEAVE"}
                          activeClass="bg-amber-500 border-amber-500 text-white shadow-sm"
                          onClick={() => setStatus(student.studentId, "LEAVE")}
                        />
                        <StatusBtn
                          label="A"
                          title="Mark Absent"
                          active={status === "ABSENT"}
                          activeClass="bg-rose-600 border-rose-600 text-white shadow-sm"
                          onClick={() => setStatus(student.studentId, "ABSENT")}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || data.students.length === 0}
              className="inline-flex h-12 w-full max-w-sm cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-8 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaSync className={isSaving ? "animate-spin" : ""} />
              {isSaving
                ? "Saving Sheet..."
                : data.alreadyTaken
                  ? "Update Attendance Sheet"
                  : "Save Attendance Sheet"}
            </button>

            {absentStudents.length > 0 && (
              <button
                type="button"
                onClick={() => void handleSendAllAbsentNotices()}
                disabled={isSendingWhatsApp}
                className="inline-flex h-12 w-full max-w-sm cursor-pointer items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-6 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <IoLogoWhatsapp size={16} className="text-emerald-600" />
                {isSendingWhatsApp
                  ? "Dispatching WhatsApp..."
                  : `Notify ${absentStudents.length} Absent Parents`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({
  badgeClass,
  dotClass,
  label,
  count,
}: {
  badgeClass: string;
  dotClass: string;
  label: string;
  count: number;
}) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold ${badgeClass}`}>
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      <span>{label}: <strong>{count}</strong></span>
    </span>
  );
}

function QuickBtn({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
    >
      {label}
    </button>
  );
}

function StatusBtn({
  label,
  title,
  active,
  activeClass,
  onClick,
}: {
  label: string;
  title: string;
  active: boolean;
  activeClass: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`h-10 w-10 cursor-pointer touch-manipulation rounded-xl border text-xs font-black transition ${
        active
          ? activeClass
          : "border-slate-200 text-slate-400 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-600"
      }`}
    >
      {label}
    </button>
  );
}
