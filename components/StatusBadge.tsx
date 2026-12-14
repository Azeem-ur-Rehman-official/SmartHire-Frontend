"use client";

import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  PauseCircle,
  Sparkles,
  XCircle,
} from "lucide-react";
import type {
  ApplicationStatus,
  JobStatus,
  ProcessingState,
} from "@/lib/types";

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const isOpen = status === "OPEN";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        isOpen
          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
          : "bg-slate-100 text-slate-700 ring-1 ring-slate-200"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isOpen ? "bg-emerald-600" : "bg-slate-500"
        }`}
      />
      {status}
    </span>
  );
}

export function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus;
}) {
  const styles: Record<
    ApplicationStatus,
    { bg: string; label: string; Icon: typeof Clock }
  > = {
    PENDING: {
      bg: "bg-blue-50 text-blue-800 ring-1 ring-blue-200",
      label: "Pending Review",
      Icon: Clock,
    },
    SHORTLISTED: {
      bg: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
      label: "Shortlisted",
      Icon: CheckCircle2,
    },
    ON_HOLD: {
      bg: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
      label: "On Hold",
      Icon: PauseCircle,
    },
    REJECTED: {
      bg: "bg-rose-50 text-rose-800 ring-1 ring-rose-200",
      label: "Rejected",
      Icon: XCircle,
    },
  };

  const { bg, label, Icon } = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${bg}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

export function ProcessingStateBadge({ state }: { state: ProcessingState }) {
  if (state === "PROCESSING") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
        AI Screening...
      </span>
    );
  }
  if (state === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800 ring-1 ring-rose-200">
        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
        AI Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      AI Scored
    </span>
  );
}

export function MatchScoreBadge({ score }: { score: number | null }) {
  if (score === null) {
    return (
      <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
        -- / 100
      </span>
    );
  }

  let colorClass = "bg-rose-50 text-rose-800 ring-rose-200";
  if (score >= 80) {
    colorClass = "bg-emerald-50 text-emerald-800 ring-emerald-200";
  } else if (score >= 60) {
    colorClass = "bg-blue-50 text-blue-800 ring-blue-200";
  } else if (score >= 40) {
    colorClass = "bg-amber-50 text-amber-800 ring-amber-200";
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs font-bold ring-1 ${colorClass}`}
    >
      <span>{score}</span>
      <span className="font-normal opacity-75">/100</span>
    </span>
  );
}
