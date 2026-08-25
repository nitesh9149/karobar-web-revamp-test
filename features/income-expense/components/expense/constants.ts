export const EXPENSE_LIST_LINK = "/expense";

export const EXPENSE_RATE_TYPE = {
  without: "without_tax",
  with: "with_tax",
} as const;

export type ExpenseRateType =
  (typeof EXPENSE_RATE_TYPE)[keyof typeof EXPENSE_RATE_TYPE];

export const EXPENSE_RATE_TYPE_OPTIONS = [
  { label: "withoutTax", value: EXPENSE_RATE_TYPE.without },
  { label: "withTax", value: EXPENSE_RATE_TYPE.with },
];

export const EMPTY_EXPENSE_ITEM = {
  name: "",
  quantity: "",
  rate: "",
  rateType: EXPENSE_RATE_TYPE.without,
  discountPercent: "",
  discountAmount: "",
  // taxPercent: "",
  taxAmount: "",
  amount: "",
};

export interface ExpenseItemFormValue {
  name: string;
  quantity: number | string;
  rate: number | string;
  rateType: ExpenseRateType;
  discountPercent: number | string;
  discountAmount: number | string;
  taxPercent?: string;
  taxAmount: number | string;
  amount: number | string;
}

export interface ExpenseItemBreakdown {
  name?: string | null;
  quantity?: number | null;
  rate?: number | null;
  rate_type?: ExpenseRateType | null;
  discount_percent?: string | number | null;
  discount_amount?: string | number | null;
  tax_percent?: string | number | null;
  tax_amount?: string | number | null;
  amount?: string | number | null;
}

export function mapBreakdownItemToFormValue(
  item: ExpenseItemBreakdown,
): ExpenseItemFormValue {
  return {
    name: item?.name ?? "",
    quantity: Number(item?.quantity) || "",
    rate: Number(item?.rate) || "",
    rateType:
      item?.rate_type === EXPENSE_RATE_TYPE.with
        ? EXPENSE_RATE_TYPE.with
        : EXPENSE_RATE_TYPE.without,
    discountPercent: Number(item?.discount_percent) || "",
    discountAmount: Number(item?.discount_amount) || "",
    // left undefined so the tax Select stays unmatched and shows its placeholder
    taxPercent:
      item?.tax_percent === null || item?.tax_percent === undefined
        ? undefined
        : String(item.tax_percent),
    taxAmount: Number(item?.tax_amount) || "",
    amount: Number(item?.amount) || Number(item?.quantity) * Number(item?.rate),
  };
}

function toNullableNumber(value: number | string) {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

export function mapFormValueToBreakdownItem(
  item: ExpenseItemFormValue,
): ExpenseItemBreakdown {
  const quantity = toNullableNumber(item.quantity);
  const rate = toNullableNumber(item.rate);
  const amount = toNullableNumber(item.amount);
  const discountPercent = Number(item.discountPercent) || 0;
  const discountAmount = Number(item.discountAmount) || 0;
  const hasTax = item.taxPercent !== "None" && Boolean(item.taxPercent);

  // every key is always sent; an empty field goes as null so the API clears it
  return {
    name: item.name || null,
    quantity,
    rate,
    rate_type: item.rateType || null,
    amount: amount === null ? null : amount.toFixed(2),
    discount_percent: discountPercent > 0 ? String(discountPercent) : null,
    discount_amount: discountAmount > 0 ? discountAmount.toFixed(2) : null,
    // sent verbatim: it is a tax-rate option key ("13.00"), not a plain number
    tax_percent: hasTax ? item.taxPercent : null,
    tax_amount: hasTax ? (Number(item.taxAmount) || 0).toFixed(2) : null,
  };
}
