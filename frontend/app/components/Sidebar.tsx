"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Settings,
  GraduationCap,
  Users,
  Building2,
  Wallet,
  CalendarCheck,
  FileText,
  BarChart3,
  MessageSquare,
  ChevronDown,
  PanelLeftClose,
  X,
  LogOut,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useGetMeQuery } from "@/redux/features/auth/authApi";
import { logout } from "@/redux/features/auth/authSlice";

type SidebarProps = {
  onNavigate?: () => void;
  onCollapse?: () => void;
};

type NavChild = { name: string; href: string };
type NavItem = {
  name: string;
  icon: ReactNode;
  href?: string;
  children?: NavChild[];
};

type NavSection = {
  label: string;
  items: NavItem[];
};

/** Prefer the longest matching href so /dashboard/exams does not stay active on /dashboard/exams/marks */
function isNavHrefActive(pathname: string, href: string, siblingHrefs: string[] = []) {
  if (href === "/dashboard") return pathname === href;

  const candidates = (siblingHrefs.length ? siblingHrefs : [href]).filter(
    (h) => pathname === h || pathname.startsWith(`${h}/`)
  );
  if (candidates.length === 0) return false;
  const best = candidates.reduce((a, b) => (a.length >= b.length ? a : b));
  return best === href;
}

