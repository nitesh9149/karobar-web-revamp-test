import * as React from "react";

import { cn } from "@/utils";
import Link from "next/link";

const Card = React.forwardRef<any, any>(
  ({ className, href, ...props }, ref) => {
    const Comp = href ? Link : "div";
    return (
      <Comp
        ref={ref}
        className={cn(
          "w-full p-4 gap-3 flex flex-col md:flex-row items-start md:items-center bg-background rounded-4 border border-soft",
          className,
        )}
        href={href}
        {...props}
      />
    );
  },
);

Card.displayName = "Card";

const CardWrapper = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "w-full p-4 flex flex-col gap-4 justify-center bg-background rounded-4 border border-soft",
      className,
    )}
    {...props}
  />
));

CardWrapper.displayName = "CardWrapper";

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));

CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn("font-semibold leading-none", className)}
    {...props}
  />
));

CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));

CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));

CardContent.displayName = "CardContent";

const CardBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-1 flex-col items-start justify-center gap-1",
      className,
    )}
    {...props}
  />
));

CardBody.displayName = "CardBody";

const CardBodyWrapper = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex flex-col items-start justify-center gap-3 md:gap-0 md:flex-row md:between md:items-center",
      className,
    )}
    {...props}
  />
));

CardBodyWrapper.displayName = "CardBodyWrapper";

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
));

CardFooter.displayName = "CardFooter";

const CardSeparator = ({ className }: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn("w-full border-t-2 border-t-soft", className)} />;
};

CardSeparator.displayName = "CardSeparator";

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  CardBody,
  CardWrapper,
  CardSeparator,
  CardBodyWrapper,
};
