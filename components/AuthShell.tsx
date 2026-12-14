import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Briefcase,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import type { ReactNode } from "react";

interface AuthShellProps {
  activeTab: "login" | "register";
  badge: string;
  headline: string;
  highlight: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({
  activeTab,
  badge,
  headline,
  highlight,
  description,
  children,
}: AuthShellProps) {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-4rem)] items-center overflow-hidden bg-[#070D1F] py-10 sm:py-14">
      {/* Full-bleed job & hiring themed backdrop */}
      <Image
        src="/images/auth-hiring-bg.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        aria-hidden="true"
        className="pointer-events-none object-cover object-center opacity-70"
      />

      {/* Directional contrast overlays so text & cards pop cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060C1D]/95 via-[#0B1736]/80 to-[#0B1736]/45"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060C1D]/90 via-transparent to-[#060C1D]/60 lg:via-transparent"
      />

      {/* Subtle architectural grid & ambient radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(to_right,rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:48px_48px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-[#3B82F6]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-[#F59E0B]/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Career & Hiring Showcase */}
          <div className="text-white lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
              {badge}
            </div>

            <h1 className="mt-5 font-mono text-3xl font-bold leading-[1.18] tracking-tight text-white sm:text-4xl lg:text-[2.6rem]">
              {headline}{" "}
              <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
                {highlight}
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200/90">
              {description}
            </p>

            {/* Glassmorphic Hiring Momentum Widget */}
            <div className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl shadow-slate-950/30 backdrop-blur-md sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] text-white shadow-sm">
                    <TrendingUp className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Career Match Intelligence
                    </p>
                    <p className="text-xs text-slate-300">
                      AI resume scoring &amp; role alignment
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  94% Role Match
                </span>
              </div>

              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>ATS &amp; Skill Alignment</span>
                  <span className="font-mono font-semibold text-amber-300">
                    Interview Ready
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-[94%] rounded-full bg-gradient-to-r from-[#3B82F6] via-sky-400 to-[#F59E0B]" />
                </div>
              </div>
            </div>

            {/* Dual Role Highlight Cards */}
            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/15 bg-slate-900/55 p-4 backdrop-blur-md transition-colors duration-200 hover:border-sky-400/40 hover:bg-slate-900/70">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400/15 text-[#F59E0B]">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-sm font-semibold text-white">
                  Get Hired Faster
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Upload PDF or DOCX once for instant match scores, gap analysis,
                  and tailored bullet rewrites.
                </p>
              </div>

              <div className="rounded-xl border border-white/15 bg-slate-900/55 p-4 backdrop-blur-md transition-colors duration-200 hover:border-sky-400/40 hover:bg-slate-900/70">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-400/15 text-sky-300">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-sm font-semibold text-white">
                  Hire Top Talent
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Rank applicants 0–100, generate interview guides, and export
                  structured hiring reports.
                </p>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Private Signed CVs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCheck2 className="h-4 w-4 text-sky-300" aria-hidden="true" />
                Instant Resume Feedback
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award className="h-4 w-4 text-[#F59E0B]" aria-hidden="true" />
                Role-Specific Interview Prep
              </span>
            </div>
          </div>

          {/* Right Elevated Auth Form Card */}
          <div className="lg:col-span-6">
            <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/60 bg-white/95 shadow-2xl shadow-slate-950/50 backdrop-blur-2xl">
              {/* Top Accent Bar */}
              <div
                aria-hidden="true"
                className="h-1.5 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
              />

              <div className="p-6 sm:p-8">
                {/* Segmented Auth Mode Switcher */}
                <div
                  className="mb-6 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100/80 p-1"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <Link
                    href="/login"
                    role="tab"
                    aria-selected={activeTab === "login"}
                    className={`cursor-pointer rounded-lg py-2 text-center text-sm font-semibold transition-all duration-200 ${
                      activeTab === "login"
                        ? "bg-white text-[#1E40AF] shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    role="tab"
                    aria-selected={activeTab === "register"}
                    className={`cursor-pointer rounded-lg py-2 text-center text-sm font-semibold transition-all duration-200 ${
                      activeTab === "register"
                        ? "bg-white text-[#1E40AF] shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Create Account
                  </Link>
                </div>

                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