export default function Sidebar({ onNavigate, onCollapse }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector((s) => s.auth.user);
  const { data: meData } = useGetMeQuery(undefined, { skip: Boolean(authUser) });
  const user = authUser ?? meData ?? null;

  const [openMenu, setOpenMenu] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);

  const sections: NavSection[] = useMemo(
    () => [
      {
        label: "OVERVIEW",
        items: [
          {
            name: "Dashboard",
            href: "/dashboard",
            icon: <LayoutDashboard className="h-4 w-4" strokeWidth={1.5} />,
          },
        ],
      },
      {
        label: "ACADEMICS",
        items: [
          {
            name: "Students",
            icon: <GraduationCap className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "All Students", href: "/dashboard/students" },
              { name: "Add Student", href: "/dashboard/students/Add-students" },
              { name: "Parents", href: "/dashboard/students/parents" },
              { name: "Admission Letter", href: "/dashboard/students/admission-letter" },
              { name: "ID Card", href: "/dashboard/students/id-card" },
              { name: "Promote Student", href: "/dashboard/students/promote" },
              { name: "Manage Promotion", href: "/dashboard/students/manage-promotion" },
            ],
          },
          {
            name: "Employees",
            icon: <Users className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "Add Employee", href: "/dashboard/employees" },
              { name: "Add Teacher", href: "/dashboard/employees/add-teacher" },
              { name: "All Employees", href: "/dashboard/employees/all" },
              { name: "Teachers", href: "/dashboard/employees/teachers" },
            ],
          },
          {
            name: "Classes",
            icon: <Building2 className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "Overview", href: "/dashboard/classes" },
              { name: "All Classes", href: "/dashboard/classes/all-classes" },
              { name: "Add Class", href: "/dashboard/classes/add-class" },
              { name: "Class Sections", href: "/dashboard/classes/sections" },
            ],
          },
          {
            name: "Attendance",
            icon: <CalendarCheck className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "Students Attendance", href: "/dashboard/attendance/students" },
              { name: "Attendance Records", href: "/dashboard/attendance/records" },
              { name: "Attendance Report", href: "/dashboard/attendance/reports" },
            ],
          },
          {
            name: "Exams",
            icon: <FileText className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "Overview", href: "/dashboard/exams" },
              { name: "Create exam", href: "/dashboard/exams/create" },
              { name: "Enter marks", href: "/dashboard/exams/marks" },
              { name: "Schedule", href: "/dashboard/exams/schedule" },
              { name: "Date sheet", href: "/dashboard/exams/date-sheet" },
              { name: "Result card", href: "/dashboard/exams/result-card" },
              { name: "Result sheet", href: "/dashboard/exams/result-sheet" },
              { name: "Award list", href: "/dashboard/exams/award-list" },
              { name: "Print layouts", href: "/dashboard/exams/document-studio" },
            ],
          },
        ],
      },
      {
        label: "FINANCE & COMMS",
        items: [
          {
            name: "Fees",
            icon: <Wallet className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "Fees Overview", href: "/dashboard/fees" },
              { name: "Collect Fees", href: "/dashboard/fees/collect" },
              { name: "Student Fee History", href: "/dashboard/fees/ledger" },
              { name: "Generate Invoices", href: "/dashboard/fees/generate" },
              { name: "Monthly Dues", href: "/dashboard/fees/dues" },
              { name: "Defaulters", href: "/dashboard/fees/defaulters" },
              { name: "Fee Reports", href: "/dashboard/fees/reports" },
              { name: "Fee Structure", href: "/dashboard/settings/fees-structure" },
            ],
          },
          {
            name: "Reports",
            icon: <BarChart3 className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "Students Report Card", href: "/dashboard/reports/students-report-card" },
              { name: "Students Info Report", href: "/dashboard/reports/students-info" },
              { name: "Parents Info Report", href: "/dashboard/reports/parents-info" },
              { name: "Students Attendance", href: "/dashboard/reports/students-monthly-attendance" },
              { name: "Staff Attendance", href: "/dashboard/reports/staff-monthly-attendance" },
              { name: "Fee Collection Report", href: "/dashboard/reports/fee-collection" },
              { name: "Student Progress", href: "/dashboard/reports/student-progress" },
              { name: "Accounts Report", href: "/dashboard/reports/accounts" },
              { name: "Customised Reports", href: "/dashboard/reports/customised" },
            ],
          },
          {
            name: "Messages",
            icon: <MessageSquare className="h-4 w-4" strokeWidth={1.5} />,
            children: [
              { name: "SMS Connection", href: "/dashboard/messages/connection" },
              { name: "Overview", href: "/dashboard/messages" },
              { name: "Compose", href: "/dashboard/messages/compose" },
              { name: "Message History", href: "/dashboard/messages/history" },
            ],
          },
        ],
      },
    ],
    []
  );

  const settingsChildren: NavChild[] = useMemo(
    () => [
      { name: "Institute Profile", href: "/dashboard/settings/institute-profile" },
      { name: "Document Design", href: "/dashboard/settings/document-design" },
      { name: "Account Settings", href: "/dashboard/settings/account" },
      { name: "Message Templates", href: "/dashboard/settings/message-templates" },
    ],
    []
  );

  const settingsHrefs = useMemo(
    () => settingsChildren.map((c) => c.href),
    [settingsChildren]
  );

  const isSettingsRoute = useMemo(
    () => settingsChildren.some((c) => isNavHrefActive(pathname, c.href, settingsHrefs)),
    [pathname, settingsChildren, settingsHrefs]
  );

  useEffect(() => {
    const allItems = sections.flatMap((s) => s.items);
    const activeGroup = allItems.find((item) => {
      if (item.children?.length) {
        const hrefs = item.children.map((c) => c.href);
        return item.children.some((child) =>
          isNavHrefActive(pathname, child.href, hrefs)
        );
      }
      return item.href ? isNavHrefActive(pathname, item.href) : false;
    });

    const frame = window.requestAnimationFrame(() => {
      if (activeGroup) setOpenMenu(activeGroup.name);
      if (isSettingsRoute) setSettingsOpen(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [sections, pathname, isSettingsRoute]);

  const handleLogout = () => {
    dispatch(logout());
    localStorage.removeItem("token");
    document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    router.push("/login");
  };

  const displayName = user?.username?.trim() || user?.email?.split("@")[0] || "Admin";
  const roleLabel = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()
    : "Admin";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <aside
      className="flex h-full min-h-0 w-[min(17.5rem,86vw)] shrink-0 flex-col border-r border-[#E4E4E7] bg-white sm:w-[240px]"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {/* Top Brand Header (56px) */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#E4E4E7] px-3.5">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-[8px] py-1 text-[#18181B]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#4F46E5] text-[11px] font-bold tracking-tight text-white shadow-[0_1px_2px_rgba(79,70,229,0.25)]">
            SMS
          </span>
          <span className="text-sm font-semibold tracking-tight text-[#18181B]">
            School SMS
          </span>
        </Link>

        <button
          type="button"
          onClick={onCollapse ?? onNavigate}
          className="flex h-7 w-7 cursor-pointer touch-manipulation items-center justify-center rounded-[8px] text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          aria-label="Collapse sidebar"
          title="Collapse sidebar"
        >
          <PanelLeftClose className="hidden h-4 w-4 lg:block" strokeWidth={1.5} />
          <X className="h-4 w-4 lg:hidden" strokeWidth={1.5} />
        </button>
      </div>

      {/* Scrollable Navigation Sections */}
      <nav
        aria-label="Primary navigation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2.5 py-3"
      >
        <div className="space-y-4">
          {sections.map((section) => (
            <div key={section.label}>
              <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                {section.label}
              </p>
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const childHrefs = item.children?.map((c) => c.href) ?? [];
                  const hasActiveChild =
                    item.children?.some((child) =>
                      isNavHrefActive(pathname, child.href, childHrefs)
                    ) ?? false;
                  const isOpen = openMenu === item.name;
                  const isLeafActive = item.href
                    ? isNavHrefActive(pathname, item.href)
                    : false;

                  return (
                    <li key={item.name}>
                      {item.children ? (
                        <>
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenMenu(isOpen ? "" : item.name)}
                            className={`group flex h-9 w-full cursor-pointer touch-manipulation items-center justify-between rounded-[8px] px-2.5 text-[13.5px] font-medium transition-colors ${
                              hasActiveChild
                                ? "bg-[#EEF2FF]/65 text-[#4F46E5]"
                                : isOpen
                                ? "bg-[#F4F4F5]/75 text-[#18181B]"
                                : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span
                                className={`shrink-0 transition-colors ${
                                  hasActiveChild
                                    ? "text-[#4F46E5]"
                                    : isOpen
                                    ? "text-[#18181B]"
                                    : "text-[#71717A] group-hover:text-[#18181B]"
                                }`}
                              >
                                {item.icon}
                              </span>
                              <span className="truncate">{item.name}</span>
                            </div>
                            <ChevronDown
                              className={`h-3.5 w-3.5 shrink-0 transition-all duration-200 ${
                                isOpen
                                  ? "rotate-180 opacity-100 text-[#71717A]"
                                  : "opacity-0 text-[#A1A1AA] group-hover:opacity-100"
                              }`}
                              strokeWidth={1.5}
                            />
                          </button>

                          <div
                            className={`overflow-hidden transition-all duration-200 ${
                              isOpen
                                ? "max-h-[min(70vh,720px)] overflow-y-auto opacity-100"
                                : "max-h-0 opacity-0"
                            }`}
                          >
                            <ul className="ml-[18px] mt-1 mb-1.5 space-y-0.5 border-l border-[#E4E4E7] pl-2.5">
                              {item.children.map((child) => {
                                const active = isNavHrefActive(
                                  pathname,
                                  child.href,
                                  childHrefs
                                );
                                return (
                                  <li key={child.href}>
                                    <Link
                                      href={child.href}
                                      onClick={onNavigate}
                                      className={`flex h-8 cursor-pointer touch-manipulation items-center truncate rounded-[8px] px-2.5 text-[13px] transition-colors ${
                                        active
                                          ? "bg-[#EEF2FF] font-medium text-[#4F46E5]"
                                          : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                                      }`}
                                    >
                                      <span className="truncate">{child.name}</span>
                                    </Link>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        </>
                      ) : (
                        <Link
                          href={item.href!}
                          onClick={onNavigate}
                          className={`group flex h-9 cursor-pointer touch-manipulation items-center gap-2.5 rounded-[8px] px-2.5 text-[13.5px] font-medium transition-colors ${
                            isLeafActive
                              ? "bg-[#EEF2FF] text-[#4F46E5]"
                              : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                          }`}
                        >
                          <span
                            className={`shrink-0 transition-colors ${
                              isLeafActive
                                ? "text-[#4F46E5]"
                                : "text-[#71717A] group-hover:text-[#18181B]"
                            }`}
                          >
                            {item.icon}
                          </span>
                          <span className="truncate">{item.name}</span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      {/* Pinned Footer: General Settings + User Profile Pill */}
      <div className="shrink-0 border-t border-[#E4E4E7] bg-white px-2.5 py-2.5">
        {settingsOpen && (
          <ul className="mb-1.5 ml-[18px] space-y-0.5 border-l border-[#E4E4E7] pl-2.5">
            {settingsChildren.map((child) => {
              const active = isNavHrefActive(pathname, child.href, settingsHrefs);
              return (
                <li key={child.href}>
                  <Link
                    href={child.href}
                    onClick={onNavigate}
                    className={`flex h-8 cursor-pointer touch-manipulation items-center truncate rounded-[8px] px-2.5 text-[13px] transition-colors ${
                      active
                        ? "bg-[#EEF2FF] font-medium text-[#4F46E5]"
                        : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                    }`}
                  >
                    <span className="truncate">{child.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        <button
          type="button"
          aria-expanded={settingsOpen}
          onClick={() => setSettingsOpen((v) => !v)}
          className={`group flex h-9 w-full cursor-pointer touch-manipulation items-center justify-between rounded-[8px] px-2.5 text-[13.5px] font-medium transition-colors ${
            isSettingsRoute
              ? "bg-[#EEF2FF] text-[#4F46E5]"
              : settingsOpen
              ? "bg-[#F4F4F5] text-[#18181B]"
              : "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Settings
              className={`h-4 w-4 shrink-0 ${
                isSettingsRoute
                  ? "text-[#4F46E5]"
                  : "text-[#71717A] group-hover:text-[#18181B]"
              }`}
              strokeWidth={1.5}
            />
            <span className="truncate">General Settings</span>
          </div>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-all duration-200 ${
              settingsOpen
                ? "rotate-180 opacity-100 text-[#71717A]"
                : "opacity-0 text-[#A1A1AA] group-hover:opacity-100"
            }`}
            strokeWidth={1.5}
          />
        </button>

        <div className="mt-2 flex items-center justify-between gap-2 rounded-[10px] border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-2">
          <Link
            href="/dashboard/settings/account"
            onClick={onNavigate}
            className="flex min-w-0 flex-1 items-center gap-2.5"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-[11px] font-semibold text-[#4F46E5]">
              {initials}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#18181B]">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-[#71717A]">{roleLabel}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[#71717A] transition-colors hover:bg-[#FFF1F2] hover:text-[#E11D48]"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </aside>
  );
}
