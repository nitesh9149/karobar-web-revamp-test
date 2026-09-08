import { cn } from "@/utils";
import React, { ComponentProps, ElementType } from "react";

function Empty({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("max-w-5xl mx-auto", className)} {...props} />;
}

function EmptyHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("space-y-2 text-center", className)} {...props} />;
}

function EmptyTitle({
  as: Tag = "h1",
  className,
  ...props
}: { as?: ElementType } & ComponentProps<"h1">) {
  return (
    <Tag
      className={cn("text-24 font-bold text-default text-center", className)}
      {...props}
    />
  );
}

function EmptyDescription({
  as: Tag = "p",
  className,
  ...props
}: { as?: ElementType } & ComponentProps<"p">) {
  return (
    <Tag
      className={cn(
        "text-16 text-default-secondary font-normal text-center",
        className,
      )}
      {...props}
    />
  );
}

function EmptyFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex mt-4 gap-x-3 items-center justify-center", className)}
      {...props}
    />
  );
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyFooter };
