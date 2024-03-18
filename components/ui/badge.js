import * as React from "react";
import { cva } from "class-variance-authority";

const badgeVariants = cva(
  "inline-flex items-center justify-center px-2 py-1.5 font-medium",
  {
    variants: {
      intent: {
        primarySolid: "bg-fill-primary text-primary-on-bg-fill",
        primarySoft: "text-primary-hover bg-surface-primary",
        primaryOutline: "border border-primary text-primary-hover",
        primarySurface:
          "bg-surface-primary text-primary-hover border border-primary",

        secondarySolid: "bg-fill-secondary text-primary-on-bg-fill",
        secondarySoft: "text-secondary-hover bg-surface-secondary",
        secondaryOutline: "border border-secondary text-secondary-hover",
        secondarySurface:
          "bg-surface-secondary text-secondary-hover border border-secondary",

        neutralSolid: "text-primary-on-bg-fill bg-fill",
        neutralSoft: "text-default bg-surface",
        neutralOutline: "border border-border text-default",
        neutralSurface: "bg-surface border border-border text-default",

        cyanSolid: "bg-fill-cyan text-primary-on-bg-fill",
        cyanSoft: "text-cyan-active bg-surface-cyan",
        cyanOutline: "border border-cyan text-cyan-active",
        cyanSurface: "text-cyan-active bg-surface-cyan border border-cyan ",

        errorSolid: "bg-fill-error text-primary-on-bg-fill",
        errorSoft: "text-error-active bg-surface-error",
        errorOutline: "border border-error text-error-active",
        errorSurface: "border text-error-active border-error bg-surface-error",

        infoSolid: "bg-fill-info text-primary-on-bg-fill",
        infoSoft: "text-info-active bg-surface-info ",
        infoOutline: "border border-info text-info-active",
        infoSurface: "border text-info-active border-info bg-surface-info",

        orangeSolid: "bg-fill-orange text-primary-on-bg-fill",
        orangeSoft: "text-orange bg-surface-orange",
        orangeOutline: "border border-orange text-orange-active",
        orangeSurface:
          "border text-orange-active border-orange bg-surface-orange",
        //text-blue-hover not found
        blueSoft: "bg-surface-blue text-blue-hover",

        errorSoft: "bg-surface-error text-error-active ",
      },
      size: {
        1: "rounded-2 text-12 gap-x-1",
        2: "rounded-3 text-14 gap-x-2",
      },
    },

    defaultVariants: {
      intent: "primarySolid",
      size: "1",
    },
  }
);

const Badge = React.forwardRef(
  ({ className, size, intent, color, radius, ...badgeProps }, forwardedRef) => {
    return (
      <span
        {...badgeProps}
        ref={forwardedRef}
        className={badgeVariants({ size, intent, className })}
      />
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
