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
    const response = await fetch("/api/auth/me");
    const payload = await response.json();

    if (payload.deactivated) {
      setUser(null);
      setTenant(null);
      setLoading(false);
      router.replace("/login?deactivated=1");
      return;
    }

    setUser(payload.user ?? null);
    setTenant(payload.tenant ?? null);
    setLoading(false);
  };

  useEffect(() => {
    void refresh();
  }, []);

  const hasPermission = (permission: Permission) =>
    Boolean(user?.permissions.includes(permission));

  return { user, tenant, loading, hasPermission, refresh };
}
