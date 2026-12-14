"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import type { AuthUser, Tenant } from "@/lib/types";
import type { Permission } from "@/lib/permissions";

interface SessionState {
  user: AuthUser | null;
  tenant: Tenant | null;
  loading: boolean;
  hasPermission: (permission: Permission) => boolean;
  refresh: () => Promise<void>;
}

export function useSession(): SessionState {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      // A non-JSON reply (e.g. a 404 page from a stale dev server) must not leave the
      // dashboard spinning forever — treat it as "no session".
      const payload = (await response.json().catch(() => ({}))) as {
        user?: AuthUser | null;
        tenant?: Tenant | null;
        deactivated?: boolean;
      };

      if (payload.deactivated) {
        setUser(null);
        setTenant(null);
        router.replace("/login?deactivated=1");
        return;
      }

      if (!response.ok) {
        console.error(`Session check failed: /api/auth/me returned ${response.status}`);
      }

      setUser(payload.user ?? null);
      setTenant(payload.tenant ?? null);
    } catch (error) {
      console.error("Session check failed", error);
      setUser(null);
      setTenant(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const hasPermission = (permission: Permission) =>
    Boolean(user?.permissions.includes(permission));

  return { user, tenant, loading, hasPermission, refresh };
}
