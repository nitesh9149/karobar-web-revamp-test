import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input, InputwithIcons } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooter,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PlusIcon } from "@/components/icons";
import { MultiImageUpload } from "../multi-image-upload";
import { cn } from "@/lib/utils";
import { AddExpenseItem } from "./add-expense-item";

const ExpenseDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[550px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const ExpenseForm = ({ openPrefixDialog, openCategoryDialog, ...props }) => {
  const form = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      expenseNumber: "",
      date: "",
      expenseCategory: "",
      totalAmount: "",
      paymentMethod: "",
      remarks: "",
      expenseItems: [],
      expenseImages: [],
    },
  });

  function onSubmit(values) {
    console.log("vals", values);
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="expenseNumber"
                  render={({ field }) => (
                    <FormItem className="flex-col-reverse">
                      <FormMessage />
                      <FormControl>
                        <InputwithIcons
                          className="pl-8"
                          startIcon="1"
                          placeholder="Enter expense no"
                          {...field}
                        />
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Expense No.</FormLabel>
                        <Button
                          intent="plain"
                          className="!p-0 h-auto"
                          size="2"
                          onClick={() => {
                            openPrefixDialog();
                          }}
                        >
                          Add Prefix
                        </Button>
                      </div>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel id="fieldTypeDesc">Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={field.value}
                          setDate={field.onChange}
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="expenseCategory"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Expense Category</FormLabel>
                    <Select>
                      <FormControl>
                        <SelectTrigger
                          intent="outline"
                          className={cn(
                            "h-11 hover:bg-secondary active:border-hover active:bg-secondary bg-background text-16 text-default data-[placeholder]:text-default-tertiary"
                          )}
                          {...rest}
                        >
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="p-0">
                        {expenseCategories.map(({ label, value }) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                        <SelectSeparator />
                        <Button
                          intent="plain"
                          iconStart={PlusIcon}
                          size="2"
                          className="text-default ml-4"
                          onClick={openCategoryDialog}
                        >
                          Add New Category
                        </Button>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <div className="w-full border border-soft" />
              <AddExpenseItem control={form.control} />
              <div className="w-full border border-soft" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Amount</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          startIcon="Rs."
                          type="number"
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Enter total amount"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger className="h-11 py-0 hover:bg-secondary active:border-hover active:bg-secondary bg-background border border-border data-[placeholder]:text-default-tertiary text-default text-16">
                            {paymentMethods.find(
                              (option) => option.value === field.value
                            )?.label || "Select Method"}
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="px-0">
                          {paymentMethods.map(
                            ({ label, value, amount, type }) => (
                              <SelectItem
                                key={value}
                                value={value}
                                className="justify-between"
                              >
                                <div className="flex justify-between items-center">
                                  <span>{label}</span>
                                  <span
                                    className={cn(
                                      "text-primary",
                                      type === "debit" && "text-error"
                                    )}
                                  >
                                    {amount}
                                  </span>
                                </div>
                              </SelectItem>
                            )
                          )}
                          <SelectSeparator />
                          <Button
                            iconStart={PlusIcon}
                            intent="ghost"
                            size="2"
                            className="text-14"
                          >
                            Add New Account
                          </Button>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="w-full border border-soft" />
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Remarks</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter remarks here..."
                        value={field.value}
                        onChange={field.onChange}
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expenseImages"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <MultiImageUpload
                      value={value}
                      onChange={(value) => onChange(value)}
                    />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <Button intent="outline">Save & New</Button>
            <Button intent="primary" type="submit">
              Save Expense
            </Button>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const expenseSchema = z.object({
  expenseNumber: z.string().min(1, { message: "Expense Number is required" }),
  date: z.string().optional(),
  expenseCategory: z.string().optional(),
  totalAmount: z.coerce.number().optional(),
  expenseItems: z.array(
    z.object({
      name: z.string().optional(),
      quantity: z.coerce.number().optional(),
      rate: z.coerce.number().optional(),
    })
  ),
  paymentMethod: z.string().optional(),
  remarks: z.string().optional(),
  expenseImages: z.array().optional(),
});

export const paymentMethods = [
  { label: "Cash", value: "cash", amount: "Rs. 120,000", type: "debit" },
  { label: "Wallet", value: "wallet", amount: "Rs. 1530", type: "credit" },
  { label: "Bank", value: "bank", amount: "Rs. 150", type: "debit" },
];

const expenseCategories = [
  {
    value: "general",
    label: "General",
  },
  {
    value: "home",
    label: "Home",
  },
];

export { ExpenseDialogContent, ExpenseForm };
