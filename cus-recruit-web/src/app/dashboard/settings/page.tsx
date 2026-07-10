import { ThemeSettingsPanel } from "@/components/settings/theme-settings-panel";
import { PageHeader } from "@/components/ui/page-header";

export default function DashboardSettingsPage() {
  return (
    <div className="animate-fade-up mx-auto w-full max-w-3xl space-y-8">
      <PageHeader
        eyebrow="Settings"
        title="Workspace preferences"
        description="Customize how CUS Recruit looks and feels in your workspace."
      />

      <ThemeSettingsPanel />
    </div>
  );
}
