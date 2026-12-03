import { PlusIcon, TrashFillIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodySm } from "@/components/ui/typography";
import { CurrencyPositionEnum } from "@/config/region";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDecimalSeparator } from "@/hooks/use-decimal-separator";
import { useUserCountry } from "@/hooks/use-user-country";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { useUserStore } from "@/stores/user";
import {
  clampDecimalInput,
  cn,
  findTaxRate,
  findTaxRateOptionValue,
  parseTaxRateOptionValue,
  transformTaxOptions,
} from "@/utils";
import React, { useEffect, useState } from "react";
import { useFieldArray } from "react-hook-form";
import {
  getBillingItemDiscountBase,
  getBillingItemTotals,
} from "@/components/sales/invoice-form-utils";
import { RateBreakdownHoverCard } from "@/components/sales/rate-breakdown-hover-card";
import {
  getBillingItemPriceBreakdown,
  hasSubtotalBreakdown,
  type PriceBreakdown,
  PriceBreakdownHoverCard,
  SubtotalPriceBreakdownHoverCard,
  sumPriceBreakdowns,
} from "@/components/sales/price-breakdown-hover-card";
import {
  canExpenseItemCarryTax,
  EMPTY_EXPENSE_ITEM,
  EXPENSE_RATE_TYPE,
  EXPENSE_RATE_TYPE_OPTIONS,
  NO_EXPENSE_ITEM_TAX,
} from "./constants";

