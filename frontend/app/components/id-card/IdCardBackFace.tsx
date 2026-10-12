"use client";

import React from "react";
import type { IdCardData } from "./IdCardTypes";
import {
  BlueWavesTopSvg,
  BlueWavesBottomSvg,
  GoldGeometricTopSvg,
  GoldGeometricBottomSvg,
  WingLogoSvg,
  GraduationCapLogoSvg,
  VectorQrCodeSvg,
  CursiveSignatureSvg,
} from "./IdCardSvgAssets";
import { FaPhoneAlt, FaMapMarkerAlt, FaGlobe, FaEnvelope } from "react-icons/fa";

interface Props {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing?: boolean;
}

export default function IdCardBackFace({ data, onChangeField, isEditing = false }: Props) {
  if (data.template === "blue-waves") {
    return <BlueWavesBack data={data} onChangeField={onChangeField} isEditing={isEditing} />;
  }

  if (data.template === "gold-geometric") {
    return <GoldGeometricBack data={data} onChangeField={onChangeField} isEditing={isEditing} />;
  }

  return <ExecutiveModernBack data={data} onChangeField={onChangeField} isEditing={isEditing} />;
}

/**
 * 🌊 TEMPLATE 1 BACK: Blue Waves
 */
function BlueWavesBack({
  data,
  onChangeField,
  isEditing,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing: boolean;
}) {
  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[16px] border border-slate-200/90 bg-white shadow-[0_16px_36px_-12px_rgba(14,37,77,0.38)] transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
      aria-label="Student ID Card Back (Blue Waves)"
    >
      {/* Decorative SVG Waves */}
      <BlueWavesTopSvg />
      <BlueWavesBottomSvg />

      <div className="relative z-10 flex h-full flex-col justify-between px-[5%] pb-[3.5%] pt-[2.5%] print:px-[4.5mm] print:pb-[3mm] print:pt-[2.2mm]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#0c2247]/15 pb-1">
          <div className="flex items-center gap-1.5">
            {data.schoolLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.schoolLogoUrl}
                alt=""
                className="h-5 w-auto object-contain sm:h-6"
              />
            ) : (
              <WingLogoSvg className="h-5 w-6 text-[#0c2247]" />
            )}
            <div className="leading-tight">
              <h3 className="text-[10px] font-black uppercase tracking-[0.16em] text-[#0c2247]">
                {data.schoolName || "GINYARD"}
              </h3>
              <p className="text-[7.5px] font-semibold text-[#1fa7dc]">
                {data.backSubtitle || "Student Identity Pass"}
              </p>
            </div>
          </div>

          <span className="text-[8px] font-extrabold uppercase tracking-widest text-[#0c2247]">
            {data.backTitle || "INSTRUCTIONS"}
          </span>
        </div>

        {/* Rules & Regulations */}
        <div className="my-1 rounded-lg border border-slate-200/80 bg-white/80 p-2 shadow-xs backdrop-blur-xs">
          <ul className="space-y-0.5 text-[7.5px] leading-tight text-slate-700 sm:text-[8px]">
            {data.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-1">
                <span className="font-bold text-[#1fa7dc]">›</span>
                <span className="flex-1">{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Emergency & Validity Card */}
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 p-1.5 text-[8px] sm:text-[8.5px]">
          <div>
            <p className="font-extrabold uppercase tracking-wider text-slate-400">
              Emergency Contact
            </p>
            <p className="truncate font-bold text-slate-800">
              {data.emergencyContactName || "Parent / Guardian"}
            </p>
            <p className="flex items-center gap-1 text-[7.5px] font-semibold text-slate-600">
              <FaPhoneAlt size={7} className="text-[#1fa7dc]" />
              {data.emergencyPhone || data.phone || "—"}
            </p>
          </div>

          <div>
            <p className="font-extrabold uppercase tracking-wider text-slate-400">
              Card Validity
            </p>
            <p className="font-bold text-slate-800">
              Session {data.academicSession || "2024-2025"}
            </p>
            <p className="text-[7.5px] text-slate-600">
              Expires: {data.expiryDate || "30/06/2026"}
            </p>
          </div>
        </div>

        {/* Footer: School Address, QR Code & Signature */}
        <div className="flex items-end justify-between gap-2 pt-1">
          {/* Address and contacts */}
          <div className="min-w-0 flex-1 space-y-0.5 text-[7px] text-slate-600 sm:text-[7.5px]">
            <p className="flex items-center gap-1 truncate font-medium">
              <FaMapMarkerAlt size={6.5} className="text-[#0c2247]" />
              {data.schoolAddress || "123 Education Boulevard"}
            </p>
            <p className="flex items-center gap-1 truncate">
              <FaGlobe size={6.5} className="text-[#0c2247]" />
              {data.schoolWebsite || "www.ginyard.edu"} · {data.schoolEmail}
            </p>
          </div>

          {/* QR Code */}
          {data.showQrCode && (
            <div className="flex flex-col items-center">
              <VectorQrCodeSvg
                value={data.qrCodeText || data.studentId || "STUDENT-PASS"}
                size={34}
                color="#0c2247"
              />
            </div>
          )}

          {/* Principal Signature */}
          <div className="flex shrink-0 flex-col items-center text-center">
            {data.principalSignatureUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.principalSignatureUrl}
                alt="Signature"
                className="h-4 w-auto object-contain"
              />
            ) : (
              <CursiveSignatureSvg className="h-4 w-16 text-[#0c2247]" />
            )}
            <div className="h-px w-16 bg-[#0c2247]/60" />
            <p className="text-[7px] font-bold text-[#0c2247]">
              {data.principalName || "Principal"}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * 🔶 TEMPLATE 2 BACK: Gold Geometric
 */
