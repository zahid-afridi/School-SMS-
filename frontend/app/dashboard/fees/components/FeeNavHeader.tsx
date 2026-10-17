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
    <div className="mb-6 space-y-4">
      {/* Title & Actions Row (Clean, uncluttered, no unnecessary badges) */}
      {(title || actions) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            {badge && (
              <span className="inline-block text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md mb-1.5">
                {badge}
              </span>
            )}
            {title && (
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>

          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}

      {/* Clean, Understated Tab Bar */}
      <nav
        aria-label="Fee tabs"
        className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200/70 -mx-1 px-1 scrollbar-none"
      >
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition cursor-pointer ${
                active
                  ? "bg-slate-900 text-white font-medium shadow-2xs"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 font-normal"
              }`}
            >
              <Icon
                size={11}
                className={active ? "text-slate-200" : "text-slate-400"}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
