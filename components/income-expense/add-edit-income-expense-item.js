"use client";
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
import { cn } from "@/utils";
import { useFieldArray } from "react-hook-form";
import { FormField } from "../ui/form";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { useEffect } from "react";
import { Input } from "../ui/input";

export const AddEditIncomeExpenseItem = ({
  control,
  setValue,
  disabled,
  clearErrors,
  expenseItems = [],
  type = "expense",
}) => {
  const { fields, append, remove } = useFieldArray({
    name: "expenseItems",
    control: control,
  });

  let subtotal = expenseItems?.reduce(
    (total, curr) => total + Number(curr.quantity) * Number(curr.rate),
    0
  );

  useEffect(() => {
    if (subtotal) {
      setValue(
        "totalAmount",
        subtotal.toString().includes(".") ? subtotal.toFixed(2) : subtotal
      );
      clearErrors("totalAmount");
    }
  }, [subtotal, setValue, clearErrors]);

  const typeTitle = type === "income" ? "Income" : "Expense";

  return (
    <div
      className={cn(
        "overflow-hidden border border-border rounded-4",
        fields.length === 0 && "border-none"
      )}
    >
      {fields.length > 0 && (
        <Table containerClassName="border-none rounded-b-none">
          <TableHeader>
            <TableRow>
              <TableHead className="border-r border-soft">Name</TableHead>
              <TableHead className="border-r border-soft">Quantity</TableHead>
              <TableHead>Rate</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fields.map((field, index) => (
              <TableRow key={field.id}>
                <FormField
                  control={control}
                  name={`expenseItems.${index}.name`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      disabled={disabled}
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="Enter item name"
                    />
                  )}
                />
                <FormField
                  control={control}
                  name={`expenseItems.${index}.quantity`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      disabled={disabled}
                      className="w-[30%]"
                      value={field.value}
                      onChange={field.onChange}
                      name="quantity"
                    />
                  )}
                />
                <FormField
                  control={control}
                  name={`expenseItems.${index}.rate`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      disabled={disabled}
                      value={field.value}
                      className="w-[28%]"
                      name="rate"
                      onChange={field.onChange}
                      onDeleteClick={() => {
                        remove(index);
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
          iconStart={PlusIcon}
          onClick={() => append({ name: "", quantity: "", rate: "" })}
          className="m-1 !p-2"
        >
          Add {typeTitle} Item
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
  onChange,
  ...props
}) => {
  const handleChange = (e) => {
    let text = e.target.value;
    // Remove any non-digit or non-decimal characters, except the first decimal point
    text = text.replace(/[^\d.]/g, "");
    // Ensure no more than one decimal point
    const parts = text.split(".");
    if (parts.length > 2) {
      text = parts[0] + "." + parts.slice(1).join("");
    }
    // Limit decimal places to two
    if (parts.length === 2 && parts[1].length > 2) {
      text = `${parts[0]}.${parts[1].slice(0, 2)}`;
    }
    onChange(text);
  };
  return (
    <td className={cn("relative p-0 h-12 border-soft border", className, disabled && "border-border")}>
      {name === "rate" && (
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          Rs.{" "}
        </span>
      )}
      <input
        disabled={disabled}
        onChange={
          name === "rate" || name === "quantity" ? handleChange : onChange
        }
        className={cn(
          "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          name === "rate" && "px-10",
          disabled &&
            "!bg-surface-disabled hover:!bg-surface-disabled !text-default pointer-events-none"
        )}
        {...props}
      />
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
                <TooltipContent title="Remove Item" />
              </Tooltip>
            </span>
          )}
    </td>
  );
};
