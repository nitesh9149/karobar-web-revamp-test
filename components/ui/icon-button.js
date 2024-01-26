import { cva } from "class-variance-authority";
import React from "react";

const iconButtonVariants = cva(
  "inline-flex group rounded-4 relative  outline-none gap-x-2 focus-visible:ring-2  focus-visible:ring-offset-2 focus-visible:ring-focus  focus-visible:ring-offset-soft  items-center justify-center disabled:cursor-not-allowed",
  {
    variants: {
      intent: {
        primary:
          "bg-fill-primary hover:bg-fill-primary-hover active:bg-fill-primary-active text-primary-on-bg-fill",
        secondary:
          "bg-fill-secondary text-secondary-on-bg-fill  hover:bg-fill-secondary-hover active:bg-fill-secondary-active",
      },
      size: {
        small: "rounded-2 p-1",
        medium: "px-2.5 py-2",
        normal: "p-2.5",
        large: "px-3 py-2.5",
      },
      disabled: {
        true: "text-disabled active:text-disabled hover:text-disabled bg-surface-disabled hover:bg-surface-disabled active:bg-surface-disabled",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "normal",
    },
  }
);

const IconButton = React.forwardRef(
  ({ asChild, intent, size, className, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        disabled={disabled}
        className={iconButtonVariants({ intent, className, size, disabled })}
        ref={ref}
        {...props}
      />
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton };
