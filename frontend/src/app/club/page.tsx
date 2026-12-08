"use client";

import Link from "next/link";
import { ArrowRight, Shield, VolumeX, Sparkles, Coffee } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const PILLARS = [
  {
    number: "01",
    title: "Spatial Stillness",
    description:
      "Capped at 300 members so every calibrated rack, turf lane, and plunge pool remains uncrowded at any hour.",
    icon: Shield,
  },
  {
    number: "02",
    title: "Acoustic Discipline",
    description:
      "No tripods, no floor filming, and muted ambient acoustics—preserving total concentration for serious training.",
    icon: VolumeX,
  },
  {
    number: "03",
    title: "Clinical Restoration",
    description:
      "Training intensity is paired with deliberate nervous-system recovery through contrast therapy and micronutrient precision.",
    icon: Sparkles,
  },
];

const FUEL_MENU = [
  {
    category: "Post-Workout Shakes",
    items: [
      {
        name: "Obsidian Cacao Isolate",
        price: "₹520",
        description:
          "38g cold-filtered grass-fed whey isolate, raw Madagascar cacao, Himalayan pink salt, and Ceylon cinnamon.",
        macros: "38G PRO · 6G CARB · 2G FAT",
      },
      {
        name: "Almond Matcha Recovery",
        price: "₹560",
        description:
          "Uji ceremonial matcha, sprouted pea-rice protein, cold-pressed almond milk, L-glutamine, and MCT oil.",
        macros: "32G PRO · 9G CARB · 7G FAT",
      },
      {
        name: "Espresso Creatine Fuel",
        price: "₹490",
        description:
          "Double-origin cold brew, 5g Creapure® micronized creatine, vanilla bean collagen, and grass-fed whey.",
        macros: "34G PRO · 4G CARB · 1G FAT",
      },
    ],
  },
  {
    category: "Adaptogenic Elixirs",
    items: [
      {
        name: "Ashwagandha Night Tonic",
        price: "₹420",
        description:
          "KSM-66 ashwagandha, tart Montmorency cherry, magnesium glycinate, and raw wildflower honey.",
        macros: "0G PRO · 8G CARB · 0G FAT",
      },
      {
        name: "Golden Turmeric Cortisol Shot",
        price: "₹360",
        description:
          "Fresh Alleppey turmeric root, black pepper extract, gingerol, and raw sea buckthorn.",
        macros: "0G PRO · 3G CARB · 0G FAT",
      },
      {
        name: "Electrolyte Slate Mineral Water",
        price: "₹310",
        description:
          "1,000mg sodium, 250mg potassium, 120mg chelated magnesium with cold-pressed yuzu.",
        macros: "0G PRO · 1G CARB · 0G FAT",
      },
    ],
  },
];

export default function ClubPage() {
  return (
    <main className="flex-1 bg-obsidian-black">
      {/* Manifesto Hero */}
      <section className="border-b border-champagne-gold/25">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg flex flex-col gap-gutter-lg">
          <EditorialReveal immediate delay={0.05}>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
              The Club Manifesto • Worli Sea Face, Mumbai
            </span>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.12}>
            <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-crisp-white uppercase tracking-[1.6px] md:tracking-[3.2px] max-w-4xl">
              DISCIPLINE IS ARCHITECTURAL.
            </h1>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.2}>
            <p className="font-body text-body-lg text-silver-gray max-w-2xl text-pretty">
              Apex Fitness Club was conceived as an antidote to commercial gym
              noise—an architectural monolith of honed basalt, warm linear
              light, and calibrated steel built for members who treat physical
              longevity as a craft.
            </p>
          </EditorialReveal>
        </div>
      </section>

      {/* Architectural Philosophy & Etiquette */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg border-b border-champagne-gold/25">
        <div className="mb-section-md">
          <EditorialReveal>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
              Club Etiquette &amp; Standards
            </span>
            <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-crisp-white uppercase tracking-[1.4px] md:tracking-[2.2px] mt-2">
              THE THREE PILLARS
            </h2>
          </EditorialReveal>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <EditorialReveal key={pillar.number} delay={0.08 * idx} className="h-full">
                <SpotlightCard className="h-full p-gutter-xl">
                  <div className="h-full flex flex-col justify-between gap-gutter-lg">
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-md text-champagne-gold">
                          {pillar.number}
                        </span>
                        <Icon className="w-5 h-5 text-champagne-gold" aria-hidden="true" />
                      </div>
                      <h3 className="font-headline text-headline-md text-crisp-white">
                        {pillar.title}
                      </h3>
                      <p className="font-body text-body-md text-silver-gray text-pretty">
                        {pillar.description}
                      </p>
                    </div>
                    <div className="h-px bg-champagne-gold/20" />
                  </div>
                </SpotlightCard>
              </EditorialReveal>
            );
          })}
        </div>
      </section>

      {/* Apex Fuel & Recovery Lounge */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-section-md">
          <EditorialReveal>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px] inline-flex items-center gap-2">
              <Coffee className="w-3.5 h-3.5" />
              Precision Nutrition
            </span>
            <h2 className="font-headline text-display-lg-mobile md:text-display-lg text-crisp-white uppercase tracking-[1.4px] md:tracking-[2.2px] mt-2">
              APEX FUEL &amp; RECOVERY LOUNGE
            </h2>
          </EditorialReveal>

          <EditorialReveal delay={0.1}>
            <p className="font-body text-body-md text-silver-gray max-w-md text-pretty">
              Formulated in-house with zero refined sugars, third-party tested
              isolates, and clinical adaptogens—charged directly to your member
              profile.
            </p>
          </EditorialReveal>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-stretch">
          {FUEL_MENU.map((group, gIdx) => (
            <EditorialReveal key={group.category} delay={0.08 * gIdx} className="h-full">
              <div className="h-full bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-gutter-xl flex flex-col">
                <h3 className="font-headline text-headline-md text-champagne-gold uppercase tracking-wider pb-4 border-b border-champagne-gold/20 mb-6">
                  {group.category}
                </h3>

                <div className="flex-1 grid grid-rows-3 gap-6">
                  {group.items.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-col justify-between pb-5 border-b border-charcoal-border last:border-b-0 last:pb-0"
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-4">
                          <h4 className="font-headline text-base text-crisp-white">
                            {item.name}
                          </h4>
                          <span className="font-mono text-mono-md text-champagne-gold tabular-nums shrink-0">
                            {item.price}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-silver-gray mt-1.5 text-pretty">
                          {item.description}
                        </p>
                      </div>
                      <p className="font-mono text-[11px] text-champagne-gold/80 tracking-wider mt-3">
                        {item.macros}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </EditorialReveal>
          ))}
        </div>

        {/* CTA Strip */}
        <div className="mt-section-lg flex flex-wrap items-center justify-between gap-6 border border-champagne-gold/25 bg-matte-charcoal/70 rounded-sm p-8">
          <div>
            <h3 className="font-headline text-headline-md text-crisp-white">
              Experience the sanctuary in person.
            </h3>
            <p className="font-body text-body-md text-silver-gray mt-1">
              Apply for private membership or review our weekly studio timetable.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/schedule"
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm border border-champagne-gold/50 text-champagne-gold font-body text-label-sm uppercase tracking-[1.4px] hover:bg-champagne-gold/10 transition-colors"
            >
              View Schedule
            </Link>
            <Link
              href="/memberships"
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.4px] hover:bg-warm-amber-glow transition-colors"
            >
              <span>Apply for Membership</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
