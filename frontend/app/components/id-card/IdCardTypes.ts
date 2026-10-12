export type IdCardTemplate =
  | "blue-waves"
  | "gold-geometric"
  | "midnight"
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

/** Sample 1: Matches Donna Stroupe - Ginyard International Co. (Image 1) */
export const DONNA_STROUPE_SAMPLE: IdCardData = {
  template: "blue-waves",
  photoPosition: "right",
  photoShape: "squircle",
  showPunchHole: true,
  showBarcode: true,
  showSignature: false,
  showWatermark: false,

  schoolName: "GINYARD",
  schoolSubtitle: "INTERNATIONAL CO.",
  schoolLogoUrl: null,
  cardTitle: "STUDENT CARD",

  studentName: "DONNA STROUPE",
  studentId: "123-456-7890",
  dateOfBirth: "2000/11/12",
  homeAddress: "123 Anywhere St., Any City",
  className: "Grade 10",
  rollNo: "18",
  bloodGroup: "O+",
  phone: "+1 234 567 890",
  academicSession: "2024-2025",
  photoUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80",

  principalName: "Donna Reynolds",
  principalSignatureText: "Principal",
  principalSignatureUrl: null,

  backTitle: "CARD HOLDER INSTRUCTIONS",
  backSubtitle: "Official Student Identity Pass",
  rules: [
    "This card remains the property of the institution and is non-transferable.",
    "Must be presented at all times upon entering school campus and exam halls.",
    "Report loss or theft immediately to the student affairs office.",
    "If found, please drop in the nearest mailbox or return to the address below.",
  ],
  emergencyContactName: "Guardian / Father",
  emergencyPhone: "+1 234 567 890",
  issueDate: "12/09/2024",
  expiryDate: "30/06/2026",
  schoolAddress: "123 Education Boulevard, Capital City",
  schoolPhone: "+1 800 555 0199",
  schoolEmail: "info@ginyard.edu",
  schoolWebsite: "www.ginyard.edu",
  showQrCode: true,
  qrCodeText: "ID:123-456-7890|DONNA STROUPE|GINYARD",
};

/** Sample 2: Matches Morgan Maxwell - Highlands State School (Image 2) */
export const MORGAN_MAXWELL_SAMPLE: IdCardData = {
  template: "gold-geometric",
  photoPosition: "right",
  photoShape: "circle",
  showPunchHole: false,
  showBarcode: true,
  showSignature: true,
  showWatermark: true,

  schoolName: "HIGHLANDS STATE",
  schoolSubtitle: "SCHOOL",
  schoolLogoUrl: null,
  cardTitle: "STUDENT CARD",

  studentName: "Morgan Maxwell",
  studentId: "123-456-0987",
  dateOfBirth: "10/12/2003",
  homeAddress: "123 Anywhere St, . Any City",
  className: "Grade 12-A",
  rollNo: "24",
  bloodGroup: "B+",
  phone: "+1 345 678 901",
  academicSession: "2024-2025",
  photoUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80",

  principalName: "Principal Name",
  principalSignatureText: "Signature",
  principalSignatureUrl: null,

  backTitle: "TERMS & CONDITIONS",
  backSubtitle: "Highlands State School Cardholder Pass",
  rules: [
    "This card certifies that the named holder is a bonafide student of this school.",
    "The card must be worn visibly while on campus and during official events.",
    "Misuse or unauthorized duplication of this credential is strictly prohibited.",
    "If found, please return to Highlands State School administrative desk.",
  ],
  emergencyContactName: "Parent / Guardian",
  emergencyPhone: "+1 345 678 901",
  issueDate: "01/09/2024",
  expiryDate: "30/06/2025",
  schoolAddress: "456 Academy Parkway, Highlands District",
  schoolPhone: "+1 888 234 5678",
  schoolEmail: "office@highlands-state.edu",
  schoolWebsite: "www.highlands-state.edu",
  showQrCode: true,
  qrCodeText: "ID:123-456-0987|Morgan Maxwell|HIGHLANDS",
};
