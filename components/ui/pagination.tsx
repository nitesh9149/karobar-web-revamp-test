import * as React from "react";
import { cn } from "@/utils";
import { useTranslation } from "next-i18next";
import { Button, type ButtonProps } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "../icons";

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
  isActiveClassName,
  size = "2",
  ...props
}: ButtonProps & { isActive?: boolean; isActiveClassName?: string }) => (
  <Button
    aria-current={isActive ? "page" : undefined}
    {...props}
    size={size}
    className={cn(
      "w-[40px] h-[40px] border-soft text-default-secondary hover:text-primary hover:border hover:border-soft hover:bg-secondary",
      className,
      isActive && "text-white",
      isActive && isActiveClassName,
    )}
  />
);

PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  disabled = false,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const { t } = useTranslation();
  return (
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
        <ChevronLeft className="" /> {t("prev")}
      </>
    </PaginationLink>
  );
};

PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({
  className,
  disabled = false,
  ...props
}: React.ComponentProps<typeof PaginationLink>) => {
  const { t } = useTranslation();
  return (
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
        {t("next")}
        <ChevronRight className="" />
      </>
    </PaginationLink>
  );
};

PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({
  className,
  ...props
}: {
  className?: string;
}) => {
  const { t } = useTranslation();
  return (
    <span
      aria-hidden
      className={cn("flex h-9 w-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon />
      <span className="sr-only">{t("morePages")}</span>
    </span>
  );
};

PaginationEllipsis.displayName = "PaginationEllipsis";

const MoreHorizontalIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 16 16"
  >
    <path
      stroke="#211F26"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="M8 8.666a.667.667 0 1 0 0-1.333.667.667 0 0 0 0 1.333"
    ></path>
    <path
      stroke="#211F26"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.25"
      d="M12.667 8.666a.667.667 0 1 0 0-1.333.667.667 0 0 0 0 1.333M3.333 8.666a.667.667 0 1 0 0-1.333.667.667 0 0 0 0 1.333"
    ></path>
  </svg>
);

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
