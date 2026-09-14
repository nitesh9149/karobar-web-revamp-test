type ItemImportRow = Record<string, unknown>;

const OPTIONAL_NUMBER_FIELDS = [
  "wholesale_price",
  "wholesale_quantity",
  "secondary_unit_sales_price",
  "market_price",
];

const isEmpty = (value: unknown) =>
  value === undefined || value === null || String(value).trim() === "";

// blank optional cells are kept as "" in the table, the backend receives 0
// for optional numbers, null for conversion rate and "" for units
function toItemBulkPayload<T extends ItemImportRow>(rows: T[]) {
  return rows.map((row) => {
    const payload: ItemImportRow = { ...row };
    OPTIONAL_NUMBER_FIELDS.forEach((field) => {
      if (isEmpty(payload[field])) payload[field] = 0;
    });
    if (isEmpty(payload.conversion_rate)) payload.conversion_rate = null;
    if (isEmpty(payload.primary_unit)) payload.primary_unit = "";
    if (isEmpty(payload.secondary_unit)) payload.secondary_unit = "";
    return payload as T;
  });
}

export { toItemBulkPayload };
