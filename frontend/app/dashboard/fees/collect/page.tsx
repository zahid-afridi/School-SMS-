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
  useSaveFeeStructureMutation,
} from "@/redux/features/fees/feeApi";
import type {
  FeeReceiptData,
  StudentFeePreview,
} from "@/redux/features/fees/feeTypes";
import FeeReceiptModal from "../components/FeeReceiptModal";
import InvoiceChallanModal from "../components/InvoiceChallanModal";
import StudentFeePicker from "../components/StudentFeePicker";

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
  const [challanInvoiceId, setChallanInvoiceId] = useState<string | null>(null);
  const [reprintReceiptQuery, setReprintReceiptQuery] = useState("");
  const [showReprintModal, setShowReprintModal] = useState(false);
  const [showStructureDetails, setShowStructureDetails] = useState(false);
  const [showPaymentNotes, setShowPaymentNotes] = useState(false);

  const [previewFee, { isFetching: loadingPreview }] =
    useLazyPreviewStudentFeeQuery();
  const [getReceipt, { isFetching: loadingReceipt }] =
    useLazyGetFeePaymentReceiptQuery();
  const [collect, { isLoading: collecting }] = useCollectFeePaymentMutation();
  const [generateInvoice, { isLoading: generatingInvoice }] =
    useGenerateFeeInvoicesMutation();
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

    setAmount(initialSum > 0 ? String(initialSum) : "");
  };

  const loadStudent = async (id: string) => {
    setStudentId(id);
    setSelectedInvoices([]);
    setAmount("");
    setLastReceipt(null);

    if (!id) {
      setPreview(null);
      return;
    }

    try {
      const data = await previewFee(id).unwrap();
      applyPreview(data);
    } catch (err: unknown) {
      setPreview(null);
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to load student fees"
      );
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

    setAmount(sum > 0 ? String(sum) : "");
  };

  const selectAllInvoices = () => {
    if (!preview) return;
    const allIds = preview.openInvoices.map((i) => i.id);
    setSelectedInvoices(allIds);
    setAmount(String(preview.outstandingBalance || ""));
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
        setAmount(sum > 0 ? String(sum) : "");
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
      if (targetStudentId) {
        await loadStudent(targetStudentId);
      }
      setSelectedInvoices([matched.id]);
      setAmount(String(matched.balanceAmount));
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

  const handleCollect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      toast.error("Please select a student first");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    // If current month invoice is missing and no open invoices exist, auto-generate it first
    if (!hasCurrentMonthInvoice && (!preview?.openInvoices || preview.openInvoices.length === 0)) {
      try {
        await generateInvoice({
          mode: "MONTH",
          billingMonth: currentMonth,
          billingYear: currentYear,
          studentId,
        }).unwrap();
      } catch {
        // Continue with collection even if auto-generate fails
      }
    }

    try {
      const res = await collect({
        studentId,
        amount: Number(amount),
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
    <div className="w-full min-w-0">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header & Quick Tools */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Collect Fees
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Select student, choose unpaid invoice(s), and collect fee payment with instant receipts.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setShowReprintModal(true)}
              className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-600 text-xs font-semibold transition shadow-2xs cursor-pointer"
            >
              <FaReceipt size={12} className="text-blue-600" />
              Reprint Receipt
            </button>

            {studentId && (
              <Link
                href={`/dashboard/fees/ledger/${studentId}`}
                className="inline-flex items-center gap-1.5 h-9.5 px-3.5 rounded-xl border border-blue-200 bg-blue-50/60 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition shadow-2xs"
              >
                <FaHistory size={11} /> Fee Ledger
              </Link>
            )}
          </div>
        </div>

        {/* Quick Search by Invoice Bar */}
        <form
          onSubmit={handleLookupInvoice}
          className="flex items-center gap-2 p-2 bg-slate-50/90 border border-slate-200/80 rounded-2xl"
        >
          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              type="text"
              value={invoiceSearchQuery}
              onChange={(e) => setInvoiceSearchQuery(e.target.value)}
              placeholder="Scan or enter Invoice # (e.g. INV-202610-0001) to auto-select student..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={searchingInvoices || !invoiceSearchQuery.trim()}
            className="h-9 px-4 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 transition shrink-0 cursor-pointer"
          >
            {searchingInvoices ? "Searching..." : "Find Invoice"}
          </button>
        </form>

        {/* Student Selector Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs">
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
        </div>

        {/* Main Workspace */}
        {!studentId ? (
          /* Empty State when no student selected */
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center space-y-3 shadow-2xs">
            <div className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <FaFileInvoiceDollar size={26} />
            </div>
            <h2 className="text-base font-bold text-slate-800">
              No Student Selected
            </h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
              Search and select a student above to view their open invoices, fee structure, and record a payment.
            </p>
          </div>
        ) : (
          /* 2-Column Fee Collection Layout */
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            {/* Left Column (3 of 5): Invoices & Fee Structure */}
            <div className="lg:col-span-3 space-y-4">
              {/* 1. Monthly Invoices Card */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                      <FaFileInvoiceDollar size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-base text-slate-900">
                          Monthly Invoices
                        </h2>
                        {preview && preview.openInvoices.length > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                            {preview.openInvoices.length} Unpaid
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        Check the month(s) to collect today
                      </p>
                    </div>
                  </div>

                  {preview && preview.openInvoices.length > 0 && (
                    <div className="flex items-center gap-1 self-start sm:self-auto bg-slate-100/80 p-1 rounded-xl text-xs">
                      <button
                        type="button"
                        onClick={selectDuesUntilCurrentMonth}
                        className="px-2.5 py-1 rounded-lg font-medium text-slate-700 hover:bg-white hover:text-blue-700 hover:shadow-2xs transition cursor-pointer"
                        title="Select bills up to current month"
                      >
                        Up to Now
                      </button>
                      <button
                        type="button"
                        onClick={selectAllInvoices}
                        className="px-2.5 py-1 rounded-lg font-medium text-slate-700 hover:bg-white hover:text-blue-700 hover:shadow-2xs transition cursor-pointer"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={clearSelection}
                        className="px-2.5 py-1 rounded-lg font-medium text-slate-500 hover:bg-white hover:text-rose-600 transition cursor-pointer"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                </div>

                {loadingPreview ? (
                  <div className="py-12 flex justify-center">
                    <PageLoader compact label="Loading invoices..." />
                  </div>
                ) : !preview || preview.openInvoices.length === 0 ? (
                  <div className="p-6 bg-emerald-50/70 rounded-2xl border border-emerald-200/80 text-center space-y-3">
                    <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold text-xl mx-auto">
                      ✓
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-emerald-900">
                        All Dues Cleared!
                      </h3>
                      <p className="text-xs text-emerald-700 mt-1 max-w-sm mx-auto">
                        This student has zero outstanding invoices. Any payment recorded will be credited to Advance Wallet.
                      </p>
                    </div>
                    {!hasCurrentMonthInvoice && (
                      <button
                        type="button"
                        onClick={handleGenerateCurrentMonth}
                        disabled={generatingInvoice}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 text-white font-semibold text-xs hover:bg-amber-700 transition shadow-xs cursor-pointer"
                      >
                        <FaPlusCircle size={12} />
                        {generatingInvoice
                          ? "Generating..."
                          : `Generate ${currentMonthName} Bill Now`}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {preview.openInvoices.map((inv) => {
                      const isSelected = selectedInvoices.includes(inv.id);
                      const isCurrent =
                        inv.billingYear === currentYear &&
                        inv.billingMonth === currentMonth;
                      const isPriorYear = inv.billingYear < currentYear;

                      return (
                        <div
                          key={inv.id}
                          onClick={() => toggleInvoice(inv.id)}
                          className={`group relative flex items-center justify-between p-3.5 rounded-xl border transition cursor-pointer ${
                            isSelected
                              ? "border-blue-500 bg-blue-50/30 ring-1 ring-blue-500/20"
                              : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/60"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div
                              className={`h-5 w-5 rounded-md border flex items-center justify-center transition shrink-0 ${
                                isSelected
                                  ? "bg-blue-600 border-blue-600 text-white"
                                  : "border-slate-300 bg-white group-hover:border-slate-400"
                              }`}
                            >
                              {isSelected && <FaCheck size={10} />}
                            </div>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-bold text-sm text-slate-900">
                                  {inv.monthLabel}
                                </span>
                                {isCurrent && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-100 text-blue-800">
                                    Current Month
                                  </span>
                                )}
                                {isPriorYear && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800">
                                    {inv.billingYear} Due
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                                <span className="font-mono text-slate-400">
                                  #{inv.invoiceNo}
                                </span>
                                {inv.dueDate && (
                                  <span>
                                    Due: {new Date(inv.dueDate).toLocaleDateString()}
                                  </span>
                                )}
                                {inv.paidAmount > 0 && (
                                  <span className="text-emerald-600 font-medium">
                                    Paid: {money(inv.paidAmount)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0 ml-3">
                            <div className="text-right">
                              <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                                Due
                              </span>
                              <span className="text-sm font-extrabold text-rose-600">
                                {money(inv.balanceAmount)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setChallanInvoiceId(inv.id);
                              }}
                              className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition shadow-2xs cursor-pointer"
                              title="Print Challan Slip"
                            >
                              <FaPrint size={12} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {/* Total Outstanding Summary */}
                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 mt-2">
                      <span className="text-xs font-semibold text-slate-600">
                        Total Outstanding (All Unpaid Months):
                      </span>
                      <span className="text-base font-extrabold text-rose-600">
                        {money(preview.outstandingBalance)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Fee Heads Breakdown (Clean Accordion - No Confusing Previous Dues) */}
              {preview && (
                <div className="rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs transition">
                  <button
                    type="button"
                    onClick={() => setShowStructureDetails(!showStructureDetails)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50/70 hover:bg-slate-50 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <FaSlidersH className="text-slate-500 text-xs" />
                      <span className="font-bold text-xs text-slate-800">
                        Fee Structure & Heads
                      </span>
                      <span className="text-[11px] text-slate-400">
                        ({feeParticularLines.length} heads configured)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                      <span>{showStructureDetails ? "Hide" : "View"}</span>
                      {showStructureDetails ? (
                        <FaChevronUp size={10} className="text-slate-400" />
                      ) : (
                        <FaChevronDown size={10} className="text-slate-400" />
                      )}
                    </div>
                  </button>

                  {showStructureDetails && (
                    <div className="p-4 border-t border-slate-100 space-y-3">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                        {feeParticularLines.map((line) => (
                          <div
                            key={line.key || line.label}
                            className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between"
                          >
                            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide truncate">
                              {line.label}
                            </span>
                            <span
                              className={`text-xs font-bold mt-1 ${
                                line.isDiscount
                                  ? "text-emerald-700"
                                  : "text-slate-900"
                              }`}
                            >
                              {line.isDiscount
                                ? `− ${money(line.amount)}`
                                : money(line.amount)}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setShowParticularsModal(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition shadow-2xs cursor-pointer"
                        >
                          <FaEdit size={11} className="text-slate-500" /> Adjust Heads
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column (2 of 5): Sticky Payment POS Terminal */}
            <div className="lg:col-span-2">
              <form
                onSubmit={handleCollect}
                className="sticky top-6 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                    <FaReceipt className="text-emerald-600" /> Payment Terminal
                  </h3>
                  {selectedInvoices.length > 0 && (
                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                      {selectedInvoices.length} Selected
                    </span>
                  )}
                </div>

                {/* Advance Wallet Notice if present */}
                {preview && (preview.advanceBalance ?? 0) > 0 && (
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 text-emerald-900 border border-emerald-200/80 text-xs">
                    <FaWallet size={14} className="text-emerald-700 shrink-0" />
                    <span>
                      Advance Credit: <strong>{money(preview.advanceBalance)}</strong> (applied automatically)
                    </span>
                  </div>
                )}

                {/* Selected Invoices Tally */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Selected Bills:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedInvoices.length === 0
                        ? "None (Manual Entry)"
                        : `${selectedInvoices.length} Month(s)`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">Selected Dues:</span>
                    <span className="text-base font-extrabold text-slate-900">
                      {money(selectedTotal)}
                    </span>
                  </div>
                </div>

                {/* Amount to Collect Input */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label className="font-bold text-slate-700 uppercase tracking-wide">
                      Amount Received *
                    </label>
                    {selectedTotal > 0 && Number(amount) !== selectedTotal && (
                      <button
                        type="button"
                        onClick={() => setAmount(String(selectedTotal))}
                        className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                      >
                        Fill Exact ({money(selectedTotal)})
                      </button>
                    )}
                  </div>

                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">
                      PKR
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0"
                      className="w-full h-12 pl-13 pr-4 rounded-xl border border-slate-200 bg-white text-lg font-extrabold text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  {/* Instant Calculation Status */}
                  {selectedTotal > 0 && Number(amount) > 0 && (
                    <div className="text-[11px] font-medium pt-0.5">
                      {Number(amount) === selectedTotal ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <FaCheck size={10} /> Fully settles selected invoice(s).
                        </span>
                      ) : Number(amount) < selectedTotal ? (
                        <span className="text-amber-700">
                          Partial: {money(selectedTotal - Number(amount))} will remain due.
                        </span>
                      ) : (
                        <span className="text-blue-700">
                          Advance: {money(Number(amount) - selectedTotal)} will go to wallet.
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Payment Method Pills */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {METHODS.map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setMethod(m.value)}
                        className={`h-9 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          method === m.value
                            ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment Date */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    value={paidAt}
                    onChange={(e) => setPaidAt(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:border-blue-500 focus:outline-none bg-white"
                  />
                </div>

                {/* Optional Reference & Notes Toggle */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setShowPaymentNotes(!showPaymentNotes)}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    {showPaymentNotes ? "− Hide Note / Reference" : "+ Add Cheque # / Reference / Note"}
                  </button>

                  {showPaymentNotes && (
                    <div className="mt-2.5 space-y-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Cheque / Transaction Ref #
                        </label>
                        <input
                          type="text"
                          value={reference}
                          onChange={(e) => setReference(e.target.value)}
                          placeholder="e.g. CHQ-9901 or TXN-4412"
                          className="w-full h-8.5 px-2.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Cashier Note (Optional)
                        </label>
                        <input
                          type="text"
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          placeholder="e.g. Paid by father"
                          className="w-full h-8.5 px-2.5 rounded-lg border border-slate-200 text-xs bg-white"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={collecting || !studentId || Number(amount) <= 0}
                  className="w-full h-12 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 disabled:opacity-50 transition shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed mt-2"
                >
                  {collecting ? (
                    <span>Recording Payment...</span>
                  ) : (
                    <>
                      <FaPrint size={14} />
                      <span>
                        Collect {Number(amount) > 0 ? money(Number(amount)) : "Payment"} & Print Slip
                      </span>
                    </>
                  )}
                </button>

                {/* Last Payment Confirmation Banner */}
                {lastReceipt && (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold">✓ Saved: Receipt #{lastReceipt.receiptNo}</p>
                      <p className="text-emerald-700 text-[11px]">
                        Collected {money(lastReceipt.amount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (lastReceipt.id) {
                          const receiptData = await getReceipt(lastReceipt.id).unwrap();
                          setActiveReceipt(receiptData);
                        }
                      }}
                      disabled={loadingReceipt}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold text-[11px] hover:bg-emerald-800 transition shrink-0 flex items-center gap-1 shadow-2xs cursor-pointer"
                    >
                      <FaPrint size={10} /> Print Slip
                    </button>
                  </div>
                )}
              </form>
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
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <FaReceipt className="text-blue-600" /> Reprint Payment Receipt
              </h3>
              <button
                type="button"
                onClick={() => setShowReprintModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>
            <form onSubmit={handleReprintReceipt} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Receipt Number or Payment ID
                </label>
                <input
                  type="text"
                  autoFocus
                  value={reprintReceiptQuery}
                  onChange={(e) => setReprintReceiptQuery(e.target.value)}
                  placeholder="e.g. REC-2026-0001"
                  className="w-full h-11 rounded-xl border border-slate-200 px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReprintModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loadingReceipt || !reprintReceiptQuery.trim()}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
                >
                  {loadingReceipt ? "Finding..." : "Find & Print Receipt"}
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

      toast.success("Student fee particulars updated successfully");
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
              Adjust Fee Heads for {studentName}
            </h3>
            <p className="text-xs text-slate-500">
              Update custom monthly or one-time amounts for this specific student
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
                        className="w-full h-8.5 px-2.5 text-right font-bold text-xs rounded-lg border border-slate-200 bg-white disabled:bg-slate-100 disabled:text-slate-400 focus:border-blue-500 focus:outline-none"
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
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-xs"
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
