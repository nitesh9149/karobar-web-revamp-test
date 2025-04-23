import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { cn } from "@/utils";
import { cva, VariantProps } from "class-variance-authority";
import { Checkbox } from "./checkbox";

const menuVariants = cva(
  "group relative w-full flex gap-2  rounded-3 items-center p-2 text-14 outline-none transition-colors cursor-pointer data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
  {
    variants: {
      intent: {
        primary: "primary  data-[highlighted]:bg-tertiary text-default",
        secondary:
          "secondary data-[highlighted]:bg-surface-error text-secondary",
        error: "tertiary text-error data-[highlighted]:bg-surface-error",
      },
    },
    defaultVariants: {
      intent: "primary",
    },
  },
);

type MenuVariantsOptions = VariantProps<typeof menuVariants>;

const DropdownMenu = DropdownMenuPrimitive.Root;

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, align = "end", sideOffset = 4, ...props }, ref) => {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-[11rem] scrollbar-thin overflow-auto  max-h-[calc(var(--radix-dropdown-menu-content-available-height)-10px)] border border-border shadow-5 bg-background p-2 rounded-4",
          "data-[state=open]:animate-in data-[state=closed]:duration-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});

DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> &
    Pick<MenuVariantsOptions, "intent">
>(({ className, intent = "primary", ...props }, ref) => {
  return (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={menuVariants({ intent, className })}
      {...props}
    />
  );
});

DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuGroup = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Group>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Group
    ref={ref}
    className={cn("w-full", className)}
    {...props}
  />
));

DropdownMenuGroup.displayName = DropdownMenuGroup.displayName;

const DropdownMenuRadioGroup = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioGroup>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioGroup>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioGroup
    ref={ref}
    className={cn("w-full", className)}
    {...props}
  />
));

DropdownMenuRadioGroup.displayName = DropdownMenuRadioGroup.displayName;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem> &
    Pick<MenuVariantsOptions, "intent">
>(({ className, children, checked, intent, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={menuVariants({ intent, className })}
    checked={checked}
    {...props}
  >
    <span className="flex h-3.5 text-12 w-3.5 items-center justify-center">
      <Checkbox checked={checked} />
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));

DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName;

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem> &
    Pick<MenuVariantsOptions, "intent">
>(({ className, intent, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={menuVariants({
      intent,
      className: cn("pl-8 data-[state=checked]:font-medium", className),
    })}
    {...props}
  >
    <span className="text-icon-primary absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2094_28725"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2094_28725)">
            <path
              fill="#3AB98D"
              d="M6.367 10.1l5.65-5.65a.65.65 0 01.475-.2c.183 0 .341.067.475.2.133.133.2.292.2.475a.649.649 0 01-.2.475l-6.134 6.133a.64.64 0 01-.466.2.64.64 0 01-.467-.2L3.033 8.667a.62.62 0 01-.191-.475.68.68 0 01.208-.475.649.649 0 01.475-.2c.183 0 .342.066.475.2L6.367 10.1z"
            ></path>
          </g>
        </svg>
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
));

DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={
      "px-2 flex items-center self-stretch h-8 text-12 text-default-tertiary"
    }
    {...props}
  />
));

DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <div className="w-full py-2 px-3">
    <DropdownMenuPrimitive.Separator
      ref={ref}
      className={cn("h-[1px] border border-border", className)}
      {...props}
    />
  </div>
));

DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return <span className={cn("ml-auto text-12", className)} {...props} />;
};

DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

const DropdownMenuIcon = ({
  className = "",
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn(
        `flex-shrink-0 text-12 ${
          // This helps us to give higher precedence to the utility provided by the consumer of the component
          !className.includes("text-icon") &&
          "group-[.primary]:text-icon-icon group-[.secondary]:text-icon-secondary group-[.error]:text-icon-error "
        } `,
        className,
      )}
      {...props}
    />
  );
};

DropdownMenuIcon.displayName = "DropdownMenuIcon";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuIcon,
  DropdownMenuRadioGroup,
};
