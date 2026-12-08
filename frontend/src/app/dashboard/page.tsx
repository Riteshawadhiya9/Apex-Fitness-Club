"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Apex Fitness Club — Member Dashboard (/dashboard)
// Protected: sidebar tabs (Overview, My Membership, Billing & Invoices, Profile),
// VIP card + QR pass, progress bar, filterable ledger, and Tax Invoice modal.
// ─────────────────────────────────────────────────────────────────────────────

import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  LogOut,
  LayoutDashboard,
  CreditCard,
  User as UserIcon,
  Download,
  CheckCircle2,
  TrendingUp,
  X,
  Printer,
  ShieldCheck,
  KeyRound,
  Ticket,
  Search,
  Loader2,
  AlertCircle,
  Activity,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useAuth } from "@/context/AuthContext";
import { apiGet, apiPatch } from "@/lib/api";
import { PerformanceTracker } from "@/components/dashboard/PerformanceTracker";

// ─── Types ────────────────────────────────────────────────────────────────────

type DashboardTab = "overview" | "membership" | "tracker" | "billing" | "profile";
type PaymentFilter = "all" | "success" | "pending" | "failed";

interface PaymentRecord {
  _id: string;
  date: string;
  planName: string;
  amount: number;
  gstAmount?: number;
  gstin?: string | null;
  orderId?: string;
  paymentId: string;
  status: "success" | "failed" | "pending";
}

// ─── Tier Metadata ────────────────────────────────────────────────────────────

const TIER_PRIVILEGES: Record<string, string[]> = {
  "monthly-access": [
    "Unlimited floor access (05:00 — 23:00)",
    "Luxury locker & eucalyptus towel service",
    "1 complimentary guest pass / month",
    "Digital QR club check-in pass",
  ],
  "quarterly-transform": [
    "All Monthly Access privileges",
    "2 private coaching sessions per cycle",
    "Quarterly VO2 & force-plate diagnostics",
    "3 complimentary guest passes / quarter",
  ],
  "apex-black-annual": [
    "All Quarterly Transformation benefits",
    "Unlimited private coaching access",
    "Priority cryo & thermal suite booking",
    "Dedicated private locker assignment",
    "Annual clinical diagnostics assessment",
    "Unlimited guest passes",
  ],
};

const UPGRADE_TIERS = [
  {
    key: "monthly",
    slug: "monthly-access",
    title: "Monthly Access",
    price: 4999,
    cadence: "/ month",
    duration: "30 Days",
    badge: null,
  },
  {
    key: "quarterly",
    slug: "quarterly-transform",
    title: "Quarterly Transformation",
    price: 12999,
    cadence: "/ 3 months",
    duration: "90 Days",
    badge: "Save ₹2,000",
  },
  {
    key: "annual",
    slug: "apex-black-annual",
    title: "Apex Black VIP",
    price: 39999,
    cadence: "/ year",
    duration: "365 Days",
    badge: "Flagship Tier",
  },
] as const;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function totalDaysForSlug(slug: string | null): number {
  if (!slug) return 30;
  if (slug.includes("annual")) return 365;
  if (slug.includes("quarterly")) return 90;
  return 30;
}

function daysRemaining(endDate: string | null): number {
  if (!endDate) return 0;
  return Math.max(0, Math.ceil((new Date(endDate).getTime() - Date.now()) / 86_400_000));
}

function memberIdFromToken(qrToken: string | null, id: string): string {
  const raw = qrToken ?? id;
  const hex = raw.replace(/[^a-f0-9]/gi, "").toUpperCase().slice(0, 8);
  return `AF-BLK-2026-${hex.padEnd(4, "0").slice(0, 4)}`;
}

function planQueryKey(slug: string | null): "monthly" | "quarterly" | "annual" {
  if (slug?.includes("annual")) return "annual";
  if (slug?.includes("quarterly")) return "quarterly";
  return "monthly";
}

function gstBreakdown(total: number, explicitGst?: number) {
  const gst = typeof explicitGst === "number" ? explicitGst : total - Math.round(total / 1.18);
  const base = total - gst;
  return { base, gst };
}

// ─── Sidebar Nav Config ───────────────────────────────────────────────────────

const SIDE_LINKS: { id: DashboardTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "membership", label: "My Membership", icon: CreditCard },
  { id: "tracker", label: "Performance Tracker", icon: Activity },
  { id: "billing", label: "Billing & Invoices", icon: Download },
  { id: "profile", label: "Profile", icon: UserIcon },
];

const TAB_TITLES: Record<DashboardTab, { title: string; subtitle: string }> = {
  overview: { title: "Member Overview", subtitle: "Active credentials & recent activity" },
  membership: { title: "My Membership", subtitle: "Tier privileges, locker & guest pass balance" },
  tracker: { title: "Performance Tracker", subtitle: "Attendance streak, heatmap & Big-3 PR log" },
  billing: { title: "Billing & Invoices", subtitle: "GST tax invoices & Razorpay ledger" },
  profile: { title: "Member Profile", subtitle: "Identity, contact & club credentials" },
};

