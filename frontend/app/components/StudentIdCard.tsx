"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FaPrint } from "react-icons/fa";
import type { Student } from "@/redux/features/students/studentTypes";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { resolveUploadUrl } from "@/lib/apiBase";
import type { IdCardData } from "./id-card/IdCardTypes";
import { createDefaultIdCardData } from "./id-card/IdCardTypes";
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
  schoolEmail?: string,
  design?: Partial<IdCardData>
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

  const base = createDefaultIdCardData({
    name: schoolName,
    address: schoolAddress,
    phone: schoolPhone,
    email: schoolEmail,
    logoUrl: schoolLogo,
  });

  return {
    ...base,
    ...design,
    schoolName: design?.schoolName || schoolName || base.schoolName,
    schoolSubtitle: design?.schoolSubtitle || base.schoolSubtitle,
    schoolLogoUrl: design?.schoolLogoUrl || schoolLogo || base.schoolLogoUrl,
    cardTitle: design?.cardTitle || base.cardTitle,
    principalName: design?.principalName || base.principalName,
    template: design?.template || base.template,
    photoPosition: design?.photoPosition || base.photoPosition,
    photoShape: design?.photoShape || base.photoShape,
    showPunchHole: design?.showPunchHole ?? base.showPunchHole,
    showBarcode: design?.showBarcode ?? base.showBarcode,
    showSignature: design?.showSignature ?? base.showSignature,
    showWatermark: design?.showWatermark ?? base.showWatermark,
    showQrCode: design?.showQrCode ?? base.showQrCode,

    studentName: student.name || "Student Name",
    studentId: student.registrationNo || student.id || "REG-2026-001",
    dateOfBirth: student.dateOfBirth ? formatDate(student.dateOfBirth) : "—",
    homeAddress:
      student.address ||
      (student.city
        ? `${student.city}, ${student.province || ""}`
        : base.homeAddress),
    className: classString || "Class",
    rollNo: enrollment?.rollNo || "—",
    bloodGroup: student.bloodGroup || "—",
    phone: student.contactPhone || student.emergencyPhone || schoolPhone || "—",
    academicSession: enrollment?.academicYear || design?.academicSession || "2025-2026",
    photoUrl: resolvePhoto(student.photoUrl),
    emergencyContactName: father?.name || "Parent / Guardian",
    emergencyPhone:
      student.emergencyPhone || father?.mobileNo || schoolPhone || "",
    schoolAddress: design?.schoolAddress || schoolAddress || base.schoolAddress,
    schoolPhone: design?.schoolPhone || schoolPhone || base.schoolPhone,
    schoolEmail: design?.schoolEmail || schoolEmail || base.schoolEmail,
    qrCodeText: `ID:${student.registrationNo || student.id}|${student.name}|${schoolName || "SCHOOL"}`,
  };
}

type Props = {
  student?: Student | null;
  externalCardData?: IdCardData;
  onCardDataChange?: (data: IdCardData) => void;
  showBack?: boolean;
  onPrintOne?: () => void;
  onBack?: () => void;
};

