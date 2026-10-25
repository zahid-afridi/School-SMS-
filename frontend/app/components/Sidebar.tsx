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
        { name: "Connect WhatsApp", href: "/dashboard/messages/connection" },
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
      className="h-full min-h-0 w-[min(19rem,88vw)] shrink-0 overflow-y-auto overscroll-contain border-r border-slate-100 bg-white shadow-lg sm:w-72"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="sticky top-0 z-10 flex items-center justify-end border-b border-slate-100 bg-white/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={onNavigate}
          className="flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 active:bg-slate-100"
          aria-label="Close sidebar"
        >
          <FaTimes />
        </button>
      </div>

      <div className="p-3 sm:p-4 pb-10">
        <ul className="space-y-1.5">
          {menus.map((item) => (
            <li key={item.name}>
              {item.children ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenu(openMenu === item.name ? "" : item.name)
                    }
                    className="group flex min-h-12 w-full touch-manipulation items-center justify-between rounded-xl px-3 py-2.5 transition-all hover:bg-blue-50 hover:text-blue-600 sm:px-4 sm:py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      <span className="font-medium truncate">{item.name}</span>
                    </div>
                    <FaChevronDown
                      className={`shrink-0 transition-transform duration-300 ${openMenu === item.name ? "rotate-180" : ""
                        }`}
                    />
                  </button>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${openMenu === item.name
                        ? "max-h-[min(70vh,720px)] overflow-y-auto opacity-100"
                        : "max-h-0 opacity-0"
                      }`}
                  >
                    <ul className="ml-4 sm:ml-8 mt-1 mb-2 space-y-1 border-l-2 border-blue-100 pl-3 sm:pl-4">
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
                              className={`block min-h-10 touch-manipulation truncate rounded-lg px-2.5 py-2 text-sm transition-all sm:px-3 ${
                                active
                                  ? "bg-blue-100 font-medium text-blue-700"
                                  : "text-gray-600 hover:bg-blue-100 hover:text-blue-600"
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
                  className={`flex min-h-12 touch-manipulation items-center gap-3 rounded-xl px-3 py-2.5 transition-all sm:px-4 sm:py-3 ${
                    isNavHrefActive(pathname, item.href!)
                      ? "bg-blue-50 text-blue-700"
                      : "hover:bg-blue-50 hover:text-blue-600"
                  }`}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="font-medium truncate">{item.name}</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
