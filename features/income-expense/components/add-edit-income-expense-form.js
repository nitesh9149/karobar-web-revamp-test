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
  isGreaterThan8Digits,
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
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

const INCOME_EXPENSE_TYPE_TITLE_MAPPING = {
  income: "Income",
  expense: "Expense",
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
  const [hide, setHide] = useState(false);
  const { data: serialNumbers, isLoading } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    type: type,
    data: serialNumbers,
  });

  function onImagePreview(value) {
    setHide(value);
  }

  return (
    <DialogContentBordered
      className="max-w-[600px]"
      hidden={hidden || hide}
      title={
        title ||
        `${editMode ? "Edit" : "Add"} ${
          INCOME_EXPENSE_TYPE_TITLE_MAPPING[type]
        }`
      }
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
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [disableField, setDisableField] = useState(initialDisableField);
  const [isManualNumber, setIsManualNumber] = useState(
    expenseDetail?.manual_number ? true : false,
  );
  const {
    data: expenseTransactionDetail,
    isLoading,
    isFetching,
  } = useTransactionDetail(expenseDetail?.idx, {
    enabled: expenseDetail?.idx ? true : false,
  });

  const typeTitle = type === "income" ? "Income" : "Expense";

  const expenseSchema = z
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
      paymentMethod: z.string().min(1, { message: "Method is required" }),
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
      message: `${typeTitle} category is required`,
      path: ["category"],
    })
    .superRefine((val, ctx) => {
      if (!val.number?.serialNumber && !isManualNumber) {
        ctx.addIssue({
          path: ["number"],
          code: z.ZodIssueCode.custom,
          message: `${typeTitle} No is required`,
        });
      }
    })
    .superRefine((val, ctx) => {
      if (!val.manualNumber?.trim() && isManualNumber) {
        ctx.addIssue({
          path: ["manualNumber"],
          code: z.ZodIssueCode.custom,
          message: `${typeTitle} No is required`,
        });
      }
    });

  const isInitalManualNumber = editMode
    ? getIsHiddenInvoiceNumber(expenseDetail?.number)
    : false;

  const defaultNumber =
    editMode && !isInitalManualNumber
      ? extractSerialNumber(expenseDetail?.number, false)
      : prevSerialNumber;

  const form = useForm({
    resolver: zodResolver(expenseSchema),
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

        toast({
          intent: "successOutline",
          title: `${typeTitle} ${editMode ? "updated" : "added"} successfully`,
        });
      },
      onError: ({ response }) => {
        const errorObj = response?.data?.detail;
        toast({
          intent: "destructiveOutline",
          title:
            errorObj["total_amount"][0] || errorObj || "Something Went Wrong",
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
        title: "Please fill expense item details",
      });
      return;
    }
    if (!data.totalAmount) {
      return form.setError(
        "totalAmount",
        {
          type: "custom",
          message: "Total Amount is required",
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

    if (isGreaterThan8Digits(data.totalAmount)) {
      toast({
        intent: "destructiveOutline",
        title: "Total Amount must be less than 8 digits.",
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
                          <FormLabel>{typeTitle} No.</FormLabel>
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
                              Auto-Generate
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
                          <FormLabel>{typeTitle} No.</FormLabel>
                          {!disableField && (
                            <Button
                              onClick={() => {
                                setIsManualNumber(true);
                                form.clearErrors("number");
                              }}
                              intent="plain"
                              size="2"
                              className="p-0 h-auto"
                            >
                              Manual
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
                        <FormLabel>Date</FormLabel>
                        <DatePicker
                          disabled={disableField}
                          date={field.value}
                          setDate={field.onChange}
                          {...field}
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
                      <FormLabel>{typeTitle} Category</FormLabel>
                      <IncomeExpenseCategorySelect
                        {...field}
                        disabled={disableField}
                        autoFocus={!editMode}
                        type={type}
                        placeholder="Search for category"
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <AddEditIncomeExpenseItem
                  disabled={disableField}
                  editMode={editMode}
                  form={form}
                  type={type}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="totalAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Amount</FormLabel>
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
                        <FormLabel>Payment Method</FormLabel>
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
                      <FormLabel>Remarks</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter remarks here..."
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
                        Edit Details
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
                            Delete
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
                        {!editMode
                          ? `Save ${typeTitle}`
                          : `Update ${typeTitle}`}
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
                        Save & Add New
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

export {
  IncomeExpenseDialogContent,
  IncomeExpenseForm,
  INCOME_EXPENSE_TYPE_TITLE_MAPPING,
};
