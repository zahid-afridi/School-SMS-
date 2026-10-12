"use client";

import React, { useState } from "react";
import type { IdCardData, IdCardTemplate, PhotoPosition, PhotoShape } from "./IdCardTypes";
import {
  FaSlidersH,
  FaUserGraduate,
  FaSchool,
  FaListAlt,
  FaCamera,
  FaUpload,
  FaTrash,
  FaExchangeAlt,
  FaSyncAlt,
  FaEye,
  FaUndo,
} from "react-icons/fa";

interface Props {
  data: IdCardData;
  onChangeField: <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => void;
  onUploadPhoto: (file: File) => void;
  onUploadLogo: (file: File) => void;
  onUploadSignature: (file: File) => void;
  onLoadDonnaPreset: () => void;
  onLoadMorganPreset: () => void;
  onResetToStudent?: () => void;
  hasOriginalStudent?: boolean;
}

export default function IdCardEditorDrawer({
  data,
  onChangeField,
  onUploadPhoto,
  onUploadLogo,
  onUploadSignature,
  onLoadDonnaPreset,
  onLoadMorganPreset,
  onResetToStudent,
  hasOriginalStudent = false,
}: Props) {
  const [activeTab, setActiveTab] = useState<"layout" | "student" | "school" | "back">("layout");

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadPhoto(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadLogo(file);
  };

  const handleSigUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUploadSignature(file);
  };

  const handleRuleChange = (index: number, value: string) => {
    const newRules = [...data.rules];
    newRules[index] = value;
    onChangeField("rules", newRules);
  };

  const handleAddRule = () => {
    onChangeField("rules", [...data.rules, "New cardholder instruction..."]);
  };

  const handleRemoveRule = (index: number) => {
    const newRules = data.rules.filter((_, i) => i !== index);
    onChangeField("rules", newRules);
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white shadow-sm">
      {/* Tabs Header */}
      <div className="flex border-b border-slate-100 p-2 sm:px-3">
        <div className="grid w-full grid-cols-4 gap-1">
          <TabButton
            active={activeTab === "layout"}
            onClick={() => setActiveTab("layout")}
            icon={<FaSlidersH size={12} />}
            label="Design"
          />
          <TabButton
            active={activeTab === "student"}
            onClick={() => setActiveTab("student")}
            icon={<FaUserGraduate size={12} />}
            label="Student"
          />
          <TabButton
            active={activeTab === "school"}
            onClick={() => setActiveTab("school")}
            icon={<FaSchool size={12} />}
            label="School"
          />
          <TabButton
            active={activeTab === "back"}
            onClick={() => setActiveTab("back")}
            icon={<FaListAlt size={12} />}
            label="Back Side"
          />
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {/* TAB 1: DESIGN & LAYOUT */}
        {activeTab === "layout" && (
          <div className="space-y-5">
            {/* Template Selector */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Card Design Template
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => onChangeField("template", "blue-waves")}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    data.template === "blue-waves"
                      ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#0c2247]">
                    🌊 Blue Waves (Ginyard)
                  </span>
                  <span className="mt-1 text-[11px] text-slate-500">
                    Curved navy & cyan waves with squircle portrait (Image 1)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeField("template", "gold-geometric")}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    data.template === "gold-geometric"
                      ? "border-amber-600 bg-amber-50/60 ring-2 ring-amber-500"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#121633]">
                    🔶 Gold Geometric (Highlands)
                  </span>
                  <span className="mt-1 text-[11px] text-slate-500">
                    Angular navy & gold banners with circular badge (Image 2)
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeField("template", "clean")}
                  className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                    data.template === "clean"
                      ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-500"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    🔷 Executive Modern
                  </span>
                  <span className="mt-1 text-[11px] text-slate-500">
                    Clean minimalist executive gradient layout
                  </span>
                </button>
              </div>
            </div>

            {/* Quick Demo Pre-fills */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Quick Sample Presets
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onLoadDonnaPreset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 shadow-xs hover:bg-blue-50"
                >
                  Load Donna Stroupe Sample (Image 1)
                </button>
                <button
                  type="button"
                  onClick={onLoadMorganPreset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-700 shadow-xs hover:bg-amber-50"
                >
                  Load Morgan Maxwell Sample (Image 2)
                </button>
                {hasOriginalStudent && onResetToStudent && (
                  <button
                    type="button"
                    onClick={onResetToStudent}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-100"
                  >
                    <FaUndo size={10} /> Reset to Database Student
                  </button>
                )}
              </div>
            </div>

            {/* Photo Position Switcher (User required: right left both sides) */}
            <div className="border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    Student Photo Position (Left / Right)
                  </h4>
                  <p className="text-xs text-slate-500">
                    Switch the student photo between the right side and left side
                  </p>
                </div>

                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => onChangeField("photoPosition", "left")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      data.photoPosition === "left"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FaExchangeAlt size={10} /> Left Side
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeField("photoPosition", "right")}
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      data.photoPosition === "right"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Right Side <FaExchangeAlt size={10} />
                  </button>
                </div>
              </div>
            </div>

            {/* Photo Shape & Toggles */}
            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Photo Frame Shape
                </label>
                <div className="flex gap-2">
                  {(
                    [
                      ["squircle", "Squircle (Image 1)"],
                      ["circle", "Circle (Image 2)"],
                      ["rounded", "Standard Box"],
                    ] as const
                  ).map(([shape, label]) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => onChangeField("photoShape", shape as PhotoShape)}
                      className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                        data.photoShape === shape
                          ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Card Accents
                </label>
                <div className="flex flex-wrap gap-2">
                  <ToggleBadge
                    label="Barcode"
                    active={data.showBarcode}
                    onClick={() => onChangeField("showBarcode", !data.showBarcode)}
                  />
                  <ToggleBadge
                    label="Punch Slot"
                    active={data.showPunchHole}
                    onClick={() => onChangeField("showPunchHole", !data.showPunchHole)}
                  />
                  <ToggleBadge
                    label="Signature"
                    active={data.showSignature}
                    onClick={() => onChangeField("showSignature", !data.showSignature)}
                  />
                  <ToggleBadge
                    label="Watermark"
                    active={data.showWatermark}
                    onClick={() => onChangeField("showWatermark", !data.showWatermark)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT INFORMATION */}
        {activeTab === "student" && (
          <div className="space-y-4">
            {/* Student Photo Upload */}
            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-indigo-400 bg-white shadow-xs">
                {data.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.photoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-slate-400">
                    <FaCamera size={18} />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <span className="block text-xs font-bold text-slate-800">
                  Student Portrait Photo
                </span>
                <p className="text-[11px] text-slate-500">
                  Upload any JPG, PNG or WEBP image. Will automatically crop to ID frame.
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700">
                    <FaUpload size={10} /> Upload Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                    />
                  </label>
                  {data.photoUrl && (
                    <button
                      type="button"
                      onClick={() => onChangeField("photoUrl", null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <FaTrash size={9} /> Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Student text fields */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldInput
                label="Student Full Name"
                value={data.studentName}
                onChange={(v) => onChangeField("studentName", v)}
                placeholder="e.g. Donna Stroupe"
              />
              <FieldInput
                label="Student ID / Reg No"
                value={data.studentId}
                onChange={(v) => onChangeField("studentId", v)}
                placeholder="e.g. 123-456-7890"
              />
              <FieldInput
                label="Date of Birth (D.O.B)"
                value={data.dateOfBirth}
                onChange={(v) => onChangeField("dateOfBirth", v)}
                placeholder="e.g. 2000/11/12 or 10/12/2003"
              />
              <FieldInput
                label="Home Address"
                value={data.homeAddress}
                onChange={(v) => onChangeField("homeAddress", v)}
                placeholder="e.g. 123 Anywhere St., Any City"
              />
              <FieldInput
                label="Class / Grade"
                value={data.className}
                onChange={(v) => onChangeField("className", v)}
                placeholder="e.g. Grade 10-A"
              />
              <FieldInput
                label="Roll Number"
                value={data.rollNo}
                onChange={(v) => onChangeField("rollNo", v)}
                placeholder="e.g. 24"
              />
              <FieldInput
                label="Blood Group"
                value={data.bloodGroup}
                onChange={(v) => onChangeField("bloodGroup", v)}
                placeholder="e.g. O+, A+, B+, AB-"
              />
              <FieldInput
                label="Academic Session"
                value={data.academicSession}
                onChange={(v) => onChangeField("academicSession", v)}
                placeholder="e.g. 2024-2025"
              />
            </div>
          </div>
        )}

        {/* TAB 3: SCHOOL BRANDING & LOGO */}
        {activeTab === "school" && (
          <div className="space-y-4">
            {/* School Logo Upload */}
            <div className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
                {data.schoolLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.schoolLogoUrl}
                    alt=""
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="text-xl font-bold text-slate-300">LOGO</span>
                )}
              </div>

              <div className="flex-1">
                <span className="block text-xs font-bold text-slate-800">
                  School Crest / Logo
                </span>
                <p className="text-[11px] text-slate-500">
                  Upload your school emblem or badge (PNG with transparent background looks best).
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700">
                    <FaUpload size={10} /> Upload Logo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </label>
                  {data.schoolLogoUrl && (
                    <button
                      type="button"
                      onClick={() => onChangeField("schoolLogoUrl", null)}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <FaTrash size={9} /> Reset to Default
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldInput
                label="School Name (Line 1)"
                value={data.schoolName}
                onChange={(v) => onChangeField("schoolName", v)}
                placeholder="e.g. GINYARD or HIGHLANDS STATE"
              />
              <FieldInput
                label="Subtitle / Line 2"
                value={data.schoolSubtitle}
                onChange={(v) => onChangeField("schoolSubtitle", v)}
                placeholder="e.g. INTERNATIONAL CO. or SCHOOL"
              />
              <FieldInput
                label="Card Badge Title"
                value={data.cardTitle}
                onChange={(v) => onChangeField("cardTitle", v)}
                placeholder="STUDENT CARD"
              />
              <FieldInput
                label="Principal Name"
                value={data.principalName}
                onChange={(v) => onChangeField("principalName", v)}
                placeholder="e.g. Principal Name"
              />
            </div>

            {/* Signature image uploader */}
            <div className="border-t border-slate-100 pt-3">
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Principal Signature Graphic (Optional)
              </label>
              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50">
                  <FaUpload size={10} /> Upload Signature PNG
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleSigUpload}
                  />
                </label>
                {data.principalSignatureUrl && (
                  <button
                    type="button"
                    onClick={() => onChangeField("principalSignatureUrl", null)}
                    className="text-xs text-rose-600 hover:underline"
                  >
                    Use default cursive signature
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BACK SIDE DETAILS */}
        {activeTab === "back" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldInput
                label="Back Title"
                value={data.backTitle}
                onChange={(v) => onChangeField("backTitle", v)}
                placeholder="CARD HOLDER INSTRUCTIONS"
              />
              <FieldInput
                label="Back Subtitle"
                value={data.backSubtitle}
                onChange={(v) => onChangeField("backSubtitle", v)}
                placeholder="Official Student Identity Pass"
              />
              <FieldInput
                label="Emergency Contact Name"
                value={data.emergencyContactName}
                onChange={(v) => onChangeField("emergencyContactName", v)}
                placeholder="Parent / Guardian"
              />
              <FieldInput
                label="Emergency Contact Phone"
                value={data.emergencyPhone}
                onChange={(v) => onChangeField("emergencyPhone", v)}
                placeholder="+1 234 567 890"
              />
              <FieldInput
                label="Card Expiry Date"
                value={data.expiryDate}
                onChange={(v) => onChangeField("expiryDate", v)}
                placeholder="30/06/2026"
              />
              <FieldInput
                label="Campus Address"
                value={data.schoolAddress}
                onChange={(v) => onChangeField("schoolAddress", v)}
                placeholder="123 Education Boulevard"
              />
              <FieldInput
                label="School Website"
                value={data.schoolWebsite}
                onChange={(v) => onChangeField("schoolWebsite", v)}
                placeholder="www.school.edu"
              />
              <FieldInput
                label="School Email"
                value={data.schoolEmail}
                onChange={(v) => onChangeField("schoolEmail", v)}
                placeholder="info@school.edu"
              />
            </div>

            {/* Rules list editor */}
            <div className="border-t border-slate-100 pt-3">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Cardholder Rules & Regulations
                </label>
                <button
                  type="button"
                  onClick={handleAddRule}
                  className="text-xs font-bold text-indigo-600 hover:underline"
                >
                  + Add Rule
                </button>
              </div>

              <div className="space-y-2">
                {data.rules.map((rule, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={rule}
                      onChange={(e) => handleRuleChange(idx, e.target.value)}
                      className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    />
                    {data.rules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveRule(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                        title="Delete rule"
                      >
                        <FaTrash size={11} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
        active
          ? "bg-slate-900 text-white shadow-xs"
          : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-600">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
      />
    </div>
  );
}

function ToggleBadge({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
        active
          ? "border-slate-900 bg-slate-900 text-white"
          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      }`}
    >
      {label}: {active ? "ON" : "OFF"}
    </button>
  );
}
