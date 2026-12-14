import { BrandColorSettingsPanel } from "@/components/settings/brand-color-settings-panel";
import { BrandLogoSettingsPanel } from "@/components/settings/brand-logo-settings-panel";
import { SETTINGS_COLUMN, SettingsHeader } from "@/components/settings/settings-header";
import { WorkspaceThemeSection } from "@/components/settings/workspace-theme-section";

export default function DashboardSettingsPage() {
  return (
    <div className={SETTINGS_COLUMN}>
      <SettingsHeader />

      <div className="mt-5 rounded-2xl border border-transparent bg-surface p-5 shadow-[0_1px_2px_rgba(17,24,39,0.04)] dark:border-border sm:p-8">
        <h2 className="text-[20px] font-bold tracking-[-0.02em] text-foreground">Workspace preferences</h2>
        <p className="mt-1 text-[12px] text-foreground/55">
          Customize how CUS Recruit looks and feels in your workspace.
        </p>

        <div className="mt-5 space-y-6">
          <WorkspaceThemeSection />
          <BrandLogoSettingsPanel />
          <BrandColorSettingsPanel />
        </div>
      </div>
    </div>
  );
}
