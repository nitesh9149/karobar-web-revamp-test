import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "@/utils";
import { cva, VariantProps } from "class-variance-authority";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";

const Select = SelectPrimitive.Root;
const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;
const SelectItemText = SelectPrimitive.ItemText;

const selectTriggerVariants = cva(
  "relative flex-shrink-0 group data-[placeholder]:text-default-secondary text-default flex items-center ring-offset-2 ring-offset-soft justify-between outline-none focus:ring-2 focus:ring-focus transition py-2 rounded-4 text-14 disabled:cursor-not-allowed disabled:text-disabled disabled:bg-surface-disabled",
  {
    variants: {
      intent: {
        outline: "border-border border hover:border-hover",
        fill: "bg-surface hover:bg-surface-hover",
        ghost: "bg-transparent text-default",
        form: "relative hover:bg-secondary active:border-hover active:bg-secondary bg-background focus:outline-none data-[placeholder]:text-default-tertiary text-default text-16 border-border border hover:border-hover",
        transparent:
          "relative hover:bg-secondary active:border-hover active:bg-secondary bg-transparent focus:outline-none data-[placeholder]:text-default-tertiary text-default text-16 border-border border hover:border-hover",
      },
      disabled: {
        true: "!text-default hover:text-default bg-surface-disabled hover:bg-surface-disabled pointer-events-none",
      },
      error: {
        true: "bg-surface-error hover:bg-surface-error border-error hover:border-error",
      },
      size: {
        "1": "px-3 h-9",
        "2": "px-4 h-11",
      },
    },
    defaultVariants: {
      intent: "fill",
      size: "1",
    },
  },
);

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger> &
    VariantProps<typeof selectTriggerVariants> & {
      startIcon?: React.ReactNode;
      hideEndIcon?: boolean;
      endIcon?: React.ReactNode;
      endIconClassName?: string;
    }
>(
  (
    {
      className,
      children,
      intent,
      startIcon,
      endIcon,
      size,
      hideEndIcon = false,
      disabled = false,
      error = false,
      endIconClassName,
      ...props
    },
    ref,
  ) => (
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        selectTriggerVariants({
          intent,
          size,
          error: !!error,
          disabled,
          className: cn(startIcon && "pl-10", className),
        }),
      )}
      disabled={disabled}
      {...props}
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
      <span className="truncate">{children}</span>

      {hideEndIcon ? null : (
        <SelectPrimitive.Icon
          className={cn(
            "text-icon-icon hover:text-icon-hover ml-3 group-disabled:text-icon-disabled",
            endIconClassName,
          )}
        >
          {endIcon ?? (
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
        </SelectPrimitive.Icon>
      )}
    </SelectPrimitive.Trigger>
  ),
);

SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content> & {
    sameAsTriggerWidth?: boolean;
    occupyAvailableHeight?: boolean;
    fixedContent?: React.ReactNode;
  }
>(
  (
    {
      className,
      sameAsTriggerWidth = false,
      occupyAvailableHeight = false,
      fixedContent,
      children,
      align = "end",
      position = "popper",
      ...props
    },
    ref,
  ) => (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        className={cn(
          "relative z-50 rounded-4 border bg-background border-border text-default shadow-5 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          sameAsTriggerWidth
            ? "w-[var(--radix-select-trigger-width)]"
            : "min-w-[12rem]",
          className,
        )}
        align={align}
        position={position}
        {...props}
      >
        <ScrollAreaPrimitive.Root className="w-full h-full" type="auto">
          <SelectPrimitive.Viewport
            asChild
            className={cn(
              "p-2",
              fixedContent && "pb-0",
              occupyAvailableHeight
                ? "max-h-[var(--radix-select-content-available-height)]"
                : "max-h-56",
            )}
          >
            <ScrollAreaPrimitive.Viewport
              style={{ overflowY: undefined }}
              className="w-full h-full"
            >
              {children}
            </ScrollAreaPrimitive.Viewport>
          </SelectPrimitive.Viewport>

          <ScrollAreaPrimitive.Scrollbar
            orientation="vertical"
            style={{ boxSizing: "unset" }}
            className="w-1 py-1.5 px-0.5"
          >
            <ScrollAreaPrimitive.Thumb className="rounded-2 bg-thumb" />
          </ScrollAreaPrimitive.Scrollbar>
        </ScrollAreaPrimitive.Root>
        {fixedContent}
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  ),
);

SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn(
      "px-1.5 py-2 font-normal text-12 text-default-tertiary",
      className,
    )}
    {...props}
  />
));

SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item> & {
    showCheckIcon?: boolean;
    hideIcon?: boolean;
  }
>(
  (
    { className, children, showCheckIcon = false, hideIcon = false, ...props },
    ref,
  ) => (
    <SelectPrimitive.Item
      ref={ref}
      className={cn(
        "relative text-14 flex w-full rounded-3 select-none items-center  pr-1.5 py-2 text-default outline-none data-[state=checked]:font-medium  data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[highlighted]:bg-tertiary",
        hideIcon ? "!pl-1.5" : "!pl-8",
        className,
      )}
      {...props}
    >
      {!hideIcon && (
        <SelectPrimitive.ItemIndicator className="text-icon-primary absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="none"
            viewBox="0 0 16 16"
            className="w-4 h-4"
          >
            <mask
              id="mask0_2046_785"
              style={{ maskType: "alpha" }}
              width="16"
              height="16"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
            </mask>
            <g mask="url(#mask0_2046_785)">
              <path
                fill="currentColor"
                d="M6.367 10.1l5.65-5.65a.65.65 0 01.475-.2c.183 0 .341.067.475.2.133.133.2.292.2.475a.649.649 0 01-.2.475l-6.134 6.133a.64.64 0 01-.466.2.64.64 0 01-.467-.2L3.033 8.667a.62.62 0 01-.191-.475.68.68 0 01.208-.475.649.649 0 01.475-.2c.183 0 .342.066.475.2L6.367 10.1z"
              ></path>
            </g>
          </svg>
        </SelectPrimitive.ItemIndicator>
      )}
      {children}
    </SelectPrimitive.Item>
  ),
);

SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectItemWithItemText = React.forwardRef<
  React.ElementRef<typeof SelectItem>,
  React.ComponentPropsWithoutRef<typeof SelectItem>
>(({ className, children, ...props }, ref) => (
  <SelectItem ref={ref} className={className} {...props}>
    <SelectItemText>{children}</SelectItemText>
  </SelectItem>
));

SelectItemWithItemText.displayName = "SelectItemWithItemText";

/**
 * An option whose text stays on one line, cut off with an ellipsis, and shows
 * in full on hover, for user-named options that can run long (e.g. tax rate
 * names). The list needs a width to cut to: a `sameAsTriggerWidth` or
 * `max-w-*` `SelectContent`.
 */
const SelectItemWithTruncatedText = React.forwardRef<
  React.ElementRef<typeof SelectItem>,
  React.ComponentPropsWithoutRef<typeof SelectItem>
>(({ className, children, title, ...props }, ref) => (
  <SelectItem
    ref={ref}
    className={className}
    title={title ?? (typeof children === "string" ? children : undefined)}
    {...props}
  >
    <SelectItemText className="truncate">{children}</SelectItemText>
  </SelectItem>
));

SelectItemWithTruncatedText.displayName = "SelectItemWithTruncatedText";

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("h-px my-2 w-[90%] mx-auto bg-surface-separator", className)}
    {...props}
  />
));

SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

function SelectJustifyBetween({ as: Tag = "div", className, ...props }) {
  return (
    <Tag
      className={cn("w-full flex items-center justify-between", className)}
      {...props}
    />
  );
}

const SelectLoader = ({ className }: { className?: string }) => (
  <div className={cn("grid place-content-center py-4", className)}>
    <span className="animate-spin">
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
  </div>
);

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectItemText,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  selectTriggerVariants,
  SelectJustifyBetween,
  SelectLoader,
};

// generate a sum function
// Returns the sum of an array of numbers
export function sum(numbers: number[]): number {
  return numbers.reduce((acc, curr) => acc + curr, 0);
}

// generate a subtract function
