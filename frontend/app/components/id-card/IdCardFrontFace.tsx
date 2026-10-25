"use client";

import React, { useRef } from "react";
import type { IdCardData } from "./IdCardTypes";
import {
  BlueWavesTopSvg,
  BlueWavesBottomSvg,
  GoldGeometricTopSvg,
  GoldGeometricBottomSvg,
  WingLogoSvg,
  GraduationCapLogoSvg,
  WatermarkCrestSvg,
  BarcodeSvg,
  CursiveSignatureSvg,
  PunchHoleNotch,
} from "./IdCardSvgAssets";
import { FaCamera, FaUpload } from "react-icons/fa";

interface Props {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  onUploadPhoto?: (file: File) => void;
  onUploadLogo?: (file: File) => void;
  isEditing?: boolean;
}

export default function IdCardFrontFace({
  data,
  onChangeField,
  onUploadPhoto,
  onUploadLogo,
  isEditing = false,
}: Props) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadPhoto) {
      onUploadPhoto(file);
    }
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onUploadLogo) {
      onUploadLogo(file);
    }
  };

  if (data.template === "blue-waves") {
    return (
      <BlueWavesFront
        data={data}
        onChangeField={onChangeField}
        isEditing={isEditing}
        photoInputRef={photoInputRef}
        logoInputRef={logoInputRef}
        handlePhotoSelect={handlePhotoSelect}
        handleLogoSelect={handleLogoSelect}
      />
    );
  }

  if (data.template === "gold-geometric") {
    return (
      <GoldGeometricFront
        data={data}
        onChangeField={onChangeField}
        isEditing={isEditing}
        photoInputRef={photoInputRef}
        logoInputRef={logoInputRef}
        handlePhotoSelect={handlePhotoSelect}
        handleLogoSelect={handleLogoSelect}
      />
    );
  }

  if (
    data.template === "midnight" ||
    data.template === "emerald" ||
    data.template === "crimson" ||
    data.template === "clean"
  ) {
    return (
      <PremiumBandFront
        data={data}
        onChangeField={onChangeField}
        isEditing={isEditing}
        photoInputRef={photoInputRef}
        logoInputRef={logoInputRef}
        handlePhotoSelect={handlePhotoSelect}
        handleLogoSelect={handleLogoSelect}
      />
    );
  }

  return (
    <ExecutiveModernFront
      data={data}
      onChangeField={onChangeField}
      isEditing={isEditing}
      photoInputRef={photoInputRef}
      logoInputRef={logoInputRef}
      handlePhotoSelect={handlePhotoSelect}
      handleLogoSelect={handleLogoSelect}
    />
  );
}

/**
 * 🌊 TEMPLATE 1: Blue Waves (Ginyard International style - Image 1)
 */
