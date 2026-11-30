import {
  BILLING_RATE_TYPE,
  NO_ITEM_TAX,
  getBillingItemDiscountBase,
  getBillingItemTotals,
  getItemPriceRateType,
  toItemTaxPercent,
} from "@/components/sales/invoice-form-utils";

type TaxRateEntry = Record<string, string>;

// products and services are both taxed item-wise, like the invoice billing
// table
export function isQuickPosItemTaxable(item, itemWiseTax: boolean) {
  return !!itemWiseTax && !!item;
}

export function hasQuickPosItemTax(item, itemWiseTax: boolean) {
  return (
    isQuickPosItemTaxable(item, itemWiseTax) &&
    toItemTaxPercent(item?.taxPercent) !== NO_ITEM_TAX
  );
}

// the name the tax settings give a rate, e.g. "VAT 13%"
export function getTaxRateName(
  taxRate: TaxRateEntry[] | undefined,
  taxPercent,
) {
  const entry = taxRate?.find(
    (rate) => Number(Object.keys(rate)[0]) === Number(taxPercent),
  );
  return entry ? entry[Object.keys(entry)[0]] : "";
}

/**
 * The discount, tax and total of a billing item at a quantity. The discount
 * follows the discount percent, taken before tax (see
 * `getBillingItemDiscountBase`); the tax follows the item's tax rate and the
 * pricing mode of its rate.
 */
export function withQuickPosItemTotals(item, quantity, itemWiseTax: boolean) {
  const rate = Number(item?.rate) || 0;
  const hasItemTax = hasQuickPosItemTax(item, itemWiseTax);
  const taxPercent = hasItemTax ? item?.taxPercent : NO_ITEM_TAX;
  const rateType = hasItemTax ? item?.rateType : BILLING_RATE_TYPE.without;
  const discountAmount = Number(
    (
      getBillingItemDiscountBase({ rate, quantity, taxPercent, rateType }) *
      ((Number(item?.discountPercent) || 0) / 100)
    ).toFixed(2),
  );
  const { taxAmount, amount } = getBillingItemTotals({
    rate,
    quantity,
    discountAmount,
    taxPercent,
    rateType,
  });

  return {
    ...item,
    quantity,
    discountAmount,
    taxAmount: Number(taxAmount.toFixed(2)),
    totalAmount: Number(amount.toFixed(2)),
  };
}

/**
 * A billing item for an inventory item picked in quick pos. A taxed item bills
 * with its tax rate, in the pricing mode its sales price was saved with.
 */
export function createQuickPosBillingItem(
  item,
  quantity: number,
  itemWiseTax: boolean,
) {
  const taxPercent = toItemTaxPercent(item?.tax_rate);
  const billingItem = {
    idx: item?.idx,
    title: item?.name,
    salesPrice: item?.sales_price,
    rate: item?.sales_price,
    quantity,
    discountPercent: null,
    discountAmount: null,
    primaryUnit: item?.primary_unit_title,
    secondaryUnit: item?.secondary_unit_title,
    conversionRate: item?.conversion_rate,
    secondaryUnitSalesPrice: item?.secondary_unit_sales_price,
    isSecondaryUnit: false,
    wholesalePrice: item?.wholesale_price,
    wholesaleQuantity: item?.wholesale_quantity,
    totalAmount: 0,
    itemType: item?.item_type,
    netQuantity: item?.net_quantity,
    lowStock: item?.low_stock,
    taxPercent,
    taxCode: item?.tax_code ?? "",
    taxAmount: 0,
    rateType: getItemPriceRateType(item, "sales_price_with_tax"),
    salesPriceWithTax: !!item?.sales_price_with_tax,
    wholesalePriceWithTax: !!item?.wholesale_price_with_tax,
    secondarySalesPriceWithTax: !!item?.secondary_sales_price_with_tax,
  };

  return withQuickPosItemTotals(billingItem, quantity, itemWiseTax);
}
