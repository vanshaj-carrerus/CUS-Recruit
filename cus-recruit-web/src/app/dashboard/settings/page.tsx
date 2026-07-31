import { BrandColorSettingsPanel } from "@/components/settings/brand-color-settings-panel";
import { BrandLogoSettingsPanel } from "@/components/settings/brand-logo-settings-panel";
import { ThemeSettingsPanel } from "@/components/settings/theme-settings-panel";
import { PageHeader } from "@/components/ui/page-header";

export default function DashboardSettingsPage() {
  return (
    <div className="animate-fade-up relative mx-auto w-full max-w-3xl space-y-8">
      <div className="pointer-events-none absolute -left-24 top-0 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 top-32 h-44 w-44 rounded-full bg-primary/5 blur-3xl" />

      <div className="relative space-y-8">
        <PageHeader
          eyebrow="Settings"
          title="Workspace preferences"
          description="Customize how CUS Recruit looks and feels in your workspace."
        />

        <ThemeSettingsPanel />
        <BrandLogoSettingsPanel />
        <BrandColorSettingsPanel />
      </div>
    </div>
  );
}
