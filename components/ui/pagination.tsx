import * as React from "react";
import { cn } from "@/utils";
import { Button, type ButtonProps } from "@/components/ui/button";

const Pagination = (props: React.ComponentPropsWithoutRef<"nav">) => (
  <nav role="navigation" aria-label="pagination" {...props} />
);

Pagination.displayName = "Pagination";

const PaginationContent = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-row items-center gap-1", className)}
    {...props}
  />
));

PaginationContent.displayName = "PaginationContent";

const PaginationItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={className} {...props} />
));

PaginationItem.displayName = "PaginationItem";

const PaginationLink = ({
  className,
  isActive,
  size = "2",
  ...props
}: ButtonProps & { isActive: boolean }) => (
  <Button
    aria-current={isActive ? "page" : undefined}
    {...props}
    intent={isActive ? "primary" : "ghost"}
    size={size}
    className={cn(
      "w-[40px] h-[40px] border-soft text-default-secondary hover:text-primary hover:border hover:border-soft hover:bg-secondary",
      className,
      isActive && "text-white",
    )}
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  disabled = false,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to previous page"
    size="2"
    disabled={disabled}
    className={cn(
      "w-auto h-auto border-none hover:text-default-secondary",
      className,
      disabled &&
        "text-disabled active:text-disabled hover:text-disabled bg-background hover:bg-background active:bg-background disabled:cursor-not-allowed",
    )}
    {...props}
  >
    <>
      <span className="material-symbols-outlined text-[20px]">
        chevron_left
      </span>{" "}
      Prev
    </>
  </PaginationLink>
);
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({
  className,
  disabled = false,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => (
  <PaginationLink
    aria-label="Go to next page"
    size="2"
    disabled={disabled}
    className={cn(
      "w-auto h-auto border-none hover:text-default-secondary",
      className,
      disabled &&
        "text-disabled active:text-disabled hover:text-disabled bg-background hover:bg-background active:bg-background disabled:cursor-not-allowed",
    )}
    {...props}
  >
    <>
      Next{" "}
      <span className="material-symbols-outlined text-[20px]">
        chevron_right
      </span>
    </>
  </PaginationLink>
);
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({ className, ...props }) => (
  <span
    aria-hidden
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}
  >
    <span className="material-symbols-outlined text-14 text-default-secondary">
      more_horiz
    </span>
    <span className="sr-only">More pages</span>
  </span>
);

PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
