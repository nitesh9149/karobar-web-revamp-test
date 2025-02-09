import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { cn } from "@/utils";
import { cva, VariantProps } from "class-variance-authority";

const checkBoxVariants = cva(
  "w-4 h-4 flex items-center justify-center shrink-0 transition  outline-none focus-visible:ring-2 focus-visible:ring-focus  rounded-2 border border-border",
  {
    variants: {
      intent: {
        primary:
          "hover:border-primary data-[state=checked]:bg-fill-primary data-[state=checked]:text-icon-inverse text-icon-inverse disabled:cursor-not-allowed",
        neutral:
          "hover:bg-secondary hover:border-hover text-icon-active data-[state=checked]:text-icon-active data-[state=checked]:bg-surface disabled:!text-icon-disabled disabled:cursor-not-allowed",
      },
    },
    defaultVariants: {
      intent: "primary",
    },
  },
);

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> &
    VariantProps<typeof checkBoxVariants>
>(({ intent, className, disabled, ...props }, ref) => (
  <CheckboxPrimitive.Root
    ref={ref}
    disabled={disabled}
    className={checkBoxVariants({ intent, className })}
    {...props}
  >
    <CheckboxPrimitive.Indicator
      className={cn("flex justify-center items-center")}
    >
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
          d="M12.0303 5.21967C12.3232 5.51256 12.3232 5.98744 12.0303 6.28033L7.53033 10.7803C7.23744 11.0732 6.76256 11.0732 6.46967 10.7803L4.21967 8.53033C3.92678 8.23744 3.92678 7.76256 4.21967 7.46967C4.51256 7.17678 4.98744 7.17678 5.28033 7.46967L7 9.18934L10.9697 5.21967C11.2626 4.92678 11.7374 4.92678 12.0303 5.21967Z"
          fill="currentcolor"
        />
      </svg>
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>
));

Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
