"use client";

import { useMemo, useState } from "react";
import PageLoader from "@/app/components/PageLoader";
import Link from "next/link";
import {
  Banknote,
  Calendar,
  AlertCircle,
  Users,
  Search,
  Printer,
} from "lucide-react";
import {
  useGetFeesDashboardQuery,
  useLazyGetFeePaymentReceiptQuery,
} from "@/redux/features/fees/feeApi";
import type { FeeReceiptData } from "@/redux/features/fees/feeTypes";
import FeeReceiptModal from "./components/FeeReceiptModal";
import FeeNavHeader from "./components/FeeNavHeader";

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString("en-PK")}`;
}

export default function FeesOverviewPage() {
  const { data, isLoading, isError } = useGetFeesDashboardQuery();
  const [activeReceipt, setActiveReceipt] = useState<FeeReceiptData | null>(null);
  const [paymentSearch, setPaymentSearch] = useState("");
  const [getReceipt, { isFetching: loadingReceipt }] =
    useLazyGetFeePaymentReceiptQuery();

  const filteredPayments = useMemo(() => {
    if (!data?.recentPayments) return [];
    const q = paymentSearch.trim().toLowerCase();
    if (!q) return data.recentPayments;
    return data.recentPayments.filter(
      (p) =>
        p.receiptNo.toLowerCase().includes(q) ||
        (p.studentName && p.studentName.toLowerCase().includes(q)) ||
        (p.registrationNo && p.registrationNo.toLowerCase().includes(q)) ||
        (p.className && p.className.toLowerCase().includes(q))
    );
  }, [data?.recentPayments, paymentSearch]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <PageLoader compact label="Loading fees" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-[#E4E4E7] bg-white p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <h3 className="text-base font-semibold text-[#18181B]">
          Fees could not be loaded
        </h3>
        <p className="mt-1 text-sm text-[#71717A]">
          Check the connection and open this page again.
        </p>
      </div>
    );
  }

  const billedThisMonth = data.thisMonth.billed || 0;
  const collectedThisMonth = data.thisMonth.collected || 0;
  const recoveryRate =
    billedThisMonth > 0
      ? Math.min(100, Math.round((collectedThisMonth / billedThisMonth) * 100))
      : 0;

  const stats = [
    {
      label: "Collected today",
      value: money(data.today.collected),
      hint: `${data.today.paymentCount} receipt${data.today.paymentCount === 1 ? "" : "s"}`,
      icon: Banknote,
    },
    {
      label: "Collected this month",
      value: money(data.thisMonth.collected),
      hint: data.thisMonth.label,
      icon: Calendar,
    },
    {
      label: "Due now",
      value: money(data.totalOutstanding),
      hint: `${data.unpaidInvoiceCount ?? 0} open bill${(data.unpaidInvoiceCount ?? 0) === 1 ? "" : "s"}`,
      icon: AlertCircle,
    },
    {
      label: "Students overdue",
      value: String(data.defaulterCount),
      hint: money(data.overdueInvoices?.amount ?? 0),
      icon: Users,
    },
  ];

  return (
    <div className="w-full min-w-0 space-y-6 pb-10">
      <FeeNavHeader
        title="Fees"
        actions={
          <Link
            href="/dashboard/fees/collect"
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[10px] bg-[#4F46E5] px-4 text-sm font-medium text-white transition-colors hover:bg-[#4338CA]"
          >
            <Banknote className="h-4 w-4" strokeWidth={1.75} />
            Collect Fees
          </Link>
        }
      />

      {/* 4 KPI Cards (Max 4, bare monochrome icons) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#71717A]">{stat.label}</p>
                <Icon className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.5} />
              </div>
              <p className="mt-2.5 text-2xl font-bold tracking-tight text-[#18181B] tabular-nums sm:text-[28px]">
                {stat.value}
              </p>
              <p className="mt-1.5 text-xs text-[#71717A] tabular-nums">{stat.hint}</p>
            </div>
          );
        })}
      </section>

      {/* Monthly Collection Progress */}
      <section className="rounded-xl border border-[#E4E4E7] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:p-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#71717A]">{data.thisMonth.label}</p>
            <p className="mt-0.5 text-base font-semibold tracking-tight text-[#18181B] tabular-nums">
              {recoveryRate}% of this month&apos;s fees collected
            </p>
          </div>
          <p className="text-sm font-medium text-[#27272A] tabular-nums">
            {money(collectedThisMonth)} of {money(billedThisMonth)}
          </p>
        </div>

        <div className="mt-3.5 h-2 overflow-hidden rounded-full bg-[#F4F4F5]">
          <div
            className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
            style={{ width: `${Math.max(recoveryRate > 0 ? 2 : 0, recoveryRate)}%` }}
          />
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-[#71717A] tabular-nums">
            Remaining this month: {money(data.thisMonth.outstanding)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/fees/dues"
              className="inline-flex h-9 cursor-pointer items-center rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#F4F4F5]"
            >
              Monthly dues
            </Link>
            <Link
              href="/dashboard/fees/defaulters"
              className="inline-flex h-9 cursor-pointer items-center rounded-[10px] border border-[#E4E4E7] bg-white px-3.5 text-xs font-medium text-[#27272A] transition-colors hover:bg-[#F4F4F5]"
            >
              Overdue students
            </Link>
          </div>
        </div>
      </section>

      {/* Recent Payments Table */}
      <section className="overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col gap-3 border-b border-[#F4F4F5] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-semibold tracking-tight text-[#18181B]">
            Recent payments
          </h2>
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#71717A]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              placeholder="Search name or receipt"
              value={paymentSearch}
              onChange={(e) => setPaymentSearch(e.target.value)}
              className="h-9 w-full rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] pl-8 pr-3 text-sm text-[#27272A] outline-none transition-colors focus:border-[#4F46E5] focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/15"
            />
          </div>
        </div>

        {filteredPayments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F4F4F5] text-xs font-medium text-[#71717A]">
                <tr>
                  <th className="px-5 py-2.5">Student</th>
                  <th className="px-3 py-2.5">Class</th>
                  <th className="px-3 py-2.5 text-right">Amount</th>
                  <th className="px-3 py-2.5">Date</th>
                  <th className="px-5 py-2.5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F5]">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-[#FAFAFA]">
                    <td className="px-5 py-3">
                      {p.studentId ? (
                        <Link
                          href={`/dashboard/fees/ledger/${p.studentId}`}
                          className="font-medium text-[#18181B] hover:text-[#4F46E5] hover:underline"
                        >
                          {p.studentName || "Student"}
                        </Link>
                      ) : (
                        <span className="font-medium text-[#18181B]">
                          {p.studentName || "Student"}
                        </span>
                      )}
                      <span className="mt-0.5 block font-mono text-xs text-[#71717A] tabular-nums">
                        #{p.receiptNo}
                        {p.registrationNo ? ` · ${p.registrationNo}` : ""}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[#52525B]">{p.className || "—"}</td>
                    <td className="px-3 py-3 text-right font-semibold text-[#18181B] tabular-nums">
                      {money(p.amount)}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-[#71717A] tabular-nums">
                      {new Date(p.paidAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const rec = await getReceipt(p.id).unwrap();
                            setActiveReceipt(rec);
                          } catch {
                            /* receipt errors surface from the api */
                          }
                        }}
                        disabled={loadingReceipt}
                        className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#4F46E5] hover:text-[#4338CA] hover:underline disabled:opacity-50"
                      >
                        <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="px-5 py-10 text-center text-sm text-[#71717A]">
            {paymentSearch
              ? "No receipts match that search."
              : "No payments recorded yet."}
          </p>
        )}
      </section>

      <FeeReceiptModal
        receipt={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />
    </div>
  );
}
