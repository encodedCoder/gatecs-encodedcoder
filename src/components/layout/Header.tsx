"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { GraduationCap, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import SearchBar from "@/components/ui/SearchBar";
import { useState } from "react";

export default function Header() {
  const { data: session } = useSession();
  const role = (session?.user as Record<string, unknown>)?.role;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-background)]/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold text-lg shrink-0"
          id="logo-link"
        >
          <GraduationCap size={24} className="text-[var(--color-primary)]" />
          <span className="hidden sm:inline">GATE CS</span>
        </Link>

        {/* Search - desktop */}
        <div className="hidden md:flex flex-1 justify-center max-w-lg">
          <SearchBar />
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          {session?.user ? (
            <div className="hidden sm:flex items-center gap-2">
              {role === "admin" && (
                <Link href="/admin" className="btn btn-ghost btn-sm" id="admin-link">
                  <LayoutDashboard size={16} />
                  <span className="hidden lg:inline">Admin</span>
                </Link>
              )}
              <div className="flex items-center gap-2 pl-2 border-l border-[var(--color-border)]">
                {session.user.image && (
                  <img
                    src={session.user.image}
                    alt={session.user.name || "User"}
                    className="w-7 h-7 rounded-full"
                  />
                )}
                <span className="text-sm hidden lg:inline">
                  {session.user.name?.split(" ")[0]}
                </span>
                <button
                  onClick={() => window.confirm("Are you sure you want to sign out?") && signOut({ callbackUrl: "/" })}
                  className="btn btn-ghost p-2"
                  aria-label="Sign out"
                  id="signout-btn"
                >
                  <LogOut size={16} />
                </button>
              </div>
            </div>
          ) : (
            <Link href="/login" className="btn btn-primary btn-sm" id="login-link">
              Sign in
            </Link>
          )}

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden btn btn-ghost p-2"
            id="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile search + menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[var(--color-border)] p-4 space-y-3 animate-in">
          <SearchBar />
          {session?.user && (
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {session.user.image && (
                  <img
                    src={session.user.image}
                    alt=""
                    className="w-7 h-7 rounded-full"
                  />
                )}
                <span className="text-sm">{session.user.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {role === "admin" && (
                  <Link href="/admin" className="btn btn-ghost btn-sm">
                    Admin
                  </Link>
                )}
                <button
                  onClick={() => window.confirm("Are you sure you want to sign out?") && signOut({ callbackUrl: "/" })}
                  className="btn btn-ghost btn-sm"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
