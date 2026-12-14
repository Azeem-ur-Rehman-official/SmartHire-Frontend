"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  ChevronRight,
  FileCheck2,
  HelpCircle,
  LogOut,
  Menu,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "./AuthProvider";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    router.push("/login");
  };

  const isActiveRoute = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const navLinkClass = (href: string) => {
    const active = isActiveRoute(href);
    return `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
      active
        ? "bg-white/12 text-white ring-1 ring-white/20 shadow-xs"
        : "text-slate-300 hover:bg-white/8 hover:text-white"
    }`;
  };

  const mobileLinks = [
    {
      href: "/",
      label: "Job Board",
      description: "Browse roles & AI match readiness",
      icon: Briefcase,
      iconTone: "bg-sky-400/15 text-sky-300 ring-sky-400/25",
      visible: true,
    },
    {
      href: "/applications",
      label: "My Applications",
      description: "Track scores & resume coaching",
      icon: FileCheck2,
      iconTone: "bg-emerald-400/15 text-emerald-300 ring-emerald-400/25",
      visible: user?.role === "APPLICANT",
    },
    {
      href: "/dashboard",
      label: "Recruiter Dashboard",
      description: "Pipeline analytics & CSV/PDF exports",
      icon: BarChart3,
      iconTone: "bg-amber-400/15 text-amber-300 ring-amber-400/25",
      visible: user?.role === "RECRUITER",
    },
    {
      href: "/help",
      label: "Help & FAQ",
      description: "Quick-start guides & platform info",
      icon: HelpCircle,
      iconTone: "bg-blue-400/15 text-sky-200 ring-blue-400/25",
      visible: true,
    },
  ].filter((item) => item.visible);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070D1F]/90 text-white backdrop-blur-xl shadow-lg shadow-slate-950/20">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex cursor-pointer items-center gap-2.5 text-white transition-opacity duration-200 hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] text-white shadow-md shadow-blue-950/40 ring-1 ring-white/20">
                <Sparkles
                  className="h-5 w-5 text-amber-300"
                  aria-hidden="true"
                />
              </span>
              <span className="font-mono text-lg font-bold tracking-tight text-white">
                Smart
                <span className="bg-gradient-to-r from-sky-300 to-amber-300 bg-clip-text text-transparent">
                  Hire
                </span>
              </span>
            </Link>

            <nav
              className="hidden items-center gap-1.5 md:flex"
              aria-label="Primary"
            >
              <Link href="/" className={navLinkClass("/")}>
                <Briefcase
                  className="h-4 w-4 text-sky-300"
                  aria-hidden="true"
                />
                Job Board
              </Link>

              {user?.role === "APPLICANT" && (
                <Link
                  href="/applications"
                  className={navLinkClass("/applications")}
                >
                  <FileCheck2
                    className="h-4 w-4 text-emerald-300"
                    aria-hidden="true"
                  />
                  My Applications
                </Link>
              )}

              {user?.role === "RECRUITER" && (
                <Link href="/dashboard" className={navLinkClass("/dashboard")}>
                  <BarChart3
                    className="h-4 w-4 text-amber-300"
                    aria-hidden="true"
                  />
                  Recruiter Dashboard
                </Link>
              )}

              <Link href="/help" className={navLinkClass("/help")}>
                <HelpCircle
                  className="h-4 w-4 text-sky-300"
                  aria-hidden="true"
                />
                Help
              </Link>
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            {loading ? (
              <div className="h-9 w-40 animate-pulse rounded-xl bg-white/10" />
            ) : user ? (
              <>
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 backdrop-blur-md">
                  <UserCheck
                    className="h-4 w-4 text-sky-300"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-white">
                    {user.name}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      user.role === "RECRUITER"
                        ? "border border-amber-400/30 bg-amber-400/15 text-amber-200"
                        : "border border-sky-400/30 bg-sky-400/15 text-sky-200"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors duration-200 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className={`cursor-pointer rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
                    pathname === "/login"
                      ? "bg-white/12 text-white ring-1 ring-white/20"
                      : "text-slate-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="cursor-pointer rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] px-4 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-white/20 transition-all duration-200 hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            {user && !loading && (
              <span
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                  user.role === "RECRUITER"
                    ? "border border-amber-400/30 bg-amber-400/15 text-amber-200"
                    : "border border-sky-400/30 bg-sky-400/15 text-sky-200"
                }`}
              >
                {user.role}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`inline-flex cursor-pointer items-center justify-center rounded-xl border p-2 transition-all duration-200 ${
                mobileOpen
                  ? "border-sky-400/40 bg-white/15 text-white ring-2 ring-sky-400/20"
                  : "border-white/15 bg-white/8 text-slate-200 hover:bg-white/15 hover:text-white"
              }`}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Modern Floating Mobile Dropdown Overlay */}
      {mobileOpen && (
        <div className="md:hidden">
          {/* Backdrop Scrim */}
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 top-16 z-30 bg-slate-950/65 backdrop-blur-xs"
          />

          {/* Floating Glassmorphic Menu Panel */}
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="animate-menu-drop fixed inset-x-3 top-[4.5rem] z-40 max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl border border-white/15 bg-[#081026]/95 text-white shadow-2xl shadow-slate-950/75 backdrop-blur-2xl"
          >
            <div
              aria-hidden="true"
              className="h-1 w-full bg-gradient-to-r from-[#1E40AF] via-[#3B82F6] to-[#F59E0B]"
            />

            <div className="p-4">
              {/* Signed-In User Card */}
              {loading ? (
                <div className="mb-3 h-16 animate-pulse rounded-xl bg-white/10" />
              ) : user ? (
                <div className="mb-3.5 flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/7 p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1E40AF] font-mono text-sm font-bold text-white ring-1 ring-white/20">
                      {user.name.slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-slate-300">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                      user.role === "RECRUITER"
                        ? "border border-amber-400/30 bg-amber-400/15 text-amber-200"
                        : "border border-sky-400/30 bg-sky-400/15 text-sky-200"
                    }`}
                  >
                    {user.role}
                  </span>
                </div>
              ) : null}

              {/* Navigation Items */}
              <div className="space-y-1.5">
                {mobileLinks.map((item) => {
                  const Icon = item.icon;
                  const active = isActiveRoute(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`group flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-all duration-150 ${
                        active
                          ? "bg-white/12 ring-1 ring-white/20 shadow-xs"
                          : "hover:bg-white/8"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ${item.iconTone}`}
                        >
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {item.label}
                          </p>
                          <p className="text-xs text-slate-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 ${
                          active ? "text-amber-300" : "text-slate-500"
                        }`}
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Footer Auth Actions */}
              <div className="mt-4 border-t border-white/10 pt-3.5">
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/12 px-4 py-2.5 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Sign Out
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/8 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1E40AF] to-[#2563EB] py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/40 ring-1 ring-white/20 transition-all hover:from-[#1E3A8A] hover:to-[#1D4ED8]"
                    >
                      Register
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
