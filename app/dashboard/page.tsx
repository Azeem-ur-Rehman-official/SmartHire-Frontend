"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Download,
  Lock,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHero } from "@/components/PageHero";
import {
  ApplicationStatusBadge,
  JobStatusBadge,
  MatchScoreBadge,
} from "@/components/StatusBadge";
import { ApiError, recruiterApi } from "@/lib/api";
import type { RecruiterStats } from "@/lib/types";

export default function RecruiterDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<RecruiterStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    try {
      const res = await recruiterApi.getStats();
      setStats(res.stats);
      setError(null);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load recruiter analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user?.role === "RECRUITER") {
      const id = window.setTimeout(() => {
        void loadStats();
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [authLoading, user, loadStats]);

  if (!authLoading && (!user || user.role !== "RECRUITER")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
        <PageHero
          backHref="/"
          badge="Recruiter Workspace"
          title="Recruiter Analytics Restricted"
          subtitle="Please sign in with a Recruiter account to view hiring pipeline metrics and candidate insights."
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
                Recruiter sign-in required
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Only Recruiter accounts can access hiring funnel analytics and
                exportable reports.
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

  const maxScoreBucket = Math.max(
    1,
    ...(stats?.scoreDistribution.map((b) => b.count) ?? [1])
  );
  const maxMissingCount = Math.max(
    1,
    ...(stats?.topMissingSkills.map((s) => s.count) ?? [1])
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
      <PageHero
        maxWidthClass="max-w-[1400px]"
        backHref="/"
        badge="Recruiter Talent Intelligence"
        title={
          <>
            Recruiter{" "}
            <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
              Analytics Dashboard
            </span>
          </>
        }
        subtitle="Real-time hiring funnel velocity, AI match score distribution, and candidate skill-gap insights across your open roles."
        actions={
          <Link
            href="/"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20"
          >
            <Briefcase className="h-4 w-4 text-sky-300" aria-hidden="true" />
            Manage Job Postings
          </Link>
        }
        rightSlot={
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                Pipeline Health
              </p>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-200">
                LIVE DATA
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Open Jobs
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {loading || !stats ? "--" : stats.openJobs}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Avg Score
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-amber-300">
                  {loading || !stats ? "--" : `${stats.averageMatchScore}%`}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Shortlist
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-300">
                  {loading || !stats
                    ? "--"
                    : stats.statusBreakdown.SHORTLISTED}
                </p>
              </div>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#3B82F6] via-sky-400 to-[#F59E0B]" />
            </div>
          </div>
        }
      />

      <div className="relative z-10 mx-auto -mt-8 max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-sm"
          >
            {error}
          </div>
        )}

        {loading || !stats ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <div className="h-1 w-full bg-gradient-to-r from-[#1E40AF] to-[#3B82F6]" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Active Open Jobs
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1E40AF]">
                      <Briefcase className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-slate-900">
                    {stats.openJobs}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {stats.totalJobs} total ({stats.closedJobs} closed)
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <div className="h-1 w-full bg-gradient-to-r from-[#3B82F6] to-sky-400" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Total Applicants
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-[#3B82F6]">
                      <Users className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-slate-900">
                    {stats.totalApplications}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {stats.completedAiCount} AI scored • {stats.processingCount}{" "}
                    processing
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <div className="h-1 w-full bg-gradient-to-r from-[#F59E0B] to-amber-400" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Average Match Score
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                      <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-slate-900">
                    {stats.averageMatchScore}
                    <span className="text-base font-normal text-slate-500">
                      /100
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Across all completed AI screenings
                  </p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md shadow-slate-900/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                <div className="h-1 w-full bg-gradient-to-r from-emerald-600 to-emerald-400" />
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Shortlisted
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                      <CheckCircle2
                        className="h-4.5 w-4.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                  <p className="mt-3 font-mono text-3xl font-bold text-slate-900">
                    {stats.statusBreakdown.SHORTLISTED}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {stats.statusBreakdown.PENDING} pending review
                  </p>
                </div>
              </div>
            </div>

            {/* 12-Column Analytics Grid */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Match Score Distribution */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1E40AF]">
                    <BarChart3 className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h2 className="font-mono text-base font-bold text-slate-900">
                    AI Match Score Distribution
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {stats.scoreDistribution.map((bucket) => {
                    const pct = Math.round(
                      (bucket.count / maxScoreBucket) * 100
                    );
                    return (
                      <div key={bucket.range}>
                        <div className="flex items-center justify-between text-xs font-medium text-slate-700">
                          <span>{bucket.label}</span>
                          <span className="font-mono font-bold text-slate-900">
                            {bucket.count}
                          </span>
                        </div>
                        <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#1E40AF] to-[#3B82F6] transition-all duration-300"
                            style={{
                              width: `${
                                bucket.count > 0 ? Math.max(pct, 6) : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Pipeline Status Breakdown */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#1E40AF]">
                    <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <h2 className="font-mono text-base font-bold text-slate-900">
                    Pipeline Status
                  </h2>
                </div>

                <div className="mt-5 space-y-3">
                  {(
                    [
                      {
                        label: "Shortlisted",
                        count: stats.statusBreakdown.SHORTLISTED,
                        color: "bg-emerald-50 text-emerald-900 ring-emerald-200",
                      },
                      {
                        label: "Pending Review",
                        count: stats.statusBreakdown.PENDING,
                        color: "bg-blue-50 text-blue-900 ring-blue-200",
                      },
                      {
                        label: "On Hold",
                        count: stats.statusBreakdown.ON_HOLD,
                        color: "bg-amber-50 text-amber-900 ring-amber-200",
                      },
                      {
                        label: "Rejected",
                        count: stats.statusBreakdown.REJECTED,
                        color: "bg-rose-50 text-rose-900 ring-rose-200",
                      },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.label}
                      className={`flex items-center justify-between rounded-xl px-4 py-3 ring-1 ${item.color}`}
                    >
                      <span className="text-sm font-semibold">{item.label}</span>
                      <span className="font-mono text-lg font-bold">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Top Missing Skills */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm lg:col-span-4">
                <h2 className="font-mono text-base font-bold text-slate-900">
                  Most Common Skill Gaps
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Required skills most frequently missing across applicants.
                </p>

                {stats.topMissingSkills.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500">
                    No missing skill gaps recorded yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {stats.topMissingSkills.map((item) => {
                      const pct = Math.round(
                        (item.count / maxMissingCount) * 100
                      );
                      return (
                        <div key={item.skill}>
                          <div className="flex items-center justify-between text-xs font-medium text-slate-800">
                            <span>{item.skill}</span>
                            <span className="font-mono text-slate-600">
                              {item.count}
                            </span>
                          </div>
                          <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-amber-400"
                              style={{ width: `${Math.max(pct, 8)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* Jobs Performance Table */}
            <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-5">
                <h2 className="font-mono text-base font-bold text-slate-900">
                  Job Postings Overview
                </h2>
              </div>
              <div className="overflow-x-auto px-6 py-4">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                      <th className="pb-3 font-semibold">Role</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold">Applicants</th>
                      <th className="pb-3 font-semibold">Shortlisted</th>
                      <th className="pb-3 font-semibold">Avg Score</th>
                      <th className="pb-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {stats.jobsOverview.map((job) => (
                      <tr
                        key={job.id}
                        className="transition-colors hover:bg-blue-50/35"
                      >
                        <td className="py-3.5 font-semibold text-slate-900">
                          {job.title}
                        </td>
                        <td className="py-3.5">
                          <JobStatusBadge status={job.status} />
                        </td>
                        <td className="py-3.5 font-mono text-slate-700">
                          {job.applicantCount}
                        </td>
                        <td className="py-3.5 font-mono text-emerald-700">
                          {job.shortlistedCount}
                        </td>
                        <td className="py-3.5">
                          <MatchScoreBadge score={job.avgScore} />
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                void recruiterApi.downloadExport(job.id, "csv")
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                            >
                              <Download className="h-3 w-3" aria-hidden="true" />
                              CSV
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void recruiterApi.downloadExport(job.id, "pdf")
                              }
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                            >
                              <Download className="h-3 w-3" aria-hidden="true" />
                              PDF
                            </button>
                            <Link
                              href={`/jobs/${job.id}/applicants`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-3 py-1 text-xs font-semibold text-white shadow-xs transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
                            >
                              Ranked View
                              <ArrowUpRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent Applications */}
            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm">
              <h2 className="font-mono text-base font-bold text-slate-900">
                Recent Applications
              </h2>
              {stats.recentApplications.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No recent applications yet.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {stats.recentApplications.map((app) => (
                    <div
                      key={app.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {app.applicantName}{" "}
                          <span className="font-normal text-slate-500">
                            ({app.applicantEmail})
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">
                          Applied for {app.jobTitle} •{" "}
                          {new Date(app.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <MatchScoreBadge score={app.matchScore} />
                        <ApplicationStatusBadge status={app.status} />
                        <Link
                          href={`/jobs/${app.jobId}/applicants`}
                          className="cursor-pointer rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1E40AF] transition-colors hover:bg-blue-100"
                        >
                          Inspect
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
