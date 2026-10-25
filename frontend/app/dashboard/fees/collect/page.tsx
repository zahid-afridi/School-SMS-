"use client";

import PageLoader from "@/app/components/PageLoader";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  FaPrint,
  FaWallet,
  FaCheckDouble,
  FaCalendarCheck,
  FaTimes,
  FaHistory,
  FaFileInvoiceDollar,
  FaInfoCircle,
  FaReceipt,
  FaEdit,
  FaPlusCircle,
  FaSlidersH,
  FaCheck,
  FaSave,
  FaSearch,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import {
  useCollectFeePaymentMutation,
  useGenerateFeeInvoicesMutation,
  useGetFeeStructureQuery,
  useLazyGetFeeInvoicesQuery,
  useLazyGetFeePaymentReceiptQuery,
  useLazyPreviewStudentFeeQuery,
  useRemoveFeeInvoicesMutation,
  useSaveFeeStructureMutation,
} from "@/redux/features/fees/feeApi";
import { useSendFeeReceiptWhatsAppMutation } from "@/redux/features/messages/messageApi";
import type {
  FeeReceiptData,
  StudentFeePreview,
} from "@/redux/features/fees/feeTypes";
import FeeReceiptModal from "../components/FeeReceiptModal";
import InvoiceChallanModal from "../components/InvoiceChallanModal";
import StudentFeePicker from "../components/StudentFeePicker";
import FeeNavHeader from "../components/FeeNavHeader";
import { IoLogoWhatsapp } from "react-icons/io";

const METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "ONLINE", label: "Online" },
  { value: "CHEQUE", label: "Cheque" },
  { value: "OTHER", label: "Other" },
];

const MONTH_NAMES = [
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

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
}

export default function CollectFeesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh]">
          <PageLoader compact label="Loading collect fees" />
        </div>
      }
    >
      <CollectFeesInner />
    </Suspense>
  );
}

