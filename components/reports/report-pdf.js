import React from "react";
import Avatar from "../avatar";
import { cn } from "@/utils";
import { useBusinessDetail } from "@/query-mutations/business";
import { format } from "date-fns";

const ReportPDFWrapper = React.forwardRef(
  ({ className, children, infoSection }, ref) => {
    return (
      <div
        ref={ref}
        style={{ display: "none" }}
        className={cn("w-full p-8 absolute", className)}
      >
        <ReportHeader />
        <ReportSeparator />
        {infoSection}
        <ReportSeparator />
        {children}
      </div>
    );
  }
);

ReportPDFWrapper.displayName = "ReportPDFWrapper";

const ReportHeader = () => {
  const { data: businessDetail } = useBusinessDetail();
  return (
    <div className="flex justify-between items-center">
      <div className="flex gap-3 items-center">
        <div className="space-y-2">
          <h2 className="text-24 font-semibold text-[#211F26] capitalize">
            {businessDetail?.name}
          </h2>
          <div className="flex gap-2 items-center">
            {businessDetail?.address && (
              <h6 className="text-16 font-normal text-[#65636D]">
                {businessDetail.address}
              </h6>
            )}
            {businessDetail?.phone_number && (
              <>
                <span aria-hidden>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="4"
                    height="4"
                    viewBox="0 0 4 4"
                    fill="none"
                  >
                    <circle cx="2" cy="2" r="2" fill="#D5D3DB" />
                  </svg>
                </span>

                <h6 className="text-16 font-normal text-[#65636D]">
                  {businessDetail.phone_number}
                </h6>
              </>
            )}
          </div>
        </div>
      </div>
      {/* logo section */}
      <div className="flex gap-1.5 ">
        <Avatar
          src="/img/logo.png"
          alt="logo of karobar"
          className="size-11 flex-shrink-0"
        />
        <div className="space-y-1">
          <p className="text-12 font-normal text-[#65636D]">Generated From</p>
          <h6 className="text-16 font-semibold text-[#211F26]">Karobar App</h6>
        </div>
      </div>
    </div>
  );
};

const ReportSeparator = () => {
  return <div className="w-full h-[1px] my-4 bg-[#2500490E]" />;
};

const ReportInfoTitle = ({ className, children }) => {
  return (
    <h2 className={cn("text-16 font-medium text-[#211F26]", className)}>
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
        className
      )}
    >
      <h6 className={cn(`w-[80px] capitalize`)}>{label}:</h6>
      <p>
        {value instanceof Date
          ? format(new Date(value), "MMM dd, yyyy")
          : value}
      </p>
    </div>
  );
};

const ReportInfoWrapper = ({ className, children }) => {
  return (
    <div className={cn("w-full flex items-start justify-between", className)}>
      {children}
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
      className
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
      className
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
      className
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
  ReportPDFWrapper,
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
