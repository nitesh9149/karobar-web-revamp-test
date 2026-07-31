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
import React, { Fragment, useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { FilledEditIcon, FilledTrashIcon } from "@/components/icons";
import { AddEditIncomeExpenseItem } from "./add-edit-income-expense-item";
import { useToast } from "@/hooks/use-toast";
import {
  extractImageFiles,
  extractSerialNumber,
  getHiddenInvoiceNumber,
  getIsHiddenInvoiceNumber,
  isCurrentBusinessArchived,
  isGreaterThanGivenDigits,
} from "@/utils";
import { useCreateOrUpdateIncomeExpense } from "@/features/income-expense/queries-mutations";
import { formatISO } from "date-fns";
import { DeleteIncomeExpenseItem } from "./income-expense-transactions";
import { AlertDialog } from "@/components/ui/alert-dialog";
import { AlertDialogTrigger } from "@radix-ui/react-alert-dialog";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/features/transaction/queries-mutations";
import { MultiImageUploadWithDeletedImagesId } from "@/components/multi-image-upload";
import { PaymentSelect } from "@/components/payment-select";
import { IncomeExpenseCategorySelect } from "@/components/income-expense-category-select";
import { PrefixAndSerialInput } from "@/components/prefix-and-serial-input";
import {
  FormInputSkeleton,
  FormSkeletonWrapper,
  ImageUploadSkeleton,
  SkeletonSeparator,
} from "@/components/sales/transactions-form-skeletons";
import { Slot } from "@radix-ui/react-slot";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import {
  useIsTransactionDateLocked,
  useStaffPermissionCheck,
} from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { Textarea } from "@/components/ui/text-area";
import { MultiUserEntriesSection } from "@/components/sales/multi-user-entries-section";

const INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING = {
  income: "income",
  expense: "expense",
};

const IncomeExpenseDialogContent = ({
  title,
  type,
  hidden,
  editMode = false,
  isSerialLoading,
  children,
  ...props
}) => {
  const { t } = useTranslation();
  const [hide, setHide] = useState(false);
  const { data: serialNumbers, isLoading } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: type,
    data: serialNumbers,
  });

  function onImagePreview(value) {
    setHide(value);
  }

  const translatedTitle = t(editMode ? "editFill" : "addFill", {
    text: t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]),
  });

  return (
    <DialogContentBordered
      hidden={hidden || hide}
      className="max-w-[600px]"
      title={title || translatedTitle}
      onEscapeKeyDown={(event) => {
        if (hide) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      {isSerialLoading || isLoading ? (
        <IncomeExpenseFormSkeleton />
      ) : (
        <Slot
          type={type}
          editMode={editMode}
          prevSerialNumber={prevSerialNumber}
          onImagePreview={onImagePreview}
        >
          {children}
        </Slot>
      )}
    </DialogContentBordered>
  );
};

const IncomeExpenseForm = ({
  editMode = false,
  type = "expense",
  isSerialLoading,
  isDisableSaveAndAddnew,
  expenseDetail = { image_1: null, image_2: null, image_3: null },
  prevSerialNumber,
  category,
  paymentMethods = [],
  showPrefixDialog,
  togglePrefixDialog,
  openCategoryDialog,
  onCategoryDialogOpen,
  deleteConfirmationDialogOpen,
  setDeleteConfirmationDialogOpen,
  onSaveExpense,
  initialDisableField,
  onImagePreview,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [disableField, setDisableField] = useState(initialDisableField);
  const [isManualNumber, setIsManualNumber] = useState(
    expenseDetail?.manual_number ? true : false,
  );
  const userCountry = useUserCountry();

  const {
    data: expenseTransactionDetail,
    isLoading,
    isFetching,
  } = useTransactionDetail(expenseDetail?.idx, {
    enabled: expenseDetail?.idx ? true : false,
  });

  const typeTitle = t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]);
  const incomeExpenseSchema = useIncomeExpenseSchema({ type, isManualNumber });

  const isInitalManualNumber = editMode
    ? getIsHiddenInvoiceNumber(expenseDetail?.number)
    : false;

  const defaultNumber =
    editMode && !isInitalManualNumber
      ? extractSerialNumber(expenseDetail?.number, false)
      : prevSerialNumber;

  const form = useForm({
    resolver: zodResolver(incomeExpenseSchema),
    defaultValues: {
      number: defaultNumber,
      manualNumber: expenseDetail?.manual_number || "",
      date: expenseDetail?.date ? new Date(expenseDetail?.date) : new Date(),
      category: category || "",
      totalAmount: Number(expenseTransactionDetail?.total_amount) || "",
      paymentMethod: expenseDetail?.from_account || paymentMethods[0]?.idx,
      note: expenseDetail?.note || "",
      expenseItems: [],
      imageData: {
        images: expenseDetail?.images ?? [],
        deletedImagesId: [],
      },
    },
  });
  const { setValue } = form;

  useEffect(() => {
    if (
      expenseTransactionDetail?.details?.meta.hasOwnProperty(
        "income_expense_title_breakdown",
      )
    ) {
      setValue(
        "expenseItems",
        expenseTransactionDetail?.details?.meta.income_expense_title_breakdown,
      );
    } else {
      setValue("expenseItems", []);
      setValue(
        "totalAmount",
        Number(expenseTransactionDetail?.total_amount) || "",
      );
    }
  }, [expenseTransactionDetail, setValue]);

  const createOrUpdateExpenseMutation = useCreateOrUpdateIncomeExpense(
    expenseDetail?.idx,
    {
      editMode,
      onSuccess: (data) => {
        if (!editMode) {
          mixpanel.trackCreateTransaction({
            type: data.type,
            note: data.note,
            mode: data.from_account,
            category: data.category,
            amount: Number(data.total_amount),
            saveAndAddNew: saveAndAddNewMode,
          });
        }

        if (saveAndAddNewMode) {
          setSaveAndAddNewMode(false);
        } else {
          onSaveExpense();
        }

        const messageTransKey = `${type}${editMode ? "Updated" : "Added"}Successfully`;

        toast({
          intent: "successOutline",
          title: t(messageTransKey),
        });
      },
      onError: ({ response }) => {
        const errorObj = response?.data?.detail;
        toast({
          intent: "destructiveOutline",
          title:
            errorObj["total_amount"][0] || errorObj || t("somethingWentWrong"),
        });
      },
    },
  );

  function onSubmit(data) {
    let expenseItemsError = false;
    data.expenseItems.forEach((element) => {
      if (!element.name || !Number(element.quantity) || !Number(element.rate)) {
        expenseItemsError = true;
      }
    });
    if (expenseItemsError) {
      toast({
        intent: "destructiveOutline",
        title: t("pleaseFillExpenseItemDetails"),
      });
      return;
    }

    if (!data.totalAmount) {
      return form.setError(
        "totalAmount",
        {
          type: "custom",
          message: t("totalAmountIsRequired"),
        },
        { shouldFocus: true },
      );
    }
    const concatenatedSerialNumber =
      data.number.prefix === "None"
        ? data.number.serialNumber
        : `${data.number.prefix}-${data.number.serialNumber}`;

    const {
      imageData: { images, deletedImagesId },
    } = data;

    const formData = new FormData();

    formData.append(
      "number",
      isManualNumber ? getHiddenInvoiceNumber() : concatenatedSerialNumber,
    );

    formData.append("manual_number", data.manualNumber);
    formData.append("date", formatISO(new Date(data.date)));
    formData.append("type", type);
    formData.append("category", data.category.idx);
    formData.append("total_amount", data.totalAmount);
    formData.append("note", data.note);
    formData.append("from_account", data.paymentMethod);

    const onlyImageFiles = extractImageFiles(images);

    for (const image of onlyImageFiles) {
      formData.append("images", image);
    }

    if (deletedImagesId.length > 0) {
      deletedImagesId.forEach((deletedImageId) => {
        formData.append("deleted_images", deletedImageId);
      });
    }

    if (data.expenseItems.length) {
      formData.append(
        "meta",
        JSON.stringify({
          income_expense_title_breakdown: [...data.expenseItems],
        }),
      );
    } else {
      formData.append("meta", "{}");
    }

    if (isGreaterThanGivenDigits(data.totalAmount)) {
      toast({
        intent: "destructiveOutline",
        title: t("totalAmountMustBeLessThanDigitsFill", {
          digits: userCountry.amountLength,
        }),
      });
      return;
    }

    createOrUpdateExpenseMutation.mutate(formData);
  }

  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  const isPermissionDeleteIncomeExpense = useStaffPermissionCheck(
    "delete_income_expense",
  );

  const isTransactionDateLocked = useIsTransactionDateLocked();

  return (
    <>
      {(isLoading || isFetching) && editMode ? (
        <IncomeExpenseFormSkeleton />
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
            <DialogContentBorderedScrollableArea>
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="manualNumber"
                    render={({ field }) => (
                      <FormItem className={!isManualNumber ? "hidden" : ""}>
                        <div className="flex items-center justify-between">
                          <FormLabel>{t(`${type}No`)}.</FormLabel>
                          {!disableField && (
                            <Button
                              size="2"
                              intent="plain"
                              className="p-0 h-auto"
                              onClick={() => {
                                setIsManualNumber(false);
                                form.setValue("manualNumber", "");
                                form.setValue("number", defaultNumber);
                              }}
                            >
                              {t("autoGenerate")}
                            </Button>
                          )}
                        </div>
                        <FormControl>
                          <Input
                            maxLength="25"
                            disabled={disableField}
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
                    name="number"
                    render={({ field }) => (
                      <FormItem className={isManualNumber ? "hidden" : ""}>
                        <div className="flex items-center justify-between">
                          <FormLabel>{t(`${type}No`)}.</FormLabel>
                          {!disableField && (
                            <Button
                              size="2"
                              intent="plain"
                              className="p-0 h-auto"
                              onClick={() => {
                                setIsManualNumber(true);
                                form.clearErrors("number");
                              }}
                            >
                              {t("manual")}
                            </Button>
                          )}
                        </div>

                        <FormControl>
                          <PrefixAndSerialInput
                            {...field}
                            type={type}
                            disabled={disableField}
                            showSelect={false}
                          />
                        </FormControl>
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
                          {...field}
                          notPermittedToUse={isTransactionDateLocked}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t(`${type}Category`)}</FormLabel>
                      <IncomeExpenseCategorySelect
                        {...field}
                        type={type}
                        disabled={disableField}
                        autoFocus={!editMode}
                        placeholder="searchForCategory"
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <AddEditIncomeExpenseItem
                  form={form}
                  type={type}
                  editMode={editMode}
                  disabled={disableField}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="totalAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("totalAmount")}</FormLabel>
                        <FormControl>
                          <InputWithCurrencyPrefix
                            disabled={disableField}
                            readOnly={form.watch("expenseItems")?.length > 0}
                            intent="transparent"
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
                        <FormLabel>{t("paymentMethod")}</FormLabel>
                        <PaymentSelect
                          disabled={disableField}
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                          options={paymentMethods}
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
                          placeholder={`${t("enterRemarks")}...`}
                          className="scrollbar-none"
                          intent="transparent"
                          disabled={disableField}
                          value={field.value}
                          onChange={field.onChange}
                          maxLength="500"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="imageData"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <MultiImageUploadWithDeletedImagesId
                        disabled={disableField}
                        imageCount={3}
                        value={value}
                        onChange={onChange}
                        onOpen={() => {
                          onImagePreview(true);
                        }}
                        onClose={() => {
                          onImagePreview(false);
                        }}
                      />
                    </FormItem>
                  )}
                />
                {editMode && (
                  <MultiUserEntriesSection
                    userActions={expenseTransactionDetail?.user_actions}
                  />
                )}
              </div>
            </DialogContentBorderedScrollableArea>
            {!isCurrentBusinessArchived() && (
              <DialogFooterBordered>
                {disableField ? (
                  <Fragment>
                    {isPermissionEditIncomeExpense && (
                      <Button
                        iconStart={FilledEditIcon}
                        onClick={() => setDisableField(false)}
                      >
                        {t("editDetails")}
                      </Button>
                    )}
                    {isPermissionDeleteIncomeExpense && (
                      <AlertDialog
                        open={deleteConfirmationDialogOpen}
                        onOpenChange={setDeleteConfirmationDialogOpen}
                      >
                        <AlertDialogTrigger asChild>
                          <Button
                            className="-order-last"
                            intent="outline"
                            iconStart={FilledTrashIcon}
                          >
                            {t("delete")}
                          </Button>
                        </AlertDialogTrigger>
                        <DeleteIncomeExpenseItem
                          type={type}
                          expenseIdx={expenseDetail?.idx}
                          afterSuccess={() => onSaveExpense()}
                        />
                      </AlertDialog>
                    )}
                  </Fragment>
                ) : (
                  <Fragment>
                    {(isPermissionEditIncomeExpense || !editMode) && (
                      <ButtonWithLoader
                        disabledAndLoading={
                          !saveAndAddNewMode &&
                          createOrUpdateExpenseMutation?.isPending
                        }
                        onClick={() => {
                          setSaveAndAddNewMode(false);
                        }}
                        intent="primary"
                        type="submit"
                      >
                        {t(editMode ? "updateFill" : "saveFill", {
                          text: typeTitle,
                        })}
                      </ButtonWithLoader>
                    )}
                    {!editMode && !isDisableSaveAndAddnew && (
                      <ButtonWithLoader
                        disabledAndLoading={
                          saveAndAddNewMode &&
                          createOrUpdateExpenseMutation?.isPending
                        }
                        onClick={() => {
                          setSaveAndAddNewMode(true);
                        }}
                        className="-order-1"
                        type="submit"
                        intent="outline"
                      >
                        {t("saveAndNew")}
                      </ButtonWithLoader>
                    )}
                  </Fragment>
                )}
              </DialogFooterBordered>
            )}
          </form>
        </Form>
      )}
    </>
  );
};

export const IncomeExpenseFormSkeleton = () => {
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

function useIncomeExpenseSchema({ type, isManualNumber }) {
  const { t } = useTranslation();
  return z
    .object({
      number: z
        .object({
          prefix: z.string().optional(),
          serialNumber: z.coerce.number().optional(),
        })
        .optional(),
      manualNumber: z.string().optional(),
      date: z.coerce.date(),
      category: z.any().optional(),
      totalAmount: z.coerce.number().optional(),
      paymentMethod: z
        .string()
        .min(1, { message: t("paymentMethodIsRequired") }),
      expenseItems: z.array(
        z.object({
          name: z.string().optional(),
          quantity: z.coerce.number().optional(),
          rate: z.coerce.number().optional(),
        }),
      ),
      note: z.string().optional(),
      imageData: z.object({
        images: z.array(z.any()).optional(),
        deletedImagesId: z.array(z.any()).optional(),
      }),
    })
    .refine((val) => val?.category?.idx, {
      message: t(`${type}CategoryIsRequired`),
      path: ["category"],
    })
    .superRefine((val, ctx) => {
      if (!val.number?.serialNumber && !isManualNumber) {
        ctx.addIssue({
          path: ["number"],
          code: z.ZodIssueCode.custom,
          message: t(`${type}NoIsRequired`),
        });
      }
    })
    .superRefine((val, ctx) => {
      if (!val.manualNumber && isManualNumber) {
        ctx.addIssue({
          path: ["manualNumber"],
          code: z.ZodIssueCode.custom,
          message: t(`${type}NoIsRequired`),
        });
      }
    });
}

export {
  IncomeExpenseForm,
  IncomeExpenseDialogContent,
  INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING,
};
