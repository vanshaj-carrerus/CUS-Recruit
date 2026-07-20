"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

const REGIONS = ["India"];

const fieldBase =
  "w-full rounded-xl border px-4 py-3.5 text-[15px] outline-none transition";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deactivated = searchParams.get("deactivated") === "1";

  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [region, setRegion] = useState("India");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

  return (
    <div className="w-full max-w-[420px]">
      <div className="rounded-2xl border border-black/[0.06] bg-white px-8 py-10 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.2)] sm:px-10">
        <h1 className="text-center text-[1.75rem] font-semibold tracking-tight text-foreground">
          Sign in
        </h1>

        {deactivated && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900">
            This company has been deactivated. Contact your platform administrator if you believe
            this is a mistake.
          </div>
        )}

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={goToPassword} className="mt-8">
            <label htmlFor="email" className="block text-sm text-foreground/55">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${fieldBase} mt-2 border-border bg-white text-foreground focus:border-primary focus:ring-2 focus:ring-primary/30`}
            />
            <button
              type="submit"
              className="mt-5 w-full rounded-xl bg-primary py-3.5 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95"
            >
              Next
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignIn} className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <label htmlFor="email-readonly" className="block text-sm text-foreground/55">
                Email
              </label>
              <button
                type="button"
                onClick={resetToEmail}
                className="text-sm font-medium text-[#b89620] transition hover:text-[#9a7d18]"
              >
                Not you?
              </button>
            </div>
            <input
              id="email-readonly"
              type="email"
              readOnly
              value={email}
              className={`${fieldBase} mt-2 cursor-default border-transparent bg-[#eef2f6] text-foreground`}
            />

            <label htmlFor="region" className="mt-5 block text-sm text-foreground/55">
              Data center region
            </label>
            <div className="relative mt-2">
              <select
                id="region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className={`${fieldBase} appearance-none border-border bg-white pr-10 text-foreground focus:border-primary focus:ring-2 focus:ring-primary/30`}
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <span
                aria-hidden
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground/40"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path
                    d="M3.5 5.25L7 2.5l3.5 2.75M3.5 8.75L7 11.5l3.5-2.75"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </div>

            <label htmlFor="password" className="mt-5 block text-sm text-foreground/55">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              autoFocus
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${fieldBase} mt-2 border-primary bg-white text-foreground focus:border-primary focus:ring-2 focus:ring-primary/30`}
            />

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full rounded-xl bg-primary py-3.5 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-70"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>

            <div className="mt-4 text-center">
              <Link
                href={`/forgot-password?email=${encodeURIComponent(email)}`}
                className="text-sm font-medium text-[#b89620] transition hover:text-[#9a7d18]"
              >
                Forgot password?
              </Link>
            </div>
          </form>
        )}
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-foreground/50">No company account yet?</p>
        <Link
          href="/book-a-demo"
          className="mt-1 inline-block text-sm font-semibold text-[#b89620] underline decoration-[#b89620]/40 underline-offset-4 transition hover:text-[#9a7d18]"
        >
          Book a demo
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="theme-cus-tech relative min-h-screen bg-[#f7f6f2] text-foreground antialiased">
      <Link href="/" className="absolute left-5 top-5 z-10 sm:left-8 sm:top-7">
        <Image
          src="/brand/cus-tech-logo.png"
          alt="CUS Tech"
          width={40}
          height={40}
          className="h-10 w-10 object-contain"
          priority
        />
      </Link>

      <main className="flex min-h-screen flex-col items-center justify-center px-4 py-20">
        <Suspense
          fallback={
            <div className="w-full max-w-[420px] rounded-2xl border border-black/[0.06] bg-white px-8 py-16 text-center text-sm text-foreground/45 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.2)]">
              Loading…
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </main>

      <footer className="absolute inset-x-0 bottom-0 flex justify-center gap-6 px-4 py-5 text-xs text-foreground/40">
        <Link href="/privacy" className="transition hover:text-foreground/70">
          Privacy Policy
        </Link>
        <Link href="/privacy" className="transition hover:text-foreground/70">
          Cookie preferences
        </Link>
      </footer>
    </div>
  );
}
