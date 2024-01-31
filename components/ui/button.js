import React from "react";
import { cva } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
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
  { asChild = false, disabled = false, intent, size, className, ...props },
  ref
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      ref={ref}
      disabled={disabled}
      className={buttonVariants({ intent, size, disabled, className })}
      {...props}
    />
  );
});

Button.displayName = "Button";

function ButtonWithLoader({ loading = false, children, ...props }) {
  return (
    <Button intent="primary" {...props}>
      {loading && (
        <span
          className={cn(
            "absolute text-icon-disabled  group-disabled:opacity-100 opacity-0 animate-spin"
          )}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            viewBox="0 0 19 19"
            fill="none"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M8.19833 0.960246C8.40017 1.62044 8.0286 2.31925 7.36841 2.52109C6.25045 2.86289 5.24042 3.48917 4.43724 4.33862C3.63406 5.18807 3.06527 6.23155 2.78656 7.36688C2.50785 8.50222 2.52878 9.69047 2.8473 10.8153C3.16582 11.9401 3.77102 12.9629 4.60361 13.7835C5.43621 14.6042 6.46767 15.1945 7.59697 15.4967C8.72628 15.7989 9.91471 15.8026 11.0459 15.5075C12.1771 15.2124 13.2122 14.6286 14.0499 13.8132C14.8877 12.9978 15.4993 11.9788 15.8249 10.856C16.0171 10.193 16.7105 9.81134 17.3735 10.0036C18.0366 10.1959 18.4182 10.8892 18.226 11.5523C17.7798 13.0909 16.9417 14.4873 15.7937 15.6047C14.6457 16.7221 13.2271 17.5221 11.677 17.9266C10.1269 18.331 8.49826 18.3259 6.9507 17.9117C5.40313 17.4976 3.98966 16.6886 2.84869 15.564C1.70772 14.4395 0.87838 13.0379 0.441885 11.4964C0.00539139 9.95504 -0.0232916 8.32669 0.358645 6.77086C0.740582 5.21503 1.52004 3.78508 2.6207 2.62102C3.72135 1.45696 5.10546 0.598714 6.63748 0.130329C7.29767 -0.0715115 7.99649 0.300055 8.19833 0.960246Z"
              fill="currentcolor"
            />
          </svg>
        </span>
      )}
      <div className={cn("flex gap-3", loading && "opacity-0")}>{children}</div>
    </Button>
  );
}

export { Button, ButtonWithLoader, buttonVariants };
