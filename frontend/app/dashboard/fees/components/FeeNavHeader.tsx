"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Banknote,
  FilePlus2,
  Clock,
  AlertCircle,
  History,
  BarChart3,
  SlidersHorizontal,
} from "lucide-react";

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
    icon: LayoutGrid,
    exact: true,
  },
  {
    name: "Collect Fees",
    href: "/dashboard/fees/collect",
    icon: Banknote,
  },
  {
    name: "Generate Invoices",
    href: "/dashboard/fees/generate",
    icon: FilePlus2,
  },
  {
    name: "Monthly Dues",
    href: "/dashboard/fees/dues",
    icon: Clock,
  },
  {
    name: "Overdue Students",
    href: "/dashboard/fees/defaulters",
    icon: AlertCircle,
  },
  {
    name: "Student Ledger",
    href: "/dashboard/fees/ledger",
    icon: History,
  },
  {
    name: "Reports",
    href: "/dashboard/fees/reports",
    icon: BarChart3,
  },
  {
    name: "Fee Structure",
    href: "/dashboard/settings/fees-structure",
    icon: SlidersHorizontal,
  },
];

export default function FeeNavHeader({
  title,
  actions,
}: FeeNavHeaderProps) {
  const pathname = usePathname();

  const isItemActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="space-y-4">
      {(title || actions) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {title && (
            <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
              {title}
            </h1>
          )}
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      )}

      <nav
        aria-label="Fee tabs"
        className="-mx-1 flex items-center gap-1 overflow-x-auto border-b border-[#E4E4E7] px-1 pb-2.5 scrollbar-none"
      >
        {NAV_ITEMS.map((item) => {
          const active = isItemActive(item.href, item.exact);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[8px] px-2.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-[#EEF2FF] text-[#4F46E5]"
                  : "text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  active ? "text-[#4F46E5]" : "text-[#71717A]"
                }`}
                strokeWidth={1.5}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
