import React, { useState } from "react";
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
import { ExpenseTable } from "@/components/expenses/expense-table";
import { AddExpenseDialog } from "@/components/expenses/add-expense-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { ExpensesLayoutWrapper } from "@/layouts/expenses";
import { useRouter } from "next/router";
import Error from "next/error";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/utils";
import { useToast } from "@/hooks/use-toast";
import {
  AddCategoryForm,
  CategoryDialogContent,
} from "@/components/expenses/add-expense-category-form";
import {
  useDeleteExpenseCategory,
  useExpenseCategoriesDetail,
} from "@/query-mutations/expense";
import { NextSeo } from "next-seo";

export default function ExpenseDetailPage() {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const router = useRouter();
  const expenseCategoryId = router.query.id;
  const {
    data: expenseCategoryDetail,
    isError,
    isLoading,
  } = useExpenseCategoriesDetail(expenseCategoryId);
  if (isError) {
    return <Error statusCode={404} />;
  }

  return (
    <>
      <NextSeo
        title={`Expenses
          ${expenseCategoryDetail?.name && `(${expenseCategoryDetail?.name})`}`}
      />
      <section className="p-6 bg-background">
        <div className="border-b border-border pb-6">
          <div className="min-h-[60px] flex flex-col gap-4 lg:flex-row lg:justify-between">
            <div className="space-y-1.5">
              {!isLoading ? (
                <HeadingLg as="h3">{expenseCategoryDetail?.name}</HeadingLg>
              ) : (
                <Skeleton className="h-[25px] w-[8rem] rounded-5" />
              )}
              {!isLoading ? (
                <BodyMd className="text-default-secondary">
                  Rs. {formatNumber(expenseCategoryDetail?.total_amount)}
                </BodyMd>
              ) : (
                <Skeleton className="h-[20px] w-[4rem] rounded-5" />
              )}
            </div>
            <div className="flex items-start gap-2">
              <DeleteCategoryModal
                isExpenseList={expenseCategoryDetail?.total_amount > 0}
                categoryIdx={expenseCategoryDetail?.idx}
              />
              <Dialog
                open={showCategoryDialog}
                onOpenChange={setShowCategoryDialog}
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <DialogTrigger asChild>
                      <IconButton intent="neutralOutline" size="2">
                        <EditIcon />
                      </IconButton>
                    </DialogTrigger>
                  </TooltipTrigger>
                  <TooltipContent title="Edit Category" />
                </Tooltip>
                <CategoryDialogContent title="Edit Category">
                  <AddCategoryForm
                    onCategoryCreate={() => {
                      setShowCategoryDialog(false);
                    }}
                    category={{
                      idx: expenseCategoryDetail?.idx,
                      name: expenseCategoryDetail?.name,
                      type: "expense",
                    }}
                    mode="edit"
                  />
                </CategoryDialogContent>
              </Dialog>
              <AddExpenseDialog />
            </div>
          </div>
        </div>
        <ExpenseTable expenseCategoryId={expenseCategoryId} />
      </section>
    </>
  );
}

function DeleteCategoryModal({ isExpenseList, categoryIdx }) {
  const [showDeleteCategoryDialog, setShowDeleteCategoryDialog] =
    useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { mutate, isPending } = useDeleteExpenseCategory({
    onSuccess: () => {
      toast({
        title: "Expense Category Deleted Successfullly",
      });
      setShowDeleteCategoryDialog(false);
      router.push("/expenses");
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
            : "Delete Expense Category?"
        }
        description={
          isExpenseList
            ? "You can't delete this category because there are expenses linked to it. Please remove or settle the expenses before deleting the category."
            : "Are you sure you want to delete this item category? This action cannot be undone."
        }
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {isExpenseList ? "Okay, Got It" : "Cancel"}
            </Button>
          </AlertDialogCancel>
          {!isExpenseList && (
            <ButtonWithLoader
              disabledAndLoading={isPending}
              onClick={deleteCategory}
              intent="danger"
              size="2"
            >
              Yes Delete
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

ExpensesLayoutWrapper(ExpenseDetailPage);
