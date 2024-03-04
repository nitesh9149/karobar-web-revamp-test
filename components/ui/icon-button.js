"use client";

import { cva } from "class-variance-authority";
import React from "react";
import VisuallyHidden from "./visually-hidden";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import Link from "next/link";

const iconButtonVariants = cva(
  "inline-flex group rounded-4 relative  outline-none gap-x-2 focus-visible:ring-2  focus-visible:ring-offset-2 focus-visible:ring-focus  focus-visible:ring-offset-soft  items-center justify-center disabled:cursor-not-allowed",
  {
    variants: {
      intent: {
        primary:
          "bg-fill-primary hover:bg-fill-primary-hover active:bg-fill-primary-active text-primary-on-bg-fill",
        secondary:
          "bg-fill-secondary text-secondary-on-bg-fill  hover:bg-fill-secondary-hover active:bg-fill-secondary-active",
        neutralOutline:
          "bg-background text-icon-icon border border-border hover:text-icon-hover",
        neutralSoft:
          "bg-surface hover:bg-surface-hover hover:text-icon-hover text-icon-icon",
        ghost:
          "bg-transparent hover:bg-surface-hover hover:text-icon-hover text-icon-icon",
        soft: "bg-secondary text-icon-icon hover:text-icon-icon",
      },
      size: {
        1: "rounded-2 w-6 h-6 p-1",
        2: "p-2.5 w-9 h-9",
        3: "p-2.5 w-10 h-10",
        4: "px-3 w-12 h-12",
      },
      disabled: {
        true: "text-disabled active:text-disabled hover:text-disabled bg-surface-disabled hover:bg-surface-disabled active:bg-surface-disabled",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "2",
    },
  }
);

const IconButton = React.forwardRef(
  (
    {
      asChild,
      as = "button",
      label,
      children,
      type = "button",
      intent,
      href,
      size,
      className,
      disabled,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : href ? Link : "button";
    return (
      <Comp
        disabled={disabled}
        type={type}
        className={cn(
          iconButtonVariants({ intent, className, size, disabled })
        )}
        ref={ref}
        href={href}
        {...props}
      >
        <VisuallyHidden>{label}</VisuallyHidden>
        <span aria-hidden>{children}</span>
      </Comp>
    );
  }
);

IconButton.displayName = "IconButton";

export { IconButton, iconButtonVariants };
