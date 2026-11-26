import type { ReactNode } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import {
  BreakdownDivider,
  BreakdownHoverCard,
  BreakdownRow,
  BreakdownRows,
} from "./breakdown-hover-card";

interface RateBreakdownHoverCardProps {
  rate: number | string;
  quantity: number | string;
  taxPercent: number | string;
  taxLabel: string;
  unitTitle?: string;
  className?: string;
  icon?: ReactNode;
}

/**
 * Explains a rate typed with its tax included: the rate as typed, the base
 * rate it holds once the tax is taken out, and what the quantity comes to at
 * that base rate.
 */
export function RateBreakdownHoverCard({
  rate,
  quantity,
  taxPercent,
  taxLabel,
  unitTitle,
  className,
  icon,
}: RateBreakdownHoverCardProps) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

  const rateWithTax = Number(rate) || 0;
  const itemQuantity = Number(quantity) || 0;
  const baseRate = rateWithTax / (1 + (Number(taxPercent) || 0) / 100);
  const subtotal = baseRate * itemQuantity;

  return (
    <BreakdownHoverCard
      title={t("subtotalBreakdown")}
      className={className}
      icon={icon}
    >
      <BreakdownRows>
        <BreakdownRow
          label={t("rateIncTaxFill", { tax: taxLabel })}
          value={currencyFormatter(rateWithTax)}
        />
        <BreakdownRow
          label={t("baseRateExcTaxFill", { tax: taxLabel })}
          value={currencyFormatter(baseRate)}
        />
        <BreakdownRow
          label={t("qty")}
          value={`x ${quantityFormatter(itemQuantity)}${
            unitTitle ? ` ${unitTitle}` : ""
          }`}
        />
      </BreakdownRows>
      <BreakdownDivider />
      <BreakdownRow
        label={t("subTotal")}
        value={currencyFormatter(subtotal)}
        emphasised
      />
    </BreakdownHoverCard>
  );
}
