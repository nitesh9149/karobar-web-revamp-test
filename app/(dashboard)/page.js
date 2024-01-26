"use client";

import React from "react";
import { Input, Textarea } from "@/components/ui/input";

export default function DashboardIndexPage() {
  return (
    <div>
      <div className="flex items-center justify-between">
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
