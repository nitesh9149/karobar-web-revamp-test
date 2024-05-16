import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { useDateFormatter } from "@/hooks/use-date-formatter";

export default function DateTooltip({ date }) {
  const dateFormatter = useDateFormatter();
  return (
    <Tooltip>
      <TooltipTrigger>{dateFormatter(date)}</TooltipTrigger>
      <TooltipContent title={dateFormatter(date)} />
    </Tooltip>
  );
}