function GoldGeometricBack({
  data,
  onChangeField,
  isEditing,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing: boolean;
}) {
  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[14px] border border-slate-200/90 bg-[#ffffff] shadow-[0_16px_36px_-12px_rgba(18,22,51,0.38)] transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
      aria-label="Student ID Card Back (Gold Geometric)"
    >
      <GoldGeometricTopSvg />
      <GoldGeometricBottomSvg />

      <div className="relative z-10 flex h-full flex-col justify-between px-[5%] pb-[3.5%] pt-[3%] print:px-[4.5mm] print:pb-[3mm] print:pt-[2.5mm]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#121633]/15 pb-1">
          <div className="flex items-center gap-2">
            {data.schoolLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.schoolLogoUrl}
                alt=""
                className="h-6 w-auto object-contain"
              />
            ) : (
              <GraduationCapLogoSvg className="h-6 w-7 text-[#e89f2a]" />
            )}
            <div>
              <h3 className="text-[10px] font-black uppercase text-[#121633]">
                {data.schoolName || "HIGHLANDS STATE"}
              </h3>
              <p className="text-[7.5px] font-bold uppercase tracking-wide text-[#e89f2a]">
                {data.backSubtitle || "Student Cardholder Pass"}
              </p>
            </div>
          </div>

          <div className="rounded-sm bg-[#121633] px-2 py-0.5">
            <span className="text-[7.5px] font-extrabold uppercase text-white">
              {data.backTitle || "TERMS"}
            </span>
          </div>
        </div>

        {/* Rules */}
        <div className="my-1 rounded-md border border-amber-200/70 bg-amber-50/40 p-2">
          <ul className="space-y-0.5 text-[7.5px] leading-tight text-slate-700 sm:text-[8px]">
            {data.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-1">
                <span className="font-bold text-[#e89f2a]">›</span>
                <span className="flex-1">{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Emergency & Validity */}
        <div className="grid grid-cols-2 gap-2 rounded-md border border-slate-200 bg-white p-1.5 text-[8px] sm:text-[8.5px]">
          <div>
            <p className="font-extrabold uppercase tracking-wide text-[#d97706]">
              Emergency Contact
            </p>
            <p className="truncate font-bold text-[#121633]">
              {data.emergencyContactName || "Parent / Guardian"}
            </p>
            <p className="flex items-center gap-1 text-[7.5px] text-slate-600">
              <FaPhoneAlt size={6.5} className="text-[#e89f2a]" />
              {data.emergencyPhone || data.phone || "—"}
            </p>
          </div>

          <div>
            <p className="font-extrabold uppercase tracking-wide text-[#d97706]">
              Card Validity
            </p>
            <p className="font-bold text-[#121633]">
              Session {data.academicSession || "2024-2025"}
            </p>
            <p className="text-[7.5px] text-slate-600">
              Valid until: {data.expiryDate || "30/06/2025"}
            </p>
          </div>
        </div>

        {/* Footer Contact & Signature */}
        <div className="flex items-end justify-between gap-2 pt-1">
          <div className="min-w-0 flex-1 space-y-0.5 text-[7px] text-slate-600 sm:text-[7.5px]">
            <p className="flex items-center gap-1 truncate font-medium">
              <FaMapMarkerAlt size={6.5} className="text-[#121633]" />
              {data.schoolAddress || "456 Academy Parkway"}
            </p>
            <p className="flex items-center gap-1 truncate">
              <FaGlobe size={6.5} className="text-[#121633]" />
              {data.schoolWebsite || "www.highlands-state.edu"}
            </p>
          </div>

          {data.showQrCode && (
            <div className="flex flex-col items-center">
              <VectorQrCodeSvg
                value={data.qrCodeText || data.studentId || "HIGHLANDS-ID"}
                size={34}
                color="#121633"
              />
            </div>
          )}

          <div className="flex shrink-0 flex-col items-center text-center">
            {data.principalSignatureUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.principalSignatureUrl}
                alt="Signature"
                className="h-4 w-auto object-contain"
              />
            ) : (
              <CursiveSignatureSvg className="h-4 w-16 text-[#121633]" />
            )}
            <div className="h-px w-16 bg-[#121633]/70" />
            <p className="text-[7px] font-bold text-[#121633]">
              {data.principalName || "Principal Name"}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * 🔷 Fallback / Executive Modern Back
 */
function ExecutiveModernBack({
  data,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing: boolean;
}) {
  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[14px] border border-slate-200 bg-white p-4 text-slate-900 shadow-xl transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
    >
      <div className="flex h-full flex-col justify-between">
        <div className="border-b border-slate-100 pb-1.5">
          <h3 className="text-xs font-bold text-slate-800">{data.backTitle}</h3>
          <p className="text-[9px] text-slate-500">{data.backSubtitle}</p>
        </div>

        <ul className="space-y-1 text-[8.5px] text-slate-600">
          {data.rules.map((rule, idx) => (
            <li key={idx}>• {rule}</li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-[8px] text-slate-500">
          <div>
            <p className="font-semibold text-slate-700">{data.schoolAddress}</p>
            <p>{data.schoolPhone}</p>
          </div>
          <VectorQrCodeSvg value={data.studentId} size={32} />
        </div>
      </div>
    </article>
  );
}
