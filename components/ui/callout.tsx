import * as React from "react";
import { cn } from "@/utils";

const Callout = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="alert"
      className={cn(
        "p-4 mb-4 space-y-3 self-stretch rounded-4 bg-background border border-soft",
        className,
      )}
      {...props}
    />
  ),
);

Callout.displayName = "Callout";

const CalloutTitle = React.forwardRef<
  HTMLHeadingElement,
  React.ComponentProps<"h2">
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("text-18 font-semibold text-default", className)}
    {...props}
  />
));

CalloutTitle.displayName = "CalloutTitle";

const CalloutDescription = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-14 font-normal text-default-secondary", className)}
    {...props}
  />
));

CalloutDescription.displayName = "CalloutDescription";

const CalloutActionWrapper = React.forwardRef<
  HTMLParagraphElement,
  React.ComponentProps<"div">
>(({ className, children, ...props }, ref) => (
  <p ref={ref} className={cn("flex items-center gap-4", className)} {...props}>
    {children}
  </p>
));

CalloutActionWrapper.displayName = "CalloutActionWrapper";

export { Callout, CalloutTitle, CalloutDescription, CalloutActionWrapper };
