export type AdmissionLetterTheme = "classic" | "modern-blue" | "formal-maroon" | "emerald-crest" | "minimal";

export interface AdmissionLetterSettings {
  theme: AdmissionLetterTheme;
  title: string;
  subtitle: string;
  schoolName: string;
  schoolAddress: string;
  schoolContact: string;
  sessionText: string;
  greetingText: string;
  bodyText: string;
  rulesHeading: string;
  rulesList: string[];
  authorityDesignation: string;
  stampLabel: string;
  showPhoto: boolean;
  showCredentials: boolean;
  showGuardianDetails: boolean;
  showQrCodes: boolean;
  showRules: boolean;
  showStamps: boolean;
  showWatermark: boolean;
}

export const DEFAULT_ADMISSION_LETTER_SETTINGS: AdmissionLetterSettings = {
  theme: "modern-blue",
  title: "PROVISIONAL ADMISSION LETTER",
  subtitle: "OFFICIAL ACADEMIC REGISTRATION DOCUMENT",
  schoolName: "",
  schoolAddress: "",
  schoolContact: "",
  sessionText: "Academic Session 2025-2026",
  greetingText: "Dear Parent / Guardian,",
  bodyText: "We are pleased to inform you that your child has been granted provisional admission to our institution. Please review the recorded admission details, student credentials, and institutional guidelines below.",
  rulesHeading: "Institutional Rules & General Regulations:",
  rulesList: [
    "Attend school punctually and maintain a minimum of 80% attendance.",
    "Wear the official school uniform in a clean, presentable manner every day.",
    "Respect teachers, faculty members, classmates, and school property.",
    "Submit all homework, tests, and academic assignments on time.",
    "Follow campus safety instructions and maintain strict classroom discipline.",
    "Promptly notify the administration office of any changes in contact numbers or home address.",
  ],
  authorityDesignation: "Principal / Authorized Signatory",
  stampLabel: "Institute Official Stamp",
  showPhoto: true,
  showCredentials: true,
  showGuardianDetails: true,
  showQrCodes: true,
  showRules: true,
  showStamps: true,
  showWatermark: true,
};
