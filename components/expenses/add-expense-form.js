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
import { AddExpenseItem } from "./add-expense-item";
import { PaymentSelect } from "../payment-select";
import { useToast } from "@/hooks/use-toast";
import { useBusinessAccounts } from "@/query-mutations/business";
import { formatDate } from "@/utils";
import { useRouter } from "next/router";
import { ExpenseCategoryComboBox } from "../expense-category-combobox";
import { PrefixDialogContent, PrefixForm } from "../sales/payment/prefix-form";
import { IconButton } from "../ui/icon-button";
import { useTransactionDetail } from "@/query-mutations/transactions";
import { useCreateExpense, useUpdateExpense } from "@/query-mutations/expense";

const ExpenseDialogContent = ({ title, children, ...props }) => {
  return (
    <DialogContentBordered className="max-w-[550px]" title={title} {...props}>
      {children}
    </DialogContentBordered>
  );
};

const ExpenseForm = ({
  mode,
  readOnlyMode = false,
  expenseDetail = {},
  showPrefixDialog,
  togglePrefixDialog,
  openCategoryDialog,
  onSaveExpense,
  serialNumber,
  ...props
}) => {
  const router = useRouter();
  const [submitType, setSubmitType] = useState("save");
  const { toast } = useToast();
  const { data: expenseTransactionDetail } = useTransactionDetail(
    expenseDetail?.idx
  );
  let expenseDetailImages = [];
  if (expenseDetail?.image_1) {
    expenseDetailImages.push({
      id: "image_1",
      preview: expenseDetail.image_1,
    });
  } else {
    expenseDetailImages.push(null);
  }
  if (expenseDetail?.image_2) {
    expenseDetailImages.push({
      id: "image_2",
      preview: expenseDetail.image_2,
    });
  } else {
    expenseDetailImages.push(null);
  }
  if (expenseDetail?.image_3) {
    expenseDetailImages.push({
      id: "image_3",
      preview: expenseDetail.image_3,
    });
  } else {
    expenseDetailImages.push(null);
  }
  const form = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      number: serialNumber || "",
      date: expenseDetail?.date || new Date(),
      category: router.query.id || "",
      totalAmount: Number(expenseDetail?.total_amount) || "",
      paymentMethod: expenseDetail?.from_account || "",
      note: expenseDetail?.note || "",
      expenseItems: [],
      expenseImages: expenseDetailImages,
    },
  });
  useEffect(() => {
    if (expenseTransactionDetail?.details) {
      form.setValue(
        "expenseItems",
        expenseTransactionDetail?.details?.meta.income_expense_title_breakdown
      );
    }
  }, [expenseTransactionDetail]);

  const onSuccess = () => {
    if (submitType == "save") {
      onSaveExpense();
    } else {
      form.reset();
    }
    toast({
      intent: "successOutline",
      title:
        mode == "Add"
          ? "Expense Added successfully"
          : "Expense Updated successfully",
    });
  };
  const onError = (error) => {
    toast({
      intent: "destructiveOutline",
      title:
        error?.response?.data?.detail?.name[0] ||
        error?.response?.data?.detail ||
        "Something Went Wrong",
    });
  };

  const createExpenseMutation = useCreateExpense({
    onSuccess,
    onError,
  });
  const updateExpenseMutation = useUpdateExpense(expenseDetail?.idx, {
    onSuccess,
    onError,
  });
  const { data: businessAccounts } = useBusinessAccounts();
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
    formData.append("type", "expense");
    formData.append("category", data.category);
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
    }
    if (mode == "Edit") {
      updateExpenseMutation.mutate(formData);
    } else {
      createExpenseMutation.mutate(formData);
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
                                iconEnd={<ChevronRight />}
                                readOnly={mode !== "Add"}
                                type="button"
                              >
                                {field.value?.replace("/", "")}
                              </ButtonAsInput>
                            </DialogTrigger>
                            <PrefixDialogContent
                              title={"Change Expense Number"}
                              leadingNode={
                                <IconButton
                                  intent="ghost"
                                  label={`Back to Expense`}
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
                          <Input readOnly={readOnlyMode} {...field} />
                        )}
                      </FormControl>
                      <div className="flex items-center justify-between">
                        <FormLabel>Expense No.</FormLabel>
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
                                    ? "Change Expense Number"
                                    : "Expense Number"
                                }
                                leadingNode={
                                  <IconButton
                                    intent="ghost"
                                    label={`Back to Expense`}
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
                    <FormLabel>Expense Category</FormLabel>
                    <ExpenseCategoryComboBox {...field} />
                  </FormItem>
                )}
              />
              <div className="w-full border border-soft" />
              <AddExpenseItem
                control={form.control}
                setValue={form.setValue}
                clearErrors={form.clearErrors}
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
                        <InputwithIcons
                          readOnly={
                            form.control._formValues.expenseItems.length > 0
                          }
                          startIcon="Rs."
                          type="number"
                          value={field.value}
                          onChange={field.onChange}
                          placeholder="Enter total amount"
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
                      <FormLabel>Payment Methods</FormLabel>
                      <PaymentSelect
                        paymentMethods={businessAccounts}
                        value={field.value}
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
                        onChange={field.onChange}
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
                  submitType == "save-and-add" &&
                  createExpenseMutation?.isPending
                }
                onClick={() => {
                  setSubmitType("save-and-add");
                }}
                type="submit"
                intent="outline"
              >
                Save & Add New
              </ButtonWithLoader>
            )}
            <ButtonWithLoader
              disabledAndLoading={
                submitType == "save" &&
                (createExpenseMutation?.isPending ||
                  updateExpenseMutation.isPending)
              }
              onClick={() => {
                setSubmitType("save");
              }}
              intent="primary"
              type="submit"
            >
              {mode == "Add" ? "Save Expense" : "Update Expense"}
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const expenseSchema = z.object({
  number: z.string().min(1, { message: "Expense No is required" }),
  date: z.coerce.date(),
  category: z.string().min(1, { message: "Expense category is required" }),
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
});

export { ExpenseDialogContent, ExpenseForm };