function BlueWavesFront({
  data,
  onChangeField,
  isEditing,
  photoInputRef,
  logoInputRef,
  handlePhotoSelect,
  handleLogoSelect,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing: boolean;
  photoInputRef: React.RefObject<HTMLInputElement | null>;
  logoInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleLogoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const isLeft = data.photoPosition === "left";

  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[16px] border border-slate-200/90 bg-white shadow-[0_16px_36px_-12px_rgba(14,37,77,0.38)] transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
      aria-label="Student ID Card Front (Blue Waves)"
    >
      {/* Hidden file inputs for quick on-card click to upload */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoSelect}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleLogoSelect}
      />

      {/* Decorative SVG Waves */}
      <BlueWavesTopSvg />
      <BlueWavesBottomSvg />

      {/* Punch hole lanyard notch */}
      {data.showPunchHole && <PunchHoleNotch position="corner" />}

      {/* Main card content container */}
      <div className="relative z-10 flex h-full flex-col px-[5%] pb-[4%] pt-[2.5%] print:px-[4.5mm] print:pb-[3.5mm] print:pt-[2.2mm]">
        {/* Top Header: Centered School Logo & Name */}
        <div className="flex flex-col items-center justify-center text-center">
          <div
            className={`group relative flex cursor-pointer items-center justify-center transition hover:opacity-90 ${
              isEditing ? "ring-2 ring-blue-400 ring-offset-1 rounded-md" : ""
            }`}
            onClick={() => logoInputRef.current?.click()}
            title="Click to change logo"
          >
            {data.schoolLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.schoolLogoUrl}
                alt={data.schoolName}
                className="h-7 w-auto max-w-[70px] object-contain sm:h-8"
              />
            ) : (
              <WingLogoSvg className="h-6 w-8 text-[#0c2247] sm:h-7 sm:w-10" />
            )}
            {isEditing && (
              <span className="absolute -bottom-1 -right-1 rounded-full bg-blue-600 p-0.5 text-white shadow">
                <FaUpload size={7} />
              </span>
            )}
          </div>

          <div className="mt-0.5 flex flex-col items-center leading-tight">
            <h2 className="text-[12px] font-black uppercase tracking-[0.2em] text-[#0c2247] sm:text-[13.5px]">
              {data.schoolName || "School Name"}
            </h2>
            <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-[#0c2247]/90 sm:text-[8.5px]">
              {data.schoolSubtitle || "Student Identity Pass"}
            </p>
          </div>
        </div>

        {/* Card Body: Split into Photo and Details (Swappable Left / Right) */}
        <div
          className={`mt-2 flex flex-1 items-center gap-3 sm:mt-2.5 sm:gap-4 ${
            isLeft ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* Details Column */}
          <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch pt-0.5">
            <div>
              {/* Bold Title "STUDENT CARD" */}
              <h1 className="text-[15px] font-black tracking-tight text-[#0c2247] sm:text-[18px]">
                {data.cardTitle || "STUDENT CARD"}
              </h1>

              {/* Information Rows with colon alignment */}
              <div className="mt-1.5 space-y-1 text-[9.5px] leading-tight sm:mt-2 sm:space-y-1.5 sm:text-[10.5px]">
                <RowItem
                  label="STUDENT NAME"
                  value={data.studentName}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("studentName", v)
                      : undefined
                  }
                  isEditing={isEditing}
                />
                <RowItem
                  label="STUDENT ID"
                  value={data.studentId}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("studentId", v)
                      : undefined
                  }
                  isEditing={isEditing}
                />
                <RowItem
                  label="D.O.B"
                  value={data.dateOfBirth}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("dateOfBirth", v)
                      : undefined
                  }
                  isEditing={isEditing}
                />
                <RowItem
                  label="HOME ADRESS"
                  value={data.homeAddress}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("homeAddress", v)
                      : undefined
                  }
                  isEditing={isEditing}
                />
                {data.className && (
                  <RowItem
                    label="CLASS"
                    value={data.className}
                    onChange={
                      onChangeField
                        ? (v) => onChangeField("className", v)
                        : undefined
                    }
                    isEditing={isEditing}
                  />
                )}
              </div>
            </div>

            {/* Barcode placed below details on the left */}
            {data.showBarcode && (
              <div className="mt-1 pb-1">
                <BarcodeSvg
                  seed={data.studentId || data.studentName || "12345"}
                  className="h-5 w-32 text-[#2d6f8f] sm:h-6 sm:w-36"
                  color="#2e7191"
                />
              </div>
            )}
          </div>

          {/* Student Photo Column (Squircle with dark navy border) */}
          <div className="relative shrink-0">
            <div
              className={`group relative flex cursor-pointer items-center justify-center overflow-hidden border-[3px] border-[#0c2247] bg-slate-100 shadow-md transition hover:ring-2 hover:ring-blue-400 sm:border-[3.5px] ${
                data.photoShape === "circle"
                  ? "h-24 w-24 rounded-full sm:h-28 sm:w-28"
                  : data.photoShape === "rounded"
                  ? "h-[5.8rem] w-[4.8rem] rounded-xl sm:h-[6.6rem] sm:w-[5.4rem]"
                  : "h-[5.8rem] w-[4.9rem] rounded-[20px] sm:h-[6.6rem] sm:w-[5.5rem]"
              }`}
              onClick={() => photoInputRef.current?.click()}
              title="Click to upload student photo"
            >
              {data.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.photoUrl}
                  alt={data.studentName}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-200 text-slate-500">
                  <FaCamera size={20} />
                  <span className="mt-1 text-[8px] font-bold">Photo</span>
                </div>
              )}

              {/* Hover upload overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100 print:hidden">
                <span className="flex items-center gap-1 text-[9px] font-bold text-white">
                  <FaUpload size={10} /> Change
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * 🔶 TEMPLATE 2: Gold Geometric (Highlands State style - Image 2)
 */
function GoldGeometricFront({
  data,
  onChangeField,
  isEditing,
  photoInputRef,
  logoInputRef,
  handlePhotoSelect,
  handleLogoSelect,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing: boolean;
  photoInputRef: React.RefObject<HTMLInputElement | null>;
  logoInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleLogoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const isLeft = data.photoPosition === "left";

  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[14px] border border-slate-200/90 bg-[#ffffff] shadow-[0_16px_36px_-12px_rgba(18,22,51,0.38)] transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
      aria-label="Student ID Card Front (Gold Geometric)"
    >
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoSelect}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleLogoSelect}
      />

      {/* Decorative SVG angular banners */}
      <GoldGeometricTopSvg />
      <GoldGeometricBottomSvg />

      {/* Watermark crest in background */}
      {data.showWatermark && <WatermarkCrestSvg />}

      {/* Punch hole lanyard notch */}
      {data.showPunchHole && <PunchHoleNotch position="corner" />}

      {/* Main card content */}
      <div className="relative z-10 flex h-full flex-col px-[5%] pb-[4%] pt-[3%] print:px-[4.5mm] print:pb-[3.5mm] print:pt-[2.5mm]">
        {/* Top Header: Logo + School Name on Left, Badge on Right */}
        <div className="flex items-start justify-between gap-2">
          {/* Left: School Logo + Name */}
          <div className="flex items-center gap-2">
            <div
              className={`group relative flex cursor-pointer items-center justify-center transition hover:opacity-90 ${
                isEditing ? "ring-2 ring-amber-400 ring-offset-1 rounded-md" : ""
              }`}
              onClick={() => logoInputRef.current?.click()}
              title="Click to change logo"
            >
              {data.schoolLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.schoolLogoUrl}
                  alt={data.schoolName}
                  className="h-8 w-auto max-w-[50px] object-contain sm:h-9"
                />
              ) : (
                <GraduationCapLogoSvg className="h-7 w-8 text-[#e89f2a] sm:h-8 sm:w-9" />
              )}
              {isEditing && (
                <span className="absolute -bottom-1 -right-1 rounded-full bg-amber-600 p-0.5 text-white shadow">
                  <FaUpload size={6} />
                </span>
              )}
            </div>

            <div className="leading-tight">
              <h2 className="text-[12px] font-black uppercase tracking-tight text-[#121633] sm:text-[13px]">
                {data.schoolName || "HIGHLANDS STATE"}
              </h2>
              <p className="text-[10px] font-black uppercase tracking-wide text-[#121633] sm:text-[11px]">
                {data.schoolSubtitle || "SCHOOL"}
              </p>
            </div>
          </div>

          {/* Right: Solid Dark Navy Badge "STUDENT CARD" */}
          <div className="rounded-sm bg-[#121633] px-2.5 py-1 shadow-sm">
            <span className="text-[9px] font-black uppercase tracking-wider text-white sm:text-[10px]">
              {data.cardTitle || "STUDENT CARD"}
            </span>
          </div>
        </div>

        {/* Card Body: Details & Circular Photo */}
        <div
          className={`mt-2.5 flex flex-1 items-center gap-3 sm:mt-3 sm:gap-4 ${
            isLeft ? "flex-row-reverse" : "flex-row"
          }`}
        >
          {/* Details Column with Golden/Amber labels */}
          <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch pt-0.5">
            <div className="space-y-1 text-[9.5px] leading-tight sm:space-y-1.5 sm:text-[10.5px]">
              <GoldRowItem
                label="NAME"
                value={data.studentName}
                onChange={
                  onChangeField
                    ? (v) => onChangeField("studentName", v)
                    : undefined
                }
                isEditing={isEditing}
              />
              <GoldRowItem
                label="STUDENT ID"
                value={data.studentId}
                onChange={
                  onChangeField
                    ? (v) => onChangeField("studentId", v)
                    : undefined
                }
                isEditing={isEditing}
              />
              <GoldRowItem
                label="D.O.B"
                value={data.dateOfBirth}
                onChange={
                  onChangeField
                    ? (v) => onChangeField("dateOfBirth", v)
                    : undefined
                }
                isEditing={isEditing}
              />
              <GoldRowItem
                label="ADDRESS"
                value={data.homeAddress}
                onChange={
                  onChangeField
                    ? (v) => onChangeField("homeAddress", v)
                    : undefined
                }
                isEditing={isEditing}
              />
              {data.className && (
                <GoldRowItem
                  label="CLASS"
                  value={data.className}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("className", v)
                      : undefined
                  }
                  isEditing={isEditing}
                />
              )}
            </div>

            {/* Principal Signature line */}
            {data.showSignature && (
              <div className="mt-1 pt-0.5">
                <div className="inline-block">
                  {data.principalSignatureUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.principalSignatureUrl}
                      alt="Signature"
                      className="h-5 w-auto object-contain"
                    />
                  ) : (
                    <CursiveSignatureSvg className="h-5 w-20 text-[#121633]" />
                  )}
                  <div className="h-px w-24 bg-[#121633]/70" />
                  <p className="text-[7.5px] font-semibold text-[#121633]/80">
                    {data.principalName || "Principal Name"}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Student Photo Column (Circular frame with double gold ring) */}
          <div className="flex shrink-0 flex-col items-center">
            <div
              className={`group relative flex cursor-pointer items-center justify-center overflow-hidden border-[3.5px] border-[#e89f2a] bg-slate-100 shadow-md ring-2 ring-[#121633]/20 transition hover:ring-amber-400 ${
                data.photoShape === "squircle"
                  ? "h-[5.4rem] w-[4.6rem] rounded-[18px] sm:h-[6.2rem] sm:w-[5.2rem]"
                  : "h-22 w-22 rounded-full sm:h-26 sm:w-26"
              }`}
              onClick={() => photoInputRef.current?.click()}
              title="Click to upload student photo"
            >
              {data.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.photoUrl}
                  alt={data.studentName}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-200 text-slate-500">
                  <FaCamera size={18} />
                  <span className="mt-1 text-[8px] font-bold">Photo</span>
                </div>
              )}

              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                <span className="flex items-center gap-1 text-[8.5px] font-bold text-white">
                  <FaUpload size={9} /> Change
                </span>
              </div>
            </div>

            {/* Barcode directly under the photo! */}
            {data.showBarcode && (
              <div className="mt-1.5 flex justify-center">
                <BarcodeSvg
                  seed={data.studentId || "098765"}
                  className="h-5 w-24 sm:h-5.5 sm:w-28"
                  color="#121633"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

type PremiumPalette = {
  bar: string;
  ink: string;
  muted: string;
  photoBorder: string;
  badgeBg: string;
  badgeText: string;
  sidePanel?: string;
};

function paletteFor(template: IdCardData["template"]): PremiumPalette {
  switch (template) {
    case "midnight":
      return {
        bar: "linear-gradient(135deg,#0f172a 0%,#312e81 55%,#6366f1 100%)",
        ink: "#0f172a",
        muted: "#64748b",
        photoBorder: "#6366f1",
        badgeBg: "#e0e7ff",
        badgeText: "#3730a3",
        sidePanel: "#0f172a",
      };
    case "emerald":
      return {
        bar: "linear-gradient(135deg,#064e3b 0%,#059669 60%,#34d399 100%)",
        ink: "#064e3b",
        muted: "#64748b",
        photoBorder: "#059669",
        badgeBg: "#d1fae5",
        badgeText: "#065f46",
        sidePanel: "#064e3b",
      };
    case "crimson":
      return {
        bar: "linear-gradient(135deg,#7f1d1d 0%,#b91c1c 55%,#f87171 100%)",
        ink: "#7f1d1d",
        muted: "#78716c",
        photoBorder: "#b91c1c",
        badgeBg: "#fee2e2",
        badgeText: "#991b1b",
        sidePanel: "#7f1d1d",
      };
    default:
      return {
        bar: "linear-gradient(90deg,#1e293b,#64748b)",
        ink: "#1e293b",
        muted: "#64748b",
        photoBorder: "#334155",
        badgeBg: "#f1f5f9",
        badgeText: "#334155",
      };
  }
}

/** Premium band layouts: Midnight / Emerald / Crimson / Modern */
function PremiumBandFront({
  data,
  onChangeField,
  isEditing,
  photoInputRef,
  logoInputRef,
  handlePhotoSelect,
  handleLogoSelect,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(
    field: K,
    value: IdCardData[K]
  ) => void;
  isEditing: boolean;
  photoInputRef: React.RefObject<HTMLInputElement | null>;
  logoInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleLogoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const p = paletteFor(data.template);
  const isLeft = data.photoPosition === "left";
  const isDarkSide =
    data.template === "midnight" ||
    data.template === "emerald" ||
    data.template === "crimson";

  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[14px] border border-slate-200 bg-white text-slate-900 shadow-xl transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
    >
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoSelect}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleLogoSelect}
      />

      <div className="flex h-full">
        {isDarkSide && (
          <div
            className={`relative w-[28%] shrink-0 ${isLeft ? "order-2" : "order-1"}`}
            style={{ background: p.sidePanel }}
          >
            <div
              className="absolute inset-0 opacity-30"
              style={{
                background:
                  "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.35), transparent 55%)",
              }}
            />
            <div className="relative flex h-full flex-col items-center justify-between px-2 py-3">
              <div
                className="cursor-pointer"
                onClick={() => logoInputRef.current?.click()}
              >
                {data.schoolLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.schoolLogoUrl}
                    alt=""
                    className="h-8 w-8 rounded-lg object-contain ring-1 ring-white/40"
                  />
                ) : (
                  <WingLogoSvg className="h-7 w-7 text-white" />
                )}
              </div>
              <div
                className="cursor-pointer overflow-hidden rounded-xl shadow-lg ring-2 ring-white/80"
                style={{ width: "78%", aspectRatio: "3/4" }}
                onClick={() => photoInputRef.current?.click()}
              >
                {data.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.photoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-white/10 text-[8px] font-semibold text-white/80">
                    Photo
                  </div>
                )}
              </div>
              <p className="text-center text-[7px] font-semibold uppercase tracking-widest text-white/70">
                {data.academicSession || "Session"}
              </p>
            </div>
          </div>
        )}

        <div
          className={`flex min-w-0 flex-1 flex-col ${
            isDarkSide ? (isLeft ? "order-1" : "order-2") : ""
          }`}
        >
          <div className="h-2 w-full" style={{ background: p.bar }} />
          <div className="flex flex-1 flex-col p-[4%] print:p-[3mm]">
            <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-1.5">
              {!isDarkSide ? (
                <div
                  className="flex cursor-pointer items-center gap-2"
                  onClick={() => logoInputRef.current?.click()}
                >
                  {data.schoolLogoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.schoolLogoUrl}
                      alt=""
                      className="h-8 w-8 object-contain"
                    />
                  ) : (
                    <WingLogoSvg className="h-7 w-7 text-slate-800" />
                  )}
                  <div>
                    <h2
                      className="text-[10px] font-bold uppercase tracking-tight"
                      style={{ color: p.ink }}
                    >
                      {data.schoolName}
                    </h2>
                    <p className="text-[8px]" style={{ color: p.muted }}>
                      {data.schoolSubtitle}
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <h2
                    className="text-[10px] font-bold uppercase tracking-tight"
                    style={{ color: p.ink }}
                  >
                    {data.schoolName}
                  </h2>
                  <p className="text-[8px]" style={{ color: p.muted }}>
                    {data.schoolSubtitle}
                  </p>
                </div>
              )}
              <span
                className="rounded px-1.5 py-0.5 text-[7.5px] font-bold uppercase"
                style={{ background: p.badgeBg, color: p.badgeText }}
              >
                ID Card
              </span>
            </div>

            <div
              className={`mt-2 flex flex-1 items-center gap-3 ${
                !isDarkSide && isLeft ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div className="min-w-0 flex-1 space-y-1 text-[9.5px]">
                <PremiumRow
                  label="Name"
                  value={data.studentName}
                  ink={p.ink}
                  isEditing={isEditing}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("studentName", v)
                      : undefined
                  }
                />
                <PremiumRow
                  label="ID"
                  value={data.studentId}
                  ink={p.ink}
                  isEditing={isEditing}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("studentId", v)
                      : undefined
                  }
                />
                <PremiumRow
                  label="Class"
                  value={data.className}
                  ink={p.ink}
                  isEditing={isEditing}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("className", v)
                      : undefined
                  }
                />
                <PremiumRow
                  label="DOB"
                  value={data.dateOfBirth}
                  ink={p.ink}
                  isEditing={isEditing}
                  onChange={
                    onChangeField
                      ? (v) => onChangeField("dateOfBirth", v)
                      : undefined
                  }
                />
              </div>

              {!isDarkSide && (
                <div
                  className="h-[4.6rem] w-14 cursor-pointer overflow-hidden rounded-lg bg-slate-100 shadow"
                  style={{ border: `2px solid ${p.photoBorder}` }}
                  onClick={() => photoInputRef.current?.click()}
                >
                  {data.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.photoUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[8px] text-slate-400">
                      Photo
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-auto flex items-end justify-between border-t border-slate-100 pt-1">
              {data.showBarcode !== false ? (
                <BarcodeSvg seed={data.studentId} className="h-3.5 w-28" />
              ) : (
                <span />
              )}
              {data.showSignature !== false && (
                <div className="text-right">
                  {data.principalSignatureUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={data.principalSignatureUrl}
                      alt=""
                      className="ml-auto h-3 w-auto max-w-[64px] object-contain"
                    />
                  ) : (
                    <CursiveSignatureSvg className="ml-auto h-3 w-12 text-slate-700" />
                  )}
                  <p
                    className="text-[6.5px] font-bold"
                    style={{ color: p.ink }}
                  >
                    {data.principalName || "Principal"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {data.showPunchHole && <PunchHoleNotch position="corner" />}
    </article>
  );
}

function PremiumRow({
  label,
  value,
  ink,
  isEditing,
  onChange,
}: {
  label: string;
  value: string;
  ink: string;
  isEditing?: boolean;
  onChange?: (v: string) => void;
}) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span
        className="w-[52px] shrink-0 text-[8px] font-extrabold uppercase tracking-wide"
        style={{ color: ink }}
      >
        {label}
      </span>
      <span className="font-bold" style={{ color: ink }}>
        :
      </span>
      {isEditing && onChange ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded border border-slate-200 bg-slate-50 px-1 py-0.5 text-[9px] font-semibold outline-none"
        />
      ) : (
        <span className="min-w-0 flex-1 truncate text-[9.5px] font-semibold text-slate-800">
          {value || "—"}
        </span>
      )}
    </div>
  );
}

