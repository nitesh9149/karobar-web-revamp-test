import * as React from "react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

const ToggleButtonGroup = React.forwardRef(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("flex gap-3", className)} {...props} />;
});

ToggleButtonGroup.displayName = "ToggleButtonGroup";

const ToggleButton = React.forwardRef(({ value, ...props }, ref) => {
  return <Button ref={ref} size="2" {...props} />;
});

ToggleButton.displayName = "ToggleButton";

export { ToggleButtonGroup, ToggleButton };
