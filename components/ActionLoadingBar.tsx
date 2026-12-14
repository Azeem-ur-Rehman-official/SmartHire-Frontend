import { Loader2 } from "lucide-react";

export type LoadingTone = "blue" | "emerald" | "amber" | "rose";

interface ActionLoadingBarProps {
  active: boolean;
  label: string;
  detail?: string;
  tone?: LoadingTone;
  className?: string;
}

const TONE_STYLES: Record<
  LoadingTone,
  {
    wrapper: string;
    bar: string;
    iconBox: string;
    title: string;
    detail: string;
    dot: string;
  }
> = {
  blue: {
    wrapper: "border-blue-200/90 bg-blue-50/85",
    bar: "from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]",
    iconBox: "bg-[#1E40AF] text-white",
    title: "text-slate-900",
    detail: "text-slate-600",
    dot: "bg-[#1E40AF]",
  },
  emerald: {
    wrapper: "border-emerald-200/90 bg-emerald-50/85",
    bar: "from-emerald-600 via-emerald-400 to-teal-400",
    iconBox: "bg-emerald-600 text-white",
    title: "text-emerald-950",
    detail: "text-emerald-800",
    dot: "bg-emerald-600",
  },
  amber: {
    wrapper: "border-amber-200/90 bg-amber-50/85",
    bar: "from-amber-600 via-[#F59E0B] to-amber-300",
    iconBox: "bg-amber-600 text-white",
    title: "text-amber-950",
    detail: "text-amber-800",
    dot: "bg-amber-600",
  },
  rose: {
    wrapper: "border-rose-200/90 bg-rose-50/85",
    bar: "from-rose-600 via-rose-400 to-amber-400",
    iconBox: "bg-rose-600 text-white",
    title: "text-rose-950",
    detail: "text-rose-800",
    dot: "bg-rose-600",
  },
};

export function ActionLoadingBar({
  active,
  label,
  detail,
  tone = "blue",
  className = "",
}: ActionLoadingBarProps) {
  if (!active) return null;

  const styles = TONE_STYLES[tone];

  return (
    <div
      role="status"
      aria-live="polite"
      className={`relative overflow-hidden rounded-xl border px-3.5 py-3 shadow-xs backdrop-blur-sm ${styles.wrapper} ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-white/70"
      >
        <div
          className={`loading-progress-bar h-full w-1/3 rounded-full bg-gradient-to-r ${styles.bar}`}
        />
      </div>

      <div className="flex items-center gap-3 pt-0.5">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg shadow-xs ${styles.iconBox}`}
        >
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={`truncate text-xs font-semibold ${styles.title}`}>
              {label}
            </p>
            <span className="inline-flex shrink-0 gap-1" aria-hidden="true">
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:0ms] ${styles.dot}`}
              />
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:150ms] ${styles.dot}`}
              />
              <span
                className={`h-1.5 w-1.5 animate-bounce rounded-full [animation-delay:300ms] ${styles.dot}`}
              />
            </span>
          </div>
          {detail && (
            <p className={`mt-0.5 truncate text-[11px] ${styles.detail}`}>
              {detail}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
