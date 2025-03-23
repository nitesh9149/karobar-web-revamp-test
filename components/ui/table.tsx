import * as React from "react";

import { cn } from "@/utils";
import { Skeleton } from "./skeleton";

const Table = React.forwardRef<
  HTMLDivElement,
  {
    containerClassName?: string;
    onTableContainerScroll?: (
      event: React.UIEvent<HTMLDivElement, UIEvent>,
    ) => void;
  } & React.ComponentProps<"table">
>(
  (
    { className, containerClassName, onTableContainerScroll, ...props },
    ref,
  ) => (
    <div
      ref={ref}
      onScroll={onTableContainerScroll}
      style={{ overflowAnchor: "none" }}
      className={cn(
        "max-h-[550px] border h-full border-border rounded-4 relative w-full overflow-x-auto scrollbar-thin",
        containerClassName,
      )}
    >
      <table className={cn("w-full", className)} {...props} />
    </div>
  ),
);

Table.displayName = "Table";

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn("sticky top-0 z-[1] bg-secondary", className)}
    {...props}
  />
));

TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    className={cn("[&_tr:last-child]:border-0 [&_tr]:bg-background", className)}
    {...props}
  />
));

TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("border-t font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
));

TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn("border-b hover:bg-secondary border-disabled", className)}
    {...props}
  />
));

TableRow.displayName = "TableRow";

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement> & { action?: boolean }
>(({ className, action = false, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "h-11 text-default-secondary text-nowrap p-3 text-left font-medium",
      action && "w-[120px]",
      className,
    )}
    {...props}
  />
));

TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement> & { action?: boolean }
>(({ className, action = false, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "min-w-[150px] md:min-w-0 px-3 py-4 text-14 font-normal text-default",
      action && "min-w-[120px] px-1",
      className,
    )}
    {...props}
  />
));

TableCell.displayName = "TableCell";

function TableSkeleton({ col, row = 10 }: { col: number; row?: number }) {
  return [...Array(row).keys()].map((id) => (
    <TableRow key={id}>
      {[...Array(col).keys()].map((id) => (
        <TableCell className="min-w-0" key={id}>
          <Skeleton className="w-full h-3.5" />
        </TableCell>
      ))}
    </TableRow>
  ));
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableSkeleton,
};
