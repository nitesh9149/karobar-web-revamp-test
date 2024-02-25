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
} from "@/components/ui/select";
import { PlusIcon } from "@/components/icons";
import { MultiImageUpload } from "../../multi-image-upload";
import { PartiesSelect, parties } from "../parties-select";
import { cn } from "@/lib/utils";
import { BodySm } from "@/components/ui/typography";

const PaymentDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[550px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const PaymentForm = ({ openPrefixDialog, type, ...props }) => {
  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiptNumber: "",
      date: new Date(),
      partyNames: "",
      receivedAmount: "",
      paymentMethod: "",
      remarks: "",
      images: [],
    },
  });

  function onSubmit(values) {
    console.log("vals", values);
  }
  let prefix = "1";

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="receiptNumber"
                  render={({ field }) => (
                    <FormItem className="flex-col-reverse">
                      <FormMessage />
                      <FormControl>
                        <InputwithIcons startIcon={prefix} {...field} />
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Receipt No.</FormLabel>
                        <Button
                          intent="plain"
                          className="py-0 h-auto"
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
                      <FormLabel>Date</FormLabel>
                      <DatePicker date={field.value} setDate={field.onChange} />
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="partyName"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Party Name</FormLabel>
                      {field.value && <AmountIndicator value={field.value} />}
                    </div>
                    <PartiesSelect
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                    />
                  </FormItem>
                )}
              />
              <div className="w-full border border-soft" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="receivedAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {type === "Payment In" ? "Received" : "Paid"} Amounts
                      </FormLabel>
                      <FormControl>
                        <InputwithIcons
                          startIcon="Rs."
                          type="number"
                          value={field.value}
                          onChange={field.onChange}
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
                          <SelectTrigger
                            intent="outline"
                            className="h-11 py-0 hover:bg-secondary active:border-hover active:bg-secondary bg-background data-[placeholder]:text-default-tertiary text-default text-16"
                          >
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
                                  <BodySm className="text-default">
                                    {label}
                                  </BodySm>
                                  <BodySm
                                    className={cn(
                                      "text-primary-hover",
                                      type === "debit" && "text-secondary-hover"
                                    )}
                                  >
                                    {amount}
                                  </BodySm>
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
                name="images"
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
              Save {type}
            </Button>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const AmountIndicator = ({ value }) => {
  let currentParty = parties.find((party) => party.value === value);
  return (
    <BodySm
      className={cn(
        "text-primary font-medium",
        currentParty?.type === "debit" && "text-error"
      )}
    >
      Rs. <span>{currentParty?.amount}</span>
    </BodySm>
  );
};

const paymentSchema = z.object({
  receiptNumber: z.string().min(1, { message: "Receipt Number is required" }),
  date: z.coerce.date().optional(),
  partyName: z.string().optional(),
  receivedAmount: z.coerce.number().optional(),
  paymentMethod: z.string().optional(),
  remarks: z.string().optional(),
  images: z.array(z.any()).optional(),
});

export const paymentMethods = [
  { label: "Cash", value: "cash", amount: "Rs. 120,000", type: "debit" },
  { label: "Wallet", value: "wallet", amount: "Rs. 1530", type: "credit" },
  { label: "Bank", value: "bank", amount: "Rs. 150", type: "debit" },
];

export { PaymentDialogContent, PaymentForm };
