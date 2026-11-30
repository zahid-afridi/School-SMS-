"use client";

import PageLoader from "@/app/components/PageLoader";
import Link from "next/link";
import {
  FaUserGraduate,
  FaUsers,
  FaMoneyBillWave,
  FaExclamationCircle,
  FaCalendarAlt,
  FaPlus,
  FaHandHoldingUsd,
  FaClipboardCheck,
  FaFileInvoiceDollar,
  FaChartBar,
  FaGraduationCap,
  FaArrowUp,
  FaChevronRight,
  FaReceipt,
} from "react-icons/fa";
import { useGetDashboardStatsQuery } from "@/redux/features/dashboard/dashboardApi";

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function KpiCard({
  label,
  value,
  icon,
  href,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group block min-w-0 rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-sky-300 hover:shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-500">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-500 transition-colors group-hover:border-sky-100 group-hover:bg-sky-50 group-hover:text-sky-600">
          {icon}
        </span>
      </div>
    </Link>
  );
}

function AttendancePanel({
  title,
  summary,
  href,
}: {
  title: string;
  summary: {
    present: number;
    leave: number;
    absent: number;
    marked: number;
    total: number;
    percentage: number;
  };
  href: string;
}) {
  const pct = Math.min(100, Math.max(0, summary.percentage ?? 0));

  return (
    <div className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="min-w-0 truncate text-sm font-semibold text-slate-900 sm:text-base">
            {title}
          </h3>
          <Link
            href={href}
            className="shrink-0 text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline"
          >
            View
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-sm">
          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-slate-500">Present</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
              {summary.present}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-xs font-medium text-slate-500">Leave</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
              {summary.leave}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span className="text-xs font-medium text-slate-500">Absent</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
              {summary.absent}
            </p>
          </div>

          <div className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              <span className="text-xs font-medium text-slate-500">Marked</span>
            </div>
            <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
              {summary.marked}/{summary.total}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-sky-600 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, refetch, isFetching } =
    useGetDashboardStatsQuery();

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <PageLoader compact label="Loading dashboard" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-4">
        <p className="text-center text-sm text-rose-600">
          Failed to load dashboard.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="cursor-pointer rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Dashboard
          </h1>
          {isFetching ? (
            <span className="text-xs text-slate-400">Refreshing…</span>
          ) : null}
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center">
          <Link
            href="/dashboard/students/Add-students"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FaPlus size={11} className="text-slate-500" /> Add Student
          </Link>
          <Link
            href="/dashboard/fees/collect"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-700"
          >
            <FaHandHoldingUsd size={14} /> Collect Fees
          </Link>
        </div>
      </div>

      {/* 4-Card KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Students"
          value={data.counts.activeStudents.toLocaleString()}
          icon={<FaUserGraduate size={16} />}
          href="/dashboard/students"
        />
        <KpiCard
          label="Staff & Teachers"
          value={data.counts.staff.toLocaleString()}
          icon={<FaUsers size={16} />}
          href="/dashboard/employees/all"
        />
        <KpiCard
          label="Fees Collected"
          value={money(data.fees.totalCollected)}
          icon={<FaMoneyBillWave size={16} />}
          href="/dashboard/fees"
        />
        <KpiCard
          label="Outstanding Fees"
          value={money(data.fees.totalOutstanding)}
          icon={<FaExclamationCircle size={16} />}
          href="/dashboard/fees/dues"
        />
      </div>

      {/* Attendance & Quick Actions */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="grid min-w-0 grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-2">
          <AttendancePanel
            title={`Student Attendance · ${formatDate(data.attendance.date)}`}
            summary={data.attendance.students}
            href="/dashboard/attendance/students/mark"
          />
          <AttendancePanel
            title={`Staff Attendance · ${formatDate(data.attendance.date)}`}
            summary={data.attendance.staff}
            href="/dashboard/reports/staff-monthly-attendance"
          />
        </div>

        <div className="flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900 sm:text-base">
              Quick Actions
            </h3>
            <div className="space-y-1.5 text-sm">
              <QuickLink
                href="/dashboard/attendance/students/mark"
                icon={<FaClipboardCheck size={13} />}
                label="Mark student attendance"
              />
              <QuickLink
                href="/dashboard/fees/generate"
                icon={<FaFileInvoiceDollar size={13} />}
                label="Generate monthly fees"
              />
              <QuickLink
                href="/dashboard/reports"
                icon={<FaChartBar size={13} />}
                label="Open reports"
              />
              <QuickLink
                href="/dashboard/exams"
                icon={<FaGraduationCap size={13} />}
                label="Manage exams"
              />
              <QuickLink
                href="/dashboard/students/promote"
                icon={<FaArrowUp size={13} />}
                label="Promote students"
              />
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
            <span className="text-xs font-medium text-slate-500">
              Today&apos;s collections
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {money(data.fees.today.collected)}
            </span>
          </div>
        </div>
      </div>

      {/* Recent Payments & Upcoming Exams */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
              Recent Fee Payments
            </h3>
            <Link
              href="/dashboard/reports/fee-collection"
              className="shrink-0 text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentPayments.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center">
              <FaReceipt size={20} className="text-slate-300" />
              <p className="text-sm text-slate-400">No payments recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead className="bg-slate-50 text-left text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Receipt</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-slate-800">
                          {payment.student.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDateTime(payment.paidAt)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-slate-600 tabular-nums">
                        {payment.receiptNo}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-slate-600">
                        {payment.method.replaceAll("_", " ")}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                        {money(payment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900 sm:text-base">
              Upcoming Exams
            </h3>
            <Link
              href="/dashboard/exams"
              className="shrink-0 text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline"
            >
              View all
            </Link>
          </div>
          {data.exams.upcoming.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center">
              <FaCalendarAlt size={20} className="text-slate-300" />
              <p className="text-sm text-slate-400">
                No upcoming exams scheduled.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.exams.upcoming.map((exam) => (
                <div
                  key={exam.id}
                  className="flex items-start gap-3 px-5 py-3.5"
                >
                  <FaCalendarAlt className="mt-1 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <p className="break-words font-medium text-slate-800">
                      {exam.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDate(exam.startDate)}
                      {exam.endDate ? ` – ${formatDate(exam.endDate)}` : ""} ·{" "}
                      {exam.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon,
  label,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 text-slate-400 transition-colors group-hover:text-sky-600">
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
      <FaChevronRight
        size={10}
        className="shrink-0 text-slate-300 transition-colors group-hover:text-slate-500"
      />
    </Link>
  );
}
