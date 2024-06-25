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
import React, { useEffect, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import {
  Button,
  ButtonAsInput,
  ButtonWithLoader,
} from "@/components/ui/button";
import {
  Dialog,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { MultiImageUpload } from "../multi-image-upload";
import { AddEditIncomeExpenseItem } from "./add-edit-income-expense-item";
import { PaymentSelect } from "../payment-select";
import { useToast } from "@/hooks/use-toast";
import { formatDate, incrementSerialNumber } from "@/utils";
import { useRouter } from "next/router";
import { IncomeExpenseCategoryComboBox } from "../expense-category-combobox";
import { PrefixDialogContent, PrefixForm } from "../sales/payment/prefix-form";
import { IconButton } from "../ui/icon-button";
import {
  useSerialNumbers,
  useTransactionDetail,
} from "@/query-mutations/transactions";
import { useCreateOrUpdateIncomeExpense } from "@/query-mutations/income-expense";
import { IncomeExpenseCategorySelect } from "../income-expense-category-select";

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
  readOnlyMode = false,
  expenseDetail = { image_1: null, image_2: null, image_3: null },
  category,
  paymentMethods,
  showPrefixDialog,
  togglePrefixDialog,
  openCategoryDialog,
  onCategoryDialogOpen,
  onSaveExpense,
  ...props
}) => {
  const router = useRouter();
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [serialNumber, setSerialNumber] = useState();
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
  const { data } = useSerialNumbers();
  const prevSerialNumber = data?.[type];

  const typeTitle = type === "income" ? "Income" : "Expense";
  const expenseSchema = z
    .object({
      number: z.string().min(1, { message: `${typeTitle} No is required` }),
      date: z.coerce.date(),
      category: z.any().optional(),
      totalAmount: z.coerce
        .number()
        .min(1, { message: "Total amount is required" }),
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
      date: expenseDetail?.date || new Date(),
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
    setSerialNumber(incrementSerialNumber(prevSerialNumber));
    mode === "Add"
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
        form.reset();
        if (saveAndAddNewMode) {
          setSaveAndAddNewMode(false);
          setSerialNumber(incrementSerialNumber(data.number));
        } else {
          onSaveExpense();
        }
        toast({
          intent: "successOutline",
          title:
            mode == "Add"
              ? `${typeTitle} Added successfully`
              : `${typeTitle} Updated successfully`,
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
    formData.append(
      "date",
      formatDate(new Date(data.date), "yyyy-MM-dd h:mm:ss")
    );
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
                        field.value?.split("/")?.length > 1 ? (
                          <Dialog
                            open={showPrefixDialog}
                            onOpenChange={togglePrefixDialog}
                          >
                            <DialogTrigger asChild>
                              <ButtonAsInput
                                intent="ghost"
                                iconEnd={<ChevronRight />}
                                readOnly={mode !== "Add"}
                                type="button"
                                containerClassname="truncate"
                              >
                                {field.value?.replace("/", "")}
                              </ButtonAsInput>
                            </DialogTrigger>
                            <PrefixDialogContent
                              title={`Change Prefix`}
                              leadingNode={
                                <IconButton
                                  intent="ghost"
                                  label={`Back to ${typeTitle}`}
                                  onClick={togglePrefixDialog}
                                >
                                  <ChevronLeft />
                                </IconButton>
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
                            placeholder={`Enter ${type} number`}
                            readOnly={readOnlyMode}
                            {...field}
                          />
                        )}
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>{typeTitle} No.</FormLabel>
                        {!readOnlyMode &&
                          mode === "Add" &&
                          field?.value?.split("/")?.length < 2 && (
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
                                  field.value?.split("/")?.length > 1
                                    ? `Change Prefix`
                                    : `Add Prefix`
                                }
                                leadingNode={
                                  <IconButton
                                    intent="ghost"
                                    label={`Back to ${typeTitle}`}
                                    onClick={togglePrefixDialog}
                                  >
                                    <ChevronLeft />
                                  </IconButton>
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
                      type={type}
                      placeholder="Search for category"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="w-full border border-soft" />
              <AddEditIncomeExpenseItem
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
            {mode == "Add" && (
              <ButtonWithLoader
                disabledAndLoading={
                  saveAndAddNewMode && createOrUpdateExpenseMutation?.isPending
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
                !saveAndAddNewMode && createOrUpdateExpenseMutation?.isPending
              }
              onClick={() => {
                setSaveAndAddNewMode(false);
              }}
              intent="primary"
              type="submit"
            >
              {mode == "Add" ? `Save ${typeTitle}` : `Update ${typeTitle}`}
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

export { IncomeExpenseDialogContent, IncomeExpenseForm };
