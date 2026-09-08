/**
 * Shared pure helpers for the invoice billing form
 * (`create-edit-invoice-form`, `invoice-table`, `invoice-table-row`).
 *
 * These are intentionally framework-free so they can be reused by any of the
 * billing components without creating circular imports.
 */

/**
 * Value the tax select carries when a billing item is not taxed. It is a
 * sentinel because a radix select item cannot hold an empty string; it is
 * mapped back to an empty `tax_percent` before the invoice is submitted.
 */
export const NO_ITEM_TAX = "None";

/**
 * Whether the rate typed on a billing row already carries its tax. Mirrors the
 * expense items table so both tables speak the same values.
 */
export const BILLING_RATE_TYPE = {
  without: "without_tax",
  with: "with_tax",
};

export const BILLING_RATE_TYPE_OPTIONS = [
  { label: "withoutTax", value: BILLING_RATE_TYPE.without },
  { label: "withTax", value: BILLING_RATE_TYPE.with },
];

/**
 * The empty billing-item row used whenever a new line is appended to the table.
 * Returns a fresh object each call so React Hook Form rows never share a reference.
 */
export function createEmptyBillingItem() {
  return {
    idx: "",
    name: "",
    quantity: "",
    rate: "",
    rateType: BILLING_RATE_TYPE.with,
    discountPercent: "",
    discountAmount: "",
    taxPercent: NO_ITEM_TAX,
    taxAmount: "",
    amount: "",
  };
}

/**
 * Normalises whatever the api gives for an item tax rate (`null`, `""`, a
 * number, a string) into the value the tax select works with.
 */
export function toItemTaxPercent(taxPercent) {
  return taxPercent === undefined ||
    taxPercent === null ||
    taxPercent === "" ||
    taxPercent === NO_ITEM_TAX
    ? NO_ITEM_TAX
    : String(taxPercent);
}

/**
 * Splits a tax inclusive rate into the rate before tax and the tax carried by
 * one unit, e.g. a rate of 300 at 13% is 265.49 of base rate and 34.51 of tax.
 * An untaxed item keeps the entered rate as its base rate and carries no tax.
 */
export function getItemTaxBreakdown(rate, taxPercent) {
  const enteredRate = Number(rate) || 0;
  const percent = taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0;

  if (!percent) return { baseRate: enteredRate, taxPerUnit: 0 };

  const baseRate = enteredRate / (1 + percent / 100);

  return { baseRate, taxPerUnit: enteredRate - baseRate };
}

/**
 * The amount and tax of a single billing row. The rate is tax inclusive, so
 * the discount comes off the entered rate and the tax is the portion of the
 * undiscounted rate, which keeps `amount` at `rate x quantity - discount`.
 */
export function getBillingItemTotals({
  rate,
  quantity,
  discountAmount,
  taxPercent,
}) {
  const { baseRate, taxPerUnit } = getItemTaxBreakdown(rate, taxPercent);
  const itemQuantity = Number(quantity) || 0;
  const discount = Number(discountAmount) || 0;

  const taxAmount = taxPerUnit * itemQuantity;
  const amount = baseRate * itemQuantity - discount + taxAmount;

  return { taxAmount, amount };
}

/**
 * Builds the unit dropdown options for an item.
 * `source` is the object that directly exposes the unit fields
 * (e.g. the selected item `data`, or `itemField.name`).
 */
export function buildUnits(source) {
  const units = [];
  if (source?.primary_unit_title) {
    units.push({ title: source.primary_unit_title, value: 0 });
  }
  if (source?.secondary_unit_title) {
    units.push({
      title: source.secondary_unit_title,
      value: source.conversion_rate,
    });
  }
  return units;
}

/**
 * Returns the transaction items that are no longer present in the current
 * invoice rows, shaped for the `deleted_items` payload. Returns `undefined`
 * when `transactionItems` is missing (callers guard on `.length`).
 */
export function getDeletedTransactionItems(invoiceItems, transactionItems) {
  const invoiceItemsIdxSet = new Set(invoiceItems?.map((obj) => obj.idx));
  const missingObjects = transactionItems?.filter(
    (obj) => !invoiceItemsIdxSet?.has(obj?.idx),
  );
  return missingObjects?.map((item) => ({
    itemTransaction: item.idx,
    itemIdx: item?.item,
  }));
}
