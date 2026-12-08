"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Apex Fitness Club — Checkout Page (/checkout?plan=monthly|quarterly|annual)
// Distraction-free layout: left member details + right order summary + Razorpay
// ─────────────────────────────────────────────────────────────────────────────

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  ChevronRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { apiPost } from "@/lib/api";

// ─── Plan Catalogue ───────────────────────────────────────────────────────────

const PLANS = {
  monthly: {
    slug: "monthly-access",
    title: "Monthly Access",
    cadence: "/ month",
    totalPrice: 4999,
    badge: null,
    inclusions: [
      "Unlimited floor access",
      "Locker & towel service",
      "1 guest pass / month",
      "Member app access",
    ],
  },
  quarterly: {
    slug: "quarterly-transform",
    title: "Quarterly Transformation",
    cadence: "/ 3 months",
    totalPrice: 12999,
    badge: "Best Value",
    inclusions: [
      "All Monthly benefits",
      "2 private coaching sessions",
      "Quarterly performance assessment",
      "3 guest passes",
    ],
  },
  annual: {
    slug: "apex-black-annual",
    title: "Apex Black VIP",
    cadence: "/ year",
    totalPrice: 39999,
    badge: "Flagship Tier",
    inclusions: [
      "All Quarterly benefits",
      "Unlimited coaching access",
      "Cryo & thermal priority booking",
      "Dedicated locker assignment",
      "Annual diagnostics assessment",
      "Unlimited guest passes",
    ],
  },
} as const;

type PlanKey = keyof typeof PLANS;

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
}

// ─── Razorpay window type ─────────────────────────────────────────────────────

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Razorpay: new (options: Record<string, unknown>) => { open(): void };
  }
}

// ─── Inner Component (uses useSearchParams) ───────────────────────────────────

function CheckoutPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const planParam = (searchParams.get("plan") ?? "monthly") as PlanKey;
  const plan = PLANS[planParam] ?? PLANS.monthly;

  // GST calculation — total includes 18% GST
  const base = Math.round(plan.totalPrice / 1.18);
  const gst = plan.totalPrice - base;

  // Form state
  const [startDate, setStartDate] = useState(todayISO());
  const [gstin, setGstin] = useState("");
  const [payLoading, setPayLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Route guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/auth?redirect=/checkout?plan=${planParam}`);
    }
  }, [authLoading, user, planParam, router]);

  // Load Razorpay checkout script
  useEffect(() => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) return;
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    document.head.appendChild(s);
  }, []);

  const handlePay = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setPayLoading(true);

    try {
      // 1. Create order on backend
      const orderData = await apiPost<{
        orderId: string;
        amount: number;
        currency: string;
        keyId: string;
      }>("/payment/create-order", {
        planSlug: plan.slug,
        preferredStartDate: startDate,
        gstin: gstin || undefined,
      });

      // 2. Open Razorpay modal
      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.orderId,
        name: "Apex Fitness Club",
        description: plan.title,
        image: "/favicon.ico",
        theme: { color: "#C5A059", backdrop_color: "rgba(10,10,10,0.95)" },
        prefill: {
          name: user.name,
          email: user.email,
          contact: `+91${user.phone}`,
        },
        modal: { escape: false, animation: true },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          // 3. Verify payment
          await apiPost("/payment/verify", {
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_signature: response.razorpay_signature,
            planSlug: plan.slug,
            preferredStartDate: startDate,
          });
          await refreshUser();
          router.push("/dashboard?welcome=true");
        },
      });

      rzp.open();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Payment initiation failed. Please try again."
      );
    } finally {
      setPayLoading(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-obsidian-black flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-champagne-gold/30 border-t-champagne-gold rounded-full animate-spin" />
      </div>
    );
  }

  const inputClass =
    "w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-3 font-body text-body-md text-crisp-white placeholder:text-silver-gray/50 focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold/40 outline-none transition-all duration-state-change disabled:opacity-50 disabled:cursor-default";

  return (
    <div className="min-h-screen bg-obsidian-black flex flex-col">
      {/* ── Checkout Header ────────────────────────────────────────────────── */}
      <header className="border-b border-champagne-gold/25 px-6 md:px-10 h-18 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm border border-champagne-gold/60 bg-matte-charcoal flex items-center justify-center">
            <span className="font-headline text-xs text-champagne-gold tracking-widest">AF</span>
          </div>
          <span className="font-headline text-sm text-crisp-white uppercase tracking-widest hidden sm:inline">
            APEX FITNESS CLUB
          </span>
        </Link>
        <div className="inline-flex items-center gap-2 font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
          <Lock className="w-3.5 h-3.5 text-champagne-gold" />
          Secure Encrypted Checkout
        </div>
      </header>

      {/* ── Main Content ───────────────────────────────────────────────────── */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 md:px-10 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 font-body text-body-sm text-silver-gray mb-10">
          <Link href="/memberships" className="hover:text-champagne-gold transition-colors">
            Memberships
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-crisp-white">{plan.title}</span>
        </nav>

        <form onSubmit={handlePay} className="grid xl:grid-cols-12 gap-8">
          {/* ── Left: Member Details ─────────────────────────────────────── */}
          <section className="xl:col-span-7 space-y-6">
            <div className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-8">
              <h2 className="font-headline text-display-sm text-crisp-white uppercase tracking-widest mb-6">
                Member Details
              </h2>

              {/* Error */}
              {error && (
                <div className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-sm px-4 py-3">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                  <p className="font-body text-body-sm text-red-400">{error}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={user.name}
                    readOnly
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    readOnly
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={`+91 ${user.phone}`}
                    readOnly
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Preferred Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    min={todayISO()}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={`${inputClass} [color-scheme:dark]`}
                  />
                </div>
              </div>

              {/* Optional GSTIN */}
              <div className="mt-5">
                <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                  GSTIN{" "}
                  <span className="text-silver-gray/50 normal-case tracking-normal font-body">
                    (optional — for business invoices)
                  </span>
                </label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="27AABCU9603R1ZM"
                  maxLength={15}
                  className={`${inputClass} font-mono`}
                />
              </div>
            </div>

            {/* Plan selector shortcut */}
            <div className="bg-elevated-charcoal border border-charcoal-border rounded-sm px-5 py-4 flex items-center justify-between">
              <span className="font-body text-body-sm text-silver-gray">
                Wrong plan?{" "}
              </span>
              <Link
                href="/memberships"
                className="font-body text-label-sm text-champagne-gold uppercase tracking-[1.2px] hover:text-warm-amber-glow transition-colors"
              >
                Change Plan →
              </Link>
            </div>
          </section>

          {/* ── Right: Order Summary ─────────────────────────────────────── */}
          <aside className="xl:col-span-5">
            <div className="bg-matte-charcoal border border-champagne-gold ring-1 ring-champagne-gold/25 rounded-sm p-8 sticky top-24">
              {/* Plan header */}
              <div className="flex items-start justify-between mb-6">
                <div>
                  <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-1">
                    Selected Plan
                  </p>
                  <h3 className="font-headline text-display-sm text-crisp-white uppercase tracking-wider">
                    {plan.title}
                  </h3>
                </div>
                {plan.badge && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-body uppercase tracking-[1px] bg-champagne-gold/15 text-champagne-gold border border-champagne-gold/30">
                    {plan.badge}
                  </span>
                )}
              </div>

              {/* Hairline divider */}
              <div className="h-px bg-champagne-gold/20 mb-6" />

              {/* Price breakdown */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between font-body text-body-md text-silver-gray">
                  <span>Base Fee</span>
                  <span className="tabular-nums">{formatINR(base)}</span>
                </div>
                <div className="flex justify-between font-body text-body-md text-silver-gray">
                  <span>GST (18%)</span>
                  <span className="tabular-nums">{formatINR(gst)}</span>
                </div>
                <div className="h-px bg-charcoal-border" />
                <div className="flex justify-between font-headline text-display-sm text-champagne-gold">
                  <span className="uppercase tracking-wider">Total</span>
                  <span className="tabular-nums">{formatINR(plan.totalPrice)}</span>
                </div>
                <p className="font-body text-body-sm text-silver-gray/60">
                  {plan.cadence} · All-inclusive
                </p>
              </div>

              {/* Inclusions */}
              <div className="mb-8 space-y-2">
                {plan.inclusions.map((item) => (
                  <div key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-champagne-gold shrink-0" />
                    <span className="font-body text-body-sm text-silver-gray">{item}</span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <button
                type="submit"
                disabled={payLoading}
                data-cursor="magnetic"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-champagne-gold text-obsidian-black font-headline text-label-lg uppercase tracking-[1.4px] rounded-sm transition-all duration-state-change hover:bg-warm-amber-glow disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {payLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Initiating Payment…
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Proceed to Pay via Razorpay
                  </>
                )}
              </button>

              {/* Payment method indicators */}
              <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
                {["UPI", "Credit Card", "Net Banking", "Debit Card"].map((m) => (
                  <span
                    key={m}
                    className="font-mono text-xs text-silver-gray/50 uppercase tracking-[1px] border border-charcoal-border rounded px-2 py-0.5"
                  >
                    {m}
                  </span>
                ))}
              </div>
              <p className="text-center font-body text-body-sm text-silver-gray/40 mt-4">
                Payments secured by Razorpay · 256-bit encryption
              </p>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
}

// ─── Page export with Suspense ────────────────────────────────────────────────

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-obsidian-black flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-champagne-gold/30 border-t-champagne-gold rounded-full animate-spin" />
        </div>
      }
    >
      <CheckoutPageInner />
    </Suspense>
  );
}
