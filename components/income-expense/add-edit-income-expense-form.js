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
import React, { Fragment, useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import {
  Button,
  ButtonAsInput,
  ButtonWithLoader,
} from "@/components/ui/button";
import {
  Dialog,
  DialogBack,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ChevronLeft,
  ChevronRight,
  FilledEditIcon,
  FilledTrashIcon,
} from "@/components/icons";
import { MultiImageUpload } from "../multi-image-upload";
import { AddEditIncomeExpenseItem } from "./add-edit-income-expense-item";
import { PaymentSelect } from "../payment-select";
import { useToast } from "@/hooks/use-toast";
import { incrementSerialNumber } from "@/utils";
import { PrefixDialogContent, PrefixForm } from "../sales/payment/prefix-form";
import { IconButton } from "../ui/icon-button";
import { useTransactionDetail } from "@/query-mutations/transactions";
import { useCreateOrUpdateIncomeExpense } from "@/query-mutations/income-expense";
import { IncomeExpenseCategorySelect } from "../income-expense-category-select";
import { formatISO } from "date-fns";
import { DeleteIncomeExpenseItem } from "./income-expense-transactions";
import { AlertDialog } from "../ui/alert-dialog";
import { AlertDialogTrigger } from "@radix-ui/react-alert-dialog";

const IncomeExpenseDialogContent = ({ title, children, ...props }) => {
  return (
    <DialogContentBordered className="max-w-[550px]" title={title} {...props}>
      {children}
    </DialogContentBordered>
  );
};

const IncomeExpenseForm = ({
  mode,
  type = "expense",
  isDisableSaveAndAddnew,
  readOnlyMode = false,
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
  ...props
}) => {
  const [disableField, setDisableField] = useState(initialDisableField);
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [serialNumber, setSerialNumber] = useState(prevSerialNumber);
  const { toast } = useToast();

  const { data: expenseTransactionDetail } = useTransactionDetail(
    expenseDetail?.idx,
    { enabled: expenseDetail?.idx ? true : false }
  );

  const imagesFieldName = ["image_1", "image_2", "image_3"];
  const expenseDetailImages = imagesFieldName.map((fieldName) =>
    expenseDetail?.[fieldName]
      ? {
          id: fieldName,
          preview: expenseDetail?.[fieldName],
        }
      : null
  );

  const typeTitle = type === "income" ? "Income" : "Expense";

  const expenseSchema = z
    .object({
      number: z.string().min(1, { message: `${typeTitle} No is required` }),
      date: z.coerce.date(),
      category: z.any().optional(),
      totalAmount: z.coerce
        .number()
        .gt(0, { message: "Total amount is required" }),
      paymentMethod: z.string().min(1, { message: "Method is required" }),
      expenseItems: z.array(
        z.object({
          name: z.string().optional(),
          quantity: z.coerce.number().optional(),
          rate: z.coerce.number().optional(),
        })
      ),
      note: z.string().optional(),
      expenseImages: z.array(z.any()).optional(),
    })
    .refine((val) => val?.category?.idx, {
      message: `${typeTitle} category is required`,
      path: ["category"],
    });

  const form = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      number: serialNumber || "",
      date: expenseDetail?.date ? new Date(expenseDetail?.date) : new Date(),
      category: category || "",
      totalAmount: Number(expenseDetail?.total_amount) || "",
      paymentMethod: expenseDetail?.from_account || paymentMethods[0]?.idx,
      note: expenseDetail?.note || "",
      expenseItems: [],
      expenseImages: expenseDetailImages,
    },
  });
  useEffect(() => {
    if (
      expenseTransactionDetail?.details?.meta.hasOwnProperty(
        "income_expense_title_breakdown"
      )
    ) {
      form.setValue(
        "expenseItems",
        expenseTransactionDetail?.details?.meta.income_expense_title_breakdown
      );
    }
    if (prevSerialNumber) {
      setSerialNumber(incrementSerialNumber(prevSerialNumber));
    }
    mode === "Add" && serialNumber
      ? form.setValue("number", serialNumber)
      : form.setValue("number", expenseDetail?.number);
  }, [
    expenseTransactionDetail,
    form,
    prevSerialNumber,
    serialNumber,
    expenseDetail?.number,
    mode,
    type,
  ]);

  const createOrUpdateExpenseMutation = useCreateOrUpdateIncomeExpense(
    expenseDetail?.idx,
    {
      mode,
      onSuccess: (data) => {
        if (saveAndAddNewMode) {
          setSaveAndAddNewMode(false);
          setSerialNumber(incrementSerialNumber(data.number));
        } else {
          onSaveExpense();
        }
        const resetValues = {
          number: serialNumber,
          date: new Date(),
          category: "",
          totalAmount: "",
          paymentMethod: paymentMethods[0]?.idx,
          note: "",
          expenseItems: form.watch("expenseItems").length
            ? [{ name: "", quantity: "", rate: "" }]
            : [],
          expenseImages: [null, null, null],
        };
        form.reset(resetValues);
        toast({
          intent: "successOutline",
          title: `${typeTitle} ${
            mode === "Edit" ? "updated" : "added"
          } successfully`,
        });
      },
      onError: (error) => {
        toast({
          intent: "destructiveOutline",
          title:
            error?.response?.data?.detail?.number[0] ||
            error?.response?.data?.detail ||
            "Something Went Wrong",
        });
      },
    }
  );
  function onSubmit(data) {
    let expenseItemsError = false;
    data.expenseItems.forEach((element) => {
      if (!element.name || !Number(element.quantity)) {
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
    let formData = new FormData();
    formData.append("number", data.number);
    formData.append("date", formatISO(new Date(data.date)));
    formData.append("type", type);
    formData.append("category", data.category.idx);
    formData.append("total_amount", data.totalAmount);
    formData.append("note", data.note);
    formData.append("from_account", data.paymentMethod);
    data.expenseImages.forEach((image, i) => {
      if (mode == "Add") {
        image?.type && formData.append(`image_${i + 1}`, image);
      } else {
        if (!image) {
          formData.append(`image_${i + 1}`, "");
        } else {
          image?.type && formData.append(`image_${i + 1}`, image);
        }
      }
    });

    if (data.expenseItems.length) {
      formData.append(
        "meta",
        JSON.stringify({
          income_expense_title_breakdown: [...data.expenseItems],
        })
      );
    } else {
      formData.append("meta", "{}");
    }
    createOrUpdateExpenseMutation.mutate(formData);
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
                  name="number"
                  render={({ field }) => (
                    <FormItem className="flex-col-reverse justify-end">
                      <FormMessage />
                      <FormControl>
                        {mode !== "Add" ||
                        field.value?.split("-")?.length > 1 ? (
                          <Dialog
                            open={showPrefixDialog}
                            onOpenChange={togglePrefixDialog}
                          >
                            <DialogTrigger asChild>
                              <ButtonAsInput
                                intent="ghost"
                                disabled={mode !== "Add" || disableField}
                                iconEnd={<ChevronRight />}
                                type="button"
                                displayValue={field.value}
                                containerClassname="truncate"
                              >
                                {field.value}
                              </ButtonAsInput>
                            </DialogTrigger>
                            <PrefixDialogContent
                              title={`Change Prefix`}
                              leadingNode={
                                <DialogBack onClick={togglePrefixDialog} />
                              }
                            >
                              <PrefixForm
                                value={field.value}
                                onClose={togglePrefixDialog}
                                onChange={(value) => field.onChange(value)}
                              />
                            </PrefixDialogContent>
                          </Dialog>
                        ) : (
                          <Input
                            intent="transparent"
                            type="number"
                            placeholder={`Enter ${type} number`}
                            disabled={disableField}
                            {...field}
                          />
                        )}
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>{typeTitle} No.</FormLabel>

                        {!disableField &&
                          mode === "Add" &&
                          field?.value?.split("-")?.length < 2 && (
                            <Dialog
                              open={showPrefixDialog}
                              onOpenChange={togglePrefixDialog}
                            >
                              <DialogTrigger asChild>
                                <Button
                                  intent="plain"
                                  className="py-0 h-auto"
                                  size="2"
                                >
                                  Add Prefix
                                </Button>
                              </DialogTrigger>
                              <PrefixDialogContent
                                title={
                                  field.value?.split("-")?.length > 1
                                    ? `Change Prefix`
                                    : `Add Prefix`
                                }
                                leadingNode={
                                  <DialogBack onClick={togglePrefixDialog} />
                                }
                              >
                                <PrefixForm
                                  value={field.value}
                                  onClose={togglePrefixDialog}
                                  onChange={(value) => field.onChange(value)}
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
                      <FormLabel id="fieldTypeDesc">Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          disabled={disableField}
                          date={field.value}
                          setDate={field.onChange}
                          {...field}
                        />
                      </FormControl>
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
                      type={type}
                      placeholder="Search for category"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="w-full border border-soft" />
              <AddEditIncomeExpenseItem
                disabled={disableField}
                expenseItems={form.watch("expenseItems")}
                control={form.control}
                setValue={form.setValue}
                clearErrors={form.clearErrors}
                type={type}
              />
              <div className="w-full border border-soft" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Amount</FormLabel>
                      <FormControl>
                        <PositiveDecimalInput
                          disabled={disableField}
                          readOnly={form.watch("expenseItems").length > 0}
                          intent="transparent"
                          startIcon="Rs."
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
                        maxLength="2000"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="expenseImages"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <MultiImageUpload
                      disabled={disableField}
                      imageCount={3}
                      value={value}
                      onChange={onChange}
                    />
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
                    afterSuccess={() => {
                      console.log("after success invokedddd!!");
                    }}
                  />
                </AlertDialog>
              </Fragment>
            ) : (
              <Fragment>
                {mode == "Add" && !isDisableSaveAndAddnew && (
                  <ButtonWithLoader
                    disabledAndLoading={
                      saveAndAddNewMode &&
                      createOrUpdateExpenseMutation?.isPending
                    }
                    onClick={() => {
                      setSaveAndAddNewMode(true);
                    }}
                    type="submit"
                    intent="outline"
                  >
                    Save & Add New
                  </ButtonWithLoader>
                )}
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
                  {mode == "Add" ? `Save ${typeTitle}` : `Update ${typeTitle}`}
                </ButtonWithLoader>
              </Fragment>
            )}
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

export { IncomeExpenseDialogContent, IncomeExpenseForm };
