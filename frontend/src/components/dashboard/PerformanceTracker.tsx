"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Flame, CalendarCheck, Dumbbell, CheckCircle2, Plus } from "lucide-react";

interface TrackerMetrics {
  weightKg: number;
  bodyFatPct: number;
  squatKg: number;
  benchKg: number;
  deadliftKg: number;
  updatedAt: string;
}

interface TrackerState {
  checkIns: string[]; // ISO YYYY-MM-DD dates
  metrics: TrackerMetrics;
  history: TrackerMetrics[];
}

const DEFAULT_METRICS: TrackerMetrics = {
  weightKg: 76.5,
  bodyFatPct: 14.2,
  squatKg: 140,
  benchKg: 100,
  deadliftKg: 180,
  updatedAt: new Date().toISOString().split("T")[0],
};

function todayISO(): string {
  return new Date().toISOString().split("T")[0];
}

function lastNDaysISO(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function computeStreak(checkIns: string[]): number {
  const set = new Set(checkIns);
  let streak = 0;
  const cursor = new Date();
  // If not checked in today yet, start checking from yesterday so active streaks don't drop to 0 mid-day
  if (!set.has(cursor.toISOString().split("T")[0])) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(cursor.toISOString().split("T")[0])) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function PerformanceTracker({ userId }: { userId: string }) {
  const storageKey = `apex_tracker_v1_${userId}`;

  const [state, setState] = useState<TrackerState>(() => ({
    checkIns: [],
    metrics: DEFAULT_METRICS,
    history: [],
  }));
  const [hydrated, setHydrated] = useState(false);

  // Form inputs
  const [weightKg, setWeightKg] = useState(String(DEFAULT_METRICS.weightKg));
  const [bodyFatPct, setBodyFatPct] = useState(String(DEFAULT_METRICS.bodyFatPct));
  const [squatKg, setSquatKg] = useState(String(DEFAULT_METRICS.squatKg));
  const [benchKg, setBenchKg] = useState(String(DEFAULT_METRICS.benchKg));
  const [deadliftKg, setDeadliftKg] = useState(String(DEFAULT_METRICS.deadliftKg));
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as TrackerState;
        setState(parsed);
        setWeightKg(String(parsed.metrics.weightKg));
        setBodyFatPct(String(parsed.metrics.bodyFatPct));
        setSquatKg(String(parsed.metrics.squatKg));
        setBenchKg(String(parsed.metrics.benchKg));
        setDeadliftKg(String(parsed.metrics.deadliftKg));
      } else {
        // Seed a realistic initial 4-day recent attendance pattern for new members
        const days = lastNDaysISO(28);
        const seededCheckIns = [days[19], days[21], days[24], days[26]];
        const initial: TrackerState = {
          checkIns: seededCheckIns,
          metrics: DEFAULT_METRICS,
          history: [DEFAULT_METRICS],
        };
        setState(initial);
        localStorage.setItem(storageKey, JSON.stringify(initial));
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [storageKey]);

  const persist = (next: TrackerState) => {
    setState(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const today = todayISO();
  const checkedInToday = state.checkIns.includes(today);
  const streak = useMemo(() => computeStreak(state.checkIns), [state.checkIns]);
  const last28 = useMemo(() => lastNDaysISO(28), []);
  const monthVisits = useMemo(() => {
    const prefix = today.slice(0, 7);
    return state.checkIns.filter((d) => d.startsWith(prefix)).length;
  }, [state.checkIns, today]);

  const toggleTodayCheckIn = () => {
    const nextCheckIns = checkedInToday
      ? state.checkIns.filter((d) => d !== today)
      : [...state.checkIns, today];
    persist({ ...state, checkIns: nextCheckIns });
  };

  const handleMetricsSubmit = (e: FormEvent) => {
    e.preventDefault();
    const entry: TrackerMetrics = {
      weightKg: Number(weightKg) || state.metrics.weightKg,
      bodyFatPct: Number(bodyFatPct) || state.metrics.bodyFatPct,
      squatKg: Number(squatKg) || state.metrics.squatKg,
      benchKg: Number(benchKg) || state.metrics.benchKg,
      deadliftKg: Number(deadliftKg) || state.metrics.deadliftKg,
      updatedAt: today,
    };
    const nextHistory = [entry, ...state.history].slice(0, 6);
    persist({ ...state, metrics: entry, history: nextHistory });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const bigThreeTotal =
    state.metrics.squatKg + state.metrics.benchKg + state.metrics.deadliftKg;

  const liftBars = [
    { label: "Back Squat", value: state.metrics.squatKg, target: 200 },
    { label: "Bench Press", value: state.metrics.benchKg, target: 140 },
    { label: "Deadlift", value: state.metrics.deadliftKg, target: 240 },
  ];

  if (!hydrated) return null;

  return (
    <div className="space-y-6">
      {/* ── Attendance & Streak Row ─────────────────────────────────────── */}
      <div className="grid xl:grid-cols-12 gap-6">
        {/* Check-in & Streak */}
        <div className="xl:col-span-5 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Club Attendance Streak
              </p>
              <div className="flex items-baseline gap-3">
                <span className="font-headline text-5xl text-champagne-gold tabular-nums">
                  {streak}
                </span>
                <span className="font-body text-body-md text-silver-gray">
                  day{streak === 1 ? "" : "s"} active streak
                </span>
              </div>
            </div>
            <div className="w-11 h-11 rounded-sm bg-champagne-gold/10 border border-champagne-gold/30 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-champagne-gold" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-charcoal-border">
            <div>
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                This Month
              </p>
              <p className="font-mono text-xl text-crisp-white tabular-nums mt-1">
                {monthVisits} visits
              </p>
            </div>
            <div>
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                Big-3 Total
              </p>
              <p className="font-mono text-xl text-champagne-gold tabular-nums mt-1">
                {bigThreeTotal} kg
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTodayCheckIn}
            data-cursor="magnetic"
            className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-sm font-body text-label-sm uppercase tracking-[1.4px] transition-colors ${
              checkedInToday
                ? "bg-champagne-gold/15 border border-champagne-gold text-champagne-gold hover:bg-champagne-gold/25"
                : "bg-champagne-gold text-obsidian-black hover:bg-warm-amber-glow"
            }`}
          >
            {checkedInToday ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Checked In Today ({today})
              </>
            ) : (
              <>
                <CalendarCheck className="w-4 h-4" />
                Log Today&apos;s Club Check-In
              </>
            )}
          </button>
        </div>

        {/* 28-Day Heatmap */}
        <div className="xl:col-span-7 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-headline text-label-lg text-crisp-white uppercase tracking-widest">
                28-Day Consistency Heatmap
              </h2>
              <p className="font-body text-body-sm text-silver-gray mt-0.5">
                Last 4 weeks of floor &amp; recovery check-ins
              </p>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-silver-gray">
              <span className="inline-block w-3 h-3 rounded-sm bg-elevated-charcoal border border-charcoal-border" />
              <span>Rest</span>
              <span className="inline-block w-3 h-3 rounded-sm bg-champagne-gold ml-2" />
              <span>Visited</span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2.5">
            {last28.map((day) => {
              const visited = state.checkIns.includes(day);
              const isToday = day === today;
              return (
                <div
                  key={day}
                  title={`${day} — ${visited ? "Checked In" : "Rest Day"}`}
                  className={`aspect-square rounded-sm border flex flex-col items-center justify-center transition-colors ${
                    visited
                      ? "bg-champagne-gold/90 border-warm-amber-glow text-obsidian-black"
                      : "bg-elevated-charcoal/70 border-charcoal-border text-silver-gray/60"
                  } ${isToday ? "ring-2 ring-champagne-gold ring-offset-2 ring-offset-matte-charcoal" : ""}`}
                >
                  <span className="font-mono text-[11px] tabular-nums font-medium">
                    {day.slice(8)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Body Composition & Strength PR Log ──────────────────────────── */}
      <div className="grid xl:grid-cols-12 gap-6">
        {/* Progress Bars */}
        <div className="xl:col-span-6 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-headline text-label-lg text-crisp-white uppercase tracking-widest">
                Strength &amp; Composition Benchmarks
              </h2>
              <Dumbbell className="w-4 h-4 text-champagne-gold" />
            </div>
            <p className="font-body text-body-sm text-silver-gray">
              Latest scan: {state.metrics.weightKg} kg · {state.metrics.bodyFatPct}% Body Fat
            </p>
          </div>

          <div className="space-y-5">
            {liftBars.map((lift) => {
              const pct = Math.min(100, Math.round((lift.value / lift.target) * 100));
              return (
                <div key={lift.label}>
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="font-body text-body-sm text-crisp-white">
                      {lift.label}
                    </span>
                    <span className="font-mono text-xs text-champagne-gold tabular-nums">
                      {lift.value} kg / {lift.target} kg target ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-elevated-charcoal rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-champagne-gold to-warm-amber-glow rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {state.history.length > 0 && (
            <div className="pt-4 border-t border-charcoal-border">
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Recent PR Snapshots
              </p>
              <div className="space-y-1.5">
                {state.history.slice(0, 3).map((h, i) => (
                  <div
                    key={`${h.updatedAt}-${i}`}
                    className="flex items-center justify-between font-mono text-xs text-silver-gray"
                  >
                    <span>{h.updatedAt}</span>
                    <span className="text-crisp-white tabular-nums">
                      {h.weightKg}kg · {h.bodyFatPct}% BF · S/B/D {h.squatKg}/{h.benchKg}/
                      {h.deadliftKg}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Interactive PR & Composition Form */}
        <form
          onSubmit={handleMetricsSubmit}
          className="xl:col-span-6 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-label-lg text-crisp-white uppercase tracking-widest">
                Log Body Composition &amp; PRs
              </h2>
              <p className="font-body text-body-sm text-silver-gray mt-0.5">
                Update your current metrics and Big-3 1RM lifts
              </p>
            </div>
            {savedToast && (
              <span className="inline-flex items-center gap-1 font-body text-xs text-champagne-gold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-2.5 font-mono text-body-md text-crisp-white focus:border-champagne-gold outline-none"
              />
            </div>
            <div>
              <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Body Fat (%)
              </label>
              <input
                type="number"
                step="0.1"
                value={bodyFatPct}
                onChange={(e) => setBodyFatPct(e.target.value)}
                className="w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-2.5 font-mono text-body-md text-crisp-white focus:border-champagne-gold outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Squat (kg)
              </label>
              <input
                type="number"
                value={squatKg}
                onChange={(e) => setSquatKg(e.target.value)}
                className="w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-2.5 font-mono text-body-md text-crisp-white focus:border-champagne-gold outline-none"
              />
            </div>
            <div>
              <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Bench (kg)
              </label>
              <input
                type="number"
                value={benchKg}
                onChange={(e) => setBenchKg(e.target.value)}
                className="w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-2.5 font-mono text-body-md text-crisp-white focus:border-champagne-gold outline-none"
              />
            </div>
            <div>
              <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                Deadlift (kg)
              </label>
              <input
                type="number"
                value={deadliftKg}
                onChange={(e) => setDeadliftKg(e.target.value)}
                className="w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-2.5 font-mono text-body-md text-crisp-white focus:border-champagne-gold outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            data-cursor="magnetic"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.4px] rounded-sm hover:bg-warm-amber-glow transition-colors"
          >
            <Plus className="w-4 h-4" />
            Save Performance Snapshot
          </button>
        </form>
      </div>
    </div>
  );
}
