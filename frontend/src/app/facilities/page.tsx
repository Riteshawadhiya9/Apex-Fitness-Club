"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ArchitecturalImage } from "@/components/ui/ArchitecturalImage";

const ZONES = [
  {
    eyebrow: "01 / STRENGTH & CONDITIONING",
    title: "The Iron Sanctuary",
    description:
      "Built around custom matte-black power racks, acoustic deadlift platforms, and a 35-meter Sprintex turf lane under warm linear architectural lighting.",
    image: "/images/stitch/iron-sanctuary.jpg",
    alt: "The Iron Sanctuary strength floor with matte black racks and calibrated barbells",
    imageRight: false,
    specs: [
      "12 Eleiko IPF-calibrated competition racks & lifting platforms",
      "Custom knurled steel dumbbells up to 60 kg in 2.5 kg increments",
      "35m shock-absorbing turf lane with Prowler sleds and Wattbikes",
    ],
  },
  {
    eyebrow: "02 / CONTRAST THERAPY",
    title: "Thermal & Cryo Recovery Suite",
    description:
      "A quiet, dimly lit restoration wing pairing dry-heat Finnish cedar and full-spectrum infrared saunas with precision-chilled slate plunge pools.",
    image: "/images/stitch/thermal-cryo.jpg",
    alt: "Thermal and Cryo Recovery Suite with dark slate plunge pools and warm LED sauna",
    imageRight: true,
    specs: [
      "90°C Finnish cedar sauna & 65°C full-spectrum infrared cabins",
      "Dual 6°C and 10°C dark basalt cold plunge pools with UV filtration",
      "Private Normatec pneumatic compression & red-light lounge",
    ],
  },
  {
    eyebrow: "03 / CLINICAL BIOMETRICS",
    title: "Performance Diagnostics Lab",
    description:
      "Clinical-grade testing removes guesswork from hypertrophy, metabolic conditioning, and longevity programming.",
    image: "/images/stitch/diagnostics-lab.jpg",
    alt: "Performance Diagnostics Lab private studio",
    imageRight: false,
    specs: [
      "Quarterly DEXA body composition & bone mineral density scans",
      "Metabolic cart VO2 max & lactate threshold profiling",
      "Bespoke periodized nutrition & blood biomarker blueprints",
    ],
  },
];

const COACHES = [
  {
    name: "Vikram Deshmukh",
    specialty: "Strength & Hypertrophy",
    bio: "Former national powerlifting coach specializing in structural balance, maximal force output, and lean mass architecture.",
    image: "/images/stitch/coach-1.jpg",
    alt: "Vikram Deshmukh, Head of Strength and Hypertrophy",
  },
  {
    name: "Ananya Rao",
    specialty: "Athletic Conditioning",
    bio: "Sports physiologist leading VO2 max progression, energy system development, and high-output metabolic conditioning.",
    image: "/images/stitch/coach-2.jpg",
    alt: "Ananya Rao, Director of Athletic Conditioning",
  },
  {
    name: "Kabir Malhotra",
    specialty: "Longevity & Mobility",
    bio: "Biomechanics specialist focused on joint longevity, end-range articular strength, and thermal contrast recovery protocols.",
    image: "/images/stitch/coach-3.jpg",
    alt: "Kabir Malhotra, Director of Longevity and Mobility",
  },
];

