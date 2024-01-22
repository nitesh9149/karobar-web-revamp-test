"use client";
import { useTheme } from "next-themes";
import React from "react";

// export const metadata = {
//   title: "Dashboard",
// };

export default function DashboardIndexPage() {
  const { setTheme } = useTheme();
  return (
    <div>
      <div className="flex items-center justify-between">
        <button onClick={() => setTheme("light")}>Light</button>
        <button onClick={() => setTheme("dark")}>Dark</button>
        <button onClick={() => setTheme("semi-light")}>Semi Light</button>
      </div>
    </div>
  );
}
