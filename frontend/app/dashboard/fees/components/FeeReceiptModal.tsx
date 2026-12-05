"use client";

import { useState } from "react";
import { FaPrint, FaTimes, FaReceipt } from "react-icons/fa";
import type { FeeReceiptData } from "@/redux/features/fees/feeTypes";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { resolveUploadUrl } from "@/lib/apiBase";

interface FeeReceiptModalProps {
  receipt: FeeReceiptData | null;
  onClose: () => void;
}

function money(n?: number) {
  return `PKR ${(n ?? 0).toLocaleString()}`;
}

function classLabel(student: FeeReceiptData["student"]) {
  const section = student.sectionName ? `-${student.sectionName}` : "";
  const roll = student.rollNo ? ` · Roll ${student.rollNo}` : "";
  return `${student.className}${section}${roll}`;
}

function SchoolHeader({
  schoolName,
  schoolAddress,
  schoolPhone,
  schoolLogo,
  compact = false,
}: {
  schoolName: string;
  schoolAddress?: string | null;
  schoolPhone?: string | null;
  schoolLogo: string;
  compact?: boolean;
}) {
  return (
    <div className={`text-center ${compact ? "pb-2" : "pb-3"}`}>
      <img
        src={schoolLogo}
        alt=""
        className={`mx-auto object-contain ${compact ? "mb-1.5 h-10 w-10" : "mb-2 h-14 w-14"}`}
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
        }}
      />
      <h1
        className={`font-bold uppercase leading-tight tracking-wide text-black ${
          compact ? "text-[12px]" : "text-[15px] sm:text-[16px]"
        }`}
      >
        {schoolName}
      </h1>
      {(schoolAddress || schoolPhone) && (
        <p
          className={`mx-auto mt-1 max-w-[95%] font-medium leading-snug text-black ${
            compact ? "text-[8.5px]" : "text-[10.5px]"
          }`}
        >
          {[schoolAddress, schoolPhone ? `Tel: ${schoolPhone}` : null]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </div>
  );
}

function CopyReceipt({
  receipt,
  schoolName,
  schoolAddress,
  schoolPhone,
  schoolLogo,
  copyTitle,
}: {
  receipt: FeeReceiptData;
  schoolName: string;
  schoolAddress?: string | null;
  schoolPhone?: string | null;
  schoolLogo: string;
  copyTitle: string;
}) {
  const paidAt = new Date(receipt.paidAt);

  return (
    <article className="relative flex h-full flex-col overflow-hidden border-2 border-black bg-white text-black">
      <div className="pointer-events-none absolute inset-2 border border-black/40" />

      <div className="relative z-[1] flex h-full flex-col px-3 py-3">
        <SchoolHeader
          schoolName={schoolName}
          schoolAddress={schoolAddress}
          schoolPhone={schoolPhone}
          schoolLogo={schoolLogo}
          compact
        />

        <div className="mb-2 flex items-center justify-between border-y-2 border-black py-1.5">
          <p className="text-[11px] font-bold tracking-[0.14em]">FEE RECEIPT</p>
          <p className="border border-black px-1.5 py-0.5 text-[9px] font-bold uppercase">
            {copyTitle}
          </p>
        </div>

        <div className="mb-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] leading-snug">
          <Info label="Receipt No." value={receipt.receiptNo} strong />
          <Info
            label="Date"
            value={paidAt.toLocaleDateString(undefined, {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          />
          <Info label="Student" value={receipt.student.name} strong />
          <Info label="Reg. No." value={receipt.student.registrationNo} />
          <Info label="Class" value={classLabel(receipt.student)} />
          <Info
            label="Payment"
            value={receipt.method.replaceAll("_", " ")}
          />
          {receipt.student.fatherName && (
            <Info label="Father" value={receipt.student.fatherName} />
          )}
          {receipt.reference && (
            <Info label="Reference" value={receipt.reference} />
          )}
        </div>

        <table className="mb-2 w-full border-collapse text-[10px]">
          <thead>
            <tr className="bg-black text-white">
              <th className="px-1.5 py-1 text-left font-semibold">Particular</th>
              <th className="px-1.5 py-1 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {receipt.allocations.length === 0 ? (
              <tr className="border-b border-black/20">
                <td className="px-1.5 py-1.5" colSpan={2}>
                  Advance kept on student account
                </td>
              </tr>
            ) : (
              receipt.allocations.map((row, index) => (
                <tr
                  key={`${row.invoiceNo}-${index}`}
                  className="border-b border-black/20"
                >
                  <td className="px-1.5 py-1.5 align-top">
                    <span className="font-semibold">{row.monthLabel}</span>
                    <span className="mt-0.5 block text-[8px] font-medium text-black">
                      {row.invoiceNo}
                    </span>
                  </td>
                  <td className="px-1.5 py-1.5 text-right align-top font-semibold">
                    {money(row.allocatedAmount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="mt-auto space-y-1 border-2 border-black p-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wide">
              Total paid
            </span>
            <span className="text-[14px] font-bold">{money(receipt.amount)}</span>
          </div>
          <div className="flex items-center justify-between text-[10px]">
            <span>Still due</span>
            <span className="font-bold">{money(receipt.student.remainingDue)}</span>
          </div>
          {receipt.student.advanceBalance > 0 && (
            <div className="flex items-center justify-between text-[10px]">
              <span>Advance on account</span>
              <span className="font-semibold">
                {money(receipt.student.advanceBalance)}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 flex justify-between gap-3 text-[8.5px]">
          <div className="w-1/2 text-center">
            <div className="mb-1 h-6 border-b border-black" />
            Cashier
          </div>
          <div className="w-1/2 text-center">
            <div className="mb-1 h-6 border-b border-black" />
            School stamp
          </div>
        </div>
      </div>
    </article>
  );
}

function Info({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[8px] font-semibold uppercase tracking-wide text-black">{label}</p>
      <p className={`truncate ${strong ? "font-bold" : "font-medium"}`}>{value}</p>
    </div>
  );
}

function ThermalReceipt({
  receipt,
  schoolName,
  schoolAddress,
  schoolPhone,
  schoolLogo,
}: {
  receipt: FeeReceiptData;
  schoolName: string;
  schoolAddress?: string | null;
  schoolPhone?: string | null;
  schoolLogo: string;
}) {
  const paidAt = new Date(receipt.paidAt);

  return (
    <article className="mx-auto w-[80mm] max-w-full border-2 border-black bg-white px-3 py-3 text-black">
      <SchoolHeader
        schoolName={schoolName}
        schoolAddress={schoolAddress}
        schoolPhone={schoolPhone}
        schoolLogo={schoolLogo}
      />

      <div className="my-2 border-y-2 border-black py-1.5 text-center">
        <p className="text-[12px] font-bold tracking-[0.2em]">FEE RECEIPT</p>
      </div>

      <div className="space-y-1 border-b border-dashed border-black pb-2 text-[11px] leading-snug">
        <Line label="Receipt" value={receipt.receiptNo} strong />
        <Line
          label="Date"
          value={`${paidAt.toLocaleDateString()} ${paidAt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}`}
        />
        <Line label="Student" value={receipt.student.name} strong />
        <Line label="Reg. No." value={receipt.student.registrationNo} />
        <Line label="Class" value={classLabel(receipt.student)} />
        {receipt.student.fatherName && (
          <Line label="Father" value={receipt.student.fatherName} />
        )}
        <Line label="Paid by" value={receipt.method.replaceAll("_", " ")} />
      </div>

      <div className="border-b border-dashed border-black py-2 text-[11px] leading-snug">
        <div className="mb-1 flex justify-between font-bold">
          <span>Month</span>
          <span>Amount</span>
        </div>
        {receipt.allocations.length === 0 ? (
          <p>Advance kept on account</p>
        ) : (
          receipt.allocations.map((row, index) => (
            <div
              key={`${row.invoiceNo}-${index}`}
              className="flex justify-between gap-2 py-0.5"
            >
              <span>{row.monthLabel}</span>
              <span className="shrink-0 font-semibold">
                {money(row.allocatedAmount)}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="space-y-1 border-b border-dashed border-black py-2 text-[11px] leading-snug">
        <div className="flex justify-between text-[13px] font-bold">
          <span>TOTAL PAID</span>
          <span>{money(receipt.amount)}</span>
        </div>
        <Line label="Still due" value={money(receipt.student.remainingDue)} />
        {receipt.student.advanceBalance > 0 && (
          <Line
            label="Advance"
            value={money(receipt.student.advanceBalance)}
          />
        )}
      </div>

      <div className="pt-4 text-center text-[10px] font-medium text-black">
        <p>Thank you.</p>
        <div className="mx-auto mt-5 w-28 border-t border-black pt-1 font-semibold">
          Authorized
        </div>
      </div>
    </article>
  );
}

function Line({
  label,
  value,
  strong = false,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 font-semibold text-black">{label}</span>
      <span className={`text-right text-black ${strong ? "font-bold" : "font-semibold"}`}>
        {value}
      </span>
    </div>
  );
}

export default function FeeReceiptModal({
  receipt,
  onClose,
}: FeeReceiptModalProps) {
  const [layout, setLayout] = useState<"challan" | "thermal">("challan");
  const { data: mySchool } = useGetMySchoolQuery();

  if (!receipt) return null;

  const schoolName = mySchool?.name || receipt.school.name || "School SMS";
  const schoolAddress = mySchool?.address || receipt.school.address;
  const schoolPhone = mySchool?.phone || receipt.school.phone;
  const schoolLogo =
    resolveUploadUrl(mySchool?.logoUrl || receipt.school.logoUrl) ||
    "/images.png";

  const copies = ["Student Copy", "School Copy", "Accounts Copy"];

  return (
    <div className="fee-receipt-print-root fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-3 backdrop-blur-sm sm:p-4">
      <style>{`
        @media print {
          @page { margin: 6mm; }
          body * { visibility: hidden !important; }
          .fee-receipt-print-root,
          .fee-receipt-print-root * { visibility: visible !important; }
          .fee-receipt-print-root {
            position: fixed !important;
            inset: 0 !important;
            display: block !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            overflow: visible !important;
            backdrop-filter: none !important;
          }
          .fee-receipt-print-sheet {
            max-height: none !important;
            overflow: visible !important;
            border: none !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            width: 100% !important;
            max-width: none !important;
          }
          .fee-receipt-print-toolbar { display: none !important; }
          .fee-receipt-print-body {
            background: white !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          .fee-receipt-print-body article {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="fee-receipt-print-sheet relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="fee-receipt-print-toolbar flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#EEF2FF] text-[#4F46E5]">
              <FaReceipt size={16} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Fee receipt</h2>
              <p className="text-xs text-slate-500">
                {receipt.receiptNo} ·{" "}
                {new Date(receipt.paidAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="mr-1 flex rounded-xl bg-slate-200 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setLayout("challan")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                  layout === "challan"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                3-part challan
              </button>
              <button
                type="button"
                onClick={() => setLayout("thermal")}
                className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                  layout === "thermal"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Thermal slip
              </button>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-[#4338CA]"
            >
              <FaPrint size={13} />
              Print
            </button>

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <FaTimes size={16} />
            </button>
          </div>
        </div>

        <div className="fee-receipt-print-body flex-1 overflow-y-auto bg-[#f5f7fb] p-4 sm:p-6">
          {layout === "challan" ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3 print:grid-cols-3 print:gap-2">
              {copies.map((title) => (
                <CopyReceipt
                  key={title}
                  receipt={receipt}
                  schoolName={schoolName}
                  schoolAddress={schoolAddress}
                  schoolPhone={schoolPhone}
                  schoolLogo={schoolLogo}
                  copyTitle={title}
                />
              ))}
            </div>
          ) : (
            <ThermalReceipt
              receipt={receipt}
              schoolName={schoolName}
              schoolAddress={schoolAddress}
              schoolPhone={schoolPhone}
              schoolLogo={schoolLogo}
            />
          )}
        </div>
      </div>
    </div>
  );
}
