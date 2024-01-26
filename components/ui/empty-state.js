import { cn } from "@/lib/utils";
import React from "react";

function Empty({ className, ...props }) {
  return <div className={cn("max-w-5xl mx-auto", className)} {...props} />;
}

function EmptyTitle({ as: Tag = "h1", className, ...props }) {
  return (
    <Tag
      className={cn(
        "text-18 font-semibold text-default text-center",
        className
      )}
      {...props}
    />
  );
}

function EmptyDescription({ as: Tag = "p", className, ...props }) {
  return (
    <Tag
      className={cn(
        "text-16 mt-1.5 text-default-secondary font-normal text-center",
        className
      )}
      {...props}
    />
  );
}

function EmptyFooter({ className, ...props }) {
  return (
    <div
      className={cn("flex mt-4 gap-x-3 items-center justify-center", className)}
      {...props}
    />
  );
}

export { Empty, EmptyTitle, EmptyDescription, EmptyFooter };
