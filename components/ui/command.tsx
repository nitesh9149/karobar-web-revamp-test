import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";

import { cn } from "@/utils";
import { CheckIcon, SearchIcon } from "../icons";
import { useTranslation } from "@/lib/next-i18next";

const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...props }, ref) => (
  <CommandPrimitive
    ref={ref}
    className={cn(
      "flex h-full w-full p-3 flex-col gap-3 overflow-hidden bg-background text-default",
      className,
    )}
    {...props}
  />
));

Command.displayName = CommandPrimitive.displayName;

const CommandInput = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Input>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Input>
>(({ className, placeholder, ...props }, ref) => {
  const { t } = useTranslation();
  return (
    <div className="w-full relative" cmdk-input-wrapper="">
      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-icon-icon hover:text-icon-hover">
        <SearchIcon />
      </span>
      <CommandPrimitive.Input
        ref={ref}
        className={cn(
          "h-9 w-full rounded-4 bg-background border pl-10 border-soft text-14 outline-none placeholder:text-default-tertiary disabled:cursor-not-allowed disabled:text-disabled focus-visible:ring-2 focus-visible:ring-focus ring-offset-2 ring-offset-soft",
          className,
        )}
        placeholder={placeholder ? t(placeholder) : undefined}
        {...props}
      />
    </div>
  );
});

CommandInput.displayName = CommandPrimitive.Input.displayName;

const CommandList = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.List
    ref={ref}
    className={cn(
      "-mx-3  max-h-[200px] px-3 scrollbar-thin overflow-y-auto overflow-x-hidden",
      className,
    )}
    {...props}
  />
));

CommandList.displayName = CommandPrimitive.List.displayName;

const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => (
  <CommandPrimitive.Empty
    ref={ref}
    className="py-3 text-center text-14"
    {...props}
  />
));

CommandEmpty.displayName = CommandPrimitive.Empty.displayName;

const CommandGroup = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Group>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Group
    ref={ref}
    className={cn(
      "overflow-hidden p-1 text-default [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-14 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-default-tertiary",
      className,
    )}
    {...props}
  />
));

CommandGroup.displayName = CommandPrimitive.Group.displayName;

const CommandSeparator = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Separator
    ref={ref}
    className={cn("h-px w-[90%] mx-auto bg-surface-separator", className)}
    {...props}
  />
));
CommandSeparator.displayName = CommandPrimitive.Separator.displayName;

const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(({ className, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-2 px-1.5 py-2.5 text-14 text-default outline-none aria-selected:bg-tertiary aria-selected:text-default aria-disabled:pointer-events-none aria-disabled:text-disabled",
      className,
    )}
    {...props}
  />
));

CommandItem.displayName = CommandPrimitive.Item.displayName;

const CommandShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn("ml-auto text-12 text-default-tertiary", className)}
      {...props}
    />
  );
};
CommandShortcut.displayName = "CommandShortcut";

const CommandItemIndicator = React.forwardRef<
  HTMLSpanElement,
  React.ComponentPropsWithoutRef<"span"> & { isSelected?: boolean }
>(({ isSelected = false, className, ...props }, ref) => {
  return (
    <span
      ref={ref}
      aria-hidden
      className={cn(
        "mr-2",
        isSelected ? "opacity-100" : "opacity-0",
        className,
      )}
      {...props}
    >
      <CheckIcon />
    </span>
  );
});

CommandItemIndicator.displayName = "CommandItemIndicator";

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
  CommandItemIndicator,
};
