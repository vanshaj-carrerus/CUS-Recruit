import { SettingsTabs } from "@/components/settings/settings-tabs";

/** "Settings" title, subtitle and the section tabs — shared by every settings page. */
export function SettingsHeader() {
  return (
    <div>
      <h1 className="text-[22px] font-bold tracking-[-0.02em] text-foreground">Settings</h1>
      <p className="mt-1 text-[12px] text-foreground/55">Appearance, templates, team and career site.</p>
      <div className="mt-4">
        <SettingsTabs />
      </div>
    </div>
  );
}

/** Centred column every settings page sits in. */
export const SETTINGS_COLUMN = "animate-fade-up w-full";
