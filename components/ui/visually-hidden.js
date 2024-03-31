import { cn } from "@/utils";
import React from "react";

export default function VisuallyHidden({
  as: Tag = "span",
  className,
  ...props
}) {
  return <Tag className={cn("sr-only", className)} {...props} />;
}
