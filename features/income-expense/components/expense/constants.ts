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
  // at the same percent; saved as the item's `taxation.name`
  taxName?: string;
  taxAmount: number | string;
  amount: number | string;
}

/** An expense item's tax, in the same shape as a sales billing item's `meta.taxation`. */
export interface ExpenseItemTaxation {
  name: string;
  rate: number | string;
  rate_with_tax: boolean;
  amount: string;
}

export interface ExpenseItemBreakdown {
  name?: string | null;
  quantity?: number | null;
  rate?: number | null;
  discount_percent?: string | number | null;
  discount_amount?: string | number | null;
  taxation?: Partial<ExpenseItemTaxation> | null;
  amount?: string | number | null;
  // the flat tax fields items were saved with before `taxation`; read only,
  // never sent
  rate_type?: ExpenseRateType | null;
  rate_with_tax?: boolean | null;
  tax_percent?: string | number | null;
  tax_amount?: string | number | null;
  tax_code?: string | null;
}

/**
 * The tax a saved expense item carries. It is read from `taxation`, as on a
 * sales billing item; each value falls back to the flat field older items were
 * saved with. An item with no name shows as the first rate at its percent.
 */
export function readExpenseItemTaxation(item: ExpenseItemBreakdown) {
  const taxation = item?.taxation;
  const taxPercent = taxation?.rate ?? item?.tax_percent;
  const hasTax =
    taxPercent !== null && taxPercent !== undefined && taxPercent !== "";
  // a missing rate_with_tax means the rate is without tax
  const rateWithTax =
    taxation?.rate_with_tax ??
    item?.rate_with_tax ??
    item?.rate_type === EXPENSE_RATE_TYPE.with;

  return {
    hasTax,
    taxPercent: hasTax ? String(taxPercent) : NO_EXPENSE_ITEM_TAX,
    taxName: hasTax ? (taxation?.name ?? item?.tax_code ?? "") : "",
    taxAmount: hasTax ? (taxation?.amount ?? item?.tax_amount) : null,
    // an untaxed item has no pricing mode, so it reads as "without tax"
    rateType:
      hasTax && rateWithTax === true
        ? EXPENSE_RATE_TYPE.with
        : EXPENSE_RATE_TYPE.without,
  };
}

export function mapBreakdownItemToFormValue(
  item: ExpenseItemBreakdown,
): ExpenseItemFormValue {
  const { taxPercent, taxName, taxAmount, rateType } =
    readExpenseItemTaxation(item);
  return {
    name: item?.name ?? "",
    quantity: Number(item?.quantity) || "",
    rate: Number(item?.rate) || "",
    rateType,
    discountPercent: Number(item?.discount_percent) || "",
    discountAmount: Number(item?.discount_amount) || "",
    taxPercent,
    taxName,
    taxAmount: Number(taxAmount) || "",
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
    amount: amount === null ? null : amount.toFixed(2),
    discount_percent: discountPercent > 0 ? String(discountPercent) : null,
    discount_amount: discountAmount > 0 ? discountAmount.toFixed(2) : null,
    // the item's tax travels only in `taxation`, as on a sales billing item
    taxation: hasTax
      ? {
          name: taxName,
          rate: Number(item.taxPercent),
          rate_with_tax: rateType === EXPENSE_RATE_TYPE.with,
          amount: (Number(item.taxAmount) || 0).toFixed(2),
        }
      : null,
  };
}
