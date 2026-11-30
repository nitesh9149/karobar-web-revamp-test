import type { ReactNode } from "react";
import { useTranslation } from "@/lib/next-i18next";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  BreakdownDivider,
  BreakdownHoverCard,
  BreakdownRow,
  BreakdownRows,
} from "./breakdown-hover-card";
import { BILLING_RATE_TYPE } from "./invoice-form-utils";

export interface PriceBreakdown {
  subtotal: number;
  discount: number;
  taxableAmount: number;
  tax: number;
  total: number;
}

export const EMPTY_PRICE_BREAKDOWN: PriceBreakdown = {
  subtotal: 0,
  discount: 0,
  taxableAmount: 0,
  tax: 0,
  total: 0,
};

/**
 * What a billing row's amount is made up of: the quantity's worth before
 * tax, the discount taken off it, the taxable amount left, the tax added on
 * top, and the total. Every figure is before tax so the breakdown adds up line
 * by line; a rate that includes its tax has that tax taken out first, the same
 * base the rate's subtotal breakdown shows, and the discount is already before
 * tax (see `getBillingItemDiscountBase`). The tax and
 * total are the row's own tax and amount, so a breakdown never disagrees with
 * the table.
 */
export function getBillingItemPriceBreakdown({
  rate,
  quantity,
  discountAmount,
  taxPercent,
  rateType,
  taxAmount,
  amount,
}: {
  rate: number | string;
  quantity: number | string;
  discountAmount: number | string;
  taxPercent: number | string;
  rateType: string;
  taxAmount: number | string;
  amount: number | string;
}): PriceBreakdown {
  const taxFactor =
    rateType === BILLING_RATE_TYPE.with
      ? 1 + (Number(taxPercent) || 0) / 100
      : 1;
  const tax = Number(taxAmount) || 0;
  const total = Number(amount) || 0;

  return {
    subtotal: ((Number(rate) || 0) * (Number(quantity) || 0)) / taxFactor,
    discount: Number(discountAmount) || 0,
    taxableAmount: total - tax,
    tax,
    total,
  };
}

/** Adds up the breakdowns of every billing row, for the table's subtotal. */
export function sumPriceBreakdowns(breakdowns: PriceBreakdown[]) {
  return breakdowns.reduce<PriceBreakdown>(
    (sum, breakdown) => ({
      subtotal: sum.subtotal + breakdown.subtotal,
      discount: sum.discount + breakdown.discount,
      taxableAmount: sum.taxableAmount + breakdown.taxableAmount,
      tax: sum.tax + breakdown.tax,
      total: sum.total + breakdown.total,
    }),
    EMPTY_PRICE_BREAKDOWN,
  );
}

interface PriceBreakdownHoverCardProps {
  breakdown: PriceBreakdown;
  className?: string;
  icon?: ReactNode;
}

/** Explains one billing row's amount. */
export function PriceBreakdownHoverCard({
  breakdown,
  className,
  icon,
}: PriceBreakdownHoverCardProps) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();

  return (
    <BreakdownHoverCard
      title={t("priceBreakdown")}
      className={className}
      icon={icon}
    >
      <BreakdownRows>
        <BreakdownRow
          label={t("subTotal")}
          value={currencyFormatter(breakdown.subtotal)}
        />
        {/* a row billed without a discount has no discount line */}
        {breakdown.discount > 0 && (
          <BreakdownRow
            label={t("discountAmount")}
            value={`- ${currencyFormatter(breakdown.discount)}`}
          />
        )}
        <BreakdownRow
          label={t("taxableAmount")}
          value={currencyFormatter(breakdown.taxableAmount)}
        />
        <BreakdownRow
          label={t("taxAmount")}
          value={`+ ${currencyFormatter(breakdown.tax, {
            showCurrencySymbol: false,
          }).trim()}`}
        />
      </BreakdownRows>
      <BreakdownDivider />
      <BreakdownRow
        label={t("totalAmount")}
        value={currencyFormatter(breakdown.total)}
        emphasised
      />
    </BreakdownHoverCard>
  );
}

/**
 * Whether a summed breakdown has anything to explain: the subtotal only
 * differs from the item amount once a discount or a tax is applied.
 */
export function hasSubtotalBreakdown(breakdown: PriceBreakdown) {
  return breakdown.discount > 0 || breakdown.tax > 0;
}

/**
 * Explains the billing table's subtotal, every row's breakdown added up. Only
 * the lines that apply are shown: the discount lines when a discount is
 * applied, the taxable amount and tax lines when a tax is.
 */
export function SubtotalPriceBreakdownHoverCard({
  breakdown,
  className,
}: PriceBreakdownHoverCardProps) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();

  const hasDiscount = breakdown.discount > 0;
  const hasTax = breakdown.tax > 0;

  return (
    <BreakdownHoverCard title={t("priceBreakdown")} className={className}>
      <BreakdownRows>
        <BreakdownRow
          label={t("totalItemAmount")}
          value={currencyFormatter(breakdown.subtotal)}
        />
        {hasDiscount && (
          <BreakdownRow
            label={t("totalDiscountAmount")}
            value={`- ${currencyFormatter(breakdown.discount)}`}
          />
        )}
        {hasTax && (
          <>
            <BreakdownRow
              label={t("taxableAmount")}
              value={currencyFormatter(breakdown.taxableAmount)}
            />
            <BreakdownRow
              label={t("totalTaxAmount")}
              value={`+ ${currencyFormatter(breakdown.tax)}`}
            />
          </>
        )}
      </BreakdownRows>
      <BreakdownDivider />
      <BreakdownRow
        label={t("subTotal")}
        value={currencyFormatter(breakdown.total)}
        emphasised
      />
    </BreakdownHoverCard>
  );
}
