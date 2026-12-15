"use client";

import { BrandLogo } from "@/components/ui/brand-logo";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

import { jakarta, jetbrains, MONO } from "@/components/home/landing/product-ui";

const fieldBase =
  "w-full rounded-[12px] border px-4 py-3.5 text-[15px] text-[#1c1b22] outline-none transition placeholder:text-[#9a98a3]";
const labelClass = "block text-[13px] font-semibold text-[#5e5c68]";
const primaryBtn =
  "w-full rounded-full bg-[#8b5cf6] py-4 text-[15px] font-bold text-white transition hover:bg-[#7a48ee] active:scale-[0.99] disabled:opacity-70";
const linkClass = "text-[13px] font-semibold text-[#8b5cf6] transition hover:text-[#7a48ee]";
const loadingCard =
  "w-full max-w-[440px] rounded-[24px] border border-[#e7e6ec] bg-white px-8 py-16 text-center text-sm text-[#5e5c68]";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deactivated = searchParams.get("deactivated") === "1";

  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(!deactivated);

  useEffect(() => {
    if (deactivated) return;

    let cancelled = false;

    const redirectIfLoggedIn = async () => {
      try {
        const response = await fetch("/api/auth/me");
        const payload = await response.json();
        if (cancelled) return;

        const user = payload.user;
        if (!user) {
          setCheckingSession(false);
          return;
        }

        if (user.role === "platform_admin") {
          router.replace("/admin");
          return;
        }

        if (
          (user.role === "tenant_admin" || user.role === "employee") &&
          user.tenantId
        ) {
          router.replace("/dashboard");
          return;
        }

        setCheckingSession(false);
      } catch {
        if (!cancelled) setCheckingSession(false);
      }
    };

    void redirectIfLoggedIn();
    return () => {
      cancelled = true;
    };
  }, [deactivated, router]);

  const goToPassword = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!email.trim()) {
      setError("Enter your email to continue.");
      return;
    }
    setStep("password");
  };

  const resetToEmail = () => {
    setStep("email");
    setPassword("");
    setError(null);
  };

  const handleSignIn = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = await response.json();

      if (!response.ok) {
        if (payload.needsVerification) {
          const params = new URLSearchParams({
            email: payload.email ?? email,
            name: payload.name ?? "",
          });
          router.push(`/verify-email?${params.toString()}`);
          return;
        }

        throw new Error(payload.message ?? "Failed to sign in.");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return <div className={loadingCard}>Loading…</div>;
  }

  return (
    <div className="w-full max-w-[440px]">
      <div className="flex flex-col gap-2">
        <span
          className={`${MONO} flex items-center gap-2 self-start rounded-full border border-[#e7e6ec] bg-white px-3 py-[7px] text-[10px] font-bold tracking-[0.1em]`}
        >
          <span className="h-[7px] w-[7px] rounded-full bg-[#8b5cf6]" />
          {step === "email" ? "STEP 1 / 2" : "STEP 2 / 2"}
        </span>
        <h1 className="mt-3 text-[clamp(2.25rem,4vw,3rem)] font-bold leading-[1] tracking-[-0.045em]">
          {step === "email" ? (
            <>
              Welcome <span className="text-[#8b5cf6]">back.</span>
            </>
          ) : (
            <>
              Enter your <span className="text-[#8b5cf6]">password.</span>
            </>
          )}
        </h1>
        <p className="text-[15px] leading-[1.6] text-[#5e5c68]">
          {step === "email"
            ? "Sign in to your CUS Recruit workspace to manage jobs, candidates and hiring."
            : "Almost there — confirm it’s you to open your workspace."}
        </p>
      </div>

      <div className="mt-8 rounded-[24px] border border-[#e7e6ec] bg-white p-7 shadow-[0_20px_50px_rgba(28,27,34,0.06)] sm:p-8">
        {deactivated && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
            This company has been deactivated. Contact your platform administrator if you believe
            this is a mistake.
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-[#ffd2d2] bg-[#fff1f1] px-3.5 py-3 text-sm text-[#b33a3a]">
            {error}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={goToPassword} className="flex flex-col gap-5">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Work email</span>
              <input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                required
                placeholder="jane@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${fieldBase} border-[#e7e6ec] bg-white hover:border-[#c9bbf9] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20`}
              />
            </label>
            <button type="submit" className={primaryBtn}>
              Next →
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignIn} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-end justify-between gap-3">
                <span className={labelClass}>Work email</span>
                <button type="button" onClick={resetToEmail} className={linkClass}>
                  Not you?
                </button>
              </div>
              <div className="flex items-center gap-3 rounded-[12px] bg-[#f0eafe] px-4 py-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#8b5cf6] text-[11px] font-bold uppercase text-white">
                  {email.trim().charAt(0) || "?"}
                </span>
                <span className="truncate text-[15px] font-medium">{email}</span>
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Password</span>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                autoFocus
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${fieldBase} border-[#e7e6ec] bg-white hover:border-[#c9bbf9] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20`}
              />
            </label>

            <button type="submit" disabled={loading} className={primaryBtn}>
              {loading ? "Signing in…" : "Sign in →"}
            </button>

            <div className="text-center">
              <Link href={`/forgot-password?email=${encodeURIComponent(email)}`} className={linkClass}>
                Forgot password?
              </Link>
            </div>
          </form>
        )}
      </div>

      <p className="mt-6 text-center text-[14px] text-[#5e5c68]">
        No company account yet?{" "}
        <Link href="/book-a-demo" className="font-semibold text-[#8b5cf6] hover:text-[#7a48ee]">
          Book a demo →
        </Link>
      </p>
    </div>
  );
}

