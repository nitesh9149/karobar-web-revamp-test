import { cva, VariantProps } from "class-variance-authority";
import React from "react";
import VisuallyHidden from "./visually-hidden";
import { cn } from "@/utils";
import Link, { LinkProps } from "next/link";

const iconButtonVariants = cva(
  "inline-flex group rounded-4 relative  outline-none gap-x-2 focus:ring-2  focus:ring-offset-2 focus:ring-focus  focus:ring-offset-soft  items-center justify-center disabled:cursor-not-allowed",
  {
    variants: {
      intent: {
        primary:
          "bg-fill-primary hover:bg-fill-primary-hover active:bg-fill-primary-active text-primary-on-bg-fill",
        secondary:
          "bg-fill-secondary text-secondary-on-bg-fill  hover:bg-fill-secondary-hover active:bg-fill-secondary-active",
        neutralOutline:
          "bg-background text-icon-icon border border-border hover:text-icon-hover",
        neutralAccent:
          "text-default bg-surface hover:bg-surface-hover active:bg-surface-active",
        neutralSoft:
          "bg-surface hover:bg-surface-hover hover:text-icon-hover text-icon-icon",
        ghost:
          "bg-transparent hover:bg-surface-hover hover:text-icon-hover text-icon-icon",
        soft: "bg-secondary text-icon-icon hover:text-icon-icon",
      },
      size: {
        "1": "rounded-2 w-6 h-6 p-1",
        "2": "p-2.5 w-9 h-9",
        "3": "p-2.5 w-10 h-10",
        "4": "px-3 w-12 h-12",
      },
      disabled: {
        true: "text-disabled active:text-disabled hover:text-disabled bg-surface-disabled hover:bg-surface-disabled active:bg-surface-disabled",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "2",
    },
  },
);

type IconButtonVariantsOptions = VariantProps<typeof iconButtonVariants>;
type IconButtonProps = IconButtonVariantsOptions &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { label?: string };

const IconButton = React.forwardRef<
  HTMLButtonElement,
  IconButtonProps & { href?: string }
>(
  (
    {
      label,
      children,
      type = "button",
      intent,
      size,
      className,
      disabled,
      href,
      ...props
    },
    ref,
  ) => {
    if (href && process.env.NODE_ENV === "development") {
      throw new Error("href prop is not used anymore. Use ButtonLink");
    }
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          iconButtonVariants({ intent, className, size, disabled }),
        )}
        {...props}
      >
        <VisuallyHidden>{label}</VisuallyHidden>
        <span aria-hidden>{children}</span>
      </button>
    );
  },
);

IconButton.displayName = "IconButton";

type IconButtonLinkProps = IconButtonVariantsOptions &
  LinkProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { label?: string };

const IconButtonLink = React.forwardRef<HTMLAnchorElement, IconButtonLinkProps>(
  ({ label, children, intent, size, className, disabled, ...props }, ref) => {
    return (
      <Link
        ref={ref}
        className={cn(
          iconButtonVariants({ intent, className, size, disabled }),
        )}
        {...props}
      >
        <VisuallyHidden>{label}</VisuallyHidden>
        <span aria-hidden>{children}</span>
      </Link>
    );
  },
);

IconButtonLink.displayName = "IconButtonLink";

export type { IconButtonProps };
export { IconButton, IconButtonLink, iconButtonVariants };
