"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Building2,
  ChevronDown,
  GraduationCap,
  LogOut,
  PanelLeftOpen,
  Receipt,
  Search,
  Settings,
  User,
  Users,
  ArrowRight,
  X,
} from "lucide-react";
import { logout } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { usePathname, useRouter } from "next/navigation";
import { useGetMySchoolQuery } from "@/redux/features/school/schoolApi";
import { useGetDashboardStatsQuery } from "@/redux/features/dashboard/dashboardApi";
import { useGetAllStudentsQuery } from "@/redux/features/students/studentApi";
import { useGetAllTeachersQuery } from "@/redux/features/teachers/teacherApi";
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

const QUICK_ROUTES = [
  { label: "Dashboard", href: "/dashboard", group: "Overview" },
  { label: "Collect Fees", href: "/dashboard/fees/collect", group: "Finance" },
  { label: "Monthly Dues", href: "/dashboard/fees/dues", group: "Finance" },
  { label: "Fee Defaulters", href: "/dashboard/fees/defaulters", group: "Finance" },
  { label: "Generate Invoices", href: "/dashboard/fees/generate", group: "Finance" },
  { label: "All Students", href: "/dashboard/students", group: "Academics" },
  { label: "Add Student", href: "/dashboard/students/Add-students", group: "Academics" },
  { label: "Students Attendance", href: "/dashboard/attendance/students", group: "Academics" },
  { label: "Enter Exam Marks", href: "/dashboard/exams/marks", group: "Academics" },
  { label: "All Employees", href: "/dashboard/employees/all", group: "Staff" },
  { label: "Send SMS Message", href: "/dashboard/messages/compose", group: "Comms" },
  { label: "Institute Profile", href: "/dashboard/settings/institute-profile", group: "Settings" },
];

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
  const [accountOpen, setAccountOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [logoFailed, setLogoFailed] = useState(false);

  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const { data: school } = useGetMySchoolQuery();
  const { data: stats } = useGetDashboardStatsQuery();
  const { data: studentsData } = useGetAllStudentsQuery(undefined, {
    skip: !searchOpen,
  });
  const { data: teachersData } = useGetAllTeachersQuery(undefined, {
    skip: !searchOpen,
  });

  const instituteName = school?.name?.trim() || "My School";
  const logoUrl = resolveUploadUrl(school?.logoUrl);
  const breadcrumbs = getBreadcrumbs(pathname || "/dashboard");

  const currentYear = new Date().getFullYear();
  const sessionLabel = `${currentYear}–${String((currentYear + 1) % 100).padStart(2, "0")}`;

  const defaulterCount = stats?.fees.defaulterCount ?? 0;
  const upcomingExamCount = stats?.exams.upcoming.length ?? 0;
  const hasNotifications = defaulterCount > 0 || upcomingExamCount > 0;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setAccountOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const query = searchQuery.trim().toLowerCase();

  const matchedRoutes = useMemo(() => {
    if (!query) return QUICK_ROUTES.slice(0, 6);
    return QUICK_ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(query) ||
        r.group.toLowerCase().includes(query)
    ).slice(0, 5);
  }, [query]);

  const matchedStudents = useMemo(() => {
    const list = studentsData?.students ?? [];
    if (!query) return [];
    return list
      .filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.registrationNo.toLowerCase().includes(query)
      )
      .slice(0, 5);
  }, [studentsData, query]);

  const matchedStaff = useMemo(() => {
    const list = teachersData ?? [];
    if (!query) return [];
    return list
      .filter(
        (t) =>
          t.name.toLowerCase().includes(query) ||
          (t.employeeCode ?? "").toLowerCase().includes(query) ||
          t.designation.toLowerCase().includes(query)
      )
      .slice(0, 4);
  }, [teachersData, query]);

  const matchedReceipts = useMemo(() => {
    const list = stats?.recentPayments ?? [];
    if (!query) return [];
    return list
      .filter(
        (p) =>
          p.receiptNo.toLowerCase().includes(query) ||
          p.student.name.toLowerCase().includes(query)
      )
      .slice(0, 4);
  }, [stats, query]);

  const handleLogout = () => {
    setAccountOpen(false);
    dispatch(logout());
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  const navigateFromSearch = (href: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    router.push(href);
  };

  return (
    <>
      <header
        className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E4E4E7] bg-white/85 px-3 backdrop-blur-md sm:px-5 md:px-6"
        style={{
          paddingLeft: "max(0.75rem, env(safe-area-inset-left))",
          paddingRight: "max(0.75rem, env(safe-area-inset-right))",
        }}
      >
        {/* Left: Sidebar Trigger (when hidden / mobile) + Breadcrumb + Global Search */}
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`flex h-8 w-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-[8px] text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] ${
              sidebarVisible ? "lg:hidden" : ""
            }`}
            aria-label={sidebarVisible ? "Hide sidebar" : "Show sidebar"}
            title={sidebarVisible ? "Hide sidebar" : "Show sidebar"}
          >
            <PanelLeftOpen className="h-4 w-4" strokeWidth={1.5} />
          </button>

          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-1.5 text-[13px]"
          >
            <Link
              href="/dashboard"
              className="hidden shrink-0 font-medium text-[#71717A] transition-colors hover:text-[#18181B] sm:inline"
            >
              School SMS
            </Link>
            {breadcrumbs.map((label, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span
                  key={`${label}-${idx}`}
                  className="flex min-w-0 items-center gap-1.5"
                >
                  <span
                    className={`select-none text-[#D4D4D8] ${
                      idx === 0 ? "hidden sm:inline" : ""
                    }`}
                  >
                    /
                  </span>
                  <span
                    className={
                      isLast
                        ? "truncate font-medium text-[#18181B]"
                        : "hidden truncate font-medium text-[#71717A] md:inline"
                    }
                  >
                    {label}
                  </span>
                </span>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="ml-1 hidden h-8 w-56 cursor-pointer items-center justify-between gap-2 rounded-[8px] border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 text-xs text-[#71717A] transition-colors hover:border-[#D4D4D8] hover:bg-white hover:text-[#27272A] md:flex lg:w-64"
            aria-label="Global search"
          >
            <span className="flex items-center gap-1.5 truncate">
              <Search className="h-3.5 w-3.5 shrink-0 text-[#71717A]" strokeWidth={1.5} />
              <span className="truncate">Search students, staff, receipts...</span>
            </span>
            <kbd className="shrink-0 rounded border border-[#E4E4E7] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#71717A]">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Mobile Search + Notification Bell + Unified School Switcher Pill */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#E4E4E7] bg-white text-[#71717A] transition-colors hover:bg-[#FAFAFA] hover:text-[#18181B] md:hidden"
            aria-label="Search"
          >
            <Search className="h-4 w-4" strokeWidth={1.5} />
          </button>

          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((v) => !v);
                setAccountOpen(false);
              }}
              aria-expanded={notifOpen}
              aria-label="Notifications"
              className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#E4E4E7] bg-white text-[#71717A] transition-colors hover:bg-[#FAFAFA] hover:text-[#18181B]"
            >
              <Bell className="h-4 w-4" strokeWidth={1.5} />
              {hasNotifications && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#4F46E5]" />
              )}
            </button>

            {notifOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label="Close notifications"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="fixed inset-x-3 top-14 z-50 rounded-xl border border-[#E4E4E7] bg-white p-3 shadow-[0_4px_12px_rgba(0,0,0,0.06)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72">
                  <p className="mb-2 text-xs font-semibold text-[#18181B]">
                    Notifications
                  </p>
                  {hasNotifications ? (
                    <div className="space-y-1.5">
                      {defaulterCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            router.push("/dashboard/fees/defaulters");
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-[8px] bg-[#FFF1F2]/70 px-2.5 py-2 text-left text-xs text-[#27272A] transition-colors hover:bg-[#FFF1F2]"
                        >
                          <span>
                            <strong className="font-semibold text-[#E11D48] tabular-nums">
                              {defaulterCount}
                            </strong>{" "}
                            student{defaulterCount === 1 ? "" : "s"} with overdue fees
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                        </button>
                      )}
                      {upcomingExamCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            router.push("/dashboard/exams");
                          }}
                          className="flex w-full cursor-pointer items-center justify-between rounded-[8px] bg-[#EEF2FF]/70 px-2.5 py-2 text-left text-xs text-[#27272A] transition-colors hover:bg-[#EEF2FF]"
                        >
                          <span>
                            <strong className="font-semibold text-[#4F46E5] tabular-nums">
                              {upcomingExamCount}
                            </strong>{" "}
                            upcoming exam{upcomingExamCount === 1 ? "" : "s"} scheduled
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#4F46E5]" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="py-3 text-center text-xs text-[#71717A]">
                      All caught up. No new alerts.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Unified School Switcher Pill */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAccountOpen((v) => !v);
                setNotifOpen(false);
              }}
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              className="flex h-8 cursor-pointer touch-manipulation items-center gap-2 rounded-[8px] border border-[#E4E4E7] bg-white px-2 text-left transition-colors hover:bg-[#FAFAFA]"
            >
              {logoUrl && !logoFailed ? (
                <img
                  src={logoUrl}
                  alt={instituteName}
                  className="h-5 w-5 shrink-0 rounded-full border border-[#E4E4E7] object-cover"
                  onError={() => setLogoFailed(true)}
                />
              ) : (
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#F4F4F5] text-[#71717A]">
                  <Building2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </span>
              )}

              <span className="hidden max-w-[140px] truncate text-xs font-medium text-[#18181B] sm:inline md:max-w-[180px]">
                {instituteName}
              </span>

              <span className="hidden rounded-[5px] bg-[#F4F4F5] px-1.5 py-0.5 text-[10px] font-medium text-[#71717A] tabular-nums sm:inline">
                {sessionLabel}
              </span>

              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-[#71717A] transition-transform ${
                  accountOpen ? "rotate-180" : ""
                }`}
                strokeWidth={1.5}
              />
            </button>

            {accountOpen ? (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-40 cursor-default"
                  aria-label="Close school menu"
                  onClick={() => setAccountOpen(false)}
                />
                <div
                  role="menu"
                  className="fixed inset-x-3 top-14 z-50 rounded-xl border border-[#E4E4E7] bg-white py-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.06)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-56"
                >
                  <div className="border-b border-[#F4F4F5] px-3.5 py-2 sm:hidden">
                    <p className="truncate text-xs font-semibold text-[#18181B]">
                      {instituteName}
                    </p>
                    <p className="text-[11px] text-[#71717A] tabular-nums">
                      Session {sessionLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      router.push("/dashboard/settings/institute-profile");
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-sm text-[#27272A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
                  >
                    <User className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
                    Institute Profile
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountOpen(false);
                      router.push("/dashboard/settings/account");
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-sm text-[#27272A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
                  >
                    <Settings className="h-4 w-4 text-[#71717A]" strokeWidth={1.5} />
                    Account Settings
                  </button>

                  <div className="my-1 border-t border-[#F4F4F5]" />

                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-[#E11D48] transition-colors hover:bg-[#FFF1F2]"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.5} />
                    Sign out
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </header>

      {/* Global Search Command Palette (⌘K) */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 px-4 pt-20 backdrop-blur-[1px]">
          <button
            type="button"
            aria-label="Close search"
            className="fixed inset-0 cursor-default"
            onClick={() => setSearchOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Global search"
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-[#E4E4E7] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
          >
            <div className="flex items-center gap-2.5 border-b border-[#E4E4E7] px-3.5 py-3">
              <Search className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.5} />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students, staff, fee receipts, or pages..."
                className="w-full bg-transparent text-sm text-[#18181B] placeholder:text-[#71717A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                aria-label="Close search"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {matchedStudents.length > 0 && (
                <div className="mb-2">
                  <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Students
                  </p>
                  {matchedStudents.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => navigateFromSearch(`/dashboard/fees/ledger?studentId=${s.id}`)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-sm text-[#27272A] hover:bg-[#F4F4F5]"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <GraduationCap className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.5} />
                        <span className="truncate font-medium text-[#18181B]">{s.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-[#71717A] tabular-nums">
                        {s.registrationNo}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedStaff.length > 0 && (
                <div className="mb-2">
                  <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Staff & Teachers
                  </p>
                  {matchedStaff.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => navigateFromSearch("/dashboard/employees/all")}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-sm text-[#27272A] hover:bg-[#F4F4F5]"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Users className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.5} />
                        <span className="truncate font-medium text-[#18181B]">{t.name}</span>
                      </span>
                      <span className="shrink-0 text-xs text-[#71717A]">
                        {t.designation}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedReceipts.length > 0 && (
                <div className="mb-2">
                  <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Recent Fee Receipts
                  </p>
                  {matchedReceipts.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => navigateFromSearch("/dashboard/fees/reports")}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-sm text-[#27272A] hover:bg-[#F4F4F5]"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Receipt className="h-4 w-4 shrink-0 text-[#71717A]" strokeWidth={1.5} />
                        <span className="truncate font-medium text-[#18181B]">{r.student.name}</span>
                        <span className="font-mono text-xs text-[#71717A]">{r.receiptNo}</span>
                      </span>
                      <span className="shrink-0 text-xs font-medium text-[#18181B] tabular-nums">
                        PKR {r.amount.toLocaleString("en-PK")}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {matchedRoutes.length > 0 && (
                <div>
                  <p className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    {query ? "Pages" : "Quick Jump"}
                  </p>
                  {matchedRoutes.map((r) => (
                    <button
                      key={r.href}
                      type="button"
                      onClick={() => navigateFromSearch(r.href)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-2 text-left text-sm text-[#27272A] hover:bg-[#F4F4F5]"
                    >
                      <span className="font-medium text-[#18181B]">{r.label}</span>
                      <span className="text-xs text-[#71717A]">{r.group}</span>
                    </button>
                  ))}
                </div>
              )}

              {query &&
                matchedStudents.length === 0 &&
                matchedStaff.length === 0 &&
                matchedReceipts.length === 0 &&
                matchedRoutes.length === 0 && (
                  <p className="py-8 text-center text-xs text-[#71717A]">
                    No matching students, staff, receipts, or pages.
                  </p>
                )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