const PIPELINE = [
  ["Applied", 26, 100, "#c9bbf9"],
  ["Screening", 14, 62, "#ff9a9a"],
  ["Interview", 10, 42, "#9ae8f8"],
  ["Offer", 7, 28, "#96f5a8"],
] as const;

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden rounded-[32px] bg-[#8b5cf6] p-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div aria-hidden className="absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full border-[1.5px] border-white/25" />
      <div aria-hidden className="absolute -right-10 -top-16 h-72 w-72 rounded-full border-[1.5px] border-white/20" />

      <div className="relative flex flex-col gap-5">
        <span
          className={`${MONO} self-start rounded-full bg-[#1c1b22] px-3 py-1.5 text-[10px] font-bold tracking-[0.1em]`}
        >
          YOUR HIRING WORKSPACE
        </span>
        <h2 className="max-w-[460px] text-[clamp(2.5rem,3.6vw,3.5rem)] font-bold leading-[1] tracking-[-0.045em]">
          Every hiring activity, in one clear view.
        </h2>
        <p className="max-w-[400px] text-[16px] leading-[1.6] text-white/85">
          Jobs, candidates, interviews and insights — organized for your whole team.
        </p>
      </div>

      <div className="relative flex max-w-[420px] flex-col gap-4 rounded-[24px] bg-white p-6 text-[#1c1b22] shadow-[0_30px_60px_rgba(60,30,140,.3)]">
        <div className="flex items-center justify-between">
          <span className="text-[14px] font-bold">Pipeline · Frontend Lead</span>
          <span className="rounded-full bg-[#96f5a8] px-2.5 py-1 text-[10px] font-bold">● Live</span>
        </div>
        {PIPELINE.map(([label, n, w, c]) => (
          <div key={label} className="grid grid-cols-[76px_minmax(0,1fr)_24px] items-center gap-2.5 text-[12px]">
            <span className="font-semibold text-[#5e5c68]">{label}</span>
            <span className="h-[22px] rounded-[7px] bg-[#f6f3ff]">
              <span className="block h-full rounded-[7px]" style={{ width: `${w}%`, background: c }} />
            </span>
            <span className={`${MONO} text-right text-[11px] font-bold`}>{n}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default function LoginPage() {
  return (
    <div
      className={`${jakarta.variable} ${jetbrains.variable} min-h-screen bg-[#fbfaf8] font-[family-name:var(--font-jakarta)] text-[#1c1b22] antialiased`}
    >
      <div className="mx-auto grid min-h-screen w-full max-w-[1540px] gap-6 p-4 sm:p-6 lg:grid-cols-[1.05fr_1fr]">
        <BrandPanel />

        <div className="flex flex-col">
          <header className="flex items-center justify-between px-2 pt-2 sm:px-6">
            <Link href="/" aria-label="CUS Recruit home">
              <BrandLogo tone="light" className="h-[30px]" priority />
            </Link>
            <Link href="/" className="text-[13px] font-semibold text-[#5e5c68] transition hover:text-[#8b5cf6]">
              ← Back to site
            </Link>
          </header>

          <main className="flex flex-1 items-center justify-center px-2 py-14 sm:px-6">
            <Suspense fallback={<div className={loadingCard}>Loading…</div>}>
              <LoginForm />
            </Suspense>
          </main>

          <footer className="flex justify-center gap-6 pb-4 text-xs text-[#9a98a3]">
            <Link href="/privacy" className="transition hover:text-[#1c1b22]">
              Privacy Policy
            </Link>
            <Link href="/help" className="transition hover:text-[#1c1b22]">
              Help Center
            </Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
