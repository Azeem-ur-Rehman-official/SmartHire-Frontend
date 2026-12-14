import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

interface PageHeroProps {
  badge?: string;
  badgeSlot?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: ReactNode;
  rightSlot?: ReactNode;
  maxWidthClass?: string;
}

export function PageHero({
  badge,
  badgeSlot,
  title,
  subtitle,
  backHref,
  backLabel = "Back to Job Board",
  actions,
  rightSlot,
  maxWidthClass = "max-w-7xl",
}: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden bg-[#070D1F] pb-16 pt-8 text-white sm:pb-20 sm:pt-10">
      <Image
        src="/images/auth-hiring-bg.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        aria-hidden="true"
        className="pointer-events-none object-cover object-center opacity-60"
      />

      {/* Directional dark-navy & royal-blue overlays for crisp readability */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060C1D]/95 via-[#0B1736]/84 to-[#0B1736]/58"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060C1D]/92 via-transparent to-[#060C1D]/55"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25 [background-image:linear-gradient(to_right,rgba(148,163,184,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:48px_48px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#3B82F6]/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-1/4 h-72 w-72 rounded-full bg-[#F59E0B]/15 blur-3xl"
      />

      <div className={`relative z-10 mx-auto ${maxWidthClass} px-4 sm:px-6 lg:px-8`}>
        {backHref && (
          <Link
            href={backHref}
            className="mb-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold text-sky-200 backdrop-blur-md transition-colors hover:bg-white/15 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            {backLabel}
          </Link>
        )}

        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className={rightSlot ? "lg:col-span-7" : "lg:col-span-12"}>
            {badgeSlot ? (
              <div className="flex flex-wrap items-center gap-2">{badgeSlot}</div>
            ) : badge ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-sky-200 backdrop-blur-md">
                <Sparkles
                  className="h-3.5 w-3.5 text-[#F59E0B]"
                  aria-hidden="true"
                />
                {badge}
              </div>
            ) : null}

            <h1 className="mt-4 font-mono text-2xl font-bold leading-[1.18] tracking-tight text-white sm:text-3xl lg:text-4xl">
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
                {subtitle}
              </p>
            )}

            {actions && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {actions}
              </div>
            )}
          </div>

          {rightSlot && <div className="lg:col-span-5">{rightSlot}</div>}
        </div>
      </div>
    </section>
  );
}
