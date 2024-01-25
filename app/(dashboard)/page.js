"use client";

import React from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";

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
        <div className="block space-y-4 w-[400px]">
          <Input error placeholder="Value" />
          <Input placeholder="Value" />
          <Input readOnly={true} placeholder="Value readonly" />
          <Input placeholder="Value disabled" disabled />
          <Input placeholder="Value disabled" disabled size="slim" />
          <Input size="slim" disabled placeholder="Value" />
          <Textarea placeholder="value" />
          <Textarea error />
        </div>
      </div>
    </div>
  );
}
