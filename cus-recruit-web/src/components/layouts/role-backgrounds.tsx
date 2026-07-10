export function TenantAdminBackground() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-primary/[0.06] to-transparent" />
      <div className="bg-tenant-accent absolute -right-32 -top-16 h-96 w-96 rounded-full blur-3xl" />
      <div className="bg-tenant-accent-sm absolute -bottom-20 left-1/4 h-72 w-72 rounded-full blur-3xl" />
      <div className="absolute left-1/2 top-1/4 h-64 w-64 -translate-x-1/2 rounded-full bg-accent/[0.06] blur-3xl" />
    </div>
  );
}
