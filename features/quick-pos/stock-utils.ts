export function getStockQuantityLimit(
  billingItem: any,
  preventOutOfStockSale?: boolean,
): number | undefined {
  if (!preventOutOfStockSale || billingItem?.itemType !== "product") {
    return undefined;
  }
  const primaryStock = Number(billingItem?.netQuantity ?? 0);
  const conversionRate = Number(billingItem?.conversionRate);
  const stockInUnit =
    billingItem?.isSecondaryUnit && conversionRate
      ? primaryStock * conversionRate
      : primaryStock;
  return Math.max(0, Math.floor(stockInUnit));
}
