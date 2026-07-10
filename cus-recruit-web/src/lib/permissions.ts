export const PERMISSIONS = [
  "jobs.manage",
  "applications.manage",
  "offer_letters.manage",
  "onboarding.manage",
  "team.manage",
  "career_site.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const PERMISSION_GROUPS = [
  {
    key: "jobs",
    label: "Jobs",
    description: "Create, edit, publish, and manage job postings",
    permission: "jobs.manage" as Permission,
  },
  {
    key: "applications",
    label: "Applications",
    description: "View and manage candidates across the hiring pipeline",
    permission: "applications.manage" as Permission,
  },
  {
    key: "offer_letters",
    label: "Offer letters",
    description: "Create and send offer letters to candidates",
    permission: "offer_letters.manage" as Permission,
  },
  {
    key: "onboarding",
    label: "Onboarding",
    description: "Manage new hire onboarding workflows",
    permission: "onboarding.manage" as Permission,
  },
  {
    key: "team",
    label: "Team",
    description: "Invite employees and manage their access",
    permission: "team.manage" as Permission,
  },
  {
    key: "career_site",
    label: "Career site",
    description: "Design and publish the public career site",
    permission: "career_site.manage" as Permission,
  },
] as const;

export const ALL_PERMISSIONS: Permission[] = [...PERMISSIONS];

export const PERMISSION_PRESETS = [
  {
    key: "full",
    label: "Full access",
    description: "All areas",
    permissions: ALL_PERMISSIONS,
  },
  {
    key: "recruiter",
    label: "Recruiter",
    description: "Jobs & pipeline",
    permissions: [
      "jobs.manage",
      "applications.manage",
      "offer_letters.manage",
    ] as Permission[],
  },
  {
    key: "hiring_manager",
    label: "Hiring manager",
    description: "Pipeline only",
    permissions: ["applications.manage"] as Permission[],
  },
] as const;

export function isPermission(value: string): value is Permission {
  return PERMISSIONS.includes(value as Permission);
}

export function normalizePermissions(values: string[] | undefined): Permission[] {
  if (!values?.length) return [];
  return values.filter(isPermission);
}

interface PermissionUser {
  role: string;
  permissions?: string[];
}

export function getEffectivePermissions(user: PermissionUser): Permission[] {
  if (user.role === "tenant_admin" || user.role === "platform_admin") {
    return ALL_PERMISSIONS;
  }
  return normalizePermissions(user.permissions);
}

export function hasPermission(
  user: PermissionUser,
  permission: Permission,
): boolean {
  return getEffectivePermissions(user).includes(permission);
}
