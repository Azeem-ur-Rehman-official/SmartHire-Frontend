"use client";

import {
  AlertTriangle,
  Briefcase,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { ActionLoadingBar } from "@/components/ActionLoadingBar";
import { applicationsApi, ApiError } from "@/lib/api";
import type { Application } from "@/lib/types";
import {
  ApplicationStatusBadge,
  MatchScoreBadge,
  ProcessingStateBadge,
} from "./StatusBadge";

interface ResumeFeedbackPanelProps {
  application: Application;
  onUpdated?: (app: Application) => void;
}

export function ResumeFeedbackPanel({
  application,
  onUpdated,
}: ResumeFeedbackPanelProps) {
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState<string | null>(null);

  const handleRetry = async () => {
    setRetrying(true);
    setRetryError(null);
    try {
      const res = await applicationsApi.retryAi(application.id);
      onUpdated?.(res.application);
    } catch (err) {
      setRetryError(
        err instanceof ApiError ? err.message : "Failed to retry AI screening."
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <MatchScoreBadge score={application.matchScore} />
          <ApplicationStatusBadge status={application.status} />
          <ProcessingStateBadge state={application.processingState} />
        </div>
        <span className="font-mono text-xs text-slate-600">
          File: {application.originalFileName}
        </span>
      </div>

      {application.processingState === "PROCESSING" && (
        <div className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
          <Loader2
            className="h-5 w-5 shrink-0 animate-spin text-amber-700"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">AI Resume Screening in Progress</p>
            <p className="text-xs text-amber-800">
              Extracting text and running structured Gemini analysis. This view
              updates automatically.
            </p>
          </div>
        </div>
      )}

      {application.processingState === "FAILED" && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">AI Analysis Interrupted</p>
              <p className="mt-0.5 text-xs text-rose-800">
                {application.matchSummary ||
                  "We could not complete AI screening for this file."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-800 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              {retrying ? "Retrying..." : "Retry AI Analysis"}
            </button>
          </div>
          {retryError && (
            <p className="mt-2 text-xs font-medium text-rose-800">
              {retryError}
            </p>
          )}
          <ActionLoadingBar
            active={retrying}
            className="mt-3"
            label="Re-running AI resume analysis..."
            detail="Re-evaluating your CV against role requirements"
          />
        </div>
      )}

      {application.matchSummary &&
        application.processingState === "COMPLETED" && (
          <div className="rounded-lg border border-slate-200 bg-white p-3.5">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Sparkles className="h-3.5 w-3.5 text-[#1E40AF]" aria-hidden="true" />
              AI Match Summary
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
              {application.matchSummary}
            </p>
          </div>
        )}

      {application.strengths.length > 0 && (
        <div className="rounded-lg border border-emerald-200 bg-white p-3.5">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Key Strengths Matched
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-800">
            {application.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {application.missingSkills.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-white p-3.5">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Skill Gaps Identified
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {application.missingSkills.map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900 ring-1 ring-amber-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {application.resumeFeedback && (
        <div className="space-y-3 rounded-lg border border-blue-200 bg-white p-4">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1E40AF]">
            <Lightbulb className="h-4 w-4" aria-hidden="true" />
            Tailored AI Resume Feedback
          </h4>
          <p className="text-sm leading-relaxed text-slate-800">
            {application.resumeFeedback.overallAssessment}
          </p>

          {application.resumeFeedback.missingKeywords.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Recommended Keywords to Add:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {application.resumeFeedback.missingKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {application.resumeFeedback.improvementTips.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Actionable Improvements:
              </p>
              <ul className="mt-1.5 space-y-1 text-sm text-slate-700">
                {application.resumeFeedback.improvementTips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B82F6]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {application.resumeFeedback.suggestedBulletRewrites.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Suggested Resume Bullet Rewrites:
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {application.resumeFeedback.suggestedBulletRewrites.map(
                  (bullet, i) => (
                    <li
                      key={i}
                      className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-800"
                    >
                      {bullet}
                    </li>
                  )
                )}
              </ul>
            </div>
          )}
        </div>
      )}

      {application.parsedData && (
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <Briefcase className="h-3.5 w-3.5 text-[#1E40AF]" aria-hidden="true" />
              Parsed Resume Snapshot
            </h4>
            {application.parsedData.yearsOfExperience !== undefined && (
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                {application.parsedData.yearsOfExperience} yrs detected
              </span>
            )}
          </div>

          {application.parsedData.skills &&
            application.parsedData.skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {application.parsedData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

          {application.parsedData.recentRoles &&
            application.parsedData.recentRoles.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {application.parsedData.recentRoles.map((role, idx) => (
                  <div
                    key={idx}
                    className="rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <p className="font-semibold text-slate-900">{role.title}</p>
                    <p className="text-slate-600">
                      {role.company} • {role.duration}
                    </p>
                  </div>
                ))}
              </div>
            )}

          {application.parsedData.education &&
            application.parsedData.education.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <GraduationCap className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>{application.parsedData.education.join(" | ")}</span>
              </div>
            )}
        </div>
      )}
    </div>
  );
}
