"use client";

import PageLoader from "@/app/components/PageLoader";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaPhone,
  FaSearch,
  FaWhatsapp,
  FaDownload,
  FaPrint,
} from "react-icons/fa";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import { useGetFeeDefaultersQuery } from "@/redux/features/fees/feeApi";
import { useSendFeesWhatsAppMutation } from "@/redux/features/messages/messageApi";
import InvoiceChallanModal from "../components/InvoiceChallanModal";
import FeeNavHeader from "../components/FeeNavHeader";

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
}

export default function DefaultersPage() {
  const { data: classes = [] } = useGetAllClassesQuery();
  const [classId, setClassId] = useState("");
  const [search, setSearch] = useState("");
  const [challanInvoiceId, setChallanInvoiceId] = useState<string | null>(null);
  const { data, isLoading, isError } = useGetFeeDefaultersQuery(
    classId ? { classId } : undefined
  );
  const [sendWhatsApp, { isLoading: sendingWhatsApp }] =
    useSendFeesWhatsAppMutation();

  const [sendingSingleId, setSendingSingleId] = useState<string | null>(null);
  const [bulkSending, setBulkSending] = useState(false);

  const handleSendWhatsApp = async (
    studentId: string,
    studentName: string,
    amount: number,
    dueDate?: string | null
  ) => {
    setSendingSingleId(studentId);
    try {
      await sendWhatsApp({
        studentId,
        studentName,
        amount,
        dueDate: dueDate || "Immediate",
        remainingBalance: amount,
      }).unwrap();
      toast.success(`WhatsApp fee reminder sent to ${studentName}!`);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ??
          "Failed to send WhatsApp reminder. Check WhatsApp session under Messages."
      );
    } finally {
      setSendingSingleId(null);
    }
  };

  const handleSendAllWhatsApp = async () => {
    if (defaulters.length === 0) {
      toast.error("No overdue students to remind.");
      return;
    }
    setBulkSending(true);
    let success = 0;
    let failed = 0;

    for (const d of defaulters) {
      try {
        await sendWhatsApp({
          studentId: d.student.id,
          studentName: d.student.name,
          amount: d.totalBalance,
          dueDate: d.oldestDue || "Immediate",
          remainingBalance: d.totalBalance,
        }).unwrap();
        success++;
      } catch {
        failed++;
      }
    }

    if (success > 0) {
      toast.success(`WhatsApp reminder sent to ${success} student(s)!`);
    }
    if (failed > 0) {
      toast.error(`Failed to send to ${failed} student(s). Check WhatsApp connection.`);
    }
    setBulkSending(false);
  };

  const defaulters =
    data?.defaulters.filter((d) => {
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        d.student.name.toLowerCase().includes(q) ||
        d.student.registrationNo.toLowerCase().includes(q) ||
        (d.className ?? "").toLowerCase().includes(q)
      );
    }) ?? [];

  const handleExportCSV = () => {
    if (!defaulters || defaulters.length === 0) return;
    const header = [
      "Student Name",
      "Registration No",
      "Class",
      "Section",
      "Roll No",
      "Contact Phone",
      "Unpaid Months",
      "Oldest Due",
      "Total Outstanding (PKR)",
    ];
    const rows = defaulters.map((d) => [
      d.student.name,
      d.student.registrationNo,
      d.className ?? "—",
      d.sectionName ?? "—",
      d.rollNo ?? "—",
      d.student.contactPhone ?? "—",
      d.unpaidMonths,
      d.oldestDue ?? "—",
      d.totalBalance,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [header, ...rows]
        .map((e) => e.map((val) => `"${String(val).replace(/"/g, '""')}"`).join(","))
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fee_defaulters_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full min-w-0 pb-16">
      <div className="max-w-6xl mx-auto space-y-6">
        <FeeNavHeader
          title="Overdue students"
          subtitle="Students who still owe a bill for this month or earlier. Later months are not listed here."
        />

        {data && (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <div>
              <p className="text-xs text-slate-500 font-medium">
                Total overdue amount
              </p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-2xl font-bold text-slate-900">
                  {money(data.totalOutstanding)}
                </span>
                <span className="text-xs text-slate-500">
                  across {data.count} student{data.count === 1 ? "" : "s"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleSendAllWhatsApp()}
                disabled={bulkSending || defaulters.length === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
                title="Send WhatsApp fee reminder to all listed overdue students"
              >
                <FaWhatsapp size={13} />
                <span>{bulkSending ? "Sending Reminders…" : `Remind All (${defaulters.length})`}</span>
              </button>

              <button
                type="button"
                onClick={handleExportCSV}
                disabled={defaulters.length === 0}
                className="inline-flex cursor-pointer items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
              >
                <FaDownload size={10} className="text-slate-400" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or registration #..."
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:border-slate-800 focus:outline-none"
            />
          </div>
          <select
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-800 focus:border-slate-800 focus:outline-none"
          >
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.className}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <PageLoader compact label="Loading overdue students" />
        ) : isError ? (
          <p className="text-xs text-rose-500">Failed to load overdue students.</p>
        ) : defaulters.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-500 text-xs shadow-2xs space-y-2">
            <p className="font-semibold text-slate-800 text-sm">No overdue students</p>
            <p className="text-slate-400 max-w-sm mx-auto">All students are up to date with their fee payments for this filter.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {defaulters.map((d) => (
              <div
                key={d.student.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold text-slate-900 truncate">
                        {d.student.name}
                      </h2>
                      <span className="text-[11px] text-slate-500 font-mono">
                        #{d.student.registrationNo}
                      </span>
                      {d.className && (
                        <span className="text-[11px] text-slate-600 bg-slate-100 px-1.5 py-0.2 rounded">
                          {d.className}
                          {d.sectionName ? ` · ${d.sectionName}` : ""}
                          {d.rollNo ? ` · Roll ${d.rollNo}` : ""}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                      {d.student.contactPhone && (
                        <span className="flex items-center gap-1">
                          <FaPhone size={9} className="text-slate-400" />
                          {d.student.contactPhone}
                        </span>
                      )}
                      <span>
                        {d.unpaidMonths} unpaid month{d.unpaidMonths > 1 ? "s" : ""}
                        {d.oldestDue ? ` (since ${d.oldestDue})` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="text-sm font-bold text-slate-900">
                        {money(d.totalBalance)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleSendWhatsApp(
                            d.student.id,
                            d.student.name,
                            d.totalBalance,
                            d.oldestDue
                          )
                        }
                        disabled={sendingSingleId === d.student.id || bulkSending}
                        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 cursor-pointer transition"
                        title="Send WhatsApp reminder"
                      >
                        <FaWhatsapp size={13} className="text-emerald-600" />
                        <span>{sendingSingleId === d.student.id ? "Sending…" : "Remind"}</span>
                      </button>

                      {d.invoices && d.invoices.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setChallanInvoiceId(
                              d.invoices[d.invoices.length - 1].id
                            )
                          }
                          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                          title="Print challan"
                        >
                          <FaPrint size={10} className="text-slate-400" />
                          <span>Challan</span>
                        </button>
                      )}

                      <Link
                        href={`/dashboard/fees/collect?studentId=${d.student.id}`}
                        className="inline-flex items-center h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
                      >
                        Collect
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Printable Challan Modal */}
        <InvoiceChallanModal
          invoiceId={challanInvoiceId}
          onClose={() => setChallanInvoiceId(null)}
        />
      </div>
    </div>
  );
}
