/**
 * Shared pure helpers for the invoice billing form
 * (`create-edit-invoice-form`, `invoice-table`, `invoice-table-row`).
 *
 * These are intentionally framework-free so they can be reused by any of the
 * billing components without creating circular imports.
 */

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
    discountPercent: "",
    discountAmount: "",
    taxPercent: "",
    taxAmount: "",
    amount: "",
  };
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

/**
 * Sanitizes a raw numeric input string for the locale-aware amount cells:
 * strips everything except digits and the locale decimal separator, caps the
 * integer and decimal lengths, and normalizes the separator back to ".".
 *
 * The discount-percent cell trims the integer part to 3 digits instead of
 * `amountLength`, which is expressed via `integerTrimLength`.
 */
export function clampDecimalInput(
  rawValue,
  {
    decimalSeparator,
    amountLength,
    decimalPlace = 2,
    integerTrimLength = amountLength,
  },
) {
  const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");
  const input = String(rawValue).replace(regex, "");
  const parts = input.split(decimalSeparator);

  if (parts[0].length > amountLength) {
    parts[0] = parts[0].substring(0, integerTrimLength);
  }
  if (parts.length > 1 && parts[1].length > decimalPlace) {
    parts[1] = parts[1].substring(0, decimalPlace);
  }
  if (parts.length > 1 && parts[0] === "") {
    parts[0] = "0";
  }

  const output =
    parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];
  return output.replace(decimalSeparator, ".");
}
