"use client";
import * as React from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";

import { buttonVariants } from "./button";
import { cn } from "@/lib/utils";

const ButtonRadioGroup = React.forwardRef(({ className, ...props }, ref) => (
  <RadioGroup.Root
    ref={ref}
    className={cn("flex gap-2", className)}
    {...props}
  />
));

ButtonRadioGroup.displayName = "ButtonRadioGroup";

const ButtonRadioItem = React.forwardRef(
  ({ intent, size, className, disabled, ...props }, ref) => {
    return (
      <RadioGroup.Item
        disabled={disabled}
        className={cn(buttonVariants({ intent, size, disabled, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);

ButtonRadioItem.displayName = "ButtonRadioItem";

export { ButtonRadioGroup, ButtonRadioItem };