// ─── Skeleton Loader ──────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-obsidian-black flex">
      <div className="w-72 border-r border-champagne-gold/25 bg-matte-charcoal p-6 hidden lg:flex flex-col gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-10 bg-elevated-charcoal rounded-sm animate-pulse" />
        ))}
      </div>
      <div className="flex-1 p-8 space-y-6">
        <div className="h-8 w-48 bg-elevated-charcoal rounded-sm animate-pulse" />
        <div className="grid xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 h-72 bg-matte-charcoal rounded-sm animate-pulse" />
          <div className="xl:col-span-5 h-72 bg-matte-charcoal rounded-sm animate-pulse" />
        </div>
        <div className="h-56 bg-matte-charcoal rounded-sm animate-pulse" />
      </div>
    </div>
  );
}

// ─── Tax Invoice Modal ────────────────────────────────────────────────────────

function InvoiceModal({
  payment,
  userName,
  userEmail,
  userPhone,
  memberId,
  onClose,
}: {
  payment: PaymentRecord;
  userName: string;
  userEmail: string;
  userPhone: string;
  memberId: string;
  onClose: () => void;
}) {
  const { base, gst } = gstBreakdown(payment.amount, payment.gstAmount);
  const invoiceNumber = `INV-AF-${payment._id.slice(-6).toUpperCase()}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian-black/85 backdrop-blur-sm p-4 print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="w-full max-w-2xl bg-matte-charcoal border border-champagne-gold/40 rounded-sm shadow-2xl overflow-hidden print:border-none print:shadow-none print:bg-white print:text-black">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-elevated-charcoal border-b border-champagne-gold/20 print:hidden">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-champagne-gold" />
            <span className="font-headline text-label-lg text-crisp-white uppercase tracking-widest">
              Tax Invoice Receipt
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              data-cursor="magnetic"
              className="inline-flex items-center gap-2 px-4 py-2 bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.2px] rounded-sm hover:bg-warm-amber-glow transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice modal"
              className="p-2 text-silver-gray hover:text-crisp-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-7 md:p-8 space-y-6">
          {/* Club Header */}
          <div className="flex items-start justify-between gap-4 border-b border-champagne-gold/20 pb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-sm border border-champagne-gold/60 bg-obsidian-black flex items-center justify-center print:border-black">
                <span className="font-headline text-sm text-champagne-gold tracking-widest print:text-black">
                  AF
                </span>
              </div>
              <div>
                <h2
                  id="invoice-modal-title"
                  className="font-headline text-display-sm text-crisp-white uppercase tracking-widest print:text-black"
                >
                  Apex Fitness Club
                </h2>
                <p className="font-body text-body-sm text-silver-gray print:text-neutral-600">
                  Worli Sea Face, Mumbai 400018 · GSTIN: 27AABCA9876K1Z5
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] print:text-neutral-600">
                Invoice No.
              </p>
              <p className="font-mono text-body-sm text-champagne-gold print:text-black">
                {invoiceNumber}
              </p>
              <p className="font-body text-body-sm text-silver-gray mt-1 print:text-neutral-600">
                {formatDate(payment.date)}
              </p>
            </div>
          </div>

          {/* Billed To & Payment Reference */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-1.5 print:text-neutral-600">
                Billed To
              </p>
              <p className="font-body text-body-md text-crisp-white font-medium print:text-black">
                {userName}
              </p>
              <p className="font-body text-body-sm text-silver-gray print:text-neutral-600">
                {userEmail}
              </p>
              <p className="font-body text-body-sm text-silver-gray print:text-neutral-600">
                +91 {userPhone} · {memberId}
              </p>
              {payment.gstin && (
                <p className="font-mono text-xs text-champagne-gold mt-1 print:text-black">
                  Customer GSTIN: {payment.gstin}
                </p>
              )}
            </div>

            <div className="sm:text-right">
              <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-1.5 print:text-neutral-600">
                Razorpay Reference
              </p>
              <p className="font-mono text-xs text-crisp-white print:text-black">
                Payment ID: {payment.paymentId}
              </p>
              {payment.orderId && (
                <p className="font-mono text-xs text-silver-gray mt-1 print:text-neutral-600">
                  Order ID: {payment.orderId}
                </p>
              )}
              <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full text-xs font-body uppercase tracking-[0.8px] bg-green-500/15 text-green-400 border border-green-500/30 print:border-green-700 print:text-green-800">
                Paid in Full
              </span>
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="border border-champagne-gold/20 rounded-sm overflow-hidden print:border-neutral-300">
            <div className="bg-elevated-charcoal px-4 py-2.5 flex justify-between font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] print:bg-neutral-100 print:text-neutral-700">
              <span>Description</span>
              <span>Amount (INR)</span>
            </div>
            <div className="p-4 space-y-3 bg-obsidian-black/50 print:bg-white">
              <div className="flex justify-between font-body text-body-md text-crisp-white print:text-black">
                <span>{payment.planName} — Membership Subscription</span>
                <span className="font-mono tabular-nums">{formatINR(base)}</span>
              </div>
              <div className="flex justify-between font-body text-body-sm text-silver-gray print:text-neutral-600">
                <span>IGST / CGST + SGST (18%)</span>
                <span className="font-mono tabular-nums">{formatINR(gst)}</span>
              </div>
              <div className="h-px bg-champagne-gold/20 print:bg-neutral-300" />
              <div className="flex justify-between font-headline text-display-sm text-champagne-gold print:text-black">
                <span className="uppercase tracking-wider">Total Paid</span>
                <span className="tabular-nums">{formatINR(payment.amount)}</span>
              </div>
            </div>
          </div>

          <p className="font-body text-body-sm text-silver-gray/60 text-center print:text-neutral-500">
            This is a computer-generated GST tax invoice and does not require a physical signature.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Inner Dashboard (needs searchParams) ────────────────────────────────────

function DashboardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    loading: authLoading,
    logout,
    refreshUser,
    sendPhoneOtp,
    verifyPhoneOtp,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [showWelcome, setShowWelcome] = useState(
    searchParams.get("welcome") === "true"
  );
  const [selectedInvoice, setSelectedInvoice] = useState<PaymentRecord | null>(null);

  // Billing filter state
  const [billingFilter, setBillingFilter] = useState<PaymentFilter>("all");
  const [billingQuery, setBillingQuery] = useState("");

  // Profile form state
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtpCode, setPhoneOtpCode] = useState("");
  const [phoneDevOtp, setPhoneDevOtp] = useState<string | null>(null);
  const [phoneOtpBusy, setPhoneOtpBusy] = useState(false);

  // Route guard
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/auth?redirect=/dashboard");
    }
  }, [authLoading, user, router]);

  // Sync profile form fields when user loads
  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone);
    }
  }, [user]);

  // Fetch payment history
  useEffect(() => {
    if (!user) return;
    apiGet<{ payments: PaymentRecord[] }>("/payment/history")
      .then((d) => setPayments(d.payments ?? []))
      .catch(() => setPayments([]))
      .finally(() => setPaymentsLoading(false));
  }, [user]);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const matchesStatus = billingFilter === "all" || p.status === billingFilter;
      const q = billingQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.planName.toLowerCase().includes(q) ||
        p.paymentId.toLowerCase().includes(q) ||
        (p.orderId?.toLowerCase().includes(q) ?? false);
      return matchesStatus && matchesQuery;
    });
  }, [payments, billingFilter, billingQuery]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setProfileFeedback(null);
    setProfileSaving(true);
    try {
      await apiPatch("/auth/profile", {
        name: profileName,
        phone: profilePhone,
      });
      await refreshUser();
      setProfileFeedback({
        type: "success",
        text: "Profile contact details updated.",
      });
    } catch (err: unknown) {
      setProfileFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSendProfileOtp = async () => {
    if (!profilePhone.trim()) return;
    setProfileFeedback(null);
    setPhoneOtpBusy(true);
    try {
      const res = await sendPhoneOtp(profilePhone);
      setPhoneOtpSent(true);
      setPhoneDevOtp(res.devOtp ?? null);
      setProfileFeedback({ type: "success", text: res.message });
    } catch (err: unknown) {
      setProfileFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to send OTP.",
      });
    } finally {
      setPhoneOtpBusy(false);
    }
  };

  const handleVerifyProfileOtp = async () => {
    if (!phoneOtpCode.trim()) return;
    setProfileFeedback(null);
    setPhoneOtpBusy(true);
    try {
      await verifyPhoneOtp(profilePhone, phoneOtpCode, { purpose: "verify" });
      setPhoneOtpSent(false);
      setPhoneOtpCode("");
      setPhoneDevOtp(null);
      setProfileFeedback({
        type: "success",
        text: "Phone number verified and saved to your profile.",
      });
    } catch (err: unknown) {
      setProfileFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Invalid verification code.",
      });
    } finally {
      setPhoneOtpBusy(false);
    }
  };

  if (authLoading || !user) return <DashboardSkeleton />;

  const { membership } = user;
  const isActive = membership.status === "active";
  const remaining = daysRemaining(membership.endDate);
  const total = totalDaysForSlug(membership.planSlug);
  const percentage = isActive
    ? Math.min(100, Math.round(((total - remaining) / total) * 100))
    : 0;
  const memberId = memberIdFromToken(membership.qrToken, user._id);
  const qrValue = membership.qrToken ?? user._id;
  const currentLocker = isActive ? `#AFBC-${memberId.slice(-4)}` : "Unassigned";
  const guestPassLabel = !isActive
    ? "0 Available"
    : membership.planSlug?.includes("annual")
    ? "Unlimited"
    : membership.planSlug?.includes("quarterly")
    ? "3 / quarter"
    : "1 / month";
  const privileges =
    (membership.planSlug && TIER_PRIVILEGES[membership.planSlug]) ||
    TIER_PRIVILEGES["monthly-access"];
  const tabHeader = TAB_TITLES[activeTab];

  return (
    <div className="min-h-screen bg-obsidian-black flex">
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-72 bg-matte-charcoal border-r border-champagne-gold/25 shrink-0 print:hidden">
        {/* Logo */}
        <div className="p-6 border-b border-champagne-gold/15">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-9 h-9 rounded-sm border border-champagne-gold/60 bg-elevated-charcoal flex items-center justify-center">
              <span className="font-headline text-xs text-champagne-gold tracking-widest">AF</span>
            </div>
            <span className="font-headline text-xs text-crisp-white uppercase tracking-widest">
              APEX FITNESS CLUB
            </span>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1" aria-label="Dashboard Navigation">
          {SIDE_LINKS.map(({ id, label, icon: Icon }) => {
            const isTabActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                data-cursor="magnetic"
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-sm font-body text-label-sm uppercase tracking-[1.2px] transition-colors ${
                  isTabActive
                    ? "bg-champagne-gold/10 text-champagne-gold border border-champagne-gold/25"
                    : "text-silver-gray hover:text-crisp-white hover:bg-elevated-charcoal border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Member Identity Footer */}
        <div className="p-4 border-t border-champagne-gold/15">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-champagne-gold/20 border border-champagne-gold/40 flex items-center justify-center shrink-0">
              <span className="font-headline text-xs text-champagne-gold">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="font-body text-body-sm text-crisp-white truncate">{user.name}</p>
              <p className="font-mono text-xs text-silver-gray/60 truncate">{memberId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-sm font-body text-label-sm text-silver-gray hover:text-red-400 hover:bg-red-500/10 uppercase tracking-[1.2px] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-x-hidden print:hidden">
        {/* Top bar */}
        <header className="border-b border-champagne-gold/15 px-6 md:px-8 py-5 flex items-center justify-between">
          <div>
            <h1 className="font-headline text-display-sm text-crisp-white uppercase tracking-widest">
              {tabHeader.title}
            </h1>
            <p className="font-body text-body-sm text-silver-gray mt-0.5">
              Locker {currentLocker} · {user.email}
            </p>
          </div>
          {/* Mobile logout */}
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign Out"
            className="lg:hidden inline-flex items-center gap-2 font-body text-label-sm text-silver-gray hover:text-red-400 uppercase tracking-[1.2px] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        {/* Mobile Tab Switcher */}
        <div className="lg:hidden border-b border-champagne-gold/15 bg-matte-charcoal px-4 py-2 flex gap-2 overflow-x-auto">
          {SIDE_LINKS.map(({ id, label, icon: Icon }) => {
            const isTabActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-sm font-body text-xs uppercase tracking-[1px] whitespace-nowrap transition-colors ${
                  isTabActive
                    ? "bg-champagne-gold/15 text-champagne-gold border border-champagne-gold/30"
                    : "text-silver-gray hover:text-crisp-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        <main className="p-6 md:p-8 space-y-6">
          {/* Welcome Banner */}
          {showWelcome && (
            <div className="flex items-center justify-between gap-4 bg-champagne-gold/10 border border-champagne-gold/30 rounded-sm px-5 py-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-champagne-gold shrink-0" />
                <p className="font-body text-body-md text-crisp-white">
                  Welcome to Apex Fitness Club, {user.name.split(" ")[0]}! Your membership is now active.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowWelcome(false)}
                className="text-silver-gray hover:text-crisp-white transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              TAB 1: OVERVIEW
              ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "overview" && (
            <>
              <div className="grid xl:grid-cols-12 gap-6">
                {/* VIP Membership Card */}
                <div className="xl:col-span-7 bg-gradient-to-br from-elevated-charcoal via-matte-charcoal to-obsidian-black border border-champagne-gold ring-1 ring-champagne-gold/25 rounded-sm p-7 flex flex-col justify-between min-h-[280px] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 border-l border-b border-champagne-gold/15 rounded-bl-sm" />

                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className={`inline-block w-2 h-2 rounded-full ${
                            isActive ? "bg-green-400" : "bg-silver-gray"
                          }`}
                        />
                        <span className="font-body text-label-sm uppercase tracking-[1.4px] text-silver-gray">
                          {isActive ? "Active Member" : "No Active Plan"}
                        </span>
                      </div>
                      <h2 className="font-headline text-display-md text-champagne-gold uppercase tracking-widest leading-none">
                        {membership.planName?.toUpperCase() ?? "APEX FITNESS CLUB"}
                      </h2>
                    </div>
                    <div className="bg-obsidian-black border border-champagne-gold/40 rounded-sm p-2 shrink-0">
                      <QRCodeSVG
                        value={qrValue}
                        size={96}
                        bgColor="#0A0A0A"
                        fgColor="#C5A059"
                      />
                    </div>
                  </div>

                  <div className="mt-6 space-y-2">
                    <p className="font-headline text-display-sm text-crisp-white uppercase tracking-widest">
                      {user.name}
                    </p>
                    <div className="flex items-end gap-6 flex-wrap">
                      <div>
                        <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-0.5">
                          Member ID
                        </p>
                        <p className="font-mono text-body-sm text-champagne-gold tracking-widest">
                          {memberId}
                        </p>
                      </div>
                      <div>
                        <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-0.5">
                          Valid Until
                        </p>
                        <p className="font-mono text-body-sm text-crisp-white tracking-widest">
                          {formatDate(membership.endDate)}
                        </p>
                      </div>
                      {isActive && (
                        <div>
                          <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-0.5">
                            Guest Passes
                          </p>
                          <p className="font-mono text-body-sm text-crisp-white">
                            {guestPassLabel}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Card */}
                <div className="xl:col-span-5 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 flex flex-col justify-between">
                  {isActive ? (
                    <>
                      <div>
                        <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                          Membership Progress
                        </p>
                        <div className="flex items-baseline gap-3">
                          <span className="font-headline text-5xl text-crisp-white tabular-nums">
                            {remaining}
                          </span>
                          <span className="font-body text-body-md text-silver-gray">
                            days remaining
                          </span>
                        </div>
                        <p className="font-mono text-body-sm text-champagne-gold tabular-nums mt-1">
                          {percentage}% elapsed
                        </p>
                      </div>

                      <div className="my-4">
                        <div className="w-full h-1.5 bg-elevated-charcoal rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-champagne-gold to-warm-amber-glow rounded-full transition-all duration-700"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <p className="font-body text-body-sm text-silver-gray mb-5">
                          Renews{" "}
                          <span className="text-crisp-white">{formatDate(membership.endDate)}</span>
                        </p>
                        <div className="grid grid-cols-2 gap-3">
                          <Link
                            href="/memberships"
                            data-cursor="magnetic"
                            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-champagne-gold/60 text-champagne-gold font-body text-label-sm uppercase tracking-[1.2px] rounded-sm hover:bg-champagne-gold/10 transition-colors"
                          >
                            <TrendingUp className="w-3.5 h-3.5" />
                            Upgrade
                          </Link>
                          <Link
                            href={`/checkout?plan=${planQueryKey(membership.planSlug)}`}
                            data-cursor="magnetic"
                            className="inline-flex items-center justify-center px-4 py-2.5 bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.2px] rounded-sm hover:bg-warm-amber-glow transition-colors"
                          >
                            Renew
                          </Link>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center py-6">
                      <div className="w-14 h-14 rounded-full border border-champagne-gold/30 bg-champagne-gold/10 flex items-center justify-center mb-4">
                        <CreditCard className="w-6 h-6 text-champagne-gold" />
                      </div>
                      <h3 className="font-headline text-display-sm text-crisp-white uppercase tracking-widest mb-2">
                        No Active Plan
                      </h3>
                      <p className="font-body text-body-sm text-silver-gray mb-6 max-w-xs">
                        Choose a membership tier to access the full Apex experience.
                      </p>
                      <Link
                        href="/memberships"
                        data-cursor="magnetic"
                        className="inline-flex items-center justify-center px-6 py-3 bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.2px] rounded-sm hover:bg-warm-amber-glow transition-colors"
                      >
                        View Plans
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Transactions */}
              <section className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm overflow-hidden">
                <div className="bg-elevated-charcoal border-b border-champagne-gold/15 px-6 py-4 flex items-center justify-between">
                  <h2 className="font-headline text-label-lg text-crisp-white uppercase tracking-widest">
                    Transaction History
                  </h2>
                  {payments.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("billing")}
                      className="font-body text-label-sm text-champagne-gold hover:text-warm-amber-glow uppercase tracking-[1.2px] transition-colors"
                    >
                      View All ({payments.length}) →
                    </button>
                  )}
                </div>

                {paymentsLoading ? (
                  <div className="p-8 flex justify-center">
                    <div className="w-6 h-6 border-2 border-champagne-gold/30 border-t-champagne-gold rounded-full animate-spin" />
                  </div>
                ) : payments.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="font-body text-body-md text-silver-gray">
                      No transactions yet.{" "}
                      <Link
                        href="/memberships"
                        className="text-champagne-gold hover:text-warm-amber-glow transition-colors"
                      >
                        Choose a plan
                      </Link>{" "}
                      to get started.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-champagne-gold/15">
                          {["Date", "Plan", "Amount", "Payment ID", "Status", "Invoice"].map((h) => (
                            <th
                              key={h}
                              className="px-5 py-3 font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] whitespace-nowrap"
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {payments.map((p, i) => (
                          <tr
                            key={p._id}
                            className={`border-b border-champagne-gold/10 hover:bg-elevated-charcoal/50 transition-colors ${
                              i === payments.length - 1 ? "border-b-0" : ""
                            }`}
                          >
                            <td className="px-5 py-4 font-body text-body-sm text-silver-gray whitespace-nowrap">
                              {formatDate(p.date)}
                            </td>
                            <td className="px-5 py-4 font-body text-body-sm text-crisp-white whitespace-nowrap">
                              {p.planName}
                            </td>
                            <td className="px-5 py-4 font-mono text-body-sm text-champagne-gold tabular-nums whitespace-nowrap">
                              {formatINR(p.amount)}
                            </td>
                            <td className="px-5 py-4 font-mono text-body-sm text-silver-gray tracking-wider whitespace-nowrap">
                              {p.paymentId}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-body uppercase tracking-[0.8px] ${
                                  p.status === "success"
                                    ? "bg-green-500/15 text-green-400 border border-green-500/30"
                                    : p.status === "failed"
                                    ? "bg-red-500/15 text-red-400 border border-red-500/30"
                                    : "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30"
                                }`}
                              >
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-current" />
                                {p.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              {p.status === "success" && (
                                <button
                                  type="button"
                                  onClick={() => setSelectedInvoice(p)}
                                  data-cursor="magnetic"
                                  className="inline-flex items-center gap-1.5 font-body text-label-sm text-silver-gray hover:text-champagne-gold uppercase tracking-[1px] transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  PDF
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              TAB 2: MY MEMBERSHIP
              ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "membership" && (
            <div className="space-y-6">
              {/* Top Stats Strip */}
              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-5">
                  <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-1">
                    Current Tier
                  </p>
                  <p className="font-headline text-display-sm text-champagne-gold uppercase tracking-wider">
                    {membership.planName ?? "No Active Plan"}
                  </p>
                  <p className="font-mono text-xs text-silver-gray mt-1">
                    Status: {membership.status.toUpperCase()}
                  </p>
                </div>

                <div className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-5">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                      Locker Assignment
                    </p>
                    <KeyRound className="w-4 h-4 text-champagne-gold" />
                  </div>
                  <p className="font-mono text-xl text-crisp-white">{currentLocker}</p>
                  <p className="font-body text-body-sm text-silver-gray mt-1">
                    {isActive ? "Sanctuary Wing · Ready" : "Assigned on activation"}
                  </p>
                </div>

                <div className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-5">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                      Guest Passes
                    </p>
                    <Ticket className="w-4 h-4 text-champagne-gold" />
                  </div>
                  <p className="font-mono text-xl text-crisp-white">{guestPassLabel}</p>
                  <p className="font-body text-body-sm text-silver-gray mt-1">
                    {isActive ? "0 redeemed this cycle" : "Requires active tier"}
                  </p>
                </div>

                <div className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-5">
                  <p className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-1">
                    Validity Window
                  </p>
                  <p className="font-mono text-sm text-crisp-white">
                    {formatDate(membership.startDate)} → {formatDate(membership.endDate)}
                  </p>
                  <p className="font-mono text-xs text-champagne-gold mt-1 tabular-nums">
                    {isActive ? `${remaining} days remaining` : "Inactive"}
                  </p>
                </div>
              </div>

              {/* Privileges & QR Split */}
              <div className="grid xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7">
                  <h2 className="font-headline text-label-lg text-champagne-gold uppercase tracking-widest mb-5">
                    Included Tier Privileges
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    {privileges.map((item) => (
                      <div
                        key={item}
                        className="flex items-start gap-2.5 bg-obsidian-black/50 border border-charcoal-border rounded-sm p-3.5"
                      >
                        <CheckCircle2 className="w-4 h-4 text-champagne-gold shrink-0 mt-0.5" />
                        <span className="font-body text-body-sm text-crisp-white">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 flex flex-col justify-between">
                  <div>
                    <h2 className="font-headline text-label-lg text-crisp-white uppercase tracking-widest mb-2">
                      Manage Membership
                    </h2>
                    <p className="font-body text-body-sm text-silver-gray mb-5">
                      Renewing or upgrading extends your existing end date automatically without losing remaining days.
                    </p>
                  </div>
                  <div className="space-y-3">
                    {UPGRADE_TIERS.map((tier) => {
                      const isCurrent = membership.planSlug === tier.slug && isActive;
                      return (
                        <div
                          key={tier.key}
                          className={`flex items-center justify-between gap-4 p-4 rounded-sm border transition-colors ${
                            isCurrent
                              ? "border-champagne-gold bg-champagne-gold/10"
                              : "border-charcoal-border bg-obsidian-black/60 hover:border-champagne-gold/40"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-headline text-sm text-crisp-white uppercase tracking-wider">
                                {tier.title}
                              </p>
                              {tier.badge && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-body uppercase tracking-wider bg-champagne-gold/15 text-champagne-gold border border-champagne-gold/30">
                                  {tier.badge}
                                </span>
                              )}
                            </div>
                            <p className="font-mono text-xs text-silver-gray mt-0.5">
                              {formatINR(tier.price)} {tier.cadence} · {tier.duration}
                            </p>
                          </div>
                          <Link
                            href={`/checkout?plan=${tier.key}`}
                            data-cursor="magnetic"
                            className={`px-4 py-2 rounded-sm font-body text-xs uppercase tracking-[1.2px] shrink-0 transition-colors ${
                              isCurrent
                                ? "bg-champagne-gold text-obsidian-black hover:bg-warm-amber-glow"
                                : "border border-champagne-gold/60 text-champagne-gold hover:bg-champagne-gold/10"
                            }`}
                          >
                            {isCurrent ? "Renew" : "Select"}
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              TAB 3: PERFORMANCE TRACKER
              ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "tracker" && <PerformanceTracker userId={user._id} />}

          {/* ═══════════════════════════════════════════════════════════════
              TAB 4: BILLING & INVOICES
              ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "billing" && (
            <section className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm overflow-hidden">
              {/* Filter Bar */}
              <div className="bg-elevated-charcoal border-b border-champagne-gold/15 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  {(["all", "success", "pending", "failed"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setBillingFilter(status)}
                      className={`px-3 py-1.5 rounded-sm font-body text-xs uppercase tracking-[1.2px] border transition-colors ${
                        billingFilter === status
                          ? "bg-champagne-gold text-obsidian-black border-champagne-gold"
                          : "bg-obsidian-black/50 text-silver-gray border-charcoal-border hover:text-crisp-white"
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-silver-gray/60 pointer-events-none" />
                  <input
                    type="text"
                    value={billingQuery}
                    onChange={(e) => setBillingQuery(e.target.value)}
                    placeholder="Search plan or Payment ID..."
                    className="w-full bg-obsidian-black border border-charcoal-border rounded-sm pl-9 pr-3 py-2 font-body text-body-sm text-crisp-white placeholder:text-silver-gray/50 focus:border-champagne-gold outline-none"
                  />
                </div>
              </div>

              {paymentsLoading ? (
                <div className="p-10 flex justify-center">
                  <div className="w-6 h-6 border-2 border-champagne-gold/30 border-t-champagne-gold rounded-full animate-spin" />
                </div>
              ) : filteredPayments.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="font-body text-body-md text-silver-gray">
                    {payments.length === 0
                      ? "No billing records yet."
                      : "No transactions match your current filter."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-champagne-gold/15">
                        {[
                          "Date",
                          "Plan",
                          "Base Fee",
                          "18% GST",
                          "Total",
                          "Razorpay IDs",
                          "Status",
                          "Receipt",
                        ].map((h) => (
                          <th
                            key={h}
                            className="px-5 py-3 font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] whitespace-nowrap"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPayments.map((p, i) => {
                        const { base, gst } = gstBreakdown(p.amount, p.gstAmount);
                        return (
                          <tr
                            key={p._id}
                            className={`border-b border-champagne-gold/10 hover:bg-elevated-charcoal/50 transition-colors ${
                              i === filteredPayments.length - 1 ? "border-b-0" : ""
                            }`}
                          >
                            <td className="px-5 py-4 font-body text-body-sm text-silver-gray whitespace-nowrap">
                              {formatDate(p.date)}
                            </td>
                            <td className="px-5 py-4 font-body text-body-sm text-crisp-white whitespace-nowrap">
                              {p.planName}
                            </td>
                            <td className="px-5 py-4 font-mono text-body-sm text-silver-gray tabular-nums whitespace-nowrap">
                              {formatINR(base)}
                            </td>
                            <td className="px-5 py-4 font-mono text-body-sm text-silver-gray tabular-nums whitespace-nowrap">
                              {formatINR(gst)}
                            </td>
                            <td className="px-5 py-4 font-mono text-body-sm text-champagne-gold tabular-nums whitespace-nowrap">
                              {formatINR(p.amount)}
                            </td>
                            <td className="px-5 py-4 font-mono text-xs text-silver-gray whitespace-nowrap">
                              <div>{p.paymentId}</div>
                              {p.orderId && p.orderId !== p.paymentId && (
                                <div className="text-silver-gray/50">{p.orderId}</div>
                              )}
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-body uppercase tracking-[0.8px] ${
                                  p.status === "success"
                                    ? "bg-green-500/15 text-green-400 border border-green-500/30"
                                    : p.status === "failed"
                                    ? "bg-red-500/15 text-red-400 border border-red-500/30"
                                    : "bg-yellow-500/15 text-yellow-400 border border-yellow-500/30"
                                }`}
                              >
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-current" />
                                {p.status}
                              </span>
                            </td>
                            <td className="px-5 py-4 whitespace-nowrap">
                              {p.status === "success" ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedInvoice(p)}
                                  data-cursor="magnetic"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-champagne-gold/40 rounded-sm font-body text-xs text-champagne-gold hover:bg-champagne-gold/10 uppercase tracking-[1px] transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  PDF
                                </button>
                              ) : (
                                <span className="font-mono text-xs text-silver-gray/40">—</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* ═══════════════════════════════════════════════════════════════
              TAB 4: PROFILE
              ═══════════════════════════════════════════════════════════════ */}
          {activeTab === "profile" && (
            <div className="grid xl:grid-cols-12 gap-6">
              {/* Identity Summary */}
              <div className="xl:col-span-5 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-champagne-gold/15 border border-champagne-gold/50 flex items-center justify-center shrink-0">
                    <span className="font-headline text-xl text-champagne-gold">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-headline text-display-sm text-crisp-white uppercase tracking-wider">
                      {user.name}
                    </h2>
                    <p className="font-mono text-xs text-champagne-gold tracking-widest mt-0.5">
                      {memberId}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-champagne-gold/15" />

                <dl className="space-y-4">
                  <div>
                    <dt className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                      Email Address
                    </dt>
                    <dd className="font-body text-body-md text-crisp-white mt-0.5">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                      Phone Number
                    </dt>
                    <dd className="font-mono text-body-md text-crisp-white mt-0.5">
                      +91 {user.phone}
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <dt className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                        Account Role
                      </dt>
                      <dd className="font-mono text-body-sm text-champagne-gold uppercase mt-0.5">
                        {user.role}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                        Membership
                      </dt>
                      <dd className="font-mono text-body-sm text-crisp-white uppercase mt-0.5">
                        {membership.status}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              {/* Editable Contact Form */}
              <form
                onSubmit={handleProfileSave}
                className="xl:col-span-7 bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-7 space-y-5"
              >
                <div>
                  <h2 className="font-headline text-label-lg text-crisp-white uppercase tracking-widest">
                    Update Contact Details
                  </h2>
                  <p className="font-body text-body-sm text-silver-gray mt-1">
                    Keep your club credentials and Razorpay prefill details up to date.
                  </p>
                </div>

                {profileFeedback && (
                  <div
                    className={`flex items-start gap-3 rounded-sm px-4 py-3 border ${
                      profileFeedback.type === "success"
                        ? "bg-green-500/10 border-green-500/30 text-green-400"
                        : "bg-red-500/10 border-red-500/30 text-red-400"
                    }`}
                  >
                    {profileFeedback.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <p className="font-body text-body-sm">{profileFeedback.text}</p>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-3 font-body text-body-md text-crisp-white focus:border-champagne-gold outline-none"
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                        Phone Number
                      </label>
                      {user.phoneVerified && profilePhone === user.phone && (
                        <span className="inline-flex items-center gap-1 font-body text-[11px] uppercase tracking-[1.2px] text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        required
                        value={profilePhone}
                        onChange={(e) => {
                          setProfilePhone(e.target.value);
                          setPhoneOtpSent(false);
                          setPhoneOtpCode("");
                          setPhoneDevOtp(null);
                        }}
                        className="flex-1 bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-3 font-mono text-body-md text-crisp-white focus:border-champagne-gold outline-none"
                      />
                      {(!user.phoneVerified || profilePhone !== user.phone) && (
                        <button
                          type="button"
                          onClick={handleSendProfileOtp}
                          disabled={phoneOtpBusy || !profilePhone.trim()}
                          className="px-4 py-3 rounded-sm border border-champagne-gold/50 text-champagne-gold font-body text-label-sm uppercase tracking-[1.2px] hover:bg-champagne-gold/10 transition-colors disabled:opacity-50 shrink-0"
                        >
                          {phoneOtpBusy ? "…" : phoneOtpSent ? "Resend" : "Verify OTP"}
                        </button>
                      )}
                    </div>

                    {phoneOtpSent && (
                      <div className="mt-3 p-3 rounded-sm bg-obsidian-black border border-champagne-gold/30 space-y-2.5">
                        {phoneDevOtp && (
                          <p className="font-mono text-xs text-warm-amber-glow">
                            Dev Test OTP:{" "}
                            <span className="font-semibold tracking-widest">
                              {phoneDevOtp}
                            </span>
                          </p>
                        )}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={phoneOtpCode}
                            onChange={(e) =>
                              setPhoneOtpCode(e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="6-digit OTP"
                            className="flex-1 bg-matte-charcoal border border-charcoal-border rounded-sm px-3 py-2 font-mono text-body-md text-crisp-white tracking-widest text-center focus:border-champagne-gold outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleVerifyProfileOtp}
                            disabled={phoneOtpBusy}
                            className="px-4 py-2 rounded-sm bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.2px] hover:bg-warm-amber-glow transition-colors shrink-0"
                          >
                            Confirm
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Email Address (Primary Login)
                  </label>
                  <input
                    type="email"
                    value={user.email}
                    readOnly
                    className="w-full bg-obsidian-black/60 border border-charcoal-border rounded-sm px-4 py-3 font-body text-body-md text-silver-gray/60 cursor-not-allowed"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    data-cursor="magnetic"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.2px] rounded-sm hover:bg-warm-amber-glow disabled:opacity-60 transition-colors"
                  >
                    {profileSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Saving…
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* ── Tax Invoice Modal ─────────────────────────────────────────────── */}
      {selectedInvoice && (
        <InvoiceModal
          payment={selectedInvoice}
          userName={user.name}
          userEmail={user.email}
          userPhone={user.phone}
          memberId={memberId}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
}

// ─── Page export with Suspense ────────────────────────────────────────────────

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardInner />
    </Suspense>
  );
}
