import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex group relative rounded-4 outline-none gap-x-2 focus-visible:ring-2  focus-visible:ring-offset-2 focus-visible:ring-focus  focus-visible:ring-offset-soft  items-center justify-center disabled:cursor-not-allowed",
  {
    variants: {
      intent: {
        primary:
          "bg-fill-primary hover:bg-fill-primary-hover active:bg-fill-primary-active text-primary-on-bg-fill",
        secondary:
          "bg-fill-secondary text-secondary-on-bg-fill  hover:bg-fill-secondary-hover active:bg-fill-secondary-active",
        primaryAccent:
          "bg-surface-primary text-primary hover:bg-surface-primary-hover active:bg-surface-primary-active",
        outline: "text-default border border-border",
        neutralAccent:
          "text-default bg-surface hover:bg-surface-hover active:bg-surface-active",
        link: "text-primary hover:underline",
        plain: "text-primary",
        plainError: "text-error",
        danger: "bg-fill-error text-white",
        outlineFocus:
          "text-default border border-border focus:ring-2  focus:ring-offset-2 focus:ring-focus  focus:ring-offset-soft",
      },
      size: {
        1: "text-12 font-medium px-2 py-1",
        2: "text-14 font-medium px-3 py-2",
        3: "font-medium text-16 px-7 py-3",
        4: "rounded-5 font-medium text-16 px-12 py-3.5",
      },
      disabled: {
        true: "text-disabled active:text-disabled hover:text-disabled bg-surface-disabled hover:bg-surface-disabled active:bg-surface-disabled",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: 3,
    },
  }
);

const Button = React.forwardRef(function (
  {
    iconStart: IconStart,
    iconEnd: IconEnd,
    asChild,
    disabled = false,
    intent,
    type = "button",
    size,
    className,
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={cn(buttonVariants({ intent, size, disabled, className }))}
      {...props}
    >
      {IconStart && (
        <span aria-hidden>
          <IconStart />
        </span>
      )}
      {children}
      {IconEnd && (
        <span aria-hidden>
          <IconEnd />
        </span>
      )}
    </button>
  );
});

Button.displayName = "Button";

export { Button, buttonVariants };