/**
 * 🔷 Fallback / Executive Modern Front
 */
function ExecutiveModernFront({
  data,
  onChangeField,
  isEditing,
  photoInputRef,
  logoInputRef,
  handlePhotoSelect,
  handleLogoSelect,
}: {
  data: IdCardData;
  onChangeField?: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  isEditing: boolean;
  photoInputRef: React.RefObject<HTMLInputElement | null>;
  logoInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleLogoSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const isLeft = data.photoPosition === "left";

  return (
    <article
      className="student-id-card-face relative aspect-[85.6/54] w-full max-w-[420px] select-none overflow-hidden rounded-[14px] border border-slate-200 bg-white text-slate-900 shadow-xl transition-all print:max-w-[85.6mm] print:rounded-[3mm] print:border print:border-slate-300 print:shadow-none"
      style={{ fontFamily: "'Inter', system-ui, -apple-system, sans-serif" }}
    >
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoSelect}
      />
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleLogoSelect}
      />

      <div className="h-2.5 w-full bg-gradient-to-r from-blue-700 via-indigo-600 to-sky-500" />

      <div className="flex h-[calc(100%-0.625rem)] flex-col p-[4.5%] print:p-[3.5mm]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <div
              className="cursor-pointer"
              onClick={() => logoInputRef.current?.click()}
            >
              {data.schoolLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={data.schoolLogoUrl}
                  alt=""
                  className="h-8 w-8 object-contain"
                />
              ) : (
                <WingLogoSvg className="h-7 w-7 text-blue-700" />
              )}
            </div>
            <div>
              <h2 className="text-xs font-bold uppercase tracking-tight text-slate-800">
                {data.schoolName}
              </h2>
              <p className="text-[9px] text-slate-500">{data.schoolSubtitle}</p>
            </div>
          </div>
          <span className="rounded bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700">
            {data.cardTitle}
          </span>
        </div>

        {/* Content */}
        <div
          className={`mt-2 flex flex-1 items-center gap-3 ${
            isLeft ? "flex-row-reverse" : "flex-row"
          }`}
        >
          <div className="min-w-0 flex-1 space-y-1 text-[10px]">
            <RowItem
              label="Name"
              value={data.studentName}
              onChange={
                onChangeField
                  ? (v) => onChangeField("studentName", v)
                  : undefined
              }
              isEditing={isEditing}
            />
            <RowItem
              label="Student ID"
              value={data.studentId}
              onChange={
                onChangeField
                  ? (v) => onChangeField("studentId", v)
                  : undefined
              }
              isEditing={isEditing}
            />
            <RowItem
              label="DOB"
              value={data.dateOfBirth}
              onChange={
                onChangeField
                  ? (v) => onChangeField("dateOfBirth", v)
                  : undefined
              }
              isEditing={isEditing}
            />
            <RowItem
              label="Address"
              value={data.homeAddress}
              onChange={
                onChangeField
                  ? (v) => onChangeField("homeAddress", v)
                  : undefined
              }
              isEditing={isEditing}
            />
          </div>

          <div
            className="h-20 w-16 cursor-pointer overflow-hidden rounded-lg border-2 border-blue-600 bg-slate-100 shadow"
            onClick={() => photoInputRef.current?.click()}
          >
            {data.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={data.photoUrl}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                Photo
              </div>
            )}
          </div>
        </div>

        {/* Footer Barcode */}
        <div className="mt-auto border-t border-slate-100 pt-1">
          <BarcodeSvg seed={data.studentId} className="h-4 w-32" />
        </div>
      </div>
    </article>
  );
}

