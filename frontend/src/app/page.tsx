"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Dumbbell, Sparkles, Activity } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ArchitecturalImage } from "@/components/ui/ArchitecturalImage";

const HERO_FALLBACK_IMAGE = "/images/stitch/hero.jpg";

const FACILITY_PREVIEWS = [
  {
    title: "The Iron Sanctuary",
    description:
      "Calibrated Eleiko competition plates, matte-black half racks, and custom knurled bars arranged with generous spatial clearance.",
    image: "/images/stitch/iron-sanctuary.jpg",
    alt: "The Iron Sanctuary bespoke strength floor",
    icon: Dumbbell,
  },
  {
    title: "Thermal & Cryo Recovery",
    description:
      "Finnish dry-heat cedar sauna, 6°C dark-slate cold plunge pools, and quiet compression lounges illuminated by warm cove light.",
    image: "/images/stitch/thermal-cryo.jpg",
    alt: "Thermal Recovery and Sauna suite",
    icon: Sparkles,
  },
  {
    title: "Performance Diagnostics Lab",
    description:
      "Dedicated one-on-one strength diagnostics, DEXA body composition tracking, and individualized nutritional programming.",
    image: "/images/stitch/diagnostics-lab.jpg",
    alt: "Performance Diagnostics Lab private studio",
    icon: Activity,
  },
];

