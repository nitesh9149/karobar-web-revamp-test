"use client";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import React, { useState } from "react";

export const AddExpenseItem = ({ value, onChange }) => {
  const [expenseItem, setExpenseItem] = useState({
    name: "",
    quantity: "",
    rate: "",
  });
  const addItem = () => {
    let isDuplicate = value.some(
      (item) =>
        item.name.toLowerCase().replace(/\s/g, "") ===
        expenseItem.name.toLowerCase().replace(/\s/g, "")
    );
    if (
      isDuplicate ||
      expenseItem.name === "" ||
      expenseItem.rate === "" ||
      expenseItem.quantity === ""
    )
      return;
    onChange([...value, expenseItem]);
    setExpenseItem({ name: "", quantity: "", rate: "" });
  };

  const removeItem = (name) => {
    let itemArr = [...value];
    itemArr = itemArr.filter((item) => item.name !== name);
    onChange(itemArr);
  };
  return (
    <div className="border border-border rounded-4">
      <Table className="rounded-none border-none">
        <TableHeader>
          <TableRow>
            <TableHead className="w-1/3">Name</TableHead>
            <TableHead className="w-1/3">Quantity</TableHead>
            <TableHead className="w-1/3">Rate</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {!!value.length &&
            value.map(({ name, quantity, rate }) => (
              <TableRow key={name}>
                <ExpenseTableCell className="py-2 border border-soft">
                  {name}a
                </ExpenseTableCell>
                <ExpenseTableCell className="py-2 border border-soft">
                  {quantity}
                </ExpenseTableCell>
                <ExpenseTableCell className="py-2 border border-soft">
                  <div className="flex items-center justify-between">
                    Rs. {rate}{" "}
                    <IconButton
                      className="text-icon-error hover:text-icon-error"
                      size="2"
                      intent="soft"
                      label="delete row"
                      onClick={() => removeItem(name)}
                    >
                      <TrashIcon />
                    </IconButton>
                  </div>
                </ExpenseTableCell>
              </TableRow>
            ))}
          <TableRow>
            <ExpenseInputCell
              value={expenseItem?.name}
              placeholder="Enter item name"
              onChange={(e) =>
                setExpenseItem({ ...expenseItem, name: e.target.value })
              }
            />
            <ExpenseInputCell
              value={expenseItem?.quantity}
              type="number"
              onChange={(e) =>
                setExpenseItem({ ...expenseItem, quantity: e.target.value })
              }
            />
            <ExpenseInputCell
              type="number"
              value={expenseItem?.rate}
              onChange={(e) =>
                setExpenseItem({ ...expenseItem, rate: e.target.value })
              }
            />
          </TableRow>
        </TableBody>
      </Table>
      <Button
        intent="plain"
        iconStart={PlusIcon}
        onClick={addItem}
        className="!p-3"
      >
        Add Expense Item
      </Button>
    </div>
  );
};

const ExpenseTableCell = ({ children, className }) => {
  return (
    <td
      className={cn(
        "p-3 h-12 border-soft border text-14 font-normal text-default",
        className
      )}
    >
      {children}
    </td>
  );
};
const ExpenseInputCell = ({ value, onChange, ...props }) => {
  return (
    <ExpenseTableCell className="p-0 focus-within:ring-1 focus-within:ring-focus z-10">
      <input
        value={value}
        className="p-3 w-full h-full rounded-none outline-none bg-transparent focus-visible:ring-offset-0"
        onChange={onChange}
        {...props}
      />
    </ExpenseTableCell>
  );
};
