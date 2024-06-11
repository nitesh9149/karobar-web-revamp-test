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
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MultiImageUpload } from "../../multi-image-upload";
import { PartiesSelect } from "../../parties-select";
import { PaymentSelect } from "@/components/payment-select";
import { useToast } from "@/hooks/use-toast";
import { formatISO } from "date-fns";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { PrefixDialogContent, PrefixForm } from "./prefix-form";
import { IconButton } from "@/components/ui/icon-button";
import { useCreateOrUpdatePayment } from "@/query-mutations/transactions";
import { Slot } from "@radix-ui/react-slot";

function incrementSerialNumber(prevSerialNumber, type) {
  const serialType = type === "Payment In" ? "payment-in" : "payment-out";

  if (!prevSerialNumber) return "";
  if (!prevSerialNumber?.[serialType]) return "";
  const serialNumber = prevSerialNumber?.[serialType]?.split("/");
  if (!serialNumber) return "";
  // If there is only one part, meaning no "/", just increment the number
  if (serialNumber.length === 1) {
    const number = parseInt(serialNumber[0]);
    return (number + 1).toString();
  }

  // If there is a "/", increment the number after the "/"
  const number = parseInt(serialNumber[1]);
  serialNumber[1] = (number + 1).toString();

  // Join the parts back together with "/"
  return serialNumber.join("/");
}

const PaymentDialogContent = ({ title, children, trailingNode, ...props }) => {
  const [showPrefixDialog, setShowPrefixDialog] = useState(false);
  return (
    <DialogContentBordered
      className="max-w-[550px]"
      title={title}
      hidden={showPrefixDialog}
      trailingNode={trailingNode}
      {...props}
    >
      <Slot
        showPrefixDialog={showPrefixDialog}
        setShowPrefixDialog={setShowPrefixDialog}
      >
        {children}
      </Slot>
    </DialogContentBordered>
  );
};

const getImageWithPreviews = (...args) => {
  return args.map((image, i) => {
    if (image) {
      return { id: `image_${i}`, preview: image };
    } else {
      return null;
    }
  });
};

const PaymentForm = ({
  type,
  paymentDetails,
  readOnlyMode = false,
  readOnlyFooter,
  closeDialog,
  showPrefixDialog,
  setShowPrefixDialog,
  serialNumber,
  isEditMode = false,
  ...props
}) => {
  const { toast } = useToast();
  const [isSaveAndNewMode, setSaveAndNewMode] = useState(false);
  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiptNumber: isEditMode ? paymentDetails?.number : serialNumber || "",
      date: paymentDetails?.date || new Date(),
      party: paymentDetails?.party || "",
      totalAmount: paymentDetails?.total_amount || "",
      paymentMethod: paymentDetails?.from_account || "",
      note: paymentDetails?.note || "",
      images: isEditMode
        ? getImageWithPreviews(
            paymentDetails?.image_1,
            paymentDetails?.image_2,
            paymentDetails?.image_3
          )
        : [null, null, null],
    },
  });

  const createOrUpdatePaymentMutation = useCreateOrUpdatePayment({
    isEditMode,
    paymentId: isEditMode ? paymentDetails?.idx : null,
    onSuccess: () => {
      toast({
        title: `Payment ${isEditMode ? "Updated" : "Added"} Successfully`,
      });
      if (isSaveAndNewMode) {
        form.reset();
        return setSaveAndNewMode(false);
      }
      closeDialog();
    },
    onError: ({ response }) => {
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
    !isEditMode && formData.append("number", receiptNumber);
    formData.append("date", formatISO(date));
    formData.append("party", party);
    formData.append("total_amount", totalAmount);
    formData.append("from_account", paymentMethod);
    formData.append("note", note);
    formData.append(
      "type",
      type === "Payment In" ? "payment-in" : "payment-out"
    );
    images.forEach((image, i) => {
      if (image?.type) {
        formData.append(`image_${i + 1}`, image);
      } else if (!image) {
        formData.append(`image_${i + 1}`, "");
      }
    });
    createOrUpdatePaymentMutation.mutate(formData);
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
                        {isEditMode || field.value?.split("/")?.length > 1 ? (
                          <PrefixDialog
                            value={field.value}
                            onChange={field.onChange}
                            isEditMode={isEditMode}
                            type={type}
                            showPrefixDialog={showPrefixDialog}
                            setShowPrefixDialog={setShowPrefixDialog}
                          />
                        ) : (
                          <Input
                            readOnly={readOnlyMode}
                            intent="transparent"
                            type="number"
                            placeholder="Enter receipt number"
                            {...field}
                          />
                        )}
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Receipt No.</FormLabel>
                        {!readOnlyMode &&
                          !isEditMode &&
                          field?.value?.split("/")?.length < 2 && (
                            <PrefixDialog
                              value={field.value}
                              onChange={field.onChange}
                              showAdd={true}
                              type={type}
                              showPrefixDialog={showPrefixDialog}
                              setShowPrefixDialog={setShowPrefixDialog}
                            />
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
              <PartiesSelect readOnly={readOnlyMode} control={form.control} />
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
                          intent="transparent"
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
                        intent="transparent"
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
                      onChange={(files) => onChange(files)}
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
                {isEditMode ? (
                  <DialogClose asChild>
                    <Button intent="outline">Cancel</Button>
                  </DialogClose>
                ) : (
                  <ButtonWithLoader
                    onClick={() => setSaveAndNewMode(true)}
                    disabledAndLoading={
                      isSaveAndNewMode &&
                      createOrUpdatePaymentMutation.isPending
                    }
                    type="submit"
                    intent="outline"
                  >
                    Save & New
                  </ButtonWithLoader>
                )}
                <ButtonWithLoader
                  disabledAndLoading={
                    (!isSaveAndNewMode &&
                      createOrUpdatePaymentMutation.isPending) ||
                    createOrUpdatePaymentMutation.isPending
                  }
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
  receiptNumber: z.string().optional(),
  date: z.coerce.date().optional(),
  party: z.string().min(1, { message: "Party is required" }),
  totalAmount: z.coerce.number().min(1, { message: "Amount is Required" }),
  paymentMethod: z.string().min(1, { message: "Method is required" }),
  note: z.string().optional(),
  images: z.array(z.any()).optional(),
});

const PrefixDialog = ({
  value,
  onChange,
  showPrefixDialog,
  setShowPrefixDialog,
  isEditMode = false,
  type,
  showAdd = false,
}) => {
  const hasPrefix = value?.split("/")?.length > 1;
  return (
    <Dialog open={showPrefixDialog} onOpenChange={setShowPrefixDialog}>
      <DialogTrigger asChild>
        {showAdd ? (
          <Button intent="plain" className="py-0 h-auto" size="2">
            Add Prefix
          </Button>
        ) : (
          <ButtonAsInput
            intent="transparent"
            iconEnd={<ChevronRight />}
            readOnly={isEditMode}
            type="button"
          >
            {value?.replace("/", "")}
          </ButtonAsInput>
        )}
      </DialogTrigger>
      <PrefixDialogContent
        title={hasPrefix ? "Change Receipt Number" : "Receipt Number"}
        leadingNode={
          <DialogClose asChild>
            <IconButton intent="ghost" label={`Back to ${type}`}>
              <ChevronLeft />
            </IconButton>
          </DialogClose>
        }
      >
        <PrefixForm
          value={value}
          onChange={(value) => onChange(value)}
          onClose={() => setShowPrefixDialog(false)}
        />
      </PrefixDialogContent>
    </Dialog>
  );
};

export { PaymentDialogContent, incrementSerialNumber, PaymentForm };
