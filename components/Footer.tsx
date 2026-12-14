import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#070D1F] text-slate-300">
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#3B82F6]/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/4 h-48 w-72 rounded-full bg-[#1E40AF]/20 blur-3xl"
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 px-4 py-8 text-xs sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2 font-medium text-white">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] ring-1 ring-white/20">
              <Sparkles
                className="h-3.5 w-3.5 text-amber-300"
                aria-hidden="true"
              />
            </span>
            <span className="font-mono text-sm font-bold tracking-tight text-white">
              Smart
              <span className="bg-gradient-to-r from-sky-300 to-amber-300 bg-clip-text text-transparent">
                Hire
              </span>
            </span>
            <span className="text-slate-400">
              — AI Resume Screening &amp; Interview Preparation
            </span>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300"
        >
          <Link
            href="/"
            className="cursor-pointer transition-colors hover:text-white"
          >
            Job Board
          </Link>
          <Link
            href="/help"
            className="cursor-pointer transition-colors hover:text-white"
          >
            Help &amp; FAQ
          </Link>
          <Link
            href="/login"
            className="cursor-pointer transition-colors hover:text-white"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="cursor-pointer transition-colors hover:text-white"
          >
            Create Account
          </Link>
        </nav>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300 backdrop-blur-md">
          <ShieldCheck
            className="h-4 w-4 shrink-0 text-emerald-400"
            aria-hidden="true"
          />
          <span>Private CV storage with short-lived signed URLs</span>
        </div>
      </div>
    </footer>
  );
}
