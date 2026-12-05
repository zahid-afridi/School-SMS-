"use client";

import { useMemo, useState } from "react";
import PageLoader from "@/app/components/PageLoader";
import Link from "next/link";
import {
  useGetFeesDashboardQuery,
  useLazyGetFeePaymentReceiptQuery,
} from "@/redux/features/fees/feeApi";
import type { FeeReceiptData } from "@/redux/features/fees/feeTypes";
import FeeReceiptModal from "./components/FeeReceiptModal";
import FeeNavHeader from "./components/FeeNavHeader";

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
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
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h3 className="text-base font-semibold text-slate-900">
          Fees could not be loaded
        </h3>
        <p className="mt-1 text-sm text-slate-500">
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
    },
    {
      label: "Collected this month",
      value: money(data.thisMonth.collected),
      hint: data.thisMonth.label,
    },
    {
      label: "Due now",
      value: money(data.totalOutstanding),
      hint: `${data.unpaidInvoiceCount ?? 0} open bill${(data.unpaidInvoiceCount ?? 0) === 1 ? "" : "s"}`,
    },
    {
      label: "Students overdue",
      value: String(data.defaulterCount),
      hint: money(data.overdueInvoices?.amount ?? 0),
    },
  ];

  return (
    <div className="w-full min-w-0 pb-10">
      <div className="mx-auto max-w-5xl space-y-6">
        <FeeNavHeader title="Fees" />

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-4"
            >
              <p className="text-xs font-medium text-slate-500">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-400 tabular-nums">{stat.hint}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">{data.thisMonth.label}</p>
              <p className="text-lg font-semibold text-slate-900 tabular-nums">
                {recoveryRate}% of this month&apos;s fees collected
              </p>
            </div>
            <p className="text-sm font-medium text-slate-600 tabular-nums">
              {money(collectedThisMonth)} of {money(billedThisMonth)}
            </p>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-sky-600"
              style={{ width: `${Math.max(recoveryRate > 0 ? 2 : 0, recoveryRate)}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500 tabular-nums">
            Still to collect this month: {money(data.thisMonth.outstanding)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/dashboard/fees/collect"
              className="inline-flex h-10 cursor-pointer items-center rounded-xl bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-700"
            >
              Collect a fee
            </Link>
            <Link
              href="/dashboard/fees/dues"
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              See unpaid bills
            </Link>
            <Link
              href="/dashboard/fees/defaulters"
              className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              See overdue students
            </Link>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent payments
            </h2>
            <input
              type="search"
              placeholder="Search name or receipt"
              value={paymentSearch}
              onChange={(e) => setPaymentSearch(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15 sm:w-60"
            />
          </div>

          {filteredPayments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                  <tr>
                    <th className="px-5 py-2.5">Student</th>
                    <th className="px-3 py-2.5">Class</th>
                    <th className="px-3 py-2.5 text-right">Amount</th>
                    <th className="px-3 py-2.5">Date</th>
                    <th className="px-5 py-2.5 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        {p.studentId ? (
                          <Link
                            href={`/dashboard/fees/ledger/${p.studentId}`}
                            className="font-medium text-slate-900 hover:text-sky-600 hover:underline"
                          >
                            {p.studentName || "Student"}
                          </Link>
                        ) : (
                          <span className="font-medium text-slate-900">
                            {p.studentName || "Student"}
                          </span>
                        )}
                        <span className="mt-0.5 block text-xs text-slate-400 tabular-nums">
                          #{p.receiptNo}
                          {p.registrationNo ? ` · ${p.registrationNo}` : ""}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{p.className || "—"}</td>
                      <td className="px-3 py-3 text-right font-semibold text-slate-900 tabular-nums">
                        {money(p.amount)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-slate-500 tabular-nums">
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
                          className="cursor-pointer text-xs font-medium text-sky-600 hover:text-sky-700 hover:underline disabled:opacity-50"
                        >
                          Print
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-slate-400">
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
    </div>
  );
}
