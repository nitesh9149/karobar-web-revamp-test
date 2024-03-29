"use client";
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
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { MultiImageUpload } from "../../multi-image-upload";
import { PartiesSelect, parties } from "../../parties-select";
import { cn } from "@/lib/utils";
import { BodySm } from "@/components/ui/typography";
import { PaymentSelect } from "@/components/payment-select";

const PaymentDialogContent = ({ title, children, trailingNode }) => {
  return (
    <DialogContentBordered
      className="max-w-[550px]"
      title={title}
      trailingNode={trailingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const PaymentForm = ({
  openPrefixDialog,
  type,
  readOnlyMode = false,
  readOnlyFooter,
  ...props
}) => {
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
                        <InputwithIcons
                          readOnly={readOnlyMode}
                          startIcon={prefix}
                          {...field}
                        />
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Receipt No.</FormLabel>
                        {!readOnlyMode && (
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
                        )}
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
                      <DatePicker
                        readOnly={readOnlyMode}
                        date={field.value}
                        setDate={field.onChange}
                      />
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
                    <FormControl>
                      <PartiesSelect
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormControl>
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
                        {type === "Payment In" ? "Received" : "Paid"} Amount
                      </FormLabel>
                      <FormControl>
                        <InputwithIcons
                          startIcon="Rs."
                          type="number"
                          readOnly={readOnlyMode}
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
                      <PaymentSelect
                        value={field.value}
                        readOnly={readOnlyMode}
                        onChange={(value) => field.onChange(value)}
                      />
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
                        readOnly={readOnlyMode}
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
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <MultiImageUpload
                      readOnly={readOnlyMode}
                      value={value}
                      onChange={(files) => onChange([...value, ...files])}
                      onRemove={(files) => onChange(files)}
                    />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            {readOnlyMode ? (
              readOnlyFooter
            ) : (
              <>
                <Button intent="outline">Save & New</Button>
                <Button intent="primary" type="submit">
                  Save {type}
                </Button>
              </>
            )}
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

export { PaymentDialogContent, PaymentForm };
