import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { DatePicker, Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { Fragment, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonLink, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { MultiImageUploadWithDeletedImagesId } from "../../multi-image-upload";
import { PaymentSelect } from "@/components/payment-select";
import { useToast } from "@/hooks/use-toast";
import { formatISO } from "date-fns";
import { FilledEditIcon, PrintIcon, TrashIcon } from "@/components/icons";
import { Slot } from "@radix-ui/react-slot";
import {
  cn,
  extractImageFiles,
  extractSerialNumber,
  getConcatenatedPrefixAndSerial,
  getHiddenInvoiceNumber,
  getIsHiddenInvoiceNumber,
  getTransactionStatusTransKey,
  isCurrentBusinessArchived,
  updatePrefixInLocalStorage,
} from "@/utils";
import { BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { DeletePaymentAlertDialog } from "./payment-actions";
import { PartiesCombobox } from "@/components/parties-combobox";
import { useCreateOrUpdatePayment } from "@/features/payment/queries-mutations";
import { PrefixAndSerialInput } from "@/components/prefix-and-serial-input";
import { AlertDialog } from "@/components/ui/alert-dialog";
import {
  FormInputSkeleton,
  FormSkeletonWrapper,
  ImageUploadSkeleton,
  SkeletonSeparator,
} from "../transactions-form-skeletons";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/features/transaction/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useBusinessStore } from "@/stores/business";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import {
  useIsTransactionDateLocked,
  useStaffPermissionCheck,
} from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { Textarea } from "@/components/ui/text-area";
import { MultiUserEntriesSection } from "../multi-user-entries-section";

const PAYMENT_TYPE = {
  paymentIn: "payment-in",
  paymentOut: "payment-out",
};

// Mapping between payment-in and payment-out transaction
// type with translation key
const PAYMENT_TYPE_TRANS_KEY_MAPPING = {
  "payment-in": "paymentIn",
  "payment-out": "paymentOut",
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
  type = "payment-in",
  title,
  dataNotReady,
  isEditMode = false,
  hidden,
  children,
  trailingNode,
  ...props
}) => {
  const { t } = useTranslation();
  const [hide, setHide] = useState(false);

  function onImagePreview(value) {
    setHide(value);
  }

  const titleTransKey = `${isEditMode ? "edit" : "add"}Type`;

  const translatedTitle = t(titleTransKey, {
    type: t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]),
  });

  const dialogTitle = isCurrentBusinessArchived()
    ? `${PAYMENT_TYPE_TITLE[type]} Details`
    : title || translatedTitle;

  return (
    <DialogContentBordered
      className="max-w-[600px]"
      hidden={hidden || hide}
      title={dialogTitle}
      trailingNode={trailingNode}
      onEscapeKeyDown={(event) => {
        if (hide) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      <PaymentFormWrapper
        type={type}
        isEditMode={isEditMode}
        dataNotReady={dataNotReady}
        onImagePreview={onImagePreview}
      >
        {children}
      </PaymentFormWrapper>
    </DialogContentBordered>
  );
};

const PaymentFormWrapper = ({
  dataNotReady = false,
  type,
  isEditMode,
  children,
  onImagePreview,
  ...props
}) => {
  const { data, isLoading, isFetching } = useSerialNumbers();
  const {
    data: paymentMethods,
    isLoading: isPaymentsLoading,
    isFetching: isPaymentsFetching,
  } = usePaymentAccounts();
  const serialNumber = useIncrementSerialNumber({ data, type });

  if (
    dataNotReady ||
    isLoading ||
    isFetching ||
    isPaymentsLoading ||
    isPaymentsFetching
  )
    return <PaymentFormSkeleton />;

  return (
    <Slot
      type={type}
      isEditMode={isEditMode}
      serialNumber={serialNumber}
      serialNumbers={data}
      paymentMethods={paymentMethods}
      onImagePreview={onImagePreview}
      {...props}
    >
      {children}
    </Slot>
  );
};

const PaymentForm = ({
  type,
  isEditMode = false,
  serialNumber,
  serialNumbers,
  initialDisableField = isCurrentBusinessArchived(),
  removeSaveAndNew = false,
  paymentDetails,
  paymentMethods,
  closeDialog,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  onImagePreview,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const isPaymentIn = type === PAYMENT_TYPE.paymentIn;
  const currencyFormatter = useCurrencyPositionFormatter();
  const [isSaveAndNewMode, setSaveAndNewMode] = useState(false);
  const [isManualReceiptNumber, setIsManualReceiptNumber] = useState(
    Boolean(paymentDetails?.manual_number),
  );

  const [disableField, setDisableField] = useState(
    initialDisableField || false,
  );

  const paymentSchema = usePaymentSchema({ isManualReceiptNumber });

  const isInitalManualNumber = isEditMode
    ? getIsHiddenInvoiceNumber(paymentDetails?.number)
    : false;

  const defaultReceiptNumber =
    isEditMode && !isInitalManualNumber
      ? extractSerialNumber(paymentDetails?.number, type, false)
      : serialNumber;

  const form = useForm({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      receiptNumber: defaultReceiptNumber,
      manualReceiptNumber: paymentDetails?.manual_number || "",
      date: paymentDetails?.date ? new Date(paymentDetails.date) : new Date(),
      party: paymentDetails?.party
        ? {
            idx: paymentDetails.party,
            name:
              paymentDetails?.party_details?.name || paymentDetails?.party_name,
            balance: paymentDetails.party_details?.balance || "",
          }
        : "",
      totalAmount: isEditMode ? Number(paymentDetails?.total_amount ?? 0) : "",
      paymentMethod: isEditMode
        ? paymentDetails?.from_account
        : paymentMethods?.find(({ account_type }) => account_type === "cash")
            ?.idx || "",
      note: paymentDetails?.note || "",
      imageData: {
        images: paymentDetails?.images ?? [],
        deletedImagesId: [],
      },
    },
  });

  const createOrUpdatePaymentMutation = useCreateOrUpdatePayment({
    isEditMode,
    paymentId: isEditMode ? paymentDetails?.idx : null,
    onSuccess: (data) => {
      if (isEditMode) {
        mixpanel.trackViewTransactionAction({ type, edit: true });
      } else {
        mixpanel.trackCreateTransaction({
          type: data.type,
          note: data.note,
          party: data.party,
          partyType: data.party_details?.party_type,
          status: getTransactionStatusTransKey(
            data.total_amount,
            data.used_amount,
          ),
          mode: data.from_account_name,
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
          category: data.category,
          images: data.images?.length > 0,
          dueDate: data.due_date,
          tax: data.details?.tax_percent,
          additionalCosts: data.details?.meta?.additional_charges?.length > 0,
          roundOff: data.details?.round_off,
          discount: data.details?.discount_amount,
          amount: Number(data.total_amount),
          saveAndAddNew: isSaveAndNewMode,
        });
      }
      const partyName = form.getValues()?.party?.name;
      const amount = form.getValues()?.totalAmount;
      const receiptNumber = form.getValues()?.receiptNumber;
      const paymentTypeTitle = t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]);

      toast({
        intent: isPaymentIn ? "successOutline" : "destructiveOutline",
        title: t(
          isEditMode ? "updatedSuccessfully" : "recordedSuccessfullyFill",
          {
            text: paymentTypeTitle,
          },
        ),

        description: t(
          isEditMode
            ? "partyPaymentUpdated"
            : isPaymentIn
              ? "partyHasGivenToYou"
              : "youGaveToParty",
          {
            partyName,
            title: paymentTypeTitle,
            amount: currencyFormatter(amount ?? 0),
          },
        ),
      });

      form.reset();

      if (!isEditMode) {
        updatePrefixInLocalStorage({ [type]: receiptNumber.prefix });
      }

      if (!isSaveAndNewMode) {
        closeDialog({ isSavePayment: true });
      }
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
          { shouldFocus: true },
        );
      }

      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  function onSubmit(values) {
    const {
      receiptNumber,
      manualReceiptNumber,
      party,
      date,
      totalAmount,
      paymentMethod,
      note,
      imageData: { images, deletedImagesId },
    } = values;

    const concatenatedSerialNumber = isManualReceiptNumber
      ? getHiddenInvoiceNumber()
      : getConcatenatedPrefixAndSerial(receiptNumber);

    const formData = new FormData();

    formData.append("manual_number", manualReceiptNumber);
    formData.append("number", concatenatedSerialNumber);

    formData.append("date", formatISO(date));
    formData.append("party", party?.idx);
    formData.append("total_amount", totalAmount);
    formData.append("from_account", paymentMethod);
    formData.append("note", note);
    formData.append("type", type);

    const onlyImageFiles = extractImageFiles(images);

    for (const image of onlyImageFiles) {
      formData.append("images", image);
    }

    if (deletedImagesId.length > 0) {
      deletedImagesId.forEach((deletedImageId) => {
        formData.append("deleted_images", deletedImageId);
      });
    }

    createOrUpdatePaymentMutation.mutate(formData);
  }

  const editPermissionKey =
    type === "payment-in" ? "edit_sale" : "edit_purchase";

  const deletePermissionKey =
    type === "payment-in" ? "delete_sale" : "delete_purchase";

  const isPermissionEditPaymentInOrOut =
    useStaffPermissionCheck(editPermissionKey);

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);

  const isTransactionDateLocked = useIsTransactionDateLocked();

  const { data: paymentTransactionDetail, isLoading } = useTransactionDetail(
    paymentDetails?.idx,
    {
      enabled: paymentDetails?.idx ? true : false,
    },
  );

  if (isLoading) return <PaymentFormSkeleton />;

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
                  name="manualReceiptNumber"
                  render={({ field }) => (
                    <FormItem
                      className={!isManualReceiptNumber ? "hidden" : ""}
                    >
                      <div className="flex items-center justify-between">
                        <FormLabel>{t("receiptNumber")}</FormLabel>
                        {!disableField && (
                          <Button
                            onClick={() => {
                              setIsManualReceiptNumber(false);
                              form.setValue("manualReceiptNumber", "");
                              form.setValue(
                                "receiptNumber",
                                defaultReceiptNumber,
                              );
                            }}
                            intent="plain"
                            size="2"
                            className="p-0 h-auto"
                          >
                            {t("autoGenerate")}
                          </Button>
                        )}
                      </div>
                      <FormControl>
                        <Input
                          disabled={disableField}
                          maxLength="25"
                          intent="transparent"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="receiptNumber"
                  render={({ field }) => (
                    <FormItem className={isManualReceiptNumber ? "hidden" : ""}>
                      <div className="flex items-center justify-between">
                        <FormLabel>{t("receiptNumber")}</FormLabel>
                        {!disableField && (
                          <Button
                            onClick={() => {
                              setIsManualReceiptNumber(true);
                              form.clearErrors("receiptNumber");
                            }}
                            intent="plain"
                            size="2"
                            className="p-0 h-auto"
                          >
                            {t("manual")}
                          </Button>
                        )}
                      </div>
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
                      <FormLabel>{t("date")}</FormLabel>
                      <DatePicker
                        disabled={disableField}
                        date={field.value}
                        setDate={field.onChange}
                        notPermittedToUse={isTransactionDateLocked}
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
                        <FormLabel>{t("partyName")}</FormLabel>
                        {typeof field.value?.balance === "number" &&
                          !isNaN(field.value?.balance) && (
                            <AmountIndicator value={field.value?.balance} />
                          )}
                      </div>
                      <PartiesCombobox
                        {...field}
                        autoFocus={!isEditMode && !paymentDetails?.party}
                        disabled={disableField}
                        placeholder={t("searchForParty")}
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
                        {t(isPaymentIn ? "receivedAmount" : "paidAmount")}
                      </FormLabel>
                      <FormControl>
                        <InputWithCurrencyPrefix
                          intent="transparent"
                          disabled={disableField}
                          autoFocus={!isEditMode && paymentDetails?.party}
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
                      <FormLabel>{t("paymentMethod")}</FormLabel>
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
                    <FormLabel>{t("remarks")}</FormLabel>
                    <FormControl>
                      <Textarea
                        className="scrollbar-none"
                        placeholder={`${t("enterRemarks")}...`}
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
                name="imageData"
                control={form.control}
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <FormControl>
                      <MultiImageUploadWithDeletedImagesId
                        imageCount={3}
                        disabled={disableField}
                        value={value}
                        onChange={onChange}
                        onOpen={() => {
                          onImagePreview(true);
                        }}
                        onClose={() => {
                          onImagePreview(false);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {isEditMode && (
                <MultiUserEntriesSection
                  userActions={paymentTransactionDetail?.user_actions}
                />
              )}
            </div>
          </DialogContentBorderedScrollableArea>
          {!isCurrentBusinessArchived() && (
            <DialogFooterBordered>
              {disableField ? (
                <Fragment>
                  {isPermissionEditPaymentInOrOut && (
                    <Button
                      iconStart={FilledEditIcon}
                      onClick={() => setDisableField(false)}
                      className="order-1"
                    >
                      {t("editDetails")}
                    </Button>
                  )}

                  {!isPersonalFinance && (
                    <ButtonLink
                      intent="outline"
                      iconStart={PrintIcon}
                      href={`/preview-invoice/${paymentDetails?.type}?invoiceId=${paymentDetails?.idx}`}
                    >
                      {t("print")}
                    </ButtonLink>
                  )}
                  {isPermissionDeleteSaleOrPurchase && (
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
                          iconStart={TrashIcon}
                          className="-order-last mr-auto"
                          intent="secondaryAccentBordered"
                        >
                          {t("delete")}
                        </Button>
                      </DeletePaymentAlertDialog>
                    </AlertDialog>
                  )}
                </Fragment>
              ) : (
                <Fragment>
                  {(isPermissionEditPaymentInOrOut || !isEditMode) && (
                    <ButtonWithLoader
                      type="submit"
                      intent="primary"
                      onClick={() => {
                        setSaveAndNewMode(false);
                      }}
                      disabledAndLoading={
                        !isSaveAndNewMode &&
                        createOrUpdatePaymentMutation.isPending
                      }
                    >
                      {t(isEditMode ? "updateFill" : "saveFill", {
                        text: t(PAYMENT_TYPE_TRANS_KEY_MAPPING[type]),
                      })}
                    </ButtonWithLoader>
                  )}
                  {isEditMode ? (
                    <DialogClose asChild>
                      <Button className="-order-1" intent="outline">
                        {t("cancel")}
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
                      {t("saveAndNew")}
                    </ButtonWithLoader>
                  ) : null}
                </Fragment>
              )}
            </DialogFooterBordered>
          )}
        </form>
      </Form>
    </>
  );
};

const AmountIndicator = ({ value }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  if (value === "") return;
  return (
    <BodySm
      className={cn(
        "text-primary font-medium",
        value === 0 && "text-default",
        value < 0 && "text-error",
      )}
    >
      {currencyFormatter(Math.abs(value ?? 0))}
    </BodySm>
  );
};

function usePaymentSchema({ isManualReceiptNumber }) {
  const { t } = useTranslation();
  return z
    .object({
      receiptNumber: z.any().optional(),
      manualReceiptNumber: z.string().optional(),
      date: z.coerce.date().optional(),
      party: z.any().optional(),
      totalAmount: z.coerce
        .number({
          invalid_type_error: t("amountMustBeAValidNumber"),
        })
        .gt(0, { message: t("amountIsRequired") }),
      paymentMethod: z
        .string()
        .min(1, { message: t("paymentMethodIsRequired") }),
      note: z
        .string()
        .max(500, { message: t("remarks500Limit") })
        .optional(),

      imageData: z.object({
        images: z.array(z.any()).optional(),
        deletedImagesId: z.array(z.any()).optional(),
      }),
    })
    .refine(
      (val) =>
        val.party !== undefined && val.party !== null && val.party !== "",
      {
        message: t("partyIsRequired"),
        path: ["party"],
      },
    )
    .superRefine((val, ctx) => {
      if (!val.receiptNumber.serialNumber && !isManualReceiptNumber) {
        ctx.addIssue({
          path: ["receiptNumber"],
          code: z.ZodIssueCode.custom,
          message: t("receiptNumberIsRequired"),
        });
      }
    })
    .superRefine((val, ctx) => {
      if (!val.manualReceiptNumber && isManualReceiptNumber) {
        ctx.addIssue({
          path: ["manualReceiptNumber"],
          code: z.ZodIssueCode.custom,
          message: t("receiptNumberIsRequired"),
        });
      }
    });
}

export {
  PAYMENT_TYPE,
  PAYMENT_TYPE_TITLE,
  PAYMENT_TYPE_TRANS_KEY_MAPPING,
  PaymentDialogContent,
  PaymentForm,
};
