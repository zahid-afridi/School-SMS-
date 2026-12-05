"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaChartPie,
  FaHandHoldingUsd,
  FaFileInvoiceDollar,
  FaExclamationCircle,
  FaUsers,
  FaHistory,
  FaChartLine,
  FaSlidersH,
} from "react-icons/fa";

interface FeeNavHeaderProps {
  title?: string;
  subtitle?: string;
  badge?: string;
  actions?: React.ReactNode;
}

const NAV_ITEMS = [
  {
    name: "Overview",
    href: "/dashboard/fees",
    icon: FaChartPie,
    exact: true,
  },
  {
    name: "Collect Fees",
    href: "/dashboard/fees/collect",
    icon: FaHandHoldingUsd,
  },
  {
    name: "Generate Invoices",
    href: "/dashboard/fees/generate",
    icon: FaFileInvoiceDollar,
  },
  {
    name: "Monthly Dues",
    href: "/dashboard/fees/dues",
    icon: FaExclamationCircle,
  },
  {
    name: "Overdue Students",
    href: "/dashboard/fees/defaulters",
    icon: FaUsers,
  },
  {
    name: "Student Ledger",
    href: "/dashboard/fees/ledger",
    icon: FaHistory,
  },
  {
    name: "Reports",
    href: "/dashboard/fees/reports",
    icon: FaChartLine,
  },
  {
    name: "Fee Structure",
    href: "/dashboard/settings/fees-structure",
    icon: FaSlidersH,
  },
];

export default function FeeNavHeader({
  title,
  subtitle,
  badge,
  actions,
}: FeeNavHeaderProps) {
  const pathname = usePathname();

  const isItemActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="mb-5 space-y-3.5">
      {(title || actions) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {title && (
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
          )}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      <nav
        aria-label="Fee tabs"
        className="-mx-1 flex items-center gap-1.5 overflow-x-auto border-b border-slate-200 px-1 pb-2 scrollbar-none"
      >
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-sky-600 text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon
                size={11}
                className={active ? "text-white" : "text-slate-400"}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
