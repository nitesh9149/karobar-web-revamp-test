import React from "react";

const SIDEBAR_WIDTH = 236;

export default function SettingsLayout({ children }) {
  return (
    <div className="flex">
      <aside style={{ width: SIDEBAR_WIDTH }} className="flex-shrink-0">
        this is aside
      </aside>
      <div className="flex-grow">{children}</div>
    </div>
  );
}
