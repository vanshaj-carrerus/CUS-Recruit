"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { AuthShell } from "@/components/ui/auth-shell";
import { alertError, btnPrimaryFull, inputClass } from "@/lib/ui";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to sign in.");
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Admin sign in"
      description="Platform administration for CUS Recruit"
    >
      <form onSubmit={handleSubmit}>
        {error && <div className={`${alertError} mb-4`}>{error}</div>}

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground/80">Email</label>
            <input
              type="email"
              className={`${inputClass} mt-1.5`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@cusrecruit.com"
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
      </form>
    </AuthShell>
  );
}
