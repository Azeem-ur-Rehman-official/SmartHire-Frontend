"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  FileText,
  Loader2,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import {
  useEffect,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { ApiError, applicationsApi } from "@/lib/api";
import type { Application, Job, User } from "@/lib/types";
import { ResumeFeedbackPanel } from "./ResumeFeedbackPanel";
import { JobStatusBadge } from "./StatusBadge";

interface JobDetailModalProps {
  job: Job;
  user: User | null;
  existingApplication?: Application;
  onClose: () => void;
  onApplicationSubmitted: (application: Application) => void;
}

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function JobDetailModal({
  job,
  user,
  existingApplication,
  onClose,
  onApplicationSubmitted,
}: JobDetailModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const validateAndSelectFile = (file: File | undefined) => {
    setUploadError(null);
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    const validExt = lower.endsWith(".pdf") || lower.endsWith(".docx");
    if (!validExt) {
      setUploadError("Only PDF (.pdf) and DOCX (.docx) files are accepted.");
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setUploadError("File exceeds the 5MB maximum limit.");
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    validateAndSelectFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragActive(false);
    validateAndSelectFile(e.dataTransfer.files?.[0]);
  };

  const handleApply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError("Please select your PDF or DOCX resume first.");
      return;
    }

    setSubmitting(true);
    setUploadError(null);
    try {
      const res = await applicationsApi.apply(job.id, selectedFile);
      onApplicationSubmitted(res.application);
    } catch (err) {
      setUploadError(
        err instanceof ApiError
          ? err.message
          : "Failed to upload resume. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-drawer-title"
    >
      <div className="flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <JobStatusBadge status={job.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                {job.minExperienceYears}+ yrs exp
              </span>
              {job._count && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {job._count.applications} applicants
                </span>
              )}
            </div>
            <h2
              id="job-drawer-title"
              className="mt-2 font-mono text-xl font-bold text-slate-900"
            >
              {job.title}
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Posted {new Date(job.createdAt).toLocaleDateString()}
              {job.recruiter ? ` by ${job.recruiter.name}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close job details"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-6 px-6 py-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Required Skills
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {job.requiredSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#1E40AF] ring-1 ring-blue-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Role Overview
            </h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {job.description}
            </p>
          </div>

          <div className="border-t border-slate-200 pt-6">
            {!user ? (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-5">
                <h3 className="font-mono text-base font-bold text-slate-900">
                  Sign in to apply with AI resume feedback
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Log in as an Applicant to upload your CV and receive a 0–100
                  match score and tailored improvement tips.
                </p>
                <div className="mt-4 flex gap-3">
                  <Link
                    href="/login"
                    className="cursor-pointer rounded-lg bg-[#1E40AF] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-900"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/register"
                    className="cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Create Account
                  </Link>
                </div>
              </div>
            ) : user.role === "RECRUITER" ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="font-mono text-base font-bold text-slate-900">
                  Recruiter Workspace
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Review ranked candidates, signed CVs, interview guides, and
                  exports for this role.
                </p>
                <Link
                  href={`/jobs/${job.id}/applicants`}
                  className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1E40AF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-900"
                >
                  Open Ranked Applicants
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : existingApplication ? (
              <div className="space-y-3">
                <h3 className="font-mono text-base font-bold text-slate-900">
                  Your Application & AI Analysis
                </h3>
                <ResumeFeedbackPanel
                  application={existingApplication}
                  onUpdated={onApplicationSubmitted}
                />
              </div>
            ) : job.status === "CLOSED" ? (
              <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-700">
                This position is currently closed and no longer accepting new
                applications.
              </div>
            ) : (
              <form
                onSubmit={handleApply}
                className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <div>
                  <h3 className="font-mono text-base font-bold text-slate-900">
                    One-Step Resume Upload
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Upload your PDF or DOCX resume (max 5MB). SmartHire will
                    securely store it and score your fit in seconds.
                  </p>
                </div>

                {uploadError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
                  >
                    {uploadError}
                  </div>
                )}

                <label
                  htmlFor="resume-upload-input"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
                    dragActive
                      ? "border-[#1E40AF] bg-blue-50"
                      : "border-slate-300 bg-white hover:border-[#1E40AF] hover:bg-blue-50/40"
                  }`}
                >
                  <UploadCloud
                    className="h-8 w-8 text-[#1E40AF]"
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-sm font-semibold text-slate-900">
                    {selectedFile
                      ? selectedFile.name
                      : "Click to select PDF or DOCX resume"}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    {selectedFile
                      ? `${(selectedFile.size / 1024).toFixed(0)} KB ready to upload`
                      : "Supported formats: .pdf, .docx up to 5MB"}
                  </span>
                  <input
                    id="resume-upload-input"
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                <ActionLoadingBar
                  active={submitting}
                  label="Uploading resume & launching AI screening..."
                  detail="Extracting resume skills and generating your match score"
                />

                <button
                  type="submit"
                  disabled={submitting || !selectedFile}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Uploading &amp; Launching AI Screening...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      Submit Application
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
