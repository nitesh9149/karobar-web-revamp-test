"use client";
import * as React from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";

import { buttonVariants } from "./button";
import { cn } from "@/utils";

const ButtonRadioGroup = React.forwardRef(({ className, ...props }, ref) => (
  <RadioGroup.Root
    ref={ref}
    className={cn("flex gap-2", className)}
    {...props}
  />
));

ButtonRadioGroup.displayName = RadioGroup.Root.displayName;

const ButtonRadioItem = React.forwardRef(
  ({ intent, size = "2", className, disabled, ...props }, ref) => {
    return (
      <RadioGroup.Item
        disabled={disabled}
        className={cn(
          buttonVariants({
            intent: "neutralAccent",
            size,
            disabled,
            className:
              "data-[state=checked]:bg-surface-primary data-[state=checked]:text-primary data-[state=checked]:hover:bg-surface-primary-hover data-[state=checked]:active:bg-surface-primary-active data-[state=checked]:border border-primary-solid",
          })
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

ButtonRadioItem.displayName = RadioGroup.Item.displayName;

const ButtonRadioIndicator = () => {
  return (
    <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-fill-primary" />
  );
};

ButtonRadioIndicator.displayName = RadioGroup.Indicator.displayName;

export { ButtonRadioGroup, ButtonRadioItem, ButtonRadioIndicator };
