"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RoleSelector from "./RoleSelector";
import toast from "react-hot-toast";
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useRegisterMutation } from "@/redux/features/auth/authApi";
import type { RegisterRequest, User } from "@/redux/features/auth/authTypes";

export default function RegisterForm() {
  const router = useRouter();
  const [register, { isLoading }] = useRegisterMutation();
  const [showPassword, setShowPassword] = useState(false);

  const [user, setUser] = useState<
    Omit<RegisterRequest, "role"> & { role: string }
  >({
    name: "",
    email: "",
    password: "",
    role: "ADMIN",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await register({
        ...user,
        name: (user.name ?? "").trim(),
        email: user.email.trim(),
        role: user.role as User["role"],
      }).unwrap();
      toast.success("Account created");
      router.push("/dashboard");
    } catch (err: unknown) {
      const message =
        (err as { data?: { message?: string } })?.data?.message ??
        "Registration failed";
      toast.error(message);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-xs font-bold tracking-tight text-white">
          SMS
        </span>
        <span className="text-base font-semibold tracking-tight text-slate-900">
          School SMS
        </span>
      </div>

      <h1 className="mb-5 text-2xl font-semibold tracking-tight text-slate-900">
        Create account
      </h1>

      <RoleSelector
        role={user.role}
        setRole={(role: string) => setUser((prev) => ({ ...prev, role }))}
      />

      {/* method="post" keeps credentials out of the URL if JS hasn't loaded */}
      <form method="post" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="reg-name"
            className="block text-xs font-medium text-slate-600"
          >
            Full name
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-name"
              name="name"
              value={user.name}
              onChange={handleChange}
              type="text"
              placeholder="Principal or staff name"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
              required
              autoComplete="name"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-email"
            className="block text-xs font-medium text-slate-600"
          >
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-email"
              type="email"
              value={user.email}
              name="email"
              onChange={handleChange}
              placeholder="admin@school.edu"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-password"
            className="block text-xs font-medium text-slate-600"
          >
            Password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="reg-password"
              value={user.password}
              name="password"
              onChange={handleChange}
              type={showPassword ? "text" : "password"}
              placeholder="Minimum 6 characters"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
              required
              autoComplete="new-password"
            />
            <button
              type="button"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <button
          disabled={isLoading}
          type="submit"
          className="mt-1 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-medium text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span>{isLoading ? "Creating account…" : "Create account"}</span>
          {!isLoading && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-sky-600 hover:text-sky-700 hover:underline"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
}