export function ExpenseItemsTable({ form, taxRate, editMode = false }) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();
  // item-wise tax follows the inventory setting, like the invoice table
  const itemWiseTax = useItemWiseTaxEnabled();

  const { fields, append, remove } = useFieldArray({
    name: "expenseItems",
    control: form.control,
  });

  const expenseItems = form.watch("expenseItems");

  // with item-wise tax off the tax column stays only while an item saved with
  // item tax is still on the expense being edited, like the invoice table
  const showTaxColumn =
    itemWiseTax ||
    !!expenseItems?.some((item) => canExpenseItemCarryTax(item, itemWiseTax));

  const { subtotal, totalTaxAmount } = (expenseItems ?? []).reduce(
    (total, curr) => ({
      subtotal: total.subtotal + Number(curr.amount || 0),
      totalTaxAmount: total.totalTaxAmount + Number(curr.taxAmount || 0),
      totalDiscountAmount:
        total.totalDiscountAmount + Number(curr.discountAmount || 0),
    }),
    { subtotal: 0, totalTaxAmount: 0, totalDiscountAmount: 0 },
  );

  // the subtotal's breakdown is every item's breakdown added up, each item
  // read the way it is billed (an untaxed item has no pricing mode, like the
  // row), like the invoice table; it is offered once a discount or a tax
  // makes the subtotal differ from the items' worth
  const summedBreakdown =
    subtotal > 0
      ? sumPriceBreakdowns(
          (expenseItems ?? []).map((item) => {
            const isTaxed =
              canExpenseItemCarryTax(item, itemWiseTax) &&
              !!item?.taxPercent &&
              item.taxPercent !== NO_EXPENSE_ITEM_TAX;
            return getBillingItemPriceBreakdown({
              rate: item?.rate,
              quantity: item?.quantity,
              discountAmount: item?.discountAmount,
              taxPercent: isTaxed ? item.taxPercent : NO_EXPENSE_ITEM_TAX,
              rateType: isTaxed
                ? (item?.rateType ?? EXPENSE_RATE_TYPE.without)
                : EXPENSE_RATE_TYPE.without,
              taxAmount: item?.taxAmount,
              amount: item?.amount,
            });
          }),
        )
      : null;
  const subtotalBreakdown =
    summedBreakdown && hasSubtotalBreakdown(summedBreakdown)
      ? summedBreakdown
      : null;

  const addItemButton = (
    <Button
      intent={"plain" as any}
      iconStart={PlusIcon}
      onClick={() => append({ ...EMPTY_EXPENSE_ITEM })}
      className={cn("px-0 py-1 top-0", fields.length === 0 && "px-2")}
    >
      {t("addItemFill", { text: t("expense") })}
    </Button>
  );

  if (fields.length === 0) {
    return addItemButton;
  }

  return (
    <div className="overflow-hidden border border-border rounded-4">
      <Table containerClassName="border-none rounded-b-none max-h-none">
        <TableHeader>
          <TableRow>
            <TableHead className="text-center border-r border-border">
              {t("sn")}
            </TableHead>
            <TableHead className="border-r border-border">
              {t("name")}
            </TableHead>
            <TableHead className="border-r border-border">
              {t("quantity")}
            </TableHead>
            <TableHead className="border-r border-border">
              {t("rate")}
            </TableHead>
            <TableHead className="border-r border-border">
              {t("discount")}
            </TableHead>
            {showTaxColumn && (
              <TableHead className="border-r border-border">
                {t("tax")}
              </TableHead>
            )}
            <TableHead>{t("amount")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {fields.map((field, index) => (
            <ExpenseItemRow
              key={field.id}
              form={form}
              index={index}
              editMode={editMode}
              taxRate={taxRate}
              showTaxColumn={showTaxColumn}
              canCarryItemTax={canExpenseItemCarryTax(
                expenseItems?.[index],
                itemWiseTax,
              )}
              remove={remove}
            />
          ))}
          <TableRow className="border-none">
            <TableCell colSpan={2} className="h-12 py-0">
              {addItemButton}
            </TableCell>
            <TableCell
              colSpan={3}
              className="py-0 border-l bg-secondary border-border"
            >
              <div className="flex items-center gap-1">
                <BodySm className="font-medium text-default">
                  {t("subTotal")}
                </BodySm>
                {subtotalBreakdown && (
                  <SubtotalPriceBreakdownHoverCard
                    breakdown={subtotalBreakdown}
                  />
                )}
              </div>
            </TableCell>
            {showTaxColumn && (
              <TableCell className="py-0 bg-secondary">
                <BodySm className="font-medium text-default">
                  {totalTaxAmount > 0 && currencyFormatter(totalTaxAmount)}
                </BodySm>
              </TableCell>
            )}
            <TableCell className="py-0 bg-secondary">
              <BodySm className="font-medium text-default">
                {subtotal > 0 && currencyFormatter(subtotal)}
              </BodySm>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

function ExpenseItemRow({
  form,
  index,
  editMode,
  taxRate,
  // whether the tax column is shown, which with item-wise tax off it is while
  // an item saved with item tax is on the expense being edited
  showTaxColumn,
  // whether this item can be taxed: any item with item-wise tax on, otherwise
  // only one the expense was saved with item tax for
  canCarryItemTax,
  remove,
}) {
  const [isDiscountAmountFocused, setIsDiscountAmountFocused] = useState(
    editMode ? true : false,
  );
  const quantityDecimalPlaces = useBusinessStore(
    (state) => state.settings.inventorySettings?.decimalPlaces,
  );

  const expenseItems = form.watch("expenseItems");
  const { setValue } = form;

  const quantity = expenseItems[index]?.quantity;
  const rate = expenseItems[index]?.rate;
  const discountPercent = expenseItems[index]?.discountPercent;
  const discountAmount = Number(expenseItems[index]?.discountAmount) || 0;
  const taxPercent = expenseItems[index]?.taxPercent ?? NO_EXPENSE_ITEM_TAX;
  const taxAmount = Number(expenseItems[index]?.taxAmount) || 0;

  const hasItemTax = canCarryItemTax && taxPercent !== NO_EXPENSE_ITEM_TAX;
  // a rate taken out of the tax settings since the expense was saved is still
  // offered, by its percent, so the item keeps showing it
  const isTaxRateListed = !!findTaxRate(taxRate, taxPercent);
  const rowTaxRates =
    taxPercent !== NO_EXPENSE_ITEM_TAX && !isTaxRateListed
      ? [...(taxRate ?? []), { [taxPercent]: `${Number(taxPercent)}%` }]
      : taxRate;
  // rates can repeat ("VAT 100%" and "GST 100%") while names are unique, so
  // the option is the one with the name picked (or saved) on the item; an
  // item saved with only its percent shows as the first rate at its percent
  const taxName = expenseItems[index]?.taxName;
  const taxOptionValue =
    taxPercent === NO_EXPENSE_ITEM_TAX
      ? NO_EXPENSE_ITEM_TAX
      : (findTaxRateOptionValue(rowTaxRates, taxPercent, taxName) ??
        findTaxRateOptionValue(rowTaxRates, taxPercent) ??
        taxPercent);
  // an untaxed item has no pricing mode to speak of, so it bills without tax
  const rateType = hasItemTax
    ? (expenseItems[index]?.rateType ?? EXPENSE_RATE_TYPE.without)
    : EXPENSE_RATE_TYPE.without;
  // the tax the item is worked out with: none for an item that cannot carry
  // item tax, so the amount matches what is saved
  const billedTaxPercent = hasItemTax ? taxPercent : NO_EXPENSE_ITEM_TAX;
  // the rate's name as the breakdowns label the tax, like the invoice table
  const taxLabel =
    findTaxRate(rowTaxRates, taxPercent, taxName)?.name ||
    taxName ||
    `${Number(taxPercent)}%`;
  // a rate that carries its tax is broken down into the base rate it holds
  const showRateBreakdown =
    hasItemTax && rateType === EXPENSE_RATE_TYPE.with && Number(rate) > 0;
  // a taxed item's amount is broken down into its discount and tax
  const amount = expenseItems[index]?.amount;
  const showPriceBreakdown = hasItemTax && Number(amount) > 0;
  // what the item's discount percent is taken of: rate × quantity, before tax
  // when the rate carries it, like the invoice table and the mobile app
  const getDiscountBase = () =>
    getBillingItemDiscountBase({
      rate,
      quantity,
      taxPercent: billedTaxPercent,
      rateType,
    });

  // an item that cannot be taxed (item-wise tax off and not saved with item
  // tax) bills untaxed; an item saved with item tax keeps it, editable
  useEffect(() => {
    if (!canCarryItemTax && taxPercent !== NO_EXPENSE_ITEM_TAX) {
      setValue(`expenseItems.${index}.taxPercent`, NO_EXPENSE_ITEM_TAX);
      setValue(`expenseItems.${index}.taxName`, "");
      setValue(`expenseItems.${index}.rateType`, EXPENSE_RATE_TYPE.without);
    }
  }, [canCarryItemTax, taxPercent, setValue, index]);

  useEffect(() => {
    if (!Number(quantity) || !Number(rate)) {
      return;
    }

    const discountBase = getBillingItemDiscountBase({
      rate,
      quantity,
      taxPercent: billedTaxPercent,
      rateType,
    });

    const appliedDiscountAmount = isDiscountAmountFocused
      ? discountAmount
      : (discountBase * Number(discountPercent || 0)) / 100;

    if (!isDiscountAmountFocused) {
      setValue(
        `expenseItems.${index}.discountAmount`,
        Number(appliedDiscountAmount.toFixed(2)) || "",
      );
    }

    const { taxAmount, amount } = getBillingItemTotals({
      rate,
      quantity,
      discountAmount: appliedDiscountAmount,
      taxPercent: billedTaxPercent,
      rateType,
    });

    setValue(
      `expenseItems.${index}.taxAmount`,
      Number(taxAmount.toFixed(2)) || "",
    );
    setValue(`expenseItems.${index}.amount`, Number(amount.toFixed(2)));
  }, [
    quantity,
    rate,
    rateType,
    discountPercent,
    discountAmount,
    billedTaxPercent,
    isDiscountAmountFocused,
    setValue,
    index,
  ]);

  // switching the pricing mode keeps the item's tax and amount where they
  // are: a rate that now carries its tax grows by it, one that no longer does
  // sheds it, and the discount follows its percent onto the new rate
  function handleRateTypeChange(selectedRateType) {
    if (selectedRateType === rateType) return;
    const currentRate = Number(rate) || 0;
    if (currentRate) {
      const taxFactor = 1 + (Number(taxPercent) || 0) / 100;
      const convertedRate =
        selectedRateType === EXPENSE_RATE_TYPE.with
          ? currentRate * taxFactor
          : currentRate / taxFactor;
      setIsDiscountAmountFocused(false);
      setValue(`expenseItems.${index}.rate`, Number(convertedRate.toFixed(2)));
    }
    setValue(`expenseItems.${index}.rateType`, selectedRateType);
  }

  // picking a tax keeps the price before tax where it is, like the invoice
  // table: moving on or off "None" starts the rate on "without tax", and a
  // rate that carries its tax is rebuilt on the new percent
  function handleTaxChange(selectedValue) {
    // an option's value carries the rate's percent and name
    const { taxPercent: selectedTaxPercent, taxName: selectedTaxName } =
      selectedValue === NO_EXPENSE_ITEM_TAX
        ? { taxPercent: NO_EXPENSE_ITEM_TAX, taxName: "" }
        : parseTaxRateOptionValue(selectedValue);
    setValue(`expenseItems.${index}.taxPercent`, selectedTaxPercent);
    setValue(`expenseItems.${index}.taxName`, selectedTaxName);
    const selectedRateType =
      selectedTaxPercent === NO_EXPENSE_ITEM_TAX ||
      taxPercent === NO_EXPENSE_ITEM_TAX
        ? EXPENSE_RATE_TYPE.without
        : rateType;
    setValue(`expenseItems.${index}.rateType`, selectedRateType);

    const currentRate = Number(rate) || 0;
    if (!currentRate) return;
    const currentPercent =
      taxPercent === NO_EXPENSE_ITEM_TAX ? 0 : Number(taxPercent) || 0;
    const nextPercent =
      selectedTaxPercent === NO_EXPENSE_ITEM_TAX
        ? 0
        : Number(selectedTaxPercent) || 0;
    const baseRate =
      rateType === EXPENSE_RATE_TYPE.with
        ? currentRate / (1 + currentPercent / 100)
        : currentRate;
    const updatedRate = Number(
      (selectedRateType === EXPENSE_RATE_TYPE.with
        ? baseRate * (1 + nextPercent / 100)
        : baseRate
      ).toFixed(2),
    );
    if (updatedRate !== currentRate) {
      setIsDiscountAmountFocused(false);
      setValue(`expenseItems.${index}.rate`, updatedRate);
    }
  }

  return (
    // group/row lets the rate and amount breakdown icons appear while any part
    // of the row is hovered or being edited
    <TableRow className="group/row border-none">
      <TableCell className="relative w-[2%] h-14 min-w-0 p-0 border border-l-0 md:min-w-0 border-border text-16">
        <div className="flex items-center justify-center">{index + 1}</div>
      </TableCell>
      <FormField
        control={form.control}
        name={`expenseItems.${index}.name`}
        render={({ field }) => (
          <TableCell className="relative p-0 h-14 border-border border text-16 w-[28%]">
            <Input
              maxLength={100}
              value={field.value}
              onChange={field.onChange}
              placeholder="enterItemName"
              // the minimum width keeps the name readable, like the invoice
              // table's item picker; a narrow screen scrolls the table instead
              className="w-full h-full p-3 border-0 rounded-none outline-none focus:ring-1 focus:ring-offset-0 min-w-[12rem] xl:min-w-[14rem] 2xl:min-w-[16rem]"
            />
          </TableCell>
        )}
      />
      <FormField
        control={form.control}
        name={`expenseItems.${index}.quantity`}
        render={({ field }) => (
          <ExpenseNumericCell
            className="w-[15%]"
            decimalPlace={quantityDecimalPlaces ?? 2}
            value={field.value}
            onChange={(value) => {
              setIsDiscountAmountFocused(false);
              field.onChange(value);
              if (!value) {
                setValue(`expenseItems.${index}.amount`, "");
                setValue(`expenseItems.${index}.taxAmount`, "");
                setValue(`expenseItems.${index}.discountAmount`, "");
              }
            }}
          />
        )}
      />
      <FormField
        control={form.control}
        name={`expenseItems.${index}.rate`}
        render={({ field }) => (
          <ExpenseRateCell
            value={field.value}
            showRateType={hasItemTax}
            rateType={rateType}
            rateBreakdown={
              showRateBreakdown ? { quantity, taxPercent, taxLabel } : null
            }
            onRateTypeChange={handleRateTypeChange}
            onChange={(value) => {
              setIsDiscountAmountFocused(false);
              field.onChange(value);
              if (!value) {
                setValue(`expenseItems.${index}.amount`, "");
                setValue(`expenseItems.${index}.taxAmount`, "");
                setValue(`expenseItems.${index}.discountAmount`, "");
              }
            }}
          />
        )}
      />
      <TableCell className="relative h-14 min-w-0 p-0 border border-border md:min-w-0 text-16 w-[18%]">
        <div className="flex w-full h-full">
          <FormField
            control={form.control}
            name={`expenseItems.${index}.discountPercent`}
            render={({ field }) => (
              <ExpenseDiscountCell
                name="discountPercent"
                value={field.value}
                onChange={(value) => {
                  setIsDiscountAmountFocused(true);
                  const discountValue = Number(value) < 100 ? value : 100;
                  field.onChange(discountValue);
                  const calculatedDiscountAmount =
                    (Number(discountValue) / 100) * getDiscountBase();
                  setValue(
                    `expenseItems.${index}.discountAmount`,
                    Number(calculatedDiscountAmount.toFixed(2)) || "",
                  );
                }}
              />
            )}
          />
          <FormField
            control={form.control}
            name={`expenseItems.${index}.discountAmount`}
            render={({ field }) => (
              <ExpenseDiscountCell
                name="discountAmount"
                value={field.value}
                onChange={(value) => {
                  setIsDiscountAmountFocused(true);
                  const discountBase = getDiscountBase();
                  if (!discountBase) return;

                  const calculatedDiscountPercent = Number(
                    ((Number(value) * 100) / discountBase).toFixed(2),
                  );
                  if (calculatedDiscountPercent >= 100) {
                    setValue(`expenseItems.${index}.discountPercent`, 100);
                    field.onChange(Number(discountBase.toFixed(2)));
                  } else {
                    setValue(
                      `expenseItems.${index}.discountPercent`,
                      calculatedDiscountPercent || "",
                    );
                    field.onChange(value);
                  }
                }}
              />
            )}
          />
        </div>
      </TableCell>
      {showTaxColumn && (
        <FormField
          control={form.control}
          name={`expenseItems.${index}.taxPercent`}
          render={({ field }) => (
            <ExpenseTaxCell
              value={taxOptionValue}
              disabled={!canCarryItemTax}
              onChange={handleTaxChange}
              taxRate={rowTaxRates}
              taxAmount={hasItemTax ? taxAmount : 0}
            />
          )}
        />
      )}
      <FormField
        control={form.control}
        name={`expenseItems.${index}.amount`}
        render={({ field }) => (
          <ExpenseAmountCell
            value={field.value}
            // a fully discounted item is worth nothing, so its amount reads as
            // locked, like the invoice table
            disabled={Number(discountPercent) === 100}
            priceBreakdown={
              showPriceBreakdown
                ? getBillingItemPriceBreakdown({
                    rate,
                    quantity,
                    discountAmount: expenseItems[index]?.discountAmount,
                    taxPercent,
                    rateType,
                    taxAmount: expenseItems[index]?.taxAmount,
                    amount,
                  })
                : null
            }
            onDeleteClick={() => {
              remove(index);
            }}
          />
        )}
      />
    </TableRow>
  );
}

function useNumericInputHandler({
  onChange,
  decimalPlace = 2,
  maxIntLength = null as number | null,
}) {
  const country = useUserCountry();
  const decimalSeparator = useDecimalSeparator();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange(
      clampDecimalInput(e.target.value, {
        decimalSeparator,
        amountLength: maxIntLength ?? country.amountLength,
        decimalPlace,
      }),
    );

  return { handleChange, decimalSeparator };
}

function useCurrencyAffixes() {
  const { t } = useTranslation();
  const { preferences } = useUserStore();

  const isCurrencyPositionStart =
    preferences.currencyPosition.toLowerCase() === CurrencyPositionEnum.start;
  const translatedCurrencyCode = t(preferences.currency.translation || "npr");

  const removeTrailingDot = translatedCurrencyCode.includes(".")
    ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
    : translatedCurrencyCode;

  return {
    startIcon: isCurrencyPositionStart ? translatedCurrencyCode : null,
    endIcon: isCurrencyPositionStart ? null : removeTrailingDot,
  };
}

const inputClassName =
  "p-3 w-full h-full rounded-none border-0 outline-none bg-background hover:bg-secondary focus:ring-1 focus:ring-focus focus:ring-offset-0 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none";

function ExpenseNumericCell({
  className,
  value,
  onChange,
  decimalPlace = 2,
  ...props
}) {
  const { handleChange, decimalSeparator } = useNumericInputHandler({
    onChange,
    decimalPlace,
  });

  return (
    <TableCell
      className={cn(
        "relative p-0 h-14 border-border border min-w-0 md:min-w-0 text-16",
        className,
      )}
    >
      <Input
        value={String(value).replace(".", decimalSeparator)}
        onChange={handleChange}
        // the minimum width keeps the quantity readable; a narrow screen
        // scrolls the table instead
        className={cn(inputClassName, "min-w-[7rem]")}
        {...props}
      />
    </TableCell>
  );
}

function ExpenseRateCell({
  value,
  onChange,
  showRateType,
  rateType,
  onRateTypeChange,
  // the base rate a rate carrying its tax holds, shown in a hover card
  rateBreakdown = null as {
    quantity: number | string;
    taxPercent: number | string;
    taxLabel: string;
  } | null,
}) {
  const { t } = useTranslation();
  const { handleChange, decimalSeparator } = useNumericInputHandler({
    onChange,
  });
  const { startIcon, endIcon } = useCurrencyAffixes();
  // the right edge holds the currency suffix and the breakdown icon, so the
  // value keeps clear of both
  const hasRightCluster = !!endIcon || !!rateBreakdown;
  const rightPadding = endIcon
    ? rateBreakdown
      ? "pr-16"
      : "pr-10"
    : rateBreakdown
      ? "pr-10"
      : "";

  return (
    <TableCell className="relative p-0 h-14 border-border border w-[10%] text-16">
      {/* the minimum width leaves the value room beside the currency and the
          breakdown icon, like the invoice table */}
      <div className="flex flex-col min-w-[10.5rem] h-full overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus">
        <div className="relative flex-grow min-h-0">
          {startIcon && (
            <span className="absolute inset-y-0 flex items-center pointer-events-none text-default left-3">
              {startIcon}
            </span>
          )}
          <Input
            value={String(value).replace(".", decimalSeparator)}
            onChange={handleChange}
            className={cn(
              inputClassName,
              "py-0 bg-transparent hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0 active:bg-transparent",
              startIcon && "pl-10",
              rightPadding,
            )}
          />
          {hasRightCluster && (
            <div className="absolute inset-y-0 flex items-center gap-1 pointer-events-none right-2">
              {endIcon && <span className="text-default">{endIcon}</span>}
              {rateBreakdown && (
                <RateBreakdownHoverCard
                  rate={value}
                  quantity={rateBreakdown.quantity}
                  taxPercent={rateBreakdown.taxPercent}
                  taxLabel={rateBreakdown.taxLabel}
                  // shown only while the row is hovered or being edited, and
                  // kept while its card is open
                  className="opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-[state=open]:opacity-100"
                />
              )}
            </div>
          )}
        </div>
        {/* a taxed item's rate says whether it already includes its tax */}
        {showRateType && (
          <Select value={rateType} onValueChange={onRateTypeChange}>
            {/* self-start keeps the chevron next to the label instead of
                stretching it across the cell */}
            <SelectTrigger
              intent="ghost"
              className="flex-shrink-0 self-start w-auto h-5 gap-1 px-3 py-0 mb-1 bg-transparent outline-none text-12 text-default-secondary hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent occupyAvailableHeight={false}>
              {EXPENSE_RATE_TYPE_OPTIONS.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {t(label)}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </TableCell>
  );
}

function ExpenseTaxCell({
  value,
  onChange,
  taxRate,
  taxAmount,
  disabled = false,
}) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();

  const hasTaxAmount = Number(taxAmount) > 0;

  return (
    <TableCell className="relative p-0 h-14 border-border border w-[10%]  text-16">
      {/* capped so a long rate name truncates instead of widening the column */}
      <div
        className="flex flex-col h-full min-w-28 max-w-40 overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus"
        title={
          (value !== NO_EXPENSE_ITEM_TAX &&
            parseTaxRateOptionValue(value).taxName) ||
          undefined
        }
      >
        {/* an item that cannot be taxed, shown only because another item on
            the expense was saved with item tax, has its select disabled */}
        <Select value={value} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger
            intent="ghost"
            className={cn(
              "flex-grow min-h-0 w-full p-3 bg-transparent rounded-none outline-none hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0 disabled:cursor-not-allowed",
              hasTaxAmount && "pb-0",
            )}
          >
            <SelectValue placeholder={t("none")} />
          </SelectTrigger>
          {/* the cell is too narrow to size the list by, so the list takes
              its own width, capped for long rate names */}
          <SelectContent occupyAvailableHeight={false} className="max-w-64">
            <SelectItemWithItemText value={NO_EXPENSE_ITEM_TAX}>
              {t("none")}
            </SelectItemWithItemText>
            {transformTaxOptions(taxRate).map(({ label, value }) => (
              <SelectItemWithTruncatedText key={value} value={value}>
                {label}
              </SelectItemWithTruncatedText>
            ))}
          </SelectContent>
        </Select>
        {hasTaxAmount && (
          <span className="flex-shrink-0 px-3 pb-1 truncate text-12 text-default-secondary">
            {currencyFormatter(Number(taxAmount))}
          </span>
        )}
      </div>
    </TableCell>
  );
}

function ExpenseDiscountCell({ name, value, onChange }) {
  const { handleChange, decimalSeparator } = useNumericInputHandler({
    onChange,
    maxIntLength: name === "discountPercent" ? 3 : null,
  });
  const { startIcon, endIcon } = useCurrencyAffixes();

  if (name === "discountPercent") {
    return (
      // fixed widths like the invoice table, so the amount beside it keeps its
      // room and a narrow screen scrolls the table instead
      <div className="relative flex-shrink-0 w-[5rem] mr-[1px] border-r border-border">
        <Input
          className={cn(inputClassName, "pr-[25px]")}
          value={String(value).replace(".", decimalSeparator)}
          onChange={handleChange}
        />
        <span className="absolute inset-y-0 flex items-center right-2">%</span>
      </div>
    );
  }

  return (
    // fills the rest of the discount cell, never narrower than the currency
    // and a value need
    <div className="relative flex-1 min-w-[9rem]">
      <span className="absolute inset-y-0 flex items-center left-3">
        {startIcon}
      </span>
      <Input
        className={cn(
          "p-3 h-full rounded-none border-0 outline-none focus:ring-1 focus:ring-offset-0  w-full",
          startIcon && "pl-10",
          endIcon && "pr-10",
        )}
        value={String(value).replace(".", decimalSeparator)}
        onChange={handleChange}
      />
      {endIcon && (
        <span className="absolute inset-y-0 flex items-center right-3">
          {endIcon}
        </span>
      )}
    </div>
  );
}

function ExpenseAmountCell({
  value,
  onDeleteClick,
  // what a taxed item's amount is made up of, shown in a hover card
  priceBreakdown = null as PriceBreakdown | null,
  // a locked amount fades its value and currency; the breakdown icon and the
  // delete button stay usable, so they keep full strength
  disabled = false,
}) {
  const { t } = useTranslation();
  const { startIcon, endIcon } = useCurrencyAffixes();
  const decimalSeparator = useDecimalSeparator();

  return (
    <TableCell className="p-0 border h-14 border-border border-x-0 text-16 ">
      {/* the minimum width leaves the value room beside the currency, the
          breakdown icon and the delete button, like the invoice table */}
      <div
        className={cn(
          "flex items-center min-w-[11.5rem] h-full px-2 overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus",
          disabled && "hover:bg-background focus-within:ring-0",
        )}
      >
        {startIcon && (
          <span
            className={cn(
              "flex items-center pointer-events-none text-default",
              disabled && "opacity-60",
            )}
          >
            {startIcon}
          </span>
        )}
        {/* the amount is always worked out, never typed, so it is read only
            either way; the shared input's disabled state would paint the
            cell grey, which the invoice table's locked amount is not */}
        <Input
          readOnly
          tabIndex={disabled ? -1 : undefined}
          aria-disabled={disabled || undefined}
          value={String(value).replace(".", decimalSeparator)}
          className={cn(
            inputClassName,
            "w-full min-w-0 px-2 bg-transparent hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0 active:bg-transparent",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        />
        {endIcon && (
          <span
            className={cn(
              "flex items-center pointer-events-none text-default",
              disabled && "opacity-60",
            )}
          >
            {endIcon}
          </span>
        )}
        {priceBreakdown && (
          <span className="flex items-center pl-2">
            <PriceBreakdownHoverCard
              breakdown={priceBreakdown}
              // shown only while the row is hovered or being edited, and kept
              // while its card is open
              className="opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-[state=open]:opacity-100"
            />
          </span>
        )}
        <span
          onClick={onDeleteClick}
          className="flex items-center pl-2 cursor-pointer text-icon-error hover:text-icon-error"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton intent="ghost" size="1" label="Remove Item">
                <TrashFillIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title={t("removeItem")} />
          </Tooltip>
        </span>
      </div>
    </TableCell>
  );
}