export default function FacilitiesPage() {
  return (
    <main className="flex-1 bg-obsidian-black">
      {/* Hero Banner */}
      <section className="relative border-b border-champagne-gold/25 bg-obsidian-black overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg flex flex-col items-start gap-gutter-lg">
          <EditorialReveal immediate delay={0.05}>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
              18,000 SQ FT Architectural Sanctuary • Capped at 300 Members
            </span>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.14}>
            <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-crisp-white uppercase text-balance max-w-4xl tracking-[1.6px] md:tracking-[3.2px]">
              ENGINEERED FOR PEAK PERFORMANCE
            </h1>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.22}>
            <p className="font-body text-body-lg text-silver-gray text-pretty max-w-2xl">
              Every square foot is calibrated for uninterrupted output—from
              competition-grade steel and acoustic basalt floors to clinical
              recovery science and private diagnostics. Strictly capped
              membership ensures zero wait times and complete focus.
            </p>
          </EditorialReveal>
        </div>
      </section>

      {/* Zones Showcase */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg flex flex-col gap-section-lg border-b border-champagne-gold/25">
        {ZONES.map((zone) => (
          <div
            key={zone.title}
            className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
          >
            {/* Visual Frame */}
            <div
              data-cursor="inspect"
              data-cursor-label="INSPECT"
              className={`lg:col-span-6 aspect-[4/3] w-full rounded overflow-hidden border border-champagne-gold/25 bg-matte-charcoal ${
                zone.imageRight ? "lg:order-2" : ""
              }`}
            >
              <ArchitecturalImage
                src={zone.image}
                alt={zone.alt}
                className="transition-transform duration-500 ease-out hover:scale-105"
              />
            </div>

            {/* Specifications */}
            <div
              className={`lg:col-span-6 flex flex-col gap-gutter-lg ${
                zone.imageRight ? "lg:order-1" : ""
              }`}
            >
              <EditorialReveal>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                    {zone.eyebrow}
                  </span>
                  <h2 className="font-headline text-headline-lg text-crisp-white uppercase tracking-[1.6px]">
                    {zone.title}
                  </h2>
                </div>
              </EditorialReveal>

              <EditorialReveal delay={0.08}>
                <p className="font-body text-body-lg text-silver-gray text-pretty">
                  {zone.description}
                </p>
              </EditorialReveal>

              <ul className="flex flex-col gap-gutter-sm border-t border-charcoal-border pt-gutter-lg">
                {zone.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-3">
                    <Check
                      className="w-4 h-4 text-champagne-gold shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span className="font-body text-body-md text-crisp-white">
                      {spec}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>

      {/* Elite Coaching Roster */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-section-md">
          <EditorialReveal>
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                Head Performance Directors
              </span>
              <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-crisp-white uppercase tracking-[1.4px] md:tracking-[2.2px]">
                ELITE COACHING ROSTER
              </h2>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.1}>
            <p className="font-body text-body-md text-silver-gray max-w-md text-pretty">
              Each member pairs with a dedicated Performance Director for
              private assessments and periodized programming.
            </p>
          </EditorialReveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {COACHES.map((coach, idx) => (
            <EditorialReveal key={coach.name} delay={0.08 * idx} className="h-full">
              <SpotlightCard className="h-full flex flex-col justify-between">
                <article className="h-full flex flex-col justify-between">
                  <div>
                    <div
                      data-cursor="inspect"
                      data-cursor-label="VIEW"
                      className="aspect-[3/4] w-full overflow-hidden bg-obsidian-black border-b border-champagne-gold/25"
                    >
                      <ArchitecturalImage
                        src={coach.image}
                        alt={coach.alt}
                        className="object-top grayscale contrast-110 transition-all duration-500 hover:grayscale-0 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-gutter-lg flex flex-col gap-gutter-sm">
                      <span className="font-body text-label-sm inline-flex self-start px-2.5 py-1 rounded-sm bg-elevated-charcoal border border-champagne-gold/40 text-champagne-gold uppercase tracking-[1.6px]">
                        {coach.specialty}
                      </span>
                      <h3 className="font-headline text-headline-md text-crisp-white">
                        {coach.name}
                      </h3>
                      <p className="font-body text-body-md text-silver-gray text-pretty">
                        {coach.bio}
                      </p>
                    </div>
                  </div>

                  <footer className="px-gutter-lg pb-gutter-lg pt-gutter-sm">
                    <Link
                      href="/auth"
                      data-cursor="magnetic"
                      className="w-full inline-flex items-center justify-center px-6 py-3 rounded-sm border border-champagne-gold/50 bg-transparent text-champagne-gold uppercase font-body text-label-lg tracking-[1.4px] transition-colors duration-state-change ease-state-change hover:border-warm-amber-glow hover:bg-champagne-gold/10"
                    >
                      Book Private Assessment
                    </Link>
                  </footer>
                </article>
              </SpotlightCard>
            </EditorialReveal>
          ))}
        </div>
      </section>
    </main>
  );
}
