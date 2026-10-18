"use client";

import PageLoader from "@/app/components/PageLoader";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaCheckCircle,
  FaTimesCircle,
  FaPrint,
  FaBan,
  FaWallet,
  FaUserGraduate,
  FaFileInvoiceDollar,
  FaReceipt,
  FaCalendarAlt,
  FaMoneyBillWave,
} from "react-icons/fa";
import {
  useGetStudentFeeLedgerQuery,
  useLazyGetFeeInvoiceChallanQuery,
  useLazyGetFeePaymentReceiptQuery,
  useVoidFeePaymentMutation,
} from "@/redux/features/fees/feeApi";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { resolveUploadUrl } from "@/lib/apiBase";
import type {
  FeeChallanData,
  FeeReceiptData,
} from "@/redux/features/fees/feeTypes";
import FeeReceiptModal from "../../components/FeeReceiptModal";
import InvoiceChallanModal from "../../components/InvoiceChallanModal";

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
}

export default function StudentFeeLedgerPage() {
  const params = useParams();
  const studentId = String(params.studentId ?? "");
  const { data: school } = useGetMySchoolQuery();
  const schoolName = school?.name?.trim() || "School SMS";
  const schoolLogo = resolveUploadUrl(school?.logoUrl) || "/images.png";
  const schoolAddress = school?.address || "";
  const schoolPhone = school?.phone || "";
  const schoolEmail = school?.email || "";

  const { data, isLoading, isError, refetch } = useGetStudentFeeLedgerQuery(
    studentId,
    { skip: !studentId }
  );

  const [activeReceipt, setActiveReceipt] = useState<FeeReceiptData | null>(null);
  const [activeChallan, setActiveChallan] = useState<FeeChallanData | null>(null);
  const [getReceipt, { isFetching: loadingReceipt }] =
    useLazyGetFeePaymentReceiptQuery();
  const [getChallan, { isFetching: loadingChallan }] =
    useLazyGetFeeInvoiceChallanQuery();
  const [voidPayment, { isLoading: voiding }] = useVoidFeePaymentMutation();

  const handlePrintChallan = async (invoiceId: string) => {
    try {
      const challanData = await getChallan(invoiceId).unwrap();
      setActiveChallan(challanData);
    } catch {
      toast.error("Failed to load invoice challan");
    }
  };

  const handlePrintReceipt = async (paymentId: string) => {
    try {
      const receiptData = await getReceipt(paymentId).unwrap();
      setActiveReceipt(receiptData);
    } catch {
      toast.error("Failed to load receipt details");
    }
  };

  const handleVoidPayment = async (paymentId: string, receiptNo: string) => {
    const reason = window.prompt(
      `Are you sure you want to VOID payment #${receiptNo}?\nThis will revert all invoice balances and deduct any advance credit.\n\nPlease enter a reason:`,
      "Entered by mistake"
    );
    if (!reason) return;

    try {
      await voidPayment({ id: paymentId, reason }).unwrap();
      toast.success(`Payment #${receiptNo} voided successfully`);
      void refetch();
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to void payment"
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <PageLoader compact label="Loading ledger" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <p className="text-red-500">Failed to load student ledger.</p>
      </div>
    );
  }

  const { student, summary, months, payments } = data;
  const enrollment = student.enrollment;

  return (
    <div className="w-full min-w-0">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4 mb-6 text-sm text-slate-500">
          <Link
            href="/dashboard/fees/ledger"
            className="inline-flex items-center gap-1.5 hover:text-blue-600 transition font-medium"
          >
            <FaArrowLeft size={12} /> Another student
          </Link>
          <span className="text-slate-300">·</span>
          <Link
            href="/dashboard/fees/collect"
            className="hover:text-slate-800 transition"
          >
            Collect a fee
          </Link>
          <span className="text-slate-300">·</span>
          <Link
            href="/dashboard/fees/defaulters"
            className="hover:text-slate-800 transition"
          >
            Overdue
          </Link>
        </div>

        {/* 1. School Header Banner (Screen only) */}
        <div className="print:hidden mb-5 rounded-2xl bg-gradient-to-r from-sky-500 via-sky-400 to-amber-200 p-5 sm:p-6 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-white/95 p-1.5 shadow-xs shrink-0 flex items-center justify-center">
              <img
                src={schoolLogo}
                alt={schoolName}
                className="h-full w-full object-contain rounded-full"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/images.png";
                }}
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white drop-shadow-xs truncate">
                {schoolName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-50 mt-1">
                {schoolAddress && <span>{schoolAddress}</span>}
                {schoolPhone && <span>· Ph: {schoolPhone}</span>}
                {schoolEmail && <span>· {schoolEmail}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white text-slate-800 text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <FaPrint size={12} className="text-slate-500" />
              <span>Print statement</span>
            </button>
            <Link
              href={`/dashboard/fees/collect?studentId=${studentId}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
            >
              <FaMoneyBillWave size={12} />
              <span>Collect fee</span>
            </Link>
          </div>
        </div>

        {/* 2. Official Printable Header (Print view only) */}
        <div className="hidden print:block pb-4 mb-4 border-b-2 border-slate-800">
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <img
                src={schoolLogo}
                alt={schoolName}
                className="h-12 w-12 object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = "/images.png";
                }}
              />
              <div>
                <h1 className="text-lg font-bold uppercase tracking-tight text-slate-900">
                  {schoolName}
                </h1>
                <p className="text-[10.5px] text-slate-500">
                  {schoolAddress}
                  {schoolPhone && ` · Tel: ${schoolPhone}`}
                  {schoolEmail && ` · Email: ${schoolEmail}`}
                </p>
              </div>
            </div>

            <div className="text-right text-[10.5px] text-slate-500">
              <span className="font-bold text-slate-900 uppercase block text-xs">
                Fee Ledger & Statement
              </span>
              <span>Date: {new Date().toLocaleDateString()}</span>
            </div>
          </div>

          {/* Student Metadata Box on Print */}
          <div className="grid grid-cols-2 gap-4 pt-3 text-[11px]">
            <div className="space-y-1">
              <div className="flex gap-2">
                <span className="text-slate-500 w-24">Student:</span>
                <span className="font-bold text-slate-900">{student.name}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500 w-24">Registration:</span>
                <span className="font-mono">{student.registrationNo}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-slate-500 w-24">Class:</span>
                <span>
                  {enrollment?.class.className}
                  {enrollment?.section ? `-${enrollment.section.sectionName}` : ""}
                  {enrollment?.rollNo ? ` (Roll #${enrollment.rollNo})` : ""}
                </span>
              </div>
            </div>

            <div className="space-y-1 text-right">
              <div className="flex justify-end gap-2">
                <span className="text-slate-500">Total Invoiced:</span>
                <span className="font-bold text-slate-900">{money(summary.totalBilled)}</span>
              </div>
              <div className="flex justify-end gap-2">
                <span className="text-slate-500">Total Settled:</span>
                <span className="font-bold text-emerald-700">{money(summary.totalPaid)}</span>
              </div>
              <div className="flex justify-end gap-2">
                <span className="text-slate-500">Due now:</span>
                <span className="font-bold text-rose-600">{money(summary.dueNowBalance ?? summary.totalBalance)}</span>
              </div>
              {(summary.advanceBalance ?? 0) > 0 && (
                <div className="flex justify-end gap-2">
                  <span className="text-slate-500">Advance Credit:</span>
                  <span className="font-bold text-amber-600">{money(summary.advanceBalance)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. Student Profile Card (Screen only) */}
        <div className="print:hidden bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="h-14 w-14 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
                {student.photoUrl ? (
                  <img
                    src={resolveUploadUrl(student.photoUrl) ?? ""}
                    alt={student.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FaUserGraduate size={24} className="text-sky-500" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">
                    {student.name}
                  </h2>
                  <span className="rounded-md bg-sky-50 border border-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800">
                    #{student.registrationNo}
                  </span>
                </div>

                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  {enrollment ? (
                    <span>
                      <strong>{enrollment.class.className}</strong>
                      {enrollment.section ? `-${enrollment.section.sectionName}` : ""}
                      {enrollment.rollNo ? ` · Roll #${enrollment.rollNo}` : ""}
                    </span>
                  ) : (
                    "No Current Class"
                  )}
                  {student.contactPhone ? ` · Ph: ${student.contactPhone}` : ""}
                </p>

                {enrollment && (
                  <p className="text-[11px] text-slate-400 mt-1">
                    Academic Year: {enrollment.academicYear} · Fee Discount:{" "}
                    {enrollment.feeDiscount}% · Base Monthly Tuition:{" "}
                    {money(enrollment.class.montlyFee)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Current Balance
              </span>
              <span
                className={`text-lg font-bold ${
                  summary.totalBalance > 0 ? "text-rose-600" : "text-emerald-600"
                }`}
              >
                {money(summary.totalBalance)}
              </span>
            </div>
          </div>
        </div>

        {/* 4. Pastel KPI Stat Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          <MiniStat
            label="Total Invoiced"
            value={money(summary.totalBilled)}
            tone="sky"
            icon={<FaFileInvoiceDollar size={14} />}
          />
          <MiniStat
            label="Total Settled"
            value={money(summary.totalPaid)}
            tone="emerald"
            icon={<FaReceipt size={14} />}
          />
          <MiniStat
            label="Due now"
            value={money(summary.dueNowBalance ?? summary.totalBalance)}
            tone={(summary.dueNowBalance ?? summary.totalBalance) > 0 ? "rose" : "slate"}
            icon={<FaBan size={14} />}
          />
          <MiniStat
            label="Advance Wallet"
            value={money(summary.advanceBalance ?? 0)}
            tone="amber"
            icon={<FaWallet size={14} />}
          />
          <MiniStat
            label="Months Status"
            value={`${summary.paidMonths} Paid / ${summary.unpaidMonths} Due`}
            tone="peach"
            icon={<FaCalendarAlt size={14} />}
          />
        </div>

        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Month-wise Invoices
        </h2>
        {months.length === 0 ? (
          <p className="text-slate-400 mb-8">
            No invoices yet. Generate monthly fees first.
          </p>
        ) : (
          <div className="space-y-3 mb-10">
            {months.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {m.isPaid ? (
                        <FaCheckCircle className="text-emerald-600" />
                      ) : (
                        <FaTimesCircle className="text-rose-500" />
                      )}
                      <p className="font-semibold text-slate-900 text-sm">
                        {m.monthLabel}
                      </p>
                      <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
                        {m.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">#{m.invoiceNo}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="text-slate-500">Total: {money(m.totalAmount)}</p>
                    <p className="text-emerald-700 font-medium">Paid: {money(m.paidAmount)}</p>
                    <p className="text-slate-900 font-bold mt-0.5">
                      Due: {money(m.balanceAmount)}
                    </p>
                    <div className="print:hidden flex items-center gap-2 mt-2 justify-end">
                      <button
                        type="button"
                        onClick={() => handlePrintChallan(m.id)}
                        disabled={loadingChallan}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                        title="Print Monthly Challan"
                      >
                        <FaPrint size={10} className="text-slate-400" /> Challan
                      </button>
                      {m.balanceAmount > 0 && (
                        <Link
                          href={`/dashboard/fees/collect?studentId=${studentId}&invoiceId=${m.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition cursor-pointer"
                        >
                          Collect
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
                {m.items?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs text-slate-500">
                    {m.items.map((item) => (
                      <div key={item.id} className="flex justify-between gap-2">
                        <span>
                          {item.isDiscount ? `− ${item.label}` : item.label}
                        </span>
                        <span>{money(item.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <h2 className="text-lg font-semibold text-slate-900 mb-3">
          Payment History
        </h2>
        {payments.length === 0 ? (
          <p className="text-slate-400">No payments recorded yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full min-w-[700px] text-sm">
              <thead className="bg-slate-50 text-slate-500 text-left">
                <tr>
                  <th className="px-4 py-3">Receipt</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Applied to</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => {
                  const isVoided = p.status === "VOIDED";
                  return (
                    <tr
                      key={p.id}
                      className={`border-t border-slate-100 ${
                        isVoided ? "bg-slate-50/70 opacity-75" : ""
                      }`}
                    >
                      <td className="px-4 py-3 font-medium">
                        <span className={isVoided ? "line-through text-slate-400" : ""}>
                          {p.receiptNo}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {new Date(p.paidAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">{p.method.replace("_", " ")}</td>
                      <td className="px-4 py-3">
                        {isVoided ? (
                          <span
                            title={p.voidReason || "Voided by admin"}
                            className="text-xs px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold cursor-help"
                          >
                            VOIDED
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                            PAID
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        {p.allocations
                          ?.map((a) => a.invoice.invoiceNo)
                          .join(", ") || (
                          <span className="italic text-emerald-700">
                            Advance Wallet Deposit
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        <span
                          className={
                            isVoided
                              ? "line-through text-slate-400"
                              : "text-emerald-700"
                          }
                        >
                          {money(p.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handlePrintReceipt(p.id)}
                          disabled={loadingReceipt}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 mr-2"
                          title="Print Receipt / Challan"
                        >
                          <FaPrint size={14} />
                        </button>
                        {!isVoided && (
                          <button
                            type="button"
                            onClick={() => handleVoidPayment(p.id, p.receiptNo)}
                            disabled={voiding}
                            className="p-1.5 rounded-lg text-rose-600 hover:text-rose-800 hover:bg-rose-50"
                            title="Void Payment"
                          >
                            <FaBan size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Receipt Modal */}
      <FeeReceiptModal
        receipt={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />

      {/* Printable Challan Modal */}
      <InvoiceChallanModal
        challan={activeChallan}
        challans={null}
        onClose={() => setActiveChallan(null)}
      />
    </div>
  );
}

function MiniStat({
  label,
  value,
  tone = "slate",
  icon,
}: {
  label: string;
  value: string;
  tone?: "sky" | "emerald" | "rose" | "amber" | "peach" | "slate";
  icon?: React.ReactNode;
}) {
  const toneStyles = {
    sky: "bg-sky-50 border-sky-100 text-slate-900 icon-bg:bg-sky-100 icon-text:text-sky-600",
    emerald: "bg-emerald-50 border-emerald-100 text-slate-900 icon-bg:bg-emerald-100 icon-text:text-emerald-600",
    rose: "bg-rose-50 border-rose-100 text-rose-950 icon-bg:bg-rose-100 icon-text:text-rose-600",
    amber: "bg-amber-50 border-amber-100 text-slate-900 icon-bg:bg-amber-100 icon-text:text-amber-600",
    peach: "bg-orange-50 border-orange-100 text-slate-900 icon-bg:bg-orange-100 icon-text:text-orange-500",
    slate: "bg-slate-50 border-slate-200/80 text-slate-900 icon-bg:bg-slate-100 icon-text:text-slate-500",
  }[tone];

  const iconClasses = {
    sky: "bg-sky-100 text-sky-600",
    emerald: "bg-emerald-100 text-emerald-600",
    rose: "bg-rose-100 text-rose-600",
    amber: "bg-amber-100 text-amber-600",
    peach: "bg-orange-100 text-orange-500",
    slate: "bg-slate-100 text-slate-500",
  }[tone];

  const valClasses = {
    sky: "text-slate-900",
    emerald: "text-emerald-700",
    rose: "text-rose-600",
    amber: "text-amber-700",
    peach: "text-slate-900",
    slate: "text-slate-900",
  }[tone];

  return (
    <div className={`p-3.5 rounded-xl border flex items-center gap-3 transition ${toneStyles}`}>
      {icon && (
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconClasses}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <span className="block text-[10.5px] font-medium text-slate-500 uppercase tracking-wider truncate">
          {label}
        </span>
        <span className={`text-sm sm:text-base font-bold mt-0.5 block truncate ${valClasses}`}>
          {value}
        </span>
      </div>
    </div>
  );
}
