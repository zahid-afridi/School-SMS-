"use client";

import { ShieldCheck, BadgeCheck, User } from "lucide-react";

type RoleSelectorProps = {
  role: string;
  setRole: (role: string) => void;
};

const ROLES = [
  { id: "ADMIN", label: "Admin", icon: ShieldCheck },
  { id: "TEACHER", label: "Teacher", icon: BadgeCheck },
  { id: "STUDENT", label: "Student", icon: User },
] as const;

export default function RoleSelector({ role, setRole }: RoleSelectorProps) {
  return (
    <div className="mb-5 space-y-1.5">
      <span className="block text-xs font-medium text-slate-600">Role</span>
      <div
        role="radiogroup"
        aria-label="Account role"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1"
      >
        {ROLES.map((item) => {
          const Icon = item.icon;
          const active = role === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setRole(item.id)}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-colors ${
                active
                  ? "bg-white text-slate-900 shadow-2xs ring-1 ring-slate-200"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  active ? "text-sky-600" : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
