import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef(
  (
    { className, type, size, readOnly = false, error = false, ...props },
    ref
  ) => {
    return (
      <input
        type={type}
        className={cn(
          "flex self-stretch items-center h-11 w-full rounded-4 border border-border px-3 py-1.5 text-16 transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-16 placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled",
          size == "slim" && "py-1 h-9 placeholder:text-14 text-14",
          error && "bg-surface-error border-error focus:outline-none",
          readOnly && "bg-surface-disabled text-secondary pointer-events-none",
          !error &&
            "hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-soft focus-visible:ring-offset-2 focus-visible:border-primary",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

const Textarea = React.forwardRef(
  ({ className, error, readOnly, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "flex min-h-[152px] self-stretch items-center w-full rounded-4 border border-border px-3 py-1.5 text-16 transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-16 placeholder:text-default-tertiary text-default disabled:cursor-not-allowed disabled:bg-fill-primary-disabled disabled:placeholder:text-disabled disabled:text-disabled",
          error && "bg-surface-error border-error focus:outline-none",
          readOnly && "bg-surface-disabled text-secondary pointer-events-none",
          !error &&
            "hover:border-hover hover:bg-secondary active:border-hover active:bg-secondary bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-soft focus-visible:ring-offset-2 focus-visible:border-primary",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export { Input, Textarea };