export default function StudentIdCard({
  student,
  externalCardData,
  onCardDataChange,
  showBack = true,
  onPrintOne,
  onBack,
}: Props) {
  const { data: school } = useGetMySchoolQuery();
  const schoolLogo = resolvePhoto(school?.logoUrl);
  const [side, setSide] = useState<"front" | "back">("front");

  const [internalCardData, setInternalCardData] = useState<IdCardData>(() => {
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
    return {
      ...createDefaultIdCardData(school),
      schoolLogoUrl: schoolLogo || null,
    };
  });

  const cardData = externalCardData ?? internalCardData;

  const setCardData = (updater: React.SetStateAction<IdCardData>) => {
    if (typeof updater === "function") {
      setInternalCardData((prev) => {
        const next = updater(externalCardData ?? prev);
        onCardDataChange?.(next);
        return next;
      });
    } else {
      setInternalCardData(updater);
      onCardDataChange?.(updater);
    }
  };

  useEffect(() => {
    if (!externalCardData && student) {
      setInternalCardData(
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
  }, [student?.id, school?.id, schoolLogo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const styleId = "student-id-card-print-style-pro";
    let style = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = styleId;
      document.head.appendChild(style);
    }
    style.textContent = `
      @media screen {
        .print-only-pair { display: none !important; }
      }
      @media print {
        @page { size: A4 portrait; margin: 10mm; }
        html, body {
          background: #fff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        body * { visibility: hidden !important; }
        #student-id-card-print-area,
        #student-id-card-print-area *,
        #batch-id-cards-print-area,
        #batch-id-cards-print-area * {
          visibility: visible !important;
        }
        #student-id-card-print-area {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          transform: none !important;
          display: block !important;
          background: #fff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        /* Hide on-screen preview faces; print the dedicated full pair */
        #student-id-card-print-area > .id-card-print-face {
          display: none !important;
        }
        #student-id-card-print-area .print-only-pair {
          display: flex !important;
          flex-direction: row !important;
          flex-wrap: wrap !important;
          justify-content: center !important;
          align-items: flex-start !important;
          gap: 8mm !important;
          width: 100% !important;
        }
        #student-id-card-print-area .print-only-pair .id-card-print-face {
          display: block !important;
          width: 85.6mm !important;
          max-width: 85.6mm !important;
        }
        .student-id-card-face {
          break-inside: avoid !important;
          page-break-inside: avoid !important;
          width: 85.6mm !important;
          max-width: 85.6mm !important;
          height: 54mm !important;
          max-height: 54mm !important;
          aspect-ratio: 85.6 / 54 !important;
          box-shadow: none !important;
          border: 0.4mm solid #94a3b8 !important;
          border-radius: 3mm !important;
          overflow: hidden !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    `;
  }, []);

  const handleChangeField = <K extends keyof IdCardData>(
    field: K,
    value: IdCardData[K]
  ) => {
    setCardData((prev) => ({ ...prev, [field]: value }));
  };

  const readFile = (file: File, field: "photoUrl" | "schoolLogoUrl" | "principalSignatureUrl") => {
    const reader = new FileReader();
    reader.onload = () => {
      handleChangeField(field, reader.result as string);
      toast.success(
        field === "photoUrl"
          ? "Photo updated"
          : field === "schoolLogoUrl"
            ? "Logo updated"
            : "Signature updated"
      );
    };
    reader.readAsDataURL(file);
  };

  const handlePrint = () => {
    if (onPrintOne) {
      onPrintOne();
      return;
    }
    window.print();
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-5 sm:p-8">
          <div className="mb-4 flex items-center justify-between print:hidden">
            <div className="flex items-center gap-2">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 transition"
                >
                  ← Back
                </button>
              )}
              <div className="flex gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-100">
                <button
                  type="button"
                  onClick={() => setSide("front")}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    side === "front"
                      ? "bg-slate-900 text-white"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setSide("back")}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    side === "back"
                      ? "bg-slate-900 text-white"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Back
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
            >
              <FaPrint size={11} />
              Print this card
            </button>
          </div>

          <div
            id="student-id-card-print-area"
            className="flex flex-col items-center justify-center gap-6"
          >
            <div
              id="id-card-front-face-container"
              className={`id-card-print-face w-full max-w-[420px] ${
                side !== "front" ? "hidden" : ""
              }`}
            >
              <IdCardFrontFace
                data={cardData}
                onChangeField={handleChangeField}
                onUploadPhoto={(f) => readFile(f, "photoUrl")}
                onUploadLogo={(f) => readFile(f, "schoolLogoUrl")}
                isEditing={false}
              />
            </div>
            {showBack && (
              <div
                id="id-card-back-face-container"
                className={`id-card-print-face w-full max-w-[420px] ${
                  side !== "back" ? "hidden" : ""
                }`}
              >
                <IdCardBackFace
                  data={cardData}
                  onChangeField={handleChangeField}
                  isEditing={false}
                />
              </div>
            )}
            {/* Dedicated print pair — full front + back at CR80 size in PDF */}
            <div className="print-only-pair" aria-hidden>
              <div className="id-card-print-face">
                <IdCardFrontFace data={cardData} isEditing={false} />
              </div>
              {showBack && (
                <div className="id-card-print-face">
                  <IdCardBackFace data={cardData} isEditing={false} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 print:hidden">
        <IdCardEditorDrawer
          data={cardData}
          onChangeField={handleChangeField}
          onUploadPhoto={(f) => readFile(f, "photoUrl")}
          onUploadLogo={(f) => readFile(f, "schoolLogoUrl")}
          onUploadSignature={(f) => readFile(f, "principalSignatureUrl")}
        />
      </div>
    </div>
  );
}
