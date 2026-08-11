import { PlusIcon, TrashFillIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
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
import { useUserCountry } from "@/hooks/use-user-country";
import { useTranslation } from "@/lib/next-i18next";
import { useUserStore } from "@/stores/user";
import { cn } from "@/utils";
import React, { useEffect, useState } from "react";
import { useFieldArray } from "react-hook-form";
import {
  EMPTY_EXPENSE_ITEM,
  EXPENSE_RATE_TYPE,
  EXPENSE_RATE_TYPE_OPTIONS,
} from "./constants";

export function ExpenseItemsTable({ form, taxRate, editMode = false }) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();

  const { fields, append, remove } = useFieldArray({
    name: "expenseItems",
    control: form.control,
  });

  const expenseItems = form.watch("expenseItems");

  const { subtotal } = (expenseItems ?? []).reduce(
    (total, curr) => ({
      subtotal: total.subtotal + Number(curr.amount || 0),
      totalTaxAmount: total.totalTaxAmount + Number(curr.taxAmount || 0),
      totalDiscountAmount:
        total.totalDiscountAmount + Number(curr.discountAmount || 0),
    }),
    { subtotal: 0, totalTaxAmount: 0, totalDiscountAmount: 0 },
  );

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
            <TableHead className="border-r border-border">{t("tax")}</TableHead>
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
              remove={remove}
            />
          ))}
          <TableRow className="border-none">
            <TableCell colSpan={2} className="h-12 py-0">
              {addItemButton}
            </TableCell>
            <TableCell
              colSpan={4}
              className="py-0 border-l bg-secondary border-border"
            >
              <BodySm className="font-medium text-default">
                {t("subTotal")}
              </BodySm>
            </TableCell>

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

