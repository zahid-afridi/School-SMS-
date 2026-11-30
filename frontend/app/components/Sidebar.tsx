"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaTachometerAlt,
  FaUserGraduate,
  FaUsers,
  FaSchool,
  FaClipboardCheck,
  FaFileAlt,
  FaChartBar,
  FaMoneyBillWave,
  FaComments,
  FaChevronDown,
  FaCog,
  FaTimes,
} from "react-icons/fa";

type SidebarProps = {
  onNavigate?: () => void;
};

type NavChild = { name: string; href: string };
type NavItem = {
  name: string;
  icon: ReactNode;
  href?: string;
  children?: NavChild[];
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

export default function Sidebar({ onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState("");

  const menus: NavItem[] = useMemo(() => [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: <FaTachometerAlt size={18} />,
    },
    {
      name: "General Settings",
      icon: <FaCog size={18} />,
      children: [
        {
          name: "Institute Profile",
          href: "/dashboard/settings/institute-profile",
        },
        {
          name: "Document Design",
          href: "/dashboard/settings/document-design",
        },
        {
          name: "Account Settings",
          href: "/dashboard/settings/account",
        },
        {
          name: "Message Templates",
          href: "/dashboard/settings/message-templates",
        },
      ],
    },
    {
      name: "Students",
      icon: <FaUserGraduate size={18} />,
      children: [
        { name: "All Students", href: "/dashboard/students" },
        { name: "Add Student", href: "/dashboard/students/Add-students" },
        { name: "Parents", href: "/dashboard/students/parents" },
        {
          name: "Admission Letter",
          href: "/dashboard/students/admission-letter",
        },
        {
          name: "ID Card",
          href: "/dashboard/students/id-card",
        },
        { name: "Promote Student", href: "/dashboard/students/promote" },
        {
          name: "Manage Student Promotion",
          href: "/dashboard/students/manage-promotion",
        },
      ],
    },
    {
      name: "Employees",
      icon: <FaUsers size={18} />,
      children: [
        { name: "Add Employee", href: "/dashboard/employees" },
        { name: "Add Teacher", href: "/dashboard/employees/add-teacher" },
        { name: "All Employees", href: "/dashboard/employees/all" },
        { name: "Teachers", href: "/dashboard/employees/teachers" },
      ],
    },
    {
      name: "Classes",
      icon: <FaSchool size={18} />,
      children: [
        { name: "Overview", href: "/dashboard/classes" },
        { name: "All Classes", href: "/dashboard/classes/all-classes" },
        { name: "Add Class", href: "/dashboard/classes/add-class" },
        { name: "Class Sections", href: "/dashboard/classes/sections" },
      ],
    },
    {
      name: "Fees",
      icon: <FaMoneyBillWave size={18} />,
      children: [
        { name: "Fees Overview", href: "/dashboard/fees" },
        { name: "Collect Fees", href: "/dashboard/fees/collect" },
        { name: "Student Fee History", href: "/dashboard/fees/ledger" },
        { name: "Generate Invoices", href: "/dashboard/fees/generate" },
        { name: "Monthly Dues", href: "/dashboard/fees/dues" },
        { name: "Defaulters", href: "/dashboard/fees/defaulters" },
        { name: "Fee Reports", href: "/dashboard/fees/reports" },
        {
          name: "Fee Structure",
          href: "/dashboard/settings/fees-structure",
        },
      ],
    },
    {
      name: "Attendance",
      icon: <FaClipboardCheck size={18} />,
      children: [
        {
          name: "Students Attendance",
          href: "/dashboard/attendance/students",
        },
        {
          name: "Attendance Records",
          href: "/dashboard/attendance/records",
        },
        {
          name: "Students Attendance Report",
          href: "/dashboard/attendance/reports",
        },
      ],
    },
    {
      name: "Exams",
      icon: <FaFileAlt size={18} />,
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
    {
      name: "Reports",
      icon: <FaChartBar size={18} />,
      children: [
        {
          name: "Students report Card",
          href: "/dashboard/reports/students-report-card",
        },
        {
          name: "Students info report",
          href: "/dashboard/reports/students-info",
        },
        {
          name: "Parents info report",
          href: "/dashboard/reports/parents-info",
        },
        {
          name: "Students Monthly Attendance Report",
          href: "/dashboard/reports/students-monthly-attendance",
        },
        {
          name: "Staff Monthly Attendance Report",
          href: "/dashboard/reports/staff-monthly-attendance",
        },
        {
          name: "Fee Collection Report",
          href: "/dashboard/reports/fee-collection",
        },
        {
          name: "Student Progress Report",
          href: "/dashboard/reports/student-progress",
        },
        {
          name: "Accounts Report",
          href: "/dashboard/reports/accounts",
        },
        {
          name: "Customised Reports",
          href: "/dashboard/reports/customised",
        },
      ],
    },

    {
      name: "Messages",
      icon: <FaComments size={18} />,
      children: [
        { name: "SMS Connection", href: "/dashboard/messages/connection" },
        { name: "Overview", href: "/dashboard/messages" },
        { name: "Compose", href: "/dashboard/messages/compose" },
        { name: "Message History", href: "/dashboard/messages/history" },
      ],
    },
  ], []);

  useEffect(() => {
    const activeGroup = menus.find((item) => {
      if (item.children?.length) {
        const hrefs = item.children.map((c) => c.href);
        return item.children.some((child) =>
          isNavHrefActive(pathname, child.href, hrefs)
        );
      }
      return item.href ? isNavHrefActive(pathname, item.href) : false;
    });
    if (!activeGroup) return;
    const frame = window.requestAnimationFrame(() =>
      setOpenMenu(activeGroup.name)
    );
    return () => window.cancelAnimationFrame(frame);
  }, [menus, pathname]);

  return (
    <aside
      className="flex h-full min-h-0 w-[min(17.5rem,86vw)] shrink-0 flex-col border-r border-slate-100 bg-white sm:w-64"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-100 px-4">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-lg py-1 text-slate-900"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-xs font-bold tracking-tight text-white">
            SMS
          </span>
          <span className="text-sm font-semibold tracking-tight text-slate-900">
            School SMS
          </span>
        </Link>

        <button
          type="button"
          onClick={onNavigate}
          className="flex h-9 w-9 cursor-pointer touch-manipulation items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 lg:hidden"
          aria-label="Close sidebar"
        >
          <FaTimes size={15} />
        </button>
      </div>

      <nav
        aria-label="Primary navigation"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3 pb-10"
      >
        <ul className="space-y-1">
          {menus.map((item) => (
            <li key={item.name}>
              {item.children ? (
                <>
                  <button
                    type="button"
                    aria-expanded={openMenu === item.name}
                    onClick={() =>
                      setOpenMenu(openMenu === item.name ? "" : item.name)
                    }
                    className={`group flex min-h-10 w-full cursor-pointer touch-manipulation items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors ${
                      openMenu === item.name
                        ? "bg-slate-50 font-medium text-slate-900"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`shrink-0 transition-colors ${
                          openMenu === item.name
                            ? "text-sky-600"
                            : "text-slate-400 group-hover:text-slate-600"
                        }`}
                      >
                        {item.icon}
                      </span>
                      <span className="truncate font-medium">{item.name}</span>
                    </div>
                    <FaChevronDown
                      size={11}
                      className={`shrink-0 text-slate-400 transition-transform duration-200 ${
                        openMenu === item.name ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-200 ${
                      openMenu === item.name
                        ? "max-h-[min(70vh,720px)] overflow-y-auto opacity-100"
                        : "max-h-0 opacity-0"
                    }`}
                  >
                    <ul className="ml-5 mt-1 mb-2 space-y-0.5 border-l border-slate-200 pl-3">
                      {item.children.map((child) => {
                        const siblingHrefs = item.children!.map((c) => c.href);
                        const active = isNavHrefActive(
                          pathname,
                          child.href,
                          siblingHrefs
                        );
                        return (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={onNavigate}
                              className={`block min-h-9 cursor-pointer touch-manipulation truncate rounded-lg px-2.5 py-2 text-sm transition-colors ${
                                active
                                  ? "border-l-2 border-sky-500 bg-slate-50 font-medium text-slate-900"
                                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                              }`}
                            >
                              {child.name}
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
                  className={`flex min-h-10 cursor-pointer touch-manipulation items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isNavHrefActive(pathname, item.href!)
                      ? "border-l-2 border-sky-500 bg-slate-50 font-medium text-slate-900"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <span
                    className={`shrink-0 ${
                      isNavHrefActive(pathname, item.href!)
                        ? "text-sky-600"
                        : "text-slate-400"
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate font-medium">{item.name}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
