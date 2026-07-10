"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

import { AuthShell } from "@/components/ui/auth-shell";
import type { InvitePreview } from "@/lib/types";
import { alertError, btnPrimaryFull, inputClass } from "@/lib/ui";

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [invite, setInvite] = useState<InvitePreview | null>(null);
  const [loadingInvite, setLoadingInvite] = useState(true);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setInviteError("Invalid invitation link.");
      setLoadingInvite(false);
      return;
    }

    const validate = async () => {
      try {
        const response = await fetch(`/api/auth/accept-invite?token=${token}`);
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.message ?? "Invalid invitation.");
        }

        setInvite(payload.invite);
      } catch (err) {
        setInviteError(
          err instanceof Error ? err.message : "Invalid invitation.",
        );
      } finally {
        setLoadingInvite(false);
      }
    };

    void validate();
  }, [token]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to activate account.");
      }

      if (!invite) {
        throw new Error("Invitation details are unavailable.");
      }

      const params = new URLSearchParams({
        email: invite.email,
        name: invite.name,
      });
      router.push(`/verify-email?${params.toString()}`);
      router.refresh();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to activate account.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInvite) {
    return (
      <div className="py-8 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="mt-4 text-sm text-foreground/55">Validating invitation…</p>
      </div>
    );
  }

  if (inviteError || !invite) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto grid h-12 w-12 place-content-center rounded-full bg-destructive/10 text-destructive">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-foreground">Invitation unavailable</h2>
        <p className="mt-2 text-sm text-foreground/55">{inviteError}</p>
        <Link
          href="/login"
          className="mt-6 inline-block text-sm font-medium text-primary hover:underline"
        >
          Go to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="mb-6 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3">
        <p className="page-eyebrow">{invite.companyName}</p>
        <p className="mt-1.5 text-sm text-foreground/70">
          Hi {invite.name}, set a password for <strong>{invite.email}</strong>
        </p>
      </div>

      {formError && <div className={`${alertError} mb-4`}>{formError}</div>}

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground/80">Password</label>
          <input
            type="password"
            className={`${inputClass} mt-1.5`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground/80">Confirm password</label>
          <input
            type="password"
            className={`${inputClass} mt-1.5`}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
      </div>

      <button type="submit" disabled={submitting} className={`${btnPrimaryFull} mt-6`}>
        {submitting ? "Activating account…" : "Activate account"}
      </button>
    </form>
  );
}

export default function AcceptInvitePage() {
  return (
    <AuthShell
      title="Accept invitation"
      description="Create your password to access your company workspace"
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-sm text-foreground/50">Loading…</div>
        }
      >
        <AcceptInviteForm />
      </Suspense>
    </AuthShell>
  );
}
