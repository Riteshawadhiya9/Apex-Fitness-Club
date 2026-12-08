"use client";

import Link from "next/link";
import { Check, ShieldCheck, Minus } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface MembershipTier {
  id: "monthly" | "quarterly" | "annual";
  eyebrow: string;
  title: string;
  durationLabel: string;
  price: string;
  cadence: string;
  badge?: string;
  tagline?: string;
  featured?: boolean;
  ctaLabel: string;
  features: string[];
}

const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: "monthly",
    eyebrow: "01 / MONTHLY ACCESS",
    title: "1 Month",
    durationLabel: "30 Days",
    price: "₹4,999",
    cadence: "/ month",
    tagline: "Flexible month-to-month access to the sanctuary.",
    ctaLabel: "Select Plan",
    features: [
      "Full bespoke strength & conditioning floor access",
      "Complimentary locker & chilled towel service",
      "1 baseline body composition scan",
    ],
  },
  {
    id: "quarterly",
    eyebrow: "02 / QUARTERLY TRANSFORMATION",
    title: "3 Months",
    durationLabel: "90 Days",
    price: "₹12,999",
    cadence: "/ 3 months",
    badge: "Save ₹2,000",
    ctaLabel: "Select Plan",
    features: [
      "Everything in Monthly Access",
      "2 private 1-on-1 Personal Training sessions",
      "Full Thermal Recovery & Sauna lounge access",
    ],
  },
  {
    id: "annual",
    eyebrow: "03 / APEX BLACK VIP",
    title: "1 Year",
    durationLabel: "365 Days",
    price: "₹39,999",
    cadence: "/ year",
    badge: "Most Exclusive",
    tagline: "Unrestricted flagship privilege with private concierge.",
    featured: true,
    ctaLabel: "Join Apex Black",
    features: [
      "Unlimited guest passes for accompanied visits",
      "Priority class & recovery suite booking",
      "Dedicated personal locker with kit laundry",
      "Quarterly nutritional blueprint & DEXA review",
    ],
  },
];

const PRIVILEGE_MATRIX = [
  {
    privilege: "Bespoke Strength & Conditioning Floor",
    monthly: true,
    quarterly: true,
    annual: true,
  },
  {
    privilege: "Luxury Locker & Chilled Towel Service",
    monthly: true,
    quarterly: true,
    annual: true,
  },
  {
    privilege: "Thermal Sauna & 6°C Cold Plunge Suite",
    monthly: false,
    quarterly: true,
    annual: true,
  },
  {
    privilege: "1-on-1 Personal Training Sessions",
    monthly: "Add-On",
    quarterly: "2 Sessions",
    annual: "Priority Concierge",
  },
  {
    privilege: "DEXA Body Composition & Biomarker Review",
    monthly: "1 Baseline",
    quarterly: "1 Baseline",
    annual: "Quarterly Blueprint",
  },
  {
    privilege: "Accompanied Guest Passes",
    monthly: false,
    quarterly: "2 / Quarter",
    annual: "Unlimited",
  },
  {
    privilege: "Dedicated Personal Locker & Kit Laundry",
    monthly: false,
    quarterly: false,
    annual: true,
  },
];

function renderMatrixCell(value: boolean | string, isAnnual?: boolean) {
  if (value === true) {
    return (
      <Check
        className={`w-4 h-4 mx-auto ${
          isAnnual ? "text-warm-amber-glow" : "text-champagne-gold"
        }`}
        aria-label="Included"
      />
    );
  }
  if (value === false) {
    return (
      <Minus
        className="w-4 h-4 mx-auto text-charcoal-border"
        aria-label="Not included"
      />
    );
  }
  return (
    <span
      className={`font-body text-body-md ${
        isAnnual ? "text-warm-amber-glow font-medium" : "text-crisp-white"
      }`}
    >
      {value}
    </span>
  );
}

