export type IdCardTemplate =
  | "blue-waves"
  | "gold-geometric"
  | "midnight"
  | "emerald"
  | "crimson"
  | "clean";

export type PhotoPosition = "left" | "right";
export type PhotoShape = "squircle" | "circle" | "rounded";

export interface IdCardData {
  // Template & Layout
  template: IdCardTemplate;
  photoPosition: PhotoPosition;
  photoShape: PhotoShape;
  showPunchHole: boolean;
  showBarcode: boolean;
  showSignature: boolean;
  showWatermark: boolean;

  // School Information & Branding
  schoolName: string;
  schoolSubtitle: string;
  schoolLogoUrl: string | null;
  cardTitle: string; // e.g. "STUDENT CARD"

  // Student Particulars
  studentName: string;
  studentId: string;
  dateOfBirth: string;
  homeAddress: string;
  className: string;
  rollNo: string;
  bloodGroup: string;
  phone: string;
  academicSession: string;
  photoUrl: string | null;

  // Signatures
  principalName: string;
  principalSignatureText: string;
  principalSignatureUrl: string | null;

  // Back Side Information
  backTitle: string;
  backSubtitle: string;
  rules: string[];
  emergencyContactName: string;
  emergencyPhone: string;
  issueDate: string;
  expiryDate: string;
  schoolAddress: string;
  schoolPhone: string;
  schoolEmail: string;
  schoolWebsite: string;
  showQrCode: boolean;
  qrCodeText: string;
}

export function createDefaultIdCardData(school?: {
  name?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  logoUrl?: string | null;
} | null): IdCardData {
  const schoolName = school?.name?.trim() || "School Name";
  const campus = school?.address ? school.address.split(",")[0]?.trim() : "Main Campus";

  return {
    template: "blue-waves",
    photoPosition: "right",
    photoShape: "squircle",
    showPunchHole: true,
    showBarcode: true,
    showSignature: true,
    showWatermark: true,

    schoolName,
    schoolSubtitle: campus || "Excellence in Education",
    schoolLogoUrl: school?.logoUrl || null,
    cardTitle: "STUDENT IDENTITY CARD",

    studentName: "Student Full Name",
    studentId: "REG-2026-001",
    dateOfBirth: "15/03/2012",
    homeAddress: school?.address || "City Campus, Pakistan",
    className: "Class 6 - Rose",
    rollNo: "12",
    bloodGroup: "B+",
    phone: school?.phone || "+92 300 1234567",
    academicSession: "2025-2026",
    photoUrl: null,

    principalName: "Principal",
    principalSignatureText: "Authorized Signature",
    principalSignatureUrl: null,

    backTitle: "EMERGENCY & RETURN",
    backSubtitle: "Official student identity card",
    rules: [
      "Property of the school · Non-transferable · Carry on campus at all times.",
      "If found, please return to the school office at the address below.",
    ],
    emergencyContactName: "Parent / Guardian",
    emergencyPhone: school?.phone || "+92 300 1234567",
    issueDate: "01/09/2025",
    expiryDate: "30/06/2026",
    schoolAddress: school?.address || "Main Campus, Pakistan",
    schoolPhone: school?.phone || "+92 300 1234567",
    schoolEmail: school?.email || "info@school.edu.pk",
    schoolWebsite: "",
    showQrCode: true,
    qrCodeText: `ID:REG-2026-001|STUDENT|${schoolName}`,
  };
}

/** Legacy alias for backwards compatibility */
export const DONNA_STROUPE_SAMPLE: IdCardData = createDefaultIdCardData();
export const MORGAN_MAXWELL_SAMPLE: IdCardData = {
  ...createDefaultIdCardData(),
  template: "gold-geometric",
  photoShape: "circle",
};
