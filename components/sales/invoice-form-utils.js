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
    rateType: BILLING_RATE_TYPE.without,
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
 * How much of a billing row is tax, and what the row is worth with its
 * discount and tax applied. `rateType` says whether the rate typed on the row
 * already carries its tax: `with_tax` splits the tax out of the discounted
 * amount, `without_tax` treats the rate as the base price and adds the tax on
 * top of it. Both tax the discounted amount, like the expense items table and
 * the invoice pdf.
 */
export function getBillingItemTotals({
  rate,
  quantity,
  discountAmount,
  taxPercent,
  rateType = BILLING_RATE_TYPE.without,
}) {
  const normalAmount = (Number(rate) || 0) * (Number(quantity) || 0);
  const discountedAmount = normalAmount - (Number(discountAmount) || 0);
  const percent = taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0;

  if (!percent) return { taxAmount: 0, amount: discountedAmount };

  if (rateType === BILLING_RATE_TYPE.with) {
    return {
      taxAmount: discountedAmount - discountedAmount / (1 + percent / 100),
      amount: discountedAmount,
    };
  }

  const taxAmount = (discountedAmount * percent) / 100;

  return { taxAmount, amount: discountedAmount + taxAmount };
}

/**
 * The rate implied by an amount typed on a billing row. The typed amount is
 * what the row is finally worth, so the tax a `without_tax` row adds on top is
 * taken back out before the discount percent is undone.
 */
export function getRateFromBillingItemAmount({
  amount,
  quantity,
  discountPercent,
  taxPercent,
  rateType = BILLING_RATE_TYPE.without,
}) {
  const itemQuantity = Number(quantity) || 0;
  const discountFraction = (Number(discountPercent) || 0) / 100;

  if (!itemQuantity || discountFraction >= 1) return 0;

  const percent = taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0;
  const typedAmount = Number(amount) || 0;
  const discountedAmount =
    percent && rateType !== BILLING_RATE_TYPE.with
      ? typedAmount / (1 + percent / 100)
      : typedAmount;

  return discountedAmount / (itemQuantity * (1 - discountFraction));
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
