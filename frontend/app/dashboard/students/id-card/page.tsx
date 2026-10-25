"use client";

import PageLoader from "@/app/components/PageLoader";
import StudentIdCard from "@/app/components/StudentIdCard";
import IdCardFrontFace from "@/app/components/id-card/IdCardFrontFace";
import IdCardBackFace from "@/app/components/id-card/IdCardBackFace";
import {
  createDefaultIdCardData,
  type IdCardData,
} from "@/app/components/id-card/IdCardTypes";
import { resolveUploadUrl } from "@/lib/apiBase";
import { useGetAllClassesQuery } from "@/redux/features/classes/ClassApi";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { useGetAllStudentsQuery } from "@/redux/features/students/studentApi";
import type { Student } from "@/redux/features/students/studentTypes";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FaChevronLeft, FaChevronRight, FaPrint } from "react-icons/fa";

function resolvePhoto(photo?: string | null): string | null {
  return resolveUploadUrl(photo);
}

const selectClass =
  "h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/15";

export default function StudentIdCardStudioPage() {
  const { data: school } = useGetMySchoolQuery();
  const { data: classes = [], isLoading: loadingClasses } =
    useGetAllClassesQuery();

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [includeBack, setIncludeBack] = useState(true);
  const [isBatchPrinting, setIsBatchPrinting] = useState(false);

  const [customDesign, setCustomDesign] = useState<IdCardData>(() =>
    createDefaultIdCardData(school)
  );

  useEffect(() => {
    if (!selectedClassId && classes.length > 0) {
      setSelectedClassId(classes[0].id);
    }
  }, [classes, selectedClassId]);

  useEffect(() => {
    if (!school) return;
    setCustomDesign((prev) => ({
      ...prev,
      schoolName:
        prev.schoolName === "School Name"
          ? school.name || "School Name"
          : prev.schoolName,
      schoolSubtitle:
        prev.schoolSubtitle === "Main Campus"
          ? school.address?.split(",")[0]?.trim() || "Excellence in Education"
          : prev.schoolSubtitle,
      schoolLogoUrl: prev.schoolLogoUrl || resolvePhoto(school.logoUrl),
      schoolAddress:
        prev.schoolAddress === "Main Campus, Pakistan"
          ? school.address || ""
          : prev.schoolAddress,
      schoolPhone:
        prev.schoolPhone === "+92 300 1234567"
          ? school.phone || ""
          : prev.schoolPhone,
      schoolEmail:
        prev.schoolEmail === "info@school.edu.pk"
          ? school.email || ""
          : prev.schoolEmail,
    }));
  }, [school]);

  const currentClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) ?? null,
    [classes, selectedClassId]
  );

  const { data: classStudentsData, isFetching: loadingClassStudents } =
    useGetAllStudentsQuery(
      {
        classId: selectedClassId || undefined,
        sectionId: selectedSectionId || undefined,
        status: "ACTIVE",
        limit: 100,
      },
      { skip: !selectedClassId }
    );

  const classStudents = useMemo(
    () => classStudentsData?.students ?? [],
    [classStudentsData?.students]
  );

  useEffect(() => {
    if (classStudents.length === 0) {
      setActiveStudentId(null);
      return;
    }
    if (
      !activeStudentId ||
      !classStudents.some((s) => s.id === activeStudentId)
    ) {
      setActiveStudentId(classStudents[0].id);
    }
  }, [classStudents, activeStudentId]);

  const activeStudent: Student | null = useMemo(
    () =>
      classStudents.find((s) => s.id === activeStudentId) ??
      classStudents[0] ??
      null,
    [classStudents, activeStudentId]
  );

  const activeIndex = useMemo(() => {
    if (!activeStudent) return -1;
    return classStudents.findIndex((s) => s.id === activeStudent.id);
  }, [activeStudent, classStudents]);

  const buildStudentCardData = (student: Student): IdCardData => {
    const enrollment = student.enrollments?.[0];
    const father =
      student.parents?.find((p) => p.parent?.type === "FATHER")?.parent ??
      student.parents?.[0]?.parent;

    const classStr = enrollment?.class?.className
      ? enrollment.section?.sectionName
        ? `${enrollment.class.className} - ${enrollment.section.sectionName}`
        : enrollment.class.className
      : customDesign.className;

    return {
      ...customDesign,
      studentName: student.name || "Student Name",
      studentId: student.registrationNo || student.id,
      dateOfBirth: student.dateOfBirth
        ? new Date(student.dateOfBirth).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })
        : "—",
      homeAddress:
        student.address ||
        (student.city
          ? `${student.city}, ${student.province || ""}`
          : customDesign.homeAddress),
      className: classStr,
      rollNo: enrollment?.rollNo || "—",
      bloodGroup: student.bloodGroup || "—",
      phone:
        student.contactPhone ||
        student.emergencyPhone ||
        customDesign.phone,
      academicSession:
        enrollment?.academicYear || customDesign.academicSession || "2025-2026",
      photoUrl: resolvePhoto(student.photoUrl) || null,
      emergencyContactName: father?.name || "Parent / Guardian",
      emergencyPhone:
        student.emergencyPhone ||
        father?.mobileNo ||
        customDesign.emergencyPhone,
      qrCodeText: `ID:${student.registrationNo || student.id}|${student.name}|${customDesign.schoolName}`,
    };
  };

  const handleDesignChange = (data: IdCardData) => {
    // Keep design/template/school fields; student fields come from roster
    setCustomDesign((prev) => ({
      ...prev,
      template: data.template,
      photoPosition: data.photoPosition,
      photoShape: data.photoShape,
      showPunchHole: data.showPunchHole,
      showBarcode: data.showBarcode,
      showSignature: data.showSignature,
      showWatermark: data.showWatermark,
      showQrCode: data.showQrCode,
      schoolName: data.schoolName,
      schoolSubtitle: data.schoolSubtitle,
      schoolLogoUrl: data.schoolLogoUrl,
      cardTitle: data.cardTitle,
      principalName: data.principalName,
      principalSignatureText: data.principalSignatureText,
      principalSignatureUrl: data.principalSignatureUrl,
      schoolAddress: data.schoolAddress,
      schoolPhone: data.schoolPhone,
      schoolEmail: data.schoolEmail,
      schoolWebsite: data.schoolWebsite,
      backTitle: data.backTitle,
      backSubtitle: data.backSubtitle,
      rules: data.rules,
      academicSession: data.academicSession,
    }));
  };

  const handlePrintClass = () => {
    if (classStudents.length === 0) {
      toast.error("No students in this class");
      return;
    }
    setIsBatchPrinting(true);
    setTimeout(() => {
      window.print();
      setIsBatchPrinting(false);
    }, 200);
  };

  return (
    <div
      className={`w-full min-w-0 pb-12 ${
        isBatchPrinting ? "print-batch-mode" : "print-single-mode"
      }`}
    >
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          html,
          body {
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          .print-single-mode #student-id-card-print-area,
          .print-single-mode #student-id-card-print-area * {
            visibility: visible !important;
          }
          .print-batch-mode #batch-id-cards-print-area,
          .print-batch-mode #batch-id-cards-print-area * {
            visibility: visible !important;
          }
          .print-batch-mode #student-id-card-print-area {
            display: none !important;
          }
          #batch-id-cards-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            display: block !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .batch-print-grid {
            display: grid !important;
            grid-template-columns: repeat(2, 85.6mm) !important;
            column-gap: 8mm !important;
            row-gap: 8mm !important;
            justify-content: center !important;
            align-content: start !important;
          }
          .batch-card-unit {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            width: 85.6mm !important;
          }
          .batch-card-unit .student-id-card-face {
            width: 85.6mm !important;
            max-width: 85.6mm !important;
            height: 54mm !important;
            max-height: 54mm !important;
            aspect-ratio: 85.6 / 54 !important;
            box-shadow: none !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div className="mx-auto max-w-6xl space-y-5">
        <div className="print:hidden">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Student ID cards
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pick a template, set school branding, then print for a class.
          </p>
        </div>

        {/* Class apply bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm print:hidden sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Class
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value);
                  setSelectedSectionId("");
                  setActiveStudentId(null);
                }}
                className={`${selectClass} min-w-[160px]`}
              >
                {loadingClasses ? (
                  <option>Loading…</option>
                ) : classes.length === 0 ? (
                  <option>No classes</option>
                ) : (
                  classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.className}
                    </option>
                  ))
                )}
              </select>
            </div>

            {currentClass && (currentClass.sections?.length ?? 0) > 0 && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-500">
                  Section
                </label>
                <select
                  value={selectedSectionId}
                  onChange={(e) => {
                    setSelectedSectionId(e.target.value);
                    setActiveStudentId(null);
                  }}
                  className={`${selectClass} min-w-[120px]`}
                >
                  <option value="">All</option>
                  {currentClass.sections.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.sectionName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-500">
                Preview student
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    if (activeIndex > 0) {
                      setActiveStudentId(classStudents[activeIndex - 1].id);
                    }
                  }}
                  disabled={activeIndex <= 0}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                  aria-label="Previous student"
                >
                  <FaChevronLeft size={11} />
                </button>
                <select
                  value={activeStudentId ?? ""}
                  onChange={(e) => setActiveStudentId(e.target.value)}
                  disabled={classStudents.length === 0}
                  className={`${selectClass} min-w-[180px]`}
                >
                  {classStudents.length === 0 ? (
                    <option value="">No students</option>
                  ) : (
                    classStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    if (activeIndex < classStudents.length - 1) {
                      setActiveStudentId(classStudents[activeIndex + 1].id);
                    }
                  }}
                  disabled={
                    activeIndex < 0 ||
                    activeIndex >= classStudents.length - 1
                  }
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-30"
                  aria-label="Next student"
                >
                  <FaChevronRight size={11} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={includeBack}
                onChange={(e) => setIncludeBack(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              Include back
            </label>
            <button
              type="button"
              onClick={handlePrintClass}
              disabled={classStudents.length === 0}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-40"
            >
              <FaPrint size={12} />
              Print class ({classStudents.length})
            </button>
          </div>
        </div>

        {loadingClassStudents && classStudents.length === 0 ? (
          <div className="flex justify-center py-16 print:hidden">
            <PageLoader compact label="Loading students" />
          </div>
        ) : classStudents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-16 text-center print:hidden">
            <p className="text-sm font-medium text-slate-800">
              No active students in this class
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Choose another class or add students first.
            </p>
          </div>
        ) : (
          <StudentIdCard
            student={activeStudent}
            externalCardData={
              activeStudent ? buildStudentCardData(activeStudent) : undefined
            }
            onCardDataChange={handleDesignChange}
            showBack={includeBack}
          />
        )}
      </div>

      {/* Batch print sheet */}
      <div id="batch-id-cards-print-area" className="hidden print:block">
        <div className="batch-print-grid">
          {classStudents.map((st) => {
            const cardData = buildStudentCardData(st);
            return (
              <div key={st.id} className="batch-card-unit">
                <IdCardFrontFace data={cardData} isEditing={false} />
                {includeBack && (
                  <div className="mt-2">
                    <IdCardBackFace data={cardData} isEditing={false} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
