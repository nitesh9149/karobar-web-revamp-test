import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input, PositiveDecimalInput } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { Fragment, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { MultiImageUpload } from "../../multi-image-upload";
import { PaymentSelect } from "@/components/payment-select";
import { useToast } from "@/hooks/use-toast";
import { formatISO } from "date-fns";
import { FilledEditIcon, FilledTrashIcon } from "@/components/icons";
import { Slot } from "@radix-ui/react-slot";
import {
  cn,
  extractSerialNumber,
  getConcatenatedPrefixAndSerial,
  getImageWithPreviews,
  incrementSerialNumber,
  updatePrefixInLocalStorage,
} from "@/utils";
import { BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { DeletePaymentAlertDialog } from "./payment-actions";
import { PartiesCombobox } from "@/components/parties-combobox";
import { useCreateOrUpdatePayment } from "@/features/payment/queries-mutations";
import { PrefixAndSerialInput } from "@/components/prefix-and-serial-input";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import {
  FormInputSkeleton,
  FormSkeletonWrapper,
  ImageUploadSkeleton,
  SkeletonSeparator,
} from "../transactions-form-skeletons";

const PAYMENT_TYPE = {
  paymentIn: "payment-in",
  paymentOut: "payment-out",
};

// payment types get's mapped to the title that is to be displayed in UI
const PAYMENT_TYPE_TITLE = {
  "payment-in": "Payment In",
  "payment-out": "Payment Out",
};

export const PaymentFormSkeleton = () => {
  return (
    <FormSkeletonWrapper>
      <div className="grid grid-cols-2 gap-6">
        <FormInputSkeleton />
        <FormInputSkeleton />
      </div>
      <FormInputSkeleton />
      <SkeletonSeparator />
      <div className="grid grid-cols-2 gap-6">
        <FormInputSkeleton />
        <FormInputSkeleton />
      </div>
      <SkeletonSeparator />
      <FormInputSkeleton />
      <ImageUploadSkeleton />
    </FormSkeletonWrapper>
  );
};

const PaymentDialogContent = ({
  type,
  title,
  isEditMode = false,
  children,
  trailingNode,
  ...props
}) => {
  return (
    <DialogContentBordered
      className="max-w-[550px]"
      title={
        title || `${isEditMode ? "Edit" : "Add"} ${PAYMENT_TYPE_TITLE[type]}`
      }
      trailingNode={trailingNode}
      {...props}
    >
      <Slot type={type} isEditMode={isEditMode}>
        {children}
      </Slot>
    </DialogContentBordered>
  );
};
// const PaymentDialogContent = ({
//   type,
//   title,
//   isEditMode = false,
//   children,
//   trailingNode,
//   ...props
// }) => {
//   const { data, isLoading, isFetching } = useSerialNumbers();
//   const serialNumber = useIncrementSerialNumber({ data, type, isEditMode });

//   return (
//     <DialogContentBordered
//       className="max-w-[550px]"
//       title={
//         title || `${isEditMode ? "Edit" : "Add"} ${PAYMENT_TYPE_TITLE[type]}`
//       }
//       trailingNode={trailingNode}
//       {...props}
//     >
//       {isLoading || isFetching ? (
//         <PaymentFormSkeleton />
//       ) : (
//         <Slot
//           type={type}
//           isEditMode={isEditMode}
//           serialNumbers={data}
//           serialNumber={serialNumber}
//         >
//           {children}
//         </Slot>
//       )}
//     </DialogContentBordered>
//   );
// };

const PaymentForm = ({
  type,
  isEditMode = false,
  serialNumber,
  serialNumbers,
  initialDisableField,
  removeSaveAndNew = false,
  paymentDetails,
  paymentMethods,
  closeDialog,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  ...props
}) => {
  const { toast } = useToast();
  const isPaymentIn = type === PAYMENT_TYPE.paymentIn;

  const currencyFormatter = useCurrencyPositionFormatter();
  const [isSaveAndNewMode, setSaveAndNewMode] = useState(false);

  const [disableField, setDisableField] = useState(
    initialDisableField || false
  );

  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiptNumber: isEditMode
        ? extractSerialNumber(paymentDetails?.number, type, false)
        : serialNumber,
      date: paymentDetails?.date || new Date(),
      party: paymentDetails?.party
        ? {
            idx: paymentDetails.party,
            name: paymentDetails.party_details?.name,
            balance: paymentDetails.party_details?.balance || 0,
          }
        : "",
      totalAmount: isEditMode ? Number(paymentDetails?.total_amount ?? 0) : "",
      paymentMethod: isEditMode
        ? paymentDetails?.from_account
        : paymentMethods?.find(({ account_type }) => account_type === "cash")
            ?.idx || "",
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
      const partyName = form.getValues()?.party?.name;
      const amount = form.getValues()?.totalAmount;
      const receiptNumber = form.getValues()?.receiptNumber;
      toast({
        intent: isPaymentIn ? "successOutline" : "destructiveOutline",
        title: `${PAYMENT_TYPE_TITLE[type]} ${
          isEditMode ? "updated" : "recorded"
        } successfully!`,
        description: isEditMode
          ? `${partyName}'s ${PAYMENT_TYPE_TITLE[type]} has been updated.`
          : isPaymentIn
          ? `${partyName} has given ${currencyFormatter(amount ?? 0)} to you.`
          : `You gave ${currencyFormatter(amount ?? 0)} to ${partyName}.`,
      });
      updatePrefixInLocalStorage({ [type]: receiptNumber.prefix });
      if (isSaveAndNewMode) {
        const newSerialNumber = incrementSerialNumber(receiptNumber);
        form.reset({
          receiptNumber: newSerialNumber,
          totalAmount: "",
          party: "",
          note: "",
          date: new Date(),
          paymentMethod:
            paymentMethods?.find(({ account_type }) => account_type === "cash")
              ?.idx || "",
          images: [null, null, null],
        });
        setSaveAndNewMode(false);
        return;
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
        form.setError(
          backendToFrontEndMap[key],
          {
            type: "custom",
            message: errorObj[key][0],
          },
          { shouldFocus: true }
        );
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
    const concatenatedSerialNumber =
      getConcatenatedPrefixAndSerial(receiptNumber);
    const formData = new FormData();
    formData.append("number", concatenatedSerialNumber);
    formData.append("date", formatISO(date));
    formData.append("party", party?.idx);
    formData.append("total_amount", totalAmount);
    formData.append("from_account", paymentMethod);
    formData.append("note", note);
    formData.append("type", type);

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
        <form
          autoComplete="off"
          onSubmit={form.handleSubmit(onSubmit)}
          {...props}
        >
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="receiptNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Receipt Number</FormLabel>
                      <PrefixAndSerialInput
                        type={type}
                        disabled={disableField}
                        showSelect={type === "payment-in"}
                        serialNumbers={serialNumbers}
                        {...field}
                      />
                      <FormMessage />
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
                        disabled={disableField}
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
                render={({ field }) => {
                  return (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>Party Name</FormLabel>
                        {field.value && (
                          <AmountIndicator value={field.value?.balance} />
                        )}
                      </div>
                      <PartiesCombobox
                        {...field}
                        autoFocus={!isEditMode}
                        disabled={disableField}
                        placeholder="Search for party"
                      />
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
              <div className="w-full border border-soft" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {isPaymentIn ? "Received" : "Paid"} Amount
                      </FormLabel>
                      <FormControl>
                        <PositiveDecimalInput
                          intent="transparent"
                          disabled={disableField}
                          startIcon="Rs."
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
                        options={paymentMethods}
                        disabled={disableField}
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
                        disabled={disableField}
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
                name="images"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <FormControl>
                      <MultiImageUpload
                        imageCount={3}
                        value={value}
                        disabled={disableField}
                        onChange={(files) => onChange(files)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            {disableField ? (
              <Fragment>
                <Button
                  iconStart={FilledEditIcon}
                  onClick={() => setDisableField(false)}
                >
                  Edit Details
                </Button>
                <AlertDialog
                  open={deleteConfirmationDialogOpen}
                  onOpenChange={setDeleteConfirmationDialogOpen}
                >
                  <DeletePaymentAlertDialog
                    type={type}
                    idx={paymentDetails?.idx}
                    afterSuccess={() => {
                      closeDialog();
                    }}
                  >
                    <Button
                      className="-order-last"
                      intent="outline"
                      iconStart={FilledTrashIcon}
                    >
                      Delete
                    </Button>
                  </DeletePaymentAlertDialog>
                </AlertDialog>
              </Fragment>
            ) : (
              <Fragment>
                <ButtonWithLoader
                  type="submit"
                  intent="primary"
                  disabledAndLoading={
                    !isSaveAndNewMode && createOrUpdatePaymentMutation.isPending
                  }
                >
                  {isEditMode ? "Update" : "Save"} {PAYMENT_TYPE_TITLE[type]}
                </ButtonWithLoader>
                {isEditMode ? (
                  <DialogClose asChild>
                    <Button className="-order-1" intent="outline">
                      Cancel
                    </Button>
                  </DialogClose>
                ) : !removeSaveAndNew ? (
                  <ButtonWithLoader
                    onClick={() => setSaveAndNewMode(true)}
                    disabledAndLoading={
                      isSaveAndNewMode &&
                      createOrUpdatePaymentMutation.isPending
                    }
                    type="submit"
                    className="-order-1"
                    intent="outline"
                  >
                    Save & New
                  </ButtonWithLoader>
                ) : null}
              </Fragment>
            )}
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const paymentSchema = z
  .object({
    receiptNumber: z.any().optional(),
    date: z.coerce.date().optional(),
    party: z.any().optional(),
    totalAmount: z.coerce
      .number({
        invalid_type_error: "Amount must be a valid number",
      })
      .gt(0, { message: "Amount is Required" }),
    paymentMethod: z.string().min(1, { message: "Payment Method is required" }),
    note: z
      .string()
      .max(500, { message: "Remarks cannot be more than 500 characters" })
      .optional(),
    images: z.array(z.any()).optional(),
  })
  .refine(
    (val) => val.party !== undefined && val.party !== null && val.party !== "",
    {
      message: "Party is required",
      path: ["party"],
    }
  )
  .refine(
    (val) =>
      val.receiptNumber.serialNumber !== "" ||
      val.receiptNumber.prefix === "None",
    {
      message: "Receipt Number is required",
      path: ["receiptNumber"],
    }
  );

const AmountIndicator = ({ value }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <BodySm
      className={cn("text-primary font-medium", value < 0 && "text-error")}
    >
      {currencyFormatter(Math.abs(value ?? 0))}
    </BodySm>
  );
};

export { PAYMENT_TYPE, PAYMENT_TYPE_TITLE, PaymentDialogContent, PaymentForm };