function ExpenseItemRow({ form, index, editMode, taxRate, remove }) {
  const { t } = useTranslation();
  const [isDiscountAmountFocused, setIsDiscountAmountFocused] = useState(
    editMode ? true : false,
  );

  const expenseItems = form.watch("expenseItems");
  const { setValue } = form;

  const quantity = expenseItems[index]?.quantity;
  const rate = expenseItems[index]?.rate;
  const rateType = expenseItems[index]?.rateType;
  const discountPercent = expenseItems[index]?.discountPercent;
  const discountAmount = Number(expenseItems[index]?.discountAmount) || 0;
  const taxPercentValue = expenseItems[index]?.taxPercent;
  const taxAmount = Number(expenseItems[index]?.taxAmount) || 0;

  useEffect(() => {
    if (!Number(quantity) || !Number(rate)) {
      return;
    }

    const normalAmount = Number(quantity) * Number(rate);

    const appliedDiscountAmount = isDiscountAmountFocused
      ? discountAmount
      : (normalAmount * Number(discountPercent || 0)) / 100;

    if (!isDiscountAmountFocused) {
      setValue(
        `expenseItems.${index}.discountAmount`,
        Number(appliedDiscountAmount.toFixed(2)) || "",
      );
    }

    const discountedAmount = normalAmount - appliedDiscountAmount;

    const taxPercent =
      taxPercentValue === "None" || !taxPercentValue
        ? 0
        : Number(taxPercentValue);

    let taxAmount = 0;
    let amount = discountedAmount;

    if (taxPercent > 0) {
      if (rateType === EXPENSE_RATE_TYPE.with) {
        // rate is tax-inclusive: extract the tax portion from the amount
        taxAmount =
          discountedAmount - discountedAmount / (1 + taxPercent / 100);
      } else {
        taxAmount = (discountedAmount * taxPercent) / 100;
        amount = discountedAmount + taxAmount;
      }
    }

    setValue(`expenseItems.${index}.taxAmount`, Number(taxAmount.toFixed(2)));
    setValue(`expenseItems.${index}.amount`, Number(amount.toFixed(2)));
  }, [
    quantity,
    rate,
    rateType,
    discountPercent,
    discountAmount,
    taxPercentValue,
    isDiscountAmountFocused,
    setValue,
    index,
  ]);

  return (
    <TableRow className="border-none">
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
              className="w-full h-full p-3 border-0 rounded-none outline-none focus:ring-1 focus:ring-offset-0"
            />
          </TableCell>
        )}
      />
      <FormField
        control={form.control}
        name={`expenseItems.${index}.quantity`}
        render={({ field }) => (
          <ExpenseNumericCell
            className="w-[10%]"
            value={field.value}
            onChange={(value) => {
              setIsDiscountAmountFocused(false);
              field.onChange(value);
              if (!value) {
                setValue(`expenseItems.${index}.amount`, "");
                setValue(`expenseItems.${index}.taxAmount`, "");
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
            rateType={rateType}
            onRateTypeChange={(value) =>
              setValue(`expenseItems.${index}.rateType`, value)
            }
            onChange={(value) => {
              setIsDiscountAmountFocused(false);
              field.onChange(value);
              if (!value) {
                setValue(`expenseItems.${index}.amount`, "");
                setValue(`expenseItems.${index}.taxAmount`, "");
              }
            }}
          />
        )}
      />
      <TableCell className="relative h-14 min-w-0 p-0 border border-border md:min-w-0 text-16 w-[18%]">
        <div className="flex h-full w-full">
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
                  const totalAmount = Number(quantity) * Number(rate);
                  const calculatedDiscountAmount =
                    (Number(discountValue) / 100) * totalAmount;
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
                  const totalAmount = Number(quantity) * Number(rate);
                  if (!totalAmount) return;

                  const calculatedDiscountPercent = Number(
                    ((Number(value) * 100) / totalAmount).toFixed(2),
                  );
                  if (calculatedDiscountPercent >= 100) {
                    setValue(`expenseItems.${index}.discountPercent`, 100);
                    field.onChange(Number(totalAmount.toFixed(2)));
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
      <FormField
        control={form.control}
        name={`expenseItems.${index}.taxPercent`}
        render={({ field }) => (
          <ExpenseTaxCell
            value={field.value}
            onChange={field.onChange}
            taxRate={taxRate}
            taxAmount={taxAmount}
          />
        )}
      />
      <FormField
        control={form.control}
        name={`expenseItems.${index}.amount`}
        render={({ field }) => (
          <ExpenseAmountCell
            value={field.value}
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

  const parts = new Intl.NumberFormat(
    country.intlCodeForNumberFormat,
  ).formatToParts(123.23);

  const decimalSeparator = parts.find((part) => part.type === "decimal")!.value;

  const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");
  const intLength = maxIntLength ?? country.amountLength;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;

    input = input.replace(regex, "");

    const inputParts = input.split(decimalSeparator);

    if (inputParts[0].length > intLength) {
      inputParts[0] = inputParts[0].substring(0, intLength);
    }

    if (inputParts.length > 1 && inputParts[1].length > decimalPlace) {
      inputParts[1] = inputParts[1].substring(0, decimalPlace);
    }

    const output =
      inputParts.length > 1
        ? inputParts[0] + decimalSeparator + inputParts[1]
        : inputParts[0];
    onChange(output.replace(decimalSeparator, "."));
  };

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

function ExpenseNumericCell({ className, value, onChange, ...props }) {
  const { handleChange, decimalSeparator } = useNumericInputHandler({
    onChange,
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
        className={inputClassName}
        {...props}
      />
    </TableCell>
  );
}

function ExpenseRateCell({ value, onChange, rateType, onRateTypeChange }) {
  const { t } = useTranslation();
  const { handleChange, decimalSeparator } = useNumericInputHandler({
    onChange,
  });
  const { startIcon, endIcon } = useCurrencyAffixes();

  return (
    <TableCell className="relative p-0 h-14 border-border border w-[15%] text-16">
      <div className="flex flex-col h-full overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus">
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
              endIcon && "pr-10",
            )}
          />
          {endIcon && (
            <span className="absolute inset-y-0 flex items-center pointer-events-none text-default right-2">
              {endIcon}
            </span>
          )}
        </div>
        <Select value={rateType} onValueChange={onRateTypeChange}>
          <SelectTrigger
            intent="ghost"
            className="flex-shrink-0 h-5 gap-1 px-3 py-0 mb-1 bg-transparent outline-none w-auto text-12 text-default-secondary hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent sameAsTriggerWidth occupyAvailableHeight={false}>
            {EXPENSE_RATE_TYPE_OPTIONS.map(({ label, value }) => (
              <SelectItemWithItemText key={value} value={value}>
                {t(label)}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </div>
    </TableCell>
  );
}

function ExpenseTaxCell({ value, onChange, taxRate, taxAmount }) {
  const { t } = useTranslation();
  const currencyFormatter = useCurrencyPositionFormatter();

  const hasTaxAmount = Number(taxAmount) > 0;

  return (
    <TableCell className="relative p-0 h-14 border-border border w-[10%]  text-16">
      <div className="flex flex-col h-full overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus">
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger
            intent="ghost"
            className={cn(
              "flex-grow min-h-0 w-full p-3 bg-transparent rounded-none outline-none hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0",
              hasTaxAmount && "pb-0",
            )}
          >
            <SelectValue placeholder={t("none")} />
          </SelectTrigger>
          <SelectContent sameAsTriggerWidth occupyAvailableHeight={false}>
            {taxRate?.map((item) => (
              <SelectItemWithItemText
                key={Object.keys(item)[0]}
                value={Object.keys(item)[0]}
              >
                {item[Object.keys(item)[0]]}
              </SelectItemWithItemText>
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
      <div className="relative mr-[1px] border-r border-border w-[40%] ">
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
    <div className="relative w-[60%]">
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

function ExpenseAmountCell({ value, onDeleteClick }) {
  const { t } = useTranslation();
  const { startIcon, endIcon } = useCurrencyAffixes();
  const country = useUserCountry();

  const parts = new Intl.NumberFormat(
    country.intlCodeForNumberFormat,
  ).formatToParts(123.23);
  const decimalSeparator = parts.find((part) => part.type === "decimal")!.value;

  return (
    <TableCell className="p-0 h-14 border-border border border-x-0 text-16 ">
      <div className="flex items-center px-2 h-full overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus ">
        {startIcon && (
          <span className="flex items-center pointer-events-none text-default">
            {startIcon}
          </span>
        )}
        <Input
          readOnly
          value={String(value).replace(".", decimalSeparator)}
          className={cn(
            inputClassName,
            "w-full px-2 bg-transparent hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0 active:bg-transparent",
          )}
        />
        {endIcon && (
          <span className="text-default flex items-center pointer-events-none">
            {endIcon}
          </span>
        )}
        <span
          onClick={onDeleteClick}
          className="flex items-center cursor-pointer text-icon-error hover:text-icon-error pl-2"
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
