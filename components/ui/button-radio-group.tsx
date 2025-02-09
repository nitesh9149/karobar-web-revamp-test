import * as React from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { buttonVariants } from "./button";
import { cn } from "@/utils";
import { VariantProps } from "class-variance-authority";

const ButtonRadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroup.Root>,
  React.ComponentPropsWithoutRef<typeof RadioGroup.Root>
>(({ className, ...props }, ref) => (
  <RadioGroup.Root
    ref={ref}
    className={cn("flex gap-2", className)}
    {...props}
  />
));

ButtonRadioGroup.displayName = RadioGroup.Root.displayName;

const ButtonRadioItem = React.forwardRef<
  React.ElementRef<typeof RadioGroup.Item>,
  React.ComponentPropsWithoutRef<typeof RadioGroup.Item> &
    VariantProps<typeof buttonVariants>
>(({ intent, size, className, disabled, ...props }, ref) => {
  return (
    <RadioGroup.Item
      disabled={disabled}
      className={cn(
        buttonVariants({
          intent,
          size,
          disabled,
          className,
        }),
      )}
      ref={ref}
      {...props}
    />
  );
});

ButtonRadioItem.displayName = RadioGroup.Item.displayName;

const ButtonRadioIndicator = () => {
  return (
    <RadioGroup.Indicator className="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-full after:bg-fill-primary" />
  );
};

ButtonRadioIndicator.displayName = RadioGroup.Indicator.displayName;

export { ButtonRadioGroup, ButtonRadioItem, ButtonRadioIndicator };
