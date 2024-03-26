import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function BrowseCard({ as: Comp = Link, active, ...props }) {
  return (
    <Comp
      className={cn(
        "relative focus-visible:ring-0 focus-visible:bg-surface-primary focus-visible:border-primary outline-none cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6 hover:shadow-3 hover:z-10",
        active
          ? "bg-surface-primary hover:bg-surface-primary-hover  border-primary"
          : "bg-background"
      )}
      {...props}
    />
  );
}
