"use client";

import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FaArrowLeft,
  FaFilePdf,
  FaPrint,
  FaImage,
  FaSlidersH,
  FaExchangeAlt,
  FaUndo,
  FaCheck,
  FaLayerGroup,
  FaEdit,
  FaEye,
} from "react-icons/fa";
import type { Student } from "@/redux/features/students/studentTypes";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { exportDocument } from "@/lib/documentExport";
import { resolveUploadUrl } from "@/lib/apiBase";
import type { IdCardData } from "./id-card/IdCardTypes";
import {
  DONNA_STROUPE_SAMPLE,
  MORGAN_MAXWELL_SAMPLE,
} from "./id-card/IdCardTypes";
import IdCardFrontFace from "./id-card/IdCardFrontFace";
import IdCardBackFace from "./id-card/IdCardBackFace";
import IdCardEditorDrawer from "./id-card/IdCardEditorDrawer";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function studentToCardData(
  student: Student,
  schoolLogo: string | null,
  schoolName?: string,
  schoolAddress?: string,
  schoolPhone?: string,
  schoolEmail?: string
): IdCardData {
  const enrollment = student.enrollments?.[0];
  const father =
    student.parents?.find((p) => p.parent.type === "FATHER")?.parent ??
    student.parents?.[0]?.parent;

  const classString = enrollment?.class?.className
    ? enrollment.section?.sectionName
      ? `${enrollment.class.className}-${enrollment.section.sectionName}`
      : enrollment.class.className
    : "";

  return {
    template: "blue-waves",
    photoPosition: "right",
    photoShape: "squircle",
    showPunchHole: true,
    showBarcode: true,
    showSignature: true,
    showWatermark: true,

    schoolName: schoolName || "GINYARD",
    schoolSubtitle: "INTERNATIONAL CO.",
    schoolLogoUrl: schoolLogo,
    cardTitle: "STUDENT CARD",

    studentName: student.name || "Student Name",
    studentId: student.registrationNo || student.id || "123-456-7890",
    dateOfBirth: student.dateOfBirth ? formatDate(student.dateOfBirth) : "2005/01/15",
    homeAddress:
      student.address ||
      (student.city ? `${student.city}, ${student.province || ""}` : "123 Anywhere St., Any City"),
    className: classString || "Grade 10",
    rollNo: enrollment?.rollNo || "01",
    bloodGroup: student.bloodGroup || "O+",
    phone: student.contactPhone || student.emergencyPhone || "+1 234 567 890",
    academicSession: enrollment?.academicYear || "2024-2025",
    photoUrl: resolvePhoto(student.photoUrl),

    principalName: "Principal Name",
    principalSignatureText: "Signature",
    principalSignatureUrl: null,

    backTitle: "CARD HOLDER INSTRUCTIONS",
    backSubtitle: "Official Student Identity Pass",
    rules: [
      "This card remains the property of the institution and is non-transferable.",
      "Must be presented at all times upon entering school campus and exam halls.",
      "Report loss or theft immediately to the student affairs office.",
      "If found, please drop in the nearest mailbox or return to the address below.",
    ],
    emergencyContactName: father?.name || "Parent / Guardian",
    emergencyPhone: student.emergencyPhone || father?.mobileNo || "+1 234 567 890",
    issueDate: "01/09/2024",
    expiryDate: "30/06/2026",
    schoolAddress: schoolAddress || "123 Education Boulevard, Capital City",
    schoolPhone: schoolPhone || "+1 800 555 0199",
    schoolEmail: schoolEmail || "info@school.edu",
    schoolWebsite: "www.school.edu",
    showQrCode: true,
    qrCodeText: `ID:${student.registrationNo || student.id}|${student.name}`,
  };
}

type Props = {
  student?: Student | null;
  onBack?: () => void;
  backLabel?: string;
};

