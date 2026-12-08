"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Apex Fitness Club — Auth Page (/auth)
// Split-screen: atmospheric left aside + right form card (Sign In / Apply)
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useEffect, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Mail,
  Lock,
  User,
  Phone,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/context/AuthContext";
import { Suspense } from "react";

// ─── Inner component (needs searchParams) ────────────────────────────────────

function AuthPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    user,
    loading: authLoading,
    login,
    loginWithGoogle,
    sendPhoneOtp,
    verifyPhoneOtp,
    register,
  } = useAuth();

  const [tab, setTab] = useState<"signin" | "phone" | "apply">("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sign-in state
  const [siEmail, setSiEmail] = useState("");
  const [siPassword, setSiPassword] = useState("");

  // Phone OTP Sign-In state
  const [otpPhone, setOtpPhone] = useState("");
  const [otpName, setOtpName] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [otpNotice, setOtpNotice] = useState<string | null>(null);

  // Register state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regOtpCode, setRegOtpCode] = useState("");
  const [regPhoneVerified, setRegPhoneVerified] = useState(false);
  const [regDevOtp, setRegDevOtp] = useState<string | null>(null);
  const [regOtpLoading, setRegOtpLoading] = useState(false);

  const redirect = searchParams.get("redirect") ?? "/dashboard";

  // If already authenticated, redirect immediately
  useEffect(() => {
    if (!authLoading && user) {
      router.replace(redirect);
    }
  }, [authLoading, user, redirect, router]);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(siEmail, siPassword);
      router.push(redirect);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Invalid credentials. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendLoginOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setOtpNotice(null);
    setLoading(true);
    try {
      const res = await sendPhoneOtp(otpPhone);
      setOtpSent(true);
      setDevOtpHint(res.devOtp ?? null);
      setOtpNotice(res.message);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to send verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyLoginOtp = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await verifyPhoneOtp(otpPhone, otpCode, {
        purpose: "login",
        name: otpName.trim() || undefined,
      });
      router.push(redirect);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Invalid verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendRegOtp = async () => {
    if (!regPhone.trim()) {
      setError("Please enter a phone number first.");
      return;
    }
    setError(null);
    setRegOtpLoading(true);
    try {
      const res = await sendPhoneOtp(regPhone);
      setRegOtpSent(true);
      setRegDevOtp(res.devOtp ?? null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to send OTP."
      );
    } finally {
      setRegOtpLoading(false);
    }
  };

  const handleVerifyRegOtp = async () => {
    if (!regOtpCode.trim()) {
      setError("Enter the 6-digit OTP to verify your number.");
      return;
    }
    setError(null);
    setRegOtpLoading(true);
    try {
      await verifyPhoneOtp(regPhone, regOtpCode, { purpose: "verify" });
      setRegPhoneVerified(true);
      setRegOtpSent(false);
      setRegDevOtp(null);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Invalid verification code."
      );
    } finally {
      setRegOtpLoading(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register(regName, regEmail, regPhone, regPassword);
      router.push(redirect);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) {
      setError("Google sign-in did not return a credential. Please try again.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle(credential);
      router.push(redirect);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Google authentication failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-obsidian-black border border-charcoal-border rounded-sm px-4 py-3 font-body text-body-md text-crisp-white placeholder:text-silver-gray/50 focus:border-champagne-gold focus:ring-1 focus:ring-champagne-gold/40 outline-none transition-all duration-state-change";

  return (
    <div className="min-h-screen bg-obsidian-black grid lg:grid-cols-2">
      {/* ── Left: Atmospheric Aside ─────────────────────────────────────────── */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden">
        {/* Background Image */}
        <Image
          src="/images/stitch/auth-aside.jpg"
          alt="Apex Fitness Club interior"
          fill
          className="object-cover"
          priority
          unoptimized
        />
        {/* Dark gradient scrim */}
        <div className="absolute inset-0 bg-gradient-to-br from-obsidian-black/90 via-obsidian-black/70 to-obsidian-black/50" />
        {/* Gold vignette left edge */}
        <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-champagne-gold/30 to-transparent" />

        {/* AF Monogram */}
        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-12 h-12 rounded-sm border border-champagne-gold/60 bg-matte-charcoal/80 flex items-center justify-center group-hover:border-champagne-gold transition-colors">
              <span className="font-headline text-sm text-champagne-gold tracking-widest">
                AF
              </span>
            </div>
            <span className="font-headline text-sm text-crisp-white/80 uppercase tracking-widest group-hover:text-crisp-white transition-colors">
              APEX FITNESS CLUB
            </span>
          </Link>
        </div>

        {/* Editorial Quote */}
        <div className="relative z-10">
          <div className="w-8 h-px bg-champagne-gold mb-6" />
          <blockquote className="font-headline text-display-sm text-crisp-white leading-tight max-w-xs">
            &ldquo;DISCIPLINE IS<br />
            ARCHITECTURAL.<br />
            EVERY REP BUILDS<br />
            THE MONUMENT.&rdquo;
          </blockquote>
          <p className="mt-4 font-body text-label-lg text-champagne-gold uppercase tracking-[2px]">
            — Apex Creed
          </p>
        </div>
      </aside>

      {/* ── Right: Form Card ────────────────────────────────────────────────── */}
      <main className="flex flex-col justify-center items-center px-6 py-12 lg:px-16">
        {/* Mobile logo */}
        <div className="lg:hidden mb-10 self-start">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-10 h-10 rounded-sm border border-champagne-gold/60 bg-matte-charcoal flex items-center justify-center">
              <span className="font-headline text-xs text-champagne-gold tracking-widest">AF</span>
            </div>
            <span className="font-headline text-sm text-crisp-white uppercase tracking-widest">
              APEX FITNESS CLUB
            </span>
          </Link>
        </div>

        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-matte-charcoal border border-champagne-gold/25 rounded-sm p-8 md:p-10">
            {/* Tabs */}
            <div
              role="tablist"
              className="flex border-b border-charcoal-border mb-8"
            >
              {(["signin", "phone", "apply"] as const).map((t) => (
                <button
                  key={t}
                  role="tab"
                  aria-selected={tab === t}
                  type="button"
                  onClick={() => {
                    setTab(t);
                    setError(null);
                  }}
                  className={`flex-1 pb-3 font-body text-label-sm sm:text-label-lg uppercase tracking-[1.2px] transition-all duration-state-change border-b-2 -mb-px whitespace-nowrap ${
                    tab === t
                      ? "border-champagne-gold text-champagne-gold"
                      : "border-transparent text-silver-gray hover:text-crisp-white"
                  }`}
                >
                  {t === "signin"
                    ? "Sign In"
                    : t === "phone"
                      ? "Phone OTP"
                      : "Apply"}
                </button>
              ))}
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-6 flex items-start gap-3 bg-red-500/10 border border-red-500/30 rounded-sm px-4 py-3">
                <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
                <p className="font-body text-body-sm text-red-400">{error}</p>
              </div>
            )}

            {/* ── Sign In Form ── */}
            {tab === "signin" && (
              <form onSubmit={handleSignIn} className="space-y-5" noValidate>
                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={siEmail}
                      onChange={(e) => setSiEmail(e.target.value)}
                      placeholder="member@apexclub.in"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                    <input
                      type="password"
                      autoComplete="current-password"
                      required
                      value={siPassword}
                      onChange={(e) => setSiPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  data-cursor="magnetic"
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-champagne-gold text-obsidian-black font-body text-label-lg uppercase tracking-[1.4px] rounded-sm transition-all duration-state-change hover:bg-warm-amber-glow disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Authenticating…
                    </>
                  ) : (
                    "Enter Member Portal"
                  )}
                </button>

                <p className="text-center font-body text-body-sm text-silver-gray pt-2">
                  Not a member?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("apply")}
                    className="text-champagne-gold hover:text-warm-amber-glow underline-offset-2 underline transition-colors"
                  >
                    Apply for access
                  </button>
                </p>
              </form>
            )}

            {/* ── Phone OTP Form ── */}
            {tab === "phone" && (
              <form
                onSubmit={otpSent ? handleVerifyLoginOtp : handleSendLoginOtp}
                className="space-y-5"
                noValidate
              >
                {otpNotice && (
                  <div className="flex items-start gap-3 bg-champagne-gold/10 border border-champagne-gold/30 rounded-sm px-4 py-3">
                    <ShieldCheck className="w-4 h-4 text-champagne-gold mt-0.5 shrink-0" />
                    <div className="font-body text-body-sm text-crisp-white">
                      <p>{otpNotice}</p>
                      {devOtpHint && (
                        <p className="font-mono text-xs text-warm-amber-glow mt-1">
                          Dev Test OTP: <span className="font-semibold tracking-widest">{devOtpHint}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Phone Number
                  </label>
                  <div className="relative flex">
                    <span className="inline-flex items-center px-3 border border-r-0 border-charcoal-border rounded-l-sm bg-elevated-charcoal font-mono text-body-sm text-silver-gray">
                      +91
                    </span>
                    <div className="relative flex-1">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                      <input
                        type="tel"
                        autoComplete="tel"
                        required
                        disabled={otpSent}
                        value={otpPhone}
                        onChange={(e) => setOtpPhone(e.target.value)}
                        placeholder="98765 43210"
                        className={`${inputClass} pl-10 rounded-l-none border-l-0 disabled:opacity-60`}
                      />
                    </div>
                  </div>
                </div>

                {!otpSent && (
                  <div>
                    <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                      Full Name (for new members)
                    </label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                      <input
                        type="text"
                        autoComplete="name"
                        value={otpName}
                        onChange={(e) => setOtpName(e.target.value)}
                        placeholder="Arjun Sharma"
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                )}

                {otpSent && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                        6-Digit Verification Code
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode("");
                          setOtpNotice(null);
                          setDevOtpHint(null);
                        }}
                        className="font-body text-xs text-champagne-gold hover:text-warm-amber-glow underline"
                      >
                        Change number
                      </button>
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="• • • • • •"
                      className={`${inputClass} font-mono tracking-[0.4em] text-center text-lg`}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  data-cursor="magnetic"
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-champagne-gold text-obsidian-black font-body text-label-lg uppercase tracking-[1.4px] rounded-sm transition-all duration-state-change hover:bg-warm-amber-glow disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {otpSent ? "Verifying OTP…" : "Sending OTP…"}
                    </>
                  ) : otpSent ? (
                    "Verify & Enter Portal"
                  ) : (
                    "Send Verification Code"
                  )}
                </button>
              </form>
            )}

            {/* ── Apply Form ── */}
            {tab === "apply" && (
              <form onSubmit={handleRegister} className="space-y-5" noValidate>
                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                    <input
                      type="text"
                      autoComplete="name"
                      required
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Arjun Sharma"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="arjun@example.com"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px]">
                      Phone Number
                    </label>
                    {regPhoneVerified && (
                      <span className="inline-flex items-center gap-1 font-body text-[11px] uppercase tracking-[1.2px] text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="relative flex gap-2">
                    <div className="relative flex flex-1">
                      <span className="inline-flex items-center px-3 border border-r-0 border-charcoal-border rounded-l-sm bg-elevated-charcoal font-mono text-body-sm text-silver-gray">
                        +91
                      </span>
                      <div className="relative flex-1">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                        <input
                          type="tel"
                          autoComplete="tel"
                          required
                          value={regPhone}
                          onChange={(e) => {
                            setRegPhone(e.target.value);
                            setRegPhoneVerified(false);
                            setRegOtpSent(false);
                          }}
                          placeholder="98765 43210"
                          className={`${inputClass} pl-10 rounded-l-none border-l-0`}
                        />
                      </div>
                    </div>
                    {!regPhoneVerified && (
                      <button
                        type="button"
                        onClick={handleSendRegOtp}
                        disabled={regOtpLoading || !regPhone.trim()}
                        className="px-3.5 py-2 rounded-sm border border-champagne-gold/50 text-champagne-gold font-body text-label-sm uppercase tracking-[1.2px] hover:bg-champagne-gold/10 transition-colors disabled:opacity-50 shrink-0"
                      >
                        {regOtpLoading ? "…" : regOtpSent ? "Resend" : "Verify"}
                      </button>
                    )}
                  </div>

                  {regOtpSent && !regPhoneVerified && (
                    <div className="mt-3 p-3 rounded-sm bg-obsidian-black border border-champagne-gold/30 space-y-2.5">
                      {regDevOtp && (
                        <p className="font-mono text-xs text-warm-amber-glow">
                          Dev Test OTP: <span className="font-semibold tracking-widest">{regDevOtp}</span>
                        </p>
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={regOtpCode}
                          onChange={(e) => setRegOtpCode(e.target.value.replace(/\D/g, ""))}
                          placeholder="6-digit OTP"
                          className={`${inputClass} py-2 font-mono tracking-widest text-center`}
                        />
                        <button
                          type="button"
                          onClick={handleVerifyRegOtp}
                          disabled={regOtpLoading}
                          className="px-4 py-2 rounded-sm bg-champagne-gold text-obsidian-black font-body text-label-sm uppercase tracking-[1.2px] hover:bg-warm-amber-glow transition-colors shrink-0"
                        >
                          Confirm
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-body text-label-sm text-silver-gray uppercase tracking-[1.2px] mb-2">
                    Create Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-silver-gray/60 pointer-events-none" />
                    <input
                      type="password"
                      autoComplete="new-password"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  data-cursor="magnetic"
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-champagne-gold text-obsidian-black font-body text-label-lg uppercase tracking-[1.4px] rounded-sm transition-all duration-state-change hover:bg-warm-amber-glow disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting Application…
                    </>
                  ) : (
                    "Submit Application"
                  )}
                </button>

                <p className="text-center font-body text-body-sm text-silver-gray pt-2">
                  Already a member?{" "}
                  <button
                    type="button"
                    onClick={() => setTab("signin")}
                    className="text-champagne-gold hover:text-warm-amber-glow underline-offset-2 underline transition-colors"
                  >
                    Sign in here
                  </button>
                </p>
              </form>
            )}

            {/* ── Google OAuth Divider & Button ── */}
            <div className="mt-6 pt-6 border-t border-charcoal-border">
              <p className="text-center font-body text-label-sm text-silver-gray uppercase tracking-[1.4px] mb-4">
                Or continue with
              </p>
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={(res) => handleGoogleSuccess(res.credential)}
                  onError={() =>
                    setError("Google sign-in was cancelled or failed. Please try again.")
                  }
                  theme="filled_black"
                  size="large"
                  shape="rectangular"
                  text="continue_with"
                  width="340"
                />
              </div>
            </div>
          </div>

          {/* Footer note */}
          <p className="text-center font-body text-body-sm text-silver-gray/50 mt-6">
            By continuing, you agree to Apex Fitness Club&apos;s{" "}
            <span className="text-silver-gray">Terms of Membership</span> and{" "}
            <span className="text-silver-gray">Privacy Policy</span>.
          </p>
        </div>
      </main>
    </div>
  );
}

// ─── Page export with Suspense boundary ──────────────────────────────────────

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-obsidian-black flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-champagne-gold/30 border-t-champagne-gold rounded-full animate-spin" />
        </div>
      }
    >
      <AuthPageInner />
    </Suspense>
  );
}
