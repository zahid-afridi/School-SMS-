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
  return `Rs ${(n ?? 0).toLocaleString()}`;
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
        <FeeNavHeader
          title="Fees"
          subtitle="Money received, and what is due through this month. Later months stay on the bills but are not counted as overdue."
        />

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-4"
            >
              <p className="text-sm text-slate-500">{stat.label}</p>
              <p className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{stat.hint}</p>
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">{data.thisMonth.label}</p>
              <p className="text-lg font-semibold text-slate-900">
                {recoveryRate}% of this month&apos;s fees collected
              </p>
            </div>
            <p className="text-sm text-slate-600">
              {money(collectedThisMonth)} of {money(billedThisMonth)}
            </p>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-slate-800"
              style={{ width: `${Math.max(recoveryRate > 0 ? 2 : 0, recoveryRate)}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Still to collect this month: {money(data.thisMonth.outstanding)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/dashboard/fees/collect"
              className="rounded-lg bg-slate-900 px-3 py-2 text-sm text-white hover:bg-slate-800"
            >
              Collect a fee
            </Link>
            <Link
              href="/dashboard/fees/dues"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              See unpaid bills
            </Link>
            <Link
              href="/dashboard/fees/defaulters"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              See overdue students
            </Link>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent payments
              </h2>
              <p className="text-sm text-slate-500">Latest receipts issued.</p>
            </div>
            <input
              type="search"
              placeholder="Search name or receipt"
              value={paymentSearch}
              onChange={(e) => setPaymentSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-400 sm:w-56"
            />
          </div>

          {filteredPayments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400">
                    <th className="px-5 py-2.5 font-medium">Student</th>
                    <th className="px-3 py-2.5 font-medium">Class</th>
                    <th className="px-3 py-2.5 font-medium">Amount</th>
                    <th className="px-3 py-2.5 font-medium">Date</th>
                    <th className="px-5 py-2.5 text-right font-medium">Receipt</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((p) => (
                    <tr key={p.id} className="border-b border-slate-50 last:border-0">
                      <td className="px-5 py-3">
                        {p.studentId ? (
                          <Link
                            href={`/dashboard/fees/ledger/${p.studentId}`}
                            className="font-medium text-slate-900 hover:underline"
                          >
                            {p.studentName || "Student"}
                          </Link>
                        ) : (
                          <span className="font-medium text-slate-900">
                            {p.studentName || "Student"}
                          </span>
                        )}
                        <span className="mt-0.5 block text-xs text-slate-400">
                          #{p.receiptNo}
                          {p.registrationNo ? ` · ${p.registrationNo}` : ""}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{p.className || "—"}</td>
                      <td className="px-3 py-3 font-medium text-slate-900">
                        {money(p.amount)}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-slate-500">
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
                          className="text-sm text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline disabled:opacity-50"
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
