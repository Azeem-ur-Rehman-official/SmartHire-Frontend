"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Clock,
  Edit3,
  FileCheck2,
  Filter,
  Loader2,
  Lock,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Unlock,
  Users,
} from "lucide-react";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { useAuth } from "@/components/AuthProvider";
import { JobDetailModal } from "@/components/JobDetailModal";
import { JobFormModal } from "@/components/JobFormModal";
import { JobsLoadingState } from "@/components/JobsLoadingState";
import { PageHero } from "@/components/PageHero";
import {
  ApplicationStatusBadge,
  JobStatusBadge,
  MatchScoreBadge,
  ProcessingStateBadge,
} from "@/components/StatusBadge";
import { ApiError, applicationsApi, jobsApi } from "@/lib/api";
import type { Application, Job } from "@/lib/types";

function JobBoardContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(() => {
    const raw = searchParams.get("skills");
    return raw
      ? raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
  });
  const [customSkillInput, setCustomSkillInput] = useState("");
  const [maxExperience, setMaxExperience] = useState(
    searchParams.get("maxExperience") ?? ""
  );
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") ?? ""
  );

  const isApplicant = user?.role === "APPLICANT";
  const isRecruiter = user?.role === "RECRUITER";
  const defaultStatus = isRecruiter ? "ALL" : "OPEN";
  const effectiveStatus = isApplicant ? "OPEN" : statusFilter || defaultStatus;
  const ownerKey = `${user?.id ?? "guest"}:${user?.role ?? "GUEST"}`;

  const [jobs, setJobs] = useState<Job[]>([]);
  const [knownSkillsState, setKnownSkillsState] = useState<{
    ownerKey: string;
    skills: string[];
  }>({ ownerKey: "guest:GUEST", skills: [] });
  const allKnownSkills =
    knownSkillsState.ownerKey === ownerKey ? knownSkillsState.skills : [];
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);

  const [myApplications, setMyApplications] = useState<Application[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [updatingJobAction, setUpdatingJobAction] = useState<{
    id: string;
    type: "status" | "delete";
    nextStatus?: string;
  } | null>(null);

  // Sync URL query params cleanly
  const syncUrlParams = useCallback(
    (next: {
      search: string;
      skills: string[];
      maxExperience: string;
      status: string;
    }) => {
      const sp = new URLSearchParams();
      if (next.search.trim()) sp.set("search", next.search.trim());
      if (next.skills.length > 0) sp.set("skills", next.skills.join(","));
      if (next.maxExperience !== "") sp.set("maxExperience", next.maxExperience);
      if (next.status && next.status !== defaultStatus) {
        sp.set("status", next.status);
      }
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, defaultStatus]
  );

  const fetchJobs = useCallback(async () => {
    if (authLoading) return;
    setJobsLoading(true);
    setJobsError(null);
    try {
      const res = await jobsApi.list({
        search: search.trim() || undefined,
        skills:
          selectedSkills.length > 0 ? selectedSkills.join(",") : undefined,
        maxExperience: maxExperience || undefined,
        status: effectiveStatus,
      });
      setJobs(res.jobs);

      // Accumulate skill pills across loaded jobs for quick filtering
      setKnownSkillsState((prev) => {
        const base = prev.ownerKey === ownerKey ? prev.skills : [];
        const skillSet = new Set<string>(base);
        for (const job of res.jobs) {
          for (const s of job.requiredSkills) skillSet.add(s);
        }
        return { ownerKey, skills: Array.from(skillSet).slice(0, 14) };
      });
    } catch (err) {
      setJobsError(
        err instanceof ApiError ? err.message : "Failed to load jobs."
      );
    } finally {
      setJobsLoading(false);
    }
  }, [
    authLoading,
    ownerKey,
    search,
    selectedSkills,
    maxExperience,
    effectiveStatus,
  ]);

  useEffect(() => {
    if (authLoading) return;
    const timer = setTimeout(() => {
      syncUrlParams({
        search,
        skills: selectedSkills,
        maxExperience,
        status: effectiveStatus,
      });
      void fetchJobs();
    }, 180);
    return () => clearTimeout(timer);
  }, [
    authLoading,
    search,
    selectedSkills,
    maxExperience,
    effectiveStatus,
    syncUrlParams,
    fetchJobs,
  ]);

  const fetchMyApplications = useCallback(async () => {
    if (!user || user.role !== "APPLICANT") {
      return;
    }
    try {
      const res = await applicationsApi.my();
      setMyApplications(res.applications);
    } catch {
      // ignore silent refresh failure
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user?.role === "APPLICANT") {
      const id = window.setTimeout(() => {
        void fetchMyApplications();
      }, 0);
      return () => window.clearTimeout(id);
    }
  }, [authLoading, user, fetchMyApplications]);

  // Poll automatically while any applicant submission is in PROCESSING state
  const activeMyApplications = useMemo(
    () => (user?.role === "APPLICANT" ? myApplications : []),
    [user, myApplications]
  );

  const hasProcessing = activeMyApplications.some(
    (app) => app.processingState === "PROCESSING"
  );

  useEffect(() => {
    if (!hasProcessing) return;
    const interval = setInterval(() => {
      void fetchMyApplications();
    }, 3000);
    return () => clearInterval(interval);
  }, [hasProcessing, fetchMyApplications]);

  const applicationByJobId = useMemo(() => {
    const map = new Map<string, Application>();
    for (const app of activeMyApplications) {
      map.set(app.jobId, app);
    }
    return map;
  }, [activeMyApplications]);

  const totalApplicantsOnBoard = useMemo(
    () => jobs.reduce((sum, job) => sum + (job._count?.applications ?? 0), 0),
    [jobs]
  );

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.some((s) => s.toLowerCase() === skill.toLowerCase())
        ? prev.filter((s) => s.toLowerCase() !== skill.toLowerCase())
        : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (!trimmed) return;
    if (!selectedSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSkills((prev) => [...prev, trimmed]);
    }
    setCustomSkillInput("");
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedSkills([]);
    setCustomSkillInput("");
    setMaxExperience("");
    setStatusFilter("");
  };

  const handleToggleJobStatus = async (job: Job) => {
    const nextStatus = job.status === "OPEN" ? "CLOSED" : "OPEN";
    setUpdatingJobAction({ id: job.id, type: "status", nextStatus });
    try {
      const res = await jobsApi.update(job.id, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j.id === job.id ? res.job : j)));
    } catch (err) {
      alert(
        err instanceof ApiError ? err.message : "Could not update job status."
      );
    } finally {
      setUpdatingJobAction(null);
    }
  };

  const handleDeleteJob = async (job: Job) => {
    if (
      !window.confirm(
        `Delete "${job.title}" and all associated applications? This cannot be undone.`
      )
    ) {
      return;
    }
    setUpdatingJobAction({ id: job.id, type: "delete" });
    try {
      await jobsApi.remove(job.id);
      setJobs((prev) => prev.filter((j) => j.id !== job.id));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : "Could not delete job.");
    } finally {
      setUpdatingJobAction(null);
    }
  };

  const handleApplicationUpdated = (application: Application) => {
    setMyApplications((prev) => {
      const exists = prev.some((a) => a.id === application.id);
      if (exists) {
        return prev.map((a) => (a.id === application.id ? application : a));
      }
      return [application, ...prev];
    });
  };

  const isFiltered =
    search !== "" ||
    selectedSkills.length > 0 ||
    maxExperience !== "" ||
    (!isApplicant && effectiveStatus !== defaultStatus);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] pb-14">
      <PageHero
        badge={
          user?.role === "RECRUITER"
            ? "Recruiter Talent Workspace"
            : user?.role === "APPLICANT"
              ? "Candidate Career Board"
              : "AI-Powered Job Board"
        }
        title={
          user ? (
            <>
              Welcome back,{" "}
              <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
                {user.name}
              </span>
            </>
          ) : (
            <>
              Discover Open Roles &amp;{" "}
              <span className="bg-gradient-to-r from-sky-300 via-blue-200 to-amber-300 bg-clip-text text-transparent">
                Get Hired Smarter
              </span>
            </>
          )
        }
        subtitle={
          user?.role === "RECRUITER"
            ? "Manage open roles, inspect AI-ranked candidates, generate structured interview guides, and track real-time hiring pipeline metrics."
            : "Filter opportunities by skills and experience, upload your PDF or DOCX resume in seconds, and receive an instant 0–100 AI match score."
        }
        actions={
          <>
            {user?.role === "RECRUITER" ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 transition-all duration-200 hover:from-[#1E3A8A] hover:to-[#1D4ED8] hover:shadow-lg"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Post New Job
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4.5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/20"
                >
                  <BarChart3
                    className="h-4 w-4 text-[#F59E0B]"
                    aria-hidden="true"
                  />
                  Analytics Dashboard
                </Link>
              </>
            ) : user?.role === "APPLICANT" ? (
              <Link
                href="/applications"
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4.5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/20"
              >
                <CheckCircle2
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                My Applications ({activeMyApplications.length})
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4.5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 transition-all duration-200 hover:from-[#1E3A8A] hover:to-[#1D4ED8] hover:shadow-lg"
                >
                  Sign In to Apply
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4.5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors duration-200 hover:bg-white/20"
                >
                  Create Free Account
                </Link>
              </>
            )}

            <div className="mt-2 flex w-full flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck
                  className="h-4 w-4 text-emerald-400"
                  aria-hidden="true"
                />
                Private Signed CVs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCheck2
                  className="h-4 w-4 text-sky-300"
                  aria-hidden="true"
                />
                Instant Gemini Scoring
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Award
                  className="h-4 w-4 text-[#F59E0B]"
                  aria-hidden="true"
                />
                Interview Prep Guides
              </span>
            </div>
          </>
        }
        rightSlot={
          <div className="rounded-2xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] text-white">
                  <TrendingUp className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Live Board Pulse
                  </p>
                  <p className="text-xs text-slate-300">
                    Real-time talent &amp; role summary
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-200">
                {effectiveStatus === "ALL" ? "ALL ROLES" : effectiveStatus}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Matching
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {jobsLoading ? "—" : jobs.length}
                </p>
                <p className="text-[11px] text-sky-300">roles shown</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  Skills
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {allKnownSkills.length}
                </p>
                <p className="text-[11px] text-amber-300">tracked tags</p>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/45 p-3">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-300">
                  {user?.role === "APPLICANT" ? "Applied" : "Activity"}
                </p>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {user?.role === "APPLICANT"
                    ? activeMyApplications.length
                    : jobsLoading
                      ? "—"
                      : totalApplicantsOnBoard}
                </p>
                <p className="text-[11px] text-emerald-300">
                  {user?.role === "APPLICANT"
                    ? hasProcessing
                      ? "AI scoring..."
                      : "submissions"
                    : "applications"}
                </p>
              </div>
            </div>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-full rounded-full bg-gradient-to-r from-[#3B82F6] via-sky-400 to-[#F59E0B]" />
            </div>
          </div>
        }
      />

      {/* Main Content Container with Floating Search & Filter Dock */}
      <div className="relative z-10 mx-auto -mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <section
          aria-label="Job search and filters"
          className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-xl shadow-slate-900/5 backdrop-blur-xl"
        >
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
          />

          <div className="p-5 sm:p-6">
            <div className="grid gap-4 md:grid-cols-12">
              <div className={isApplicant ? "md:col-span-6" : "md:col-span-5"}>
                <label
                  htmlFor="job-search-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Keyword Search
                </label>
                <div className="relative mt-1.5">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="job-search-input"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search title, stack, or description..."
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                  />
                </div>
              </div>

              <div className={isApplicant ? "md:col-span-4" : "md:col-span-3"}>
                <label
                  htmlFor="exp-filter-select"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Min Experience
                </label>
                <select
                  id="exp-filter-select"
                  value={maxExperience}
                  onChange={(e) => setMaxExperience(e.target.value)}
                  className="mt-1.5 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                >
                  <option value="">Any experience</option>
                  <option value="1">Up to 1 year</option>
                  <option value="2">Up to 2 years</option>
                  <option value="3">Up to 3 years</option>
                  <option value="4">Up to 4 years</option>
                  <option value="6">Up to 6 years</option>
                </select>
              </div>

              {!isApplicant && (
                <div className="md:col-span-2">
                  <label
                    htmlFor="status-filter-select"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Job Status
                  </label>
                  <select
                    id="status-filter-select"
                    value={effectiveStatus}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="mt-1.5 w-full cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-all duration-200 focus:border-[#1E40AF] focus:outline-none focus:ring-3 focus:ring-blue-600/15"
                  >
                    <option value="OPEN">Open Only</option>
                    <option value="CLOSED">Closed Only</option>
                    <option value="ALL">All Statuses</option>
                  </select>
                </div>
              )}

              <div className="flex items-end md:col-span-2">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  disabled={!isFiltered}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            {/* Skills Multi-Filter Row */}
            {/* <div className="mt-4 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <Filter
                    className="h-3.5 w-3.5 text-[#1E40AF]"
                    aria-hidden="true"
                  />
                  Filter by Required Skills
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                    placeholder="Add skill filter..."
                    aria-label="Add custom skill filter"
                    className="w-40 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-blue-600/15"
                  />
                  <button
                    type="button"
                    onClick={addCustomSkill}
                    className="cursor-pointer rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1E40AF]"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {Array.from(
                  new Set([...selectedSkills, ...allKnownSkills])
                ).map((skill) => {
                  const active = selectedSkills.some(
                    (s) => s.toLowerCase() === skill.toLowerCase()
                  );
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all duration-150 ${
                        active
                          ? "bg-gradient-to-r from-[#1E40AF] to-[#2563EB] text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50/70 hover:text-[#1E40AF]"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div> */}
          </div>
        </section>

        {/* Results Header */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B]" aria-hidden="true" />
            <p className="text-sm font-semibold text-slate-700">
              {jobsLoading
                ? "Loading matching roles..."
                : `Showing ${jobs.length} ${jobs.length === 1 ? "role" : "roles"}`}
            </p>
          </div>
          {isFiltered && (
            <span className="font-mono text-xs text-slate-500">
              Filtered view active
            </span>
          )}
        </div>

        {jobsError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            {jobsError}
          </div>
        )}

        {/* Jobs Grid */}
        {jobsLoading ? (
          <JobsLoadingState
            message={
              isRecruiter
                ? "Loading your created roles..."
                : "Discovering open roles..."
            }
            submessage={
              isRecruiter
                ? "Fetching your job postings and candidate pipeline counts"
                : "Curating active opportunities and AI resume match readiness"
            }
          />
        ) : jobs.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#1E40AF]">
              <Briefcase className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-mono text-lg font-bold text-slate-900">
              No matching jobs found
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing a skill filter or expanding your experience range.
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 cursor-pointer rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job) => {
              const myApp = applicationByJobId.get(job.id);
              const isOwnerRecruiter =
                user?.role === "RECRUITER" && user.id === job.recruiterId;

              return (
                <article
                  key={job.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-950/5"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />

                  <div
                    onClick={() => setSelectedJob(job)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedJob(job);
                      }
                    }}
                    className="cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E40AF]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <JobStatusBadge status={job.status} />
                      <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-700">
                        <Clock className="h-3 w-3 text-slate-500" aria-hidden="true" />
                        {job.minExperienceYears}+ yrs
                      </span>
                    </div>

                    <h2 className="mt-3.5 font-mono text-lg font-bold leading-snug text-slate-900 transition-colors duration-150 group-hover:text-[#1E40AF]">
                      {job.title}
                    </h2>

                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                      {job.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.requiredSkills.slice(0, 5).map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-blue-100 bg-blue-50/70 px-2.5 py-0.5 text-xs font-medium text-[#1E40AF]"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.requiredSkills.length > 5 && (
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          +{job.requiredSkills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    {myApp ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {myApp.processingState === "COMPLETED" ? (
                            <MatchScoreBadge score={myApp.matchScore} />
                          ) : (
                            <ProcessingStateBadge
                              state={myApp.processingState}
                            />
                          )}
                          <ApplicationStatusBadge status={myApp.status} />
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedJob(job)}
                          className="cursor-pointer text-xs font-semibold text-[#1E40AF] hover:underline"
                        >
                          View Feedback
                        </button>
                      </div>
                    ) : user?.role === "RECRUITER" ? (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/jobs/${job.id}/applicants`}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/80 px-3 py-1.5 text-xs font-semibold text-[#1E40AF] transition-colors hover:bg-blue-100"
                        >
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          Applicants ({job._count?.applications ?? 0})
                        </Link>

                        {isOwnerRecruiter && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={updatingJobAction?.id === job.id}
                              onClick={() => setEditingJob(job)}
                              title="Edit job"
                              aria-label={`Edit ${job.title}`}
                              className="cursor-pointer rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Edit3 className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={updatingJobAction?.id === job.id}
                              onClick={() => handleToggleJobStatus(job)}
                              title={
                                job.status === "OPEN"
                                  ? "Close job"
                                  : "Reopen job"
                              }
                              aria-label={
                                job.status === "OPEN"
                                  ? `Close ${job.title}`
                                  : `Reopen ${job.title}`
                              }
                              className="cursor-pointer rounded-lg p-1.5 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {updatingJobAction?.id === job.id &&
                              updatingJobAction.type === "status" ? (
                                <Loader2
                                  className="h-4 w-4 animate-spin text-[#1E40AF]"
                                  aria-hidden="true"
                                />
                              ) : job.status === "OPEN" ? (
                                <Lock className="h-4 w-4" aria-hidden="true" />
                              ) : (
                                <Unlock className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={updatingJobAction?.id === job.id}
                              onClick={() => handleDeleteJob(job)}
                              title="Delete job"
                              aria-label={`Delete ${job.title}`}
                              className="cursor-pointer rounded-lg p-1.5 text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {updatingJobAction?.id === job.id &&
                              updatingJobAction.type === "delete" ? (
                                <Loader2
                                  className="h-4 w-4 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {job._count?.applications ?? 0} applied
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedJob(job)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
                        >
                          View &amp; Apply
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}

                    <ActionLoadingBar
                      active={updatingJobAction?.id === job.id}
                      className="mt-3"
                      tone={
                        updatingJobAction?.type === "delete"
                          ? "rose"
                          : updatingJobAction?.nextStatus === "CLOSED"
                            ? "amber"
                            : "blue"
                      }
                      label={
                        updatingJobAction?.type === "delete"
                          ? "Removing job posting..."
                          : updatingJobAction?.nextStatus === "CLOSED"
                            ? "Closing job posting..."
                            : "Reopening job posting..."
                      }
                    />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          user={user}
          existingApplication={applicationByJobId.get(selectedJob.id)}
          onClose={() => setSelectedJob(null)}
          onApplicationSubmitted={handleApplicationUpdated}
        />
      )}

      {(showCreateModal || editingJob) && (
        <JobFormModal
          job={editingJob}
          onClose={() => {
            setShowCreateModal(false);
            setEditingJob(null);
          }}
          onSaved={(savedJob) => {
            setShowCreateModal(false);
            setEditingJob(null);
            setJobs((prev) => {
              const exists = prev.some((j) => j.id === savedJob.id);
              return exists
                ? prev.map((j) => (j.id === savedJob.id ? savedJob : j))
                : [savedJob, ...prev];
            });
          }}
        />
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <JobsLoadingState />
        </div>
      }
    >
      <JobBoardContent />
    </Suspense>
  );
}
