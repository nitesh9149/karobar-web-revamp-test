export const EXPENSE_LIST_LINK = "/expense";

export const EXPENSE_RATE_TYPE = {
  without: "without",
  with: "with",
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
  taxPercent: "None",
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
  taxPercent: string;
  taxAmount: number | string;
  amount: number | string;
}

export interface ExpenseItemBreakdown {
  name: string;
  quantity: number;
  rate: number;
  rate_type?: ExpenseRateType;
  discount_percent?: number;
  discount_amount?: number;
  tax_percent?: number | null;
  tax_amount?: number;
  amount?: number;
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
    taxPercent:
      item?.tax_percent === null || item?.tax_percent === undefined
        ? "None"
        : String(item.tax_percent),
    taxAmount: Number(item?.tax_amount) || "",
    amount: Number(item?.amount) || Number(item?.quantity) * Number(item?.rate),
  };
}

export function mapFormValueToBreakdownItem(
  item: ExpenseItemFormValue,
): ExpenseItemBreakdown {
  return {
    name: item.name,
    quantity: Number(item.quantity),
    rate: Number(item.rate),
    rate_type: item.rateType,
    discount_percent: Number(item.discountPercent) || 0,
    discount_amount: Number(Number(item.discountAmount || 0).toFixed(2)),
    tax_percent: item.taxPercent === "None" ? null : Number(item.taxPercent),
    tax_amount: Number(Number(item.taxAmount || 0).toFixed(2)),
    amount: Number(Number(item.amount || 0).toFixed(2)),
  };
}
