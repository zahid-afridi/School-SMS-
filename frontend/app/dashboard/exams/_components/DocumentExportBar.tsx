"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FaFilePdf, FaFileWord, FaPrint } from "react-icons/fa";
import { exportDocument, type ExportFormat } from "@/lib/documentExport";
import type { ResultCardData } from "@/redux/features/exams/examTypes";
import type { SchoolDocumentDesign } from "@/lib/schoolDocumentDesign";

export default function DocumentExportBar({
  elementId,
  filename,
  disabled,
  label = "Export & print",
  resultCards,
  design,
}: {
  elementId: string;
  filename: string;
  disabled?: boolean;
  label?: string;
  /** When set, PDF/Word use a reliable jsPDF / HTML builder (not a screenshot). */
  resultCards?: ResultCardData[];
  design?: SchoolDocumentDesign;
}) {
  const [busy, setBusy] = useState<ExportFormat | null>(null);

  const run = async (format: ExportFormat) => {
    if (disabled) {
      toast.error("Generate the document first");
      return;
    }
    setBusy(format);
    try {
      await exportDocument(format, {
        elementId,
        filename,
        resultCards,
        design,
      });
      if (format === "pdf") toast.success("PDF downloaded");
      if (format === "word") toast.success("Word file downloaded");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Export failed. Try again."
      );
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="print:hidden flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <h3 className="text-sm font-semibold text-slate-900">{label}</h3>
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-3 sm:flex sm:flex-wrap">
        <button
          type="button"
          disabled={!!busy || disabled}
          onClick={() => run("print")}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:opacity-50"
        >
          <FaPrint size={13} />
          {busy === "print" ? "Opening…" : "Print"}
        </button>
        <button
          type="button"
          disabled={!!busy || disabled}
          onClick={() => run("pdf")}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <FaFilePdf size={13} className="text-slate-500" />
          {busy === "pdf" ? "Saving PDF…" : "PDF"}
        </button>
        <button
          type="button"
          disabled={!!busy || disabled}
          onClick={() => run("word")}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
        >
          <FaFileWord size={13} className="text-slate-500" />
          {busy === "word" ? "Saving Word…" : "Word"}
        </button>
      </div>
    </div>
  );
}
