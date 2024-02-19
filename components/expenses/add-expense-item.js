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
import { cn } from "@/lib/utils";
import { useFieldArray } from "react-hook-form";
import { FormField } from "../ui/form";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export const AddExpenseItem = ({ form }) => {
  const { fields, append, remove } = useFieldArray({
    name: "expenseItems",
    control: form.control,
  });

  return (
    <div
      className={cn(
        "border border-border rounded-4",
        fields.length === 0 && "border-none"
      )}
    >
      {fields.length > 0 && (
        <Table className="rounded-none border-none">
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
                  control={form.control}
                  name={`expenseItems.${index}.name`}
                  render={({ field }) => (
                    <ExpenseInputCell
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <FormField
                  control={form.control}
                  name={`expenseItems.${index}.quantity`}
                  render={({ field }) => (
                    <ExpenseInputCell
                      value={field.value}
                      type="number"
                      className="w-1/3"
                      onChange={field.onChange}
                    />
                  )}
                />
                <FormField
                  control={form.control}
                  name={`expenseItems.${index}.rate`}
                  render={({ field }) => (
                    <ExpenseInputCell
                      value={field.value}
                      className="w-1/4"
                      name="rate"
                      onChange={field.onChange}
                      onDeleteClick={() => remove(index)}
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
        Add Expense Item
      </Button>
    </div>
  );
};

const ExpenseInputCell = ({ className, name, onDeleteClick, ...props }) => {
  return (
    <td
      className={cn(
        "relative p-0 focus-within:ring-1 focus-within:ring-focus z-10 h-12 border-soft border text-14 font-normal text-default",
        className
      )}
    >
      {name === "rate" && (
        <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
          Rs.{" "}
        </span>
      )}
      <input
        className={cn(
          "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
          name === "rate" && "px-9"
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
