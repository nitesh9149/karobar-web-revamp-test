import { PlusIcon, TrashFillIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, roundOffUptoTwoDecimalPlaces } from "@/utils";
import { useFieldArray } from "react-hook-form";
import { FormField } from "@/components/ui/form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import React, { useEffect, useRef, useState } from "react";
import { useUserStore } from "@/stores/user";
import { currencies, CurrencyPositionEnum } from "@/config/region";
import { INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING } from "./add-edit-income-expense-form";

import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

interface IncomeExpenseInputCellProps {
  [key: string]: any;
}

export const AddEditIncomeExpenseItem = ({
  disabled,
  editMode = false,
  form,
  type = "expense",
}) => {
  const { t } = useTranslation();
  const addItemRef = useRef<HTMLButtonElement>(null);
  const expenseItems = form.watch("expenseItems");

  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );
  const [autoFocusItems, setAutoFocusItems] = useState(true);
  const { fields, append, remove } = useFieldArray({
    name: "expenseItems",
    control: form.control,
  });

  let subtotal = expenseItems?.reduce(
    (total, curr) => total + Number(curr.quantity) * Number(curr.rate),
    0,
  );
  const { setValue, clearErrors } = form;

  useEffect(() => {
    if (editMode) {
      setAutoFocusItems(false);
    }
    if (subtotal || expenseItems?.length > 0) {
      setValue(
        "totalAmount",
        subtotal.toString().includes(".")
          ? roundOffUptoTwoDecimalPlaces(subtotal)
          : subtotal,
      );
      clearErrors("totalAmount");
    }
  }, [subtotal, setValue, clearErrors, expenseItems, editMode]);

  const typeTitle = t([INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]]);
  return (
    <div
      className={cn(
        "overflow-hidden border border-border rounded-4",
        fields.length === 0 && "border-none",
      )}
    >
      {fields.length > 0 && (
        <Table containerClassName="border-none rounded-b-none">
          <TableHeader>
            <TableRow>
              <TableHead className="border-r border-soft">
                {t("name")}
              </TableHead>
              <TableHead className="border-r border-soft">
                {t("quantity")}
              </TableHead>
              <TableHead>{t("rate")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <TableRow key={field.id}>
                <FormField
                  control={form.control}
                  name={`expenseItems.${index}.name`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      maxLength="100"
                      disabled={disabled}
                      value={field.value}
                      onChange={field.onChange}
                      autoFocus={autoFocusItems}
                      placeholder="enterItemName"
                    />
                  )}
                />
                <FormField
                  control={form.control}
                  name={`expenseItems.${index}.quantity`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      disabled={disabled}
                      className="w-[20%]"
                      value={field.value}
                      onChange={field.onChange}
                      decimalPlace={inventorySettings?.decimalPlaces ?? 2}
                      name="quantity"
                    />
                  )}
                />
                <FormField
                  control={form.control}
                  name={`expenseItems.${index}.rate`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      disabled={disabled}
                      value={field.value}
                      className="w-[30%]"
                      name="rate"
                      onChange={field.onChange}
                      onDeleteClick={() => {
                        remove(index);
                        addItemRef.current?.focus();
                        if (expenseItems?.length == 1) {
                          setValue("totalAmount", "");
                        }
                      }}
                    />
                  )}
                />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {!disabled && (
        <Button
          intent="plain"
          ref={addItemRef}
          iconStart={PlusIcon}
          onClick={() => {
            setAutoFocusItems(true);
            append({ name: "", quantity: "", rate: "" });
          }}
          className={cn("m-1 p-0", expenseItems?.length && "p-2")}
        >
          {t("addItemFill", { text: typeTitle })}
        </Button>
      )}
    </div>
  );
};

const IncomeExpenseInputCell = ({
  className,
  disabled,
  name,
  onDeleteClick,
  decimalPlace = 2,
  value,
  onChange,
  placeholder = "",
  ...props
}: IncomeExpenseInputCellProps) => {
  const { t } = useTranslation();
  const { preferences } = useUserStore();
  const isCurrencyPositionStart =
    preferences.currencyPosition.toLowerCase() === CurrencyPositionEnum.start;
  const translatedCurrencyCode = t(preferences.currency.translation || "npr");

  const startIcon = isCurrencyPositionStart ? translatedCurrencyCode : null;

  const removeTrailingDot = translatedCurrencyCode.includes(".")
    ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
    : translatedCurrencyCode;

  const endIcon = isCurrencyPositionStart ? null : removeTrailingDot;

  const country = useUserCountry();

  const parts = new Intl.NumberFormat(
    country.intlCodeForNumberFormat,
  ).formatToParts(123.23);

  const decimalSeparator = parts.find((part) => {
    if (part.type === "decimal") {
      return part.value;
    }
  })!.value;

  const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;

    input = input.replace(regex, "");

    const parts = input.split(decimalSeparator);

    let output = "";

    if (parts[0].length > country.amountLength) {
      parts[0] = parts[0].substring(0, country.amountLength);
    }

    if (parts.length > 1 && parts[1].length > decimalPlace) {
      parts[1] = parts[1].substring(0, decimalPlace);
    }

    if (parts.length > 1 && parts[0] === "") {
      parts[0] = "0";
    }

    output =
      parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];
    onChange(output.replace(decimalSeparator, "."));
  };

  return (
    <td
      className={cn(
        "relative p-0 h-12 border-soft border",
        className,
        disabled && "border-border",
      )}
    >
      {name === "rate" && startIcon && (
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          {startIcon}
        </span>
      )}

      <input
        disabled={disabled}
        value={String(value).replace(".", decimalSeparator)}
        onChange={
          name === "rate" || name === "quantity" ? handleChange : onChange
        }
        className={cn(
          "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          name === "rate" && startIcon && "px-10",
          name === "rate" && endIcon && "pr-16",
          disabled &&
            "!bg-surface-disabled hover:!bg-surface-disabled !text-default pointer-events-none",
        )}
        placeholder={t(placeholder)}
        {...props}
      />
      {name === "rate" && endIcon && (
        <span className="absolute inset-y-0 right-[38px] flex items-center pointer-events-none">
          {endIcon}
        </span>
      )}
      {disabled
        ? null
        : name === "rate" && (
            <span
              onClick={onDeleteClick}
              className="absolute inset-y-0 right-3 text-icon-error hover:text-icon-error flex items-center cursor-pointer"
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
          )}
    </td>
  );
};
