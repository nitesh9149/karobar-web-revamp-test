import { TextHoverCard } from "@/components/hover-cards";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AddEditCategoryForm,
  CategoryDialogContent,
} from "@/features/income-expense/components/add-edit-income-expense-category-form";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useToast } from "@/hooks/use-toast";
import {
  useAllIncomeExpenseCategories,
  useDeleteIncomeExpenseCategory,
} from "@/features/income-expense/queries-mutations";
import Image from "next/image";
import { useState } from "react";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "next-i18next";

function ManageIncomeExpenseCategoriesTable({ type, debouncedSearch }) {
  const { t } = useTranslation();
  const { data, isLoading } = useAllIncomeExpenseCategories({
    params: {
      search: debouncedSearch,
      type: type,
      details: true,
    },
  });
  const currencyFormatter = useCurrencyPositionFormatter();
  const categoriesList = data || [];

  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  const isPermissionDeleteIncomeExpense = useStaffPermissionCheck(
    "delete_income_expense",
  );

  const isPermissionEditAndDeleteIncomeExpense =
    isPermissionEditIncomeExpense && isPermissionDeleteIncomeExpense;

  return (
    <>
      {isLoading || categoriesList?.length > 0 ? (
        <Table containerClassName="max-h-[450px] overflow-y-auto">
          <TableHeader>
            <TableRow>
              <TableHead>{t("categoryName")}</TableHead>
              <TableHead>{t("totalAmount")}</TableHead>
              {isPermissionEditAndDeleteIncomeExpense && (
                <TableHead className="text-right">{t("action")}</TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton col={3} />
            ) : (
              categoriesList.map(
                ({ idx, name, type, total_amount, total_transactions }) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell>
                        {name ? (
                          <TextHoverCard text={name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>{currencyFormatter(total_amount)}</TableCell>
                      {isPermissionEditAndDeleteIncomeExpense && (
                        <TableCell>
                          <div className="flex justify-end">
                            {isPermissionEditIncomeExpense && (
                              <EditIncomeExpenseCategoryDialog
                                category={{
                                  idx: idx,
                                  name: name,
                                  type: type,
                                }}
                              />
                            )}
                            {isPermissionDeleteIncomeExpense && (
                              <DeleteCategoryModal
                                type={type}
                                isExpenseList={total_transactions > 0}
                                categoryIdx={idx}
                              />
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                },
              )
            )}
          </TableBody>
        </Table>
      ) : (
        <CategoryEmptySection />
      )}
    </>
  );
}

function DeleteCategoryModal({ type, isExpenseList, categoryIdx, isLoading }) {
  const { t } = useTranslation();
  const [showDeleteCategoryDialog, setShowDeleteCategoryDialog] =
    useState(false);
  const typeTitle = type === "income" ? "Income" : "Expense";
  const { toast } = useToast();

  const { mutate, isPending } = useDeleteIncomeExpenseCategory({
    onSuccess: () => {
      toast({
        title: t(
          type == "income"
            ? "incomeExpenseCategoryDeleted"
            : "expenseCategoryDeleted",
        ),
      });
      setShowDeleteCategoryDialog(false);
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
              intent="ghost"
              className="text-icon-error hover:text-icon-error hover:bg-surface-error-hover"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={t("deleteCategory")} />
      </Tooltip>
      <AlertDialogContentBasic
        title={
          isExpenseList
            ? t("cannotDeleteThisCategory")
            : `${t(type === "income" ? "deleteIncomeCategory" : "deleteExpenseCategory")}?`
        }
        description={
          isExpenseList
            ? `You can't delete this category because there are ${type}s linked to it. Please remove or settle the ${type} before deleting the category.`
            : `${t(
                type === "income"
                  ? "deleteIncomeCategoryConfirm"
                  : "deleteExpenseCategoryConfirm",
              )}?`
        }
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t(isExpenseList ? "okayGotIt" : "noKeep")}
            </Button>
          </AlertDialogCancel>
          {!isExpenseList && (
            <ButtonWithLoader
              size="2"
              intent="danger"
              onClick={deleteCategory}
              disabledAndLoading={isPending}
            >
              {t("yesDelete")}
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}
function EditIncomeExpenseCategoryDialog({ category }) {
  const { t } = useTranslation();
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  return (
    <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <IconButton intent="ghost" size="2">
              <EditIcon />
            </IconButton>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={t("editCategory")} />
      </Tooltip>
      <CategoryDialogContent title={t("editCategory")}>
        <AddEditCategoryForm
          mode="edit"
          category={category}
          onCategoryCreate={() => setShowCategoryDialog(false)}
        />
      </CategoryDialogContent>
    </Dialog>
  );
}
function CategoryEmptySection() {
  const { t } = useTranslation();
  return (
    <div className="h-full grid place-content-center">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/empty-list.webp"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader className="max-w-[400px] px-3">
          <EmptyTitle>{t("noCategoryFound")}</EmptyTitle>
          <EmptyDescription>
            {t("trySearchWithDiffCategoryName")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

export { ManageIncomeExpenseCategoriesTable };
