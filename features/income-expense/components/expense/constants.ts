import { getTaxRateName, type TaxRateEntry } from "@/utils";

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

/** The tax select's "no tax" option, the same value the invoice table uses. */
export const NO_EXPENSE_ITEM_TAX = "None";

// an expense item is not picked from the inventory, so it starts untaxed;
// picking a tax then starts its rate on "without tax"
export const EMPTY_EXPENSE_ITEM = {
  name: "",
  quantity: "",
  rate: "",
  rateType: EXPENSE_RATE_TYPE.without,
  discountPercent: "",
  discountAmount: "",
  taxPercent: NO_EXPENSE_ITEM_TAX,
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
  // the name of the tax rate picked, which tells it apart from another rate
  // at the same percent; saved as the item's `tax_code`
  taxName?: string;
  taxAmount: number | string;
  amount: number | string;
}

export interface ExpenseItemBreakdown {
  name?: string | null;
  quantity?: number | null;
  rate?: number | null;
  rate_type?: ExpenseRateType | null;
  rate_with_tax?: boolean | null;
  discount_percent?: string | number | null;
  discount_amount?: string | number | null;
  tax_percent?: string | number | null;
  tax_amount?: string | number | null;
  // the name of the tax rate, also sent inside `taxation`
  tax_code?: string | null;
  taxation?: { name: string; rate: number } | null;
  amount?: string | number | null;
}

export function mapBreakdownItemToFormValue(
  item: ExpenseItemBreakdown,
): ExpenseItemFormValue {
  const hasTax =
    item?.tax_percent !== null &&
    item?.tax_percent !== undefined &&
    item?.tax_percent !== "";
  return {
    name: item?.name ?? "",
    quantity: Number(item?.quantity) || "",
    rate: Number(item?.rate) || "",
    // an untaxed item has no pricing mode, so it reads as "without tax"
    rateType:
      hasTax && item?.rate_type === EXPENSE_RATE_TYPE.with
        ? EXPENSE_RATE_TYPE.with
        : EXPENSE_RATE_TYPE.without,
    discountPercent: Number(item?.discount_percent) || "",
    discountAmount: Number(item?.discount_amount) || "",
    taxPercent: hasTax ? String(item.tax_percent) : NO_EXPENSE_ITEM_TAX,
    // an item saved before tax names were sent has none, and shows as the
    // first rate at its percent
    taxName: hasTax ? (item?.tax_code ?? item?.taxation?.name ?? "") : "",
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
  taxRates: TaxRateEntry[],
): ExpenseItemBreakdown {
  const quantity = toNullableNumber(item.quantity);
  const rate = toNullableNumber(item.rate);
  const amount = toNullableNumber(item.amount);
  const discountPercent = Number(item.discountPercent) || 0;
  const discountAmount = Number(item.discountAmount) || 0;
  const hasTax =
    item.taxPercent !== NO_EXPENSE_ITEM_TAX && Boolean(item.taxPercent);
  // an untaxed item's rate is always without tax
  const rateType = hasTax
    ? item.rateType || EXPENSE_RATE_TYPE.without
    : EXPENSE_RATE_TYPE.without;
  // an item with no name picked (saved before names were sent) takes the
  // first rate at its percent
  const taxName = hasTax
    ? item.taxName || getTaxRateName(taxRates, item.taxPercent)
    : "";

  // every key is always sent; an empty field goes as null so the API clears it
  return {
    name: item.name || null,
    quantity,
    rate,
    rate_type: rateType,
    rate_with_tax: rateType === EXPENSE_RATE_TYPE.with,
    amount: amount === null ? null : amount.toFixed(2),
    discount_percent: discountPercent > 0 ? String(discountPercent) : null,
    discount_amount: discountAmount > 0 ? discountAmount.toFixed(2) : null,
    // sent verbatim: it is a tax-rate option key ("13.00"), not a plain number
    tax_percent: hasTax ? item.taxPercent : null,
    tax_amount: hasTax ? (Number(item.taxAmount) || 0).toFixed(2) : null,
    tax_code: hasTax ? taxName : null,
    taxation: hasTax ? { name: taxName, rate: Number(item.taxPercent) } : null,
  };
}
