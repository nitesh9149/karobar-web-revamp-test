import { SettingSidebar } from "@/components/settings/setting-sidebar";

export default function SettingsLayout({ children }) {
  return (
    <div className="h-full flex bg-surface">
      <SettingSidebar />
      <div className="min-h-0 min-w-0 bg-secondary scrollbar-medium overflow-y-auto flex-1">
        {children}
      </div>
    </div>
  );
}
