import React from "react";
import Avatar from "../avatar";
import { cn } from "@/utils";
import { format } from "date-fns";

const ReportSeparator = () => {
  return <div className="w-full h-[1px] my-4 bg-[#2500490E]" />;
};

const ReportInfoTitle = ({ className, children }) => {
  return (
    <h2
      className={cn("text-16 capitalize font-medium text-[#211F26]", className)}
    >
      {children}
    </h2>
  );
};

const ReportInfo = ({ label, value, type, className }) => {
  if (!label || !value) return;
  return (
    <div
      className={cn(
        "text-12 font-normal flex items-center gap-8 text-[#65636D]",
        type === "filter" && "text-[#211F26]",
        type === "total" && "font-medium text-[#211F26]",
        className,
      )}
    >
      <h6 className={cn(`w-[80px] capitalize`)}>{label}:</h6>
      <p>{value}</p>
    </div>
  );
};

const ReportInfoWrapper = ({ className, title, children }) => {
  return (
    <div className={cn("w-full space-y-2", className)}>
      <ReportInfoTitle>{title}</ReportInfoTitle>
      <div className="flex justify-between items-start">{children}</div>
    </div>
  );
};

const ReportTableInfo = ({ label, value, className }) => {
  if (!label) return;
  return (
    <div
      className={cn("flex gap-1 items-center text-12 font-normal", className)}
    >
      <h6 className={cn(`text-[#211F26] capitalize`)}>{label}</h6>
      <h6 className={cn(`text-[#65636D]`)}>
        {value instanceof Date
          ? format(new Date(value), "MMM dd, yyyy")
          : value}
      </h6>
    </div>
  );
};

const ReportTable = React.forwardRef(({ className, ...props }, ref) => (
  <div
    className={cn(
      "rounded-4 overflow-hidden border-[0.5px] border-[#f2d8ff1c] relative w-full",
      className,
    )}
  >
    <table ref={ref} className={cn("w-full")} {...props} />
  </div>
));

ReportTable.displayName = "ReportTable";

const ReportTableHeader = React.forwardRef(({ className, ...props }, ref) => (
  <thead ref={ref} className={cn("bg-[#FAF9FB]", className)} {...props} />
));

ReportTableHeader.displayName = "ReportTableHeader";

const ReportTableCell = React.forwardRef(({ className, ...props }, ref) => (
  <td
    ref={ref}
    className={cn(
      "min-w-[150px] p-3 text-12 font-normal text-[#211F26]",
      className,
    )}
    {...props}
  />
));
ReportTableCell.displayName = "ReportTableCell";

const ReportTableHead = React.forwardRef(({ className, ...props }, ref) => (
  <th
    ref={ref}
    className={cn(
      "text-12 h-9 font-medium text-[#65636D] text-left px-3",
      className,
    )}
    {...props}
  />
));
ReportTableHead.displayName = "ReportTableHead";

const ReportTableRow = React.forwardRef(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn("border-t-[0.5px] border-[#f2d8ff1c]", className)}
    {...props}
  />
));
ReportTableRow.displayName = "ReportTableRow";

const ReportTableBody = React.forwardRef(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("", className)} {...props} />
));

ReportTableBody.displayName = "ReportTableBody";

export {
  ReportInfo,
  ReportInfoTitle,
  ReportInfoWrapper,
  ReportTableInfo,
  ReportTable,
  ReportTableHeader,
  ReportTableHead,
  ReportTableRow,
  ReportTableBody,
  ReportTableCell,
};