function CollectFeesInner() {
  const searchParams = useSearchParams();
  const presetStudentId = searchParams.get("studentId") ?? "";

  const [studentId, setStudentId] = useState(presetStudentId);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
  const [selectedInvoices, setSelectedInvoices] = useState<string[]>([]);
  const [lastReceipt, setLastReceipt] = useState<{
    id?: string;
    receiptNo: string;
    amount: number;
  } | null>(null);
  const [preview, setPreview] = useState<StudentFeePreview | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<FeeReceiptData | null>(null);
  const [showParticularsModal, setShowParticularsModal] = useState(false);
  const [paidAt, setPaidAt] = useState(() => new Date().toISOString().split("T")[0]);
  const [invoiceSearchQuery, setInvoiceSearchQuery] = useState("");
  const [showInvoiceLookup, setShowInvoiceLookup] = useState(false);
  const [challanInvoiceId, setChallanInvoiceId] = useState<string | null>(null);
  const [reprintReceiptQuery, setReprintReceiptQuery] = useState("");
  const [showReprintModal, setShowReprintModal] = useState(false);
  const [showStructureDetails, setShowStructureDetails] = useState(false);
  const [showPaymentNotes, setShowPaymentNotes] = useState(false);
  const [sendWhatsAppOnCollect, setSendWhatsAppOnCollect] = useState(true);

  const [sendFeeReceiptWhatsApp, { isLoading: sendingReceiptWhatsApp }] =
    useSendFeeReceiptWhatsAppMutation();

  const [previewFee, { isFetching: loadingPreview }] =
    useLazyPreviewStudentFeeQuery();
  const [getReceipt, { isFetching: loadingReceipt }] =
    useLazyGetFeePaymentReceiptQuery();
  const [collect, { isLoading: collecting }] = useCollectFeePaymentMutation();
  const [generateInvoice, { isLoading: generatingInvoice }] =
    useGenerateFeeInvoicesMutation();
  const [removeInvoices, { isLoading: removing }] =
    useRemoveFeeInvoicesMutation();
  const [searchInvoices, { isFetching: searchingInvoices }] =
    useLazyGetFeeInvoicesQuery();

  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1; // 1-12
  const currentMonthName = MONTH_NAMES[currentMonth - 1];

  // Filter out PREVIOUS_BALANCE so it never shows as a fee head and confuses the cashier
  const feeParticularLines = useMemo(() => {
    if (!preview?.lines) return [];
    return preview.lines.filter((l) => l.key !== "PREVIOUS_BALANCE");
  }, [preview]);

  // Check if invoice belongs to previous years or past/current month of this year
  const isDueOrPastMonth = (inv: {
    billingYear: number;
    billingMonth: number;
  }) => {
    if (inv.billingYear < currentYear) return true;
    if (inv.billingYear === currentYear && inv.billingMonth <= currentMonth) {
      return true;
    }
    return false;
  };

  const cashAfterAdvance = (billTotal: number, advance: number) =>
    Math.max(0, Math.round((billTotal - advance) * 100) / 100);

  const applyPreview = (data: StudentFeePreview) => {
    setPreview(data);

    // Default selection: Invoices due up to and including current month (includes prior years)
    const dueInvoices = data.openInvoices.filter((inv) =>
      isDueOrPastMonth(inv)
    );

    const initialSelection =
      dueInvoices.length > 0
        ? dueInvoices.map((i) => i.id)
        : data.openInvoices.map((i) => i.id);

    setSelectedInvoices(initialSelection);

    const initialSum = data.openInvoices
      .filter((i) => initialSelection.includes(i.id))
      .reduce((s, i) => s + i.balanceAmount, 0);

    const cash = cashAfterAdvance(initialSum, data.advanceBalance ?? 0);
    setAmount(initialSum > 0 ? String(cash) : "");
  };

  const loadStudent = async (id: string): Promise<StudentFeePreview | null> => {
    setStudentId(id);
    setSelectedInvoices([]);
    setAmount("");
    setLastReceipt(null);

    if (!id) {
      setPreview(null);
      return null;
    }

    try {
      const data = await previewFee(id).unwrap();
      applyPreview(data);
      return data;
    } catch (err: unknown) {
      setPreview(null);
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to load student fees"
      );
      return null;
    }
  };

  useEffect(() => {
    if (!presetStudentId) return;
    if (studentId === presetStudentId && preview) return;
    void loadStudent(presetStudentId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetStudentId]);

  // Quick Selection Helpers
  const selectDuesUntilCurrentMonth = () => {
    if (!preview) return;
    const dueIds = preview.openInvoices
      .filter((i) => isDueOrPastMonth(i))
      .map((i) => i.id);

    setSelectedInvoices(dueIds);

    const sum = preview.openInvoices
      .filter((i) => dueIds.includes(i.id))
      .reduce((s, i) => s + i.balanceAmount, 0);

    setAmount(sum > 0 ? String(cashAfterAdvance(sum, preview.advanceBalance ?? 0)) : "");
  };

  const selectAllInvoices = () => {
    if (!preview) return;
    const allIds = preview.openInvoices.map((i) => i.id);
    setSelectedInvoices(allIds);
    setAmount(
      String(
        cashAfterAdvance(
          preview.outstandingBalance || 0,
          preview.advanceBalance ?? 0
        )
      )
    );
  };

  const clearSelection = () => {
    setSelectedInvoices([]);
    setAmount("");
  };

  const toggleInvoice = (id: string) => {
    setSelectedInvoices((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];

      if (preview) {
        const sum = preview.openInvoices
          .filter((i) => next.includes(i.id))
          .reduce((s, i) => s + i.balanceAmount, 0);
        setAmount(
          sum > 0
            ? String(cashAfterAdvance(sum, preview.advanceBalance ?? 0))
            : ""
        );
      }
      return next;
    });
  };

  // Selected invoices total calculation
  const selectedTotal = useMemo(() => {
    if (!preview) return 0;
    return preview.openInvoices
      .filter((i) => selectedInvoices.includes(i.id))
      .reduce((s, i) => s + i.balanceAmount, 0);
  }, [preview, selectedInvoices]);

  const advanceCredit = preview?.advanceBalance ?? 0;
  const cashDue = cashAfterAdvance(selectedTotal, advanceCredit);
  const dueNowBalance =
    preview?.dueNowBalance ??
    (preview?.openInvoices ?? [])
      .filter((inv) => isDueOrPastMonth(inv))
      .reduce((s, inv) => s + inv.balanceAmount, 0);
  const laterBalance =
    preview?.laterBalance ??
    Math.max(0, (preview?.outstandingBalance ?? 0) - dueNowBalance);

  // Check if current month invoice already exists
  const hasCurrentMonthInvoice = useMemo(() => {
    if (!preview) return false;
    return preview.openInvoices.some(
      (inv) =>
        inv.billingYear === currentYear && inv.billingMonth === currentMonth
    );
  }, [preview, currentYear, currentMonth]);

  // One-click generate current month invoice for this student
  const handleGenerateCurrentMonth = async () => {
    if (!studentId) return;
    try {
      const res = await generateInvoice({
        mode: "MONTH",
        billingMonth: currentMonth,
        billingYear: currentYear,
        studentId,
      }).unwrap();

      toast.success(
        res.message ||
          `Invoice generated for ${currentMonthName} ${currentYear}`
      );
      const refreshed = await previewFee(studentId).unwrap();
      applyPreview(refreshed);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to generate invoice"
      );
    }
  };

  const handleLookupInvoice = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = invoiceSearchQuery.trim();
    if (!query) {
      toast.error("Please enter an invoice number to search");
      return;
    }
    try {
      const results = await searchInvoices({ search: query }).unwrap();
      if (!results || results.length === 0) {
        toast.error(`No invoice found matching "${query}"`);
        return;
      }
      const matched = results[0];
      const targetStudentId = matched.student?.id ?? matched.studentId;
      let advance = 0;
      if (targetStudentId) {
        const data = await loadStudent(targetStudentId);
        advance = data?.advanceBalance ?? 0;
      }
      setSelectedInvoices([matched.id]);
      setAmount(
        String(Math.max(0, Math.round((matched.balanceAmount - advance) * 100) / 100))
      );
      toast.success(
        `Loaded invoice #${matched.invoiceNo} for ${matched.student?.name ?? "Student"}`
      );
    } catch {
      toast.error("Failed to lookup invoice");
    }
  };

  const handleReprintReceipt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = reprintReceiptQuery.trim();
    if (!query) {
      toast.error("Please enter a receipt number");
      return;
    }
    try {
      const receiptData = await getReceipt(query).unwrap();
      setActiveReceipt(receiptData);
      setShowReprintModal(false);
      setReprintReceiptQuery("");
    } catch {
      toast.error(`Receipt "${query}" not found`);
    }
  };

  const handleRemoveInvoices = async (ids: string[], label: string) => {
    if (ids.length === 0) {
      toast.error("Select the bills to remove");
      return;
    }
    if (!window.confirm(`Remove ${label}?`)) return;
    try {
      const res = await removeInvoices({ invoiceIds: ids }).unwrap();
      toast.success(res.message || "Bills removed");
      if (studentId) {
        const refreshed = await previewFee(studentId).unwrap();
        applyPreview(refreshed);
      }
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to remove bills"
      );
    }
  };

  const handleCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      toast.error("Please select a student first");
      return;
    }
    const cash = Number(amount);
    if (!Number.isFinite(cash) || cash < 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }
    if (cash <= 0 && (preview?.advanceBalance ?? 0) <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }
    if (cash <= 0 && selectedInvoices.length === 0) {
      toast.error("Select the bills to cover with advance");
      return;
    }

    try {
      const res = await collect({
        studentId,
        amount: Number(amount) || 0,
        method,
        invoiceIds: selectedInvoices.length ? selectedInvoices : undefined,
        paidAt: paidAt ? new Date(paidAt).toISOString() : undefined,
        reference: reference.trim() || undefined,
        remarks: remarks.trim() || undefined,
      }).unwrap();

      toast.success(res.message || "Payment recorded successfully");

      const payment = res.data;
      if (payment) {
        setLastReceipt({
          id: payment.id,
          receiptNo: payment.receiptNo,
          amount: payment.amount,
        });
      }

      // Automatically open receipt preview for printing
      try {
        if (payment?.id) {
          const receiptData = await getReceipt(payment.id).unwrap();
          setActiveReceipt(receiptData);
        }
      } catch {
        // Fallback if receipt query fails
      }

      // Refresh student dues
      const refreshed = await previewFee(studentId).unwrap();
      applyPreview(refreshed);

      // Send WhatsApp fee confirmation with remaining balance if selected
      if (sendWhatsAppOnCollect && payment?.id && preview?.student) {
        try {
          await sendFeeReceiptWhatsApp({
            studentId,
            studentName: preview.student.name,
            amount: payment.amount,
            receiptNo: payment.receiptNo,
            remainingBalance: refreshed.outstandingBalance,
          }).unwrap();
          toast.success("WhatsApp receipt message sent to parent!");
        } catch {
          // Non-blocking toast if WhatsApp delivery fails
          toast.error("Payment saved, but WhatsApp notice could not be delivered.");
        }
      }

      setReference("");
      setRemarks("");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Payment collection failed"
      );
    }
  };

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header */}
        <FeeNavHeader
          title="Collect fee"
          subtitle="Find a student, review unpaid dues, and record payment."
          actions={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReprintModal(true)}
                className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition cursor-pointer"
              >
                <FaReceipt size={11} className="text-slate-400" />
                <span>Reprint receipt</span>
              </button>
              {studentId && (
                <Link
                  href={`/dashboard/fees/ledger/${studentId}`}
                  className="inline-flex items-center gap-1.5 h-8.5 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition cursor-pointer"
                >
                  <FaHistory size={11} className="text-slate-400" />
                  <span>Ledger</span>
                </Link>
              )}
            </div>
          }
        />

        {/* Student Search / Invoice Lookup */}
        {showInvoiceLookup ? (
          <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-2">
            <form onSubmit={handleLookupInvoice} className="flex gap-2">
              <div className="relative flex-1">
                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
                <input
                  type="text"
                  autoFocus
                  value={invoiceSearchQuery}
                  onChange={(e) => setInvoiceSearchQuery(e.target.value)}
                  placeholder="Enter or scan Invoice # (e.g. INV-202610-0001)..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={searchingInvoices || !invoiceSearchQuery.trim()}
                className="h-10 px-4 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 transition shrink-0 cursor-pointer"
              >
                {searchingInvoices ? "Searching..." : "Lookup"}
              </button>
            </form>
            <div className="text-right pt-1">
              <button
                type="button"
                onClick={() => setShowInvoiceLookup(false)}
                className="text-xs text-slate-500 hover:text-slate-800 font-medium cursor-pointer"
              >
                ← Or search by student name or roll number
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <StudentFeePicker
              selectedStudentId={studentId}
              onSelectStudent={(student) => {
                if (student) {
                  void loadStudent(student.id);
                } else {
                  void loadStudent("");
                }
              }}
              showHistoryLink={false}
            />
            {!studentId && (
              <div className="text-right px-1">
                <button
                  type="button"
                  onClick={() => setShowInvoiceLookup(true)}
                  className="text-xs text-slate-400 hover:text-slate-700 font-medium cursor-pointer"
                >
                  Scan or search by invoice # instead →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Main Workspace */}
        {!studentId ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-12 text-center shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <FaSearch size={18} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Select a student to collect fees
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Search by student name, roll number, registration number, or father&apos;s name above to review unpaid dues and record payment.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Executive 3-Card Balance Summary Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <p className="text-xs text-slate-500 font-medium">Due now</p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {money(dueNowBalance)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  This month and earlier. Later months are {money(laterBalance)}.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <p className="text-xs text-slate-500 font-medium">Cash to take</p>
                <p className="text-xl font-bold text-emerald-700 mt-1">
                  {money(cashDue)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Selected bills {money(selectedTotal)}
                  {advanceCredit > 0 ? `, after ${money(Math.min(advanceCredit, selectedTotal))} advance` : ""}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                <p className="text-xs text-slate-500 font-medium">Advance</p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {money(advanceCredit)}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {advanceCredit > 0
                    ? "Used first when you record the payment"
                    : "Extra cash from a payment is kept here"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-start">
              {/* Payment Collection Column (First) */}
              <div className="lg:col-span-2">
                <form
                  onSubmit={handleCollect}
                  className="sticky top-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-semibold text-sm text-slate-900">
                      Payment collection
                    </h3>
                    {selectedInvoices.length > 0 && (
                      <span className="text-xs text-slate-500 font-medium">
                        {selectedInvoices.length} month{selectedInvoices.length > 1 ? "s" : ""} selected
                      </span>
                    )}
                  </div>

                  {/* Advance Wallet Notice if present */}
                  {preview && (preview.advanceBalance ?? 0) > 0 && (
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-700 text-xs">
                      <FaWallet size={12} className="text-slate-500 shrink-0" />
                      <span>
                        Advance <strong>{money(preview.advanceBalance)}</strong> is used first. The box below is only the cash still to take.
                      </span>
                    </div>
                  )}

                  {/* 1. Fee Heads Breakdown with Adjust Action */}
                  {preview && feeParticularLines.length > 0 && (
                    <div className="space-y-2 rounded-xl bg-slate-50/70 border border-slate-200/70 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700">
                          Fee heads
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowParticularsModal(true)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          <FaEdit size={10} className="text-slate-400" />
                          <span>Adjust fee heads</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5 text-xs">
                        {feeParticularLines.map((line) => (
                          <div
                            key={line.key || line.label}
                            className="p-2 rounded-lg bg-white border border-slate-200/60 flex flex-col justify-between"
                          >
                            <span className="text-[10px] text-slate-500 truncate" title={line.label}>
                              {line.label}
                            </span>
                            <span
                              className={`text-xs font-bold mt-0.5 ${
                                line.isDiscount ? "text-emerald-700" : "text-slate-900"
                              }`}
                            >
                              {line.isDiscount ? `− ${money(line.amount)}` : money(line.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. Payment Method Dropdown (Compact, doesn't take much space) */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      Payment method
                    </label>
                    <div className="relative">
                      <select
                        value={method}
                        onChange={(e) => setMethod(e.target.value)}
                        className="w-full h-9 pl-3 pr-8 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-800 cursor-pointer appearance-none"
                      >
                        {METHODS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                        <FaChevronDown size={10} />
                      </div>
                    </div>
                  </div>

                  {/* 3. Amount to Collect Input */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <label className="font-medium text-slate-700">
                        Cash received
                      </label>
                      {selectedTotal > 0 && Number(amount) !== cashDue && (
                        <button
                          type="button"
                          onClick={() => setAmount(String(cashDue))}
                          className="text-xs text-slate-600 hover:text-slate-900 font-medium underline cursor-pointer"
                        >
                          Fill exact ({money(cashDue)})
                        </button>
                      )}
                    </div>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-slate-400 text-xs">
                        PKR
                      </span>
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0"
                        className="w-full h-11 pl-12 pr-4 rounded-xl border border-slate-200 bg-white text-lg font-bold text-slate-900 focus:border-slate-800 focus:outline-none shadow-2xs transition"
                      />
                    </div>

                    {selectedTotal > 0 && (Number(amount) > 0 || advanceCredit > 0) && (
                      <p className="text-[11px] text-slate-400 pt-0.5">
                        {(() => {
                          const covered = (Number(amount) || 0) + Math.min(advanceCredit, selectedTotal);
                          if (Math.abs(covered - selectedTotal) < 0.01) {
                            return "This settles the selected bills.";
                          }
                          if (covered < selectedTotal) {
                            return `Still due ${money(selectedTotal - covered)} on the selected bills.`;
                          }
                          return `Extra ${money(covered - selectedTotal)} is kept as advance.`;
                        })()}
                      </p>
                    )}
                  </div>

                  {/* Payment Date */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-700">
                      Payment date
                    </label>
                    <input
                      type="date"
                      value={paidAt}
                      onChange={(e) => setPaidAt(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:border-slate-800 cursor-pointer"
                    />
                  </div>

                  {/* Optional Reference & Notes Toggle */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowPaymentNotes(!showPaymentNotes)}
                      className="text-xs text-slate-400 hover:text-slate-700 font-medium cursor-pointer"
                    >
                      {showPaymentNotes ? "− Hide cheque / note" : "+ Add cheque # or note"}
                    </button>

                    {showPaymentNotes && (
                      <div className="mt-2 space-y-2 pt-2 border-t border-slate-100">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Reference / Cheque #
                          </label>
                          <input
                            type="text"
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            placeholder="e.g. CHQ-1004"
                            className="w-full h-8.5 px-2.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            Note
                          </label>
                          <input
                            type="text"
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="e.g. Paid by father"
                            className="w-full h-8.5 px-2.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:border-slate-800"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* WhatsApp Receipt Delivery Toggle */}
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-2.5">
                    <label className="flex items-center gap-2 text-xs font-semibold text-emerald-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sendWhatsAppOnCollect}
                        onChange={(e) => setSendWhatsAppOnCollect(e.target.checked)}
                        className="rounded border-emerald-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <IoLogoWhatsapp className="text-emerald-600 text-sm" />
                      <span>Send WhatsApp receipt & balance to parent</span>
                    </label>
                    <p className="mt-0.5 text-[10px] text-emerald-700 pl-6">
                      Sends confirmation text with paid amount, receipt #, and remaining balance.
                    </p>
                  </div>

                  {/* Submit Action Button */}
                  <button
                    type="submit"
                    disabled={
                      collecting ||
                      !studentId ||
                      (Number(amount) <= 0 &&
                        (advanceCredit <= 0 || selectedInvoices.length === 0))
                    }
                    className="w-full h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs tracking-wide transition shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {collecting ? (
                      <span>Recording payment...</span>
                    ) : (
                      <>
                        <FaPrint size={13} />
                        <span>
                          {Number(amount) > 0
                            ? `Collect ${money(Number(amount))} & print receipt`
                            : "Use advance & print receipt"}
                        </span>
                      </>
                    )}
                  </button>

                  {/* Last Payment Confirmation Banner */}
                  {lastReceipt && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-700 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900">Receipt #{lastReceipt.receiptNo}</p>
                          <p className="text-[11px] text-slate-500">
                            Collected {money(lastReceipt.amount)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              if (!studentId || !lastReceipt) return;
                              try {
                                await sendFeeReceiptWhatsApp({
                                  studentId,
                                  studentName: preview?.student?.name,
                                  amount: lastReceipt.amount,
                                  receiptNo: lastReceipt.receiptNo,
                                  remainingBalance: preview?.outstandingBalance ?? 0,
                                }).unwrap();
                                toast.success("WhatsApp receipt sent!");
                              } catch {
                                toast.error("Failed to send WhatsApp receipt.");
                              }
                            }}
                            disabled={sendingReceiptWhatsApp}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium text-[11px] hover:bg-emerald-100 transition cursor-pointer disabled:opacity-50"
                            title="Resend WhatsApp receipt"
                          >
                            <IoLogoWhatsapp size={12} className="text-emerald-600" />
                            <span>{sendingReceiptWhatsApp ? "Sending…" : "WhatsApp"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              if (lastReceipt.id) {
                                const receiptData = await getReceipt(lastReceipt.id).unwrap();
                                setActiveReceipt(receiptData);
                              }
                            }}
                            disabled={loadingReceipt}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium text-[11px] hover:bg-slate-50 transition cursor-pointer"
                          >
                            Print again
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </div>

              {/* Unpaid Invoices Column (Second) */}
              <div className="lg:col-span-3 space-y-3.5">
                {/* Unpaid Monthly Invoices Card */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-sm text-slate-900">
                        Unpaid invoices
                      </h2>
                      {preview && preview.openInvoices.length > 0 && (
                        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                          {preview.openInvoices.length} pending
                        </span>
                      )}
                    </div>

                    {preview && preview.openInvoices.length > 0 && (
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={selectDuesUntilCurrentMonth}
                          className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                        >
                          Up to now
                        </button>
                        <span className="text-slate-300">·</span>
                        <button
                          type="button"
                          onClick={selectAllInvoices}
                          className="text-slate-600 hover:text-slate-900 font-medium cursor-pointer"
                        >
                          Select all
                        </button>
                        <span className="text-slate-300">·</span>
                        <button
                          type="button"
                          onClick={clearSelection}
                          className="text-slate-400 hover:text-slate-700 font-medium cursor-pointer"
                        >
                          Clear
                        </button>
                        <span className="text-slate-300">·</span>
                        <button
                          type="button"
                          disabled={removing || selectedInvoices.length === 0}
                          onClick={() =>
                            handleRemoveInvoices(
                              selectedInvoices,
                              `${selectedInvoices.length} selected bill${selectedInvoices.length === 1 ? "" : "s"}`
                            )
                          }
                          className="text-rose-600 hover:text-rose-800 font-medium cursor-pointer disabled:opacity-40"
                        >
                          {removing ? "Removing..." : "Remove selected"}
                        </button>
                      </div>
                    )}
                  </div>

                  {loadingPreview ? (
                    <div className="py-12 flex justify-center">
                      <PageLoader compact label="Loading student invoices..." />
                    </div>
                  ) : !preview || preview.openInvoices.length === 0 ? (
                    <div className="p-8 bg-slate-50/70 rounded-xl border border-slate-200/70 text-center space-y-2.5">
                      <div className="text-slate-900 font-semibold text-sm">
                        No bills yet
                      </div>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        The admission date does not create a bill. Generate a month when the office is ready to charge.
                      </p>
                      {!hasCurrentMonthInvoice && (
                        <button
                          type="button"
                          onClick={handleGenerateCurrentMonth}
                          disabled={generatingInvoice}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition cursor-pointer"
                        >
                          <FaPlusCircle size={10} />
                          <span>{generatingInvoice ? "Generating..." : `Generate ${currentMonthName} bill`}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {preview.openInvoices.map((inv) => {
                        const isSelected = selectedInvoices.includes(inv.id);
                        const isCurrent =
                          inv.billingYear === currentYear &&
                          inv.billingMonth === currentMonth;

                        return (
                          <div
                            key={inv.id}
                            onClick={() => toggleInvoice(inv.id)}
                            className={`flex items-center justify-between p-3.5 rounded-xl border transition cursor-pointer ${
                              isSelected
                                ? "border-slate-900 bg-slate-50/70"
                                : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/40"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`h-4.5 w-4.5 rounded-md border flex items-center justify-center transition shrink-0 ${
                                  isSelected
                                    ? "bg-slate-900 border-slate-900 text-white"
                                    : "border-slate-300 bg-white"
                                }`}
                              >
                                {isSelected && <FaCheck size={9} />}
                              </div>

                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-semibold text-xs sm:text-sm text-slate-900">
                                    {inv.monthLabel}
                                  </span>
                                  {isCurrent && (
                                    <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                                      Current month
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-slate-400 mt-0.5">
                                  #{inv.invoiceNo}
                                  {inv.dueDate && (
                                    <span> · Due {new Date(inv.dueDate).toLocaleDateString()}</span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0 ml-3">
                              <span className="text-xs sm:text-sm font-bold text-slate-900">
                                {money(inv.balanceAmount)}
                              </span>
                              <button
                                type="button"
                                disabled={removing}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void handleRemoveInvoices(
                                    [inv.id],
                                    inv.monthLabel || inv.invoiceNo
                                  );
                                }}
                                className="px-2 py-1 rounded-lg text-[11px] font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer disabled:opacity-40"
                              >
                                Remove
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setChallanInvoiceId(inv.id);
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                                title="Print challan"
                              >
                                <FaPrint size={11} />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {/* Total Summary */}
                      <div className="flex items-center justify-between pt-2 px-1 text-xs text-slate-500">
                        <span>Total unpaid dues:</span>
                        <span className="font-bold text-slate-900 text-sm">
                          {money(preview.outstandingBalance)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Adjust Student Particulars Modal */}
      {showParticularsModal && studentId && (
        <AdjustParticularsModal
          studentId={studentId}
          studentName={preview?.student.name ?? "Student"}
          onClose={() => setShowParticularsModal(false)}
          onSaved={async () => {
            setShowParticularsModal(false);
            const refreshed = await previewFee(studentId).unwrap();
            applyPreview(refreshed);
          }}
        />
      )}

      {/* Printable Receipt Modal */}
      <FeeReceiptModal
        receipt={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />

      {/* Printable Challan Modal */}
      <InvoiceChallanModal
        invoiceId={challanInvoiceId}
        onClose={() => setChallanInvoiceId(null)}
      />

      {/* Reprint Receipt Quick Search Dialog */}
      {showReprintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-semibold text-sm text-slate-900 flex items-center gap-2">
                <FaReceipt className="text-slate-500" />
                <span>Reprint payment receipt</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowReprintModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <FaTimes size={13} />
              </button>
            </div>
            <form onSubmit={handleReprintReceipt} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Receipt number or Payment ID
                </label>
                <input
                  type="text"
                  autoFocus
                  value={reprintReceiptQuery}
                  onChange={(e) => setReprintReceiptQuery(e.target.value)}
                  placeholder="e.g. REC-2026-0001"
                  className="w-full h-10 rounded-xl border border-slate-200 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowReprintModal(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loadingReceipt || !reprintReceiptQuery.trim()}
                  className="px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
                >
                  {loadingReceipt ? "Finding..." : "Find & Print"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/** Modal to customize/add on-the-spot fee particulars (Admission, Fine, Exam, Transport, etc.) */
function AdjustParticularsModal({
  studentId,
  studentName,
  onClose,
  onSaved,
}: {
  studentId: string;
  studentName: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { data, isLoading } = useGetFeeStructureQuery({
    scope: "STUDENT",
    studentId,
  });

  const [saveStructure, { isLoading: isSaving }] = useSaveFeeStructureMutation();
  const [amounts, setAmounts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!data?.items) return;
    const initial: Record<string, string> = {};
    data.items.forEach((item) => {
      initial[item.particularId] = String(item.amount ?? 0);
    });
    setAmounts(initial);
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?.items) return;

    const items = data.items
      .filter((item) => item.isEditable)
      .map((item) => ({
        particularId: item.particularId,
        amount: Number(amounts[item.particularId] ?? 0),
      }));

    try {
      await saveStructure({
        scope: "STUDENT",
        studentId,
        items,
      }).unwrap();

      toast.success(
        "Saved rates for future bills. Open invoices remain unchanged."
      );
      onSaved();
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to update fee particulars"
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Adjust Future Fee Heads
            </h3>
            <p className="text-xs text-slate-500">
              For {studentName} · Updates future invoice rates. Existing invoices remain unchanged.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/70 text-xs text-amber-900 flex items-start gap-2">
              <FaInfoCircle className="text-amber-600 shrink-0 mt-0.5 text-xs" />
              <p>
                <strong>Important:</strong> Changes made here update future invoice generation for this student. Already generated or open invoices retain their original amounts.
              </p>
            </div>

            {isLoading ? (
              <div className="py-12 flex justify-center">
                <PageLoader compact label="Loading particulars..." />
              </div>
            ) : !data?.items || data.items.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                No fee particulars configured yet.
              </p>
            ) : (
              <div className="space-y-3">
                {data.items.map((item) => (
                  <div
                    key={item.particularId}
                    className="flex items-center justify-between gap-4 p-3 rounded-xl border border-slate-100 bg-slate-50/60"
                  >
                    <div>
                      <span className="font-semibold text-xs text-slate-900 block">
                        {item.label}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {item.valueType} • {item.isEditable ? "Customizable" : "Default"}
                      </span>
                    </div>

                    <div className="w-32">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        disabled={!item.isEditable || isSaving}
                        value={amounts[item.particularId] ?? ""}
                        onChange={(e) =>
                          setAmounts((prev) => ({
                            ...prev,
                            [item.particularId]: e.target.value,
                          }))
                        }
                        className="w-full h-8.5 px-2.5 text-right font-bold text-xs rounded-lg border border-slate-200 bg-white disabled:bg-slate-100 disabled:text-slate-400 focus:border-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/60 rounded-xl transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isLoading}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <FaSave size={12} />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
