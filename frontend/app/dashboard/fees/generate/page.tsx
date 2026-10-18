"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaPrint,
  FaFileInvoiceDollar,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaGraduationCap,
  FaUsers,
  FaArrowRight,
} from "react-icons/fa";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import {
  useGenerateFeeInvoicesMutation,
  useRemoveFeeInvoicesMutation,
} from "@/redux/features/fees/feeApi";
import InvoiceChallanModal from "../components/InvoiceChallanModal";
import FeeNavHeader from "../components/FeeNavHeader";
import StudentFeePicker from "../components/StudentFeePicker";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

type GenMode = "MONTH" | "CALENDAR_YEAR" | "ACADEMIC_YEAR" | "RANGE";

export default function GenerateFeesPage() {
  const now = new Date();
  const { data: classes = [] } = useGetAllClassesQuery();
  const [generate, { isLoading }] = useGenerateFeeInvoicesMutation();
  const [removeBills, { isLoading: removing }] = useRemoveFeeInvoicesMutation();

  const [mode, setMode] = useState<GenMode>("MONTH");
  const [billingMonth, setBillingMonth] = useState(now.getMonth() + 1);
  const [billingYear, setBillingYear] = useState(now.getFullYear());
  const [fromMonth, setFromMonth] = useState(1);
  const [fromYear, setFromYear] = useState(now.getFullYear());
  const [toMonth, setToMonth] = useState(now.getMonth() + 1);
  const [toYear, setToYear] = useState(now.getFullYear());
  const [classId, setClassId] = useState("");
  const [sectionId, setSectionId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [academicYear, setAcademicYear] = useState(
    `${now.getFullYear()}-${now.getFullYear() + 1}`
  );
  const [dueDate, setDueDate] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-10`
  );
  const [bulkChallanParams, setBulkChallanParams] = useState<{
    classId?: string;
    sectionId?: string;
    billingMonth?: number;
    billingYear?: number;
    academicYear?: string;
  } | null>(null);
  const [result, setResult] = useState<{
    created: number;
    skipped: number;
    monthLabel: string;
    periods?: string[];
  } | null>(null);

  const years = useMemo(() => {
    const y = now.getFullYear();
    const list: number[] = [];
    for (let i = y - 5; i <= y + 5; i++) list.push(i);
    return list;
  }, [now]);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === classId),
    [classes, classId]
  );
  const availableSections = selectedClass?.sections ?? [];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        mode,
        billingMonth: mode === "MONTH" ? billingMonth : undefined,
        billingYear,
        fromMonth: mode === "RANGE" ? fromMonth : undefined,
        fromYear: mode === "RANGE" ? fromYear : undefined,
        toMonth: mode === "RANGE" ? toMonth : undefined,
        toYear: mode === "RANGE" ? toYear : undefined,
        academicYear: academicYear.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
        classId: studentId ? undefined : classId || undefined,
        sectionId: studentId ? undefined : sectionId || undefined,
        studentId: studentId || undefined,
      };

      const res = await generate(payload).unwrap();
      setResult({
        created: res.data.created,
        skipped: res.data.skipped,
        monthLabel: res.data.monthLabel,
        periods: res.data.periods,
      });
      toast.success(res.message);
      if (res.data.skippedError) {
        toast.error(
          `${res.data.skippedError} student(s) skipped — check student enrollments / class tuition`
        );
      }
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to generate invoices"
      );
    }
  };

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Navigation Bar */}
        <FeeNavHeader
          title="Make monthly bills"
          subtitle="The school year runs April to March. A month that already has a bill is skipped. A new student only gets months the school has already generated, starting from the month they joined. Admission, registration, books, and uniform are charged once."
        />

        {/* Main Generation Form */}
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* Mode Selector */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700">
              Billing mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(
                [
                  ["MONTH", "Single month", "Generate for 1 calendar month"],
                  ["ACADEMIC_YEAR", "Academic year", "Apr → Mar session billing"],
                  ["CALENDAR_YEAR", "Calendar year", "Full Jan → Dec session"],
                  ["RANGE", "Custom range", "Specific start & end months"],
                ] as const
              ).map(([value, title, desc]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMode(value)}
                  className={`text-left p-3.5 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                    mode === value
                      ? "border-slate-900 bg-slate-50/70 text-slate-900 shadow-2xs font-semibold"
                      : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-medium"
                  }`}
                >
                  <span className="text-xs font-semibold block">{title}</span>
                  <span className="text-[11px] text-slate-500 mt-0.5">{desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Month / Year Fields */}
          {mode === "MONTH" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <FieldSelect
                label="Billing Month *"
                value={billingMonth}
                onChange={setBillingMonth}
                options={MONTHS.map((m, i) => ({ value: i + 1, label: m }))}
              />
              <FieldSelect
                label="Billing Year *"
                value={billingYear}
                onChange={setBillingYear}
                options={years.map((y) => ({ value: y, label: String(y) }))}
              />
            </div>
          )}

          {(mode === "CALENDAR_YEAR" || mode === "ACADEMIC_YEAR") && (
            <div className="pt-2 border-t border-slate-100">
              <FieldSelect
                label={
                  mode === "ACADEMIC_YEAR"
                    ? "Academic Year Session *"
                    : "Calendar Year *"
                }
                value={billingYear}
                onChange={setBillingYear}
                options={years.map((y) => ({
                  value: y,
                  label:
                    mode === "ACADEMIC_YEAR"
                      ? `${y}–${y + 1} (Apr ${y} → Mar ${y + 1})`
                      : String(y),
                }))}
              />
            </div>
          )}

          {mode === "RANGE" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <FieldSelect
                label="From Month *"
                value={fromMonth}
                onChange={setFromMonth}
                options={MONTHS.map((m, i) => ({ value: i + 1, label: m }))}
              />
              <FieldSelect
                label="From Year *"
                value={fromYear}
                onChange={setFromYear}
                options={years.map((y) => ({ value: y, label: String(y) }))}
              />
              <FieldSelect
                label="To Month *"
                value={toMonth}
                onChange={setToMonth}
                options={MONTHS.map((m, i) => ({ value: i + 1, label: m }))}
              />
              <FieldSelect
                label="To Year *"
                value={toYear}
                onChange={setToYear}
                options={years.map((y) => ({ value: y, label: String(y) }))}
              />
            </div>
          )}

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label className="block text-xs font-medium text-slate-700">
              One student (optional)
            </label>
            <p className="text-[11px] text-slate-500">
              Leave this empty to bill the class or the whole school. Pick a student to make bills for that child only.
            </p>
            <StudentFeePicker
              selectedStudentId={studentId}
              showHistoryLink={false}
              onSelectStudent={(student) => setStudentId(student?.id ?? "")}
            />
          </div>

          {/* Class and Section Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Target class (Optional)
              </label>
              <select
                value={classId}
                onChange={(e) => {
                  setClassId(e.target.value);
                  setSectionId("");
                }}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-800 transition cursor-pointer"
              >
                <option value="">All classes (School-wide generation)</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.className} — Base Tuition: PKR {c.montlyFee.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Target section (Optional)
              </label>
              <select
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                disabled={!classId || availableSections.length === 0}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-800 transition disabled:bg-slate-100 disabled:text-slate-400 cursor-pointer"
              >
                <option value="">All sections</option>
                {availableSections.map((s) => (
                  <option key={s.id} value={s.id}>
                    Section {s.sectionName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Academic Session and Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Academic session
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="e.g. 2026-2027"
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-800 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Invoice due date *
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-800 transition cursor-pointer"
              />
            </div>
          </div>

          {/* Submit Action Button */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              type="submit"
              disabled={isLoading || removing}
              className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition shadow-xs disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              <FaFileInvoiceDollar size={13} className="text-slate-400" />
              <span>{isLoading ? "Generating invoices..." : "Generate invoices"}</span>
            </button>
            <button
              type="button"
              disabled={isLoading || removing}
              onClick={async () => {
                const scope = studentId
                  ? "the selected student"
                  : classId
                    ? "the selected class"
                    : "every class";
                const when =
                  mode === "MONTH"
                    ? `${MONTHS[billingMonth - 1]} ${billingYear}`
                    : mode === "ACADEMIC_YEAR"
                      ? `the ${billingYear}–${billingYear + 1} school year (April to March)`
                      : mode === "CALENDAR_YEAR"
                        ? `all of ${billingYear}`
                        : "the selected month range";
                if (
                  !window.confirm(
                    `Remove every ${when} bill for ${scope}? Every matching student is cleared together. Money already received stays as advance.`
                  )
                ) {
                  return;
                }
                try {
                  const res = await removeBills({
                    mode,
                    billingMonth: mode === "MONTH" ? billingMonth : undefined,
                    billingYear,
                    fromMonth: mode === "RANGE" ? fromMonth : undefined,
                    fromYear: mode === "RANGE" ? fromYear : undefined,
                    toMonth: mode === "RANGE" ? toMonth : undefined,
                    toYear: mode === "RANGE" ? toYear : undefined,
                    classId: studentId ? undefined : classId || undefined,
                    sectionId: studentId ? undefined : sectionId || undefined,
                    studentId: studentId || undefined,
                  }).unwrap();
                  toast.success(res.message || "Bills removed");
                  setResult(null);
                } catch (err: unknown) {
                  toast.error(
                    (err as { data?: { message?: string } })?.data?.message ??
                      "Failed to remove bills"
                  );
                }
              }}
              className="w-full h-11 rounded-xl border border-rose-200 bg-white text-rose-700 font-medium text-xs hover:bg-rose-50 transition disabled:opacity-50 cursor-pointer"
            >
              {removing ? "Removing bills..." : "Remove these bills for every student"}
            </button>
          </div>
        </form>

        {/* Generation Results Card */}
        {result && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 mb-0.5">
                  <FaCheckCircle className="text-emerald-600" />
                  <span>Invoice generation complete</span>
                </div>
                <h3 className="text-sm font-semibold text-slate-700">
                  {result.monthLabel}
                </h3>
              </div>

              <div className="flex gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                  {result.created} created
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium">
                  {result.skipped} skipped
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Students have been billed based on class tuition rates, active fee structure particulars, and student-specific discount percentages.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              {result.created > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setBulkChallanParams({
                      classId: classId || undefined,
                      sectionId: sectionId || undefined,
                      billingMonth: mode === "MONTH" ? billingMonth : undefined,
                      billingYear,
                      academicYear: academicYear.trim() || undefined,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition cursor-pointer"
                >
                  <FaPrint size={10} className="text-slate-400" />
                  <span>Print challans</span>
                </button>
              )}

              <Link
                href="/dashboard/fees/dues"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 transition cursor-pointer"
              >
                <span>View unpaid bills</span>
                <FaArrowRight size={9} className="text-slate-400" />
              </Link>

              <Link
                href="/dashboard/fees/collect"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition cursor-pointer"
              >
                <span>Collect fee</span>
                <FaArrowRight size={9} className="text-white/70" />
              </Link>
            </div>
          </div>
        )}

        {/* 3-Part Bank Challan Modal */}
        {bulkChallanParams && (
          <InvoiceChallanModal
            bulkParams={bulkChallanParams}
            onClose={() => setBulkChallanParams(null)}
          />
        )}
      </div>
    </div>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  options: Array<{ value: number; label: string }>;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700 mb-1.5">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 bg-white focus:outline-none focus:border-slate-800 transition cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
