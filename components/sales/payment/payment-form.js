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
import React, { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MultiImageUpload } from "../../multi-image-upload";
import { PartiesSelect, parties } from "../../parties-select";
import { cn } from "@/utils";
import { BodySm } from "@/components/ui/typography";
import { PaymentSelect } from "@/components/payment-select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postPayment } from "@/services/payments";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { PrefixDialogContent, PrefixForm } from "./prefix-form";
import { IconButton } from "@/components/ui/icon-button";
import { ChevronLeft } from "@/components/icons";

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
  mode,
  paymentDetails,
  readOnlyMode = false,
  readOnlyFooter,
  closeDialog,
  prefix = "",
  ...props
}) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiptNumber: "",
      date: paymentDetails?.date || new Date(),
      party: { idx: paymentDetails?.party || "", amount: "" },
      totalAmount: paymentDetails?.total_amount || "",
      paymentMethod: paymentDetails?.from_account || "",
      note: paymentDetails?.note || "",
      images: [],
    },
  });

  const { mutate, isSuccess, isPending } = useMutation({
    mutationFn: postPayment,
    onSuccess: () => {
      console.log("success");
      queryClient.invalidateQueries({
        queryKey: ["payment", "list", type],
      });
      toast({
        title: "Payment Added Successfully",
      });
      form.reset();
      closeDialog();
    },
    onError({ response }) {
      const errorObj = response?.data?.detail;
      const backendToFrontEndMap = {
        number: "receiptNumber",
        date: "date",
        party: "party",
        total_amount: "totalAmount",
        from_account: "paymentMethod",
        note: "note",
      };

      for (let key of Object.keys(errorObj)) {
        console.log({ key });
        form.setError(backendToFrontEndMap[key], {
          type: "custom",
          message: errorObj[key][0],
        });
      }

      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  function onSubmit(values) {
    const {
      receiptNumber,
      party,
      date,
      totalAmount,
      paymentMethod,
      note,
      images,
    } = values;
    const formData = new FormData();
    formData.append("number", receiptNumber);
    formData.append("date", format(new Date(date), "yyyy-MM-dd"));
    formData.append("party", party?.idx);
    formData.append("total_amount", totalAmount);
    formData.append("from_account", paymentMethod);
    formData.append("note", note);
    formData.append("type", "payment-in");
    images.forEach((image, index) => {
      formData.append(`image_${index + 1}`, image);
    });
    mutate(formData);
  }

  const [isPrefixOpen, setPrefixOpen] = useState(false);
  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          {...props}
          className={isPrefixOpen && "opacity-0"}
        >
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
                          startIcon={prefix ?? ""}
                          {...field}
                        />
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Receipt No.</FormLabel>
                        {!readOnlyMode && (
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                intent="plain"
                                className="py-0 h-auto"
                                size="2"
                                onClick={() => {
                                  setPrefixOpen(true);
                                }}
                              >
                                Add Prefix
                              </Button>
                            </DialogTrigger>
                            <PrefixDialogContent
                              title="Add Prefix"
                              leadingNode={
                                <IconButton
                                  intent="ghost"
                                  label="Back to Payment In"
                                  onClick={() => setPrefixOpen(false)}
                                >
                                  <ChevronLeft />
                                </IconButton>
                              }
                            >
                              <PrefixForm
                                prefix={prefix}
                                onClose={() => setPrefixOpen(fasle)}
                                handlePrefixChange={(value) =>
                                  console.log("prefix", prefix)
                                }
                              />
                            </PrefixDialogContent>
                          </Dialog>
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
                name="party"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel>Party Name</FormLabel>
                      {field.value && (
                        <AmountIndicator value={field.value.amount} />
                      )}
                    </div>
                    <PartiesSelect
                      value={field.value}
                      onChange={(idx, amount) =>
                        field.onChange({ idx, amount })
                      }
                      {...props}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="w-full border border-soft" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="totalAmount"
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
                name="note"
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
                      imageCount={3}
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
                <ButtonWithLoader intent="outline">Save & New</ButtonWithLoader>
                <ButtonWithLoader
                  disabledAndLoading={isPending}
                  intent="primary"
                  type="submit"
                >
                  Save {type}
                </ButtonWithLoader>
              </>
            )}
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const AmountIndicator = ({ value }) => {
  return (
    <BodySm
      className={cn("text-primary font-medium", value < 0 && "text-error")}
    >
      Rs. <span>{Math.abs(value)}</span>
    </BodySm>
  );
};

const paymentSchema = z.object({
  receiptNumber: z.string().min(1, { message: "Receipt Number is required" }),
  date: z.coerce.date().optional(),
  party: z
    .object({
      idx: z.string().min(1, { message: "Party is required" }),
      amount: z.coerce.number().optional(),
    })
    .optional(),
  totalAmount: z.coerce.number().min(1, { message: "Amount is Required" }),
  paymentMethod: z.string().min(1, { message: "Payment Method is required" }),
  note: z.string().optional(),
  images: z.array(z.any()).optional(),
});

export { PaymentDialogContent, PaymentForm };
