import React from "react";
import { TableCell } from "@/components/ui/table";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/utils";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useTranslation } from "next-i18next";

export function ItemQuantityTableCell({
  itemType,
  netQuantity,
  lowStock,
  primaryUnitTitle,
  children,
}) {
  const { t } = useTranslation();
  const quantityFormatter = useQuantityFormatter();

  return (
    <TableCell>
      <div className="gap-x-3 flex items-center justify-between">
        {itemType === "service" ? (
          TABLE_FALLBACK_TEXT
        ) : netQuantity > lowStock ? (
          <p className="text-nowrap">
            {quantityFormatter(netQuantity ?? 0)} {primaryUnitTitle}
          </p>
        ) : (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className={cn(
                  "text-nowrap",
                  netQuantity > 0 ? "text-orange" : "text-error",
                )}
              >
                {quantityFormatter(netQuantity ?? 0)} {primaryUnitTitle}
              </button>
            </TooltipTrigger>
            <TooltipContent
              intent={netQuantity > 0 ? "warning" : "error"}
              title={t(toolTipMessage[netQuantity > 0 ? "low" : "out"])}
            />
          </Tooltip>
        )}
        {children}
      </div>
    </TableCell>
  );
}

const toolTipMessage = {
  out: "itemOutOfStocks",
  low: "itemOnLowStock",
};
