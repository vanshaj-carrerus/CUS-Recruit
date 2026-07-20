"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";

const fieldBase =
  "w-full rounded-xl border px-4 py-3.5 text-[15px] outline-none transition";

const linkAccent =
  "text-sm font-medium text-[#b89620] transition hover:text-[#9a7d18]";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [name] = useState(searchParams.get("name") ?? "");
  const [code, setCode] = useState("");
  const [purpose] = useState<"verification" | "login">(
    searchParams.get("purpose") === "login" ? "login" : "verification",
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const initialSendStarted = useRef(false);

  const isLoginPurpose = purpose === "login";

  useEffect(() => {
    const initialEmail = searchParams.get("email");
    if (!initialEmail || initialSendStarted.current) return;
    initialSendStarted.current = true;

    const sendInitialCode = async () => {
      setSending(true);
      setError(null);

      try {
        const response = await fetch("/api/auth/send-verification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: initialEmail,
            name: name || undefined,
            purpose,
          }),
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error ?? "Failed to send verification code.");
        }

        setMessage(
          payload.previewCode
            ? `Development mode: your code is ${payload.previewCode}`
            : "Verification code sent to your email.",
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to send verification code.",
        );
      } finally {
        setSending(false);
      }
    };

    void sendInitialCode();
  }, [name, purpose, searchParams]);

  const handleResend = async () => {
    if (!email) {
      setError("Email is required.");
      return;
    }

    setSending(true);
    setError(null);
    setMessage(null);

    try {
      const response = await fetch("/api/auth/send-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: name || undefined, purpose }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to resend verification code.");
      }

      setMessage(
        payload.previewCode
          ? `Development mode: your code is ${payload.previewCode}`
          : "A new verification code has been sent.",
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to resend verification code.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setVerifying(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, purpose }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Verification failed.");
      }

      if (isLoginPurpose) {
        router.push("/dashboard");
      } else {
        router.push("/login");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="w-full max-w-[420px]">
      <div className="rounded-2xl border border-black/[0.06] bg-white px-8 py-10 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.2)] sm:px-10">
        <h1 className="text-center text-[1.75rem] font-semibold tracking-tight text-foreground">
          {isLoginPurpose ? "Forgot password" : "Verify your email"}
        </h1>
        <p className="mt-2 text-center text-sm text-foreground/50">
          Enter the 6-digit code we sent to your inbox
        </p>

        {error && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8">
          <label htmlFor="email" className="block text-sm text-foreground/55">
            Email
          </label>
          <input
            id="email"
            type="email"
            readOnly={Boolean(searchParams.get("email"))}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={`${fieldBase} mt-2 ${
              searchParams.get("email")
                ? "cursor-default border-transparent bg-[#eef2f6] text-foreground"
                : "border-border bg-white text-foreground focus:border-primary focus:ring-2 focus:ring-primary/30"
            }`}
          />

          <label htmlFor="code" className="mt-5 block text-sm text-foreground/55">
            Verification code
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            autoFocus
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            className={`${fieldBase} mt-2 border-primary bg-white tracking-[0.3em] text-foreground placeholder:tracking-normal focus:border-primary focus:ring-2 focus:ring-primary/30`}
          />

          <button
            type="submit"
            disabled={verifying || sending}
            className="mt-5 w-full rounded-xl bg-primary py-3.5 text-[15px] font-semibold text-primary-foreground transition hover:brightness-95 disabled:opacity-70"
          >
            {verifying
              ? isLoginPurpose
                ? "Signing in…"
                : "Verifying…"
              : isLoginPurpose
                ? "Sign in"
                : "Verify email"}
          </button>

          <div className="mt-4 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => void handleResend()}
              disabled={sending}
              className={`${linkAccent} disabled:opacity-60`}
            >
              {sending ? "Sending…" : "Resend code"}
            </button>
            <Link href="/login" className={linkAccent}>
              Back to sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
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
          <VerifyEmailForm />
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
