import React from "react";
import { BodySm, HeadingSm } from "../ui/typography";
import { cn } from "@/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import { InfoIcon } from "../icons";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Skeleton } from "../ui/skeleton";
import { useTranslation } from "@/lib/next-i18next";

const ReportCard = ({
  amount,
  type = "cash",
  primaryUnit,
  description,
  info,
  amountClassName,
}) => {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <div className="p-4 grow bg-secondary rounded-2 space-y-2 max-w-[250px]">
      <HeadingSm className={cn("", amountClassName)}>
        {type === "cash"
          ? currencyFormatter(amount ?? 0)
          : type === "stock"
            ? `${amount} ${primaryUnit ?? ""}`
            : `${amount} ${t("entries")}`}
      </HeadingSm>
      <div className="flex items-center gap-1.5">
        <BodySm>{t(description)}</BodySm>
        {info && (
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="ghost" size="1">
                <InfoIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title={info} />
          </Tooltip>
        )}
      </div>
    </div>
  );
};

const ReportCardSkeleton = () => {
  return <Skeleton className="w-[250px] h-20 rounded-4" />;
};

const ReportCardWrapper = ({ children, className, count = 0, ...props }) => {
  if (count < 1) return null;
  return (
    <div
      className={cn("flex flex-wrap items-center gap-4", className)}
      {...props}
    >
      {children}
    </div>
  );
};
export { ReportCard, ReportCardWrapper, ReportCardSkeleton };
