import React from "react";
import { cva } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";

const buttonVariants = cva(
  "inline-flex rounded-4 outline-none focus-visible:ring-2  focus-visible:ring-offset-2 focus-visible:ring-focus  focus-visible:ring-offset-soft  items-center justify-center disabled:pointer-events-none",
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
      },
      size: {
        small: "text-12 font-medium px-2 py-1",
        medium: "text-14 font-medium px-3 py-2",
        normal: "font-medium text-16 px-7 py-3",
        large: "rounded-5 font-medium text-16 px-12 py-3.5",
        none: "text-16",
      },
      disabled: {
        true: "text-disabled bg-fill-primary-disabled",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "normal",
    },
  },
);

const Button = React.forwardRef(function (
  {
    asChild = false,
    disabled = false,
    intent,
    size,
    className,
    children,
    ...props
  },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      disabled={disabled}
      className={buttonVariants({ intent, size, disabled, className })}
      {...props}
    >
      {children}
    </Comp>
  );
});

Button.displayName = "Button";

export { Button };