export default function HomePage() {
  const heroRef = useRef<HTMLElement>(null);
  const [heroSrc, setHeroSrc] = useState("/images/apex-hero.jpg");
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const handleHeroError = () => {
    if (heroSrc !== HERO_FALLBACK_IMAGE) {
      setHeroSrc(HERO_FALLBACK_IMAGE);
      return;
    }
    setHeroImageFailed(true);
  };

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const parallaxScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  return (
    <main className="flex-1 bg-obsidian-black">
      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative min-h-[760px] lg:min-h-[calc(100vh-5rem)] flex items-center overflow-hidden border-b border-champagne-gold/25"
      >
        {/* Atmospheric Fallback Gradient */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_35%,rgba(197,160,89,0.18),rgba(20,20,22,0.92)_45%,#0A0A0A_85%)]"
        />

        {/* Scroll Parallax Background */}
        {!heroImageFailed && (
          <motion.div
            style={{ y: parallaxY, scale: parallaxScale }}
            className="absolute inset-0 will-change-transform"
          >
            <img
              src={heroSrc}
              alt="Apex Fitness Club monolithic black-stone training sanctuary with warm linear LED lighting"
              onError={handleHeroError}
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}

        {/* Editorial Scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-obsidian-black/95 via-obsidian-black/75 to-obsidian-black/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-obsidian-black via-transparent to-obsidian-black/50"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-section-lg w-full">
          <div className="max-w-2xl flex flex-col gap-gutter-lg">
            <EditorialReveal immediate delay={0.05}>
              <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                Private Sanctuary • Mumbai • Limited to 300 Members
              </span>
            </EditorialReveal>

            <EditorialReveal immediate delay={0.14}>
              <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-crisp-white uppercase text-balance tracking-[1.6px] md:tracking-[3.2px]">
                ELEVATE YOUR STANDARD.
              </h1>
            </EditorialReveal>

            <EditorialReveal immediate delay={0.22}>
              <p className="font-body text-body-lg text-silver-gray text-pretty max-w-prose">
                An architectural sanctuary engineered for private strength
                training, thermal recovery suites, and bespoke performance
                coaching—strictly capped to preserve stillness and focus.
              </p>
            </EditorialReveal>

            <EditorialReveal immediate delay={0.3}>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
                <Link
                  href="/memberships"
                  data-cursor="magnetic"
                  className="inline-flex items-center justify-center px-8 py-4 rounded-sm bg-champagne-gold text-on-champagne-gold uppercase font-body text-label-lg tracking-[1.4px] transition-colors duration-state-change ease-state-change hover:bg-warm-amber-glow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm-amber-glow"
                >
                  Explore Memberships
                </Link>
                <Link
                  href="/facilities"
                  data-cursor="magnetic"
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-sm border border-champagne-gold/30 bg-matte-charcoal/70 backdrop-blur-md text-crisp-white uppercase font-body text-label-lg tracking-[1.4px] hover:border-champagne-gold transition-colors duration-state-change"
                >
                  <span>Tour Facilities</span>
                  <ArrowDown
                    className="w-4 h-4 text-champagne-gold"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </EditorialReveal>
          </div>
        </div>
      </section>

      {/* Philosophy / Club Standard Strip */}
      <section
        id="philosophy"
        className="border-b border-champagne-gold/25 bg-matte-charcoal/50"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-section-md grid grid-cols-1 md:grid-cols-3 gap-gutter-xl md:gap-0 md:divide-x md:divide-champagne-gold/20">
          <EditorialReveal delay={0.05} className="md:pr-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-headline-md text-champagne-gold tabular-nums">
                300
              </span>
              <span className="font-body text-label-sm text-crisp-white uppercase tracking-[1.6px]">
                Member Cap
              </span>
              <p className="font-body text-body-md text-silver-gray text-balance">
                Zero wait times on competition racks or recovery suites.
              </p>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.12} className="md:px-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-headline-md text-champagne-gold tabular-nums">
                18,000 SQ FT
              </span>
              <span className="font-body text-label-sm text-crisp-white uppercase tracking-[1.6px]">
                Monolithic Floor
              </span>
              <p className="font-body text-body-md text-silver-gray text-balance">
                Acoustic basalt stone, warm linear lighting, and custom steel.
              </p>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.19} className="md:pl-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-headline text-headline-md text-champagne-gold tabular-nums">
                05:00 — 23:00
              </span>
              <span className="font-body text-label-sm text-crisp-white uppercase tracking-[1.6px]">
                Private Access
              </span>
              <p className="font-body text-body-md text-silver-gray text-balance">
                Biometric and digital QR pass entry with dedicated valet.
              </p>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* Facilities Preview Grid */}
      <section
        id="facilities"
        className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-section-md">
          <EditorialReveal>
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
                Architectural Spaces
              </span>
              <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-crisp-white uppercase tracking-[1.4px] md:tracking-[2.2px]">
                THE FACILITIES
              </h2>
            </div>
          </EditorialReveal>

          <EditorialReveal delay={0.1}>
            <div className="flex flex-col items-start md:items-end gap-gutter-sm">
              <p className="font-body text-body-md text-silver-gray max-w-md text-pretty md:text-right">
                Three purpose-built environments designed to support peak
                physical output and deliberate nervous-system restoration.
              </p>
              <Link
                href="/facilities"
                data-cursor="magnetic"
                className="inline-flex items-center gap-2 font-body text-label-lg text-champagne-gold hover:text-warm-amber-glow uppercase tracking-[1.4px] transition-colors duration-state-change"
              >
                <span>Inspect All Zones</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </EditorialReveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {FACILITY_PREVIEWS.map((facility, idx) => {
            const Icon = facility.icon;
            return (
              <EditorialReveal key={facility.title} delay={0.08 * idx} className="h-full">
                <Link href="/facilities" className="block h-full">
                  <SpotlightCard
                    cursorMode="inspect"
                    cursorLabel="VIEW"
                    className="h-full flex flex-col justify-between"
                  >
                    <article className="h-full flex flex-col justify-between">
                      <div className="aspect-[4/3] w-full overflow-hidden border-b border-champagne-gold/15">
                        <ArchitecturalImage
                          src={facility.image}
                          alt={facility.alt}
                          className="transition-transform duration-500 ease-out hover:scale-105"
                        />
                      </div>
                      <div className="p-gutter-lg flex flex-col gap-gutter-md flex-1">
                        <header className="flex flex-col items-start gap-2">
                          <Icon
                            className="w-5 h-5 text-champagne-gold shrink-0"
                            aria-hidden="true"
                          />
                          <h3 className="font-headline text-title-lg text-crisp-white">
                            {facility.title}
                          </h3>
                        </header>
                        <p className="font-body text-body-md text-silver-gray text-pretty">
                          {facility.description}
                        </p>
                      </div>
                    </article>
                  </SpotlightCard>
                </Link>
              </EditorialReveal>
            );
          })}
        </div>
      </section>

      {/* Membership Preview Teaser */}
      <section className="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl pb-section-lg">
        <EditorialReveal>
          <SpotlightCard
            featured
            className="p-gutter-xl md:p-section-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-xl"
          >
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-body text-label-sm text-warm-amber-glow uppercase tracking-[1.6px]">
                By Application • 3 Commitment Horizons
              </span>
              <h2 className="font-headline text-headline-lg text-crisp-white uppercase tracking-[1.6px]">
                BEGIN YOUR TENURE AT APEX.
              </h2>
              <p className="font-body text-body-md text-silver-gray text-pretty">
                Select between Monthly Access, Quarterly Transformation, or the
                flagship Apex Black VIP annual privilege with unlimited guest
                passes and dedicated locker concierge.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md shrink-0">
              <Link
                href="/memberships"
                data-cursor="magnetic"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-sm bg-champagne-gold text-on-champagne-gold uppercase font-body text-label-lg tracking-[1.4px] transition-colors duration-state-change ease-state-change hover:bg-warm-amber-glow"
              >
                <span>View Membership Tiers</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </SpotlightCard>
        </EditorialReveal>
      </section>
    </main>
  );
}
