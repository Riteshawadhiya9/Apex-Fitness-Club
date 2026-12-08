"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  if (
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/auth") ||
    pathname?.startsWith("/checkout")
  ) {
    return null;
  }

  return (
    <footer className="border-t border-champagne-gold/25 bg-obsidian-black">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-gutter-xl flex flex-col md:flex-row items-center justify-between gap-gutter-md">
        <span className="font-headline text-label-sm text-silver-gray uppercase tracking-[1.6px] text-center md:text-left">
          AF / APEX FITNESS CLUB • WORLI SEA FACE, MUMBAI
        </span>

        <div className="flex flex-wrap items-center justify-center gap-6 lg:gap-8">
          <Link
            href="/facilities"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            Facilities
          </Link>
          <Link
            href="/schedule"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            Schedule
          </Link>
          <Link
            href="/club"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            The Club
          </Link>
          <Link
            href="/memberships"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            Memberships
          </Link>
          <Link
            href="/contact"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            Contact Us
          </Link>
          <Link
            href="/auth"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            Member Portal
          </Link>
          <Link
            href="/dashboard"
            data-cursor="magnetic"
            className="font-body text-body-md text-silver-gray hover:text-champagne-gold transition-colors duration-state-change"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
