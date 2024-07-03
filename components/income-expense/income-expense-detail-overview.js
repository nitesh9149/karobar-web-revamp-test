import React, { Fragment, useState } from "react";
import { NextSeo } from "next-seo";
import { useRouter } from "next/router";
import Error from "next/error";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/utils";
import { useToast } from "@/hooks/use-toast";
import {
  AddEditCategoryForm,
  CategoryDialogContent,
} from "@/components/income-expense/add-edit-income-expense-category-form";
import {
  useDeleteIncomeExpenseCategory,
  useIncomeExpenseCategoriesDetail,
} from "@/query-mutations/income-expense";
import { AddEditIncomeExpenseDialog } from "@/components/income-expense/add-edit-income-expense-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { usePaymentAccounts } from "@/query-mutations/payment";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useSerialNumbers } from "@/query-mutations/transactions";
function IncomeExpenseDetailOverview({ type = "expense" }) {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();
  const router = useRouter();
  const expenseCategoryId = router.query.id;
  const { data: expenseCategoryDetail, isLoading } =
    useIncomeExpenseCategoriesDetail(expenseCategoryId);
  const typeTitle = type === "income" ? "Income" : "Expense";
  const { data: paymentMethods } = usePaymentAccounts();
  const { data } = useSerialNumbers();
  const prevSerialNumber = data?.[type];
  return (
    <Fragment>
      <NextSeo
        title={`${typeTitle}
          ${
            expenseCategoryDetail?.name
              ? `(${expenseCategoryDetail?.name})`
              : ""
          }`}
      />
      <div className="pb-6">
        <div className="min-h-[60px] flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="space-y-1.5">
            {!isLoading ? (
              <Fragment>
                <HeadingLg as="h3">{expenseCategoryDetail?.name}</HeadingLg>
                <BodyMd className="text-default-secondary">
                  {currencyFormatter(expenseCategoryDetail?.total_amount)}{" "}
                </BodyMd>
              </Fragment>
            ) : (
              <Fragment>
                <Skeleton className="h-[25px] w-[8rem] rounded-5" />{" "}
                <Skeleton className="h-[20px] w-[4rem] rounded-5" />{" "}
              </Fragment>
            )}
          </div>
          <div className="flex items-start gap-2">
            <DeleteCategoryModal
              type={type}
              isLoading={isLoading}
              isExpenseList={expenseCategoryDetail?.total_transactions > 0}
              categoryIdx={expenseCategoryDetail?.idx}
            />
            <Dialog
              open={showCategoryDialog}
              onOpenChange={setShowCategoryDialog}
            >
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <IconButton
                      disabled={isLoading}
                      intent="neutralOutline"
                      size="2"
                    >
                      <EditIcon />
                    </IconButton>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent title="Edit Category" />
              </Tooltip>
              <CategoryDialogContent title="Edit Category">
                <AddEditCategoryForm
                  onCategoryCreate={() => {
                    setShowCategoryDialog(false);
                  }}
                  category={{
                    idx: expenseCategoryDetail?.idx,
                    name: expenseCategoryDetail?.name,
                    type: type,
                  }}
                  mode="edit"
                />
              </CategoryDialogContent>
            </Dialog>
            <AddEditIncomeExpenseDialog
              type={type}
              paymentMethods={paymentMethods}
              prevSerialNumber={prevSerialNumber}
              category={{
                idx: expenseCategoryDetail?.idx,
                name: expenseCategoryDetail?.name,
                type: type,
              }}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
}
function DeleteCategoryModal({ type, isExpenseList, categoryIdx, isLoading }) {
  const [showDeleteCategoryDialog, setShowDeleteCategoryDialog] =
    useState(false);
  const typeTitle = type === "income" ? "Income" : "Expense";
  const router = useRouter();
  const { toast } = useToast();
  const { mutate, isPending } = useDeleteIncomeExpenseCategory({
    onSuccess: () => {
      toast({
        title: `${typeTitle} Category Deleted Successfullly`,
      });
      setShowDeleteCategoryDialog(false);
      router.push(`/${type}`);
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data.detail,
      });
    },
  });
  function deleteCategory() {
    mutate(categoryIdx);
  }
  return (
    <AlertDialog
      open={showDeleteCategoryDialog}
      onOpenChange={setShowDeleteCategoryDialog}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              disabled={isLoading}
              size="2"
              intent="neutralOutline"
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Category" />
      </Tooltip>
      <AlertDialogContentBasic
        title={
          isExpenseList
            ? "Cannot Delete This Category"
            : `Delete ${typeTitle} Category?`
        }
        description={
          isExpenseList
            ? `You can't delete this category because there are ${type}s linked to it. Please remove or settle the ${type} before deleting the category.`
            : `Are you sure you want to delete this ${type} category? This action cannot be undone.`
        }
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {isExpenseList ? "Okay, Got It" : "No, Keep"}
            </Button>
          </AlertDialogCancel>
          {!isExpenseList && (
            <ButtonWithLoader
              disabledAndLoading={isPending}
              onClick={deleteCategory}
              intent="danger"
              size="2"
            >
              Yes, Delete
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}
export { IncomeExpenseDetailOverview };
