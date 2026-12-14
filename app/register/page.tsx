"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  User,
  UserCheck,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { AuthShell } from "@/components/AuthShell";
import { useAuth } from "@/components/AuthProvider";
import { ApiError } from "@/lib/api";
import type { UserRole } from "@/lib/types";

export default function RegisterPage() {
  const { user, loading: authLoading, register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<UserRole>("APPLICANT");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace("/");
    }
  }, [authLoading, user, router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register({ name, email, password, role });
      router.push("/");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to create account. Please verify your details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      activeTab="register"
      badge="Launch Your Next Career Move"
      headline="Your next great job"
      highlight="starts right here."
      description="Create your free SmartHire profile to unlock AI resume coaching, discover tailored roles, or build high-precision hiring pipelines."
    >
      <div>
        <h2 className="font-mono text-2xl font-bold tracking-tight text-slate-900">
          Create your account
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Choose your workspace role to start applying or hiring with AI resume
          intelligence.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <span className="block text-sm font-medium text-slate-800">
              Account Role
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("APPLICANT")}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#1E40AF] ${
                  role === "APPLICANT"
                    ? "border-[#1E40AF] bg-blue-50/90 text-[#1E40AF] ring-1 ring-[#1E40AF] shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    role === "APPLICANT"
                      ? "bg-[#1E40AF] text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <UserCheck className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-sm font-semibold">Applicant</span>
                  <span className="block text-xs opacity-80">
                    Apply &amp; get AI score
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("RECRUITER")}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#1E40AF] ${
                  role === "RECRUITER"
                    ? "border-[#1E40AF] bg-blue-50/90 text-[#1E40AF] ring-1 ring-[#1E40AF] shadow-xs"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                    role === "RECRUITER"
                      ? "bg-[#1E40AF] text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Briefcase className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-sm font-semibold">Recruiter</span>
                  <span className="block text-xs opacity-80">
                    Post jobs &amp; rank CVs
                  </span>
                </div>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-slate-800"
            >
              Full Name
            </label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-slate-800"
            >
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-slate-800"
            >
              Password (min 8 characters)
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <ActionLoadingBar
            active={submitting}
            label="Creating your SmartHire account..."
            detail={`Setting up your ${role === "RECRUITER" ? "Recruiter" : "Applicant"} workspace`}
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-900/20 transition-all duration-200 hover:from-[#1E3A8A] hover:to-[#1D4ED8] hover:shadow-lg hover:shadow-blue-900/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating account...
              </>
            ) : (
              <>
                Create Free Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#1E40AF] transition-colors hover:text-blue-900 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
