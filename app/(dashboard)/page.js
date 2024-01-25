"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

export default function DashboardIndexPage() {
  const { setTheme } = useTheme();

  return (
    <div>
      <div className="flex items-center justify-between">
        <Button onClick={() => setTheme("light")}>Light</Button>
        <Button intent="secondary" onClick={() => setTheme("dark")}>
          Dark
        </Button>
        <Button onClick={() => setTheme("classic")}>Semi Light</Button>
      </div>
    </div>
  );
}
