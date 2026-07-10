"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useRef, useState } from "react";

import { AuthShell } from "@/components/ui/auth-shell";
import { alertError, btnPrimaryFull, inputClass } from "@/lib/ui";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [name, setName] = useState(searchParams.get("name") ?? "");
  const [code, setCode] = useState("");
  const [purpose] = useState<"verification" | "login">(
    searchParams.get("purpose") === "login" ? "login" : "verification",
  );
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const initialSendStarted = useRef(false);

  useEffect(() => {
    const initialEmail = searchParams.get("email");
    const initialName = searchParams.get("name");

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
            name: initialName || undefined,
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
  }, [purpose, searchParams]);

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

      if (purpose === "login") {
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
    <form onSubmit={handleSubmit}>
      {error && <div className={`${alertError} mb-4`}>{error}</div>}

      {message && (
        <div className="alert-success mb-4 rounded-xl px-3.5 py-2.5 text-sm">{message}</div>
      )}

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground/80">Email</label>
          <input
            type="email"
            className={`${inputClass} mt-1.5`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground/80">Verification code</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            className={`${inputClass} mt-1.5 tracking-[0.3em]`}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit code"
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={verifying || sending}
        className={`${btnPrimaryFull} mt-6`}
      >
        {verifying ? "Verifying…" : "Verify email"}
      </button>

      <button
        type="button"
        onClick={() => void handleResend()}
        disabled={sending}
        className="mt-4 w-full text-sm font-medium text-primary transition hover:underline disabled:opacity-60"
      >
        {sending ? "Sending…" : "Resend code"}
      </button>

      <p className="mt-6 text-center text-sm text-foreground/55">
        <Link href="/login" className="font-medium text-primary hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify your email"
      description="Enter the 6-digit code we sent to your inbox"
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-sm text-foreground/50">Loading…</div>
        }
      >
        <VerifyEmailForm />
      </Suspense>
    </AuthShell>
  );
}
