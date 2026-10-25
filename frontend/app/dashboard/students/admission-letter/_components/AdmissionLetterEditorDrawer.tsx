"use client";

import React, { useState } from "react";
import type { AdmissionLetterSettings, AdmissionLetterTheme } from "./admissionLetterTypes";
import {
  FaPalette,
  FaFileAlt,
  FaSlidersH,
  FaCheck,
  FaUndo,
} from "react-icons/fa";

interface Props {
  settings: AdmissionLetterSettings;
  onChange: (settings: AdmissionLetterSettings) => void;
  onReset: () => void;
}

const THEMES: {
  id: AdmissionLetterTheme;
  name: string;
  colors: [string, string];
  desc: string;
}[] = [
  {
    id: "modern-blue",
    name: "Sky Executive",
    colors: ["#0284c7", "#0369a1"],
    desc: "Clean institutional cyan-blue headers with neat borders",
  },
  {
    id: "formal-maroon",
    name: "Royal Heritage",
    colors: ["#831843", "#9f1239"],
    desc: "Deep crimson borders and golden-toned certificates vibe",
  },
  {
    id: "emerald-crest",
    name: "Emerald Prestige",
    colors: ["#065f46", "#047857"],
    desc: "Classic green Pakistani academy & college styling",
  },
  {
    id: "classic",
    name: "Navy Classic",
    colors: ["#1e293b", "#3b82f6"],
    desc: "Traditional sharp layout with prominent crested dividers",
  },
  {
    id: "minimal",
    name: "Monochrome Crisp",
    colors: ["#18181b", "#71717a"],
    desc: "High-contrast minimalist layout ideal for fast black & white laser printing",
  },
];

export default function AdmissionLetterEditorDrawer({
  settings,
  onChange,
  onReset,
}: Props) {
  const [tab, setTab] = useState<"style" | "content" | "sections">("style");

  const update = <K extends keyof AdmissionLetterSettings>(
    key: K,
    val: AdmissionLetterSettings[K]
  ) => {
    onChange({
      ...settings,
      [key]: val,
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Letter Customizer</h3>
          <p className="text-xs text-slate-500">Edit appearance, texts & visibility</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          title="Reset to default settings"
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <FaUndo size={10} />
          Reset
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-3 flex gap-1 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setTab("style")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
            tab === "style"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FaPalette size={11} />
          Theme
        </button>
        <button
          type="button"
          onClick={() => setTab("content")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
            tab === "content"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FaFileAlt size={11} />
          Texts
        </button>
        <button
          type="button"
          onClick={() => setTab("sections")}
          className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition ${
            tab === "sections"
              ? "bg-white text-slate-900 shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FaSlidersH size={11} />
          Blocks
        </button>
      </div>

      {/* Tab Panels */}
      <div className="mt-4 max-h-[500px] space-y-4 overflow-y-auto pr-1 text-xs">
        {tab === "style" && (
          <div className="space-y-3">
            <p className="font-semibold text-slate-700">Choose Certificate Theme</p>
            <div className="grid grid-cols-1 gap-2">
              {THEMES.map((t) => {
                const active = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => update("theme", t.id)}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-sky-500 bg-sky-50/40 ring-1 ring-sky-500"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    }`}
                  >
                    <div
                      className="h-9 w-9 shrink-0 rounded-lg shadow-inner flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})`,
                      }}
                    >
                      {active && <FaCheck className="text-white drop-shadow" size={12} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-800">{t.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{t.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={settings.showWatermark}
                  onChange={(e) => update("showWatermark", e.target.checked)}
                  className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                />
                Show subtle School Logo Watermark in background
              </label>
            </div>
          </div>
        )}

        {tab === "content" && (
          <div className="space-y-3">
            <div>
              <label className="block font-medium text-slate-700">Letter Heading</label>
              <input
                type="text"
                value={settings.title}
                onChange={(e) => update("title", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Subtitle / Tagline</label>
              <input
                type="text"
                value={settings.subtitle}
                onChange={(e) => update("subtitle", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Academic Session Text</label>
              <input
                type="text"
                value={settings.sessionText}
                onChange={(e) => update("sessionText", e.target.value)}
                placeholder="e.g. Session 2025-2026"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Greeting Line</label>
              <input
                type="text"
                value={settings.greetingText}
                onChange={(e) => update("greetingText", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700">Welcome / Admission Note</label>
              <textarea
                rows={3}
                value={settings.bodyText}
                onChange={(e) => update("bodyText", e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium text-slate-700">Signatory Title</label>
                <input
                  type="text"
                  value={settings.authorityDesignation}
                  onChange={(e) => update("authorityDesignation", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700">Stamp Text</label>
                <input
                  type="text"
                  value={settings.stampLabel}
                  onChange={(e) => update("stampLabel", e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "sections" && (
          <div className="space-y-3">
            <p className="font-semibold text-slate-700">Toggle Elements On Letter</p>
            <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
              {[
                {
                  key: "showPhoto" as const,
                  label: "Student Passport Photo",
                  desc: "Display student picture on the top right/left",
                },
                {
                  key: "showCredentials" as const,
                  label: "Portal Login Account Info",
                  desc: "Display Portal Username and Student ID",
                },
                {
                  key: "showGuardianDetails" as const,
                  label: "Parent & Guardian Information",
                  desc: "Father & Mother details block",
                },
                {
                  key: "showQrCodes" as const,
                  label: "Verification & Mobile QR Codes",
                  desc: "Direct scan QR codes for portals",
                },
                {
                  key: "showRules" as const,
                  label: "School Rules & Regulations",
                  desc: "Conduct, attendance & discipline code",
                },
                {
                  key: "showStamps" as const,
                  label: "Official Signatures & Stamp lines",
                  desc: "Footer signoff blocks",
                },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex cursor-pointer items-start gap-2.5 rounded-lg p-1.5 transition hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) => update(item.key, e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <div>
                    <p className="font-medium text-slate-800">{item.label}</p>
                    <p className="text-[11px] text-slate-500">{item.desc}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
