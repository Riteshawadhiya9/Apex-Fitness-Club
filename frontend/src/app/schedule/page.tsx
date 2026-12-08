"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Clock, Users, CheckCircle2, ArrowRight } from "lucide-react";
import { EditorialReveal } from "@/components/ui/EditorialReveal";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

type DayCode = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

interface StudioSession {
  id: string;
  day: DayCode;
  time: string;
  duration: string;
  title: string;
  discipline: "Strength & Conditioning" | "Hypertrophy Lab" | "Breathwork & Mobility" | "Contrast Recovery";
  coach: string;
  zone: string;
  capacity: number;
  booked: number;
}

const DAYS: { code: DayCode; label: string }[] = [
  { code: "MON", label: "Monday" },
  { code: "TUE", label: "Tuesday" },
  { code: "WED", label: "Wednesday" },
  { code: "THU", label: "Thursday" },
  { code: "FRI", label: "Friday" },
  { code: "SAT", label: "Saturday" },
  { code: "SUN", label: "Sunday" },
];

const STUDIO_TIMETABLE: StudioSession[] = [
  {
    id: "mon-0630",
    day: "MON",
    time: "06:30",
    duration: "60 MIN",
    title: "Barbell Structural Strength",
    discipline: "Strength & Conditioning",
    coach: "Vikram Deshmukh",
    zone: "The Iron Sanctuary",
    capacity: 8,
    booked: 4,
  },
  {
    id: "mon-1800",
    day: "MON",
    time: "18:00",
    duration: "50 MIN",
    title: "Upper Torso Hypertrophy Lab",
    discipline: "Hypertrophy Lab",
    coach: "Vikram Deshmukh",
    zone: "The Iron Sanctuary",
    capacity: 8,
    booked: 6,
  },
  {
    id: "mon-1930",
    day: "MON",
    time: "19:30",
    duration: "45 MIN",
    title: "Thermal Contrast & Breath",
    discipline: "Contrast Recovery",
    coach: "Kabir Malhotra",
    zone: "Thermal & Cryo Suite",
    capacity: 6,
    booked: 3,
  },
  {
    id: "tue-0700",
    day: "TUE",
    time: "07:00",
    duration: "55 MIN",
    title: "VO2 Threshold Ergometers",
    discipline: "Strength & Conditioning",
    coach: "Ananya Rao",
    zone: "Turf & Erg Lane",
    capacity: 10,
    booked: 6,
  },
  {
    id: "tue-1830",
    day: "TUE",
    time: "18:30",
    duration: "45 MIN",
    title: "Articular Mobility & Spine",
    discipline: "Breathwork & Mobility",
    coach: "Kabir Malhotra",
    zone: "Diagnostics Studio",
    capacity: 8,
    booked: 5,
  },
  {
    id: "wed-0630",
    day: "WED",
    time: "06:30",
    duration: "60 MIN",
    title: "Posterior Chain & Hinge",
    discipline: "Hypertrophy Lab",
    coach: "Vikram Deshmukh",
    zone: "The Iron Sanctuary",
    capacity: 8,
    booked: 4,
  },
  {
    id: "wed-1900",
    day: "WED",
    time: "19:00",
    duration: "45 MIN",
    title: "6°C Cold Immersion Protocol",
    discipline: "Contrast Recovery",
    coach: "Kabir Malhotra",
    zone: "Thermal & Cryo Suite",
    capacity: 6,
    booked: 4,
  },
  {
    id: "thu-0700",
    day: "THU",
    time: "07:00",
    duration: "55 MIN",
    title: "Metabolic Power Output",
    discipline: "Strength & Conditioning",
    coach: "Ananya Rao",
    zone: "Turf & Erg Lane",
    capacity: 10,
    booked: 7,
  },
  {
    id: "thu-1830",
    day: "THU",
    time: "18:30",
    duration: "50 MIN",
    title: "Lower Body Force Architecture",
    discipline: "Hypertrophy Lab",
    coach: "Vikram Deshmukh",
    zone: "The Iron Sanctuary",
    capacity: 8,
    booked: 5,
  },
  {
    id: "fri-0730",
    day: "FRI",
    time: "07:30",
    duration: "50 MIN",
    title: "Parasympathetic Breathwork",
    discipline: "Breathwork & Mobility",
    coach: "Kabir Malhotra",
    zone: "Diagnostics Studio",
    capacity: 8,
    booked: 3,
  },
  {
    id: "fri-1800",
    day: "FRI",
    time: "18:00",
    duration: "60 MIN",
    title: "Full-Body Athletic Drive",
    discipline: "Strength & Conditioning",
    coach: "Ananya Rao",
    zone: "The Iron Sanctuary",
    capacity: 8,
    booked: 5,
  },
  {
    id: "sat-0800",
    day: "SAT",
    time: "08:00",
    duration: "60 MIN",
    title: "Saturday Olympic & Sled Club",
    discipline: "Strength & Conditioning",
    coach: "Vikram Deshmukh",
    zone: "Turf & Erg Lane",
    capacity: 10,
    booked: 6,
  },
  {
    id: "sat-1030",
    day: "SAT",
    time: "10:30",
    duration: "50 MIN",
    title: "Weekend Contrast Reset",
    discipline: "Contrast Recovery",
    coach: "Kabir Malhotra",
    zone: "Thermal & Cryo Suite",
    capacity: 6,
    booked: 2,
  },
  {
    id: "sun-0900",
    day: "SUN",
    time: "09:00",
    duration: "60 MIN",
    title: "Sunday Longevity & Fascia Flow",
    discipline: "Breathwork & Mobility",
    coach: "Kabir Malhotra",
    zone: "Diagnostics Studio",
    capacity: 8,
    booked: 4,
  },
];

