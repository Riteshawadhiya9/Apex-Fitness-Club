"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/facilities", label: "Facilities" },
  { href: "/schedule", label: "Schedule" },
  { href: "/club", label: "The Club" },
  { href: "/memberships", label: "Memberships" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/checkout")
  ) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-obsidian-black/75 border-b border-champagne-gold/25">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between gap-gutter-lg">
        {/* Brand Monogram */}
        <Link
          href="/"
          data-cursor="magnetic"
          className="flex items-center gap-3 shrink-0"
        >
          <div className="w-10 h-10 rounded-sm border border-champagne-gold/60 bg-matte-charcoal flex items-center justify-center">
            <span className="font-headline text-label-lg text-champagne-gold tracking-widest">
              AF
            </span>
          </div>
          <span className="font-headline text-label-lg text-crisp-white uppercase tracking-widest hidden sm:inline">
            APEX FITNESS CLUB
          </span>
        </Link>

        {/* Center Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-gutter-lg lg:gap-gutter-xl"
        >
          {NAV_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                data-cursor="magnetic"
                className={`font-body text-label-lg uppercase tracking-[1.4px] whitespace-nowrap transition-colors duration-state-change ${
                  isActive
                    ? "text-champagne-gold"
                    : "text-silver-gray hover:text-crisp-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions — Auth-aware */}
        <div className="hidden md:flex items-center gap-gutter-md">
          {user ? (
            <>
              <Link
                href="/dashboard"
                data-cursor="magnetic"
                className="inline-flex items-center gap-2 font-body text-label-lg text-crisp-white hover:text-champagne-gold uppercase tracking-[1.4px] px-4 py-2.5 transition-colors duration-state-change"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <button
                type="button"
                data-cursor="magnetic"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 justify-center px-5 py-2.5 rounded-sm border border-champagne-gold/60 bg-transparent text-champagne-gold uppercase font-body text-label-lg tracking-[1.4px] transition-colors duration-state-change ease-state-change hover:border-warm-amber-glow hover:bg-champagne-gold/10"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                data-cursor="magnetic"
                className="font-body text-label-lg text-crisp-white hover:text-champagne-gold uppercase tracking-[1.4px] px-4 py-2.5 transition-colors duration-state-change"
              >
                Member Login
              </Link>
              <Link
                href="/memberships"
                data-cursor="magnetic"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-sm border border-champagne-gold/60 bg-transparent text-champagne-gold uppercase font-body text-label-lg tracking-[1.4px] transition-colors duration-state-change ease-state-change hover:border-warm-amber-glow hover:bg-champagne-gold/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-amber-glow"
              >
                Join Club
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-sm border border-champagne-gold/40 bg-matte-charcoal text-champagne-gold"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-champagne-gold/25 bg-obsidian-black/95 backdrop-blur-md px-gutter-lg py-gutter-lg flex flex-col gap-gutter-md">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-gutter-sm">
            {NAV_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`py-2 font-body text-label-lg uppercase tracking-[1.4px] transition-colors ${
                    isActive
                      ? "text-champagne-gold"
                      : "text-silver-gray hover:text-crisp-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="pt-gutter-md border-t border-charcoal-border flex flex-col gap-gutter-sm">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-3 rounded-sm border border-charcoal-border font-body text-label-lg text-crisp-white uppercase tracking-[1.4px]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => { setMobileOpen(false); handleLogout(); }}
                  className="w-full text-center py-3 rounded-sm border border-champagne-gold/60 text-champagne-gold font-body text-label-lg uppercase tracking-[1.4px]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-3 rounded-sm border border-charcoal-border font-body text-label-lg text-crisp-white uppercase tracking-[1.4px]"
                >
                  Member Login
                </Link>
                <Link
                  href="/memberships"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-3 rounded-sm border border-champagne-gold/60 text-champagne-gold font-body text-label-lg uppercase tracking-[1.4px]"
                >
                  Join Club
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
