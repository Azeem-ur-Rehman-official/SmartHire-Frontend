"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  FileCheck2,
  FileText,
  Lock,
  Sparkles,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHero } from "@/components/PageHero";
import { ResumeFeedbackPanel } from "@/components/ResumeFeedbackPanel";
import {
  ApplicationStatusBadge,
  JobStatusBadge,
  MatchScoreBadge,
  ProcessingStateBadge,
} from "@/components/StatusBadge";
import { ApiError, applicationsApi } from "@/lib/api";
import type { Application } from "@/lib/types";

export default function MyApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedApplicationId, setSelectedApplicationId] = useState<
    string | null
  >(null);

  const loadApplications = useCallback(async () => {
    try {
      const res = await applicationsApi.my();
      setApplications(res.applications);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load your applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user?.role === "APPLICANT") {
      const id = window.setTimeout(() => {
        void loadApplications();
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [authLoading, user, loadApplications]);

  const hasProcessing = applications.some(
    (app) => app.processingState === "PROCESSING"
  );

  useEffect(() => {
    if (!hasProcessing) return;
    const interval = setInterval(() => {
      void loadApplications();
    }, 3000);
    return () => clearInterval(interval);
  }, [hasProcessing, loadApplications]);

  useEffect(() => {
    if (!selectedApplicationId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedApplicationId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedApplicationId]);

  const selectedApplication = useMemo(
    () =>
      applications.find((app) => app.id === selectedApplicationId) ?? null,
    [applications, selectedApplicationId]
  );

  const stats = useMemo(() => {
    const total = applications.length;
    const shortlisted = applications.filter(
      (a) => a.status === "SHORTLISTED"
    ).length;
    const scored = applications.filter((a) => a.matchScore !== null);
    const avgScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((sum, a) => sum + (a.matchScore ?? 0), 0) /
              scored.length
          )
        : null;
    return { total, shortlisted, avgScore };
  }, [applications]);

  if (!authLoading && (!user || user.role !== "APPLICANT")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
        <PageHero
          backHref="/"
          badge="Candidate Portal"
          title="Applicant Access Required"
          subtitle="Sign in with an Applicant account to track your submitted resumes, match scores, and AI coaching."
        />
        <div className="relative z-10 mx-auto -mt-8 max-w-xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
            />
            <div className="p-8 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E40AF]">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-mono text-xl font-bold text-slate-900">
                Sign in to view your applications
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Only Applicant accounts can access personal resume feedback and
                application history.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
              >
                Sign In
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
      <PageHero
        backHref="/"
        badge="Candidate Application Tracker"
        title={
          <>
            My{" "}
            <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
              Applications
            </span>
          </>
        }
        subtitle="Click any application card to inspect your full AI match score breakdown, missing skills, and tailored resume bullet rewrites."
        actions={
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <Briefcase className="h-4 w-4 text-sky-300" aria-hidden="true" />
            Explore More Roles
          </Link>
        }
        rightSlot={
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Application Snapshot
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Applied
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {loading ? "--" : stats.total}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Shortlist
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {loading ? "--" : stats.shortlisted}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3 text-center">
                <div className="flex items-center justify-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Avg Score
                </div>
                <p className="mt-1 font-mono text-2xl font-bold text-white">
                  {loading || stats.avgScore === null ? "--" : stats.avgScore}
                </p>
              </div>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#3B82F6] via-sky-400 to-[#F59E0B]" />
            </div>
          </div>
        }
      />

      <div className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-sm"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm"
              />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
            />
            <div className="p-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E40AF]">
                <FileCheck2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-mono text-lg font-bold text-slate-900">
                No applications yet
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Browse open jobs on the main board and upload your CV to get
                instant AI feedback.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
              >
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                Explore Open Roles
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {applications.map((app) => (
              <article
                key={app.id}
                onClick={() => setSelectedApplicationId(app.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedApplicationId(app.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-md shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-950/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                />

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {app.job && <JobStatusBadge status={app.job.status} />}
                      <ApplicationStatusBadge status={app.status} />
                    </div>
                    <MatchScoreBadge score={app.matchScore} />
                  </div>

                  <h2 className="mt-3.5 font-mono text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-[#1E40AF]">
                    {app.job?.title ?? "Job Posting"}
                  </h2>

                  <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Applied {new Date(app.createdAt).toLocaleDateString()}
                  </p>

                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {app.processingState === "PROCESSING"
                      ? "AI screening is currently analyzing your resume against this role..."
                      : app.matchSummary ||
                        "Click to view detailed resume analysis and feedback."}
                  </p>

                  {app.job?.requiredSkills &&
                    app.job.requiredSkills.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {app.job.requiredSkills.slice(0, 4).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-0.5 text-xs font-medium text-[#1E40AF]"
                          >
                            {skill}
                          </span>
                        ))}
                        {app.job.requiredSkills.length > 4 && (
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                            +{app.job.requiredSkills.length - 4} more
                          </span>
                        )}
                      </div>
                    )}
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <div className="flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                    <FileText
                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <span className="truncate font-mono">
                      {app.originalFileName}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#1E40AF]">
                    {app.processingState === "PROCESSING" ? (
                      <ProcessingStateBadge state={app.processingState} />
                    ) : (
                      <>
                        <span>View Details</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Specific Application Detail Drawer */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="app-detail-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedApplicationId(null);
            }
          }}
        >
          <div className="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl">
            <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur-md">
              <div
                aria-hidden="true"
                className="h-1.5 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
              />
              <div className="flex items-start justify-between gap-4 px-6 py-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedApplication.job && (
                      <JobStatusBadge status={selectedApplication.job.status} />
                    )}
                    {selectedApplication.job?.minExperienceYears !==
                      undefined && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                        <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                        {selectedApplication.job.minExperienceYears}+ yrs exp
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      Applied{" "}
                      {new Date(
                        selectedApplication.createdAt
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <h2
                    id="app-detail-title"
                    className="mt-2 font-mono text-xl font-bold text-slate-900"
                  >
                    {selectedApplication.job?.title ?? "Application Details"}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedApplicationId(null)}
                  className="cursor-pointer rounded-xl p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Close application details"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-6 px-6 py-6">
              {selectedApplication.job?.description && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Role Overview
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {selectedApplication.job.description}
                  </p>
                </div>
              )}

              {selectedApplication.job?.requiredSkills &&
                selectedApplication.job.requiredSkills.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Required Skills
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedApplication.job.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1E40AF] ring-1 ring-blue-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

              <div className="border-t border-slate-200 pt-5">
                <h3 className="mb-3 font-mono text-base font-bold text-slate-900">
                  AI Screening &amp; Resume Feedback
                </h3>
                <ResumeFeedbackPanel
                  application={selectedApplication}
                  onUpdated={(updated) =>
                    setApplications((prev) =>
                      prev.map((item) =>
                        item.id === updated.id
                          ? { ...item, ...updated }
                          : item
                      )
                    )
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
