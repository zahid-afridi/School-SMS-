"use client";

import { GraduationCap } from "lucide-react";

type PageLoaderProps = {
  label?: string;
  compact?: boolean;
  className?: string;
};

export default function PageLoader({
  label = "Loading...",
  compact = false,
  className = "",
}: PageLoaderProps) {
  if (compact) {
    return (
      <div
        className={`flex w-full items-center justify-center py-8 ${className}`}
        role="status"
        aria-live="polite"
        aria-label={label}
      >
        <div className="flex flex-col items-center gap-2.5">
          <span
            className="h-6 w-6 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#4F46E5]"
            aria-hidden="true"
          />
          <p className="text-xs font-medium text-[#71717A]">{label}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex min-h-[55vh] w-full items-center justify-center py-12 ${className}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="flex flex-col items-center gap-3.5">
        <div className="relative flex h-12 w-12 items-center justify-center">
          <span
            className="absolute inset-0 animate-spin rounded-full border-2 border-[#E4E4E7] border-t-[#4F46E5]"
            aria-hidden="true"
          />
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EEF2FF] text-[#4F46E5]">
            <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
          </span>
        </div>

        <p className="text-[13px] font-medium text-[#71717A]">{label}</p>
      </div>
    </div>
  );
}

export function ButtonLoader({ label = "Working" }: { label?: string }) {
  return (
    <span className="inline-flex items-center justify-center gap-2">
      <span
        className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white"
        aria-hidden="true"
      />
      <span>{label}</span>
    </span>
  );
}
