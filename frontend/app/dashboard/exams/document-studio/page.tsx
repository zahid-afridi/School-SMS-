"use client";

import Link from "next/link";
import {
  FaClipboardList,
  FaFileAlt,
  FaPalette,
  FaPrint,
  FaUserGraduate,
  FaIdCard,
} from "react-icons/fa";
import { ExamBreadcrumb } from "../_components/ExamUI";
import SchoolDocumentDesigner from "@/app/components/SchoolDocumentDesigner";

const quickLinks = [
  {
    href: "/dashboard/students/id-card",
    title: "Student ID Card",
    desc: "School-branded front and back identity card",
    icon: <FaIdCard className="text-blue-600" />,
  },
  {
    href: "/dashboard/exams/result-card",
    title: "Result Card",
    desc: "Generate, style, print, PDF & Word",
    icon: <FaUserGraduate className="text-blue-600" />,
  },
  {
    href: "/dashboard/exams/date-sheet",
    title: "Date Sheet",
    desc: "Exam schedule with templates & export",
    icon: <FaClipboardList className="text-blue-600" />,
  },
  {
    href: "/dashboard/exams/result-sheet",
    title: "Result Sheet",
    desc: "Class-wise marks table for printing",
    icon: <FaFileAlt className="text-blue-600" />,
  },
  {
    href: "/dashboard/exams/award-list",
    title: "Award List",
    desc: "Blank / filled mark entry sheets",
    icon: <FaPrint className="text-blue-600" />,
  },
];

export default function DocumentStudioPage() {
  return (
    <div className="w-full min-w-0">
      <div className="mx-auto max-w-6xl space-y-5">
        <ExamBreadcrumb current="Document Studio" />

        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Print Layouts
        </h1>

        <div className="flex flex-wrap gap-2">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <span className="text-slate-500">{link.icon}</span>
              <span>{link.title}</span>
            </Link>
          ))}
        </div>

        <SchoolDocumentDesigner />
      </div>
    </div>
  );
}
