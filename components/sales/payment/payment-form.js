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
import {
  Button,
  ButtonAsInput,
  ButtonWithLoader,
} from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { MultiImageUpload } from "../../multi-image-upload";
import { PartiesSelect } from "../../parties-select";
import { PaymentSelect } from "@/components/payment-select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postPayment, updatePayment } from "@/services/payments";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ChevronRight } from "@/components/icons";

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
  const [isSaveAndNewMode, setSaveAndNewMode] = useState(false);
  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiptNumber: prefix?.serial || "",
      date: paymentDetails?.date || new Date(),
      party: paymentDetails?.party || "",
      totalAmount: paymentDetails?.total_amount || "",
      paymentMethod: paymentDetails?.from_account || "",
      note: paymentDetails?.note || "",
      images: (() => {
        const imagesArray = [];
        if (paymentDetails?.image_1) {
          imagesArray.push({ key: "image_1", preview: paymentDetails.image_1 });
        }
        if (paymentDetails?.image_2) {
          imagesArray.push({ key: "image_2", preview: paymentDetails.image_2 });
        }
        if (paymentDetails?.image_3) {
          imagesArray.push({ key: "image_3", preview: paymentDetails.image_3 });
        }

        return imagesArray;
      })(),
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: mode === "Add" ? postPayment : updatePayment,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["payment", "list", type],
      });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers", type],
      });
      toast({
        title: "Payment Added Successfully",
      });
      if (isSaveAndNewMode) {
        form.reset();
        setSaveAndNewMode(false);
      } else {
        closeDialog();
      }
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
    formData.append(
      "number",
      prefix?.prefix ? `${prefix.prefix}/${prefix?.serial}` : receiptNumber
    );
    formData.append("date", format(new Date(date), "yyyy-MM-dd"));
    formData.append("party", party);
    formData.append("total_amount", totalAmount);
    formData.append("from_account", paymentMethod);
    formData.append("note", note);
    formData.append(
      "type",
      type === "Payment In" ? "payment-in" : "payment-out"
    );
    images.forEach((image, index) => {
      if (mode === "Add") {
        formData.append(`image_${index + 1}`, image);
      } else {
        let key = `image_${index + 1}`;
        if (paymentDetails[key] && !images[index]) {
          return formData.append(`image_${index + 1}`, "");
        }
        formData.append(`image_${index + 1}`, image);
      }
    });
    if (mode === "Add") {
      mutate(formData);
    } else {
      mutate({ id: paymentDetails.idx, formData });
    }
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
                  name="receiptNumber"
                  render={({ field }) => (
                    <FormItem className="flex-col-reverse">
                      <FormMessage />
                      <FormControl>
                        {mode !== "Add" || prefix.prefix ? (
                          <ButtonAsInput
                            iconEnd={ChevronRight}
                            readOnly={mode !== "Add"}
                            onClick={openPrefixDialog}
                          >
                            {prefix?.prefix}
                            {prefix?.serial}
                          </ButtonAsInput>
                        ) : (
                          <Input readOnly={readOnlyMode} {...field} />
                        )}
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Receipt No.</FormLabel>
                        {!readOnlyMode && mode === "Add" && !prefix.prefix && (
                          <Button
                            intent="plain"
                            className="py-0 h-auto"
                            size="2"
                            onClick={openPrefixDialog}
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
              <PartiesSelect readOnly={readOnlyMode} form={form} />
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
            {console.log({ isSaveAndNewMode })}
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            {readOnlyMode ? (
              readOnlyFooter
            ) : (
              <>
                {mode === "Add" ? (
                  <ButtonWithLoader
                    onClick={() => setSaveAndNewMode(true)}
                    disabledAndLoading={isSaveAndNewMode && isPending}
                    type="submit"
                    intent="outline"
                  >
                    Save & New
                  </ButtonWithLoader>
                ) : (
                  <DialogClose asChild>
                    <Button intent="outline">Cancel</Button>
                  </DialogClose>
                )}
                <ButtonWithLoader
                  disabledAndLoading={!isSaveAndNewMode && isPending}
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

const paymentSchema = z.object({
  receiptNumber: z.coerce.number().optional(),
  date: z.coerce.date().optional(),
  party: z.string().min(1, { message: "Party is required" }),
  totalAmount: z.coerce.number().min(1, { message: "Amount is Required" }),
  paymentMethod: z.string().min(1, { message: "Method is required" }),
  note: z.string().optional(),
  images: z.array(z.any()).optional(),
});

export { PaymentDialogContent, PaymentForm };
