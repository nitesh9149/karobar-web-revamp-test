import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/utils";
import { cva, VariantProps } from "class-variance-authority";

const avatarSizeVariants = cva(
  "flex text-18 font-medium aspect-square overflow-hidden shrink-0",
  {
    variants: {
      size: {
        "1": "rounded-3 h-10 !text-16",
        "2": "rounded-3 h-12",
        "3": "rounded-4 h-16",
        "4": "rounded-5 h-20",
        "5": "rounded-5 h-24",
      },
    },
    defaultVariants: {
      size: "2",
    },
  },
);

const avatarFallbackVariants = cva(
  "flex h-full w-full items-center justify-center",
  {
    variants: {
      intent: {
        solid: "bg-fill-primary text-primary-on-bg-fill",
        soft: "bg-surface-primary text-primary-hover",
      },
    },
    defaultVariants: {
      intent: "solid",
    },
  },
);

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> &
    VariantProps<typeof avatarSizeVariants>
>(({ className, size, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn(avatarSizeVariants({ className, size }))}
    {...props}
  />
));

Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("object-cover h-full w-full", className)}
    {...props}
  />
));

AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback> &
    VariantProps<typeof avatarFallbackVariants>
>(({ intent, className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(avatarFallbackVariants({ intent, className }))}
    {...props}
  />
));

AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };
