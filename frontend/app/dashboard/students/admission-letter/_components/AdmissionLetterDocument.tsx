"use client";

import React from "react";
import type { Student } from "@/redux/features/students/studentTypes";
import type { School } from "@/redux/features/school/schoolTypes";
import { resolveUploadUrl } from "@/lib/apiBase";
import type { AdmissionLetterSettings } from "./admissionLetterTypes";
import { DEFAULT_ADMISSION_LETTER_SETTINGS } from "./admissionLetterTypes";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function genderLabel(g?: string | null) {
  if (!g) return "—";
  if (g === "MALE") return "Male";
  if (g === "FEMALE") return "Female";
  return "Other";
}

function classLabel(student: Student) {
  const e = student.enrollments?.[0];
  if (!e?.class?.className) return "—";
  return e.section?.sectionName
    ? `${e.class.className} (${e.section.sectionName})`
    : e.class.className;
}

function parentOf(student: Student, type: "FATHER" | "MOTHER") {
  return student.parents?.find((p) => p.parent.type === type)?.parent;
}

function QrBlock({ label, data }: { label: string; data: string }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=96x96&margin=4&data=${encodeURIComponent(
    data
  )}`;
  return (
    <div className="flex flex-col items-center gap-0.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={label}
        width={68}
        height={68}
        className="h-[68px] w-[68px] rounded border border-slate-200 bg-white print:h-[16mm] print:w-[16mm]"
        crossOrigin="anonymous"
      />
      <p className="text-center text-[8px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
    </div>
  );
}

export default function AdmissionLetterDocument({
  student,
  school,
  settings = DEFAULT_ADMISSION_LETTER_SETTINGS,
}: {
  student: Student;
  school?: School;
  settings?: AdmissionLetterSettings;
}) {
  const enrollment = student.enrollments?.[0];
  const father = parentOf(student, "FATHER");
  const mother = parentOf(student, "MOTHER");
  const photo = resolvePhoto(student.photoUrl);
  const logo = resolvePhoto(school?.logoUrl);

  const schoolName = settings.schoolName || school?.name || "School Name";
  const schoolAddress = settings.schoolAddress || school?.address || "";
  const schoolContact =
    settings.schoolContact ||
    [school?.phone, school?.email, school?.website].filter(Boolean).join("  •  ");

  const portalUrl =
    school?.website?.trim() ||
    (typeof window !== "undefined" ? window.location.origin : "https://school.local");

  const theme = settings.theme;

  // Theme-specific styles
  const themeStyles = {
    "modern-blue": {
      outerBorder: "border-sky-600",
      topBanner: "bg-gradient-to-r from-sky-700 via-sky-600 to-sky-800 text-white",
      badgeColor: "bg-sky-100 text-sky-900 border-sky-300",
      headingColor: "text-sky-900",
      subheadingColor: "text-sky-700",
      accentBar: "bg-sky-600",
      tableHeader: "bg-sky-50 text-sky-900 border-sky-200",
      boxBg: "bg-sky-50/50 border-sky-100",
    },
    "formal-maroon": {
      outerBorder: "border-rose-900",
      topBanner: "bg-gradient-to-r from-rose-950 via-rose-900 to-rose-950 text-white",
      badgeColor: "bg-amber-100 text-amber-950 border-amber-300",
      headingColor: "text-rose-950",
      subheadingColor: "text-rose-900",
      accentBar: "bg-rose-900",
      tableHeader: "bg-amber-50/70 text-rose-950 border-amber-200",
      boxBg: "bg-rose-50/40 border-rose-100",
    },
    "emerald-crest": {
      outerBorder: "border-emerald-700",
      topBanner: "bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white",
      badgeColor: "bg-emerald-100 text-emerald-950 border-emerald-300",
      headingColor: "text-emerald-950",
      subheadingColor: "text-emerald-800",
      accentBar: "bg-emerald-700",
      tableHeader: "bg-emerald-50 text-emerald-950 border-emerald-200",
      boxBg: "bg-emerald-50/40 border-emerald-100",
    },
    classic: {
      outerBorder: "border-slate-800",
      topBanner: "bg-slate-900 text-white",
      badgeColor: "bg-slate-100 text-slate-900 border-slate-300",
      headingColor: "text-slate-900",
      subheadingColor: "text-slate-700",
      accentBar: "bg-slate-800",
      tableHeader: "bg-slate-100 text-slate-900 border-slate-300",
      boxBg: "bg-slate-50 border-slate-200",
    },
    minimal: {
      outerBorder: "border-black",
      topBanner: "bg-black text-white",
      badgeColor: "bg-neutral-100 text-black border-neutral-300",
      headingColor: "text-black",
      subheadingColor: "text-neutral-800",
      accentBar: "bg-black",
      tableHeader: "bg-neutral-100 text-black border-neutral-300",
      boxBg: "bg-white border-neutral-200",
    },
  }[theme];

  return (
    <article
      id="admission-letter-document"
      className={`admission-letter-document relative mx-auto w-full max-w-[210mm] overflow-hidden rounded-2xl border-2 ${themeStyles.outerBorder} bg-white text-slate-800 shadow-xl print:max-w-none print:rounded-none print:border-0 print:shadow-none`}
    >
      {/* Subtle watermark if enabled */}
      {settings.showWatermark && logo && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.035] print:opacity-[0.04]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} alt="" className="h-[360px] w-[360px] object-contain" />
        </div>
      )}

      {/* Header Banner */}
      <header className={`relative px-6 py-5 sm:px-8 sm:py-6 ${themeStyles.topBanner}`}>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-md">
              {logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logo}
                  alt={schoolName}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="text-2xl font-black text-slate-900">
                  {schoolName.charAt(0)}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight uppercase">
                {schoolName}
              </h1>
              {schoolAddress && (
                <p className="mt-0.5 text-xs text-white/90 leading-snug">{schoolAddress}</p>
              )}
              {schoolContact && (
                <p className="mt-1 text-[11px] text-white/80">{schoolContact}</p>
              )}
            </div>
          </div>

          <div className="text-center sm:text-right shrink-0">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-white backdrop-blur-sm">
              {settings.sessionText}
            </span>
            <p className="mt-1 text-[10px] text-white/70">
              Ref ID: <span className="font-mono font-bold">{student.id.slice(0, 8).toUpperCase()}</span>
            </p>
          </div>
        </div>
      </header>

      <div className="px-6 py-5 sm:px-8 sm:py-6 print:px-[10mm] print:py-[8mm] text-[12px]">
        {/* Title Bar */}
        <div className="mb-4 text-center">
          <h2
            className={`text-lg sm:text-xl font-black tracking-wide uppercase ${themeStyles.headingColor}`}
          >
            {settings.title}
          </h2>
          <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
            {settings.subtitle}
          </p>
          <div className="mt-2 mx-auto flex items-center justify-center gap-2">
            <span className={`h-0.5 w-12 ${themeStyles.accentBar} rounded-full`} />
            <span className={`h-1.5 w-1.5 ${themeStyles.accentBar} rounded-full`} />
            <span className={`h-0.5 w-12 ${themeStyles.accentBar} rounded-full`} />
          </div>
        </div>

        {/* Greeting & Introductory Letter Body */}
        <div className="mb-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 sm:p-4 text-slate-700">
          <p className="font-bold text-slate-900">{settings.greetingText}</p>
          <p className="mt-1 leading-relaxed text-[11.5px] text-slate-600">{settings.bodyText}</p>
        </div>

        {/* Primary Admission & Student Snapshot */}
        <div className="mb-4 flex flex-col sm:flex-row gap-4 items-start">
          {/* Student Photo */}
          {settings.showPhoto && (
            <div className="mx-auto sm:mx-0 shrink-0 text-center">
              <div className="h-28 w-24 sm:h-32 sm:w-28 overflow-hidden rounded-xl border-2 border-slate-300 bg-slate-100 shadow-sm print:h-[30mm] print:w-[26mm]">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo}
                    alt={student.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-slate-400">
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="mt-1 block text-[9px] font-semibold text-slate-400 uppercase">
                Student Photo
              </span>
            </div>
          )}

          {/* Core Table Grid */}
          <div className="w-full flex-1 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left">
              <tbody>
                <tr className="border-b border-slate-200 bg-slate-50/60">
                  <td className="w-1/4 py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Student Name:
                  </td>
                  <td className="w-1/4 py-1.5 px-3 font-bold text-slate-900">
                    {student.name}
                  </td>
                  <td className="w-1/4 py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Admission Date:
                  </td>
                  <td className="w-1/4 py-1.5 px-3 font-medium text-slate-800">
                    {formatDate(student.admissionDate)}
                  </td>
                </tr>

                <tr className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Registration No:
                  </td>
                  <td className="py-1.5 px-3 font-bold text-sky-700">
                    {student.registrationNo}
                  </td>
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Class & Section:
                  </td>
                  <td className="py-1.5 px-3 font-bold text-slate-900">
                    {classLabel(student)}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-slate-50/60">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Roll Number:
                  </td>
                  <td className="py-1.5 px-3 font-medium text-slate-800">
                    {enrollment?.rollNo || "—"}
                  </td>
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Date of Birth:
                  </td>
                  <td className="py-1.5 px-3 font-medium text-slate-800">
                    {formatDate(student.dateOfBirth)}
                  </td>
                </tr>

                <tr className="border-b border-slate-200">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Gender / Religion:
                  </td>
                  <td className="py-1.5 px-3 font-medium text-slate-800">
                    {genderLabel(student.gender)} / {student.religion || "—"}
                  </td>
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    B-Form / CNIC:
                  </td>
                  <td className="py-1.5 px-3 font-mono font-medium text-slate-800">
                    {student.birthFormId || "—"}
                  </td>
                </tr>

                <tr className="border-b border-slate-200 bg-slate-50/60">
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Blood Group:
                  </td>
                  <td className="py-1.5 px-3 font-medium text-slate-800">
                    {student.bloodGroup || "—"}
                  </td>
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Fee Concession:
                  </td>
                  <td className="py-1.5 px-3 font-medium text-emerald-700">
                    {enrollment?.feeDiscount ? `${enrollment.feeDiscount}% Discount` : "Standard Fee"}
                  </td>
                </tr>

                <tr>
                  <td className="py-1.5 px-3 font-semibold text-slate-600 text-[11px]">
                    Residential Address:
                  </td>
                  <td colSpan={3} className="py-1.5 px-3 font-medium text-slate-800">
                    {student.address || "—"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Guardian & Background Particulars */}
        {settings.showGuardianDetails && (
          <div className="mb-4">
            <h3
              className={`mb-2 font-bold text-xs uppercase tracking-wider ${themeStyles.subheadingColor} flex items-center gap-1.5`}
            >
              <span className={`h-2.5 w-1 rounded-sm ${themeStyles.accentBar}`} />
              Parents & Guardian Particulars
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Father */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Father&apos;s Information
                </p>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                  <div>
                    <span className="text-slate-500 text-[10px]">Name:</span>{" "}
                    <span className="font-semibold text-slate-800">{father?.name || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">CNIC:</span>{" "}
                    <span className="font-mono text-slate-800">{father?.nationalId || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Contact:</span>{" "}
                    <span className="font-medium text-slate-800">{father?.mobileNo || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Occupation:</span>{" "}
                    <span className="font-medium text-slate-800">{father?.occupation || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Mother */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Mother&apos;s Information
                </p>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px]">
                  <div>
                    <span className="text-slate-500 text-[10px]">Name:</span>{" "}
                    <span className="font-semibold text-slate-800">{mother?.name || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">CNIC:</span>{" "}
                    <span className="font-mono text-slate-800">{mother?.nationalId || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Contact:</span>{" "}
                    <span className="font-medium text-slate-800">{mother?.mobileNo || "—"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px]">Profession:</span>{" "}
                    <span className="font-medium text-slate-800">{mother?.profession || "—"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Credentials & QR verification */}
        {(settings.showCredentials || settings.showQrCodes) && (
          <div className="mb-4 flex flex-col sm:flex-row gap-3 items-stretch">
            {settings.showCredentials && (
              <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/60 p-3 flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Official Student Portal Login Credentials
                  </h4>
                  <p className="mt-0.5 text-[10.5px] text-slate-500">
                    Use these credentials on the school website or mobile app to view attendance, exam reports, and challans.
                  </p>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <div className="rounded-lg bg-white border border-slate-200 px-3 py-1">
                    <span className="text-[10px] text-slate-400 uppercase font-medium">Username: </span>
                    <strong className="font-mono text-xs text-sky-800">{student.user?.username || student.registrationNo}</strong>
                  </div>
                  <div className="rounded-lg bg-white border border-slate-200 px-3 py-1">
                    <span className="text-[10px] text-slate-400 uppercase font-medium">Initial Password: </span>
                    <strong className="font-mono text-xs text-slate-700">Issued by Office (Confidential)</strong>
                  </div>
                </div>
              </div>
            )}

            {settings.showQrCodes && (
              <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-2.5 flex items-center justify-center gap-3">
                <QrBlock label="Web Portal" data={portalUrl} />
                <QrBlock label="Mobile App" data={`${portalUrl}?app=download`} />
              </div>
            )}
          </div>
        )}

        {/* School Rules & Instructions */}
        {settings.showRules && settings.rulesList.length > 0 && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/30 p-3">
            <h4
              className={`font-bold text-[11px] uppercase tracking-wider ${themeStyles.subheadingColor} mb-1.5`}
            >
              {settings.rulesHeading}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[10.5px] text-slate-600">
              {settings.rulesList.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-1.5">
                  <span className={`mt-1 h-1 w-1 shrink-0 rounded-full ${themeStyles.accentBar}`} />
                  <span className="leading-snug">{rule}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Signatures & Seal */}
        {settings.showStamps && (
          <footer className="mt-8 pt-4 border-t border-slate-200 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="mx-auto mb-1 h-px w-28 sm:w-36 bg-slate-400" />
              <p className="text-[10px] font-semibold text-slate-700 uppercase">
                Parent / Guardian Signature
              </p>
            </div>
            <div>
              <div className="mx-auto mb-1 h-px w-28 sm:w-36 bg-slate-400" />
              <p className="text-[10px] font-semibold text-slate-700 uppercase">
                {settings.stampLabel}
              </p>
            </div>
            <div>
              <div className="mx-auto mb-1 h-px w-28 sm:w-36 bg-slate-400" />
              <p className="text-[10px] font-semibold text-slate-700 uppercase">
                {settings.authorityDesignation}
              </p>
            </div>
          </footer>
        )}
      </div>
    </article>
  );
}
