import React, { Children } from "react";
import { cva, VariantProps } from "class-variance-authority";
import { cn } from "@/utils";
import Link from "next/link";
import { Slot } from "@radix-ui/react-slot";
import { inputVariants, InputVariantsOptions } from "./input";

const buttonVariants = cva(
  "inline-flex group relative rounded-4 outline-none gap-x-2 focus:ring-2 focus:ring-offset-2 focus:ring-focus  focus:ring-offset-soft  items-center justify-center disabled:cursor-not-allowed",
  {
    variants: {
      intent: {
        primary:
          "bg-fill-primary hover:bg-fill-primary-hover active:bg-fill-primary-active text-primary-on-bg-fill",
        blue: "bg-fill-blue hover:bg-fill-blue-hover active:bg-fill-blue-active text-primary-on-bg-fill",
        secondary:
          "bg-fill-secondary text-secondary-on-bg-fill  hover:bg-fill-secondary-hover active:bg-fill-secondary-active",
        primaryAccent:
          "bg-surface-primary text-primary hover:bg-surface-primary-hover active:bg-surface-primary-active",
        primaryAccentBordered:
          "bg-surface-primary text-primary hover:bg-surface-primary-hover active:bg-surface-primary-active border border-primary-solid",
        secondaryAccentBordered:
          "bg-surface-secondary text-secondary-hover hover:bg-surface-secondary-hover active:bg-surface-secondary-active border border-secondary",
        outline: "text-default border border-border",
        neutralAccent:
          "text-default bg-surface hover:bg-surface-hover active:bg-surface-active",
        link: "text-primary hover:underline",
        plain: "text-primary",
        plainError: "text-error",
        ghost:
          "text-default bg-transparent hover:bg-surface active:bg-surface-hover",
        danger:
          "bg-fill-error text-white hover:bg-fill-error-hover active:bg-fill-error-active",
        dangerOutline: "text-error border border-border",
        none: "",
      },
      size: {
        "1": "text-12 font-medium px-2 py-1",
        "2": "text-14 h-9 font-medium px-3 py-2",
        "3": "font-medium text-16 px-5 py-2.5",
        "4": "rounded-5 font-medium text-16 px-12 py-3.5",
      },
      disabled: {
        true: "text-disabled active:text-disabled hover:text-disabled bg-surface-disabled hover:bg-surface-disabled active:bg-surface-disabled",
      },
    },
    defaultVariants: {
      intent: "primary",
      size: "3",
    },
  },
);

const iconsClasses = {
  primary: "text-icon-primary-on-bg-fill",
  secondary: "text-icon-primary-on-bg-fill",
  primaryAccent: "text-icon-primary",
  outline:
    "text-icon-icon group-hover:text-icon-hover group-active:text-icon-active",
  neutralAccent: "text-icon-icon",
  link: "text-icon-primary",
  plain: "text-icon-primary",
  danger: "text-icon-primary-on-bg-fill",
  dangerOutline: "text-icon-error",
  ghost: "text-icon-icon group-hover:text-icon-active",
  secondaryAccentBordered: "text-icon-error",
  none: "",
};

type ButtonVariantProps = VariantProps<typeof buttonVariants>;

