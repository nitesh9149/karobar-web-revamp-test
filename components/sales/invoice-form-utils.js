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
 * sent without `meta.taxation` when the invoice is submitted.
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
 * The tax a saved billing item (from the transaction detail api) carries. The
 * api sends it as `meta.taxation` ({ name, rate, rate_with_tax, amount }) next
 * to the `tax_percent` column; the flat `tax_code` / `rate_type` / `tax_amount`
 * fields older responses carried are read only when `meta.taxation` is absent.
 * `taxAmount` stays `undefined` / `null` when the api has none, so callers can
 * work it out from the rate instead.
 */
export function readItemTaxation(item) {
  const taxation = item?.meta?.taxation;

  if (taxation) {
    return {
      taxPercent: toItemTaxPercent(item?.tax_percent ?? taxation.rate),
      taxName: taxation.name ?? "",
      taxAmount: taxation.amount,
      // a missing or null rate_with_tax means the rate is without tax
      rateType:
        taxation.rate_with_tax === true
          ? BILLING_RATE_TYPE.with
          : BILLING_RATE_TYPE.without,
    };
  }

  return {
    taxPercent: toItemTaxPercent(item?.tax_percent),
    taxName: item?.tax_code ?? "",
    taxAmount: item?.tax_amount,
    rateType:
      item?.rate_type === BILLING_RATE_TYPE.with
        ? BILLING_RATE_TYPE.with
        : BILLING_RATE_TYPE.without,
  };
}

/**
 * The `meta` a taxed billing item is sent with. Item tax travels only inside
 * `meta.taxation`; the api rejects a `tax_percent` sent without it, and an item
 * sent without `meta.taxation` has its stored tax cleared.
 * `taxName` + `taxPercent` must be a pair from the business's tax rates.
 */
export function toItemTaxationMeta({
  taxName,
  taxPercent,
  taxAmount,
  rateType,
}) {
  return {
    taxation: {
      name: taxName,
      rate: taxPercent,
      // whether the rate already carries its tax, so an edit reopens the row
      // the way it was billed
      rate_with_tax: rateType === BILLING_RATE_TYPE.with,
      // the server stores the amount as sent, it does not work it out again
      amount: (Number(taxAmount) || 0).toFixed(2),
    },
  };
}

/**
 * The first error message found anywhere in an api validation error (a
 * string, a list of them, or an object / list nesting them), e.g. the
 * transaction's `meta` error, where each billing item's errors sit at its
 * index and item tax errors sit inside its `meta.taxation`.
 */
export function getFirstErrorMessage(error) {
  if (typeof error === "string") return error;

  const values = Array.isArray(error)
    ? error
    : error && typeof error === "object"
      ? Object.values(error)
      : [];

  for (const value of values) {
    const message = getFirstErrorMessage(value);
    if (message) return message;
  }

  return "";
}

/**
 * The saved idx of every item a transaction was saved with item tax on. While
 * that transaction is edited those rows keep their tax flow even with
 * item-wise tax off (see `canBillingRowCarryItemTax`).
 */
export function getSavedTaxedItemIdxs(transactionDetail) {
  return (transactionDetail?.items ?? [])
    .filter(
      (item) => item?.idx && readItemTaxation(item).taxPercent !== NO_ITEM_TAX,
    )
    .map((item) => item.idx);
}

/**
 * Whether a billing row can carry item tax: every row can with item-wise tax
 * on; with it off only a row still holding an item it was saved with tax for.
 * Picking another item on that row clears its saved idx, so it then bills as a
 * new row, untaxed.
 */
export function canBillingRowCarryItemTax(
  row,
  itemWiseTax,
  savedTaxedItemIdxs,
) {
  return (
    !!itemWiseTax || (!!row?.idx && !!savedTaxedItemIdxs?.includes(row.idx))
  );
}

/**
 * The pricing mode a billing row starts in when its rate is a price picked
 * from the item, from the with / without tax flag the item saved that price
 * with (`sales_price_with_tax`, `purchase_price_with_tax`,
 * `wholesale_price_with_tax`, `secondary_sales_price_with_tax`). An item with
 * no tax rate has no pricing mode, so it bills without tax.
 */
export function getItemPriceRateType(item, withTaxFlag) {
  return toItemTaxPercent(item?.tax_rate) !== NO_ITEM_TAX && item?.[withTaxFlag]
    ? BILLING_RATE_TYPE.with
    : BILLING_RATE_TYPE.without;
}

