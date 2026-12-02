"use client";

export function ExamBreadcrumb({ current: _current }: { current: string }) {
  // Top header already renders route breadcrumbs; keep export as a no-op to avoid duplicate bars.
  return null;
}

export function ExamStepTitle({
  step,
  title,
}: {
  step: number | string;
  title: string;
}) {
  return (
    <div className="mb-4 flex min-w-0 items-center gap-2.5 sm:gap-3">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-600 text-xs font-semibold text-white tabular-nums">
        {step}
      </span>
      <h2 className="min-w-0 text-base font-semibold text-slate-900">
        {title}
      </h2>
    </div>
  );
}

export const examInputClass =
  "w-full h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500/15 focus:border-sky-500";

export function formatExamDate(value?: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