type ButtonBaseProps = {
  iconStart?: ({ className }: { className?: string }) => React.ReactNode;
  iconEnd?: ({ className }: { className?: string }) => React.ReactNode;
  iconEndClassName?: string;
  iconStartClassName?: string;
};
type ButtonProps = ButtonBaseProps &
  ButtonVariantProps &
  React.ButtonHTMLAttributes<HTMLButtonElement>;

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      iconStart: IconStart,
      iconEnd: IconEnd,
      type = "button",
      disabled = false,
      intent,
      size,
      iconEndClassName,
      iconStartClassName,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const iconClassName = iconsClasses[intent];
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          buttonVariants({
            intent,
            size,
            disabled,
            className,
          }),
        )}
        {...props}
      >
        {IconStart && (
          <span className={cn(iconClassName, iconStartClassName)} aria-hidden>
            <IconStart />
          </span>
        )}
        {children}
        {IconEnd && (
          <span aria-hidden className={cn(iconClassName, iconEndClassName)}>
            <IconEnd />
          </span>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

const ButtonWithLoader = React.forwardRef<
  HTMLButtonElement,
  ButtonProps & { disabledAndLoading?: boolean }
>(
  (
    {
      disabled,
      disabledAndLoading = false,
      iconStartClassName,
      iconEndClassName,
      children,
      ...props
    },
    ref,
  ) => {
    // If type of children is text then, we know that It is a text node
    // For text node, we wrap it with span and provide the appropriate class
    // If it is an element then we forward all the essential props to the children
    const modifiedChildren =
      typeof children === "string" ||
      Children.toArray(children).every((child) => typeof child === "string") ? (
        <span className={cn(disabledAndLoading && "opacity-0")}>
          {children}
        </span>
      ) : (
        <Slot className={cn(disabledAndLoading && "opacity-0")}>
          {children}
        </Slot>
      );

    return (
      <Button
        ref={ref}
        disabled={disabledAndLoading || disabled}
        iconStartClassName={cn(
          iconStartClassName,
          disabledAndLoading && "opacity-0",
        )}
        iconEndClassName={cn(
          iconEndClassName,
          disabledAndLoading && "opacity-0",
        )}
        {...props}
      >
        {disabledAndLoading && (
          <span className="animate-spin absolute">
            <svg
              aria-hidden
              focusable={false}
              xmlns="http://www.w3.org/2000/svg"
              width="19"
              height="19"
              fill="none"
              viewBox="0 0 19 19"
            >
              <path
                fill="#65636D"
                fillRule="evenodd"
                d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                clipRule="evenodd"
              ></path>
            </svg>
          </span>
        )}
        {modifiedChildren}
      </Button>
    );
  },
);

ButtonWithLoader.displayName = "ButtonWithLoader";

type ButtonLinkProps = ButtonBaseProps &
  ButtonVariantProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement>;

const ButtonLink = React.forwardRef<HTMLAnchorElement, ButtonLinkProps>(
  (
    {
      href,
      iconStart: IconStart,
      iconEnd: IconEnd,
      iconStartClassName,
      iconEndClassName,
      children,
      className,
      size,
      disabled,
      intent,
      ...props
    },
    ref,
  ) => {
    const iconClassName = iconsClasses[intent];
    return (
      <Link
        ref={ref}
        href={href}
        aria-disabled={disabled}
        className={cn(buttonVariants({ intent, size, disabled, className }))}
        {...props}
      >
        {IconStart && (
          <span className={cn(iconClassName, iconStartClassName)} aria-hidden>
            <IconStart />
          </span>
        )}
        {children}

        {IconEnd && (
          <span aria-hidden className={cn(iconClassName, iconEndClassName)}>
            <IconEnd />
          </span>
        )}
      </Link>
    );
  },
);

ButtonLink.displayName = "ButtonLink";

type ButtonAsInputProps = InputVariantsOptions & {
  displayValue?: any;
  error?: boolean;
  startIcon?: React.ReactNode;
  iconEnd?: React.ReactNode;
  containerClassname?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const ButtonAsInput = React.forwardRef<HTMLButtonElement, ButtonAsInputProps>(
  (
    {
      displayValue,
      intent,
      error = false,
      children,
      size,
      startIcon,
      disabled,
      iconEnd,
      className,
      containerClassname,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        {...props}
        className={cn(
          inputVariants({
            error: !!error,
            size,
            disabled,
            intent,
            className: cn("relative pr-10", startIcon && "pl-10", className),
          }),
        )}
      >
        {startIcon && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none text-icon-icon hover:text-icon-hover absolute inset-y-0 left-0 pl-3 flex items-center",
              error && "text-icon-error",
            )}
          >
            {startIcon}
          </span>
        )}

        <span
          className={cn(
            "truncate",
            !displayValue && "text-default-tertiary",
            containerClassname,
          )}
        >
          {children}
        </span>

        <span
          aria-hidden
          className="absolute inset-y-0 right-0 pr-3 flex items-center justify-center  text-icon-icon hover:text-icon-hover ml-3 group-disabled:text-icon-disabled"
        >
          {iconEnd ? (
            iconEnd
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M3.3442 6.56859C3.54566 6.3537 3.88317 6.34282 4.09805 6.54427L7.99995 10.2023L11.9018 6.54427C12.1168 6.34282 12.4542 6.3537 12.6557 6.56859C12.8571 6.78348 12.8462 7.121 12.6314 7.32245L8.36472 11.3225C8.15957 11.5148 7.84034 11.5148 7.63518 11.3225L3.36852 7.32245C3.15363 7.121 3.14275 6.78348 3.3442 6.56859Z"
                fill="currentcolor"
              />
            </svg>
          )}
        </span>
      </button>
    );
  },
);

ButtonAsInput.displayName = "ButtonAsInput";

export type { ButtonProps };
export { Button, ButtonLink, buttonVariants, ButtonWithLoader, ButtonAsInput };