const STORAGE_KEY = "apex_reserved_classes_v1";

export default function SchedulePage() {
  const [selectedDay, setSelectedDay] = useState<DayCode>("MON");
  const [reservedIds, setReservedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setReservedIds(JSON.parse(raw) as string[]);
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleReserve = (id: string) => {
    setReservedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const daySessions = useMemo(
    () => STUDIO_TIMETABLE.filter((s) => s.day === selectedDay),
    [selectedDay]
  );

  return (
    <main className="flex-1 bg-obsidian-black">
      {/* Hero Header */}
      <section className="border-b border-champagne-gold/25">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg flex flex-col gap-gutter-lg">
          <EditorialReveal immediate delay={0.05}>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
              Small-Group Mastery • Capped at 6–10 Members
            </span>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.12}>
            <h1 className="font-headline text-display-xl-mobile md:text-display-xl text-crisp-white uppercase tracking-[1.6px] md:tracking-[3.2px] max-w-4xl">
              PRIVATE CLASSES &amp; SCHEDULE
            </h1>
          </EditorialReveal>

          <EditorialReveal immediate delay={0.2}>
            <p className="font-body text-body-lg text-silver-gray max-w-2xl text-pretty">
              Every studio session is led by a Head Performance Director with
              deliberate spatial clearance, individualized load calibration, and
              priority recovery access.
            </p>
          </EditorialReveal>
        </div>
      </section>

      {/* Day Filter & Timetable */}
      <section className="max-w-7xl mx-auto px-6 lg:px-12 py-section-lg">
        {/* Day Selector */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md mb-section-md pb-gutter-lg border-b border-champagne-gold/20">
          <div
            role="tablist"
            aria-label="Weekly Studio Schedule"
            className="flex items-center gap-2 overflow-x-auto pb-1"
          >
            {DAYS.map((d) => {
              const active = selectedDay === d.code;
              return (
                <button
                  key={d.code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDay(d.code)}
                  data-cursor="magnetic"
                  className={`px-5 py-2.5 rounded-sm font-body text-label-sm uppercase tracking-[1.4px] border transition-colors shrink-0 ${
                    active
                      ? "bg-champagne-gold text-obsidian-black border-champagne-gold"
                      : "bg-matte-charcoal text-silver-gray border-champagne-gold/20 hover:border-champagne-gold/50 hover:text-crisp-white"
                  }`}
                >
                  {d.code}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 font-mono text-mono-md text-silver-gray">
            <Calendar className="w-4 h-4 text-champagne-gold" />
            <span>
              {DAYS.find((d) => d.code === selectedDay)?.label} · {daySessions.length} Sessions
            </span>
          </div>
        </div>

        {/* Sessions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {daySessions.map((session, idx) => {
            const isReserved = reservedIds.includes(session.id);
            const spotsLeft = Math.max(
              0,
              session.capacity - session.booked - (isReserved ? 1 : 0)
            );

            return (
              <EditorialReveal key={session.id} delay={0.06 * idx} className="h-full">
                <SpotlightCard
                  featured={isReserved}
                  className="h-full p-gutter-lg"
                >
                  <div className="h-full flex flex-col justify-between gap-gutter-lg">
                    <div className="flex flex-col gap-gutter-md">
                      {/* Top Row: Time + Discipline */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-mono-md text-champagne-gold tabular-nums whitespace-nowrap shrink-0">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          {session.time} · {session.duration}
                        </span>
                        <span className="font-body text-[10px] uppercase tracking-[1.2px] px-2.5 py-1 rounded-sm bg-elevated-charcoal border border-champagne-gold/25 text-silver-gray whitespace-nowrap">
                          {session.discipline}
                        </span>
                      </div>

                      {/* Title & Coach */}
                      <div>
                        <h2 className="font-headline text-headline-md text-crisp-white mb-1">
                          {session.title}
                        </h2>
                        <p className="font-body text-body-sm text-silver-gray">
                          Led by <span className="text-crisp-white">{session.coach}</span> ·{" "}
                          {session.zone}
                        </p>
                      </div>
                    </div>

                    {/* Bottom: Capacity + Reserve CTA */}
                    <div className="pt-gutter-md border-t border-charcoal-border flex flex-col gap-gutter-md">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs text-silver-gray tabular-nums">
                        <Users className="w-3.5 h-3.5 text-champagne-gold" />
                        {spotsLeft} / {session.capacity} Spots Left
                      </span>
                      {isReserved && (
                        <span className="inline-flex items-center gap-1 font-body text-[11px] uppercase tracking-[1.2px] text-champagne-gold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Spot Reserved
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleReserve(session.id)}
                      data-cursor="magnetic"
                      className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm font-body text-label-sm uppercase tracking-[1.4px] transition-colors ${
                        isReserved
                          ? "bg-champagne-gold/15 border border-champagne-gold text-champagne-gold hover:bg-champagne-gold/25"
                          : "bg-champagne-gold text-obsidian-black hover:bg-warm-amber-glow"
                      }`}
                    >
                      {isReserved ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Reserved — Tap to Cancel
                        </>
                      ) : (
                        "Reserve Spot"
                      )}
                    </button>
                  </div>
                  </div>
                </SpotlightCard>
              </EditorialReveal>
            );
          })}
        </div>

        {/* Bottom Concierge Callout */}
        <div className="mt-section-lg border border-champagne-gold/25 bg-matte-charcoal rounded-sm p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.6px]">
              Apex Black Priority
            </span>
            <h3 className="font-headline text-headline-md text-crisp-white mt-1">
              Want 14-day advance studio &amp; cryo booking?
            </h3>
            <p className="font-body text-body-md text-silver-gray mt-1">
              Annual Apex Black VIP members receive priority access to all small-group sessions.
            </p>
          </div>
          <Link
            href="/memberships"
            data-cursor="magnetic"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-sm border border-champagne-gold text-champagne-gold font-body text-label-sm uppercase tracking-[1.4px] hover:bg-champagne-gold/10 transition-colors shrink-0"
          >
            <span>Explore Memberships</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