/**
 * What a billing row's discount is taken off: its rate × quantity, with the
 * tax taken out first when the rate carries it. So the discount, like the
 * mobile app's, is always before tax: 10% off a 500 rate that includes 15% tax
 * is 10% of 434.78 = 43.48, not 50. Discount percent ↔ amount conversions go
 * through this base.
 */
export function getBillingItemDiscountBase({
  rate,
  quantity,
  taxPercent,
  rateType = BILLING_RATE_TYPE.without,
}) {
  const normalAmount = (Number(rate) || 0) * (Number(quantity) || 0);
  const percent = taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0;

  return rateType === BILLING_RATE_TYPE.with && percent
    ? normalAmount / (1 + percent / 100)
    : normalAmount;
}

/**
 * How much of a billing row is tax, and what the row is worth with its
 * discount and tax applied. `rateType` says whether the rate typed on the row
 * already carries its tax: `with_tax` takes the tax out of the rate first,
 * `without_tax` treats the rate as the base price. Either way the discount
 * (always before tax, see `getBillingItemDiscountBase`) comes off that base
 * and the tax is added on what is left.
 */
export function getBillingItemTotals({
  rate,
  quantity,
  discountAmount,
  taxPercent,
  rateType = BILLING_RATE_TYPE.without,
}) {
  const taxableAmount =
    getBillingItemDiscountBase({ rate, quantity, taxPercent, rateType }) -
    (Number(discountAmount) || 0);
  const percent = taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0;

  if (!percent) return { taxAmount: 0, amount: taxableAmount };

  const taxAmount = (taxableAmount * percent) / 100;

  return { taxAmount, amount: taxableAmount + taxAmount };
}

/**
 * What a saved billing item (from the transaction detail api) is worth: its
 * discount, the tax it carries and its final amount. The tax saved on the item
 * is preferred, it is worked out from the rate only for items saved without
 * one. The saved discount is before tax, so a `with_tax` rate has its tax
 * taken out before the discount comes off, and the tax is then added back.
 */
export function getSavedBillingItemTotals(item) {
  const discountAmount = Number(item?.discount_amount) || 0;
  const {
    taxPercent,
    taxName,
    taxAmount: savedTaxAmount,
    rateType,
  } = readItemTaxation(item);
  const discountBase = getBillingItemDiscountBase({
    rate: item?.rate,
    quantity: item?.quantity,
    taxPercent,
    rateType,
  });
  const discountPercent =
    discountAmount && discountBase ? (discountAmount / discountBase) * 100 : 0;
  const taxableAmount = discountBase - discountAmount;

  // items saved on dev builds can carry a null amount until they are re-saved
  const hasSavedTaxAmount =
    savedTaxAmount !== undefined &&
    savedTaxAmount !== null &&
    savedTaxAmount !== "";
  const taxAmount = hasSavedTaxAmount
    ? Number(savedTaxAmount) || 0
    : getBillingItemTotals({
        rate: item?.rate,
        quantity: item?.quantity,
        discountAmount,
        taxPercent,
        rateType,
      }).taxAmount;

  return {
    discountAmount,
    discountPercent,
    // whether the item was saved with a tax rate, a 0% one too: its tax is
    // shown (as 0) so it reads as taxed at 0%, not as untaxed
    hasTax: taxPercent !== NO_ITEM_TAX,
    taxAmount,
    taxLabel:
      taxName || `${taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0}%`,
    amount: taxableAmount + taxAmount,
  };
}

/**
 * The discount, tax and amount of saved billing items added up, for the sub
 * total row under the billing items table.
 */
export function sumSavedBillingItemTotals(rows) {
  return rows.reduce(
    (total, row) => ({
      discountAmount: total.discountAmount + row.discountAmount,
      taxAmount: total.taxAmount + row.taxAmount,
      amount: total.amount + row.amount,
    }),
    { discountAmount: 0, taxAmount: 0, amount: 0 },
  );
}

/**
 * The rate implied by an amount typed on a billing row. The typed amount is
 * what the row is finally worth, so the tax a `without_tax` row adds on top is
 * taken back out before the discount percent is undone. A `with_tax` row needs
 * no such step: its amount is rate × quantity × (1 − discount%) whether the
 * discount is taken before or after tax.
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