export default function StudentIdCard({
  student,
  onBack,
  backLabel = "Back to students",
}: Props) {
  const { data: school } = useGetMySchoolQuery();
  const [busy, setBusy] = useState<"print" | "pdf" | "png" | null>(null);

  const schoolLogo = resolvePhoto(school?.logoUrl);

  // Initialize editable card data
  const [cardData, setCardData] = useState<IdCardData>(() => {
    if (student) {
      return studentToCardData(
        student,
        schoolLogo,
        school?.name,
        school?.address ?? undefined,
        school?.phone ?? undefined,
        school?.email ?? undefined
      );
    }
    return { ...DONNA_STROUPE_SAMPLE, schoolLogoUrl: schoolLogo || DONNA_STROUPE_SAMPLE.schoolLogoUrl };
  });

  // Re-sync if student or school arrives
  useEffect(() => {
    if (student) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCardData(
        studentToCardData(
          student,
          schoolLogo,
          school?.name,
          school?.address ?? undefined,
          school?.phone ?? undefined,
          school?.email ?? undefined
        )
      );
    }
  }, [student, school, schoolLogo]);

  // UI state
  const [viewMode, setViewMode] = useState<"both" | "front" | "back" | "flip">("both");
  const [isFlipped, setIsFlipped] = useState(false);
  const [showEditor, setShowEditor] = useState(true);
  const [inlineEdit, setInlineEdit] = useState(false);

  const printId = "student-id-card-print-area";

  // Global print styles for standard CR80 ID cards
  useEffect(() => {
    const styleId = "student-id-card-print-style-pro";
    if (document.getElementById(styleId)) return;
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      @media print {
        @page {
          size: A4 portrait;
          margin: 10mm;
        }
        body * {
          visibility: hidden !important;
        }
        #student-id-card-print-area,
        #student-id-card-print-area * {
          visibility: visible !important;
        }
        #student-id-card-print-area {
          position: absolute !important;
          left: 50% !important;
          top: 15mm !important;
          transform: translateX(-50%) !important;
          width: auto !important;
          max-width: 100% !important;
          background: white !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
          display: flex !important;
          flex-direction: row !important;
          justify-content: center !important;
          align-items: flex-start !important;
          gap: 10mm !important;
        }
        .student-id-card-face {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
          box-shadow: none !important;
          width: 85.6mm !important;
          max-width: 85.6mm !important;
          height: 54mm !important;
          border: 1px solid #94a3b8 !important;
          border-radius: 3.5mm !important;
        }
        .print-hidden-card {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }, []);

  const handleChangeField = <K extends keyof IdCardData>(field: K, value: IdCardData[K]) => {
    setCardData((prev) => ({ ...prev, [field]: value }));
  };

  const handleUploadPhoto = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      handleChangeField("photoUrl", reader.result as string);
      toast.success("Student photo updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleUploadLogo = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      handleChangeField("schoolLogoUrl", reader.result as string);
      toast.success("School logo updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSignature = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      handleChangeField("principalSignatureUrl", reader.result as string);
      toast.success("Principal signature updated!");
    };
    reader.readAsDataURL(file);
  };

  const handleLoadDonnaPreset = () => {
    setCardData({
      ...DONNA_STROUPE_SAMPLE,
      schoolLogoUrl: schoolLogo || DONNA_STROUPE_SAMPLE.schoolLogoUrl,
    });
    toast.success("Loaded Blue Waves (Donna Stroupe) sample!");
  };

  const handleLoadMorganPreset = () => {
    setCardData({
      ...MORGAN_MAXWELL_SAMPLE,
      schoolLogoUrl: schoolLogo || MORGAN_MAXWELL_SAMPLE.schoolLogoUrl,
    });
    toast.success("Loaded Gold Geometric (Morgan Maxwell) sample!");
  };

  const handleResetToStudent = () => {
    if (student) {
      setCardData(
        studentToCardData(
          student,
          schoolLogo,
          school?.name,
          school?.address ?? undefined,
          school?.phone ?? undefined,
          school?.email ?? undefined
        )
      );
      toast.success("Reset to original student profile data");
    }
  };

  // Export actions
  const runExport = async (format: "print" | "pdf") => {
    setBusy(format);
    try {
      await exportDocument(format, {
        elementId: printId,
        filename: `student-id-${cardData.studentId || cardData.studentName}`,
      });
      if (format === "pdf") toast.success("ID card PDF downloaded successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to export ID card");
    } finally {
      setBusy(null);
    }
  };

  const downloadCardImages = async () => {
    setBusy("png");
    try {
      const { default: html2canvas } = await import("html2canvas-pro");
      const frontEl = document.getElementById("id-card-front-face-container");
      const backEl = document.getElementById("id-card-back-face-container");

      if (frontEl) {
        const canvas = await html2canvas(frontEl, {
          scale: 3,
          useCORS: true,
          backgroundColor: "#ffffff",
        });
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `student-id-front-${cardData.studentId || "card"}.png`;
        a.click();
      }

      if (backEl) {
        setTimeout(async () => {
          const canvas = await html2canvas(backEl, {
            scale: 3,
            useCORS: true,
            backgroundColor: "#ffffff",
          });
          const a = document.createElement("a");
          a.href = canvas.toDataURL("image/png");
          a.download = `student-id-back-${cardData.studentId || "card"}.png`;
          a.click();
        }, 300);
      }

      toast.success("High-resolution PNG images downloaded!");
    } catch {
      toast.error("Failed to export images");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="w-full min-w-0">
      {/* Top Action Toolbar */}
      <div
        className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3 print:hidden"
        data-export-ignore
      >
        <div className="flex flex-wrap items-center gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <FaArrowLeft size={11} /> {backLabel}
            </button>
          )}

          {/* View Mode Selector */}
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setViewMode("both")}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                viewMode === "both"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FaLayerGroup size={11} /> Both Sides
            </button>
            <button
              type="button"
              onClick={() => setViewMode("front")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                viewMode === "front"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Front
            </button>
            <button
              type="button"
              onClick={() => setViewMode("back")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                viewMode === "back"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setViewMode("flip")}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                viewMode === "flip"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FaExchangeAlt size={10} /> 3D Flip
            </button>
          </div>

          {/* Quick Photo Swap: Left / Right button in top toolbar for fast access! */}
          <button
            type="button"
            onClick={() =>
              handleChangeField(
                "photoPosition",
                cardData.photoPosition === "left" ? "right" : "left"
              )
            }
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3 text-xs font-bold text-blue-700 shadow-xs transition hover:bg-blue-100"
            title="Swap student photo between left and right sides"
          >
            <FaExchangeAlt size={11} />
            Photo: {cardData.photoPosition === "left" ? "Left" : "Right"}
          </button>

          {/* Toggle Editor Panel */}
          <button
            type="button"
            onClick={() => setShowEditor((prev) => !prev)}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
              showEditor
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            <FaSlidersH size={11} />
            {showEditor ? "Hide Editor" : "Customize & Edit"}
          </button>
        </div>

        {/* Export Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadCardImages}
            disabled={busy !== null}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
          >
            <FaImage /> {busy === "png" ? "Exporting…" : "PNG Images"}
          </button>
          <button
            type="button"
            onClick={() => runExport("pdf")}
            disabled={busy !== null}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
          >
            <FaFilePdf className="text-rose-600" />
            {busy === "pdf" ? "Exporting…" : "PDF Download"}
          </button>
          <button
            type="button"
            onClick={() => runExport("print")}
            disabled={busy !== null}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
          >
            <FaPrint /> {busy === "print" ? "Printing…" : "Print Cards"}
          </button>
        </div>
      </div>

      {/* Main Grid: Card Live Preview + Customization Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Preview Section */}
        <div className={showEditor ? "lg:col-span-7" : "lg:col-span-12"}>
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Live Card Preview · CR80 Standard (85.6mm × 54mm)
                </span>
              </div>

              {viewMode === "flip" && (
                <button
                  type="button"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50"
                >
                  <FaExchangeAlt size={10} /> Flip to {isFlipped ? "Front" : "Back"}
                </button>
              )}
            </div>

            {/* Print Area Container */}
            <div
              id={printId}
              className="flex w-full flex-col items-center justify-center gap-6 print:flex-row print:gap-8"
            >
              {/* 3D Flip Card View */}
              {viewMode === "flip" ? (
                <div
                  className="perspective-1000 w-full max-w-[420px] cursor-pointer py-4"
                  onClick={() => setIsFlipped((prev) => !prev)}
                  title="Click to flip card"
                >
                  <div
                    className={`relative aspect-[85.6/54] w-full transition-transform duration-700 transform-style-3d ${
                      isFlipped ? "rotate-y-180" : ""
                    }`}
                  >
                    {/* Front Face */}
                    <div className="absolute inset-0 backface-hidden">
                      <IdCardFrontFace
                        data={cardData}
                        onChangeField={handleChangeField}
                        onUploadPhoto={handleUploadPhoto}
                        onUploadLogo={handleUploadLogo}
                        isEditing={inlineEdit}
                      />
                    </div>

                    {/* Back Face */}
                    <div className="absolute inset-0 rotate-y-180 backface-hidden">
                      <IdCardBackFace
                        data={cardData}
                        onChangeField={handleChangeField}
                        isEditing={inlineEdit}
                      />
                    </div>
                  </div>
                  <p className="mt-3 text-center text-xs font-medium text-slate-400">
                    Click anywhere on the card to flip between front and back ↻
                  </p>
                </div>
              ) : (
                /* Standard Side-by-Side or Single View */
                <div className="flex w-full flex-col items-center justify-center gap-6 xl:flex-row print:flex-row print:gap-8">
                  {/* Front Card Face */}
                  {(viewMode === "both" || viewMode === "front") && (
                    <div
                      id="id-card-front-face-container"
                      className="flex w-full max-w-[420px] flex-col items-center"
                    >
                      <div className="mb-2 flex w-full items-center justify-between text-xs font-bold text-slate-500 print:hidden">
                        <span>FRONT SIDE</span>
                        <span className="text-[11px] font-normal text-slate-400">
                          {cardData.photoPosition === "left"
                            ? "Photo on Left"
                            : "Photo on Right"}
                        </span>
                      </div>
                      <IdCardFrontFace
                        data={cardData}
                        onChangeField={handleChangeField}
                        onUploadPhoto={handleUploadPhoto}
                        onUploadLogo={handleUploadLogo}
                        isEditing={inlineEdit}
                      />
                    </div>
                  )}

                  {/* Back Card Face */}
                  {(viewMode === "both" || viewMode === "back") && (
                    <div
                      id="id-card-back-face-container"
                      className="flex w-full max-w-[420px] flex-col items-center"
                    >
                      <div className="mb-2 flex w-full items-center justify-between text-xs font-bold text-slate-500 print:hidden">
                        <span>BACK SIDE</span>
                        <span className="text-[11px] font-normal text-slate-400">
                          Terms &amp; Verification
                        </span>
                      </div>
                      <IdCardBackFace
                        data={cardData}
                        onChangeField={handleChangeField}
                        isEditing={inlineEdit}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Print & Cut guidance notice */}
            <div
              className="mt-6 rounded-xl border border-slate-200/80 bg-white p-3 text-center text-xs text-slate-500 shadow-xs print:hidden"
              data-export-ignore
            >
              <p className="font-semibold text-slate-700">
                Print &amp; Laminate Ready: Standard CR80 PVC Card Dimensions (3.375&quot; × 2.125&quot; / 85.6mm × 54mm)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Click &ldquo;Print Cards&rdquo; to print on A4 sheet with cut guides, or &ldquo;PDF Download&rdquo; to save vector high-res PDF.
              </p>
            </div>
          </div>
        </div>

        {/* Editor Controls Drawer Section */}
        {showEditor && (
          <div className="lg:col-span-5 print:hidden">
            <IdCardEditorDrawer
              data={cardData}
              onChangeField={handleChangeField}
              onUploadPhoto={handleUploadPhoto}
              onUploadLogo={handleUploadLogo}
              onUploadSignature={handleUploadSignature}
              onLoadDonnaPreset={handleLoadDonnaPreset}
              onLoadMorganPreset={handleLoadMorganPreset}
              onResetToStudent={student ? handleResetToStudent : undefined}
              hasOriginalStudent={Boolean(student)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
