import React from "react";
import { format } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

export default function DateTooltip({ date }) {
  const convertedDate = new Date(date);
  return (
    <Tooltip>
      <TooltipTrigger>{format(convertedDate, "yyyy MMM dd")}</TooltipTrigger>
      <TooltipContent title={format(convertedDate, "dd MMM yyyy h:mm a")} />
    </Tooltip>
  );
}
