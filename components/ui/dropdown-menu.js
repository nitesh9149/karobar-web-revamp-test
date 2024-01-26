"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Checkbox } from "./checkbox";

const DropdownMenu = DropdownMenuPrimitive.Root;

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

// const DropdownMenuGroup = DropdownMenuPrimitive.Group;

const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

const DropdownMenuContent = React.forwardRef(
  ({ className, sideOffset = 4, ...props }, ref) => (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-[9.5rem] flex flex-col items-start overflow-hidden rounded-md border border-border shadow-5 bg-background p-2 rounded-6",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
);
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const menuVariants = cva(
  "relative w-full flex items-center gap-2 bg-error rounded-3 items-center rounded-sm px-2 h-8 text-14 outline-none transition-colors cursor-pointer data-[disabled]:pointer-events-none data-[disabled]:text-disabled",
  {
    variants: {
      intent: {
        primary: "data-[highlighted]:bg-secondary",
        error: "text-error data-[highlighted]:bg-surface-error",
      },
    },
    defaultVariants: {
      intent: "primary",
    },
  }
);

const DropdownMenuItem = React.forwardRef(
  ({ className, intent, ...props }, ref) => (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={menuVariants({ intent, className })}
      {...props}
    />
  )
);
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuGroup = React.forwardRef(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Group
    ref={ref}
    className={cn("w-full", className)}
    {...props}
  />
));
DropdownMenuGroup.displayName = DropdownMenuGroup.displayName;

const DropdownMenuRadioGroup = React.forwardRef(
  ({ className, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioGroup
      ref={ref}
      className={cn("w-full", className)}
      {...props}
    />
  )
);
DropdownMenuRadioGroup.displayName = DropdownMenuRadioGroup.displayName;

const DropdownMenuCheckboxItem = React.forwardRef(
  ({ className, children, checked, intent, ...props }, ref) => (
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
  )
);
DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName;

const DropdownMenuRadioItem = React.forwardRef(
  ({ className, intent, children, ...props }, ref) => (
    <DropdownMenuPrimitive.RadioItem
      ref={ref}
      className={menuVariants({ intent, className })}
      {...props}
    >
      <span className="flex h-3.5 text-12 w-3.5 items-center justify-center">
        <DropdownMenuPrimitive.ItemIndicator>
          <svg
            width="15"
            height="15"
            viewBox="0 0 15 15"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9.875 7.5C9.875 8.81168 8.81168 9.875 7.5 9.875C6.18832 9.875 5.125 8.81168 5.125 7.5C5.125 6.18832 6.18832 5.125 7.5 5.125C8.81168 5.125 9.875 6.18832 9.875 7.5Z"
              fill="currentColor"
            ></path>
          </svg>
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
);
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = React.forwardRef(
  ({ className, inset, ...props }, ref) => (
    <DropdownMenuPrimitive.Label
      ref={ref}
      className={
        "px-2 flex items-center self-stretch h-8 text-12 text-default-tertiary"
      }
      {...props}
    />
  )
);
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

const DropdownMenuSeparator = React.forwardRef(
  ({ className, ...props }, ref) => (
    <div className="w-full py-2 px-3">
      <DropdownMenuPrimitive.Separator
        ref={ref}
        className={cn("h-[1px] border border-border", className)}
        {...props}
      />
    </div>
  )
);
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuShortcut = ({ className, ...props }) => {
  return (
    <span
      className={cn("ml-auto text-12 tracking-widest", className)}
      {...props}
    />
  );
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

const DropdownMenuIcon = ({ className, ...props }) => {
  return (
    <span className={cn("text-12 tracking-widest", className)} {...props} />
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
