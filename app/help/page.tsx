"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  HelpCircle,
  Lock,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { PageHero } from "@/components/PageHero";

interface FaqItem {
  question: string;
  answer: string;
  category: "Applicants" | "Recruiters" | "Security & AI";
}

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Security & AI",
    question: "How does SmartHire calculate the 0–100 AI match score?",
    answer:
      "When an applicant uploads a PDF or DOCX resume, SmartHire extracts the resume text, parses structured experience and skills, and compares them against the job's description, required skills, and minimum experience years to produce a 0–100 match score, summary, strengths, and missing-skill breakdown.",
  },
  {
    category: "Applicants",
    question: "What resume file formats are supported?",
    answer:
      "You can upload PDF or DOCX resumes directly inside any open job card on the Job Board. Your CV is parsed automatically and remains attached to your application.",
  },
  {
    category: "Security & AI",
    question: "Are uploaded resumes private and secure?",
    answer:
      "Yes. Resumes are stored in private storage and are only viewable by the role's recruiter through short-lived signed URLs rather than public file links.",
  },
  {
    category: "Applicants",
    question: "Why don't Applicants see closed jobs on the Job Board?",
    answer:
      "Closed jobs are automatically excluded for Applicants so you only spend time browsing and applying to active, open opportunities. Recruiters can still view, reopen, or export reports for their own closed roles.",
  },
  {
    category: "Recruiters",
    question: "How do Recruiters generate tailored interview guides?",
    answer:
      "Open the Ranked Applicants view for any of your job postings and click 'Generate Interview Questions' on a scored candidate card. SmartHire creates structured Technical Deep-Dive, Behavioral & Ownership, and Gap Probing questions that you can copy with one click.",
  },
  {
    category: "Recruiters",
    question: "What happens if an application is still processing or fails AI screening?",
    answer:
      "Applications in PROCESSING state refresh automatically every few seconds until scoring finishes. If an AI run fails, recruiters will see a 'Retry AI' button directly on the candidate card.",
  },
  {
    category: "Applicants",
    question: "Can I test SmartHire quickly with demo accounts?",
    answer:
      "Yes. On the Sign In page, use the Quick Demo Access buttons to sign in immediately as a Recruiter (recruiter@smarthire.dev) or an Applicant (applicant@smarthire.dev).",
  },
];

