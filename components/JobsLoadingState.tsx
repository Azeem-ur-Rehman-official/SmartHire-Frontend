import { Briefcase, Sparkles } from "lucide-react";

interface JobsLoadingStateProps {
  message?: string;
  submessage?: string;
}

export function JobsLoadingState({
  message = "Discovering matching roles...",
  submessage = "Curating opportunities and preparing your SmartHire workspace",
}: JobsLoadingStateProps) {
  return (
    <div
      className="mt-4 space-y-5"
      role="status"
      aria-live="polite"
      aria-label={message}
    >
      {/* Animated Career Discovery Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-white/95 p-4 shadow-md shadow-blue-950/5 backdrop-blur-md sm:px-6">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-slate-100"
        >
          <div className="loading-progress-bar h-full w-1/3 rounded-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-spin rounded-xl border-2 border-transparent border-t-[#3B82F6] border-r-[#F59E0B]"
              />
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E40AF] to-[#3B82F6] text-white shadow-sm">
                <Briefcase className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <p className="font-mono text-sm font-bold text-slate-900">
                  {message}
                </p>
                <span className="inline-flex gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#1E40AF] [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#3B82F6] [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#F59E0B] [animation-delay:300ms]" />
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-600">{submessage}</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1 text-xs font-semibold text-[#1E40AF]">
            <Sparkles
              className="h-3.5 w-3.5 animate-pulse text-[#F59E0B]"
              aria-hidden="true"
            />
            Syncing Roles
          </div>
        </div>
      </div>

      {/* Staggered Shimmer Job Cards Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => {
          const delayStyle = { animationDelay: `${idx * 110}ms` };
          return (
            <div
              key={idx}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
            >
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1E40AF]/30 via-[#3B82F6]/30 to-[#F59E0B]/30"
              />

              <div>
                {/* Status & Experience Pills */}
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="shimmer-surface h-6 w-20 rounded-full"
                    style={delayStyle}
                  />
                  <div
                    className="shimmer-surface h-6 w-16 rounded-full"
                    style={delayStyle}
                  />
                </div>

                {/* Job Title */}
                <div
                  className="shimmer-surface mt-4 h-6 w-4/5 rounded-lg"
                  style={delayStyle}
                />

                {/* Description Lines */}
                <div className="mt-3 space-y-2">
                  <div
                    className="shimmer-surface h-3.5 w-full rounded-md"
                    style={delayStyle}
                  />
                  <div
                    className="shimmer-surface h-3.5 w-11/12 rounded-md"
                    style={delayStyle}
                  />
                  <div
                    className="shimmer-surface h-3.5 w-2/3 rounded-md"
                    style={delayStyle}
                  />
                </div>

                {/* Skill Chips */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  <div
                    className="shimmer-surface h-6 w-16 rounded-lg"
                    style={delayStyle}
                  />
                  <div
                    className="shimmer-surface h-6 w-20 rounded-lg"
                    style={delayStyle}
                  />
                  <div
                    className="shimmer-surface h-6 w-14 rounded-lg"
                    style={delayStyle}
                  />
                  <div
                    className="shimmer-surface h-6 w-18 rounded-lg"
                    style={delayStyle}
                  />
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <div
                  className="shimmer-surface h-4 w-24 rounded-md"
                  style={delayStyle}
                />
                <div
                  className="shimmer-surface h-8 w-28 rounded-xl"
                  style={delayStyle}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
