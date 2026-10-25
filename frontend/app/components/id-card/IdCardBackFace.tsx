"use client";

import type { IdCardData, IdCardTemplate } from "./IdCardTypes";
import { VectorQrCodeSvg, CursiveSignatureSvg } from "./IdCardSvgAssets";
import { FaPhoneAlt, FaMapMarkerAlt, FaIdCard } from "react-icons/fa";

interface Props {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(
    field: K,
    value: IdCardData[K]
  ) => void;
  isEditing?: boolean;
}

type Theme = {
  accent: string;
  accentSoft: string;
  ink: string;
  bar: string;
};

const THEMES: Record<IdCardTemplate, Theme> = {
  "blue-waves": {
    accent: "#0c2247",
    accentSoft: "#e0f2fe",
    ink: "#0c2247",
    bar: "linear-gradient(90deg,#0c2247,#1fa7dc)",
  },
  "gold-geometric": {
    accent: "#121633",
    accentSoft: "#fef3c7",
    ink: "#121633",
    bar: "linear-gradient(90deg,#121633,#d97706)",
  },
  midnight: {
    accent: "#0f172a",
    accentSoft: "#e0e7ff",
    ink: "#0f172a",
    bar: "linear-gradient(90deg,#0f172a,#6366f1)",
  },
  emerald: {
    accent: "#064e3b",
    accentSoft: "#d1fae5",
    ink: "#064e3b",
    bar: "linear-gradient(90deg,#064e3b,#10b981)",
  },
  crimson: {
    accent: "#7f1d1d",
    accentSoft: "#fee2e2",
    ink: "#7f1d1d",
    bar: "linear-gradient(90deg,#7f1d1d,#dc2626)",
  },
  clean: {
    accent: "#1e293b",
    accentSoft: "#f1f5f9",
    ink: "#1e293b",
    bar: "linear-gradient(90deg,#1e293b,#64748b)",
  },
};

/**
 * School ID best practice for the reverse:
 * emergency contact, student ID, session, school return address/phone, short notice, QR.
 * Keep text short — not a policy manual.
 */
export default function IdCardBackFace({ data }: Props) {
  const theme = THEMES[data.template] ?? THEMES.clean;
  const notice =
    data.rules?.[0] ||
    "Property of the school · Non-transferable · Carry on campus at all times.";
  const foundLine =
    data.rules?.[1] ||
    "If found, please return to the school office at the address below.";

  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[14px] border border-slate-200/90 bg-white shadow-[0_16px_36px_-12px_rgba(15,23,42,0.28)] transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
      aria-label="Student ID Card Back"
    >
      <div className="h-1.5 w-full" style={{ background: theme.bar }} />

      <div className="relative flex h-[calc(100%-0.375rem)] flex-col px-[4.5%] pb-[3%] pt-[2.5%] print:px-[4mm] print:pb-[2.5mm] print:pt-[2mm]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-1.5">
          <div className="min-w-0">
            <p
              className="truncate text-[9px] font-black uppercase tracking-[0.12em]"
              style={{ color: theme.ink }}
            >
              {data.schoolName || "School"}
            </p>
            <p className="text-[7.5px] font-medium text-slate-500">
              {data.backSubtitle || "Official student identity card"}
            </p>
          </div>
          <span
            className="shrink-0 rounded-md px-2 py-0.5 text-[7px] font-bold uppercase tracking-wider"
            style={{ background: theme.accentSoft, color: theme.accent }}
          >
            {data.backTitle || "Emergency"}
          </span>
        </div>

        {/* Key facts — emergency, ID, validity (no blood group on card art) */}
        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
          <Fact
            label="Emergency"
            value={data.emergencyContactName || "Parent / Guardian"}
            sub={data.emergencyPhone || data.phone || "—"}
            icon={<FaPhoneAlt size={7} style={{ color: theme.accent }} />}
            theme={theme}
          />
          <Fact
            label="Student ID"
            value={data.studentId || "—"}
            sub={data.className || "Class"}
            icon={<FaIdCard size={7} style={{ color: theme.accent }} />}
            theme={theme}
          />
          <Fact
            label="Valid for"
            value={data.academicSession || "Session"}
            sub={data.expiryDate ? `Until ${data.expiryDate}` : "Academic year"}
            theme={theme}
          />
        </div>

        {/* Return-to school */}
        <div
          className="mt-1.5 flex-1 rounded-lg border px-2 py-1.5"
          style={{ borderColor: `${theme.accent}22`, background: theme.accentSoft }}
        >
          <p
            className="text-[7px] font-extrabold uppercase tracking-wider"
            style={{ color: theme.accent }}
          >
            If found — return to school
          </p>
          <p
            className="mt-0.5 flex items-start gap-1 text-[7.5px] font-semibold leading-snug"
            style={{ color: theme.ink }}
          >
            <FaMapMarkerAlt size={7} className="mt-0.5 shrink-0" />
            <span className="line-clamp-2">
              {data.schoolAddress || "School campus address"}
            </span>
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[7.5px] font-semibold text-slate-600">
            <FaPhoneAlt size={6.5} style={{ color: theme.accent }} />
            {data.schoolPhone || "—"}
            {data.schoolEmail ? ` · ${data.schoolEmail}` : ""}
          </p>
        </div>

        {/* Short notice + QR + signature */}
        <div className="mt-1.5 flex items-end justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-[7px] leading-snug text-slate-600">{notice}</p>
            <p className="text-[7px] leading-snug text-slate-500">{foundLine}</p>
            <div className="pt-0.5">
              {data.principalSignatureUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.principalSignatureUrl}
                  alt=""
                  className="h-3.5 w-auto max-w-[72px] object-contain"
                />
              ) : data.showSignature ? (
                <CursiveSignatureSvg className="h-3.5 w-14 text-slate-800" />
              ) : null}
              {(data.showSignature || data.principalSignatureUrl) && (
                <p
                  className="text-[6.5px] font-bold"
                  style={{ color: theme.ink }}
                >
                  {data.principalName || "Principal"}
                </p>
              )}
            </div>
          </div>

          {data.showQrCode !== false && (
            <div className="flex shrink-0 flex-col items-center">
              <VectorQrCodeSvg
                value={data.qrCodeText || data.studentId || "STUDENT"}
                size={36}
                color={theme.ink}
              />
              <p className="mt-0.5 text-[6px] font-medium text-slate-400">
                Verify
              </p>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function Fact({
  label,
  value,
  sub,
  icon,
  theme,
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ReactNode;
  theme: Theme;
}) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/80 px-1.5 py-1">
      <p className="flex items-center gap-1 text-[6.5px] font-extrabold uppercase tracking-wider text-slate-400">
        {icon}
        {label}
      </p>
      <p
        className="mt-0.5 truncate text-[8px] font-bold leading-tight"
        style={{ color: theme.ink }}
      >
        {value}
      </p>
      {sub && (
        <p className="truncate text-[6.5px] font-medium text-slate-500">{sub}</p>
      )}
    </div>
  );
}
