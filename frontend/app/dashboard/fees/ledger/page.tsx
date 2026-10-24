"use client";

import PageLoader from "@/app/components/PageLoader";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FaPrint,
  FaBan,
  FaWallet,
  FaReceipt,
  FaFileInvoiceDollar,
  FaSearch,
} from "react-icons/fa";
import {
  useGetStudentFeeLedgerQuery,
  useLazyGetFeeInvoiceChallanQuery,
  useLazyGetFeePaymentReceiptQuery,
  useVoidFeePaymentMutation,
} from "@/redux/features/fees/feeApi";
import type {
  FeeChallanData,
  FeeReceiptData,
} from "@/redux/features/fees/feeTypes";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import FeeReceiptModal from "../components/FeeReceiptModal";
import InvoiceChallanModal from "../components/InvoiceChallanModal";
import StudentFeePicker from "../components/StudentFeePicker";
import FeeNavHeader from "../components/FeeNavHeader";
import { resolveUploadUrl } from "@/lib/apiBase";

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
}

export default function StudentFeeHistorySearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh]">
          <PageLoader compact label="Loading student fee history" />
        </div>
      }
    >
      <StudentFeeHistoryInner />
    </Suspense>
  );
}

function StudentFeeHistoryInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetStudentId = searchParams.get("studentId") ?? "";

  const [studentId, setStudentId] = useState(presetStudentId);

  const { data: school } = useGetMySchoolQuery();
  const schoolName = school?.name?.trim() || "School SMS";
  const schoolLogo = resolveUploadUrl(school?.logoUrl) || "/images.png";
  const schoolAddress = school?.address || "";
  const schoolPhone = school?.phone || "";
  const schoolEmail = school?.email || "";

  useEffect(() => {
    if (presetStudentId && presetStudentId !== studentId) {
      setStudentId(presetStudentId);
    }
  }, [presetStudentId, studentId]);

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

  const handleSelectStudent = (id: string) => {
    setStudentId(id);
    if (id) {
      router.push(`/dashboard/fees/ledger?studentId=${id}`, { scroll: false });
    } else {
      router.push("/dashboard/fees/ledger", { scroll: false });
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
      `Remove receipt ${receiptNo}? The months it paid become unpaid again.`,
      "Entered by mistake"
    );
    if (!reason) return;

    try {
      await voidPayment({ id: paymentId, reason }).unwrap();
      toast.success(`Receipt ${receiptNo} removed. Those bills are unpaid again.`);
      void refetch();
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to void payment"
      );
    }
  };

  const handlePrintStatement = () => {
    window.print();
  };

  const student = data?.student;
  const summary = data?.summary;
  const months = data?.months ?? [];
  const payments = data?.payments ?? [];
  const enrollment = student?.enrollment;

  return (
    <div className="w-full min-w-0">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header (Hidden on Print) */}
        <div className="print:hidden">
          <FeeNavHeader
            title="Student ledger"
            subtitle="View student billing history, payment receipts, and balance."
            actions={
              studentId ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintStatement}
                    className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition cursor-pointer"
                  >
                    <FaPrint size={10} className="text-slate-400" />
                    <span>Print statement</span>
                  </button>
                  <Link
                    href={`/dashboard/fees/collect?studentId=${studentId}`}
                    className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium transition cursor-pointer"
                  >
                    <span>Collect fee</span>
                  </Link>
                </div>
              ) : undefined
            }
          />
        </div>

        {/* Student Search Picker (Hidden on Print) */}
        <div className="print:hidden">
          <StudentFeePicker
            selectedStudentId={studentId}
            onSelectStudent={(s) => {
              handleSelectStudent(s?.id ?? "");
            }}
            showHistoryLink={false}
          />
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="py-16 flex items-center justify-center">
            <PageLoader compact label="Loading student fee ledger" />
          </div>
        )}

        {/* No student selected empty state */}
        {!studentId && !isLoading && (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FaSearch size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Select a student to view ledger
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Search a student above to view their complete billing history, receipts, and print account statements.
              </p>
            </div>
          </div>
        )}

        {/* Error state */}
        {studentId && !isLoading && (isError || !data) && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-6 text-center text-rose-800 text-xs">
            <p className="font-semibold">Failed to load student fee ledger.</p>
            <p className="text-rose-600 mt-1">
              Please verify the student enrollment or try selecting again.
            </p>
          </div>
        )}

        {/* Complete Fee History Ledger Container */}
        {studentId && !isLoading && data && student && summary && (
          <div className="space-y-5">
            {/* Print header only. The screen uses the page title above. */}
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
                  {student.contactPhone && (
                    <div className="flex gap-2">
                      <span className="text-slate-500 w-24">Phone:</span>
                      <span>{student.contactPhone}</span>
                    </div>
                  )}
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

            <div className="print:hidden rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm">
              <p className="text-base font-semibold text-slate-900">{student.name}</p>
              <p className="mt-1 text-sm text-slate-500">
                {enrollment
                  ? `${enrollment.class.className}${enrollment.section ? `-${enrollment.section.sectionName}` : ""}`
                  : "No class"}
                {" · "}
                {student.registrationNo}
                {enrollment ? ` · ${enrollment.academicYear}` : ""}
                {enrollment ? ` · Tuition ${money(enrollment.class.montlyFee)}` : ""}
              </p>
            </div>

            <div className="print:hidden grid grid-cols-2 gap-3 lg:grid-cols-4">
              <MiniStat label="Billed" value={money(summary.totalBilled)} tone="sky" icon={<FaFileInvoiceDollar size={14} />} />
              <MiniStat label="Received" value={money(summary.totalPaid)} tone="emerald" icon={<FaReceipt size={14} />} />
              <MiniStat
                label="Due now"
                value={money(summary.dueNowBalance ?? summary.totalBalance)}
                tone={(summary.dueNowBalance ?? summary.totalBalance) > 0 ? "rose" : "slate"}
                icon={<FaBan size={14} />}
              />
              <MiniStat label="Advance" value={money(summary.advanceBalance ?? 0)} tone="amber" icon={<FaWallet size={14} />} />
            </div>

            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="flex items-center justify-between px-5 py-4">
                <h2 className="text-base font-semibold text-slate-900">Bills</h2>
                <p className="text-xs text-slate-500">
                  {summary.paidMonths} paid · {summary.unpaidMonths} due now
                </p>
              </div>
              {months.length === 0 ? (
                <p className="px-5 pb-5 text-sm text-slate-500">No bills yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-left text-sm">
                    <thead>
                      <tr className="border-y border-slate-100 text-xs font-medium text-slate-500">
                        <th className="px-5 py-3 font-medium">Month</th>
                        <th className="px-3 py-3 font-medium">Status</th>
                        <th className="px-3 py-3 text-right font-medium">Total</th>
                        <th className="px-3 py-3 text-right font-medium">Paid</th>
                        <th className="px-3 py-3 text-right font-medium">Due</th>
                        <th className="px-5 py-3 text-right font-medium print:hidden"> </th>
                      </tr>
                    </thead>
                    <tbody>
                      {months.map((m) => (
                        <tr key={m.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                          <td className="px-5 py-3">
                            <p className="font-medium text-slate-900">{m.monthLabel}</p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {m.invoiceNo}
                              {m.items?.length
                                ? ` · ${m.items
                                    .map((item) =>
                                      item.isDiscount
                                        ? `${item.label} −${money(item.amount)}`
                                        : `${item.label} ${money(item.amount)}`
                                    )
                                    .join(", ")}`
                                : ""}
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                                m.isPaid
                                  ? "bg-emerald-50 text-emerald-700"
                                  : m.status === "PARTIAL"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-rose-50 text-rose-600"
                              }`}
                            >
                              {m.isPaid ? "Paid" : m.status === "PARTIAL" ? "Partial" : "Unpaid"}
                            </span>
                          </td>
                          <td className="px-3 py-3 text-right text-slate-800">{money(m.totalAmount)}</td>
                          <td className="px-3 py-3 text-right text-emerald-700">{money(m.paidAmount)}</td>
                          <td className={`px-3 py-3 text-right font-medium ${m.balanceAmount > 0 ? "text-rose-600" : "text-slate-800"}`}>
                            {money(m.balanceAmount)}
                          </td>
                          <td className="px-5 py-3 text-right print:hidden">
                            <button
                              type="button"
                              onClick={() => handlePrintChallan(m.id)}
                              disabled={loadingChallan}
                              className="cursor-pointer text-xs font-medium text-sky-700 hover:text-sky-900"
                            >
                              Challan
                            </button>
                            {m.balanceAmount > 0 && (
                              <Link
                                href={`/dashboard/fees/collect?studentId=${studentId}&invoiceId=${m.id}`}
                                className="ml-3 cursor-pointer text-xs font-medium text-slate-700 hover:text-slate-900"
                              >
                                Pay
                              </Link>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="px-5 py-4">
                <h2 className="text-base font-semibold text-slate-900">Receipts</h2>
              </div>
              {payments.filter((p) => p.status !== "VOIDED").length === 0 ? (
                <p className="px-5 pb-5 text-sm text-slate-500">No receipts yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-y border-slate-100 text-xs font-medium text-slate-500">
                        <th className="px-5 py-3 font-medium">Receipt</th>
                        <th className="px-3 py-3 font-medium">Date</th>
                        <th className="px-3 py-3 font-medium">Method</th>
                        <th className="px-3 py-3 text-right font-medium">Amount</th>
                        <th className="px-5 py-3 text-right font-medium print:hidden"> </th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments
                        .filter((p) => p.status !== "VOIDED")
                        .map((p) => (
                          <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-slate-50">
                            <td className="px-5 py-3 font-medium text-slate-900">{p.receiptNo}</td>
                            <td className="px-3 py-3 text-slate-600">
                              {new Date(p.paidAt).toLocaleDateString()}
                            </td>
                            <td className="px-3 py-3 text-slate-600">
                              {p.method.replaceAll("_", " ")}
                            </td>
                            <td className="px-3 py-3 text-right font-medium text-slate-900">
                              {money(p.amount)}
                            </td>
                            <td className="px-5 py-3 text-right print:hidden">
                              <button
                                type="button"
                                onClick={() => handlePrintReceipt(p.id)}
                                disabled={loadingReceipt}
                                className="cursor-pointer text-xs font-medium text-sky-700 hover:text-sky-900"
                              >
                                Print
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVoidPayment(p.id, p.receiptNo)}
                                disabled={voiding}
                                className="ml-3 cursor-pointer text-xs font-medium text-rose-600 hover:text-rose-800 disabled:opacity-50"
                              >
                                Undo
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Official Printable Receipt Modal */}
      <FeeReceiptModal
        receipt={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />

      {/* Official Printable Challan Modal */}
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
