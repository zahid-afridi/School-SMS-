"use client";

import { useState } from "react";
import type { IdCardData, IdCardTemplate, PhotoPosition } from "./IdCardTypes";
import { FaCamera, FaSchool, FaUserGraduate } from "react-icons/fa";

const TEMPLATES: {
  id: IdCardTemplate;
  name: string;
  colors: [string, string];
}[] = [
  { id: "blue-waves", name: "Royal", colors: ["#0c2247", "#38bdf8"] },
  { id: "gold-geometric", name: "Gold", colors: ["#121633", "#d4a017"] },
  { id: "midnight", name: "Midnight", colors: ["#0f172a", "#6366f1"] },
  { id: "emerald", name: "Emerald", colors: ["#064e3b", "#34d399"] },
  { id: "crimson", name: "Crimson", colors: ["#7f1d1d", "#f87171"] },
  { id: "clean", name: "Modern", colors: ["#1e293b", "#94a3b8"] },
];

const inputClass =
  "w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15";

interface Props {
  data: IdCardData;
  onChangeField: <K extends keyof IdCardData>(
    field: K,
    value: IdCardData[K]
  ) => void;
  onUploadPhoto: (file: File) => void;
  onUploadLogo: (file: File) => void;
  onUploadSignature: (file: File) => void;
}

export default function IdCardEditorDrawer({
  data,
  onChangeField,
  onUploadPhoto,
  onUploadLogo,
  onUploadSignature,
}: Props) {
  const [tab, setTab] = useState<"template" | "school" | "student">("template");

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="grid grid-cols-3 gap-1 border-b border-slate-100 p-1.5">
        {(
          [
            ["template", "Template"],
            ["school", "School"],
            ["student", "Student"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`cursor-pointer rounded-xl px-2 py-2 text-xs font-medium transition ${
              tab === id
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="max-h-[min(70vh,560px)] space-y-4 overflow-y-auto p-4">
        {tab === "template" && (
          <>
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">
                Choose a style
              </p>
              <div className="grid grid-cols-2 gap-2">
                {TEMPLATES.map((t) => {
                  const active = data.template === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeField("template", t.id)}
                      className={`cursor-pointer overflow-hidden rounded-xl border text-left transition ${
                        active
                          ? "border-slate-900 ring-2 ring-slate-900/20"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div
                        className="h-12 w-full"
                        style={{
                          background: `linear-gradient(135deg, ${t.colors[0]} 0%, ${t.colors[1]} 100%)`,
                        }}
                      />
                      <div className="px-2.5 py-2">
                        <span className="text-xs font-semibold text-slate-800">
                          {t.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-medium text-slate-500">
                Photo side
              </p>
              <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    ["left", "Left"],
                    ["right", "Right"],
                  ] as [PhotoPosition, string][]
                ).map(([pos, label]) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => onChangeField("photoPosition", pos)}
                    className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-medium transition ${
                      data.photoPosition === pos
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["showBarcode", "Barcode"],
                  ["showPunchHole", "Punch hole"],
                  ["showSignature", "Signature"],
                  ["showQrCode", "QR on back"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeField(key, !data[key])}
                  className={`cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-medium transition ${
                    data[key]
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </>
        )}

        {tab === "school" && (
          <>
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {data.schoolLogoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.schoolLogoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FaSchool className="text-slate-300" />
                )}
              </div>
              <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                Upload logo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadLogo(f);
                  }}
                />
              </label>
            </div>
            <Field
              label="School name"
              value={data.schoolName}
              onChange={(v) => onChangeField("schoolName", v)}
            />
            <Field
              label="Subtitle"
              value={data.schoolSubtitle}
              onChange={(v) => onChangeField("schoolSubtitle", v)}
            />
            <Field
              label="Card title"
              value={data.cardTitle}
              onChange={(v) => onChangeField("cardTitle", v)}
            />
            <Field
              label="Principal"
              value={data.principalName}
              onChange={(v) => onChangeField("principalName", v)}
            />
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Signature image
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                Upload signature
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadSignature(f);
                  }}
                />
              </label>
            </div>
            <Field
              label="School phone"
              value={data.schoolPhone}
              onChange={(v) => onChangeField("schoolPhone", v)}
            />
            <Field
              label="School address"
              value={data.schoolAddress}
              onChange={(v) => onChangeField("schoolAddress", v)}
            />
          </>
        )}

        {tab === "student" && (
          <>
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {data.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.photoUrl}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <FaUserGraduate className="text-slate-300" />
                )}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
                <FaCamera size={11} />
                Change photo
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUploadPhoto(f);
                  }}
                />
              </label>
            </div>
            <p className="text-[11px] text-slate-400">
              Name, ID, class, and contact come from the student record when you
              print a class. Edit here only for this preview.
            </p>
            <Field
              label="Name"
              value={data.studentName}
              onChange={(v) => onChangeField("studentName", v)}
            />
            <Field
              label="Student ID"
              value={data.studentId}
              onChange={(v) => onChangeField("studentId", v)}
            />
            <Field
              label="Class"
              value={data.className}
              onChange={(v) => onChangeField("className", v)}
            />
            <Field
              label="Session"
              value={data.academicSession}
              onChange={(v) => onChangeField("academicSession", v)}
            />
            <Field
              label="Emergency phone"
              value={data.emergencyPhone}
              onChange={(v) => onChangeField("emergencyPhone", v)}
            />
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-500">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
      />
    </div>
  );
}
