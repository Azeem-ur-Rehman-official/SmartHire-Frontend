"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  Loader2,
  Lock,
  MessageSquarePlus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { useAuth } from "@/components/AuthProvider";
import { PageHero } from "@/components/PageHero";
import {
  ApplicationStatusBadge,
  JobStatusBadge,
  MatchScoreBadge,
  ProcessingStateBadge,
} from "@/components/StatusBadge";
import { ApiError, applicationsApi, recruiterApi } from "@/lib/api";
import type { Application, ApplicationStatus, Job } from "@/lib/types";

function RankedApplicantsContent() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;
  const { user, loading: authLoading } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [minScore, setMinScore] = useState("");
  const [skills, setSkills] = useState("");
  const [maxExperience, setMaxExperience] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [busyId, setBusyId] = useState<string | null>(null);
  const [pendingDecision, setPendingDecision] = useState<{
    id: string;
    status: Extract<ApplicationStatus, "SHORTLISTED" | "ON_HOLD" | "REJECTED">;
  } | null>(null);
  const [exporting, setExporting] = useState<"csv" | "pdf" | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await recruiterApi.getApplicants(jobId, {
        minScore: minScore || undefined,
        skills: skills.trim() || undefined,
        maxExperience: maxExperience || undefined,
        status: statusFilter,
      });
      setJob(res.job);
      setApplicants(res.applicants);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load ranked applicants."
      );
    } finally {
      setLoading(false);
    }
  }, [jobId, minScore, skills, maxExperience, statusFilter]);

  useEffect(() => {
    if (!authLoading && user?.role === "RECRUITER") {
      const t = setTimeout(() => {
        void loadApplicants();
      }, 180);
      return () => clearTimeout(t);
    }
  }, [authLoading, user, loadApplicants]);

  const hasProcessing = applicants.some(
    (app) => app.processingState === "PROCESSING"
  );

  useEffect(() => {
    if (!hasProcessing) return;
    const interval = setInterval(() => {
      void loadApplicants();
    }, 3000);
    return () => clearInterval(interval);
  }, [hasProcessing, loadApplicants]);

  const candidateStats = useMemo(() => {
    const scored = applicants.filter((a) => a.matchScore !== null);
    const avgScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((sum, a) => sum + (a.matchScore ?? 0), 0) /
              scored.length
          )
        : null;
    const shortlisted = applicants.filter(
      (a) => a.status === "SHORTLISTED"
    ).length;
    return { total: applicants.length, avgScore, shortlisted };
  }, [applicants]);

  const handleCopyInterviewGuide = async (app: Application) => {
    if (!app.interviewQuestions) return;
    const sections = [
      { label: "TECHNICAL", items: app.interviewQuestions.technical },
      { label: "BEHAVIORAL", items: app.interviewQuestions.behavioral },
      { label: "GAP PROBING", items: app.interviewQuestions.gapProbing },
    ];
    const formatted = sections
      .map(
        (sec) =>
          `=== ${sec.label} ===\n` +
          sec.items
            .map(
              (q, i) =>
                `${i + 1}. [${q.focusArea}] ${q.question}\n   Look for: ${q.expectedSignals}`
            )
            .join("\n")
      )
      .join("\n\n");

    await navigator.clipboard.writeText(formatted);
    setCopiedId(app.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  const handleOpenCv = async (applicationId: string) => {
    setBusyId(`cv-${applicationId}`);
    try {
      const res = await recruiterApi.getResumeSignedUrl(applicationId);
      window.open(res.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : "Could not generate signed URL for resume."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (
    applicationId: string,
    status: Extract<ApplicationStatus, "SHORTLISTED" | "ON_HOLD" | "REJECTED">
  ) => {
    setBusyId(`status-${applicationId}`);
    setPendingDecision({ id: applicationId, status });
    try {
      const res = await recruiterApi.updateStatus(applicationId, status);
      setApplicants((prev) =>
        prev.map((a) =>
          a.id === applicationId ? { ...a, status: res.application.status } : a
        )
      );
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : "Failed to update candidate status."
      );
    } finally {
      setBusyId(null);
      setPendingDecision(null);
    }
  };

  const handleGenerateQuestions = async (applicationId: string) => {
    setBusyId(`iq-${applicationId}`);
    try {
      const res = await recruiterApi.generateInterviewQuestions(applicationId);
      setApplicants((prev) =>
        prev.map((a) =>
          a.id === applicationId
            ? { ...a, interviewQuestions: res.interviewQuestions }
            : a
        )
      );
    } catch (err) {
      alert(
        err instanceof ApiError
          ? err.message
          : "Failed to generate interview questions."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRetryAi = async (applicationId: string) => {
    setBusyId(`retry-${applicationId}`);
    try {
      await applicationsApi.retryAi(applicationId);
      await loadApplicants();
    } catch (err) {
      alert(
        err instanceof ApiError ? err.message : "Failed to re-run AI screening."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async (format: "csv" | "pdf") => {
    setExporting(format);
    try {
      await recruiterApi.downloadExport(jobId, format, {
        minScore: minScore || undefined,
        skills: skills.trim() || undefined,
        maxExperience: maxExperience || undefined,
        status: statusFilter,
      });
    } catch (err) {
      alert(
        err instanceof ApiError ? err.message : `Failed to export ${format}.`
      );
    } finally {
      setExporting(null);
    }
  };

  const resetFilters = () => {
    setMinScore("");
    setSkills("");
    setMaxExperience("");
    setStatusFilter("ALL");
  };

  if (!authLoading && (!user || user.role !== "RECRUITER")) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
        <PageHero
          backHref="/"
          badge="Recruiter Workspace"
          title="Recruiter Access Required"
          subtitle="Sign in with a Recruiter account to view ranked applicants and interview guides."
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
                Only Recruiter accounts can review ranked CVs and candidate
                evaluations.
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
        badgeSlot={
          job ? (
            <>
              <JobStatusBadge status={job.status} />
              <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-medium text-sky-200 backdrop-blur-md">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Min {job.minExperienceYears}+ yrs
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200 backdrop-blur-md">
              <Sparkles
                className="h-3.5 w-3.5 text-[#F59E0B]"
                aria-hidden="true"
              />
              AI Candidate Ranking
            </span>
          )
        }
        title={
          job ? (
            <>
              {job.title} —{" "}
              <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
                Ranked Applicants
              </span>
            </>
          ) : (
            "Ranked Applicants"
          )
        }
        subtitle={
          job && job.requiredSkills.length > 0 ? (
            <span className="mt-2 flex flex-wrap gap-1.5">
              {job.requiredSkills.map((s) => (
                <span
                  key={s}
                  className="rounded-lg border border-sky-400/25 bg-sky-400/10 px-2.5 py-0.5 text-xs font-medium text-sky-100"
                >
                  {s}
                </span>
              ))}
            </span>
          ) : (
            "Review AI-scored resumes, inspect skill alignment, and generate tailored interview guides."
          )
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => handleExport("csv")}
              disabled={exporting !== null}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/20 disabled:opacity-60"
            >
              <FileSpreadsheet
                className="h-4 w-4 text-emerald-300"
                aria-hidden="true"
              />
              {exporting === "csv" ? "Exporting CSV..." : "Export CSV"}
            </button>

            <button
              type="button"
              onClick={() => handleExport("pdf")}
              disabled={exporting !== null}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8] disabled:opacity-60"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {exporting === "pdf" ? "Generating PDF..." : "Export PDF Report"}
            </button>
          </>
        }
        rightSlot={
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur-md">
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
              Candidate Funnel Pulse
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Matches
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {loading ? "--" : candidateStats.total}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Avg Score
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-amber-300">
                  {loading || candidateStats.avgScore === null
                    ? "--"
                    : `${candidateStats.avgScore}%`}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Shortlist
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-emerald-300">
                  {loading ? "--" : candidateStats.shortlisted}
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
        {/* Candidate Filter Bar */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-xl shadow-slate-900/5 backdrop-blur-xl">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
          />
          <div className="p-5 sm:p-6">
            <div className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Filter className="h-3.5 w-3.5 text-[#1E40AF]" aria-hidden="true" />
              Filter &amp; Screen Candidates
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <label
                  htmlFor="min-score-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Min Match Score (0–100)
                </label>
                <input
                  id="min-score-input"
                  type="number"
                  min={0}
                  max={100}
                  value={minScore}
                  onChange={(e) => setMinScore(e.target.value)}
                  placeholder="e.g., 70"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition-all focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="cand-skills-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Candidate Skills
                </label>
                <input
                  id="cand-skills-input"
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g., React, Prisma"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition-all focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="cand-exp-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Max Experience (yrs)
                </label>
                <input
                  id="cand-exp-input"
                  type="number"
                  min={0}
                  max={50}
                  value={maxExperience}
                  onChange={(e) => setMaxExperience(e.target.value)}
                  placeholder="Any"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition-all focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                />
              </div>

              <div>
                <label
                  htmlFor="cand-status-select"
                  className="block text-xs font-medium text-slate-700"
                >
                  Pipeline Status
                </label>
                <select
                  id="cand-status-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition-all focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                >
                  <option value="ALL">All Candidates</option>
                  <option value="PENDING">Pending</option>
                  <option value="SHORTLISTED">Shortlisted</option>
                  <option value="ON_HOLD">On Hold</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        <ActionLoadingBar
          active={exporting !== null}
          className="mt-5"
          label={
            exporting === "pdf"
              ? "Generating PDF candidate report..."
              : "Preparing CSV candidate export..."
          }
          detail="Compiling filtered match scores and screening summaries"
        />

        {/* Ranked Candidates List */}
        <div className="mt-6 space-y-5">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white shadow-sm"
              />
            ))
          ) : applicants.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E40AF]">
                <UserCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 font-mono text-lg font-bold text-slate-900">
                No candidates match your filters
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Adjust the score threshold or wait for applicants to submit CVs.
              </p>
            </div>
          ) : (
            applicants.map((app, index) => {
              const yearsExp = app.parsedData?.yearsOfExperience;
              const parsedSkills = app.parsedData?.skills ?? [];

              return (
                <article
                  key={app.id}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />

                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0F172A] to-[#1E40AF] font-mono text-sm font-bold text-white shadow-xs">
                        #{index + 1}
                      </span>
                      <div>
                        <h2 className="font-mono text-lg font-bold text-slate-900">
                          {app.applicant?.name ??
                            app.parsedData?.candidateName ??
                            "Candidate"}
                        </h2>
                        <p className="text-xs text-slate-600">
                          {app.applicant?.email}
                          {yearsExp !== undefined
                            ? ` • ${yearsExp} yrs experience`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <MatchScoreBadge score={app.matchScore} />
                      <ProcessingStateBadge state={app.processingState} />
                      <ApplicationStatusBadge status={app.status} />
                    </div>
                  </div>

                  {/* Action Bar */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenCv(app.id)}
                        disabled={busyId === `cv-${app.id}`}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                      >
                        <FileText
                          className="h-3.5 w-3.5 text-[#1E40AF]"
                          aria-hidden="true"
                        />
                        {busyId === `cv-${app.id}`
                          ? "Generating Signed URL..."
                          : `View CV (${app.originalFileName})`}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleGenerateQuestions(app.id)}
                        disabled={
                          busyId === `iq-${app.id}` ||
                          app.processingState !== "COMPLETED"
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 shadow-xs transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {busyId === `iq-${app.id}` ? (
                          <Loader2
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <MessageSquarePlus
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        )}
                        {app.interviewQuestions
                          ? "Regenerate Interview Questions"
                          : "Generate Interview Questions"}
                      </button>

                      {app.processingState === "FAILED" && (
                        <button
                          type="button"
                          onClick={() => handleRetryAi(app.id)}
                          disabled={busyId === `retry-${app.id}`}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                        >
                          <RefreshCw
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Retry AI
                        </button>
                      )}
                    </div>

                    {/* Status Controls */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-xs font-semibold text-slate-500">
                        Decision:
                      </span>
                      {(
                        [
                          {
                            value: "SHORTLISTED",
                            label: "Shortlist",
                            activeClass:
                              "bg-emerald-600 text-white border-emerald-600 shadow-xs",
                          },
                          {
                            value: "ON_HOLD",
                            label: "Hold",
                            activeClass:
                              "bg-amber-600 text-white border-amber-600 shadow-xs",
                          },
                          {
                            value: "REJECTED",
                            label: "Reject",
                            activeClass:
                              "bg-rose-600 text-white border-rose-600 shadow-xs",
                          },
                        ] as const
                      ).map((btn) => {
                        const isActive = app.status === btn.value;
                        const isPendingThis =
                          pendingDecision?.id === app.id &&
                          pendingDecision.status === btn.value;
                        return (
                          <button
                            key={btn.value}
                            type="button"
                            disabled={busyId === `status-${app.id}`}
                            onClick={() => handleStatusChange(app.id, btn.value)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-65 ${
                              isActive || isPendingThis
                                ? btn.activeClass
                                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                          >
                            {isPendingThis && (
                              <Loader2
                                className="h-3 w-3 animate-spin"
                                aria-hidden="true"
                              />
                            )}
                            {btn.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Per-Candidate Action Progress Bar */}
                  <ActionLoadingBar
                    active={
                      busyId === `status-${app.id}` ||
                      busyId === `iq-${app.id}` ||
                      busyId === `cv-${app.id}` ||
                      busyId === `retry-${app.id}`
                    }
                    className="mt-4"
                    tone={
                      pendingDecision?.id === app.id
                        ? pendingDecision.status === "SHORTLISTED"
                          ? "emerald"
                          : pendingDecision.status === "ON_HOLD"
                            ? "amber"
                            : "rose"
                        : busyId === `iq-${app.id}`
                          ? "amber"
                          : "blue"
                    }
                    label={
                      pendingDecision?.id === app.id
                        ? pendingDecision.status === "SHORTLISTED"
                          ? "Shortlisting candidate..."
                          : pendingDecision.status === "ON_HOLD"
                            ? "Moving candidate to On Hold..."
                            : "Updating decision to Rejected..."
                        : busyId === `iq-${app.id}`
                          ? "Generating AI-tailored interview guide..."
                          : busyId === `cv-${app.id}`
                            ? "Creating private signed CV link..."
                            : "Re-running AI resume screening..."
                    }
                    detail={
                      pendingDecision?.id === app.id
                        ? "Saving pipeline decision and updating candidate status"
                        : busyId === `iq-${app.id}`
                          ? "Building technical, behavioral, and gap-probing questions"
                          : undefined
                    }
                  />

                  {/* AI Insights */}
                  <div className="mt-5 grid gap-4 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-7">
                      {app.matchSummary && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                            <Sparkles
                              className="h-3.5 w-3.5 text-[#1E40AF]"
                              aria-hidden="true"
                            />
                            AI Evaluation Summary
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                            {app.matchSummary}
                          </p>
                        </div>
                      )}

                      {app.strengths.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                            Strengths
                          </p>
                          <ul className="mt-1.5 space-y-1 text-sm text-slate-700">
                            {app.strengths.map((st, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <CheckCircle2
                                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                                  aria-hidden="true"
                                />
                                <span>{st}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3 lg:col-span-5">
                      {parsedSkills.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                            Extracted Resume Skills
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {parsedSkills.slice(0, 12).map((sk) => (
                              <span
                                key={sk}
                                className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-800 ring-1 ring-slate-200"
                              >
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {app.missingSkills.length > 0 && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wider text-amber-900">
                            Missing Required Skills
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {app.missingSkills.map((ms) => (
                              <span
                                key={ms}
                                className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-amber-900 ring-1 ring-amber-300"
                              >
                                {ms}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {app.parsedData?.recentRoles &&
                        app.parsedData.recentRoles.length > 0 && (
                          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                              Recent Roles
                            </p>
                            <div className="mt-2 space-y-1.5">
                              {app.parsedData.recentRoles
                                .slice(0, 3)
                                .map((role, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="text-xs text-slate-800"
                                  >
                                    <span className="font-semibold">
                                      {role.title}
                                    </span>{" "}
                                    at {role.company}{" "}
                                    <span className="text-slate-500">
                                      ({role.duration})
                                    </span>
                                  </div>
                                ))}
                            </div>
                            {app.parsedData.education &&
                              app.parsedData.education.length > 0 && (
                                <div className="mt-2.5 flex items-center gap-1.5 border-t border-slate-200 pt-2 text-xs text-slate-600">
                                  <GraduationCap
                                    className="h-3.5 w-3.5 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {app.parsedData.education.join(" | ")}
                                  </span>
                                </div>
                              )}
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Generated Interview Questions */}
                  {app.interviewQuestions && (
                    <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50/40 p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 font-mono text-sm font-bold text-[#1E40AF]">
                          <MessageSquarePlus
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          AI-Tailored Interview Guide
                        </h3>
                        <button
                          type="button"
                          onClick={() => handleCopyInterviewGuide(app)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#1E40AF] transition-colors hover:bg-blue-50"
                        >
                          {copiedId === app.id ? (
                            <>
                              <Check
                                className="h-3.5 w-3.5 text-emerald-600"
                                aria-hidden="true"
                              />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Copy Guide
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-4 grid gap-4 md:grid-cols-3">
                        {(
                          [
                            {
                              title: "Technical Deep-Dive",
                              items: app.interviewQuestions.technical,
                            },
                            {
                              title: "Behavioral & Ownership",
                              items: app.interviewQuestions.behavioral,
                            },
                            {
                              title: "Gap Probing",
                              items: app.interviewQuestions.gapProbing,
                            },
                          ] as const
                        ).map((group) => (
                          <div
                            key={group.title}
                            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                          >
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                              {group.title}
                            </h4>
                            <div className="mt-3 space-y-3">
                              {group.items.map((item, qIdx) => (
                                <div
                                  key={qIdx}
                                  className="border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                                >
                                  <span className="inline-block rounded bg-blue-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#1E40AF]">
                                    {item.focusArea}
                                  </span>
                                  <p className="mt-1 text-xs font-medium leading-relaxed text-slate-900">
                                    {item.question}
                                  </p>
                                  <p className="mt-1 text-[11px] text-slate-600">
                                    <span className="font-semibold">
                                      Look for:
                                    </span>{" "}
                                    {item.expectedSignals}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default function RankedApplicantsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="h-40 animate-pulse rounded-2xl bg-slate-200/70 p-6" />
        </div>
      }
    >
      <RankedApplicantsContent />
    </Suspense>
  );
}
