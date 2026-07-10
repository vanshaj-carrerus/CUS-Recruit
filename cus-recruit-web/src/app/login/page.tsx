"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";

import { AuthShell } from "@/components/ui/auth-shell";
import { alertError, alertWarning, btnPrimaryFull, inputClass } from "@/lib/ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const deactivated = searchParams.get("deactivated") === "1";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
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
    <form onSubmit={handleSubmit}>
      {deactivated && (
        <div className={`${alertWarning} mb-4`}>
          This company has been deactivated. Contact your platform administrator if
          you believe this is a mistake.
        </div>
      )}

      {error && <div className={`${alertError} mb-4`}>{error}</div>}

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
          <label className="text-sm font-medium text-foreground/80">Password</label>
          <input
            type="password"
            className={`${inputClass} mt-1.5`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
      </div>

      <button type="submit" disabled={loading} className={`${btnPrimaryFull} mt-6`}>
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <button
        type="button"
        onClick={() => {
          const params = new URLSearchParams({
            email,
            purpose: "login",
          });
          router.push(`/verify-email?${params.toString()}`);
        }}
        className="mt-4 w-full text-sm font-medium text-primary transition hover:underline"
      >
        Sign in with email code
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to manage your hiring pipeline"
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-sm text-foreground/50">Loading…</div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
