import React from "react";
import { BodySm, HeadingSm } from "../ui/typography";
import { cn } from "@/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { InfoIcon } from "../icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";

const ReportCard = ({
  amount,
  type = "cash",
  description,
  message,
  amountClassName,
}) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <div className="p-4 grow bg-secondary rounded-2 space-y-2 max-w-[250px]">
      <HeadingSm className={cn("", amountClassName)}>
        {type === "cash"
          ? currencyFormatter(amount ?? 0)
          : type === "stock"
          ? `${amount} pcs`
          : `${amount} Entries`}
      </HeadingSm>
      <div className="flex items-center gap-1.5">
        <BodySm>{description}</BodySm>
        {message && (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="ghost" size="1">
                <InfoIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title={message} />
          </Tooltip>
        )}
      </div>
    </div>
  );
};

const ReportCardWrapper = ({ children, className, ...props }) => {
  return (
    <div
      className={cn("flex flex-wrap items-center gap-4", className)}
      {...props}
    >
      {children}
    </div>
  );
};
export { ReportCard, ReportCardWrapper };
