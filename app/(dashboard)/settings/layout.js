import React from "react";

const SIDEBAR_WIDTH = 236;

export default function SettingsLayout({ children }) {
  return (
    <div className="flex h-full">
      <aside className="bg-background" style={{ width: SIDEBAR_WIDTH }}>
        This is the aside
      </aside>
      <div className="min-h-0 overflow-y-auto flex-1">{children}</div>
    </div>
  );
}
