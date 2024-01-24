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
      <div>
        <h1>Basic Button</h1>
        <div className="space-y-4">
          <div className="space-x-4">
            <Button size="small">Button</Button>
            <Button size="medium">Button</Button>
            <Button>Button</Button>
            <Button size="large">Button</Button>
          </div>

          <div className="space-x-4">
            <Button intent="secondary" size="small">
              Button
            </Button>
            <Button intent="secondary" size="medium">
              Button
            </Button>
            <Button intent="secondary">Button</Button>
            <Button intent="secondary" size="large">
              Button
            </Button>
          </div>

          <div className="space-x-4">
            <Button intent="primaryAccent" size="small">
              Button
            </Button>
            <Button intent="primaryAccent" size="medium">
              Button
            </Button>
            <Button intent="primaryAccent">Button</Button>
            <Button intent="primaryAccent" size="large">
              Button
            </Button>
          </div>
          <div className="space-x-4">
            <Button intent="outline" size="small">
              Button
            </Button>
            <Button intent="outline" size="medium">
              Button
            </Button>
            <Button intent="outline">Button</Button>
            <Button intent="outline" size="large">
              Button
            </Button>
          </div>
          <div className="space-x-4">
            <Button intent="neutralAccent" size="small">
              Button
            </Button>
            <Button intent="neutralAccent" size="medium">
              Button
            </Button>
            <Button intent="neutralAccent">Button</Button>
            <Button intent="neutralAccent" size="large">
              Button
            </Button>
          </div>
          <div className="space-x-4">
            <Button intent="link" size="none">
              Button
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
