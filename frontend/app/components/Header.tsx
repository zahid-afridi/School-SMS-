"use client";

import { useState } from "react";
import {
  ChevronDown,
  User,
  Settings,
  LogOut,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { logout } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { usePathname, useRouter } from "next/navigation";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { resolveUploadUrl } from "@/lib/apiBase";

const SEGMENT_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  settings: "Settings",
  "institute-profile": "Institute Profile",
  "document-design": "Document Design",
  account: "Account Settings",
  "message-templates": "Message Templates",
  "fees-structure": "Fee Structure",
  students: "Students",
  "Add-students": "Add Student",
  parents: "Parents",
  "admission-letter": "Admission Letter",
  "id-card": "ID Card",
  promote: "Promote Student",
  "manage-promotion": "Manage Promotion",
  employees: "Employees",
  "add-teacher": "Add Teacher",
  all: "All Employees",
  teachers: "Teachers",
  classes: "Classes",
  "all-classes": "All Classes",
  "add-class": "Add Class",
  sections: "Sections",
  fees: "Fees",
  collect: "Collect Fees",
  ledger: "Fee History",
  generate: "Generate Invoices",
  dues: "Monthly Dues",
  defaulters: "Defaulters",
  reports: "Reports",
  attendance: "Attendance",
  mark: "Mark Attendance",
  records: "Records",
  exams: "Exams",
  create: "Create Exam",
  marks: "Enter Marks",
  schedule: "Schedule",
  "date-sheet": "Date Sheet",
  "result-card": "Result Card",
  "result-sheet": "Result Sheet",
  "award-list": "Award List",
  "document-studio": "Print Layouts",
  messages: "Messages",
  connection: "SMS Connection",
  compose: "Compose",
  history: "Message History",
};

function formatSegment(segment: string): string {
  if (SEGMENT_LABELS[segment]) return SEGMENT_LABELS[segment];
  return segment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getBreadcrumbs(pathname: string): string[] {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return ["Dashboard"];
  if (parts.length === 1 && parts[0] === "dashboard") return ["Dashboard"];
  const withoutRoot = parts[0] === "dashboard" ? parts.slice(1) : parts;
  return withoutRoot.map(formatSegment);
}

type HeaderProps = {
  sidebarVisible: boolean;
  onToggleSidebar: () => void;
};

export default function Header({
  sidebarVisible,
  onToggleSidebar,
}: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { data: school } = useGetMySchoolQuery();

  const instituteName = school?.name?.trim() || "My School";
  const logoUrl = resolveUploadUrl(school?.logoUrl);
  const breadcrumbs = getBreadcrumbs(pathname || "/dashboard");

  const handleLogout = () => {
    setOpen(false);
    dispatch(logout());
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  return (
    <header
      className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-100 bg-white px-3 sm:h-16 sm:px-5 md:px-6"
      style={{
        paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
        paddingRight: "max(0.75rem, env(safe-area-inset-right))",
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex h-10 w-10 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          aria-label={sidebarVisible ? "Hide sidebar" : "Show sidebar"}
          title={sidebarVisible ? "Hide sidebar" : "Show sidebar"}
        >
          {sidebarVisible ? (
            <PanelLeftClose className="h-5 w-5" />
          ) : (
            <PanelLeftOpen className="h-5 w-5" />
          )}
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          {breadcrumbs.map((label, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span key={`${label}-${idx}`} className="flex min-w-0 items-center gap-1.5">
                {idx > 0 && (
                  <span className="text-slate-300 select-none">/</span>
                )}
                <span
                  className={
                    isLast
                      ? "truncate font-semibold text-slate-900"
                      : "hidden truncate font-medium text-slate-500 sm:inline"
                  }
                >
                  {label}
                </span>
              </span>
            );
          })}
        </nav>
      </div>

      <div className="relative flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="menu"
          className="flex min-h-10 cursor-pointer touch-manipulation items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-slate-50"
        >
          <span className="hidden max-w-[160px] truncate text-sm font-medium text-slate-800 sm:inline md:max-w-[220px]">
            {instituteName}
          </span>

          {logoUrl && !logoFailed ? (
            <img
              src={logoUrl}
              alt={instituteName}
              className="h-8 w-8 shrink-0 rounded-full border border-slate-200 object-cover sm:h-9 sm:w-9"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 sm:h-9 sm:w-9">
              <Building2 className="h-4 w-4" />
            </div>
          )}

          <ChevronDown
            className={`hidden h-4 w-4 shrink-0 text-slate-400 transition-transform sm:block ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open ? (
          <>
            <button
              type="button"
              className="fixed inset-0 z-40 cursor-default"
              aria-label="Close account menu"
              onClick={() => setOpen(false)}
            />
            <div
              role="menu"
              className="fixed inset-x-3 top-[calc(3.5rem+0.35rem)] z-50 rounded-2xl border border-slate-200 bg-white py-1.5 shadow-sm sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-56"
            >
              <div className="border-b border-slate-100 px-4 py-2.5 sm:hidden">
                <p className="truncate text-xs font-semibold text-slate-900">
                  {instituteName}
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  router.push("/dashboard/settings/institute-profile");
                }}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <User className="h-4 w-4 text-slate-500" />
                Institute Profile
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  router.push("/dashboard/settings/account");
                }}
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
              >
                <Settings className="h-4 w-4 text-slate-500" />
                Account Settings
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                role="menuitem"
                className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </>
        ) : null}
      </div>
    </header>
  );
}