export default function HelpPage() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
      <PageHero
        backHref="/"
        badge="Help Center & Documentation"
        title={
          <>
            How{" "}
            <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
              SmartHire
            </span>{" "}
            Works
          </>
        }
        subtitle="Everything you need to know about applying with AI resume feedback, screening and ranking candidates, and securing private CV workflows."
        actions={
          <>
            <Link
              href="/"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
            >
              <Briefcase className="h-4 w-4" aria-hidden="true" />
              Browse Job Board
            </Link>
            <Link
              href="/login"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4.5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              Try Demo Accounts
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </>
        }
        rightSlot={
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] text-white">
                <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Platform Quick Reference
                </p>
                <p className="text-xs text-slate-300">
                  Workflows for candidates &amp; hiring teams
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
                  PDF &amp; DOCX
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  Instant resume parsing &amp; gap tips
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Signed URLs
                </p>
                <p className="mt-1 text-[11px] text-slate-300">
                  Private time-limited CV access
                </p>
              </div>
            </div>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#3B82F6] via-sky-400 to-[#F59E0B]" />
            </div>
          </div>
        }
      />

      <div className="relative z-10 mx-auto -mt-8 max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {/* Role Quick-Start Guides */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Applicants Guide */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-[#1E40AF] to-[#3B82F6]"
            />
            <div className="p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1E40AF]">
                  <UserCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-mono text-lg font-bold text-slate-900">
                    For Job Seekers (Applicants)
                  </h2>
                  <p className="text-xs text-slate-600">
                    Get scored, improve your CV, and track every application
                  </p>
                </div>
              </div>

              <ol className="mt-5 space-y-3.5">
                {[
                  {
                    title: "Sign in or register as an Applicant",
                    desc: "Create a free Applicant account or use the Applicant demo account on the Sign In page.",
                  },
                  {
                    title: "Browse active open roles",
                    desc: "Search by keyword or experience on the Job Board. Closed roles are automatically filtered out for you.",
                  },
                  {
                    title: "Upload your PDF or DOCX resume",
                    desc: "Click View & Apply on any role to upload your CV and receive a 0–100 match score, missing skills, and bullet rewrites.",
                  },
                  {
                    title: "Track status on My Applications",
                    desc: "Visit My Applications anytime to review AI feedback and see when a recruiter shortlists your profile.",
                  },
                ].map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 font-mono text-xs font-bold text-[#1E40AF] ring-1 ring-blue-200">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  href="/applications"
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:underline"
                >
                  Go to My Applications
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>

          {/* Recruiters Guide */}
          <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-[#F59E0B] to-amber-400"
            />
            <div className="p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Briefcase className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-mono text-lg font-bold text-slate-900">
                    For Hiring Teams (Recruiters)
                  </h2>
                  <p className="text-xs text-slate-600">
                    Publish roles, rank candidates, and prepare interviews faster
                  </p>
                </div>
              </div>

              <ol className="mt-5 space-y-3.5">
                {[
                  {
                    title: "Post & manage your own roles",
                    desc: "Your Job Board displays only the jobs you created. Create, edit, close/reopen, or delete listings directly.",
                  },
                  {
                    title: "Screen AI-ranked applicants",
                    desc: "Click Applicants on any job card to filter candidates by minimum match score, skills, experience, or pipeline status.",
                  },
                  {
                    title: "Generate tailored interview guides",
                    desc: "Click Generate Interview Questions on any scored candidate for technical, behavioral, and gap-probing prompts.",
                  },
                  {
                    title: "Review analytics & export reports",
                    desc: "Open the Recruiter Dashboard for score distributions, common skill gaps, and one-click CSV or PDF exports.",
                  },
                ].map((step, index) => (
                  <li key={step.title} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-50 font-mono text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        {step.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="mt-6 border-t border-slate-100 pt-4">
                <Link
                  href="/dashboard"
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:underline"
                >
                  Open Recruiter Dashboard
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* Core Capabilities Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Sparkles,
              title: "AI Resume Scoring",
              desc: "0–100 role alignment with clear strengths & gap analysis.",
              tone: "bg-blue-50 text-[#1E40AF]",
            },
            {
              icon: MessageSquarePlus,
              title: "Interview Prep Guides",
              desc: "Role- and candidate-specific questions ready to copy.",
              tone: "bg-amber-50 text-amber-700",
            },
            {
              icon: BarChart3,
              title: "Pipeline Analytics",
              desc: "Track shortlisted ratios, score buckets, and CSV/PDF exports.",
              tone: "bg-emerald-50 text-emerald-700",
            },
            {
              icon: Lock,
              title: "Private CV Storage",
              desc: "Short-lived signed URLs protect every uploaded resume.",
              tone: "bg-slate-100 text-slate-700",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${item.tone}`}
                >
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <h3 className="mt-3 font-mono text-sm font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Interactive FAQ Accordion */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1E40AF]">
                <HelpCircle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-mono text-lg font-bold text-slate-900">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs text-slate-600">
                  Common questions about scoring, roles, and account permissions
                </p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenFaqIndex((prev) => (prev === idx ? null : idx))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E40AF]"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1E40AF]">
                        {item.category}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {item.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180 text-[#1E40AF]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="bg-slate-50/50 px-6 pb-5 pt-1 text-sm leading-relaxed text-slate-600">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom Get Started Banner */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-[#070D1F] via-[#0F1E47] to-[#1E40AF] p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Ready to start?
              </div>
              <h2 className="mt-1.5 font-mono text-xl font-bold text-white sm:text-2xl">
                Jump into the SmartHire Workspace
              </h2>
              <p className="mt-1 text-sm text-slate-200/90">
                Browse open positions, upload a resume for instant AI scoring,
                or post a new role for your team.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1E40AF] shadow-sm transition-colors hover:bg-blue-50"
              >
                <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                Open Job Board
              </Link>
              <Link
                href="/register"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
              >
                Create Account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
