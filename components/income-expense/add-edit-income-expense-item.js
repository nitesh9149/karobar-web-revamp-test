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

export const AddEditIncomeExpenseItem = ({
  control,
  setValue,
  clearErrors,
  expenseItems,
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
    setValue("totalAmount", subtotal);
    if (subtotal) {
      clearErrors("totalAmount");
    }
  }, [subtotal, setValue, clearErrors]);
  const typeTitle = type === "income" ? "Income" : "Expense";
  return (
    <div
      className={cn(
        "border border-border rounded-4",
        fields.length === 0 && "border-none"
      )}
    >
      {fields.length > 0 && (
        <Table className="border-none rounded-b-none">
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
                      value={field.value}
                      type="number"
                      className="w-[30%]"
                      onChange={field.onChange}
                    />
                  )}
                />
                <FormField
                  control={control}
                  name={`expenseItems.${index}.rate`}
                  render={({ field }) => (
                    <IncomeExpenseInputCell
                      value={field.value}
                      className="w-[28%]"
                      name="rate"
                      onChange={field.onChange}
                      onDeleteClick={() => {
                        remove(index);
                        if (expenseItems?.length == 0) {
                          setValue("totalAmount", "");
                        }
                      }}
                      type="number"
                    />
                  )}
                />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      <Button
        intent="plain"
        iconStart={PlusIcon}
        onClick={() => append({ name: "", quantity: "", rate: "" })}
        className="!p-3"
      >
        Add {typeTitle} Item
      </Button>
    </div>
  );
};

const IncomeExpenseInputCell = ({
  className,
  name,
  onDeleteClick,
  ...props
}) => {
  return (
    <td className={cn("relative p-0 h-12 border-soft border", className)}>
      {name === "rate" && (
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          Rs.{" "}
        </span>
      )}
      <input
        className={cn(
          "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          name === "rate" && "px-10"
        )}
        {...props}
      />
      {name === "rate" && (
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
