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
  FaSms,
  FaChevronRight,
  FaReceipt,
} from "react-icons/fa";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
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
  meta,
  icon,
  href,
}: {
  label: string;
  value: string;
  meta: string;
  icon: React.ReactNode;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group block min-w-0 rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:border-[#D4D4D8]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-[#71717A]">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-[-0.025em] text-[#18181B] tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        <span className="mt-0.5 shrink-0 text-[#71717A] transition-colors group-hover:text-[#4F46E5]">
          {icon}
        </span>
      </div>
      <p className="mt-3 truncate border-t border-[#F4F4F5] pt-2.5 text-xs text-[#71717A] tabular-nums">
        {meta}
      </p>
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
    <div className="flex h-full min-w-0 flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <h3 className="min-w-0 truncate text-sm font-semibold tracking-[-0.01em] text-[#18181B]">
            {title}
          </h3>
          <Link
            href={href}
            className="shrink-0 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
          >
            View
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-sm">
          <div className="rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span className="text-xs font-medium text-[#71717A]">Present</span>
            </div>
            <p className="mt-1 text-lg font-bold text-[#18181B] tabular-nums">
              {summary.present}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-xs font-medium text-[#71717A]">Leave</span>
            </div>
            <p className="mt-1 text-lg font-bold text-[#18181B] tabular-nums">
              {summary.leave}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-600" />
              <span className="text-xs font-medium text-[#71717A]">Absent</span>
            </div>
            <p className="mt-1 text-lg font-bold text-[#18181B] tabular-nums">
              {summary.absent}
            </p>
          </div>

          <div className="rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#A1A1AA]" />
              <span className="text-xs font-medium text-[#71717A]">Marked</span>
            </div>
            <p className="mt-1 text-lg font-bold text-[#18181B] tabular-nums">
              {summary.marked}/{summary.total}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 border-t border-[#F4F4F5] pt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F5]">
          <div
            className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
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
          className="cursor-pointer rounded-[10px] bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
        >
          Retry
        </button>
      </div>
    );
  }

  const monthCollected = data.fees.thisMonth.collected || 0;
  const totalBilled = data.fees.totalBilled || 0;
  const totalCollected = data.fees.totalCollected || 0;
  const totalOutstanding = data.fees.totalOutstanding || 0;
  const overallRecoveryPct =
    totalBilled > 0
      ? Math.min(100, Math.round((totalCollected / totalBilled) * 100))
      : 0;

  const feeChartData = [
    {
      name: data.fees.thisMonth.label,
      Collected: monthCollected,
      Outstanding: data.fees.thisMonth.outstanding || 0,
    },
    {
      name: "Overall",
      Collected: totalCollected,
      Outstanding: totalOutstanding,
    },
  ];

  const donutData =
    totalCollected + totalOutstanding > 0
      ? [
          { name: "Collected", value: totalCollected, color: "#4F46E5" },
          { name: "Outstanding", value: totalOutstanding, color: "#E4E4E7" },
        ]
      : [{ name: "No data", value: 1, color: "#F4F4F5" }];

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#18181B]">
            Dashboard
          </h1>
          {isFetching ? (
            <span className="text-xs text-[#71717A]">Refreshing…</span>
          ) : null}
        </div>

        <div className="grid w-full grid-cols-2 gap-3 sm:flex sm:w-auto sm:items-center">
          <Link
            href="/dashboard/students/Add-students"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#E4E4E7] bg-white px-4 text-sm font-medium text-[#27272A] transition-colors hover:bg-[#F4F4F5]"
          >
            <FaPlus size={11} className="text-[#71717A]" /> Add Student
          </Link>
          <Link
            href="/dashboard/fees/collect"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#4F46E5] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
          >
            <FaHandHoldingUsd size={14} /> Collect Fees
          </Link>
        </div>
      </div>

      {/* 4-Card KPI Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Students"
          value={data.counts.activeStudents.toLocaleString()}
          meta={`${data.counts.classes} classes · ${data.counts.sections} sections`}
          icon={<FaUserGraduate size={16} />}
          href="/dashboard/students"
        />
        <KpiCard
          label="Staff & Teachers"
          value={data.counts.staff.toLocaleString()}
          meta={`${data.counts.teachers} teachers`}
          icon={<FaUsers size={16} />}
          href="/dashboard/employees/all"
        />
        <KpiCard
          label="Fees Collected"
          value={money(totalCollected)}
          meta={`Today: ${money(data.fees.today.collected)}`}
          icon={<FaMoneyBillWave size={16} />}
          href="/dashboard/fees"
        />
        <KpiCard
          label="Outstanding Fees"
          value={money(totalOutstanding)}
          meta={`${data.fees.unpaidInvoiceCount} open · ${data.fees.defaulterCount} overdue`}
          icon={<FaExclamationCircle size={16} />}
          href="/dashboard/fees/dues"
        />
      </div>

      {/* Analytical Graphs Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#18181B]">
              Fee Collection Overview
            </h3>
            <div className="flex items-center gap-4 text-xs text-[#71717A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#4F46E5]" />
                Collected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#D4D4D8]" />
                Outstanding
              </span>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={feeChartData}
                margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                barGap={8}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F4F4F5" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "#71717A" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#71717A" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)
                  }
                />
                <Tooltip
                  formatter={(value) => money(Number(value ?? 0))}
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E4E4E7",
                    fontSize: "12px",
                  }}
                />
                <Bar
                  dataKey="Collected"
                  fill="#4F46E5"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
                <Bar
                  dataKey="Outstanding"
                  fill="#D4D4D8"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#18181B]">
              Fee Recovery
            </h3>
            <Link
              href="/dashboard/fees/reports"
              className="text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
            >
              Reports
            </Link>
          </div>

          <div className="relative mx-auto my-2 h-44 w-44">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  innerRadius={54}
                  outerRadius={74}
                  paddingAngle={totalCollected > 0 && totalOutstanding > 0 ? 3 : 0}
                  stroke="none"
                >
                  {donutData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tracking-[-0.025em] text-[#18181B] tabular-nums">
                {overallRecoveryPct}%
              </span>
              <span className="text-[11px] font-medium text-[#71717A]">
                Collected
              </span>
            </div>
          </div>

          <div className="space-y-1.5 border-t border-[#F4F4F5] pt-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#71717A]">
                <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />
                Collected
              </span>
              <span className="font-semibold text-[#18181B] tabular-nums">
                {money(totalCollected)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#71717A]">
                <span className="h-2 w-2 rounded-full bg-[#D4D4D8]" />
                Outstanding
              </span>
              <span className="font-semibold text-[#18181B] tabular-nums">
                {money(totalOutstanding)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:col-span-2">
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

        <div className="flex h-full min-w-0 flex-col justify-between rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-[-0.01em] text-[#18181B]">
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
                href="/dashboard/messages/compose"
                icon={<FaSms size={13} />}
                label="Send SMS message"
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
            </div>
          </div>

          <div className="mt-4 rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] p-3.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-[#71717A]">
                Today&apos;s collections
              </span>
              <span className="text-base font-bold text-[#18181B] tabular-nums">
                {money(data.fees.today.collected)}
              </span>
            </div>
            <p className="mt-0.5 text-right text-xs text-[#71717A] tabular-nums">
              {data.fees.today.paymentCount} receipt(s)
            </p>
          </div>
        </div>
      </div>

      {/* Recent Payments & Upcoming Exams */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-2 border-b border-[#F4F4F5] px-5 py-3.5">
            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#18181B] sm:text-base">
              Recent Fee Payments
            </h3>
            <Link
              href="/dashboard/reports/fee-collection"
              className="shrink-0 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
            >
              View all
            </Link>
          </div>
          {data.recentPayments.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center">
              <FaReceipt size={20} className="text-[#D4D4D8]" />
              <p className="text-sm text-[#71717A]">No payments recorded yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead className="bg-[#F4F4F5] text-left text-xs font-medium text-[#71717A]">
                  <tr>
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Receipt</th>
                    <th className="px-4 py-2.5">Method</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F5]">
                  {data.recentPayments.map((payment) => (
                    <tr key={payment.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-2.5">
                        <Link
                          href={`/dashboard/fees/ledger/${payment.student.id}`}
                          className="font-medium text-[#27272A] hover:text-[#4F46E5] hover:underline"
                        >
                          {payment.student.name}
                        </Link>
                        <p className="text-xs text-[#71717A]">
                          {formatDateTime(payment.paidAt)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-[#71717A] tabular-nums">
                        {payment.receiptNo}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-[#71717A]">
                        {payment.method.replaceAll("_", " ")}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold text-[#18181B] tabular-nums">
                        {money(payment.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between gap-2 border-b border-[#F4F4F5] px-5 py-3.5">
            <h3 className="text-sm font-semibold tracking-[-0.01em] text-[#18181B] sm:text-base">
              Upcoming Exams
            </h3>
            <Link
              href="/dashboard/exams"
              className="shrink-0 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline"
            >
              View all
            </Link>
          </div>
          {data.exams.upcoming.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-5 py-10 text-center">
              <FaCalendarAlt size={20} className="text-[#D4D4D8]" />
              <p className="text-sm text-[#71717A]">
                No upcoming exams scheduled.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#F4F4F5]">
              {data.exams.upcoming.map((exam) => {
                const start = new Date(exam.startDate);
                const month = start.toLocaleDateString(undefined, { month: "short" });
                const day = start.getDate();
                return (
                  <div
                    key={exam.id}
                    className="flex items-center gap-3.5 px-5 py-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] leading-none">
                      <span className="text-[10px] font-semibold uppercase text-[#71717A]">
                        {month}
                      </span>
                      <span className="mt-0.5 text-sm font-bold text-[#18181B] tabular-nums">
                        {day}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-[#27272A]">
                        {exam.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#71717A]">
                        {formatDate(exam.startDate)}
                        {exam.endDate ? ` – ${formatDate(exam.endDate)}` : ""}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-xs font-medium text-[#71717A]">
                      {exam.status}
                    </span>
                  </div>
                );
              })}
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
      className="group flex items-center justify-between gap-2 rounded-[10px] border border-[#E4E4E7] bg-white px-3 py-2 text-[#27272A] transition-colors hover:bg-[#FAFAFA] hover:text-[#18181B]"
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0 text-[#71717A] transition-colors group-hover:text-[#4F46E5]">
          {icon}
        </span>
        <span className="truncate">{label}</span>
      </span>
      <FaChevronRight
        size={10}
        className="shrink-0 text-[#D4D4D8] transition-colors group-hover:text-[#71717A]"
      />
    </Link>
  );
}
