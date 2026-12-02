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
  // at the same percent; saved as the item's `tax_code` and `taxation.name`
  taxName?: string;
  taxAmount: number | string;
  amount: number | string;
  // whether the item was saved with item tax, so it keeps its tax flow while
  // the expense is edited even with item-wise tax off
  savedWithTax?: boolean;
}

/**
 * Whether an expense item can be taxed, like `canBillingRowCarryItemTax` for
 * the invoice table: every item can with item-wise tax on; with it off only an
 * item the expense was saved with item tax for, which stays editable (its tax
 * can be changed, or cleared and picked again) while it is on the expense.
 */
export function canExpenseItemCarryTax(
  item: Pick<ExpenseItemFormValue, "savedWithTax"> | null | undefined,
  itemWiseTax: boolean,
) {
  return !!itemWiseTax || !!item?.savedWithTax;
}

/**
 * An expense item's `taxation`. Items are sent with `name` and `rate`; an item
 * saved while it also carried `rate_with_tax` and `amount` is still read.
 */
export interface ExpenseItemTaxation {
  name: string;
  rate: number | string;
  rate_with_tax?: boolean;
  amount?: string;
}

export interface ExpenseItemBreakdown {
  name?: string | null;
  quantity?: number | string | null;
  rate?: number | string | null;
  amount?: string | number | null;
  rate_type?: ExpenseRateType | null;
  rate_with_tax?: boolean | null;
  discount_percent?: string | number | null;
  discount_amount?: string | number | null;
  tax_percent?: string | number | null;
  tax_amount?: string | number | null;
  // the name of the tax rate, also sent as `taxation.name`
  tax_code?: string | null;
  taxation?: Partial<ExpenseItemTaxation> | null;
}

/**
 * The tax a saved expense item carries, read from `taxation` with each value
 * falling back to its flat field (an item saved before `taxation` has only
 * those). An item with no name shows as the first rate at its percent.
 */
export function readExpenseItemTaxation(item: ExpenseItemBreakdown) {
  const taxation = item?.taxation;
  // `tax_percent` first: it is the tax-rate option key ("13.00") verbatim,
  // where `taxation.rate` is a plain number (13)
  const taxPercent = item?.tax_percent ?? taxation?.rate;
  const hasTax =
    taxPercent !== null && taxPercent !== undefined && taxPercent !== "";
  // a missing rate_with_tax means the rate is without tax
  const rateWithTax =
    item?.rate_with_tax ??
    taxation?.rate_with_tax ??
    item?.rate_type === EXPENSE_RATE_TYPE.with;

  return {
    hasTax,
    taxPercent: hasTax ? String(taxPercent) : NO_EXPENSE_ITEM_TAX,
    taxName: hasTax ? item?.tax_code || taxation?.name || "" : "",
    taxAmount: hasTax ? (item?.tax_amount ?? taxation?.amount) : null,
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
  const { hasTax, taxPercent, taxName, taxAmount, rateType } =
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
    savedWithTax: hasTax,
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
  itemWiseTax: boolean,
): ExpenseItemBreakdown {
  const quantity = toNullableNumber(item.quantity);
  const rate = toNullableNumber(item.rate);
  const amount = toNullableNumber(item.amount);
  const discountPercent = Number(item.discountPercent) || 0;
  const discountAmount = Number(item.discountAmount) || 0;
  // with item-wise tax off only an item saved with item tax sends tax fields
  const hasTax =
    canExpenseItemCarryTax(item, itemWiseTax) &&
    item.taxPercent !== NO_EXPENSE_ITEM_TAX &&
    Boolean(item.taxPercent);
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
    quantity: quantity === null ? null : String(quantity),
    rate: rate === null ? null : String(rate),
    amount: amount === null ? null : amount.toFixed(2),
    rate_type: rateType,
    rate_with_tax: rateType === EXPENSE_RATE_TYPE.with,
    discount_percent: discountPercent > 0 ? String(discountPercent) : null,
    discount_amount: discountAmount > 0 ? discountAmount.toFixed(2) : null,
    // sent verbatim: it is a tax-rate option key ("13.00"), not a plain number
    tax_percent: hasTax ? item.taxPercent : null,
    tax_amount: hasTax ? (Number(item.taxAmount) || 0).toFixed(2) : null,
    // the name of the tax rate picked, which tells it apart from another rate
    // at the same percent
    tax_code: hasTax ? taxName : null,
    taxation: hasTax ? { name: taxName, rate: Number(item.taxPercent) } : null,
  };
}
