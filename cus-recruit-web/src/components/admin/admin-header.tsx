"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Logo } from "@/components/ui/logo";
import { btnGhost, btnSecondary } from "@/lib/ui";

export function AdminHeader() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="glass-header backdrop-blur-md sticky top-0 z-40">
      <div className="mx-auto flex h-14 w-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-6">
        <Logo href="/admin" subtitle="Admin Console" />

        <div className="flex items-center gap-2">
          <Link href="/admin/settings" className={btnSecondary}>
            Settings
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className={btnGhost}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </header>
  );
}