/**
 * Clean Row item with aligned colons and direct inline edit support
 */
function RowItem({
  label,
  value,
  onChange,
  isEditing,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  isEditing?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-1.5 font-sans">
      <span className="w-[85px] shrink-0 font-extrabold uppercase tracking-wide text-[#0c2247] sm:w-[94px]">
        {label}
      </span>
      <span className="font-bold text-[#0c2247]">:</span>
      {isEditing && onChange ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded border border-blue-300 bg-blue-50/40 px-1 py-0.5 font-bold uppercase text-[#0c2247] outline-none focus:bg-white focus:ring-1 focus:ring-blue-500"
        />
      ) : (
        <span className="min-w-0 flex-1 truncate font-semibold uppercase text-slate-800">
          {value || "—"}
        </span>
      )}
    </div>
  );
}

/**
 * Gold Geometric Row item with golden labels
 */
function GoldRowItem({
  label,
  value,
  onChange,
  isEditing,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  isEditing?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-1.5 font-sans">
      <span className="w-[78px] shrink-0 font-bold uppercase tracking-wide text-[#d97706] sm:w-[86px]">
        {label}
      </span>
      <span className="font-bold text-[#121633]">:</span>
      {isEditing && onChange ? (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 rounded border border-amber-300 bg-amber-50/40 px-1 py-0.5 font-semibold text-[#121633] outline-none focus:bg-white focus:ring-1 focus:ring-amber-500"
        />
      ) : (
        <span className="min-w-0 flex-1 truncate font-semibold text-[#121633]">
          {value || "—"}
        </span>
      )}
    </div>
  );
}
