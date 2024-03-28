"use client";
import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

const avatarVariants = cva(
  "flex text-18 font-medium aspect-square overflow-hidden shrink-0",
  {
    variants: {
      intent: {
        solid: "bg-fill-primary text-primary-on-bg-fill",
        soft: "bg-surface-primary text-primary-hover",
      },
      size: {
        1: "rounded-3 w-10 !text-16",
        2: "rounded-3 w-12",
        3: "rounded-4 w-16",
        4: "rounded-5 w-20",
        5: "rounded-5 w-24",
      },
    },
    defaultVariants: {
      intent: "solid",
      size: 2,
    },
  }
);

const Avatar = React.forwardRef(
  ({ className, variant, size, ...props }, ref) => (
    <AvatarPrimitive.Root
      ref={ref}
      className={cn(avatarVariants({ className, variant, size }))}
      {...props}
    />
  )
);

Avatar.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn("object-cover h-full w-full", className)}
    {...props}
  />
));

AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn("flex h-full w-full items-center justify-center", className)}
    {...props}
  />
));

AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

export { Avatar, AvatarImage, AvatarFallback };
