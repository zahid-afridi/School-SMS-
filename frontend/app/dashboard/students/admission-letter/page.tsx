"use client";

import PageLoader from "@/app/components/PageLoader";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaFileAlt,
  FaFilePdf,
  FaIdCard,
  FaLock,
  FaPrint,
  FaSearch,
  FaUser,
  FaUserGraduate,
  FaSlidersH,
} from "react-icons/fa";
import { HiDesktopComputer } from "react-icons/hi";
import {
  useGetAllStudentsQuery,
  useGetStudentByIdQuery,
} from "@/redux/features/students/studentApi";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import type { Student } from "@/redux/features/students/studentTypes";
import { exportDocument } from "@/lib/documentExport";
import { resolveUploadUrl } from "@/lib/apiBase";
import AdmissionLetterDocument from "./_components/AdmissionLetterDocument";
import AdmissionLetterEditorDrawer from "./_components/AdmissionLetterEditorDrawer";
import {
  DEFAULT_ADMISSION_LETTER_SETTINGS,
  type AdmissionLetterSettings,
} from "./_components/admissionLetterTypes";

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

function classLabel(student: Student) {
  const e = student.enrollments?.[0];
  if (!e?.class?.className) return "—";
  return e.section?.sectionName
    ? `${e.class.className}-${e.section.sectionName}`
    : e.class.className;
}

const PRINT_AREA_ID = "admission-letter-print-area";

export default function AdmissionLetterPage() {
  const [query, setQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showLetter, setShowLetter] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [busy, setBusy] = useState<"print" | "pdf" | null>(null);

  const { data: school } = useGetMySchoolQuery();

  const [settings, setSettings] = useState<AdmissionLetterSettings>(
    DEFAULT_ADMISSION_LETTER_SETTINGS
  );

  // Sync default school details into settings once loaded
  useEffect(() => {
    if (school) {
      setSettings((prev) => ({
        ...prev,
        schoolName: prev.schoolName || school.name || "",
        schoolAddress: prev.schoolAddress || school.address || "",
        schoolContact:
          prev.schoolContact ||
          [school.phone, school.email, school.website].filter(Boolean).join("  •  "),
      }));
    }
  }, [school]);

  const {
    data: listData,
    isFetching: searching,
    isError: searchError,
  } = useGetAllStudentsQuery(
    { search: appliedSearch, limit: 20, page: 1 },
    { skip: !appliedSearch }
  );

  const {
    data: selectedStudent,
    isFetching: loadingStudent,
    isError: studentError,
  } = useGetStudentByIdQuery(selectedId!, { skip: !selectedId });

  const results = listData?.students ?? [];

  useEffect(() => {
    const styleId = "admission-letter-print-style";
    if (document.getElementById(styleId)) return;
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      @media print {
        @page { size: A4 portrait; margin: 8mm; }
        body * { visibility: hidden !important; }
        #${PRINT_AREA_ID}, #${PRINT_AREA_ID} * {
          visibility: visible !important;
        }
        #${PRINT_AREA_ID} {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .admission-letter-document {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
        }
      }
    `;
    document.head.appendChild(style);
  }, []);

  const runSearch = () => {
    const q = query.trim();
    if (!q) {
      toast.error("Enter a student name or registration number");
      return;
    }
    setSelectedId(null);
    setShowLetter(true);
    setAppliedSearch(q);
  };

  const pickStudent = (student: Student) => {
    setSelectedId(student.id);
    setShowLetter(true);
  };

  const waitForPrintArea = async (tries = 20) => {
    for (let i = 0; i < tries; i += 1) {
      if (document.getElementById(PRINT_AREA_ID)) return;
      await new Promise((r) => setTimeout(r, 50));
    }
    throw new Error("Admission letter preview not ready. Please try again.");
  };

  const runExport = async (format: "print" | "pdf") => {
    if (!selectedStudent) {
      toast.error("Select a student first");
      return;
    }
    setShowLetter(true);
    setBusy(format);
    try {
      await waitForPrintArea();
      await exportDocument(format, {
        elementId: PRINT_AREA_ID,
        filename: `admission-letter-${selectedStudent.registrationNo}`,
      });
      if (format === "pdf") toast.success("Admission Letter PDF downloaded");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to export letter"
      );
    } finally {
      setBusy(null);
    }
  };

  const photo = resolvePhoto(selectedStudent?.photoUrl);
  const statusLabel = useMemo(() => {
    if (!selectedStudent) return "";
    const s = selectedStudent.status;
    return s.charAt(0) + s.slice(1).toLowerCase();
  }, [selectedStudent]);

  return (
    <div className="w-full min-w-0 pb-12">
      {/* Breadcrumb Navigation */}
      <div className="mb-4 flex min-w-0 items-start gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 shadow-sm sm:mb-6 sm:items-center sm:px-4 print:hidden">
        <FaUserGraduate className="mt-0.5 shrink-0 text-sky-600" size={16} />
        <p className="min-w-0 break-words text-sm">
          <Link
            href="/dashboard/students"
            className="font-medium text-slate-700 hover:text-sky-600"
          >
            Students
          </Link>
          <span className="mx-1.5 text-slate-300">›</span>
          <span className="font-semibold text-sky-700">Admission Letter Studio</span>
        </p>
      </div>

      {/* Search Header */}
      <div className="mx-auto mb-6 max-w-2xl print:hidden">
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-7 text-center shadow-sm sm:px-10 sm:py-8">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <FaFileAlt size={22} />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Admission Letter Studio
          </h1>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Search student to preview, customize theme and print official admission letters.
          </p>

          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div className="relative min-w-0 flex-1">
              <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") runSearch();
                }}
                placeholder="Search student by name or registration number..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
              />
            </div>
            <button
              type="button"
              onClick={runSearch}
              disabled={searching}
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:opacity-60"
            >
              <FaArrowRight size={12} />
              {searching ? "Searching…" : "Search"}
            </button>
          </div>
        </div>
      </div>

      {/* Search results list */}
      {appliedSearch && !selectedId ? (
        <div className="mx-auto mb-6 max-w-2xl print:hidden">
          {searching ? (
            <PageLoader compact label="Searching students..." />
          ) : searchError ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm text-rose-600">
              Failed to search students. Please try again.
            </p>
          ) : results.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-400">
              No students found for &ldquo;{appliedSearch}&rdquo;
            </p>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <p className="border-b border-slate-100 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Select a student ({results.length})
              </p>
              <ul className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                {results.map((s) => {
                  const p = resolvePhoto(s.photoUrl);
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => pickStudent(s)}
                        className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition hover:bg-sky-50/60"
                      >
                        {p ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p}
                            alt=""
                            className="h-11 w-11 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700">
                            {s.name.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-slate-800">
                            {s.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            Reg: <strong className="font-mono text-slate-700">{s.registrationNo}</strong>
                            {s.enrollments?.[0]?.class?.className
                              ? ` • Class: ${classLabel(s)}`
                              : ""}
                          </p>
                        </div>
                        <FaArrowRight className="shrink-0 text-slate-300" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      ) : null}

      {/* Selected Student Active Workspace */}
      {selectedId ? (
        <div>
          {loadingStudent || !selectedStudent ? (
            <PageLoader compact label="Loading student record..." />
          ) : studentError ? (
            <p className="text-center text-rose-500">
              Failed to load student details.
            </p>
          ) : (
            <div className="space-y-6">
              {/* Student Summary Bar + Action Controls */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto] print:hidden">
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-col gap-4 min-[480px]:flex-row min-[480px]:items-start">
                    {photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo}
                        alt={selectedStudent.name}
                        className="mx-auto h-20 w-20 rounded-2xl border-2 border-sky-100 object-cover min-[480px]:mx-0 shadow-sm"
                      />
                    ) : (
                      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-100 text-2xl font-bold text-sky-700 min-[480px]:mx-0">
                        {selectedStudent.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 text-center min-[480px]:text-left">
                      <div className="flex flex-wrap items-center justify-center min-[480px]:justify-start gap-2">
                        <h2 className="break-words text-xl font-bold text-slate-900 sm:text-2xl">
                          {selectedStudent.name}
                        </h2>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                          {statusLabel}
                        </span>
                      </div>

                      <div className="mt-2.5 grid grid-cols-1 gap-2 text-sm text-slate-600 min-[420px]:grid-cols-2">
                        <Meta
                          icon={<FaIdCard className="text-sky-500" />}
                          label="Reg"
                          value={selectedStudent.registrationNo}
                        />
                        <Meta
                          icon={<HiDesktopComputer className="text-sky-500" />}
                          label="Class"
                          value={classLabel(selectedStudent)}
                        />
                        <Meta
                          icon={<FaCalendarAlt className="text-sky-500" />}
                          label="DOA"
                          value={formatDate(selectedStudent.admissionDate)}
                        />
                        <Meta
                          icon={<FaUser className="text-sky-500" />}
                          label="Username"
                          value={selectedStudent.user?.username ?? "—"}
                        />
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedId(null);
                          }}
                          className="cursor-pointer text-xs font-semibold text-sky-600 hover:text-sky-800 hover:underline"
                        >
                          ← Choose a different student
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-col justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:min-w-[250px]">
                  <button
                    type="button"
                    onClick={() => void runExport("print")}
                    disabled={busy !== null}
                    className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-700 disabled:opacity-60"
                  >
                    <FaPrint />
                    {busy === "print" ? "Preparing Print…" : "Print Admission Letter"}
                  </button>

                  <button
                    type="button"
                    onClick={() => void runExport("pdf")}
                    disabled={busy !== null}
                    className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                  >
                    <FaFilePdf className="text-rose-500" />
                    {busy === "pdf" ? "Exporting PDF…" : "Download PDF"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowEditor((v) => !v)}
                    className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition ${
                      showEditor
                        ? "border-sky-500 bg-sky-50 text-sky-700"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <FaSlidersH />
                    {showEditor ? "Close Customizer" : "Customize Letter"}
                  </button>
                </div>
              </div>

              {/* Side-by-side or stacked view with Customizer and Document Preview */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
                {/* Editor Drawer (if open) */}
                {showEditor && (
                  <div className="lg:col-span-4 print:hidden">
                    <AdmissionLetterEditorDrawer
                      settings={settings}
                      onChange={setSettings}
                      onReset={() => {
                        setSettings({
                          ...DEFAULT_ADMISSION_LETTER_SETTINGS,
                          schoolName: school?.name || "",
                          schoolAddress: school?.address || "",
                          schoolContact:
                            [school?.phone, school?.email, school?.website]
                              .filter(Boolean)
                              .join("  •  "),
                        });
                        toast.success("Settings restored to default");
                      }}
                    />
                  </div>
                )}

                {/* Document Preview Area */}
                <div className={`${showEditor ? "lg:col-span-8" : "lg:col-span-12"} w-full`}>
                  {showLetter && (
                    <div id={PRINT_AREA_ID}>
                      <AdmissionLetterDocument
                        student={selectedStudent}
                        school={school}
                        settings={settings}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function Meta({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <p className="min-w-0 break-words">
        <span className="text-slate-400">{label}: </span>
        <span className="font-semibold text-slate-800">{value}</span>
      </p>
    </div>
  );
}
