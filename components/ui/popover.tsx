import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/utils";

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverClose = PopoverPrimitive.Close;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    portal?: boolean;
    sameAsTriggerWidth?: boolean;
    occupyAvailableHeight?: boolean;
  }
>(
  (
    {
      className,
      portal = true,
      sameAsTriggerWidth = false,
      occupyAvailableHeight = false,
      align = "center",
      sideOffset = 4,
      ...props
    },
    ref,
  ) => {
    const Wrapper = portal ? PopoverPrimitive.Portal : React.Fragment;
    return (
      <Wrapper>
        <PopoverPrimitive.Content
          ref={ref}
          align={align}
          sideOffset={sideOffset}
          className={cn(
            "scrollbar-thin overflow-y-auto z-50 w-full rounded-3 p-4 shadow-3 outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
            sameAsTriggerWidth && "w-[var(--radix-popover-trigger-width)]",
            occupyAvailableHeight &&
              "max-h-[var(--radix-popover-content-available-height)]",
            className,
          )}
          {...props}
        />
      </Wrapper>
    );
  },
);

PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor, PopoverClose };