export default function MembershipsPage() {
  return (
    <main className="flex-1 max-w-7xl mx-auto px-6 lg:px-12 py-section-lg w-full">
      {/* Page Header */}
      <div className="flex flex-col items-center text-center gap-gutter-md mb-section-lg">
        <EditorialReveal immediate delay={0.05}>
          <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
            By Application • All-Access Club Privileges
          </span>
        </EditorialReveal>

        <EditorialReveal immediate delay={0.14}>
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-crisp-white uppercase tracking-[1.4px] md:tracking-[2.2px]">
            PRIVATE MEMBERSHIPS
          </h1>
        </EditorialReveal>

        <EditorialReveal immediate delay={0.22}>
          <p className="font-body text-body-lg text-silver-gray max-w-2xl text-pretty">
            Every tier grants unrestricted access to the strength floor, thermal
            recovery suite, and locker concierge. Select the commitment horizon
            that aligns with your training cycle.
          </p>
        </EditorialReveal>

        {/* Privilege Indicator */}
        <EditorialReveal immediate delay={0.28}>
          <div className="inline-flex flex-wrap items-center justify-center gap-gutter-sm p-1 rounded-sm bg-matte-charcoal border border-champagne-gold/25 mt-gutter-sm">
            <span className="font-body text-label-sm px-4 py-2 rounded-sm bg-elevated-charcoal text-champagne-gold uppercase tracking-[1.6px]">
              All-Access Privileges Included
            </span>
            <span className="font-body text-label-sm px-4 py-2 text-silver-gray uppercase tracking-[1.6px]">
              Prices Inclusive of GST
            </span>
          </div>
        </EditorialReveal>
      </div>

      {/* 3 Interactive Tier Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch mb-section-lg">
        {MEMBERSHIP_TIERS.map((tier, idx) => (
          <EditorialReveal key={tier.id} delay={0.08 * idx} className="h-full">
            <SpotlightCard
              featured={tier.featured}
              cursorMode="inspect"
              cursorLabel="SELECT"
              className={`h-full p-gutter-xl flex flex-col justify-between gap-gutter-xl ${
                tier.featured ? "gold-glow" : ""
              }`}
            >
              <article className="h-full flex flex-col justify-between gap-gutter-xl">
                <div className="flex flex-col gap-gutter-lg">
                  <header className="flex flex-col gap-gutter-xs lg:min-h-[192px]">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-body text-label-sm uppercase tracking-[1.6px] ${
                          tier.featured
                            ? "text-warm-amber-glow"
                            : "text-champagne-gold"
                        }`}
                      >
                        {tier.eyebrow}
                      </span>
                      {tier.featured && tier.badge && (
                        <span className="font-body text-label-sm inline-flex items-center px-2.5 py-1 rounded-sm bg-champagne-gold/15 border border-champagne-gold/50 text-warm-amber-glow uppercase tracking-[1.6px]">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-headline text-headline-md text-crisp-white">
                        {tier.title}
                      </h2>
                      <span className="font-mono text-mono-md text-silver-gray tabular-nums">
                        {tier.durationLabel}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2 pt-gutter-sm">
                      <span
                        className={`font-headline text-display-lg-mobile md:text-display-lg tabular-nums ${
                          tier.featured
                            ? "text-warm-amber-glow"
                            : "text-crisp-white"
                        }`}
                      >
                        {tier.price}
                      </span>
                      <span className="font-body text-body-md text-silver-gray">
                        {tier.cadence}
                      </span>
                    </div>

                    {!tier.featured && tier.badge && (
                      <div className="pt-gutter-xs">
                        <span className="font-body text-label-sm inline-flex items-center px-2.5 py-1 rounded-sm bg-elevated-charcoal border border-champagne-gold/30 text-warm-amber-glow uppercase tracking-[1.6px] tabular-nums">
                          {tier.badge}
                        </span>
                      </div>
                    )}

                    {tier.tagline && (
                      <p className="font-body text-body-md text-silver-gray pt-gutter-xs">
                        {tier.tagline}
                      </p>
                    )}
                  </header>

                  <ul
                    className={`flex flex-col gap-gutter-md border-t pt-gutter-lg ${
                      tier.featured
                        ? "border-champagne-gold/25"
                        : "border-charcoal-border"
                    }`}
                  >
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        {tier.featured ? (
                          <ShieldCheck
                            className="w-4 h-4 text-warm-amber-glow shrink-0 mt-1"
                            aria-hidden="true"
                          />
                        ) : (
                          <Check
                            className="w-4 h-4 text-champagne-gold shrink-0 mt-1"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-body text-body-md text-crisp-white">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <footer>
                  <Link
                    href={`/checkout?plan=${tier.id}`}
                    data-cursor="magnetic"
                    className={`w-full inline-flex items-center justify-center px-6 py-3.5 rounded-sm uppercase font-body text-label-lg tracking-[1.4px] transition-colors duration-state-change ease-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-amber-glow ${
                      tier.featured
                        ? "bg-champagne-gold text-on-champagne-gold hover:bg-warm-amber-glow"
                        : "border border-champagne-gold/50 bg-transparent text-champagne-gold hover:border-warm-amber-glow hover:bg-champagne-gold/10"
                    }`}
                  >
                    {tier.ctaLabel}
                  </Link>
                </footer>
              </article>
            </SpotlightCard>
          </EditorialReveal>
        ))}
      </div>

      {/* Membership Privileges Comparison Matrix */}
      <section aria-labelledby="comparison-heading" className="pt-gutter-lg">
        <EditorialReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md mb-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                Privilege Breakdown
              </span>
              <h2
                id="comparison-heading"
                className="font-headline text-headline-md text-crisp-white uppercase tracking-[1.2px]"
              >
                MEMBERSHIP COMPARISON MATRIX
              </h2>
            </div>
            <span className="font-body text-body-md text-silver-gray">
              All memberships stack duration automatically upon renewal.
            </span>
          </div>
        </EditorialReveal>

        <div className="bg-matte-charcoal border border-champagne-gold/25 rounded overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-charcoal-border bg-elevated-charcoal">
                <th scope="col" className="px-6 py-4 w-2/5">
                  <span className="font-body text-label-sm text-silver-gray uppercase tracking-[1.6px]">
                    Club Privilege
                  </span>
                </th>
                <th scope="col" className="px-6 py-4 text-center">
                  <span className="font-body text-label-sm text-silver-gray uppercase tracking-[1.6px]">
                    1 Month
                  </span>
                </th>
                <th scope="col" className="px-6 py-4 text-center">
                  <span className="font-body text-label-sm text-silver-gray uppercase tracking-[1.6px]">
                    3 Months
                  </span>
                </th>
                <th scope="col" className="px-6 py-4 text-center">
                  <span className="font-body text-label-sm text-warm-amber-glow uppercase tracking-[1.6px]">
                    Apex Black VIP
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-border">
              {PRIVILEGE_MATRIX.map((row) => (
                <tr
                  key={row.privilege}
                  className="hover:bg-elevated-charcoal/40 transition-colors duration-state-change"
                >
                  <td className="px-6 py-4">
                    <span className="font-body text-body-md text-crisp-white">
                      {row.privilege}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {renderMatrixCell(row.monthly)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {renderMatrixCell(row.quarterly)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {renderMatrixCell(row.annual, true)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
