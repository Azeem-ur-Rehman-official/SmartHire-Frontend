"use client";

import { Loader2, Plus, Save, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { ApiError, jobsApi } from "@/lib/api";
import type { Job, JobStatus } from "@/lib/types";

interface JobFormModalProps {
  job?: Job | null;
  onClose: () => void;
  onSaved: (job: Job) => void;
}

export function JobFormModal({ job, onClose, onSaved }: JobFormModalProps) {
  const isEditing = Boolean(job);
  const [title, setTitle] = useState(job?.title ?? "");
  const [description, setDescription] = useState(job?.description ?? "");
  const [skillsText, setSkillsText] = useState(
    job?.requiredSkills.join(", ") ?? ""
  );
  const [minExperienceYears, setMinExperienceYears] = useState(
    String(job?.minExperienceYears ?? 2)
  );
  const [status, setStatus] = useState<JobStatus>(job?.status ?? "OPEN");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsedSkills = Array.from(
    new Set(
      skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (parsedSkills.length === 0) {
      setError("Add at least one required skill separated by commas.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        requiredSkills: parsedSkills,
        minExperienceYears: Number(minExperienceYears) || 0,
        status,
      };

      const res = isEditing && job
        ? await jobsApi.update(job.id, payload)
        : await jobsApi.create(payload);

      onSaved(res.job);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to save job posting. Please check your inputs."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="job-form-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
        />
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2
                id="job-form-title"
                className="font-mono text-xl font-bold text-slate-900"
              >
                {isEditing ? "Edit Job Posting" : "Post New Job"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Required skills and experience power SmartHire&apos;s AI match
                scoring.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-xl p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <ActionLoadingBar
            active={submitting}
            className="mt-4"
            label={
              isEditing
                ? "Updating job posting..."
                : "Publishing new job posting..."
            }
            detail={
              isEditing
                ? "Saving your role updates to the SmartHire board"
                : "Creating job listing and preparing AI match criteria"
            }
          />

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              {error}
            </div>
          )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="job-title-input"
              className="block text-sm font-medium text-slate-800"
            >
              Role Title
            </label>
            <input
              id="job-title-input"
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Senior Full-Stack Engineer"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="job-exp-input"
                className="block text-sm font-medium text-slate-800"
              >
                Minimum Experience (Years)
              </label>
              <input
                id="job-exp-input"
                type="number"
                required
                min={0}
                max={40}
                value={minExperienceYears}
                onChange={(e) => setMinExperienceYears(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="job-status-input"
                className="block text-sm font-medium text-slate-800"
              >
                Posting Status
              </label>
              <select
                id="job-status-input"
                value={status}
                onChange={(e) => setStatus(e.target.value as JobStatus)}
                className="mt-1.5 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="OPEN">OPEN</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="job-skills-input"
              className="block text-sm font-medium text-slate-800"
            >
              Required Skills (comma-separated)
            </label>
            <input
              id="job-skills-input"
              type="text"
              required
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="TypeScript, Next.js, Node.js, PostgreSQL, Prisma"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {parsedSkills.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {parsedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-800 ring-1 ring-blue-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="job-desc-input"
              className="block text-sm font-medium text-slate-800"
            >
              Job Description & Responsibilities
            </label>
            <textarea
              id="job-desc-input"
              required
              minLength={20}
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe key responsibilities, technical stack, and what success looks like in this role..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1E40AF] focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {isEditing ? "Updating..." : "Publishing..."}
                </>
              ) : isEditing ? (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save Changes
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Publish Job
                </>
              )}
            </button>
          </div>
        </form>
        </div>
      </div>
    </div>
  );
}
