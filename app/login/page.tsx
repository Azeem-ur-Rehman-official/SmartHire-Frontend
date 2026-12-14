"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { AuthShell } from "@/components/AuthShell";
import { useAuth } from "@/components/AuthProvider";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const { user, loading: authLoading, login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      await login(email, password);
      router.push("/");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to sign in. Check your credentials and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("Password123!");
    setError(null);
  };

  return (
    <AuthShell
      activeTab="login"
      badge="AI-Powered Career & Hiring Platform"
      headline="Screen smarter, get hired"
      highlight="with precision."
      description="SmartHire connects ambitious candidates and hiring teams with instant Gemini resume scoring, gap coaching, and role-specific interview preparation."
    >
      <div>
        <h2 className="font-mono text-2xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign in to access your job board, applications, and AI screening
          workspace.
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
            <label
              htmlFor="login-email"
              className="block text-sm font-medium text-slate-800"
            >
              Email address
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-medium text-slate-800"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
            label="Signing into your SmartHire workspace..."
            detail="Verifying credentials and loading your personalized board"
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4 py-3 text-sm font-semibold text-white shadow-md shadow-blue-900/20 transition-all duration-200 hover:from-[#1E3A8A] hover:to-[#1D4ED8] hover:shadow-lg hover:shadow-blue-900/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              <>
                Sign In to Workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200/90 bg-slate-50/80 p-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
            <ShieldCheck
              className="h-4 w-4 text-[#1E40AF]"
              aria-hidden="true"
            />
            Quick Demo Access
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => fillDemo("recruiter@smarthire.dev")}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs shadow-xs transition-all duration-200 hover:border-blue-300 hover:bg-blue-50/60 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
            >
              <span className="block font-semibold text-slate-900">
                Recruiter Demo
              </span>
              <span className="font-mono text-[11px] text-slate-600">
                recruiter@smarthire.dev
              </span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo("applicant@smarthire.dev")}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-xs shadow-xs transition-all duration-200 hover:border-amber-300 hover:bg-amber-50/60 focus-visible:outline-2 focus-visible:outline-[#1E40AF]"
            >
              <span className="block font-semibold text-slate-900">
                Applicant Demo
              </span>
              <span className="font-mono text-[11px] text-slate-600">
                applicant@smarthire.dev
              </span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to SmartHire?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#1E40AF] transition-colors hover:text-blue-900 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
